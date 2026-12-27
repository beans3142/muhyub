// 말씨 체계(2026-12-03 피드백): 누가 누구에게 어떤 말씨로 말하는가.
// 사람의 말은 어디서 지어졌든 마지막에 여기를 지난다. 화자와 나 사이의 나이·문파 직책·사승·혈연·신분·명성·
// 호감·적대·성별·내 직위로 말단계(합쇼·해요·하오·하게·해·해라)와 호칭을 정하고, 문장 끝 어미와 인칭을 그 단계로 고친다.
// 성정 12가지는 말버릇(말머리·말꼬리·더듬음·말 줄임)으로 드러난다.
(function () {
const SP = LIFE.SP = {};
const I = () => LIFE._in;

// ---------- 한글 낱자 ----------
const H0 = 0xAC00;
const isH = ch => { const c = ch && ch.charCodeAt(0); return c >= 0xAC00 && c <= 0xD7A3; };
const dec = ch => { const c = ch.charCodeAt(0) - H0; return { L: Math.floor(c / 588), V: Math.floor((c % 588) / 28), T: c % 28 }; };
const com = (L, V, T) => String.fromCharCode(H0 + L * 588 + V * 28 + (T || 0));
const lastCh = s => s[s.length - 1];
const Tof = s => { const ch = lastCh(s || ''); return ch && isH(ch) ? dec(ch).T : -1; };
const setT = (s, T) => { if (!s || !isH(lastCh(s))) return s || ''; const d = dec(lastCh(s)); return s.slice(0, -1) + com(d.L, d.V, T); };
const setV = (s, V) => { if (!s || !isH(lastCh(s))) return s || ''; const d = dec(lastCh(s)); return s.slice(0, -1) + com(d.L, V, d.T); };
const bat = s => Tof(s) > 0;
const T_N = 4, T_L = 8, T_B = 17, T_SS = 20;

// ---------- 낱말 갈래 ----------
const LSTEM = new Set('알 놀 만들 열 팔 울 걸 들 벌 빌 불 풀 멀 길 힘들 달 졸 떨 말 밀 끌 깔 낯설 거칠 털 흔들 어질 베풀 이끌 둥글 시들 서툴 들이밀 내밀 떠들 거들 매달 끌어들 몰아붙이'.split(' '));
const LSTEM2 = new Set('살 머물 놀 만들 알 울 열 팔 썰'.split(' '));
const DIRR = new Set('듣 묻 걷 깨닫 싣 붇 긷'.split(' '));
const SIRR = new Set('낫 짓 붓 잇 젓'.split(' '));
const HIRR = { 그렇: '그래', 이렇: '이래', 저렇: '저래', 어떻: '어때', 파랗: '파래', 하얗: '하얘', 노랗: '노래', 빨갛: '빨개', 까맣: '까매' };
const HINV = Object.fromEntries(Object.entries(HIRR).map(([a, b]) => [b, a]));
const BIRR_RE = /(럽|롭|겁|섭|깝|갑|맙|춥|덥|쉽|렵|엽|볍|밉|곱|돕|눕|줍|답|겹|립)$/;
const BREG = new Set('잡 입 씹 업 접 뽑 굽히 좁 넓 밟'.split(' '));
const EU = new Set('크 쓰 뜨 끄 트 아프 바쁘 기쁘 슬프 예쁘 나쁘 고프 배고프 모으 담그 잠그 따르 치르 들르 미쁘 서글프'.split(' '));
const ADJ = new Set(('싶 좋 싫 높 낮 많 적 작 넓 좁 깊 얕 같 괜찮 젊 밝 맑 짧 길 멀 가늘 달 춥 덥 어렵 쉽 고맙 반갑 무섭 가깝 아름답 즐겁 괴롭 귀엽 무겁 가볍 두렵 부끄럽 놀랍 아깝 더럽 시끄럽 외롭 서럽 그립 밉 곱 ' +
  '그렇 이렇 저렇 어떻 늦 굳 옳 낫 없 있 재밌 맛있 맛없 멋있 크 아프 바쁘 기쁘 슬프 예쁘 나쁘 고프 배고프 다르 빠르 이르 느리 짜 비싸 싸 차 세 흐리 어리 드물 무르 게으르 서투르 서툴 낯설 거칠 둥글 ' +
  '미안하 강하 약하 대단하 조용하 피곤하 중요하 귀하 편하 깨끗하 시원하 분명하 당연하 이상하 훌륭하 충분하 필요하 가능하 위험하 확실하 따뜻하 심하 급하 착하 똑똑하 부족하 행복하 불쌍하 궁금하 ' +
  '가엾 가여우 섭섭하 서운하 든든하 대견하 기특하 수상하 만만하 막막하 무사하 무탈하 고단하 한가하 넉넉하 가난하 비슷하 독하 매정하 다정하 냉정하 건강하 멀쩡하 창백하 핼쑥하 훤하 반반하 ' +
  '아니 맞 그만하 어색하 미련하 우습 우스꽝스럽 자랑스럽 걱정스럽 사랑스럽 고약하 지독하 끈질기 질기 영리하 순하 정정하').split(' '));
const bIrr = st => BIRR_RE.test(st) && !BREG.has(st) && (ADJ.has(st) || /(돕|눕|줍|굽|럽|롭|답)$/.test(st));
const isAdj = st => { const w = (String(st).match(/[가-힣]+$/) || [st])[0]; return w !== st ? isAdj0(w) : isAdj0(st); }; /* 「…고맙소」의 줄기가 「…고맙」이라 형용사로 못 알아보고 「고맙는다」가 되었다(2026-12-09 QA) */
const isAdj0 = st => ADJ.has(st) || /(스럽|롭|답)$/.test(st) || /(있|없)$/.test(st);
// 받침 없는 말로 끝나는 이름씨(이다가 '다·야·요'로 줄어드는 것)
const VN = /(^|[\s])(거|뭐|누구|나|너|저|여기|거기|저기|어디|번째|째|차례|사이|자리|도리|처지|마찬가지|이야기|얘기|하나|바보|친구|식구|형제|동무|사내|어미|아비|부모|아이|애|꼬마|사부|제자|노릇거리|소리|짓거리|머저리|나그네|사나이|탓이|따위|시체|차|때|건데|건|그거|이거|저거|아니)$/;
const PRO1 = N => !/거$/.test(N);
const VNW = w => /(거|뭐|누구|여기|거기|저기|어디|째|차례|사이|자리|도리|처지|가지|이야기|얘기|하나|바보|친구|식구|형제|동무|사내|어미|아비|부모|아이|꼬마|사부|제자|소리|따위|나그네|사나이|약재|재료|하수오|보배|비녀|노자|나리|아씨|거지|선비|과부|사위|며느리|기녀|주모|부부|머리|다리|허리|자리|고기|나무|바위|무리|패거리|우리)$/.test(w) || /^(너|저|애|차|때|그거|이거|저거|아니)$/ /* 「납니다」는 거의 늘 「나다(생기다)」다: 「소문 납니다」가 「소문 나다」로 내려갔다(2026-12-16 1배 QA) */.test(w);
const NOUN_END = /^(제자|남자|여자|의자|사자|왕자|공자|부자|혼자|행자|사부자|아마|마마|언니|어머니|할머니|오라버니|가지|마찬가지|아버지|할아버지|바지|처지|각오|하나|여기|저기|거기|누나|이게|그게|모자|과자|글자|팔자|숫자|그자|이자|저자|자|낭자|소저|도사|대사|형님|사형|사제|사매|사저|노부|소생|본좌)$/;

// ---------- 활용 ----------
function cls(st) {
  if (!st) return 'x';
  if (/하$/.test(st)) return 'ha';
  const T = Tof(st);
  if (T === 0) { if (/르$/.test(st) && st.length >= 2 && !/(따르|치르|들르)$/.test(st)) return 'reu'; return dec(lastCh(st)).V === 18 ? 'eu' : 'v'; }
  if (T === T_L) return 'l';
  if (T === T_B && BIRR_RE.test(st) && !BREG.has(st)) return 'b';
  if (T === 7 && DIRR.has(st)) return 'd';
  if (T === 19 && SIRR.has(st)) return 's';
  if (T === 27 && HIRR[st]) return 'h';
  return 'c';
}
const yang = ch => { const V = dec(ch).V; return V === 0 || V === 8 || V === 2; };
// 아/어 꼴(해체의 바탕)
function inf(st) {
  const k = cls(st), ch = lastCh(st);
  if (k === 'ha') return st.slice(0, -1) + '해';
  if (k === 'h') return HIRR[st];
  if (k === 'b') { const b = setT(st, 0); return /(돕|곱)$/.test(st) ? b + '와' : b + '워'; }
  if (k === 'd') return setT(st, T_L) + (yang(ch) ? '아' : '어');
  if (k === 's') return setT(st, 0) + (yang(ch) ? '아' : '어');
  if (k === 'reu') { const pre = st.slice(0, -1), p = lastCh(pre), y = yang(p); return pre.slice(0, -1) + setT(p, T_L) + (y ? '라' : '러'); }
  if (k === 'eu') { const d = dec(ch); if (st.length === 1) return com(d.L, 4, 0); const y = yang(st[st.length - 2]); return st.slice(0, -1) + com(d.L, y ? 0 : 4, 0); }
  if (k === 'v') {
    const d = dec(ch), M = { 8: 9, 13: 14, 11: 10, 20: 6 };
    if (M[d.V] != null) return st.slice(0, -1) + com(d.L, M[d.V], 0);
    if (d.V === 16 || d.V === 19) return st + '어';
    return st;
  }
  // 받침 있는 말: 지난 일(ㅆ)·겠은 늘 '어'
  if (Tof(st) === T_SS && st !== '있' && !/있$/.test(st)) return st + '어';
  return st + (yang(ch) ? '아' : '어');
}
// '으'가 붙는 자리의 바탕
function euBase(st) {
  const k = cls(st);
  if (k === 'b') { const b = setT(st, 0); return b + '우'; }
  if (k === 'd') return setT(st, T_L) + '으';
  if (k === 's') return setT(st, 0) + '으';
  if (k === 'h') return setT(st, 0);
  if (k === 'c') return st + '으';
  return st; // 홀소리·ㄹ
}
const dropL = st => (cls(st) === 'l' ? setT(st, 0) : st);
// '(으)시·(으)세요·(으)마' 같은 뒷말
function withEu(st, suf) { const k = cls(st); if (k === 'l') return (/^[시세십]|^ㅂ/.test(suf) ? setT(st, 0) : st) + suf; return euBase(st) + suf; }
// ㄴ·ㅂ·ㄹ 받침을 붙인다(한다·합니다·할게)
function addT(st, T) { const k = cls(st); if (k === 'l') return T === T_L ? st : setT(setT(st, 0), T); const b = euBase(st); return setT(b, T); }

// 높임(-시-): 지난 일이면 바탕을 되살려 '셨'으로
function dePast(st) {
  if (Tof(st) !== T_SS || /있$/.test(st)) return null;
  const pre = st.slice(0, -1), d = dec(lastCh(st));
  if (/[었았였]$/.test(st) && pre) return /였$/.test(st) ? pre + '이' : pre;
  if (st.endsWith('했')) return pre + '하';
  const M = { 9: 8, 14: 13, 10: 11, 6: 20 };
  if (d.V === 14 && d.L === 11 && pre && bIrr(setT(pre, T_B))) return setT(pre, T_B); // 고마웠
  if (M[d.V] != null) return pre + com(d.L, M[d.V], 0);
  return pre + com(d.L, d.V, 0);
}
function honor(a) {
  if (a.cop || a.hon || !a.stem || /(시|셨|시겠|계시|드시|주무시|세)$/.test(a.stem)) return a;
  if (/겠$/.test(a.stem)) { const b = a.stem.slice(0, -1); return b ? Object.assign({}, a, { stem: withEu(b, '시겠'), hon: 1 }) : a; }
  if (Tof(a.stem) === T_SS && !/있$/.test(a.stem)) { const b = dePast(a.stem); return b ? Object.assign({}, a, { stem: withEu(b, '셨'), hon: 1, act: false }) : a; }
  if (a.stem === '있') return Object.assign({}, a, { stem: '계시', hon: 1, act: true });
  if (a.stem === '먹') return Object.assign({}, a, { stem: '드시', hon: 1 });
  if (a.stem === '자' && a.act) return Object.assign({}, a, { stem: '주무시', hon: 1 });
  return Object.assign({}, a, { stem: withEu(a.stem, '시'), hon: 1 });
}

// 손윗사람 말(뵙다·드리다·여쭈다·계시다·-시-)을 반말·하게로 내릴 때 쓰는 바탕
function plainStem(a) {
  if (!a || a.cop || !a.stem) return a;
  let st = a.stem;
  const D = [[/뵙$/, '보'], [/뵙겠$/, '보겠'], [/드리$/, '주'], [/드리겠$/, '주겠'], [/여쭈$/, '묻'], [/여쭙$/, '묻'], [/계시$/, '있'], [/계셨$/, '있었'], [/주무시$/, '자'], [/드시$/, '먹'], [/말씀하$/, '말하'], [/말씀드리$/, '말하']];
  for (const [re, to] of D) if (re.test(st)) { st = st.replace(re, to); return Object.assign({}, a, { stem: st }, /(있|없)$/.test(st) ? { act: false } : {}); } /* 계시→있은 '있는다'가 아니라 '있다'(2026-12-08 UI QA) */
  if (/(모|마)(시겠|셨|시)$/.test(st)) return a; // 모시다·마시다의 '시'는 높임이 아니다
  if (/셨$/.test(st)) { const b = st.slice(0, -1) + '시', base = b.replace(/으?시$/, ''); if (base) return Object.assign({}, a, { stem: setT(inf(base), T_SS) }); }
  if (/(으)?시겠$/.test(st)) { let b = st.replace(/(으)?시겠$/, ''); const bl = b && isH(lastCh(b)) && Tof(b) === 0 ? setT(b, T_L) : null; if (bl && LSTEM2.has(bl)) b = bl; return Object.assign({}, a, { stem: b + '겠' }); } /* 아시겠 → 알겠 */
  /* 높임 '-시-'만 남은 줄기(머무시·가시·앉으시)는 반말·하게에서 뗀다. ㄹ 줄기는 ㄹ을 되살린다(2026-12-08 QA: '혹시 이 근처에 머무셔?') */
  if (/시$/.test(st) && !/(^|모|마|부|가르|시)시$/.test(st) && st.length >= 2) {
    let b = st.replace(/으시$/, '').replace(/시$/, '');
    if (b && isH(lastCh(b))) { const bl = Tof(b) === 0 ? setT(b, T_L) : null; if (bl && LSTEM2.has(bl)) b = bl === '머물' ? '머무르' : bl; return Object.assign({}, a, { stem: b }); }
  }
  return a;
}
// ---------- 어미 짓기 ----------
const EXCL = { hapsyo: '군요', haeyo: '군요', hao: '구려', hage: '구먼', hae: '구나', haera: '구나' };
function render(a, reg) {
  const st = a.stem;
  if (a.cop) {
    const N = a.noun, b = bat(N);
    if (N === '아니' || / 아니$/.test(N)) { if (reg === 'haeyo') return N + '에요'; if (reg === 'hao') return N + '오'; if (reg === 'hage') return N.slice(0, -1) + (a.mood === 'q' ? '닌가' : '닐세'); }
    switch (a.mood) {
      case 'q': return { hapsyo: b || PRO1(N) ? N + '입니까' : setT(N, T_B) + '니까', haeyo: N + (b ? '이에요' : '예요'), hao: N + (b ? '이오' : '요'), hage: N + '인가', hae: N + (b ? '이야' : '야'), haera: N + (b ? '이냐' : '냐') }[reg];
      case 'excl': return N + (b ? '이' : '') + EXCL[reg];
      case 'soft': if (reg === 'hao') return N + (b ? '이오' : '요'); return N + (b ? '이' : '') + (/^(hapsyo|haeyo)$/.test(reg) ? '지요' : '지');
      case 'rec': return N + (b ? '이' : '') + { hapsyo: '더군요', haeyo: '더라고요', hao: '더구려', hage: '더구먼', hae: '더라', haera: '더라' }[reg];
      default: return { hapsyo: b || PRO1(N) ? N + '입니다' : setT(N, T_B) + '니다', haeyo: N + (b ? '이에요' : '예요'), hao: N + (b ? '이오' : '요'), hage: N + '일세', hae: N + (b ? '이야' : '야'), haera: N + (b ? '이다' : '다') }[reg];
    }
  }
  const k = cls(st), vowelish = k === 'v' || k === 'ha' || k === 'eu' || k === 'reu';
  const consOf = s => s + '습니다';
  switch (a.mood) {
    case 'decl': case 'q': {
      const q = a.mood === 'q';
      if (reg === 'hapsyo') return (vowelish || k === 'l' ? addT(st, T_B) + '니' : st + '습니') + (q ? '까' : '다');
      if (/(^|\s|[가-힣])아니$/.test(st) && /아니$/.test(st) && (reg === 'haeyo' || reg === 'hae')) return st + (reg === 'haeyo' ? '에요' : '야'); /* 아니다: 아녀요·아녀가 아니라 아니에요·아니야 */
      if (reg === 'haeyo') return a.hon && /시$/.test(st) ? st.slice(0, -1) + '세요' : inf(st) + '요';
      if (reg === 'hao') return vowelish ? st + '오' : k === 'l' ? setT(st, 0) + '오' : st + '소';
      if (reg === 'hage') { if (!q) return dropL(st) + '네'; return a.act || Tof(st) === T_SS || /(있|없|겠)$/.test(st) || a.hon ? dropL(st) + '나' : addT(st, T_N) + '가'; }
      if (reg === 'hae') return inf(st);
      if (q) return a.act || Tof(st) === T_SS || /(있|없|겠)$/.test(st) ? dropL(st) + '느냐' : withEu(st, '냐').replace(/으냐$/, k === 'c' || k === 'b' || k === 'd' || k === 's' ? '으냐' : '냐');
      return a.act ? (vowelish || k === 'l' ? addT(st, T_N) + '다' : st + '는다') : st + '다';
    }
    case 'imp': {
      if (POLITE.has(reg) || reg === 'hao') { const HX = { 먹: '드', 있: '계', 말하: '말씀하' }; if (HX[st]) return render(Object.assign({}, a, { stem: HX[st] }), reg); }
      if (a.neg) return { hapsyo: '마십시오', haeyo: '마세요', hao: '마시오', hage: '말게', hae: '마', haera: '마라' }[reg];
      if (reg === 'hapsyo') return withEu(st, '십시오');
      if (reg === 'haeyo') return withEu(st, '세요');
      if (reg === 'hao') return withEu(st, '시오');
      if (reg === 'hage') return st + '게';
      if (reg === 'hae') return inf(st);
      return inf(st) + '라';
    }
    case 'prop': {
      if (reg === 'hapsyo' || reg === 'haeyo') return st + '지요';
      if (reg === 'hao') return addT(st, T_B) + '시다';
      if (reg === 'hage') return withEu(st, '세').replace(/으세$/, '으세');
      return st + '자';
    }
    case 'excl': case 'ne': {
      if (a.mood === 'ne' && (reg === 'hage' || reg === 'hae')) return dropL(st) + '네';
      if (a.mood === 'ne' && reg === 'haeyo') return dropL(st) + '네요';
      return (a.act ? dropL(st) + '는' : st) + EXCL[reg];
    }
    case 'prom': {
      if (reg === 'hapsyo') return st + '겠습니다';
      if (reg === 'haeyo') return addT(st, T_L) + '게요';
      if (reg === 'hao') return st + '겠소';
      if (reg === 'hage') return st + '겠네';
      if (reg === 'hae') return addT(st, T_L) + '게';
      return withEu(st, '마');
    }
    case 'soft': if (reg === 'hao') return render(Object.assign({}, a, { mood: a.q ? 'q' : 'decl' }), 'hao'); return st + (/^(hapsyo|haeyo)$/.test(reg) ? '지요' : '지');
    case 'rec': return st + { hapsyo: '더군요', haeyo: '더라고요', hao: '더구려', hage: '더구먼', hae: '더라', haera: '더라' }[reg];
    case 'recq': return st + { hapsyo: '던가요', haeyo: '던가요', hao: '던가', hage: '던가', hae: '던', haera: '더냐' }[reg]; // 본 일을 묻는 말('뭘 물어보더냐?')(2026-12-08 UI QA: 물어보더세요)
    case 'jana': return st + { hapsyo: '지 않습니까', haeyo: '잖아요', hao: '잖소', hage: '지 않나', hae: '잖아', haera: '잖느냐' }[reg];
    case 'tail': return a.raw + (/^(hapsyo|haeyo|hao)$/.test(reg) ? '요' : '');
  }
  return null;
}

// ---------- 어미 읽기: 마지막 낱말 → {바탕, 갈래, 말투} ----------
const restoreL = s => (!Tof(s) && LSTEM.has(setT(s, T_L)) ? setT(s, T_L) : s); // 받침 있는 줄기(먹·않)는 ㄹ 탈락이 아니다(2026-12-04 QA: 먹느냐→머오)
function deInf(x) {
  if (!x) return null;
  if (HINV[x.slice(-2)]) return x.length > 2 && x.slice(-2) === '이래' ? null : x.slice(0, -2) + HINV[x.slice(-2)]; /* '산적이래'는 이렇+어가 아니라 '산적이라고 해'다(2026-12-08 UI QA: '산적이렇어요') */
  if (HINV[x.slice(-1)] && x.length >= 1 && /^(그래|이래|저래|어때)$/.test(x.slice(-2))) return null;
  if (x.endsWith('해')) return x.slice(0, -1) + '하';
  const ch = lastCh(x); if (!isH(ch)) return null;
  const d = dec(ch), pre = x.slice(0, -1);
  if (d.T) return null;
  if ((ch === '어' || ch === '아') && pre) {
    if (Tof(pre) === T_SS) return pre;
    if (Tof(pre) > 0) return pre;
    return null;
  }
  if (d.V === 14 && d.L === 11 && pre && bIrr(setT(pre, T_B))) return setT(pre, T_B); // 고마워·추워
  if (d.V === 9 && d.L === 11 && pre && /(돕|곱)$/.test(setT(pre, T_B))) return setT(pre, T_B); // 도와
  if ((ch === '라' || ch === '러') && pre && Tof(pre) === T_L) return setT(pre, 0) + '르';
  const M = { 9: 8, 14: 13, 10: 11, 6: 20 };
  if (M[d.V] != null) return pre + com(d.L, M[d.V], 0);
  if (d.V === 0 || d.V === 4) { const e = pre + com(d.L, 18, 0); if (EU.has(e)) return e; }
  if (d.V === 1 && HINV[ch]) return pre + HINV[ch];
  if (/(까|지|데|래|대|고|게|든|며|면|니|냐|도|라|요|네|다|야|죠|마)$/.test(x)) return null;
  if (/[가나]$/.test(x) && pre && Tof(pre) === T_N) return null;
  return x;
}
function parse(w, q, prevW) {
  if (!w || !isH(lastCh(w))) return null;
  if (/^(우와+|와+|오+|어+|에이|흥|쳇|칫|아이고|어이쿠|어머|세상에|허|허허|하하|호호|헤헤|흐흐|에헤|저런|이런|맙소사|옳지|좋아|됐다|그래|네|예|응|어휴|휴|으악|아야|앗|엥|헉|쉿|음|흠|글쎄)$/.test(w)) return null;
  // 부르는 말(도둑놈아·이 녀석아·얘야)과 되묻는 말(뭐라·뭐라고)은 술어가 아니다(2026-12-04 QA: 뭐라?→무게?, 이 도둑놈아!→도둑놈으시오)
  if (/(놈|녀석|자식|년|새끼|것|놈들|녀석들|양반|사람|친구|아이|얘|형씨|영감|노인|할멈|아저씨|아줌마|도련님|아가씨|선생|대협)(아|야|들아)$/.test(w) || /^(뭐라|뭐라고|뭐랬|뭐요|뭐야|누구라|어째서|어찌)$/.test(w)) return null;
  let m;
  const C = (noun, mood, reg) => (noun ? { cop: true, noun, mood, reg } : null);
  // 이다(이름씨 + 이다)
  if ((m = w.match(/^(.+)입니다$/))) return C(m[1], 'decl', 'hapsyo');
  if ((m = w.match(/^(.+)입니까$/))) return C(m[1], 'q', 'hapsyo');
  if ((m = w.match(/^(.+[^이])이에요$/)) && bat(m[1])) return C(m[1], q ? 'q' : 'decl', 'haeyo');
  if ((m = w.match(/^(.+)예요$/)) && !bat(m[1])) return C(m[1], q ? 'q' : 'decl', 'haeyo');
  if ((m = w.match(/^(.+)이(로)?군요$/)) && bat(m[1])) return C(m[1], 'excl', 'haeyo');
  if ((m = w.match(/^(.+)이(로)?구려$/)) && bat(m[1])) return C(m[1], 'excl', 'hao');
  if ((m = w.match(/^(.+)이(로)?구나$/)) && bat(m[1])) return C(m[1], 'excl', 'haera');
  if ((m = w.match(/^(.+)이로군$/)) && bat(m[1])) return C(m[1], 'excl', 'hae');
  if ((m = w.match(/^(.+)로구나$/)) && !bat(m[1])) return C(m[1], 'excl', 'haera');
  if ((m = w.match(/^(.+)로군$/)) && !bat(m[1])) return C(m[1], 'excl', 'hae');
  if ((m = w.match(/^(.+)이오$/)) && bat(m[1])) return C(m[1], q ? 'q' : 'decl', 'hao');
  if ((m = w.match(/^(.+)일세$/)) && bat(m[1])) return C(m[1], 'decl', 'hage');
  if ((m = w.match(/^(.+)인가$/)) && bat(m[1]) && q) return C(m[1], 'q', 'hage');
  if ((m = w.match(/^(.+)이야$/)) && bat(m[1])) return C(m[1], q ? 'q' : 'decl', 'hae');
  if ((m = w.match(/^(.+)이다$/)) && bat(m[1])) return C(m[1], 'decl', 'haera');
  if ((m = w.match(/^(.+)이냐$/)) && bat(m[1])) return C(m[1], 'q', 'haera');
  if ((m = w.match(/^(.+)이지(요)?$/)) && bat(m[1]) && !NOUN_END.test(w)) return C(m[1], 'soft', m[2] ? 'haeyo' : 'hae');
  if ((m = w.match(/^(.+)이더(라|군)$/)) && bat(m[1])) return C(m[1], 'rec', 'hae');
  if ((m = w.match(/^(.+)(다|야|요|냐|구나|구려|군요)$/)) && VNW(m[1])) return C(m[1], m[2] === '냐' || q ? 'q' : /구|군/.test(m[2]) ? 'excl' : 'decl', { 다: 'haera', 야: 'hae', 요: 'hao', 냐: 'haera', 구나: 'haera', 구려: 'hao', 군요: 'haeyo' }[m[2]]);
  if (NOUN_END.test(w)) return null;
  const A = (stem, mood, reg, act, ext) => (stem ? Object.assign({ stem, mood, reg, act: !!act }, ext || {}) : null);
  // 합쇼
  // 움직씨만 해라체에서 '-는다/-ㄴ다'가 된다. 그림씨(느리다·좋다)·지난 일(했)·겠은 바탕형 그대로
  const actOf = st => !isAdj(st) && Tof(st) !== T_SS && !/겠$/.test(st);
  if ((m = w.match(/^(.+)습니(다|까)$/))) return A(m[1], m[2] === '까' ? 'q' : 'decl', 'hapsyo', actOf(m[1]));
  if ((m = w.match(/^(.+)니(다|까)$/)) && Tof(m[1]) === T_B && VNW(setT(m[1], 0))) return C(setT(m[1], 0), m[2] === '까' ? 'q' : 'decl', 'hapsyo');
  if ((m = w.match(/^(.+)니(다|까)$/)) && Tof(m[1]) === T_B) { const st = restoreL(setT(m[1], 0)); return A(st, m[2] === '까' ? 'q' : 'decl', 'hapsyo', actOf(st)); }
  const euStrip = (p, sfx) => { if (!p) return null; if (/우$/.test(p) && BIRR_RE.test(setT(p.slice(0, -1) + p.slice(-1), 0) + '') && false) return null; if (p.endsWith('으')) return p.slice(0, -1); if (p.length > 1 && p.endsWith('우') && BIRR_RE.test(setT(p.slice(0, -1), T_B) || '')) return setT(p.slice(0, -1), T_B); return LSTEM.has(setT(p, T_L)) && sfx ? setT(p, T_L) : p; };
  if ((m = w.match(/^(.+?)십시오$/))) return /^마$/.test(m[1]) || /\s마$/.test(m[1]) ? A('말', 'imp', 'hapsyo', true, { neg: true }) : A(euStrip(m[1], 1), 'imp', 'hapsyo', true);
  if ((m = w.match(/^(.+?)시지요$/))) return /(^|\s)마$/.test(m[1]) || m[1] === '마' ? A('말', 'imp', 'hapsyo', true, { neg: true }) : A(euStrip(m[1], 1), 'imp', 'hapsyo', true);
  if ((m = w.match(/^(.*)계세요$/))) return q ? A(m[1] + '계시', 'q', 'haeyo', true, { hon: 1 }) : A(m[1] + '있', 'imp', 'haeyo', true); // '계세요?'가 '계?'로 깨지던 일(2026-12-08)
  if ((m = w.match(/^(.+?)세요$/))) return m[1] === '마' ? A('말', 'imp', 'haeyo', true, { neg: true }) : A(euStrip(m[1], 1), q ? 'q' : 'imp', 'haeyo', true, q ? { hon: 1 } : {});
  if ((m = w.match(/^(.*)아니에요$/))) return A(m[1] + '아니', q ? 'q' : 'decl', 'haeyo', false); // '아니에요'가 '아니엡니다'로 깨지던 일(2026-12-08 UI QA)
  if ((m = w.match(/^(.*)계시오$/))) return q || /고\s*$/.test(m[1]) || /고$/.test(prevW || '') ? A(m[1] + '계시', q ? 'q' : 'decl', 'hao', true) : A(m[1] + '있', 'imp', 'hao', true); // '계시오'는 '계시다'의 하오체다. 시키는 말로 읽으면 '계라'가 된다(2026-12-08 UI QA)
  if ((m = w.match(/^(.+?)시오$/)) && q && m[1] !== '마') { const b = euStrip(m[1], 1); if (b) return A(restoreL(b), 'q', 'hao', true); } // '아시오?'는 묻는 말이다(2026-12-04 UI QA: 알아라?)
  if ((m = w.match(/^(.+?)시오$/))) return m[1] === '마' ? A('말', 'imp', 'hao', true, { neg: true }) : A(euStrip(m[1], 1), 'imp', 'hao', true);
  if (w === '마오') return A('말', 'imp', 'hao', true, { neg: true });
  if ((m = w.match(/^(.+)읍시다$/))) return A(m[1], 'prop', 'hao', true);
  if ((m = w.match(/^(.+)시다$/)) && Tof(m[1]) === T_B) return A(restoreL(setT(m[1], 0)), 'prop', 'hao', true);
  // 느낌(구려·군요·구먼·구나·군)
  if ((m = w.match(/^(.+?)(는)?(구려|군요|구먼|구나|군)$/))) {
    const reg = { 구려: 'hao', 군요: 'haeyo', 구먼: 'hage', 구나: 'haera', 군: 'hae' }[m[3]];
    if (m[2]) return A(restoreL(m[1]), 'excl', reg, true);
    if (/더$/.test(m[1])) return A(m[1].slice(0, -1), 'rec', reg, false);
    return A(m[1], 'excl', reg, false);
  }
  if ((m = w.match(/^(.+)더냐$/)) && q) return A(m[1], 'recq', 'haera', false);
  if ((m = w.match(/^(.+)더(라|라고요|이다)$/))) return A(m[1], 'rec', m[2] === '라' ? 'hae' : m[2] === '이다' ? 'hapsyo' : 'haeyo', false);
  if ((m = w.match(/^(.+)네요$/))) return A(m[1], 'ne', 'haeyo', false);
  if ((m = w.match(/^(.+야)(지요|죠)$/))) return { raw: m[1] + '지', mood: 'tail', reg: 'haeyo', stem: m[1] };
  if ((m = w.match(/^(.+)(지요|죠)$/))) return A(m[1], 'soft', 'haeyo', false);
  if (/(다며|라며|다면서|라면서|야지)$/.test(w)) return { raw: w, mood: 'tail', reg: 'hae', stem: w };
  if ((m = w.match(/^(.+?)(을|ㄹ)?게요$/))) { const p = m[1]; if (Tof(p) === T_L) return A(m[2] ? p : (LSTEM.has(p) ? p : setT(p, 0)), 'prom', 'haeyo', true); if (m[2] === '을') return A(p, 'prom', 'haeyo', true); }
  if (q && (m = w.match(/^(.+)게$/)) && !/(을|ㄹ)$/.test(m[1]) && Tof(m[1]) !== T_L && !/[렇떻]$/.test(m[1])) return A(m[1], 'q', 'hage', !isAdj(m[1])); // '뭐 하게?'는 묻는 말이다(2026-12-04 UI QA: 뭐 해라?)
  if ((m = w.match(/^(.+)게$/)) && !/(을|ㄹ)$/.test(m[1]) && Tof(m[1]) !== T_L && !isAdj(m[1]) && !/(렇|떻|같|없|있|싶|쉽|어렵|롭|럽|하)$/.test(m[1]) || w === '하게') { if (m || w === '하게') return A(w === '하게' ? '하' : m[1], 'imp', 'hage', true); }
  if ((m = w.match(/^(.+?)(을)?게$/)) && (m[2] || Tof(m[1]) === T_L) && !/[렇]게$/.test(w)) { const p = m[1]; return A(m[2] ? p : (LSTEM.has(p) ? p : setT(p, 0)), 'prom', 'hae', true); }
  if ((m = w.match(/^(.+)잖(아요|아|소|습니까)$/))) return A(m[1], 'jana', { 아요: 'haeyo', 아: 'hae', 소: 'hao', 습니까: 'hapsyo' }[m[2]], false);
  if ((m = w.match(/^(.+)(는데|은데|거든|던데)(요)?$/))) return { raw: m[1] + m[2], mood: 'tail', reg: m[3] ? 'haeyo' : 'hae', stem: m[1] };
  if (/(다오|이라오)$/.test(w)) return null; // 했다오: 그대로 둔다
  // 하오
  if ((m = w.match(/^(.+)소$/)) && [1, 2, 5, 6, 7, 9, 10, 11, 15, 16, 17, 18, 19, 20, 22, 23, 24, 25, 26, 27].includes(Tof(m[1]))) return A(m[1], q ? 'q' : 'decl', 'hao', actOf(m[1])); /* ㅋ·ㅍ 받침(싶소·깊소·갚소)도 하오체다. 빠져 있어 「그대는 어떨지 보고 싶소」가 「너는 어떨지 보고 싶소」로 반만 바뀌었다(2026-12-15 정독) */
  if ((m = w.match(/^(.*하)오$/))) return A(m[1], q ? 'q' : 'decl', 'hao', actOf(m[1]));
  if ((m = w.match(/^(.+)오$/)) && Tof(m[1]) === 0 && !/이$/.test(m[1]) && !/^(어서|그러|이리|저리)$/.test(m[1])) return A(restoreL(m[1]), q ? 'q' : 'decl', 'hao', !isAdj(m[1]));
  // 하게(네)
  if ((m = w.match(/^(.+)네$/)) && !/(언니|누|오라버|어르|이)$/.test(m[1]) && m[1] !== '자' /* 부르는 말 '자네'(2026-12-04 UI QA: 자군요) */) return A(m[1], 'ne', 'hae', false);
  if ((m = w.match(/^(.+)(는|은)가$/)) && q) return A(m[2] === '는' ? restoreL(m[1]) : m[1], 'q', 'hage', m[2] === '는');
  // 해라
  if ((m = w.match(/^(.+)는다$/))) return A(m[1], 'decl', 'haera', true);
  if ((m = w.match(/^(.+)다$/)) && Tof(m[1]) === T_N && !/(않|많|괜찮)$/.test(m[1])) { const b = setT(m[1], 0); return A(LSTEM.has(setT(m[1], T_L)) && !EU.has(b) ? setT(m[1], T_L) : b, 'decl', 'haera', true); }
  if ((m = w.match(/^(.+)느냐$/))) return A(restoreL(m[1]), 'q', 'haera', true);
  if ((m = w.match(/^(.+)으냐$/))) return A(m[1], 'q', 'haera', false);
  if ((m = w.match(/^(.+)냐$/))) return A(m[1], 'q', 'haera', !isAdj(m[1]) && Tof(m[1]) !== T_SS);
  if ((m = w.match(/^(.+)니$/)) && q && !/(언|어머|할머|오라버|누)$/.test(m[1])) return A(m[1], 'q', 'hae', !isAdj(m[1]));
  if ((m = w.match(/^(.+)나$/)) && q && !/^(하|누|아)$/.test(m[1])) return A(m[1], 'q', 'hage', true);
  if ((m = w.match(/^(.+)거라$/))) return A(m[1], 'imp', 'haera', true);
  if ((m = w.match(/^(.+)너라$/))) return A(m[1], 'imp', 'haera', true);
  if (w === '마라' || /지마라$/.test(w)) return A('말', 'imp', 'haera', true, { neg: true });
  if ((m = w.match(/^(.+)라$/)) && !/이$/.test(m[1])) { const st = deInf(m[1]); if (st) return A(st, 'imp', 'haera', true); }
  if ((m = w.match(/^(.+)자$/)) && !NOUN_END.test(w)) return A(m[1], 'prop', 'haera', true);
  if (w === '달라' || w === '다오') return A('주', 'imp', 'haera', true); // '쫓아 달라'는 '쫓아 줘'다(2026-12-08 UI QA: 쫓아 달라요·다르오)
  if ((m = w.match(/^(.+?)(으)?마$/)) && !/^[…·.,"'\s]*(아|이|어|엄|아줌|할|치|장|고구|설|잠|파|마|부디|제발|애|녀)$/.test(m[1])) /* '엄마,'·'설마'는 '하마'가 아니다(2026-12-04 QA: '엄을게요') */ return A(m[1], 'prom', 'haera', true);
  if (/[가-힣]지$/.test(w) && w.length >= 2 && Tof(w.slice(0, -1)) === T_N) return null; // 「몇 겹인지」「갔는지」는 묻는 이음꼴이다. 「-지」 말끝으로 읽으면 「겹인소」가 된다(원장 L-A185)
  if ((m = w.match(/^(.+)지$/)) && !/(가|버|바|처|아버|할아버)$/.test(m[1]) && !NOUN_END.test(w)) return A(m[1], 'soft', 'hae', false);
  if ((m = w.match(/^(.+)다$/))) {
    const p = m[1];
    if (Tof(p) === 0 && !isAdj(p)) return VNW(p) ? C(p, 'decl', 'haera') : null;
    return A(p, 'decl', 'haera', false);
  }
  // 이음꼴 + 요(-ㄹ까요·-나요·-는데요·-고요): 요만 붙였다 뗐다 한다
  if ((m = w.match(/^(.+(까|나|가|데|래|대|고|든|며|서|다고|라고|자고|냐고|면|잖|야지|거든))요$/))) return { raw: m[1], mood: 'tail', reg: 'haeyo', stem: m[1] };
  if (/까$/.test(w) && w.length >= 2 && (Tof(w.slice(0, -1)) === T_L || /을까$/.test(w))) return { raw: w, mood: 'tail', reg: 'hae', stem: w };
  // 해요(아요·어요·해요) / 하오(이름씨+요)
  if ((m = w.match(/^(.+)요$/))) { const st = m[1] === '물어' ? '묻' : deInf(m[1]); if (st) return A(st, q ? 'q' : 'decl', 'haeyo', !isAdj(st) && Tof(st) !== T_SS); return null; }
  // 해(아·어)
  if (w.length < 2 && !/^(해|가|와|봐|줘|돼|써|서|사|놔|둬|자|타|떠|꺼)$/.test(w) || /^(뭐|왜|아니|그래도|정말|진짜|아마|글쎄|어디|여기|저기|거기|아직|벌써|이제|다시|또|좀|자|저|어|아|오|응|예|네|흥|허|하|쯧|에이|이야)$/.test(w)) return null;
  if (/(다며|라며|냐며|자며|으며|면서|면|고|서|니|며|도)$/.test(w) && w.length >= 2 && !/^(서|도)$/.test(w)) return null;
  const st = w === '물어' ? '묻' : deInf(w); // '물어'는 묻다(ㄷ 불규칙)로 읽는다(2026-12-04 QA: 왜 그런 걸 물어→무오)
  if (st && st !== w) return A(st, q ? 'q' : 'decl', 'hae', !isAdj(st) && Tof(st) !== T_SS, { bare: 1 });
  if (st && /[아어]$/.test(w)) return A(st, q ? 'q' : 'decl', 'hae', !isAdj(st), { bare: 1 });
  return null;
}
SP.parse = parse; SP.render = render; SP.inf = inf;

// ---------- 문장 고치기 ----------
const POLITE = new Set(['hapsyo', 'haeyo']);
const LV = { hapsyo: 5, haeyo: 4, hao: 3, hage: 2, hae: 1, haera: 0 };
const familyOf = r => (r === 'hae' || r === 'haera' ? 'plain' : r);
// 2인칭·1인칭
function pron(s, reg, o) {
  const you = o.you || ({ haera: '너', hae: '너', hage: '자네', hao: '그쪽' }[reg] || o.addr || '');
  const J = I().J;
  const P2 = /(^|[\s"'(…,])(너|네|당신|그쪽|자네|그대|형씨|넌|널)(이랑|하고|과|께|는|가|를|도|한테|에게|랑|와|의|만|보다|처럼|부터|까지|이|을|은)?(?=[\s.,?!…~]|$)/g;
  const src = s, rest = (off, all) => src.slice(off + all.length, off + all.length + 3);
  // 높임말인데 부를 말이 없으면 맨 '너'·'자네'(조사 없이 부르는 말)는 뺀다(2026-12-04 UI QA: 너 또 여기 계세요?·자네, 날짜를)
  if (!you && POLITE.has(reg)) s = s.replace(/(^|["'(…]⁠?)(너|자네|당신)(,\s*|\s+)(?=[가-힣])/g, '$1');
  s = s.replace(P2, (all, a, p, j, off) => {
    if (!you) return all;
    if (/^(너|네|넌|널)$/.test(p) && (you === '너' || you === '네놈')) return all;
    if (p === you) return all;
    if (!j && p !== '네' && p !== '넌' && p !== '널' && /^\s(이리|여기|거기|저기|저리|좀|지금|또|왜|뭐|어디|혼자|정말|진짜|이제|아직|당장|얼른|빨리|어서|대체|도대체|설마|그만|잠깐)/.test(src.slice(off + all.length, off + all.length + 5))) return a + you + ','; // 너 이리 와 → 대협, 이리 와(부름)
    if (!j && p !== '네' && p !== '넌' && p !== '널' && /^\s(하나|둘|셋|혼자|자신|스스로|역시|또한|말고|아니면|같은|뿐)/.test(src.slice(off + all.length, off + all.length + 5))) return a + you; /* 「그대 하나요」는 꾸밈이 아니다. 「네 하나다」가 되었다(2026-12-15 정독) */
    if (!j && p !== '네' && p !== '넌' && p !== '널' && /^\s[가-힣]/.test(rest(off, all))) return a + (you === '너' ? '네' : you === '자네' || you === '그쪽' || you === '당신' ? you : you + '의');
    if (p === '네' && !j) { // 네 칼(관형) / 네가는 없다
      return a + (you === '너' ? '네' : you === '자네' ? '자네' : you === '그쪽' ? '그쪽' : you + '의');
    }
    if (p === '네' && j === '가') return a + (you === '너' ? '네가' : J(you, '이가'));
    if (p === '넌') return a + (you === '너' ? '넌' : J(you, '은는'));
    if (p === '널') return a + (you === '너' ? '널' : J(you, '을를'));
    if (!j) return a + you;
    if (you === '너' && (j === '가' || j === '이')) return a + '네가';
    const map = { 는: '은는', 은: '은는', 가: '이가', 이: '이가', 를: '을를', 을: '을를', 와: '과와', 과: '과와', 랑: '이랑', 이랑: '이랑' };
    if (map[j]) return a + (map[j] === '이랑' ? you + (bat(you) ? '이랑' : '랑') : J(you, map[j]));
    return a + you + j;
  });
  if (o.humble) {
    s = s.replace(/(^|[\s"'(…,])내가(?=[\s.,?!…]|$)/g, '$1제가').replace(/(^|[\s"'(…,])(나|난)(는|도|를|한테|에게|랑|와|만|보다|부터)?(?=[\s.,?!…]|$)/g, (a0, a, p, j) => a + (p === '난' ? '전' : '저' + (j || '')))
      .replace(/(^|[\s"'(…,])내(?= [가-힣])/g, '$1제').replace(/(^|[\s"'(…,])날(?=[\s.,?!…]|$)/g, '$1절').replace(/(^|[\s"'(…,])우리(?=[\s가-힣])/g, o.inGroup ? '$1우리' : '$1저희');
  } else if (o.proud) {
    s = s.replace(/(^|[\s"'(…,])제가(?=[\s.,?!…]|$)/g, '$1내가').replace(/(^|[\s"'(…,])저(는|도|를|한테|에게|만)(?=[\s.,?!…]|$)/g, '$1나$2').replace(/(^|[\s"'(…,])저(?= (좀|같은|혼자|말고|하나))/g, '$1나').replace(/(^|[\s…])저, 나(는|도|를|한테|에게|만)/g, '$1나, 나$2').replace(/(^|[\s"'(…,])저희(?=[\s가-힣])/g, '$1우리');
  }
  return s;
}
// 한 문장의 마지막 술어를 고친다
const FIXED = [
  [/안녕하(세요|십니까|신가요|셨어요|셨습니까)$/, { hapsyo: '안녕하십니까', haeyo: '안녕하세요', hao: '안녕하시오', hage: '안녕하신가', hae: '안녕', haera: '잘 있었느냐' }],
  [/처음 뵙겠(습니다|어요|소)$/, { hapsyo: '처음 뵙겠습니다', haeyo: '처음 뵙겠어요', hao: '처음 뵙겠소', hage: '처음 보네', hae: '반가워', haera: '처음 보는구나' }],
  [/처음 뵙(습니다|어요|소)$/, { hapsyo: '처음 뵙습니다', haeyo: '처음 봬요', hao: '처음 뵙소', hage: '처음 보네', hae: '처음 보네', haera: '처음 보는구나' }],
  [/감사(합니다|해요|하오)$/, { hapsyo: '감사합니다', haeyo: '감사해요', hao: '고맙소', hage: '고맙네', hae: '고마워', haera: '고맙다' }],
  [/죄송(합니다|해요)$/, { hapsyo: '죄송합니다', haeyo: '죄송해요', hao: '미안하오', hage: '미안하네', hae: '미안해', haera: '미안하다' }],
  [/다녀오셨(습니까|어요)$/, { hapsyo: '다녀오셨습니까', haeyo: '다녀오셨어요', hao: '다녀왔소', hage: '다녀왔나', hae: '왔어', haera: '왔느냐' }],
  [/어서 오(세요|십시오|시오)$/, { hapsyo: '어서 오십시오', haeyo: '어서 오세요', hao: '어서 오시오', hage: '어서 오게', hae: '어서 와', haera: '어서 오너라' }],
];
function fixSentence(sen, reg, o) {
  { const mm = sen.match(/^([\s\S]*?)([.?!…~,]*)(\s*)$/); if (mm) for (const [re, tb] of FIXED) { const k = mm[1].match(re); if (k) { let h = mm[1].slice(0, k.index); const st = h.match(/([가-힣]), $/); if (st && st[1] === k[0][0]) h = h.slice(0, -3) + tb[reg][0] + ', '; return h + tb[reg] + mm[2] + mm[3]; } } }
  const m = sen.match(/^([\s\S]*?)([^\s]+?)([.?!…~,]*)(\s*)$/);
  if (!m) return sen;
  const [, head, word0, punc, sp] = m;
  const q = /\?/.test(punc);
  // 낱말 끝에 붙은 따옴표·말줄임 등은 떼어 둔다
  const mm = word0.match(/^(.*?)([』」'"\)]*)$/), word = mm[1], close = mm[2];
  let a = parse(word, q, (head.match(/(\S+)\s*$/) || [])[1]);
  if (!a || a.reg === reg) return sen;
  if (o.keepPolite && reg === 'hao' && POLITE.has(a.reg)) return sen; // 낯선 사이의 공손함은 글쓴이의 뜻으로 둔다
  if (o.keepPlain && reg === 'hao' && familyOf(a.reg) === 'plain') return sen; // 거친 사람의 반말은 그대로
  if (familyOf(a.reg) === 'plain' && familyOf(reg) === 'plain') {
    // 해·해라끼리는 그대로 두되 '느냐'만 또래 말로
    if (reg === 'hae' && a.mood === 'q' && /느냐$/.test(word)) return head + word.replace(/느냐$/, '냐') + close + punc + sp;
    return sen;
  }
  // 맨 낱말(해체 아·어)은 뜻이 시킴인지 말함인지 모호하다: 나·내가가 없고 지난 일이 아니면 시킴
  if (a.bare && a.mood === 'decl' && a.act && o.impGuess !== false && Tof(a.stem) !== T_SS && (/!$/.test(punc) || /(줘|봐|와|둬|줘라|놔|먹어|앉아|일어나|기다려|가져와|말해|비켜|덤벼|꺼져|들어와|나와|따라와)$/.test(word)) && !/(^|\s)(내가|난)\s/.test(' ' + head)) a = Object.assign({}, a, { mood: 'imp' });
  if (o.hon && POLITE.has(reg) && !POLITE.has(a.reg) && (a.mood === 'q') && !a.cop && !/(^|\s)(나|내|저|제|우리|저희)[가는도를의]?\s/.test(' ' + head + ' ') && !/(여쭈|여쭤|드리|드려|뵙|뵈|모시|모셔|올리|올려|도 되|도 될)/.test(head + word)) a = a.stem === '있' && !/(여기|거기|저기|어디|안에|댁|집에|곁에|방에|자리에|안녕)/.test(head) ? Object.assign({}, a, { stem: '있으시', hon: 1, act: false }) /* '말한 적 있나'는 계십니까가 아니다(2026-12-04 UI QA) */ : honor(a);
  if (!POLITE.has(reg) && reg !== 'hao') a = plainStem(a);
  const out = render(a, reg);
  if (!out) return sen;
  return head + out + close + (a.mood === 'q' && !/[?!]/.test(punc) && reg !== a.reg ? punc.replace(/^\.?/, '?') : punc) + sp;
}
function fixClause(g, reg, o) {
  const m = g.match(/([^\s]+),$/); if (!m) return g;
  const a = parse(m[1], false); if (!a || a.mood === 'tail' || a.bare || a.reg === reg) return g;
  return fixSentence(g.slice(0, -1) + '.', reg, Object.assign({}, o, { impGuess: false })).replace(/\.$/, ',');
}
// 대사 하나(따옴표 안)를 말단계에 맞춘다
function fit(line, reg, o = {}) {
  if (!line || !reg) return line;
  const parts = (line.match(/[.?!…]*[^.?!…]+[.?!…]*\s*|[.?!…]+\s*/g) || [line]).map(p => (reg === 'haera' || reg === 'hage' || reg === 'hapsyo') && /(무슨|왜|어디로|어디서|어디에|누구|누가|어찌|언제|어떻게|뭘|무엇|얼마)/.test(p) && /(시오|소|오)\.\s*$/.test(p) ? p.replace(/\.(\s*)$/, '?$1') : p); /* 2026-12-15: 「무슨 일이오.」도 묻는 말이다(「무슨 일이다.」가 됐다) */ /* '무슨 일로 이러시오.'는 묻는 말이다. 시키는 말('이러라')로 바꾸지 않는다(2026-12-08 UI QA) */
  let s = parts.map(p => {
    // 쉼표 앞 마디도 맺음말(아니다, 좋다)이면 고친다. 이음말(-는데·-고)은 놔둔다
    const segs = p.split(/(?<=,)(?=\s)/);
    return segs.map((g, i) => (i < segs.length - 1 ? fixClause(g, reg, o) : fixSentence(g, reg, o))).join('');
  }).join('');
  s = pron(s, reg, o);
  s = s.replace(/(^|[\s"…])([가-힣]), ([가-힣])/g, (x, p, a, b) => (a !== b && /^[죄감안처]$/.test(a) ? `${p}${b}, ${b}` : x));
  return s;
}
SP.fit = fit;
// 이미 따옴표가 쳐진 글에서 따옴표 안만 고친다
function fitQuotes(text, reg, o) { return String(text).replace(/"([^"]+)"/g, (a, q) => `"${fit(q, reg, o)}"`); }
SP.fitQuotes = fitQuotes;
// 대사 하나의 말단계를 짐작한다(점검용)
SP.regOfLine = function (line) {
  const c = {}; for (const p of (line.match(/[^.?!…]+[.?!…]+|[^.?!…]+$/g) || [])) { const m = p.trim().match(/([^\s]+?)([.?!…~,]*)$/); if (!m) continue; const a = parse(m[1].replace(/[』」'"\)]+$/, ''), /\?/.test(m[2])); if (a && a.mood !== 'ne' && a.mood !== 'tail') c[familyOf(a.reg) === 'plain' ? 'plain' : a.reg] = (c[familyOf(a.reg) === 'plain' ? 'plain' : a.reg] || 0) + 1; }
  return c;
};

// ---------- 누가 누구에게: 말단계와 호칭 ----------
const hash = s => { let x = 7; for (const ch of String(s || '')) x = (x * 31 + ch.charCodeAt(0)) >>> 0; return x; };
const KIDR = /아이|꼬마|소년|소녀|동자|동무|골목대장|또래|어린/;
const SERVE = /점소이|객잔|주막|주루|하인|하녀|머슴|시비|종복|사환|숙수|마부|뱃사공|가마꾼|짐꾼|심부름/;
const TRADE = /상인|장사|행상|전주|보부상|객주|장궤|행수|약장수|가게 주인|주인장|등불 장수|도박장 주인|기루 주인|대장간|참외밭/;
const GISAENG = /기녀|기루의 언니|기생/;
const ENVOY = /사절|사자$|혼약서를 가져온|전령|집사|총관의 심부름|가솔/;
const BEG = /거지|걸개|비렁뱅이|개방/;
const HEAL = /의원|약방|신의|의녀|의승|약초꾼|약을 다루는/;
const SOVEREIGN = /(황제|황후|태후|천자|황태자|친왕|왕야)(?!의)/; // 「황제의 밀사」 같은 심부름꾼은 아니다
const OFFICIAL = /포졸|포두|관병|관군|포쾌|순라|백호|천호|관리|탐관|현령|지현|관아|금의위|동창|무관|장수/;
const HOSTILE = /사냥개|흑점|습격자|우두머리|빚쟁이|고리대|사채|산적|도적|흉적|자객|첩자|불한당|패거리|왈패|건달|수적|마적|살수|추격|추살|사냥꾼(?!의)|녹림의 흉적|흑도 방회 졸개|인신매매|습격|복면|마두|마교 쪽|표적|원수|칼을 노리는|앞길을 막는|도굴꾼|소매치기|수배|현상/;
const HEADR = /장문인|문주|방주|교주|련주|맹주|가주|채주|궁주|곡주|성주|국주|관주|총표두|회주|두령|두목|분타주|세력 수장|촌장|막주|살주|수뇌|천하제일인/;
const OFFR = /태상장로|장로|원로|호법|총관|당주|각주|교두|사범|집사|표두|조장|대주|부두목|윗사람|고참|수련을 맡은|선임|무사대주|책사|군사|주지|방장/;
const SENR = /사형|사저|선배|맏이|대제자|이대 사형/;
const PEERR = /동문|동기|동료|같은 항렬|같은 반|도반|표사|문도|같은 문|같은 소속|같은 분타/;
const JUNR = /사제|사매|어린 제자|후배|지망생|수하|졸개|부하|거둔 아이|삼대제자|입문/;
function posOf(n) {
  const r = (n.role || '') + ' ' + (n.title || '') + ' ' + (n.sectPost || ''), rels = n.rels || [];
  if (rels.includes('스승') || rels.includes('사부') || rels.includes('옛 스승')) return 'master';
  if (rels.includes('제자')) return 'disciple';
  if (rels.includes('수하')) return 'man';
  if (rels.includes('사제') || rels.includes('사매')) return 'junior'; // 직접 맺은 사형제 관계가 직함보다 먼저다
  if (rels.includes('사형') || rels.includes('사저')) return 'senior';
  if (HEADR.test(r) && !/의 (아들|딸|자제|제자|사절|대리인)|후보|지망/.test(r)) return 'head';
  if (OFFR.test(r) || rels.includes('윗사람') || rels.includes('고참') || rels.includes('사문 어른')) return 'officer';
  if (SENR.test(r) || rels.includes('사형') || rels.includes('사저')) return 'senior';
  if (JUNR.test(r) || rels.includes('사제') || rels.includes('사매')) return 'junior';
  if (PEERR.test(r) || rels.includes('옛 동문') || rels.includes('동료')) return 'peer';
  return '';
}
const PLV = { head: 5, officer: 4, senior: 3, peer: 2, junior: 1, '': 2 };
function myLv(P) {
  if (P.force) return 5;
  const m = P.member; if (!m) return 2;
  const f = I().facDef(m.fid), lad = (I().ladderOf ? I().ladderOf(f) : null) || [];
  const r = (m.rank || 0) / Math.max(1, (lad.length || 8) - 1);
  return r >= 0.99 ? 5 : r >= 0.4 ? 4 : 2;
}
const FORCE_ADDR = { 문파: '장문인', 산채: '두령', 방회: '방주', 상단: '대행수' };
function sideN(n) { return LIFE.talkSideN ? LIFE.talkSideN(n) : '중'; }
// 나이를 모르는 사람의 나이: 역할에서 짐작한다(아이·동기는 나와 비슷하게, 장로·노인은 늙게)
function ageOf(n, P) {
  if (n.age) return n.age;
  const r = (n.role || '') + ' ' + (n.title || '');
  if (KIDR.test(r)) return P.age < 15 ? P.age : 10;
  if (/장로|원로|태상|노인|영감|할아버지|할머니|노파|늙은|노승|노의원|은거|기인|노도사/.test(r)) return Math.max(62, P.age + 15);
  if (/장문인|가주|방주|채주|관주|국주|촌장|두령|두목/.test(r)) return Math.max(48, P.age + 8);
  if (/사형|사저|고참|선배|맏이/.test(r)) return P.age + 3;
  if (/사제|사매|후배|어린 제자|지망생/.test(r)) return Math.max(8, P.age - 3);
  if (/동료|동기|동문|같은 반|같은 항렬|같은 문|같은 소속|또래|이웃 (총각|처녀)|젊은/.test(r)) return P.age < 40 ? P.age : 35;
  return 30;
}
SP.ageOf = ageOf;
// 어린 내가 부르는 어른의 호칭
function kinAddr(P, n) {
  const na = ageOf(n, P), d = na - P.age, m = n.sex !== 'f';
  if (na >= 55) return m ? '할아버지' : '할머니';
  if (d <= 12 && na < 28) return m ? (P.sex === 'f' ? '오라버니' : '형') : (P.sex === 'f' ? '언니' : '누나');
  return m ? '아저씨' : '아주머니';
}
// 나를 부르는 호칭
function addrFor(P, n, r) {
  const f = P.sex === 'f', fame = I().stageOf(P.fame || 0), age = P.age;
  if ((n.rels || []).includes('자식')) return f ? '어머니' : '아버지'; // 자식은 나이가 가까워도(들인 자식) 형님이라 하지 않는다
  const cm = LIFE.BE && LIFE.BE.callMe ? LIFE.BE.callMe(P, n) : null;
  if (cm && !/얘야|젊은이|녀석|여보|사제|사매/.test(cm) && r.kind !== 'kid') return cm;
  if (r.kind === 'disciple') return '사부님';
  if (r.kind === 'man') return P.force ? (FORCE_ADDR[P.force.kind] || '대형') : '대형';
  if (r.kind === 'child') return f ? '어머니' : '아버지';
  if (r.kind === 'sibY') return n.sex === 'f' ? (f ? '언니' : '오라버니') : (f ? '누나' : '형님');
  if (r.kind === 'sworn') return f ? '언니' : '형님';
  if (r.kind === 'spouseF') return '서방님';
  if (r.kind === 'loverF' || r.kind === 'crushF') return f ? '언니' : '공자님';
  if (r.kind === 'sect') return P.force ? '장문인' : myLv(P) >= 4 ? ((LIFE.rankName && LIFE.rankName(P)) || '어른') + '님' : f ? '사저' : '사형';
  if (r.kind === 'kid') return kinAddr(P, n);
  if (r.kind === 'serve') return age < 16 ? (f ? '아가씨' : '도련님') : age >= 55 ? '어르신' : f ? (age >= 30 ? '마님' : '아씨') : '나리';
  if (r.kind === 'gisaeng') return age < 16 ? (f ? '아가씨' : '도련님') : age >= 55 ? '어르신' : f ? '언니' : (fame >= 2 ? '대협' : '공자님');
  { const ep = LIFE.EP && r.kind !== 'sovereign' ? LIFE.EP.callFor(P, n) : null; if (ep) return ep; } // 이름난 나를 그 사람 진영의 별호로 부른다(src/engine/world/epithet.js)
  if (age >= 55) return '어르신';
  if (fame >= 2) return f ? '여협' : '대협';
  if (P.realm >= 2) return age <= 35 ? (f ? '소저' : '소협') : (f ? '여협' : '대협');
  return f ? (age <= 30 ? '낭자' : '부인') : (age <= 30 ? '공자' : '형씨');
}
const ROUGH_T = /무뚝뚝|차갑|당차|고집|허영|욕심/;
const ROUGH_R = /낭인|무뢰|왈패|건달|흑도|녹림|산채|수채|채주|두목|패거리|망나니|술 취한|사파|도박|노름|사냥개|불량|깡패|흑점/;
// 사이: 말단계·호칭·낮춤(나→저)·높임(-시-). ctx가 싸움(foe·after·spar)이면 신분 높임이 아니라 싸움의 말씨로
SP.rel = function (P, n, ctx) {
  const na = ageOf(n, P), d = na - P.age, rels = n.rels || [], role = (n.role || '') + ' ' + (n.title || '');
  const temper = LIFE.PS ? LIFE.PS.word(n) : n.temper || '', bond = n.bond || 0, h = hash(n.name);
  const fame = I().stageOf(P.fame || 0), kidMe = P.age < 15, kidN = na < 15;
  const fem = n.sex === 'f', pos = posOf(n), gap = (n.realm || 0) - P.realm;
  const R = (reg, kind, ext) => Object.assign({ reg, kind, pos, humble: POLITE.has(reg), hon: POLITE.has(reg) }, ext || {});
  const sameOrg = P.member && n.fid != null && n.fid === P.member.fid;
  const myForce = P.force && (n.org === P.force.name || rels.includes('수하') || (n.title || '').startsWith(P.force.name));
  const enemy = rels.includes('원수') && (bond < 0 || (n.cut && n.cut.m === 'hostile'));
  const hostile = HOSTILE.test(role) || enemy || rels.includes('습격자') || (n.cut && n.cut.m === 'hostile') || bond <= -40;
  const fight = /^(foe|after|grudge)$/.test(ctx || '');
  // 지존(황제·황후·태후·황태자·친왕)은 누구에게나 내려 말한다. 사건 글의 "너는 … 있거라"가 "그쪽은 … 계시오"로 바뀌던 일(2026-12-04 생업 세션 보고)
  if (SOVEREIGN.test(role)) return R('haera', 'sovereign', { you: '너' });
  // 0. 등을 돌린 사이: 옛 스승·제자·동문이라도 원수가 되면 하대한다
  if (enemy) return R(kidMe || d >= 15 ? 'haera' : gap <= -2 ? 'hao' : 'haera', 'foe', { you: '너' });
  // 1. 사승
  if (pos === 'master') return R(P.age >= 40 && /다정|속이 깊|의리/.test(temper) ? 'hage' : 'haera', 'master', { you: P.age >= 40 ? '자네' : '너' });
  if (pos === 'disciple') return R(kidN ? 'haeyo' : 'hapsyo', 'disciple');
  // 2. 혈연
  if (rels.includes('아버지') || rels.includes('어머니')) return R('haera', 'parent', { you: '너' });
  if (rels.includes('자식')) return R(kidN || fem ? 'haeyo' : 'hapsyo', 'child');
  if (rels.includes('형제자매') || rels.includes('사촌')) return d > 0 ? R(d >= 10 ? 'haera' : 'hae', 'sibO') : R(d <= -10 ? 'haeyo' : 'hae', 'sibY', { you: '너', humble: d <= -10 });
  if (rels.includes('배우자')) return fem ? R('haeyo', 'spouseF', { humble: false, you: '당신' }) : R(P.age >= 28 ? 'hao' : 'hae', 'spouseM', { you: '그대' });
  if (rels.includes('정인')) return fem ? R('haeyo', 'loverF', { humble: false, you: '당신' }) : R('hae', 'loverM');
  if (rels.includes('마음에 둔 사람') && Math.abs(d) <= 15 && !kidMe) return fem ? R('haeyo', 'crushF', { humble: false, you: bond >= 40 ? '당신' : '' }) : R(bond >= 40 || d >= 0 || sameOrg ? 'hae' : 'hao', 'crushM', { you: bond >= 40 || d >= 0 || sameOrg ? '너' : '그대' });
  // 3. 내가 이끄는 세력의 사람
  if (myForce || pos === 'man') return R('hapsyo', 'man');
  // 4. 의형제
  if (rels.includes('의형제') || rels.includes('의형')) return d > 2 ? R('hae', 'swornO', { you: '아우' }) : R(d < -6 ? 'hapsyo' : 'hae', 'sworn');
  // 5. 같은 문파·세력 안의 위아래(나이보다 항렬·직책이 먼저다)
  if (sameOrg || /사형|사저|사제|사매|동문|동기|같은 문|같은 소속|같은 항렬|같은 반|교두|고참|윗사람|맏이/.test(role) || ['사형', '사저', '사제', '사매', '옛 동문', '고참', '윗사람', '사문 어른', '동료'].some(x => rels.includes(x))) {
    const nl = PLV[pos] || 2, pl = myLv(P);
    if (pos !== 'junior' && (nl > pl || (nl === pl && d >= 8))) {
      if (nl >= 4) return R(P.age >= 30 ? 'hage' : 'haera', 'sectUp', { you: P.age >= 30 ? '자네' : '너' });
      return R(bond >= 20 || Math.abs(d) <= 6 ? 'hae' : 'haera', 'sectUp');
    }
    if (pos === 'peer' || (pos === '' && !rels.some(x => ['사제', '사매'].includes(x)))) return R(Math.abs(d) <= 10 || d > 0 ? 'hae' : 'haeyo', 'mate'); // 같은 항렬·동기는 직책이 갈려도 사석에서는 말을 놓는다
    if (nl < pl || pos === 'junior') return R(P.age < 20 || (Math.abs(d) <= 4 && bond >= 40) ? 'haeyo' : 'hapsyo', 'sect');
    return R(Math.abs(d) <= 10 || d > 0 ? 'hae' : 'haeyo', 'mate');
  }
  // 6. 아이
  if (kidN && kidMe) return R('hae', 'kidpal');
  if (kidN) return R(P.age - na >= 6 ? 'haeyo' : 'hae', 'kid', { humble: false });
  if (Math.abs(d) <= 4 && na < 20 && P.age < 20) return R('hae', 'kidpal');
  if (kidMe) {
    if (SERVE.test(role) && (P.wealth || 0) >= 800) return R('hapsyo', 'serve');
    if (GISAENG.test(role)) return R('haeyo', 'gisaeng', { humble: false });
    return R('haera', 'tokid', { you: '너' });
  }
  // 7. 맞수·적
  if (rels.includes('맞수')) return R(Math.abs(d) <= 15 ? 'hae' : d > 0 ? 'haera' : 'hao', 'rival');
  if (hostile || (fight && ROUGH_R.test(role))) {
    if (d >= 15 || P.age < 20) return R('haera', 'foe', { you: '너' });
    if (gap <= -2) return R('hao', 'foeWary', { you: '당신' });
    if (sideN(n) === '정' && !ROUGH_R.test(role)) return R('hao', 'foe', { you: '당신' });
    return R('haera', 'foe', { you: '너' });
  }
  // 8. 벗·은인·아는 사람(친분)
  const rc = LIFE.REL ? LIFE.REL.state(P,n) : null;
  const close = rc ? rc.trust >= 45 && rc.affection >= 50 && rc.resentment < 25 : rels.includes('벗') || bond >= 55;
  if (close && Math.abs(d) <= 12) return R('hae', 'friend');
  if (close && d > 12) return R(na >= 50 ? 'hage' : 'hae', 'friendO');
  if (close && d < -12) return R('haeyo', 'friendY', { humble: true });
  if (ENVOY.test(role) && !fight) return R('hapsyo', 'envoy');
  // 9. 갓 어른이 된 나에게 손위는 해라를 쓴다
  if (P.age < 20 && d >= 8 && !SERVE.test(role) && !GISAENG.test(role) && !TRADE.test(role)) return R(d >= 25 && !ROUGH_T.test(temper) ? 'hage' : 'haera', 'toyouth', { you: '너' });
  // 10. 신분·하는 일(싸움 자리에서는 신분 높임을 쓰지 않는다)
  if (!fight) {
    if (GISAENG.test(role)) return R('haeyo', 'gisaeng', { humble: false });
    if (BEG.test(role) && (P.wealth || 0) < 30) return R('hage', 'beggarPal');
    if (SERVE.test(role) || BEG.test(role)) return R('hapsyo', 'serve');
    if (TRADE.test(role)) return R(P.realm >= 2 || (P.wealth || 0) >= 500 || fame >= 1 ? 'hapsyo' : d >= 20 ? 'hage' : 'hao', 'serve');
    if (OFFICIAL.test(role)) return R(fame >= 2 || P.realm >= 4 ? 'hapsyo' : 'hao', 'official', { humble: fame >= 2 });
    if (HEAL.test(role)) return R(d >= 20 ? 'hage' : 'hao', 'healer');
  }
  // 11. 처음 보는 어른끼리: 나이·명성·경지·성정
  const stranger = !rels.length && bond < 25;
  if (P.age >= 55 && d <= -15) return R(fight ? 'hao' : 'hapsyo', 'toElder');
  if (stranger && !fight && fame >= 3 && gap <= 0 && d < 15) return R('hapsyo', 'toFamous');
  if (stranger && !fight && P.realm - (n.realm || 0) >= 3 && P.realm >= 3 && d < 15) return R('hapsyo', 'toMaster');
  if (d >= 25 || (d >= 15 && na >= 50)) return R(ROUGH_T.test(temper) ? 'haera' : 'hage', 'elder', { you: ROUGH_T.test(temper) ? '너' : '자네' });
  if (d <= -15) return R(/당차|허영|고집/.test(temper) || fight ? 'hao' : 'hapsyo', 'junior');
  if (gap >= 3 && d >= 8) return R('hage', 'highElder');
  // 또래: 성정에 따라 말씨가 갈린다
  if (!fight && (/수줍/.test(temper) || (fem && /다정|속이 깊/.test(temper) && h % 2))) return R('haeyo', 'peerSoft', { humble: true });
  if (/쾌활|짓궂/.test(temper) && na <= 35 && P.age <= 35 && !fight) return R('hae', 'peerCasual');
  return R('hao', 'peer', { rough: ROUGH_T.test(temper) || ROUGH_R.test(role) });
};
// 주연은 정해진 말씨가 있다(LEAD_REG)
{ const rel0 = SP.rel; SP.rel = function (P, n, ctx) { const r = rel0(P, n, ctx), f = r && n && n.v2id && (window.LEAD_REG || {})[n.v2id]; return f ? Object.assign({}, r, { reg: f(P, n), humble: false, rough: false }) : r; }; }
SP.addr = (P, n) => addrFor(P, n, SP.rel(P, n));

// ---------- 성정 12가지의 말버릇 ----------
// lead 말머리(평소 장면), greet 인사 자리의 말꼬리, spar 겨루는 자리의 말꼬리. [말, 손위만] — 손위만이면 내게 말을 낮추는 사람만 쓴다
// stut 더듬음, trim 첫 문장만, flat 느낌표를 마침표로, bang 마침표를 느낌표로
const VOICE = {
  '다정하다': { lead: ['아이고,'], greet: [['몸조심해라.', 1], ['끼니는 거르지 마라.', 1], ['얼굴 보니 좋다.', 0]], spar: [['다치지는 말자.', 0]] },
  '무뚝뚝하다': { trim: 1, lead: ['…'], greet: [], spar: [] },
  '당차다': { lead: ['좋아,'], greet: [], spar: [['봐주지 않는다.', 0], ['물러서지 않는다.', 0]] },
  '수줍음이 많다': { stut: 1, greet: [], spar: [] },
  '고집이 세다': { lead: [], greet: [], spar: [['한 번 정한 건 끝까지 간다.', 0]] },
  '쾌활하다': { bang: 1, lead: ['하하,', '이야,'], greet: [['오늘 날이 좋다!', 0]], spar: [['재밌겠다!', 0]] },
  '차갑다': { trim: 1, flat: 1, lead: ['…'], greet: [], spar: [] },
  '욕심이 많다': { lead: [], greet: [['요즘 벌이는 좀 어떠냐?', 2]], spar: [['지는 쪽이 술값을 내는 거다.', 0]] },
  '의리가 있다': { lead: [], greet: [['무슨 일 있으면 말해라.', 1], ['신세 진 건 잊지 않는다.', 0]], spar: [] },
  '허영심이 있다': { lead: ['흠흠,'], greet: [['내 이름 정도는 들어 봤겠지?', 1]], spar: [['내 칼을 구경하는 것만도 복이다.', 1]] },
  '속이 깊다': { lead: [], greet: [['천천히 가도 된다.', 1]], spar: [] },
  '짓궂다': { lead: ['오호,', '어라?'], greet: [['농담이다, 농담.', 0]], spar: [['울면서 돌아가지나 마라.', 1]] },
};
SP.VOICE = VOICE;
function stutter(s) {
  return s.replace(/^(\s*)([가-힣])(?=[가-힣])/, (a, sp, c) => `${sp}${c}, ${c}`);
}
// 장면: greet·first·bond·friend는 평소 장면, spar는 겨루는 자리. 슬픔·싸움·임종에는 말버릇을 얹지 않는다(더듬음·말 줄임만)
function voice(P, n, s, r, ctx) {
  const v = VOICE[LIFE.PS ? LIFE.PS.word(n) : n.temper]; if (!v || !s) return s;
  const reg = r.reg, calm = /^(greet|bond|first|friend|mate)$/.test(ctx || ''), spar = ctx === 'spar', x = P.R();
  if (v.trim && s.length > 24) { const m = s.match(/^[^.?!…]+[.?!…]+/); if (m && m[0].length >= 4 && x < 0.6) s = m[0]; }
  if (v.flat) s = s.replace(/!/g, '.');
  if (v.bang && (calm || spar) && x < 0.5 && /[^?]\.$/.test(s) && !/…\.$/.test(s)) s = s.replace(/\.$/, '!');
  if (v.stut && x < 0.55 && !/^[가-힣], /.test(s)) s = stutter(s);
  const lead = calm && v.lead && v.lead.length && x < 0.2 && !/^(…|흠|그래|좋아|하하|오호|어라|아이고|아니|이야|자,|음|어이|이봐|저기|야,|어,|오,|허)/.test(s) ? v.lead[Math.floor(P.R() * v.lead.length)] : '';
  if (lead) return (lead === '…' ? '…' : fit(lead, reg, {}) + ' ') + s;
  const tails = (calm ? v.greet : spar ? v.spar : null) || [];
  const ok = tails.filter(([, up]) => (!up || !r.humble) && !(up === 2 && P.age < 20));
  // 이미 두 마디 넘게 말했으면 말버릇 꼬리를 덧붙이지 않는다(2026-12-04 QA: '끝까지 간다'가 한 대사에 두 번)
  if (ok.length && x > 0.84 && (s.match(/[.?!…]+/g) || []).length < 2) s = s + ' ' + fit(ok[Math.floor(P.R() * ok.length)][0], reg, { you: r.you, addr: r.addr, humble: r.humble, proud: !r.humble });
  return s;
}
SP.voice = voice;
// ---------- 세력의 말투(2026-12-04 사용자: "흑도 사파 마도 이런 애들 너무 정상이고 특색이 없음") ----------
// 흑도(뒷골목 방회·빚쟁이·인신매매)는 은어와 셈, 녹림(산적·수적)은 허세와 고함, 사파는 비꼼과 실리, 마도는 낮게 웃는 섬뜩한 담담함.
// 말머리(lead)·말꼬리(tail)는 맞서는 자리(foe)와 평소 자리(calm)를 나눈다. 한 대사에 하나만, 늘 붙이지는 않는다.
const FAC_RE = {
  ma: /마교|마두|마인|혈교|천마|마도|마공|혈마|사마|귀왕|마녀|마존|혈수/,
  su: /수적|수채|수로채|해적|물길/,
  rok: /산적|녹림|채주|마적|산채|두령|도적 떼|도적 두목/,
  heuk: /흑도|왈패|건달|패거리|방회|흑점|고리대|빚쟁이|사채|도박장|소매치기|인신매매|불한당|뒷골목|조폭|깡패|하오문|장물|밀수|흑사|기루 (주인|행수)|어깨/,
  sa: /사파|살수|자객|독문|독수|흑의|사도|살막|청부|암살/,
};
const FAC_VOICE = {
  heuk: { lead: { foe: ['어이,', '이봐, 형씨.', '쯧,', '하, 이거 참.'], calm: ['어이, 형씨.', '거참,', '이봐,'] },
    tail: { foe: ['좋게 말할 때 들어라.', '뒷골목엔 뒷골목 셈법이 있는 거다.', '값은 치르고 가야지.', '칼밥 먹는 놈들은 뒤끝이 길다.', '형님들 얼굴에 먹칠하면 곤란하지.'],
      calm: ['셈은 정확히 하자고.', '뭐, 좋은 건수라도 있나?', '이 바닥은 다 돈이다.', '우리끼리 얘기지만 말이야.'] } },
  su: { lead: { foe: ['어이, 뭍사람!', '하하!'], calm: ['하하!', '어이!'] }, bang: 1, // 수적: 물 위의 말(2026-12-15: 수적이 「산에 사는 놈」이라 했다)
    tail: { foe: ['이 물길에선 우리가 법이다!', '뱃삯은 목숨으로 받는다!', '물고기 밥 되기 싫으면 비켜라!'],
      calm: ['물 위에선 말을 돌리지 않는다!', '술이나 한잔하자!'] } },
  rok: { lead: { foe: ['야, 이놈아!', '흐하하!', '어디 보자!'], calm: ['하하!', '어이!'] }, bang: 1, // 「멈춰라!」는 장면을 보지 않고 대사 머리에 붙어 수적·녹림 말머리에서 뺐다(원장 L-A280)
    tail: { foe: ['이 산에선 내가 법이다!', '목숨값은 따로 받는다!', '짐 내려놓고 썩 꺼져라!', '형제들, 구경들 해라!'],
      calm: ['산에 사는 놈은 말을 돌리지 않는다!', '술이나 한잔하자!'] } },
  sa: { lead: { foe: ['흥,', '후후,', '이런, 이런.', '쯧쯧,'], calm: ['후후,', '흠,'] },
    tail: { foe: ['정파 나리들은 꼭 이렇다니까.', '세상에 공짜는 없다.', '의리? 그건 배부른 놈들 말이지.', '이득 없는 칼은 안 뽑는다.', '살아남는 놈이 옳은 거다.'],
      calm: ['손해 보는 장사는 안 한다.', '서로 얻을 게 있으면 친구지.', '말이 통하는군.'] } },
  ma: { lead: { foe: ['흐흐…', '…후후.', '…', '아아,'], calm: ['흐흐…', '…'] }, flat: 1, pause: 1,
    tail: { foe: ['피는 거짓말을 하지 않는다.', '천마께서 보고 계신다.', '약한 것은 죄다.', '두려워해도 된다. 곧 끝난다.', '네 비명은 어떤 소리일까.'],
      calm: ['재미있는 사람이군.', '정파의 냄새가 안 나서 좋군.', '언젠가 다시 보게 될 거다.'] } },
};
function facOfN(n) {
  if (!n || n.family || (n.rels || []).some(r => ['아버지', '어머니', '형제자매', '배우자', '자식'].includes(r))) return null;
  if (n.age != null && n.age < 14) return null;
  const role = (n.role || '') + ' ' + (n.org || '');
  for (const k of ['ma', 'su', 'rok', 'heuk', 'sa']) if (FAC_RE[k].test(role)) return k;
  const sd = sideN(n);
  return sd === '마' ? 'ma' : sd === '사' ? 'sa' : null;
}
SP.facOf = facOfN;
function facVoice(P, n, s, r, ctx, rate) {
  const k = facOfN(n); if (!k || !s || /^(grief|death|mourn|sad)$/.test(ctx || '')) return s;
  const v = FAC_VOICE[k], foe = /^(foe|grudge|after|spar)$/.test(ctx || '') || !!r.rough || (!/^(bond|friend|mate)$/.test(ctx || '') && HOSTILE.test(n.role || '')), side /* 털러 온 수적이 「술이나 한잔하자」로 맺지 않게: 적대하는 자리의 사람은 사이가 맺어지기 전까지 늘 맞서는 말(2026-12-15) */ = foe ? 'foe' : 'calm', x = P.R();
  if (v.flat) s = s.replace(/!/g, '.');
  if (v.bang && /[^?…]\.$/.test(s) && P.R() < 0.5) s = s.replace(/\.$/, '!');
  if (v.pause && P.R() < 0.35) s = s.replace(/^([^,.?!…]{4,}?)(,|\s)/, (a, h, d) => h + '…' + (d === ',' ? ' ' : ' '));
  if (x > (rate == null ? 0.55 : rate)) return s;
  if (/제발|살려|부탁|주시오|주십시오|주세요|한 끼|하겠소|하겠습니다|용서/.test(s)) return s; // 비는 말·부탁에는 세력 말머리·꼬리를 붙이지 않는다(원장 L-A280)
  const sent = (s.match(/[.?!…]+/g) || []).length;
  const opt = { you: r.you, addr: r.addr, humble: r.humble, proud: !r.humble, keepPolite: r.reg === 'hao', keepPlain: r.reg === 'hao' && foe };
  if (P.R() < 0.5 && !/^(…|흠|흥|후후|흐흐|어이|이봐|야,|쯧|하,|하하|흐하하|이런|아아|거참|멈춰|어디)/.test(s)) {
    const l = v.lead[side][Math.floor(P.R() * v.lead[side].length)];
    if (/…/.test(l)) s = s.replace(/^([^…]*?)… /, '$1 ');
    return (/^…/.test(l) || /…$/.test(l) ? l + ' ' : fit(l, r.reg, opt) + ' ') + s;
  }
  if (sent >= 3 || rate != null && rate < 0.4 || /정파|천마|산에선|셈/.test(s)) return s; // 사건 대본 안(낮은 확률)에서는 말머리만: 남의 말에 꼬리가 붙지 않게
  const tl = v.tail[side].filter(x => !/^정파 나리/.test(x) || I().sideOf(P) === '정'); // 흑도인 나에게 정파 나리라 하지 않는다
  const t = tl[Math.floor(P.R() * tl.length)];
  return s + ' ' + fit(t, r.reg, opt);
}
SP.facVoice = facVoice;

// ---------- 들머리: 대사 하나를 그 사람의 말로 ----------
// line: 따옴표 없는 대사. opts.ctx 장면, opts.reg 강제 말단계
const MARK = '⁠'; // 이미 고친 대사 표시(보이지 않는다). 사건 글을 다시 훑을 때 건너뛴다
SP.MARK = MARK;
// ---------- 같은 대사의 여러 갈래(src/data/dialogue/linebook*.js): 그 사람의 성정에 맞는 갈래를 고른다 ----------
// 열쇠는 원래 대사(숫자는 #). 갈래 안의 #은 원래 대사의 숫자로 차례대로 채운다
const LKEY = q => String(q || '').replace(/\u2060/g, '').trim().replace(/\d+/g, '#');
SP.lkey = LKEY;
SP.vary = function (P, n, q, tone) {
  const B = LIFE.LINEBOOK; if (!B || !q || q[0] === MARK) return q;
  const e = B[LKEY(q)]; if (!e) return q;
  const t = tone || (n && LIFE.talkTone ? LIFE.talkTone(n) : 'plain'), kid = n && n.age != null && n.age < 13;
  const pool = [].concat(e[t] || [], e.any || [], kid && e.kid ? e.kid : []);
  if (!pool.length) return q;
  const r = (P && P.R ? P.R() : Math.random());
  if (r < 1 / (pool.length + 1)) return q;
  const nums = String(q).match(/\d+/g) || []; let i = 0;
  return pool[Math.floor((P && P.R ? P.R() : Math.random()) * pool.length)].replace(/#/g, () => nums[Math.min(i++, nums.length - 1)] || '');
};
SP.line = function (P, n, line, opts = {}) {
  if (!line || !n || !P) return line;
  if (line[0] === MARK) return line;
  if (opts.vary !== false) line = SP.vary(P, n, line);
  const r = opts.reg ? { reg: opts.reg, humble: POLITE.has(opts.reg), hon: POLITE.has(opts.reg) } : SP.rel(P, n, opts.ctx);
  r.addr = r.addr || addrFor(P, n, r);
  let s = fit(line, r.reg, { addr: r.addr, you: r.you, humble: r.humble, hon: r.hon, proud: /^(hae|haera|hage)$/.test(r.reg), inGroup: r.kind === 'sect' || r.kind === 'man',
    keepPolite: r.reg === 'hao', keepPlain: r.reg === 'hao' && (r.rough || /^(foe|after|spar|grudge)$/.test(opts.ctx || '')) });
  if (opts.voice !== false) s = voice(P, n, s, r, opts.ctx);
  if (opts.fac !== false) s = facVoice(P, n, s, r, opts.ctx, opts.voice === false ? 0.3 : 0.55);
  return MARK + s;
};
// 글 안의 따옴표 대사를 모두 그 사람의 말로(그 글의 따옴표가 모두 n의 말일 때만 쓴다)
SP.text = function (P, n, text, opts = {}) {
  if (!text || !n || !P || typeof text !== 'string' || !/"/.test(text)) return text;
  // 태그 속성(class="sense")의 따옴표는 대사가 아니다
  return text.replace(/(=?)"([^"]+)"/g, (a, eq, q) => eq ? a : `"${SP.line(P, n, q, opts)}"`);
};
// 짝 대사([하오, 해라])에서 그 사이에 가까운 쪽을 고른다
SP.pair = function (P, n, pair) { const r = SP.rel(P, n); return Array.isArray(pair) ? (familyOf(r.reg) === 'plain' || r.reg === 'hage' ? pair[1] : pair[0]) : pair; };
SP.isPlain = function (P, n) { const r = SP.rel(P, n).reg; return r === 'hae' || r === 'haera'; };
SP.LV = LV;
})();
// 내가 그 사람에게 쓰는 말단계(내 대사를 고칠 때)
(function () {
const SP = LIFE.SP, I = () => LIFE._in;
SP.relMe = function (P, n) {
  const r = SP.rel(P, n), rels = n.rels || [], na = n.age || 30, d = na - P.age;
  const M = { master: 'hapsyo', disciple: 'haera', parent: P.age < 15 || (n.sex === 'f') ? 'haeyo' : 'hapsyo', child: 'haera', sibO: d >= 10 ? 'haeyo' : 'hae', sibY: d <= -10 ? 'haera' : 'hae',
    spouseF: P.age >= 28 ? 'hao' : 'hae', spouseM: 'haeyo', loverF: 'hae', loverM: 'haeyo', man: 'hae', swornO: 'hapsyo', sworn: 'hae', kidpal: 'hae', kid: 'hae', tokid: 'haeyo',
    serve: P.age < 15 ? 'haeyo' : 'hao', gisaeng: P.age < 15 ? 'haeyo' : 'hao', sectUp: 'hapsyo', sect: d >= 10 ? 'hae' : 'hae', mate: Math.abs(d) <= 10 ? 'hae' : d > 0 ? 'haeyo' : 'hae',
    rival: 'hae', foe: 'haera', foeWary: 'hao', friend: 'hae', friendO: 'haeyo', friendY: 'hae', official: 'hao', healer: d >= 20 ? 'hapsyo' : 'hao',
    sovereign: 'hapsyo', toElder: 'hage', toFamous: 'hao', toMaster: 'hao', elder: 'hapsyo', junior: 'hao', highElder: 'hapsyo', peerSoft: 'hao', peerCasual: 'hao', peer: 'hao' };
  const reg = M[r.kind] || 'hao';
  return { reg, humble: reg === 'hapsyo' || reg === 'haeyo', hon: reg === 'hapsyo' || reg === 'haeyo', you: reg === 'hage' ? '자네' : reg === 'hao' ? '그쪽' : '너' };
};
// 사건 글 안의 대사가 누구 말인지: 바로 앞 문장에 그 사람의 이름·지칭이 있으면 그 사람, 내가 주어면 나
const OTHER_SUBJ = /([가-힣]{1,6})(이|가|은|는)\s+(말했다|외쳤다|소리쳤다|물었다|웃었다|덧붙였다|중얼거렸다|입을 열었다|나섰다|끼어들었다)/;
function whoSaid(P, n, before) {
  const tail = before.slice(-140), sents = tail.split(/(?<=[.?!…])\s+/), last = (sents[sents.length - 1] || '').trim() || (sents[sents.length - 2] || '').trim();
  const nm = n.name || '\u0000';
  if (!last) return '';
  // 한 문장에 나와 상대가 다 나오면("내가 기웃거리자 노인이 고개를 들었다") 문장 끝에 가까운 주어가 말한 사람이다
  {
    const L = ' ' + last + ' ', role0 = (n.role || '').split(/\s+/).pop();
    const meM = [...L.matchAll(/(^|\s)(내가|나는|나도|난)\s/g)].map(m => m.index);
    const nPat = new RegExp('(' + [nm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?:이|가|은|는)?', '상대가', '상대는', '그가', '그는', '그녀가', '그녀는', '사내가', '사내는', '노인이', '노인은', '여인이', '여인은', '아이가', '아이는', '녀석이', '녀석은'].concat(role0 && role0.length >= 2 ? [role0 + '(?:이|가|은|는)'] : []).join('|') + ')', 'g');
    const nM = [...L.matchAll(nPat)].map(m => m.index);
    if (meM.length && nM.length) return Math.max(...meM) > Math.max(...nM) ? 'me' : 'n';
  }
  if (last.includes(nm)) return 'n';
  const prev = (sents[sents.length - 2] || '').trim();
  if (prev.includes(nm) && !/[가-힣](이|가|은|는)\s/.test(last.replace(/^(내|나|제)\s?[가-힣]*\s/, '')) && !/(^|\s)(내가|나는|난)\s/.test(' ' + last + ' ')) return 'n';
  if (/(^|\s)(내가|나는|나도|난|나)\s/.test(' ' + last + ' ') && !/(^|\s)(나를|내게|나에게|날)\s/.test(' ' + last + ' ')) return 'me';
  { // 일반 지칭은 그 사람의 성별·나이와 맞을 때만 그 사람이다(남자 흑도가 상대인데 "여인이 울먹였다" 뒤의 말을 그의 말로 읽던 것)
    const f = n.sex === 'f', m = n.sex === 'm', a = n.age, gen = [...last.matchAll(/(^|\s)(상대|그가|그는|그녀가|그녀는|사내가|사내는|노인이|노인은|여인이|여인은|아이가|아이는|녀석이|녀석은|그쪽이|그 사람이|그 사람은)/g)].map(x => x[2]);
    const fits = w => /^그녀|^여인/.test(w) ? !m : /^사내/.test(w) ? !f : /^노인/.test(w) ? !(a != null && a < 45) : /^아이/.test(w) ? ((a != null && a < 16) || /아이|꼬마|소년|소녀|동자|동무|또래|어린/.test(n.role || '')) : true; /* 나이를 모르는 어른을 '아이가 말했다'의 주인으로 읽지 않는다 */
    if (gen.length && fits(gen[gen.length - 1])) return 'n';
  }
  const role = (n.role || '').split(/\s+/).pop();
  if (role && role.length >= 2 && last.includes(role)) return 'n';
  // 앞 문장의 주어가 나도 그 사람도 아닌 제삼자(「촌장이 뒤에서 불렀다」「어머니가 내 등에 손을 얹었다」)면 그 사람 말이다. 뒤 문장의 「내가」로 내 말로 읽어 말씨를 바꾸지 않는다(2026-12-04: 「후회 안 하냐?」가 「후회 안 하세요?」로 바뀌던 일)
  if (thirdSubj(last)) return 'x';
  return '';
}
const THIRD = /^(어머니|아버지|할머니|할아버지|어미|아비|형|누나|언니|오빠|오라비|동생|아우|누이|삼촌|숙부|이모|고모|외숙|조카|아들|딸|며느리|아내|남편|촌장|이장|훈장|사범|교두|스승|사부|사형|사제|사저|사매|사숙|사백|장로|장문인|노인|노파|영감|할멈|할미|노승|스님|도사|아이|꼬마|소년|소녀|사내|여인|아낙|아낙네|아주머니|아저씨|처녀|총각|주인|주모|점소이|의원|약방 주인|상인|행상|포졸|포쾌|관리|병사|무사|낭인|표사|표두|두목|졸개|산적|도적|거지|이웃|동무|친구|벗|손님|나그네|하인|하녀|시녀|머슴|사공|뱃사공|어부|농부|사냥꾼|대장장이|목수|선비|서생|무인|검객|협객|살수|자객|사람들|누군가|상대)$/;
function thirdSubj(sent) {
  const ws = String(sent).trim().split(/\s+/).slice(0, /(에|에서|때|뒤|무렵|날)$/.test(String(sent).trim().split(/\s+/)[2] || '') ? 5 : 3); /* '집에 오는 길에 아버지가 물었다'처럼 때·곳 말이 앞서면 두 낱말 더 본다(2026-12-08 UI QA: 아버지 말이 사범 말씨로) */
  for (let i = 1; i < ws.length; i++) if (/^(하나|둘|셋|몇몇?|여럿)(이|가)$/.test(ws[i]) && THIRD.test(ws[i - 1])) return true; /* '아이 하나가 내 옆구리를 찔렀다' */
  for (const w of ws) {
    const m = w.match(/^([가-힣]{1,6}?)(님)?(이|가|께서|들이)$/);
    if (!m) continue;
    if (/^(내|나|제|저|그|그녀|상대)$/.test(m[1])) return false;
    return THIRD.test(m[1]) || (typeof SPK_ROLES !== 'undefined' && SPK_ROLES.includes(m[1]));
  }
  return false;
}
SP.whoSaid = whoSaid;
// 앞에서 못 가리면 대사 바로 뒤 문장("…" 내가 답했다 / "…" 그가 웃었다)으로 가린다
function whoAfter(P, n, after) {
  const f = (String(after || '').match(/^\s*([^."]{0,40}?)(?:[.?!…]|"|$)/) || [])[1] || '';
  if (!f.trim()) return '';
  if (n.name && f.includes(n.name)) return 'n';
  if (/^\s*(내가|나는|난|나도)\s/.test(f)) return 'me';
  if (/^\s*(그가|그는|그녀가|상대가|상대는|사내가|노인이|여인이|아이가|녀석이)\s/.test(f)) return 'n';
  return '';
}
SP.whoAround = (P, n, before, after) => whoSaid(P, n, before) || whoAfter(P, n, after);
SP.event = function (P, n, text, opts = {}) {
  if (!text || typeof text !== 'string' || !/"/.test(text) || !n || typeof n !== 'object' || !n.name) return text;
  // Named characters keep their authored voice. Generic actors still adapt their own
  // lines to age/status; a player's or third person's lines must not inherit that register.
  if(opts.rewriteAuthored!==true&&(window.V2_LEADS?.[n.v2id]||window.V2_LEADS?.[n.name])&&(text.match(/"[^"]+"/g)||[]).length>1)return text;
  let out = '', last = 0, prevWho = '';
  const re = /"([^"]+)"/g; let m;
  while ((m = re.exec(text))) {
    const before = text.slice(0, m.index);
    let w = whoSaid(P, n, text.slice(last ? last : 0, m.index) || before); if (w === 'x') w = 'other'; else w = w || whoAfter(P, n, text.slice(m.index + m[0].length));
    if (!w && opts.strict === false && prevWho) w = prevWho;
    if (w === 'me' && prevWho === 'other') { out += text.slice(last, m.index) + m[0]; last = m.index + m[0].length; prevWho = 'me'; continue; } /* 제삼자의 말에 답하는 내 말은 그 사람에게 하는 말이다. 이 장면 상대에게 맞춘 말씨로 바꾸지 않는다('산적이 밥값을 왜 해?'가 '왜 하세요?'로) */
    let q = m[1];
    if (text[m.index - 1] === '=') continue; // 태그 속성의 따옴표
    if (q[0] === SP.MARK) { out += text.slice(last, m.index) + m[0]; last = m.index + m[0].length; prevWho = ''; continue; }
    if (w === 'n') q = SP.line(P, n, q, { ctx: opts.ctx || 'event', voice: false });
    else if (!w && LIFE.LINEBOOK && LIFE.LINEBOOK[SP.lkey(q)]) q = SP.MARK + SP.vary(P, null, q, 'plain');
    else if (w === 'me' && opts.rewriteAuthored===true) { const r = SP.relMe(P, n); q = SP.MARK + SP.fit(q, r.reg, { you: r.you, addr: SP.addrOf ? SP.addrOf(P, n) : '', humble: r.humble, hon: r.hon, proud: !r.humble, keepPolite: r.reg === 'hao' }); }
    out += text.slice(last, m.index) + `"${q}"`; last = m.index + m[0].length; prevWho = w;
  }
  return out + text.slice(last);
};
// 그 사람을 부르는 내 호칭(내가 손아랫사람일 때)
SP.addrOf = function (P, n) {
  const rels = n.rels || [], role = n.role || '', f = n.sex === 'f', na = n.age || 30;
  if (rels.includes('스승') || rels.includes('옛 스승')) return '사부님';
  if (rels.includes('아버지')) return '아버지'; if (rels.includes('어머니')) return '어머니';
  if (/황제|천자/.test(role)) return '폐하'; if (/황후|태후/.test(role)) return '마마';
  if (/장문인/.test(role)) return '장문인'; if (/장로/.test(role)) return '장로님'; if (/당주/.test(role)) return '당주님'; if (/교두/.test(role)) return '교두님';
  if (rels.includes('사형') || /사형/.test(role)) return '사형'; if (rels.includes('사저') || /사저/.test(role)) return '사저';
  if (P.age < 15) return na >= 55 ? (f ? '할머니' : '할아버지') : na < 28 ? (f ? (P.sex === 'f' ? '언니' : '누나') : (P.sex === 'f' ? '오라버니' : '형')) : (f ? '아주머니' : '아저씨');
  if (na - P.age >= 15) return na >= 55 ? '어르신' : (f ? '부인' : '선배');
  return f ? '낭자' : '형씨';
};

// ---------- 대사를 짓는 함수들을 말씨 체계로 감싼다 ----------
// 안쪽에서 이미 고친 글은 바깥에서 다시 고치지 않는다
SP._hits = 0;
function wrap(obj, key, ctx) {
  const f = obj && obj[key]; if (typeof f !== 'function' || f._sp) return;
  const g = function (...args) {
    if (LIFE.LEV && LIFE.LEV.speak) { const t = LIFE.LEV.speak(key, args); if (t != null) { SP._hits++; return t; } } // 주연은 제 대사가 있으면 그것만 쓴다(src/engine/activities/leadev.js)
    const before = SP._hits, out = f.apply(this, args);
    if (SP._hits !== before || typeof out !== 'string' || !out) return out;
    const P = args[0], n = args[1];
    if (!P || !n || typeof n !== 'object' || !P.R) return out;
    SP._hits++;
    return SP.text(P, n, out, { ctx: typeof ctx === 'function' ? ctx(args) : ctx });
  };
  g._sp = 1; obj[key] = g;
}
SP.wrapAll = function () {
  wrap(LIFE, 'talk', a => (a[2] === 'spar' ? 'spar' : a[2] === 'foe' ? 'foe' : 'greet'));
  wrap(LIFE, 'talkAfter', 'after');
  wrap(LIFE, 'lesson', 'lesson');
  wrap(LIFE, 'friendTalk', 'friend');
  wrap(LIFE, 'bondTalk', 'bond');
  if (LIFE.V2) { wrap(LIFE.V2, 'first', 'first'); wrap(LIFE.V2, 'kid', 'first'); }
  wrap(LIFE, 'anyTalk', 'any');
};
SP.wrapAll();
})();
