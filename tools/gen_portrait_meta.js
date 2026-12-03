// 기존 생성 프롬프트의 명시 나이·성별만 옮긴다. 새 이미지를 만들지 않는다.
const fs = require('node:fs');
const path = require('node:path');
const dir = path.join(__dirname, '..', 'art');
const meta = {};
// 그림의 부류(cls)·형편(wb)·우두머리(lead)·원로(elder)·표정(mood). ui/core.js가 사람의 역할·소속·성정과 맞춰 고른다
const JOB_B = ['farm', 'farm', 'fish', 'fish', 'hunt', 'hunt', 'herb', 'herb', 'smith', 'smith', 'merchant', 'merchant', 'inn', 'inn', 'craft', 'craft',
  'artist', 'artist', 'troupe', 'troupe', 'geo', 'scholar', 'scholar', 'gov', 'gov', 'gov', 'med', 'med', 'shady', 'shady', 'escort', 'mart'];
const C_GROUP = ['tao', 'clan', 'mart', 'demon', 'black', 'shadow', 'gov', 'monk', 'foreign', 'escort']; // C22·C23 승려, C24 도가 수장
const MORE = { D01: 'mart', D02: 'mart', D03: 'mart', D04: 'mart', D05: 'mart', D06: 'mart', D07: 'mart', D12: 'shady', D13: 'story', D14: 'steward',
  E01: 'village', E02: 'porter', E03: 'village', E04: 'civ', E05: 'shady', E06: 'gov' };
function clsOf(id) {
  const base = id.replace(/(_s\d)?(_\d)?$/, '').replace(/_s\d$/, '');
  let m;
  if (/^[NM]\d/.test(id) || /^P_/.test(id)) return null;
  if (/^K_sect/.test(id)) return { cls: 'sect', lead: /_hd/.test(id), elder: /_(el|ts)/.test(id) };
  if ((m = id.match(/^F_([a-z]+)_(\d)/))) return { cls: m[1] === 'shaolin' ? 'monk' : m[1] === 'gaibang' ? 'beggar' : 'sect', lead: m[2] === '3', elder: m[2] === '2' };
  if ((m = base.match(/^A(\d\d)/))) return { cls: 'civ', wb: (+m[1] - 1) % 3 };
  if ((m = base.match(/^B(\d\d)/))) return { cls: JOB_B[+m[1] - 1] };
  if ((m = base.match(/^C(\d\d)/))) {
    const n = +m[1], g = Math.floor((n - 1) / 3);
    const cls = n === 3 ? 'beggar' : n === 24 ? 'tao' : n === 30 ? 'merchant' : C_GROUP[g];
    return { cls, lead: n % 3 === 0, elder: [2, 5].includes(n) };
  }
  if (MORE[base.slice(0, 3)]) return { cls: MORE[base.slice(0, 3)], lead: base.startsWith('D07'), elder: base.startsWith('E05') };
  return null;
}
const MOOD = [['warm', /cheerful|smil|grin|kind|gentle|friendly|laugh|bright/i], ['cold', /stern|cold|serious|grim|scowl|fierce|cruel|blank/i],
  ['proud', /arrogant|haughty|proud|confident|sneer/i], ['sly', /sly|shrewd|cunning|smirk|mischievous|calculating/i], ['shy', /shy|nervous|timid|wary/i], ['calm', /calm|serene|tired|bored/i]];
for (const file of fs.readdirSync(dir).filter(f => /^roster.*\.json$/.test(f)).sort()) {
  for (const row of JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'))) {
    const age = row.age ?? Number((row.prompt.split('Character')[1] || '').match(/\b(\d{1,3})(?:\s+years old)?(?=\s*:|\s+but)/)?.[1]);
    if (!Number.isFinite(age) || age <= 0 || !['male','female'].includes(row.sex)) continue;
    const c = clsOf(row.id), desc = ((row.prompt || '').split('Character')[1] || '').split(/IMPORTANT|Outfit:/)[0], mood = (MOOD.find(([, re]) => re.test(desc)) || [])[0];
    meta[row.id] = { age, sex: row.sex === 'female' ? 'f' : 'm', ...(row.pal ? { pal: row.pal } : {}), ...(c ? Object.fromEntries(Object.entries(c).filter(([, v]) => v !== false && v != null)) : {}), ...(c && mood ? { mood } : {}) };
  }
}
fs.writeFileSync(path.join(dir, 'portrait_meta.js'), '// tools/gen_portrait_meta.js로 생성. 원본: art/roster*.json의 명시 나이·성별.\nwindow.PORTRAIT_META = ' + JSON.stringify(meta, null, 1) + ';\n');
console.log(`${Object.keys(meta).length} portrait metadata entries`);
