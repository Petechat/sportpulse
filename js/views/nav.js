import { getService } from '../core/config.js';
import { state } from '../core/state.js';
import { escapeHtml } from '../core/utils.js?v=41';
import { getLiveEventsList } from '../providers/aggregator.js';

export function updateApiDot() {
  const dot = document.getElementById('api-status-dot');
  if (!dot) return;
  const hasAnyKey = Boolean(
    state.apiConfig.apiSportsKey ||
    state.apiConfig.balldontlieKey ||
    state.apiConfig.footballDataKey ||
    state.apiConfig.liveTennisKey ||
    state.apiConfig.mmaKey ||
    state.apiConfig.pandascoreKey ||
    state.apiConfig.sportsApiProKey
  );
  dot.className = `w-2.5 h-2.5 rounded-full absolute top-1.5 right-3 ${
    state.lastApiError ? 'bg-red-500' : hasAnyKey ? 'bg-emerald-500' : 'bg-blue-500'
  }`;
}

export function renderNavigation() {
  const liveCount = getLiveEventsList().length;
  const favCount = state.favs.sports.length + state.favs.leagues.length + state.favs.teams.length;

  const items = [
    { id: 'hub',       label: 'Hub',          icon: 'dashboard',          badge: null },
    { id: 'live',      label: 'En direct',    icon: 'sensors',            badge: liveCount || null, badgeCls: 'bg-red-500' },
    { id: 'results',   label: 'Matchs',       icon: 'scoreboard',         badge: null },
    { id: 'explorer',  label: 'Compétitions', icon: 'trophy',             badge: null },
    { id: 'autohub',   label: 'Auto / Moto',  icon: 'sports_motorsports', badge: null },
    { id: 'winter',    label: 'Hiver',        icon: 'ac_unit',            badge: null },
    { id: 'news',      label: 'Actus',        icon: 'newspaper',          badge: null },
    { id: 'calendar',  label: 'Calendrier',   icon: 'calendar_month',     badge: null },
    { id: 'favorites', label: 'Favoris',      icon: 'star',               badge: favCount || null, badgeCls: 'bg-amber-500' },
  ];

  const rail = document.getElementById('nav-rail-items');
  if (rail) {
    let html = items.map((it) => {
      const active = state.view === it.id;
      return `
        <button onclick="setView('${it.id}')" class="m3-touch w-full py-1.5 flex flex-col items-center gap-0.5 relative group">
          <div class="w-14 h-8 rounded-full flex items-center justify-center transition ${
            active
              ? 'bg-m3-primaryContainerLight dark:bg-m3-primaryContainerDark text-m3-primaryLight dark:text-m3-primaryDark'
              : 'text-slate-600 dark:text-slate-400 group-hover:bg-m3-surfaceHighLight dark:group-hover:bg-m3-surfaceHighDark'
          }">
            <span class="material-symbols-outlined text-[21px] ${active ? 'filled' : ''}">${it.icon}</span>
          </div>
          <span class="text-[10px] font-bold leading-tight ${active ? 'text-m3-primaryLight dark:text-m3-primaryDark' : 'text-slate-500 dark:text-slate-400'}">${it.label}</span>
          ${it.badge ? `<span class="absolute top-1 right-2.5 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-extrabold text-white flex items-center justify-center ${it.badgeCls}">${it.badge}</span>` : ''}
        </button>
      `;
    }).join('');

    if (state.favs.sports.length > 0) {
      html += `<div class="w-10 border-t border-m3-outlineLight dark:border-m3-outlineDark my-2"></div>
        <span class="text-[9px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">Sports</span>`;
      html += state.favs.sports.slice(0, 5).map((sid) => {
        const svc = getService(sid);
        const active = state.view === 'results' && state.resultsSportFilter === sid;
        return `
          <button onclick="quickSelectSport('${sid}')" class="m3-touch w-full py-1 flex flex-col items-center gap-0.5" title="${escapeHtml(svc.name)}">
            <div class="w-9 h-9 rounded-2xl flex items-center justify-center ${active ? 'ring-2 ring-blue-500 bg-blue-500/15' : 'bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark'}">
              <span class="material-symbols-outlined text-[18px]" style="color:${svc.color}">${svc.icon}</span>
            </div>
            <span class="text-[9px] font-semibold text-slate-500 truncate max-w-[68px]">${escapeHtml(svc.name)}</span>
          </button>
        `;
      }).join('');
    }
    rail.innerHTML = html;
  }

  const mobileIds = ['hub', 'live', 'results', 'autohub', 'news', 'calendar'];
  const mobileItems = mobileIds.map((id) => items.find((i) => i.id === id)).filter(Boolean);
  const mobileNav = document.getElementById('mobile-bottom-nav');
  if (mobileNav) {
    mobileNav.innerHTML = mobileItems.map((it) => {
      const active = state.view === it.id;
      return `
        <button onclick="setView('${it.id}')" class="m3-touch flex-1 min-w-0 flex flex-col items-center justify-center gap-0.5 py-1 relative">
          <span class="material-symbols-outlined text-[21px] ${active ? 'filled text-blue-600 dark:text-blue-400' : 'text-slate-500'}">${it.icon}</span>
          <span class="text-[9px] font-bold truncate max-w-full px-0.5 ${active ? 'text-blue-600 dark:text-blue-400' : 'text-slate-500'}">${it.label}</span>
        </button>
      `;
    }).join('');
  }

  updateApiDot();
}
