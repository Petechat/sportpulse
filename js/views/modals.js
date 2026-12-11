import { SPORT_LIST, getLeagueKey } from '../core/config.js';
import { state } from '../core/state.js';
import { escapeHtml, escapeJsStr } from '../core/utils.js';
import { findCircuitInfo } from '../providers/circuits.js';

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

export function openMotorsportEventModal(ev = {}) {
  const title = ev.title || ev.name || 'Épreuve';
  const series = ev.series || ev.leagueName || 'Sport Mécanique';
  const circuitLabel = ev.circuit || ev.venue || '';
  const dateLabel = ev.date || ev.clock || '';
  const roundLabel = ev.round || '';
  const classesLabel = ev.classes || '';
  const color = ev.color || '#EF4444';
  const info = findCircuitInfo(circuitLabel, title);

  const [sx, sy] = info.startPoint || [120, 32];

  openModal(`
    <div class="space-y-4">
      <div class="flex items-start justify-between gap-3">
        <div>
          <div class="flex flex-wrap items-center gap-2 mb-1">
            <span class="px-2.5 py-0.5 rounded-full text-[10px] font-black text-white" style="background:${color}">${escapeHtml(series)}</span>
            ${roundLabel ? `<span class="text-[10px] font-black uppercase text-slate-400">${escapeHtml(roundLabel)}</span>` : ''}
            ${dateLabel ? `<span class="text-[11px] font-bold text-slate-500">• ${escapeHtml(dateLabel)}</span>` : ''}
          </div>
          <h3 class="font-black text-lg leading-tight">${escapeHtml(title)}</h3>
          <p class="text-xs text-slate-500 mt-0.5">${escapeHtml(info.name)} — ${escapeHtml(info.location)}</p>
        </div>
        <button onclick="closeModal()" class="w-8 h-8 rounded-full hover:bg-slate-500/20 flex items-center justify-center shrink-0">
          <span class="material-symbols-outlined">close</span>
        </button>
      </div>

      <!-- Tracé SVG du circuit -->
      <div class="p-4 rounded-3xl bg-slate-950/90 border border-slate-800 flex flex-col items-center justify-center relative overflow-hidden">
        <span class="absolute top-3 left-4 text-[10px] font-black uppercase tracking-wider text-slate-400">Tracé du circuit</span>
        <span class="absolute top-3 right-4 inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400">
          <span class="w-2 h-2 rounded-full bg-emerald-400 inline-block"></span>Départ / Arrivée
        </span>
        <svg viewBox="0 0 240 140" class="w-full max-w-[360px] h-40 mt-3">
          <path d="${info.svgPath}" fill="none" stroke="${color}" stroke-opacity="0.22" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" />
          <path d="${info.svgPath}" fill="none" stroke="${color}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
          <circle cx="${sx}" cy="${sy}" r="5.5" fill="#10B981" stroke="#0F172A" stroke-width="2" />
        </svg>
      </div>

      <!-- Fiche technique -->
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div class="p-3 rounded-2xl bg-m3-bgLight dark:bg-m3-surfaceHighDark border border-m3-outlineLight/70 dark:border-m3-outlineDark/70">
          <p class="text-[10px] font-bold text-slate-400 uppercase">Longueur</p>
          <p class="font-black text-sm mt-0.5">${escapeHtml(info.length)}</p>
        </div>
        <div class="p-3 rounded-2xl bg-m3-bgLight dark:bg-m3-surfaceHighDark border border-m3-outlineLight/70 dark:border-m3-outlineDark/70">
          <p class="text-[10px] font-bold text-slate-400 uppercase">Virages</p>
          <p class="font-black text-sm mt-0.5">${escapeHtml(String(info.turns))}</p>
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
