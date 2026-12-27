// 주연의 태생 값과 특성이 실제로 힘을 쓰는지 잰다(docs/design/story/lead-plan.md 1단계). node tools/checks/check_lead_born.cjs [판 수] [몫/나눔]. 나눠 돌릴 때는 1/3, 2/3, 3/3처럼 함께 띄운다
// ① 특성마다 쓰임이 있다 ② 태생 값이 범위 안이고 생마다 다르다 ③ 경지가 설정표와 같다 ④ 특성을 뺀 같은 사람과 승산·실제 싸움이 다르다 ⑤ 경지의 벽은 남는다
global.window = global;
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), root = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(root, 'v2', 'index.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1]) && !/leadev\/(?!.*engine)/.test(m[1])) require(path.join(root, m[1]));
LIFE.init();
const BOUT = require(path.join(root, 'v2/combat/engine/bout.js')), B = LIFE.BORN, I = LIFE._in, N = +(process.argv[2] || 40), [PART, OF] = (process.argv[3] || '1/1').split('/').map(Number), T = LEAD_TRAIT;
const ids = Object.keys(V2_LEADS).filter(k => V2_LEADS[k].tier === '주연'), who = id => V2_PEOPLE.find(p => p.id === id) || V2_PEERS.find(p => p.id === id);
const clean = f => { const c = console.warn; console.warn = () => {}; try { return f(); } finally { console.warn = c; } };
const P = clean(() => { const p = V2.create({ seed: 11, start: 'jeong' }); LIFE.run(p).next(); return p; }); P.place = 'luoyang'; LIFE._curP = P;

// ①
const noUse = [];
for (const id of ids) for (const t of V2_LEADS[id].traits.born.concat(V2_LEADS[id].traits.gain.map(g => g.n))) if (!T[t] && !BOUT.TR[t]) noUse.push(id + ':' + t);
assert.deepEqual(noUse, [], '쓰임 없는 특성');
// ②
assert.deepEqual(ids.filter(id => !LEAD_BORN[id]), [], '태생 값이 없는 주연');
for (const id of ids) { const base = LEAD_BORN[id], got = new Set(); for (let s = 0; s < 40; s++) { const a = B.apt({ seed: s }, id); got.add(a.근골); assert(a.근골 >= base[0][0] && a.오성 >= base[1][0] && a.심성 >= base[2][0], id); assert.deepEqual(a, B.apt({ seed: s }, id)); } assert(got.size > 3, id + ' 늘 같은 몸'); }
// ③
const R = { 범인: 0, 삼류: 1, 이류: 2, 일류: 3, 절정: 4, 초절정: 5, 화경: 6, 현경: 7 };
for (const id of ids) for (const [y, t] of V2_LEADS[id].arts.realms) { const p = who(id), r = R[t.split(' ')[0]]; assert(r != null, id + t); assert.equal(String(id).startsWith('pr_') ? V2.peerRealm(p, y) : V2.realmAt(p, y), r, `${id} ${y} ${t}`); }
// ④⑤ 전성기의 그 사람과 특성·태생을 뗀 같은 경지의 사람
const mk = (id, y) => { const p = who(id), q = B.realm(id, y), n = { name: p.name, role: '고수', v2id: id, fid: p.fid, realm: q.realm, stage: q.stage, g: Math.min(5, I.COMMON_GRADE[q.realm]), sung: 10, qiK: 1.1, real: 500, age: y - p.born, sty: '강', sex: p.sex, rels: [], edge: [] }; return n; };
const strip = n => Object.assign({}, n, { v2id: null, body: null, traits: [] });
function seq(seed) { let s = seed >>> 0; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const fighter = (n, k, seed) => { const R0 = P.R; P.R = seq(seed); const b = BOUT.npcBody(LIFE, P, n); P.R = R0; return { n: k, realm: n.realm, stage: n.stage, sty: '강', base: b.base, traits: b.traits, exp: b.exp, eye: b.eye, hurt: {}, myos: { 평: 0, 쾌: 1, 강: 1, 중: 1, 유: 1, 변: 1 }, forms: [{ n: '일격', pow: 0.5, t: '공', weapon: '검' }] }; };
const plain = n => ({ n: '보통', realm: n.realm, stage: n.stage, sty: '강', base: [1.02, 1, 1, 1], traits: [], exp: 0.12 + n.realm * 0.08 + Math.min(0.3, (n.age - 18) / 80) + 0.1, eye: 0.95 + n.realm * 0.08, hurt: {}, myos: { 평: 0, 쾌: 1, 강: 1, 중: 1, 유: 1, 변: 1 }, forms: [{ n: '일격', pow: 0.5, t: '공', weapon: '검' }] });
function bout(a, b, seed) { const g = BOUT.create({ sim: true, me: a, foes: [Object.assign({}, b, { id: 'f1' })], seed }); let k = 0; while (!g.over && k++ < 400) { if (BOUT.waiting(g) === 'me') { const d = BOUT.decideAttack(g, g.fighters.me, g.fighters.f1); BOUT.act(g, d.stance ? { kind: 'stance' } : Object.assign({ kind: 'atk' }, d, { target: 'f1' })); } else BOUT.step(g, x => BOUT.decideGuard(g, g.fighters.me, g.fighters[x.who], x.myo, x.shown)); } return ['대승', '승', '신승'].includes(BOUT.result(g).stage) ? 1 : 0; }
const pc = x => `${Math.round(x * 100)}%`.padStart(4), rows = [];
for (const id of ids.filter((_, k) => k % OF === PART - 1)) {
  const l = V2_LEADS[id], y = Math.min(l.arts.realms.at(-1)[0], P.year < 0 ? 0 : 9999); P.year = y;
  const n = B.seat(P, mk(id, y)), w = B.pow(P, n), odds = I.winP(P, I.npcWuwei(n), I.npcWuwei(strip(n)), 1, 1, n.realm);
  const up = n.realm < 7 ? I.winP(P, I.npcWuwei(n), I.npcWuwei(Object.assign(strip(n), { realm: n.realm + 1, stage: 0, g: Math.min(5, I.COMMON_GRADE[n.realm + 1]) })), 1, 1, n.realm + 1) : null;
  let win = 0; for (let s = 0; s < N; s++) { const f = fighter(Object.assign({}, n, { body: null }), n.name, 500 + s); win += s % 2 ? bout(f, plain(n), 9000 + s) : 1 - bout(plain(n), f, 9000 + s); }
  rows.push({ id, name: n.name, y, realm: l.arts.realms.at(-1)[1], a: n.apt, w, odds, up, win: win / N, soc: ['지략', '의지', '성품', '근력'].map(k => B.check(P, n, k)), warm: B.warm(P, n), tr: n.traits.filter(t => BOUT.TR[t]).join('·') });
}
console.log('이름 | 전성기 | 근골 오성 심성 | 힘 | 같은 경지 승산 | 싸움 화면 승률 | 한 경지 위 | 속이기 누르기 달래기 몸 | 정');
for (const r of rows) console.log(`${r.name} | ${r.y} ${r.realm} | ${r.a.근골} ${r.a.오성} ${r.a.심성} | ${r.w.toFixed(2)} | ${pc(r.odds)} | ${pc(r.win)} | ${r.up == null ? '-' : pc(r.up)} | ${r.soc.join(' ')} | ${r.warm.toFixed(2)} | ${r.tr}`);
for (const r of rows) if (r.up != null) assert(r.up < 0.45, r.name + ' 경지의 벽을 넘는다');
// 때와 자리
const at = (id, place, f) => { P.place = place; const n = mk(id, P.year = 1550); if (f) f(); const v = B.pow(P, n); return v; };
const south = at('pr_seol_harin', 'guangzhou'), north = at('pr_seol_harin', 'beihai'), boat = at('pr_gang_soeo', 'changjiang'), land = at('pr_gang_soeo', 'luoyang');
console.log(`설하린 광주 ${south.toFixed(2)} / 북해 ${north.toFixed(2)} · 강소어 장강 ${boat.toFixed(2)} / 낙양 ${land.toFixed(2)}`);
assert(south < north * 0.7 && land < boat * 0.7);
console.log('검사 통과');
