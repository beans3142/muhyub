// 대사 갈래 묶음(data/linebook*.js) 점검: 갈래마다 따옴표·중괄호가 없는지, 말단계 6가지로 바꿨을 때 문장 끝을 읽을 수 있는지,
// 원래 대사와 똑같은 갈래나 겹치는 갈래가 없는지 본다. 쓰는 법: node tools/checks/check_linebook.js [파일...]
const fs = require('node:fs');
const path = require('node:path');
global.window = global;
const root = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(root, 'v2', 'index.html'), 'utf8');
for (const m of html.matchAll(/<script src="((?:data|engine|v2\/data|v2\/engine|v2\/combat\/engine)\/[^"?]+)/g)) require(path.join(root, m[1]));
LIFE.init();
const SP = LIFE.SP;
const files = process.argv.slice(2).length ? process.argv.slice(2) : fs.readdirSync(path.join(root, 'data')).filter(f => /^linebook\d*\.js$/.test(f)).map(f => 'data/' + f);
const TONES = new Set(['any', 'warm', 'cold', 'proud', 'shy', 'tease', 'plain', 'kid']);
const REGS = ['hapsyo', 'haeyo', 'hao', 'hage', 'hae', 'haera'];
let keys = 0, vars = 0; const bad = [], unparsed = {};
for (const f of files) {
  LIFE.LINEBOOK = {};
  try { new Function('LIFE', fs.readFileSync(path.resolve(root, f), 'utf8'))(LIFE); } catch (e) { bad.push(`${f}: 읽기 실패 ${e.message}`); continue; }
  for (const [k, e] of Object.entries(LIFE.LINEBOOK)) {
    keys++;
    if (/"/.test(k)) bad.push(`${f}: 열쇠에 따옴표 ${k}`);
    const seen = new Set();
    for (const [t, arr] of Object.entries(e)) {
      if (!TONES.has(t)) bad.push(`${f}: 모르는 성정 ${t} (${k})`);
      if (!Array.isArray(arr)) { bad.push(`${f}: 배열 아님 ${t} (${k})`); continue; }
      for (const v of arr) {
        vars++;
        if (typeof v !== 'string' || !v.trim()) { bad.push(`${f}: 빈 갈래 (${k})`); continue; }
        if (/["“”{}<>]/.test(v)) bad.push(`${f}: 따옴표·괄호 ${v}`);
        if (v === k) bad.push(`${f}: 원래 대사와 같음 ${v}`);
        if (seen.has(v)) bad.push(`${f}: 겹침 ${v}`); seen.add(v);
        if ((k.match(/#/g) || []).length < (v.match(/#/g) || []).length) bad.push(`${f}: #가 원래보다 많음 ${v}`);
        for (const s of v.split(/(?<=[.?!…])\s+/)) {
          const w = s.trim().replace(/[.?!…~,]+$/, '').split(/\s+/).pop() || '';
          if (w && /[가-힣]$/.test(w) && !SP.parse(w, /\?/.test(s))) { const e2 = w.slice(-2); (unparsed[e2] = unparsed[e2] || []).push(v); }
        }
        for (const r of REGS) { const o = SP.fit(v, r, { you: '대협', addr: '' }); if (/undefined|NaN/.test(o)) bad.push(`${f}: 바꾸다 깨짐(${r}) ${v} → ${o}`); }
      }
    }
  }
}
const up = Object.entries(unparsed).sort((a, b) => b[1].length - a[1].length);
console.log(JSON.stringify({ files: files.length, keys, variants: vars, problems: bad.slice(0, 40), problemCount: bad.length,
  unparsedEnds: up.slice(0, 30).map(([e, l]) => `${e}:${l.length} 예) ${l[0]}`) }, null, 2));
if (bad.length) process.exit(1);
