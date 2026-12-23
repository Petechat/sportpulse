import { getCache, setCache } from '../core/cache.js';
import { state } from '../core/state.js';
import { formatTimeLocal } from '../core/utils.js?v=40';

const TSDB_BASE = 'https://www.thesportsdb.com/api/v1/json/123';
const PDC_LEAGUE_ID = '4554';
const SAP_DARTS_BASE = 'https://api.sportsapipro.com/v2/darts';


const PDC_MAJOR_CALENDAR = [
  { id: 'pdc-wc-2026', name: 'PDC World Darts Championship 2026/27', start: '2026-12-11', end: '2027-01-03', venue: 'Alexandra Palace, Londres (GBR)', round: 'Major • 2 500 000 £' },
  { id: 'pdc-masters-2026', name: 'Winmau World Masters', start: '2026-01-29', end: '2026-02-01', venue: 'Milton Keynes (GBR)', round: 'Major PDC' },
  { id: 'pdc-pl-2026', name: 'Premier League Darts', start: '2026-02-05', end: '2026-05-28', venue: 'Europe & Royaume-Uni', round: 'Ligue PDC (17 soirées)' },
  { id: 'pdc-ukopen-2026', name: 'UK Open Darts', start: '2026-03-06', end: '2026-03-08', venue: 'Butlin\'s Minehead (GBR)', round: 'Major PDC' },
  { id: 'pdc-worldcup-2026', name: 'World Cup of Darts', start: '2026-06-11', end: '2026-06-14', venue: 'Eissporthalle, Francfort (GER)', round: 'Équipes nationales' },
  { id: 'pdc-matchplay-2026', name: 'Betfred World Matchplay', start: '2026-07-18', end: '2026-07-26', venue: 'Winter Gardens, Blackpool (GBR)', round: 'Major PDC' },
  { id: 'pdc-wgp-2026', name: 'BoyleSports World Grand Prix', start: '2026-10-05', end: '2026-10-11', venue: 'Mattioli Arena, Leicester (GBR)', round: 'Major PDC' },
  { id: 'pdc-euro-2026', name: 'European Championship', start: '2026-10-22', end: '2026-10-25', venue: 'Westfalenhalle, Dortmund (GER)', round: 'Major PDC' },
  { id: 'pdc-grandslam-2026', name: 'Grand Slam of Darts', start: '2026-11-14', end: '2026-11-22', venue: 'WV Active Aldersley, Wolverhampton (GBR)', round: 'Major PDC' },
  { id: 'pdc-pcf-2026', name: 'Players Championship Finals', start: '2026-11-27', end: '2026-11-29', venue: 'Butlin\'s Minehead (GBR)', round: 'Major PDC' },
];

function mapPdcCalendarEvent(c, dateOverride = null) {
  const today = new Date().toISOString().slice(0, 10);
  const dt = dateOverride || c.start;
  const isLive = today >= c.start && today <= c.end;
  const isFinished = today > c.end;
  const status = isLive ? 'live' : isFinished ? 'finished' : 'scheduled';
  return {
    id: `pdc:cal:${c.id}${dateOverride ? `:${dateOverride}` : ''}`,
    rawId: c.id,
    sportId: 'darts',
    leagueId: 1501,
    leagueName: 'PDC Darts — Tournois Majeurs',
    date: dt,
    dateTime: `${dt}T19:00:00Z`,
    status,
    clock: isLive ? 'En cours' : isFinished ? 'Terminé' : `${c.start.slice(8, 10)}/${c.start.slice(5, 7)}`,
    venue: c.venue,
    round: `${c.round} (${c.start} → ${c.end})`,
    displayType: 'tournament',
    title: c.name,
    home: { id: null, name: c.name, logo: '', score: '-', winner: false },
    away: { id: null, name: c.venue, logo: '', score: '-', winner: false },
    detailRef: { type: 'darts-pdc-cal', eventId: c.id, start: c.start, end: c.end },
  };
}

const PDC_ORDER_OF_MERIT_FALLBACK = [
  { rank: 1,  team: 'Luke Humphries',     played: 'PDC', won: '-', draw: '-', lost: '-', diff: 'ENG', points: '1 845 000 GBP' },
  { rank: 2,  team: 'Luke Littler',       played: 'PDC', won: '-', draw: '-', lost: '-', diff: 'ENG', points: '1 620 000 GBP' },
  { rank: 3,  team: 'Michael van Gerwen', played: 'PDC', won: '-', draw: '-', lost: '-', diff: 'NED', points: '1 140 000 GBP' },
  { rank: 4,  team: 'Rob Cross',          played: 'PDC', won: '-', draw: '-', lost: '-', diff: 'ENG', points: '785 000 GBP' },
  { rank: 5,  team: 'Stephen Bunting',    played: 'PDC', won: '-', draw: '-', lost: '-', diff: 'ENG', points: '690 000 GBP' },
  { rank: 6,  team: 'Jonny Clayton',      played: 'PDC', won: '-', draw: '-', lost: '-', diff: 'WAL', points: '635 000 GBP' },
  { rank: 7,  team: 'Dave Chisnall',      played: 'PDC', won: '-', draw: '-', lost: '-', diff: 'ENG', points: '610 000 GBP' },
  { rank: 8,  team: 'Nathan Aspinall',    played: 'PDC', won: '-', draw: '-', lost: '-', diff: 'ENG', points: '575 000 GBP' },
  { rank: 9,  team: 'Gerwyn Price',       played: 'PDC', won: '-', draw: '-', lost: '-', diff: 'WAL', points: '550 000 GBP' },
  { rank: 10, team: 'Chris Dobey',        played: 'PDC', won: '-', draw: '-', lost: '-', diff: 'ENG', points: '520 000 GBP' },
];

function mapTsdbDartsEvent(e) {
  const dtIso = e.strTimestamp || (e.dateEvent ? `${e.dateEvent}T${e.strTime || '19:00:00'}Z` : '');
  const dateStr = (e.dateEvent || dtIso.slice(0, 10) || '').slice(0, 10);
  const stRaw = String(e.strStatus || '').toLowerCase();
  const hasScores = e.intHomeScore !== null && e.intHomeScore !== undefined && e.intHomeScore !== ''
    && e.intAwayScore !== null && e.intAwayScore !== undefined && e.intAwayScore !== '';
  const isFinished = stRaw.includes('finished') || stRaw === 'ft' || stRaw === 'aet' || (hasScores && !stRaw.includes('live'));
  const isLive = stRaw.includes('live') || stRaw.includes('in play') || stRaw.includes('progress');
  const status = isLive ? 'live' : isFinished ? 'finished' : 'scheduled';

  let homeName = (e.strHomeTeam || '').trim();
  let awayName = (e.strAwayTeam || '').trim();
  if ((!homeName || !awayName) && e.strEvent && e.strEvent.includes(' vs ')) {
    const parts = e.strEvent.split(' vs ');
    homeName = parts[0].trim();
    awayName = parts.slice(1).join(' vs ').trim();
  }

  const isDuel = Boolean(homeName && awayName);

  return {
    id: `tsdb:darts:${e.idEvent}`,
    rawId: e.idEvent,
    sportId: 'darts',
    leagueId: 1501,
    leagueName: e.strLeague || 'PDC Darts',
    date: dateStr,
    dateTime: dtIso,
    status,
    clock: status === 'finished' ? 'Terminé' : status === 'live' ? (e.strProgress || 'Direct') : formatTimeLocal(dtIso),
    venue: [e.strVenue, e.strCity, e.strCountry].filter(Boolean).join(', '),
    round: e.intRound ? `Tour ${e.intRound}` : (e.strSeason || ''),
    displayType: isDuel ? 'duel' : 'tournament',
    title: e.strEvent || 'PDC Darts',
    home: {
      id: e.idHomeTeam || null,
      name: homeName || e.strEvent || 'Tournoi PDC',
      logo: e.strHomeTeamBadge || e.strThumb || '',
      score: hasScores ? Number(e.intHomeScore) : '-',
      winner: hasScores && Number(e.intHomeScore) > Number(e.intAwayScore),
    },
    away: {
      id: e.idAwayTeam || null,
      name: awayName || (e.strVenue || 'Session'),
      logo: e.strAwayTeamBadge || '',
      score: hasScores ? Number(e.intAwayScore) : '-',
      winner: hasScores && Number(e.intAwayScore) > Number(e.intHomeScore),
    },
    detailRef: { type: 'darts-tsdb', eventId: e.idEvent, season: e.strSeason || '2026' },
  };
}

function cleanSapKey(raw) {
  return String(raw || '').trim().replace(/^["']|["']$/g, '').replace(/^Bearer\s+/i, '').trim();
}

async function sapFetch(path, ttlMs = 300000, force = false) {
  const key = cleanSapKey(state.apiConfig.sportsApiProKey);
  if (!key) return null;

  const cacheId = `sap:darts:${path}`;
  if (!force) {
    const cached = await getCache(cacheId);
    if (cached !== null) return cached;
  }

  try {
    const res = await fetch(`${SAP_DARTS_BASE}${path}`, {
      headers: {
        'x-api-key': key,
        Accept: 'application/json',
      },
    });
    if (!res.ok) return null;
    const data = await res.json();
    await setCache(cacheId, data, ttlMs);
    return data;
  } catch {
    return null;
  }
}

export async function testSportsApiProKey(customKey = null) {
  const key = cleanSapKey(customKey !== null ? customKey : state.apiConfig.sportsApiProKey);
  if (!key) return { ok: false, error: 'Clé vide' };
  try {
    const res = await fetch(`${SAP_DARTS_BASE}/live`, {
      headers: { 'x-api-key': key, Accept: 'application/json' },
    });
    if (!res.ok) {
      let detail = `HTTP ${res.status}`;
      try {
        const errJson = await res.json();
        detail = errJson?.error?.message || errJson?.message || detail;
      } catch { /* ignore */ }
      return { ok: false, error: `${res.status === 401 || res.status === 403 ? 'Clé refusée' : 'Erreur'} (${detail})` };
    }
    const data = await res.json();
    const list = data?.events || data?.matches || data?.data || (Array.isArray(data) ? data : []);
    return { ok: true, liveCount: Array.isArray(list) ? list.length : 0 };
  } catch (e) {
    return { ok: false, error: e?.message || 'Erreur réseau' };
  }
}

function mapSapDartsMatch(m) {
  const homeObj = m.homeTeam || m.home || m.player1 || {};
  const awayObj = m.awayTeam || m.away || m.player2 || {};
  const hScore = m.homeScore?.current ?? m.homeScore?.sets ?? m.scores?.home ?? '-';
  const aScore = m.awayScore?.current ?? m.awayScore?.sets ?? m.scores?.away ?? '-';
  const p1Sets = [];
  const p2Sets = [];
  for (let i = 1; i <= 13; i += 1) {
    const k = `period${i}`;
    if (m.homeScore?.[k] !== undefined || m.awayScore?.[k] !== undefined) {
      p1Sets.push(m.homeScore?.[k] ?? 0);
      p2Sets.push(m.awayScore?.[k] ?? 0);
    }
  }
  const st = String(m.status?.type || m.status || '').toLowerCase();
  const status = st.includes('live') || st.includes('inprogress')
    ? 'live'
    : st.includes('finished') || st.includes('ended')
      ? 'finished'
      : 'scheduled';

  const ts = m.startTimestamp ? new Date(m.startTimestamp * 1000).toISOString() : (m.startTime || '');
  const dateStr = ts ? ts.slice(0, 10) : '';

  return {
    id: `sap:darts:${m.id}`,
    rawId: m.id,
    sportId: 'darts',
    leagueId: 1501,
    leagueName: m.tournament?.name || m.league?.name || 'PDC Darts (SportsAPI Pro)',
    date: dateStr,
    dateTime: ts,
    status,
    clock: status === 'finished' ? 'Terminé' : status === 'live' ? (m.status?.description || 'Direct') : formatTimeLocal(ts),
    venue: m.venue?.name || m.tournament?.country || '',
    round: m.roundInfo?.name || '',
    displayType: 'duel',
    sets: p1Sets.length > 0 ? { p1: p1Sets, p2: p2Sets } : null,
    home: {
      id: homeObj.id || null,
      name: homeObj.name || homeObj.shortName || 'Joueur 1',
      logo: homeObj.logo || homeObj.image || '',
      score: hScore,
      winner: status === 'finished' && Number(hScore) > Number(aScore),
    },
    away: {
      id: awayObj.id || null,
      name: awayObj.name || awayObj.shortName || 'Joueur 2',
      logo: awayObj.logo || awayObj.image || '',
      score: aScore,
      winner: status === 'finished' && Number(aScore) > Number(hScore),
    },
    detailRef: { type: 'darts-sap', matchId: m.id, raw: m },
  };
}

export async function fetchDartsSeasonEvents(season = '2026', force = false) {
  const cacheId = `tsdb:darts:season:${season}`;
  if (!force) {
    const cached = await getCache(cacheId);
    if (cached) return cached;
  }

  const all = [];
  const seen = new Set();
  const pushRaw = (arr) => {
    if (!Array.isArray(arr)) return;
    arr.forEach((e) => {
      if (!e?.idEvent || seen.has(e.idEvent)) return;
      seen.add(e.idEvent);
      all.push(mapTsdbDartsEvent(e));
    });
  };

  try {
    const [sRes, nextRes, pastRes] = await Promise.allSettled([
      fetch(`${TSDB_BASE}/eventsseason.php?id=${PDC_LEAGUE_ID}&s=${encodeURIComponent(season)}`).then((r) => (r.ok ? r.json() : null)),
      fetch(`${TSDB_BASE}/eventsnextleague.php?id=${PDC_LEAGUE_ID}`).then((r) => (r.ok ? r.json() : null)),
      fetch(`${TSDB_BASE}/eventspastleague.php?id=${PDC_LEAGUE_ID}`).then((r) => (r.ok ? r.json() : null)),
    ]);
    if (sRes.status === 'fulfilled') pushRaw(sRes.value?.events);
    if (nextRes.status === 'fulfilled') pushRaw(nextRes.value?.events);
    if (pastRes.status === 'fulfilled') pushRaw(pastRes.value?.events);
  } catch { /* ignore */ }

  PDC_MAJOR_CALENDAR.forEach((c) => {
    const ev = mapPdcCalendarEvent(c);
    if (!all.some((x) => (x.title || '').toLowerCase().includes(c.name.slice(0, 12).toLowerCase()))) {
      all.push(ev);
    }
  });
  all.sort((a, b) => (b.dateTime || b.date || '').localeCompare(a.dateTime || a.date || ''));
  if (all.length > 0) await setCache(cacheId, all, 6 * 3600 * 1000);
  return all;
}

export async function fetchDartsEventsByDate(dateIso) {
  if (!dateIso) return [];
  const cacheId = `darts:day:${dateIso}:${state.apiConfig.sportsApiProKey ? 'sap' : 'tsdb'}`;
  const cached = await getCache(cacheId);
  if (cached) return cached;

  const out = [];
  const seen = new Set();

  if (state.apiConfig.sportsApiProKey) {
    const sapData = await sapFetch(`/matches/date/${encodeURIComponent(dateIso)}`, 180000);
    const list = sapData?.events || sapData?.matches || sapData?.data || [];
    if (Array.isArray(list)) {
      list.map(mapSapDartsMatch).forEach((ev) => {
        const k = `${ev.home.name}:${ev.away.name}`;
        if (!seen.has(k)) {
          seen.add(k);
          out.push(ev);
        }
      });
    }
  }

  try {
    const res = await fetch(`${TSDB_BASE}/eventsday.php?d=${encodeURIComponent(dateIso)}&s=Darts`);
    if (res.ok) {
      const data = await res.json();
      (data?.events || []).map(mapTsdbDartsEvent).forEach((ev) => {
        const k = `${ev.home.name}:${ev.away.name}`;
        if (!seen.has(k)) {
          seen.add(k);
          out.push(ev);
        }
      });
    }
  } catch { /* ignore */ }

  const seasonEvents = await fetchDartsSeasonEvents(dateIso.slice(0, 4));
  seasonEvents.filter((ev) => ev.date === dateIso).forEach((ev) => {
    const k = `${ev.home.name}:${ev.away.name}`;
    if (!seen.has(k)) {
      seen.add(k);
      out.push(ev);
    }
  });

  PDC_MAJOR_CALENDAR.forEach((c) => {
    if (dateIso >= c.start && dateIso <= c.end) {
      const ev = mapPdcCalendarEvent(c, dateIso);
      const k = `${ev.home.name}:${ev.away.name}`;
      if (!seen.has(k)) {
        seen.add(k);
        out.push(ev);
      }
    }
  });

  await setCache(cacheId, out, 300000);
  return out;
}

export async function fetchDartsMonthEvents(ym) {
  const yr = ym.slice(0, 4);
  const seasonEvents = await fetchDartsSeasonEvents(yr);
  return seasonEvents.filter((ev) => ev.date && ev.date.startsWith(ym));
}

export async function fetchDartsLiveMatches(force = false) {
  if (!state.apiConfig.sportsApiProKey) return [];
  const data = await sapFetch('/live', 45000, force);
  const list = data?.events || data?.matches || data?.data || (Array.isArray(data) ? data : []);
  return Array.isArray(list) ? list.map(mapSapDartsMatch) : [];
}

export async function fetchDartsStandings(season = '2026') {
  const workerBase = (state.apiConfig.workerUrl || '').trim().replace(/\/+$/, '');
  const cacheId = `darts:standings:${season}:${state.apiConfig.sportsApiProKey ? 'sap' : workerBase ? 'worker' : 'tsdb'}`;
  const cached = await getCache(cacheId);
  if (cached) return cached;

  if (state.apiConfig.sportsApiProKey) {
    const sapRank = await sapFetch('/rankings', 6 * 3600 * 1000);
    const list = sapRank?.rankings || sapRank?.data || [];
    if (Array.isArray(list) && list.length > 0) {
      const rows = list.slice(0, 32).map((r, idx) => ({
        rank: r.position || r.rank || idx + 1,
        team: r.player?.name || r.team?.name || r.name || 'Joueur',
        logo: r.player?.logo || r.player?.image || '',
        played: 'PDC',
        won: '-',
        draw: '-',
        lost: '-',
        diff: r.player?.country?.alpha2 || '-',
        points: r.points ? `${Number(r.points).toLocaleString('fr-FR')} GBP` : '-',
      }));
      await setCache(cacheId, rows, 6 * 3600 * 1000);
      return rows;
    }
  }

  if (workerBase) {
    try {
      const wRes = await fetch(`${workerBase}/darts/rankings`);
      if (wRes.ok) {
        const wData = await wRes.json();
        const list = wData?.rankings || [];
        if (Array.isArray(list) && list.length > 0) {
          const rows = list.map((r, idx) => ({
            rank: r.rank || idx + 1,
            team: r.player || 'Joueur',
            logo: '',
            played: 'PDC',
            won: '-',
            draw: '-',
            lost: '-',
            diff: r.country || '-',
            points: r.prize || '-',
          }));
          await setCache(cacheId, rows, 3600 * 1000);
          return rows;
        }
      }
    } catch { /* fallback TSDB */ }
  }

  try {
    const res = await fetch(`${TSDB_BASE}/lookuptable.php?l=${PDC_LEAGUE_ID}&s=${encodeURIComponent(season)}`);
    if (res.ok) {
      const data = await res.json();
      const tbl = data?.table || [];
      if (Array.isArray(tbl) && tbl.length > 0) {
        const rows = tbl.map((r) => ({
          rank: Number(r.intRank || 0),
          team: r.strTeam || 'Joueur',
          logo: r.strBadge || '',
          played: r.intPlayed ?? '-',
          won: r.intWin ?? '-',
          draw: r.intDraw ?? '-',
          lost: r.intLoss ?? '-',
          diff: r.intGoalDifference ?? '-',
          points: r.intPoints ?? '-',
        }));
        await setCache(cacheId, rows, 6 * 3600 * 1000);
        return rows;
      }
    }
  } catch { /* fallback below */ }

  return PDC_ORDER_OF_MERIT_FALLBACK;
}

export async function fetchDartsMatchDetails(ev, force = false) {
  const out = { stats: [], lineups: [], events: [], h2h: [], standings: [] };
  let mid = ev.detailRef?.type === 'darts-sap' ? ev.detailRef.matchId : null;

  // Si l'événement vient de TheSportsDB mais qu'une clé SportsAPI Pro est présente, tenter un rapprochement
  if (!mid && state.apiConfig.sportsApiProKey) {
    const liveList = await fetchDartsLiveMatches(force);
    const hLow = (ev.home?.name || '').toLowerCase();
    const aLow = (ev.away?.name || '').toLowerCase();
    const match = liveList.find((m) => {
      const mh = (m.home?.name || '').toLowerCase();
      const ma = (m.away?.name || '').toLowerCase();
      return (hLow && (mh.includes(hLow) || ma.includes(hLow))) || (aLow && (mh.includes(aLow) || ma.includes(aLow)));
    });
    if (match) mid = match.rawId;
  }

  if (mid && state.apiConfig.sportsApiProKey) {
    const [mRes, stRes, h2hRes] = await Promise.allSettled([
      sapFetch(`/match/${encodeURIComponent(mid)}`, 45000, force),
      sapFetch(`/match/${encodeURIComponent(mid)}/statistics`, 60000, force),
      sapFetch(`/match/${encodeURIComponent(mid)}/h2h`, 3600000, force),
    ]);

    const rawM = (mRes.status === 'fulfilled' && (mRes.value?.event || mRes.value?.match || mRes.value?.data || mRes.value)) || ev.detailRef?.raw;
    if (rawM && rawM.homeScore && rawM.awayScore) {
      for (let i = 1; i <= 13; i += 1) {
        const k = `period${i}`;
        if (rawM.homeScore[k] !== undefined || rawM.awayScore[k] !== undefined) {
          out.events.push({
            time: `Set ${i}`,
            player: `${ev.home?.name || 'J1'} ${rawM.homeScore[k] ?? 0} - ${rawM.awayScore[k] ?? 0} ${ev.away?.name || 'J2'}`,
            detail: rawM.status?.description || 'Score par set / leg',
            type: 'Set',
          });
        }
      }
    }

    if (stRes.status === 'fulfilled' && stRes.value) {
      const rootStat = stRes.value?.statistics || stRes.value?.data?.statistics || stRes.value;
      const groups = (Array.isArray(rootStat) ? rootStat[0]?.groups : rootStat?.groups) || [];
      groups.forEach((g) => {
        (g.statisticsItems || g.items || []).forEach((it) => {
          out.stats.push({
            label: it.name || it.label || 'Statistique',
            home: it.home ?? it.homeValue ?? 0,
            away: it.away ?? it.awayValue ?? 0,
          });
        });
      });
    }

    if (h2hRes.status === 'fulfilled' && h2hRes.value) {
      const duels = h2hRes.value?.events || h2hRes.value?.matches || h2hRes.value?.data || [];
      if (Array.isArray(duels)) out.h2h = duels.slice(0, 6).map(mapSapDartsMatch);
    }
  }
  return out;
}
