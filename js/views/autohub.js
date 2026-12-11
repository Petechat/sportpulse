import { state, TODAY_ISO } from '../core/state.js';
import { escapeHtml, escapeJsStr, formatDateFr } from '../core/utils.js';
import { COMPETITION_LOGOS, getConstructorMeta } from '../providers/entities.js';
import { fetchF1RoundDetail } from '../providers/f1-history.js';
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
  renderAlmsTimingTower,
  renderConstructorMini,
  renderDriverPortrait,
  renderElmsTimingTower,
  renderF1BroadcastLive,
  renderFormulaEStandings,
  renderGtwcTimingTower,
  renderPastRoundDetailView,
  renderWecTimingTower,
} from './motorsport-tv.js';

const SERIES_BRANDING = {
  f1: {
    label: 'Formule 1',
    color: '#E10600',
    headerClass: 'border-l-4 border-[#E10600]',
    logoOnlyHtml: `<img src="${COMPETITION_LOGOS.f1}" alt="Formule 1" class="h-5 w-auto object-contain" />`,
  },
  wec: {
    label: 'FIA WEC',
    color: '#002B5C',
    headerClass: 'border-l-4 border-[#10B981]',
    logoOnlyHtml: `<img src="${COMPETITION_LOGOS.wec}" alt="FIA WEC" class="h-5 w-auto object-contain bg-white rounded px-1 py-0.5" />`,
  },
  imsa: {
    label: 'IMSA WeatherTech',
    color: '#E31B23',
    headerClass: 'border-l-4 border-[#E31B23]',
    logoOnlyHtml: `<img src="${COMPETITION_LOGOS.imsa}" alt="IMSA" class="h-5 w-auto object-contain bg-white rounded px-1 py-0.5" />`,
  },
  elms: {
    label: 'ELMS',
    color: '#2563EB',
    headerClass: 'border-l-4 border-[#2563EB]',
    logoOnlyHtml: `<img src="${COMPETITION_LOGOS.elms}" alt="ELMS" class="h-5 w-auto object-contain bg-white rounded px-1 py-0.5" />`,
  },
  alms: {
    label: 'ALMS',
    color: '#1D4ED8',
    headerClass: 'border-l-4 border-[#8B5CF6]',
    logoOnlyHtml: `<img src="${COMPETITION_LOGOS.alms}" alt="ALMS" class="h-5 w-auto object-contain bg-white rounded px-0.5" />`,
  },
  gtwc: {
    label: 'GT World Challenge',
    color: '#E30613',
    headerClass: 'border-l-4 border-[#E30613]',
    logoOnlyHtml: `<img src="${COMPETITION_LOGOS.gtwc}" alt="GT World Challenge" class="h-5 w-auto object-contain" />`,
  },
  motogp: {
    label: 'MotoGP',
    color: '#18181B',
    headerClass: 'border-l-4 border-zinc-400',
    logoOnlyHtml: `<img src="${COMPETITION_LOGOS.motogp}" alt="MotoGP" class="h-5 w-auto object-contain bg-white rounded px-1 py-0.5" />`,
  },
  formulae: {
    label: 'Formula E',
    color: '#001489',
    headerClass: 'border-l-4 border-[#06B6D4]',
    logoOnlyHtml: `<img src="${COMPETITION_LOGOS.formulae}" alt="Formula E" class="h-5 w-auto object-contain bg-white rounded px-1 py-0.5" />`,
  },
  nascar: {
    label: 'NASCAR',
    color: '#EAB308',
    headerClass: 'border-l-4 border-[#FFD659]',
    logoOnlyHtml: `<span class="inline-flex h-5 rounded overflow-hidden border border-slate-700"><span class="w-1.5 bg-[#FFD659]"></span><span class="w-1.5 bg-[#E4002B]"></span><span class="w-1.5 bg-[#007AC2]"></span><span class="px-1.5 bg-black text-white font-black text-[10px] flex items-center">NASCAR</span></span>`,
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
        const roundPayload = JSON.stringify({ series, season: yr, ev: { ...c, rd } }).replace(/'/g, '&#39;');
        const circuitPayload = JSON.stringify({
          title: c.name,
          venue: c.circuit || '',
          leagueName: SERIES_BRANDING[series]?.label || series.toUpperCase(),
          seriesId: series,
          classes: c.classes || '',
          round: `Manche ${rd}`,
          date: c.isoDate || '',
        }).replace(/'/g, '&#39;');

        const sessionsPreview = Array.isArray(c.sessions) && c.sessions.length > 0 ? `
          <div class="flex flex-wrap gap-1.5 mt-2">
            ${c.sessions.map((s) => `
              <span class="px-2 py-0.5 rounded-lg bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark text-[10px] font-bold text-slate-600 dark:text-slate-300">
                ${escapeHtml(s.label)} : <span class="text-blue-500">${escapeHtml(s.timeLocal)}</span>
              </span>
            `).join('')}
          </div>
        ` : '';

        return `
          <div onclick='${isPast ? `openRoundDetail(${roundPayload})` : `openCircuitFromCard(${circuitPayload})`}'
               class="m3-touch cursor-pointer p-4 rounded-2xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border ${
                 isToday ? 'border-red-500 ring-1 ring-red-500/40' : c.highlight ? 'border-amber-500/60' : 'border-m3-outlineLight dark:border-m3-outlineDark'
               } hover:border-blue-500 transition flex flex-wrap items-center justify-between gap-3">
            <div class="flex items-start gap-3 min-w-0 flex-1">
              <span class="w-10 h-10 rounded-xl font-black text-xs flex flex-col items-center justify-center shrink-0 text-white" style="background:${accentColor}">
                <span class="text-[8px] opacity-80">MANCHE</span>
                <span>${rd}</span>
              </span>
              <div class="min-w-0 flex-1">
                <div class="flex items-center gap-2 flex-wrap">
                  <p class="font-black text-sm truncate">${escapeHtml(c.name)}</p>
                  ${isPast ? `<span class="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-500 text-[9px] font-black uppercase">Terminée</span>` : ''}
                  ${isToday ? `<span class="px-2 py-0.5 rounded-full bg-red-500 text-white text-[9px] font-black uppercase animate-pulse">Aujourd'hui</span>` : ''}
                  ${!isPast && !isToday ? `<span class="px-2 py-0.5 rounded-full bg-blue-500/15 text-blue-500 text-[9px] font-black uppercase">À venir</span>` : ''}
                </div>
                <p class="text-xs text-slate-500 truncate mt-0.5">${escapeHtml(c.circuit || '')}${c.isoDate ? ` • ${escapeHtml(formatDateFr(c.isoDate))}` : (c.date ? ` • ${escapeHtml(c.date)}` : '')}</p>
                ${sessionsPreview}
              </div>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              <span class="text-xs font-bold ${isPast ? 'text-emerald-500' : 'text-blue-500'}">
                ${isPast ? 'Grille, Arrivée & Timeline →' : 'Tracé & horaires →'}
              </span>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  `;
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
            <img src="${COMPETITION_LOGOS.f1}" alt="F1" class="h-4 w-auto object-contain" />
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
    const entries = state.wecClassFilter === 'lmgt3' ? WEC_2026_DATA.lmgt3Drivers : WEC_2026_DATA.hypercarDrivers;
    return `
      <div class="space-y-3">
        <div class="flex gap-2">
          <button onclick="setWecClass('hypercar')" class="px-3.5 py-1.5 rounded-full text-xs font-black ${state.wecClassFilter !== 'lmgt3' ? 'bg-[#E10600] text-white' : 'bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark'}">HYPERCAR</button>
          <button onclick="setWecClass('lmgt3')" class="px-3.5 py-1.5 rounded-full text-xs font-black ${state.wecClassFilter === 'lmgt3' ? 'bg-[#00AE42] text-white' : 'bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark'}">LMGT3</button>
        </div>
        ${renderWecTimingTower(entries, state.wecClassFilter, true)}
      </div>
    `;
  }

  if (series === 'formulae') return renderFormulaEStandings(EXTRA_SERIES_DRIVERS.formulae);
  if (series === 'alms') return renderAlmsTimingTower(ALMS_2026_DATA.standings);
  if (series === 'elms') return renderElmsTimingTower(ELMS_2026_DATA.standings, state.elmsClassFilter);
  if (series === 'gtwc') {
    const filtered = GTWC_2026_DATA.standings.filter((s) => s.cls === state.gtwcClassFilter);
    return `
      <div class="space-y-3">
        <div class="flex flex-wrap gap-2">
          ${['Pro', 'Gold', 'Silver', 'Bronze'].map((c) => `<button onclick="setGtwcClass('${c}')" class="px-3.5 py-1.5 rounded-full text-xs font-black ${state.gtwcClassFilter === c ? 'bg-[#E30613] text-white' : 'bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark'}">${c}</button>`).join('')}
        </div>
        ${renderGtwcTimingTower(filtered, state.gtwcClassFilter)}
      </div>
    `;
  }

  if (series === 'imsa') {
    const filtered = IMSA_2026_DATA.standings.filter((s) => !state.imsaClassFilter || state.imsaClassFilter === 'ALL' || s.cls === state.imsaClassFilter);
    return `
      <div class="space-y-3">
        <div class="flex flex-wrap gap-2">
          ${['ALL', 'GTP', 'GTD Pro'].map((c) => `<button onclick="setImsaClass('${c}')" class="px-3.5 py-1.5 rounded-full text-xs font-black ${(state.imsaClassFilter || 'ALL') === c ? 'bg-[#E31B23] text-white' : 'bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark'}">${c === 'ALL' ? 'Toutes classes' : c}</button>`).join('')}
        </div>
        <div class="rounded-3xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark divide-y divide-m3-outlineLight/60 dark:divide-m3-outlineDark/60">
          ${filtered.map((d) => `
            <div onclick='openCrewFromCard(${JSON.stringify({ ...d, seriesName: `IMSA ${d.cls}` }).replace(/'/g, "&#39;")})' class="m3-touch cursor-pointer px-4 py-3 flex items-center justify-between text-xs hover:bg-blue-500/5">
              <div class="flex items-center gap-3 min-w-0">
                <span class="font-black text-slate-400 w-5">#${d.pos}</span>
                ${renderConstructorMini(`${d.team} ${d.chassis || ''}`, d.color)}
                <div class="min-w-0">
                  <p class="font-extrabold uppercase truncate">${escapeHtml(d.car)} ${escapeHtml(d.team)}</p>
                  <p class="text-[10px] text-slate-500 truncate">${escapeHtml(d.crew)}</p>
                </div>
              </div>
              <span class="font-black tabular-nums">${d.pts} pts</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

  if (series === 'motogp') {
    return `
      <div class="rounded-3xl bg-zinc-950 border border-zinc-800 overflow-hidden text-white">
        <div class="px-4 py-3 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between">
          <div class="flex items-center gap-2.5">
            <img src="${COMPETITION_LOGOS.motogp}" alt="MotoGP" class="h-4 w-auto object-contain bg-white rounded px-1" />
            <span class="font-black text-xs uppercase">Classement Pilotes MotoGP</span>
          </div>
        </div>
        <div class="divide-y divide-zinc-800">
          ${EXTRA_SERIES_DRIVERS.motogp.map((d) => `
            <div onclick="openAthleteModal('${escapeJsStr(d.driver)}', '${escapeJsStr(d.team)}', { series: 'motogp' })" class="m3-touch cursor-pointer px-4 py-3 flex items-center justify-between text-xs hover:bg-white/5">
              <div class="flex items-center gap-3 min-w-0">
                <span class="font-black w-5 text-slate-400">${d.pos}</span>
                ${renderConstructorMini(d.team, d.color)}
                <div class="min-w-0">
                  <p class="font-black truncate">${escapeHtml(d.driver)}</p>
                  <p class="text-[10px] text-zinc-400 truncate">${escapeHtml(d.team)}</p>
                </div>
              </div>
              <span class="font-black tabular-nums">${d.pts} pts</span>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }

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
            <img src="${COMPETITION_LOGOS.f1}" alt="F1" class="h-4 w-auto object-contain" />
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
  if (series === 'wec') rawRows = WEC_2026_DATA.hypercarDrivers;
  else if (series === 'imsa') rawRows = IMSA_2026_DATA.standings;
  else if (series === 'elms') rawRows = ELMS_2026_DATA.standings;
  else if (series === 'alms') rawRows = ALMS_2026_DATA.standings;
  else if (series === 'gtwc') rawRows = GTWC_2026_DATA.standings;
  else if (series === 'formulae') rawRows = EXTRA_SERIES_DRIVERS.formulae;
  else if (series === 'motogp') rawRows = EXTRA_SERIES_DRIVERS.motogp;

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

  return `
    <div class="rounded-3xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark overflow-hidden">
      <div class="px-4 py-3 border-b border-m3-outlineLight dark:border-m3-outlineDark font-black text-xs uppercase text-slate-500">
        Classement Constructeurs — ${escapeHtml(SERIES_BRANDING[series]?.label || series)}
      </div>
      <div class="divide-y divide-m3-outlineLight/60 dark:divide-m3-outlineDark/60">
        ${sorted.map((c, idx) => `
          <div class="px-4 py-3 flex items-center justify-between text-xs">
            <div class="flex items-center gap-3 min-w-0">
              <span class="w-5 font-black text-slate-400">#${idx + 1}</span>
              ${renderConstructorMini(c.name, c.color)}
              <span class="font-extrabold truncate">${escapeHtml(c.name)}</span>
            </div>
            <span class="font-black tabular-nums">${c.pts} pts</span>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

export function renderAutoHub() {
  const container = document.getElementById('view-autohub');
  if (!container) return;

  const yr = state.autoSeason || '2026';
  const seriesOrder = ['f1', 'wec', 'imsa', 'elms', 'alms', 'gtwc', 'motogp', 'formulae', 'nascar'];
  const activeBrand = SERIES_BRANDING[state.autoSeries] || SERIES_BRANDING.f1;
  const sessionActive = isSeriesSessionActive(state.autoSeries);

  const nextEv = getNextMotorsportEvent(state.autoSeries);
  const nextBannerHtml = nextEv && !state.autoSelectedRound ? `
    <div onclick='openCircuitFromCard(${JSON.stringify({ title: nextEv.name, venue: nextEv.circuit, leagueName: activeBrand.label, seriesId: state.autoSeries, classes: nextEv.classes || '' }).replace(/'/g, "&#39;")})'
         class="m3-touch cursor-pointer p-3.5 rounded-2xl bg-gradient-to-r from-blue-600/15 via-m3-surfaceLight dark:via-m3-surfaceDark to-emerald-500/10 border border-blue-500/30 ${activeBrand.headerClass} flex flex-wrap items-center justify-between gap-3">
      <div class="flex items-center gap-3 min-w-0">
        <span class="px-2.5 py-1 rounded-xl bg-blue-600 text-white text-xs font-black shrink-0">${nextEv.diffDays === 0 ? "AUJOURD'HUI" : `J-${nextEv.diffDays}`}</span>
        <div class="min-w-0">
          <p class="text-[10px] font-black uppercase text-blue-500">Prochaine épreuve • ${escapeHtml(activeBrand.label)}</p>
          <p class="font-extrabold text-xs sm:text-sm truncate">${escapeHtml(nextEv.name)} <span class="text-slate-500 font-semibold">• ${escapeHtml(nextEv.circuit)}</span></p>
        </div>
      </div>
      <span class="text-xs font-bold text-blue-500 shrink-0">${escapeHtml(nextEv.date)} • Tracé →</span>
    </div>
  ` : '';

  // Onglets dans l'ordre exact demandé : [En direct si actif] -> Calendrier -> Classement Pilotes -> Classement Constructeurs
  const navTabs = [];
  if (sessionActive) {
    navTabs.push({ id: 'live', label: '● En direct / Week-end en cours', live: true });
  }
  navTabs.push(
    { id: 'calendar', label: 'Calendrier' },
    { id: 'drivers', label: 'Classement Pilotes' },
    { id: 'constructors', label: 'Classement Constructeurs' },
  );

  const validTabIds = navTabs.map((t) => t.id);
  const activeTab = validTabIds.includes(state.autoSubTab) ? state.autoSubTab : (sessionActive ? 'live' : 'calendar');

  let bodyHtml = '';
  if (state.autoSelectedRound && state.autoSelectedRound.series === state.autoSeries) {
    const rdKey = `${state.autoSelectedRound.season}:${state.autoSelectedRound.ev.rd}`;
    const detailData = state.autoSeries === 'f1' ? state.f1RoundDetailCache[rdKey] : null;
    const isLoading = state.autoSeries === 'f1' && !detailData && state.isLoadingRoundDetail;
    bodyHtml = renderPastRoundDetailView(state.autoSelectedRound, detailData, isLoading);
  } else if (activeTab === 'live') {
    if (state.autoSeries === 'f1') bodyHtml = renderF1BroadcastLive(state.f1Live, yr);
    else if (state.autoSeries === 'wec') bodyHtml = renderWecTimingTower(WEC_2026_DATA.hypercarDrivers, 'hypercar', true);
    else if (state.autoSeries === 'formulae') bodyHtml = renderFormulaEStandings(EXTRA_SERIES_DRIVERS.formulae);
    else if (state.autoSeries === 'alms') bodyHtml = renderAlmsTimingTower(ALMS_2026_DATA.standings);
    else if (state.autoSeries === 'elms') bodyHtml = renderElmsTimingTower(ELMS_2026_DATA.standings, state.elmsClassFilter);
    else if (state.autoSeries === 'gtwc') bodyHtml = renderGtwcTimingTower(GTWC_2026_DATA.standings.filter((s) => s.cls === state.gtwcClassFilter), state.gtwcClassFilter);
    else bodyHtml = renderDriversStandingsTab(state.autoSeries, yr);
  } else if (activeTab === 'calendar') {
    if (state.autoSeries === 'nascar') {
      const events = state.nascarLive?.events || [];
      bodyHtml = events.length === 0
        ? `<div class="p-8 rounded-3xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark border-l-4 border-l-[#FFD659] text-center text-xs text-slate-500">Aucune course NASCAR programmée sur la fenêtre actuelle.</div>`
        : `<div class="space-y-2.5">${events.map((ev) => {
            const payload = JSON.stringify({ title: ev.name, venue: ev.competitions?.[0]?.venue?.fullName || '', leagueName: 'NASCAR Cup Series', seriesId: 'nascar' }).replace(/'/g, '&#39;');
            return `
              <div onclick='openCircuitFromCard(${payload})' class="m3-touch cursor-pointer p-4 rounded-2xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark border-l-4 border-l-[#E4002B] hover:border-blue-500 space-y-1">
                <p class="text-[10px] font-black text-[#FFD659] uppercase">NASCAR Cup Series</p>
                <p class="font-black text-sm">${escapeHtml(ev.name)}</p>
                <p class="text-xs text-slate-500">${escapeHtml(ev.competitions?.[0]?.venue?.fullName || '')}</p>
              </div>
            `;
          }).join('')}</div>`;
    } else {
      const cal = getSeriesCalendar(state.autoSeries, yr);
      bodyHtml = renderVerticalCalendarList(cal, state.autoSeries, yr, activeBrand.color);
    }
  } else if (activeTab === 'drivers') {
    bodyHtml = renderDriversStandingsTab(state.autoSeries, yr);
  } else if (activeTab === 'constructors') {
    bodyHtml = renderConstructorsStandingsTab(state.autoSeries, yr);
  }

  container.innerHTML = `
    <div class="max-w-6xl mx-auto space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 class="text-xl font-black">Sports Mécaniques</h1>
          <p class="text-xs text-slate-500">Habillages TV officiels • Synchro F1 Calendar (horaires locaux) &amp; tracés réels</p>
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
                    class="m3-touch shrink-0 h-10 px-3 rounded-2xl flex items-center justify-center transition border ${
                      active
                        ? 'ring-2 ring-blue-500 border-transparent shadow-md'
                        : 'bg-m3-surfaceLight dark:bg-m3-surfaceDark border-m3-outlineLight dark:border-m3-outlineDark opacity-80 hover:opacity-100'
                    }" style="${active ? `background:${b.color}` : ''}">
              ${b.logoOnlyHtml}
            </button>
          `;
        }).join('')}
      </div>

      ${!state.autoSelectedRound ? `
        <div class="flex flex-wrap items-center gap-2">
          ${navTabs.map((t) => {
            const isSel = activeTab === t.id;
            return `
              <button onclick="setAutoSubTab('${t.id}')" class="m3-touch px-4 py-2 rounded-full text-xs font-black transition ${
                isSel
                  ? (t.live ? 'bg-red-600 text-white shadow' : 'bg-blue-600 text-white shadow')
                  : (t.live ? 'bg-red-500/15 text-red-500 border border-red-500/30' : 'bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark text-slate-600 dark:text-slate-300')
              }">${escapeHtml(t.label)}</button>
            `;
          }).join('')}
        </div>
      ` : ''}

      ${nextBannerHtml}
      ${bodyHtml}
    </div>
  `;
}

export async function openRoundDetail(ctx) {
  state.autoSelectedRound = ctx;
  if (ctx.series === 'f1') {
    state.isLoadingRoundDetail = true;
    renderAutoHub();
    await fetchF1RoundDetail(ctx.season, ctx.ev.rd);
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
  state.nascarLive = null;
  state.f1RoundDetailCache = {};
  await loadAutoHubData(true);
  await ensureF1DriversAndSeason(true);
  renderAutoHub();
}
