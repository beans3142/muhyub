// 이어하기와 지난 생 기록(2026-12-22 사용자: 이어하기 만들면 안 되나, 지난 생은 최근 스무 생까지 이 기기에 글로 남겨도 된다).
//
// 이어하기: 해가 바뀌는 자리(엔진이 { tick: 'year' }를 낸 때)에서 생 전체(P)를 이 브라우저의 IndexedDB에 담는다.
//   되살릴 때는 담은 P로 LIFE.live(P)부터 다시 돈다. 그 해 안에서 고른 것은 담기지 않는다(그 해 첫머리로 돌아간다).
//   P는 서로 얽힌 객체 그물이라 JSON으로는 못 담는다. 객체마다 번호를 매겨 같은 사람·같은 물건이 되살린 뒤에도 하나로 남게 한다.
//   게임 데이터(무공·특성·숙명 정의 같은 전역 표)에 걸린 객체는 내용 대신 자리(경로)만 적고, 되살릴 때 그 자리의 원본을 다시 건다.
//   난수는 속 상태째 담는다(engine/life.js·engine/world.js의 rng.rngAt). 함수로 된 자리는 LIFE.revive가 다시 붙인다.
// 지난 생 기록: 생이 끝날 때 기록 전체 글(텍스트)을 담는다. 최근 스무 생만 남기고 오래된 것부터 지운다. 시작 화면에서 내려받는다.
(function (root) {
  'use strict';
  const DB = 'muhyub-local', STORE_KV = 'kv', STORE_LIVES = 'lives', KEEP = 20, VERSION = 1;
  // 생 도중 바뀌는 전역 표(세계가 이름난 인물의 생사·경지를 적는다). 자리만 적으면 되살린 판에서 바뀐 값이 사라지므로 값도 함께 담는다
  // 값은 맨 윗단의 단순한 값(수·글·참거짓)만 담고 되돌린다. 안쪽 객체에는 함수가 섞여 있어 글로 담았다 덮으면 함수가 사라진다
  const MUTABLE = ['NAMED'];
  // 전역 표로 보지 않는 것: 엔진·화면 객체(생마다 다른 상태를 쥐고 있을 수 있다)
  const NOT_DATA = new Set(['LIFE', 'BOUT', 'V2', 'V4', 'WORLDSIM', 'WORLDSTORY', 'WORLDGEN', 'RECAP', 'MMAP', 'WMAP', 'MAPGEO', 'BOUT_CONDITIONS', 'V2_CAST_UI', 'Game']);

  // ---------- IndexedDB ----------
  let dbp = null;
  function db() {
    if (!dbp) dbp = new Promise((res, rej) => {
      if (!root.indexedDB) { rej(new Error('IndexedDB 없음')); return; }
      const q = indexedDB.open(DB, 1);
      q.onupgradeneeded = () => { const d = q.result; if (!d.objectStoreNames.contains(STORE_KV)) d.createObjectStore(STORE_KV); if (!d.objectStoreNames.contains(STORE_LIVES)) d.createObjectStore(STORE_LIVES, { keyPath: 'id' }); };
      q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error);
    });
    return dbp;
  }
  const tx = async (store, mode, fn) => { const d = await db(); return new Promise((res, rej) => { const t = d.transaction(store, mode), s = t.objectStore(store); let out; const r = fn(s); if (r) r.onsuccess = () => { out = r.result; }; t.oncomplete = () => res(out); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error); }); };
  const kvGet = k => tx(STORE_KV, 'readonly', s => s.get(k));
  const kvPut = (k, v) => tx(STORE_KV, 'readwrite', s => s.put(v, k));
  const kvDel = k => tx(STORE_KV, 'readwrite', s => s.delete(k));

  // ---------- 전역 표의 자리 ----------
  let staticMap = null;
  function dataKeys() { return Object.keys(root).filter(k => /^[A-Z][A-Z0-9_]+$/.test(k) && !NOT_DATA.has(k) && root[k] && typeof root[k] === 'object'); }
  function buildStatic() {
    const m = new Map();
    const walk = (o, path, d) => {
      if (!o || typeof o !== 'object' || m.has(o) || d > 6) return;
      if (o instanceof RegExp || o instanceof Set || o instanceof Map) return;
      m.set(o, path);
      for (const k of Object.keys(o)) { const v = o[k]; if (v && typeof v === 'object') walk(v, path + '\u0001' + k, d + 1); }
    };
    for (const k of dataKeys()) walk(root[k], k, 0);
    return m;
  }
  const atPath = path => path.split('\u0001').reduce((o, k) => (o == null ? o : o[k]), root);

  // ---------- 객체 그물 담기·되살리기 ----------
  // 값: 수·글·참거짓·null은 그대로. 객체는 { $: 번호 }, 전역 표는 { $s: 경로 }, 난수는 { $r: 상태 }, 정규식은 { $x: [본, 깃발] }
  // 노드: [꼴, 내용] — 꼴 A 배열, O 객체, S 집합, M 맵, D 날짜
  function encode(rootObj) {
    if (!staticMap) staticMap = buildStatic();
    const ids = new Map(), nodes = [];
    const val = v => {
      if (v === null) return null;
      const t = typeof v;
      if (t === 'number') return Number.isFinite(v) ? v : { $n: String(v) };
      if (t === 'string' || t === 'boolean') return v;
      if (t === 'undefined') return { $u: 1 };
      if (t === 'function') return v.rngAt != null ? { $r: v.rngAt } : { $f: 1 };
      if (t !== 'object') return null;
      if (v instanceof RegExp) return { $x: [v.source, v.flags] };
      const sp = staticMap.get(v); if (sp) return { $s: sp };
      let id = ids.get(v);
      if (id == null) { id = nodes.length; ids.set(v, id); nodes.push(null); queue.push([v, id]); }
      return { $: id };
    };
    const queue = [];
    const top = val(rootObj);
    while (queue.length) {
      const [o, id] = queue.pop();
      if (Array.isArray(o)) nodes[id] = ['A', o.map(val)];
      else if (o instanceof Set) nodes[id] = ['S', [...o].map(val)];
      else if (o instanceof Map) nodes[id] = ['M', [...o].map(([k, v]) => [val(k), val(v)])];
      else if (o instanceof Date) nodes[id] = ['D', o.getTime()];
      else { const c = {}; for (const k of Object.keys(o)) { const x = o[k]; if (x === undefined) continue; c[k] = val(x); } nodes[id] = ['O', c]; }
    }
    return { top, nodes };
  }
  function decode(pack) {
    const RNG = root.LIFE && root.LIFE.rng;
    const objs = pack.nodes.map(n => n[0] === 'A' ? [] : n[0] === 'S' ? new Set() : n[0] === 'M' ? new Map() : n[0] === 'D' ? new Date(n[1]) : {});
    const val = v => {
      if (v === null || typeof v !== 'object') return v;
      if ('$' in v) return objs[v.$];
      if ('$s' in v) return atPath(v.$s);
      if ('$r' in v) return RNG(0, v.$r);
      if ('$x' in v) return new RegExp(v.$x[0], v.$x[1]);
      if ('$n' in v) return Number(v.$n);
      if ('$u' in v) return undefined;
      if ('$f' in v) return undefined;
      return v;
    };
    pack.nodes.forEach((n, i) => {
      const o = objs[i];
      if (n[0] === 'A') { for (const x of n[1]) o.push(val(x)); }
      else if (n[0] === 'S') { for (const x of n[1]) o.add(val(x)); }
      else if (n[0] === 'M') { for (const [k, x] of n[1]) o.set(val(k), val(x)); }
      else if (n[0] === 'O') { for (const k of Object.keys(n[1])) o[k] = val(n[1][k]); }
    });
    return val(pack.top);
  }
  // 생 도중 바뀌는 전역 표의 값(밑줄로 시작하는 캐시는 뺀다)
  function tablesNow() {
    const out = {};
    for (const k of MUTABLE) {
      const t = root[k]; if (!t) continue;
      const ent = Array.isArray(t) ? t.map((e, i) => [i, e]) : Object.entries(t);
      out[k] = ent.map(([i, e]) => { const o = {}; if (e && typeof e === 'object') for (const kk of Object.keys(e)) { const v = e[kk]; if (kk[0] !== '_' && (v == null || ['number', 'string', 'boolean'].includes(typeof v))) o[kk] = v; } return [i, o]; });
    }
    return out;
  }
  function tablesPut(saved) {
    for (const k of Object.keys(saved || {})) {
      const t = root[k]; if (!t) continue;
      for (const [i, e] of saved[k]) { const cur = t[i]; if (!cur || typeof cur !== 'object' || !e) continue; for (const kk of Object.keys(cur)) { const v = cur[kk]; if (kk[0] !== '_' && !(kk in e) && (v == null || ['number', 'string', 'boolean'].includes(typeof v))) delete cur[kk]; } Object.assign(cur, e); }
    }
  }

  // ---------- 이어하기 ----------
  const R = root.MuhyubResume = {};
  let lastAt = 0, busy = null, writing = false, point = null, pending = null, generation = 0, expectedRev, serial = 0;
  const tabId = Math.random().toString(36).slice(2), revision = () => Date.now() + '-' + tabId + '-' + (++serial), revOf = d => d && d.meta && (d.meta.rev || d.meta.at);
  const report = (state, text, meta) => { R.state = { state, text, meta }; if (root.dispatchEvent && root.CustomEvent) root.dispatchEvent(new CustomEvent('muhyub-save', { detail: R.state })); };
  // 읽기와 쓰기를 한 트랜잭션에서 비교한다. 뒤처진 다른 탭이 최근 삶을 덮지 못한다.
  const putLife = async data => { const d = await db(); return new Promise((resolve, reject) => { const t = d.transaction(STORE_KV, 'readwrite'), store = t.objectStore(STORE_KV), get = store.get('life'); let conflict = false; get.onsuccess = () => { const current = revOf(get.result); if ((expectedRev == null ? current != null : current !== expectedRev)) { conflict = true; t.abort(); return; } try { store.put(data, 'life'); } catch (e) { reject(e); t.abort(); } }; t.oncomplete = () => { expectedRev = revOf(data); R.conflicted = false; resolve(); }; t.onerror = () => reject(t.error); t.onabort = () => reject(conflict ? Object.assign(new Error('다른 창의 저장이 앞섰다'), { name: 'SaveConflictError' }) : t.error); }); };
  const failed = e => { const conflict = e && e.name === 'SaveConflictError'; if (conflict) R.conflicted = true; report(conflict ? 'conflict' : 'failed', conflict ? '다른 창에서 삶을 새로 저장했다. 덮어쓰기를 멈췄다. 저장한 삶을 다시 불러와야 한다.' : '적어 두지 못했다. 앞서 저장한 삶은 그대로 남아 있다.'); };
  // 생성기의 지역 변수에 연간 일정이 남던 문제를 _yearState로 옮겼다. 미뤄 둔 생성기가 없는 달 경계만 중간 재개할 수 있다.
  R.boundary = (P, kind) => { point = P && (kind === 'year' || kind === 'inherit' || kind === 'month' && P._yearState && P._yearState.safe) ? { P, kind } : null; if (point && pending && pending.P === P) { const request = pending; pending = null; R.request(P, request.reason); } };
  R.request = async (P, reason = 'manual') => {
    if (!P || !P.alive) return { state: 'unavailable' };
    if (R.conflicted) return { state: 'conflict' };
    if (!point || point.P !== P) { pending = { P, reason }; report('pending', '이 일을 마치고 다음 저장 자리에서 적어 둔다.'); return { state: 'pending' }; }
    const kind = point.kind, meta = R.save(P, { auto: !!P.auto, checkpoint: kind, reason }, true); if (!meta) return { state: 'failed' };
    try { await busy; report('saved', kind === 'year' ? '해의 첫머리까지 적어 두었다.' : '지금 머문 달과 가진 것을 적어 두었다.', meta); return { state: 'saved', meta }; }
    catch (e) { failed(e); return { state: R.state.state }; }
  };
  // 해가 바뀐 자리마다 담는다(담는 데 수십 밀리초). 앞서 담던 것이 아직 쓰이는 중이면 그 해는 건너뛴다(force면 바로)
  // 몇 초에 한 번만 담던 때는 빠르게 넘기면 아홉 해나 뒤처졌다(2026-12-22 배포본 시험)
  R.save = function (P, extra, force) {
    try {
      if (!P || !P.alive) return;
      const now = Date.now(); if (!force && writing) return; lastAt = now;
      const t0 = performance.now(), pack = encode(P);
      let nm = ''; try { nm = R.nameOf ? R.nameOf(P) : P.name || ''; } catch (e) { }
      const meta = { v: VERSION, rev: revision(), at: now, name: nm, age: P.age, year: P.year, month: extra && extra.checkpoint ? P.month || 1 : 1, checkpoint: extra && extra.checkpoint || 'year', reason: extra && extra.reason || 'year', origin: P.origin && P.origin.n, place: P.place, auto: !!(extra && extra.auto), ms: Math.round(performance.now() - t0) };
      const data = { meta, pack, tables: tablesNow() };
      writing = true;
      const gen = generation, prior = busy;
      busy = Promise.resolve(prior).catch(() => {}).then(() => gen === generation ? putLife(data) : null).finally(() => { writing = false; });
      busy.catch(e => { console.warn('이어하기 저장 실패', e); failed(e); });
      return meta;
    } catch (e) { console.warn('이어하기 저장 실패', e); report('failed', '적어 두지 못했다. 앞서 저장한 삶은 그대로 남아 있다.'); }
  };
  R.peek = async function () { try { const d = await kvGet('life'); return d && d.meta && d.meta.v === VERSION ? d.meta : null; } catch (e) { return null; } };
  // 담아 둔 뒤에 이름이 바뀐 특성을 새 이름으로 읽는다(data/traits_tune.js TRAIT_RENAME)
  const renamed = pack => { let s = JSON.stringify(pack), hit = false; for (const [a, b] of Object.entries(root.TRAIT_RENAME || {})) if (s.includes(a)) { s = s.split(a).join(b); hit = true; } return hit ? JSON.parse(s) : pack; };
  R._renamed = renamed;
  R.load = async function () {
    const d = await kvGet('life'); if (!d || !d.meta || d.meta.v !== VERSION) return null;
    R.prime(); // 되살린 생이 다시 담길 때 쓸 전역 표의 자리를, 생이 표를 건드리기 전에 잡는다
    tablesPut(d.tables);
    expectedRev = revOf(d); R.conflicted = false;
    const P = decode(renamed(d.pack));
    if (root.LIFE && root.LIFE.revive) root.LIFE.revive(P);
    if (d.meta.checkpoint === 'inherit' && !P._yearState) P._inheritReady = 1;
    return { P, meta: d.meta };
  };
  R.clear = async function () { lastAt = 0; generation++; point = null; pending = null; const prior = busy; busy = Promise.resolve(prior).catch(() => {}).then(async () => { const d = await db(); await new Promise((resolve, reject) => { const t = d.transaction(STORE_KV, 'readwrite'), s = t.objectStore(STORE_KV), q = s.get('life'); q.onsuccess = () => { if (q.result) s.put(q.result, 'previous-life'); s.delete('life'); }; t.oncomplete = resolve; t.onerror = () => reject(t.error); t.onabort = () => reject(t.error); }); expectedRev = null; R.conflicted = false; }); try { await busy; } catch (e) { console.warn('이어하기 정리 실패', e); failed(e); } };
  R.previous = async () => { const d = await kvGet('previous-life'); return d && d.meta; };
  R.restorePrevious = async () => { const d = await db(); await new Promise((resolve, reject) => { const t = d.transaction(STORE_KV, 'readwrite'), s = t.objectStore(STORE_KV), a = s.get('life'), b = s.get('previous-life'); b.onsuccess = () => { const previous = b.result; if (!previous) return; previous.meta.rev = revision(); s.put(previous, 'life'); if (a.result) s.put(a.result, 'previous-life'); else s.delete('previous-life'); }; t.oncomplete = resolve; t.onerror = () => reject(t.error); t.onabort = () => reject(t.error); }); R.conflicted = false; };

  if (root.document && root.setInterval) {
    root.setInterval(() => { const g = typeof Game !== 'undefined' ? Game : root.Game; if (g && g.P && g.P.alive && !g.demo) R.request(g.P, 'periodic'); }, 30000);
    root.addEventListener('pagehide', () => { const g = typeof Game !== 'undefined' ? Game : root.Game; if (g && g.P && g.P.alive && !g.demo) R.request(g.P, 'leave'); });
  }
  R._encode = encode; R._decode = decode; R._tablesNow = tablesNow; R._tablesPut = tablesPut;
  // 전역 표의 자리는 생이 시작되기 전에 잡아 둔다(생 도중에 표에 붙은 생의 객체를 표로 잘못 보지 않게)
  R.prime = () => { if (!staticMap) { try { staticMap = buildStatic(); } catch (e) { console.warn(e); } } };

  // ---------- 지난 생 기록 ----------
  R.archive = async function (entry) {
    try {
      const id = entry.id || (Date.now() + '-' + Math.floor(Math.random() * 1e6));
      await tx(STORE_LIVES, 'readwrite', s => s.put(Object.assign({ id, at: Date.now() }, entry)));
      const all = await R.lives(true);
      for (const old of all.slice(KEEP)) await tx(STORE_LIVES, 'readwrite', s => s.delete(old.id));
    } catch (e) { console.warn('지난 생 기록 저장 실패', e); }
  };
  // 최근 것부터. full이 아니면 글 본문은 빼고 머리만
  R.lives = async function (full) {
    try {
      const all = (await tx(STORE_LIVES, 'readonly', s => s.getAll())) || [];
      all.sort((a, b) => b.at - a.at);
      return full ? all : all.map(({ text, ...rest }) => Object.assign(rest, { size: (text || '').length }));
    } catch (e) { return []; }
  };
  R.lifeText = async id => { try { const x = await tx(STORE_LIVES, 'readonly', s => s.get(id)); return x ? x.text : ''; } catch (e) { return ''; } };
  R.download = function (name, text) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' })); a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  };
})(typeof window !== 'undefined' ? window : globalThis);
