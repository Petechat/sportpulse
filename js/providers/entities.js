import { getService } from '../core/config.js';
import { state } from '../core/state.js';
import { normalizeText } from '../core/utils.js';

const CONSTRUCTOR_COLORS = {
  ferrari:        { bg: '#DC2626', abbr: 'FER', label: 'Ferrari' },
  porsche:        { bg: '#EAB308', abbr: 'POR', label: 'Porsche' },
  toyota:         { bg: '#EF4444', abbr: 'TOY', label: 'Toyota' },
  bmw:            { bg: '#2563EB', abbr: 'BMW', label: 'BMW M' },
  alpine:         { bg: '#3B82F6', abbr: 'ALP', label: 'Alpine' },
  peugeot:        { bg: '#10B981', abbr: 'PEU', label: 'Peugeot' },
  cadillac:       { bg: '#F59E0B', abbr: 'CAD', label: 'Cadillac' },
  aston:          { bg: '#059669', abbr: 'AST', label: 'Aston Martin' },
  acura:          { bg: '#DC2626', abbr: 'ACU', label: 'Acura' },
  corvette:       { bg: '#EAB308', abbr: 'COR', label: 'Corvette' },
  lamborghini:    { bg: '#84CC16', abbr: 'LAM', label: 'Lamborghini' },
  ford:           { bg: '#1D4ED8', abbr: 'FRD', label: 'Ford' },
  mercedes:       { bg: '#14B8A6', abbr: 'MER', label: 'Mercedes' },
  mclaren:        { bg: '#F97316', abbr: 'MCL', label: 'McLaren' },
  'red bull':     { bg: '#1E3A8A', abbr: 'RBR', label: 'Red Bull' },
  williams:       { bg: '#0284C7', abbr: 'WIL', label: 'Williams' },
  haas:           { bg: '#64748B', abbr: 'HAA', label: 'Haas' },
  audi:           { bg: '#B91C1C', abbr: 'AUD', label: 'Audi' },
  sauber:         { bg: '#16A34A', abbr: 'SAU', label: 'Sauber' },
  'racing bulls': { bg: '#2563EB', abbr: 'RB',  label: 'Racing Bulls' },
  oreca:          { bg: '#3B82F6', abbr: 'ORE', label: 'ORECA' },
  ligier:         { bg: '#2563EB', abbr: 'LIG', label: 'Ligier' },
  ducati:         { bg: '#DC2626', abbr: 'DUC', label: 'Ducati' },
  yamaha:         { bg: '#2563EB', abbr: 'YAM', label: 'Yamaha' },
  aprilia:        { bg: '#16A34A', abbr: 'APR', label: 'Aprilia' },
  ktm:            { bg: '#F97316', abbr: 'KTM', label: 'KTM' },
  honda:          { bg: '#EF4444', abbr: 'HON', label: 'Honda' },
  nissan:         { bg: '#DC2626', abbr: 'NIS', label: 'Nissan' },
  jaguar:         { bg: '#0F172A', abbr: 'JAG', label: 'Jaguar' },
  chevrolet:      { bg: '#EAB308', abbr: 'CHV', label: 'Chevrolet' },
};

export function getConstructorMeta(teamOrChassis = '') {
  const norm = normalizeText(teamOrChassis);
  for (const [key, meta] of Object.entries(CONSTRUCTOR_COLORS)) {
    if (norm.includes(key)) return meta;
  }
  const clean = String(teamOrChassis || 'TM').trim();
  return { bg: '#475569', abbr: clean.slice(0, 3).toUpperCase() || 'TM', label: clean };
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
