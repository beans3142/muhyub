// 문파 사람의 경지와 스승(engine/events/scout.js). 자리보다 약한 어른이 없는가, 빼어난 제자를 더 높은 사람이 데려가는가, 대제자는 수장이 직접 가르치는가. 실행: node tools/checks/check_masters.cjs [사람 수]
global.window = global; const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..', '..');
for (const m of fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine|v2\/combat\/engine)\//.test(m[1])) require(path.join(root, m[1]));
LIFE.init(); const I = LIFE._in, S = LIFE.SCOUT; let bad = 0; const need = (ok, t) => { console.log(ok ? '통과' : '실패', t); if (!ok) bad++; };
const N = +process.argv[2] || 40, SECTS = ['huashan', 'wudang', 'qingcheng', 'namgung', 'songshanp'], TRACK = { 1: [[12, 1], [14, 2], [17, 3], [24, 4]], 0: [[12, 0], [15, 1], [20, 2], [29, 3]] };
const born = seed => { const P = V2.create({ seed, start: V2.START_IDS[10], gender: 'm' }); LIFE.run(P).next(); LIFE._curP = P; P.auto = true; P.traits = []; return P; };
const drive = (g, pick) => { let r = g.next(), txt = ''; while (!r.done) { const q = r.value || {}, o = q.talk ? q.talk.opts : q.options; txt += JSON.stringify([q.ask, q.text, q.lines, o]) + '\n'; r = g.next(o && o.length ? (pick == null ? 0 : Math.min(pick, o.length - 1)) : null); } return txt; };
const out = { 1: { n: 0, up: 0, tier: [0, 0, 0, 0], first: [] }, 0: { n: 0, up: 0, tier: [0, 0, 0, 0], first: [] } }; let weak = 0, gen = 0, heir = 0, heirN = 0, olds = 0, glitch = 0, lines = 0;
for (let i = 0; i < N; i++) for (const hi of [1, 0]) {
  const P = born(7000 + i * 31); P.age = 12; P.year = 1502; P.apt.근골 = P.apt.오성 = hi ? 82 : 52; P.member = null;
  I.join(P, SECTS[i % SECTS.length], ''); const f = P.member && I.facDef(P.member.fid); if (!f) continue; const x = out[hi]; x.n++;
  if (!S.master(P)) continue; const t0 = S.tier(S.master(P)); let got = false;
  for (let a = 12; a <= 32; a++) {
    P.age = a; P.year = 1490 + a; for (const [y, r] of TRACK[hi]) if (a >= y) P.realm = r;
    const n0 = P.log.flatMap(c => c.lines).length, before = S.master(P); drive(S.year(P), i % 8 === 7 ? 2 : i % 2);
    const now = S.master(P); if (now && now !== before) { if (!got) x.first.push(a); got = true; if (before && !before.rels.includes('옛 스승')) olds++; if (f.lad === 'sect' && P.member.gen > (S.tier(now) >= 2 ? 1 : 2)) gen++; }
    for (const l of P.log.flatMap(c => c.lines).slice(n0)) { lines++; if (/[{}]|undefined|\[object|NaN/.test(String(l.t))) glitch++; }
  }
  for (const b of P.bonds) S.floor(P, b); // 게임에서는 해마다 부른다(engine/relationships/circle.js)
  const m = S.master(P); if (t0 < 2) x.low = (x.low || 0) + 1; if (got) x.up++; if (process.env.SHOW && hi && S.tier(m) === 0) console.log('  그대로', f.n, P.member.kind, m.role, m.realm, S.chance(P).toFixed(2), P.flags.scoutY); x.tier[S.tier(m)]++; if (m.realm < 4) { weak++; console.log('  약한 스승', f.n, m.role, m.title || '', m.realm, m.age); } for (const b of P.bonds) { const lo = S.low(b); if (lo != null && !b.v2id && !b.family && b.realm * 3 + b.stage < lo) { weak++; console.log('  약한 어른', f.n, b.role, b.title || '', b.realm, b.stage, lo, b.age); } }
  if (hi && f.lad === 'sect' && P.member) { heirN++; P.member.disc = '대제자'; P.flags.daeje = { me: true, y: P.year }; drive(S.year(P)); if (S.master(P) && S.tier(S.master(P)) === 3 || /장문|방장/.test(`${(S.master(P) || {}).role} ${(S.master(P) || {}).title}`)) heir++; }
}
const pc = (a, b) => Math.round(a / Math.max(1, b) * 100), avg = l => l.length ? (l.reduce((a, b) => a + b, 0) / l.length).toFixed(0) : '-';
for (const h of [1, 0]) console.log(h ? '빼어난 제자' : '보통 제자', `${out[h].n}명(처음부터 장로의 제자는 빼고 ${out[h].low}명), 더 높은 스승에게 간 사람 ${pc(out[h].up, out[h].low)}% (처음 ${avg(out[h].first)}살), 서른둘의 스승: 교두·사부 ${out[h].tier[0]} 당주·단주 ${out[h].tier[1]} 장로 ${out[h].tier[2]} 수장 ${out[h].tier[3]}`);
need(weak === 0, `대문파의 스승은 최소 절정이고 자리보다 약한 어른이 없다 (${weak})`);
need(out[1].up / out[1].low >= 0.6 && out[1].up / out[1].low > out[0].up / Math.max(1, out[0].low) + 0.3, '빼어난 제자일수록 더 높은 사람이 데려간다');
need(out[1].tier[2] > out[0].tier[2], '장로의 제자는 빼어난 쪽에 많다');
need(gen === 0 && olds === 0, `배분은 새 사부보다 한 칸 아래이고 옛 사부는 「옛 스승」으로 남는다 (${gen}, ${olds})`);
need(heirN > 0 && heir === heirN, `대제자는 장문인이 직접 가르친다 (${heir}/${heirN})`);
need(glitch === 0 && lines > 0, `글이 깨지지 않는다 (${lines}줄)`);
{ const P = born(3); P.member = null; P.age = 12; P.year = 1502; I.join(P, 'huashan', ''); const n = I.makeNpc(P, '수련을 맡은 사숙', [0, 0], { band: [1, 1] }); n.fid = 'huashan'; n.age = 68; I.meet(P, n, '스승'); need(n.realm >= 4, `예순여덟의 화산 사숙이 스승이면 절정부터다 (${I.REALMS[n.realm]})`); }
// 후계자: 비무 없이 임명한다. 여러 가지가 앞선 사람일수록 뽑히고, 세가는 맏이가 우선이다
{ const pickOf = (id, kind, q, i) => { const P = born(9000 + i), clan = id === 'namgung'; P.auto = false; P.age = 26; P.year = 1516; P.member = null; P.realm = 4; P.stage = q; P.apt.근골 = P.apt.오성 = [50, 66, 84][q]; P.merit = [20, 110, 220][q]; I.join(P, id, ''); if (!P.member) return null;
    P.member.rank = 2; P.member.kind = kind; P.member.since = 1500; P.member.st = [20, 45, 70][q]; if (!clan) P.member.disc = '내문제자'; for (const b of P.bonds) if (b.rels.includes('형제자매')) b.age = 10; const R = P.R; let k = 0; P.R = () => k++ ? R() : 0.05;
    const n0 = P.log.flatMap(c => c.lines).length, asked = drive(clan ? LIFE.HEIR.scene(P, { k: 'heir', s: 'pick' }, 3) : LIFE.CIRCLE._t.daeje(P)); const t = P.log.flatMap(c => c.lines).slice(n0).map(l => l.t).join(' ');
    return { me: clan ? !!(P.flags.heir || {}).me : !!(P.flags.daeje || {}).me, ok: clan ? !!P.flags.heir : !!P.flags.daeje, bout: /비무|연무장에서 가/.test((t + asked).replace(/한 해 뒤에 비무로 다시 붙어/g, '') /* 임명이 끝난 뒤 내가 고르는 겨룸이라 자리를 정하지 않는다 */), bad: /[{}]|undefined|\[object/.test(t), foe: (P.bonds.find(b => b.firstborn) || {}).name }; };
  const rate = (id, kind, q) => { const l = Array.from({ length: 24 }, (_, i) => pickOf(id, kind, q, i)).filter(Boolean); return { r: pc(l.filter(x => x.me).length, l.length), l }; };
  const a = [0, 1, 2].map(q => rate('huashan', '정식', q)), side = [0, 1, 2].map(q => rate('namgung', '방계', q)), son = [0, 1, 2].map(q => rate('namgung', '직계', q)), all = [...a, ...side, ...son].flatMap(x => x.l);
  console.log(`뽑힌 비율(모자람/보통/빼어남) 대제자 ${a.map(x => x.r).join('/')}% · 소가주 맏이 ${son.map(x => x.r).join('/')}% · 소가주 방계 ${side.map(x => x.r).join('/')}%, 방계의 상대 ${side[0].l[0].foe}`);
  need(all.every(x => x.ok && !x.bout && !x.bad), '대제자와 소가주는 비무 없이 임명된다');
  need(a[2].r > a[0].r + 30 && side[2].r > side[0].r, '강함과 공적과 재능이 앞설수록 뽑힌다');
  need(son.every((x, q) => x.r >= side[q].r) && son[1].r > side[1].r + 20, '소가주는 맏이가 우선이다'); }
process.exit(bad ? 1 : 0);
