import { state, TODAY_ISO } from '../core/state.js';
import { countryToFlag, escapeHtml, escapeJsStr } from '../core/utils.js?v=36';
import {
  WINTER_FALLBACK_DATA,
  loadWinterData,
  fetchIbuCompetitions,
  fetchIbuResults,
  fetchIbuCupStandings,
} from '../providers/winter.js?v=36';
import { openModal } from './modals.js?v=36';

const NAT_FR = {
  SWE: 'Suède', SE: 'Suède',
  AUT: 'Autriche', AT: 'Autriche',
  FRA: 'France', FR: 'France',
  GER: 'Allemagne', DE: 'Allemagne',
  ITA: 'Italie', IT: 'Italie',
  NOR: 'Norvège', NO: 'Norvège',
  SUI: 'Suisse', CH: 'Suisse',
  FIN: 'Finlande', FI: 'Finlande',
  CZE: 'Tchéquie', CZ: 'Tchéquie',
  SLO: 'Slovénie', SI: 'Slovénie',
  EST: 'Estonie', EE: 'Estonie',
  CAN: 'Canada', CA: 'Canada',
  USA: 'États-Unis', US: 'États-Unis',
};

const MONTHS_FR = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const DAYS_FR = ['Dim.', 'Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.', 'Sam.'];

function formatDateRangeFr(startIso, endIso) {
  if (!startIso) return '';
  const s = new Date(`${startIso.slice(0, 10)}T12:00:00Z`);
  if (Number.isNaN(s.getTime())) return startIso;
  const sDay = s.getUTCDate();
  const sMon = MONTHS_FR[s.getUTCMonth()];
  const sYr = s.getUTCFullYear();
  if (!endIso || endIso.slice(0, 10) === startIso.slice(0, 10)) {
    return `${sDay} ${sMon} ${sYr}`;
  }
  const e = new Date(`${endIso.slice(0, 10)}T12:00:00Z`);
  if (Number.isNaN(e.getTime())) return `${sDay} ${sMon} ${sYr}`;
  const eDay = e.getUTCDate();
  const eMon = MONTHS_FR[e.getUTCMonth()];
  const eYr = e.getUTCFullYear();
  if (sYr === eYr && s.getUTCMonth() === e.getUTCMonth()) {
    return `${sDay}–${eDay} ${eMon} ${eYr}`;
  }
  if (sYr === eYr) {
    return `${sDay} ${sMon} – ${eDay} ${eMon} ${eYr}`;
  }
  return `${sDay} ${sMon} ${sYr} – ${eDay} ${eMon} ${eYr}`;
}

function formatRaceDateTimeFr(iso) {
  if (!iso) return 'Horaire à confirmer';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 16).replace('T', ' ');
  const dayName = DAYS_FR[d.getDay()];
  const dd = d.getDate();
  const mon = MONTHS_FR[d.getMonth()];
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${dayName} ${dd} ${mon} • ${hh}h${mm}`;
}

function getCategoryBadge(c) {
  const cat = String(c.catId || c.CatId || '').toUpperCase();
  const desc = String(c.ShortDescription || c.Description || '').toLowerCase();
  if (cat === 'SM' || desc.includes('men ') || desc.includes('men\'s') || desc.endsWith(' men')) {
    return { label: 'Hommes', cls: 'bg-blue-500/15 text-blue-500' };
  }
  if (cat === 'SW' || desc.includes('women')) {
    return { label: 'Femmes', cls: 'bg-rose-500/15 text-rose-500' };
  }
  if (cat === 'MX' || desc.includes('mixed') || desc.includes('single')) {
    return { label: 'Mixte', cls: 'bg-violet-500/15 text-violet-500' };
  }
  return { label: 'Course', cls: 'bg-slate-500/15 text-slate-400' };
}

function translateStatusFr(c) {
  const st = String(c.StatusText || '').toLowerCase();
  const sid = Number(c.StatusId || 0);
  if (sid === 11 || st.includes('official') || st.includes('final') || st.includes('finished')) {
    return { label: 'Terminée', finished: true, live: false, cls: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' };
  }
  if (sid === 5 || st.includes('running') || st.includes('live') || st.includes('progress')) {
    return { label: 'En cours', finished: false, live: true, cls: 'bg-red-500/15 text-red-500' };
  }
  const t = (c.StartTime || '').slice(0, 10);
  if (t && t < TODAY_ISO) {
    return { label: 'Terminée', finished: true, live: false, cls: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' };
  }
  return { label: 'À venir', finished: false, live: false, cls: 'bg-sky-500/15 text-sky-500' };
}

export function openWinterRaceResults(raceId, raceTitle, stageTitle) {
  const boxId = `winter-res-${Date.now()}`;
  openModal(`
    <div class="space-y-4">
      <div class="flex items-start justify-between gap-3">
        <div>
          <span class="text-[10px] font-black uppercase tracking-wider text-sky-500">Biathlon IBU • ${escapeHtml(stageTitle)}</span>
          <h3 class="font-black text-lg leading-tight mt-0.5">${escapeHtml(raceTitle)}</h3>
          <p class="text-[11px] text-slate-500 mt-0.5">Tirs : nombre de fautes par passage (total entre parenthèses)</p>
        </div>
        <button onclick="closeModal()" class="w-8 h-8 rounded-full hover:bg-slate-500/20 flex items-center justify-center shrink-0"><span class="material-symbols-outlined">close</span></button>
      </div>
      <div id="${boxId}" class="space-y-3 max-h-[65vh] overflow-y-auto pr-1">
        <p class="text-xs text-slate-500 py-6 text-center">Chargement du classement officiel...</p>
      </div>
    </div>
  `);
  fetchIbuResults(raceId).then((data) => {
    const el = document.getElementById(boxId);
    if (!el) return;
    const rows = data?.Results || [];
    if (!rows.length) {
      el.innerHTML = '<p class="text-xs text-slate-500 py-6 text-center">Les résultats détaillés ne sont pas encore publiés pour cette épreuve.</p>';
      return;
    }
    const podium = rows.slice(0, 3);
    const medals = ['🥇', '🥈', '🥉'];
    const podiumHtml = `
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
        ${podium.map((r, i) => `
          <div class="p-3 rounded-2xl ${i === 0 ? 'bg-amber-500/10 border-amber-400/50' : 'bg-m3-bgLight dark:bg-m3-surfaceHighDark border-m3-outlineLight dark:border-m3-outlineDark'} border space-y-1">
            <div class="flex items-center justify-between text-xs">
              <span class="font-black">${medals[i]} #${escapeHtml(r.Rank || i + 1)}</span>
              <span class="text-sm leading-none" title="${escapeHtml(r.Nat || '')}">${countryToFlag(r.Nat || '')}</span>
            </div>
            <p class="font-black text-xs truncate">${escapeHtml(r.Name || r.ShortName || 'Athlète')}</p>
            <div class="flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
              <span>Tirs : ${escapeHtml(r.Shootings || '-')} (${escapeHtml(r.ShootingTotal ?? '-')})</span>
              <span class="font-black text-sky-500">${escapeHtml(r.TotalTime || r.Behind || '-')}</span>
            </div>
          </div>
        `).join('')}
      </div>
    `;
    const tableHtml = `
      <div class="overflow-x-auto rounded-2xl border border-m3-outlineLight dark:border-m3-outlineDark">
        <table class="w-full text-xs">
          <thead class="bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark text-slate-500 font-extrabold text-[10px] uppercase">
            <tr>
              <th class="py-2 px-2.5 text-left">#</th>
              <th class="py-2 px-2.5 text-left">Athlète</th>
              <th class="py-2 px-2 text-center">Pays</th>
              <th class="py-2 px-2 text-center">Tirs</th>
              <th class="py-2 px-2.5 text-right">Temps / Écart</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-m3-outlineLight/60 dark:divide-m3-outlineDark/60">
            ${rows.slice(0, 30).map((r) => `
              <tr class="hover:bg-sky-500/5">
                <td class="py-2 px-2.5 font-black tabular-nums ${Number(r.Rank) <= 3 ? 'text-amber-500' : 'text-slate-400'}">${escapeHtml(r.Rank || '-')}</td>
                <td class="py-2 px-2.5 font-bold">${escapeHtml(r.Name || r.ShortName || 'Athlète')}</td>
                <td class="py-2 px-2 text-center text-sm leading-none" title="${escapeHtml(r.Nat || '')}">${countryToFlag(r.Nat || '')}</td>
                <td class="py-2 px-2 text-center tabular-nums text-slate-500">${r.Shootings ? `${escapeHtml(r.Shootings)} <span class="font-bold text-slate-700 dark:text-slate-300">(${escapeHtml(r.ShootingTotal ?? '-')})</span>` : '-'}</td>
                <td class="py-2 px-2.5 text-right font-black tabular-nums text-sky-500">${escapeHtml(r.Behind && r.Behind !== '0.0' ? r.Behind : (r.TotalTime || '-'))}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
    el.innerHTML = podiumHtml + tableHtml;
  });
}
window.openWinterRaceResults = openWinterRaceResults;

export function openWinterStageModal(title, sub = '', dates = '', eventId = '') {
  const boxId = `winter-stage-${Date.now()}`;
  const isBiathlon = state.winterTab === 'biathlon' || String(title).toLowerCase().includes('biathlon') || Boolean(eventId);
  openModal(`
    <div class="space-y-4">
      <div class="flex items-start justify-between gap-3">
        <div>
          <span class="text-[10px] font-black uppercase tracking-wider text-sky-500">Coupe du Monde • ${isBiathlon ? 'Biathlon IBU' : 'Ski Alpin FIS'}</span>
          <h3 class="font-black text-lg leading-tight mt-0.5">${escapeHtml(title)}</h3>
          <p class="text-xs text-slate-500 mt-0.5">${escapeHtml(dates || sub)}</p>
        </div>
        <button onclick="closeModal()" class="w-8 h-8 rounded-full hover:bg-slate-500/20 flex items-center justify-center shrink-0"><span class="material-symbols-outlined">close</span></button>
      </div>
      <div id="${boxId}" class="space-y-3 max-h-[65vh] overflow-y-auto pr-1">
        ${eventId ? '<p class="text-xs text-slate-500 py-6 text-center">Chargement du programme des courses...</p>' : `<p class="text-xs text-slate-500">Épreuves au programme : ${escapeHtml(sub || 'Coupe du Monde')}.</p>`}
      </div>
    </div>
  `);
  if (eventId) {
    fetchIbuCompetitions(eventId).then((comps) => {
      const el = document.getElementById(boxId);
      if (!el) return;
      if (!Array.isArray(comps) || comps.length === 0) {
        el.innerHTML = `<p class="text-xs text-slate-500 py-4 text-center">Programme détaillé non encore publié pour cette étape.</p>`;
        return;
      }
      const sorted = [...comps].sort((a, b) => (a.StartTime || '').localeCompare(b.StartTime || ''));
      const renderRow = (c) => {
        const cat = getCategoryBadge(c);
        const st = translateStatusFr(c);
        const raceName = c.ShortDescription || c.Description || 'Épreuve';
        return `
          <div onclick="openWinterRaceResults('${escapeJsStr(c.RaceId || '')}', '${escapeJsStr(raceName)}', '${escapeJsStr(title)}')"
            class="m3-touch cursor-pointer p-3 rounded-2xl bg-m3-bgLight dark:bg-m3-surfaceHighDark border border-m3-outlineLight/70 dark:border-m3-outlineDark/70 hover:border-sky-500 flex items-center justify-between gap-3 text-xs">
            <div class="min-w-0 space-y-1">
              <div class="flex items-center gap-2">
                <span class="px-2 py-0.5 rounded-full text-[10px] font-black ${cat.cls}">${cat.label}</span>
                <span class="text-[11px] text-slate-400 font-semibold">${escapeHtml(formatRaceDateTimeFr(c.StartTime))}</span>
              </div>
              <p class="font-extrabold truncate">${escapeHtml(raceName)}</p>
            </div>
            <span class="px-2.5 py-1 rounded-full text-[10px] font-black shrink-0 ${st.cls}">
              ${st.finished ? 'Classement & Tirs →' : st.label}
            </span>
          </div>
        `;
      };
      const done = sorted.filter((c) => translateStatusFr(c).finished);
      const upcoming = sorted.filter((c) => !translateStatusFr(c).finished);
      el.innerHTML = `
        ${upcoming.length ? `<div class="space-y-2"><p class="text-[10px] font-black uppercase tracking-wider text-sky-500">En cours &amp; À venir (${upcoming.length})</p>${upcoming.map(renderRow).join('')}</div>` : ''}
        ${done.length ? `<div class="space-y-2"><p class="text-[10px] font-black uppercase tracking-wider text-emerald-500">Épreuves passées — Résultats (${done.length})</p>${done.map(renderRow).join('')}</div>` : ''}
      `;
    });
  }
}
window.openWinterStageModal = openWinterStageModal;

window.setWinterFilter = (f) => {
  state.winterFilter = f;
  renderWinter();
};

function getStageStatus(startIso, endIso) {
  const s = (startIso || '').slice(0, 10);
  const e = (endIso || startIso || '').slice(0, 10);
  if (e && e < TODAY_ISO) return 'past';
  if (s && e && TODAY_ISO >= s && TODAY_ISO <= e) return 'live';
  return 'upcoming';
}

function renderStageCard(item, idx, isLiveApi = false) {
  const title = isLiveApi
    ? (item.Organizer || item.ShortDescription || 'Étape Coupe du Monde')
    : item.stage;
  const countryName = NAT_FR[item.Nat || item.flag] || item.country || item.Nat || '';
  const country = countryToFlag(item.Nat || item.flag || item.country || '') || countryName;
  const dateLabel = isLiveApi
    ? formatDateRangeFr(item.StartDate, item.EndDate)
    : item.dates;
  const st = isLiveApi
    ? getStageStatus(item.StartDate, item.EndDate)
    : getStageStatus(item.isoDate, item.isoDate);
  const badge = st === 'live'
    ? { txt: '● En cours', cls: 'bg-red-500/15 text-red-500' }
    : st === 'past'
      ? { txt: 'Terminée • Résultats', cls: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' }
      : { txt: 'À venir', cls: 'bg-sky-500/15 text-sky-500' };
  const subText = isLiveApi
    ? (countryName ? `Coupe du Monde IBU • ${country}` : 'Coupe du Monde IBU')
    : (item.races || 'Coupe du Monde');
  const onclick = isLiveApi
    ? `openWinterStageModal('${escapeJsStr(title)}', '${escapeJsStr(subText)}', '${escapeJsStr(dateLabel)}', '${escapeJsStr(item.EventId || '')}')`
    : `openWinterStageModal('${escapeJsStr(title)} (${escapeJsStr(country)})', '${escapeJsStr(item.races || '')}', '${escapeJsStr(dateLabel)}')`;

  return `
    <div onclick="${onclick}" class="m3-touch cursor-pointer hover:border-sky-500 p-4 rounded-2xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border ${st === 'live' ? 'border-red-500/60' : 'border-m3-outlineLight dark:border-m3-outlineDark'} flex flex-col justify-between gap-3">
      <div class="space-y-1.5">
        <div class="flex items-center justify-between gap-2">
          <span class="text-[10px] font-black uppercase tracking-wider text-slate-400">Étape ${idx + 1}${country ? ` • <span title=\"${escapeHtml(countryName)}\">${escapeHtml(country)}</span>` : ''}</span>
          <span class="px-2 py-0.5 rounded-full text-[10px] font-black ${badge.cls}">${badge.txt}</span>
        </div>
        <p class="font-black text-base leading-snug">${escapeHtml(title)}</p>
        <p class="text-xs text-slate-500 line-clamp-2">${escapeHtml(subText)}</p>
      </div>
      <div class="flex items-center justify-between pt-2 border-t border-m3-outlineLight/50 dark:border-m3-outlineDark/50">
        <span class="text-xs font-bold text-slate-600 dark:text-slate-300">${escapeHtml(dateLabel)}</span>
        <span class="text-xs font-extrabold text-sky-500">${st === 'past' ? 'Voir résultats →' : 'Programme →'}</span>
      </div>
    </div>
  `;
}

function renderStandingsBlock() {
  const boxId = 'winter-standings-box';
  setTimeout(async () => {
    const el = document.getElementById(boxId);
    if (!el) return;
    const data = await fetchIbuCupStandings('2627');
    if (!document.getElementById(boxId)) return;
    if (!data || (!data.men.length && !data.women.length)) {
      el.innerHTML = `<div class="p-8 rounded-3xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark text-center text-xs text-slate-500">Classement général IBU non disponible pour le moment (vérifiez votre relais Cloudflare Worker dans Paramètres).</div>`;
      return;
    }
    const renderCol = (title, rows) => `
      <div class="rounded-3xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark overflow-hidden">
        <div class="px-4 py-3 border-b border-m3-outlineLight dark:border-m3-outlineDark flex items-center justify-between">
          <h3 class="font-black text-sm">${escapeHtml(title)}</h3>
          <span class="text-[10px] font-black uppercase text-sky-500">Top ${rows.length}</span>
        </div>
        <table class="w-full text-xs">
          <thead class="bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark text-slate-500 font-extrabold text-[10px] uppercase">
            <tr><th class="py-2 px-3 text-left">#</th><th class="py-2 px-3 text-left">Athlète</th><th class="py-2 px-2 text-center">Pays</th><th class="py-2 px-3 text-right">Pts</th></tr>
          </thead>
          <tbody class="divide-y divide-m3-outlineLight/60 dark:divide-m3-outlineDark/60">
            ${rows.map((r) => `
              <tr>
                <td class="py-2 px-3 font-black tabular-nums ${Number(r.Rank) <= 3 ? 'text-amber-500' : 'text-slate-400'}">${escapeHtml(r.Rank || '-')}</td>
                <td class="py-2 px-3 font-bold">${escapeHtml(r.Name || r.ShortName || 'Athlète')}</td>
                <td class="py-2 px-2 text-center text-sm leading-none" title="${escapeHtml(r.Nat || '')}">${countryToFlag(r.Nat || '')}</td>
                <td class="py-2 px-3 text-right font-black tabular-nums text-sky-500">${escapeHtml(r.Score ?? '-')}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
    el.innerHTML = `<div class="grid grid-cols-1 lg:grid-cols-2 gap-4">${renderCol('Classement Général Hommes', data.men)}${renderCol('Classement Général Femmes', data.women)}</div>`;
  }, 0);
  return `<div id="${boxId}" class="p-8 text-center text-xs text-slate-500">Chargement des classements généraux IBU...</div>`;
}

export function renderWinter() {
  const container = document.getElementById('view-winter');
  if (!container) return;

  const tab = state.winterTab || 'biathlon';
  const filter = state.winterFilter || 'all';
  const liveEvents = Array.isArray(state.winterData.biathlon) ? state.winterData.biathlon : [];

  let contentHtml = '';
  if (state.isLoadingWinter) {
    contentHtml = `<div class="p-10 text-center text-xs text-slate-500">Chargement du calendrier des sports d'hiver...</div>`;
  } else if (tab === 'standings') {
    contentHtml = renderStandingsBlock();
  } else {
    const isBiathlon = tab === 'biathlon';
    const useLiveApi = isBiathlon && liveEvents.length > 0;
    const rawList = useLiveApi
      ? liveEvents
      : (isBiathlon ? WINTER_FALLBACK_DATA.biathlonCalendar : WINTER_FALLBACK_DATA.alpineCalendar);

    const enriched = rawList.map((item, idx) => ({
      item,
      idx,
      status: useLiveApi ? getStageStatus(item.StartDate, item.EndDate) : getStageStatus(item.isoDate, item.isoDate),
    }));

    const activeOrNext = enriched.filter((x) => x.status !== 'past');
    const past = enriched.filter((x) => x.status === 'past').reverse();

    if (filter === 'upcoming') {
      contentHtml = activeOrNext.length
        ? `<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">${activeOrNext.map((x) => renderStageCard(x.item, x.idx, useLiveApi)).join('')}</div>`
        : `<div class="p-8 rounded-3xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark text-center text-xs text-slate-500">Aucune étape à venir sur cette saison.</div>`;
    } else if (filter === 'past') {
      contentHtml = past.length
        ? `<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">${past.map((x) => renderStageCard(x.item, x.idx, useLiveApi)).join('')}</div>`
        : `<div class="p-8 rounded-3xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark text-center text-xs text-slate-500">Aucune épreuve passée pour le moment.</div>`;
    } else {
      contentHtml = `
        <div class="space-y-6">
          ${activeOrNext.length ? `
            <div class="space-y-2.5">
              <h2 class="font-black text-xs uppercase tracking-wider text-sky-500">En cours &amp; Prochaines étapes (${activeOrNext.length})</h2>
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                ${activeOrNext.map((x) => renderStageCard(x.item, x.idx, useLiveApi)).join('')}
              </div>
            </div>
          ` : ''}
          ${past.length ? `
            <div class="space-y-2.5">
              <h2 class="font-black text-xs uppercase tracking-wider text-emerald-500">Étapes passées — Résultats officiels (${past.length})</h2>
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                ${past.map((x) => renderStageCard(x.item, x.idx, useLiveApi)).join('')}
              </div>
            </div>
          ` : ''}
        </div>
      `;
    }
  }

  container.innerHTML = `
    <div class="max-w-6xl mx-auto space-y-5">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 class="text-xl font-black">Sports d'Hiver</h1>
          <p class="text-xs text-slate-500">Coupe du Monde de Biathlon (IBU), classements et Ski Alpin</p>
        </div>
        <button onclick="refreshWinter()" class="m3-touch px-3.5 py-2 rounded-full bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark text-xs font-bold flex items-center gap-1.5">
          <span class="material-symbols-outlined text-[16px]">refresh</span>Actualiser
        </button>
      </div>

      <div class="flex flex-wrap items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-2">
          <button onclick="setWinterTab('biathlon')" class="m3-touch px-4 py-2 rounded-full text-xs font-extrabold ${tab === 'biathlon' ? 'bg-sky-600 text-white' : 'bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark'}">Biathlon</button>
          <button onclick="setWinterTab('standings')" class="m3-touch px-4 py-2 rounded-full text-xs font-extrabold ${tab === 'standings' ? 'bg-sky-600 text-white' : 'bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark'}">Classement Général</button>
          <button onclick="setWinterTab('alpine')" class="m3-touch px-4 py-2 rounded-full text-xs font-extrabold ${tab === 'alpine' ? 'bg-sky-600 text-white' : 'bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark'}">Ski Alpin</button>
        </div>

        ${tab !== 'standings' ? `
          <div class="flex items-center gap-1.5 bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark p-1 rounded-full text-[11px] font-bold">
            <button onclick="setWinterFilter('all')" class="px-3 py-1 rounded-full ${filter === 'all' ? 'bg-white dark:bg-slate-800 shadow text-sky-500' : 'text-slate-500'}">Toutes</button>
            <button onclick="setWinterFilter('upcoming')" class="px-3 py-1 rounded-full ${filter === 'upcoming' ? 'bg-white dark:bg-slate-800 shadow text-sky-500' : 'text-slate-500'}">À venir</button>
            <button onclick="setWinterFilter('past')" class="px-3 py-1 rounded-full ${filter === 'past' ? 'bg-white dark:bg-slate-800 shadow text-emerald-500' : 'text-slate-500'}">Passées</button>
          </div>
        ` : ''}
      </div>

      ${contentHtml}
    </div>
  `;
}

export async function refreshWinter() {
  await loadWinterData(true);
  renderWinter();
}
