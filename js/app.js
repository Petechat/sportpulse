import { getService } from './core/config.js';
import { state, STORAGE_KEYS, TODAY_ISO, saveFavorites, toIsoDate } from './core/state.js';
import { showToast } from './core/utils.js?v=41';
import { checkApiSportsStatus } from './providers/api-sports.js';
import { loadDailyMatches, loadLiveMatches, loadMatchDetails, runTeamSearch } from './providers/aggregator.js';
import { loadAutoHubData } from './providers/motorsport.js';
import { ensureF1DriversAndSeason, isSeriesSessionActive } from './providers/motorsport-cal.js';
import { loadWinterData } from './providers/winter.js?v=41';
import { loadAllNews, translateArticleEnToFr, translateAllEnglishNews } from './providers/rss.js';
import { renderNavigation } from './views/nav.js';
import { renderHub } from './views/hub.js';
import { renderMasterPane, renderDetailPane } from './views/master-detail.js';
import { loadExplorerData, renderExplorer } from './views/explorer.js?v=41';
import { renderAutoHub, refreshAutoHub, openRoundDetail, closeRoundDetail, openCalItem, switchOpenWecSession, testOpenWecLive, stopTestOpenWecLive } from './views/autohub.js?v=41';
import { renderWinter, refreshWinter } from './views/winter.js?v=41';
import { loadCalendarMonth, renderCalendar } from './views/calendar.js';
import { renderNews } from './views/news.js';
import { renderSettings, saveSettingsForm, clearAppCache } from './views/settings.js';
import { closeModal, openAthleteModal, openCircuitModal, openCrewModal, openFavModal, openInstallModal, openTeamModal } from './views/modals.js?v=41';

function renderAll() {
  renderNavigation();
  if (state.view === 'hub') renderHub();
  if (state.view === 'live' || state.view === 'results' || state.view === 'favorites') {
    renderMasterPane();
    renderDetailPane();
  }
  if (state.view === 'explorer') renderExplorer();
  if (state.view === 'autohub') renderAutoHub();
  if (state.view === 'winter') renderWinter();
  if (state.view === 'calendar') renderCalendar();
  if (state.view === 'news') renderNews();
  if (state.view === 'settings') renderSettings();
}

function setView(v) {
  state.view = v;
  const views = ['view-hub', 'view-master-detail', 'view-explorer', 'view-autohub', 'view-winter', 'view-calendar', 'view-news', 'view-settings'];
  views.forEach((id) => document.getElementById(id)?.classList.add('hidden'));

  if (v === 'hub') {
    document.getElementById('view-hub')?.classList.remove('hidden');
  } else if (v === 'live' || v === 'results' || v === 'favorites') {
    document.getElementById('view-master-detail')?.classList.remove('hidden');
    if (v === 'live') loadLiveMatches(false).then(renderAll);
  } else if (v === 'explorer') {
    document.getElementById('view-explorer')?.classList.remove('hidden');
    loadExplorerData(false);
  } else if (v === 'autohub') {
    document.getElementById('view-autohub')?.classList.remove('hidden');
    Promise.all([loadAutoHubData(false), ensureF1DriversAndSeason(false)]).then(renderAutoHub);
  } else if (v === 'winter') {
    document.getElementById('view-winter')?.classList.remove('hidden');
    loadWinterData(false).then(renderWinter);
  } else if (v === 'calendar') {
    document.getElementById('view-calendar')?.classList.remove('hidden');
    loadCalendarMonth(false);
  } else if (v === 'news') {
    document.getElementById('view-news')?.classList.remove('hidden');
    loadAllNews(false).then(renderNews);
  } else if (v === 'settings') {
    document.getElementById('view-settings')?.classList.remove('hidden');
  }

  renderAll();
}

function setExactDate(iso) {
  if (!iso) return;
  state.selectedDate = iso;
  const dp = document.getElementById('date-picker');
  if (dp) dp.value = iso;
  loadDailyMatches(false).then(renderAll);
}

function shiftDate(delta) {
  const d = new Date(`${state.selectedDate}T12:00:00`);
  d.setDate(d.getDate() + delta);
  setExactDate(toIsoDate(d));
}

function shiftDateMobile() {
  const next = prompt('Date (AAAA-MM-JJ) :', state.selectedDate);
  if (next && /^\d{4}-\d{2}-\d{2}$/.test(next.trim())) setExactDate(next.trim());
}

// Exposition globale pour les gestionnaires inline
Object.assign(window, {
  setView,
  setExactDate,
  shiftDate,
  shiftDateMobile,
  setToday: () => setExactDate(TODAY_ISO),
  openFavModal,
  openInstallModal,
  closeModal,
  saveSettingsForm,
  clearAppCache,
  refreshAutoHub,
  refreshWinter,
  openExplorerSport: (sportId) => {
    const svc = getService(sportId);
    state.expSport = sportId;
    state.expLeagueId = svc.leagues[0]?.id || 1;
    state.expSeason = svc.defaultSeason || '2026';
    setView('explorer');
  },
  openExplorerLeague: (sportId, leagueId) => {
    const svc = getService(sportId);
    state.expSport = sportId;
    state.expLeagueId = leagueId;
    state.expSeason = svc.defaultSeason || '2026';
    setView('explorer');
  },
  setExplorerSport: (sportId) => window.openExplorerSport(sportId),
  setExplorerSeason: (yr) => { state.expSeason = yr; loadExplorerData(true); },
  setExplorerTab: (tab) => { state.expTab = tab; loadExplorerData(false); },
  quickSelectSport: (sportId) => { state.resultsSportFilter = sportId; setView('results'); },
  setResultsSport: (sportId) => { state.resultsSportFilter = sportId; renderMasterPane(); },
  setFavSubFilter: (id) => { state.favSubFilter = id; renderMasterPane(); },
  setDetailTab: (tab) => { state.detailTab = tab; renderDetailPane(); },
  toggleLeagueCollapse: (key) => {
    if (state.collapsedLeagues.has(key)) state.collapsedLeagues.delete(key);
    else state.collapsedLeagues.add(key);
    renderMasterPane();
  },
  toggleAllLeagues: (collapse) => {
    const allDay = state.eventsByDate[state.selectedDate] || [];
    if (collapse) allDay.forEach((ev) => state.collapsedLeagues.add(`${ev.sportId}:${ev.leagueId}`));
    else state.collapsedLeagues.clear();
    renderMasterPane();
  },
  openEventInResults: (eventId, dateIso) => {
    const ev = state.eventsIndex.get(eventId);
    if (ev && ev.sportId === 'winter') {
      setView('winter');
      if (window.openWinterStageModal) window.openWinterStageModal(ev.title || ev.leagueName, ev.venue || '', ev.date || '');
      return;
    }
    state.selectedEventId = eventId;
    state.detailTab = 'summary';
    if (dateIso && dateIso !== state.selectedDate) {
      state.selectedDate = dateIso;
      const dp = document.getElementById('date-picker');
      if (dp) dp.value = dateIso;
      loadDailyMatches(false).then(() => {
        if (ev) state.eventsIndex.set(ev.id, ev);
        renderAll();
      });
    }
    setView('results');
    if (ev) {
      renderDetailPane();
      loadMatchDetails(ev).then(renderDetailPane);
    }
    if (window.innerWidth < 768) {
      document.getElementById('master-pane')?.classList.add('hidden');
      document.getElementById('detail-pane')?.classList.remove('hidden');
      document.getElementById('detail-pane')?.classList.add('flex');
    }
  },
  selectEvent: (eventId, openOnMobile = false) => {
    state.selectedEventId = eventId;
    const ev = state.eventsIndex.get(eventId);
    renderMasterPane();
    if (ev) loadMatchDetails(ev).then(renderDetailPane);
    else renderDetailPane();
    if (openOnMobile && window.innerWidth < 768) {
      document.getElementById('master-pane')?.classList.add('hidden');
      document.getElementById('detail-pane')?.classList.remove('hidden');
      document.getElementById('detail-pane')?.classList.add('flex');
    }
  },
  closeMobileDetail: () => {
    document.getElementById('detail-pane')?.classList.add('hidden');
    document.getElementById('detail-pane')?.classList.remove('flex');
    document.getElementById('master-pane')?.classList.remove('hidden');
  },
  setAutoSeries: (s) => { state.autoShowGrid = false; state.autoSeries = s; state.autoSelectedRound = null; state.autoSubTab = isSeriesSessionActive(s) ? 'live' : 'calendar'; renderAutoHub(); Promise.allSettled([loadAutoHubData(false), ensureF1DriversAndSeason(false)]).then(renderAutoHub); },
  showAutoGrid: () => { state.autoShowGrid = true; state.autoSelectedRound = null; renderAutoHub(); },
  setAutoSeason: (yr) => { state.autoSeason = yr; renderAutoHub(); ensureF1DriversAndSeason(true).then(renderAutoHub); },
  setAutoSubTab: (t) => { state.autoSubTab = t; renderAutoHub(); },
  setWecClass: (c) => { state.wecClassFilter = c; renderAutoHub(); },
  setImsaClass: (c) => { state.imsaClassFilter = c; renderAutoHub(); },
  setPastRoundClass: (c) => { state.pastRoundClass = c; renderAutoHub(); },
  setTableClass: (key, val) => { if (!state.tableClassFilters) state.tableClassFilters = {}; state.tableClassFilters[key] = val; renderAutoHub(); },
  setOwecAnalyticsTab: (t) => { state.openwecAnalyticsTab = t; renderAutoHub(); },
  switchOpenWecSession,
  testOpenWecLive,
  stopTestOpenWecLive,
  setImsaClass: (c) => { state.imsaClassFilter = c; renderAutoHub(); },
  setElmsClass: (c) => { state.elmsClassFilter = c; renderAutoHub(); },
  setAlmsClass: (c) => { state.almsClassFilter = c; renderAutoHub(); },
  openRoundDetail,
  openCalItem,
  closeRoundDetail,
  openCircuitModal,
  openCalendarRaceDetail: (ev) => {
    if (ev && ev.isPast && ev.seriesId) {
      state.autoShowGrid = false;
      state.autoSeries = ev.seriesId;
      state.autoSeason = (ev.date || '2026').slice(0, 4) || '2026';
      setView('autohub');
      openRoundDetail({
        series: ev.seriesId,
        season: state.autoSeason,
        ev: { rd: ev.rd || 1, name: ev.title, circuit: ev.circuit || '', isoDate: ev.date || '', date: ev.date || '', classes: ev.classes || '' },
      });
      return;
    }
    openCircuitModal(ev);
  },
  openCircuitFromCard: (ev) => openCircuitModal(ev),
  openMotorsportEventModal: (ev) => openCircuitModal(ev),
  openCrewFromCard: (entry) => openCrewModal(entry),
  openTeamModal,
  openAthleteModal,
  setGtwcClass: (c) => { state.gtwcClassFilter = c; renderAutoHub(); },
  updateSimSelect: (series, idx, val) => { state.simSelections[series][idx] = val; renderAutoHub(); },
  resetSim: (series) => { state.simSelections[series] = ['', '', '']; renderAutoHub(); },
  setWinterTab: (t) => { state.winterTab = t; renderWinter(); },
  shiftCalMonth: (delta) => {
    const d = new Date(state.calYear, state.calMonth + delta, 1);
    state.calYear = d.getFullYear();
    state.calMonth = d.getMonth();
    loadCalendarMonth(false);
  },
  selectCalDay: (iso) => { state.calSelectedDay = iso; renderCalendar(); },
  toggleCalFilters: () => { state.calFiltersOpen = !state.calFiltersOpen; renderCalendar(); },
  goCalToday: () => { const d = new Date(); state.calYear = d.getFullYear(); state.calMonth = d.getMonth(); state.calSelectedDay = TODAY_ISO; loadCalendarMonth(false); },
  setCalSportFilter: (v) => { state.calSportFilter = v; renderCalendar(); },
  setCalStatusFilter: (v) => { state.calStatusFilter = v; renderCalendar(); },
  setCalOnlyFavs: (v) => { state.calOnlyFavs = v; renderCalendar(); },
  resetCalFilters: () => { state.calSportFilter = 'all'; state.calLeagueFilter = 'all'; state.calOnlyFavs = false; state.calStatusFilter = 'all'; renderCalendar(); },
  toggleCalLeagueCollapse: (key) => {
    if (state.calCollapsedLeagues.has(key)) state.calCollapsedLeagues.delete(key);
    else state.calCollapsedLeagues.add(key);
    renderCalendar();
  },
  toggleAllCalLeagues: (collapse, keysJson) => {
    try {
      const keys = keysJson ? JSON.parse(keysJson) : (window.__spCalGroupKeys || []);
      if (collapse) keys.forEach((k) => state.calCollapsedLeagues.add(k));
      else state.calCollapsedLeagues.clear();
    } catch {}
    renderCalendar();
  },
  refreshNews: () => loadAllNews(true, renderNews).then(() => { renderNews(); if (state.view === 'hub') renderHub(); showToast('Actualités mises à jour'); }),
  translateNewsItem: (artId) => { renderAll(); translateArticleEnToFr(artId).then((ok) => { renderAll(); if (!ok) showToast('Traduction indisponible pour cet article'); }); },
  translateAllNews: () => translateAllEnglishNews(renderNews).then((n) => { renderNews(); if (n > 0) showToast(`${n} article(s) traduit(s) en français`); }),
  clearNewsFilter: () => { state.newsSelectedSources.clear(); renderNews(); },
  toggleNewsSource: (id) => {
    if (state.newsSelectedSources.has(id)) state.newsSelectedSources.delete(id);
    else state.newsSelectedSources.add(id);
    renderNews();
  },
  selectNewsItem: (artId, openOnMobile = false) => {
    state.newsSelectedId = artId;
    renderNews();
    if (openOnMobile && window.innerWidth < 768) {
      document.getElementById('news-list-pane')?.classList.add('hidden');
      document.getElementById('news-reader-pane')?.classList.remove('hidden');
      document.getElementById('news-reader-pane')?.classList.add('flex');
    }
  },
  closeMobileNewsReader: () => {
    document.getElementById('news-reader-pane')?.classList.add('hidden');
    document.getElementById('news-reader-pane')?.classList.remove('flex');
    document.getElementById('news-list-pane')?.classList.remove('hidden');
  },
  openNewsFromHub: (artId) => { state.newsSelectedId = artId; setView('news'); },
  handleSearchInput: (val) => {
    state.searchQuery = val;
    document.getElementById('clear-search-btn')?.classList.toggle('hidden', !val);
    if (state.view === 'hub' && val.trim().length > 1) setView('results');
    else renderMasterPane();
  },
  clearSearch: () => {
    state.searchQuery = '';
    const inp = document.getElementById('global-search');
    if (inp) inp.value = '';
    document.getElementById('clear-search-btn')?.classList.add('hidden');
    renderMasterPane();
  },
  runTeamSearch: () => runTeamSearch(state.searchQuery).then(renderAll),
  toggleFavSport: (sportId) => {
    const idx = state.favs.sports.indexOf(sportId);
    if (idx >= 0) state.favs.sports.splice(idx, 1);
    else state.favs.sports.push(sportId);
    saveFavorites();
    renderAll();
  },
  toggleFavLeague: (lgKey) => {
    const idx = state.favs.leagues.indexOf(lgKey);
    if (idx >= 0) state.favs.leagues.splice(idx, 1);
    else state.favs.leagues.push(lgKey);
    saveFavorites();
    renderAll();
  },
  toggleFavTeam: (name, logo, sportId, e) => {
    if (e) e.stopPropagation();
    const idx = state.favs.teams.findIndex((t) => t.name.toLowerCase() === name.toLowerCase());
    if (idx >= 0) state.favs.teams.splice(idx, 1);
    else state.favs.teams.push({ name, logo, sportId });
    saveFavorites();
    renderAll();
  },
  addCustomFavClub: () => {
    const inp = document.getElementById('custom-fav-club');
    const val = (inp?.value || '').trim();
    if (!val) return;
    if (!state.favs.teams.some((t) => t.name.toLowerCase() === val.toLowerCase())) {
      state.favs.teams.push({ name: val, logo: '', sportId: 'football' });
      saveFavorites();
      showToast(`${val} ajouté aux favoris`);
    }
    renderAll();
  },
  toggleTheme: () => {
    const isDark = document.documentElement.classList.toggle('dark');
    try { localStorage.setItem(STORAGE_KEYS.theme, isDark ? 'dark' : 'light'); } catch {}
    const icon = document.getElementById('theme-icon');
    if (icon) icon.textContent = isDark ? 'light_mode' : 'dark_mode';
  },
  refreshCurrentView: () => {
    if (state.view === 'autohub') refreshAutoHub();
    else if (state.view === 'winter') refreshWinter();
    else if (state.view === 'news') loadAllNews(true, renderAll).then(renderNews);
    else if (state.view === 'calendar') loadCalendarMonth(true);
    else if (state.view === 'explorer') loadExplorerData(true);
    else if (state.view === 'live') loadLiveMatches(true, true).then(renderAll);
    else loadDailyMatches(true).then(renderAll);
  },
});

window.addEventListener('DOMContentLoaded', () => {
  try {
    if (localStorage.getItem(STORAGE_KEYS.theme) === 'light') {
      document.documentElement.classList.remove('dark');
      const icon = document.getElementById('theme-icon');
      if (icon) icon.textContent = 'dark_mode';
    }
  } catch {}

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  const dp = document.getElementById('date-picker');
  if (dp) dp.value = state.selectedDate;
  if (state.apiConfig.apiSportsKey) checkApiSportsStatus(true);

  setView('hub');
  loadDailyMatches(false).then(renderAll);
  loadLiveMatches(false).then(renderAll);
  loadAllNews(false, renderAll).then(renderAll);
});
