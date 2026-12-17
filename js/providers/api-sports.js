import { getService } from '../core/config.js';
import { getCache, setCache } from '../core/cache.js';
import { state } from '../core/state.js';
import { formatTimeLocal } from '../core/utils.js?v=36';

export async function apiSportsFetch(sportId, endpoint, ttlMs = 600000, force = false) {
  const apiKey = (state.apiConfig.apiSportsKey || '').trim();
  if (!apiKey) return { ok: false, noKey: true, response: [] };

  const svc = getService(sportId);
  if (!svc.host) return { ok: false, response: [] };

  const cacheId = `apisports:${sportId}:${endpoint}`;
  if (!force) {
    const cached = await getCache(cacheId);
    if (cached) return { ok: true, cached: true, response: cached };
  }
  if (state.apiSportsQuotaBlocked || (state.quota && state.quota.limit && state.quota.current >= state.quota.limit)) {
    return { ok: false, error: 'Quota journalier API-Sports atteint', response: [] };
  }

  try {
    const headers = new Headers();
    headers.set('x-apisports-key', apiKey);
    const res = await fetch(`${svc.host}${endpoint}`, { headers });
    const data = await res.json();
    const errs = data.errors && (Array.isArray(data.errors) ? data.errors.length > 0 : Object.keys(data.errors).length > 0);
    if (!res.ok || errs) {
      const msg = errs ? Object.values(data.errors).join(' • ') : `HTTP ${res.status}`;
      if (/requests|limit|quota/i.test(msg)) state.apiSportsQuotaBlocked = true;
      state.lastApiError = msg;
      return { ok: false, error: msg, response: [] };
    }
    state.lastApiError = null;
    const payload = data.response || [];
    await setCache(cacheId, payload, ttlMs);
    return { ok: true, response: payload };
  } catch (e) {
    state.lastApiError = e.message || 'Erreur réseau';
    return { ok: false, error: state.lastApiError, response: [] };
  }
}

export async function checkApiSportsStatus(silent = false) {
  const apiKey = (state.apiConfig.apiSportsKey || '').trim().replace(/^["']|["']$/g, '');
  if (!apiKey) {
    state.quota = null;
    state.lastApiStatusError = null;
    return null;
  }
  try {
    const headers = new Headers();
    headers.set('x-apisports-key', apiKey);
    const res = await fetch('https://v3.football.api-sports.io/status', { headers });
    const data = await res.json();
    const errs = data.errors && (Array.isArray(data.errors) ? data.errors.length > 0 : Object.keys(data.errors).length > 0);
    if (data?.response?.requests && !errs) {
      state.quota = {
        current: data.response.requests.current,
        limit: data.response.requests.limit_day,
        plan: data.response.subscription?.plan || 'Free',
      };
      state.apiSportsQuotaBlocked = state.quota.current >= state.quota.limit;
      state.lastApiStatusError = null;
      state.lastApiError = null;
      return state.quota;
    }
    const errMsg = errs ? Object.values(data.errors).join(' • ') : `HTTP ${res.status}`;
    state.lastApiStatusError = errMsg;
    if (!silent) state.lastApiError = errMsg;
  } catch (e) {
    const msg = e?.message || 'Vérification impossible';
    state.lastApiStatusError = msg;
    if (!silent) state.lastApiError = msg;
  }
  return null;
}

export function parseFootballFixture(f) {
  const stShort = f.fixture?.status?.short || 'NS';
  const liveSet = new Set(['1H', 'HT', '2H', 'ET', 'BT', 'P', 'SUSP', 'INT', 'LIVE']);
  const doneSet = new Set(['FT', 'AET', 'PEN', 'AWD', 'WO']);
  const status = liveSet.has(stShort) ? 'live' : doneSet.has(stShort) ? 'finished' : 'scheduled';
  const clock = status === 'live'
    ? (f.fixture?.status?.elapsed ? `${f.fixture.status.elapsed}'` : stShort)
    : status === 'finished' ? stShort : formatTimeLocal(f.fixture?.date);

  return {
    id: `as:football:${f.fixture.id}`,
    rawId: f.fixture.id,
    sportId: 'football',
    leagueId: f.league.id,
    leagueName: f.league.name,
    leagueLogo: f.league.logo,
    date: (f.fixture.date || '').slice(0, 10),
    dateTime: f.fixture.date,
    status,
    clock,
    venue: [f.fixture.venue?.name, f.fixture.venue?.city].filter(Boolean).join(', '),
    round: f.league.round || '',
    home: {
      id: f.teams.home.id,
      name: f.teams.home.name,
      logo: f.teams.home.logo,
      score: f.goals.home ?? '-',
      winner: f.teams.home.winner,
    },
    away: {
      id: f.teams.away.id,
      name: f.teams.away.name,
      logo: f.teams.away.logo,
      score: f.goals.away ?? '-',
      winner: f.teams.away.winner,
    },
    detailRef: { type: 'apisports-football', fixtureId: f.fixture.id, leagueId: f.league.id, season: f.league.season },
  };
}

export function parseGenericApiGame(g, sportId) {
  const stShort = String(g.status?.short || 'NS').toUpperCase();
  const liveSet = new Set(['Q1', 'Q2', 'Q3', 'Q4', 'OT', 'BT', 'HT', '1H', '2H', 'S1', 'S2', 'S3', 'S4', 'S5', 'P1', 'P2', 'P3', 'LIVE', 'IN']);
  const doneSet = new Set(['FT', 'AOT', 'AP', 'AWD', 'WO', 'FIN']);
  const status = liveSet.has(stShort) ? 'live' : doneSet.has(stShort) ? 'finished' : 'scheduled';

  let homeScore = '-';
  let awayScore = '-';
  if (typeof g.scores?.home === 'number' || typeof g.scores?.away === 'number') {
    homeScore = g.scores.home ?? '-';
    awayScore = g.scores.away ?? '-';
  } else if (g.scores?.home && typeof g.scores.home === 'object') {
    homeScore = g.scores.home.total ?? '-';
    awayScore = g.scores.away?.total ?? '-';
  }

  return {
    id: `as:${sportId}:${g.id}`,
    rawId: g.id,
    sportId,
    leagueId: g.league?.id || 0,
    leagueName: g.league?.name || getService(sportId).name,
    leagueLogo: g.league?.logo || '',
    date: (g.date || '').slice(0, 10),
    dateTime: g.date,
    status,
    clock: status === 'live' ? (g.status?.timer ? `${stShort} ${g.status.timer}` : stShort) : status === 'finished' ? stShort : formatTimeLocal(g.date),
    venue: g.venue || g.arena?.name || '',
    round: g.week || g.stage || '',
    home: { id: g.teams?.home?.id, name: g.teams?.home?.name || 'Équipe A', logo: g.teams?.home?.logo || '', score: homeScore },
    away: { id: g.teams?.away?.id, name: g.teams?.away?.name || 'Équipe B', logo: g.teams?.away?.logo || '', score: awayScore },
    detailRef: { type: 'apisports-generic', sportId, gameId: g.id, leagueId: g.league?.id, season: g.league?.season },
  };
}

export function parseF1ApiRace(r) {
  const st = String(r.status || 'Scheduled').toLowerCase();
  const status = st.includes('completed') ? 'finished' : st.includes('live') ? 'live' : 'scheduled';
  return {
    id: `as:formula1:${r.id}`,
    rawId: r.id,
    sportId: 'formula1',
    leagueId: 1,
    leagueName: r.competition?.name || 'Formule 1',
    date: (r.date || '').slice(0, 10),
    dateTime: r.date,
    status,
    clock: status === 'finished' ? 'Terminé' : formatTimeLocal(r.date),
    venue: [r.circuit?.name, r.competition?.location?.country].filter(Boolean).join(' • '),
    round: r.type || 'Grand Prix',
    displayType: 'race',
    title: `${r.competition?.name || 'GP'} — ${r.type || 'Session'}`,
    home: { name: r.competition?.name || 'F1', score: r.laps?.total ? `${r.laps.total} trs` : '-' },
    away: { name: r.circuit?.name || '', score: '' },
    detailRef: { type: 'f1-race', raceId: r.id },
  };
}
