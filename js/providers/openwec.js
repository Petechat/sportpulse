import { getCache, setCache } from '../core/cache.js';
import { state, TODAY_ISO } from '../core/state.js';
import { formatTimeLocal, normalizeText } from '../core/utils.js?v=41';
import { getConstructorMeta } from './entities.js';

const OPENWEC_SERIES_MAP = {
  wec: ['wec', 'fia-wec', 'fia_wec'],
  imsa: ['imsa', 'imsa-weathertech', 'iwsc'],
  elms: ['elms', 'european-le-mans-series'],
  alms: ['alms', 'asian-le-mans-series'],
};

function getOpenWecBases() {
  const workerBase = (state.apiConfig.workerUrl || '').trim().replace(/\/+$/, '');
  const list = [];
  if (workerBase) list.push({ url: `${workerBase}/openwec`, via: 'Worker' });
  list.push({ url: 'https://api.openwec.com', via: 'Direct' });
  return list;
}

function getOpenWecHeaders(includeBearer = true) {
  const owecKey = (state.apiConfig.openwecKey || '').trim();
  const headers = { Accept: 'application/json' };
  if (owecKey) {
    headers['x-api-key'] = owecKey;
    if (includeBearer) headers['Authorization'] = `Bearer ${owecKey}`;
  }
  return headers;
}

async function trySingleOpenWecFetch(baseUrl, cleanPath, includeBearer) {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), 10000);
  try {
    const res = await fetch(`${baseUrl}${cleanPath}`, {
      headers: getOpenWecHeaders(includeBearer),
      signal: c.signal,
    });
    if (res.status === 401 || res.status === 403) {
      return { ok: false, requiresKey: true, status: res.status, data: null };
    }
    if (!res.ok) {
      return { ok: false, status: res.status, data: null };
    }
    const data = await res.json();
    return { ok: true, status: res.status, data };
  } catch (e) {
    return { ok: false, networkError: true, error: e?.name === 'AbortError' ? 'Timeout (10s)' : (e?.message || 'Erreur réseau / CORS'), data: null };
  } finally {
    clearTimeout(t);
  }
}

async function openWecFetch(path, ttlMs = 600000, force = false) {
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  const hasKey = Boolean((state.apiConfig.openwecKey || '').trim());
  const cacheId = `openwec:v3:${hasKey ? 'auth' : 'pub'}:${cleanPath}`;

  if (!force) {
    const cached = await getCache(cacheId);
    if (cached !== null) return { ok: true, data: cached, cached: true };
  }

  let lastErr = { ok: false, error: 'Erreur inconnue', data: null };
  for (const base of getOpenWecBases()) {
    let out = await trySingleOpenWecFetch(base.url, cleanPath, true);
    if (!out.ok && out.networkError && hasKey) {
      // Réessayer sans Authorization (certaines config CORS n'autorisent que x-api-key)
      out = await trySingleOpenWecFetch(base.url, cleanPath, false);
    }
    if (out.ok) {
      state.openwecLastStatus = { ok: true, status: out.status, via: base.via, path: cleanPath };
      await setCache(cacheId, out.data, ttlMs);
      return { ok: true, data: out.data, via: base.via };
    }
    lastErr = { ...out, via: base.via, path: cleanPath };
    if (out.requiresKey) break;
  }

  state.openwecLastStatus = {
    ok: false,
    requiresKey: Boolean(lastErr.requiresKey),
    status: lastErr.status || 0,
    error: lastErr.error || (lastErr.status ? `HTTP ${lastErr.status}` : 'Inaccessible'),
    via: lastErr.via || '',
    path: cleanPath,
  };
  return lastErr;
}

export async function testOpenWecConnection() {
  const res = await openWecFetch('/api/v1/series', 60 * 1000, true);
  if (!res.ok) {
    return {
      ok: false,
      status: res.status || 0,
      requiresKey: Boolean(res.requiresKey),
      error: res.requiresKey ? 'Clé refusée (HTTP ' + (res.status || 401) + ')' : (res.error || `HTTP ${res.status || '?'}`),
      via: res.via || '',
    };
  }
  const raw = res.data;
  const list = Array.isArray(raw) ? raw : (raw?.series || raw?.items || raw?.data || []);
  return {
    ok: true,
    via: res.via || 'Direct',
    seriesCount: Array.isArray(list) ? list.length : 0,
    seriesKeys: (Array.isArray(list) ? list : []).map((s) => s.series_key || s.key || s.slug || s.name || s.id).filter(Boolean).slice(0, 6),
  };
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

export async function fetchOpenWecSessionPace(sessionId, force = false) {
  if (!sessionId) return [];
  const res = await openWecFetch(`/api/v1/sessions/${encodeURIComponent(sessionId)}/pace`, 300 * 1000, force);
  if (!res.ok) return [];
  const raw = res.data;
  return Array.isArray(raw) ? raw : (raw?.pace || raw?.cars || raw?.drivers || raw?.items || raw?.data || []);
}

export async function fetchOpenWecSessionPitWindow(sessionId, force = false) {
  if (!sessionId) return [];
  const res = await openWecFetch(`/api/v1/sessions/${encodeURIComponent(sessionId)}/pit-window`, 300 * 1000, force);
  if (!res.ok) return [];
  const raw = res.data;
  return Array.isArray(raw) ? raw : (raw?.pit_windows || raw?.windows || raw?.pits || raw?.items || raw?.data || []);
}

export async function fetchOpenWecSessionConsistency(sessionId, force = false) {
  if (!sessionId) return [];
  const res = await openWecFetch(`/api/v1/sessions/${encodeURIComponent(sessionId)}/consistency`, 300 * 1000, force);
  if (!res.ok) return [];
  const raw = res.data;
  return Array.isArray(raw) ? raw : (raw?.consistency || raw?.drivers || raw?.cars || raw?.items || raw?.data || []);
}

export async function fetchOpenWecSessionCarLaps(sessionId, carNumber, force = false) {
  const carClean = String(carNumber || '').replace(/^#+/, '').trim();
  if (!sessionId || !carClean) return [];
  const res = await openWecFetch(
    `/api/v1/sessions/${encodeURIComponent(sessionId)}/laps/${encodeURIComponent(carClean)}`,
    300 * 1000,
    force
  );
  if (!res.ok) return [];
  const raw = res.data;
  return Array.isArray(raw) ? raw : (raw?.laps || raw?.items || raw?.data || []);
}

export async function fetchOpenWecDriverHistory(name, force = false) {
  const q = String(name || '').trim();
  if (!q || !Boolean((state.apiConfig.openwecKey || '').trim())) return [];
  const searchRes = await openWecFetch(`/api/v1/drivers?search=${encodeURIComponent(q)}`, 1800 * 1000, force);
  if (!searchRes.ok || !searchRes.data) return [];
  const raw = searchRes.data;
  const list = Array.isArray(raw) ? raw : (raw?.drivers || raw?.items || raw?.data || []);
  const normQ = normalizeText(q);
  const match = list.find((d) => normalizeText(d.full_name || d.name || '') === normQ) || list[0];
  const driverId = match?.driver_id || match?.id || match?.slug;
  if (!driverId) return [];
  const histRes = await openWecFetch(`/api/v1/drivers/${encodeURIComponent(driverId)}/results`, 1800 * 1000, force);
  if (!histRes.ok || !histRes.data) return [];
  const hRaw = histRes.data;
  return Array.isArray(hRaw) ? hRaw : (hRaw?.results || hRaw?.items || hRaw?.data || []);
}

export async function fetchOpenWecTeamHistory(teamName, force = false) {
  const q = String(teamName || '').trim();
  if (!q || !Boolean((state.apiConfig.openwecKey || '').trim())) return [];
  const searchRes = await openWecFetch(`/api/v1/teams?search=${encodeURIComponent(q)}`, 1800 * 1000, force);
  if (!searchRes.ok || !searchRes.data) return [];
  const raw = searchRes.data;
  const list = Array.isArray(raw) ? raw : (raw?.teams || raw?.items || raw?.data || []);
  const normQ = normalizeText(q);
  const match = list.find((t) => normalizeText(t.name || t.team_name || '') === normQ) || list[0];
  const teamId = match?.team_id || match?.id || match?.slug;
  if (!teamId) return [];
  const histRes = await openWecFetch(`/api/v1/teams/${encodeURIComponent(teamId)}/results`, 1800 * 1000, force);
  if (!histRes.ok || !histRes.data) return [];
  const hRaw = histRes.data;
  return Array.isArray(hRaw) ? hRaw : (hRaw?.results || hRaw?.items || hRaw?.data || []);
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
  if (series === 'imsa') {
    if (/gtp|499p|963|v-series|arx-06|hybrid v8|valkyrie/.test(hay)) return 'GTP';
    if (/oreca 07|lmp2/.test(hay)) return 'LMP2';
    if (/gtd\s*pro/.test(hay)) return 'GTD Pro';
    if (/gt3|296|911|vantage|z06|m4|hurac|rc f|mustang|amg/.test(hay)) return 'GTD';
  }
  return '';
}

function normCar(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  return s.startsWith('#') ? s : `#${s}`;
}

function mapOpenWecResultRow(r, idx, series = '') {
  const car = normCar(r.car_number || r.number || r.car);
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
    gridPos: Number(r.grid_position || r.starting_position || r.grid || idx + 1),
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
    bestLap: r.best_lap || r.fastest_lap || r.best_lap_time || '',
    status: r.status || 'Classé',
    isDnf: /dnf|ret|nc|dsq/i.test(String(r.status || '')),
    color: meta.bg || '#3B82F6',
  };
}

function summarizeOpenWecStints(stintsList = [], results = []) {
  if (!Array.isArray(stintsList) || stintsList.length === 0) return [];
  const resMap = new Map();
  results.forEach((r) => { if (r.car) resMap.set(r.car, r); });

  const grouped = new Map();
  stintsList.forEach((s) => {
    const car = normCar(s.car_number || s.number || s.car);
    if (!car) return;
    const prev = grouped.get(car) || {
      car,
      stints: 0,
      drivers: [],
      bestLap: '',
      totalLaps: 0,
    };
    prev.stints += 1;
    const drv = s.driver_name || s.driver || '';
    if (drv && !prev.drivers.includes(drv)) prev.drivers.push(drv);
    const lapTime = s.best_lap || s.fastest_lap || '';
    if (lapTime && (!prev.bestLap || lapTime < prev.bestLap)) prev.bestLap = lapTime;
    prev.totalLaps += Number(s.laps || s.lap_count || 0);
    grouped.set(car, prev);
  });

  return Array.from(grouped.values())
    .map((item) => {
      const ref = resMap.get(item.car) || {};
      return {
        car: item.car,
        pos: ref.pos || 99,
        cls: ref.cls || '',
        team: ref.team || '',
        color: ref.color || '#3B82F6',
        stints: item.stints,
        pitStops: Math.max(0, item.stints - 1),
        drivers: item.drivers.join(' → ') || ref.crew || '',
        bestLap: ref.bestLap || item.bestLap || '',
      };
    })
    .sort((a, b) => a.pos - b.pos);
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
  const circuitNorm = normalizeText(ev.circuit || '');
  const evMs = ev.isoDate ? new Date(`${ev.isoDate}T12:00:00`).getTime() : NaN;
  const matchedEv = seriesData.events.find((e) => {
    if (ev.openwecEventId && e.openwecEventId === ev.openwecEventId) return true;
    if (ev.isoDate && e.isoDate) {
      const diff = Math.abs(new Date(`${e.isoDate}T12:00:00`).getTime() - evMs) / 86400000;
      if (!isNaN(diff) && diff <= 4) return true;
    }
    const en = normalizeText(e.name || '');
    const ec = normalizeText(e.circuit || '');
    if (targetNorm && en && (en.includes(targetNorm.slice(0, 7)) || targetNorm.includes(en.slice(0, 7)))) return true;
    if (circuitNorm && ec && (ec.includes(circuitNorm.slice(0, 7)) || circuitNorm.includes(ec.slice(0, 7)))) return true;
    return Number(e.rd) === Number(ev.rd);
  });
  if (!matchedEv?.openwecEventId) return null;

  const sessRes = await fetchOpenWecSessions(seriesData.seriesKey, season, matchedEv.openwecEventId, force);
  if (!sessRes.ok || !sessRes.sessions.length) return null;

  // Séance Course ("Race") + Séance Qualifications / Hyperpole
  const raceSession =
    sessRes.sessions.find((s) => /race|course/i.test(String(s.session_type || s.name || s.type || ''))) ||
    sessRes.sessions[sessRes.sessions.length - 1];
  const qualiSession =
    sessRes.sessions.find((s) => /hyperpole/i.test(String(s.session_type || s.name || s.type || ''))) ||
    sessRes.sessions.find((s) => /qualif|qualy|qp/i.test(String(s.session_type || s.name || s.type || '')));

  const sessionId = raceSession.session_id || raceSession.id;
  const qualiId = qualiSession ? (qualiSession.session_id || qualiSession.id) : null;
  if (!sessionId) return null;

  const [resOut, stintsOut, rcOut, gapsOut, paceOut, pitOut, consOut, qualiOut] = await Promise.all([
    fetchOpenWecSessionResults(sessionId, force),
    fetchOpenWecSessionStints(sessionId, force),
    fetchOpenWecSessionRaceControl(sessionId, force),
    fetchOpenWecSessionGaps(sessionId, force),
    fetchOpenWecSessionPace(sessionId, force),
    fetchOpenWecSessionPitWindow(sessionId, force),
    fetchOpenWecSessionConsistency(sessionId, force),
    qualiId && qualiId !== sessionId ? fetchOpenWecSessionResults(qualiId, force) : Promise.resolve({ ok: false, results: [] }),
  ]);

  if (!resOut.ok || !resOut.results.length) return null;

  const gapsMap = new Map();
  if (Array.isArray(gapsOut)) {
    gapsOut.forEach((g) => {
      const c = normCar(g.car_number || g.number || g.car);
      if (c) gapsMap.set(c, g.gap_to_leader || g.gap || g.interval || '');
    });
  }

  let mappedResults = resOut.results.map((r, idx) => {
    const row = mapOpenWecResultRow(r, idx, series);
    if ((row.gap === '-' || !row.gap) && gapsMap.has(row.car)) {
      row.gap = gapsMap.get(row.car);
    }
    return row;
  });

  const stintsSummary = summarizeOpenWecStints(stintsOut, mappedResults);
  const stintsCountMap = new Map(stintsSummary.map((s) => [s.car, s]));
  mappedResults = mappedResults.map((row) => {
    const st = stintsCountMap.get(row.car);
    return st ? { ...row, stintCount: st.stints, pitStops: st.pitStops, bestLap: row.bestLap || st.bestLap } : row;
  });

  let mappedGrid = [];
  if (qualiOut.ok && Array.isArray(qualiOut.results) && qualiOut.results.length > 0) {
    mappedGrid = qualiOut.results.map((r, idx) => {
      const row = mapOpenWecResultRow(r, idx, series);
      return { ...row, gridPos: Number(r.position || r.pos || idx + 1) };
    });
  } else if (mappedResults.some((r) => r.gridPos && r.gridPos !== r.pos)) {
    mappedGrid = mappedResults.slice().sort((a, b) => a.gridPos - b.gridPos);
  }

  const timeline = mapOpenWecRaceControlToTimeline(rcOut);
  const sessions = sessRes.sessions.map((s) => ({
    id: s.session_id || s.id,
    label: s.name || s.session_type || 'Séance',
    timeLocal: s.start_time ? formatTimeLocal(s.start_time) : '',
  }));

  const resByCar = new Map(mappedResults.map((r) => [r.car, r]));
  const paceSummary = (Array.isArray(paceOut) ? paceOut : []).map((p) => {
    const car = normCar(p.car_number || p.number || p.car);
    const ref = resByCar.get(car) || {};
    return {
      car,
      pos: ref.pos || Number(p.position || p.rank || 99),
      cls: p.class_name || p.category || ref.cls || '',
      team: p.team_name || p.team || ref.team || '',
      driver: p.driver_name || p.driver || ref.crew || '',
      color: ref.color || '#3B82F6',
      avgLap: p.average_lap || p.avg_lap || p.pace || p.mean_lap || '',
      bestLap: p.best_lap || p.fastest_lap || ref.bestLap || '',
      topPct: p.percentile_20 || p.top_20_avg || p.median_lap || '',
    };
  }).filter((p) => p.car || p.driver).sort((a, b) => a.pos - b.pos);

  const pitSummary = (Array.isArray(pitOut) ? pitOut : []).map((pw) => {
    const car = normCar(pw.car_number || pw.number || pw.car);
    const ref = resByCar.get(car) || {};
    return {
      car,
      pos: ref.pos || 99,
      cls: pw.class_name || pw.category || ref.cls || '',
      team: pw.team_name || pw.team || ref.team || '',
      color: ref.color || '#3B82F6',
      pitStops: pw.pit_count ?? pw.stops ?? ref.pitStops ?? 0,
      avgPitTime: pw.avg_pit_duration || pw.avg_pit_time || pw.pit_time || '',
      totalPitTime: pw.total_pit_time || pw.total_duration || '',
      windowLaps: pw.window || (pw.first_pit_lap ? `T${pw.first_pit_lap}${pw.last_pit_lap ? ` → T${pw.last_pit_lap}` : ''}` : ''),
    };
  }).filter((pw) => pw.car).sort((a, b) => a.pos - b.pos);

  const consistencySummary = (Array.isArray(consOut) ? consOut : []).map((c) => {
    const car = normCar(c.car_number || c.number || c.car);
    const ref = resByCar.get(car) || {};
    return {
      car,
      pos: ref.pos || Number(c.rank || 99),
      cls: c.class_name || c.category || ref.cls || '',
      team: c.team_name || c.team || ref.team || '',
      driver: c.driver_name || c.driver || ref.driver || '',
      color: ref.color || '#3B82F6',
      stdDev: c.std_dev ?? c.stddev ?? c.consistency_score ?? c.variance ?? '',
      cleanLaps: c.clean_laps ?? c.valid_laps ?? c.laps ?? '',
      bestLap: c.best_lap || ref.bestLap || '',
    };
  }).filter((c) => c.car || c.driver).sort((a, b) => (Number(a.stdDev) || 999) - (Number(b.stdDev) || 999));

  const detail = {
    source: 'openwec',
    sessionId,
    sessions,
    grid: mappedGrid,
    results: mappedResults,
    stints: stintsOut,
    stintsSummary,
    paceSummary,
    pitSummary,
    consistencySummary,
    gaps: gapsOut,
    timeline,
  };
  state.openwecRoundCache[key] = detail;
  return detail;
}

export async function fetchOpenWecSeasonStandings(series, year = '2026', force = false) {
  if (!['wec', 'imsa', 'elms', 'alms'].includes(series)) return null;
  const key = `${series}:${year}`;
  if (!force && state.openwecStandingsCache[key]) return state.openwecStandingsCache[key];

  const hasKey = Boolean((state.apiConfig.openwecKey || '').trim());
  if (!hasKey) return null;

  const seriesData = await loadOpenWecSeriesData(series, year, force);
  if (!seriesData || !seriesData.ok) return null;

  // 1. Essayer l'endpoint standings / stats s'il est exposé
  for (const suffix of ['standings', 'stats']) {
    const res = await openWecFetch(`/api/v1/series/${encodeURIComponent(seriesData.seriesKey)}/seasons/${encodeURIComponent(year)}/${suffix}`, 1800 * 1000, force);
    if (res.ok && res.data) {
      const raw = res.data;
      const list = Array.isArray(raw) ? raw : (raw.standings || raw.drivers || raw.entries || raw.items || []);
      if (Array.isArray(list) && list.length > 0) {
        const entries = list.map((r, idx) => mapOpenWecResultRow(r, idx, series));
        const payload = { source: 'openwec', entries };
        state.openwecStandingsCache[key] = payload;
        return payload;
      }
    }
  }

  // 2. Sinon agréger les points sur les manches passées de la saison
  const pastEvents = (seriesData.events || [])
    .filter((ev) => ev.openwecEventId && (!ev.isoDate || ev.isoDate <= TODAY_ISO))
    .slice(0, 10);

  if (pastEvents.length === 0) return null;

  const roundDetails = await Promise.all(
    pastEvents.map((ev) => fetchOpenWecRoundDetail(series, year, ev, force).catch(() => null))
  );

  const ptsTable = series === 'imsa'
    ? [350, 320, 300, 280, 260, 250, 240, 230, 220, 210]
    : [25, 18, 15, 12, 10, 8, 6, 4, 2, 1];

  const carMap = new Map();
  roundDetails.forEach((det) => {
    if (!det || !Array.isArray(det.results) || det.results.length === 0) return;
    const byCls = new Map();
    det.results.forEach((r) => {
      const cKey = r.cls || 'ALL';
      if (!byCls.has(cKey)) byCls.set(cKey, []);
      byCls.get(cKey).push(r);
    });
    byCls.forEach((rows) => {
      const allZero = rows.every((r) => !r.roundPts && !r.pts);
      rows.forEach((r, idx) => {
        const addPts = allZero && !r.isDnf ? (ptsTable[idx] || 0) : Number(r.roundPts || r.pts || 0);
        const k = `${r.cls || ''}:${r.car || r.team}`;
        const prev = carMap.get(k) || { ...r, pts: 0 };
        prev.pts += addPts;
        if (!prev.crew && r.crew) prev.crew = r.crew;
        carMap.set(k, prev);
      });
    });
  });

  const entries = Array.from(carMap.values())
    .sort((a, b) => b.pts - a.pts);

  // Recalculer pos par classe
  const clsCounters = new Map();
  entries.forEach((e) => {
    const c = e.cls || 'ALL';
    const nextPos = (clsCounters.get(c) || 0) + 1;
    clsCounters.set(c, nextPos);
    e.pos = nextPos;
  });

  if (entries.length === 0) return null;
  const payload = { source: 'openwec', entries };
  state.openwecStandingsCache[key] = payload;
  return payload;
}

export async function fetchOpenWecLiveSession(series, year = '2026', force = false, allowLatestFallback = false) {
  if (!['wec', 'imsa', 'elms', 'alms'].includes(series)) return null;
  const hasKey = Boolean((state.apiConfig.openwecKey || '').trim());
  if (!hasKey) return null;

  const seriesData = await loadOpenWecSeriesData(series, year, force);
  if (!seriesData || !seriesData.ok || !seriesData.events.length) return null;

  const todayMs = new Date(`${TODAY_ISO}T12:00:00`).getTime();
  let isSimulatedTest = false;
  let activeEv = seriesData.events.find((ev) => {
    if (!ev.isoDate) return false;
    const diff = Math.abs(new Date(`${ev.isoDate}T12:00:00`).getTime() - todayMs) / 86400000;
    return diff <= 3;
  });

  if (!activeEv && allowLatestFallback) {
    const pastEvents = seriesData.events
      .filter((ev) => ev.openwecEventId && (!ev.isoDate || ev.isoDate <= TODAY_ISO))
      .sort((a, b) => String(b.isoDate || '').localeCompare(String(a.isoDate || '')));
    activeEv = pastEvents[0] || seriesData.events.find((ev) => ev.openwecEventId) || null;
    if (activeEv) isSimulatedTest = true;
  }
  if (!activeEv?.openwecEventId) return null;

  const sessRes = await fetchOpenWecSessions(seriesData.seriesKey, year, activeEv.openwecEventId, force);
  if (!sessRes.ok || !sessRes.sessions.length) return null;

  const targetSess =
    sessRes.sessions.find((s) => /race|course/i.test(String(s.session_type || s.name || s.type || ''))) ||
    sessRes.sessions[sessRes.sessions.length - 1];
  const sessionId = targetSess.session_id || targetSess.id;
  if (!sessionId) return null;

  const [resOut, rcOut, gapsOut] = await Promise.all([
    fetchOpenWecSessionResults(sessionId, force),
    fetchOpenWecSessionRaceControl(sessionId, force),
    fetchOpenWecSessionGaps(sessionId, force),
  ]);
  if (!resOut.ok || !resOut.results.length) return null;

  const gapsMap = new Map();
  if (Array.isArray(gapsOut)) {
    gapsOut.forEach((g) => {
      const c = normCar(g.car_number || g.number || g.car);
      if (c) gapsMap.set(c, g.gap_to_leader || g.gap || g.interval || '');
    });
  }

  const results = resOut.results.map((r, idx) => {
    const row = mapOpenWecResultRow(r, idx, series);
    if ((row.gap === '-' || !row.gap) && gapsMap.has(row.car)) row.gap = gapsMap.get(row.car);
    return row;
  });

  const payload = {
    source: 'openwec',
    isSimulatedTest,
    eventName: activeEv.name,
    eventDate: activeEv.isoDate || activeEv.date || '',
    sessionName: targetSess.name || targetSess.session_type || 'Séance',
    results,
    timeline: mapOpenWecRaceControlToTimeline(rcOut),
  };
  state.openwecLiveCache[series] = payload;
  return payload;
}


export async function fetchOpenWecSessionSwitch(series, season, ev, targetSessionId, force = false) {
  const key = `${series}:${season}:${ev.rd || ev.openwecEventId || ev.name}`;
  const baseDetail = state.openwecRoundCache[key];
  if (!targetSessionId) return baseDetail || null;

  const [resOut, stintsOut, rcOut, gapsOut, paceOut, pitOut, consOut] = await Promise.all([
    fetchOpenWecSessionResults(targetSessionId, force),
    fetchOpenWecSessionStints(targetSessionId, force),
    fetchOpenWecSessionRaceControl(targetSessionId, force),
    fetchOpenWecSessionGaps(targetSessionId, force),
    fetchOpenWecSessionPace(targetSessionId, force),
    fetchOpenWecSessionPitWindow(targetSessionId, force),
    fetchOpenWecSessionConsistency(targetSessionId, force),
  ]);

  if (!resOut.ok || !resOut.results.length) return baseDetail || null;

  const gapsMap = new Map();
  if (Array.isArray(gapsOut)) {
    gapsOut.forEach((g) => {
      const c = normCar(g.car_number || g.number || g.car);
      if (c) gapsMap.set(c, g.gap_to_leader || g.gap || g.interval || '');
    });
  }

  let mappedResults = resOut.results.map((r, idx) => {
    const row = mapOpenWecResultRow(r, idx, series);
    if ((row.gap === '-' || !row.gap) && gapsMap.has(row.car)) {
      row.gap = gapsMap.get(row.car);
    }
    return row;
  });

  const stintsSummary = summarizeOpenWecStints(stintsOut, mappedResults);
  const stintsCountMap = new Map(stintsSummary.map((s) => [s.car, s]));
  mappedResults = mappedResults.map((row) => {
    const st = stintsCountMap.get(row.car);
    return st ? { ...row, stintCount: st.stints, pitStops: st.pitStops, bestLap: row.bestLap || st.bestLap } : row;
  });

  const resByCar = new Map(mappedResults.map((r) => [r.car, r]));
  const paceSummary = (Array.isArray(paceOut) ? paceOut : []).map((p) => {
    const car = normCar(p.car_number || p.number || p.car);
    const ref = resByCar.get(car) || {};
    return {
      car, pos: ref.pos || 99, cls: p.class_name || ref.cls || '', team: p.team_name || ref.team || '',
      driver: p.driver_name || p.driver || ref.crew || '', color: ref.color || '#3B82F6',
      avgLap: p.average_lap || p.avg_lap || p.pace || '', bestLap: p.best_lap || ref.bestLap || '',
      topPct: p.percentile_20 || p.median_lap || '',
    };
  }).filter((p) => p.car || p.driver).sort((a, b) => a.pos - b.pos);

  const pitSummary = (Array.isArray(pitOut) ? pitOut : []).map((pw) => {
    const car = normCar(pw.car_number || pw.number || pw.car);
    const ref = resByCar.get(car) || {};
    return {
      car, pos: ref.pos || 99, cls: pw.class_name || ref.cls || '', team: pw.team_name || ref.team || '',
      color: ref.color || '#3B82F6', pitStops: pw.pit_count ?? pw.stops ?? ref.pitStops ?? 0,
      avgPitTime: pw.avg_pit_duration || pw.avg_pit_time || '', totalPitTime: pw.total_pit_time || '',
      windowLaps: pw.window || (pw.first_pit_lap ? `T${pw.first_pit_lap}${pw.last_pit_lap ? ` → T${pw.last_pit_lap}` : ''}` : ''),
    };
  }).filter((pw) => pw.car).sort((a, b) => a.pos - b.pos);

  const consistencySummary = (Array.isArray(consOut) ? consOut : []).map((c) => {
    const car = normCar(c.car_number || c.number || c.car);
    const ref = resByCar.get(car) || {};
    return {
      car, pos: ref.pos || 99, cls: c.class_name || ref.cls || '', team: c.team_name || ref.team || '',
      driver: c.driver_name || c.driver || ref.driver || '', color: ref.color || '#3B82F6',
      stdDev: c.std_dev ?? c.stddev ?? c.consistency_score ?? '', cleanLaps: c.clean_laps ?? c.laps ?? '',
      bestLap: c.best_lap || ref.bestLap || '',
    };
  }).filter((c) => c.car || c.driver).sort((a, b) => (Number(a.stdDev) || 999) - (Number(b.stdDev) || 999));

  const switched = {
    ...(baseDetail || {}),
    source: 'openwec',
    sessionId: targetSessionId,
    results: mappedResults,
    stints: stintsOut,
    stintsSummary,
    paceSummary,
    pitSummary,
    consistencySummary,
    gaps: gapsOut,
    timeline: mapOpenWecRaceControlToTimeline(rcOut),
  };
  state.openwecRoundCache[key] = switched;
  return switched;
}
