// 현경의 벽(2026-12-29 사용자): 정면승부로 현경은 같은 현경이 아니면 이기지 못한다. 화경 극 다섯이 현경 초입 하나, 스물이 완숙 하나와 맞먹는다.
// 달아나는 현경은 화경이 막지 못한다. 설계 docs/design/systems/v2-realms.md
// 실행: node tools/checks/check_hyeongyeong.cjs
global.window = global;
const fs = require('node:fs'), path = require('node:path'), root = path.join(__dirname, '..', '..');
for (const m of fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) require(path.join(root, m[1]));
LIFE.init(); const I = LIFE._in, bad = [];
const foe = (realm, stage, more) => Object.assign({ name: '시험', role: '무사', realm, stage, shown: realm, g: I.COMMON_GRADE[realm], sung: 11, qiK: 1, real: 600, edge: [], rels: [], bond: 0, age: 60, sex: 'm' }, more);
const w = (r, s) => I.npcWuwei(foe(r, s)), first = w(7, 0) / w(6, 2), full = w(7, 1) / w(6, 2);
if (Math.abs(first - 5) > 0.25) bad.push(`현경 초입이 화경 극 ${first.toFixed(2)}명 몫이다(다섯이어야 한다)`);
if (Math.abs(full - 20) > 1) bad.push(`현경 완숙이 화경 극 ${full.toFixed(2)}명 몫이다(스물이어야 한다)`);
// 화경 극인 나를 아무리 키워도 혼자서는 이기지 못한다. 현경이면 이길 수도 있다
const P = V2.create({ seed: 97, start: 'il' }), g = LIFE.run(P); let r = g.next(), n = 0; while (!r.done && P.year < 1512 && n++ < 60000) { P.auto = true; r = g.next(r.value && r.value.ask ? 0 : undefined); }
const R0 = P.R, big = '혁천기'; P.world.v2.people[big].gr = { e: 21, b: 21, q: 21, c: 21 };
const duel = (realm, N, foe2) => { let win = 0, fled = 0, dead = 0; for (let k = 0; k < N; k++) { Object.assign(P, { alive: true, realm, stage: 2, hurt: 0, wounds: [], capa: 9e6, qi: 9e6, real: 1000, auto: true, age: 40, captivity: null }); P.flags.hoegwang = null; const it = I.fight(P, foe2(), { scene: true, noGap: true, noAfter: true, noScene: true, res: '사생결단' }); let q = it.next(), c = 0; while (!q.done && c++ < 300) q = it.next(0); if (q.value && q.value.win) win++; if (P._lostHow === 'fled') fled++; if (!P.alive) dead++; } return { win, fled, dead }; };
const hyeok = () => foe(7, 0, { name: big, v2id: big });
const lo = duel(6, 300, hyeok), hi = duel(7, 60, hyeok), run = duel(7, 60, () => foe(6, 2, { sung: 12, qiK: 2.5, real: 1000 }));
if (lo.win) bad.push(`화경이 현경을 ${lo.win}번 이겼다`); if (LIFE.duelOdds(Object.assign(P, { realm: 6, alive: true }), hyeok()) !== 0) bad.push('화경의 승산이 남아 있다');
if (!hi.win) bad.push('현경도 현경을 이기지 못한다'); if (run.dead) bad.push('현경이 화경에게서 달아나지 못했다');
// 세계의 셈도 같은 자를 쓴다
const U = LIFE.FALL.unit; if (Math.abs(U(21) - 5) > 1e-9 || U(22) !== 20 || U(20) !== 1) bad.push('결전의 힘 셈이 다르다');
console.log(`현경 초입 = 화경 극 ${first.toFixed(2)}, 완숙 = ${full.toFixed(2)} · 화경이 현경과 300번: 이김 ${lo.win}, 몸을 뺌 ${lo.fled} · 현경끼리 60번: 이김 ${hi.win}`);
if (bad.length) { console.log(bad.join('\n')); process.exit(1); } console.log('통과');
