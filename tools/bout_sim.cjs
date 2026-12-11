// 판정기 맞춤(v2/combat/engine/bout.js).
// 1) 아무 생각 없이 평으로 치고 받는 법도 아무렇게나 고르는 손(plain)이 게임 승산 p 근처만큼 이기는가
// 2) 잘 고르는 손(smart: 상성 맞는 묘리, 기척을 보고 될 것 같은 받는 법)이 얼마나 더 이기는가
// 3) 몸의 결이 남는가: 같은 p에서 빠르고 약한 몸·느리고 센 몸·기술형이 고르게 이기는가(빠른 쪽이 늘 이기지 않는가)
// 쓰는 법: node tools/bout_sim.cjs [판 수] [BASE_DMG,KA,K_EXP,EDGE0,EDGE_E]
const B = require('../v2/combat/engine/bout.js');
const N = +(process.argv[2] || 1500);
if (process.argv[3]) { const [a, b, c, d, e] = process.argv[3].split(',').map(Number); B.tune({ BASE_DMG: a, KA: b, K_EXP: c, EDGE0: d, EDGE_E: e }); }
const PROF = { 빠름: [0.85, 1.35, 0.85, 1.0], 셈: [1.3, 0.8, 1.2, 0.85], 기술: [0.9, 1.0, 0.95, 1.3], 고름: [1, 1, 1, 1] };
const STY = { 빠름: '쾌', 셈: '강', 기술: '유', 고름: '변' };
function rngS(s) { let a = s >>> 0 || 1; return () => { a ^= a << 13; a ^= a >>> 17; a ^= a << 5; return ((a >>> 0) % 1e6) / 1e6; }; }
function body(kind, realm, R) { const p = PROF[kind]; return { realm, stage: (R() * 3) | 0, sty: STY[kind], base: p.map(v => v * (0.9 + 0.2 * R())) }; }
function run(p, policy, seed, mk, fk) {
  const R = rngS(seed * 13 + 5), realm = 2 + ((seed >> 2) % 4);
  const me = body(mk || Object.keys(PROF)[seed % 4], realm, R), fo = body(fk || Object.keys(PROF)[(seed >> 1) % 4], realm + (R() < 0.3 ? (R() < 0.5 ? 1 : -1) : 0), R);
  const meAx = { str: 100 * [1, 1, 1.5, 2, 3, 5, 8][me.realm] * me.base[0], spd: 100 * [1, 1, 1.5, 2, 3, 5, 8][me.realm] * me.base[1], tough: 100 * [1, 1, 1.5, 2, 3, 5, 8][me.realm] * me.base[2], tec: 100 * [1, 1, 1.5, 2, 3, 5, 8][me.realm] * me.base[3] };
  const b = B.create({ p, me: Object.assign({ n: '나', ax: meAx, myos: { 평: 0, 쾌: 1, 강: 1, 유: 0, 중: 0 }, readLv: 1 }, me), foes: [Object.assign({ id: 'f1', n: '상대' }, fo)], seed, spar: false });
  let g = 0;
  const ask = plan => {
    if (policy === 'plain') return ['막기', '흘리기', '피하기'][(b.R() * 3) | 0];
    const o = B.options(b); let best = null, bp = -1;
    for (const gd of o.guards) { const c = B.chance(b, plan, gd); if (!c.no && c.p > bp) { bp = c.p; best = gd; } }
    return best;
  };
  while (!b.over && g++ < 300) {
    if (B.waiting(b) === 'me') {
      const o = B.options(b), f1 = b.fighters.f1;
      if (policy === 'plain') B.act(b, { kind: 'atk', form: o.forms[0], myo: '평', target: 'f1' });
      else {
        const meF = b.fighters.me;
        if (meF.sta < 0.2) { B.act(b, { kind: 'stance' }); continue; }
        // 상성이 맞는 묘리, 빠른 상대면 중으로 끊기, 앞서 있으면 쾌
        const sv = B.seenOf(b, 'f1');
        const sc = o.myos.map(m => { let v = B.MYO[m.k].pow * (m.k !== '평' && B.MYO[m.k].fam ? B.styleMul(B.MYO[m.k].fam, sv.sty) : 1); if (m.k === '중' && f1.ax.spd > meF.ax.spd) v *= 1.3; if (m.k === '쾌' && meF.chain < 1) v *= 1.15; return [m.k, v]; }).sort((x, y) => y[1] - x[1]);
        const rec = meF.recent.slice(-2), pick = sc.length > 1 && rec.length === 2 && rec.every(x => x === sc[0][0]) ? sc[1][0] : sc[0][0]; // 같은 수를 세 번 잇지 않는다(읽힌다)
        B.act(b, { kind: 'atk', form: o.forms[o.forms.length - 1], myo: pick, target: 'f1' });
      }
    } else { B.intent(b); B.step(b, ask); }
  }
  const r = B.result(b); return { win: /승/.test(r.stage), turns: r.turns, ins: r.insights.length };
}
const rows = [];
for (const p of [0.05, 0.1, 0.2, 0.35, 0.5, 0.65, 0.8, 0.9, 0.95]) {
  let w1 = 0, w2 = 0, t = 0, ins = 0;
  for (let i = 0; i < N; i++) { const a = run(p, 'plain', i * 7 + 1), c = run(p, 'smart', i * 7 + 1); w1 += a.win; w2 += c.win; t += a.turns; ins += c.ins; }
  rows.push(`p=${p.toFixed(2)} plain=${(w1 / N).toFixed(2)} smart=${(w2 / N).toFixed(2)} turns=${(t / N).toFixed(1)} insight/판=${(ins / N).toFixed(2)}`);
}
console.log(rows.join('\n'));
// 몸의 결: p=0.5에서 몸 짝마다 plain 승률(빠른 몸이 늘 이기지 않아야 한다)
const K = Object.keys(PROF), M = [];
for (const a of K) { const line = [a.padEnd(3)]; for (const f of K) { let w = 0; for (let i = 0; i < N / 3; i++) w += run(0.5, 'smart', i * 11 + 3, a, f).win; line.push(`${f}:${(w / (N / 3)).toFixed(2)}`); } M.push(line.join(' ')); }
console.log('나\\상대 (p=0.5, smart)\n' + M.join('\n'));
const col = K.map((f, j) => (M.map(l => +l.split(' ').filter(Boolean)[j + 1].split(':')[1]).reduce((a, x) => a + x, 0) / K.length).toFixed(2)); console.log('상대별 평균', K.map((f, j) => f + ':' + col[j]).join(' '));
