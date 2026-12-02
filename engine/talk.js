// 대사(2026-12-02). 이야기는 서술만으로 흐르지 않는다. 처음 마주친 사람, 칼을 맞댈 사람은 먼저 입을 연다.
// 말씨는 그 사람의 처지와 나와의 사이로 정한다:
//  하오체  강호의 무인끼리, 처음 보는 어른 ("~하오", "~시오")
//  하게체  나이 든 윗사람이 아랫사람에게 ("~하게", "~이네")
//  해라체  윗사람·적이 깔볼 때, 같은 소속의 손윗사람 ("~해라", "~냐")
//  합쇼체  상인·하인·관리·청하는 사람 ("~습니다", "~십시오")
//  반말    아이, 오래된 벗, 같은 또래의 동문
// 서술이 이미 따옴표 대사를 품고 있으면 덧붙이지 않는다(겹치지 않게)
(function () {
const I = () => LIFE._in;
const pk = (P, l) => l[Math.floor(P.R() * l.length)];
const LOW = /상인|행수|장궤|점소이|하인|머슴|종|시비|포졸|아전|관리|서리|중매|객잔 주인|주인장|뱃사공|농부|약방|의원|대행수|선단 주인|염상|광산주|과부|어멈|사환/;
const KID = /아이|소년|소녀|꼬마|동자/;
const BAD = /빚쟁이|고리대|사채|산적|도적|두목|채주|졸개|왈패|마두|살수|자객|흉적|마교|혈교|복면|습격|패거리|무뢰배|낭인 무리/;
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
const GREET = {
  peer: ['"{n}이라 하오."', '"{n}이오."', '"{n}이라 하오. 잘 부탁하오."'],
  elder: ['"나는 {n}이라 하네."', '"허허, 눈빛이 맑구먼. 나는 {n}이라 하네."'],
  senior: ['"왔냐. 늦었다."', '"너도 들었지? 앉아 봐라."', '"얼굴이 왜 그 모양이냐. 또 밤새 칼 잡았지?"'],
  close: ['"어이, 여기다!"', '"오랜만이다. 살아 있었구나."', '"마침 잘 왔다. 너한테 할 말이 있었어."'],
  low: ['"{n}이라고 합니다."', '"{n}이라고 합니다. 잘 부탁드립니다."'],
  kid: ['"…{n}이에요."', '"저 {n}이에요."'],
  kidpal: ['"나 {n}이야. 너는?"', '"{n}이라고 해. 우리 동네 처음 보지?"'],
  tokid: ['"꼬마야, 이름이 뭐냐? 나는 {n}이다."', '"{n}이라고 한다. 너는 어느 집 아이냐?"'],
  bad: [],
};
const SPAR = {
  peer: ['"한 수 가르침을 청하오."', '"서로 다치지 않게 삼 할만 쓰겠소. 괜찮겠소?"', '"말로는 모르겠소. 칼로 이야기합시다."'],
  elder: ['"어디 얼마나 배웠는지 보세."', '"먼저 오게. 늙은이 손이 굳기 전에."'],
  senior: ['"봐주지 않는다. 덤벼라."', '"오늘은 제대로 해 보자."'],
  close: ['"지는 사람이 술 사는 거다."', '"오늘은 안 봐준다."'],
  low: ['"한 수 배우겠습니다."'], kid: ['"진짜로 해 봐요!"'], kidpal: ['"진짜로 한다!"'], tokid: ['"어디 한번 해 봐라."'],
  bad: ['"비무? 웃기는군. 죽고 싶으면 덤벼라."'],
};
const FOE = {
  peer: ['"칼을 뽑았으니 물러설 수는 없겠지."', '"덤비시오."', '"각오하시오."'],
  grudge: ['"오늘 끝을 보자."', '"그날 일, 잊지 않았다."'],
  elder: ['"젊은 놈이 겁이 없구나."', '"늙은이라고 얕보면 후회할 게다."'],
  senior: ['"사문의 얼굴에 먹칠한 놈을 그냥 둘 수는 없다."'], close: ['"미안하다. 나도 어쩔 수가 없다."'],
  low: ['"죄, 죄송합니다. 시키는 대로 할 뿐입니다!"'], kid: ['"오지 마!"'], kidpal: ['"덤벼!"'], tokid: ['"꼬마가 겁도 없구나."'],
  bad: ['"쳐라!"', '"오늘 네 제삿날이다."', '"하나도 놓치지 마라!"', '"순순히 내놓으면 목숨은 붙여 주마."'],
};
// kind: 'greet' 처음 마주침, 'spar' 비무, 'foe' 칼을 겨눔
LIFE.talk = function (P, n, kind = 'greet') {
  if (!n || !n.name) return '';
  const reg = regOf(P, n), pool = (kind === 'spar' ? SPAR : kind === 'foe' ? FOE : GREET)[reg] || GREET.peer;
  if (!pool.length) return '';
  const nm = n.name, c = nm.charCodeAt(nm.length - 1), bat = c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 > 0;
  const line = pk(P, pool).replace(/\{n\}이라/g, nm + (bat ? '이라' : '라')).replace(/\{n\}이오/g, nm + (bat ? '이오' : '요')).replace(/\{n\}이야/g, nm + (bat ? '이야' : '야')).replace(/\{n\}이에요/g, nm + (bat ? '이에요' : '예요')).replace(/\{n\}이다/g, nm + (bat ? '이다' : '다')).replace(/\{n\}/g, nm);
  return line;
};
// 서술에 대사가 없을 때만 한 줄 덧붙인다
LIFE.talkIfQuiet = function (P, n, body, kind) { if (!n || /"|“/.test(body || '')) return ''; const l = LIFE.talk(P, n, kind); return l ? ' ' + l : ''; };
LIFE.talkReg = regOf;
})();
