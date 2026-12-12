import { SPORT_LIST, getService } from '../core/config.js';
import { state } from '../core/state.js';
import { escapeHtml, escapeJsStr, formatDateFr, formatRelativeTime, renderTeamLogo } from '../core/utils.js';
import { getLiveEventsList } from '../providers/aggregator.js';
import { isEnglishArticle } from '../providers/rss.js';

export function isEventFavorite(ev) {
  if (state.favs.sports.includes(ev.sportId)) return true;
  if (state.favs.leagues.includes(`${ev.sportId}:${ev.leagueId}`)) return true;
  const h = (ev.home?.name || '').toLowerCase();
  const a = (ev.away?.name || '').toLowerCase();
  return state.favs.teams.some((t) => h.includes(t.name.toLowerCase()) || a.includes(t.name.toLowerCase()));
}

export function renderHub() {
  const container = document.getElementById('view-hub');
  if (!container) return;

  const todayEvents = state.eventsByDate[state.selectedDate] || [];
  const liveEvents = getLiveEventsList();
  const favEvents = todayEvents.filter(isEventFavorite);
  const spotlight = [...liveEvents, ...favEvents, ...todayEvents]
    .filter((e, i, arr) => arr.findIndex((x) => x.id === e.id) === i)
    .slice(0, 8);

  container.innerHTML = `
    <div class="max-w-6xl mx-auto space-y-6">
      <!-- Hero Banner -->
      <div class="p-3.5 sm:p-6 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-blue-600/20 via-m3-surfaceLight dark:via-m3-surfaceDark to-emerald-500/15 border border-blue-500/30 space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[10px] font-black uppercase tracking-wider mb-1.5">
              <span class="material-symbols-outlined text-[13px]">bolt</span>Multisport &amp; Temps Réel
            </span>
            <h1 class="text-xl sm:text-2xl font-black">SportPulse — Hub Central Multisport</h1>
            <p class="text-xs text-slate-500 mt-0.5">${formatDateFr(state.selectedDate)} • Scores, classements, sports mécaniques, hiver &amp; actus</p>
          </div>
          <div class="flex flex-wrap gap-2">
            <button onclick="setView('live')" class="m3-touch px-4 py-2 rounded-full bg-red-600 hover:bg-red-500 text-white text-xs font-extrabold flex items-center gap-1.5">
              <span class="material-symbols-outlined text-[16px]">sensors</span>Direct (${liveEvents.length})
            </button>
            <button onclick="setView('autohub')" class="m3-touch px-4 py-2 rounded-full bg-m3-surfaceLight dark:bg-m3-surfaceHighDark border border-m3-outlineLight dark:border-m3-outlineDark text-xs font-bold flex items-center gap-1.5">
              <span class="material-symbols-outlined text-[16px] text-red-500">sports_motorsports</span>Auto / Moto
            </button>
            <button onclick="setView('winter')" class="m3-touch px-4 py-2 rounded-full bg-m3-surfaceLight dark:bg-m3-surfaceHighDark border border-m3-outlineLight dark:border-m3-outlineDark text-xs font-bold flex items-center gap-1.5">
              <span class="material-symbols-outlined text-[16px] text-sky-500">ac_unit</span>Sports d'Hiver
            </button>
            <button onclick="setView('news')" class="m3-touch px-4 py-2 rounded-full bg-m3-surfaceLight dark:bg-m3-surfaceHighDark border border-m3-outlineLight dark:border-m3-outlineDark text-xs font-bold flex items-center gap-1.5">
              <span class="material-symbols-outlined text-[16px] text-blue-500">newspaper</span>Actus
            </button>
          </div>
        </div>

        <div class="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <button onclick="setView('live')" class="m3-touch text-left p-3.5 rounded-2xl bg-m3-surfaceLight/90 dark:bg-m3-surfaceDark/90 border border-m3-outlineLight dark:border-m3-outlineDark">
            <div class="flex items-center justify-between"><span class="text-[11px] font-bold text-slate-500">En direct</span><span class="w-2.5 h-2.5 rounded-full ${liveEvents.length ? 'bg-red-500 animate-live-dot' : 'bg-slate-400'}"></span></div>
            <p class="text-2xl font-black mt-1 tabular-nums">${liveEvents.length}</p>
            <p class="text-[10px] text-slate-400">rencontre(s) en cours</p>
          </button>

          <button onclick="setView('results')" class="m3-touch text-left p-3.5 rounded-2xl bg-m3-surfaceLight/90 dark:bg-m3-surfaceDark/90 border border-m3-outlineLight dark:border-m3-outlineDark">
            <div class="flex items-center justify-between"><span class="text-[11px] font-bold text-slate-500">Programme du jour</span><span class="material-symbols-outlined text-blue-500 text-[18px]">scoreboard</span></div>
            <p class="text-2xl font-black mt-1 tabular-nums">${todayEvents.length}</p>
            <p class="text-[10px] text-slate-400">${favEvents.length} dans vos favoris</p>
          </button>

          <button onclick="setView('autohub')" class="m3-touch text-left p-3.5 rounded-2xl bg-m3-surfaceLight/90 dark:bg-m3-surfaceDark/90 border border-m3-outlineLight dark:border-m3-outlineDark">
            <div class="flex items-center justify-between"><span class="text-[11px] font-bold text-slate-500">Sports Mécaniques</span><span class="material-symbols-outlined text-red-500 text-[18px]">sports_motorsports</span></div>
            <p class="text-base font-black mt-1.5">F1 • WEC • GTWC</p>
            <p class="text-[10px] text-slate-400 mt-0.5">+ MotoGP, Formula E, NASCAR</p>
          </button>

          <button onclick="setView('winter')" class="m3-touch text-left p-3.5 rounded-2xl bg-m3-surfaceLight/90 dark:bg-m3-surfaceDark/90 border border-m3-outlineLight dark:border-m3-outlineDark">
            <div class="flex items-center justify-between"><span class="text-[11px] font-bold text-slate-500">Sports d'Hiver</span><span class="material-symbols-outlined text-sky-500 text-[18px]">ac_unit</span></div>
            <p class="text-base font-black mt-1.5">Biathlon &amp; Ski</p>
            <p class="text-[10px] text-slate-400 mt-0.5">Coupe du Monde &amp; Calendriers</p>
          </button>
        </div>
      </div>

      <!-- Tous les sports -->
      <div class="space-y-2.5">
        <div class="flex items-center justify-between px-1">
          <h2 class="font-black text-xs uppercase tracking-wider text-slate-500">Toutes les disciplines (${SPORT_LIST.length})</h2>
          <button onclick="openFavModal()" class="text-xs font-bold text-amber-500 hover:underline">Gérer mes favoris</button>
        </div>
        <div class="flex items-center gap-2 overflow-x-auto m3-hscroll pb-1.5">
          ${SPORT_LIST.map((svc) => {
            const cnt = todayEvents.filter((e) => e.sportId === svc.id).length;
            const action = svc.id === 'winter' ? "setView('winter')" : `openExplorerSport('${svc.id}')`;
            return `
              <button onclick="${action}" class="m3-touch shrink-0 px-3.5 py-2.5 rounded-2xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark hover:border-blue-500 flex items-center gap-2.5">
                <div class="w-9 h-9 rounded-xl flex items-center justify-center" style="background:${svc.color}20">
                  <span class="material-symbols-outlined text-[20px]" style="color:${svc.color}">${svc.icon}</span>
                </div>
                <div class="text-left">
                  <p class="text-xs font-extrabold leading-tight">${escapeHtml(svc.name)}</p>
                  <p class="text-[10px] text-slate-400">${cnt > 0 ? `${cnt} auj.` : `${svc.leagues.length} comp.`}</p>
                </div>
              </button>
            `;
          }).join('')}
        </div>
      </div>

      ${favEvents.length > 0 ? `
        <div class="space-y-2.5">
          <div class="flex items-center justify-between px-1">
            <h2 class="font-black text-xs uppercase tracking-wider text-amber-500 flex items-center gap-1.5">
              <span>★</span>Vos Favoris du Jour (${favEvents.length})
            </h2>
            <button onclick="setView('favorites')" class="text-xs font-bold text-amber-500 hover:underline">Voir mes favoris →</button>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            ${favEvents.slice(0, 4).map((ev) => {
              const svc = getService(ev.sportId);
              return `
                <div onclick="openEventInResults('${escapeJsStr(ev.id)}', '${ev.date}')" class="m3-touch cursor-pointer p-3.5 rounded-3xl bg-amber-500/[0.06] dark:bg-amber-500/[0.08] border border-amber-400/70 hover:border-amber-400 flex flex-col justify-between gap-2.5 shadow-sm">
                  <div class="flex items-center justify-between text-[10px] font-extrabold">
                    <span class="truncate max-w-[140px] flex items-center gap-1" style="color:${svc.color}"><span class="text-amber-400">★</span>${escapeHtml(ev.leagueName)}</span>
                    <span class="${ev.status === 'live' ? 'text-red-500' : 'text-slate-400'}">${ev.status === 'live' ? `● ${escapeHtml(ev.clock)}` : escapeHtml(ev.clock)}</span>
                  </div>
                  ${(ev.displayType === 'race' || ev.displayType === 'tournament' || ev.displayType === 'leaderboard') ? `
                    <p class="font-extrabold text-xs leading-snug">${escapeHtml(ev.title || ev.home.name)}</p>
                    <p class="text-[10px] text-slate-500 truncate">${escapeHtml(ev.venue || ev.round || '')}</p>
                  ` : `
                    <div class="space-y-1.5">
                      <div class="flex items-center justify-between gap-2 text-xs">
                        <div class="flex items-center gap-1.5 min-w-0">${renderTeamLogo(ev.home, 'sm')}<span class="font-bold truncate">${escapeHtml(ev.home.name)}</span></div>
                        <span class="font-black tabular-nums">${escapeHtml(ev.home.score)}</span>
                      </div>
                      <div class="flex items-center justify-between gap-2 text-xs">
                        <div class="flex items-center gap-1.5 min-w-0">${renderTeamLogo(ev.away, 'sm')}<span class="font-bold truncate">${escapeHtml(ev.away.name)}</span></div>
                        <span class="font-black tabular-nums">${escapeHtml(ev.away.score)}</span>
                      </div>
                    </div>
                  `}
                </div>
              `;
            }).join('')}
          </div>
        </div>
      ` : ''}

      ${favEvents.length > 0 ? `
        <div class="space-y-2.5">
          <div class="flex items-center justify-between px-1">
            <h2 class="font-black text-xs uppercase tracking-wider text-amber-500 flex items-center gap-1.5">
              <span>★</span>Vos Favoris du Jour (${favEvents.length})
            </h2>
            <button onclick="setView('favorites')" class="text-xs font-bold text-amber-500 hover:underline">Voir mes favoris →</button>
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            ${favEvents.slice(0, 4).map((ev) => {
              const svc = getService(ev.sportId);
              return `
                <div onclick="openEventInResults('${escapeJsStr(ev.id)}', '${ev.date}')" class="m3-touch cursor-pointer p-3.5 rounded-3xl bg-amber-500/[0.06] dark:bg-amber-500/[0.08] border border-amber-400/70 hover:border-amber-400 flex flex-col justify-between gap-2.5 shadow-sm">
                  <div class="flex items-center justify-between text-[10px] font-extrabold">
                    <span class="truncate max-w-[140px] flex items-center gap-1" style="color:${svc.color}"><span class="text-amber-400">★</span>${escapeHtml(ev.leagueName)}</span>
                    <span class="${ev.status === 'live' ? 'text-red-500' : 'text-slate-400'}">${ev.status === 'live' ? `● ${escapeHtml(ev.clock)}` : escapeHtml(ev.clock)}</span>
                  </div>
                  ${(ev.displayType === 'race' || ev.displayType === 'tournament' || ev.displayType === 'leaderboard') ? `
                    <p class="font-extrabold text-xs leading-snug">${escapeHtml(ev.title || ev.home.name)}</p>
                    <p class="text-[10px] text-slate-500 truncate">${escapeHtml(ev.venue || ev.round || '')}</p>
                  ` : `
                    <div class="space-y-1.5">
                      <div class="flex items-center justify-between gap-2 text-xs">
                        <div class="flex items-center gap-1.5 min-w-0">${renderTeamLogo(ev.home, 'sm')}<span class="font-bold truncate">${escapeHtml(ev.home.name)}</span></div>
                        <span class="font-black tabular-nums">${escapeHtml(ev.home.score)}</span>
                      </div>
                      <div class="flex items-center justify-between gap-2 text-xs">
                        <div class="flex items-center gap-1.5 min-w-0">${renderTeamLogo(ev.away, 'sm')}<span class="font-bold truncate">${escapeHtml(ev.away.name)}</span></div>
                        <span class="font-black tabular-nums">${escapeHtml(ev.away.score)}</span>
                      </div>
                    </div>
                  `}
                </div>
              `;
            }).join('')}
          </div>
        </div>
      ` : ''}

      <!-- À l'affiche & En direct -->
      <div class="space-y-2.5">
        <div class="flex items-center justify-between px-1">
          <h2 class="font-black text-xs uppercase tracking-wider text-slate-500">À l'affiche &amp; En direct</h2>
          <button onclick="setView('results')" class="text-xs font-bold text-blue-500 hover:underline">Voir tous les matchs →</button>
        </div>
        ${spotlight.length === 0 ? `
          <div class="p-8 rounded-3xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark text-center text-xs text-slate-500">
            ${state.isLoadingDaily ? 'Chargement des rencontres du jour...' : 'Aucun match trouvé pour cette date. Explorez les compétitions ou changez de date.'}
          </div>
        ` : `
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            ${spotlight.map((ev) => {
              const svc = getService(ev.sportId);
              const isFav = isEventFavorite(ev);
              return `
                <div onclick="openEventInResults('${escapeJsStr(ev.id)}', '${ev.date}')" class="m3-touch cursor-pointer p-3.5 rounded-3xl ${isFav ? 'bg-amber-500/[0.05] border-amber-400/70' : 'bg-m3-surfaceLight dark:bg-m3-surfaceDark border-m3-outlineLight dark:border-m3-outlineDark'} border hover:border-blue-500 flex flex-col justify-between gap-2.5">
                  <div class="flex items-center justify-between text-[10px] font-extrabold">
                    <span class="truncate max-w-[140px]" style="color:${svc.color}">${isFav ? '<span class="text-amber-400 mr-1">★</span>' : ''}${escapeHtml(ev.leagueName)}</span>
                    <span class="${ev.status === 'live' ? 'text-red-500' : 'text-slate-400'}">${ev.status === 'live' ? `● ${escapeHtml(ev.clock)}` : escapeHtml(ev.clock)}</span>
                  </div>
                  ${(ev.displayType === 'race' || ev.displayType === 'tournament' || ev.displayType === 'leaderboard') ? `
                    <p class="font-extrabold text-xs leading-snug">${escapeHtml(ev.title || ev.home.name)}</p>
                    <p class="text-[10px] text-slate-500 truncate">${escapeHtml(ev.venue || ev.round || '')}</p>
                  ` : `
                    <div class="space-y-1.5">
                      <div class="flex items-center justify-between gap-2 text-xs">
                        <div class="flex items-center gap-1.5 min-w-0">${renderTeamLogo(ev.home, 'sm')}<span class="font-bold truncate">${escapeHtml(ev.home.name)}</span></div>
                        <span class="font-black tabular-nums">${escapeHtml(ev.home.score)}</span>
                      </div>
                      <div class="flex items-center justify-between gap-2 text-xs">
                        <div class="flex items-center gap-1.5 min-w-0">${renderTeamLogo(ev.away, 'sm')}<span class="font-bold truncate">${escapeHtml(ev.away.name)}</span></div>
                        <span class="font-black tabular-nums">${escapeHtml(ev.away.score)}</span>
                      </div>
                    </div>
                  `}
                </div>
              `;
            }).join('')}
          </div>
        `}
      </div>

      <!-- Accès direct Championnats -->
      <div class="rounded-3xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark p-5 space-y-3">
        <h2 class="font-black text-sm flex items-center gap-2"><span class="material-symbols-outlined text-blue-500">flag</span>Accès Direct Championnats &amp; Ligues</h2>
        <div class="flex flex-wrap gap-2">
          ${[
            ['football',   61,   'Ligue 1'],
            ['football',   62,   'Ligue 2'],
            ['football',   63,   'National 1 (L3)'],
            ['football',   2,    'Champions League'],
            ['rugby',      16,   'Top 14'],
            ['rugby',      17,   'Pro D2'],
            ['basketball', 2,    'Betclic Élite'],
            ['basketball', 12,   'NBA'],
            ['handball',   34,   'StarLigue'],
            ['hockey',     57,   'NHL'],
            ['hockey',     19,   'Ligue Magnus'],
            ['tennis',     1001, 'ATP Tour'],
            ['tennis',     1002, 'WTA Tour'],
            ['mma',        1301, 'UFC / MMA'],
            ['baseball',   1201, 'MLB'],
            ['golf',       1401, 'PGA Tour'],
            ['esports',    1601, 'Dota 2 Pro'],
          ].map(([sp, lid, lbl]) => `
            <button onclick="openExplorerLeague('${sp}', ${lid})" class="m3-touch px-3.5 py-2 rounded-full text-xs font-bold bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark hover:bg-blue-500/15 hover:text-blue-500 border border-m3-outlineLight/70 dark:border-m3-outlineDark/70">
              ${escapeHtml(lbl)}
            </button>
          `).join('')}
        </div>
      </div>

      <!-- Flash Actus -->
      <div class="rounded-3xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark p-5 space-y-3">
        <div class="flex items-center justify-between gap-2">
          <h2 class="font-black text-sm flex items-center gap-2"><span class="material-symbols-outlined text-blue-500">newspaper</span>Flash Actualités Sportives</h2>
          <button onclick="setView('news')" class="text-xs font-bold text-blue-500 hover:underline">Toutes les actus →</button>
        </div>
        ${state.newsItems.length === 0 ? `
          <p class="text-xs text-slate-500 py-3">${state.isLoadingNews ? 'Chargement des actualités...' : 'Cliquez sur « Toutes les actus » pour afficher les dernières dépêches.'}</p>
        ` : `
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            ${state.newsItems.slice(0, 4).map((art) => {
              const tr = state.newsTranslations?.[art.id];
              const isTranslated = Boolean(tr && tr.active);
              const title = (isTranslated && tr.title) ? tr.title : art.title;
              const provenance = art.publisher || art.domain || art.sourceName;
              const isEn = isEnglishArticle(art);
              return `
                <div onclick="openNewsFromHub('${escapeJsStr(art.id)}')" class="m3-touch cursor-pointer rounded-2xl bg-m3-bgLight dark:bg-m3-surfaceHighDark/60 border border-m3-outlineLight/70 dark:border-m3-outlineDark/70 hover:border-blue-500 overflow-hidden flex flex-col">
                  <div class="h-24 w-full relative overflow-hidden bg-slate-800/40 shrink-0">
                    ${art.image ? `<img src="${escapeHtml(art.image)}" alt="" class="w-full h-full object-cover" onerror="handleImgError(this)" />` : ''}
                    <div style="${art.image ? 'display:none;' : 'display:flex;'}background:linear-gradient(135deg, ${art.color}40, ${art.color}15)" class="w-full h-full items-center justify-center">
                      <span class="material-symbols-outlined text-[28px]" style="color:${art.color}">${art.icon}</span>
                    </div>
                    <span class="absolute top-2 left-2 px-2 py-0.5 rounded-full text-[9px] font-black text-white shadow" style="background:${art.color}">${escapeHtml(art.sourceName)}</span>
                    ${isEn ? `
                      <button onclick="event.stopPropagation(); translateNewsItem('${escapeJsStr(art.id)}')" class="absolute top-2 right-2 px-2 py-0.5 rounded-full text-[9px] font-black bg-slate-900/80 text-white border border-white/20">
                        ${isTranslated ? 'VO' : 'VF'}
                      </button>
                    ` : ''}
                  </div>
                  <div class="p-3 space-y-1 flex-1 flex flex-col justify-between">
                    <p class="font-bold text-xs leading-snug line-clamp-2">${escapeHtml(title)}</p>
                    <p class="text-[10px] text-slate-400 font-semibold truncate">${escapeHtml(provenance)} • ${formatRelativeTime(art.pubTime)}</p>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        `}
      </div>
    </div>
  `;
}
