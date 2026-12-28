// 같은 씨앗의 생을 여러 번 쓰는 검사는 한 번만 키우고 베껴 쓴다. 세상을 굴려 키우는 데가 검사에서 가장 오래 걸린다(2026-12-28).
//   copy(P)        통째로 베낀다. 난수(P.R)도 같은 자리에서 따로 이어진다. 다른 함수와 틀이 있는 객체는 그대로 가리킨다
//   once(fn)       같은 인자로 부르면 처음 한 번만 fn을 돌리고, 부를 때마다 새로 베낀 것을 준다. 인자는 글과 수만 쓴다
// 도는 중인 생(LIFE.run의 제너레이터)은 베낄 수 없다. 키우기를 멈춘 생에만 쓴다.
const copy = root => {
  const m = new Map(), cp = o => {
    if (typeof o === 'function') { if (o.rngAt === undefined) return o; if (!m.has(o)) m.set(o, global.LIFE.rng(0, o.rngAt)); return m.get(o); }
    if (!o || typeof o !== 'object') return o; if (m.has(o)) return m.get(o);
    const pr = Object.getPrototypeOf(o); let c;
    if (Array.isArray(o)) { m.set(o, c = []); for (const k of Object.keys(o)) c[k] = cp(o[k]); return c; }
    if (o instanceof Map) { m.set(o, c = new Map()); for (const [k, v] of o) c.set(cp(k), cp(v)); return c; }
    if (o instanceof Set) { m.set(o, c = new Set()); for (const v of o) c.add(cp(v)); return c; }
    if (pr !== Object.prototype && pr !== null || Object.isFrozen(o)) return o;
    m.set(o, c = Object.create(pr)); for (const k of Object.keys(o)) { const d = Object.getOwnPropertyDescriptor(o, k); if (d.get || d.set) Object.defineProperty(c, k, d); else c[k] = cp(d.value); } return c;
  };
  return cp(root);
};
const use = P => { const c = copy(P); if (c) global.LIFE._curP = c; return c; };
const once = fn => { const kept = new Map(); return (...a) => { const k = JSON.stringify(a); if (!kept.has(k)) kept.set(k, fn(...a)); return use(kept.get(k)); }; };
module.exports = { copy, use, once };
