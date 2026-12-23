import { SPORT_LIST, getService, getLeagueKey } from '../core/config.js';
import { state } from '../core/state.js';
import { escapeHtml, escapeJsStr, formatDateFr, normalizeText, renderTeamLogo, translateEventTextFr, translateLabelFr } from '../core/utils.js?v=41';
import { getLiveEventsList } from '../providers/aggregator.js';
import { findCircuitInfo, hydrateCircuitSvg } from '../providers/circuits.js';
import { isEventFavorite } from './hub.js';


function getMatchMediaMeta(ev, detail) {
  const lg = String(ev?.leagueName || '').toLowerCase();
  const sp = ev?.sportId || 'football';
  const apiCh = Array.isArray(detail?.broadcasts) ? detail.broadcasts.filter(Boolean) : [];
  const isCanal =
    apiCh.some((c) => /canal/i.test(c)) ||
    sp === 'formula1' ||
    (sp === 'football' && /ligue des champions|champions league|premier league/i.test(lg)) ||
    (sp === 'rugby' && /top 14|pro d2|champions cup/i.test(lg));

  let freeUrl = '';
  let freeLabel = '';
  if (/lequipe|l'équipe|coupe de france/i.test(lg)) {
    freeUrl = 'https://www.lequipe.fr/tv/';
    freeLabel = "L'Équipe Live (Gratuit)";
  } else if (sp === 'winter' || /biathlon|ski/i.test(lg)) {
    freeUrl = 'https://www.eurovisionsports.tv/ibu/';
    freeLabel = 'Eurovision Sport (Gratuit)';
  } else if (/elms|european le mans/i.test(lg)) {
    freeUrl = 'https://www.youtube.com/@EuropeanLeMansSeries';
    freeLabel = 'YouTube Live (Gratuit)';
  } else if (/alms|asian le mans/i.test(lg)) {
    freeUrl = 'https://www.youtube.com/@AsianLeMansSeries';
    freeLabel = 'YouTube Live (Gratuit)';
  } else if (/gt world/i.test(lg)) {
    freeUrl = 'https://www.youtube.com/@GTWorld';
    freeLabel = 'YouTube Live (Gratuit)';
  }

  let channel = apiCh.join(' • ');
  if (!channel) {
    if (isCanal) channel = 'Canal+ / myCANAL';
    else if (/ligue 1/i.test(lg)) channel = 'DAZN / beIN Sports';
    else if (/liga|bundesliga|serie a/i.test(lg)) channel = 'beIN Sports';
    else if (sp === 'basketball' && /nba/i.test(lg)) channel = 'beIN Sports / NBA League Pass';
    else if (sp === 'tennis') channel = 'Eurosport / Prime Video';
    else if (freeUrl) channel = freeLabel;
  }

  const qTitle = ev?.title || `${ev?.home?.name || ''} vs ${ev?.away?.name || ''}`.trim();
  const ytQ = encodeURIComponent(`${qTitle} ${ev?.leagueName || ''} résumé highlights`.trim());
  return {
    freeUrl,
    freeLabel,
    isFree: Boolean(freeUrl),
    channel,
    canalUrl: isCanal ? 'https://www.canalplus.com/live/' : '',
    ytSearchUrl: `https://www.youtube.com/results?search_query=${ytQ}`,
    videos: Array.isArray(detail?.videos) ? detail.videos : [],
  };
}

export function renderMatchCard(ev) {
  const selected = state.selectedEventId === ev.id;
  const svc = getService(ev.sportId);
  const dtype = ev.displayType || 'match';

  const statusBadge = `<span class="px-2 py-0.5 rounded-full shrink-0 ${
    ev.status === 'live' ? 'bg-red-500/15 text-red-500 font-black' : 'bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark text-slate-500'
  }">${ev.status === 'live' ? `● ${escapeHtml(translateLabelFr(ev.clock))}` : escapeHtml(translateLabelFr(ev.clock))}</span>`;

  let bodyHtml = '';

  if (dtype === 'race') {
    bodyHtml = `
      <div class="space-y-1.5">
        <div class="flex items-start justify-between gap-2">
          <p class="font-extrabold text-xs leading-snug">${escapeHtml(ev.title || ev.home.name)}</p>
          <span class="px-1.5 py-0.5 rounded bg-red-500/15 text-red-500 text-[9px] font-black uppercase shrink-0">Course</span>
        </div>
        ${ev.venue ? `<p class="text-[10px] text-slate-500 flex items-center gap-1 truncate"><span class="material-symbols-outlined text-[12px]">location_on</span>${escapeHtml(ev.venue)}</p>` : ''}
        ${Array.isArray(ev.podium) && ev.podium.length > 0 ? `
          <div class="pt-1 border-t border-m3-outlineLight/50 dark:border-m3-outlineDark/50 flex flex-wrap gap-1.5">
            ${ev.podium.map((p) => `<span class="text-[10px] font-bold px-1.5 py-0.5 rounded bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark">P${p.pos} ${escapeHtml(p.name)}</span>`).join('')}
          </div>
        ` : ''}
      </div>
    `;
  } else if (dtype === 'tournament') {
    bodyHtml = `
      <div class="space-y-1.5">
        <div class="flex items-start justify-between gap-2">
          <p class="font-extrabold text-xs leading-snug">${escapeHtml(ev.title || ev.home.name)}</p>
          <span class="px-1.5 py-0.5 rounded bg-blue-500/15 text-blue-500 text-[9px] font-black uppercase shrink-0">${ev.sportId === 'winter' ? 'Étape' : 'Tournoi'}</span>
        </div>
        ${ev.venue ? `<p class="text-[10px] text-slate-500 flex items-center gap-1 truncate"><span class="material-symbols-outlined text-[12px]">location_on</span>${escapeHtml(ev.venue)}</p>` : ''}
        ${ev.round && ev.round !== ev.title ? `<p class="text-[10px] text-slate-400 truncate">${escapeHtml(ev.round)}</p>` : ''}
      </div>
    `;
  } else if (dtype === 'leaderboard') {
    bodyHtml = `
      <div class="space-y-1.5">
        <div class="flex items-start justify-between gap-2">
          <p class="font-extrabold text-xs leading-snug">${escapeHtml(ev.title || ev.leagueName)}</p>
          <span class="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-500 text-[9px] font-black uppercase shrink-0">Leaderboard</span>
        </div>
        ${ev.venue ? `<p class="text-[10px] text-slate-500 truncate">${escapeHtml(ev.venue)}</p>` : ''}
        ${Array.isArray(ev.leaderboard) && ev.leaderboard.length > 0 ? `
          <div class="pt-1 space-y-0.5 border-t border-m3-outlineLight/50 dark:border-m3-outlineDark/50">
            ${ev.leaderboard.slice(0, 3).map((g) => `
              <div class="flex items-center justify-between text-[11px]">
                <span class="truncate"><span class="font-black text-slate-400 mr-1">${escapeHtml(g.pos)}</span>${escapeHtml(g.name)}</span>
                <span class="font-black tabular-nums text-emerald-500">${escapeHtml(g.score)}</span>
              </div>
            `).join('')}
          </div>
        ` : ''}
      </div>
    `;
  } else if (dtype === 'duel') {
    const p1Sets = ev.sets?.p1 || [];
    const p2Sets = ev.sets?.p2 || [];
    bodyHtml = `
      <div class="space-y-1.5">
        <div class="flex items-center justify-between gap-2 text-xs">
          <div class="flex items-center gap-2 min-w-0">
            ${renderTeamLogo(ev.home, 'sm')}
            <span class="font-bold truncate ${ev.home.winner ? 'text-emerald-600 dark:text-emerald-400' : ''}">
              ${ev.home.rank ? `<span class="text-[10px] text-slate-400 mr-1">[${ev.home.rank}]</span>` : ''}${escapeHtml(ev.home.name)}
            </span>
          </div>
          <div class="flex items-center gap-1.5 font-black text-xs tabular-nums shrink-0">
            ${p1Sets.length > 0
              ? p1Sets.map((s) => `<span class="w-4 text-center">${escapeHtml(s)}</span>`).join('')
              : `<span>${escapeHtml(ev.home.score)}</span>`}
          </div>
        </div>
        <div class="flex items-center justify-between gap-2 text-xs">
          <div class="flex items-center gap-2 min-w-0">
            ${renderTeamLogo(ev.away, 'sm')}
            <span class="font-bold truncate ${ev.away.winner ? 'text-emerald-600 dark:text-emerald-400' : ''}">
              ${ev.away.rank ? `<span class="text-[10px] text-slate-400 mr-1">[${ev.away.rank}]</span>` : ''}${escapeHtml(ev.away.name)}
            </span>
          </div>
          <div class="flex items-center gap-1.5 font-black text-xs tabular-nums shrink-0">
            ${p2Sets.length > 0
              ? p2Sets.map((s) => `<span class="w-4 text-center">${escapeHtml(s)}</span>`).join('')
              : `<span>${escapeHtml(ev.away.score)}</span>`}
          </div>
        </div>
      </div>
    `;
  } else if (dtype === 'fight') {
    bodyHtml = `
      <div class="space-y-1.5">
        <div class="flex items-center justify-between gap-2 text-xs">
          <div class="flex items-center gap-2 min-w-0">
            ${renderTeamLogo(ev.home, 'sm')}
            <span class="font-bold truncate ${ev.home.winner ? 'text-emerald-600 dark:text-emerald-400' : ''}">${escapeHtml(ev.home.name)}</span>
          </div>
          <span class="font-black text-xs px-1.5 py-0.5 rounded bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark">${escapeHtml(ev.home.score)}</span>
        </div>
        <div class="flex items-center justify-between gap-2 text-xs">
          <div class="flex items-center gap-2 min-w-0">
            ${renderTeamLogo(ev.away, 'sm')}
            <span class="font-bold truncate ${ev.away.winner ? 'text-emerald-600 dark:text-emerald-400' : ''}">${escapeHtml(ev.away.name)}</span>
          </div>
          <span class="font-black text-xs px-1.5 py-0.5 rounded bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark">${escapeHtml(ev.away.score)}</span>
        </div>
      </div>
    `;
  } else {
    const favHome = state.favs.teams.some((t) => normalizeText(t.name) === normalizeText(ev.home.name));
    const favAway = state.favs.teams.some((t) => normalizeText(t.name) === normalizeText(ev.away.name));
    bodyHtml = `
      <div class="space-y-1.5">
        <div class="flex items-center justify-between gap-2 text-xs">
          <div class="flex items-center gap-2 min-w-0">
            ${renderTeamLogo(ev.home, 'sm')}
            <span class="font-bold truncate ${ev.home.winner ? 'text-emerald-600 dark:text-emerald-400' : ''}">${escapeHtml(ev.home.name)}</span>
            ${favHome ? '<span class="text-amber-400 text-[11px]">★</span>' : ''}
          </div>
          <span class="font-black text-sm tabular-nums">${escapeHtml(ev.home.score)}</span>
        </div>
        <div class="flex items-center justify-between gap-2 text-xs">
          <div class="flex items-center gap-2 min-w-0">
            ${renderTeamLogo(ev.away, 'sm')}
            <span class="font-bold truncate ${ev.away.winner ? 'text-emerald-600 dark:text-emerald-400' : ''}">${escapeHtml(ev.away.name)}</span>
            ${favAway ? '<span class="text-amber-400 text-[11px]">★</span>' : ''}
          </div>
          <span class="font-black text-sm tabular-nums">${escapeHtml(ev.away.score)}</span>
        </div>
      </div>
    `;
  }

  const isFavCard = isEventFavorite(ev);
  return `
    <div onclick="selectEvent('${escapeJsStr(ev.id)}', true)" class="m3-touch cursor-pointer p-3 rounded-2xl border transition ${
      selected
        ? 'bg-blue-600/10 border-blue-500 shadow-sm'
        : isFavCard
          ? 'bg-amber-500/[0.06] dark:bg-amber-500/[0.08] border-amber-400/70 hover:border-amber-400 shadow-sm'
          : 'bg-m3-surfaceLight dark:bg-m3-surfaceDark border-m3-outlineLight dark:border-m3-outlineDark hover:border-blue-500/60'
    }">
      <div class="flex items-center justify-between gap-2 text-[10px] font-bold mb-2">
        <span class="truncate flex items-center gap-1" style="color:${svc.color}">${isFavCard ? '<span class="text-amber-400">★</span>' : ''}${escapeHtml(translateLabelFr(ev.round || ev.leagueName))}</span>
        ${statusBadge}
      </div>
      ${bodyHtml}
    </div>
  `;
}

export function renderMasterPane() {
  const header = document.getElementById('master-header');
  const list = document.getElementById('master-list');
  if (!header || !list) return;

  const allDay = state.eventsByDate[state.selectedDate] || [];
  let filtered = allDay;

  if (state.view === 'live') {
    filtered = getLiveEventsList();
    if (state.resultsSportFilter !== 'all') {
      filtered = filtered.filter((e) => e.sportId === state.resultsSportFilter);
    }
  } else if (state.view === 'favorites') {
    filtered = allDay.filter((ev) => {
      if (state.favSubFilter === 'sports') return state.favs.sports.includes(ev.sportId);
      if (state.favSubFilter === 'leagues') return state.favs.leagues.includes(getLeagueKey(ev.sportId, ev.leagueId));
      if (state.favSubFilter === 'teams') {
        const h = normalizeText(ev.home.name);
        const a = normalizeText(ev.away.name);
        return state.favs.teams.some((t) => h.includes(normalizeText(t.name)) || a.includes(normalizeText(t.name)));
      }
      return isEventFavorite(ev);
    });
  } else if (state.resultsSportFilter !== 'all') {
    filtered = allDay.filter((e) => e.sportId === state.resultsSportFilter);
  }

  const q = normalizeText(state.searchQuery);
  if (q) {
    filtered = filtered.filter((ev) =>
      normalizeText(ev.home.name).includes(q) ||
      normalizeText(ev.away.name).includes(q) ||
      normalizeText(ev.leagueName).includes(q) ||
      normalizeText(ev.title || '').includes(q) ||
      normalizeText(getService(ev.sportId).name).includes(q)
    );
  }

  const titleMap = { live: 'En direct maintenant', results: 'Matchs & Résultats', favorites: 'Mes Favoris' };
  const allCollapsed = filtered.length > 0 && filtered.every((ev) => state.collapsedLeagues.has(getLeagueKey(ev.sportId, ev.leagueId)));

  let subFiltersHtml = '';
  if (state.view === 'favorites') {
    subFiltersHtml = `
      <div class="flex items-center gap-1.5 overflow-x-auto m3-hscroll pb-1">
        ${[['all', 'Tout'], ['sports', 'Mes Sports'], ['leagues', 'Mes Ligues'], ['teams', 'Mes Clubs']].map(([id, lbl]) => `
          <button onclick="setFavSubFilter('${id}')" class="m3-touch shrink-0 px-3 py-1.5 rounded-full text-xs font-bold ${
            state.favSubFilter === id ? 'bg-amber-500 text-slate-950' : 'bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark text-slate-600 dark:text-slate-300'
          }">${lbl}</button>
        `).join('')}
      </div>
    `;
  } else {
    subFiltersHtml = `
      <div class="flex items-center gap-1.5 overflow-x-auto m3-hscroll pb-1">
        <button onclick="setResultsSport('all')" class="m3-touch shrink-0 px-3 py-1.5 rounded-full text-xs font-bold ${
          state.resultsSportFilter === 'all' ? 'bg-blue-600 text-white' : 'bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark text-slate-600 dark:text-slate-300'
        }">Tous</button>
        ${SPORT_LIST.filter((s) => s.id !== 'winter').map((svc) => `
          <button onclick="setResultsSport('${svc.id}')" class="m3-touch shrink-0 px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1 ${
            state.resultsSportFilter === svc.id ? 'text-white' : 'bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark text-slate-600 dark:text-slate-300'
          }" style="${state.resultsSportFilter === svc.id ? `background:${svc.color}` : ''}">
            <span class="material-symbols-outlined text-[14px]">${svc.icon}</span>${escapeHtml(svc.name)}
          </button>
        `).join('')}
      </div>
    `;
  }

  header.innerHTML = `
    <div class="flex items-center justify-between gap-2">
      <div>
        <h2 class="font-black text-sm">${titleMap[state.view] || 'Matchs'}</h2>
        <p class="text-[11px] text-slate-500">${state.view === 'live' ? 'Temps réel' : formatDateFr(state.selectedDate)} • ${filtered.length} événement(s)</p>
      </div>
      <button onclick="toggleAllLeagues(${!allCollapsed})" class="m3-touch px-2.5 py-1 rounded-full text-[10px] font-bold bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark text-slate-600 dark:text-slate-300">
        ${allCollapsed ? 'Tout déplier' : 'Tout plier'}
      </button>
    </div>
    ${subFiltersHtml}
  `;

  if (filtered.length === 0) {
    list.innerHTML = `
      <div class="p-8 rounded-3xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark text-center space-y-2">
        <span class="material-symbols-outlined text-[36px] text-slate-400">event_busy</span>
        <p class="font-bold text-sm">${state.isLoadingDaily || state.isLoadingLive ? 'Chargement en cours...' : 'Aucun événement trouvé'}</p>
        <p class="text-xs text-slate-500">Changez de date ou consultez l'onglet Compétitions.</p>
      </div>
    `;
    return;
  }

  const groups = {};
  filtered.forEach((ev) => {
    const key = getLeagueKey(ev.sportId, ev.leagueId);
    if (!groups[key]) groups[key] = { key, sportId: ev.sportId, leagueId: ev.leagueId, leagueName: ev.leagueName, events: [] };
    groups[key].events.push(ev);
  });

  const sortedGroups = Object.values(groups).sort((a, b) => {
    const fa = state.favs.leagues.includes(a.key) || a.events.some(isEventFavorite) ? 1 : 0;
    const fb = state.favs.leagues.includes(b.key) || b.events.some(isEventFavorite) ? 1 : 0;
    return fb - fa;
  });

  list.innerHTML = sortedGroups.map((g) => {
    const svc = getService(g.sportId);
    const collapsed = state.collapsedLeagues.has(g.key);
    const isFavLg = state.favs.leagues.includes(g.key);
    const hasFavEv = isFavLg || g.events.some(isEventFavorite);
    return `
      <div class="space-y-1.5">
        <div class="flex items-center justify-between px-2 py-1.5 rounded-xl ${hasFavEv ? 'bg-amber-500/15 border border-amber-400/60' : 'bg-m3-surfaceHighLight/70 dark:bg-m3-surfaceHighDark/70'}">
          <button onclick="toggleLeagueCollapse('${escapeJsStr(g.key)}')" class="flex-1 flex items-center gap-2 text-left min-w-0">
            <span class="material-symbols-outlined text-[16px]" style="color:${svc.color}">${svc.icon}</span>
            <span class="font-extrabold text-xs truncate">${escapeHtml(g.leagueName)}</span>
            <span class="text-[10px] text-slate-400 font-bold">(${g.events.length})</span>
            <span class="material-symbols-outlined text-[16px] text-slate-400 ml-auto">${collapsed ? 'expand_more' : 'expand_less'}</span>
          </button>
          <button onclick="toggleFavLeague('${escapeJsStr(g.key)}')" class="ml-1.5 text-sm ${isFavLg ? 'text-amber-400' : 'text-slate-400'}" title="Suivre cette ligue">★</button>
        </div>
        ${collapsed ? '' : `<div class="space-y-1.5">${g.events.map(renderMatchCard).join('')}</div>`}
      </div>
    `;
  }).join('');
}

export function renderStandingsTable(standings, ev = null, sportId = null, leagueId = null) {
  if (!standings || standings.length === 0) {
    return `<p class="text-xs text-slate-500 p-4 rounded-2xl bg-m3-bgLight dark:bg-m3-surfaceHighDark/50">Classement non disponible pour cette compétition.</p>`;
  }
  const sp = ev?.sportId || sportId || state.expSport || 'football';
  const lid = ev?.leagueId || leagueId || state.expLeagueId || null;
  const hName = ev ? normalizeText(ev.home?.name || '') : '';
  const aName = ev ? normalizeText(ev.away?.name || '') : '';
  if (sp === 'darts') {
    return `
      <div class="overflow-x-auto rounded-2xl border border-m3-outlineLight dark:border-m3-outlineDark">
        <table class="w-full text-xs">
          <thead class="bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark text-slate-500 font-extrabold text-[10px] uppercase">
            <tr>
              <th class="py-2.5 px-3 text-left">#</th>
              <th class="py-2.5 px-3 text-left">Joueur (PDC)</th>
              <th class="py-2.5 px-2 text-center">Évol. / Pays</th>
              <th class="py-2.5 px-3 text-right">Gains (Order of Merit)</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-m3-outlineLight/60 dark:divide-m3-outlineDark/60">
            ${standings.map((r) => {
              const dVal = String(r.diff || '-');
              const dCls = dVal.startsWith('+') ? 'text-emerald-500' : dVal.startsWith('-') && dVal !== '-' ? 'text-red-500' : 'text-slate-400';
              return `
                <tr class="hover:bg-amber-500/10 transition">
                  <td class="py-2.5 px-3 font-black tabular-nums ${Number(r.rank) <= 3 ? 'text-amber-500' : 'text-slate-400'}">${escapeHtml(r.rank)}</td>
                  <td class="py-2.5 px-3 font-bold">${escapeHtml(r.team)}</td>
                  <td class="py-2.5 px-2 text-center font-bold tabular-nums ${dCls}">${escapeHtml(dVal)}</td>
                  <td class="py-2.5 px-3 text-right font-black tabular-nums text-amber-600 dark:text-amber-400">${escapeHtml(r.points)}</td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
  }
  return `
    <div class="overflow-x-auto rounded-2xl border border-m3-outlineLight dark:border-m3-outlineDark">
      <table class="w-full text-xs">
        <thead class="bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark text-slate-500 font-extrabold text-[10px] uppercase">
          <tr>
            <th class="py-2.5 px-3 text-left">#</th>
            <th class="py-2.5 px-3 text-left">Équipe</th>
            <th class="py-2.5 px-2 text-center">J</th>
            <th class="py-2.5 px-2 text-center">G</th>
            <th class="py-2.5 px-2 text-center">N</th>
            <th class="py-2.5 px-2 text-center">P</th>
            <th class="py-2.5 px-2 text-center">Diff</th>
            <th class="py-2.5 px-3 text-right">Pts</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-m3-outlineLight/60 dark:divide-m3-outlineDark/60">
          ${standings.map((r) => {
            const rn = normalizeText(r.team);
            const hl = (hName && rn.includes(hName.slice(0, 5))) || (aName && rn.includes(aName.slice(0, 5)));
            return `
              <tr onclick="openTeamModal('${escapeJsStr(r.team)}', '${escapeJsStr(sp)}', ${lid ? Number(lid) : 'null'}, '${escapeJsStr(r.logo || '')}')" class="cursor-pointer hover:bg-blue-500/10 transition ${hl ? 'bg-blue-500/10 font-bold' : ''}">
                <td class="py-2 px-3 font-black text-slate-400 tabular-nums">${escapeHtml(r.rank)}</td>
                <td class="py-2 px-3">
                  <div class="flex items-center gap-2">
                    ${r.logo ? `<img src="${escapeHtml(r.logo)}" alt="" class="w-4 h-4 object-contain" onerror="this.style.display='none'" />` : ''}
                    <span class="truncate max-w-[160px]">${escapeHtml(r.team)}</span>
                  </div>
                </td>
                <td class="py-2 px-2 text-center tabular-nums">${escapeHtml(r.played)}</td>
                <td class="py-2 px-2 text-center tabular-nums">${escapeHtml(r.won)}</td>
                <td class="py-2 px-2 text-center tabular-nums">${escapeHtml(r.draw)}</td>
                <td class="py-2 px-2 text-center tabular-nums">${escapeHtml(r.lost)}</td>
                <td class="py-2 px-2 text-center tabular-nums">${escapeHtml(r.diff)}</td>
                <td class="py-2 px-3 text-right font-black tabular-nums">${escapeHtml(r.points)}</td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;
}

export function renderDetailPane() {
  const container = document.getElementById('detail-content');
  if (!container) return;

  const ev = state.eventsIndex.get(state.selectedEventId);
  if (!ev) {
    container.innerHTML = `
      <div class="flex-1 flex flex-col items-center justify-center text-center p-8 text-slate-500">
        <span class="material-symbols-outlined text-[48px] text-slate-400 mb-2">sports</span>
        <p class="font-bold text-sm">Sélectionnez un événement</p>
        <p class="text-xs mt-1">Consultez les détails, scores, statistiques et classements selon la discipline.</p>
      </div>
    `;
    return;
  }

  const svc = getService(ev.sportId);
  const dtype = ev.displayType || 'match';
  const isIndividualOrTour = dtype === 'race' || dtype === 'tournament' || dtype === 'leaderboard';
  const isDuelOrFight = dtype === 'duel' || dtype === 'fight' || ev.sportId === 'tennis' || ev.sportId === 'mma' || ev.sportId === 'chess' || ev.sportId === 'darts';

  const detail = state.detailCache[ev.id] || { stats: [], lineups: [], events: [], h2h: [], standings: [] };

  let tabs = [];
  if (isIndividualOrTour) {
    tabs = [{ id: 'summary', label: dtype === 'leaderboard' ? 'Leaderboard' : 'Détails & Programme' }];
  } else if (isDuelOrFight) {
    tabs = [
      { id: 'summary', label: dtype === 'fight' ? 'Carte des combats' : 'Résumé' },
      { id: 'stats',   label: `Stats (${detail.stats.length})` },
      { id: 'h2h',     label: `H2H (${detail.h2h.length})` },
    ];
  } else {
    tabs = [
      { id: 'summary',   label: 'Résumé' },
      { id: 'lineups',   label: `Compos (${detail.lineups.length})` },
      { id: 'stats',     label: `Stats (${detail.stats.length})` },
      { id: 'h2h',       label: `H2H (${detail.h2h.length})` },
      { id: 'standings', label: 'Classement' },
    ];
  }

  const activeTab = tabs.some((t) => t.id === state.detailTab) ? state.detailTab : tabs[0].id;

  let headerCardHtml = '';
  if (isIndividualOrTour) {
    headerCardHtml = `
      <div class="p-5 rounded-3xl bg-m3-bgLight dark:bg-m3-surfaceHighDark/60 border border-m3-outlineLight dark:border-m3-outlineDark space-y-3">
        <div class="flex items-start justify-between gap-3">
          <div class="space-y-1">
            <span class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase text-white" style="background:${svc.color}">${escapeHtml(svc.name)}</span>
            <h2 class="text-lg sm:text-xl font-black">${escapeHtml(ev.title || ev.leagueName)}</h2>
            ${ev.round && ev.round !== ev.title ? `<p class="text-xs font-semibold text-slate-500">${escapeHtml(translateLabelFr(ev.round))}</p>` : ''}
          </div>
          ${ev.sportId === 'formula1' ? `<button onclick="setView('autohub')" class="m3-touch px-3.5 py-2 rounded-full bg-red-600 text-white text-xs font-bold shrink-0">Ouvrir Auto / Moto →</button>` : ''}
          ${ev.sportId === 'winter' ? `<button onclick="setView('winter')" class="m3-touch px-3.5 py-2 rounded-full bg-sky-600 text-white text-xs font-bold shrink-0">Ouvrir Sports d'Hiver →</button>` : ''}
        </div>
        <div class="flex flex-wrap gap-3 text-xs text-slate-500">
          ${ev.date ? `<span class="flex items-center gap-1"><span class="material-symbols-outlined text-[15px]">calendar_today</span>${escapeHtml(formatDateFr(ev.date))}</span>` : ''}
          ${ev.venue ? `<span class="flex items-center gap-1"><span class="material-symbols-outlined text-[15px]">location_on</span>${escapeHtml(ev.venue)}</span>` : ''}
        </div>
      </div>
    `;
  } else {
    const favH = state.favs.teams.some((t) => normalizeText(t.name) === normalizeText(ev.home.name));
    const favA = state.favs.teams.some((t) => normalizeText(t.name) === normalizeText(ev.away.name));
    headerCardHtml = `
      <div class="p-5 rounded-3xl bg-m3-bgLight dark:bg-m3-surfaceHighDark/60 border border-m3-outlineLight dark:border-m3-outlineDark">
        <div class="grid grid-cols-3 items-center gap-3 text-center">
          <div class="flex flex-col items-center gap-2">
            <div onclick="${isDuelOrFight ? `openAthleteModal('${escapeJsStr(ev.home.name)}', '${escapeJsStr(ev.leagueName)}')` : `openTeamModal('${escapeJsStr(ev.home.name)}', '${escapeJsStr(ev.sportId)}', ${ev.leagueId || 'null'}, '${escapeJsStr(ev.home.logo || '')}')`}" class="cursor-pointer flex flex-col items-center gap-2 hover:opacity-80">
              ${renderTeamLogo(ev.home, 'lg')}
              <p class="font-black text-xs sm:text-sm underline decoration-dotted underline-offset-4">${escapeHtml(ev.home.name)}</p>
            </div>
            <button onclick="toggleFavTeam('${escapeJsStr(ev.home.name)}', '${escapeJsStr(ev.home.logo || '')}', '${ev.sportId}', event)" class="text-[11px] font-bold ${favH ? 'text-amber-400' : 'text-slate-400'}">
              ${favH ? '★ Favori' : '☆ Suivre'}
            </button>
          </div>
          <div>
            ${dtype === 'duel' && (ev.sets?.p1?.length || ev.sets?.p2?.length) ? `
              <div class="space-y-1">
                <p class="text-lg sm:text-2xl font-black tabular-nums">${escapeHtml(ev.sets.p1.join(' • '))}</p>
                <p class="text-[10px] font-bold text-slate-400 uppercase">vs</p>
                <p class="text-lg sm:text-2xl font-black tabular-nums">${escapeHtml(ev.sets.p2.join(' • '))}</p>
              </div>
            ` : `
              <p class="text-2xl sm:text-3xl font-black tabular-nums">${escapeHtml(ev.home.score)} <span class="text-slate-400">-</span> ${escapeHtml(ev.away.score)}</p>
            `}
            ${ev.venue ? `<p class="text-[10px] text-slate-500 mt-1">${escapeHtml(ev.venue)}</p>` : ''}
            ${(ev.round || ev.leagueName) ? `<p class="text-[11px] font-bold text-blue-500 mt-0.5">${escapeHtml(translateLabelFr(ev.round || ev.leagueName))}</p>` : ''}
          </div>
          <div class="flex flex-col items-center gap-2">
            <div onclick="${isDuelOrFight ? `openAthleteModal('${escapeJsStr(ev.away.name)}', '${escapeJsStr(ev.leagueName)}')` : `openTeamModal('${escapeJsStr(ev.away.name)}', '${escapeJsStr(ev.sportId)}', ${ev.leagueId || 'null'}, '${escapeJsStr(ev.away.logo || '')}')`}" class="cursor-pointer flex flex-col items-center gap-2 hover:opacity-80">
              ${renderTeamLogo(ev.away, 'lg')}
              <p class="font-black text-xs sm:text-sm underline decoration-dotted underline-offset-4">${escapeHtml(ev.away.name)}</p>
            </div>
            <button onclick="toggleFavTeam('${escapeJsStr(ev.away.name)}', '${escapeJsStr(ev.away.logo || '')}', '${ev.sportId}', event)" class="text-[11px] font-bold ${favA ? 'text-amber-400' : 'text-slate-400'}">
              ${favA ? '★ Favori' : '☆ Suivre'}
            </button>
          </div>
        </div>
      </div>
    `;
  }

  let tabBody = '';
  if (activeTab === 'summary') {
    if (dtype === 'leaderboard' && Array.isArray(ev.leaderboard) && ev.leaderboard.length > 0) {
      tabBody = `
        <div class="rounded-2xl border border-m3-outlineLight dark:border-m3-outlineDark divide-y divide-m3-outlineLight/60 dark:divide-m3-outlineDark/60">
          ${ev.leaderboard.map((g) => `
            <div onclick="openAthleteModal('${escapeJsStr(g.name)}', '${escapeJsStr(ev.leagueName)}')" class="cursor-pointer hover:bg-blue-500/5 px-4 py-3 flex items-center justify-between text-xs">
              <div class="flex items-center gap-2.5">
                <span class="font-black text-slate-400 w-6">${escapeHtml(g.pos)}</span>
                ${g.flag ? `<img src="${escapeHtml(g.flag)}" alt="" class="w-4 h-3 object-cover rounded-sm" onerror="this.style.display='none'" />` : ''}
                <span class="font-bold">${escapeHtml(g.name)}</span>
              </div>
              <span class="font-black tabular-nums text-emerald-500">${escapeHtml(g.score)}</span>
            </div>
          `).join('')}
        </div>
      `;
    } else if (dtype === 'fight' && Array.isArray(ev.bouts) && ev.bouts.length > 0) {
      tabBody = `
        <div class="space-y-2">
          ${ev.bouts.map((b) => `
            <div class="p-3 rounded-2xl bg-m3-bgLight dark:bg-m3-surfaceHighDark/50 border border-m3-outlineLight/70 dark:border-m3-outlineDark/70 flex items-center justify-between gap-3 text-xs">
              <div class="flex-1 min-w-0">
                <span class="${b.w1 ? 'font-black text-emerald-500' : 'font-bold'}">${escapeHtml(b.f1)}</span>
                <span class="text-slate-400 mx-1.5">vs</span>
                <span class="${b.w2 ? 'font-black text-emerald-500' : 'font-bold'}">${escapeHtml(b.f2)}</span>
              </div>
              <span class="text-[10px] font-bold text-slate-400 shrink-0">${escapeHtml(b.status)}</span>
            </div>
          `).join('')}
        </div>
      `;
    } else if (dtype === 'race') {
      const cInfo = findCircuitInfo(ev.venue || '', ev.title || '');
      const [sx, sy] = cInfo.startPoint || [120, 32];
      const podiumHtml = Array.isArray(ev.podium) && ev.podium.length > 0
        ? `<div class="space-y-2">${ev.podium.map((p) => `
            <div class="p-3 rounded-2xl bg-m3-bgLight dark:bg-m3-surfaceHighDark/50 border border-m3-outlineLight/70 dark:border-m3-outlineDark/70 flex items-center justify-between text-xs">
              <span class="font-black">P${p.pos} — ${escapeHtml(p.name)}</span>
              <span class="text-slate-400">${escapeHtml(p.team)}</span>
            </div>`).join('')}</div>`
        : '';
      tabBody = `
        <div class="space-y-4">
          <div class="p-4 rounded-3xl bg-slate-950/90 border border-slate-800 flex flex-col items-center justify-center relative">
            <span class="absolute top-3 left-4 text-[10px] font-black uppercase tracking-wider text-slate-400">${escapeHtml(cInfo.name)}</span>
            <span id="md-circuit-badge" class="absolute top-3 right-4 text-[10px] text-slate-400 font-bold"></span>
            <svg id="md-circuit-svg" viewBox="0 0 240 140" class="w-full max-w-[340px] h-36 mt-4">
              <path d="${cInfo.svgPath}" fill="none" stroke="${svc.color}" stroke-opacity="0.22" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" />
              <path d="${cInfo.svgPath}" fill="none" stroke="${svc.color}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
              <circle cx="${sx}" cy="${sy}" r="5" fill="#10B981" stroke="#0F172A" stroke-width="2" />
            </svg>
          </div>
          <div class="grid grid-cols-3 gap-2 text-xs">
            <div class="p-3 rounded-2xl bg-m3-bgLight dark:bg-m3-surfaceHighDark/50 border border-m3-outlineLight/70 dark:border-m3-outlineDark/70">
              <p class="text-[10px] text-slate-400 uppercase font-bold">Longueur</p>
              <p class="font-black">${escapeHtml(cInfo.length)}</p>
            </div>
            <div class="p-3 rounded-2xl bg-m3-bgLight dark:bg-m3-surfaceHighDark/50 border border-m3-outlineLight/70 dark:border-m3-outlineDark/70">
              <p class="text-[10px] text-slate-400 uppercase font-bold">Virages</p>
              <p class="font-black">${escapeHtml(String(cInfo.turns))}</p>
            </div>
            <div class="p-3 rounded-2xl bg-m3-bgLight dark:bg-m3-surfaceHighDark/50 border border-m3-outlineLight/70 dark:border-m3-outlineDark/70">
              <p class="text-[10px] text-slate-400 uppercase font-bold">Sens</p>
              <p class="font-black">${escapeHtml(cInfo.direction)}</p>
            </div>
          </div>
          <p class="text-xs text-slate-500 p-3 rounded-2xl bg-m3-bgLight dark:bg-m3-surfaceHighDark/50">${escapeHtml(cInfo.description)}</p>
          ${podiumHtml}
        </div>
      `;
    } else if (ev.sportId === 'darts' && detail.events.length === 0) {
      const setsHtml = (ev.sets?.p1?.length)
        ? `<div class="p-3 rounded-2xl bg-m3-bgLight dark:bg-m3-surfaceHighDark/50 border border-m3-outlineLight/70 dark:border-m3-outlineDark/70 space-y-1.5 text-xs">
             <p class="text-[10px] font-black uppercase text-slate-400">Détail par sets / legs</p>
             <div class="flex justify-between font-bold"><span>${escapeHtml(ev.home.name)}</span><span class="tabular-nums">${ev.sets.p1.map((s) => `<span class="inline-block w-5 text-center">${escapeHtml(s)}</span>`).join('')}</span></div>
             <div class="flex justify-between font-bold"><span>${escapeHtml(ev.away.name)}</span><span class="tabular-nums">${ev.sets.p2.map((s) => `<span class="inline-block w-5 text-center">${escapeHtml(s)}</span>`).join('')}</span></div>
           </div>`
        : '';
      const quickStats = detail.stats.length > 0
        ? `<div class="p-3 rounded-2xl bg-m3-bgLight dark:bg-m3-surfaceHighDark/50 border border-m3-outlineLight/70 dark:border-m3-outlineDark/70 space-y-2">
             <p class="text-[10px] font-black uppercase text-slate-400">Statistiques clés (Darts)</p>
             ${detail.stats.slice(0, 6).map((s) => `<div class="flex justify-between text-xs font-bold"><span class="tabular-nums">${escapeHtml(s.home)}</span><span class="text-slate-500 font-normal">${escapeHtml(translateLabelFr(s.label))}</span><span class="tabular-nums">${escapeHtml(s.away)}</span></div>`).join('')}
           </div>`
        : '';
      tabBody = (setsHtml || quickStats)
        ? `<div class="space-y-3">${setsHtml}${quickStats}</div>`
        : `<p class="text-xs text-slate-500 p-4 rounded-2xl bg-m3-bgLight dark:bg-m3-surfaceHighDark/50">${state.apiConfig.sportsApiProKey ? 'Match programmé ou sans statistiques temps réel disponibles pour le moment.' : 'Ajoutez votre clé gratuite SportsAPI Pro dans Paramètres pour afficher les moyennes, 180s et checkouts en direct.'}</p>`;
    } else {
      tabBody = detail.events.length === 0
        ? `<p class="text-xs text-slate-500 p-4 rounded-2xl bg-m3-bgLight dark:bg-m3-surfaceHighDark/50">Aucun détail supplémentaire enregistré pour cet événement.</p>`
        : `<div class="space-y-2">${detail.events.map((e) => `
            <div class="p-3 rounded-2xl bg-m3-bgLight dark:bg-m3-surfaceHighDark/50 border border-m3-outlineLight/70 dark:border-m3-outlineDark/70 flex items-center justify-between gap-2 text-xs">
              <div class="flex items-center gap-3 min-w-0">
                <span class="px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-500 font-black tabular-nums shrink-0">${escapeHtml(e.time)}</span>
                <div class="min-w-0">
                  <p class="font-bold leading-snug">${escapeHtml(translateEventTextFr(e.player || e.type))}</p>
                  <p class="text-[11px] text-slate-500 truncate">${escapeHtml(translateEventTextFr(e.detail || e.team || ''))}</p>
                </div>
              </div>
              <span class="text-[10px] font-extrabold uppercase text-slate-400 shrink-0">${escapeHtml(translateLabelFr(e.type))}</span>
            </div>
          `).join('')}</div>`;
    }
  } else if (activeTab === 'lineups') {
    tabBody = detail.lineups.length === 0
      ? `<p class="text-xs text-slate-500 p-4 rounded-2xl bg-m3-bgLight dark:bg-m3-surfaceHighDark/50">Compositions non disponibles pour ce match.</p>`
      : `<div class="grid grid-cols-1 lg:grid-cols-2 gap-4">${detail.lineups.map((l) => `
          <div class="p-4 rounded-2xl bg-m3-bgLight dark:bg-m3-surfaceHighDark/50 border border-m3-outlineLight/70 dark:border-m3-outlineDark/70 space-y-2">
            <div class="flex items-center justify-between"><h4 class="font-black text-xs">${escapeHtml(l.team)}</h4><span class="text-[10px] font-bold text-blue-500">${escapeHtml(l.formation || '')}</span></div>
            <div class="space-y-1 text-xs">
              ${(l.startXI || []).map((p) => `<div onclick="openAthleteModal('${escapeJsStr(p.name)}', '${escapeJsStr(l.team)}')" class="cursor-pointer hover:text-blue-500 flex justify-between py-0.5"><span>${escapeHtml(p.name)}</span><span class="text-slate-400">${escapeHtml(p.num)} ${escapeHtml(p.pos)}</span></div>`).join('')}
            </div>
          </div>
        `).join('')}</div>`;
  } else if (activeTab === 'stats') {
    tabBody = detail.stats.length === 0
      ? `<p class="text-xs text-slate-500 p-4 rounded-2xl bg-m3-bgLight dark:bg-m3-surfaceHighDark/50">Statistiques détaillées non disponibles pour cet événement.</p>`
      : `<div class="space-y-3">${detail.stats.map((s) => {
          const hVal = parseFloat(String(s.home).replace('%', '')) || 0;
          const aVal = parseFloat(String(s.away).replace('%', '')) || 0;
          const tot = (hVal + aVal) || 1;
          const pct = Math.round((hVal / tot) * 100);
          return `
            <div class="space-y-1">
              <div class="flex justify-between text-xs font-bold">
                <span class="tabular-nums">${escapeHtml(s.home)}</span>
                <span class="text-slate-500 text-[11px]">${escapeHtml(translateLabelFr(s.label))}</span>
                <span class="tabular-nums">${escapeHtml(s.away)}</span>
              </div>
              <div class="h-2 rounded-full bg-red-500/30 overflow-hidden flex">
                <div class="h-full bg-blue-500" style="width:${pct}%"></div>
              </div>
            </div>
          `;
        }).join('')}</div>`;
  } else if (activeTab === 'h2h') {
    tabBody = detail.h2h.length === 0
      ? `<p class="text-xs text-slate-500 p-4 rounded-2xl bg-m3-bgLight dark:bg-m3-surfaceHighDark/50">Historique des confrontations indisponible.</p>`
      : `<div class="space-y-2">${detail.h2h.map((m) => `
          <div class="p-3 rounded-2xl bg-m3-bgLight dark:bg-m3-surfaceHighDark/50 border border-m3-outlineLight/70 dark:border-m3-outlineDark/70 flex items-center justify-between text-xs">
            <span class="text-slate-400 text-[11px]">${escapeHtml(m.date)}</span>
            <span class="font-bold">${escapeHtml(m.home.name)} ${escapeHtml(m.home.score)} - ${escapeHtml(m.away.score)} ${escapeHtml(m.away.name)}</span>
          </div>
        `).join('')}</div>`;
  } else {
    tabBody = renderStandingsTable(detail.standings, ev);
  }

  container.innerHTML = `
    <div class="p-4 sm:p-6 space-y-5">
      <div class="flex items-center justify-between gap-2">
        <button onclick="closeMobileDetail()" class="md:hidden m3-touch px-3 py-1.5 rounded-full bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark text-xs font-bold flex items-center gap-1">
          <span class="material-symbols-outlined text-[16px]">arrow_back</span>Retour
        </button>
        <div class="flex items-center gap-2 text-xs font-extrabold" style="color:${svc.color}">
          <span class="material-symbols-outlined text-[18px]">${svc.icon}</span>
          <span>${escapeHtml(ev.leagueName)}</span>
        </div>
        <span class="text-[11px] font-bold px-2.5 py-1 rounded-full ${ev.status === 'live' ? 'bg-red-500/15 text-red-500' : 'bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark text-slate-500'}">
          ${ev.status === 'live' ? `● ${escapeHtml(translateLabelFr(ev.clock))}` : escapeHtml(translateLabelFr(ev.clock))}
        </span>
      </div>

      ${headerCardHtml}

      ${(() => {
        const media = getMatchMediaMeta(ev, detail);
        const showHighlights = ev.status === 'finished' || media.videos.length > 0;
        return `
          <div class="p-3.5 rounded-2xl bg-m3-bgLight dark:bg-m3-surfaceHighDark/60 border border-m3-outlineLight/80 dark:border-m3-outlineDark/80 space-y-2.5">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-2 flex-wrap text-xs">
                <span class="px-2.5 py-1 rounded-full font-black text-[10px] uppercase ${media.isFree ? 'bg-emerald-500/15 text-emerald-500' : 'bg-slate-500/15 text-slate-400'}">
                  ${media.isFree ? 'Direct gratuit' : 'Diffusion TV / Abonnement'}
                </span>
                ${media.channel ? `<span class="font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1"><span class="material-symbols-outlined text-[15px]">tv</span>${escapeHtml(media.channel)}</span>` : ''}
              </div>
              <div class="flex flex-wrap items-center gap-2">
                ${media.freeUrl ? `
                  <a href="${escapeHtml(media.freeUrl)}" target="_blank" rel="noopener noreferrer" class="m3-touch px-3 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-black inline-flex items-center gap-1">
                    <span class="material-symbols-outlined text-[15px]">play_circle</span>${escapeHtml(media.freeLabel)}
                  </a>
                ` : ''}
                ${media.canalUrl ? `
                  <a href="${escapeHtml(media.canalUrl)}" target="_blank" rel="noopener noreferrer" class="m3-touch px-3 py-1.5 rounded-full bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-white text-[11px] font-black inline-flex items-center gap-1">
                    <span class="material-symbols-outlined text-[15px]">live_tv</span>Ouvrir Canal+ Live
                  </a>
                ` : ''}
                ${showHighlights ? `
                  <a href="${escapeHtml(media.ytSearchUrl)}" target="_blank" rel="noopener noreferrer" class="m3-touch px-3 py-1.5 rounded-full bg-red-600/15 hover:bg-red-600/25 text-red-500 border border-red-500/30 text-[11px] font-black inline-flex items-center gap-1">
                    <span class="material-symbols-outlined text-[15px]">smart_display</span>Vidéo / Temps forts YouTube
                  </a>
                ` : ''}
              </div>
            </div>
            ${media.videos.length > 0 ? `
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                ${media.videos.slice(0, 4).map((v) => `
                  <a href="${escapeHtml(v.url)}" target="_blank" rel="noopener noreferrer" class="p-2 rounded-xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight/60 dark:border-m3-outlineDark/60 hover:border-blue-500 flex items-center gap-2.5">
                    ${v.thumb ? `<img src="${escapeHtml(v.thumb)}" alt="" class="w-14 h-10 rounded-lg object-cover shrink-0" />` : `<span class="w-14 h-10 rounded-lg bg-red-500/15 text-red-500 flex items-center justify-center shrink-0"><span class="material-symbols-outlined">play_arrow</span></span>`}
                    <span class="text-[11px] font-bold line-clamp-2">${escapeHtml(v.title)}</span>
                  </a>
                `).join('')}
              </div>
            ` : ''}
          </div>
        `;
      })()}

      <div class="flex items-center gap-1.5 overflow-x-auto m3-hscroll pb-1">
        ${tabs.map((t) => `
          <button onclick="setDetailTab('${t.id}')" class="m3-touch shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold ${
            activeTab === t.id ? 'bg-blue-600 text-white' : 'bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark text-slate-600 dark:text-slate-300'
          }">${t.label}</button>
        `).join('')}
      </div>

      <div>${tabBody}</div>
    </div>
  `;
  if (dtype === 'race') {
    const cInfo = findCircuitInfo(ev.venue || '', ev.title || '');
    hydrateCircuitSvg('md-circuit-svg', cInfo, 'md-circuit-badge');
  }
}
