import { getCache, setCache } from '../core/cache.js';
import { formatTimeLocal } from '../core/utils.js?v=39';

function mapOpenLigaMatch(m, sportId, leagueMeta) {
  const finished = Boolean(m.matchIsFinished);
  const finalRes = (m.matchResults || []).find((r) => r.resultTypeID === 2) || (m.matchResults || []).slice(-1)[0];
  const dt = m.matchDateTimeUTC || m.matchDateTime || '';
  const status = finished ? 'finished' : (new Date(dt) <= new Date() ? 'live' : 'scheduled');
  const dateStr = dt.slice(0, 10);

  return {
    id: `ol:${sportId}:${m.matchID}`,
    rawId: m.matchID,
    sportId,
    leagueId: leagueMeta.id,
    leagueName: leagueMeta.name,
    date: dateStr,
    dateTime: dt,
    status,
    clock: status === 'finished' ? 'Terminé' : status === 'live' ? 'Direct' : formatTimeLocal(dt),
    venue: m.location?.locationCity || '',
    round: m.group?.groupName || '',
    home: {
      id: m.team1?.teamId,
      name: m.team1?.teamName || 'Équipe 1',
      short: m.team1?.shortName,
      logo: m.team1?.teamIconUrl || '',
      score: finalRes ? finalRes.pointsTeam1 : '-',
    },
    away: {
      id: m.team2?.teamId,
      name: m.team2?.teamName || 'Équipe 2',
      short: m.team2?.shortName,
      logo: m.team2?.teamIconUrl || '',
      score: finalRes ? finalRes.pointsTeam2 : '-',
    },
    detailRef: { type: 'openliga', matchId: m.matchID },
  };
}

export async function fetchOpenLigaMatches(sportId, leagueMeta, targetDateIso) {
  if (!leagueMeta.openLiga) return [];
  const code = leagueMeta.openLiga;
  const cacheId = `openliga:${code}:${targetDateIso}`;
  const cached = await getCache(cacheId);
  if (cached) return cached;

  try {
    const res = await fetch(`https://api.openligadb.de/getmatchdata/${encodeURIComponent(code)}`);
    if (!res.ok) return [];
    const data = await res.json();
    if (!Array.isArray(data)) return [];

    const events = data
      .filter((m) => !targetDateIso || (m.matchDateTimeUTC || m.matchDateTime || '').slice(0, 10) === targetDateIso)
      .map((m) => mapOpenLigaMatch(m, sportId, leagueMeta));

    await setCache(cacheId, events, 300000);
    return events;
  } catch {
    return [];
  }
}

export async function fetchOpenLigaMonth(sportId, leagueMeta, ym) {
  if (!leagueMeta.openLiga) return [];
  const code = leagueMeta.openLiga;
  const year = Number(ym.slice(0, 4));
  const month = Number(ym.slice(5, 7));
  const season = month >= 7 ? String(year) : String(year - 1);

  const cacheId = `openliga:season:${code}:${season}`;
  let seasonData = await getCache(cacheId);

  if (!seasonData) {
    try {
      const res = await fetch(`https://api.openligadb.de/getmatchdata/${encodeURIComponent(code)}/${encodeURIComponent(season)}`);
      if (res.ok) {
        const raw = await res.json();
        if (Array.isArray(raw) && raw.length) {
          seasonData = raw.map((m) => mapOpenLigaMatch(m, sportId, leagueMeta));
          await setCache(cacheId, seasonData, 6 * 3600 * 1000);
        }
      }
    } catch {
      seasonData = [];
    }
  }

  return (seasonData || []).filter((ev) => ev.date && ev.date.startsWith(ym));
}

export async function fetchOpenLigaStandings(shortcut, season = '2026') {
  const cacheId = `openliga:table:${shortcut}:${season}`;
  const cached = await getCache(cacheId);
  if (cached) return cached;

  try {
    const res = await fetch(`https://api.openligadb.de/getbltable/${encodeURIComponent(shortcut)}/${encodeURIComponent(season)}`);
    if (!res.ok) return [];
    const data = await res.json();
    if (!Array.isArray(data)) return [];
    const rows = data.map((row, idx) => ({
      rank: idx + 1,
      team: row.teamName || row.shortName || 'Équipe',
      logo: row.teamIconUrl || '',
      played: row.matches ?? '-',
      won: row.won ?? '-',
      draw: row.draw ?? '-',
      lost: row.lost ?? '-',
      diff: row.goalDiff ?? '-',
      points: row.points ?? '-',
      form: '',
    }));
    if (rows.length) await setCache(cacheId, rows, 3600000);
    return rows;
  } catch {
    return [];
  }
}
