import { getCache, setCache } from '../core/cache.js';
import { state } from '../core/state.js';
import { normalizeText, translateLabelFr } from '../core/utils.js';

export async function fetchF1RoundDetail(season, round) {
  const key = `${season}:${round}`;
  if (state.f1RoundDetailCache[key]) return state.f1RoundDetailCache[key];

  const cached = await getCache(`f1:rd:${key}`);
  if (cached) {
    state.f1RoundDetailCache[key] = cached;
    return cached;
  }

  const [resJson, drJson, consJson] = await Promise.allSettled([
    fetch(`https://api.jolpi.ca/ergast/f1/${season}/${round}/results.json`).then((r) => r.json()),
    fetch(`https://api.jolpi.ca/ergast/f1/${season}/${round}/driverStandings.json`).then((r) => r.json()),
    fetch(`https://api.jolpi.ca/ergast/f1/${season}/${round}/constructorStandings.json`).then((r) => r.json()),
  ]);

  const race = resJson.status === 'fulfilled' ? (resJson.value?.MRData?.RaceTable?.Races?.[0] || null) : null;
  const results = race?.Results || [];
  const driverStandings = drJson.status === 'fulfilled' ? (drJson.value?.MRData?.StandingsTable?.StandingsLists?.[0]?.DriverStandings || []) : [];
  const constructorStandings = consJson.status === 'fulfilled' ? (consJson.value?.MRData?.StandingsTable?.StandingsLists?.[0]?.ConstructorStandings || []) : [];
  const grid = results.filter((r) => Number(r.grid) > 0).slice().sort((a, b) => Number(a.grid) - Number(b.grid));

  const timeline = [];
  if (results.length > 0) {
    const pole = grid[0];
    const winner = results[0];
    const fl = results.find((r) => r.FastestLap?.rank === '1');
    const dnfs = results.filter((r) => !String(r.status || '').includes('Finished') && !String(r.status || '').includes('Lap'));
    if (pole) timeline.push({ lap: 'Grille', flag: 'GREEN', text: `Pole Position : ${pole.Driver?.givenName} ${pole.Driver?.familyName} (${pole.Constructor?.name})` });
    if (fl) timeline.push({ lap: `Tour ${fl.FastestLap?.lap || '-'}`, flag: 'PURPLE', text: `Meilleur tour : ${fl.Driver?.familyName} (${fl.FastestLap?.Time?.time || ''})` });
    dnfs.slice(0, 4).forEach((d) => timeline.push({ lap: `Tour ${d.laps || '-'}`, flag: 'YELLOW', text: `Abandon : ${d.Driver?.familyName} (${translateLabelFr(d.status)})` }));
    if (winner) timeline.push({ lap: 'Arrivée', flag: 'CHEQUERED', text: `Victoire : ${winner.Driver?.givenName} ${winner.Driver?.familyName} (${winner.Constructor?.name})` });
  }

  const out = { race, results, grid, driverStandings, constructorStandings, timeline };
  if (results.length > 0) {
    state.f1RoundDetailCache[key] = out;
    await setCache(`f1:rd:${key}`, out, 12 * 3600 * 1000);
  }
  return out;
}

export async function fetchF1DriverSeasonHistory(driverName, season = '2026', maxRound = null) {
  const yr = String(season || '2026');
  const ck = `f1:all_res:${yr}`;
  let races = await getCache(ck);
  if (!races) {
    try {
      const res = await fetch(`https://api.jolpi.ca/ergast/f1/${yr}/results.json?limit=600`).then((r) => r.json());
      races = res?.MRData?.RaceTable?.Races || [];
      if (races.length > 0) await setCache(ck, races, 3 * 3600 * 1000);
    } catch { races = []; }
  }
  const normTarget = normalizeText(driverName);
  const history = [];
  (races || []).forEach((r) => {
    const rdNum = Number(r.round);
    if (maxRound && rdNum > Number(maxRound)) return;
    const found = (r.Results || []).find((res) => {
      const full = normalizeText(`${res.Driver?.givenName || ''} ${res.Driver?.familyName || ''}`);
      const last = normalizeText(res.Driver?.familyName || '');
      return full === normTarget || (last && normTarget.includes(last));
    });
    if (found) {
      const st = String(found.status || 'Finished');
      history.push({
        round: rdNum, raceName: r.raceName, date: r.date,
        pos: found.positionText || found.position, posNum: Number(found.position),
        pts: found.points || '0', status: st,
        isDnf: !st.includes('Finished') && !st.includes('Lap'),
      });
    }
  });
  return history;
}
