import { SPORT_LIST, getService, getLeagueKey } from '../core/config.js';
import { state, TODAY_ISO, toIsoDate } from '../core/state.js';
import { escapeHtml, escapeJsStr, formatDateFr, normalizeText } from '../core/utils.js?v=41';
import { fetchEspnScoreboard } from '../providers/espn.js';
import { fetchOpenLigaMonth } from '../providers/openligadb.js';
import { fetchMlbMonth, fetchNhlMonth } from '../providers/us-leagues.js';
import { fetchF1CalendarForMonth, getStaticMotorsportCalendarEvents } from '../providers/motorsport.js';
import { fetchWinterCalendarForMonth } from '../providers/winter.js?v=41';
import { fetchDartsMonthEvents } from '../providers/darts.js';
import { apiSportsFetch, parseFootballFixture } from '../providers/api-sports.js';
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
  const firstIso = toIsoDate(first);
  const lastIso = toIsoDate(last);
  const range = `${firstIso.replace(/-/g, '')}-${lastIso.replace(/-/g, '')}`;

  const tasks = [];

  // 1. ESPN (football, NBA, NFL, rugby, tennis, golf, MMA, NASCAR, IndyCar...)
  SPORT_LIST.forEach((svc) => {
    svc.leagues.forEach((lg) => {
      if (lg.espn) tasks.push(fetchEspnScoreboard(svc.id, lg, range));
    });
  });

  // 2. OpenLigaDB (Bundesliga 1/2/3, DEL, CHL, PDC Darts, coupes EU)
  SPORT_LIST.forEach((svc) => {
    svc.leagues.forEach((lg) => {
      if (lg.openLiga) tasks.push(fetchOpenLigaMonth(svc.id, lg, ym));
    });
  });

  // 3. F1 (Jolpica - saison courante et suivante ex. 2026, 2027) + WEC / GTWC / MotoGP / FE
  tasks.push(fetchF1CalendarForMonth(ym));
  tasks.push(Promise.resolve(getStaticMotorsportCalendarEvents(ym)));

  // 3b. Fléchettes (PDC via TheSportsDB)
  tasks.push(fetchDartsMonthEvents(ym));

  // 4. Sports d'Hiver (Biathlon IBU + Ski Alpin FIS)
  tasks.push(fetchWinterCalendarForMonth(ym));

  // 5. MLB & NHL
  tasks.push(fetchMlbMonth(firstIso, lastIso));
  tasks.push(fetchNhlMonth(ym));

  // 6. API-Sports (si clé configurée : National 1, Ligue 1/2)
  if (state.apiConfig.apiSportsKey) {
    const season = Number(ym.slice(5, 7)) >= 7 ? ym.slice(0, 4) : String(Number(ym.slice(0, 4)) - 1);
    [61, 62, 63].forEach((lid) => {
      tasks.push(
        apiSportsFetch('football', `/fixtures?league=${lid}&season=${season}&from=${firstIso}&to=${lastIso}`, 3600000, force)
          .then((r) => (r.ok && Array.isArray(r.response) ? r.response.map(parseFootballFixture) : []))
      );
    });
  }

  const res = await Promise.allSettled(tasks);
  const monthEvents = [];
  const seen = new Set();

  res.forEach((r) => {
    if (r.status === 'fulfilled' && Array.isArray(r.value)) {
      r.value.forEach((ev) => {
        if (!ev.date || !ev.date.startsWith(ym)) return;
        const k = `${ev.sportId}:${ev.date}:${normalizeText(ev.title || ev.home?.name).slice(0, 12)}`;
        if (seen.has(k)) return;
        seen.add(k);
        state.eventsIndex.set(ev.id, ev);
        monthEvents.push(ev);
      });
    }
  });

  monthEvents.sort((a, b) => (a.dateTime || a.date || '').localeCompare(b.dateTime || b.date || ''));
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
    if (state.calStatusFilter === 'past' && ev.date >= TODAY_ISO && ev.status !== 'finished') return false;
    if (state.calStatusFilter === 'upcoming' && ev.date < TODAY_ISO) return false;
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
    const isToday = iso === TODAY_ISO;
    const sportColors = Array.from(new Set(evs.map((e) => getService(e.sportId).color))).slice(0, 4);
    const hasFavDay = evs.some(isEventFavorite);

    cells.push(`
      <button onclick="selectCalDay('${iso}')" class="m3-touch p-1.5 sm:p-2 rounded-xl sm:rounded-2xl border text-left min-h-[46px] sm:min-h-[62px] flex flex-col justify-between ${
        active
          ? 'bg-blue-600/15 border-blue-500'
          : isToday
            ? 'bg-emerald-500/10 border-emerald-500/50'
            : hasFavDay
              ? 'bg-amber-500/[0.06] border-amber-400/60 hover:border-amber-400'
              : 'bg-m3-surfaceLight dark:bg-m3-surfaceDark border-m3-outlineLight/70 dark:border-m3-outlineDark/70 hover:border-blue-500/50'
      }">
        <div class="flex items-center justify-between w-full">
          <span class="text-xs font-black ${active ? 'text-blue-500' : isToday ? 'text-emerald-500' : ''}">${d}</span>
          <span class="flex items-center gap-0.5">
            ${hasFavDay ? `<span class="text-[10px] text-amber-400 leading-none">★</span>` : ''}
            ${evs.length > 0 ? `<span class="text-[10px] font-extrabold text-slate-400">${evs.length}</span>` : ''}
          </span>
        </div>
        ${sportColors.length > 0 ? `
          <div class="flex items-center gap-1 flex-wrap pt-1">
            ${sportColors.map((c) => `<span class="w-2 h-2 rounded-full" style="background:${c}"></span>`).join('')}
          </div>
        ` : ''}
      </button>
    `);
  }

  container.innerHTML = `
    <div class="max-w-6xl mx-auto space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 class="text-xl font-black capitalize">${escapeHtml(monthLabel)}</h1>
          <p class="text-xs text-slate-500">${state.isLoadingCal ? 'Chargement du calendrier multisport...' : `${filteredEvents.length} événement(s) ce mois (passés, en cours & à venir)`}</p>
        </div>
        <div class="flex items-center gap-2">
          <button onclick="goCalToday()" class="m3-touch px-3.5 py-2 rounded-full text-xs font-bold bg-blue-600/15 text-blue-500 hover:bg-blue-600/25">Aujourd'hui</button>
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
          <select onchange="setCalStatusFilter(this.value)" class="px-3 py-2 rounded-xl text-xs font-bold bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark">
            <option value="all" ${state.calStatusFilter === 'all' ? 'selected' : ''}>Passés &amp; À venir</option>
            <option value="upcoming" ${state.calStatusFilter === 'upcoming' ? 'selected' : ''}>À venir uniquement</option>
            <option value="past" ${state.calStatusFilter === 'past' ? 'selected' : ''}>Passés uniquement</option>
          </select>
          <label class="flex items-center gap-2 text-xs font-bold cursor-pointer">
            <input type="checkbox" ${state.calOnlyFavs ? 'checked' : ''} onchange="setCalOnlyFavs(this.checked)" /> Uniquement mes favoris
          </label>
          <button onclick="resetCalFilters()" class="text-xs font-bold text-blue-500 hover:underline ml-auto">Réinitialiser</button>
        </div>
      ` : ''}

      <div class="grid grid-cols-7 gap-1 sm:gap-2 text-center text-[10px] font-black uppercase text-slate-400">
        <div>Lun</div><div>Mar</div><div>Mer</div><div>Jeu</div><div>Ven</div><div>Sam</div><div>Dim</div>
      </div>
      <div class="grid grid-cols-7 gap-1 sm:gap-2">${cells.join('')}</div>

      <div class="space-y-3 pt-2">
        ${(() => {
          const calGroups = {};
          selectedDayEvents.forEach((ev) => {
            const key = `${ev.sportId}:${ev.leagueName || ev.leagueId || 'other'}`;
            if (!calGroups[key]) calGroups[key] = { key, sportId: ev.sportId, leagueId: ev.leagueId, leagueName: ev.leagueName, events: [] };
            calGroups[key].events.push(ev);
          });
          const groupList = Object.values(calGroups).sort((a, b) => {
            const fa = state.favs.leagues.includes(getLeagueKey(a.sportId, a.leagueId)) || a.events.some(isEventFavorite) ? 1 : 0;
            const fb = state.favs.leagues.includes(getLeagueKey(b.sportId, b.leagueId)) || b.events.some(isEventFavorite) ? 1 : 0;
            return fb - fa;
          });
          window.__spCalGroupKeys = groupList.map((g) => g.key);
          const allCollapsed = groupList.length > 0 && groupList.every((g) => state.calCollapsedLeagues.has(g.key));

          return `
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 class="font-black text-sm">Programme du ${formatDateFr(state.calSelectedDay)}</h2>
                <span class="text-xs text-slate-500">${selectedDayEvents.length} événement(s) • ${groupList.length} compétition(s)</span>
              </div>
              ${groupList.length > 0 ? `
                <button onclick="toggleAllCalLeagues(${!allCollapsed})" class="m3-touch px-3 py-1.5 rounded-full text-[11px] font-bold bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark text-slate-600 dark:text-slate-300">
                  ${allCollapsed ? 'Tout déplier' : 'Tout plier'}
                </button>
              ` : ''}
            </div>
            ${selectedDayEvents.length === 0 ? `<p class="text-xs text-slate-500">Aucun événement sélectionné pour ce jour.</p>` : `
              <div class="space-y-2.5">
                ${groupList.map((g) => {
                  const svc = getService(g.sportId);
                  const collapsed = state.calCollapsedLeagues.has(g.key);
                  const lgKey = getLeagueKey(g.sportId, g.leagueId);
                  const isFavLg = state.favs.leagues.includes(lgKey) || state.favs.leagues.includes(g.key);
                  const hasFavGrp = isFavLg || g.events.some(isEventFavorite);
                  return `
                    <div class="rounded-2xl border ${hasFavGrp ? 'border-amber-400/70 bg-amber-500/[0.04]' : 'border-m3-outlineLight/80 dark:border-m3-outlineDark/80 bg-m3-surfaceLight/60 dark:bg-m3-surfaceDark/60'} overflow-hidden">
                      <div class="flex items-center justify-between px-3.5 py-2.5 ${hasFavGrp ? 'bg-amber-500/15' : 'bg-m3-surfaceHighLight/70 dark:bg-m3-surfaceHighDark/70'}">
                        <button onclick="toggleCalLeagueCollapse('${escapeJsStr(g.key)}')" class="flex-1 flex items-center gap-2 text-left min-w-0">
                          <span class="material-symbols-outlined text-[17px]" style="color:${svc.color}">${svc.icon}</span>
                          <span class="font-extrabold text-xs truncate">${escapeHtml(g.leagueName)}</span>
                          <span class="text-[10px] text-slate-400 font-bold">(${g.events.length})</span>
                          <span class="material-symbols-outlined text-[18px] text-slate-400 ml-auto">${collapsed ? 'expand_more' : 'expand_less'}</span>
                        </button>
                        <button onclick="toggleFavLeague('${escapeJsStr(g.key)}')" class="ml-2 text-sm ${isFavLg ? 'text-amber-400' : 'text-slate-400'}" title="Suivre cette ligue">★</button>
                      </div>
                      ${collapsed ? '' : `
                        <div class="p-3 grid grid-cols-1 md:grid-cols-2 gap-3">
                          ${g.events.map((ev) => {
                            const cardHtml = renderMatchCard(ev).replace(/onclick="selectEvent\([^"]+\)"/, '');
                            if (ev.displayType === 'race') {
                              const rdMatch = String(ev.round || '').match(/(\d+)/);
                              const payload = JSON.stringify({
                                title: ev.title || ev.leagueName,
                                leagueName: ev.leagueName,
                                venue: ev.venue || '',
                                circuit: ev.venue || '',
                                date: ev.date || '',
                                round: ev.round || '',
                                rd: rdMatch ? Number(rdMatch[1]) : 1,
                                classes: ev.classes || '',
                                seriesId: ev.seriesId || 'f1',
                                isPast: Boolean(ev.date && ev.date < TODAY_ISO),
                                color: '#EF4444',
                              }).replace(/"/g, '&quot;');
                              return `<div onclick="openCalendarRaceDetail(${payload})" class="cursor-pointer">${cardHtml}</div>`;
                            }
                            return `<div onclick="openEventInResults('${escapeJsStr(ev.id)}', '${ev.date}')" class="cursor-pointer">${cardHtml}</div>`;
                          }).join('')}
                        </div>
                      `}
                    </div>
                  `;
                }).join('')}
              </div>
            `}
          `;
        })()}
      </div>
    </div>
  `;
}
