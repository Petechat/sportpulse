import { state } from '../core/state.js';
import { escapeHtml, escapeJsStr } from '../core/utils.js';
import {
  WEC_2026_DATA,
  IMSA_2026_DATA,
  ELMS_2026_DATA,
  ALMS_2026_DATA,
  GTWC_2026_DATA,
  EXTRA_MOTORSPORT_CALENDARS,
  loadAutoHubData,
} from '../providers/motorsport.js';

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

function renderRaceCardHtml({ title, series, circuit, date, round, flag, classes, color, highlight, seriesId }) {
  const payload = JSON.stringify({ title, series, circuit, date, round, classes, color, seriesId })
    .replace(/"/g, '&quot;');
  return `
    <div onclick="openMotorsportEventModal(${payload})" class="m3-touch cursor-pointer p-4 rounded-2xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border ${highlight ? 'border-emerald-500/60' : 'border-m3-outlineLight dark:border-m3-outlineDark'} hover:border-blue-500 transition space-y-1.5 flex flex-col justify-between">
      <div>
        <div class="flex justify-between text-[10px] font-black" style="color:${color}">
          <span>${escapeHtml(round || series)}</span>
          <span>${escapeHtml(flag || '')}</span>
        </div>
        <p class="font-black text-sm mt-1 leading-snug">${escapeHtml(title)}</p>
        ${circuit ? `<p class="text-[11px] text-slate-500 mt-0.5">${escapeHtml(circuit)}</p>` : ''}
      </div>
      <div class="flex items-center justify-between pt-1.5">
        <span class="text-[11px] font-bold text-slate-400">${escapeHtml(date)}</span>
        <span class="text-[10px] font-bold text-blue-500 flex items-center gap-0.5">
          Tracé <span class="material-symbols-outlined text-[13px]">route</span>
        </span>
      </div>
    </div>
  `;
}

export function renderAutoHub() {
  const container = document.getElementById('view-autohub');
  if (!container) return;

  const seriesTabs = [
    { id: 'f1',       label: 'Formule 1',         color: '#EF4444' },
    { id: 'wec',      label: 'FIA WEC',           color: '#10B981' },
    { id: 'imsa',     label: 'IMSA',              color: '#F59E0B' },
    { id: 'elms',     label: 'ELMS',              color: '#2563EB' },
    { id: 'alms',     label: 'ALMS',              color: '#8B5CF6' },
    { id: 'gtwc',     label: 'GT World Challenge', color: '#3B82F6' },
    { id: 'motogp',   label: 'MotoGP',            color: '#F97316' },
    { id: 'formulae', label: 'Formula E',         color: '#06B6D4' },
    { id: 'nascar',   label: 'NASCAR',            color: '#EAB308' },
  ];

  let bodyHtml = '';

  if (state.autoSeries === 'f1') {
    const subTabs = [
      { id: 'live',      label: 'Dernière Session & Télémétrie' },
      { id: 'standings', label: 'Classements Pilotes & Écuries' },
      { id: 'calendar',  label: 'Calendrier F1' },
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
            <div class="p-4 rounded-2xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark flex flex-wrap items-center justify-between gap-3">
              <div>
                <p class="text-[10px] font-black uppercase text-red-500">${escapeHtml(sess.session_type || 'Session')}</p>
                <h3 class="font-black text-base">${escapeHtml(sess.meeting_name || sess.circuit_short_name || 'Grand Prix F1')}</h3>
                <p class="text-xs text-slate-500">${escapeHtml(sess.country_name || '')} • ${escapeHtml(sess.session_name || '')}</p>
              </div>
              <div class="flex items-center gap-3">
                ${f1.weather ? `<div class="text-xs font-bold text-slate-500">Piste ${f1.weather.track_temperature ?? '-'}°C • Air ${f1.weather.air_temperature ?? '-'}°C</div>` : ''}
                <button onclick="openMotorsportEventModal(${JSON.stringify({
                  title: sess.meeting_name || 'Grand Prix F1',
                  series: 'Formule 1',
                  circuit: sess.circuit_short_name || sess.location || '',
                  date: sess.date_start ? sess.date_start.slice(0, 10) : '',
                  round: sess.session_name || 'Session F1',
                  classes: 'F1',
                  color: '#EF4444',
                }).replace(/"/g, '&quot;')})" class="px-3 py-1.5 rounded-full bg-red-600/15 text-red-500 text-xs font-bold flex items-center gap-1">
                  <span class="material-symbols-outlined text-[15px]">route</span>Voir le circuit
                </button>
              </div>
            </div>
          ` : ''}
          <div class="rounded-3xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark overflow-hidden">
            <div class="px-4 py-3 border-b border-m3-outlineLight dark:border-m3-outlineDark font-black text-xs uppercase text-slate-500">Classement Session</div>
            ${timing.length === 0 ? `<p class="p-6 text-xs text-slate-500 text-center">Aucune donnée de télémétrie disponible pour le moment.</p>` : `
              <div class="divide-y divide-m3-outlineLight/60 dark:divide-m3-outlineDark/60">
                ${timing.map((t) => `
                  <div class="px-4 py-2.5 flex items-center justify-between text-xs">
                    <div class="flex items-center gap-3">
                      <span class="w-6 font-black text-slate-400 tabular-nums">P${t.pos}</span>
                      <span class="w-1.5 h-5 rounded-full" style="background:${t.color}"></span>
                      <div>
                        <p class="font-extrabold">${escapeHtml(t.name)} <span class="text-slate-400 font-semibold">(${escapeHtml(t.code)})</span></p>
                        <p class="text-[10px] text-slate-500">${escapeHtml(t.team)}</p>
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
            <div class="px-4 py-3 border-b border-m3-outlineLight dark:border-m3-outlineDark font-black text-xs uppercase text-slate-500">Championnat Pilotes</div>
            <div class="divide-y divide-m3-outlineLight/60 dark:divide-m3-outlineDark/60">
              ${drivers.map((d) => `
                <div class="px-4 py-2.5 flex items-center justify-between text-xs">
                  <span><span class="font-black text-slate-400 mr-2">#${escapeHtml(d.position)}</span><strong>${escapeHtml(d.Driver?.givenName)} ${escapeHtml(d.Driver?.familyName)}</strong> <span class="text-slate-400">(${escapeHtml(d.Constructors?.[0]?.name || '')})</span></span>
                  <span class="font-black tabular-nums">${escapeHtml(d.points)} pts</span>
                </div>
              `).join('') || '<p class="p-4 text-xs text-slate-500">Classement indisponible.</p>'}
            </div>
          </div>
          <div class="rounded-3xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark overflow-hidden">
            <div class="px-4 py-3 border-b border-m3-outlineLight dark:border-m3-outlineDark font-black text-xs uppercase text-slate-500">Championnat Constructeurs</div>
            <div class="divide-y divide-m3-outlineLight/60 dark:divide-m3-outlineDark/60">
              ${cons.map((c) => `
                <div class="px-4 py-2.5 flex items-center justify-between text-xs">
                  <span><span class="font-black text-slate-400 mr-2">#${escapeHtml(c.position)}</span><strong>${escapeHtml(c.Constructor?.name)}</strong></span>
                  <span class="font-black tabular-nums">${escapeHtml(c.points)} pts</span>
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
          ${races.map((r) => renderRaceCardHtml({
            title: r.raceName,
            series: 'Formule 1',
            circuit: r.Circuit?.circuitName || '',
            date: r.date || '',
            round: `MANCHE ${r.round}`,
            classes: 'F1 World Championship',
            color: '#EF4444',
          })).join('') || '<p class="text-xs text-slate-500">Calendrier indisponible.</p>'}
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
            state.autoSubTab === t.id ? 'bg-red-600 text-white' : 'bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark text-slate-600 dark:text-slate-300'
          }">${t.label}</button>
        `).join('')}
      </div>
      ${f1Content}
    `;
  } else if (state.autoSeries === 'wec') {
    const subTabs = [
      { id: 'standings', label: 'Classements Hypercar & LMGT3' },
      { id: 'calendar',  label: 'Calendrier WEC 2026 & 2027' },
      { id: 'sim',       label: 'Simulateur Titre' },
    ];
    let wecHtml = '';
    if (state.autoSubTab === 'calendar') {
      wecHtml = `
        <div class="space-y-4">
          <h3 class="font-black text-xs uppercase text-slate-500">Saison 2026</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            ${WEC_2026_DATA.calendar.map((c) => renderRaceCardHtml({
              title: c.name,
              series: 'FIA WEC',
              circuit: c.circuit,
              date: c.date,
              round: `MANCHE ${c.rd}`,
              flag: c.flag,
              classes: c.classes,
              color: '#10B981',
              highlight: c.highlight,
            })).join('')}
          </div>
          <h3 class="font-black text-xs uppercase text-slate-500 pt-2">Prochaine Saison 2027</h3>
          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            ${WEC_2026_DATA.calendar2027.map((c) => renderRaceCardHtml({
              title: c.name,
              series: 'FIA WEC 2027',
              circuit: c.circuit,
              date: c.date,
              round: `MANCHE ${c.rd}`,
              flag: c.flag,
              classes: c.classes,
              color: '#10B981',
              highlight: c.highlight,
            })).join('')}
          </div>
        </div>
      `;
    } else if (state.autoSubTab === 'sim') {
      const entries = WEC_2026_DATA.hypercarDrivers.map((d) => ({ id: d.car, label: `${d.car} ${d.team}`, pts: d.pts }));
      wecHtml = renderChampionshipSimulator('wec', 'Simulateur Championnat WEC Hypercar', entries, state.wecSimLeMans ? [50, 36, 30] : [25, 18, 15]);
    } else {
      const list = state.wecClassFilter === 'lmgt3' ? WEC_2026_DATA.lmgt3Drivers : WEC_2026_DATA.hypercarDrivers;
      wecHtml = `
        <div class="flex gap-2 mb-3">
          <button onclick="setWecClass('hypercar')" class="px-3 py-1 rounded-full text-xs font-bold ${state.wecClassFilter === 'hypercar' ? 'bg-emerald-600 text-white' : 'bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark'}">Hypercar</button>
          <button onclick="setWecClass('lmgt3')" class="px-3 py-1 rounded-full text-xs font-bold ${state.wecClassFilter === 'lmgt3' ? 'bg-emerald-600 text-white' : 'bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark'}">LMGT3</button>
        </div>
        <div class="rounded-3xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark divide-y divide-m3-outlineLight/60 dark:divide-m3-outlineDark/60">
          ${list.map((d) => `
            <div class="px-4 py-3 flex items-center justify-between text-xs">
              <div class="flex items-center gap-3">
                <span class="font-black text-slate-400">#${d.pos}</span>
                <span class="w-1.5 h-6 rounded-full" style="background:${d.color}"></span>
                <div>
                  <p class="font-extrabold">${escapeHtml(d.car)} • ${escapeHtml(d.team)}</p>
                  <p class="text-[10px] text-slate-500">${escapeHtml(d.crew)} (${escapeHtml(d.chassis)})</p>
                </div>
              </div>
              <span class="font-black tabular-nums">${d.pts} pts</span>
            </div>
          `).join('')}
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
    const subTabs = [
      { id: 'standings', label: 'Classements GTP & GTD Pro' },
      { id: 'calendar',  label: 'Calendrier IMSA 2026-2027' },
    ];
    let imsaHtml = '';
    if (state.autoSubTab === 'calendar') {
      imsaHtml = `<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">${IMSA_2026_DATA.calendar.map((c) => renderRaceCardHtml({
        title: c.name,
        series: 'IMSA WeatherTech',
        circuit: c.circuit,
        date: c.date,
        round: `MANCHE ${c.rd}`,
        flag: c.flag,
        classes: c.classes,
        color: '#F59E0B',
        highlight: c.highlight,
      })).join('')}</div>`;
    } else {
      const cls = state.imsaClassFilter || 'GTP';
      const filtered = IMSA_2026_DATA.standings.filter((s) => s.cls === cls);
      imsaHtml = `
        <div class="flex gap-2 mb-3">
          ${['GTP', 'GTD Pro'].map((c) => `<button onclick="setImsaClass('${c}')" class="px-3 py-1 rounded-full text-xs font-bold ${cls === c ? 'bg-amber-500 text-slate-950' : 'bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark'}">${c}</button>`).join('')}
        </div>
        <div class="rounded-3xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark divide-y divide-m3-outlineLight/60 dark:divide-m3-outlineDark/60">
          ${filtered.map((d) => `
            <div class="px-4 py-3 flex items-center justify-between text-xs">
              <div class="flex items-center gap-3">
                <span class="font-black text-slate-400">#${d.pos}</span>
                <span class="w-1.5 h-6 rounded-full" style="background:${d.color}"></span>
                <div>
                  <p class="font-extrabold">${escapeHtml(d.car)} • ${escapeHtml(d.team)}</p>
                  <p class="text-[10px] text-slate-500">${escapeHtml(d.crew)} (${escapeHtml(d.chassis)})</p>
                </div>
              </div>
              <span class="font-black tabular-nums">${d.pts} pts</span>
            </div>
          `).join('')}
        </div>
      `;
    }
    bodyHtml = `
      <div class="flex items-center gap-1.5 overflow-x-auto m3-hscroll pb-1">
        ${subTabs.map((t) => `<button onclick="setAutoSubTab('${t.id}')" class="m3-touch shrink-0 px-3.5 py-1.5 rounded-full text-xs font-bold ${state.autoSubTab === t.id ? 'bg-amber-500 text-slate-950' : 'bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark text-slate-600 dark:text-slate-300'}">${t.label}</button>`).join('')}
      </div>
      ${imsaHtml}
    `;
  } else if (state.autoSeries === 'elms' || state.autoSeries === 'alms') {
    const isElms = state.autoSeries === 'elms';
    const data = isElms ? ELMS_2026_DATA : ALMS_2026_DATA;
    const label = isElms ? 'European Le Mans Series (ELMS)' : 'Asian Le Mans Series (ALMS)';
    const color = isElms ? '#2563EB' : '#8B5CF6';
    bodyHtml = `
      <div class="space-y-4">
        <div class="rounded-3xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark overflow-hidden">
          <div class="px-4 py-3 border-b border-m3-outlineLight dark:border-m3-outlineDark font-black text-xs uppercase text-slate-500">${label} — Classement LMP2</div>
          <div class="divide-y divide-m3-outlineLight/60 dark:divide-m3-outlineDark/60">
            ${data.standings.map((d) => `
              <div class="px-4 py-3 flex items-center justify-between text-xs">
                <div class="flex items-center gap-3">
                  <span class="font-black text-slate-400">#${d.pos}</span>
                  <span class="w-1.5 h-6 rounded-full" style="background:${d.color}"></span>
                  <div>
                    <p class="font-extrabold">${escapeHtml(d.car)} • ${escapeHtml(d.team)}</p>
                    <p class="text-[10px] text-slate-500">${escapeHtml(d.crew)} (${escapeHtml(d.chassis)})</p>
                  </div>
                </div>
                <span class="font-black tabular-nums">${d.pts} pts</span>
              </div>
            `).join('')}
          </div>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          ${data.calendar.map((c) => renderRaceCardHtml({
            title: c.name,
            series: isElms ? 'ELMS' : 'ALMS',
            circuit: c.circuit,
            date: c.date,
            round: `MANCHE ${c.rd}`,
            flag: c.flag,
            classes: c.classes,
            color,
            highlight: c.highlight,
          })).join('')}
        </div>
      </div>
    `;
  } else if (state.autoSeries === 'gtwc') {
    const filtered = GTWC_2026_DATA.standings.filter((s) => s.cls === state.gtwcClassFilter);
    bodyHtml = `
      <div class="flex flex-wrap gap-2">
        ${['Pro', 'Gold', 'Silver', 'Bronze'].map((c) => `<button onclick="setGtwcClass('${c}')" class="px-3.5 py-1.5 rounded-full text-xs font-bold ${state.gtwcClassFilter === c ? 'bg-blue-600 text-white' : 'bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark'}">Catégorie ${c}</button>`).join('')}
      </div>
      <div class="rounded-3xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark divide-y divide-m3-outlineLight/60 dark:divide-m3-outlineDark/60">
        ${filtered.map((d) => `
          <div class="px-4 py-3 flex items-center justify-between text-xs">
            <div class="flex items-center gap-3">
              <span class="font-black text-slate-400">#${d.pos}</span>
              <span class="w-1.5 h-6 rounded-full" style="background:${d.color}"></span>
              <div>
                <p class="font-extrabold">${escapeHtml(d.car)} • ${escapeHtml(d.team)}</p>
                <p class="text-[10px] text-slate-500">${escapeHtml(d.crew)}</p>
              </div>
            </div>
            <span class="font-black tabular-nums">${d.pts} pts</span>
          </div>
        `).join('')}
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        ${GTWC_2026_DATA.calendar.map((c) => renderRaceCardHtml({
          title: c.name,
          series: 'GT World Challenge',
          circuit: c.circuit || c.name,
          date: c.date,
          round: c.type,
          flag: c.flag,
          classes: c.classes,
          color: '#3B82F6',
          highlight: c.highlight,
        })).join('')}
      </div>
    `;
  } else if (state.autoSeries === 'motogp' || state.autoSeries === 'formulae') {
    const cal = EXTRA_MOTORSPORT_CALENDARS[state.autoSeries] || [];
    const color = state.autoSeries === 'motogp' ? '#F97316' : '#06B6D4';
    const sLabel = state.autoSeries === 'motogp' ? 'MotoGP' : 'Formula E';
    bodyHtml = `
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        ${cal.map((c) => renderRaceCardHtml({
          title: c.name,
          series: sLabel,
          circuit: c.circuit,
          date: c.date,
          round: `MANCHE ${c.rd}`,
          flag: c.flag,
          classes: c.classes,
          color,
          highlight: c.highlight,
        })).join('')}
      </div>
    `;
  } else if (state.autoSeries === 'nascar') {
    const events = state.nascarLive?.events || [];
    bodyHtml = events.length === 0
      ? `<div class="p-8 rounded-3xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark text-center text-xs text-slate-500">Aucune course NASCAR programmée sur la fenêtre actuelle.</div>`
      : `<div class="grid grid-cols-1 md:grid-cols-2 gap-3">${events.map((ev) => renderRaceCardHtml({
          title: ev.name,
          series: 'NASCAR Cup Series',
          circuit: ev.competitions?.[0]?.venue?.fullName || '',
          date: (ev.date || '').slice(0, 10),
          round: 'NASCAR',
          classes: 'NASCAR Cup',
          color: '#EAB308',
        })).join('')}</div>`;
  }

  container.innerHTML = `
    <div class="max-w-6xl mx-auto space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 class="text-xl font-black">Sports Mécaniques</h1>
          <p class="text-xs text-slate-500">F1, WEC, IMSA, ELMS, ALMS, GTWC, MotoGP, Formula E &amp; NASCAR — cliquez sur une manche pour voir le tracé</p>
        </div>
        <button onclick="refreshAutoHub()" class="m3-touch px-3.5 py-2 rounded-full bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark text-xs font-bold flex items-center gap-1.5">
          <span class="material-symbols-outlined text-[16px]">refresh</span>Actualiser
        </button>
      </div>

      <div class="flex items-center gap-2 overflow-x-auto m3-hscroll pb-1">
        ${seriesTabs.map((s) => `
          <button onclick="setAutoSeries('${s.id}')" class="m3-touch shrink-0 px-4 py-2 rounded-full text-xs font-extrabold ${
            state.autoSeries === s.id ? 'text-white shadow' : 'bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark text-slate-600 dark:text-slate-300'
          }" style="${state.autoSeries === s.id ? `background:${s.color}` : ''}">${s.label}</button>
        `).join('')}
      </div>

      ${bodyHtml}
    </div>
  `;
}

export async function refreshAutoHub() {
  await loadAutoHubData(true);
  renderAutoHub();
}
