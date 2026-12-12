import { state } from '../core/state.js';
import { escapeHtml, escapeJsStr } from '../core/utils.js';
import { WINTER_FALLBACK_DATA, loadWinterData } from '../providers/winter.js';
import { openModal } from './modals.js';

export function openWinterStageModal(title, sub = '', dates = '', eventId = '') {
  const boxId = `winter-stage-${Date.now()}`;
  const isBiathlon = state.winterTab === 'biathlon' || String(title).toLowerCase().includes('biathlon') || Boolean(eventId);
  openModal(`
    <div class="space-y-4">
      <div class="flex items-start justify-between gap-3">
        <div>
          <span class="text-[10px] font-black uppercase text-sky-500">Coupe du Monde • ${isBiathlon ? 'Biathlon IBU' : 'Ski Alpin FIS'}</span>
          <h3 class="font-black text-lg leading-tight">${escapeHtml(title)}</h3>
          <p class="text-xs text-slate-500">${escapeHtml(sub)}${dates ? ` • ${escapeHtml(dates)}` : ''}</p>
        </div>
        <button onclick="closeModal()" class="w-8 h-8 rounded-full hover:bg-slate-500/20 flex items-center justify-center shrink-0"><span class="material-symbols-outlined">close</span></button>
      </div>
      <div id="${boxId}" class="space-y-2">
        ${eventId ? '<p class="text-xs text-slate-500">Chargement des épreuves IBU...</p>' : `<p class="text-xs text-slate-500">Épreuves au programme : ${escapeHtml(sub || 'Coupe du Monde')}.</p>`}
      </div>
    </div>
  `);
  if (eventId && window.__fetchIbuComps) {
    window.__fetchIbuComps(eventId).then((comps) => {
      const el = document.getElementById(boxId);
      if (!el) return;
      if (!Array.isArray(comps) || comps.length === 0) {
        el.innerHTML = `<p class="text-xs text-slate-500">Programme détaillé non publié pour cette étape.</p>`;
        return;
      }
      el.innerHTML = comps.map((c) => `
        <div class="p-3 rounded-2xl bg-m3-bgLight dark:bg-m3-surfaceHighDark flex items-center justify-between gap-2 text-xs">
          <div class="min-w-0">
            <p class="font-bold truncate">${escapeHtml(c.ShortDescription || c.Description || 'Épreuve')}</p>
            <p class="text-[10px] text-slate-500">${escapeHtml((c.StartTime || '').slice(0, 16).replace('T', ' '))}</p>
          </div>
          <span class="px-2 py-0.5 rounded-full bg-sky-500/15 text-sky-500 text-[10px] font-black shrink-0">${escapeHtml(c.StatusText || 'Programme')}</span>
        </div>
      `).join('');
    });
  }
}
window.openWinterStageModal = openWinterStageModal;

export function renderWinter() {
  const container = document.getElementById('view-winter');
  if (!container) return;

  const isBiathlon = state.winterTab === 'biathlon';
  const liveEvents = Array.isArray(state.winterData.biathlon) ? state.winterData.biathlon : [];

  let contentHtml = '';
  if (state.isLoadingWinter) {
    contentHtml = `<div class="p-10 text-center text-xs text-slate-500">Chargement du calendrier des sports d'hiver...</div>`;
  } else if (isBiathlon) {
    if (liveEvents.length > 0) {
      contentHtml = `
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          ${liveEvents.map((ev, idx) => `
            <div onclick="openWinterStageModal('${escapeJsStr(ev.Organizer || ev.ShortDescription || 'Étape Coupe du Monde')}', '${escapeJsStr(ev.Description || '')}', '${escapeJsStr((ev.StartDate || '').slice(0, 10))}', '${escapeJsStr(ev.EventId || '')}')" class="m3-touch cursor-pointer hover:border-sky-500 p-4 rounded-2xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark space-y-1">
              <div class="flex justify-between text-[10px] font-black text-sky-500"><span>ÉTAPE ${idx + 1}</span><span>${escapeHtml(ev.Nat || '')}</span></div>
              <p class="font-black text-sm">${escapeHtml(ev.Organizer || ev.ShortDescription || 'Étape Coupe du Monde')}</p>
              <p class="text-xs text-slate-500">${escapeHtml(ev.Description || '')}</p>
              <div class="flex items-center justify-between pt-1">
                <span class="text-[11px] font-bold text-slate-400">${escapeHtml((ev.StartDate || '').slice(0, 10))} → ${escapeHtml((ev.EndDate || '').slice(0, 10))}</span>
                <span class="text-[10px] font-bold text-sky-500">Programme →</span>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    } else {
      contentHtml = `
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          ${WINTER_FALLBACK_DATA.biathlonCalendar.map((s, idx) => `
            <div onclick="openWinterStageModal('${escapeJsStr(s.stage)} (${escapeJsStr(s.country)})', '${escapeJsStr(s.races)}', '${escapeJsStr(s.dates)}')" class="m3-touch cursor-pointer hover:border-sky-500 p-4 rounded-2xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border ${s.highlight ? 'border-sky-500/60' : 'border-m3-outlineLight dark:border-m3-outlineDark'} space-y-1">
              <div class="flex justify-between text-[10px] font-black text-sky-500"><span>ÉTAPE ${idx + 1}</span><span>${escapeHtml(s.flag)}</span></div>
              <p class="font-black text-sm">${escapeHtml(s.stage)} (${escapeHtml(s.country)})</p>
              <p class="text-xs text-slate-500">${escapeHtml(s.races)}</p>
              <div class="flex items-center justify-between pt-1">
                <span class="text-[11px] font-bold text-slate-400">${escapeHtml(s.dates)}</span>
                <span class="text-[10px] font-bold text-sky-500">Infos →</span>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }
  } else {
    contentHtml = `
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        ${WINTER_FALLBACK_DATA.alpineCalendar.map((s, idx) => `
          <div onclick="openWinterStageModal('${escapeJsStr(s.stage)} (${escapeJsStr(s.country)})', '${escapeJsStr(s.races)}', '${escapeJsStr(s.dates)}')" class="m3-touch cursor-pointer hover:border-sky-500 p-4 rounded-2xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border ${s.highlight ? 'border-sky-500/60' : 'border-m3-outlineLight dark:border-m3-outlineDark'} space-y-1">
            <div class="flex justify-between text-[10px] font-black text-sky-500"><span>ÉTAPE ${idx + 1}</span><span>${escapeHtml(s.flag)}</span></div>
            <p class="font-black text-sm">${escapeHtml(s.stage)} (${escapeHtml(s.country)})</p>
            <p class="text-xs text-slate-500">${escapeHtml(s.races)}</p>
            <div class="flex items-center justify-between pt-1">
              <span class="text-[11px] font-bold text-slate-400">${escapeHtml(s.dates)}</span>
              <span class="text-[10px] font-bold text-sky-500">Infos →</span>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  container.innerHTML = `
    <div class="max-w-6xl mx-auto space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 class="text-xl font-black">Sports d'Hiver</h1>
          <p class="text-xs text-slate-500">Coupe du Monde de Biathlon, Ski Alpin et étapes françaises</p>
        </div>
        <button onclick="refreshWinter()" class="m3-touch px-3.5 py-2 rounded-full bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark text-xs font-bold flex items-center gap-1.5">
          <span class="material-symbols-outlined text-[16px]">refresh</span>Actualiser
        </button>
      </div>

      <div class="flex items-center gap-2">
        <button onclick="setWinterTab('biathlon')" class="m3-touch px-4 py-2 rounded-full text-xs font-extrabold ${isBiathlon ? 'bg-sky-600 text-white' : 'bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark'}">Biathlon</button>
        <button onclick="setWinterTab('alpine')" class="m3-touch px-4 py-2 rounded-full text-xs font-extrabold ${!isBiathlon ? 'bg-sky-600 text-white' : 'bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark'}">Ski Alpin</button>
      </div>

      ${contentHtml}
    </div>
  `;
}

export async function refreshWinter() {
  await loadWinterData(true);
  renderWinter();
}
