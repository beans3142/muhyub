// 집안 일(engine/relationships/marry.js)의 갈래를 하나씩 직접 돌려 본다. 선택지마다 끝까지 가는지, 상태가 맞게 남는지 본다.
// node tools/checks/check_house.js
global.window = global; const ROOT = require('path').join(__dirname, '..', '..');
const html = require('fs').readFileSync(ROOT + '/v2/index.html', 'utf8');
for (const m of html.matchAll(/<script src="((?:data|engine|v2\/data|v2\/engine|v2\/combat\/engine)\/[^"?]+)/g)) require(ROOT + '/' + m[1]);
const LIFE = global.LIFE; LIFE.init();
const T = LIFE.HOUSE._t; let fail = 0, runs = 0; const texts = [];
const grow0 = require('../lib/life_copy.cjs').once((seed, age) => {
  const P = V2.create({ seed, start: V2.START_IDS[(seed) % V2.START_IDS.length] }); P.auto = true;
  const gen = LIFE.run(P); let r = gen.next(), g = 0;
  while (!r.done && g++ < 60000 && P.age < age) { const v = r.value; r = gen.next(v && v.ask ? 0 : undefined); }
  P.auto = false; return P;
}), grow = (seed, age, sex) => { const P = grow0(seed, age); if (sex) P.sex = sex; return P; };
function drive(P, it, pick) {
  let r = it.next(), g = 0, asked = [];
  while (!r.done && g++ < 50) { const v = r.value; if (v && v.ask) { asked.push(v); r = it.next(Math.min(pick, v.options.length - 1)); } else r = it.next(); }
  return asked;
}
function run(name, setup, fn, maxPick = 3, check) {
  for (let pick = 0; pick <= maxPick; pick++) {
    for (const seed of [11, 23]) {
      runs++;
      try {
        const P = setup(seed); if (!P) continue;
        const L0 = P.log.reduce((a, c) => a + c.lines.length, 0);
        const asked = drive(P, fn(P), pick);
        const after = P.log.flatMap(c => c.lines).slice(L0).map(l => String(l.t)).join(' ')
        // 이름이 「~이」로 끝나면 「초아이가」처럼 조사와 붙어 날것 쌍으로 보인다. 이름을 지우고 본다. 아이가·나이가·빚쟁이가는 바른 말이다
        const bare = P.bonds.concat(P.spouse ? [P.spouse] : [], P.hh && P.hh.ux && P.hh.ux.wife ? [P.hh.ux.wife] : []).map(b => b.name).filter(Boolean).sort((x, y) => y.length - x.length).reduce((t, nm) => t.split(nm).join('＠'), after);
        if (/undefined|NaN|\[object|을를|(?<=[가-힣])(?<![아나쟁사])이가|과와|은는/.test(bare)) { fail++; console.log('BAD LOG', name, pick, (bare.match(/.{0,60}(undefined|NaN|\[object|을를|(?<=[가-힣])(?<![아나쟁사])이가|과와|은는).{0,30}/)||[''])[0]); }
        if (pick === 0 && after) texts.push(`   -> ${after.replace(/<[^>]+>/g, '').slice(0, 260)}`);
        if (asked[0]) texts.push(`[${name}/${pick}] ${asked[0].text.slice(0, 160)} || ${asked[0].options.map(o => o[0]).join(' / ')}`);
        if (/undefined|NaN|\[object/.test(asked.map(a => a.text + a.options.map(o => o.filter(x => typeof x === 'string').join()).join()).join(''))) { fail++; console.log('BAD TEXT', name, pick, asked.map(a => a.text).join(' | ').slice(0, 300)); }
        if (check) { const e = check(P, pick); if (e) { fail++; console.log('CHECK', name, pick, e); } }
      } catch (e) { fail++; console.log('ERR', name, pick, e.stack.split('\n').slice(0, 3).join(' ')); }
    }
  }
}
const addLover = P => { const n = LIFE._in.makeNpc(P, '이웃', [0, 0], { sex: P.sex === 'm' ? 'f' : 'm' }); n.sex = P.sex === 'm' ? 'f' : 'm'; n.age = P.age; LIFE._in.meet(P, n, '정인'); n.bond = 70; return n; };
const single = P => { if (P.spouse) { P.spouse.alive = false; P.spouse = null; } return P; };
const spouses = P => P.bonds.filter(b => b.alive !== false && (b.rels || []).includes('배우자')).length;
run('데릴사위', s => single(grow(s, 22, 'm')), P => T.uxAsk(P), 2, (P, k) => k <= 1 && P.spouse && !P.hh.ux ? 'ux state missing' : spouses(P) > 1 ? 'bigamy' : '');
run('데릴사위+정인', s => { const P = single(grow(s, 22, 'm')); addLover(P); return P; }, P => T.uxAsk(P), 2);
run('사위 들이기', s => { const P = single(grow(s, 18, 'f')); return P.bonds.some(b => (b.rels || []).includes('아버지') && b.alive) ? P : null; }, P => T.inMateAsk(P), 2);
run('정혼', s => single(grow(s, 17)), P => T.betrothAsk(P, false), 3);
run('정혼+정인', s => { const P = single(grow(s, 17)); addLover(P); return P; }, P => T.betrothAsk(P, false), 3);
run('정혼 결판', s => { const P = single(grow(s, 17)); addLover(P); const it = T.betrothAsk(P, false); drive(P, it, 1); return P.hh.betroth ? P : null; }, P => T.betrothAsk(P, true), 3);
run('빚 문서', s => { const P = single(grow(s, 17, 'f')); P.house.lv = 0; return P; }, P => T.debtAsk(P), 3);
run('빚 기한', s => { const P = single(grow(s, 17, 'f')); drive(P, T.debtAsk(P), 0); if (!P.hh.debt) return null; P.year = P.hh.debt.due; return P; }, P => T.debtDue(P), 0);
run('토호 앙갚음', s => { const P = single(grow(s, 25)); const l = LIFE._in.makeNpc(P, '고을 토호', [0, 0], { sex: 'm' }); LIFE._in.meet(P, l, '아는 사람'); P.flags.lordFoe = { id: l.id, y: P.year - 1 }; P.realm = 3; P.wealth = 10; return P; }, P => { const g = T.lordRevenge(P); return (function* () { let k = 0; while (k++ < 20 && P.flags.lordFoe) { yield* T.lordRevenge(P); } })(); }, 2);
run('사문 정략혼', s => { const P = single(grow(s, 22)); return P.member ? P : null; }, P => T.sectMatch(P), 2);
run('탐내는 자', s => { const P = single(grow(s, 22)); addLover(P); return P; }, P => T.covet(P), 3, P => spouses(P) > 1 ? 'bigamy' : '');
run('처가살이', s => { const P = single(grow(s, 22, 'm')); drive(P, T.uxAsk(P), 0); if (!P.hh.ux) return null; P.hh.ux.face = 10; P.year += 4; return P; }, P => (function* () { for (let k = 0; k < 12; k++) yield* T.uxYear(P); })(), 2);
run('정 없는 혼인', s => { const P = single(grow(s, 17)); drive(P, T.betrothAsk(P, false), 0); if (!P.spouse) return null; P.spouse.forced = true; P.spouse.bond = 10; P.married = P.year - 9; return P; }, P => (function* () { for (let k = 0; k < 10; k++) if (P.spouse) yield* T.coldYear(P, P.spouse); })(), 2);
run('친척·부모', s => { const P = grow(s, 30); P.wealth = 20; for (const b of P.bonds) { if (b.kinOf) b.age = 80; if ((b.rels || []).includes('아버지') || (b.rels || []).includes('어머니')) b.age = 65; } return P; }, P => (function* () { for (let k = 0; k < 12; k++) yield* T.kinYear(P); })(), 2);
console.log(texts.slice(0, 40).join('\n'));
console.log(`\ncheck_house: ${runs} runs, ${fail} failures`);
process.exit(fail ? 1 : 0);
