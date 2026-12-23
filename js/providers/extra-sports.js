import { getCache, setCache } from '../core/cache.js';
import { state } from '../core/state.js';
import { formatTimeLocal } from '../core/utils.js?v=39';

export async function fetchOpenDotaProMatches(dateIso) {
  const cacheId = `opendota:pro:${dateIso}`;
  const cached = await getCache(cacheId);
  if (cached) return cached;

  try {
    const res = await fetch('https://api.opendota.com/api/proMatches');
    if (!res.ok) return [];
    const data = await res.json();
    if (!Array.isArray(data)) return [];
    const out = data.slice(0, 16).map((m) => {
      const dt = m.start_time ? new Date(m.start_time * 1000).toISOString() : `${dateIso}T12:00:00Z`;
      return {
        id: `dota:${m.match_id}`,
        rawId: m.match_id,
        sportId: 'esports',
        leagueId: 1601,
        leagueName: m.league_name || 'Dota 2 Pro',
        date: dt.slice(0, 10),
        dateTime: dt,
        status: 'finished',
        clock: m.duration ? `${Math.floor(m.duration / 60)} min` : 'Terminé',
        venue: m.series_type ? `BO${m.series_type === 1 ? 3 : m.series_type === 2 ? 5 : 1}` : '',
        home: { name: m.radiant_name || 'Radiant', score: m.radiant_score ?? (m.radiant_win ? 'V' : 'D'), winner: Boolean(m.radiant_win) },
        away: { name: m.dire_name || 'Dire', score: m.dire_score ?? (m.radiant_win ? 'D' : 'V'), winner: !m.radiant_win },
        detailRef: { type: 'opendota', matchId: m.match_id },
      };
    });
    await setCache(cacheId, out, 600000);
    return out;
  } catch {
    return [];
  }
}

export async function fetchLichessBroadcasts(dateIso) {
  const cacheId = `lichess:tv:${dateIso}`;
  const cached = await getCache(cacheId);
  if (cached) return cached;

  try {
    const res = await fetch('https://lichess.org/api/tv/channels');
    if (!res.ok) return [];
    const data = await res.json();
    const channels = ['classical', 'rapid', 'blitz', 'bullet'];
    const out = channels
      .filter((ch) => data[ch]?.user)
      .map((ch, idx) => ({
        id: `lichess:${ch}:${dateIso}`,
        rawId: ch,
        sportId: 'chess',
        leagueId: 1701,
        leagueName: `Échecs — ${ch.charAt(0).toUpperCase() + ch.slice(1)}`,
        date: dateIso,
        dateTime: new Date().toISOString(),
        status: 'live',
        clock: 'En cours',
        venue: `Table #${idx + 1}`,
        home: { name: `${data[ch].user.name} (${data[ch].rating || '-'})`, score: 'Blancs' },
        away: { name: 'Adversaire classé', score: 'Noirs' },
        detailRef: { type: 'lichess', channel: ch },
      }));
    await setCache(cacheId, out, 180000);
    return out;
  } catch {
    return [];
  }
}

export async function fetchFootballDataStandings(fdCode) {
  const key = (state.apiConfig.footballDataKey || '').trim();
  if (!key || !fdCode) return [];
  const cacheId = `fd:standings:${fdCode}`;
  const cached = await getCache(cacheId);
  if (cached) return cached;

  try {
    const res = await fetch(`https://api.football-data.org/v4/competitions/${encodeURIComponent(fdCode)}/standings`, {
      headers: { 'X-Auth-Token': key },
    });
    if (!res.ok) return [];
    const data = await res.json();
    const table = data.standings?.[0]?.table || [];
    const rows = table.map((r) => ({
      rank: r.position,
      team: r.team?.shortName || r.team?.name || 'Équipe',
      logo: r.team?.crest || '',
      played: r.playedGames,
      won: r.won,
      draw: r.draw,
      lost: r.lost,
      diff: r.goalDifference,
      points: r.points,
      form: r.form || '',
    }));
    if (rows.length) await setCache(cacheId, rows, 3600000);
    return rows;
  } catch {
    return [];
  }
}

export async function fetchBalldontlieNbaFallback(dateIso) {
  const key = (state.apiConfig.balldontlieKey || '').trim();
  if (!key) return [];
  const cacheId = `bdl:nba:${dateIso}`;
  const cached = await getCache(cacheId);
  if (cached) return cached;

  try {
    const res = await fetch(`https://api.balldontlie.io/v1/games?dates[]=${encodeURIComponent(dateIso)}`, {
      headers: { Authorization: key },
    });
    if (!res.ok) return [];
    const data = await res.json();
    const out = (data.data || []).map((g) => {
      const st = String(g.status || '').toLowerCase();
      const status = st === 'final' ? 'finished' : (g.period > 0 ? 'live' : 'scheduled');
      return {
        id: `bdl:nba:${g.id}`,
        rawId: g.id,
        sportId: 'basketball',
        leagueId: 12,
        leagueName: 'NBA',
        date: dateIso,
        dateTime: g.datetime || `${dateIso}T00:00:00Z`,
        status,
        clock: status === 'finished' ? 'Final' : status === 'live' ? `Q${g.period} ${g.time || ''}`.trim() : formatTimeLocal(g.datetime),
        home: { name: g.home_team?.full_name || 'Home', short: g.home_team?.abbreviation, score: status === 'scheduled' ? '-' : g.home_team_score },
        away: { name: g.visitor_team?.full_name || 'Away', short: g.visitor_team?.abbreviation, score: status === 'scheduled' ? '-' : g.visitor_team_score },
        detailRef: { type: 'bdl', gameId: g.id },
      };
    });
    await setCache(cacheId, out, 300000);
    return out;
  } catch {
    return [];
  }
}
