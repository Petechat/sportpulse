import { state, TODAY_ISO } from '../core/state.js';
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

  if (series === 'wec') return yr === '2027' ? WEC_2026_DATA.calendar2027 : WEC_2026_DATA.calendar;
  if (series === 'imsa') return yr === '2027' ? shiftYear(IMSA_2026_DATA.calendar) : IMSA_2026_DATA.calendar;
  if (series === 'elms') return yr === '2027' ? shiftYear(ELMS_2026_DATA.calendar) : ELMS_2026_DATA.calendar;
  if (series === 'alms') return yr === '2027' ? shiftYear(ALMS_2026_DATA.calendar) : ALMS_2026_DATA.calendar;
  if (series === 'gtwc') return yr === '2027' ? shiftYear(GTWC_2026_DATA.calendar) : GTWC_2026_DATA.calendar;
  if (series === 'motogp' || series === 'formulae') {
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

export async function ensureF1DriversAndSeason(force = false) {
  const yr = state.autoSeason || '2026';
  if (!state.f1DriversList || state.f1DriversList.length === 0 || force) {
    try {
      const sk = state.f1Live?.session?.session_key || 'latest';
      const dr = await fetch(`https://api.openf1.org/v1/drivers?session_key=${sk}`).then((r) => r.json());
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
        const fb = await fetch('https://api.jolpi.ca/ergast/f1/current/driverStandings.json').then((r) => r.json()).catch(() => null);
        drivers = fb?.MRData?.StandingsTable?.StandingsLists?.[0]?.DriverStandings || [];
      }
      if (yr !== '2026' && constructors.length === 0) {
        const fbC = await fetch('https://api.jolpi.ca/ergast/f1/current/constructorStandings.json').then((r) => r.json()).catch(() => null);
        constructors = fbC?.MRData?.StandingsTable?.StandingsLists?.[0]?.ConstructorStandings || [];
      }
      state.f1Jolpica = { season: yr, drivers, constructors, races };
    } catch { /* ignore */ }
  }
}
