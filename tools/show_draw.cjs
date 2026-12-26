// 뽑기 장면(data/draw/*.js)을 여러 처지로 펴서 나란히 읽는다. 플레이어가 보는 글 그대로다.
// node tools/show_draw.cjs 사건/갈래 [처지 이름,…|모두] [씨앗]   · 처지 이름은 아래 SELF. 결과까지 편다
const fs = require('fs'), path = require('path'), vm = require('vm'); process.chdir(path.join(__dirname, '..')); global.window = global;
for (const m of fs.readFileSync('v2/index.html', 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) vm.runInThisContext(fs.readFileSync(m[1], 'utf8'), { filename: m[1] });
LIFE.init(); const S = LIFE.ACT, I = LIFE._in, D = LIFE.DRAW; D.strict = true;
const F = { 이름남: 600000 }; // 명진강호(engine/life.js FAME_STAGE)
// 처지: [나를 바꾸기(P), 상대를 바꾸기(P, n), 지난 일]
const SELF = {
  보통: [P => {}, (P, n) => { n.bond = 12; }],
  강자: [P => { P.realm = 5; }, (P, n) => { n.bond = 12; }],
  강한벗: [P => { P.realm = 5; }, (P, n) => { n.bond = 70; }],
  약자: [P => { P.realm = 0; }, (P, n) => { n.bond = 12; n.realm = 3; }],
  이름난: [P => { P.realm = 4; P.fame = F.이름남; P.epithet = '낙화검'; }, (P, n) => { n.bond = 40; }],
  조금알려진: [P => { P.realm = 3; P.fame = 60000; P.epithet = '청죽'; }, (P, n) => { n.bond = 5; }],
  크게다친: [P => { P.hurt = 2; }, (P, n) => { n.bond = 30; }],
  가난한벗: [P => { P.wealth = 4; }, (P, n) => { n.bond = 40; }],
  빈손: [P => { P.wealth = 0; }, (P, n) => { n.bond = 12; }],
  부자벗: [P => { P.wealth = 3000; }, (P, n) => { n.bond = 45; }],
  큰부자: [P => { P.wealth = 3000; }, (P, n) => { n.bond = 12; }],
  틀어진: [P => {}, (P, n) => { n.bond = -20; }],
  원수: [P => {}, (P, n) => { n.bond = -50; n.rels = ['원수']; }],
  집안원수: [P => {}, (P, n) => { n.bond = -60; n.rels = ['원수']; P.flags = P.flags || {}; P.flags.familyFoe = n.id; }],
  강한원수: [P => { P.realm = 5; }, (P, n) => { n.bond = -50; n.rels = ['원수']; }],
  덤벼든: [P => {}, (P, n) => { n.bond = 0; n.rels = ['습격자']; }],
  또덤벼든: [P => {}, (P, n) => { n.bond = 0; n.rels = ['습격자']; n.spared = P.year - 3; }],
  살려준: [P => {}, (P, n) => { n.bond = 0; n.spared = P.year - 3; }],
};
const NEW = ['jeong', 'sapa', 'ma', 'village'];
function make(seed, sex) { const P = V2.create({ seed, start: V2.START_IDS[seed % V2.START_IDS.length] }); if (sex) P.sex = sex; P.auto = true; P.R = LIFE.rng(seed); P.age = 26; P.year = (P.year || 0) + 26 - 0; P.born = P.year - 26; P.month = 5; P.wealth = 60; P.fame = 40; P.realm = 2; P.hurt = 0; P.log = [{ y: P.year, age: 26, lines: [] }]; P.actMem = P.actMem || {}; return P; }
function build(key, name, o = {}) { // 장면 하나를 세운다. 돌려주는 것은 여는 글·선택지·고른 뒤의 글
  const [id, hid] = key.split('/'), D0 = S.def(id), h = D0.happen.find(x => x.id === hid), P = make(o.seed || 11, o.sex), [fp, fn] = SELF[name] || SELF.보통; fp(P);
  const n = I.makeNpc(P, o.role || '동료', [0, 0], {}); n.age = o.nage || 27; n.realm = 2; n.sex = o.nsex || 'm'; I.meet(P, n, '아는 사람'); n.realm = 2; n.home = P.home; fn(P, n);
  if (o.past) (P.actMem[id] = P.actMem[id] || []).push({ y: P.year - 5, h: hid, pick: o.past, ok: true, picks: [o.past], peer: n.name });
  const t = { id, n: h.title, arg: { n, cast: { n }, cost: o.cost || 3, enough: true, pay() {}, done() { return true; }, can: { kneel: true, hide: false }, hint: {}, g: '오만', foe: name.includes('원수') }, at: '길가' };
  if (o.edit) o.edit(P, n, t);
  const c = D0.ctx(P, t); if (!c) return null; Object.assign(c, { P, mem: P.actMem[id] || [], picks: [], acc: {} }); c.last = c.mem[c.mem.length - 1] || null; c.label = c.label || {}; c.me = c.me || S.me(P); c.lastOf = k => c.mem.filter(m => m.h === k).pop() || null;
  if (h.prep) h.prep(c); const slots = s => { let r = S.render(c, [['nar', s]]); return r; };
  D.trace = []; const open = S.render(c, h.open); const all = h.opts(c), opts = S.four(c, t, all.filter(q => q && (!q.if || q.if(c))));
  const out = { P, n, c, open, trace: D.trace, all, opts: opts.map(q => ({ id: q.id, t: slots(typeof q.t === 'function' ? q.t(c) : q.t), hint: q.hint ? slots(typeof q.hint === 'function' ? q.hint(c) : String(q.hint)) : '', c: q.c || '', res: () => { c.ok = true; c.pick = q.id; const r = q.res(c, true, '성공') || {}; return { t: S.render(c, r.beats), fx: r.fx || [], go: !!r.go }; } })) };
  return out;
}
const ex = module.exports = { build, SELF, make, S, D, I };
if (require.main === module) {
  const key = process.argv[2], who = process.argv[3] && process.argv[3] !== '모두' ? process.argv[3].split(',') : Object.keys(SELF), seed = +process.argv[4] || 11;
  for (const w of who) { const [nm, past] = w.split('+'); const r = build(key, nm, { seed, past }); console.log(`\n──────── ${w} ────────  (${r.trace.map(t => t.slot + ':' + (t.c.join('&') || '바탕')).join(' · ')})\n${r.open.replace(/\u2060/g, '')}`); for (const o of r.opts) { const s = o.res(); console.log(` ▸ ${o.t}${o.hint ? ` (${o.hint})` : ''}\n     ${s.t.replace(/\u2060/g, '')}  ${s.fx.join(' ')}${s.go ? ' →' : ''}`); } }
}
