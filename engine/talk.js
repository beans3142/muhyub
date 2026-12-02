// 대사(2026-12-02, 2026-12-02 2차 확장). 이야기는 서술만으로 흐르지 않는다. 처음 마주친 사람, 칼을 맞댈 사람은 먼저 입을 연다.
// 말씨는 그 사람의 처지와 나와의 사이로 정한다:
//  하오체  강호의 무인끼리, 처음 보는 어른 ("~하오", "~시오")
//  하게체  나이 든 윗사람이 아랫사람에게 ("~하게", "~이네")
//  해라체  윗사람·적이 깔볼 때, 같은 소속의 손윗사람 ("~해라", "~냐")
//  합쇼체  상인·하인·관리·청하는 사람 ("~습니다", "~십시오")
//  반말    아이, 오래된 벗, 같은 또래의 동문
// 2차 확장: 같은 장면이라도 말이 달라진다.
//  - 경지 차이(상대가 나보다 얼마나 위·아래인가), 내 풍모, 상대의 성정(다정·무뚝뚝·도도·수줍음·짓궂음),
//    정·사·마와 공적, 같은 소속인가, 내 명성·악명에 따라 덧붙는 말이 바뀐다.
//  - 사람마다 기억(n.tk)이 있다. 몇 번째 만남인지, 지난번 비무에서 누가 이겼는지, 지난번에 무엇을 지적했는지.
//    같은 지적을 또 하면 "지난번에도 말했지", 고쳤으면 "됐다, 이제 다음"으로 넘어간다.
// 서술이 이미 따옴표 대사를 품고 있으면 덧붙이지 않는다(겹치지 않게)
(function () {
const I = () => LIFE._in;
const pk = (P, l) => l[Math.floor(P.R() * l.length)];
const LOW = /상인|행수|장궤|점소이|하인|머슴|종|시비|포졸|아전|관리|서리|중매|객잔 주인|주인장|뱃사공|농부|약방|의원|대행수|선단 주인|염상|광산주|과부|어멈|사환/;
const KID = /아이|소년|소녀|꼬마|동자/;
const BAD = /빚쟁이|고리대|사채|산적|도적|두목|채주|졸개|왈패|마두|살수|자객|흉적|마교|혈교|복면|습격|패거리|무뢰배|낭인 무리|추살|사냥꾼/;
const IN = /사형|사저|사제|사매|동문|동기|동료|교두/;
function regOf(P, n) {
  const role = n.role || '', age = n.age || 30, rel = n.rels || [];
  if (KID.test(role) || age < 15) return P.age < 15 ? 'kidpal' : 'kid';
  if (P.age < 15) return BAD.test(role) ? 'bad' : 'tokid';
  if (rel.some(r => ['벗', '의형제', '정인', '배우자'].includes(r)) && Math.abs(age - P.age) < 12) return 'close';
  if (IN.test(role) || rel.some(r => ['사형', '사저', '사제', '사매'].includes(r))) return age > P.age ? 'senior' : 'close';
  if (/앙금|원수|원한/.test(role) || rel.some(r => ['원수', '맞수'].includes(r))) return 'grudge';
  if (LOW.test(role)) return 'low';
  if (BAD.test(role)) return 'bad';
  if (age - P.age >= 25) return 'elder';
  return 'peer';
}
// 해라·반말을 쓰는 자리(그 밖은 하오체로 덧붙인다)
const PLAIN = new Set(['senior', 'close', 'bad', 'grudge', 'tokid', 'kidpal', 'kid']);
const GREET = {
  peer: ['{n}이라 하오.', '{n}이오.', '{n}이라 하오. 잘 부탁하오.'],
  elder: ['나는 {n}이라 하네.', '허허, 눈빛이 맑구먼. 나는 {n}이라 하네.'],
  senior: ['왔냐. 늦었다.', '너도 들었지? 앉아 봐라.', '얼굴이 왜 그 모양이냐. 또 밤새 칼 잡았지?'],
  close: ['어이, 여기다!', '오랜만이다. 살아 있었구나.', '마침 잘 왔다. 너한테 할 말이 있었어.'],
  low: ['{n}이라고 합니다.', '{n}이라고 합니다. 잘 부탁드립니다.'],
  kid: ['…{n}이에요.', '저 {n}이에요.'],
  kidpal: ['나 {n}이야. 너는?', '{n}이라고 해. 우리 동네 처음 보지?'],
  tokid: ['꼬마야, 이름이 뭐냐? 나는 {n}이다.', '{n}이라고 한다. 너는 어느 집 아이냐?'],
  bad: ['뭘 봐?', '길 비켜라.'], grudge: ['…너로구나.'],
};
const SPAR = {
  peer: ['한 수 가르침을 청하오.', '서로 다치지 않게 삼 할만 쓰겠소. 괜찮겠소?', '말로는 모르겠소. 칼로 이야기합시다.'],
  elder: ['어디 얼마나 배웠는지 보세.', '먼저 오게. 늙은이 손이 굳기 전에.'],
  senior: ['봐주지 않는다. 덤벼라.', '오늘은 제대로 해 보자.'],
  close: ['지는 사람이 술 사는 거다.', '오늘은 안 봐준다.'],
  low: ['한 수 배우겠습니다.'], kid: ['진짜로 해 봐요!'], kidpal: ['진짜로 한다!'], tokid: ['어디 한번 해 봐라.'],
  bad: ['비무? 웃기는군. 죽고 싶으면 덤벼라.'], grudge: ['이번엔 끝까지 간다.'],
};
const FOE = {
  peer: ['칼을 뽑았으니 물러설 수는 없겠지.', '덤비시오.', '각오하시오.'],
  grudge: ['오늘 끝을 보자.', '그날 일, 잊지 않았다.'],
  elder: ['젊은 놈이 겁이 없구나.', '늙은이라고 얕보면 후회할 게다.'],
  senior: ['사문의 얼굴에 먹칠한 놈을 그냥 둘 수는 없다.'], close: ['미안하다. 나도 어쩔 수가 없다.'],
  low: ['죄, 죄송합니다. 시키는 대로 할 뿐입니다!'], kid: ['오지 마!'], kidpal: ['덤벼!'], tokid: ['꼬마가 겁도 없구나.'],
  bad: ['쳐라!', '오늘 네 제삿날이다.', '하나도 놓치지 마라!', '순순히 내놓으면 목숨은 붙여 주마.'],
};
// 성정에 따라 덧붙는 첫마디
const TONE = t => /다정|쾌활|속이 깊|의리/.test(t || '') ? 'warm' : /무뚝뚝|차갑/.test(t || '') ? 'cold' : /허영|욕심|고집|당차/.test(t || '') ? 'proud' : /수줍/.test(t || '') ? 'shy' : /짓궂/.test(t || '') ? 'tease' : 'plain';
const TONE_LEAD = {
  spar: { warm: [['좋은 승부가 되겠구려.', '재밌겠다.']], cold: [['…시작하지.', '…와라.']], proud: [['내 칼을 받아 낼 수 있겠소?', '내 칼, 받아 낼 수 있겠냐?']], shy: [['저, 저도 잘 부탁하오.', '자, 잘 부탁해.']], tease: [['울면서 돌아가지나 마시오.', '울면서 돌아가지나 마라.']] },
  foe: { cold: [['말은 필요 없소.', '말은 필요 없다.']], proud: [['감히 내 앞을 막아?', '감히 내 앞을 막아?']], tease: [['오늘 운이 나쁘구려.', '오늘 운이 나쁘구나.']] },
};
const TONES = ['warm', 'cold', 'proud', 'shy', 'tease', 'plain'];
// 성정을 모르는 사람(길에서 만난 상대)도 이름에 따라 늘 같은 성정으로 말한다
function toneOf(n) { if (n.temper) return TONE(n.temper); let x = 7; for (const c of String(n.name || '')) x = (x * 31 + c.charCodeAt(0)) >>> 0; return TONES[x % 6]; }
function facOf(n) { const i = I(); return n.fid != null ? i.facDef(n.fid) : null; }
function sideN(n) { const f = facOf(n); return f ? f.t : (n.t || '중'); }
function sideP(P) { return P.flags.gongjeok ? '공적' : (I().sideOf(P) || '중'); }
// 서로 칼부터 나가는 편: 정파 대 마도·무림공적, 마도 대 정파. 사파는 정파와 비무는 해도 말이 곱지 않다
function enemyOf(P, n) { const a = sideN(n), b = sideP(P); return (a === '정' && (b === '마' || b === '공적')) || (a === '마' && b === '정'); }
function mem(n) { return n.tk || (n.tk = { c: {}, top: null }); }
const pickV = (P, pair, plain) => (plain ? pair[1] : pair[0]);
// 경지 차이·편·명성·풍모·소속 가운데 하나를 덧붙인다(가장 무거운 것부터)
function modClause(P, n, kind, plain) {
  const i = I(), gap = (n.realm || 0) - P.realm, a = sideN(n), b = sideP(P), look = (P.apt && P.apt.풍모) || 50, tone = toneOf(n);
  const fs = i.stageOf(P.fame || 0), is = i.stageOf(P.infamy || 0);
  const out = [];
  if (kind !== 'greet' && a === '정' && (b === '마' || b === '공적')) out.push([b === '공적' ? '무림맹의 방에 걸린 그 얼굴이구려. 공적과는 비무가 아니라 처단이오.' : '마도의 무리와는 말을 섞지 않소.', b === '공적' ? '방에 붙은 그 얼굴이구나. 공적 놈은 처단이다.' : '마두 놈과 섞을 말은 없다.']);
  else if (kind !== 'greet' && a === '마' && b === '정') out.push(['정파의 위선, 피를 보면 벗겨지지.', '정파 놈들 위선은 피를 보면 벗겨지지.']);
  else if (a === '사' && b === '정' && kind !== 'greet') out.push(['명문 정파라 이거지. 그 이름이 칼을 막아 주진 않을 거요.', '정파 나리시라? 칼은 신분 안 가린다.']);
  else if (a === '정' && b === '사' && kind !== 'greet') out.push(['사도의 칼이 어디까지 가는지 봅시다.', '사도 놈 칼이 어디까지 가나 보자.']);
  if (is >= 2 && is > fs) out.push(kind === 'greet' ? ['소문은… 들었소.', '소문은 들었다.'] : ['그 악명, 오늘 끝내 드리지.', '그 악명, 오늘 끝내 주마.']);
  else if (fs >= 2) out.push(gap >= 0 ? ['명성은 익히 들었소. 이름값을 하는지 봅시다.', '이름은 들었다. 이름값 하나 보자.'] : ['명성은 익히 들었소. 영광이오.', '이름은 들었다.']);
  if (kind === 'foe' || kind === 'grudge') {
    if (gap >= 2) out.push(['내 앞에서 칼을 뽑다니, 용기 하나는 가상하오.', '어디서 겁도 없이.']);
    else if (gap === 1) out.push(['아직 한 수 모자라 보이는군.', '한 수 모자라 보이는데.']);
    else if (gap <= -2) out.push(['…이 기세, 소문보다 더하군.', '…이 기세는 뭐냐.']);
    else if (gap === -1) out.push(['만만치 않겠군.', '만만치 않겠는데.']);
  } else if (kind === 'spar') {
    if (gap >= 2) out.push(['몇 수 받아 주겠소. 마음껏 오시오.', '몇 수 받아 주마. 마음껏 와라.']);
    else if (gap <= -2) out.push(['한 수 지도를 청하오.', '한 수 배운다.']);
    else if (gap === 0) out.push(['비슷한 경지끼리군. 재밌겠소.', '비슷한 경지끼리네. 재밌겠다.']);
  }
  if (kind === 'foe' || kind === 'grudge') { /* 칼을 겨눈 자리에서 얼굴 품평은 하지 않는다 */ }
  else if (look >= 80) out.push(tone === 'proud' || tone === 'tease' ? ['얼굴만 반반한 줄 알았더니.', '얼굴값은 하는지 보자.'] : ['풍채가 훤하구려.', '인물이 훤하네.']);
  else if (look <= 35) out.push(tone === 'warm' ? ['겉보다 눈빛이 맑구려.', '눈빛은 살아 있네.'] : ['꼴은 그래도 눈빛은 살아 있군.', '생긴 건 그래도 눈빛은 있네.']);
  if (P.member && n.fid === P.member.fid && kind === 'spar') out.push(['같은 문하끼리 봐주기는 없소.', '같은 문하끼리 봐주기 없다.']);
  if (!out.length) return '';
  // 맨 앞(무거운 것)이 반, 나머지 가운데 하나가 반
  return pickV(P, P.R() < 0.5 ? out[0] : pk(P, out), plain);
}
// 다시 만난 사람: 몇 번째인지, 지난번에 누가 이겼는지
function againClause(P, n, kind, plain) {
  const m = mem(n), t = m.c[kind] || 0, last = m.last;
  if (!t) return '';
  if (kind === 'spar' || kind === 'foe' || kind === 'grudge') {
    if (t >= 3) return pickV(P, ['이게 몇 번째요. 이제 손버릇까지 다 알겠소.', '몇 번째냐. 이제 네 손버릇은 눈 감고도 안다.'], plain);
    if (last === 'me') return pickV(P, pk(P, [['지난번 빚, 오늘 갚겠소.', '지난번 빚, 오늘 갚는다.'], ['지난번엔 내가 방심했소. 오늘은 다를 거요.', '지난번엔 방심했다. 오늘은 다르다.']]), plain);
    if (last === 'them') return pickV(P, pk(P, [['또 왔소? 지난번처럼 끝나진 않길 바라오.', '또 왔냐. 지난번 꼴 기억하지?'], ['한 번 졌으면 됐지, 또 지러 왔소?', '한 번 졌으면 됐지, 또 지러 왔냐?']]), plain);
    return pickV(P, ['또 만났구려.', '또 너냐.'], plain);
  }
  if (kind === 'greet') {
    if ((n.bond || 0) >= 30) return pickV(P, ['오랜만이오. 그간 무탈했소?', '오랜만이다. 살아 있었구나.'], plain);
    if ((n.bond || 0) < 0) return pickV(P, ['당신 얼굴은 다시 보고 싶지 않았소.', '네 얼굴을 다시 볼 줄은 몰랐다.'], plain);
    return pickV(P, ['또 뵙는구려.', '또 보네.'], plain);
  }
  return '';
}
function nameFill(line, nm) {
  const c = nm.charCodeAt(nm.length - 1), bat = c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 > 0;
  return line.replace(/\{n\}이라/g, nm + (bat ? '이라' : '라')).replace(/\{n\}이오/g, nm + (bat ? '이오' : '요')).replace(/\{n\}이야/g, nm + (bat ? '이야' : '야')).replace(/\{n\}이에요/g, nm + (bat ? '이에요' : '예요')).replace(/\{n\}이다/g, nm + (bat ? '이다' : '다')).replace(/\{n\}/g, nm);
}
// kind: 'greet' 처음 마주침, 'spar' 비무, 'foe' 칼을 겨눔. 부를 때마다 그 사람의 기억에 남는다
LIFE.talk = function (P, n, kind = 'greet') {
  if (!n || !n.name) return '';
  const reg = regOf(P, n), m = mem(n);
  const k2 = kind === 'foe' && reg === 'grudge' ? 'grudge' : kind;
  const pool = (kind === 'spar' ? SPAR : kind === 'foe' ? FOE : GREET)[reg] || GREET.peer;
  const plain = PLAIN.has(reg), kidish = /^kid/.test(reg) || reg === 'tokid';
  const parts = [];
  const again = kidish ? '' : againClause(P, n, k2, plain);
  if (again) parts.push(again);
  else { const lead = (TONE_LEAD[kind] || {})[toneOf(n)]; if (lead && !kidish && P.R() < 0.4) parts.push(pickV(P, pk(P, lead), plain)); else if (pool.length) parts.push(nameFill(pk(P, pool), n.name)); }
  if (!kidish && P.R() < 0.75) { const c = modClause(P, n, k2, plain); if (c && !parts.includes(c)) parts.push(c); }
  m.c[k2] = (m.c[k2] || 0) + 1;
  if (!parts.length) return '';
  return `"${parts.join(' ')}"`;
};
// 싸움이 끝난 뒤의 한마디. 이긴 쪽·진 쪽, 성정, 경지 차이, 소속, 회차, 편으로
const AFTER = {
  sparWin: { // 상대가 비무에서 졌다
    warm: [['졌소. 좋은 칼이었소. 술 한잔 하겠소?', '졌다. 좋은 칼이었어. 한잔 하자.'], ['하하, 시원하게 졌구려. 오늘 밥은 내가 사겠소.', '하하, 시원하게 졌다. 밥은 내가 산다.'], ['그 마지막 수, 어디서 배웠소? 나도 좀 가르쳐 주시오.', '그 마지막 수, 어디서 배웠냐? 나도 좀 알려 줘.']],
    cold: [['…졌소.', '…졌다.'], ['…다음엔 지지 않소.', '…다음엔 안 진다.'], ['인정하오.', '인정한다.']],
    proud: [['이번 한 번이오. 운이 좋았던 거요.', '이번 한 번이다. 운이 좋았던 거야.'], ['발이 미끄러졌을 뿐이오.', '발이 미끄러졌을 뿐이다.'], ['…오늘은 몸이 무거웠소. 그것뿐이오.', '…오늘은 몸이 무거웠다. 그뿐이야.']],
    shy: [['고, 고맙소. 많이 배웠소.', '고, 고마워. 많이 배웠어.'], ['역시… 나는 아직 멀었구려.', '역시… 난 아직 멀었구나.']],
    tease: [['어라? 이러면 내가 술을 사야 하잖소.', '어라? 이러면 내가 술 사야 하잖아.'], ['오늘은 봐준 거요. 진짜요.', '오늘은 봐준 거다. 진짜로.']],
    plain: [['졌소. 한 수 배웠소.', '졌다. 한 수 배웠다.'], ['좋은 비무였소.', '좋은 비무였다.']],
  },
  sparLose: { // 상대가 비무에서 이겼다
    warm: [['좋은 승부였소. 다음엔 모르겠구려.', '좋은 승부였다. 다음엔 모르겠는데.'], ['다친 데는 없소? 손목을 좀 봅시다.', '다친 데 없냐? 손목 좀 보자.'], ['반 년만 지나면 내가 질 것 같소.', '반 년만 지나면 내가 지겠다.']],
    cold: [['다시 오시오. 더 다듬어서.', '다시 와라. 더 다듬어서.'], ['허점이 셋이었소. 찾아보시오.', '허점이 셋이었다. 찾아봐라.']],
    proud: [['그 정도로는 내 옷깃도 못 스치오.', '그 정도로는 옷깃도 못 스친다.'], ['십 년은 이르오.', '십 년은 이르다.']],
    shy: [['괘, 괜찮소? 다친 데는 없소?', '괘, 괜찮아? 다친 데 없어?'], ['미, 미안하오. 힘 조절을 못 했소.', '미, 미안해. 힘 조절을 못 했어.']],
    tease: [['술은 그쪽이 사는 거요.', '술은 네가 사는 거다.'], ['표정 보니 밤에 잠은 다 잤구려.', '표정 보니 오늘 밤 잠은 다 잤네.']],
    plain: [['다음에 다시 겨룹시다.', '다음에 다시 하자.'], ['좋은 비무였소.', '좋은 비무였다.']],
  },
  foeWin: { // 상대가 목숨을 건 싸움에서 졌다
    warm: [['내가 졌소. 목숨만은…', '내가 졌다. 목숨만은…'], ['…집에 아이가 있소.', '…집에 애가 있다.'], ['그쪽 칼에 원한은 없소. 시킨 놈이 따로 있소.', '네 칼에 원한은 없다. 시킨 놈이 따로 있어.']],
    cold: [['…베시오.', '…베라.'], ['말은 필요 없소. 끝내시오.', '말은 필요 없다. 끝내라.']],
    proud: [['이, 이럴 리가 없소…', '이, 이럴 리가 없어…'], ['이 굴욕… 반드시 갚겠소.', '이 굴욕… 반드시 갚는다.']],
    shy: [['…살려 주시오.', '…살려 줘.'], ['처, 처음부터 내키지 않았소.', '처, 처음부터 내키지 않았어.']],
    tease: [['하… 오늘은 정말 운이 나빴군.', '하… 오늘은 진짜 운이 나빴네.']],
    plain: [['기억해 두겠소.', '기억해 두마.'], ['…오늘은 물러가겠소.', '…오늘은 물러간다.']],
  },
  foeLose: { // 상대가 목숨을 건 싸움에서 이겼다
    warm: [['살려는 드리겠소. 다시는 이런 데 끼지 마시오.', '살려는 준다. 다시는 끼지 마라.'], ['어쩌다 이런 길로 들어섰소. 아직 늦지 않았소.', '어쩌다 이 길로 들어섰냐. 아직 안 늦었다.'], ['상처나 싸매시오. 피가 많이 나오.', '상처나 싸매라. 피 많이 난다.']],
    cold: [['다음엔 목숨이 없소.', '다음엔 목숨 없다.'], ['꺼지시오.', '꺼져라.']],
    proud: [['분수를 알았으면 됐소.', '분수를 알았으면 됐다.'], ['기어서 돌아가시오.', '기어서 돌아가라.']],
    shy: [['…쫓지는 않겠소.', '…쫓지는 않을게.'], ['이, 이제 그만하시오. 더는 싫소.', '이, 이제 그만해. 더는 싫어.']],
    tease: [['그 꼴로 어딜 가려고.', '그 꼴로 어딜 가려고.'], ['다음엔 좀 더 버텨 보시오. 재미가 없잖소.', '다음엔 좀 더 버텨 봐. 재미없잖아.']],
    plain: [['다시는 내 앞에 서지 마시오.', '다시는 내 앞에 서지 마라.'], ['운이 좋은 줄 아시오.', '운 좋은 줄 알아라.']],
  },
};
function afterCtx(P, n, win, spar, plain) {
  const gap = (n.realm || 0) - P.realm, look = (P.apt && P.apt.풍모) || 50, m = mem(n), [mw, tw] = m.wins, out = [];
  if (spar && win && gap >= 1) out.push(['경지가 높다고 이기는 게 아니군.', '경지로 이기는 게 아니구나.']);
  if (spar && !win && gap >= 2) out.push(['몇 해 뒤에 다시 오시오. 그때는 진짜로 겨뤄 봅시다.', '몇 해 뒤에 다시 와라. 그땐 진짜로 붙자.']);
  if (spar && !win && gap <= -1) out.push(['…경지로는 그쪽이 위인데. 오늘은 내 날이었소.', '…경지는 네가 위인데. 오늘은 내 날이었다.']);
  if (win && mw >= 2 && !tw) out.push(spar ? ['또 졌소. …다음엔 반드시.', '또 졌다. …다음엔 반드시.'] : ['두 번이나… 이게 내 그릇인가.', '두 번이나… 이게 내 그릇이냐.']);
  if (!win && tw >= 2 && !mw) out.push(['아직 멀었소. 지난번에 짚어 준 그 틈, 그대로더군.', '아직 멀었다. 지난번 그 틈, 그대로더라.']);
  if (win && tw >= 1 && mw === 1) out.push(['지난번 빚은 갚은 셈이구려.', '지난번 빚은 갚았구나.']);
  if (P.member && n.fid === P.member.fid && spar) out.push(win ? ['사부님께는 비밀로 해 주시오.', '사부님한텐 말하지 마라.'] : ['같은 문하라고 봐줄 줄 알았소?', '같은 문하라고 봐줄 줄 알았냐?']);
  if (look >= 80 && spar && win) out.push(['얼굴만 보고 얕봤더니.', '얼굴만 보고 얕봤더니.']);
  if (P.flags.gongjeok && !spar && !win && sideN(n) === '정') out.push(['무림맹의 이름으로 다음엔 끝을 보겠소.', '무림맹 이름으로 다음엔 끝을 본다.']);
  return out.length ? pickV(P, pk(P, out), plain) : '';
}
LIFE.talkAfter = function (P, n, win, opts = {}) {
  if (!n || !n.name || n.alive === false) return '';
  const m = mem(n), reg = regOf(P, n), plain = PLAIN.has(reg), tone = toneOf(n), enemy = enemyOf(P, n), spar = !!opts.spar;
  m.last = win ? 'me' : 'them'; m.wins = m.wins || [0, 0]; m.wins[win ? 0 : 1]++;
  if (/^kid/.test(reg) || reg === 'tokid' || reg === 'low') return '';
  let base;
  if (enemy && !spar) base = win ? (sideN(n) === '정' ? ['마도의 칼에… 쓰러지다니… 무림맹이… 너를 잊지 않을 거요.', '마두 놈… 무림맹이… 가만두지 않을 거다.'] : ['정파의 칼이… 이렇게 매울 줄이야.', '정파 놈 칼이… 이렇게 매울 줄이야.'])
    : ['정사는 칼로 가리는 법이오. 오늘은 내 쪽이 옳았던 거요.', '오늘은 내 쪽이 옳았던 거다.'];
  else { const pool = AFTER[(spar ? 'spar' : 'foe') + (win ? 'Win' : 'Lose')]; base = pk(P, pool[tone] || pool.plain); }
  const parts = [pickV(P, base, plain)], c = P.R() < 0.6 ? afterCtx(P, n, win, spar, plain) : '';
  if (c) { if (P.R() < 0.5) parts.unshift(c); else parts.push(c); }
  return `"${parts.join(' ')}"`;
};
// 서술에 대사가 없을 때만 한 줄 덧붙인다
LIFE.talkIfQuiet = function (P, n, body, kind) { if (!n || /"|“/.test(body || '')) return ''; const l = LIFE.talk(P, n, kind); return l ? ' ' + l : ''; };
LIFE.talkReg = regOf;
LIFE.talkEnemy = enemyOf; LIFE.talkSideN = sideN; LIFE.talkTone = t => (t && typeof t === 'object' ? toneOf(t) : TONE(t));

// ---------- 가르침과 지적: 같은 지적을 기억한다 ----------
// 사람마다 마지막으로 짚은 버릇(top)과 그때 내 몸의 값(b)을 남긴다. 다음에 볼 때 그 값이 올랐으면 "됐다, 다음", 그대로면 "또"
const TOPICS = [
  { k: '손목', st: '정교', bad: '손목이 뜬다', fix: '손목이 이제 자리를 잡았구나' },
  { k: '발', st: '순발', bad: '왼발이 반 박자 늦다', fix: '발이 이제 칼을 따라오는구나' },
  { k: '숨', st: '지속', bad: '초식 중간에 숨이 끊긴다', fix: '숨이 이제 끝까지 가는구나' },
  { k: '눈', st: '반응', bad: '눈이 칼끝만 쫓는다. 어깨를 봐라', fix: '눈이 이제 어깨를 보는구나' },
  { k: '허리', st: '근력', bad: '허리가 높다. 힘이 땅에서 올라오지 않는다', fix: '허리가 내려앉았구나' },
  { k: '마음', st: '의지', bad: '마음이 들떠 있다. 칼이 마음보다 먼저 나간다', fix: '칼이 이제 마음보다 늦게 나가는구나' },
  { k: '수', st: '수읽기', bad: '첫 수만 보고 다음 수를 안 본다', fix: '이제 두 수 앞을 보는구나' },
];
const LESSON = {
  first: { warm: ['{bad}. 서두르지 마라. 천천히 다시 해 보자.'], cold: ['{bad}. 다시.'], proud: ['{bad}. 그래서야 어디 가서 내 문하라 하겠느냐.'], shy: ['저… {bad}. 한 번만 다시 해 보거라.'], tease: ['{bad}. 그 칼로는 닭 모가지도 못 따겠다.'], plain: ['{bad}. 다시 해 봐라.'] },
  again: { warm: ['지난번에도 말했지. {bad}. 괜찮다, 몸에 붙는 데는 시간이 걸린다.'], cold: ['또 {bad}.'], proud: ['몇 번을 말해야 알아듣느냐. {bad}.'], shy: ['그… 지난번 그거, {bad}. 아직이구나.'], tease: ['내가 지난번에 뭐라 했더라? 그래, {bad}. 귀는 장식이냐?'], plain: ['지난번에도 말했다. {bad}.'] },
  third: { warm: ['벌써 몇 번째구나. 오늘은 내가 옆에서 같이 보마. {bad}.'], cold: ['몇 번째냐. {bad}. 오늘은 해 질 때까지 그것만 해라.'], proud: ['몇 번째냐. 이번에도 못 고치면 다른 아이를 보겠다. {bad}.'], shy: ['…{bad}. 내가 가르치는 법이 틀렸나 보구나.'], tease: ['이쯤 되면 일부러 그러는 거지? {bad}.'], plain: ['몇 번째냐. {bad}. 오늘은 그것만 해라.'] },
  fixed: { warm: ['{fix}. 잘했다. 그럼 다음은 이거다. {bad}.'], cold: ['{fix}. 됐다. 이제 {bad}.'], proud: ['{fix}. 흠, 이제야. 다음, {bad}.'], shy: ['{fix}. 자, 잘했다. 그, 다음은… {bad}.'], tease: ['{fix}. 웬일이냐. 그럼 이번엔 {bad}.'], plain: ['{fix}. 다음은 {bad}.'] },
  // 제자가 나를 넘어섰을 때: 다정하면 기뻐하고, 도도하면 질투한다
  passed: { warm: ['이제 내가 짚어 줄 데가 별로 없구나. …오래 산 보람이 있다.'], cold: ['…가르칠 것이 없다.'], proud: ['…네 칼이 내 칼을 앞서는구나. 기분이 묘하다. 한동안 찾아오지 마라.'], shy: ['나, 나보다 낫구나. 이제 네가 날 가르쳐야겠다.'], tease: ['이제 내가 너한테 배워야겠다. 수업료는 술로 내마.'], plain: ['이제 내가 짚어 줄 데가 없다.'] },
};
const NARR = ['{who}{이가} 수련을 지켜보다 말했다.', '{who}{이가} 내 칼을 멈춰 세웠다.', '{who}{이가} 팔짱을 낀 채 한참 보더니 입을 열었다.', '{who}{이가} 목검 끝으로 내 팔꿈치를 툭 쳤다.'];
LIFE.lesson = function (P, n) {
  const i = I(); if (!n || !n.name || !P.arts || !P.arts.length) return null;
  const m = mem(n), tone = toneOf(n), J = i.J;
  const narr = pk(P, NARR).replace('{who}{이가}', J(n.name, '이가'));
  const T = k => TOPICS.find(t => t.k === k);
  const weakest = skip => TOPICS.filter(t => t.k !== skip).slice().sort((a, b) => i.baseOf(P, a.st) - i.baseOf(P, b.st))[Math.floor(P.R() * 2)];
  let key, t, line;
  if (P.realm > (n.realm || 0) && (n.realm || 0) > 0) { line = pk(P, LESSON.passed[tone] || LESSON.passed.plain); if (tone === 'proud') n.jealous = P.year; m.c.lesson = (m.c.lesson || 0) + 1; return `${narr} "${line}"`; }
  if (!m.top) { t = weakest(); key = 'first'; m.top = { k: t.k, b: i.baseOf(P, t.st), n: 1 }; }
  else {
    const cur = T(m.top.k), now = i.baseOf(P, cur.st);
    if (now >= m.top.b + 4 || m.top.n >= 4) { const nt = weakest(cur.k); line = pk(P, LESSON.fixed[tone] || LESSON.fixed.plain).replace('{fix}', now >= m.top.b + 4 ? cur.fix : `${J(cur.k, '은는')} 이제 네 몫이다`).replace('{bad}', nt.bad); m.top = { k: nt.k, b: i.baseOf(P, nt.st), n: 1 }; m.fixed = (m.fixed || 0) + 1; m.c.lesson = (m.c.lesson || 0) + 1; return `${narr} "${line}"`; }
    t = cur; m.top.n++; key = m.top.n >= 3 ? 'third' : 'again';
  }
  line = pk(P, LESSON[key][tone] || LESSON[key].plain).replace('{bad}', t.bad);
  m.c.lesson = (m.c.lesson || 0) + 1;
  return `${narr} "${line}"`;
};

// ---------- 벗과의 말: 얼마 만인지, 얼마나 깊은지 ----------
LIFE.friendTalk = function (P, f) {
  if (!f || !f.name) return '';
  const m = mem(f), tone = toneOf(f), gap = m.seenY != null ? P.year - m.seenY : 0, deep = (f.bond || 0) >= 60;
  m.seenY = P.year; m.c.friend = (m.c.friend || 0) + 1;
  const pool = [];
  if (gap >= 3) pool.push(`"${gap}년 만이다. 얼굴이 많이 상했구나."`, `"이게 얼마 만이냐. 연락 한 번 없더니."`);
  if ((P.hurt || 0) >= 1) pool.push(`"또 다쳤냐. 그러다 명대로 못 산다."`);
  if (P.flags.gongjeok) pool.push(`"세상이 너를 뭐라 부르든, 나한테 너는 그냥 너다."`, `"…방에 붙은 네 얼굴, 하나도 안 닮았더라. 그래서 웃었다."`);
  if (P.flags.expelled && !P.member) pool.push(`"사문 일은… 들었다. 술이나 마시자. 말은 안 해도 된다."`);
  if (deep) pool.push(`"너랑 마시는 술이 제일 달다."`, `"죽으면 내가 묻어 주마. 그러니 나보다 먼저 가지 마라."`);
  if (tone === 'tease') pool.push(`"오늘은 네가 사는 거다. 지난번에도 내가 샀거든. …아마도."`);
  if (tone === 'cold') pool.push(`"…왔냐." 그 한마디에 다 들어 있었다.`);
  if (tone === 'warm') pool.push(`"밥은 먹고 다니냐."`);
  if (m.c.friend >= 5) pool.push(`"우리 이렇게 마신 게 몇 번째냐. 손가락으로 못 센다."`);
  return pool.length ? pk(P, pool) : '';
};
})();
