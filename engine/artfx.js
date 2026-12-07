// 무공 데이터의 효과를 엔진에 잇는다(2026-12-06). 데이터(data/arts.js)에 있던 칸들:
//   fx 특수효과 18종(docs/p3-arts.md 5장), uq 고유 효과 19종(9-4), syn 상성 짝(9-2), eff 갈래 배율(4-1), my 묘리(4갈래 상성으로),
//   mv 초식 수(slow 성취 ×0.9, peak 대성 ×1.2), st 신공 고유 단계(3-3), cost 내공 소모(긴 싸움)
// 경지 표지(docs/p1-combat.md 4-5, docs/p2-traits-realms.md 1-5): 기 발현 7단계(검기·검사·검강·이기어검·심검…)와
//   두 단계 차이의 병기 무시·병기 파괴, 절정의 범병 파괴, 초절정의 암습 간파, 회광반조(죽을 고비의 마지막 힘)
// 극품 영약의 부효과(docs/p3-arts.md 8-3): 사망 면제·임독양맥·수명·단전 확장·평생 축기 배율
// life.js는 짧은 연결만 둔다: wuwei(ngTerm·bodyAdd), muhak(muhakMul), fight(pre·post·end·hoegwang), hurtMe(hurtLv), die(save), 성취(trainMul·year), 영약(pillSide)
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const I = () => LIFE._in;
const AF = LIFE.AF = {};
AF.off = false; // 측정용: true면 모든 효과를 끈다(전후 비교)
if (LIFE.ACHS) for (const a of ['기 발출', '회광반조']) if (!LIFE.ACHS.includes(a)) LIFE.ACHS.push(a);
AF.stats = {};  // 측정용: 효과가 몇 번 걸렸나
const tally = k => { AF.stats[k] = (AF.stats[k] || 0) + 1; };
const GM = [0.5, 0.75, 1, 1.25, 1.5, 1.75];
const ROLES = a => a.def.roles || [a.def.role];
const ok = a => !!(a && a.def && !a.lock);
const s12 = a => I().s12(a);
const pj = (w, p) => I().J(String(w), p).slice(String(w).length); // 조사만

// ---------- 무공 고르기 ----------
function bestOf(P, role) {
  const i = I(); const l = P.arts.filter(a => ok(a) && (ROLES(a).includes(role) || uqRoles(a).includes(role)));
  return l.sort((x, y) => i.gIdx(y.def.g) - i.gIdx(x.def.g) || y.sung - x.sung)[0] || null;
}
// 고유 효과(uq)는 정해진 성에 열린다(신공 4구간 10성, 절학 셋은 극성)
const uqOn = a => !!(ok(a) && a.def.uq && s12(a) >= (a.def.uq.at || 10) - 0.01);
const uqK = a => (uqOn(a) ? a.def.uq.k : null) || {};
function uqRoles(a) { return uqOn(a) && a.def.uq.k.roles ? a.def.uq.k.roles : []; }
AF.extraRole = (a, role) => !AF.off && !!a.def.uq && uqRoles(a).includes(role);
// 싸움에 실리는 무공들: 주무공(전부), 심법, 경신, 방어
function inUse(P) {
  const m = P.useArt || I().mainArt(P), h = I().heartArt(P), sh = bestOf(P, '경신'), df = bestOf(P, '방어');
  return { m: ok(m) ? m : null, h: ok(h) ? h : null, sh, df, all: [m, h, sh, df].filter((a, j, l) => ok(a) && l.indexOf(a) === j) };
}
// 효과의 세기: 등급(삼류 0.5 … 신공 1.75) × 성취(0.4~1)
const strOf = a => GM[I().gIdx(a.def.g)] * (0.4 + 0.6 * Math.min(1, s12(a) / 12));

// ---------- 기 발현 단계(1단계 4-5) ----------
// [경지, 경지 안 단계, 운용]
const QI_ROWS = [[2, 0, 20], [3, 0, 35], [4, 0, 50], [4, 2, 60], [5, 0, 70], [6, 0, 85], [7, 0, 95]];
const QI_NAME = {
  검: ['내력 실기', '기 두르기', '검기(劍氣)', '검사(劍絲)', '검강(劍罡)', '이기어검(以氣御劍)', '심검(心劍)'],
  도: ['내력 실기', '기 두르기', '도기(刀氣)', '도사(刀絲)', '도강(刀罡)', '이기어도(以氣御刀)', '심도(心刀)'],
  손: ['내력 실기', '기 두르기', '권기·장풍(拳氣·掌風)', '지풍(指風)', '권강(拳罡)', '허공섭물(虛空攝物)', '무형지기(無形之氣)'],
  독: ['내력 실기', '기 두르기', '독기(毒氣)', '독사(毒絲)', '독강(毒罡)', '독무(毒霧)', '무형지독(無形之毒)'],
  음: ['내력 실기', '기 두르기', '음파(音波)', '음사(音絲)', '음강(音罡)', '천음(天音)', '무음(無音)'],
};
const qiKind = k => /검/.test(k || '') ? '검' : /도|부/.test(k || '') ? '도' : /독/.test(k || '') ? '독' : /음공/.test(k || '') ? '음' : /창|봉|편|암기/.test(k || '') ? '검' : '손';
const toolW = k => /검/.test(k || '') ? '검' : /도|부/.test(k || '') ? '칼' : /창/.test(k || '') ? '창' : /봉|편/.test(k || '') ? '봉' : /암기/.test(k || '') ? '비도' : '손';
// 한 단계 앞당김: 검골지체(검 계열), 신공 삼경(7성·7층)
function qiEarly(P) {
  const i = I(), m = i.mainArt(P);
  if (i.hasTrait(P, '검골지체') && m && /검/.test(m.def.k)) return true;
  return P.arts.some(a => ok(a) && a.def.st && s12(a) >= 7);
}
AF.qiStage = function (P) {
  if (!P || P.realm < 2) return 0;
  const count = early => { let k = 0; for (const [r, st, f] of QI_ROWS) { const rr = early ? r - 1 : r, reach = P.realm > rr || (P.realm === rr && P.stage >= (early ? 0 : st)); if (!reach || (P.flow || 0) < f * (early ? 0.9 : 1)) break; k++; } return k; };
  const k = count(false);
  return qiEarly(P) ? Math.min(k + 1, count(true)) : k; // 앞당김은 한 단계까지
};
AF.qiStageN = n => !n || !n.realm ? 0 : [0, 0, 1, 2, 3, 5, 6, 7, 7][n.realm] + (n.realm === 4 && n.stage === 2 ? 1 : 0);
AF.qiName = function (P, k) { const m = I().mainArt(P); return k > 0 ? QI_NAME[qiKind(m && m.def.k)][k - 1] : ''; };
const QI_LINE = [null,
  (t, nm) => `초식에 처음으로 내력이 실렸다. 같은 ${t}인데 무게가 달랐다 — 기 발현, ${nm}.`,
  (t, nm) => `${t}에 기운을 두를 수 있게 되었다. ${t === '손' ? '손끝' : '날'}이 희미하게 떨며 울었다 — 기 발현, ${nm}.`,
  (t, nm) => `${t} 끝에서 기운이 뻗어 나갔다. 닿지도 않은 나뭇가지가 잘려 떨어졌다 — <b>${nm}</b>.`,
  (t, nm) => `뻗어 나가던 기운이 실처럼 가늘게 모였다. 한 자 밖의 촛불 심지만 잘렸다 — <b>${nm}</b>.`,
  (t, nm) => `기운이 눈에 보이게 굳었다. ${t} 위로 한 자 남짓한 빛이 섰다. 아직 오래 붙들지는 못한다 — <b>${nm}</b>.`,
  (t, nm) => `강기가 뜻대로 늘고 줄었다. ${t === '손' ? '손을 떠난 기운이 멀리 놓인 찻잔을 들어 올렸다' : `손을 떠난 ${t}${pj(t, '이가')} 허공에서 멈췄다`} — <b>${nm}</b>.`,
  (t, nm) => `${t}${pj(t, '을를')} 들지 않았다. 뜻이 닿는 곳이 곧 베이는 곳이었다 — <b>${nm}</b>.`,
];

// ---------- 무위에 실리는 것 ----------
// 무학: 상성 짝(syn), 신공 이경(속성 발현)
AF.muhakMul = function (P, m, h) {
  if (AF.off || !m) return 1;
  let v = 1, syn = 1;
  for (const a of [m, h]) if (ok(a) && a.def.syn) for (const s of a.def.syn) {
    const b = P.arts.find(x => ok(x) && x.def.n === s.w); if (!b) continue;
    if (a !== m && b !== m) continue; // 짝의 한쪽은 지금 쓰는 무공이어야 한다
    const lo = Math.min(s12(a), s12(b)); if (lo < 9) continue;
    syn = Math.max(syn, 1 + (s.mul - 1) * (lo >= 12 ? 1 : 0.5));
  }
  v *= syn;
  if ([m, h].some(a => ok(a) && a.def.st && s12(a) >= 4)) v *= 1.03; // 신공 이경: 속성이 드러난다
  if (m.tm) v *= 1 + 0.03 * m.tm; // 실전으로 다듬은 무공: 몸에 맞게 고친 손속(engine/muhak.js, T26)
  return v;
};
// 내공 항: 타구봉법은 1 아래를 1로, 밀종대수인은 한 번 더(^0.5)
AF.ngTerm = function (P, ng) {
  if (AF.off || !P.arts.some(a => a.def.uq)) return ng;
  const m = I().mainArt(P), k = m ? uqK(m) : {};
  if (k.ngFloor) ng = Math.max(k.ngFloor, ng);
  if (k.ngAgain) ng *= Math.pow(ng, k.ngAgain);
  return ng;
};
// 몸 항: 주무공 이름의 음절이 주는 갈래 배율(eff). 그 갈래 가중치만큼 몸 항에 더한다
const BR5 = ['힘', '속도', '맷집', '기술', '지능'];
AF.bodyAdd = function (P, m, w) {
  if (AF.off || !m || !m.def.eff) return 0;
  const i = I(); let add = 0;
  BR5.forEach((b, j) => { const e = m.def.eff[b]; if (e && w[j]) add += w[j] * (e - 1) * (i.baseOf ? branchOf(P, b) : 100) / 150; });
  return add;
};
function branchOf(P, b) { const L = { 힘: ['근력', '근질', '발경'], 속도: ['순발', '지속', '반응'], 맷집: ['체력', '강골', '회복'], 기술: ['정교', '유연', '수읽기'], 지능: ['이해', '지략', '학식'] }[b]; return L.reduce((x, s) => x + I().baseOf(P, s), 0) / 3; }

// ---------- 수련 ----------
// 초식 수가 많으면 더디다(slow), 타구봉법은 ×0.6, 계보 승계 뒤 앞 무공의 성에 닿을 때까지 ×1.5(3단계 9-2)
AF.trainMul = function (P, a) {
  if (AF.off) return 1;
  let v = a.def.slow || 1;
  if (a.def.uq && a.def.uq.k.train) v *= a.def.uq.k.train;
  if (a.carry && s12(a) < a.carry) v *= 1.5;
  return v;
};
AF.onLearn = function (P, a) { // 계보 승계로 시작했으면 따라잡을 자리를 적어 둔다
  const prev = P.arts.find(b => b !== a && b.def.nx && b.def.nx.includes(a.def.n));
  if (prev && a.sung > 0) a.carry = s12(prev);
};

// 해마다: 신공 고유 단계, 고유 효과가 열림, 기 발현 단계가 오름, 영약의 평생 효과
const ST_LINE = { '운기 안정': '기운이 한 줄기로 고요히 돈다. 주화입마의 걱정이 줄었다', '속성 발현': '무공의 성질이 기운에 드러나기 시작했다', '기 발현 한 단계 앞당김': '기운을 밖으로 내는 길이 남보다 한 걸음 먼저 열렸다', '고유 특수효과': '이 무공만의 묘용이 손에 잡혔다', '신체 변화': '몸이 무공을 따라 바뀌었다' };
AF.year = function (P) {
  if (AF.off || !P.alive) return;
  const i = I(), f = P.flags;
  for (const a of P.arts) {
    if (!ok(a)) continue;
    const s = s12(a), d = a.def;
    if (d.st) for (const [j, st] of d.st.entries()) {
      const lo = (st.layer || st.sung)[0] * 12 / i.artMax(d); const key = 'st' + j;
      if (s + 0.01 >= lo && !(a.stSeen || (a.stSeen = {}))[key]) {
        a.stSeen[key] = P.year; tally('st');
        if (j > 0) i.say(P, `「${d.n}」 — <b>${st.n}</b>. ${ST_LINE[st.fx] || ''}.`, j >= 3 ? 'big' : 'art');
        if (st.fx === '신체 변화') { const t = /외공|권|장/.test(d.k) || /금강/.test(d.n) ? '도검불침' : '금강불괴'; if (i.gainTrait(P, t, `「${d.n}」 극경에 이르러 몸이 바뀌었다.`)) tally('st신체'); }
      }
    }
    if (uqOn(a) && !(a.uqSeen)) {
      a.uqSeen = P.year; const k = d.uq.k; tally('uq:' + d.n);
      if (k.grant && i.gainTrait(P, k.grant, `「${d.n}」${pj(d.n, '이가')} 극에 이르렀다.`)) { /* 금강불괴 */ }
      if (k.cure) for (const c of k.cure) for (const t of P.traits.filter(t => t.n.includes(c.replace(' 후유증', '')) || t.n === c).map(t => t.n)) i.loseTrait(P, t, `「${d.n}」의 기운이 몸 구석구석을 고쳐 놓았다.`);
      if (!k.grant && !k.cure) i.say(P, `「${d.n}」의 깊은 곳이 열렸다. 이 무공만의 묘용이 손에 잡혔다.`, 'big');
    }
    // 역근경: 층마다 근골 +1(최대 +12)
    if (uqOn(a) && d.uq.k.statPerLayer) { const got = a.layerGot || 0, want = Math.min(d.uq.k.statPerLayer.max || 12, Math.floor(a.sung)); if (want > got) { i.aptUp(P, '근골', want - got); a.layerGot = want; } }
    // 혈영대법: 해마다 성향 −2
    if (uqOn(a) && d.uq.k.align) P.align = Math.max(-100, P.align + d.uq.k.align);
  }
  // 기 발현 단계
  const q = AF.qiStage(P);
  if (q > (f.qiSt || 0)) {
    const m = i.mainArt(P), t = toolW(m && m.def.k), from = f.qiSt || 0; f.qiSt = q; tally('qi' + q);
    // 한 해에 여러 단계가 열리면 가장 높은 것만 적는다
    if (q >= 1 && P.age >= 12) { i.say(P, QI_LINE[q](t, AF.qiName(P, q)), q >= 3 ? 'big' : 'art'); if (q >= 3) P.events.push(`${P.age}세에 ${AF.qiName(P, q).replace(/\(.*\)/, '')}${pj(AF.qiName(P, q).replace(/\(.*\)/, ''), '을를')} 처음 냈다`); }
    if (from < 3 && q >= 3) i.addAch(P, '기 발출');
  }
};

// ---------- 싸움 ----------
// 상대가 무엇을 쓰는가(이름·소속으로 짐작)
const FOE_KIND = { 암기: /암기|비도|당가|자객|살수|표창/, 창: /창|군|장수|병사|기마/, 봉: /봉|개방|걸개|승병|소림/ };
const foeYang = n => /화산|곤륜|양|열|화|태양|불/.test((n.role || '') + (n.org || ''));
const foeDemon = n => n.t === '마' || /마교|혈교|마두|마인|천마|혈마/.test((n.role || '') + (n.org || ''));
const COST = { 낮음: 0.3, 보통: 0.6, 높음: 1, 극심: 1.5 };
// 효과가 걸린 사실은 가끔 한 줄로만 남긴다(한 싸움에 한 줄)
const FX_LINE = {
  둔화: (n, a) => `「${a}」의 기운이 ${n}의 다리에 엉겨 붙었다. 몸놀림이 눈에 띄게 굼떠졌다.`,
  동결: (n, a) => `「${a}」의 한기가 ${n}의 팔다리를 얼렸다. 칼끝에 서리가 맺혔다.`,
  화상: (n, a) => `「${a}」${pj(a, '이가')} 스친 자리마다 살이 익었다. ${I().J(n, '이가')} 이를 악물었다.`,
  마비: (n, a) => `「${a}」의 기운이 경맥을 타고 들어가자 ${n}의 팔이 저려 칼끝이 떨렸다.`,
  중독: (n, a) => `「${a}」에 실린 독이 ${n}의 핏줄로 스며들었다. 입술이 검게 변했다.`,
  출혈: (n) => `${n}의 상처에서 피가 멎지 않는다. 발밑이 붉게 젖어 갔다.`,
  파갑: (n, a) => `「${a}」${pj(a, '이가')} ${n}의 호신기를 뚫고 들어갔다.`,
  탈혼: (n) => `${n}의 눈빛이 한순간 흐려졌다. 넋이 나간 듯 손이 멈췄다.`,
  위압: (n) => `${I().J(n, '이가')} 내 기세에 눌려 한 걸음 물러섰다. 칼을 쥔 손이 떨렸다.`,
  환영: (n, a) => `「${a}」의 잔상이 겹겹이 남았다. ${n}의 칼이 헛것을 베었다.`,
  회피: (n) => `${n}의 칼이 옷깃만 스치고 지나갔다.`,
  선수: (n) => `${n}보다 반 박자 먼저 칼이 나갔다.`,
  일격: (n, a) => `첫 수에 모든 것을 실었다. 「${a}」의 한 수가 ${n}의 가슴팍을 갈랐다.`,
  연환: (n, a) => `「${a}」의 초식이 끊이지 않고 이어졌다. ${I().J(n, '이가')} 숨 돌릴 틈이 없었다.`,
};
const B_FX = { 둔화: 0.05, 동결: 0.08, 화상: 0.04, 마비: 0.05, 중독: 0.06, 출혈: 0.03, 파갑: 0.03, 탈혼: 0.05, 위압: 0.06 };
const A_FX = { 환영: 0.04, 회피: 0.03, 선수: 0.03, 연환: 0.02 };
// 싸움 전: 내 무위 배율 a, 상대 무위 배율 b, 기울기 tilt, 도주 보정 flee
AF.pre = function (P, n, opts, res) {
  if (AF.off) return null;
  const i = I(), u = inUse(P), ctx = { a: 1, b: 1, tilt: 1, flee: 0, deathMul: 1, landed: [], post: {}, said: false, n, res, my: AF.qiStage(P), foe: AF.qiStageN(n) };
  if (!u.m && !u.h) { foeSide(P, n, ctx, u, opts); ctx.a = Math.max(0.8, ctx.a); ctx.b = Math.min(1.25, ctx.b); P._af = ctx; return ctx; }
  // 특수효과: 주무공은 온전히, 심법은 0.6, 경신·방어는 0.8
  const fxs = [];
  for (const [a, w] of [[u.m, 1], [u.h, 0.6], [u.sh, 0.8], [u.df, 0.8]]) if (a) {
    const k = uqK(a), list = (a.def.fx || []).concat(k.fx || []);
    for (let f of list) { if (f === '상극면제') continue; if (f === '둔화' && P.arts.some(x => uqK(x).fxSwap)) f = '동결'; fxs.push({ f, s: strOf(a) * w * ((k.fxMul && k.fxMul[f]) || 1), art: a.def.n }); }
  }
  // 상대가 강할수록 외물 쪽 효과는 덜 먹힌다
  const gap = Math.max(0, (n.realm || 0) - P.realm), resist = Math.pow(0.65, gap) * ((n.realm || 0) >= 6 ? 0.6 : (n.realm || 0) >= 4 ? 0.8 : 1);
  const poisonSure = P.arts.some(x => uqK(x).poisonSure) && P.arts.some(x => ok(x) && x.def.k === '독공');
  for (const x of fxs) {
    if (x.f === '위압' && (n.realm || 0) > P.realm - (uqK(u.m || {}).firstStrike ? 0 : 1)) continue;
    if (x.f === '탈혼' && (n.realm || 0) > P.realm + 1) continue;
    if (x.f === '일격' && P.R() > 0.35) continue;
    const land = (x.f === '중독' && poisonSure) || P.R() < Math.min(0.85, 0.25 + 0.4 * x.s) * (B_FX[x.f] ? resist : 1);
    if (!land) continue;
    if (B_FX[x.f]) ctx.b *= 1 - B_FX[x.f] * Math.min(1.75, x.s);
    else if (A_FX[x.f]) ctx.a *= 1 + A_FX[x.f] * Math.min(1.75, x.s);
    else if (x.f === '일격') ctx.a *= 1 + 0.08 * Math.min(1.75, x.s);
    if (x.f === '회피') ctx.flee += 10;
    if (x.f === '마비') ctx.flee += 10;
    ctx.landed.push(x); tally('fx:' + x.f);
  }
  // 고유 효과(9-4)
  for (const a of u.all) {
    const k = uqK(a); if (!Object.keys(k).length) continue; const role = (n.role || '') + (n.org || '');
    let hit = false;
    if (k.vsKind) for (const [kk, mul] of Object.entries(k.vsKind)) if (FOE_KIND[kk] && FOE_KIND[kk].test(role)) { ctx.a *= mul; hit = true; }
    if (k.vsNotYang && !foeYang(n)) { ctx.a *= k.vsNotYang; hit = true; }
    if (k.vsYy && k.vsYy.양 && foeYang(n)) { ctx.a *= k.vsYy.양; hit = true; }
    if (k.vsTag && foeDemon(n)) { ctx.a *= k.vsTag.마공 || 1; hit = true; }
    if (k.vsMy && n.sty === '강') { ctx.a *= Math.max(...Object.values(k.vsMy)); hit = true; }
    if (k.vsHigherFirst && (n.realm || 0) > P.realm) { ctx.a *= 1 + (k.vsHigherFirst - 1) * 0.5; ctx.tilt *= k.slopeVsHigher || 1; hit = true; }
    if (k.firstStrike && P.R() < 0.35) { ctx.a *= 1 + (k.firstStrike - 1) * 0.6; hit = true; }
    if (k.perRound) { ctx.a *= opts.lethal ? Math.min(k.perRoundMax || 1.15, Math.pow(k.perRound, 4)) : Math.pow(k.perRound, 2); hit = true; }
    if (k.stealStance && opts.lethal && n.t && /사|마/.test(n.t)) { ctx.a *= 1.08; hit = true; }
    if (k.noStanceFoe && (n.realm || 0) <= P.realm) { ctx.a *= 1.05; hit = true; }
    if (k.flee) ctx.flee += k.flee;
    if (hit) tally('uqfight:' + a.def.n);
  }
  // 내공 소모(cost): 목숨을 건 긴 싸움에서 내공이 모자라면 초식이 무뎌진다. 태극신공은 ×0.6
  if (u.m && opts.lethal && u.m.def.cost) {
    const lc = P.arts.reduce((x, a) => x * (uqK(a).longCost || 1), 1) * (i.hasTrait(P, '철인') ? 0.85 : 1) * (i.hasTrait(P, '천리마') ? 0.9 : 1) * (i.hasTrait(P, '천인합일') ? 0 : 1), need = (COST[u.m.def.cost] || 0.6) * lc * 1.2;
    const have = i.effQi(P) / Math.max(1, i.REQQI[P.realm] || 1);
    if (have < need) { ctx.a *= 1 - 0.08 * Math.min(1, (need - have) / need); ctx.post.dry = true; tally('cost'); }
  }
  // 기 발현이 두 단계 넘게 앞서면 상대의 병기가 내 기를 뚫지 못한다
  if (ctx.my >= ctx.foe + 2 && ctx.my >= 3) tally('qiOver');
  foeSide(P, n, ctx, u, opts); // 상대의 무공 특수효과·점혈·거리(2026-12-07)
  ctx.a = Math.max(0.8, Math.min(1.3, ctx.a)); ctx.b = Math.max(0.8, Math.min(1.25, ctx.b));
  ctx.m = u.m; P._af = ctx;
  return ctx;
};
// 장면 싸움의 흐름(scene.js trueP)에 쓰는 가늠: 주사위 없이 상대에 따라 정해지는 고유 효과만
AF.sceneMul = function (P, n) {
  if (AF.off || !n) return 1;
  let v = 1; const role = (n.role || '') + (n.org || '');
  for (const a of inUse(P).all) { const k = uqK(a);
    if (k.vsKind) for (const [kk, mul] of Object.entries(k.vsKind)) if (FOE_KIND[kk] && FOE_KIND[kk].test(role)) v *= mul;
    if (k.vsNotYang && !foeYang(n)) v *= k.vsNotYang;
    if (k.vsYy && k.vsYy.양 && foeYang(n)) v *= k.vsYy.양;
    if (k.vsTag && foeDemon(n)) v *= k.vsTag.마공 || 1;
    if (k.vsMy && n.sty === '강') v *= Math.max(...Object.values(k.vsMy));
    if (k.vsHigherFirst && (n.realm || 0) > P.realm) v *= 1 + (k.vsHigherFirst - 1) * 0.5;
  }
  return Math.min(1.3, v);
};
// 결과가 나온 뒤: 효과 한 줄, 병기 파괴, 반탄
AF.post = function (P, n, stage, ctx, opts) {
  if (!ctx || AF.off) return;
  const i = I(), win = /승/.test(stage), q = !opts.quiet;
  const line = (t, k, cls) => { if (!q || ctx.said) return; ctx.said = true; i.say(P, t, cls || 'muted'); if (k) tally('line:' + k); };
  // 내가 기운으로 한참 앞서면 상대 칼이 부러진다(병기 파괴), 절정부터는 범병을 부순다
  const brk = P.arts.reduce((x, a) => x + (uqK(a).breakWeapon || 0), 0) + (ctx.landed.some(x => x.f === '파갑') ? 0.2 : 0) + (i.hasTrait(P, '천근역사') && ctx.m && /도|봉|권|부/.test(ctx.m.def.k) ? 0.1 : 0); // 천근역사: 병기 파괴 +10%(p2 3-11)
  if (win && !n.beast && (ctx.my >= ctx.foe + 2 || (ctx.my >= 3 && ctx.my > ctx.foe)) && P.R() < (ctx.my >= ctx.foe + 2 ? 0.35 : 0.12) + brk) {
    n.broken = 1; tally('break'); const nm = AF.qiName(P, ctx.my).replace(/\(.*\)/, '');
    line(ctx.my >= ctx.foe + 2 ? `내 ${nm}${pj(nm, '이가')} 닿자 ${n.name}의 칼이 두 동강 났다. 기를 두르지 못한 쇠는 버티지 못했다.` : `${n.name}의 칼이 부러졌다. 기운이 실린 내 ${toolW(ctx.m && ctx.m.def.k)}${pj(toolW(ctx.m && ctx.m.def.k), '을를')} 범병이 받아 내지 못했다.`, '병기 파괴', 'ok');
  } else if (win && brk > 0 && !n.beast && P.R() < brk) { n.broken = 1; tally('break'); line(`${n.name}의 칼이 부러졌다.`, '병기 파괴', 'ok'); }
  // 상대가 기운으로 한참 앞서면 내 병기가 부러진다(신병이기는 견딘다)
  if (ctx.foe >= ctx.my + 2 && ctx.foe >= 3 && P.weapon >= 1 && P.weapon <= 2 && P.R() < 0.18) {
    const was = ['', '명병', '보검'][P.weapon]; P.weapon = 0; tally('myBreak');
    i.say(P, `${n.name}의 ${QI_NAME.검[Math.min(6, ctx.foe - 1)].replace(/\(.*\)/, '')} 앞에서 내 ${was}${pj(was, '이가')} 부러졌다. 쇠붙이로 막을 수 있는 기운이 아니었다.`, 'ng'); ctx.said = true;
  }
  // 칠상권: 이기면 상대 내상 확정
  if (win && P.arts.some(a => uqK(a).foeInner) && ctx.m && uqK(ctx.m).foeInner) line(`칠상(七傷)의 힘이 ${n.name}의 속으로 파고들었다. ${I().J(n.name, '이가')} 피를 한 움큼 토했다.`, '칠상권');
  // 반탄: 지는 싸움에서 상대도 성치 못하다 → 숨통을 끊을 여력이 줄어든다
  if (!win && ctx.landed.length === 0) { /* 아래 */ }
  const fxl = P.arts.filter(a => ok(a)).flatMap(a => (a.def.fx || []).map(f => [f, a]));
  if (!win && fxl.some(([f]) => f === '반탄') && P.R() < 0.5) { ctx.deathMul *= 0.8; tally('fx:반탄'); line(`${n.name}의 손이 내 몸에 닿자마자 튕겨 나갔다. 되돌아간 기운에 ${n.name}도 비틀거렸다.`, '반탄'); }
  // 상대의 무공이 내게 건 것(한 싸움에 한 줄)
  if (ctx.foeLanded && ctx.foeLanded.length && !ctx.said && P.R() < (win ? 0.25 : 0.5)) { const x = ctx.foeLanded[Math.floor(P.R() * ctx.foeLanded.length)]; if (FOE_LINE[x.f]) line(FOE_LINE[x.f](n.name, x.art), 'foe:' + x.f, win ? 'muted' : 'ng'); }
  if (ctx.range && !ctx.said && P.R() < 0.3) line(ctx.range, 'range', 'muted');
  // 걸린 효과 하나를 골라 가끔 적는다
  const shown = ctx.landed.filter(x => FX_LINE[x.f] && (win || ['환영', '회피', '선수'].includes(x.f)));
  if (shown.length && P.R() < 0.45) { const x = shown[Math.floor(P.R() * shown.length)]; line(FX_LINE[x.f](n.name, x.art), x.f, win ? 'ok' : 'muted'); }
  if (ctx.post.dry && P.R() < 0.3) line(`싸움이 길어지자 단전이 바닥을 드러냈다. 「${ctx.m.def.n}」의 초식이 점점 무뎌졌다.`, '내공 소모');
};
// 다치는 단계: 호신, 금강불괴신공(−1), 기 발현 두 단계 차이(병기 피해 무시). 한 번에 한 단계만 줄인다
AF.hurtLv = function (P, lv, o) {
  const ctx = P._af; if (AF.off || !ctx || lv <= 0 || (o && o.kind && o.kind !== '외상')) return lv;
  const i = I();
  if (ctx.my >= ctx.foe + 2 && ctx.my >= 3 && !(ctx.n && ctx.n.beast)) { tally('qiGuard'); if (!ctx.said && P.R() < 0.5) { ctx.said = true; i.say(P, `${ctx.n.name}의 칼날이 몸에 닿기 전에 ${ctx.my >= 5 ? '호신강기' : '두른 기운'}에 막혔다. 칼이 내 기운을 뚫지 못했다.`, 'ok'); } return lv - 1; }
  if (P.arts.some(a => uqK(a).injury)) { tally('금강불괴신공'); return lv - 1; }
  const hs = P.arts.filter(a => ok(a) && (a.def.fx || []).includes('호신')).map(strOf).sort((x, y) => y - x)[0];
  if (hs && P.R() < Math.min(0.6, 0.35 * hs)) { tally('fx:호신'); if (!ctx.said && P.R() < 0.5) { ctx.said = true; i.say(P, '칼이 몸에 닿았지만 호신기에 막혀 깊이 들지 못했다.', 'ok'); } return lv - 1; }
  return lv;
};
// 싸움 끝: 흡기·회복·혈영대법·칠상권의 반동, 회광반조의 대가
AF.end = function (P, n, win, ctx, opts, res) {
  const i = I(); P._af = null;
  if (!ctx || AF.off) return;
  if (res === '회광반조' && !P.flags.hoegwang) { P.flags.hoegwang = 1; P.flags.hoegwangY = P.year; hoegwangCost(P, n, win); if (!win && P.alive) i.die(P, `회광반조로 마지막 불꽃을 태웠으나 ${I().J(n.name, '을를')} 넘지 못했다`, 'combat'); }
  if (!P.alive) return;
  const fx = new Set(P.arts.filter(a => ok(a)).flatMap(a => a.def.fx || []));
  if (win && fx.has('흡기') && P.R() < 0.4) { const best = Math.max(...P.arts.filter(a => ok(a) && (a.def.fx || []).includes('흡기')).map(s12)); const add = Math.min(4, 0.3 + best * 0.15 * ((n.realm || 0) + 1) / (P.realm + 1)); P.pqi = (P.pqi || 0) + add; tally('fx:흡기'); if (!opts.quiet && P.R() < 0.4) i.say(P, `맞닿은 손바닥으로 ${n.name}의 기운이 빨려 들어왔다. 아직 내 것이 되지 않은 기운이 단전 언저리에 고였다.`, 'muted'); }
  if (fx.has('회복') && (P.wounds || []).some(w => w.left > 0 && w.y === P.year)) { for (const w of P.wounds) if (w.y === P.year) w.left = Math.max(1, Math.round(w.left * 0.8)); tally('fx:회복'); if (!opts.quiet && P.R() < 0.3) i.say(P, '싸움이 끝나자 운기한 기운이 상처를 따라 돌았다. 피가 금세 멎었다.', 'muted'); }
  for (const a of P.arts) { const k = uqK(a);
    if (k.winQi && win && opts.lethal) { P.pqi = (P.pqi || 0) + k.winQi; P.pur = Math.max(k.winQiPur || 50, (P.pur || 80) - 2); tally('혈영대법'); if (!opts.quiet && P.R() < 0.4) i.say(P, `「${a.def.n}」${pj(a.def.n, '이가')} 쓰러진 자의 피 기운을 빨아들였다. 탁한 기운이 단전에 고였다.`, 'muted'); }
    if (k.selfInnerDc && ctx.m === a && !opts.spar && !i.check(P, '정신력', k.selfInnerDc).ok) { tally('칠상권 반동'); i.hurtMe(P, 1, { kind: '내상', why: `「${a.def.n}」의 일곱 갈래 힘이 내 속도 상하게 해` }); }
  }
};

// ---------- 회광반조(1단계 6-1) ----------
// 생에 한 번. 죽을 고비(목숨을 건 싸움에서 숨통이 끊어지려는 찰나)에 남은 생을 태워 마지막 힘을 낸다.
// 이기면 살아남되 수명 10~20년과 내공 절반을 잃는다. 지면 그대로 죽는다
function hoegwangCost(P, n, win) {
  const i = I(); tally('회광반조');
  if (!win) return;
  const cut = 10 + Math.floor(P.R() * 11); P.flags.lifeCut = (P.flags.lifeCut || 0) + cut;
  P.qi = Math.round((P.qi || 0) * 0.5);
  i.say(P, `마지막 불꽃이 꺼지자 온몸의 힘이 빠져나갔다. 단전의 기운이 절반으로 줄었고, 거울 속 얼굴이 몇 해는 늙어 보였다.`, 'ng');
  P.events.push(`${P.age}세에 회광반조로 죽음을 넘겼다`);
  i.addAch(P, '회광반조');
}
AF.canHoegwang = (P, opts) => !AF.off && !!opts.lethal && !opts.spar && !P.flags.hoegwang && P.realm >= 2 && P.age >= 15;
// fight가 죽음을 굴린 뒤 부른다. 살면 true. roll()은 배율 1.5·기울기 0.8로 다시 겨룬 결과
AF.hoegwang = function (P, n, opts, roll) {
  if (!AF.canHoegwang(P, opts) || (P._af && P._af.res === '회광반조')) return false;
  const i = I();
  if (!i.check(P, '의지', 60, P.realm * 3).ok) return false;
  P.flags.hoegwang = 1; P.flags.hoegwangY = P.year;
  i.say(P, `숨이 끊어지려는 찰나, 남은 생을 한꺼번에 태웠다. 꺼져 가던 눈에 마지막 빛이 돌았다 — <b>회광반조(回光返照)</b>.`, 'big');
  const won = roll();
  if (won) { tally('회광반조:삶'); i.say(P, `모든 것을 실은 한 수가 ${n.name}의 가슴을 꿰뚫었다. ${I().J(n.name, '이가')} 피를 뿜으며 물러났다.`, 'big'); hoegwangCost(P, n, true); return true; }
  tally('회광반조:짐'); i.say(P, `마지막 불꽃도 ${I().J(n.name, '을를')} 넘지 못했다.`, 'ng');
  return false;
};

// ---------- 상대의 무공(2026-12-07) ----------
// NPC는 무공 데이터를 들고 다니지 않는다(n.arts는 이름 몇 개, n.g는 등급 숫자). 이름이 있으면 그 무공을, 없으면 소속·등급·역할로
// 대표 무공 하나를 골라 붙인다(n.afArt). 그 무공의 특수효과(fx)가 내게 걸리고, 지법이면 점혈, 창·암기면 거리의 이득을 본다
let FAC_IDX = null, FREE_IDX = null, BY_N = null;
function idx() {
  if (FAC_IDX) return; FAC_IDX = {}; FREE_IDX = {}; BY_N = {};
  for (const d of G.ARTS || []) { BY_N[d.n] = BY_N[d.n] || d; if (!(d.roles || [d.role]).includes('공격') || (d.tg || []).includes('비전')) continue; if (d.f === 'free') (FREE_IDX[d.k + d.g] = FREE_IDX[d.k + d.g] || []).push(d); else (FAC_IDX[d.f] = FAC_IDX[d.f] || []).push(d); }
}
const ROLE_KIND = [[/자객|살수|암살|당가|표창|비도/, ['암기', '검', '지']], [/독|오독|만독|사천당/, ['독공', '암기', '조']], [/산적|도적|녹림|수적|흑도|왈패|도부수/, ['도', '권', '봉']], [/군|병사|장수|기마|관병|포두|포졸/, ['창', '도', '검']], [/개방|걸개|거지/, ['봉', '장', '권']], [/승|소림|나한|화상/, ['권', '봉', '장']], [/무당|도사|도인|청성|아미/, ['검', '장']], [/표사|쟁자수/, ['도', '창', '검']], [/마교|혈교|마인|마두/, ['장', '조', '도', '검']], [/낭인|검객|협객|검수/, ['검', '도']]];
AF.npcArt = function (P, n) {
  if (!n || n.beast || n.realm == null) return null;
  idx(); if (n.afArt !== undefined) return n.afArt ? BY_N[n.afArt] || null : null; const i = I(), g = Math.max(0, Math.min(5, n.g == null ? Math.min(5, Math.max(0, (n.realm || 0) - 1)) : n.g)), GR = i.GRADES;
  let d = null;
  for (const nm of n.arts || []) { const x = BY_N[nm]; if (x && (x.roles || [x.role]).includes('공격')) { d = x; break; } }
  const role = (n.role || '') + ' ' + (n.org || '');
  if (!d && n.fid && FAC_IDX[n.fid]) { const l = FAC_IDX[n.fid].filter(x => Math.abs(i.gIdx(x.g) - g) <= 1); if (l.length) d = l.sort((x, y) => Math.abs(i.gIdx(x.g) - g) - Math.abs(i.gIdx(y.g) - g) || ((x.fx || []).length ? -1 : 1))[Math.floor(P.R() * Math.min(3, l.length))]; }
  if (!d) { const ks = (ROLE_KIND.find(([re]) => re.test(role)) || [null, ['검', '도', '권', '장']])[1]; for (let gg = g; gg >= 0 && !d; gg--) { for (const k of ks) { const l = FREE_IDX[k + GR[gg]]; if (l && l.length) { d = l[Math.floor(P.R() * l.length)]; break; } } } }
  n.afArt = d ? d.n : null; if (d) tally('npcArt');
  return d;
};
const FOE_LINE = {
  둔화: (n, a) => `${n}의 「${a}」에 실린 기운이 내 다리에 엉겨 붙었다. 발이 한 박자씩 늦었다.`,
  동결: (n, a) => `${n}의 「${a}」에서 한기가 뻗어 왔다. 손가락이 곱아 칼자루가 미끄러졌다.`,
  화상: (n, a) => `${n}의 「${a}」${pj(a, '이가')} 스친 자리가 불에 덴 듯 화끈거렸다.`,
  마비: (n, a) => `${n}의 「${a}」에 맞은 어깨가 저려 왔다. 팔이 내 것 같지 않았다.`,
  중독: (n, a) => `${n}의 「${a}」에 독이 묻어 있었다. 상처 언저리가 검게 부어올랐다.`,
  출혈: (n) => `${n}에게 베인 상처에서 피가 멎지 않았다.`,
  파갑: (n, a) => `${n}의 「${a}」${pj(a, '이가')} 두른 기운을 뚫고 들어왔다.`,
  탈혼: (n, a) => `${n}의 「${a}」${pj(a, '을를')} 보는 순간 눈앞이 아득해졌다. 한 호흡 동안 손이 멈췄다.`,
  위압: (n) => `${n}의 기세가 산처럼 눌러 왔다. 발이 저절로 뒤로 물러났다.`,
  환영: (n, a) => `${n}의 「${a}」${pj(a, '이가')} 잔상을 겹겹이 남겼다. 내 칼이 헛것을 베었다.`,
  선수: (n) => `${n}의 칼이 반 박자 먼저 왔다.`,
  연환: (n, a) => `${n}의 「${a}」${pj(a, '이가')} 끊이지 않고 몰아쳤다. 숨 돌릴 틈이 없었다.`,
  점혈: (n, a) => `${n}의 손가락이 내 옆구리 혈을 짚었다. 「${a}」의 한 갈래 기운이 막혀 초식 하나가 나가지 않았다.`,
};
const SHORT = /권|장|지|조|각|검|도|편/; // 거리를 좁혀야 닿는 것
function foeSide(P, n, ctx, u, opts) {
  if (AF.off || AF.foeOff || !n || n.beast) return;
  const i = I(), d = AF.npcArt(P, n); if (!d) return;
  ctx.foeArt = d.n; ctx.foeLanded = [];
  const str = GM[i.gIdx(d.g)] * (0.4 + 0.6 * Math.min(1, (n.sung || 6) / 12));
  const gap = Math.max(0, P.realm - (n.realm || 0)), resist = Math.pow(0.65, gap) * (P.realm >= 6 ? 0.6 : P.realm >= 4 ? 0.8 : 1);
  const fl = (d.fx || []).filter(f => f !== '상극면제' && f !== '호신').concat(d.k === '지' && (n.realm || 0) >= 2 ? ['점혈'] : []);
  for (const f of fl) {
    if (f === '위압' && P.realm > (n.realm || 0) - 1) continue;
    if (f === '탈혼' && P.realm > (n.realm || 0) + 1) continue;
    if (f === '중독' && i.hasTrait && (i.hasTrait(P, '만독불침') || i.hasTrait(P, '천독지체') || i.hasTrait(P, '만독지체'))) continue;
    if (P.R() >= Math.min(0.7, 0.2 + 0.35 * str) * (B_FX[f] || f === '점혈' ? resist : 1)) continue;
    if (B_FX[f]) ctx.a *= 1 - B_FX[f] * Math.min(1.75, str);
    else if (f === '점혈') { ctx.a *= 1 - 0.05 * Math.min(1.75, str); ctx.flee -= 10; }
    else if (A_FX[f]) ctx.b *= 1 + A_FX[f] * Math.min(1.75, str);
    else continue;
    ctx.foeLanded.push({ f, art: d.n }); tally('foefx:' + f);
  }
  // 내 점혈: 지법 4성 이상이면 상대의 무공 한 갈래를 막는다(이번 싸움)
  const pt = u && u.m && u.m.def.k === '지' && s12(u.m) >= 4 ? u.m : null;
  if (pt && !(n.realm > P.realm + 1) && P.R() < Math.min(0.6, 0.2 + 0.3 * strOf(pt)) * Math.pow(0.65, Math.max(0, (n.realm || 0) - P.realm))) { ctx.b *= 1 - 0.05 * Math.min(1.75, strOf(pt)); ctx.landed.push({ f: '점혈', s: strOf(pt), art: pt.def.n }); tally('fx:점혈'); }
  // 거리: 창·암기는 첫 합에 먼저 닿는다. 상대가 맨손·짧은 병기일 때만. 백보신권(noRangePenalty)은 거리의 불리가 없다
  const my = u && u.m ? u.m.def : null, longK = k => /창|암기|편/.test(k || ''), noPen = a => !!(a && uqOn(a) && a.def.uq.k.noRangePenalty);
  if (my && longK(my.k) && SHORT.test(d.k) && !longK(d.k)) { const k = my.k === '암기' ? 1.05 : 1.04; ctx.a *= k; tally('range:me'); ctx.range = my.k === '암기' ? `${n.name}${pj(n.name, '이가')} 거리를 좁히기 전에 내 손을 떠난 것이 먼저 닿았다.` : `${n.name}${pj(n.name, '이가')} 창끝 안으로 들어오지 못해 몇 합을 헛돌았다.`; }
  else if (longK(d.k) && my && SHORT.test(my.k) && !longK(my.k)) { if (P.arts.some(noPen)) { tally('range:noPen'); ctx.range = `${n.name}${pj(n.name, '이가')} 거리를 벌렸지만, 백 보 밖까지 닿는 권력(拳力)에는 거리가 없었다.`; } else { ctx.b *= d.k === '암기' ? 1.05 : 1.04; tally('range:foe'); ctx.range = d.k === '암기' ? `${n.name}${pj(n.name, '은는')} 좀처럼 거리를 내주지 않았다. 다가가는 동안 날아드는 것을 쳐 내느라 손이 바빴다.` : `${n.name}의 ${d.k}끝이 늘 한 걸음 먼저 닿았다. 안으로 파고들 틈을 찾느라 애를 먹었다.`; } }
}
// 몇 성 공력을 끌어올렸나(docs/p3-arts.md 3장): 신중 7성, 평상 10성, 사생결단·동귀어진 12성
AF.gongLine = function (P, res) {
  if (AF.off || !P.arts.length || P.realm < 1) return;
  const t = { 신중: '칠성 공력만 끌어올리고 나머지는 남겨 두었다. 지면 빠질 길을 먼저 보았다.', 사생결단: '단전의 기운을 바닥까지 긁어 십이성 공력을 끌어올렸다. 경맥이 터질 듯 뜨거웠다.', 동귀어진: '십이성 공력을 남김없이 끌어올렸다. 돌아갈 힘은 남기지 않았다.' }[res];
  if (t) { tally('gong:' + res); I().say(P, t, 'muted'); }
};
AF.gongOf = res => ({ 신중: 7, 평상: 10, 사생결단: 12, 동귀어진: 12, 회광반조: 12 })[res] || 10;

// ---------- 그 밖의 연결 ----------
AF.fleeBonus = P => AF.off ? 0 : P.arts.reduce((x, a) => x + (uqK(a).flee || 0), 0);
AF.noDemon = P => !AF.off && P.arts.some(a => uqK(a).noDemonCheck);
AF.noClash = P => !AF.off && P.arts.some(a => uqK(a).noClash);
// 주화입마: 역근경 ×0.5, 신공 초경(운기 안정) ×0.8
AF.deviateMul = function (P) {
  if (AF.off) return 1;
  let v = 1; for (const a of P.arts) { if (uqK(a).deviate) v *= uqK(a).deviate; if (ok(a) && a.def.st && s12(a) >= 1) v *= 0.8; }
  return Math.max(0.3, v);
};
// 다수전: 만천화우는 상대의 합산 무위 ×0.8, 연환·이십사수매화검법은 머릿수의 무게를 덜 받는다
AF.groupFoeMul = function (P, men) {
  if (AF.off) return 1;
  let v = 1, e = 0;
  for (const a of P.arts) { const k = uqK(a); if (k.multiFoe) v *= k.multiFoe; if (k.multiE) e += k.multiE; if (ok(a) && (a.def.fx || []).includes('연환') && a === I().mainArt(P)) e += 0.05; }
  return v * Math.pow(Math.max(1, men || 1), -Math.min(0.2, e));
};
// 관문: 임독양맥을 이미 뚫었으면 화경의 관문이 쉽다
AF.gateBonus = (P, gate) => !AF.off && P.flags.imdok && /삼화취정/.test(gate || '') ? 20 : 0;
// 수명: 영약이 더한 것, 회광반조가 깎은 것
AF.lifeAdj = P => AF.off ? 0 : (P.flags.pillLife || 0) - (P.flags.lifeCut || 0);
// 축기: 자하신공 ×1.2, 내단의 평생 배율 ng{오행}
AF.ngMul = function (P, d) {
  if (AF.off) return 1;
  let v = 1; for (const a of P.arts) if (a.def === d && uqK(a).ng) v *= uqK(a).ng;
  // 심법의 층(docs/p3-arts.md 3장): 층이 오를 때마다 축기가 조금씩 빨라진다(설계 +10%/층을 엔진 균형에 맞춰 +3%/층), 실전으로 다듬은 심법은 한 단계마다 +4%
  const ha = P.arts.find(a => a.def === d); if (ha && d.k === '심법') { v *= 1 + 0.03 * Math.floor(ha.sung || 0); if (ha.tm) v *= 1 + 0.04 * ha.tm; }
  const l = P.flags.ngLife; if (l) for (const k of [d.yy, d.wx, '모두']) if (k && l[k]) v *= l[k];
  return v;
};
// 사망 면제: 대환단(한 번), 간직한 공청석유
AF.save = function (P, kind, cause) {
  if (AF.off || !['combat', 'sick', 'disaster', 'poison', 'pill', 'qi', 'vein', ''].includes(kind || '')) return false;
  const i = I();
  if (P.flags.pillSave > 0) { P.flags.pillSave--; tally('save:대환단'); i.say(P, `숨이 끊어지려는 순간, 몸 깊이 잠들어 있던 ${P.flags.pillSaveN ? '「' + P.flags.pillSaveN + '」의 ' : '영약의 '}약력이 한꺼번에 깨어났다. 끊어지던 맥이 다시 뛰었다.`, 'big'); P.events.push(`${P.age}세에 영약의 힘으로 죽음을 넘겼다`); return true; }
  if (P.flags.kongqing > 0 && kind !== 'qi') { P.flags.kongqing--; tally('save:공청석유'); i.say(P, '마지막 힘으로 품속의 호리병을 열어 공청석유를 털어 넣었다. 얼음 같은 기운이 꺼져 가던 심맥을 붙들었다.', 'big'); P.events.push(`${P.age}세에 간직한 공청석유로 목숨을 건졌다`); return true; }
  return false;
};

// ---------- 극품 영약의 부효과(3단계 8-3) ----------
const SIDE_BY_NAME = {};
for (const x of G.PILLS || []) if (x.side) SIDE_BY_NAME[x.n] = x.side;
for (const h of (G.HERBS || []).concat(G.BEASTS || [])) for (const [age, nm] of h.ages || []) { const s = Object.assign({}, h.side || {}, h['side' + age] || {}); if (Object.keys(s).length) SIDE_BY_NAME[nm] = s; }
SIDE_BY_NAME.교룡 = SIDE_BY_NAME.교룡 || { capa: 30, ng: { 수: 1.2 } };
// 이름만 있는 극품 영단(engine/life.js PILL_POOL)에도 하나씩 준다
Object.assign(SIDE_BY_NAME, {
  구전환혼단: { save: 1 }, 태을금단: { life: 10 }, 천원신단: { capa: 20 }, 공청단: { opening: 1 }, 자부신단: { stat: { 오성: 3 } },
  태원신단: { capa: 20 }, 구전금단: { life: 10 },
});
AF.sideOf = name => SIDE_BY_NAME[name] || null;
// 먹은 그 자리에서 부른다. 근골 +5(극품 공통)는 life.js가 따로 준다
AF.pillSide = function (P, name, o = {}) {
  if (AF.off || !P.alive) return;
  const s = SIDE_BY_NAME[name]; if (!s) return;
  const i = I(), f = P.flags, said = [];
  if ((P.pillSideAte = P.pillSideAte || {})[name]) return; // 같은 영약의 부효과는 한 번만
  if (!['save', 'stat', 'life', 'aging', 'capa', 'ng', 'opening', 'cure'].some(k => s[k])) return; // 상처·해독만 있는 약은 life.js가 다룬다
  P.pillSideAte[name] = P.year; tally('pill:' + name);
  if (s.save) { f.pillSave = (f.pillSave || 0) + 1; f.pillSaveN = name; said.push('죽음 앞에서 한 번 목숨을 붙들어 줄 약력이 몸 깊이 가라앉았다'); }
  if (s.stat) for (const [k, v] of Object.entries(s.stat)) { const add = k === '근골' && o.baseGot ? v - o.baseGot : v; if (add > 0 && i.aptUp(P, k, add)) said.push(k === '오성' ? '머리가 맑게 트였다' : '뼈마디가 새로 맞춰졌다'); }
  if (s.life) { f.pillLife = (f.pillLife || 0) + s.life; said.push('수명이 늘어난 것 같다'); }
  if (s.aging) { f.pillLife = (f.pillLife || 0) + Math.round(s.aging / 2); said.push('늙음이 한 걸음 물러났다'); }
  if (s.capa && !f.crippled) { P.capa = (P.capa || 0) + s.capa; said.push('단전이 눈에 띄게 넓어졌다'); }
  if (s.ng) { f.ngLife = f.ngLife || {}; for (const [k, v] of Object.entries(s.ng)) f.ngLife[k] = Math.max(f.ngLife[k] || 1, v); said.push(`앞으로 ${Object.keys(s.ng).join('·')} 기운이 남보다 빨리 쌓일 것이다`); }
  if (s.cure) for (const c of String(s.cure).split(/[·,]/)) { const t = c.replace(/ ?1$/, '').trim(); for (const tr of P.traits.filter(x => x.n === t || (t === '심마' && x.n === '심마')).map(x => x.n)) i.loseTrait(P, tr, `「${name}」의 기운이`); }
  if (s.heal && /불구/.test(s.heal) && (P.wounds || []).length) { i.treatWound(P, 0.5, null, { deep: true }); said.push('묵은 상처가 아물었다'); }
  if (s.opening && !f.imdok) {
    const r = i.check(P, '정신력', 60, (P.apt.근골 - 50) / 4);
    if (r.ok) { f.imdok = P.year; tally('imdok'); said.push('막혀 있던 임맥과 독맥이 한 줄기로 뚫렸다. 기운이 몸을 한 바퀴 돌고 정수리로 빠져나갔다'); P.events.push(`${P.age}세에 ${name}의 힘으로 임독양맥을 뚫었다`); }
    else said.push('임맥과 독맥을 뚫으려던 기운이 끝내 길을 찾지 못하고 흩어졌다');
  }
  if (said.length && !o.quiet) i.say(P, `「${name}」의 약력이 몸을 바꿨다. ${said.join('. ')}.`, 'big');
};
})(typeof window !== 'undefined' ? window : globalThis);
