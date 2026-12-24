// 인연 사건과 말투(2026-12-03 피드백): 호감도·나이 차이에 따른 말, 스승·연인·동료·수하·제자와의 사건,
// 그리고 내 처지(재산·경지·명성·소속·의술·수하·정사)가 사건 안에서 여는 선택지.
// 선택지는 이야기의 당위가 있을 때만 붙는다. 장면에 돈 이야기가 있어야 돈으로 풀고, 다친 사람이 있어야 의술을 쓴다.
(function () {
const BE = LIFE.BE = {};
const I = () => LIFE._in;
const pk = (P, a) => a[Math.floor(P.R() * a.length)];
const toneOf = n => (LIFE.talkTone ? LIFE.talkTone(n) : 'plain');
const has = (n, l) => (n.rels || []).some(r => l.includes(r));
const LOVE = ['정인', '배우자', '혼약'], PEER = ['사형', '사제', '사저', '사매', '동문', '옛 동문', '벗', '의형제', '동료'];

// ---------- 호칭과 말투: 나이 차이 × 호감도 ----------
// 상대가 나를 부르는 말. 손위면 이름이나 "얘", 손아래면 형님·누님, 수하는 대장, 제자는 사부님
// 정이 깊어지면 부르는 말이 바뀐다(2026-12-16 사용자: 호감도에 따라 호칭·말투가 달라져야 한다, 특히 주요 인물). 성을 뗀 이름에 아·야를 붙여 부르는 것은 손위가 아끼는 아랫사람에게, 또래 정인끼리
const given = P => { const nm = String(P.name || ''); return nm.length >= 3 ? nm.slice(1) : nm.length === 2 ? nm.slice(1) : nm; };
const voc = w => { const c = w.charCodeAt(w.length - 1); return w + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? '아' : '야'); };
function callMe(P, n) {
  const c0 = callMe0(P, n), b = n.bond || 0, d = (n.age || P.age) - P.age, g = given(P);
  if (!g || has(n, ['수하']) || (P.force && n.org === P.force.name)) return c0;
  // 정인·배우자: 깊어지면 이름으로
  if ((has(n, ['정인', '혼약', '마음에 둔 사람']) && b >= 55) && d <= 3) return voc(g);
  // 스승·손위 어른: 아끼면 이름으로, 틀어지면 「자네」
  if ((has(n, ['스승', '옛 스승', '윗사람']) || d >= 15) && !has(n, ['배우자'])) { if (b >= 70) return voc(g); if (b < 0) return '자네'; return c0; }
  // 사형제: 손위 사형·사저가 목숨을 맡길 만큼 아끼면 이름으로 부른다. 손아래가 나를 부르는 사형·사저는 그대로
  if (has(n, ['사형', '사저']) && b >= 70) return voc(g);
  return c0;
}
function callMe0(P, n) {
  const d = (n.age || P.age) - P.age, me = P.sex === 'f' ? 'f' : 'm', they = n.sex === 'f' ? 'f' : 'm', b = n.bond || 0;
  if (P.force && n.mst != null && n.mst !== 'me' && n.org === P.force.name) return LIFE.forceTitle ? LIFE.forceTitle(P) : '문주'; // 문파의 문도·당주·장로는 직함으로 부른다
  if (P.force && n.sectPost && n.org === P.force.name) return LIFE.forceTitle ? LIFE.forceTitle(P) : '문주';
  if (has(n, ['제자'])) return '사부님';
  if (has(n, ['수하'])) return P.sex === 'f' ? '아가씨' : '대장';
  if (has(n, ['스승', '옛 스승'])) return b >= 60 ? '이 녀석아' : '얘야';
  if (has(n, ['사제', '사매'])) return me === 'm' ? '사형' : '사저'; // 문파 항렬이 나이보다 먼저다
  if (has(n, ['사형', '사저'])) return me === 'm' ? '사제' : '사매';
  if (has(n, ['배우자'])) return they === 'f' ? '서방님' : '여보';
  if (d >= 15) return b >= 50 ? '얘야' : '젊은이';
  if (d <= -4) return me === 'm' ? (they === 'm' ? '형님' : '오라버니') : (they === 'm' ? '누님' : '언니');
  return null;
}
// 호감 단계: 0 냉담, 1 데면데면, 2 가까움, 3 깊음, 4 목숨을 맡김
const stage = n => { const b = n.bond || 0; return b < 0 ? 0 : b < 25 ? 1 : b < 55 ? 2 : b < 85 ? 3 : 4; };
// 나이 관계: old 한참 손위, up 손위, peer 또래, down 손아래
const ageRel = (P, n) => { const d = (n.age || P.age) - P.age; return d >= 15 ? 'old' : d >= 4 ? 'up' : d <= -4 ? 'down' : 'peer'; };

const VOICE = {
  old: [
    ['"…볼일 없으면 가 보거라."', '"요즘 젊은 것들은 인사도 없지."'],
    ['"밥은 먹고 다니느냐."', '"허리 펴고 다녀라. 젊은 사람이."'],
    ['"{c}, 얼굴이 좋아 보이는구나."', '"왔느냐. 마침 차를 끓였다."', '"네 나이 땐 나도 그렇게 뛰어다녔지."'],
    ['"{c}, 너만 보면 내 젊을 적 생각이 난다."', '"늙은이 걱정은 말고 네 길 가라. …그래도 가끔은 와라."'],
    ['"내가 눈 감을 때 곁에 있을 사람은 너다."', '"{c}, 이 늙은이가 너 하나는 잘 봤다."'],
  ],
  up: [
    ['"또 너냐."', '"할 말 있으면 짧게 해라."'],
    ['"그래, 별일 없지?"', '"요즘 어찌 지내나."'],
    ['"너 요새 제법이라더라."', '"한잔 할 테냐? 내가 산다."', '"무슨 일 있으면 나한테 먼저 말해."'],
    ['"너는 내 동생 같다. 아니, 동생이다."', '"누가 너 건드리면 나부터 나선다."'],
    ['"너 없으면 나도 없다. 알지?"', '"내 목숨 하나쯤은 네 몫으로 쳐 둬라."'],
  ],
  peer: [
    ['"…뭐야."', '"아는 척하지 마."'],
    ['"어, 왔냐."', '"오랜만이네."'],
    ['"야, 너 요즘 얼굴 보기 힘들다."', '"오늘은 내가 살게. 저번엔 네가 샀잖아."', '"너는 변한 게 없구나."'],
    ['"너랑 있으면 말을 안 해도 편해."', '"다른 놈들한텐 못 하는 얘긴데…"'],
    ['"네가 가는 데면 어디든 간다."', '"죽어도 같이 죽자고 했잖아. 잊지 마."'],
  ],
  down: [
    /* 아랫사람의 인사는 그 시대 말로(2026-12-09 감사: 문하 제자가 「안녕하세요, 문주」「저 많이 늘었죠?」) */
    ['"…예."', '"무슨 일이십니까."'],
    ['"{c}, 오셨습니까."', '"{c}, 평안하셨습니까."'],
    ['"{c}! 기다리고 있었습니다."', '"{c}, 한번 봐 주십시오. 그사이 손이 조금 늘었습니다."'],
    ['"{c}처럼 되는 것이 제 바람입니다."', '"{c}께서 하라시면 무엇이든 하겠습니다."'],
    ['"{c}는 제 목숨보다 귀한 분입니다."', '"{c} 앞을 막는 놈은 제가 먼저 벱니다."'],
  ],
};
// 관계가 말투를 덮는 경우(연인·제자·수하·스승)
const REL_VOICE = {
  love: [['"…왜 왔어."', '"할 말 없으면 가."'], ['"왔어?"', '"밥은?"'], ['"{c}, 늦었잖아. …보고 싶었어."', '"이번엔 오래 있어?"'], ['"다치지 말라고 했잖아. 또 어디 다쳤어?"', '"네가 칼 들고 나가면 나는 밤새 못 자."'], ['"어디 가든 돌아만 와. 그거면 돼."', '"다음 생에도 나 찾아와야 돼."']],
  disc: [['"…예, 사부님."', '"알겠습니다."'], ['"사부님, 오늘은 무엇을 배웁니까?"', '"사부님, 다녀오셨습니까."'], ['"사부님! 어제 그 초식, 밤새 했습니다."', '"사부님 칼은 언제 봐도 다릅니다."'], ['"사부님 이름에 먹칠하지 않겠습니다."', '"제가 사부님 등을 지키겠습니다."'], ['"사부님을 만난 게 제 평생의 복입니다."', '"사부님이 가시는 길이 제 길입니다."']],
  men: [['"…분부만 하시오."', '"돈만 제때 주면 되오."'], ['"{c}, 오늘은 뭘 합니까?"', '"애들 밥은 먹였습니다."'], ['"{c}, 애들이 요새 {c} 칭찬이 자자합니다."', '"{c} 밑에 있으니 굶을 걱정은 없소."'], ['"{c}를 따라온 게 내 평생 제일 잘한 일이오."', '"{c}가 가라면 불구덩이라도 갑니다."'], ['"{c}를 위해서라면 목이라도 내놓겠습니다."', '"{c}는 우리 애들의 하늘이오."']],
  master: [['"…수련은 하고 있느냐."', '"게으름 피우지 마라."'], ['"왔느냐. 손 내밀어 봐라."', '"요즘 무엇을 익히느냐."'], ['"{c}, 많이 늘었구나."', '"네 칼이 날로 맑아진다."'], ['"{c}, 너를 거둔 건 내 평생의 보람이다."', '"이제는 네가 나를 가르쳐야겠구나."'], ['"{c}, 내 모든 것을 너에게 주마."', '"나는 너를 자식으로 여긴다."']],
};
// 한집에 사는 집안 사람(2026-12-04 사용자 지적: 형제자매가 같이 안 사는 것 같다). 또래 인사 '오랜만이네'·'얼굴 보기 힘들다'는 따로 사는 사람 말이다
const HOME_VOICE = {
  parent: [['"…밥은 챙겨 먹어라."', '"말 시키지 마라. 피곤하다."'], ['"일어났느냐. 물 좀 길어 오너라."', '"늦게 다니지 마라."'], ['"{c}, 오늘은 어디 갔다 왔느냐."', '"손 씻고 와서 밥 먹어라."'], ['"{c}, 네가 있어 이 집이 돌아간다."', '"아프지만 마라. 그거면 된다."'], ['"{c}, 너는 내 자랑이다."', '"무슨 일이 있어도 이 집 문은 너한테 열려 있다."']],
  sib: [['"…내 거 건드리지 마."', '"저리 가."'], ['"야, 어머니가 부르셔."', '"이불 좀 개."'], ['"이거 반 줄게. 어머니한텐 비밀이다."', '"오늘 밤에 뒷산 갈래?"'], ['"누가 너 괴롭히면 나한테 말해."', '"너랑 한방 쓰는 게 제일 편하다."'], ['"우리 형제는 끝까지 같이다."', '"네가 어디 가든 나는 네 편이다."']],
};
const homeKin = (P, n) => !n.apart && !n.missing && n.home && n.home === P.place && has(n, ['아버지', '어머니', '형제자매']) && !(I().settledIn && I().settledIn(P));
/* after: 일을 함께 치른 끝에 붙는 말. 만날 때 하는 인사(「오랜만이네」「어, 왔냐」)는 뺀다(2026-12-17 정독: 석 달 빚을 함께 갚은 끝에 「오랜만이네.」) */
const GREET = /왔냐|오랜만|왔어\?|오셨습니까|다녀오셨|일어났느냐|또 너냐|무슨 일이십니까|왜 왔어|할 말 (없으면|있으면)|얼굴 보기 힘들|아는 척하지|어찌 지내나|별일 없지|평안하셨|^"…뭐야|^"…예\."|피곤하다|물 좀 길어|어디 갔다 왔느냐|손 씻고|늦었잖아|밥은\?|이번엔 오래 있어|수련은 하고 있느냐|손 내밀어 봐라|무엇을 익히느냐|무엇을 배웁니까|뭘 합니까/;
function voice(P, n, after) {
  if (after) { const v = voice(P, n); if (!GREET.test(v)) return v; const v2 = voice(P, n); return GREET.test(v2) ? '' : v2; }
  const s = stage(n); let pool;
  if (homeKin(P, n)) { const pool = HOME_VOICE[has(n, ['형제자매']) ? 'sib' : 'parent'][s], c = has(n, ['형제자매']) ? '' : (s >= 2 ? P.name : ''); const l = pk(P, pool.filter(l => c || !l.includes('{c}'))); return c ? l.replace(/\{c\}/g, c) : l; }
  if (has(n, LOVE) || has(n, ['마음에 둔 사람'])) pool = REL_VOICE.love[s];
  else if (has(n, ['제자'])) pool = REL_VOICE.disc[s];
  else if (has(n, ['수하'])) pool = REL_VOICE.men[s];
  else if (has(n, ['스승'])) pool = REL_VOICE.master[s];
  else pool = VOICE[ageRel(P, n)][s];
  const c = callMe(P, n) || (s >= 2 ? P.name : '');
  const l = pk(P, pool.filter(l => c || !l.includes('{c}')));
  return c ? l.replace(/\{c\}가/g, J(c, '이가')).replace(/\{c\}는/g, J(c, '은는')).replace(/\{c\}를/g, J(c, '을를')).replace(/\{c\}/g, c) : l;
}
BE.voice = voice; BE.callMe = callMe; BE.stage = stage;
// 사건 속 아는 사람의 첫마디: 반은 기존 관계별 말, 반은 호감·나이 말투
const oldBondTalk = LIFE.bondTalk;
// 아는 사람은 지난번과 달라진 나를 알아본다(다친 몸, 오른 경지, 높아진 이름, 세월, 굳어진 성정)
function noticeMe(P, n) {
  const i = I(), m = n.seenMe || {}, out = [], tone = toneOf(n), close = (n.bond || 0) >= 30;
  const yrs = m.y != null ? P.year - m.y : 0;
  if ((P.hurt || 0) >= 2) out.push(close ? (tone === 'cold' ? '"…또 다쳤군. 몸을 아껴라."' : '"얼굴이 왜 이래. 또 다쳤어?"') : '"몸이 성치 않아 보이오."');
  if (m.r != null && P.realm > m.r) out.push(tone === 'proud' ? '"…기세가 달라졌군. 인정하긴 싫지만."' : tone === 'tease' ? '"뭘 먹었길래 기세가 이래?"' : `"그새 한 단계 넘었구나. 기세가 다르다."`);
  if (m.f != null && i.stageOf(P.fame || 0) > m.f) out.push(close ? '"요즘 네 이름이 장터에서 들린다. 내가 다 뿌듯하더라."' : '"이름이 꽤 났더군."');
  if (m.inf != null && i.stageOf(P.infamy || 0) > m.inf) out.push(close ? '"요즘 네 소문이… 좋지가 않다. 무슨 일이냐."' : '"험한 소문이 돌더군."');
  // 같은 문파에서 날마다 보는 스승·동문은 '몇 해 만인가'를 하지 않는다(2026-12-04 QA: 사부가 '7년 만인가')
  const daily = (P.member && n.fid === P.member.fid) || (n.rels || []).some(r => /스승|사부|사형|사저|사제|사매|동문|배우자|정인|제자|수하|자식/.test(r)) || n.home === P.place; /* 제자·수하도 날마다 본다(2026-12-09 QA) */
  if (yrs >= 6 && !daily) out.push(P.age < 20 ? '"많이 컸구나. 몰라볼 뻔했다."' : P.age >= 50 && (n.age || 0) >= 45 ? '"우리 둘 다 늙었구나."' /* 젊은 사람이 '우리 늙었군요' 하지 않는다 */ : `"${I().nativeN(yrs)} 해 만인가. 세월 참 빠르다."`);
  if (i.hasTrait(P, '냉혈') && close) out.push('"눈빛이 예전보다 차가워졌어."');
  if (i.hasTrait(P, '쾌활') && close) out.push('"너랑 있으면 웃을 일이 생겨서 좋다."');
  n.seenMe = { y: P.year, r: P.realm, f: i.stageOf(P.fame || 0), inf: i.stageOf(P.infamy || 0) };
  return out.length && P.R() < 0.7 ? pk(P, out) : '';
}
BE.noticeMe = noticeMe;
LIFE.bondTalk = function (P, n) {
  // 원수·맞수나 사이가 틀어진 사람은 반가운 첫마디를 하지 않는다(2026-12-04 QA: 원수가 '9년 만인가. 세월 참 빠르다')
  if ((n.bond || 0) < 0 || (n.rels || []).some(r => /원수|맞수|배신/.test(r))) return '';
  const nt = noticeMe(P, n); if (nt) return `${I().J(n.name, '이가')} 나를 보자마자 말했다. ${nt}`;
  if (!oldBondTalk || P.R() < 0.5) { const v = voice(P, n); if (v) return `${I().J(n.name, '이가')} 먼저 말을 건넸다. ${v}`; }
  return oldBondTalk ? oldBondTalk(P, n) : '';
};

// ---------- 묻고 고르는 틀 ----------
// o: [{ t, h, need(P), go: function*(P, n) }]
// 대응 층(engine/repertoire.js)의 수 가운데 장면이 곧 결말인 것(route own·exit)은 바탕의 물러서는 길(없으면 해가 없는 마지막 길)에 얹힌다.
// 그 길의 결과·값까지 몰래 치르면 고른 수와 어긋난다(4차 검수 p10: 술자리의 수가 숨은 비무를, 비급 수가 숨은 도둑질을, 다툼 수가 숨은 가출을 치렀다).
// 그래서 대응 층의 수를 골랐고(choice.js가 P.curPick에 그 수의 글을 둔다) 이어진 길이 그 자리면 바탕 길은 걷지 않는다. 물러서는 길 판정은 repertoire.js exitOf와 같다
function rpOwn(P, labs, ch) { return !P.auto && !!P._dpOwn; } // 고른 것이 이 장면으로 끝나는 수인가. engine/choice.js가 그 답을 넘기는 동안만 켠다(예전엔 남아 있는 P.curPick 글로 짐작해, 묻지 않은 자리에서도 걸렸다. 2026-12-24)
BE.rpOwn = rpOwn;
function* ask(P, title, text, n, opts) {
  if(n?.storyOnly)return;
  const i = I(), l = opts.filter(o => !o.need || o.need(P, n));
  if (!l.length) return;
  if (LIFE.RP && n && typeof n === 'object') text = LIFE.RP.leadText(P, n, text); // 32단계: 지난 일을 짚는 한 줄(engine/rapport.js)
  const ch = P.auto ? LIFE.autoPick(P, l) : yield { ask: title, text, month: P.month, who: n, _own: 1, options: l.map(o => { const h = (typeof o.h === 'function' ? o.h(P) : o.h) || ''; return [o.t, LIFE.READ ? LIFE.READ.soft(P, h, n) : h]; }) };
  const rpPick = rpOwn(P, l.map(o => o.t), ch) ? P.curPick : null; // 대응 층의 수가 결말이면 바탕 길은 걷지 않는다
  i.say(P, text, 'bond', P.month); i.say(P, `▸ ${l[ch].t}`, 'pick', P.month);
  if (n && typeof n === 'object') (n.log = n.log || []).push(`${P.age}세 · ${title}`); // 인연 연대기
  if (rpPick) return rpPick;
  P.curPick=l[ch].t;
  const b0 = n && typeof n === 'object' ? (n.bond || 0) : 0, w0 = P.wealth || 0, foe0 = n && (n.rels || []).includes('원수');
  { const pc = P._ckCtx; P._ckCtx = LIFE.ctxLabel(`${title} · ${l[ch].t}`); try { yield* l[ch].go(P, n); } finally { P._ckCtx = pc; } }
  if (LIFE.RP && n && typeof n === 'object' && P.alive) { const bd = (n.bond || 0) - b0; LIFE.RP.noteEvent(P, n, title, l[ch].t, true, { bond: bd, gave: (P.wealth || 0) < w0 && bd > 0, enemy: !foe0 && (n.rels || []).includes('원수') }); LIFE.RP.saw(P, n); }
  return l[ch].t;
}
const ok = (P, k, dc, b) => I().check(P, k, dc, b || 0, P._ckCtx || '').ok; // 고른 길의 글이 판정 라벨이 된다(2026-12-24)
const tsum = (P, k) => I().fxAll(P, 'check').reduce((x, c) => x + ((c && c[k]) || 0), 0); // 특성의 새 판정 키(합격·유람·관상·통솔…)
const fx = function* (P, list, n) { yield* I().applyFx(P, list, n); };
const say = (P, s, k) => I().say(P, s, k || 'bond', P.month);
const J = (w, p) => I().J(w, p);
const cost = (P, lo) => Math.max(lo, Math.round(P.wealth * 0.08 * 100) / 100); // 처지에 맞는 액수: 재산의 8%, 최소 lo냥
const doc = P => Math.max((P.skill && P.skill.doctor) || 0, (P.skill && P.skill.herb) || 0) >= 100;
const lightArt = P => P.arts.some(a => !a.lock && /^(경공|신법|보법)$/.test(a.def.k));

// ---------- 스승 ----------
const MASTER = [
  { k: 'ill', on: (P, n) => (n.age || 0) >= 58, title: '스승의 병',
    s: (P, n) => `스승 ${J(n.name, '이가')} 앓아누웠다는 전갈이 왔다. 기침 끝에 피가 섞인다고 한다. ${stage(n) >= 3 ? '누운 자리에서도 내 안부부터 물었다고 한다.' : '스승은 아무에게도 알리지 말라 했다고 한다.'}`,
    o: [
      { t: '곁에 머물며 간병한다', h: '한 철 수련을 쉰다. 사이가 깊어진다', go: function* (P, n) { say(P, `한 철 동안 ${n.name}의 머리맡을 지켰다. 어느 밤 스승이 눈을 떴다. ${pk(P, stage(n) >= 3 ? ['"…너였구나. 꿈에 네 어릴 적 모습이 보이더라."', '"내가 너한테 해 준 게 뭐가 있다고."', '"울지 마라. 아직 안 죽는다."'] : ['"수련은 어쩌고 여기 있느냐."', '"…고생이 많구나."'])} 약사발을 받아 든 손이 작아져 있었다.`); yield* fx(P, ['bond+15', 'grow:성품'], n); } },
      { t: '이름난 의원과 약재를 사서 보낸다', h: P => `${I().money(cost(P, 2))}`, need: P => P.wealth >= cost(P, 2) + 1, go: function* (P, n) { P.wealth -= cost(P, 2); say(P, `가장 이름난 의원을 모셔 보냈다. 석 달 뒤 짧은 서신이 왔다. "돈 쓰지 마라. 그 돈으로 네 칼이나 벼려라." 글씨가 전보다 힘 있었다.`); yield* fx(P, ['bond+8'], n); } },
      { t: '직접 맥을 짚고 약을 달인다', h: '의술', need: doc, go: function* (P, n) { if (ok(P, '학식', 50)) { say(P, `맥을 짚으니 폐경이 막혀 있었다. 사흘 밤낮 약을 달였다. 스승이 일어나 앉으며 웃었다. "칼만 가르쳤더니 의술은 언제 익혔느냐."`, 'ok'); yield* fx(P, ['bond+18', 'fame+10'], n); } else { say(P, '약을 달였지만 병은 쉽게 물러가지 않았다. 그래도 스승은 내 약만 마셨다.', 'muted'); yield* fx(P, ['bond+8'], n); } } },
      { t: '내력으로 막힌 기혈을 풀어 드린다', h: '스승보다 경지가 높아야 한다', need: (P, n) => P.realm > (n.realm || 0), go: function* (P, n) { if (ok(P, '정신력', 55)) { say(P, `스승의 등에 손을 대고 내력을 밀어 넣었다. 한 시진 뒤 스승이 검은 피를 토하고 숨을 골랐다. "…제자에게 목숨을 빚지는구나." 목소리가 떨렸다.`, 'ok'); yield* fx(P, ['bond+20'], n); n.age = Math.max(40, (n.age || 60) - 3); } else { say(P, '내력을 밀어 넣다 기혈이 엉켰다. 스승도 나도 한동안 앓았다.', 'ng'); yield* fx(P, ['hurt:경상', 'bond+6'], n); } } },
      { t: '바빠서 서신만 보낸다', go: function* (P, n) { say(P, `서신 한 장을 보냈다. 답은 오지 않았다. ${stage(n) >= 3 ? '스승은 그 서신을 베개 밑에 두었다고 나중에 들었다.' : ''}`, 'muted'); yield* fx(P, ['bond-6'], n); } },
    ] },
  { k: 'foe', on: (P, n) => (n.realm || 0) >= 1 && P.realm >= 1, title: '스승의 옛 원수',
    s: (P, n) => `낯선 무인이 ${n.org ? '산문 아래서' : '집 앞에서'} ${n.name}의 이름을 불렀다. "삼십 년 전 빚을 받으러 왔다." 스승은 ${(n.age || 50) >= 60 ? '이제 칼이 무겁다. 그래도 일어서려 한다.' : '말없이 칼을 집어 들었다.'}`,
    o: [
      { t: '"제가 대신 나서겠습니다."', h: '싸움', go: function* (P, n) { const i = I(); const f = i.makeNpc(P, `${n.name}의 옛 원수`, [0, 1], { band: [Math.max(1, (n.realm || 1)), Math.min(6, (n.realm || 1) + 1)], martial: true }); const r = yield* i.fightAsk(P, f, '스승의 옛 원수', { why: `스승 ${n.name}의 삼십 년 묵은 빚` }); if (!P.alive) return; if (r && r.win) { say(P, `원수가 물러가며 말했다. "좋은 제자를 두었군." 스승은 한참 내 등을 보다 돌아섰다. ${voice(P, n, 1)}`, 'ok'); yield* fx(P, ['bond+15', 'fame+30'], n); } else { say(P, `쓰러진 나를 스승이 일으켰다. "내 빚을 네가 질 까닭은 없다." 스승이 칼을 들었다. ${(n.realm || 0) >= (f.realm || 0) ? '해가 지기 전에 원수가 칼을 거두고 물러갔다. 스승의 소매가 붉게 젖어 있었다.' : '스승은 왼팔 한 군데를 내주고서야 빚을 갚았다. 원수는 그걸로 됐다며 떠났다.'}`, 'ng'); yield* fx(P, ['bond+8'], n); } } },
      { t: '두 사람 사이의 사연부터 묻는다', h: '언변', go: function* (P, n) { if (ok(P, '언변', 50)) { say(P, `원수의 이야기를 끝까지 들었다. 삼십 년 전 스승이 그의 형을 베었다. 형이 먼저 마을을 불태웠다는 것은 그도 몰랐다. 스승이 처음으로 그날 일을 털어놓았다. 원수는 오래 말이 없다가 돌아갔다.`, 'ok'); yield* fx(P, ['bond+10', 'align+3', 'real+5'], n); } else { say(P, '"말로 될 일이 아니다." 원수가 칼을 뽑았다. 스승이 내 앞을 막아섰다.', 'ng'); yield* fx(P, ['bond+4'], n); } } },
      { t: '내 이름으로 물러가게 한다', h: '명성', need: P => I().stageOf(P.fame) >= 3, go: function* (P, n) { say(P, `"이분은 내 스승이오. 빚이 있다면 나를 거쳐 받으시오." 원수의 얼굴빛이 변했다. 내 이름을 아는 눈치였다. 그는 칼을 거두고 떠났다. 스승이 쓴웃음을 지었다. "제자 이름 덕을 보는 날이 오는구나."`, 'ok'); yield* fx(P, ['bond+8', 'fame+20'], n); } },
      { t: '스승의 싸움이니 지켜본다', go: function* (P, n) { const w = (n.realm || 0) >= 3 || P.R() < 0.5; say(P, w ? '스승의 칼이 마지막에 원수의 칼을 부러뜨렸다. 스승은 내 쪽을 보지 않았다.' : '스승이 피를 흘리며 무릎을 꿇었다. 원수가 침을 뱉고 떠났다. 스승은 그날 이후 나를 덜 불렀다.', w ? 'muted' : 'ng'); yield* fx(P, [w ? 'bond+0' : 'bond-10'], n); } },
    ] },
  { k: 'drink', on: (P, n) => stage(n) >= 2 && P.age >= 18, title: '스승과의 술자리',
    s: (P, n) => `${J(n.name, '이가')} 드물게 술을 권했다. ${voice(P, n, 1)} 잔이 몇 순배 돌자 스승이 젊은 날 이야기를 꺼냈다.`,
    o: [
      { t: '요즘 막힌 고민을 털어놓는다', go: function* (P, n) { say(P, `"${pk(P, ['내 칼이 어디로 가는지 모르겠습니다', '이 길이 맞는지 모르겠습니다', '사람을 베고 나서 잠을 못 잡니다'])}." 스승이 한참 잔을 굴렸다. "나도 그랬다. 답은 없다. 다만 멈추지 마라." 그 말이 오래 남았다.`); yield* fx(P, ['bond+8', 'grow:정신력'], n); } },
      { t: '스승이 가장 후회하는 일을 묻는다', h: '사이가 깊어야 답한다', go: function* (P, n) { if (stage(n) >= 3) { n.know = Math.min(5, (n.know || 1) + 1); say(P, `스승이 오래 말이 없었다. "${pk(P, ['사형 하나를 버리고 왔다. 살릴 수 있었는데', '사랑한 사람을 두고 강호로 나왔다', '내 스승의 마지막을 지키지 못했다'])}." 처음 듣는 이야기였다. 스승의 잔에 술을 채웠다.`); yield* fx(P, ['bond+12'], n); } else { say(P, '"쓸데없는 걸 묻는구나." 스승은 잔을 비우고 일어섰다.', 'muted'); yield* fx(P, ['bond-2'], n); } } },
      { t: '스승께 한 수 청한다', h: '술김의 비무', need: P => P.realm >= 1, go: function* (P, n) { const r = yield* I().fightAsk(P, n, '술자리의 비무', { spar: true, quiet: true }); if (!P.alive) return; say(P, r && r.win ? '스승이 술잔을 든 채 웃었다. "취해서 진 거다. 알지?"' : '스승이 젓가락으로 내 손목을 툭 쳤다. "아직 멀었다." 즐거운 목소리였다.', 'ok'); yield* fx(P, ['bond+6'], n); } },
    ] },
];

// ---------- 연인·배우자 ----------
const LOVER = [
  { k: 'quarrel', rep: 2, on: () => true, title: '다툼',
    s: (P, n) => { const why = P.flags.gongjeok ? '내 목에 걸린 추살령' : (P.hurt || 0) >= 1 ? '또 다쳐 돌아온 내 몸' : P.member ? '사문 일로 늘 비우는 자리' : '칼 들고 떠도는 내 삶'; return `${J(n.name, '과와')} 크게 다퉜다. 까닭은 ${why}이다. ${pk(P, ['"나는 언제까지 기다리기만 해야 돼?"', '"네가 죽으면 나는 어떡하라고."', '"칼이 나보다 소중해?"'])}`; },
    o: [
      { t: '사과하고 한 철 곁에 머문다', h: '수련이 늦어진다', go: function* (P, n) { say(P, `칼을 걸어 두고 한 철을 ${n.name} 곁에서 보냈다. 장을 보고, 마당을 쓸고, 밤이면 등잔 아래 이야기를 했다. ${voice(P, n, 1)}`); yield* fx(P, ['bond+15'], n); } },
      { t: '칼을 쥔 까닭을 털어놓는다', h: '언변', go: function* (P, n) { if (ok(P, '언변', 45, stage(n) * 5)) { say(P, `왜 칼을 놓을 수 없는지 처음으로 다 말했다. ${J(n.name, '이가')} 한참 울다 내 손을 잡았다. "그럼 꼭 돌아와. 약속해."`, 'ok'); yield* fx(P, ['bond+10'], n); } else { say(P, '말을 할수록 엇나갔다. 문이 닫혔다. 이튿날 아침상은 차려져 있었지만 말은 없었다.', 'ng'); yield* fx(P, ['bond-6'], n); } } },
      { t: '마음을 담은 선물을 건넨다', h: P => `${I().money(cost(P, 1))}`, need: P => P.wealth >= cost(P, 1) + 0.5, go: function* (P, n) { P.wealth -= cost(P, 1); const g = pk(P, ['옥비녀', '비단 한 필', '은가락지', '향낭']); say(P, `${J(g, '을를')} 건넸다. ${J(n.name, '이가')} 받아 들고 한숨을 쉬었다. "이런 걸로 넘어갈 줄 알고." 그래도 그날 밤 ${J(g, '을를')} 몇 번이나 만져 보았다.`); yield* fx(P, ['bond+6'], n); } },
      { t: '말없이 집을 나선다', go: function* (P, n) { say(P, `문을 나섰다. 등 뒤에서 아무 소리도 나지 않았다. ${stage(n) >= 3 ? '한 달 뒤 돌아왔을 때 내 방은 깨끗이 치워져 있었다.' : '그 뒤로 사이가 한참 식었다.'}`, 'muted'); yield* fx(P, ['bond-10'], n); } },
    ] },
  { k: 'danger', on: P => P.realm >= 1 && P.age >= 18, title: '노려지는 사람',
    s: (P, n) => `${J(n.name, '이가')} 장터에서 돌아오지 않았다. 문틈에 쪽지가 꽂혀 있었다. "네 사람이 보고 싶거든 성 밖 폐사로 혼자 오너라." ${P.flags.gongjeok ? '추살령을 노린 자들이다.' : '내게 원한을 품은 자의 짓이다.'}`,
    o: [
      { t: '혼자 폐사로 간다', h: '싸움', go: function* (P, n) { const i = I(); const f = i.makeNpc(P, '인질을 잡은 무리의 두목', [0, 1], { martial: true }); f.men = 4 + Math.floor(P.R() * 8); const r = yield* i.fightAsk(P, f, '폐사', { why: `잡혀간 ${n.name}` }); if (!P.alive) return; if (r && r.win) { say(P, `포박을 끊자 ${J(n.name, '이가')} 내 품에 무너졌다. ${voice(P, n, 1)} 떨리는 어깨를 오래 안고 있었다.`, 'ok'); yield* fx(P, ['bond+20'], n); } else { say(P, `쓰러진 나를 두고 놈들은 ${J(n.name, '을를')} 데려갔다. 열흘 뒤 몸값을 치르고서야 돌아왔다. 둘 다 한동안 말이 없었다.`, 'ng'); P.wealth = Math.max(0, P.wealth - cost(P, 1)); yield* fx(P, ['bond+5'], n); } } },
      { t: '수하들을 풀어 폐사를 에워싼다', h: '수하 다섯 이상', need: P => I().myMen(P) >= 5, go: function* (P, n) { if (ok(P, '지략', 45)) { say(P, `수하들이 밤새 폐사 둘레를 조였다. 새벽에 놈들이 겁을 먹고 ${J(n.name, '을를')} 두고 달아났다. ${J(n.name, '이가')} 수하들에게 일일이 고개를 숙였다.`, 'ok'); yield* fx(P, ['bond+15', 'fame+20'], n); } else { say(P, `에워싸는 기척을 들킨 놈들이 ${n.name}에게 칼을 댔다. 겨우 구했지만 팔에 깊은 상처가 남았다.`, 'ng'); yield* fx(P, ['bond+5'], n); } } },
      { t: '요구하는 몸값을 치른다', h: P => `${I().money(cost(P, 3))}`, need: P => P.wealth >= cost(P, 3), go: function* (P, n) { P.wealth -= cost(P, 3); say(P, `돈을 치렀다. ${J(n.name, '이가')} 돌아왔다. "다음엔 나 때문에 돈 쓰지 마." 그 말 끝이 떨렸다.`); yield* fx(P, ['bond+8'], n); } },
      { t: '관아에 알린다', h: '관과 끈이 있거나 이름이 있어야 움직인다', need: P => I().sideOf(P) === '관' || I().stageOf(P.fame) >= 3, go: function* (P, n) { say(P, `포졸들이 폐사를 덮쳤다. ${J(n.name, '은는')} 무사했다. 다만 놈들의 두목은 놓쳤다.`, 'ok'); yield* fx(P, ['bond+8'], n); } },
    ] },
  { k: 'date', rep: 3, on: () => true, title: '함께하는 밤',
    s: (P, n) => `${pk(P, ['등불 축제', '꽃놀이', '보름달 뜨는 밤', '첫눈 오는 날'])}이다. ${J(n.name, '이가')} 오늘만은 칼 이야기 하지 말자고 했다.`,
    o: [
      { t: '지붕 위로 안고 올라 달을 본다', h: '경공', need: lightArt, go: function* (P, n) { if ((n.bond || 0) >= 80) I().gainTrait(P, '연인의 등불', `${J(n.name, '과와')} 깊은 정을 나눴다.`); say(P, `${J(n.name, '을를')} 안고 지붕 위로 뛰어올랐다. 놀라 내 목을 끌어안던 팔이 이내 풀렸다. 발아래 등불이 강물처럼 흘렀다. "…무공도 쓸모가 있네."`, 'ok'); yield* fx(P, ['bond+12'], n); } },
      { t: '직접 깎은 비녀를 건넨다', h: '정교', go: function* (P, n) { if (ok(P, '정교', 45)) { say(P, `며칠 밤 깎은 나무 비녀를 건넸다. ${J(n.name, '이가')} 그 자리에서 머리에 꽂았다. "평생 이것만 할 거야."`, 'ok'); yield* fx(P, ['bond+12'], n); } else { say(P, `삐뚤빼뚤한 비녀였다. ${J(n.name, '이가')} 한참 웃다가 그래도 꽂았다.`, 'muted'); yield* fx(P, ['bond+7'], n); } } },
      { t: '시 한 수를 지어 읊는다', h: '학식', need: P => I().baseOf(P, '학식') >= 60, go: function* (P, n) { say(P, ok(P, '학식', 50) ? `달을 빌려 한 수 읊었다. ${J(n.name, '이가')} 끝 구절을 따라 읊으며 웃었다. 그 시는 그 뒤로 둘만 아는 말이 되었다.` : `시를 읊다 운이 틀렸다. ${J(n.name, '이가')} 깔깔 웃었다. "칼잡이가 무슨 시야." 그래도 즐거워 보였다.`, 'ok'); yield* fx(P, ['bond+9'], n); } },
      { t: '좋은 주루에서 한 상 차린다', h: P => `${I().money(cost(P, 0.5))}`, need: P => P.wealth >= cost(P, 0.5) + 0.3, go: function* (P, n) { P.wealth -= cost(P, 0.5); say(P, `창가 자리에 한 상을 차렸다. ${voice(P, n, 1)}`); yield* fx(P, ['bond+7'], n); } },
      { t: '둘이 손잡고 장터를 걷는다', go: function* (P, n) { say(P, `특별한 것은 없었다. 엿을 하나 나눠 먹고, 다리 위에서 오래 강을 봤다. ${voice(P, n, 1)}`); yield* fx(P, ['bond+6'], n); } },
    ] },
];

// ---------- 동료(사형제·벗) ----------
const PEERS = [
  { k: 'debt', on: (P, n) => (n.age || 20) >= 16, title: '동료의 빚',
    s: (P, n) => `${J(n.name, '이가')} 노름빚에 몰렸다. 빚쟁이들이 ${n.org ? `${n.org}에까지` : '집에까지'} 찾아와 행패를 부린다. ${stage(n) >= 2 ? (((n.age || 30) < P.age || (n.rels || []).some(r => /사제|제자|수하/.test(r)) ? `"…죄송합니다. 말씀드릴 데가 달리 없습니다."` : `"…미안하다. 너한테밖에 말할 데가 없다."`)) : (n.sex === 'f' ? '그녀는' : '그는') + ' 내게 아무 말도 하지 않았다. 남에게 들었다.'}`,
    o: [
      { t: '대신 갚아 준다', h: P => `${I().money(cost(P, 1))}`, need: P => P.wealth >= cost(P, 1) + 0.5, go: function* (P, n) { const paid=cost(P,1);P.wealth-=paid;n.debt=(n.debt||0)+paid;n.debtY=P.year;P.flags.softN = (P.flags.softN || 0) + 1; if (P.flags.softN >= 2) I().gainTrait(P, '정에 약한 사람', '또 아는 사람의 빚을 대신 갚았다.'); say(P, `빚을 갚아 주었다. ${J(n.name, '이가')} 고개를 들지 못했다. "꼭 갚을게." 갚겠다는 약속은 아직 약속이었다.`); yield* fx(P, ['bond+12'], n); } },
      { t: '빚쟁이들을 찾아가 담판한다', h: '위압', need: P => P.realm >= 1, go: function* (P, n) { if (ok(P, '위압', 50)) { say(P, `노름판 주인 앞에서 탁자를 손바닥으로 눌렀다. 탁자가 반으로 갈라졌다. "이자는 없는 걸로 하지." 주인이 장부에서 이자를 지웠다.`, 'ok'); yield* fx(P, ['bond+10', 'infamy+5'], n); } else { say(P, '담판은 주먹다짐이 됐다. 이자는 그대로였고 원한만 늘었다.', 'ng'); yield* fx(P, ['bond+4', 'hurt:경상'], n); } } },
      { t: '함께 일해 갚자고 한다', go: function* (P, n) { say(P, `석 달 동안 둘이 표국 짐을 지고 날랐다. 빚은 다 갚았고 ${J(n.name, '은는')} 노름판에 다시 가지 않았다. ${voice(P, n, 1)}`); yield* fx(P, ['bond+10', 'grow:지속'], n); } },
      { t: '스스로 해결하라 한다', go: function* (P, n) { say(P, `"네가 진 빚이다." ${J(n.name, '이가')} 아무 말 없이 돌아섰다.`, 'muted'); yield* fx(P, ['bond-8'], n); } },
    ] },
  { k: 'credit', on: (P, n) => !!P.member && sameGate(P, n), title: '가로챈 공', /* 사문을 떠난 뒤 옛 사형이 내 공을 가로채는 일은 없다(2026-12-08 플레이 QA) */
    s: (P, n) => `지난 일의 공이 ${n.name}에게 돌아갔다. 사실은 내가 한 일이다. ${stage(n) >= 3 ? `${J(n.name, '은는')} 내 눈을 피했다. 윗선에 바로잡을 기회를 놓친 것 같다.` : `${J(n.name, '은는')} 모른 척 웃고 있다.`}`,
    o: [
      { t: '단둘이 불러 따진다', go: function* (P, n) { if (stage(n) >= 2) { say(P, `"알아. 말하려 했는데…" ${J(n.name, '이가')} 그날 저녁 윗선에 찾아가 바로잡았다.`, 'ok'); yield* fx(P, ['bond+5', 'merit+8'], n); } else { say(P, `"증거 있어?" ${J(n.name, '이가')} 비웃었다. 그 뒤로 사이가 틀어졌다.`, 'ng'); yield* fx(P, ['bond-10'], n); } } },
      { t: '윗선에 사실대로 고한다', h: '지략', go: function* (P, n) { if (ok(P, '지략', 50)) { say(P, '증인을 세워 사실을 밝혔다. 공은 내게 돌아왔다. 다만 동문들 사이에 말이 많아졌다.', 'ok'); yield* fx(P, ['merit+12', 'bond-12'], n); } else { say(P, '윗선은 귀찮다는 듯 손을 내저었다. "동문끼리 공 다툼이라니."', 'ng'); yield* fx(P, ['merit-4', 'bond-6'], n); } } },
      { t: '넘어가 준다', h: '사이는 지킨다', go: function* (P, n) { say(P, `말하지 않았다. ${stage(n) >= 2 ? `몇 달 뒤 ${J(n.name, '이가')} 술을 사며 고개를 숙였다. "그때 고맙다. 평생 빚졌다."` : '공은 끝내 내 것이 되지 않았다.'}`, 'muted'); yield* fx(P, stage(n) >= 2 ? ['bond+10'] : ['merit-2'], n); } },
    ] },
  // 2026-12-14 사용자: 당가 본가에서 열 살 당소미가 「일을 나갔다가」 독 묻은 비수에 맞아 실려 왔다. 일 나가는 사람은 어른이고, 무슨 일로 어디서 당했는지 말한다.
  // 독을 다루는 집안 사람은 독 묻은 비수 하나에 숨이 넘어가지 않는다
  { k: 'hurt', on: (P, n) => P.realm >= 1 && (n.age || 20) >= 16, title: '쓰러진 동료',
    s: (P, n) => { const hf = n.fid || (LIFE.clanHome && LIFE.clanHome(P) && P.surname && String(n.name || '').startsWith(P.surname) ? P.member.fid : null), f = hf && I().facDef(hf), clan = f && f.lad === 'clan', poisonHouse = f && /독/.test((f.style && f.style.attr) || '');
      const job = clan ? pk(P, ['가문의 약재 수레를 호송하다', '가문 땅의 경계를 돌다', '가주의 서찰을 들고 이웃 고을에 다녀오다']) : f && !/소작|농부|어부|점소이|장사|행상|머슴|일꾼|짐꾼/.test(n.role || '') ? pk(P, f.lad === 'escort' ? ['표물을 호송하다', '표행을 마치고 돌아오다'] : f.lad === 'sect' ? ['사문의 심부름길에', '산 아래 일을 보러 갔다가'] : [`${f.n}의 일로 길을 나섰다가`, '맡은 일을 보러 갔다가']) : pk(P, ['품삯 일을 나갔다가', '짐을 지고 고개를 넘다']); /* 하는 일은 그 사람의 자리대로: 소작농 벗이 「사문의 표물을 호송」하지 않는다(2026-12-16 1배 QA) */
      const how = pk(P, ['산길에서 산적 떼를 만났다', '정체 모를 복면인 셋에게 둘러싸였다'].concat(poisonHouse ? ['매복한 궁수의 화살을 맞았다'] : ['독 묻은 비수에 맞았다']));
      return `${J(n.name, '이가')} ${job} ${how}. 피투성이로 실려 왔다. 숨이 가늘다.`; },
    o: [
      { t: '직접 응급 처치를 한다', h: '의술', need: doc, go: function* (P, n) { if (ok(P, '학식', 45)) { say(P, `독이 퍼지기 전에 상처를 째고 피를 빼냈다. 사흘 뒤 ${J(n.name, '이가')} 눈을 떴다. ${voice(P, n, 1)}`, 'ok'); yield* fx(P, ['bond+20'], n); } else { say(P, `손을 썼지만 늦었다. ${J(n.name, '은는')} 살았지만 한쪽 팔을 쓰지 못하게 됐다.`, 'ng'); yield* fx(P, ['bond+10'], n); } } },
      { t: '내력으로 심맥을 지킨다', h: '정신력', need: P => P.realm >= 2, go: function* (P, n) { if (ok(P, '정신력', 50)) { say(P, `밤새 등에 손을 대고 내력을 흘려 넣었다. 새벽에 ${n.name}의 숨이 고르게 돌아왔다. 나는 그 자리에서 잠들었다.`, 'ok'); yield* fx(P, ['bond+15'], n); } else { say(P, '내력이 바닥나 함께 쓰러졌다. 의원이 둘을 같이 눕혔다.', 'ng'); yield* fx(P, ['bond+8', 'hurt:경상'], n); } } },
      { t: '한 짓을 한 놈들을 쫓는다', h: '싸움', go: function* (P, n) { const i = I(); const f = i.makeNpc(P, `${i.J(n.name, '을를')} 해친 자`, [-1, 1], { martial: true }); const r = yield* i.fightAsk(P, f, '동료의 복수', { why: `${i.J(n.name, '을를')} 피투성이로 만든 일` }); if (!P.alive) return; say(P, r && r.win ? `돌아와 ${n.name}의 머리맡에 놈의 칼을 놓았다. ${J(n.name, '이가')} 희미하게 웃었다.` : '쫓다가 놓쳤다. 상처만 하나 더 얻었다.', r && r.win ? 'ok' : 'ng'); yield* fx(P, [r && r.win ? 'bond+15' : 'bond+5'], n); } },
      { t: '의원을 부르고 곁을 지킨다', go: function* (P, n) { say(P, `의원을 불러 놓고 밤을 새웠다. ${J(n.name, '은는')} 한 달 만에 일어났다.`); yield* fx(P, ['bond+8'], n); } },
    ] },
  { k: 'seat', on: (P, n) => !!P.member && P.age >= 16 && sameGate(P, n), title: '한 자리', // 다른 데 사는 벗과 한 자리를 다투지 않는다(2026-12-04 QA: 고향 노인이 후보)
    s: (P, n) => { const k = P.flags.bdSeatN = ((P.flags.bdSeatN || 0) + 1) % 3; return `${['위로 올라갈 자리가 하나 났다.', '윗자리 하나가 비었다.', '자리 하나를 두고 윗사람들이 사람을 고른다는 말이 돌았다.'][k]} 후보는 나와 ${I().J(n.name, '이다')}. ${stage(n) >= 3 ? `${J(n.name, '이가')} 먼저 말했다. "누가 되든 원망하지 말자."` : ['요즘 둘 사이에 말이 줄었다.', '연무장에서 눈이 마주치면 둘 다 먼저 고개를 돌렸다.', '밥자리에서 둘 다 그 이야기를 꺼내지 않았다.'][k]}`; },
    o: [
      { t: '정정당당 비무로 정하자 한다', h: '비무', need: P => P.realm >= 1, go: function* (P, n) { const r = yield* I().fightAsk(P, n, '자리를 건 비무', { spar: true }); if (!P.alive) return; if (r && n.alive === false) { say(P, `자리는 내게 왔다. ${n.name}의 이름은 그 자리에서 지워졌다. 아무도 축하한다는 말을 하지 않았다.`, 'ng'); } else if (r && r.win) { say(P, `자리는 내게 왔다. ${J(n.name, '이가')} 먼저 손을 내밀었다. ${stage(n) >= 2 ? '"축하한다. 진심이다."' : '그 손이 차가웠다.'}`, 'ok'); yield* fx(P, ['merit+15', stage(n) >= 2 ? 'bond+5' : 'bond-5'], n); } else { say(P, `자리는 ${n.name}에게 갔다. 그날 밤 ${J(n.name, '이가')} 술을 들고 찾아왔다.`, 'muted'); yield* fx(P, ['bond+5'], n); } } },
      { t: '자리를 양보한다', go: function* (P, n) { say(P, `"네가 해라. 나는 아직 칼이 덜 됐다." ${J(n.name, '이가')} 한참 나를 보다 고개를 숙였다. ${stage(n) >= 2 ? '그 빚을 ' + (n.sex === 'f' ? '그녀는' : '그는') + ' 평생 기억했다.' : ''}`); yield* fx(P, ['bond+15', 'merit-3'], n); } },
      { t: '뒤에서 윗선에 손을 쓴다', h: '지략. 들키면 사이가 끝난다', need: P => P.wealth >= 1, go: function* (P, n) { if (ok(P, '지략', 55)) { say(P, '장로에게 선물을 넣었다. 자리는 내게 왔다. 아무도 몰랐다. 나만 알았다.', 'muted'); yield* fx(P, ['merit+15', 'align-5', 'wealth-1'], n); } else { say(P, `들켰다. ${J(n.name, '이가')} 내 앞에 침을 뱉었다. "너를 믿은 내가 바보지."`, 'ng'); yield* fx(P, ['bond-30', 'merit-10', 'rel:원수'], n); } } },
    ] },
];

// ---------- 수하 ----------
const MEN = [
  { k: 'pay', on: P => I().myMen(P) >= 5, title: '수하들의 불만',
    s: (P, n) => `${J(n.name, '이가')} 수하들을 대표해 찾아왔다. "${pk(P, ['몫이 너무 적소. 애들이 굶고 있소.', '석 달째 쉬지를 못했소. 애들이 지쳤소.', '지난 싸움에서 죽은 애들 식구는 누가 먹여 살리오.'])}" 뒤에서 수하들이 지켜보고 있다.`,
    o: [
      { t: '몫을 늘려 준다', h: P => `${I().money(cost(P, 1))}`, need: P => P.wealth >= cost(P, 1) + 0.5, go: function* (P, n) { P.wealth -= cost(P, 1); say(P, `몫을 늘렸다. 그날 밤 수하들 술자리에서 내 이름이 몇 번이고 불렸다. ${voice(P, n, 1)}`, 'ok'); yield* fx(P, ['bond+10'], n); } },
      { t: '앞장서 큰일을 따내 오겠다 한다', h: '풍모', go: function* (P, n) { if (ok(P, '풍모', 50)) { say(P, '"한 달만 기다려라. 배불리 먹게 해 주마." 한 달 뒤 정말로 큰 일감을 물어 왔다. 수하들이 웃었다.', 'ok'); yield* fx(P, ['bond+8', 'wealth+1', 'fame+10'], n); } else { say(P, '약속한 일감은 엎어졌다. 수하 몇이 짐을 쌌다.', 'ng'); I().loseMen && I().loseMen(P, Math.max(1, Math.round(I().myMen(P) * 0.15))); yield* fx(P, ['bond-5'], n); } } },
      { t: '본보기를 보인다', h: '위압. 사도·마도의 방식이다', need: P => ['사', '마'].includes(I().sideOf(P)) || P.align < -20, go: function* (P, n) { if (ok(P, '위압', 50)) { say(P, `앞에 나선 자의 손가락 하나를 꺾었다. "더 할 말 있는 놈?" 아무도 없었다. ${J(n.name, '은는')} 그 뒤로 내 눈을 똑바로 보지 않았다.`, 'ng'); I().gainTrait(P, '본보기의 공포', '본보기로 수하들을 눌렀다.'); yield* fx(P, ['bond-15', 'infamy+20', 'align-5'], n); } else { say(P, '본보기는 역효과였다. 밤사이 수하 여럿이 사라졌다.', 'ng'); I().loseMen && I().loseMen(P, Math.max(1, Math.round(I().myMen(P) * 0.3))); yield* fx(P, ['bond-10'], n); } } },
      { t: '말로 달랜다', h: '언변', go: function* (P, n) { say(P, ok(P, '언변', 50, tsum(P, '통솔') / 2) ? '죽은 이들의 이름을 하나하나 불렀다. 수하들이 고개를 숙였다. 몫은 그대로였지만 불만은 가라앉았다.' : '말은 길었지만 배는 부르지 않았다. 수하들 표정이 굳었다.', 'muted'); yield* fx(P, ['bond+3'], n); } },
    ] },
  { k: 'shield', on: P => P.realm >= 1, title: '대신 맞은 칼',
    s: (P, n) => `습격이 있었다. ${J(n.name, '이가')} 내 앞을 막아서다 칼을 맞았다. 쓰러지며 ${n.sex === 'f' ? '그녀가' : '그가'} 내 소매를 붙잡았다. "…식구들을, 부탁합니다."`,
    o: [
      { t: '그의 식구를 평생 돌보겠다고 약속한다', h: P => `${I().money(cost(P, 1))}`, need: P => P.wealth >= cost(P, 1), go: function* (P, n) { P.wealth -= cost(P, 1); say(P, `${n.name}의 늙은 어머니와 어린 동생에게 쌀과 돈을 보냈다. 소문이 돌자 수하들이 나를 보는 눈이 달라졌다.`, 'ok'); I().gainTrait(P, '수하의 하늘', '내 대신 칼을 맞은 수하의 식구를 거뒀다.'); yield* fx(P, ['bond+15', 'fame+15'], n); } },
      { t: '습격한 자들을 끝까지 쫓는다', h: '싸움', go: function* (P, n) { const i = I(); const f = i.makeNpc(P, '습격자의 우두머리', [0, 1], { martial: true }); const r = yield* i.fightAsk(P, f, '수하의 복수', { why: `내 대신 칼을 맞은 ${n.name}` }); if (!P.alive) return; say(P, r && r.win ? `돌아와 ${n.name}에게 말했다. "끝냈다." 그가 눈을 감고 웃었다.` : '놓쳤다. 상처 입은 수하 앞에 면목이 없었다.', r && r.win ? 'ok' : 'ng'); yield* fx(P, [r && r.win ? 'bond+12' : 'bond+3'], n); } },
      { t: '직접 상처를 꿰맨다', h: '의술', need: doc, go: function* (P, n) { say(P, `손수 상처를 꿰맸다. ${J(n.name, '이가')} 이를 악물며 웃었다. "{c} 바느질 솜씨가 칼 솜씨만 못하오."`.replace('{c}', callMe(P, n) || ''), 'ok'); yield* fx(P, ['bond+15'], n); } },
      { t: '치료비를 쥐여 주고 돌아선다', go: function* (P, n) { say(P, `은자 몇 냥을 쥐여 주었다. ${J(n.name, '은는')} 고맙다고 했지만 눈빛이 조금 식었다.`, 'muted'); yield* fx(P, ['bond+2'], n); } },
    ] },
  { k: 'mole', on: P => I().myMen(P) >= 8, title: '수상한 수하',
    s: (P, n) => `요즘 일이 자꾸 새어 나간다. ${J(n.name, '이가')} 밤마다 몰래 나간다는 말이 들린다. ${stage(n) >= 3 ? '믿고 싶지 않다. 오래 나를 따른 사람이다.' : ''}`,
    o: [
      { t: '뒤를 밟는다', h: '수읽기', go: function* (P, n) { if (ok(P, '수읽기', 50, tsum(P, '관상') / 2)) { if (stage(n) >= 3 || P.R() < 0.5) { say(P, `${J(n.name, '은는')} 밤마다 병든 누이를 보러 가고 있었다. 일이 새어 나간 곳은 다른 놈이었다. 그놈을 내쫓았다. ${J(n.name, '이가')} 나중에 알고 울었다.`, 'ok'); yield* fx(P, ['bond+10'], n); } else { say(P, `${J(n.name, '은는')} 적의 사람과 만나고 있었다. 그 자리에서 붙잡았다. "…미안하오. 식구들이 잡혀 있소." 사정은 딱했지만 둘 수는 없었다.`, 'ng'); n.rels = n.rels.filter(r => r !== '수하'); yield* fx(P, ['bond-20'], n); } } else { say(P, '뒤를 밟다 놓쳤다. 의심만 깊어졌다.', 'muted'); yield* fx(P, ['bond-3'], n); } } },
      { t: '거짓 정보를 흘려 덫을 놓는다', h: '지략', go: function* (P, n) { if (ok(P, '지략', 55)) { say(P, `${n.name}에게만 거짓 정보를 흘렸다. 아무 일도 일어나지 않았다. 그는 아니었다. 다른 놈에게 흘린 정보가 적에게 갔다. 쥐를 잡았다.`, 'ok'); yield* fx(P, ['fame+10'], n); } else { say(P, '덫은 헛돌았다. 수하들 사이에 의심만 퍼졌다.', 'ng'); yield* fx(P, ['bond-5'], n); } } },
      { t: '불러서 정면으로 묻는다', go: function* (P, n) { say(P, stage(n) >= 2 ? `"나를 의심하오?" ${J(n.name, '이가')} 웃옷을 벗어 등의 칼자국들을 보였다. "이게 다 {c} 앞에서 맞은 거요." 할 말이 없었다.`.replace('{c}', callMe(P, n) || '당신') : `${J(n.name, '은는')} 펄쩍 뛰었다. 진실은 알 수 없었다.`, 'muted'); yield* fx(P, [stage(n) >= 2 ? 'bond+5' : 'bond-5'], n); } },
    ] },
];

// ---------- 제자 ----------
const DISC = [
  { k: 'stray', on: (P, n) => (n.age || 15) >= 14, title: '제자의 곁눈질',
    s: (P, n) => `제자 ${J(n.name, '이가')} 몰래 다른 무공 책을 들여다보다 들켰다. ${pk(P, ['빠른 길을 약속하는 사파의 심법이다', '이름난 문파의 비급을 베낀 것이다', (LIFE.MAD && LIFE.MAD.demon(P)) || (P.member && (I().facDef(P.member.fid) || {}).t === '마') ? '다른 교단의 사술 섞인 마공이다' : '피 냄새 나는 마공의 초입이다'])}. ${J(n.name, '이가')} 고개를 들고 말했다. "사부님 무공은 너무 느립니다."`, /* 말한 사람을 밝힌다. 대사가 「나」로 붙던 것(2026-12-16 1배 QA) */
    o: [
      { t: '엄하게 꾸짖고 책을 태운다', go: function* (P, n) { say(P, `책을 태웠다. ${J(n.name, '이가')} 무릎을 꿇었지만 눈에 불만이 남았다.`, 'muted'); yield* fx(P, ['bond-5'], n); } },
      { t: '그 길의 끝을 직접 보여 준다', h: '제자보다 경지가 높아야 한다', need: (P, n) => P.realm >= (n.realm || 0) + 1, go: function* (P, n) { say(P, `제자 앞에서 그 책의 초식을 펼쳐 보이고, 내 무공으로 하나하나 깨뜨렸다. "빠른 길은 빨리 막힌다." 제자가 오래 말이 없다가 고개를 숙였다. ${voice(P, n, 1)}`, 'ok'); yield* fx(P, ['bond+12'], n); } },
      { t: '왜 조급한지 묻는다', h: '언변', go: function* (P, n) { if (ok(P, '언변', 40, stage(n) * 5)) { say(P, `"…고향 형이 산적에게 죽었습니다. 빨리 강해져야 합니다." 그날부터 제자의 수련을 둘로 나눴다. 하나는 칼, 하나는 마음.`, 'ok'); yield* fx(P, ['bond+12'], n); n.know = Math.min(5, (n.know || 1) + 1); } else { say(P, '"말해도 모르십니다." 제자가 입을 닫았다.', 'muted'); yield* fx(P, ['bond-2'], n); } } },
    ] },
  { k: 'proud', on: (P, n) => (n.realm || 0) >= 1, title: '제자의 첫 승',
    s: (P, n) => `제자 ${J(n.name, '이가')} 처음으로 다른 문하 사람과 겨뤄 이겼다. 흙투성이로 달려와 외쳤다. ${pk(P, ['"사부님! 이겼습니다! 가르쳐 주신 대로 했습니다!"', '"사부님, 제가… 제가 이겼습니다!"', '"보셨습니까, 사부님! 셋째 초식이 들어갔습니다!"'])}`,
    o: [
      { t: '크게 칭찬하고 술을 내린다', go: function* (P, n) { say(P, '처음으로 제자와 잔을 나눴다. 제자가 두 잔 만에 얼굴이 빨개져 울기 시작했다. "사부님이 처음으로 웃으셨습니다."', 'ok'); yield* fx(P, ['bond+10'], n); } },
      { t: '이긴 싸움의 허점을 짚어 준다', h: '이해', go: function* (P, n) { say(P, ok(P, '이해', 45) ? '세 번째 합에서 진 것이나 다름없었다는 것을 짚어 주었다. 제자가 얼굴을 붉히다 이내 고개를 끄덕였다. 다음 날 새벽 제일 먼저 연무장에 나와 있었다.' : '허점을 짚었지만 제자는 들뜬 마음에 듣지 않았다.', 'muted'); yield* fx(P, ['bond+5', 'grow:이해'], n); } },
      { t: '내가 쓰던 칼을 물려준다', h: '정을 크게 쌓는다', need: (P, n) => stage(n) >= 2, go: function* (P, n) { say(P, `젊은 날 쓰던 칼을 건넸다. 제자가 두 손으로 받아 들고 한참 들여다보았다. "평생 지니겠습니다." 칼집에 새긴 흠집 하나하나를 손가락으로 쓸었다.`, 'ok'); yield* fx(P, ['bond+18'], n); } },
    ] },
];



// ---------- 생이 끝날 때: 남은 사람들의 말, 가장 오래 함께한 사람, 문파 계보(하면 좋을 것 1·2·3) ----------
const LAST = {
  love: { warm: ['"먼저 가면 어떡해요. 기다리라고 했잖아요."', '"다음 생에도 찾아갈게요. 그때는 오래 있어요."'], cold: ['"…약속을 어겼군. 끝까지 같이 가자던."'], proud: ['"나를 두고 가다니. 용서 안 해."'], shy: ['"…고맙다는 말, 한 번도 제대로 못 했는데."'], tease: ['"바보. 끝까지 사람 속을 썩이네."'], plain: ['"좋은 사람이었어요. 내게는 제일."'] },
  disc: { warm: ['"사부님께 배운 칼로 사부님 이름을 지키겠습니다."'], cold: ['"…가르침은 다 받았습니다. 남은 길은 제가 갑니다."'], proud: ['"사부님을 넘어서는 걸 보여 드리고 싶었는데."'], shy: ['"사, 사부님… 아직 여쭐 게 많은데…"'], tease: ['"잔소리 안 들으니 이상하네요, 사부님."'], plain: ['"사부님의 제자였던 것이 제 평생 자랑입니다."'] },
  master: { warm: ['"제자가 먼저 가다니. 이 늙은이를 두고."'], cold: ['"…가르친 보람은 있었다."'], proud: ['"내 제자다. 그것으로 됐다."'], shy: ['"…잘 컸었는데."'], tease: ['"이 녀석, 끝까지 스승 말을 안 듣는구나."'], plain: ['"좋은 제자였다."'] },
  men: { warm: ['"대장 없이 우리끼리 어떻게 하라고."'], cold: ['"…따를 만한 사람이었다."'], proud: ['"내가 섬긴 사람은 평생 하나다."'], shy: ['"대, 대장님…"'], tease: ['"대장, 술값은 누가 내고."'], plain: ['"모실 수 있어서 좋았습니다."'] },
  parent: { warm: ['"자식을 먼저 보내는 어미 아비 마음을 알기나 하느냐."', '"아가, 이제 아프지 마라."'], cold: ['"…못난 것. 부모보다 먼저 가다니."'], proud: ['"내 자식이다. 누구보다 당당하게 살았다."'], shy: ['"…밥은 먹고 다녔는지, 그것만 묻고 싶구나."'], tease: ['"어릴 적부터 말을 안 듣더니, 끝까지."'], plain: ['"잘 살았다, 내 새끼."'] },
  child: { warm: ['"아버지처럼 살게요."', '"가르쳐 주신 거, 하나도 안 잊을게요."'], cold: ['"…남기신 것은 제가 지키겠습니다."'], proud: ['"이제 제가 그 이름을 이어 갑니다."'], shy: ['"…더 자주 찾아뵐걸."'], tease: ['"잔소리가 벌써 그립네요."'], plain: ['"편히 쉬세요."'] },
  kin: { warm: ['"우리 형제 가운데 제일 멀리 간 사람이었다."'], cold: ['"…피는 못 속인다더니."'], proud: ['"우리 집안의 자랑이었다."'], shy: ['"어릴 적 업어 주던 등이 생각난다."'], tease: ['"어릴 때 내 떡 뺏어 먹던 놈이."'], plain: ['"형제였다. 그거면 됐다."'] },
  peer: { warm: ['"좋은 벗이었다. 정말로."'], cold: ['"…술 한잔 할 사람이 줄었군."'], proud: ['"내 맞수는 그 사람 하나였다."'], shy: ['"…같이 걸었던 길, 다 기억할게."'], tease: ['"먼저 가서 좋은 자리 잡아 둬라."'], plain: ['"함께해서 좋았다."'] },
};
const YOUNG = {
  parent: { warm: ['"아가, 거기서는 배곯지 말고 아프지도 마라."', '"한 번만 더 엄마 하고 불러 다오."'], cold: ['"…내가 더 챙겼어야 했다."'], proud: ['"이 아이가 자랐으면 어떤 사람이 됐을지…"'], shy: ['"…밥이라도 실컷 먹일걸."'], tease: ['"말 안 듣던 녀석이, 이것만은 말을 들어 주지."'], plain: ['"너무 일찍 갔다."', '"꽃도 못 피우고 갔구나."'] },
  kin: { warm: ['"내가 업어 키웠는데."'], cold: ['"…같이 놀아 줄걸."'], proud: ['"우리 막내가 제일 똑똑했는데."'], shy: ['"…싸운 거, 미안하다는 말을 못 했다."'], tease: ['"내 팽이 다 가져가도 되니까 돌아와."'], plain: ['"같이 크자고 했는데."'] },
  peer: { warm: ['"내일 또 놀자고 했잖아."'], cold: ['"…그날 같이 갈걸."'], proud: ['"걔가 우리 동네에서 제일 빨랐다."'], shy: ['"…빌린 구슬, 아직 못 돌려줬는데."'], tease: ['"바보, 숨바꼭질은 이렇게 하는 게 아니야."'], plain: ['"착한 애였다."'] },
};
function lastWord(P, n) {
  const t = toneOf(n), rels = n.rels || [];
  const k = has(n, LOVE) ? 'love' : has(n, ['아버지', '어머니']) ? 'parent' : has(n, ['자식']) ? 'child' : has(n, ['형제자매', '사촌']) ? 'kin' : has(n, ['제자']) ? 'disc' : has(n, ['스승']) ? 'master' : has(n, ['수하']) ? 'men' : 'peer';
  let w = pk(P, (LAST[k][t] || LAST[k].plain));
  // 어려서 간 아이에게 "잘 살았다", "제일 멀리 간 사람"은 맞지 않는다(2026-12-03 QA: 한 살에 마마로 간 아이)
  if (P.age < 15 && (k === 'parent' || k === 'kin' || k === 'peer')) w = pk(P, (YOUNG[k] || {})[t] || YOUNG[k].plain);
  // 서른 전에 자식을 앞세운 부모는 '잘 살았다'고 하지 않는다. 한자리에서 같은 말을 두 번 하지도 않는다
  if (k === 'parent' && P.age < 30 && /잘 살았다|당당하게 살았다/.test(w)) w = pk(P, LAST.parent.warm.concat(LAST.parent.shy || []));
  const said = P._lastSaid || (P._lastSaid = []); if (said.includes(w)) { const alt = Object.values(P.age < 15 && YOUNG[k] ? YOUNG[k] : LAST[k]).flat().filter(x => !said.includes(x) && !(k === 'parent' && P.age < 30 && /잘 살았다|당당하게 살았다/.test(x))); if (alt.length) w = pk(P, alt); } said.push(w);
  if (k === 'child') w = w.replace('아버지처럼', P.sex === 'f' ? '어머니처럼' : '아버지처럼');
  if (k === 'parent') w = w.replace('어미 아비', has(n, ['어머니']) ? '어미' : '아비');
  // 「아가」는 어린 자식에게 하는 말이다(2026-12-15 감사: 아버지가 마흔 넘은 아들에게 「아가, 이제 아프지 마라」). 다 큰 자식에게는 이름을 부른다
  if (k === 'parent' && P.age >= 20 && /^"아가, /.test(w)) { const nm = String(P.name || '').slice(-2), c = nm.charCodeAt(nm.length - 1) - 0xAC00; w = w.replace(/^"아가, /, `"${nm}${c >= 0 && c % 28 ? '아' : '야'}, `); }
  // 같은 말이 생마다 되풀이되지 않게: 벗의 말은 함께 지낸 햇수와 겪은 일로 고른다
  if (k === 'peer' && /좋은 벗이었다|함께해서 좋/.test(w)) { const yrs = n.since != null ? P.year - n.since : 0;
    w = pk(P, [w, yrs >= 20 ? `"스무 해 넘게 알았는데, 마지막 인사도 못 했다."` : yrs >= 8 ? `"그 사람 없는 장터는 처음 걸어 본다."` : `"알고 지낸 지 몇 해 안 됐는데. 더 알고 싶은 사람이었다."`, `"빚진 술이 석 잔이다. 갚을 데가 없어졌다."`, `"부르면 올 줄 알았다. 늘 그랬으니까."`]); }
  if (n.trips >= 3 && k === 'peer') w = pk(P, [`"${LIFE.timesWord ? LIFE.timesWord(n.trips) : '여러 번'}을 함께 넘겼다. 이번엔 혼자 가는구나."`, w]);
  if (n.duoN) w = pk(P, [`"「${n.duoN}」은 이제 반쪽짜리 초식이 됐다."`, w]);
  if (n.duoEp) w = pk(P, [`"「${n.duoEp}」이라는 이름은 이제 나 혼자 지고 간다."`, w]);
  void rels; return w;
}
BE.farewell = function (P) {
  const i = I(), gone = !P.alive;
  const near = P.bonds.filter(b => b.alive && !b.captive && !b.storyOnly && (b.bond || 0) >= 25 && !(b.rels || []).includes('원수') && (b.rels || []).length).sort((a, b) => (b.bond || 0) - (a.bond || 0)).slice(0, 3);
  if (near.length) {
    say(P, `${gone ? '떠난 뒤' : '마지막에'}, 남은 이들이 나를 두고 한마디씩 했다.`, 'big');
    for (const n of near) say(P, `${n.name}(${(n.rels || [])[0]}): ${lastWord(P, n)}`, 'bond');
    if (near.length >= 2) i.addAch(P, '남은 사람들의 말');
  }
  // 가장 오래 함께한 사람(2026-12-15 QA 다시): 죽은 해를 died·diedY 어느 쪽에 적었든 읽고, 갈라선 사람·한두 번 엮인 사람·원수·부모는 뺀다.
  // 햇수·나이는 숫자로 쓰지 않고(AGENTS.md), 원시 기록을 늘어놓지 않고 처음과 마지막 일만 이름으로 부른다
  const endY = b => b.alive === false ? (b.died ?? b.diedY ?? null) : P.year;
  const yrsOf = b => { const e = endY(b); return e == null ? null : e - b.since; };
  const CLOSE = ['배우자', '정인', '의형제', '스승', '제자', '벗', '형제자매', '사촌', '수하', '동문', '자식', '의부', '의모', '의자'];
  const long = P.bonds.filter(b => (b.log || []).length >= 3 && b.since != null && !b.apart && !b.storyOnly && yrsOf(b) != null && yrsOf(b) >= 3
    && (b.rels || []).some(r => CLOSE.includes(r)) && !(b.rels || []).some(r => ['아버지', '어머니', '원수'].includes(r)))
    .sort((a, b) => yrsOf(b) - yrsOf(a) || (b.log.length - a.log.length))[0];
  if (long) {
    const span = y => y < 5 ? '몇 해' : y < 10 ? '여러 해' : y < 20 ? '십여 년' : y < 30 ? '이십여 년' : y < 40 ? '삼십여 년' : y < 50 ? '사십여 년' : y < 60 ? '반백 년' : '한평생';
    const ageW = a => a < 10 ? '어린 날' : ['열', '스물', '서른', '마흔', '쉰', '예순', '일흔', '여든', '아흔'][Math.min(8, Math.floor(a / 10) - 1)] + ' 무렵';
    const titleOf = l => { const m = String(l).match(/·\s*([^—]+?)\s*(?:—|$)/); return m && !/\d/.test(m[1]) ? m[1].trim() : null; };
    const ts = [...new Set((long.log || []).map(titleOf).filter(Boolean))];
    const rel = (long.rels || []).find(r => CLOSE.includes(r));
    const dead = long.alive === false, dy = endY(long);
    let t = `가장 오래 함께한 사람, ${long.name}. ${rel ? I().J(rel, '으로') + ' ' : ''}${I().J(span(yrsOf(long)), '을를')} 곁에 두었다.`;
    if (ts.length >= 2) t += ' 좋은 날도 궂은 날도 함께 넘겼다.'; // 사건 제목(「산문 밤 순찰」)을 글에 내지 않는다(2026-12-24 고유선 기록)
    if (dead && dy != null && P.start && P.start.y != null) t += ` 내가 ${ageW(dy - P.start.y)}에 먼저 떠났다.`;
    say(P, t, 'bond');
  }
  const o = P.force && P.force.org;
  if (o && (o.direct || []).length) {
    const kids = id => P.bonds.filter(b => b.mst === id && (o.direct || []).includes(b.id));
    const tag = n => `${n.name}(${i.REALMS[n.realm || 0]}${n.alive ? '' : ', 고인'})`;
    const mine = kids('me'), others = P.bonds.filter(b => (o.direct || []).includes(b.id) && b.mst !== 'me');
    const rows = [`${P.force.name} 계보 — 개파조사 ${P.name}`];
    for (const d of mine) { const g = P.bonds.filter(b => b.mst === d.id); rows.push(`├ 친전제자 ${tag(d)}${g.length ? ` ─ 문하 ${g.map(tag).join(', ')}` : ''}`); }
    const byM = {}; for (const d of others) (byM[d.mst] = byM[d.mst] || []).push(d);
    for (const [mid, l] of Object.entries(byM)) { const m = P.bonds.find(b => b.id === +mid); if (m) rows.push(`├ ${m.sectPost ? m.sectPost + ' ' : ''}${m.name} ─ 문하 ${l.map(tag).join(', ')}`); }
    rows.push(`└ 일대 ${o.gen[1]}명 · 이대 ${o.gen[2]}명 · 삼대 ${o.gen[3]}명`);
    say(P, rows.join('<br>'), 'world');
    if (mine.some(d => P.bonds.some(b => b.mst === d.id)) || (P.legacyGen || 1) >= 3) i.addAch(P, '삼대 계보');
    if (o.gen[3] > 0 && o.gen[1] > 0 && P.year - (o.since || P.year) >= 20) i.addAch(P, '삼대 문파');
  }
  if ((P.legacyGen || 1) >= 3) i.addAch(P, '삼대 계보');
};
// ---------- 인연끼리의 사이(하면 좋을 것 5) ----------
// 지금까지 인연은 나를 가운데 둔 방사형이었다. 인연 둘 사이에 선을 긋는다: 질투, 맞수, 반목, 우정
const LINK_W = { friend: '벗이다', rival: '맞수다', cold: '서먹한 사이다', jealous: '서로를 꺼린다', learn: '서로 배우는 사이다', feud: '앙숙이다' };
const link = (a, b, k) => { (a.links = a.links || {})[b.id] = k; (b.links = b.links || {})[a.id] = k; };
const linked = (a, b) => (a.links || {})[b.id];
function pairs(P) {
  const ok = n => n.alive && !n.captive && (n.age || 20) >= 12 && !(n.rels || []).includes('원수');
  const love = I().relPeople(P, LOVE).filter(ok), comp = LIFE.D && LIFE.D.compOf ? LIFE.D.compOf(P) : null;
  const dis = I().relPeople(P, ['제자']).filter(ok), men = I().relPeople(P, ['수하']).filter(ok).concat(P.force && P.force.org ? (P.force.org.elders || []).map(id => P.bonds.find(b => b.id === id)).filter(b => b && ok(b)) : []);
  const pals = I().relPeople(P, PEER).filter(ok);
  const out = [];
  if (comp && love.length && !love.includes(comp) && !linked(comp, love[0])) out.push({ k: 'jealous', a: love[0], b: comp, w: 1.5 });
  if (dis.length >= 2) { const [a, b] = dis.slice().sort((x, y) => (y.realm || 0) - (x.realm || 0)); if (!linked(a, b)) out.push({ k: 'rival', a, b, w: 1.3 }); }
  if (men.length >= 2) { const a = pk(P, men), b = pk(P, men.filter(x => x !== a)); if (b && !linked(a, b)) out.push({ k: 'feud', a, b, w: 1 }); }
  // 서로 처음 보는 사이여야 한다: 같은 문파·같은 동네 사람끼리는 이미 안다(2026-12-16 사용자 QA: 같은 교도 마을 또래 둘이 「서로는 처음 본다」)
  if (pals.length >= 2) { const a = pk(P, pals), b = pk(P, pals.filter(x => x !== a && !(x.fid && x.fid === a.fid) && !(x.org && x.org === a.org) && !(x.home && x.home === a.home))); if (b && !linked(a, b)) out.push({ k: 'meet', a, b, w: 1 }); }
  return out;
}
const BETWEEN = {
  jealous: { title: '두 사람 사이', s: (P, a, b) => `${J(a.name, '이가')} ${b.name} 이야기만 나오면 말이 짧아진다. "요즘은 그 사람이랑만 다니더라." ${J(b.name, '은는')} ${b.name === a.name ? '' : '모른 척하지만'} 눈치를 챘다. 셋이 한자리에 앉으면 술잔만 오간다.`,
    o: [
      { t: '셋이 한자리에서 터놓고 이야기한다', h: '언변', go: function* (P, a, b) { if (ok(P, '언변', 50, stage(a) * 2)) { link(a, b, 'friend'); say(P, `밤새 셋이 술을 마셨다. 새벽녘 ${J(a.name, '이가')} ${b.name}의 잔을 채워 주었다. "…나 없을 때 이 사람 좀 잘 지켜 줘요."`, 'ok'); yield* fx(P, ['bond+6'], a); b.bond = (b.bond || 0) + 6; } else { link(a, b, 'jealous'); say(P, '이야기는 엇나갔다. 한 사람이 먼저 자리를 떴다. 그 뒤로 둘은 서로를 피했다.', 'ng'); yield* fx(P, ['bond-4'], a); } } },
      { t: `${'연인'} 곁에 더 머문다`, go: function* (P, a, b) { link(a, b, 'cold'); say(P, `한동안 길을 쉬고 ${n2(a)} 곁에 머물렀다. ${J(b.name, '은는')} 혼자 다녀오겠다며 짐을 쌌다.`, 'muted'); yield* fx(P, ['bond+8'], a); b.bond = (b.bond || 0) - 6; b.trust = Math.max(0, (b.trust || 0) - 5); } },
      { t: '동료와의 길을 이어 간다', go: function* (P, a, b) { link(a, b, 'jealous'); say(P, `"금방 돌아올게." ${J(a.name, '은는')} 대답하지 않았다.`, 'muted'); yield* fx(P, ['bond-10'], a); b.trust = (b.trust || 0) + 4; } },
    ] },
  rival: { title: '두 제자', s: (P, a, b) => `${J(a.name, '과와')} ${b.name}. 두 제자가 서로를 의식한다. 새벽 수련에 누가 먼저 나오나 다투고, 내 칭찬 한마디에 다른 하나의 얼굴이 굳는다.`,
    o: [
      { t: '정식으로 비무를 시킨다', go: function* (P, a, b) { const w = P.R() < 0.5 + ((a.realm || 0) - (b.realm || 0)) * 0.15 ? a : b, l = w === a ? b : a; link(a, b, 'rival'); growTogether(P, l, 0.3); say(P, `${J(w.name, '이가')} 이겼다. ${J(l.name, '은는')} 이를 악물고 절을 했다. 그날 밤부터 ${J(l.name, '이가')} 가장 늦게까지 연무장에 남았다. 맞수는 사람을 키운다.`, 'ok'); w.bond = (w.bond || 0) + 4; } },
      { t: '서로의 장점을 가르치게 한다', h: '교습', go: function* (P, a, b) { link(a, b, 'learn'); growTogether(P, a, 0.2); growTogether(P, b, 0.2); say(P, `"${J(a.name, '은는')} 발을, ${J(b.name, '은는')} 손을 가르쳐라." 처음엔 서로 못마땅해했지만 석 달 뒤 둘은 나란히 밥을 먹었다.`.replace(`"${a.name}은`, `"${J(a.name, '은는')}`).replace(` ${J(b.name, '은는')} 손을`, ` ${J(b.name, '은는')} 손을`), 'ok'); a.bond = (a.bond || 0) + 4; b.bond = (b.bond || 0) + 4; } },
      { t: '맏이를 정해 준다', go: function* (P, a, b) { link(a, b, 'cold'); say(P, `${J(a.name, '을를')} 맏이로 세웠다. ${J(b.name, '은는')} 고개를 숙였지만, 그 뒤로 ${J(a.name, '을를')} 사형이라 부르지 않았다.`.replace(`${J(a.name, '을를')} 사형`, `${J(a.name, '을를')} 사형`), 'muted'); a.bond = (a.bond || 0) + 8; b.bond = (b.bond || 0) - 8; } },
    ] },
  feud: { title: '아랫사람들의 반목', s: (P, a, b) => `${J(a.name, '과와')} ${b.name}. 둘이 일을 두고 부딪쳤다. ${J(pk(P, ['몫을 나누는 일', '누가 앞장설지', '지난 싸움의 공']), '을를')} 두고 언성이 높아지더니 이제는 서로 인사도 하지 않는다. 아랫사람들이 편을 가르기 시작했다.`,
    o: [
      { t: '둘을 불러 화해시킨다', h: '언변·용인', go: function* (P, a, b) { if (ok(P, '언변', 55, tsum(P, '용인') / 2 + tsum(P, '통솔') / 3)) { link(a, b, 'friend'); say(P, `둘의 손을 잡게 했다. 어색하게 술잔을 부딪쳤다. 한 해 뒤 다시 보니 둘이 나란히 서서 칼을 닦고 있었다.`, 'ok'); } else { link(a, b, 'feud'); say(P, '손은 잡았지만 눈은 피했다. 불씨가 남았다.', 'ng'); } } },
      { t: '공이 큰 쪽의 손을 들어 준다', go: function* (P, a, b) { const w = (a.realm || 0) >= (b.realm || 0) ? a : b, l = w === a ? b : a; link(a, b, 'feud'); w.bond = (w.bond || 0) + 6; l.bond = (l.bond || 0) - 10; say(P, `${J(w.name, '이가')} 웃었고 ${J(l.name, '은는')} 말없이 나갔다. 앙금이 남았다.`, 'muted'); } },
      { t: '둘이 알아서 풀게 둔다', go: function* (P, a, b) { const f = P.R() < 0.4; link(a, b, f ? 'friend' : 'feud'); say(P, f ? '한 달 뒤 둘이 술에 취해 어깨동무를 하고 들어왔다. 사내들 일은 사내들이 푼다고들 했다.' : '반목은 깊어졌다. 결국 한 사람의 수하들이 다른 사람의 일을 방해했다.', f ? 'ok' : 'ng'); } },
    ] },
  // 2026-12-16 사용자: 「술상을 차려 맺어 준다 / 따로 만난다」 둘뿐이라 자유도가 없다. 어떻게 마주쳤는지부터 보이고, 나이·무공·출신·성정에 따라 길이 갈린다
  meet: { title: '벗과 벗',
    s: (P, a, b) => {
      const why = pk(P, [`${J(a.name, '이가')} 내 안부를 물으러 왔다가 마침 와 있던 ${J(b.name, '과와')} 마주쳤다.`, `${J(b.name, '이가')} 빌려 간 것을 돌려주러 왔을 때 ${J(a.name, '이가')} 곁에 있었다.`, `길에서 ${J(a.name, '과와')} 걷다가 맞은편에서 오던 ${J(b.name, '과와')} 마주쳤다.`]);
      const sa = sideC(a), sb = sideC(b), clash = ['정', '마'].includes(sa) && ['정', '마'].includes(sb) && sa !== sb;
      return `${why} 둘 다 내 사람이지만 서로는 처음 본다. ${clash ? `${J(a.name, '은는')} ${b.name}의 옷차림을 보고 눈빛이 굳었다. 서로 어느 쪽 사람인지 알아챈 것이다.` : toneOf(a) === toneOf(b) ? '말씨부터 닮아서 금세 웃음이 터졌다.' : '처음엔 서로 데면데면했다.'}`;
    },
    o: [
      { t: '술상을 차려 둘을 한자리에 앉힌다', h: '정이 붙으면 둘이 벗이 된다', need: (P, a, b) => P.age >= 17 && (a.age || 20) >= 17 && (b.age || 20) >= 17, go: function* (P, a, b) { const f = toneOf(a) === toneOf(b) || ok(P, '언변', 45); link(a, b, f ? 'friend' : 'cold'); say(P, f ? `셋이 밤이 깊도록 잔을 돌렸다. ${J(a.name, '이가')} ${b.name}의 잔을 먼저 채웠다. 다음 날, 둘이 내 안부를 핑계로 서로를 찾는 것을 보았다.` : `잔은 돌았지만 말은 돌지 않았다. ${J(b.name, '이가')} 먼저 일어섰다. 사람 사이는 억지로 되지 않는다.`, f ? 'ok' : 'muted'); if (f) { a.bond = (a.bond || 0) + 3; b.bond = (b.bond || 0) + 3; } } },
      { t: '먹을 것을 나눠 먹으며 둘을 앉힌다', h: '아이들 사이는 먹을 것에서 트인다', need: P => P.age < 17, go: function* (P, a, b) { const f = toneOf(a) === toneOf(b) || P.R() < 0.6; link(a, b, f ? 'friend' : 'cold'); say(P, f ? `몰래 챙겨 둔 곶감을 셋으로 나눴다. ${J(a.name, '이가')} 제 몫을 반 갈라 ${b.name}에게 내밀었다. 해 질 녘엔 둘이 나보다 더 떠들고 있었다.` : `${J(b.name, '은는')} 곶감만 받아 들고 먼저 집에 갔다. ${J(a.name, '이가')} 어깨를 으쓱했다.`, f ? 'ok' : 'muted'); } },
      { t: '셋이 함께 손을 맞춰 본다', h: '무공을 익힌 사람끼리. 칼로 먼저 친해지거나 맞수가 된다', need: (P, a, b) => (P.realm || 0) >= 1 && ((a.realm || 0) >= 1 || (b.realm || 0) >= 1), go: function* (P, a, b) { const near = Math.abs((a.realm || 0) - (b.realm || 0)) <= 1, f = P.R() < (near ? 0.5 : 0.75); link(a, b, f ? 'learn' : 'rival'); growTogether(P, a, 0.15); growTogether(P, b, 0.15); say(P, f ? `공터에서 목검을 맞췄다. 셋이 돌아가며 둘씩 붙고 하나가 보았다. ${J(a.name, '이가')} ${b.name}의 발놀림을 따라 해 보더니 웃었다. "그건 어디서 배웠소?" 그날 이후 둘이 따로 만나 수련한다는 말을 들었다.` : `목검을 맞추다 둘의 눈에 불이 붙었다. 한 합이 열 합이 되고, 열 합이 해 질 때까지 갔다. 승부는 나지 않았다. 헤어질 때 둘 다 "다음엔"이라고만 했다.`, f ? 'ok' : 'muted'); yield* fx(P, ['grow:정교'], a); } },
      { t: '둘이 서로 어디 사람인지 털어놓게 한다', h: '정·마가 갈리는 사이. 풀리면 깊은 벗, 틀어지면 원수가 된다', need: (P, a, b) => { const sa = sideC(a), sb = sideC(b); return ['정', '마'].includes(sa) && ['정', '마'].includes(sb) && sa !== sb; }, go: function* (P, a, b) { if (ok(P, '언변', 55, (stage(a) + stage(b)) * 2)) { link(a, b, 'friend'); say(P, `"나는 이 사람 칼에 목숨을 맡긴 적이 있다. 저 사람도 마찬가지다." 내 말에 둘이 한참 서로를 보았다. ${J(b.name, '이가')} 먼저 손을 내밀었다. "밖에서 만나면 모른 척합시다. 여기서는 벗이고." 둘은 그 약속을 지켰다.`, 'ok'); a.bond = (a.bond || 0) + 5; b.bond = (b.bond || 0) + 5; } else { link(a, b, 'feud'); say(P, `출신을 듣자 ${J(a.name, '이가')} 자리를 박차고 일어났다. "네 사람이라 참는다. 다음에 다른 데서 보면 칼로 인사하지." ${J(b.name, '은는')} 대꾸하지 않았다. 내 사람 둘이 서로를 원수로 기억하게 되었다.`, 'ng'); a.bond = (a.bond || 0) - 4; } } },
      { t: '둘을 짓궂게 붙여 놓고 구경한다', h: '말싸움이 정이 되기도, 앙금이 되기도 한다', need: (P, a, b) => [toneOf(a), toneOf(b)].some(t => t === 'tease' || t === 'proud') || P.traits.some(t => /능청|장난|짓궂/.test(t.n)), go: function* (P, a, b) { const f = P.R() < 0.55; link(a, b, f ? 'friend' : 'cold'); const you = P.age < 20 && (b.age || 20) >= P.age + 4 ? '' : (P.age < 17 ? '너 ' : '자네 '); /* 어린 내가 손위에게 「자네」라 하지 않는다 */ const jab = (b.realm || 0) >= 1 ? pk(P, [`${you}칼은 장식이라고`, `${you}발놀림은 춤사위 같다고`, `${you ? you.trim() + '는 ' : ''}말로 싸우는 게 더 빠르겠다고`]) : (b.age || 20) >= 50 ? pk(P, ['어르신 고집은 소도 못 꺾는다고', '어르신 이야기는 들을 때마다 길어진다고']) : (b.age || 20) < 17 ? pk(P, ['너는 겁이 많아서 밤에 뒷간도 못 간다고', '너 곶감 몰래 먹다 들켰다며']) : pk(P, [`${you}셈은 늘 한 푼씩 틀린다고`, `${you}술은 석 잔이면 끝이라고`, `${you ? you.trim() + '는' : '말만'} ${you ? '말만 ' : ''}앞선다고`]); /* 칼 안 쓰는 사람·노인·아이에게 「칼은 장식」을 붙이지 않는다(2026-12-16 QA) */ say(P, f ? `"${J(a.name, '이가')} 그러던데, ${jab}." 그 한마디에 둘이 반나절을 입씨름했다. 끝날 즈음엔 둘이 한편이 되어 나를 몰아세우고 있었다.` : `농이 지나쳤다. ${J(b.name, '이가')} 웃음을 거두고 나를 보았다. "재미있소?" 그 뒤로 둘은 서로를 피했고, ${J(b.name, '은는')} 나에게도 한동안 말이 짧았다.`, f ? 'ok' : 'ng'); if (!f) b.bond = (b.bond || 0) - 6; } },
      { t: '인사만 시키고 각자와 따로 시간을 보낸다', h: '둘을 엮지 않는다. 각자와의 정은 그대로', go: function* (P, a, b) { say(P, `이름만 서로 일러 주고 자리를 나눴다. 오전엔 ${J(a.name, '과와')}, 저녁엔 ${J(b.name, '과와')} 지냈다. 둘이 나를 두고 무슨 얘기를 했을지는 모른다.`, 'muted'); a.bond = (a.bond || 0) + 2; b.bond = (b.bond || 0) + 2; } },
    ] },
};
const n2 = n => n.name;
function* between(P) {
  const l = pairs(P); if (!l.length) return false;
  const x = I().wpick(P, l, q => q.w), E = BETWEEN[x.k];
  const text = E.s(P, x.a, x.b), i = I();
  const opts = E.o.filter(o => !o.need || o.need(P, x.a, x.b));
  const ch = P.auto ? LIFE.autoPick(P, opts) : yield { ask: E.title, text, month: P.month, who: x.a, options: opts.map(o => [o.t.replace('연인', x.a.name), o.h || '']) };
  i.say(P, text, 'bond', P.month); i.say(P, `▸ ${opts[ch].t.replace('연인', x.a.name)}`, 'pick', P.month);
  for (const n of [x.a, x.b]) (n.log = n.log || []).push(`${P.age}세 · ${E.title}`);
  if (rpOwn(P, opts.map(o => o.t.replace('연인', x.a.name)), ch)) return true; // 대응 층의 수가 결말이면 바탕 길은 걷지 않는다
  { const pc = P._ckCtx; P._ckCtx = LIFE.ctxLabel(`${E.title} · ${opts[ch].t}`); try { yield* opts[ch].go(P, x.a, x.b); } finally { P._ckCtx = pc; } }
  return true;
}
BE.between = between; BE.BETWEEN = BETWEEN; // QA에서 갈래를 직접 띄워 본다
// ---------- 사형제: 같은 사문에서 함께 크는 사이(T4) ----------
// 같은 스승 아래 비급을 나눠 받고, 서로의 폐관을 지키고, 함께 벌을 받고, 함께 산을 내려가 임무를 치른다. 스승의 편애도 겪는다.
const SIB = ['사형', '사제', '사저', '사매', '동문'];
const sameGate = (P, n) => { if (!P.member || P.age < 13 || (n.rels || []).includes('옛 동문')) return false; if (n.saga && n.fid !== P.member.fid) return false; /* 숙명 인물은 소속이 비어 있어도 지금 사문 사람이 아니다(파문 뒤 사부의 편애가 뜨던 일) */ const fn = (I().facDef(P.member.fid) || {}).n; if (n.fid === P.member.fid || (n.org && n.org === fn)) return true; /* 소속을 모르는 사람은 같은 문에서 만난 사이(동료·동문·같은 패)일 때만. 다리 밑 거지 동무가 방의 자리 후보가 되던 일(2026-12-15 사용자 로그) */ return n.fid == null && !n.org && (n.rels || []).some(r => /동료|동문|사형제|같은 패|고참|문도|사문/.test(r)); };
const SIBS = [
  { k: 'manual', on: sameGate, title: '반쪽 비급',
    s: (P, n) => `사부가 낡은 비급 한 권을 반으로 갈라 나와 ${n.name}에게 한 쪽씩 내렸다. "앞은 너, 뒤는 너. 둘이 다 익히면 한 권이 된다." ${stage(n) >= 2 ? `${J(n.name, '이가')} 웃었다. "같이 보면 되겠네."` : `${J(n.name, '은는')} 제 몫을 품에 넣고 먼저 나갔다.`}`,
    o: [
      { t: '서로 보여 주며 함께 익힌다', h: '이해', go: function* (P, n) { if (ok(P, '이해', 50, stage(n) * 3)) { say(P, `밤마다 둘이 등불 하나를 놓고 앉았다. 앞이 막히면 뒤에서 답이 나왔고, 뒤가 막히면 앞에서 실마리가 보였다. 석 달 만에 한 권이 다 풀렸다. ${voice(P, n, 1)}`, 'ok'); const g = growTogether(P, n, 0.3); if (g != null) say(P, `${J(n.name, '이가')} ${I().REALMS[n.realm]}에 올랐다. 같이 올라간 것 같았다.`, 'ok'); yield* fx(P, ['bond+10', 'grow:이해', 'grow:정교'], n); } else { say(P, '둘이 머리를 맞댔지만 앞뒤가 맞지 않았다. 사부의 뜻은 다음으로 미뤄졌다. 그래도 그 밤들은 남았다.', 'muted'); yield* fx(P, ['bond+6'], n); } } },
      { t: '내 몫만 깊이 판다', go: function* (P, n) { say(P, `내 반쪽만 붙들고 파고들었다. 깊어졌지만 반쪽이었다. ${n.name} 역시 제 반쪽을 보여 달라 하지 않았다.`, 'muted'); yield* fx(P, ['grow:이해', 'bond-3'], n); } },
      { t: '몰래 저쪽 반을 베낀다', h: '지략. 들키면 끝이다', go: function* (P, n) { if (ok(P, '지략', 55)) { say(P, `${J(n.name, '이가')} 잠든 밤, 반쪽을 베꼈다. 한 권을 혼자 다 가졌다. 아무도 몰랐다.`, 'muted'); yield* fx(P, ['grow:이해', 'grow:정교', 'align-3'], n); } else { say(P, `베끼던 손을 ${J(n.name, '이가')} 붙잡았다. 아무 말도 하지 않았다. 그날부터 둘은 남이 되었다.`, 'ng'); yield* fx(P, ['bond-25', 'align-3'], n); } } },
    ] },
  // 폐관 호법(2026-12-09 사용자: 너무 자주 나오고 억지스럽다). 까닭이 있을 때만 드물게 온다: 경지의 벽 앞에 선 사형제가 사문의 허락이나 영약을 얻었을 때.
  // 결과는 여럿이다. 무사히 넘기기, 기가 엇나가는 것을 함께 다스리기, 벽은 못 넘고 나오기. 조느라 문을 부수는 일은 드물다
  { k: 'guard', rare: 0.25, on: (P, n) => sameGate(P, n) && (n.age || 20) >= 18 && (n.realm || 0) >= 2 && (n.realm || 0) <= 5 && !(P.flags.guardY > P.year - 12) && !(P.plan === '폐관'), title: '폐관 호법',
    pre: (P, n) => { P.flags.guardY = P.year; n.guardWhy = pk(P, ['장로전에서 폐관을 허락받았다', '사문에서 내린 영약을 받았다. 약 기운을 녹이려면 석 달은 문을 닫아야 한다', '지난 문내 비무에서 진 뒤로 벽 앞에서 한 해를 맴돌았다', '사부가 남긴 구결의 마지막 장을 풀었다']); },
    s: (P, n) => `${J(n.name, '이가')} ${n.guardWhy || '장로전에서 폐관을 허락받았다'}. ${I().REALMS[(n.realm || 0) + 1] || '다음 경지'}로 가는 벽 하나를 넘으려 석 달 폐관에 든다. 석실 문 앞에서 나를 보았다. ${stage(n) >= 3 ? `"등 뒤는 너한테 맡긴다. 너 말고는 못 믿겠다."` : `"…호법을 서 줄 사람을 찾고 있다. 사형제 가운데 네 기가 나와 결이 맞는다더라."`} 폐관 중에 기가 엇나가면 밖에서 잡아 줄 사람이 있어야 한다.`,
    o: [
      { t: '석 달 동안 문 앞을 지킨다', h: '지속', go: function* (P, n) {
        const good = ok(P, '지속', 50, stage(n) * 2), r = P.R();
        if (good && r < 0.6) { const g = growTogether(P, n, 0.6); say(P, `석 달을 돌문 앞에서 났다. ${g != null ? `새벽에 돌문이 열렸다. ${J(n.name, '이가')} ${I().REALMS[n.realm]}의 눈빛으로 나왔다. 첫마디가 "고맙다"였다.` : `한 번도 기가 흔들리지 않았다. 벽은 넘지 못했지만 ${J(n.name, '이가')} 맑은 얼굴로 걸어 나왔다. "다음엔 넘는다."`}`, 'ok'); yield* fx(P, ['bond+14', 'grow:정신력'], n); }
        else if (good) { const g = growTogether(P, n, 0.4); say(P, `두 달째 밤, 안에서 숨이 거꾸로 도는 소리가 났다. 돌문을 열고 들어가 ${n.name}의 등에 손바닥을 대고 기를 함께 돌렸다. 새벽까지 둘 다 땀에 젖었다. ${g != null ? `그 밤을 넘기자 벽이 열렸다. ${J(n.name, '이가')} ${I().REALMS[n.realm]}에 올랐다.` : '벽은 넘지 못했지만 기는 바로잡혔다.'} 나도 남의 기를 다루는 법을 하나 배웠다.`, 'ok'); yield* fx(P, ['bond+16', 'grow:정신력', 'grow:이해'], n); }
        else if (r < 0.75) { say(P, `보름째 밤, 안에서 신음이 새어 나왔다. 혼자 감당할 기세가 아니었다. 사형제 둘을 깨워 셋이 함께 기를 눌렀다. ${J(n.name, '은는')} 무사했지만 폐관은 한 달 만에 접었다. "때가 아니었나 보다." 웃었지만 얼굴이 수척했다.`, 'muted'); yield* fx(P, ['bond+6'], n); }
        else { say(P, `열흘째 깜빡 졸았다. 안에서 피를 토하는 소리에 깨어 문을 부쉈다. ${J(n.name, '은는')} 살았지만 폐관은 거기서 끝났다. 원망하는 눈치는 아니었다. 그게 더 아팠다.`, 'ng'); yield* fx(P, ['bond+4'], n); }
      } },
      { t: '내 수련이 급하다며 사양한다', go: function* (P, n) { say(P, `${J(n.name, '은는')} 고개를 끄덕이고 다른 동문을 찾았다. 폐관을 마친 뒤 나와 눈이 마주쳤을 때 조금 멀게 웃었다.`, 'muted'); yield* fx(P, ['bond-5'], n); } },
    ] },
  { k: 'punish', on: sameGate, title: '함께 받은 벌',
    s: (P, n) => `${pk(P, ['밤에 몰래 산을 내려가 술을 마시고 돌아오다', '금지된 뒷산 동굴에 들어갔다 나오다', '장경각 금서를 몰래 펼쳐 보다'])} 나와 ${J(n.name, '이가')} 함께 집법당에 붙들렸다. 집법 장로가 회초리를 들었다. "누가 먼저 꾀었느냐."`,
    o: [
      { t: '내가 꾀었다고 혼자 뒤집어쓴다', go: function* (P, n) { say(P, `"제가 끌고 갔습니다." 회초리 서른 대를 혼자 맞았다. 그날 밤 ${J(n.name, '이가')} 몰래 고약을 들고 왔다. 둘 다 아무 말도 하지 않았다.`, 'ok'); yield* fx(P, ['bond+16', 'merit-2', 'hurt:경상'], n); } },
      { t: '둘이 함께 벌을 받는다', go: function* (P, n) { say(P, `둘이 나란히 무릎을 꿇었다. 사흘 동안 계단 천 개를 물지게를 지고 오르내렸다. 마지막 날 ${J(n.name, '이가')} 웃음을 터뜨렸고, 나도 따라 웃었다. 장로가 못 본 척 돌아섰다.`, 'ok'); yield* fx(P, ['bond+10', 'grow:지속', 'grow:근력'], n); } },
      { t: '사형제가 꾀었다고 말한다', go: function* (P, n) { say(P, `${J(n.name, '이가')} 혼자 매를 맞았다. 맞는 내내 나를 보지 않았다.`, 'ng'); yield* fx(P, ['bond-20', 'align-2'], n); } },
    ] },
  { k: 'mission', on: (P, n) => sameGate(P, n) && P.age >= 16, title: '사문의 임무',
    s: (P, n) => `사문이 나와 ${J(n.name, '을를')} 함께 산 아래로 보냈다. ${pk(P, ['사문의 약초밭을 노리는 산채를 치워라', '끊긴 서신 길을 다시 이어라', '사문의 이름을 팔아 돈을 뜯는 무리를 잡아 와라'])}는 명이다. ${stage(n) >= 2 ? `${J(n.name, '이가')} 칼을 매며 말했다. "둘이면 충분하지."` : '둘이 나란히 산문을 나서는 것은 처음이다.'}`,
    o: [
      { t: '등을 맞대고 함께 친다', h: '싸움', go: function* (P, n) { const r = I().check(P, '싸움', 50, stage(n) * 3 + tsum(P, '합격') / 2); if (r.ok) { say(P, `내가 앞을 열고 ${J(n.name, '이가')} 옆을 막았다. 일은 하루 만에 끝났다. 돌아오는 길에 ${J(n.name, '이가')} 말했다. "너랑 나가면 마음이 편하다."`, 'ok'); growTogether(P, n, 0.25); yield* fx(P, ['bond+10', 'merit+3', 'fame+5'], n); } else { say(P, `생각보다 상대가 많았다. 둘 다 피를 흘리며 겨우 일을 마쳤다. 서로를 업고 산문을 넘었다.`, 'ng'); yield* fx(P, ['bond+12', 'merit+2', 'hurt:경상'], n); } } },
      { t: '공을 사형제에게 돌린다', go: function* (P, n) { say(P, `보고하는 자리에서 ${n.name}의 칼을 먼저 말했다. 장로들이 ${J(n.name, '을를')} 다시 보았다. ${J(n.name, '은는')} 나중에 내 어깨를 쳤다. "다음엔 네 차례다."`, 'ok'); yield* fx(P, ['bond+12', 'merit+1'], n); } },
      { t: '앞서 나가 공을 독차지한다', go: function* (P, n) { say(P, `우두머리 목은 내가 베었다. 보고도 내가 했다. ${J(n.name, '은는')} 뒤에서 아무 말도 하지 않았다.`, 'muted'); yield* fx(P, ['merit+4', 'bond-8'], n); } },
    ] },
  { k: 'favor', on: (P, n) => sameGate(P, n) && I().relPeople(P, ['스승']).length > 0, title: '사부의 편애',
    pre: P => { P._favMe = P.R() < 0.5; }, // 누가 편애를 받는지는 본문보다 먼저 정한다
    s: (P, n) => { const meF = P._favMe; const m = I().relPeople(P, ['스승'])[0]; return meF ? `${J(m.name, '은는')} 요즘 나만 따로 불러 비전을 짚어 준다. 연무장에서 ${n.name}의 눈길이 자꾸 내 등에 닿는다. ${stage(n) >= 3 ? (n.sex === 'f' ? '그래도 그녀는' : '그래도 그는') + ' 웃으며 물었다. "오늘은 뭘 배웠냐."' : '말을 걸어도 대답이 짧다.'}` : `${J(m.name, '은는')} 요즘 ${n.name}만 따로 불러 비전을 짚어 준다. 같은 사부 밑에서 배우는데 나는 늘 뒷전이다.`; },
    o: [
      { t: '사부께 함께 가르쳐 달라 청한다', need: P => P._favMe, go: function* (P, n) { say(P, `"${n.name}도 같이 배우게 해 주십시오." 사부가 한참 나를 보다 고개를 끄덕였다. 그날부터 둘이 함께 불려 갔다. ${voice(P, n, 1)}`, 'ok'); growTogether(P, n, 0.3); yield* fx(P, ['bond+14'], n); } },
      { t: '모른 척 내 몫을 챙긴다', need: P => P._favMe, go: function* (P, n) { say(P, '배운 것은 내 것이 되었다. 연무장에서 나를 보는 눈이 하나 줄었다.', 'muted'); yield* fx(P, ['grow:이해', 'grow:정교', 'bond-8'], n); } },
      { t: '축하해 주고 내 길을 간다', need: P => !P._favMe, go: function* (P, n) { say(P, `"잘됐다. 나중에 나한테도 좀 풀어 줘." ${J(n.name, '이가')} 그날 밤 배운 것을 몰래 내게 풀어 주었다.`, 'ok'); yield* fx(P, ['bond+10', 'grow:이해'], n); } },
      { t: '이를 악물고 두 배로 수련한다', need: P => !P._favMe, go: function* (P, n) { say(P, '새벽 첫 종보다 먼저 일어나고 밤 마지막 등불보다 늦게 잤다. 일 년 뒤 사부가 처음으로 내 칼을 보고 멈췄다.', 'ok'); yield* fx(P, ['grow:지속', 'grow:근력', 'grow:의지', 'bond-2'], n); } },
    ] },
];
// 헤어지며 다음을 기약한 동료가 다시 찾아온다(T5). 그사이 그도 컸다
function* reunion(P, c) {
  const g = growTogether(P, c, 0.5), yrs = P.year - c.promise, f = FORTE[forteOf(P, c)] || '칼솜씨';
  const did = pk(P, [`그사이 ${J(pk(P, ['강남 땅', '새외', '사천 땅', '하북 땅']), '을를')} 떠돌며 ${J(f, '으로')} 이름을 조금 얻었다고 했다.`, `그사이 작은 표국에 몸을 담았다가 그만두었다고 했다. 사람 밑에서는 못 살겠더라며 웃었다.`, `그사이 큰 싸움에 휘말려 죽을 고비를 넘겼다고 했다. 옷깃 사이로 새 흉터가 보였다.`]);
  c.reN = (c.reN || 0) + 1;
  const hi = ({ warm: '"살아 있었구나! 얼굴 좀 보자."', cold: '"…오랜만이군." 짧은 말끝이 떨렸다.', proud: '"내가 먼저 찾아올 줄은 몰랐지?"', shy: '"저, 저기… 기억하지?"', tease: '"아직 안 죽었네? 나 없이 어떻게 버텼대."', plain: '"오랜만이다. 약속, 기억하지?"' })[toneOf(c)] || '"오랜만이다."';
  const where = c.reN >= 2 ? `또 ${I().nativeN(yrs)} 해 만이다. 이번에도 ${J(c.name, '이가')} 먼저 나를 찾아냈다.` : `${I().nativeN(yrs)} 해 만이다. 객잔 문을 열고 들어온 사람이 ${c.name}${/[가-힣]/.test(c.name.slice(-1)) && (c.name.charCodeAt(c.name.length - 1) - 0xac00) % 28 ? '이었다' : '였다'}.`;
  const text = [where, hi, did, g != null ? `기세가 달라졌다. ${I().REALMS[c.realm]}에 올라 있었다.` : '', `술잔을 내려놓으며 ${J(c.name, '이가')} 물었다. "약속대로 한잔은 했고. 이제 어쩔래?"`].filter(Boolean).join(' ');
  // 재회의 변주(하면 좋을 것 8): 그사이 무관을 열었거나, 원수 편에 섰거나, 다쳐서 칼을 놓았거나, 가정을 꾸렸을 수 있다
  const vs = [['plain', 3], ['hall', (c.realm || 0) >= 3 ? 1.2 : 0.3], ['foe', sideC(c) !== I().sideOf(P) && sideC(c) !== '중' ? 1.2 : 0.4], ['maim', 0.8], ['home', (c.age || 30) >= 24 ? 1 : 0.2]];
  const v = I().wpick(P, vs, x => x[1])[0];
  if (v !== 'plain') { yield* reunionVar(P, c, v, yrs); return; }
  yield* ask(P, '다시 만난 동료', text, c, [
    { t: '다시 함께 간다', h: '헤어지기 전의 신뢰가 그대로 이어진다', go: function* (P, c) { P.comp = c.id; c.promise = null; c.trust = (c.trust || 0) + 5; say(P, `"그럴 줄 알았다." ${J(c.name, '이가')} 짐을 내 짐 옆에 내려놓았다. 다시 둘이 되었다.`, 'ok'); yield* fx(P, ['bond+8'], c); } },
    { t: '하룻밤 마시고 각자의 길로', go: function* (P, c) { c.promise = P.year; say(P, `밤새 지난 이야기를 했다. 새벽에 ${J(c.name, '이가')} 먼저 일어났다. "또 보자." 이번에도 그 말을 믿었다.`, 'muted'); yield* fx(P, ['bond+6'], c); } },
  ]);
}
function* reunionVar(P, c, v, yrs) {
  const i = I(), nm = c.name;
  if (v === 'hall') {
    const hn = c.hallN || (c.hallN = `${nm.slice(0, 1)}가${pk(P, ['무관', '검관', '권관'])}`);
    c.org = c.org || hn; c.promise = null;
    yield* ask(P, '다시 만난 동료', `${I().nativeN(yrs)} 해 만에 ${J(nm, '이가')} 보낸 서신이 왔다. 고향 장터에 ${J(hn, '을를')} 열었다고 한다. 찾아가 보니 마당에서 아이들이 목검을 휘두르고 있었다. ${J(nm, '이가')} 웃었다. "꿈이라고 했었지? 이뤘다."`, c, [
      { t: '축하하고 사범 몇 수를 가르쳐 준다', go: function* (P, c) { growTogether(P, c, 0.2); say(P, `열흘을 머물며 아이들 앞에서 칼을 보였다. 떠나는 날 ${J(nm, '이가')} 현판 밑에 내 이름을 작게 새겼다. "이 관의 두 번째 스승."`, 'ok'); yield* fx(P, ['bond+10', 'fame+5'], c); } },
      { t: P.force ? '내 세력과 손을 잡자고 한다' : '언제든 부르면 오겠다고 약속한다', go: function* (P, c) { if (P.force) { (P.force.pacts = P.force.pacts || []).push(hn); say(P, `${J(hn, '과와')} ${J(P.force.name, '이가')} 서로 돕기로 했다. 강호에 기댈 곳이 하나 늘었다.`.replace(`${P.force.name}이`, J(P.force.name, '이가')), 'ok'); i.addAch(P, '동맹'); } else say(P, `"부르면 간다. 그게 우리 사이지." ${J(nm, '이가')} 손을 내밀었다.`, 'ok'); yield* fx(P, ['bond+8'], c); } },
    ]);
  } else if (v === 'foe') {
    c.promise = null;
    yield* ask(P, '다시 만난 동료', `${I().nativeN(yrs)} 해 만에 ${J(nm, '을를')} 다시 보았다. 다른 무리의 깃발 아래였다. 칼을 찬 채 나를 보더니 쓴웃음을 지었다. "길이 갈렸구나. 너도 들었겠지. 나는 이제 저쪽 사람이다."`, c, [
      { t: '옛정으로 돌아오라고 설득한다', h: '언변', go: function* (P, c) { if (ok(P, '언변', 55, stage(c) * 3 + (c.trust || 0) / 10)) { P.comp = c.id; c.trust = (c.trust || 0) + 5; say(P, `한참을 말없이 서 있던 ${J(nm, '이가')} 깃발을 내려놓았다. "…네가 그렇게 말하면 할 수 없지." 다시 둘이 되었다.`, 'ok'); yield* fx(P, ['bond+10'], c); } else { say(P, `"늦었다." ${J(nm, '이가')} 돌아섰다. 다음에 만나면 칼끝이 마주할 것이다.`, 'ng'); yield* fx(P, ['bond-10'], c); } } },
      { t: '칼로 결판을 낸다', h: '비무', go: function* (P, c) { const r = yield* i.fightAsk(P, c, '갈라선 동료', { spar: true }); if (!P.alive) return; if (r && r.win) { say(P, `${J(nm, '이가')} 칼을 떨어뜨렸다. "…역시 너는 못 이기겠다." 그날 밤 둘은 말없이 술을 마셨다.`, 'ok'); yield* fx(P, ['bond+4'], c); } else { say(P, `${J(nm, '은는')} 칼끝을 내 목에서 거두었다. "다음엔 봐주지 않는다."`, 'ng'); yield* fx(P, ['bond-6'], c); } } },
      { t: '서로 모른 척 지나친다', go: function* (P, c) { say(P, '눈길만 한 번 마주쳤다. 둘 다 먼저 고개를 돌렸다.', 'muted'); yield* fx(P, ['bond-3'], c); } },
    ]);
  } else if (v === 'maim') {
    c.promise = null; c.maimed = true;
    yield* ask(P, '다시 만난 동료', `${I().nativeN(yrs)} 해 만이다. 주막 구석에 ${J(nm, '이가')} 앉아 있었다. 오른팔 소매가 비어 있었다. "놀랐냐. 큰 싸움에서 잃었다. 이젠 칼을 못 쥔다." 웃는 얼굴이 낯설었다.`, c, [
      { t: '왼손 칼을 함께 익히자고 한다', h: '이해', go: function* (P, c) { if (ok(P, '이해', 50)) { c.maimed = false; P.comp = c.id; growTogether(P, c, 0.1); say(P, `석 달 동안 왼손으로 칼을 잡는 법을 함께 풀었다. 어느 새벽 ${J(nm, '이가')} 왼손으로 나뭇잎을 갈랐다. 둘이 한참 웃었다. 다시 같이 길을 나섰다.`, 'ok'); yield* fx(P, ['bond+14'], c); } else { say(P, '왼손은 끝내 말을 듣지 않았다. 그래도 그 석 달 동안 친구는 다시 웃었다.', 'muted'); yield* fx(P, ['bond+8'], c); } } },
      { t: '살 길을 마련해 준다', h: P => i.money(Math.max(2, Math.round(P.wealth * 0.1))), need: P => P.wealth >= 2, go: function* (P, c) { P.wealth -= Math.max(2, Math.round(P.wealth * 0.1)); say(P, `작은 찻집 하나를 차려 주었다. ${J(nm, '이가')} 문을 닫는 밤마다 내 몫의 찻잔을 엎어 둔다고 했다.`, 'ok'); yield* fx(P, ['bond+12'], c); } },
      { t: '한잔 사고 헤어진다', go: function* (P, c) { say(P, `옛이야기만 했다. 둘 다 앞날 이야기는 꺼내지 않았다.`, 'muted'); yield* fx(P, ['bond+3'], c); } },
    ]);
  } else {
    c.promise = null; c.settled = true;
    yield* ask(P, '다시 만난 동료', `${I().nativeN(yrs)} 해 만이다. ${J(nm, '이가')} 아이 손을 잡고 장터를 걷고 있었다. "내 아이다. 인사드려라." 아이가 꾸벅 절을 했다. ${J(nm, '이가')} 머쓱하게 웃었다. "칼은 걸어 뒀다. 이게 내 강호다."`, c, [
      { t: '아이에게 내 칼 장식을 선물한다', go: function* (P, c) { say(P, `칼자루의 술을 풀어 아이 손에 쥐여 주었다. "네 아버지는 내가 아는 가장 좋은 칼이었다." ${J(nm, '이가')} 고개를 돌렸다.`.replace('네 아버지는', c.sex === 'f' ? '네 어머니는' : '네 아버지는'), 'ok'); yield* fx(P, ['bond+10'], c); } },
      { t: '한 번만 더 같이 가자고 한다', go: function* (P, c) { if ((c.bond || 0) >= 70 && P.R() < 0.4) { P.comp = c.id; c.settled = false; say(P, `${J(nm, '은는')} 한참 아이를 보다가 말했다. "…딱 한 번이다." 집 사람에게 고개를 숙이고 짐을 쌌다.`, 'ok'); yield* fx(P, ['bond+5'], c); } else { say(P, `"미안하다. 이제 지킬 게 생겼다." 그 말이 서운하면서도 좋았다.`, 'muted'); yield* fx(P, ['bond+4'], c); } } },
    ]);
  }
}
function* payoffBack(P, f) {
  const i = I(), big = i.makeNpc(P, pk(P, ['흑도 패거리의 우두머리', '고을의 왈패 두목', '돈 냄새를 맡은 흉적']), [0, 1], { martial: true });
  const v = Math.max(2, Math.round(P.wealth * 0.15 * 100) / 100);
  const text = `${f.who ? `지난해 ${f.who}에게 돈을 쥐여 주고 끝낸 일이 있다. ` : '지난해 돈으로 덮은 일이 있다. '}그 소문이 돌았다. "저 사람은 겁을 주면 돈을 낸다더라." 오늘 ${J(big.name, '이가')} 졸개들을 데리고 찾아왔다. "듣자 하니 인심이 후하다지? 이번엔 ${i.money(v)}이다."`;
  yield* ask(P, '돌아온 돈 냄새', text, big, [
    { t: `또 낸다 (${i.money(v)})`, need: P => P.wealth >= v, go: function* (P, n) { P.wealth -= v; P.flags.payN = (P.flags.payN || 0) + 1; P.flags.payoff = P.flags.payN >= 3 ? null : { y: P.year, who: n.name }; /* 열두 해를 해마다 같은 물음으로 뜯겼다(2026-12-16 정독). 세 번째엔 그쪽이 다른 먹잇감으로 옮긴다 */ say(P, P.flags.payN === 1 ? '돈을 냈다. 졸개들이 낄낄거리며 돌아갔다. 내년에도 올 것이다.' : P.flags.payN === 2 ? '또 냈다. 이번엔 우두머리가 셈도 하지 않고 주머니째 가져갔다.' : `세 번째로 돈을 내밀었다. 우두머리가 주머니를 받아 들고 피식 웃었다. "이제 짜낼 것도 없겠군." 그 뒤로 패거리는 다른 집 문을 두드렸다. 고을에서 내 이름은 한동안 「돈으로 막는 사람」으로 불렸다.`, 'ng'); /* 같은 글이 네 해 되풀이됐다(2026-12-16 정독) */ yield* fx(P, ['fame-10'], n); } },
    { t: '이번엔 칼로 답한다', h: '싸움', go: function* (P, n) { const r = yield* i.fightAsk(P, n, '돈 냄새를 맡은 자', { why: '돈으로 덮은 일이 소문이 되어 돌아온 것' }); if (!P.alive) return; if (r && r.win) { say(P, '우두머리가 쓰러지자 졸개들이 흩어졌다. 그 뒤로 내게 돈을 달라는 사람은 없었다. 처음부터 이랬어야 했다.', 'ok'); yield* fx(P, ['fame+15'], n); } } },
    { t: '관아에 고발한다', h: '학식', go: function* (P, n) { if (ok(P, '학식', 45)) { say(P, '지난번 일까지 적어 관아에 올렸다. 포졸들이 패거리를 잡아갔다. 번거로웠지만 깨끗했다.', 'ok'); yield* fx(P, ['fame+5', 'merit+2'], n); } else { say(P, '관아는 뒷돈을 받고 고발장을 덮었다. 패거리가 그 사실을 알고 더 기세등등해졌다.', 'ng'); P.flags.payoff = { y: P.year, who: n.name }; } } },
  ]);
}
const WHISPER = [
  { k: 'bounty', s: (P, n, f) => `${J(n.name, '이가')} 술을 따르며 귓속말을 했다. "현상금 붙은 ${f.name}, 지금 이 고을 뒷골목 객방에 숨어 있어요. 어젯밤 우리 집에서 술을 마셨거든요."`,
    o: (f, v) => [
      { t: '잡으러 간다', h: '싸움 · 현상금', go: function* (P, n) { const r = yield* I().fightAsk(P, f, '현상수배범', { why: `${n.name}에게서 들은 소식` }); if (!P.alive) return; if (r && r.win) { P.wealth += v; say(P, `${J(f.name, '을를')} 관아에 넘기고 ${I().money(v)}을 받았다. 몫의 일부를 ${n.name}에게 보냈다.`.replace(`${I().money(v)}을`, J(I().money(v), '을를')), 'ok'); yield* fx(P, ['fame+10', 'bond+8'], n); } } },
      { t: '포졸에게 슬쩍 흘린다', go: function* (P, n) { say(P, '포졸에게 말만 흘렸다. 이튿날 관아가 객방을 덮쳤다. 내 손은 깨끗했고, 사례금 일부가 몰래 들어왔다.', 'ok'); P.wealth += v * 0.3; yield* fx(P, ['bond+4'], n); } },
    ] },
  { k: 'ambush', s: (P, n) => `${J(n.name, '이가')} 문을 닫고 목소리를 낮췄다. "어젯밤 손님들이 당신 이름을 말했어요. 사흘 뒤 나루터에서 덮친다고. 칼 찬 놈이 일곱은 됐어요."`,
    o: () => [
      { t: '길을 바꾸고 거꾸로 덮친다', h: '지략', go: function* (P, n) { if (ok(P, '지략', 45)) { say(P, '다른 길로 돌아 그들이 숨은 갈대밭 뒤로 들어갔다. 덮치려던 자들이 덮쳐졌다. 우두머리가 누가 보냈는지 털어놓았다.', 'ok'); yield* fx(P, ['fame+12', 'bond+6'], n); } else { say(P, '길을 바꿨지만 그들도 바보는 아니었다. 그래도 미리 알고 있던 덕에 크게 다치진 않았다.', 'muted'); yield* fx(P, ['hurt:경상', 'bond+4'], n); } } },
      { t: '고을을 조용히 뜬다', go: function* (P, n) { say(P, `그날 밤 짐을 쌌다. 떠나기 전 ${/객잔|점소이|주루/.test(n.role || '') ? '객잔' : '기루'} 뒷문에 은자 한 덩이를 두고 왔다.`, 'muted'); P.wealth = Math.max(0, P.wealth - 1); yield* fx(P, ['bond+6'], n); } },
    ] },
  { k: 'deal', s: (P, n) => `${J(n.name, '이가')} 웃으며 말했다. "큰손 상인 둘이 우리 집에서 흥정하는 걸 들었어요. 다음 달 소금값이 뛴대요. 아는 사람만 아는 얘기예요."`,
    o: () => [
      { t: '소금을 미리 사 둔다', h: '셈', need: P => P.wealth >= 3, go: function* (P, n) { const w = Math.max(1, Math.round(P.wealth * 0.2 * 100) / 100); if (P.R() < 0.7) { P.wealth += w * 0.6; say(P, `정말로 값이 뛰었다. ${J(I().money(w * 0.6), '을를')} 벌었다. ${n.name}에게 비단 한 필을 보냈다.`, 'ok'); yield* fx(P, ['bond+6'], n); } else { P.wealth -= w * 0.3; say(P, '값은 뛰지 않았다. 큰손들이 일부러 흘린 말이었다. 기녀도 속은 것이다.', 'ng'); } } },
      { t: '고맙다고만 한다', go: function* (P, n) { say(P, `${J(n.name, '이가')} 어깨를 으쓱했다. "아까운 소식인데."`, 'muted'); } },
    ] },
  { k: 'danger', s: (P, n) => `밤늦게 ${J(n.name, '이가')} 맨발로 찾아왔다. "내가 당신한테 소식을 흘린다는 걸 누가 알아챘어요. 주인이 사람을 불렀어요. …살려 주세요."`,
    o: () => [
      { t: '기루로 가서 담판을 짓는다', h: '위압', go: function* (P, n) { if (ok(P, '위압', 50)) { say(P, `기루 주인 앞에 칼을 내려놓았다. "이 사람 몸값은 내가 치른다. 손대면 이 집 문을 닫는다." 주인이 고개를 숙였다. ${J(n.name, '이가')} 그날 기적에서 이름을 지웠다.`, 'ok'); P.wealth = Math.max(0, P.wealth - 2); yield* fx(P, ['bond+20', 'fame+5'], n); } else { say(P, '담판은 칼부림이 됐다. 사람은 빼냈지만 그 고을에선 이제 손님 대접을 받지 못한다.', 'ng'); yield* fx(P, ['bond+15', 'hurt:경상', 'infamy+5'], n); } } },
      { t: '다른 고을로 빼돌린다', go: function* (P, n) { say(P, `새벽 배에 태워 보냈다. ${J(n.name, '이가')} 뱃전에서 오래 손을 흔들었다. 정보줄 하나가 끊겼지만 사람 하나를 살렸다.`, 'ok'); n.role = '떠난 기녀'; yield* fx(P, ['bond+12'], n); } },
      { t: '내 일이 아니라며 돌려보낸다', go: function* (P, n) { say(P, '문을 닫았다. 한 달 뒤 그 사람이 기루에서 사라졌다는 말을 들었다.', 'ng'); n.alive = P.R() < 0.5; yield* fx(P, ['bond-30', 'align-5'], n); } },
    ] },
];
function* whisper(P, n) {
  const i = I(); P.flags.earN = (P.flags.earN || 0) + 1; if (P.flags.earN >= 3) i.addAch(P, '정보망');
  const eK = P.flags.earK || (P.flags.earK = {}); /* 같은 귓속말이 해마다 되풀이되지 않게(2026-12-03 QA: 나루터 매복 소식이 세 해 내리) */
  const pool = WHISPER.filter(x => (x.k !== 'bounty' || P.realm < 5) /* 초절정이 현상금 붙은 흉적을 쫓지 않는다(T8) */ && (x.k !== 'danger' || (P.flags.earN >= 3 && !/객잔|점소이|주루/.test(n.role || ''))) && !(eK[x.k] != null && P.year - eK[x.k] < 5) && !(x.k === 'danger' && eK.danger != null));
  if (!pool.length) return;
  const w = i.wpick(P, pool, x => x.k === 'danger' ? 0.6 : 1); eK[w.k] = P.year;
  const f = w.k === 'bounty' ? i.makeNpc(P, pk(P, ['현상수배된 흉적', '쫓기는 강도', '이름난 인신매매범']), [0, 1], { martial: true }) : null;
  const v = Math.max(5, (f ? (f.realm || 1) : 1) * 15);
  yield* ask(P, /객잔|점소이|주루/.test(n.role || '') ? '객잔의 귓속말' : '기루의 귓속말', w.s(P, n, f), n, w.o(f, v));
}
BE.reunion = reunion;
const BOOK = [
  { rel: SIB, ev: SIBS, w: 1.3 },
  { rel: ['스승'], ev: MASTER, w: 1 },
  { rel: LOVE, ev: LOVER, w: 1.3 },
  { rel: PEER, ev: PEERS, w: 1.2 },
  { rel: ['수하'], ev: MEN, w: 1, men: true },
  { rel: ['제자'], ev: DISC, w: 1 },
];
// 한 해 한 번, 인연 하나와 한 장면. 같은 사람에게 같은 사건은 다시 오지 않는다(장면 기억: n.be)
BE.year = function* (P) {
  if (P.age < 14 || P.captivity || (P.hurt || 0) >= 3) return;
  // 돈으로 덮은 일은 소문이 되어 돌아온다(하면 좋을 것 10)
  { const f = P.flags.payoff; if (f && P.year > f.y && P.R() < 0.6) { P.flags.payoff = null; yield* payoffBack(P, f); return; } }
  // 기루·주루에서 쌓은 정이 소식으로 돌아온다(하면 좋을 것 11)
  { const ear = P.bonds.find(b => b.alive && !b.captive && (b.bond || 0) >= 25 && /기녀|기루|점소이|객잔|주루/.test(b.role || '') && !/묵는|손님|낭인/.test(b.role || '') && !(b.rels || []).some(r => ['스승', '아버지', '어머니', '제자'].includes(r))); /* 기루의 귓속말은 기루·객잔 사람만. 스승·부모는 아니다 */ if (ear && P.R() < 0.3) { yield* whisper(P, ear); return; } }
  // 다음을 기약하고 헤어진 동료가 두 해 넘게 지나 다시 찾아온다
  if (!P.comp) { const r = P.bonds.find(b => b.promise != null && b.alive && !b.captive && P.year - b.promise >= 2 && !(b.rels || []).some(x => ['배우자', '혼약', '정인', '아버지', '어머니', '자식', '형제자매'].includes(x))); /* 정인에게 '이름을 얻어 오겠다' 한 약속(romance)은 동료 재회가 아니다(2026-12-08 UI QA: 아내가 '다시 만난 동료'로 아이 손을 잡고 나타남) */ if (r && P.R() < 0.4) { yield* reunion(P, r); return; } }
  if (P.R() > 0.38) return;
  if (P.R() < 0.2 && (yield* between(P))) return; // 가끔은 나와 그 사람이 아니라, 내 사람 둘 사이의 일이다
  const i = I(), pool = [];
  for (const b of BOOK) {
    let ppl = i.relPeople(P, b.rel).filter(n => !n.captive && !n.storyOnly && n.alive && !(n.cut && n.cut.m === 'hostile') && !(n.rels || []).includes('원수'));
    if (b.men && !ppl.length && i.myMen(P) >= 5) { const n = (P._menHead && P._menHead.alive) ? P._menHead : (P._menHead = i.makeNpc(P, '수하들의 맏이', [-2, 0], { martial: true })); if (!P.bonds.includes(n)) { i.meet(P, n, '수하'); n.bond = 30; } ppl = [n]; }
    const used = P.beUsed || (P.beUsed = {});
    // 같은 갈래의 일은 사람만 바꿔 해마다 되풀이되지 않게, 네 해에 한 번(2026-12-03 QA: 두 해 연속 '피투성이로 실려 왔다')
    for (const e of b.ev) { if ((P.beY || {})[e.k] > P.year - 4) continue; const c = ppl.filter(n => !(n.be || []).includes(e.k) && e.on(P, n) && (e.k === 'ill' || !LIFE.CONT || LIFE.CONT.contact(P, n) === 'visit')); /* 곁에 있어야 겪는 일은 곁에 있을 때만(2026-12-16 정독: 강호를 떠도는데 「산문 아래서」 스승의 원수가 왔다). 스승의 병은 소식으로도 온다 */ if (c.length) pool.push({ n: i.pk(P, c), e, w: b.w / b.ev.length * (e.rare || 1) }); }
  }
  if (!pool.length) return;
  const x = i.wpick(P, pool, q => q.w);
  if (x.e.pre) x.e.pre(P, x.n);
  (x.n.be = x.n.be || []).push(x.e.k); x.n.met = P.year; P.beUsed[x.e.k] = (P.beUsed[x.e.k] || 0) + 1; (P.beY = P.beY || {})[x.e.k] = P.year;
  yield* ask(P, x.e.title, x.e.s(P, x.n), x.n, x.e.o.map(o => Object.assign({}, o, { h: typeof o.h === 'function' ? o.h(P) : o.h })));
};

// ---------- 동행 동료: 같이 유람하며 함께 풀고 함께 강해진다 ----------
// 동료마다 특기 하나와 약점 하나가 있다. 특기는 사건에서 '맡기는' 길을 열고, 약점은 그 사람만의 사건을 부른다.
// 합격술(c.duo 0~3)은 함께 수련할수록 자라 싸움에서 힘이 되고, 끝에는 둘이 함께 별호를 얻는다.
const FORTE = { 검: '칼솜씨', 경공: '발', 의술: '의술', 눈치: '눈썰미', 말솜씨: '말솜씨', 독: '독 다루는 솜씨' };
const FLAW = ['술', '성급', '겁', '과거'];
function forteOf(P, c) {
  if (!c.forte) {
    const role = (c.role || '') + (c.job || '');
    c.forte = /의원|약|신의/.test(role) ? '의술' : /상인|기녀|점소이|중매|책사/.test(role) ? '말솜씨' : /거지|개방|하오문|도둑|포졸/.test(role) ? '눈치' : /당가|독/.test(role + (c.org || '')) ? '독' : pk(P, ['검', '검', '경공', '눈치', '말솜씨', '의술']);
    c.flaw = c.flaw || pk(P, FLAW);
  }
  return c.forte;
}
BE.forteOf = forteOf;
// 함께 보낸 시간만큼 동료도 자란다. 내 경지보다 한 단계 위까지
function growTogether(P, c, p) {
  const i = I();
  if ((c.realm || 0) > P.realm || (c.realm || 0) >= 6) return null;
  // 가르침으로 성장 기록에 쌓는다. 잘 맞은 날은 크게 남고, 벽에 닿아 있던 사람만 이때 경지를 넘는다(v2/engine/growth.js)
  const old = c.realm || 0, amt = P.R() < p ? 0.7 + 1.3 * p : 0.4 * p;
  if (LIFE.GROW) { if (!LIFE.GROW.teach(P, c, amt, '함께')) return null; }
  else { if (amt < 0.7) return null; c.realm = old + 1; c.capR = Math.max(c.capR ?? 0, c.realm); } // ver 1에는 성장 기록이 없다
  c.g = Math.max(c.g || 0, i.COMMON_GRADE[c.realm] || 0); if (c.shown != null) c.shown = Math.max(c.shown, c.realm);
  return old;
}
const sideC = c => (LIFE.talkSideN ? LIFE.talkSideN(c) : '중');
const TRAVEL = [
  { k: 'fork', rep: true, title: '갈림길의 다툼',
    s: (P, c) => { const s = sideC(c); return `길가 마을에서 곡소리가 났다. 산적이 아이를 잡아갔다고 한다. 갈 길은 멀다. ${s === '사' || s === '마' ? `${J(c.name, '이가')} 어깨를 으쓱했다. "남의 동네 일이야. 우리 몫은 없어."` : `${J(c.name, '이가')} 벌써 칼자루를 쥐었다. "그냥 지나칠 거야?"`}`; },
    o: [
      { t: '마을 일을 돕는다', h: '싸움', go: function* (P, c) { const i = I(), f = i.makeNpc(P, '아이를 잡아간 산적 두목', [-1, 1], { martial: true }); f.men = 5 + Math.floor(P.R() * 10); const r = yield* i.fightAsk(P, f, '갈림길의 다툼', { why: '잡혀간 마을 아이' }); if (!P.alive) return; if (r && r.win) { say(P, `아이를 안고 마을로 돌아왔다. ${['사', '마'].includes(sideC(c)) ? `${J(c.name, '이가')} 투덜거리면서도 아이에게 엿을 사 주었다. "…이번 한 번이다."` : `${J(c.name, '이가')} 아이 어머니의 절을 받고 쑥스러워했다. "이러려고 칼 배운 거지."`}`, 'ok'); yield* fx(P, ['bond+8', 'align+3', 'fame+20'], c); } else { say(P, `둘이 나란히 쓰러졌다. ${J(c.name, '이가')} 하늘을 보며 웃었다. "다음엔 이긴다."`, 'ng'); yield* fx(P, ['bond+5'], c); } } },
      { t: '동료 뜻대로 한다', go: function* (P, c) { const s = sideC(c); say(P, s === '사' || s === '마' ? `그냥 지나쳤다. 등 뒤 곡소리가 오래 따라왔다. ${J(c.name, '은는')} 휘파람을 불었다.` : `${J(c.name, '이가')} 먼저 뛰어갔다. 나는 뒤를 받쳤다. 아이는 돌아왔고, 공은 동료 몫이었다. 그는 기분이 좋아 한턱냈다.`, 'muted'); yield* fx(P, s === '사' || s === '마' ? ['bond+3', 'align-2'] : ['bond+6', 'align+2'], c); } },
      { t: '길을 재촉한다', go: function* (P, c) { const s = sideC(c); say(P, s === '정' || s === '중' ? `"갈 길이 멀다." ${J(c.name, '이가')} 한참 나를 보다 말없이 따라왔다. 그날 저녁 밥상에서 한마디도 하지 않았다.` : `"잘 생각했어." ${J(c.name, '이가')} 웃었다.`, 'muted'); yield* fx(P, s === '정' || s === '중' ? ['bond-6'] : ['bond+2'], c); } },
    ] },
  { k: 'broke', rep: true, title: '바닥난 노자',
    s: (P, c) => `객잔 셈을 치르고 나니 둘의 주머니를 털어도 엽전 몇 닢이다. ${J(c.name, '이가')} 빈 주머니를 흔들었다. ${c.flaw === '술' ? '"어젯밤 술값이 좀… 많았지."' : '"이제 어쩐다."'}`,
    o: [
      { t: '고을 비무대 상금을 노린다', h: '비무', need: P => P.realm >= 1, go: function* (P, c) { const i = I(), f = i.makeNpc(P, '비무대의 연승자', [0, 1], { martial: true }); const r = yield* i.fightAsk(P, f, '비무대', { spar: true }); if (!P.alive) return; if (r && r.win) { say(P, `상금을 받았다. ${J(c.name, '이가')} 은자를 깨물어 보며 웃었다. "역시 믿을 건 네 칼이야." 그날 밤 둘이 처음으로 고기를 배불리 먹었다.`, 'ok'); yield* fx(P, ['wealth+1', 'bond+6'], c); } else { say(P, `졌다. ${J(c.name, '이가')} 내 어깨를 두드렸다. "괜찮아. 내가 벌면 되지." 이튿날 그는 부두에서 짐을 졌다.`, 'muted'); yield* fx(P, ['bond+8'], c); } } },
      { t: '둘이 품팔이를 한다', go: function* (P, c) { say(P, `보름 동안 둘이 부두에서 짐을 졌다. 짐을 지며 서로 발 놀림을 겨루다 감독에게 혼났다. 노자가 모였고, 하체가 단단해졌다. ${voice(P, c)}`); yield* fx(P, ['grow:근력', 'bond+6', 'wealth+0.5'], c); } },
      { t: `동료의 솜씨에 맡긴다`, h: P => '', go: function* (P, c) { const f = forteOf(P, c); const T = { 의술: `${J(c.name, '이가')} 장터에 좌판을 펴고 침을 놓았다. 사흘 만에 노자가 넉넉해졌다.`, 말솜씨: `${J(c.name, '이가')} 상단 행수를 붙잡고 반 시진을 떠들더니 호위 일을 따 왔다.`, 눈치: `${J(c.name, '이가')} 노름판을 한참 구경하더니 속임수를 짚어 판주에게 입막음 값을 받아 왔다.`, 경공: `${J(c.name, '이가')} 급한 서신을 들고 하루 만에 이웃 고을을 다녀와 삯을 받아 왔다.`, 검: `${J(c.name, '이가')} 장터에서 칼춤을 추었다. 동전이 비처럼 쏟아졌다.`, 독: `${J(c.name, '이가')} 산에서 독사를 잡아 약재상에 넘겼다. 값이 꽤 나갔다.` }; say(P, T[f] + ' "이번엔 내가 먹여 살렸다. 기억해."', 'ok'); yield* fx(P, ['wealth+0.8', 'bond+5'], c); } },
    ] },
  { k: 'past', title: '동료의 지난날',
    s: (P, c) => `객잔에 낯선 자들이 들이닥쳐 ${c.name}의 옛 이름을 불렀다. ${pk(P, ['"빚을 갚을 때가 됐지."', '"네가 버리고 간 사문이 너를 찾는다."', '"그날 밤 일을 잊었느냐."'])} ${J(c.name, '이가')} 처음 보는 얼굴로 굳었다. "…미안. 말 못 한 게 있어."`,
    o: [
      { t: '말없이 동료 옆에 선다', h: '싸움', go: function* (P, c) { const i = I(), f = i.makeNpc(P, `${i.J(c.name, '을를')} 쫓아온 자`, [0, 1], { martial: true }); f.men = 2 + Math.floor(P.R() * 5); const r = yield* i.fightAsk(P, f, '동료의 지난날', { why: `${c.name}의 지난날` }); if (!P.alive) return; say(P, r && r.win ? `놈들이 물러갔다. ${J(c.name, '이가')} 밤새 지난날을 털어놓았다. 나는 끝까지 들었다. 묻지 않은 것까지 말해 주었다.` : `둘 다 피를 흘렸지만 놈들도 다시는 오지 않겠다며 물러갔다. ${J(c.name, '이가')} 내 상처를 싸매며 울었다.`, r && r.win ? 'ok' : 'ng'); c.know = Math.min(5, (c.know || 1) + 2); if (c.secret) c.secret.shown = true; yield* fx(P, ['bond+18'], c); } },
      { t: '사연부터 듣고 갚을 길을 찾는다', h: '언변', go: function* (P, c) { if (ok(P, '언변', 50)) { say(P, `놈들과 동료 사이에 앉아 사연을 들었다. 빚은 돈으로, 원한은 사과로 풀 수 있는 것이었다. ${J(c.name, '이가')} 무릎을 꿇었고, 놈들은 돈을 받고 돌아갔다. 그 돈은 내가 냈다.`, 'ok'); P.wealth = Math.max(0, P.wealth - cost(P, 0.5)); c.know = Math.min(5, (c.know || 1) + 2); yield* fx(P, ['bond+15', 'align+2'], c); } else { say(P, '말이 꼬였다. 결국 칼을 뽑았고, 겨우 몸을 뺐다. 둘 다 객잔에서 쫓겨났다.', 'ng'); yield* fx(P, ['bond+6', 'hurt:경상'], c); } } },
      { t: '"네 일이다. 혼자 정리하고 와라."', go: function* (P, c) { say(P, `${J(c.name, '이가')} 고개를 끄덕이고 놈들을 따라나섰다. 사흘 뒤 피투성이로 돌아왔다. 아무 말도 하지 않았다. 나도 묻지 않았다.`, 'muted'); c.hurtY = P.year; yield* fx(P, ['bond-8'], c); } },
    ] },
  { k: 'saved', title: '쓰러진 나',
    s: (P, c) => `${pk(P, ['산길에서 독 묻은 암기를 맞았다', '열병이 덮쳤다', (P.month || 1) >= 11 || (P.month || 1) <= 2 ? '눈보라 속에서 길을 잃고 쓰러졌다' : '산속에서 길을 잃고 쓰러졌다'])}. 눈을 떴을 때 ${J(c.name, '이가')} 곁에 있었다.`,
    o: [
      { t: '동료가 어떻게 살렸는지 듣는다', go: function* (P, c) { const f = forteOf(P, c); const T = { 의술: '"독이 심장까지 가기 전에 째서 피를 뺐어. 사흘 걸렸어."', 경공: '"너 업고 밤새 달렸다. 의원 문을 걷어찼지."', 눈치: '"암기에 새겨진 표식을 보고 해약 파는 데를 찾아냈어."', 말솜씨: '"지나가던 상단 의원한테 빌고 빌었지. 내 칼까지 잡혔다."', 검: '"쫓아온 놈들 셋을 베고 너를 끌고 왔다. 무거워서 혼났다."', 독: '"독은 독으로 푸는 거야. 내 거 반 먹였어. 운 좋았다."' }; say(P, `${J(c.name, '이가')} 퀭한 눈으로 웃었다. ${T[f]} 이 사람에게 목숨을 하나 빚졌다.`, 'ok'); yield* fx(P, ['bond+20'], c); } },
      { t: '"…다음엔 내가 살린다."', go: function* (P, c) { say(P, `${J(c.name, '이가')} 코웃음을 쳤다. "그 말 꼭 지켜라." 그 뒤로 동료가 다칠 때마다 그 말이 떠올랐다.`); yield* fx(P, ['bond+15'], c); } },
    ] },
  { k: 'treasure', title: '동굴 속 비급',
    s: (P, c) => `비를 피해 들어간 동굴 안쪽에 백골 하나와 기름 먹인 비급 한 권이 있었다. 초식 하나뿐인 얇은 책이다. ${c.name}의 눈이 빛났다.`,
    o: [
      { t: '둘이 함께 익힌다', h: '이해', go: function* (P, c) { if (ok(P, '이해', 50)) { say(P, '한 달 동안 동굴에 머물며 둘이 함께 구결을 풀었다. 한 사람이 막히면 다른 사람이 뚫었다. 마지막 날 둘이 같은 초식을 동시에 펼쳤다.', 'ok'); const g = growTogether(P, c, 0.5); if (g != null) say(P, `${J(c.name, '이가')} ${I().REALMS[c.realm]}에 올랐다. "네 덕이다."`, 'ok'); yield* fx(P, ['grow:이해', 'bond+12', 'real+5'], c); } else { say(P, '구결이 어려웠다. 둘이 머리를 싸매다 결국 책을 덮었다. 그래도 그 한 달은 즐거웠다.', 'muted'); yield* fx(P, ['bond+8'], c); } } },
      { t: '동료에게 양보한다', go: function* (P, c) { say(P, `"네가 가져라. 네 칼에 더 맞다." ${J(c.name, '이가')} 한참 책을 쥐고 있다가 고개를 숙였다. ${voice(P, c)}`); const g = growTogether(P, c, 0.6); if (g != null) say(P, `반년 뒤 ${J(c.name, '이가')} ${I().REALMS[c.realm]}에 올랐다.`, 'ok'); yield* fx(P, ['bond+15'], c); } },
      { t: '내가 갖겠다고 한다', go: function* (P, c) { const s = sideC(c); if ((s === '사' || s === '마') && (c.bond || 0) < 60 && !has(c, LOVE.concat(['제자', '자식'])) && P.R() < 0.5) { say(P, `${J(c.name, '이가')} 웃으며 고개를 끄덕였다. 이튿날 새벽, 그와 비급이 함께 사라졌다.`, 'ng'); I().gainTrait(P, '배신의 상처', `${J(c.name, '이가')} 비급을 들고 사라졌다.`); P.comp = null; c.rels = c.rels.filter(r => !PEER.includes(r)); yield* fx(P, ['bond-40', 'rel:원수'], c); } else { say(P, `${J(c.name, '이가')} 입을 삐죽였다. "그래, 네가 먼저 봤으니까." 며칠 동안 말이 줄었다.`, 'muted'); yield* fx(P, ['bond-6', 'real+5'], c); } } },
    ] },
  { k: 'fame', title: '나뉜 이름',
    s: (P, c) => `실제로 함께 겨뤘던 일이 소문이 났다. 그런데 소문에는 한 사람 이름만 돈다. ${P.R() < 0.5 ? '내 이름이다.' : `${c.name}의 이름이다.`}`,
    o: [
      { t: '주루에서 소문을 바로잡는다', go: function* (P, c) { say(P, `주루 한가운데서 잔을 들었다. "그날 칼 반은 이 친구 거요." ${J(c.name, '이가')} 얼굴이 빨개져 내 옆구리를 찔렀다. 그날 밤 둘이 대취했다.`, 'ok'); yield* fx(P, ['bond+10', 'fame+10'], c); } },
      { t: '웃어넘긴다', go: function* (P, c) { const s = stage(c); say(P, s >= 3 ? `${J(c.name, '이가')} 먼저 웃었다. "이름이야 누구 거면 어때. 술값은 이름 난 쪽이 내는 거다."` : `${J(c.name, '은는')} 웃었지만 웃음이 짧았다. 그 뒤로 싸움에서 혼자 앞서 나가려 했다.`, 'muted'); yield* fx(P, s >= 3 ? ['bond+5'] : ['bond-4'], c); } },
    ] },
  { k: 'duo', rep: true, title: '합격술',
    s: (P, c) => [`${J(c.name, '이가')} 말했다. "둘이 같이 싸우는데 매번 서로 발을 밟잖아. 맞춰 보자."`, `합격 수련을 한 지 몇 달. 이제 눈짓 하나로 누가 앞서고 누가 받칠지 안다. ${J(c.name, '이가')} 다음 단계를 말했다. "등을 맞대고 원을 그리자. 빈틈이 없게."`, `둘의 합격이 하나의 초식처럼 흐른다. ${J(c.name, '이가')} 말했다. "이제 이름을 붙여야겠는데."`][Math.min(2, c.duo || 0)],
    o: [
      { t: '새벽마다 함께 수련한다', h: '정교', go: function* (P, c) { const d = c.duo || 0; if (ok(P, '정교', 40 + d * 8, stage(c) * 3 + tsum(P, '합격') / 2)) { c.duo = d + 1; const nm = d >= 2 ? (c.duoN = c.duoN || pk(P, ['쌍룡출해', '음양쌍검', '연환비조', '쌍비연', '동심합벽'])) : null; say(P, [`보름 동안 새벽마다 발을 맞췄다. 처음으로 서로 발을 밟지 않고 백 합을 넘겼다. ${J(c.name, '이가')} 땀을 닦으며 웃었다.`, `등을 맞대고 원을 그렸다. 어느 순간 상대의 칼이 어디로 올지 등으로 느껴졌다. 둘 다 말없이 칼을 내렸다.`, `둘의 합격에 「${nm}」라는 이름을 붙였다. ${J(c.name, '이가')} 그 이름을 바위에 새겼다. "우리 둘만 아는 초식이다."`, `「${c.duoN || '합격'}」을 한 번 더 다듬었다. 손발이 맞을 때마다 초식이 짧아지고 빨라졌다.`][Math.min(3, d)], 'ok'); growTogether(P, c, 0.2); yield* fx(P, ['bond+8', 'grow:반응'], c); } else { say(P, '호흡이 어긋났다. 동료의 칼끝이 내 소매를 갈랐다. 둘이 한참 웃다 다시 섰다.', 'muted'); yield* fx(P, ['bond+4'], c); } } },
      { t: '대련으로 서로의 빈틈부터 짚는다', h: '수읽기', need: P => I().baseOf(P, '수읽기') >= 60, go: function* (P, c) { const d = c.duo || 0; if (ok(P, '수읽기', 45 + d * 8, stage(c) * 3)) { c.duo = d + 1; say(P, `열흘을 서로 칼끝으로 빈 데만 찔렀다. ${J(c.name, '이가')} 내 왼쪽이 늦다는 걸, 나는 그의 셋째 수가 늘 크다는 걸 알았다. 그 빈 데를 서로 메우기로 했다.`, 'ok'); yield* fx(P, ['bond+3'], c); } else { say(P, `빈틈을 짚다 말다툼이 났다. "네 왼쪽이나 신경 써!" 사흘 동안 말을 안 했다.`, 'muted'); yield* fx(P, ['bond-2'], c); } } },
      { t: '실전에서 맞춰 보자며 표행 하나를 함께 맡는다', h: '위험하다. 맞으면 한 번에 는다', need: (P, c) => P.age >= 16 && ((c && c.duo) || 0) < 3, go: function* (P, c) { if (P.R() < 0.55) { c.duo = (c.duo || 0) + 1; I().addFame(P, 15); say(P, `산길에서 도적 일곱이 내려왔다. 말 한마디 없이 둘이 등을 맞댔다. 끝나고 보니 서로 발 한 번 밟지 않았다.`, 'ok'); yield* fx(P, ['bond+4'], c); } else { say(P, `합이 어긋나 내가 칼을 받았다. ${J(c.name, '이가')} 밤새 상처를 싸매며 미안하다는 말만 했다.`, 'ng'); I().hurtMe(P, 1, { kind: '외상', why: `${c.name}과 합을 맞추다 어긋나` }); yield* fx(P, ['bond+2'], c); } } },
      { t: '각자 칼이 따로 있다며 미룬다', go: function* (P, c) { say(P, `${J(c.name, '이가')} 어깨를 으쓱했다. "그래, 다음에." 그 말이 조금 서운하게 들렸다.`, 'muted'); yield* fx(P, ['bond-2'], c); } },
    ] },
  { k: 'swap', title: '서로의 무공', /* 한 번 서로 가르치면 끝이다. 같은 사람과 다섯 번 되풀이됐다(2026-12-16 정독) */
    s: (P, c) => `모닥불 앞에서 ${J(c.name, '이가')} 내 칼을 흉내 내다 말했다. "네 그 초식, 나한테도 좀 가르쳐 줘. 대신 내 ${J(FORTE[forteOf(P, c)], '을를')} 알려 줄게."`,
    o: [
      { t: '서로 가르쳐 준다', go: function* (P, c) { const f = forteOf(P, c), st = { 검: '정교', 경공: '순발', 의술: '회복', 눈치: '수읽기', 말솜씨: '언변', 독: '정교' }[f]; say(P, `밤마다 서로의 선생이 되었다. 나는 내 초식을 풀어 보였고, ${J(c.name, '은는')} 제 ${J(FORTE[f], '을를')} 하나하나 짚었다. 가르치다 보니 내 칼의 빈 곳도 보였다.`, 'ok'); const g = growTogether(P, c, 0.35); if (g != null) say(P, `${J(c.name, '이가')} ${I().REALMS[c.realm]}에 올랐다. 동료가 크는 것을 보는 게 내 일처럼 기뻤다.`, 'ok'); if (f === '의술' && P.skill) P.skill.doctor = (P.skill.doctor || 0) + 40; yield* fx(P, ['grow:' + st, 'grow:이해', 'bond+8'], c); } },
      { t: '내 무공은 사문의 것이라 거절한다', need: P => !!P.member, go: function* (P, c) { say(P, `"사문의 무공이라 안 된다." ${J(c.name, '이가')} 알았다며 웃었지만, 그날 밤 제 ${FORTE[forteOf(P, c)]} 이야기도 꺼내지 않았다.`, 'muted'); yield* fx(P, ['bond-3'], c); } },
    ] },
  { k: 'flaw', title: '동료의 버릇',
    s: (P, c) => { forteOf(P, c); return { 술: `${J(c.name, '이가')} 주루에서 대취해 옆자리 무인들과 시비가 붙었다. 상대는 이름난 문파의 제자들이다.`, 성급: `길을 막은 낭인이 말을 꺼내기도 전에 ${J(c.name, '이가')} 칼을 뽑았다. 낭인은 사실 길을 묻던 중이었다. 낭인의 동료들이 몰려온다.`, 겁: `흑도 고수 셋이 길을 막았다. ${J(c.name, '이가')} 내 등 뒤에서 떨고 있었다. "…나 사실 이런 거 무서워."`, 과거: `${J(c.name, '이가')} 밤마다 악몽을 꾼다. 오늘은 칼을 쥔 채 일어나 나를 베려 했다.` }[c.flaw]; },
    o: [
      { t: '앞을 막고 수습한다', go: function* (P, c) { const T = { 술: '술값을 대신 치르고 문파 제자들에게 고개를 숙였다. 이튿날 술이 깬 동료가 내 앞에서 무릎을 꿇었다. "다시는 안 그런다."', 성급: '낭인들에게 사과하고 치료비를 쥐여 주었다. 돌아오는 길에 동료가 중얼거렸다. "칼보다 입이 먼저여야 하는데."', 겁: '"뒤에 있어라." 혼자 셋을 상대했다. 싸움이 끝나자 동료가 울먹였다. "나도 언젠가는 네 앞에 설게."', 과거: '칼을 쳐 내고 동료를 끌어안았다. 그가 내 품에서 꿈속의 이름을 불렀다. 아침이 될 때까지 놓지 않았다.' }; say(P, T[c.flaw], 'bond'); c.flawN = (c.flawN || 0) + 1; if (c.flawN >= 2 || ok(P, '성품', 50)) { say(P, `그 뒤로 ${J(c.name, '은는')} 조금씩 달라졌다. ${{ 술: '술잔을 반만 채웠다.', 성급: '칼자루에서 손을 떼는 법을 배웠다.', 겁: '어느 날 처음으로 내 앞에 섰다.', 과거: '악몽을 꾸는 밤이 줄었다.' }[c.flaw]}`, 'ok'); c.flaw = null; } yield* fx(P, ['bond+12'], c); } },
      { t: '따끔하게 꾸짖는다', go: function* (P, c) { say(P, `"계속 이러면 같이 못 다닌다." ${stage(c) >= 3 ? `${J(c.name, '이가')} 고개를 숙였다. 그 말이 아팠던 모양이다. 그 뒤로 조심했다.` : `${J(c.name, '이가')} 발끈했다. "너는 완벽하냐?" 며칠 따로 걸었다.`}`, 'muted'); yield* fx(P, [stage(c) >= 3 ? 'bond+2' : 'bond-6'], c); } },
    ] },
  { k: 'epithet', title: '둘의 별호', on: (P, c) => (c.duo || 0) >= 3 && Math.max(I().stageOf(P.fame), I().stageOf(P.infamy)) >= 1,
    s: (P, c) => `강호에 새 별호가 돌기 시작했다. 둘이 함께 다니며 쓴 「${c.duoN || '합격'}」을 본 사람들이 지은 이름이다.`,
    o: [
      { t: '그 이름을 받아들인다', go: function* (P, c) { const nm = c.duoEp = c.duoEp || pk(P, ['흑백쌍협', '쌍검협', '강호쌍웅', '쌍비객', '동심쌍협']); say(P, `사람들은 이제 우리를 「${nm}」이라 부른다. ${J(c.name, '이가')} 그 이름을 처음 들은 날 밤새 웃었다. "혼자였으면 못 얻었을 이름이다."`, 'big'); P.events && P.events.push(`${P.age}세에 ${J(c.name, '과와')} 함께 「${nm}」이라 불리게 되었다`); if (LIFE.EP) LIFE.EP.add(P, { n: nm, from: '동행', who: c.name, fame: 14, why: `${J(c.name, '과와')} 둘이 함께 얻은 이름` }, { quiet: true, replace: false }); I().addAch && I().addAch(P, '쌍협'); yield* fx(P, ['fame+120', 'bond+15'], c); } },
    ] },
  { k: 'over', rep: true, title: '먼저 넘은 벽', on: (P, c) => ((c.lastSeenR != null && c.lastSeenR !== (c.realm || 0)) || (c.lastMyR != null && c.lastMyR !== P.realm)) && ((c.realm || 0) > (c.lastSeenR ?? 0) ? (c.realm || 0) > P.realm : P.realm > (c.realm || 0)), // 벽을 넘은 쪽이 실제로 앞섰을 때만(화경인 내게 '이류의 벽을 먼저 넘었다, 나는 아직이다'가 뜨던 일)
    s: (P, c) => (c.realm || 0) > (c.lastSeenR ?? 0) ? `${J(c.name, '이가')} 먼저 ${I().REALMS[c.realm]}의 벽을 넘었다. 나는 아직이다.` : `내가 먼저 ${I().REALMS[P.realm]}의 벽을 넘었다. ${J(c.name, '은는')} 아직이다.`,
    o: [
      { t: '진심으로 축하한다 / 손을 내민다', go: function* (P, c) { const tone = toneOf(c), mine = (c.realm || 0) <= (c.lastSeenR ?? 0); say(P, mine ? { warm: `${J(c.name, '이가')} 제 일처럼 기뻐했다. "다음은 나야. 기다려."`, proud: `${J(c.name, '이가')} 입술을 깨물었다. "…축하한다. 금방 따라간다." 그날 밤 혼자 연무장에 나갔다.`, cold: `${J(c.name, '이가')} 짧게 말했다. "잘됐다." 이튿날부터 수련 시간이 배로 늘었다.`, shy: `${J(c.name, '이가')} 작게 손뼉을 쳤다. "역시 너야."`, tease: `${J(c.name, '이가')} 내 등을 세게 쳤다. "이제 술값은 네 몫이다!"`, plain: `${J(c.name, '이가')} 웃었다. "축하한다. 나도 곧 간다."` }[tone] || '' : `내가 먼저 축하했다. ${J(c.name, '이가')} 쑥스럽게 웃었다. "네가 늘 앞에서 끌어 줘서다."`, 'ok'); if (mine) growTogether(P, c, 0.3); yield* fx(P, ['bond+6'], c); } },
      { t: '이번엔 내가 가르쳐 달라 한다 / 벽 앞의 동료를 이끈다', go: function* (P, c) { const mine = (c.realm || 0) <= (c.lastSeenR ?? 0); if (mine) { say(P, `벽을 넘은 순간의 감각을 동료에게 하나하나 짚어 주었다. 석 달 뒤 ${J(c.name, '이가')} 눈을 번쩍 떴다.`, 'ok'); growTogether(P, c, 0.6); } else say(P, `${J(c.name, '이가')} 벽을 넘던 순간을 들려주었다. 그 말이 내 막힌 곳을 건드렸다.`, 'ok'); yield* fx(P, ['bond+8', 'real+5'], c); } },
    ] },
];
BE.travel = function* (P, c, mo) {
  forteOf(P, c);
  const l = TRAVEL.filter(e => (e.rep || !(c.tv || []).includes(e.k)) && (e.k!=='fame'||LIFE.CONT?.memory(P,c,'combat').some(x=>x.success)) && (!e.on || e.on(P, c)));
  if (c.lastSeenR == null) { c.lastSeenR = c.realm || 0; c.lastMyR = P.realm; }
  if (!l.length) return;
  const over = P.R() < 0.6 ? l.find(e => e.k === 'over') : null, ep = l.find(e => e.k === 'epithet');
  const e = ep || over || I().wpick(P, l, x => (x.k === 'duo' ? 2 : x.k === 'swap' ? 1.5 : 1));
  (c.tv = c.tv || []).push(e.k); c.met = P.year;
  const picked = yield* ask(P, e.title, e.s(P, c), c, e.o.map(o => Object.assign({}, o, { t: o.t.includes(' / ') ? o.t.split(' / ')[(c.realm || 0) > (c.lastSeenR ?? 0) ? 0 : 1] : o.t, h: typeof o.h === 'function' ? o.h(P) : o.h })));
  if (picked) (c.tlog = c.tlog || []).push({ age: P.age, t: e.title, p: picked, at: P.place ? I().atText(P) : '' }); // 동행 일지
  c.lastSeenR = c.realm || 0; c.lastMyR = P.realm;
  if (P.R() < 0.12) growTogether(P, c, 1); // 길 위에서 동료도 자란다
  c.trust = (c.trust || 0) + (['past', 'saved', 'fork', 'flaw'].includes(e.k) ? 12 : 5); // 함께 넘긴 일만큼 믿음이 쌓인다
  { const g = I().gainTrait; if (c.trust >= 60) g(P, '등을 맡기는 법', `${c.name}에게 등을 맡기는 데 생각이 필요 없어졌다.`); if ((c.trips || 0) + 1 >= 9) g(P, '길 위의 벗', `${J(c.name, '과와')} 아홉 번 넘게 일을 넘겼다.`); if ((c.duo || 0) >= 3) g(P, '합격의 달인', `${J(c.name, '과와')}의 합격에 이름이 붙었다.`); if (e.k === 'saved') g(P, '생명의 빚', `${J(c.name, '이가')} 내 목숨을 살렸다.`); if (e.k === 'epithet') g(P, '쌍협의 이름', `${J(c.name, '과와')} 함께 별호를 얻었다.`); }
  c.trips = (c.trips || 0) + 1;
  reveal(P, c);
  // 몇 번 함께 일을 넘기면 묻는다: 계속 같이 갈 것인가
  if (c.trips % 3 === 0 && P.alive) yield* stayAsk(P, c);
};
// 함께 지낼수록 그 사람이 보인다. 아직 모르던 것 하나가 드러난다
const RV = [
  ['forte', c => `${J(c.name, '은는')} ${J(FORTE[c.forte], '이가')} 남다르다. 위급할 때 그것을 믿고 맡길 수 있다.`],
  ['flaw', c => c.flaw ? ({ 술: `${J(c.name, '은는')} 술이 들어가면 사람이 바뀐다.`, 성급: `${J(c.name, '은는')} 칼이 말보다 먼저 나간다.`, 겁: `${J(c.name, '은는')} 강한 상대 앞에서 다리가 떨린다. 본인도 그걸 부끄러워한다.`, 과거: `${J(c.name, '은는')} 밤마다 무언가에 쫓기는 꿈을 꾼다.` })[c.flaw] : null],
  ['likes', c => c.likes ? `${J(c.name, '은는')} ${J(c.likes, '을를')} 보면 눈이 밝아진다.` : null],
  ['hates', c => c.hates ? `${J(c.name, '은는')} ${J(c.hates, '이라')}면 질색한다.` : null],
  ['why', c => `${J(c.name, '이가')} 칼을 쥔 까닭을 들었다. ${pkS(c, ['지켜야 할 사람이 있었다.', '아무도 자기를 무시하지 못하게 하고 싶었다.', '스승의 원수를 갚겠다고 맹세했다.', '그냥 넓은 세상이 보고 싶었다.', '굶지 않으려고 시작했다가 칼이 좋아졌다.'])}`],
  ['dream', c => `${J(c.name, '이가')} 꿈을 말했다. ${pkS(c, ['"언젠가 내 이름으로 무관 하나 여는 거."', '"늙어서 고향 개울가에 집 짓고 사는 거."', '"천하제일인 한번 되어 보는 거. 웃지 마."', '"너랑 끝까지 같이 다니는 거. …농담이야."'])}`],
];
const pkS = (c, a) => a[(String(c.name).charCodeAt(0) + (c.age || 0)) % a.length];
function reveal(P, c) {
  const kn = c.kn || (c.kn = {});
  const r = RV.find(([k, f]) => !kn[k] && f(c));
  if (!r) return;
  kn[r[0]] = 1; c.know = Math.min(5, (c.know || 1) + (P.R() < 0.5 ? 1 : 0));
  say(P, `— 알게 된 것: ${r[1](c)}`, 'muted');
}
function* stayAsk(P, c) {
  const t = c.trust || 0;
  const text = `${J(c.name, '과와')} 함께 넘긴 일이 벌써 ${LIFE.timesWord(c.trips)}이다. ${t >= 40 ? '이제 등을 맡기는 데 생각이 필요 없다.' : t >= 20 ? '조금씩 서로를 알 것 같다.' : '아직 서로 모르는 것이 많다.'} 갈림길에서 ${J(c.name, '이가')} 물었다. ${voice(P, c)} ${(m => m === '사부님' || m === '대장' || m === '아가씨' || /주$|장문인|문주/.test(m) ? `"…앞으로도 모시고 다녀도 되겠습니까?"` : (c.age || P.age) - P.age >= 12 ? `"…그래서, 계속 같이 가겠느냐?"` : `"…그래서, 계속 같이 갈 거야?"`)(callMe(P, c))}`;
  yield* ask(P, '동행', text, c, [
    { t: '계속 함께 간다', h: '신뢰와 정이 쌓이고, 함께 겪는 일이 이어진다', go: function* (P, c) { say(P, `"당연하지." ${J(c.name, '이가')} 피식 웃고 앞서 걸었다.`); yield* fx(P, ['bond+5'], c); c.trust += 5; } },
    // 2026-12-09 선택지 세분화: 같이 간다/헤어진다 둘뿐이던 갈림길에 믿음·살림·내 처지로 열리는 길
    { t: '같이 가되 돈주머니는 따로 차자고 한다', h: '셈이 깔끔해진다. 서운해할 수도 있다', need: () => t < 20, go: function* (P, c) { c.trust += 3; say(P, `"좋지. 셈은 분명한 게 오래 간다." ${J(c.name, '이가')} 웃었지만 그날 저녁 술값은 제 몫만 냈다.`, 'muted'); yield* fx(P, ['bond-1'], c); } },
    { t: '내가 앞으로 하려는 일을 털어놓고 따라올지 묻는다', h: '믿음이 크게 쌓인다', need: () => !!(P.member || P.force || I().stageOf(P.fame) >= 1) && t >= 15, go: function* (P, c) { c.trust += 10; say(P, `밤새 이야기했다. 다 듣고 난 ${J(c.name, '이가')} 칼을 무릎에 올려놓았다. "그런 길이라면 더더욱 혼자 보낼 수 없지."`, 'bond'); yield* fx(P, ['bond+6'], c); } },
    { t: '고향에 한번 다녀오라며 노자를 쥐여 준다', h: '돈이 든다. 돌아오면 더 가까워진다', need: () => (P.wealth || 0) >= 5, go: function* (P, c) { const cost = Math.max(1, Math.min(20, Math.round(P.wealth * 0.05))); P.wealth -= cost; P.comp = null; c.promise = P.year; say(P, `${J(c.name, '이가')} 은자를 받아 들고 한참 말이 없었다. "…돌아오마. 꼭."`, 'bond'); yield* fx(P, ['bond+10'], c); } },
    { t: '여기서 헤어지고 다음을 기약한다', go: function* (P, c) { P.comp = null; c.promise = P.year; say(P, `"몸 성히 있어라. 다시 만나면 한잔하자." ${t >= 30 ? `${J(c.name, '이가')} 손을 오래 잡았다.` : `${J(c.name, '이가')} 손을 흔들고 돌아섰다.`}`, 'muted'); yield* fx(P, ['bond+2'], c); } },
  ]);
}
// 인연 카드 산문에 덧붙이는 것: 아는 만큼의 특기·약점, 신뢰, 함께 넘긴 일, 문파 안 자리
BE.prose = function (P, c) {
  const out = [], kn = c.kn || {};
  for (const [k, f] of RV) if (kn[k]) { const v = f(c); if (v) out.push(v.replace(/^— /, '')); }
  if (c.trips) out.push(`함께 넘긴 일이 ${c.trips}번이다.${c.duo ? ` 둘의 합격은 ${['', '서로 발을 밟지 않는 정도', '등을 맞대고 원을 그리는 정도', `「${c.duoN || '합격'}」이라는 이름이 붙은 초식`][Math.min(3, c.duo)]}다.` : ''}${c.duoEp ? ` 강호는 둘을 「${c.duoEp}」이라 부른다.` : ''}`);
  if (c.trust != null) out.push(c.trust >= 60 ? '목숨을 맡길 수 있다.' : c.trust >= 35 ? '믿을 수 있는 사람이다.' : c.trust >= 15 ? '조금씩 믿음이 생기고 있다.' : '아직 믿음을 말하기엔 이르다.');
  if (c.sectPost) out.push(`문파에서 ${J(c.sectPost, '을를')} 맡고 있다.`);
  if (c.mst != null) { const m = P.bonds.find(b => b.id === c.mst); out.push(m ? `${m.name} 문하에서 배운다.` : c.mst === 'me' ? '내 친전제자다.' : ''); }
  if ((c.tlog || []).length) out.push(`함께한 길: ${c.tlog.slice(-4).map(x => `${x.age}세 ${x.at ? x.at + '의 ' : ''}${x.t}(${x.p})`).join(', ')}.`);
  if (c.links) { const l = Object.entries(c.links).map(([id, k]) => [P.bonds.find(b => b.id === +id), k]).filter(([b]) => b && b.alive); if (l.length) out.push(l.map(([b, k]) => `${J(b.name, '과와')}는 ${LINK_W[k] || k}.`).join(' ')); }
  return out.filter(Boolean).join(' ');
};

// ---------- 처지가 여는 선택지 ----------
// 장면 글에 그 길의 까닭이 있을 때만 붙는다. 이미 비슷한 선택지가 있으면 붙이지 않는다. 두 개까지
const CC = (t, c, dc, okf, badf, r) => ({ t, c, dc, ok: okf, bad: badf, crit: [], fum: [], r, ctxCh: 1 });
BE.ctx = function (P, t, chs, n, body) {
  if (chs.some(c => c.ctxCh)) return [];
  const i = I(), txt = [t.n, t.s, ...chs.map(c => c.t)].join(' '), cur = chs.map(c => c.t).join(' ');
  const fightIn = chs.some(c => c.c === '싸움'), who = n ? n.name : '상대', out = [];
  const add = c => { out.push(c); }; // 다 모은 뒤 끝에서 자리를 나눈다
  const side = i.sideOf(P), men = i.myMen(P), fame = i.stageOf(P.fame);
  // 생업 사건은 돈 문제를 제 선택지로 이미 다룬다. 내가 앓는 무병(신병)이나 내 가게 빚 장면에 '대신 값을 치러 준다'가 붙어 어색했다(2026-12-03)
  const tradeEv = t.src === '생업' || t.src === '생업관문';
  // 돈을 요구받는 장면: 넉넉하면 값을 치르고 끝낸다(가난하면 그 길이 없다)
  // 열다섯 전 아이는 제 돈으로 남의 값을 치르지 않는다(2026-12-04 UI QA: 여섯 살이 물 긷는 아이에게 13냥)
  if (!tradeEv && P.age >= 15 && /보호비|자릿세|자릿값|통행세|뱃삯|몸값|뇌물|상납|빚|돈을 내|은자를 내/.test(t.s) && !/낸다|준다|치른다|바친다/.test(cur) && P.wealth >= cost(P, 1) * 3 && !/우리 구역|우리 쪽|우리 방|우리 패|상납 날|내 이름 옆에 적힌 몫/.test(t.s) /* 내가 올릴 몫이 모자란 상납 날에 「쥐여 주고 조용히 끝낸다」는 셈이 맞지 않는다(2026-12-15 정독) */ /* 제 구역을 지키는 쪽이 남의 행동대장에게 돈을 쥐여 주지는 않는다(2026-12-15 정독) */) {
    const v = Math.round(cost(P, 0.3) * 100) / 100;
    add(CC(`${v >= 1 ? '넉넉히' : '가진 돈을 털어'} 쥐여 주고 조용히 끝낸다 (${i.money(v)})` /* 한 냥이 안 되는 돈을 「넉넉히」라 하지 않는다 */, '풍모', 30, [`wealth-${v}`, 'chance:35:mark:payoff'], [`wealth-${v}`, 'fame-5', 'chance:60:mark:payoff'], { bad: `${J(who, '이가')} 돈을 받고 물러갔다. 사흘 뒤 더 많은 사람을 데리고 다시 왔다. 돈 냄새를 맡은 것이다. 돈은 돈대로 나가고 일은 그대로였다.`, ok: `${J(who, '이가')} 돈주머니 무게를 가늠하더니 슬그머니 물러섰다. 돈으로 끝날 일은 돈으로 끝내는 것이 셈이 맞다. 다만 이 일이 소문나면 다음엔 더 큰 손이 올 것이다.` }));
  }
  // 굶주림·병·빚에 몰린 사람이 있는 장면: 가진 자는 대신 값을 치를 수 있다
  // 품삯은 떼이거나 밀린 때만(부호가 품삯을 넉넉히 내건 장면에 '대신 치러 준다'가 붙지 않게)
  /* 앓는 사람만으로는 돈 문제가 아니다. 약값·돈이 모자란 장면이어야 하고, 벌을 받는 장면(면벽·계율당)에는 붙지 않는다(2026-12-04: 「면벽 사흘」에 '그 값을 대신 치러 준다') */
  if (!tradeEv && P.age >= 15 && (/흉년|약값|품삯[을이]? ?(못|떼|미루|미뤄|깎)|빚에|팔려/.test(t.s) || (/굶|끼니/.test(t.s) && /값|돈|은자|냥|쌀|양식|곡식/.test(t.s)) /* 굶주림만으로는 치를 값이 없다: 굶고 돌아온 형에게 「그 값을 대신 치러 준다」(2026-12-15 정독) */ || (/병든|앓/.test(t.s) && /약값|돈|은자|냥|값|가난|형편/.test(t.s))) && (!body || /굶|흉년|약값|품삯|끼니|빚|팔려|병든|앓|돈|쌀/.test(body)) /* 화면에 보이는 본문에도 돈·끼니 사정이 있어야(2026-12-08 UI QA: 「합격진 훈련」에 49냥 '대신 치러 준다') */ && !/면벽|계율|처분|벌을|벌이|문책|곤장|근신/.test(t.s) && !/돈|값|사 준다|산다/.test(cur) && P.wealth >= cost(P, 2) * 4) {
    const v = Math.round(cost(P, 0.5) * 100) / 100;
    add(CC(`그 값을 대신 치러 준다 (${i.money(v)})`, '없음', 0, [`wealth-${v}`, 'align+3', 'fame+10', ...(n ? ['bond+10'] : [])], [], { ok: `값을 치렀다. ${n ? `${J(who, '이가')} 한참 말을 잇지 못했다. ` : ''}가진 것이 있는 사람에게는 작은 돈이고, 없는 사람에게는 한 철의 목숨이다. 고을에 말이 돌았다.` }));
  }
  // 다친 사람·독·병이 있는 장면: 의술이 있으면 손을 쓴다
  if (doc(P) && /다쳐|다친|피투성이|발목|상처|독에|독이|쓰러|앓|기침|열이/.test(t.s) && !/치료|약|상처|의원/.test(cur)) {
    add(CC('직접 상처와 맥을 살펴 손을 쓴다', '학식', 45, ['align+2', 'fame+10', ...(n ? ['bond+10'] : [])], ['bond+2'], { ok: `소매를 걷고 맥부터 짚었다. 어디가 상했는지 손끝에 잡혔다. 침 몇 대와 약 한 첩에 숨이 고르게 돌아왔다. ${n ? `${J(who, '이가')} 놀란 눈으로 나를 보았다.` : ''}`, bad: '손을 썼지만 생각보다 깊었다. 의원에게 넘길 때까지 버티게 한 것으로 만족해야 했다.' }));
  }
  // 문서·장부·서신이 걸린 장면: 학식이 있으면 글줄 사이를 읽는다
  /* 부모가 보낸 편지, 보호비 패거리에 「글줄 사이를 읽는다」가 붙던 일(2026-12-04): 생업 사건은 장부·문서·증서가 걸린 때만, 제 선택지가 이미 장부를 다루면 붙이지 않는다 */
  if ((tradeEv ? /장부|문서|수결|증서|계약/ : /장부|문서|서신|편지|수결|방문|증서|계약/).test(t.s) && !(tradeEv && /장부|셈|대조|맞춰|따진|문서/.test(cur)) && !/(부모|어머니|아버지|식구|집|고향)[^.]{0,15}(편지|서신)/.test(t.s) && !/보호비|자릿세|자릿값|통행세|상납/.test(t.s) && /(내밀|건네|건넨|펼쳐|펼친|보여 주|보여 준|읽어|들이밀|맞지 않|고쳐 쓴|위조|가짜|수상한|도장|수결을)/.test(t.s) /* 글이 장면의 한가운데 있을 때만(2026-12-15 정독: 표두가 「장부를 들고 고함을 쳤다」는 표국 마당에 이 길이 붙었다) */ && i.baseOf(P, '학식') >= 70 && !/읽|살핀|글/.test(cur)) {
    add(CC('글줄 사이를 꼼꼼히 읽는다', '학식', 50, ['merit+5', 'real+3'], [], { ok: '먹빛이 한 군데만 달랐다. 나중에 고쳐 쓴 자리다. 그 자리를 짚자 상대의 얼굴빛이 변했다. 글을 아는 것도 칼이다.', bad: '꼼꼼히 읽었지만 흠은 보이지 않았다. 적어도 속지는 않았다.' }));
  }
  // 동행이 있으면 그 사람의 특기가 맞는 장면에서 맡길 수 있다
  { const c = LIFE.D && LIFE.D.compOf ? LIFE.D.compOf(P) : null;
    if (c && c !== n) { const f = forteOf(P, c), cn = c.name;
      const M = { 의술: [/다쳐|다친|피투성이|상처|독|앓|쓰러|기침|열이/, `${cn}에게 다친 사람을 맡긴다`, `${J(cn, '이가')} 소매를 걷었다. "비켜 봐." 손놀림이 빨랐다. 숨이 고르게 돌아오자 ${J(cn, '이가')} 손을 털었다. "내가 없었으면 어쩔 뻔했어."`],
        눈치: [/장부|수상|의심|도둑|사라|훔|속임|가짜|진흙|흔적/, `${cn}에게 낌새를 읽어 보라 한다`, `${J(cn, '이가')} 한 바퀴 둘러보더니 내 귀에 속삭였다. "저기 저 사람 신발 봐. 저자다." 맞았다.`],
        말솜씨: [/시비|흥정|따지|다툼|값|품삯|협상|설득|화가/, `${cn}에게 말을 맡긴다`, `${J(cn, '이가')} 앞으로 나섰다. 반 시진을 웃고 떠들더니 상대가 먼저 고개를 숙였다. "봤지? 칼은 마지막에 뽑는 거야."`],
        경공: [/달아|쫓|도망|추격|앞질러|급한|늦기 전/, `${cn}에게 먼저 달려가 달라 한다`, `${J(cn, '이가')} 땅을 박차고 사라졌다. 내가 닿았을 때는 이미 일이 끝나 있었다. "느려."`],
        검: [/./, `${J(cn, '과와')} 등을 맞대고 상대한다`, `${J(cn, '과와')} 등을 맞댔다. 말이 필요 없었다. ${c.duo >= 2 ? `「${c.duoN || '합격'}」이 펼쳐지자 상대가 버티지 못했다.` : '서로의 빈틈을 메우며 상대를 몰아붙였다.'}`],
        독: [/./, `${cn}에게 독을 쓰게 한다`, `${J(cn, '이가')} 바람을 등지고 소매를 털었다. 상대가 비틀거리다 주저앉았다. "죽지는 않아. 사흘 앓을 뿐."`] }[f];
      if (M && M[0].test(t.s) && ((f !== '검' && f !== '독') || fightIn) && !cur.includes(cn)) add(CC(M[1], '없음', 0, ['comp+4'].concat(fightIn ? ['fame+8'] : ['merit+3']), [], { ok: M[2] }));
    } }
  if (fightIn) {
    // 수하를 거느렸으면 혼자 칼을 뽑을 까닭이 없다
    if (men >= 5 && P.age >= 16 && n && (n.men || 0) * 2 < men && !/수하|사람을|부하/.test(cur) && P.R() < 0.55) add(CC(`수하들을 불러 에워싼다 (수하 ${LIFE.menWord(men)})`, '위압', Math.max(35, 45 + ((n.realm || 0) - P.realm) * 12 + (n.men || 0)), ['fame+10'], ['hurt:경상'], { ok: `손짓 한 번에 수하들이 둘레를 막았다. ${J(who, '이가')} 사방을 둘러보더니 칼을 내려놓았다. 피 한 방울 흘리지 않았다.`, bad: `수하들이 에워쌌지만 ${J(who, '이가')} 수하 하나를 베고 그 틈으로 달아났다.` }));
    // 사문에 몸담았으면 사문의 이름이 칼보다 먼저 나간다
    // 같은 사문 사람끼리의 일에 사문의 이름을 댈 수는 없다
    if (P.member && fame < 2 && !/이름|사문/.test(cur) && P.age >= 14 && !(n && n.fid === P.member.fid) && !/동문|항렬|사형|사저|사제|사매|교두|장로|계율|대련|산문 안/.test(t.s || '')) { const fn = i.facDef(P.member.fid).n; add(CC(`${fn}의 이름을 대고 물러가라 한다`, '풍모', 50, ['merit+3'], ['merit-2'], { ok: `"${fn}의 제자다. 이 일은 사문이 알게 될 것이다." ${J(who, '이가')} 머뭇거리다 물러섰다. 사문의 이름이 무겁다.`, bad: `"${fn}? 그래서 뭐." 사문의 이름이 통하지 않았다. 오히려 비웃음만 샀다.` })); }
    // 관부에 몸담았으면 관패
    if (side === '관' && !/관패|관아/.test(cur)) add(CC('관패를 내보인다', '없음', 0, ['fame+5'], [], { ok: `허리춤의 관패를 내보였다. ${J(who, '이가')} 얼굴이 하얘져 머리를 조아렸다. 관을 건드리면 저쪽도 끝이다.` }));
    // 사도·마도는 본보기를 보인다
    if (['사', '마'].includes(side) && n && (n.realm || 0) < P.realm && !/본보기|꺾/.test(cur)) add(CC('본보기로 손목을 꺾어 버린다', '위압', 45, ['infamy+20', 'fame+10', 'align-3', 'chance:40:trait:본보기의 공포'], ['hurt:경상'], { ok: `말이 끝나기도 전에 ${who}의 손목을 꺾었다. 뼈 부러지는 소리에 구경꾼들이 숨을 삼켰다. 이 바닥에서 이름은 이렇게 쌓는다.`, bad: `손목을 노렸지만 ${J(who, '이가')} 빠져나가며 내 팔을 그었다. 체면만 구겼다.` }));
    // 어린아이는 어른을 부른다
    /* 사문 안의 일(사형의 텃세·대련)에 몽둥이 든 마을 어른들이 올 수는 없다(2026-12-04 QA). 그런 자리엔 교두에게 알리는 길이 따로 있다 */
    if (P.age < 13 && !/어른/.test(cur) && !(P.member && ((n && n.fid === P.member.fid) || /동문|항렬|사형|사저|사제|사매|교두|장로|계율|대련|산문 안/.test((t.s || '') + ' ' + (n && n.role || ''))))) add(CC('어른을 부르러 달려간다', '순발', 35, ['grow:순발'], ['hurt:경상'], { ok: '죽어라 달려 어른들을 데려왔다. 몽둥이를 든 어른들을 보자 상대가 달아났다.', bad: '달려가다 넘어졌다. 어른들이 왔을 때는 이미 늦었다.' }));
    // 공통: 칼보다 까닭부터(오해로 시작한 싸움이 많다)
    if (P.age >= 14 && n && !(n.rels || []).includes('원수') && !/까닭|묻는다|말로/.test(cur) && !/원한|때문|까닭|사정|앙갚음|복수|노리|현상금|청부|보호비|자릿세|자릿값|통행세|상납|횡포|뜯|빚|소작료|봇짐 하나에|길목|은자 한 푼|비무|대련|겨루기|겨룸|겨루|교류전|대회|시합|결승/.test((t && t.s) || '') /* 교류전 상대에게 까닭을 묻자 「굶주린 식구들 때문」(2026-12-15 정독) */ /* 돈을 뜯으러 온 자에게 까닭을 물을 것은 없다(2026-12-04) */ && P.R() < 0.5) add(CC('칼을 뽑기 전에 까닭부터 묻는다', '언변', 50, ['align+1', 'real+2', 'chance:35:trait:까닭을 먼저 묻는 자'], ['hurt:경상'], { ok: `"무슨 일로 이러시오." ${J(who, '이가')} 멈칫하더니 사정을 털어놓았다. ${pk(P, ['오해였다. 쫓던 자와 내 옷차림이 같았다.', '누군가 내 이름을 팔고 다녔다고 한다.', '굶주린 식구들 때문이었다. 칼을 거두었다.'])}`, bad: '"말이 많구나." 대답 대신 칼이 날아와 팔을 스쳤다. 상대는 그 틈에 사라졌다.' }));
  }
  // 자리 나누기(v3 감사 2026-12-15: 2,725개 선택지 줄에서 공용 꼬리가 소속의 길을 넷 자리 밖으로 밀어냈다).
  // 본 선택지가 셋 이상이면 꼬리는 한 자리만 쓴다. 여럿이면 이 생에서 덜 본 꼬리가 먼저 나온다
  const cap = chs.length >= 3 ? 1 : 2, seen = P.flags.tailSeen || (P.flags.tailSeen = {}), key = c => String(c.t).replace(/\s*\(.*\)$/, '').slice(0, 8);
  const pick = out.map((c, k) => [c, k]).sort((x, y) => (seen[key(x[0])] || 0) - (seen[key(y[0])] || 0) || x[1] - y[1]).slice(0, cap).map(x => x[0]);
  for (const c of pick) seen[key(c)] = (seen[key(c)] || 0) + 1;
  return pick;
};
// 같은 말 되풀이 막기(2026-12-03 QA: 벗이 한 해에 "또 다쳤냐. 그러다 명대로 못 산다"를 세 번).
// 말 생성기를 감싸, 세 해 안에 이미 들은 대사면 다른 줄을 다시 고르고, 끝내 없으면 말을 붙이지 않는다.
['friendTalk', 'bondTalk', 'talk'].forEach(k => {
  const f = LIFE[k]; if (!f || f._dd) return;
  LIFE[k] = function (P, n, ...a) {
    const S = P._said || (P._said = {});
    for (let t = 0; t < 4; t++) {
      const s = f.call(this, P, n, ...a), q = (String(s || '').match(/"[^"]{4,}"/) || [])[0];
      if (!q) return s;
      if (S[q] != null && P.year - S[q] < 3) continue;
      S[q] = P.year; const ks = Object.keys(S); if (ks.length > 300) for (const x of ks) if (P.year - S[x] >= 3) delete S[x];
      return s;
    }
    return '';
  };
  LIFE[k]._dd = true;
});
})();
