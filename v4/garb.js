// 때에 맞춰 갈아입는 옷(설계: docs/design/world/v4-map-walk.md 「때에 맞춰 갈아입는 옷」). 얼굴과 머리는 그대로 두고 옷만 바꾼다
//  V4.garb.month(P)  달이 바뀔 때 새로 치른 혼례와 초상을 본다   me(P, 말)  내 말   kin(P, n, 말)  함께 사는 식구의 말
//  혼례를 올린 달은 혼례복, 부모나 배우자를 보낸 뒤 아홉 달은 상복, 살림이 넉넉한 집의 정월은 비단옷. 겪은 것은 P.scn.garb에 남는다
(function (G) {
'use strict';
const LIFE = G.LIFE, V4 = G.V4 = G.V4 || {}, W = V4.garb = {}; if (!LIFE) return;
const now = P => P.year * 12 + (P.month || 1), has = (n, re) => (n.rels || []).some(r => re.test(r)), NEAR = /^(아버지|어머니|배우자)$/, HOME = /^(아버지|어머니|배우자|형제자매|자식)$/, id = n => n.id || n.name;
const lost = P => (P.bonds || []).filter(n => n.alive === false && has(n, NEAR));
const S = P => { P.scn = P.scn || { done: {}, live: null, tags: [], last: 0 }; return P.scn.garb = P.scn.garb || { seen: lost(P).map(id), wed: P.married || 0, k: '', till: 0 }; };
// 갇힌 몸과 출가한 몸은 갈아입지 않는다. 문파에 매인 몸도 혼례와 초상은 치르지만 설빔은 입지 않는다
const tied = P => P.jail || P.captivity || P.age < 3 || P.member && LIFE.ordained && LIFE.ordained(P);
W.month = P => { const s = S(P), t = now(P); for (const n of lost(P)) if (!s.seen.includes(id(n))) { s.seen.push(id(n)); if (n.died == null || P.year - n.died <= 1) { s.k = '상복'; s.till = t + 8; } } if (P.married && P.married !== s.wed) { s.wed = P.married; if (P.year - P.married <= 1) { s.k = '혼례복'; s.till = t; } } const g = W.of(P); if (g !== (s.on || '')) { s.on = g; if (V4.flow) V4.flow.art = ''; if (V4.folk) for (const m of V4.folk.on || []) if (m.who && m.k) m.k = W.kin(P, m.who, V4.cast.suit(Object.assign({}, m, { k: null }))); } /* 입을 때도 벗을 때도 말을 새로 입힌다 */ };
W.of = P => { if (!P || !P.scn || !P.scn.garb || tied(P)) return ''; const s = P.scn.garb; if (s.k && now(P) <= s.till) return s.k; return P.month === 1 && !(LIFE.indoors && LIFE.indoors(P)) && (P.wealth || 0) >= 30 ? '비단옷' : ''; };
const on = (k, g) => g ? V4.cast.over(k.split('^차림')[0], g, g === '상복' || g === '혼례복' ? { hat: null } : undefined) : k;
W.me = (P, k) => { const g = W.of(P); return g ? on(k, g) : V4.cast.house(k, { id: (V4.flow && V4.flow.art) || k, fid: P.member && P.member.fid || '', plain: !P.member || /_civ/.test(k), me: 1 }); };
W.kin = (P, n, k) => { const g = W.of(P); if (!g || n.apart || n.home !== P.place || !has(n, g === '혼례복' ? /^배우자$/ : HOME)) return k; return on(k, g); };
})(typeof window !== 'undefined' ? window : globalThis);
