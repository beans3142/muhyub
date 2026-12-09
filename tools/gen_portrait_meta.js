// 기존 생성 프롬프트의 명시 나이·성별만 옮긴다. 새 이미지를 만들지 않는다.
const fs = require('node:fs');
const path = require('node:path');
const dir = path.join(__dirname, '..', 'art');
const meta = {};
// 그림의 부류(cls)·형편(wb)·우두머리(lead)·원로(elder)·표정(mood). ui/core.js가 사람의 역할·소속·성정과 맞춰 고른다
const JOB_B = ['farm', 'farm', 'fish', 'fish', 'hunt', 'hunt', 'herb', 'herb', 'smith', 'smith', 'merchant', 'merchant', 'inn', 'inn', 'craft', 'craft',
  'artist', 'artist', 'troupe', 'troupe', 'geo', 'scholar', 'scholar', 'gov', 'gov', 'gov', 'med', 'med', 'shady', 'shady', 'escort', 'mart'];
const C_GROUP = ['tao', 'clan', 'mart', 'demon', 'black', 'shadow', 'gov', 'monk', 'foreign', 'escort']; // C22·C23 승려, C24 도가 수장
const MORE = { E07: 'civ', E08: 'civ', D01: 'mart', D02: 'mart', D03: 'mart', D04: 'mart', D05: 'mart', D06: 'mart', D07: 'mart', D12: 'shady', D13: 'story', D14: 'steward',
  E01: 'village', E02: 'porter', E03: 'village', E04: 'shady', E05: 'shady', E06: 'gov' };
// G: 버린 경국지색 초안을 NPC로 쓴 그림(art/roster_npcb.json). [부류, 형편, 우두머리, 원로]
const BEAUTY_NPC = { G01: ['geo'], G02: ['geo'], G03: ['civ', 2], G04: ['merchant'], G05: ['artist', null, true], G06: ['artist'], G07: ['demon', null, false, true],
  G08: ['black'], G09: ['black', null, true], G10: ['black', null, true], G11: ['merchant'], G12: ['farm'], G13: ['court'],
  // 경국지색으로 버린 기녀 그림(2026-12-08): G14·G15는 젊은 판과 _s3 중년 판이 같은 얼굴, G16은 젊은 판만
  G14: ['artist'], G15: ['artist'], G16: ['artist'],
  // 사용자가 고른 버린 경국지색 그림 11장(2026-12-09, _workspace/beauty_inventory/NPC_제안.md)
  G17: ['demon'], G18: ['demon', null, false, true], G19: ['tao', null, true, true], G20: ['civ', 0], G21: ['inn'], G22: ['merchant'],
  G23: ['artist'], G24: ['artist'], G25: ['artist'], G26: ['artist', null, true], G27: ['artist', null, false, true] };
// 따로 정한 그림: 거지 아이는 개방 무인이 아니라 가난한 평민 아이(ui/core.js에서 그냥 거지는 평민 부류)
// E07·E08(마을 노인·노파)은 수수한 평민 옷이다. 형편 표시가 없어 부잣집 부모·부호에게도 감점 없이 나왔다(2026-12-09)
const CLS_FIX = { C03_n1: { cls: 'civ', wb: 0 }, C03_n2: { cls: 'civ', wb: 0 }, E07: { cls: 'civ', wb: 1 }, E08: { cls: 'civ', wb: 1 },
  // 「늙은 국주」 그림인데 우두머리 표시가 없어 국주가 표사 그림(B31)으로 나왔다(2026-12-09)
  C29_n7: { cls: 'escort', lead: true },
  // 2026-12-09 전수 눈 검사: 그림의 사람 종류가 부류 표시와 다르다
  A12_3: { cls: 'artist' }, // 비파 든 성숙한 악기(樂妓). 부잣집 소녀로 적혀 세가 수업 장면에 나왔다
  A21: { cls: 'gov', wb: 2 }, // 사모(烏紗帽)에 학 무늬 관복: 관리
  B29_n2: { cls: 'scholar' }, // 깨끗한 연청 유생 옷, 왈패 기색이 없다
  C08: { cls: 'mart', officer: true }, // 갑옷에 안대를 한 장수. 세가 교두 같은 평범한 무인 자리에 나오지 않게 간부로만
  C18: { cls: 'shadow', lead: true, officer: true }, // 주판·장부를 든 정보 조직 우두머리
  C05_s2: { cls: 'clan' }, // 서른 살 세가 무인: 바탕 C05의 원로 표시를 물려받지 않는다
  K_sect_elf_2: { cls: 'sect' }, // 젊은 여자 무인: 장로 그림이 아니다
  E05_n2: { cls: 'shady' } };
// 그림에 보이는 나이가 프롬프트 나이와 크게 다른 그림(2026-12-08 얼굴판 전수 검사). 프롬프트 나이를 쓰면 마흔 무인에게 열여섯 얼굴이,
// 스물 관리에게 쉰 살 자리가 돌아간다. 그림에 보이는 나이로 고친다
const AGE_FIX = { B32_2: 18, B32_3: 22, C02f: 38, C20: 28, B26: 28, C28: 14, C18: 48, C21: 48,
  // 2026-12-09 전수 눈 검사(_workspace/npc_visual_audit/notes.tsv): 그림에 보이는 나이로 고친다. 마흔 넘게 적힌 젊은 얼굴, 예순으로 적힌 중년 얼굴이 많았다
  A12_3: 19, A09_3: 19, A07_3: 18, A19: 62, A22_n1: 26, A23_n1: 28, A24_n1: 30, A18_3: 38, A27_n1: 46, B02: 24, B02_n4: 50, B03_n1: 30, B07: 42, B07_s3: 24, B09_n4: 50, B11_n2: 42, B13_n6: 46, B13_n7: 48, B13_n9: 45, B22_n5: 44, B23: 28, B27: 44, B29_n1: 40, B32: 23, B32_n1: 26, C04_n5: 17, C04_n6: 16, C04f_n1: 28, C04f_n3: 25, C06_n1: 32, C08f: 30, C08f_n1: 36, C11: 34, C11m_n2: 45, C13_n8: 50, C13_n9: 50, C14: 28, C14_3: 25, C16f_n1: 30, C23_3: 25, C25f_n2: 28, C29f_n1: 30, C30: 36, D03_n1: 40, D03_n3: 45, D12_n2: 46, D13: 45, D14: 38, D14_n1: 17, E01: 46, E02_n2: 46, E03_n2: 28, E05_n2: 36, E05_n3: 30, E08: 58, G14_s3: 26, G15_s3: 26, G19: 28, G22: 30, G26: 30, K_sect_dgf_2: 28, K_sect_dgm_2: 28, G12: 30, G13: 33, K_sect_elf_2: 28, K_sect_g1f: 32, K_sect_g1f_2: 27 };
// 성장 그래프(line): 한 사람의 그림 묶음. 같은 line의 그림은 같은 사람을 나이·길(직책·부류)만 달리 그린 것이다.
// 이름 규칙: <뿌리>_s<나이 단계>[_<길>] — A08(14세 평민 소년) → A08_s2(21세 평민) / A08_s2_sect(21세 문파 제자) / A08_s2_black(21세 왈패) → A08_s3_… 처럼
// 한 소년이 어떤 삶을 사느냐에 따라 여러 갈래로 자란다. 각 그림의 age·cls가 그 마디의 나이와 길이다.
// 이름 규칙을 따르지 않지만 같은 사람으로 그린 그림은 GROW_LINK에 뿌리를 적는다.
// ui/core.js는 아는 사람이 나이 단계를 넘거나 길이 바뀌면 같은 line에서 지금 나이·직책에 맞는 마디를 고른다(2026-12-09 사용자 요청: 인물별 성장 그래프, 역변 방지)
const GROW_LINK = { B07_s3: 'B07' };
const lineOf = id => GROW_LINK[id] || id.replace(/_s\d(_[a-z]+)?$/, '');
function clsOf(id) {
  if (CLS_FIX[id]) return CLS_FIX[id];
  const base = id.replace(/(_s\d)?(_\d)?$/, '').replace(/_s\d$/, '');
  let m;
  if (/^[NM]\d/.test(id) || /^P_/.test(id)) return null;
  if (/^K_sect/.test(id)) return { cls: 'sect', lead: /_hd/.test(id), elder: /_(el|ts)/.test(id), officer: /_dg/.test(id) };
  // 간부 그림(_o<k>, 2026-12-09): 당주·호법·부채주·천호·표두·대주처럼 우두머리 아래 중간 직위. 바탕 그림의 부류를 따르고 우두머리·원로가 아니다
  if (/_o\d+$/.test(id)) { const c = clsOf(id.replace(/_o\d+$/, '')); return c && { cls: c.cls, officer: true }; }
  if ((m = id.match(/^F_([a-z]+)_(\d)/))) return { cls: m[1] === 'shaolin' ? 'monk' : m[1] === 'gaibang' ? 'beggar' : 'sect', lead: m[2] === '3', elder: m[2] === '2' };
  if ((m = base.match(/^A(\d\d)/))) return { cls: 'civ', wb: (+m[1] - 1) % 3 };
  if ((m = base.match(/^B(\d\d)/))) return { cls: JOB_B[+m[1] - 1] };
  if ((m = base.match(/^C(\d\d)/))) {
    const n = +m[1], g = Math.floor((n - 1) / 3);
    const cls = n === 3 ? 'beggar' : n === 24 ? 'tao' : n === 30 ? 'merchant' : C_GROUP[g];
    return { cls, lead: n % 3 === 0, elder: [2, 5, 11].includes(n) };
  }
  if (BEAUTY_NPC[base]) { const [cls, wb, lead, elder] = BEAUTY_NPC[base]; return { cls, wb, lead, elder }; }
  if (MORE[base.slice(0, 3)]) return { cls: MORE[base.slice(0, 3)], lead: base.startsWith('D07'), elder: base.startsWith('E05') };
  return null;
}
// 먼저 맞는 것을 쓴다: 'sly smile'은 sly, 'cruel smile'은 cold
const MOOD = [['sly', /sly|shrewd|cunning|smirk|mischievous|calculating/i], ['cold', /stern|cold|serious|grim|scowl|fierce|cruel|blank/i],
  ['proud', /arrogant|haughty|proud|confident|sneer/i], ['shy', /\bshy|nervous|timid|wary/i], ['warm', /cheerful|smil|grin|kind|gentle|friendly|laugh|bright/i], ['calm', /calm|serene|tired|bored/i]];
// 그만 쓰는 그림(2026-12-09 사용자: 「위 캐릭터 이미지 그만쓰자 어색함, 이런 캐릭터 더 있는지 점검」). 그림체가 혼자 우스꽝스러운 아이 그림:
// 이 빠진 채 히죽대거나 일그러진 얼굴. 파일은 art/chars/_<id>.png로 옮겨 두어 목록(gen_art_index)에서도 빠진다
const RETIRED = new Set(['E04_n2', 'A01_2', 'A02_3', 'A07_2', 'K_sect_km', 'K_sect_km_2']);
for (const file of fs.readdirSync(dir).filter(f => /^roster.*\.json$/.test(f)).sort()) {
  for (const row of JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'))) {
    if (RETIRED.has(row.id)) continue;
    const age = AGE_FIX[row.id] ?? row.age ?? Number((row.prompt.split('Character')[1] || '').match(/\b(\d{1,3})(?:\s+years old)?(?=\s*:|\s+but)/)?.[1]);
    if (!Number.isFinite(age) || age <= 0 || !['male','female'].includes(row.sex)) continue;
    const c = clsOf(row.id), kid = age < 16 && c ? { ...c, lead: false, elder: false } : c, desc = ((row.prompt || '').split('Character')[1] || '').split(/IMPORTANT|Outfit:/)[0], mood = (MOOD.find(([, re]) => re.test(desc)) || [])[0];
    meta[row.id] = { age, sex: row.sex === 'female' ? 'f' : 'm', ...(/^[NM]\d|^P_/.test(row.id) ? {} : { line: lineOf(row.id) }), ...(row.pal ? { pal: row.pal } : {}), ...(kid ? Object.fromEntries(Object.entries(kid).filter(([, v]) => v !== false && v != null)) : {}), ...(c && mood ? { mood } : {}) };
  }
}
fs.writeFileSync(path.join(dir, 'portrait_meta.js'), '// tools/gen_portrait_meta.js로 생성. 원본: art/roster*.json의 명시 나이·성별.\nwindow.PORTRAIT_META = ' + JSON.stringify(meta, null, 1) + ';\n');
// 성장 줄기 요약: 두 단계 이상 그림이 있는 줄기 수
{ const L = {}; for (const [k, v] of Object.entries(meta)) if (v.line) (L[v.line] = L[v.line] || new Set()).add(v.age < 10 ? 0 : v.age < 16 ? 1 : v.age < 35 ? 2 : v.age < 55 ? 3 : 4);
  console.log(`${Object.keys(L).length} growth lines, ${Object.values(L).filter(x => x.size > 1).length} with more than one age stage`); }
console.log(`${Object.keys(meta).length} portrait metadata entries`);
