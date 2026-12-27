// 사건 하나하나에 맞춘 수·꼴(src/data/dialogue/rp_ev_p*.js)을 담는 곳. 여러 묶음이 같은 사건 제목에 항목을 쓰면,
// 나중에 읽히는 파일의 `E['제목'] = {...}`가 앞의 것을 통째로 덮어써서 수와 꼴이 사라졌다(4차 검수 p08 보고).
// 그래서 넣을 때 합친다: add·deny는 이어 붙이고, vary는 선택지마다 이어 붙인다. kind는 먼저 쓴 것을 두고, only는 어느 하나라도 켜면 켠다.
(function (G) {
  if (G.RP_EV && G.RP_EV.__merge) return;
  const raw = G.RP_EV || {};
  const merge = (a, b) => {
    if (!a) return b;
    if (!b || a === b || (a.parts && a.parts.includes(b))) return a;
    const out = Object.assign({}, a);
    out.kind = a.kind || b.kind;
    out.only = !!(a.only || b.only);
    { const ids = new Set((a.add || []).map(x => x && x.id)); out.add = (a.add || []).concat((b.add || []).filter(x => !(x && ids.has(x.id)))); } // 같은 수를 두 번 넣으면 하나만
    out.deny = (a.deny || []).concat(b.deny || []);
    if (a.vary || b.vary) {
      out.vary = Object.assign({}, a.vary || {});
      for (const [k, v] of Object.entries(b.vary || {})) { const have = out.vary[k] || []; out.vary[k] = have.concat(v.filter(f => !have.some(h => h[1] === f[1]))); }
    }
    out.parts = (a.parts || [a]).concat(b.parts || [b]); // 제목이 같은 다른 사건을 가르는 데 쓴다(RP.pickEV)
    for (const k of Object.keys(b)) if (!['parts', 'kind', 'only', 'add', 'deny', 'vary'].includes(k) && out[k] === undefined) out[k] = b[k];
    return out;
  };
  G.RP_EV_MERGE = merge;
  G.RP_EV = new Proxy(raw, {
    get: (t, k) => (k === '__merge' ? true : t[k]),
    set: (t, k, v) => { t[k] = typeof k === 'string' && v && typeof v === 'object' ? merge(t[k], v) : v; return true; },
    defineProperty: (t, k, d) => {
      if ('value' in d && d.value && typeof d.value === 'object') d = Object.assign({}, d, { value: merge(t[k], d.value) });
      return Reflect.defineProperty(t, k, d);
    },
  });
})(typeof window !== 'undefined' ? window : globalThis);
