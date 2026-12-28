// 이름·무공과 자리가 어긋난 해를 센다(2026-12-10, engine/life.js seatOffer). 실행: node tools/simulations/sim_seatfame.js [판 수] [off]
// off를 주면 안에서 자리를 내미는 일을 끄고 잰다(고치기 전과 견주려고). 선택은 무작위
const fs = require('node:fs'), path = require('node:path');
global.window = global;
const root = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(root, 'tools', 'lib', 'base_scripts.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) /* 화면 스크립트(ui/)는 document가 있어야 돈다 */ require(path.join(root, m[1]));
LIFE.init();
const N = +(process.argv[2] || 60); if (process.argv[3] === 'off') LIFE.noSeatOffer = true;
const i = LIFE._in, bump = (o, k, n = 1) => { o[k] = (o[k] || 0) + n; };
const S = { lives: 0, memberY: 0, overY: 0, byLad: {}, offers: 0, err: 0 };
const YEARS = [1450, 1520, 1600, 1695];
for (let s = 0; s < N; s++) {
  const P = LIFE.create({ seed: 5300 + s * 11, custom: { year: YEARS[s % 4] } }); P.auto = true;
  const gen = LIFE.run(P); let r, g = 0; const seen = {};
  try {
    r = gen.next();
    while (!r.done && g++ < 25000) {
      if (P.member && !seen[P.year]) { seen[P.year] = 1; S.memberY++; if (LIFE.overSeat(P)) { S.overY++; bump(S.byLad, i.facDef(P.member.fid).lad); } }
      const q = r.value && r.value.ask ? r.value : null; if (q && /에서 온 자리$/.test(q.ask)) S.offers++;
      r = gen.next(q ? Math.floor(P.R() * q.options.length) : undefined);
    }
  } catch (e) { S.err++; console.log('ERR', s, e.stack.split('\n').slice(0, 3).join(' | ')); continue; }
  S.lives++;
}
console.log(JSON.stringify(S));
