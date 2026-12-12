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
  'red bull':     { bg: '#1E3A8A', abbr: 'RBR', label: 'Red Bull',      logo: `${CAR_LOGOS_CDN}/red-bull.png`, fallbackLogo: '' },
  williams:       { bg: '#0284C7', abbr: 'WIL', label: 'Williams',      logo: '', fallbackLogo: '' },
  haas:           { bg: '#64748B', abbr: 'HAA', label: 'Haas',          logo: '', fallbackLogo: '' },
  audi:           { bg: '#B91C1C', abbr: 'AUD', label: 'Audi',          logo: `${F1_LOGOS_DIR}/Audi.png`, wecLogo: `${WEC_PACK_DIR}/car_audi.png`, fallbackLogo: `${CAR_LOGOS_CDN}/audi.png` },
  sauber:         { bg: '#16A34A', abbr: 'SAU', label: 'Sauber',        logo: '', fallbackLogo: '' },
  'racing bulls': { bg: '#2563EB', abbr: 'RB',  label: 'Racing Bulls',  logo: '', fallbackLogo: '' },
  oreca:          { bg: '#3B82F6', abbr: 'ORE', label: 'ORECA',         logo: `${WEC_PACK_DIR}/car_oreca.png`, fallbackLogo: '' },
  ligier:         { bg: '#2563EB', abbr: 'LIG', label: 'Ligier',        logo: `${WEC_PACK_DIR}/car_ligier.png`, fallbackLogo: '' },
  dallara:        { bg: '#1E40AF', abbr: 'DAL', label: 'Dallara',       logo: `${F1_LOGOS_DIR}/Dallara.png`, fallbackLogo: '' },
  ducati:         { bg: '#DC2626', abbr: 'DUC', label: 'Ducati',        logo: '', fallbackLogo: '' },
  yamaha:         { bg: '#2563EB', abbr: 'YAM', label: 'Yamaha',        logo: '', fallbackLogo: '' },
  aprilia:        { bg: '#16A34A', abbr: 'APR', label: 'Aprilia',       logo: '', fallbackLogo: '' },
  ktm:            { bg: '#F97316', abbr: 'KTM', label: 'KTM',           logo: `${F1_LOGOS_DIR}/KTM.png`, fallbackLogo: '' },
  honda:          { bg: '#EF4444', abbr: 'HON', label: 'Honda',         logo: `${F1_LOGOS_DIR}/Honda.png`, fallbackLogo: `${CAR_LOGOS_CDN}/honda.png` },
  nissan:         { bg: '#DC2626', abbr: 'NIS', label: 'Nissan',        logo: `${F1_LOGOS_DIR}/Nissan.png`, fallbackLogo: `${CAR_LOGOS_CDN}/nissan.png` },
  jaguar:         { bg: '#0F172A', abbr: 'JAG', label: 'Jaguar',        logo: `${F1_LOGOS_DIR}/Jaguar.png`, fallbackLogo: `${CAR_LOGOS_CDN}/jaguar.png` },
  genesis:        { bg: '#1E293B', abbr: 'GEN', label: 'Genesis',       logo: `${CAR_LOGOS_CDN}/genesis.png`, fallbackLogo: '' },
  lexus:          { bg: '#475569', abbr: 'LEX', label: 'Lexus',         logo: `${F1_LOGOS_DIR}/Lexus.png`, fallbackLogo: `${CAR_LOGOS_CDN}/lexus.png` },
  maserati:       { bg: '#0369A1', abbr: 'MAS', label: 'Maserati',      logo: `${F1_LOGOS_DIR}/Maserati.png`, fallbackLogo: `${CAR_LOGOS_CDN}/maserati.png` },
  glickenhaus:    { bg: '#0EA5E9', abbr: 'GLK', label: 'Glickenhaus',   logo: `${F1_LOGOS_DIR}/Glickenhaus.png`, fallbackLogo: '' },
  cadillac_gt:    { bg: '#F59E0B', abbr: 'CAD', label: 'Cadillac',      logo: `${F1_LOGOS_DIR}/Cadillac.png`, fallbackLogo: '' },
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
