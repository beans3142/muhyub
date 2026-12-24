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
  // 기질을 모르는 사람은 몸담은 세력의 기본 성품(설계 3.1: 소림 인선, 화산 강직, 흑수방 중용·반골, 마교 유아)에서, 그것도 없으면 이름으로 고르게 나눈다
  const FAC_NAT = { shaolin: '인선', potala: '인선', emei: '인선', huashan: '강직', wudang: '강직', namgung: '강직', tang: '중용', heishui: ['중용', '반골'], demon: '유아' };
  const KIND_NAT = { 불문: '인선', 문파: '강직', 세가: '중용', 방회: ['중용', '반골'], 녹림: '반골', 수채: '반골', 교: '유아', 관: '중용', 표국: '강직', 방: '중용', 상단: '중용', 연합: '중용', 암: '유아' };
  const NATS = ['강직', '인선', '중용', '반골', '유아'];
  const hashN = n => [...String((n && (n.name || n.id)) || '')].reduce((x, c) => x + c.charCodeAt(0), 0);
  B.nature = n => {
    if (!n) return '중용';
    if (NAT[n.temper]) return NAT[n.temper];
    const V = L.V3, fid = n.fid || (n.org && ((G.FACTIONS || []).find(f => f.n === n.org) || {}).id) || null;
    let d = fid && FAC_NAT[fid]; if (!d && fid && V) d = KIND_NAT[V.kindOf(fid)];
    if (Array.isArray(d)) d = d[hashN(n) % d.length];
    return d || NATS[hashN(n) % 5];
  };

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
  // 스승 카드(설계 5.4): 스승을 처음 모실 때 한 번, 경지는 말로, 자리·병기·성미를 한 문단으로 보여 준다
  const REALM_W = ['무공을 막 익혔다', '삼류의 손을 가졌다', '이류의 칼을 쓴다', '일류의 끝에 섰다', '검기를 다룬다', '초절정의 경지에 들었다', '화경에 닿았다', '천하를 다투는 경지다', '생사의 경계를 넘었다'];
  // 그 사람이 손에 익힌 무공 갈래(스승 카드의 병기 낱말과 같은 셈). 스승이 전하는 무공의 갈래를 맞추는 데 쓴다(engine/life.js teachFit, 원장 L-A379)
  const HAND_RK = [[/음공|금객|퉁소/, '음공'], [/권승|권사|주먹|장법|권법/, '권'], [/창/, '창'], [/검객|검사|검파|검문/, '검'], [/도객|도법/, '도'], [/암기|당가/, '암기'], [/독/, '독공'], [/곤|봉/, '봉']];
  B.handKind = function (P, n) { const rk = HAND_RK.find(([re]) => re.test(`${n.role || ''} ${n.org || ''}`)); if (rk) return rk[1]; if (L.QC && L.QC.foeW) { L.QC.foeW(P, n); return n.qtool || null; } return null; };
  B.teacherCard = function (P, n) {
    const i = I(), r = Math.max(0, Math.min(8, n.realm || 0)), role = n.role || '사람', seat = n.org && !role.includes(n.org) ? `${n.org}의 ${role}` : (n.role || '떠돌이 무인');
    const bat = w => { const c = String(w).charCodeAt(String(w).length - 1) - 0xac00; return c >= 0 && c < 11172 && c % 28 > 0; }, cop = w => w + (bat(w) ? '이다' : '다');
    const RW = [[/음공|금객|퉁소/, '소리'], [/권승|권사|주먹|장법|권법/, '주먹'], [/창/, '창'], [/검객|검사|검파|검문/, '검'], [/도객|도법/, '도'], [/암기|당가/, '암기'], [/독/, '독'], [/곤|봉/, '봉']], rw = RW.find(([re]) => re.test(`${n.role || ''} ${n.org || ''}`));
    const w = rw ? rw[1] : L.QC && L.QC.foeW ? L.QC.foeW(P, n) : '칼', adn = (L.TEMPER_ADN || {})[n.temper]; // 자리와 갈래가 병기를 정한다(권승이 칼을 쥐지 않게)
    const nat = { 강직: '말을 돌리지 않는다', 인선: '혼내도 끝에 밥은 챙긴다', 중용: '셈이 밝다', 반골: '윗사람 말을 곧이듣지 않는다', 유아: '제 이름 높은 것을 좋아한다' }[B.nature(n)];
    /* 별호로만 이름을 댄 사람은 별호로 부르고, 내 눈으로 가늠할 수 없는 경지는 숫자 매기듯 말하지 않는다(2026-12-16 정독: 「백발검선」이라 했는데 카드에 처음 보는 본명·초절정) */
    const near = ((P.log || []).slice(-2).flatMap(c => c.lines || []).slice(-10).map(l => String(l.t || '')).join(' ')), nm = n.epithet && near.includes(n.epithet) && !near.includes(n.name) ? `「${n.epithet}」` : n.name, rw2 = !n.org && r - (P.realm || 0) >= 2 ? '깊이를 가늠할 수 없다' : REALM_W[r]; /* 문파의 어른은 이름난 경지를 말하고, 숨어 사는 사람의 깊이는 내 눈으로 잴 수 없다 */
    return `${i.J(nm, '은는')} ${cop(seat)}. ${rw2}. 손에 익은 것은 ${cop(w)}. ${adn ? `${adn} 사람이고, ` : ''}${nat}.`;
  };
  // 이름표는 먼저 붙은 관계가 아니라 지금 가장 깊은 관계로 단다. 식구는 호칭으로, 떠난 소속의 동료는 「옛 동료」로(원장 L-A348)
  const REL_RANK = ['배우자', '아버지', '어머니', '형제자매', '자식', '정인', '혼약', '스승', '옛 스승', '의형제', '제자', '원수', '맞수', '사형', '사저', '사제', '사매', '벗', '마음에 둔 사람', '수하', '은인', '동료'];
  const rk = r => { const k = REL_RANK.indexOf(r); return k < 0 ? REL_RANK.length : k; };
  const relOf = (P, n) => {
    const r = (n.rels || []).filter(r => !['아는 사람', '단골', '가족'].includes(r)).sort((a, b) => rk(a) - rk(b))[0];
    if (!r) return '아는 사람';
    if (['배우자', '아버지', '어머니', '형제자매', '자식'].includes(r) && L.kinWord) return L.kinWord(P, n) || r;
    if (r === '동료' && !(P.member && n.fid && P.member.fid === n.fid)) return '옛 동료';
    return r;
  };
  // 사람 칸의 한 줄: 「사형 아무개를 찾아간다」, 원수는 「원수 아무개와 결판을 짓는다」
  B.label = (P, n) => has(n, ['원수']) ? `원수 ${I().J(n.name, '과와')} 끝을 본다` : `${relOf(P, n) === '아는 사람' ? '' : relOf(P, n) + ' '}${I().J(n.name, '을를')} 찾아간다`;

  // 사람 칸: 사람을 고르면 그 관계의 동사 표가 열린다
  B.personGo = function* (P) {
    const i = I(), ppl = B.people(P); if (!ppl.length) return false;
    const ch = yield { ask: '찾아갈 사람', _menu: 1, text: '누구를 찾아갈까.', month: P.month, options: ppl.map(n => [`${n.name} · ${relOf(P, n)}`, L.REL && L.REL.attitude ? L.REL.attitude(P, n) : '']).concat([['그만둔다', '']]) };
    const n = ppl[ch]; if (!n) { i.say(P, '▸ 그만두었다', 'pick', P.month); return true; }
    P.rpWant = n.id; yield* L.RP.visitNow(P);
    return true;
  };
})(typeof window !== 'undefined' ? window : globalThis);
