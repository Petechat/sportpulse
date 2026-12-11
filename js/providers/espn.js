import { getCache, setCache } from '../core/cache.js';
import { formatTimeLocal } from '../core/utils.js';

export function parseEspnEvent(raw, sportId, leagueMeta) {
  const comp = raw.competitions?.[0] || {};
  const competitors = comp.competitors || [];
  const homeRaw = competitors.find((c) => c.homeAway === 'home') || competitors[0];
  const awayRaw = competitors.find((c) => c.homeAway === 'away') || competitors[1];
  const stType = raw.status?.type || {};
  const stateStr = stType.state || 'pre';
  const status = stateStr === 'in' ? 'live' : stateStr === 'post' ? 'finished' : 'scheduled';
  const clock = status === 'live'
    ? (raw.status?.displayClock || stType.shortDetail || 'Direct')
    : status === 'finished' ? (stType.shortDetail || 'Terminé') : formatTimeLocal(raw.date);

  if (sportId === 'formula1' || sportId === 'golf' || sportId === 'mma' || sportId === 'tennis') {
    if (sportId === 'formula1' || sportId === 'golf') {
      return {
        id: `espn:${sportId}:${raw.id}`,
        rawId: raw.id,
        sportId,
        leagueId: leagueMeta.id,
        leagueName: leagueMeta.name,
        date: (raw.date || '').slice(0, 10),
        dateTime: raw.date,
        status,
        clock,
        venue: comp.venue?.fullName || raw.circuit?.fullName || '',
        displayType: 'race',
        title: raw.name || leagueMeta.name,
        home: { name: raw.shortName || raw.name || leagueMeta.name, score: '' },
        away: { name: comp.venue?.fullName || '', score: '' },
        detailRef: { type: 'espn', sportId, espnPath: leagueMeta.espn, eventId: raw.id },
      };
    }
  }

  return {
    id: `espn:${sportId}:${raw.id}`,
    rawId: raw.id,
    sportId,
    leagueId: leagueMeta.id,
    leagueName: leagueMeta.name,
    date: (raw.date || '').slice(0, 10),
    dateTime: raw.date,
    status,
    clock,
    venue: comp.venue?.fullName || '',
    round: comp.notes?.[0]?.headline || '',
    home: {
      id: homeRaw?.id,
      name: homeRaw?.team?.displayName || homeRaw?.athlete?.displayName || homeRaw?.team?.name || 'Domicile',
      short: homeRaw?.team?.abbreviation || homeRaw?.athlete?.shortName,
      logo: homeRaw?.team?.logo || homeRaw?.athlete?.flag?.href,
      color: homeRaw?.team?.color ? `#${homeRaw.team.color}` : '#2563EB',
      score: status === 'scheduled' ? '-' : (homeRaw?.score ?? '-'),
      winner: homeRaw?.winner,
    },
    away: {
      id: awayRaw?.id,
      name: awayRaw?.team?.displayName || awayRaw?.athlete?.displayName || awayRaw?.team?.name || 'Extérieur',
      short: awayRaw?.team?.abbreviation || awayRaw?.athlete?.shortName,
      logo: awayRaw?.team?.logo || awayRaw?.athlete?.flag?.href,
      color: awayRaw?.team?.color ? `#${awayRaw.team.color}` : '#EF4444',
      score: status === 'scheduled' ? '-' : (awayRaw?.score ?? '-'),
      winner: awayRaw?.winner,
    },
    detailRef: { type: 'espn', sportId, espnPath: leagueMeta.espn, eventId: raw.id },
  };
}

export async function fetchEspnScoreboard(sportId, leagueMeta, espnDateRange) {
  if (!leagueMeta.espn) return [];
  const [esSp, esLg] = leagueMeta.espn;
  const cacheId = `espn:sb:${esSp}:${esLg}:${espnDateRange}`;
  const cached = await getCache(cacheId);
  if (cached) return cached;

  try {
    const res = await fetch(`https://site.api.espn.com/apis/site/v2/sports/${esSp}/${esLg}/scoreboard?dates=${espnDateRange}&limit=150`);
    if (!res.ok) return [];
    const data = await res.json();
    const parsed = (data.events || []).map((ev) => parseEspnEvent(ev, sportId, leagueMeta));
    await setCache(cacheId, parsed, 180000);
    return parsed;
  } catch {
    return [];
  }
}

export async function fetchEspnStandings(esSp, esLg) {
  const cacheId = `espn:standings:${esSp}:${esLg}`;
  const cached = await getCache(cacheId);
  if (cached) return cached;

  try {
    const res = await fetch(`https://site.api.espn.com/apis/v2/sports/${esSp}/${esLg}/standings`);
    if (!res.ok) return [];
    const r = await res.json();
    const entries = r.children?.[0]?.standings?.entries || r.standings?.entries || [];
    const rows = entries.map((e, idx) => {
      const statsMap = {};
      (e.stats || []).forEach((s) => { statsMap[s.name] = s.displayValue ?? s.value; });
      return {
        rank: statsMap.rank || idx + 1,
        team: e.team?.displayName || 'Équipe',
        logo: e.team?.logos?.[0]?.href || '',
        played: statsMap.gamesPlayed || '-',
        won: statsMap.wins || '-',
        draw: statsMap.ties || statsMap.draws || '-',
        lost: statsMap.losses || '-',
        diff: statsMap.pointDifferential || '-',
        points: statsMap.points || statsMap.winPercent || '-',
        form: '',
      };
    });
    if (rows.length) await setCache(cacheId, rows, 3600000);
    return rows;
  } catch {
    return [];
  }
}

export async function fetchEspnSummary(esSp, esLg, eventId) {
  const cacheId = `espn:summary:${esSp}:${esLg}:${eventId}`;
  const cached = await getCache(cacheId);
  if (cached) return cached;

  try {
    const res = await fetch(`https://site.api.espn.com/apis/site/v2/sports/${esSp}/${esLg}/summary?event=${eventId}`);
    if (!res.ok) return null;
    const r = await res.json();
    const teams = r.boxscore?.teams || [];
    const stats = [];
    if (teams.length >= 2) {
      const hStats = teams[0]?.statistics || [];
      const aStats = teams[1]?.statistics || [];
      hStats.slice(0, 12).forEach((s) => {
        const match = aStats.find((x) => x.name === s.name);
        if (match) stats.push({ label: s.label || s.name, home: s.displayValue, away: match.displayValue });
      });
    }
    const lineups = (r.rosters || []).map((ros) => ({
      team: ros.team?.displayName || 'Équipe',
      formation: '',
      startXI: (ros.roster || []).filter((p) => p.starter).map((p) => ({ name: p.athlete?.displayName, pos: p.position?.abbreviation || '', num: p.jersey || '' })),
      subs: (ros.roster || []).filter((p) => !p.starter).slice(0, 12).map((p) => ({ name: p.athlete?.displayName, pos: p.position?.abbreviation || '', num: p.jersey || '' })),
    }));
    const events = (r.keyEvents || []).map((k) => ({
      time: k.clock?.displayValue || '',
      type: k.type?.text || 'Action',
      player: k.text || '',
      team: '',
    }));
    const out = { stats, lineups, events, h2h: [] };
    await setCache(cacheId, out, 300000);
    return out;
  } catch {
    return null;
  }
}
