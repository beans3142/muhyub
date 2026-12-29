// 기운의 갈래와 상성, 화경의 몸(삼화취정·오기조원), 고수들의 합공 (2026-12-26 사용자: 도기·불기·정기·마기·혈기, 뇌·빙·풍·독 같은 자연지기, 음양오행. 삼화취정과 오기조원도 싸움에서 쓰이게. 합공이 통하게)
// 상성은 같은 높이에서 승부를 가르는 만큼만 든다. 경지 하나를 뒤집지 못한다. 기운이 몸 밖으로 나오는 절정부터 제대로 실린다
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const QN = LIFE.QN = {}, I = () => LIFE._in, clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const GEN = { 목: '화', 화: '토', 토: '금', 금: '수', 수: '목' }, KILL = { 목: '토', 토: '수', 수: '화', 화: '금', 금: '목' };
// 어디서 닦은 기운인가
const DAO = /^(wudang|huashan|kunlun|quanzhen|zhongnan|qingcheng|kongtong|maoshan|wuyi|luofu|penglai|qilian|xueshan)$/, BUD = /^(shaolin|emei|hengshanN|putuo|jiuhua|wutaip|potala)$/;
const NAT_W = [[/혈교|혈마|혈살|혈수|혈사|혈랑|혈풍/, '혈기'], [/마교|마두|마인|천마/, '마기'], [/도사|도인|진인|도관/, '도기'], [/승려|스님|무승|대사|비구/, '불기']];
// 세력마다 이름난 기운: [음양, 오행, 자연지기]
const HOME = { bingung: [-70, '수', '빙'], xueshan: [-40, '수', '빙'], tang: [-15, null, '독'], wudu: [-30, '목', '독'], dulong: [-20, null, '독'], v2_wansha: [-20, null, '독'], demon: [35, '화', null], peng: [40, '금', null], huangfu: [30, '토', null], namgung: [15, '목', '뇌'], huashan: [20, '목', null], wudang: [-10, '수', null], shaolin: [25, '토', null], emei: [15, '금', null], kunlun: [20, '금', null], diancang: [25, '금', '풍'], heiyan: [40, '화', '화'], beast: [10, '토', null], hainan: [-10, '수', null], haisha: [-10, '수', null], river: [-10, '수', null] };
const ELW = [['뇌', /뇌(?!려)|벽력|섬전/], ['빙', /빙|한백|한빙|현음|설화/], ['독', /독(?!고|보)/], ['화', /염|열화|화염|적양/], ['풍', /질풍|광풍|선풍|폭풍/]];
const elOf = d => { if (!d) return null; const sp = d.sp || ''; if (sp === '뇌' || sp === '독') return sp; for (const [k, re] of ELW) if (re.test(d.n || '')) return k; return d.wx === '화' && d.yy === '양' ? '화' : d.wx === '수' && d.yy === '음' ? '빙' : null; };
const BLOOD = d => d && (d.sp === '혈' || (/혈/.test(d.n || '') && (d.tg || []).includes('마공')));
const PEAK = (r, s) => ({ three: r >= 6, five: r > 6 || (r === 6 && s >= 2) });

// 그 사람의 기운: { yy −100~100, wx, nat 갈래, el 자연지기, three 삼화취정, five 오기조원 }
QN.ofN = function (n) {
  if (!n || n.beast) return null; const f = n.fid ? I().facDef(n.fid) : null, w = `${n.role || ''} ${n.org || ''} ${(f && f.n) || ''}`, h = HOME[n.fid] || [0, null, null], tr = (n.traits || []).map(t => typeof t === 'string' ? t : t.n || '').join(' ');
  const t = n.t || (f && f.t), hit = NAT_W.find(x => x[0].test(w));
  let [yy, wx, el] = h; if (/태음|극음|순음|빙|냉체/.test(tr)) { yy = -70; el = el || '빙'; } else if (/태양|극양|순양|화행|열체/.test(tr)) { yy = 70; el = el || '화'; } else if (/뇌령/.test(tr)) el = '뇌'; else if (/백독|천독|만독/.test(tr)) el = '독';
  const nat = hit ? hit[1] : /정정지체/.test(tr) ? '정기' : DAO.test(n.fid) ? '도기' : BUD.test(n.fid) ? '불기' : t === '마' ? '마기' : t === '정' ? '정기' : null;
  return Object.assign({ yy, wx, nat, el }, PEAK(n.realm || 0, n.stage || 0));
};
QN.ofP = function (P) {
  if (!P || !P.arts) return null; const i = I(), q = P.qn || {}, m = i.mainArt(P), h = i.heartArt(P), md = m && m.def, hd = h && h.def, fid = (hd && hd.f) || (P.member && P.member.fid), f = fid ? i.facDef(fid) : null;
  const x = LIFE.qiText ? LIFE.qiText(P) : {}, demon = d => d && (d.tg || []).includes('마공');
  const nat = BLOOD(md) || BLOOD(hd) ? '혈기' : (q.ma || 0) >= 20 || demon(hd) ? '마기' : hd && DAO.test(hd.f) ? '도기' : hd && BUD.test(hd.f) ? '불기' : (q.jeong || 0) >= 30 || (hd && f && f.t === '정') ? '정기' : null;
  return Object.assign({ yy: x.yyv || 0, wx: x.wx || (hd && hd.wx) || null, nat, el: elOf(md) || elOf(hd) }, PEAK(P.realm || 0, P.stage || 0));
};

// ---------- 상성 ----------
const HOLY = { 도기: 1, 불기: 1, 정기: 0.5 }, DARK = { 마기: 1, 혈기: 1 };
const EL = { 뇌: ['독', '풍'], 화: ['빙', '독'], 빙: ['풍'], 풍: ['독', '화'], 독: [] };
// a가 b에게 얻는 이점(밑지면 음수)과 까닭. 오기조원에 이른 사람은 다섯 기운을 마음대로 돌려 밑지는 상성이 없고, 상대에게 맞는 기운을 골라 낸다
function edge(a, b) {
  const l = []; const add = (v, why) => { if (v) l.push([v, why]); };
  if (HOLY[a.nat] && DARK[b.nat]) add(0.08 * HOLY[a.nat], '벽사'); if (DARK[a.nat] && HOLY[b.nat]) add(-0.08 * HOLY[b.nat], '벽사');
  if (DARK[a.nat] && !b.nat) add(0.04, '침식'); if (DARK[b.nat] && !a.nat) add(-0.04, '침식'); // 닦은 바가 뚜렷하지 않은 기운은 마기에 흔들린다
  if (a.el === '뇌' && DARK[b.nat]) add(0.05, '벽사'); if (b.el === '뇌' && DARK[a.nat]) add(-0.05, '벽사');
  if (a.el && b.el) { if (EL[a.el].includes(b.el)) add(0.06, a.el); if (EL[b.el].includes(a.el)) add(-0.06, b.el); }
  if (a.yy * b.yy < 0 && Math.min(Math.abs(a.yy), Math.abs(b.yy)) >= 20) add(clamp((Math.abs(a.yy) - Math.abs(b.yy)) / 700, -0.07, 0.07), '음양'); // 찬 기운과 뜨거운 기운이 부딪치면 짙은 쪽이 누른다
  return l;
}
const wxEdge = (a, b) => a.wx && b.wx ? (KILL[a.wx] === b.wx ? 0.06 : KILL[b.wx] === a.wx ? -0.06 : 0) : 0;
function total(a, b, wx) {
  const l = edge(a, b); if (wx) { const v = wxEdge(a, b); if (v) l.push([v, '오행']); }
  let v = 0; for (const x of l) if (x[0] > 0 ? !b.five : !a.five) v += x[0];
  if (a.five && !b.five) v += 0.05; if (b.five && !a.five) v -= 0.05;
  return { v: clamp(v, -0.15, 0.15), l };
}
QN.clash = (a, b, noEl) => a && b ? 1 + total(noEl ? Object.assign({}, a, { el: a.el === '뇌' && DARK[b.nat] ? '뇌' : null }) : a, noEl ? Object.assign({}, b, { el: b.el === '뇌' && DARK[a.nat] ? '뇌' : null }) : b, false).v : 1; // 싸움 화면: 오행과 얼음·벼락·독의 이김은 v2/combat/engine/affinity.js가 한곳에서 센다(noEl)
const LOUD = r => r >= 4 ? 1 : r === 3 ? 0.5 : 0.25; // 기운이 몸 안에만 도는 사람끼리는 갈래가 잘 드러나지 않는다
QN.fight = function (P, n) {
  const a = QN.ofP(P), b = QN.ofN(n); if (!a || !b) return null;
  const t = total(a, b, true), k = LOUD(Math.min(P.realm || 0, n.realm || 0)); let v = t.v * k;
  if (a.three && !b.three) v += 0.04; if (b.three && !a.three && !(LIFE.BORN && LIFE.BORN.is(n))) v -= 0.04; // 삼화취정: 기운이 끊기지 않는다(주연은 특성에 이미 실렸다)
  const top = t.l.slice().sort((x, y) => Math.abs(y[0]) - Math.abs(x[0]))[0];
  return { mul: 1 + v, good: t.v > 0, why: a.five && !b.five ? '오기' : b.five && !a.five ? '오기상대' : top && Math.abs(t.v * k) >= 0.04 ? top[1] : null, a, b };
};
const J = (w, p) => I().J(w, p);
const SAY = {
  벽사: { 1: n => `내 기운이 닿자 ${n}의 탁한 기운이 볕에 닿은 서리처럼 물러났다.`, 0: n => `${n}의 맑은 기운 앞에서 내 기운이 자꾸 흩어졌다. 서로 맞지 않는 상대였다.` },
  침식: { 1: n => `내 마기가 스며들자 ${J(n, '이가')} 숨을 고르지 못하고 얼굴을 찌푸렸다.`, 0: n => `${n}의 음산한 기운이 살갗을 타고 스며들었다. 떨쳐 내느라 손이 늦었다.` },
  음양: { 1: n => `찬 기운과 뜨거운 기운이 맞부딪쳤다. 더 짙은 내 기운이 ${n}의 것을 밀어냈다.`, 0: n => `찬 기운과 뜨거운 기운이 맞부딪쳤다. ${n}의 기운이 더 짙어 내가 밀렸다.` },
  오행: { 1: n => `내 기운이 ${n}의 기운을 누르는 상성이었다. 부딪칠 때마다 저쪽이 먼저 흐트러졌다.`, 0: n => `${n}의 기운이 내 기운을 누르는 상성이었다. 부딪칠 때마다 내 쪽이 먼저 흐트러졌다.` },
  뇌: { 1: n => `벼락 같은 기운이 ${n}의 기운을 헤쳐 놓았다.`, 0: n => `${n}의 벼락 같은 기운에 내 기운이 흩어졌다.` },
  화: { 1: n => `뜨거운 내 기운 앞에서 ${n}의 기운이 녹아내렸다.`, 0: n => `${n}의 뜨거운 기운에 내 기운이 힘을 잃었다.` },
  빙: { 1: n => `차가운 내 기운이 ${n}의 빠른 걸음을 얼려 붙들었다.`, 0: n => `${n}의 찬 기운에 발이 무거워졌다.` },
  풍: { 1: n => `내 바람에 ${n}의 기운이 흩날려 나에게 닿지 못했다.`, 0: n => `${n}의 바람이 내 기운을 흩어 놓았다.` },
  오기: { 1: n => `다섯 기운을 마음대로 돌려 ${n}에게 맞는 기운만 골라 냈다. <b>오기조원</b>에 이른 몸이라 할 수 있는 일이었다.` },
  오기상대: { 0: n => `${J(n, '은는')} 수마다 다른 기운을 썼다. 무엇으로 맞서도 그 기운을 누르는 것이 돌아왔다.` },
};
// 왜 유리하고 불리했는지 한 줄. 같은 까닭은 여러 해에 한 번만 적는다
QN.say = function (P, n, q) {
  if (!q || !q.why) return; const g = q.why === '오기' ? 1 : q.why === '오기상대' ? 0 : q.good ? 1 : 0, f = (SAY[q.why] || {})[g]; if (!f) return;
  const m = P.flags.qnSay || (P.flags.qnSay = {}), k = q.why + g; if (m[k] > P.year - 4) return; m[k] = P.year; I().say(P, f(n.name), 'muted');
};

// ---------- 합공 ----------
// 기를 쓰는 고수(절정 위)가 여럿이면 머릿수가 경지를 메운다. 둘이 짜면 한 경지 위의 초입과 비긴다. 강기를 못 쓰는 사람은 몇이 모여도 한 경지까지다. 삼화취정에 이르지 못한 무리의 이야기이고, 그 아래의 머릿수는 예전 셈 그대로다
QN.crowdStep = (r, men) => r < 4 || men < 2 ? 0 : Math.min(r === 4 ? 1 : 1.4, 0.88 * Math.pow(Math.log2(men), 0.45));
// 그 무리가 한 사람이라면 얼마만 한 무위인가. 보통 고수의 무위(EG.typ)를 경지 사이로 이어 읽는다
QN.crowdPow = (avg, men) => { const r = Math.min(7, Math.floor((avg || 0) + 0.05)), s = QN.crowdStep(r, men), t = LIFE.EG && LIFE.EG.typ; if (!s || !t) return 0; if (r === 6) return t(6) * men; /* 화경은 사람 수만큼만 더한다. 극 다섯이 현경 초입 하나, 스물이 완숙 하나다(2026-12-29 사용자) */ const up = k => t(Math.min(8, k + 1)) / t(Math.min(8, k)); return t(r) * Math.pow(up(r), Math.min(1, s)) * Math.pow(up(r + 1), Math.max(0, s - 1)); };
})(typeof window !== 'undefined' ? window : globalThis);
