// 신공은 일인전승(2026-12-29 사용자): 수장과 정해진 후계 한 사람만 받는다. 함께 배우는 신공 넷만 예외다.
// 설계 docs/design/systems/v2-arts.md, 규칙 engine/cultivation/talent.js T.soleHeir
// 실행: node tools/checks/check_sole_art.cjs
global.window = global;
const fs = require('node:fs'), path = require('node:path'), root = path.join(__dirname, '..', '..');
for (const m of fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) require(path.join(root, m[1]));
LIFE.init(); const T = LIFE.T, bad = [], SHARED = ['이십사수매화검법', '운룡대팔식', '창궁무애검법', '오호단문도'];
const P = V2.create({ seed: 31, start: 'il' }), g = LIFE.run(P); let r = g.next(), n = 0; while (!r.done && P.year < 1512 && n++ < 60000) { P.auto = true; r = g.next(r.value && r.value.ask ? 0 : undefined); }
const top = ARTS.filter(a => a.g === '신공' && LIFE.facDef(a.f)); let tried = 0;
for (const d of top) {
  const f = LIFE.facDef(d.f), shared = SHARED.includes(d.n), set = (m, flags, o) => Object.assign(P, { realm: 6, age: 30, member: Object.assign({ fid: f.id, rank: 4, gen: 1, disc: '친전제자', kind: '직계', since: 1500 }, m), flags: Object.assign({}, flags), origin: Object.assign({ n: '시험', join: [f.id] }, o) });
  // 자리가 높고 핏줄이어도 정해진 후계가 아니면 받지 못한다
  set({}, {}, { rank: 1, n: '가주의 혈통' }); tried++;
  if (T.artSeat(P, f, d) !== shared) bad.push(`${d.n}: 후계가 아닌 높은 제자가 ${shared ? '못 받는다' : '받는다'}`);
  set({}, { leader: f.id }); if (!T.artSeat(P, f, d)) bad.push(`${d.n}: 수장이 받지 못한다`);
  set({ disc: '대제자' }, { daeje: { me: true, y: 1510 }, heir: { me: true, fid: f.id } });
  const ok = T.artSeat(P, f, d); if (ok !== (f.id !== 'demon')) bad.push(`${d.n}: 정해진 후계가 ${ok ? '받는다' : '받지 못한다'}`);
  if (f.id === 'demon') { const e = P.world.v2.people.혁천기, y = e.diedY, a = e.alive; e.diedY = 1511; e.alive = false; if (!T.artSeat(P, f, d)) bad.push(`${d.n}: 혁천기가 죽었는데도 소교주가 받지 못한다`); e.diedY = y; e.alive = a; }
}
// 설정에서도 같은 때에 한 신공을 여럿이 쥐지 않는다. 스승과 이을 한 사람, 둘까지다
const by = Object.fromEntries(V2_PEOPLE.concat((window.V2_PEERS || []).map(p => ({ id: p[0], born: p[3], died: p[3] + p[7] }))).map(p => [p.id, p]));
for (const d of top) if (!SHARED.includes(d.n)) for (let y = 1490; y <= 1640; y += 5) {
  const own = Object.keys(V2_LEADS).filter(id => { const a = V2_LEADS[id].arts, p = by[id]; return a && p && [a.inner, a.step].concat(a.core || []).includes(d.n) && y >= p.born + 25 && y < p.died; });
  if (own.length > 2) { bad.push(`${d.n}: ${y}년에 ${own.join(', ')}이 함께 쥔다`); break; }
}
console.log(`신공 ${tried}가지, 함께 배우는 것 ${SHARED.length}`);
if (bad.length) { console.log(bad.join('\n')); process.exit(1); } console.log('통과');
