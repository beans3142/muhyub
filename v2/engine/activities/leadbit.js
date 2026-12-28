// 주연의 작은 자리(2026-12-26 사용자: 「잡담 비무 뭐 사소한 거의 모든 상황에 대한 대사를 종류 처지 별로」, 「인연 사람들이 먼저 찾아오는 것도 … 호법이나 지도 고민상담 등」).
// 전에는 찾아가서 비무·가르침·부탁·털어놓기를 고르면 주연도 누구나 하는 글이 나왔고, 주연이 먼저 찾아오는 길은 큰 장면뿐이었다.
//  - 글은 v2/data/leadev/이름_bit.js의 G.LEAD_BIT[id] = [{ id, at, if, bg, play }]. 대본 꼴은 leadev.js와 같다. 쓰는 법은 docs/design/story/lead-events.md 「작은 자리」
//  - at이 「이야기 가르침 지도 비무 부탁 털어놓기 술 집안일 일거리 떠보기」면 내가 찾아가 그것을 골랐을 때, 「옴:…」이면 그 사람이 나를 찾아왔을 때 열린다
//  - 한 생에 한 번씩만 열린다. 남은 것이 없으면 예전 길로 간다
//  - 찾아오는 데는 까닭이 있다. 호법청은 그 사람이 정말로 벽을 넘을 해, 호법섬은 내가 벽 앞에 앉은 밤, 문병은 내가 다친 뒤, 지도와 배움은 두 사람의 경지 차이다
(function (G) {
'use strict';
const LIFE = G.LIFE, LV = LIFE && LIFE.LEV; if (!LV) return;
const I = () => LIFE._in, st = P => (P.v2.lv = P.v2.lv || { done: {}, met: {}, flag: {}, yr: {}, log: [] });
const has = (n, l) => !!n && [].concat(l).some(r => (n.rels || []).includes(r));
LV.ACT_AT = { talk: '이야기', teach: '가르침', guide: '지도', spar: '비무', ask: '부탁', confide: '털어놓기', drink: '술', home: '집안일', job: '일거리', probe: '떠보기' };
LV.COME_AT = ['호법청', '호법섬', '지도', '배움', '비무', '고민', '문병', '심심', '부탁'];
const key = (id, b) => `${id}:자리:${b.id}`, now = P => P.year * 12 + (P.month || 0);
// 그 자리에 지금 열 수 있는 토막들
const open = (P, n, at) => {
  const id = n && n.v2id, l = id && P.v2 && (G.LEAD_BIT || {})[id]; if (!l || LV.door(P, n) || has(n, '원수') || (n.bond || 0) < 0) return [];
  const s = st(P), c = LV.ctx(P, id, n); if (c.la < 12) return [];
  return l.filter(b => b.at === at && s.done[key(id, b)] == null && LV.test(c, b.if));
};
// 조건이 많이 붙은 토막일수록 지금 처지에 꼭 맞는 말이다
const pick = (P, l) => { const w = b => 1 + Math.max(...(b.if || '').split(',').map(o => o.split('&').filter(t => t && !/^(데면|가까움|깊음|!전쟁|!혼인|!먼길)$/.test(t)).length)) * 1.2 + (b.w || 0); let t = l.reduce((a, b) => a + w(b), 0) * P.R(); return l.find(b => (t -= w(b)) <= 0) || l[l.length - 1]; };
const play = function* (P, n, b, vars) { const s = st(P), k = key(n.v2id, b); s.done[k] = P.year; n._lvY = P.year; (n.log = n.log || []).push(`${P.age}세 · ${b.t || b.at.replace(/^옴:/, '')}`); const home = !b.bg && !/^옴:/.test(b.at) && (G.LEAD_HOME || {})[n.v2id]; return yield* LV.side(P, n, home ? { id: b.id, play: b.play, bg: home(LV.ctx(P, n.v2id, n), LV.COND) } : !b.bg && IN[b.at] ? { id: b.id, play: b.play, bg: IN[b.at] } : b, b.t || n.name, { here: true, vars }); }; // 배경을 적지 않았으면 그 사람이 사는 곳이다

// ---------- 내가 찾아가서 고른 일 ----------
LV.hasAct = (P, n, k) => !!LV.ACT_AT[k] && open(P, n, LV.ACT_AT[k]).length > 0;
LV.act = function* (P, n, k, base) { // base: 그 일을 하면 누구에게나 생기는 셈(기억·비용·익힘). engine/relationships/rapport.js가 준다
  const l = LV.ACT_AT[k] ? open(P, n, LV.ACT_AT[k]) : []; if (!l.length) return false;
  if (base) base(); yield* play(P, n, pick(P, l)); return true;
};

// ---------- 그 사람이 찾아온다 ----------
const GAP = 5, CAP = 2, OWN = 14; // 찾아오는 일 사이의 달수, 한 해의 수, 같은 사람이 다시 찾아오기까지의 달수
const upY = (P, id) => LIFE.GROW.atWall(P, id) ? P.year : null; // 해가 아니라 그 사람이 정말 벽 앞에 섰는지를 본다
const free = P => P.alive && !P.jail && !P.captivity && !P.closed && P.plan !== '폐관' && P.age >= 13 && !(P.chain && !P.chain.paused);
const WHY = {
  호법청: (P, n) => (n.bond || 0) >= 35 && P.realm >= 1 && (P.hurt || 0) < 2 && upY(P, n.v2id) != null && !(n._gdY > P.year - 3),
  지도: (P, n) => (n.bond || 0) >= 25 && P.arts.length > 0 && (n.realm || 0) > P.realm && (P.hurt || 0) < 2,
  배움: (P, n) => (n.bond || 0) >= 20 && P.arts.length > 0 && P.realm > (n.realm || 0) && (P.hurt || 0) < 2,
  비무: (P, n) => (n.bond || 0) >= 20 && P.realm >= 1 && (n.realm || 0) >= 1 && Math.abs(P.realm - n.realm) <= 1 && (P.hurt || 0) < 1 && !has(n, '배우자'),
  고민: (P, n) => (n.bond || 0) >= 40, 문병: (P, n) => (P.hurt || 0) >= 1 && (n.bond || 0) >= 20, 심심: (P, n) => (n.bond || 0) >= 25, 부탁: (P, n) => (n.bond || 0) >= 30,
};
const near = (P, n) => LV.nearMe(P, n);
const IN = { '옴:문병': 'inn2', '옴:호법섬': 'inn2_night' }; // 누워 있거나 벽 앞에 앉은 나를 찾아오는 자리는 방 안이다
LV.comers = P => { const s = st(P), out = []; if (!free(P)) return out;
  for (const n of P.bonds || []) { const id = n.v2id; if (!id || !(G.LEAD_BIT || {})[id] || n.alive === false || n.captive || n.gone || !near(P, n) || ((s.cameBy || {})[id] || -999) > now(P) - OWN) continue;
    for (const at in WHY) if (WHY[at](P, n)) { const l = open(P, n, '옴:' + at); if (l.length) out.push({ n, at, l, w: (at === '문병' ? 6 : at === '호법청' ? 5 : 1) * (1 + (n.bond || 0) / 40) / (1 + ((s.cameK || {})[at] || 0)) }); } }
  return out; };
// 달마다 살펴 다음 달에 올 사람을 세운다. 실제로 여는 것은 다른 장면들과 같은 차례(v2.js v2Slot)라 한 달에 물음이 겹치지 않는다
LV.come = function (P, mo) {
  if (!P.v2 || !free(P) || mo >= 12) return; const s = st(P); if (s.cameY !== P.year) { s.cameY = P.year; s.cameN = 0; }
  if (s.cameN >= CAP || (s.cameAt || -999) > now(P) - GAP || P.v2.queue.some(q => q.k === 'bit')) return;
  if (LIFE.DIR && LIFE.DIR.thread && !LIFE.DIR.thread(P)) return;
  const l = LV.comers(P); if (!l.length) return; const hot = l.some(x => x.at === '문병' || x.at === '호법청'); if (P.R() > (hot ? 0.4 : 0.13)) return;
  let t = l.reduce((a, x) => a + x.w, 0) * P.R(); const x = l.find(x => (t -= x.w) <= 0) || l[0];
  P.v2.queue.push({ k: 'bit', id: x.n.v2id, at: x.at, y: P.year, mo: mo + 1 });
};
LV.bitScene = function* (P, q, mo) {
  const x = LV.comers(P).find(x => x.n.v2id === q.id && x.at === q.at); if (!x) return; // 그사이 처지가 바뀌었으면 오지 않는다
  const s = st(P); s.cameY = P.year; s.cameN = (s.cameN || 0) + 1; s.cameAt = now(P); (s.cameBy = s.cameBy || {})[q.id] = now(P); (s.cameK = s.cameK || {})[q.at] = ((s.cameK || {})[q.at] || 0) + 1; if (q.at === '호법청') x.n._gdY = P.year;
  const b0 = x.n.bond || 0; P.month = mo; yield* play(P, x.n, pick(P, x.l));
  // 함께 익힌 날은 두 사람의 무공에 남는다. 거절한 자리(정이 거의 오르지 않거나 내린다)에는 남지 않는다
  if (LIFE.GROW && P.alive && (x.n.bond || 0) - b0 >= 5 || (x.n.bond || 0) >= 100 && LIFE.GROW) { if (q.at === '지도') LIFE.GROW.taughtMe(P, x.n); else if (q.at === '배움') LIFE.GROW.taughtBy(P, x.n); else if (q.at === '호법청') LIFE.GROW.teach(P, x.n, 0.4, '호법'); }
};
// 내가 벽 앞에 앉은 밤에 와서 곁을 지키겠다고 한다. 맡기면 그 사람을 돌려준다(engine/life.js breakYear). 스승이나 부모가 지켜 주는 밤에는 오지 않는다
LV.guard = function* (P) {
  if (!P.v2 || P.auto) return null;
  const l = (P.bonds || []).filter(n => n.v2id && n.alive !== false && !n.captive && !n.gone && (n.bond || 0) >= 35 && (n.realm || 0) >= P.realm && near(P, n)).map(n => ({ n, l: open(P, n, '옴:호법섬') })).filter(x => x.l.length).sort((a, b) => (b.n.bond || 0) - (a.n.bond || 0))[0];
  if (!l) return null; return (yield* play(P, l.n, pick(P, l.l))) === '맡김' ? l.n : null;
};
// 곁을 지킨 사람이 끝난 뒤에 하는 한마디. 자리: 벽넘음 벽막힘 벽구함
LV.guardSay = (P, n, kind) => { const t = n && n.v2id && LV.line(P, n, kind); return t ? `"${LIFE.SP && LIFE.SP.MARK || ''}${t}"` : ''; };
})(typeof window !== 'undefined' ? window : globalThis);
