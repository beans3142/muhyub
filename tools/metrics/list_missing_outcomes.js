// 결과 이야기(선택의 r: G.OUTCOMES 덧입힘이나 사건 정의에 바로 붙인 것)가 하나도 없는 사건 틀을 뽑는다. 결과 이야기를 이어 쓸 때 쓰는 목록.
// node tools/metrics/list_missing_outcomes.js [출력파일]   (기본: 표준 출력)
// 형식: "## id [이름] src= who= at=" / 상황 문장 / "  i) 선택 | 판정 스탯 DC | ok= | bad= | crit= | fum="
const fs = require('node:fs');
const path = require('node:path');
global.window = global;
const root = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(root, 'tools', 'lib', 'base_scripts.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) /* 화면 스크립트(ui/)는 document가 있어야 돈다 */ require(path.join(root, m[1]));
LIFE.init();
const S = v => [].concat(v || []).join(',');
const out = [];
let n = 0;
for (const t of LIFE.TPL) {
  if (!t || !t.id || (t.ch || []).some(c => c.r)) continue;
  n++;
  out.push(`## ${t.id} [${t.n || ''}] src=${t.src || '-'} who=${t.who ? t.who.r || t.who : '-'} at=${t.at || '-'}`);
  out.push(String(t.s || ''));
  (t.ch || []).forEach((c, i) => {
    const need = c.c ? `${c.c}${c.dc ? ' ' + c.dc : ''}` : '없음';
    let line = `  ${i}) ${c.t} | ${need} | ok=${S(c.ok)} | bad=${S(c.bad)}`;
    if (S(c.crit)) line += ` | crit=${S(c.crit)}`;
    if (S(c.fum)) line += ` | fum=${S(c.fum)}`;
    out.push(line);
  });
}
const text = out.join('\n') + '\n';
if (process.argv[2]) { fs.writeFileSync(process.argv[2], text); console.log(`${n} events without outcomes -> ${process.argv[2]}`); }
else process.stdout.write(text + `# ${n} events without outcomes\n`);
