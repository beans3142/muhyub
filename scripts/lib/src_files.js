// src 아래 파일을 이름으로 찾는다. 자료가 주제별 폴더로 나뉘어 있어 한 폴더만 읽어서는 다 나오지 않는다.
const fs = require('node:fs'), path = require('node:path'), root = path.join(__dirname, '..', '..');
const walk = d => fs.readdirSync(path.join(root, d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(d + '/' + e.name) : [d + '/' + e.name]);
// find('src/data', /^act_/) → 저장소 기준 경로. 파일 이름(폴더 뺀 것)으로 거른다
const find = (dir, re) => walk(dir).filter(f => /\.js$/.test(f) && re.test(path.basename(f))).sort();
// 이름 하나로 자료 파일을 찾는다: data('arts') → src/data/cultivation/arts.js
const data = name => { const hit = find('src/data', new RegExp(`^${name}\\.js$`)); if (hit.length !== 1) throw new Error(`${name}.js를 하나로 정할 수 없다: ${hit}`); return hit[0]; };
module.exports = { root, find, data };
