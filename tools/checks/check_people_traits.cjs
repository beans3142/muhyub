// 인물이 겪은 일로 특성을 얻는가, 병기술이 그 사람의 무공을 따르는가, 화경 극이 문서만큼 드문가(docs/design/systems/v2-growth.md 1-2절). 실행: node tools/checks/check_people_traits.cjs [생 수]
global.window = global; const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..', '..');
for (const m of fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine|v2\/combat\/engine)\//.test(m[1])) require(path.join(root, m[1]));
LIFE.init(); let bad = 0; const need = (ok, t) => { console.log(ok ? '통과' : '실패', t); if (!ok) bad++; };
const N = +process.argv[2] || 4, SELF = /삼화취정|오기조원/, count = { 주연: 0, '이름난 사람': 0, '만난 사람': 0 }, top = { 1500: 0, 1525: 0 }, born = JSON.stringify(Object.values(V2_LEADS).map(l => l.traits && l.traits.born));
let many = 0, met = 0, told = 0, card = 0;
for (let i = 0; i < N; i++) {
  const P = V2.create({ seed: 5200 + i * 7919, start: 'jeong' }); LIFE.run(P).next(); const w = P.world; LIFE._curP = P; P.age = 24; P.year = w.year; P.realm = 3;
  const folk = []; for (let k = 0; k < 12; k++) { const n = LIFE._in.makeNpc(P, k % 2 ? '표사' : '화산 제자', [0, 0], { band: [2, 3] }); n.age = 20; n.martial = true; n.bond = 70; n.know = 5; if (!(k % 2)) n.fid = 'huashan'; P.bonds.push(n); folk.push(n); }
  while (w.year < 1540) {
    WORLDSIM.step(w); P.year = w.year; for (const n of folk) { n.age++; LIFE.GROW.step(P, n); }
    if (top[w.year] != null) for (const x of Object.values(w.v2.people)) if (x.diedY == null && x.gr && x.gr.c === 20) top[w.year]++;
  }
  for (const [id, x] of Object.entries(w.v2.people)) { const g = ((x.gr || {}).got || []).filter(t => !SELF.test(t[0])); if (g.length) count[LEAD_BORN[id] ? '주연' : '이름난 사람']++; if (g.length > 5) many++; if (new Set(g.map(t => t[0])).size !== g.length) many++; }
  for (const n of folk) { met++; const g = LIFE.GROW.gotOf(P, n); if (g.length) { count['만난 사람']++; if (n.alive !== false && g.some(t => LIFE.npcProse(P, n).prose.includes(t))) card++; } }
  told += P.log.flatMap(c => c.lines).filter(l => folk.some(n => String(l.t).startsWith(n.name)) && /<b>/.test(l.t)).length;
}
for (const k in count) need(count[k] > 0, `${k}이 겪은 일로 특성을 얻는다 (${count[k]})`);
need(many === 0, '겪어서 얻는 특성은 다섯을 넘지 않고 겹치지 않는다');
need(told > 0 && card > 0, `가까운 사람이 얻으면 기록과 인연 카드에 보인다 (기록 ${told}, 카드 ${card})`);
need(born === JSON.stringify(Object.values(V2_LEADS).map(l => l.traits && l.traits.born)), '설정에 적힌 타고난 특성은 바뀌지 않는다');
need(top[1500] / N <= 40 && top[1525] / N <= 8, `화경 극은 드물다 (1500년 ${(top[1500] / N).toFixed(1)}, 1525년 ${(top[1525] / N).toFixed(1)})`);
const P = V2.create({ seed: 14, start: 'jeong' }); LIFE.run(P).next(); P.age = 24; P.year = 1514; LIFE._curP = P; const W = LIFE.W;
const WANT = { 위소청: '검', 당설: '암기', pr_dang_somi: '암기', pr_yayul_cho: '도', pr_gang_soeo: '창', pr_namgung_rin: '검' };
for (const id in WANT) { const n = { v2id: id, name: id, realm: 2 }, a = W.npc(n); n.realm = 5; const b = W.npc(n); need(a.g === WANT[id] && b.v > a.v, `${id}의 병기술은 ${a.name}에서 ${b.name}로 오른다`); }
{ const p = V2.person('위소청'), Q = V2.create({ seed: 14, start: 'jeong' }); LIFE.run(Q).next(); Q.year = 1502; LIFE._curP = Q; const n = V2.meetV2(Q, p, '벗'); need(n.temper === '무뚝뚝하다' && /아이/.test(n.role) && /삼대제자/.test(V2.seatAt(p, 1520, '고수')), `위소청의 성정과 자리는 설정을 따른다 (${n.temper}, ${n.role}, ${V2.seatAt(p, 1520, '고수')})`); }
need(Object.keys(LEAD_BORN).every(id => LEAD_TEMPER[id] || (LIFE.LEV.PERSON[id] || {}).personality), '주연 모두 성정이 정해져 있다');
process.exit(bad ? 1 : 0);
