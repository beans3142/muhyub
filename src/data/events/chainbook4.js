// 점검표 T3(2026-12-08): 연계 이야기 4묶음 — 사문의 임무, 천 리 표행, 누명. 형식은 src/data/events/chainbook.js 머리말.
// 세 이야기 모두 단서 → 이동 → 경쟁자 → 끝의 네 마디를 지나고, 끝에서 살려 보낸 사람은 뒤에 다시 온다(설욕적 떡밥).
// 장르 근거(여러 작품 공통 구조만): 사문이 제자를 내려보내 분타·속가의 일을 캐게 하는 것, 표국이 먼 길 호송에서 숨긴 짐과 경쟁 표국을 만나는 것,
//  내 초식 자국이 찍힌 시신 때문에 누명을 쓰고 진범을 쫓는 것.
// 제안은 G.CHAIN_OFFERS4(P, i)가 만들고 life.js의 기회 목록이 하나를 받는다.
(function (G) {
const CH = G.CHAINS = G.CHAINS || {};
const pick = (P, l) => l[Math.floor(P.R() * l.length)];
const now = P => P.year * 12 + (P.month || 1);

// ---------- 사문의 임무: 소식 끊긴 사제 ----------
CH.sect_task = {
  n: '사문의 임무', first: 'order',
  init(P, S, i) {
    const f = i.facDef(P.member.fid);
    S.v.sect = f.n;
    S.v.branch = pick(P, ['산 아래 분타', '속가 무관', '사문이 맡긴 약방', '사문 땅을 부치는 장원']);
    S.n.lost = i.makeNpc(P, '사제', [-1, 0]); S.n.lost.org = f.n; S.n.lost.fid = f.id;
    S.n.chief = i.makeNpc(P, `${S.v.branch}의 책임자`, [0, 0]); S.n.chief.org = f.n; S.n.chief.fid = f.id;
    const foes = window.LIFE.nearOnly(P, G.FACTIONS.filter(x => x.id !== f.id && i.factionAlive(P, x.id) && (x.lad === 'sect' || x.lad === 'clan') && (x.prestige || 0) >= 1 && x.t !== f.t));
    const rf = foes.length ? pick(P, foes) : null;
    S.v.rsect = rf ? rf.n : '이웃 문파';
    S.n.rival = i.makeNpc(P, `${S.v.rsect}의 제자`, [0, 1]); if (rf) S.n.rival.fid = rf.id;
    // 밤에 담을 넘는 자는 정체를 숨긴다. 이름과 문파는 싸우며 손속을 알아보거나(수읽기) 붙잡았을 때만 드러난다(2026-12-09 사용자: 대체 어떻게 알아본 거지)
    S.v.rname = S.n.rival.name; S.n.rival.name = '복면인'; S.n.rival.role = '복면의 침입자'; S.n.rival.masked = 1;
    S.v.why = pick(P, ['장부', '약재 출납부', '땅문서 사본']);
  },
  steps: {
    order: {
      title: '장로의 부름', s: ['장로가 나를 불렀다. "{branch}에 심부름 간 {lost:이} 보름째 소식이 없다. 가서 데려오너라. 소란은 피우지 말고."', '장로전에 불려 갔다. 장로가 찻잔을 내려놓았다. "{lost:이} {branch}에서 돌아오지 않는다. 너를 보낸다. 사문 이름이 걸린 일이니 조용히 처리해라."'],
      facts: [{ lv: ['', '장로가 말끝을 흐렸다. 다 말하지 않은 것이 있다.', '{lost:은} 떠나기 전 {why:을} 가져가 맞춰 보겠다고 했다. 장로는 그걸 알고 있다.', '{branch}에서 사문으로 오는 돈이 몇 해째 줄었다. {lost:은} 그 까닭을 {why}에서 찾으러 갔다가 돌아오지 못한 것이다.'], by: '수읽기', open: 'ledger', at: 2 }],
      ch: [
        { t: '맡는다', h: ['사제를 찾는 일이다', '사제를 데려오면 사문의 신임이 붙는다. 무엇이 걸렸는지는 가 봐야 안다'], ok: { t: '짐을 꾸려 산문을 나섰다.', go: 'road', wait: 1 } },
        { t: '몸이 성치 않다며 사양한다', ok: { t: '장로는 대꾸하지 않고 다른 제자를 불렀다.', fx: ['merit-5'], end: { quit: true } } },
      ] },
    road: {
      title: '{branch}', s: ['{branch:이} 있는 고을에 닿았다. 문은 열려 있지만 오가는 사람이 없다.', '{branch} 앞에 섰다. 마당은 쓸려 있고 문지기는 처음 보는 얼굴이다.'],
      read: ['문지기가 나를 보자마자 안으로 사람을 보냈다.', '문지기의 신발이 무사의 것이다. 원래 이곳 사람이 아니다.', '{chief:이} 사람을 바꿨다. {lost:이} 온 뒤로 옛사람들이 다 쫓겨났다.'],
      ch: [
        { t: '정면으로 들어가 {chief:을} 만난다', c: '풍모', dc: 50, h: ['사문 사람으로서 따지면 말이 나올 것 같다', '통하면 {chief:이} 말실수를 한다'], ok: { t: '{chief:이} 웃으며 맞았다. "{lost}요? 사흘 묵고 산으로 돌아갔소." 사흘이라는 말에서 눈이 한 번 흔들렸다.', set: { lie: 1 }, go: 'rival' }, bad: { t: '{chief:은} 차만 권하고 말을 돌렸다. 아무것도 얻지 못했다.', go: 'rival' } },
        { t: '{lost:이} 묵던 객잔부터 뒤진다', c: '수읽기', dc: 55, h: ['객잔에 흔적이 남았을 것 같다', '통하면 {lost:이} 마지막으로 간 곳을 안다'], ok: { t: '객잔 주인이 묵은 방값을 아직 못 받았다고 투덜댔다. 방 구석 마룻장 밑에서 {why} 몇 장이 나왔다. 숫자 옆에 {lost}의 붓글씨로 동그라미가 쳐 있었다.', set: { clue: 1 }, go: 'rival' }, bad: { t: '방은 깨끗이 치워져 있었다. 누군가 먼저 다녀갔다.', go: 'rival' } },
      ] },
    rival: {
      title: '같은 것을 찾는 자', major: true, s: ['밤에 {branch} 담을 넘다가 담 위에서 다른 사람과 마주쳤다. 검은 천으로 얼굴을 가렸다. 저쪽도 숨을 죽이고 나를 본다.', '창고 쪽으로 가는 길목에 복면을 쓴 사람이 먼저 와 있었다. 옷에는 표식 하나 없다.'],
      facts: [{ lv: ['', '저쪽도 무언가를 찾으러 왔다. 도둑의 걸음이 아니다. 무공을 익힌 사람이다.', '담 위에 선 발 디딤과 손 모양이 {rsect}의 것이다. {rsect}에서도 {branch}의 셈을 캐고 있었다. 사문의 허물을 잡으려는 것이다.', '{why:이} {rsect} 손에 들어가면 강호 모임에서 사문 이름이 깎인다. 복면 아래 사람은 그걸 노리고 왔다.'], by: '수읽기', open: 'rival', at: 2 }],
      ch: [
        { t: '앞을 막아선다', fight: { use: 'rival' }, h: ['이기면 저쪽을 물릴 것 같다', '이기면 {rival:이} 물러난다. 지면 저쪽이 먼저 창고에 든다'], ok: { t: '복면인이 어깨를 감싸 쥐고 담 밖으로 물러났다. 떨어진 복면 아래 얼굴은 낯설었지만, 마지막에 내민 수는 분명 {rsect}의 것이었다. "오늘은 네가 이겼다. 다음엔 아니다."', set: { spared: 1, known: 1 }, run: (P, S) => { const n = S.n.rival; n.name = S.v.rname; n.role = `${S.v.rsect}의 제자`; n.org = S.v.rsect; n.masked = 0; }, go: 'found', wait: 0 }, bad: { t: '복면인이 먼저 창고로 들어갔다. 뒤따라 들어갔을 때 서랍 하나가 비어 있었다. 맞붙은 손속이 어느 문하의 것인지 끝내 짚지 못했다.', set: { lostDoc: 1 }, go: 'found', wait: 0 } },
        { t: '사제를 찾는 것까지만 돕자고 흥정한다', c: '지략', dc: 55, h: ['저쪽 목적이 다르면 손잡을 수 있을 것 같다', '통하면 둘이 함께 창고를 연다. 대신 저쪽도 무언가를 가져간다'], ok: { t: '복면인이 한참 나를 보다 손을 거두었다. "사람은 네가 데려가라. 종이는 내가 본다." 둘이 함께 창고 자물쇠를 땄다. 끝까지 이름은 대지 않았다.', set: { deal: 1 }, go: 'found', wait: 0 }, bad: { t: '복면인이 코웃음을 쳤다. 손이 먼저 나왔다. 겨우 막고 물러섰다.', fx: ['hurt:경상'], go: 'found', wait: 0 } },
      ] },
    found: {
      title: '창고 밑', s: (P, S) => S.v.clue || S.v.lie ? '창고 바닥 거적 밑에 지하로 내려가는 문이 있었다. 맨 아래 {lost:이} 묶여 있었다. 입술이 터지고 손목에 피딱지가 앉았다. "{chief:이} 돈을 빼돌렸습니다. 그걸 맞춰 보다가…"' : '창고를 다 뒤지고 나서야 바닥 문을 찾았다. 아래에 {lost:이} 묶여 있었다. 열흘은 굶은 얼굴이다.',
      ch: [
        { t: '{chief:을} 묶어 사문으로 끌고 간다', c: '위압', dc: 55, h: ['죄를 물으면 사문의 일이 끝날 것 같다', '통하면 {chief:은} 사문 앞에 선다. 그의 사람들이 칼을 뽑을 수도 있다'], ok: { t: '{chief:은} 칼 든 사람들을 둘러보다 무릎을 꿇었다. 사흘 걸려 산문까지 끌고 올라갔다.', set: { brought: 1 }, go: 'report' }, bad: { t: '{chief}의 사람들이 길을 막았다. {lost:을} 업고 뒷담을 넘는 것이 고작이었다. {chief:은} 그날 밤 짐을 싸 달아났다.', fx: ['hurt:경상'], go: 'report' } },
        { t: '조용히 {lost}만 업고 나온다', h: ['소란 없이 끝낼 수 있을 것 같다', '사제는 산다. {chief}의 일은 사문이 따로 처리한다'], ok: { t: '{lost:을} 업고 새벽길을 걸었다. 등 뒤에서 {lost:이} 몇 번이나 고맙다고 했다.', go: 'report' } },
      ] },
    report: {
      title: '보고', s: (P, S) => S.v.brought ? '장로전에 {chief:이} 무릎을 꿇었다. 장로가 {why:을} 넘겨 보고 한숨을 쉬었다. "몇 해 동안 이 숫자를 아무도 맞춰 보지 않았구나."' : S.v.lostDoc ? (S.v.known || S.v.seen_rival ? '{lost:을} 데려왔다. 장로는 고개를 끄덕였지만 {why:이} {rsect} 쪽에 넘어갔다는 말에 얼굴이 굳었다.' : '{lost:을} 데려왔다. 장로는 고개를 끄덕였지만 {why:이} 복면 쓴 자의 손에 넘어갔다는 말에 얼굴이 굳었다. "누구였는지는 모르겠다는 말이냐."') : '{lost:을} 데려왔다. 장로가 {lost}의 손목을 보고 한참 말이 없었다.',
      ch: [{ t: '물러난다', ok: { fxFn: (P, S) => S.v.lostDoc ? ['merit+8', 'fame+40'] : S.v.brought ? ['merit+25', 'fame+100', 'rep+10'] : ['merit+15', 'fame+60'], end: { t: '「사문의 임무」를 마쳤다. 사제들 사이에 내 이름이 한동안 오르내렸다.' } } }],
    },
  },
  onEnd(P, S, i, o) {
    if (o.quit) return;
    if (S.v.spared && S.n.rival) i.addHook(P, { k: '설욕적', n: S.n.rival, due: P.year + 2 + Math.floor(P.R() * 3), why: `${S.v.branch}에서 칼을 맞댄 일` });
    const lost = S.n.lost; if (lost && P.R() < 0.7) i.meet(P, lost, '벗');
  },
};

// ---------- 천 리 표행: 숨긴 짐 ----------
const DEST = ['서역 돈황', '남만의 대리', '장성 밖 역참', '바닷가 천주'];
CH.far_escort = {
  n: '천 리 표행', first: 'load',
  init(P, S, i) {
    S.v.dest = pick(P, DEST);
    S.v.cargo = pick(P, ['비단 스무 바리', '찻잎 서른 짐', '약재 열다섯 궤짝', '도자기 마흔 상자']);
    S.v.hide = pick(P, ['밀서', '관에서 막은 소금', '화약 다섯 통', '도둑맞았다는 세가의 보검']);
    S.v.pay = 80 + P.realm * 70;
    S.n.master = i.makeNpc(P, '상단 행수', [-9, -9]);
    S.n.rival = i.makeNpc(P, '경쟁 표국의 표두', [0, 1]);
    S.n.gate = i.makeNpc(P, '관문 수장', [0, 0]);
  },
  steps: {
    load: {
      title: '짐을 싣는 날', s: ['{master:이} {cargo:을} 맡기겠다며 표국을 찾았다. 목적지는 {dest:이다}. 오가는 데만 넉 달이다. 보수는 표사 한 해 벌이를 훌쩍 넘는다.', '{dest}까지 가는 {cargo}의 호송이다. {master:이} 선금 주머니를 내밀었다. "넉 달 길이오. 보수는 섭섭지 않게 쳐 드리리다."'],
      facts: [{ lv: ['', '짐을 지는 짐꾼들이 생각보다 힘겨워한다.', '장부에 적힌 무게와 실제 무게가 맞지 않는다. 밑에 무언가 더 실렸다.', '{cargo} 밑에 {hide:이} 숨겨져 있다. 관문에서 걸리면 표국 문을 닫는다.'], by: '수읽기', open: 'hide', at: 2 }],
      ch: [
        { t: '맡고 출발한다', h: ['먼 길이다', '닿으면 보수와 이름이 남는다. 길에서 무엇을 만날지는 모른다'], ok: { t: '표기를 꽂고 길을 나섰다. 표사 여섯과 짐꾼 열이 함께다.', run(P, S) { S.v.unit = 6; }, go: 'river', wait: 1 } },
        { t: '짐을 풀어 보이라고 한다', need: (P, S) => P._seen && P._seen.has('hide'), c: '위압', dc: 50, h: ['숨긴 것이 있다', '통하면 숨긴 짐을 알고 떠난다. 웃돈을 받아 낼 수도 있다'], ok: { t: '{master:이} 얼굴이 하얘져 {hide:을} 보였다. 웃돈 절반을 더 얹겠다고 했다. 알고 가는 길이 모르고 가는 길보다 낫다.', set: { known: 1 }, run(P, S) { S.v.unit = 6; S.v.pay = Math.round(S.v.pay * 1.5); }, go: 'river', wait: 1 }, bad: { t: '{master:은} 끝까지 펄쩍 뛰었다. 짐은 풀리지 않았다.', run(P, S) { S.v.unit = 6; }, go: 'river', wait: 1 } },
        { t: '맡지 않는다', ok: { t: '선금 주머니를 도로 밀었다.', end: { quit: true } } },
      ] },
    river: {
      title: '나루', s: ['길 떠난 지 한 달, 큰 강 나루에 닿았다. 큰비 끝이라 물이 누렇다. 뱃사공이 평소 뱃삯의 세 배를 부른다.', '나루터에 배가 한 척뿐이다. 뱃사공이 짐을 훑어보더니 값을 세 배로 불렀다.'],
      read: ['뱃사공이 자꾸 강 건너를 본다.', '건너편 갈대밭에 연기가 오른다. 누가 기다린다.', '뱃사공은 건너편 사람들에게 돈을 받았다. 강 한가운데서 배를 멈출 셈이다.'],
      ch: [
        { t: '웃돈을 주고 건넌다', h: ['돈으로 빨리 건넌다', '빨리 건너지만 배 위에서는 칼을 쓰기 어렵다'], ok: { run(P, S, i) { P.wealth = Math.max(0, P.wealth - 3); }, t: '세 배를 치렀다. 배가 강 한가운데서 느려지자 표사 하나가 사공의 목에 칼을 댔다. 배는 무사히 건넜다.', go: 'rival' } },
        { t: '상류로 사흘 돌아 얕은 여울로 건넌다', c: '체력', dc: 50, h: ['돌면 늦지만 덫은 피한다', '통하면 무사히 건넌다. 아니면 짐 몇 개가 떠내려간다'], ok: { t: '사흘을 돌아 여울을 건넜다. 짐꾼들이 허리까지 물에 잠겼지만 짐은 하나도 젖지 않았다.', go: 'rival' }, bad: { t: '여울 한가운데서 짐꾼 하나가 미끄러졌다. 짐 두 개가 떠내려갔다.', set: { lost: 1 }, go: 'rival' } },
      ] },
    rival: {
      title: '먼저 온 표국', major: true, s: ['길목 객잔을 {rival:이} 먼저 잡고 있었다. 같은 {dest} 길을 가는 경쟁 표국이다. 밤에 우리 말들이 거품을 물고 쓰러졌다.', '이튿날 아침, 말 셋이 일어나지 못했다. 마구간 옆에서 {rival}의 표사 하나가 빈 약봉지를 버리는 것을 짐꾼이 보았다.'],
      facts: [{ lv: ['', '말을 죽인 것은 우리를 늦추려는 것이다.', '저쪽도 {dest} 상인에게 같은 물건을 넘기기로 했다. 먼저 닿는 쪽이 값을 받는다.', (P, S) => S.v.known ? '{rival:은} 우리 짐 밑의 {hide}까지 알고 있다. 관문에 먼저 가서 일러바칠 셈이다.' : '{rival:은} 우리 짐 밑에 무언가 있다는 것을 안다. 관문에 먼저 가서 일러바칠 셈이다.'], by: '수읽기', open: 'snitch', at: 3 }],
      ch: [
        { t: '{rival:을} 찾아가 따진다', fight: { use: 'rival' }, h: ['따지면 칼이 나올 것 같다', '이기면 저쪽이 길을 비킨다'], ok: { t: '{rival:이} 칼을 떨어뜨렸다. 이를 갈며 표기를 거두고 길을 비켰다.', set: { spared: 1 }, go: 'gate' }, bad: { t: '{rival}에게 밀렸다. 저쪽 표행이 하루 먼저 떠났다.', set: { behind: 1 }, go: 'gate' } },
        { t: '밤길을 달려 앞지른다', c: '체력', dc: 55, h: ['앞서 가면 관문에 먼저 닿는다', '통하면 저쪽보다 먼저 관문을 지난다'], ok: { t: '이틀 밤을 쉬지 않고 걸었다. 관문에 먼저 닿았다.', set: { ahead: 1 }, go: 'gate' }, bad: { t: '짐꾼들이 쓰러졌다. 저쪽이 먼저 지나갔다.', set: { behind: 1 }, go: 'gate' } },
      ] },
    gate: {
      title: '관문', s: (P, S) => S.v.behind ? '관문 수장 {gate:이} 짐을 다 내리라고 했다. 누가 미리 일러 둔 얼굴이다.' : '관문 수장 {gate:이} 짐을 훑어보았다. 창끝으로 맨 위 짐을 툭툭 쳤다.',
      ch: [
        { t: '{gate}에게 은자를 찔러 준다', c: '풍모', dc: (P, S) => S.v.behind ? 65 : 45, h: ['찔러 주면 넘어갈 것 같다', '통하면 짐을 열지 않고 지난다'], ok: { run(P, S, i) { P.wealth = Math.max(0, P.wealth - 5); }, t: '{gate:이} 소매에 은자를 넣고 창을 거두었다.', go: 'arrive' }, bad: { t: '{gate:이} 은자를 내던졌다. 짐을 풀자 {hide:이} 나왔다. 그것만 압수당하고 겨우 풀려났다.', set: { seized: 1 }, fx: ['fame-30'], go: 'arrive' } },
        { t: '숨긴 짐을 먼저 내놓는다', need: (P, S) => !!S.v.known, h: ['먼저 내놓으면 죄가 가벼울 것 같다', '{hide:은} 빼앗기지만 표국 이름은 지킨다'], ok: { t: '{hide:을} 먼저 내놓았다. {gate:이} 장부에 적고 나머지 짐은 통과시켰다. "솔직한 표사는 오랜만이군."', set: { seized: 1 }, fx: ['align+3'], go: 'arrive' } },
      ] },
    arrive: {
      title: '{dest}', s: (P, S) => S.v.seized ? '{dest}에 닿았다. {master:은} {hide:을} 잃었다는 말에 보수를 깎으려 했지만, 장부에 없는 짐이었다는 말에 입을 다물었다.' : S.v.lost ? '{dest}에 닿았다. 떠내려간 짐 두 개 값을 보수에서 뺐다.' : '넉 달 만에 {dest}에 닿았다. {master:이} 짐을 세어 보고 처음으로 웃었다.',
      ch: [{ t: '보수를 받는다', ok: { fxFn: (P, S) => [`wealth+${Math.round(S.v.pay * (S.v.lost ? 0.8 : 1))}`, `fame+${S.v.ahead || S.v.spared ? 120 : 60}`], end: { t: '「천 리 표행」을 마쳤다. 돌아오는 길에 들른 객잔마다 표국 이름을 아는 사람이 있었다.' } } }],
    },
  },
  onEnd(P, S, i, o) {
    if (o.quit) return;
    P.deeds.표행 = (P.deeds.표행 || 0) + 1;
    if (S.v.spared && S.n.rival) i.addHook(P, { k: '설욕적', n: S.n.rival, due: P.year + 2 + Math.floor(P.R() * 3), why: `${S.v.dest} 길에서 표기를 꺾은 일` });
  },
};

// ---------- 누명: 내 초식 자국이 찍힌 시신 ----------
CH.framed = {
  n: '누명', first: 'accused', noQuit: true, // 누명은 등을 돌린다고 벗겨지지 않는다: 도중에 손을 떼는 선택을 붙이지 않는다
  init(P, S, i) {
    const art = G.LIFE.mainArt(P);
    S.v.art = art && art.def ? art.def.n : '내 손';
    S.v.dead = pick(P, ['비단 상인', '나루 객주', '고을 유지의 집사', '전당포 주인']);
    // 진범은 지난날 내게 진 사람이다. 살아 있는 원수·맞수가 있으면 그 사람이고, 없으면 몇 해 전 비무에서 진 무인이다
    const old = (P.bonds || []).filter(b => b.alive && !b.captive && (b.rels || []).some(r => r === '원수' || r === '맞수') && (b.realm || 0) >= 1);
    S.n.culprit = old.length ? pick(P, old) : i.makeNpc(P, '몇 해 전 비무에서 진 무인', [0, 0]);
    S.v.known = old.length ? 1 : 0;
    S.n.cop = i.makeNpc(P, '포두', [-1, 0]);
    S.until = now(P) + 10;
  },
  late: '앓는 사이 관아는 나를 범인으로 적고 방을 붙였다.', lateQuit: true,
  steps: {
    accused: {
      title: '포두', major: true, s: ['{cop:이} 포졸 넷을 데리고 문을 두드렸다. "{dead:이} 어젯밤 죽었소. 가슴에 남은 자국이 {art} 자국이라고 다들 그러오. 관아로 가 주셔야겠소."', '아침에 {cop:이} 찾아왔다. "{dead:이} 죽었소. 상처를 본 무관 사범이 {art} 자국이라고 했소. 이 고을에서 그걸 쓰는 사람은 당신뿐이오."'],
      ch: [
        { t: '순순히 관아로 간다', c: '학식', dc: 55, h: ['떳떳하면 말로 풀릴 것 같다', '통하면 풀려나서 직접 캘 수 있다. 아니면 옥에 며칠 갇힌다'], ok: { t: '어젯밤 어디 있었는지 증인을 대고 상처의 깊이가 내 손과 다르다고 짚었다. 현령이 열흘 말미를 주었다. "열흘 안에 진범을 데려오시오."', go: 'wound' }, bad: { t: '옥에 사흘 갇혔다. 풀려날 때 현령이 말했다. "열흘이오. 그 안에 다른 사람을 못 데려오면 당신 이름으로 방을 붙이겠소."', fx: ['fame-30'], go: 'wound' } },
        { t: '담을 넘어 직접 진범을 찾는다', h: ['갇히면 아무것도 못 한다', '자유롭게 움직이지만 관아는 나를 쫓는다'], ok: { t: '포졸들 머리 위로 담을 넘었다. 등 뒤에서 호각 소리가 났다.', set: { fled: 1 }, fx: ['fame-60', 'infamy+60'], go: 'wound', wait: 0 } },
      ] },
    wound: {
      title: '상처', s: ['영안실 노인에게 은자 한 닢을 쥐여 주고 시신을 보았다. 가슴에 손바닥 자국이 검게 찍혀 있다.', '의원 뒷방에 시신이 누워 있었다. 가슴에 찍힌 자국을 오래 들여다보았다.'],
      facts: [{ lv: ['', '{art} 자국을 닮았지만 어딘가 다르다.', '자국 오른쪽이 더 깊다. 왼손으로 친 것이다. 내 초식을 흉내 낸 자다.', (P, S) => S.v.known ? '왼손잡이에 내 초식을 그만큼 아는 사람은 하나다. {culprit}. 그때 내게 지고 내 손을 오래 보았다.' : '내 초식을 흉내 낼 만큼 본 사람이 있다. 몇 해 전 비무에서 내게 진 무인, {culprit}. 그는 왼손잡이였다.'], by: '수읽기', open: 'left', at: 2 }],
      ch: [
        { t: '죽은 이의 장부와 거래처를 뒤진다', c: '학식', dc: 50, h: ['죽은 까닭부터 찾으면 범인이 보일 것 같다', '통하면 누가 이득을 보는지 안다'], ok: { t: '{dead}의 장부 끝장에 큰돈을 빌려 간 이름이 있었다. 그 돈을 받아 간 심부름꾼이 {culprit}의 하인이었다.', set: { proof: 1 }, go: 'rival' }, bad: { t: '장부는 이미 누가 가져갔다.', go: 'rival' } },
        { t: '왼손잡이 무인을 수소문한다', need: (P, S) => P._seen && P._seen.has('left'), c: '수읽기', dc: 45, h: ['왼손이 단서다', '통하면 진범이 숨은 곳을 안다'], ok: { t: '객잔 셋을 돌았다. 왼손으로 술잔을 드는 손님이 성 밖 폐사에 묵는다고 했다.', set: { found: 1 }, go: 'rival' }, bad: { t: '왼손잡이는 많았다. 하루를 허비했다.', go: 'rival' } },
      ] },
    rival: {
      title: '왼손을 쓰는 자', major: true, s: (P, S) => S.v.found ? '성 밖 폐사 마당에서 {culprit:이} 칼을 닦고 있었다. 나를 보더니 웃었다. "생각보다 빨리 왔군."' : '닷새째 되던 밤, {culprit:이} 먼저 나를 찾아왔다. "열흘 말미를 받았다지. 그 안에 너를 묻으면 이 일은 영영 네 것이 된다."',
      read: ['그는 나를 이기려고 몇 해를 보냈다.', '그때 진 뒤로 그의 이름은 고을에서 지워졌다. 그 원한이다.', '그는 {dead}에게 진 빚을 갚을 길이 없었다. 빚쟁이를 죽이면서 원수에게 덮어씌웠다.'],
      ch: [
        { t: '사로잡는다', fight: { use: 'culprit' }, h: ['산 채로 넘겨야 누명이 풀린다', '이기면 그를 묶어 관아에 넘긴다. 지면 그가 달아난다'], ok: { t: '{culprit}의 왼팔을 꺾어 묶었다. 그가 이를 악물고 말했다. "그때 나를 죽였어야 했다."', set: { caught: 1 }, go: 'clear' }, bad: { t: '{culprit:이} 어둠 속으로 사라졌다. 남은 건 피 묻은 소매 한 조각이다.', go: 'clear' } },
        { t: '죽여서 끝낸다', fight: { use: 'culprit', lethal: true }, h: ['살려 두면 또 온다', '이기면 그는 죽는다. 산 증인이 사라진다'], ok: { t: '{culprit:이} 쓰러졌다. 품에서 {dead}의 차용증이 나왔다.', set: { killed: 1 }, go: 'clear' }, bad: { t: '그가 달아났다.', fx: ['hurt:경상'], go: 'clear' } },
      ] },
    clear: {
      title: '관아', s: (P, S) => S.v.caught ? '{culprit:을} 관아 마당에 꿇렸다. {cop:이} 그의 왼손과 시신의 자국을 맞대어 보았다. 현령이 붓을 들었다.' : S.v.killed && S.v.proof ? '{culprit}의 시신과 차용증, {dead}의 장부를 관아에 내놓았다. 현령이 한참 문서를 넘겼다.' : S.v.killed ? '{culprit}의 시신과 차용증을 관아에 내놓았다. 현령은 죽은 자는 말이 없다며 고개를 저었다.' : '빈손으로 관아에 섰다. 현령이 열흘이 지났다고 했다.',
      ch: [{ t: '판결을 듣는다', ok: { fxFn: (P, S) => S.v.caught || (S.v.killed && S.v.proof) ? ['fame+150', 'align+3'] : S.v.killed ? ['fame+30'] : ['fame-120', 'infamy+80'],
        end: { t: (P, S) => S.v.caught || (S.v.killed && S.v.proof) ? '누명이 벗겨졌다. 관아 앞에 붙었던 내 이름이 떼어졌다.' : S.v.killed ? '판결은 흐지부지 끝났다. 내가 죽였다고 믿는 사람이 고을에 반은 남았다.' : '내 이름으로 방이 붙었다. 이 고을을 떠야 했다.' } } }],
    },
  },
  onEnd(P, S, i, o) {
    if (o.quit) return;
    const c = S.n.culprit;
    if (S.v.killed && c) { c.alive = false; c.died = P.year; }
    else if (!S.v.caught && c && c.alive !== false) { i.addHook(P, { k: '설욕적', n: c, due: P.year + 1 + Math.floor(P.R() * 3), why: `${S.v.dead}의 죽음을 내게 덮어씌운 일` }); if (!P.flags.framed) P.flags.framed = { y: P.year, id: c.id, n: c.name, dead: S.v.dead }; } // 진범이 잡히지 않은 누명: 마두 시나리오의 계기(src/engine/world/endarcs.js)
  },
};

// ---------- 제안 ----------
// 셋 다 서너 해에 한 번 남짓. 다른 연계 이야기 중이거나 세력을 이끄는 사람에게는 오지 않는다
G.CHAIN_OFFERS4 = function (P, i) {
  const out = [], LIFE = G.LIFE;
  if (!LIFE.C || P.chain || P.flags.quiet || P.age < 17 || (P.flags.c4Y || -99) > P.year - 3 || i.isHead(P) || (P.hurt || 0) >= 2) return out;
  const m = P.member, f = m && i.facDef(m.fid);
  const go = (id, v) => function* () { P.flags.c4Y = P.year; if (LIFE.C.start(P, id, v || {})) yield* LIFE.C.month(P, P.month); };
  // 사문의 임무: 사문(문파·세가)의 정식 제자로 입문 너머·중진 아래(rank 1~2), 열일곱~마흔
  if (f && ['sect', 'clan'].includes(f.lad) && !['객경', '고용', '속가'].includes(m.kind) && (m.rank || 0) >= 1 && (m.rank || 0) <= 2 && P.age <= 40 && P.realm >= 2 && P.realm <= 4 && P.R() < 0.2)
    out.push({ n: '장로의 부름', hint: '소식이 끊긴 사제를 찾는 일', go: go('sect_task') });
  // 천 리 표행: 표국에 몸담았거나 표행을 두 번 넘게 다녀온 이류~절정. 초절정은 표물을 지키러 다니지 않는다(T8)
  const esc = (f && f.lad === 'escort') || (m && m.fid === 'escortunion') || (P.deeds && (P.deeds.표행 || 0) >= 2);
  if (esc && P.realm >= 2 && P.realm <= 4 && !i.orgBound(P) && P.R() < 0.2)
    out.push({ n: '먼 길 호송', hint: '넉 달 걸리는 표행', go: go('far_escort') });
  return out;
};
// 누명은 고르는 일이 아니라 닥치는 일이다. 한 생에 한 번, 이름이 고을 밖으로 나고 초식이 있는 이류~초절정에게(초식이 알려져야 흉내도 낸다).
//  지난날 내게 진 원수·맞수가 살아 있으면 더 잦다(그가 진범이다)
G.CHAIN_FORCE4 = function (P, i) {
  if (P.chain || P.flags.framed || P.flags.quiet || P.captivity || i.isHead(P) || i.orgBound(P) || P.flags.gongjeok || (P.hurt || 0) >= 2) return null;
  if (i.stageOf(P.fame) < 2 || P.realm < 2 || P.realm > 5 || !G.LIFE.mainArt(P) || P.age < 20 || P.age > 60) return null;
  const foe = (P.bonds || []).some(b => b.alive && !b.captive && (b.rels || []).some(r => r === '원수' || r === '맞수'));
  if (P.R() >= (foe ? 0.05 : 0.025)) return null;
  P.flags.framed = P.year; return 'framed';
};
})(typeof window !== 'undefined' ? window : globalThis);
