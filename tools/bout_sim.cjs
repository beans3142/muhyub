// 판정기 맞춤: '아무 생각 없이 보통으로 치는' 손이 게임 승산 p만큼 이기는지, 잘 고르는 손이 얼마나 더 이기는지 잰다
const B = require('../v2/combat/engine/bout.js');
const N = +(process.argv[2] || 3000);
function run(p, policy, seed) {
  const b = B.create({ p, me: { n: '나', realm: 3, stage: 1, sty: '쾌' }, foes: [{ id: 'f1', n: '상대', realm: 3, stage: 1, sty: ['강', '유', '변', '쾌'][seed % 4] }], seed });
  let g = 0;
  while (!b.over && g++ < 200) {
    if (B.waiting(b) === 'me') {
      const o = B.options(b), f1 = b.fighters.f1;
      if (policy === 'plain') B.act(b, { kind: 'atk', form: o.forms[seed % o.forms.length], weight: '보통', target: 'f1' });
      else { // 잘 고르는 손: 결이 맞는 초식, 상대가 막으면 강공, 앞서면 속공, 맞을 차례면 비키기
        const good = o.forms.find(f => B.styleMul(f.sty, f1.sty) > 1) || o.forms[o.forms.length - 1];
        const q = B.peek(b, good, '속공');
        const w = q[0] === 'me' ? '속공' : b.fighters.me.hp < 0.35 && b.R() < 0.5 ? null : '보통';
        if (!w) B.act(b, { kind: 'evade' }); else B.act(b, { kind: 'atk', form: good, weight: w, target: 'f1' });
      }
    } else B.step(b);
  }
  const r = B.result(b); return { win: /승/.test(r.stage), turns: r.turns };
}
const forms = { me: null };
for (const [bd, ke] of (process.argv[3] ? [process.argv[3].split(',').map(Number)] : [[null, null]])) {
  if (bd != null) B.tune(bd, ke);
  const rows = [];
  for (const p of [0.05, 0.1, 0.2, 0.35, 0.5, 0.65, 0.8, 0.9, 0.95]) {
    let w1 = 0, w2 = 0, t = 0;
    for (let i = 0; i < N; i++) { const a = run(p, 'plain', i * 7 + 1), c = run(p, 'smart', i * 7 + 1); w1 += a.win; w2 += c.win; t += a.turns; }
    rows.push(`p=${p.toFixed(2)} plain=${(w1 / N).toFixed(2)} smart=${(w2 / N).toFixed(2)} turns=${(t / N).toFixed(1)}`);
  }
  console.log(`base=${bd} k=${ke}\n` + rows.join('\n'));
}
