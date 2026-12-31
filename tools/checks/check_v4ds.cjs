// v4의 화면 값이 디자인 시스템(v4/ds.css)에서만 오는가. 설명은 docs/design/systems/v4-design-system.md
//  1. v4.css의 글자 크기는 --f1~--f6만  2. 둥근 모서리는 0이거나 원(50%)이거나 알약(배치용)  3. 불투명한 색은 ds.css의 이름으로. 그림 구실을 하는 색은 아래 표에 까닭과 함께
//  4. ds.css에 적은 이름은 어디선가 쓰인다  5. 쓰는 이름은 ds.css에 있다
'use strict';
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '../..'), rd = f => fs.readFileSync(path.join(R, f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const ds = rd('v4/ds.css'), css = rd('v4/v4.css'), bad = [];
const DRAW = [[/#v4sky|#v4veil|#life:not\(\.hide\)/, '하늘빛과 땅빛'], [/v4h-plan/, '내 집 배치도의 그림'], [/#v4gauge|#v4breath|\.run|linear-gradient|radial-gradient/, '기력 막대와 빛의 번짐']];
for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) { const s = m[1].trim(), b = m[2];
  for (const x of b.matchAll(/font(?:-size)?:[^;]*?\b([\d.]+)px/g)) bad.push(`글자 크기 ${x[1]}px: ${s.slice(0, 70)}`);
  for (const x of b.matchAll(/border-radius:([^;]+)/g)) if (!/^(0|50%|999px|44px 0 0 44px)( ?!important)?$/.test(x[1].trim())) bad.push(`둥근 모서리 ${x[1]}: ${s.slice(0, 70)}`);
  for (const x of b.matchAll(/#([0-9a-fA-F]{3,8})\b/g)) if ((x[1].length === 6 || x[1].length === 3) && !/^(0{3,6}|f{3,6})$/i.test(x[1]) && !DRAW.some(d => d[0].test(s) || d[0].test(b))) bad.push(`이름 없는 색 #${x[1]}: ${s.slice(0, 70)}`); }
const def = new Set([...ds.matchAll(/(--[a-z][a-z0-9]*):/g)].map(m => m[1])), used = new Set([...(ds + css + rd('v4/ds.html')).matchAll(/var\((--[a-z][a-z0-9]*)/g)].map(m => m[1]));
const OUT = new Set(['--hs', '--z', '--up', '--drop', '--front', '--paper', '--ink', '--ink2', '--line', '--soft', '--cap', '--hx', '--w', '--p', '--red', '--k', '--n', '--c']); // 장면마다 셈하는 값과 v2 인물첩의 종이
for (const v of used) if (!def.has(v) && !OUT.has(v)) bad.push(`ds.css에 없는 이름 ${v}`);
for (const v of def) if (!used.has(v) && !/^--(s\d|f\d|sh|sc)$/.test(v)) bad.push(`쓰이지 않는 이름 ${v}`);
if (bad.length) { console.log(bad.slice(0, 60).join('\n')); console.log(`디자인 시스템을 벗어난 값 ${bad.length}`); process.exit(1); }
console.log(`v4 디자인 시스템: 이름 ${def.size}개, 벗어난 값 0`);
