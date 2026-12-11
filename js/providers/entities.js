import { getService } from '../core/config.js';
import { state } from '../core/state.js';
import { normalizeText } from '../core/utils.js';

const BRAND_CDN = 'https://cdn.jsdelivr.net/gh/vehiclespecs/brand-logos@main/logos';
const CAR_LOGOS_CDN = 'https://cdn.jsdelivr.net/gh/filippofilip95/car-logos-dataset@master/logos/thumb';

const CONSTRUCTOR_COLORS = {
  ferrari:        { bg: '#DC2626', abbr: 'FER', label: 'Ferrari',       logo: `${CAR_LOGOS_CDN}/ferrari.png` },
  porsche:        { bg: '#EAB308', abbr: 'POR', label: 'Porsche',       logo: `${CAR_LOGOS_CDN}/porsche.png` },
  toyota:         { bg: '#EF4444', abbr: 'TOY', label: 'Toyota',        logo: `${CAR_LOGOS_CDN}/toyota.png` },
  bmw:            { bg: '#2563EB', abbr: 'BMW', label: 'BMW M',         logo: `${CAR_LOGOS_CDN}/bmw.png` },
  alpine:         { bg: '#3B82F6', abbr: 'ALP', label: 'Alpine',        logo: `${CAR_LOGOS_CDN}/alpine.png` },
  peugeot:        { bg: '#10B981', abbr: 'PEU', label: 'Peugeot',       logo: `${CAR_LOGOS_CDN}/peugeot.png` },
  cadillac:       { bg: '#F59E0B', abbr: 'CAD', label: 'Cadillac',      logo: `${CAR_LOGOS_CDN}/cadillac.png` },
  aston:          { bg: '#059669', abbr: 'AST', label: 'Aston Martin',  logo: `${CAR_LOGOS_CDN}/aston-martin.png` },
  acura:          { bg: '#DC2626', abbr: 'ACU', label: 'Acura',         logo: `${CAR_LOGOS_CDN}/acura.png` },
  corvette:       { bg: '#EAB308', abbr: 'COR', label: 'Corvette',      logo: `${CAR_LOGOS_CDN}/corvette.png` },
  chevrolet:      { bg: '#EAB308', abbr: 'CHV', label: 'Chevrolet',     logo: `${CAR_LOGOS_CDN}/chevrolet.png` },
  lamborghini:    { bg: '#84CC16', abbr: 'LAM', label: 'Lamborghini',   logo: `${CAR_LOGOS_CDN}/lamborghini.png` },
  ford:           { bg: '#1D4ED8', abbr: 'FRD', label: 'Ford',          logo: `${CAR_LOGOS_CDN}/ford.png` },
  mercedes:       { bg: '#14B8A6', abbr: 'MER', label: 'Mercedes',      logo: `${CAR_LOGOS_CDN}/mercedes-benz.png` },
  mclaren:        { bg: '#F97316', abbr: 'MCL', label: 'McLaren',       logo: `${CAR_LOGOS_CDN}/mclaren.png` },
  'red bull':     { bg: '#1E3A8A', abbr: 'RBR', label: 'Red Bull',      logo: `${CAR_LOGOS_CDN}/red-bull.png` },
  williams:       { bg: '#0284C7', abbr: 'WIL', label: 'Williams',      logo: '' },
  haas:           { bg: '#64748B', abbr: 'HAA', label: 'Haas',          logo: '' },
  audi:           { bg: '#B91C1C', abbr: 'AUD', label: 'Audi',          logo: `${CAR_LOGOS_CDN}/audi.png` },
  sauber:         { bg: '#16A34A', abbr: 'SAU', label: 'Sauber',        logo: '' },
  'racing bulls': { bg: '#2563EB', abbr: 'RB',  label: 'Racing Bulls',  logo: '' },
  oreca:          { bg: '#3B82F6', abbr: 'ORE', label: 'ORECA',         logo: '' },
  ligier:         { bg: '#2563EB', abbr: 'LIG', label: 'Ligier',        logo: '' },
  ducati:         { bg: '#DC2626', abbr: 'DUC', label: 'Ducati',        logo: '' },
  yamaha:         { bg: '#2563EB', abbr: 'YAM', label: 'Yamaha',        logo: '' },
  aprilia:        { bg: '#16A34A', abbr: 'APR', label: 'Aprilia',       logo: '' },
  ktm:            { bg: '#F97316', abbr: 'KTM', label: 'KTM',           logo: '' },
  honda:          { bg: '#EF4444', abbr: 'HON', label: 'Honda',         logo: `${CAR_LOGOS_CDN}/honda.png` },
  nissan:         { bg: '#DC2626', abbr: 'NIS', label: 'Nissan',        logo: `${CAR_LOGOS_CDN}/nissan.png` },
  jaguar:         { bg: '#0F172A', abbr: 'JAG', label: 'Jaguar',        logo: `${CAR_LOGOS_CDN}/jaguar.png` },
  genesis:        { bg: '#1E293B', abbr: 'GEN', label: 'Genesis',       logo: `${CAR_LOGOS_CDN}/genesis.png` },
  lexus:          { bg: '#475569', abbr: 'LEX', label: 'Lexus',         logo: `${CAR_LOGOS_CDN}/lexus.png` },
  maserati:       { bg: '#0369A1', abbr: 'MAS', label: 'Maserati',      logo: `${CAR_LOGOS_CDN}/maserati.png` },
};

export const COMPETITION_LOGOS = {
  f1: 'assets/logos/f1-logo.png',
  f1Icon: 'assets/logos/f1-icon.png',
  wec: 'assets/logos/wec.png',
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
  return { bg: '#475569', abbr: clean.slice(0, 3).toUpperCase() || 'TM', label: clean, logo: '' };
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
