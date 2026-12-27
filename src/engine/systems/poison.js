// 독 장부(2026-12-27 사용자: 독 쪽을 개편할 것). src/engine/combat/statuses.js의 독학(P.toxicology)을 사람 말로 다시 묶는다.
//  배운 것은 「아는 독」으로 쌓이고, 아는 독이 늘면 처방이 하나씩 열린다. 장면에서는 LIFE.POISON.learn(P, 몇)으로 배운다.
//  LIFE.POISON = { knows(P) 독을 다루는 사람인가 · level(P) 0~4 · word(P) 그 솜씨를 부르는 말 · learn(P, n, 어디서) · teach(P, 독 열쇠) · herb(P, 몇) 재료를 거둔다
//                  known(P) 아는 독 목록 · held(P) 가진 것 · inMe(P) 내 몸에 든 것 · rows(P) 화면에 보일 줄 · why(P) 왜 이 장부가 보이는가 }
//  글에 숫자를 쓰지 않는다. 가짓수와 양은 말로 센다.
(function (G) {
'use strict';
const LIFE = G.LIFE, S = LIFE && LIFE.STA, C = G.BOUT_CONDITIONS; if (!S || !C) return;
const P0 = LIFE.POISON = {}, I = () => LIFE._in;
const ORDER = ['mihun', 'sleeping', 'paralytic', 'tendon', 'blood', 'breath', 'confession', 'sangong', 'frost', 'ember', 'heart', 'huagu', 'heding', 'slow', 'wuxing', 'jincan'];
const byId = id => C.byPoison[id] || null;

P0.level = P => { const v = S.skill(P); return v < 12 ? 0 : v < 30 ? 1 : v < 55 ? 2 : v < 78 ? 3 : 4; };
P0.word = P => ['독을 모른다', '독초 이름을 몇 안다', '손에 익어 간다', '독을 다룰 줄 안다', '독으로 이름이 났다'][P0.level(P)];
P0.knows = function (P) { const t = P.toxicology; if (!t) return false; return (t.identified || []).length > 0 || (t.recipes || []).length > 0 || P0.level(P) >= 2 || Object.values(t.stock || {}).some(n => n > 0); };
P0.known = P => ((P.toxicology || {}).identified || []).map(byId).filter(Boolean);
P0.has = (P, id) => ((P.toxicology || {}).identified || []).includes(id);
P0.held = function (P) { const t = S.ensure(P), l = []; for (const [k, n] of Object.entries(t.stock)) { if (!(n > 0)) continue; const cure = k.startsWith('antidote_'), d = byId(cure ? k.slice(9) : k); l.push({ id: k, n: d ? d.n + (cure ? '의 해약' : '') : cure ? '해약' : '이름 모를 봉한 독', cure, count: n, known: !d || P0.has(P, d.id) || (t.recipes || []).includes(d.id), d }); } return l; };
P0.inMe = function (P) { const l = []; for (const [k, s] of Object.entries(P.statuses || {})) { const d = C.catalog[k]; if (!d || !(s.power > 0.01) || s.trigger && !s.triggered && !s.known) continue; l.push({ key: k, n: s.identified ? d.n : d.symptom, hard: s.power >= 2 ? '심하다' : s.power >= 1 ? '뚜렷하다' : '가볍다', hidden: (s.onsetDays || 0) > 0, identified: !!s.identified }); } return l; };

// 장면에서 배운다. 아는 독이 늘고, 늘다 보면 처방이 열린다
P0.learn = function (P, n = 1, from) {
  const t = S.ensure(P), i = I(), was = P0.level(P);
  t.skill = Math.min(80, t.skill + 6 * n); t.mastery.identify = Math.min(100, (t.mastery.identify || 0) + 3 * n);
  const cap = Math.floor(S.skill(P) / 25); // 아는 솜씨보다 센 독은 이름만으로도 못 가린다
  for (let k = 0; k < n; k++) {
    const next = ORDER.map(byId).filter(d => d && d.tier <= cap && !t.identified.includes(d.id))[0]; if (!next) break;
    t.identified.push(next.id);
  }
  // 아는 것이 쌓이면 빚는 법까지 손에 잡힌다. 센 독일수록 늦다
  for (const id of t.identified) { const d = byId(id); if (!d || t.recipes.includes(id)) continue; if (t.identified.length >= 2 + d.tier * 2 && S.skill(P, 'brew') + 10 >= d.tier * 25) t.recipes.push(id); }
  if (P0.level(P) > was && i.say) i.say(P, `독을 보는 눈이 한 자리 올라갔다. ${P0.word(P)}.`, 'ok', P.month);
  else if (from && i.say) i.say(P, `${from} 독을 하나 더 알게 되었다.`, 'act', P.month);
  return t.identified.length;
};
// 이 독 하나를 알게 된다(장면이 이름을 집어 줄 때)
P0.teach = function (P, id) { const t = S.ensure(P), d = byId(id); if (!d) return false; if (!t.identified.includes(id)) t.identified.push(id); if (!t.recipes.includes(id) && S.skill(P, 'brew') + 10 >= d.tier * 25) t.recipes.push(id); t.skill = Math.min(80, t.skill + 4); return true; };
// 약초꾼이 산에서 거두는 재료. 독초와 독충, 광물
P0.herb = function (P, n = 1, kind) { const t = S.ensure(P); const k = kind || 'herb'; t.materials[k] = (t.materials[k] || 0) + n; return t.materials[k]; };
P0.stock = function (P, id, n = 1) { const t = S.ensure(P); t.stock[id] = Math.max(0, (t.stock[id] || 0) + n); return t.stock[id]; };

// 왜 이 장부가 내게 보이는가. 한 줄로 적어 둔다(소지품 화면에서 접힌 칸의 설명)
P0.why = function (P) {
  const t = P.toxicology || {};
  if (P.member && P.member.fid === 'tang') return '당가 사람은 어릴 때부터 독을 만진다';
  if ((P.arts || []).some(a => /독|고|산공/.test((a.def && (a.def.n + ' ' + (a.def.k || ''))) || ''))) return '익힌 무공이 독을 쓴다';
  if (P.career === 'doctor' || P.career === 'herb') return '약을 다루는 손은 독도 다룬다';
  if ((t.identified || []).length) return '배워서 아는 독이 있다';
  if (P0.inMe(P).length) return '몸에 남은 것을 살펴야 한다';
  return '';
};
// 화면에 보일 줄: 아는 독, 가진 것, 몸에 든 것
P0.rows = function (P) {
  const t = S.ensure(P), N = n => LIFE.nativeN ? LIFE.nativeN(n) : String(n);
  const mat = [['herb', '약초'], ['venom', '독초와 독충'], ['mineral', '광물']].filter(([k]) => t.materials[k] > 0).map(([k, n]) => `${n} ${t.materials[k] > 10 ? '넉넉하다' : N(t.materials[k]) + ' 줌'}`);
  return {
    word: P0.word(P), why: P0.why(P), mats: mat,
    known: P0.known(P).map(d => ({ n: d.n, cook: (t.recipes || []).includes(d.id), how: d.routes.map(r => ({ needle: '침이나 암기에 발라 쓴다', contact: '살갗에 닿으면 든다', ingest: '먹거나 마시면 든다', inhaled: '숨으로 든다' })[r]).join(' · ') })),
    held: P0.held(P), inMe: P0.inMe(P),
    samples: (t.samples || []).map(s => ({ n: s.identified ? (byId(s.id) || {}).n || '봉한 독' : '아직 이름을 모르는 것', where: (G.PLACES2 && G.PLACES2[s.where] || {}).n || '거둔 데를 적어 두었다' })),
  };
};
})(typeof window !== 'undefined' ? window : globalThis);
