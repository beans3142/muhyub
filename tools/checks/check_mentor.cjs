// 후진 양성 장면(v2/data/act_mentor.js) 검사. node tools/checks/check_mentor.cjs [장면 id: 그 글을 모두 보인다] [--part 조각/전체: 처지를 나누어 여럿을 함께 돌릴 때]
// 갈래마다 성격 여섯·말씨 셋으로 모든 선택지를 끝까지 가 보고 빈칸·숫자·선택지 수·고르기 전의 내 말·되풀이를 본다. 셈은 실제 엔진(LIFE.MT)이 넘긴 것을 쓴다.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), root = path.join(__dirname, '..', '..');
global.window = global; const read = f => fs.readFileSync(path.join(root, f), 'utf8');
for (const f of [...read('v2/index.html').matchAll(/<script src="([^"?]+)/g)].map(m => m[1]).filter(f => /^(data|engine|v2\/data|v2\/engine)\//.test(f))) vm.runInThisContext(read(f), { filename: f });
LIFE.init();
const PART = (process.argv.includes('--part') ? process.argv[process.argv.indexOf('--part') + 1] : '0/1').split('/').map(Number), show = process.argv.slice(2).find(a => /^[a-z]+_/.test(a)), bad = new Set(), I = LIFE._in, MT = LIFE.MT, plain = s => String(s == null ? '' : s).replace(/<[^>]+>/g, '').replace(/\u2060/g, '');
let P; for (let seed = 4001; seed < 4040; seed++) { // 스물네 살까지 산 사람을 하나 찾는다
  P = V2.create({ seed, start: V2.START_IDS[0] }); P.auto = true; const g = LIFE.run(P); let r = g.next(), k = 0;
  while (!r.done && P.alive && P.age < 24 && k++ < 9000) { const o = r.value && r.value.options; r = g.next(o ? LIFE.autoPick(P, o, P.R) : null); } if (P.alive && P.age >= 24 && (P.arts || []).length) break; } // 무공이 없으면 남을 가르치지 못해 지도 장면이 열리지 않는다
const member0 = P.member; LIFE.gateIn = () => false; LIFE.indoors = () => false; LIFE.door = () => true; LIFE.DIR.enter = () => ({ ok: true, free: true, tier: 4 }); LIFE.DIR.room = () => true; /* 이야기 감독의 자리와 산문의 문은 여기서 재지 않는다 */
P.auto = false; P.wealth = 500; P.realm = 4; P.stage = 0; P.hurt = 0; P.wounds = [];
LIFE.CONT.contact = () => 'visit'; LIFE.V3.canCast = () => true;
const TEMPER = { 밝음: '짓궂다', 거침: '고집이 세다', 무뚝뚝: '무뚝뚝하다', 차가움: '차갑다', 여림: '수줍음이 많다', 욕심: '욕심이 많다' };
const mk = (rel, tone, age, realm = 1) => { const n = I.makeNpc(P, rel, [0, 0], { martial: true }); n.age = age; n.born = P.year - age; n.realm = realm; n.stage = 0; n.temper = TEMPER[tone]; n.persona = ''; n.rels = [rel]; n.bond = 40; n.alive = true; P.bonds.push(n); return n; };
for (const [t, w] of Object.entries(TEMPER)) { const got = LIFE.PS.tone6({ temper: w, name: '가' }); if (got !== t) bad.add(`성격 ${w}: ${got}`); }
const text = (at, s) => { if (/\{|\}|undefined|NaN|\[object|\|/.test(s)) bad.add(`${at}: 빈칸 ${s.slice(0, 90)}`); if (/\d/.test(s)) bad.add(`${at}: 숫자 ${s.slice(0, 70)}`); if (/\([가-힣]\)|(?:[가-힣])을\(를\)/.test(s)) bad.add(`${at}: 조사 ${s.slice(0, 60)}`); };
const base = P.bonds.slice(), rel0 = LIFE.SP.rel, relMe0 = LIFE.SP.relMe, fa0 = I.fightAsk; let win = true, total = 0; const seen = {};
I.fightAsk = function* (p, n, t) { text('fight', String(t)); return { win }; };
LIFE.GROW.fought = () => 0;
// 갈래마다 그 처지를 만드는 법. go는 엔진의 실제 부르는 길이다
const CASES = MT.CASES(mk, P).concat(LIFE.TC.CASES(mk, P)).filter(c => !show || c.id === show);
for (const c of CASES.filter((_, i) => i % PART[1] === PART[0])) for (const tone of Object.keys(TEMPER)) for (const reg of ['hae', 'hao', 'hapsyo']) {
  LIFE.SP.rel = (p, n, x) => Object.assign({}, rel0(p, n, x), { reg }); LIFE.SP.relMe = (p, n) => Object.assign({}, relMe0(p, n), { reg });
  const paths = [[]]; let guard = 0;
  while (paths.length && guard++ < 200) {
    const want = paths.pop(); win = guard % 2 === 0;
    P.bonds = base.slice(); base.forEach(n => { delete n.mt; }); P.mt = null; if (P.dir) P.dir.fam = {}; P.titleN = {}; P.titleY = {}; /* 견본이 이미 겪은 제목은 여섯 해 동안 다시 안 열린다 */ P.actMem = c.mem ? JSON.parse(JSON.stringify(c.mem)) : {}; P.hurt = 0; P.wounds = []; P.wealth = 500; P.pills = []; P.alive = true; P.member = member0; if (member0) member0.warn = 0; P.captivity = null; P.realm = 4; P.gv = null; P.biz = 0; P._actForce = c.h || null; P._askN = null; if (LIFE.NV) LIFE.NV.st(P).heard = {}; P.flags.pillAskY = null;
    const at = `${c.id}/${c.h || ''} ${tone}/${reg} ${want.join('.')}`;
    try {
      const g = c.go(tone); let r = g.next(), k = 0; const lines0 = P.log.flatMap(l => l.lines || []).length, picks = []; if (r.done) { bad.add(`${at}: 장면이 뜨지 않는다`); break; }
      while (!r.done && k < 20) { const v = r.value || {};
        if (v.market) { const m = v.market; [m.title, m.say, ...m.bag.flatMap(b => [b.n, b.d, b.lab])].forEach(t => text(at, plain(t))); if (!m.bag.length) bad.add(`${at}: 고를 물건이 없다`); if (show === c.id && tone === '밝음' && reg === 'hapsyo') console.log(`\n□ ${plain(m.say)}\n   ${m.bag.map(b => `[${b.lab}] ${b.n} ${b.d}`).join(' / ')}`); r = g.next({ a: 'bag', id: 'gv0' }); continue; }
        const os = (v.options || []).map(o => plain(o[0])); text(at, plain(v.ask)); text(at, plain(v.text)); (v.options || []).forEach(o => { text(at, plain(o[0])); text(at, plain(o[1])); });
        if (os.length < 2 || os.length > (LIFE.POOL ? LIFE.POOL.MAX : 4)) bad.add(`${at}: 선택지 ${os.length}`); if (k === 0 && !v.drawn /* 새 대화 장면은 묻기 전에 말을 주고받는다: D12 */ && /내가 (물었다|말했다|대답했다)/.test(v.text)) bad.add(`${at}: 고르기 전에 내가 말한다`); if (!v._mt) bad.add(`${at}: 갈래표가 없다`);
        if (v._mt === 'mt_heir' && k === 0 && P.bonds.length - base.length > 1 && os.filter(t => /세운다$/.test(t)).length < 2) bad.add(`${at}: 후보가 빠졌다`); if (new Set(os).size !== os.length) bad.add(`${at}: 같은 선택지`); if (!plain(v.text)) bad.add(`${at}: 물음 글이 비었다`);
        const i = want[k] == null ? 0 : want[k]; if (want[k] == null) for (let j = 1; j < os.length; j++) paths.push(picks.concat(j));
        picks.push(i); k++; if (show === c.id && tone === '밝음' && reg === 'hapsyo') console.log(`\n■ ${at} ${plain(v.ask)}\n  ${plain(v.text)}\n${os.map((o, j) => `   ${j === i ? '▸' : '·'} ${o}  (${plain(v.options[j][1])})`).join('\n')}`);
        r = g.next(i); }
      if (k >= 20) bad.add(`${at}: 끝나지 않는다`); total++; seen[c.id + '/' + (c.h || '')] = 1;
      const ls = P.log.flatMap(l => l.lines || []).slice(lines0).map(l => plain(l.t)); ls.forEach(s => text(at, s)); const dup = ls.filter((s, i) => s.length > 24 && ls.indexOf(s) !== i); if (dup.length) bad.add(`${at}: 같은 줄 두 번 ${dup[0].slice(0, 50)}`);
      if (show === c.id && tone === '밝음' && reg === 'hapsyo') console.log('   ⇒ ' + ls.filter(s => !/^▸/.test(s)).slice(1).join('\n     '));
    } catch (e) { bad.add(`${at}: ${e.stack.split('\n').slice(0, 3).join(' ')}`); }
  }
}
if (!show) for (const id of Object.keys(ACTS).filter(k => /^(mt|gv)_/.test(k))) for (const h of ACTS[id].happen) if (!CASES.some(c => c.id === id && (!c.h || c.h === h.id))) bad.add(`${id}/${h.id}: 검사할 처지가 없다`);
console.log(`장면 ${Object.keys(seen).length}편, ${total}번 돌림, 걸린 것 ${bad.size}`); for (const b of [...bad].slice(0, 40)) console.log(' ', b);
process.exitCode = bad.size ? 1 : 0;
