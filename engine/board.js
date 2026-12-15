// 상시 행동판(v3 설계 4장): 「이번 달 할 일」을 네 칸(사람·소속·나·세상)으로 나눈다. 칸을 고르는 일은 engine/life.js opportunity가 하고,
// 이 파일은 사람 칸과 사람에 대한 판단(성품 다섯, 관계 단계, 첫인사)을 맡는다.
// 동사 표는 하나다: engine/rapport.js의 ACTS(관계마다 다른 동사)와 FOE_ACTS(원수에게만 있는 동사). 행동판은 사람을 고른 뒤 그 표를 연다(RP.visitNow).
// 배역은 V3.castWhy, 처지는 V3.canGo를 거친다(engine/v3core.js).
(function (G) {
  const L = G.LIFE, B = L.BOARD = {};
  const I = () => L._in;
  const has = (n, rs) => (n.rels || []).some(r => rs.includes(r));

  // 성품 다섯(설계 3.1): 기질(temper) 열둘을 강직·인선·중용·반골·유아로 묶는다
  const NAT = { '고집이 세다': '강직', '무뚝뚝하다': '강직', '의리가 있다': '강직', '다정하다': '인선', '수줍음이 많다': '인선', '속이 깊다': '인선', '쾌활하다': '중용', '짓궂다': '반골', '당차다': '반골', '욕심이 많다': '유아', '허영심이 있다': '유아', '차갑다': '유아' };
  B.nature = n => NAT[n && n.temper] || '중용';

  // 관계 단계(설계 3.2): 정(bond)으로 읽는다. 원수는 늘 냉담
  B.stage = n => { if (has(n, ['원수', '숙적'])) return '냉담'; const b = n.bond || 0; return b >= 70 ? '지기' : b >= 40 ? '가까움' : b >= 10 ? '아는 사이' : b > -20 ? '서먹함' : '냉담'; };

  // 첫인사(설계 5.2): 관계 단계 × 성품으로 한 줄. 찾아간 장면 머리에 한 번 쓴다
  const GREET = {
    지기: { 강직: '{n}이 고개를 끄덕이며 자리를 내주었다.', 인선: '{n}이 반가운 얼굴로 손부터 잡았다.', 중용: '{n}이 웃으며 차부터 따랐다.', 반골: '{n}이 어깨를 툭 치며 반말로 맞았다.', 유아: '{n}이 거드름을 피우면서도 윗자리를 비켜 주었다.' },
    가까움: { 강직: '{n}이 짧게 목례했다.', 인선: '{n}이 반갑게 맞았다.', 중용: '{n}이 하던 일을 내려놓고 마주 앉았다.', 반골: '{n}이 씩 웃으며 웬일이냐고 물었다.', 유아: '{n}이 턱짓으로 앉으라 했다.' },
    '아는 사이': { 강직: '{n}이 격식을 갖춰 인사했다.', 인선: '{n}이 조심스레 맞았다.', 중용: '{n}이 무슨 일인지 먼저 물었다.', 반골: '{n}이 심드렁하게 고개만 들었다.', 유아: '{n}이 나를 위아래로 훑어보았다.' },
    서먹함: { 강직: '{n}이 목례만 하고 말을 아꼈다.', 인선: '{n}이 어색하게 웃었다.', 중용: '{n}이 용건부터 말하라 했다.', 반골: '{n}이 대꾸 없이 딴청을 피웠다.', 유아: '{n}이 코웃음을 쳤다.' },
    냉담: { 강직: '{n}이 굳은 얼굴로 문간을 막아섰다.', 인선: '{n}이 눈을 피했다.', 중용: '{n}이 할 말이 있으면 짧게 하라 했다.', 반골: '{n}이 무슨 낯으로 왔느냐며 비웃었다.', 유아: '{n}이 하인을 시켜 나를 내보내려 했다.' },
  };
  B.greet = (P, n, nm) => { nm = nm || n.name; return GREET[B.stage(n)][B.nature(n)].split('{n}이').join(I().J(nm, '이가')); };

  // 사람 칸에 오르는 사람: 찾아갈 수 있는 사람(RP.canVisit)과 맞설 수 있는 원수(RP.canFace). 올해 찾아갈 걸음이 남았을 때만
  B.people = function (P) {
    const RP = L.RP; if (!RP || !RP.visitsLeft(P)) return [];
    const w = n => Math.abs(n.bond || 0) + (has(n, ['스승', '사부', '배우자', '정인', '의형제', '제자']) ? 30 : 0) + (has(n, ['원수']) ? 25 : 0) + ((n.owe || 0) + (n.iowe || 0)) * 8;
    const loose = n => (n.rels || []).every(r => ['아는 사람', '제안자', '단골', '친척'].includes(r));
    return (P.bonds || []).filter(n => (RP.canVisit(P, n) || RP.canFace(P, n)) && !(loose(n) && (n.bond || 0) < 40)).sort((a, b) => w(b) - w(a)).slice(0, 4);
  };
  const relOf = n => (n.rels || []).find(r => !['아는 사람', '단골', '가족'].includes(r)) || '아는 사람';
  // 사람 칸의 한 줄: 「사형 아무개를 찾아간다」, 원수는 「원수 아무개와 결판을 짓는다」
  B.label = (P, n) => has(n, ['원수']) ? `원수 ${I().J(n.name, '과와')} 끝을 본다` : `${relOf(n) === '아는 사람' ? '' : relOf(n) + ' '}${I().J(n.name, '을를')} 찾아간다`;

  // 사람 칸: 사람을 고르면 그 관계의 동사 표가 열린다
  B.personGo = function* (P) {
    const i = I(), ppl = B.people(P); if (!ppl.length) return false;
    const ch = yield { ask: '찾아갈 사람', text: '누구를 찾아갈까.', month: P.month, options: ppl.map(n => [`${n.name} · ${relOf(n)}`, L.REL && L.REL.attitude ? L.REL.attitude(P, n) : '']).concat([['그만둔다', '']]) };
    const n = ppl[ch]; if (!n) { i.say(P, '▸ 그만두었다', 'pick', P.month); return true; }
    P.rpWant = n.id; yield* L.RP.visitNow(P);
    return true;
  };
})(typeof window !== 'undefined' ? window : globalThis);
