import { state } from '../core/state.js';
import { escapeHtml, escapeJsStr, formatRelativeTime } from '../core/utils.js';
import { getActiveNewsChannels } from '../providers/rss.js';

export function renderNews() {
  const container = document.getElementById('view-news');
  if (!container) return;

  const channels = getActiveNewsChannels();
  const hasFilter = state.newsSelectedSources.size > 0;
  const filtered = state.newsItems.filter((a) => !hasFilter || state.newsSelectedSources.has(a.sourceId));
  const selected = filtered.find((a) => a.id === state.newsSelectedId) || filtered[0] || null;

  container.innerHTML = `
    <div class="flex-1 flex flex-col min-h-0 overflow-hidden">
      <div class="shrink-0 p-3 sm:p-4 border-b border-m3-outlineLight dark:border-m3-outlineDark bg-m3-surfaceLight/80 dark:bg-m3-surfaceDark/80 space-y-2.5">
        <div class="flex items-center justify-between gap-2">
          <div>
            <h1 class="font-black text-base">Actualités Sportives FR</h1>
            <p class="text-[11px] text-slate-500">${filtered.length} article(s)</p>
          </div>
          <button onclick="refreshNews()" class="m3-touch px-3 py-1.5 rounded-full bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark text-xs font-bold flex items-center gap-1">
            <span class="material-symbols-outlined text-[16px]">refresh</span>Actualiser
          </button>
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
        <div id="news-list-pane" class="w-full md:w-[390px] lg:w-[430px] shrink-0 overflow-y-auto m3-scroll p-3 space-y-2.5 border-r border-m3-outlineLight dark:border-m3-outlineDark pb-24 md:pb-6">
          ${filtered.length === 0 ? `<p class="text-xs text-slate-500 p-4 text-center">${state.isLoadingNews ? 'Chargement des actualités...' : 'Aucun article disponible.'}</p>` : filtered.map((art) => {
            const active = selected && selected.id === art.id;
            return `
              <div onclick="selectNewsItem('${escapeJsStr(art.id)}', true)" class="m3-touch cursor-pointer p-3 rounded-2xl border flex gap-3 ${
                active ? 'bg-blue-600/10 border-blue-500' : 'bg-m3-surfaceLight dark:bg-m3-surfaceDark border-m3-outlineLight dark:border-m3-outlineDark'
              }">
                ${art.image ? `<img src="${escapeHtml(art.image)}" alt="" class="w-16 h-16 rounded-xl object-cover shrink-0" onerror="this.style.display='none'" />` : ''}
                <div class="min-w-0 flex-1 space-y-1">
                  <span class="text-[10px] font-black uppercase" style="color:${art.color}">${escapeHtml(art.sourceName)}</span>
                  <p class="font-bold text-xs leading-snug line-clamp-2">${escapeHtml(art.title)}</p>
                  <p class="text-[10px] text-slate-400">${formatRelativeTime(art.pubTime)}</p>
                </div>
              </div>
            `;
          }).join('')}
        </div>

        <div id="news-reader-pane" class="hidden md:flex flex-1 overflow-y-auto m3-scroll p-6 bg-m3-surfaceLight dark:bg-m3-surfaceDark pb-24 md:pb-6">
          ${selected ? `
            <div class="max-w-2xl mx-auto space-y-4 w-full">
              <button onclick="closeMobileNewsReader()" class="md:hidden px-3 py-1.5 rounded-full bg-m3-surfaceHighLight dark:bg-m3-surfaceHighDark text-xs font-bold">← Retour</button>
              <span class="inline-block px-2.5 py-1 rounded-full text-[10px] font-black text-white" style="background:${selected.color}">${escapeHtml(selected.sourceName)}</span>
              <h2 class="text-xl font-black leading-tight">${escapeHtml(selected.title)}</h2>
              <p class="text-xs text-slate-400">${formatRelativeTime(selected.pubTime)}</p>
              ${selected.image ? `<img src="${escapeHtml(selected.image)}" alt="" class="w-full max-h-80 object-cover rounded-3xl" onerror="this.style.display='none'" />` : ''}
              <p class="text-sm leading-relaxed text-slate-700 dark:text-slate-300">${escapeHtml(selected.content || selected.summary)}</p>
              <a href="${escapeHtml(selected.link)}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold">
                Lire l'article complet <span class="material-symbols-outlined text-[16px]">open_in_new</span>
              </a>
            </div>
          ` : `<p class="text-xs text-slate-500 m-auto">Sélectionnez un article pour le lire.</p>`}
        </div>
      </div>
    </div>
  `;
}
