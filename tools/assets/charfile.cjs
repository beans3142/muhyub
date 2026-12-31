// art/chars의 전신 그림 파일 이름. 주연(V2_*, M25)은 PNG, 나머지는 webp다. 게임은 ui/core.js의 artExt가 같은 규칙으로 고른다(파이썬은 charfile.py)
const fs = require('node:fs'), path = require('node:path');
const DIR = path.join(__dirname, '..', '..', 'art', 'chars');
const charExt = id => /^(V2_|M25$)/.test(id) ? '.png' : '.webp';
const charPath = id => path.join(DIR, id + charExt(id));
const hasChar = id => fs.existsSync(charPath(id));
// 쓰는 그림의 id. 밑줄로 시작하는 것은 빼 둔 그림이다
const charIds = () => fs.readdirSync(DIR).filter(f => /\.(png|webp)$/.test(f) && !f.startsWith('_')).map(f => f.replace(/\.\w+$/, '')).sort();
module.exports = { charExt, charPath, hasChar, charIds };
