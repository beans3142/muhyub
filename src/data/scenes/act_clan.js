// 명절 잔치(src/engine/events/act.js 형식의 첫 사건, 2026-12-14).
// 사용자: 방계와 직계가 늘 다툴 필요는 없다(가문마다 다르다). 뼈다귀 말고도 다른 일이 있어야 한다.
// 대사는 처음부터 그 사람의 말씨로 쓴다: 같은 항렬 사촌끼리는 반말, 어른은 아이에게 해라·어른에게 하게,
// 나는 어른에게 합쇼, 어머니에게 해요. 결과는 시작에 나온 사람과 사실만 쓴다.
(function (G) {
'use strict';
const I = () => G.LIFE._in;

// 가문 기질. rank: 직계·방계 서열이 얼마나 센가(1 느슨 · 2 보통 · 3 셈)
const HOUSE = {
  tang:    { rank: 2, dish: '산초기름에 졸인 돼지고기', show: 'needle', vault: '약재 창고', toast: '독에 쓰러진 식구 하나 없이 한 해를 넘겼다' },
  namgung: { rank: 3, dish: '통째로 구운 오리', show: 'sword', vault: '검각 수장고', toast: '검을 놓은 식구 하나 없이 한 해를 넘겼다' },
  peng:    { rank: 1, dish: '큼직하게 썬 수육', show: 'blade', vault: '무기고', toast: '잔은 비우라고 있는 거다', drink: true },
  zhuge:   { rank: 1, dish: '정갈한 소채와 생선찜', show: 'rods', vault: '서고', toast: '올해도 서고에 불 한 번 안 났다' },
  murong:  { rank: 2, dish: '양고기 구이', show: 'sword', vault: '마구간 장부', toast: '말 한 필 잃지 않고 한 해를 넘겼다' },
  _:       { rank: 2, dish: '고기 산적', show: 'sword', vault: '창고', toast: '올해도 다들 무탈했다' },
};
const SHOW = {
  needle: { set: '대청 앞에 볏짚 표적이 섰다. 아이들 손에 끝이 무딘 연습침이 하나씩 쥐어졌다.', ok: '침 세 개가 표적 테두리 안에 모였다.', bad: '셋째 침이 표적을 비껴 기둥에 맞고 튀었다.', slip: '이어 던지다 손목이 꺾였다. 침이 엉뚱하게 날아 대청 문살에 박혔다.' },
  sword:  { set: '아이들 손에 목검이 한 자루씩 돌았다.', ok: '첫 초식부터 끝 초식까지 한 번도 멈추지 않았다.', bad: '셋째 동작에서 발이 꼬였다.', slip: '다음 초식을 이어 붙이다 손목이 꺾였다. 목검이 손에서 빠져 마당을 굴렀다.' },
  blade:  { set: '마당 한가운데 아이 키만 한 목도가 꽂혔다. 들어 올리는 것부터가 시험이다.', ok: '목도를 들어 세 번 내리치고 제자리에 꽂았다. 숨이 차도 칼끝은 흔들리지 않았다.', bad: '두 번째 내리칠 때 허리가 먼저 꺾였다.', slip: '네 번째를 욕심내다 목도에 몸이 끌려가 엉덩방아를 찧었다.' },
  rods:   { set: '아이들 앞에 산가지 통과 바둑판이 놓였다. 어른이 진 하나를 불러 주면 산가지로 그 수를 놓는다.', ok: '불러 준 진의 빈자리를 산가지 세 개로 메웠다.', bad: '산가지를 놓다 말고 손이 멈췄다. 어디가 빈자리인지 보이지 않았다.', slip: '아직 안 배운 변진까지 놓아 보다 판이 엉켰다.' },
};
const isKin = b => b && b.alive !== false && !b.captive && !b.missing;
const near = b => isKin(b) && !b.apart && !b.far;
const KN = n => { const T = ['', '열', '스물', '서른', '마흔', '쉰', '예순', '일흔'], O = ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉']; return n > 0 && n < 80 ? (T[Math.floor(n / 10)] + O[n % 10]) || '' : String(n); }; // 대사 속 나이는 우리말로
const E = (c, kid, grown) => (c.age >= 20 ? grown : kid); // 어른이 나를 부르는 말씨: 아이에겐 해라, 어른에겐 하게

function cousinOf(P, kind) {
  const i = I(), fid = P.member.fid;
  const fit = b => isKin(b) && b.fid === fid && Math.abs((b.age || 0) - P.age) <= 4 && (b.rels || []).every(r => !['아버지', '어머니', '형제자매', '배우자', '자식'].includes(r));
  let c = P.bonds.find(b => fit(b) && (kind === '방계' ? /직계/.test(b.role || '') : /사촌/.test(b.role || '') || (b.rels || []).includes('사촌')));
  if (c) return c;
  c = i.makeNpc(P, kind === '방계' ? '직계 사촌' : '사촌', [0, 0], { surname: P.surname });
  c.age = Math.max(6, P.age + 1 + Math.floor(P.R() * 3) - 1); c.born = P.year - c.age; c.fid = fid; c.org = (i.facDef(fid) || {}).n; c.home = P.home; c.t = '정';
  i.meet(P, c, '아는 사람');
  return c;
}
function headOf(P) {
  const b = P.bonds.find(x => isKin(x) && x.fid === P.member.fid && /가주/.test(x.role || ''));
  return b ? `가주 ${b.name}` : '가주';
}

// 명절 잔치 「차별 상」의 이어지는 대목. 앞 대목의 결과가 next로 부른다(src/engine/events/act.js stage)
// c.picks: 지금까지 고른 것, c.ok: 바로 앞 판정, c.iv: 끼어드는 어른(prep에서 정함)
const S2 = {};
const fought = c => c.picks.includes('brawl') || c.picks.includes('slip') || c.picks.includes('grab');
S2.fight = c => ({ title: '명절 잔치 · 멱살', main: 'cousin',
  open: [c.picks.includes('grab') ? ['cousin', '{cousin|이가} 내 손을 뿌리치려다 저도 내 멱살을 마주 잡았다.', '놔! 방계 주제에!'] : c.picks.includes('face') ? ['cousin', '밀려난 나를 {cousin|이가} 쫓아와 멱살을 잡았다.', '방계 주제에 어디다 대고!'] : ['cousin', '{cousin|이가} 상을 짚고 넘어와 내 멱살을 잡았다.', '방계 주제에 어디다 대고!'], ['nar', c.cast.mom ? '직계 아이들이 우르르 일어났다. {mom|이가} 일어서려다 방계 어른 손에 붙들려 도로 앉았다.' : '직계 아이들이 우르르 일어났다. 방계 상 쪽은 아무도 움직이지 못했다.']],
  opts: c => [
    { id: 'brawl', t: '마주 잡고 넘어뜨린다', c: '근력', dc: 50, mod: c => (c.me.big ? 15 : 0) - (c.me.small ? 10 : 0) + (c.me.strong ? 5 : 0) + 10 * ((c.me.realm || 0) - (c.cast.cousin.realm || 0)), res: (c, ok) => ok
      ? { beats: [['nar', '멱살 잡은 팔을 끌어당기며 다리를 걸었다. {cousin|이가} 대청 바닥에 등부터 떨어졌다. 상이 엎어지고 그릇이 깨졌다.']], next: S2.iv }
      : { beats: [['nar', '힘에서 밀렸다. 마당까지 끌려 나가 한참을 뒹굴었다. 입술이 터졌다.']], fx: ['hurt:경상'], next: S2.iv } },
    (c.me.quick || c.me.realm >= 1) && { id: 'slip', t: '잡힌 손목을 비틀어 빠져나온다', c: '순발', dc: 50, mod: c => (c.me.quick ? 10 : 0), res: (c, ok) => ok
      ? { beats: [['nar', '손목을 비틀자 {cousin}의 손이 풀렸다. 헛손질한 {cousin|이가} 제풀에 상 위로 고꾸라졌다. 직계 상에서 누가 웃음을 참다 기침을 했다.']], next: S2.iv }
      : { beats: [['nar', '빠져나오려다 옷깃이 쭉 찢어졌다. 명절이라 처음 꺼내 입은 옷이었다.']], next: S2.iv } },
    { id: 'still', t: c.picks.includes('grab') ? '멱살을 놓고 맞아 준다' : '손을 내리고 맞는다', res: c => ({ beats: [['nar', '손을 내렸다. 뺨이 한 번 돌아갔다.'], ['cousin', '{cousin|이가} 주먹을 든 채 멈췄다.', '…뭐야. 왜 안 쳐?']], next: S2.iv }) },
  ].filter(Boolean) });
S2.provoke = c => ({ title: '명절 잔치 · 엎어진 밥', main: 'cousin',
  open: [['nar', '{cousin|이가} 내 상 앞까지 걸어와 밥그릇을 발로 밀었다. 밥이 바닥에 쏟아졌다.'], ['cousin', '', '주워 먹어. 명절 음식이니까.']],
  opts: c => [
    { id: 'endure', t: '쏟아진 밥을 주워 담는다', c: '의지', dc: 50, mod: c => (c.me.cold ? 10 : 0) - (c.me.hot || c.me.proud ? 10 : 0), res: (c, ok) => ok
      ? { beats: [['nar', '말없이 밥알을 주워 그릇에 담았다. {cousin|이가} 머쓱하게 서 있다 제자리로 돌아갔다.'], ['uncle', '그날 밤 대문을 나서는데 방계 어른 한 분이 내 어깨를 두드렸다.', '잘 참았다. 참는 것도 칼만큼 어렵다.']], fx: ['grow:의지'] }
      : { beats: [['nar', '밥알을 줍다가 눈앞이 흐려졌다. 바닥에 물방울이 떨어졌다.'], ['nar', '직계 상의 웃음소리가 한참 갔다.']], fx: ['grow:의지', 'bond-3'] } },
    { id: 'grab', t: '일어나 멱살을 잡는다', res: c => ({ beats: [['nar', '일어나 {cousin}의 멱살을 잡았다.']], next: S2.fight }) },
    { id: 'walk', t: '빈 그릇을 그 아이 앞에 내려놓고 대청을 나간다', res: c => ({ beats: [['me', '빈 그릇을 {cousin} 앞에 내려놓았다.', '네가 쏟았으니 네가 치워.'], ['nar', '대청을 나왔다. 등 뒤에서 아무도 웃지 않았다.'], c.cast.mom ? ['nar', '부엌 뒤 장독대에 앉아 있으니 {mom|이가} 주먹밥 두 개를 들고 나왔다.'] : null, c.cast.mom ? ['mom', '', '잘했다. 그래도 다음엔 참아라.'] : null].filter(Boolean), fx: ['grow:의지'], mark: { faced: true } }) },
  ] });
S2.teaseHit = c => ({ title: '명절 잔치 · 살 붙은 뼈', main: 'cousin',
  open: [['nar', '{cousin|이가} 이마를 문지르며 고개를 돌렸다. 상 위에는 살이 두툼하게 붙은 뼈가 놓여 있었다.']],
  opts: c => [
    { id: 'sorry', t: '미안하다고 한다', res: c => ({ beats: [['me', '', '미안. 놀리는 줄 알았어.'], ['cousin', '{cousin|이가} 고개를 돌린 채 말했다.', '…됐어. 먹기나 해.']], fx: ['bond+4'], mark: { soft: true } }) },
    { id: 'fair', t: '그래도 먼저 던진 건 너라고 한다', res: c => ({ beats: [['me', '', '그래도 먼저 던진 건 너잖아.'], ['cousin', '', '던진 게 아니라 준 거야!'], ['nar', '이번에는 직계 아이들이 {cousin|을를} 보고 웃었다. {cousin|이가} 씩씩거리다 저도 웃음이 터졌다.']], fx: ['bond+2', 'grow:의지'] }) },
    { id: 'later', t: '잔치가 끝나고 내 몫의 떡을 들고 찾아간다', res: c => ({ beats: [['nar', '잔치가 파한 밤, 떡 두 개를 들고 직계 처소 담 밑으로 갔다. {cousin|이가} 이마에 젖은 수건을 대고 앉아 있었다.'], ['cousin', '', '…아직 아파.'], ['me', '', '떡 줄게. 하나는 이마에 대.'], ['nar', '{cousin|이가} 피식 웃었다. 그날 밤 담 밑에서 떡을 나눠 먹었다.']], fx: ['bond+6'], mark: { soft: true } }) },
  ] });
// 내 뼈다귀가 어른 상을 엎었다. 이번엔 내 잘못이다
S2.blame = c => ({ title: '명절 잔치 · 엎어진 국', main: 'cousin',
  open: [c.iv === 'favor' || c.iv === 'father' ? ['cfa', '{cousin}의 아비인 직계 숙부가 소매를 털며 일어섰다.', '방계 것이 어디서 배운 버릇이냐!'] : ['elder', '{elder|이가} 젖은 소매를 내려다보았다.', '누구냐.']],
  opts: c => [
    { id: 'beg', t: '엎드려 잘못을 빈다', res: c => ({ beats: [['me', '바닥에 엎드렸다.', '제가 던졌습니다. 잘못했습니다.'], c.iv === 'favor' || c.iv === 'father' ? ['cfa', '', '근본은 못 속인다더니.'] : ['elder', '', '던진 것은 너 하나가 아니다. 둘 다 사당 앞에 가서 꿇어라.'], ['nar', c.iv === 'favor' || c.iv === 'father' ? '그날 밤 사당 앞에 홀로 꿇어앉았다.' : '그날 밤 {cousin|과와} 나란히 사당 앞에 꿇어앉았다. {cousin|은는} 밤새 한마디도 하지 않았다.']], fx: ['merit-3', 'grow:의지'] }) },
    { id: 'first', t: '먼저 던진 건 저쪽이라고 말한다', c: c.me.tongue ? '지략' : '성품', dc: 55, res: (c, ok) => ok
      ? { beats: [['me', '', '먼저 던진 것은 {cousin}입니다. 저는 돌려주려다 빗나갔습니다.'], ['elder', '{elder|이가} {cousin|을를} 보았다. {cousin|이가} 고개를 숙였다.', '…그래. 국은 내가 다시 받으면 그만이다. 둘 다 앉아라.']], fx: ['merit-1'], mark: { elderSaw: true } }
      : { beats: [['me', '', '먼저 던진 것은 {cousin}입니다.'], ['cfa', '직계 숙부가 코웃음을 쳤다.', '어른 상을 엎어 놓고 남 탓이냐.'], ['nar', '아무도 내 편을 들지 않았다. 그날 밤 사당 앞에 홀로 꿇어앉았다.']], fx: ['merit-4'] } },
    c.cast.mom && { id: 'mom', t: '어머니를 돌아본다', res: c => ({ beats: [['nar', '나도 모르게 어머니를 돌아보았다. {mom|이가} 일어나 어른 상 앞에 무릎을 꿇었다.'], ['mom', '', '아이를 잘못 가르친 제 탓입니다. 소매는 제가 빨아 올리겠습니다.'], ['nar', '어른들이 고개를 돌렸다. 집에 오는 내내 {mom|은는} 아무 말이 없었다. 대문 앞에서 내 손을 한 번 꽉 쥐었을 뿐이다.']], on: 'mom', fx: ['merit-2'] }) },
  ].filter(Boolean) });
// 등 떠민 아비: 맞은 아이가 제 아비 소매를 잡는다
S2.father = c => ({ title: '명절 잔치 · 숙부', main: 'cousin',
  open: [['cfa', '{cousin}의 아비인 직계 숙부가 상을 밀치고 일어섰다.', '이놈이 감히!'], ['cousin', '{cousin|이가} 제 아비 소매를 붙잡았다.', '아버지, 제가 먼저 던졌어요. 아버지가 던지라고 해서요.'], ['nar', '대청이 조용해졌다. 직계 숙부의 얼굴이 붉어졌다.']],
  opts: c => [
    { id: 'quiet', t: '아무 말 없이 기다린다', res: c => ({ beats: [['elder', '{elder|이가} 잔을 내려놓았다.', '아이 입에서 나온 말이 맞느냐. 앉아라. 명절이다.'], ['nar', '직계 숙부가 말없이 앉았다. 잔치가 끝날 때까지 {cousin|은는} 고개를 들지 못했다.'], ['nar', '대문을 나서는데 {cousin|이가} 뒤따라 나와 내 소매를 잡았다. 아무 말도 하지 않았다.']], fx: ['bond+5', 'merit+1'], mark: { soft: true, elderSaw: true } }) },
    { id: 'cover', t: '{cousin|을를} 감싸 장난이었다고 한다', c: '풍모', dc: 45, res: (c, ok) => ({ beats: [['me', '', '장난이었습니다. 저도 같이 던졌으니 같이 혼나겠습니다.'], ok ? ['elder', '{elder|이가} 나를 한참 보았다.', '…방계에 저런 아이가 있었구나. 됐다. 다들 앉아라.'] : ['cfa', '직계 숙부가 혀를 찼다.', '방계 것이 어른 일에 끼어들긴.'], ['nar', '그날 이후 {cousin|은는} 명절마다 내 옆자리 가까이에 앉았다.']], fx: ok ? ['bond+8', 'merit+3'] : ['bond+8'], mark: { soft: true, elderSaw: ok } }) },
  ] });
// 싸움 뒤 끼어드는 어른: 가주의 성정과 집안 서열이 정한다
S2.iv = c => {
  const took = c.picks.includes('still'), won = c.ok && fought(c), lost = !c.ok && c.picks.includes('brawl');
  if (c.iv === 'favor') return { title: '명절 잔치 · 숙부', main: 'cousin',
    open: [['cfa', '{cousin}의 아비인 직계 숙부가 달려와 나를 떼어 냈다.', took ? '방계 것이 감히 직계 아이와 엉겨 붙어?' : '방계 것이 감히 직계 아이에게 손을 대?'], ['nar', '숙부의 손바닥이 내 뺨에 떨어졌다. 귀가 멍했다.']],
    opts: c => [
      { id: 'bow', t: '고개를 숙이고 잘못을 빈다', res: c => ({ beats: [['me', '', '…잘못했습니다.'], ['cfa', '', '근본은 못 속인다더니.'], ['nar', '그날 밤 이불 속에서 뺨이 오래 화끈거렸다.']], fx: ['grow:의지', 'merit-1'] }) },
      { id: 'say', t: '먼저 던진 건 저쪽이라고 똑바로 말한다', c: c.me.tongue ? '지략' : '성품', dc: 55, res: (c, ok) => ok
        ? { beats: [['me', '', '먼저 던진 것은 {cousin}입니다. 저는 받은 것을 돌려주었을 뿐입니다.'], ['elder', '{elder|이가} 처음으로 입을 열었다.', '그건 나도 보았다. 아이들 일에 어른이 손찌검이냐. 앉아라.'], ['nar', '직계 숙부가 얼굴을 붉히며 물러났다.']], fx: ['merit+3', 'grow:의지'], mark: { elderSaw: true, faced: true } }
        : { beats: [['me', '', '먼저 던진 것은 {cousin}입니다.'], ['cfa', '', '어디서 말대꾸냐!'], ['nar', '뺨이 한 번 더 돌아갔다. {elder|은는} 끝까지 잔만 기울였다.']], fx: ['merit-3', 'hurt:경상'] } },
      c.cast.mom && { id: 'mom', t: '어머니 쪽을 본다', on: 'mom', res: c => ({ beats: [['nar', '{mom|이가} 어느새 내 앞을 막아섰다.'], ['mom', '', '아이들 일입니다. 제가 잘 가르치겠습니다. 손은 거두어 주십시오.'], ['cfa', '', '방계 아낙이 어디서.'], ['nar', '{mom|은는} 허리를 깊이 숙인 채 비키지 않았다. 숙부가 혀를 차고 돌아섰다.'], ['nar', '그날 밤 {mom|이가} 내 터진 입술에 약을 발라 주었다.'], ['mom', '', '잘했다. 그래도 다음엔 참아라. 그래야 내가 안 나선다.']], fx: ['bond+6'] }) },
    ].filter(Boolean) };
  if (c.iv === 'spirit') return { open: [
    ['elder', '{elder|이가} 크게 웃었다. 대청이 조용해졌다.', took ? '맞고도 손을 안 드는 아이라. 그것도 배짱이다.' : won ? '하하, 방계 아이 손이 맵구나. 이름이 뭐냐?' : '지고도 눈은 안 내리깔았구나. 이름이 뭐냐?'],
    ['me', '', '방계 {me}입니다.'],
    ['elder', '', '기억해 두마. {cousin}, 너는 네가 던진 뼈다귀부터 주워라.'],
    ['nar', took ? '{cousin|이가} 뼈다귀를 주우러 가며 나를 흘끔 보았다. 화가 난 얼굴이 아니었다.' : '{cousin|이가} 이를 갈며 뼈다귀를 주웠다. 그날부터 우리는 마당에서 마주칠 때마다 어깨를 부딪쳤다.'],
  ], fx: took ? ['merit+3', 'bond+4'] : ['merit+3', 'rel:맞수'], mark: { elderSaw: true, noticed: 'brawl' } };
  return { bad: true, open: [
    ['elder', '{elder|이가} 잔을 내려놓았다. 대청이 얼어붙었다.', took ? '명절 상에서 손찌검이냐. 뼈다귀를 먼저 던진 놈도, 되던진 놈도 사당 앞에 가서 꿇어라.' : '명절 상에서 주먹질이냐. 둘 다 사당 앞에 가서 꿇어라.'],
    ['nar', '그날 밤 {cousin|과와} 나란히 사당 앞에 꿇어앉았다. 한참 만에 {cousin|이가} 입을 열었다.'],
    took ? ['cousin', '', '…왜 안 쳤어.'] : lost ? ['cousin', '', '…너 다음엔 이길 것 같냐?'] : ['cousin', '', '…너 힘 세더라.'],
    took ? ['me', '', '명절이잖아.'] : ['me', '', '다음엔 네가 먼저 던지지 마.'],
  ], fx: took ? ['merit-1', 'bond+5'] : ['merit-2', 'rel:맞수'], mark: { elderSaw: true } };
};

G.ACTS = G.ACTS || {};
G.ACTS.st_clan_feast = {
  gap: 4, max: 6, // 2026-12-15 감사: 한 생에 아홉 번까지 떴다. 명절은 한 번씩 건너뛰어도 집안 이야기가 이어진다
  ctx(P) {
    if (!P.member || !['직계', '방계'].includes(P.member.kind) || !(G.LIFE.clanHome && G.LIFE.clanHome(P))) return null;
    const f = I().facDef(P.member.fid) || {}, H = HOUSE[f.id] || HOUSE._;
    const mom = P.bonds.find(b => near(b) && (b.rels || []).includes('어머니')), dad = P.bonds.find(b => near(b) && (b.rels || []).includes('아버지'));
    const lostB = P.bonds.find(b => b.alive === false && (b.rels || []).some(r => r === '아버지' || r === '어머니'));
    const cousin = cousinOf(P, P.member.kind);
    const mem = (P.actMem || {}).st_clan_feast || [];
    const soft = mem.some(m => m.soft);
    const c = { age: P.age, kind: P.member.kind, H, show: SHOW[H.show], realm: P.realm || 0, looks: (P.apt && P.apt.풍모) || 50,
      sharp: G.LIFE.ACT.top(P, '수읽기') ? 60 : ((P.st && P.st.수읽기) || 0), married: !!P.spouse, sex: P.sex, merit: P.merit || 0, soft,
      noticed: (mem.filter(m => m.noticed).pop() || {}).noticed || null, lost: lostB ? ((lostB.rels || []).includes('아버지') ? '아버지' : '어머니') : null,
      cast: { cousin, mom: mom || null, dad: dad || null }, label: {} };
    c.headB = P.bonds.find(x => isKin(x) && x.fid === P.member.fid && /가주/.test(x.role || '')) || null; c.H = Object.assign({ id: f.id }, H);
    c.label = { cfa: '직계 숙부', cousin: cousin.name, elder: headOf(P), mom: '어머니', dad: '아버지', uncle: '방계 어른 한 분', aunt: '숙모', aunt2: '작은숙모', dish: H.dish, vault: H.vault, toast: H.toast, lost: c.lost, house: f.n };
    return c;
  },
  happen: [
    // ── 1. 차별 상: 서열이 센 집안의 방계 아이에게만(2026-12-20 다시 씀).
    // 사용자: 뼈다귀를 던지는 것도 싫어서 괴롭히는 것일 수도, 호감의 표현일 수도 있다. 머리로 되던지거나 무시하고, 싸움이 나면 어른이 끼어든다.
    // 그래서 던지는 아이의 속내(c.mo)를 먼저 정한다. 깔봄·짓궂은 관심·제 아비에게 등 떠밀림·지난번 앙갚음.
    // 속내는 글로 밝히지 않는다. 뼈에 살이 붙었는지, 던지기 전에 누구를 돌아봤는지 같은 것만 보이고, 눈 밝은 사람(me.sharp)에게만 뜻이 읽힌다.
    // 선택지는 내 몸·성정에서 나오고(큰 몸은 상 앞으로 가고, 냉정한 아이는 쳐다보고, 꾀 많은 아이는 신발에 넣는다), 결과는 속내에 따라 갈려 다음 대목으로 이어진다.
    { id: 'split', again: true, title: '명절 잔치', main: 'cousin', gist: '직계 상에만 고기가 올랐다. {cousin|이가} 내 상으로 뼈다귀를 던졌다.',
      w: c => {
        if (c.kind !== '방계' || c.age < 8 || c.age > 18 || c.H.rank < 2 || c.soft) return 0;
        const n = c.mem.filter(m => m.h === 'split').length, p = c.prev;
        if (n >= 2) return 0;
        if (p && (p.faced || p.mo === 'tease' && p.soft)) return 0; // 맞서 본 아이, 속을 안 아이에게는 다시 던지지 않는다
        return c.H.rank >= 3 ? 2.5 : 1.2;
      },
      mo: {
        scorn: c => (c.H.rank >= 3 ? 1.8 : 1.1) * (/차갑|허영|욕심|고집|무뚝뚝/.test(c.cast.cousin.temper || '') ? 2 : 1) * ((c.cast.cousin.bond || 0) >= 20 ? 0.3 : 1),
        tease: c => (/짓궂|쾌활|다정|수줍|당차/.test(c.cast.cousin.temper || '') ? 1.5 : 0.4) + ((c.cast.cousin.bond || 0) >= 15 ? 1.5 : 0),
        pushed: c => (/수줍|속이 깊|의리|다정/.test(c.cast.cousin.temper || '') ? 1.4 : 0.5),
        grudge: c => (c.prev && c.prev.hit ? 4 : 0),
      },
      prep: c => {
        // 싸움이 나면 누가 끼어드나: 등 떠민 아비, 직계 편을 드는 숙부, 아니면 가주가 제 성정대로
        const hd = c.headB, tp = (hd && hd.temper) || '';
        c.iv = c.mo === 'pushed' ? 'father'
          : c.H.rank >= 3 && c.P.R() < 0.35 ? 'favor'
          : /차갑|무뚝뚝|고집|속이 깊/.test(tp) ? 'strict' : /당차|쾌활|짓궂|의리/.test(tp) ? 'spirit'
          : c.H.id === 'peng' ? 'spirit' : c.P.R() < 0.5 ? 'strict' : 'spirit';
      },
      open: c => {
        const me = c.me, mo = c.mo, again = !!c.prev;
        const b = [['nar', again ? '올해도 명절 상은 둘이었다. 직계 상에는 {dish|이가}, 방계 상에는 나물과 두부가 놓였다.' : '명절이라 온 집안이 장원 대청에 모였다. 직계 상에는 {dish|이가}, 방계 상에는 나물과 두부가 놓였다.']];
        if (mo === 'tease') b.push(['cousin', '{cousin|이가} 제 상에서 살이 제일 많이 붙은 뼈를 골라 내 상으로 던졌다.', '받아라, 방계. 너희 상엔 이런 거 없잖아.'], ['nar', me.sharp ? '던지고 나서 {cousin|이가} 내 쪽을 힐끔거렸다. 놀리는 얼굴이 아니었다. 받았는지 보는 얼굴이었다.' : '직계 아이들이 킥킥거렸다.']);
        else if (mo === 'pushed') b.push(['nar', '직계 숙부 하나가 {cousin}에게 뭐라고 귓속말을 했다. {cousin|이가} 머뭇거리다 뼈다귀를 집어 던졌다. 힘이 없어 내 상 앞에 툭 떨어졌다.'], ['cousin', '', '…주워 먹든가.'], ['nar', me.sharp ? '던지기 전에 {cousin|이가} 제 아비 쪽을 한 번 돌아보았다. 말끝이 떨렸다.' : '직계 숙부가 크게 웃었다.']);
        else if (mo === 'grudge') b.push(['cousin', '{cousin|이가} 이마를 문지르는 시늉을 하며 뼈다귀를 쥐었다.', '지난번 거 갚아야지.'], ['nar', '뼈다귀가 내 밥그릇을 때렸다. 밥알이 상 위로 튀었다. 직계 아이들이 손뼉을 쳤다.']);
        else b.push(['cousin', '{cousin|이가} 살을 다 발라 먹은 뼈다귀 하나를 내 상으로 던졌다.', '너희 상에도 고기 냄새는 나야지. 명절인데.'], ['nar', me.sharp ? '직계 상에서 웃음이 터졌다. {elder|은는} 잔을 든 채 웃지 않았다. 누가 참고 누가 받아치는지 보는 눈이었다.' : '직계 상에서 웃음이 터졌다.']);
        // 내 성정이 먼저 몸에 온다
        b.push(['nar', me.hot ? '목덜미가 확 뜨거워졌다. 젓가락을 쥔 손에 힘이 들어갔다.' : me.timid ? '숟가락을 쥔 손이 굳었다. 얼굴이 먼저 빨개졌다.' : me.cold ? '이상하게 화가 나지 않았다. {cousin}의 얼굴이 또렷하게 보였다.' : me.proud ? '방계 아이들이 나를 보았다. 다들 내가 어떻게 하나 보고 있었다.' : c.cast.mom ? '{mom|이가} 상 밑으로 내 무릎을 지그시 눌렀다.' : '방계 아이들이 일제히 상만 내려다보았다.']);
        return b;
      },
      opts: c => {
        const me = c.me, mo = c.mo, out = [];
        out.push({ id: 'head', t: '머리를 노려 되던진다', c: '순발', dc: 50, mod: c => (c.me.quick ? 10 : 0) + (c.me.hot ? 5 : 0) - (c.me.onearm ? 10 : 0), res: (c, ok) => !ok
          ? { beats: [['nar', '던진 뼈다귀가 빗나가 직계 어른 상의 국그릇을 엎었다. 국물이 어른 소매로 번졌다.'], ['nar', '대청이 조용해졌다. 모두의 눈이 나에게 왔다.']], next: S2.blame }
          : mo === 'tease' ? { beats: [['nar', '뼈다귀가 {cousin}의 이마에 맞고 상 위로 떨어졌다.'], ['cousin', '{cousin|이가} 이마를 감싸 쥐고 떨어진 뼈를 내려다보았다.', '…살 붙은 거 골라 준 건데.'], ['nar', '직계 아이들 웃음이 멎었다. {cousin}의 귀가 빨개졌다.']], mark: { hit: true }, next: S2.teaseHit }
          : mo === 'pushed' ? { beats: [['nar', '뼈다귀가 {cousin}의 이마에 맞았다. {cousin|은는} 화를 내지 않았다. 제 아비 쪽부터 보았다.']], mark: { hit: true }, next: S2.father }
          : { beats: [['nar', '뼈다귀가 {cousin}의 이마에 정통으로 맞았다. 대청이 한순간 조용해졌다.'], ['cousin', '', '너… 너 지금 나한테 던졌어?']], mark: { hit: true }, next: S2.fight } });
        out.push({ id: 'ignore', t: '못 본 척 밥을 먹는다', c: '의지', dc: 45, mod: c => (c.me.cold ? 10 : 0) - (c.me.hot ? 10 : 0), res: (c, ok) => mo === 'scorn'
          ? { beats: [['nar', ok ? '뼈다귀가 상 위를 굴렀다. 나는 나물을 집었다.' : '나물을 집는데 젓가락 끝이 떨렸다.'], ['cousin', '', ok ? '뭐야, 귀가 먹었나?' : '봐, 손 떨린다.']], next: S2.provoke }
          : mo === 'tease' ? { beats: [['nar', '못 본 척하자 {cousin|이가} 시무룩해졌다.'], ['cousin', '', '…안 먹냐.'], ['nar', '잔치가 파하고 신을 신는데 신발 옆에 연잎 꾸러미가 놓여 있었다. 고기 몇 점이 싸여 있었다.'], ['nar', c.me.sharp ? '누가 놓았는지는 묻지 않아도 알았다.' : '누가 놓았는지는 끝내 알 수 없었다.']], fx: ['bond+3'], mark: { soft: c.me.sharp } }
          : mo === 'pushed' ? { beats: [['nar', '내가 못 본 척하자 {cousin|은는} 오히려 어깨를 내렸다. 직계 숙부가 혀를 찼다.'], ['nar', '대문을 나서는데 {cousin|이가} 뒤따라 나왔다.'], ['cousin', '', '…미안. 아버지가 던지라고 해서.']], fx: ['bond+4', 'grow:의지'], mark: { soft: true } }
          : { beats: [['cousin', '', '겁먹었네. 지난번 기세는 어디 갔어?'], ['nar', '직계 아이들 웃음이 한참 갔다. 나는 끝까지 그릇을 비웠다.']], fx: ['grow:의지'] } });
        if (mo === 'tease') out.push({ id: 'eat', t: '뼈에 붙은 살을 발라 먹는다', res: c => ({ beats: [['nar', '뼈를 집어 살을 발라 먹었다. 오랜만의 고기였다.'], ['cousin', '{cousin|이가} 씩 웃었다.', '맛있지? 내 거보다 많이 붙은 걸로 고른 거야.'], ['nar', '직계 아이 하나가 「개처럼 받아먹네」 하고 놀렸다.'], ['cousin', '{cousin|이가} 그 아이 뒤통수를 쳤다.', '시끄러. 내가 준 거야.'], c.me.proud ? ['nar', '자존심이 조금 상했다. 그래도 고기는 맛있었다.'] : null].filter(Boolean), fx: ['bond+6'], mark: { soft: true } }) });
        if (me.big || me.proud || me.hot || me.strong || me.realm >= 1) out.push({ id: 'face', t: '뼈다귀를 들고 그 상 앞으로 간다', c: '풍모', dc: 50, mod: c => (c.me.big ? 15 : 0) - (c.me.small ? 10 : 0) + c.me.realm * 5, res: (c, ok) =>
          mo === 'tease' ? { beats: [['nar', '뼈다귀를 들고 직계 상 앞에 섰다.'], ['cousin', '{cousin|이가} 당황해서 손을 내저었다.', '아, 아니, 그거 먹으라고 준 건데!'], ['nar', '이번에는 직계 아이들이 {cousin|을를} 보고 웃었다. {cousin|이가} 얼굴이 빨개져 내 손에서 뼈를 도로 낚아챘다.']], fx: ['bond+2'] }
          : mo === 'pushed' ? { beats: [['nar', '뼈다귀를 들고 직계 상 앞에 섰다. {cousin|이가} 눈을 피했다.'], ['cfa', '{cousin}의 아비인 직계 숙부가 먼저 일어섰다.', '방계 아이가 어디를 넘어오느냐.']], next: S2.father }
          : ok ? { beats: [['nar', c.me.big ? '뼈다귀를 들고 직계 상 앞에 섰다. 내가 {cousin}보다 머리 하나는 컸다.' : '뼈다귀를 들고 직계 상 앞에 섰다. 웃음소리가 하나씩 줄었다.'], ['me', '', '떨어뜨렸더라. 돌려줄게.'], ['nar', '뼈다귀를 {cousin}의 밥그릇에 넣었다. {cousin|이가} 입을 열었다 닫았다. 아무도 웃지 않았다.']], fx: ['grow:의지', 'merit-1'], mark: { faced: true } }
          : { beats: [['nar', '뼈다귀를 들고 직계 상 앞에 섰다.'], ['cousin', '{cousin|이가} 벌떡 일어나 내 가슴을 밀쳤다.', '방계가 어디를 넘어와!']], next: S2.fight } });
        if (me.sharp && c.age >= 10) out.push({ id: 'lift', t: '뼈다귀를 두 손으로 집어 가주 상에 올린다', c: '풍모', dc: 50, on: 'cousin', res: (c, ok) => ok
          ? { beats: [['me', '일어나 뼈다귀를 두 손으로 받쳐 들고 가주 상 앞에 섰다.', '상 위에 떨어진 것이라 돌려드립니다.'], ['elder', '{elder|이가} 한참 나를 내려다보았다.', '…돌려준다라. 이름이 뭐냐?'], ['me', '', '방계 {me}입니다.'], ['elder', '', '기억해 두마. 가서 앉아라.'], ['nar', mo === 'tease' ? '자리로 돌아오는 동안 {cousin|이가} 어이없다는 얼굴로 나를 보았다. 살 붙은 뼈를 가주 상에 바친 셈이 되었다.' : '자리로 돌아오는 동안 직계 상은 아무도 웃지 않았다. {cousin|은는} 상만 내려다보았다.']], fx: ['merit+6', 'grow:의지'], mark: { elderSaw: true, noticed: 'lift', faced: mo !== 'tease' } }
          : { beats: [['me', '뼈다귀를 받쳐 들고 가주 상 앞에 섰다.', '상 위에 떨어진 것이라 돌려드립니다.'], ['elder', '{elder|이가} 눈살을 찌푸렸다.', '어린 것이 어른 상 앞에서 재주를 부리느냐. 물러가라.'], ['nar', '그날 밤 사당 앞에 홀로 꿇어앉았다.']], fx: ['merit-3'] } });
        if (me.cold || me.grudge) out.push({ id: 'stare', t: '뼈다귀를 쥔 채 그 아이를 오래 쳐다본다', res: c => mo === 'pushed'
          ? { beats: [['nar', '뼈다귀를 쥐고 {cousin|을를} 쳐다보았다.'], ['nar', '눈이 마주치자 {cousin|이가} 먼저 입술을 달싹였다. 소리는 없었다. 「미안」이었다.']], fx: ['bond+2'], mark: { soft: true } }
          : mo === 'tease' ? { beats: [['nar', '뼈다귀를 쥐고 {cousin|을를} 쳐다보았다.'], ['cousin', '{cousin|이가} 눈을 피했다.', '…싫으면 말든가.'], ['nar', '그날 {cousin|은는} 다시 이쪽을 보지 않았다.']], fx: ['bond-3'] }
          : { beats: [['nar', '아무 말 없이 뼈다귀를 쥐고 {cousin|을를} 쳐다보았다. 오래.'], ['cousin', '', '…뭘 봐.'], ['nar', '{cousin|이가} 먼저 고개를 돌렸다. 그 뒤로 그 상에서 뼈다귀가 날아오지 않았다. 직계 아이들은 나를 두고 「눈이 무서운 놈」이라 수군거렸다.']], fx: ['bond-4', 'grow:의지'], mark: { faced: true } } });
        if (me.sly || me.tongue || me.tr.has('짓궂음') || me.tr.has('손버릇')) out.push({ id: 'prank', t: '웃으며 받아 두고, 밤에 그 아이 신발에 넣어 둔다', res: c => ({ beats: [['nar', '뼈다귀를 받아 들고 고맙다는 듯 웃어 보였다. 잔치가 파하기 전에 슬쩍 마당으로 나갔다.'], ['nar', '이튿날 아침, 직계 처소 쪽에서 비명이 났다. 신발 속 뼈다귀 냄새를 맡은 마당 개가 {cousin|을를} 쫓아다니고 있었다.'], mo === 'tease' ? ['cousin', '{cousin|이가} 개를 피해 담에 매달린 채 나를 보고 웃음을 터뜨렸다.', '너지! 너구나!'] : ['cousin', '{cousin|이가} 신발 한 짝을 들고 소리쳤다.', '누구야! 누가 내 신에!'], ['nar', mo === 'tease' ? '그날 둘이서 개를 겨우 떼어 놓았다.' : '아무도 나를 의심하지 않았다. 나는 방계 아이들 사이에서 웃음을 참느라 혼났다.']], fx: mo === 'tease' ? ['bond+5', 'grow:지략'] : ['grow:지략'] }) });
        if (c.prev && c.prev.elderSaw) out.push({ id: 'tell', t: '가주께 따로 아뢴다', c: '성품', dc: 50, res: (c, ok) => ok
          ? { beats: [['nar', '잔치가 파한 뒤 가주 처소 앞에서 기다렸다.'], ['elder', '{elder|이가} 나를 보고 걸음을 멈췄다.', '지난번 그 아이로구나. 올해도 그러더냐.'], ['me', '', '올해도 그랬습니다. 저는 되던지지 않았습니다.'], ['elder', '', '…그건 나도 보았다. {cousin}의 아비에게 내가 한마디 하마. 들어가 자라.']], fx: ['merit+4'], mark: { faced: true } }
          : { beats: [['elder', '{elder|이가} 내 말을 끝까지 듣고 손을 저었다.', '아이들 일에 어른을 끌어들이느냐. 네 일은 네가 풀어라.'], ['nar', '처소 문이 닫혔다.']], fx: ['merit-2'] } });
        if (out.length <= 4) out.push({ id: 'leave', t: '뼈다귀를 마당 개에게 던져 주고 자리를 뜬다', res: c => ({ beats: [['nar', '뼈다귀를 마당 개에게 던져 주고 일어섰다.'], ['cousin', '{cousin|이가} 뒤에서 소리쳤다.', mo === 'tease' ? '야, 그거 네 거라니까!' : '어디 가? 밥도 안 먹고!'], c.cast.mom ? ['nar', '부엌 뒤 장독대에 앉아 있으니 {mom|이가} 주먹밥 두 개를 들고 나왔다.'] : ['nar', '부엌 뒤 장독대에 앉아 있으니 부엌어멈이 주먹밥 두 개를 들고 나왔다.'], c.cast.mom ? ['mom', '', '먹어라. 배는 안 부르잖니.'] : null].filter(Boolean), fx: ['grow:의지'] }) });
        return out;
      } },

    // ── 2. 아이들 시연: 어느 집이나. 집안마다 보이는 것이 다르다
    { id: 'show', title: '명절의 시연', main: 'cousin', gist: '{elder|이가} 아이들에게 배운 것을 어른들 앞에서 보이라 했다.',
      w: c => (c.age >= 8 && c.age <= 17 ? 3 : 0),
      open: c => {
        const p = c.prev, b = [['nar', '잔이 한 순배 돌자 {elder|이가} 아이들을 불러 세웠다.']];
        if (p && p.ok) b.push(['elder', '', '지난 명절에 손이 곱던 그 아이로구나. 올해는 어디 한 수 더 보자.']);
        else if (p) b.push(['elder', '', '지난 명절엔 다리가 떨리더니. 올해는 좀 나으냐?']);
        else b.push(['elder', '', '명절에 어른들 앞에서 배운 걸 보이는 게 이 집 법이다. 차례로 나와 봐라.']);
        b.push(['nar', c.show.set]);
        b.push(['cousin', '앞줄의 {cousin|이가} 뒤를 돌아보며 속삭였다.', c.kind === '방계' && c.H.rank >= 2 && !c.soft ? '틀리면 내년 명절까지 놀릴 거야.' : '떨지 마. 틀려도 다들 웃고 말아.']);
        return b;
      },
      opts: c => [
        { id: 'plain', t: '배운 대로 차근차근 보인다', c: '지속', dc: 45, mod: c => c.realm * 5, res: (c, ok) => ok
          ? { beats: [['nar', c.show.ok], ['elder', '', '손이 급하지 않구나. 됐다, 들어가라.'], ['cousin', '자리로 돌아오자 {cousin|이가} 입을 삐죽였다.', '…나보다 낫네.']], fx: ['merit+3', 'grow:지속'] }
          : { beats: [['nar', c.show.bad], ['elder', '', '다시. 천천히.'], ['nar', '두 번째에는 끝까지 갔다. 어른들이 고개를 끄덕였지만 웃지는 않았다.']], fx: ['grow:지속'] } },
        { id: 'bold', t: '아직 안 배운 다음 수까지 이어서 보인다', if: c => c.realm >= 1 || c.sharp >= 55, c: '정교', dc: 60, res: (c, ok) => ok
          ? { beats: [['nar', c.show.ok + ' 내친김에 수업 끝나고 교두가 혼자 하던 다음 수까지 이어 붙였다.'], ['elder', '{elder|이가} 눈을 가늘게 떴다.', '그건 아직 안 가르쳤을 텐데. 어디서 봤느냐?'], ['me', '', '수업이 끝나고 교두님이 혼자 하시는 걸 봤습니다.'], ['elder', '', '눈이 밝구나. 교두에게는 내가 말해 두마.']], fx: ['merit+5', 'grow:이해'], mark: { noticed: 'show' } }
          : { beats: [['nar', c.show.slip], ['elder', '', '아는 데까지만 했으면 칭찬받았을 것을.'], ['cousin', '{cousin|이가} 고개를 돌려 웃음을 참았다.', '']], fx: ['merit-2'] } },
        { id: 'yield', t: '{cousin}에게 먼저 하라고 양보한다', res: c => ({ beats: [['me', '', '{cousin}, 너 먼저 해.'], ['cousin', '{cousin|이가} 얼떨결에 앞으로 나갔다.', '어? 어… 그래.'], ['nar', '첫 동작에서 {cousin|이가} 삐끗했다. 어른들 웃음이 터졌다. 그 뒤로 나온 내 차례는 아무도 크게 보지 않았다.'], ['cousin', '잔치가 끝나고 {cousin|이가} 나를 붙잡았다.', '…일부러 그런 거야? 고마운 건지 모르겠다.']], fx: ['bond+3'] }) },
      ] },

    // ── 3. 가주의 호명: 바깥에서 이름이 들리거나 눈에 든 사람에게
    { id: 'name', title: '가주의 부름', main: 'cousin', gist: '{elder|이가} 좌중 앞에서 나를 곁으로 불렀다.',
      w: c => (c.age >= 15 && (c.realm >= 2 || c.merit >= 60 || c.noticed) ? 3 : 0),
      open: c => {
        const b = [['nar', '잔치가 무르익자 {elder|이가} 잔을 들고 좌중을 둘러보았다. 웅성거림이 잦아들었다.'], ['elder', '', E(c, '{me}, 이리 와 앉아라.', '{me}, 이리 와서 앉게.')], ['nar', '{elder}의 바로 옆자리였다. 직계 어른들 눈이 한꺼번에 내게 왔다.']];
        if (c.realm >= 3) b.push(['nar', '내가 자리에 앉자 직계 숙부 하나가 슬그머니 상을 당겨 자리를 넓혔다. 몇 해 전만 해도 내게 눈길 한 번 주지 않던 사람이다.']);
        b.push(['elder', '', c.noticed === 'lift' ? E(c, '몇 해 전 명절에 뼈다귀를 받쳐 들고 내 상 앞에 섰던 게 너였지. 그새 많이 컸다.', '몇 해 전 명절에 뼈다귀를 받쳐 들고 내 상 앞에 섰던 게 자네였지. 그새 많이 컸군.') : c.noticed === 'show' ? E(c, '명절 시연에서 안 배운 수를 훔쳐 보이던 게 너였지. 그 눈이 아직 밝으냐?', '명절 시연에서 안 배운 수를 훔쳐 보이던 게 자네였지. 그 눈이 아직 밝은가?') : E(c, '요즘 네 이름을 몇 번 들었다.', '올해 바깥에서 자네 이름을 몇 번 들었네.')]);
        b.push(['elder', '', E(c, '{vault} 장부가 몇 해째 맞지 않는다. 네가 한번 들여다보겠느냐?', '{vault} 장부가 몇 해째 맞지 않네. 자네가 한번 맡아 주겠나?')]);
        return b;
      },
      opts: c => [
        { id: 'take', t: '맡겠다고 한다', res: c => ({ beats: [['me', '', '맡겠습니다.'], ['elder', '{elder|이가} 고개를 끄덕이고 잔을 채워 주었다.', E(c, '내일 총관에게 열쇠를 받아라.', '내일 총관에게 열쇠를 받게.')], ['nar', '자리로 돌아오는 길에 {cousin|이가} 내 소매를 잡아당겼다.'], ['cousin', '', '너 그거 아무도 안 맡으려던 일이야. 알고 맡은 거지?']], fx: ['merit+8'], mark: { duty: true } }) },
        { id: 'humble', t: '아직 부족하다며 사양한다', c: '성품', dc: 45, res: (c, ok) => ok
          ? { beats: [['me', '', '저는 아직 부족합니다. 더 배운 뒤에 맡겠습니다.'], ['elder', '', E(c, '사양할 줄 아는 것도 재주다. 내년에 다시 묻겠다.', '사양할 줄 아는 것도 재주지. 내년에 다시 묻겠네.')]], fx: ['merit+2'] }
          : { beats: [['me', '', '저는 아직 부족합니다.'], ['elder', '{elder|이가} 잔을 내려놓았다.', E(c, '…그러냐.', '…그런가.')], ['nar', '어른들 눈빛이 금세 식었다. 그 자리는 그날 밤 직계 숙부 하나에게 돌아갔다.']], fx: ['merit-2'] } },
        { id: 'why', t: '왜 하필 저인지 여쭌다', c: '수읽기', dc: 55, res: (c, ok) => ok
          ? { beats: [['me', '', '어째서 저입니까?'], ['elder', '{elder|이가} 목소리를 낮췄다.', E(c, '직계 아이들은 장부를 읽을 줄 모른다. 아니, 읽어도 덮을 줄만 안다.', '직계 아이들은 장부를 읽을 줄 모르네. 아니, 읽어도 덮을 줄만 알지.')], ['nar', '그 말이 무슨 뜻인지는 집에 돌아와서도 한참 곱씹었다.']], fx: ['merit+4', 'grow:지략'], mark: { duty: true } }
          : { beats: [['me', '', '어째서 저입니까?'], ['elder', '', E(c, '맡기면 맡는 거지 묻기는.', '맡기면 맡는 게지, 묻기는.')], ['nar', '좌중에서 누군가 헛기침을 했다.']], fx: ['merit-1'] } },
      ] },

    // ── 4. 혼담: 혼인하지 않은 젊은 축에게. 외모가 숙모들 입에 오른다
    { id: 'match', title: '숙모들의 상', main: 'cousin', gist: '숙모들 상에서 내 혼처 이야기가 나왔다.',
      w: c => (c.age >= 16 && c.age <= 28 && !c.married ? 2 + (c.looks >= 70 ? 1.5 : 0) : 0),
      open: c => {
        const f = c.sex === 'f', b = [['nar', '여자 어른들 상에서 내 이름이 오르내렸다. 숙모 하나가 손짓해 나를 불렀다.']];
        b.push(['aunt', '', f ? `올해 몇이니? ${KN(c.age)}? 벌써 그렇게 됐구나. 우리 집 딸 혼처를 묻는 집이 있더라.` : `올해 몇이니? ${KN(c.age)}? 장가갈 때 됐지. 이웃 고을에서 우리 집 사내를 묻는 집이 있더라.`]);
        b.push(['aunt2', '작은숙모가 거들었다.', c.looks >= 70 ? '인물이 이러니 묻는 집이 하나둘이 아니지. 고르기만 하면 돼.' : c.looks < 40 ? '인물이야 보기 나름이고, 사람이 진득하면 됐지.' : '얼굴 반반하고 몸 성하면 됐지. 무슨 걱정이야.']);
        if (c.prev && c.prev.asked) b.push(['aunt', '', '지난번에 물었던 그 집 말이다. 아직 기다린다더라.']);
        return b;
      },
      opts: c => [
        { id: 'blush', t: '웃으며 얼버무린다', res: c => ({ beats: [['me', '', '숙모님도 참. 명절에 무슨 그런 말씀을요.'], ['aunt', '숙모가 내 팔을 찰싹 쳤다.', '봐라, 귀까지 빨개졌네.'], ['nar', '여자 어른들 상에서 한참 웃음이 그치지 않았다.']], fx: [] }) },
        { id: 'arts', t: '아직은 무공에 뜻이 있다고 말한다', c: '의지', dc: 45, res: (c, ok) => ok
          ? { beats: [['me', '', '아직은 무공을 더 익히고 싶습니다. 혼사는 그다음에 생각하겠습니다.'], ['aunt', '', '네 아비도 그 소리 하다 서른에 장가갔다. 그래, 해 볼 데까지 해 봐라.']], fx: ['grow:의지'] }
          : { beats: [['me', '', '아직은 무공을 더…'], ['aunt', '숙모가 내 말을 자르고 손을 내저었다.', '뜻은 뜻이고 나이는 나이다.'], ['nar', '숙모들은 그 뒤로도 한참 내 혼처 이야기를 했다. 내 말은 끝까지 끼어들 틈이 없었다.']], fx: [] } },
        { id: 'ask', t: '어느 집인지 여쭌다', res: c => ({ beats: [['me', '', '어느 댁입니까?'], ['aunt', '숙모가 목소리를 낮췄다.', '하남 쪽 큰 상단 집이다. 돈은 많은데 무가가 아니라 어른들이 망설이신다.'], ['nar', '숙모는 그 말을 하며 가주 상 쪽을 흘끔 보았다.']], fx: [], mark: { asked: true } }) },
      ] },

    // ── 5. 젊은 축의 술상: 술 좋아하는 집안일수록 잦다
    { id: 'cup', title: '젊은 축의 술상', main: 'cousin', gist: '{cousin|이가} 술 겨루기를 걸어왔다.',
      w: c => (c.age >= 16 ? (c.H.drink ? 4 : 1.5) : 0),
      open: c => {
        const p = c.prev, b = [['nar', '밤이 깊자 젊은 축이 따로 상을 붙였다.']];
        if (c.H.drink) b.push(['nar', '이 집 잔치에서 젊은 축이 잔을 사양하는 법은 없다.']);
        b.push(['cousin', '{cousin|이가} 내 앞에 잔을 탁 내려놓았다.', p ? (p.ok ? '지난번 빚 갚으러 왔다. 오늘은 안 져.' : '지난번처럼 업혀 가지는 말고.') : '{me}, 한잔 받아. 올해는 누가 먼저 쓰러지나 보자.']);
        return b;
      },
      opts: c => [
        { id: 'drink', t: '잔을 받아 맞선다', c: '체력', dc: 50, res: (c, ok) => ok
          ? { beats: [['nar', '여섯째 잔에서 {cousin|이가} 상에 이마를 박았다.'], ['cousin', '', '…졌다. 내일 아무한테도 말하지 마.'], ['me', '', '대청 사람들이 다 봤는데?']], fx: ['bond+5'] }
          : { beats: [['nar', '넷째 잔부터 기억이 없다. 아침에 눈을 뜨니 {cousin}의 방이었다.'], ['cousin', '', '깼냐? 너 밤새 내 이불 다 뺏어 갔어.']], fx: ['bond+3'] } },
        { id: 'arm', t: '술 대신 팔씨름을 하자고 한다', c: '근력', dc: 50, res: (c, ok) => ok
          ? { beats: [['me', '', '술은 내일 머리만 아프지. 팔씨름 어때?'], ['cousin', '', '좋지.'], ['nar', '상이 삐걱거릴 만큼 버티다 {cousin}의 손등이 상에 닿았다. 구경하던 젊은 축이 와 소리를 질렀다.'], ['cousin', '{cousin|이가} 손목을 털며 웃었다.', '내년엔 왼손으로 하자.']], fx: ['bond+4'] }
          : { beats: [['me', '', '팔씨름 어때?'], ['nar', '셋을 세기도 전에 내 손등이 상에 닿았다.'], ['cousin', '', '술로 하자니까. 그게 너한테 나았어.']], fx: ['bond+2'] } },
        { id: 'decline', t: '내일 새벽 수련이 있다며 잔을 엎어 둔다', res: c => ({ beats: [['me', '', '내일 새벽에 연무장 나가야 해.'], ['cousin', '', '재미없긴.'], ['nar', '이튿날 새벽 연무장에 나가 보니 {cousin|이가} 먼저 나와 있었다. 눈이 퉁퉁 부은 채였다.'], ['cousin', '', '…너 혼자 나오게 둘 순 없잖아.']], fx: ['bond+2', 'grow:지속'] }) },
      ] },

    // ── 6. 빈자리: 부모를 잃은 사람에게
    { id: 'empty', title: '빈자리', main: 'cousin', gist: '명절 상에 {lost}의 자리가 없었다.',
      w: c => (c.lost && c.age >= 6 ? 3 : 0),
      open: c => {
        const b = [['nar', '명절 상에 {lost}의 자리는 차려지지 않았다. 지난해까지 앉던 자리에 다른 숙부가 앉아 있었다.']];
        if (c.age < 16) b.push(['cousin', '{cousin|이가} 슬그머니 내 옆으로 와 앉았다.', '…우리 어머니가 너 챙기라고 했어.']);
        else b.push(['elder', '{elder|이가} 내 쪽으로 잔을 들어 보였다.', c.lost === '어머니' ? E(c, '네 어머니는 이맘때면 부엌과 대청을 오가느라 앉을 틈이 없었다.', '자네 어머니는 이맘때면 부엌과 대청을 오가느라 앉을 틈이 없었지.') : E(c, '네 아버지는 이맘때면 늘 저 끝자리에서 제일 먼저 취했다.', '자네 아버지는 이맘때면 늘 저 끝자리에서 제일 먼저 취했지.')]);
        return b;
      },
      opts: c => [
        { id: 'shrine', t: '사당에 먼저 다녀오겠다고 한다', res: c => ({ beats: [['nar', '사당 위패 앞에 잔을 하나 올렸다. 향을 꽂고 돌아서니 {cousin|이가} 문간에 서 있었다.'], ['cousin', '', '…같이 가자고 하지.'], ['me', '', '혼자 하고 싶었어.'], ['cousin', '', '그럼 나는 여기 서 있을게. 그건 괜찮지?']], fx: ['bond+4', 'grow:의지'] }) },
        { id: 'story', t: '{lost} 이야기를 청한다', res: c => ({ beats: [['me', '', '{lost|은는} 젊었을 때 어떤 분이셨습니까?'], ...(c.lost === '어머니'
          ? [['elder', '{elder|이가} 잔을 내려놓고 한참 생각했다.', E(c, '네 어머니가 이 집에 들어온 첫 명절에 부엌 사람들이 줄줄이 앓아누웠다. 그 사람이 혼자 잔칫상 서른 개를 차렸지. 그 뒤로 큰어른이 명절마다 네 어머니 두부조림부터 찾으셨다.', '자네 어머니가 이 집에 들어온 첫 명절에 부엌 사람들이 줄줄이 앓아누웠네. 그 사람이 혼자 잔칫상 서른 개를 차렸지. 그 뒤로 큰어른이 명절마다 자네 어머니 두부조림부터 찾으셨네.')], ['nar', '상 위의 두부조림을 다시 보았다. 부엌어멈이 어머니에게 배운 솜씨라고 했다.']]
          : [['elder', '{elder|이가} 웃었다.', E(c, '스무 살 때 네 아버지가 이 대청에서 큰어른 술잔을 깼다. 혼날 줄 알았는데 큰어른이 웃으시더라. 그 잔은 아직 저 찬장에 붙여 둔 채로 있다.', '스무 살 때 자네 아버지가 이 대청에서 큰어른 술잔을 깼네. 혼날 줄 알았는데 큰어른이 웃으시더군. 그 잔이 아직 저 찬장에 붙여 둔 채로 있지.')], ['nar', '찬장 구석에 금이 간 잔 하나가 있었다. 해마다 보면서도 몰랐다.']])], fx: ['grow:의지'] }) },
        { id: 'blend', t: '아무렇지 않게 잔치 자리에 섞인다', c: '의지', dc: 45, res: (c, ok) => ok
          ? { beats: [['nar', '잔을 받고 웃고 떠들었다. {cousin|이가} 몇 번 내 얼굴을 살폈지만 아무것도 묻지 않았다.'], ['nar', '돌아오는 길, 아무도 없는 골목에서 조금 울었다.']], fx: ['grow:의지'] }
          : { beats: [['nar', '웃다가 목이 메었다. 잔을 내려놓고 자리를 떴다.'], ['cousin', '{cousin|이가} 대문까지 따라 나왔다.', '…괜찮아?'], ['me', '', '응. 들어가.']], fx: ['bond+2'] } },
      ] },

    // ── 7. 직계인 나: 서열이 센 집안에서 내가 직계일 때
    { id: 'share', title: '직계의 상', main: 'kid', gist: '방계 상 끝의 아이가 직계 상을 보고 있었다.',
      w: c => (c.kind === '직계' && c.age >= 8 && c.age <= 18 && c.H.rank >= 2 ? 3 : 0),
      prep: c => {
        const i = I(), k = i.makeNpc(c.P, '방계 아이', [0, 0], { surname: c.P.surname });
        k.age = Math.max(6, c.age - 1 - Math.floor(c.P.R() * 3)); k.born = c.P.year - k.age; k.fid = c.P.member.fid; k.home = c.P.home; k.t = '정';
        c.cast.kid = k; c.label.kid = k.name;
      },
      open: c => [['nar', '직계 상에 {dish|이가} 올라왔다. 건너편 방계 상에는 나물과 두부뿐이었다.'], ['nar', '방계 상 끝에서 {kid|이가} 이쪽 상을 보다가 나와 눈이 마주치자 고개를 돌렸다.'], ['cousin', '{cousin|이가} 내 옆구리를 찔렀다.', '쟤한테 뼈다귀 하나 던져 볼까? 재밌겠다.']],
      opts: c => [
        { id: 'stop', t: '{cousin|을를} 말린다', c: '성품', dc: 45, on: 'cousin', res: (c, ok) => ok
          ? { beats: [['me', '', '하지 마. 명절이잖아.'], ['cousin', '{cousin|이가} 뼈다귀를 내려놓았다.', '…쳇. 너 요새 왜 그래?'], ['nar', '{kid|은는} 끝까지 이쪽을 보지 않았다. 그래도 젓가락은 다시 들었다.']], fx: ['bond-2', 'grow:의지'] }
          : { beats: [['me', '', '하지 마.'], ['cousin', '', '말리긴. 장난인데.'], ['nar', '뼈다귀가 방계 상을 굴렀다. 직계 상에서 웃음이 터졌다. {kid|은는} 고개를 숙인 채 끝까지 들지 않았다.']], fx: [] } },
        { id: 'go', t: '고기 한 접시를 들고 방계 상으로 건너간다', on: 'kid', res: c => ({ beats: [['nar', '접시를 들고 방계 상으로 건너갔다. 대청이 잠깐 조용해졌다.'], ['me', '', '여기서 같이 먹어도 되지?'], ['kid', '{kid|이가} 눈을 동그랗게 떴다.', '…직계 상에 계셔야 하는 거 아니에요?'], ['me', '', '고기가 여기까지 안 오잖아.'], ['nar', '{kid|이가} 망설이다 젓가락을 들었다. 직계 어른 몇이 혀를 찼지만 {elder|은는} 아무 말도 하지 않았다.']], fx: ['bond+6', 'merit-1'] }) },
        { id: 'ignore', t: '못 본 척한다', res: c => ({ beats: [['nar', '못 본 척 잔을 들었다. {cousin|이가} 던진 뼈다귀가 방계 상을 굴렀다.'], ['nar', '웃음소리 사이로 {kid}의 얼굴이 오래 남았다.']], fx: [] }) },
      ] },

    // ── 8. 평온한 잔치: 서열이 느슨한 집안, 이미 사이가 풀린 사촌. 늘 조금은 뜬다
    { id: 'warm', title: '명절 잔치', main: 'cousin', gist: '조용한 명절이었다. {cousin|이가} 곁에 와 앉았다.',
      w: c => 1.5 + (c.H.rank <= 1 ? 2.5 : 0) + (c.soft ? 2 : 0),
      open: c => {
        const b = [['nar', c.H.rank <= 1 ? '올해 명절은 직계 방계 할 것 없이 한 마당에 멍석을 깔았다.' : c.soft ? '상은 올해도 둘이었지만, 고기 접시가 두 상 사이를 오갔다.' : '대청에 상이 차려졌다. 올해는 별 탈 없이 잔이 돌았다.']];
        b.push(['elder', '{elder|이가} 잔을 들었다.', '{toast}. 다들 한 잔씩 비워라.']);
        if (c.age < 14) b.push(['cousin', '{cousin|이가} 떡을 반으로 갈라 내밀었다.', '반 줘. 아니, 반보다 조금 더.']);
        else b.push(['cousin', '{cousin|이가} 내 옆에 앉아 잔을 채웠다.', '요즘 어디까지 익혔어? 나는 셋째 초식에서 막혔어.']);
        return b;
      },
      opts: c => [
        { id: 'talk', t: c.age < 14 ? '떡을 나눠 먹으며 수다를 떤다' : '막힌 데를 서로 이야기한다', res: c => ({ beats: c.age < 14
          ? [['me', '', '조금 더는 무슨. 반은 반이지.'], ['cousin', '', '그럼 내일 내가 곶감 줄게. 그러니까 지금 조금 더.'], ['nar', '결국 떡은 {cousin}의 입으로 더 많이 들어갔다. 곶감은 이튿날 정말로 왔다.']]
          : [['me', '', '셋째 초식이면 발이 먼저 나가서 그래. 나도 거기서 한 달 막혔어.'], ['cousin', '', '발? 나는 손목 탓인 줄 알았는데.'], ['me', '', '내일 연무장에서 보여 줄게.'], ['nar', '이튿날 {cousin|은는} 정말 새벽같이 연무장에 나와 있었다.']], fx: ['bond+3'] }) },
        { id: 'listen', t: '어른들 이야기를 귀동냥한다', c: '수읽기', dc: 50, res: (c, ok) => ok
          ? { beats: [['nar', '숙부들 상에서 낮은 목소리가 오갔다.'], ['uncle', '', '올해 무사대 자리가 둘 빈다더군.'], ['aunt', '', '방계에서도 하나는 뽑겠지요. 안 그러면 말이 날 테니.'], ['nar', '숙부들은 그 말을 끝으로 잔을 부딪쳤다. 나는 그 말을 오래 기억했다.']], fx: ['merit+1'] }
          : { beats: [['nar', '귀를 기울였지만 들려온 건 누구 집 소가 송아지를 낳았다는 이야기뿐이었다.']], fx: [] } },
        { id: 'train', t: '일찍 자리를 뜨고 연무장에 나간다', res: c => ({ beats: [['nar', '잔치 소리가 담 너머로 들리는 연무장에서 혼자 초식을 밟았다.'], ['cousin', '한참 뒤 {cousin|이가} 떡 두 개를 들고 나타났다.', '여기 있을 줄 알았어. 명절에도 이러냐.']], fx: ['grow:지속', 'bond+1'] }) },
      ] },
  ],
};

// 사건 틀: 장원에서 해마다 돌아오는 일. 같은 제목 두 번 제한은 받지 않고 두 해에 한 번(src/engine/life.js tplOk)
const feast = { id: 'st_clan_feast', n: '명절 잔치', src: '문파', w: 14, act: true, gap: 2, at: '장원',
  need: { member: true, lad: 'clan', age: [7, 60] }, who: { r: '없음' },
  s: '명절이라 온 집안이 장원에 모였다.', ch: [{ t: '잔치에 앉는다', c: '없음', dc: 0, ok: [], bad: [], crit: [], fum: [], r: null }], tw: [] };
G.ORGBOOK = (G.ORGBOOK || []).filter(t => t.id !== 'ob_clan_branch_meal').concat([feast]);
})(typeof window !== 'undefined' ? window : globalThis);
