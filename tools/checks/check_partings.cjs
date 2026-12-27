// 이별과 재회(v2/data/partings.js, v2/engine/activities/partings.js). node tools/checks/check_partings.cjs [생 수=24] [몫/나눔]
// ① 대본 마흔두 편을 처지마다 갈래마다 돌린다: 멈추지 않는가, 이름 자리가 다 채워지는가, 숫자가 없는가, 서술이 넷 넘게 이어지지 않는가, 닿지 않는 갈래가 없는가
// ② 실제 생에서 이별이 얼마나 오고 여러 갈래로 갈리며 뒷날 다시 만나는가. READ=1이면 그 장면의 글을 함께 찍는다
global.window = global;
const fs = require('node:fs'), path = require('node:path'), root = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(root, 'v2', 'index.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) require(path.join(root, m[1]));
LIFE.init();
const N = +(process.argv[2] || 24), [PART, OF] = (process.argv[3] || '1/1').split('/').map(Number), fail = [], need = (ok, t) => { console.log(`${ok ? '통과' : '실패'} ${t}`); if (!ok) fail.push(t); };
if (PART === 1) {
  const warn = console.warn; console.warn = () => {}; const base = V2.create({ seed: 11, start: 'jeong' }); base.auto = false; LIFE.run(base).next(); console.warn = warn; LIFE._curP = base;
  let plays = 0, runs = 0; const bad = new Set(), long = new Set();
  for (const [k, d] of Object.entries(PARTINGS)) for (const [where, o] of [['이별', d], ['재회', d.back]]) for (const side of ['up', 'down']) {
    if (!o[side]) continue; // 사문 밖의 벗은 대등한 사이라 하나뿐이다
    { const head = o[side].split('\n'), i = head.findIndex(l => /^(?:\[[^\]]*\]\s*)*\*/.test(l)); for (const l of head.slice(0, i < 0 ? head.length : i)) if (/^(?:\[[^\]]*\]\s*)*나(?:\(|:)/.test(l)) bad.add(`${k}_${where}_${side} 첫 고르기 앞에 내 말: ${l}`); } // 내 말은 내가 고른 때에만 나온다(docs/design/story/lead-events.md 8절)
    plays++; const all = LIFE.LEV.parse({ id: k, play: o[side] }).label, seen = new Set(['끝']), src = { id: `${k}_${where}_${side}`, t: o.t, play: o[side] };
    // 가능한 고르기를 모두 밟는다
    const marks = [...new Set([...d.up.matchAll(/out:([가-힣]+)/g), ...(d.down || '').matchAll(/out:([가-힣]+)/g)].map(m => m[1]))].filter(m => m !== '남음');
    const cases = where === '이별' ? ['m', 'f'].flatMap(x => (side === 'up' ? (d.down ? ['손위', '또래'] : ['또래']) : ['손아래']).map(t => [x, [t]])) : ['기욺', '버팀', '번창'].flatMap(f => marks.concat(null).map((m, i) => [i % 2 ? 'm' : 'f', [side === 'down' ? '손아래' : d.down && i % 3 ? '손위' : '또래', f, i % 2 ? '찾아감' : '지나감', ...(m ? [m] : [])]]));
    for (const [sex, tags] of cases) for (const ck of [true, false]) {
      const paths = [[]]; let guard = 0;
      while (paths.length && guard++ < 60) {
        const pre = paths.pop(), P = base; P.sex = sex; P.auto = false; P.alive = true; P.hurt = 0;
        const n = { id: 'x', name: guard % 2 ? '반원우' : '증소하', sex: guard % 2 ? 'm' : 'f', rels: [side === 'down' ? '사제' : !d.down ? '벗' : tags[0] === '또래' ? '동료' : '사형'], realm: 3, stage: 0, age: 30, alive: true, bond: 30, fid: 'huashan', martial: true, tal: 0.7 };
        const f0 = LIFE._in.fight, c0 = LIFE._in.check; LIFE._in.fight = function* () { return { win: ck }; }; LIFE._in.check = (p, s) => { if (P.st[s] == null) bad.add(`${src.id} 없는 능력치 ${s}`); return { ok: ck }; };
        const l0 = LIFE.LEV.parse(src); void l0; let nar = 0, step = 0;
        try {
          const g = LIFE.LEV.script(P, src, { n, vars: LIFE.PART.vars(P, n, k), tags }); let r = g.next(); runs++;
          while (!r.done) {
            const q = r.value.talk; for (const b of q.beats) { if (!b.t) continue; nar = b.who ? 0 : nar + 1; if (nar > 4) long.add(`${src.id}: ${b.t.slice(0, 30)}`); if (/\d/.test(b.t) || /[{}]/.test(b.t) || /undefined/.test(b.t)) bad.add(`${src.id}: ${b.t}`); }
            if (q.opts) { nar = 0; if (q.opts.length > 6 || q.opts.length < 2) bad.add(`${src.id} [${tags}] 선택지 ${q.opts.length}개`); const a = pre[step]; if (a == null) { for (let j = 1; j < q.opts.length; j++) paths.push(pre.slice(0, step).concat(Array(step - pre.length > 0 ? step - pre.length : 0).fill(0), j)); pre[step] = 0; } r = g.next(pre[step++]); } else r = g.next();
          }
          for (const L in all) if (src.play.split('# ' + L)[1]) seen.add(L);
          if (!r.value) bad.add(`${src.id} 결말 낱말이 없다 [${tags}] ${pre}`);
        } catch (e) { bad.add(`${src.id} ${e.message}`); }
        LIFE._in.fight = f0; LIFE._in.check = c0;
      }
    }
    const to = new Set([...o[side].matchAll(/->\s*([가-힣]+)(?:\s*\/\s*([가-힣]+))?/g)].flatMap(m => [m[1], m[2]]).filter(Boolean)); for (const L in all) if (!to.has(L)) bad.add(`${src.id} 닿지 않는 갈래 ${L}`);
  }
  console.log(`① 대본 ${plays}편을 ${runs}번 돌렸다`); for (const b of [...bad].slice(0, 30)) console.log('  ', b); for (const b of [...long].slice(0, 12)) console.log('   서술이 길다', b);
  need(!bad.size, `대본의 탈 ${bad.size}건`); need(!long.size, `서술이 넷 넘게 이어진 자리 ${long.size}곳`);
}
const kinds = {}, per = []; let met = 0, stay = 0, old = 0;
for (let i = PART - 1; i < N; i += OF) {
  const P = V2.create({ seed: 5200 + i * 7919, start: V2.START_IDS[i % 12] }); P.auto = true; const g = LIFE.run(P), o = LIFE.LEV.script; let r = g.next(), k = 0;
  while (!r.done && k++ < 80000) { const v = r.value; let a = null; if (v && v.ask && !v.input) a = LIFE.autoPick(P, v.options || [], P.R); r = g.next(a); }
  const s = P.v2.part || { log: [] }; for (const x of s.log) if (/_남음/.test(x.k)) stay++; else kinds[x.k] = (kinds[x.k] || 0) + 1;
  const m = P.bonds.filter(n => n.parted); met += m.filter(n => n.parted.met).length; old += m.filter(n => n.alive !== false && P.year - n.parted.y >= 5).length; per.push([P.v2.start, P.age, s.log.length]);
  if (process.env.READ) for (const n of m) console.log(`  생 ${i} ${n.name} ${n.parted.rel} ${n.parted.k} ${n.parted.y} ${n.role} ${n.home} 살림 ${n.parted.fort} 만남 ${n.parted.met || '-'} ${n.parted.mark}`);
}
const tot = Object.values(kinds).reduce((a, b) => a + b, 0); console.log(`② 생 ${per.length}판: 이별 ${tot} ${JSON.stringify(kinds)}, 붙잡아 남은 사람 ${stay}, 다시 만난 사람 ${met}, 헤어진 지 다섯 해 넘은 사람 ${old}`);
console.log('  ' + per.map(x => `${x[0]} ${x[1]}세 ${x[2]}`).join(' · '));
if (OF === 1) need(tot > 0, '실제 생에서 이별이 온다');
if (fail.length) process.exit(1); console.log('검사 통과');
