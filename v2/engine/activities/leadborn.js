// 주연의 태생 값과 특성을 싸움·판정·정에 싣는다. 값은 v2/data/lead_born.js, 까닭은 docs/design/story/lead-plan.md 1단계.
// 경지는 설정(leads.js arts.realms)이 정하고, 여기서는 같은 경지 안의 세고 약함만 가른다.
(function (G) {
const LIFE = G.LIFE, B = LIFE.BORN = {}, I = () => LIFE._in;
const REAL = ['범인', '삼류', '이류', '일류', '절정', '초절정', '화경', '현경', '생사경'], STEP = { 초입: 0, 완숙: 1, 극: 2 };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const leadOf = id => { const l = id && G.LEAD_BORN[id] && G.V2_LEADS && G.V2_LEADS[id]; return l && l.tier === '주연' ? l : null; };
B.is = n => !!(n && leadOf(n.v2id));
const steps = {}; // id → [[해, 경지, 숙련]]
const table = id => steps[id] || (steps[id] = leadOf(id).arts.realms.map(([y, t]) => { const [r, s] = String(t).split(' '); return [y, Math.max(0, REAL.indexOf(r)), STEP[s] || 0]; }));
// 그해의 경지와 숙련. 주연이 아니면 null
B.realm = (id, y) => { if (!leadOf(id)) return null; let v = [0, 0, 0]; for (const r of table(id)) if (r[0] <= y) v = r; return { realm: v[1], stage: v[2] }; };
const NEED = { 삼화취정: 18, 오기조원: 20, 천인합일: 21, 반박귀진: 21 }; // 경지가 되어야 붙는 것은 해가 아니라 지금 경지를 따른다
B.traits = (id, y, cell) => { const l = leadOf(id); return l ? l.traits.born.concat(l.traits.gain.filter(g => { if (cell != null && NEED[g.n]) return cell >= NEED[g.n]; const m = /\d{4}/.exec(g.when); return !m || +m[0] <= y; }).map(g => g.n)) : []; };
// 생마다 한 번 정해지는 태생 값. 씨앗에서 뽑으므로 따로 적어 두지 않아도 같은 생에서는 늘 같다
const hash = s => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.codePointAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
B.apt = (P, id) => {
  const l = leadOf(id); if (!l) return null; const out = {};
  ['근골', '오성', '심성'].forEach((k, i) => { const [a, b] = G.LEAD_BORN[id][i]; out[k] = Math.round(a + hash(`${P ? P.seed : 0}|${id}|${k}`) * (b - a)); for (const t of l.traits.born) { const x = (G.TRAITS_ALL_BY_N || {})[t], add = x && x.fx && x.fx.add; if (add && add[k]) out[k] += add[k]; } });
  return out;
};
const DEG = { 하: 0.35, 중: 1, 상: 2, 극: 3.5 }, MULT = ['w', 'str', 'spd', 'tough', 'tec'];
// 타고난 재능의 등급이 곱함의 1을 넘는 몫을 키운다. 등급은 v2/data/lead_born.js의 LEAD_GRADE
B.deg = (id, t) => DEG[((G.LEAD_GRADE || {})[id] || {})[t]] || 1;
const graded = (x, k) => { if (!x || k === 1) return x; const o = Object.assign({}, x); for (const m of MULT) if (o[m]) o[m] = 1 + (o[m] - 1) * k; return o; };
const uses = n => (n.traits || []).map(t => graded(G.LEAD_TRAIT[t], B.deg(n.v2id, t))).filter(Boolean);
const WATER = /강|호|하$|수$|삼협|무창|한구|사시|이릉|안경|무호|과주|양주|금릉|악주|구강|월항|천주|영파|대운하/;
// 만나거나 싸우기 전에 그해의 특성과 태생 값을 그 사람에게 앉힌다
B.seat = (P, n) => {
  if (!B.is(n) || n.bornY === P.year) return n;
  if ((G.LEAD_TEMPER || {})[n.v2id]) n.temper = G.LEAD_TEMPER[n.v2id];
  n.bornY = P.year; n.apt = B.apt(P, n.v2id); n.traits = B.traits(n.v2id, P.year, (n.realm || 0) * 3 + (n.stage || 0)); if (LIFE.GROW && LIFE.GROW.traitsOf) n.traits = LIFE.GROW.traitsOf(P, n); /* 이 생에서 겪어 얻은 것 */ n.edge = []; n.edgeSeen = false;
  n.tal = 0.55 + 0.6 * clamp((n.apt.근골 + n.apt.오성) / 200, 0, 1); delete n.seenTi;
  n.qiK = 1.1; if (n.traits.some(t => (G.LEAD_TRAIT[t] || {}).immune)) n.poisonImmune = true;
  n.shown = n.traits.includes('반박귀진') ? Math.max(0, n.realm - 2) : leadOf(n.v2id).arts.veil ? Math.max(0, n.realm - 1) : n.realm; // veil: 익힌 무공이 힘을 감춘다
  return n;
};
// 같은 경지의 보통 고수에 견준 힘. 경지 하나는 열 배 안팎이라 이 폭으로는 벽을 넘지 못한다
B.pow = (P, n) => {
  if (!B.is(n)) return 1;
  if (P) B.seat(P, n);
  const a = n.apt || { 근골: 65, 오성: 65 }, u = uses(n);
  let w = 1 + (a.근골 - 65) / 220 + (a.오성 - 65) / 330;
  for (const t of u) if (t.w) w *= t.w;
  if (u.some(t => t.late)) w *= (n.age || 30) >= 45 ? 1.2 : 0.9;
  if (P) {
    const pl = (G.PLACES2 || {})[P.place] || {}, m = I().mainArt ? I().mainArt(P) : null;
    const c = { P, n, r: pl.r || '', water: WATER.test(pl.n || ''), art: m && m.def ? m.def.k : '', same: !!(P.member && P.member.fid === n.fid), climate: u.some(t => t.climate), lost: (((P.world && P.world.v2 && P.world.v2.people) || {})[n.v2id] || {}).meL || 0 };
    const f = G.LEAD_WHEN[n.v2id]; if (f) w *= f(c);
    if (c.water) for (const t of u) if (t.water) w *= t.water;
    if (P.realm > (n.realm || 0)) for (const t of u) if (t.rise) w *= t.rise;
  }
  const broken = u.some(t => t.w && t.w < 0.1);
  return broken ? w : clamp(w, 0.5, 2.6);
};
// 싸움 화면의 몸(v2/combat/engine/bout.js npcBody가 만든 것)에 태생과 특성을 입힌다. 거듭 불러도 겹치지 않는다
B.body = (P, n, b, known) => {
  if (!P || !B.is(n)) return b;
  B.seat(P, n);
  if (!b.lead0) b.lead0 = { base: b.base.slice(), exp: b.exp, eye: b.eye };
  const a = n.apt, u = uses(n), k = b.lead0, ax = { str: 1 + (a.근골 - 65) / 400, spd: 1, tough: 1 + (a.근골 - 65) / 400, tec: 1 + (a.오성 - 65) / 400 };
  for (const t of u) for (const x of ['str', 'spd', 'tough', 'tec']) if (t[x]) ax[x] *= t[x];
  // 때와 자리의 유불리는 네 축에 고르게 든다
  const f = G.LEAD_WHEN[n.v2id] ? B.pow(P, n) / Math.max(0.01, B.powPlain(P, n)) : 1, g = Math.pow(clamp(f, 0.5, 1.5), 0.4);
  b.base = k.base.map((v, i) => +(v * ax[['str', 'spd', 'tough', 'tec'][i]] * g).toFixed(3));
  b.exp = clamp(k.exp + (a.심성 - 65) / 500 + u.reduce((s, t) => s + (t.exp || 0), 0), 0, 1);
  b.eye = Math.max(0.3, k.eye + (a.오성 - 65) / 200 + u.reduce((s, t) => s + (t.eye || 0), 0));
  b.traits = n.traits.filter(t => known.includes(t)); b.old = null; b.oldLv = 0; // 외팔·절름발이 같은 몸의 흠은 설정에 있는 사람만 가진다
  return b;
};
B.powPlain = (P, n) => { const f = G.LEAD_WHEN[n.v2id]; if (!f) return B.pow(P, n); G.LEAD_WHEN[n.v2id] = null; try { return B.pow(P, n); } finally { G.LEAD_WHEN[n.v2id] = f; } };
// 그 사람을 상대로 한 판정의 쉬움(+면 내가 쉽다)
const SIDE = { 지략: '속', 수읽기: '속', 이해: '속', 학식: '속', 의지: '뜻', 정신력: '뜻', 성품: '정', 풍모: '정', 언변: '정', 근력: '힘', 근질: '힘', 발경: '힘', 순발: '힘', 지속: '힘', 반응: '힘', 체력: '힘', 강골: '힘', 회복: '힘', 정교: '힘', 유연: '힘' };
const APT = { 속: '오성', 뜻: '심성', 힘: '근골' };
B.check = (P, n, stat) => {
  if (!B.is(n)) return 0; B.seat(P, n); const s = SIDE[stat]; if (!s) return 0;
  return clamp(Math.round(uses(n).reduce((x, t) => x + (t[s] || 0), 0) - (APT[s] ? (n.apt[APT[s]] - 65) / 5 : 0)), -25, 20);
};
// 정이 드는 빠르기. 틀어지는 쪽에는 쓰지 않는다
B.warm = (P, n) => { if (!B.is(n)) return 1; B.seat(P, n); return clamp(uses(n).reduce((x, t) => x * (t.stranger && (n.bond || 0) >= 30 ? 1 : t.warm || 1), 1), 0.6, 1.5); };
})(typeof window !== 'undefined' ? window : globalThis);
