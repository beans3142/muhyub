// 판세 읽기(2026-12-21 사용자 계획 승인: 「전체 이벤트가 판세 게이트 기반으로」).
// 한 물음에 상대가 있으면 그 자리의 판세를 지표 넷, 각 다섯 칸으로 읽는다. 장면은 5^4 칸 가운데 한 칸에 떨어진다.
//   강함(gap)  : 나와 상대를 무공·명성·직책으로 견준 값. 장면에 따라 무게가 바뀐다(관아는 직책, 강호는 무공, 저잣거리는 명성). -2 ~ +2
//                내 눈으로 가늠한 값이다(perceive). 읽지 못하면 null
//   사이(tie)  : 원수 -2 · 껄끄러움 -1 · 남 0 · 가까움 1 · 피붙이·정인·스승 2
//   뒤탈(eyes) : 아무도 안 봄 0 · 뒷골목 1 · 저잣거리 2 · 소속 안·명문 앞 3 · 관아·맹 한복판 4
//   걸린 것(stake): 체면 0 · 돈 1 · 사람 2 · 자리·비급 3 · 목숨 4
// 겹 둘을 더 읽는다.
//   상대 뒤(back): 상대의 뒷배(소속의 크기 0~4)와, 내가 그 뒷배를 보았는지(seen)
//   서로 읽기(theyRead): 상대가 나를 얕보는지('얕봄'), 알아보는지('앎'), 겁내는지('겁냄')
//   내 이름(face): 명문 정파 제자는 보는 눈 앞에서 물러서면 사문 망신('체면'), 사파 우두머리는 약해 보이면 수하가 흔들린다('위신'), 마교는 강자존('강자존')
// 이 파일은 읽기만 한다. 무엇이 열리고 닫히는지는 src/engine/events/choice.js의 게이트가 정한다.
(function (G) {
const LIFE = G.LIFE; if (!LIFE || LIFE.SO) return;
const SO = LIFE.SO = {};
const I = () => LIFE._in;
const plain = s => String(s == null ? '' : s).replace(/<[^>]+>/g, '');
const KIN = ['아버지', '어머니', '배우자', '자식', '형제자매', '스승', '사부', '정인', '혼약', '의형제', '손주', '가족', '친척'];
const NEAR = ['벗', '사형', '사제', '사저', '사매', '동문', '동료', '제자', '은인', '마음에 둔 사람', '수하'];
const FOE = ['원수', '원한', '맞수', '적', '추격자'];
const R_GOV = /관아|포청|공당|포쾌|포두|관원|현령|지부|지현|금의위|동창|관병|관군|순검|어사/;
const R_MARKET = /저잣거리|객잔|장터|주루|시전|거리|구경꾼|사람들이|군중/;
const SEAT_HI = /장문인|교주|가주|채주|방주|맹주|총표두|국주|문주|궁주|곡주|성주/;
const SEAT_MID = /장로|당주|향주|호법|대주|단주|두목|부채주|부방주|타주|분타주|표두|교두|집법|포두|현령|지부/;
function seatOf(P) {
  const i = I();
  if (i.isHead && i.isHead(P)) { const f = P.force; return 5 + (f && f.men >= 100 ? 1 : 0); }
  const m = P.member, f = m && i.facDef(m.fid);
  if (!f) return 0;
  return Math.min(6, (f.prestige || 1) * 1.2 + (m.rank || 0) * 0.8);
}
function seatOfN(n) {
  const i = I(), f = n.fid != null ? i.facDef(n.fid) : null, role = `${n.role || ''} ${n.org || ''}`;
  const base = f ? (f.prestige || 1) * 1.2 : n.org ? 1 : 0;
  return Math.min(6, base + (SEAT_HI.test(role) ? 3 : SEAT_MID.test(role) ? 1.6 : 0));
}
const fameLv = x => { const i = I(); return i.stageOf ? i.stageOf(Math.max(x.fame || 0, x.infamy || 0)) : 0; };
// 장면의 판: 관아·저잣거리·강호. 무게가 다르다
function arena(P, txt, n) {
  if (R_GOV.test(txt) || (n && /관|위소|금의위|포쾌|포두/.test(`${n.org || ''}${n.role || ''}`))) return { k: '관', w: { art: 0.3, seat: 0.5, fame: 0.2 } };
  if (R_MARKET.test(txt)) return { k: '저자', w: { art: 0.45, seat: 0.2, fame: 0.35 } };
  return { k: '강호', w: { art: 0.65, seat: 0.12, fame: 0.23 } };
}
// 사람 하나의 힘: 경지 한 칸이 큰 도약이라 무공은 경지 값을 그대로 쓰고, 명성·직책은 같은 눈금(0~8)에 맞춘다
const powOf = (art, seat, fame, w) => w.art * art + w.seat * (seat * 8 / 6) + w.fame * (fame * 2);
const bucket = d => d <= -2.2 ? -2 : d <= -0.7 ? -1 : d < 0.7 ? 0 : d < 2.2 ? 1 : 2;
function tieOf(n) {
  const rs = n.rels || [], b = n.bond || 0;
  if (rs.some(r => KIN.includes(r))) return 2;
  if (rs.some(r => FOE.includes(r)) || b <= -40) return -2;
  if (b <= -10 || n.grudge) return -1;
  if (rs.some(r => NEAR.includes(r)) || b >= 30) return 1;
  return 0;
}
function eyesOf(P, txt) {
  if (/관아|포청|공당|무림맹|맹의|맹주 앞|대회장|비무대/.test(txt)) return 4;
  if (/사문|산문|본산|총단|총타|장로|동문|사형제|교단|산채 마당|본가|문파 안|연무장/.test(txt)) return 3;
  if (R_MARKET.test(txt)) return 2;
  if (/골목|뒷골목|뒷마당|창고|술집 뒤|담장|헛간|밤길|밤이/.test(txt)) return 1;
  if (/산길|숲|외딴|아무도|동굴|들판|단둘|폐가|벼랑|강가|나루/.test(txt)) return 0;
  const p = G.PLACES2 && G.PLACES2[P.place];
  return p && /성|현|진|도|부/.test(p.t || '') ? 2 : 1;
}
function stakeOf(txt) {
  if (/목숨|죽이|죽여|죽는|살려|숨이 붙|피를 흘|칼끝을 겨|생사|추살|추격|매복|암습/.test(txt)) return 4;
  if (/비급|보물|후계|장문|직위|자리를|영약|보검|명병|신물|금서|구결/.test(txt)) return 3;
  if (/아이|딸|아들|동생|누이|가족|인질|여인|사람을 데려|끌려|팔려/.test(txt)) return 2;
  if (/은자|냥|돈|빚|값|몫|물건|짐|표물|장부|세금|통행세|보따리/.test(txt)) return 1;
  return 0;
}
function faceOf(P) {
  const i = I(), m = P.member, f = m && i.facDef(m.fid);
  if (f && f.lad === 'demon') return '강자존';
  if ((i.isHead && i.isHead(P)) || (f && ['bandit', 'gang'].includes(f.lad) && (m.rank || 0) >= 2)) return (P.align || 0) < 0 || (f && f.t === '사') ? '위신' : '체면';
  if (f && f.t === '정' && ['sect', 'clan'].includes(f.lad)) return '체면';
  return null;
}
// q.who / q.npc 가운데 살아 있는 상대 하나. 없으면 null
SO.opp = q => { const n = q && (q.who && q.who.name ? q.who : q.npc && q.npc.name ? q.npc : null); return n && n.alive !== false ? n : null; };
SO.read = function (P, q) {
  const i = I(); if (!i || !q) return null;
  const n = SO.opp(q);
  const txt = plain(typeof q.text === 'string' ? q.text : '') + ' ' + plain(q.ask);
  const out = { n, txt, eyes: eyesOf(P, txt), stake: stakeOf(txt), face: faceOf(P), gap: null, real: null, tie: 0, back: { lv: 0, seen: true, name: null }, theyRead: null, arena: null };
  if (!n) return out;
  const ar = out.arena = arena(P, txt, n);
  let per = null; try { per = i.perceive ? i.perceive(P, n) : null; } catch (e) { per = null; }
  const meP = powOf(P.realm || 0, seatOf(P), fameLv(P), ar.w), nSeat = seatOfN(n), nFame = fameLv(n);
  const realN = powOf(n.realm || 0, nSeat, nFame, ar.w);
  out.real = bucket(meP - realN);
  // 무공은 읽은 만큼만 보인다. 직책·명성은 드러난 것이니 그대로 본다
  if (per && per.know != null) out.gap = bucket(meP - powOf(per.know, nSeat, nFame, ar.w));
  else if (ar.k === '관') out.gap = bucket(meP - powOf(P.realm || 0, nSeat, nFame, ar.w)); // 관아에서는 무공을 몰라도 자리로 견준다
  out.read = per ? per.level : 'unknown';
  // 성정이 가늠을 비튼다(2026-12-21 계획 4단계): 오만하면 나를 한 칸 높게, 겁 많으면 한 칸 낮게 본다. 냉정하면 읽은 만큼은 바로 본다
  const b = LIFE.BENT ? LIFE.BENT.of(P) : {}, hasT = x => (P.traits || []).some(y => y.n === x);
  out.bias = 0;
  if (out.gap != null) {
    if ((b.cold >= 60 || hasT('냉정')) && per && per.know != null) out.gap = out.real;
    else if (b.proud >= 60 || hasT('오만') || hasT('어린 고수의 오만')) out.bias = 1;
    else if (b.timid >= 60 || hasT('겁') || hasT('새가슴')) out.bias = -1;
    out.gap = Math.max(-2, Math.min(2, out.gap + out.bias));
  }
  out.tie = tieOf(n);
  // 상대 뒤: 소속의 크기. 이름을 드러낸 소속(n.org)은 보이고, 숨긴 뒷배는 학식·눈치가 받쳐야 보인다
  const f = n.fid != null ? i.facDef(n.fid) : null;
  if (f) {
    const lv = Math.min(4, (f.prestige || 1) + (['sect', 'demon'].includes(f.lad) && (f.prestige || 1) >= 3 ? 1 : 0));
    const seen = !!n.org || !!n.intel || hasT('의심') || b.sly >= 60 || i.baseOf(P, '학식') + i.baseOf(P, '수읽기') >= 220; // 의심 많은 사람은 숨은 뒷배부터 본다
    out.back = { lv, seen, name: f.n };
  } else if (n.org) out.back = { lv: 1, seen: true, name: n.org };
  // 서로 읽기: 상대는 내 명성과 겉모습으로 나를 본다
  const myFame = fameLv(P);
  out.theyRead = (P.realm || 0) > (n.realm || 0) && myFame <= 1 ? '얕봄' : (P.realm || 0) > (n.realm || 0) + 1 && myFame >= 2 ? '겁냄' : myFame >= 3 || (n.realm || 0) >= (P.realm || 0) ? '앎' : '얕봄';
  return out;
};
// 칸 열쇠: 강함|사이|뒤탈|걸린 것. 강함을 읽지 못하면 x
SO.cell = s => s ? `${s.gap == null ? 'x' : s.gap}|${s.tie}|${s.eyes}|${s.stake}` : null;
})(typeof window !== 'undefined' ? window : globalThis);
