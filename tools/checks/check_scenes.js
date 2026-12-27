// 장면 대본(data/scenebook*.js) 점검: 사건 id가 있는지, 본문·결과에 대사가 오가는지, 따옴표 짝, 자리표({who}·{at}) 보존,
// 대사마다 누가 한 말인지 앞 문장에서 가려지는지 본다. 쓰는 법: node tools/checks/check_scenes.js [파일...]
const fs = require('node:fs');
const path = require('node:path');
global.window = global;
const root = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(root, 'v2', 'index.html'), 'utf8');
for (const m of html.matchAll(/<script src="((?:data|engine|v2\/data|v2\/engine|v2\/combat\/engine)\/[^"?]+)/g)) require(path.join(root, m[1]));
LIFE.init();
const SP = LIFE.SP, TPL = new Map(LIFE.TPL.map(t => [t.id, t]));
const files = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(path.join(root, 'data')).filter(f => /^scenebook\d*\.js$/.test(f)).map(f => 'data/' + f);
const P = LIFE.create({ seed: 1, noWorld: true }); P.age = 25;
let n = 0, bodies = 0, outs = 0, quotes = 0, unknownWho = 0; const bad = [], warn = [];
const fillT = (s, t) => s.replace(/\{([^{}|]+(?:\|[^{}|]+)+)\}/g, (_, x) => x.split('|')[0]).replace(/\{who\}/g, '갑동').replace(/\{at\}/g, '객잔');
function lint(id, where, s, t, needQ) {
  if (typeof s !== 'string' || !s.trim()) { bad.push(`${id} ${where}: 빈 글`); return; }
  const q = (s.match(/"/g) || []).length;
  if (q % 2) bad.push(`${id} ${where}: 따옴표 짝이 안 맞음`);
  if (/[“”]/.test(s) && /"/.test(s)) warn.push(`${id} ${where}: 곧은·굽은 따옴표 섞임`);
  if (q / 2 < needQ) bad.push(`${id} ${where}: 대사가 ${needQ}마디보다 적음(${q / 2})`);
  const ph = s.match(/\{[^}]*\}/g) || []; for (const p of ph) if (!/^\{(who|at|age|room|sect|force)\}$/.test(p) /* {age}는 engine/life.js fill이 「열 살」처럼 말로 바꾼다 */ && !/^\{[^{}|]+(\|[^{}|]+)+\}$/.test(p)) bad.push(`${id} ${where}: 모르는 자리표 ${p}`);
  if (/<|>/.test(s)) bad.push(`${id} ${where}: 꺾쇠`);
  if (s.length > 900) warn.push(`${id} ${where}: 너무 김(${s.length}자)`);
  const f = fillT(s, t), npc = { name: '갑동', role: (t.who && t.who.r) || '', rels: [] }, re = /"([^"]+)"/g; let m, last = 0;
  while ((m = re.exec(f))) { quotes++; const w = SP.whoAround(P, npc, f.slice(last, m.index), f.slice(m.index + m[0].length)); last = m.index + m[0].length; if (!w) unknownWho++; for (const r of ['hapsyo', 'hae']) { const o = SP.fit(m[1], r, { you: '대협' }); if (/undefined|NaN/.test(o)) bad.push(`${id} ${where}: 말씨 바꾸다 깨짐 ${m[1]}`); } }
}
for (const f of files) {
  LIFE.SCENES = {};
  try { new Function('LIFE', fs.readFileSync(path.resolve(root, f), 'utf8'))(LIFE); } catch (e) { bad.push(`${f}: 읽기 실패 ${e.message}`); continue; }
  for (const [id, sc] of Object.entries(LIFE.SCENES)) {
    n++;
    const t = TPL.get(id); if (!t) { bad.push(`${id}: 없는 사건`); continue; }
    if (t.variants && t.variants.length) warn.push(`${id}: 속사정 갈래가 있는 사건은 대본을 쓰지 않는다`);
    const hadWho = /\{who\}/.test(t.s);
    for (const [i, s] of [].concat(sc.s || []).entries()) { bodies++; lint(id, `본문${i}`, s, t, 2); if (hadWho && !/\{who\}/.test(s)) bad.push(`${id} 본문${i}: {who}가 빠짐`); }
    for (const [ci, x] of Object.entries(sc.ch || {})) {
      const c = t.ch[+ci]; if (!c) { bad.push(`${id}: 없는 선택지 ${ci}`); continue; }
      for (const [k, v] of Object.entries(x)) {
        if (!['ok', 'bad', 'crit', 'fum'].includes(k)) { bad.push(`${id} ${ci}: 모르는 결과 ${k}`); continue; }
        for (const s of [].concat(v)) { outs++; lint(id, `${ci}.${k}`, s, t, 1); }
      }
    }
  }
}
const out = { files: files.length, scenes: n, bodies, outcomes: outs, quotes, whoUnknownPct: +(unknownWho / Math.max(1, quotes) * 100).toFixed(1), problemCount: bad.length, problems: bad.slice(0, 40), warnings: warn.slice(0, 20) };
console.log(JSON.stringify(out, null, 2));
if (bad.length) process.exit(1);
