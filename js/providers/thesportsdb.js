import { getCache, setCache } from '../core/cache.js';

export async function lookupTeamBadge(teamName) {
  if (!teamName) return '';
  const cacheId = `tsdb:team:${teamName.toLowerCase().trim()}`;
  const cached = await getCache(cacheId);
  if (cached !== null) return cached;

  try {
    const base = 'https://www.thesportsdb.com/api/v1/json/123';
    const res = await fetch(`${base}/searchteams.php?t=${encodeURIComponent(teamName)}`);
    if (!res.ok) return '';
    const data = await res.json();
    const badge = data.teams?.[0]?.strBadge || '';
    await setCache(cacheId, badge, 86400000);
    return badge;
  } catch {
    return '';
  }
}
