// 일대일 싸움에서 내 눈에 보이는 것과 떠오르는 수(docs/phases/p35-duel-sight.md 3절).
// 눈높이(BOUT.sightOf) 0 캄캄함 · 1 어렴풋함 · 2 보임 · 3 훤함에 따라 상대의 수, 떠오르는 수의 개수, 설명이 달라진다.
// 설명은 판정기의 실제 값에서만 고른다. 틀리는 것은 허초에 속았을 때(판정기가 보이는 공격을 바꿔 준다)와 눈높이가 낮을 때의 짐작뿐이다. 숫자와 확률은 쓰지 않는다.
(() => {
  const bat = s => { const t = String(s).replace(/[^가-힣]+$/, ''), c = t.charCodeAt(t.length - 1) - 0xac00; return c >= 0 && c <= 11171 ? c % 28 : 0; };
  const J = (w, a, b) => w + (bat(String(w).replace(/\([^)]*\)$/, '')) ? a : b), RO = w => w + (bat(w) && bat(w) !== 8 ? '으로' : '로');

  // ---------- 상대의 수 ----------
  const OBJ = { 검: '검을', 도: '도를', 부: '도끼를', 창: '창을', 봉: '봉을', 편: '채찍을', 권: '주먹을', 장: '손바닥을', 지: '손가락을', 조: '손을', 각: '발을', 퇴: '발을', 암기: '암기를', 음공: '소리를', 독공: '독 묻은 손을' };
  const COME = {
    찌르기: w => ({ 권: '내지른다', 각: '내찬다', 퇴: '내찬다' })[w] || '찔러 온다',
    베기: w => w === '조' ? '할퀴어 온다' : w === '편' ? '후려 온다' : '휘둘러 벤다',
    내려치기: w => /각|퇴/.test(w) ? '높이 들어 내리찍는다' : '높이 들어 내려친다',
    후리기: (w, at) => /허벅지|무릎/.test(at) ? '낮게 휘두른다' : '크게 휘두른다',
    밀기: () => '밀어 친다',
    잡기: w => w === '편' ? '뻗어 휘감으려 든다' : '뻗어 움켜쥐려 든다',
    날리기: w => w === '음공' ? '모아 쏘아 보낸다' : '날린다',
  };
  const DARK = [
    ['아래다! 발밑으로 뭔가 온다!', n => `${J(n, '이', '가')} 몸을 낮췄다. 다리 쪽이다!`, '발이 위험하다! 그것밖에 모르겠다.'],
    ['정면이다! 몸통으로 온다!', n => `${J(n, '이', '가')} 달려든다. 한가운데로 온다!`, '눈앞이 번쩍했다. 몸 쪽이다!'],
    ['위다! 머리 쪽으로 온다!', n => `${n}의 그림자가 덮친다. 위쪽이다!`, '얼굴로 바람이 끼친다. 위에서 온다!'],
  ];
  const DIM = [
    (n, at) => `${n}의 눈이 내 ${at}에 머문다. 그쪽으로 온다.`,
    (n, at) => `내 ${at} 쪽이다. 어떻게 들어올지는 잘 보이지 않는다.`,
    (n, at) => `${J(n, '이', '가')} 내 ${J(at, '을', '를')} 노린다. 손놀림은 눈에 다 들어오지 않는다.`,
  ];
  // 눈속임을 꿰뚫어 보았을 때: 보여 주는 곳(d)과 진짜 노리는 곳(t)
  const SEEN = [
    (n, d, t) => `${n}의 눈은 내 ${d}에 가 있는데 발끝은 딴 데를 향한다. 진짜는 ${t}${bat(t) ? '이다' : '다'}.`,
    (n, d, t) => `${d} 쪽 손놀림은 보여 주려는 것이다. 힘은 ${t} 쪽에 실렸다.`,
    (n, d, t) => `${J(d, '을', '를')} 칠 듯하지만 ${n}의 허리가 따라오지 않는다. ${J(t, '을', '를')} 노린다.`,
  ];
  // 훤히 보일 때 덧붙이는 한마디. 판정기의 값이 정말 그럴 때만 고른다
  function tellOf(B, plan, line) {
    const f = B.fighters[plan.who], h = p => (f.hurt && f.hurt[p]) | 0, sh = plan.shown || plan.myo, l = [];
    if (h('왼다리') || h('오른다리')) l.push('디딤발에 힘이 없다.');
    if (f.sta < .35) l.push('숨이 짧다. 오래 끌지 못할 몸이다.');
    if (f.hp < .35) l.push('서두르고 있다. 몸이 한계에 왔다.');
    if (l.length) return l[0];
    if (sh === '강' || sh === '중') return line.way === '찌르기' ? '온몸을 실었다. 빗나가면 제 힘에 끌려간다.' : '힘을 다 실었다. 지나가면 몸이 빈다.';
    if (sh === '쾌') return '가볍다. 이 수 뒤에 곧바로 하나가 더 있다.';
    if (sh === '변' || sh === '환') return '끝이 흔들린다. 끝까지 눈을 떼면 안 된다.';
    if (sh === '유') return '힘을 뺐다. 내가 맞서는 힘을 빌리려 든다.';
    return '꾸밈이 없다. 받고 나서가 승부다.';
  }

  // 조각이 하는 일을 한 문장으로(판 끝의 까닭에 쓴다)
  const actOf = k => k.slice(k.indexOf(' ') + 1), body = k => /^(nat|way|hand|scar):/.test(k); // 「누가 무엇을」 열쇠에서 무엇만. 특성 이름에는 빈칸이 있다
  const WORDOF = k => { const a = ART_PIECE.ACT[k], w = a && a.w && (a.w[1] || a.w[0]); return w ? w.replace(/[.]$/, '') + '.' : ''; };
  // ---------- 받는 수의 이름 ----------
  const NAME = {
    세워막기: (g, bare) => bare ? '팔을 세워 막는다' : `${J(g, '을', '를')} 세워 막는다`,
    비껴막기: (g, bare) => bare ? '팔뚝을 비스듬히 대어 받는다' : `${J(g, '을', '를')} 비스듬히 대어 받는다`,
    물러막기: () => '한 발 물러서며 막는다',
    흘려빼기: (g, bare) => bare ? '손바닥으로 흘리고 물러선다' : `${RO(g)} 흘리고 물러선다`,
    파고들기: () => '흘리면서 앞으로 들어간다',
    옆돌기: () => '옆으로 돌아 비킨다',
    낮추기: () => '몸을 낮춰 피한다',
    뛰기: () => '뛰어올라 넘긴다',
    빠지기: () => '뒤로 크게 빠진다',
    먼저치기: () => '닿기 전에 먼저 친다',
    두르기: () => '기운을 둥글게 둘러 받는다',
  };
  const RAW = { // 초보의 몸놀림
    세워막기: ['무작정 막는다', '팔에 힘을 주고 버틴다'], 비껴막기: ['되는대로 막아 본다'], 물러막기: ['뒷걸음질하며 막는다'],
    흘려빼기: ['어떻게든 밀어 낸다'], 파고들기: ['이를 악물고 부딪쳐 간다'], 옆돌기: ['냅다 옆으로 몸을 던진다'], 낮추기: ['그 자리에 주저앉는다'], 뛰기: ['펄쩍 뛴다'], 빠지기: ['허둥지둥 물러난다'], 먼저치기: ['같이 휘두른다'], 두르기: ['기운을 있는 대로 끌어올려 몸을 감싼다'],
  };

  // ---------- 설명 ----------
  const PANIC = {
    막기: ['다른 생각이 나지 않는다.', '막아야 한다. 그것밖에 모르겠다.', '맞는 것보다는 낫겠지.', '팔이 먼저 올라간다.'],
    흘리기: ['배운 대로 될지 모르겠다.', '누가 하는 걸 본 적은 있다.', '손이 떨린다. 될까.'],
    피하기: ['몸이 먼저 도망치려 한다.', '일단 안 맞고 보자.', '어디로 가야 할지는 모르겠다.'],
    되받아치기: ['무섭지만 가만히 있을 수도 없다.', '눈을 감으면 안 된다.'],
    내주기: ['하나 주고 하나 받는다. 머릿속이 하얗다.'],
  };
  const GUESS = { // [될 것 같다, 반반, 어렵다]
    막기: [['이 정도면 막을 만하다.', '팔은 저리겠지만 막힐 것 같다.'], ['막히긴 할 텐데 자신은 없다.', '버틸 수 있을지 반신반의다.'], ['밀릴 것 같다.', '저 힘을 받아 낼 자신이 없다.']],
    흘리기: [['흘려 낼 수 있을 것 같다.', '손끝에 길이 잡힌다.'], ['될 것도 같다. 늦으면 깊이 맞는다.', '한 박자만 맞으면 된다.'], ['끌려갈 것 같다.', '흘리기에는 버거워 보인다.']],
    피하기: [['발이 먼저 닿을 것 같다.', '비킬 틈이 있다.'], ['아슬아슬하다.', '피할 수도, 못 피할 수도 있다.'], ['발이 늦을 것 같다.', '피하기에는 너무 가깝다.']],
    되받아치기: [['내 손이 먼저 닿을 것 같다.', '틈이 보인다.'], ['누가 먼저일지 모르겠다.', '늦으면 깊이 맞는다.'], ['저쪽이 더 빠르다.', '욕심일지도 모른다.']],
    내주기: [['아프겠지만 저쪽도 무사하지 못한다.'], ['맞을 각오를 해야 한다.'], ['버틸 몸이 아니다.']],
  };
  // 몸짓이 그 방식에 맞는 까닭과 맞지 않는 까닭
  // {끝} 곧게 오는 것, {날} 휘두르는 것: 상대의 병기에 맞춰 바뀐다
  const WHY = {
    '세워막기+베기': ['휘두르는 {날}은 세워 받으면 멈춘다.', '옆으로 오는 힘은 버티면 죽는다.', '길이 크다. 먼저 가 서 있으면 된다.'],
    '세워막기+후리기': ['도는 힘은 세워서 끊으면 된다.', '크게 도는 만큼 막을 자리가 뻔하다.'],
    '세워막기-찌르기': ['곧게 오는 {끝}은 세워 둔 옆으로 새어 들어온다.', '점으로 오는 수를 선으로 막는 셈이다.'],
    '비껴막기+찌르기': ['곧은 {끝}은 살짝만 밀어도 빗나간다.', '비스듬히 대면 {끝}이 미끄러진다.', '곧게 오는 힘은 옆에서 미는 힘에 약하다.'],
    '비껴막기+날리기': ['비스듬히 대면 튕겨 나간다.', '맞받지 말고 스치게만 하면 된다.'],
    '비껴막기-내려치기': ['위에서 누르는 힘에 비껴 댄 손목이 꺾인다.', '내리누르는 손은 비스듬히 받아 낼 수 없다.'],
    '물러막기+내려치기': ['한 발만 물러도 내려오는 힘이 반은 빠진다.', '떨어지는 자리에서 벗어나 받으면 가볍다.', '다 내려온 뒤에 받는 편이 낫다.'],
    '물러막기+밀기': ['미는 힘은 물러나면 갈 곳을 잃는다.', '버티면 밀린다. 같이 물러나며 받으면 된다.'],
    '물러막기-날리기': ['날아오는 것 앞에서는 물러나도 소용없다.'],
    '흘려빼기+찌르기': ['곧은 힘이라 옆으로 보내기 쉽다.', '제 힘으로 지나가게 두면 된다.'],
    '흘려빼기+내려치기': ['내려오는 힘은 제 무게로 지나간다.', '방향만 틀어 주면 땅을 친다.'],
    '흘려빼기-잡기': ['흘리려고 내민 손부터 잡힌다.'],
    '파고들기+찌르기': ['지르고 나면 팔이 다 펴진다. 그 안쪽이 빈다.', '{끝}만 지나 보내면 바로 품이다.', '뻗은 만큼 거두는 데 시간이 든다.'],
    '파고들기+내려치기': ['내려친 뒤에는 바로 들어 올리지 못한다.', '다 내려오면 머리와 어깨가 빈다.'],
    '파고들기-후리기': ['휘두르는 길 안으로 걸어 들어가는 꼴이다.'], '파고들기-잡기': ['다가가면 붙들린다.'], '파고들기-베기': ['도는 {날} 안쪽은 아직 살아 있다.'],
    '옆돌기+찌르기': ['곧게 오는 수는 옆이 빈다.', '한 걸음만 돌면 허공을 지른다.', '지르는 동안에는 방향을 못 바꾼다.'],
    '옆돌기+내려치기': ['내려오는 줄에서 비켜서면 된다.', '위아래로만 온다. 옆은 비었다.'],
    '옆돌기-베기': ['옆으로 도는 {날}을 따라가는 셈이다.'], '옆돌기-후리기': ['휘두르는 쪽으로 비키면 그대로 걸린다.'],
    '낮추기+위': ['높이 온다. 숙이면 머리 위로 지나간다.', '위로 온 만큼 아래가 빈다.'], '낮추기-아래': ['낮게 오는데 몸을 낮추면 얼굴로 받는다.'], '낮추기-내려치기': ['내려오는 밑에 앉는 꼴이다.'],
    '뛰기+아래': ['낮게 온다. 발만 떼면 지나간다.', '다리만 치우면 닿을 곳이 없다.'], '뛰기-위': ['뛰면 오히려 마중 나가는 셈이다.'], '뛰기-가운데': ['그만큼 높이 뛸 수는 없다.'],
    '빠지기+베기': ['휘두르는 길이만큼만 물러나면 닿지 않는다.', '반 걸음이면 {날}이 옷만 스친다.'], '빠지기+잡기': ['손이 닿지 않으면 잡지 못한다.', '붙잡히기 전에 멀어지면 그만이다.'],
    '빠지기-찌르기': ['뒤로 가도 {끝}은 따라온다.'], '빠지기-날리기': ['물러서도 날아오는 것이 더 빠르다.'],
    '먼저치기+내려치기': ['높이 드는 동안 몸통이 훤하다.', '드는 사이에 먼저 닿을 수 있다.'], '먼저치기+베기': ['크게 휘두르기 전에 틈이 있다.'], '먼저치기-찌르기': ['저쪽 {끝}이 더 가깝다.'], '먼저치기-날리기': ['손이 닿기에는 멀다.'],
  };
  const EDGE = { 권: ['주먹', '팔'], 장: ['손바닥', '팔'], 지: ['손끝', '손'], 조: ['손끝', '손'], 각: ['발끝', '다리'], 퇴: ['발끝', '다리'], 봉: ['봉 끝', '봉'], 편: ['채찍 끝', '채찍'], 창: ['창끝', '창대'], 부: ['도끼날', '도끼날'], 암기: ['암기', '암기'], 음공: ['소리', '소리'], 독공: ['손끝', '손'] };
  const fill = (t, w, arm) => t.replace(/\{(끝|날)\}([은이을]?)/g, (m, k, jo) => { const x = arm || (EDGE[w] || ['칼끝', '날'])[k === '끝' ? 0 : 1]; return x + (jo ? (bat(x) ? jo : { 은: '는', 이: '가', 을: '를' }[jo]) : ''); });
  const PLAIN = { 막기: ['무난하게 받는 수다.', '크게 얻지도 잃지도 않는다.'], 흘리기: ['되면 틈이 생기고, 놓치면 깊이 맞는다.'], 피하기: ['비키면 다치지 않는다. 걸리면 그대로 맞는다.'], 되받아치기: ['되면 내가 먼저 닿는다. 늦으면 가장 깊이 맞는다.'] };
  const HAND = ['싸움에서 처음 꺼내 본다.', '아직 손에 익지 않았다.', '', '생각보다 손이 먼저 나간다.', '숨 쉬듯 나오는 수다.'];
  const FEAR = ['맞기만 해라.', '이거라도 해야 한다.', '배운 게 이것뿐이다.', '어디라도 닿으면 된다.'];

  // 결의 유불리를 까닭으로(docs/phases/p36-duel-affinity.md 3절). 앞이 내 수의 결, 뒤가 상대의 결. 상대의 결을 알아본 뒤에만 말한다
  const RINGSAY = {
    '유+강': ['힘으로 미는 상대다. 그 힘을 돌려주면 된다.', '세게 올수록 흘리기 좋다.'], '강+변': ['잔재주는 힘으로 밀면 무너진다.', '속이려 드는 손째 밀어붙인다.'],
    '변+쾌': ['빠른 손일수록 헛것에 먼저 나간다.', '서두르는 상대는 잘 속는다.'], '쾌+유': ['흘릴 자리를 잡기 전에 닿는다.', '부드러운 손도 빠르면 놓친다.'],
    '강-유': ['세게 칠수록 흘려 보내기 좋은 상대다.', '힘이 겉돌기 쉬운 상대다.'], '변-강': ['속임수째 밀고 들어올 상대다.', '눈속임에 흔들릴 상대가 아니다.'],
    '쾌-변': ['헛것을 칠지도 모른다.', '서두르다 속기 쉬운 상대다.'], '유-쾌': ['손을 대기 전에 지나갈 만큼 빠르다.', '흘리기에는 저쪽이 너무 빠르다.'],
  };

  function make(B, foeId, MV) {
    const me = () => B.fighters.me, foe = () => B.fighters[foeId], rot = {}, log = { fooled: 0, saw: 0, gave: 0, took: 0, enter: 0, forms: {}, last: null, clash: '' };
    const turn = (key, l) => { rot[key] = (rot[key] ?? Math.floor(Math.random() * l.length)) + 1; return l[rot[key] % l.length]; };
    const sight = () => BOUT.sightOf(B, foeId);
    // 부위를 부르는 이름: 어깨와 다리는 왼쪽·오른쪽까지
    const spotName = line => { const s = /^왼/.test(line.part) ? '왼 ' : /^오른/.test(line.part) ? '오른 ' : ''; return /어깨|손목|허벅지|무릎/.test(line.at) ? s + line.at : line.at; };
    // 손에 익은 정도의 말. 「처음 꺼낸다」는 정말 한 번도 쓰지 않았을 때만
    const handWord = (n, h, fu) => { const st = BOUT.handStep(h), used = fu || (B.formUse || {})[n]; return st <= 1 ? HAND[used ? 1 : 0] : HAND[st]; };
    const wpn = f => MOVES.wpnKey((f.forms || [])[0]);

    // 상대가 먼저 거리를 바꾸고 들어오면 그것부터 말한다
    function foeLine(plan) {
      const step = (plan.pre || []).filter(e => e.k === 'gap' && !e.told).map(e => { const t = BOUT.say(B, e); e.told = true; return t; }).filter(Boolean).join(' ');
      const away = plan.sp && sight() > 0 && /^(fly|mind)$/.test(plan.sp.id) && (plan.shownLine || plan.line); // 손이 움직이지 않는 수는 몸짓 대신 기운을 적는다
      if (away) MV.foePlan = plan;
      const id = plan.sp && plan.sp.id, body = id === 'heir' ? foeLine0({ ...plan, art: null }) : id === 'feign' || away ? '' : foeLine0(plan); MV.foePlan = plan; // 거짓 패배는 치는 몸짓이 보이지 않고, 감추던 초식은 이름을 모른다
      return [step, body, plan.sp ? emitLine(plan) : ''].filter(Boolean).join(' ');
    }
    // 상대가 기를 밖으로 내려 한다(docs/phases/p37-energy.md 5절). 눈높이가 낮으면 이상한 빛만 보인다
    const EMITSAY = {
      qiblade: (w, a) => a ? `${a}에 푸르스름한 기운이 어렸다.` : '손끝에서 바람이 먼저 인다.',
      silk: () => '기운이 실처럼 풀려 공중에 떠 있다.',
      gang: (w, a) => `${a || '주먹'}에 ${J(BOUT.qiWord(w, 2), '이', '가')} 맺혔다. 눈이 시리다.`,
      shot: w => `뭉친 ${J(BOUT.qiWord(w, 2), '이', '가')} 금방이라도 떨어져 나올 듯하다.`,
      ring: () => '강기의 고리가 겹겹이 벌어진다. 비켜설 자리가 좁다.',
      fly: (w, a, n, at) => a ? `${J(n, '이', '가')} 병기를 손에서 놓았다. ${J({ 부: '도끼', 편: '채찍' }[w] || w, '이', '가')} 허공에 떠올라 내 ${J(at, '을', '를')} 겨눈다.` : `${J(n, '이', '가')} 멀찍이 선 채로 손을 든다. 내 ${at} 앞의 공기가 우그러진다.`,
      mind: (w, a, n, at) => `${J(n, '은', '는')} 가만히 서 있다. 그런데 내 ${J(at, '이', '가')} 먼저 서늘해진다.`,
    };
    // 기를 내는 수가 아닌 한 판에 한 번의 수: 마기 폭주, 거짓 패배, 합일의 수
    const WAYSAY = {
      erupt: n => `${n}의 어깨 위로 검은 기운이 솟는다.`,
      feign: (n, bare) => `${n}의 무릎이 꺾인다. ${bare ? '주먹은 아직 풀지 않았다.' : '손은 아직 병기를 놓지 않았다.'}`,
      heir: n => `${n}의 자세가 바뀐다. 이제껏 보이지 않던 자세다.`,
      unity: (n, bare) => `${n}에게서 치겠다는 뜻이 보이지 않는다. ${bare ? '주먹이' : '병기가'} 먼저 와 있다.`,
    };
    const STEEL = { 검: '칼끝', 도: '도날', 창: '창끝', 봉: '봉 끝', 부: '도끼날', 편: '채찍 끝' };
    function emitLine(plan) {
      const lv = sight(), w = BOUT.wKey(plan.form);
      if (WAYSAY[plan.sp.id] || plan.sp.unity) return (WAYSAY[plan.sp.id] || WAYSAY.unity)(B.fighters[plan.who].n, MV.bare(B.fighters[plan.who]));
      if (lv === 0) return turn('em0', ['그런데 눈이 부시다. 저게 뭔지 모르겠다.', '닿지도 않았는데 살갗이 따갑다.']);
      return EMITSAY[plan.sp.id](w, STEEL[w], B.fighters[plan.who].n, spotName(plan.shownLine || plan.line));
    }
    // 막는 병기가 그 기운을 견디는가. 판정기의 급 차이 그대로 말한다
    function emitNote(m, plan) {
      const sp = plan.sp, lv = sight(); if (!sp || !sp.emit || lv === 0) return '';
      const a = me(), gap = sp.tier - BOUT.energy.tierOf(a), g = MV.guardNoun(a), bare = MV.bare(a);
      if (m.guard === '막기') return gap > 0 ? (sp.tier >= 2 && !bare && !B.spec.spar && (a.blade || 0) < 3 ? `기를 두르지 못하면 ${g}째 끊길 수 있다.` : '맨 힘으로 막을 수 있는 기운이 아니다.').replace('기를 두르지 못하면', BOUT.energy.tierOf(a) ? '내 기운으로는 모자란다.' : '두를 기운이 없다.') : '나도 기운을 두르면 받아 낼 수 있다.';
      if ((sp.guards[m.guard] || 0) < .15) return '';
      if (sp.id === 'mind') return { 흘리기: '보이지 않으니 흘릴 데를 모른다.', 피하기: '어느 쪽에서 오는지 보이지 않는다.', 되받아치기: '먼저 칠 틈이 보이지 않는다.' }[m.guard] || '';
      if (sp.id === 'fly' && m.guard === '흘리기') return '흘려도 허공에서 다시 꺾여 들어온다.';
      return { 흘리기: '기운이 가늘어 흘릴 데가 없다.', 피하기: '덮는 자리가 넓어 비키기 어렵다.', 되받아치기: '저쪽 몸은 멀리 있다. 먼저 닿기 어렵다.' }[m.guard] || '';
    }
    // 지금 거리를 한마디로. 긴 병기를 든 쪽이 누구인지로 말한다
    function gapLine(g) {
      const a = me(), f = foe(), r = BOUT.reachGain(B, a, f, null, g), mt = J(MV.tipNoun(a), '이', '가'), ft = J(MV.tipNoun(f), '이', '가');
      if (g === 2) return r > .3 ? `사이가 멀다. 내 ${mt} 먼저 닿는 거리다.` : r < -.3 ? `사이가 멀다. ${f.n}의 ${ft} 먼저 닿는 거리다.` : '사이가 멀다. 누구든 먼저 들어가야 닿는다.';
      if (g === 0) return r > .3 ? `바짝 붙어 있다. ${J(f.n, '은', '는')} 팔을 다 펴지 못한다.` : r < -.3 ? '바짝 붙어 있다. 내 팔을 다 펼 자리가 없다.' : '바짝 붙어 있다. 숨소리까지 들린다.';
      return '한 걸음이면 닿는 거리다.';
    }
    // 거리를 바꾸는 수의 설명
    function moveSub(m) {
      const a = me(), f = foe(), lv = sight(), ft = MV.tipNoun(f), mt = MV.tipNoun(a);
      if (lv === 0) return m.move === 'in' ? '무섭지만 가까이 가야 닿는다.' : '너무 가깝다. 일단 떨어지고 싶다.';
      if (m.move === 'in') return `${m.to === 0 ? `품 안에서는 ${f.n}의 ${ft}${bat(ft) ? '이' : '가'} 제 힘을 못 낸다.` : `이대로는 ${ft}만 내게 닿는다.`} 막히면 몸이 드러난다.`;
      return m.to === 2 ? `멀어지면 내 ${mt}${bat(mt) ? '이' : '가'} 먼저 닿는다. 대신 얕게 들어간다.` : `이렇게 붙어서는 ${mt}에 힘이 실리지 않는다. 대신 얕게 들어간다.`;
    }
    function foeLine0(plan) {
      const f = B.fighters[plan.who], n = f.n, line = plan.shownLine || plan.line; if (!line) return MV.foeLead(plan);
      MV.foePlan = plan;
      const lv = sight(), at = spotName(line), w = MOVES.wpnKey(plan.form);
      if (plan.seenFake && plan.decoy) return turn('seen', SEEN)(n, spotName(plan.decoy), at);
      if (lv === 0) { const x = turn('dark' + BOUT.SPOTS[line.at].h, DARK[BOUT.SPOTS[line.at].h]); return typeof x === 'function' ? x(n) : x; }
      if (lv === 1) return turn('dim', DIM)(n, at).replace('손놀림은', '움직임은');
      if (f.beast) return `${window.BOUT_BEAST.come(f, plan.form, turn('to', [`내 ${J(at, '을', '를')} 향해`, `내 ${J(at, '을', '를')} 노리고`]))}${lv > 2 ? ' ' + tellOf(B, plan, line) : ''}`;
      const to = turn('to', [`내 ${J(at, '을', '를')} 향해`, `내 ${J(at, '을', '를')} 노리고`]);
      const base = `${J(n, '이', '가')} ${to} ${OBJ[w] || '주먹을'} ${COME[line.way](w, line.at)}.${plan.art ? ` 「${plan.art}」${bat(plan.art) ? '이다' : '다'}.` : ''}`;
      // 속임수일 때 「너무 뻔하다」는 느낌이 스치기도 한다. 진짜 수에도 가끔 그런다(이 말만 보고 알아맞히지 못하게)
      if (lv === 2) return Math.random() < (plan.fake ? .35 : .07) ? `${base} 너무 뻔해 보인다.` : base;
      return `${base} ${tellOf(B, plan, line)}`;
    }

    // 몸짓이 지금 공격에 맞는가를 한 문장으로
    function whyOf(m, line, w) {
      const bz = foe().beast && window.BOUT_BEAST, arm = bz && bz.armOf(foe(), MV.foePlan && MV.foePlan.form && MV.foePlan.form.n).n;
      const h = BOUT.SPOTS[line.at].h, pos = m.adj > .04, neg = m.adj < -.04; if (!pos && !neg) return '';
      const s = pos ? '+' : '-', keys = [`${m.mode}${s}${['아래', '가운데', '위'][h]}`, `${m.mode}${s}${line.way}`], k = keys.find(x => WHY[x]);
      if (bz && k) { const l = bz.fit(WHY[k]); return l.length ? fill(turn('b' + k, l), w, arm) : ''; }
      return k ? fill(turn(k, WHY[k]), w) : '';
    }
    // 병기끼리의 유불리(bout.js armsGuard와 같은 조건)
    function armNote(m, w) {
      if (foe().beast) return '';
      const mine = wpn(me()), bare = /^(권|장|지|조|각|퇴|독공|음공)$/.test(mine);
      if (m.guard === '막기' && bare && /^(검|도|부|창)$/.test(w) && me().qiLv < 3) return turn('arm맨', ['맨팔로 날을 받는 셈이다.', '날 앞에 팔을 내미는 꼴이다.']);
      if (m.guard === '막기' && !bare && /^(도|부)$/.test(w)) return turn('arm도', ['막는 병기째 밀릴 무게다.', '맞받으면 손목부터 울린다.']);
      if (m.guard === '흘리기' && mine === '검' && /^(도|부)$/.test(w)) return turn('arm검', ['무거운 날은 검으로 비켜 보내기 좋다.', '한번 휘두르면 멈추지 못하는 병기다.']);
      if (w === '편' && /막기|흘리기/.test(m.guard)) return '채찍은 막아도 휘어 감겨 든다.';
      return '';
    }
    // 하고 나면 어떻게 되는가. 앞의 것일수록 급하다. 판정기 값이 그럴 때만 말한다
    function after(m, plan) {
      const a = me(), f = foe(), heavy = /강|중/.test(plan.shown || plan.myo);
      const twice = late => { const q = BOUT.queueX(B, 5, { me: a.t + late, [f.id]: Math.max(B.clock, f.t) + BOUT.baseWait(B, f) }).map(x => x.id), i = q.indexOf(f.id), j = q.indexOf('me'); return i >= 0 && (j < 0 || i < j); };
      if (m.guard === '막기' && a.sta < .3) return '내 숨이 얼마 남지 않았다. 오래는 못 받는다.';
      if (m.enter) return '되면 숨 돌릴 틈 없이 내가 친다.';
      if (m.late && twice(m.late)) return '대신 저쪽이 한 번 더 온다.';
      if (m.guard === '막기' && f.sta < a.sta - .15) return '이렇게 버티면 저쪽 숨이 먼저 찬다.';
      if (m.guard === '막기' && heavy) return '막아도 팔이 울린다.';
      if (m.late) return '덜 다치지만 내 차례가 늦어진다.';
      if (m.guard === '흘리기') return '놓치면 더 깊이 맞는다.';
      if (m.guard === '되받아치기') return '늦으면 가장 깊이 맞는다.';
      return '';
    }
    function tradeSub(m, lv) {
      const a = me(), f = foe(), at = m.part, w = /다리/.test(at) ? '다리를 절게 된다.' : at === '몸통' ? '옆구리에 상처가 남는다.' : '팔에 상처가 남는다.';
      if (lv === 0) return turn('p내', PANIC.내주기);
      if (a.hp < .35) return '이 몸으로 받으면 내가 먼저 쓰러질지도 모른다.';
      if (f.hp < .3) return `${w} 그래도 여기서 끝낼 수 있다.`;
      return `${w} 저쪽 목은 그보다 비싸다.`;
    }
    // 호신강기의 설명: 무엇을 막고 무엇에 깨지는가, 깨지면 갈래마다 어떻게 되는가
    function shellSub(plan) {
      const a = me(), sp = plan.sp, t = sp ? sp.tier : 0;
      if (t >= 3) return '저것 앞에서는 종잇장이나 다름없다.';
      if (t >= 2) return `강기에는 금이 간다. ${{ 마공: '깨지면 저쪽도 함께 휩쓸린다.', 정종: '깨져도 흩어지기 전에 거둘 수 있다.', 사공: '깨진 조각에 저쪽 발이 미끄러질 것이다.' }[a.way] || '깨지면 몸이 빈다.'}`;
      return a.qi < .4 ? '강기가 아니면 거의 다 막는다. 내력이 얼마 남지 않는다.' : '강기가 아니면 거의 다 막는다. 내력이 많이 든다.';
    }
    function subOf(m, plan, lv) {
      const line = plan.shownLine || plan.line;
      if (m.shell) return shellSub(plan);
      if (m.trade) return tradeSub(m, lv);
      if (m.trap) return turn('trap', ['저쪽은 내가 속은 줄 안다. 진짜가 나오기 전이 틈이다.', '속이려고 손을 한 번 더 썼다. 그만큼 늦다.', '눈속임을 하는 동안에는 제 몸을 지키지 못한다.']);
      if (lv === 0) return turn('p' + m.guard, PANIC[m.guard]);
      const en = emitNote(m, plan); if (en) return en;
      const af = lv >= 2 && guardN % 3 === 0 ? BOUT.affNote(plan.form, m.guard, B.fighters[plan.who]) : ''; if (af) return af;
      const past = m.strategy ? '아까 당한 것을 고쳐 받는다.' : MV.guardNote(plan.shown || plan.myo, m.guard), hand = m.form ? handWord(m.form, m.hand, m.fu) : '';
      if (lv === 1) return [turn('g' + m.guard + (m.p >= .6 ? 0 : m.p >= .4 ? 1 : 2), GUESS[m.guard][m.p >= .6 ? 0 : m.p >= .4 ? 1 : 2]), hand || past].filter(Boolean).join(' ');
      const wk = MOVES.wpnKey(plan.form), arm = guardN % 2 ? armNote(m, wk) : '', why = arm || whyOf(m, line, wk) || armNote(m, wk), next = lv === 3 || !why ? after(m, plan) : '';
      return [why, hand || past || next].filter(Boolean).join(' ') || turn('pl' + m.guard, PLAIN[m.guard]);
    }
    function nameOf(m, plan, lv) {
      const a = me(), bare = MV.bare(a), g = MV.guardNoun(a), line = plan.shownLine || plan.line;
      if (m.trade) return `${J(spotName(line), '을', '를')} 내주고 목을 노린다`;
      if (m.trap) return turn('trapn', ['속은 척하다가 파고든다', '눈속임을 못 본 척 먼저 찌른다'].map(x => bare ? x.replace('찌른다', '친다') : x));
      if (m.form) return `「${m.form}」${bat(m.form) && bat(m.form) !== 8 ? '으로' : '로'} ${m.guard === '막기' ? '막아 낸다' : '흘려 낸다'}`;
      if (lv === 0) return turn('raw' + m.mode, RAW[m.mode]);
      return NAME[m.mode](g, bare);
    }
    // 떠오르는 수: 눈높이가 낮으면 둘, 어렴풋하면 셋, 보이면 넷. 넷을 넘지 않는다
    let guardN = 0;
    function guards(plan) {
      const lv = sight(), all = BOUT.guardMoves(B, plan), pickR = l => l[Math.floor(Math.random() * l.length)], out = []; guardN++;
      if (!all.length) return null;
      const by = g => all.filter(m => m.guard === g && !m.form && !m.trap && !m.shell), shell = all.find(m => m.shell), best = l => l.slice().sort((x, y) => y.p - x.p), forms = best(all.filter(m => m.form)), trap = all.find(m => m.trap), give = all.find(m => m.trade), counter = all.find(m => m.guard === '되받아치기' && !m.trap);
      const add = m => { if (m && !out.includes(m) && !out.some(x => x.mode === m.mode && !!x.form === !!m.form)) out.push(m); };
      if (lv === 0) { add(pickR(by('막기'))); add(pickR(by('피하기').concat(by('흘리기').filter(m => !m.enter)))); if (give && me().hp < .4) add(give); }
      else {
        const some = g => { const l = best(by(g)); return lv === 1 ? pickR(l) : lv === 2 ? pickR(l.slice(0, 2)) : pickR(l.filter(m => m.p >= l[0].p - .07).slice(0, 2)); };
        if (trap) add(trap);
        // 수비 초식은 한 번 걸러 그 받는 법의 자리를 대신한다
        const f = forms.length && guardN % 2 ? forms[Math.floor(guardN / 2) % forms.length] : null;
        for (const g of ['막기', '흘리기', '피하기']) add(f && f.guard === g ? f : some(g));
        const open = counter && counter.adj > -.04 ? counter : null, enter = all.find(m => m.enter && m.adj > 0), spare = pickR(best(all.filter(m => !m.form && !m.trap && !m.trade && !m.shell && m.guard !== '되받아치기')).slice(0, 5));
        if (shell && (guardN % 2 || me().hp < .45 || (plan.sp && plan.sp.tier < 2))) add(shell);
        const ring = [open, give, enter, spare].filter(Boolean), extra = [give && (me().traits || []).includes('천살성') ? give : null, ...ring.slice(guardN % ring.length), ...ring].filter(Boolean);
        for (const m of extra) if (out.length < (lv === 1 ? 3 : 4)) add(m);
        if (lv === 1 && give && out.length === 3 && !trap && guardN % 2) out[1] = give;
      }
      const SPOT = { 막기: ['blade', 'torso'], 흘리기: ['wrist', 'flank'], 피하기: ['legs', 'flank'], 되받아치기: ['face', 'torso'], 내주기: ['neck', 'face'] }, used = new Set();
      // 몸이 기우는 수: 보는 눈이 있으면 가장 나은 수의 빛이 크다. 초보의 빛은 모두 흔들린다
      const top = lv >= 2 ? best(out.slice(0, 4).filter(m => !m.trade))[0] : null;
      return out.slice(0, 4).map(m => { const at = SPOT[m.guard].concat(['torso', 'flank', 'legs', 'wrist', 'face']).find(x => !used.has(x)); used.add(at);
        return { at, feel: m === top ? 'lean' : lv === 0 ? 'waver' : '', name: nameOf(m, plan, lv), sub: subOf(m, plan, lv), art: '', react: { guard: m.guard, mode: m.mode, strategy: m.strategy || null, form: m.form || null, trap: !!m.trap } }; });
    }

    // ---------- 내 공격의 설명 ----------
    function attack(L) {
      const c = L.choice; if (!c || c.kind !== 'atk' || !c.form) return L;
      const lv = sight(), h = c.form.hand == null ? '' : handWord(c.form.n, BOUT.handOf(B, me(), c.form), c.form.fu);
      if (c.move) return L; // 거리를 바꾸는 수는 까닭이 이미 적혀 있다
      if (/^(erupt|feign|heir)$/.test(c.special || '')) return L; // 갈래의 한 수는 한 판에 한 번이라 설명을 줄이지 않는다
      if (c.special === 'doom') return L; // 죽을 수 있다는 말은 줄이지 않는다
      if (BOUT.energy.EMIT_BY[c.special]) return L; // 기를 내는 수는 드는 내력과 쓸모가 이미 적혀 있다
      if (lv === 0) { L.sub = [turn('fear', FEAR), h].filter(Boolean).join(' '); return L; }
      const f = foe(), q = BOUT.peekX(B, c.myo, foeId, c.form), own = q.findIndex(x => x.id !== 'me'), sure = f.info && f.info.spdK;
      let next = '';
      if (lv >= 2 && sure) next = own > 0 ? '저쪽이 움직이기 전에 한 번 더 칠 수 있다.' : q[1] && q[1].id !== 'me' ? '치고 나면 저쪽이 두 번 온다.' : '';
      const first = String(L.sub || '').split(/(?<=\.)\s/)[0];
      const fam = BOUT.MYO[c.myo] && BOUT.MYO[c.myo].fam, st = f.info && f.info.styK ? f.sty : null, rk = fam && st ? (BOUT.BEAT[fam] === st ? `${fam}+${st}` : BOUT.BEAT[st] === fam ? `${fam}-${st}` : '') : '';
      const rel = lv >= 2 && B.turn > 2 && !c.special ? BOUT.affOf(B, me(), f, c.form) : { v: 0 }, afWhy = rel.v && B.turn % 2 ? turn('aff' + rel.v, rel.v > 0 ? ['내 기운이 저쪽 기운을 누른다.', '기운으로는 내가 이긴다.'] : ['저쪽 기운이 내 기운을 누른다.', '기운으로는 밀린다. 손으로 이겨야 한다.']) : '';
      const ringWhy = afWhy || (lv >= 2 && rk && !c.special ? turn('ring' + rk, f.beast ? window.BOUT_BEAST.fit(RINGSAY[rk]).concat('덤비는 버릇이 보인다. 이 수가 맞는다.').slice(0, 2) : RINGSAY[rk]) : '');
      if (!h && !next && !ringWhy) return L;
      L.sub = [next && /차례/.test(first) ? next : first, ringWhy || h || (!/차례/.test(first) ? next : '')].filter(Boolean).join(' ');
      return L;
    }

    // ---------- 일어난 일 ----------
    const BLOW = { 세워막기: '세워 막았다', 비껴막기: '비스듬히 밀어 냈다', 물러막기: '물러서며 받아 냈다', 흘려빼기: '옆으로 흘려보냈다', 파고들기: '흘리며 품으로 들어섰다', 옆돌기: '옆으로 돌아 비켰다', 낮추기: '몸을 낮춰 머리 위로 보냈다', 뛰기: '뛰어올라 발밑으로 보냈다', 빠지기: '물러나 닿지 않게 했다' };
    const blowOf = e => { const h = BOUT.SPOTS[e.at] ? BOUT.SPOTS[e.at].h : 1; return e.mode === '낮추기' && h === 0 ? '몸을 웅크려 넘겼다' : e.mode === '뛰기' && h > 0 ? '뛰어오르며 비켜 냈다' : BLOW[e.mode]; };
    // 흐름이 뒤집힌 순간에만 한마디 붙인다
    function event(e) { const bz = foe().beast && window.BOUT_BEAST, s0 = eventLine(e), s = !bz ? s0 : e.to === 'me' && e.mode && e.at && /^(block|parry|evade)$/.test(e.k) ? bz.clean(s0) : e.k === 'end' ? s0 : BOUT.say(B, e); return s && e.turnover ? `${s} ${e.turnover === 'me' ? turn('to+', ['눌리던 기세가 뒤집혔다.', '이제 내가 몰아칠 차례다.']) : turn('to-', [`${foe().n}에게 기세를 빼앗겼다.`, '쥐고 있던 흐름이 넘어갔다.'])}` : s; }
    function eventLine(e) {
      const f = foe(), n = f.n;
      if (e.to === 'me' && ['hit', 'break', 'slip', 'counter'].includes(e.k)) log.got = e;
      if (e.to === 'me' && e.fake) log.fooled++;
      if (e.k === 'fall') return '';
      if (e.doom && e.who === 'me') return e.k === 'hit' ? `막지 않았다. 「${e.art}」에 남은 것을 다 실었다. ${n}의 몸 깊이 들어갔다.` : `목숨을 던진 「${e.art}」${bat(e.art) ? '이' : '가'} 빗나갔다. ${J(n, '이', '가')} 몸을 틀었다.`;
      if (e.doom) return `막지 않은 몸에 「${e.art}」${bat(e.art) ? '이' : '가'} 그대로 박혔다.`;
      if (e.trade === 'gave' && e.to === 'me') { log.gave++; return `${J(spotAt(e), '을', '를')} 내주었다. ${J('「' + e.art + '」', '이', '가')} ${/^(권|장|지|조|각|퇴|봉)$/.test(wpn(f)) ? '뼈를 울리는' : '살을 가르는'} 순간, 나는 물러서지 않았다.`; }
      if (e.trade === 'fooled' && e.to === 'me') { log.fooled++; return `내준 자리로 오지 않았다. ${J(spotAt(e), '이', '가')} 비어 있었다. 「${e.art}」에 깊이 맞았다.`; }
      if (e.trade === 'took' && e.who === 'me') { if (e.k === 'evade') return `목을 노린 「${e.art}」${bat(e.art) ? '이' : '가'} 한 치 모자랐다. ${J(n, '이', '가')} 고개를 젖혔다.`; log.took++; return `가까워진 만큼 내 수도 닿는다. 「${e.art}」${bat(e.art) ? '이' : '가'} ${n}의 목덜미를 파고들었다.`; }
      if (e.trade === 'gave' && e.who === 'me') return `${J(n, '은', '는')} 피하지 않았다. 「${e.art}」${bat(e.art) ? '을' : '를'} 몸으로 받으며 들어온다.`;
      if (e.trade === 'took' && e.to === 'me') return e.k === 'evade' ? `살을 내주고 들어온 ${MV.tipNoun(f)}${bat(MV.tipNoun(f)) ? '이' : '가'} 내 목을 스치고 지나갔다.` : `살을 내주고 뼈를 노린 수였다. ${n}의 「${e.art}」${bat(e.art) ? '이' : '가'} 내 목덜미에 닿았다.`;
      if (e.k === 'clash') { if (e.step === 'end') log.clash = e.how; return BOUT.say(B, e); }
      if (e.k === 'aff') { if (e.both) log.aff = (e.who === 'me') === (e.v > 0) ? 1 : -1; return BOUT.say(B, e); }
      if (e.k === 'piece' && !e.snap) { const k = e.who + ' ' + e.act; (log.act = log.act || {})[k] = (log.act[k] || 0) + 1; }
      if (e.k === 'leave' || /^(erupt|settle|feign|heir|grace)$/.test(e.k) || e.shell || e.unity) { if (e.crack) log.crack = e.to; if (e.unity && ['hit', 'break', 'slip'].includes(e.k)) log.unity = e.who; if (e.who === 'me' && ['hit', 'break', 'slip'].includes(e.k)) log.last = e; return BOUT.say(B, e); }
      if (e.recoil) log.recoil = e.who;
      if (e.k === 'snap') { log.snap = e.who; return BOUT.say(B, e); }
      if (e.emit && ['hit', 'break', 'slip', 'block', 'parry', 'evade'].includes(e.k)) { if (e.who === 'me' && ['hit', 'break', 'slip'].includes(e.k)) log.last = e; return BOUT.say(B, e); }
      if (e.to === 'me' && ['block', 'parry', 'evade'].includes(e.k)) {
        if (e.gform) { log.forms[e.gform] = 1; return `「${e.gform}」. ${n}의 「${e.art}」${bat(e.art) ? '이' : '가'} 힘을 잃고 비껴갔다.`; }
        if (e.mode === '파고들기') log.enter++;
        const did = e.at && blowOf(e);
        if (did && e.fakeAt && e.fakeAt !== e.at) return `${e.fakeAt} 쪽으로 오는 척하던 「${e.art}」${bat(e.art) ? '이' : '가'} ${spotAt(e)} 쪽으로 꺾였다. 가까스로 ${did}.`;
        if (did) return `${spotAt(e)} 쪽으로 온 「${e.art}」${bat(e.art) ? '을' : '를'} ${did}.`;
      }
      const base = MV.say(e); if (!base) return base;
      if (e.to === 'me' && e.k === 'counter') { log.saw++; return base; }
      if (e.to === 'me' && e.fake && e.fakeAt) return `${base} ${J(e.fakeAt, '은', '는')} 눈속임이었다. 처음부터 ${J(e.at, '을', '를')} 노리고 있었다.`;
      if (e.who === 'me' && ['hit', 'break', 'slip'].includes(e.k)) log.last = e;
      return base;
    }
    const spotAt = e => e.at || '몸';
    // 무엇이 승부를 갈랐나. 이 판에서 실제로 일어난 일만 말한다
    function why(r) { const s = why0(r), f = foe(), lost = /패$/.test(r.stage), h = r.wound || {}, sp = !!B.spec.spar; if (r.fled || !lost && s) return s;
      const last = log.got, blow = last && last.at ? `${last.art && !/^(평수|기본)/.test(last.art) ? `${J(f.n, '의', '의')} 「${last.art}」` : `${f.n}의 마지막 수`}${bat(last.art && !/^(평수|기본)/.test(last.art) ? last.art : '수') ? '이' : '가'} ${last.at}에 닿았다.` : '';
      if (!lost) return s; const low = me().sta < .25 ? (sp ? '숨이 차서 더는 받을 수가 없었다.' : '숨이 바닥나 더는 버틸 수 없었다.') : h.lv >= 2 ? `다친 ${J(h.part, '이', '가')} 말을 듣지 않았다.` : ''; return [blow, s || low].filter(Boolean).join(' ');
    }
    function why0(r) {
      const f = foe(), win = /승$/.test(r.stage) && r.stage !== '무승부', lost = /패$/.test(r.stage), n = f.n; if (r.fled) return '';
      const gf = Object.keys(log.forms)[0];
      if (win && log.clash === 'win') return '내력을 맞댄 자리에서 이미 기울었다.';
      if (win && log.snap && log.snap !== 'me') return `${n}의 병기가 부러진 뒤로는 싸움이 아니었다.`;
      if (lost && log.clash === 'lose') return '내력을 맞댄 자리에서 속이 상했다. 그 뒤로 힘이 돌아오지 않았다.';
      if (lost && log.snap === 'me') return '병기가 부러진 뒤로는 받을 것이 없었다.';
      if (win && log.unity === 'me') return '병기와 몸이 하나였던 그 한 수에서 이미 끝난 싸움이었다.';
      if (lost && log.unity === f.id) return `${n}과 병기가 하나로 보이던 순간이 있었다. 그때 졌다.`.replace(`${n}과`, J(n, '과', '와'));
      if (win && log.recoil === f.id) return `${n}의 떠 있던 병기를 떨어뜨린 것이 컸다. 그 뒤로 숨이 흐트러졌다.`;
      if (win && log.crack === f.id) return `${n}의 몸을 감싼 기운이 깨진 뒤로 판이 기울었다.`;
      if (lost && log.crack === 'me') return '몸을 감싼 기운이 깨진 자리로 수가 들어왔다. 그 뒤로 버티지 못했다.';
      if (win && log.aff > 0) return '타고난 기운이 맞섰을 때부터 내 쪽이 위였다.'.replace('타고난 기운이', '기운과 기운이');
      if (lost && log.aff < 0) return '기운에서 이미 눌렸다. 같은 사람을 다시 만난다면 다른 수로 맞서야 한다.';
      const oft = Object.entries(log.act || {}).filter(([k, v]) => v >= 2 && k.startsWith((win ? 'me' : f.id) + ' ')).map(([k, v]) => [actOf(k), v]).filter(([k]) => !(ART_PIECE.ACT[k] && ART_PIECE.ACT[k].flaw)).sort((x, y) => y[1] - x[1])[0], flaw = lost && Object.keys(log.act || {}).map(k => [k.split(' ')[0], actOf(k)]).find(([w, k]) => w === 'me' && ART_PIECE.ACT[k] && ART_PIECE.ACT[k].flaw);
      if (flaw && guardN % 2) return `${body(flaw[1]) ? '내 몸의 약한 데가' : '내 무공의 허술한 데가'} 드러났다. ${WORDOF(flaw[1])}`;
      if (oft && guardN % 2) { const o = oft[0], h = body(o); return win ? `상대는 끝내 내 ${h ? '손에' : '무공에'} 익숙해지지 못했다. ${WORDOF(o)}` : `${n}의 ${h ? '손을' : '무공을'} 끝내 풀지 못했다. ${WORDOF(o)}`; }
      if (win) return log.took ? `살을 내준 한 수가 ${n}의 숨통을 틀어쥐었다.` : log.enter > 1 ? '흘리고 파고든 걸음이 판을 가져왔다.' : f.info && f.info.habitK ? `${n}의 버릇을 알아본 뒤로 판이 기울었다.` : gf ? `「${gf}」${bat(gf) && bat(gf) !== 8 ? '으로' : '로'} 받아 낸 뒤부터 흐름이 바뀌었다.` : log.last && log.last.crit ? `「${log.last.art}」${bat(log.last.art) ? '이' : '가'} 급소에 닿은 것이 컸다.` : f.sta < .3 ? `${n}의 숨이 먼저 바닥났다.` : '';
      if (lost) return log.fooled > 1 ? `${n}의 눈속임에 거듭 넘어갔다.` : log.gave && !log.took ? '내준 만큼 돌려받지 못했다.' : (f.realm || 0) > (me().realm || 0) ? '끝까지 손이 보이지 않았다. 아직 넘볼 ' + (f.beast ? '짐승이' : '사람이') + ' 아니다.' : me().sta < .25 ? '숨이 먼저 바닥났다.' : f.readMe && f.readMe.habitK ? `${J(n, '이', '가')} 내 버릇을 읽고 있었다.` : '';
      return '';
    }
    // 공력대결의 한 숨: 붙은 자리로 느껴지는 상대의 뜻과 떠오르는 수 넷. 느낌은 틀릴 수 있다
    const FELT = {
      push: ['저쪽에서 힘이 한꺼번에 밀려온다.', '팔을 타고 뜨거운 것이 밀고 들어온다.'],
      hold: ['아무리 밀어도 꿈쩍하지 않는다. 버티고 있다.', '저쪽 힘이 벽처럼 서 있다.'],
      turn: ['미는 힘이 어딘가로 새어 나간다. 옆으로 돌리려는 것이다.', '맞댄 자리가 미끄럽다. 힘을 비켜 보내려 한다.'],
    };
    const RAWFELT = { push: '밀고 들어오는 것 같다.', hold: '버티고 있는 것 같다.', turn: '힘을 빼는 것 같다.' };
    function clash() {
      const C = B.clash, lv = sight(), a = me(), f = foe();
      const where = !C.round ? '' : C.press > .35 ? `${f.n}의 어깨가 떨린다.` : C.press < -.35 ? '내 팔꿈치가 접히기 시작했다.' : '';
      const low = a.qi < .25 ? '단전이 바닥을 보인다.' : '';
      const felt = lv === 0 ? `팔이 떨려 잘 모르겠다. ${RAWFELT[C.felt]}` : turn('felt' + C.felt, FELT[C.felt]);
      const li = (at, way, name, sub, tone) => ({ at, name, sub, tone, choice: { kind: 'clash', way } });
      return { lead: [where, felt, low].filter(Boolean).join(' '), lights: [
        li('torso', 'push', '남은 내력을 밀어 넣는다', '버티는 상대를 무너뜨린다. 힘을 비켜 보내면 헛심만 쓴다.', 'atk'),
        li('wrist', 'hold', '숨을 붙들고 버틴다', '비켜 보내려는 손을 붙잡는다. 한꺼번에 밀고 오면 밀린다.', 'def'),
        li('flank', 'turn', '밀려오는 힘을 옆으로 돌린다', '밀고 오는 힘을 헛되게 한다. 버티는 상대에게는 소용없다.', 'def'),
        li('legs', 'off', '손을 떼고 물러난다', C.press < -.25 ? '지금 떼면 따라온 기운에 조금 다친다.' : '승부를 미루고 거리를 둔다.', 'rest'),
      ] };
    }
    // 초식이 손에 익은 정도(여럿이 싸우는 화면의 초식 패 설명에 쓴다)
    const handSay = form => form && form.hand != null ? handWord(form.n, BOUT.handOf(B, me(), form), form.fu) : '';
    return { sight, handSay, gapLine, moveSub, foeLine, guards, attack, event, why, clash, log, wpn };
  }
  window.DUELSAY = { make, WHY, NAME, RAW, PANIC, GUESS, HAND };
})();
