import { state, TODAY_ISO } from '../core/state.js';
import { countryToFlagHtml, escapeHtml, escapeJsStr, formatDateFr } from '../core/utils.js?v=40';
import { findCircuitInfo, hydrateCircuitSvg } from '../providers/circuits.js';
import { renderUnifiedMotorsportLogo } from '../core/motorsport-logos.js';
import { getConstructorMeta } from '../providers/entities.js';
import { fetchF1RoundDetail } from '../providers/f1-history.js';
import { fetchOpenWecLiveSession, fetchOpenWecRoundDetail, fetchOpenWecSessionSwitch } from '../providers/openwec.js?v=40';
import { NASCAR_2026_DATA } from '../providers/motorsport-history.js';
import {
  ALMS_2026_DATA,
  ELMS_2026_DATA,
  GTWC_2026_DATA,
  IMSA_2026_DATA,
  WEC_2026_DATA,
  loadAutoHubData,
} from '../providers/motorsport.js';
import {
  ensureF1DriversAndSeason,
  getNextMotorsportEvent,
  getSeriesCalendar,
  isSeriesSessionActive,
} from '../providers/motorsport-cal.js';
import {
  getSeriesTvTheme,
  renderAlmsTimingTower,
  renderConstructorMini,
  renderDriverPortrait,
  renderElmsTimingTower,
  renderF1BroadcastLive,
  renderFormulaEStandings,
  renderMotorsportMediaButtons,
  renderGtwcTimingTower,
  renderImsaTimingTower,
  renderMotoGpStandings,
  renderNascarStandings,
  renderPastRoundDetailView,
  renderWecTimingTower,
} from './motorsport-tv.js?v=40';

const SERIES_BRANDING = {
  f1: {
    label: 'Formule 1',
    color: '#E10600',
    headerClass: 'border-l-4 border-[#E10600]',
    logoOnlyHtml: renderUnifiedMotorsportLogo('f1', 'h-6 w-auto'),
  },
  wec: {
    label: 'FIA WEC',
    color: '#002B5C',
    headerClass: 'border-l-4 border-[#10B981]',
    logoOnlyHtml: renderUnifiedMotorsportLogo('wec', 'h-6 w-auto'),
  },
  imsa: {
    label: 'IMSA WeatherTech',
    color: '#E31B23',
    headerClass: 'border-l-4 border-[#E31B23]',
    logoOnlyHtml: renderUnifiedMotorsportLogo('imsa', 'h-6 w-auto'),
  },
  elms: {
    label: 'ELMS',
    color: '#2563EB',
    headerClass: 'border-l-4 border-[#2563EB]',
    logoOnlyHtml: renderUnifiedMotorsportLogo('elms', 'h-6 w-auto'),
  },
  alms: {
    label: 'ALMS',
    color: '#1D4ED8',
    headerClass: 'border-l-4 border-[#8B5CF6]',
    logoOnlyHtml: renderUnifiedMotorsportLogo('alms', 'h-6 w-auto'),
  },
  gtwc: {
    label: 'GT World Challenge',
    color: '#E30613',
    headerClass: 'border-l-4 border-[#E30613]',
    logoOnlyHtml: renderUnifiedMotorsportLogo('gtwc', 'h-6 w-auto'),
  },
  motogp: {
    label: 'MotoGP',
    color: '#18181B',
    headerClass: 'border-l-4 border-zinc-400',
    logoOnlyHtml: renderUnifiedMotorsportLogo('motogp', 'h-6 w-auto'),
  },
  formulae: {
    label: 'Formula E',
    color: '#001489',
    headerClass: 'border-l-4 border-[#06B6D4]',
    logoOnlyHtml: renderUnifiedMotorsportLogo('formulae', 'h-6 w-auto'),
  },
  nascar: {
    label: 'NASCAR',
    color: '#EAB308',
    headerClass: 'border-l-4 border-[#FFD659]',
    logoOnlyHtml: renderUnifiedMotorsportLogo('nascar', 'h-6 w-auto'),
  },
};

const EXTRA_SERIES_DRIVERS = {
  formulae: [
    { pos: 1, driver: 'Pascal Wehrlein', team: 'TAG Heuer Porsche', pts: 198, color: '#EAB308' },
    { pos: 2, driver: 'Mitch Evans', team: 'Jaguar TCS Racing', pts: 192, color: '#0F172A' },
    { pos: 3, driver: 'Nick Cassidy', team: 'Jaguar TCS Racing', pts: 176, color: '#0F172A' },
    { pos: 4, driver: 'Oliver Rowland', team: 'Nissan Formula E Team', pts: 156, color: '#DC2626' },
    { pos: 5, driver: 'Jean-Éric Vergne', team: 'DS Penske', pts: 139, color: '#F59E0B' },
    { pos: 6, driver: 'António Félix da Costa', team: 'TAG Heuer Porsche', pts: 134, color: '#EAB308' },
  ],
  motogp: [
    { pos: 1, driver: 'Jorge Martín', team: 'Aprilia Racing', pts: 312, color: '#16A34A' },
    { pos: 2, driver: 'Francesco Bagnaia', team: 'Ducati Lenovo Team', pts: 298, color: '#DC2626' },
    { pos: 3, driver: 'Marc Márquez', team: 'Ducati Lenovo Team', pts: 285, color: '#DC2626' },
    { pos: 4, driver: 'Enea Bastianini', team: 'Red Bull KTM Tech3', pts: 214, color: '#F97316' },
    { pos: 5, driver: 'Fabio Quartararo', team: 'Monster Energy Yamaha', pts: 178, color: '#2563EB' },
  ],
};

function renderVerticalCalendarList(cal, series, yr, accentColor) {
  if (!cal || cal.length === 0) {
    return `<div class="p-8 rounded-3xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark text-center text-xs text-slate-500">Aucune manche disponible pour cette saison.</div>`;
  }

  return `
    <div class="space-y-2.5">
      ${cal.map((c, idx) => {
        const isPast = Boolean(c.isoDate && c.isoDate < TODAY_ISO);
        const isToday = Boolean(c.isoDate && c.isoDate === TODAY_ISO);
        const rd = c.rd || idx + 1;
        if (!window.__spCalItems) window.__spCalItems = [];
        if (idx === 0) window.__spCalItems = [];
        const calItemIdx = window.__spCalItems.length;
        window.__spCalItems.push({
          isPast,
          roundCtx: { series, season: yr, ev: { ...c, rd } },
          circuitEv: {
            title: c.name,
            venue: c.circuit || '',
            leagueName: SERIES_BRANDING[series]?.label || series.toUpperCase(),
            seriesId: series,
            classes: c.classes || '',
            round: `Manche ${rd}`,
            date: c.isoDate || '',
          },
        });

        const sessionsPreview = Array.isArray(c.sessions) && c.sessions.length > 0 ? `
          <div class="flex flex-wrap gap-1.5 mt-2">
            ${c.sessions.map((s) => `
              <span class="px-2 py-0.5 rounded-lg bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark text-[10px] font-bold text-slate-600 dark:text-slate-300">
                ${escapeHtml(s.label)} : <span class="text-blue-500">${escapeHtml(s.timeLocal)}</span>
              </span>
            `).join('')}
          </div>
        ` : '';

        const tvTheme = getSeriesTvTheme(series);
        const sessHtml = Array.isArray(c.sessions) && c.sessions.length > 0 ? `
          <div class="flex flex-wrap gap-1.5 mt-2">
            ${c.sessions.map((s) => `
              <span class="px-2 py-0.5 rounded-lg border text-[10px] font-bold ${tvTheme.pill}">
                ${escapeHtml(s.label)} : <span style="color:${tvTheme.accent}">${escapeHtml(s.timeLocal)}</span>
              </span>
            `).join('')}
          </div>
        ` : '';
        return `
          <div onclick="openCalItem(${calItemIdx})" 
               class="m3-touch cursor-pointer p-3 sm:p-4 rounded-2xl ${tvTheme.card} border ${
                 isToday ? 'ring-2 ring-red-500' : c.highlight ? 'ring-1 ring-amber-400/70' : ''
               } hover:brightness-110 transition flex items-center justify-between gap-2.5 sm:gap-3 shadow-md" style="border-left:4px solid ${tvTheme.accent}">
            <div class="flex items-start gap-2.5 sm:gap-3 min-w-0 flex-1">
              <span class="w-9 h-9 sm:w-10 sm:h-10 rounded-xl font-black text-sm sm:text-base flex items-center justify-center shrink-0 text-white leading-none tabular-nums" style="background:${accentColor}">${escapeHtml(String(rd))}</span>
              <div class="min-w-0 flex-1">
                <div class="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                  <p class="font-black text-xs sm:text-sm truncate">${c.flag ? `<span class="mr-1.5 inline-flex items-center">${countryToFlagHtml(c.flag, 'w-4 h-3')}</span>` : ''}${escapeHtml(c.name)}</p>
                  ${isPast ? `<span class="px-1.5 sm:px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[9px] font-black uppercase">Terminée</span>` : ''}
                  ${isToday ? `<span class="px-1.5 sm:px-2 py-0.5 rounded-full bg-red-500 text-white text-[9px] font-black uppercase animate-pulse">Aujourd'hui</span>` : ''}
                  ${!isPast && !isToday ? `<span class="px-1.5 sm:px-2 py-0.5 rounded-full ${tvTheme.badge} text-[9px] font-black uppercase">À venir</span>` : ''}
                </div>
                <p class="text-[11px] sm:text-xs ${tvTheme.sub} truncate mt-0.5">${escapeHtml(c.circuit || '')}${c.isoDate ? ` • ${escapeHtml(formatDateFr(c.isoDate))}` : (c.date ? ` • ${escapeHtml(c.date)}` : '')}</p>
                ${sessHtml}
              </div>
            </div>
            <div class="flex items-center shrink-0">
              <span class="text-[11px] sm:text-xs font-black" style="color:${tvTheme.accent}">
                <span class="hidden sm:inline">${isPast ? 'Grille & Arrivée' : 'Tracé & horaires'}</span>
                <span class="sm:hidden">${isPast ? 'Détails' : 'Tracé'}</span> →
              </span>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
}

function getOpenWecClassEntries(series, yr, classFilter) {
  const cached = state.openwecStandingsCache?.[`${series}:${yr}`];
  if (!cached || !Array.isArray(cached.entries) || cached.entries.length === 0) return null;
  const cf = String(classFilter || '').trim().toLowerCase();
  if (!cf || cf === 'all') return cached.entries;
  const filtered = cached.entries.filter((r) => {
    const rc = String(r.cls || '').trim().toLowerCase();
    if (!rc) return false;
    if (series === 'wec') {
      if (cf === 'hypercar') return (rc.includes('hyper') || rc.includes('lmh') || rc.includes('lmdh')) && !rc.includes('gt');
      if (cf === 'lmgt3') return rc.includes('gt3') || rc.includes('gte') || rc.includes('gt');
    }
    if (series === 'elms') {
      if (cf === 'lmp2') return rc.includes('lmp2') && !rc.includes('pro') && !rc.includes('am');
      if (cf.includes('pro')) return rc.includes('lmp2') && (rc.includes('pro') || rc.includes('am'));
      if (cf === 'lmp3') return rc.includes('lmp3');
      if (cf === 'lmgt3') return rc.includes('gt3') || rc.includes('gt');
    }
    if (series === 'alms') {
      if (cf === 'gt') return rc === 'gt' || rc.includes('gt3');
      return rc.includes(cf);
    }
    return rc.includes(cf);
  });
  return filtered.length > 0 ? filtered.map((r, i) => ({ ...r, pos: i + 1 })) : null;
}

function renderDriversStandingsTab(series, yr) {
  if (series === 'f1') {
    const drivers = state.f1Jolpica?.drivers || [];
    if (drivers.length === 0) {
      return `<div class="p-8 rounded-3xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark text-center text-xs text-slate-500">Classement pilotes F1 (${yr}) non encore disponible.</div>`;
    }
    return `
      <div class="rounded-3xl bg-[#111319] border border-slate-800 overflow-hidden text-white">
        <div class="px-4 py-3 bg-[#191D28] border-b border-slate-800 flex items-center justify-between">
          <div class="flex items-center gap-2.5">
            ${renderUnifiedMotorsportLogo('f1', 'h-4 w-auto')}
            <span class="font-black text-xs uppercase tracking-wider">Classement Pilotes (${yr})</span>
          </div>
          <span class="text-[10px] font-black text-[#E10600]">JOLPICA F1</span>
        </div>
        <div class="divide-y divide-slate-800/80">
          ${drivers.map((d) => {
            const fullName = `${d.Driver?.givenName || ''} ${d.Driver?.familyName || ''}`.trim();
            const teamName = d.Constructors?.[0]?.name || '';
            const meta = getConstructorMeta(teamName);
            return `
              <div onclick="openAthleteModal('${escapeJsStr(fullName)}', '${escapeJsStr(teamName)}', { series: 'f1', season: '${escapeJsStr(yr)}' })"
                   class="m3-touch cursor-pointer px-4 py-2.5 flex items-center justify-between text-xs hover:bg-white/5 transition">
                <div class="flex items-center gap-2.5 min-w-0">
                  <span class="w-6 font-black text-right tabular-nums ${Number(d.position) <= 3 ? 'text-amber-400' : 'text-slate-400'}">${escapeHtml(d.position)}</span>
                  <span class="w-1 h-6 rounded-full shrink-0" style="background:${meta.bg}"></span>
                  ${renderConstructorMini(teamName, meta.bg)}
                  ${renderDriverPortrait(fullName, d.Driver?.code || '', meta.bg, 'w-8 h-8')}
                  <div class="min-w-0">
                    <p class="font-bold truncate">${escapeHtml(fullName)}</p>
                    <p class="text-[10px] text-slate-400 truncate">${escapeHtml(teamName)} • ${escapeHtml(d.wins || 0)} vict.</p>
                  </div>
                </div>
                <span class="px-2.5 py-1 rounded bg-slate-800 font-black tabular-nums shrink-0">${escapeHtml(d.points)} pts</span>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  if (series === 'wec') {
    const wf = state.wecClassFilter === 'lmgt3' ? 'lmgt3' : 'hypercar';
    const owecEntries = getOpenWecClassEntries('wec', yr, wf);
    const entries = owecEntries || (wf === 'lmgt3' ? WEC_2026_DATA.lmgt3Drivers : WEC_2026_DATA.hypercarDrivers);
    return renderWecTimingTower(entries, wf, true);
  }

  if (series === 'formulae') return renderFormulaEStandings(EXTRA_SERIES_DRIVERS.formulae);
  if (series === 'alms') {
    const af = state.almsClassFilter && state.almsClassFilter !== 'ALL' ? state.almsClassFilter : 'Hypercar';
    const owecEntries = getOpenWecClassEntries('alms', yr, af);
    return renderAlmsTimingTower(owecEntries || ALMS_2026_DATA.standings, null, af);
  }
  if (series === 'elms') {
    const ef = state.elmsClassFilter || 'LMP2';
    const owecEntries = getOpenWecClassEntries('elms', yr, ef);
    const filtered = owecEntries || ELMS_2026_DATA.standings.filter((s) => s.cls === ef);
    return renderElmsTimingTower(filtered, ef);
  }
  if (series === 'gtwc') {
    const gf = state.gtwcClassFilter || 'Pro';
    const filtered = GTWC_2026_DATA.standings.filter((s) => s.cls === gf);
    return renderGtwcTimingTower(filtered, gf);
  }

  if (series === 'imsa') {
    const ic = state.imsaClassFilter || 'ALL';
    const owecEntries = getOpenWecClassEntries('imsa', yr, ic);
    const filtered = owecEntries || IMSA_2026_DATA.standings.filter((s) => !state.imsaClassFilter || state.imsaClassFilter === 'ALL' || s.cls === state.imsaClassFilter);
    return `
      <div class="space-y-3">
        <div class="flex flex-wrap gap-2">
          ${['ALL', 'GTP', 'LMP2', 'GTD Pro', 'GTD'].map((c) => `<button onclick="setImsaClass('${c}')" class="px-3.5 py-1.5 rounded-full text-xs font-black ${(state.imsaClassFilter || 'ALL') === c ? 'bg-[#E31B23] text-white' : 'bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark'}">${c === 'ALL' ? 'Toutes classes' : c}</button>`).join('')}
        </div>
        ${renderImsaTimingTower(filtered, state.imsaClassFilter || 'ALL')}
      </div>
    `;
  }

  if (series === 'motogp') return renderMotoGpStandings(EXTRA_SERIES_DRIVERS.motogp, yr);

  if (series === 'nascar') return renderNascarStandings(NASCAR_2026_DATA.drivers, yr);
  return `<div class="p-8 rounded-3xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark text-center text-xs text-slate-500">Classement pilotes en cours de synchronisation.</div>`;
}

function renderConstructorsStandingsTab(series, yr) {
  if (series === 'f1') {
    const cons = state.f1Jolpica?.constructors || [];
    if (cons.length === 0) {
      return `<div class="p-8 rounded-3xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark text-center text-xs text-slate-500">Classement constructeurs F1 (${yr}) non encore disponible.</div>`;
    }
    return `
      <div class="rounded-3xl bg-[#111319] border border-slate-800 overflow-hidden text-white">
        <div class="px-4 py-3 bg-[#191D28] border-b border-slate-800 flex items-center justify-between">
          <div class="flex items-center gap-2.5">
            ${renderUnifiedMotorsportLogo('f1', 'h-4 w-auto')}
            <span class="font-black text-xs uppercase tracking-wider">Classement Constructeurs (${yr})</span>
          </div>
          <span class="text-[10px] font-black text-[#E10600]">JOLPICA F1</span>
        </div>
        <div class="divide-y divide-slate-800/80">
          ${cons.map((c) => {
            const cname = c.Constructor?.name || '';
            const meta = getConstructorMeta(cname);
            return `
              <div class="px-4 py-3 flex items-center justify-between text-xs">
                <div class="flex items-center gap-3 min-w-0">
                  <span class="w-6 font-black text-right tabular-nums ${Number(c.position) <= 3 ? 'text-amber-400' : 'text-slate-400'}">${escapeHtml(c.position)}</span>
                  <span class="w-1 h-6 rounded-full shrink-0" style="background:${meta.bg}"></span>
                  ${renderConstructorMini(cname, meta.bg)}
                  <span class="font-extrabold truncate">${escapeHtml(cname)}</span>
                </div>
                <span class="px-2.5 py-1 rounded bg-slate-800 font-black tabular-nums shrink-0">${escapeHtml(c.points)} pts</span>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  // Agrégation par constructeur/écurie pour les séries Endurance & GT & Monoplace
  let rawRows = [];
  if (series === 'wec') {
    const wf = state.wecClassFilter === 'lmgt3' ? 'lmgt3' : 'hypercar';
    rawRows = getOpenWecClassEntries('wec', yr, wf) || (wf === 'lmgt3' ? WEC_2026_DATA.lmgt3Drivers : WEC_2026_DATA.hypercarDrivers);
  } else if (series === 'imsa') {
    const ic = state.imsaClassFilter || 'ALL';
    rawRows = getOpenWecClassEntries('imsa', yr, ic) || IMSA_2026_DATA.standings.filter((s) => !state.imsaClassFilter || state.imsaClassFilter === 'ALL' || s.cls === state.imsaClassFilter);
  } else if (series === 'elms') {
    const ef = state.elmsClassFilter || 'LMP2';
    rawRows = ELMS_2026_DATA.standings.filter((s) => s.cls === ef);
  } else if (series === 'alms') {
    const af = state.almsClassFilter && state.almsClassFilter !== 'ALL' ? state.almsClassFilter : 'Hypercar';
    rawRows = ALMS_2026_DATA.standings.filter((s) => af === 'ALL' || s.cls === af);
  } else if (series === 'gtwc') {
    const gf = state.gtwcClassFilter || 'Pro';
    rawRows = GTWC_2026_DATA.standings.filter((s) => s.cls === gf);
  }
  else if (series === 'formulae') rawRows = EXTRA_SERIES_DRIVERS.formulae;
  else if (series === 'motogp') rawRows = EXTRA_SERIES_DRIVERS.motogp;
  else if (series === 'nascar') rawRows = NASCAR_2026_DATA.drivers;

  const grouped = new Map();
  rawRows.forEach((r) => {
    const meta = getConstructorMeta(`${r.team || ''} ${r.chassis || ''}`);
    const key = meta.label || r.team || 'Écurie';
    const prev = grouped.get(key) || { name: key, pts: 0, color: r.color || meta.bg };
    prev.pts += Number(r.pts || 0);
    grouped.set(key, prev);
  });
  const sorted = Array.from(grouped.values()).sort((a, b) => b.pts - a.pts);

  if (sorted.length === 0) {
    return `<div class="p-8 rounded-3xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark text-center text-xs text-slate-500">Classement constructeurs en cours de synchronisation.</div>`;
  }

  const cTheme = getSeriesTvTheme(series);
  const ord = (n) => (n === 1 ? '1st' : n === 2 ? '2nd' : n === 3 ? '3rd' : `${n}th`);

  // Bandeau catégorie spécifique à la charte TV de la série
  if (series === 'gtwc') {
    const gf = state.gtwcClassFilter || 'Pro';
    const gtwcCats = [
      { id: 'Pro', cls: 'bg-white text-slate-950' },
      { id: 'Gold', cls: 'bg-amber-400 text-slate-950' },
      { id: 'Silver', cls: 'bg-slate-300 text-slate-950' },
      { id: 'Bronze', cls: 'bg-amber-800 text-white' },
    ];
    return `
        <div class="rounded-3xl bg-zinc-900 border border-zinc-700 overflow-hidden text-white shadow-xl">
          <div class="grid grid-cols-3">
            <div class="col-span-2 bg-[#E30613] px-4 py-2.5 flex items-center gap-2.5">
              <span class="inline-flex items-center px-2 py-1 rounded-lg bg-black shrink-0">${renderUnifiedMotorsportLogo('gtwc', 'h-5 w-auto')}</span>
              <span class="font-black uppercase text-xs tracking-wider">Constructeurs GTWC</span>
            </div>
            <div class="bg-white text-slate-950 px-4 py-2.5 flex items-center justify-center font-black uppercase text-xs">
              SRO • ${escapeHtml(gf)}
            </div>
          </div>
          <div class="bg-black px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-[10px] font-black uppercase text-zinc-300 border-y border-zinc-800">
            <div class="flex flex-wrap items-center gap-1.5">
              ${gtwcCats.map((c) => `
                <button onclick="setGtwcClass('${c.id}')" class="px-2.5 py-0.5 rounded text-[10px] font-black uppercase transition ${
                  gf === c.id ? `${c.cls} shadow` : 'bg-zinc-900 text-zinc-400 border border-zinc-700 hover:text-white'
                }">${c.id}</button>
              `).join('')}
            </div>
            <span class="hidden sm:inline">POS • MARQUE • PTS</span>
          </div>
          <div class="divide-y divide-zinc-800">
            ${sorted.map((c, idx) => `
              <div class="flex items-center justify-between text-xs hover:bg-white/5">
                <div class="flex items-center min-w-0 flex-1">
                  <span class="w-9 py-3 bg-[#E30613] text-white font-black text-center shrink-0">${idx + 1}</span>
                  <span class="w-10 py-2 bg-white flex items-center justify-center shrink-0">${renderConstructorMini(c.name, c.color)}</span>
                  <div class="px-3 py-1.5 min-w-0 flex-1">
                    <p class="font-black uppercase truncate">${escapeHtml(c.name)}</p>
                  </div>
                </div>
                <span class="font-black tabular-nums pr-4 shrink-0">${c.pts} pts</span>
              </div>
            `).join('')}
          </div>
        </div>
    `;
  }

  let subBarHtml = '';
  let filterHtml = '';
  let headerRightHtml = `<span class="text-[10px] font-black uppercase px-2 py-0.5 rounded ${cTheme.badge}">${escapeHtml(SERIES_BRANDING[series]?.label || series)}</span>`;

  if (series === 'wec') {
    const wf = state.wecClassFilter === 'lmgt3' ? 'lmgt3' : 'hypercar';
    const wHex = wf === 'lmgt3' ? '#009B3A' : '#E30613';
    headerRightHtml = `
      <div class="flex items-center gap-1.5">
        <button onclick="setWecClass('hypercar')" class="px-2.5 py-1 rounded-full text-[10px] font-black uppercase transition ${wf === 'hypercar' ? 'bg-[#E30613] text-white shadow' : 'bg-[#0C1438] text-blue-200/70 border border-[#1B2B65]'}">HYPERCAR</button>
        <button onclick="setWecClass('lmgt3')" class="px-2.5 py-1 rounded-full text-[10px] font-black uppercase transition ${wf === 'lmgt3' ? 'bg-[#009B3A] text-white shadow' : 'bg-[#0C1438] text-blue-200/70 border border-[#1B2B65]'}">LMGT3</button>
      </div>
    `;
    subBarHtml = `
      <div class="px-4 py-1.5 flex items-center justify-between text-[11px] font-black uppercase tracking-wider text-white" style="background:${wHex}">
        <span>CONSTRUCTEURS • ${wf.toUpperCase()}</span>
        <span>POS • MARQUE • PTS</span>
      </div>
    `;
  } else if (series === 'formulae') {
    subBarHtml = `<div class="px-4 py-1.5 bg-[#00B5E2] text-slate-950 font-black text-[11px] uppercase flex items-center justify-between"><span>Classement Constructeurs</span><span>POS • ÉCURIE • PTS</span></div>`;
  } else if (series === 'imsa') {
    filterHtml = `
      <div class="flex flex-wrap gap-2">
        ${['ALL', 'GTP', 'LMP2', 'GTD Pro', 'GTD'].map((c) => `<button onclick="setImsaClass('${c}')" class="px-3.5 py-1.5 rounded-full text-xs font-black ${(state.imsaClassFilter || 'ALL') === c ? 'bg-[#E31B23] text-white' : 'bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark'}">${c === 'ALL' ? 'Toutes classes' : c}</button>`).join('')}
      </div>
    `;
    subBarHtml = `<div class="bg-[#E31B23] px-4 py-1.5 flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-white"><span>CONSTRUCTEURS IMSA • ${escapeHtml((state.imsaClassFilter || 'ALL').toUpperCase())}</span><span>POS • MARQUE • PTS</span></div>`;
  } else if (series === 'elms') {
    const ef = state.elmsClassFilter || 'LMP2';
    const elmsClasses = [
      { id: 'LMP2', label: 'LMP2', bg: '#0055A5' },
      { id: 'LMP2 PRO/AM', label: 'LMP2 PRO/AM', bg: '#00A3E0' },
      { id: 'LMP3', label: 'LMP3', bg: '#6A0DAD' },
      { id: 'LMGT3', label: 'LMGT3', bg: '#009B3A' },
    ];
    const eHex = (elmsClasses.find((c) => c.id === ef) || elmsClasses[0]).bg;
    headerRightHtml = `
      <div class="flex flex-wrap items-center gap-1.5">
        ${elmsClasses.map((c) => `
          <button onclick="setElmsClass('${c.id}')" class="px-2.5 py-1 text-[10px] font-black italic uppercase -skew-x-12 transition ${
            ef === c.id ? 'text-white shadow' : 'bg-[#0C1438] text-blue-200/70 border border-[#1B2B65]'
          }" style="${ef === c.id ? `background:${c.bg}` : ''}">
            <span class="inline-block skew-x-12">${c.label}</span>
          </button>
        `).join('')}
      </div>
    `;
    subBarHtml = `<div class="px-4 py-1.5 text-white font-black italic text-[11px] uppercase flex justify-between" style="background:${eHex}"><span>ELMS • ${escapeHtml(ef)} — Constructeurs</span><span>PTS</span></div>`;
  } else if (series === 'alms') {
    const af = state.almsClassFilter && state.almsClassFilter !== 'ALL' ? state.almsClassFilter : 'Hypercar';
    filterHtml = `
      <div class="flex flex-wrap gap-2">
        ${['ALL', 'Hypercar', 'LMP2', 'LMP3', 'GT'].map((c) => `<button onclick="setAlmsClass('${c}')" class="px-3.5 py-1.5 rounded-full text-xs font-black ${af === c ? 'bg-[#E30613] text-white' : 'bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark'}">${c === 'ALL' ? 'Toutes classes' : c}</button>`).join('')}
      </div>
    `;
    subBarHtml = `<div class="bg-[#E30613] px-4 py-1 text-[10px] font-black italic uppercase tracking-wider text-white flex justify-between"><span>ALMS • ${escapeHtml(af === 'ALL' ? 'GÉNÉRAL' : af.toUpperCase())} — CONSTRUCTEURS</span><span>PTS</span></div>`;
  } else if (series === 'motogp') {
    subBarHtml = `<div class="bg-[#DC2626] px-4 py-1.5 text-white font-black text-[10px] uppercase tracking-wider flex justify-between"><span>MOTOGP — CONSTRUCTEURS</span><span>PTS</span></div>`;
  } else if (series === 'nascar') {
    headerRightHtml = `<span class="px-2 py-0.5 rounded bg-[#FFD659] text-slate-950 font-black text-[10px]">CUP SERIES</span>`;
  }

  return `
    <div class="space-y-3">
      ${filterHtml}
      <div class="rounded-3xl ${cTheme.card} border overflow-hidden shadow-xl">
        <div class="px-4 py-3 ${cTheme.header} border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
          <div class="flex items-center gap-2.5">
            ${renderUnifiedMotorsportLogo(series, 'h-4 w-auto')}
            <span class="font-black text-xs uppercase tracking-wider">Classement Constructeurs</span>
          </div>
          ${headerRightHtml}
        </div>
        ${subBarHtml}
        <div class="divide-y divide-white/10">
          ${sorted.map((c, idx) => `
            <div class="px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2 text-xs hover:bg-white/5 transition">
              <div class="flex items-center gap-2.5 min-w-0">
                ${series === 'elms'
                  ? `<span class="px-2 py-0.5 bg-black text-white font-black italic text-[11px] -skew-x-12 shrink-0"><span class="inline-block skew-x-12">${ord(idx + 1)}</span></span>`
                  : `<span class="w-6 font-black text-right tabular-nums ${series === 'nascar' ? (idx < 3 ? 'text-[#FFD659]' : 'text-slate-400') : (idx < 3 ? 'text-amber-400' : 'text-slate-400')}">${idx + 1}</span>`
                }
                <span class="w-1 h-6 rounded-full shrink-0" style="background:${c.color || cTheme.accent}"></span>
                ${renderConstructorMini(c.name, c.color)}
                <span class="font-black uppercase truncate">${escapeHtml(c.name)}</span>
              </div>
              <span class="px-2.5 py-1 rounded font-black tabular-nums shrink-0 ${
                series === 'formulae'
                  ? 'bg-white text-[#001489]'
                  : series === 'nascar'
                    ? 'bg-slate-900 border border-slate-700 text-[#FFD659]'
                    : 'bg-black/30 border border-white/10 text-white'
              }">${c.pts} pts</span>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

function renderAutoGridHome() {
  const gridOrder = ['f1', 'wec', 'imsa', 'gtwc', 'elms', 'alms', 'nascar', 'motogp', 'formulae'];
  return `
    <div class="max-w-5xl mx-auto space-y-8">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 class="text-xl sm:text-2xl font-black">Sports Mécaniques</h1>
          <p class="text-xs text-slate-500 dark:text-slate-400">Habillages TV officiels • Synchro F1 &amp; tracés réels</p>
        </div>
        <button onclick="refreshAutoHub()" class="m3-touch px-4 py-2 rounded-full bg-m3-surfaceLight dark:bg-[#171E2B] border border-m3-outlineLight dark:border-[#2E3B52] text-xs font-bold flex items-center gap-1.5 hover:brightness-110 transition">
          <span class="material-symbols-outlined text-[16px]">refresh</span>Actualiser
        </button>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 max-w-4xl mx-auto pt-2 pb-6">
        ${gridOrder.map((id) => {
          const b = SERIES_BRANDING[id];
          return `
            <button onclick="setAutoSeries('${id}')" title="${escapeHtml(b.label)}" aria-label="${escapeHtml(b.label)}"
                    class="group m3-touch relative h-40 rounded-[28px] p-6 flex items-center justify-center text-white overflow-hidden transition-all duration-200 hover:scale-[1.03] active:scale-[0.98]"
                    style="background: linear-gradient(142deg, #171E2B 0%, #1B2333 34%, rgba(255,255,255,0.13) 48%, #151C28 62%, #0F141E 100%); border: 1px solid rgba(255,255,255,0.14); box-shadow: 12px 17px 24px -3px rgba(0,0,0,0.42), 0 4px 8px rgba(0,0,0,0.55);">
              <span class="pointer-events-none absolute inset-0 rounded-[28px] opacity-0 group-hover:opacity-100 transition-opacity duration-200" style="box-shadow: inset 0 0 0 1px rgba(255,255,255,0.28);"></span>
              <div class="relative z-10 flex items-center justify-center w-full h-full drop-shadow-[4px_4px_3px_rgba(0,0,0,0.85)]">
                ${renderUnifiedMotorsportLogo(id, 'max-h-14 max-w-[82%] w-auto')}
              </div>
            </button>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

export function renderAutoHub() {
  const container = document.getElementById('view-autohub');
  if (!container) return;

  if (state.autoShowGrid && !state.autoSelectedRound) {
    container.innerHTML = renderAutoGridHome();
    return;
  }

  const yr = state.autoSeason || '2026';
  const seriesOrder = ['f1', 'wec', 'imsa', 'gtwc', 'elms', 'alms', 'nascar', 'motogp', 'formulae'];
  const activeBrand = SERIES_BRANDING[state.autoSeries] || SERIES_BRANDING.f1;
  const sessionActive = isSeriesSessionActive(state.autoSeries);

  const nextEv = getNextMotorsportEvent(state.autoSeries);
  const activeTvTheme = getSeriesTvTheme(state.autoSeries);
  const nextBannerHtml = nextEv && !state.autoSelectedRound ? `
    <div onclick='openCircuitFromCard(${JSON.stringify({ title: nextEv.name, venue: nextEv.circuit, leagueName: activeBrand.label, seriesId: state.autoSeries, classes: nextEv.classes || '' }).replace(/'/g, "&#39;")})'
         class="m3-touch cursor-pointer p-3.5 rounded-2xl ${activeTvTheme.card} border ${activeBrand.headerClass} flex flex-wrap items-center justify-between gap-3 shadow-lg">
      <div class="flex items-center gap-3 min-w-0">
        <span class="px-2.5 py-1 rounded-xl ${activeTvTheme.badge} text-xs font-black shrink-0">${nextEv.diffDays === 0 ? "AUJOURD'HUI" : `J-${nextEv.diffDays}`}</span>
        <div class="min-w-0">
          <p class="text-[10px] font-black uppercase" style="color:${activeTvTheme.accent}">Prochaine épreuve • ${escapeHtml(activeBrand.label)}</p>
          <p class="font-extrabold text-xs sm:text-sm truncate">${escapeHtml(nextEv.name)} <span class="${activeTvTheme.sub} font-semibold">• ${escapeHtml(nextEv.circuit)}</span></p>
        </div>
      </div>
      <span class="text-xs font-black shrink-0" style="color:${activeTvTheme.accent}">${escapeHtml(nextEv.date)} • Tracé →</span>
    </div>
  ` : '';

  const isOwecEndurance = ['wec', 'imsa', 'elms', 'alms'].includes(state.autoSeries);
  const testLiveActive = Boolean(isOwecEndurance && state.openwecLiveTestMode?.[state.autoSeries]);

  // Onglets dans l'ordre exact demandé : [En direct si actif] -> Calendrier -> Classement Pilotes -> Classement Constructeurs
  const navTabs = [];
  if (sessionActive || testLiveActive) {
    navTabs.push({ id: 'live', label: testLiveActive && !sessionActive ? '● Direct (Test OpenWEC)' : '● En direct / Week-end en cours', live: true });
  }
  navTabs.push(
    { id: 'calendar', label: 'Calendrier' },
    { id: 'drivers', label: 'Classement Pilotes' },
  );
  if (!['elms', 'alms'].includes(state.autoSeries)) {
    navTabs.push({ id: 'constructors', label: 'Classement Constructeurs' });
  }
  if (isOwecEndurance && !sessionActive && !testLiveActive) {
    navTabs.push({ id: 'test-live', label: '▶ Tester Direct (OpenWEC)', action: `testOpenWecLive('${state.autoSeries}')` });
  }

  const validTabIds = navTabs.filter((t) => !t.action).map((t) => t.id);
  const activeTab = validTabIds.includes(state.autoSubTab) ? state.autoSubTab : ((sessionActive || testLiveActive) ? 'live' : 'calendar');

  let bodyHtml = '';
  if (state.autoSelectedRound && state.autoSelectedRound.series === state.autoSeries) {
    const rdKey = `${state.autoSelectedRound.season}:${state.autoSelectedRound.ev.rd}`;
    const owecKey = `${state.autoSeries}:${state.autoSelectedRound.season}:${state.autoSelectedRound.ev.rd || state.autoSelectedRound.ev.openwecEventId || state.autoSelectedRound.ev.name}`;
    const isOwecSeries = ['wec', 'imsa', 'elms', 'alms'].includes(state.autoSeries);
    const detailData = state.autoSeries === 'f1'
      ? state.f1RoundDetailCache[rdKey]
      : (isOwecSeries ? state.openwecRoundCache?.[owecKey] : null);
    const isLoading = (state.autoSeries === 'f1' || isOwecSeries) && !detailData && state.isLoadingRoundDetail;
    bodyHtml = renderPastRoundDetailView(state.autoSelectedRound, detailData, isLoading);
  } else if (activeTab === 'live') {
    const owecLive = state.openwecLiveCache?.[state.autoSeries];
    const filterOwecLiveRows = (seriesId, rawRows, clsFilter) => {
      if (!Array.isArray(rawRows) || rawRows.length === 0) return null;
      const tc = String(clsFilter || '').trim().toLowerCase();
      let filtered = rawRows;
      if (tc && tc !== 'all') {
        filtered = rawRows.filter((r) => {
          const rc = String(r.cls || '').trim().toLowerCase();
          if (!rc) return false;
          if (seriesId === 'wec') return tc === 'lmgt3' ? (rc.includes('gt3') || rc.includes('gt')) : (rc.includes('hyper') || rc.includes('lmh') || rc.includes('lmdh')) && !rc.includes('gt');
          if (seriesId === 'elms') {
            if (tc === 'lmp2') return rc.includes('lmp2') && !rc.includes('pro') && !rc.includes('am');
            if (tc.includes('pro')) return rc.includes('lmp2') && (rc.includes('pro') || rc.includes('am'));
            if (tc === 'lmp3') return rc.includes('lmp3');
            if (tc === 'lmgt3') return rc.includes('gt3') || rc.includes('gt');
          }
          if (seriesId === 'alms') return tc === 'gt' ? (rc === 'gt' || rc.includes('gt3')) : rc.includes(tc);
          if (seriesId === 'imsa') {
            if (tc === 'gtd pro') return rc.includes('gtd') && rc.includes('pro');
            if (tc === 'gtd') return rc === 'gtd' || (rc.includes('gtd') && !rc.includes('pro'));
            return rc.includes(tc);
          }
          return rc.includes(tc);
        });
      }
      if (!filtered.length) return null;
      return filtered.map((r, i) => ({ ...r, pos: i + 1 }));
    };

    const renderOwecLiveMeta = () => {
      if (!isOwecEndurance) return '';
      if (state.isLoadingLiveAuto) {
        return `<div class="p-6 rounded-3xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark text-center text-xs text-slate-500">Connexion au flux Direct OpenWEC...</div>`;
      }
      const hasKey = Boolean((state.apiConfig.openwecKey || '').trim());
      if (!owecLive) {
        return `
          <div class="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div>
              <p class="font-black text-amber-400">${hasKey ? 'Aucune séance OpenWEC trouvée pour cette saison' : 'Clé API OpenWEC requise pour le flux Direct'}</p>
              <p class="text-[11px] text-slate-400 mt-0.5">${hasKey ? 'Vérifiez la saison sélectionnée (2026) ou réessayez via Actualiser. Affichage des données locales en attendant.' : 'Renseignez votre clé dans Paramètres → OpenWEC API.'}</p>
            </div>
            ${testLiveActive ? `<button onclick="stopTestOpenWecLive('${state.autoSeries}')" class="px-3 py-1.5 rounded-full bg-slate-800 text-white font-bold text-[11px]">Quitter le test</button>` : ''}
          </div>
        `;
      }
      return `
        <div class="p-3.5 rounded-2xl ${activeTvTheme.card} border flex flex-wrap items-center justify-between gap-3 shadow">
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${owecLive.isSimulatedTest ? 'bg-amber-500/20 text-amber-300 border border-amber-400/40' : 'bg-red-600 text-white animate-pulse'}">${owecLive.isSimulatedTest ? 'TEST DIRECT • DERNIÈRE SÉANCE' : '● LIVE OPENWEC'}</span>
            <div class="min-w-0">
              <p class="font-black text-xs sm:text-sm truncate">${escapeHtml(owecLive.eventName || activeBrand.label)} — ${escapeHtml(owecLive.sessionName || 'Séance')}</p>
              <p class="text-[10px] ${activeTvTheme.sub}">${owecLive.results?.length || 0} voitures classées${owecLive.eventDate ? ` • ${escapeHtml(owecLive.eventDate)}` : ''}</p>
            </div>
          </div>
          ${testLiveActive ? `<button onclick="stopTestOpenWecLive('${state.autoSeries}')" class="px-3 py-1.5 rounded-full bg-black/40 border border-white/15 text-xs font-bold hover:bg-white/10 transition">Quitter le test</button>` : ''}
        </div>
      `;
    };

    const renderOwecLiveTimeline = () => {
      if (!owecLive?.timeline?.length) return '';
      const flagColor = (f) => f === 'RED' ? 'bg-red-500' : (f === 'YELLOW' || f === 'DOUBLE YELLOW') ? 'bg-amber-400' : f === 'PURPLE' ? 'bg-purple-500' : f === 'CHEQUERED' ? 'bg-white' : 'bg-emerald-500';
      return `
        <div class="rounded-3xl ${activeTvTheme.card} border p-4 space-y-3">
          <div class="flex items-center justify-between border-b border-white/10 pb-2">
            <h3 class="font-black text-xs uppercase tracking-wider text-slate-300">Direction de course (Race Control OpenWEC)</h3>
            <span class="text-[10px] font-black text-cyan-300">${owecLive.timeline.length} événements</span>
          </div>
          <div class="relative pl-5 space-y-2.5 before:content-[''] before:absolute before:left-1.5 before:top-1 before:bottom-1 before:w-0.5 before:bg-slate-700">
            ${owecLive.timeline.map((t) => `
              <div class="relative">
                <span class="absolute -left-[18px] top-1 w-2.5 h-2.5 rounded-full ${flagColor(t.flag)} ring-2 ring-[#111319]"></span>
                <p class="text-[10px] font-black text-blue-400 uppercase">${escapeHtml(t.lap)}</p>
                <p class="text-xs text-slate-200 leading-snug">${escapeHtml(t.text)}</p>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    };

    if (state.autoSeries === 'f1') bodyHtml = renderF1BroadcastLive(state.f1Live, yr);
    else if (state.autoSeries === 'wec') {
      const wf = state.wecClassFilter === 'lmgt3' ? 'lmgt3' : 'hypercar';
      const rows = filterOwecLiveRows('wec', owecLive?.results, wf) || (wf === 'lmgt3' ? WEC_2026_DATA.lmgt3Drivers : WEC_2026_DATA.hypercarDrivers);
      bodyHtml = `<div class="space-y-4">${renderOwecLiveMeta()}${renderWecTimingTower(rows, wf, true)}${renderOwecLiveTimeline()}</div>`;
    }
    else if (state.autoSeries === 'formulae') bodyHtml = renderFormulaEStandings(EXTRA_SERIES_DRIVERS.formulae);
    else if (state.autoSeries === 'alms') {
      const af = state.almsClassFilter && state.almsClassFilter !== 'ALL' ? state.almsClassFilter : 'Hypercar';
      const rows = filterOwecLiveRows('alms', owecLive?.results, af) || ALMS_2026_DATA.standings;
      bodyHtml = `<div class="space-y-4">${renderOwecLiveMeta()}${renderAlmsTimingTower(rows, null, af)}${renderOwecLiveTimeline()}</div>`;
    }
    else if (state.autoSeries === 'elms') {
      const ef = state.elmsClassFilter || 'LMP2';
      const rows = filterOwecLiveRows('elms', owecLive?.results, ef) || ELMS_2026_DATA.standings.filter((s) => s.cls === ef);
      bodyHtml = `<div class="space-y-4">${renderOwecLiveMeta()}${renderElmsTimingTower(rows, ef)}${renderOwecLiveTimeline()}</div>`;
    }
    else if (state.autoSeries === 'gtwc') bodyHtml = renderGtwcTimingTower(GTWC_2026_DATA.standings.filter((s) => s.cls === state.gtwcClassFilter), state.gtwcClassFilter);
    else if (state.autoSeries === 'imsa') {
      const imsaCls = state.imsaClassFilter || 'ALL';
      const rows = filterOwecLiveRows('imsa', owecLive?.results, imsaCls) || IMSA_2026_DATA.standings.filter((s) => imsaCls === 'ALL' || s.cls === imsaCls);
      bodyHtml = `<div class="space-y-4">${renderOwecLiveMeta()}${renderImsaTimingTower(rows, imsaCls)}${renderOwecLiveTimeline()}</div>`;
    }
    else bodyHtml = renderDriversStandingsTab(state.autoSeries, yr);
  } else if (activeTab === 'calendar') {
    const cal = getSeriesCalendar(state.autoSeries, yr);
    bodyHtml = renderVerticalCalendarList(cal, state.autoSeries, yr, activeBrand.color);
  } else if (activeTab === 'drivers') {
    bodyHtml = renderDriversStandingsTab(state.autoSeries, yr);
  } else if (activeTab === 'constructors') {
    bodyHtml = renderConstructorsStandingsTab(state.autoSeries, yr);
  }

  container.innerHTML = `
    <div class="max-w-6xl mx-auto space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex items-center gap-3">
          <button onclick="showAutoGrid()" class="m3-touch inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark text-xs font-black hover:bg-blue-600 hover:text-white transition">
            <span class="material-symbols-outlined text-[16px]">grid_view</span>Toutes les compétitions
          </button>
          <div>
            <h1 class="text-xl font-black">Sports Mécaniques</h1>
            <p class="text-xs text-slate-500">Habillages TV officiels • Synchro F1 Calendar (horaires locaux) &amp; tracés réels</p>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <div class="inline-flex rounded-full bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark p-1">
            ${['2026', '2027'].map((s) => `
              <button onclick="setAutoSeason('${s}')" class="px-3 py-1 rounded-full text-xs font-extrabold ${yr === s ? 'bg-blue-600 text-white' : 'text-slate-500'}">${s}</button>
            `).join('')}
          </div>
          <button onclick="refreshAutoHub()" class="m3-touch px-3.5 py-2 rounded-full bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark text-xs font-bold flex items-center gap-1.5">
            <span class="material-symbols-outlined text-[16px]">refresh</span>Actualiser
          </button>
        </div>
      </div>

      <!-- Barre supérieure : logos seuls des compétitions -->
      <div class="flex items-center gap-2 overflow-x-auto m3-hscroll pb-1">
        ${seriesOrder.map((id) => {
          const b = SERIES_BRANDING[id];
          const active = state.autoSeries === id;
          return `
            <button onclick="setAutoSeries('${id}')" title="${escapeHtml(b.label)}" aria-label="${escapeHtml(b.label)}"
                    class="m3-touch shrink-0 h-10 px-2 flex items-center justify-center transition bg-transparent border-0 shadow-none ring-0 ${
                      active
                        ? 'opacity-100 scale-105'
                        : 'opacity-35 hover:opacity-75'
                    }">
              ${b.logoOnlyHtml}
            </button>
          `;
        }).join('')}
      </div>

      ${!state.autoSelectedRound ? `
        <div class="flex items-center gap-1.5 sm:gap-2 overflow-x-auto m3-hscroll pb-1">
          ${navTabs.map((t) => {
            const isSel = activeTab === t.id;
            return `
              <button onclick="${t.action ? t.action : `setAutoSubTab('${t.id}')`}" class="m3-touch shrink-0 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-[11px] sm:text-xs font-black transition ${
                isSel
                  ? (t.live ? 'bg-red-600 text-white shadow' : 'bg-m3-primaryContainerLight dark:bg-m3-primaryContainerDark text-m3-primaryLight dark:text-m3-primaryDark shadow')
                  : (t.live ? 'bg-red-500/15 text-red-500 border border-red-500/30' : 'bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark text-slate-600 dark:text-slate-300')
              }">${escapeHtml(t.label)}</button>
            `;
          }).join('')}
        </div>
      ` : ''}

      ${!state.autoSelectedRound ? `
        <div class="px-3.5 py-2.5 rounded-2xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark flex flex-wrap items-center justify-between gap-2">
          <span class="text-[11px] font-black uppercase text-slate-500">Diffusion — ${escapeHtml(activeBrand.label)}</span>
          ${renderMotorsportMediaButtons(state.autoSeries, nextEv?.name || '', false)}
        </div>
      ` : ''}
      ${nextBannerHtml}
      ${bodyHtml}
    </div>
  `;
  if (state.autoSelectedRound && state.autoSelectedRound.series === state.autoSeries) {
    const ev = state.autoSelectedRound.ev;
    const cInfo = findCircuitInfo(ev.circuit || ev.venue || '', ev.name || '');
    hydrateCircuitSvg('past-circuit-svg', cInfo, 'past-circuit-badge');
  }
}

export function openCalItem(idx) {
  const item = window.__spCalItems?.[idx];
  if (!item) return;
  if (item.isPast) openRoundDetail(item.roundCtx);
  else window.openCircuitFromCard?.(item.circuitEv);
}

export async function openRoundDetail(ctx) {
  state.autoSelectedRound = ctx;
  state.pastRoundClass = '';
  state.tableClassFilters = {};
  state.openwecAnalyticsTab = 'stints';
  if (ctx.series === 'f1') {
    state.isLoadingRoundDetail = true;
    renderAutoHub();
    await fetchF1RoundDetail(ctx.season, ctx.ev.rd);
    state.isLoadingRoundDetail = false;
  } else if (['wec', 'imsa', 'elms', 'alms'].includes(ctx.series)) {
    state.isLoadingRoundDetail = true;
    renderAutoHub();
    await fetchOpenWecRoundDetail(ctx.series, ctx.season, ctx.ev);
    state.isLoadingRoundDetail = false;
  }
  renderAutoHub();
}

export function closeRoundDetail() {
  state.autoSelectedRound = null;
  renderAutoHub();
}

export async function refreshAutoHub() {
  state.f1Live = null;
  state.f1Jolpica = null;
  state.openwecSeriesData = {};
  state.openwecRoundCache = {};
  state.openwecStandingsCache = {};
  state.openwecLiveCache = {};
  state.nascarLive = null;
  state.f1RoundDetailCache = {};
  await loadAutoHubData(true);
  await ensureF1DriversAndSeason(true);
  renderAutoHub();
}

export async function switchOpenWecSession(sessionId) {
  const ctx = state.autoSelectedRound;
  if (!ctx || !sessionId) return;
  state.isLoadingRoundDetail = true;
  renderAutoHub();
  await fetchOpenWecSessionSwitch(ctx.series, ctx.season, ctx.ev, sessionId);
  state.isLoadingRoundDetail = false;
  renderAutoHub();
}

export async function testOpenWecLive(series) {
  if (!['wec', 'imsa', 'elms', 'alms'].includes(series)) return;
  if (!state.openwecLiveTestMode) state.openwecLiveTestMode = {};
  state.openwecLiveTestMode[series] = true;
  state.autoSubTab = 'live';
  state.isLoadingLiveAuto = true;
  renderAutoHub();
  await fetchOpenWecLiveSession(series, state.autoSeason || '2026', true, true);
  state.isLoadingLiveAuto = false;
  renderAutoHub();
}

export function stopTestOpenWecLive(series) {
  if (state.openwecLiveTestMode) state.openwecLiveTestMode[series] = false;
  state.autoSubTab = 'calendar';
  renderAutoHub();
}
