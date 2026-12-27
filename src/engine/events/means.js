// 내가 가진 것으로 여는 길(docs/rules/choices.md O6·O7·O8, 2026-12-25 사용자: 「선택지 좁음의 문제가 여전히 드러남. 근본적 해결이 필요」).
// 까닭: 사건 셋 가운데 둘이 새 장면 형식(src/engine/events/act.js)으로 바뀌었는데 그 화면에는 처지별 층이 돌지 않고, 손으로 적은 길은 거의 누구에게나 같은 두세 개였다.
// 여기서는 장면마다 따로 써 둔 길(src/data/events/more_*.js, G.ACT_MORE['사건/갈래'])을 지금 내 처지에 맞는 것만 골라 바탕 길과 함께 넷까지 세운다.
//  - 바탕 길의 첫째와 마지막(대개 물러서는 길)은 늘 남긴다. 자리가 모자라면 가운데 것이 해마다 돌아가며 빠진다
//  - 처지로 여는 길은 한 화면에 둘까지. 다친 몸처럼 막는 처지는 각 장면의 if가 맡는다
// 길을 쓰는 법: G.ACT_MORE['bd_debt/pawn'] = (c, K) => [K.lead(c) && { id, t, res }, …]. 결과의 꼴은 src/engine/events/act.js와 같다. id는 바탕 길과 겹치지 않게 x_로 시작한다
(function (G) {
  'use strict';
  const LIFE = G.LIFE; if (!LIFE) return;
  const I = () => LIFE._in, M = G.ACT_MORE = G.ACT_MORE || {};
  const hash = s => { let x = 7; for (const ch of String(s || '')) x = (x * 31 + ch.charCodeAt(0)) >>> 0; return x; };
  const has = (P, ...l) => (P.traits || []).some(t => l.includes(t.n));
  // 가진 것 읽기. 모두 게임에 실제로 있는 값이다
  const K = LIFE.MEANS = {
    doc: c => Math.max((c.P.skill && c.P.skill.doctor) || 0, (c.P.skill && c.P.skill.herb) || 0) >= 100,
    rich: (c, v) => (c.P.wealth || 0) >= (v || 60),
    realm: (c, r) => (c.P.realm || 0) >= r,
    fit: c => (c.P.hurt || 0) < 2,
    light: c => (c.P.arts || []).some(a => !a.lock && a.def && /^(경공|신법|보법)$/.test(a.def.k)),
    men: c => !!LIFE.myMen && LIFE.myMen(c.P) >= 3,
    fame: (c, s) => I().stageOf(c.P.fame || 0) >= (s || 2),
    feared: c => I().stageOf(c.P.infamy || 0) >= 2,
    read: c => I().baseOf(c.P, '학식') >= 60,
    sharp: c => !!(c.me && c.me.sharp), strong: c => !!(c.me && (c.me.strong || c.me.big)), tongue: c => !!(c.me && c.me.tongue),
    close: (c, k, v) => ((c.cast[k || 'n'] || {}).bond || 0) >= (v || 40),
    scar: c => (c.P.wounds || []).length > 0 || (c.P.hurt || 0) >= 1,
    trait: (c, ...l) => has(c.P, ...l),
    // 이 일을 거들 만한 아는 사람. 찾으면 장면에 이름({pal})으로 세운다
    pal: (c, re, f) => {
      const used = new Set(Object.entries(c.cast || {}).filter(([k, v]) => v && k !== 'pal').map(([, v]) => v)); // 앞서 찾은 {pal}은 다시 찾을 수 있다
      const l = (c.P.bonds || []).filter(b => b && b.alive !== false && !b.captive && !b.missing && !b.gone && b.name && !used.has(b) && (b.bond || 0) >= 15 && (b.age || 20) >= 14 && !(b.rels || []).includes('원수') && (!re || re.test(`${b.role || ''} ${(b.rels || []).join(' ')}`)) && (!f || f(b)) && (!c.P.road || !G.LIFE.GO || G.LIFE.GO.here(c.P, b)) /* 길 위에서는 함께 가는 이와 그 고을 사람만 */);
      if (!l.length) return null; l.sort((a, b) => (b.bond || 0) - (a.bond || 0)); c.cast.pal = l[0]; c.label.pal = l[0].name; return l[0];
    },
    once: (f, ...a) => function* (c, P) { if (!f) return null; const r = f(c, P, ...a); return r && typeof r.next === 'function' ? (yield* r) || null : null; },
  };
  K.open = function (c, id, h) {
    const f = M[`${id}/${h}`] || M[`${id}/*`]; if (!f) return [];
    let l = []; try { l = f(c, K) || []; } catch (e) { if (G.process && G.process.env && G.process.env.MEANS_STRICT) throw e; l = []; }
    return l.filter(o => o && (!o.if || o.if(c)));
  };
  // 바탕 길 b와 처지 길을 합쳐 넷까지. must를 적은 바탕 길은 밀려나지 않는다(후계를 고르는 자리에서 둘째 후보가 사라지던 일)
  K.widen = function (P, c, id, h, b) {
    if (b.length < 1 || b.length > 4) return b;
    const x = K.open(c, id, h); if (!x.length) return b;
    const roll = o => hash(`${o.id}|${P.year}|${P.name || ''}`) % 1000, seen = new Set(b.map(o => o.t));
    const add = x.filter(o => !seen.has(o.t)).sort((p, q) => roll(p) - roll(q)).slice(0, Math.min(2, Math.max(0, 4 - b.filter((o, i) => o.must || i === 0 || i === b.length - 1).length))); if (!add.length) return b;
    const last = b.length > 1 ? b[b.length - 1] : null, first = b[0], mid = b.slice(1, last ? -1 : undefined);
    const room = Math.max(0, 4 - add.length - 1 - (last ? 1 : 0)), keep = new Set(mid.slice().sort((p, q) => (q.must ? 1 : 0) - (p.must ? 1 : 0) || roll(p) - roll(q)).slice(0, room));
    const out = [first, ...mid.filter(o => keep.has(o)), ...add]; if (last) out.push(last);
    (P.cnt || (P.cnt = {})).meansShown = (P.cnt.meansShown || 0) + add.length;
    return out;
  };
})(typeof window !== 'undefined' ? window : globalThis);
