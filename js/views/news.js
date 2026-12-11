import { state } from '../core/state.js';
import { escapeHtml, escapeJsStr, formatRelativeTime } from '../core/utils.js';
import { getActiveNewsChannels, isEnglishArticle } from '../providers/rss.js';

function getDisplayArticle(art) {
  const tr = state.newsTranslations?.[art.id];
  if (tr && tr.active) {
    return {
      ...art,
      displayTitle: tr.title || art.title,
      displaySummary: tr.summary || art.summary,
      displayContent: tr.content || art.content || art.summary,
      isTranslated: true,
    };
  }
  return {
    ...art,
    displayTitle: art.title,
    displaySummary: art.summary,
    displayContent: art.content || art.summary,
    isTranslated: false,
  };
}

function getProvenanceLabel(art) {
  const pub = art.publisher || art.sourceName || 'Source';
  const dom = art.domain ? ` • ${art.domain}` : '';
  return `${pub}${dom}`;
}

export function renderNews() {
  const container = document.getElementById('view-news');
  if (!container) return;

  const channels = getActiveNewsChannels();
  const hasFilter = state.newsSelectedSources.size > 0;
  const filtered = state.newsItems.filter((a) => !hasFilter || state.newsSelectedSources.has(a.sourceId));
  const rawSelected = filtered.find((a) => a.id === state.newsSelectedId) || filtered[0] || null;
  const selected = rawSelected ? getDisplayArticle(rawSelected) : null;
  const hasEnglishItems = filtered.some(isEnglishArticle);

  container.innerHTML = `
    <div class="flex-1 flex flex-col min-h-0 overflow-hidden">
      <div class="shrink-0 p-3 sm:p-4 border-b border-m3-outlineLight dark:border-m3-outlineDark bg-m3-surfaceLight/80 dark:bg-m3-surfaceDark/80 space-y-2.5">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h1 class="font-black text-base">Actualités Sportives</h1>
            <p class="text-[11px] text-slate-500">${filtered.length} article(s)</p>
          </div>
          <div class="flex items-center gap-2">
            ${hasEnglishItems ? `
              <button onclick="translateAllNews()" ${state.newsBatchTranslating ? 'disabled' : ''} class="m3-touch px-3 py-1.5 rounded-full bg-indigo-600/15 hover:bg-indigo-600/25 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30 text-xs font-bold flex items-center gap-1.5 disabled:opacity-60">
                <span class="material-symbols-outlined text-[16px]">translate</span>
                ${state.newsBatchTranslating ? 'Traduction...' : 'Traduire EN → FR'}
              </button>
            ` : ''}
            <button onclick="refreshNews()" class="m3-touch px-3 py-1.5 rounded-full bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark text-xs font-bold flex items-center gap-1">
              <span class="material-symbols-outlined text-[16px]">refresh</span>Actualiser
            </button>
          </div>
        </div>
        <div class="flex items-center gap-1.5 overflow-x-auto m3-hscroll pb-1">
          <button onclick="clearNewsFilter()" class="m3-touch shrink-0 px-3 py-1.5 rounded-full text-xs font-bold ${!hasFilter ? 'bg-blue-600 text-white' : 'bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark text-slate-600 dark:text-slate-300'}">Toutes</button>
          ${channels.map((f) => {
            const active = state.newsSelectedSources.has(f.id);
            return `
              <button onclick="toggleNewsSource('${f.id}')" class="m3-touch shrink-0 px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1 ${
                active ? 'text-white' : 'bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark text-slate-600 dark:text-slate-300'
              }" style="${active ? `background:${f.color}` : ''}">
                <span class="material-symbols-outlined text-[14px]">${f.icon}</span>${escapeHtml(f.name)}
              </button>
            `;
          }).join('')}
        </div>
      </div>

      <div class="flex-1 flex min-h-0 overflow-hidden">
        <div id="news-list-pane" class="w-full md:w-[390px] lg:w-[440px] shrink-0 overflow-y-auto m3-scroll p-3 space-y-2.5 border-r border-m3-outlineLight dark:border-m3-outlineDark pb-24 md:pb-6">
          ${filtered.length === 0 ? `<p class="text-xs text-slate-500 p-4 text-center">${state.isLoadingNews ? 'Chargement des actualités...' : 'Aucun article disponible.'}</p>` : filtered.map((rawArt) => {
            const art = getDisplayArticle(rawArt);
            const active = selected && selected.id === art.id;
            const isEn = isEnglishArticle(art);
            const isTranslating = state.newsTranslatingIds.has(art.id);
            return `
              <div onclick="selectNewsItem('${escapeJsStr(art.id)}', true)" class="m3-touch cursor-pointer p-3 rounded-2xl border flex gap-3 ${
                active ? 'bg-blue-600/10 border-blue-500' : 'bg-m3-surfaceLight dark:bg-m3-surfaceDark border-m3-outlineLight dark:border-m3-outlineDark'
              }">
                ${art.image ? `<img src="${escapeHtml(art.image)}" alt="" class="w-16 h-16 rounded-xl object-cover shrink-0" onerror="this.style.display='none'" />` : ''}
                <div class="min-w-0 flex-1 space-y-1.5">
                  <div class="flex items-center justify-between gap-2">
                    <span class="text-[10px] font-black uppercase truncate" style="color:${art.color}">${escapeHtml(art.sourceName)}</span>
                    ${art.isTranslated ? `<span class="px-1.5 py-0.5 rounded bg-indigo-500/15 text-indigo-500 text-[9px] font-black shrink-0">FR</span>` : (isEn ? `<span class="px-1.5 py-0.5 rounded bg-slate-500/15 text-slate-400 text-[9px] font-bold shrink-0">EN</span>` : '')}
                  </div>
                  <p class="font-bold text-xs leading-snug line-clamp-2">${escapeHtml(art.displayTitle)}</p>
                  <div class="flex items-center justify-between gap-2 pt-0.5">
                    <span class="text-[10px] text-slate-500 dark:text-slate-400 truncate flex items-center gap-1">
                      <span class="material-symbols-outlined text-[12px]">public</span>
                      ${escapeHtml(getProvenanceLabel(art))} • ${formatRelativeTime(art.pubTime)}
                    </span>
                    ${isEn ? `
                      <button onclick="event.stopPropagation(); translateNewsItem('${escapeJsStr(art.id)}')" class="shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        art.isTranslated ? 'bg-slate-500/15 text-slate-500 hover:bg-slate-500/25' : 'bg-indigo-600/15 text-indigo-500 hover:bg-indigo-600/25'
                      }">
                        ${isTranslating ? '...' : (art.isTranslated ? 'Voir VO' : 'Traduire FR')}
                      </button>
                    ` : ''}
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <div id="news-reader-pane" class="hidden md:flex flex-1 overflow-y-auto m3-scroll p-6 bg-m3-surfaceLight dark:bg-m3-surfaceDark pb-24 md:pb-6">
          ${selected ? `
            <div class="max-w-2xl mx-auto space-y-4 w-full">
              <button onclick="closeMobileNewsReader()" class="md:hidden px-3 py-1.5 rounded-full bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark text-xs font-bold">← Retour</button>
              <div class="flex flex-wrap items-center justify-between gap-2">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="inline-block px-2.5 py-1 rounded-full text-[10px] font-black text-white" style="background:${selected.color}">${escapeHtml(selected.sourceName)}</span>
                  <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark text-slate-600 dark:text-slate-300">
                    <span class="material-symbols-outlined text-[13px]">public</span>
                    Provenance : ${escapeHtml(getProvenanceLabel(selected))}
                  </span>
                </div>
                ${isEnglishArticle(selected) ? `
                  <button onclick="translateNewsItem('${escapeJsStr(selected.id)}')" class="m3-touch px-3 py-1.5 rounded-full bg-indigo-600/15 hover:bg-indigo-600/25 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30 text-xs font-bold flex items-center gap-1.5">
                    <span class="material-symbols-outlined text-[15px]">translate</span>
                    ${state.newsTranslatingIds.has(selected.id) ? 'Traduction...' : (selected.isTranslated ? 'Afficher l\'original (EN)' : 'Traduire en français')}
                  </button>
                ` : ''}
              </div>
              <h2 class="text-xl font-black leading-tight">${escapeHtml(selected.displayTitle)}</h2>
              <p class="text-xs text-slate-400">${formatRelativeTime(selected.pubTime)}${selected.isTranslated ? ' • Traduit automatiquement en français' : ''}</p>
              ${selected.image ? `<img src="${escapeHtml(selected.image)}" alt="" class="w-full max-h-80 object-cover rounded-3xl" onerror="this.style.display='none'" />` : ''}
              <p class="text-sm leading-relaxed text-slate-700 dark:text-slate-300">${escapeHtml(selected.displayContent)}</p>
              <a href="${escapeHtml(selected.link)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold">
                Lire sur ${escapeHtml(selected.publisher || selected.domain || 'le site source')} <span class="material-symbols-outlined text-[16px]">open_in_new</span>
              </a>
            </div>
          ` : `<p class="text-xs text-slate-500 m-auto">Sélectionnez un article pour le lire.</p>`}
        </div>
      </div>
    </div>
  `;
}
