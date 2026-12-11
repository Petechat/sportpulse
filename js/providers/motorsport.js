import { state } from '../core/state.js';

export const WEC_2026_DATA = {
  hypercarDrivers: [
    { pos: 1, car: '#51', crew: 'Pier Guidi / Calado / Giovinazzi', team: 'Ferrari AF Corse', chassis: 'Ferrari 499P', pts: 148, color: '#DC2626' },
    { pos: 2, car: '#6',  crew: 'Estre / Lotterer / Vanthoor',      team: 'Porsche Penske Motorsport', chassis: 'Porsche 963', pts: 142, color: '#EAB308' },
    { pos: 3, car: '#7',  crew: 'Conway / Kobayashi / de Vries',    team: 'Toyota Gazoo Racing', chassis: 'Toyota GR010', pts: 131, color: '#EF4444' },
    { pos: 4, car: '#50', crew: 'Fuoco / Molina / Nielsen',         team: 'Ferrari AF Corse', chassis: 'Ferrari 499P', pts: 124, color: '#DC2626' },
    { pos: 5, car: '#20', crew: 'Rast / Frijns / van der Linde',    team: 'BMW M Team WRT', chassis: 'BMW M Hybrid V8', pts: 98, color: '#2563EB' },
    { pos: 6, car: '#35', crew: 'Chatin / Habsbourg / Milesi',      team: 'Alpine Endurance Team', chassis: 'Alpine A424', pts: 86, color: '#3B82F6' },
    { pos: 7, car: '#93', crew: 'Vergne / Jensen / Di Resta',       team: 'Peugeot TotalEnergies', chassis: 'Peugeot 9X8', pts: 74, color: '#10B981' },
    { pos: 8, car: '#12', crew: 'Stevens / Nato / Lynn',            team: 'Cadillac Hertz Team JOTA', chassis: 'Cadillac V-Series.R', pts: 70, color: '#F59E0B' },
  ],
  lmgt3Drivers: [
    { pos: 1, car: '#92', crew: 'Malykhin / Sturm / Bachler',   team: 'Manthey PureRxcing', chassis: 'Porsche 911 GT3 R', pts: 139, color: '#EAB308' },
    { pos: 2, car: '#31', crew: 'Leung / Gelael / Farfus',      team: 'Team WRT', chassis: 'BMW M4 GT3', pts: 122, color: '#2563EB' },
    { pos: 3, car: '#27', crew: 'James / Mancinelli / Riberas', team: 'Heart of Racing Team', chassis: 'Aston Martin Vantage', pts: 109, color: '#10B981' },
    { pos: 4, car: '#55', crew: 'Heriau / Mann / Rovera',       team: 'Vista AF Corse', chassis: 'Ferrari 296 GT3', pts: 101, color: '#DC2626' },
    { pos: 5, car: '#46', crew: 'Al Harthy / Rossi / Martin',   team: 'Team WRT', chassis: 'BMW M4 GT3', pts: 94, color: '#38BDF8' },
  ],
  calendar: [
    { rd: 1, name: '1812 km du Qatar',       circuit: 'Lusail International Circuit', date: '28 Fév 2026', flag: 'QA' },
    { rd: 2, name: '6 Heures d\'Imola',      circuit: 'Autodromo Enzo e Dino Ferrari', date: '19 Avr 2026', flag: 'IT' },
    { rd: 3, name: '6 Heures de Spa',        circuit: 'Spa-Francorchamps', date: '09 Mai 2026', flag: 'BE' },
    { rd: 4, name: '24 Heures du Mans',      circuit: 'Circuit de la Sarthe (Points x2)', date: '13-14 Juin 2026', flag: 'FR', highlight: true },
    { rd: 5, name: '6 Heures de São Paulo',  circuit: 'Interlagos', date: '12 Juil 2026', flag: 'BR' },
    { rd: 6, name: 'Lone Star Le Mans',      circuit: 'Circuit of the Americas', date: '06 Sep 2026', flag: 'US' },
    { rd: 7, name: '6 Heures de Fuji',       circuit: 'Fuji Speedway', date: '27 Sep 2026', flag: 'JP' },
    { rd: 8, name: '8 Heures de Bahreïn',    circuit: 'Bahrain International Circuit', date: '07 Nov 2026', flag: 'BH' },
  ],
};

export const GTWC_2026_DATA = {
  standings: [
    { cls: 'Pro',    pos: 1, car: '#32',  crew: 'Vanthoor / Weerts / van der Linde', team: 'Team WRT (BMW M4 GT3)', pts: 112, color: '#2563EB' },
    { cls: 'Pro',    pos: 2, car: '#51',  crew: 'Rovera / Pier Guidi / Rigon',       team: 'AF Corse (Ferrari 296 GT3)', pts: 104, color: '#DC2626' },
    { cls: 'Pro',    pos: 3, car: '#48',  crew: 'Engel / Auer / Morad',              team: 'Winward Racing (Mercedes-AMG)', pts: 98, color: '#14B8A6' },
    { cls: 'Pro',    pos: 4, car: '#007', crew: 'Drudi / Sorensen / Thiim',          team: 'Comtoyou Racing (Aston Martin)', pts: 89, color: '#10B981' },
    { cls: 'Gold',   pos: 1, car: '#777', crew: 'Al Zubair / Baumann / Grenier',     team: 'AlManar Racing by Getspeed', pts: 95, color: '#EAB308' },
    { cls: 'Gold',   pos: 2, car: '#25',  crew: 'Evrard / Magnus / Pla',             team: 'Saintéloc Racing (Audi R8)', pts: 84, color: '#F97316' },
    { cls: 'Silver', pos: 1, car: '#30',  crew: 'De Wilde / Williams / Cordeel',     team: 'Team WRT (BMW M4 GT3)', pts: 91, color: '#94A3B8' },
    { cls: 'Bronze', pos: 1, car: '#93',  crew: 'Froggatt / Hui / Cheever',          team: 'Sky Tempesta Racing (Ferrari)', pts: 88, color: '#B45309' },
  ],
  calendar: [
    { type: 'Endurance', name: 'Paul Ricard 1000 km',    date: '11-12 Avr 2026', flag: 'FR' },
    { type: 'Sprint',    name: 'Brands Hatch Sprint',    date: '02-03 Mai 2026', flag: 'GB' },
    { type: 'Sprint',    name: 'Zandvoort Sprint',       date: '16-17 Mai 2026', flag: 'NL' },
    { type: 'Endurance', name: 'Monza 3 Heures',         date: '30-31 Mai 2026', flag: 'IT' },
    { type: 'Endurance', name: '24 Heures de Spa (SRO)', date: '27-28 Juin 2026', flag: 'BE', highlight: true },
    { type: 'Sprint',    name: 'Misano Sprint',          date: '18-19 Juil 2026', flag: 'IT' },
    { type: 'Sprint',    name: 'Magny-Cours Sprint',     date: '01-02 Août 2026', flag: 'FR' },
    { type: 'Endurance', name: 'Nürburgring 3 Heures',   date: '29-30 Août 2026', flag: 'DE' },
    { type: 'Endurance', name: 'Barcelone Finale',       date: '03-04 Oct 2026', flag: 'ES' },
  ],
};

export const EXTRA_MOTORSPORT_CALENDARS = {
  motogp: [
    { rd: 1,  name: 'GP de Thaïlande',        circuit: 'Buriram',         date: '01 Mar 2026', flag: 'TH' },
    { rd: 5,  name: 'GP d\'Espagne',          circuit: 'Jerez',           date: '26 Avr 2026', flag: 'ES' },
    { rd: 6,  name: 'GP de France',           circuit: 'Le Mans Bugatti', date: '10 Mai 2026', flag: 'FR', highlight: true },
    { rd: 8,  name: 'GP d\'Italie',           circuit: 'Mugello',         date: '31 Mai 2026', flag: 'IT' },
    { rd: 10, name: 'TT Assen',               circuit: 'Assen',           date: '28 Juin 2026', flag: 'NL' },
    { rd: 22, name: 'GP de Valence (Finale)', circuit: 'Ricardo Tormo',   date: '22 Nov 2026', flag: 'ES' },
  ],
  formulae: [
    { rd: 1,  name: 'E-Prix de São Paulo', circuit: 'Sambadrome',        date: 'Déc 2026', flag: 'BR' },
    { rd: 4,  name: 'E-Prix de Monaco',    circuit: 'Circuit de Monaco', date: 'Mai 2026', flag: 'MC', highlight: true },
    { rd: 8,  name: 'E-Prix de Berlin',    circuit: 'Tempelhof',         date: 'Mai 2026', flag: 'DE' },
    { rd: 14, name: 'E-Prix de Londres',   circuit: 'ExCeL London',      date: 'Juil 2026', flag: 'GB' },
  ],
};

export async function loadAutoHubData(force = false) {
  if (state.autoSeries === 'f1' && (force || (!state.f1Live && !state.f1Jolpica))) {
    state.isLoadingF1 = true;
    try {
      const [sessRes, drRes, consRes, schedRes] = await Promise.allSettled([
        fetch('https://api.openf1.org/v1/sessions?session_key=latest').then((r) => r.json()),
        fetch('https://api.jolpi.ca/ergast/f1/current/driverStandings.json').then((r) => r.json()),
        fetch('https://api.jolpi.ca/ergast/f1/current/constructorStandings.json').then((r) => r.json()),
        fetch('https://api.jolpi.ca/ergast/f1/current.json').then((r) => r.json()),
      ]);

      const session = (sessRes.status === 'fulfilled' && Array.isArray(sessRes.value) && sessRes.value[0]) ? sessRes.value[0] : null;
      let timing = [];
      let weather = null;
      let raceControl = [];

      if (session?.session_key) {
        const sk = session.session_key;
        const [dR, pR, stR, wR, rcR] = await Promise.allSettled([
          fetch(`https://api.openf1.org/v1/drivers?session_key=${sk}`).then((r) => r.json()),
          fetch(`https://api.openf1.org/v1/position?session_key=${sk}`).then((r) => r.json()),
          fetch(`https://api.openf1.org/v1/stints?session_key=${sk}`).then((r) => r.json()),
          fetch(`https://api.openf1.org/v1/weather?session_key=${sk}`).then((r) => r.json()),
          fetch(`https://api.openf1.org/v1/race_control?session_key=${sk}`).then((r) => r.json()),
        ]);

        const drvMap = {};
        if (dR.status === 'fulfilled' && Array.isArray(dR.value)) dR.value.forEach((d) => { drvMap[d.driver_number] = d; });
        const latestPos = {};
        if (pR.status === 'fulfilled' && Array.isArray(pR.value)) pR.value.forEach((p) => { latestPos[p.driver_number] = p; });
        const latestStint = {};
        if (stR.status === 'fulfilled' && Array.isArray(stR.value)) stR.value.forEach((s) => { latestStint[s.driver_number] = s; });

        timing = Object.values(latestPos)
          .sort((a, b) => (a.position || 99) - (b.position || 99))
          .map((p) => {
            const d = drvMap[p.driver_number] || {};
            const st = latestStint[p.driver_number] || {};
            return {
              pos: p.position,
              num: p.driver_number,
              name: d.full_name || d.broadcast_name || `Pilote #${p.driver_number}`,
              code: d.name_acronym || `#${p.driver_number}`,
              team: d.team_name || '',
              color: d.team_colour ? `#${d.team_colour}` : '#64748B',
              compound: st.compound || '-',
              tyreAge: st.tyre_age_at_start ?? '',
            };
          });

        if (wR.status === 'fulfilled' && Array.isArray(wR.value) && wR.value.length) weather = wR.value[wR.value.length - 1];
        if (rcR.status === 'fulfilled' && Array.isArray(rcR.value)) raceControl = rcR.value.slice(-8).reverse();
      }

      state.f1Live = { session, timing, weather, raceControl };
      state.f1Jolpica = {
        drivers: drRes.status === 'fulfilled' ? (drRes.value?.MRData?.StandingsTable?.StandingsLists?.[0]?.DriverStandings || []) : [],
        constructors: consRes.status === 'fulfilled' ? (consRes.value?.MRData?.StandingsTable?.StandingsLists?.[0]?.ConstructorStandings || []) : [],
        races: schedRes.status === 'fulfilled' ? (schedRes.value?.MRData?.RaceTable?.Races || []) : [],
      };
    } catch {}
    state.isLoadingF1 = false;
  }

  if (state.autoSeries === 'wec' && state.apiConfig.openwecKey && (force || !state.wecLiveData)) {
    try {
      const headers = new Headers();
      headers.set('x-api-key', state.apiConfig.openwecKey);
      const r = await fetch('https://api.openwec.com/v1/sessions/latest', { headers });
      if (r.ok) state.wecLiveData = await r.json();
    } catch {}
  }

  if (state.autoSeries === 'nascar' && (force || !state.nascarLive)) {
    try {
      const r = await fetch('https://site.api.espn.com/apis/site/v2/sports/racing/nascar-premier/scoreboard');
      if (r.ok) state.nascarLive = await r.json();
    } catch {}
  }
}
