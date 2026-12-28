// 특성의 꼬리표(2026-12-28 사용자: 매번 찾는 것이 불편하니 갈래를 여럿 달 수 있게). 특성 하나가 여러 꼬리표에 속한다.
// 손으로 적은 표가 아니라 특성의 효과 칸에서 읽는다. 효과를 고치면 꼬리표도 따라 바뀐다. 찾는 도구와 모은 색인은 tools/audits/trait.cjs.
(function (G) {
  'use strict';
  const LIFE = G.LIFE;
  const NAME = { BATTLE: '싸움', TRAINING: '수련', LIFE: '살림', SOCIAL: '사람', BODY: '몸', MIND: '마음', EVENT: '사건' };
  const W = s => new Set(s.split(' '));
  // 효과 칸 하나가 어디에 속하는가
  const FX = {
    BATTLE: W('outer artPow resolve wpn wpnPlus real reversal scoutYY'),
    TRAINING: W('train artTrain ng enlight grow mastery deviate flowMul flow sungPlus ww inner capa gate break qiReq curve prodigy pillAbsorb insight idea enlTrig artRisk qi teach fiber fiberShift refine noLock pace fit nurtureAmp cap'),
    LIFE: W('career'), SOCIAL: W('bond align scoutFac'), BODY: W('age life death aging breath save bdcap bdg immune'), EVENT: W('event eventRate luck scout'),
  };
  // 판정과 세부 능력치는 이름마다 다르다. 한 이름이 둘에 들어갈 수 있다
  const WORD = {
    BATTLE: /^(검|도|창|봉|권|장|각|지|조|편|퇴)(·.*)?$|싸움|밤|혼자면|동료|반응|점혈|지법|무장 해제|기세|비무|명중|기습|간파|암습|매복|도주|위압|검로|거리감|투지|초동|반사|동체시력|살기|수싸움|수읽기|타격력|절삭력|폭발력|연속 동작|전술안|호신기|악력|완력|방출 제어|통증 내성|원수 상대|암기|병기|부상|독 저항|생사결|결단/,
    TRAINING: /이해|심법|학식|창안|훔쳐|비급|깨달음|구결|모방|기감|내력 순환|수련|주화입마|오성|근골|교습|심마|집중력/,
    LIFE: /장사|도박|기마|유람|무공 밖|생업|의술|손재주|정교|점술|관상|재산|노름|요리|승진|숙수|제작|감정|낚시|농사|길|물속|생존|굶주림|수레|배/,
    SOCIAL: /설득|가족|사문|가르치|짐승|영물|풍모|흥정|언변|통솔|처신|연정|스승 호감|비밀|실력 숨기기|위협|명성|호감|정보|잠입|성품|은신/,
    BODY: /병|부상|회복|독|취기|주독|참기|골강도|근막|지구력|폐활량|재생력|면역력|장기 강도|한서|출혈|하체력|체중|균형|유연|관절|체력|근력|순발|강골|지속|몸|금강불괴|흉터|경공|주력/,
    MIND: /의지|정신력|평정|심마|공포|설득당하지|투지|집중|심성|마음|지략/,
    EVENT: /기연|확률|사건/,
  };
  const OF = new Map();
  // 꼬리표를 정해진 차례로 돌려준다. 이유(why)를 함께 달면 색인에서 왜 거기 속하는지 보인다
  function why(t) {
    if (!t || !t.n) return {};
    if (OF.has(t)) return OF.get(t);
    const o = {}, put = (k, w) => { (o[k] = o[k] || []).includes(w) || o[k].push(w); }, fx = t.fx || {};
    for (const [k, v] of Object.entries(fx)) {
      for (const g in FX) if (FX[g].has(k)) put(g, k);
      if (/^(check|bd|stat|add|mult|mul|grow|cap|event)$/.test(k) && v && typeof v === 'object') for (const x of Object.keys(v)) for (const g in WORD) if (WORD[g].test(x)) put(g, x);
      if (k === 'immune' || k === 'special' || k === 'ban') for (const x of [].concat(v)) for (const g in WORD) if (WORD[g].test(String(typeof x === 'string' ? x : JSON.stringify(x)))) put(g, String(x));
    }
    const said = String(t.e || ''); // 효과 칸 없이 코드가 따로 읽는 특성은 적힌 말에서 읽는다
    if (!Object.keys(o).length) for (const g in WORD) if (WORD[g].test(said)) put(g, '설명');
    const B = G.BOUT;
    if (B && B.nature && Object.hasOwn(B.nature.NAT, t.n)) put('BATTLE', '싸움의 한순간');
    if (B && B.traitFight && B.traitFight(t.n)) put('BATTLE', '싸움이 이름으로 읽음');
    if (B && B.adept && B.adept.DEEPEN[t.n]) put('BATTLE', '겪은 싸움');
    OF.set(t, o); return o;
  }
  const KEYS = Object.keys(NAME), of = t => { const o = why(t); return KEYS.filter(k => o[k]); };
  // 싸움에서 그 특성이 하는 일 한 줄(있을 때만)
  const inFight = n => { const x = G.BOUT && G.BOUT.nature && Object.hasOwn(G.BOUT.nature.NAT, n) && G.BOUT.nature.NAT[n]; return x ? x.w[1] : ''; };
  LIFE.TAG = { NAME, KEYS, of, why, inFight, has: (t, k) => !!why(t)[k] };
})(typeof window !== 'undefined' ? window : globalThis);
