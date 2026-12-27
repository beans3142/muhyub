// 19단계: 하늘이 내린 재능. 새 재능 특성과 기존 체질의 효과 보강. 규칙: docs/phases/p19-talent.md
// src/data/cultivation/traits.js는 생성기(scripts/generators/gen_traits.js)가 다시 만들므로, 보강은 여기서 런타임에 덧붙인다.
// 새 효과 키(src/engine/cultivation/talent.js가 읽는다): breath(숨만 쉬어도 쌓이는 내공 배율), qiReq(돌파에 필요한 내공 배율), artTrain([{k|yy|g|all, mul}]),
//   flowMul, gate(관문 판정 +), noLock(무공 요구 조건 무시), idea(해마다 무공이 떠오를 확률), scout(고수가 찾아올 확률), teach(제자 성장 배율), insight(싸움 속 깨달음 배율), reversal(역전 +)
(function (G) {
const NEW = [
  { id: 'tal_master', n: '대종사의 자질', c: '재능', tier: '극품', good: 1, p: 2000, group: '대종사',
    e: '머릿속에서 무공이 떠오른다. 해마다 주무공이 더 깊어지고, 일류부터는 스스로 무공을 짓는다. 깨달음 ×1.4',
    fx: { idea: 0.25, enlight: { mul: 1.4 }, scout: 0.08, pace: 2 } },
  { id: 'tal_fight', n: '싸움의 천재', c: '재능', tier: '극품', good: 1, p: 20000, group: '싸움재능',
    e: '칼을 섞을수록 강해진다. 실전 ×2, 싸움 속 깨달음 두 배, 무위 ×1.15, 역전 +10%',
    fx: { real: { mul: 2 }, insight: 2, inner: { mul: 1.15 }, reversal: 0.1, pace: 1 } },
  { id: 'tal_teach', n: '교육의 천재', c: '재능', tier: '극품', good: 1, p: 20000, group: '교육재능',
    e: '가르치는 사람을 키운다. 제자의 경지가 오르는 속도 ×3, 가르치다 깨닫는다',
    fx: { teach: 3 } },
];
// 기존 체질 보강(효과를 덧붙이고 설명을 바꾼다)
const BOOST = {
  천무지체: { fx: { deviate: { mul: 0.1 }, pace: 3, train: { mul: 3 }, enlight: { mul: 3 }, enlTrig: true, breath: 4, flowMul: 2.5, gate: 40, break: 20, sungPlus: 4, noLock: true, refine: 0.35, idea: 0.08, scout: 0.3, save: 0.85 }, e: '하늘이 내린 몸. 숨만 쉬어도 내공이 쌓이고, 어떤 무공도 가리지 않으며 대충 배워도 스스로 다듬어 한 등급 위로 만든다. 열넷에 일류, 열여덟에 절정, 서른 전에 화경. 쉽게 죽지 않는다' },
  공령지체: { fx: { breath: 1.5, qiReq: 0.5, inner: { mul: 1.25 }, scout: 0.1 }, e: '천지의 기운을 끌어 쓴다. 숨만 쉬어도 내공(×1.5), 돌파에 필요한 내공 절반, 싸움에서 내공이 마르지 않는다(무위 ×1.25), 천인합일 관문 판정 +25' },
  태양지체: { fx: { artTrain: [{ yy: '양', mul: 1.8 }], scout: 0.1, scoutYY: '양' } },
  극양지체: { fx: { artTrain: [{ yy: '양', mul: 1.8 }], scout: 0.06, scoutYY: '양' } },
  순양지체: { fx: { artTrain: [{ yy: '양', mul: 1.8 }], scout: 0.06, scoutYY: '양' } },
  태음지체: { fx: { artTrain: [{ yy: '음', mul: 1.8 }], scout: 0.1, scoutYY: '음' } },
  극음지체: { fx: { artTrain: [{ yy: '음', mul: 1.8 }], scout: 0.06, scoutYY: '음' } },
  순음지체: { fx: { artTrain: [{ yy: '음', mul: 1.8 }], scout: 0.06, scoutYY: '음' } },
  음양지체: { fx: { artTrain: [{ yy: '음', mul: 1.6 }, { yy: '양', mul: 1.6 }], scout: 0.08 } },
  검골지체: { fx: { artTrain: [{ k: '검', mul: 2 }], scout: 0.06 } },
  삼재지체: { fx: { artTrain: [{ g: 0, mul: 2 }, { g: 1, mul: 2 }] } },
  신맥: { fx: { flowMul: 1.6 } },
  '임독 자연타통': { fx: { flowMul: 1.6, gate: 10 } },
  '기해(바다 같은 하단전)': { fx: { breath: 1.2 } },
  '열린 상단전': { fx: { gate: 15 } },
};
// 독·뇌 체질: 그 결의 무공 성취
Object.assign(BOOST, {
  백독지체: { fx: { artTrain: [{ k: '독공', mul: 1.8 }], fit: '독공' } },
  천독지체: { fx: { artTrain: [{ k: '독공', mul: 2 }], fit: '독공', scout: 0.05 } },
  만독지체: { fx: { artTrain: [{ k: '독공', mul: 2.5 }], fit: '독공', scout: 0.08 } },
  뇌령지체: { fx: { artTrain: [{ all: true, mul: 1.2 }], gate: 10 } },
});
for (const k of ['태양지체', '극양지체', '순양지체']) BOOST[k].fx.fit = '양';
for (const k of ['태음지체', '극음지체', '순음지체']) BOOST[k].fx.fit = '음';
BOOST.음양지체.fx.fit = '음양'; BOOST.검골지체.fx.fit = '검';
G.TALENT_NEW = NEW;
for (const t of NEW) if (G.TRAITS && !G.TRAITS.some(x => x.id === t.id)) G.TRAITS.push(t);
for (const t of G.TRAITS || []) {
  const b = BOOST[t.n]; if (!b || t._boost) continue;
  t._boost = true; t.fx = Object.assign({}, t.fx || {});
  for (const [k, v] of Object.entries(b.fx)) {
    if (k === 'train' && t.fx.train) t.fx.train = { mul: Math.max(t.fx.train.mul || 1, v.mul) };
    else if (k === 'inner' && t.fx.inner) t.fx.inner = { mul: Math.max(t.fx.inner.mul || 1, v.mul) };
    else t.fx[k] = v;
  }
  if (b.e) t.e = b.e;
}
// 극품 이상 이로운 체질은 그 자체로 비범한 몸이다: 숨만 쉬어도 조금씩 쌓이고(×1.2), 운용이 빨리 트인다(×1.3)
for (const t of G.TRAITS || []) {
  if (t.c !== '지체' || !['극품', '천품'].includes(t.tier) || t.good !== 1 || t._base) continue;
  t._base = true; t.fx = Object.assign({}, t.fx || {});
  if (!t.fx.breath) t.fx.breath = 1.2;
  if (!t.fx.flowMul) t.fx.flowMul = 1.3;
  if (!t.fx.scout) t.fx.scout = 0.04;
  if (!t.fx.save) t.fx.save = 0.3;
  if (!t.fx.sungPlus) t.fx.sungPlus = 1;
  if (!t.fx.pace) t.fx.pace = 2;
}
})(typeof window !== 'undefined' ? window : globalThis);
