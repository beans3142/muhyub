// 어린 날의 두 사건을 engine/act.js 장면 형식으로(2026-12-14). 120생 실측에서 가장 자주 뜬 사건들이다:
//   첫 싸움(lf_first_fight) 108생 · 마을에 온 무인(lf_village_master) 69생.
// 예전에는 생마다 같은 글(팽이를 개울에 던진 골목대장, 사랑방의 떠돌이 무인)이 그대로 떴다.
// 여기서는 어디서 자랐는지(마을·세가·교도 마을·부두·산채), 누가 곁에 있는지(동무·동생), 내가 어떤 아이인지(힘·눈썰미·성정·배운 것)에 따라
// 시비의 까닭·상대·선택지가 달라진다. 아이들끼리는 반말, 어른은 아이에게 해라, 나는 어른에게 해요를 쓴다.
// 사건 틀(id·조건·무게)은 data/eventbook.js 그대로 두고 장면만 바꾼다. 그래서 세가 아이·산문 아이 거름(engine/life.js)도 그대로 걸린다.
(function (G) {
'use strict';
const I = () => G.LIFE._in, A = () => G.LIFE.ACT;
G.ACTS = G.ACTS || {};
const st = (P, k) => (P.st && P.st[k]) || 0, apt = (P, k) => (P.apt && P.apt[k]) || 0;

// 자란 곳: 시비가 벌어지는 자리와 아이들의 말이 달라진다
function homeOf(P) {
  const b = A().bucket(P);
  if (b === 'clan') return { k: 'clan', at: '장원 뒷마당', yard: '장원 뒷마당', water: '연못' };
  if (b === 'cult') return { k: 'cult', at: '교도 마을 공터', yard: '공터', water: '우물가 물웅덩이' };
  if (b === 'bandit') return { k: 'bandit', at: '산채 아래 마당', yard: '산채 아래 마당', water: '계곡물' };
  if (b === 'gang' || b === 'merc') return { k: 'dock', at: '부두', yard: '부두 짐더미 사이', water: '강물' };
  if (b === 'gov') return { k: 'gov', at: '군호 마을 골목', yard: '골목', water: '개울' };
  return { k: 'village', at: '골목', yard: '골목', water: '개울' };
}

// ───────────────────────── 첫 싸움 ─────────────────────────
G.ACTS.lf_first_fight = {
  max: 1,
  ctx(P) {
    const i = I(), Ah = A(), H = homeOf(P), T = Ah.temper(P);
    const sib = P.bonds.find(b => Ah.alive(b) && (b.rels || []).includes('형제자매') && (b.age || 0) < P.age && (b.age || 0) >= 4) || null;
    const pal = P.bonds.find(b => Ah.alive(b) && /동무|또래|친구/.test(b.role || '') && Math.abs((b.age || 0) - P.age) <= 2) || null;
    const bully = i.makeNpc(P, H.k === 'clan' ? '직계 아이' : H.k === 'cult' ? '교도 마을 골목대장' : H.k === 'dock' ? '부두 아이들 우두머리' : '동네 골목대장', [0, 0], { sex: 'm', surname: H.k === 'clan' ? P.surname : undefined });
    bully.age = Math.min(15, P.age + 1 + Math.floor(P.R() * 3)); bully.born = P.year - bully.age; bully.home = P.home; if (H.k === 'clan') { bully.fid = P.member.fid; }
    i.meet(P, bully, '아는 사람');
    let friend = pal;
    if (!friend) { friend = i.makeNpc(P, '동무', [0, 0]); friend.age = P.age; friend.born = P.year - P.age; friend.home = P.home; i.meet(P, friend, '아는 사람'); }
    const dad = Ah.kin(P, '아버지'), mom = Ah.kin(P, '어머니');
    const lostB = P.bonds.find(b => b.alive === false && (b.rels || []).some(r => r === '아버지' || r === '어머니'));
    const c = { age: P.age, sex: P.sex, H, T, sib, kind: P.member && P.member.kind, arts: (P.arts || []).length > 0, strong: st(P, '근력') >= 60 || apt(P, '근골') >= 70,
      sharp: st(P, '수읽기'), lost: lostB ? ((lostB.rels || []).includes('아버지') ? '아버지' : '어머니') : null, dad, mom,
      cast: { bully, pal: friend, sib }, label: { bully: bully.name, pal: friend.name, sib: sib ? sib.name : '동생', yard: H.yard, water: H.water } };
    return c;
  },
  happen: [
    { id: 'top', title: '첫 싸움', main: 'bully', gist: '{bully|이가} {pal}의 팽이를 {water}에 던졌다.',
      w: c => 3,
      open: c => [
        ['nar', c.H.k === 'clan' ? '{yard}에서 아이들이 팽이를 돌리고 있었다. {bully|이가} 다가와 {pal}의 팽이를 걷어차 {water}에 빠뜨렸다.' : c.H.k === 'dock' ? '{yard}에서 {pal}의 팽이가 제일 오래 돌았다. {bully|이가} 그 팽이를 집어 {water}에 던져 버렸다.' : '{yard}에서 {pal}의 팽이가 제일 오래 돌았다. {bully|이가} 그 팽이를 낚아채 {water}에 던졌다.'],
        ['pal', '{pal|이가} 울상이 됐다.', '그거 우리 아버지가 깎아 준 거란 말이야…'],
        ['bully', '', c.H.k === 'clan' ? (c.kind === '방계' ? '방계 것이 직계 앞에서 팽이를 돌려? 건지고 싶으면 들어가.' : '건지고 싶으면 들어가. 옷 젖는 건 네 사정이고.') : c.H.k === 'cult' ? '약한 놈 물건은 센 놈이 정하는 거야. 교의 법이 그래.' : '꺼내 오든가. 아니면 너도 들어가든가.'],
        ['nar', '{bully|이가} 소매를 걷으며 내 쪽으로 한 걸음 다가왔다.'],
      ],
      opts: c => base(c, { id: 'fish', t: '{water}에 먼저 뛰어들어 팽이부터 건진다', c: '체력', dc: 45, on: 'pal', res: (c, ok) => ok
        ? { beats: [['nar', '대꾸도 않고 {water}에 뛰어들었다. 물이 허리까지 찼다. 바닥을 더듬어 팽이를 건져 들고 나오자 {bully|이가} 멀뚱히 섰다.'], ['bully', '', '…싱거운 놈.'], ['nar', '{bully|이가} 침을 뱉고 돌아갔다. {pal|이가} 젖은 팽이를 옷자락에 닦으며 웃었다.'], ['pal', '', '너 감기 걸리면 내가 약 달여 줄게.']], fx: ['bond+8', 'grow:체력'], mark: { won: 'fish' } }
        : { beats: [['nar', '{water}에 뛰어들었지만 팽이는 보이지 않았다. 흠뻑 젖어 기어 나오자 {bully|이가} 배를 잡고 웃었다.'], ['bully', '', '물에 빠진 생쥐다!'], ['pal', '{pal|이가} 내 소매를 잡아끌었다.', '됐어, 가자. 팽이야 또 깎으면 되지.']], fx: ['bond+5'] } }) },

    { id: 'sib', title: '첫 싸움', main: 'bully', gist: '{bully|이가} 내 동생 {sib|을를} 울렸다.',
      w: c => (c.sib ? 3 : 0),
      open: c => [
        ['nar', '{yard} 끝에서 울음소리가 들렸다. 동생 {sib|이가} 주저앉아 있었고, {bully|이가} 동생의 엿가락을 들고 흔들고 있었다.'],
        ['sib', '{sib|이가} 나를 보자 더 크게 울었다.', c => `${callMe(c)}… 내 엿…`],
        ['bully', '', c.H.k === 'cult' ? '울면 더 뺏는다. 우는 놈은 약한 놈이니까.' : '네 동생이 먼저 나한테 부딪쳤어. 이건 값이야.'],
      ],
      opts: c => base(c, { id: 'shield', t: '동생을 등 뒤로 숨기고 어른들 있는 쪽으로 물러선다', c: '수읽기', dc: 45, on: 'sib', res: (c, ok) => ok
        ? { beats: [['nar', '동생을 등 뒤로 숨기고 한 걸음씩 물러섰다. 우물가에 빨래하는 아낙들이 있는 쪽이었다. {bully|은는} 따라오다 아낙들 눈길에 멈칫했다.'], ['bully', '', '…다음에 보자.'], ['sib', '돌아오는 길에 {sib|이가} 내 손을 꼭 잡았다.', '엿은 없어졌는데, 이상하게 안 슬퍼.']], fx: ['bond+8', 'grow:수읽기'] }
        : { beats: [['nar', '물러서는데 {bully|이가} 성큼 따라와 내 어깨를 밀쳤다. 동생과 함께 엉덩방아를 찧었다.'], ['bully', '', '도망가면 다야?'], ['nar', '동생이 울음을 터뜨렸다. 그날 저녁 동생은 내 무릎에서 잠들 때까지 훌쩍였다.']], fx: ['bond+4'] } }).map(o => o.id === 'hold' ? Object.assign({}, o, { t: '동생 앞을 막아서서 끝까지 버틴다' }) : o) },

    { id: 'mock', title: '첫 싸움', main: 'bully', gist: '{bully|이가} 내 집안을 두고 놀렸다.',
      w: c => 2,
      open: c => {
        const line = c.lost ? `${c.lost === '아버지' ? '애비' : '어미'} 없는 게 어디서 눈을 똑바로 떠?`
          : c.H.k === 'clan' && c.kind === '방계' ? '방계는 밥도 직계 상에서 남은 걸 먹는다며? 오늘은 뭐 남았대?'
          : c.H.k === 'cult' ? '네 아비는 교에서 제일 약하다며. 약한 놈 새끼는 약한 거야.'
          : c.H.k === 'dock' ? '네 아비 짐 지다 허리 나갔다며? 너도 곧 그렇게 될 거다.'
          : '너희 집 또 쌀 꾸러 다닌다며? 우리 어머니가 그러던데.';
        return [['nar', '{yard|을를} 지나는데 {bully|이가} 아이들 앞에서 나를 손가락질했다.'], ['bully', '', line], ['nar', '아이들이 킥킥거렸다. {pal|이가} 내 눈치를 보며 입을 다물었다.']];
      },
      opts: c => base(c, { id: 'words', t: '말로 받아친다', c: '지략', dc: 50, res: (c, ok) => ok
        ? { beats: [['me', '', '그래서 넌 그 말밖에 할 줄 몰라? 작년에도 똑같은 소리 하더니.'], ['nar', '아이들 웃음이 {bully} 쪽으로 돌아갔다. {bully}의 얼굴이 시뻘게졌다.'], ['bully', '', '…두고 봐.']], fx: ['grow:지략', 'rel:맞수'] }
        : { beats: [['me', '', '너, 너야말로…'], ['nar', '말이 목에 걸려 나오지 않았다. 아이들이 더 크게 웃었다.'], ['nar', '그날 밤 이불 속에서 할 말이 줄줄이 떠올랐다. 하나도 소용없었다.']], fx: [] } }) },

    { id: 'girl', title: '첫 싸움', main: 'bully', gist: '사내아이들이 칼싸움 놀이에 나를 끼워 주지 않았다.',
      w: c => (c.sex === 'f' ? 3 : 0),
      open: c => [
        ['nar', '{yard}에서 사내아이들이 막대기로 칼싸움을 하고 있었다. 막대기를 하나 집어 들자 {bully|이가} 앞을 막았다.'],
        ['bully', '', c.H.k === 'clan' ? '계집애는 수놓는 방에나 가. 가전 검법은 사내 몫이야.' : c.H.k === 'cult' ? '교에선 여자도 칼을 들어. 근데 약한 년은 안 들어.' : '계집애는 빠져. 다치면 울기나 할 거잖아.'],
        ['nar', '아이들 몇이 낄낄거렸다. 막대기를 쥔 손에 힘이 들어갔다.'],
      ],
      opts: c => base(c, { id: 'duel', t: '막대기를 들고 한 판 붙자고 한다', c: '순발', dc: 50, res: (c, ok) => ok
        ? { beats: [['me', '', '그럼 한 판 해. 내가 지면 빠질게.'], ['nar', '첫 막대기를 받아 내고 {bully}의 손등을 딱 쳤다. {bully|이가} 막대기를 떨어뜨렸다.'], ['nar', '그날부터 칼싸움 놀이에는 내 자리가 하나 생겼다. {bully|은는} 그 뒤로 나를 이름으로 불렀다.']], fx: ['grow:순발', 'rel:맞수'], mark: { won: 'duel' } }
        : { beats: [['me', '', '그럼 한 판 해.'], ['nar', '막대기가 세 번 부딪치고 네 번째에 내 손목을 때렸다. 막대기가 굴렀다.'], ['bully', '', '봐, 울 거잖아.'], ['nar', '울지 않았다. 손목이 퉁퉁 부어도 저녁까지 울지 않았다.']], fx: ['grow:의지', 'hurt:경상:오른손목'] } }) },

    { id: 'test', title: '첫 싸움', main: 'bully', gist: '{bully|이가} 힘이 세다는 소문을 듣고 시비를 걸어왔다.',
      w: c => (c.strong ? 3 : 0),
      open: c => [
        ['nar', '내가 물지게를 둘이나 진다는 소문이 돈 모양이었다. {bully|이가} 아이들을 끌고 {yard}에 버티고 섰다.'],
        ['bully', '', '네가 그렇게 힘이 세다며? 나랑 해 보자. 지는 놈이 이긴 놈 물지게 한 달 대신 지는 거야.'],
        ['pal', '{pal|이가} 내 소매를 당겼다.', '하지 마. 쟤 작년에 대장간 집 애 이 부러뜨렸어.'],
      ],
      opts: c => base(c, { id: 'wrestle', t: '주먹 말고 씨름으로 하자고 한다', c: '근력', dc: 50, res: (c, ok) => ok
        ? { beats: [['me', '', '주먹은 싫어. 씨름으로 해.'], ['nar', '샅바 대신 허리띠를 잡았다. 버티고 버티다 {bully}의 발이 들렸다. 흙바닥에 등이 닿자 아이들이 와 소리를 질렀다.'], ['bully', '', '…한 달이다. 약속은 지킨다.'], ['nar', '{bully|은는} 정말 한 달 동안 우리 집 물을 길었다. 그 사이에 둘이 제법 친해졌다.']], fx: ['grow:근력', 'bond+5'] }
        : { beats: [['me', '', '씨름으로 해.'], ['nar', '허리띠를 잡자마자 {bully|이가} 다리를 걸었다. 하늘이 한 바퀴 돌았다.'], ['bully', '', '힘만 세면 뭐 해.'], ['nar', '한 달 동안 남의 물지게까지 졌다. 어깨가 단단해졌다.']], fx: ['grow:지속'] } }) },
  ],
};
// 싸우고 돌아온 저녁: 곁에 살아 있는 부모만 나온다(죽은 부모가 머리를 쓸어 주지 않게, 2026-12-15 QA)
function homeAfterFight(c) {
  if (c.mom && c.dad) return '집에 가니 어머니가 코피 자국을 보고 한숨을 쉬었다. 아버지는 아무 말 없이 내 머리를 한 번 쓸었다.';
  if (c.mom) return '집에 가니 어머니가 코피 자국을 보고 한숨을 쉬었다. 말없이 젖은 수건을 건넸다.';
  if (c.dad) return '집에 가니 아버지가 코피 자국을 보더니 아무 말 없이 내 머리를 한 번 쓸었다.';
  return '코피 자국을 혼자 개울물에 씻었다. 아무도 묻지 않았다.';
}
// 첫 싸움의 공통 선택지: 버틴다 · 먼저 친다(성미 급하거나 열 살 넘은 아이) · 배운 걸음으로 피한다(배운 무공이 있으면) · 달아난다(겁 많거나 어린 아이)
function base(c, special) {
  const out = [
    { id: 'hold', t: '끝까지 버틴다', c: '의지', dc: 50, res: (c, ok) => ok
      ? { beats: [['nar', '주먹이 날아왔다. 코피가 터졌지만 물러서지 않았다. 몇 번을 맞고 몇 번을 때렸는지 모른다. {bully|이가} 먼저 숨이 차 주저앉았다.'], ['bully', '', '…너 독하다.'], ['nar', c.H.k === 'cult' ? '그날 저녁 교도 마을 아이들 사이에서 내 자리가 한 칸 올라갔다.' : homeAfterFight(c)]].filter(Boolean), fx: ['grow:의지', 'rel:맞수'], mark: { won: 'hold' } }
      : { beats: [['nar', '버티려 했지만 두 번째 주먹에 주저앉았다. 결국 울음이 터졌다. {bully|이가} 의기양양하게 돌아갔다.'], ['pal', '{pal|이가} 다가와 소매로 내 코피를 닦아 주었다.', '…그래도 너 안 도망갔잖아.']], fx: ['hurt:경상:얼굴'] } },
  ];
  if (c.T.hot || c.age >= 10) out.push({ id: 'first', t: '말 끝나기 전에 먼저 주먹을 날린다', c: '순발', dc: 50, res: (c, ok) => ok
    ? { beats: [['nar', '말이 끝나기도 전에 주먹이 나갔다. {bully}의 턱에 맞았다. 생각보다 손이 아팠다.'], ['bully', '{bully|이가} 턱을 감싸 쥐고 물러섰다.', '너… 너 미쳤어?'], ['nar', '아이들이 길을 비켰다. 그날 밤 주먹이 퉁퉁 부어 숟가락을 못 들었다.']], fx: ['grow:순발', 'rel:맞수'], mark: { won: 'first' } }
    : { beats: [['nar', '먼저 휘두른 주먹이 허공을 갈랐다. {bully|이가} 피하면서 내 다리를 걸었다. 흙바닥에 얼굴부터 박혔다.'], ['bully', '', '덤빌 거면 맞히기라도 하든가.']], fx: ['hurt:경상:얼굴'] } });
  out.push(special);
  if (c.arts) out.push({ id: 'step', t: '배운 걸음으로 피하기만 한다', c: '반응', dc: 50, res: (c, ok) => ok
    ? { beats: [['nar', '배운 걸음대로 발을 옮겼다. 주먹이 세 번 날아오고 세 번 허공을 쳤다. {bully|이가} 씩씩거리다 제풀에 지쳤다.'], ['bully', '', '…피하기만 하는 게 어딨어!'], ['nar', '한 대도 때리지 않았다. 한 대도 맞지 않았다. 그게 이긴 건지는 잘 몰랐다.']], fx: ['grow:반응'], mark: { won: 'step' } }
    : { beats: [['nar', '배운 걸음을 떠올렸지만 다리가 먼저 굳었다. 수업 때와 진짜 주먹은 달랐다. 세 번째 주먹을 피하지 못했다.']], fx: ['hurt:경상:얼굴', 'grow:반응'] } });
  if (c.T.timid || c.age < 10) out.push({ id: 'run', t: '돌아서서 달아난다', res: c => ({ beats: [['nar', '돌아서 뛰었다. 등 뒤로 아이들 웃음소리가 따라왔다.'], ['bully', '', '겁쟁이! 내일도 여기 있을 거다!'], ['nar', '그날 밤 이불을 뒤집어쓰고 내일은 다른 길로 돌아가야겠다고 생각했다. 생각할수록 분했다.']], fx: ['grow:의지'] }) });
  return out;
}

// 동생이 나를 부르는 말: 사내 동생은 형·누나, 계집 동생은 오빠·언니(어린 동생이라 「아」를 붙인다)
const callMe = c => { const kidM = !c.sib || c.sib.sex !== 'f'; return c.sex === 'f' ? (kidM ? '누나' : '언니') : (kidM ? '형아' : '오빠'); };

// ───────────────────────── 마을에 온 무인 ─────────────────────────
// 떠돌이 무인은 누구인가: 늙은 표사 · 떠돌이 여검객 · 술에 전 낭인 · 행각승. 가르치는 말과 떠나는 말이 다르다
const WANDER = {
  old:   { role: '다리를 저는 늙은 표사', sex: 'm', age: [52, 60], arm: '주먹', gear: '지팡이', who: '주먹 쓰는 떠돌이', lesson: '주먹은 팔로 치는 게 아니다. 발바닥에서 올라온다.', why: '표국이 문을 닫았다. 다리가 이래서 받아 주는 데가 없더구나.', bye: '주먹은 남을 치라고 주는 게 아니다. 네 앞을 지키라고 주는 거다.' },
  woman: { role: '떠돌이 여검객', sex: 'f', age: [30, 38], arm: '칼', gear: '칼', who: '칼 든 떠돌이', lesson: '칼은 손목으로 드는 게 아니다. 허리로 든다.', why: '사람 하나를 찾는 중이다. 묻지 마라.', bye: '칼을 쥐었으면 놓을 때를 알아야 한다. 그걸 모르는 놈들이 강호에서 제일 먼저 죽는다.' },
  drunk: { role: '술에 전 낭인', sex: 'm', age: [40, 48], arm: '장법', gear: '술병', who: '술 취한 떠돌이', lesson: '숨을 아래로 내려라. 숨이 위에 있으면 손이 뜬다.', why: '한때는 이름도 있었지. 지금은 술값도 없다.', bye: '나처럼 되지 마라. 아니, 나처럼 되기도 어렵겠지만.' },
  monk:  { role: '행각승', sex: 'm', age: [45, 55], arm: '봉', gear: '봉', who: '떠돌이 중', lesson: '봉은 끝을 쥐는 게 아니다. 가운데를 쥐어야 양끝이 산다.', why: '빈승은 그저 걷는 것이 수행이오.', bye: '나무아미타불. 봉을 들 일이 없기를 빈다.' },
};
G.ACTS.lf_village_master = {
  max: 1,
  ctx(P) {
    const i = I(), Ah = A();
    const keys = Object.keys(WANDER), k = keys[Math.floor(P.R() * keys.length)], W = WANDER[k];
    const m = i.makeNpc(P, '떠돌이 무인', [2, 3], { sex: W.sex });
    m.age = W.age[0] + Math.floor(P.R() * (W.age[1] - W.age[0] + 1)); m.born = P.year - m.age; m.title = W.role;
    i.meet(P, m, '아는 사람');
    const dad = Ah.kin(P, '아버지'), mom = Ah.kin(P, '어머니');
    return { age: P.age, sex: P.sex, k, W, T: Ah.temper(P), dad, mom, bone: apt(P, '근골'), wit: apt(P, '오성'), kind: st(P, '성품'), sharp: st(P, '수읽기'),
      poor: (P.wealth || 0) < 20, cast: { man: m, dad, mom }, label: { man: W.role, dad: '아버지', mom: '어머니', arm: W.arm, gear: W.gear, who: W.who } };
  },
  happen: [
    { id: 'watch', title: '마을에 온 무인', main: 'man', gist: '{man|이가} 공터에서 아이들에게 {arm} 쓰는 법을 보여 주었다.',
      w: c => 3,
      open: c => [
        ['nar', '비가 그치지 않아 {man} 하나가 마을 사랑방에 사흘째 묵었다. 밥값 대신이라며 공터에서 아이들에게 {arm} 쓰는 법을 보여 주었다.'],
        ['man', '', c.W.lesson],
        ['nar', '아이들은 금세 시들해져 흩어졌다. 나는 해가 질 때까지 울타리에 매달려 있었다.'],
        ['man', '{man|이가} 짐을 챙기다 나를 돌아보았다.', '너는 집에 안 가냐?'],
      ],
      opts: c => teachOpts(c) },
    { id: 'food', title: '마을에 온 무인', main: 'man', gist: '어머니 심부름으로 사랑방에 밥을 날랐다.',
      w: c => (c.mom ? 2 : 0),
      open: c => [
        ['mom', '{mom|이가} 주먹밥을 싼 보자기를 내 손에 쥐여 주었다.', '사랑방 손님한테 갖다 드려라. 객지에서 비 맞고 굶으면 병난다.'],
        ['nar', '사랑방 문을 여니 {man|이가} {gear|을를} 닦다 말고 고개를 들었다.'],
        ['man', '', c.k === 'monk' ? '시주에 감사하오. 어머님께도 그리 전해 다오.' : '…네 어머니가 보냈냐. 고맙다고 전해라.'],
        ['nar', '보자기를 내려놓고도 나는 문간에서 발을 떼지 못했다. 벽에 기대 둔 {gear}에서 눈이 떨어지지 않았다.'],
      ],
      opts: c => teachOpts(c).concat([{ id: 'ask', t: '어디서 왔는지 여쭌다', c: '수읽기', dc: 45, res: (c, ok) => ok
        ? { beats: [['me', '', `${c.k === 'monk' ? '스님' : c.W.sex === 'f' ? '아주머니' : '아저씨'}는 어디서 오셨어요?`], ['man', '{man|이가} 한참 창밖 빗줄기를 보았다.', c.W.why], ['nar', '그 말을 하는 얼굴이 처음으로 늙어 보였다. 그날 밤 나는 강호라는 곳이 어떤 데인지 오래 생각했다.']], fx: ['bond+6', 'grow:이해'] }
        : { beats: [['me', '', '어디서 오셨어요?'], ['man', '', '어린 게 묻는 것도 많다. 가 봐라.'], ['nar', '문이 닫혔다. 빗소리만 남았다.']], fx: [] } }]) },
    { id: 'copy', title: '마을에 온 무인', main: 'man', gist: '{man}의 동작을 몰래 흉내 내다 들켰다.',
      w: c => (c.wit >= 65 ? 3 : 0),
      open: c => [
        ['nar', '헛간 뒤에서 낮에 본 동작을 몇 번이고 따라 했다. 셋째 번에 발과 손이 처음으로 한꺼번에 나갔다.'],
        ['man', '등 뒤에서 낮은 목소리가 들렸다.', '그거, 누가 가르쳐 줬냐.'],
        ['me', '돌아보니 {man|이가} 팔짱을 끼고 서 있었다.', '…낮에 보여 주신 거요.'],
        ['man', '', '한 번 보고? 다시 해 봐라. 이번엔 숨까지 같이.'],
      ],
      opts: c => [{ id: 'show', t: '흉내 낸 동작을 처음부터 다시 해 보인다', c: '자질:오성', dc: 55, res: (c, ok) => ok
        ? { beats: [['nar', '숨을 내리고 다시 했다. 이번엔 발바닥이 땅을 밀어 올리는 게 느껴졌다.'], ['man', '{man|이가} 한참 말이 없었다.', '…사흘 남았다. 새벽마다 여기로 와라.'], ['nar', '사흘이 열흘이 됐다. {man|은는} 비가 그친 뒤에도 한참을 더 묵었다.']], fx: ['art:삼류', 'rel:스승'], mark: { taught: true } }
        : { beats: [['nar', '숨까지 맞추려니 이번엔 손이 따로 놀았다.'], ['man', '', '눈은 좋은데 몸이 아직이구나. 몸이 따라오면 그때 누구한테든 다시 배워라.'], ['nar', '{man|은는} 이튿날 마을을 떠났다. 헛간 뒤 그 자리에서 나는 한 해 내내 같은 동작을 했다.']], fx: ['grow:이해'] } }]
        .concat(teachOpts(c).filter(o => o.id !== 'beg')) },
    { id: 'strong', title: '마을에 온 무인', main: 'man', gist: '{man|이가} 내가 물동이를 나르는 것을 눈여겨보았다.',
      w: c => (c.bone >= 65 ? 3 : 0),
      open: c => [
        ['nar', '우물에서 물동이 둘을 양손에 들고 오는데 {man|이가} 사랑방 툇마루에서 나를 불렀다.'],
        ['man', '', '거기, 동이 내려놓고 이리 와 봐라.'],
        ['nar', '{man|이가} 내 손목과 어깨를 차례로 쥐어 보더니 눈을 가늘게 떴다.'],
        ['man', '', c.k === 'monk' ? '뼈가 곧구나. 이 마을에 무관은 있느냐?' : '뼈가 좋구나. 이런 촌에서 썩기 아깝다.'],
      ],
      opts: c => teachOpts(c) },
    { id: 'parent', title: '마을에 온 무인', main: 'man', gist: '아버지가 떠돌이 무인 근처에 가지 말라 했다.',
      w: c => (c.dad && c.poor ? 2 : 0),
      open: c => [
        ['nar', '사랑방 손님이 {arm|을를} 쓴다는 소문이 돌자 아이들이 몰려갔다. 나도 따라나서는데 {dad|이가} 문간을 막았다.'],
        ['dad', '', c => `거기 가지 마라. ${c.W.who} 따라다니면 팔자 사나워진다.`],
        ['me', '', '구경만 할게요.'],
        ['dad', '', '구경이 따라다니는 거다. 들어가서 새끼나 꼬아라.'],
      ],
      opts: c => [
        { id: 'obey', t: '아버지 말대로 집에 남는다', res: c => ({ beats: [['nar', '새끼를 꼬았다. 담 너머로 아이들의 함성이 들릴 때마다 손이 멈췄다.'], ['dad', '저녁에 {dad|이가} 내가 꼰 새끼를 들어 보았다.', '…잘 꼬았다. 내일 장에 내다 팔자.'], ['nar', '{man|은는} 이틀 뒤 떠났다. 아버지 말이 틀렸는지 맞았는지는 오래 알지 못했다.']], fx: ['grow:지속'], mark: { obey: true } }) },
        { id: 'sneak', t: '밤에 몰래 사랑방으로 간다', c: '순발', dc: 50, res: (c, ok) => ok
          ? { beats: [['nar', '아버지가 코를 골 때 몰래 나왔다. 사랑방 앞 마당에서 {man|이가} 혼자 {arm|을를} 쓰고 있었다.'], ['man', '', '이 밤에 웬 녀석이냐. …아비 몰래 왔구나.'], ['me', '', '구경만 할게요.'], ['man', '', '구경은 낮에도 할 수 있다. 밤에 온 놈은 배우러 온 거지. 이리 와라.']], fx: ['art:삼류', 'rel:스승'], mark: { taught: true } }
          : { beats: [['nar', '문지방을 넘다 요강을 찼다. 아버지가 벌떡 일어났다.'], ['dad', '', '이 녀석이!'], ['nar', '그날 밤 종아리를 맞았다. {man|은는} 이튿날 마을을 떠났다.']], fx: ['hurt:경상:종아리'] } },
      ] },
  ],
};
// 무인에게 배우기를 청하는 길: 조른다(뼈) · 심부름하며 곁에 붙는다(성품)
function teachOpts(c) {
  return [
    { id: 'beg', t: '가르쳐 달라고 조른다', c: '자질:근골', dc: 55, res: (c, ok) => ok
      ? { beats: [['me', '', '저도 가르쳐 주세요. 뭐든 할게요.'], ['man', '{man|이가} 내 손목을 잡아 보더니 눈을 빛냈다.', c.k === 'drunk' ? '…술 한 병. 아니, 됐다. 뼈가 좋으니 공짜로 해 주마.' : '뼈가 좋구나. 비 그칠 때까지만이다.'], ['nar', '{man|은는} 마을을 떠나기 전까지 {arm} 쓰는 법을 가르쳐 주었다. 떠나는 날 아침 한마디를 남겼다.'], ['man', '', c.W.bye]], fx: ['art:삼류', 'rel:스승'], mark: { taught: true } }
      : { beats: [['me', '', '저도 가르쳐 주세요.'], ['man', '{man|이가} 내 손목을 잡아 보다 놓았다.', '네 뼈로는 고생만 한다. 다른 걸 해라.'], ['nar', '그 말이 오래 귀에 남았다. 분해서 그해 겨울 내내 혼자 본 대로 흉내를 냈다.']], fx: ['grow:의지'] } },
    { id: 'serve', t: '말 대신 물 긷고 땔감 나르며 곁에 붙는다', c: '성품', dc: 50, res: (c, ok) => ok
      ? { beats: [['nar', '사흘 내내 사랑방 물독을 채우고 땔감을 날랐다. 넷째 날 아침 {man|이가} 툇마루에서 나를 불렀다.'], ['man', '', '말로 조르는 놈은 많아도 물 긷는 놈은 처음이다. 와라, 한 가지만 가르쳐 주마.'], ['man', '{man|이가} 떠나는 날 내 어깨를 두드렸다.', c.W.bye]], fx: ['art:삼류', 'rel:스승'], mark: { taught: true } }
      : { beats: [['nar', '사흘 내내 물을 길었다. {man|은는} 고맙다는 말만 하고 끝내 아무것도 가르치지 않았다.'], ['man', '떠나는 날 {man|이가} 엽전 두 닢을 내 손에 쥐여 주었다.', '수고했다. 엿이나 사 먹어라.'], ['nar', '엽전은 끝내 쓰지 못했다.']], fx: ['bond+6'] } },
  ];
}
})(typeof window !== 'undefined' ? window : globalThis);
