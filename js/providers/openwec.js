import { getCache, setCache } from '../core/cache.js';
import { state } from '../core/state.js';
import { formatTimeLocal, normalizeText } from '../core/utils.js?v=36';
import { getConstructorMeta } from './entities.js';

const OPENWEC_SERIES_MAP = {
  wec: ['wec', 'fia-wec', 'fia_wec'],
  imsa: ['imsa', 'imsa-weathertech', 'iwsc'],
  elms: ['elms', 'european-le-mans-series'],
  alms: ['alms', 'asian-le-mans-series'],
};

function getOpenWecBase() {
  const workerBase = (state.apiConfig.workerUrl || '').trim().replace(/\/+$/, '');
  return workerBase ? `${workerBase}/openwec` : 'https://api.openwec.com';
}

function getOpenWecHeaders() {
  const owecKey = (state.apiConfig.openwecKey || '').trim();
  const headers = { Accept: 'application/json' };
  if (owecKey) {
    headers['x-api-key'] = owecKey;
    headers['Authorization'] = `Bearer ${owecKey}`;
  }
  return headers;
}

async function openWecFetch(path, ttlMs = 600000, force = false) {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const hasKey = Boolean((state.apiConfig.openwecKey || '').trim());
  const cacheId = `openwec:v1:${hasKey ? 'auth' : 'pub'}:${cleanPath}`;

  if (!force) {
    const cached = await getCache(cacheId);
    if (cached !== null) return { ok: true, data: cached, cached: true };
  }

  const c = new AbortController();
  const t = setTimeout(() => c.abort(), 4500);
  try {
    const res = await fetch(`${getOpenWecBase()}${cleanPath}`, {
      headers: getOpenWecHeaders(),
      signal: c.signal,
    });
    if (res.status === 401 || res.status === 403) {
      return { ok: false, requiresKey: true, status: res.status, data: null };
    }
    if (!res.ok) {
      return { ok: false, status: res.status, data: null };
    }
    const data = await res.json();
    await setCache(cacheId, data, ttlMs);
    return { ok: true, data };
  } catch (e) {
    return { ok: false, error: e?.message || 'Erreur réseau', data: null };
  } finally {
    clearTimeout(t);
  }
}

export async function fetchOpenWecSeries(force = false) {
  const res = await openWecFetch('/api/v1/series', 6 * 3600 * 1000, force);
  if (!res.ok) return { ok: false, requiresKey: Boolean(res.requiresKey), list: [] };
  const raw = res.data;
  const list = Array.isArray(raw) ? raw : (raw?.series || raw?.items || raw?.data || []);
  return { ok: true, list: Array.isArray(list) ? list : [] };
}

function resolveSeriesKey(series, availableSeries = []) {
  const candidates = OPENWEC_SERIES_MAP[series] || [series];
  if (Array.isArray(availableSeries) && availableSeries.length > 0) {
    for (const s of availableSeries) {
      const k = String(s.series_key || s.key || s.slug || s.id || '').toLowerCase();
      const n = normalizeText(s.name || s.title || '');
      if (candidates.includes(k) || candidates.some((c) => n.includes(c))) {
        return s.series_key || s.key || s.slug || s.id || candidates[0];
      }
    }
  }
  return candidates[0];
}

export async function fetchOpenWecEvents(seriesKey, year, force = false) {
  if (!seriesKey || !year) return { ok: false, events: [] };
  const res = await openWecFetch(`/api/v1/series/${encodeURIComponent(seriesKey)}/seasons/${encodeURIComponent(year)}/events`, 1800 * 1000, force);
  if (!res.ok) return { ok: false, requiresKey: Boolean(res.requiresKey), events: [] };
  const raw = res.data;
  const events = Array.isArray(raw) ? raw : (raw?.events || raw?.items || raw?.data || []);
  return { ok: true, events: Array.isArray(events) ? events : [] };
}

export async function fetchOpenWecSessions(seriesKey, year, eventId, force = false) {
  if (!seriesKey || !year || !eventId) return { ok: false, sessions: [] };
  const res = await openWecFetch(
    `/api/v1/series/${encodeURIComponent(seriesKey)}/seasons/${encodeURIComponent(year)}/events/${encodeURIComponent(eventId)}/sessions`,
    900 * 1000,
    force
  );
  if (!res.ok) return { ok: false, requiresKey: Boolean(res.requiresKey), sessions: [] };
  const raw = res.data;
  const sessions = Array.isArray(raw) ? raw : (raw?.sessions || raw?.items || raw?.data || []);
  return { ok: true, sessions: Array.isArray(sessions) ? sessions : [] };
}

export async function fetchOpenWecSessionResults(sessionId, force = false) {
  if (!sessionId) return { ok: false, results: [] };
  const res = await openWecFetch(`/api/v1/sessions/${encodeURIComponent(sessionId)}/results`, 300 * 1000, force);
  if (!res.ok) return { ok: false, requiresKey: Boolean(res.requiresKey), results: [] };
  const raw = res.data;
  const results = Array.isArray(raw) ? raw : (raw?.results || raw?.classification || raw?.items || raw?.data || []);
  return { ok: true, results: Array.isArray(results) ? results : [] };
}

export async function fetchOpenWecSessionStints(sessionId, force = false) {
  if (!sessionId) return [];
  const res = await openWecFetch(`/api/v1/sessions/${encodeURIComponent(sessionId)}/stints`, 300 * 1000, force);
  if (!res.ok) return [];
  const raw = res.data;
  return Array.isArray(raw) ? raw : (raw?.stints || raw?.items || raw?.data || []);
}

export async function fetchOpenWecSessionRaceControl(sessionId, force = false) {
  if (!sessionId) return [];
  const res = await openWecFetch(`/api/v1/sessions/${encodeURIComponent(sessionId)}/race-control`, 180 * 1000, force);
  if (!res.ok) return [];
  const raw = res.data;
  return Array.isArray(raw) ? raw : (raw?.periods || raw?.events || raw?.items || raw?.data || []);
}

export async function fetchOpenWecSessionGaps(sessionId, force = false) {
  if (!sessionId) return [];
  const res = await openWecFetch(`/api/v1/sessions/${encodeURIComponent(sessionId)}/gaps`, 180 * 1000, force);
  if (!res.ok) return [];
  const raw = res.data;
  return Array.isArray(raw) ? raw : (raw?.gaps || raw?.items || raw?.data || []);
}

export async function loadOpenWecSeriesData(series, year = '2026', force = false) {
  if (!['wec', 'imsa', 'elms', 'alms'].includes(series)) return null;
  const cacheKey = `${series}:${year}`;
  if (!force && state.openwecSeriesData[cacheKey]) return state.openwecSeriesData[cacheKey];

  const seriesRes = await fetchOpenWecSeries(force);
  if (!seriesRes.ok) {
    state.openwecSeriesData[cacheKey] = {
      ok: false,
      requiresKey: Boolean(seriesRes.requiresKey),
      seriesKey: resolveSeriesKey(series),
      events: [],
    };
    return state.openwecSeriesData[cacheKey];
  }

  const seriesKey = resolveSeriesKey(series, seriesRes.list);
  const evRes = await fetchOpenWecEvents(seriesKey, year, force);
  const normalizedEvents = (evRes.events || []).map((ev, idx) => {
    const startIso = String(ev.start_date || ev.date || ev.start_time || '').slice(0, 10);
    return {
      rd: ev.round || ev.round_number || idx + 1,
      openwecEventId: ev.event_id || ev.id || ev.slug || '',
      name: ev.name || ev.event_name || ev.title || `Manche ${idx + 1}`,
      circuit: ev.circuit || ev.track || ev.venue || ev.location || '',
      date: startIso || ev.date_label || '',
      isoDate: startIso,
      flag: ev.country_code || ev.country || '',
      classes: Array.isArray(ev.classes) ? ev.classes.join(' • ') : (ev.classes || ''),
    };
  });

  const payload = {
    ok: evRes.ok,
    requiresKey: Boolean(evRes.requiresKey),
    seriesKey,
    events: normalizedEvents,
  };
  state.openwecSeriesData[cacheKey] = payload;
  return payload;
}

function inferOpenWecClass(rawCls, chassis, team, series) {
  const c = String(rawCls || '').trim();
  if (c) return c;
  const hay = `${chassis} ${team}`.toLowerCase();
  if (series === 'wec') {
    if (/gt3|296|911|vantage|corvette|z06|m4|720s|mustang|rc f|amg|tf sport|manthey|iron lynx|akkodis|vista|heart of racing|garage 59|proton/.test(hay)) {
      return 'LMGT3';
    }
    if (/499p|963|tr010|gr010|v-series|hybrid v8|a424|9x8|valkyrie|gmr-001|sc63|toyota|ferrari af|cadillac|bmw m team|alpine|peugeot|aston martin thor/.test(hay)) {
      return 'Hypercar';
    }
  }
  if (series === 'elms' || series === 'alms') {
    if (/lmp3|ligier js p3|duqueine|ginetta/.test(hay)) return 'LMP3';
    if (/gt3|296|911|vantage|corvette|m4|720s|mustang|amg|lamborghini|hurac/.test(hay)) return series === 'alms' ? 'GT' : 'LMGT3';
    if (/pro[\s/-]*am/.test(hay)) return 'LMP2 PRO/AM';
    if (/oreca 07|dallara p2/.test(hay)) return 'LMP2';
  }
  return '';
}

function mapOpenWecResultRow(r, idx, series = '') {
  const carRaw = String(r.car_number || r.number || r.car || '').trim();
  const car = carRaw ? (carRaw.startsWith('#') ? carRaw : `#${carRaw}`) : '';
  const team = r.team_name || r.team || r.entrant || 'Équipe';
  const chassis = r.car_model || r.chassis || r.vehicle || r.manufacturer || '';
  const driversArr = Array.isArray(r.drivers)
    ? r.drivers.map((d) => (typeof d === 'string' ? d : (d.full_name || d.name || ''))).filter(Boolean)
    : [];
  const crew = r.crew || driversArr.join(' / ') || r.driver_name || r.driver || '';
  const meta = getConstructorMeta(`${team} ${chassis}`);
  const cls = inferOpenWecClass(r.class_name || r.car_class || r.category || r.cls || r.class || r.division || '', chassis, team, series);

  return {
    pos: Number(r.position || r.pos || r.rank || idx + 1),
    cls,
    car,
    crew: crew || team,
    driver: driversArr[0] || r.driver_name || crew || team,
    team,
    chassis,
    pts: Number(r.points || r.pts || 0),
    roundPts: Number(r.points || r.pts || 0),
    gap: r.gap_to_leader || r.gap || r.interval || (r.laps ? `${r.laps} TOURS` : '-'),
    laps: r.laps || r.laps_completed || null,
    bestLap: r.best_lap || r.fastest_lap || '',
    status: r.status || 'Classé',
    isDnf: /dnf|ret|nc|dsq/i.test(String(r.status || '')),
    color: meta.bg || '#3B82F6',
  };
}

function mapOpenWecRaceControlToTimeline(rcList = []) {
  if (!Array.isArray(rcList) || rcList.length === 0) return [];
  return rcList.slice(0, 12).map((item) => {
    const rawFlag = String(item.flag || item.status || item.type || item.track_status || '').toUpperCase();
    let flag = 'GREEN';
    if (rawFlag.includes('RED')) flag = 'RED';
    else if (rawFlag.includes('FCY') || rawFlag.includes('YELLOW') || rawFlag.includes('SC') || rawFlag.includes('SAFETY')) flag = 'YELLOW';
    else if (rawFlag.includes('CHEQUER') || rawFlag.includes('FINISH')) flag = 'CHEQUERED';
    else if (rawFlag.includes('BEST') || rawFlag.includes('FAST')) flag = 'PURPLE';

    const lapLabel = item.lap ? `Tour ${item.lap}` : (item.elapsed || item.time ? String(item.elapsed || formatTimeLocal(item.time)) : 'Direction de course');
    const text = item.message || item.description || item.reason || item.status || rawFlag || 'Événement de piste';
    return { lap: lapLabel, flag, text };
  });
}

export async function fetchOpenWecRoundDetail(series, season = '2026', ev = {}, force = false) {
  const key = `${series}:${season}:${ev.rd || ev.openwecEventId || ev.name}`;
  if (!force && state.openwecRoundCache[key]) return state.openwecRoundCache[key];

  const seriesData = await loadOpenWecSeriesData(series, season, force);
  if (!seriesData || !seriesData.ok || !seriesData.events.length) return null;

  const targetNorm = normalizeText(ev.name || '');
  const matchedEv = seriesData.events.find((e) =>
    (ev.openwecEventId && e.openwecEventId === ev.openwecEventId) ||
    Number(e.rd) === Number(ev.rd) ||
    (targetNorm && normalizeText(e.name).includes(targetNorm.slice(0, 8)))
  );
  if (!matchedEv?.openwecEventId) return null;

  const sessRes = await fetchOpenWecSessions(seriesData.seriesKey, season, matchedEv.openwecEventId, force);
  if (!sessRes.ok || !sessRes.sessions.length) return null;

  // Priorité à la séance Course ("Race"), sinon dernière séance
  const raceSession =
    sessRes.sessions.find((s) => /race|course/i.test(String(s.session_type || s.name || s.type || ''))) ||
    sessRes.sessions[sessRes.sessions.length - 1];
  const sessionId = raceSession.session_id || raceSession.id;
  if (!sessionId) return null;

  const [resOut, stintsOut, rcOut] = await Promise.all([
    fetchOpenWecSessionResults(sessionId, force),
    fetchOpenWecSessionStints(sessionId, force),
    fetchOpenWecSessionRaceControl(sessionId, force),
  ]);

  if (!resOut.ok || !resOut.results.length) return null;

  const mappedResults = resOut.results.map((r, idx) => mapOpenWecResultRow(r, idx, series));
  const timeline = mapOpenWecRaceControlToTimeline(rcOut);
  const sessions = sessRes.sessions.map((s) => ({
    id: s.session_id || s.id,
    label: s.name || s.session_type || 'Séance',
    timeLocal: s.start_time ? formatTimeLocal(s.start_time) : '',
  }));

  const detail = {
    source: 'openwec',
    sessions,
    results: mappedResults,
    stints: stintsOut,
    timeline,
  };
  state.openwecRoundCache[key] = detail;
  return detail;
}
