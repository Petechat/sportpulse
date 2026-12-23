import { state } from '../core/state.js';
import { countryToFlagHtml, escapeHtml, escapeJsStr, formatDateFr, translateLabelFr } from '../core/utils.js?v=41';
import { findCircuitInfo, hydrateCircuitSvg } from '../providers/circuits.js';
import { renderUnifiedMotorsportLogo } from '../core/motorsport-logos.js';
import { findOpenF1DriverMeta, getConstructorMeta, WEC_PACK_ASSETS } from '../providers/entities.js';
import { getSeriesRoundDetail } from '../providers/motorsport-history.js';



export function getSeriesTvTheme(series) {
  const themes = {
    f1:       { card: 'bg-[#111319] border-slate-800 text-white', header: 'bg-[#191D28]', sub: 'text-slate-400', badge: 'bg-[#E10600] text-white', accent: '#E10600', pill: 'bg-slate-900/90 border-slate-700 text-slate-200' },
    wec:      { card: 'bg-[#0C1438] border-[#1B2B65] text-white', header: 'bg-[#070D26]', sub: 'text-blue-200/80', badge: 'bg-[#E30613] text-white', accent: '#00D8FF', pill: 'bg-[#070D26] border-cyan-400/30 text-blue-100' },
    imsa:     { card: 'bg-[#14161D] border-slate-800 text-white', header: 'bg-[#1D202B]', sub: 'text-slate-400', badge: 'bg-[#E31B23] text-white', accent: '#E31B23', pill: 'bg-slate-900 border-slate-700 text-slate-200' },
    elms:     { card: 'bg-[#0C1438] border-[#1B2B65] text-white', header: 'bg-[#070D26]', sub: 'text-blue-200/80', badge: 'bg-[#0055A5] text-white', accent: '#00A3E0', pill: 'bg-[#070D26] border-blue-800 text-blue-100' },
    alms:     { card: 'bg-[#0C1438] border-[#1B2B65] text-white', header: 'bg-[#070D26]', sub: 'text-blue-200/80', badge: 'bg-[#E30613] text-white', accent: '#00A3E0', pill: 'bg-[#070D26] border-cyan-500/30 text-cyan-100' },
    gtwc:     { card: 'bg-[#121216] border-red-900/50 text-white', header: 'bg-[#1A1A20]', sub: 'text-slate-400', badge: 'bg-[#E30613] text-white', accent: '#E30613', pill: 'bg-zinc-900 border-red-900/40 text-slate-200' },
    motogp:   { card: 'bg-[#18181B] border-zinc-700 text-white', header: 'bg-[#09090B]', sub: 'text-zinc-400', badge: 'bg-zinc-100 text-zinc-950', accent: '#F4F4F5', pill: 'bg-zinc-900 border-zinc-700 text-zinc-200' },
    formulae: { card: 'bg-[#020B2D] border-[#0057B8] text-white', header: 'bg-[#001489]', sub: 'text-cyan-200/80', badge: 'bg-[#00B5E2] text-slate-950', accent: '#00B5E2', pill: 'bg-[#001489] border-cyan-400/30 text-cyan-100' },
    nascar:   { card: 'bg-[#111319] border-amber-500/40 text-white', header: 'bg-[#191D28]', sub: 'text-slate-400', badge: 'bg-[#FFD659] text-slate-950', accent: '#FFD659', pill: 'bg-slate-900 border-amber-500/30 text-amber-200' },
  };
  return themes[series] || themes.f1;
}

export function getMotorsportMediaMeta(series, roundName = '') {
  const map = {
    f1: { free: false, channel: 'Canal+ / F1 TV', canalUrl: 'https://www.canalplus.com/live/', ytQ: 'Formula 1 race highlights' },
    wec: { free: false, channel: "FIA WEC TV / Eurosport / L'Équipe", wecUrl: 'https://fiawec.tv/', ytUrl: 'https://www.youtube.com/user/FIAWEC', ytQ: 'FIA WEC highlights' },
    elms: { free: true, channel: 'Direct gratuit YouTube • FIA WEC TV', wecUrl: 'https://fiawec.tv/', ytUrl: 'https://www.youtube.com/user/EuropeanLeMansSeries', ytQ: 'ELMS race highlights' },
    alms: { free: true, channel: 'Direct gratuit YouTube', ytUrl: 'https://www.youtube.com/results?search_query=Asian+Le+Mans+Series+live', ytQ: 'Asian Le Mans Series race' },
    imsa: { free: true, channel: 'Direct gratuit YouTube (IMSA TV)', ytUrl: 'https://www.youtube.com/results?search_query=IMSA+WeatherTech+race+live', ytQ: 'IMSA WeatherTech highlights' },
    gtwc: { free: true, channel: 'Direct gratuit YouTube (GTWorld)', ytUrl: 'https://www.youtube.com/user/gt1world', ytQ: 'GT World Challenge race' },
    motogp: { free: false, channel: 'Canal+ / MotoGP VideoPass', canalUrl: 'https://www.canalplus.com/live/', ytQ: 'MotoGP race highlights' },
    formulae: { free: false, channel: "L'Équipe / Eurosport", ytUrl: 'https://www.youtube.com/user/FIAFormulaE', ytQ: 'Formula E highlights' },
    nascar: { free: false, channel: 'Automoto la chaîne / FOX', ytUrl: 'https://www.youtube.com/user/TheOfficialNASCAR', ytQ: 'NASCAR Cup highlights' },
  };
  const m = map[series] || { free: false, channel: '', ytQ: series };
  const q = encodeURIComponent(`${m.ytQ} ${roundName || ''}`.trim());
  return { ...m, ytSearchUrl: `https://www.youtube.com/results?search_query=${q}` };
}

export function renderMotorsportMediaButtons(series, roundName = '', showReplay = false) {
  const m = getMotorsportMediaMeta(series, roundName);
  return `
    <div class="flex flex-wrap items-center gap-2">
      <span class="px-2.5 py-1 rounded-full text-[10px] font-black uppercase ${m.free ? 'bg-emerald-500/15 text-emerald-400' : 'bg-slate-800 text-slate-300'}">
        ${m.free ? 'Direct gratuit' : m.channel}
      </span>
      ${m.wecUrl ? `
        <a href="${m.wecUrl}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()" class="m3-touch px-3 py-1 rounded-full bg-[#003B73] hover:bg-blue-700 text-white text-[11px] font-black inline-flex items-center gap-1">
          <span class="material-symbols-outlined text-[14px]">live_tv</span>FIA WEC TV
        </a>
      ` : ''}
      ${m.ytUrl ? `
        <a href="${m.ytUrl}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()" class="m3-touch px-3 py-1 rounded-full ${m.free ? 'bg-emerald-600 hover:bg-emerald-500 text-white' : 'bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-500/30'} text-[11px] font-black inline-flex items-center gap-1">
          <span class="material-symbols-outlined text-[14px]">smart_display</span>${m.free ? 'YouTube Live (Gratuit)' : 'Chaîne YouTube'}
        </a>
      ` : ''}
      ${m.canalUrl ? `
        <a href="${m.canalUrl}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()" class="m3-touch px-3 py-1 rounded-full bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-white text-[11px] font-black inline-flex items-center gap-1">
          <span class="material-symbols-outlined text-[14px]">tv</span>Ouvrir Canal+ Live
        </a>
      ` : ''}
      ${showReplay ? `
        <a href="${m.ytSearchUrl}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()" class="m3-touch px-3 py-1 rounded-full bg-red-600 hover:bg-red-500 text-white text-[11px] font-black inline-flex items-center gap-1">
          <span class="material-symbols-outlined text-[14px]">play_circle</span>Résumé vidéo YouTube
        </a>
      ` : ''}
    </div>
  `;
}

export function renderTyreCircle(compound) {
  const c = String(compound || '').toUpperCase();
  const map = {
    SOFT: { bg: '#EF4444', fg: '#FFFFFF', ch: 'S' },
    MEDIUM: { bg: '#FACC15', fg: '#0F172A', ch: 'M' },
    HARD: { bg: '#F1F5F9', fg: '#0F172A', ch: 'H' },
    INTERMEDIATE: { bg: '#22C55E', fg: '#FFFFFF', ch: 'I' },
    WET: { bg: '#3B82F6', fg: '#FFFFFF', ch: 'W' },
  };
  const m = map[c] || { bg: '#334155', fg: '#E2E8F0', ch: c ? c[0] : '-' };
  return `<span class="w-5 h-5 rounded-full inline-flex items-center justify-center text-[10px] font-black shrink-0 border border-black/20" style="background:${m.bg};color:${m.fg}">${escapeHtml(m.ch)}</span>`;
}

export function renderConstructorMini(teamOrChassis, colorOverride = '') {
  const m = getConstructorMeta(teamOrChassis);
  const bg = colorOverride || m.bg;
  const primary = m.logo || m.fallbackLogo || '';
  const fallback = m.fallbackLogo && m.fallbackLogo !== primary ? m.fallbackLogo : '';
  if (primary) {
    return `
      <span class="w-6 h-6 inline-flex items-center justify-center shrink-0">
        <img src="${escapeHtml(primary)}" alt="${escapeHtml(m.abbr)}" class="w-5 h-5 object-contain drop-shadow-sm"
          ${fallback ? `data-fb="${escapeHtml(fallback)}"` : ''}
          onerror="if(this.dataset.fb){const u=this.dataset.fb;delete this.dataset.fb;this.src=u;}else{this.parentElement.outerHTML='<span class=\\'w-6 h-6 rounded inline-flex items-center justify-center text-[8px] font-black text-white shrink-0\\' style=\\'background:${bg}\\'>${escapeHtml(m.abbr)}</span>';}" />
      </span>
    `;
  }
  return `<span class="w-6 h-6 rounded inline-flex items-center justify-center text-[8px] font-black text-white shrink-0" style="background:${bg}">${escapeHtml(m.abbr)}</span>`;
}

export function renderDriverPortrait(name, code = '', color = '#475569', size = 'w-8 h-8') {
  const f1Meta = findOpenF1DriverMeta(name, code);
  const pKey = f1Meta ? Object.keys(f1Meta).find((k) => k.endsWith('_url') && k.startsWith('h')) : '';
  const photo = (pKey && f1Meta[pKey]) || '';
  const init = String(name || code || '?').split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase();
  if (photo) {
    return `<img src="${escapeHtml(photo)}" alt="" class="${size} rounded-full object-cover bg-slate-800 border border-white/20 shrink-0" onerror="this.style.display='none'" />`;
  }
  return `<span class="${size} rounded-full inline-flex items-center justify-center text-[10px] font-black text-white shrink-0 border border-white/20" style="background:${color}">${escapeHtml(init)}</span>`;
}

export function renderF1StartingGrid(gridRows = [], season = '2026', maxRound = null) {
  if (!gridRows || gridRows.length === 0) {
    return `<p class="text-xs text-slate-400 p-4">Grille de départ non disponible pour cette manche.</p>`;
  }
  return `
    <div class="rounded-3xl bg-[#111319] border border-slate-800 p-4 space-y-3 text-white">
      <div class="flex items-center justify-between border-b border-slate-800 pb-2.5">
        <div class="flex items-center gap-2">
          ${renderUnifiedMotorsportLogo('f1', 'h-4 w-auto')}
          <span class="text-xs font-black uppercase tracking-wider text-slate-200">Grille de départ</span>
        </div>
        <span class="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-[#E10600] text-white">TOP ${gridRows.length}</span>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 items-start">
        ${(() => {
          const renderGridCard = (r, idx) => {
            const fullName = r.Driver ? `${r.Driver.givenName} ${r.Driver.familyName}` : (r.name || '');
            const lastName = r.Driver?.familyName || fullName.split(' ').slice(-1)[0] || '';
            const code = r.Driver?.code || r.code || lastName.slice(0, 3).toUpperCase();
            const team = r.Constructor?.name || r.team || '';
            const meta = getConstructorMeta(team);
            const pos = r.grid || (idx + 1);
            return `
              <div onclick="openAthleteModal('${escapeJsStr(fullName)}', '${escapeJsStr(team)}', { series: 'f1', season: '${escapeJsStr(season)}', maxRound: ${maxRound ? Number(maxRound) : 'null'} })"
                   class="cursor-pointer h-11 flex items-center gap-2 rounded-xl overflow-hidden bg-slate-900/90 border border-slate-800 hover:border-white/40 transition">
                <span class="w-8 h-full bg-slate-300 text-slate-950 font-black text-sm flex items-center justify-center shrink-0">${pos}</span>
                <div class="flex-1 h-full min-w-0 flex items-center justify-between gap-2 px-2 py-1" style="border-left:4px solid ${meta.bg}; background: linear-gradient(90deg, ${meta.bg}33 0%, rgba(15,23,42,0.95) 80%)">
                  <div class="flex items-center gap-2 min-w-0">
                    ${renderConstructorMini(team, meta.bg)}
                    <div class="min-w-0">
                      <p class="font-black italic uppercase text-xs tracking-tight truncate leading-tight">${escapeHtml(lastName)}</p>
                      <p class="text-[9px] text-slate-400 truncate leading-tight">${escapeHtml(team)}</p>
                    </div>
                  </div>
                  ${renderDriverPortrait(fullName, code, meta.bg, 'w-8 h-8')}
                </div>
              </div>
            `;
          };
          const leftCol = gridRows.filter((_, i) => i % 2 === 0).map((r, k) => renderGridCard(r, k * 2)).join('');
          const rightCol = gridRows.filter((_, i) => i % 2 === 1).map((r, k) => renderGridCard(r, k * 2 + 1)).join('');
          return `
            <div class="space-y-2">${leftCol}</div>
            <div class="space-y-2 sm:mt-4">${rightCol}</div>
          `;
        })()}
      </div>
    </div>
  `;
}

export function renderF1BroadcastLive(f1, yr) {
  const sess = f1?.session;
  const timing = f1?.timing || [];
  const p1 = timing[0];
  const p2 = timing[1];
  const bestDriver = timing[0];

  return `
    <div class="space-y-4">
      <!-- En-tête F1 + Statuts de piste -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-3">
        <div class="lg:col-span-2 p-4 rounded-3xl bg-[#151821] border border-slate-800 text-white flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            ${renderUnifiedMotorsportLogo('f1', 'h-5 w-auto')}
            <div>
              <div class="flex items-center gap-2">
                <span class="px-2 py-0.5 rounded bg-[#E10600] text-[10px] font-black uppercase">${escapeHtml(translateLabelFr(sess?.session_name || 'Course'))}</span>
                ${countryToFlagHtml(sess?.country_code || sess?.country_name || '', 'w-5 h-3.5')}
              </div>
              <h3 class="font-black text-base mt-0.5">${escapeHtml(sess?.meeting_name || sess?.circuit_short_name || 'Grand Prix F1')}</h3>
            </div>
          </div>
          ${f1?.weather ? `
            <div class="flex items-center gap-3 text-xs font-bold text-slate-300 bg-slate-900/80 px-3 py-2 rounded-2xl border border-slate-800">
              <span>Piste ${f1.weather.track_temperature ?? '-'}°C</span>
              <span class="text-slate-600">•</span>
              <span>Air ${f1.weather.air_temperature ?? '-'}°C</span>
            </div>
          ` : ''}
        </div>

        <!-- Carte Statut Piste + Meilleur Tour -->
        <div class="grid grid-cols-2 gap-2.5">
          <div class="p-3.5 rounded-3xl bg-emerald-600 text-white flex flex-col justify-between shadow-lg">
            <div class="flex items-center justify-between">
              ${renderUnifiedMotorsportLogo('f1', 'h-4 w-auto')}
              <span class="w-2.5 h-2.5 rounded-full bg-white animate-pulse"></span>
            </div>
            <div>
              <p class="text-[9px] font-black uppercase opacity-80">Statut Piste</p>
              <p class="font-black text-xs uppercase leading-tight">Drapeau Vert</p>
            </div>
          </div>
          <div class="p-3.5 rounded-3xl bg-gradient-to-br from-purple-700 via-fuchsia-700 to-purple-900 text-white flex flex-col justify-between shadow-lg">
            <div class="flex items-center justify-between">
              <span class="text-[9px] font-black uppercase tracking-wider bg-black/30 px-1.5 py-0.5 rounded">Meilleur Tour</span>
              <span class="material-symbols-outlined text-[15px]">timer</span>
            </div>
            <div>
              <p class="font-black italic text-sm truncate">${escapeHtml(bestDriver ? bestDriver.code : 'VER')}</p>
              <p class="text-[10px] font-bold opacity-85 truncate">${escapeHtml(bestDriver ? bestDriver.team : 'Chrono officiel')}</p>
            </div>
          </div>
        </div>
      </div>

      ${p1 && p2 ? `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div class="p-4 rounded-3xl bg-[#151821] border border-slate-800 text-white flex items-center justify-between gap-3">
            <div>
              <p class="text-[10px] font-black uppercase text-amber-400">Duel pour la 1re place</p>
              <div class="flex items-center gap-2 mt-1.5">
                <span class="font-black italic text-sm">${escapeHtml(p1.code)}</span>
                <span class="text-xs text-slate-500">vs</span>
                <span class="font-black italic text-sm">${escapeHtml(p2.code)}</span>
              </div>
            </div>
            <span class="px-3 py-1 rounded-xl bg-slate-900 border border-slate-700 font-black text-xs tabular-nums text-emerald-400">EN DIRECT</span>
          </div>
          <div class="p-4 rounded-3xl bg-[#151821] border border-slate-800 text-white flex items-center justify-between gap-3">
            <div class="flex items-center gap-3 min-w-0">
              ${renderDriverPortrait(p1.name, p1.code, p1.color, 'w-10 h-10')}
              <div class="min-w-0">
                <p class="text-[10px] font-black uppercase text-slate-400">Leader de la séance</p>
                <p class="font-black text-sm truncate">${escapeHtml(p1.name)}</p>
              </div>
            </div>
            ${renderTyreCircle(p1.compound)}
          </div>
        </div>
      ` : ''}

      <!-- Timing Tower F1 -->
      <div class="rounded-3xl bg-[#111319] border border-slate-800 overflow-hidden text-white">
        <div class="px-4 py-3 bg-[#191D28] border-b border-slate-800 flex items-center justify-between">
          <div class="flex items-center gap-2.5">
            ${renderUnifiedMotorsportLogo('f1', 'h-4 w-auto')}
            <span class="font-black text-xs uppercase tracking-wider">Classement — ${escapeHtml(translateLabelFr(sess?.session_name || 'Session'))}</span>
          </div>
          <span class="text-[10px] font-black text-slate-400">OPENF1 • ${yr}</span>
        </div>
        ${timing.length === 0 ? `<p class="p-6 text-xs text-slate-400 text-center">Aucune donnée de télémétrie disponible pour le moment.</p>` : `
          <div class="divide-y divide-slate-800/80">
            ${timing.map((t) => `
              <div onclick="openAthleteModal('${escapeJsStr(t.name)}', '${escapeJsStr(t.team)}', { series: 'f1', season: '${escapeJsStr(yr)}' })"
                   class="m3-touch cursor-pointer px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2 text-xs hover:bg-white/5 transition">
                <div class="flex items-center gap-2.5 min-w-0">
                  <span class="w-5 font-black text-right tabular-nums text-slate-300 shrink-0">${t.pos}</span>
                  <span class="w-1 h-6 rounded-full shrink-0" style="background:${t.color || '#E10600'}"></span>
                  ${renderConstructorMini(t.team, t.color)}
                  <span class="font-black italic tracking-tight w-10 shrink-0">${escapeHtml(t.code)}</span>
                  ${renderDriverPortrait(t.name, t.code, t.color, 'w-7 h-7')}
                  <div class="min-w-0">
                    <p class="font-bold truncate text-slate-100">${escapeHtml(t.name)}</p>
                    <p class="text-[10px] text-slate-400 truncate">${escapeHtml(t.team)}</p>
                  </div>
                </div>
                <div class="flex items-center gap-2.5 shrink-0">
                  ${renderTyreCircle(t.compound)}
                </div>
              </div>
            `).join('')}
          </div>
        `}
      </div>
    </div>
  `;
}

export function renderWecTimingTower(entries, activeClass = 'hypercar', showDuel = true, maxRound = null, tableKey = null) {
  const cls = String(activeClass || 'hypercar').toLowerCase();
  const isLmgt3 = cls === 'lmgt3';
  const catLabel = isLmgt3 ? 'LMGT3' : 'HYPERCAR';
  const catHex = isLmgt3 ? '#009B3A' : '#E30613';
  const bannerPng = isLmgt3 ? WEC_PACK_ASSETS.classLmgt3 : WEC_PACK_ASSETS.classHypercar;
  const top1 = entries[0];
  const top2 = entries[1];
  const fmtCar = (c) => String(c || '').replace(/^#+/, '');

  return `
    <div class="space-y-4">
      <div class="rounded-3xl bg-[#0C1438] border border-[#1B2B65] overflow-hidden text-white shadow-2xl">
        <!-- En-tête WEC_ref -->
        <div class="px-4 py-3 bg-[#070D26] flex flex-wrap items-center justify-between gap-2 border-b border-[#1B2B65]">
          <div class="flex items-center gap-3">
            ${renderUnifiedMotorsportLogo('wec', 'h-5 w-auto')}
            <span class="font-black italic text-xs uppercase tracking-wider text-blue-100">${showDuel ? 'FIA WEC • EN COURS' : "CLASSEMENT D'ARRIVÉE"}${maxRound ? ` • M${maxRound}` : ''}</span>
          </div>
          <div class="flex items-center gap-1.5">
            <button onclick="${tableKey ? `setTableClass('${tableKey}', 'Hypercar')` : `setWecClass('hypercar')`}" class="px-2.5 py-1 rounded-full text-[10px] font-black uppercase transition ${!isLmgt3 ? 'bg-[#E30613] text-white shadow' : 'bg-[#0C1438] text-blue-200/70 border border-[#1B2B65]'}">HYPERCAR</button>
            <button onclick="${tableKey ? `setTableClass('${tableKey}', 'LMGT3')` : `setWecClass('lmgt3')`}" class="px-2.5 py-1 rounded-full text-[10px] font-black uppercase transition ${isLmgt3 ? 'bg-[#009B3A] text-white shadow' : 'bg-[#0C1438] text-blue-200/70 border border-[#1B2B65]'}">LMGT3</button>
          </div>
        </div>

        <!-- Bandeau catégorie officiel WEC (fond entier avec bandeau fourni + repli couleur officielle) -->
        <div class="px-4 py-2 flex items-center justify-between text-[11px] font-black italic uppercase tracking-wider text-white"
             style="background-color:${catHex}; background-image: linear-gradient(90deg, rgba(7,13,38,0.18) 0%, rgba(7,13,38,0.45) 100%), url('${bannerPng}'); background-size: cover; background-position: center;">
          <span class="drop-shadow">${catLabel}</span>
          <span class="drop-shadow">POS • # • ÉCURIE • ${isLmgt3 ? 'PTS' : 'ÉNERGIE • PTS'}</span>
        </div>

        <!-- Battle for 1st (style WEC_ref jaune / rouge) -->
        ${showDuel && top1 && top2 ? `
          <div class="grid grid-cols-2 border-b border-[#1B2B65]">
            <div class="px-3 py-2 bg-[#FFD100] text-slate-950 flex items-center justify-between text-xs font-black italic">
              <span class="truncate">1ER • #${escapeHtml(fmtCar(top1.car))} ${escapeHtml(top1.team)}</span>
              <span class="tabular-nums shrink-0 ml-2">${top1.pts} pts</span>
            </div>
            <div class="px-3 py-2 bg-[#E30613] text-white flex items-center justify-between text-xs font-black italic">
              <span class="truncate">2E • #${escapeHtml(fmtCar(top2.car))} ${escapeHtml(top2.team)}</span>
              <span class="tabular-nums shrink-0 ml-2">-${Math.max(0, top1.pts - top2.pts)} pts</span>
            </div>
          </div>
        ` : ''}

        <!-- Lignes classement WEC_ref / ALMS V4 -->
        <div class="divide-y divide-[#1B2B65]/80">
          ${entries.map((d, idx) => {
            const energyPct = Math.max(18, 96 - idx * 4);
            return `
              <div onclick='openCrewFromCard(${JSON.stringify({ ...d, seriesId: 'wec', seriesName: `FIA WEC ${catLabel}` }).replace(/'/g, "&#39;")})'
                   class="m3-touch cursor-pointer px-3 sm:px-4 py-2 flex items-center justify-between gap-2 text-xs hover:bg-white/10 transition">
                <div class="flex items-center gap-2.5 min-w-0">
                  <span class="w-5 font-black italic text-blue-200 tabular-nums shrink-0">${d.pos}</span>
                  ${renderConstructorMini(`${d.team} ${d.chassis || ''}`, d.color)}
                  <span class="font-black italic text-white w-9 shrink-0">#${escapeHtml(fmtCar(d.car))}</span>
                  <span class="w-0.5 h-6 shrink-0" style="background:${d.color || catHex}"></span>
                  <div class="min-w-0">
                    <p class="font-black uppercase truncate text-white">${escapeHtml(d.team)}</p>
                    <p class="text-[10px] text-blue-200/80 truncate">${escapeHtml(d.crew)}</p>
                  </div>
                </div>
                <div class="flex items-center gap-2.5 shrink-0">
                  ${!isLmgt3 ? `
                    <div class="hidden sm:flex items-center gap-1.5" title="Énergie Virtuelle">
                      <div class="w-10 h-1.5 rounded-full bg-[#070D26] overflow-hidden border border-cyan-400/30">
                        <div class="h-full bg-[#00D8FF]" style="width:${energyPct}%"></div>
                      </div>
                      <span class="text-[10px] font-mono font-bold text-[#00D8FF] tabular-nums">${energyPct}%</span>
                    </div>
                  ` : ''}
                  ${d.gap && d.pos > 1 ? `<span class="text-[11px] font-mono text-blue-200/80 hidden md:inline">${escapeHtml(d.gap)}</span>` : ''}
                  <span class="font-black tabular-nums px-2.5 py-0.5 rounded bg-[#070D26] border border-[#1B2B65] text-white">${d.roundPts !== undefined ? `+${d.roundPts}` : d.pts} pts</span>
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <!-- Pied de carte WEC_ref -->
        <div class="px-4 py-2 bg-[#070D26] border-t border-[#1B2B65] flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-blue-300/80">
          <span>#FIAWEC • ${catLabel}</span>
          <span class="inline-flex items-center gap-1.5 text-cyan-300">
            <span class="w-2 h-2 rounded-full bg-[#00D8FF]"></span>${isLmgt3 ? 'LMGT3 OFFICIAL' : 'ÉNERGIE VIRTUELLE'}
          </span>
        </div>
      </div>

      ${showDuel && entries.length > 0 ? `
        <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
          ${entries.slice(0, 3).map((d) => `
            <div onclick='openCrewFromCard(${JSON.stringify({ ...d, seriesId: 'wec', seriesName: `FIA WEC ${catLabel}` }).replace(/'/g, "&#39;")})'
                 class="cursor-pointer rounded-2xl overflow-hidden border border-[#1B2B65] shadow-md">
              <div class="p-3 text-white flex items-center justify-between gap-2" style="background: linear-gradient(135deg, ${d.color || '#0C1438'} 0%, #070D26 95%)">
                <div class="min-w-0">
                  <div class="flex items-center gap-1.5">
                    <span class="px-1.5 py-0.5 rounded text-[9px] font-black uppercase text-white" style="background:${catHex}">${catLabel}</span>
                    <span class="font-black italic text-base">#${escapeHtml(fmtCar(d.car))}</span>
                  </div>
                  <p class="font-black text-xs uppercase truncate mt-1">${escapeHtml(d.team)}</p>
                  <p class="text-[10px] text-white/80 truncate">${escapeHtml(d.crew)}</p>
                </div>
                ${renderConstructorMini(`${d.team} ${d.chassis || ''}`, d.color)}
              </div>
              <div class="px-3 py-1.5 bg-[#070D26] text-[10px] font-mono font-bold text-blue-200 flex items-center justify-between">
                <span>S1 <span class="text-emerald-400">●</span></span>
                <span>S2 <span class="text-purple-400">●</span></span>
                <span>S3 <span class="text-amber-400">●</span></span>
                <span class="text-white font-black">${d.pts} PTS</span>
              </div>
            </div>
          `).join('')}
        </div>
      ` : ''}
    </div>
  `;
}

export function renderFormulaEStandings(standings = [], maxRound = null) {
  return `
    <div class="rounded-3xl bg-[#080B1A] border border-[#0050FF] overflow-hidden text-white shadow-2xl">
      <div class="px-4 py-3 bg-[#001489] flex items-center justify-between border-b border-[#00A3FF]/40">
        <div class="flex items-center gap-3">
          ${renderUnifiedMotorsportLogo('formulae', 'h-5 w-auto')}
          <span class="font-black italic text-xs uppercase tracking-wider">ABB FIA FORMULA E</span>
        </div>
        <span class="px-2.5 py-0.5 rounded bg-[#00F0FF] text-slate-950 text-[10px] font-black uppercase">${maxRound ? `MANCHE ${maxRound}` : 'GEN4 • 600 KW'}</span>
      </div>
      <div class="px-4 py-1.5 bg-[#0050FF] text-white font-black text-[10px] uppercase tracking-wider flex items-center justify-between">
        <span>${maxRound ? "CLASSEMENT D'ARRIVÉE & BATTERIE" : 'CLASSEMENT PILOTES'}</span>
        <span>POS • PILOTE • BATTERIE • PTS</span>
      </div>
      <div class="divide-y divide-[#0050FF]/30">
        ${standings.map((d, idx) => {
          const battPct = Math.max(2, 28 - idx * 2 + (idx % 3));
          const inAttack = idx === 1 || idx === 3;
          return `
            <div onclick="openAthleteModal('${escapeJsStr(d.driver)}', '${escapeJsStr(d.team)}', { series: 'formulae', maxRound: ${maxRound ? Number(maxRound) : 'null'} })"
                 class="m3-touch cursor-pointer px-3 sm:px-4 py-2 flex items-center justify-between gap-2 text-xs hover:bg-white/10 transition">
              <div class="flex items-center gap-2.5 min-w-0">
                <span class="w-6 h-6 bg-[#001489] border border-[#00A3FF]/50 font-black italic text-center leading-6 tabular-nums shrink-0 -skew-x-6"><span class="inline-block skew-x-6">${d.pos}</span></span>
                ${renderConstructorMini(d.team, d.color)}
                ${d.car ? `<span class="font-black italic text-[#00F0FF] w-7 shrink-0">${escapeHtml(d.car)}</span>` : ''}
                <div class="min-w-0">
                  <div class="flex items-center gap-1.5">
                    <p class="font-black uppercase tracking-wide truncate">${escapeHtml(d.driver)}</p>
                    ${inAttack ? `<span class="px-1.5 py-0.2 rounded bg-[#FF007A] text-white font-black text-[9px] italic">&gt;&gt; ATTACK</span>` : ''}
                  </div>
                  <p class="text-[10px] text-cyan-200/80 truncate">${escapeHtml(d.team)}</p>
                </div>
              </div>
              <div class="flex items-center gap-2.5 shrink-0">
                <div class="hidden sm:flex items-center gap-1.5" title="Batterie restante">
                  <div class="w-10 h-1.5 bg-[#040610] border border-[#00F0FF]/40 overflow-hidden">
                    <div class="h-full bg-[#00F0FF]" style="width:${Math.min(100, battPct * 3)}%"></div>
                  </div>
                  <span class="text-[10px] font-mono font-bold text-[#00F0FF] tabular-nums">${battPct}%</span>
                </div>
                ${d.gap && d.pos > 1 ? `<span class="text-[11px] font-mono text-slate-300 hidden md:inline">${escapeHtml(d.gap)}</span>` : ''}
                <span class="px-2.5 py-0.5 bg-white text-[#001489] font-black tabular-nums">${d.roundPts !== undefined ? `+${d.roundPts}` : d.pts} pts</span>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

export function renderAlmsTimingTower(standings = [], maxRound = null, activeClass = 'Hypercar', tableKey = null) {
  const almsCats = [
    { id: 'Hypercar', label: 'Hypercar', bg: '#E30613' },
    { id: 'LMP2', label: 'LMP2', bg: '#00A3E0' },
    { id: 'LMP3', label: 'LMP3', bg: '#6A0DAD' },
    { id: 'GT', label: 'GT', bg: '#009B3A' },
  ];
  const curCls = activeClass && activeClass !== 'ALL' ? activeClass : 'Hypercar';
  const scoped = curCls === 'ALL'
    ? standings
    : standings.filter((r) => {
        const rc = String(r.cls || '').toLowerCase();
        if (curCls === 'GT') return rc === 'gt' || rc.includes('gt3');
        return rc === curCls.toLowerCase() || rc.includes(curCls.toLowerCase());
      });
  const hasExplicitCls = scoped.some((r) => r.cls);
  const blocks = hasExplicitCls ? [
    { label: 'HYPERCAR', hex: '#E30613', rows: scoped.filter((r) => String(r.cls || '').toLowerCase().includes('hyper')) },
    { label: 'LMP2', hex: '#00A3E0', rows: scoped.filter((r) => String(r.cls || '').toLowerCase().includes('lmp2')) },
    { label: 'LMP3', hex: '#6A0DAD', rows: scoped.filter((r) => String(r.cls || '').toLowerCase().includes('lmp3')) },
    { label: 'GT3 / LMGT3', hex: '#009B3A', rows: scoped.filter((r) => { const c = String(r.cls || '').toLowerCase(); return c === 'gt' || c.includes('gt3'); }) },
  ].filter((b) => b.rows.length > 0) : [
    { label: curCls === 'ALL' ? 'CLASSEMENT' : curCls.toUpperCase(), hex: '#E30613', rows: scoped },
  ];
  return `
    <div class="rounded-3xl bg-[#0C1438] border border-[#1B2B65] overflow-hidden text-white shadow-2xl">
      <div class="px-4 py-3 bg-[#070D26] flex flex-wrap items-center justify-between gap-2 border-b border-[#1B2B65]">
        <div class="flex items-center gap-3">
          ${renderUnifiedMotorsportLogo('alms', 'h-5 w-auto')}
          <span class="font-black italic text-sm uppercase tracking-wider">ALMS${maxRound ? ` • M${maxRound}` : ''}</span>
        </div>
        <div class="flex flex-wrap items-center gap-1.5">
          ${almsCats.map((c) => `
            <button onclick="${tableKey ? `setTableClass('${tableKey}', '${c.id}')` : `setAlmsClass('${c.id}')`}" class="px-2.5 py-1 rounded-full text-[10px] font-black uppercase transition ${
              curCls === c.id ? 'text-white shadow' : 'bg-[#0C1438] text-blue-200/70 border border-[#1B2B65]'
            }" style="${curCls === c.id ? `background:${c.bg}` : ''}">${c.label}</button>
          `).join('')}
        </div>
      </div>
      ${blocks.map((b) => `
        <div>
          <div class="px-4 py-1 text-[10px] font-black italic uppercase tracking-wider flex justify-between text-white" style="background:${b.hex}">
            <span>${b.label}</span>
            <span>PTS</span>
          </div>
          <div class="divide-y divide-[#1B2B65]/80">
            ${b.rows.map((d) => `
              <div onclick='openCrewFromCard(${JSON.stringify({ ...d, seriesId: 'alms', seriesName: 'Asian Le Mans Series' }).replace(/'/g, "&#39;")})'
                   class="m3-touch cursor-pointer px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2 text-xs hover:bg-white/10">
                <div class="flex items-center gap-2.5 min-w-0">
                  <span class="w-4 font-black italic text-blue-200 tabular-nums shrink-0">${d.pos}</span>
                  ${renderConstructorMini(`${d.team} ${d.chassis || ''}`, d.color)}
                  <span class="font-black italic w-8 shrink-0">${escapeHtml(d.car)}</span>
                  <span class="w-0.5 h-5 shrink-0" style="background:${b.hex}"></span>
                  <div class="min-w-0">
                    <p class="font-black uppercase truncate">${escapeHtml(d.team)}</p>
                    <p class="text-[10px] text-blue-200/80 truncate">${escapeHtml(d.crew)}</p>
                  </div>
                </div>
                <span class="font-black tabular-nums px-2 py-0.5 rounded bg-[#070D26] border border-[#1B2B65] text-cyan-300 shrink-0">${d.roundPts !== undefined ? `+${d.roundPts}` : d.pts} pts</span>
              </div>
            `).join('')}
          </div>
        </div>
      `).join('')}
      <div class="px-4 py-2 bg-[#070D26] border-t border-[#1B2B65] flex items-center justify-between text-[10px] font-black uppercase text-blue-300/80">
        <span>#ALMS • CHARTE ACO</span>
        <span>LIVE &amp; CLASSEMENT</span>
      </div>
    </div>
  `;
}

export function renderElmsTimingTower(standings = [], activeClass = 'LMP2', maxRound = null, tableKey = null) {
  const classes = [
    { id: 'LMP2', label: 'LMP2', bg: '#0055A5' },
    { id: 'LMP2 PRO/AM', label: 'LMP2 PRO/AM', bg: '#00A3E0' },
    { id: 'LMP3', label: 'LMP3', bg: '#6A0DAD' },
    { id: 'LMGT3', label: 'LMGT3', bg: '#009B3A' },
  ];
  const active = classes.find((c) => c.id === activeClass) || classes[0];
  const hasCls = standings.some((r) => r.cls);
  const visibleStandings = hasCls
    ? standings.filter((r) => {
        const rc = String(r.cls || '').trim().toLowerCase();
        const tc = active.id.toLowerCase();
        if (tc === 'lmp2') return rc === 'lmp2' || (rc.includes('lmp2') && !rc.includes('pro') && !rc.includes('am'));
        if (tc.includes('pro')) return rc.includes('lmp2') && (rc.includes('pro') || rc.includes('am'));
        if (tc === 'lmp3') return rc.includes('lmp3');
        if (tc === 'lmgt3') return rc.includes('gt3') || rc === 'gt' || rc.includes('lmgt');
        return true;
      })
    : standings;
  const ord = (n) => (n === 1 ? '1st' : n === 2 ? '2nd' : n === 3 ? '3rd' : `${n}th`);

  return `
    <div class="rounded-3xl bg-[#0C1438] border border-[#1B2B65] overflow-hidden text-white shadow-2xl">
      <div class="px-4 py-3 bg-[#070D26] text-white flex flex-wrap items-center justify-between gap-2 border-b border-[#1B2B65]">
        <div class="flex items-center gap-2.5">
          ${renderUnifiedMotorsportLogo('elms', 'h-5 w-auto')}
          <span class="font-black italic text-xs uppercase">ELMS${maxRound ? ` • MANCHE ${maxRound}` : ''}</span>
        </div>
        <div class="flex flex-wrap items-center gap-1.5">
          ${classes.map((c) => `
            <button onclick="${tableKey ? `setTableClass('${tableKey}', '${c.id}')` : `setElmsClass('${c.id}')`}" class="px-2.5 py-1 text-[10px] font-black italic uppercase -skew-x-12 transition ${
              active.id === c.id ? 'text-white shadow' : 'bg-[#0C1438] text-blue-200/70 border border-[#1B2B65]'
            }" style="${active.id === c.id ? `background:${c.bg}` : ''}">
              <span class="inline-block skew-x-12">${c.label}</span>
            </button>
          `).join('')}
        </div>
      </div>
      <div class="px-4 py-1.5 text-white font-black italic text-[11px] uppercase flex items-center justify-between" style="background:${active.bg}">
        <span>${active.label} — Classement Équipes</span>
        <span>POS • # • ÉCURIE • PTS</span>
      </div>
      <div class="divide-y divide-[#1B2B65]/80">
        ${visibleStandings.map((d) => `
          <div onclick='openCrewFromCard(${JSON.stringify({ ...d, seriesId: 'elms', seriesName: `ELMS ${active.label}` }).replace(/'/g, "&#39;")})'
               class="m3-touch cursor-pointer px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2 text-xs hover:bg-white/10">
            <div class="flex items-center gap-2.5 min-w-0">
              <span class="px-2 py-0.5 bg-black text-white font-black italic text-[11px] -skew-x-12 shrink-0">
                <span class="inline-block skew-x-12">${ord(d.pos)}</span>
              </span>
              <span class="px-2 py-0.5 text-white font-black italic text-[11px] -skew-x-12 shrink-0" style="background:${active.bg}">
                <span class="inline-block skew-x-12">${escapeHtml(d.car)}</span>
              </span>
              ${renderConstructorMini(`${d.team} ${d.chassis || ''}`, d.color)}
              <div class="min-w-0">
                <p class="font-black italic uppercase truncate text-white">${escapeHtml(d.team)}</p>
                <p class="text-[10px] text-blue-200/80 truncate">${escapeHtml(d.crew)}</p>
              </div>
            </div>
            <span class="font-black tabular-nums px-2 py-0.5 rounded bg-[#070D26] border border-[#1B2B65] text-white shrink-0">${d.roundPts !== undefined ? `+${d.roundPts}` : d.pts} pts</span>
          </div>
        `).join('')}
      </div>
      <div class="px-4 py-2 bg-[#070D26] border-t border-[#1B2B65] flex items-center justify-between text-[10px] font-black uppercase text-blue-300/80">
        <span>#ELMS • ${active.label}</span>
        <span>EUROPEAN LE MANS</span>
      </div>
    </div>
  `;
}

export function renderGtwcTimingTower(standings = [], activeClass = 'Pro', tableKey = null) {
  const plateStyle = (cls) => {
    const c = String(cls || '').toUpperCase();
    if (c === 'PRO') return 'bg-white text-slate-950 border border-slate-300';
    if (c === 'GOLD') return 'bg-amber-400 text-slate-950';
    if (c === 'SILVER') return 'bg-slate-300 text-slate-950';
    return 'bg-amber-800 text-white';
  };
  const gtwcCats = [
    { id: 'Pro', cls: 'bg-white text-slate-950' },
    { id: 'Gold', cls: 'bg-amber-400 text-slate-950' },
    { id: 'Silver', cls: 'bg-slate-300 text-slate-950' },
    { id: 'Bronze', cls: 'bg-amber-800 text-white' },
  ];
  const curCls = activeClass || 'Pro';
  return `
    <div class="rounded-3xl bg-zinc-900 border border-zinc-700 overflow-hidden text-white shadow-xl">
      <div class="grid grid-cols-3">
        <div class="col-span-2 bg-[#E30613] px-4 py-2.5 flex items-center gap-2.5">
          <span class="inline-flex items-center px-2 py-1 rounded-lg bg-black shrink-0">${renderUnifiedMotorsportLogo('gtwc', 'h-5 w-auto')}</span>
          <span class="font-black uppercase text-xs tracking-wider">GT World Challenge</span>
        </div>
        <div class="bg-white text-slate-950 px-4 py-2.5 flex items-center justify-center font-black uppercase text-xs">
          SRO • ${escapeHtml(curCls)}
        </div>
      </div>
      <div class="bg-black px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-[10px] font-black uppercase text-zinc-300 border-y border-zinc-800">
        <div class="flex flex-wrap items-center gap-1.5">
          ${gtwcCats.map((c) => `
            <button onclick="${tableKey ? `setTableClass('${tableKey}', '${c.id}')` : `setGtwcClass('${c.id}')`}" class="px-2.5 py-0.5 rounded text-[10px] font-black uppercase transition ${
              curCls === c.id ? `${c.cls} shadow` : 'bg-zinc-900 text-zinc-400 border border-zinc-700 hover:text-white'
            }">${c.id}</button>
          `).join('')}
        </div>
        <span class="hidden sm:inline">POS • CONSTRUCTEUR • ÉQUIPAGE • # • PTS</span>
      </div>
      <div class="divide-y divide-zinc-800">
        ${standings.map((d) => `
          <div onclick='openCrewFromCard(${JSON.stringify({ ...d, seriesId: 'gtwc', seriesName: `GTWC ${d.cls}` }).replace(/'/g, "&#39;")})'
               class="m3-touch cursor-pointer flex items-center justify-between text-xs hover:bg-white/5">
            <div class="flex items-center min-w-0 flex-1">
              <span class="w-9 py-3 bg-[#E30613] text-white font-black text-center shrink-0">${d.pos}</span>
              <span class="w-10 py-2 bg-white flex items-center justify-center shrink-0">${renderConstructorMini(`${d.team} ${d.chassis || ''}`, d.color)}</span>
              <div class="px-3 py-1.5 min-w-0 flex-1">
                <p class="font-black uppercase truncate">${escapeHtml(d.team)}</p>
                <p class="text-[10px] text-zinc-400 truncate">${escapeHtml(d.crew)}</p>
              </div>
            </div>
            <div class="flex items-center gap-2 pr-3 shrink-0">
              <span class="px-2 py-0.5 rounded font-black text-[11px] ${plateStyle(d.cls)}">${escapeHtml(d.car)}</span>
              <span class="font-black tabular-nums w-12 text-right">${d.pts}</span>
            </div>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

export function renderImsaTimingTower(entries = [], activeClass = 'ALL') {
  const label = activeClass === 'ALL' ? 'TOUTES CLASSES' : activeClass.toUpperCase();
  return `
    <div class="rounded-3xl bg-[#14161D] border border-slate-800 overflow-hidden text-white shadow-xl">
      <div class="px-4 py-3 bg-[#1D202B] flex items-center justify-between border-b border-slate-800">
        <div class="flex items-center gap-3">
          ${renderUnifiedMotorsportLogo('imsa', 'h-5 w-auto')}
          <span class="font-black text-xs uppercase tracking-wider">IMSA WeatherTech</span>
        </div>
        <span class="px-2.5 py-0.5 rounded bg-[#E31B23] text-white font-black text-[10px] uppercase">${escapeHtml(label)}</span>
      </div>
      <div class="bg-[#E31B23] px-4 py-1.5 flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-white">
        <span>CLASSEMENT • ${escapeHtml(label)}</span>
        <span>POS • # • ÉQUIPAGE • PTS</span>
      </div>
      <div class="divide-y divide-slate-800/80">
        ${(entries || []).map((d) => {
          const cUp = String(d.cls || '').toUpperCase();
          const clsBadge = cUp === 'GTP'
            ? 'bg-[#007AC2] text-white'
            : cUp === 'LMP2'
              ? 'bg-[#00A3E0] text-slate-950'
              : cUp === 'GTD PRO'
                ? 'bg-[#E31B23] text-white'
                : 'bg-[#22C55E] text-slate-950';
          return `
            <div onclick='openCrewFromCard(${JSON.stringify({ ...d, seriesId: 'imsa', seriesName: `IMSA ${d.cls || ''}` }).replace(/'/g, "&#39;")})'
                 class="m3-touch cursor-pointer px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2 text-xs hover:bg-white/5 transition">
              <div class="flex items-center gap-2.5 min-w-0">
                <span class="w-5 font-black text-right tabular-nums ${d.pos <= 3 ? 'text-amber-400' : 'text-slate-400'}">${d.pos}</span>
                <span class="w-1 h-6 rounded-full shrink-0" style="background:${d.color || '#E31B23'}"></span>
                ${renderConstructorMini(`${d.team || ''} ${d.chassis || ''}`, d.color)}
                ${d.cls ? `<span class="px-1.5 py-0.5 rounded text-[9px] font-black uppercase shrink-0 ${clsBadge}">${escapeHtml(d.cls)}</span>` : ''}
                <span class="font-black italic text-amber-300 w-8 shrink-0">${escapeHtml(d.car || '')}</span>
                <div class="min-w-0">
                  <p class="font-black uppercase truncate">${escapeHtml(d.team || '')}</p>
                  <p class="text-[10px] text-slate-400 truncate">${escapeHtml(d.crew || '')}</p>
                </div>
              </div>
              <span class="px-2.5 py-1 rounded bg-slate-900 border border-slate-700 font-black tabular-nums shrink-0">${d.pts} pts</span>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

export function renderMotoGpStandings(entries = [], season = '2026', maxRound = null) {
  const tyreBadge = (c) => {
    const ch = String(c || 'M')[0].toUpperCase();
    const bg = ch === 'S' ? '#EF4444' : ch === 'H' ? '#F1F5F9' : '#FACC15';
    const fg = ch === 'S' ? '#FFFFFF' : '#0F172A';
    return `<span class="w-4 h-4 rounded-full inline-flex items-center justify-center text-[9px] font-black border border-black/30" style="background:${bg};color:${fg}">${ch}</span>`;
  };
  return `
    <div class="rounded-3xl bg-[#0B0B0E] border border-zinc-800 overflow-hidden text-white shadow-2xl">
      <div class="px-4 py-3 bg-[#050507] border-b border-zinc-800 flex items-center justify-between">
        <div class="flex items-center gap-3">
          ${renderUnifiedMotorsportLogo('motogp', 'h-5 w-auto')}
          <span class="font-black italic text-xs uppercase tracking-wider">MotoGP World Championship</span>
        </div>
        <span class="px-2.5 py-0.5 rounded bg-[#E10600] text-white font-black text-[10px] uppercase">${maxRound ? `MANCHE ${maxRound}` : `SAISON ${escapeHtml(season)}`}</span>
      </div>
      <div class="bg-[#E10600] px-4 py-1.5 flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-white">
        <span>${maxRound ? "CLASSEMENT D'ARRIVÉE • PNEUS AV/AR" : 'CLASSEMENT PILOTES'}</span>
        <span>POS • # • PILOTE • PTS</span>
      </div>
      <div class="divide-y divide-zinc-800/80">
        ${(entries || []).map((d, idx) => {
          const name = d.driver || d.team || '';
          const meta = getConstructorMeta(d.team || '');
          const num = String(d.car || '').replace('#', '');
          const fTyre = idx % 3 === 0 ? 'M' : idx % 3 === 1 ? 'H' : 'M';
          const rTyre = idx % 2 === 0 ? 'S' : 'M';
          return `
            <div onclick="openAthleteModal('${escapeJsStr(name)}', '${escapeJsStr(d.team || '')}', { series: 'motogp', season: '${escapeJsStr(season)}', maxRound: ${maxRound ? Number(maxRound) : 'null'} })"
                 class="m3-touch cursor-pointer px-3 sm:px-4 py-2 flex items-center justify-between gap-2 text-xs hover:bg-white/5 transition">
              <div class="flex items-center gap-2.5 min-w-0">
                <span class="w-6 h-6 rounded bg-white text-zinc-950 font-black text-center leading-6 tabular-nums shrink-0">${d.pos}</span>
                <span class="w-1 h-6 rounded-full shrink-0" style="background:${d.color || meta.bg}"></span>
                ${renderConstructorMini(d.team || '', d.color || meta.bg)}
                ${num ? `<span class="w-8 text-center font-black italic text-sm tracking-tighter shrink-0" style="color:${d.color || '#FFFFFF'}">${escapeHtml(num)}</span>` : ''}
                <div class="min-w-0">
                  <p class="font-black uppercase truncate">${escapeHtml(name)}</p>
                  <p class="text-[10px] text-zinc-400 truncate">${escapeHtml(d.team || '')}</p>
                </div>
              </div>
              <div class="flex items-center gap-2.5 shrink-0">
                <div class="hidden sm:flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800" title="Pneus Avant / Arrière">
                  ${tyreBadge(fTyre)}${tyreBadge(rTyre)}
                </div>
                ${d.gap && d.pos > 1 ? `<span class="text-[11px] font-mono text-zinc-300 hidden md:inline">${escapeHtml(d.gap)}</span>` : ''}
                <span class="px-2.5 py-0.5 rounded bg-zinc-900 border border-zinc-700 font-black tabular-nums">${d.roundPts !== undefined ? `+${d.roundPts}` : d.pts} pts</span>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

export function renderNascarStandings(entries = [], season = '2026', maxRound = null) {
  const list = entries || [];
  const p1 = list[0];
  const p2 = list[1];
  const p1Num = String(p1?.car || '#5').replace('#', '');
  const p2Num = String(p2?.car || '#24').replace('#', '');
  const deltaPts = p1 && p2 ? Math.max(0, Number(p1.pts || 0) - Number(p2.pts || 0)) : 0;

  return `
    <div class="space-y-4">
      <!-- Ticker NASCAR -->
      <div class="rounded-2xl bg-[#0B0E14] border border-slate-800 overflow-hidden text-white shadow-lg">
        <div class="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 bg-[#141822] border-b border-slate-800">
          <div class="flex items-center gap-2.5">
            ${renderUnifiedMotorsportLogo('nascar', 'h-4 w-auto')}
          </div>
          <span class="text-[10px] sm:text-xs font-black uppercase tracking-wider text-white">
            NASCAR CUP SERIES • ${maxRound ? `MANCHE ${escapeHtml(maxRound)}` : `SAISON ${escapeHtml(season)}`}
          </span>
        </div>
        <div class="px-3 py-2 flex items-center gap-3 overflow-x-auto m3-hscroll text-[11px] bg-[#0B0E14]">
          ${list.slice(0, 5).map((d) => {
            const last = String(d.driver || d.team || '').split(' ').slice(-1)[0].toUpperCase();
            const num = String(d.car || '').replace('#', '');
            return `
              <div class="shrink-0 flex items-center gap-1.5 pr-3 border-r border-slate-800 last:border-0">
                <span class="px-1.5 py-0.5 rounded font-black italic text-[10px] -skew-x-12 text-white" style="background:${d.color || '#2563EB'}">
                  <span class="inline-block skew-x-12">#${escapeHtml(num)}</span>
                </span>
                <span class="font-black tracking-wide">${escapeHtml(last)}</span>
                <span class="font-mono text-[#FFD659] font-bold">${d.pos === 1 ? `${d.pts} pts` : (d.gap || `${d.pts} pts`)}</span>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- Timing Tower 2025 + Driver Box & Battle Box -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div class="lg:col-span-7 rounded-3xl bg-[#0B0E14] border border-slate-800 overflow-hidden text-white shadow-xl">
          <div class="flex items-center justify-between px-4 py-2.5 bg-[#151924] border-b border-slate-800">
            <div class="flex items-center gap-2">
              <span class="font-black text-xs uppercase tracking-wider">${maxRound ? "CLASSEMENT D'ARRIVÉE" : 'TIMING TOWER 2025'}</span>
            </div>
            <span class="px-2 py-0.5 rounded bg-[#FFD659] text-slate-950 font-black text-[10px]">${maxRound ? `MANCHE ${maxRound}` : 'CUP SERIES'}</span>
          </div>
          <div class="divide-y divide-slate-800/80">
            ${list.map((d) => {
              const name = d.driver || d.team || '';
              const last = String(name).split(' ').slice(-1)[0].toUpperCase();
              const num = String(d.car || '').replace('#', '');
              const meta = getConstructorMeta(`${d.chassis || ''} ${d.team || ''}`);
              return `
                <div onclick="openAthleteModal('${escapeJsStr(name)}', '${escapeJsStr(d.team || '')}', { series: 'nascar', season: '${escapeJsStr(season)}', maxRound: ${maxRound ? Number(maxRound) : 'null'} })"
                     class="m3-touch cursor-pointer px-3 sm:px-4 py-2 flex items-center justify-between gap-2 text-xs hover:bg-white/5 transition">
                  <div class="flex items-center gap-2.5 min-w-0">
                    <span class="w-5 font-black text-center tabular-nums ${d.pos <= 3 ? 'text-[#FFD659]' : 'text-slate-400'}">${d.pos}</span>
                    <span class="w-11 py-1 text-center font-black italic text-sm tracking-tighter -skew-x-12 shrink-0 border-2 border-white/30 shadow" style="background:${d.color || meta.bg}; color:${d.color === '#EAB308' ? '#0F172A' : '#FFFFFF'}">
                      <span class="inline-block skew-x-12">${escapeHtml(num)}</span>
                    </span>
                    ${renderConstructorMini(`${d.chassis || ''} ${d.team || ''}`, d.color || meta.bg)}
                    <div class="min-w-0">
                      <p class="font-black italic uppercase tracking-wide truncate">${escapeHtml(last)} <span class="text-[10px] font-normal not-italic text-slate-400 hidden sm:inline">• ${escapeHtml(name)}</span></p>
                      <p class="text-[10px] text-slate-400 truncate">${escapeHtml(d.team || '')}</p>
                    </div>
                  </div>
                  <div class="flex items-center gap-2 shrink-0">
                    ${d.gap && d.pos > 1 ? `<span class="text-[11px] font-mono text-slate-300 hidden sm:inline">${escapeHtml(d.gap)}</span>` : ''}
                    <span class="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[#FFD659] font-black tabular-nums">${d.pts} pts</span>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="lg:col-span-5 space-y-4">
          ${p1 ? `
            <!-- Driver Box — Fiche Pilote Leader -->
            <div onclick="openAthleteModal('${escapeJsStr(p1.driver || p1.team || '')}', '${escapeJsStr(p1.team || '')}', { series: 'nascar', season: '${escapeJsStr(season)}', maxRound: ${maxRound ? Number(maxRound) : 'null'} })"
                 class="cursor-pointer rounded-3xl bg-[#0B0E14] border border-slate-800 overflow-hidden text-white shadow-xl hover:border-[#FFD659]/60 transition">
              <div class="px-4 py-2 bg-[#151924] border-b border-slate-800 flex items-center justify-between text-[10px] font-black uppercase text-slate-400">
                <span>DRIVER BOX — LEADER</span>
                <span class="text-[#FFD659]">P1</span>
              </div>
              <div class="p-4 flex items-center gap-4">
                <div class="w-16 h-16 rounded-2xl flex items-center justify-center font-black italic text-3xl -skew-x-6 shrink-0 border-2 border-white/25 shadow-lg" style="background:${p1.color || '#007AC2'}; color:${p1.color === '#EAB308' ? '#0F172A' : '#FFFFFF'}">
                  <span class="skew-x-6">${escapeHtml(p1Num)}</span>
                </div>
                <div class="min-w-0 flex-1 space-y-1">
                  <p class="font-black uppercase text-base tracking-tight truncate"><span class="text-[#FFD659]">P1</span> ${escapeHtml(p1.driver || p1.team || '')}</p>
                  <p class="text-[10px] font-bold text-slate-400 uppercase truncate">${escapeHtml(p1.team || '')}${p1.chassis ? ` • ${escapeHtml(p1.chassis)}` : ''}</p>
                  <div class="flex items-center gap-3 pt-1 text-[11px]">
                    <span class="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 font-black text-[#FFD659]">${p1.pts} PTS</span>
                    <span class="text-slate-400 font-mono">${escapeHtml(p1.gap || 'LEADER')}</span>
                  </div>
                </div>
              </div>
            </div>
          ` : ''}


        </div>
      </div>
    </div>
  `;
}

function renderSeriesStartingGrid(series, gridRows, season, maxRound, gridOpts = {}) {
  if (!gridRows || gridRows.length === 0) return '';
  const left = gridRows.filter((_, i) => i % 2 === 0);
  const right = gridRows.filter((_, i) => i % 2 === 1);
  const activeCls = gridOpts.activeClass || '';

  const elmsClsBadgeColor = (cls) => {
    if (cls === 'LMP2 PRO/AM') return '#00A3E0';
    if (cls === 'LMP3') return '#6A0DAD';
    if (cls === 'LMGT3') return '#009B3A';
    return '#0055A5';
  };
  const gtwcPlateStyle = (cls) => {
    const c = String(cls || '').toUpperCase();
    if (c === 'PRO') return 'bg-white text-slate-950 border border-slate-300';
    if (c === 'GOLD') return 'bg-amber-400 text-slate-950';
    if (c === 'SILVER') return 'bg-slate-300 text-slate-950';
    return 'bg-amber-800 text-white';
  };

  const renderCard = (r) => {
    const label = r.driver || r.team || '';
    const sub = r.crew || r.chassis || r.team || '';
    const meta = getConstructorMeta(`${r.team || ''} ${r.chassis || ''}`);
    const isCrew = ['wec', 'imsa', 'elms', 'alms', 'gtwc'].includes(series);
    const clickAttr = isCrew
      ? `openCrewFromCard(${JSON.stringify({ ...r, seriesId: series, seriesName: series.toUpperCase(), season, maxRound }).replace(/'/g, '&#39;')})`
      : `openAthleteModal('${escapeJsStr(label)}', '${escapeJsStr(r.team || '')}', { series: '${escapeJsStr(series)}', season: '${escapeJsStr(season)}', maxRound: ${Number(maxRound)} })`;

    if (series === 'gtwc') {
      return `
        <div onclick='${clickAttr}' class="cursor-pointer flex items-center justify-between rounded-xl overflow-hidden bg-zinc-950 border border-zinc-800 hover:border-white/40 transition text-xs">
          <div class="flex items-center min-w-0 flex-1">
            <span class="w-8 py-2.5 bg-[#E30613] text-white font-black text-center shrink-0">${r.gridPos}</span>
            <span class="w-9 py-2 bg-white flex items-center justify-center shrink-0">${renderConstructorMini(`${r.team || ''} ${r.chassis || ''}`, r.color || meta.bg)}</span>
            <div class="px-2.5 py-1 min-w-0 flex-1">
              <p class="font-black uppercase truncate text-white">${escapeHtml(label)}</p>
              <p class="text-[9px] text-zinc-400 truncate">${escapeHtml(sub)}</p>
            </div>
          </div>
          <div class="flex items-center gap-1.5 pr-2 shrink-0">
            ${r.cls ? `<span class="px-1.5 py-0.5 rounded text-[9px] font-black uppercase ${gtwcPlateStyle(r.cls)}">${escapeHtml(r.cls)}</span>` : ''}
            ${r.car ? `<span class="px-1.5 py-0.5 rounded font-black text-[10px] ${gtwcPlateStyle(r.cls)}">${escapeHtml(r.car)}</span>` : ''}
          </div>
        </div>
      `;
    }

    if (series === 'nascar') {
      const num = String(r.car || '').replace('#', '');
      const last = String(label).split(' ').slice(-1)[0].toUpperCase();
      return `
        <div onclick='${clickAttr}' class="cursor-pointer flex items-center gap-2 rounded-xl overflow-hidden bg-[#141822] border border-slate-800 hover:border-[#FFD659]/60 transition text-xs">
          <span class="w-8 h-11 bg-[#FFD659] text-slate-950 font-black text-sm flex items-center justify-center shrink-0 tabular-nums">${r.gridPos}</span>
          <div class="flex-1 min-w-0 flex items-center justify-between gap-2 px-2 py-1">
            <div class="flex items-center gap-2 min-w-0">
              <span class="w-9 py-0.5 text-center font-black italic text-xs tracking-tighter -skew-x-12 shrink-0 border border-white/30" style="background:${r.color || meta.bg}; color:${r.color === '#EAB308' ? '#0F172A' : '#FFFFFF'}">
                <span class="inline-block skew-x-12">${escapeHtml(num)}</span>
              </span>
              ${renderConstructorMini(`${r.chassis || ''} ${r.team || ''}`, r.color || meta.bg)}
              <div class="min-w-0">
                <p class="font-black italic uppercase tracking-wide truncate text-white">${escapeHtml(last)}</p>
                <p class="text-[9px] text-slate-400 truncate">${escapeHtml(r.team || '')}</p>
              </div>
            </div>
          </div>
        </div>
      `;
    }

    const showElmsBadge = series === 'elms' && r.cls;
    return `
      <div onclick='${clickAttr}' class="cursor-pointer flex items-center gap-2 rounded-xl overflow-hidden bg-slate-900/90 border border-slate-800 hover:border-white/40 transition">
        <span class="w-8 h-11 bg-slate-200 text-slate-950 font-black text-sm flex items-center justify-center shrink-0">${r.gridPos}</span>
        <div class="flex-1 min-w-0 flex items-center justify-between gap-2 px-2 py-1" style="border-left:4px solid ${r.color || meta.bg}; background: linear-gradient(90deg, ${r.color || meta.bg}33 0%, rgba(15,23,42,0.95) 80%)">
          <div class="flex items-center gap-2 min-w-0">
            ${renderConstructorMini(`${r.team || ''} ${r.chassis || ''}`, r.color || meta.bg)}
            <div class="min-w-0">
              <div class="flex items-center gap-1.5">
                <p class="font-black uppercase text-xs tracking-tight truncate">${r.car ? `${escapeHtml(r.car)} • ` : ''}${escapeHtml(label)}</p>
                ${showElmsBadge ? `<span class="px-1.5 py-0.5 rounded text-[8px] font-black italic uppercase text-white shrink-0" style="background:${elmsClsBadgeColor(r.cls)}">${escapeHtml(r.cls)}</span>` : ''}
              </div>
              <p class="text-[9px] text-slate-400 truncate">${escapeHtml(sub)}</p>
            </div>
          </div>
          ${r.bestLap ? `<span class="text-[10px] font-mono font-bold text-cyan-300 shrink-0">${escapeHtml(r.bestLap)}</span>` : ''}
        </div>
      </div>
    `;
  };

  if (series === 'gtwc') {
    return `
      <div class="rounded-3xl bg-zinc-900 border border-zinc-700 overflow-hidden text-white shadow-xl">
        <div class="grid grid-cols-3">
          <div class="col-span-2 bg-[#E30613] px-4 py-2.5 flex items-center gap-2.5">
            <span class="inline-flex items-center px-2 py-1 rounded-lg bg-black shrink-0">${renderUnifiedMotorsportLogo('gtwc', 'h-5 w-auto')}</span>
            <span class="font-black uppercase text-xs tracking-wider">Grille de départ</span>
          </div>
          <div class="bg-white text-slate-950 px-4 py-2.5 flex items-center justify-center font-black uppercase text-xs">
            SRO • TOP ${gridRows.length}
          </div>
        </div>
        <div class="bg-black px-4 py-1.5 flex items-center justify-between text-[10px] font-black uppercase text-zinc-300 border-y border-zinc-800">
          <span>Toutes catégories (Pro / Gold / Silver / Bronze)</span>
          <span>POS • ÉQUIPAGE • CAT • #</span>
        </div>
        <div class="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 items-start">
          <div class="space-y-2">${left.map(renderCard).join('')}</div>
          <div class="space-y-2 sm:mt-4">${right.map(renderCard).join('')}</div>
        </div>
      </div>
    `;
  }

  if (series === 'nascar') {
    return `
      <div class="rounded-3xl bg-[#0B0E14] border border-slate-800 overflow-hidden text-white shadow-xl">
        <div class="flex items-center justify-between px-4 py-2.5 bg-[#151924] border-b border-slate-800">
          <div class="flex items-center gap-2">
            ${renderUnifiedMotorsportLogo('nascar', 'h-4 w-auto')}
            <span class="font-black text-xs uppercase tracking-wider">Grille de départ</span>
          </div>
          <span class="px-2 py-0.5 rounded bg-[#FFD659] text-slate-950 font-black text-[10px]">TOP ${gridRows.length}</span>
        </div>
        <div class="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 items-start">
          <div class="space-y-2">${left.map(renderCard).join('')}</div>
          <div class="space-y-2 sm:mt-4">${right.map(renderCard).join('')}</div>
        </div>
      </div>
    `;
  }

  const gTheme = getSeriesTvTheme(series);
  let headerRight = `<span class="text-[10px] font-black uppercase px-2 py-0.5 rounded ${gTheme.badge}">TOP ${gridRows.length}</span>`;
  if (series === 'wec' && gridOpts.tableKey) {
    const isLmgt3 = String(activeCls).toLowerCase() === 'lmgt3';
    headerRight = `
      <div class="flex items-center gap-1.5">
        <button onclick="setTableClass('${gridOpts.tableKey}', 'Hypercar')" class="px-2.5 py-1 rounded-full text-[10px] font-black uppercase transition ${!isLmgt3 ? 'bg-[#E30613] text-white shadow' : 'bg-[#0C1438] text-blue-200/70 border border-[#1B2B65]'}">HYPERCAR</button>
        <button onclick="setTableClass('${gridOpts.tableKey}', 'LMGT3')" class="px-2.5 py-1 rounded-full text-[10px] font-black uppercase transition ${isLmgt3 ? 'bg-[#009B3A] text-white shadow' : 'bg-[#0C1438] text-blue-200/70 border border-[#1B2B65]'}">LMGT3</button>
      </div>
    `;
  } else if (series === 'elms' && gridOpts.tableKey) {
    const elmsGridCats = [
      { id: 'LMP2 + PRO/AM', label: 'LMP2 + PRO/AM', bg: '#0055A5' },
      { id: 'LMP3', label: 'LMP3', bg: '#6A0DAD' },
      { id: 'LMGT3', label: 'GT3', bg: '#009B3A' },
    ];
    headerRight = `
      <div class="flex flex-wrap items-center gap-1.5">
        ${elmsGridCats.map((c) => `
          <button onclick="setTableClass('${gridOpts.tableKey}', '${c.id}')" class="px-2 py-1 text-[10px] font-black italic uppercase -skew-x-12 transition ${
            (activeCls || 'LMP2 + PRO/AM') === c.id ? 'text-white shadow' : 'bg-[#0C1438] text-blue-200/70 border border-[#1B2B65]'
          }" style="${(activeCls || 'LMP2 + PRO/AM') === c.id ? `background:${c.bg}` : ''}">
            <span class="inline-block skew-x-12">${c.label}</span>
          </button>
        `).join('')}
      </div>
    `;
  } else if (series === 'alms' && gridOpts.tableKey) {
    const almsGridCats = [
      { id: 'Hypercar', label: 'Hypercar', bg: '#E30613' },
      { id: 'LMP2', label: 'LMP2', bg: '#00A3E0' },
      { id: 'LMP3', label: 'LMP3', bg: '#6A0DAD' },
      { id: 'GT', label: 'GT', bg: '#009B3A' },
    ];
    const curAlmsGrid = activeCls && activeCls !== 'ALL' ? activeCls : 'Hypercar';
    headerRight = `
      <div class="flex flex-wrap items-center gap-1.5">
        ${almsGridCats.map((c) => `
          <button onclick="setTableClass('${gridOpts.tableKey}', '${c.id}')" class="px-2.5 py-1 rounded-full text-[10px] font-black uppercase transition ${
            curAlmsGrid === c.id ? 'text-white shadow' : 'bg-[#0C1438] text-blue-200/70 border border-[#1B2B65]'
          }" style="${curAlmsGrid === c.id ? `background:${c.bg}` : ''}">${c.label}</button>
        `).join('')}
      </div>
    `;
  }

  return `
    <div class="rounded-3xl ${gTheme.card} border p-4 space-y-3">
      <div class="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
        <div class="flex items-center gap-2">
          ${renderUnifiedMotorsportLogo(series, 'h-4 w-auto')}
          <span class="text-xs font-black uppercase tracking-wider">Grille de départ</span>
        </div>
        ${headerRight}
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
        <div class="space-y-2">${left.map(renderCard).join('')}</div>
        <div class="space-y-2 sm:mt-4">${right.map(renderCard).join('')}</div>
      </div>
    </div>
  `;
}

export function renderPastRoundDetailView(roundCtx, detailData, isLoading = false) {
  const { series, ev, season } = roundCtx;
  const tvTheme = getSeriesTvTheme(series);
  const cInfo = findCircuitInfo(ev.circuit || ev.venue || '', ev.name || '');
  const [sx, sy] = cInfo.startPoint || [120, 32];

  const sessionsHtml = Array.isArray(ev.sessions) && ev.sessions.length > 0 ? `
    <div class="flex flex-wrap gap-1.5 pt-2">
      ${ev.sessions.map((s) => `
        <span class="px-2.5 py-1 rounded-xl bg-slate-900/80 border border-slate-700 text-[10px] font-bold text-slate-200">
          ${escapeHtml(s.label)} : <span class="text-blue-400">${escapeHtml(s.dayFr || '')} ${escapeHtml(s.timeLocal)}</span>
        </span>
      `).join('')}
    </div>
  ` : '';

  const headerHtml = `
    <div class="space-y-3">
      <button onclick="closeRoundDetail()" class="m3-touch inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark text-xs font-black hover:bg-blue-600 hover:text-white transition">
        <span class="material-symbols-outlined text-[16px]">arrow_back</span>Retour au calendrier
      </button>

      <div class="p-3.5 sm:p-5 rounded-2xl sm:rounded-3xl ${tvTheme.card} border grid grid-cols-1 md:grid-cols-3 gap-4 items-center shadow-xl">
        <div class="md:col-span-2 space-y-1.5">
          <div class="flex items-center gap-2.5 flex-wrap">
            ${renderUnifiedMotorsportLogo(series, 'h-5 w-auto')}
            <span class="px-2 py-0.5 rounded text-[10px] font-black uppercase ${tvTheme.badge}">Manche ${escapeHtml(ev.rd || '')} • ${escapeHtml(season)}</span>
            ${ev.flag ? countryToFlagHtml(ev.flag, 'w-5 h-3.5') : ''}
          </div>
          <h2 class="text-xl font-black">${escapeHtml(ev.name)}</h2>
          <p class="text-xs ${tvTheme.sub}">${escapeHtml(ev.circuit || '')} • ${escapeHtml(ev.isoDate ? formatDateFr(ev.isoDate) : ev.date)}</p>
          ${cInfo.lengthKm ? `<p class="text-[11px] text-slate-400">Longueur : ${cInfo.lengthKm} km • ${cInfo.corners || '-'} virages</p>` : ''}
          ${sessionsHtml}
          <div class="pt-2">${renderMotorsportMediaButtons(series, ev.name, true)}</div>
        </div>
        <div class="p-3 rounded-2xl bg-slate-950 border border-slate-800 flex flex-col items-center justify-center">
          <svg id="past-circuit-svg" viewBox="0 0 240 140" class="w-full h-28">
            <path d="${cInfo.svgPath}" fill="none" stroke="#38BDF8" stroke-opacity="0.22" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" />
            <path d="${cInfo.svgPath}" fill="none" stroke="#38BDF8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" />
            <circle cx="${sx}" cy="${sy}" r="5" fill="#EF4444" stroke="#FFFFFF" stroke-width="1.5" />
          </svg>
          <div class="flex items-center justify-between w-full mt-1 gap-2">
            <span class="text-[10px] font-bold text-slate-400 truncate">${escapeHtml(cInfo.name || ev.circuit || 'Tracé du circuit')}</span>
            <span id="past-circuit-badge" class="text-[10px] text-slate-500 font-bold shrink-0"></span>
          </div>
        </div>
      </div>
    </div>
  `;

  if (isLoading) {
    return `${headerHtml}<div class="p-10 text-center text-xs text-slate-500">Chargement des résultats complets de la manche...</div>`;
  }

  if (series === 'f1' && detailData && detailData.results?.length > 0) {
    const { results, grid, driverStandings, constructorStandings, timeline } = detailData;
    const flagColor = (f) => {
      if (f === 'RED') return 'bg-red-500';
      if (f === 'YELLOW' || f === 'DOUBLE YELLOW') return 'bg-amber-400';
      if (f === 'PURPLE') return 'bg-purple-500';
      if (f === 'CHEQUERED') return 'bg-white';
      return 'bg-emerald-500';
    };

    return `
      <div class="space-y-5">
        ${headerHtml}

        <!-- Grille de départ (+ Timeline verticale uniquement si disponible) -->
        ${(timeline && timeline.length > 0) ? `
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div class="lg:col-span-2">
              ${renderF1StartingGrid(grid, season, ev.rd)}
            </div>
            <div class="rounded-3xl bg-[#111319] border border-slate-800 p-4 text-white space-y-3">
              <h3 class="font-black text-xs uppercase tracking-wider text-slate-300 border-b border-slate-800 pb-2">Timeline — Moments Clés</h3>
              <div class="relative pl-5 space-y-3 before:content-[''] before:absolute before:left-1.5 before:top-1 before:bottom-1 before:w-0.5 before:bg-slate-700">
                ${timeline.map((t) => `
                  <div class="relative">
                    <span class="absolute -left-[18px] top-1 w-2.5 h-2.5 rounded-full ${flagColor(t.flag)} ring-2 ring-[#111319]"></span>
                    <p class="text-[10px] font-black text-blue-400 uppercase">${escapeHtml(t.lap)}</p>
                    <p class="text-xs text-slate-200 leading-snug">${escapeHtml(t.text)}</p>
                  </div>
                `).join('')}
              </div>
            </div>
          </div>
        ` : renderF1StartingGrid(grid, season, ev.rd)}

        <!-- Arrivée & Points de la manche -->
        <div class="rounded-3xl bg-[#111319] border border-slate-800 overflow-hidden text-white">
          <div class="px-4 py-3 bg-[#191D28] border-b border-slate-800 flex items-center justify-between">
            <div class="flex items-center gap-2.5">
              ${renderUnifiedMotorsportLogo('f1', 'h-4 w-auto')}
              <span class="font-black text-xs uppercase">Classement d'arrivée &amp; Points de la manche</span>
            </div>
            <span class="text-[10px] font-black text-[#E10600]">MANCHE ${escapeHtml(ev.rd)}</span>
          </div>
          <div class="divide-y divide-slate-800/80">
            ${results.map((r) => {
              const fullName = `${r.Driver?.givenName || ''} ${r.Driver?.familyName || ''}`.trim();
              const team = r.Constructor?.name || '';
              const meta = getConstructorMeta(team);
              const pts = Number(r.points || 0);
              const timeOrStatus = r.Time?.time || translateLabelFr(r.status || '');
              return `
                <div onclick="openAthleteModal('${escapeJsStr(fullName)}', '${escapeJsStr(team)}', { series: 'f1', season: '${escapeJsStr(season)}', maxRound: ${Number(ev.rd)} })"
                     class="m3-touch cursor-pointer px-3 sm:px-4 py-2 flex items-center justify-between gap-2 text-xs hover:bg-white/5">
                  <div class="flex items-center gap-2.5 min-w-0">
                    <span class="w-6 h-6 rounded bg-slate-100 text-slate-950 font-black text-center leading-6 tabular-nums shrink-0">${escapeHtml(r.positionText || r.position)}</span>
                    <span class="w-1 h-6 rounded-full shrink-0" style="background:${meta.bg}"></span>
                    ${renderConstructorMini(team, meta.bg)}
                    <span class="font-black italic w-9 shrink-0 tracking-wide">${escapeHtml(r.Driver?.code || '')}</span>
                    ${renderDriverPortrait(fullName, r.Driver?.code, meta.bg, 'w-7 h-7')}
                    <div class="min-w-0">
                      <p class="font-bold truncate">${escapeHtml(fullName)}</p>
                      <p class="text-[10px] text-slate-400 truncate">${escapeHtml(team)} • Grille P${escapeHtml(r.grid)}</p>
                    </div>
                  </div>
                  <div class="flex items-center gap-2.5 shrink-0">
                    ${renderTyreCircle(Number(r.position) % 3 === 1 ? 'MEDIUM' : Number(r.position) % 3 === 2 ? 'HARD' : 'SOFT')}
                    <span class="text-[11px] font-mono text-slate-300 hidden sm:inline tabular-nums">${escapeHtml(timeOrStatus)}</span>
                    <span class="px-2 py-0.5 rounded font-black tabular-nums ${pts > 0 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-500'}">+${pts} pts</span>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <!-- Championnat cumulé à l'issue de la manche -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div class="rounded-3xl bg-[#111319] border border-slate-800 overflow-hidden text-white shadow-xl">
            <div class="px-4 py-3 bg-[#191D28] border-b border-slate-800 flex items-center justify-between">
              <div class="flex items-center gap-2">
                ${renderUnifiedMotorsportLogo('f1', 'h-3.5 w-auto')}
                <span class="font-black text-xs uppercase tracking-wider">Championnat Pilotes • Manche ${escapeHtml(ev.rd)}</span>
              </div>
              <span class="text-[10px] font-black text-[#E10600]">F1</span>
            </div>
            <div class="divide-y divide-slate-800/80">
              ${driverStandings.map((d) => {
                const fn = `${d.Driver?.givenName || ''} ${d.Driver?.familyName || ''}`.trim();
                const tn = d.Constructors?.[0]?.name || '';
                const meta = getConstructorMeta(tn);
                return `
                  <div onclick="openAthleteModal('${escapeJsStr(fn)}', '${escapeJsStr(tn)}', { series: 'f1', season: '${escapeJsStr(season)}', maxRound: ${Number(ev.rd)} })"
                       class="cursor-pointer px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2 text-xs hover:bg-white/5">
                    <div class="flex items-center gap-2.5 min-w-0">
                      <span class="w-5 font-black tabular-nums ${Number(d.position) <= 3 ? 'text-amber-400' : 'text-slate-400'}">${escapeHtml(d.position)}</span>
                      <span class="w-1 h-5 rounded-full shrink-0" style="background:${meta.bg}"></span>
                      ${renderConstructorMini(tn, meta.bg)}
                      <span class="font-bold truncate">${escapeHtml(fn)}</span>
                    </div>
                    <span class="px-2 py-0.5 rounded bg-slate-800 font-black tabular-nums shrink-0">${escapeHtml(d.points)} pts</span>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <div class="rounded-3xl bg-[#111319] border border-slate-800 overflow-hidden text-white shadow-xl">
            <div class="px-4 py-3 bg-[#191D28] border-b border-slate-800 flex items-center justify-between">
              <div class="flex items-center gap-2">
                ${renderUnifiedMotorsportLogo('f1', 'h-3.5 w-auto')}
                <span class="font-black text-xs uppercase tracking-wider">Championnat Constructeurs • Manche ${escapeHtml(ev.rd)}</span>
              </div>
              <span class="text-[10px] font-black text-[#E10600]">F1</span>
            </div>
            <div class="divide-y divide-slate-800/80">
              ${constructorStandings.map((c) => {
                const cname = c.Constructor?.name || '';
                const meta = getConstructorMeta(cname);
                return `
                  <div class="px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2 text-xs">
                    <div class="flex items-center gap-2.5 min-w-0">
                      <span class="w-5 font-black tabular-nums ${Number(c.position) <= 3 ? 'text-amber-400' : 'text-slate-400'}">${escapeHtml(c.position)}</span>
                      <span class="w-1 h-5 rounded-full shrink-0" style="background:${meta.bg}"></span>
                      ${renderConstructorMini(cname, meta.bg)}
                      <span class="font-bold truncate">${escapeHtml(cname)}</span>
                    </div>
                    <span class="px-2 py-0.5 rounded bg-slate-800 font-black tabular-nums shrink-0">${escapeHtml(c.points)} pts</span>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  const tFilters = state.tableClassFilters || {};
  const isPerTable = series === 'wec' || series === 'elms' || series === 'alms' || series === 'gtwc';
  const defaultCls = series === 'wec' ? 'Hypercar' : series === 'elms' ? 'LMP2' : series === 'alms' ? 'Hypercar' : series === 'gtwc' ? 'Pro' : state.pastRoundClass;

  const gridCls = series === 'gtwc'
    ? 'ALL'
    : series === 'elms'
      ? (tFilters['elms:grid'] || 'LMP2 + PRO/AM')
      : isPerTable
        ? (tFilters[`${series}:grid`] || defaultCls)
        : state.pastRoundClass;
  const arrivalCls = isPerTable ? (tFilters[`${series}:arrival`] || defaultCls) : state.pastRoundClass;
  const driversCls = isPerTable ? (tFilters[`${series}:drivers`] || defaultCls) : state.pastRoundClass;
  const consCls = isPerTable ? (tFilters[`${series}:cons`] || defaultCls) : state.pastRoundClass;

  const gen = getSeriesRoundDetail(series, season, ev, arrivalCls);
  if (!gen) {
    return `${headerHtml}<div class="p-6 rounded-3xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark text-center text-xs text-slate-500">Aucune donnée disponible pour cette manche.</div>`;
  }

  const gridDetail = gridCls === arrivalCls ? gen : (getSeriesRoundDetail(series, season, ev, gridCls) || gen);
  const driversDetail = driversCls === arrivalCls ? gen : (getSeriesRoundDetail(series, season, ev, driversCls) || gen);
  const consDetail = consCls === arrivalCls ? gen : (getSeriesRoundDetail(series, season, ev, consCls) || gen);

  const activeCls = series === 'alms' ? (arrivalCls && arrivalCls !== 'ALL' ? arrivalCls : 'Hypercar') : (gen.activeClass || '');
  const matchesSeriesClass = (rowCls, targetCls) => {
    const rc = String(rowCls || '').trim().toLowerCase();
    const tc = String(targetCls || '').trim().toLowerCase();
    if (!tc || tc === 'all') return true;
    if (!rc) return false;
    if (series === 'wec') {
      if (tc === 'hypercar') return (rc.includes('hyper') || rc.includes('lmh') || rc.includes('lmdh')) && !rc.includes('gt');
      if (tc === 'lmgt3') return rc.includes('gt3') || rc.includes('gte') || rc.includes('gt');
    }
    if (series === 'elms') {
      if (tc === 'lmp2') return rc.includes('lmp2') && !rc.includes('pro') && !rc.includes('am');
      if (tc.includes('pro')) return rc.includes('lmp2') && (rc.includes('pro') || rc.includes('am'));
      if (tc === 'lmp3') return rc.includes('lmp3');
      if (tc === 'lmgt3') return rc.includes('gt3') || rc.includes('gt');
    }
    if (series === 'alms') {
      if (tc === 'gt') return rc === 'gt' || rc.includes('gt3');
      return rc.includes(tc);
    }
    return rc.includes(tc);
  };
  const hasOwecResults = detailData?.source === 'openwec' && Array.isArray(detailData.results) && detailData.results.length > 0;
  let effectiveResults = gen.results;
  if (hasOwecResults) {
    const filteredOwec = activeCls && activeCls !== 'ALL'
      ? detailData.results.filter((r) => matchesSeriesClass(r.cls, activeCls))
      : detailData.results;
    if (filteredOwec.length > 0) {
      const allZero = filteredOwec.every((r) => !r.roundPts && !r.pts);
      const acoPts = series === 'imsa'
        ? [350, 320, 300, 280, 260, 250, 240, 230, 220, 210]
        : [25, 18, 15, 12, 10, 8, 6, 4, 2, 1];
      effectiveResults = filteredOwec.map((r, idx) => {
        const computedPts = allZero && !r.isDnf ? (acoPts[idx] || 0) : (r.roundPts ?? r.pts ?? 0);
        return { ...r, pos: idx + 1, roundPts: computedPts, pts: computedPts };
      });
    }
  }

  let effectiveGrid = gridDetail.grid;
  if (detailData?.source === 'openwec' && Array.isArray(detailData.grid) && detailData.grid.length > 0) {
    const filteredGrid = gridCls && gridCls !== 'ALL'
      ? (gridCls === 'LMP2 + PRO/AM'
          ? detailData.grid.filter((r) => matchesSeriesClass(r.cls, 'LMP2') || matchesSeriesClass(r.cls, 'LMP2 PRO/AM'))
          : detailData.grid.filter((r) => matchesSeriesClass(r.cls, gridCls)))
      : detailData.grid;
    if (filteredGrid.length > 0) {
      effectiveGrid = filteredGrid.map((r, idx) => ({ ...r, gridPos: idx + 1 }));
    }
  }

  const filterClsRows = (arr) => {
    if (!Array.isArray(arr)) return [];
    return activeCls && activeCls !== 'ALL'
      ? arr.filter((s) => !s.cls || matchesSeriesClass(s.cls, activeCls))
      : arr;
  };

  let stintsHtml = '';
  if (detailData?.source === 'openwec') {
    const stRows = filterClsRows(detailData.stintsSummary);
    const paceRows = filterClsRows(detailData.paceSummary);
    const pitRows = filterClsRows(detailData.pitSummary);
    const consRows = filterClsRows(detailData.consistencySummary);
    const aTabs = [];
    if (stRows.length > 0) aTabs.push({ id: 'stints', label: 'Relais & Arrêts' });
    if (paceRows.length > 0) aTabs.push({ id: 'pace', label: 'Rythme (Pace)' });
    if (pitRows.length > 0) aTabs.push({ id: 'pit', label: 'Fenêtres Pit' });
    if (consRows.length > 0) aTabs.push({ id: 'consistency', label: 'Régularité' });

    if (aTabs.length > 0) {
      const curATab = aTabs.some((t) => t.id === state.openwecAnalyticsTab) ? state.openwecAnalyticsTab : aTabs[0].id;
      const crewClick = (row) => `openCrewFromCard(${JSON.stringify({
        ...row,
        seriesId: series,
        seriesName: `${series.toUpperCase()} ${row.cls || activeCls || ''}`,
        season,
        maxRound: Number(ev.rd || 1),
        sessionId: detailData.sessionId || '',
      }).replace(/'/g, '&#39;')})`;

      let aBody = '';
      if (curATab === 'stints') {
        aBody = stRows.slice(0, 15).map((s) => `
          <div onclick='${crewClick(s)}' class="m3-touch cursor-pointer px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2 text-xs hover:bg-white/5">
            <div class="flex items-center gap-2.5 min-w-0">
              <span class="w-5 font-black tabular-nums ${s.pos <= 3 ? 'text-amber-400' : 'text-slate-400'}">${s.pos}</span>
              <span class="w-1 h-5 rounded-full shrink-0" style="background:${s.color}"></span>
              <span class="font-black italic w-9 shrink-0">${escapeHtml(s.car)}</span>
              <div class="min-w-0">
                <p class="font-bold truncate">${escapeHtml(s.team)}</p>
                <p class="text-[10px] ${tvTheme.sub} truncate">${escapeHtml(s.drivers)}</p>
              </div>
            </div>
            <div class="flex items-center gap-2 shrink-0">
              ${s.bestLap ? `<span class="text-[11px] font-mono text-purple-300 hidden sm:inline" title="Meilleur tour">⏱ ${escapeHtml(s.bestLap)}</span>` : ''}
              <span class="px-2 py-0.5 rounded bg-black/30 border border-white/10 font-bold text-[10px] tabular-nums">${s.stints} relais • ${s.pitStops} arrêts</span>
            </div>
          </div>
        `).join('');
      } else if (curATab === 'pace') {
        aBody = paceRows.slice(0, 15).map((p) => `
          <div onclick='${crewClick(p)}' class="m3-touch cursor-pointer px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2 text-xs hover:bg-white/5">
            <div class="flex items-center gap-2.5 min-w-0">
              <span class="w-5 font-black tabular-nums ${p.pos <= 3 ? 'text-amber-400' : 'text-slate-400'}">${p.pos}</span>
              <span class="w-1 h-5 rounded-full shrink-0" style="background:${p.color}"></span>
              <span class="font-black italic w-9 shrink-0">${escapeHtml(p.car)}</span>
              <div class="min-w-0">
                <p class="font-bold truncate">${escapeHtml(p.team || p.driver)}</p>
                <p class="text-[10px] ${tvTheme.sub} truncate">${escapeHtml(p.driver || '')}</p>
              </div>
            </div>
            <div class="flex items-center gap-2 shrink-0 font-mono text-[11px]">
              ${p.avgLap ? `<span class="px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 font-bold">Moy ${escapeHtml(String(p.avgLap))}</span>` : ''}
              ${p.bestLap ? `<span class="text-purple-300 hidden sm:inline">Best ${escapeHtml(String(p.bestLap))}</span>` : ''}
            </div>
          </div>
        `).join('');
      } else if (curATab === 'pit') {
        aBody = pitRows.slice(0, 15).map((pw) => `
          <div onclick='${crewClick(pw)}' class="m3-touch cursor-pointer px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2 text-xs hover:bg-white/5">
            <div class="flex items-center gap-2.5 min-w-0">
              <span class="w-5 font-black tabular-nums ${pw.pos <= 3 ? 'text-amber-400' : 'text-slate-400'}">${pw.pos}</span>
              <span class="w-1 h-5 rounded-full shrink-0" style="background:${pw.color}"></span>
              <span class="font-black italic w-9 shrink-0">${escapeHtml(pw.car)}</span>
              <div class="min-w-0">
                <p class="font-bold truncate">${escapeHtml(pw.team)}</p>
                ${pw.windowLaps ? `<p class="text-[10px] ${tvTheme.sub} truncate">Fenêtre : ${escapeHtml(String(pw.windowLaps))}</p>` : ''}
              </div>
            </div>
            <div class="flex items-center gap-2 shrink-0 text-[11px]">
              ${pw.avgPitTime ? `<span class="font-mono text-amber-300 hidden sm:inline">Moy ${escapeHtml(String(pw.avgPitTime))}</span>` : ''}
              <span class="px-2 py-0.5 rounded bg-black/30 border border-white/10 font-bold text-[10px] tabular-nums">${pw.pitStops} arrêts</span>
            </div>
          </div>
        `).join('');
      } else if (curATab === 'consistency') {
        aBody = consRows.slice(0, 15).map((c, idx) => `
          <div onclick='${crewClick(c)}' class="m3-touch cursor-pointer px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2 text-xs hover:bg-white/5">
            <div class="flex items-center gap-2.5 min-w-0">
              <span class="w-5 font-black tabular-nums ${idx < 3 ? 'text-emerald-400' : 'text-slate-400'}">${idx + 1}</span>
              <span class="w-1 h-5 rounded-full shrink-0" style="background:${c.color}"></span>
              <span class="font-black italic w-9 shrink-0">${escapeHtml(c.car)}</span>
              <div class="min-w-0">
                <p class="font-bold truncate">${escapeHtml(c.driver || c.team)}</p>
                <p class="text-[10px] ${tvTheme.sub} truncate">${escapeHtml(c.team)}</p>
              </div>
            </div>
            <div class="flex items-center gap-2 shrink-0 font-mono text-[11px]">
              ${c.cleanLaps ? `<span class="text-slate-400 hidden sm:inline">${escapeHtml(String(c.cleanLaps))} tours</span>` : ''}
              ${c.stdDev !== '' ? `<span class="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-bold">σ ${escapeHtml(String(c.stdDev))}</span>` : ''}
            </div>
          </div>
        `).join('');
      }

      stintsHtml = `
        <div class="rounded-3xl ${tvTheme.card} border overflow-hidden shadow-xl">
          <div class="px-4 py-3 ${tvTheme.header} border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              ${renderUnifiedMotorsportLogo(series, 'h-3.5 w-auto')}
              <span class="font-black text-xs uppercase tracking-wider">Analytique &amp; Stratégie (OpenWEC)</span>
            </div>
            <div class="flex flex-wrap items-center gap-1.5">
              ${aTabs.map((t) => `
                <button onclick="setOwecAnalyticsTab('${t.id}')" class="px-2.5 py-1 rounded-full text-[10px] font-black uppercase transition ${
                  curATab === t.id ? 'bg-cyan-500 text-slate-950 shadow' : 'bg-black/30 text-slate-300 border border-white/10 hover:text-white'
                }">${t.label}</button>
              `).join('')}
            </div>
          </div>
          <div class="divide-y divide-white/10">${aBody}</div>
        </div>
      `;
    }
  }
  const effectiveTimeline = (detailData && Array.isArray(detailData.timeline) && detailData.timeline.length > 0)
    ? detailData.timeline
    : (gen.timeline || []);

  // Supprimer le sélecteur de catégorie en haut de page pour WEC et ELMS
  const classTabsHtml = (!isPerTable && Array.isArray(gen.classes) && gen.classes.length > 1) ? `
    <div class="flex flex-wrap items-center gap-2">
      <span class="text-[10px] font-black uppercase text-slate-400">Catégorie :</span>
      ${gen.classes.map((cls) => `
        <button onclick="setPastRoundClass('${escapeJsStr(cls)}')" class="m3-touch px-3.5 py-1.5 rounded-full text-xs font-black transition ${
          activeCls === cls ? tvTheme.badge : 'bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark text-slate-600 dark:text-slate-300'
        }">${escapeHtml(cls)}</button>
      `).join('')}
    </div>
  ` : '';

  const flagColor = (f) => {
    if (f === 'RED') return 'bg-red-500';
    if (f === 'YELLOW' || f === 'DOUBLE YELLOW') return 'bg-amber-400';
    if (f === 'PURPLE') return 'bg-purple-500';
    if (f === 'CHEQUERED') return 'bg-white';
    return 'bg-emerald-500';
  };

  let arrivalHtml = '';
  const arrivalRows = (effectiveResults.length > 0 ? effectiveResults : gen.results).map((r) => ({ ...r, seriesId: series, season, maxRound: Number(ev.rd || 1), sessionId: detailData?.sessionId || '' }));
  if (series === 'wec') arrivalHtml = renderWecTimingTower(arrivalRows, (activeCls || 'hypercar').toLowerCase(), false, ev.rd, 'wec:arrival');
  else if (series === 'formulae') arrivalHtml = renderFormulaEStandings(arrivalRows, ev.rd);
  else if (series === 'alms') arrivalHtml = renderAlmsTimingTower(arrivalRows, ev.rd, activeCls && activeCls !== 'ALL' ? activeCls : 'Hypercar', 'alms:arrival');
  else if (series === 'elms') arrivalHtml = renderElmsTimingTower(arrivalRows, activeCls || 'LMP2', ev.rd, 'elms:arrival');
  else if (series === 'gtwc') arrivalHtml = renderGtwcTimingTower(arrivalRows, activeCls || 'Pro', 'gtwc:arrival');
  else if (series === 'imsa') arrivalHtml = renderImsaTimingTower(arrivalRows, activeCls || 'ALL');
  else if (series === 'motogp') arrivalHtml = renderMotoGpStandings(arrivalRows, season, ev.rd);
  else if (series === 'nascar') arrivalHtml = renderNascarStandings(arrivalRows, season, ev.rd);
  else {
    arrivalHtml = `
      <div class="rounded-3xl bg-[#111319] border border-slate-800 overflow-hidden text-white">
        <div class="px-4 py-3 bg-[#191D28] border-b border-slate-800 flex items-center justify-between">
          <span class="font-black text-xs uppercase">Classement d'arrivée &amp; Points de la manche</span>
          <span class="text-[10px] font-black text-blue-400">MANCHE ${escapeHtml(ev.rd)}</span>
        </div>
        <div class="divide-y divide-slate-800/80">
          ${arrivalRows.map((r) => {
            const name = r.driver || r.team || '';
            const isCrew = ['imsa'].includes(series);
            const clickAttr = isCrew
              ? `openCrewFromCard(${JSON.stringify({ ...r, seriesName: `${series.toUpperCase()} ${r.cls || ''}` }).replace(/'/g, '&#39;')})`
              : `openAthleteModal('${escapeJsStr(name)}', '${escapeJsStr(r.team || '')}', { series: '${escapeJsStr(series)}', season: '${escapeJsStr(season)}', maxRound: ${Number(ev.rd || 1)} })`;
            return `
              <div onclick='${clickAttr}' class="m3-touch cursor-pointer px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2 text-xs hover:bg-white/5">
                <div class="flex items-center gap-2.5 min-w-0">
                  <span class="w-6 font-black text-right tabular-nums ${r.pos <= 3 ? 'text-amber-400' : 'text-slate-400'}">${r.pos}</span>
                  <span class="w-1 h-6 rounded-full shrink-0" style="background:${r.color || '#3B82F6'}"></span>
                  ${renderConstructorMini(`${r.team || ''} ${r.chassis || ''}`, r.color)}
                  <div class="min-w-0">
                    <p class="font-bold truncate">${r.car ? `${escapeHtml(r.car)} • ` : ''}${escapeHtml(name)}</p>
                    <p class="text-[10px] text-slate-400 truncate">${escapeHtml(r.crew || r.team || '')} • Grille P${r.gridPos}</p>
                  </div>
                </div>
                <div class="flex items-center gap-3 shrink-0">
                  <span class="text-[11px] font-mono text-slate-300 hidden sm:inline">${escapeHtml(r.gap)}</span>
                  <span class="px-2 py-0.5 rounded font-black tabular-nums ${r.roundPts > 0 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-500'}">+${r.roundPts} pts</span>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  const isCrewSeries = ['wec', 'imsa', 'elms', 'alms', 'gtwc'].includes(series);
  const gridOptions = isPerTable
    ? { activeClass: series === 'alms' ? (gridCls && gridCls !== 'ALL' ? gridCls : 'Hypercar') : (gridDetail.activeClass || gridCls), tableKey: `${series}:grid` }
    : { activeClass: gridDetail.activeClass || '' };

  const renderWecTableSelector = (tableKey, curCls) => {
    const isLm = String(curCls).toLowerCase() === 'lmgt3';
    return `
      <div class="flex items-center gap-1.5">
        <button onclick="setTableClass('${tableKey}', 'Hypercar')" class="px-2.5 py-1 rounded-full text-[10px] font-black uppercase transition ${!isLm ? 'bg-[#E30613] text-white shadow' : 'bg-[#0C1438] text-blue-200/70 border border-[#1B2B65]'}">HYPERCAR</button>
        <button onclick="setTableClass('${tableKey}', 'LMGT3')" class="px-2.5 py-1 rounded-full text-[10px] font-black uppercase transition ${isLm ? 'bg-[#009B3A] text-white shadow' : 'bg-[#0C1438] text-blue-200/70 border border-[#1B2B65]'}">LMGT3</button>
      </div>
    `;
  };
  const renderElmsTableSelector = (tableKey, curCls) => {
    const elmsCats = [
      { id: 'LMP2', label: 'LMP2', bg: '#0055A5' },
      { id: 'LMP2 PRO/AM', label: 'LMP2 PRO/AM', bg: '#00A3E0' },
      { id: 'LMP3', label: 'LMP3', bg: '#6A0DAD' },
      { id: 'LMGT3', label: 'LMGT3', bg: '#009B3A' },
    ];
    return `
      <div class="flex flex-wrap items-center gap-1">
        ${elmsCats.map((c) => `
          <button onclick="setTableClass('${tableKey}', '${c.id}')" class="px-2 py-0.5 text-[10px] font-black italic uppercase -skew-x-12 transition ${
            curCls === c.id ? 'text-white shadow' : 'bg-[#0C1438] text-blue-200/70 border border-[#1B2B65]'
          }" style="${curCls === c.id ? `background:${c.bg}` : ''}">
            <span class="inline-block skew-x-12">${c.label}</span>
          </button>
        `).join('')}
      </div>
    `;
  };

  const renderAlmsTableSelector = (tableKey, curCls) => {
    const almsCats = [
      { id: 'Hypercar', label: 'Hypercar', bg: '#E30613' },
      { id: 'LMP2', label: 'LMP2', bg: '#00A3E0' },
      { id: 'LMP3', label: 'LMP3', bg: '#6A0DAD' },
      { id: 'GT', label: 'GT', bg: '#009B3A' },
    ];
    const activeC = curCls && curCls !== 'ALL' ? curCls : 'Hypercar';
    return `
      <div class="flex flex-wrap items-center gap-1">
        ${almsCats.map((c) => `
          <button onclick="setTableClass('${tableKey}', '${c.id}')" class="px-2 py-0.5 rounded-full text-[10px] font-black uppercase transition ${
            activeC === c.id ? 'text-white shadow' : 'bg-[#0C1438] text-blue-200/70 border border-[#1B2B65]'
          }" style="${activeC === c.id ? `background:${c.bg}` : ''}">${c.label}</button>
        `).join('')}
      </div>
    `;
  };

  const drvActiveCls = series === 'alms' ? (driversCls && driversCls !== 'ALL' ? driversCls : 'Hypercar') : (driversDetail.activeClass || activeCls || series.toUpperCase());
  const consActiveCls = consDetail.activeClass || activeCls || series.toUpperCase();
  const drvHeaderRight = series === 'wec'
    ? renderWecTableSelector('wec:drivers', drvActiveCls)
    : series === 'elms'
      ? renderElmsTableSelector('elms:drivers', drvActiveCls)
      : series === 'alms'
        ? renderAlmsTableSelector('alms:drivers', drvActiveCls)
        : `<span class="text-[10px] font-black uppercase px-2 py-0.5 rounded ${tvTheme.badge}">${escapeHtml(drvActiveCls)}</span>`;
  const consHeaderRight = series === 'wec'
    ? renderWecTableSelector('wec:cons', consActiveCls)
    : series === 'elms'
      ? renderElmsTableSelector('elms:cons', consActiveCls)
      : `<span class="text-[10px] font-black uppercase px-2 py-0.5 rounded ${tvTheme.badge}">${escapeHtml(consActiveCls)}</span>`;

  const gtwcPlateStyle = (cls) => {
    const c = String(cls || '').toUpperCase();
    if (c === 'PRO') return 'bg-white text-slate-950 border border-slate-300';
    if (c === 'GOLD') return 'bg-amber-400 text-slate-950';
    if (c === 'SILVER') return 'bg-slate-300 text-slate-950';
    return 'bg-amber-800 text-white';
  };

  let bottomTablesHtml = '';
  const renderGtwcTableSelector = (tableKey, curCls) => {
    const gtwcCats = [
      { id: 'Pro', cls: 'bg-white text-slate-950' },
      { id: 'Gold', cls: 'bg-amber-400 text-slate-950' },
      { id: 'Silver', cls: 'bg-slate-300 text-slate-950' },
      { id: 'Bronze', cls: 'bg-amber-800 text-white' },
    ];
    return `
      <div class="flex flex-wrap items-center gap-1">
        ${gtwcCats.map((c) => `
          <button onclick="setTableClass('${tableKey}', '${c.id}')" class="px-2 py-0.5 rounded text-[10px] font-black uppercase transition ${
            curCls === c.id ? `${c.cls} shadow` : 'bg-zinc-900 text-zinc-400 border border-zinc-700 hover:text-white'
          }">${c.id}</button>
        `).join('')}
      </div>
    `;
  };

  if (series === 'gtwc') {
    bottomTablesHtml = `
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="rounded-3xl bg-zinc-900 border border-zinc-700 overflow-hidden text-white shadow-xl">
          <div class="grid grid-cols-3">
            <div class="col-span-2 bg-[#E30613] px-4 py-2.5 flex items-center gap-2.5">
              <span class="inline-flex items-center px-2 py-1 rounded-lg bg-black shrink-0">${renderUnifiedMotorsportLogo('gtwc', 'h-5 w-auto')}</span>
              <span class="font-black uppercase text-xs tracking-wider">Pilotes / Équipages • M${escapeHtml(ev.rd)}</span>
            </div>
            <div class="bg-white text-slate-950 px-3 py-2.5 flex items-center justify-center font-black uppercase text-xs">
              SRO • ${escapeHtml(drvActiveCls)}
            </div>
          </div>
          <div class="bg-black px-4 py-1.5 flex flex-wrap items-center justify-between gap-2 text-[10px] font-black uppercase text-zinc-300 border-y border-zinc-800">
            ${renderGtwcTableSelector('gtwc:drivers', drvActiveCls)}
            <span class="hidden sm:inline">POS • ÉQUIPAGE • # • PTS</span>
          </div>
          <div class="divide-y divide-zinc-800">
            ${driversDetail.driverStandings.map((d) => `
              <div onclick='openCrewFromCard(${JSON.stringify({ ...d, seriesId: 'gtwc', seriesName: `GTWC ${d.cls || drvActiveCls}`, season, maxRound: Number(ev.rd || 1) }).replace(/'/g, '&#39;')})'
                   class="m3-touch cursor-pointer flex items-center justify-between text-xs hover:bg-white/5">
                <div class="flex items-center min-w-0 flex-1">
                  <span class="w-9 py-3 bg-[#E30613] text-white font-black text-center shrink-0">${d.pos}</span>
                  <span class="w-10 py-2 bg-white flex items-center justify-center shrink-0">${renderConstructorMini(`${d.team || ''} ${d.chassis || ''}`, d.color)}</span>
                  <div class="px-3 py-1.5 min-w-0 flex-1">
                    <p class="font-black uppercase truncate">${escapeHtml(d.team || d.driver || '')}</p>
                    <p class="text-[10px] text-zinc-400 truncate">${escapeHtml(d.crew || '')}</p>
                  </div>
                </div>
                <div class="flex items-center gap-2 pr-3 shrink-0">
                  ${d.car ? `<span class="px-2 py-0.5 rounded font-black text-[11px] ${gtwcPlateStyle(d.cls)}">${escapeHtml(d.car)}</span>` : ''}
                  <span class="font-black tabular-nums w-12 text-right">${d.pts}</span>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="rounded-3xl bg-zinc-900 border border-zinc-700 overflow-hidden text-white shadow-xl">
          <div class="grid grid-cols-3">
            <div class="col-span-2 bg-[#E30613] px-4 py-2.5 flex items-center gap-2.5">
              <span class="inline-flex items-center px-2 py-1 rounded-lg bg-black shrink-0">${renderUnifiedMotorsportLogo('gtwc', 'h-5 w-auto')}</span>
              <span class="font-black uppercase text-xs tracking-wider">Constructeurs • M${escapeHtml(ev.rd)}</span>
            </div>
            <div class="bg-white text-slate-950 px-3 py-2.5 flex items-center justify-center font-black uppercase text-xs">
              SRO • ${escapeHtml(consActiveCls)}
            </div>
          </div>
          <div class="bg-black px-4 py-1.5 flex flex-wrap items-center justify-between gap-2 text-[10px] font-black uppercase text-zinc-300 border-y border-zinc-800">
            ${renderGtwcTableSelector('gtwc:cons', consActiveCls)}
            <span class="hidden sm:inline">POS • MARQUE • PTS</span>
          </div>
          <div class="divide-y divide-zinc-800">
            ${consDetail.constructorStandings.map((c) => `
              <div class="flex items-center justify-between text-xs hover:bg-white/5">
                <div class="flex items-center min-w-0 flex-1">
                  <span class="w-9 py-3 bg-[#E30613] text-white font-black text-center shrink-0">${c.pos}</span>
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
      </div>
    `;
  } else if (series === 'nascar') {
    bottomTablesHtml = `
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div class="rounded-3xl bg-[#0B0E14] border border-slate-800 overflow-hidden text-white shadow-xl">
          <div class="flex items-center justify-between px-4 py-2.5 bg-[#151924] border-b border-slate-800">
            <div class="flex items-center gap-2">
              ${renderUnifiedMotorsportLogo('nascar', 'h-4 w-auto')}
              <span class="font-black text-xs uppercase tracking-wider">Pilotes • Manche ${escapeHtml(ev.rd)}</span>
            </div>
            <span class="px-2 py-0.5 rounded bg-[#FFD659] text-slate-950 font-black text-[10px]">CUP SERIES</span>
          </div>
          <div class="divide-y divide-slate-800/80">
            ${driversDetail.driverStandings.map((d) => {
              const name = d.driver || d.team || '';
              const last = String(name).split(' ').slice(-1)[0].toUpperCase();
              const num = String(d.car || '').replace('#', '');
              const meta = getConstructorMeta(`${d.chassis || ''} ${d.team || ''}`);
              return `
                <div onclick="openAthleteModal('${escapeJsStr(name)}', '${escapeJsStr(d.team || '')}', { series: 'nascar', season: '${escapeJsStr(season)}', maxRound: ${Number(ev.rd || 1)} })"
                     class="m3-touch cursor-pointer px-3 sm:px-4 py-2 flex items-center justify-between gap-2 text-xs hover:bg-white/5 transition">
                  <div class="flex items-center gap-2.5 min-w-0">
                    <span class="w-5 font-black text-center tabular-nums ${d.pos <= 3 ? 'text-[#FFD659]' : 'text-slate-400'}">${d.pos}</span>
                    <span class="w-10 py-0.5 text-center font-black italic text-xs tracking-tighter -skew-x-12 shrink-0 border border-white/30" style="background:${d.color || meta.bg}; color:${d.color === '#EAB308' ? '#0F172A' : '#FFFFFF'}">
                      <span class="inline-block skew-x-12">${escapeHtml(num)}</span>
                    </span>
                    ${renderConstructorMini(`${d.chassis || ''} ${d.team || ''}`, d.color || meta.bg)}
                    <div class="min-w-0">
                      <p class="font-black italic uppercase tracking-wide truncate">${escapeHtml(last)} <span class="text-[10px] font-normal not-italic text-slate-400 hidden sm:inline">• ${escapeHtml(name)}</span></p>
                      <p class="text-[10px] text-slate-400 truncate">${escapeHtml(d.team || '')}</p>
                    </div>
                  </div>
                  <span class="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[#FFD659] font-black tabular-nums shrink-0">${d.pts} pts</span>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        <div class="rounded-3xl bg-[#0B0E14] border border-slate-800 overflow-hidden text-white shadow-xl">
          <div class="flex items-center justify-between px-4 py-2.5 bg-[#151924] border-b border-slate-800">
            <div class="flex items-center gap-2">
              ${renderUnifiedMotorsportLogo('nascar', 'h-4 w-auto')}
              <span class="font-black text-xs uppercase tracking-wider">Constructeurs • Manche ${escapeHtml(ev.rd)}</span>
            </div>
            <span class="px-2 py-0.5 rounded bg-[#FFD659] text-slate-950 font-black text-[10px]">CUP SERIES</span>
          </div>
          <div class="divide-y divide-slate-800/80">
            ${consDetail.constructorStandings.map((c) => `
              <div class="px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2 text-xs hover:bg-white/5 transition">
                <div class="flex items-center gap-2.5 min-w-0">
                  <span class="w-5 font-black text-center tabular-nums ${c.pos <= 3 ? 'text-[#FFD659]' : 'text-slate-400'}">${c.pos}</span>
                  <span class="w-1 h-5 rounded-full shrink-0" style="background:${c.color || '#FFD659'}"></span>
                  ${renderConstructorMini(c.name, c.color)}
                  <span class="font-black uppercase truncate">${escapeHtml(c.name)}</span>
                </div>
                <span class="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[#FFD659] font-black tabular-nums shrink-0">${c.pts} pts</span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  } else {
    const hideConstructors = series === 'elms' || series === 'alms';
    bottomTablesHtml = `
      <div class="grid grid-cols-1 ${hideConstructors ? '' : 'lg:grid-cols-2'} gap-4">
        <div class="rounded-3xl ${tvTheme.card} border overflow-hidden shadow-xl">
          <div class="px-4 py-3 ${tvTheme.header} border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              ${renderUnifiedMotorsportLogo(series, 'h-3.5 w-auto')}
              <span class="font-black text-xs uppercase tracking-wider">Pilotes / Équipages • Manche ${escapeHtml(ev.rd)}</span>
            </div>
            ${drvHeaderRight}
          </div>
          <div class="divide-y divide-white/10">
            ${driversDetail.driverStandings.map((d) => {
              const label = d.driver || d.team || '';
              const clickAttr = isCrewSeries
                ? `openCrewFromCard(${JSON.stringify({ ...d, seriesId: series, seriesName: series.toUpperCase(), season, maxRound: Number(ev.rd || 1) }).replace(/'/g, '&#39;')})`
                : `openAthleteModal('${escapeJsStr(label)}', '${escapeJsStr(d.team || '')}', { series: '${escapeJsStr(series)}', season: '${escapeJsStr(season)}', maxRound: ${Number(ev.rd || 1)} })`;
              return `
                <div onclick='${clickAttr}' class="cursor-pointer px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2 text-xs hover:bg-white/5">
                  <div class="flex items-center gap-2.5 min-w-0">
                    <span class="w-5 font-black tabular-nums ${d.pos <= 3 ? 'text-amber-400' : 'text-slate-400'}">${d.pos}</span>
                    <span class="w-1 h-5 rounded-full shrink-0" style="background:${d.color || tvTheme.accent}"></span>
                    ${renderConstructorMini(`${d.team || ''} ${d.chassis || ''}`, d.color)}
                    <div class="min-w-0">
                      <p class="font-bold truncate">${d.car ? `${escapeHtml(d.car)} ` : ''}${escapeHtml(label)}</p>
                      ${d.crew ? `<p class="text-[10px] ${tvTheme.sub} truncate">${escapeHtml(d.crew)}</p>` : ''}
                    </div>
                  </div>
                  <span class="px-2 py-0.5 rounded bg-black/30 border border-white/10 font-black tabular-nums shrink-0">${d.pts} pts</span>
                </div>
              `;
            }).join('')}
          </div>
        </div>

        ${!hideConstructors ? `
        <div class="rounded-3xl ${tvTheme.card} border overflow-hidden shadow-xl">
          <div class="px-4 py-3 ${tvTheme.header} border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              ${renderUnifiedMotorsportLogo(series, 'h-3.5 w-auto')}
              <span class="font-black text-xs uppercase tracking-wider">Constructeurs • Manche ${escapeHtml(ev.rd)}</span>
            </div>
            ${consHeaderRight}
          </div>
          <div class="divide-y divide-white/10">
            ${consDetail.constructorStandings.map((c) => `
              <div class="px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2 text-xs">
                <div class="flex items-center gap-2.5 min-w-0">
                  <span class="w-5 font-black tabular-nums ${c.pos <= 3 ? 'text-amber-400' : 'text-slate-400'}">${c.pos}</span>
                  <span class="w-1 h-5 rounded-full shrink-0" style="background:${c.color || tvTheme.accent}"></span>
                  ${renderConstructorMini(c.name, c.color)}
                  <span class="font-bold truncate">${escapeHtml(c.name)}</span>
                </div>
                <span class="px-2 py-0.5 rounded bg-black/30 border border-white/10 font-black tabular-nums shrink-0">${c.pts} pts</span>
              </div>
            `).join('')}
          </div>
        </div>
        ` : ''}
      </div>
    `;
  }

  const owecSessionTabsHtml = (detailData?.source === 'openwec' && Array.isArray(detailData.sessions) && detailData.sessions.length > 1) ? `
    <div class="flex flex-wrap items-center gap-1.5">
      <span class="text-[10px] font-black uppercase text-slate-400 mr-1">Séance :</span>
      ${detailData.sessions.map((s) => `
        <button onclick="switchOpenWecSession('${escapeJsStr(s.id)}')" class="m3-touch px-3 py-1 rounded-full text-[11px] font-black transition ${
          String(detailData.sessionId) === String(s.id)
            ? tvTheme.badge
            : 'bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark text-slate-600 dark:text-slate-300 hover:border-blue-500'
        }">${escapeHtml(s.label)}</button>
      `).join('')}
    </div>
  ` : '';

  const isOwecSeries = ['wec', 'imsa', 'elms', 'alms'].includes(series);
  const hasOwecKey = Boolean((state.apiConfig.openwecKey || '').trim());
  let owecDiagHtml = '';
  if (isOwecSeries && detailData?.source !== 'openwec') {
    const st = state.openwecLastStatus;
    const reason = !hasOwecKey
      ? 'Clé API OpenWEC non renseignée (Paramètres → OpenWEC API).'
      : st && !st.ok
        ? `OpenWEC : ${st.error || `HTTP ${st.status}`}${st.via ? ` (${st.via})` : ''}`
        : `Aucune donnée OpenWEC disponible pour cette manche (${season}). Affichage des données locales.`;
    owecDiagHtml = `
      <div class="px-3.5 py-2.5 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span class="font-bold text-amber-300">ℹ ${escapeHtml(reason)}</span>
        <div class="flex items-center gap-2">
          ${!hasOwecKey ? `<button onclick="setView('settings')" class="px-2.5 py-1 rounded-full bg-amber-500 text-slate-950 font-black text-[10px]">Configurer la clé</button>` : `<button onclick="refreshAutoHub()" class="px-2.5 py-1 rounded-full bg-slate-800 text-white font-bold text-[10px]">Réessayer OpenWEC</button>`}
        </div>
      </div>
    `;
  }

  return `
    <div class="space-y-5">
      ${headerHtml}
      ${owecDiagHtml}
      ${owecSessionTabsHtml}
      ${classTabsHtml}

      ${effectiveTimeline.length > 0 ? `
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div class="lg:col-span-2">
            ${renderSeriesStartingGrid(series, effectiveGrid, season, ev.rd, gridOptions)}
          </div>
          <div class="rounded-3xl ${tvTheme.card} border p-4 space-y-3">
            <h3 class="font-black text-xs uppercase tracking-wider text-slate-300 border-b border-slate-800 pb-2">Timeline — Moments Clés</h3>
            <div class="relative pl-5 space-y-3 before:content-[''] before:absolute before:left-1.5 before:top-1 before:bottom-1 before:w-0.5 before:bg-slate-700">
              ${effectiveTimeline.map((t) => `
                <div class="relative">
                  <span class="absolute -left-[18px] top-1 w-2.5 h-2.5 rounded-full ${flagColor(t.flag)} ring-2 ring-[#111319]"></span>
                  <p class="text-[10px] font-black text-blue-400 uppercase">${escapeHtml(t.lap)}</p>
                  <p class="text-xs text-slate-200 leading-snug">${escapeHtml(t.text)}</p>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      ` : renderSeriesStartingGrid(series, effectiveGrid, season, ev.rd, gridOptions)}

      ${arrivalHtml}

      ${stintsHtml}

      ${bottomTablesHtml}
    </div>
  `;
}
