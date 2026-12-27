// 장면 대본 조각의 대사 줄 수(C15, 2026-12-08). 지침: 본문 4줄 이상·결과 2줄 이상(docs/archive/history/인연-대사-문파-작업정리.md 2-8).
// 실행: node tools/checks/check_scene_lines.js [목록 개수=0]
global.window = global;
const path = require('path'), fs = require('fs');
const R = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(R, 'v2', 'index.html'), 'utf8');
for (const m of html.matchAll(/<script src="((?:data|engine|v2\/data|v2\/engine|v2\/combat\/engine)\/[^"?]+)/g)) require(path.join(R, m[1]));
const S = global.LIFE.SCENES || {};
const q = t => (String(t).match(/"[^"]{2,}"/g) || []).length;
const arr = v => (v == null ? [] : Array.isArray(v) ? v : [v]);
let ev = 0, body = 0, bodyThin = 0, res = 0, resThin = 0;
const thin = [];
for (const [id, x] of Object.entries(S)) {
  ev++;
  for (const s of arr(x.s)) { body++; if (q(s) < 4) { bodyThin++; thin.push(['본문', id, q(s), String(s).slice(0, 60)]); } }
  for (const [i, r] of Object.entries(x.ch || {})) for (const k of ['ok', 'bad', 'crit', 'fum']) for (const t of arr(r[k])) { res++; if (q(t) < 2) { resThin++; thin.push([`결과 ${i}.${k}`, id, q(t), String(t).slice(0, 60)]); } }
}
console.log(`사건 ${ev}개, 본문 갈래 ${body}개 가운데 대사 4줄 미만 ${bodyThin}개(${(bodyThin / body * 100).toFixed(1)}%), 결과 갈래 ${res}개 가운데 대사 2줄 미만 ${resThin}개(${(resThin / res * 100).toFixed(1)}%)`);
const n = +(process.argv[2] || 0); for (const t of thin.slice(0, n)) console.log(t.join(' | '));
