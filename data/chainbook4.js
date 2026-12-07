// 연계 이야기 4묶음(2026-12-07, 점검표 T3): 표행 장거리 호송, 사문의 밀명. 형식은 data/chainbook.js 머리말.
// 시작은 G.CHAIN_OFFERS(engine/chain.js C.offers가 기회 목록에 하나 얹는다).
// 표행의 관습은 장르 공통의 것만 쓴다: 표기(鏢旗)를 높이 거는 위무표와 반쯤 내려 예를 갖추는 인의표, 큰 도적 앞에서 깃발을 거두고 몰래 지나가는 일,
// 쟁자수(趟子手)가 앞장서 「합오(合吾)」 하고 길을 트는 소리, 산채에 먼저 예물을 들고 인사하는 배산두(拜山頭), 녹림과는 칼보다 말로 먼저 푸는 길의 법도.
(function (G) {
const CH = G.CHAINS = G.CHAINS || {};
const pick = (P, l) => l[Math.floor(P.R() * l.length)];
const BAND = P => [Math.max(1, P.realm - 1), Math.max(1, P.realm + 1)];

// ---------- 표행 장거리 호송 ----------
// 천 리 길. 깃발을 어떻게 걸지(위무·인의·몰래)가 길 위의 만남을 바꾼다. 고개의 산채, 객잔의 밤, 나루의 검문, 다른 표국, 마지막 고개의 매복
const CARGO = [
  { k: '은표', what: '은자 삼천 냥', who: '산서 표호(票號)의 장궤', pay: 120, men: 8, fd: [0, 1] },
  { k: '물표', what: '비단과 약재 마흔 바리', who: '강남 상단의 행수', pay: 90, men: 8, fd: [0, 1] },
  { k: '인신표', what: '귀한 집안의 어린 도련님', who: '도련님 집안의 늙은 집사', pay: 200, men: 10, fd: [0, 1] },
];
CH.longhaul = {
  n: '천 리 표행', first: 'flag', late: '날짜를 넘겼다. 의뢰인은 다른 표국에 짐을 넘겼다고 한다.', lateQuit: true,
  init(P, S, i) {
    const c = CARGO[Math.floor(P.R() * CARGO.length)];
    Object.assign(S.v, { cargo: c.what, ck: c.k, client: c.who, pay: c.pay * (1 + Math.max(0, P.realm - 1) * 0.6), men: c.men, lost: 0, honor: 0, unit: 10 + Math.floor(P.R() * 6) });
    S.v.lair = pick(P, ['흑풍채', '청룡채', '쌍두채', '와호채', '백골채']);
    S.v.rivalHouse = pick(P, ['만통표국', '진원표국', '장풍표국', '사해표국']);
    S.v.mole = P.R() < 0.45 ? 1 : 0;
    S.n.chief = i.makeNpc(P, `${S.v.lair}의 채주`, c.fd);
    S.n.rival = i.makeNpc(P, `${S.v.rivalHouse}의 표두`, [-1, 0]);
    S.n.boss = i.makeNpc(P, '매복한 자들의 우두머리', [0, 1]);
    S.until = P.year * 12 + (P.month || 1) + 14;
  },
  steps: {
    flag: { title: '깃발', s: ['표국 마당에 짐이 쌓였다. {client:이} 장부를 덮으며 말했다. "{cargo}입니다. 천 리 길이오." 총표두가 나를 불러 이번 길의 표두를 맡겼다. 이제 깃발을 어떻게 걸지 정해야 한다.'],
      read: ['길에 산채가 셋은 있다고 한다.', '첫 고개의 {lair:은} 깃발을 보고 덤빌지 말지를 정한다고 들었다.', (P, S) => S.v.mole ? '짐꾼 가운데 하나가 짐 무게를 자꾸 묻는다. 그 사람을 눈여겨봐야겠다.' : '이번 일행은 다들 오래 함께한 사람들이다. 안에서 샐 일은 없다.'],
      ch: [
        { t: '위무표(威武鏢)로 깃발을 높이 건다', h: ['이름은 날 것 같다. 덤비는 놈도 많을 것 같다', '표국 이름이 길에 퍼진다. 산채들은 칼로 답할 것이다'], ok: { t: '표기를 장대 끝까지 올렸다. 쟁자수가 길 앞에서 "합오!" 하고 목청을 뽑았다.', set: { flag: 'wu' }, go: 'pass', wait: 1 } },
        { t: '인의표(仁義鏢)로 깃발을 반쯤 내린다', h: ['예를 갖추면 말이 통할 것 같다', '산채와 말로 풀기가 쉬워진다. 얕보는 자도 있다'], ok: { t: '깃발을 반만 올렸다. 지나는 길의 주인에게 예를 갖추겠다는 뜻이다.', set: { flag: 'ren' }, go: 'pass', wait: 1 } },
        { t: '깃발을 거두고 장사치 행렬처럼 간다', c: '지략', dc: 50, h: ['들키지 않으면 조용히 갈 것 같다', '통하면 길의 만남이 줄어든다. 들키면 표국 체면이 깎인다'], ok: { t: '깃발을 짐 밑에 감추고 표사들에게 장사치 옷을 입혔다.', set: { flag: 'hide' }, go: 'inn', wait: 2 }, bad: { t: '장사치 옷이 어색했다. 첫 객잔에서부터 "표국 사람들 아니오?" 소리를 들었다.', set: { flag: 'ren' }, go: 'pass', wait: 1 } },
      ] },
    pass: { title: '첫 고개', s: (P, S) => S.v.flag === 'wu' ? '! 고갯마루에 {lair}의 졸개들이 줄지어 섰다. 높이 건 우리 깃발을 보고 칼을 뽑아 든다.' : '고갯마루 아래에서 {lair}의 졸개 둘이 길을 막았다. "어느 표국이오. 산채에 인사는 하고 지나가시오."',
      read: ['저쪽은 서른 남짓이다.', '채주는 칼보다 체면을 따지는 사람이라고 한다.', '{chief:은} 예물만 받으면 길을 연다. 다만 위무표를 건 표국은 반드시 친다.'],
      ch: [
        { t: '예물을 들고 산채에 인사한다(배산두)', need: (P, S) => S.v.flag !== 'wu', c: '성품', dc: 45, h: ['예를 갖추면 길이 열릴 것 같다', '통하면 길이 열리고 다음에도 이 길이 편하다. 예물값이 든다'], ok: { t: '채주에게 술 두 동이와 은자를 올렸다. "인의를 아는 표국이구려." {chief:이} 화살 하나를 꺾어 통행패로 내주었다.', fx: ['wealth-15'], set: { honor: 1 }, go: 'inn', wait: 1 }, bad: { t: '채주가 예물이 적다며 웃었다. 그래도 칼은 뽑지 않았다. 갑절을 내고 지나갔다.', fx: ['wealth-30'], go: 'inn', wait: 1 } },
        { t: '정면으로 뚫는다', squad: { role: '{lair}의 졸개', men: (P, S) => S.v.flag === 'wu' ? 14 : 10, band: P => [Math.max(0, P.realm - 2), Math.max(1, P.realm - 1)] }, h: ['이기면 길은 열릴 것 같다', '이기면 이름이 나고 길이 열린다. 지면 짐을 잃는다'], ok: { t: '졸개들이 산으로 흩어졌다. 표사들이 깃발을 다시 세웠다.', fx: ['fame+60'], go: 'inn', wait: 1 }, bad: { t: '짐 몇 바리를 빼앗겼다. 겨우 고개를 넘었다.', set: { lost: 1 }, go: 'inn', wait: 1 } },
        { t: '채주에게 일대일 겨루기를 청한다', fight: { use: 'chief' }, h: ['이기면 산채가 길을 열 것 같다', '이기면 길이 열리고 채주와 안면을 튼다. 지면 통행세를 크게 낸다'], ok: { t: '{chief:이} 칼을 거두고 크게 웃었다. "오늘 길은 그대 것이오."', fx: ['fame+80'], set: { honor: 1 }, go: 'inn', wait: 1 }, bad: { t: '통행세로 짐 한 바리를 내주었다.', set: { lost: 1 }, go: 'inn', wait: 1 } },
      ] },
    inn: { title: '객잔의 밤', s: ['길을 떠난 지 보름째, 관도 옆 객잔에 짐을 풀었다. 수레를 마당 한가운데 모으고 표사들을 셋씩 나눠 세웠다.'],
      read: ['밤이 길 것 같다.', (P, S) => S.v.mole ? '짐꾼 하나가 저녁 내내 마구간 쪽을 들락거렸다.' : '객잔 주인이 손님들 얼굴을 유난히 살핀다. 장사꾼 눈이다.', (P, S) => S.v.mole ? '짐꾼 하나가 안에서 길을 흘리고 있다. 오늘 밤 짐 하나를 빼돌려 담 너머로 넘길 셈이다.' : '오늘 밤은 아무 일도 없다.'],
      ch: [
        { t: '밤새 수레 곁을 지킨다', c: '의지', dc: 50, h: ['버티면 무슨 일이든 막을 것 같다', '통하면 짐을 지킨다. 다음 날 몸이 무겁다'], ok: { t: (P, S) => S.v.mole ? '새벽 삼경, 짐꾼 하나가 수레 밧줄을 푸는 것을 붙잡았다. 품에서 다음 고개의 약도가 나왔다.' : '밤새 아무 일도 없었다. 새벽에 표사들이 교대를 서며 고개를 숙였다.', set: { mole: 0, known: 1 }, go: 'river', wait: 1 }, bad: { t: (P, S) => S.v.mole ? '깜빡 졸았다. 아침에 짐 한 바리와 짐꾼 하나가 사라지고 없었다.' : '깜빡 졸았다. 다행히 아무 일도 없었다.', fxFn: (P, S) => S.v.mole ? [] : [], set: (P, S) => S.v.mole ? { lost: S.v.lost + 1 } : {}, go: 'river', wait: 1 } },
        { t: '귀한 짐을 허름한 수레로 옮겨 둔다', c: '지략', dc: 55, h: ['바꿔 두면 털려도 덜 잃을 것 같다', '통하면 짐을 노리는 자가 헛물을 켠다'], ok: { t: '밤중에 누군가 맨 앞 수레를 뒤졌다. 빈 궤짝만 뒤지고 달아났다.', set: { decoy: 1 }, go: 'river', wait: 1 }, bad: { t: '옮기다 짐이 엇갈렸다. 아침에 짐을 맞추느라 반나절을 썼다.', go: 'river', wait: 1 } },
        { t: '푹 잔다', h: ['', (P, S) => S.v.mole ? '짐 하나를 잃는다' : '아무 일도 없다'], ok: { t: (P, S) => S.v.mole ? '아침에 짐 한 바리와 짐꾼 하나가 사라지고 없었다.' : '푹 잤다. 몸이 가벼웠다.', set: (P, S) => S.v.mole ? { lost: S.v.lost + 1 } : {}, go: 'river', wait: 1 } },
      ] },
    river: { title: '나루', s: ['큰 강 나루에 닿았다. 관부의 검문소가 길을 막고 짐을 하나하나 뜯어보겠다 한다. 검문 군관이 손바닥을 비비며 웃었다. "천 리 길 짐이면 검사가 오래 걸리겠소."'],
      read: ['돈을 바라는 눈치다.', '검문 군관은 위에서 내려온 명이 아니라 제 주머니를 채우는 중이다.', '군관 뒤에 다른 표국 사람이 서 있다. 우리를 붙잡아 두라고 돈을 먹였다.'],
      ch: [
        { t: '찻값을 쥐여 준다', h: ['돈이면 금방 지나갈 것 같다', '돈이 든다. 이틀을 번다'], ok: { t: '은자 몇 냥을 소매에 넣어 주었다. 짐은 뜯기지 않았다.', fx: ['wealth-10'], go: 'rival', wait: 1 } },
        { t: '표국 문서와 관인을 내밀고 버틴다', c: '학식', dc: 55, h: ['문서가 맞으면 버틸 수 있을 것 같다', '통하면 돈 없이 지나간다. 아니면 사흘을 붙잡힌다'], ok: { t: '문서의 관인을 보더니 군관의 얼굴이 굳었다. 짐을 그대로 통과시켰다.', go: 'rival', wait: 1 }, bad: { t: '사흘을 붙잡혔다. 결국 찻값도 냈다.', fx: ['wealth-15'], go: 'rival', wait: 2 } },
        { t: '밤에 아래쪽 여울로 건넌다', c: '순발', dc: 55, h: ['몰래 건너면 돈도 시간도 아낄 것 같다', '통하면 하루를 번다. 아니면 짐이 물에 젖는다'], ok: { t: '사공을 사서 밤 여울을 건넜다. 새벽에 강 건너에서 깃발을 다시 올렸다.', go: 'rival', wait: 1 }, bad: { t: '여울에서 수레 하나가 물살에 넘어갔다.', set: (P, S) => ({ lost: S.v.lost + 1 }), go: 'rival', wait: 1 } },
      ] },
    rival: { title: '다른 표국', s: ['좁은 산길에서 {rivalHouse}의 행렬과 마주쳤다. {rival:이} 말 위에서 우리 깃발을 내려다보았다. "이 길은 대대로 우리 몫이오. 깃발을 내리고 비켜서시오." 양쪽 표사들이 손잡이에 손을 얹었다.'],
      read: ['저쪽이 나루에서 우리를 붙잡아 두려 했던 것 같다.', '저쪽 표두는 의뢰인들 앞에서 체면을 세우고 싶어 한다.', '{rival:은} 싸움을 바라지 않는다. 말 한마디로 물러설 자리를 주면 비킨다.'],
      ch: [
        { t: '표두끼리 겨뤄 길을 정하자 한다', fight: { use: 'rival', spar: true }, h: ['이기면 길이 우리 것일 것 같다', '이기면 길과 이름을 얻는다. 지면 깃발을 내려야 한다'], ok: { t: '{rival:이} 말에서 내려 포권했다. 그쪽 행렬이 길가로 비켜섰다.', fx: ['fame+80'], set: { honor: 1 }, go: 'last', wait: 1 }, bad: { t: '깃발을 내리고 길을 비켰다. 표사들이 고개를 숙였다.', fx: ['fame-40'], go: 'last', wait: 1 } },
        { t: '"길은 넓습니다. 함께 갑시다" 하고 앞자리를 내준다', c: '풍모', dc: 50, h: ['물러설 자리를 주면 풀릴 것 같다', '통하면 저쪽과 안면을 트고 마지막 고개를 함께 넘는다'], ok: { t: '{rival:이} 머쓱하게 웃었다. 두 행렬이 나란히 고개를 넘기로 했다.', set: { ally: 1 }, go: 'last', wait: 1 }, bad: { t: '{rival:은} 비웃고 앞서 갔다. 하루를 기다렸다 뒤따랐다.', go: 'last', wait: 1 } },
      ] },
    last: { title: '마지막 고개', major: true, s: (P, S) => S.v.known ? '약도에 적혀 있던 그 고개다. 미리 표사 넷을 능선으로 올려 보냈다.' : S.v.flag === 'hide' ? '목적지까지 사흘. 고개 아래 주막 주인이 장사치 행렬치고 수레가 무겁다고 중얼거렸다.' : '! 마지막 고개에서 화살이 날아왔다. 덤불 속에서 복면들이 일어섰다.',
      read: ['저쪽은 처음부터 이 고개를 골랐다.', '{boss:은} 돈 받고 온 자다. 짐보다 표두의 목을 노린다.', (P, S) => S.v.decoy ? '저쪽은 맨 앞 수레만 노린다. 그 수레는 비어 있다.' : '저쪽은 맨 앞 수레를 노린다. 진짜 짐이 거기 있다.'],
      ch: [
        { t: '표사들을 이끌고 맞선다', squad: { role: '복면 무리', men: (P, S) => Math.round(S.v.men * (S.v.known ? 0.6 : S.v.ally ? 0.7 : 1)), band: BAND }, h: ['이기면 끝까지 갈 것 같다', '이기면 짐을 지킨다. 지면 짐을 잃는다'], ok: { t: '복면들이 물러났다. 뒤에서 {boss:이} 홀로 남아 칼을 뽑았다.', go: 'boss', wait: 0 }, bad: { t: '수레 둘이 넘어갔다. 복면들 뒤에서 {boss:이} 걸어 나왔다.', set: (P, S) => ({ lost: S.v.lost + (S.v.decoy ? 0 : 1) }), go: 'boss', wait: 0 } },
        { t: '우두머리부터 노린다', fight: { use: 'boss', lethal: true }, h: ['우두머리를 꺾으면 무리가 흩어질 것 같다', '이기면 싸움이 단번에 끝난다. 지면 크게 다치고 짐을 잃는다'], ok: { t: '{boss:이} 쓰러지자 복면들이 사방으로 흩어졌다.', fx: ['fame+100'], go: 'arrive', wait: 1 }, bad: { t: '{boss:이} 수레 하나를 끌고 사라졌다.', set: (P, S) => ({ lost: S.v.lost + 1 }), go: 'arrive', wait: 1 } },
      ] },
    boss: { title: '우두머리', s: '{boss:이} 앞을 막았다. "짐은 두고 가도 좋다. 표두의 목만 내놓아라."',
      ch: [
        { t: '맞선다', fight: { use: 'boss', lethal: true }, h: ['이 자를 넘어야 끝난다', '이기면 끝난다. 지면 짐과 목숨이 위태롭다'], ok: { t: '{boss:이} 무릎을 꿇었다. 품에서 나온 서찰에 {rivalHouse}의 인장이 찍혀 있었다.', set: { proof: 1 }, go: 'arrive', wait: 1 }, bad: { t: '{boss:이} 수레 하나를 끌고 사라졌다.', set: (P, S) => ({ lost: S.v.lost + 1 }), go: 'arrive', wait: 1 } },
      ] },
    arrive: { title: '천 리 끝', s: (P, S) => S.v.lost >= 3 ? '목적지에 닿았지만 짐의 절반이 없다. {client:은} 장부를 덮고 한숨을 쉬었다.' : S.v.lost ? '먼지투성이로 닿았다. 잃은 짐이 있지만 {cargo}의 대부분은 지켰다.' : '{cargo:이} 하나도 빠짐없이 닿았다. 성문 앞에서 쟁자수가 마지막으로 "합오!" 하고 외쳤다.',
      ch: [
        { t: '보수를 받고 표국으로 돌아간다', ok: { run(P, S, i) { const v = Math.round(S.v.pay * (S.v.lost >= 3 ? 0.2 : S.v.lost ? 0.6 : 1)); P.wealth += v; i.say(P, `보수 ${i.money(v)}을 받았다.`, 'ok'); S.v.done = S.v.lost < 3 ? 1 : 0; },
          fxFn: (P, S) => S.v.lost >= 3 ? ['fame-50'] : [`fame+${S.v.lost ? 120 : 250}`, S.v.honor ? 'align+3' : 'real+20', 'merit+10'], end: { t: (P, S) => S.v.proof ? '돌아와 {rivalHouse}의 인장이 찍힌 서찰을 총표두 앞에 내놓았다. 그 뒤로 그 표국은 이 길에 발을 들이지 못했다.' : '천 리 표행은 그렇게 끝났다.' } } },
        { t: '{rivalHouse}의 짓을 관아에 고발한다', need: (P, S) => !!S.v.proof, c: '학식', dc: 55, h: ['증거가 있으면 저쪽을 무너뜨릴 것 같다', '통하면 저쪽 표국이 문을 닫는다. 원한이 남는다'], ok: { t: '서찰 한 장으로 {rivalHouse}의 표두들이 줄줄이 끌려갔다.', fxFn: (P, S) => [`wealth+${Math.round(S.v.pay)}`, 'fame+300', 'merit+15'], end: { t: '천 리 표행은 다른 표국 하나를 무너뜨리고 끝났다.' } }, bad: { t: '관아는 서찰을 받아만 두었다.', fxFn: (P, S) => [`wealth+${Math.round(S.v.pay * 0.8)}`, 'fame+100'], end: { t: '천 리 표행은 그렇게 끝났다.' } } },
      ] },
  },
  onEnd(P, S, i, o) {
    if (o.quit || !S.v.done) return;
    P.deeds = P.deeds || {}; P.deeds.표행 = (P.deeds.표행 || 0) + 3;
    if (S.v.honor && S.n.chief && P.R() < 0.5) { S.n.chief.known = true; i.meet(P, S.n.chief, '벗'); i.say(P, `${i.J(S.n.chief.name, '이가')} 다음에도 그 고개를 지날 때면 들르라 했다. 녹림에 아는 얼굴이 생겼다.`, 'muted'); }
  },
};

// ---------- 사문의 밀명 ----------
// 반년 전 산을 내려간 사형이 사문 구결 한 권을 지닌 채 소식이 끊겼다. 진실은 셋 가운데 하나: 넘어갔다(배신), 붙잡혔다, 죽었다
CH.sect_mission = {
  n: '사문의 밀명', first: 'order', late: '너무 늦었다. 다른 제자가 먼저 돌아와 일을 매듭지었다고 한다.', lateQuit: true,
  init(P, S, i) {
    const f = P.member && i.facDef(P.member.fid);
    S.v.sect = f ? f.n : '사문';
    const rv = (G.FACTIONS || []).filter(x => x.id !== (f && f.id) && i.factionAlive(P, x.id) && ['sect', 'clan', 'demon', 'shadow'].includes(x.lad) && (x.t !== (f && f.t) || x.lad !== 'sect'));
    const r = rv.length ? rv[Math.floor(P.R() * rv.length)] : null;
    S.v.rival = r ? r.n : '흑도의 무리'; S.v.rivalFid = r ? r.id : null;
    S.n.bro = i.makeNpc(P, `${S.v.sect}의 사형`, [0, 1]); S.n.bro.org = S.v.sect;
    S.n.hunter = i.makeNpc(P, `${S.v.rival}의 고수`, [0, 1]); S.n.hunter.org = S.v.rival; if (r) S.n.hunter.fid = r.id;
    const x = P.R(); S.v.truth = x < 0.4 ? 'turned' : x < 0.8 ? 'held' : 'dead';
    S.v.town = pick(P, ['남창', '양양', '허창', '여주', '형주', '구강']);
    S.until = P.year * 12 + (P.month || 1) + 12;
  },
  steps: {
    order: { title: '장로의 밀명', s: ['밤늦게 장로가 처소로 나를 불렀다. 등잔 하나만 켜 두었다. "{bro:이} 반년 전 산을 내려가 소식이 끊겼다. 지니고 간 것이 사문 구결 한 권이다. 이 일은 장문인과 나, 그리고 너만 안다."'],
      read: ['장로가 무언가 다 말하지 않은 것 같다.', '사형이 내려가기 전 장로와 크게 다퉜다는 말을 들은 적이 있다.', '장로는 사형이 넘어갔다고 믿고 있다. 그래서 다른 제자가 아니라 나를 부른 것이다.'],
      ch: [
        { t: '혼자 조용히 내려간다', h: ['혼자면 들키지 않을 것 같다', '눈에 띄지 않는다. 혼자 감당해야 한다'], ok: { t: '이튿날 새벽, 아무에게도 말하지 않고 산을 내려갔다.', set: { alone: 1 }, go: 'trail', wait: 1 } },
        { t: '믿을 만한 사제 하나를 데려간다', h: ['둘이면 든든할 것 같다', '손이 하나 는다. 말이 샐 수도 있다'], ok: { t: '사제 하나에게만 귀띔했다. 그가 말없이 칼을 챙겼다.', fx: ['unit+1'], go: 'trail', wait: 1 } },
      ] },
    trail: { title: '마지막 자취', s: ['{town}. 사형이 마지막으로 편지를 부친 고을이다. 장터는 북적이고 객잔은 셋이다.'],
      read: ['사형은 객잔보다 찻집을 좋아했다.', '{rival} 사람들도 이 고을에서 누군가를 찾고 있다.', (P, S) => S.v.truth === 'turned' ? '사형은 석 달 전 {rival} 사람과 찻집에서 자주 만났다. 웃는 얼굴이었다고 한다.' : S.v.truth === 'held' ? '사형은 석 달 전 밤에 끌려갔다. 끌고 간 자들의 옷에 {rival}의 표식이 있었다.' : '사형은 석 달 전 강가에서 쓰러진 채 발견됐다. 마을 사람들이 묻어 주었다.'],
      ch: [
        { t: '찻집과 객잔을 돌며 묻는다', c: '수읽기', dc: 55, h: ['물으면 자취가 나올 것 같다', '통하면 사형의 행방을 안다. 아니면 쫓는 자들 눈에 띈다'], ok: { t: (P, S) => S.v.truth === 'dead' ? '찻집 노파가 말끝을 흐리다 강가 무덤 이야기를 꺼냈다.' : '찻집 노파가 사형의 얼굴을 기억했다. "그 젊은이, {rival} 사람들과 함께 북쪽 장원으로 갔지."', set: { lead: 1 }, go: 'rival', wait: 1 }, bad: { t: '묻고 다니는 사이 누군가 나를 따라붙었다.', go: 'rival', wait: 0 } },
        { t: '사형만 아는 표식을 남겨 둔다', c: '지략', dc: 50, h: ['사형이 살아 있으면 답이 올 것 같다', (P, S) => S.v.truth === 'dead' ? '답은 오지 않는다' : '통하면 사형 쪽에서 먼저 기별이 온다']
          , ok: { t: (P, S) => S.v.truth === 'dead' ? '사흘을 기다렸다. 표식은 그대로였다.' : '이틀 뒤 표식 곁에 다른 표식이 새겨져 있었다. 사형의 손버릇이다.', set: (P, S) => S.v.truth === 'dead' ? {} : { lead: 1, signal: 1 }, go: 'rival', wait: 1 }, bad: { t: '표식은 그대로였다.', go: 'rival', wait: 1 } },
      ] },
    rival: { title: '같은 것을 찾는 자', major: true, s: ['객잔 뒷마당에서 {hunter:이} 길을 막았다. "{sect} 사람이로군. 그 구결은 이제 주인이 바뀌었다. 돌아가라."'],
      read: ['저자는 나보다 먼저 이 고을에 왔다.', '저자도 구결을 손에 넣지 못했다. 그래서 초조하다.', (P, S) => S.v.truth === 'held' ? '사형은 저쪽 장원 지하에 있다. 저자는 사형이 구결을 숨긴 곳을 털어놓지 않아 애가 탄다.' : S.v.truth === 'turned' ? '사형은 저쪽과 값을 흥정하고 있다. 저자는 값을 깎으러 왔다.' : '저자는 사형이 죽은 줄 모른다.'],
      ch: [
        { t: '칼로 답한다', fight: { use: 'hunter', lethal: true }, h: ['이기면 길이 열릴 것 같다', '이기면 저쪽 장원의 위치를 캔다. 지면 크게 다친다'], ok: { t: '{hunter:이} 무릎을 꿇었다. 장원의 위치와 지하 감옥 이야기가 나왔다.', set: { lead: 1 }, go: 'found', wait: 1 }, bad: { t: '{hunter}에게 밀렸다. 그래도 그가 돌아가는 길을 몰래 밟았다.', go: 'found', wait: 1 } },
        { t: '구결은 이미 사문에 돌아갔다고 속인다', c: '지략', dc: 60, h: ['속으면 저쪽이 손을 뗄 것 같다', '통하면 싸우지 않고 저쪽을 물린다'], ok: { t: '{hunter}의 얼굴이 일그러졌다. 그날 밤 그쪽 사람들이 고을을 떠났다.', set: { fooled: 1 }, go: 'found', wait: 1 }, bad: { t: '{hunter:이} 비웃었다. "그럼 너는 왜 여기 있느냐." 칼끝이 올라왔다.', go: 'rival2', wait: 0 } },
      ] },
    found: { title: '사형', major: true, s: (P, S) => S.v.truth === 'turned' ? '북쪽 장원 별채에서 사형을 찾았다. 묶여 있지 않았다. 탁자 위에 구결과 은자 상자가 나란히 놓여 있다. 사형이 웃었다. "왔구나. 앉아라."' : S.v.truth === 'held' ? '! 장원 지하 감옥. 사형이 피투성이로 쇠사슬에 매달려 있다. 간수 다섯이 술을 마신다.' : '강가 버드나무 아래 작은 무덤이 있다. 비석도 없다. 마을 사람이 무덤 곁에서 찾았다며 피 묻은 천 조각을 건넸다. 사문의 옷자락이다.',
      read: [(P, S) => ({ turned: '사형의 눈이 지쳐 있다.', held: '간수들이 취했다.', dead: '무덤은 석 달쯤 됐다.' })[S.v.truth], (P, S) => ({ turned: '사형은 사문에 실망했다. 장로와의 일이 뿌리다.', held: '감옥 열쇠는 맨 안쪽 간수 허리에 있다.', dead: '천 조각의 칼자국이 {rival}의 검로다.' })[S.v.truth], (P, S) => ({ turned: '사형은 아직 구결을 넘기지 않았다. 마지막으로 누가 와 주기를 기다렸다.', held: '사형은 구결을 넘기지 않았다. 감옥 벽돌 하나 뒤에 숨겼다.', dead: '사형은 구결을 지키다 죽었다. 구결은 무덤 안에 함께 묻혔다.' })[S.v.truth]],
      ch: [
        { t: '구결을 돌려 달라고 설득한다', need: (P, S) => S.v.truth === 'turned', c: '성품', dc: 60, h: ['마음이 닿으면 돌아올 것 같다', '통하면 사형이 구결과 함께 돌아온다. 아니면 칼을 맞대야 한다'], ok: { t: '사형이 한참 말이 없다가 은자 상자를 밀어냈다. "장로께 전해라. 나는 돌아가 벌을 받겠다고."', set: { back: 1, scroll: 1 }, go: 'report', wait: 1 }, bad: { t: '"너도 장로와 같구나." 사형이 칼을 뽑았다.', go: 'duel', wait: 0 } },
        { t: '배신자로 보고 칼을 뽑는다', need: (P, S) => S.v.truth === 'turned', fight: { use: 'bro', lethal: true }, h: ['이기면 구결을 되찾을 것 같다', '이기면 구결을 되찾는다. 사형의 피가 손에 묻는다'], ok: { t: '사형이 쓰러졌다. 구결을 품에 넣었다. 그의 눈이 감기기 전에 무언가 말하려 했다.', set: { scroll: 1, killed: 1 }, go: 'report', wait: 1 }, bad: { t: '사형이 구결을 들고 창밖으로 사라졌다.', go: 'report', wait: 1 } },
        { t: '간수들을 쓰러뜨리고 사형을 구한다', need: (P, S) => S.v.truth === 'held', squad: { role: '{rival}의 간수', men: 5, band: P => [Math.max(0, P.realm - 2), Math.max(1, P.realm - 1)] }, h: ['이기면 사형을 구할 것 같다', '이기면 사형과 구결을 함께 되찾는다'], ok: { t: '쇠사슬을 끊었다. 사형이 감옥 벽돌 하나를 가리켰다. 구결이 거기 있었다.', set: { back: 1, scroll: 1 }, go: 'report', wait: 1 }, bad: { t: '간수들이 종을 쳤다. 사형만 들쳐 업고 달아났다. 구결은 두고 왔다.', set: { back: 1 }, go: 'report', wait: 1 } },
        { t: '몰래 열쇠를 훔친다', need: (P, S) => S.v.truth === 'held', c: '정교', dc: 60, h: ['들키지 않으면 조용히 끝날 것 같다', '통하면 싸움 없이 사형을 빼낸다'], ok: { t: '취한 간수의 허리에서 열쇠를 빼냈다. 새벽이 오기 전에 사형을 업고 장원을 나왔다.', set: { back: 1, scroll: 1 }, go: 'report', wait: 1 }, bad: { t: '열쇠가 쩔그렁 울렸다. 간수들이 칼을 뽑았다.', go: 'jail', wait: 0 } },
        { t: '무덤을 열어 구결을 거둔다', need: (P, S) => S.v.truth === 'dead', c: '의지', dc: 45, h: ['사형께 용서를 빌고 열면 될 것 같다', '구결을 거둔다. 마음이 무겁다'], ok: { t: '무덤을 열었다. 사형의 품에 기름종이에 싼 구결이 있었다. 다시 흙을 덮고 절을 올렸다.', set: { scroll: 1 }, go: 'report', wait: 1 }, bad: { t: '끝내 무덤에 손을 대지 못했다. 천 조각만 품고 돌아섰다.', go: 'report', wait: 1 } },
        { t: '무덤은 그대로 두고 원수를 찾는다', need: (P, S) => S.v.truth === 'dead', fight: { use: 'hunter', lethal: true }, h: ['사형의 원수를 갚을 것 같다', '이기면 원수를 갚는다. 구결은 무덤에 남는다'], ok: { t: '{hunter:을} 쓰러뜨렸다. 사형의 무덤 앞에 그의 칼을 꽂았다.', set: { avenged: 1 }, fx: ['fame+120'], go: 'report', wait: 1 }, bad: { t: '{hunter}에게 밀렸다. 사형의 무덤에 다시 오겠다고 말하고 떠났다.', go: 'report', wait: 1 } },
      ] },
    rival2: { title: '칼끝', s: '! {hunter:이} 먼저 칼을 뽑았다.', ch: [
      { t: '맞선다', fight: { use: 'hunter', lethal: true }, ok: { t: '{hunter:이} 쓰러지며 장원 이야기를 흘렸다.', set: { lead: 1 }, go: 'found', wait: 1 }, bad: { t: '밀려났지만 그가 돌아가는 길을 몰래 밟았다.', go: 'found', wait: 1 } },
    ] },
    duel: { title: '사형과의 칼', s: '사형의 칼끝이 떨린다. 어릴 때 함께 배운 첫 초식이다.', ch: [
      { t: '맞선다', fight: { use: 'bro', spar: true }, h: ['이기면 데려갈 것 같다', '이기면 사형을 꿇려 데려간다. 지면 그가 떠난다'], ok: { t: '사형의 칼이 떨어졌다. 그가 웃었다. "많이 늘었구나." 구결을 내 손에 쥐여 주었다.', set: { back: 1, scroll: 1 }, go: 'report', wait: 1 }, bad: { t: '사형이 구결을 들고 떠났다. 돌아보지 않았다.', go: 'report', wait: 1 } },
    ] },
    jail: { title: '들킨 밤', s: '! 간수들이 횃불을 들고 몰려왔다.', ch: [
      { t: '뚫고 나간다', squad: { role: '{rival}의 간수', men: 7, band: P => [Math.max(0, P.realm - 2), Math.max(1, P.realm - 1)] }, ok: { t: '피를 흘리며 사형을 업고 담을 넘었다. 구결은 끝내 못 챙겼다.', set: { back: 1 }, go: 'report', wait: 1 }, bad: { t: '혼자 겨우 빠져나왔다.', fx: ['hurt:중상'], go: 'report', wait: 1 } },
    ] },
    report: { title: '산문으로', s: (P, S) => `산문에 돌아왔다. 장로가 문을 닫고 물었다. "어찌 되었느냐."${S.v.scroll ? ' 품에서 구결을 꺼내 놓았다.' : ' 빈손이다.'}`,
      read: ['장로가 듣고 싶은 대답이 있는 것 같다.', '장로는 사형이 넘어갔다고 결론을 내려 두었다.', (P, S) => S.v.back ? '사형을 살려 데려왔으니 장로회가 그의 처분을 놓고 갈릴 것이다. 내 말 한마디가 무겁다.' : '본 대로 말하면 장로의 체면이 깎인다.'],
      ch: [
        { t: '본 그대로 아뢴다', h: ['진실은 무겁겠지만 떳떳할 것 같다', '공이 오른다. 장로와는 껄끄러워질 수 있다'], ok: { t: (P, S) => S.v.truth === 'turned' ? '사형이 왜 떠났는지까지 아뢰었다. 장로가 오래 말이 없었다. 이튿날 장로회에서 사형의 일이 다시 다뤄졌다.' : S.v.truth === 'held' ? '사형이 끝까지 구결을 지켰다고 아뢰었다. 장문인이 사형을 친히 찾아가 손을 잡았다.' : '사형이 구결을 지키다 죽었다고 아뢰었다. 사문이 그의 위패를 사당에 모셨다.', fxFn: (P, S) => ['merit+20', 'align+3', S.v.scroll ? 'rep+30' : 'rep+10'], end: { t: '사문의 밀명은 그렇게 끝났다.' } } },
        { t: '사형의 체면을 지켜 덮는다', need: (P, S) => S.v.truth === 'turned', c: '지략', dc: 50, h: ['덮으면 사형이 살 것 같다', '통하면 사형은 벌을 면한다. 들키면 내가 문책당한다'], ok: { t: '사형이 길에서 붙잡혀 있다 탈출한 것으로 아뢰었다. 사형이 나를 보며 고개를 숙였다.', fxFn: (P, S) => ['merit+10', 'bond+20'], end: { t: '밀명은 끝났다. 사형과 나만 아는 일이 하나 생겼다.' } }, bad: { t: '장로가 거짓을 알아챘다. 사흘 면벽의 벌이 내려졌다.', fxFn: () => ['merit-10'], end: { t: '밀명은 그렇게 끝났다.' } } },
      ] },
  },
  onEnd(P, S, i, o) {
    if (o.quit) return;
    if (S.v.back && S.n.bro && S.n.bro.alive !== false) { S.n.bro.known = true; i.meet(P, S.n.bro, '은혜 입은 이'); }
    if (S.v.killed && S.n.bro) { S.n.bro.alive = false; S.n.bro.died = P.year; P.hiddenSins = P.hiddenSins || []; }
    if (S.v.scroll && P.R() < 0.4) { i.say(P, '장로가 돌아온 구결을 펼쳐 한 장을 내게 보여 주었다. "이 정도는 볼 자격이 있다."', 'big'); i.giveArt && i.giveArt(P, P.realm >= 3 ? '상승' : '이류', P.member ? P.member.fid : null, '밀명의 상으로 받은 사문 구결'); }
  },
};

// 기회 목록에 얹는 시작점(engine/chain.js C.offers). when이 참이고 p로 굴려 통과하면 한 해에 하나까지
G.CHAIN_OFFERS = (G.CHAIN_OFFERS || []).concat([
  { id: 'longhaul', n: '천 리 표행', hint: '몇 달은 길 위에 있게 될 것 같다. 깃발을 어떻게 걸지부터 정한다', p: 0.22,
    when: (P, i) => P.age >= 18 && P.age <= 55 && P.realm >= 2 && !i.isHead(P) && !P.flags.gongjeok && P.align > -40 && ((P.member && (i.facDef(P.member.fid) || {}).lad === 'escort') || ((P.deeds || {}).표행 || 0) >= 3) && (!G.LIFE.ST || G.LIFE.ST.tier(P) !== 'supreme') },
  { id: 'sect_mission', n: '장로의 부름', hint: '사문의 밀명이다. 산을 내려가 몇 달 걸릴 것 같다', p: 0.12,
    when: (P, i) => { const m = P.member, f = m && i.facDef(m.fid); return !!(f && ['sect', 'clan'].includes(f.lad) && !['객경', '고용', '속가'].includes(m.kind) && (m.rank || 0) >= 1 && (m.rank || 0) <= 5 && P.age >= 17 && P.age <= 45 && P.realm >= 2 && !i.isHead(P)); } },
]);
})(typeof window !== 'undefined' ? window : globalThis);
