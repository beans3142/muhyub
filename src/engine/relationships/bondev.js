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
  if (has(n, ['수하']) && !(P.career === 'military' && !P.force && (P.rung || 0) < 1)) return '대장'; // 계급이 오르지 않은 군졸은 「대장」으로 불리지 않는다(원장 L-A066). 거느린 사람이 여자라고 「아가씨」라 부르지 않는다(2026-12-24 옥청 기록)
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
  if (after && LIFE.NV && (n.bond || 0) >= 20) { const w = LIFE.NV.word(P, n, '옛_정'); if (w) return w; } /* 함께 일을 치른 끝의 한마디는 그 사람의 성격대로(src/data/dialogue/say/old.js) */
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
// 대응 층(src/engine/cultivation/repertoire.js)의 수 가운데 장면이 곧 결말인 것(route own·exit)은 바탕의 물러서는 길(없으면 해가 없는 마지막 길)에 얹힌다.
// 그 길의 결과·값까지 몰래 치르면 고른 수와 어긋난다(4차 검수 p10: 술자리의 수가 숨은 비무를, 비급 수가 숨은 도둑질을, 다툼 수가 숨은 가출을 치렀다).
// 그래서 대응 층의 수를 골랐고(choice.js가 P.curPick에 그 수의 글을 둔다) 이어진 길이 그 자리면 바탕 길은 걷지 않는다. 물러서는 길 판정은 repertoire.js exitOf와 같다
function rpOwn(P, labs, ch) { return !P.auto && !!P._dpOwn; } // 고른 것이 이 장면으로 끝나는 수인가. src/engine/events/choice.js가 그 답을 넘기는 동안만 켠다(예전엔 남아 있는 P.curPick 글로 짐작해, 묻지 않은 자리에서도 걸렸다. 2026-12-24)
BE.rpOwn = rpOwn;
function* ask(P, title, text, n, opts) {
  if(n?.storyOnly)return;
  const i = I(), l = opts.filter(o => !o.need || o.need(P, n));
  if (!l.length) return;
  if (LIFE.RP && n && typeof n === 'object') text = LIFE.RP.leadText(P, n, text); // 32단계: 지난 일을 짚는 한 줄(src/engine/relationships/rapport.js)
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
const grudgeFoe = P => P.bonds.find(b => b.alive !== false && !b.gone && !b.captive && (b.rels || []).includes('원수') && !(b.rels || []).some(r => ['배우자', '정인', '가족'].includes(r))) || null; // 노려지는 사람: 판을 벌일 원수(원장 L-I108)
const cost = (P, lo) => Math.max(lo, Math.round(P.wealth * 0.08 * 100) / 100); // 처지에 맞는 액수: 재산의 8%, 최소 lo냥
const doc = P => Math.max((P.skill && P.skill.doctor) || 0, (P.skill && P.skill.herb) || 0) >= 100;
const lightArt = P => P.arts.some(a => !a.lock && /^(경공|신법|보법)$/.test(a.def.k));

// 손으로 짠 장면(src/data/scenes/act_bond.js)을 부르고 인연 연대기와 기억에 남긴다. 돈이 드는 길의 값은 여기서 정해 넘긴다
function* act(P, id, title, n, arg, name) {
  if (n && n.storyOnly) return;
  if (!LIFE.ACT || !LIFE.ACT.def(id)) return;
  const paid = cost(P, 1);
  const a = Object.assign({ n, master: /^스승/.test(title), cost: paid, cost2: cost(P, 2), doc: doc(P),
    pay: () => { P.wealth -= paid; n.debt = (n.debt || 0) + paid; n.debtY = P.year; P.flags.softN = (P.flags.softN || 0) + 1; if (P.flags.softN >= 2) I().gainTrait(P, '정에 약한 사람', '또 아는 사람의 빚을 대신 갚았다.'); } }, arg);
  const seen0 = (P.used || {})[id] || 0, b0 = n.bond || 0, w0 = P.wealth || 0, foe0 = (n.rels || []).includes('원수');
  yield* LIFE.ACT.run(P, { id, n: name || title, arg: a }, P.month);
  if (((P.used || {})[id] || 0) === seen0) return false; // 이 생에서 다 본 일이라 뜨지 않았다
  (n.log = n.log || []).push(`${P.age}세 · ${title}`);
  if (LIFE.RP && P.alive) { const bd = (n.bond || 0) - b0; LIFE.RP.noteEvent(P, n, title, '', true, { bond: bd, gave: (P.wealth || 0) < w0 && bd > 0, enemy: !foe0 && (n.rels || []).includes('원수') }); LIFE.RP.saw(P, n); }
  return true;
}
BE.act = act;
// 이 생에서 아직 안 본 갈래가 남았는가. 다 본 일을 골라 그해를 헛되이 보내지 않게 부르는 쪽이 먼저 묻는다
BE.left = (P, id) => { const D = LIFE.ACT && LIFE.ACT.def(id), m = (P.actMem || {})[id] || []; return !!D && D.happen.some(h => !m.some(x => x.h === h.id)); };

// 먼저 찾아오는 자리(src/data/scenes/act_come.js, 2026-12-26). 한 사람에게 여러 번 올 수 있고, 갈래를 다 보면 오지 않는다. 제 글이 있는 주연은 뺀다
const comes = (act0, title, on) => ({ k: act0, rep: true, come: true, act: act0, title, on: (P, n) => !(n.v2id && (window.LEAD_BIT || {})[n.v2id]) && BE.left(P, act0) && !(LIFE.REACH && LIFE.REACH.shutN(P, n) && !sameGate(P, n)) /* 산문 안의 어린 제자는 혼자 오지 못한다 */ && on(P, n), arg: (P, n) => ({ up: p => growTogether(P, n, p) != null ? I().REALMS[n.realm] : '' }) });
// ---------- 스승 ----------
const MASTER = [
  { k: 'ill', act: 'bd_ill', on: (P, n) => (n.age || 0) >= 58, title: '스승의 병' },
  { k: 'foe', act: 'bd_foe', on: (P, n) => (n.realm || 0) >= 1 && P.realm >= 1, title: '스승의 옛 원수' },
  { k: 'drink', act: 'bd_drink', on: (P, n) => stage(n) >= 2 && P.age >= 18, title: '스승과의 술자리' },
  comes('come_master', '스승이 찾아온 밤', (P, n) => (n.realm || 0) >= P.realm && P.age <= 45),
];

// ---------- 연인·배우자 ----------
// 장면은 src/data/scenes/act_heart.js. 여기서는 부르는 때와 값만 정한다
const LOVER = [
  comes('come_love', '먼저 꺼낸 말', (P, n) => (n.rels || []).includes('배우자')),
  { k: 'quarrel', rep: 2, act: 'love_row', on: () => true, title: '다툼', arg: P => ({ can: P.wealth >= cost(P, 1) + 0.5 }) },
  { k: 'danger', act: 'love_taken', on: P => P.realm >= 1 && P.age >= 18 && !!grudgeFoe(P), title: '노려지는 사람', /* 내게 원한을 품은 사람이 있을 때만, 그 사람이 판을 벌인다(원장 L-I108) */ arg: (P, n) => ({ men: I().myMen(P) >= 5, can3: P.wealth >= cost(P, 3), cost3: cost(P, 3), gov: I().sideOf(P) === '관' || I().stageOf(P.fame) >= 3, go: {
    foe: function* (c, P2) { const i = I(), g = grudgeFoe(P2), f = g || i.makeNpc(P2, '폐사에 모인 무리의 두목', [0, 1], { martial: true }); if (!(f.men > 0)) f.men = 4 + Math.floor(P2.R() * 8); const r = yield* i.fightAsk(P2, f, '폐사', { why: `잡혀간 ${n.name}` }); if (P2.alive && !(r && r.win)) P2.wealth = Math.max(0, P2.wealth - cost(P2, 1)); return !!(r && r.win); },
    pay: function* (c, P2) { P2.wealth -= c.a.cost3; },
  } }) },
  { k: 'date', rep: 3, act: 'love_night', on: () => true, title: '함께하는 밤', arg: (P, n) => ({ light: lightArt(P), poem: I().baseOf(P, '학식') >= 60, cost: cost(P, 0.5), can: P.wealth >= cost(P, 0.5) + 0.3, go: { lamp: function* (c, P2) { if ((n.bond || 0) >= 80) I().gainTrait(P2, '연인의 등불', `${J(n.name, '과와')} 깊은 정을 나눴다.`); } } }) },
];

// ---------- 동료(사형제·벗) ----------
const PEERS = [
  comes('come_friend', '벗이 찾아왔다', (P, n) => (n.age || 20) >= 16 && P.age >= 16 && Math.abs((n.age || 20) - P.age) <= 15 && !(n.rels || []).includes('배우자') && (n.bond || 0) >= 25),
  { k: 'debt', act: 'bd_debt', on: (P, n) => (n.age || 20) >= 16, title: '동료의 빚' },
  { k: 'credit', act: 'bd_credit', on: (P, n) => !!P.member && sameGate(P, n), title: '가로챈 공' }, /* 사문을 떠난 뒤 옛 사형이 내 공을 가로채는 일은 없다(2026-12-08 플레이 QA) */
  // 일 나가는 사람은 어른이고, 그 사람의 자리에 맞는 일로 나간다(2026-12-14 사용자: 당가의 열 살 아이가 일을 나갔다가 실려 왔다)
  { k: 'hurt', act: 'bd_hurt', on: (P, n) => P.realm >= 1 && (n.age || 20) >= 16, title: '쓰러진 동료', arg: (P, n) => {
    const hf = n.fid || (LIFE.clanHome && LIFE.clanHome(P) && P.surname && String(n.name || '').startsWith(P.surname) ? P.member.fid : null), f = hf && I().facDef(hf), clan = f && f.lad === 'clan';
    const job = clan ? pk(P, ['가문의 약재 수레를 따라나섰다', '가문 땅의 경계를 돌러 나갔다', '가주의 서찰을 들고 이웃 고을로 갔다']) : f && !/소작|농부|어부|점소이|장사|행상|머슴|일꾼|짐꾼/.test(n.role || '') ? pk(P, f.lad === 'escort' ? ['표물을 따라 길을 떠났다'] : f.lad === 'sect' ? ['산 아래로 심부름을 갔다', '이웃 고을에 서찰을 전하러 갔다'] : ['맡은 일로 이웃 고을에 갔다']) : pk(P, ['품삯 일을 나갔다', '짐을 지고 고개를 넘어갔다']);
    return { job };
  } },
  { k: 'seat', act: 'bd_seat', on: (P, n) => !!P.member && P.age >= 16 && sameGate(P, n), title: '한 자리' }, // 다른 데 사는 벗과 한 자리를 다투지 않는다(2026-12-04 QA: 고향 노인이 후보)
];

// ---------- 수하 ----------
// 장면은 src/data/scenes/act_gate.js. 여기서는 부르는 때와 값만 정한다
const upBy = (P, n) => p => growTogether(P, n, p) != null ? I().REALMS[n.realm] : ''; // 오른 경지의 이름. 안 올랐으면 빈 글
const MEN = [
  comes('come_man', '수하의 상의', P => P.age >= 18),
  { k: 'pay', act: 'men_pay', on: P => I().myMen(P) >= 5, title: '수하들의 불만', arg: P => ({ can: P.wealth >= cost(P, 1) + 0.5, dark: ['사', '마'].includes(I().sideOf(P)) || P.align < -20, lead: tsum(P, '통솔') / 2, fought: (P.fights || 0) > 0, go: {
    leave: function* (c, P2, r) { I().loseMen && I().loseMen(P2, Math.max(1, Math.round(I().myMen(P2) * r))); },
    fear: function* (c, P2) { I().gainTrait(P2, '본보기의 공포', '본보기로 수하들을 눌렀다.'); },
  } }) },
  { k: 'shield', act: 'men_coat', on: P => P.realm >= 1, title: '대신 맞은 칼', pre: (P, n) => { n.hurtY = P.year; } /* 칼을 맞은 수하에게 상처가 남는다(원장 L-A279) */, arg: (P, n) => ({ can: P.wealth >= cost(P, 1), go: {
    home: function* (c, P2) { P2.wealth -= c.a.cost; I().gainTrait(P2, '수하의 하늘', '내 대신 칼을 맞은 수하의 식구를 거뒀다.'); },
    foe: function* (c, P2) { const i = I(), r = yield* i.fightAsk(P2, i.makeNpc(P2, '자객을 보낸 우두머리', [0, 1], { martial: true }), '수하의 복수', { why: `내 대신 칼을 맞은 ${n.name}` }); return !!(r && r.win); },
  } }) },
  { k: 'mole', act: 'men_leak', on: P => I().myMen(P) >= 8, title: '수상한 수하', arg: (P, n) => ({ loyal: stage(n) >= 3 || P.R() < 0.5, eye: tsum(P, '관상') / 2, go: { cut: function* () { n.rels = n.rels.filter(r => r !== '수하'); } } }) },
];

// ---------- 제자 ----------
const DISC = [
  comes('come_disc', '제자의 고민', (P, n) => (n.age || 15) >= 10 && (n.age || 15) <= 25),
  { k: 'stray', act: 'disc_book', on: (P, n) => (n.age || 15) >= 14, title: '제자의 곁눈질', arg: (P, n) => ({ higher: P.realm >= (n.realm || 0) + 1, book: pk(P, ['석 달이면 된다고 적힌 사파의 심법', '이름난 문파의 비급을 베꼈다는 책', (LIFE.MAD && LIFE.MAD.demon(P)) || (P.member && (I().facDef(P.member.fid) || {}).t === '마') ? '다른 교단에서 흘러나온 책' : '피를 먹여 기를 키운다는 마공']), go: { know: function* () { n.know = Math.min(5, (n.know || 1) + 1); } } }) },
  { k: 'proud', act: 'disc_win', on: (P, n) => (n.realm || 0) >= 1 && (n.realm || 0) <= 2 && (n.age || 15) <= 25, title: '제자의 첫 승' }, // 처음 이기고 뛰어오는 것은 어린 제자의 일이다(2026-12-24)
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
    w = pk(P, [w, yrs >= 20 ? `"스무 해 넘게 알았는데, 마지막 인사도 못 했다."` : yrs >= 8 ? `"그 사람 없는 장터는 처음 걸어 본다."` : `"알고 지낸 지 몇 해 안 됐는데. 더 알고 싶은 사람이었다."`, n.debt > 0 && `"꾸어 간 돈을 아직 못 갚았다. 갚을 데가 없어졌다."`, `"부르면 올 줄 알았다. 늘 그랬으니까."`].filter(Boolean)); } // 빚 이야기는 실제로 꾸어 간 돈이 남았을 때만(원장 L-I073)
  if (n.trips >= 3 && k === 'peer') w = pk(P, [`"${LIFE.timesWord ? LIFE.timesWord(n.trips) : '여러 번'}을 함께 넘겼다. 이번엔 혼자 가는구나."`, w]);
  if (n.duoN) w = pk(P, [`"「${n.duoN}」은 이제 반쪽짜리 초식이 됐다."`, w]);
  if (n.duoEp) w = pk(P, [`"「${n.duoEp}」이라는 이름은 이제 나 혼자 지고 간다."`, w]);
  void rels; return w;
}
BE.farewell = function (P) {
  const i = I(), gone = !P.alive;
  const kin = b => (b.rels || []).includes('배우자') ? 2 : (b.rels || []).some(r => ['아버지', '어머니', '자식'].includes(r)) ? 1 : 0; // 짝은 맨 앞에 선다(원장 L-I109) // 살아 있는 짝·부모·자식은 정이 조금 식었어도 먼저 선다(원장 L-A357)
  const near = P.bonds.filter(b => b.alive && !b.captive && !b.storyOnly && ((b.bond || 0) >= 25 || (kin(b) && (b.bond || 0) >= 0)) && !(b.rels || []).includes('원수') && (b.rels || []).length).sort((a, b) => kin(b) - kin(a) || (b.bond || 0) - (a.bond || 0)).slice(0, 3);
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
    const mine = kids('me'), others = P.bonds.filter(b => (o.direct || []).includes(b.id) && b.mst !== 'me' && b.mst != null), loose = P.bonds.filter(b => (o.direct || []).includes(b.id) && b.mst == null); // 스승이 정해지지 않은 문도도 계보에 올린다(원장 L-A440: 제자 하나만 올랐다)
    const rows = [`${P.force.name} 계보 — 개파조사 ${P.name}`];
    for (const d of mine) { const g = P.bonds.filter(b => b.mst === d.id); rows.push(`├ 친전제자 ${tag(d)}${g.length ? ` ─ 문하 ${g.map(tag).join(', ')}` : ''}`); }
    const byM = {}; for (const d of others) (byM[d.mst] = byM[d.mst] || []).push(d);
    for (const [mid, l] of Object.entries(byM)) { const m = P.bonds.find(b => b.id === +mid); if (m) rows.push(`├ ${m.sectPost ? m.sectPost + ' ' : ''}${m.name} ─ 문하 ${l.map(tag).join(', ')}`); }
    if (loose.length) rows.push(`├ 문도 ${loose.map(tag).join(', ')}`);
    { const cnt = k => (o.gen[k] || 0) > 0 ? `${i.nativeN(o.gen[k])} 명` : '아직 없음'; rows.push(`└ 일대 ${cnt(1)} · 이대 ${cnt(2)} · 삼대 ${cnt(3)}`); } // 플레이어 글에 숫자를 쓰지 않는다(AGENTS.md)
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
  jealous: { title: '두 사람 사이', act: 'bet_three', arg: (P, a, b) => ({ go: {
    talk: function* (c, P2, ok) { link(a, b, ok ? 'friend' : 'jealous'); if (ok) b.bond = (b.bond || 0) + 6; },
    stay: function* () { link(a, b, 'cold'); b.bond = (b.bond || 0) - 6; b.trust = Math.max(0, (b.trust || 0) - 5); },
    road: function* () { link(a, b, 'jealous'); b.trust = (b.trust || 0) + 4; },
  } }) },
  rival: { title: '두 제자', act: 'disc_two', arg: (P, a, b) => ({
    bout: () => { const w = P.R() < 0.5 + ((a.realm || 0) - (b.realm || 0)) * 0.15 ? a : b, l = w === a ? b : a; link(a, b, 'rival'); growTogether(P, l, 0.3); w.bond = (w.bond || 0) + 4; return { w, l }; },
    go: { teach: function* () { link(a, b, 'learn'); growTogether(P, a, 0.2); growTogether(P, b, 0.2); a.bond = (a.bond || 0) + 4; b.bond = (b.bond || 0) + 4; },
      first: function* () { link(a, b, 'cold'); a.bond = (a.bond || 0) + 8; b.bond = (b.bond || 0) - 8; } } }) },
  feud: { title: '아랫사람들의 반목', act: 'men_line', arg: (P, a, b) => ({ lead: tsum(P, '용인') / 2 + tsum(P, '통솔') / 3,
    side: () => { const w = (a.realm || 0) >= (b.realm || 0) ? a : b, l = w === a ? b : a; link(a, b, 'feud'); w.bond = (w.bond || 0) + 6; l.bond = (l.bond || 0) - 10; return { w, l }; },
    let: () => { const f = P.R() < 0.4; link(a, b, f ? 'friend' : 'feud'); return f; },
    go: { peace: function* (c, P2, ok) { link(a, b, ok ? 'friend' : 'feud'); } } }) },
  // 2026-12-16 사용자: 「술상을 차려 맺어 준다 / 따로 만난다」 둘뿐이라 자유도가 없다. 장면은 src/data/scenes/act_bond.js의 bd_meet
  meet: { title: '벗과 벗', act: 'bd_meet' },
};
function* between(P) {
  const l = pairs(P); if (!l.length) return false;
  const x = I().wpick(P, l, q => q.w), E = BETWEEN[x.k];
  const arg = E.arg ? Object.assign({ cast: { b: x.b }, label: { b: x.b.name } }, E.arg(P, x.a, x.b)) : { a: x.a, b: x.b, link, grow: growTogether, side: sideC, tone: toneOf };
  if (!(yield* act(P, E.act, E.title, x.a, arg))) return false; // 이 생에서 다 본 일이면 다른 일이 오게 비켜 준다
  (x.b.log = x.b.log || []).push(`${P.age}세 · ${E.title}`);
  return true;
}
BE.between = between; BE.BETWEEN = BETWEEN; // QA에서 갈래를 직접 띄워 본다
// ---------- 사형제: 같은 사문에서 함께 크는 사이(T4) ----------
// 같은 스승 아래 비급을 나눠 받고, 서로의 폐관을 지키고, 함께 벌을 받고, 함께 산을 내려가 임무를 치른다. 스승의 편애도 겪는다.
const SIB = ['사형', '사제', '사저', '사매', '동문'];
const sameGate = (P, n) => { if (!P.member || P.age < 13 || (n.rels || []).includes('옛 동문')) return false; if (n.saga && n.fid !== P.member.fid) return false; /* 숙명 인물은 소속이 비어 있어도 지금 사문 사람이 아니다(파문 뒤 사부의 편애가 뜨던 일) */ const fn = (I().facDef(P.member.fid) || {}).n; if (n.fid === P.member.fid || (n.org && n.org === fn)) return true; /* 소속을 모르는 사람은 같은 문에서 만난 사이(동료·동문·같은 패)일 때만. 다리 밑 거지 동무가 방의 자리 후보가 되던 일(2026-12-15 사용자 로그) */ return n.fid == null && !n.org && (n.rels || []).some(r => /동료|동문|사형제|같은 패|고참|문도|사문/.test(r)); };
// 장면은 src/data/scenes/act_gate.js. 여기서는 부르는 때와 값만 정한다
const SIBS = [
  comes('come_elder', '윗동문의 고민', (P, n) => sameGate(P, n) && /사형|사저/.test((n.rels || []).join()) && (n.age || 20) >= 18 && (n.age || 20) <= 40 && P.age >= 15),
  comes('come_younger', '아랫동문이 찾아왔다', (P, n) => sameGate(P, n) && /사제|사매/.test((n.rels || []).join()) && (n.age || 20) >= 10 && (n.age || 20) <= 28 && P.age >= 15 && (n.realm || 0) <= P.realm),
  { k: 'manual', act: 'sib_book', on: sameGate, title: '반쪽 비급', arg: (P, n) => ({ up: upBy(P, n) }) },
  // 폐관 호법(2026-12-09 사용자: 너무 자주 나오고 억지스럽다). 까닭이 있을 때만 드물게 온다: 경지의 벽 앞에 선 사형제가 사문의 허락이나 영약을 얻었을 때
  { k: 'guard', act: 'sib_guard', rare: 0.25, on: (P, n) => sameGate(P, n) && (n.age || 20) >= 18 && (n.realm || 0) >= 2 && (n.realm || 0) <= 5 && !(P.flags.guardY > P.year - 12) && !(P.plan === '폐관'), title: '폐관 호법',
    pre: P => { P.flags.guardY = P.year; }, arg: (P, n) => ({ r: P.R(), up: upBy(P, n), why: `${J(n.name, '이가')} ${pk(P, ['어른들에게 폐관을 허락받았다', '사문에서 내린 영약을 받았다. 약 기운을 녹이려면 문을 닫아야 한다', '지난 문내 비무에서 진 뒤로 한 해를 벽 앞에서 맴돌더니 폐관을 청했다', '사부가 남긴 구결의 마지막 장을 풀었다며 폐관을 청했다'])}` }) },
  { k: 'punish', act: 'sib_rod', on: (P, n) => sameGate(P, n) && P.age <= 24 && (n.age || 20) <= 28 && Math.abs((n.age || 20) - P.age) <= 6, title: '함께 받은 벌', // 담을 넘다 종아리를 맞는 것은 젊은 배분의 일이다(2026-12-24)
    arg: P => ({ label: { elder: '어른' }, why: pk(P, P.age >= 16 ? ['장터 술집에서 놀다가', '들어가지 말라는 뒷산 동굴에 들어갔다가', '아랫마을 놀이판을 구경하고'] : ['아랫마을 놀이판을 구경하고', '들어가지 말라는 뒷산 동굴에 들어갔다가']) }) },
  { k: 'mission', act: 'sib_errand', on: (P, n) => sameGate(P, n) && P.age >= 16 && (P.realm || 0) <= 4, title: '사문의 임무', arg: (P, n) => ({ up: upBy(P, n), duo: tsum(P, '합격') / 2, label: { sect: (I().facDef(P.member.fid) || {}).n || '사문' } }) },
  { k: 'favor', act: 'sib_favor', on: (P, n) => sameGate(P, n) && P.age <= 28 && (P.realm || 0) <= 3 && I().relPeople(P, ['스승']).some(m => (m.realm || 0) > P.realm), title: '사부의 편애', arg: (P, n) => ({ me: P.R() < 0.5, up: upBy(P, n) }) }, // 사부를 넘어선 사람이 뒷전 이야기를 하지 않는다(2026-12-24 옥청 기록: 스무 살 화경)
];
// 헤어지며 다음을 기약한 동료가 다시 찾아온다(T5). 그사이 그도 컸다
// 갈래(그냥·무관·적·불구·가정)는 여기서 고르고 글은 src/data/scenes/act_road.js trip_again
function* reunion(P, c) {
  const i = I(), had = growTogether(P, c, 0.5), yrs = P.year - c.promise, f = FORTE[forteOf(P, c)] || '칼솜씨', price = Math.max(2, Math.round(P.wealth * 0.1));
  const did = pk(P, [`그사이 ${J(pk(P, ['강남 땅', '새외', '사천 땅', '하북 땅']), '을를')} 떠돌며 ${J(f, '으로')} 이름을 조금 얻었다고 했다.`, '그사이 작은 표국에 몸을 담았다가 그만두었다고 했다. 남의 짐만 지키는 일이 싫었단다.', '그사이 큰 싸움에 휘말렸다고 했다. 옷깃 사이로 처음 보는 흉터가 있었다.']);
  c.reN = (c.reN || 0) + 1;
  // 재회의 변주(하면 좋을 것 8): 그사이 무관을 열었거나, 원수 편에 섰거나, 다쳐서 칼을 놓았거나, 가정을 꾸렸을 수 있다
  const vs = [['plain', 3], ['hall', (c.realm || 0) >= 3 ? 1.2 : 0.3], ['foe', sideC(c) !== i.sideOf(P) && sideC(c) !== '중' ? 1.2 : 0.4], ['maim', 0.8], ['home', (c.age || 30) >= 24 ? 1 : 0.2]];
  const v = i.wpick(P, vs, x => x[1])[0];
  if (v === 'hall') { c.hallN = c.hallN || `${c.name.slice(0, 1)}가${pk(P, ['무관', '검관', '권관'])}`; }
  const yes = (c.bond || 0) >= 70 && P.R() < 0.4;
  const done = yield* act(P, 'trip_again', '다시 만난 동료', c, { v, re: c.reN, grew: had != null, trust: c.trust || 0, force: !!P.force, can: P.wealth >= price, yes,
    label: { yrs: `${i.nativeN(yrs)} 해`, did, g: i.REALMS[c.realm || 0], hall: c.hallN || '', force: P.force ? P.force.name : '', fare: i.money(price) },
    go: {
      *join(x, P) { P.comp = c.id; c.promise = null; c.settled = false; c.trust = (c.trust || 0) + 5; },
      *part(x, P) { c.promise = P.year; }, *lose() { c.promise = null; }, *home() { c.promise = null; c.settled = true; },
      *teach(x, P) { c.promise = null; c.org = c.org || c.hallN; growTogether(P, c, 0.2); },
      *pact(x, P) { c.promise = null; c.org = c.org || c.hallN; if (P.force) { (P.force.pacts = P.force.pacts || []).push(c.hallN); i.addAch(P, '동맹'); } },
      *spar(x, P) { c.promise = null; const r = yield* i.fightAsk(P, c, '갈라선 동료', { spar: true }); return !!(r && r.win); },
      *left(x, P) { c.promise = null; c.maimed = false; P.comp = c.id; growTogether(P, c, 0.1); },
      *shop(x, P) { c.promise = null; P.wealth -= price; },
    } });
  if (!done) { c.promise = null; return; } // 같은 재회를 이미 다 겪었다
  if (v === 'maim' && P.comp !== c.id) c.maimed = true;
}
function* payoffBack(P, f) {
  const i = I(), n0 = P.flags.payN || 0, v = Math.max(2, Math.round(P.wealth * 0.15 * 100) / 100);
  // 해마다 같은 사람이 온다. 처음 온 날의 얼굴을 적어 둔다
  const big = n0 && P.flags.payMan ? P.flags.payMan : (P.flags.payMan = i.makeNpc(P, pk(P, ['흑도 패거리의 우두머리', '고을의 왈패 두목']), [0, 1], { martial: true }));
  yield* act(P, 'road_pay', '돌아온 돈 냄새', big, { payN: n0, who: f.who || '', can: P.wealth >= v, label: { role: big.role, who: f.who || '', fare: i.money(v) },
    go: {
      *pay(x, P) { P.wealth -= v; P.flags.payN = n0 + 1; P.flags.payoff = P.flags.payN >= 3 ? null : { y: P.year, who: big.name }; /* 세 번째엔 그쪽이 다른 먹잇감으로 옮긴다 */ },
      *again(x, P) { P.flags.payoff = { y: P.year, who: big.name }; P.flags.payN = Math.max(1, n0); },
      *foe(x, P) { const r = yield* i.fightAsk(P, big, '돈 냄새를 맡은 자', { why: '돈으로 덮은 일이 소문이 되어 돌아온 것' }); return !!(r && r.win); },
    } });
}
const WHISPER = ['bounty', 'ambush', 'deal', 'danger'];
function* whisper(P, n) {
  const i = I(); P.flags.earN = (P.flags.earN || 0) + 1; if (P.flags.earN >= 3) i.addAch(P, '정보망');
  const inn = /객잔|점소이|주루/.test(n.role || '');
  const eK = P.flags.earK || (P.flags.earK = {}); /* 같은 귓속말이 해마다 되풀이되지 않게(2026-12-03 QA: 나루터 매복 소식이 세 해 내리) */
  const pool = WHISPER.filter(k => (k !== 'bounty' || P.realm < 5) /* 초절정이 현상금 붙은 흉적을 쫓지 않는다(T8) */ && (k !== 'danger' || (P.flags.earN >= 3 && !inn)) && eK[k] == null /* 글이 하나뿐인 갈래라 한 생에 한 번 */);
  if (!pool.length) return;
  const k = i.wpick(P, pool, x => x === 'danger' ? 0.6 : 1); eK[k] = P.year;
  const f = k === 'bounty' ? i.makeNpc(P, pk(P, ['현상수배된 흉적', '쫓기는 강도', '이름난 인신매매범']), [0, 1], { martial: true }) : null;
  const v = Math.max(5, (f ? (f.realm || 1) : 1) * 15), w = Math.max(1, Math.round(P.wealth * 0.2 * 100) / 100);
  yield* act(P, 'road_ear', inn ? '객잔의 귓속말' : '기루의 귓속말', n, { k, rich: P.wealth >= 3, luck: P.R() < 0.7, cast: f ? { f } : {}, label: { f: f ? f.name : '', fare: i.money(v) },
    go: {
      *catch(x, P) { const r = yield* i.fightAsk(P, f, '현상수배범', { why: `${n.name}에게서 들은 소식` }); if (!P.alive || !(r && r.win)) return false; P.wealth += v; return true; },
      *tip(x, P) { P.wealth += v * 0.3; }, *leave(x, P) { P.wealth = Math.max(0, P.wealth - 1); },
      *deal(x, P, up) { P.wealth += up ? w * 0.6 : -w * 0.3; },
      *free(x, P) { P.wealth = Math.max(0, P.wealth - 2); n.role = '기적에서 나온 사람'; }, *boat() { n.role = '떠난 기녀'; }, *shut(x, P) { n.alive = P.R() < 0.5; },
    } });
}
BE.reunion = reunion;
// 벽 앞에 가까운 사람이 먼저 와서 곁을 지키겠다고 한다. 나보다 경지가 낮은 사람은 엇나간 기를 붙잡지 못하니 오지 않는다. 같은 경지의 벽에 한 번, 열두 해에 한 번
BE.guard = function* (P) {
  if (P.auto || !LIFE.ACT || !LIFE.ACT.def('come_guard') || (P.flags.comeGuardY || -99) > P.year - 12) return null;
  const n = I().relPeople(P, ['의형제', '벗', '사형', '사저', '사제', '사매', '동문', '배우자']).filter(x => x.alive && !x.captive && !x.storyOnly && !(x.v2id && (window.LEAD_BIT || {})[x.v2id]) && (x.bond || 0) >= 45 && (x.realm || 0) >= Math.max(1, P.realm) && (!LIFE.CONT || LIFE.CONT.contact(P, x) === 'visit')).sort((a, b) => (b.bond || 0) - (a.bond || 0))[0];
  if (!n) return null; const a = { n }; P.flags.comeGuardY = P.year;
  yield* LIFE.ACT.run(P, { id: 'come_guard', n: '문 앞에 앉은 사람', arg: a }, P.month);
  return a.accept ? n : null;
};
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
  // 먼저 찾아오는 사람: 다른 인연 일과 자리를 다투지 않게 따로 뽑는다. 세 해에 한 번을 넘지 않는다(2026-12-26 측정: 한데 섞으니 한 생에 두 번도 오지 않았다)
  const come = (P.flags.comeY || -99) <= P.year - 4 && P.R() < 0.45;
  if (!come && P.R() > 0.26) return; // 2026-12-26: 저절로 오는 일을 절반쯤으로. 전에는 0.38
  if (!come && P.R() < 0.2 && (yield* between(P))) return; // 가끔은 나와 그 사람이 아니라, 내 사람 둘 사이의 일이다
  const i = I(), pool = [];
  for (const b of BOOK) {
    let ppl = i.relPeople(P, b.rel).filter(n => !n.captive && !n.storyOnly && n.alive && !(n.cut && n.cut.m === 'hostile') && !(n.rels || []).includes('원수'));
    if (b.men && !ppl.length && i.myMen(P) >= 5) { const n = (P._menHead && P._menHead.alive) ? P._menHead : (P._menHead = i.makeNpc(P, '수하들의 맏이', [-2, 0], { martial: true })); if (!P.bonds.includes(n)) { i.meet(P, n, '수하'); n.bond = 30; } ppl = [n]; }
    const used = P.beUsed || (P.beUsed = {});
    // 같은 갈래의 일은 사람만 바꿔 해마다 되풀이되지 않게, 네 해에 한 번(2026-12-03 QA: 두 해 연속 '피투성이로 실려 왔다')
    for (const e of b.ev) { if (!!e.come !== come) continue; if ((P.beY || {})[e.k] > P.year - 4) continue; const c = ppl.filter(n => (e.rep || !(n.be || []).includes(e.k)) && e.on(P, n) && (e.k === 'ill' || !LIFE.CONT || LIFE.CONT.contact(P, n) === 'visit')); /* 곁에 있어야 겪는 일은 곁에 있을 때만(2026-12-16 정독: 강호를 떠도는데 「산문 아래서」 스승의 원수가 왔다). 스승의 병은 소식으로도 온다 */ if (c.length) pool.push({ n: i.pk(P, c), e, w: (e.come ? 1 : b.w / b.ev.filter(z => !z.come).length) * (e.rare || 1) }); }
  }
  if (!pool.length) return;
  const x = i.wpick(P, pool, q => q.w);
  if (come) P.flags.comeY = P.year;
  if (x.e.pre) x.e.pre(P, x.n);
  (x.n.be = x.n.be || []).push(x.e.k); x.n.met = P.year; P.beUsed[x.e.k] = (P.beUsed[x.e.k] || 0) + 1; (P.beY = P.beY || {})[x.e.k] = P.year;
  if (x.e.act) { yield* act(P, x.e.act, x.e.title, x.n, x.e.arg ? x.e.arg(P, x.n) : {}); return; }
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
  // 가르침으로 성장 기록에 쌓는다. 잘 맞은 날은 크게 남고, 벽에 닿아 있던 사람만 이때 경지를 넘는다(src/engine/systems/growth.js)
  const old = c.realm || 0, amt = P.R() < p ? 0.7 + 1.3 * p : 0.4 * p;
  if (LIFE.GROW) { if (!LIFE.GROW.teach(P, c, amt, '함께')) return null; }
  else { if (amt < 0.7) return null; c.realm = old + 1; c.capR = Math.max(c.capR ?? 0, c.realm); } // ver 1에는 성장 기록이 없다
  c.g = Math.max(c.g || 0, i.COMMON_GRADE[c.realm] || 0); if (c.shown != null) c.shown = Math.max(c.shown, c.realm);
  return old;
}
const sideC = c => (LIFE.talkSideN ? LIFE.talkSideN(c) : '중');
// 글은 src/data/scenes/act_road.js. 여기서는 언제 오는지(on)와 넘길 사정·값만 정한다
const SWAP_ST = { 검: '정교', 경공: '순발', 의술: '회복', 눈치: '수읽기', 말솜씨: '언변', 독: '정교' };
const SWAP_W = { 검: '칼끝 쓰는 법', 경공: '발 딛는 법', 의술: '맥 짚는 법', 눈치: '사람 보는 법', 말솜씨: '값 깎는 법', 독: '풀 가리는 법' };
const OWN = ['배우자', '정인', '혼약', '제자', '수하', '자식'];
const winF = (n, title, o) => function* (x, P) { const r = yield* I().fightAsk(P, n(P), title, o || {}); return !!(r && r.win); };
const TRAVEL = [
  { k: 'fork', rep: true, act: 'trip_fork', title: '갈림길의 다툼', arg: (P, c) => ({ go: { foe: winF(P => { const f = I().makeNpc(P, '길을 막은 무리의 두목', [-1, 1], { martial: true }); f.men = 5 + Math.floor(P.R() * 10); return f; }, '갈림길의 다툼', { why: '길에서 만난 마을 일' }) } }) },
  { k: 'broke', rep: true, act: 'trip_broke', title: '바닥난 노자', on: P => (P.wealth || 0) < 30, /* 가진 돈이 많은데 엽전 다섯 닢이 전부라고 했다 */ arg: (P, c) => ({ fighter: P.realm >= 1, go: { bout: winF(P => I().makeNpc(P, '비무대의 연승자', [0, 1], { martial: true }), '비무대', { spar: true }) } }) },
  { k: 'past', act: 'trip_past', title: '동료의 지난날', arg: (P, c) => { const f = I().makeNpc(P, `${J(c.name, '을를')} 쫓아온 자`, [0, 1], { martial: true }); f.men = 2 + Math.floor(P.R() * 5); const told = () => { c.know = Math.min(5, (c.know || 1) + 2); if (c.secret) c.secret.shown = true; };
    return { cast: { foe: f }, label: { foe: '그 사람' }, go: { *foe(x, P) { const r = yield* I().fightAsk(P, f, '동료의 지난날', { why: `${c.name}의 지난날` }); told(); return !!(r && r.win); }, *hear(x, P) { P.wealth = Math.max(0, P.wealth - cost(P, 0.5)); told(); }, *alone(x, P) { c.hurtY = P.year; } } }; } },
  { k: 'saved', act: 'trip_saved', title: '쓰러진 나', arg: P => ({ cold: (P.month || 1) >= 11 || (P.month || 1) <= 2 }) },
  { k: 'treasure', act: 'trip_cave', title: '동굴 속 비급', arg: (P, c) => { const s = sideC(c); return { leave: (s === '사' || s === '마') && (c.bond || 0) < 60 && !has(c, LOVE.concat(['제자', '자식'])) && P.R() < 0.5, go: { *gone(x, P) { I().gainTrait(P, '배신의 상처', `${J(c.name, '이가')} 비급을 들고 사라졌다.`); P.comp = null; c.rels = c.rels.filter(r => !PEER.includes(r)); } } }; } },
  { k: 'fame', act: 'trip_name', title: '나뉜 이름' },
  { k: 'duo', rep: true, act: 'trip_duo', title: '합격술', arg: (P, c) => { const d = c.duo || 0; if (d >= 2) c.duoN = c.duoN || pk(P, ['쌍룡출해', '연환비조', '쌍비연', '동심합벽']);
    return { d, mod: stage(c) * 3 + tsum(P, '합격') / 2, sharp: I().baseOf(P, '수읽기') >= 60, real: P.age >= 16 && d < 3, luck: P.R() < 0.55, label: { duo: c.duoN || '' }, go: { *up(x, P, g) { c.duo = d + 1; if (g) growTogether(P, c, 0.2); }, *cut(x, P) { I().hurtMe(P, 1, { kind: '외상', why: `${J(c.name, '과와')} 합을 맞추다 어긋나` }); } } }; } },
  { k: 'swap', act: 'trip_swap', title: '서로의 무공', arg: (P, c) => { const f = forteOf(P, c); return { st: SWAP_ST[f], sect: !!P.member, label: { f: SWAP_W[f] }, go: { *learn(x, P) { if (f === '의술' && P.skill) P.skill.doctor = (P.skill.doctor || 0) + 40; } } }; } }, /* 한 번 서로 가르치면 끝이다. 같은 사람과 다섯 번 되풀이됐다(2026-12-16 정독) */
  { k: 'flaw', act: 'trip_flaw', title: '동료의 버릇', on: (P, c) => !!c.flaw, arg: (P, c) => { const cure = (c.flawN || 0) >= 1 || P.R() * 100 < 25 + I().baseOf(P, '성품') / 2; return { cure, go: { *fix() { c.flawN = (c.flawN || 0) + 1; if (cure) c.flaw = null; } } }; } },
  { k: 'epithet', act: 'trip_epithet', title: '둘의 별호', on: (P, c) => (c.duo || 0) >= 3 && Math.max(I().stageOf(P.fame), I().stageOf(P.infamy)) >= 1, arg: (P, c) => { const nm = c.duoEp || pk(P, ['흑백쌍협', '강호쌍웅', '쌍비객', '동심쌍협']); return { label: { ep: nm, duo: c.duoN || '합격' }, go: { *ep(x, P) { c.duoEp = nm; P.events && P.events.push(`${P.age}세에 ${J(c.name, '과와')} 함께 「${nm}」${/[가-힣]$/.test(nm) && (nm.charCodeAt(nm.length - 1) - 0xac00) % 28 ? '이라' : '라'} 불리게 되었다`); if (LIFE.EP) LIFE.EP.add(P, { n: nm, from: '동행', who: c.name, fame: 14, why: `${J(c.name, '과와')} 둘이 함께 얻은 이름` }, { quiet: true, replace: false }); I().addAch && I().addAch(P, '쌍협'); } } }; } },
  { k: 'over', rep: true, act: 'trip_over', title: '먼저 넘은 벽', on: (P, c) => ((c.lastSeenR != null && c.lastSeenR !== (c.realm || 0)) || (c.lastMyR != null && c.lastMyR !== P.realm)) && ((c.realm || 0) > (c.lastSeenR ?? 0) ? (c.realm || 0) === P.realm + 1 : P.realm === (c.realm || 0) + 1), // 어제까지 엇비슷하던 사이에서만. 벽을 넘은 쪽이 실제로 앞섰을 때만(화경인 내게 '이류의 벽을 먼저 넘었다, 나는 아직이다'가 뜨던 일)
    arg: (P, c) => { const mine = (c.realm || 0) <= (c.lastSeenR ?? 0); return { mine, label: { g: I().REALMS[mine ? P.realm : c.realm || 0] }, go: { *up(x, P, p) { growTogether(P, c, p); } } }; } },
];
BE.travel = function* (P, c, mo) {
  forteOf(P, c);
  let l = TRAVEL.filter(e => (e.rep || !(c.tv || []).includes(e.k)) && (e.k!=='fame'||LIFE.CONT?.memory(P,c,'combat').some(x=>x.success)) && (!e.on || e.on(P, c)));
  if (c.lastSeenR == null) { c.lastSeenR = c.realm || 0; c.lastMyR = P.realm; }
  const over = P.R() < 0.6 ? l.find(e => e.k === 'over') : null, ep = l.find(e => e.k === 'epithet');
  let e = ep || over, done = false;
  // 이 생에서 다 본 일이면 다른 일을 고른다
  while (l.length && !done) {
    e = e || I().wpick(P, l, x => (x.k === 'duo' ? 2 : x.k === 'swap' ? 1.5 : 1));
    c.met = P.year;
    done = yield* act(P, e.act, e.title, c, Object.assign({ side: sideC(c), flaw: c.flaw, forte: c.forte, trust: c.trust || 0, up: upBy(P, c) }, e.arg ? e.arg(P, c) : {}));
    if (!P.alive) return;
    if (!done) { l = l.filter(x => x !== e); e = null; }
  }
  if (!done) return;
  (c.tv = c.tv || []).push(e.k);
  (c.tlog = c.tlog || []).push({ age: P.age, t: e.title, at: P.place ? I().atText(P) : '' }); // 동행 일지
  c.lastSeenR = c.realm || 0; c.lastMyR = P.realm;
  if (P.R() < 0.12) growTogether(P, c, 1); // 길 위에서 동료도 자란다
  c.trust = (c.trust || 0) + (['past', 'saved', 'fork', 'flaw'].includes(e.k) ? 12 : 5); // 함께 넘긴 일만큼 믿음이 쌓인다
  { const g = I().gainTrait; if (c.trust >= 60) g(P, '등을 맡기는 법', `${c.name}에게 등을 맡기는 데 생각이 필요 없어졌다.`); if ((c.trips || 0) + 1 >= 9) g(P, '길 위의 벗', `${J(c.name, '과와')} 아홉 번 넘게 일을 넘겼다.`); if ((c.duo || 0) >= 3) g(P, '합격의 달인', `${J(c.name, '과와')}의 합격에 이름이 붙었다.`); if (e.k === 'saved') g(P, '생명의 빚', `${J(c.name, '이가')} 내 목숨을 살렸다.`); if (e.k === 'epithet') g(P, '쌍협의 이름', `${J(c.name, '과와')} 함께 별호를 얻었다.`); }
  c.trips = (c.trips || 0) + 1;
  if (P.comp !== c.id) return; // 비급을 들고 사라진 뒤에 같이 갈지 묻지 않는다
  if (has(c, ['배우자'])) return; // 함께 길을 나선 짝은 길동무가 아니다. 「알게 된 것」·「다음을 기약」 같은 동행 동료의 일을 붙이지 않는다(원장 L-A345)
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
  if ((c.know || 1) >= 3) kn.likes = 1; if ((c.know || 1) >= 4) kn.hates = 1; // 인연 카드에 이미 보이는 좋고 싫은 것을 새로 알게 된 것처럼 말하지 않는다(원장 L-A351, ties.js:78)
  const r = RV.find(([k, f]) => !kn[k] && f(c));
  if (!r) return;
  kn[r[0]] = 1; c.know = Math.min(5, (c.know || 1) + (P.R() < 0.5 ? 1 : 0));
  say(P, `— 알게 된 것: ${r[1](c)}`, 'muted');
}
function* stayAsk(P, c) {
  const i = I(), fare = Math.max(1, Math.min(20, Math.round(P.wealth * 0.05)));
  yield* act(P, 'trip_stay', '동행', c, { nth: c.trips / 3, own: has(c, OWN), trust: c.trust || 0, wealthy: (P.wealth || 0) >= 5, goal: !!(P.member || P.force || i.stageOf(P.fame) >= 1) && (c.trust || 0) >= 15, label: { fare: i.money(fare) },
    go: { *on() { c.trust = (c.trust || 0) + 5; }, *tell() { c.trust = (c.trust || 0) + 10; }, *purse() { c.trust = (c.trust || 0) + 3; }, *part(x, P) { P.comp = null; c.promise = P.year; }, *send(x, P) { P.wealth -= fare; P.comp = null; c.promise = P.year; } } });
}
// 인연 카드 산문에 덧붙이는 것: 아는 만큼의 특기·약점, 신뢰, 함께 넘긴 일, 문파 안 자리
BE.prose = function (P, c) {
  const out = [], kn = c.kn || {};
  for (const [k, f] of RV) if (kn[k]) { const v = f(c); if (v) out.push(v.replace(/^— /, '')); }
  if (c.trips) out.push(`함께 넘긴 일이 ${c.trips}번이다.${c.duo ? ` 둘의 합격은 ${['', '서로 발을 밟지 않는 정도', '등을 맞대고 원을 그리는 정도', `「${c.duoN || '합격'}」이라는 이름이 붙은 초식`][Math.min(3, c.duo)]}다.` : ''}${c.duoEp ? ` 강호는 둘을 「${c.duoEp}」이라 부른다.` : ''}`);
  if (c.trust != null) out.push(c.trust >= 60 ? '목숨을 맡길 수 있다.' : c.trust >= 35 ? '믿을 수 있는 사람이다.' : c.trust >= 15 ? '조금씩 믿음이 생기고 있다.' : '아직 믿음을 말하기엔 이르다.');
  if (c.sectPost) out.push(`문파에서 ${J(c.sectPost, '을를')} 맡고 있다.`);
  if (c.mst != null) { const m = P.bonds.find(b => b.id === c.mst); out.push(m ? `${m.name} 문하에서 배운다.` : c.mst === 'me' ? '내 친전제자다.' : ''); }
  if ((c.tlog || []).length) out.push(`함께한 길: ${c.tlog.slice(-4).map(x => `${x.age}세 ${x.at ? x.at + '의 ' : ''}${x.t}${x.p ? `(${x.p})` : ''}`).join(', ')}.`);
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
  if (!tradeEv && t.src !== '요양' /* 내 몸을 추스르는 장면의 약값은 내 빚이다. 「대신 치러 준다」가 아니다(원장 L-A479) */ && P.age >= 15 && (/흉년|약값|품삯[을이]? ?(못|떼|미루|미뤄|깎)|빚에|팔려/.test(t.s) || (/굶|끼니/.test(t.s) && /값|돈|은자|냥|쌀|양식|곡식/.test(t.s)) /* 굶주림만으로는 치를 값이 없다: 굶고 돌아온 형에게 「그 값을 대신 치러 준다」(2026-12-15 정독) */ || (/병든|앓/.test(t.s) && /약값|돈|은자|냥|값|가난|형편/.test(t.s))) && (!body || /굶|흉년|약값|품삯|끼니|빚|팔려|병든|앓|돈|쌀/.test(body)) /* 화면에 보이는 본문에도 돈·끼니 사정이 있어야(2026-12-08 UI QA: 「합격진 훈련」에 49냥 '대신 치러 준다') */ && !/면벽|계율|처분|벌을|벌이|문책|곤장|근신/.test(t.s) && !/돈|값|사 준다|산다|선물/.test(cur) /* 이미 돈이 드는 선물 길이 있으면 붙이지 않는다(원장 L-A026) */ && P.wealth >= cost(P, 2) * 4) {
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
    else if (P.flags.gwanF && !/관패|관아|위소/.test(cur)) add(CC('위소에 있던 때의 직함을 댄다', '위압', 50, ['fame+3'], [], { ok: `옛 직함을 댔다. ${J(who, '이가')} 한 발 물러섰다. 관을 떠난 사람이라도 옛 동료가 아직 위소에 있다는 것쯤은 아는 눈치였다.` })); // 관을 떠난 뒤에도 옛 관 출신을 쓴다(원장 L-I082)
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
