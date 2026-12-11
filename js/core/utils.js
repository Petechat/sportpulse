import { TODAY_ISO } from './state.js';

export function isoToEspnDate(iso) {
  return String(iso || TODAY_ISO).replace(/-/g, '');
}

export function formatDateFr(iso) {
  if (!iso) return '';
  const d = new Date(`${iso}T12:00:00`);
  if (isNaN(d)) return iso;
  return d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
}

export function formatTimeLocal(dateStr) {
  if (!dateStr) return '--:--';
  const d = new Date(dateStr);
  if (isNaN(d)) return '--:--';
  return d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
}

export function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function escapeJsStr(str) {
  return String(str || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

export function normalizeText(str) {
  return String(str || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();
}

export function handleImgError(imgEl) {
  imgEl.style.display = 'none';
  const fallback = imgEl.nextElementSibling;
  if (fallback) fallback.style.display = 'flex';
}

export function showToast(msg) {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const el = document.createElement('div');
  el.className = 'px-4 py-2.5 rounded-2xl bg-slate-900 dark:bg-slate-800 text-white text-xs font-semibold shadow-xl border border-slate-700';
  el.textContent = msg;
  container.appendChild(el);
  setTimeout(() => el.remove(), 3200);
}

export function renderTeamLogo(team, size = 'md') {
  const dim = size === 'lg' ? 'w-12 h-12 text-sm' : size === 'sm' ? 'w-5 h-5 text-[9px]' : 'w-7 h-7 text-[10px]';
  const bg = team?.color || '#2563EB';
  const abbr = escapeHtml((team?.short || team?.name || '?').slice(0, 3).toUpperCase());
  if (team?.logo) {
    return `
      <span class="relative inline-flex ${dim} shrink-0 items-center justify-center">
        <img src="${escapeHtml(team.logo)}" alt="" class="w-full h-full object-contain rounded-lg" onerror="handleImgError(this)" />
        <span style="display:none;background:${bg}" class="w-full h-full rounded-lg text-white font-extrabold items-center justify-center">${abbr}</span>
      </span>
    `;
  }
  return `<span style="background:${bg}" class="inline-flex ${dim} shrink-0 rounded-lg text-white font-extrabold items-center justify-center">${abbr}</span>`;
}

export function renderFormBadges(formStr) {
  if (!formStr) return '';
  return String(formStr).slice(-5).split('').map((ch) => {
    const c = ch.toUpperCase();
    const cls = c === 'W' ? 'bg-emerald-500 text-white' : c === 'D' ? 'bg-amber-400 text-slate-950' : c === 'L' ? 'bg-red-500 text-white' : 'bg-slate-400 text-white';
    const fr = c === 'W' ? 'V' : c === 'D' ? 'N' : c === 'L' ? 'D' : c;
    return `<span class="w-5 h-5 rounded-md text-[10px] font-black inline-flex items-center justify-center ${cls}">${fr}</span>`;
  }).join('');
}

export function stripHtmlText(html) {
  const tmp = document.createElement('div');
  tmp.innerHTML = html || '';
  return (tmp.textContent || tmp.innerText || '').replace(/\s+/g, ' ').trim();
}

export function formatRelativeTime(ts) {
  if (!ts) return '';
  const diffMin = Math.floor((Date.now() - ts) / 60000);
  if (diffMin < 1) return 'À l\'instant';
  if (diffMin < 60) return `Il y a ${diffMin} min`;
  const diffH = Math.floor(diffMin / 60);
  if (diffH < 24) return `Il y a ${diffH} h`;
  const diffD = Math.floor(diffH / 24);
  return `Il y a ${diffD} j`;
}
