import { getCache, setCache } from '../core/cache.js';
import { state, TODAY_ISO } from '../core/state.js';

export const WEC_2026_DATA = {
  hypercarDrivers: [
    { pos: 1,  car: '#8',   crew: 'Buemi / Hartley / Hirakawa',       team: 'Toyota Racing',            chassis: 'Toyota TR010 Hybrid',   pts: 115, color: '#EF4444' },
    { pos: 2,  car: '#51',  crew: 'Pier Guidi / Calado / Giovinazzi', team: 'Ferrari AF Corse',         chassis: 'Ferrari 499P',          pts: 108, color: '#DC2626' },
    { pos: 3,  car: '#7',   crew: 'Conway / Kobayashi / de Vries',    team: 'Toyota Racing',            chassis: 'Toyota TR010 Hybrid',   pts: 100, color: '#EF4444' },
    { pos: 4,  car: '#50',  crew: 'Fuoco / Molina / Nielsen',         team: 'Ferrari AF Corse',         chassis: 'Ferrari 499P',          pts: 94,  color: '#DC2626' },
    { pos: 5,  car: '#83',  crew: 'Kubica / Ye / Hanson',             team: 'AF Corse',                 chassis: 'Ferrari 499P',          pts: 88,  color: '#B91C1C' },
    { pos: 6,  car: '#12',  crew: 'Stevens / Nato / Aitken',          team: 'Cadillac Hertz Team JOTA', chassis: 'Cadillac V-Series.R',   pts: 82,  color: '#F59E0B' },
    { pos: 7,  car: '#20',  crew: 'Rast / Frijns / van der Linde',    team: 'BMW M Team WRT',           chassis: 'BMW M Hybrid V8',       pts: 76,  color: '#2563EB' },
    { pos: 8,  car: '#38',  crew: 'Bamber / Bourdais / Lynn',         team: 'Cadillac Hertz Team JOTA', chassis: 'Cadillac V-Series.R',   pts: 70,  color: '#F59E0B' },
    { pos: 9,  car: '#15',  crew: 'Vanthoor / Marciello / Magnussen', team: 'BMW M Team WRT',           chassis: 'BMW M Hybrid V8',       pts: 64,  color: '#2563EB' },
    { pos: 10, car: '#35',  crew: 'Milesi / Habsburg / Martins',      team: 'Alpine Endurance Team',    chassis: 'Alpine A424',           pts: 58,  color: '#3B82F6' },
    { pos: 11, car: '#93',  crew: 'Di Resta / Jensen / Pourchaire',   team: 'Peugeot TotalEnergies',    chassis: 'Peugeot 9X8',           pts: 52,  color: '#10B981' },
    { pos: 12, car: '#17',  crew: 'Chatin / Jaminet / Lotterer',      team: 'Genesis Magma Racing',     chassis: 'Genesis GMR-001',       pts: 48,  color: '#F97316' },
    { pos: 13, car: '#36',  crew: 'Schumacher / Gounon / da Costa',   team: 'Alpine Endurance Team',    chassis: 'Alpine A424',           pts: 42,  color: '#3B82F6' },
    { pos: 14, car: '#94',  crew: 'Duval / Jakobsen / Cassidy',       team: 'Peugeot TotalEnergies',    chassis: 'Peugeot 9X8',           pts: 36,  color: '#10B981' },
    { pos: 15, car: '#009', crew: 'Riberas / Sorensen / De Angelis',  team: 'Aston Martin THOR Team',   chassis: 'Aston Martin Valkyrie', pts: 30,  color: '#059669' },
    { pos: 16, car: '#19',  crew: 'Jaubert / Juncadella / Derani',    team: 'Genesis Magma Racing',     chassis: 'Genesis GMR-001',       pts: 24,  color: '#F97316' },
    { pos: 17, car: '#007', crew: 'Tincknell / Gamble / Gunn',        team: 'Aston Martin THOR Team',   chassis: 'Aston Martin Valkyrie', pts: 18,  color: '#059669' },
  ],
  lmgt3Drivers: [
    { pos: 1,  car: '#33', crew: 'Edgar / Eastwood / Catsburg',      team: 'TF Sport',            chassis: 'Corvette Z06 GT3.R',    pts: 107, color: '#EAB308' },
    { pos: 2,  car: '#92', crew: 'Hardwick / Pera / Lietz',          team: 'Manthey 1st Phorm',   chassis: 'Porsche 911 GT3 R',     pts: 98,  color: '#EAB308' },
    { pos: 3,  car: '#27', crew: 'James / Robichon / Drudi',         team: 'Heart of Racing Team',chassis: 'Aston Martin Vantage',  pts: 91,  color: '#10B981' },
    { pos: 4,  car: '#55', crew: 'Heriau / Mann / Rovera',           team: 'Vista AF Corse',      chassis: 'Ferrari 296 GT3',       pts: 84,  color: '#DC2626' },
    { pos: 5,  car: '#31', crew: 'Shahin / Boguslavskiy / Farfus',   team: 'The Bend Team WRT',   chassis: 'BMW M4 GT3',            pts: 78,  color: '#2563EB' },
    { pos: 6,  car: '#58', crew: 'Cottingham / Baud / Saucy',        team: 'Garage 59',           chassis: 'McLaren 720S GT3 Evo',  pts: 72,  color: '#F97316' },
    { pos: 7,  car: '#46', crew: 'Al Harthy / Rossi / van der Linde',team: 'Team WRT',            chassis: 'BMW M4 GT3',            pts: 66,  color: '#38BDF8' },
    { pos: 8,  car: '#81', crew: 'van Rompuy / Andrade / Keating',   team: 'TF Sport',            chassis: 'Corvette Z06 GT3.R',    pts: 60,  color: '#EAB308' },
    { pos: 9,  car: '#54', crew: 'Flohr / Castellacci / Rigon',      team: 'Vista AF Corse',      chassis: 'Ferrari 296 GT3',       pts: 54,  color: '#DC2626' },
    { pos: 10, car: '#10', crew: 'Leung / Gelael / Goethe',          team: 'Garage 59',           chassis: 'McLaren 720S GT3 Evo',  pts: 48,  color: '#F97316' },
    { pos: 11, car: '#77', crew: 'Sousa / Tuck / Priaulx',           team: 'Proton Competition',  chassis: 'Ford Mustang GT3',      pts: 42,  color: '#1D4ED8' },
    { pos: 12, car: '#88', crew: 'Levorato / Gattuso / Sargeant',    team: 'Proton Competition',  chassis: 'Ford Mustang GT3',      pts: 36,  color: '#1D4ED8' },
    { pos: 13, car: '#78', crew: 'Robin / Barnicoat / Gehrsitz',     team: 'Akkodis ASP Team',    chassis: 'Lexus RC F GT3',        pts: 30,  color: '#475569' },
    { pos: 14, car: '#87', crew: 'Umbrarescu / Schmid / Lopez',      team: 'Akkodis ASP Team',    chassis: 'Lexus RC F GT3',        pts: 24,  color: '#475569' },
    { pos: 15, car: '#60', crew: 'Schiavoni / Cressoni / Cairoli',   team: 'Iron Lynx',           chassis: 'Mercedes-AMG GT3',      pts: 18,  color: '#14B8A6' },
    { pos: 16, car: '#61', crew: 'Berry / Hodenius / Stolz',         team: 'Iron Lynx',           chassis: 'Mercedes-AMG GT3',      pts: 14,  color: '#14B8A6' },
    { pos: 17, car: '#23', crew: 'Adam / Barrichello / McIntosh',    team: 'Heart of Racing Team',chassis: 'Aston Martin Vantage',  pts: 10,  color: '#10B981' },
    { pos: 18, car: '#91', crew: 'Ried / Bachler / Hartog',          team: 'Manthey Racing',      chassis: 'Porsche 911 GT3 R',     pts: 6,   color: '#EAB308' },
  ],
  calendar: [
    { rd: 1, name: "6 Heures d'Imola",       circuit: 'Autodromo Enzo e Dino Ferrari',   date: '19 Avr 2026',    isoDate: '2026-04-19', flag: 'IT', classes: 'Hypercar • LMGT3' },
    { rd: 2, name: '6 Heures de Spa',        circuit: 'Spa-Francorchamps',               date: '09 Mai 2026',    isoDate: '2026-05-09', flag: 'BE', classes: 'Hypercar • LMGT3' },
    { rd: 3, name: '24 Heures du Mans',      circuit: 'Circuit de la Sarthe (Points x2)',date: '13-14 Juin 2026',isoDate: '2026-06-13', flag: 'FR', highlight: true, classes: 'Hypercar • LMP2 • LMGT3' },
    { rd: 4, name: '6 Heures de São Paulo',  circuit: 'Interlagos',                      date: '12 Juil 2026',   isoDate: '2026-07-12', flag: 'BR', classes: 'Hypercar • LMGT3' },
    { rd: 5, name: 'Lone Star Le Mans',      circuit: 'Circuit of the Americas',         date: '06 Sep 2026',    isoDate: '2026-09-06', flag: 'US', classes: 'Hypercar • LMGT3' },
    { rd: 6, name: '6 Heures de Fuji',       circuit: 'Fuji Speedway',                   date: '27 Sep 2026',    isoDate: '2026-09-27', flag: 'JP', classes: 'Hypercar • LMGT3' },
    { rd: 7, name: '6 Heures de Barcelone',  circuit: 'Circuit de Barcelona-Catalunya',  date: '18 Oct 2026',    isoDate: '2026-10-18', flag: 'ES', classes: 'Hypercar • LMGT3' },
    { rd: 8, name: '6 Heures de Monza',      circuit: 'Autodromo Nazionale Monza',       date: '08 Nov 2026',    isoDate: '2026-11-08', flag: 'IT', classes: 'Hypercar • LMGT3' },
  ],
  calendar2027: [
    { rd: 1, tvTag: 'QAT 27 MAR', name: 'Qatar 1812km (WEC 2027)',                        circuit: 'Lusail International Circuit',  date: '25-27 Mar 2027', isoDate: '2027-03-27', flag: 'QA', classes: 'Hypercar • LMGT3' },
    { rd: 2, tvTag: 'ITA 11 AVR', name: "6 Heures d'Imola (WEC 2027)",                    circuit: 'Autodromo Enzo e Dino Ferrari', date: '09-11 Avr 2027', isoDate: '2027-04-11', flag: 'IT', classes: 'Hypercar • LMGT3' },
    { rd: 3, tvTag: 'GBR 25 AVR', name: '6 Heures de Silverstone (WEC 2027)',             circuit: 'Silverstone Circuit',           date: '23-25 Avr 2027', isoDate: '2027-04-25', flag: 'GB', classes: 'Hypercar • LMGT3' },
    { rd: 4, tvTag: 'BEL 15 MAI', name: 'TotalEnergies 6 Heures de Spa (WEC 2027)',       circuit: 'Spa-Francorchamps',             date: '13-15 Mai 2027', isoDate: '2027-05-15', flag: 'BE', classes: 'Hypercar • LMGT3' },
    { rd: 5, tvTag: 'FRA 12 JUN', name: '24 Heures du Mans (WEC 2027)',                   circuit: 'Circuit de la Sarthe',          date: '06-13 Jun 2027', isoDate: '2027-06-12', flag: 'FR', highlight: true, classes: 'Hypercar • LMGT3' },
    { rd: 6, tvTag: 'BRA 11 JUL', name: 'ROLEX 6 Heures de São Paulo (WEC 2027)',         circuit: 'Interlagos',                    date: '09-11 Jul 2027', isoDate: '2027-07-11', flag: 'BR', classes: 'Hypercar • LMGT3' },
    { rd: 7, tvTag: 'USA 12 SEP', name: 'Lone Star Le Mans (WEC 2027)',                   circuit: 'Circuit of the Americas',       date: '10-12 Sep 2027', isoDate: '2027-09-12', flag: 'US', classes: 'Hypercar • LMGT3' },
    { rd: 8, tvTag: 'JPN 26 SEP', name: '6 Heures de Fuji (WEC 2027)',                    circuit: 'Fuji Speedway',                 date: '24-26 Sep 2027', isoDate: '2027-09-26', flag: 'JP', classes: 'Hypercar • LMGT3' },
    { rd: 9, tvTag: 'BHR 6 NOV',  name: 'Bapco Energies 8 Heures du Bahreïn (WEC 2027)',  circuit: 'Bahrain International Circuit', date: '04-06 Nov 2027', isoDate: '2027-11-06', flag: 'BH', classes: 'Hypercar • LMGT3' },
  ],
};

export const IMSA_2026_DATA = {
  standings: [
    // GTP (11 voitures officielles IMSA 2026)
    { cls: 'GTP',     pos: 1,  car: '#31', crew: 'Aitken / Bamber / Vesti',          team: 'Cadillac Whelen',                chassis: 'Cadillac V-Series.R',   pts: 3020, color: '#DC2626' },
    { cls: 'GTP',     pos: 2,  car: '#7',  crew: 'Nasr / Andlauer / Heinrich',       team: 'Porsche Penske Motorsport',      chassis: 'Porsche 963',           pts: 2940, color: '#EAB308' },
    { cls: 'GTP',     pos: 3,  car: '#6',  crew: 'Estre / Vanthoor / Campbell',      team: 'Porsche Penske Motorsport',      chassis: 'Porsche 963',           pts: 2865, color: '#EAB308' },
    { cls: 'GTP',     pos: 4,  car: '#10', crew: 'R. Taylor / Albuquerque / Stevens',team: 'Cadillac Wayne Taylor Racing',   chassis: 'Cadillac V-Series.R',   pts: 2790, color: '#2563EB' },
    { cls: 'GTP',     pos: 5,  car: '#60', crew: 'Blomqvist / Braun / Dixon',        team: 'Acura Meyer Shank Racing',       chassis: 'Acura ARX-06',          pts: 2710, color: '#EF4444' },
    { cls: 'GTP',     pos: 6,  car: '#24', crew: 'Vanthoor / Marciello / Eng',       team: 'BMW M Team WRT',                 chassis: 'BMW M Hybrid V8',       pts: 2635, color: '#3B82F6' },
    { cls: 'GTP',     pos: 7,  car: '#93', crew: 'van der Zande / Yelloly / Palou',  team: 'Acura Meyer Shank Racing',       chassis: 'Acura ARX-06',          pts: 2560, color: '#EF4444' },
    { cls: 'GTP',     pos: 8,  car: '#40', crew: 'J. Taylor / Deletraz / Herta',     team: 'Cadillac Wayne Taylor Racing',   chassis: 'Cadillac V-Series.R',   pts: 2480, color: '#2563EB' },
    { cls: 'GTP',     pos: 9,  car: '#25', crew: 'Wittmann / Rast / S. van der Linde',team: 'BMW M Team WRT',                chassis: 'BMW M Hybrid V8',       pts: 2390, color: '#1D4ED8' },
    { cls: 'GTP',     pos: 10, car: '#5',  crew: 'Pino / Frederick / Müller',        team: 'JDC-Miller MotorSports',         chassis: 'Porsche 963',           pts: 2270, color: '#F59E0B' },
    { cls: 'GTP',     pos: 11, car: '#23', crew: 'Gunn / De Angelis / Riberas',      team: 'Aston Martin THOR Team',         chassis: 'Aston Martin Valkyrie', pts: 2180, color: '#059669' },
    // LMP2 (10)
    { cls: 'LMP2',    pos: 1,  car: '#04', crew: 'Kurtz / Quinn / Sowery',           team: 'CrowdStrike Racing by APR',      chassis: 'Oreca 07 - Gibson',     pts: 2322, color: '#14B8A6' },
    { cls: 'LMP2',    pos: 2,  car: '#43', crew: 'Boulle / Dillmann / Clarke',       team: 'Inter Europol Competition',      chassis: 'Oreca 07 - Gibson',     pts: 2302, color: '#EAB308' },
    { cls: 'LMP2',    pos: 3,  car: '#99', crew: 'Hyett / Cameron / Edgar',          team: 'AO Racing (Spike)',              chassis: 'Oreca 07 - Gibson',     pts: 2210, color: '#8B5CF6' },
    { cls: 'LMP2',    pos: 4,  car: '#22', crew: 'Goldburg / Di Resta / Lindh',      team: 'United Autosports USA',          chassis: 'Oreca 07 - Gibson',     pts: 2145, color: '#F97316' },
    { cls: 'LMP2',    pos: 5,  car: '#52', crew: 'Goikhberg / Keating / Thompson',   team: 'BHA with PR1/Mathiasen',         chassis: 'Oreca 07 - Gibson',     pts: 2080, color: '#0EA5E9' },
    { cls: 'LMP2',    pos: 6,  car: '#2',  crew: 'Fayer / Hanley / Jarvis',          team: 'United Autosports USA',          chassis: 'Oreca 07 - Gibson',     pts: 2010, color: '#F97316' },
    { cls: 'LMP2',    pos: 7,  car: '#11', crew: 'Thomas / Milesi / Jensen',         team: 'TDS Racing',                     chassis: 'Oreca 07 - Gibson',     pts: 1940, color: '#3B82F6' },
    { cls: 'LMP2',    pos: 8,  car: '#8',  crew: 'Farano / Vautier / Alvarez',       team: 'Tower Motorsports',              chassis: 'Oreca 07 - Gibson',     pts: 1875, color: '#DC2626' },
    { cls: 'LMP2',    pos: 9,  car: '#18', crew: 'Rao / Sargeant / Habsburg',        team: 'Era Motorsport',                 chassis: 'Oreca 07 - Gibson',     pts: 1810, color: '#10B981' },
    { cls: 'LMP2',    pos: 10, car: '#73', crew: 'Fittipaldi / Roe / Cumming',       team: 'Pratt Miller Motorsports',       chassis: 'Oreca 07 - Gibson',     pts: 1740, color: '#64748B' },
    // GTD Pro (10)
    { cls: 'GTD Pro', pos: 1,  car: '#1',  crew: 'De Phillippi / Verhagen / Snow',   team: 'Paul Miller Racing',             chassis: 'BMW M4 GT3 Evo',        pts: 3017, color: '#2563EB' },
    { cls: 'GTD Pro', pos: 2,  car: '#9',  crew: 'Perera / Pepper / Caldarelli',     team: 'Pfaff Motorsports',              chassis: 'Lamborghini Huracán GT3',pts: 2979, color: '#84CC16' },
    { cls: 'GTD Pro', pos: 3,  car: '#3',  crew: 'Garcia / Sims / Juncadella',       team: 'Corvette Racing by Pratt Miller',chassis: 'Corvette Z06 GT3.R',    pts: 2895, color: '#EAB308' },
    { cls: 'GTD Pro', pos: 4,  car: '#4',  crew: 'Milner / Catsburg / Varrone',      team: 'Corvette Racing by Pratt Miller',chassis: 'Corvette Z06 GT3.R',    pts: 2810, color: '#EAB308' },
    { cls: 'GTD Pro', pos: 5,  car: '#77', crew: 'Tandy / Heinrich / Bachler',       team: 'AO Racing (Rexy)',               chassis: 'Porsche 911 GT3 R',     pts: 2740, color: '#22C55E' },
    { cls: 'GTD Pro', pos: 6,  car: '#64', crew: 'Rockenfeller / Tincknell / Olsen', team: 'Ford Multimatic Motorsports',    chassis: 'Ford Mustang GT3',      pts: 2660, color: '#38BDF8' },
    { cls: 'GTD Pro', pos: 7,  car: '#65', crew: 'Mies / Vervisch / Barker',         team: 'Ford Multimatic Motorsports',    chassis: 'Ford Mustang GT3',      pts: 2580, color: '#1D4ED8' },
    { cls: 'GTD Pro', pos: 8,  car: '#14', crew: 'Hawksworth / Barnicoat / Kirkwood',team: 'Vasser Sullivan',                chassis: 'Lexus RC F GT3',        pts: 2490, color: '#475569' },
    { cls: 'GTD Pro', pos: 9,  car: '#75', crew: 'Power / Mostert / Engel',          team: '75 Express',                     chassis: 'Mercedes-AMG GT3',      pts: 2380, color: '#14B8A6' },
    { cls: 'GTD Pro', pos: 10, car: '#911',crew: 'Preining / Güven / Estre',         team: 'Manthey Racing (Grello)',        chassis: 'Porsche 911 GT3 R',     pts: 2260, color: '#EAB308' },
    // GTD (10)
    { cls: 'GTD',     pos: 1,  car: '#57', crew: 'Ellis / Ward / Dontje',            team: 'Winward Racing',                 chassis: 'Mercedes-AMG GT3 Evo',  pts: 3078, color: '#14B8A6' },
    { cls: 'GTD',     pos: 2,  car: '#96', crew: 'Foley / Gallagher / Klingmann',    team: 'Turner Motorsport',              chassis: 'BMW M4 GT3 Evo',        pts: 2843, color: '#2563EB' },
    { cls: 'GTD',     pos: 3,  car: '#120',crew: 'Adelson / Skeer / Ilott',          team: 'Wright Motorsports',             chassis: 'Porsche 911 GT3 R',     pts: 2765, color: '#EAB308' },
    { cls: 'GTD',     pos: 4,  car: '#27', crew: 'De Angelis / Robichon / Sorensen', team: 'Heart of Racing Team',           chassis: 'Aston Martin Vantage',  pts: 2690, color: '#10B981' },
    { cls: 'GTD',     pos: 5,  car: '#34', crew: 'Franco / Costa / Sbirrazzuoli',    team: 'Conquest Racing',                chassis: 'Ferrari 296 GT3',       pts: 2610, color: '#DC2626' },
    { cls: 'GTD',     pos: 6,  car: '#13', crew: 'Fidani / Bell / Green',            team: '13 Autosport',                   chassis: 'Corvette Z06 GT3.R',    pts: 2530, color: '#F97316' },
    { cls: 'GTD',     pos: 7,  car: '#36', crew: 'Wickens / McLaughlin / Udell',     team: 'DXDT Racing',                    chassis: 'Corvette Z06 GT3.R',    pts: 2450, color: '#EF4444' },
    { cls: 'GTD',     pos: 8,  car: '#44', crew: 'Potter / Lally / Snow',            team: 'Magnus Racing',                  chassis: 'Aston Martin Vantage',  pts: 2370, color: '#059669' },
    { cls: 'GTD',     pos: 9,  car: '#66', crew: 'Monk / Fraga / Grosjean',          team: 'Myers Riley / Gradient',         chassis: 'Ford Mustang GT3',      pts: 2290, color: '#3B82F6' },
    { cls: 'GTD',     pos: 10, car: '#19', crew: 'van der Steur / Hasse-Clot / Bennett',team: 'Van der Steur Racing',        chassis: 'Aston Martin Vantage',  pts: 2205, color: '#10B981' },
  ],
  calendar: [
    { rd: 1,  name: 'Rolex 24 at Daytona',                  circuit: 'Daytona International Speedway',  date: '24-25 Jan 2026', isoDate: '2026-01-24', flag: 'US', highlight: true, classes: 'GTP • LMP2 • GTD Pro • GTD' },
    { rd: 2,  name: 'Mobil 1 Twelve Hours of Sebring',      circuit: 'Sebring International Raceway',   date: '21 Mar 2026',    isoDate: '2026-03-21', flag: 'US', highlight: true, classes: 'GTP • LMP2 • GTD Pro • GTD' },
    { rd: 3,  name: 'Acura Grand Prix of Long Beach',       circuit: 'Long Beach Street Circuit',       date: '18 Avr 2026',    isoDate: '2026-04-18', flag: 'US', classes: 'GTP • GTD' },
    { rd: 4,  name: 'StubHub Monterey SportsCar Championship',circuit: 'WeatherTech Raceway Laguna Seca', date: '03 Mai 2026',  isoDate: '2026-05-03', flag: 'US', classes: 'GTP • GTD Pro • GTD' },
    { rd: 5,  name: 'Chevrolet Detroit Sports Car Classic', circuit: 'Detroit Street Circuit',          date: '30 Mai 2026',    isoDate: '2026-05-30', flag: 'US', classes: 'GTP • GTD Pro' },
    { rd: 6,  name: "Sahlen's Six Hours of The Glen",       circuit: 'Watkins Glen International',      date: '28 Juin 2026',   isoDate: '2026-06-28', flag: 'US', classes: 'GTP • LMP2 • GTD Pro • GTD' },
    { rd: 7,  name: 'Chevrolet Grand Prix (Mosport)',       circuit: 'Canadian Tire Motorsport Park',   date: '12 Juil 2026',   isoDate: '2026-07-12', flag: 'CA', classes: 'LMP2 • GTD Pro • GTD' },
    { rd: 8,  name: 'Motul SportsCar Endurance GP (6h)',    circuit: 'Road America (Elkhart Lake)',     date: '02 Août 2026',   isoDate: '2026-08-02', flag: 'US', classes: 'GTP • LMP2 • GTD Pro • GTD' },
    { rd: 9,  name: 'Michelin GT Challenge at VIR',         circuit: 'Virginia International Raceway',  date: '23 Août 2026',   isoDate: '2026-08-23', flag: 'US', classes: 'GTD Pro • GTD' },
    { rd: 10, name: 'Tirerack.com Battle on the Bricks',    circuit: 'Indianapolis Motor Speedway',     date: '20 Sep 2026',    isoDate: '2026-09-20', flag: 'US', classes: 'GTP • LMP2 • GTD Pro • GTD' },
    { rd: 11, name: 'Motul Petit Le Mans (10h)',            circuit: 'Michelin Raceway Road Atlanta',   date: '03 Oct 2026',    isoDate: '2026-10-03', flag: 'US', highlight: true, classes: 'GTP • LMP2 • GTD Pro • GTD' },
    { rd: 1,  name: 'Rolex 24 at Daytona (IMSA 2027)',      circuit: 'Daytona International Speedway',  date: '23-24 Jan 2027', isoDate: '2027-01-23', flag: 'US', highlight: true, classes: 'GTP • LMP2 • GTD Pro • GTD' },
    { rd: 2,  name: '12 Hours of Sebring (IMSA 2027)',      circuit: 'Sebring International Raceway',   date: '20 Mar 2027',    isoDate: '2027-03-20', flag: 'US', highlight: true, classes: 'GTP • LMP2 • GTD Pro • GTD' },
  ],
};

export const ELMS_2026_DATA = {
  standings: [
    { cls: 'LMP2', pos: 1,  car: '#22', crew: 'Hanley / Peebles / Saucy',         team: 'United Autosports',           chassis: 'Oreca 07 - Gibson', pts: 111, color: '#F97316' },
    { cls: 'LMP2', pos: 2,  car: '#29', crew: 'Masson / Milesi / Perrodo',        team: 'Forestier Racing by Panis',   chassis: 'Oreca 07 - Gibson', pts: 84,  color: '#EAB308' },
    { cls: 'LMP2', pos: 3,  car: '#43', crew: 'Smiechowski / Dillmann / de Gerus',team: 'Inter Europol Competition',   chassis: 'Oreca 07 - Gibson', pts: 76,  color: '#EAB308' },
    { cls: 'LMP2', pos: 4,  car: '#28', crew: 'Chadwick / Chatin / van Uitert',   team: 'IDEC Sport',                  chassis: 'Oreca 07 - Gibson', pts: 68,  color: '#EF4444' },
    { cls: 'LMP2', pos: 5,  car: '#25', crew: 'Vautier / Hughes / Lynn',          team: 'Algarve Pro Racing',          chassis: 'Oreca 07 - Gibson', pts: 61,  color: '#10B981' },
    { cls: 'LMP2', pos: 6,  car: '#14', crew: 'Deletraz / Kubica / Edgar',        team: 'AO by TF',                    chassis: 'Oreca 07 - Gibson', pts: 54,  color: '#2563EB' },
    { cls: 'LMP2', pos: 7,  car: '#9',  crew: 'Ried / Maceo / Cairoli',           team: 'Iron Lynx - Proton',          chassis: 'Oreca 07 - Gibson', pts: 48,  color: '#38BDF8' },
    { cls: 'LMP2', pos: 8,  car: '#37', crew: 'Fluxa / Jakobsen / Miyata',        team: 'COOL Racing / CLX',           chassis: 'Oreca 07 - Gibson', pts: 42,  color: '#2563EB' },
    { cls: 'LMP2', pos: 9,  car: '#10', crew: 'Cullen / Habsburg / Nissany',      team: 'Vector Sport',                chassis: 'Oreca 07 - Gibson', pts: 35,  color: '#0EA5E9' },
    { cls: 'LMP2', pos: 10, car: '#24', crew: 'Doohan / Derani / Nissany',        team: 'Nielsen Racing',              chassis: 'Oreca 07 - Gibson', pts: 29,  color: '#64748B' },
    { cls: 'LMP2 PRO/AM', pos: 1, car: '#20', crew: 'Jakobsen / Jensen / Trulli',   team: 'Algarve Pro Racing',          chassis: 'Oreca 07 - Gibson', pts: 86, color: '#10B981' },
    { cls: 'LMP2 PRO/AM', pos: 2, car: '#83', crew: 'Perrodo / Vaxivière / Fuoco',  team: 'AF Corse',                    chassis: 'Oreca 07 - Gibson', pts: 79, color: '#DC2626' },
    { cls: 'LMP2 PRO/AM', pos: 3, car: '#29P',crew: 'Thomas / Meguetounif / Huffaker',team: 'TDS Racing',                chassis: 'Oreca 07 - Gibson', pts: 71, color: '#2563EB' },
    { cls: 'LMP2 PRO/AM', pos: 4, car: '#21', crew: 'Schneider / Sato / Jarvis',    team: 'United Autosports',           chassis: 'Oreca 07 - Gibson', pts: 62, color: '#F97316' },
    { cls: 'LMP2 PRO/AM', pos: 5, car: '#3',  crew: 'van Eerd / Andlauer / Vautier',team: 'DKR Engineering',             chassis: 'Oreca 07 - Gibson', pts: 54, color: '#38BDF8' },
    { cls: 'LMP2 PRO/AM', pos: 6, car: '#27', crew: 'Lendoudis / Allen / Quinn',    team: 'Nielsen Racing',              chassis: 'Oreca 07 - Gibson', pts: 48, color: '#0EA5E9' },
    { cls: 'LMP2 PRO/AM', pos: 7, car: '#77', crew: 'Ried / Viscaal / Cairoli',     team: 'Proton Competition',          chassis: 'Oreca 07 - Gibson', pts: 42, color: '#64748B' },
    { cls: 'LMP2 PRO/AM', pos: 8, car: '#30', crew: 'Pin / Horr / Rinicella',       team: 'Duqueine Team',               chassis: 'Oreca 07 - Gibson', pts: 36, color: '#8B5CF6' },
    { cls: 'LMP3', pos: 1, car: '#17', crew: 'Lanchère / Jacoby / Iglesias',     team: 'CLX Motorsport',              chassis: 'Ligier JS P325',    pts: 110, color: '#7C3AED' },
    { cls: 'LMP3', pos: 2, car: '#11', crew: 'Bell / Dedecker / Van der Snel',   team: 'Eurointernational',           chassis: 'Ligier JS P325',    pts: 82,  color: '#2563EB' },
    { cls: 'LMP3', pos: 3, car: '#15', crew: 'Jakobsen / Espirito Santo',        team: 'RLR MSport',                  chassis: 'Ligier JS P325',    pts: 74,  color: '#10B981' },
    { cls: 'LMP3', pos: 4, car: '#8',  crew: 'Adcock / Jensen / Maulini',        team: 'Team Virage',                 chassis: 'Ligier JS P325',    pts: 66,  color: '#EC4899' },
    { cls: 'LMP3', pos: 5, car: '#88', crew: 'Bukhanstov / Perino / Siebert',    team: 'Inter Europol Competition',   chassis: 'Ligier JS P325',    pts: 58,  color: '#EAB308' },
    { cls: 'LMP3', pos: 6, car: '#12', crew: 'Brossard / Foster / Wells',        team: 'WTM by Rinaldi Racing',       chassis: 'Duqueine D09',      pts: 51,  color: '#F97316' },
    { cls: 'LMP3', pos: 7, car: '#31', crew: 'Droux / Wolff / Ried',             team: 'Racing Spirit of Léman',      chassis: 'Ligier JS P325',    pts: 45,  color: '#10B981' },
    { cls: 'LMP3', pos: 8, car: '#68', crew: 'Briggs / Lahaye / Heriau',         team: 'M Racing',                    chassis: 'Ligier JS P325',    pts: 39,  color: '#3B82F6' },
    { cls: 'LMGT3', pos: 1, car: '#33', crew: 'Eastwood / McDonald / Udell',     team: 'TF Sport',                    chassis: 'Corvette Z06 GT3.R',pts: 88, color: '#EAB308' },
    { cls: 'LMGT3', pos: 2, car: '#59', crew: 'Berry / Gilbert / McIntosh',      team: 'Racing Spirit of Léman',      chassis: 'Aston Martin Vantage',pts: 80, color: '#10B981' },
    { cls: 'LMGT3', pos: 3, car: '#63', crew: 'Sette Câmara / Hirose / Caldarelli',team: 'Iron Lynx',                 chassis: 'Mercedes-AMG GT3',  pts: 74, color: '#14B8A6' },
    { cls: 'LMGT3', pos: 4, car: '#50', crew: 'Wainwright / Serra / Laursen',    team: 'Richard Mille AF Corse',      chassis: 'Ferrari 296 GT3',   pts: 68, color: '#DC2626' },
    { cls: 'LMGT3', pos: 5, car: '#57', crew: 'Jaubert / Masson / Kimura',       team: 'Kessel Racing',               chassis: 'Ferrari 296 GT3',   pts: 60, color: '#EF4444' },
    { cls: 'LMGT3', pos: 6, car: '#86', crew: 'Hanafin / Jansen / Wainwright',   team: 'GR Racing',                   chassis: 'Ferrari 296 GT3',   pts: 52, color: '#F97316' },
    { cls: 'LMGT3', pos: 7, car: '#75', crew: 'Heinrich / King / Sturm',         team: 'Proton Competition',          chassis: 'Porsche 911 GT3 R', pts: 46, color: '#EAB308' },
    { cls: 'LMGT3', pos: 8, car: '#66', crew: 'Schaffner / Fontana / Rigon',     team: 'JMW Motorsport',              chassis: 'Ferrari 296 GT3',   pts: 40, color: '#DC2626' },
  ],
  calendar: [
    { rd: 1, name: '4 Heures de Barcelone',   circuit: 'Circuit de Barcelona-Catalunya', date: '12 Avr 2026',  isoDate: '2026-04-12', flag: 'ES', classes: 'LMP2 • LMP2 Pro/Am • LMP3 • LMGT3' },
    { rd: 2, name: '4 Heures du Castellet',   circuit: 'Circuit Paul Ricard',            date: '03 Mai 2026',  isoDate: '2026-05-03', flag: 'FR', highlight: true, classes: 'LMP2 • LMP2 Pro/Am • LMP3 • LMGT3' },
    { rd: 3, name: "4 Heures d'Imola",        circuit: 'Autodromo Enzo e Dino Ferrari',  date: '05 Juil 2026', isoDate: '2026-07-05', flag: 'IT', classes: 'LMP2 • LMP2 Pro/Am • LMP3 • LMGT3' },
    { rd: 4, name: '4 Heures de Spa',         circuit: 'Spa-Francorchamps',              date: '23 Août 2026', isoDate: '2026-08-23', flag: 'BE', classes: 'LMP2 • LMP2 Pro/Am • LMP3 • LMGT3' },
    { rd: 5, name: '4 Heures de Silverstone', circuit: 'Silverstone Circuit',            date: '13 Sep 2026',  isoDate: '2026-09-13', flag: 'GB', classes: 'LMP2 • LMP2 Pro/Am • LMP3 • LMGT3' },
    { rd: 6, name: '4 Heures de Portimão',    circuit: 'Autódromo do Algarve',           date: '10 Oct 2026',  isoDate: '2026-10-10', flag: 'PT', classes: 'LMP2 • LMP2 Pro/Am • LMP3 • LMGT3' },
  ],
};

export const ALMS_2026_DATA = {
  standings: [
    { cls: 'Hypercar', pos: 1, car: '#90', crew: 'Perrodo / Vaxivière / Rovera',  team: 'AF Corse',               chassis: 'Ferrari 499P',          pts: 88, color: '#DC2626' },
    { cls: 'Hypercar', pos: 2, car: '#47', crew: 'Lacorte / Sernagiotto / Fuoco', team: 'Cetilar Racing',         chassis: 'Ferrari 499P',          pts: 76, color: '#B91C1C' },
    { cls: 'Hypercar', pos: 3, car: '#99', crew: 'Ried / Andlauer / Jani',        team: 'Proton Competition',     chassis: 'Porsche 963',           pts: 64, color: '#EAB308' },
    { cls: 'Hypercar', pos: 4, car: '#88', crew: 'Roda / Viscaal / Cairoli',      team: 'Proton Competition',     chassis: 'Porsche 963',           pts: 55, color: '#F59E0B' },
    { cls: 'LMP2',     pos: 1, car: '#4',  crew: 'Kurtz / Deletraz / Jakobsen',   team: 'CrowdStrike Racing by APR',chassis: 'Oreca 07 - Gibson',   pts: 109, color: '#14B8A6' },
    { cls: 'LMP2',     pos: 2, car: '#25', crew: 'Kaiser / Jensen / Rao',         team: 'Algarve Pro Racing',     chassis: 'Oreca 07 - Gibson',     pts: 98,  color: '#10B981' },
    { cls: 'LMP2',     pos: 3, car: '#20', crew: 'Jakobsen / Trulli / Lentoudis', team: 'Algarve Pro Racing',     chassis: 'Oreca 07 - Gibson',     pts: 89,  color: '#059669' },
    { cls: 'LMP2',     pos: 4, car: '#22', crew: 'Goldburg / Robb / Martins',     team: 'United Autosports',      chassis: 'Oreca 07 - Gibson',     pts: 81,  color: '#F97316' },
    { cls: 'LMP2',     pos: 5, car: '#43', crew: 'Kratz / Comeau / Dillmann',     team: 'Inter Europol Competition',chassis: 'Oreca 07 - Gibson',   pts: 74,  color: '#EAB308' },
    { cls: 'LMP2',     pos: 6, car: '#37', crew: 'Vaxivière / Fluxa / Miyata',    team: 'CLX Motorsport',         chassis: 'Oreca 07 - Gibson',     pts: 66,  color: '#2563EB' },
    { cls: 'LMP2',     pos: 7, car: '#3',  crew: 'Dries / Laurent / Horr',        team: 'DKR Engineering',        chassis: 'Oreca 07 - Gibson',     pts: 58,  color: '#3B82F6' },
    { cls: 'LMP2',     pos: 8, car: '#83', crew: 'Perrodo / Barnicoat / Rovera',  team: 'AF Corse',               chassis: 'Oreca 07 - Gibson',     pts: 51,  color: '#DC2626' },
    { cls: 'LMP3',     pos: 1, car: '#17', crew: 'Lanchère / Jacoby / Chila',     team: 'CLX Motorsport',         chassis: 'Ligier JS P325',        pts: 102, color: '#7C3AED' },
    { cls: 'LMP3',     pos: 2, car: '#26', crew: 'Bretton / Gravlund / Jensen',   team: 'Bretton Racing',         chassis: 'Ligier JS P325',        pts: 89,  color: '#2563EB' },
    { cls: 'LMP3',     pos: 3, car: '#7',  crew: 'Nielsen / Pedersen / Bukhanstov',team: 'Nielsen Racing',        chassis: 'Ligier JS P325',        pts: 78,  color: '#0EA5E9' },
    { cls: 'LMP3',     pos: 4, car: '#35', crew: 'Brossard / Lahaye / Heriau',    team: 'Ultimate',               chassis: 'Ligier JS P325',        pts: 69,  color: '#F97316' },
    { cls: 'LMP3',     pos: 5, car: '#2',  crew: 'Adcock / Maulini / Siebert',    team: 'CD Sport',               chassis: 'Ligier JS P325',        pts: 61,  color: '#EC4899' },
    { cls: 'LMP3',     pos: 6, car: '#8',  crew: 'Wells / Foster / Doquin',       team: 'Team Virage',            chassis: 'Ligier JS P325',        pts: 54,  color: '#10B981' },
    { cls: 'GT',       pos: 1, car: '#74', crew: 'Blattner / Marschall / Schiro', team: 'Kessel Racing',          chassis: 'Ferrari 296 GT3',       pts: 106, color: '#DC2626' },
    { cls: 'GT',       pos: 2, car: '#92', crew: 'Malykhin / Sturm / Bachler',    team: 'Manthey EMA',            chassis: 'Porsche 911 GT3 R',     pts: 94,  color: '#EAB308' },
    { cls: 'GT',       pos: 3, car: '#59', crew: 'Cottingham / Baud / Goethe',    team: 'Garage 59',              chassis: 'McLaren 720S GT3',      pts: 85,  color: '#F97316' },
    { cls: 'GT',       pos: 4, car: '#88', crew: 'Al Harthy / Martin / Engel',    team: 'Winward / GetSpeed',     chassis: 'Mercedes-AMG GT3',      pts: 78,  color: '#14B8A6' },
    { cls: 'GT',       pos: 5, car: '#27', crew: 'James / Robichon / Drudi',      team: 'Heart of Racing Team',   chassis: 'Aston Martin Vantage',  pts: 71,  color: '#10B981' },
    { cls: 'GT',       pos: 6, car: '#57', crew: 'Jaubert / Masson / Kimura',     team: 'Kessel / CarGuy',        chassis: 'Ferrari 296 GT3',       pts: 64,  color: '#EF4444' },
    { cls: 'GT',       pos: 7, car: '#60', crew: 'Schiavoni / Cressoni / Cairoli',team: 'Iron Lynx',              chassis: 'Mercedes-AMG GT3',      pts: 57,  color: '#14B8A6' },
    { cls: 'GT',       pos: 8, car: '#19', crew: 'Makino / Tsujiko / Serra',      team: 'PONOS Racing',           chassis: 'Ferrari 296 GT3',       pts: 49,  color: '#B91C1C' },
  ],
  calendar: [
    { rd: 1, name: '4 Heures de Sepang (2025-26 C1)',     circuit: 'Sepang International Circuit', date: '05 Déc 2025', isoDate: '2025-12-05', flag: 'MY', classes: 'LMP2 • LMP3 • GT' },
    { rd: 2, name: '4 Heures de Dubaï (2025-26)',         circuit: 'Dubai Autodrome',              date: '07 Fév 2026', isoDate: '2026-02-07', flag: 'AE', classes: 'LMP2 • LMP3 • GT' },
    { rd: 3, name: "4 Heures d'Abu Dhabi (2025-26)",      circuit: 'Yas Marina Circuit',           date: '14 Fév 2026', isoDate: '2026-02-14', flag: 'AE', classes: 'LMP2 • LMP3 • GT' },
    { rd: 4, name: '4 Heures du Castellet (ALMS 26-27)',  circuit: 'Circuit Paul Ricard',          date: '14 Nov 2026', isoDate: '2026-11-14', flag: 'FR', highlight: true, classes: 'Hypercar • LMP2 • GT' },
    { rd: 5, name: '4 Heures de Jerez (ALMS 26-27)',      circuit: 'Circuito de Jerez',            date: '15 Jan 2027', isoDate: '2027-01-15', flag: 'ES', classes: 'Hypercar • LMP2 • GT' },
    { rd: 6, name: '4 Heures de Portimão (ALMS 26-27)',   circuit: 'Autódromo do Algarve',         date: '21 Fév 2027', isoDate: '2027-02-21', flag: 'PT', highlight: true, classes: 'Hypercar • LMP2 • GT' },
  ],
};

export const GTWC_2026_DATA = {
  standings: [
    { cls: 'Pro',    pos: 1, car: '#48',  crew: 'Engel / Auer / Morad',             team: 'Mercedes-AMG Team Mann-Filter', pts: 131.5, color: '#14B8A6' },
    { cls: 'Pro',    pos: 2, car: '#80',  crew: 'Buus / Feller / Bachler',          team: 'Lionspeed GP (Porsche 911)',    pts: 120,   color: '#EAB308' },
    { cls: 'Pro',    pos: 3, car: '#32',  crew: 'Vanthoor / Weerts / van der Linde',team: 'Team WRT (BMW M4 GT3)',         pts: 112,   color: '#2563EB' },
    { cls: 'Pro',    pos: 4, car: '#51',  crew: 'Rovera / Pier Guidi / Rigon',      team: 'AF Corse (Ferrari 296 GT3)',    pts: 104,   color: '#DC2626' },
    { cls: 'Pro',    pos: 5, car: '#46',  crew: 'Rossi / Hesse / Marciello',        team: 'Team WRT (BMW M4 GT3 Evo)',     pts: 96,    color: '#3B82F6' },
    { cls: 'Pro',    pos: 6, car: '#63',  crew: 'Niederhauser / Engstler / Pepper', team: 'Rutronik Racing (Lamborghini)', pts: 88,    color: '#84CC16' },
    { cls: 'Pro',    pos: 7, car: '#9',   crew: 'Boccolacci / Heinrich / Stolz',    team: 'Boutsen VDS (Porsche 911)',     pts: 79,    color: '#EAB308' },
    { cls: 'Pro',    pos: 8, car: '#159', crew: 'Kirchhofer / Goethe / Macdonald',  team: 'Garage 59 (McLaren 720S GT3)',  pts: 71,    color: '#F97316' },
    { cls: 'Gold',   pos: 1, car: '#777', crew: 'Al Zubair / Baumann / Grenier',    team: 'AlManar Racing (Mercedes)',     pts: 95, color: '#EAB308' },
    { cls: 'Gold',   pos: 2, car: '#10',  crew: 'Magnus / Knutsson / Gazeau',       team: 'Boutsen VDS (Porsche 911)',     pts: 88, color: '#2563EB' },
    { cls: 'Gold',   pos: 3, car: '#111', crew: 'Legeret / Haase / Vervisch',       team: 'CSA Racing (Audi R8 LMS)',      pts: 81, color: '#DC2626' },
    { cls: 'Gold',   pos: 4, car: '#77',  crew: 'Maini / Owega / Assenheimer',      team: 'Haupt Racing Team (Mercedes)',  pts: 74, color: '#14B8A6' },
    { cls: 'Gold',   pos: 5, car: '#88',  crew: 'Panis / Gazeau / Meyuhas',         team: 'Tresor Attempto (Audi R8)',     pts: 67, color: '#B91C1C' },
    { cls: 'Gold',   pos: 6, car: '#158', crew: 'Smits / Sansom / Chaves',          team: 'Garage 59 (McLaren 720S GT3)',  pts: 60, color: '#F97316' },
    { cls: 'Gold',   pos: 7, car: '#21',  crew: 'Baert / Dejonghe / Pauwels',       team: 'Comtoyou Racing (Aston Martin)',pts: 53, color: '#059669' },
    { cls: 'Gold',   pos: 8, car: '#72',  crew: 'Stevenson / Mosca / Whiting',      team: 'Barwell Motorsport (Lambo)',    pts: 46, color: '#84CC16' },
    { cls: 'Silver', pos: 1, car: '#30',  crew: 'De Wilde / Williams / Cordeel',    team: 'Team WRT (BMW M4 GT3)',         pts: 91, color: '#94A3B8' },
    { cls: 'Silver', pos: 2, car: '#57',  crew: 'Aka / Feller / Patrese',           team: 'Winward Racing (Mercedes-AMG)', pts: 83, color: '#14B8A6' },
    { cls: 'Silver', pos: 3, car: '#26',  crew: 'Klymenko / Pla / Bastard',         team: 'Saintéloc Racing (Audi R8)',    pts: 76, color: '#DC2626' },
    { cls: 'Silver', pos: 4, car: '#90',  crew: 'Puhakka / Crestani / Perez',       team: 'Madpanda Motorsport (Mercedes)',pts: 69, color: '#64748B' },
    { cls: 'Silver', pos: 5, car: '#12',  crew: 'Clark / Rappange / De Pauw',       team: 'Comtoyou Racing (Aston Martin)',pts: 62, color: '#10B981' },
    { cls: 'Silver', pos: 6, car: '#19',  crew: 'Beretta / Moulin / Llarena',       team: 'GRT Grasser (Lamborghini)',     pts: 55, color: '#84CC16' },
    { cls: 'Silver', pos: 7, car: '#55',  crew: 'Sathienthirakul / King / Foster',  team: 'Dinamic GT (Porsche 911)',      pts: 48, color: '#EAB308' },
    { cls: 'Silver', pos: 8, car: '#91',  crew: 'Sturm / Malykhin / Bachler',       team: 'Pure Rxcing (Porsche 911)',     pts: 41, color: '#EAB308' },
    { cls: 'Bronze', pos: 1, car: '#93',  crew: 'Froggatt / Hui / Cheever',         team: 'Ziggo Sport Tempesta (Porsche)',pts: 88, color: '#B45309' },
    { cls: 'Bronze', pos: 2, car: '#97',  crew: 'Blattner / Marschall / Hartog',    team: 'Rutronik Racing (Porsche 911)', pts: 81, color: '#EAB308' },
    { cls: 'Bronze', pos: 3, car: '#8',   crew: 'Rosi / Schiro / Fumanelli',        team: 'Kessel Racing (Ferrari 296)',   pts: 74, color: '#DC2626' },
    { cls: 'Bronze', pos: 4, car: '#52',  crew: 'Machiels / Bertolini / Rovera',    team: 'AF Corse (Ferrari 296 GT3)',    pts: 67, color: '#EF4444' },
    { cls: 'Bronze', pos: 5, car: '#78',  crew: 'Collard / Mitchell / Keen',        team: 'Barwell Motorsport (Lambo)',    pts: 60, color: '#84CC16' },
    { cls: 'Bronze', pos: 6, car: '#188', crew: 'Ramos / Prette / Chaves',          team: 'Garage 59 (McLaren 720S)',      pts: 53, color: '#F97316' },
    { cls: 'Bronze', pos: 7, car: '#991', crew: 'Leung / Sowery / Klingmann',       team: 'Century Motorsport (BMW M4)',   pts: 46, color: '#2563EB' },
    { cls: 'Bronze', pos: 8, car: '#333', crew: 'Hook / Perel / Frikadelli',        team: 'Rinaldi Racing (Ferrari 296)',  pts: 39, color: '#DC2626' },
  ],
  calendar: [
    { type: 'Endurance', name: 'Paul Ricard 1000 km',      circuit: 'Circuit Paul Ricard',            date: '11-12 Avr 2026', isoDate: '2026-04-11', flag: 'FR', classes: 'GT3 (Pro / Gold / Silver / Bronze)' },
    { type: 'Sprint',    name: 'Brands Hatch Sprint',      circuit: 'Brands Hatch GP',                date: '02-03 Mai 2026', isoDate: '2026-05-02', flag: 'GB', classes: 'GT3 Sprint' },
    { type: 'Endurance', name: 'Monza 3 Heures',           circuit: 'Autodromo di Monza',             date: '30-31 Mai 2026', isoDate: '2026-05-30', flag: 'IT', classes: 'GT3 Endurance' },
    { type: 'Endurance', name: '24 Heures de Spa (SRO)',   circuit: 'Spa-Francorchamps',              date: '27-28 Juin 2026',isoDate: '2026-06-27', flag: 'BE', highlight: true, classes: 'GT3 Endurance (24h)' },
    { type: 'Sprint',    name: 'Misano Sprint',            circuit: 'Misano World Circuit',           date: '18-19 Juil 2026',isoDate: '2026-07-18', flag: 'IT', classes: 'GT3 Sprint' },
    { type: 'Sprint',    name: 'Magny-Cours Sprint',       circuit: 'Circuit de Magny-Cours',         date: '01-02 Août 2026',isoDate: '2026-08-01', flag: 'FR', classes: 'GT3 Sprint' },
    { type: 'Endurance', name: 'Nürburgring 3 Heures',     circuit: 'Nürburgring GP',                 date: '29-30 Août 2026',isoDate: '2026-08-29', flag: 'DE', classes: 'GT3 Endurance' },
    { type: 'Sprint',    name: 'Zandvoort Sprint',         circuit: 'Circuit Zandvoort',              date: '19-20 Sep 2026', isoDate: '2026-09-19', flag: 'NL', classes: 'GT3 Sprint' },
    { type: 'Sprint',    name: 'Barcelone Finale Sprint',  circuit: 'Circuit de Barcelona-Catalunya', date: '01-04 Oct 2026', isoDate: '2026-10-03', flag: 'ES', classes: 'GT3 Sprint' },
    { type: 'Endurance', name: 'Portimão Finale Endurance',circuit: 'Autódromo do Algarve',           date: '16-17 Oct 2026', isoDate: '2026-10-16', flag: 'PT', highlight: true, classes: 'GT3 Endurance' },
  ],
};

export const EXTRA_MOTORSPORT_CALENDARS = {
  motogp: [
    { rd: 1,  name: 'GP de Thaïlande',        circuit: 'Buriram',         date: '01 Mar 2026', isoDate: '2026-03-01', flag: 'TH', classes: 'MotoGP • Moto2 • Moto3' },
    { rd: 5,  name: 'GP d\'Espagne',          circuit: 'Jerez',           date: '26 Avr 2026', isoDate: '2026-04-26', flag: 'ES', classes: 'MotoGP • Moto2 • Moto3' },
    { rd: 6,  name: 'GP de France',           circuit: 'Le Mans Bugatti', date: '10 Mai 2026', isoDate: '2026-05-10', flag: 'FR', highlight: true, classes: 'MotoGP • Moto2 • Moto3' },
    { rd: 8,  name: 'GP d\'Italie',           circuit: 'Mugello',         date: '31 Mai 2026', isoDate: '2026-05-31', flag: 'IT', classes: 'MotoGP • Moto2 • Moto3' },
    { rd: 10, name: 'TT Assen',               circuit: 'Assen',           date: '28 Juin 2026', isoDate: '2026-06-28', flag: 'NL', classes: 'MotoGP • Moto2 • Moto3' },
    { rd: 22, name: 'GP de Valence (Finale)', circuit: 'Ricardo Tormo',   date: '22 Nov 2026', isoDate: '2026-11-22', flag: 'ES', classes: 'MotoGP • Moto2 • Moto3' },
  ],
  formulae: [
    { rd: 1,  name: 'E-Prix de São Paulo', circuit: 'Sambadrome',        date: '05 Déc 2026', isoDate: '2026-12-05', flag: 'BR', classes: 'Formula E Gen3 Evo' },
    { rd: 4,  name: 'E-Prix de Monaco',    circuit: 'Circuit de Monaco', date: '16 Mai 2026', isoDate: '2026-05-16', flag: 'MC', highlight: true, classes: 'Formula E Gen3 Evo' },
    { rd: 8,  name: 'E-Prix de Berlin',    circuit: 'Tempelhof',         date: '23 Mai 2026', isoDate: '2026-05-23', flag: 'DE', classes: 'Formula E Gen3 Evo' },
    { rd: 14, name: 'E-Prix de Londres',   circuit: 'ExCeL London',      date: '25 Juil 2026', isoDate: '2026-07-25', flag: 'GB', classes: 'Formula E Gen3 Evo' },
  ],
};

export async function fetchF1CalendarForMonth(ym) {
  const year = String(ym || TODAY_ISO).slice(0, 4);
  const cacheId = `jolpica:f1:sched:${year}`;
  let races = await getCache(cacheId);

  if (!races) {
    try {
      const res = await fetch(`https://api.jolpi.ca/ergast/f1/${year}.json`);
      if (res.ok) {
        const data = await res.json();
        races = data?.MRData?.RaceTable?.Races || [];
        if (races.length > 0) await setCache(cacheId, races, 24 * 3600 * 1000);
      }
    } catch {
      races = [];
    }
  }

  return (races || [])
    .filter((r) => String(r.date || '').startsWith(ym))
    .map((r) => {
      const dt = r.date || '';
      const status = dt < TODAY_ISO ? 'finished' : dt === TODAY_ISO ? 'live' : 'scheduled';
      return {
        id: `f1cal:${year}:${r.round}`,
        rawId: `${year}-${r.round}`,
        sportId: 'formula1',
        leagueId: 1,
        leagueName: 'Formule 1',
        date: dt,
        dateTime: r.time ? `${dt}T${r.time}` : `${dt}T14:00:00Z`,
        status,
        clock: status === 'finished' ? 'Terminé' : (r.time ? r.time.slice(0, 5) : `Manche ${r.round}`),
        venue: r.Circuit?.circuitName || '',
        round: `Manche ${r.round}`,
        displayType: 'race',
        title: r.raceName || 'Grand Prix F1',
        home: { name: r.raceName || 'Grand Prix F1', score: '' },
        away: { name: r.Circuit?.circuitName || '', score: '' },
      };
    });
}

export function getStaticMotorsportCalendarEvents(ym) {
  const out = [];
  const pushRace = (prefix, leagueName, colorLabel, r, seriesId) => {
    if (!r.isoDate || !r.isoDate.startsWith(ym)) return;
    const status = r.isoDate < TODAY_ISO ? 'finished' : r.isoDate === TODAY_ISO ? 'live' : 'scheduled';
    out.push({
      id: `${prefix}:${r.isoDate}:${r.name}`,
      sportId: 'formula1',
      leagueId: 1,
      leagueName,
      seriesId,
      date: r.isoDate,
      dateTime: `${r.isoDate}T12:00:00Z`,
      status,
      clock: status === 'finished' ? 'Terminé' : (r.date || colorLabel),
      venue: r.circuit || '',
      round: r.rd ? `Manche ${r.rd}` : (r.type || leagueName),
      classes: r.classes || '',
      displayType: 'race',
      title: r.name,
      home: { name: r.name, score: '' },
      away: { name: r.circuit || '', score: '' },
    });
  };

  WEC_2026_DATA.calendar.forEach((r) => pushRace('wec26', 'FIA WEC', 'WEC', r, 'wec'));
  WEC_2026_DATA.calendar2027.forEach((r) => pushRace('wec27', 'FIA WEC 2027', 'WEC 2027', r, 'wec'));
  IMSA_2026_DATA.calendar.forEach((r) => pushRace('imsa', 'IMSA WeatherTech', 'IMSA', r, 'imsa'));
  ELMS_2026_DATA.calendar.forEach((r) => pushRace('elms', 'ELMS', 'ELMS', r, 'elms'));
  ALMS_2026_DATA.calendar.forEach((r) => pushRace('alms', 'ALMS', 'ALMS', r, 'alms'));
  GTWC_2026_DATA.calendar.forEach((r) => pushRace('gtwc', 'GT World Challenge', 'GTWC', r, 'gtwc'));
  EXTRA_MOTORSPORT_CALENDARS.motogp.forEach((r) => pushRace('motogp', 'MotoGP', 'MotoGP', r, 'motogp'));
  EXTRA_MOTORSPORT_CALENDARS.formulae.forEach((r) => pushRace('fe', 'Formula E', 'Formula E', r, 'formulae'));
  return out;
}


async function fetchTimeoutMs(url, ms = 3500) {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), ms);
  try { return await fetch(url, { signal: c.signal }); }
  finally { clearTimeout(t); }
}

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

  if (state.autoSeries === 'wec' && (force || !state.wecMotoDb)) {
    try {
      const yr = state.autoSeason || '2026';
      const cdn = `https://cdn.jsdelivr.net/gh/vishwapramuditha/moto-db@main/data/wec/${encodeURIComponent(yr)}`;
      const [schR, stR] = await Promise.allSettled([
        fetchTimeoutMs(`${cdn}/schedule.json`, 4500),
        fetchTimeoutMs(`${cdn}/standings.json`, 4500),
      ]);
      const schedule = schR.status === 'fulfilled' && schR.value.ok ? await schR.value.json() : null;
      const standings = stR.status === 'fulfilled' && stR.value.ok ? await stR.value.json() : null;
      if (schedule || standings) state.wecMotoDb = { season: yr, schedule, standings };
    } catch {}
  }

  if (['wec', 'imsa', 'elms', 'alms'].includes(state.autoSeries) && (force || !state.wecLiveData)) {
    try {
      const workerBase = (state.apiConfig.workerUrl || '').trim().replace(/\/+$/, '');
      const owecKey = (state.apiConfig.openwecKey || '').trim();
      const target = workerBase ? `${workerBase}/openwec/v1/sessions/latest` : 'https://api.openwec.com/v1/sessions/latest';
      const headers = owecKey ? { 'x-api-key': owecKey } : {};
      const r = await fetch(target, { headers });
      if (r.ok) state.wecLiveData = await r.json();
    } catch {}
  }

  if (state.autoSeries === 'nascar' && (force || !state.nascarLive)) {
    try {
      const r = await fetchTimeoutMs('https://site.api.espn.com/apis/site/v2/sports/racing/nascar-premier/scoreboard');
      if (r.ok) state.nascarLive = await r.json();
    } catch {}
  }
}
