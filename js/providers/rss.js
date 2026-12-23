import { getCache, setCache } from '../core/cache.js';
import { state } from '../core/state.js';
import { normalizeText, stripHtmlText } from '../core/utils.js?v=39';

export const RSS_FEEDS = [
  { id: 'lequipe-une',   name: "L'Équipe Une",       publisher: "L'Équipe",         lang: 'fr', url: 'https://dwh.lequipe.fr/api/edito/rss?path=/',                color: '#EF4444', icon: 'newspaper' },
  { id: 'lequipe-foot',  name: "L'Équipe Foot",      publisher: "L'Équipe",         lang: 'fr', url: 'https://dwh.lequipe.fr/api/edito/rss?path=/Football',        color: '#22C55E', icon: 'sports_soccer' },
  { id: 'lequipe-auto',  name: "L'Équipe Auto",      publisher: "L'Équipe",         lang: 'fr', url: 'https://dwh.lequipe.fr/api/edito/rss?path=/Auto-moto',       color: '#F97316', icon: 'sports_motorsports' },
  { id: 'lequipe-rugby', name: "L'Équipe Rugby",     publisher: "L'Équipe",         lang: 'fr', url: 'https://dwh.lequipe.fr/api/edito/rss?path=/Rugby',           color: '#10B981', icon: 'sports_rugby' },
  { id: 'lequipe-bask',  name: "L'Équipe Basket",    publisher: "L'Équipe",         lang: 'fr', url: 'https://dwh.lequipe.fr/api/edito/rss?path=/Basket',          color: '#EA580C', icon: 'sports_basketball' },
  { id: 'lequipe-tt',    name: "L'Équipe Ping-Pong", publisher: "L'Équipe",         lang: 'fr', url: 'https://dwh.lequipe.fr/api/edito/rss?path=/Tennis-de-table', color: '#06B6D4', icon: 'sports_tennis' },
  { id: 'lequipe-nat',   name: "L'Équipe Natation",  publisher: "L'Équipe",         lang: 'fr', url: 'https://dwh.lequipe.fr/api/edito/rss?path=/Natation',        color: '#0EA5E9', icon: 'pool' },
  { id: 'lequipe-vol',   name: "L'Équipe Volley",    publisher: "L'Équipe",         lang: 'fr', url: 'https://dwh.lequipe.fr/api/edito/rss?path=/Volley-ball',     color: '#A855F7', icon: 'sports_volleyball' },
  { id: 'endurance-mag', name: 'Endurance Mag FR',   publisher: 'Endurance Mag',    lang: 'fr', url: 'https://endurancemag.fr/feed/',                              color: '#F59E0B', icon: 'directions_car' },
  { id: 'motorsport-fr', name: 'Motorsport FR',      publisher: 'Motorsport.com',   lang: 'fr', url: 'https://fr.motorsport.com/rss/all/news/',                    color: '#DC2626', icon: 'speed' },
  { id: 'sportscar365',  name: 'Sportscar365',       publisher: 'Sportscar365',     lang: 'en', url: 'https://sportscar365.com/feed/',                             color: '#2563EB', icon: 'emoji_flags' },
];

export const NEWS_FALLBACK_CHANNELS = [
  { id: 'fb-foot',   name: 'Football',       publisher: 'ESPN', lang: 'en', path: 'soccer/fra.1',         color: '#22C55E', icon: 'sports_soccer' },
  { id: 'fb-ucl',    name: 'Europe / UCL',   publisher: 'ESPN', lang: 'en', path: 'soccer/uefa.champions', color: '#16A34A', icon: 'public' },
  { id: 'fb-f1',     name: 'Formule 1',      publisher: 'ESPN', lang: 'en', path: 'racing/f1',            color: '#EF4444', icon: 'sports_motorsports' },
  { id: 'fb-rugby',  name: 'Rugby',          publisher: 'ESPN', lang: 'en', path: 'rugby/270559',         color: '#10B981', icon: 'sports_rugby' },
  { id: 'fb-nba',    name: 'Basket / NBA',   publisher: 'ESPN', lang: 'en', path: 'basketball/nba',       color: '#F97316', icon: 'sports_basketball' },
  { id: 'fb-tennis', name: 'Tennis ATP/WTA', publisher: 'ESPN', lang: 'en', path: 'tennis/atp',           color: '#84CC16', icon: 'sports_tennis' },
  { id: 'fb-nhl',    name: 'Hockey NHL',     publisher: 'ESPN', lang: 'en', path: 'hockey/nhl',           color: '#3B82F6', icon: 'sports_hockey' },
  { id: 'fb-mma',    name: 'Combat / UFC',   publisher: 'ESPN', lang: 'en', path: 'mma/ufc',              color: '#DC2626', icon: 'sports_mma' },
  { id: 'fb-golf',   name: 'Golf PGA',       publisher: 'ESPN', lang: 'en', path: 'golf/pga',             color: '#059669', icon: 'sports_golf' },
];

function extractDomain(url) {
  try {
    if (!url || url === '#') return '';
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return '';
  }
}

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

function parseXmlFeed(xmlText, feed) {
  if (!xmlText || !xmlText.includes('<')) return [];
  const doc = new DOMParser().parseFromString(xmlText, 'text/xml');
  const rssNodes = Array.from(doc.querySelectorAll('item'));
  const atomNodes = rssNodes.length > 0 ? [] : Array.from(doc.querySelectorAll('entry'));
  const nodes = (rssNodes.length > 0 ? rssNodes : atomNodes).slice(0, 14);

  return nodes.map((node, idx) => {
    const title = stripHtmlText(node.querySelector('title')?.textContent || 'Article');
    const linkEl = node.querySelector('link');
    const link = (linkEl?.getAttribute('href') || linkEl?.textContent || '#').trim();
    const descRaw = node.querySelector('description, summary, content')?.textContent || '';
    const pubRaw = node.querySelector('pubDate, updated, published')?.textContent || '';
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
      publisher: feed.publisher,
      domain: extractDomain(link) || extractDomain(feed.url),
      lang: feed.lang || 'fr',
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
}

async function fetchWithTimeout(url, ms = 6500, noStore = false) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, { signal: controller.signal, cache: noStore ? 'no-store' : 'default' });
  } finally {
    clearTimeout(timer);
  }
}

async function fetchSingleRssFeed(feed, force = false) {
  const targetUrl = force ? `${feed.url}${feed.url.includes('?') ? '&' : '?'}_ts=${Date.now()}` : feed.url;
  // 0. Relais Cloudflare Worker personnel (si configuré)
  const workerBase = (state.apiConfig?.workerUrl || '').trim().replace(/\/+$/, '');
  if (workerBase) {
    try {
      const wRes = await fetchWithTimeout(`${workerBase}/rss?id=${encodeURIComponent(feed.id)}`, 5500, force);
      if (wRes.ok) {
        const parsed = parseXmlFeed(await wRes.text(), feed);
        if (parsed.length > 0) return parsed;
      }
    } catch { /* fallback proxys publics */ }
  }
  // 1. Lecteur JSON rss2json
  try {
    const res = await fetchWithTimeout(`https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(targetUrl)}`, 6000);
    if (res.ok) {
      const data = await res.json();
      if (data.status === 'ok' && Array.isArray(data.items) && data.items.length > 0) {
        return data.items.slice(0, 14).map((it, idx) => {
          const rawHtml = it.content || it.description || '';
          const pubMs = it.pubDate ? new Date(String(it.pubDate).replace(' ', 'T')).getTime() : Date.now();
          const summary = stripHtmlText(it.description || it.content || '');
          const link = it.link || '#';
          return {
            id: `${feed.id}-${idx}-${(link || it.title || '').slice(-12)}`,
            sourceId: feed.id,
            sourceName: feed.name,
            publisher: feed.publisher,
            domain: extractDomain(link) || extractDomain(feed.url),
            lang: feed.lang || 'fr',
            color: feed.color,
            icon: feed.icon,
            title: stripHtmlText(it.title || 'Article'),
            summary: summary.slice(0, 260),
            content: summary,
            link,
            image: extractImageUrl(it, rawHtml),
            pubTime: Number.isNaN(pubMs) ? Date.now() : pubMs,
          };
        });
      }
    }
  } catch { /* fallback */ }

  // 2. Relais corsproxy.io
  try {
    const res = await fetchWithTimeout(`https://corsproxy.io/?url=${encodeURIComponent(targetUrl)}`, 6500);
    if (res.ok) {
      const parsed = parseXmlFeed(await res.text(), feed);
      if (parsed.length > 0) return parsed;
    }
  } catch { /* fallback */ }

  // 3. Relais AllOrigins JSON (/get)
  try {
    const res = await fetchWithTimeout(`https://api.allorigins.win/get?url=${encodeURIComponent(targetUrl)}`, 7000);
    if (res.ok) {
      const data = await res.json();
      const parsed = parseXmlFeed(data?.contents || '', feed);
      if (parsed.length > 0) return parsed;
    }
  } catch { /* fallback */ }

  // 4. Relais CodeTabs
  try {
    const res = await fetchWithTimeout(`https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(targetUrl)}`, 7000);
    if (res.ok) {
      const parsed = parseXmlFeed(await res.text(), feed);
      if (parsed.length > 0) return parsed;
    }
  } catch { /* ignore */ }

  return [];
}

async function fetchFallbackChannel(ch, force = false) {
  try {
    const res = await fetchWithTimeout(`https://site.api.espn.com/apis/site/v2/sports/${ch.path}/news?limit=8${force ? `&_ts=${Date.now()}` : ""}`, 6500, force);
    if (!res.ok) return [];
    const data = await res.json();
    return (data.articles || []).map((art, idx) => {
      const link = art.links?.web?.href || '#';
      return {
        id: `${ch.id}:${art.id || idx}`,
        sourceId: ch.id,
        sourceName: ch.name,
        publisher: ch.publisher || 'ESPN',
        domain: extractDomain(link) || 'espn.com',
        lang: ch.lang || 'en',
        color: ch.color,
        icon: ch.icon,
        title: stripHtmlText(art.headline || 'Actualité'),
        link,
        pubDate: art.published || '',
        pubTime: art.published ? (new Date(art.published).getTime() || Date.now()) : Date.now(),
        summary: stripHtmlText(art.description || '').slice(0, 260),
        content: stripHtmlText(art.description || ''),
        image: art.images?.[0]?.url || '',
      };
    });
  } catch {
    return [];
  }
}

function mergeAndDeduplicate(articles) {
  const merged = [];
  const seenTitles = new Set();

  articles.forEach((art) => {
    const key = normalizeText(art.title).slice(0, 48);
    if (!key || seenTitles.has(key)) return;
    seenTitles.add(key);
    merged.push(art);
  });

  merged.sort((a, b) => (b.pubTime || 0) - (a.pubTime || 0));
  return merged;
}

export function getActiveNewsChannels() {
  const loadedIds = new Set((state.newsItems || []).map((a) => a.sourceId));
  const hasRss = Array.from(loadedIds).some((id) => !String(id).startsWith('fb-'));
  const hasFb = Array.from(loadedIds).some((id) => String(id).startsWith('fb-'));
  if (hasRss && hasFb) {
    return [...RSS_FEEDS.filter((f) => loadedIds.has(f.id)), ...NEWS_FALLBACK_CHANNELS.filter((f) => loadedIds.has(f.id))];
  }
  if (hasFb && !hasRss) return NEWS_FALLBACK_CHANNELS;
  return RSS_FEEDS;
}

export function isEnglishArticle(art) {
  if (!art) return false;
  if (art.lang === 'en') return true;
  if (art.lang === 'fr') return false;
  const text = ` ${String(art.title || '').toLowerCase()} ${String(art.summary || '').toLowerCase()} `;
  const enHits = [' the ', ' and ', ' with ', ' for ', ' after ', ' over ', ' wins ', ' against '].filter((w) => text.includes(w)).length;
  return enHits >= 2;
}

async function translateTextEnToFr(text) {
  const clean = String(text || '').trim();
  if (!clean) return '';

  // 1. Google Translate endpoint public sans clé
  try {
    const res = await fetchWithTimeout(
      `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=fr&dt=t&q=${encodeURIComponent(clean)}`,
      6000
    );
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data?.[0])) {
        const translated = data[0].map((seg) => seg?.[0] || '').join('').trim();
        if (translated) return translated;
      }
    }
  } catch { /* fallback */ }

  // 2. MyMemory API (secours gratuit sans clé)
  try {
    const res = await fetchWithTimeout(
      `https://api.mymemory.translated.net/get?q=${encodeURIComponent(clean.slice(0, 480))}&langpair=en|fr`,
      6000
    );
    if (res.ok) {
      const data = await res.json();
      const translated = data?.responseData?.translatedText;
      if (translated && typeof translated === 'string') return translated;
    }
  } catch { /* ignore */ }

  return null;
}

async function ensureTranslationsLoaded() {
  if (state.newsTranslationsLoaded) return;
  state.newsTranslationsLoaded = true;
  const cached = await getCache('news:translations_v1');
  if (cached && typeof cached === 'object') {
    state.newsTranslations = { ...cached, ...state.newsTranslations };
  }
}

export async function translateArticleEnToFr(artId) {
  await ensureTranslationsLoaded();
  const art = (state.newsItems || []).find((a) => a.id === artId);
  if (!art) return false;

  const existing = state.newsTranslations[artId];
  if (existing) {
    existing.active = !existing.active;
    return true;
  }

  if (state.newsTranslatingIds.has(artId)) return false;
  state.newsTranslatingIds.add(artId);

  try {
    const [trTitle, trContent] = await Promise.all([
      translateTextEnToFr(art.title),
      art.content ? translateTextEnToFr(art.content) : Promise.resolve(''),
    ]);

    if (trTitle || trContent) {
      const finalContent = trContent || art.content || '';
      state.newsTranslations[artId] = {
        title: trTitle || art.title,
        summary: (trContent || art.summary || '').slice(0, 260),
        content: finalContent,
        active: true,
      };
      await setCache('news:translations_v1', state.newsTranslations, 7 * 24 * 3600 * 1000);
      return true;
    }
  } finally {
    state.newsTranslatingIds.delete(artId);
  }
  return false;
}

export async function translateAllEnglishNews(onProgress = null) {
  await ensureTranslationsLoaded();
  const targets = (state.newsItems || []).filter((a) => isEnglishArticle(a) && !state.newsTranslations[a.id]).slice(0, 20);
  if (targets.length === 0) {
    // Si déjà traduits, réactive l'affichage FR
    Object.values(state.newsTranslations).forEach((t) => { t.active = true; });
    return 0;
  }

  state.newsBatchTranslating = true;
  if (onProgress) onProgress();
  let count = 0;

  for (let i = 0; i < targets.length; i += 3) {
    const batch = targets.slice(i, i + 3);
    const res = await Promise.allSettled(batch.map((a) => translateArticleEnToFr(a.id)));
    res.forEach((r) => { if (r.status === 'fulfilled' && r.value) count += 1; });
    if (onProgress) onProgress();
  }

  state.newsBatchTranslating = false;
  if (onProgress) onProgress();
  return count;
}

let autoTranslateRunning = false;

export async function autoTranslateEnglishNews(onProgress = null) {
  if (autoTranslateRunning) return;
  await ensureTranslationsLoaded();
  const targets = (state.newsItems || []).filter((a) => isEnglishArticle(a) && !state.newsTranslations[a.id]).slice(0, 24);
  if (targets.length === 0) return;

  autoTranslateRunning = true;
  state.newsBatchTranslating = true;
  if (onProgress) onProgress();
  try {
    for (let i = 0; i < targets.length; i += 4) {
      const batch = targets.slice(i, i + 4);
      await Promise.allSettled(batch.map((a) => translateArticleEnToFr(a.id)));
      if (onProgress) onProgress();
    }
  } finally {
    state.newsBatchTranslating = false;
    autoTranslateRunning = false;
    if (onProgress) onProgress();
  }
}

export async function loadAllNews(force = false, onProgress = null) {
  await ensureTranslationsLoaded();
  const cacheId = 'news:all_v4';
  if (!force) {
    if (state.newsItems.length > 0 && (Date.now() - state.newsLoadedAt) < 600000) {
      autoTranslateEnglishNews(onProgress);
      return;
    }
    const cached = await getCache(cacheId);
    if (cached && Array.isArray(cached) && cached.length > 0) {
      state.newsItems = cached;
      state.newsLoadedAt = Date.now();
      if (!state.newsSelectedId) state.newsSelectedId = cached[0].id;
      autoTranslateEnglishNews(onProgress);
      return;
    }
  }

  state.isLoadingNews = true;
  if (onProgress) onProgress();
  const collected = [];

  // Chargement par petits lots de 3 pour éviter le rate-limit des relais RSS (notamment L'Équipe)
  for (let i = 0; i < RSS_FEEDS.length; i += 3) {
    const batch = RSS_FEEDS.slice(i, i + 3);
    const res = await Promise.allSettled(batch.map((f) => fetchSingleRssFeed(f, force)));
    res.forEach((r) => {
      if (r.status === 'fulfilled' && Array.isArray(r.value)) collected.push(...r.value);
    });
    if (i + 3 < RSS_FEEDS.length) {
      await new Promise((resolve) => setTimeout(resolve, 140));
    }
  }

  // Si aucun flux L'Équipe n'a abouti ou si trop peu d'articles, on complète avec les flux directs
  const hasLequipe = collected.some((a) => String(a.sourceId).startsWith('lequipe-'));
  if (collected.length === 0 || !hasLequipe) {
    const fbResults = await Promise.allSettled(NEWS_FALLBACK_CHANNELS.map((c) => fetchFallbackChannel(c, force)));
    fbResults.forEach((r) => {
      if (r.status === 'fulfilled' && Array.isArray(r.value)) collected.push(...r.value);
    });
  }

  const merged = mergeAndDeduplicate(collected);
  state.newsItems = merged;
  state.newsLoadedAt = Date.now();
  state.isLoadingNews = false;

  if (merged.length > 0) {
    await setCache(cacheId, merged, 600000);
    if (!state.newsSelectedId) state.newsSelectedId = merged[0].id;
    autoTranslateEnglishNews(onProgress);
  }
}
