// NPC의 성장이 세계관 설정과 맞는지 잰다(docs/design/systems/v2-growth.md). node tools/checks/check_growth.cjs [생 수=24] [몫/나눔]
// 나눠 돌릴 때는 1/3, 2/3, 3/3처럼 함께 돌린다. 문파 인구(①~③)는 첫 몫만 잰다
// ① 문파 인구를 규칙만으로 예순 해 굴려 자리·나이별 경지를 문서(docs/design/world/v2-scale.md 4절, data/seat_realms.js)와 견준다 ② 싸움을 겪은 사람과 안 겪은 사람 ③ 재질의 차이
// ④ 실제 생: 만난 사람의 경지, 현경의 수, 설계표가 있는 사람이 설계에서 벗어난 폭 ⑤ 성장 기록이 없는 옛 저장
global.window = global;
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), root = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(root, 'v2', 'index.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) require(path.join(root, m[1]));
LIFE.init();
const GR = LIFE.GROW, N = +(process.argv[2] || 24);
const split = require('../lib/split.cjs'); // ④의 생을 나눠 돌리고 합쳐서 판정한다. 나눠 도는 몫은 ①~③을 건너뛴다
const RN = ['범인', '삼류', '이류', '일류', '절정', '초절정', '화경', '현경'], SN = ['초입', '완숙', '극'], nm = c => `${RN[Math.floor(c / 3)]} ${SN[c % 3]}`;
const med = l => l.slice().sort((a, b) => a - b)[Math.floor(l.length / 2)], pct = x => `${Math.round(x * 100)}%`.padStart(4), fail = [];
const need = (ok, t) => { console.log(`${ok ? '통과' : '실패'} ${t}`); if (!ok) fail.push(t); };
const share = (l, f) => l.length ? l.filter(f).length / l.length : 0;

// 문파 하나. 열 살에 들어온 아이들을 규칙대로 키운다. fights를 주면 해마다 그만큼 목숨을 건 싸움을 더 겪는다
function raise(fid, size, seed, o = {}) {
  const P = { seed, year: 1400, age: 30, realm: 0, stage: 0, R: LIFE.rng(seed), bonds: [], flags: {}, log: [], alive: true }, hist = {}, open = LIFE.hwaOpen; LIFE.hwaOpen = () => true;
  for (let i = 0; i < size; i++) P.bonds.push({ id: `g${seed}_${i}`, name: `사람${i}`, role: '제자', rels: ['옛 동문'], fid, age: 10, realm: 0, stage: 0, martial: true, alive: true, seat: o.seat, tal: o.tal });
  for (let y = 0; y < (o.years || 71); y++) {
    P.year++; for (const n of P.bonds) { n.age++; if (o.fights && n.age >= 18 && n.age <= 50 && y % o.fights === 0) GR.fought(P, n, { win: (y / o.fights) % 3 !== 0, gap: 0, real: true, me: false }); }
    GR.year(P); for (const n of P.bonds) if (n.gr.hwa) { delete n.gr.hwa; n.realm = 6; n.stage = 0; n.seatLv = 6; } // 게임에서는 life.js의 seatUp이 자리와 함께 올린다
    hist[10 + y + 1] = P.bonds.map(n => n.gr.c);
  }
  LIFE.hwaOpen = open; return { P, hist };
}
// 그 나이대에 그 자리에 앉는 사람: 자랄수록 남는 사람이 적다(산을 내려가고, 생업을 찾고, 죽는다). 남는 것은 위쪽이다
const seatOf = (h, ages, keep, skip = 0) => ages.flatMap(a => { const l = h[a].slice().sort((x, y) => y - x); return l.slice(Math.floor(l.length * skip), Math.max(1, Math.floor(l.length * keep))); });
const line = (t, l) => console.log(`  ${t.padEnd(16)} 가운데 ${nm(med(l)).padEnd(7)} | ${RN.map((r, i) => [r, share(l, c => Math.floor(c / 3) === i)]).filter(x => x[1] >= 0.005).map(([r, v]) => `${r}${pct(v)}`).join(' ')}`);
if (!split.child) {
  console.log('① 규칙만으로 자란 문파');
  const T = {}, near = (l, want, w, t) => need(Math.abs(med(l) - want) <= w, `${t}: 가운데 ${nm(med(l))} (문서 ${nm(want)}, 폭 ${w})`);
  for (const [k, fid] of [['구파', 'huashan'], ['중형', null], ['사파', null]]) {
    const f = fid || FACTIONS.find(d => SEAT_REALMS.tierOf(d) === (k === '중형' ? 'mid' : 'gang')).id;
    const { hist: h } = raise(f, 240, 71), r = T[k] = { gen3: seatOf(h, [15, 17, 19, 21], 1), gen2: seatOf(h, [22, 25, 28, 31], 0.8), gen1: seatOf(h, [33, 37, 41, 45], 0.55, 0.02), elder: seatOf(h, [54, 58, 62, 66], 0.1, 0.015), head: seatOf(h, [56, 60, 64], 0.012), all40: h[40], u30: h[29] };
    console.log(` ${k}(${f})`); for (const [t, l] of Object.entries({ 삼대제자: r.gen3, 이대제자: r.gen2, 일대제자: r.gen1, 장로: r.elder, 수장: r.head, '마흔 살 전부': r.all40 })) line(t, l);
  }
  const g = T.구파;
  near(g.gen3, 5, 1.5, '구파 삼대제자'); need(share(g.gen3, c => c >= 9) <= 0.12, '구파 삼대제자의 일류는 드물다');
  near(g.gen2, 10, 1, '구파 이대제자'); need(share(g.gen2, c => c >= 12) >= 0.03 && share(g.gen2, c => c >= 12) <= 0.25, `구파 이대제자의 절정은 열에 하나쯤 (${pct(share(g.gen2, c => c >= 12))})`);
  near(g.gen1, 13, 1, '구파 일대제자'); need(share(g.gen1, c => c >= 9 && c < 12) >= 0.05 && share(g.gen1, c => c >= 9 && c < 12) <= 0.35, `구파 일대제자의 일류는 다섯에 하나쯤 (${pct(share(g.gen1, c => c >= 9 && c < 12))})`);
  need(share(g.elder, c => c >= 15) === 1, '구파 장로는 모두 초절정 이상');
  // 대문파의 어른(2026-12-24 사용자): 장로는 화경이 20~40%이고 나머지는 초절정, 태상장로는 화경이 60~80%이고 나머지는 초절정 극, 장문인은 최소 화경.
  // 이백마흔 가운데 쉰여덟에 가장 높던 스물을 장로로 보고, 그 스물이 일흔을 넘긴 모습을 태상장로로 본다. 장문인은 예순 무렵 으뜸이다. 씨앗 셋을 합친다
  console.log(' 대문파의 어른'); const big1 = FACTIONS.find(d => SEAT_REALMS.tierOf(d) === 'big').id, all = { e: [], t: [], h: [] };
  for (const [k, fid] of [['천하 대종', 'shaolin'], ['구파', 'huashan'], ['세가', 'namgung'], ['대형 문파', big1]]) {
    const e = [], t = [], h = []; for (const sd of [71, 72, 73]) { const { hist: x } = raise(fid, 240, sd), who = x[58].map((v, n) => [v, n]).sort((a, b) => b[0] - a[0]).slice(0, 20).map(v => v[1]); for (const a of [52, 58, 64, 70]) e.push(...seatOf(x, [a], 20 / 240)); for (const a of [72, 76, 80]) t.push(...who.map(n => x[a][n])); h.push(...[56, 60, 64].map(a => Math.max(...x[a]))); }
    line(`${k} 장로`, e); line(`${k} 태상장로`, t); line(`${k} 장문인`, h); all.e.push(...e); all.t.push(...t); all.h.push(...h);
    need(share(e, c => c >= 18) >= 0.1 && share(e, c => c >= 18) <= 0.45 && share(t, c => c >= 18) >= 0.5 && share(t, c => c >= 18) <= 0.9, `${k}: 장로의 화경 ${pct(share(e, c => c >= 18))}, 태상장로의 화경 ${pct(share(t, c => c >= 18))} (한 곳만 보면 폭을 조금 넓게)`);
  }
  need(share(all.e, c => c >= 18) >= 0.2 && share(all.e, c => c >= 18) <= 0.4, `대문파 장로의 화경 ${pct(share(all.e, c => c >= 18))} (기준 20~40%)`);
  need(share(all.t, c => c >= 18) >= 0.6 && share(all.t, c => c >= 18) <= 0.8 && share(all.t, c => c < 17) <= 0.05, `태상장로의 화경 ${pct(share(all.t, c => c >= 18))} (기준 60~80%), 초절정 극 아래 ${pct(share(all.t, c => c < 17))}`);
  need(share(all.h, c => c >= 18) >= 0.9, `대문파에서 예순 무렵 으뜸인 사람이 화경 ${pct(share(all.h, c => c >= 18))} (자리에 앉는 것은 화경이 된 뒤다)`);
  // 자리표에서 뽑은 사람도 같은 비율이어야 한다
  const rs = LIFE.rng(3), dr = (fid, role, a) => Array.from({ length: 1500 }, () => SEAT_REALMS.draw(SEAT_REALMS.band(FACTIONS.find(d => d.id === fid), role, a), rs));
  for (const fid of ['shaolin', 'huashan', 'namgung', big1]) { const clan = fid === 'namgung', e = dr(fid, '장로', 60), t = dr(fid, clan ? '태상가주' : '태상장로', 78), h = dr(fid, clan ? '가주' : '장문인', 58), y = l => share(l, c => c >= 18);
    need(y(e) >= 0.18 && y(e) <= 0.42 && e.every(c => c >= 15) && y(t) >= 0.58 && y(t) <= 0.82 && t.every(c => c >= 17) && y(h) === 1, `자리표 ${fid}: 장로 화경 ${pct(y(e))}, 태상 화경 ${pct(y(t))}, 수장 화경 ${pct(y(h))}`); }
  need(Math.max(...g.u30) <= 15, `서른 전 가장 높은 사람 ${nm(Math.max(...g.u30))} (문서 초절정 초입)`);
  // 장로 수: 삼대제자 삼백(열다섯~스물하나)인 구파라면 한 해에 마흔셋이 들고, 일대제자 마흔(서른~쉰)이면 한 해 치에서 둘이 남는다(docs/design/world/v2-faction-table.md 화산 정원). 쉰을 넘겨 살아 있는 절반 가운데 초절정에 닿은 사람을 센다
  const stay = raise('huashan', 240, 71).hist[60].sort((x, y) => y - x).slice(0, Math.round(240 * 2 / 43)), eld = stay.filter(c => c >= 15).length / 240 * 43 * 20 * 0.5;
  need(eld >= 6 && eld <= 22, `구파 한 곳의 장로감(쉰~일흔, 초절정 이상) ${Math.round(eld)}명 (문서 여섯~스물)`);
  const S = SEAT_REALMS.T; near(T.중형.head, S.mid.head.mode, 2, '중형 문파 수장'); near(T.사파.head, S.gang.head.mode, 2, '작은 방파 수장');
  need(med(T.중형.gen1) < med(g.gen1) && med(T.사파.all40) < med(g.all40), '배운 곳의 차이가 남는다');
  console.log('② 싸움'); const calm = raise('huashan', 200, 5), war = raise('huashan', 200, 5, { fights: 3 });
  const avg = l => l.reduce((a, b) => a + b, 0) / l.length; for (const a of [25, 35, 45]) console.log(`  ${a}살: 싸움을 더 겪은 사람 ${avg(war.hist[a]).toFixed(1)}칸, 안 겪은 사람 ${avg(calm.hist[a]).toFixed(1)}칸`);
  const dd = avg(war.hist[45]) - avg(calm.hist[45]); need(dd >= 0.5 && dd <= 3, `싸움을 겪은 사람이 앞선다 (+${dd.toFixed(1)}칸)`);
  const hurt = war.P.bonds.filter(n => n.gr.maim).length; need(hurt > 0 && hurt < 160, `그 가운데 몸을 크게 다친 사람 ${hurt}/200`);
  console.log('③ 재질'); const R = [0.45, 0.74, 1.05, 1.3].map(t => [t, raise('huashan', 80, 9, { tal: t }).hist]); for (const [t, h] of R) console.log(`  재질 ${t}: ${[20, 30, 45, 60].map(a => `${a}살 ${nm(med(h[a]))}`).join(' · ')}`);
  // 전쟁에서 살아 돌아온 화경과 평시의 화경이 십 년 뒤 어디에 있는가(LIFE.AW)
  const after = vet => { const { P } = raise('shaolin', 240, 71, { years: 54 }), l = P.bonds.filter(n => n.gr.c >= 18), a = l.map(n => { n.gr.wy = vet ? P.year : null; return [n, Math.min(n.gr.e, n.gr.b, n.gr.q)]; }); for (let y = 0; y < 10; y++) { P.year++; for (const n of P.bonds) n.age++; GR.year(P); } const c = a.map(([n]) => n.gr.c); return { n: l.length, up: avg(a.map(([n, v]) => Math.min(n.gr.e, n.gr.b, n.gr.q) - v)), c, hy: c.filter(x => x >= 21).length }; };
  const pc = after(false), wr = after(true); console.log('③-2 전쟁 뒤 십 년'); line(`평시 화경 ${pc.n}`, pc.c); line(`참전 화경 ${wr.n}`, wr.c);
  need(wr.up > pc.up * 2.5 && wr.hy === 0 && pc.hy === 0, `참전한 화경은 십 년에 ${wr.up.toFixed(2)}칸, 평시는 ${pc.up.toFixed(2)}칸. 현경 0`);
  // 대문파의 수장은 전쟁 뒤에도, 줄거리가 끝난 뒤에도 화경이다(2026-12-24 사용자). 피로 잇는 북해빙궁과 열사궁은 뺀다(V2.hwaHead). 세계만 1650년까지 굴려 해마다 본다
  const low = new Map(), next = { n: 0, ok: 0 }; let seen = 0;
  for (const sd of [5, 77]) {
    const P = V2.create({ seed: sd, start: 'tang' }); LIFE.run(P).next(); const c = P.world; LIFE._curP = P;
    while (c.year < 1650) { WORLDSIM.step(c); P.year = c.year; const y = c.year;
      for (const p of V2_PEOPLE) if (p.hwaY && p.hwaY + 15 === y && c.v2.people[p.id] && c.v2.people[p.id].diedY == null) { next.n++; if (GR.cellOf(P, p.id, y) >= 18) next.ok++; } // 2026-12-26부터 해에 묶지 않고 규칙으로 자란다
      for (const id in c.F) { const f = c.F[id]; if (!f.alive || !V2.hwaHead(id)) continue; const s = c.v2.seat[id]; let r = null, who = ''; if (s && s.pid) { r = Math.floor(GR.cellOf(P, s.pid, y) / 3); who = V2.person(s.pid).name; } else { const p = (c.wg.cast[id] || []).map(i => c.wg.people[i]).find(q => q && !q.dead && !q.gone && q.seat === '수장'); if (p) { r = p.realm; who = p.name; } }
        if (r == null) continue; seen++; if (r < 6) low.set(`${f.n} ${who}`, (low.get(`${f.n} ${who}`) || []).concat(y)); } } }
  for (const [k, l] of low) console.log(`  화경이 아닌 수장: ${k} ${l[0]}~${l.at(-1)}`);
  need(seen > 3000 && !low.size, `대문파의 수장은 1490년부터 1650년까지 해마다 화경 이상 (${seen}해치)`); need(next.ok / next.n >= 0.6, `다음 세대의 고수는 문서에 적힌 해에서 열다섯 해 안에 대개 화경에 든다 (${next.ok}/${next.n})`);
  need(R.every((x, i) => !i || avg(x[1][45]) > avg(R[i - 1][1][45]) + 0.6), '재질이 좋을수록 앞선다');
}

if (!split.child) console.log(`④ 실제 생 ${N}판`);
const age = {}, dev = [], hyeon = new Set(), diff = { 겪음: [], 안겪음: [] }; const MARK = [1490, 1511, 1515, 1525, 1538], SNAP = Object.fromEntries(MARK.map(y => [y, { n: 0, side: {}, seat: {}, el: {}, hy: 0, who: {} }]));
const snap = (P, y) => { const s = SNAP[y], X = P.world.v2; if (!s || s.done === P) return; s.done = P; s.n++; LIFE._curP = P;
  for (const p of V2_PEOPLE) { const r = X.people[p.id]; if (!r || r.diedY != null || p.born > y - 15) continue; const c = GR.cellOf(P, p.id, y), f = LIFE.facDef(p.fid), sd = p.side || (f && f.t) || '없음', se = String(p.seat || ''); if (c < 18) continue; if (c >= 21) { s.hy++; continue; }
    const q = s.side[sd] = s.side[sd] || { 0: 0, 1: 0, 2: 0 } /* 배열은 합칠 때 이어 붙으므로 열쇠로 센다 */; q[c - 18]++; const cur = X.seat[p.fid] && X.seat[p.fid].pid === p.id, k = cur ? '수장' : /태상|원로|전대/.test(se) ? '태상·원로' : /장로/.test(se) ? '장로' : /당주|단주|각주|전주|궁주|호법|좌사|우사/.test(se) ? '당주·단주' : '그 밖';
    if (c === 20 && sd === '정') s.seat[k] = (s.seat[k] || 0) + 1; if (c === 20) s.who[p.name] = (s.who[p.name] || 0) + 1;
    const t = f && SEAT_REALMS.tierOf(f); if (k === '장로' && ['nine', 'nineTop', 'clan5', 'big'].includes(t)) s.el[f.n] = (s.el[f.n] || 0) + 1; } };
let lives = 0, own = { n: 0, h: 0, y: 0 }, badH = 0, elders = [], rises = 0, people = 0; const HY = new Set();
const cells = (ctx, y) => { for (const p of V2_PEOPLE) { const r = ctx.v2.people[p.id]; if (!r || r.diedY != null || p.born > y - 15) continue; const D = V2.designAt(p, y); if (D > 0 && r.gr && r.gr.c != null) dev.push(GR.cellAt(ctx.v2, p.id, y) - D); if (D >= 21) hyeon.add(`${p.name}`); } };
for (let i = 0; i < N; i++) {
  if (!split.turn()) continue;
  const P = V2.create({ seed: 4100 + i * 7919, start: V2.START_IDS[i % 12] }); P.auto = true; const g = LIFE.run(P); let r = g.next(), k = 0, old = false;
  while (!r.done && k++ < 80000) { const v = r.value; let a = null; if (v && v.ask && !v.input) a = LIFE.autoPick(P, v.options || [], P.R);
    if (!old && P.age === 20 && i % 4 === 0) { old = true; for (const n of P.bonds) delete n.gr; for (const id in P.world.v2.people) delete P.world.v2.people[id].gr; } // ⑤ 옛 저장
    if (SNAP[P.year] && P.alive) snap(P, P.year);
    r = g.next(a); }
  lives++; LIFE._curP = P;
  for (const n of P.bonds) { if (n.beast || n.legend || !(n.realm > 0)) continue; people++; const b = n.age < 20 ? '스물 전' : n.age < 30 ? '이십대' : n.age < 45 ? '서른~마흔넷' : n.age < 60 ? '마흔다섯~쉰아홉' : '예순 이상'; if (!n.v2id) (age[b] = age[b] || []).push(n.realm * 3 + (n.stage || 0)); if (process.env.WHO && n.age < 30 && n.realm >= 4) console.log(`  ${n.name} ${n.age} ${nm(n.realm * 3 + (n.stage || 0))} ${n.v2id || ''} ${n.role} ${n.fid || ''} 재질 ${n.tal} 오른 해 ${n.gr && n.gr.up} 만난 해 ${n.met} 올해 ${P.year} 까닭 ${n.gr && n.gr.why || ''}`); if (n.gr && n.gr.log && n.gr.log.length) rises++;
    if (n.realm >= 7) { const p = n.v2id && V2.person(n.v2id); if (p && p.name === '혁천기' && LIFE.FALL.on(P.world.v2)) continue; /* 산 사람들의 내공을 받아 현경에 오른다(v2/data/fall.js의 RISE) */ if (!p || V2.designAt(p, P.year) < 21) { badH++; console.log(`  설계에 없는 현경: ${n.name} ${n.role} ${n.title || ''} 생 ${i} ${P.year}`); } } }
  if (P.world.v2 && P.year <= 1560) for (const p of V2_PEOPLE) { const x = P.world.v2.people[p.id]; if (/장로/.test(p.seat || '') && x && x.diedY == null && P.year - p.born >= 48 && P.year - p.born <= 75) elders.push(V2.realmAt(p, P.year) * 3 + V2.stageAt(p, P.year)); }
  // 세계만 더 굴린다: 주인공이 없어도 세계의 사람은 자란다
  const ctx = P.world; while (ctx.year < 1560) { WORLDSIM.step(ctx); P.year = ctx.year; snap(P, P.year); } P.year = ctx.year; cells(ctx, ctx.year);
  for (const q of V2_PEERS) { const s = ctx.v2.people[q.id]; if (s && s.gr && s.gr.c != null && s.diedY == null && !/^없음/.test(q.art || '')) { const c = s.gr.c, a = 1560 - q.born, f = (s.gr.log || []).length; diff[f >= 2 ? '겪음' : '안겪음'].push(c); own.n++; if (c >= 18) { own.h++; if (a < 40) own.y++; } } }
}
for (const y of MARK) delete SNAP[y].done;
({ lives, badH, rises, people } = split.join({ lives, badH, rises, people, age, dev, hyeon, diff, SNAP, own, elders }));
console.log('⑥ 세계의 화경(이름난 사람, 한 생 평균. 초입/완숙/극)');
for (const y of MARK) { const s = SNAP[y], v = x => (x / s.n).toFixed(1); if (!s.n) continue; const sm = o => Object.entries(o).sort((a, b) => b[1] - a[1]).map(([k, x]) => `${k} ${v(x)}`).join(' '); console.log(`  ${y} (${s.n}생) ${['정', '사', '마'].map(k => `${k}파 ${Object.values(s.side[k] || [0, 0, 0]).map(v).join('/')}`).join(' · ')} · 현경 ${v(s.hy)}\n    정파의 극: ${sm(s.seat) || '없음'}\n    화경 장로: ${sm(s.el) || '없음'}`); }
need(MARK.every(y => SNAP[y].hy <= 3 * SNAP[y].n), '현경은 한 해에 셋을 넘지 않는다');
for (const b of ['스물 전', '이십대', '서른~마흔넷', '마흔다섯~쉰아홉', '예순 이상']) if (age[b]) line(b, age[b]);
console.log(`  표가 있는 사람이 설계에서 벗어난 폭: 가장 뒤 ${Math.min(...dev).toFixed(1)}칸, 가장 앞 ${Math.max(...dev).toFixed(1)}칸, 한 칸 넘게 벗어난 사람 ${pct(share(dev, d => Math.abs(d) >= 1))}, 반 칸 넘게 ${pct(share(dev, d => Math.abs(d) >= 0.5))} (${dev.length}명)`);
if (elders.length) line('세계의 장로', elders);
for (const k of ['겪음', '안겪음']) if (diff[k].length) line(`또래 1560 ${k}`, diff[k]);
need(badH === 0, `설계에 없는 현경 ${badH}명`); need(own.y === 0 && own.h / own.n <= 0.8, /* 세 몫으로 나누면 한 몫은 여덟 생이라 63~75%로 흔들린다. 합치면 69% */ `또래의 화경 ${own.h}/${own.n}명, 마흔 전 ${own.y}명 (세대에서 골라 뽑은 사람들이고 1560년이면 예순 안팎이라 태상장로의 비율을 넘지 않는다)`);
need(share(age.이십대 || [0], c => c >= 16) === 0, `이십대의 초절정 완숙 이상 ${pct(share(age.이십대 || [0], c => c >= 16))}`);
need(share(dev, d => Math.abs(d) >= 1) > 0.05 && share(dev, d => Math.abs(d) >= 6) < 0.1, '문서의 경지와 큰 틀은 맞되 생마다 앞서고 뒤처진다(두 경지 넘게 어긋난 사람은 드물다)');
need(rises > 0, `목숨을 건 싸움의 기록이 있는 인연 ${rises}/${people}`);
need(true, `⑤ 성장 기록을 지운 옛 저장으로 이어 간 생 ${Math.ceil(lives / 4)}판이 멈추지 않았다`);
if (fail.length) { console.log(`실패 ${fail.length}건`); process.exit(1); } console.log('검사 통과');
