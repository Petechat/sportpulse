import { SPORT_LIST, getService, findLeagueMeta, getLeagueKey } from '../core/config.js';
import { getCache, setCache } from '../core/cache.js';
import { state, TODAY_ISO } from '../core/state.js';
import { isoToEspnDate, normalizeText } from '../core/utils.js?v=40';
import { apiSportsFetch, parseFootballFixture, parseGenericApiGame, parseF1ApiRace } from './api-sports.js';
import { fetchEspnScoreboard, fetchEspnStandings, fetchEspnSummary } from './espn.js';
import { fetchOpenLigaMatches, fetchOpenLigaStandings } from './openligadb.js';
import { fetchMlbGames, fetchNhlStandings } from './us-leagues.js';
import { fetchOpenDotaProMatches, fetchLichessBroadcasts, fetchFootballDataStandings, fetchBalldontlieNbaFallback } from './extra-sports.js';
import { fetchDartsEventsByDate, fetchDartsLiveMatches, fetchDartsStandings, fetchDartsMatchDetails } from './darts.js';
import { fetchWinterEventsByDate } from './winter.js?v=40';

export async function loadDailyMatches(force = false) {
  const dateIso = state.selectedDate;
  if (!force && state.eventsByDate[dateIso]) return;

  state.isLoadingDaily = true;
  const allEvents = [];
  const seenKeys = new Set();
  const hasKey = Boolean(state.apiConfig.apiSportsKey);
  const ttl = dateIso === TODAY_ISO ? 180000 : 1800000;
  let apiFbOk = false;

  const pushEvent = (ev) => {
    const k = `${ev.sportId}:${ev.leagueId}:${normalizeText(ev.home?.name).slice(0, 5)}`;
    if (seenKeys.has(k)) return;
    seenKeys.add(k);
    state.eventsIndex.set(ev.id, ev);
    allEvents.push(ev);
  };

  if (hasKey && state.apiConfig.autoDailyFootball) {
    const trackedFb = new Set(getService('football').leagues.map((l) => l.id));
    const fbRes = await apiSportsFetch('football', `/fixtures?date=${dateIso}`, ttl, force);
    if (fbRes.ok && Array.isArray(fbRes.response)) {
      apiFbOk = true;
      fbRes.response.filter((f) => trackedFb.has(f.league?.id)).map(parseFootballFixture).forEach(pushEvent);
    }
  }

  if (hasKey && state.apiConfig.autoDailyOthers) {
    const otherSports = ['basketball', 'rugby', 'handball', 'volleyball', 'hockey'];
    const results = await Promise.allSettled(otherSports.map(async (spId) => {
      const tracked = new Set(getService(spId).leagues.map((l) => l.id));
      const r = await apiSportsFetch(spId, `/games?date=${dateIso}`, ttl, force);
      if (!r.ok || !Array.isArray(r.response)) return [];
      return r.response.filter((g) => tracked.has(g.league?.id)).map((g) => parseGenericApiGame(g, spId));
    }));
    results.forEach((r) => { if (r.status === 'fulfilled') r.value.forEach(pushEvent); });
  }

  const espnDate = isoToEspnDate(dateIso);
  const freeTasks = [];

  SPORT_LIST.forEach((svc) => {
    svc.leagues.forEach((lg) => {
      if (svc.id === 'football' && apiFbOk) return;
      if (lg.espn) freeTasks.push(fetchEspnScoreboard(svc.id, lg, espnDate));
      if (lg.openLiga) freeTasks.push(fetchOpenLigaMatches(svc.id, lg, dateIso));
    });
  });

  freeTasks.push(fetchMlbGames(dateIso));
  freeTasks.push(fetchOpenDotaProMatches(dateIso));
  freeTasks.push(fetchDartsEventsByDate(dateIso));
  freeTasks.push(fetchWinterEventsByDate(dateIso));
  if (dateIso === TODAY_ISO) freeTasks.push(fetchLichessBroadcasts(dateIso));
  if (state.apiConfig.balldontlieKey) freeTasks.push(fetchBalldontlieNbaFallback(dateIso));

  const freeRes = await Promise.allSettled(freeTasks);
  freeRes.forEach((r) => {
    if (r.status === 'fulfilled' && Array.isArray(r.value)) {
      r.value.forEach(pushEvent);
    }
  });

  state.eventsByDate[dateIso] = allEvents;
  state.isLoadingDaily = false;

  if (!state.selectedEventId && allEvents.length > 0) {
    state.selectedEventId = allEvents[0].id;
    loadMatchDetails(allEvents[0]);
  }
}

export function getLiveEventsList() {
  const map = new Map();
  (state.liveEvents || []).forEach((ev) => map.set(ev.id, ev));
  (state.eventsByDate[TODAY_ISO] || []).forEach((ev) => {
    if (ev.status === 'live') {
      const dupKey = `${ev.sportId}:${ev.leagueId}:${normalizeText(ev.home.name).slice(0, 5)}`;
      const exists = Array.from(map.values()).some((x) => `${x.sportId}:${x.leagueId}:${normalizeText(x.home.name).slice(0, 5)}` === dupKey);
      if (!exists) map.set(ev.id, ev);
    }
  });
  return Array.from(map.values());
}

export async function loadLiveMatches(force = false, includeOtherApiSports = false) {
  if (!force && (Date.now() - state.liveLoadedAt) < 45000 && state.liveEvents.length > 0) return;

  state.isLoadingLive = true;
  state.liveApiError = null;
  const liveList = [];
  const seen = new Set();

  const pushLive = (ev) => {
    const k = `${ev.sportId}:${ev.leagueId}:${normalizeText(ev.home?.name).slice(0, 5)}`;
    if (seen.has(k)) return;
    seen.add(k);
    state.eventsIndex.set(ev.id, ev);
    liveList.push(ev);
  };

  if (state.apiConfig.apiSportsKey) {
    const fbLive = await apiSportsFetch('football', '/fixtures?live=all', 45000, force);
    if (fbLive.ok && Array.isArray(fbLive.response)) {
      fbLive.response.map(parseFootballFixture).forEach(pushLive);
    } else if (fbLive.error) {
      state.liveApiError = fbLive.error;
    }

    if (includeOtherApiSports) {
      const others = ['basketball', 'rugby', 'handball', 'volleyball', 'hockey'];
      const resOthers = await Promise.allSettled(others.map(async (spId) => {
        const r = await apiSportsFetch(spId, `/games?date=${TODAY_ISO}`, 60000, force);
        if (!r.ok || !Array.isArray(r.response)) return [];
        return r.response.map((g) => parseGenericApiGame(g, spId)).filter((ev) => ev.status === 'live');
      }));
      resOthers.forEach((r) => { if (r.status === 'fulfilled') r.value.forEach(pushLive); });
    }
  }

  const espnToday = isoToEspnDate(TODAY_ISO);
  const espnTasks = [];
  SPORT_LIST.forEach((svc) => {
    svc.leagues.forEach((lg) => {
      if (lg.espn) espnTasks.push(fetchEspnScoreboard(svc.id, lg, espnToday));
    });
  });

  if (state.apiConfig.sportsApiProKey) {
    espnTasks.push(fetchDartsLiveMatches(force));
  }

  const espnRes = await Promise.allSettled(espnTasks);
  espnRes.forEach((r) => {
    if (r.status === 'fulfilled') {
      r.value.filter((ev) => ev.status === 'live').forEach(pushLive);
    }
  });

  state.liveEvents = liveList;
  state.liveLoadedAt = Date.now();
  state.isLoadingLive = false;
}

export async function fetchStandings(sportId, leagueId, season = null) {
  const svc = getService(sportId);
  const lgMeta = findLeagueMeta(sportId, leagueId);
  const yr = season || svc.defaultSeason || '2026';
  const cacheKey = `${sportId}:${leagueId}:${yr}`;
  if (state.standingsCache[cacheKey]) return state.standingsCache[cacheKey];

  const persisted = await getCache(`standings:${cacheKey}`);
  if (persisted) {
    state.standingsCache[cacheKey] = persisted;
    return persisted;
  }

  if (sportId === 'darts') {
    const dartsRows = await fetchDartsStandings(yr);
    if (dartsRows.length) {
      state.standingsCache[cacheKey] = dartsRows;
      await setCache(`standings:${cacheKey}`, dartsRows, 3600000);
      return dartsRows;
    }
  }

  if (sportId === 'hockey' && Number(leagueId) === 57) {
    const nhlRows = await fetchNhlStandings();
    if (nhlRows.length) {
      state.standingsCache[cacheKey] = nhlRows;
      await setCache(`standings:${cacheKey}`, nhlRows, 3600000);
      return nhlRows;
    }
  }

  if (lgMeta?.openLiga) {
    const olRows = await fetchOpenLigaStandings(lgMeta.openLiga, yr);
    if (olRows.length) {
      state.standingsCache[cacheKey] = olRows;
      await setCache(`standings:${cacheKey}`, olRows, 3600000);
      return olRows;
    }
  }

  if (state.apiConfig.apiSportsKey && svc.apiSportsSupported) {
    if (sportId === 'formula1') {
      const r = await apiSportsFetch('formula1', `/rankings/drivers?season=${yr}`, 3600000);
      if (r.ok && r.response.length) {
        const rows = r.response.map((d) => ({
          rank: d.position,
          team: `${d.driver?.name || 'Pilote'} (${d.team?.name || ''})`,
          logo: d.driver?.image || d.team?.logo || '',
          played: '-', won: d.wins ?? '-', draw: '-', lost: '-', diff: '-',
          points: d.points ?? 0,
        }));
        state.standingsCache[cacheKey] = rows;
        await setCache(`standings:${cacheKey}`, rows, 3600000);
        return rows;
      }
    } else {
      const r = await apiSportsFetch(sportId, `/standings?league=${leagueId}&season=${yr}`, 3600000);
      if (r.ok && r.response.length) {
        let rawList = [];
        if (sportId === 'football') rawList = r.response[0]?.league?.standings?.[0] || [];
        else rawList = Array.isArray(r.response[0]) ? r.response[0] : (r.response || []);

        const rows = rawList.map((row) => ({
          rank: row.rank || row.position,
          team: row.team?.name || 'Équipe',
          logo: row.team?.logo || '',
          played: row.all?.played ?? row.games?.played ?? '-',
          won: row.all?.win ?? row.games?.win?.total ?? '-',
          draw: row.all?.draw ?? '-',
          lost: row.all?.lose ?? row.games?.lose?.total ?? '-',
          diff: row.goalsDiff ?? '-',
          points: row.points ?? '-',
          form: row.form || '',
        }));
        if (rows.length) {
          state.standingsCache[cacheKey] = rows;
          await setCache(`standings:${cacheKey}`, rows, 3600000);
          return rows;
        }
      }
    }
  }

  if (lgMeta?.fdCode && state.apiConfig.footballDataKey) {
    const fdRows = await fetchFootballDataStandings(lgMeta.fdCode);
    if (fdRows.length) {
      state.standingsCache[cacheKey] = fdRows;
      await setCache(`standings:${cacheKey}`, fdRows, 3600000);
      return fdRows;
    }
  }

  if (lgMeta?.espn) {
    const espnRows = await fetchEspnStandings(lgMeta.espn[0], lgMeta.espn[1]);
    if (espnRows.length) {
      state.standingsCache[cacheKey] = espnRows;
      await setCache(`standings:${cacheKey}`, espnRows, 3600000);
      return espnRows;
    }
  }

  return [];
}

export async function loadMatchDetails(ev, force = false) {
  if (!ev) return;
  if (!force && state.detailCache[ev.id]) return;

  const detail = {
    stats: [],
    lineups: [],
    events: [],
    h2h: [],
    standings: [],
    videos: [],
    broadcasts: [],
  };

  if (ev.detailRef?.type === 'apisports-football' && state.apiConfig.apiSportsKey) {
    const fid = ev.detailRef.fixtureId;
    const [stR, lnR, evR] = await Promise.all([
      apiSportsFetch('football', `/fixtures/statistics?fixture=${fid}`, 300000, force),
      apiSportsFetch('football', `/fixtures/lineups?fixture=${fid}`, 600000, force),
      apiSportsFetch('football', `/fixtures/events?fixture=${fid}`, 180000, force),
    ]);

    if (stR.ok && stR.response.length >= 2) {
      const hStats = stR.response[0].statistics || [];
      const aStats = stR.response[1].statistics || [];
      detail.stats = hStats.map((s) => {
        const aMatch = aStats.find((x) => x.type === s.type);
        return { label: s.type, home: s.value ?? 0, away: aMatch?.value ?? 0 };
      });
    }
    if (lnR.ok && lnR.response.length) {
      detail.lineups = lnR.response.map((l) => ({
        team: l.team?.name,
        formation: l.formation,
        coach: l.coach?.name,
        startXI: (l.startXI || []).map((p) => ({ name: p.player?.name, num: p.player?.number, pos: p.player?.pos })),
        subs: (l.substitutes || []).map((p) => ({ name: p.player?.name, num: p.player?.number, pos: p.player?.pos })),
      }));
    }
    if (evR.ok && evR.response.length) {
      detail.events = evR.response.map((e) => ({
        time: `${e.time?.elapsed || 0}'${e.time?.extra ? `+${e.time.extra}` : ''}`,
        team: e.team?.name,
        player: e.player?.name,
        assist: e.assist?.name,
        type: e.type,
        detail: e.detail,
      }));
    }
    if (ev.home.id && ev.away.id) {
      const h2hR = await apiSportsFetch('football', `/fixtures/headtohead?h2h=${ev.home.id}-${ev.away.id}&last=6`, 3600000, force);
      if (h2hR.ok && h2hR.response.length) detail.h2h = h2hR.response.map(parseFootballFixture);
    }
  } else if (ev.detailRef?.type === 'darts-sap' || ev.detailRef?.type === 'darts-tsdb') {
    const dDet = await fetchDartsMatchDetails(ev, force);
    detail.stats = dDet.stats || [];
    detail.events = dDet.events || [];
    detail.h2h = dDet.h2h || [];
  } else if (ev.detailRef?.type === 'espn' && ev.detailRef.espnPath && ev.detailRef.espnPath[0] !== 'tennis' && ev.displayType !== 'tournament') {
    const [esSp, esLg] = ev.detailRef.espnPath;
    const sum = await fetchEspnSummary(esSp, esLg, ev.rawId);
    if (sum) {
      detail.stats = sum.stats;
      detail.lineups = sum.lineups;
      detail.events = sum.events;
      detail.videos = sum.videos || [];
      detail.broadcasts = sum.broadcasts || [];
    }
  }

  detail.standings = await fetchStandings(ev.sportId, ev.leagueId, ev.detailRef?.season);
  state.detailCache[ev.id] = detail;
}

export async function runTeamSearch(query) {
  const q = (query || '').trim();
  if (!q || q.length < 2) {
    state.teamSearchResults = [];
    return;
  }
  state.isSearchingTeams = true;
  if (state.apiConfig.apiSportsKey) {
    const r = await apiSportsFetch('football', `/teams?search=${encodeURIComponent(q)}`, 3600000);
    if (r.ok && Array.isArray(r.response)) {
      state.teamSearchResults = r.response.slice(0, 8).map((x) => ({
        id: x.team.id,
        name: x.team.name,
        logo: x.team.logo,
        country: x.team.country,
        sportId: 'football',
      }));
    }
  }
  state.isSearchingTeams = false;
}
