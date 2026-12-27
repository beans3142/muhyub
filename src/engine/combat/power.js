// 통합 전투력·몸의 지표·무공 특성(2026-12-07, docs/p29-forms.md).
// 전투력: 싸움 판정에 쓰는 무위(src/engine/life.js wuwei, 경지 기준 BASEV)를 경지 사다리(삼류 10 · 화경 500만 · 현경 1억 · 생사경 1조)로 옮겨 보인다.
// 같은 경지 사이는 로그로 이어 붙여 순서가 바뀌지 않는다. 승패 계산은 원래 무위를 그대로 쓴다(균형이 흔들리지 않게).
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const I = () => LIFE._in;
const CP = LIFE.CP = {};
// 경지 사다리: 범인 · 삼류 · 이류 · 일류 · 절정 · 초절정 · 화경 · 현경 · 생사경
const LADDER = [3, 10, 50, 300, 3000, 50000, 5e6, 1e8, 1e12];
CP.LADDER = LADDER;
CP.toCP = function (w) {
  const B = LIFE.BASEV; if (!B || !(w > 0)) return 0;
  let r = 0; while (r < B.length - 2 && w >= B[r + 1]) r++;
  const t = Math.log(w / B[r]) / Math.log(B[r + 1] / B[r]);
  return LADDER[r] * Math.pow(LADDER[r + 1] / LADDER[r], t);
};
CP.of = P => CP.toCP(LIFE.wuwei(P));
CP.npc = n => CP.toCP(I().npcWuwei ? I().npcWuwei(n) : 0);
const UNITS = [[1e12, '조'], [1e8, '억'], [1e4, '만']];
CP.fmt = function (v) {
  if (!(v > 0)) return '0';
  for (const [u, n] of UNITS) if (v >= u) { const x = v / u; return (x >= 100 ? Math.round(x).toLocaleString() : x.toFixed(x >= 10 ? 0 : 1).replace(/\.0$/, '')) + n; }
  return v >= 100 ? Math.round(v).toLocaleString() : v >= 10 ? v.toFixed(0) : v.toFixed(1);
};

// 내역: 경지 × 무학 × 내공 × 내실 × 몸(외물) × 부상 × 그 밖. 무위에 곱해지는 값이 무엇을 받치고 무엇을 깎는지 말로 보인다(화면 글에 숫자를 쓰지 않는다)
const mulWord = v => v >= 3 ? '몇 곱절로 키운다' : v >= 1.5 ? '크게 받친다' : v >= 1.05 ? '받친다' : v >= 0.95 ? '제 몫을 한다' : v >= 0.7 ? '조금 모자란다' : v >= 0.4 ? '깎는다' : '크게 깎는다';
CP.parts = function (P) {
  LIFE.wuwei(P); const w = P._ww; if (!w) return [];
  const m = I().mainArt(P);
  return [
    ['경지', `${I().REALMS[P.realm]}${P.realm >= 4 ? ' ' + LIFE.STAGES[P.stage] : ''}`, mulWord(w.st)],
    ['무학', m ? `「${m.def.n}」 ${I().sungTxt(m)}` : '무공 없음', mulWord(w.mh)],
    ['내공', LIFE.qiWords ? LIFE.qiWords(P).split(' · ')[0] : '', mulWord(w.ng)],
    ['내실', '기운의 맑기·운용·실전', mulWord(w.nae)],
    ['몸(외물)', '몸을 쓰는 품과 병기', mulWord(w.ext)],
    ...(w.wm < 0.999 ? [['부상', '', mulWord(w.wm)]] : []),
    ...(w.sq != null && w.sq < 0.999 ? [['경지의 벽', '경지 안에서 쌓은 것은 한 경지를 다 넘지 못한다', mulWord(w.sq)]] : []),
    ...(Math.abs(w.my * w.eg - 1) > 0.005 ? [['묘리·경지 밖의 힘', '', mulWord(w.my * w.eg)]] : []),
  ];
};

// ---------- 몸의 지표 ----------
// 스탯은 경지 배율까지 친 실제의 크기를 말로 보인다. 말은 「정·기·신」 칸과 같은 곳(LIFE.bodyView)에서 온다
const axWord = v => v > 100 ? '끝을 넘었다' : v >= 85 ? '끝에 가깝다' : v >= 60 ? '깊이 닦았다' : v >= 35 ? '절반쯤 닦았다' : v >= 12 ? '닦기 시작했다' : '아직 얕다';
CP.body = function (P) {
  const W = LIFE.W, wp = W ? W.GROUPS.map(g => [g, W.val(P, g)]).filter(x => x[1] >= 1) : [];
  return {
    stats: LIFE.bodyView(P).map(x => ({ b: x.b, l: x.subs.map(u => ({ s: u.s, w: u.word, born: u.born })) })),
    rows: [
      ['근섬유', LIFE.fiberText ? LIFE.fiberText(P) : '', ''],
      ['단전', LIFE.qiWords ? LIFE.qiWords(P) : '', ''],
      ['기 운용', LIFE.flowWords ? LIFE.flowWords(P) : '', ''],
      ['실전', LIFE.realWords ? LIFE.realWords(P) : '', ''],
      // 정·기·신(src/engine/events/edge.js EG.axes)은 경지 안에서 얼마나 닦았는지(백이 끝)다
      ...(LIFE.EG ? [(() => { const a = LIFE.EG.axes(P); return ['정·기·신', ['정', '기', '신'].map(k => `${k} ${axWord(a[k])}`).join(' · '), '']; })()] : []),
      ['깨달음', LIFE.enlName ? LIFE.enlName(P) : '', ''],
      ...(wp.length ? [['병기술', wp.map(([g, v]) => `${g} ${W.lvName(v)}`).join(' · '), '']] : []),
    ],
  };
};

// ---------- 무공 특성 ----------
// 무공 하나를 대성하면 그 갈래의 결이 몸에 남는다(특성). 공격 무공은 싸움 판정과 무위를 조금, 경신·외공·심법은 제 쓰임새를
const T = (id, n, e, fx, how) => ({ id: 'fm_' + id, n, e, fx, how, lose: '-', tier: '후천', c: '후천', good: 1, group: 'fm_' + id });
const ART_T = {
  검법: T('sword', '검로가 보인다', '검을 대성했다. 싸움 판정 +3, 무위 ×1.03', { check: { 싸움: 3 }, ww: { mul: 1.03 } }, '검법 하나를 대성'),
  도법: T('blade', '칼에 무게가 실린다', '도를 대성했다. 싸움 판정 +3, 무위 ×1.03', { check: { 싸움: 3 }, ww: { mul: 1.03 } }, '도법 하나를 대성'),
  부법: T('axe', '도끼가 산을 쪼갠다', '부법을 대성했다. 싸움 판정 +3, 무위 ×1.03', { check: { 싸움: 3 }, ww: { mul: 1.03 } }, '부법 하나를 대성'),
  권법: T('fist', '주먹에 뜻이 실린다', '권을 대성했다. 싸움 판정 +3, 무위 ×1.03', { check: { 싸움: 3 }, ww: { mul: 1.03 } }, '권법 하나를 대성'),
  장법: T('palm', '장력이 깊다', '장을 대성했다. 싸움 판정 +3, 무위 ×1.03', { check: { 싸움: 3 }, ww: { mul: 1.03 } }, '장법 하나를 대성'),
  지법: T('finger', '손끝이 혈을 찾는다', '지법을 대성했다. 싸움 판정 +3, 점혈 판정 +8', { check: { 싸움: 3, 점혈: 8 } }, '지법 하나를 대성'),
  조법: T('claw', '잡으면 놓지 않는다', '조법을 대성했다. 싸움 판정 +3, 제압 판정 +8', { check: { 싸움: 3, 제압: 8 } }, '조법 하나를 대성'),
  각법: T('kick', '다리가 채찍 같다', '각법을 대성했다. 싸움 판정 +3, 순발 판정 +5', { check: { 싸움: 3, 순발: 5 } }, '각법 하나를 대성'),
  퇴법: T('kick2', '다리가 채찍 같다', '퇴법을 대성했다. 싸움 판정 +3, 순발 판정 +5', { check: { 싸움: 3, 순발: 5 } }, '퇴법 하나를 대성'),
  창법: T('spear', '창끝이 살아 있다', '창을 대성했다. 싸움 판정 +3, 무위 ×1.03', { check: { 싸움: 3 }, ww: { mul: 1.03 } }, '창법 하나를 대성'),
  봉법: T('staff', '봉이 바람을 가른다', '봉을 대성했다. 싸움 판정 +3, 여럿을 상대할 때 +5', { check: { 싸움: 3, 난전: 5 } }, '봉법 하나를 대성'),
  편법: T('whip', '채찍이 뱀 같다', '편법을 대성했다. 싸움 판정 +3, 무장 해제 +8', { check: { 싸움: 3, 무장: 8 } }, '편법 하나를 대성'),
  암기술: T('dart', '던지면 빗나가지 않는다', '암기를 대성했다. 싸움 판정 +2, 사냥 판정 +8', { check: { 싸움: 2, 사냥: 8 } }, '암기술 하나를 대성'),
  보법: T('step', '바람의 걸음', '보법을 대성했다. 도주 +10, 순발 판정 +5', { check: { 도주: 10, 순발: 5 } }, '보법 하나를 대성'),
  신법: T('body', '그림자 같은 몸놀림', '신법을 대성했다. 도주 +8, 반응 판정 +5', { check: { 도주: 8, 반응: 5 } }, '신법 하나를 대성'),
  경공: T('flight', '발이 땅에 닿지 않는다', '경공을 대성했다. 도주 +12, 지속 판정 +5', { check: { 도주: 12, 지속: 5 } }, '경공 하나를 대성'),
  외공: T('iron', '쇠 같은 몸', '외공을 대성했다. 부상 판정 +10', { check: { 부상: 10 } }, '외공 하나를 대성'),
  심법: T('heart', '기운이 맑게 돈다', '심법을 대성했다. 정신력 판정 +5, 운기 판정 +8', { check: { 정신력: 5, 운기: 8 } }, '심법 하나를 마지막 층까지'),
  진법: T('array', '진의 이치를 꿴다', '진법을 대성했다. 지략 판정 +6', { check: { 지략: 6 } }, '진법 하나를 대성'),
  독공: T('poison', '독이 손에 붙는다', '독공을 대성했다. 독 판정 +8', { check: { 독: 8 } }, '독공 하나를 대성'),
  음공: T('sound', '소리에 기운이 실린다', '음공을 대성했다. 위협 판정 +8', { check: { 위협: 8 } }, '음공 하나를 대성'),
};
G.TRAITS_LIFE = G.TRAITS_LIFE || [];
for (const t of Object.values(ART_T)) if (!G.TRAITS_LIFE.some(x => x.n === t.n)) G.TRAITS_LIFE.push(t);
// 대성에 이르면 부른다(src/engine/cultivation/forms.js onSung)
CP.onMaster = function (P, a) {
  const fam = LIFE.FM ? LIFE.FM.famOf(a.def).fam : null, t = fam && ART_T[fam];
  if (!t || I().hasTrait(P, t.n)) return;
  I().gainTrait(P, t.n, `「${a.def.n}」${I().J(a.def.n, '을를').slice(-1)} 대성하고`);
};

// ---------- 화면 ----------
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
CP.html = function (P) {
  const parts = CP.parts(P), b = CP.body(P), GA = LIFE.GA;
  return `<details class="cp"${GA ? ' open' : ''}><summary><span>무위</span><b>${esc(GA ? GA.tile(P) : I().REALMS[P.realm])}</b>${GA ? '' : '<small>내역·몸의 지표</small>'}</summary>${GA ? GA.html(P) : ''}
  <details class="cp-x"><summary>무위의 내역 <small>무엇이 받치고 무엇이 모자란가</small></summary>
  <div class="cp-p">${parts.map(([k, v, m]) => `<span>${esc(k)}</span><i>${esc(v)}</i><b>${esc(m)}</b>`).join('')}</div>
  <div class="cp-b">${b.stats.map(g => `<div><small>${g.b}</small>${g.l.map(x => `<span data-tip="${esc(`경지를 빼고 보면 ${x.born}`)}">${x.s} <b>${esc(x.w)}</b></span>`).join('')}</div>`).join('')}</div>
  <div class="cp-p">${b.rows.map(([k, v, m]) => `<span>${esc(k)}</span><i>${esc(v)}</i><b>${esc(m)}</b>`).join('')}</div></details></details>`;
};
})(typeof window !== 'undefined' ? window : globalThis);
