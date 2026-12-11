import { state } from '../core/state.js';
import { escapeHtml } from '../core/utils.js';
import { WINTER_FALLBACK_DATA, loadWinterData } from '../providers/winter.js';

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
            <div class="p-4 rounded-2xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark space-y-1">
              <div class="flex justify-between text-[10px] font-black text-sky-500"><span>ÉTAPE ${idx + 1}</span><span>${escapeHtml(ev.Nat || '')}</span></div>
              <p class="font-black text-sm">${escapeHtml(ev.Organizer || ev.ShortDescription || 'Étape Coupe du Monde')}</p>
              <p class="text-xs text-slate-500">${escapeHtml(ev.Description || '')}</p>
              <p class="text-[11px] font-bold text-slate-400 pt-1">${escapeHtml((ev.StartDate || '').slice(0, 10))} → ${escapeHtml((ev.EndDate || '').slice(0, 10))}</p>
            </div>
          `).join('')}
        </div>
      `;
    } else {
      contentHtml = `
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          ${WINTER_FALLBACK_DATA.biathlonCalendar.map((s, idx) => `
            <div class="p-4 rounded-2xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border ${s.highlight ? 'border-sky-500/60' : 'border-m3-outlineLight dark:border-m3-outlineDark'} space-y-1">
              <div class="flex justify-between text-[10px] font-black text-sky-500"><span>ÉTAPE ${idx + 1}</span><span>${escapeHtml(s.flag)}</span></div>
              <p class="font-black text-sm">${escapeHtml(s.stage)} (${escapeHtml(s.country)})</p>
              <p class="text-xs text-slate-500">${escapeHtml(s.races)}</p>
              <p class="text-[11px] font-bold text-slate-400 pt-1">${escapeHtml(s.dates)}</p>
            </div>
          `).join('')}
        </div>
      `;
    }
  } else {
    contentHtml = `
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        ${WINTER_FALLBACK_DATA.alpineCalendar.map((s, idx) => `
          <div class="p-4 rounded-2xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border ${s.highlight ? 'border-sky-500/60' : 'border-m3-outlineLight dark:border-m3-outlineDark'} space-y-1">
            <div class="flex justify-between text-[10px] font-black text-sky-500"><span>ÉTAPE ${idx + 1}</span><span>${escapeHtml(s.flag)}</span></div>
            <p class="font-black text-sm">${escapeHtml(s.stage)} (${escapeHtml(s.country)})</p>
            <p class="text-xs text-slate-500">${escapeHtml(s.races)}</p>
            <p class="text-[11px] font-bold text-slate-400 pt-1">${escapeHtml(s.dates)}</p>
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
