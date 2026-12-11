import { SPORT_LIST, getService, getLeagueKey } from '../core/config.js';
import { state, toIsoDate } from '../core/state.js';
import { escapeHtml, escapeJsStr, formatDateFr } from '../core/utils.js';
import { fetchEspnScoreboard } from '../providers/espn.js';
import { isEventFavorite } from './hub.js';
import { renderMatchCard } from './master-detail.js';

export async function loadCalendarMonth(force = false) {
  const ym = `${state.calYear}-${String(state.calMonth + 1).padStart(2, '0')}`;
  if (!force && state.calCache[ym]) {
    renderCalendar();
    return;
  }

  state.isLoadingCal = true;
  renderCalendar();

  const first = new Date(state.calYear, state.calMonth, 1);
  const last = new Date(state.calYear, state.calMonth + 1, 0);
  const range = `${toIsoDate(first).replace(/-/g, '')}-${toIsoDate(last).replace(/-/g, '')}`;

  const tasks = [];
  SPORT_LIST.forEach((svc) => {
    svc.leagues.forEach((lg) => {
      if (lg.espn) tasks.push(fetchEspnScoreboard(svc.id, lg, range));
    });
  });

  const res = await Promise.allSettled(tasks);
  const monthEvents = [];
  res.forEach((r) => {
    if (r.status === 'fulfilled') {
      r.value.forEach((ev) => {
        state.eventsIndex.set(ev.id, ev);
        monthEvents.push(ev);
      });
    }
  });

  state.calCache[ym] = monthEvents;
  state.isLoadingCal = false;
  renderCalendar();
}

export function renderCalendar() {
  const container = document.getElementById('view-calendar');
  if (!container) return;

  const ym = `${state.calYear}-${String(state.calMonth + 1).padStart(2, '0')}`;
  const rawMonthEvents = state.calCache[ym] || [];

  const filteredEvents = rawMonthEvents.filter((ev) => {
    if (state.calSportFilter !== 'all' && ev.sportId !== state.calSportFilter) return false;
    if (state.calLeagueFilter !== 'all' && getLeagueKey(ev.sportId, ev.leagueId) !== state.calLeagueFilter) return false;
    if (state.calOnlyFavs && !isEventFavorite(ev)) return false;
    return true;
  });

  const byDay = {};
  filteredEvents.forEach((ev) => {
    if (!byDay[ev.date]) byDay[ev.date] = [];
    byDay[ev.date].push(ev);
  });

  const firstDay = new Date(state.calYear, state.calMonth, 1);
  const daysInMonth = new Date(state.calYear, state.calMonth + 1, 0).getDate();
  const offset = (firstDay.getDay() + 6) % 7;
  const monthLabel = firstDay.toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  const selectedDayEvents = byDay[state.calSelectedDay] || [];

  const cells = [];
  for (let i = 0; i < offset; i++) cells.push(`<div></div>`);
  for (let d = 1; d <= daysInMonth; d++) {
    const iso = `${ym}-${String(d).padStart(2, '0')}`;
    const evs = byDay[iso] || [];
    const active = state.calSelectedDay === iso;
    cells.push(`
      <button onclick="selectCalDay('${iso}')" class="m3-touch p-2 rounded-2xl border text-left min-h-[58px] flex flex-col justify-between ${
        active
          ? 'bg-blue-600/15 border-blue-500'
          : 'bg-m3-surfaceLight dark:bg-m3-surfaceDark border-m3-outlineLight/70 dark:border-m3-outlineDark/70 hover:border-blue-500/50'
      }">
        <span class="text-xs font-black ${active ? 'text-blue-500' : ''}">${d}</span>
        ${evs.length > 0 ? `<span class="text-[10px] font-extrabold text-emerald-500">${evs.length} match${evs.length > 1 ? 's' : ''}</span>` : ''}
      </button>
    `);
  }

  container.innerHTML = `
    <div class="max-w-6xl mx-auto space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 class="text-xl font-black capitalize">${escapeHtml(monthLabel)}</h1>
          <p class="text-xs text-slate-500">${filteredEvents.length} rencontre(s) ce mois</p>
        </div>
        <div class="flex items-center gap-2">
          <button onclick="toggleCalFilters()" class="m3-touch px-3.5 py-2 rounded-full text-xs font-bold bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark flex items-center gap-1.5">
            <span class="material-symbols-outlined text-[16px]">tune</span>Filtres
          </button>
          <button onclick="shiftCalMonth(-1)" class="m3-touch w-9 h-9 rounded-full bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark flex items-center justify-center"><span class="material-symbols-outlined">chevron_left</span></button>
          <button onclick="shiftCalMonth(1)" class="m3-touch w-9 h-9 rounded-full bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark flex items-center justify-center"><span class="material-symbols-outlined">chevron_right</span></button>
        </div>
      </div>

      ${state.calFiltersOpen ? `
        <div class="p-4 rounded-3xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark flex flex-wrap items-center gap-3">
          <select onchange="setCalSportFilter(this.value)" class="px-3 py-2 rounded-xl text-xs font-bold bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark">
            <option value="all">Tous les sports</option>
            ${SPORT_LIST.map((s) => `<option value="${s.id}" ${state.calSportFilter === s.id ? 'selected' : ''}>${escapeHtml(s.name)}</option>`).join('')}
          </select>
          <label class="flex items-center gap-2 text-xs font-bold cursor-pointer">
            <input type="checkbox" ${state.calOnlyFavs ? 'checked' : ''} onchange="setCalOnlyFavs(this.checked)" /> Uniquement mes favoris
          </label>
          <button onclick="resetCalFilters()" class="text-xs font-bold text-blue-500 hover:underline ml-auto">Réinitialiser</button>
        </div>
      ` : ''}

      <div class="grid grid-cols-7 gap-2 text-center text-[10px] font-black uppercase text-slate-400">
        <div>Lun</div><div>Mar</div><div>Mer</div><div>Jeu</div><div>Ven</div><div>Sam</div><div>Dim</div>
      </div>
      <div class="grid grid-cols-7 gap-2">${cells.join('')}</div>

      <div class="space-y-3 pt-2">
        <h2 class="font-black text-sm">Programme du ${formatDateFr(state.calSelectedDay)}</h2>
        ${selectedDayEvents.length === 0 ? `<p class="text-xs text-slate-500">Aucun événement sélectionné pour ce jour.</p>` : `
          <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
            ${selectedDayEvents.map((ev) => `<div onclick="openEventInResults('${escapeJsStr(ev.id)}', '${ev.date}')" class="cursor-pointer">${renderMatchCard(ev)}</div>`).join('')}
          </div>
        `}
      </div>
    </div>
  `;
}
