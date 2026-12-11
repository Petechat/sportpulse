import { getCache, setCache } from '../core/cache.js';
import { formatTimeLocal } from '../core/utils.js';

export async function fetchMlbGames(dateIso) {
  const cacheId = `mlb:sched:${dateIso}`;
  const cached = await getCache(cacheId);
  if (cached) return cached;

  try {
    const res = await fetch(`https://statsapi.mlb.com/api/v1/schedule?sportId=1&date=${encodeURIComponent(dateIso)}&hydrate=linescore,team`);
    if (!res.ok) return [];
    const data = await res.json();
    const games = data.dates?.[0]?.games || [];
    const out = games.map((g) => {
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
        date: dateIso,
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
    });
    await setCache(cacheId, out, 180000);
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
