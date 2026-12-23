import { clearAllCache, getCacheStats } from '../core/cache.js';
import { saveApiConfig, state } from '../core/state.js';
import { escapeHtml, showToast } from '../core/utils.js?v=41';
import { checkApiSportsStatus } from '../providers/api-sports.js';
import { testSportsApiProKey } from '../providers/darts.js';

export async function renderSettings() {
  const container = document.getElementById('view-settings');
  if (!container) return;

  const stats = await getCacheStats();
  const cfg = state.apiConfig;
  const q = state.quota;
  const quotaPct = (q && q.limit) ? Math.min(100, Math.round((q.current / q.limit) * 100)) : 0;

  const keyFields = [
    {
      id: 'cfg-apisports',
      key: 'apiSportsKey',
      label: 'API-Sports (National 1, Pro D2, StarLigue, Betclic Élite, Ligue Magnus, Compos/H2H)',
      placeholder: 'Clé x-apisports-key...',
      link: 'https://dashboard.api-football.com/',
      hint: '100 req/jour gratuites par sport',
    },
    {
      id: 'cfg-balldontlie',
      key: 'balldontlieKey',
      label: 'BALLDONTLIE (NBA, NFL, MLB, NHL, Tennis, Golf, Esport)',
      placeholder: 'Clé API BALLDONTLIE...',
      link: 'https://app.balldontlie.io/signup',
      hint: 'Palier gratuit 5 req/min',
    },
    {
      id: 'cfg-footballdata',
      key: 'footballDataKey',
      label: 'Football-Data.org (Classements & calendriers 12 grandes ligues)',
      placeholder: 'Token X-Auth-Token...',
      link: 'https://www.football-data.org/client/register',
      hint: 'Gratuit à vie (10 req/min)',
    },
    {
      id: 'cfg-livetennis',
      key: 'liveTennisKey',
      label: 'Live Tennis API (ATP, WTA, Challenger, ITF)',
      placeholder: 'Bearer token Live Tennis...',
      link: 'https://livetennisapi.com/subscribe/free',
      hint: '100 req/jour gratuites',
    },
    {
      id: 'cfg-mma',
      key: 'mmaKey',
      label: 'Big Balls Sports Data (UFC & MMA)',
      placeholder: 'Bearer token MMA...',
      link: 'https://bigballsdata.com/mma-api',
      hint: '1 000 req/jour gratuites',
    },
    {
      id: 'cfg-pandascore',
      key: 'pandascoreKey',
      label: 'PandaScore (CS2, LoL, Valorant, Dota 2)',
      placeholder: 'Token PandaScore...',
      link: 'https://pandascore.co/',
      hint: 'Jusqu\'à 1 000 req/heure gratuites',
    },
    {
      id: 'cfg-openwec-key',
      key: 'openwecKey',
      label: 'OpenWEC API (WEC, ELMS, ALMS, IMSA — chronométrage & résultats)',
      placeholder: 'Clé API OpenWEC (optionnelle)...',
      link: 'https://api.openwec.com/docs',
      hint: 'Optionnel — MotoDB actif par défaut pour le WEC',
    },
    {
      id: 'cfg-wecapi',
      key: 'wecApiKey',
      label: 'WEC API — Blacktop (ocblacktop.com)',
      placeholder: 'Clé API Blacktop WEC...',
      link: 'https://ocblacktop.com/',
      hint: 'Données FIA WEC Blacktop (optionnel)',
    },
    {
      id: 'cfg-sportsapipro',
      key: 'sportsApiProKey',
      label: 'SportsAPI Pro — Darts V2 (Fléchettes PDC en direct, 180s, moy. 3 fléchettes)',
      placeholder: 'Clé x-api-key SportsAPI Pro...',
      link: 'https://sportsapipro.com/docs/api-reference/darts-v2/overview',
      hint: '100 req/jour gratuites (optionnel — TheSportsDB actif par défaut)',
    },
  ];

  container.innerHTML = `
    <div class="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 class="text-xl font-black">Paramètres</h1>
        <p class="text-xs text-slate-500">Gestion des connecteurs de données, préférences, cache local et installation PWA</p>
      </div>

      <!-- Préférences générales -->
      <div class="p-5 rounded-3xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark space-y-4">
        <h2 class="font-black text-sm flex items-center gap-2"><span class="material-symbols-outlined text-blue-500">tune</span>Préférences &amp; Interface</h2>
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button onclick="toggleTheme()" class="m3-touch p-3.5 rounded-2xl bg-m3-bgLight dark:bg-m3-surfaceHighDark border border-m3-outlineLight dark:border-m3-outlineDark flex items-center justify-between text-xs font-bold">
            <span>Thème Clair / Sombre</span>
            <span class="material-symbols-outlined text-[18px]">contrast</span>
          </button>
          <button onclick="openInstallModal()" class="m3-touch p-3.5 rounded-2xl bg-m3-bgLight dark:bg-m3-surfaceHighDark border border-m3-outlineLight dark:border-m3-outlineDark flex items-center justify-between text-xs font-bold">
            <span>Installer sur tablette / mobile (PWA)</span>
            <span class="material-symbols-outlined text-[18px] text-blue-500">install_mobile</span>
          </button>
        </div>

        <div class="space-y-2 pt-1">
          <label class="flex items-center gap-2 text-xs font-semibold cursor-pointer">
            <input id="cfg-auto-fb" type="checkbox" ${cfg.autoDailyFootball ? 'checked' : ''} />
            Charger automatiquement les matchs Football avec clé (si configurée)
          </label>
          <label class="flex items-center gap-2 text-xs font-semibold cursor-pointer">
            <input id="cfg-auto-other" type="checkbox" ${cfg.autoDailyOthers ? 'checked' : ''} />
            Charger automatiquement Basket/Rugby/Handball/Volley/Hockey avec clé (consomme plus de quota)
          </label>
        </div>
      </div>

      <!-- Cache IndexedDB & Quota -->
      <div class="p-5 rounded-3xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <h2 class="font-black text-sm flex items-center gap-2"><span class="material-symbols-outlined text-emerald-500">storage</span>Cache Local (IndexedDB) &amp; Quota</h2>
          <button onclick="clearAppCache()" class="m3-touch px-3.5 py-1.5 rounded-full bg-red-500/15 text-red-500 text-xs font-bold hover:bg-red-500/25">Vider le cache (${stats.count} entrées)</button>
        </div>
        <p class="text-xs text-slate-500">Le cache IndexedDB stocke les calendriers, classements et résultats localement pour accélérer la navigation et économiser vos quotas quotidiens.</p>
        ${q ? `
          <div class="p-3.5 rounded-2xl bg-m3-bgLight dark:bg-m3-surfaceHighDark border border-m3-outlineLight dark:border-m3-outlineDark space-y-1.5">
            <div class="flex justify-between text-xs font-bold">
              <span>Quota du jour (${escapeHtml(q.plan)})</span>
              <span class="tabular-nums">${q.current} / ${q.limit} requêtes</span>
            </div>
            <div class="h-2 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div class="h-full bg-emerald-500" style="width:${quotaPct}%"></div>
            </div>
          </div>
        ` : ''}
      </div>

      <!-- Gestionnaire de Clés API -->
      <div class="p-5 rounded-3xl bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark space-y-4">
        <div>
          <h2 class="font-black text-sm flex items-center gap-2"><span class="material-symbols-outlined text-amber-500">key</span>Connecteurs &amp; Clés API (Optionnels)</h2>
          <p class="text-xs text-slate-500 mt-1">L'application fonctionne sans aucune clé grâce aux flux publics gratuits (ESPN, OpenF1, Jolpica, OpenWEC sans clé, IBU, MLB, NHL). Ajoutez vos clés gratuites ci-dessous pour débloquer davantage de compétitions françaises (National 1, Pro D2, StarLigue) et de statistiques.</p>
        </div>

        <div class="p-3.5 rounded-2xl bg-m3-bgLight dark:bg-m3-surfaceHighDark border border-m3-outlineLight dark:border-m3-outlineDark space-y-1.5">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <label for="cfg-worker-url" class="text-xs font-bold flex items-center gap-1.5"><span class="material-symbols-outlined text-[16px] text-sky-500">cloud_sync</span>URL Relais Cloudflare Worker (Biathlon IBU, Fléchettes PDC, RSS, OpenWEC)</label>
            <span class="text-[11px] font-bold text-sky-500">Gratuit (100 000 req/jour)</span>
          </div>
          <input id="cfg-worker-url" name="sp_workerUrl" type="url" autocomplete="off" spellcheck="false" value="${escapeHtml(cfg.workerUrl || '')}" placeholder="https://mon-relais.workers.dev"
            class="w-full px-3.5 py-2.5 rounded-2xl text-xs bg-m3-surfaceLight dark:bg-m3-surfaceDark border border-m3-outlineLight dark:border-m3-outlineDark focus:border-blue-500 focus:outline-none" />
        </div>

        <div class="space-y-4">
          ${keyFields.map((f) => `
            <div class="space-y-1">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <label for="${f.id}" class="text-xs font-bold">${escapeHtml(f.label)}</label>
                <a href="${f.link}" target="_blank" rel="noopener noreferrer" class="text-[11px] font-bold text-blue-500 hover:underline">${escapeHtml(f.hint)} ↗</a>
              </div>
              <div class="relative flex items-center">
                <input id="${f.id}" name="sp_${f.key}" type="password" autocomplete="off" data-lpignore="true" spellcheck="false" value="${escapeHtml(cfg[f.key] || '')}" placeholder="${escapeHtml(f.placeholder)}"
                  class="w-full pl-3.5 pr-10 py-2.5 rounded-2xl text-xs bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark border border-m3-outlineLight dark:border-m3-outlineDark focus:border-blue-500 focus:outline-none" />
                <button type="button" onclick="const el=document.getElementById('${f.id}');const ic=this.querySelector('span');if(el.type==='password'){el.type='text';ic.textContent='visibility_off';}else{el.type='password';ic.textContent='visibility';}"
                  class="absolute right-2 p-1 text-slate-400 hover:text-slate-200" title="Afficher / Masquer">
                  <span class="material-symbols-outlined text-[18px]">visibility</span>
                </button>
              </div>
            </div>
          `).join('')}
        </div>

        <div class="flex flex-wrap items-center justify-end gap-2 pt-2">
          <button onclick="saveSettingsForm(true)" class="m3-touch px-4 py-2.5 rounded-full bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark text-xs font-bold">Enregistrer &amp; Tester</button>
          <button onclick="saveSettingsForm(false)" class="m3-touch px-5 py-2.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-xs font-extrabold">Enregistrer les paramètres</button>
        </div>
      </div>
    </div>
  `;
}

const cleanKey = (id) => (document.getElementById(id)?.value || '').trim().replace(/^["']|["']$/g, '').replace(/^Bearer\s+/i, '').trim();

export async function saveSettingsForm(testKey = false) {
  const prevSap = state.apiConfig.sportsApiProKey || '';
  const prevApi = state.apiConfig.apiSportsKey || '';
  const prevWorker = state.apiConfig.workerUrl || '';
  const prevOwec = state.apiConfig.openwecKey || '';
  const rawWorker = (document.getElementById('cfg-worker-url')?.value || '').trim().replace(/\/+$/, '');
  state.apiConfig = {
    ...state.apiConfig,
    workerUrl: rawWorker,
    openwecKey: cleanKey('cfg-openwec-key'),
    apiSportsKey: cleanKey('cfg-apisports'),
    balldontlieKey: cleanKey('cfg-balldontlie'),
    footballDataKey: cleanKey('cfg-footballdata'),
    liveTennisKey: cleanKey('cfg-livetennis'),
    mmaKey: cleanKey('cfg-mma'),
    pandascoreKey: cleanKey('cfg-pandascore'),
    wecApiKey: cleanKey('cfg-wecapi'),
    sportsApiProKey: cleanKey('cfg-sportsapipro'),
    autoDailyFootball: Boolean(document.getElementById('cfg-auto-fb')?.checked),
    autoDailyOthers: Boolean(document.getElementById('cfg-auto-other')?.checked),
  };
  saveApiConfig(state.apiConfig);

  // Réinitialiser le cache en mémoire dès qu'une clé change
  if (prevSap !== state.apiConfig.sportsApiProKey || prevApi !== state.apiConfig.apiSportsKey || prevWorker !== state.apiConfig.workerUrl || prevOwec !== state.apiConfig.openwecKey) {
    state.winterData = { biathlon: null, alpine: null };
    await clearAllCache();
    state.eventsByDate = {};
    state.detailCache = {};
    state.standingsCache = {};
    state.liveEvents = [];
    state.liveLoadedAt = 0;
  }

  if (testKey) {
    const msgs = [];
    if (state.apiConfig.workerUrl) {
      try {
        const wr = await fetch(`${state.apiConfig.workerUrl}/health`);
        if (wr.ok) {
          const wj = await wr.json();
          msgs.push(`Relais Worker OK (v${wj.version || 2})`);
        } else {
          msgs.push(`Relais Worker : HTTP ${wr.status}`);
        }
      } catch {
        msgs.push('Relais Worker : inaccessible');
      }
    }
    if (state.apiConfig.apiSportsKey) {
      const q = await checkApiSportsStatus(false);
      msgs.push(q ? `API-Sports OK (${q.current}/${q.limit})` : `API-Sports : ${state.lastApiStatusError || 'clé invalide'}`);
    }
    if (state.apiConfig.sportsApiProKey) {
      const sap = await testSportsApiProKey(state.apiConfig.sportsApiProKey);
      msgs.push(sap.ok ? `SportsAPI Pro OK (${sap.liveCount} direct)` : `SportsAPI Pro : ${sap.error}`);
    }
    if (state.apiConfig.openwecKey) {
      const ow = await testOpenWecConnection();
      msgs.push(ow.ok ? `OpenWEC OK (${ow.seriesCount} séries via ${ow.via})` : `OpenWEC : ${ow.error}`);
    }
    showToast(msgs.length ? msgs.join(' • ') : 'Paramètres enregistrés');
  } else {
    showToast('Paramètres enregistrés & flux actualisés');
  }
  renderSettings();
}

export async function clearAppCache() {
  await clearAllCache();
  state.eventsByDate = {};
  state.detailCache = {};
  state.standingsCache = {};
  state.expCache = {};
  state.calCache = {};
  showToast('Cache local vidé');
  renderSettings();
}
