// 붉은 실 자루(src/data/world/econ_story.js)를 생에 넣는다. 한 생에 한 번, 봄·여름·겨울 세 마디와 몇 해 뒤 한 마디.
// 자리(buy·carry·rob·hold)는 첫 마디를 여는 때의 처지로 정하고, 끝(풀림·굳음·나눔·빼앗김)은 LIFE.ECON의 시세(mods)와 세력의 눈(rep)에 남는다.
(function (G) {
'use strict';
const LIFE = G.LIFE, ECON = LIFE && LIFE.ECON, T = G.ECON_TALE; if (!ECON || !T) return;
const I = () => LIFE._in, REACH = ['사천', '호북', '호남', '안휘', '강남', '강북', '하남', '섬서'];
const HOLD = ['heishui', 'v2_xuelang', 'heisha', 'v2_shuanglong'];
ECON.role = function (P) {
  const m = P.member, f = m && I().facDef(m.fid);
  if (f && HOLD.includes(f.id) || f && f.lad === 'gang') return 'hold';
  if (f && f.lad === 'bandit') return 'rob';
  if (f && (f.lad === 'escort' || ['namgung', 'tang'].includes(f.id)) || P.career === 'merchant') return 'carry';
  return 'buy';
};
const shut = P => LIFE.WHEN && LIFE.WHEN.shut(P, '장사') || LIFE.boundWhy && LIFE.boundWhy(P) || P.closed || P.jail || P.captivity || P.hurt >= 3 || P.plan === '폐관' || P.chain && P.chain.id === 'war';
function canOpen(P) {
  const e = ECON.st(P), X = P.world && P.world.v2, on = id => X && X.firedSet && X.firedSet[id] != null;
  if (e.tale || !P.v2 || !X || !LIFE.LEV || !LIFE.LEV.script || P.age < 17 || P.age > 45 || shut(P) || P.chain) return false;
  if (!REACH.includes(P.region) || on('sado_war') && !on('sado_truce') || on('war1') && !on('luoyang_truce') || on('war2') && !on('beimang_truce')) return false;
  return !['demon'].includes((P.member || {}).fid);
}
// 이야기의 사람들은 생 안에서 같은 사람으로 남는다
function who(P, tale, k) {
  const c = T.cast[k], age = k === 'jeon' ? tale.a0 + 22 : c[2]; let n = (P.bonds || []).find(b => b.id === tale.who[k]); if (n) return n;
  n = I().makeNpc(P, c[3], null, { name: c[0], sex: c[1], age: age + (P.year - tale.y0), martial: false }); n.realm = 0; n.martial = false; n.age = age + (P.year - tale.y0); n.econ = k; I().meet(P, n, '아는 사람'); tale.who[k] = n.id; return n;
}
const REP = { 풀림: { tang: 5, qingcheng: 5, v2_xuelang: -6, heishui: -5 }, 굳음: { v2_xuelang: 5, heishui: 4, tang: -2 }, 나눔: { tang: 7, qingcheng: 7, heishui: 2 }, 빼앗김: { tang: -7, qingcheng: -7, namgung: -5, nokrim: 4, river: 4 } };
const MOD = { 풀림: { s: 0, k: 'free', mul: 0.6, heal: 0.6, len: 4 }, 굳음: { s: 1, k: 'corner', mul: 1.7, heal: 1.7, len: 5 }, 나눔: { s: 0, k: 'shared', mul: 1.15, heal: 0.65, len: 6 }, 빼앗김: { s: 2, k: 'robbed', mul: 2, heal: 2, len: 3 } };
ECON.settle = function (P, out) {
  const e = ECON.st(P), i = I(), m = MOD[out], jeon = e.keep['wuchang:상회']; if (jeon && jeon.name === '전만석') jeon.died = P.year; // 무창 행수의 자리는 다음 사람이 맡는다
  e.mods = e.mods.filter(x => x.l !== 'jang'); e.mods.push({ l: 'jang', s: m.s, k: m.k, mul: m.mul, heal: m.heal, until: P.year + m.len });
  for (const [f, v] of Object.entries(REP[out])) if (i.facDef(f)) i.repAdd(P, f, v);
  for (const [k, x] of Object.entries(e.keep)) if (/상회$/.test(k) && ECON.house((G.PLACES2[k.split(':')[0]] || {}).r) === G.ECON_HOUSES[0]) x.trust = Math.max(-1, Math.min(5, x.trust + ({ 풀림: -1, 굳음: 2, 나눔: 2, 빼앗김: -2 })[out]));
};
ECON.tale = function* (P, mo) {
  const e = ECON.st(P); let t = e.tale;
  if (!t) { if (mo !== 3 || !canOpen(P) || P.R() >= 0.09) return; const role = ECON.role(P); t = e.tale = { y0: P.year, a0: P.age, role, act: 0, tags: [], who: {}, out: null }; }
  if (t.out && !t.after) { if (mo !== 5 || P.year - t.endY < 3 || shut(P) || P.chain) return; t.after = P.year; const s = T.after[t.out]; yield* LIFE.LEV.script(P, s, { n: who(P, t, s.n), tags: t.tags, full: true }); return; }
  if (t.out || t.off) return;
  const due = t.act === 0 ? mo === 3 : t.act === 1 ? mo === 8 : mo === 12; if (!due || shut(P)) return;
  if (P.year - t.y0 > 4 || t.act && ECON.role(P) !== t.role && (t.role === 'rob' || t.role === 'hold')) { t.off = 1; ECON.taleOff(P); return; } // 그 자리를 떠났다. 남은 일은 남들의 손에서 끝난다
  const s = T.roles[t.role][t.act]; t.act++;
  const out = yield* LIFE.LEV.script(P, s, { n: who(P, t, s.n), tags: t.tags, full: true });
  if (!P.alive) return; if (t.act < 3) { if (out && !t.tags.includes(out)) t.tags.push(out); return; }
  t.out = MOD[out] ? out : '굳음'; t.endY = P.year; ECON.settle(P, t.out);
  (P.events = P.events || []).push(`${P.age}세에 장강 약재 값을 두고 성도 겨울 회합의 일에 얽혔다`);
};
// 처지가 바뀌어 손을 뗀 일도 시세에는 남는다
ECON.taleOff = P => { const t = ECON.st(P).tale; if (t && t.off && !t.out) { t.out = '굳음'; t.after = 1; t.endY = P.year; ECON.settle(P, '굳음'); } };
})(typeof window !== 'undefined' ? window : globalThis);
