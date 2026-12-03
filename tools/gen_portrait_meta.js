// 기존 생성 프롬프트의 명시 나이·성별만 옮긴다. 새 이미지를 만들지 않는다.
const fs = require('node:fs');
const path = require('node:path');
const dir = path.join(__dirname, '..', 'art');
const meta = {};
for (const file of fs.readdirSync(dir).filter(f => /^roster.*\.json$/.test(f)).sort()) {
  for (const row of JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'))) {
    const age = row.age ?? Number((row.prompt.split('Character')[1] || '').match(/\b(\d{1,3})(?:\s+years old)?(?=\s*:|\s+but)/)?.[1]);
    if (!Number.isFinite(age) || age <= 0 || !['male','female'].includes(row.sex)) continue;
    meta[row.id] = { age, sex: row.sex === 'female' ? 'f' : 'm', ...(row.pal ? { pal: row.pal } : {}) };
  }
}
fs.writeFileSync(path.join(dir, 'portrait_meta.js'), '// tools/gen_portrait_meta.js로 생성. 원본: art/roster*.json의 명시 나이·성별.\nwindow.PORTRAIT_META = ' + JSON.stringify(meta, null, 1) + ';\n');
console.log(`${Object.keys(meta).length} portrait metadata entries`);
