import { getService } from '../core/config.js';
import { state } from '../core/state.js';
import { normalizeText } from '../core/utils.js';

const F1_LOGOS_DIR = 'assets/logos/F1';
const WEC_PACK_DIR = 'assets/logos/WEC/WEC Leaderboard Multi Screen';
const CAR_LOGOS_CDN = 'https://cdn.jsdelivr.net/gh/filippofilip95/car-logos-dataset@master/logos/thumb';

export const WEC_PACK_ASSETS = {
  main: `${WEC_PACK_DIR}/WEC_Main.png`,
  multiMain: `${WEC_PACK_DIR}/Multimain.png`,
  pit: `${WEC_PACK_DIR}/pit.png`,
  safetyCar: `${WEC_PACK_DIR}/safetycar.png`,
  checkered: `${WEC_PACK_DIR}/checkered1.png`,
  classHypercar: `${WEC_PACK_DIR}/classhypercar.png`,
  classLmp2: `${WEC_PACK_DIR}/classlmp2.png`,
  classLmgt3: `${WEC_PACK_DIR}/classlmgt3.png`,
  classLmgte: `${WEC_PACK_DIR}/classlmgte.png`,
};

const CONSTRUCTOR_COLORS = {
  ferrari:        { bg: '#DC2626', abbr: 'FER', label: 'Ferrari',       logo: `${F1_LOGOS_DIR}/Ferrari.png`, fallbackLogo: `${CAR_LOGOS_CDN}/ferrari.png` },
  porsche:        { bg: '#EAB308', abbr: 'POR', label: 'Porsche',       logo: `${F1_LOGOS_DIR}/Porsche.png`, wecLogo: `${WEC_PACK_DIR}/car_porsche.png`, fallbackLogo: `${CAR_LOGOS_CDN}/porsche.png` },
  toyota:         { bg: '#EF4444', abbr: 'TOY', label: 'Toyota',        logo: `${F1_LOGOS_DIR}/Toyota.png`, fallbackLogo: `${CAR_LOGOS_CDN}/toyota.png` },
  bmw:            { bg: '#2563EB', abbr: 'BMW', label: 'BMW M',         logo: `${F1_LOGOS_DIR}/BMW.png`, wecLogo: `${WEC_PACK_DIR}/car_bmw.png`, fallbackLogo: `${CAR_LOGOS_CDN}/bmw.png` },
  alpine:         { bg: '#3B82F6', abbr: 'ALP', label: 'Alpine',        logo: `${F1_LOGOS_DIR}/Alpine.png`, wecLogo: `${WEC_PACK_DIR}/car_alpine.png`, fallbackLogo: `${CAR_LOGOS_CDN}/alpine.png` },
  peugeot:        { bg: '#10B981', abbr: 'PEU', label: 'Peugeot',       logo: `${F1_LOGOS_DIR}/Peugeot.png`, fallbackLogo: `${CAR_LOGOS_CDN}/peugeot.png` },
  cadillac:       { bg: '#F59E0B', abbr: 'CAD', label: 'Cadillac',      logo: `${F1_LOGOS_DIR}/Cadillac.png`, wecLogo: `${WEC_PACK_DIR}/car_cadillac.png`, fallbackLogo: `${CAR_LOGOS_CDN}/cadillac.png` },
  aston:          { bg: '#059669', abbr: 'AST', label: 'Aston Martin',  logo: `${F1_LOGOS_DIR}/AstonMartin.png`, wecLogo: `${WEC_PACK_DIR}/car_astonmartin.png`, fallbackLogo: `${CAR_LOGOS_CDN}/aston-martin.png` },
  acura:          { bg: '#DC2626', abbr: 'ACU', label: 'Acura',         logo: `${F1_LOGOS_DIR}/Acura.png`, fallbackLogo: `${CAR_LOGOS_CDN}/acura.png` },
  corvette:       { bg: '#EAB308', abbr: 'COR', label: 'Corvette',      logo: `${F1_LOGOS_DIR}/Corvette.png`, wecLogo: `${WEC_PACK_DIR}/car_chevrolet.png`, fallbackLogo: `${CAR_LOGOS_CDN}/corvette.png` },
  chevrolet:      { bg: '#EAB308', abbr: 'CHV', label: 'Chevrolet',     logo: `${F1_LOGOS_DIR}/Chevrolet.png`, wecLogo: `${WEC_PACK_DIR}/car_chevrolet.png`, fallbackLogo: `${CAR_LOGOS_CDN}/chevrolet.png` },
  lamborghini:    { bg: '#84CC16', abbr: 'LAM', label: 'Lamborghini',   logo: `${F1_LOGOS_DIR}/Lamborghini.png`, wecLogo: `${WEC_PACK_DIR}/car_lamborghini.png`, fallbackLogo: `${CAR_LOGOS_CDN}/lamborghini.png` },
  ford:           { bg: '#1D4ED8', abbr: 'FRD', label: 'Ford',          logo: `${F1_LOGOS_DIR}/Ford.png`, fallbackLogo: `${CAR_LOGOS_CDN}/ford.png` },
  mercedes:       { bg: '#14B8A6', abbr: 'MER', label: 'Mercedes',      logo: `${F1_LOGOS_DIR}/MercedesBenz.png`, wecLogo: `${WEC_PACK_DIR}/car_mercedes.png`, fallbackLogo: `${CAR_LOGOS_CDN}/mercedes-benz.png` },
  mclaren:        { bg: '#F97316', abbr: 'MCL', label: 'McLaren',       logo: `${F1_LOGOS_DIR}/Mclaren.png`, wecLogo: `${WEC_PACK_DIR}/car_mclaren.png`, fallbackLogo: `${CAR_LOGOS_CDN}/mclaren.png` },
  'red bull':     { bg: '#1E3A8A', abbr: 'RBR', label: 'Red Bull',      logo: 'data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2064%2040%22%3E%3Crect%20width%3D%2264%22%20height%3D%2240%22%20rx%3D%226%22%20fill%3D%22%23061D42%22/%3E%3Ccircle%20cx%3D%2232%22%20cy%3D%2220%22%20r%3D%2211%22%20fill%3D%22%23FACC15%22/%3E%3Cpath%20d%3D%22M10%2018%20L28%2014%20L24%2022%20L12%2024%20Z%22%20fill%3D%22%23E10600%22/%3E%3Cpath%20d%3D%22M54%2018%20L36%2014%20L40%2022%20L52%2024%20Z%22%20fill%3D%22%23E10600%22/%3E%3Ctext%20x%3D%2232%22%20y%3D%2236%22%20text-anchor%3D%22middle%22%20font-family%3D%22Arial%2Csans-serif%22%20font-weight%3D%22900%22%20font-size%3D%228%22%20fill%3D%22%23FFFFFF%22%3ERBR%3C/text%3E%3C/svg%3E', fallbackLogo: '' },
  williams:       { bg: '#0284C7', abbr: 'WIL', label: 'Williams',      logo: 'data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2064%2040%22%3E%3Crect%20width%3D%2264%22%20height%3D%2240%22%20rx%3D%226%22%20fill%3D%22%23041E42%22/%3E%3Cpath%20d%3D%22M10%2010%20L18%2030%20L26%2014%20L34%2030%20L42%2010%20L36%2010%20L32%2021%20L26%2010%20L20%2021%20L16%2010%20Z%22%20fill%3D%22%2300A3E0%22/%3E%3Cpath%20d%3D%22M44%2010%20L54%2010%20L46%2030%20L38%2030%20Z%22%20fill%3D%22%23FFFFFF%22%20opacity%3D%220.9%22/%3E%3C/svg%3E', fallbackLogo: '' },
  haas:           { bg: '#64748B', abbr: 'HAA', label: 'Haas',          logo: 'data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2064%2040%22%3E%3Crect%20width%3D%2264%22%20height%3D%2240%22%20rx%3D%226%22%20fill%3D%22%231E293B%22/%3E%3Cpath%20d%3D%22M14%208%20H24%20V16%20H40%20V8%20H50%20V32%20H40%20V23%20H24%20V32%20H14%20Z%22%20fill%3D%22%23E10600%22/%3E%3Cpath%20d%3D%22M16%2010%20H22%20V30%20H16%20Z%22%20fill%3D%22%23FFFFFF%22%20opacity%3D%220.25%22/%3E%3C/svg%3E', fallbackLogo: '' },
  audi:           { bg: '#B91C1C', abbr: 'AUD', label: 'Audi',          logo: `${F1_LOGOS_DIR}/Audi.png`, wecLogo: `${WEC_PACK_DIR}/car_audi.png`, fallbackLogo: `${CAR_LOGOS_CDN}/audi.png` },
  sauber:         { bg: '#16A34A', abbr: 'SAU', label: 'Sauber',        logo: 'data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2064%2040%22%3E%3Crect%20width%3D%2264%22%20height%3D%2240%22%20rx%3D%226%22%20fill%3D%22%23052E16%22/%3E%3Ctext%20x%3D%2232%22%20y%3D%2227%22%20text-anchor%3D%22middle%22%20font-family%3D%22Arial%2Csans-serif%22%20font-weight%3D%22900%22%20font-size%3D%2218%22%20fill%3D%22%2353FC18%22%3EKICK%3C/text%3E%3C/svg%3E', fallbackLogo: '' },
  'racing bulls': { bg: '#2563EB', abbr: 'RB',  label: 'Racing Bulls',  logo: 'data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2064%2040%22%3E%3Crect%20width%3D%2264%22%20height%3D%2240%22%20rx%3D%226%22%20fill%3D%22%231D4ED8%22/%3E%3Ctext%20x%3D%2232%22%20y%3D%2225%22%20text-anchor%3D%22middle%22%20font-family%3D%22Arial%2Csans-serif%22%20font-weight%3D%22900%22%20font-style%3D%22italic%22%20font-size%3D%2216%22%20fill%3D%22%23FFFFFF%22%3EVCARB%3C/text%3E%3C/svg%3E', fallbackLogo: '' },
  rb:             { bg: '#2563EB', abbr: 'RB',  label: 'Racing Bulls',  logo: 'data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2064%2040%22%3E%3Crect%20width%3D%2264%22%20height%3D%2240%22%20rx%3D%226%22%20fill%3D%22%231D4ED8%22/%3E%3Ctext%20x%3D%2232%22%20y%3D%2225%22%20text-anchor%3D%22middle%22%20font-family%3D%22Arial%2Csans-serif%22%20font-weight%3D%22900%22%20font-style%3D%22italic%22%20font-size%3D%2216%22%20fill%3D%22%23FFFFFF%22%3EVCARB%3C/text%3E%3C/svg%3E', fallbackLogo: '' },
  oreca:          { bg: '#3B82F6', abbr: 'ORE', label: 'ORECA',         logo: `${WEC_PACK_DIR}/car_oreca.png`, fallbackLogo: 'data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2064%2040%22%3E%3Crect%20width%3D%2264%22%20height%3D%2240%22%20rx%3D%226%22%20fill%3D%22%231E3A8A%22/%3E%3Ctext%20x%3D%2232%22%20y%3D%2225%22%20text-anchor%3D%22middle%22%20font-family%3D%22Arial%2Csans-serif%22%20font-weight%3D%22900%22%20font-style%3D%22italic%22%20font-size%3D%2213%22%20fill%3D%22%2338BDF8%22%3EORECA%3C/text%3E%3C/svg%3E' },
  ligier:         { bg: '#2563EB', abbr: 'LIG', label: 'Ligier',        logo: `${WEC_PACK_DIR}/car_ligier.png`, fallbackLogo: '' },
  dallara:        { bg: '#1E40AF', abbr: 'DAL', label: 'Dallara',       logo: `${F1_LOGOS_DIR}/Dallara.png`, fallbackLogo: '' },
  ducati:         { bg: '#DC2626', abbr: 'DUC', label: 'Ducati',        logo: 'data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2048%2052%22%3E%3Cpath%20d%3D%22M6%206%20H42%20V28%20C42%2040%2024%2048%2024%2048%20C24%2048%206%2040%206%2028%20Z%22%20fill%3D%22%23DC2626%22%20stroke%3D%22%23FFFFFF%22%20stroke-width%3D%222.5%22/%3E%3Cpath%20d%3D%22M12%2024%20C20%2018%2032%2016%2038%2014%20C34%2022%2024%2028%2012%2030%20Z%22%20fill%3D%22%23FFFFFF%22/%3E%3C/svg%3E', fallbackLogo: '' },
  yamaha:         { bg: '#2563EB', abbr: 'YAM', label: 'Yamaha',        logo: 'data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2048%2048%22%3E%3Ccircle%20cx%3D%2224%22%20cy%3D%2224%22%20r%3D%2221%22%20fill%3D%22%231D4ED8%22%20stroke%3D%22%23FFFFFF%22%20stroke-width%3D%222%22/%3E%3Cpath%20d%3D%22M24%208%20V38%20M13%2015%20L35%2031%20M35%2015%20L13%2031%22%20stroke%3D%22%23FFFFFF%22%20stroke-width%3D%223%22%20stroke-linecap%3D%22round%22/%3E%3C/svg%3E', fallbackLogo: '' },
  aprilia:        { bg: '#16A34A', abbr: 'APR', label: 'Aprilia',       logo: 'data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2064%2040%22%3E%3Crect%20width%3D%2264%22%20height%3D%2240%22%20rx%3D%226%22%20fill%3D%22%2309090B%22/%3E%3Crect%20x%3D%220%22%20y%3D%2232%22%20width%3D%2221%22%20height%3D%228%22%20fill%3D%22%2316A34A%22/%3E%3Crect%20x%3D%2221%22%20y%3D%2232%22%20width%3D%2222%22%20height%3D%228%22%20fill%3D%22%23FFFFFF%22/%3E%3Crect%20x%3D%2243%22%20y%3D%2232%22%20width%3D%2221%22%20height%3D%228%22%20fill%3D%22%23DC2626%22/%3E%3Ctext%20x%3D%2232%22%20y%3D%2224%22%20text-anchor%3D%22middle%22%20font-family%3D%22Arial%2Csans-serif%22%20font-weight%3D%22900%22%20font-style%3D%22italic%22%20font-size%3D%2214%22%20fill%3D%22%23FFFFFF%22%3Eaprilia%3C/text%3E%3C/svg%3E', fallbackLogo: '' },
  ktm:            { bg: '#F97316', abbr: 'KTM', label: 'KTM',           logo: `${F1_LOGOS_DIR}/KTM.png`, fallbackLogo: '' },
  honda:          { bg: '#EF4444', abbr: 'HON', label: 'Honda',         logo: `${F1_LOGOS_DIR}/Honda.png`, fallbackLogo: `${CAR_LOGOS_CDN}/honda.png` },
  nissan:         { bg: '#DC2626', abbr: 'NIS', label: 'Nissan',        logo: `${F1_LOGOS_DIR}/Nissan.png`, fallbackLogo: `${CAR_LOGOS_CDN}/nissan.png` },
  jaguar:         { bg: '#0F172A', abbr: 'JAG', label: 'Jaguar',        logo: `${F1_LOGOS_DIR}/Jaguar.png`, fallbackLogo: `${CAR_LOGOS_CDN}/jaguar.png` },
  genesis:        { bg: '#1E293B', abbr: 'GEN', label: 'Genesis',       logo: `${CAR_LOGOS_CDN}/genesis.png`, fallbackLogo: '' },
  lexus:          { bg: '#475569', abbr: 'LEX', label: 'Lexus',         logo: `${F1_LOGOS_DIR}/Lexus.png`, fallbackLogo: `${CAR_LOGOS_CDN}/lexus.png` },
  maserati:       { bg: '#0369A1', abbr: 'MAS', label: 'Maserati',      logo: `${F1_LOGOS_DIR}/Maserati.png`, fallbackLogo: `${CAR_LOGOS_CDN}/maserati.png` },
  glickenhaus:    { bg: '#0EA5E9', abbr: 'GLK', label: 'Glickenhaus',   logo: `${F1_LOGOS_DIR}/Glickenhaus.png`, fallbackLogo: '' },
  cadillac_gt:    { bg: '#F59E0B', abbr: 'CAD', label: 'Cadillac',      logo: `${F1_LOGOS_DIR}/Cadillac.png`, fallbackLogo: '' },
  'ds penske':    { bg: '#F59E0B', abbr: 'DS',  label: 'DS Penske',     logo: 'data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2064%2040%22%3E%3Crect%20width%3D%2264%22%20height%3D%2240%22%20rx%3D%226%22%20fill%3D%22%230F172A%22/%3E%3Ctext%20x%3D%2232%22%20y%3D%2227%22%20text-anchor%3D%22middle%22%20font-family%3D%22Georgia%2Cserif%22%20font-weight%3D%22900%22%20font-size%3D%2220%22%20fill%3D%22%23F59E0B%22%3EDS%3C/text%3E%3C/svg%3E', fallbackLogo: '' },
  cupra:          { bg: '#D97706', abbr: 'CUP', label: 'Cupra Kiro',    logo: 'data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2048%2048%22%3E%3Crect%20width%3D%2248%22%20height%3D%2248%22%20rx%3D%228%22%20fill%3D%22%230F172A%22/%3E%3Cpath%20d%3D%22M12%2014%20L24%2034%20L36%2014%20L30%2022%20L24%2014%20L18%2022%20Z%22%20fill%3D%22%23D97706%22/%3E%3C/svg%3E', fallbackLogo: '' },
  mahindra:       { bg: '#B91C1C', abbr: 'MAH', label: 'Mahindra',      logo: 'data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2064%2040%22%3E%3Crect%20width%3D%2264%22%20height%3D%2240%22%20rx%3D%226%22%20fill%3D%22%23B91C1C%22/%3E%3Cpath%20d%3D%22M12%2028%20L20%2012%20L32%2024%20L44%2012%20L52%2028%22%20fill%3D%22none%22%20stroke%3D%22%23FFFFFF%22%20stroke-width%3D%224%22%20stroke-linejoin%3D%22round%22/%3E%3C/svg%3E', fallbackLogo: '' },
  envision:       { bg: '#059669', abbr: 'ENV', label: 'Envision',      logo: 'data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2048%2048%22%3E%3Ccircle%20cx%3D%2224%22%20cy%3D%2224%22%20r%3D%2220%22%20fill%3D%22%23059669%22/%3E%3Cpath%20d%3D%22M14%2024%20A10%2010%200%201%201%2024%2034%22%20fill%3D%22none%22%20stroke%3D%22%23FFFFFF%22%20stroke-width%3D%224%22%20stroke-linecap%3D%22round%22/%3E%3C/svg%3E', fallbackLogo: '' },
  andretti:       { bg: '#DC2626', abbr: 'AND', label: 'Andretti',      logo: 'data:image/svg+xml;utf8,%3Csvg%20xmlns%3D%22http%3A//www.w3.org/2000/svg%22%20viewBox%3D%220%200%2064%2040%22%3E%3Crect%20width%3D%2264%22%20height%3D%2240%22%20rx%3D%226%22%20fill%3D%22%23DC2626%22/%3E%3Ctext%20x%3D%2232%22%20y%3D%2227%22%20text-anchor%3D%22middle%22%20font-family%3D%22Arial%2Csans-serif%22%20font-weight%3D%22900%22%20font-style%3D%22italic%22%20font-size%3D%2218%22%20fill%3D%22%23FFFFFF%22%3EAND%3C/text%3E%3C/svg%3E', fallbackLogo: '' },
};

export const COMPETITION_LOGOS = {
  f1: `${F1_LOGOS_DIR}/F1.png`,
  f1Red: `${F1_LOGOS_DIR}/F1red.png`,
  f1Icon: 'assets/logos/f1-icon.png',
  wec: `${WEC_PACK_DIR}/WEC_Main.png`,
  elms: 'assets/logos/elms.png',
  alms: 'assets/logos/alms.jpg',
  imsa: 'assets/logos/imsa.png',
  formulae: 'assets/logos/formula-e.png',
  gtwc: 'assets/logos/gtwc.svg',
  motogp: 'assets/logos/motogp.png',
};

export function getConstructorMeta(teamOrChassis = '') {
  const norm = normalizeText(teamOrChassis);
  for (const [key, meta] of Object.entries(CONSTRUCTOR_COLORS)) {
    if (norm.includes(key)) return meta;
  }
  const clean = String(teamOrChassis || 'TM').trim();
  return { bg: '#475569', abbr: clean.slice(0, 3).toUpperCase() || 'TM', label: clean, logo: '', fallbackLogo: '' };
}

export function findOpenF1DriverMeta(driverName, driverCode = '') {
  const drivers = state.f1DriversList || [];
  if (drivers.length === 0) return null;
  const normName = normalizeText(driverName);
  const normCode = normalizeText(driverCode);
  return drivers.find((d) => {
    const fn = normalizeText(d.full_name || d.broadcast_name || '');
    const ln = normalizeText(d.last_name || '');
    const acr = normalizeText(d.name_acronym || '');
    return (normCode && acr === normCode) || (normName && (fn === normName || (ln && normName.includes(ln))));
  }) || null;
}

export function getServiceLabel(sportId) {
  return getService(sportId).name;
}
