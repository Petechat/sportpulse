import { SPORT_LIST, getService, getLeagueMeta } from '../core/config.js';
import { state } from '../core/state.js';
import { countryToFlag, escapeHtml, escapeJsStr, isoToEspnDate } from '../core/utils.js?v=36';
import { apiSportsFetch, parseFootballFixture, parseGenericApiGame, parseF1ApiRace } from '../providers/api-sports.js';
import { fetchEspnScoreboard } from '../providers/espn.js';
import { fetchOpenLigaMatches } from '../providers/openligadb.js';
import { fetchStandings } from '../providers/aggregator.js';
import { fetchDartsSeasonEvents, fetchDartsEventsByDate } from '../providers/darts.js';
import { fetchOpenDotaProMatches, fetchLichessBroadcasts } from '../providers/extra-sports.js';
import { renderMatchCard, renderStandingsTable } from './master-detail.js';

export async function loadExplorerData(force = false) {
  const sp = state.expSport;
  const lid = state.expLeagueId;
  const yr = state.expSeason;
  const key = `${sp}:${lid}:${yr}:${state.expTab}`;
  if (!force && state.expCache[key]) {
    renderExplorer();
    return;
  }

  state.isLoadingExp = true;
  renderExplorer();

  let data = [];
  const lgMeta = getLeagueMeta(sp, lid);
  const svc = getService(sp);

  if (state.expTab === 'standings') {
    data = await fetchStandings(sp, lid, yr);
  } else if (state.expTab === 'topscorers') {
    if (sp === 'football' && state.apiConfig.apiSportsKey) {
      const r = await apiSportsFetch('football', `/players/topscorers?league=${lid}&season=${yr}`, 3600000, force);
      if (r.ok) {
        data = r.response.map((x, idx) => ({
          rank: idx + 1,
          name: x.player?.name,
          photo: x.player?.photo,
          team: x.statistics?.[0]?.team?.name,
          goals: x.statistics?.[0]?.goals?.total ?? 0,
          assists: x.statistics?.[0]?.goals?.assists ?? 0,
        }));
      }
    }
  } else {
    if (state.apiConfig.apiSportsKey && svc.apiSportsSupported) {
      if (sp === 'football') {
        const r = await apiSportsFetch('football', `/fixtures?league=${lid}&season=${yr}&last=20`, 600000, force);
        if (r.ok) data = r.response.map(parseFootballFixture);
      } else if (sp === 'formula1') {
        const r = await apiSportsFetch('formula1', `/races?season=${yr}&type=Race`, 3600000, force);
        if (r.ok) data = r.response.map(parseF1ApiRace);
      } else {
        const r = await apiSportsFetch(sp, `/games?league=${lid}&season=${yr}`, 600000, force);
        if (r.ok) data = r.response.slice(-20).map((g) => parseGenericApiGame(g, sp));
      }
    }
    if (sp === 'darts') {
      data = await fetchDartsSeasonEvents(yr, force);
      if (data.length === 0) data = await fetchDartsEventsByDate(state.selectedDate);
    } else if (sp === 'esports') {
      data = await fetchOpenDotaProMatches(state.selectedDate);
    } else if (sp === 'chess') {
      data = await fetchLichessBroadcasts(state.selectedDate);
    }
    if (data.length === 0 && lgMeta.openLiga) {
      data = await fetchOpenLigaMatches(sp, lgMeta, '');
    }
    if (data.length === 0 && lgMeta.espn) {
      data = await fetchEspnScoreboard(sp, lgMeta, isoToEspnDate(state.selectedDate));
    }
    data.forEach((ev) => state.eventsIndex.set(ev.id, ev));
  }

  state.expCache[key] = data;
  state.isLoadingExp = false;
  renderExplorer();
}

export function renderExplorer() {
  const container = document.getElementById('view-explorer');
  if (!container) return;

  const svc = getService(state.expSport);
  const lgMeta = getLeagueMeta(state.expSport, state.expLeagueId);
  const key = `${state.expSport}:${state.expLeagueId}:${state.expSeason}:${state.expTab}`;
  const payload = state.expCache[key] || [];

  const tabs = [
    { id: 'fixtures', label: 'Rencontres & Résultats' },
    { id: 'standings', label: 'Classement' },
  ];
  if (state.expSport === 'football') tabs.push({ id: 'topscorers', label: 'Meilleurs Buteurs' });

  let bodyHtml = '';
  if (state.isLoadingExp) {
    bodyHtml = `<div class="p-10 text-center text-xs text-slate-500">Chargement des données de la compétition...</div>`;
  } else if (state.expTab === 'standings') {
    bodyHtml = renderStandingsTable(payload, null, state.expSport, state.expLeagueId);
  } else if (state.expTab === 'topscorers') {
    bodyHtml = payload.length === 0
      ? `<div class="p-8 rounded-3xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark text-center text-xs text-slate-500">Classement des buteurs indisponible pour cette compétition.</div>`
      : `<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">${payload.map((p) => `
          <div onclick="openAthleteModal('${escapeJsStr(p.name)}', '${escapeJsStr(p.team || '')}')" class="m3-touch cursor-pointer hover:border-blue-500 p-3.5 rounded-2xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark flex items-center justify-between">
            <div class="flex items-center gap-3 min-w-0">
              <span class="font-black text-slate-400 text-sm">#${p.rank}</span>
              ${p.photo ? `<img src="${escapeHtml(p.photo)}" alt="" class="w-9 h-9 rounded-full object-cover" onerror="this.style.display='none'" />` : ''}
              <div class="min-w-0">
                <p class="font-extrabold text-xs truncate">${escapeHtml(p.name)}</p>
                <p class="text-[10px] text-slate-500 truncate">${escapeHtml(p.team || '')}</p>
              </div>
            </div>
            <div class="text-right shrink-0">
              <p class="font-black text-sm text-emerald-500">${p.goals} buts</p>
              <p class="text-[10px] text-slate-400">${p.assists} p.d.</p>
            </div>
          </div>
        `).join('')}</div>`;
  } else {
    bodyHtml = payload.length === 0
      ? `<div class="p-8 rounded-3xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark text-center text-xs text-slate-500">Aucune rencontre trouvée pour cette sélection.</div>`
      : `<div class="grid grid-cols-1 md:grid-cols-2 gap-3">${payload.map((ev) => `
          <div onclick="openEventInResults('${escapeJsStr(ev.id)}', '${ev.date}')" class="cursor-pointer">${renderMatchCard(ev).replace(/onclick="selectEvent\([^"]+\)"/, '')}</div>
        `).join('')}</div>`;
  }

  container.innerHTML = `
    <div class="max-w-6xl mx-auto space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 class="text-xl font-black">Compétitions &amp; Classements</h1>
          <p class="text-xs text-slate-500">${escapeHtml(svc.name)} • ${escapeHtml(lgMeta.name)} <span title="${escapeHtml(lgMeta.country)}">${countryToFlag(lgMeta.country)}</span></p>
        </div>
        <select onchange="setExplorerSeason(this.value)" class="px-3.5 py-2 rounded-full text-xs font-bold bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark">
          ${['2026', '2026-2027', '2025', '2024'].map((s) => `<option value="${s}" ${state.expSeason === s ? 'selected' : ''}>Saison ${s}</option>`).join('')}
        </select>
      </div>

      <div class="flex items-center gap-2 overflow-x-auto m3-hscroll pb-1">
        ${SPORT_LIST.filter((s) => s.id !== 'winter').map((s) => `
          <button onclick="setExplorerSport('${s.id}')" class="m3-touch shrink-0 px-3.5 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 ${
            state.expSport === s.id ? 'text-white shadow' : 'bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark text-slate-600 dark:text-slate-300'
          }" style="${state.expSport === s.id ? `background:${s.color}` : ''}">
            <span class="material-symbols-outlined text-[16px]">${s.icon}</span>${escapeHtml(s.name)}
          </button>
        `).join('')}
      </div>

      <div class="flex items-center gap-1.5 overflow-x-auto m3-hscroll pb-1">
        ${svc.leagues.map((l) => `
          <button onclick="openExplorerLeague('${svc.id}', ${l.id})" class="m3-touch shrink-0 px-3 py-1.5 rounded-full text-xs font-bold ${
            Number(state.expLeagueId) === Number(l.id)
              ? 'bg-blue-600 text-white'
              : 'bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark text-slate-600 dark:text-slate-300'
          }">${escapeHtml(l.name)}</button>
        `).join('')}
      </div>

      <div class="flex items-center gap-2 border-b border-m3-outlineLight dark:border-m3-outlineDark pb-2">
        ${tabs.map((t) => `
          <button onclick="setExplorerTab('${t.id}')" class="m3-touch px-3.5 py-1.5 rounded-full text-xs font-bold ${
            state.expTab === t.id ? 'bg-m3-primaryContainerLight dark:bg-m3-primaryContainerDark text-m3-primaryLight dark:text-m3-primaryDark' : 'text-slate-500'
          }">${t.label}</button>
        `).join('')}
      </div>

      <div>${bodyHtml}</div>
    </div>
  `;
}
