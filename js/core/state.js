export const STORAGE_KEYS = {
  config: 'sp_hub_config_v1',
  favs:   'sp_hub_favs_v1',
  theme:  'sp_hub_theme_v1',
};

export function toIsoDate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const TODAY_ISO = toIsoDate(new Date());

const DEFAULT_CONFIG = {
  apiSportsKey: '',
  balldontlieKey: '',
  footballDataKey: '',
  liveTennisKey: '',
  mmaKey: '',
  pandascoreKey: '',
  workerUrl: 'https://ibu-proxy.pierre-madrolles.workers.dev',
  openwecKey: '',
  wecApiKey: '',
  sportsApiProKey: '',
  autoDailyFootball: true,
  autoDailyOthers: false,
  enabledSports: [], // vide = tous actifs
};

export function loadApiConfig() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.config) || localStorage.getItem('sp_apisports_config_v1');
    if (raw) {
      const p = JSON.parse(raw);
      return {
        ...DEFAULT_CONFIG,
        ...p,
        apiSportsKey: p.apiSportsKey || p.key || '',
      };
    }
  } catch {}
  return { ...DEFAULT_CONFIG };
}

export function saveApiConfig(cfg) {
  try {
    localStorage.setItem(STORAGE_KEYS.config, JSON.stringify(cfg));
  } catch {}
}

export function loadFavorites() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.favs) || localStorage.getItem('sp_apisports_favs_v1');
    if (raw) {
      const p = JSON.parse(raw);
      return {
        sports: Array.isArray(p.sports) ? p.sports : ['football', 'formula1', 'rugby'],
        leagues: Array.isArray(p.leagues) ? p.leagues : ['football:61', 'football:63', 'football:2', 'rugby:16'],
        teams: Array.isArray(p.teams) ? p.teams : [],
      };
    }
  } catch {}
  return {
    sports: ['football', 'formula1', 'rugby', 'tennis', 'winter'],
    leagues: ['football:61', 'football:63', 'football:2', 'rugby:16'],
    teams: [
      { name: 'Paris Saint-Germain', logo: 'https://media.api-sports.io/football/teams/85.png', sportId: 'football' },
    ],
  };
}

export function saveFavorites() {
  try {
    localStorage.setItem(STORAGE_KEYS.favs, JSON.stringify(state.favs));
  } catch {}
}

const nowObj = new Date();

export const state = {
  view: 'hub',
  selectedDate: TODAY_ISO,
  resultsSportFilter: 'all',
  favSubFilter: 'all',
  collapsedLeagues: new Set(),

  apiConfig: loadApiConfig(),
  quota: null,
  lastApiError: null,

  eventsByDate: {},
  eventsIndex: new Map(),
  detailCache: {},
  standingsCache: {},
  isLoadingDaily: false,

  liveEvents: [],
  liveLoadedAt: 0,
  isLoadingLive: false,
  liveAllLeagues: true,
  liveApiError: null,

  selectedEventId: null,
  detailTab: 'summary',

  searchQuery: '',
  teamSearchResults: [],
  isSearchingTeams: false,

  expSport: 'football',
  expLeagueId: 61,
  expSeason: '2026',
  expTab: 'fixtures',
  expCache: {},
  isLoadingExp: false,

  autoSeries: 'f1',
  autoShowGrid: true,
  autoSeason: '2026',
  f1DriversList: [],
  openwecSeriesData: {},
  openwecRoundCache: {},
  openwecStandingsCache: {},
  openwecLiveCache: {},
  openwecLastStatus: null,
  openwecLiveTestMode: {},
  isLoadingLiveAuto: false,
  openwecAnalyticsTab: 'stints',
  autoSubTab: 'calendar',
  elmsClassFilter: 'LMP2',
  autoSelectedRound: null,
  f1RoundDetailCache: {},
  sportstimesCache: {},
  f1Live: null,
  f1Jolpica: null,
  isLoadingF1: false,
  wecLiveData: null,
  wecSimLeMans: false,
  wecClassFilter: 'hypercar',
  imsaClassFilter: 'ALL',
  almsClassFilter: 'Hypercar',
  pastRoundClass: '',
  tableClassFilters: {},
  gtwcClassFilter: 'Pro',
  motoLive: null,
  feLive: null,
  nascarLive: null,
  simSelections: { f1: ['', '', ''], wec: ['', '', ''], gtwc: ['', '', ''] },

  winterTab: 'biathlon',
  winterData: { biathlon: null, alpine: null },
  wecMotoDb: null,
  isLoadingWinter: false,

  calYear: nowObj.getFullYear(),
  calMonth: nowObj.getMonth(),
  calSelectedDay: TODAY_ISO,
  calFiltersOpen: false,
  calSportFilter: 'all',
  calLeagueFilter: 'all',
  calOnlyFavs: false,
  calStatusFilter: 'all',
  calCollapsedLeagues: new Set(),
  calCache: {},
  isLoadingCal: false,

  newsItems: [],
  newsSelectedSources: new Set(),
  newsSelectedId: null,
  isLoadingNews: false,
  newsLoadedAt: 0,
  newsTranslations: {},
  newsTranslatingIds: new Set(),
  newsBatchTranslating: false,
  newsTranslationsLoaded: false,

  favs: loadFavorites(),
};
