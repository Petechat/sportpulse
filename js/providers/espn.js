import { getCache, setCache } from '../core/cache.js';
import { formatTimeLocal } from '../core/utils.js?v=39';

function parseTennisCompetition(comp, rawTournament, sportId, leagueMeta, groupingName = '') {
  const competitors = comp.competitors || [];
  const p1 = competitors[0];
  const p2 = competitors[1];
  const stType = comp.status?.type || rawTournament.status?.type || {};
  const stateStr = stType.state || 'pre';
  const status = stateStr === 'in' ? 'live' : stateStr === 'post' ? 'finished' : 'scheduled';
  const dt = comp.date || comp.startDate || rawTournament.date || '';
  const clock = status === 'live'
    ? (comp.status?.displayClock || stType.shortDetail || 'En cours')
    : status === 'finished' ? (stType.shortDetail || 'Terminé') : formatTimeLocal(dt);

  if (!p1 || !p2) {
    return {
      id: `espn:${sportId}:${comp.id || rawTournament.id}`,
      rawId: rawTournament.id,
      sportId,
      leagueId: leagueMeta.id,
      leagueName: leagueMeta.name,
      date: (dt || '').slice(0, 10),
      dateTime: dt,
      status,
      clock,
      venue: comp.venue?.fullName || rawTournament.venue?.fullName || '',
      round: groupingName || rawTournament.shortName || 'Tournoi',
      displayType: 'tournament',
      title: rawTournament.name || leagueMeta.name,
      home: { name: rawTournament.shortName || rawTournament.name || leagueMeta.name, score: '' },
      away: { name: comp.venue?.fullName || '', score: '' },
      detailRef: { type: 'espn', sportId, espnPath: leagueMeta.espn, eventId: rawTournament.id },
    };
  }

  const p1Sets = (p1.linescores || []).map((s) => s.value).filter((v) => v !== undefined && v !== null);
  const p2Sets = (p2.linescores || []).map((s) => s.value).filter((v) => v !== undefined && v !== null);
  const p1Name = p1.athlete?.displayName || p1.team?.displayName || 'Joueur 1';
  const p2Name = p2.athlete?.displayName || p2.team?.displayName || 'Joueur 2';

  return {
    id: `espn:${sportId}:${comp.id || `${rawTournament.id}-${p1.id || 1}`}`,
    rawId: rawTournament.id,
    sportId,
    leagueId: leagueMeta.id,
    leagueName: leagueMeta.name,
    date: (dt || '').slice(0, 10),
    dateTime: dt,
    status,
    clock,
    venue: comp.venue?.fullName || rawTournament.name || '',
    round: [rawTournament.shortName || rawTournament.name, groupingName || comp.round?.displayName].filter(Boolean).join(' • '),
    displayType: 'duel',
    sets: { p1: p1Sets, p2: p2Sets },
    home: {
      id: p1.id,
      name: p1Name,
      short: p1.athlete?.shortName || p1Name.slice(0, 3).toUpperCase(),
      logo: p1.athlete?.flag?.href || '',
      rank: p1.curatedRank?.current || null,
      color: '#2563EB',
      score: status === 'scheduled' ? '-' : (p1Sets.length ? p1Sets.join(' ') : (p1.score ?? '-')),
      winner: Boolean(p1.winner),
    },
    away: {
      id: p2.id,
      name: p2Name,
      short: p2.athlete?.shortName || p2Name.slice(0, 3).toUpperCase(),
      logo: p2.athlete?.flag?.href || '',
      rank: p2.curatedRank?.current || null,
      color: '#EF4444',
      score: status === 'scheduled' ? '-' : (p2Sets.length ? p2Sets.join(' ') : (p2.score ?? '-')),
      winner: Boolean(p2.winner),
    },
    detailRef: { type: 'espn', sportId, espnPath: leagueMeta.espn, eventId: rawTournament.id },
  };
}

export function parseEspnEvents(raw, sportId, leagueMeta) {
  // Cas particulier Tennis : ESPN imbrique souvent les matchs dans raw.groupings[]
  if (sportId === 'tennis') {
    const out = [];
    if (Array.isArray(raw.groupings) && raw.groupings.length > 0) {
      raw.groupings.forEach((grp) => {
        const gName = grp.grouping?.displayName || '';
        (grp.competitions || []).slice(0, 20).forEach((comp) => {
          out.push(parseTennisCompetition(comp, raw, sportId, leagueMeta, gName));
        });
      });
    }
    if (out.length > 0) return out;
    const comp0 = raw.competitions?.[0] || {};
    return [parseTennisCompetition(comp0, raw, sportId, leagueMeta, comp0.round?.displayName || '')];
  }

  return [parseEspnEvent(raw, sportId, leagueMeta)];
}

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

  // Courses Auto/Moto
  if (sportId === 'formula1') {
    const podium = competitors
      .slice()
      .sort((a, b) => (a.order || 99) - (b.order || 99))
      .slice(0, 3)
      .map((c, idx) => ({
        pos: idx + 1,
        name: c.athlete?.displayName || c.team?.displayName || '',
        team: c.team?.shortDisplayName || '',
      }))
      .filter((x) => x.name);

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
      podium,
      title: raw.name || leagueMeta.name,
      home: { name: raw.shortName || raw.name || leagueMeta.name, score: '' },
      away: { name: comp.venue?.fullName || '', score: '' },
      detailRef: { type: 'espn', sportId, espnPath: leagueMeta.espn, eventId: raw.id },
    };
  }

  // Golf : Tournoi + Leaderboard Top 5
  if (sportId === 'golf') {
    const leaderboard = competitors
      .slice()
      .sort((a, b) => (a.sortOrder || a.order || 999) - (b.sortOrder || b.order || 999))
      .slice(0, 5)
      .map((c, idx) => ({
        pos: c.status?.position?.displayName || `${idx + 1}`,
        name: c.athlete?.displayName || c.athlete?.shortName || '',
        score: c.score?.displayValue || c.score || '-',
        flag: c.athlete?.flag?.href || '',
      }))
      .filter((x) => x.name);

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
      displayType: leaderboard.length > 0 ? 'leaderboard' : 'tournament',
      leaderboard,
      title: raw.name || leagueMeta.name,
      home: { name: raw.shortName || raw.name || leagueMeta.name, score: '' },
      away: { name: comp.venue?.fullName || '', score: '' },
      detailRef: { type: 'espn', sportId, espnPath: leagueMeta.espn, eventId: raw.id },
    };
  }

  // MMA / UFC : Carte des combats
  if (sportId === 'mma') {
    const comps = Array.isArray(raw.competitions) ? raw.competitions : [];
    const mainFight = comps[comps.length - 1] || comp;
    const f1 = mainFight.competitors?.[0];
    const f2 = mainFight.competitors?.[1];
    const bouts = comps.slice().reverse().slice(0, 8).map((c) => ({
      f1: c.competitors?.[0]?.athlete?.displayName || 'Combattant 1',
      f2: c.competitors?.[1]?.athlete?.displayName || 'Combattant 2',
      w1: Boolean(c.competitors?.[0]?.winner),
      w2: Boolean(c.competitors?.[1]?.winner),
      weight: c.type?.abbreviation || c.format?.regulation?.periods ? `${c.format?.regulation?.periods || 3}x5 min` : '',
      status: c.status?.type?.shortDetail || '',
    }));

    if (!f1 || !f2) {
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
        displayType: 'tournament',
        title: raw.name || leagueMeta.name,
        home: { name: raw.shortName || raw.name || leagueMeta.name, score: '' },
        away: { name: comp.venue?.fullName || '', score: '' },
        detailRef: { type: 'espn', sportId, espnPath: leagueMeta.espn, eventId: raw.id },
      };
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
      round: raw.shortName || raw.name || 'UFC Fight Night',
      displayType: 'fight',
      bouts,
      title: raw.name || leagueMeta.name,
      home: {
        id: f1.id,
        name: f1.athlete?.displayName || 'Combattant 1',
        short: f1.athlete?.shortName,
        logo: f1.athlete?.flag?.href || '',
        color: '#2563EB',
        score: f1.winner ? 'V' : (status === 'finished' ? 'D' : '-'),
        winner: Boolean(f1.winner),
      },
      away: {
        id: f2.id,
        name: f2.athlete?.displayName || 'Combattant 2',
        short: f2.athlete?.shortName,
        logo: f2.athlete?.flag?.href || '',
        color: '#EF4444',
        score: f2.winner ? 'V' : (status === 'finished' ? 'D' : '-'),
        winner: Boolean(f2.winner),
      },
      detailRef: { type: 'espn', sportId, espnPath: leagueMeta.espn, eventId: raw.id },
    };
  }

  // Fallback si pas de home/away (événement générique / tournoi)
  if (!homeRaw || !awayRaw) {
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
      displayType: 'tournament',
      title: raw.name || raw.shortName || leagueMeta.name,
      home: { name: raw.shortName || raw.name || leagueMeta.name, score: '' },
      away: { name: comp.venue?.fullName || '', score: '' },
      detailRef: { type: 'espn', sportId, espnPath: leagueMeta.espn, eventId: raw.id },
    };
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
      name: homeRaw?.team?.displayName || homeRaw?.athlete?.displayName || homeRaw?.team?.name || 'Équipe 1',
      short: homeRaw?.team?.abbreviation || homeRaw?.athlete?.shortName,
      logo: homeRaw?.team?.logo || homeRaw?.athlete?.flag?.href,
      color: homeRaw?.team?.color ? `#${homeRaw.team.color}` : '#2563EB',
      score: status === 'scheduled' ? '-' : (homeRaw?.score ?? '-'),
      winner: homeRaw?.winner,
    },
    away: {
      id: awayRaw?.id,
      name: awayRaw?.team?.displayName || awayRaw?.athlete?.displayName || awayRaw?.team?.name || 'Équipe 2',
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
  const cacheId = `espn:sb:v2:${esSp}:${esLg}:${espnDateRange}`;
  const cached = await getCache(cacheId);
  if (cached) return cached;

  try {
    const res = await fetch(`https://site.api.espn.com/apis/site/v2/sports/${esSp}/${esLg}/scoreboard?dates=${espnDateRange}&limit=150`);
    if (!res.ok) return [];
    const data = await res.json();
    const parsed = [];
    (data.events || []).forEach((ev) => {
      parsed.push(...parseEspnEvents(ev, sportId, leagueMeta));
    });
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
    const videos = (r.videos || []).slice(0, 6).map((v) => ({
      title: v.headline || v.title || 'Temps forts',
      duration: v.duration || '',
      thumb: v.thumbnail || '',
      url: v.links?.web?.href || v.links?.source?.HD?.href || v.links?.source?.href || '',
    })).filter((v) => v.url);
    const broadcasts = [];
    (r.header?.competitions?.[0]?.broadcasts || []).forEach((b) => {
      if (b.media?.shortName) broadcasts.push(b.media.shortName);
      else if (Array.isArray(b.names)) broadcasts.push(...b.names);
    });
    const out = { stats, lineups, events, h2h: [], videos, broadcasts: Array.from(new Set(broadcasts)) };
    await setCache(cacheId, out, 300000);
    return out;
  } catch {
    return null;
  }
}
