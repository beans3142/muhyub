// assets/INDEX.md를 만든다: 초상 id마다 누구인지(한국어 설명·나이·성별), 그림 파일이 있는지.
// 원본은 assets/roster*.json이다. 그림을 넣거나 로스터를 고친 뒤 `node scripts/assets/gen_art_index.js`를 다시 돌린다.
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..', '..');
const GROUPS = [
  ['roster.json', '기본: 나이·형편(A), 생업(B), 세력 계열(C)'],
  ['roster_extra.json', '계열 그림의 반대 성별, 풍수가 여'],
  ['roster_more.json', '무림 클리셰·직업(D)'],
  ['roster_variants.json', '같은 자리의 다른 얼굴(_2, _3)'],
  ['roster_named.json', '네임드 인물(N 실존·전설, M 창작)'],
  ['roster_fac.json', '세력 초상(F_세력_단성별, 단 0 삼대제자·1 일대이대·2 장로·3 수장)'],
  ['roster_fac2.json', '세력 초상 2차(오대세가·마교 계열·혈교·동창)'],
  ['roster_genre.json', '장르 묶음(출신 아이·특성 어른·사건 배경)'],
  ['roster_player.json', '주인공 전용(P_성별풍모_나이단계_옷, scripts/assets/build_player_art.py)'],
  ['roster_v2cast.json', 'ver 2 주연 성장판(V2_이름, _s0 어린 시절·_s1 후기지수·바탕 전성기·_s3 중년·_s4 노년)'],
  ['roster_npc2.json', '2차: 문파 공통 키색 초상(K_sect, 팔레트로 문파색) · 생업 다른 나이(_s)'],
];
const has = id => fs.existsSync(path.join(root, 'assets', 'chars', id + '.png'));
const ageOf = r => r.age ?? (Number(((r.prompt || '').split('Character (')[1] || '').match(/(\d{1,3})(?: years old)?(?=\s*[:,]|\s+but)/)?.[1]) || '');
const sexOf = r => ({ male: '남', female: '여', m: '남', f: '여' })[r.sex] || (/\(a (?:woman|girl)\)/.test(r.prompt || '') ? '여' : /\(a (?:man|boy)\)/.test(r.prompt || '') ? '남' : '');
const lookOf = r => { const p = r.prompt || ''; const m = p.match(/Character \([^)]*\): ([^:]*)/) || p.match(/Character \([^)]*\)[^:]*: ([^,.]*)/) || p.match(/(?:Background|Scene)[^:]*: ([^,.]*)/i); return m ? m[1].trim() : ''; };
const out = ['# 초상 그림 목록', '', '`node scripts/assets/gen_art_index.js`가 `assets/roster*.json`에서 만든다. 손으로 고치지 않는다.', '',
  '그림 파일은 `assets/chars/<id>.png`(전신), `assets/thumbs/<id>.webp`(얼굴)다. 게임 코드는 id로 그림을 찾으므로 파일 이름은 id만 쓴다.', ''];
let total = 0, made = 0;
for (const [file, title] of GROUPS) {
  const p = path.join(root, 'assets', file);
  if (!fs.existsSync(p)) continue;
  const rows = JSON.parse(fs.readFileSync(p, 'utf8'));
  const n = rows.filter(r => has(r.id)).length; total += rows.length; made += n;
  out.push(`## ${title} (${n}/${rows.length})`, '', `원본 \`assets/${file}\``, '', '| id | 설명 | 나이 | 성별 | 그림 |', '|---|---|---|---|---|');
  for (const r of rows) out.push(`| ${r.id} | ${(r.ko || r.trait || r.kind || '').replace(/\|/g, '/')} · ${lookOf(r).replace(/\|/g, '/')} | ${ageOf(r)} | ${sexOf(r)} | ${has(r.id) ? '있음' : '없음'} |`);
  out.push('');
}
out.splice(6, 0, `전체 ${total}장 중 ${made}장 있음.`, '');
fs.writeFileSync(path.join(root, 'assets', 'INDEX.md'), out.join('\n'));
// 게임이 쓰는 그림 목록(assets/fac_art.js)도 실제 파일로 다시 쓴다. 없는 그림을 고르지 않게 한다
const ids = fs.readdirSync(path.join(root, 'assets', 'chars')).filter(f => /\.png$/.test(f) && !f.startsWith('_')).map(f => f.slice(0, -4)).sort();
// 물건 그림(assets/items/<id>.webp, scripts/assets/item_sheet.py)도 같은 파일에 적는다
const itemDir = path.join(root, 'assets', 'items');
const items = fs.existsSync(itemDir) ? fs.readdirSync(itemDir).filter(f => /\.webp$/.test(f)).map(f => f.slice(0, -5)).sort() : [];
// 장면 배경(assets/bg/<장소>[_night|_war].webp, scripts/assets/bg_clean.py)도 적는다
const bgDir = path.join(root, 'assets', 'bg');
const BG_SKIP = /^market2[_.]/; // 유럽풍 벽돌집이 보여 쓰지 않는다. 물가 장터는 market3
const bgs = fs.existsSync(bgDir) ? fs.readdirSync(bgDir).filter(f => /\.webp$/.test(f) && !BG_SKIP.test(f)).map(f => f.slice(0, -5)).sort() : [];
fs.writeFileSync(path.join(root, 'assets', 'fac_art.js'), '// 실제 파일을 기준으로 한 초상·물건·배경 그림 목록. scripts/assets/gen_art_index.js가 만든다.\nwindow.FAC_ART = new Set(' + JSON.stringify(ids) + ');\nwindow.ITEM_FILES = new Set(' + JSON.stringify(items) + ');\nwindow.BG_FILES = new Set(' + JSON.stringify(bgs) + ');\n');
console.log(`assets/INDEX.md: ${made}/${total}`);
