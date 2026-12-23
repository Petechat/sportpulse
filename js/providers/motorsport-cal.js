import { getCache, setCache } from '../core/cache.js';
import { state, TODAY_ISO } from '../core/state.js';
import { formatTimeLocal, normalizeText, translateLabelFr } from '../core/utils.js?v=40';
import { NASCAR_2026_DATA } from './motorsport-history.js';
import {
  ALMS_2026_DATA,
  ELMS_2026_DATA,
  EXTRA_MOTORSPORT_CALENDARS,
  GTWC_2026_DATA,
  IMSA_2026_DATA,
  WEC_2026_DATA,
} from './motorsport.js';

export function getSeriesCalendar(series, season = '2026') {
  const yr = String(season || '2026');
  const shiftYear = (arr) => arr.map((c) => ({
    ...c,
    date: c.date.replace('2026', '2027'),
    isoDate: c.isoDate.replace('2026-', '2027-'),
  }));

  if (['wec', 'imsa', 'elms', 'alms'].includes(series)) {
    const baseCal = series === 'wec'
      ? (yr === '2027' ? WEC_2026_DATA.calendar2027 : WEC_2026_DATA.calendar)
      : series === 'imsa'
        ? (yr === '2027' ? shiftYear(IMSA_2026_DATA.calendar) : IMSA_2026_DATA.calendar)
        : series === 'elms'
          ? (yr === '2027' ? shiftYear(ELMS_2026_DATA.calendar) : ELMS_2026_DATA.calendar)
          : (yr === '2027' ? shiftYear(ALMS_2026_DATA.calendar) : ALMS_2026_DATA.calendar);
    const owec = state.openwecSeriesData?.[`${series}:${yr}`];
    if (owec?.ok && Array.isArray(owec.events) && owec.events.length > 0) {
      return baseCal.map((c, idx) => {
        const cNorm = normalizeText(c.name || '');
        const match = owec.events.find((e) =>
          Number(e.rd) === Number(c.rd || idx + 1) ||
          (cNorm && normalizeText(e.name).includes(cNorm.slice(0, 7)))
        );
        return match ? { ...c, openwecEventId: match.openwecEventId, isoDate: match.isoDate || c.isoDate } : c;
      });
    }
    return baseCal;
  }
  if (series === 'gtwc') return yr === '2027' ? shiftYear(GTWC_2026_DATA.calendar) : GTWC_2026_DATA.calendar;
  if (series === 'nascar') return yr === '2027' ? shiftYear(NASCAR_2026_DATA.calendar) : NASCAR_2026_DATA.calendar;
  const stSlug = ST_SLUGS[series];
  const stCached = stSlug ? state.sportstimesCache[`st:${stSlug}:${yr}`] : null;
  if (series === 'f1' && stCached && stCached.length > 0) {
    const jolRaces = (state.f1Jolpica?.season === yr ? state.f1Jolpica?.races : []) || [];
    return stCached.map((st) => {
      const jm = jolRaces.find((j) => Number(j.round) === Number(st.rd) || normalizeText(j.raceName).includes(normalizeText(st.name).slice(0, 6)));
      return { ...st, circuit: jm?.Circuit?.circuitName || st.circuit, flag: jm?.Circuit?.Location?.country || st.flag };
    });
  }
  if (series === 'f1') {
    return (state.f1Jolpica?.races || []).map((r) => ({
      rd: Number(r.round), name: r.raceName, circuit: r.Circuit?.circuitName || '', date: r.date || '', isoDate: r.date || '',
      flag: r.Circuit?.Location?.country || '', classes: 'Formule 1',
      sessions: r.time ? [{ key: 'gp', label: 'Course', iso: `${r.date}T${r.time}`, timeLocal: formatTimeLocal(`${r.date}T${r.time}`) }] : [],
    }));
  }
  if (series === 'motogp' || series === 'formulae') {
    if (stCached && stCached.length > 0) return stCached;
    const base = EXTRA_MOTORSPORT_CALENDARS[series] || [];
    return yr === '2027' ? shiftYear(base) : base;
  }
  return [];
}

export function getNextMotorsportEvent(series) {
  let list = [];
  if (series === 'f1') {
    list = (state.f1Jolpica?.races || []).map((r) => ({
      name: r.raceName,
      circuit: r.Circuit?.circuitName || '',
      isoDate: r.date || '',
      date: r.date || '',
      classes: 'Formule 1',
    }));
  } else {
    list = [...getSeriesCalendar(series, '2026'), ...getSeriesCalendar(series, '2027')];
  }
  const upcoming = list
    .filter((r) => r.isoDate && r.isoDate >= TODAY_ISO)
    .sort((a, b) => a.isoDate.localeCompare(b.isoDate));
  if (upcoming.length === 0) return null;
  const next = upcoming[0];
  const diffDays = Math.max(0, Math.ceil((new Date(`${next.isoDate}T12:00:00Z`) - new Date(`${TODAY_ISO}T12:00:00Z`)) / 86400000));
  return { ...next, diffDays };
}


async function fetchCalTimeout(url, ms = 4000) {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), ms);
  try { return await fetch(url, { signal: c.signal }); }
  finally { clearTimeout(t); }
}

export async function ensureF1DriversAndSeason(force = false) {
  const yr = state.autoSeason || '2026';
  await Promise.allSettled([
    syncSportsTimesCalendar('f1', yr, force),
    syncSportsTimesCalendar('motogp', yr, force),
    syncSportsTimesCalendar('formulae', yr, force),
  ]);
  if (!state.f1DriversList || state.f1DriversList.length === 0 || force) {
    try {
      const sk = state.f1Live?.session?.session_key || 'latest';
      const dr = await fetchCalTimeout(`https://api.openf1.org/v1/drivers?session_key=${sk}`).then((r) => r.json());
      if (Array.isArray(dr) && dr.length > 0) state.f1DriversList = dr;
    } catch { /* ignore */ }
  }
  if (!state.f1Jolpica || state.f1Jolpica.season !== yr || force) {
    try {
      const [drRes, consRes, schedRes] = await Promise.allSettled([
        fetch(`https://api.jolpi.ca/ergast/f1/${yr}/driverStandings.json`).then((r) => r.json()),
        fetch(`https://api.jolpi.ca/ergast/f1/${yr}/constructorStandings.json`).then((r) => r.json()),
        fetch(`https://api.jolpi.ca/ergast/f1/${yr}.json`).then((r) => r.json()),
      ]);
      let drivers = drRes.status === 'fulfilled' ? (drRes.value?.MRData?.StandingsTable?.StandingsLists?.[0]?.DriverStandings || []) : [];
      let constructors = consRes.status === 'fulfilled' ? (consRes.value?.MRData?.StandingsTable?.StandingsLists?.[0]?.ConstructorStandings || []) : [];
      const races = schedRes.status === 'fulfilled' ? (schedRes.value?.MRData?.RaceTable?.Races || []) : [];
      if (yr !== '2026' && drivers.length === 0) {
        const fb = await fetchCalTimeout('https://api.jolpi.ca/ergast/f1/current/driverStandings.json').then((r) => r.json()).catch(() => null);
        drivers = fb?.MRData?.StandingsTable?.StandingsLists?.[0]?.DriverStandings || [];
      }
      if (yr !== '2026' && constructors.length === 0) {
        const fbC = await fetchCalTimeout('https://api.jolpi.ca/ergast/f1/current/constructorStandings.json').then((r) => r.json()).catch(() => null);
        constructors = fbC?.MRData?.StandingsTable?.StandingsLists?.[0]?.ConstructorStandings || [];
      }
      state.f1Jolpica = { season: yr, drivers, constructors, races };
    } catch { /* ignore */ }
  }
}

const ST_SLUGS = { f1: 'f1', motogp: 'motogp', formulae: 'fe', indycar: 'indycar' };
const SESS_FR = {
  fp1: 'Essais Libres 1', fp2: 'Essais Libres 2', fp3: 'Essais Libres 3',
  qualifying: 'Qualifications', sprintQualifying: 'Qualifs Sprint', sprint: 'Sprint',
  gp: 'Course', race: 'Course', warmup: 'Warm-up',
};

function parseStRaces(races = [], series) {
  return races.map((r, idx) => {
    const sObj = r.sessions || {};
    const sessions = Object.entries(sObj).filter(([, iso]) => Boolean(iso)).map(([k, iso]) => {
      const d = new Date(iso);
      return {
        key: k,
        label: SESS_FR[k] || translateLabelFr(k),
        iso,
        dayFr: !isNaN(d) ? d.toLocaleDateString('fr-FR', { weekday: 'short', day: '2-digit', month: 'short' }) : '',
        timeLocal: formatTimeLocal(iso),
      };
    }).sort((a, b) => String(a.iso).localeCompare(String(b.iso)));
    const mainIso = sObj.gp || sObj.race || sessions[sessions.length - 1]?.iso || '';
    const isoDate = mainIso ? mainIso.slice(0, 10) : '';
    return {
      rd: r.round || idx + 1,
      slug: r.slug || '',
      name: r.name || `Manche ${idx + 1}`,
      circuit: r.location || r.name || '',
      date: isoDate ? new Date(`${isoDate}T12:00:00Z`).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) : '',
      isoDate,
      flag: '',
      classes: series === 'f1' ? 'Formule 1' : series === 'motogp' ? 'MotoGP' : 'Formula E',
      sessions,
      fromSportsTimes: true,
    };
  });
}

export async function syncSportsTimesCalendar(series, season = '2026', force = false) {
  const slug = ST_SLUGS[series];
  if (!slug) return [];
  const yr = String(season || '2026');
  const ck = `st:${slug}:${yr}`;
  if (!force && state.sportstimesCache[ck]) return state.sportstimesCache[ck];
  if (!force) {
    const c = await getCache(ck);
    if (Array.isArray(c) && c.length > 0) { state.sportstimesCache[ck] = c; return c; }
  }
  try {
    const res = await fetchCalTimeout(`https://cdn.jsdelivr.net/gh/sportstimes/f1@main/_db/${slug}/${yr}.json`);
    if (res.ok) {
      const data = await res.json();
      const parsed = parseStRaces(data?.races || [], series);
      if (parsed.length > 0) {
        state.sportstimesCache[ck] = parsed;
        await setCache(ck, parsed, 6 * 3600 * 1000);
        return parsed;
      }
    }
  } catch {}
  return [];
}

export function isSeriesSessionActive(series) {
  const cal = getSeriesCalendar(series, state.autoSeason || '2026');
  const now = Date.now();
  const active = cal.some((ev) => {
    if (Array.isArray(ev.sessions) && ev.sessions.length > 0) {
      return ev.sessions.some((s) => {
        const t = new Date(s.iso).getTime();
        return !isNaN(t) && Math.abs(now - t) <= 4 * 3600 * 1000;
      });
    }
    return ev.isoDate === TODAY_ISO;
  });
  if (active) return true;
  if (series === 'f1' && state.f1Live?.session?.date_end) {
    const endTs = new Date(state.f1Live.session.date_end).getTime();
    if (!isNaN(endTs) && (now - endTs) < 4 * 3600 * 1000) return true;
  }
  return false;
}
