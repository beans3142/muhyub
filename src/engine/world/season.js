// 산문에서 보내는 한 해의 여름과 겨울(LIFE.SEASON). 봄 점검과 가을 심사 사이에 또래와 아랫사람의 일을 넣는다. 자료는 src/data/world/season.js
//  - 제자 자리의 또래는 점검에서 견주는 그 셋이다(P.member.mates). 새 사람을 만들지 않는다
//  - 사형 자리에서 처음 맡은 아이는 한 생에 하나이고, 자라서 뒤 편에 다시 나온다(P.v2.season.kid)
//  - 두 해에 한 번을 넘지 않고, 이어지는 이야기가 도는 해와 소식이 온 해(src/engine/world/hall.js)에는 쉰다
(function (G) {
'use strict';
const LIFE = G.LIFE, LV = LIFE && LIFE.LEV, H = LIFE && LIFE.HALL; if (!LV || !H) return;
const SN = LIFE.SEASON = { list: G.SEASON_STORY || [] }, BY = {}; for (const s of SN.list) BY[s.id] = s;
const GAP = 2, P_YEAR = 0.6;
const I = () => LIFE._in, st = P => P.v2.season = P.v2.season || { done: {}, last: -99, kid: null };
const busy = P => !!(P.jail || P.captivity || P.closed || P.plan === '폐관' || P.hurt >= 2 || P.chain && !P.chain.paused);
const facOf = P => { const m = P.member; if (!m || !['정식', '직계', '방계'].includes(m.kind) || m.disc === '속가제자') return null; const f = I().facDef(m.fid); return f && ['sect', 'clan'].includes(f.lad) ? f : null; };
const home = (P, f) => LIFE.indoors(P) || f.lad === 'clan' && P.place === f.at;
const here = (P, n) => n && n.alive !== false && !n.gone && !n.captive && !n.far && (!n.fid || n.fid === P.member.fid) && !(n.rels || []).some(r => ['원수', '정인', '배우자', '혼약'].includes(r));
const peers = P => ((P.member && P.member.mates) || []).filter(n => here(P, n) && Math.abs((n.age || P.age) - P.age) <= 4).slice(0, 2);
const pose = P => H.seat(P); // 자리를 가르는 잣대는 소식 이야기와 같다
const kidOk = (P, s) => { const T = st(P), k = T.kid; if (!s.kid) return true; if (s.kid === 'new') return !k; return here(P, k) && T.done[s.after] != null && P.year - T.done[s.after] >= s.gap; };
SN.can = (P, s) => { const f = facOf(P), seat = f && pose(P); return !!f && seat === s.seat && P.age >= s.age[0] && P.age <= s.age[1] && st(P).done[s.id] == null && home(P, f) && !busy(P) && (s.seat !== '제자' || peers(P).length >= 2) && kidOk(P, s); };
SN.year = function (P) {
  if (!P.v2 || !P.alive || !P.member) return; const T = st(P);
  if (P.year - T.last < GAP || P.v2.queue.some(q => q.k === 'hall' && q.y === P.year || q.k === 'season') || LIFE.DIR && LIFE.DIR.tale(P)) return;
  const l = SN.list.filter(s => s.mo > (P.month || 1) && SN.can(P, s)); if (!l.length || P.R() > P_YEAR) return;
  const k = l.filter(s => s.kid === 'grown'), a = k.length ? k : l, s = a[Math.floor(P.R() * a.length)]; // 자란 아이의 다음 편이 있으면 먼저 온다
  P.v2.queue.push({ k: 'season', id: s.id, y: P.year, mo: s.mo });
};
const senior = P => P.sex === 'f' ? '사저' : '사형';
// 우는 아이가 활짝 웃는 그림으로 나오지 않게 처음 얼굴만 정한다. 자라는 것은 src/ui/core.js가 맡는다
function face(P, f, n) {
  if (typeof faceStage === 'undefined') return; if (!(P.faceMemo instanceof Map)) P.faceMemo = new Map(); if (P.faceMemo.has(n.name)) return;
  const id = n.sex === 'f' ? 'K_sect_kf_n2' : f.rel === '불' ? 'F_shaolin_0m_n1~m_ochre' : 'K_sect_km_n3'; P.faceMemo.set(n.name, { id, sex: n.sex, st: faceStage(n.age), dis: false, weak: false });
}
SN.scene = function* (P, q, mo) {
  const s = BY[q.id]; if (!s || !P.alive || q.y !== P.year || !SN.can(P, s) || LIFE.DIR && LIFE.DIR.tale(P)) return;
  const T = st(P), f = facOf(P), X = I(), clan = f.lad === 'clan', vars = {}, N = {}, tags = [];
  if (s.seat === '제자') {
    const [a, b] = peers(P), low = (a.rels || []).some(r => r === '사제' || r === '사매'); N.a = a; N.b = b; vars.a = a.name; vars.b = b.name; tags.push(low ? '존대' : '반말'); vars.cal = low ? senior(P) : (P.dharma || P.name);
  } else if (s.kid) {
    if (s.kid === 'new') { const n = X.makeNpc(P, `${f.n}의 어린 제자`, [-1, 0]); Object.assign(n, { org: f.n, fid: f.id, home: f.at, age: 8 + Math.floor(P.R() * 3), realm: 0, martial: true }); if (clan && f.sur && !n.name.startsWith(f.sur)) n.role = `${f.n}의 어린 문하`; X.meet(P, n, '후배'); T.kid = n; face(P, f, n); }
    N.kid = T.kid; vars.kid = T.kid.name; vars.cal = clan ? '스승님' : '사숙'; if (T.way) tags.push(T.way);
  }
  T.done[s.id] = T.last = P.year; P.month = mo;
  const bg = f.rel === '불' ? 'temple3' : clan ? 'manor2' : 'sect', night = /ev|kitchen|letter|pack|kid1/.test(s.id);
  const out = yield* LV.script(P, Object.assign({}, s, { bg: bg + (night ? '_night' : '') }), { n: s.n ? N[s.n] : null, vars, tags });
  if (s.kid === 'new' && out) T.way = out;
};
})(typeof window !== 'undefined' ? window : globalThis);
