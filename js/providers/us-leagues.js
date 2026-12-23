import { getCache, setCache } from '../core/cache.js';
import { formatTimeLocal } from '../core/utils.js?v=40';

function mapMlbGame(g, fallbackDate) {
  const abstractState = g.status?.abstractGameState || 'Preview';
  const status = abstractState === 'Live' ? 'live' : abstractState === 'Final' ? 'finished' : 'scheduled';
  const ls = g.linescore;
  const clock = status === 'live'
    ? `${ls?.inningState || ''} ${ls?.currentInningOrdinal || ''}`.trim() || 'Direct'
    : status === 'finished' ? 'Final' : formatTimeLocal(g.gameDate);

  return {
    id: `mlb:${g.gamePk}`,
    rawId: g.gamePk,
    sportId: 'baseball',
    leagueId: 1201,
    leagueName: 'MLB',
    date: (g.officialDate || g.gameDate || fallbackDate).slice(0, 10),
    dateTime: g.gameDate,
    status,
    clock,
    venue: g.venue?.name || '',
    home: {
      id: g.teams?.home?.team?.id,
      name: g.teams?.home?.team?.name || 'Home',
      short: g.teams?.home?.team?.abbreviation,
      score: status === 'scheduled' ? '-' : (g.teams?.home?.score ?? '-'),
    },
    away: {
      id: g.teams?.away?.team?.id,
      name: g.teams?.away?.team?.name || 'Away',
      short: g.teams?.away?.team?.abbreviation,
      score: status === 'scheduled' ? '-' : (g.teams?.away?.score ?? '-'),
    },
    detailRef: { type: 'mlb', gamePk: g.gamePk },
  };
}

export async function fetchMlbGames(dateIso) {
  const cacheId = `mlb:sched:${dateIso}`;
  const cached = await getCache(cacheId);
  if (cached) return cached;

  try {
    const res = await fetch(`https://statsapi.mlb.com/api/v1/schedule?sportId=1&date=${encodeURIComponent(dateIso)}&hydrate=linescore,team`);
    if (!res.ok) return [];
    const data = await res.json();
    const games = data.dates?.[0]?.games || [];
    const out = games.map((g) => mapMlbGame(g, dateIso));
    await setCache(cacheId, out, 180000);
    return out;
  } catch {
    return [];
  }
}

export async function fetchMlbMonth(firstIso, lastIso) {
  const cacheId = `mlb:month:${firstIso}:${lastIso}`;
  const cached = await getCache(cacheId);
  if (cached) return cached;

  try {
    const res = await fetch(`https://statsapi.mlb.com/api/v1/schedule?sportId=1&startDate=${encodeURIComponent(firstIso)}&endDate=${encodeURIComponent(lastIso)}`);
    if (!res.ok) return [];
    const data = await res.json();
    const out = [];
    (data.dates || []).forEach((d) => {
      (d.games || []).forEach((g) => out.push(mapMlbGame(g, d.date)));
    });
    if (out.length) await setCache(cacheId, out, 3600000);
    return out;
  } catch {
    return [];
  }
}

export async function fetchNhlMonth(ym) {
  const cacheId = `nhl:month:${ym}`;
  const cached = await getCache(cacheId);
  if (cached) return cached;

  const anchorDates = [`${ym}-01`, `${ym}-08`, `${ym}-15`, `${ym}-22`, `${ym}-28`];
  try {
    const results = await Promise.allSettled(
      anchorDates.map((d) => fetch(`https://api-web.nhle.com/v1/schedule/${d}`).then((r) => (r.ok ? r.json() : null)))
    );
    const seen = new Set();
    const out = [];
    results.forEach((r) => {
      if (r.status !== 'fulfilled' || !r.value) return;
      (r.value.gameWeek || []).forEach((dayObj) => {
        const dt = dayObj.date || '';
        if (!dt.startsWith(ym)) return;
        (dayObj.games || []).forEach((g) => {
          if (seen.has(g.id)) return;
          seen.add(g.id);
          const st = g.gameState || '';
          const status = (st === 'LIVE' || st === 'CRIT') ? 'live' : (st === 'OFF' || st === 'FINAL') ? 'finished' : 'scheduled';
          out.push({
            id: `nhl:${g.id}`,
            rawId: g.id,
            sportId: 'hockey',
            leagueId: 57,
            leagueName: 'NHL',
            date: dt,
            dateTime: g.startTimeUTC || `${dt}T23:00:00Z`,
            status,
            clock: status === 'finished' ? 'Final' : status === 'live' ? 'Direct' : formatTimeLocal(g.startTimeUTC),
            venue: g.venue?.default || '',
            home: {
              id: g.homeTeam?.id,
              name: g.homeTeam?.placeName?.default || g.homeTeam?.abbrev || 'Home',
              short: g.homeTeam?.abbrev,
              logo: g.homeTeam?.logo || '',
              score: status === 'scheduled' ? '-' : (g.homeTeam?.score ?? '-'),
            },
            away: {
              id: g.awayTeam?.id,
              name: g.awayTeam?.placeName?.default || g.awayTeam?.abbrev || 'Away',
              short: g.awayTeam?.abbrev,
              logo: g.awayTeam?.logo || '',
              score: status === 'scheduled' ? '-' : (g.awayTeam?.score ?? '-'),
            },
          });
        });
      });
    });
    if (out.length) await setCache(cacheId, out, 3600000);
    return out;
  } catch {
    return [];
  }
}

export async function fetchNhlStandings() {
  const cacheId = 'nhl:standings:now';
  const cached = await getCache(cacheId);
  if (cached) return cached;

  try {
    const res = await fetch('https://api-web.nhle.com/v1/standings/now');
    if (!res.ok) return [];
    const data = await res.json();
    const rows = (data.standings || []).map((t, idx) => ({
      rank: idx + 1,
      team: t.teamName?.default || t.teamCommonName?.default || 'Équipe',
      logo: t.teamLogo || '',
      played: t.gamesPlayed ?? '-',
      won: t.wins ?? '-',
      draw: t.otLosses ?? '-',
      lost: t.losses ?? '-',
      diff: t.goalDifferential ?? '-',
      points: t.points ?? '-',
      form: '',
    }));
    if (rows.length) await setCache(cacheId, rows, 3600000);
    return rows;
  } catch {
    return [];
  }
}
