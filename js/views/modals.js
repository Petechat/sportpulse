import { SPORT_LIST, getLeagueKey, getService } from '../core/config.js';
import { state } from '../core/state.js';
import { countryToFlagHtml, escapeHtml, escapeJsStr, translateLabelFr } from '../core/utils.js?v=39';
import { fetchF1DriverSeasonHistory } from '../providers/f1-history.js';
import { getSeriesDriverOrCrewHistory } from '../providers/motorsport-history.js';
import { loadRealCircuitTrack, resolveCircuitInfo } from '../providers/circuits.js';
import { findOpenF1DriverMeta, getConstructorMeta } from '../providers/entities.js';
import { fetchCrewPortraits, fetchTeamProfileAndRoster, lookupPlayerPortrait } from '../providers/thesportsdb.js';
import { fetchOpenWecDriverHistory, fetchOpenWecSessionCarLaps, fetchOpenWecTeamHistory } from '../providers/openwec.js?v=39';

export function openModal(html) {
  const modal = document.getElementById('universal-modal');
  const box = document.getElementById('universal-modal-box');
  if (!modal || !box) return;
  box.innerHTML = html;
  modal.classList.remove('hidden');
}

export function closeModal() {
  const modal = document.getElementById('universal-modal');
  if (modal) modal.classList.add('hidden');
}

export function openCircuitModal(ev) {
  if (!ev) return;
  const info = resolveCircuitInfo(ev.venue || ev.away?.name || '', ev.title || ev.home?.name || '');
  const title = ev.title || ev.home?.name || info.name;
  const series = ev.leagueName || 'Sport Mécanique';
  const classesLabel = ev.classes || ev.round || '';
  const modalId = `circuit-svg-${Date.now()}`;

  openModal(`
    <div class="space-y-4">
      <div class="flex items-start justify-between gap-3">
        <div class="space-y-1">
          <span class="inline-block px-2.5 py-0.5 rounded-full bg-red-500/15 text-red-500 text-[10px] font-black uppercase">${escapeHtml(series)}</span>
          <h3 class="font-black text-lg leading-tight">${escapeHtml(title)}</h3>
          <p class="text-xs text-slate-500">${escapeHtml(info.name)}${info.location ? ` • ${escapeHtml(info.location)}` : ''}</p>
        </div>
        <button onclick="closeModal()" class="w-8 h-8 rounded-full hover:bg-slate-500/20 flex items-center justify-center shrink-0"><span class="material-symbols-outlined">close</span></button>
      </div>

      <div class="p-4 rounded-3xl bg-slate-950/95 border border-slate-800 flex flex-col items-center justify-center relative overflow-hidden">
        <svg id="${modalId}" viewBox="0 0 240 140" class="w-full max-w-[340px] h-40">
          <path d="${info.svgPath}" fill="none" stroke="rgba(59,130,246,0.22)" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" />
          <path d="${info.svgPath}" fill="none" stroke="#EF4444" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" />
          <circle cx="${info.startPoint[0]}" cy="${info.startPoint[1]}" r="5" fill="#22C55E" stroke="#FFFFFF" stroke-width="1.5" />
        </svg>
        <div class="flex items-center justify-between w-full px-2 mt-1">
          <span class="text-[10px] text-slate-400 font-semibold">Point vert : Départ / Arrivée</span>
          <span id="${modalId}-badge" class="text-[10px] text-slate-500 font-bold">Tracé schéma</span>
        </div>
      </div>

      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
        <div class="p-3 rounded-2xl bg-m3-bgLight dark:bg-m3-surfaceHighDark border border-m3-outlineLight/70 dark:border-m3-outlineDark/70">
          <p class="text-[10px] font-bold text-slate-400 uppercase">Longueur</p>
          <p class="font-black text-sm mt-0.5">${escapeHtml(info.length)}</p>
        </div>
        <div class="p-3 rounded-2xl bg-m3-bgLight dark:bg-m3-surfaceHighDark border border-m3-outlineLight/70 dark:border-m3-outlineDark/70">
          <p class="text-[10px] font-bold text-slate-400 uppercase">Virages</p>
          <p class="font-black text-sm mt-0.5">${escapeHtml(info.turns)}</p>
        </div>
        <div class="p-3 rounded-2xl bg-m3-bgLight dark:bg-m3-surfaceHighDark border border-m3-outlineLight/70 dark:border-m3-outlineDark/70">
          <p class="text-[10px] font-bold text-slate-400 uppercase">Sens</p>
          <p class="font-black text-sm mt-0.5">${escapeHtml(info.direction)}</p>
        </div>
        <div class="p-3 rounded-2xl bg-m3-bgLight dark:bg-m3-surfaceHighDark border border-m3-outlineLight/70 dark:border-m3-outlineDark/70">
          <p class="text-[10px] font-bold text-slate-400 uppercase">Catégories</p>
          <p class="font-black text-xs mt-0.5 truncate" title="${escapeHtml(classesLabel || series)}">${escapeHtml(classesLabel || series)}</p>
        </div>
      </div>

      <div class="p-3.5 rounded-2xl bg-m3-bgLight dark:bg-m3-surfaceHighDark/70 border border-m3-outlineLight/70 dark:border-m3-outlineDark/70 space-y-1.5 text-xs">
        <p class="font-bold text-slate-600 dark:text-slate-200">${escapeHtml(info.description)}</p>
        <p class="text-[11px] text-slate-500"><strong>Record / Référence :</strong> ${escapeHtml(info.record)}</p>
      </div>

      ${ev.seriesId ? `
        <div class="flex justify-end gap-2 pt-1">
          <button onclick="closeModal(); setAutoSeries('${escapeJsStr(ev.seriesId)}'); setView('autohub');" class="m3-touch px-4 py-2 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1.5">
            <span class="material-symbols-outlined text-[16px]">leaderboard</span>Voir classements &amp; simulateur
          </button>
        </div>
      ` : ''}
    </div>
  `);

  loadRealCircuitTrack(info).then((real) => {
    const svg = document.getElementById(modalId);
    const badge = document.getElementById(`${modalId}-badge`);
    if (!svg || !real) return;
    if (real.viewBox) svg.setAttribute('viewBox', real.viewBox);
    const spHtml = real.startPoint
      ? `<circle cx="${real.startPoint[0]}" cy="${real.startPoint[1]}" r="5" fill="#22C55E" stroke="#FFFFFF" stroke-width="1.5" />`
      : '';
    svg.innerHTML = `
      <path d="${real.svgPath}" fill="none" stroke="rgba(59,130,246,0.22)" vector-effect="non-scaling-stroke" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" />
      <path d="${real.svgPath}" fill="none" stroke="#EF4444" vector-effect="non-scaling-stroke" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" />
      ${spHtml}
    `;
    if (badge) {
      badge.textContent = 'Tracé officiel GPS';
      badge.className = 'text-[10px] text-emerald-400 font-bold';
    }
  });
}

function renderSeasonHistoryHtml(rows, season, maxRd) {
  if (!rows || rows.length === 0) return '';
  const badgeCls = (r) => {
    if (r.isDnf) return 'bg-red-500/20 text-red-400 border-red-500/40';
    if (r.posNum === 1) return 'bg-amber-400 text-slate-950 border-amber-300';
    if (r.posNum === 2) return 'bg-slate-300 text-slate-950 border-slate-200';
    if (r.posNum === 3) return 'bg-amber-700 text-white border-amber-600';
    if (Number(r.pts) > 0) return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
    return 'bg-slate-800 text-slate-300 border-slate-700';
  };
  return `
    <p class="text-[10px] font-black uppercase text-slate-400">Places d'arrivée — Saison ${escapeHtml(season)}${maxRd ? ` (jusqu'à M${maxRd})` : ''}</p>
    <div class="max-h-52 overflow-y-auto m3-scroll space-y-1.5 pr-1">
      ${rows.map((r) => `
        <div class="px-3 py-2 rounded-xl bg-m3-bgLight dark:bg-m3-surfaceHighDark flex items-center justify-between text-xs gap-2">
          <div class="min-w-0">
            <p class="font-bold truncate"><span class="text-slate-400 mr-1.5">M${r.round}</span>${escapeHtml(r.raceName)}</p>
            <p class="text-[10px] text-slate-500 truncate">${escapeHtml(translateLabelFr(r.status))}</p>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <span class="px-2 py-0.5 rounded-lg border font-black text-[11px] ${badgeCls(r)}">${r.isDnf ? 'ABD' : `P${escapeHtml(r.pos)}`}</span>
            <span class="text-[11px] font-bold tabular-nums text-slate-400 w-10 text-right">+${escapeHtml(r.pts)}</span>
          </div>
        </div>
      `).join('')}
    </div>
  `;
}

export function openCrewModal(entry) {
  if (!entry) return;
  const meta = getConstructorMeta(`${entry.team || ''} ${entry.chassis || ''}`);
  const boxId = `crew-list-${Date.now()}`;

  openModal(`
    <div class="space-y-4">
      <div class="flex items-start justify-between gap-3">
        <div class="flex items-center gap-3">
          ${meta.logo
            ? `<div class="w-12 h-12 rounded-2xl bg-white dark:bg-slate-900 border border-m3-outlineLight dark:border-m3-outlineDark p-1.5 flex items-center justify-center shrink-0 shadow"><img src="${escapeHtml(meta.logo)}" alt="" class="w-full h-full object-contain" onerror="this.parentElement.outerHTML='<span class=\'w-12 h-12 rounded-2xl flex items-center justify-center text-white font-black text-sm shadow shrink-0\' style=\'background:${entry.color || meta.bg}\'>${escapeHtml(meta.abbr)}</span>'" /></div>`
            : `<span class="w-12 h-12 rounded-2xl flex items-center justify-center text-white font-black text-sm shadow shrink-0" style="background:${entry.color || meta.bg}">${escapeHtml(meta.abbr)}</span>`
          }
          <div>
            <span class="text-[10px] font-black uppercase text-emerald-500">${escapeHtml(entry.seriesName || 'Endurance')} ${entry.car ? `• Voiture ${escapeHtml(entry.car)}` : ''}</span>
            <h3 class="font-black text-lg leading-tight">${escapeHtml(entry.team || meta.label)}</h3>
            <p class="text-xs text-slate-500">${escapeHtml(entry.chassis || '')}${entry.pts !== undefined ? ` • ${entry.pts} pts` : ''}</p>
          </div>
        </div>
        <button onclick="closeModal()" class="w-8 h-8 rounded-full hover:bg-slate-500/20 flex items-center justify-center shrink-0"><span class="material-symbols-outlined">close</span></button>
      </div>

      <div id="${boxId}" class="space-y-2.5">
        <p class="text-xs text-slate-500 py-4 text-center">Chargement des portraits de l'équipage...</p>
      </div>
      <div id="${boxId}-laps" class="pt-2 border-t border-m3-outlineLight/70 dark:border-m3-outlineDark/70 space-y-2"></div>
      <div id="${boxId}-history" class="pt-2 border-t border-m3-outlineLight/70 dark:border-m3-outlineDark/70 space-y-2"></div>
    </div>
  `);

  const crewHistEl = document.getElementById(`${boxId}-history`);
  if (crewHistEl) {
    const sRaw = String(entry.seriesId || entry.seriesName || state.autoSeries || '').toLowerCase();
    const sId = sRaw.includes('wec') ? 'wec' : sRaw.includes('imsa') ? 'imsa' : sRaw.includes('elms') ? 'elms' : sRaw.includes('alms') ? 'alms' : sRaw.includes('gtwc') ? 'gtwc' : (state.autoSeries || 'wec');
    const season = entry.season || state.autoSeason || '2026';
    const maxRd = entry.maxRound || null;
    const rows = getSeriesDriverOrCrewHistory(sId, entry.car || entry.team || '', season, maxRd);
    crewHistEl.innerHTML = rows.length > 0
      ? renderSeasonHistoryHtml(rows, season, maxRd)
      : `<div class="p-3 rounded-2xl bg-m3-bgLight dark:bg-m3-surfaceHighDark flex items-center justify-between text-xs"><span class="font-bold">Classement : <span class="text-amber-400 font-black">P${entry.pos || '-'}</span></span><span class="font-black tabular-nums">${entry.pts !== undefined ? `${entry.pts} pts` : '-'}</span></div>`;
  }

  const sRaw2 = String(entry.seriesId || entry.seriesName || state.autoSeries || '').toLowerCase();
  const sId2 = sRaw2.includes('wec') ? 'wec' : sRaw2.includes('imsa') ? 'imsa' : sRaw2.includes('elms') ? 'elms' : sRaw2.includes('alms') ? 'alms' : sRaw2.includes('gtwc') ? 'gtwc' : (state.autoSeries || 'wec');
  const hasOwecKey = Boolean((state.apiConfig.openwecKey || '').trim());
  const roundSessId = entry.sessionId || (() => {
    const r = state.autoSelectedRound;
    if (!r) return '';
    const k = `${r.series}:${r.season}:${r.ev?.rd || r.ev?.openwecEventId || r.ev?.name}`;
    return state.openwecRoundCache?.[k]?.sessionId || '';
  })();

  if (hasOwecKey && ['wec', 'imsa', 'elms', 'alms'].includes(sId2)) {
    if (roundSessId && entry.car) {
      const lapsEl = document.getElementById(`${boxId}-laps`);
      if (lapsEl) lapsEl.innerHTML = `<p class="text-[10px] text-slate-500">Chargement des temps au tour OpenWEC...</p>`;
      fetchOpenWecSessionCarLaps(roundSessId, entry.car).then((laps) => {
        const el = document.getElementById(`${boxId}-laps`);
        if (!el) return;
        if (!Array.isArray(laps) || laps.length === 0) {
          el.innerHTML = '';
          return;
        }
        el.innerHTML = `
          <div class="flex items-center justify-between">
            <p class="text-[11px] font-black uppercase text-cyan-500">Temps au tour (${escapeHtml(entry.car)})</p>
            <span class="text-[10px] font-bold text-slate-400">${laps.length} tours</span>
          </div>
          <div class="max-h-40 overflow-y-auto m3-scroll rounded-xl border border-m3-outlineLight/60 dark:border-m3-outlineDark/60 divide-y divide-m3-outlineLight/40 dark:divide-m3-outlineDark/40 text-[11px]">
            ${laps.slice(0, 30).map((l, idx) => {
              const lapNum = l.lap_number || l.lap || (idx + 1);
              const lapTime = l.lap_time || l.time || l.duration || '-';
              const drv = l.driver_name || l.driver || '';
              const isPit = Boolean(l.in_pit || l.pit || l.pit_stop);
              return `
                <div class="px-2.5 py-1.5 flex items-center justify-between gap-2">
                  <div class="flex items-center gap-2 min-w-0">
                    <span class="font-black text-slate-400 w-7 tabular-nums">T${escapeHtml(String(lapNum))}</span>
                    <span class="truncate text-slate-600 dark:text-slate-300">${escapeHtml(drv)}</span>
                    ${isPit ? `<span class="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-400 font-black text-[9px]">PIT</span>` : ''}
                  </div>
                  <span class="font-mono font-bold tabular-nums text-cyan-400 shrink-0">${escapeHtml(String(lapTime))}</span>
                </div>
              `;
            }).join('')}
          </div>
        `;
      });
    }

    if (entry.team) {
      fetchOpenWecTeamHistory(entry.team).then((tRows) => {
        const el = document.getElementById(`${boxId}-history`);
        if (!el || !Array.isArray(tRows) || tRows.length === 0) return;
        const mapped = tRows.slice(0, 12).map((r, idx) => ({
          round: r.round || r.round_number || idx + 1,
          raceName: r.event_name || r.race_name || r.event || 'Épreuve',
          date: String(r.date || r.event_date || '').slice(0, 10),
          pos: String(r.position || r.pos || '-'),
          pts: Number(r.points || r.pts || 0),
          status: r.status || 'Classé',
        }));
        el.innerHTML = renderSeasonHistoryHtml(mapped, entry.season || state.autoSeason || '2026', entry.maxRound || null);
      });
    }
  }

  fetchCrewPortraits(entry.crew || '').then((drivers) => {
    const el = document.getElementById(boxId);
    if (!el) return;
    if (!drivers || drivers.length === 0) {
      el.innerHTML = `<p class="text-xs text-slate-500">Aucun pilote renseigné.</p>`;
      return;
    }
    el.innerHTML = `
      <p class="text-[11px] font-black uppercase text-slate-400">Équipage (${drivers.length} pilotes)</p>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        ${drivers.map((d) => {
          const initials = d.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
          return `
            <div onclick="openAthleteModal('${escapeJsStr(d.name)}', '${escapeJsStr(entry.team || '')}')" class="m3-touch cursor-pointer p-3 rounded-2xl bg-m3-bgLight dark:bg-m3-surfaceHighDark border border-m3-outlineLight/70 dark:border-m3-outlineDark/70 hover:border-blue-500 flex items-center gap-3">
              ${d.photo
                ? `<img src="${escapeHtml(d.photo)}" alt="" class="w-12 h-12 rounded-full object-cover bg-slate-800 shrink-0" onerror="this.style.display='none'" />`
                : `<span class="w-12 h-12 rounded-full bg-slate-700 text-white font-black text-xs flex items-center justify-center shrink-0">${escapeHtml(initials)}</span>`}
              <div class="min-w-0">
                <p class="font-extrabold text-xs truncate">${escapeHtml(d.name)}</p>
                <p class="text-[10px] text-slate-500 truncate">${escapeHtml(d.nationality || 'Pilote')}</p>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  });
}

export function openTeamModal(teamName, sportId = 'football', leagueId = null, existingLogo = '') {
  const svc = getService(sportId);
  const boxId = `team-profile-${Date.now()}`;

  openModal(`
    <div class="space-y-4">
      <div class="flex items-start justify-between gap-3">
        <div class="flex items-center gap-3">
          ${existingLogo
            ? `<img src="${escapeHtml(existingLogo)}" alt="" class="w-12 h-12 rounded-2xl object-contain bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark p-1 shrink-0" onerror="this.style.display='none'" />`
            : `<span class="w-12 h-12 rounded-2xl flex items-center justify-center text-white shrink-0" style="background:${svc.color}"><span class="material-symbols-outlined">${svc.icon}</span></span>`}
          <div>
            <span class="text-[10px] font-black uppercase" style="color:${svc.color}">${escapeHtml(svc.name)}</span>
            <h3 class="font-black text-lg leading-tight">${escapeHtml(teamName)}</h3>
            <p id="${boxId}-meta" class="text-xs text-slate-500">Chargement de la fiche club...</p>
          </div>
        </div>
        <button onclick="closeModal()" class="w-8 h-8 rounded-full hover:bg-slate-500/20 flex items-center justify-center shrink-0"><span class="material-symbols-outlined">close</span></button>
      </div>
      <div id="${boxId}" class="space-y-3 max-h-[60vh] overflow-y-auto m3-scroll pr-1">
        <p class="text-xs text-slate-500 py-6 text-center">Récupération de l'effectif et des portraits...</p>
      </div>
    </div>
  `);

  fetchTeamProfileAndRoster(teamName, sportId, leagueId, existingLogo).then((prof) => {
    const metaEl = document.getElementById(`${boxId}-meta`);
    const bodyEl = document.getElementById(boxId);
    if (!bodyEl || !prof) return;
    if (metaEl) {
      const parts = [prof.stadium, prof.country ? countryToFlagHtml(prof.country, 'w-5 h-3.5') : '', prof.founded ? `Fondé en ${prof.founded}` : ''].filter(Boolean);
      metaEl.textContent = parts.join(' • ') || svc.name;
    }
    const rosterHtml = prof.roster.length === 0
      ? `<p class="text-xs text-slate-500 p-4 rounded-2xl bg-m3-bgLight dark:bg-m3-surfaceHighDark">Effectif détaillé non disponible pour cette équipe.</p>`
      : `
        <p class="text-[11px] font-black uppercase text-slate-400">Effectif (${prof.roster.length})</p>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
          ${prof.roster.map((p) => {
            const init = p.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
            return `
              <div onclick="openAthleteModal('${escapeJsStr(p.name)}', '${escapeJsStr(teamName)}')" class="m3-touch cursor-pointer p-2.5 rounded-2xl bg-m3-bgLight dark:bg-m3-surfaceHighDark border border-m3-outlineLight/70 dark:border-m3-outlineDark/70 hover:border-blue-500 flex items-center gap-2.5">
                ${p.photo
                  ? `<img src="${escapeHtml(p.photo)}" alt="" class="w-10 h-10 rounded-full object-cover bg-slate-800 shrink-0" onerror="this.style.display='none'" />`
                  : `<span class="w-10 h-10 rounded-full bg-slate-700 text-white font-black text-[10px] flex items-center justify-center shrink-0">${escapeHtml(init)}</span>`}
                <div class="min-w-0 flex-1">
                  <p class="font-bold text-xs truncate">${p.number ? `#${escapeHtml(p.number)} ` : ''}${escapeHtml(p.name)}</p>
                  <p class="text-[10px] text-slate-500 truncate">${[p.position, p.nationality].filter(Boolean).map(escapeHtml).join(' • ') || 'Joueur'}</p>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      `;
    bodyEl.innerHTML = `
      ${prof.description ? `<p class="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">${escapeHtml(prof.description)}</p>` : ''}
      ${rosterHtml}
    `;
  });
}

export function openAthleteModal(name, subInfo = '', ctx = null) {
  const f1Meta = findOpenF1DriverMeta(name);
  const f1Key = f1Meta ? Object.keys(f1Meta).find((k) => k.endsWith('_url') && k.startsWith('h')) : '';
  const f1Photo = (f1Key && f1Meta[f1Key]) || '';
  const boxId = `athlete-prof-${Date.now()}`;

  openModal(`
    <div class="space-y-4">
      <div class="flex items-start justify-between gap-3">
        <div class="flex items-center gap-3">
          ${f1Photo
            ? `<img src="${escapeHtml(f1Photo)}" alt="" class="w-16 h-16 rounded-2xl object-cover bg-slate-800 shrink-0" />`
            : `<span id="${boxId}-avatar" class="w-16 h-16 rounded-2xl bg-blue-600/20 text-blue-500 font-black text-lg flex items-center justify-center shrink-0">${escapeHtml(name.slice(0, 2).toUpperCase())}</span>`}
          <div>
            <span class="text-[10px] font-black uppercase text-blue-500">Fiche Athlète / Pilote</span>
            <h3 class="font-black text-lg leading-tight">${escapeHtml(name)}</h3>
            <p class="text-xs text-slate-500 flex items-center gap-1.5 flex-wrap">${f1Meta?.country_code ? countryToFlagHtml(f1Meta.country_code, 'w-4 h-3') : ''}<span>${escapeHtml(f1Meta?.team_name || subInfo || '')}</span></p>
          </div>
        </div>
        <button onclick="closeModal()" class="w-8 h-8 rounded-full hover:bg-slate-500/20 flex items-center justify-center shrink-0"><span class="material-symbols-outlined">close</span></button>
      </div>
      <div id="${boxId}" class="text-xs text-slate-600 dark:text-slate-300 space-y-2">
        <p class="text-slate-500">Recherche des informations complémentaires...</p>
      </div>
      <div id="${boxId}-history" class="pt-2 border-t border-m3-outlineLight/70 dark:border-m3-outlineDark/70 space-y-2"></div>
    </div>
  `);

  const histBox = document.getElementById(`${boxId}-history`);
  const activeSeries = ctx?.series || (Boolean(f1Meta) ? 'f1' : (state.view === 'autohub' ? state.autoSeries : null));
  if (activeSeries && histBox) {
    const season = ctx?.season || state.autoSeason || '2026';
    const maxRd = ctx?.maxRound || null;
    if (activeSeries === 'f1') {
      histBox.innerHTML = `<p class="text-[10px] text-slate-500">Chargement des places d'arrivée de la saison...</p>`;
      fetchF1DriverSeasonHistory(name, season, maxRd).then((rows) => {
        const el = document.getElementById(`${boxId}-history`);
        if (el) el.innerHTML = renderSeasonHistoryHtml(rows, season, maxRd);
      });
    } else {
      const rows = getSeriesDriverOrCrewHistory(activeSeries, name, season, maxRd);
      histBox.innerHTML = renderSeasonHistoryHtml(rows, season, maxRd);
      if (Boolean((state.apiConfig.openwecKey || '').trim()) && ['wec', 'imsa', 'elms', 'alms'].includes(activeSeries)) {
        fetchOpenWecDriverHistory(name).then((dRows) => {
          const el = document.getElementById(`${boxId}-history`);
          if (!el || !Array.isArray(dRows) || dRows.length === 0) return;
          const mapped = dRows.slice(0, 12).map((r, idx) => ({
            round: r.round || r.round_number || idx + 1,
            raceName: r.event_name || r.race_name || r.event || 'Épreuve',
            date: String(r.date || r.event_date || '').slice(0, 10),
            pos: String(r.position || r.pos || '-'),
            pts: Number(r.points || r.pts || 0),
            status: r.status || 'Classé',
          }));
          el.innerHTML = renderSeasonHistoryHtml(mapped, season, maxRd);
        });
      }
    }
  }

  lookupPlayerPortrait(name).then((info) => {
    const body = document.getElementById(boxId);
    const av = document.getElementById(`${boxId}-avatar`);
    if (av && info?.photo) {
      av.outerHTML = `<img src="${escapeHtml(info.photo)}" alt="" class="w-16 h-16 rounded-2xl object-cover bg-slate-800 shrink-0" />`;
    }
    if (!body) return;
    if (!info || (!info.bio && !info.nationality && !info.position)) {
      body.innerHTML = `<p class="text-slate-500">Aucune biographie complémentaire trouvée.</p>`;
      return;
    }
    body.innerHTML = `
      <div class="flex flex-wrap gap-2">
        ${info.nationality ? `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-m3-bgLight dark:bg-m3-surfaceHighDark font-bold">${countryToFlagHtml(info.nationality, 'w-4 h-3')}</span>` : ''}
        ${info.position ? `<span class="px-2.5 py-1 rounded-full bg-m3-bgLight dark:bg-m3-surfaceHighDark font-bold">${escapeHtml(info.position)}</span>` : ''}
        ${info.birthDate ? `<span class="px-2.5 py-1 rounded-full bg-m3-bgLight dark:bg-m3-surfaceHighDark font-bold">Né le ${escapeHtml(info.birthDate)}</span>` : ''}
      </div>
      ${info.bio ? `<p class="leading-relaxed pt-1">${escapeHtml(info.bio)}</p>` : ''}
    `;
  });
}

export function openFavModal() {
  openModal(`
    <div class="space-y-5">
      <div class="flex items-center justify-between">
        <h3 class="font-black text-lg flex items-center gap-2"><span class="material-symbols-outlined filled text-amber-400">star</span>Gérer mes Favoris</h3>
        <button onclick="closeModal()" class="w-8 h-8 rounded-full hover:bg-slate-500/20 flex items-center justify-center"><span class="material-symbols-outlined">close</span></button>
      </div>

      <div class="space-y-2">
        <p class="text-xs font-extrabold uppercase text-slate-500">Sports suivis</p>
        <div class="flex flex-wrap gap-2">
          ${SPORT_LIST.map((svc) => {
            const on = state.favs.sports.includes(svc.id);
            return `
              <button onclick="toggleFavSport('${svc.id}'); openFavModal();" class="m3-touch px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 border ${
                on ? 'bg-amber-500/20 border-amber-500 text-amber-500' : 'border-m3-outlineLight dark:border-m3-outlineDark text-slate-500'
              }">
                <span class="material-symbols-outlined text-[15px]">${svc.icon}</span>${escapeHtml(svc.name)}
              </button>
            `;
          }).join('')}
        </div>
      </div>

      <div class="space-y-2">
        <p class="text-xs font-extrabold uppercase text-slate-500">Ajouter un club favori</p>
        <div class="flex gap-2">
          <input id="custom-fav-club" type="text" placeholder="Ex: Olympique de Marseille, Stade Toulousain..." class="flex-1 px-3.5 py-2 rounded-2xl text-xs bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark border border-m3-outlineLight dark:border-m3-outlineDark focus:outline-none" />
          <button onclick="addCustomFavClub(); openFavModal();" class="px-4 py-2 rounded-2xl bg-blue-600 text-white text-xs font-bold">Ajouter</button>
        </div>
        <div class="flex flex-wrap gap-1.5 pt-1">
          ${state.favs.teams.map((t) => `
            <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark text-xs font-bold">
              ${escapeHtml(t.name)}
              <button onclick="toggleFavTeam('${escapeJsStr(t.name)}', '', '${t.sportId || 'football'}', event); openFavModal();" class="text-red-500 font-black">×</button>
            </span>
          `).join('')}
        </div>
      </div>

      <div class="space-y-2">
        <p class="text-xs font-extrabold uppercase text-slate-500">Ligues rapides</p>
        <div class="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto m3-scroll">
          ${SPORT_LIST.flatMap((svc) => svc.leagues.map((lg) => {
            const lk = getLeagueKey(svc.id, lg.id);
            const on = state.favs.leagues.includes(lk);
            return `
              <button onclick="toggleFavLeague('${escapeJsStr(lk)}'); openFavModal();" class="px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                on ? 'bg-blue-500/20 border-blue-500 text-blue-500' : 'border-m3-outlineLight dark:border-m3-outlineDark text-slate-500'
              }">${escapeHtml(lg.name)}</button>
            `;
          })).join('')}
        </div>
      </div>
    </div>
  `);
}

export function openInstallModal() {
  openModal(`
    <div class="space-y-4">
      <div class="flex items-center justify-between">
        <h3 class="font-black text-lg flex items-center gap-2"><span class="material-symbols-outlined text-blue-500">install_mobile</span>Installer SportPulse Hub</h3>
        <button onclick="closeModal()" class="w-8 h-8 rounded-full hover:bg-slate-500/20 flex items-center justify-center"><span class="material-symbols-outlined">close</span></button>
      </div>
      <div class="space-y-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
        <p><strong>Sur tablette / smartphone Android (Chrome) :</strong> Ouvrez le menu ⋮ en haut à droite puis touchez <strong>« Ajouter à l'écran d'accueil »</strong> ou <strong>« Installer l'application »</strong>.</p>
        <p><strong>Sur iPad / iPhone (Safari) :</strong> Touchez le bouton <strong>Partager</strong> puis <strong>« Sur l'écran d'accueil »</strong>.</p>
        <p><strong>Sur ordinateur (Chrome / Edge) :</strong> Cliquez sur l'icône d'installation dans la barre d'adresse.</p>
      </div>
    </div>
  `);
}
