// 전투 판정기(BOUT): 한 수씩 주고받는 싸움. 화면이 없다. 세 화면(일합·연의·간)과 노드 시뮬레이션이 같은 판정기를 쓴다.
//
// 2026-12-11 사용자: 기술(묘리)만으로 가르지 말고 내 속도·힘이 반영되게. 무작위성, 상대 특성의 추측·확정(외팔·약한 팔처럼
// 눈에 보이는 것과 싸우며 알게 되는 것), 경지·경험에 따른 상대의 최선의 선택, NPC도 특성·전투력·깨달음·내공을 가진다.
//
// 몸의 네 축(실제 스탯, 경지 배율이 들어간 값)
//   힘   근력·발경         위력·막기
//   속도 순발·반응·보법    차례·피하기
//   맷집 체력·강골         피해를 줄인다·숨
//   기술 정교·유연·수읽기  흘리기·허초·급소
// 차례   레전즈 아르세우스식 대기 시각. 기본 대기는 속도 비로 5~14(차이는 최대 2.8배), 묘리가 더하고 뺀다. 매번 ±0.8 흔들린다.
// 묘리   평·쾌·강·중·유·변·환. 같은 몸을 어느 축으로 쓰나를 고른다. 상성은 게임의 결 순환(유>강>변>쾌>유, engine/life.js STYLE_BEAT).
// 받기   막기(힘)·흘리기(기술 대 상대 힘)·피하기(속도)·되받아치기(수읽기·버릇). 판정은 축의 비로 확률을 내고 5~95%로 묶는다.
// 정보   상대의 몸은 처음엔 겉으로 보이는 것만, 결·빠르기·버릇·약한 곳은 받아 내며 읽혀야 확정된다. 상대도 나를 읽는다.
// 판단   상대는 수마다 기대값을 셈하고, 경험이 적을수록 난수를 크게 섞는다.
// 승산   p는 기존 자동 전투의 참고값. 수동 판정은 실제 능력·정보·상황과 선택을 쓰며, 전투마다 목표 승률로 보정하지 않는다.
(function (root) {
  "use strict";
  const CON =
    typeof module !== "undefined" && module.exports
      ? require("./conditions.js")
      : root.BOUT_CONDITIONS;
  if (!CON) throw new Error("전투 상태 모듈을 먼저 불러와야 합니다.");
  // 정순도, 기를 밖으로 내는 수, 공력대결(docs/phases/p37-energy.md)
  // 짐승의 몸과 싸움 글. 사람과 겨루는 판에는 쓰이지 않는다
  const BEAST =
    typeof module !== "undefined" && module.exports
      ? require("./beast.js")
      : root.BOUT_BEAST;
  if (!BEAST) throw new Error("짐승 모듈을 먼저 불러와야 합니다.");
  const EN =
    typeof module !== "undefined" && module.exports
      ? require("./energy.js")
      : root.BOUT_ENERGY;
  if (!EN) throw new Error("기운 모듈을 먼저 불러와야 합니다.");
  // 무공 이름의 조각이 싸움에서 하는 일(docs/phases/p38-art-worth.md 4장)
  const PC =
    typeof module !== "undefined" && module.exports
      ? require("./pieces.js")
      : root.ART_PIECE;
  if (!PC) throw new Error("무공 조각 모듈을 먼저 불러와야 합니다.");
  // 기운의 상성, 병기를 쥔 손과 겪은 싸움(같은 문서 5장·6장)
  const AF =
    typeof module !== "undefined" && module.exports
      ? require("./affinity.js")
      : root.BOUT_AFFINITY;
  const AD =
    typeof module !== "undefined" && module.exports
      ? require("./adept.js")
      : root.BOUT_ADEPT;
  if (!AF || !AD) throw new Error("상성과 숙련 모듈을 먼저 불러와야 합니다.");
  // 타고난 몸과 걸어온 길(같은 문서 11장)
  const NT =
    typeof module !== "undefined" && module.exports
      ? require("./nature.js")
      : root.BOUT_NATURE;
  if (!NT) throw new Error("특성과 갈래 모듈을 먼저 불러와야 합니다.");
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const lg = (x) => Math.log2(Math.max(1e-6, x));
  // ---------- 결·묘리 ----------
  const BEAT = { 유: "강", 강: "변", 변: "쾌", 쾌: "유" }; // 왼쪽이 오른쪽을 이긴다
  const GLYPH = { 쾌: "快", 강: "剛", 유: "柔", 변: "幻" }; // 결의 인장(화면)
  const MY = { 快: "쾌", 剛: "강", 柔: "유", 幻: "변" };
  // 결 고리의 세기(docs/phases/p36-duel-affinity.md 3절). 네 화살표가 고르게 느껴지도록 재서 맞춘 값이다. [피해, 받기 어려움]
  const RING = { 유: [1.2, 0.04], 강: [1.2, 0.04], 변: [1.44, 0.2], 쾌: [1.5, 0.21] };
  const styleMul = (a, b) => (BEAT[a] === b ? RING[a][0] : BEAT[b] === a ? 0.87 : 1);
  // 묘리: fam 결(상성), pow 위력 배율, ax 쓰는 축, wait 내 대기, sta 숨 배율, qi 내력
  const MYO = {
    평: {
      g: "平",
      fam: null,
      pow: 1.0,
      ax: "mix",
      wait: 0,
      sta: 1,
      qi: 0.03,
      name: "평(平)",
      tip: "힘과 빠르기를 고르게 쓴다",
    },
    쾌: {
      g: "快",
      fam: "쾌",
      pow: 0.75,
      ax: "spd",
      wait: -2,
      sta: 1.3,
      qi: 0.03,
      name: "쾌(快)",
      tip: "빠르기로 친다 · 차례가 당겨지고 흘려 내기 어렵다 · 얕다",
    },
    강: {
      g: "剛",
      fam: "강",
      pow: 1.42,
      ax: "str",
      wait: 3.4,
      sta: 1.2,
      qi: 0.07,
      name: "강(剛)",
      tip: "힘으로 친다 · 막는 쪽 숨을 깎는다 · 늦게 돌아온다",
    },
    중: {
      g: "重",
      fam: "강",
      pow: 1.28,
      ax: "heavy",
      wait: 3,
      sta: 1.25,
      qi: 0.07,
      name: "중(重)",
      tip: "몸무게를 싣는다 · 맞으면 상대가 굳는다",
    },
    유: {
      g: "柔",
      fam: "유",
      pow: 0.9,
      ax: "tec",
      wait: 0,
      sta: 0.9,
      qi: 0.04,
      name: "유(柔)",
      tip: "치고 나서 흘릴 자리를 잡는다 · 흘려 내면 상대가 늦어진다",
    },
    변: {
      g: "變",
      fam: "변",
      pow: 0.9,
      ax: "tec",
      wait: 0,
      sta: 1,
      qi: 0.04,
      name: "변(變)",
      tip: "허초를 섞는다 · 막기·흘리기가 흔들린다",
    },
    환: {
      g: "幻",
      fam: "변",
      pow: 0.7,
      ax: "tecspd",
      wait: -1,
      sta: 1.1,
      qi: 0.06,
      name: "환(幻)",
      tip: "잔상을 남긴다 · 맞으면 상대의 다음 수가 빗나갈 수 있다",
    },
  };
  const MYO_KEYS = Object.keys(MYO);
  const GUARDS = ["막기", "흘리기", "피하기", "되받아치기"];
  // ---------- 나만의 수(2026-12-24 사용자: 특성 대개편이 경지·전투와 따로 논다) ----------
  // 특성과 경지가 싸움에서 숫자로만 닿던 것을, 그 사람만 고를 수 있는 수로 드러낸다. 효과는 특성 등급(하·중·상·극)을 따라 커진다(K).
  // foeGuard: 상대가 받을 확률을 깎는다, dmg: 위력 배율, expose: 내 다음 받기가 어려워진다, pierce: 내력이 같거나 높으면 병기로 막을 수 없다,
  // stag: 맞으면 상대가 굳는다, calm: 다음 받기가 쉬워진다(숨 고르기 대신), eye: 처음부터 되받아칠 수 있다, flee: 몸을 빼기 쉽다
  const EYE_REF = 3, EYE_G = 0.4; // 눈이 보통 고수(셋)를 넘으면 눌러 읽는다
  const eyeIn = (e) => (e <= EYE_REF ? e : EYE_REF * Math.pow(e / EYE_REF, EYE_G));
  const AX_GAMMA = 0.3; // 바탕 스탯을 싸움 축으로 읽을 때의 눌림(specFromGame)
  const SP_K = [0, 0.7, 1, 1.3, 1.7];
  const SPECIAL = [
    { id: "force", tr: ["천생신력", "패왕지체", "마령지체", "태양지체", "무골", "장대한 체구", "묵직한 손", "거인증", "통뼈"], myo: "강", foeGuard: 0.15, dmg: 1.1, sta: 0.06, tip: "막아도 밀려난다. 숨이 많이 든다." },
    { id: "quick", tr: ["타고난 속근", "날랜 몸", "바람의 걸음", "그림자 같은 몸놀림", "가벼운 발", "뇌령지체", "발이 먼저 나감", "빠른 손목", "첫 수에 강함"], myo: "쾌", foeGuard: 0.1, wait: -1, tip: "상대가 자세를 잡기 전에 닿는다. 얕다." },
    { id: "grit", tr: ["아픔을 모름", "고통에 익숙함", "불굴의 몸", "털고 일어남", "금강지체", "철골", "도검불침", "상처투성이 몸"], when: (me) => me.hp < 0.6, myo: "중", dmg: 1.25, expose: 0.08, tip: "다친 몸을 아끼지 않는다. 받을 틈은 줄어든다." },
    { id: "rage", tr: ["광기", "분노하면 강해짐", "분노의 폭주", "불같음", "광검", "검귀", "궁지의 쥐", "위기에 강함", "뒷심"], when: (me) => me.hp < 0.5, myo: "강", dmg: 1.3, expose: 0.12, tip: "크게 들어간다. 대신 내 몸이 빈다." },
    { id: "calm", tr: ["냉정", "흔들리지 않는 심지", "기다릴 줄 앎", "강심장", "얼음 같은 칼", "담력", "정정지체"], calm: 0.1, tip: "숨을 고르며 상대를 끝까지 본다. 다음 수를 받기가 훨씬 쉬워진다." },
    { id: "dirty", tr: ["능청", "늙은 여우", "의심의 눈", "교활"], myo: "평", blur: 0.35, dmg: 0.6, tip: "눈을 흐려 상대의 다음 수가 빗나가게 한다. 떳떳한 수는 아니다." },
    { id: "eye", tr: ["매의 눈", "눈썰미", "관찰안", "이목총명", "매서운 눈", "겹눈동자", "노강호", "실전형"], passive: 1 },
    { id: "flee", tr: ["도망은 빠름", "겁", "도망친 아이"], when: (me) => me.hp < 0.4, flee: 0.15, tip: "등을 보이고 뛴다. 체면은 남지 않는다." },
    { id: "aura", realm: 6, when: (me, foe) => foe && foe.realm < me.realm, myo: "평", foeGuard: 0.3, dmg: 0.5, stag: 1, qi: 0.1, tip: "기세만으로 상대의 발을 묶는다. 위력은 약하다." },
    // 합일마다 하나뿐인 수. 그 병기를 쥐었을 때 한 판에 한 번(docs/phases/p38-art-worth.md 5장)
    { id: "unity검", unity: "검", once: 1, tr: ["신검합일"], myo: "평", foeGuard: 0.34, dmg: 1.5, qi: 0.08, tip: "칼이 가는 데로 몸이 따라간다. 언제 시작했는지 보이지 않는다." },
    { id: "unity도", unity: "도", once: 1, tr: ["인도합일"], myo: "강", foeGuard: 0.1, dmg: 1.95, expose: 0.12, sta: 0.1, tip: "막는 것째 갈라 버릴 무게다. 빗나가면 멈출 수 없다." },
    { id: "unity창", unity: "창", once: 1, tr: ["창인합일"], far: 1, myo: "평", foeGuard: 0.24, dmg: 1.55, qi: 0.08, tip: "자루 끝을 쥐고 던지듯 찌른다. 아무리 멀어도 닿는다." },
    { id: "unity권", unity: "권", once: 1, tr: ["권의일체"], myo: "유", foeGuard: 0.42, dmg: 1.35, stag: 1, tip: "칠 뜻이 보이지 않아 상대가 받을 때를 놓친다." },
    // 마기를 억지로 끌어올린다. 마공을 익힌 몸이 몰렸을 때 한 번. 몇 수 사납고, 끝나면 무너진다
    { id: "erupt", every: 1, way: "마공", once: 1, when: (me) => me.hp < 0.55, myo: "강", dmg: 1.2, erupt: 3, tip: "몇 수 동안 몹시 사나워진다. 가라앉고 나면 몸이 무너진다." },
    // 정종은 흩어진 기운을 거두어 처음으로 돌아가고, 사공은 다 진 척 상대를 불러들인다. 마공의 폭주와 같은 자리의 수다
    { id: "settle", every: 1, way: "정종", once: 1, stance: 1, when: (me) => me.hp < 0.55, tip: "흩어진 숨과 내력을 단전으로 되돌린다. 다음 수를 받기도 쉬워진다. 그동안 치지는 못한다." },
    { id: "feign", every: 1, way: "사공", once: 1, when: (me) => me.hp < 0.55, myo: "평", foeGuard: 0.36, dmg: 1.4, tip: "다 이긴 줄 알고 다가온 상대의 빈 몸을 친다. 한 번밖에 통하지 않는다." },
    // 세가와 검문은 남에게 보인 적 없는 초식을 하나씩 아껴 둔다
    { id: "heir", every: 1, way: "정공", once: 1, when: (me) => me.hp < 0.55, myo: "평", foeGuard: 0.24, dmg: 1.55, sta: 0.05, tip: "아껴 두던 수다. 처음 보는 상대는 받는 법을 모른다. 한 번 보이면 그만이다." },
    // 동귀어진: 누구에게나 있으나 목숨을 건 싸움에서 몰렸을 때 한 번뿐이다(specialMoves가 덧붙이고 strike 대신 doom이 푼다)
    { id: "doom", every: 1, myo: "강", tip: "막지 않고 들어간다. 쓰러지면 죽는다." },
  ];
  // 기를 밖으로 내는 수(energy.js EMIT)는 경지, 단계, 익힌 무공의 등급이 연다. 이름과 설명만 여기서 함께 찾는다
  for (const e of EN.EMIT) SPECIAL.push(Object.assign({ every: 1 }, e));
  const DOOM_HP = 0.35;
  const SPECIAL_BY = Object.fromEntries(SPECIAL.map((x) => [x.id, x]));
  // 나만의 수의 이름: 그 수를 내는 초식의 병기에 맞춘다(간·일합이 같이 쓴다)
  const wKey = (form) => { const w = String((form && form.weapon) || ""); return ["검", "도", "창", "봉", "부", "편", "권", "장", "지", "조", "각", "퇴"].find((k) => w.includes(k)) || (w ? "검" : "권"); };
  // 병기마다 다른 기의 이름(engine/cultivation/qi.js TOOL과 같다). tier 1 기, 2 강
  const qiWord = (w, tier) => tier > 1 ? `${({ 부: "부", 퇴: "각" })[w] || w}강` : ({ 권: "권풍", 장: "장풍", 지: "지풍", 각: "퇴풍", 퇴: "퇴풍" })[w] || `${w}기`;
  function specialName(id, form, short) {
    const w = wKey(form), bare = /^(권|장|지|조|각|퇴)$/.test(w);
    // 일합의 패는 세로로 짧게 쓴다
    if (short) return ({ force: "밀어치기", quick: "선수치기", grit: "상처무시", rage: "광분", dirty: "눈가림", qiblade: qiWord(w, 1), silk: "검사", gang: qiWord(w, 2), shot: "탄강", ring: "강환", fly: bare ? "격공" : "이기어검", mind: "심검", aura: "기세", erupt: "마기폭주", settle: "귀원", feign: "거짓패배", heir: "비전일수", unity검: "검신일체", unity도: "일도양단", unity창: "놓은창", unity권: "빈주먹", doom: "동귀어진", calm: "지켜보기", flee: "달아나기" })[id] || "";
    return ({
      force: bare ? "막는 팔째 힘으로 밀어붙인다" : `${({ 검: "칼", 도: "칼", 창: "창대", 봉: "봉", 부: "도끼", 편: "채찍" })[w] || "병기"}째 힘으로 밀어붙인다`,
      quick: "상대가 자세를 잡기 전에 파고든다",
      grit: "상처를 무시하고 그대로 들어간다",
      rage: "피를 보고 미친 듯이 몰아친다",
      calm: "숨을 죽이고 끝까지 지켜본다",
      dirty: "흙을 차올려 눈을 가린다",
      flee: "등을 돌려 달아난다",
      qiblade: ({ 검: "검기를 뿜어 벤다", 도: "도기를 실어 내리찍는다", 창: "창끝에 기를 실어 꿰뚫는다", 봉: "봉에 기를 실어 내려친다", 부: "도끼날에 기를 실어 쪼갠다", 편: "채찍에 기를 실어 후린다", 권: "권풍을 쏘아 보낸다", 장: "장풍을 쏘아 보낸다", 지: "지풍을 쏘아 보낸다", 조: "손끝에 기를 세워 할퀸다", 각: "발끝에 기를 실어 찬다", 퇴: "발끝에 기를 실어 찬다" })[w] || "내력을 실어 뿜어낸다",
      silk: bare ? "기를 실처럼 뽑아 찌른다" : `${qiWord(w, 1)}를 실처럼 뽑아 휘감는다`,
      gang: `${qiWord(w, 2)}으로 막는 것째 ${bare ? "부순다" : "끊는다"}`,
      shot: bare ? `${qiWord(w, 2)}을 쏘아 보낸다` : `${qiWord(w, 2)}을 끊어 쏜다`,
      ring: "강기의 고리로 사방을 덮는다",
      fly: bare ? "닿지 않는 데서 손바람으로 친다" : `${({ 검: "검", 도: "도", 창: "창", 봉: "봉", 부: "도끼", 편: "채찍" })[w] || "병기"}${/^(검|창|봉|편)$/.test(w) ? "을" : "를"} 띄워 날린다`,
      mind: bare ? "뜻만으로 친다" : "뜻만으로 벤다",
      aura: "기세만으로 짓누른다",
      erupt: "눌러 둔 마기를 한꺼번에 푼다",
      settle: "눈을 반쯤 감고 기운을 거두어들인다",
      feign: "무릎을 꿇는 척하다가 친다",
      heir: "아껴 둔 초식을 꺼낸다",
      unity검: "칼이 가는 대로 몸을 맡긴다",
      unity도: "칼의 무게에 온몸을 얹는다",
      unity창: "창을 놓았다가 자루 끝을 다시 쥔다",
      unity권: "주먹을 쥐지 않고 친다",
      doom: "함께 죽을 각오로 뛰어든다",
    })[id] || "";
  }
  // 게임 인물에게 열린 나만의 수(특성 이름과 등급, 경지)
  function specialsOf(L, P) {
    const out = [],
      names = (P.traits || []).map((t) => (typeof t === "string" ? { n: t } : t));
    for (const sp of SPECIAL) {
      if (sp.every) continue;
      if (sp.realm != null) {
        if ((P.realm || 0) >= sp.realm) out.push({ id: sp.id, k: 1 });
        continue;
      }
      const t = names.find((x) => sp.tr.includes(x.n));
      if (!t) continue;
      const lv = L.TG && L.TG.lv && t.fx ? L.TG.lv(P, t) || 3 : 3;
      out.push({ id: sp.id, k: SP_K[clamp(lv | 0, 1, 4)] });
    }
    return out;
  }
  // 갈래의 한 수: 몰렸을 때 한 판에 한 번
  const WAY_MOVE = { 마공: "erupt", 정종: "settle", 사공: "feign", 정공: "heir" };
  const wayMove = (f) => { const id = WAY_MOVE[f.road || f.way]; return id && (f.realm || 0) >= 2 && !(f.used || {})[id] && f.hp < 0.55 ? Object.assign({ qi: 0 }, SPECIAL_BY[id], { k: 1 }) : null; };
  // 귀원: 흩어진 숨과 내력을 거두고 몸에 든 삿된 것을 밀어낸다
  function settle(f, ev) {
    (f.used = f.used || {}).settle = 1;
    f.sta = clamp(f.sta + 0.28, 0, 1);
    f.qi = clamp(f.qi + 0.25, 0, 1);
    f.calm = 0.16;
    for (const k of ["demonic", "heartDemon", "fear", "confusion", "qiDeviation", "internal"]) { const c = (f.conditions || {})[k]; if (c && (c.power -= 0.35) <= 0.05) delete f.conditions[k]; }
    ev.push({ k: "settle", who: f.id });
  }
  const unityOk = (f, sp) => !sp.unity || (!(f.used || {})[sp.id] && AD.KIND_G[kOf(f)] === sp.unity);
  const spOf = (f, id) => (f.specials || []).find((x) => x.id === id);
  // 지금 고를 수 있는 나만의 수(화면이 묻는다). 이름은 화면이 병기에 맞춰 붙인다
  function specialMoves(B, target = B.main) {
    const me = B.fighters.me,
      foe = B.fighters[target];
    const doom = B.spec.lethal && !B.spec.spar && !B.doomed && foe && foe.alive && !foe.mob && me.hp < DOOM_HP ? [Object.assign({}, SPECIAL_BY.doom, { k: 1 })] : [];
    const em = foe && foe.alive ? EN.emitPick(me, foe, gapOf(B, me, foe)) : null;
    const er = foe && foe.alive && !B.guide && wayMove(me);
    return doom.concat(er ? [er] : [], em ? [em] : [], (me.specials || [])
      .map((x) => Object.assign({}, SPECIAL_BY[x.id], { k: x.k }))
      .filter((sp) => sp && !sp.passive && (!sp.when || sp.when(me, foe)) && (!sp.flee || B.spec.canFlee) && (!sp.qi || me.qi >= sp.qi) && unityOk(me, sp)));
  }
  // 예전 화면의 무게 이름을 묘리로 읽는다
  const W2M = { 속공: "쾌", 보통: "평", 강공: "강" };
  const MULT = [1, 1, 1.5, 2, 3, 5, 8, 15, 30],
    STAGE = [1, 1.18, 1.36];
  let BASE_DMG = 0.2,
    KA = 0.45,
    PIN = [1.07, 0.94, 0.03]; // 합공: 에워싼 쪽의 힘, 에워싸인 쪽의 힘, 받는 확률의 차이
  // 상처: 부위마다 얕은 상처 · 상처 · 깊은 상처(뼈·힘줄). 화면에는 Ⅰ·Ⅱ·Ⅲ 대신 이 말을 쓴다(2026-12-15 사용자). 같은 곳을 또 맞으면 깊어진다(2026-12-11 사용자: 좀보이드처럼).
  // 칼 쥔 팔은 힘·기술을, 다른 팔은 막기를, 두 다리는 빠르기·피하기를, 몸통은 맷집을 깎는다. 깊은 상처는 피가 멎지 않는다
  const PART = ["왼팔", "오른팔", "왼다리", "오른다리", "몸통"];
  const ROMAN = ["", "Ⅰ", "Ⅱ", "Ⅲ"],
    WNAME = ["", "얕은 상처", "상처", "깊은 상처"];
  const lvOf = (f, p) => (f.hurt && f.hurt[p]) | 0;
  const swordArm = (f) => {
    const hand = (f.traits || []).includes("왼손잡이") ? "왼팔" : "오른팔";
    return (f.missing || []).includes(hand)
      ? hand === "왼팔"
        ? "오른팔"
        : "왼팔"
      : hand;
  };
  const offArm = (f) => (swordArm(f) === "왼팔" ? "오른팔" : "왼팔");
  const armF = (f) =>
    (1 - 0.08 * lvOf(f, swordArm(f))) * CON.limb(f, swordArm(f));
  const legF = (f) =>
    (1 - 0.05 * (lvOf(f, "왼다리") + lvOf(f, "오른다리"))) *
    CON.mod(f, "speed");
  const hurtTxt = (p, lv) => `${p} ${WNAME[lv]}`;
  // 결별 몸의 기울기(NPC·장면 인물): 힘·속도·맷집·기술
  const PROFILE = {
    강: [1.2, 0.9, 1.15, 0.9],
    쾌: [0.9, 1.25, 0.9, 1.0],
    유: [0.92, 1.0, 1.0, 1.2],
    변: [0.95, 1.1, 0.9, 1.15],
  };
  // ---------- 특성: 싸움에 닿는 것은 하나씩 따로(data/traits.js) ----------
  // vis: 처음부터 눈에 보인다. guess: 그럴 것 같다고만 보이고 싸우며 확정된다. ax: 축 배율(NPC만, 주인공은 이미 스탯 한도에 들어 있다)
  const TR = {
    외팔: {
      vis: 1,
      ax: [0.85, 1, 1, 0.9],
      block: -0.15,
      say: "한쪽 소매가 비어 있다",
    },
    절름발이: {
      vis: 1,
      ax: [1, 0.8, 1, 1],
      evade: -0.2,
      say: "한쪽 다리를 전다",
    },
    맹인: { vis: 1, blindImmune: 1, say: "눈이 멀었다. 대신 귀로 본다" },
    귀머거리: { mobHit: 0.06, say: "뒤에서 오는 소리를 못 듣는다" },
    왼손잡이: { guess: 1, early: 0.08, say: "왼손잡이다" },
    양손잡이: { block: 0.05, say: "양손을 고르게 쓴다" },
    철골: { ax: [1, 1, 1.2, 1], say: "뼈가 쇠처럼 단단하다" },
    유리몸: { ax: [1, 1, 0.8, 1], maim: 1.5, say: "몸이 약하다. 쉽게 다친다" },
    연골: { ax: [1, 1, 1, 1.1], parry: 0.05, say: "관절이 유난히 부드럽다" },
    무골: { ax: [1.05, 1.05, 1.05, 1.05], say: "타고난 무골이다" },
    공령지체: { insight: 1.5, eye: 0.3, say: "기운을 읽는 몸이다" },
    "외가의 재능": { ax: [1.08, 1, 1.08, 1], say: "몸이 단단히 단련되어 있다" },
    "장대한 체구": {
      vis: 1,
      ax: [1.12, 0.94, 1.05, 1],
      bigTarget: 0.05,
      say: "몸집이 크다",
    },
    "왜소한 체구": {
      vis: 1,
      ax: [0.9, 1.08, 0.95, 1],
      evade: 0.05,
      say: "몸집이 작고 날렵하다",
    },
    "매의 눈": { eye: 0.5, say: "눈이 매섭다" },
    실전형: { exp: 0.2, say: "싸움판에서 큰 사람이다" },
    천살성: { dread: 0.12, say: "살기가 짙다" },
    자폐: { read: 1.3, say: "한 가지에 깊이 몰두한다" },
    // 하늘이 낸 몸. 상대가 지녔을 때 싸우다 드러난다(주인공은 스탯에 이미 들어 있다)
    검골지체: { ax: [1.08, 1.05, 1.02, 1.15], say: "칼이 팔의 일부처럼 움직이는 몸이다" },
    정정지체: { ax: [1.04, 1, 1.08, 1.06], say: "중심이 한 번도 흐트러지지 않는 몸이다" },
    뇌령지체: { ax: [1.05, 1.16, 0.98, 1.03], say: "몸에 번개가 도는 듯 손이 빠르다" },
    마령지체: { ax: [1.15, 1.04, 1.06, 1], say: "마기가 뼛속까지 스민 몸이다" },
    패왕지체: { ax: [1.14, 1.04, 1.05, 0.98], say: "거칠게 칠수록 힘이 붙는 몸이다" },
    금강지체: { ax: [1.05, 0.98, 1.22, 1], say: "살갗과 뼈가 칼을 받아 내는 몸이다" },
    태음지체: { ax: [1.03, 1.03, 1.06, 1.13], say: "숨결마다 찬 기운이 서리는 몸이다" },
    극음지체: { ax: [1.02, 1.03, 1.04, 1.11], say: "손끝에서 한기가 배어 나오는 몸이다" },
    화행지체: { ax: [1.13, 1.03, 1, 1.02], say: "닿는 곳마다 열이 오르는 몸이다" },
    천생신력: { ax: [1.2, 0.98, 1.06, 0.97], say: "타고난 힘이 사람 같지 않다" },
    능소화: { early: 0.1, block: -0.06, say: "웃는 얼굴로 말을 걸면서 손은 벌써 소매 안에 있다" },
    설중매: { parry: 0.06, say: "먼저 치지 않는다. 첫 수를 받아 내려고 기다린다" },
    단음절맥: { ax: [0.95, 1, 0.9, 1.04], say: "기맥이 약해 숨이 짧다" },
  };
  const trOf = (f) => (f.traits || []).map((n) => TR[n]).filter(Boolean);
  const trSum = (f, k) => trOf(f).reduce((a, t) => a + (t[k] || 0), 0);
  const hasTr = (f, n) => (f.traits || []).includes(n);
  // 버릇: 그 묘리를 낼 때의 버릇. 읽히면 그 묘리의 기척에 속지 않고, 되받아치기가 쉬워진다
  const HABIT = {
    강: "크게 칠 때 왼 어깨가 먼저 내려간다",
    중: "무게를 실을 때 뒷발 뒤꿈치가 들린다",
    쾌: "빠르게 찌르기 전에 숨을 한 번 들이켠다",
    유: "흘리려 할 때 팔꿈치가 몸에 붙는다",
    변: "허초를 낼 때 눈이 먼저 그쪽으로 간다",
    환: "잔상을 낼 때 발끝이 먼저 돈다",
    평: "물러설 때 늘 오른발이 먼저 빠진다",
  };
  // 기척: 그 묘리를 내기 직전에 보이는 것
  const TELL = {
    평: "자세를 고른다",
    쾌: "칼끝이 가볍게 떨린다",
    강: "어깨에 힘이 들어간다",
    중: "무게중심이 앞발로 쏠린다",
    유: "힘을 빼고 기다린다",
    변: "끝이 흐릿하게 갈라진다",
    환: "형체가 겹쳐 보인다",
  };

  // ---------- 싸움꾼 ----------
  // f = { id, n, img, rk, realm, stage, side, mob, sty, forms, ax:{str,spd,tough,tec}|base, qiLv, myos:{k:lv}, traits, exp, eye, wit, habits, hurt, oldHurt, hp, endur, readLv }
  function mkFighter(f) {
    const x = Object.assign(
      {
        hp: 1,
        qi: 1,
        sta: 1,
        stance: null,
        alive: true,
        t: 0,
        last: -1,
        chain: 0,
        blur: 0,
        open: 0,
        sty: "강",
      },
      f,
    );
    CON.init(x);
    x.hurt = Object.fromEntries(
      Object.entries(f.hurt || {}).filter(([p]) => !x.missing.includes(p)),
    );
    x.initialHurt = Object.assign({}, x.hurt);
    x.oldHurt = (f.oldHurt || []).slice();
    x.recent = [];
    x.traits = (f.traits || []).slice();
    x.ax = Object.assign(
      {},
      f.ax || axesOf(x.realm | 0, x.stage | 0, x.sty, x.base, x.traits),
    );
    x.qiLv = f.qiLv != null ? f.qiLv : realmQi(x.realm | 0);
    x.emit = f.emit || 0;
    x.acts = 0;
    if (!x.mob) x.inner = (f.inner || []).concat(NT.nature(f.nat ? f.nat.map((t) => t[0]) : x.traits, f.nat ? (n) => f.nat.find((t) => t[0] === n)[1] : null), NT.way(f.road || f.way, f.realm));
    x.exp = clamp(
      (f.exp != null ? f.exp : 0.15 + 0.08 * (x.realm | 0)) + trSum(x, "exp"),
      0,
      1,
    );
    x.eye = Math.max(0.3, (f.eye != null ? f.eye : 1) + trSum(x, "eye"));
    x.endur = f.endur || 1;
    x.myos = Object.assign({}, f.myos || defaultMyos(x));
    if (x.myos.평 == null) x.myos.평 = 0;
    if (x.mob) {
      x.count = x.count || 5;
      x.hp = 1;
    }
    x.forms = (f.forms && f.forms.length ? f.forms : defaultForms(x))
      .filter((m) => !(x.missing.length && m.hands === 2))
      .map((m) =>
        Object.assign({}, m, {
          weapon: m.weapon || x.weapon,
          sty: m.sty || MY[m.my] || x.sty,
          pow: m.pow || 0.5,
        }),
      );
    if (!x.forms.length)
      x.forms = [{ n: "발차기", kind: "blunt", pow: 0.3, t: "공" }];
    x.initialConditions = CON.snapshot(x);
    x.habits = (f.habits || pickHabits(x)).slice();
    return x;
  }
  const realmQi = (r) =>
    r >= 6 ? 6 : r >= 5 ? 5 : r >= 4 ? 3 : r >= 3 ? 1 : 0;
  function axesOf(realm, stage, sty, base, traits) {
    const p = base || PROFILE[sty] || PROFILE.강,
      k = 100 * MULT[clamp(realm, 0, 8)] * STAGE[clamp(stage, 0, 2)];
    const ax = { str: k * p[0], spd: k * p[1], tough: k * p[2], tec: k * p[3] };
    for (const n of traits || []) {
      const t = TR[n];
      if (t && t.ax) {
        ax.str *= t.ax[0];
        ax.spd *= t.ax[1];
        ax.tough *= t.ax[2];
        ax.tec *= t.ax[3];
      }
    }
    return ax;
  }
  // 결에서 묘리: 경지가 오를수록 쓰는 묘리가 늘고 깊어진다
  function defaultMyos(x) {
    const fam = {
      강: ["강", "중"],
      쾌: ["쾌", "환"],
      유: ["유", "쾌"],
      변: ["변", "환"],
    }[x.sty] || ["강", "중"];
    const r = x.realm | 0,
      out = { 평: 0 },
      lv = clamp(Math.floor(r / 2), 0, 4);
    out[fam[0]] = lv;
    if (r >= 2) out[fam[1]] = Math.max(0, lv - 1);
    const more = ["쾌", "강", "유", "변", "중", "환"].filter(
      (k) => !(k in out),
    );
    for (let i = 0; i < (r >= 6 ? 4 : r >= 4 ? 2 : r >= 3 ? 1 : 0); i++)
      out[more[(i * 2 + r) % more.length]] = Math.max(0, lv - 2);
    return out;
  }
  function pickHabits(x) {
    const ks = Object.keys(x.myos || {}).filter((k) => HABIT[k] && k !== "평");
    return ks.length ? [ks[(x.realm | 0) % ks.length]] : ["평"];
  }
  function defaultForms(x) {
    const s = x.sty || "강";
    const W = /^(권|장|각)$/.test(x.weapon || "") ? {
      쾌: ["곧은 주먹", "잇단 주먹", "발등 차기"],
      강: ["내려치기", "어깨 들이받기", "통짜 주먹"],
      유: ["손목 꺾기", "흘려 넘기기", "엎어 메치기"],
      변: ["헛주먹", "발 걸기", "돌아 치기"],
    }[s] || ["내려치기", "어깨 들이받기", "통짜 주먹"] : {
      쾌: ["일섬", "연환", "추혼"],
      강: ["내려찍기", "쓸어 베기", "개산"],
      유: ["흘려 찌르기", "감아 돌리기", "면장"],
      변: ["허초", "분광", "환영"],
    }[s] || ["내려찍기", "쓸어 베기", "개산"];
    return W.map((n, i) => ({
      n,
      my: GLYPH[s],
      sty: s,
      pow: 0.42 + i * 0.1,
      t: i === 2 ? "살" : "공",
    }));
  }
  // 묘리가 쓰는 축의 값(다친 곳이 깎는다)
  function axv(f, mk) {
    const a = f.ax,
      h = f.hurt || {};
    const arm = armF(f),
      leg = legF(f);
    void h;
    switch ((MYO[mk] || MYO.평).ax) {
      case "spd":
        return a.spd * leg;
      case "str":
        return a.str * arm;
      case "heavy":
        return (a.str * arm + a.tough) / 2;
      case "tec":
        return a.tec * arm;
      case "tecspd":
        return (a.tec + a.spd * leg) / 2;
      default:
        return (a.str * arm + a.spd * leg) / 2;
    }
  }
  const power4 = (f) =>
    Math.pow(f.ax.str * f.ax.spd * f.ax.tough * f.ax.tec, 0.25);

  // ---------- 판 ----------
  // spec = { p, me, allies:[], foes:[], lethal, spar, guide, seed, maxTurns, ambush }
  function create(spec) {
    const R = rng(spec.seed == null ? (Math.random() * 1e9) | 0 : spec.seed);
    const B = {
      spec,
      R,
      clock: 0,
      turn: 0,
      log: [],
      over: null,
      fighters: {},
      insights: [],
      foeGain: [],
      dono: false,
      nIns: 0,
      guide: !!spec.guide,
      teach: !!spec.teach, // 내가 아랫사람에게 지도비무를 해 준다(2026-12-15 사용자)
      items: Object.assign({}, spec.items || {}),
      usedItems: {},
    };
    const all = [
      mkFighter(Object.assign({ id: "me", side: "me" }, spec.me)),
      ...(spec.allies || []).map((a) =>
        mkFighter(Object.assign({ side: "ally" }, a)),
      ),
      ...(spec.foes || []).map((a) =>
        mkFighter(Object.assign({ side: "foe" }, a)),
      ),
    ];
    all.forEach((f) => (B.fighters[f.id] = f));
    const named = all.filter((f) => !f.mob);
    B.sref = Math.exp(
      named.reduce((a, f) => a + Math.log(f.ax.spd), 0) /
        Math.max(1, named.length),
    );
    const mainSpec =
      (spec.foes || []).find((f) => !f.mob) || (spec.foes || [])[0];
    B.main = mainSpec ? mainSpec.id : null;
    B.duel = named.length === 2 && all.length === 2; // 거리는 일대일에서만 센다
    B.gaps = {};
    // 승산은 참고 정보다. 피해를 바꿔 목표 승률을 강제하지 않는다.
    const me = B.fighters.me,
      mf = B.fighters[B.main];
    B.A = 1;
    me.cost = clamp(spec.context?.cost || 1, 0.5, 2);
    // 처음 차례: 모두 기본 대기의 절반 안팎. 살기가 짙은 쪽은 상대의 숨을 먼저 깎는다
    all.forEach((f) => {
      f.t = baseWait(B, f) * (0.45 + 0.25 * R());
    });
    if (spec.ambush === "me" || spec.yields) me.t = 0;
    else if (spec.ambush === "foe" && mf) mf.t = 0;
    for (const f of all) {
      const d = trSum(f, "dread");
      if (d)
        foesOf(B, f).forEach((o) => {
          o.sta = clamp(o.sta - d, 0.3, 1);
        });
    }
    // 정보: 내가 상대에 대해 아는 것(info), 상대가 나에 대해 아는 것(readMe)
    for (const f of all)
      if (f.id !== "me" && f.side === "foe") {
        f.info = mkInfo(B, me, f);
        f.readMe = mkInfo(B, f, me);
        if (f.met) {
          f.info.pts = f.met.me || 0;
          f.readMe.pts = f.met.him || 0;
          gainRead(B, me, f, 0, []);
          gainRead(B, f, me, 0, []);
        }
      }
    if (typeof window !== "undefined") window.STATUS_BOUT = B;
    B.toxinStock = Object.assign({}, spec.toxinStock || {});
    B.usedToxins = {};
    return B;
  }
  function rng(s) {
    let a = s >>> 0 || 1;
    return () => {
      a ^= a << 13;
      a ^= a >>> 17;
      a ^= a << 5;
      return ((a >>> 0) % 1e6) / 1e6;
    };
  }
  const alive = (B, id) =>
    B.fighters[id] && B.fighters[id].alive && !B.fighters[id].gone;
  const foesOf = (B, f) =>
    Object.values(B.fighters).filter(
      (x) =>
        x.alive &&
        !x.gone &&
        (f.side === "foe" ? x.side !== "foe" : x.side === "foe"),
    );

  // ---------- 정보: 보임·추측·확정 ----------
  // who가 tgt를 얼마나 아는가. est는 추측한 몸(눈이 나쁠수록 크게 틀린다), pts는 읽은 정도
  function mkInfo(B, who, tgt) {
    const err = 0.35 / Math.max(0.5, who.eye),
      R = B.R;
    const wob = () => Math.exp((R() * 2 - 1) * err);
    const est = {
      str: tgt.ax.str * wob(),
      spd: tgt.ax.spd * wob(),
      tough: tgt.ax.tough * wob(),
      tec: tgt.ax.tec * wob(),
    };
    const wrongSty = R() < clamp(0.45 - 0.2 * who.eye, 0.05, 0.4);
    const others = Object.keys(BEAT).filter((s) => s !== tgt.sty);
    const seen = new Set((tgt.traits || []).filter((n) => TR[n] && TR[n].vis));
    // 옛 상처는 눈이 밝으면 처음부터 보인다(감싼 붕대, 아끼는 팔)
    if (who.eye >= 1.5)
      for (const p of tgt.oldHurt || []) seen.add("hurt:" + p);
    return {
      pts: 0,
      est,
      estSty: wrongSty ? others[(R() * others.length) | 0] : tgt.sty,
      styK: false,
      spdK: false,
      habitK: false,
      weakK: false,
      myoSeen: {},
      seen,
      guessed: new Set((tgt.traits || []).filter((n) => TR[n] && TR[n].guess)),
    };
  }
  // 몸을 얼마나 정확히 아는가(0 추측 ~ 1 확정)
  const know = (inf) => (inf ? clamp(inf.pts / 3, 0, 1) : 1);
  function estAx(inf, tgt) {
    const k = know(inf);
    const o = {};
    for (const a of ["str", "spd", "tough", "tec"])
      o[a] = inf.est[a] * (1 - k) + tgt.ax[a] * k;
    return o;
  }
  const STY_N = { 쾌: "빠른", 강: "무거운", 유: "부드러운", 변: "변화가 많은" };
  const weakPart = (f) =>
    Object.keys(f.hurt || {})
      .filter((p) => f.hurt[p])
      .sort(
        (x, y) =>
          f.hurt[y] - f.hurt[x] ||
          (f.oldHurt || []).includes(y) - (f.oldHurt || []).includes(x),
      )[0] || null;
  // 눈앞에서 생긴 상처는 서로 안다
  function markSeen(B, d, pt) {
    const me = B.fighters.me;
    if (d.id === "me") {
      for (const f of Object.values(B.fighters))
        if (f.readMe) f.readMe.seen.add("hurt:" + pt);
    } else if (d.info) d.info.seen.add("hurt:" + pt);
    void me;
  }
  // 지속 피해는 양쪽에 같은 경과 시간을 적용한다.
  const statusOf = (B, id) => {
    const f = B.fighters[id];
    return f ? CON.status(f, id === "me" || f.side === "ally") : [];
  };
  // 읽기를 쌓는다: 받아 내면 크게, 보기만 해도 조금. 쌓이면 결 → 숨은 특성 → 빠르기 → 버릇 → 약한 곳 순으로 확정된다
  function gainRead(B, who, tgt, amt, ev) {
    const inf = viewOf(B, who, tgt);
    if (!inf || tgt.mob) return;
    const early = B.turn < 4 && hasTr(tgt, "왼손잡이") ? 0.6 : 1;
    inf.pts +=
      amt *
      who.eye *
      CON.mod(who, "read") *
      (hasTr(who, "자폐") ? 1.3 : 1) *
      (1 + 0.3 * mindOf(who, "grasp")) *
      early;
    const tell = (what, text) => {
      if (who.id === "me") ev.push({ k: "learn", who: tgt.id, what, text });
      else if (what === "habit" && tgt.id === "me")
        ev.push({ k: "readMe", who: who.id });
    };
    if (!inf.styK && inf.pts >= 1) {
      inf.styK = true;
      const was = inf.estSty;
      inf.estSty = tgt.sty;
      tell(
        "sty",
        was !== tgt.sty
          ? `${J(tgt.n, "은는")} ${STY_N[was]} 결이 아니었다. ${STY_N[tgt.sty]} 결이다.`
          : `${J(tgt.n, "은는")} 역시 ${STY_N[tgt.sty]} 결이다.`,
      );
    }
    if (inf.guessed.size && inf.pts >= 1.2) {
      for (const g of inf.guessed) {
        inf.seen.add(g);
        tell("trait", `${J(tgt.n, "은는")} ${TR[g].say}.`);
      }
      inf.guessed.clear();
    }
    if (!inf.spdK && inf.pts >= 1.5) {
      inf.spdK = true;
      tell("spd", `${tgt.n}의 빠르기가 손에 잡힌다. 언제 들어올지 보인다.`);
    }
    if (!inf.habitK && inf.pts >= 2.2 && tgt.habits && tgt.habits.length) {
      inf.habitK = true;
      tell(
        "habit",
        `${tgt.n}의 버릇 하나가 눈에 들어왔다 — ${HABIT[tgt.habits[0]]}.`,
      );
    }
    if (!inf.weakK && inf.pts >= 3) {
      const w = weakPart(tgt);
      inf.weakK = true;
      if (w && !inf.seen.has("hurt:" + w)) {
        inf.seen.add("hurt:" + w);
        tell(
          "weak",
          `${J(tgt.n, "은는")} ${J(w, "을를")} 아낀다. ${WNAME[lvOf(tgt, w)]}가 있다.`,
        );
      }
    }
  }
  // 이름판에 적을 것: 확정(sure)과 추측(guess)
  function seenOf(B, id) {
    const f = B.fighters[id];
    if (!f || !f.info)
      return {
        sure: [],
        guess: [],
        sty: f ? f.sty : null,
        styK: true,
        spdK: true,
      };
    const inf = f.info,
      sure = [],
      guess = [];
    for (const s of inf.seen) {
      if (s.startsWith("hurt:")) {
        const pt = s.slice(5),
          lv = lvOf(f, pt);
        if (lv) sure.push(hurtTxt(pt, lv));
      } else sure.push(TR[s] ? TR[s].say : s);
    }
    for (const g of inf.guessed) guess.push(`${TR[g].say}?`);
    sure.push(...statusOf(B, id));
    if (inf.habitK) sure.push(`버릇: ${HABIT[f.habits[0]]}`);
    return {
      sure,
      guess,
      styK: inf.styK,
      sty: inf.styK ? f.sty : inf.estSty,
      spdK: inf.spdK,
      know: know(inf),
    };
  }

  // ---------- 차례 ----------
  function baseWait(B, f) {
    const w = 10 * Math.pow(B.sref / Math.max(1, f.ax.spd * legF(f)), PACE);
    return clamp(w, 3.8, 15) * (f.sta < 0.25 ? 1.1 : 1) * (1 - 0.14 * (f.mom || 0));
  }
  // 기세: 한 사람이 지금 판을 쥔 정도(-1~1). 들어가면 오르고, 읽히거나 흘려지거나 손이 꼬이면 내려간다. 기세를 쥔 쪽은 차례가 조금 빨리 돈다
  const MOM = { hit: 0.16, break: 0.12, slip: 0.2, block: -0.05, evade: -0.14, parry: -0.2, counter: -0.34, miss: -0.2 };
  function swing(a, d, k, e) {
    const v = MOM[k];
    if (!v || a.mob || d.mob) return;
    const wasA = a.mom || 0,
      wasD = d.mom || 0,
      add = e && e.fumble ? -0.32 : v + (e && e.crit ? 0.1 : 0);
    a.mom = clamp(wasA * 0.9 + add, -1, 1);
    d.mom = clamp(wasD * 0.9 - add, -1, 1);
    // 크게 눌리던 쪽이 흘리거나 되받으면 판이 뒤집힌다
    if ((k === "parry" || k === "counter") && wasD <= -0.45) {
      d.mom = 0.25;
      a.mom = -0.2;
      if (e) e.turnover = d.id;
    }
  }
  // 친 쪽의 다음 차례가 뒤로 밀리는 몫(제 대기에 대한 비율). 그만큼 받은 쪽이 이어서 움직인다
  const LAG = { parry: 0.3, counter: 0.4, evade: 0.12, miss: 0.25 };
  function lagOf(B, a, d, k, x = 0) {
    // 힘을 실은 수는 이미 늦게 돌아온다. 거기에 온전히 더하면 강한 결이 설 자리가 없다
    const heavy = /강|중/.test(a.recentMyo || "") ? 0.5 : 1;
    a.lag = (a.lag || 0) + (LAG[k] + x) * heavy * baseWait(B, a);
  }
  // 손에 익지 않은 초식은 가끔 꼬인다
  const fumbleP = (B, a, form) => (form.hand == null && a.hand0 == null) || a.mob ? 0 : clamp(-0.2 * (handOf(B, a, form) + 0.15), 0, 0.17) * (kOf(a, form) === "편" ? 1.4 : 1) * (1 - 0.5 * clamp(a.exp || 0, 0, 1));
  // 묘리를 쓴 뒤 내 대기에 더해지는 몫(쾌는 이어 쓸수록 덜 당겨진다. 쾌가 깊으면 덜 준다)
  // 속공과 강공의 몫은 제 빠르기에 비례한다. 빠른 사람의 속공은 한 차례를 더 끼워 넣고, 강공은 차례를 내준다
  function myoWait(B, f, mk, form) {
    const w = baseWait(B, f),
      m = MYO[mk] || MYO.평,
      hand = form && (form.hand != null || f.hand0 != null) ? -0.06 * w * handOf(B, f, form) : 0;
    if (mk === "쾌") return hand - w * ([0.4, 0.2, 0.04][clamp(f.chain, 0, 2)] + (f.chain >= 1 && (f.myos.쾌 || 0) >= 3 ? 0.05 : 0));
    if (mk === "중" || mk === "강") return hand + (w * (m.wait - 0.25 * (f.myos[mk] || 0))) / 10;
    return hand + (w * m.wait) / 10;
  }
  // 맞은 사람의 대기에 더해지는 몫(경직): 중은 내 무게 ÷ 상대 맷집
  function stagger(a, d, mk) {
    if (mk === "중")
      return clamp(
        2 + 2 * lg(axv(a, "중") / d.ax.tough) + 0.5 * (a.myos.중 || 0),
        1,
        6,
      );
    return 0;
  }
  const order = (B, t) => (a, b) =>
    t[a] - t[b] ||
    B.fighters[a].last - B.fighters[b].last ||
    B.fighters[b].ax.spd - B.fighters[a].ax.spd ||
    (a === "me" ? -1 : 1);
  // 앞으로의 차례. over: { id: 그 사람의 다음 시각, maybe:{id:1} 맞으면 늦어지는 사람 }. sure: 그 칸이 확실한가(빠르기를 모르는 상대는 추정)
  function queueX(B, n = 6, over = {}) {
    const t = {},
      sure = {};
    Object.values(B.fighters).forEach((f) => {
      if (f.alive && !f.gone) {
        t[f.id] = over[f.id] != null ? over[f.id] : f.t;
        sure[f.id] =
          f.id === "me" ||
          f.side === "ally" ||
          f.mob ||
          (f.info && f.info.spdK);
      }
    });
    const out = [],
      seenOnce = {};
    while (out.length < n && Object.keys(t).length) {
      const id = Object.keys(t).sort(order(B, t))[0];
      out.push({
        id,
        sure: !!sure[id],
        maybe: !!(over.maybe && over.maybe[id] && !seenOnce[id]),
      });
      seenOnce[id] = 1;
      t[id] += baseWait(B, B.fighters[id]);
    }
    return out;
  }
  const queue = (B, n = 7, over = {}) => queueX(B, n, over).map((x) => x.id);
  const next = (B) => {
    const v = Object.values(B.fighters).filter((f) => f.alive && !f.gone);
    if (!v.length) return null;
    const t = {};
    v.forEach((f) => (t[f.id] = f.t));
    return B.fighters[Object.keys(t).sort(order(B, t))[0]];
  };
  const owned = (f, k) => !!f.myos && f.myos[k] != null;
  // 이 묘리로 치면 앞으로 여섯 차례가 어떻게 되나(화면의 미리 보기). 맞으면 상대가 굳는 몫은 maybe로 표시한다
  function peekX(B, myo, target, form, n = 6) {
    const me = B.fighters.me,
      mk =
        MYO[myo] && owned(me, myo)
          ? myo
          : W2M[myo] && owned(me, W2M[myo])
            ? W2M[myo]
            : "평";
    const over = {
      me:
        Math.max(B.clock, me.t) +
        baseWait(B, me) +
        (myo === "stance" ? -2 : myoWait(B, me, mk, form)),
    };
    const tg = B.fighters[target] || B.fighters[B.main];
    if (myo !== "stance" && tg && alive(B, tg.id)) {
      const s = stagger(me, tg, mk);
      if (s) {
        over[tg.id] = tg.t + s;
        over.maybe = { [tg.id]: 1 };
      }
    }
    return queueX(B, n, over);
  }
  const peek = (B, form, myo, target) => peekX(B, myo, target).map((x) => x.id);

  // ---------- 상성, 거리, 위력(docs/phases/p36-duel-affinity.md) ----------
  // 병기마다 편한 거리: [붙었다, 닿는다, 멀다]. 두 사람의 차이만 셈한다
  const REACH = {
    검: [-0.3, 0.3, -0.3], 도: [-0.35, 0.3, -0.35], 부: [-0.5, 0.35, -0.5], 창: [-0.8, 0.35, 0.8], 봉: [-0.4, 0.25, 0.5], 편: [-0.9, 0.1, 0.8],
    권: [0.7, 0.1, -0.8], 장: [0.6, 0.15, -0.6], 지: [0.7, 0.3, -0.5], 조: [0.8, 0.1, -0.8], 각: [0, 0.3, -0.3], 퇴: [0, 0.3, -0.3],
    암기: [-0.8, -0.2, 0.7], 음공: [-0.4, 0.1, 0.5], 독공: [0.5, 0.1, -0.5],
  };
  const BARE = /^(권|장|지|조|각|퇴|독공|음공)$/, HEFT = /^(도|부|창|봉)$/;
  const LEAN = { dmg: 0.08, g: 0.045, max: 1.36, min: 0.76, gmax: 0.18 };
  const kOf = (f, form) => wpnKind({ weapon: (form && form.weapon) || ((f.forms || [])[0] || {}).weapon || f.weapon });
  const pairKey = (a, b) => (a.id < b.id ? a.id + "|" + b.id : b.id + "|" + a.id);
  // 거리는 일대일에서만 센다. 여럿이 뒤엉킨 자리는 늘 닿는 거리다
  function gapOf(B, a, b) {
    if (!B.duel || a.mob || b.mob) return 1;
    const k = pairKey(a, b);
    if (B.gaps[k] == null) {
      const far = [a, b].some((f) => REACH[kOf(f)][2] >= 0.5);
      B.gaps[k] = far && !B.spec.ambush ? 2 : 1;
    }
    return B.gaps[k];
  }
  function setGap(B, a, b, to, ev, why) {
    const was = gapOf(B, a, b);
    to = clamp(to, 0, 2);
    if (!B.duel || a.mob || b.mob || was === to) return false;
    B.gaps[pairKey(a, b)] = to;
    if (ev) ev.push({ k: "gap", who: a.id, to: b.id, gap: to, was, why });
    return true;
  }
  function reachOf(B, f, form, gap) {
    const k = kOf(f, form);
    let v = REACH[k][gap];
    if (gap === 2 && v < 0 && /^(장|지|권|독공)$/.test(k) && f.qiLv >= 3) v *= 0.4; // 기를 뿜으면 먼 데서도 닿는다
    return v > 0 ? v * (1 + 0.4 * handOf(B, f, form)) : v;
  }
  const reachGain = (B, a, d, form, gap) => clamp(reachOf(B, a, form, gap) - reachOf(B, d, null, gap), -1.3, 1.3);
  // 이 수가 이 상대에게 얼마나 기우는가: x 피해 배율, g 받을 확률에 더하는 값(음수면 받기 어렵다)
  function leanOf(B, a, d, form, mk) {
    const M = MYO[mk] || MYO.평;
    let x = 1, g = 0, ring = 0;
    if (M.fam && !a.mob) {
      const win = BEAT[M.fam] === d.sty, lose = BEAT[d.sty] === M.fam;
      ring = win ? 1 : lose ? -1 : 0;
      x = styleMul(M.fam, d.sty);
      g = win ? -RING[M.fam][1] : lose ? RING[d.sty][1] * 0.6 : 0;
      if (mk === "중" && d.sty === "변") { x *= 1.05; g -= 0.02; }
      if (mk === "중" && d.sty === "쾌") { x *= 0.95; g += 0.03; }
      if (mk === "환" && (lose || win)) { x = 1 + (x - 1) * 0.5; g *= 0.5; }
      if (M.fam === "변" && win) {
        const k = clamp(1 - (lg(d.ax.tec / Math.max(1, a.ax.tec)) - 0.2) / 0.4, 0, 1); // 다 보이는 속임수는 속임수가 아니다
        x = 1 + (x - 1) * k;
        g *= k;
      }
    }
    const af = a.mob || d.mob ? null : AF.of(a, d, form, ring, CON, B.spec.env);
    if (af && af.keep < 1) { x = 1 + (x - 1) * af.keep; g *= af.keep; }
    if (B.duel && !a.mob && !d.mob) {
      const r = reachGain(B, a, d, form, gapOf(B, a, d));
      x *= 1 + LEAN.dmg * r;
      g -= LEAN.g * r;
    }
    x = clamp(x, LEAN.min, LEAN.max);
    g = clamp(g, -LEAN.gmax, LEAN.gmax);
    // 상성은 경지의 벽을 넘지 못한다. 한 칸 위의 상대에게는 이로운 몫이 절반이다
    const up = (d.realm || 0) - (a.realm || 0);
    if (up > 0) { const k = Math.pow(0.5, up); if (x > 1) x = 1 + (x - 1) * k; if (g < 0) g *= k; }
    return af ? { x: x * af.x, g: g + af.g, af } : { x, g };
  }
  // 병기와 받는 법: 받을 확률에 더하는 값
  function armsGuard(a, d, form, guard) {
    if (a.mob || d.mob) return 0;
    const A = kOf(a, form), D = kOf(d), bare = BARE.test(D);
    let g = 0;
    if (guard === "막기") {
      if (/^(도|부)$/.test(A) && !bare) g -= 0.05;
      if (/^(검|도|부|창)$/.test(A) && bare && !hasTr(d, "철골")) g -= d.qiLv >= 3 ? 0.02 : 0.05;
      if (!BARE.test(A) && !bare) g += 0.02 * ((d.blade || 0) - (a.blade || 0));
    }
    if (guard === "흘리기" && /^(도|부)$/.test(A) && D === "검") g += 0.05;
    if (A === "편" && /막기|흘리기/.test(guard)) g -= 0.05;
    return g;
  }
  // 무공(등급과 성)과 병기의 몫. 화경부터는 병기가 덜 중요하고, 일류 아래는 좋은 병기를 다 쓰지 못한다
  const BLADE = [0, 0.05, 0.1, 0.16];
  // 좋은 무공도 경지의 벽 앞에서는 절반만 통한다
  function craftOf(a, form, d) {
    if (a.mob) return 1;
    const r = a.realm | 0;
    let b = BARE.test(kOf(a, form)) ? 0 : BLADE[clamp(a.blade | 0, 0, 3)];
    if (r < 3) b = Math.min(b, BLADE[1]);
    if (r >= 6) b *= 0.5;
    let q = (form && form.q) != null ? form.q : a.q || 0;
    if (d && q > 0 && (d.realm | 0) > r) q *= d.realm >= 6 ? 0.25 : 0.5;
    return 1 + q + b;
  }
  const mindOf = (f, k) => (f.mind && f.mind[k]) || 0;
  // 거리를 바꾸는 데 성공할 몫: 빠르기, 보법, 꾀, 손
  const closeP = (B, a, d, form) =>
    clamp(0.6 + 0.3 * lg((a.ax.spd * legF(a)) / Math.max(1, d.ax.spd * legF(d))) + 0.1 * ((a.steps || 0) - (d.steps || 0)) + 0.1 * mindOf(a, "plot") + 0.08 * handOf(B, a, form), 0.15, 0.92);
  // 지금 자리보다 나은 자리가 한 칸 옆에 있는가
  function moveFor(B, a, d, form) {
    if (!B.duel || a.mob || d.mob) return null;
    const g = gapOf(B, a, d), now = reachGain(B, a, d, form, g);
    let best = null;
    for (const [move, to] of [["in", g - 1], ["out", g + 1]]) {
      if (to < 0 || to > 2) continue;
      const gain = reachGain(B, a, d, form, to) - now;
      if (gain >= 0.45 && (!best || gain > best.gain)) best = { move, to, gain, p: closeP(B, a, d, form) };
    }
    return best;
  }
  // 파고들며 친다: 치기 전에 한 칸 좁힌다. 막히면 몸이 드러난 채 먼 데서 친다
  function stepIn(B, a, d, form, ev) {
    a.sta = clamp(a.sta - 0.03, 0, 1);
    if (B.R() < closeP(B, a, d, form)) { setGap(B, a, d, gapOf(B, a, d) - 1, ev, "in"); a.moveK = 0.95; }
    else { a.moveK = 0.85; a.exposed = 0.06; ev.push({ k: "gap", who: a.id, to: d.id, gap: gapOf(B, a, d), was: gapOf(B, a, d), why: "stuck" }); }
  }
  // 숨을 고르는 사람은 붙은 자리에서 한 걸음 떨어진다
  function apart(B, f, ev) {
    const o = B.duel && foesOf(B, f)[0];
    if (o && gapOf(B, f, o) === 0) setGap(B, f, o, 1, ev, "rest");
  }
  // 수를 주고받은 뒤 저절로 바뀌는 거리
  function drift(B, a, d, form, mk, ev, move) {
    if (!B.duel || a.mob || d.mob || !a.alive || !d.alive) return;
    const e = ev.find((x) => x.who === a.id && x.to === d.id && /^(hit|break|slip|block|parry|evade|miss|counter)$/.test(x.k));
    if (!e) return;
    const g = gapOf(B, a, d);
    if (move === "out") {
      if (B.R() < closeP(B, a, d, form) + 0.1) setGap(B, a, d, g + 1, ev, "out");
      return;
    }
    if (e.k === "parry" && e.mode === "파고들기") return void setGap(B, d, a, g - 1, ev, "enter");
    if ((e.k === "evade" && e.mode === "빠지기") || (e.k === "block" && e.mode === "물러막기")) return void setGap(B, d, a, g + 1, ev, "back");
    if (/^(hit|break|slip)$/.test(e.k) && e.way === "잡기" && g > 0) return void setGap(B, a, d, 0, ev, "grab");
    if (/^(hit|break|slip)$/.test(e.k) && e.stag && g < 2) return void setGap(B, a, d, g + 1, ev, "push");
    if (g === 2 && reachOf(B, a, form, 2) < 0) setGap(B, a, d, 1, ev, "step");
  }

  // ---------- 받기 ----------
  // 막는 쪽 d가 공격(a, mk)을 받는 법마다 성공 확률. view가 있으면 그 사람의 눈으로 본 추측 값으로 셈한다(화면의 말·상대의 판단)
  function guardChance(B, a, d, mk, guard, view, form) {
    const A = view ? estAx(view, a) : a.ax,
      fa = Object.assign({}, a, { ax: A });
    const atk = axv(fa, mk),
      lvA = a.myos[mk] || 0;
    const qiGap = a.qiLv - d.qiLv;
    const jam =
      mk === "변"
        ? (0.12 + 0.04 * lvA) *
          clamp(0.5 + 0.5 * lg(A.tec / d.ax.tec), 0.2, 1.5)
        : 0;
    const early = B.turn < 4 ? trSum(a, "early") : 0,
      set = (d.stance === "set" ? 0.08 : 0) + (d.calm || 0) - (d.exposed || 0);
    let p;
    switch (guard) {
      case "막기":
        if (qiGap >= 2) return 0.05; // 두 단계 넘게 높은 기는 병기를 무시한다
        p =
          0.55 +
          0.3 * lg(axv(d, "강") / atk) +
          ({ 쾌: 0.15, 변: 0.1, 환: 0.15, 강: -0.15, 중: -0.15 }[mk] || 0) +
          trSum(d, "block") -
          0.07 * lvOf(d, offArm(d)) -
          0.03 * lvOf(d, swordArm(d)) -
          (1 - CON.limb(d, offArm(d))) * 0.25 -
          (d.broken ? 0.15 : 0) -
          jam;
        break;
      case "흘리기":
        p =
          0.45 +
          0.25 * lg((d.ax.tec * armF(d)) / atk) +
          ({ 강: 0.08, 중: 0.08, 쾌: -0.15, 환: -0.05, 변: -0.1 }[mk] || 0) +
          (d.stance === "유" ? 0.1 + 0.03 * (d.myos.유 || 0) : 0) +
          trSum(d, "parry") -
          jam;
        break;
      case "피하기":
        p =
          0.5 +
          0.2 * lg((d.ax.spd * legF(d)) / (A.spd * legF(a))) +
          ({ 강: 0.05, 중: 0.05, 변: -0.15, 환: -0.15 }[mk] || 0) -
          (mk === "쾌" && a.chain >= 1 ? 0.1 : 0) +
          trSum(d, "evade") -
          trSum(d, "bigTarget");
        break;
      case "되받아치기": {
        const inf = viewOf(B, d, a),
          hk = inf && inf.habitK && a.habits && a.habits.includes(mk);
        p =
          0.3 +
          0.3 * lg((d.ax.tec * armF(d)) / A.tec) +
          0.08 * (d.readLv || 0) +
          (hk ? 0.2 : 0) +
          ({ 강: 0.1, 중: 0.1, 쾌: -0.1 }[mk] || 0);
        break;
      }
      default:
        return 0.08;
    }
    const record = adaptation(d, a).guards[mk + ":" + guard];
    const practice = record
      ? Math.min(0.14, record.fail * 0.025 + record.ok * 0.015)
      : 0;
    const read = adaptation(a, d).responses[guard] || 0;
    const predict =
      Math.min(0.12, Math.max(0, read - 2) * 0.025) * (a.exp || 0);
    const surrounded = pincer(B, a, d);
    if (surrounded > 1) p -= PIN[2]; // 에워싸인 사람은 다 막지 못한다
    else if (surrounded < 1) p += PIN[2]; // 저쪽은 나만 볼 수 없다
    p += leanOf(B, a, d, form, mk).g + armsGuard(a, d, form, guard) + (a.mob ? 0 : AF.guard(form, guard, a, CON));
    p -= 0.25 * (craftOf(a, form, d) - 1 - (d.q || 0));
    if (d.hp < DOOM_HP) p += 0.08 * mindOf(d, "will"); // 몰렸을 때 버티는 힘
    return clamp(
      (p * CON.mod(d, "guard")) / Math.max(0.65, CON.mod(a, "accuracy")) +
        practice -
        predict +
        set -
        early +
        (d.id === "me" ? B.spec.context?.guard || 0 : 0),
      0.05,
      0.95,
    );
  }
  const canCounter = (B, d, a) =>
    (d.readLv || 0) >= 1 || !!(viewOf(B, d, a) || {}).habitK || !!spOf(d, "eye");
  const chanceWord = (p) =>
    p >= 0.8
      ? "거의 확실하다"
      : p >= 0.62
        ? "해볼 만하다"
        : p >= 0.42
          ? "반반이다"
          : p >= 0.25
            ? "어렵다"
            : "거의 안 된다";
  // 화면: 이 공격(plan)을 이 법으로 받으면 될 것 같은가(내 눈으로 본 값, 거짓 기척이면 그것에 속은 값, 확정 전에는 틀릴 수 있다)
  function chance(B, plan, guard) {
    const a = B.fighters[plan.who],
      d = B.fighters[plan.to] || B.fighters.me;
    if (!a) return { p: 0.5, word: "반반이다", sure: false };
    if (guard === "되받아치기" && !canCounter(B, d, a))
      return { p: 0, word: "아직 읽지 못했다", sure: true, no: true };
    const p = guardChance(
      B,
      a,
      d,
      plan.shown || plan.myo,
      guard,
      d.id === "me" ? a.info : null,
      plan.form,
    ) - EN.guardLoss(plan.sp, d, guard);
    return {
      p,
      word: chanceWord(p),
      sure: d.id !== "me" || know(a.info) >= 0.99,
    };
  }

  // ---------- 한 수 ----------
  // 합공: 기를 쓰는 고수 둘이 저보다 위인 한 사람을 에워싸면 그 사람은 등을 내줄 수밖에 없다. 두 경지 아래는 끼어도 방해만 된다
  const ring = (B, d) =>
    d.mob ? 0 : foesOf(B, d).filter((f) => !f.mob && (f.realm || 0) >= 4 && (f.realm || 0) >= (d.realm || 0) - 1).length;
  const alone = (B, d) => !Object.values(B.fighters).some((f) => f.alive && !f.gone && !f.mob && f !== d && (f.side === "foe") === (d.side === "foe"));
  function pincer(B, a, d) {
    if (a.mob || d.mob) return 1;
    if ((d.realm || 0) > (a.realm || 0) && (a.realm || 0) >= 4 && ring(B, d) >= 2 && alone(B, d)) return PIN[0];
    if ((a.realm || 0) > (d.realm || 0) && (d.realm || 0) >= 4 && ring(B, a) >= 2 && alone(B, a)) return PIN[1];
    return 1;
  }
  function dmgOf(B, a, d, form, mk, noRand) {
    const M = MYO[mk] || MYO.평,
      lv = a.myos[mk] || 0;
    const crowd = a.mob
      ? 0.4
      : a.side === "ally"
        ? 0.7
        : a.side === "foe" && a.id !== B.main
          ? 0.5
          : 1;
    const edge = a.id === "me" ? B.A : d.id === "me" ? 1 / B.A : 1;
    let dmg =
      BASE_DMG *
      ((form.pow || 0.5) / 0.5) *
      M.pow *
      (1 + 0.05 * lv) *
      Math.pow(
        axv(a, mk) / Math.max(1, d.ax.tough * (1 - 0.06 * lvOf(d, "몸통"))),
        KA,
      ) *
      edge *
      crowd *
      (d.mob ? 1.25 : 1) *
      CON.mod(a, "power") *
      (1 - (1 - CON.mod(a, "qi")) * (a.qiLv >= 3 ? 0.7 : 0.2)) *
      CON.damageMul(a, d, form) *
      (a.id === "me"
        ? B.spec.context?.power || 1
        : a.side === "foe"
          ? B.spec.context?.foePower || 1
          : 1);
    dmg *= leanOf(B, a, d, form, mk).x * craftOf(a, form, d);
    if (a.mind && (HEFT.test(kOf(a, form)) || mk === "강" || mk === "중")) dmg *= 1 + 0.12 * mindOf(a, "brawn");
    dmg *= pincer(B, a, d);
    if (!a.mob) dmg *= EN.power(a, d);
    if (a.broken && !BARE.test(kOf(a, form))) dmg *= 0.82;
    if (a.sta < 0.2) dmg *= 0.85;
    if ((mk === "강" || mk === "중") && a.qi < 0.1) dmg *= 0.85;
    const qg = a.qiLv - d.qiLv;
    if (qg >= 2) dmg *= 1.15;
    else if (qg <= -2) dmg *= 0.8;
    if (a.open) dmg *= 1.25;
    if (B.guide && d.id === "me") dmg *= 0.35;
    if (B.teach && a.id === "me" && d.side === "foe") dmg *= 0.35; // 가르치는 손은 힘을 뺀다
    return noRand
      ? dmg
      : dmg *
          (1 +
            (B.R() * 2 - 1) * clamp(B.spec.context?.variance || 0.2, 0.1, 0.4));
  }
  // 공격: a가 d에게 form을 묘리 mk로. guard는 막는 쪽이 고른 받는 법(없으면 그냥 받는다). aim: 노리는 곳
  // spot: 화면이 장면으로 적은 자리(상처가 남으면 거기). aim과 달리 급소·상처 배율은 건드리지 않는다
  function strike(B, who, to, form, mk, guard, aim, spot) {
    const a = B.fighters[who],
      d = B.fighters[to];
    if (!a || !d || !a.alive || !d.alive) return [];
    const sp = a.currentSpecial || null; // 바로 앞에서 건넨 나만의 수와 기의 수. 빗나가도 이 한 번으로 끝난다
    a.currentSpecial = null;
    if (aim && (!PART.includes(aim) || d.missing.includes(aim))) aim = null;
    if (spot && (!PART.includes(spot) || d.missing.includes(spot))) spot = null;
    mk = MYO[mk] ? mk : W2M[mk] || "평";
    const adjustment = guard && typeof guard === "object" ? guard : null;
    if (adjustment) guard = adjustment.guard;
    const line = a.line || null,
      mode = adjustment && MODES[adjustment.mode] ? adjustment.mode : null,
      hand = handOf(B, a, form),
      moveK = a.moveK || 1,
      gform = adjustment && adjustment.form ? (d.guardForms || []).find((x) => x.n === adjustment.form) : null;
    a.line = null;
    a.moveK = 0;
    if (gform) (B.formUse = B.formUse || {})[gform.n] = (B.formUse[gform.n] || 0) + 1;
    if (line && !aim && !spot && !d.missing.includes(line.part)) spot = line.part;
    const learned =
      adjustment &&
      adjustment.strategy &&
      learnedGuards(B, d, a, mk).some(
        (x) => x.guard === guard && x.strategy === adjustment.strategy,
      );
    if (learned) {
      d.sta = clamp(d.sta - 0.025, 0, 1);
      d.t += adjustment.strategy === "기다림" ? 1 : 0;
    }
    if (guard === "비키기") guard = "피하기";
    a.recentMyo = mk;
    const ev = [],
      M = MYO[mk];
    const base = {
      who,
      to,
      art: form.n,
      myo: mk,
      my: M.g,
      fam: M.fam,
      sm: M.fam ? styleMul(M.fam, d.sty) : 1,
      weight: mk,
      guard: guard || null,
      at: line ? line.at : null,
      way: line ? line.way : null,
      mode,
      gform: gform ? gform.n : null,
    };
    if (sp && sp.once) { (a.used = a.used || {})[sp.id] = 1; base.unity = sp.unity; }
    if (sp && /^(feign|heir)$/.test(sp.id)) ev.push({ k: sp.id, who: a.id, to: d.id });
    if (sp && sp.erupt) { a.erupt = sp.erupt + 1; ev.push({ k: "erupt", who: a.id, on: 1 }); }
    if (sp && sp.emit) { base.emit = sp.id; if (!EN.tierOf(d)) base.thin = 1; }
    // 잔상에 홀린 눈: 내 수가 빗나간다(맹인은 홀리지 않는다)
    if (a.blur > 0) {
      const miss = B.R() < a.blur && !hasTr(a, "맹인");
      a.blur = 0;
      if (miss) {
        const e = Object.assign({ k: "miss" }, base);
        ev.push(e);
        lagOf(B, a, d, "miss");
        swing(a, d, "miss", e);
        return ev;
      }
    }
    if (fumbleP(B, a, form) > 0 && !sp && B.R() < fumbleP(B, a, form)) {
      const e = Object.assign({ k: "miss", fumble: true }, base);
      ev.push(e);
      a.currentTactic = null;
      if (form.hand != null) (B.handUp = B.handUp || {})[form.n] = (B.handUp[form.n] || 0) + 1;
      lagOf(B, a, d, "miss", 0.15);
      swing(a, d, "miss", e);
      return ev;
    }
    const opened = a.open > 0;
    a.open = 0;
    if (d.mob) {
      // 무리는 머릿수가 준다
      const dmg = dmgOf(B, a, d, form, mk),
        wide = !!form.area;
      const kill = Math.max(
        0,
        Math.round(dmg * (wide ? 9 : 4) + (B.R() < 0.4 ? 1 : 0)),
      );
      d.count = Math.max(0, d.count - kill);
      d.hp = d.count / 5;
      ev.push(
        Object.assign({ k: "hit", kill, fx: wide ? "split" : null }, base),
      );
      if (!d.count) {
        d.alive = false;
        ev.push({ k: "rout", who: to });
      }
      return ev;
    }
    if (opened) a.open = 1;
    let dmg = dmgOf(B, a, d, form, mk),
      out = "hit",
      note = "";
    a.open = 0;
    if (aim && lvOf(d, aim)) dmg *= 1 + 0.08 * lvOf(d, aim);
    dmg *= (1 + 0.1 * hand) * moveK;
    // 멀리 닿는 기의 수는 병기의 길이를 잊는다
    if (sp && sp.far) dmg /= Math.min(1, 1 + LEAN.dmg * reachGain(B, a, d, form, gapOf(B, a, d)));
    if (guard === "내주기") return trade(B, a, d, form, mk, sp && sp.emit ? dmg * sp.dmg : dmg, line, base, ev);
    let p = guard
      ? clamp(
          guardChance(B, a, d, mk, guard, null, form) +
            (learned ? 0.05 : 0) +
            (adjustment && adjustment.trap ? 0.25 : modeAdj(mode, line)) +
            (gform ? 0.05 + 0.05 * handOf(B, d, gform) : 0) -
            0.06 * hand,
          0.04,
          0.95,
        )
      : a.mob
        ? Math.max(0.02, 0.08 - trSum(d, "mobHit") + ((d.inner || []).some((x) => x.n === "여럿") ? 0.08 : 0))
        : 0.08;
    // 나만의 수: 받을 확률·위력·드러남(바로 앞 act에서 a.currentSpecial로 건넨다). 받는 쪽의 준비(calm)와 빈 몸(exposed)은 이 한 번으로 끝난다
    d.calm = 0;
    d.open = d.exposed || 0;
    d.exposed = 0;
    if (a.erupt > 0) { dmg *= 1.3; if (--a.erupt === 0) { a.sta = clamp(a.sta - 0.3, 0, 1); a.exposed = 0.16; a.hp = Math.max(0.01, a.hp - 0.04); base.spent = 1; } }
    if (sp) {
      if (guard) p = clamp(p - (sp.foeGuard || 0) * sp.k, 0.02, 0.95);
      if (sp.emit && guard) p = clamp(p - EN.guardLoss(sp, d, guard), 0.02, 0.95);
      if (sp.dmg) dmg *= sp.dmg > 1 ? 1 + (sp.dmg - 1) * sp.k : sp.dmg;
      if (sp.expose) a.exposed = sp.expose * sp.k;
      if (sp.blur && !hasTr(d, "맹인")) d.blur = clamp(sp.blur * sp.k, 0.05, 0.6);
    }
    if (!sp && EN.raving(B, a)) {
      dmg *= 1.2;
      a.exposed = Math.max(a.exposed || 0, 0.18);
      ev.push({ k: "rave", who: a.id });
    }
    // 호신강기는 고르는 받는 수다. 두르지 않았으면 몸에 도는 기운만 조금 덜어 낸다
    const shell = guard === "막기" && mode === "두르기" && EN.canShell(d) ? EN.shell(d, sp) : null;
    if (shell) { p = shell.p; base.shell = 1; }
    const veil = shell ? 1 : EN.shield(d, sp);
    dmg *= veil;
    if (veil < 1) base.veil = 1;
    const mainForm = (d.forms || [])[0],
      pc = a.mob || d.mob || !(form.piece || (mainForm && mainForm.piece) || a.inner || d.inner) ? null
        : PC.ctx(B, a, d, form, mk, guard, gapOf(B, a, d), {
            bare: BARE.test(kOf(d)),
            lv: CON.level,
            wait: (f) => baseWait(B, f),
            gapTo: (to) => setGap(B, a, d, to),
            add: (f, k, pw, t) => CON.add(B, f, k, pw, t, null, ev, { sourceRealm: a.realm, source: a.id }),
          });
    if (pc) {
      pc.p = p;
      PC.all(pc, "pre", form.piece, mainForm && mainForm.piece);
      p = clamp(shell ? shell.p + 0.3 * (pc.p - shell.p) : pc.p, 0.02, 0.95);
      dmg *= pc.x;
    }
    const ok = B.R() < p;
    if (form.hand != null) (B.handUp = B.handUp || {})[form.n] = (B.handUp[form.n] || 0) + (ok ? 0.5 : 1); // 한 판 안에서도 조금씩 손에 붙는다
    if (mode && MODES[mode].late) d.t += MODES[mode].late;
    const tactic = a.currentTactic;
    if (tactic) {
      dmg *= 1.08;
      a.currentTactic = null;
    }
    if (guard === "막기") {
      if (ok) {
        out = "block";
        dmg *= shell ? shell.hold : (mk === "강" ? 0.45 : mk === "쾌" ? 0.18 : 0.3) * (mode ? MODES[mode].soft || 1 : 1);
        d.sta = clamp(d.sta - (shell ? 0.02 : mk === "강" ? 0.12 : 0.04), 0, 1);
      } else {
        out = "break";
        dmg *= shell ? shell.crack : 0.85 * (mode ? MODES[mode].soft || 1 : 1);
        if (shell) d.exposed = 0.12;
      }
    } else if (guard === "흘리기") {
      if (ok) {
        out = "parry";
        dmg *= 0.12;
        if (mode === "파고들기") d.t = Math.max(B.clock + 0.5, d.t - 4); // 상대를 늦추는 대신 내가 먼저 움직인다
        else lagOf(B, a, d, "parry", 0.05 * (d.myos.유 || 0));
        d.open = 1;
      } else {
        out = "slip";
        dmg *= mode === "파고들기" ? 1.22 : 1.15;
      }
    } else if (guard === "피하기") {
      if (ok) {
        out = "evade";
        dmg = 0;
        lagOf(B, a, d, "evade", /^(도|부|각|퇴)$/.test(kOf(a, form)) ? 0.06 : 0); // 무거운 날과 한 발로 선 몸은 늦게 돌아온다
      }
    } else if (guard === "되받아치기") {
      if (ok) {
        const cd = dmgOf(B, d, a, { n: "되받아치기", pow: 0.5 }, "평") * 0.9;
        a.hp = clamp(a.hp - cd, 0, 1);
        const ce = Object.assign({ k: "counter", dmg: cd }, base);
        ev.push(ce);
        lagOf(B, a, d, "counter");
        swing(a, d, "counter", ce);
        if (a.hp <= 0) {
          a.alive = false;
          ev.push({ k: "fall", who: a.id, by: d.id, art: "되받아치기" });
        }
        learnExchange(a, d, mk, guard, "counter", form);
        return ev;
      }
      out = "slip";
      dmg *= 1.3;
    } else if (ok) {
      out = "evade";
      dmg = 0;
      note = "저절로";
    }
    if (learned && dmg > 0) dmg *= 0.84;
    learnExchange(a, d, mk, guard, out, form);
    // 급소: 기술의 비. 약한 곳을 노리면 더
    let crit = false;
    if (dmg > 0) {
      const cp = clamp(
        0.05 + 0.08 * lg(a.ax.tec / d.ax.tec) + (aim ? 0.08 : 0),
        0.01,
        0.3,
      );
      if (B.R() < cp) {
        crit = true;
        dmg *= 1.5;
      }
    }
    dmg *= 1 + 0.05 * (a.mom || 0);
    d.hp = clamp(d.hp - dmg, 0, 1);
    // 기를 두르지 못한 병기로 강기를 받으면 부러진다
    const snap = guard === "막기" && !shell && EN.breaks(B, sp, d, BARE.test(kOf(d)));
    const e = Object.assign(
      {
        k: out,
        dmg,
        note: learned ? "앞서 겪은 수를 바탕으로 대응을 고쳤다" : note,
        learned: !!learned,
        tactic: tactic || null,
        crit,
        fx: form.fx || null,
        aim: aim || null,
      },
      base,
    );
    // 크게 맞으면 부위가 상한다(유리몸은 잘 상한다). 노린 곳이 있으면 거기. 지도비무의 제자는 다치지 않는다
    // 상처: 세게 맞을수록 잘 남고 깊다. 노린 곳이 있으면 거기, 이미 다친 곳을 또 맞으면 한 단계 깊어진다
    if (dmg >= 0.08 && d.hp > 0 && !(B.guide && d.id === "me") && !(B.teach && d.side === "foe" && a.id === "me")) {
      const pr =
        clamp((dmg - 0.06) * 2.5, 0, 0.8) *
        (trSum(d, "maim") || 1) *
        (e.crit ? 1.4 : 1);
      if (B.R() < pr) {
        const validParts = PART.filter((p) => !d.missing.includes(p));
        const pt = aim || spot || validParts[(B.R() * validParts.length) | 0],
          was = lvOf(d, pt);
        const add = dmg >= 0.3 || (e.crit && dmg >= 0.2) ? 2 : 1,
          lv = Math.min(3, was + add);
        if (lv > was) {
          d.hurt[pt] = lv;
          e.maim = pt;
          e.wlv = lv;
          e.wwas = was;
          markSeen(B, d, pt);
        }
      }
    }
    // 묘리의 남는 효과: 중은 상대를 굳힌다, 환은 상대의 눈을 홀린다
    if (dmg > 0) {
      const s = Math.max(stagger(a, d, mk) || 0, sp && sp.stag ? 1 : 0);
      if (s) e.stag = CON.stagger(d, s);
      if (mk === "환" && !hasTr(d, "맹인"))
        d.blur = clamp(
          0.25 + 0.05 * (a.myos.환 || 0) - 0.1 * lg(d.eye),
          0.05,
          0.5,
        );
    }
    swing(a, d, out, e);
    ev.push(e);
    if (snap && d.hp > 0) {
      d.broken = 1;
      ev.push({ k: "snap", who: to, by: who, emit: sp.id, art: form.n });
    }
    if (shell && !ok) e.crack = 1;
    if (d.hp > 0 && !(shell && ok)) CON.impact(B, a, d, form, e, ev);
    // 두른 기운에 제 기운이 실린다. 때린 쪽이 얼거나 데거나 저리다. 병기가 닿지 않는 수에는 옮지 않는다
    if (shell && ok && !B.guide && !(sp && sp.id === "fly") && gapOf(B, a, d) < 2) { const el = CON.leave(B, a, d, 0.45, ev); if (el) e.shellEl = el; }
    // 깨진 호신강기의 뒷일. 갈래마다 다르다: 마공은 터지며 앞을 태우고, 정종은 안으로 거두어 덜 흐트러지고, 사공은 미끄러뜨려 상대를 헛디디게 한다
    if (shell && !ok && !B.guide) {
      if (d.way === "마공") { a.hp = Math.max(0.01, a.hp - 0.06); e.burst = 1; }
      else if (d.way === "정종") d.exposed = 0.03;
      else if (d.way === "사공") a.t += 0.2 * baseWait(B, a);
    }
    // 허공에 띄운 병기를 받아쳐 떨어뜨리면 이어진 기운을 타고 충격이 돌아간다
    if (sp && sp.id === "fly" && /^(parry|block)$/.test(out) && EN.tierOf(d) >= 2 && !B.guide) { e.recoil = 1; a.hp = Math.max(0.01, a.hp - 0.05); injure(B, ev)(a, d, 0.35); }
    // 기운이 크게 어울리거나 어긋난 까닭은 한 판에 한 번씩만 말한다
    { const af = dmg > 0.02 && !a.mob && leanOf(B, a, d, form, mk).af, k = af && af.v && af.el + af.foe + af.v; if (k && !(B.afSaid = B.afSaid || {})[k + a.id] && (af.both || B.R() < 0.4)) { B.afSaid[k + a.id] = 1; ev.push({ k: "aff", who: a.id, to: d.id, el: af.el, foe: af.foe, v: af.v, both: af.both }); } }
    if (pc && d.hp > 0) {
      pc.out = out;
      pc.dmg = dmg;
      PC.all(pc, "post", form.piece, mainForm && mainForm.piece);
      PC.tell(pc, ev);
    }
    if (base.spent) ev.push({ k: "erupt", who: a.id }); // 마지막 사나운 수가 끝난 뒤에 무너진다
    if (d.hp <= 0) {
      d.alive = false;
      ev.push({ k: "fall", who: to, by: who, art: form.n });
    }
    return ev;
  }

  // 내주고 치기: 노린 곳을 그대로 맞고 급소를 친다. 눈속임에 걸려 급소가 비었으면 더 크게 다치고 되받지 못한다
  function trade(B, a, d, form, mk, dmg, line, base, ev) {
    const fooled = !line || SPOTS[line.at].vital;
    if (fooled) dmg *= 1.35;
    d.calm = 0;
    d.exposed = 0;
    a.currentSpecial = null;
    a.currentTactic = null;
    d.hp = clamp(d.hp - dmg, 0, 1);
    const e = Object.assign({ k: "hit", dmg, trade: fooled ? "fooled" : "gave", crit: false, fx: form.fx || null }, base);
    const pt = line ? line.part : "몸통",
      was = lvOf(d, pt);
    if (!d.missing.includes(pt) && d.hp > 0 && dmg >= 0.05 && was < 3) {
      d.hurt[pt] = Math.min(3, was + (dmg >= 0.3 ? 2 : 1));
      Object.assign(e, { maim: pt, wlv: d.hurt[pt], wwas: was });
      markSeen(B, d, pt);
    }
    ev.push(e);
    learnExchange(a, d, mk, "내주기", "hit", form);
    if (d.hp <= 0) {
      d.alive = false;
      ev.push({ k: "fall", who: d.id, by: a.id, art: form.n });
      return ev;
    }
    CON.impact(B, a, d, form, e, ev);
    if (fooled) return ev;
    const best = d.forms.filter((f) => !f.no).sort((x, y) => (y.pow || 0.5) - (x.pow || 0.5))[0] || typForm(d),
      land = B.R() < clamp(0.62 + 0.18 * lg((d.ax.tec * armF(d)) / a.ax.spd) + 0.1 * d.exp + 0.05 * handOf(B, d, best), 0.15, 0.9);
    const back = { who: d.id, to: a.id, art: best.n, myo: "평", my: MYO.평.g, at: "목", way: "찌르기", trade: "took" };
    if (!land) {
      ev.push(Object.assign({ k: "evade", dmg: 0 }, back));
      return ev;
    }
    const cd = dmgOf(B, d, a, best, "평") * 1.08;
    a.hp = clamp(a.hp - cd, 0, 1);
    ev.push(Object.assign({ k: "hit", dmg: cd, crit: true, fx: best.fx || null }, back));
    if (a.hp <= 0) {
      a.alive = false;
      ev.push({ k: "fall", who: a.id, by: d.id, art: best.n });
    }
    return ev;
  }

  // 공력대결: 정면으로 부딪친 두 수가 붙어 떨어지지 않는다(energy.js)
  const injure = (B, ev) => (f, by, power) =>
    CON.add(B, f, "internal", power, 80, null, ev, { sourceRealm: by.realm, sourceStage: by.stage, source: by.id, known: true });
  function maybeClash(B, a, d, form, mk, sp, ev) {
    if (!a.alive || !d.alive || a.beast || d.beast || !EN.canClash(B, a, d)) return;
    if (!ev.some((e) => e.who === a.id && e.to === d.id && e.k === "block") || ev.some((e) => e.k === "snap")) return;
    const palms = /^(장|권|지)$/.test(kOf(a, form)) && /^(장|권|지)$/.test(kOf(d));
    if (B.R() >= EN.clashOdds(a, d, mk, sp, palms)) return;
    if (gapOf(B, a, d) > 1) setGap(B, a, d, 1, null);
    const me = B.fighters.me;
    EN.openClash(B, me, a === me ? d : a, palms, sightOf(B, B.main), ev);
  }
  function clashAct(B, choice) {
    const me = B.fighters.me,
      foe = B.fighters[B.clash.foe],
      way = choice.kind === "clash" ? choice.way : /^(flee|item|status)$/.test(choice.kind) ? "off" : choice.kind === "atk" ? "push" : "hold",
      ev = [];
    B.turn++;
    me.last = foe.last = B.clock;
    const hurt = injure(B, ev);
    hurt.leave = (f, o, k) => { const el = CON.leave(B, f, o, k, ev); if (el) ev.push({ k: "leave", who: o.id, to: f.id, el, won: k < 0.5 }); };
    EN.clashRound(B, me, foe, way, sightOf(B, foe.id), ev, hurt);
    if (!B.clash) {
      me.acts++;
      foe.acts++;
      gainRead(B, me, foe, 0.5, ev);
    }
    return finish(B, ev);
  }

  // 동귀어진: 받을 생각을 버리고 내 수와 저쪽 수가 함께 닿는다. 둘 다 쓰러지면 함께 쓰러진 것이다
  function doom(B, d, form, ev) {
    const me = B.fighters.me;
    B.doomed = true;
    const base = (a, f) => ({ who: a.id, art: f.n, myo: "강", my: MYO.강.g, doom: true }),
      land = B.R() < clamp(0.7 + 0.15 * lg((me.ax.tec * armF(me)) / d.ax.spd) + 0.1 * me.exp, 0.35, 0.92),
      dmg = dmgOf(B, me, d, form, owned(me, "강") ? "강" : "평") * 2.2;
    const back = d.forms.filter((f) => !f.no).sort((x, y) => (y.pow || 0.5) - (x.pow || 0.5))[0] || typForm(d),
      took = dmgOf(B, d, me, back, "평") * 1.1;
    d.hp = land ? clamp(d.hp - dmg, 0, 1) : d.hp;
    me.hp = clamp(me.hp - took, 0, 1);
    ev.push(land ? Object.assign({ k: "hit", to: d.id, dmg, crit: true, fx: form.fx || null }, base(me, form)) : Object.assign({ k: "evade", to: d.id, dmg: 0 }, base(me, form)));
    ev.push(Object.assign({ k: "hit", to: "me", dmg: took, crit: false, fx: back.fx || null }, base(d, back)));
    for (const [f, by, art] of [[d, me, form], [me, d, back]])
      if (f.hp <= 0) {
        f.alive = false;
        ev.push({ k: "fall", who: f.id, by: by.id, art: art.n });
      }
    if (!me.alive && !d.alive) B.mutual = true;
  }

  // 전투 중의 학습: 상대별로 직접 주고받은 수와 실패한 대응만 기억한다.
  function adaptation(f, other) {
    const mem = f.adaptation || (f.adaptation = {});
    return (
      mem[other.id] ||
      (mem[other.id] = {
        exchanges: 0,
        attacks: {},
        guards: {},
        responses: {},
        lastForm: null,
        lastGuard: null,
      })
    );
  }
  function learnExchange(a, d, mk, guard, out, form) {
    const am = adaptation(a, d),
      dm = adaptation(d, a),
      success = ["block", "parry", "evade", "counter"].includes(out);
    am.exchanges++;
    dm.exchanges++;
    dm.attacks[mk] = (dm.attacks[mk] || 0) + 1;
    if (guard) {
      const key = mk + ":" + guard,
        entry = dm.guards[key] || (dm.guards[key] = { n: 0, ok: 0, fail: 0 });
      entry.n++;
      entry[success ? "ok" : "fail"]++;
      am.responses[guard] = (am.responses[guard] || 0) + 1;
      dm.lastGuard = guard;
    }
    am.lastForm = form?.n || null;
  }
  function learnedGuards(B, defender, attacker, mk) {
    const m = adaptation(defender, attacker),
      list = [];
    const defs = [
      [
        "막기",
        "완충",
        "비스듬히 받아 힘을 나눈다",
        "정면으로 받다 밀린 것을 고쳤다. 덜 다치지만 숨이 더 든다.",
      ],
      [
        "흘리기",
        "기다림",
        "끝까지 기다렸다 흘린다",
        "손이 먼저 나가 끌려간 것을 고쳤다. 대신 한 박자 늦다.",
      ],
      [
        "피하기",
        "사선",
        "이번엔 사선으로 빠진다",
        "같은 쪽으로 물러나다 따라잡힌 것을 고쳤다.",
      ],
    ];
    const need = (defender.wit || 0.5) >= 0.85 ? 1 : (defender.wit || 0.5) < 0.35 ? 3 : 2;
    for (const [guard, strategy, name, tip] of defs) {
      const record = m.guards[mk + ":" + guard];
      if (record && (record.fail >= 1 || record.ok >= 2) && m.exchanges >= need)
        list.push({ guard, strategy, name, tip, level: Math.min(3, record.n) });
    }
    return list;
  }
  function defenseChoices(B, plan) {
    const d = B.fighters.me,
      a = B.fighters[plan.who];
    if (!a) return [];
    const shown = plan.shown || plan.myo;
    return learnedGuards(B, d, a, shown);
  }
  function attackTactics(B, target = B.main) {
    const f = B.fighters.me,
      tg = B.fighters[target];
    if (!tg || tg.mob) return [];
    const mem = adaptation(f, tg);
    if (mem.exchanges < 2) return [];
    const list = [],
      forms = f.forms.filter((x) => !x.no),
      form = forms.find((x) => x.n !== mem.lastForm) || forms[0];
    if (!form) return [];
    const most = Object.entries(mem.responses).sort((a, b) => b[1] - a[1])[0];
    if (most && most[1] >= 2 && (owned(f, "변") || owned(f, "유")))
      list.push({
        name:
          most[0] === "막기"
            ? "막는 손을 끌어낸 뒤 빈 쪽을 친다"
            : "받아 내던 장단을 바꿔 친다",
        tip: "상대가 같은 식으로 여러 번 받았다. 그 버릇을 노린다.",
        tactic: "change",
        myo: owned(f, "변") ? "변" : "유",
        form,
      });
    const repeated = Object.entries(mem.attacks).find(([, v]) => v >= 2);
    if (repeated)
      list.push({
        name: "되풀이하는 수가 끝나는 틈을 노린다",
        tip: "같은 수를 여러 번 봤다. 조금 기다렸다 친다.",
        tactic: "timing",
        myo: "평",
        form,
      });
    const view = tg.info,
      weak = Object.keys(tg.hurt || {}).find(
        (p) => view?.seen.has("hurt:" + p) && tg.hurt[p],
      );
    if (weak)
      list.push({
        name: "상처 난 " + weak + " 쪽으로 몰아붙인다",
        tip: "상처 때문에 굳은 움직임을 노린다.",
        tactic: "pressure",
        myo: owned(f, "쾌") ? "쾌" : "평",
        form,
        aim: weak,
      });
    return list;
  }
  // ---------- 차례 진행 ----------
  // 화면이 부르는 순서: B.waiting()이 'me'이면 B.options()를 보여 주고 B.act(choice)를 부른다.
  // 아니면 B.intent()로 상대가 하려는 것(기척)을 보여 주고, B.step(askReact)이 그 수를 진행한다.
  function waiting(B) {
    if (B.over) return null;
    if (B.clash) return "me"; // 붙은 병기를 놓기 전에는 차례가 없다
    const f = next(B);
    return f ? f.id : null;
  }
  function myoList(f) {
    return MYO_KEYS.filter((k) => owned(f, k)).map((k) => ({
      k,
      g: MYO[k].g,
      lv: f.myos[k] || 0,
      name: MYO[k].name,
      tip: MYO[k].tip,
      fam: MYO[k].fam,
    }));
  }
  function options(B) {
    const me = B.fighters.me,
      foes = foesOf(B, me);
    const counter = foes.some((f) => !f.mob && canCounter(B, me, f));
    return {
      forms: me.forms.filter((f) => !f.no),
      myos: myoList(me),
      targets: foes.map((f) => f.id),
      weights: ["속공", "보통", "강공"],
      guards: counter ? GUARDS.slice() : GUARDS.slice(0, 3),
      items: Object.keys(B.items).filter((k) => B.items[k] > 0),
      canFlee: !!B.spec.canFlee,
      sta: me.sta,
      qi: me.qi,
    };
  }
  // Contextual commands are shared by all five combat renderers.
  function specialChoices(B) {
    const me = B.fighters.me,
      foe = foesOf(B, me).find((f) => !f.mob) || foesOf(B, me)[0],
      out = [];
    if (!foe || B.over) return out;
    const add = (name, tip, action, extra = {}) =>
      out.push({ name, tip, choice: { kind: "status", action, ...extra } });
    if (me.qi < 0.65)
      add(
        "호흡을 정돈해 내력을 되찾는다",
        "방어가 비는 동안 상대가 움직인다. 봉기·내상은 회복을 방해한다",
        "breathe",
      );
    const elements = [
      ...new Set(me.forms.map((C) => CON.element(C)).filter(Boolean)),
    ];
    const labels = {
      fire: "열기로 상대의 접근을 끊는다",
      cold: "한기를 모아 관절을 굳힌다",
      lightning: "호흡의 틈에 뇌기를 흘린다",
      water: "흐름을 감아 움직임을 묶는다",
      wood: "유연한 기운으로 발을 붙든다",
      earth: "무거운 기운으로 중심을 누른다",
      metal: "날카로운 기운으로 방어를 가른다",
    };
    if (me.realm >= 4 && me.qi > 0.14)
      for (const element of elements)
        if (labels[element])
          add(
            labels[element],
            "경지·속성·상태에 따라 침투한다. 내력과 한 차례를 쓴다",
            "element",
            { element, target: foe.id },
          );
    if (me.qi > 0.05 && (me.holdBreathUntil || 0) <= B.clock)
      add(
        "숨을 멈추고 향을 피한다",
        "잠시 흡입형 약물을 막는다. 숨과 내력이 소모된다",
        "holdBreath",
      );
    if (
      Object.values(foe.conditions || {}).some(
        (s) =>
          s.trigger === "pulse" &&
          !s.triggered &&
          s.controller === (me.uid || me.id) &&
          (s.maturesAt || 0) <= B.clock,
      ) &&
      (!B.spec.toxinKnowledge || B.spec.toxinKnowledge.includes("jincan"))
    )
      add(
        "고독에 기운을 보내 발작시킨다",
        "직접 심은 고에만 작용한다. 타인의 고독은 명령할 수 없다",
        "guPulse",
        { target: foe.id },
      );
    const keys = Object.keys(me.conditions || {}),
      has = (k) => CON.level(me, k) > 0.05;
    if (keys.length) {
      if (has("bleed"))
        add("압박해 지혈한다", "출혈을 줄인다. 독과 내상은 남는다", "treat", {
          method: "지혈",
        });
      if (keys.some((k) => CON.catalog[k]?.family === "toxin") && me.qi > 0.12)
        add(
          "운기하여 독을 몰아낸다",
          "독공·내공에 따라 억제한다. 고독은 별도 해고가 필요하다",
          "treat",
          { method: "해독" },
        );
      if (has("qiSeal") && me.qi > 0.05)
        add(
          "막힌 내력을 조금씩 푼다",
          "무리하게 밀지 않고 운기를 회복한다",
          "treat",
          { method: "산공해약" },
        );
      if (has("cold") || has("freeze"))
        add(
          "체온을 지키며 얼음을 깬다",
          "근골·내공과 시전자의 경지 차이를 본다",
          "treat",
          { method: "보온" },
        );
      if (has("burn"))
        add(
          "불길을 떨치고 열을 식힌다",
          "화상 악화를 누른다. 이미 입은 상처는 남는다",
          "treat",
          { method: "냉각" },
        );
      if (has("acupoint") || has("silence") || has("curse"))
        add(
          "기혈을 돌려 금제를 푼다",
          "격상에게 걸린 금제는 호법·해혈 전문가가 필요하다",
          "treat",
          { method: "해혈" },
        );
      if (has("demonic") || has("heartDemon") || has("confusion"))
        add(
          "마음을 가다듬어 기운을 거둔다",
          "의지와 심법으로 침식을 억제한다",
          "treat",
          { method: "정화" },
        );
      if (has("breathless") || has("wet"))
        add("물러서 호흡을 되찾는다", "호흡 곤란과 젖은 몸을 돌본다", "treat", {
          method: "호흡",
        });
      if (
        has("bind") ||
        has("exhaustion") ||
        has("shock") ||
        has("sleep") ||
        has("faint")
      )
        add("버티며 몸의 감각을 되찾는다", "구속을 풀고 숨을 돌린다", "treat", {
          method: "휴식",
        });
    }
    for (const [id, n] of Object.entries(B.toxinStock || {})) {
      if (n <= 0 || !id.startsWith("antidote_")) continue;
      const key = id.slice(9),
        p = CON.byPoison[key];
      if (!p) continue;
      add(
        (!B.spec.toxinKnowledge || B.spec.toxinKnowledge.includes(key)
          ? p.n + " 해약"
          : "봉한 해약") + "을 쓴다",
        "그 독에만 맞는 해약이다. 다른 원인은 남는다",
        "antidote",
        { toxin: key },
      );
    }
    for (const [id, n] of Object.entries(B.toxinStock || {})) {
      const p = CON.byPoison[id];
      if (
        n > 0 &&
        p &&
        (!B.spec.spar || B.spec.allowPoison) &&
        (p.routes.some(
          (r) => r === "inhaled" || r === "needle" || r === "contact",
        ) ||
          CON.controlScore(foe) > 1)
      ) {
        add(
          (!B.spec.toxinKnowledge || B.spec.toxinKnowledge.includes(id)
            ? p.n
            : "봉한 독물") + "을 쓴다",
          `남은 ${n}회 · 상대 방어·내성·경지에 따라 침투한다`,
          "toxin",
          { toxin: id, target: foe.id },
        );
      }
    }
    for (const [id, n] of Object.entries(B.toxinStock || {})) {
      const p = CON.byPoison[id];
      if (
        n > 0 &&
        p &&
        p.routes.some((r) => r === "needle" || r === "contact") &&
        (!B.spec.spar || B.spec.allowPoison) &&
        me.forms.some((f) => /검|도|창|암기|침|비수/.test(f.weapon || "")) &&
        !me.coating?.charges
      )
        add(
          (!B.spec.toxinKnowledge || B.spec.toxinKnowledge.includes(id)
            ? p.n
            : "봉한 독물") + "을 병기에 도포한다",
          "한 회분을 써서 세 번의 접촉 공격에 남긴다",
          "coat",
          { toxin: id },
        );
    }
    if (
      me.forms.some((f) => CON.effects(f).includes("점혈")) ||
      me.controlSkill > 0.25
    )
      add(
        "빈틈을 짚어 움직임을 묶는다",
        "점혈 수법과 기혈 순환 저항을 겨룬다",
        "point",
        { target: foe.id },
      );
    if (
      CON.controlScore(foe) > 0.75 &&
      (foe.hp < 0.65 ||
        foe.sta < 0.4 ||
        CON.controlScore(foe) >= 2.4 ||
        CON.level(foe, "sleep") > 1.2 ||
        CON.level(foe, "faint") > 1.2)
    )
      add(
        "움직임을 눌러 제압한다",
        "한 번에 끝나지 않는다. 버티는 힘과 경지 차이를 본다",
        "subdue",
        { target: foe.id },
      );
    return out;
  }
  function aidMethod(f) {
    const match = [
      ["bleed", "지혈"],
      ["qiSeal", "산공해약"],
      ["burn", "냉각"],
      ["cold", "보온"],
      ["freeze", "보온"],
      ["acupoint", "해혈"],
      ["silence", "해혈"],
      ["curse", "해혈"],
      ["internal", "운기"],
      ["qiDeviation", "운기"],
      ["confusion", "정화"],
      ["heartDemon", "정화"],
      ["demonic", "정화"],
      ["poison", "해독"],
      ["corrosion", "세척"],
      ["breathless", "호흡"],
      ["shock", "휴식"],
      ["bind", "휴식"],
      ["exhaustion", "휴식"],
    ];
    return (
      match.find(
        ([k, m]) => CON.level(f, k) > 0.05 && (f.aidFailures?.[m] || 0) < 2,
      )?.[1] || null
    );
  }
  function statusAct(B, a, choice, ev) {
    const target = B.fighters[choice.target] || foesOf(B, a)[0],
      own = a.id === "me",
      skill = clamp(
        ["point", "subdue"].includes(choice.action)
          ? a.controlSkill || a.exp || 0.2
          : choice.action === "treat"
            ? (a.medicineSkill ?? 0.35 + (a.exp || 0) * 0.35)
            : a.toxinSkill || a.exp || 0.2,
        0.1,
        1.5,
      );
    if (choice.action === "holdBreath") {
      a.holdBreathUntil = B.clock + 18;
      a.qi = clamp(a.qi - 0.04, 0, 1);
      a.sta = clamp(a.sta - 0.1, 0, 1);
      ev.push({
        k: "statusAction",
        who: a.id,
        text: "호흡을 멈추고 퍼지는 향에서 몸을 비켰다.",
      });
    }
    if (choice.action === "guPulse" && target)
      CON.trigger(B, target, "pulse", ev, a.uid || a.id);
    if (choice.action === "antidote") {
      const id = "antidote_" + choice.toxin,
        stock = own ? B.toxinStock : a.toxinStock;
      if (!CON.byPoison[choice.toxin] || !(stock?.[id] > 0)) return false;
      stock[id]--;
      if (own) B.usedToxins[id] = (B.usedToxins[id] || 0) + 1;
      const state = a.conditions["toxin_" + choice.toxin];
      if (state) {
        state.power = Math.max(0, state.power - 1.5);
        if (!state.power) delete a.conditions["toxin_" + choice.toxin];
      }
      ev.push({
        k: "statusAction",
        who: a.id,
        text: state?.known
          ? "해약을 삼킨 뒤 증상이 누그러졌다. 다른 증상은 따로 살폈다."
          : "해약을 삼켰다. 경과를 지켜보아야 한다.",
      });
    }
    if (choice.action === "breathe") {
      a.qi = clamp(a.qi + 0.2 * CON.mod(a, "qi"), 0, 1);
      a.sta = clamp(a.sta + 0.12, 0, 1);
      ev.push({
        k: "statusAction",
        who: a.id,
        text: "호흡을 고르게 가다듬었다. 내력이 조금씩 돌아온다.",
      });
    }
    if (
      choice.action === "element" &&
      target &&
      a.realm >= 4 &&
      a.qi > 0.14 &&
      a.forms.some((f) => CON.element(f) === choice.element)
    ) {
      a.qi -= 0.14;
      const chance = clamp(
          0.6 + 0.15 * lg(a.ax.tec / target.ax.tec),
          0.08,
          0.9,
        ),
        meta = {
          sourceRealm: a.realm,
          sourceStage: a.stage || 0,
          source: a.id,
          known: true,
        },
        put = (k, v, t, part) => CON.add(B, target, k, v, t, part, ev, meta);
      if (B.R() < chance) {
        const used = a.forms.find((f) => CON.element(f) === choice.element);
        const base =
          {
            fire: 0.14,
            cold: 0.11,
            lightning: 0.2,
            water: 0.13,
            wood: 0.11,
            earth: 0.14,
            metal: 0.14,
          }[choice.element] || 0.1;
        const damage = clamp(
          base *
            Math.pow(a.ax.tec / Math.max(1, target.ax.tough), 0.4) *
            Math.pow(2.2, (a.realm || 0) - (target.realm || 0)) *
            CON.mod(a, "qi") *
            CON.mod(a, "power") *
            CON.damageMul(a, target, used),
          0.003,
          0.65,
        );
        target.hp = clamp(target.hp - damage, 0, 1);
        ev.push({
          k: "statusAction",
          who: a.id,
          to: target.id,
          dmg: damage,
          text: used.n + "의 기운이 상대의 방어를 파고들었다.",
        });
        gainRead(B, a, target, 0.3, ev);
        switch (choice.element) {
          case "fire":
            put("burn", 0.65, 80, "몸통");
            if (target.conditions.wet) {
              delete target.conditions.wet;
              CON.treat(target, "보온", 0.35);
            }
            break;
          case "cold":
            put("cold", 0.7, 65);
            if (CON.level(target, "cold") > 1)
              put("freeze", 0.85, 18, "왼다리");
            break;
          case "lightning":
            put(
              "shock",
              0.65 * (1 + Math.min(1, CON.level(target, "wet"))),
              12,
              "오른팔",
            );
            break;
          case "water":
            put("wet", 0.7, 80);
            put("bind", 0.9, 18, "왼다리");
            if (a.realm >= 5 && CON.level(target, "wet") > 0.6)
              put("breathless", 0.45, 35);
            break;
          case "wood":
            put("bind", 1.0, 20, "오른다리");
            put("exhaustion", 0.4, 35);
            break;
          case "earth":
            put("exhaustion", 1.0, 50);
            break;
          case "metal":
            put("bleed", 0.7, 55, "오른팔");
            break;
        }
        if (target.hp <= 0) {
          target.alive = false;
          ev.push({ k: "fall", who: target.id, by: a.id, art: used.n });
        }
      } else
        ev.push({
          k: "statusAction",
          who: a.id,
          text: "상대가 기운의 흐름을 읽고 빠져나갔다.",
        });
    }
    if (choice.action === "treat") {
      const amount = (0.25 + 0.45 * skill) * (a.qi > 0.08 ? 1 : 0.45);
      const v = CON.treat(a, choice.method, amount, { skill: skill * 100 });
      a.aidFailures = a.aidFailures || {};
      a.aidFailures[choice.method] =
        v > 0 ? 0 : (a.aidFailures[choice.method] || 0) + 1;
      a.qi = clamp(a.qi - 0.08, 0, 1);
      if (choice.method === "지혈") a.bandaged = true;
      ev.push({
        k: "statusAction",
        who: a.id,
        text: v
          ? "증상이 조금 가라앉았다. 남은 기운을 살폈다."
          : "증상이 쉽게 풀리지 않는다. 더 맞는 처치나 호법이 필요하다.",
      });
    }
    if (choice.action === "coat") {
      const p = CON.byPoison[choice.toxin];
      if (!p || !(B.toxinStock[p.id] > 0)) return false;
      B.toxinStock[p.id]--;
      B.usedToxins[p.id] = (B.usedToxins[p.id] || 0) + 1;
      a.coating = {
        id: p.id,
        charges: 3,
        weapon: a.forms.find((f) =>
          /검|도|창|암기|침|비수/.test(f.weapon || ""),
        )?.weapon,
      };
      ev.push({
        k: "statusAction",
        who: a.id,
        text: "병기에 약물을 얇게 남겼다. 닿아야만 독이 스민다.",
      });
    }
    if (choice.action === "toxin" && target) {
      const p = CON.byPoison[choice.toxin],
        stock = own ? B.toxinStock : a.toxinStock;
      if (!p || !(stock?.[p.id] > 0)) return false;
      stock[p.id]--;
      if (own) B.usedToxins[p.id] = (B.usedToxins[p.id] || 0) + 1;
      const ratio = a.ax.tec / Math.max(1, target.ax.tec),
        chance = clamp(
          0.62 +
            0.16 * lg(ratio) +
            skill * 0.08 -
            0.07 * Math.max(0, (target.realm || 0) - (a.realm || 0)),
          0.08,
          0.9,
        );
      if (B.R() < chance)
        CON.toxin(B, a, target, p.id, 0.75 + skill * 0.5, ev, {
          route: p.routes.includes("inhaled")
            ? "inhaled"
            : p.routes.includes("needle")
              ? "needle"
              : p.routes.includes("contact")
                ? "contact"
                : "ingest",
        });
      else
        ev.push({
          k: "statusAction",
          who: a.id,
          text: "상대가 낌새를 보고 독을 흩어 냈다.",
        });
    }
    if (choice.action === "point" && target) {
      if (B.R() < clamp(0.45 + 0.2 * lg(a.ax.tec / target.ax.tec), 0.06, 0.8)) {
        const penetrated = CON.add(
          B,
          target,
          "acupoint",
          0.65 + skill * 0.5,
          18,
          "오른팔",
          ev,
          { sourceRealm: a.realm, sourceStage: a.stage || 0, source: a.id },
        );
        if (penetrated)
          target.sta = clamp(
            target.sta -
              (0.04 + 0.04 * skill) *
                clamp(
                  Math.pow(2, (a.realm || 0) - (target.realm || 0)),
                  0.05,
                  1.5,
                ),
            0,
            1,
          );
      } else
        ev.push({
          k: "statusAction",
          who: a.id,
          text: "혈도를 짚기 전에 상대가 몸을 틀었다.",
        });
    }
    if (choice.action === "subdue" && target) {
      const score = CON.controlScore(target),
        gap = (a.realm || 0) - (target.realm || 0),
        chance = clamp(
          0.35 + score * 0.12 + 0.1 * lg(a.ax.str / target.ax.str) + gap * 0.1,
          0.03,
          0.9,
        );
      if (
        score > 0.75 &&
        (target.hp < 0.65 ||
          target.sta < 0.4 ||
          score >= 2.4 ||
          CON.level(target, "sleep") > 1.2 ||
          CON.level(target, "faint") > 1.2) &&
        B.R() < chance
      ) {
        target.suppression = (target.suppression || 0) + 0.6 + skill * 0.4;
        if (target.suppression >= 1.5) {
          B.over = { stage: own ? "승" : "패", subdued: target.id };
          ev.push({
            k: "statusAction",
            who: a.id,
            text: "상대의 움직임을 완전히 묶었다. 목숨을 빼앗지 않고 싸움을 끝냈다.",
          });
        }
      } else {
        target.suppression = Math.max(0, (target.suppression || 0) - 0.4);
        ev.push({
          k: "statusAction",
          who: a.id,
          text: "상대가 힘을 모아 제압에서 벗어났다.",
        });
      }
    }
    a.sta = clamp(a.sta - 0.06, 0, 1);
    return true;
  }
  function spend(f, mk, form) {
    const M = MYO[mk] || MYO.평;
    f.sta = clamp(
      f.sta -
        ((0.07 * M.sta * (f.cost || 1)) / ((f.endur || 1) * (1 + 0.25 * mindOf(f, "last")))) *
          (form.t === "살" ? 1.4 : 1),
      0,
      1,
    );
    f.qi = clamp(
      f.qi - M.qi * (f.qiNature?.three ? 0.75 : 1) * CON.mod(f, "qiCost") * EN.cost(f) * (form.t === "살" ? 1.6 : 1),
      0,
      1,
    );
  }
  // 삼화취정: 정·기·신이 하나로 돌아, 내력이 바닥을 보일 때 한 번 다시 차오른다
  function bloom(f, ev) {
    if (!f.qiNature?.three || f.bloomed || f.qi > 0.2) return;
    f.bloomed = true;
    f.qi = clamp(f.qi + 0.4, 0, 1);
    f.sta = clamp(f.sta + 0.15, 0, 1);
    ev.push({ k: "statusAction", who: f.id, text: "정수리 위로 세 송이 기운의 꽃이 피었다. 바닥났던 내력이 다시 차올랐다." });
  }
  function remember(f, mk) {
    f.acts++;
    f.recent.push(mk);
    if (f.recent.length > 4) f.recent.shift();
  }
  // choice = { kind:'atk', form, myo, target, aim } | { kind:'stance' } | { kind:'guard'|'evade' }(예전 화면: 자세로 읽는다) | { kind:'item', item } | { kind:'flee' }
  function act(B, choice) {
    const me = B.fighters.me;
    if (B.over) return [];
    if (B.clash) return clashAct(B, choice);
    if (
      choice.kind === "status" &&
      !specialChoices(B).some(
        (x) =>
          x.choice.action === choice.action &&
          x.choice.toxin === choice.toxin &&
          x.choice.method === choice.method &&
          x.choice.target === choice.target &&
          x.choice.element === choice.element,
      )
    )
      return [];
    if (
      choice.kind === "item" &&
      (!["금창약", "진천뢰", "해독단", "호심단"].includes(choice.item) ||
        !(B.items[choice.item] > 0))
    )
      return [];
    let ev = CON.advance(B, Math.max(B.clock, me.t));
    if (!me.alive || !foesOf(B, me).length) return finish(B, ev);
    if (
      ["atk", "flee"].includes(choice.kind) ||
      (choice.kind === "status" && ["subdue", "point"].includes(choice.action))
    )
      CON.trigger(B, me, "exertion", ev);
    if (
      choice.kind === "atk" ||
      (choice.kind === "status" &&
        (["element", "breathe"].includes(choice.action) ||
          (choice.action === "treat" &&
            ["운기", "해혈", "산공해약", "정화"].includes(choice.method))))
    )
      CON.trigger(B, me, "qi", ev);
    B.turn++;
    me.stance = null;
    me.last = B.clock;
    me.staggered = 0;
    let wait = baseWait(B, me);
    if (
      CON.restricted(me) &&
      !["status", "item", "stance", "guard", "evade"].includes(choice.kind)
    ) {
      choice = { kind: "status", action: "treat", method: "휴식" };
    }
    if (choice.kind === "status") {
      statusAct(B, me, choice, ev);
      wait += 2;
    } else if (choice.kind === "atk") {
      const form =
        typeof choice.form === "object" && choice.form
          ? choice.form
          : me.forms.find((f) => f.n === choice.form) || me.forms[0];
      const to = alive(B, choice.target)
        ? choice.target
        : (foesOf(B, me).find((f) => f.id === B.main) || foesOf(B, me)[0] || {})
            .id;
      me.lastTo = to;
      if (
        CON.restricted(me, "voice") &&
        (form.weapon === "음공" || form.requiresVoice)
      ) {
        me.t = B.clock + baseWait(B, me);
        ev.push({
          k: "statusAction",
          who: "me",
          text: "아혈이 막혀 목소리를 실은 수를 내지 못했다.",
        });
        return finish(B, ev);
      }
      let mk = choice.myo || W2M[choice.weight] || "평";
      if (!owned(me, mk)) mk = "평";
      const tactic =
        choice.tactic &&
        attackTactics(B, to).find((t) => t.tactic === choice.tactic);
      if (tactic) {
        me.currentTactic = tactic.tactic;
        me.sta = clamp(me.sta - 0.03, 0, 1);
        if (tactic.tactic === "timing") wait += 1;
      }
      const sp = choice.special && specialMoves(B, to).find((x) => x.id === choice.special);
      if (sp && sp.id === "doom") {
        doom(B, B.fighters[to], form, ev);
        me.t = B.clock + baseWait(B, me) + 2;
        return finish(B, ev);
      }
      if (sp) {
        me.currentSpecial = sp;
        if (sp.myo && owned(me, sp.myo)) mk = sp.myo;
        me.sta = clamp(me.sta - (sp.sta || 0), 0, 1);
        me.qi = clamp(me.qi - (sp.qi || 0), 0, 1);
        wait += sp.wait || 0;
      }
      spend(me, mk, form);
      const d = B.fighters[to];
      me.line = d && !d.mob ? choice.line || lineOf(B, me, d, form, choice.aim) : null;
      if (me.line && choice.spot) me.line = Object.assign({}, me.line, { part: choice.spot });
      if (form.hand != null) (B.formUse = B.formUse || {})[form.n] = (B.formUse[form.n] || 0) + 1;
      const move = d && !sp && /^(in|out)$/.test(choice.move || "") ? choice.move : null;
      if (move === "in") stepIn(B, me, d, form, ev);
      else if (move === "out") me.moveK = 0.85;
      const mine = me.line,
        lie = d ? feint(B, me, d, mine, mk) : null;
      const guard = d ? decideGuard(B, d, me, mk, null, lie || mine) : null;
      bloom(me, ev);
      const got = strike(B, "me", to, form, mk, guard, choice.aim, choice.spot);
      if (lie) for (const e of got) if (e.who === "me" && ["slip", "hit", "break"].includes(e.k)) { e.feint = lie.at; me.fooled = (me.fooled || 0) + 1; }
      ev.push(...got);
      if (d) drift(B, me, d, form, mk, ev, move);
      if (d) maybeClash(B, me, d, form, mk, sp, ev);
      wait += myoWait(B, me, mk, form);
      me.chain = mk === "쾌" ? me.chain + 1 : 0;
      if (mk === "유") me.stance = "유";
      remember(me, mk);
      if (d) seeAndLearn(B, me, d, ev, mk);
    } else if (
      choice.kind === "stance" ||
      choice.kind === "guard" ||
      choice.kind === "evade"
    ) {
      // 숨을 고르며 받을 자리를 잡는다: 숨이 돌아오고, 다음 받기가 조금 쉬워지고, 차례가 조금 빨리 돈다. 그사이 상대를 본다
      me.stance = choice.guard === "흘리기" && owned(me, "유") ? "유" : "set";
      const cs = choice.special === "calm" && spOf(me, "calm");
      if (cs) me.calm = SPECIAL_BY.calm.calm * cs.k;
      const wm = choice.special === "settle" && !B.guide ? wayMove(me) : null, back = wm && wm.stance;
      me.sta = clamp(me.sta + 0.22 * me.endur * (1 + 0.4 * mindOf(me, "mend")), 0, 1);
      me.qi = clamp(me.qi + EN.refill(me) * CON.mod(me, "qi"), 0, 1);
      me.chain = 0;
      wait -= 2;
      if ((me.mom || 0) < 0) me.mom = Math.min(0, me.mom + 0.2); // 숨을 고르면 눌린 기세가 조금 풀린다
      if (back) settle(me, ev);
      else ev.push({ k: "stance", who: "me", guard: choice.guard || "자세" });
      apart(B, me, ev);
      foesOf(B, me).forEach((f) => gainRead(B, me, f, 0.3, ev));
    } else if (choice.kind === "item") {
      B.items[choice.item]--;
      B.usedItems[choice.item] = (B.usedItems[choice.item] || 0) + 1;
      if (choice.item === "금창약") {
        me.hp = clamp(me.hp + 0.12, 0, 1);
        me.bandaged = true;
        delete me.conditions.bleed;
      }
      if (choice.item === "해독단") {
        CON.treat(me, "해독", 0.75, { skill: 50 });
        B.curedPoison = !Object.keys(me.conditions).some(
          (k) => CON.catalog[k]?.family === "toxin",
        );
      }
      if (choice.item === "호심단" && me.conditions.internal) {
        me.conditions.internal.power = Math.max(
          0,
          me.conditions.internal.power - 0.5,
        );
        if (!me.conditions.internal.power) delete me.conditions.internal;
      }
      if (choice.item === "진천뢰")
        foesOf(B, me)
          .filter((f) => f.mob)
          .forEach((f) => {
            f.count = Math.max(0, f.count - 3);
            f.hp = f.count / 5;
            if (!f.count) f.alive = false;
          });
      ev.push({ k: "item", who: "me", item: choice.item });
    } else if (choice.kind === "flee" && B.spec.canFlee) {
      const fast = Math.max(...foesOf(B, me).map((f) => f.ax.spd));
      const fl = spOf(me, "flee");
      const ok =
        B.R() <
        clamp(0.4 + 0.35 * lg((me.ax.spd * legF(me)) / fast) + (fl ? SPECIAL_BY.flee.flee * fl.k : 0), 0.08, 0.9);
      ev.push({ k: ok ? "flee" : "stuck", who: "me" });
      if (ok) {
        B.over = { stage: "패", fled: true };
        return finish(B, ev);
      }
    }
    // 지속 피해는 행동 횟수와 독립적이다.
    if (!B.clash) me.t = B.clock + Math.max(1.6, wait + (me.lag || 0) + (B.R() - 0.5) * 1.2);
    me.lag = 0;
    insightAfter(B, ev);
    return finish(B, ev);
  }
  // 공격을 주고받으며 보고 읽는다: 받아 낸 쪽은 크게, 친 쪽은 조금
  function seeAndLearn(B, a, d, ev, mk) {
    if (a.id !== "me" && d.id !== "me") {
      if (!a.mob && !d.mob) {
        gainRead(B, a, d, 0.3, ev);
        gainRead(B, d, a, 0.5, ev);
      }
      return;
    }
    const me = d.id === "me" ? d : a,
      other = d.id === "me" ? a : d;
    if (other.mob) return;
    const e = ev.find((x) => x.who === a.id && x.to === d.id) || {},
      def = ["block", "parry", "evade", "counter"].includes(e.k);
    if (other.info && a === other) other.info.myoSeen[mk] = 1;
    gainRead(B, me, other, d.id === "me" ? (def ? 0.8 : 0.4) : 0.25, ev);
    gainRead(B, other, me, d.id === "me" ? 0.25 : def ? 0.8 : 0.4, ev);
  }

  // ---------- 노리는 곳과 방식, 받는 몸짓(docs/phases/p35-duel-sight.md) ----------
  // h 높이(2 위·1 가운데·0 아래), vital 급소(내줄 수 없다), limb 상처가 남는 부위
  const SPOTS = {
    목: { h: 2, vital: 1, limb: "몸통" },
    얼굴: { h: 2, vital: 1, limb: "몸통" },
    어깨: { h: 1, limb: "팔" },
    손목: { h: 1, limb: "팔" },
    가슴: { h: 1, vital: 1, limb: "몸통" },
    옆구리: { h: 1, limb: "몸통" },
    허벅지: { h: 0, limb: "다리" },
    무릎: { h: 0, limb: "다리" },
  };
  // 병기마다 내는 방식의 비율
  const WPN_WAY = {
    검: { 찌르기: 4, 베기: 4, 내려치기: 1 },
    도: { 베기: 4, 내려치기: 4 },
    부: { 내려치기: 5, 베기: 2 },
    창: { 찌르기: 5, 후리기: 3 },
    봉: { 후리기: 4, 내려치기: 3, 찌르기: 2 },
    편: { 후리기: 4, 베기: 3, 잡기: 1 },
    권: { 찌르기: 4, 내려치기: 2, 후리기: 3, 잡기: 1 },
    장: { 밀기: 5, 내려치기: 2, 잡기: 1 },
    지: { 찌르기: 6 },
    조: { 잡기: 5, 베기: 2 },
    각: { 후리기: 4, 내려치기: 2, 찌르기: 2 },
    퇴: { 후리기: 4, 내려치기: 2, 찌르기: 2 },
    암기: { 날리기: 1 },
    음공: { 날리기: 1 },
    독공: { 밀기: 3, 잡기: 1 },
  };
  // 초식 이름의 뒷말이 몸짓을 말하면 그것을 따른다(engine/cultivation/forms.js WORD_DO와 같은 뜻)
  const WORD_WAY = [
    [/(일섬|관일|직도|유성|일점|관혈|파심|천침|비성|섬영|직권|백조|회마|탈명|찌르기)$/, "찌르기"],
    [/(낙화|비홍|단천|개산|단악|벽력|낙뢰|벽산|붕운|개천|천붕|탁탑|현천|낙성|낙일|낙영|파천|내려찍기|내려치기)$/, "내려치기"],
    [/(횡소|횡참|분광|회선|분운|단류|열풍|베기)$/, "베기"],
    [/(단목|열지|타구|탄퇴|선풍|제미|영사|백사|발 걸기|쓸기)$/, "후리기"],
    [/(금나|분근|회수|쌍구|착골|쇄골|응비|꺾기|메치기)$/, "잡기"],
    [/(추운|쌍장|유수|번천|붕산|맹호|면장|들이받기)$/, "밀기"],
  ];
  const WAY_AT = {
    찌르기: { 목: 2, 어깨: 3, 가슴: 3, 옆구리: 2, 손목: 1, 허벅지: 1 },
    베기: { 목: 2, 어깨: 2, 손목: 2, 옆구리: 3, 허벅지: 2 },
    내려치기: { 얼굴: 2, 어깨: 4, 목: 1, 손목: 2 },
    후리기: { 무릎: 4, 허벅지: 3, 옆구리: 2 },
    밀기: { 가슴: 4, 옆구리: 2, 어깨: 2 },
    잡기: { 손목: 4, 어깨: 3, 목: 1 },
    날리기: { 얼굴: 2, 목: 1, 가슴: 2, 어깨: 2, 허벅지: 2 },
  };
  // 받는 몸짓. ways: 방식마다 좋은가(+)·나쁜가(−), h: 높이마다. 한 칸이 LINE_K만큼 성공률을 움직인다
  const LINE_K = 0.11;
  const PACE = 0.85; // 빠르기 차이가 차례에 드러나는 정도
  const MODES = {
    세워막기: { g: "막기", ways: { 베기: 1, 후리기: 1, 찌르기: -1.2 }, h: [0, 0, 0] },
    비껴막기: { g: "막기", ways: { 찌르기: 1, 날리기: 1, 내려치기: -1.2 }, h: [-0.3, 0, 0] },
    물러막기: { g: "막기", ways: { 내려치기: 1, 밀기: 1, 날리기: -1 }, h: [0, 0, 0], soft: 0.75, late: 1.5 },
    흘려빼기: { g: "흘리기", ways: { 찌르기: 0.6, 내려치기: 0.6, 잡기: -1 }, h: [-0.5, 0, 0] },
    파고들기: { g: "흘리기", ways: { 찌르기: 1, 내려치기: 1, 후리기: -1.2, 잡기: -1, 베기: -0.4 }, h: [-0.4, 0, 0], enter: 1 },
    옆돌기: { g: "피하기", ways: { 찌르기: 1, 내려치기: 1, 베기: -1, 후리기: -1 }, h: [0, 0, 0] },
    낮추기: { g: "피하기", ways: { 베기: 0.5, 내려치기: -1.2, 날리기: 0.3 }, h: [-1.4, -0.3, 1] },
    뛰기: { g: "피하기", ways: { 후리기: 0.4, 찌르기: -0.4 }, h: [1.2, -0.6, -1.2] },
    빠지기: { g: "피하기", ways: { 베기: 1, 잡기: 1, 찌르기: -1, 날리기: -1 }, h: [0, 0, 0], late: 1 },
    먼저치기: { g: "되받아치기", ways: { 내려치기: 1, 베기: 0.4, 찌르기: -0.8, 날리기: -1 }, h: [0, 0, 0] },
    두르기: { g: "막기", ways: {}, h: [0, 0, 0], shell: 1 },
    내주기: { g: "내주기", ways: {}, h: [0, 0, 0] },
  };
  const modesOf = (g) => Object.keys(MODES).filter((k) => MODES[k].g === g && !MODES[k].shell);
  // 이 몸짓이 그 공격에 얼마나 맞는가(성공률에 더하는 값)
  function modeAdj(mode, line) {
    const M = MODES[mode];
    if (!M || !line || !SPOTS[line.at]) return 0;
    return ((M.ways[line.way] || 0) + M.h[SPOTS[line.at].h]) * LINE_K + (M.base || 0);
  }
  const weighted = (B, o) => {
    const l = Object.entries(o).filter((x) => x[1] > 0);
    let r = B.R() * l.reduce((t, x) => t + x[1], 0);
    for (const [k, v] of l) if ((r -= v) <= 0) return k;
    return l[l.length - 1][0];
  };
  const wpnKind = (form) => {
    const w = String((form && form.weapon) || "");
    return Object.keys(WPN_WAY).find((k) => w.includes(k)) || (/비수|침/.test(w) ? "암기" : w ? "검" : "권");
  };
  const limbOf = (f, at) => {
    const l = (SPOTS[at] || {}).limb;
    if (l === "팔") return swordArm(f);
    if (l === "다리") return lvOf(f, "오른다리") > lvOf(f, "왼다리") ? "오른다리" : "왼다리";
    return "몸통";
  };
  // 공격 한 번의 곳과 방식. 노리는 상처(aim)가 있으면 그 부위로 간다
  function lineOf(B, a, d, form, aim) {
    const w = wpnKind(form),
      named = w === "암기" || w === "음공" ? null : WORD_WAY.find(([re]) => re.test(String((form && form.n) || ""))),
      way = form && form.way ? form.way : named && B.R() < 0.75 ? named[1] : weighted(B, WPN_WAY[w]); // 같은 초식도 늘 같은 길로 오지는 않는다
    let at = null;
    if (aim) at = /팔/.test(aim) ? "어깨" : /다리/.test(aim) ? "허벅지" : "옆구리";
    else at = weighted(B, WAY_AT[way]);
    return { at, way, part: aim || limbOf(d, at) };
  }
  // 받는 법을 골랐을 때 몸짓까지 고른다. 경험이 많을수록 보이는 공격에 맞는 몸짓을 고른다
  function chooseMode(B, d, g, line) {
    const l = modesOf(g);
    if (!line || !l.length) return null;
    if (B.R() < 0.08 + 0.8 * d.exp)
      return l.slice().sort((x, y) => modeAdj(y, line) - modeAdj(x, line))[0];
    return l[(B.R() * l.length) | 0];
  }
  // 눈을 끄는 곳: 진짜와 높이가 다른 곳
  function falseLine(B, tg, line) {
    const other = Object.keys(SPOTS).filter((k) => SPOTS[k].h !== SPOTS[line.at].h && WAY_AT[line.way][k]),
      all = other.length ? other : Object.keys(WAY_AT[line.way]).filter((k) => k !== line.at),
      at = all[(B.R() * all.length) | 0];
    return { at, way: line.way, part: limbOf(tg, at) };
  }
  // 내 허초도 상대를 속인다. 상대가 나를 속이는 것과 같은 셈이다(intent)
  function feint(B, a, d, line, mk) {
    if (!line || hasTr(d, "맹인")) return null;
    const liar = a.myos.변 != null || a.myos.환 != null ? 0.25 + 0.06 * Math.max(a.myos.변 || 0, a.myos.환 || 0) + 0.1 * mindOf(a, "plot") : 0.05,
      v = viewOf(B, d, a),
      caught = clamp((v && v.habitK && (a.habits || []).includes(mk) ? 1 : clamp(0.3 * lg(d.eye) + 0.25 * know(v), 0, 0.9)) + 0.15 * (a.fooled || 0) + 0.12 * mindOf(d, "calm"), 0, 0.95);
    return B.R() < liar && B.R() > caught ? falseLine(B, d, line) : null;
  }
  const canTrade = (B, line) =>
    !!B.spec.lethal && !B.spec.spar && !!line && !!SPOTS[line.at] && !SPOTS[line.at].vital;

  // ---------- 손에 익음 ----------
  // 초식마다 -1(처음) ~ 1(몸에 뱀). 상대는 초식마다 나누지 않고 한 사람의 솜씨(hand0)로 읽는다
  const handOf = (B, f, form) =>
    form && form.hand != null
      ? clamp(form.hand + Math.min(0.3, ((B.handUp || {})[form.n] || 0) * 0.06), -1, 1)
      : (f && f.hand0) || 0; // 상대의 솜씨: 병기술과 성을 그 경지의 보통과 견준 값(specFromGame)
  const handStep = (h) => (h < -0.7 ? 0 : h < -0.25 ? 1 : h < 0.3 ? 2 : h < 0.75 ? 3 : 4);

  // ---------- 내 눈높이 ----------
  // 0 캄캄함 · 1 어렴풋함 · 2 보임 · 3 훤함. 경험이 바탕이고, 경지 차이와 이 판에서 읽은 만큼 오르내린다
  function sightOf(B, id) {
    const me = B.fighters.me,
      f = B.fighters[id] || B.fighters[B.main];
    if (!f) return 1;
    const v =
      0.25 +
      1.9 * me.exp +
      0.75 * clamp((me.realm || 0) - (f.realm || 0), -2, 2) +
      0.9 * (f.info ? know(f.info) : 1) +
      0.35 * lg(me.eye) +
      0.12 * (me.readLv || 0);
    return clamp(Math.floor(v), 0, 3);
  }
  // 이 공격에 할 수 있는 받는 수 모두. p와 adj는 내 눈에 보이는 공격으로 셈한다(허초에 속으면 그 값도 속는다)
  function guardMoves(B, plan) {
    const d = B.fighters.me,
      a = B.fighters[plan.who];
    if (!a || a.mob) return [];
    const line = plan.shownLine || plan.line,
      out = [],
      learned = defenseChoices(B, plan);
    for (const [mode, M] of Object.entries(MODES)) {
      if (M.g === "내주기") continue;
      if (M.shell) { if (EN.canShell(d)) out.push({ guard: M.g, mode, adj: 0, strategy: null, p: EN.shellP(d, plan.sp), late: 0, enter: false, shell: true }); continue; }
      if (M.g === "되받아치기" && !canCounter(B, d, a)) continue;
      if (/뛰기|낮추기/.test(mode) && (lvOf(d, "왼다리") >= 2 || lvOf(d, "오른다리") >= 2)) continue; // 다친 다리로는 뛰거나 주저앉지 못한다
      const adj = modeAdj(mode, line),
        L = learned.find((x) => x.guard === M.g);
      out.push({
        guard: M.g,
        mode,
        adj,
        strategy: L ? L.strategy : null,
        p: clamp(guardChance(B, a, d, plan.shown || plan.myo, M.g, a.info, plan.form) + adj - EN.guardLoss(plan.sp, d, M.g), 0.05, 0.95),
        late: M.late || 0,
        enter: !!M.enter,
      });
    }
    // 수비 초식: 손에 익은 만큼 받기가 쉬워진다
    for (const f of d.guardForms || []) {
      const base = out.filter((x) => x.guard === f.guard && !x.form).sort((x, y) => y.p - x.p)[0];
      if (base) out.push(Object.assign({}, base, { form: f.n, fu: f.fu, hand: handOf(B, d, f), p: clamp(base.p + 0.05 + 0.05 * handOf(B, d, f), 0.05, 0.95) }));
    }
    if (canTrade(B, line)) out.push({ guard: "내주기", mode: "내주기", adj: 0, p: 0.6, trade: true, part: line.part });
    // 허초를 꿰뚫었으면 속아 주는 척 파고든다
    if (plan.seenFake) out.push({ guard: "되받아치기", mode: "먼저치기", trap: true, adj: 0.2, p: 0.75 });
    return out;
  }

  // ---------- 상대의 판단 ----------
  const temp = (f) => 0.06 + 0.5 * (1 - clamp(f.exp, 0, 1));
  function soft(B, sc, T) {
    const mx = Math.max(...sc.map((x) => x[1])),
      w = sc.map(([k, v]) => [k, Math.exp((v - mx) / Math.max(0.02, T))]);
    let r = B.R() * w.reduce((s, x) => s + x[1], 0);
    for (const [k, v] of w) {
      r -= v;
      if (r <= 0) return k;
    }
    return w[w.length - 1][0];
  }
  // ---- 판단의 바탕: 기대 피해(난수 없이). who가 본 눈(view)으로 상대의 몸을 어림한다 ----
  const seeAs = (x, view) =>
    view
      ? Object.assign({}, x, {
          ax: estAx(view, x),
          sty: view.styK ? x.sty : view.estSty,
          resist: know(view) >= 0.8 ? x.resist : {},
          conditions: Object.fromEntries(
            Object.entries(x.conditions || {}).filter(([, v]) => v.known),
          ),
          hurt: Object.fromEntries(
            Object.entries(x.hurt || {}).filter(([p]) =>
              view.seen.has("hurt:" + p),
            ),
          ),
        })
      : x;
  const viewOf = (B, who, of) => {
    if (who.mob || of.mob) return null;
    if (who.id === "me") return of.info;
    if (of.id === "me") return who.readMe;
    who.views = who.views || {};
    return who.views[of.id] || (who.views[of.id] = mkInfo(B, who, of));
  }; // who가 of를 아는 정도
  const typForm = (f) => ({
    n: "",
    pow:
      f.forms.reduce((s, m) => s + (m.pow || 0.5), 0) /
      Math.max(1, f.forms.length),
    q: f.forms.reduce((s, m) => s + (m.q != null ? m.q : f.q || 0), 0) / Math.max(1, f.forms.length),
  });
  // 막는 쪽 d가 받는 법 g를 골랐을 때 얻는 것(+)과 잃는 것(−)의 기댓값. D: 이 공격의 피해, C: 내가 되돌려 줄 수 있는 피해, rateA: 상대가 시간당 넣는 피해
  function guardValue(B, a, d, mk, g, view, D, C, rateA) {
    const p = g ? guardChance(B, a, d, mk, g, view) : a.mob ? 0.08 : 0.08;
    switch (g) {
      case "막기":
        return (
          -(
            p * D * (mk === "강" ? 0.45 : mk === "쾌" ? 0.18 : 0.3) +
            (1 - p) * D * 0.85
          ) -
          p * (mk === "강" ? 0.12 : 0.04) * 0.15
        );
      case "흘리기":
        return (
          -((1 - p) * D * 1.15 + p * D * 0.12) +
          p * (C * 0.25 + (LAG.parry + 0.05 * (d.myos.유 || 0)) * baseWait(B, a) * rateA)
        );
      case "피하기":
        return -((1 - p) * D);
      case "되받아치기":
        return -((1 - p) * D * 1.3) + p * C * 0.9;
      default:
        return -(1 - p) * D;
    }
  }
  const rateOf = (B, f, tg) =>
    dmgOf(B, f, tg, typForm(f), "평", true) / baseWait(B, f);
  // 받는 법: 자기 눈으로 본 공격(거짓 기척이면 속는다)에 대해 기댓값을 셈하고, 경험이 적을수록 아무렇게나 고른다.
  // 고수는 내가 같은 묘리를 되풀이하면 그것을 읽고 정확히 받는다
  function decideGuard(B, d, a, mk, shownMk, line) {
    if (d.mob) return null;
    const view = viewOf(B, d, a),
      see = shownMk || mk,
      A = seeAs(a, view);
    const habitual =
      a.recent.length >= 3 &&
      a.recent.slice(-3).every((x) => x === mk) &&
      d.exp > 0.45;
    const look = habitual ? mk : see;
    const gs = GUARDS.filter((g) => g !== "되받아치기" || canCounter(B, d, a));
    // 호신강기: 내력이 넉넉하고 상대가 강기를 쓰지 않을 때 두른다. 몰렸을 때는 아끼지 않는다
    if (EN.canShell(d) && !((a.currentSpecial || {}).tier >= 2) && B.R() < (d.hp < 0.45 ? 0.55 : 0.25) * (d.qi > 0.5 ? 1 : 0.6)) return { guard: "막기", mode: "두르기" };
    const D = dmgOf(B, A, d, typForm(a), look, true),
      C = dmgOf(B, d, A, { pow: 0.5 }, "평", true),
      rA = rateOf(B, A, d);
    if (line && canTrade(B, line) && a.hp < 0.45 && d.hp > D * 1.4 && B.R() < 0.05 + 0.12 * d.exp + (hasTr(d, "천살성") ? 0.25 : 0))
      return { guard: "내주기", mode: "내주기" };
    const sc = gs.map((g) => [g, guardValue(B, A, d, look, g, view, D, C, rA) - EN.guardLoss(a.currentSpecial, d, g) * D]);
    const mx = Math.max(...sc.map((x) => Math.abs(x[1]))) || 1;
    const picked = soft(
      B,
      sc.map(([g, v]) => [g, v / mx]),
      temp(d),
    );
    const learned = learnedGuards(B, d, a, look).find(
      (x) => x.guard === picked,
    );
    const got = learned && d.exp > 0.25 ? learned : null,
      mode = chooseMode(B, d, picked, line);
    if (!mode) return got || picked;
    return { guard: picked, strategy: got ? got.strategy : null, mode };
  }
  // 공격: 묘리마다 시간당 기댓값. 상대가 가장 좋은 받는 법을 고른다고 보고(제로섬), 굳히기·잔상·흘릴 자리의 몫을 더해 내 대기로 나눈다
  function attackRates(B, f, tg, view) {
    const T = seeAs(tg, view),
      ks = Object.keys(f.myos).filter((k) => MYO[k]);
    const rT = rateOf(B, T, f),
      fm = typForm(f);
    const gs = GUARDS.filter((g) => g !== "되받아치기" || canCounter(B, tg, f));
    const sc = ks.map((k) => {
      const D = dmgOf(B, f, T, fm, k, true),
        C = dmgOf(B, T, f, { pow: 0.5 }, "평", true);
      const outs = gs.map((g) =>
        guardValue(B, f, T, k, g, null, D, C, rateOf(B, f, T)),
      );
      let v = -Math.max(...outs); // 상대가 가장 잘 받았을 때 내게 남는 것
      const land = Math.max(0, v) / Math.max(1e-6, D); // 들어갈 몫(대략)
      v += land * stagger(f, T, k) * rT; // 굳힌 시간만큼 상대가 못 친다
      if (k === "환" && !hasTr(tg, "맹인"))
        v +=
          land *
          clamp(0.25 + 0.05 * (f.myos.환 || 0) - 0.1 * lg(tg.eye), 0.05, 0.5) *
          rT *
          baseWait(B, tg) *
          0.8;
      if (k === "유") v += 0.1 * rT * baseWait(B, tg); // 다음 흘리기가 쉬워진다
      if ((k === "강" || k === "중") && f.qi < 0.1) v *= 0.85;
      const cost = 0.07 * MYO[k].sta * (f.sta < 0.3 ? 0.6 : 0.15); // 숨이 모자랄수록 비싸다
      let rate = (v - cost) / Math.max(2, baseWait(B, f) + myoWait(B, f, k));
      if (B.guide && f.side === "foe" && !owned(tg, k))
        rate += Math.abs(rate) * 0.6 + 0.002; // 지도비무: 제자에게 없는 묘리를 보여 준다
      // 같은 수를 되풀이하면 읽힌다: 아는 사람은 바꾼다
      if (f.recent.length >= 2 && f.recent.slice(-2).every((x) => x === k))
        rate -= Math.abs(rate) * 0.3 * f.exp;
      return [k, rate];
    });
    return sc;
  }
  function decideAttack(B, f, tg) {
    if (f.mob) return { myo: "평", form: { n: "난도", sty: f.sty, pow: 0.42 } };
    const view = viewOf(B, f, tg),
      sc = attackRates(B, f, tg, view);
    // 숨 고르기: 숨이 돌아오는 몫과 차례가 빨리 도는 몫. 마공은 좀처럼 물러서지 않고, 정종은 숨이 차기 전에 고른다
    const rest = { 마공: 0.24, 정종: 0.4 }[f.road || f.way] || 0.35;
    const st =
      (f.sta < rest ? (rest - f.sta) * 0.25 : -0.01) /
      Math.max(2, baseWait(B, f) - 2);
    sc.push(["_stance", st]);
    const mx = Math.max(...sc.map((x) => Math.abs(x[1]))) || 1;
    const k = soft(
      B,
      sc.map(([a, v]) => [a, v / mx]),
      temp(f),
    );
    if (k === "_stance") return { stance: true };
    const want = {
      강: ["살", "공"],
      중: ["살", "공"],
      변: ["변", "공"],
      환: ["변", "공"],
      유: ["공", "수"],
      쾌: ["공"],
      평: ["공", "살"],
    }[k] || ["공"];
    const l = f.forms.filter((m) => want.includes(m.t)),
      list = (l.length ? l : f.forms)
        .slice()
        .sort((x, y) => (y.pow || 0.5) - (x.pow || 0.5));
    const known = !view || know(view) >= 0.6;
    const ranked = list
      .map((form) => [
        form,
        dmgOf(B, f, seeAs(tg, view), form, k, true) +
          CON.utility(
            f,
            known ? tg : { conditions: {}, resist: {} },
            form,
            known,
          ),
      ])
      .sort((a, b) => b[1] - a[1]);
    const form =
      f.sta < 0.2 || f.qi < 0.1 ? list[list.length - 1] : ranked[0][0];
    // 약한 곳을 아는 숙련자는 거기를 노린다
    const weak = view
      ? Object.keys(tg.hurt || {})
          .filter((p) => view.seen.has("hurt:" + p))
          .sort((a, b) => tg.hurt[b] - tg.hurt[a])[0]
      : weakPart(tg);
    const mv = moveFor(B, f, tg, form);
    return {
      move: mv && f.sta > 0.2 && B.R() < 0.2 + 0.55 * f.exp ? mv.move : null,
      myo: k,
      form,
      aim: weak && f.exp > (f.way === "사공" ? 0.2 : 0.4) && B.R() < (f.way === "사공" ? 0.92 : 0.6) ? weak : null,
    };
  }
  function pickTarget(B, f) {
    const opp = foesOf(B, f);
    if (!opp.length) return null;
    // 2026-12-15 사용자: 둘 대 둘에서 상대가 나만 노리고 내 편은 한 사람만 친다. 칼은 고르게 오간다:
    // 방금 노리던 사람을 이어 노리기도 하고, 나를 노리는 자를 되받아치고, 다친 사람에게 몰리기도 한다
    const prev = f.lastTo && opp.find((x) => x.id === f.lastTo);
    if (prev && B.R() < 0.5) return prev;
    const w = (x) =>
      (x.mob ? 0.6 : 1) *
      (x.id === "me" ? 1.25 : 1) *
      (x.lastTo === f.id ? 1.7 : 1) *
      (x.id === B.main && f.side !== "foe" ? 1.2 : 1) *
      (1.35 - 0.5 * clamp(x.hp == null ? 1 : x.hp, 0, 1));
    let tot = 0;
    const ws = opp.map((x) => { const v = w(x); tot += v; return v; });
    let r = B.R() * tot;
    for (let i = 0; i < opp.length; i++) if ((r -= ws[i]) <= 0) return opp[i];
    return opp[opp.length - 1];
  }
  // 남이 하려는 것: 화면이 '들어온다'와 기척을 먼저 보여 주고 내 받는 법을 물을 수 있게
  function intent(B) {
    if (B.over || B.clash) return null;
    const f = next(B);
    if (!f || f.id === "me") return null;
    if (B.pending && B.pending.who === f.id) return B.pending;
    const tg = pickTarget(B, f);
    if (!tg) return null;
    // 정종은 비무에서 숨이 끊어진 사람을 치지 않고 한 번 기다려 준다(전투 규칙 F1 비무 상대)
    if (/^정/.test(f.road || f.way || "") && B.spec.spar && !B.guide && !B.teach && !f.graced && tg.id === "me" && tg.sta < 0.2) {
      f.graced = true;
      return (B.pending = { who: f.id, to: tg.id, stance: true, grace: true, tell: "손을 내리고 기다린다" });
    }
    if (!B.guide && !f.mob) {
      const x = wayMove(f);
      if (x && x.stance && B.R() < 0.35) return (B.pending = { who: f.id, to: tg.id, stance: true, settle: true, tell: "눈을 반쯤 감고 숨을 거두어들인다" });
    }
    const d = decideAttack(B, f, tg);
    if (d.stance)
      return (B.pending = {
        who: f.id,
        to: tg.id,
        stance: true,
        tell: "한 걸음 물러나 숨을 고른다",
      });
    // 기척: 변·환을 쓰는 사람은 거짓 기척을 낸다. 버릇을 읽었으면 속지 않는다. 맹인은 보지 않고 듣는다. 지도비무의 윗사람은 말로 알려 준다
    const inf = f.info,
      mk = d.myo,
      pre = [];
    // 거리를 먼저 바꾸고 들어온다. 내가 받는 법을 고를 때는 이미 바뀐 자리다
    if (d.move === "in") stepIn(B, f, tg, d.form, pre);
    else if (d.move === "out") f.moveK = 0.85;
    // 기를 밖으로 내는 수. 겪은 싸움이 많을수록 아끼지 않고 때맞춰 쓴다. 가르치는 사람은 쓰지 않는다
    let sp = !f.mob && !B.guide && !(B.teach && f.side === "foe") && B.R() < 0.1 + 0.28 * f.exp ? EN.emitPick(f, tg, gapOf(B, f, tg)) : null;
    // 병기와 하나가 된 사람은 그 병기의 하나뿐인 수를 쓴다. 나와 같은 수다
    if (!sp && f.unity && !B.guide && !f.mob && (f.acts || 0) >= 2 && B.R() < 0.3) { const u = SPECIAL_BY["unity" + f.unity]; if (u && unityOk(f, u) && f.qi >= (u.qi || 0)) sp = Object.assign({ qi: 0 }, u, { k: 1 }); }
    if (!B.guide && !f.mob && tg.hp > 0.2) { const x = wayMove(f); if (x && !x.stance && B.R() < 0.4) sp = x; }
    let shown = mk,
      fake = false,
      seenFake = false,
      decoy = null, // 꿰뚫어 본 눈속임이 가리키던 곳
      line = f.mob ? null : lineOf(B, f, tg, d.form, d.aim),
      shownLine = line;
    if (!f.mob && tg.id === "me" && !B.guide) {
      // 거듭 들킨 눈속임은 덜 쓴다
      const liar =
        (f.myos.변 != null || f.myos.환 != null
          ? 0.25 + 0.06 * Math.max(f.myos.변 || 0, f.myos.환 || 0)
          : f.beast ? 0 /* 짐승은 속이지 않는다 */ : 0.05) * Math.pow(0.55, f.caught || 0);
      const seeThrough =
        inf && inf.habitK && f.habits.includes(mk)
          ? 1
          : clamp(0.3 * lg(tg.eye) + 0.25 * know(inf), 0, 0.9);
      if (!sp && B.R() < liar && !hasTr(tg, "맹인")) {
        const caught = clamp(seeThrough + 0.15 * (f.fooled || 0) + 0.12 * mindOf(tg, "calm"), 0, 0.95); // 한 번 속은 수법에는 덜 속는다
        const o = Object.keys(f.myos).filter((k) => k !== mk && MYO[k]);
        if (o.length && B.R() > caught) {
          shown = o[(B.R() * o.length) | 0];
          fake = true;
          shownLine = falseLine(B, tg, line);
        } else if (o.length && line && tg.exp > 0.45) {
          seenFake = true;
          decoy = falseLine(B, tg, line);
          f.caught = (f.caught || 0) + 1;
        }
      }
    }
    const habitSeen = inf && inf.habitK && f.habits.includes(mk);
    const tell = f.mob
      ? "한꺼번에 몰려든다"
      : B.guide && f.side === "foe"
        ? `"보아라." ${MYO[mk].name}의 묘리다`
        : TELL[shown] +
          (habitSeen ? ` — 버릇이 보인다, ${MYO[mk].name}다` : "");
    return (B.pending = {
      who: f.id,
      to: tg.id,
      form: d.form,
      art: d.form.n,
      myo: mk,
      move: d.move || null,
      sp,
      pre,
      shown,
      fake,
      tell,
      aim: d.aim,
      line,
      shownLine,
      seenFake,
      decoy,
      my: MYO[shown].g,
      weight: mk,
    });
  }
  function step(B, askReact) {
    if (B.over || B.clash) return [];
    const f = next(B);
    if (!f || f.id === "me") return [];
    const plan = intent(B);
    B.pending = null;
    const timed = CON.advance(B, Math.max(B.clock, f.t));
    if (!f.alive || !B.fighters.me.alive || !foesOf(B, B.fighters.me).length)
      return finish(B, timed);
    f.last = B.clock;
    f.stance = null;
    f.staggered = 0;
    if (!plan) {
      f.t = B.clock + baseWait(B, f);
      return [];
    }
    if (plan.stance) {
      f.sta = clamp(f.sta + 0.22, 0, 1);
      f.qi = clamp(f.qi + EN.refill(f) * CON.mod(f, "qi"), 0, 1);
      f.stance = "set";
      f.chain = 0;
      f.t = B.clock + Math.max(2, baseWait(B, f) - 2 + (B.R() - 0.5) * 1.6);
      if (plan.grace) { B.fighters.me.sta = clamp(B.fighters.me.sta + 0.14, 0, 1); timed.push({ k: "grace", who: f.id }); }
      else if (plan.settle) settle(f, timed);
      else timed.push({ k: "stance", who: f.id, guard: "자세" });
      apart(B, f, timed);
      return finish(B, timed);
    }
    const tg = B.fighters[plan.to],
      form = plan.form,
      mk = plan.myo;
    f.lastTo = plan.to;
    if (!tg || !tg.alive) {
      f.t = B.clock + baseWait(B, f) / 2;
      return finish(B, timed);
    }
    if (CON.restricted(f)) {
      CON.treat(f, "휴식", 0.35);
      f.t = B.clock + baseWait(B, f);
      return finish(
        B,
        timed.concat({
          k: "statusAction",
          who: f.id,
          text: "몸의 제약을 떨쳐 내며 기회를 기다린다.",
        }),
      );
    }
    const observedTarget = seeAs(tg, viewOf(B, f, tg));
    if (
      CON.controlScore(observedTarget) > 0.75 &&
      (tg.hp < 0.65 ||
        tg.sta < 0.4 ||
        CON.controlScore(observedTarget) >= 2.4 ||
        CON.level(observedTarget, "sleep") > 1.2 ||
        CON.level(observedTarget, "faint") > 1.2) &&
      f.exp > 0.5 &&
      B.R() < 0.3
    ) {
      const ev = timed.slice();
      statusAct(B, f, { action: "subdue", target: tg.id }, ev);
      f.t = B.clock + baseWait(B, f) + 2;
      return finish(B, ev);
    }
    if (f.qi < 0.15 && f.exp > 0.5 && B.R() < 0.35) {
      const ev = timed.slice();
      statusAct(B, f, { action: "breathe" }, ev);
      f.t = B.clock + baseWait(B, f) + 2;
      return finish(B, ev);
    }
    const elemental = CON.element(f.forms[0]);
    if (
      ["fire", "cold", "lightning", "water", "wood", "earth", "metal"].includes(
        elemental,
      ) &&
      f.realm >= 4 &&
      f.qi > 0.3 &&
      f.exp > 0.5 &&
      B.R() < 0.18
    ) {
      const ev = timed.slice();
      statusAct(
        B,
        f,
        { action: "element", element: elemental, target: tg.id },
        ev,
      );
      f.t = B.clock + baseWait(B, f) + 2;
      return finish(B, ev);
    }
    const needsAid = !!aidMethod(f) && f.exp > 0.45 && B.R() < 0.22;
    const tox =
      !B.spec.spar || B.spec.allowPoison
        ? Object.keys(f.toxinStock || {}).find(
            (id) => f.toxinStock[id] > 0 && CON.byPoison[id],
          )
        : null;
    if (needsAid || (tox && f.exp > 0.3 && B.R() < 0.3)) {
      const ev = timed.slice();
      statusAct(
        B,
        f,
        needsAid
          ? {
              action: "treat",
              method: aidMethod(f),
            }
          : { action: "toxin", toxin: tox, target: tg.id },
        ev,
      );
      f.t = B.clock + baseWait(B, f) + 2;
      return finish(B, ev);
    }
    if (
      CON.restricted(f, "voice") &&
      (form.weapon === "음공" || form.requiresVoice)
    ) {
      CON.treat(f, "해혈", 0.3, { skill: 50, practitionerRealm: f.realm });
      f.t = B.clock + baseWait(B, f);
      return finish(
        B,
        timed.concat({
          k: "statusAction",
          who: f.id,
          text: "소리가 나오지 않아 아혈을 풀려 했다.",
        }),
      );
    }
    CON.trigger(B, f, "exertion", timed);
    CON.trigger(B, f, "qi", timed);
    spend(f, mk, form);
    const sp = plan.sp && f.qi >= plan.sp.qi ? plan.sp : null;
    if (sp) f.qi = clamp(f.qi - sp.qi, 0, 1);
    bloom(f, timed);
    f.currentSpecial = sp;
    let rx;
    if (tg.id === "me" && askReact) {
      rx = askReact(plan);
      if (rx && typeof rx === "object" && !rx.strategy && !rx.mode) rx = rx.guard;
      if (rx && rx.guard === "내주기" && !canTrade(B, plan.shownLine)) rx = "막기";
      if (rx && rx.trap && !plan.seenFake) rx = "막기";
      if (rx === "비키기") rx = "피하기";
      if ((rx === "되받아치기" || (rx && rx.guard === "되받아치기" && !rx.trap)) && !canCounter(B, tg, f)) rx = null;
    } else rx = decideGuard(B, tg, f, mk, plan.shown, plan.shownLine);
    f.line = plan.line || null;
    if (tg.id === "me" && rx) {
      (tg.guards = tg.guards || []).push(
        typeof rx === "object" ? rx.guard : rx,
      );
      if (tg.guards.length > 4) tg.guards.shift();
    }
    const ev = timed.concat(plan.pre || [], strike(B, f.id, tg.id, form, mk, rx, plan.aim));
    drift(B, f, tg, form, mk, ev, plan.move);
    if (tg.id === "me") maybeClash(B, f, tg, form, mk, sp, ev);
    if (plan.fake)
      ev.forEach((e) => {
        if (
          e.who === f.id &&
          e.to === tg.id &&
          (e.k === "slip" || e.k === "hit" || e.k === "break")
        ) {
          e.fake = plan.shown;
          e.fakeAt = plan.shownLine && plan.shownLine.at;
          if (tg.id === "me") f.fooled = (f.fooled || 0) + 1;
        } else if (e.who === f.id && e.to === tg.id && /^(block|parry|evade)$/.test(e.k)) e.fakeAt = plan.shownLine && plan.shownLine.at; // 속았어도 받아 냈다
      });
    // 지속 피해는 행동 횟수와 독립적이다.
    if (!B.clash) f.t =
      B.clock +
      Math.max(1.6, baseWait(B, f) + myoWait(B, f, mk) + (f.lag || 0) + (B.R() - 0.5) * 1.2);
    f.lag = 0;
    f.chain = mk === "쾌" ? f.chain + 1 : 0;
    if (mk === "유") f.stance = "유";
    remember(f, mk);
    seeAndLearn(B, f, tg, ev, mk);
    if (tg.id === "me") insightAfter(B, ev, plan);
    return finish(B, ev);
  }

  // ---------- 깨달음 ----------
  // 2026-12-15 사용자: 깨달음은 쉽게 오지 않는다. 기의 흐름이나 깨달음이라 부를 만한 것은 삶과 죽음의 경계에서 온다.
  // 그 아래에 「작은 이해」가 있다: 몸과 손이 조금 맞아 들어가는 정도. 더 자주 오고, 몸의 능력이 조금 오른다(글은 조용히 한 줄).
  // 누구에게서, 어떤 판에서 배울 수 있는지는 learnGate가 정한다(아래).
  // 돈오: 죽음 바로 앞(목숨을 건 싸움, 기력 넷 중 하나 아래)에서만, 한 싸움에 한 번, 아주 드물게.
  const GRASP = {
    spd: { st: "순발", ls: ["발이 먼저 나가고 몸이 따라붙었다. 늘 늦던 반 박자가 조금 줄었다.", "생각보다 몸이 먼저 비켜섰다. 빠르기가 몸에 조금 붙는다."] },
    str: { st: "근력", ls: ["허리에서 끌어 올린 힘이 어깨를 지나 끝까지 실렸다. 그 길이 어렴풋이 보인다.", "힘을 어디서 모아 어디로 내보내는지, 한 줄기쯤 손에 잡힌다."] },
    tec: { st: "정교", ls: ["손끝이 닿을 자리가 한 뼘쯤 먼저 보였다.", "쓸데없이 힘이 들어가던 손목이 조금 풀렸다. 병기가 덜 무겁다."] },
    tough: { st: "강골", ls: ["맞으면서 버티는 법이 하나 몸에 새겨졌다.", "아픔이 지나가는 길을 알았다. 다음엔 덜 흔들릴 것이다."] },
    read: { st: "수읽기", ls: ["상대의 어깨가 손보다 먼저 움직인다는 것을 알아챘다. 싸움이 조금 읽힌다.", "수와 수 사이에 숨 고르는 틈이 있다. 그게 조금 보이기 시작했다."] },
  };
  const AX_OF = { 쾌: "spd", 강: "str", 중: "str", 유: "tec", 변: "tec", 환: "tec", read: "read" };
  // 2026-12-15 사용자: 체계적으로. 「낮은 스승에게 깨닫기」「압도적인 상대와 한 합 버티고 깨닫기」 같은 말 안 되는 일이 없게.
  // 배움은 두 가지로 정한다.
  // 1) 보이는 격차: 상대 경지에서 내 경지를 뺀 값(d). 아래 경지에게서는 거의 배울 것이 없고, 같은 경지는 조금,
  //    한 경지 위가 가장 잘 보이며, 두 경지 위는 어렴풋하고, 세 경지 이상은 무엇을 당했는지조차 보이지 않는다.
  //    지도비무는 스승이 내 눈높이에 맞춰 보여 주므로 격차가 커도 한 경지 위처럼 본다. 스승이 나보다 위가 아니면 지도가 아니다.
  // 2) 걸린 것: 지도 · 생사의 경계(목숨 건 싸움, 기력 3분의 1 아래) · 목숨 건 싸움 · 비무.
  //    깨달음(묘리)은 지도와 목숨 건 싸움에서만, 그중에서도 경계에서 가장 잘 온다. 비무는 작은 이해까지만.
  const SEE = { 0: [0.35, 0.8], 1: [1, 1.3], 2: [0.5, 0.5] }; // d별 [깨달음 배율, 작은 이해 배율]. 아래 경지(d≤-1)는 edgeOf(그 사람이 나보다 나은 것)로만 배운다. d≥3은 아무것도 보이지 않는다
  function learnGate(B, atk) {
    const me = B.fighters.me;
    if (!atk || atk.mob || atk.side !== "foe") return null;
    const d0 = (atk.realm | 0) - (me.realm | 0);
    const guide = B.guide && d0 >= 1;
    const see = SEE[String(guide ? 1 : d0)];
    if (!see) return null;
    const lethal = !!B.spec.lethal && !B.spec.spar, edge = lethal && me.hp < 0.34;
    const big = guide ? 0.6 : edge ? 1.6 : lethal ? 0.5 : 0;
    const small = guide ? 1.2 : edge ? 1.3 : lethal ? 1 : 0.6;
    return { big: big * see[0], small: small * see[1], lethal };
  }
  // 배울 점은 누구에게나 있다(2026-12-15 사용자): 경지가 낮아도 나보다 나은 몸·더 많은 싸움·눈여겨볼 특성이 있으면 그것을 조금 얻는다.
  // 타고난 것(무골·공령지체·체구 등)은 배울 수 없고, 단련으로 얻는 것만 실마리가 된다. 실마리가 쌓이면 게임 쪽(applyResult)에서 몸에 자리 잡는다
  const TR_CLUE = {
    철골: ["tough", (n) => `${n}의 단단한 뼈가 어떻게 단련된 것인지, 실마리 하나를 얻었다.`],
    연골: ["tec", (n) => `${n}의 관절이 휘는 결을 보았다. 굳은 몸을 푸는 실마리가 된다.`],
    양손잡이: ["tec", (n) => `${J(n, "은는")} 양손을 고르게 쓴다. 놀려 두던 반대 손을 돌아보게 된다.`],
    "매의 눈": ["read", (n) => `${n}의 눈이 내 손보다 먼저 와 있었다. 보는 법의 실마리를 얻었다.`],
    실전형: ["read", (n) => `${J(n, "은는")} 싸움판에서 큰 사람이다. 머리보다 몸이 먼저 아는 순간을 보았다.`],
    "외가의 재능": ["tough", (n) => `단련으로 다져진 ${n}의 몸을 보았다. 어떻게 다졌는지 실마리가 보인다.`],
  };
  const AX_EDGE = {
    spd: (n) => `${n}의 발이 나보다 빠르다. 그 빠르기가 어디서 나오는지 조금 보였다.`,
    str: (n) => `${n}의 힘이 허리에서 나온다는 것을 눈여겨봤다.`,
    tough: (n) => `${J(n, "은는")} 맞고도 흔들리지 않았다. 버티는 몸가짐을 하나 훔쳤다.`,
    tec: (n) => `${n}의 손놀림이 나보다 깔끔하다. 군더더기 없는 손목을 흉내 내 본다.`,
  };
  // 짐승에게서 배우는 것은 손이 아니라 몸이다
  const AX_WILD = {
    spd: (n) => `${J(n, "은는")} 뛰기 전에 뒷몸부터 모은다. 발을 떼기 전에 할 일이 있다는 것을 알았다.`,
    str: (n) => `${n}의 힘은 땅을 딛는 데서 올라온다. 내 발밑을 다시 보게 된다.`,
    tough: (n) => `${J(n, "은는")} 맞고도 숨이 흐트러지지 않았다. 버티는 법을 하나 보았다.`,
    tec: (n) => `${J(n, "은는")} 헛되이 움직이는 데가 없다. 꼭 닿을 만큼만 몸을 쓴다.`,
    read: (n) => `${J(n, "은는")} 사냥을 오래 한 짐승이다. 덤비기 전에 내 발부터 본다.`,
  };
  function edgeOf(B, me, f) {
    const out = [];
    for (const t of f.traits || []) if (TR_CLUE[t] && !(me.traits || []).includes(t)) out.push({ ax: TR_CLUE[t][0], clue: t, line: TR_CLUE[t][1](f.n) });
    for (const a of ["spd", "str", "tough", "tec"]) if (f.ax && me.ax && f.ax[a] > me.ax[a] * 1.1) out.push({ ax: a, line: (f.beast ? AX_WILD : AX_EDGE)[a](f.n) });
    if ((f.exp || 0) > (me.exp || 0) + 0.12) out.push({ ax: "read", line: f.beast ? AX_WILD.read(f.n) : `${J(f.n, "은는")} 나보다 싸움을 많이 해 본 사람이다. 수를 내기 전에 자리부터 보는 버릇이 눈에 들어왔다.` });
    return out.length ? out[Math.floor(B.R() * out.length)] : null;
  }
  // 내가 가르치는 판: 내 수를 받으며 제자가 깨친다. 제자에게 없거나 얕은 묘리를 보여 줄수록, 경지 차이가 알맞을수록 잘 깨친다
  function pupilAfter(B, ev) {
    const me = B.fighters.me;
    for (const e of ev) {
      if (e.who !== "me" || !e.to || !e.myo || e.myo === "평") continue;
      const f = B.fighters[e.to];
      if (!f || f.side !== "foe" || f.mob) continue;
      const lack = f.myos[e.myo] == null || (f.myos[e.myo] || 0) < (me.myos[e.myo] || 0);
      if (!lack || (B.pupilGain || []).length >= 2 || (B.pupilGain || []).some((g) => g.myo === e.myo)) continue;
      const fit = (me.realm | 0) - (f.realm | 0) >= 1 ? 1 : 0;
      const wit = 0.6 + (f.wit != null ? f.wit : 0.5);
      if (fit && B.R() < 0.05 * wit) {
        f.myos[e.myo] = f.myos[e.myo] == null ? 0 : Math.min(5, f.myos[e.myo] + 1);
        (B.pupilGain || (B.pupilGain = [])).push({ id: f.id, myo: e.myo });
        B.foeGain.push({ id: f.id, myo: e.myo });
        ev.push({ k: "foeInsight", who: f.id, myo: e.myo });
      }
    }
  }
  function insightAfter(B, ev, plan) {
    const me = B.fighters.me;
    if (!me.alive || B.spec.sim) return;
    const wit = 0.6 + (me.wit != null ? me.wit : 0.5);
    if (B.teach) pupilAfter(B, ev);
    for (const e of ev.slice()) {
      let hard = 0,
        k = null;
      const atk = B.fighters[e.who];
      // 그 사람이 나보다 나은 것(몸·경험·단련된 특성)을 맞붙으며 본다. 세 경지 이상 위면 보이지 않는다
      const opp = e.to === "me" ? atk : e.who === "me" ? B.fighters[e.to] : null;
      if (opp && opp.side === "foe" && !opp.mob && (B.grasp || []).length < 2 && (opp.realm | 0) - (me.realm | 0) <= 2) {
        const pE = 0.006 * wit * (B.spec.lethal && !B.spec.spar ? 1.3 : 1) * Math.pow(0.5, (B.grasp || []).length);
        if (B.R() < pE) {
          const src = edgeOf(B, me, opp);
          if (src && !(B.grasp || []).some((x) => x.ax === src.ax)) {
            (B.grasp || (B.grasp = [])).push({ ax: src.ax, st: GRASP[src.ax].st, line: src.line, clue: src.clue || null });
            ev.push({ k: "grasp", who: "me", ax: src.ax, line: src.line });
            continue;
          }
        }
      }
      if (e.to === "me" && (e.k === "hit" || e.k === "break" || e.k === "slip") && e.dmg >= 0.1 && atk) {
        if (me.myos[e.myo] == null || (me.myos[e.myo] || 0) < (atk.myos[e.myo] || 0)) { hard = 1; k = e.myo; }
        else { hard = 0.4; k = "tough"; }
      } else if (e.to === "me" && ["block", "parry", "evade"].includes(e.k) && e.note !== "저절로" && atk && !atk.mob && (atk.realm | 0) >= (me.realm | 0)) {
        hard = 0.5;
        k = e.k === "parry" ? "유" : e.k === "block" ? "강" : "쾌";
      } else if (e.k === "counter" && e.to === "me") {
        hard = 0.3;
        k = "read";
      }
      if (!k || k === "평") continue;
      const gate = learnGate(B, atk);
      if (!gate) continue; // 보이지 않는 격차, 또는 배울 것 없는 상대
      // 깨달음(드물다)
      const pBig = k === "tough" ? 0 : (0.018 + 0.018 * hard) * wit * gate.big * Math.pow(0.5, B.nIns) * (trSum(me, "insight") || 1);
      if (pBig > 0 && B.R() < pBig) {
        B.nIns++;
        if (k === "read") {
          me.readLv = (me.readLv || 0) + 1;
          B.insights.push({ myo: "read" });
          ev.push({ k: "insight", who: "me", myo: "read" });
        } else {
          const unlock = me.myos[k] == null;
          me.myos[k] = unlock ? 0 : Math.min(5, me.myos[k] + 1);
          B.insights.push({ myo: k, unlock });
          ev.push({ k: "insight", who: "me", myo: k, unlock });
        }
      } else if ((B.grasp || []).length < 2) {
        // 작은 이해(조금 더 자주, 한 싸움에 둘까지)
        const pS = (0.02 + 0.02 * hard) * wit * gate.small * Math.pow(0.5, (B.grasp || []).length);
        if (B.R() < pS) {
          const ax = AX_OF[k] || k, g = GRASP[ax];
          if (g && !(B.grasp || []).some((x) => x.ax === ax)) {
            const line = g.ls[Math.floor(B.R() * g.ls.length)];
            (B.grasp || (B.grasp = [])).push({ ax, st: g.st, line });
            ev.push({ k: "grasp", who: "me", ax, line });
          }
        }
      }
      if (!B.dono && B.spec.donoReady === undefined && gate.lethal && gate.big > 0 && me.hp < 0.25 && B.R() < 0.006 * wit) {
        awaken(B, ev);
      }
    }
    // 상대도 싸우다 깨닫는다(드물게)
    if (plan && plan.myo && plan.myo !== "평" && B.R() < 0.006) {
      const f = B.fighters[plan.who];
      if (f && !f.mob) {
        f.myos[plan.myo] = Math.min(5, (f.myos[plan.myo] || 0) + 1);
        B.foeGain.push({ id: f.id, myo: plan.myo });
        ev.push({ k: "foeInsight", who: f.id, myo: plan.myo });
      }
    }
  }

  // 돈오: 내력이 차오르고 숨이 돌아오며 묘리가 한 단씩 깊어진다
  function awaken(B, ev) {
    const me = B.fighters.me;
    B.dono = true;
    me.qi = 1;
    me.hp = clamp(me.hp + 0.3, 0, 1);
    for (const m in me.myos)
      if (MYO[m] && m !== "평") me.myos[m] = Math.min(5, me.myos[m] + 1);
    ev.push({ k: "dono", who: "me" });
  }

  // ---------- 끝 ----------
  function finish(B, ev) {
    // 게임이 「올 만한 싸움」으로 정해 보낸 판(spec.donoReady): 정말로 몰렸을 때 한 번 터진다
    if (B.spec.donoReady && !B.spec.donoReady.slow && !B.dono && !B.over && B.fighters.me.alive && B.fighters.me.hp < 0.3) awaken(B, ev);
    // 올 만하지만 정해지지 않은 싸움: 몰린 채로 버틴 합이 길수록, 상대의 경지가 높을수록 잘 온다(p36 9절)
    if (B.spec.donoReady && B.spec.donoReady.slow && !B.dono && !B.over && B.fighters.me.alive && B.fighters.me.hp < 0.35 && ev.some((e) => e.to === "me" || e.who === "me")) {
      const m = B.fighters.me, up = Math.max(0, ((B.fighters[B.main] || {}).realm || 0) - (m.realm || 0));
      B.held = (B.held || 0) + 1;
      if (B.R() < 0.02 * Math.min(8, B.held) * (1 + 0.6 * up) * (m.wit || 0.5) * (1 + 0.5 * mindOf(m, "will"))) awaken(B, ev);
    }
    B.log.push(...ev);
    const me = B.fighters.me,
      foes = Object.values(B.fighters).filter(
        (f) => f.side === "foe" && !f.gone,
      );
    if (!B.over) {
      const mf = foes.find((f) => !f.mob) || foes[0];
      if (B.teach && mf) {
        // 내가 가르치는 판: 제자가 지치면, 내가 밀리면, 때가 차면 끝난다
        if (mf.hp <= 0.5 || !mf.alive) {
          mf.alive = true;
          mf.hp = Math.max(mf.hp, 0.3);
          B.over = { stage: "승", taught: true };
          ev.push({ k: "taught", who: "me", to: mf.id, end: "good" });
        } else if (me.hp <= 0.3 || !me.alive) {
          me.alive = true;
          me.hp = Math.max(me.hp, 0.2);
          B.over = { stage: "무승부", taught: true };
          ev.push({ k: "taught", who: "me", to: mf.id, end: "pressed" });
        } else if (B.turn >= (B.spec.maxTurns || 9)) {
          B.over = { stage: "무승부", taught: true };
          ev.push({ k: "taught", who: "me", to: mf.id, end: "time" });
        }
      }
      if (B.guide && mf) {
        if (me.hp <= 0.14 || !me.alive) {
          me.alive = true;
          me.hp = Math.max(me.hp, 0.1);
          B.over = { stage: "패", taught: true };
          ev.push({ k: "teach", who: mf.id, end: "enough" });
        } else if (mf.hp <= 0.5) {
          mf.alive = true;
          B.over = { stage: "승", taught: true };
          ev.push({ k: "teach", who: mf.id, end: "good" });
        } else if (B.turn >= (B.spec.maxTurns || 9)) {
          B.over = { stage: "무승부", taught: true };
          ev.push({ k: "teach", who: mf.id, end: "time" });
        }
      }
      if (!B.over) {
        if (B.mutual && !foes.some((f) => f.alive)) B.over = { stage: "신승", mutual: true };
        else if (!me.alive)
          B.over = {
            stage: B.spec.spar
              ? "패"
              : foes.some((f) => !f.mob && f.hp < 0.3)
                ? "패"
                : "대패",
          };
        else if (!foes.some((f) => f.alive))
          B.over = {
            stage: me.hp > 0.7 ? "대승" : me.hp > 0.35 ? "승" : "신승",
          };
        else if (!B.clash && B.turn >= (B.spec.maxTurns || 14)) {
          // 길어진 싸움: 형세로 가른다(비무는 무승부가 날 수 있다)
          const gap = me.hp - (mf ? mf.hp : 0);
          B.over = {
            stage:
              Math.abs(gap) < 0.12 && B.spec.spar && B.spec.draw
                ? "무승부"
                : gap > 0.25
                  ? "승"
                  : gap > 0
                    ? "신승"
                    : gap > -0.25
                      ? "패"
                      : "대패",
            long: true,
          };
        }
      }
    }
    if (B.over && !B.over.done) {
      B.over.done = true;
      ev.push({ k: "end", stage: B.over.stage });
    }
    return ev;
  }
  function result(B) {
    const me = B.fighters.me,
      mf = B.fighters[B.main];
    const fresh = (f) =>
      Object.keys(f.hurt).filter(
        (p) => f.hurt[p] && !(f.oldHurt || []).includes(p),
      );
    const worst = (f) =>
      Object.keys(f.hurt).reduce(
        (m, p) => (f.hurt[p] > m.lv ? { part: p, lv: f.hurt[p] } : m),
        { part: null, lv: 0 },
      );
    return {
      coating: me.coating ? { ...me.coating } : null,
      usedToxins: { ...B.usedToxins },
      subdued: B.over?.subdued || null,
      usedItems: { ...B.usedItems },
      curedPoison: !!B.curedPoison && !me.conditions.poison,
      clock: B.clock,
      stage: B.over ? B.over.stage : null,
      hp: me.hp,
      qi: me.qi,
      hurt: fresh(me),
      turns: B.turn,
      fled: !!(B.over && B.over.fled),
      // 목숨을 건 싸움에서 지면 죽을 수 있다(2026-12-15 사용자: 「진다」 말고 「죽는다」는 결과). 굴림은 게임이 미리 정해 spec.fate로 넘긴다
      doomed: !!B.doomed,
      clash: B.clashes || 0,
      fooled: Object.values(B.fighters).reduce((m, f) => m + (f.side === "foe" ? f.fooled || 0 : 0), 0),
      poisoned: Object.keys(me.conditions || {}).some((k) => k === "poison" || k.startsWith("toxin_")),
      foeWeapon: mf && !mf.beast ? kOf(mf) : null,
      broken: !!me.broken,
      foeBroken: !!(mf && mf.broken),
      mutual: !!(B.over && B.over.mutual),
      nature: NT.shown(B, "me"), // 이번 판에서 몸이 드러낸 특성
      dead: !!(B.doomed && B.over && !me.alive && !B.over.mutual) || !!(B.spec.fate && B.over && !B.over.fled && !B.over.subdued && (B.over.stage === "패" || B.over.stage === "대패") && B.spec.fate.u < (B.spec.fate[B.over.stage] || 0)),
      insights: B.insights.slice(),
      grasp: (B.grasp || []).slice(),
      dono: B.dono,
      taught: !!(B.over && B.over.taught),
      teach: !!B.teach,
      pupilGain: (B.pupilGain || []).slice(),
      foeGain: B.foeGain.slice(),
      spar: !!B.spec.spar,
      foeHurt: mf ? fresh(mf) : [],
      foeHp: mf ? mf.hp : null,
      wound: worst(me),
      wounds: Object.assign({}, me.hurt),
      foeWound: mf ? worst(mf) : null,
      foeWounds: mf ? Object.assign({}, mf.hurt) : {},
      foeWoundChanges: mf
        ? Object.fromEntries(
            Object.entries(mf.hurt).filter(
              ([p, v]) => v > (mf.initialHurt[p] || 0),
            ),
          )
        : {},
      foeConditionChanges: mf
        ? Object.fromEntries(
            Object.entries(CON.snapshot(mf)).filter(
              ([k, v]) =>
                v.power > (mf.initialConditions[k]?.power || 0) + 0.05,
            ),
          )
        : {},
      allies: Object.values(B.fighters)
        .filter((f) => f.side === "ally" && !f.mob)
        .map((f) => ({
          id: f.id,
          hp: f.hp,
          wounds: { ...f.hurt },
          woundChanges: Object.fromEntries(
            Object.entries(f.hurt).filter(
              ([p, v]) => v > (f.initialHurt[p] || 0),
            ),
          ),
          conditions: CON.snapshot(f),
          conditionChanges: Object.fromEntries(
            Object.entries(CON.snapshot(f)).filter(
              ([k, v]) => v.power > (f.initialConditions[k]?.power || 0) + 0.05,
            ),
          ),
        })),
      foeToxinStock: mf ? { ...(mf.toxinStock || {}) } : {},
      conditions: CON.snapshot(me),
      foeConditions: mf ? CON.snapshot(mf) : {},
      conditionChanges: Object.fromEntries(
        Object.entries(CON.snapshot(me)).filter(
          ([k, v]) => v.power > (me.initialConditions[k]?.power || 0) + 0.05,
        ),
      ),
      woundChanges: Object.fromEntries(
        Object.entries(me.hurt).filter(
          ([p, lv]) => lv > (me.initialHurt[p] || 0),
        ),
      ),
      learned:
        mf && mf.info
          ? { sty: mf.info.styK, habit: mf.info.habitK, weak: mf.info.weakK, me: mf.info.pts, him: mf.readMe ? mf.readMe.pts : 0 }
          : null,
      formUse: Object.assign({}, B.formUse),
      decided: B.decided || null,
    };
  }
  // 합류·난입: 판 중간에 사람이 들어온다
  function join(B, f, side) {
    const x = mkFighter(Object.assign({ side }, f));
    B.fighters[x.id] = x;
    x.t = B.clock + baseWait(B, x) * 0.4;
    const me = B.fighters.me;
    if (side === "foe") {
      x.info = mkInfo(B, me, x);
      x.readMe = mkInfo(B, x, me);
    }
    return [{ k: side === "foe" ? "cut" : "join", who: x.id }];
  }

  // ---------- 말 ----------
  const J = (w, p) => {
    if (w === "나" && p === "이가") return "내가";
    if (w === "나" && p === "은는") return "나는";
    const s = String(w).replace(/[^가-힣0-9]+$/, ""),
      c = s.charCodeAt(s.length - 1) - 0xac00;
    const has = c >= 0 && c < 11172 && c % 28 !== 0;
    const t = {
      이가: ["이", "가"],
      을를: ["을", "를"],
      은는: ["은", "는"],
      과와: ["과", "와"],
    }[p];
    return w + (t ? t[has ? 0 : 1] : "");
  };
  const MYO_SAY = {
    평: "",
    쾌: "빠르게",
    강: "힘을 실어",
    중: "온몸의 무게를 실어",
    유: "부드럽게",
    변: "허초를 섞어",
    환: "잔상을 남기며",
  };
  // 거리가 바뀐 것을 말로. 스스로 고른 걸음과 판을 바꾼 걸음만 적는다
  function gapSay(B, e) {
    if (e.told) return ""; // 받는 수를 고르기 전에 이미 말했다
    const me = e.who === "me", o = B.fighters[me ? e.to : e.who], n = (o && o.n) || "상대", I = J(n, "이가");
    switch (e.why) {
      case "in": return me ? (e.gap === 0 ? `${n}의 품으로 파고들었다.` : `간격을 지우고 ${n} 앞에 섰다.`) : e.gap === 0 ? `${I} 내 품으로 파고들었다.` : `${I} 간격을 지우고 다가섰다.`;
      case "stuck": return me ? `다가서려 했지만 ${I} 틈을 주지 않았다.` : `${I} 다가서려다 내 앞에서 막혔다.`;
      case "out": return me ? "치고 곧바로 물러섰다. 사이가 벌어졌다." : `${I} 치고 곧바로 물러섰다. 사이가 벌어졌다.`;
      case "enter": return me ? `흘린 걸음 그대로 ${n} 앞으로 들어섰다.` : `${I} 흘린 걸음 그대로 내 앞으로 들어섰다.`;
      case "grab": return me ? `${n}의 몸을 붙들었다. 숨이 닿을 만큼 가깝다.` : `${I} 나를 붙들었다. 숨이 닿을 만큼 가깝다.`;
      case "push": return me ? `${I} 밀려나며 사이가 벌어졌다.` : "뒤로 밀려났다. 사이가 벌어졌다.";
    }
    return ""; // 물러막기와 빠지기, 저절로 다가선 걸음은 그 수의 글에 이미 있다
  }
  const WPN_WORD = { 검: "검", 도: "도", 창: "창", 봉: "봉", 부: "도끼", 편: "채찍" };
  // 기를 밖으로 낸 수의 글. 누가 냈는지, 무엇이 보였는지, 어떻게 되었는지를 차례로 적는다
  const EMIT_LOOK = {
    qiblade: (w, b) => (b ? `${J(qiWord(w, 1), "이가")} 허공을 밀며 뻗었다` : `${WPN_WORD[w]} 끝에서 푸르스름한 ${J(qiWord(w, 1), "이가")} 뻗어 나왔다`),
    silk: () => "머리카락처럼 가는 기운이 풀려 나왔다",
    gang: (w) => `${J(qiWord(w, 2), "이가")} 눈이 시리게 맺혔다`,
    shot: (w) => `뭉친 ${J(qiWord(w, 2), "이가")} 떨어져 나와 날았다`,
    ring: () => "강기의 고리가 겹겹이 퍼졌다",
    fly: (w, b) => (b ? "손은 닿지 않았는데 공기가 먼저 우그러졌다" : `손을 떠난 ${J(WPN_WORD[w], "이가")} 저 혼자 허공에서 방향을 틀었다`),
    mind: (w, b) => `아무것도 움직이지 않았는데 ${b ? "치는" : "베는"} 기운만 지나갔다`,
  };
  function emitSay(B, e) {
    const a = B.fighters[e.who], w = wKey(a.forms.find((f) => f.n === e.art) || a.forms[0]), b = !WPN_WORD[w], mine = e.who === "me", o = B.fighters[mine ? e.to : e.who], n = (o && o.n) || "상대", N = J(n, "이가");
    const look = `${mine ? "" : `${n}의 `}「${e.art}」. ${EMIT_LOOK[e.emit](w, b)}. `, deep = e.dmg >= 0.22 ? 2 : e.dmg >= 0.1 ? 1 : 0;
    const end = {
      hit: mine ? [o && o.beast ? `${n}의 털과 가죽이 길게 갈라졌다.` : `${n}의 옷자락이 갈라졌다.`, `${N} 다 피하지 못했다.`, `${n}의 몸이 크게 흔들렸다.`][deep] : ["살갗이 따끔했다.", "다 피하지 못했다.", "몸속까지 울렸다."][deep],
      break: mine ? o && o.beast ? `버티던 ${n}의 몸이 그대로 밀려났다.` : `막아 선 ${n}의 손이 그대로 밀려났다.` : "막았는데도 막히지 않았다.",
      slip: mine ? `${N} 받을 때를 놓쳤다.` : "받을 때를 놓쳤다.",
      block: e.thin ? (mine ? `${N} 온몸으로 버텨 냈다. 발밑이 길게 끌렸다.` : "온몸으로 버텨 냈다. 발밑이 길게 끌렸다.") : mine ? o && o.beast ? `${N} 온몸으로 버텨 냈다. 발밑이 길게 끌렸다.` : `${n}도 기운을 둘러 맞받았다. 두 기운이 부딪쳐 바람이 일었다.` : "나도 기운을 둘러 맞받았다. 두 기운이 부딪쳐 바람이 일었다.",
      parry: mine ? o && o.beast ? `${N} 몸을 틀자 기운이 옆으로 비껴갔다.` : `${N} 결을 따라 옆으로 돌려보냈다.` : "결을 따라 옆으로 돌려보냈다.",
      evade: mine ? `${N} 몸을 던져 비켰다. 뒤쪽 땅이 패었다.` : "몸을 던져 비켰다. 등 뒤에서 땅이 패었다.",
    }[e.k];
    return look + end + (e.recoil ? (mine ? " 떨어지는 병기를 따라 충격이 가슴으로 돌아왔다." : ` ${N} 가슴을 움켜쥐었다. 병기에 이어 둔 기운이 끊긴 것이다.`) : "") + (e.veil && e.dmg > 0 ? (mine ? ` ${n}의 몸을 감싼 기운이 힘을 덜어 냈다.` : " 몸을 두른 기운이 힘을 덜어 주었다.") : "");
  }
  // 몸에 남은 것을 한 문장으로 [나, 상대(이름의 뒤에 붙는다)]
  const FELL = {
    burn: ["살갗이 벌겋게 데었다.", "살갗이 벌겋게 익었다."], wet: ["옷이 흠뻑 젖어 몸에 감겼다.", "옷이 흠뻑 젖어 몸에 감겼다."], bind: ["무언가에 감긴 듯 몸이 당겨진다.", "몸이 무언가에 감긴 듯 굼떠졌다."],
    freeze: ["맞은 자리가 얼어 움직이지 않는다.", "맞은 자리가 하얗게 얼었다."], shock: ["근육이 제멋대로 튄다.", "팔이 제멋대로 튀었다."], acupoint: ["혈이 짚였다. 기혈이 거기서 막혔다.", "혈이 짚였다. 기혈이 막혔다."],
    exhaustion: ["팔다리에서 힘이 빠져나간다.", "팔다리에서 힘이 빠졌다."], breathless: ["숨을 들이켜도 모자라다.", "숨이 눈에 띄게 가빠졌다."], fear: ["손끝이 떨린다.", "손끝이 떨린다."], confusion: ["눈앞이 흐릿하게 엇갈린다.", "눈의 초점이 흐려졌다."],
    demonic: ["낯선 기운이 숨을 따라 스며들었다.", "몸에 검은 기운이 스며들었다."], qiSeal: ["모은 내력이 밖으로 나오지 않는다.", "내력이 막혀 밖으로 나오지 않는다."], blind: ["눈앞이 가려졌다.", "눈이 가려졌다."],
  };
  // 공력대결이 끝난 뒤 내 몸에 남은 것
  const LEAVE = { fire: "팔 안쪽이 불에 덴 듯 화끈거린다.", cold: "손끝이 시리다. 넘어온 한기가 빠져나가지 않는다.", lightning: "팔이 저려 손가락이 제대로 굽혀지지 않는다.", water: "맞댄 팔이 물에 젖은 솜처럼 무겁다.", toxin: "손바닥이 거뭇하게 물들었다. 독이 넘어왔다.", demonic: "가슴 한쪽에 검은 기운이 남아 꿈틀거린다." };
  // 두른 기운에 실린 것이 때린 쪽으로 옮아간다 [내가 둘렀을 때, 상대가 둘렀을 때]
  const SHELL_EL = { fire: ["때린 쪽이 데어 물러났다.", "닿은 병기가 달아올라 손바닥을 데었다."], cold: ["때린 손에 서리가 앉았다.", "닿은 병기를 타고 한기가 올라왔다."], lightning: ["때린 팔이 튕겨 나가며 떨렸다.", "닿은 병기를 타고 벼락이 올라왔다."], water: ["때린 힘이 물에 빠진 듯 붙들렸다.", "때린 힘이 물에 빠진 듯 붙들렸다."], toxin: ["닿은 병기가 거멓게 변했다.", "닿은 병기가 거멓게 변했다. 손끝이 저리다."], demonic: ["검은 기운이 닿은 병기를 물고 올라갔다.", "검은 기운이 닿은 병기를 물고 올라왔다."] };
  // 몸을 두른 기운으로 받아 낸 글
  function shellSay(B, e) {
    const mine = e.to === "me", n = (B.fighters[mine ? e.who : e.to] || {}).n || "상대", d = B.fighters[e.to], hue = { 마공: "검붉은", 정종: "맑은", 사공: "흐릿한" }[d && d.way] || "엷은", art = "「" + e.art + "」";
    if (!e.crack) return mine ? `${hue} 기운이 몸을 둥글게 감쌌다. ${n}의 ${J(art, "이가")} 살에 닿기 전에 멈췄다.${SHELL_EL[e.shellEl] ? " " + SHELL_EL[e.shellEl][0] : ""}` : `${hue} 기운이 ${n}의 몸을 둥글게 감쌌다. ${J(art, "이가")} 살에 닿기 전에 멈췄다.${SHELL_EL[e.shellEl] ? " " + SHELL_EL[e.shellEl][1] : ""}`;
    const tail = e.burst ? (mine ? ` 깨진 기운이 터지며 ${n}까지 휩쓸었다.` : " 깨진 기운이 터지며 나까지 휩쓸었다.") : d && d.way === "정종" ? (mine ? " 흩어지기 전에 기운을 안으로 거두었다." : " 상대는 흩어지는 기운을 재빨리 거두었다.") : d && d.way === "사공" ? (mine ? ` 깨진 조각을 타고 ${n}의 발이 미끄러졌다.` : " 깨진 조각에 내 발이 미끄러졌다.") : mine ? " 잠깐 몸이 텅 빈 것 같았다." : ` ${n}의 몸이 잠깐 비었다.`;
    return (mine ? `몸을 감싼 기운에 금이 갔다. ${n}의 ${J(art, "이가")} 그 틈으로 들어왔다.` : `${n}의 몸을 감싼 기운에 금이 갔다. ${J(art, "이가")} 그 틈으로 들어갔다.`) + tail;
  }
  const UNITY_LOOK = {
    검: ["칼을 휘두른다는 생각이 없었다. 칼이 갔고 몸이 따라갔다.", "언제 움직였는지 보지 못했다. 칼과 사람이 한꺼번에 와 있었다."],
    도: ["칼의 무게에 온몸을 얹었다. 멈출 생각은 하지 않았다.", "사람은 보이지 않고 떨어지는 칼만 보였다."],
    창: ["창을 놓았다. 손바닥 안에서 자루가 끝까지 미끄러진 뒤에 다시 쥐었다.", "창이 손을 떠난 줄 알았다. 자루 끝에 다시 손이 있었다."],
    권: ["주먹을 쥐지 않았다. 칠 뜻도 없이 손이 가 닿았다.", "편 손이 그냥 다가왔다. 치는 줄 몰랐다."],
  };
  function unitySay(B, e) {
    const mine = e.who === "me", n = (B.fighters[mine ? e.to : e.who] || {}).n || "상대", N = J(n, "이가");
    const end = { hit: mine ? `${N} 제가 맞은 것을 한 박자 늦게 알았다.` : "맞고 나서야 아팠다.", break: mine ? `막아 선 손이 있으나 마나였다.` : "막은 손이 있으나 마나였다.", slip: mine ? `${N} 받을 때를 놓쳤다.` : "받을 때를 놓쳤다.", block: mine ? `${N} 이를 악물고 막아 냈다.` : "이를 악물고 막아 냈다.", parry: mine ? `그런데도 ${N} 가까스로 흘려 냈다.` : "그래도 손이 먼저 알아차려 가까스로 흘려 냈다.", evade: mine ? `그런데도 ${n}의 몸이 먼저 비켜 있었다.` : "생각할 틈도 없이 몸이 먼저 비켰다." }[e.k];
    return UNITY_LOOK[e.unity][mine ? 0 : 1] + " " + end;
  }
  const CLASH_WAY = { push: "밀어붙였다", hold: "버텼다", turn: "힘을 받아넘겼다" };
  function clashSay(B, e) {
    const n = (B.fighters[e.to] || {}).n || "상대", N = J(n, "이가"), T = J(n, "은는");
    if (e.step === "open") return e.palms ? `두 손바닥이 맞붙은 채 떨어지지 않았다. ${n}의 내력이 팔을 타고 밀려든다.` : `병기가 맞물린 채 떨어지지 않았다. 쇠를 타고 ${n}의 내력이 밀려든다.`;
    if (e.step === "round") {
      const did = e.way === e.his ? { push: "둘이 함께 밀어붙였다.", hold: "둘 다 버텼다.", turn: "서로 힘을 비켜 보내려 했다." }[e.way] : `나는 ${CLASH_WAY[e.way]}. ${T} ${CLASH_WAY[e.his]}.`;
      const how = e.rps > 0 ? { push: "버티던 힘이 밀려났다.", hold: "빠져나갈 틈을 주지 않았다.", turn: "쏟아 낸 힘이 허공으로 빠졌다." }[e.way] : e.rps < 0 ? { push: "쏟아 낸 힘이 엉뚱한 데로 새었다.", hold: "버티는 채로 밀려났다.", turn: "비켜 보낼 힘이 오지 않았다. 팔만 무거워졌다." }[e.way] : "두 힘이 한가운데서 맞섰다.";
      return `${did} ${how} ${e.press > 0.35 ? `${n}의 발이 땅에 끌린다.` : e.press < -0.35 ? "내 발이 뒤로 끌린다." : "아직 어느 쪽도 물러서지 않았다."}`;
    }
    if (e.how === "win") return `${n}의 팔이 꺾이듯 밀려났다. ${B.spec.spar ? `${N} 서너 걸음 물러나 숨을 골랐다.` : e.back ? `제 기운까지 거꾸로 돌아 ${N} 피를 토했다.` : `${N} 피를 삼키며 물러났다.`}`;
    if (e.how === "lose") return B.spec.spar ? "팔에서 힘이 빠졌다. 서너 걸음 밀려나 겨우 멈췄다." : e.back ? "밀어 넣던 기운이 거꾸로 돌았다. 목구멍으로 피가 올라왔다." : "밀려든 내력이 가슴을 쳤다. 목구멍으로 피가 올라왔다.";
    if (e.how === "slipBad") return "밀리던 손을 억지로 떼었다. 따라온 기운이 가슴을 스쳤다.";
    if (e.how === "slip") return `숨이 바뀌는 틈에 손을 떼고 물러섰다. ${T} 쫓아오지 않고 자세를 다시 잡았다.`;
    return "두 사람이 함께 튕겨 나갔다. 승부는 가려지지 않았다.";
  }
  function say(B, e) {
    if (!(B.fighters[B.main] || {}).beast) return say0(B, e);
    const t = BEAST.say(B, e, B.nounOf), p = t != null ? t : say0(B, e);
    return BEAST.clean(e.k === "piece" && /병기|칼자루|무공|초식|사람|주먹|소매/.test(p || "") ? "" : p); // 사람을 두고 쓴 글은 짐승 앞에서 하지 않는다
  }
  function say0(B, e) {
    if (e.k === "statusAction")
      return (
        (e.who === "me" ? "" : (B.fighters[e.who]?.n || "상대") + " — ") +
        e.text
      );
    const nm = (id) =>
      id === "me" ? "나" : (B.fighters[id] || {}).n || "상대";
    const wsay = (x) => {
      if (!x.maim) return "";
      const who = x.to === "me" ? "내" : nm(x.to) + "의";
      return x.wwas
        ? ` ${who} ${J(x.maim, "이가")} 또 맞았다 — ${WNAME[x.wlv]}.`
        : ` ${who} ${x.maim}에 ${WNAME[x.wlv]}.`;
    };
    const sm =
      e.sm > 1
        ? " 결이 맞았다."
        : e.sm < 1
          ? " 결이 맞지 않아 힘이 흩어졌다."
          : "";
    const how = MYO_SAY[e.myo] || "",
      art = "「" + e.art + "」";
    if (e.k === "clash") return clashSay(B, e);
    if (e.k === "piece") return PC.say(e);
    if (e.k === "aff") return AF.say(e);
    if (e.k === "erupt") { const n = nm(e.who), me = e.who === "me"; return e.on ? (me ? "눌러 둔 마기를 풀었다. 눈앞이 붉어지고 팔이 가벼워졌다." : `${n}의 눈자위가 검게 물들었다. 다른 사람처럼 사나워졌다.`) : me ? "마기가 가라앉자 다리에 힘이 풀렸다. 몸이 텅 비었다." : `${n}의 검은 기운이 꺼졌다. 숨을 헐떡이며 비틀거린다.`; }
    if (e.k === "settle") { const n = nm(e.who); return e.who === "me" ? "흩어진 기운을 단전으로 거두었다. 귀가 다시 트이고 숨이 돌아왔다." : `${J(n, "이가")} 눈을 반쯤 감았다. 어깨가 가라앉고 흐트러진 자세가 처음처럼 바로 섰다.`; }
    if (e.k === "feign") { const n = nm(e.who); return e.who === "me" ? `무릎이 꺾이는 척 주저앉았다. ${nm(e.to || B.main)}의 손이 느슨해지는 것이 보였다.` : `${J(n, "이가")} 무릎을 꿇었다. 끝났다고 여긴 순간 그 손이 움직였다.`; }
    if (e.k === "heir") return e.who === "me" ? "아껴 두던 초식을 꺼냈다. 상대의 눈이 커졌다." : `${J(nm(e.who), "이가")} 이제껏 감추던 수를 꺼냈다. 이런 수가 있는 줄 몰랐다.`;
    if (e.k === "grace") return `${J(nm(e.who), "이가")} 손을 내리고 기다렸다. 숨이 찬 사람을 치지 않겠다는 것이다.`;
    if (e.k === "leave") return e.to === "me" ? (e.won ? "이겼는데도 " : "") + LEAVE[e.el] : "";
    if (e.shell) return shellSay(B, e);
    if (e.unity && /^(hit|break|slip|block|parry|evade)$/.test(e.k)) return unitySay(B, e) + wsay(e);
    if (e.k === "rave") return e.who === "me" ? "눈앞이 붉게 흐려졌다. 마기가 손을 먼저 움직였다. 힘은 사나웠지만 몸을 지킬 생각을 잊었다." : `${nm(e.who)}의 눈에서 초점이 사라졌다. 마기에 휩쓸려 제 몸을 지키지 않는다.`;
    if (e.k === "snap") return e.who === "me" ? `맞받은 자리가 끊어졌다. 내 ${WPN_WORD[wKey((B.fighters.me.forms || [])[0])] || "병기"} 끝이 땅에 떨어졌다. 쇠로 막을 수 있는 기운이 아니었다.` : `${nm(e.who)}의 ${WPN_WORD[wKey((B.fighters[e.who].forms || [])[0])] || "병기"} 끝이 잘려 나갔다. 쇠로 막을 수 있는 기운이 아니었다.`;
    if (e.emit && /^(hit|break|slip|block|parry|evade)$/.test(e.k)) return emitSay(B, e) + wsay(e);
    switch (e.k) {
      case "hit":
        if (B.fighters[e.who] && B.fighters[e.who].mob)
          return `${J(nm(e.who), "이가")} ${["한꺼번에 덤벼든다", "사방에서 칼을 들이민다", "틈을 노려 몰려든다"][B.turn % 3]}. ${e.to === "me" ? (e.dmg >= 0.12 ? "몇 군데 베였다" : "옷자락만 스쳤다") : `${J(nm(e.to), "이가")} ${e.dmg >= 0.12 ? "몇 군데 베였다" : "가볍게 받아 넘겼다"}`}.`;
        if (e.kill != null)
          return `${art}. ${nm(e.to)} 가운데 ${e.kill ? ["", "하나가", "둘이", "셋이", "넷이", "다섯이"][Math.min(5, e.kill)] + " 나뒹군다" : "아무도 쓰러지지 않았다"}.`;
        return `${e.who === "me" ? "" : J(nm(e.who), "이가") + " "}${how ? how + " " : ""}${J(art, "을를")} ${e.who === "me" ? "펼쳤다" : "펼친다"}. ${e.fake ? `${MYO[e.fake].name}인 줄 알았는데 아니었다. ` : ""}${e.crit ? "급소에 꽂혔다. " : ""}${e.dmg >= 0.22 ? "깊이 들어갔다" : e.dmg >= 0.1 ? "들어갔다" : "스쳤다"}.${e.stag ? ` ${J(nm(e.to), "이가")} 무게에 눌려 굳었다.` : ""}${wsay(e)}${sm}`;
      case "block":
        return `${e.to === "me" ? "칼을 세워" : J(nm(e.to), "이가") + " 칼을 세워"} ${J(art, "을를")} 받았다.${e.myo === "강" ? " 팔이 울린다." : ""}${wsay(e)}`;
      case "break":
        return `${J(art, "이가")} 막는 칼을 밀어붙이고 들어왔다.${e.crit ? " 급소다." : ""}${e.stag ? ` ${J(nm(e.to), "이가")} 굳었다.` : ""}${wsay(e)}`;
      case "parry":
        return `${e.to === "me" ? J(art, "을를") + " 흘려 냈다" : J(nm(e.to), "이가") + " " + J(art, "을를") + " 흘려 냈다"}. ${J(nm(e.who), "이가")} 앞으로 쏠렸다.`;
      case "slip":
        return `${e.fake ? `${MYO[e.fake].name}인 줄 알았다. ` : ""}${e.to === "me" ? "" : J(nm(e.to), "이가") + " "}${e.guard === "되받아치기" ? "받아치려다 늦었다" : "받으려다 놓쳤다"}. ${J(art, "이가")} 그대로 박혔다.${wsay(e)}`;
      case "evade":
        return e.note === "저절로"
          ? `${J(art, "이가")} 빗나갔다.`
          : `${e.to === "me" ? "몸을 비켜" : J(nm(e.to), "이가") + " 몸을 비켜"} ${J(art, "을를")} 흘려보냈다.`;
      case "miss":
        if (e.fumble) return `${e.who === "me" ? "" : J(nm(e.who), "은는") + " "}${J(art, "을를")} 펼치다 손이 꼬였다.`;
        return `${J(nm(e.who), "이가")} 잔상을 쳤다. ${J(art, "이가")} 허공을 갈랐다.`;
      case "counter":
        return `${e.to === "me" ? "오는 수를 읽고 먼저 들어갔다" : J(nm(e.to), "이가") + " 내 수를 읽고 먼저 들어왔다"}. ${J(art, "이가")} 닿기 전에 끝났다.`;
      case "fall":
        return B.spec.spar
          ? `${J(nm(e.who), "이가")} ${e.who === "me" ? "칼을 거두었다. 더 버틸 수 없다" : "칼을 거두며 물러섰다"}.`
          : `${J(nm(e.who), "이가")} 쓰러졌다.`;
      case "condition":
        if (
          CON.catalog[e.condition] &&
          !["poison", "bleed", "internal", "cold", "numb"].includes(e.condition)
        )
          return e.identified !== false && FELL[e.condition] ? (e.who === "me" ? "" : nm(e.who) + "의 ") + FELL[e.condition][e.who === "me" ? 0 : 1] : `${e.who === "me" ? "내 몸에" : nm(e.who) + "에게"} ${e.identified === false ? CON.catalog[e.condition].symptom : CON.catalog[e.condition].n}.`;
        return `${e.who === "me" ? "내 몸에" : nm(e.who) + "에게"} ${e.condition === "numb" ? (e.part || "몸") + "의 저림이 남았다" : { poison: "독이 스몄다", bleed: "멎지 않는 출혈이 생겼다", internal: "내상이 남았다", cold: "한기가 스몄다" }[e.condition] || "변화가 생겼다"}.`;
      case "conditionEnd":
        return `${e.who === "me" ? "내" : nm(e.who) + "의"} ${J({ poison: "독기", bleed: "출혈", internal: "내력의 흐트러짐", numb: "저림", cold: "한기" }[e.condition] || "이상", "이가")} 가라앉았다.`;
      case "drain":
        return `${nm(e.who)}의 수가 닿으며 ${nm(e.to)}의 내력이 빠져나갔다.`;
      case "bleed":
        return e.who === "me"
          ? "상처에서 피가 멎지 않는다. 오래 끌면 버티지 못한다."
          : `${nm(e.who)}의 상처에서 피가 멎지 않는다.`;
      case "rout":
        return `${J(nm(e.who), "이가")} 흩어졌다.`;
      case "gap":
        return gapSay(B, e);
      case "stance":
        return e.who === "me"
          ? "숨을 고르고 받을 자리를 잡는다."
          : `${J(nm(e.who), "이가")} 한 걸음 물러나 숨을 고른다.`;
      case "item":
        return (
          {
            금창약: "금창약으로 상처를 싸맸다.",
            해독단: "해독단을 삼켜 독기를 누른다.",
            호심단: "호심단을 삼켜 흐트러진 내력을 가다듬는다.",
            진천뢰: "진천뢰를 던졌다. 무리가 흩어진다.",
          }[e.item] || ""
        );
      case "flee":
        return "틈을 보아 몸을 뺐다.";
      case "stuck":
        return "빠질 틈이 없다.";
      case "join":
        return `${J(nm(e.who), "이가")} 곁에 섰다.`;
      case "cut":
        return `${J(nm(e.who), "이가")} 끼어들었다.`;
      case "learn":
        return e.text;
      case "readMe":
        return `${J(nm(e.who), "이가")} 내 버릇을 읽기 시작했다. 같은 수를 되풀이하면 읽힌다.`;
      case "insight":
        return e.myo === "read"
          ? "받아치는 사이 수와 수 사이의 틈이 보이기 시작했다. 수읽기의 깨달음이다."
          : e.unlock
            ? `처음 보는 이치가 몸에 들어왔다. ${MYO[e.myo].name}의 묘리를 깨쳤다.`
            : `${MYO[e.myo].name}의 묘리가 한 뼘 깊어졌다.`;
      case "grasp":
        return e.line;
      case "dono":
        return (B.spec.donoReady && B.spec.donoReady.line ? B.spec.donoReady.line + " " : "") + "머릿속이 하얘졌다가 맑아졌다. 단전이 차오르고, 지금까지 익힌 이치가 한꺼번에 이어졌다. 돈오다.";
      case "foeInsight":
        return `${J(nm(e.who), "이가")} 무언가를 깨달은 얼굴이다. 수가 달라졌다.`;
      case "taught":
        return {
          good: `손을 거두었다. ${J(nm(e.to), "이가")} 숨을 몰아쉬며 고개를 숙였다. "오늘 본 것을 잊지 마라."`,
          pressed: `${J(nm(e.to), "이가")} 생각보다 매섭게 파고들었다. 손을 거두며 고개를 끄덕여 주었다.`,
          time: `손을 내렸다. "오늘은 여기까지다."`,
        }[e.end];
      case "teach":
        return {
          enough: `${J(nm(e.who), "이가")} 칼을 거두었다. "여기까지. 오늘 본 것을 잊지 마라."`,
          good: `${J(nm(e.who), "이가")} 물러서며 웃었다. "제법이다. 이제 됐다."`,
          time: `${J(nm(e.who), "이가")} 손을 내렸다. "오늘은 여기까지다."`,
        }[e.end];
      case "end":
        return {
          대승: "싸움이 끝났다. 크게 이겼다.",
          승: "싸움이 끝났다. 이겼다.",
          신승: "간신히 이겼다.",
          패: "졌다.",
          대패: "크게 졌다.",
          무승부: "끝내 승부를 가르지 못했다.",
        }[e.stage];
    }
    return "";
  }

  // ---------- 게임 쪽 다리 ----------
  // 무공 데이터의 묘리 태그(data/arts*.js my)를 묘리로: 중·둔은 중, 패는 강, 절은 쾌, 원은 유(engine/life.js styleOf와 같은 묶음)
  const TAG_MYO = {
    쾌: "쾌",
    절: "쾌",
    첨: "쾌",
    섬: "쾌",
    강: "강",
    패: "강",
    중: "중",
    둔: "중",
    유: "유",
    원: "유",
    변: "변",
    환: "환",
  };
  // 깨달은 묘리(P.myori: 쾌·중·변·수·독)와 묘리: 강은 중의 단을, 환은 변의 단을 같이 쓴다. 독(수읽기)은 되받아치기의 바탕
  const MYORI_OF = {
    쾌: "쾌",
    강: "중",
    중: "중",
    유: "수",
    변: "변",
    환: "변",
  };
  // 무공 효과가 여는 묘리
  const FX_MYO = {
    파갑: "강",
    위압: "강",
    반탄: "유",
    흡기: "유",
    연환: "쾌",
    선수: "쾌",
    일격: "쾌",
    환영: "환",
    회피: "환",
    둔화: "중",
    마비: "중",
    탈혼: "변",
    출혈: "쾌",
  };
  const FIGHT_TR = Object.keys(TR);
  const avg = (...v) => v.reduce((a, x) => a + (x || 0), 0) / v.length;
  // 쓸 수 있는 묘리: 공격 무공의 묘리 태그(성취가 깊으면 둘째 태그까지), 무공 효과(4성 이상), 깨달은 묘리의 단.
  // 단 = 무공 성취(6성마다 1) + 깨달은 단. 무공 없이 깨달음만 깊으면(2단 이상) 그 묘리가 열린다
  function myosOf(L, P) {
    const I = L._in || {},
      out = { 평: 0 },
      my = P.myori || {};
    const s12 = (a) => (I.s12 ? I.s12(a) : 6);
    for (const a of P.arts || []) {
      if (a.lock || !a.def) continue;
      const roles = a.def.roles || [a.def.role];
      if (!roles.includes("공격")) continue;
      const tags = (a.def.my || []).map((t) => TAG_MYO[t]).filter(Boolean);
      if (!tags.length && L.styleOf)
        tags.push({ 쾌: "쾌", 강: "강", 유: "유", 변: "변" }[L.styleOf(a.def)]);
      const sk = s12(a);
      tags.forEach((k, i) => {
        if (k && (i === 0 || sk >= 6))
          out[k] = Math.max(out[k] != null ? out[k] : 0, Math.floor(sk / 6));
      });
      for (const fx of String(a.def.fx || "").split(",")) {
        const k = FX_MYO[fx.trim()];
        if (k && sk >= 4 && out[k] == null) out[k] = 0;
      }
    }
    for (const k of MYO_KEYS) {
      if (k === "평") continue;
      const d = my[MYORI_OF[k]] || 0;
      if (!d) continue;
      if (out[k] != null) out[k] = Math.min(5, out[k] + d);
      else if (d >= 2) out[k] = d - 2;
    }
    return out;
  }
  // NPC의 몸: 처음 싸울 때 만들어 그 사람에게 남긴다(다시 만나면 같은 몸). 축은 판을 짤 때 경지·단계를 곱해 낸다
  function npcBody(L, P, n) {
    const b = rollBody(L, P, n);
    return L.BORN ? L.BORN.body(P, n, b, FIGHT_TR) : b; // 주연은 태생 값과 설정의 특성을 입는다(v2/engine/activities/leadborn.js)
  }
  function rollBody(L, P, n) {
    if (n.body && n.body.v === 1) return n.body;
    const R = P && P.R ? () => P.R() : Math.random,
      sty = L.npcStyle && P ? L.npcStyle(P, n) : n.sty || "강",
      role = n.role || "";
    const p = (PROFILE[sty] || PROFILE.강).slice();
    if (/산적|도적|흑도|왈패|장수|군|역사|백정|짐꾼/.test(role)) {
      p[0] *= 1.1;
      p[2] *= 1.08;
    }
    if (/자객|살수|암살|도둑|표사|낭인/.test(role)) {
      p[1] *= 1.1;
    }
    if (/장로|태상|원로|스승|사부|장문/.test(role) || (n.age || 30) >= 55) {
      p[3] *= 1.1;
      p[1] *= 0.95;
    }
    const base = p.map((v) => +(v * (0.88 + 0.24 * R())).toFixed(3));
    const LG = typeof LIFE !== 'undefined' && LIFE.GROW, traits = (LG && LG.traitsOf && LIFE._curP ? LG.traitsOf(LIFE._curP, n) : n.traits || []).filter((t) => FIGHT_TR.includes(t));
    const roll = (name, pr) => {
      if (!traits.includes(name) && R() < pr) traits.push(name);
    };
    roll("장대한 체구", 0.07);
    if (!traits.includes("장대한 체구")) roll("왜소한 체구", 0.05);
    roll("왼손잡이", 0.08);
    roll("철골", 0.03);
    roll("유리몸", 0.02);
    roll("매의 눈", 0.03);
    roll("연골", 0.02);
    roll(
      "실전형",
      /무사|표사|낭인|살수|두목|채주|용병|군/.test(role) ? 0.2 : 0.04,
    );
    roll("외팔", 0.012);
    roll("절름발이", 0.012);
    if (/사|마/.test(n.t || "") || /마두|살수|흉적/.test(role))
      roll("천살성", 0.05);
    const r = n.realm || 0;
    let myos = null;
    try {
      const AR = root.ARTS || (L.G && L.G.ARTS);
      const def =
        n.arts && n.arts[0] && AR ? AR.find((a) => a.n === n.arts[0]) : null;
      if (def && def.my && def.my.length) {
        myos = { 평: 0 };
        def.my
          .map((t) => TAG_MYO[t])
          .filter(Boolean)
          .forEach((k, i) => {
            myos[k] = Math.max(0, Math.floor(r / 2) - i);
          });
      }
    } catch (e) {
      myos = null;
    }
    const dm = defaultMyos({ sty, realm: r });
    myos = myos ? Object.assign(dm, myos) : dm;
    const exp = clamp(
      0.12 +
        r * 0.08 +
        clamp(((n.age || 30) - 18) / 80, 0, 0.3) +
        (/무사|표사|낭인|살수|두목|채주|장로|고수|용병/.test(role) ? 0.1 : 0),
      0,
      1,
    );
    const old =
        (n.age || 30) >= 32 && R() < 0.22
          ? ["왼팔", "오른팔", "왼다리", "오른다리", "몸통"][(R() * 5) | 0]
          : null,
      oldLv = old ? (R() < 0.75 ? 1 : 2) : 0;
    const hk = Object.keys(myos).filter((k) => HABIT[k] && k !== "평");
    const habits = [hk.length ? hk[(R() * hk.length) | 0] : "평"];
    return (n.body = {
      v: 1,
      sty,
      base,
      traits,
      myos,
      exp: +exp.toFixed(2),
      old,
      oldLv,
      habits,
      eye: +(0.8 + r * 0.08 + R() * 0.3).toFixed(2),
      readLv: Math.max(0, Math.floor(r / 3) - 1),
    });
  }
  // 게임 인물(P)·상대(n)로 판의 명세를 만든다. life.js가 부르고, 그림 주소는 화면 쪽이 채운다
  // 손에 익은 정도: 그 초식을 쓴 횟수, 그 무공의 실전 숙련, 병기술(경지의 보통과 견준다), 열린 성보다 더 익힌 깊이
  const WPN_MED = [8, 30, 42, 55, 66, 76, 84, 90, 95];
  function handFrom(L, P, a, f) {
    const g = L.W && L.W.grp ? L.W.grp(a.def.k) : null,
      wpn = g && L.W.val ? clamp((L.W.val(P, g) - WPN_MED[clamp(P.realm | 0, 0, 8)]) / 60, -0.5, 0.5) : 0,
      mx = L._in && L._in.artMax ? L._in.artMax(a.def) : 12;
    return +clamp(
      -0.95 +
        0.6 * Math.min(1, ((a.fu || {})[f.n] || 0) / 15) +
        0.9 * Math.min(1, (a.prof || 0) / 14) +
        0.4 * clamp((((a.sung || 0) - (f.at || 0)) / mx) * 2, 0, 1) +
        0.5 * wpn,
      -1,
      1,
    ).toFixed(2);
  }
  // 무공의 등급과 성이 한 수에 얹는 몫. 강호의 보통 무인(이류와 일류 무공 사이, 여덟 성 남짓)을 0으로 본다
  function artQ(L, def, sung, g, own) {
    const W = L.WORTH,
      gi = own && own.def && W ? W.grade(own) : def && L._in && L._in.gIdx ? L._in.gIdx(def.g) : g,
      t = W ? W.TIER_G[def ? W.tier(def) : own && own.npc ? W.npcTier(own.npc) : 1] : 0;
    if (!Number.isFinite(gi) || !Number.isFinite(sung)) return 0;
    return +clamp(0.13 * (gi + t - 1.4) + 0.018 * (sung - 8.5) + (W && def ? W.edge(def, sung) : 0), -0.24, 0.55).toFixed(3);
  }
  // 심법 하나, 걸음 하나, 숨은 재주 하나. 여럿 익혔어도 싸움에 드는 것은 가장 깊은 하나씩이다
  function innerOf(L, list, more) {
    const G = ["삼류", "이류", "일류", "상승", "절세", "신공"], has = (d, r) => (d.roles || [d.role]).includes(r), out = [];
    for (const [role, ok] of [["heart", (d) => d.k === "심법" || has(d, "심법")], ["step", (d) => /^(경공|신법|보법)$/.test(d.k)], ["hidden", (d) => d.k === "잡술" && !!PC.OWN[d.n]]]) {
      const best = list.filter((x) => x.d && ok(x.d)).sort((x, y) => G.indexOf(y.d.g) * 12 + y.s - G.indexOf(x.d.g) * 12 - x.s)[0], p = best && PC.inner(best.d, best.s, role);
      if (p) out.push(role === "heart" && (best.d.fx || []).includes("상극면제") ? Object.assign(p, { calm: true }) : p);
    }
    const h = more && AD.hand(more.kind, more.v); if (h) out.push(h);
    if (more) out.push(...AD.scars(more.tried, more.traits));
    return out.length ? out : undefined;
  }
  function npcHands(L, n, defs, r) {
    const atk = defs.find((d) => (d.roles || [d.role]).includes("공격")), w = L.W && L.W.npc && r > 0 ? L.W.npc(n) : null, v = w ? w.v : 0, kind = atk ? atk.k : w ? w.g : "권";
    return { inner: innerOf(L, defs.map((d) => ({ d, s: n.sung || n.skill || r + 4 })), { kind, v, tried: AD.npcTried(n), traits: n.traits }), unity: v >= 92 && r >= 5 ? AD.KIND_G[kind] : null };
  }
  function npcHand(L, n) {
    if (!L.W || !L.W.npc || !(n.realm > 0)) return undefined;
    return +clamp((L.W.npc(n).v - WPN_MED[clamp(n.realm | 0, 0, 8)]) / 40 + 0.03 * ((n.sung || 8.5) - 8.5), -0.8, 0.8).toFixed(2);
  }
  function specFromGame(L, P, n, opts, p) {
    opts = opts || {};
    const I = L._in || {};
    const st = (def) => (L.styleOf ? L.styleOf(def) : "강");
    const mastered = (a) => (I.s12 ? I.s12(a) : a.sung);
    const mainF = L.mainArt || I.mainArt,
      main = mainF ? mainF(P) : null;
    const forms = [];
    if (main && L.FM && L.FM.forms) {
      const s = st(main.def),
        un = (
          L.FM.unlocked ? L.FM.unlocked(main) : L.FM.forms(main.def)
        ).filter((f) => f.t !== "수");
      const ps = un.map((f) => f.pow || 0.5),
        lo = Math.min(...ps),
        hi = Math.max(...ps);
      un.forEach((f) =>
        forms.push({
          n: f.n,
          hand: handFrom(L, P, main, f),
          fu: (main.fu || {})[f.n] || 0,
          my: GLYPH[f.t === "변" ? "변" : s] || GLYPH[s],
          sty: f.t === "변" ? "변" : s,
          pow: +(
            0.42 +
            0.2 * (hi > lo ? ((f.pow || 0.5) - lo) / (hi - lo) : 0.5)
          ).toFixed(2),
          t: f.t,
          fx: f.fx,
          weapon: main.def.k,
          art: main.def.n, // 깨달음 연출이 무공 이름의 기운(매화·뇌·빙설 …)을 읽는다
          effects: [
            ...(main.def.fx || []),
            ...(main.def.uq?.k?.foeInner && main.sung >= (main.def.uq.at || 10)
              ? ["내상"]
              : []),
          ],
          hands: main.def.hands,
          wx: main.def.wx,
          yy: main.def.yy,
          sp: main.def.sp,
          demonic: (main.def.tg || []).includes("마공"),
          piece: PC.of(main.def, mastered(main), L.WORTH && L.WORTH.well(main)),
          element: (PC.of(main.def) || {}).el || undefined,
        }),
      );
    }
    if (!forms.length)
      [
        ["정권 지르기", 0.44],
        ["후려치기", 0.48],
        ["어깨로 들이받기", 0.52],
      ].forEach(([nn, pw]) =>
        forms.push({ n: nn, my: "剛", sty: "강", pow: pw, t: "공" }),
      );
    // 둘째 수는 익힌 갈래 가운데 독·암기를 먼저 꺼낸다. 당가 사람이 맨손 수만 고르던 것(원장 L-A474)
    const others = (P.arts || [])
      .filter(
        (a) =>
          a !== main && !a.lock && (a.def.roles || [a.def.role]).includes("공격"),
      )
      .sort(
        (x, y) =>
          (["암기", "독공"].includes(y.def.k) ? 1 : 0) -
          (["암기", "독공"].includes(x.def.k) ? 1 : 0),
      )
      .slice(0, 2);
    const mastery = (a) => artQ(L, a.def, I.s12 ? I.s12(a) : a.sung, null, a);
    forms.forEach((f) => { if (main && f.art === main.def.n) f.q = mastery(main); });
    for (const second of L.FM ? others : []) {
      const f2 = (
        L.FM.unlocked ? L.FM.unlocked(second) : L.FM.forms(second.def)
      ).filter((f) => f.t !== "수").slice(-1)[0];
      if (f2 && !forms.some((f) => f.n === f2.n))
        forms.push({
          n: f2.n,
          art: second.def.n,
          hand: handFrom(L, P, second, f2),
          fu: (second.fu || {})[f2.n] || 0,
          q: mastery(second),
          my: GLYPH[st(second.def)],
          sty: st(second.def),
          pow: 0.5,
          t: f2.t,
          fx: f2.fx,
          weapon: second.def.k,
          effects: [
            ...(second.def.fx || []),
            ...(second.def.uq?.k?.foeInner &&
            second.sung >= (second.def.uq.at || 10)
              ? ["내상"]
              : []),
          ],
          hands: second.def.hands,
          wx: second.def.wx,
          yy: second.def.yy,
          sp: second.def.sp,
          demonic: (second.def.tg || []).includes("마공"),
          piece: PC.of(second.def, mastered(second), L.WORTH && L.WORTH.well(second)),
          element: (PC.of(second.def) || {}).el || undefined,
        });
    }
    // 수비 초식은 받는 수로 쓴다. 이름이 버티는 말이면 막기, 아니면 흘리기
    const guardForms = [];
    if (L.FM && L.FM.forms)
      for (const a of (P.arts || []).filter((x) => !x.lock && x.def && (x.def.roles || [x.def.role]).some((r) => r === "공격" || r === "방어")))
        for (const f of (L.FM.unlocked ? L.FM.unlocked(a) : []).filter((x) => x.t === "수"))
          guardForms.push({ n: f.n, art: a.def.n, weapon: a.def.k, hand: handFrom(L, P, a, f), fu: (a.fu || {})[f.n] || 0, guard: /호신|철벽|철피|철골|철갑|강체|불동|금강|불괴|반탄|반진|탁탑|봉천/.test(f.n) ? "막기" : "흘리기" });
    guardForms.sort((x, y) => y.hand - x.hand).splice(4);
    // 내 몸: 실제 스탯(경지 배율이 들어간 값). 세부 능력치는 조금 얹는다(바탕은 이미 큰 스탯에 있으니 작게)
    // 스탯이 비어 있으면(시험용 인물 등) 경지의 바탕값으로 채운다
    const S0 = P.st || {},
      fb = 100 * MULT[clamp(P.realm | 0, 0, 8)],
      S = new Proxy(S0, {
        // 34단계: P.st는 바탕이다. 겨루기는 예전 눈금(경지 배율 MULT, 마음 갈래는 깨달음 배율)으로 읽어 상대와 같은 잣대를 쓴다
        // 2026-12-24 사용자: 특성 대개편이 경지와 따로 논다. 바탕 스탯을 그대로 곱하면 극 특성 하나가 한 축을 세 배 넘게 키워 한 경지 위를 이겼다(천무지체는 한 경지 위에게 열에 열).
        // 굴림 싸움(engine/life.js wuwei)처럼 바탕은 거듭제곱으로 눌러 읽는다: 보통 사람(바탕 100)은 그대로, 세 배는 한 경지 걸음(1.5~1.7배) 안쪽. 경지 배율은 그대로 곱한다
        get: (o, k) => (Number.isFinite(o[k]) && o[k] >= 0 ? 100 * Math.pow(Math.max(1, o[k]) / 100, AX_GAMMA) * (L.MIND && L.MIND.has && L.MIND.has((L.STAT_BRANCH || {})[k]) ? Math.pow(1.25, P.enl || 0) : MULT[clamp(P.realm | 0, 0, 8)]) : fb),
      }),
      bv = (k) => (L.BS && L.BS.v ? L.BS.v(P, k) : 50),
      sub = (...ks) => clamp(1 + (avg(...ks.map(bv)) - 50) / 600, 0.9, 1.15);
    const step = (P.arts || [])
      .filter(
        (a) =>
          !a.lock &&
          a.def &&
          (a.def.roles || [a.def.role]).some(
            (r) => r === "경신" || r === "보법",
          ),
      )
      .reduce((m, a) => Math.max(m, I.s12 ? I.s12(a) : 0), 0);
    const ax = {
      str: Math.max(10, avg(S.근력, S.발경)) * sub("완력", "타격력"),
      spd:
        Math.max(10, avg(S.순발, S.반응)) *
        sub("초동", "체중 이동") *
        (1 + (0.1 * step) / 12),
      tough: Math.max(10, avg(S.체력, S.강골)) * sub("골강도", "근막"),
      tec:
        Math.max(10, avg(S.정교, S.유연, S.수읽기)) *
        sub("관절 가동", "동체시력"),
    };
    // 외공의 극한은 내공 없이도 위 경지의 몸으로 싸운다(engine/events/edge.js EG.hardP). 힘과 맷집이 앞서고 기술은 조금 처진다
    const hardOf = (r, h) => { const k = h > 0 && L.EG && L.EG.hardAx ? L.EG.hardAx(r, h, MULT) : 1; return [k, k * (h > 0 ? 0.9 : 1), k * (h > 0 ? 1.05 : 1), k * (h > 0 ? 0.88 : 1)]; },
      hardQi = (qi, r, h) => (h > 0 ? Math.max(qi, realmQi(Math.min(8, Math.floor(r + h + 0.01))) - 1) : qi), // 굳은 살갗은 검기를 받아 낸다. 뿜지는 못한다
      hP = L.EG && L.EG.hardP ? L.EG.hardP(P) : 0,
      hN = L.EG && L.EG.hardN ? L.EG.hardN(n) : 0;
    { const k = hardOf(P.realm | 0, hP); ax.str *= k[0]; ax.spd *= k[1]; ax.tough *= k[2]; ax.tec *= k[3]; }
    const resist = Object.fromEntries(
      Object.entries({
        cut: "근막",
        bone: "골강도",
        balance: "균형감",
        organ: "장기 강도",
        poison: "독 내성",
        cold: "한서 내성",
        fire: "한서 내성",
        lightning: "내력 순환",
        mind: "평정",
        demon: "심마 저항",
        pain: "통증 내성",
        circulation: "내력 순환",
        bleed: "출혈 억제",
      }).map(([k, v]) => [k, bv(v)]),
    );
    const traits = (P.traits || [])
      .map((t) => (typeof t === "string" ? t : t.n))
      .filter((t) => FIGHT_TR.includes(t));
    const hurt = {},
      oldHurt = [];
    // 게임의 상처(경상·중상·위중 = 1~3)를 그대로 단계로. 어깨는 칼 쥔 팔, 옆구리·갈비뼈·등은 몸통
    for (const w of P.wounds || [])
      if (w.left > 0 && w.part) {
        const pt = /왼팔/.test(w.part)
          ? "왼팔"
          : /오른팔/.test(w.part) || (/어깨/.test(w.part) && !(P.traits || []).some((t) => t.n === "왼손잡이"))
            ? "오른팔"
            : /어깨/.test(w.part)
              ? "왼팔"
            : /왼다리/.test(w.part)
              ? "왼다리"
              : /오른다리|다리/.test(w.part)
                ? "오른다리"
                : /옆구리|갈비|등/.test(w.part)
                  ? "몸통"
                  : null;
        if (pt) {
          hurt[pt] = Math.max(hurt[pt] || 0, clamp(w.lv | 0, 1, 3));
          if (!oldHurt.includes(pt)) oldHurt.push(pt);
        }
      }
    const rk = (L.REALMS || [])[P.realm] || "";
    const my = P.myori || {};
    const me = {
      resist,
      poisonImmune: !!(
        I.fxAll && I.fxAll(P, "special").flat().includes("독 면역")
      ),
      conditions: Object.assign(
        {},
        P.poison && !L.STA ? { poison: { power: 0.5, until: 1e9 } } : {},
        (P.wounds || []).some((w) => w.k === "내상" && w.left > 0)
          ? {
              internal: {
                power:
                  Math.max(
                    ...P.wounds
                      .filter((w) => w.k === "내상" && w.left > 0)
                      .map((w) => w.lv),
                  ) * 0.4,
                until: 1e9,
              },
            }
          : {},
      ),
      uid: "player:" + (P.seed || P.name),
      inner: innerOf(L, (P.arts || []).filter((a) => !a.lock && a.def).map((a) => ({ d: a.def, s: mastered(a) })), { kind: main ? main.def.k : "권", v: L.W && L.W.val && L.W.grp ? L.W.val(P, L.W.grp(main ? main.def.k : "권")) : 0, tried: P.tried, traits: P.traits }),
      q: main ? mastery(main) : 0,
      blade: P.weapon | 0,
      steps: step / 12,
      // 예전 판이 쓰지 않던 스탯(p36 8절). 바탕 70을 보통으로 본다
      mind: Object.fromEntries(Object.entries({ brawn: "근질", last: "지속", mend: "회복", grasp: "이해", plot: "지략", calm: "정신력", will: "의지" }).map(([k, st]) => [k, S0[st] > 0 ? clamp(0.5 * lg(S0[st] / 70), -0.5, 0.6) : 0])),
      n: P.dharma || P.name || "나",
      realm: P.realm,
      stage: P.stage,
      rk: `${rk}${["초입", "완숙", "극"][P.stage] ? " " + ["초입", "완숙", "극"][P.stage] : ""}`,
      sty: main ? st(main.def) : "강",
      forms,
      guardForms,
      ax,
      traits,
      specials: specialsOf(L, P),
      nat: (P.traits || []).map((t) => (typeof t === "string" ? { n: t } : t)).filter((t) => Object.hasOwn(NT.NAT, t.n)).map((t) => [t.n, L.TG && L.TG.lv && t.fx ? L.TG.lv(P, t) || 2 : 2]),
      hurt,
      oldHurt,
      qiLv: hardQi(L.QC && L.QC.lv ? L.QC.lv(P) : realmQi(P.realm), P.realm | 0, hP),
      myos: myosOf(L, P),
      // 눈(읽기 속도)도 바탕 스탯처럼 눌러 읽는다: 오성·근골이 끝없이 오르면서 눈이 열 배가 되어 한 경지 위 상대의 버릇을 몇 합 만에 읽었다(2026-12-24)
      eye: eyeIn(L.QC && L.QC.eye ? L.QC.eye(P) : 1),
      wit: clamp(((P.apt || {}).오성 || 50) / 100, 0.2, 1.2),
      readLv: my.독 || 0,
      endur: L.BS && L.BS.endMul ? L.BS.endMul(P) : 1,
      hp: clamp(1 - (P.hurt || 0) * 0.15, 0.4, 1),
      // 앞선 싸움에 쓰고 남은 내력으로 들어선다(engine/cultivation/qi.js QC.qiStart, 2026-12-17)
      qi: opts.qiStart != null ? clamp(opts.qiStart, 0.05, 1) : 1,
      exp: clamp((P.real || 0) / 600, 0, 1),
    };
    if (L.STA) {
      me.conditions = { ...me.conditions, ...L.STA.forBout(P) };
      const nature = L.qiText ? L.qiText(P) : {};
      me.qiNature = (L.QN && L.QN.ofP(P)) || { yy: nature.yyv || 0, wx: nature.wx };
      Object.assign(me, EN.ofP(L, P, me.qiNature));
      me.toxinSkill = L.STA.skill(P, "delivery") / 100;
      me.medicineSkill = L.STA.skill(P, "medicine") / 100;
      me.coating = P.toxicology?.coating ? { ...P.toxicology.coating } : null;
      me.controlSkill = (P.arts || []).some((a) => /점혈|지법/.test(a.def.n))
        ? 0.6
        : 0.1;
    }
    // 상대의 몸
    const b = npcBody(L, P, n),
      r = n.realm || 0;
    const now = (P.year || 0) * 12 + (P.month || 1) - 1;
    if (b.woundAt != null) {
      const elapsed = Math.max(0, now - b.woundAt),
        steps = Math.floor(elapsed / 3);
      if (steps > 0) {
        b.wounds = Object.fromEntries(
          Object.entries(b.wounds || {})
            .map(([p, v]) => [p, Math.max(0, v - steps)])
            .filter(([, v]) => v > 0),
        );
        b.woundAt += steps * 3;
      }
    }
    if (b.poisonAt != null && now - b.poisonAt >= 6) {
      n.poison = 0;
      delete b.poisonAt;
    }
    if (b.internalAt != null && now - b.internalAt >= 6) {
      delete b.internal;
      delete b.internalAt;
    }
    const fh = {},
      foh = [],
      bo = b.old === "다리" ? "오른다리" : b.old;
    if (bo) {
      fh[bo] = b.oldLv || 1;
      foh.push(bo);
    }
    if (b.wounds)
      for (const [pt, lv] of Object.entries(b.wounds)) {
        fh[pt] = Math.max(fh[pt] || 0, lv);
        if (!foh.includes(pt)) foh.push(pt);
      }
    if (n.maimed) {
      const mp = /다리/.test(n.maimed) ? "왼다리" : "오른팔";
      fh[mp] = 3;
      if (!foh.includes(mp)) foh.push(mp);
    }
    const AR = root.ARTS || (L.G && L.G.ARTS) || [],
      defs = (n.arts || [])
        .map((a) =>
          typeof a === "string" ? AR.find((d) => d.n === a) : a.def || a,
        )
        .filter(Boolean);
    const foeForms = defs.flatMap((def) =>
      L.FM && L.FM.forms
        ? L.FM.forms(def)
            .filter(
              (f) =>
                f.t !== "수" &&
                (f.at || 0) <= Math.max(1, n.skill || n.sung || r + 2),
            )
            .slice(-3)
            .map((f) => ({
              n: f.n,
              pow: f.pow,
              t: f.t,
              fx: f.fx,
              weapon: def.k,
              wx: def.wx,
              yy: def.yy,
              sp: def.sp,
              demonic: (def.tg || []).includes("마공"),
              art: def.n,
              piece: PC.of(def, n.sung || n.skill || r + 4),
              element: (PC.of(def) || {}).el || undefined,
              effects: [
                ...(def.fx || []),
                ...(def.uq?.k?.foeInner &&
                (n.sung || n.skill || r + 2) >= (def.uq.at || 10)
                  ? ["내상"]
                  : []),
              ],
              sty: st(def),
            }))
        : [],
    );
    const foeResist =
      b.resist ||
      (b.resist = Object.fromEntries(
        Object.keys(resist).map((k) => [
          k,
          Math.round(
            40 +
              Math.min(45, r * 4) +
              (k === "bone" && b.traits.includes("철골") ? 20 : 0),
          ),
        ]),
      ));
    if (
      L.STA &&
      !n.toxicology?.battleStockInitialized &&
      (["tang", "wudu"].includes(n.fid) || defs.some((d) => d.k === "독공"))
    ) {
      const t = L.STA.ensure(n);
      t.battleStockInitialized = true;
      t.skill = Math.min(90, 20 + r * 8);
      t.stock[r >= 3 ? "paralytic" : "mihun"] = 2;
      if (r >= 5) t.stock.sangong = 1;
      if (r >= 6 && (n.legend || n.v2id) && n.fid === "tang")
        t.stock.wuxing = 1;
    }
    // 이름난 몸이 아니어도 사람마다 싸우는 버릇이 하나쯤 있다. 길과 병기에 어울리는 것을 이름에서 정해 늘 같게 한다
    const foe0 = L.STA && !n.beast ? EN.ofN(L, n, L.QN && L.QN.ofN(n), 3) : {}, kindOfFoe = String((foeForms[0] || {}).weapon || "");
    const foe = {
      toxinStock: { ...(n.toxicology?.stock || {}) },
      toxinSkill: (n.toxicology?.skill || 30) / 100,
      medicineSkill: n.career === "doctor" ? 0.7 : 0.3,
      controlSkill: defs.some((d) => /점혈|지법/.test(d.n)) ? 0.6 : 0.15,
      poisonImmune: !!(n.poisonImmune || L.STA?.immune(n)),

      hp: clamp(
        1 -
          Math.max(
            0,
            ...Object.values(fh),
            b.internal ? b.internalLv || Math.ceil(b.internal) : 0,
          ) *
            0.15,
        0.4,
        1,
      ),
      forms: foeForms.length ? foeForms : undefined,
      ...(n.beast ? {} : npcHands(L, n, defs, r)),
      // 무공 없는 아이(부두 아이들 우두머리, 골목대장)는 칼이 아니라 주먹으로 덤빈다(2026-12-15 정독: 열네 살 아이의 「추혼」이 어깨를 깊이 베었다)
      q: artQ(L, null, n.sung, n.g, { npc: n }),
      blade: n.blade | 0,
      hand0: n.beast ? undefined : npcHand(L, n),
      weapon: !foeForms.length && ((n.age ?? 30) < 16 || /아이|꼬마|동무|골목대장/.test(n.role || "")) ? "권" : !foeForms.length && r > 0 ? (L.QC && L.QC.foeKind && I.pk ? L.QC.foeKind(P, n) : L.W && L.W.npc ? L.W.npc(n).g : undefined) : undefined, // 들어가는 장면의 글과 같은 병기
      resist: foeResist,
      conditions: Object.assign(
        {},
        n.poison && !L.STA ? { poison: { power: 0.5, until: 1e9 } } : {},
        b.internal
          ? {
              internal: {
                power: (b.internalLv || Math.ceil(b.internal)) * 0.4,
                until: 1e9,
              },
            }
          : {},
      ),
      id: "f1",
      uid: n.v2id || n.id || n.name,
      n: n.name || "상대",
      realm: r,
      stage: n.stage || 0,
      rk: `${(L.REALMS || [])[n.shown != null ? n.shown : r] || ""}`,
      sty: b.sty,
      base: hN > 0 ? b.base.map((v, i) => v * hardOf(r, hN)[i]) : b.base,
      traits: b.traits.slice(),
      nat: [...new Set(b.traits.concat(L.GROW && L.GROW.traitsOf ? L.GROW.traitsOf(P, n) : n.traits || [], NT.gift(n, foe0.road, kindOfFoe)))].map((t) => (typeof t === "string" ? t : t && t.n)).filter((t) => Object.hasOwn(NT.NAT, t || "")).map((t) => [t, 2]),
      hurt: fh,
      oldHurt: foh,
      myos: Object.assign({}, b.myos),
      exp: b.exp,
      eye: b.eye,
      habits: b.habits.slice(),
      readLv: b.readLv,
      qiLv: hardQi(L.QC && L.QC.npcLv ? L.QC.npcLv(n) : realmQi(r), r, hN),
      sex: n.sex,
      role: n.role,
      face: n.face,
      met: n.boutMem ? { me: n.boutMem.me, him: n.boutMem.him } : null, // 전에 겨룬 사람(전투 규칙 F7)
    };
    foe.qiNature = (L.QN && L.QN.ofN(n)) || undefined;
    // 기를 밖으로 내는 법은 상승 무공에만 있다. 문파에 든 사람과 초절정에 이른 사람은 그런 무공을 익힌 것으로 본다
    if (L.STA && !n.beast) Object.assign(foe, EN.ofN(L, n, foe.qiNature, r >= 5 || n.fid ? 3 : n.g));
    if (n.beast) Object.assign(foe, BEAST.spec(n.name, r), { weapon: undefined, met: null, rk: "" });
    const rels = n.rels || [];
    if (L.STA) foe.conditions = Object.assign(foe.conditions, L.STA.forBout(n));
    const important = !!(
      opts.spar ||
      rels.some((x) => ["원수", "맞수", "사형제", "스승"].includes(x)) ||
      n.named ||
      opts.duel
    );
    // 지도비무: 윗사람(스승·사형·교두·장로)이 경지가 위인 채로 겨뤄 준다
    const guide = !!(
      opts.spar &&
      r > P.realm &&
      (rels.some((x) => ["스승", "사형제"].includes(x)) ||
        /스승|사부|사형|사저|사숙|사백|교두|장로|태상/.test(n.role || "") ||
        opts.guide)
    );
    // 반대로 내가 지도비무를 해 준다(2026-12-15 사용자): 아랫사람(제자·사제·후기지수)과의 비무에서 내 경지가 위일 때
    const teach = !guide && !!(
      opts.spar &&
      r < P.realm &&
      (opts.teach || rels.includes("제자") || /제자|사제|사매|후기지수|문하|가르침을 청/.test(n.role || ""))
    );
    // 마주 선 몸가짐은 업이 먼저 정하고, 업이 말하지 않으면 걸어온 길이 정한다(전투 규칙 F1·F2). 정종의 윗사람은 비무에서 첫 수를 권한다
    const trade0 = /살수|자객|포쾌|포졸|관병|금의|동창|산적|도적|수적|두목|채주|마적|해적|의원|상인|표사|아이|제자|사제|사매|사형|사저/.test(n.role || "") || n.beast || (n.age || 30) < 15,
      yields = !!opts.spar && !guide && !teach && !opts.first && !trade0 && /^정/.test(foe.road || "") && r >= Math.max(1, P.realm),
      bear = guide || teach || trade0 ? "" : NT.stance(foe, !!opts.spar, String(foe.n), P.fights || 0, yields);
    // 처음 겨루는 낯선 이는 누구인지부터 말한다. 도장 깨기에서 관주가 누구인지 싸움이 끝나고야 알았다(2026-12-31 플레이 피드백)
    const stranger = n.beast || !n.role || (P.bonds || []).includes(n) || /사형|사제|사매|사저|사숙|스승|동문/.test(n.role) || String(foe.n).includes(n.role) ? "" : `${n.age >= 60 ? "머리가 센 " : n.age >= 40 ? "나이 지긋한 " : ""}${n.role} `;
    const stock = Object.assign({}, P.combatItems || {});
    for (const pill of P.pills || [])
      if (["금창약", "해독단", "호심단"].includes(pill.n))
        stock[pill.n] = (stock[pill.n] || 0) + 1;
    // 음향 카드: 까닭은 opts.title/why/battle, 상대는 n.beast/realm/t/fid,
    // 사이는 n.rels, 장소는 P.place를 그대로 전달한다. 판정·대사·난수는 바꾸지 않는다.
    const spec = {
      music: { title: opts.title || '', why: opts.why || '', battle: !!opts.battle,
        beast: !!n.beast, enemy: (n.rels || []).includes('원수'), realm: n.realm || 0,
        side: n.t || '', fid: n.fid || '' },
      toxinStock: Object.assign({}, P.toxicology?.stock || {}),
      toxinKnowledge: [
        ...(P.toxicology?.identified || []),
        ...(P.toxicology?.recipes || []),
      ],
      context: opts.boutContext || {},
      items: stock,
      p,
      me,
      foes: [foe],
      allies: [],
      lethal: !!opts.lethal,
      spar: !!opts.spar,
      draw: !!opts.draw,
      allowPoison: !!opts.sparKill || !!opts.allowPoison,
      canFlee: !opts.spar,
      important,
      guide,
      teach,
      place: opts.place || "",
      env: { se: ["봄", "여름", "가을", "겨울"][Math.floor((((P.month || 1) - 1) % 12) / 3)] },
      seed: (P.seed || 1) * 31 + (P.fights || 0),
      yields: yields || undefined,
      ambush: opts.first || undefined, // 먼저 덮친 쪽이 첫 수를 둔다(SC enter)
      line: guide
        ? `${J(foe.n, "이가")} 손을 뒤로 한 채 섰다. "와 보아라."`
        : teach
          ? `${J(foe.n, "이가")} 포권하고 섰다. 손을 뒤로 하고 고개를 끄덕여 주었다. "와 보아라."`
        : opts.openLine
          ? opts.openLine
        : n.beast
          ? BEAST.line(foe.n)
        : opts.spar
          ? `${stranger}${J(foe.n, "과와")} 마주 섰다.${bear ? " " + bear : ""}`
          : `${stranger}${J(foe.n, "이가")} 앞을 막았다.${bear ? " " + bear : ""}`,
    };
    // 화면에는 주변의 대표와 현지 무리만 올린다. 전체 병력 수는 기존 전장 엔진이 처리한다.
    const group = (id, name, total, realm, side) => ({
      id,
      n: name,
      realm: Math.max(0, realm),
      stage: 0,
      sty: "강",
      weapon: "도",
      mob: 5,
      count: Math.min(5, total),
      menTotal: total,
      side,
    });
    if (!opts.spar && (n.men || 0) >= 2)
      spec.foes.push(
        group("fm", n.org ? `${n.org} 무리` : "상대 무리", n.men, r - 1, "foe"),
      );
    const near = opts.boutAlly;
    if (!opts.spar && near?.who && near.who !== n) {
      const an = near.who,
        ab = npcBody(L, P, an);
      const ally = {
        id: "a1",
        n: an.name,
        realm: an.realm || 1,
        stage: an.stage || 0,
        sty: ab.sty,
        base: ab.base,
        traits: ab.traits,
        myos: ab.myos,
        exp: ab.exp,
        weapon: "검",
        hurt: ab.wounds || {},
        hp: clamp(
          1 - Math.max(0, ...Object.values(ab.wounds || {})) * 0.15,
          0.4,
          1,
        ),
        face: an.face,
        sex: an.sex,
        qiNature: (L.QN && L.QN.ofN(an)) || undefined,
      };
      Object.defineProperty(ally, "npc", { value: an, enumerable: false });
      spec.allies.push(ally);
    } else if (!opts.spar && near?.k === "men") {
      const total = I.myMen ? I.myMen(P) : Math.max(1, P.force?.men || 1);
      if (total > 0)
        spec.allies.push(
          group(
            "am",
            "곁을 지키는 수하",
            total,
            Math.max(0, P.realm - 1),
            "ally",
          ),
        );
    }
    Object.defineProperty(spec, "npc", { value: n, enumerable: false });
    return spec;
  }
  // 결과를 저장할 때 기존 상처의 회복 기준월을 매 싸움마다 뒤로 밀지 않는다.
  function saveNpcState(P, n, r, typed = false) {
    typed = typed || !!root.LIFE?.STA;
    if (!n.body) return;
    const b = n.body,
      now = (P.year || 0) * 12 + (P.month || 1) - 1;
    const changes = r.conditionChanges || {};
    if (r.conditions?.poison) {
      if (!n.poison || changes.poison || b.poisonAt == null) b.poisonAt = now;
      n.poison = 1;
    }
    if (typed) {
      delete b.internal;
      delete b.internalAt;
    }
    if (r.conditions?.internal && !typed) {
      if (!b.internal || changes.internal || b.internalAt == null)
        b.internalAt = now;
      b.internal = r.conditions.internal.power;
      b.internalLv = clamp(Math.ceil(b.internal), 1, 3);
    }
    const fresh =
      r.woundChanges ||
      Object.fromEntries(
        Object.entries(r.wounds || {}).filter(
          ([p, v]) => v > (b.wounds?.[p] || 0),
        ),
      );
    if (Object.keys(fresh).length || b.woundAt == null) {
      b.wounds = { ...(r.wounds || b.wounds || {}) };
      if (Object.keys(b.wounds).length) b.woundAt = now;
    }
  }
  // 싸움이 끝난 뒤 게임에 남긴다: 깨달음은 P.myori로, 상대의 깨달음·새 상처는 그 사람의 몸으로
  // 싸움이 끝난 뒤 겪은 일을 적는다. 화면 없이 굴림으로 끝난 싸움도 센다(engine/life.js fight)
  function tried(L, P, n, stage, o) {
    const I = L._in || {}, r = o.played, w = n && L.W && L.W.npc && !n.beast && n.realm > 0 ? L.W.npc(n).g : null, close = /패|신승/.test(stage || "");
    const got = AD.mark(P, n, { spar: o.spar, lethal: o.lethal, kid: o.kid, fooled: r && r.fooled > 1, poisoned: r && r.poisoned, hurt: r ? (r.hp < 0.3 ? 2 : 0) : close ? 2 : 0, weapon: (r && r.foeWeapon) || w });
    for (const k of got) if (I.say && !o.quiet) I.say(P, AD.learnLine(k), "ok");
    // 겪은 일이 오래 쌓이면 특성이 된다(data/traits_scar.js)
    for (const [name, k] of Object.entries(AD.DEEPEN)) if ((P.tried || {})[k] >= AD.SCAR[k].at * 3 && I.gainTrait && !(P.traits || []).some((t) => t.n === name)) I.gainTrait(P, name, AD.WHY[k]);
  }
  function applyResult(L, P, n, r, spec) {
    if (!r || !P || r._applied) return;
    r._applied = true;
    const I = L._in || {},
      sayG = (t, c) => {
        if (I.say) I.say(P, t, c);
      },
      nm = (n && n.name) || "상대";
    P.myori = P.myori || {};
    for (const [k, v] of Object.entries(r.usedItems || {})) {
      let left = v;
      if (P.combatItems) {
        const used = Math.min(left, P.combatItems[k] || 0);
        P.combatItems[k] = (P.combatItems[k] || 0) - used;
        left -= used;
      }
      while (left > 0) {
        const ix = (P.pills || []).findIndex((p) => p.n === k);
        if (ix < 0) break;
        P.pills.splice(ix, 1);
        left--;
      }
    }
    if (L.STA) L.STA.afterBout(P, n, r, spec);
    if (L.V && L.V.latentOf) L.V.latentOf(P, r.nature || []); // 싸움에서 실제로 쓰인 몸이 드러난다(특성 규칙 T6)
    // 읽은 것을 그 사람에게 남긴다. 다 기억하지는 못한다(버릇까지는 두세 번 겨뤄야 처음부터 보인다)
    if (n && !n.beast && r.learned) {
      const m = n.boutMem || { me: 0, him: 0, n: 0 },
        times = (m.n || 0) + 1,
        top = Math.min(2.4, 0.5 + 0.6 * times), // 한 번이면 결까지, 두 번이면 빠르기, 네 번이면 버릇
        keep = (was, v) => +Math.max(was, Math.min(top, (v || 0) * 0.55)).toFixed(2);
      n.boutMem = { me: keep(m.me, r.learned.me), him: keep(m.him, r.learned.him), n: times, y: P.year };
    }
    // 직접 쓴 초식은 손에 익는다. 한 판에서 한 초식은 세 번까지만 센다
    if (L.FM && L.FM.forms)
      for (const [fn, k] of Object.entries(r.formUse || {})) {
        const a = (P.arts || []).find((x) => x.def && L.FM.forms(x.def).some((f) => f.n === fn));
        if (!a) continue;
        const fu = a.fu || (a.fu = {}),
          was = fu[fn] || 0;
        fu[fn] = was + Math.min(3, k);
        for (let i = 0; i < Math.min(3, k); i++) if (L.AG && L.AG.onUse) L.AG.onUse(P, a, !!(spec && spec.lethal));
        if (was < 5 && fu[fn] >= 5) sayG(`「${fn}」${J(fn, "이가").slice(fn.length)} 이제 손에 붙었다.`, "art");
        else if (was < 15 && fu[fn] >= 15) sayG(`「${fn}」${J(fn, "은는").slice(fn.length)} 이제 생각보다 손이 먼저 나간다.`, "art");
      }
    // 부러진 병기는 싸움이 끝나도 부러진 채다
    if (r.foeBroken && n && !n.beast) n.broken = 1;
    if (r.broken && P.weapon >= 1 && P.weapon <= 2) {
      const was = ["", "명병", "보검"][P.weapon];
      P.weapon = 0;
      sayG(`부러진 ${J(was, "을를")} 거두었다. 다시 쓸 수는 없다.`, "ng");
    }
    if (r.curedPoison) P.poison = 0;
    if (r.conditions?.poison && !P.poison) {
      P.poison = 1;
      P.cnt = P.cnt || {};
      P.cnt.중독 = (P.cnt.중독 || 0) + 1;
      sayG("싸움에서 스민 독이 아직 몸에 남아 있다.", "ng");
    }
    if (I.hurtMe) {
      // 2026-12-15 플레이 QA: 아홉 살 아이들의 엿 다툼에서 옆구리·다리에 「깊은 상처」가 남았다. 목숨을 걸지 않은 아이 싸움은 멍·까진 데까지만
      const kidScrap = !spec?.lethal && (P.age < 15 || (n && n.age != null && n.age < 15));
      for (const [part, lv0] of Object.entries(r.woundChanges || {})) {
        const lv = kidScrap ? Math.min(1, lv0) : lv0;
        I.hurtMe(P, lv, {
          kind: "외상",
          part,
          fromBout: true,
          maim: !kidScrap && !!spec?.lethal, // 목숨을 건 판에서 크게 다치면 몸이 영영 상할 수 있다
          merciless: !!spec?.lethal && /사|마/.test(n?.t || ""),
          why: `${nm}과 겨루며 다친 자리`,
        });
      }
      const inside = r.conditionChanges?.internal;
      if (inside && !L.STA)
        I.hurtMe(P, clamp(Math.ceil(inside.power), 1, 3), {
          kind: "내상",
          fromBout: true,
          why: `${nm}의 장력이 남긴 내상`,
        });
    }
    for (const x of r.insights || []) {
      const key = x.myo === "read" ? "독" : MYORI_OF[x.myo];
      if (!key) continue;
      P.myori[key] = (P.myori[key] || 0) + 1;
      sayG(
        x.myo === "read"
          ? `${J(nm, "과와")} 싸우는 사이 수와 수 사이의 틈이 보였다. (수읽기 ${P.myori.독}단)`
          : x.unlock
            ? `${J(nm, "과와")} 싸우다 ${MYO[x.myo].name}의 묘리를 깨쳤다.`
            : `${J(nm, "과와")} 싸우다 ${MYO[x.myo].name}의 묘리가 깊어졌다.`,
        "big",
      );
      (P.fxNotes || (P.fxNotes = [])).push({
        k: "깨달음",
        v: x.myo === "read" ? "수읽기" : `${MYO[x.myo].name}의 묘리`,
        why: `${J(nm, "과와")} 싸우다`,
        good: true,
      });
    }
    // 작은 이해: 몸의 능력이 조금 오른다(2026-12-15 사용자)
    for (const x of r.grasp || []) {
      if (P.st && Number.isFinite(P.st[x.st])) P.st[x.st] += Math.max(1, Math.round(P.st[x.st] * 0.012));
      sayG(`${J(nm, "과와")} 싸우며 작은 이해가 있었다. ${x.line}`, "ok");
      // 단련으로 얻는 특성의 실마리: 같은 실마리가 셋 쌓이면 몸에 자리 잡는다(능력이 한 번 더 크게 오른다)
      if (x.clue) {
        const C = P.boutClues || (P.boutClues = {});
        C[x.clue] = (C[x.clue] || 0) + 1;
        // 셋이면 아래 단계 특성(data/traits_bout.js), 여덟이면(이류 이상) 본래 특성. 이미 가졌으면 건너뛴다
        const TC = (typeof window !== "undefined" ? window : globalThis).TRAIT_CLUE || {}, tc = TC[x.clue];
        const has = (nm2) => (P.traits || []).some((t) => t.n === nm2);
        const gain = L._in && L._in.gainTrait, lose = L._in && L._in.loseTrait;
        if (tc && gain && !has(tc.full)) {
          if (C[x.clue] >= 8 && (P.realm | 0) >= 2) {
            if (gain(P, tc.full, `「${tc.lesser}」에서 한 걸음 더 나아가, 여러 사람에게서 본 것이 하나로 이어졌다.`) && has(tc.lesser) && lose) lose(P, tc.lesser, false);
          } else if (C[x.clue] >= 3 && !has(tc.lesser)) {
            gain(P, tc.lesser, `여러 사람에게서 본 「${tc.full}」의 실마리가 이어져,`);
          }
        }
      }
    }
    if (r.dono && L.SC && L.SC.donoAfter && n) L.SC.donoAfter(P, n);
    else if (r.dono)
      sayG("싸움 끝에 돈오가 찾아왔다. 익힌 이치가 한꺼번에 이어졌다.", "big");
    // 내가 지도비무를 해 준 판(2026-12-15 사용자)
    if (r.teach) {
      const gains = r.pupilGain || [];
      if (gains.length)
        for (const g of gains)
          sayG(`${J(nm, "이가")} 내 수를 받으며 ${MYO[g.myo].name}의 묘리를 깨쳤다. 짚어 준 보람이 있다.`, "ok");
      else sayG(`${J(nm, "은는")} 아직 다 알아듣지 못했다. 그래도 무엇을 봐야 하는지는 알았을 것이다.`, "muted");
      if (n && typeof n.bond === "number") n.bond = Math.min(100, n.bond + (gains.length ? 6 : 3));
    }
    if (r.taught && !r.teach && !(r.insights || []).length)
      sayG(`${J(nm, "이가")} 겨뤄 주며 보여 준 것이 몸에 남았다.`, "ok");
    for (const ally of r.allies || []) {
      const npc = spec?.allies?.find((f) => f.id === ally.id)?.npc;
      if (npc) saveNpcState(P, npc, ally);
    }
    if (n && n.body) {
      saveNpcState(
        P,
        n,
        {
          wounds: r.foeWounds,
          woundChanges: r.foeWoundChanges,
          conditions: r.foeConditions,
          conditionChanges: r.foeConditionChanges,
        },
        !!L.STA,
      );
      for (const g of r.foeGain || [])
        n.body.myos[g.myo] = Math.min(5, (n.body.myos[g.myo] || 0) + 1);
      // 크게 상한 곳은 낫고 나서도 남는다(다시 만나면 그 자리를 아낀다)
      if (
        !r.spar &&
        r.foeWound &&
        r.foeWound.lv >= 2 &&
        (!n.body.old || (n.body.oldLv || 1) < r.foeWound.lv - 1)
      ) {
        n.body.old = r.foeWound.part;
        n.body.oldLv = r.foeWound.lv - 1;
      }
    }
  }
  // 어느 화면으로 보일까: 비무·주요 일대일은 간, 나머지는 일합 열에 여덟 반·연의 열에 한 반 남짓(사용자 2026-12-11: 85:15)
  // 2026-12-15 사용자: 웹툰식(연의·웹툰·한 컷)은 뺀다. 1:1은 간(한 사람을 마주 보는 화면), 여럿이 엉키면 일합(양끝 이름판)
  function pickMode(spec) {
    const one = spec.foes.length === 1 && !spec.foes[0].mob && !(spec.allies || []).length;
    return one ? "gan" : "ilhap";
  }

  const tune = (o) => {
    if (Number.isFinite(o.BASE_DMG) && o.BASE_DMG > 0) BASE_DMG = o.BASE_DMG;
    if (Number.isFinite(o.KA) && o.KA > 0) KA = o.KA;
  };
  const weightOf = (f, form, w) => {
    const mk = W2M[w] || w || "평";
    return [1 + (MYO[mk] ? MYO[mk].wait : 0) / 10, MYO[mk] ? MYO[mk].pow : 1];
  };
  const aidFor = (B) => {
    const f = B.fighters.me,
      has = (k) => B.items[k] > 0;
    return f.conditions.poison && has("해독단")
      ? "해독단"
      : f.hp < 0.65 && has("금창약")
        ? "금창약"
        : f.conditions.internal && has("호심단")
          ? "호심단"
          : null;
  };
  // 자동 전투(2026-12-13 사용자: 전투 자동화): 내 차례의 수를 상대와 같은 셈(decideAttack)으로 고른다.
  // 약이 급하면 약을 먼저 쓰고, 숨이 바닥이면 숨을 고르고, 다 졌으면 빠질 수 있을 때 빠진다. 받는 법은 step()에 askReact를 주지 않으면 decideGuard가 고른다
  const autoChoice = (B) => {
    const me = B.fighters.me, o = options(B);
    if (B.clash) return { kind: "clash", way: EN.clashAuto(B, me, B.fighters[B.clash.foe]) };
    if (!o.targets.length) return { kind: "stance", guard: "자세" };
    const item = aidFor(B);
    if (item && (item !== "금창약" || me.hp < 0.45)) return { kind: "item", item };
    if (me.hp < 0.15 && o.canFlee && B.R() < 0.5) return { kind: "flee" };
    const named = o.targets.filter((id) => !B.fighters[id].mob);
    const to = B.main && alive(B, B.main) ? B.main : (named[0] || o.targets[0]);
    const d = decideAttack(B, me, B.fighters[to]);
    if (d.stance) return { kind: "stance", guard: "자세" };
    if (!B.fighters[to].mob && B.R() < 0.15 + 0.6 * me.exp) {
      const sp = specialMoves(B, to).filter((x) => !x.flee && x.id !== "calm" && x.id !== "doom"); // 목숨을 던지는 수는 사람이 고를 때만
      if (sp.length && B.R() < 0.5) {
        const x = sp[(B.R() * sp.length) | 0];
        if (x.stance) return { kind: "stance", special: x.id };
        return { kind: "atk", form: d.form, myo: x.myo || d.myo, target: to, special: x.id };
      }
      // 전술은 그 묘리의 기댓값이 지금 고른 수에 크게 뒤지지 않을 때만 쓴다
      const rates = Object.fromEntries(attackRates(B, me, B.fighters[to], viewOf(B, me, B.fighters[to]))),
        t = attackTactics(B, to).filter((x) => rates[x.myo] != null && rates[x.myo] >= (rates[d.myo] || 0) - Math.abs(rates[d.myo] || 0) * 0.08);
      if (t.length) { const x = t[t.length - 1]; return { kind: "atk", form: x.form || d.form, myo: x.myo, target: to, aim: x.aim || null, tactic: x.tactic }; }
    }
    // 비슷한 세기의 초식을 번갈아 꺼낸다
    const near = me.forms.filter((f) => !f.no && f.t === d.form.t && (f.pow || 0.5) >= (d.form.pow || 0.5) * 0.92);
    return { kind: "atk", form: near.length > 1 ? near[(B.R() * near.length) | 0] : d.form, myo: d.myo, target: to, aim: d.aim || null, move: d.move || undefined };
  };
  const BOUT = {
    energy: EN,
    affinity: AF,
    nature: NT,
    traitFight: (n) => Object.hasOwn(TR, n) || SPECIAL.some((x) => (x.tr || []).includes(n)),
    affOf: (B, a, d, form) => (Math.min(a.realm || 0, d.realm || 0) >= 3 ? AF.rel(a, d, form, CON) : { v: 0 }),
    affNote: (form, g, a) => AF.note(form, g, a, CON),
    tried,
    adept: AD,
    artQ,
    qiWord,
    wKey,
    specialChoices,
    autoChoice,
    adaptation,
    defenseChoices,
    attackTactics,
    aidFor,
    statusOf,
    advance: CON.advance,
    conditions: CON,
    intent,
    tune,
    BEAT,
    MY,
    GLYPH,
    MYO,
    MYO_KEYS,
    TR,
    HABIT,
    TELL,
    W2M,
    styleMul,
    create,
    queue,
    queueX,
    peek,
    peekX,
    next,
    waiting,
    options,
    act,
    step,
    strike,
    join,
    result,
    say,
    chance,
    chanceWord,
    seenOf,
    canCounter,
    specFromGame,
    specialMoves,
    specialName,
    SPECIAL,
    applyResult,
    npcBody,
    myosOf,
    pickMode,
    alive,
    weightOf,
    decideGuard,
    decideAttack,
    SPOTS,
    MODES,
    modeAdj,
    guardMoves,
    gapOf,
    moveFor,
    leanOf,
    reachGain,
    kOf,
    REACH,
    RING,
    LEAN,
    sightOf,
    handOf,
    handStep,
    lineOf,
    canTrade,
    baseWait,
    know,
    owned,
    guardValue,
    ROMAN,
    WNAME,
    hurtTxt,
    PART,
  };
  // 게임 안 창(?live)에서는 시안 목록으로 가는 길을 숨긴다
  if (
    typeof document !== "undefined" &&
    typeof location !== "undefined" &&
    /[?&]live\b/.test(location.search)
  ) {
    const s = document.createElement("style");
    s.textContent = 'a[href="../../"]{display:none!important}';
    document.head.appendChild(s);
  }
  if (typeof module !== "undefined" && module.exports) module.exports = BOUT;
  root.BOUT = BOUT;
})(typeof window !== "undefined" ? window : globalThis);
