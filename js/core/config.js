export const SPORTS_CATALOG = {
  football: {
    id: 'football',
    name: 'Football',
    host: 'https://v3.football.api-sports.io',
    icon: 'sports_soccer',
    color: '#22C55E',
    defaultSeason: '2026',
    apiSportsSupported: true,
    leagues: [
      { id: 61,  name: 'Ligue 1',           country: 'France',     espn: ['soccer', 'fra.1'], fdCode: 'FL1' },
      { id: 62,  name: 'Ligue 2',           country: 'France',     espn: ['soccer', 'fra.2'] },
      { id: 63,  name: 'National 1 (L3)',   country: 'France',     espn: null },
      { id: 66,  name: 'Coupe de France',   country: 'France',     espn: ['soccer', 'fra.coupe_de_france'] },
      { id: 2,   name: 'Champions League',  country: 'Europe',     espn: ['soccer', 'uefa.champions'], fdCode: 'CL', openLiga: 'ucl' },
      { id: 3,   name: 'Europa League',     country: 'Europe',     espn: ['soccer', 'uefa.europa'], openLiga: 'uel2026' },
      { id: 848, name: 'Conference League', country: 'Europe',     espn: ['soccer', 'uefa.europa.conf'], openLiga: 'uecl2026' },
      { id: 39,  name: 'Premier League',    country: 'Angleterre', espn: ['soccer', 'eng.1'], fdCode: 'PL', openLiga: 'pl' },
      { id: 140, name: 'LaLiga',            country: 'Espagne',    espn: ['soccer', 'esp.1'], fdCode: 'PD' },
      { id: 135, name: 'Serie A',           country: 'Italie',     espn: ['soccer', 'ita.1'], fdCode: 'SA' },
      { id: 78,  name: 'Bundesliga',        country: 'Allemagne',  espn: ['soccer', 'ger.1'], fdCode: 'BL1', openLiga: 'bl1' },
      { id: 79,  name: '2. Bundesliga',     country: 'Allemagne',  espn: ['soccer', 'ger.2'], openLiga: 'bl2' },
      { id: 80,  name: '3. Liga',           country: 'Allemagne',  espn: null, openLiga: 'bl3' },
    ],
  },
  basketball: {
    id: 'basketball',
    name: 'Basket',
    host: 'https://v1.basketball.api-sports.io',
    icon: 'sports_basketball',
    color: '#F97316',
    defaultSeason: '2026-2027',
    apiSportsSupported: true,
    leagues: [
      { id: 12,  name: 'NBA',           country: 'USA',    espn: ['basketball', 'nba'] },
      { id: 13,  name: 'WNBA',          country: 'USA',    espn: ['basketball', 'wnba'] },
      { id: 2,   name: 'Betclic Élite', country: 'France', espn: null },
      { id: 120, name: 'EuroLeague',    country: 'Europe', espn: null },
    ],
  },
  rugby: {
    id: 'rugby',
    name: 'Rugby',
    host: 'https://v1.rugby.api-sports.io',
    icon: 'sports_rugby',
    color: '#10B981',
    defaultSeason: '2026',
    apiSportsSupported: true,
    leagues: [
      { id: 16,  name: 'Top 14',            country: 'France',    espn: ['rugby', '270559'] },
      { id: 17,  name: 'Pro D2',            country: 'France',    espn: null },
      { id: 54,  name: 'Champions Cup',     country: 'Europe',    espn: ['rugby', '271937'] },
      { id: 51,  name: 'Tournoi 6 Nations', country: 'Europe',    espn: ['rugby', '180659'] },
      { id: 901, name: 'NRL (Rugby XIII)',  country: 'Australie', espn: ['rugby-league', 'nrl'] },
    ],
  },
  handball: {
    id: 'handball',
    name: 'Handball',
    host: 'https://v1.handball.api-sports.io',
    icon: 'sports_handball',
    color: '#14B8A6',
    defaultSeason: '2026',
    apiSportsSupported: true,
    leagues: [
      { id: 34,  name: 'Liqui Moly StarLigue', country: 'France', espn: null },
      { id: 183, name: 'EHF Champions League', country: 'Europe', espn: null },
    ],
  },
  volleyball: {
    id: 'volleyball',
    name: 'Volley',
    host: 'https://v1.volleyball.api-sports.io',
    icon: 'sports_volleyball',
    color: '#A855F7',
    defaultSeason: '2026',
    apiSportsSupported: true,
    leagues: [
      { id: 63,  name: 'Ligue A (Marmara)',    country: 'France', espn: null },
      { id: 174, name: 'CEV Champions League', country: 'Europe', espn: null },
    ],
  },
  hockey: {
    id: 'hockey',
    name: 'Hockey',
    host: 'https://v1.hockey.api-sports.io',
    icon: 'sports_hockey',
    color: '#3B82F6',
    defaultSeason: '2026',
    apiSportsSupported: true,
    leagues: [
      { id: 57,  name: 'NHL',                     country: 'USA/CAN',   espn: ['hockey', 'nhl'] },
      { id: 19,  name: 'Synerglace Ligue Magnus', country: 'France',    espn: null },
      { id: 902, name: 'DEL',                     country: 'Allemagne', espn: null, openLiga: 'del' },
      { id: 903, name: 'Champions Hockey League', country: 'Europe',    espn: null, openLiga: 'CHL' },
    ],
  },
  tennis: {
    id: 'tennis',
    name: 'Tennis',
    icon: 'sports_tennis',
    color: '#84CC16',
    defaultSeason: '2026',
    apiSportsSupported: false,
    leagues: [
      { id: 1001, name: 'ATP Tour', country: 'Monde', espn: ['tennis', 'atp'] },
      { id: 1002, name: 'WTA Tour', country: 'Monde', espn: ['tennis', 'wta'] },
    ],
  },
  nfl: {
    id: 'nfl',
    name: 'Foot US',
    icon: 'sports_football',
    color: '#78716C',
    defaultSeason: '2026',
    apiSportsSupported: false,
    leagues: [
      { id: 1101, name: 'NFL',           country: 'USA', espn: ['football', 'nfl'] },
      { id: 1102, name: 'NCAA Football', country: 'USA', espn: ['football', 'college-football'] },
    ],
  },
  baseball: {
    id: 'baseball',
    name: 'Baseball',
    icon: 'sports_baseball',
    color: '#EC4899',
    defaultSeason: '2026',
    apiSportsSupported: false,
    leagues: [
      { id: 1201, name: 'MLB', country: 'USA', espn: ['baseball', 'mlb'] },
    ],
  },
  mma: {
    id: 'mma',
    name: 'Combat',
    icon: 'sports_mma',
    color: '#DC2626',
    defaultSeason: '2026',
    apiSportsSupported: false,
    leagues: [
      { id: 1301, name: 'UFC / MMA', country: 'Monde', espn: ['mma', 'ufc'] },
    ],
  },
  golf: {
    id: 'golf',
    name: 'Golf',
    icon: 'sports_golf',
    color: '#059669',
    defaultSeason: '2026',
    apiSportsSupported: false,
    leagues: [
      { id: 1401, name: 'PGA Tour', country: 'Monde', espn: ['golf', 'pga'] },
      { id: 1402, name: 'LPGA Tour', country: 'Monde', espn: ['golf', 'lpga'] },
    ],
  },
  darts: {
    id: 'darts',
    name: 'Fléchettes',
    icon: 'target',
    color: '#F59E0B',
    defaultSeason: '2026',
    apiSportsSupported: false,
    leagues: [
      { id: 1501, name: 'PDC Darts (Circuit & Tournois)', country: 'Monde', espn: null, openLiga: 'PDCDWM', tsdbId: '4554' },
    ],
  },
  esports: {
    id: 'esports',
    name: 'Esport',
    icon: 'sports_esports',
    color: '#8B5CF6',
    defaultSeason: '2026',
    apiSportsSupported: false,
    leagues: [
      { id: 1601, name: 'Dota 2 Pro',           country: 'Monde', espn: null },
      { id: 1602, name: 'CS2 / LoL / Valorant', country: 'Monde', espn: null },
    ],
  },
  chess: {
    id: 'chess',
    name: 'Échecs',
    icon: 'chess',
    color: '#64748B',
    defaultSeason: '2026',
    apiSportsSupported: false,
    leagues: [
      { id: 1701, name: 'Circuit Classique & Blitz', country: 'Monde', espn: null },
    ],
  },
  formula1: {
    id: 'formula1',
    name: 'Auto / Moto',
    host: 'https://v1.formula-1.api-sports.io',
    icon: 'sports_motorsports',
    color: '#EF4444',
    defaultSeason: '2026',
    apiSportsSupported: true,
    leagues: [
      { id: 1,    name: 'Formule 1',         country: 'Monde',  espn: ['racing', 'f1'] },
      { id: 1803, name: 'FIA WEC',           country: 'Monde',  espn: null },
      { id: 1804, name: 'IMSA WeatherTech',  country: 'USA',    espn: null },
      { id: 1805, name: 'ELMS',              country: 'Europe', espn: null },
      { id: 1806, name: 'ALMS',              country: 'Asie',   espn: null },
      { id: 1807, name: 'GT World Challenge', country: 'Europe', espn: null },
      { id: 1801, name: 'NASCAR Cup Series', country: 'USA',    espn: ['racing', 'nascar-premier'] },
      { id: 1802, name: 'IndyCar Series',    country: 'USA',    espn: ['racing', 'irl'] },
    ],
  },
  winter: {
    id: 'winter',
    name: 'Sports d\'Hiver',
    icon: 'ac_unit',
    color: '#0EA5E9',
    defaultSeason: '2026',
    apiSportsSupported: false,
    leagues: [
      { id: 1901, name: 'Coupe du Monde Biathlon', country: 'Monde', espn: null },
      { id: 1902, name: 'Coupe du Monde Ski Alpin', country: 'Monde', espn: null },
    ],
  },
};

export const SPORT_LIST = Object.values(SPORTS_CATALOG);

export function getService(sportId) {
  return SPORTS_CATALOG[sportId] || SPORTS_CATALOG.football;
}

export function findLeagueMeta(sportId, leagueId) {
  const svc = getService(sportId);
  return svc.leagues.find((l) => Number(l.id) === Number(leagueId)) || null;
}

export function getLeagueMeta(sportId, leagueId) {
  const svc = getService(sportId);
  return findLeagueMeta(sportId, leagueId) || svc.leagues[0];
}

export function getLeagueKey(sportId, leagueId) {
  return `${sportId}:${leagueId}`;
}
