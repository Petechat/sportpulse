import { state } from '../core/state.js';
import { escapeHtml, escapeJsStr } from '../core/utils.js';
import { COMPETITION_LOGOS, findOpenF1DriverMeta, getConstructorMeta } from '../providers/entities.js';
import {
  ALMS_2026_DATA,
  ELMS_2026_DATA,
  GTWC_2026_DATA,
  IMSA_2026_DATA,
  WEC_2026_DATA,
  loadAutoHubData,
} from '../providers/motorsport.js';
import { ensureF1DriversAndSeason, getNextMotorsportEvent, getSeriesCalendar } from '../providers/motorsport-cal.js';

const SERIES_BRANDING = {
  f1: {
    label: 'Formule 1',
    color: '#E10600',
    badge: 'F1',
    headerClass: 'border-l-4 border-[#E10600]',
    logoHtml: `<span class="px-1.5 py-0.5 rounded bg-[#E10600] text-white font-black italic text-[10px] tracking-tighter">F1</span>`,
  },
  wec: {
    label: 'FIA WEC',
    color: '#10B981',
    badge: 'WEC',
    headerClass: 'border-l-4 border-[#10B981]',
    logoHtml: `<span class="px-1.5 py-0.5 rounded bg-[#003B73] text-white font-black text-[10px] tracking-tight">WEC</span>`,
  },
  imsa: {
    label: 'IMSA WeatherTech',
    color: '#E31B23',
    badge: 'IMSA',
    headerClass: 'border-l-4 border-[#E31B23]',
    logoHtml: `<img src="${COMPETITION_LOGOS.imsa}" alt="IMSA" class="h-4 w-auto object-contain bg-white rounded px-1" onerror="this.outerHTML='<span class=\\'px-1.5 py-0.5 rounded bg-[#E31B23] text-white font-black text-[10px]\\'>IMSA</span>'" />`,
  },
  elms: {
    label: 'ELMS',
    color: '#2563EB',
    badge: 'ELMS',
    headerClass: 'border-l-4 border-[#2563EB]',
    logoHtml: `<span class="px-1.5 py-0.5 rounded bg-[#1E3A8A] text-white font-black text-[10px]">ELMS</span>`,
  },
  alms: {
    label: 'ALMS',
    color: '#8B5CF6',
    badge: 'ALMS',
    headerClass: 'border-l-4 border-[#8B5CF6]',
    logoHtml: `<span class="px-1.5 py-0.5 rounded bg-[#6D28D9] text-white font-black text-[10px]">ALMS</span>`,
  },
  gtwc: {
    label: 'GT World Challenge',
    color: '#3B82F6',
    badge: 'GTWC',
    headerClass: 'border-l-4 border-[#3B82F6]',
    logoHtml: `<span class="px-1.5 py-0.5 rounded bg-[#0284C7] text-white font-black text-[10px]">SRO</span>`,
  },
  motogp: {
    label: 'MotoGP',
    color: '#18181B',
    badge: 'MGP',
    headerClass: 'border-l-4 border-zinc-400',
    logoHtml: `<span class="px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-600 text-white font-black italic text-[10px]">MGP</span>`,
  },
  formulae: {
    label: 'Formula E',
    color: '#06B6D4',
    badge: 'FE',
    headerClass: 'border-l-4 border-[#06B6D4]',
    logoHtml: `<span class="px-1.5 py-0.5 rounded bg-[#06B6D4] text-slate-950 font-black italic text-[10px] -skew-x-12 inline-block">FE</span>`,
  },
  nascar: {
    label: 'NASCAR',
    color: '#EAB308',
    badge: 'NASCAR',
    headerClass: 'border-l-4 border-[#FFD659]',
    logoHtml: `<span class="inline-flex h-4 rounded overflow-hidden border border-slate-700"><span class="w-1 bg-[#FFD659]"></span><span class="w-1 bg-[#E4002B]"></span><span class="w-1 bg-[#007AC2]"></span><span class="px-1 bg-black text-white font-black text-[9px] flex items-center">NAS</span></span>`,
  },
};

function getClassPlateColor(cls = '') {
  const c = String(cls).toUpperCase();
  if (c.includes('HYPERCAR')) return 'bg-[#DC2626] text-white';
  if (c.includes('GTP')) return 'bg-zinc-900 text-white border border-slate-600';
  if (c.includes('GTD PRO')) return 'bg-[#E31B23] text-white';
  if (c.includes('GTD') || c.includes('LMGT3') || c === 'GT') return 'bg-[#00AE42] text-white';
  if (c.includes('LMP2 PRO')) return 'bg-[#1E3A8A] text-white';
  if (c.includes('LMP2')) return 'bg-[#3A53A4] text-white';
  if (c.includes('LMP3')) return 'bg-[#F26829] text-white';
  if (c === 'PRO') return 'bg-blue-600 text-white';
  if (c === 'GOLD') return 'bg-amber-500 text-slate-950';
  if (c === 'SILVER') return 'bg-slate-400 text-slate-950';
  if (c === 'BRONZE') return 'bg-amber-800 text-white';
  return 'bg-slate-600 text-white';
}

function renderTyreBadge(compound) {
  const c = String(compound || '').toUpperCase();
  const map = {
    SOFT: 'bg-red-500 text-white',
    MEDIUM: 'bg-amber-400 text-slate-950',
    HARD: 'bg-slate-200 text-slate-900',
    INTERMEDIATE: 'bg-emerald-500 text-white',
    WET: 'bg-blue-500 text-white',
  };
  const cls = map[c] || 'bg-slate-500/20 text-slate-400';
  return `<span class="px-2 py-0.5 rounded-full text-[10px] font-black ${cls}">${escapeHtml(c || '-')}</span>`;
}

function renderConstructorBadge(teamOrChassis, colorOverride = '') {
  const m = getConstructorMeta(teamOrChassis);
  const bg = colorOverride || m.bg;
  if (m.logo) {
    return `
      <span class="w-8 h-8 rounded-lg bg-white dark:bg-slate-900 border border-m3-outlineLight dark:border-m3-outlineDark p-1 inline-flex items-center justify-center shrink-0 shadow-sm" title="${escapeHtml(teamOrChassis)}">
        <img src="${escapeHtml(m.logo)}" alt="${escapeHtml(m.abbr)}" class="w-full h-full object-contain"
          onerror="this.parentElement.outerHTML='<span class=\\'w-8 h-8 rounded-lg inline-flex items-center justify-center text-[9px] font-black text-white shrink-0 shadow-sm\\' style=\\'background:${bg}\\'>${escapeHtml(m.abbr)}</span>'" />
      </span>
    `;
  }
  return `<span class="w-8 h-8 rounded-lg inline-flex items-center justify-center text-[9px] font-black text-white shrink-0 shadow-sm" style="background:${bg}" title="${escapeHtml(teamOrChassis)}">${escapeHtml(m.abbr)}</span>`;
}

function renderDriverAvatar(name, code = '', color = '#475569') {
  const f1Meta = findOpenF1DriverMeta(name, code);
  const pKey = f1Meta ? Object.keys(f1Meta).find((k) => k.endsWith('_url') && k.startsWith('h')) : '';
  const photo = (pKey && f1Meta[pKey]) || '';
  const init = String(name || code || '?').split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  if (photo) {
    return `<img src="${escapeHtml(photo)}" alt="" class="w-8 h-8 rounded-full object-cover bg-slate-800 border border-slate-700 shrink-0" onerror="this.style.display='none'" />`;
  }
  return `<span class="w-8 h-8 rounded-full inline-flex items-center justify-center text-[10px] font-black text-white shrink-0" style="background:${color}">${escapeHtml(init)}</span>`;
}

function renderChampionshipSimulator(series, title, entries, ptsArr) {
  const sel = state.simSelections[series] || ['', '', ''];
  const projected = entries.map((e) => {
    let bonus = 0;
    if (sel[0] === e.id) bonus += ptsArr[0];
    if (sel[1] === e.id) bonus += ptsArr[1];
    if (sel[2] === e.id) bonus += ptsArr[2];
    return { ...e, bonus, total: e.pts + bonus };
  }).sort((a, b) => b.total - a.total);

  return `
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <div class="p-5 rounded-3xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark space-y-3">
        <div class="flex items-center justify-between">
          <h3 class="font-black text-sm">${escapeHtml(title)}</h3>
          <button onclick="resetSim('${series}')" class="text-xs font-bold text-blue-500 hover:underline">Réinitialiser</button>
        </div>
        ${['P1 (Vainqueur)', 'P2', 'P3'].map((lbl, idx) => `
          <div class="space-y-1">
            <label class="text-xs font-bold text-slate-500">${lbl} (+${ptsArr[idx]} pts)</label>
            <select onchange="updateSimSelect('${series}', ${idx}, this.value)" class="w-full px-3 py-2 rounded-xl text-xs bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark border border-m3-outlineLight dark:border-m3-outlineDark">
              <option value="">-- Choisir --</option>
              ${entries.map((e) => `<option value="${escapeHtml(e.id)}" ${sel[idx] === e.id ? 'selected' : ''}>${escapeHtml(e.label)} (${e.pts} pts)</option>`).join('')}
            </select>
          </div>
        `).join('')}
      </div>

      <div class="rounded-3xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark overflow-hidden">
        <div class="px-4 py-3 border-b border-m3-outlineLight dark:border-m3-outlineDark font-black text-xs uppercase text-slate-500">Classement Projeté</div>
        <div class="divide-y divide-m3-outlineLight/60 dark:divide-m3-outlineDark/60">
          ${projected.map((p, i) => `
            <div class="px-4 py-2.5 flex items-center justify-between text-xs ${p.bonus > 0 ? 'bg-emerald-500/10' : ''}">
              <span class="font-bold"><span class="text-slate-400 mr-2">#${i + 1}</span>${escapeHtml(p.label)}</span>
              <span class="font-black tabular-nums">${p.total} pts ${p.bonus > 0 ? `<span class="text-emerald-500 text-[10px]">(+${p.bonus})</span>` : ''}</span>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

function renderEnduranceRaceCard(c, seriesId, seriesLabel, accentText, accentBorder) {
  const payload = JSON.stringify({
    title: c.name,
    venue: c.circuit || '',
    leagueName: seriesLabel,
    seriesId,
    classes: c.classes || '',
    round: c.rd ? `Manche ${c.rd}` : (c.type || ''),
    date: c.isoDate || '',
  });
  return `
    <div onclick='openCircuitFromCard(${payload.replace(/'/g, "&#39;")})' class="m3-touch cursor-pointer p-4 rounded-2xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border ${c.highlight ? accentBorder : 'border-m3-outlineLight dark:border-m3-outlineDark'} hover:border-blue-500 transition space-y-1.5">
      <div class="flex justify-between items-center text-[10px] font-black ${accentText}">
        <span>${c.tvTag ? escapeHtml(c.tvTag) : (c.rd ? `MANCHE ${c.rd}` : escapeHtml(c.type || seriesLabel))}</span>
        <span class="px-1.5 py-0.5 rounded bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark text-slate-500 dark:text-slate-300">${escapeHtml(c.flag || '')}</span>
      </div>
      <p class="font-black text-sm leading-snug">${escapeHtml(c.name)}</p>
      <p class="text-[11px] text-slate-500 truncate">${escapeHtml(c.circuit || '')}</p>
      <div class="flex items-center justify-between pt-1">
        <span class="text-[11px] font-bold text-slate-400">${escapeHtml(c.date)}</span>
        <span class="text-[10px] font-bold text-blue-500">Tracé &amp; infos →</span>
      </div>
    </div>
  `;
}

function renderCrewRow(d, seriesName, classNameOverride = '') {
  const clsLabel = classNameOverride || d.cls || '';
  const payload = JSON.stringify({ ...d, seriesName });
  return `
    <div onclick='openCrewFromCard(${payload.replace(/'/g, "&#39;")})' class="m3-touch cursor-pointer px-4 py-3 flex items-center justify-between text-xs hover:bg-blue-500/5 transition">
      <div class="flex items-center gap-3 min-w-0">
        <span class="font-black text-slate-400 w-5 shrink-0">#${d.pos}</span>
        ${renderConstructorBadge(`${d.team} ${d.chassis || ''}`, d.color)}
        <div class="min-w-0">
          <div class="flex items-center gap-1.5 flex-wrap">
            ${clsLabel ? `<span class="px-1.5 py-0.5 rounded text-[9px] font-black uppercase ${getClassPlateColor(clsLabel)}">${escapeHtml(clsLabel)}</span>` : ''}
            <span class="font-black text-slate-400">${escapeHtml(d.car)}</span>
            <span class="font-extrabold uppercase truncate">${escapeHtml(d.team)}</span>
          </div>
          <p class="text-[10px] text-slate-500 truncate mt-0.5">${escapeHtml(d.crew)}${d.chassis ? ` • ${escapeHtml(d.chassis)}` : ''}</p>
        </div>
      </div>
      <div class="flex items-center gap-2 shrink-0">
        <span class="font-black tabular-nums">${d.pts} pts</span>
        <span class="material-symbols-outlined text-[15px] text-slate-400">chevron_right</span>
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

  const nextEv = getNextMotorsportEvent(state.autoSeries);
  const nextBannerHtml = nextEv ? `
    <div onclick='openCircuitFromCard(${JSON.stringify({ title: nextEv.name, venue: nextEv.circuit, leagueName: activeBrand.label, seriesId: state.autoSeries, classes: nextEv.classes || '' }).replace(/'/g, "&#39;")})' class="m3-touch cursor-pointer p-3.5 rounded-2xl bg-gradient-to-r from-blue-600/15 via-m3-surfaceLight dark:via-m3-surfaceDark to-emerald-500/10 border border-blue-500/30 ${activeBrand.headerClass} flex flex-wrap items-center justify-between gap-3">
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

  let bodyHtml = '';

  if (state.autoSeries === 'f1') {
    const subTabs = [
      { id: 'live',      label: 'Dernière Session & Télémétrie' },
      { id: 'standings', label: `Classements Pilotes & Écuries (${yr})` },
      { id: 'calendar',  label: `Calendrier F1 (${yr})` },
      { id: 'sim',       label: 'Simulateur Titre' },
    ];
    const f1 = state.f1Live;
    const jol = state.f1Jolpica;

    let f1Content = '';
    if (state.isLoadingF1) {
      f1Content = `<div class="p-10 text-center text-xs text-slate-500">Chargement des données Formule 1...</div>`;
    } else if (state.autoSubTab === 'live') {
      const sess = f1?.session;
      const timing = f1?.timing || [];
      f1Content = `
        <div class="space-y-4">
          ${sess ? `
            <div onclick='openCircuitFromCard(${JSON.stringify({ title: sess.meeting_name || sess.circuit_short_name, venue: sess.circuit_short_name || sess.location, leagueName: 'Formule 1', seriesId: 'f1', classes: sess.session_name }).replace(/'/g, "&#39;")})' class="m3-touch cursor-pointer p-4 rounded-2xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark border-l-4 border-l-[#E10600] hover:border-blue-500 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p class="text-[10px] font-black uppercase text-[#E10600]">${escapeHtml(sess.session_type || 'Session')}</p>
                <h3 class="font-black text-base">${escapeHtml(sess.meeting_name || sess.circuit_short_name || 'Grand Prix F1')}</h3>
                <p class="text-xs text-slate-500">${escapeHtml(sess.country_name || '')} • ${escapeHtml(sess.session_name || '')}</p>
              </div>
              <div class="flex items-center gap-3">
                ${f1.weather ? `<span class="text-xs font-bold text-slate-500">Piste ${f1.weather.track_temperature ?? '-'}°C • Air ${f1.weather.air_temperature ?? '-'}°C</span>` : ''}
                <span class="text-xs font-bold text-blue-500">Tracé →</span>
              </div>
            </div>
          ` : ''}
          <div class="rounded-3xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark overflow-hidden">
            <div class="px-4 py-3 border-b border-m3-outlineLight dark:border-m3-outlineDark font-black text-xs uppercase text-slate-500 flex items-center justify-between">
              <span>Timing Tower — Session</span>
              <span class="text-[10px] font-black text-[#E10600]">OPENF1</span>
            </div>
            ${timing.length === 0 ? `<p class="p-6 text-xs text-slate-500 text-center">Aucune donnée de télémétrie disponible pour le moment.</p>` : `
              <div class="divide-y divide-m3-outlineLight/60 dark:divide-m3-outlineDark/60">
                ${timing.map((t) => `
                  <div onclick="openAthleteModal('${escapeJsStr(t.name)}', '${escapeJsStr(t.team)}')" class="m3-touch cursor-pointer px-4 py-2.5 flex items-center justify-between text-xs hover:bg-blue-500/5">
                    <div class="flex items-center gap-2.5 min-w-0">
                      <span class="w-1 h-6 rounded-full shrink-0" style="background:${t.color || '#E10600'}"></span>
                      <span class="w-6 font-black text-slate-400 tabular-nums shrink-0">P${t.pos}</span>
                      ${renderDriverAvatar(t.name, t.code, t.color)}
                      ${renderConstructorBadge(t.team, t.color)}
                      <div class="min-w-0">
                        <p class="font-extrabold truncate">${escapeHtml(t.name)} <span class="text-slate-400 font-semibold">(${escapeHtml(t.code)})</span></p>
                        <p class="text-[10px] text-slate-500 truncate">${escapeHtml(t.team)}</p>
                      </div>
                    </div>
                    <div>${renderTyreBadge(t.compound)}</div>
                  </div>
                `).join('')}
              </div>
            `}
          </div>
        </div>
      `;
    } else if (state.autoSubTab === 'standings') {
      const drivers = jol?.drivers || [];
      const cons = jol?.constructors || [];
      f1Content = `
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div class="rounded-3xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark overflow-hidden">
            <div class="px-4 py-3 border-b border-m3-outlineLight dark:border-m3-outlineDark font-black text-xs uppercase text-slate-500">Championnat Pilotes (${yr})</div>
            <div class="divide-y divide-m3-outlineLight/60 dark:divide-m3-outlineDark/60">
              ${drivers.map((d) => {
                const fullName = `${d.Driver?.givenName || ''} ${d.Driver?.familyName || ''}`.trim();
                const teamName = d.Constructors?.[0]?.name || '';
                const f1Meta = findOpenF1DriverMeta(fullName, d.Driver?.code || '');
                const teamColor = f1Meta?.team_colour ? `#${f1Meta.team_colour}` : '';
                return `
                  <div onclick="openAthleteModal('${escapeJsStr(fullName)}', '${escapeJsStr(teamName)}')" class="m3-touch cursor-pointer px-4 py-2.5 flex items-center justify-between text-xs hover:bg-blue-500/5">
                    <div class="flex items-center gap-2.5 min-w-0">
                      <span class="w-1 h-6 rounded-full shrink-0" style="background:${teamColor || '#E10600'}"></span>
                      <span class="font-black text-slate-400 w-5 shrink-0">#${escapeHtml(d.position)}</span>
                      ${renderDriverAvatar(fullName, d.Driver?.code || '', teamColor || '#475569')}
                      ${renderConstructorBadge(teamName, teamColor)}
                      <div class="min-w-0">
                        <p class="font-extrabold truncate">${escapeHtml(fullName)}</p>
                        <p class="text-[10px] text-slate-400 truncate">${escapeHtml(teamName)}</p>
                      </div>
                    </div>
                    <span class="font-black tabular-nums shrink-0">${escapeHtml(d.points)} pts</span>
                  </div>
                `;
              }).join('') || '<p class="p-4 text-xs text-slate-500">Classement indisponible.</p>'}
            </div>
          </div>
          <div class="rounded-3xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark overflow-hidden">
            <div class="px-4 py-3 border-b border-m3-outlineLight dark:border-m3-outlineDark font-black text-xs uppercase text-slate-500">Championnat Constructeurs (${yr})</div>
            <div class="divide-y divide-m3-outlineLight/60 dark:divide-m3-outlineDark/60">
              ${cons.map((c) => `
                <div class="px-4 py-2.5 flex items-center justify-between text-xs">
                  <div class="flex items-center gap-2.5 min-w-0">
                    <span class="font-black text-slate-400 w-5 shrink-0">#${escapeHtml(c.position)}</span>
                    ${renderConstructorBadge(c.Constructor?.name || '')}
                    <strong class="truncate">${escapeHtml(c.Constructor?.name)}</strong>
                  </div>
                  <span class="font-black tabular-nums shrink-0">${escapeHtml(c.points)} pts</span>
                </div>
              `).join('') || '<p class="p-4 text-xs text-slate-500">Classement indisponible.</p>'}
            </div>
          </div>
        </div>
      `;
    } else if (state.autoSubTab === 'calendar') {
      const races = jol?.races || [];
      f1Content = `
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          ${races.map((r) => {
            const payload = JSON.stringify({
              title: r.raceName,
              venue: r.Circuit?.circuitName || '',
              leagueName: `Formule 1 (${yr})`,
              seriesId: 'f1',
              classes: 'Formule 1',
              round: `Manche ${r.round}`,
              date: r.date || '',
            });
            return `
              <div onclick='openCircuitFromCard(${payload.replace(/'/g, "&#39;")})' class="m3-touch cursor-pointer p-4 rounded-2xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark hover:border-blue-500 transition space-y-1.5">
                <span class="text-[10px] font-black text-[#E10600] uppercase">Manche ${escapeHtml(r.round)}</span>
                <p class="font-black text-sm">${escapeHtml(r.raceName)}</p>
                <p class="text-xs text-slate-500 truncate">${escapeHtml(r.Circuit?.circuitName || '')}</p>
                <div class="flex items-center justify-between pt-1">
                  <span class="text-[11px] font-bold text-slate-400">${escapeHtml(r.date)}</span>
                  <span class="text-[10px] font-bold text-blue-500">Tracé &amp; infos →</span>
                </div>
              </div>
            `;
          }).join('') || `<p class="text-xs text-slate-500">Calendrier ${yr} indisponible pour le moment.</p>`}
        </div>
      `;
    } else {
      const entries = (jol?.drivers || []).slice(0, 10).map((d) => ({
        id: d.Driver?.driverId || d.position,
        label: `${d.Driver?.givenName || ''} ${d.Driver?.familyName || ''}`.trim(),
        pts: Number(d.points || 0),
      }));
      f1Content = renderChampionshipSimulator('f1', 'Simulateur Prochain Grand Prix F1', entries, [25, 18, 15]);
    }

    bodyHtml = `
      <div class="flex items-center gap-1.5 overflow-x-auto m3-hscroll pb-1">
        ${subTabs.map((t) => `
          <button onclick="setAutoSubTab('${t.id}')" class="m3-touch shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold ${
            state.autoSubTab === t.id ? 'bg-[#E10600] text-white' : 'bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark text-slate-600 dark:text-slate-300'
          }">${t.label}</button>
        `).join('')}
      </div>
      ${f1Content}
    `;
  } else if (state.autoSeries === 'wec') {
    const subTabs = [
      { id: 'standings', label: 'Classements Hypercar & LMGT3' },
      { id: 'calendar',  label: `Calendrier WEC (${yr})` },
      { id: 'sim',       label: 'Simulateur Titre' },
    ];
    let wecHtml = '';
    if (state.autoSubTab === 'calendar') {
      const cal = getSeriesCalendar('wec', yr);
      wecHtml = `<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">${cal.map((c) => renderEnduranceRaceCard(c, 'wec', `FIA WEC ${yr}`, 'text-emerald-500', 'border-emerald-500/60')).join('')}</div>`;
    } else if (state.autoSubTab === 'sim') {
      const entries = WEC_2026_DATA.hypercarDrivers.map((d) => ({ id: d.car, label: `${d.car} ${d.team}`, pts: d.pts }));
      wecHtml = renderChampionshipSimulator('wec', 'Simulateur Championnat WEC Hypercar', entries, state.wecSimLeMans ? [50, 36, 30] : [25, 18, 15]);
    } else {
      const isGt = state.wecClassFilter === 'lmgt3';
      const list = isGt ? WEC_2026_DATA.lmgt3Drivers : WEC_2026_DATA.hypercarDrivers;
      wecHtml = `
        <div class="flex gap-2 mb-3">
          <button onclick="setWecClass('hypercar')" class="px-3.5 py-1.5 rounded-full text-xs font-extrabold ${!isGt ? 'bg-[#DC2626] text-white' : 'bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark'}">HYPERCAR</button>
          <button onclick="setWecClass('lmgt3')" class="px-3.5 py-1.5 rounded-full text-xs font-extrabold ${isGt ? 'bg-[#00AE42] text-white' : 'bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark'}">LMGT3</button>
        </div>
        <div class="rounded-3xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark divide-y divide-m3-outlineLight/60 dark:divide-m3-outlineDark/60">
          ${list.map((d) => renderCrewRow(d, 'FIA WEC', isGt ? 'LMGT3' : 'Hypercar')).join('')}
        </div>
      `;
    }
    bodyHtml = `
      <div class="flex items-center gap-1.5 overflow-x-auto m3-hscroll pb-1">
        ${subTabs.map((t) => `<button onclick="setAutoSubTab('${t.id}')" class="m3-touch shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold ${state.autoSubTab === t.id ? 'bg-emerald-600 text-white' : 'bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark text-slate-600 dark:text-slate-300'}">${t.label}</button>`).join('')}
      </div>
      ${wecHtml}
    `;
  } else if (state.autoSeries === 'imsa') {
    const cal = getSeriesCalendar('imsa', yr);
    bodyHtml = `
      <div class="space-y-4">
        <div class="rounded-3xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark border-l-4 border-l-[#E31B23] divide-y divide-m3-outlineLight/60 dark:divide-m3-outlineDark/60">
          <div class="px-4 py-3 font-black text-xs uppercase text-[#E31B23] flex items-center justify-between">
            <span>IMSA WeatherTech SportsCar Championship</span>
            <span class="flex gap-1">
              <span class="px-1.5 py-0.5 rounded text-[9px] bg-zinc-900 text-white">GTP</span>
              <span class="px-1.5 py-0.5 rounded text-[9px] bg-[#3A53A4] text-white">LMP2</span>
              <span class="px-1.5 py-0.5 rounded text-[9px] bg-[#E31B23] text-white">GTD PRO</span>
              <span class="px-1.5 py-0.5 rounded text-[9px] bg-[#00AE42] text-white">GTD</span>
            </span>
          </div>
          ${IMSA_2026_DATA.standings.map((d) => renderCrewRow(d, `IMSA ${d.cls}`, d.cls)).join('')}
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          ${cal.map((c) => renderEnduranceRaceCard(c, 'imsa', `IMSA WeatherTech ${yr}`, 'text-[#E31B23]', 'border-[#E31B23]/60')).join('')}
        </div>
      </div>
    `;
  } else if (state.autoSeries === 'elms') {
    const cal = getSeriesCalendar('elms', yr);
    bodyHtml = `
      <div class="space-y-4">
        <div class="rounded-3xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark border-l-4 border-l-[#2563EB] divide-y divide-m3-outlineLight/60 dark:divide-m3-outlineDark/60">
          <div class="px-4 py-3 font-black text-xs uppercase text-blue-500">European Le Mans Series (LMP2 • LMP3 • LMGT3)</div>
          ${ELMS_2026_DATA.standings.map((d) => renderCrewRow(d, 'ELMS LMP2', 'LMP2')).join('')}
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          ${cal.map((c) => renderEnduranceRaceCard(c, 'elms', `ELMS ${yr}`, 'text-blue-500', 'border-blue-500/60')).join('')}
        </div>
      </div>
    `;
  } else if (state.autoSeries === 'alms') {
    const cal = getSeriesCalendar('alms', yr);
    bodyHtml = `
      <div class="space-y-4">
        <div class="rounded-3xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark border-l-4 border-l-[#8B5CF6] divide-y divide-m3-outlineLight/60 dark:divide-m3-outlineDark/60">
          <div class="px-4 py-3 font-black text-xs uppercase text-purple-500">Asian Le Mans Series (LMP2 • LMP3 • GT)</div>
          ${ALMS_2026_DATA.standings.map((d) => renderCrewRow(d, 'ALMS LMP2', 'LMP2')).join('')}
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          ${cal.map((c) => renderEnduranceRaceCard(c, 'alms', `ALMS ${yr}`, 'text-purple-500', 'border-purple-500/60')).join('')}
        </div>
      </div>
    `;
  } else if (state.autoSeries === 'gtwc') {
    const filtered = GTWC_2026_DATA.standings.filter((s) => s.cls === state.gtwcClassFilter);
    const cal = getSeriesCalendar('gtwc', yr);
    bodyHtml = `
      <div class="flex flex-wrap gap-2">
        ${['Pro', 'Gold', 'Silver', 'Bronze'].map((c) => `<button onclick="setGtwcClass('${c}')" class="px-3.5 py-1.5 rounded-full text-xs font-bold ${state.gtwcClassFilter === c ? 'bg-blue-600 text-white' : 'bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark'}">Catégorie ${c}</button>`).join('')}
      </div>
      <div class="rounded-3xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark divide-y divide-m3-outlineLight/60 dark:divide-m3-outlineDark/60">
        ${filtered.map((d) => renderCrewRow(d, `GTWC ${d.cls}`, d.cls)).join('')}
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        ${cal.map((c) => renderEnduranceRaceCard(c, 'gtwc', `GT World Challenge ${yr}`, 'text-blue-500', 'border-blue-500/60')).join('')}
      </div>
    `;
  } else if (state.autoSeries === 'motogp' || state.autoSeries === 'formulae') {
    const cal = getSeriesCalendar(state.autoSeries, yr);
    const lbl = state.autoSeries === 'motogp' ? `MotoGP ${yr}` : `Formula E ${yr}`;
    const accent = state.autoSeries === 'motogp' ? 'text-zinc-300' : 'text-[#06B6D4]';
    bodyHtml = `
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        ${cal.map((c) => renderEnduranceRaceCard(c, state.autoSeries, lbl, accent, 'border-blue-500/60')).join('')}
      </div>
    `;
  } else if (state.autoSeries === 'nascar') {
    const events = state.nascarLive?.events || [];
    bodyHtml = events.length === 0
      ? `<div class="p-8 rounded-3xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark border-l-4 border-l-[#FFD659] text-center text-xs text-slate-500">Aucune course NASCAR programmée sur la fenêtre actuelle.</div>`
      : `<div class="grid grid-cols-1 md:grid-cols-2 gap-3">${events.map((ev) => {
          const payload = JSON.stringify({ title: ev.name, venue: ev.competitions?.[0]?.venue?.fullName || '', leagueName: 'NASCAR Cup Series', seriesId: 'nascar' });
          return `
            <div onclick='openCircuitFromCard(${payload.replace(/'/g, "&#39;")})' class="m3-touch cursor-pointer p-4 rounded-2xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark border-l-4 border-l-[#E4002B] hover:border-blue-500 space-y-1">
              <p class="text-[10px] font-black text-[#FFD659] uppercase">NASCAR Cup Series</p>
              <p class="font-black text-sm">${escapeHtml(ev.name)}</p>
              <p class="text-xs text-slate-500">${escapeHtml(ev.competitions?.[0]?.venue?.fullName || '')}</p>
            </div>
          `;
        }).join('')}</div>`;
  }

  container.innerHTML = `
    <div class="max-w-6xl mx-auto space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 class="text-xl font-black">Sports Mécaniques</h1>
          <p class="text-xs text-slate-500">F1, WEC, IMSA, ELMS, ALMS, GTWC, MotoGP, Formula E &amp; NASCAR • Logos officiels &amp; tracés réels</p>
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

      ${nextBannerHtml}

      <div class="flex items-center gap-2 overflow-x-auto m3-hscroll pb-1">
        ${seriesOrder.map((id) => {
          const b = SERIES_BRANDING[id];
          const active = state.autoSeries === id;
          return `
            <button onclick="setAutoSeries('${id}')" class="m3-touch shrink-0 px-3.5 py-2 rounded-full text-xs font-extrabold flex items-center gap-2 ${
              active ? 'text-white shadow' : 'bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark text-slate-600 dark:text-slate-300'
            }" style="${active ? `background:${b.color}` : ''}">
              ${b.logoHtml}
              <span>${b.label}</span>
            </button>
          `;
        }).join('')}
      </div>

      ${bodyHtml}
    </div>
  `;
}

export async function refreshAutoHub() {
  state.f1Live = null;
  state.f1Jolpica = null;
  state.openwecSeriesData = {};
  state.nascarLive = null;
  await loadAutoHubData(true);
  await ensureF1DriversAndSeason(true);
  renderAutoHub();
}
