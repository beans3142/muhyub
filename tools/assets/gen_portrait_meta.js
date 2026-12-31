// 기존 생성 프롬프트의 명시 나이·성별만 옮긴다. 새 이미지를 만들지 않는다.
const fs = require('node:fs');
const path = require('node:path');
const dir = path.join(__dirname, '..', '..', 'art');
const meta = {};
// 그림의 부류(cls)·형편(wb)·우두머리(lead)·원로(elder)·표정(mood). ui/core.js가 사람의 역할·소속·성정과 맞춰 고른다
const JOB_B = ['farm', 'farm', 'fish', 'fish', 'hunt', 'hunt', 'herb', 'herb', 'smith', 'smith', 'merchant', 'merchant', 'inn', 'inn', 'craft', 'craft',
  'artist', 'artist', 'troupe', 'troupe', 'geo', 'scholar', 'scholar', 'gov', 'gov', 'gov', 'med', 'med', 'shady', 'shady', 'escort', 'mart'];
const C_GROUP = ['tao', 'clan', 'mart', 'demon', 'black', 'shadow', 'gov', 'monk', 'foreign', 'escort']; // C22·C23 승려, C24 도가 수장
const MORE = { E07: 'civ', E08: 'civ', D01: 'mart', D02: 'mart', D03: 'mart', D04: 'mart', D05: 'mart', D06: 'mart', D07: 'mart', D12: 'shady', D13: 'story', D14: 'steward',
  E01: 'village', E02: 'porter', E03: 'village', E04: 'shady', E05: 'shady', E06: 'gov' };
// G: 버린 경국지색 초안을 NPC로 쓴 그림(art/roster_npcb.json). [부류, 형편, 우두머리, 원로]
const BEAUTY_NPC = { G01: ['geo'], G02: ['geo'], G03: ['civ', 2], G04: ['merchant'], G05: ['artist', null, true], G06: ['artist'], G07: ['demon', null, false, true],
  G08: ['shady', null, false, false], G09: ['black', null, true], G10: ['black', null, true], G11: ['merchant'], G12: ['farm'], G13: ['court'],
  // 경국지색으로 버린 기녀 그림(2026-12-08): G14·G15는 젊은 판과 _s3 중년 판이 같은 얼굴, G16은 젊은 판만
  G14: ['artist'], G15: ['artist'], G16: ['artist'],
  // 사용자가 고른 버린 경국지색 그림 11장(2026-12-09, _workspace/beauty_inventory/NPC_제안.md)
  G17: ['demon'], G18: ['demon', null, false, true], G19: ['tao'], G20: ['civ', 0], G21: ['inn'], G22: ['merchant'],
  G23: ['artist'], G24: ['artist'], G25: ['artist'], G26: ['artist', null, true], G27: ['artist'] };
// 따로 정한 그림: 거지 아이는 개방 무인이 아니라 가난한 평민 아이(ui/core.js에서 그냥 거지는 평민 부류)
// E07·E08(마을 노인·노파)은 수수한 평민 옷이다. 형편 표시가 없어 부잣집 부모·부호에게도 감점 없이 나왔다(2026-12-09)
const CLS_FIX = { C03_n1: { cls: 'civ', wb: 0 }, C03_n2: { cls: 'civ', wb: 0 }, E07: { cls: 'civ', wb: 1 }, E08: { cls: 'civ', wb: 1 },
  // 「늙은 국주」 그림인데 우두머리 표시가 없어 국주가 표사 그림(B31)으로 나왔다(2026-12-09)
  C01_n2: { cls: 'geo' }, // 노란 옷에 부적과 방울을 든 퇴마 술사. 문파 도사로 적혀 산중 도인과 화산 도사가 이 그림을 받았다(2026-12-28 사용자)
  B29_n2: { cls: 'shady' }, // 투전패를 든 노름꾼. 선비로 적혀 서생과 서리가 이 그림을 받았다(2026-12-28)
  A08_2: { cls: 'inn' }, A08_2_s2: { cls: 'inn' }, // 앞치마에 만두 찜기를 든 점소이. 평민 아이로 적혀 소년 점소이가 왈패 아이 그림을 받았다(2026-12-28)
  C29_n7: { cls: 'escort', lead: true },
  C29_n3: { cls: 'gov', officer: true }, // 철퇴를 멘 늙은 장교. 황군 쪽으로(2026-12-31 사용자)
  // 2026-12-09 전수 눈 검사: 그림의 사람 종류가 부류 표시와 다르다
  A12_3: { cls: 'artist' }, // 비파 든 성숙한 악기(樂妓). 부잣집 소녀로 적혀 세가 수업 장면에 나왔다
  A21: { cls: 'gov' }, // 사모(烏紗帽)에 학 무늬 관복: 관리
  C08: { cls: 'mart', officer: true }, // 갑옷에 안대를 한 장수. 세가 교두 같은 평범한 무인 자리에 나오지 않게 간부로만
  C18: { cls: 'merchant' }, C18f: { cls: 'merchant' }, // 주판·장부를 든 장사꾼 차림. 살수 우두머리로 적혀 한 번도 안 나왔다(2026-12-24)
  // 지현·탐관 그림인데 우두머리 표시 때문에 지현에게 안 나오고 포두 옷이 나왔다. 흰 도포의 늙은 도인도 도관 도사에게 돌린다(2026-12-24)
  C21: { cls: 'gov', officer: true }, C21f: { cls: 'gov', officer: true }, C21_s2: { cls: 'gov', officer: true }, C02: { cls: 'tao' }, E05_n3: { cls: 'inn' }, C24: { cls: 'tao', elder: true }, C24m: { cls: 'tao', elder: true },
  C05_s2: { cls: 'clan' }, // 서른 살 세가 무인: 바탕 C05의 원로 표시를 물려받지 않는다
  // 받아 두고 안 쓰던 그림 열여덟 장을 넣었다(2026-12-24). 바탕 번호와 하는 일이 다른 것만 적는다
  B12_n3: { cls: 'merchant', wb: 2, lead: true }, A11_n1: { cls: 'civ', wb: 0 }, C20_n1: { cls: 'gov', officer: true }, C08_n1: { cls: 'mart' },
  E05_n2: { cls: 'shady' } };
// 그림에 보이는 나이가 프롬프트 나이와 크게 다른 그림(2026-12-08 얼굴판 전수 검사). 프롬프트 나이를 쓰면 마흔 무인에게 열여섯 얼굴이,
// 스물 관리에게 쉰 살 자리가 돌아간다. 그림에 보이는 나이로 고친다
// 2026-12-26 역할 판 전수 검사: 얼굴은 예순 안팎인데 마흔다섯으로 적혀 마흔 줄 자리에 섰다. G11은 반대로 서른 줄 얼굴이 쉰이었다. 뒤에 적은 값이 앞선다
const AGE_LATE = { D03_n3: 60, M28: 58, C14m_o2: 62, D07: 54, A27_n1: 54, G11: 36 };
const AGE_FIX = { B32_2: 18, B32_3: 22, C02f: 38, C20: 28, B26: 28, C28: 14, C18: 48, C21: 48,
  // 2026-12-09 전수 눈 검사(_workspace/npc_visual_audit/notes.tsv): 그림에 보이는 나이로 고친다. 마흔 넘게 적힌 젊은 얼굴, 예순으로 적힌 중년 얼굴이 많았다
  A12_3: 19, A09_3: 19, A07_3: 18, A19: 62, A22_n1: 26, A23_n1: 28, A24_n1: 30, A18_3: 38, A27_n1: 46, B02: 24, B02_n4: 50, B03_n1: 30, B07: 42, B07_s3: 24, B09_n4: 50, B11_n2: 42, B13_n6: 46, B13_n7: 48, B13_n9: 45, B22_n5: 44, B23: 28, B27: 44, B29_n1: 40, B32: 23, B32_n1: 26, C04_n5: 17, C04_n6: 16, C04f_n1: 28, C04f_n3: 25, C06_n1: 32, C08f: 30, C08f_n1: 36, C11: 34, C11m_n2: 45, C13_n8: 50, C13_n9: 50, C14: 28, C14_3: 25, C16f_n1: 30, C23_3: 25, C25f_n2: 28, C29f_n1: 30, C30: 36, D03_n1: 40, D03_n3: 45, D12_n2: 46, D13: 45, D14: 38, D14_n1: 17, E01: 46, E02_n2: 46, E03_n2: 28, E05_n2: 36, E05_n3: 30, E08: 58, G14_s3: 26, G15_s3: 26, G19: 28, G22: 30, G26: 30, K_sect_dgf_2: 28, K_sect_dgm_2: 28, G12: 30, G13: 33,
  // 2026-12-24 얼굴을 크게 놓고 다시 봄: 희끗한 머리·주름이 뚜렷한데 젊게 적힌 그림(백발 노파가 쉰, 머리 센 여협이 스물일곱). 위 값을 덮어쓴다
  K_sect_g1f: 50, K_sect_g1f_2: 44, K_sect_elf_2: 50, K_sect_hdf_n1: 40, K_sect_dgf: 52, K_sect_dgf_3: 57, K_sect_g1m_3: 60, B02_n4: 66, B03_n1: 45, B11: 38, B21: 50, B24_n3: 52,
  B27: 56, E01: 58, B13_n6: 58, B13_n7: 56, B09_n4: 58, D12_n2: 57, C19f: 38, C29f_n1: 42, C23_3: 36, A04_2: 11, G27: 28 };
// 성장 그래프(line): 한 사람의 그림 묶음. 같은 line의 그림은 같은 사람을 나이·길(직책·부류)만 달리 그린 것이다.
// 이름 규칙: <뿌리>_s<나이 단계>[_<길>] — A08(14세 평민 소년) → A08_s2(21세 평민) / A08_s2_sect(21세 문파 제자) / A08_s2_black(21세 왈패) → A08_s3_… 처럼
// 한 소년이 어떤 삶을 사느냐에 따라 여러 갈래로 자란다. 각 그림의 age·cls가 그 마디의 나이와 길이다.
// 이름 규칙을 따르지 않지만 같은 사람으로 그린 그림은 GROW_LINK에 뿌리를 적는다.
// ui/core.js는 아는 사람이 나이 단계를 넘거나 길이 바뀌면 같은 line에서 지금 나이·직책에 맞는 마디를 고른다(2026-12-09 사용자 요청: 인물별 성장 그래프, 역변 방지)
const GROW_LINK = { B07_s3: 'B07' };
const lineOf = id => GROW_LINK[id] || id.replace(/_s\d(_[a-z]+)?$/, '');
// 옛 전설 인물(ver 1)의 그림. ver 2에는 그 사람들이 없어 마흔 장이 놀고 있었다. 그림 이름표에서 이름과 생몰년을 떼고 마흔한 장 모두 일반 NPC로 쓴다(2026-12-31 사용자). 혁무진(M25)만 주연이라 이름표를 남겼다
const LEGEND_NPC = { M01: ['mart'], M02: ['black', 'officer'], M03: ['shadow'], M04: ['mart'], M05: ['black', 'officer'], M07: ['monk'], M09: ['foreign'], M10: ['beggar', 'officer'], M11: ['shadow', 'officer'], M12: ['foreign'],
  M14: ['clan', 'lead'], M15: ['shadow', 'officer'], M16: ['mart'], M17: ['monk', 'elder'], M18: ['demon', 'officer'], M19: ['mart'], M20: ['demon', 'officer'], M21: ['foreign'], M22: ['mart'], M23: ['demon', 'officer'], M24: ['clan', 'lead'],
  M25: ['demon', 'officer'], M26: ['geo'], M28: ['mart'], M29: ['mart'], N02: ['steward'], N03: ['geo'], N04: ['tao', 'elder'], N05: ['monk', 'elder'], N07: ['monk'], N08: ['gov', 'officer'], N09: ['tao'], N11: ['gov', 'officer'], N12: ['gov', 'officer'], N13: ['shadow'],
  N06: ['monk'], N10: ['beggar', 'elder'], M06: ['black'], M08: ['tao', 'elder'], M13: ['mart'] };
const Z_FIX = { Z_beggar_2: { officer: true }, Z_beggar_3: { elder: true }, Z_beggar_6: { elder: true }, Z_demon_1: { officer: true }, Z_black_2: { officer: true }, Z_black_3: { lead: true },
  Z_merchant_3: { officer: true }, Z_monk_3: { elder: true }, Z_monk_6: { elder: true }, Z_gov_5: { officer: true }, Z_gov_19: { officer: true }, Z_gov_13: { cls: 'scholar' }, Z_gov_14: { cls: 'scholar' }, Z_gov_16: { cls: 'civ', wb: 0 },
  // 2026-12-31 버린 그림에서 살린 것(tools/assets/import_revived_1231.py). fair: 생김새 점수가 이만한 사람에게만 가는 고운 얼굴
  Z_foreign_1: { lead: true }, Z_civ_19: { wb: 2, fair: 72 }, Z_civ_20: { wb: 2, fair: 72 }, Z_civ_21: { wb: 1, fair: 86 }, Z_civ_22: { wb: 1, fair: 86 }, Z_civ_25: { wb: 2 }, Z_civ_26: { wb: 2 }, Z_civ_27: { wb: 0 }, Z_tang_1: { cls: 'sect' },
  // 2026-12-31 두 번째로 살린 그림(tools/assets/import_revived_1231b.py)
  ...Object.fromEntries([31, 33, 35, 36, 38, 42, 43, 45, 47, 50, 51, 52, 54].map(i => ['Z_civ_' + i, { wb: 0 }])), ...Object.fromEntries([29, 32, 34, 53].map(i => ['Z_civ_' + i, { wb: 2 }])),
  Z_civ_40: { wb: 2, fair: 72 }, Z_civ_44: { wb: 2, fair: 72 }, Z_village_6: { elder: true }, Z_merchant_4: { officer: true }, Z_merchant_8: { officer: true }, Z_black_23: { officer: true }, Z_beggar_8: { elder: true },
  Z_gov_21: { officer: true }, Z_gov_22: { officer: true }, Z_gov_25: { officer: true } };
// 같은 주문으로 뽑아 생김새가 거의 같은 두 그림(뒤의 것이 먼저 있던 그림). 한 생에서 두 사람으로 나란히 서지 않게 ui/core.js가 함께 피한다
const TWIN = { Z_village_6: 'K_sect_elm', Z_beggar_7: 'M05', K_sect_tsm_3: 'K_sect_tsm', Z_black_21: 'M06', K_sect_tsf_3: 'K_sect_tsf', Z_civ_48: 'K_sect_tsf', Z_civ_49: 'A08_3', Z_gov_21: 'N11', Z_demon_2: 'C10_n10', Z_civ_50: 'A08_2',
  K_sect_g2f_5: 'C04f', Z_monk_10: 'N06', Z_gov_22: 'N12', Z_monk_11: 'M07', K_sect_g2m_7: 'K_sect_g2m_2', Z_monk_12: 'C22_n4', Z_civ_52: 'A14_3', Z_gov_23: 'C19f', Z_civ_53: 'A09_3', Z_civ_54: 'A13_3', Z_demon_3: 'C10_n2', Z_gov_24: 'C20f',
  K_sect_elm_5: 'K_sect_elm_2', Z_beggar_8: 'N10', Z_shadow_3: 'N13', Z_mart_5: 'C01f', Z_demon_4: 'C10f_n2', Z_shadow_4: 'C17m', Z_black_23: 'M02', Z_med_3: 'B27_n10', Z_shadow_5: 'C16_n3', Z_merchant_8: 'C18f', K_sect_elm_6: 'N09', Z_gov_25: 'N08',
  K_sect_g2f_6: 'C07f', Z_civ_33: 'A10_2', Z_civ_45: 'A07_n1', Z_civ_46: 'A11_2', Z_civ_47: 'A07_3' };
function clsOf(id) {
  if (LEGEND_NPC[id]) { const [cls, seat] = LEGEND_NPC[id]; return { cls, ...(seat ? { [seat]: true } : {}) }; }
  if (CLS_FIX[id]) return CLS_FIX[id];
  const base = id.replace(/(_s\d)?(_\d)?$/, '').replace(/_s\d$/, '');
  let m;
  // 호위·문지기·그림자 호위 자리 그림(art/roster_post.json). 고르는 것은 ui/core.js postPic
  if ((m = id.match(/^(HW|GT|SH)_/))) return { cls: id === 'GT_m3' ? 'black' : { HW: 'escort', GT: 'steward', SH: 'shadow' }[m[1]] };
  // 2026-12-29 새로 뽑은 여느 사람(art/roster_post.json): Z_<부류>_<번호>. 직위·형편이 따로 있는 것만 Z_FIX에 적는다
  if ((m = id.match(/^Z_([a-z]+)_\d/))) return { cls: m[1] === 'dongying' ? 'black' : m[1], ...(m[1] === 'civ' ? { wb: 1 } : {}), ...(Z_FIX[id] || {}) };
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
// 이 빠진 채 히죽대거나 일그러진 얼굴. 파일은 art/chars/_<id>.webp로 옮겨 두어 목록(gen_art_index)에서도 빠진다
const RETIRED = new Set(['E04_n2', 'A01_2', /* 두 장은 2026-12-31에 Z_shady_7·Z_civ_27로 살렸다 */ 'A02_3', 'A07_2', 'K_sect_km', 'K_sect_km_2',
  // 2026-12-24 사용자: 만두 든 그림 정리. 문파 무복 차림이라 싸우는 사람에게만 가는 옷인데 만두를 먹고 있어 아무에게도 못 준다
  'K_sect_km_2_s2']);
// ── 키(cm)·체형(build)·그림 속 사람 높이(fh)·자세(pose) (2026-12-14 사용자: 그림마다 키를 정하고 화면은 그 키대로 그린다) ──
// cm: 그림 속 사람이 똑바로 섰을 때의 키. 주연(V2_)은 _workspace/cast_growth/heights*.md 표를 그대로 옮겼다(다시 계산하지 않는다).
// 나머지는 성인 평균(남 170·여 158) ± 사람마다 차이(성장 줄기 단위로 같게) × 나이별 성장 비율 G × 노화 계수, 그리고 그림을 눈으로 보고 고친 값(CM_EYE).
const CAST_CM = {V2_namgunghyeon_daily:178,V2_jeoung:192,V2_jeoho:192,V2_pilhyeok:184,V2_chaeryeon:167,V2_myocheong:169,V2_songmyeonghan:184,V2_oksoyeon:163,V2_dangcheonu:182,V2_jomunhwan:178,V2_sookran:164,V2_namgungrin_war:172,V2_hasomae_s4:160,V2_hasomae_s3:160,V2_hasomae_s1:155,V2_hasomae_s0:124,V2_hasomae:160,V2_soyeonbi_s4:164,V2_soyeonbi_s3:164,V2_soyeonbi_s1:159,V2_soyeonbi_s0:124,V2_soyeonbi:164, V2_dangseol:147,V2_dangseol_s0:115,V2_dangseol_s1:142,V2_dangseol_s3:147,V2_dangseol_s4:147,V2_dangsomi:167,V2_dangsomi_s0:128,V2_dangsomi_s1:162,V2_dangsomi_s3:165,V2_dangsomi_s4:160,V2_danmokhwi:183,V2_danmokhwi_s0:154,V2_danmokhwi_s1:178,V2_danmokhwi_s3:183,V2_danmokhwi_s4:181,V2_dokgomu:171,V2_galmunyeong:160,V2_galmunyeong_s0:141,V2_galmunyeong_s1:155,V2_galmunyeong_s3:158,V2_galmunyeong_s4:154,V2_gongsoncheok:170,V2_gongsoncheok_s0:126,V2_gongsoncheok_s1:165,V2_gongsoncheok_s3:170,V2_gongsoncheok_s4:170,V2_guyangcheok:175,V2_guyangcheok_s0:147,V2_guyangcheok_s1:170,V2_guyangcheok_s3:173,V2_guyangcheok_s4:170,V2_hwangboyeol:177,V2_hwangboyeol_s3:175,V2_hwangboyeol_s4:172,V2_hyeokcheongi:176,V2_hyeokcheongi_s0:143,V2_hyeokcheongi_s1:171,V2_hyeokcheongi_s3:174,V2_hyeokcheongi_s4:171,V2_hyeokmujin:184,V2_jegalyong_s3:178,V2_jegalyong_s4:175,V2_jinmuryang:177,V2_namgunghyeon:178,V2_namgunghyeon_s0:144,V2_namgunghyeon_s1:173,V2_namgunghyeon_s3:176,V2_namgunghyeon_s4:173,V2_noecheonbung:195,V2_noecheonbung_s0:164,V2_noecheonbung_s1:189,V2_noecheonbung_s3:195,V2_noecheonbung_s4:195,V2_seokjin_s3:161,V2_seokjin_s4:158,V2_seolbinghwa:166,V2_seolbinghwa_s3:164,V2_seolbinghwa_s4:159,V2_seomunho:174,V2_seomunho_s1:169,V2_seomunho_s3:172,V2_seomunho_s4:169,V2_sindogyeom:172,V2_sindogyeom_s1:167,V2_sindogyeom_s3:170,V2_sindogyeom_s4:167,V2_takbaljeong:182,V2_takbaljeong_s0:134,V2_takbaljeong_s1:177,V2_takbaljeong_s3:182,V2_takbaljeong_s4:182,V2_widam:170,V2_widam_s0:143,V2_widam_s1:165,V2_widam_s3:168,V2_widam_s4:165,V2_wisocheong:165,V2_wisocheong_s0:145,V2_wisocheong_s1:160,V2_wisocheong_s3:163,V2_wisocheong_s4:158,V2_wongak:174,V2_wongak_s0:146,V2_wongak_s1:169,V2_wongak_s3:172,V2_wongak_s4:170,V2_docheongha_s0:128,V2_docheongha_s1:169,V2_docheongha:180,V2_docheongha_s3:180,V2_docheongha_s4:180,V2_gangsoeo_s0:134,V2_gangsoeo_s1:172,V2_gangsoeo:185,V2_gangsoeo_s3:185,V2_gwakeunseol_s0:128,V2_gwakeunseol_s1:157,V2_gwakeunseol:162,V2_gwakeunseol_s3:160,V2_gwakeunseol_s4:155,V2_hyeoksoun_s0:126,V2_hyeoksoun_s1:157,V2_hyeoksoun:162,V2_hyeoksoun_s3:160,V2_hyeoksoun_s4:155,V2_macheolgu_s0:128,V2_macheolgu_s1:162,V2_macheolgu:172,V2_macheolgu_s3:170,V2_macheolgu_s4:164,V2_maeunhak_s0:130,V2_maeunhak_s1:167,V2_maeunhak:172,V2_maeunhak_s3:171,V2_maeunhak_s4:167,V2_namgungrin_s0:130,V2_namgungrin_s1:162,V2_namgungrin:172,V2_namgungrin_s3:172,V2_namgungrin_s4:172,V2_namgungseah_s0:128,V2_namgungseah_s1:162,V2_namgungseah:165,V2_namgungseah_s3:167,V2_namgungseah_s4:166,V2_seolharin_s0:119,V2_seolharin_s1:155,V2_seolharin:160,V2_seolharin_s3:160,V2_seolharin_s4:160,V2_wonji_s0:134,V2_wonji_s1:173,V2_wonji:183,V2_wonji_s3:182,V2_wonji_s4:177,V2_yayulcho_s0:128,V2_yayulcho_s1:169,V2_yayulcho:180,V2_yayulcho_s3:178,V2_yayulcho_s4:174,V2_yeomsohwa_s0:128,V2_yeomsohwa_s1:160,V2_yeomsohwa:170,V2_yeomsohwa_s3:170,V2_yeomsohwa_s4:170,V2_yeonseojin_s0:130,V2_yeonseojin_s1:167,V2_yeonseojin:172,V2_yeonseojin_s3:171,V2_yeonseojin_s4:167,V2_yeonbihong_s0:127,V2_yeonbihong_s1:154,V2_yeonbihong:162,V2_yeonbihong_s3:162,V2_yeonbihong_s4:162 };
// 성장 비율 G(성인 키 대비). 8세 미만은 아동 성장표 비율로 이었다
const GROW = { m: [[4, .60], [6, .67], [8, .73], [10, .78], [12, .84], [14, .90], [16, .94], [20, .97], [26, 1]], f: [[4, .64], [6, .72], [8, .79], [10, .85], [12, .91], [14, .94], [17, .97], [20, .97], [26, 1]] };
const growOf = (age, sx) => { const t = GROW[sx]; if (age <= t[0][0]) return t[0][1]; for (let i = 1; i < t.length; i++) if (age <= t[i][0]) { const [a0, g0] = t[i - 1], [a1, g1] = t[i]; return g0 + (g1 - g0) * (age - a0) / (a1 - a0); } return 1; };
// 노화: 45세부터 ×.99, 65세부터 여자 ×.96·남자 ×.97 (겹쳐 곱하지 않는다. heights.md 표와 같은 규칙)
const ageOf = (age, sx) => age >= 65 ? (sx === 'f' ? .96 : .97) : age >= 45 ? .99 : 1;
const hcurve = (age, sx) => growOf(age, sx) * ageOf(age, sx);
const ADULT = { m: 170, f: 158 };
const hashOf = s => { let h = 2166136261; for (const ch of s) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; };
// 2026-12-14 전수 눈 검사(그림 870장): 체형. 적지 않은 그림은 보통(normal)
const BUILD_EYE = {
  slim: 'Z_craft_5 Z_civ_35 Z_civ_31 Z_civ_47 Z_civ_50 Z_civ_51 K_sect_elm_5 K_sect_tsf_3 Z_shadow_5 Z_civ_46 Z_black_6 Z_black_8 Z_black_10 Z_black_12 Z_black_15 Z_black_17 Z_black_18 Z_gov_6 Z_gov_8 Z_gov_13 Z_gov_15 Z_gov_16 Z_gov_18 Z_farm_6 B27_n11 Z_dongying_5 K_sect_hwm3 HW_m3 Z_dongying_3 Z_beggar_4 Z_shady_1 Z_gov_4 Z_shadow_2 Z_farm_4 Z_civ_8 Z_civ_11 Z_civ_15 Z_monk_4 Z_monk_5 Z_mart_4 Z_craft_1 K_sect_elz2 Z_civ_4 K_sect_gtm2 HW_m2 GT_m2 SH_m1 SH_f1 SH_m2 A23_n5 E01_n4 A26_n3 C13_n18 B11_n5 E04_n6 A02_n4 A23_n2 C16_n5 C16m_n1 A11_n1 D12_n5 F_shaolin_3m_n1 C16f_n4 K_sect_kf_n3 K_sect_elf_n1 K_sect_tsf_n1 C16f_tmp1 C17m_tmp1 C13f_tmp1 F_gaibang_2m_tmp1 B17_tmp1 A01_3 A10 A15 A16 A17 A18 A24_n1 A25_n1 A26 A26_n2 A28 B06 B07_n2 B11_n2 B12 B13_n3 B13_n6 B18 B22_n5 B24_n2 B24_s2 B26 B27_n5 B27_n6 B29 B31_n2 B32 B32_2 B32_3 C01 C01_n1 C02 C02f C03_n1 C03_n2 C04 C04f C04f_n1 C04f_n3 C05_n2 C05f_n1 C06_n1 C07_n4 C07_n6 C07_n8 C07f C08_o1 C08f C08f_n1 C10 C10_n1 C10_n13 C10_n15 C10_n2 C10_n3 C10_n5 C10_n7 C10_n9 C10f C10f_n1 C10f_n14 C10f_n9 C11m_n2 C11m_n4 C11m_s4 C12 C12f C13_2 C13_3 C13_n1 C13_n10 C13_n13 C13_n4 C13_n6 C13_n8 C13_s4 C13f_n1 C13f_n4 C14 C14_o1 C14m_n2 C14m_o1 C14m_o4 C15_n2 C16 C16_n1 C16_o1 C16_s1 C16f C16f_n1 C16f_n2 C17 C17_o1 C17m C17m_n1 C21_s2 C22_n1 C22m C23_3 C24 C24m C25f_n1 C25f_n2 C26 C26m C26m_n2 C26m_n3 C26m_s4 C28_n2 C28_n5 C28_n6 C28_n7 C29_n1 C29_n4 C29_n7 C29_s4 C29f_n1 D01 D02 D02_n1 D03 D03_n1 D04 D04_n1 D05 D05_n1 D06 D12 D12_n2 D12_n3 D12_s4 D13 D13_s3 D14_n1 D14_n2 D14_n4 E01 E01_n1 E02 E03_n1 E03_n2 E04_n1 E04_n3 E04_n4 E04_s1 E05 E05_n2 E06 E06_n1 E07 F_gaibang_0f F_gaibang_1f F_gaibang_2f F_gaibang_2m F_gaibang_3f F_gaibang_3m F_shaolin_0m F_shaolin_2m_n2 G01 G02 G05 G07 G08 G14 G15 G16 G17 G20 G21 G23 G24 G25 K_sect_dgf_3 K_sect_dgm_2 K_sect_dgm_4 K_sect_dgm_5 K_sect_elf K_sect_elf_2 K_sect_elf_3 K_sect_elm_2 K_sect_elm_4 K_sect_elm_n1 K_sect_g1f_n2 K_sect_g1m K_sect_g2f K_sect_g2f_3 K_sect_g2f_4 K_sect_g2f_n1 K_sect_g2m_2 K_sect_g2m_3 K_sect_g2m_5 K_sect_g3f_2 K_sect_g3f_3 K_sect_g3f_4 K_sect_g3m K_sect_g3m_4 K_sect_g3m_5 K_sect_hdf K_sect_hdf_n1 K_sect_hdf_n2 K_sect_hdm_n1 K_sect_kf_2 K_sect_kf_n2 K_sect_km_3 K_sect_km_3_s2 K_sect_km_s2 K_sect_tsf K_sect_tsf_2 K_sect_tsm K_sect_tsm_2 M01 M03 M06 M08 M11 M13 M15 M17 M18 M19 M22 M24 M25 M26 M28 N02 N04 N05 N07 N09 N10 N13 V2_dangseol V2_dangseol_s1 V2_dangseol_s3 V2_dangseol_s4 V2_danmokhwi V2_danmokhwi_s1 V2_danmokhwi_s3 V2_danmokhwi_s4 V2_galmunyeong V2_galmunyeong_s1 V2_galmunyeong_s3 V2_gongsoncheok V2_gongsoncheok_s1 V2_gwakeunseol V2_gwakeunseol_s1 V2_hyeokcheongi V2_hyeokcheongi_s1 V2_hyeoksoun V2_hyeoksoun_s1 V2_jegalyong_s3 V2_jinmuryang V2_namgungrin V2_namgungrin_s1 V2_seolbinghwa V2_seomunho V2_seomunho_s1 V2_sindogyeom V2_sindogyeom_s1 V2_wisocheong V2_wisocheong_s1 V2_yeonbihong V2_yeonbihong_s1 V2_yeonseojin V2_yeonseojin_s1',
  sturdy: 'Z_black_19 Z_black_20 Z_beggar_7 K_sect_g1m_4 Z_fish_5 Z_gov_21 Z_gov_25 Z_monk_10 Z_monk_11 V2_jeoung V2_jeoho V2_pilhyeok Z_black_7 Z_black_9 Z_black_11 Z_gov_11 Z_gov_12 Z_gov_17 V2_jomunhwan Z_farm_7 Z_dongying_4 K_sect_hwm7 K_sect_hwf4 Z_beggar_5 Z_black_2 Z_black_4 Z_smith_1 Z_smith_3 Z_farm_1 Z_farm_2 Z_porter_2 Z_herb_2 Z_med_2 Z_civ_1 K_sect_zam2 Z_monk_2 Z_village_4 Z_village_5b Z_shady_4 K_sect_hwm2 K_sect_gtm1 GT_m4 A23_n3 A23_n6 E01_n5 A26_n5 C13_n17 B12_n4 B09_n5 B12_n2 E06_n3 E06_n4 C20_n1 C08_n1 K_sect_km_n3 K_sect_g1f_n4 K_sect_tsm_n1 F_gaibang_1m_tmp1 F_gaibang_1m_tmp2 C29f_tmp1 A15_2 A16_3 A17_3 A18_3 A23 A27_n2 A29 A29_n1 A30_n1 B01 B09 B09_n1 B09_n3 B09_s4 B11_s3 B12_n1 B13_n7 B13_n8 B14 B14_n1 B15 B22_n4 B24 B24_s4 B25 B27_n4 B27_n7 B29_n1 B30_n1 B31 B31_3 B32_n1 C04_n2 C04_n4 C04f_n2 C05_n1 C05_n3 C05_o1 C06m C07_n1 C07_n7 C08 C09 C10_n11 C10_n14 C10_n16 C10_n18 C10_n6 C10_o1 C10_o2 C10f_n10 C10f_n4 C10f_o2 C11f_n2 C11m_n3 C11m_o1 C13 C13f C13f_n2 C13f_n3 C13f_s4 C14m C14m_o3 C18f C20_o1 C23 C23_2 C23_n1 C23f C25 C25f C27 C27f C28_n1 C28_n8 C29 C29_n5 C29_o1 C29f C30 D01_n1 D03_n3 D04_n2 D07 D07_n1 D07_s4 D14_n5 D14_n6 E01_n3 E01_s3 E02_n1 E02_n2 E02_n3 E02_s2 E04 E06_n2 F_gaibang_0m F_gaibang_1m F_shaolin_2m F_shaolin_3m G03 G09 G10 G11 G13 G15_s3 G18 G19 G26 G27 K_sect_dgm_3 K_sect_elm K_sect_g1f K_sect_g1f_n3 K_sect_g1m_3 K_sect_g2f_2 K_sect_g2m K_sect_g3m_3 K_sect_hdm_n3 K_sect_kf K_sect_km_2_s2 K_sect_km_n1 M04 M05 M07 M12 M14 M16 M20 M29 N03 N08 V2_dokgomu V2_gangsoeo V2_gangsoeo_s1 V2_gangsoeo_s3 V2_guyangcheok V2_guyangcheok_s3 V2_guyangcheok_s4 V2_hwangboyeol V2_hwangboyeol_s3 V2_hyeokmujin V2_macheolgu V2_macheolgu_s1 V2_macheolgu_s3 V2_macheolgu_s4 V2_takbaljeong V2_takbaljeong_s1 V2_takbaljeong_s3 V2_takbaljeong_s4',
  heavy: 'Z_village_6 Z_merchant_6 Z_merchant_7 Z_black_23 Z_civ_29 Z_civ_32 Z_civ_36 Z_black_14 Z_gov_7 Z_gov_9 Z_gov_14 Z_farm_8 K_sect_hwm4 HW_m4 Z_beggar_2 Z_black_3 Z_smith_2 Z_village_3 Z_farm_5 Z_inn_2 Z_craft_3 Z_civ_6 Z_civ_14 Z_merchant_3 K_sect_zam4 Z_gov_5 GT_m1 GT_m3 A23_n4 A26_n4 C13_n20 B12_n3 E03_n3 K_sect_dgf_n1 A03 A03_3 A20 A24 A26_n1 A27 B02_n3 B07_n1 B11_n4 B11_s4 B13 B13_n5 B13_n9 B13_s2 B24_n3 B27_n3 B31_2 C01_n2 C03 C03f C06m_n1 C07_n3 C10_n12 C10_n4 C10_n8 C10f_n11 C11m_n1 C13_n11 C13_n12 C13_n3 C13_n5 C13_n9 C14m_n1 C14m_o2 C14m_o5 C15 C15_n1 C15_s4 C15f C17m_o1 C21 C21f C26m_n1 C26m_n4 C28_n3 C29_n2 C29_n3 C29_n6 C30m D03_n2 D12_n1 D13_n1 D14_s1 E01_n2 E03 E05_n1 E05_o1 E06_s3 F_shaolin_0m_n1 F_shaolin_2m_n1 K_sect_dgm K_sect_dgm_n1 K_sect_elm_3 K_sect_g1m_2 K_sect_g1m_n3 K_sect_g2m_4 K_sect_g2m_n1 K_sect_g3m_2 K_sect_hdm K_sect_hdm_n2 M02 M09 M10 M21 M23 N06 N11 N12 V2_noecheonbung V2_noecheonbung_s0 V2_noecheonbung_s1 V2_noecheonbung_s3 V2_noecheonbung_s4 V2_seokjin_s3 V2_seokjin_s4',
};
const CM_EYE = {"Z_shady_8":9,"Z_artist_7":8,"Z_artist_8":5,"Z_artist_9":9,"Z_civ_40":7,"Z_civ_44":7,"Z_black_19":9,"Z_black_20":8,"Z_black_23":12,"Z_beggar_7":13,"K_sect_g1m_4":7,"K_sect_g3m_9":8,"K_sect_g2f_5":8,"Z_gov_25":8,"Z_gov_24":8,"Z_shadow_4":6,"Z_craft_5":5,"Z_artist_1":9,"Z_artist_2":9,"Z_artist_3":5,"Z_artist_4":9,"Z_artist_5":12,"Z_artist_6":5,"Z_court_1":10,"Z_geo_1":9,"Z_foreign_1":14,"Z_fish_4":5,"Z_civ_19":9,"Z_civ_20":8,"Z_civ_21":6,"Z_monk_9":8,"K_sect_hwm4":16,"K_sect_hwm5":10,"K_sect_hwm7":6,"K_sect_hwm3":4,"K_sect_hwf3":5,"K_sect_hwf4":9,"K_sect_hwf5":7,"HW_m3":7,"HW_m4":12,"Z_beggar_2":4,"Z_beggar_3":-2,"Z_black_2":8,"Z_black_3":9,"Z_smith_2":10,"Z_craft_3":4,"Z_village_3":-7,"Z_civ_5":-5,"Z_civ_8":6,"K_sect_zam1":8,"K_sect_zam2":5,"K_sect_zam3":6,"K_sect_zaf1":6,"K_sect_elz1":9,"Z_demon_1":9,"Z_mart_4":5,"Z_gov_1":6,"GT_m1":-6,"GT_m2":4,"GT_m4":3,"HW_m2":2,"SH_m1":2,"K_sect_hwm1":11,"K_sect_hwm2":10,"K_sect_hwf1":8,"K_sect_hwf2":8,"K_sect_gtm1":6,"HW_m1":6,"HW_f1":4,"GT_m3":12,"SH_m2":8,"C13_n19":7,"C13_n20":8,"C13_n17":4,"E01_n4":5,"E01_n5":4,"A23_n3":3,"A26_n4":-5,"E01_n6":-3,"K_sect_kf_n3":4,"K_sect_g1f_n4":8,"K_sect_hdf_n3":6,"K_sect_tsm_n1":7,"B12":-3,"B09":4,"B15":2,"B29_n1":5,"B31_3":3,"C07_n3":2,"C10_n12":-3,"C10_n4":5,"C11m_n1":4,"C11m_n2":3,"C13_n11":3,"C13_n12":-4,"C13_n3":-3,"C13_n9":-3,"C14m_n1":3,"C14m_n2":2,"C14m_o2":5,"C14m_o5":3,"C15":3,"C15_n1":3,"C15_s4":2,"C15f":4,"C17m_o1":3,"C23":3,"C23_3":2,"C26m_n1":3,"C26m_n4":4,"C27":2,"C28_n3":3,"C29_n2":-3,"D03":3,"D03_n2":3,"D06":-2,"D07":3,"D07_n1":3,"D13":-3,"D13_s3":-3,"D14_n4":2,"D14_n6":2,"E02_n3":-2,"E03":-3,"E05_o1":-2,"E06_s3":3,"E07":-3,"F_shaolin_2m_n1":-3,"K_sect_dgm":2,"K_sect_elf_3":-3,"K_sect_elm_3":3,"K_sect_elm_4":-3,"K_sect_elm_n1":2,"K_sect_g2m_n1":2,"K_sect_g3m":2,"K_sect_hdm":2,"K_sect_hdm_n1":2,"K_sect_hdm_n3":2,"K_sect_tsf":-3,"K_sect_tsm":-2,"M02":6,"M05":3,"M06":-3,"M09":5,"M12":2,"M20":2,"M21":-4,"M23":5,"N05":2,"N06":4,"N11":2};
const POSE_EYE = {"Z_black_22":.8,"Z_beggar_8":.9,"Z_civ_48":.92,"Z_merchant_5":.96,"Z_craft_5":.96,"Z_civ_22":.7,"Z_inn_3":.8,"Z_civ_23":.9,"Z_civ_24":.88,"Z_tang_1":.94,"Z_shady_1":.86,"Z_beggar_3":.93,"Z_shady_5":.94,"Z_civ_5":.93,"Z_steward_1":.9,"Z_monk_1":.86,"Z_beggar_2":.98,"Z_shady_6":.93,"HW_m4":.97,"HW_m3":.98,"Z_civ_3":.98,"SH_m1":.84,"SH_f2":.62,"GT_m2":.97,"GT_m3":.97,"GT_m1":.97,"HW_m1":.97,"HW_f1":.96,"K_sect_gtm2":.96,"E01_n6":.92,"E04_n5":.93,"A02_n4":.97,"C16f_tmp2":.97,"C13_tmp1":.95,"F_gaibang_2m_tmp1":.97,"A19":.95,"A25":.94,"A27_n1":.95,"A28":.93,"B07_n4":.96,"B09_s4":.97,"B18":.9,"B19":.85,"B20":.94,"C03f":.9,"C10_n10":.95,"C10_n13":.93,"C10_n15":.96,"C10f_n11":.9,"C13_s4":.97,"C26m_s4":.97,"D04":.93,"D12_n3":.96,"D12_s4":.95,"E02":.95,"E05":.97,"E07":.95,"F_gaibang_2f":.95,"F_gaibang_2m":.97,"F_gaibang_3m":.96,"G14_s3":.81,"G16":.78,"G17":.9,"K_sect_elm_4":.97,"K_sect_km_4":.93,"M10":.92,"N04":.97,"N10":.91,"P_fbF_2_gisaeng":.64,"V2_hyeokcheongi":.97,"V2_hyeokcheongi_s1":.97,"V2_hyeokcheongi_s3":.97,"V2_jegalyong_s3":.95,"V2_namgunghyeon":.92,"V2_namgunghyeon_s1":.93,"V2_seokjin_s3":.88,"V2_seokjin_s4":.9,"V2_seomunho_s1":.78,"V2_sindogyeom_s1":.9,"V2_widam_s1":.9,"V2_wisocheong":.9,"V2_wisocheong_s1":.95,"V2_dokgomu":.97};
const HAT_EYE = new Set('Z_gov_22 Z_gov_23 Z_gov_24 Z_gov_25 Z_fish_5 P_fbB_2_jeong_out Z_black_9 Z_gov_10 Z_gov_12 Z_gov_18 V2_jomunhwan B27_n10 HW_m3 Z_gov_1 Z_gov_2 Z_gov_4 Z_gov_5 Z_village_2 Z_black_5 D07 D13_n1 D13_s3 D14_n1 D14_n2 M14 M18 V2_yeonseojin V2_yeonseojin_s3 V2_yeonseojin_s4 V2_hwangboyeol V2_hwangboyeol_s3 B02_n3 B03 B03_n1 B03_s2 B07_n3 B21 B21f B22_n1 B22_n3 B22_s4 B24_n3 B26 B27_s4 C01_n2 C19 C19f C20 C20_o1 C20f C21 C21_s2 C21f C25 C28_n7 E01 E01_n1 E01_n2 E01_n3 E01_s3 E06 E06_n1 E06_s3 G13 M11 M26 N03 N12'.split(' '));
const TOP_EYE = {"V2_hyeokmujin":.045,"V2_jinmuryang":.025,"A02":.16,"B19":.045,"P_fbE_3_rich":.065};
const BUILD_OF = {}; for (const [b, s] of Object.entries(BUILD_EYE)) for (const id of s.split(' ')) BUILD_OF[id] = b;
// 주인공 그림: 풍모 1 남자는 다부진 체형으로 그렸다
const buildOf = id => BUILD_OF[id] || (/^P_m1_/.test(id) ? 'sturdy' : 'normal');
// 그림 속 사람 높이(fh) = (발끝 - 머리끝) ÷ 캔버스 높이. art/figure_bbox.json(tools/assets/measure_figures.py)의 머리끝은 머리카락·상투까지 넣고
// 머리 위로 든 가는 물건(창·지팡이)은 뺀다. TOP_EYE: 머리 위로 든 넓은 물건(칼·접시·우산)을 눈으로 보고 머리끝을 다시 잡은 것(그림 높이 대비 비율)
// HAT_EYE: 갓·삿갓·사모처럼 머리 위로 높이 솟은 모자. 모자 꼭대기가 아니라 머리끝을 키로 친다(그림 높이의 3.5%)
// 얼굴이 그림 한가운데에서 벗어난 그림의 얼굴 가로 자리(tools/assets/measure_heads.py). 폰 장면이 이 값으로 얼굴을 칸 가운데에 맞춘다
const HEAD_X = JSON.parse(fs.readFileSync(path.join(dir, 'head_x.json'), 'utf8'));
const BOX = JSON.parse(fs.readFileSync(path.join(dir, 'figure_bbox.json'), 'utf8'));
function figOf(id) {
  const b = BOX[id]; if (!b) return null;
  const [H, t, ht, bot] = b, h = bot - t;
  let top = TOP_EYE[id] != null ? t + TOP_EYE[id] * h : ht;
  if (HAT_EYE.has(id) || ofOf[id] && metaAge[id] >= 10 && HAT_EYE.has(ofOf[id].of)) top += .035 * h;
  return Math.round((bot - top) / H * 1000) / 1000;
}
function cmOf(id, age, sx, line) {
  if (CAST_CM[id]) return CAST_CM[id];
  // 표에 없는 주연 그림: 같은 사람의 표 값에서 나이 곡선으로 옮긴다
  const sib = id.startsWith('V2_') && Object.keys(CAST_CM).find(k => k.replace(/_s\d$/, '') === id.replace(/_s\d$/, ''));
  if (sib) { const m = metaAge[sib]; if (m) return Math.round(CAST_CM[sib] * hcurve(age, sx) / hcurve(m, sx)); }
  const spread = id.startsWith('P_') ? 0 : hashOf(line || id) % 7 - 3;
  return Math.round((ADULT[sx] + spread + (CM_EYE[id] || 0)) * hcurve(age, sx));
}
// 그림에 그려진 것 꼬리표(원장 L-A448·L-A449·L-A459). 그림을 만든 글(prompt)에서 읽는다. ui/core.js가 사람의 역할·장면과 견준다
//  gat: 조선 갓(중원 사람에게 안 맞는다) / shaved: 깎은 머리 / baby: 아기를 안거나 업었다(한 장에 두 사람) / sick: 앓는 얼굴 / bound: 묶였다 / mask: 가렸다 / scar: 흉터 / smile: 웃는 얼굴 / tool: 일감을 들었다
const TAGS = [['gat', /horsehair|\bgat\b/i], ['shaved', /shaved head|bald head|\bbald\b|tonsure|shaven head|clean-shaven head/i], ['baby', /\bbaby\b|\binfant\b|sibling on (?:her|his) back/i], ['sick', /\bsick|feverish|coughing|sickly|frail and pale/i], ['bound', /\bbound\b|shackle|chained|manacle/i], ['mask', /\bmask\b|\bveil\b|face cover/i], ['scar', /\bscar/i], ['smile', /smil|grin|laugh|cheerful/i], ['tool', /\b(?:hoe|sickle|basket|ladle|tray|abacus|broom|fishing (?:rod|reed)|bucket|wine jar|teapot|cleaver|smith hammer|tongs|rice sheaves|sack of|carrying pole|firewood|tally board)\b/i]];
// 나이별 벌에서 들여온 그림(art/roster_age.json, tools/assets/import_age_sets.py). 부류·줄기·체형은 원래 그림(of)을 따르고, 자리는 나이에 맞게 낮추거나 올린다
// 열 살 아래: 문파·마교·승려처럼 옷이 소속인 아이만 그 부류, 나머지는 평민 아이다. 털옷 입은 산채·마적 아이는 그 산채 아이다
const FURKID = /^Z_black_(1|2|3|5|6|9|12|23)$/, KID_KEEP = /^(sect|demon|tao|monk|clan|foreign|shadow)$/, TEEN_CLS = { B24_n3: 'scholar', Z_gov_18: 'scholar', C19f_n1: 'steward' };
function ageCls(row, st) {
  const c = clsOf(row.of); if (!c) return null; const o = { cls: c.cls, ...(c.wb != null ? { wb: c.wb } : {}) };
  if (st === 0) { if (!KID_KEEP.test(c.cls) && !FURKID.test(row.of)) { o.cls = 'civ'; o.wb = row.wb ?? c.wb ?? 1; } if (row.only) o.only = 1; return o; }
  if (st === 1) { if (TEEN_CLS[row.of]) o.cls = TEEN_CLS[row.of]; if (o.cls === 'beggar') { o.cls = 'civ'; o.wb = 0; } return o; }
  if (st === 2) return { ...o, ...(c.fair ? { fair: c.fair } : {}) };
  if (st === 3) return { ...o, ...(c.lead ? { lead: true } : c.officer || c.elder ? { officer: true } : {}), ...(c.fair ? { fair: c.fair } : {}) };
  return { ...o, ...(c.lead ? { lead: true } : c.elder || c.officer ? { elder: true } : {}) };
}
const ofOf = {}, metaAge = {}, variant = {}; // variant: 옷만 바꾼 판 → 바탕 그림. 키·체형·줄기는 바탕 그림을 따르고 여백과 자세는 제 그림을 잰다
for (const file of fs.readdirSync(dir).filter(f => /^roster.*\.json$/.test(f)).sort()) {
  for (const row of JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'))) {
    if (RETIRED.has(row.id)) continue;
    const age = AGE_LATE[row.id] ?? AGE_FIX[row.id] ?? row.age ?? Number((row.prompt.split('Character')[1] || '').match(/\b(\d{1,3})(?:\s+years old)?(?=\s*:|\s+but)/)?.[1]);
    if (!Number.isFinite(age) || age <= 0 || !['male','female'].includes(row.sex)) continue;
    const st9 = row.of ? age < 10 ? 0 : age < 16 ? 1 : age < 35 ? 2 : age < 55 ? 3 : 4 : -1, c = row.of ? ageCls(row, st9) : clsOf(row.id), kid = age < 16 && c ? { ...c, lead: false, elder: false } : c, desc = ((row.prompt || '').split('Character')[1] || '').split(/IMPORTANT|EXPRESSION AND POSE|Outfit:/)[0], mood = (MOOD.find(([, re]) => re.test(desc)) || [])[0];
    const tag = TAGS.filter(([k, re]) => re.test(((row.prompt || '').split('Character')[1] || row.prompt || '').split(/IMPORTANT|EXPRESSION AND POSE/)[0])).map(([k]) => k);
    meta[row.id] = { age, sex: row.sex === 'female' ? 'f' : 'm', ...(/^[NM]\d|^P_/.test(row.id) ? {} : { line: lineOf(row.id) }), ...(row.pal ? { pal: row.pal } : {}), ...(kid ? Object.fromEntries(Object.entries(kid).filter(([, v]) => v !== false && v != null)) : {}), ...(c && mood ? { mood } : {}), ...(tag.length ? { tag } : {}) };
    metaAge[row.id] = age;
    if (row.of) { ofOf[row.id] = row; continue; }
    if (row.variantOf) variant[row.id] = row.variantOf;
  }
}
// 얼굴 등급(tools/assets/looks_grade.json, 2026-12-31 어른 그림을 한 장씩 보고 매김). 0 절색, 1 고움, 3 못생김. 적지 않은 그림은 여느 얼굴
const LOOK_G = {}; { const g = JSON.parse(fs.readFileSync(path.join(__dirname, 'looks_grade.json'), 'utf8')); ['절색', '고움', '', '못생김'].forEach((k, i) => (g[k] || []).forEach(id => { LOOK_G[id] = i; })); }
// 나이별 벌: 표정과 그려진 것은 원래 그림에서 물려받는다(아기·일감은 나이마다 달라 뺀다)
for (const [id, row] of Object.entries(ofOf)) { const m = meta[id], p = meta[row.of]; if (!p) throw new Error('원래 그림이 없다: ' + id); m.line = p.line; m.of = row.of; if (p.mood) m.mood = p.mood; const tg = (p.tag || []).filter(t => !['baby', 'tool'].includes(t)); if (row.blade) tg.push('blade'); if (row.hair && tg.includes('shaved')) tg.splice(tg.indexOf('shaved'), 1); if (tg.length) m.tag = tg; else delete m.tag; const tw = row.twin || TWIN[row.of] && `${TWIN[row.of]}_s${m.age < 10 ? 0 : m.age < 16 ? 1 : m.age < 35 ? 2 : m.age < 55 ? 3 : 4}`; if (tw && meta[tw]) TWIN[id] = tw; if ((m.age >= 16 && m.age < 55) && LOOK_G[row.of] != null) LOOK_G[id] = LOOK_G[row.of]; }
// 키·체형·그림 속 사람 높이·자세. 화면 키 = cm ÷ 170 × pose ÷ fh (index.html heightScale). 그림 파일이 없는 항목은 fh가 없다
for (const [id, m] of Object.entries(meta)) {
  const as = variant[id] || id; if (variant[id]) m.line = meta[as].line;
  const src = m.of || as; m.cm = m.of ? Math.round((ADULT[m.sex] + hashOf(m.line) % 7 - 3 + (CM_EYE[m.of] || 0)) * hcurve(m.age, m.sex)) : cmOf(as, meta[as].age, m.sex, m.line); m.build = buildOf(src);
  const fh = figOf(id); if (fh) m.fh = fh;
  if (POSE_EYE[id]) m.pose = POSE_EYE[id];
  if (HEAD_X[id]) m.hx = HEAD_X[id];
  if (LOOK_G[id] != null) m.g = LOOK_G[id];
  if (TWIN[id]) m.tw = TWIN[id];
}
for (const id of Object.keys(BOX)) if (!meta[id]) console.warn('picture without metadata:', id);
fs.writeFileSync(path.join(dir, 'portrait_meta.js'), '// tools/assets/gen_portrait_meta.js로 생성. 원본: art/roster*.json의 명시 나이·성별.\nwindow.PORTRAIT_META = ' + JSON.stringify(meta, null, 1) + ';\n');
// 성장 줄기 요약: 두 단계 이상 그림이 있는 줄기 수
{ const L = {}; for (const [k, v] of Object.entries(meta)) if (v.line) (L[v.line] = L[v.line] || new Set()).add(v.age < 10 ? 0 : v.age < 16 ? 1 : v.age < 35 ? 2 : v.age < 55 ? 3 : 4);
  console.log(`${Object.keys(L).length} growth lines, ${Object.values(L).filter(x => x.size > 1).length} with more than one age stage`); }
console.log(`${Object.keys(meta).length} portrait metadata entries`);
