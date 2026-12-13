import { getCache, setCache } from '../core/cache.js';
import { state, TODAY_ISO } from '../core/state.js';

export const WINTER_FALLBACK_DATA = {
  biathlonCalendar: [
    { stage: 'Östersund', country: 'Suède', flag: 'SE', dates: 'Nov - Déc 2026', isoDate: '2026-11-29', races: 'Relais, Individuel, Sprint, Poursuite' },
    { stage: 'Hochfilzen', country: 'Autriche', flag: 'AT', dates: 'Déc 2026', isoDate: '2026-12-11', races: 'Sprint, Poursuite, Relais' },
    { stage: 'Annecy - Le Grand-Bornand', country: 'France', flag: 'FR', dates: 'Déc 2026', isoDate: '2026-12-17', races: 'Sprint, Poursuite, Mass Start', highlight: true },
    { stage: 'Oberhof', country: 'Allemagne', flag: 'DE', dates: 'Jan 2027', isoDate: '2027-01-07', races: 'Sprint, Poursuite, Relais' },
    { stage: 'Ruhpolding', country: 'Allemagne', flag: 'DE', dates: 'Jan 2027', isoDate: '2027-01-13', races: 'Individuel, Relais, Mass Start' },
    { stage: 'Antholz-Anterselva', country: 'Italie', flag: 'IT', dates: 'Jan 2027', isoDate: '2027-01-21', races: 'Sprint, Poursuite, Relais' },
    { stage: 'Oslo-Holmenkollen', country: 'Norvège', flag: 'NO', dates: 'Mar 2027', isoDate: '2027-03-18', races: 'Finales Coupe du Monde' },
  ],
  alpineCalendar: [
    { stage: 'Sölden', country: 'Autriche', flag: 'AT', dates: 'Oct 2026', isoDate: '2026-10-24', races: 'Géant (H/F)' },
    { stage: 'Levi', country: 'Finlande', flag: 'FI', dates: 'Nov 2026', isoDate: '2026-11-14', races: 'Slalom (H/F)' },
    { stage: 'Val d\'Isère', country: 'France', flag: 'FR', dates: 'Déc 2026', isoDate: '2026-12-12', races: 'Géant & Slalom', highlight: true },
    { stage: 'Courchevel / Méribel', country: 'France', flag: 'FR', dates: 'Déc 2026', isoDate: '2026-12-19', races: 'Slalom nocturne / Vitesse', highlight: true },
    { stage: 'Wengen', country: 'Suisse', flag: 'CH', dates: 'Jan 2027', isoDate: '2027-01-15', races: 'Descente du Lauberhorn, Slalom' },
    { stage: 'Kitzbühel', country: 'Autriche', flag: 'AT', dates: 'Jan 2027', isoDate: '2027-01-22', races: 'Hahnenkamm (Descente, Super-G, Slalom)' },
    { stage: 'Chamonix', country: 'France', flag: 'FR', dates: 'Fév 2027', isoDate: '2027-02-06', races: 'Slalom du Kandahar', highlight: true },
  ],
};

function getIbuBase() {
  const w = (state.apiConfig.workerUrl || '').trim().replace(/\/+$/, '');
  return w || 'https://biathlonresults.com';
}

export async function loadWinterData(force = false) {
  state.isLoadingWinter = true;
  const cacheId = 'winter:ibu:events:2627';
  if (!force) {
    const cached = await getCache(cacheId);
    if (cached) {
      state.winterData.biathlon = cached;
      state.isLoadingWinter = false;
      return;
    }
  }

  try {
    const base = getIbuBase();
    const res = await fetch(`${base}/modules/sportapi/api/Events?SeasonId=2627&Level=1`);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data) && data.length) {
        state.winterData.biathlon = data;
        await setCache(cacheId, data, 3600000);
      }
    }
  } catch {}
  state.isLoadingWinter = false;
}

export async function fetchIbuCompetitions(eventId) {
  if (!eventId) return [];
  const cacheId = `winter:ibu:comps:${eventId}`;
  const cached = await getCache(cacheId);
  if (cached) return cached;

  try {
    const base = getIbuBase();
    const res = await fetch(`${base}/modules/sportapi/api/Competitions?EventId=${encodeURIComponent(eventId)}`);
    if (!res.ok) return [];
    const data = await res.json();
    if (Array.isArray(data) && data.length) {
      await setCache(cacheId, data, 1800000);
      return data;
    }
  } catch {}
  return [];
}

export async function fetchIbuResults(raceId) {
  if (!raceId) return null;
  const cacheId = `winter:ibu:results:${raceId}`;
  const cached = await getCache(cacheId);
  if (cached) return cached;

  try {
    const base = getIbuBase();
    const res = await fetch(`${base}/modules/sportapi/api/Results?RaceId=${encodeURIComponent(raceId)}`);
    if (!res.ok) return null;
    const data = await res.json();
    if (data && Array.isArray(data.Results)) {
      await setCache(cacheId, data, 900000);
      return data;
    }
  } catch {}
  return null;
}


export async function fetchIbuCupStandings(seasonId = '2627') {
  const cacheId = `winter:ibu:cups:${seasonId}`;
  const cached = await getCache(cacheId);
  if (cached) return cached;

  try {
    const base = getIbuBase();
    const cupsRes = await fetch(`${base}/modules/sportapi/api/Cups?SeasonId=${encodeURIComponent(seasonId)}`);
    if (!cupsRes.ok) return null;
    const cups = await cupsRes.json();
    if (!Array.isArray(cups) || !cups.length) return null;

    const findTotal = (cat) => cups.find((c) =>
      c.Level === 1 &&
      c.CatId === cat &&
      (c.DisciplineId === 'TS' || String(c.Description || '').toLowerCase().includes('total score'))
    );
    const menCup = findTotal('SM');
    const womenCup = findTotal('SW');

    const loadRows = async (cup) => {
      if (!cup?.CupId) return [];
      const r = await fetch(`${base}/modules/sportapi/api/CupResults?CupId=${encodeURIComponent(cup.CupId)}`);
      if (!r.ok) return [];
      const d = await r.json();
      return Array.isArray(d?.Rows) ? d.Rows.slice(0, 25) : [];
    };

    const [men, women] = await Promise.all([loadRows(menCup), loadRows(womenCup)]);
    const out = { men, women, menTitle: menCup?.Description || 'Général Hommes', womenTitle: womenCup?.Description || 'Général Femmes' };
    if (men.length || women.length) await setCache(cacheId, out, 1800000);
    return out;
  } catch {
    return null;
  }
}

export async function fetchWinterCalendarForMonth(ym) {
  if (!state.winterData.biathlon) {
    await loadWinterData(false);
  }
  const out = [];

  const ibuList = Array.isArray(state.winterData.biathlon) ? state.winterData.biathlon : [];
  if (ibuList.length > 0) {
    ibuList.forEach((ev, idx) => {
      const dt = (ev.StartDate || '').slice(0, 10);
      if (!dt || !dt.startsWith(ym)) return;
      const status = dt < TODAY_ISO ? 'finished' : dt === TODAY_ISO ? 'live' : 'scheduled';
      out.push({
        id: `winter:ibu:${ev.EventId || idx}`,
        sportId: 'winter',
        leagueId: 1901,
        leagueName: 'Biathlon — Coupe du Monde',
        date: dt,
        dateTime: `${dt}T10:00:00Z`,
        status,
        clock: status === 'finished' ? 'Terminé' : 'Étape IBU',
        venue: [ev.ShortDescription, ev.Nat].filter(Boolean).join(' • '),
        round: ev.Description || 'Coupe du Monde',
        displayType: 'tournament',
        title: `Biathlon : ${ev.ShortDescription || ev.Description || 'Coupe du Monde'}`,
        home: { name: ev.ShortDescription || 'Biathlon', score: '' },
        away: { name: ev.Nat || '', score: '' },
      });
    });
  } else {
    WINTER_FALLBACK_DATA.biathlonCalendar.forEach((ev, idx) => {
      if (!ev.isoDate || !ev.isoDate.startsWith(ym)) return;
      const status = ev.isoDate < TODAY_ISO ? 'finished' : ev.isoDate === TODAY_ISO ? 'live' : 'scheduled';
      out.push({
        id: `winter:ibufb:${idx}`,
        sportId: 'winter',
        leagueId: 1901,
        leagueName: 'Biathlon — Coupe du Monde',
        date: ev.isoDate,
        dateTime: `${ev.isoDate}T10:00:00Z`,
        status,
        clock: status === 'finished' ? 'Terminé' : 'Étape IBU',
        venue: `${ev.stage} (${ev.country})`,
        round: ev.races,
        displayType: 'tournament',
        title: `Biathlon : ${ev.stage}`,
        home: { name: ev.stage, score: '' },
        away: { name: ev.country, score: '' },
      });
    });
  }

  WINTER_FALLBACK_DATA.alpineCalendar.forEach((ev, idx) => {
    if (!ev.isoDate || !ev.isoDate.startsWith(ym)) return;
    const status = ev.isoDate < TODAY_ISO ? 'finished' : ev.isoDate === TODAY_ISO ? 'live' : 'scheduled';
    out.push({
      id: `winter:alpine:${idx}`,
      sportId: 'winter',
      leagueId: 1902,
      leagueName: 'Ski Alpin — Coupe du Monde',
      date: ev.isoDate,
      dateTime: `${ev.isoDate}T10:30:00Z`,
      status,
      clock: status === 'finished' ? 'Terminé' : 'Étape FIS',
      venue: `${ev.stage} (${ev.country})`,
      round: ev.races,
      displayType: 'tournament',
      title: `Ski Alpin : ${ev.stage}`,
      home: { name: ev.stage, score: '' },
      away: { name: ev.country, score: '' },
    });
  });

  return out;
}

export async function fetchWinterEventsByDate(dateIso) {
  if (!dateIso) return [];
  const all = await fetchWinterCalendarForMonth(dateIso.slice(0, 7));
  const targetMs = new Date(`${dateIso}T12:00:00Z`).getTime();
  return all.filter((ev) => {
    if (!ev.date) return false;
    if (ev.date === dateIso) return true;
    const evMs = new Date(`${ev.date}T12:00:00Z`).getTime();
    const diffDays = (targetMs - evMs) / 86400000;
    return diffDays >= 0 && diffDays <= 2;
  }).map((ev) => ({
    ...ev,
    date: dateIso,
    status: dateIso === TODAY_ISO ? 'live' : ev.status,
    clock: dateIso === TODAY_ISO ? 'En cours (Étape)' : ev.clock,
  }));
}
