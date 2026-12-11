import { getCache, setCache } from '../core/cache.js';
import { state } from '../core/state.js';
import { stripHtmlText } from '../core/utils.js';

export const NEWS_CHANNELS = [
  { id: 'news-foot',   name: 'Football',       path: 'soccer/fra.1',    color: '#22C55E', icon: 'sports_soccer' },
  { id: 'news-ucl',    name: 'Europe / UCL',   path: 'soccer/uefa.champions', color: '#16A34A', icon: 'public' },
  { id: 'news-f1',     name: 'Formule 1',      path: 'racing/f1',       color: '#EF4444', icon: 'sports_motorsports' },
  { id: 'news-rugby',  name: 'Rugby',          path: 'rugby/270559',    color: '#10B981', icon: 'sports_rugby' },
  { id: 'news-nba',    name: 'Basket / NBA',   path: 'basketball/nba',  color: '#F97316', icon: 'sports_basketball' },
  { id: 'news-tennis', name: 'Tennis ATP/WTA', path: 'tennis/atp',      color: '#84CC16', icon: 'sports_tennis' },
  { id: 'news-nhl',    name: 'Hockey NHL',     path: 'hockey/nhl',      color: '#3B82F6', icon: 'sports_hockey' },
  { id: 'news-mma',    name: 'Combat / UFC',   path: 'mma/ufc',         color: '#DC2626', icon: 'sports_mma' },
  { id: 'news-golf',   name: 'Golf PGA',       path: 'golf/pga',        color: '#059669', icon: 'sports_golf' },
];

export const RSS_FEEDS = NEWS_CHANNELS;

async function fetchNewsChannel(ch) {
  try {
    const res = await fetch(`https://site.api.espn.com/apis/site/v2/sports/${ch.path}/news?limit=10`);
    if (!res.ok) return [];
    const data = await res.json();
    return (data.articles || []).map((art, idx) => ({
      id: `${ch.id}:${art.id || idx}`,
      sourceId: ch.id,
      sourceName: ch.name,
      color: ch.color,
      icon: ch.icon,
      title: stripHtmlText(art.headline || 'Actualité'),
      link: art.links?.web?.href || '#',
      pubDate: art.published || '',
      pubTime: art.published ? (new Date(art.published).getTime() || Date.now()) : Date.now(),
      summary: stripHtmlText(art.description || '').slice(0, 260),
      content: stripHtmlText(art.description || ''),
      image: art.images?.[0]?.url || '',
    }));
  } catch {
    return [];
  }
}

export async function loadAllNews(force = false) {
  const cacheId = 'news:all_v1';
  if (!force) {
    if (state.newsItems.length > 0 && (Date.now() - state.newsLoadedAt) < 300000) return;
    const cached = await getCache(cacheId);
    if (cached && Array.isArray(cached) && cached.length > 0) {
      state.newsItems = cached;
      state.newsLoadedAt = Date.now();
      if (!state.newsSelectedId) state.newsSelectedId = cached[0].id;
      return;
    }
  }

  state.isLoadingNews = true;
  const results = await Promise.allSettled(NEWS_CHANNELS.map(fetchNewsChannel));
  const merged = [];
  const seenTitles = new Set();

  results.forEach((r) => {
    if (r.status === 'fulfilled' && Array.isArray(r.value)) {
      r.value.forEach((art) => {
        const key = art.title.toLowerCase().slice(0, 48);
        if (!key || seenTitles.has(key)) return;
        seenTitles.add(key);
        merged.push(art);
      });
    }
  });

  merged.sort((a, b) => (b.pubTime || 0) - (a.pubTime || 0));
  state.newsItems = merged;
  state.newsLoadedAt = Date.now();
  state.isLoadingNews = false;
  if (merged.length > 0) {
    await setCache(cacheId, merged, 600000);
    if (!state.newsSelectedId) state.newsSelectedId = merged[0].id;
  }
}
