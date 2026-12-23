import { getCache, setCache } from '../core/cache.js';
import { getService } from '../core/config.js';
import { normalizeText } from '../core/utils.js?v=41';

const TSDB_BASE = 'https://www.thesportsdb.com/api/v1/json/123';

export async function lookupTeamBadge(teamName) {
  if (!teamName) return '';
  const cacheId = `tsdb:team:${teamName.toLowerCase().trim()}`;
  const cached = await getCache(cacheId);
  if (cached !== null) return cached;

  try {
    const res = await fetch(`${TSDB_BASE}/searchteams.php?t=${encodeURIComponent(teamName)}`);
    if (!res.ok) return '';
    const data = await res.json();
    const badge = data.teams?.[0]?.strBadge || '';
    await setCache(cacheId, badge, 86400000);
    return badge;
  } catch {
    return '';
  }
}

export async function lookupPlayerPortrait(playerName) {
  const clean = String(playerName || '').trim();
  if (!clean || clean.length < 3) return null;
  const cacheId = `tsdb:player:${normalizeText(clean)}`;
  const cached = await getCache(cacheId);
  if (cached !== null) return cached;

  try {
    const res = await fetch(`${TSDB_BASE}/searchplayers.php?p=${encodeURIComponent(clean)}`);
    if (!res.ok) return null;
    const data = await res.json();
    const p = data.player?.[0];
    if (!p) {
      await setCache(cacheId, {}, 86400000);
      return {};
    }
    const info = {
      name: p.strPlayer || clean,
      photo: p.strThumb || p.strRender || '',
      nationality: p.strNationality || '',
      position: p.strPosition || '',
      team: p.strTeam || '',
      birthDate: p.dateBorn || '',
      bio: (p.strDescriptionFR || p.strDescriptionEN || '').slice(0, 420),
    };
    await setCache(cacheId, info, 7 * 86400000);
    return info;
  } catch {
    return null;
  }
}

export async function fetchCrewPortraits(crewString) {
  const names = String(crewString || '').split('/').map((s) => s.trim()).filter((s) => s.length >= 2);
  if (names.length === 0) return [];
  const results = await Promise.allSettled(names.map(async (name) => {
    const info = await lookupPlayerPortrait(name);
    return { name, photo: info?.photo || '', nationality: info?.nationality || '', bio: info?.bio || '' };
  }));
  return results.map((r, idx) => (r.status === 'fulfilled' ? r.value : { name: names[idx], photo: '', nationality: '', bio: '' }));
}

export async function fetchTeamProfileAndRoster(teamName, sportId = 'football', leagueId = null, existingLogo = '') {
  const clean = String(teamName || '').trim();
  if (!clean) return null;
  const cacheId = `entity:team:${sportId}:${normalizeText(clean)}`;
  const cached = await getCache(cacheId);
  if (cached) return cached;

  const profile = {
    name: clean,
    logo: existingLogo || '',
    sportId,
    sportName: getService(sportId).name,
    stadium: '',
    country: '',
    founded: '',
    description: '',
    roster: [],
  };

  try {
    const svc = getService(sportId);
    const lg = svc.leagues.find((l) => Number(l.id) === Number(leagueId) && l.espn) || svc.leagues.find((l) => l.espn);
    if (lg?.espn) {
      const [esSp, esLg] = lg.espn;
      const teamsRes = await fetch(`https://site.api.espn.com/apis/site/v2/sports/${esSp}/${esLg}/teams?limit=100`);
      if (teamsRes.ok) {
        const tData = await teamsRes.json();
        const rawTeams = tData.sports?.[0]?.leagues?.[0]?.teams || [];
        const normTarget = normalizeText(clean);
        const found = rawTeams.find((x) => {
          const t = x.team || x;
          return normalizeText(t.displayName).includes(normTarget) || normTarget.includes(normalizeText(t.shortDisplayName || t.name));
        });
        if (found?.team?.id) {
          const t = found.team;
          if (!profile.logo) profile.logo = t.logos?.[0]?.href || '';
          const rosRes = await fetch(`https://site.api.espn.com/apis/site/v2/sports/${esSp}/${esLg}/teams/${t.id}/roster`);
          if (rosRes.ok) {
            const rData = await rosRes.json();
            const groups = Array.isArray(rData.athletes) ? rData.athletes : [];
            const flat = [];
            groups.forEach((g) => {
              if (Array.isArray(g.items)) flat.push(...g.items);
              else if (g.fullName || g.displayName) flat.push(g);
            });
            profile.roster = flat.slice(0, 35).map((a) => {
              const imgKey = Object.keys(a).find((k) => k.startsWith('head') && k.length === 8);
              return {
                name: a.displayName || a.fullName || 'Joueur',
                photo: (imgKey && a[imgKey]?.href) || '',
                position: a.position?.abbreviation || a.position?.displayName || '',
                number: a.jersey || '',
                nationality: a.flag?.alt || a.birthPlace?.country || '',
              };
            });
          }
        }
      }
    }
  } catch { /* fallback */ }

  try {
    const res = await fetch(`${TSDB_BASE}/searchteams.php?t=${encodeURIComponent(clean)}`);
    if (res.ok) {
      const data = await res.json();
      const t = data.teams?.[0];
      if (t) {
        if (!profile.logo) profile.logo = t.strBadge || t.strLogo || '';
        profile.stadium = t.strStadium || '';
        profile.country = t.strCountry || '';
        profile.founded = t.intFormedYear || '';
        profile.description = (t.strDescriptionFR || t.strDescriptionEN || '').slice(0, 360);
        if (profile.roster.length === 0 && t.idTeam) {
          const pRes = await fetch(`${TSDB_BASE}/lookup_all_players.php?id=${encodeURIComponent(t.idTeam)}`);
          if (pRes.ok) {
            const pData = await pRes.json();
            profile.roster = (pData.player || []).slice(0, 35).map((p) => ({
              name: p.strPlayer || 'Joueur',
              photo: p.strThumb || '',
              position: p.strPosition || '',
              number: p.strNumber || '',
              nationality: p.strNationality || '',
            }));
          }
        }
      }
    }
  } catch { /* ignore */ }

  await setCache(cacheId, profile, 12 * 3600 * 1000);
  return profile;
}
