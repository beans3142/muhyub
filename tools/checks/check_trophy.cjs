// 업적 장부: 엔진이 줄 수 있는 업적마다 한 줄 설명이 있고(ui/trophy.js), 적어 둔 것 가운데 엔진에 없는 이름이 없다. 설명에 아라비아 숫자가 없다.
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '../..'); global.window = global;
for (const m of fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) require(path.join(root, m[1]));
require(path.join(root, 'ui/trophy.js')); const bad = [], all = new Set(LIFE.ACHS);
for (const n of all) { const t = TROPHY.say(n); if (!t) bad.push(`「${n}」: 무엇인지 한 줄이 없다`); else if (/[0-9]/.test(t)) bad.push(`「${n}」: 숫자가 있다`); }
for (const n of TROPHY.names()) if (!all.has(n)) bad.push(`「${n}」: 엔진에 없는 업적이다`);
console.log(`업적 ${all.size} 틀림 ${bad.length}`); bad.slice(0, 40).forEach(b => console.log(b)); process.exit(bad.length ? 1 : 0);
