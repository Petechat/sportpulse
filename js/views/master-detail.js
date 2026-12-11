import { SPORT_LIST, getService, getLeagueKey } from '../core/config.js';
import { state } from '../core/state.js';
import { escapeHtml, escapeJsStr, formatDateFr, normalizeText, renderFormBadges, renderTeamLogo } from '../core/utils.js';
import { getLiveEventsList } from '../providers/aggregator.js';
import { isEventFavorite } from './hub.js';

export function renderMatchCard(ev) {
  const selected = state.selectedEventId === ev.id;
  const svc = getService(ev.sportId);
  const favHome = state.favs.teams.some((t) => normalizeText(t.name) === normalizeText(ev.home.name));
  const favAway = state.favs.teams.some((t) => normalizeText(t.name) === normalizeText(ev.away.name));

  return `
    <div onclick="selectEvent('${escapeJsStr(ev.id)}', true)" class="m3-touch cursor-pointer p-3 rounded-2xl border transition ${
      selected
        ? 'bg-blue-600/10 border-blue-500 shadow-sm'
        : 'bg-m3-surfaceLight dark:bg-m3-surfaceDark border-m3-outlineLight dark:border-m3-outlineDark hover:border-blue-500/60'
    }">
      <div class="flex items-center justify-between text-[10px] font-bold mb-2">
        <span class="truncate max-w-[160px]" style="color:${svc.color}">${escapeHtml(ev.round || ev.leagueName)}</span>
        <span class="px-2 py-0.5 rounded-full ${
          ev.status === 'live' ? 'bg-red-500/15 text-red-500 font-black' : 'bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark text-slate-500'
        }">${ev.status === 'live' ? `● ${escapeHtml(ev.clock)}` : escapeHtml(ev.clock)}</span>
      </div>

      ${ev.displayType === 'race' ? `
        <p class="font-extrabold text-xs">${escapeHtml(ev.title || ev.home.name)}</p>
        <p class="text-[10px] text-slate-500 mt-0.5">${escapeHtml(ev.venue || '')}</p>
      ` : `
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
      `}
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
        <p class="font-bold text-sm">${state.isLoadingDaily || state.isLoadingLive ? 'Chargement en cours...' : 'Aucun match trouvé'}</p>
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

  list.innerHTML = Object.values(groups).map((g) => {
    const svc = getService(g.sportId);
    const collapsed = state.collapsedLeagues.has(g.key);
    const isFavLg = state.favs.leagues.includes(g.key);
    return `
      <div class="space-y-1.5">
        <div class="flex items-center justify-between px-2 py-1.5 rounded-xl bg-m3-surfaceHighLight/70 dark:bg-m3-surfaceHighDark/70">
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

export function renderStandingsTable(standings, ev = null) {
  if (!standings || standings.length === 0) {
    return `<p class="text-xs text-slate-500 p-4 rounded-2xl bg-m3-bgLight dark:bg-m3-surfaceHighDark/50">Classement non disponible pour cette compétition.</p>`;
  }
  const hName = ev ? normalizeText(ev.home.name) : '';
  const aName = ev ? normalizeText(ev.away.name) : '';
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
              <tr class="${hl ? 'bg-blue-500/10 font-bold' : ''}">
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
        <p class="font-bold text-sm">Sélectionnez une rencontre</p>
        <p class="text-xs mt-1">Consultez les compositions, statistiques, face-à-face et classements.</p>
      </div>
    `;
    return;
  }

  const svc = getService(ev.sportId);
  const detail = state.detailCache[ev.id] || { stats: [], lineups: [], events: [], h2h: [], standings: [] };
  const tabs = [
    { id: 'summary',   label: 'Résumé' },
    { id: 'lineups',   label: `Compos (${detail.lineups.length})` },
    { id: 'stats',     label: `Stats (${detail.stats.length})` },
    { id: 'h2h',       label: `H2H (${detail.h2h.length})` },
    { id: 'standings', label: 'Classement' },
  ];

  const favH = state.favs.teams.some((t) => normalizeText(t.name) === normalizeText(ev.home.name));
  const favA = state.favs.teams.some((t) => normalizeText(t.name) === normalizeText(ev.away.name));

  let tabBody = '';
  if (state.detailTab === 'summary') {
    tabBody = detail.events.length === 0
      ? `<p class="text-xs text-slate-500 p-4 rounded-2xl bg-m3-bgLight dark:bg-m3-surfaceHighDark/50">Aucun temps fort enregistré pour le moment.</p>`
      : `<div class="space-y-2">${detail.events.map((e) => `
          <div class="p-3 rounded-2xl bg-m3-bgLight dark:bg-m3-surfaceHighDark/50 border border-m3-outlineLight/70 dark:border-m3-outlineDark/70 flex items-center justify-between text-xs">
            <div class="flex items-center gap-3 min-w-0">
              <span class="px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-500 font-black tabular-nums">${escapeHtml(e.time)}</span>
              <div class="min-w-0">
                <p class="font-bold truncate">${escapeHtml(e.player || e.type)}</p>
                <p class="text-[11px] text-slate-500 truncate">${escapeHtml(e.detail || e.team || '')}</p>
              </div>
            </div>
            <span class="text-[10px] font-extrabold uppercase text-slate-400 shrink-0">${escapeHtml(e.type)}</span>
          </div>
        `).join('')}</div>`;
  } else if (state.detailTab === 'lineups') {
    tabBody = detail.lineups.length === 0
      ? `<p class="text-xs text-slate-500 p-4 rounded-2xl bg-m3-bgLight dark:bg-m3-surfaceHighDark/50">Compositions non disponibles pour ce match.</p>`
      : `<div class="grid grid-cols-1 lg:grid-cols-2 gap-4">${detail.lineups.map((l) => `
          <div class="p-4 rounded-2xl bg-m3-bgLight dark:bg-m3-surfaceHighDark/50 border border-m3-outlineLight/70 dark:border-m3-outlineDark/70 space-y-2">
            <div class="flex items-center justify-between"><h4 class="font-black text-xs">${escapeHtml(l.team)}</h4><span class="text-[10px] font-bold text-blue-500">${escapeHtml(l.formation || '')}</span></div>
            <div class="space-y-1 text-xs">
              ${(l.startXI || []).map((p) => `<div class="flex justify-between"><span>${escapeHtml(p.name)}</span><span class="text-slate-400">${escapeHtml(p.num)} ${escapeHtml(p.pos)}</span></div>`).join('')}
            </div>
          </div>
        `).join('')}</div>`;
  } else if (state.detailTab === 'stats') {
    tabBody = detail.stats.length === 0
      ? `<p class="text-xs text-slate-500 p-4 rounded-2xl bg-m3-bgLight dark:bg-m3-surfaceHighDark/50">Statistiques détaillées non disponibles pour ce match.</p>`
      : `<div class="space-y-3">${detail.stats.map((s) => {
          const hVal = parseFloat(String(s.home).replace('%', '')) || 0;
          const aVal = parseFloat(String(s.away).replace('%', '')) || 0;
          const tot = (hVal + aVal) || 1;
          const pct = Math.round((hVal / tot) * 100);
          return `
            <div class="space-y-1">
              <div class="flex justify-between text-xs font-bold">
                <span class="tabular-nums">${escapeHtml(s.home)}</span>
                <span class="text-slate-500 text-[11px]">${escapeHtml(s.label)}</span>
                <span class="tabular-nums">${escapeHtml(s.away)}</span>
              </div>
              <div class="h-2 rounded-full bg-red-500/30 overflow-hidden flex">
                <div class="h-full bg-blue-500" style="width:${pct}%"></div>
              </div>
            </div>
          `;
        }).join('')}</div>`;
  } else if (state.detailTab === 'h2h') {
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
          ${ev.status === 'live' ? `● ${escapeHtml(ev.clock)}` : escapeHtml(ev.clock)}
        </span>
      </div>

      <div class="p-5 rounded-3xl bg-m3-bgLight dark:bg-m3-surfaceHighDark/60 border border-m3-outlineLight dark:border-m3-outlineDark">
        <div class="grid grid-cols-3 items-center gap-3 text-center">
          <div class="flex flex-col items-center gap-2">
            ${renderTeamLogo(ev.home, 'lg')}
            <p class="font-black text-xs sm:text-sm">${escapeHtml(ev.home.name)}</p>
            <button onclick="toggleFavTeam('${escapeJsStr(ev.home.name)}', '${escapeJsStr(ev.home.logo || '')}', '${ev.sportId}', event)" class="text-[11px] font-bold ${favH ? 'text-amber-400' : 'text-slate-400'}">
              ${favH ? '★ Favori' : '☆ Suivre'}
            </button>
          </div>
          <div>
            <p class="text-2xl sm:text-3xl font-black tabular-nums">${escapeHtml(ev.home.score)} <span class="text-slate-400">-</span> ${escapeHtml(ev.away.score)}</p>
            ${ev.venue ? `<p class="text-[10px] text-slate-500 mt-1">${escapeHtml(ev.venue)}</p>` : ''}
          </div>
          <div class="flex flex-col items-center gap-2">
            ${renderTeamLogo(ev.away, 'lg')}
            <p class="font-black text-xs sm:text-sm">${escapeHtml(ev.away.name)}</p>
            <button onclick="toggleFavTeam('${escapeJsStr(ev.away.name)}', '${escapeJsStr(ev.away.logo || '')}', '${ev.sportId}', event)" class="text-[11px] font-bold ${favA ? 'text-amber-400' : 'text-slate-400'}">
              ${favA ? '★ Favori' : '☆ Suivre'}
            </button>
          </div>
        </div>
      </div>

      <div class="flex items-center gap-1.5 overflow-x-auto m3-hscroll pb-1">
        ${tabs.map((t) => `
          <button onclick="setDetailTab('${t.id}')" class="m3-touch shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold ${
            state.detailTab === t.id ? 'bg-blue-600 text-white' : 'bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark text-slate-600 dark:text-slate-300'
          }">${t.label}</button>
        `).join('')}
      </div>

      <div>${tabBody}</div>
    </div>
  `;
}
