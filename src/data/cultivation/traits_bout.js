// 싸우며 얻는 하위 특성(2026-12-15 사용자: "배울 점은 누구에게나 있다", "상대 특성의 하위 특성을 얻는 실마리").
// 상대가 지닌 단련 특성(철골·연골·양손잡이·매의 눈·실전형·외가의 재능)을 맞붙으며 보면 실마리가 하나 생긴다(src/combat/engine/bout.js edgeOf).
// 같은 특성의 실마리가 셋 쌓이면 그 아래 단계의 특성이 몸에 붙고, 여덟이 쌓이면(이류 이상) 본래의 특성에 닿는다.
// 아래 단계와 본래 특성은 같은 갈래(group)라서 본래 특성을 얻으면 아래 단계는 저절로 빠진다(src/engine/life.js gainTrait).
// 효과는 본래 특성의 사분의 일에서 삼분의 일 정도. traits_tune.js 뒤에 읽는다.
(function (G) {
  const LESSER = [
    { n: '단련된 뼈', of: '철골', c: '몸', e: '`cap{강골:+12}`. 여러 사람의 단단한 뼈를 보고 익힌 단련', fx: { cap: { 강골: 12 } } },
    { n: '풀린 관절', of: '연골', c: '몸', e: '`cap{유연:+10}`. 굳은 몸을 푸는 법을 보고 익혔다', fx: { cap: { 유연: 10 } } },
    { n: '반대 손 단련', of: '양손잡이', c: '소소', e: '쌍수 무공 `train ×1.06`. 놀려 두던 손을 쓰기 시작했다', fx: { artTrain: [{ nm: '이도|쌍|양손|좌우', mul: 1.06 }] } },
    { n: '매서운 눈', of: '매의 눈', c: '몸', e: '`cap{수읽기:+7}`, 암기·궁술 판정 +3', fx: { cap: { 수읽기: 7 }, check: { '암기·궁술': 3 } } },
    { n: '싸움 감각', of: '실전형', c: '재능', e: '`real{gain:×1.15}`, `grow{반응:×1.1, 수읽기:×1.1}`', fx: { real: { gain: { mul: 1.15 } }, grow: { 반응: { mul: 1.1 }, 수읽기: { mul: 1.1 } } } },
    { n: '다져진 몸', of: '외가의 재능', c: '재능', e: '`grow{근력:×1.1, 강골:×1.1}`', fx: { grow: { 근력: { mul: 1.1 }, 강골: { mul: 1.1 } } } },
  ];
  G.TRAITS_ACQ = G.TRAITS_ACQ || [];
  const all = [].concat(G.TRAITS || [], G.TRAITS_MINOR || [], G.TRAITS_ACQ);
  LESSER.forEach((t, i) => {
    const group = 'clue_' + t.of;
    if (!G.TRAITS_ACQ.some(x => x.n === t.n))
      G.TRAITS_ACQ.push({ id: 'cl_' + i, n: t.n, c: t.c, tier: '하품', good: 1, group, counter: `「${t.of}」의 실마리 셋`, check: '자동', e: t.e, fx: t.fx, lose: `「${t.of}」을 얻으면 그 안에 든다`, lesserOf: t.of });
    for (const u of all) if (u.n === t.of) u.group = u.group || group;
    // 본래 특성도 살면서 얻을 수 있게(src/engine/life.js acqTrait는 TRAITS_ACQ에서 찾는다). 태어날 때의 목록(TRAITS)은 그대로 둔다
    const up = all.find(u => u.n === t.of);
    if (up && !G.TRAITS_ACQ.some(x => x.n === t.of)) G.TRAITS_ACQ.push(Object.assign({}, up, { group: up.group, viaClue: 1 }));
  });
  // 실마리 → 특성 이름(bout.js가 쓴다): 셋이면 아래 단계, 여덟이면 본래 특성
  G.TRAIT_CLUE = Object.fromEntries(LESSER.map(t => [t.of, { lesser: t.n, full: t.of, groupOf: 'clue_' + t.of }]));
})(typeof window !== 'undefined' ? window : globalThis);
