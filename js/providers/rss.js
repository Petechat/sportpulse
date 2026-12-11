import { getCache, setCache } from '../core/cache.js';
import { state } from '../core/state.js';
import { normalizeText, stripHtmlText } from '../core/utils.js';

export const RSS_FEEDS = [
  { id: 'lequipe-une',   name: "L'Équipe Une",       url: 'https://dwh.lequipe.fr/api/edito/rss?path=/',                color: '#EF4444', icon: 'newspaper' },
  { id: 'lequipe-foot',  name: "L'Équipe Foot",      url: 'https://dwh.lequipe.fr/api/edito/rss?path=/Football',        color: '#22C55E', icon: 'sports_soccer' },
  { id: 'lequipe-auto',  name: "L'Équipe Auto",      url: 'https://dwh.lequipe.fr/api/edito/rss?path=/Auto-moto',       color: '#F97316', icon: 'sports_motorsports' },
  { id: 'endurance-mag', name: 'Endurance Mag FR',   url: 'https://endurancemag.fr/feed/',                              color: '#F59E0B', icon: 'directions_car' },
  { id: 'motorsport-fr', name: 'Motorsport FR',      url: 'https://fr.motorsport.com/rss/all/news/',                    color: '#DC2626', icon: 'speed' },
  { id: 'sportscar365',  name: 'Sportscar365',       url: 'https://sportscar365.com/feed/',                             color: '#2563EB', icon: 'emoji_flags' },
  { id: 'lequipe-rugby', name: "L'Équipe Rugby",     url: 'https://dwh.lequipe.fr/api/edito/rss?path=/Rugby',           color: '#10B981', icon: 'sports_rugby' },
  { id: 'lequipe-bask',  name: "L'Équipe Basket",    url: 'https://dwh.lequipe.fr/api/edito/rss?path=/Basket',          color: '#EA580C', icon: 'sports_basketball' },
  { id: 'lequipe-tt',    name: "L'Équipe Ping-Pong", url: 'https://dwh.lequipe.fr/api/edito/rss?path=/Tennis-de-table', color: '#06B6D4', icon: 'sports_tennis' },
  { id: 'lequipe-nat',   name: "L'Équipe Natation",  url: 'https://dwh.lequipe.fr/api/edito/rss?path=/Natation',        color: '#0EA5E9', icon: 'pool' },
  { id: 'lequipe-vol',   name: "L'Équipe Volley",    url: 'https://dwh.lequipe.fr/api/edito/rss?path=/Volley-ball',     color: '#A855F7', icon: 'sports_volleyball' },
];

export const NEWS_FALLBACK_CHANNELS = [
  { id: 'fb-foot',   name: 'Football',       path: 'soccer/fra.1',         color: '#22C55E', icon: 'sports_soccer' },
  { id: 'fb-ucl',    name: 'Europe / UCL',   path: 'soccer/uefa.champions', color: '#16A34A', icon: 'public' },
  { id: 'fb-f1',     name: 'Formule 1',      path: 'racing/f1',            color: '#EF4444', icon: 'sports_motorsports' },
  { id: 'fb-rugby',  name: 'Rugby',          path: 'rugby/270559',         color: '#10B981', icon: 'sports_rugby' },
  { id: 'fb-nba',    name: 'Basket / NBA',   path: 'basketball/nba',       color: '#F97316', icon: 'sports_basketball' },
  { id: 'fb-tennis', name: 'Tennis ATP/WTA', path: 'tennis/atp',           color: '#84CC16', icon: 'sports_tennis' },
  { id: 'fb-nhl',    name: 'Hockey NHL',     path: 'hockey/nhl',           color: '#3B82F6', icon: 'sports_hockey' },
  { id: 'fb-mma',    name: 'Combat / UFC',   path: 'mma/ufc',              color: '#DC2626', icon: 'sports_mma' },
  { id: 'fb-golf',   name: 'Golf PGA',       path: 'golf/pga',             color: '#059669', icon: 'sports_golf' },
];

function extractImageUrl(rawObj, htmlStr) {
  const candidates = [
    rawObj?.thumbnail,
    rawObj?.enclosure?.link,
    rawObj?.enclosure?.url,
  ].filter((u) => typeof u === 'string' && u.startsWith('http'));

  if (candidates.length > 0) return candidates[0];
  if (htmlStr) {
    const m = String(htmlStr).match(/<img[^>]+src=["'](https?:\/\/[^"']+)["']/i);
    if (m && m[1]) return m[1];
  }
  return '';
}

async function fetchSingleRssFeed(feed) {
  // 1. Lecteur principal JSON
  try {
    const res = await fetch(`https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feed.url)}`);
    if (res.ok) {
      const data = await res.json();
      if (data.status === 'ok' && Array.isArray(data.items) && data.items.length > 0) {
        return data.items.slice(0, 14).map((it, idx) => {
          const rawHtml = it.content || it.description || '';
          const pubMs = it.pubDate ? new Date(String(it.pubDate).replace(' ', 'T')).getTime() : Date.now();
          const summary = stripHtmlText(it.description || it.content || '');
          return {
            id: `${feed.id}-${idx}-${(it.link || it.title || '').slice(-12)}`,
            sourceId: feed.id,
            sourceName: feed.name,
            color: feed.color,
            icon: feed.icon,
            title: stripHtmlText(it.title || 'Article'),
            summary: summary.slice(0, 260),
            content: summary,
            link: it.link || '#',
            image: extractImageUrl(it, rawHtml),
            pubTime: Number.isNaN(pubMs) ? Date.now() : pubMs,
          };
        });
      }
    }
  } catch { /* fallback below */ }

  // 2. Secours XML direct
  try {
    const res = await fetch(`https://api.allorigins.win/raw?url=${encodeURIComponent(feed.url)}`);
    if (!res.ok) return [];
    const xmlText = await res.text();
    const doc = new DOMParser().parseFromString(xmlText, 'text/xml');
    const nodes = Array.from(doc.querySelectorAll('item')).slice(0, 14);
    return nodes.map((node, idx) => {
      const title = stripHtmlText(node.querySelector('title')?.textContent || 'Article');
      const link = (node.querySelector('link')?.textContent || '#').trim();
      const descRaw = node.querySelector('description')?.textContent || '';
      const pubRaw = node.querySelector('pubDate')?.textContent || '';
      const pubMs = pubRaw ? new Date(pubRaw).getTime() : Date.now();
      const summary = stripHtmlText(descRaw);

      let img = node.querySelector('enclosure')?.getAttribute('url') || '';
      if (!img) {
        const media = node.getElementsByTagName('media:content')[0] || node.getElementsByTagName('media:thumbnail')[0];
        if (media) img = media.getAttribute('url') || '';
      }
      if (!img) img = extractImageUrl(null, descRaw);

      return {
        id: `${feed.id}-xml-${idx}-${link.slice(-10)}`,
        sourceId: feed.id,
        sourceName: feed.name,
        color: feed.color,
        icon: feed.icon,
        title,
        summary: summary.slice(0, 260),
        content: summary,
        link,
        image: img,
        pubTime: Number.isNaN(pubMs) ? Date.now() : pubMs,
      };
    });
  } catch {
    return [];
  }
}

async function fetchFallbackChannel(ch) {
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

function mergeAndDeduplicate(results) {
  const merged = [];
  const seenTitles = new Set();

  results.forEach((r) => {
    if (r.status === 'fulfilled' && Array.isArray(r.value)) {
      r.value.forEach((art) => {
        const key = normalizeText(art.title).slice(0, 48);
        if (!key || seenTitles.has(key)) return;
        seenTitles.add(key);
        merged.push(art);
      });
    }
  });

  merged.sort((a, b) => (b.pubTime || 0) - (a.pubTime || 0));
  return merged;
}

export function getActiveNewsChannels() {
  const loadedIds = new Set((state.newsItems || []).map((a) => a.sourceId));
  const hasFallbackOnly = loadedIds.size > 0 && Array.from(loadedIds).every((id) => String(id).startsWith('fb-'));
  return hasFallbackOnly ? NEWS_FALLBACK_CHANNELS : RSS_FEEDS;
}

export async function loadAllNews(force = false) {
  const cacheId = 'news:all_v2';
  if (!force) {
    if (state.newsItems.length > 0 && (Date.now() - state.newsLoadedAt) < 600000) return;
    const cached = await getCache(cacheId);
    if (cached && Array.isArray(cached) && cached.length > 0) {
      state.newsItems = cached;
      state.newsLoadedAt = Date.now();
      if (!state.newsSelectedId) state.newsSelectedId = cached[0].id;
      return;
    }
  }

  state.isLoadingNews = true;

  // 1. Priorité aux 11 flux RSS français (L'Équipe, Endurance Mag, Motorsport FR, Sportscar365)
  const rssResults = await Promise.allSettled(RSS_FEEDS.map(fetchSingleRssFeed));
  let merged = mergeAndDeduplicate(rssResults);

  // 2. Secours automatique vers les flux JSON directs si aucun flux RSS n'a répondu
  if (merged.length === 0) {
    const fbResults = await Promise.allSettled(NEWS_FALLBACK_CHANNELS.map(fetchFallbackChannel));
    merged = mergeAndDeduplicate(fbResults);
  }

  state.newsItems = merged;
  state.newsLoadedAt = Date.now();
  state.isLoadingNews = false;

  if (merged.length > 0) {
    await setCache(cacheId, merged, 600000);
    if (!state.newsSelectedId) state.newsSelectedId = merged[0].id;
  }
}
