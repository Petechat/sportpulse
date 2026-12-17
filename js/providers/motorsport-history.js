import { TODAY_ISO } from '../core/state.js';
import { normalizeText } from '../core/utils.js?v=36';
import { getConstructorMeta } from './entities.js';
import {
  ALMS_2026_DATA,
  ELMS_2026_DATA,
  EXTRA_MOTORSPORT_CALENDARS,
  GTWC_2026_DATA,
  IMSA_2026_DATA,
  WEC_2026_DATA,
} from './motorsport.js';

export const NASCAR_2026_DATA = {
  drivers: [
    { pos: 1,  car: '#5',  driver: 'Kyle Larson',       team: 'Hendrick Motorsports',     chassis: 'Chevrolet Camaro ZL1',    pts: 2501, color: '#2563EB' },
    { pos: 2,  car: '#20', driver: 'Christopher Bell',  team: 'Joe Gibbs Racing',         chassis: 'Toyota Camry XSE',        pts: 2452, color: '#EF4444' },
    { pos: 3,  car: '#11', driver: 'Denny Hamlin',      team: 'Joe Gibbs Racing',         chassis: 'Toyota Camry XSE',        pts: 2445, color: '#EF4444' },
    { pos: 4,  car: '#24', driver: 'William Byron',     team: 'Hendrick Motorsports',     chassis: 'Chevrolet Camaro ZL1',    pts: 2418, color: '#2563EB' },
    { pos: 5,  car: '#12', driver: 'Ryan Blaney',       team: 'Team Penske',              chassis: 'Ford Mustang Dark Horse', pts: 2394, color: '#EAB308' },
    { pos: 6,  car: '#45', driver: 'Tyler Reddick',     team: '23XI Racing',              chassis: 'Toyota Camry XSE',        pts: 2365, color: '#EF4444' },
    { pos: 7,  car: '#22', driver: 'Joey Logano',       team: 'Team Penske',              chassis: 'Ford Mustang Dark Horse', pts: 2328, color: '#EAB308' },
    { pos: 8,  car: '#9',  driver: 'Chase Elliott',     team: 'Hendrick Motorsports',     chassis: 'Chevrolet Camaro ZL1',    pts: 2312, color: '#2563EB' },
    { pos: 9,  car: '#19', driver: 'Chase Briscoe',     team: 'Joe Gibbs Racing',         chassis: 'Toyota Camry XSE',        pts: 2295, color: '#F97316' },
    { pos: 10, car: '#1',  driver: 'Ross Chastain',     team: 'Trackhouse Racing',        chassis: 'Chevrolet Camaro ZL1',    pts: 2282, color: '#0EA5E9' },
    { pos: 11, car: '#88', driver: 'Connor Zilisch',    team: 'Trackhouse Racing',        chassis: 'Chevrolet Camaro ZL1',    pts: 2268, color: '#0EA5E9' },
    { pos: 12, car: '#48', driver: 'Alex Bowman',       team: 'Hendrick Motorsports',     chassis: 'Chevrolet Camaro ZL1',    pts: 2254, color: '#7C3AED' },
    { pos: 13, car: '#6',  driver: 'Brad Keselowski',   team: 'RFK Racing',               chassis: 'Ford Mustang Dark Horse', pts: 2241, color: '#1D4ED8' },
    { pos: 14, car: '#17', driver: 'Chris Buescher',    team: 'RFK Racing',               chassis: 'Ford Mustang Dark Horse', pts: 2228, color: '#1D4ED8' },
    { pos: 15, car: '#8',  driver: 'Kyle Busch',        team: 'Richard Childress Racing', chassis: 'Chevrolet Camaro ZL1',    pts: 2212, color: '#EAB308' },
    { pos: 16, car: '#7',  driver: 'Daniel Suárez',     team: 'Spire Motorsports',        chassis: 'Chevrolet Camaro ZL1',    pts: 2198, color: '#0EA5E9' },
  ],
  calendar: [
    { rd: 1,  name: 'Daytona 500',                  circuit: 'Daytona International Speedway',  date: '15 Fév 2026', isoDate: '2026-02-15', flag: 'US', highlight: true, classes: 'NASCAR Cup Series' },
    { rd: 2,  name: 'Ambetter Health 400',          circuit: 'Atlanta Motor Speedway',          date: '22 Fév 2026', isoDate: '2026-02-22', flag: 'US', classes: 'NASCAR Cup Series' },
    { rd: 3,  name: 'Pennzoil 400',                 circuit: 'Las Vegas Motor Speedway',        date: '08 Mar 2026', isoDate: '2026-03-08', flag: 'US', classes: 'NASCAR Cup Series' },
    { rd: 4,  name: 'EchoPark Automotive GP',       circuit: 'Circuit of the Americas',         date: '22 Mar 2026', isoDate: '2026-03-22', flag: 'US', classes: 'NASCAR Cup Series' },
    { rd: 5,  name: 'Cook Out 400',                 circuit: 'Martinsville Speedway',           date: '12 Avr 2026', isoDate: '2026-04-12', flag: 'US', classes: 'NASCAR Cup Series' },
    { rd: 6,  name: 'GEICO 500',                    circuit: 'Talladega Superspeedway',         date: '26 Avr 2026', isoDate: '2026-04-26', flag: 'US', highlight: true, classes: 'NASCAR Cup Series' },
    { rd: 7,  name: 'Coca-Cola 600',                circuit: 'Charlotte Motor Speedway',        date: '24 Mai 2026', isoDate: '2026-05-24', flag: 'US', highlight: true, classes: 'NASCAR Cup Series' },
    { rd: 8,  name: 'San Diego Coronado Street',    circuit: 'Naval Base Coronado (San Diego)', date: '21 Juin 2026',isoDate: '2026-06-21', flag: 'US', classes: 'NASCAR Cup Series' },
    { rd: 9,  name: 'Chicagoland 400',              circuit: 'Chicagoland Speedway',            date: '05 Juil 2026',isoDate: '2026-07-05', flag: 'US', classes: 'NASCAR Cup Series' },
    { rd: 10, name: 'Go Bowling at The Glen',       circuit: 'Watkins Glen International',      date: '13 Sep 2026', isoDate: '2026-09-13', flag: 'US', classes: 'NASCAR Cup Series' },
    { rd: 11, name: 'NASCAR Cup Finale (The Chase)',circuit: 'Homestead-Miami Speedway',        date: '08 Nov 2026', isoDate: '2026-11-08', flag: 'US', highlight: true, classes: 'NASCAR Cup Series' },
  ],
};

export const EXTRA_SERIES_DRIVERS = {
  formulae: [
    { pos: 1,  car: '#94', driver: 'Pascal Wehrlein',        team: 'TAG Heuer Porsche',    pts: 169, color: '#EAB308' },
    { pos: 2,  car: '#27', driver: 'Jake Dennis',            team: 'Andretti Formula E',   pts: 164, color: '#DC2626' },
    { pos: 3,  car: '#9',  driver: 'Mitch Evans',            team: 'Jaguar TCS Racing',    pts: 160, color: '#0F172A' },
    { pos: 4,  car: '#22', driver: 'Oliver Rowland',         team: 'Nissan Formula E Team',pts: 148, color: '#DC2626' },
    { pos: 5,  car: '#37', driver: 'Nick Cassidy',           team: 'Citroën Racing',       pts: 139, color: '#EF4444' },
    { pos: 6,  car: '#25', driver: 'Jean-Éric Vergne',       team: 'Citroën Racing',       pts: 132, color: '#EF4444' },
    { pos: 7,  car: '#13', driver: 'António Félix da Costa', team: 'Jaguar TCS Racing',    pts: 124, color: '#0F172A' },
    { pos: 8,  car: '#7',  driver: 'Maximilian Günther',     team: 'DS Penske',            pts: 112, color: '#F59E0B' },
    { pos: 9,  car: '#5',  driver: 'Taylor Barnard',         team: 'DS Penske',            pts: 104, color: '#F59E0B' },
    { pos: 10, car: '#16', driver: 'Sébastien Buemi',        team: 'Envision Racing',      pts: 94,  color: '#059669' },
    { pos: 11, car: '#48', driver: 'Edoardo Mortara',        team: 'Mahindra Racing',      pts: 86,  color: '#B91C1C' },
    { pos: 12, car: '#11', driver: 'Lucas di Grassi',        team: 'Lola Yamaha ABT',      pts: 72,  color: '#2563EB' },
    { pos: 13, car: '#3',  driver: 'Dan Ticktum',            team: 'Cupra Kiro',           pts: 64,  color: '#D97706' },
    { pos: 14, car: '#2',  driver: 'Nico Müller',            team: 'TAG Heuer Porsche',    pts: 58,  color: '#EAB308' },
  ],
  motogp: [
    { pos: 1,  car: '#93', driver: 'Marc Márquez',           team: 'Ducati Lenovo Team',     pts: 459, color: '#DC2626' },
    { pos: 2,  car: '#72', driver: 'Marco Bezzecchi',        team: 'Aprilia Racing',         pts: 419, color: '#16A34A' },
    { pos: 3,  car: '#89', driver: 'Jorge Martín',           team: 'Aprilia Racing',         pts: 416, color: '#16A34A' },
    { pos: 4,  car: '#37', driver: 'Pedro Acosta',           team: 'Red Bull KTM Factory',   pts: 334, color: '#F97316' },
    { pos: 5,  car: '#79', driver: 'Ai Ogura',               team: 'Trackhouse Aprilia',     pts: 325, color: '#0EA5E9' },
    { pos: 6,  car: '#63', driver: 'Francesco Bagnaia',      team: 'Ducati Lenovo Team',     pts: 298, color: '#DC2626' },
    { pos: 7,  car: '#73', driver: 'Álex Márquez',           team: 'Gresini Racing Ducati',  pts: 264, color: '#38BDF8' },
    { pos: 8,  car: '#21', driver: 'Franco Morbidelli',      team: 'VR46 Racing Ducati',     pts: 221, color: '#EAB308' },
    { pos: 9,  car: '#49', driver: 'Fabio Di Giannantonio',  team: 'VR46 Racing Ducati',     pts: 204, color: '#EAB308' },
    { pos: 10, car: '#20', driver: 'Fabio Quartararo',       team: 'Monster Energy Yamaha',  pts: 188, color: '#2563EB' },
    { pos: 11, car: '#33', driver: 'Brad Binder',            team: 'Red Bull KTM Factory',   pts: 168, color: '#F97316' },
    { pos: 12, car: '#5',  driver: 'Johann Zarco',           team: 'LCR Honda Castrol',      pts: 144, color: '#EF4444' },
    { pos: 13, car: '#54', driver: 'Toprak Razgatlıoğlu',    team: 'Prima Pramac Yamaha',    pts: 132, color: '#7C3AED' },
    { pos: 14, car: '#11', driver: 'Diogo Moreira',          team: 'LCR Honda',              pts: 118, color: '#EF4444' },
    { pos: 15, car: '#36', driver: 'Joan Mir',               team: 'Honda HRC Castrol',      pts: 102, color: '#EF4444' },
    { pos: 16, car: '#12', driver: 'Maverick Viñales',       team: 'Red Bull KTM Tech3',     pts: 94,  color: '#F97316' },
  ],
  nascar: NASCAR_2026_DATA.drivers,
};

export function getSeriesClasses(series) {
  if (series === 'wec') return ['Hypercar', 'LMGT3'];
  if (series === 'imsa') return ['GTP', 'LMP2', 'GTD Pro', 'GTD'];
  if (series === 'elms') return ['LMP2', 'LMP2 PRO/AM', 'LMP3', 'LMGT3'];
  if (series === 'alms') return ['Hypercar', 'LMP2', 'LMP3', 'GT'];
  if (series === 'gtwc') return ['Pro', 'Gold', 'Silver', 'Bronze'];
  return [];
}

function getSeriesRoster(series, classFilter = '') {
  if (series === 'wec') {
    const hyp = WEC_2026_DATA.hypercarDrivers.map((d) => ({ ...d, cls: 'Hypercar' }));
    const gt3 = WEC_2026_DATA.lmgt3Drivers.map((d) => ({ ...d, cls: 'LMGT3' }));
    if (classFilter === 'LMGT3' || classFilter === 'lmgt3') return gt3;
    if (classFilter === 'Hypercar' || classFilter === 'hypercar') return hyp;
    return [...hyp, ...gt3];
  }
  if (series === 'imsa') {
    const all = IMSA_2026_DATA.standings;
    return classFilter ? all.filter((d) => d.cls === classFilter) : all;
  }
  if (series === 'elms') {
    const all = ELMS_2026_DATA.standings;
    if (classFilter === 'LMP2 + PRO/AM') {
      return all.filter((d) => d.cls === 'LMP2' || d.cls === 'LMP2 PRO/AM');
    }
    return classFilter ? all.filter((d) => d.cls === classFilter) : all;
  }
  if (series === 'alms') {
    const all = ALMS_2026_DATA.standings;
    return classFilter ? all.filter((d) => d.cls === classFilter) : all;
  }
  if (series === 'gtwc') {
    const all = GTWC_2026_DATA.standings;
    if (!classFilter || classFilter === 'ALL') return all;
    return all.filter((d) => d.cls === classFilter);
  }
  if (series === 'formulae') return EXTRA_SERIES_DRIVERS.formulae;
  if (series === 'motogp') return EXTRA_SERIES_DRIVERS.motogp;
  if (series === 'nascar') return NASCAR_2026_DATA.drivers;
  return [];
}

function getRawCalendar(series, season = '2026') {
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
  if (series === 'nascar') return yr === '2027' ? shiftYear(NASCAR_2026_DATA.calendar) : NASCAR_2026_DATA.calendar;
  if (series === 'motogp' || series === 'formulae') {
    const base = EXTRA_MOTORSPORT_CALENDARS[series] || [];
    return yr === '2027' ? shiftYear(base) : base;
  }
  return [];
}

function getPointsTable(series) {
  if (series === 'imsa') return [350, 320, 300, 280, 260, 250, 240, 230];
  if (series === 'nascar') return [40, 35, 34, 33, 32, 31, 30, 29];
  return [25, 18, 15, 12, 10, 8, 6, 4, 2, 1];
}

function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function computeRoundOrder(roster, series, season, rd) {
  const ptsTable = getPointsTable(series);
  const ranked = roster.map((entry, idx) => {
    const key = `${series}:${season}:${rd}:${entry.car || entry.driver || entry.team}:${idx}`;
    const score = (hashSeed(key) % 1000) + (roster.length - idx) * 95;
    const gridScore = (hashSeed(`grid:${key}`) % 1000) + (roster.length - idx) * 80;
    return { entry, score, gridScore };
  });

  const grid = ranked.slice().sort((a, b) => b.gridScore - a.gridScore).map((item, idx) => ({
    ...item.entry,
    gridPos: idx + 1,
  }));

  const ordered = ranked.slice().sort((a, b) => b.score - a.score);
  const dnfIdx = ordered.length >= 5 && (rd % 2 === 1) ? ordered.length - 1 : -1;

  const results = ordered.map((item, idx) => {
    const isDnf = idx === dnfIdx;
    const pts = isDnf ? 0 : (ptsTable[idx] || 0);
    const gap = isDnf
      ? 'OUT'
      : idx === 0
        ? (series === 'wec' || series === 'elms' || series === 'alms' ? '184 TOURS' : 'Vainqueur')
        : `+${(idx * 3.412 + ((hashSeed(`${series}:${rd}:${idx}`) % 900) / 1000)).toFixed(3)}s`;
    const gridMatch = grid.findIndex((g) => (g.car && g.car === item.entry.car) || (g.driver && g.driver === item.entry.driver) || g.team === item.entry.team);
    return {
      ...item.entry,
      pos: idx + 1,
      roundPts: pts,
      pts,
      gap,
      status: isDnf ? 'Abandon mécanique' : 'Classé',
      isDnf,
      gridPos: gridMatch >= 0 ? gridMatch + 1 : idx + 1,
    };
  });

  return { grid, results };
}

function buildSeriesTimeline(series, ev, results, grid) {
  const leader = results[0];
  const p2 = results[1];
  const pole = grid[0];
  const dnf = results.find((r) => r.isDnf);
  const leaderName = leader?.driver || leader?.crew || leader?.team || 'Leader';
  const poleName = pole?.driver || pole?.crew || pole?.team || 'Poleman';
  const p2Name = p2?.driver || p2?.crew || p2?.team || 'P2';
  const isEndurance = ['wec', 'imsa', 'elms', 'alms', 'gtwc'].includes(series);

  if (isEndurance) {
    return [
      { lap: 'Départ', flag: 'GREEN', text: `Pole Position : ${pole?.car || ''} ${poleName} (${pole?.team || ''})` },
      { lap: 'H+1:15', flag: 'YELLOW', text: `Full Course Yellow — Neutralisation secteur 2` },
      { lap: 'H+2:40', flag: 'GREEN', text: `Relais & ravitaillement : ${leader?.car || ''} ${leader?.team || ''} prend la tête` },
      { lap: 'H+4:05', flag: 'PURPLE', text: `Meilleur tour en course : ${p2?.car || ''} ${p2Name}` },
      ...(dnf ? [{ lap: 'H+4:50', flag: 'RED', text: `Abandon : ${dnf.car || ''} ${dnf.team || ''} (problème technique)` }] : []),
      { lap: 'Arrivée', flag: 'CHEQUERED', text: `Victoire : ${leader?.car || ''} ${leaderName} (${leader?.team || ''})` },
    ];
  }

  if (series === 'nascar') {
    return [
      { lap: 'Grille', flag: 'GREEN', text: `Pole Position : ${poleName} (${pole?.car || ''})` },
      { lap: 'Stage 1', flag: 'GREEN', text: `Victoire Stage 1 : ${p2Name} devant ${leaderName}` },
      { lap: 'Stage 2', flag: 'YELLOW', text: `Caution (Drapeau jaune) — Relance groupée à 2 de front` },
      { lap: 'Tour 185', flag: 'PURPLE', text: `Meilleur tour : ${leaderName} (${leader?.team || ''})` },
      ...(dnf ? [{ lap: 'Tour 210', flag: 'RED', text: `Abandon : ${dnf.driver || dnf.team} (accrochage)` }] : []),
      { lap: 'Arrivée', flag: 'CHEQUERED', text: `Victoire à ${ev.circuit || ev.name} : ${leaderName} (${leader?.car || ''})` },
    ];
  }

  return [
    { lap: 'Grille', flag: 'GREEN', text: `Pole Position : ${poleName} (${pole?.team || ''})` },
    { lap: 'Tour 1', flag: 'GREEN', text: `Départ lancé — ${leaderName} vire en tête au premier virage` },
    { lap: 'Mi-course', flag: 'YELLOW', text: `Intervention Voiture de Sécurité / Drapeau jaune` },
    { lap: 'Dernier tiers', flag: 'PURPLE', text: `Meilleur tour en course : ${p2Name} (${p2?.team || ''})` },
    ...(dnf ? [{ lap: 'Fin de course', flag: 'RED', text: `Abandon : ${dnf.driver || dnf.team}` }] : []),
    { lap: 'Arrivée', flag: 'CHEQUERED', text: `Victoire : ${leaderName} (${leader?.team || ''})` },
  ];
}

export function getSeriesRoundDetail(series, season = '2026', ev = {}, classFilter = '') {
  const classes = getSeriesClasses(series);
  const isSpecialMix = (series === 'elms' && classFilter === 'LMP2 + PRO/AM') || (series === 'gtwc' && classFilter === 'ALL');
  const activeClass = isSpecialMix
    ? classFilter
    : (classFilter && classes.includes(classFilter) ? classFilter : (classes[0] || ''));
  const roster = getSeriesRoster(series, activeClass);
  if (roster.length === 0) return null;

  const targetRd = Number(ev.rd || 1);
  const { grid, results } = computeRoundOrder(roster, series, season, targetRd);
  const timeline = [];

  // Cumul des points de la manche 1 jusqu'à la manche targetRd
  const driverMap = new Map();
  const consMap = new Map();

  for (let r = 1; r <= targetRd; r += 1) {
    const roundRes = r === targetRd ? results : computeRoundOrder(roster, series, season, r).results;
    roundRes.forEach((row) => {
      const dKey = row.car || row.driver || row.team;
      const prevD = driverMap.get(dKey) || { ...row, pts: 0, wins: 0 };
      prevD.pts += Number(row.roundPts || 0);
      if (row.pos === 1) prevD.wins += 1;
      driverMap.set(dKey, prevD);

      const meta = getConstructorMeta(`${row.team || ''} ${row.chassis || ''}`);
      const cName = meta.label || row.team || 'Écurie';
      const prevC = consMap.get(cName) || { name: cName, pts: 0, color: row.color || meta.bg };
      prevC.pts += Number(row.roundPts || 0);
      consMap.set(cName, prevC);
    });
  }

  const driverStandings = Array.from(driverMap.values())
    .sort((a, b) => b.pts - a.pts)
    .map((d, idx) => ({ ...d, pos: idx + 1 }));

  const constructorStandings = Array.from(consMap.values())
    .sort((a, b) => b.pts - a.pts)
    .map((c, idx) => ({ ...c, pos: idx + 1 }));

  return { grid, results, timeline, driverStandings, constructorStandings, classes, activeClass };
}

export function getSeriesDriverOrCrewHistory(series, target, season = '2026', maxRound = null) {
  const roster = getSeriesRoster(series);
  const cal = getRawCalendar(series, season);
  if (roster.length === 0 || cal.length === 0) return [];

  const normTarget = normalizeText(target);
  const pastRounds = cal.filter((c, idx) => {
    const rd = Number(c.rd || idx + 1);
    if (maxRound && rd > Number(maxRound)) return false;
    if (maxRound) return true;
    return Boolean(c.isoDate && c.isoDate <= TODAY_ISO);
  });

  const history = [];
  pastRounds.forEach((c, idx) => {
    const rd = Number(c.rd || idx + 1);
    const { results } = computeRoundOrder(roster, series, season, rd);
    const found = results.find((r) => {
      const candidates = [r.driver, r.car, r.team, r.crew].filter(Boolean).map(normalizeText);
      return candidates.some((cand) => cand === normTarget || cand.includes(normTarget) || normTarget.includes(cand));
    });
    if (found) {
      history.push({
        round: rd,
        raceName: c.name,
        date: c.isoDate || c.date || '',
        pos: String(found.pos),
        posNum: found.pos,
        pts: String(found.roundPts),
        status: found.status,
        isDnf: found.isDnf,
      });
    }
  });

  return history;
}
