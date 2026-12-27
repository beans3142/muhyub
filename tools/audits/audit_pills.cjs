'use strict';
// 한 생에 상급·최상급 영약이 몇 번, 어디서 들어오는지 잰다. 결과는 docs/design/systems/v2-elixirs-beasts.md 1-9절의 표가 된다.
// 실행: node tools/audits/audit_pills.cjs [시작점마다 생 수] [--greedy] [--base 다른 checkout 경로] [--from 씨앗 자리] [--start 시작점 id,…] [--json 낼 파일] [--merge 파일,…] [--show]
//   나눠 돌릴 때는 --start로 가르고 --json으로 낸 뒤 --merge로 합친다
//   --gifted 천무지체에 근골과 오성이 뛰어난 사람(사문이 가장 아끼는 처지)
//   --greedy 영약이 걸린 선택지를 늘 고른다(영약을 노리는 사람의 위쪽 끝)
// 영약이 들어온 자리(먹음·받음·간직함·삼)마다 한 번 센다. 이미 가진 약을 꺼내 먹는 것은 세지 않는다.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const args = process.argv.slice(2), opt = k => args.includes(k) ? args[args.indexOf(k) + 1] : null;
const N = +(args.find((a, k) => /^\d+$/.test(a) && !String(args[k - 1]).startsWith('--')) || 6), GREEDY = args.includes('--greedy'), GIFTED = args.includes('--gifted'), SHOW = args.includes('--show'), FROM = +(opt('--from') || 0), MERGE = opt('--merge');
const root = opt('--base') ? path.resolve(opt('--base')) : path.join(__dirname, '..', '..');
global.window = global;
require(path.join(root, 'v2/combat/engine/conditions.js'));
const swap = (s, a, b) => { if (!s.includes(a)) throw Error('잴 자리를 못 찾았다: ' + a); return s.replace(a, () => b); };
for (const m of fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) {
  if (!/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) continue;
  let s = fs.readFileSync(path.join(root, m[1]), 'utf8');
  if (m[1] === 'engine/life.js') {
    s = swap(s, 'function* eatPill(P, g, o = {}) {', "function* eatPill(P, g, o = {}) { if (!o.fromStash) G.PILL_HIT(P, g, '먹음', o.name); o = Object.assign({ nested: 1 }, o);");
    s = s.split('{ givePill(P, g, nat, null, { name }); return; }').join('{ givePill(P, g, nat, null, { name, nested: 1 }); return; }');
    s = swap(s, 'function givePill(P, g, nat0, how, o = {}) {', "function givePill(P, g, nat0, how, o = {}) { if (!o.nested) G.PILL_HIT(P, g, '받음', o.name);");
    s = swap(s, 'function keepPill(P, g, from, txt, fid, name) {', "function keepPill(P, g, from, txt, fid, name) { if (from !== '간직한 약') G.PILL_HIT(P, g, '간직', name || from);");
    s = swap(s, "else if ((m = e.match(/^pill:([^:]+)(?::(.+))?$/))) {", "else if ((m = e.match(/^pill:([^:]+)(?::(.+))?$/))) { G.PILL_SRC = t && (t.n || t.id) || '효과:';");
  }
  if (m[1] === 'v2/engine/systems/bag.js') s = swap(s, 'BAG.add = function (P, g, from, o = {}) {', "BAG.add = function (P, g, from, o = {}) { { const d0 = typeof g === 'string' ? GD()[g] : null; if (d0 && d0.use === 'pill' || o.pillG) G.PILL_HIT(P, o.pillG || d0.g, '삼', o.n || d0 && d0.n); }");
  if (m[1] === 'engine/events/fortune.js') s = swap(s, "const b = yield ask('공청석유', t2, B);", "G.PILL_HIT(P, '극품', '먹음', '공청석유'); const b = yield ask('공청석유', t2, B);").replace("const b = yield ask('내단', t1, B);", "G.PILL_HIT(P, '내단', '먹음', '기연의 내단'); const b = yield ask('내단', t1, B);");
  vm.runInThisContext(s, { filename: path.join(root, m[1]) });
}
LIFE.init();
const G_TR = TRAITS.filter(t => t.n === '천무지체').map(t => t.id); if (!G_TR.length) throw Error('천무지체가 없다');
let hits = [], ask = '';
global.PILL_HIT = (P, g, how, name) => {
  const fr = new Error().stack.split('\n').slice(2).map(x => (x.match(/([\w*.]+) \(.*[\\/]([\w]+\.js):(\d+)/) || []).slice(1, 3).reverse().join(':')).filter(x => x && !/PILL_HIT|eatPill|givePill|keepPill|applyFx/.test(x));
  hits.push({ g, how, name, age: P.age, src: G_SRC0() || fr[0] || '?', ask });
};
const G_SRC0 = () => { const s = global.PILL_SRC; global.PILL_SRC = null; return s === '효과:' ? s + ask : s; };
const lad = P => { const f = P.member && !P.flags.ronin && LIFE._in.facDef(P.member.fid); return P.force ? '제 세력' : f ? ({ sect: '문파', clan: '세가', demon: '마교', gang: '방파', bandit: '녹림', guard: '관' }[f.lad] || '그 밖의 소속') : '떠돌이·생업'; };
const WANT = /영약|영단|영초|내단|환약|삼킨다|받아들인다|몸을 담근다|벼랑을 탄다|늪을 건너|딴다$|쫓는다|절벽에 오른다|남김없이/;
const label = o => Array.isArray(o) ? `${o[0]} ${o[1] || ''}` : String(o && (o.t || o.n) || o);
const lives = [], t0 = Date.now();
for (const start of MERGE ? [] : opt('--start') ? opt('--start').split(',') : V2.START_IDS) for (let i = FROM; i < FROM + N; i++) {
  const P = V2.create({ seed: 52000 + i * 7919 + V2.START_IDS.indexOf(start) * 131, start, custom: GIFTED ? { traits: G_TR, apt: { 근골: 95, 오성: 95, 심성: 80, 기연: 80 } } : {} }); P.auto = false; hits = [];
  const g = LIFE.run(P); let r = g.next(), k = 0; const realm = {}, yrs = {};
  while (!r.done && k++ < 60000) {
    const v = r.value; let a = null;
    if (v && v.ask) { ask = String(v.ask).split(' · ')[0]; const os = v.options || []; a = v.input ? null : LIFE.autoPick(P, os, P.R); if (GREEDY && !v.input) { const z = os.findIndex(o => WANT.test(label(o)) && !/호법을 서|판다|돌려/.test(label(o))); if (z >= 0) a = z; } }
    r = g.next(a); if (realm[P.age] == null) { const w = lad(P); yrs[w] = (yrs[w] || 0) + (P.age >= 15 ? 1 : 0); } realm[P.age] = P.realm;
  }
  lives.push({ start, seed: P.seed, age: P.age, who: Object.entries(yrs).sort((a, b) => b[1] - a[1])[0][0], realm, peak: P.peak || P.realm, hits: hits.slice() });
}
if (MERGE) for (const f of MERGE.split(',')) lives.push(...JSON.parse(fs.readFileSync(f, 'utf8')));
const cnt = (l, g) => l.hits.filter(h => h.g === g).length, avg = (l, f) => l.length ? (l.reduce((s, x) => s + f(x), 0) / l.length).toFixed(2) : '-';
const row = (n, l) => console.log(`| ${n} | ${l.length} | ${avg(l, x => cnt(x, '극품'))} | ${l.filter(x => cnt(x, '극품')).length} | ${Math.max(0, ...l.map(x => cnt(x, '극품')))} | ${avg(l, x => cnt(x, '상품'))} | ${Math.max(0, ...l.map(x => cnt(x, '상품')))} | ${avg(l, x => cnt(x, '내단'))} | ${avg(l, x => cnt(x, '중품'))} |`);
console.log(`${lives.length}생 ${((Date.now() - t0) / 1000).toFixed(0)}초${GREEDY ? ' (영약을 노림)' : ''}${GIFTED ? ' (재목)' : ''}`);
console.log('| 처지 | 생 | 최상급 평균 | 최상급 있는 생 | 최상급 최다 | 상급 평균 | 상급 최다 | 내단 평균 | 중급 평균 |\n|---|---|---|---|---|---|---|---|---|');
for (const s of [...new Set(lives.map(x => x.start))]) row('시작 ' + s, lives.filter(x => x.start === s));
for (const s of [...new Set(lives.map(x => x.who))]) row('오래 산 처지 ' + s, lives.filter(x => x.who === s));
row('모두', lives);
for (const [g, n] of [['극품', '최상급'], ['상품', '상급'], ['내단', '내단']]) { const c = {}; for (const l of lives) for (const h of l.hits) if (h.g === g) { const k = `${h.how} · ${h.src.replace(':Object.', ':')}`; (c[k] = c[k] || []).push(h.age); } console.log(`\n${n}이 나온 자리`); for (const [k, a] of Object.entries(c).sort((a, b) => b[1].length - a[1].length)) console.log(`  ${a.length}번 ${k} (나이 ${a.slice(0, 8).join(',')})`); }
console.log('\n| 나이 | 산 사람 | 평균 경지 | 일류 이상 | 절정 이상 | 초절정 이상 | 화경 이상 |\n|---|---|---|---|---|---|---|');
for (const a of [20, 25, 30, 35, 40, 50, 60]) { const l = lives.map(x => x.realm[a]).filter(x => x != null); const p = n => l.length ? Math.round(l.filter(x => x >= n).length / l.length * 100) + '%' : '-'; console.log(`| ${a} | ${l.length} | ${l.length ? (l.reduce((s, x) => s + x, 0) / l.length).toFixed(2) : '-'} | ${p(3)} | ${p(4)} | ${p(5)} | ${p(6)} |`); }
if (SHOW) for (const l of lives) console.log(l.start, l.seed, l.who, l.age, l.hits.filter(h => ['극품', '상품'].includes(h.g)).map(h => `${h.age}:${h.g}:${h.src}:${h.name || ''}`).join(' '));
if (opt('--json')) fs.writeFileSync(opt('--json'), JSON.stringify(lives));
