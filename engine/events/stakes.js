// 판의 크기(2026-12-02, docs/사용자-요구-점검표.md H2·Q2): 액수만 키우지 않는다. 내 처지가 오르면 상대·무대·걸린 것이 바뀐다.
// 털이는 고을 부호의 곳간 → 도시 전장의 금고 → 세가의 비고 → 황궁 내탕고. 호위는 상단의 짐 → 세가 신부의 혼행 → 조정 사신 → 황자의 미행.
// 일이 들어온 까닭부터 말하고, 장면은 사실 조각으로 이뤄져 읽는 힘만큼 보인다. 끝난 뒤에는 잃은 쪽이 사람을 풀어 나를 쫓는다(뒤탈).
(function (G) {
const LIFE = G.LIFE; if (!LIFE || !G.CHAINS) return;
const I = () => LIFE._in;
const CH = G.CHAINS;
const K = LIFE.K = {};
const pick = (P, l) => l[Math.floor(P.R() * l.length)];

// ---------- 털이 ----------
const HEIST = [
  { tg: '고을 부호 {owner}의 곳간', owner: ['염상 방씨', '전당포 주인 구씨', '곡물상 하씨'], broker: '장물아비 노씨',
    why: '{broker:이} 찾아왔다. 내 손버릇 소문을 들었다고 한다. "{owner:이} 흉년에 쌀값을 세 배로 올려 모은 은자가 곳간에 있소. 곳간지기가 노름빚에 몰려 문을 열어 주겠다 하오."',
    read: ['곳간지기 이야기를 할 때 노씨의 눈이 한 번 흔들렸다.', '노씨는 장물을 넘겨받는 값만 챙기면 그만이다. 일이 틀어지면 나를 모른다고 할 것이다.', '노씨는 이 일을 나보다 먼저 다른 사람에게 넣었다. 그 사람은 돌아오지 않았다.'],
    honest: '{inside:은} 겁이 많을 뿐 거짓은 없다. 노름빚 문서를 품에 넣고 다닌다.', prize: '뇌물 장부', pz: ['맨 안쪽 궤짝 밑에 얇은 책 한 권이 깔려 있다.', '{owner}가 고을 아전들에게 먹인 뇌물 장부다. 쥐고 있으면 {owner}도 관아도 나를 함부로 못 건드린다.'],
    inside: '곳간지기 머슴', guard: '곳간을 지키는 낭인', gd: [-1, 0], loot: 150, chaser: '{owner} 쪽에서 푼 낭인 우두머리', cd: [0, 1], heat: 20 },
  { tg: '{owner}의 지하 금고', owner: ['통보전장', '사해전장', '만금전장'], broker: '흑점 대행수',
    why: '{broker:이} 사람을 보내 안쪽 방으로 불렀다. "{owner:이} 흑도 상납금을 맡아 굴린다는 건 다 아는 일이오. 금고가 비면 흑도가 전장을 물어뜯겠지. 우리는 그걸 바라오. 장부지기가 금고 열쇠 본을 떠 주기로 했소."',
    read: ['대행수는 금고 속 액수를 말하지 않는다.', '흑점은 은자보다 전장이 무너지기를 바란다. 일이 틀어지면 나를 모른다고 할 것이다.', '흑점은 {owner} 뒤의 흑도 자리를 노린다. 금고가 비는 날 흑도끼리 피를 볼 것이고, 그 불씨가 나다.'],
    honest: '{inside:은} 빚에 몰렸을 뿐이다. 손등에 전장 주인에게 맞은 자국이 남아 있다.', prize: '상납금 장부', pz: ['맨 안쪽 궤짝 밑에 얇은 책 한 권이 깔려 있다.', '흑도가 전장에 맡긴 상납금 장부다. 이름이 적힌 자들은 이 장부를 쥔 사람을 함부로 못 친다.'],
    inside: '전장 장부지기', guard: '전장의 호위무사 대장', gd: [0, 1], loot: 1500, chaser: '{owner} 뒤를 봐주는 흑도의 해결사', cd: [0, 1], heat: 60 },
  { tg: '{owner}의 비고', owner: null, broker: '{rival}의 집사',
    why: '{rival}의 집사가 밤중에 찾아왔다. 두 집안은 혼사가 깨진 뒤로 원수다. "{owner}의 비고에 금은보다 귀한 것이 있소. 그 집 가전 비급의 원본이오. 그것만 가져다주면 비고의 금은은 당신 몫이오. 방계 자제 하나가 본가를 원망해 길을 열어 주겠다 하오."',
    read: ['집사의 말씨가 너무 공손하다.', '{rival} 쪽은 손을 더럽히지 않으려 한다. 일이 틀어지면 나를 도적으로 몰아 넘길 것이다.', '{rival} 쪽이 노리는 것은 비급 원본이다. 원본을 잃은 집은 무공의 뿌리가 흔들린다. 두 세가 사이에 피가 돌 것이고, 그 칼끝은 나에게도 온다.'],
    honest: '{inside:은} 본가에서 쫓겨난 어미 이야기를 할 때만 목소리가 떨렸다. 원망은 진짜다.', prize: '가전 비급의 원본', pz: ['맨 안쪽 함 속에 누렇게 바랜 책 한 권이 있다. 가전 비급의 원본이다.', '원본 끝장에 이 집 장로들만 아는 구결이 덧붙어 있다. 집사가 말하지 않은 것이다. 이것을 쥐면 두 세가 모두 나를 함부로 못 다룬다.'],
    inside: '{owner}의 방계 자제', guard: '{owner} 비고의 수문 장로', gd: [1, 2], loot: 15000, chaser: '{owner}의 추적대장', cd: [1, 2], heat: 150 },
  { tg: '황궁 내탕고', owner: ['황실'], broker: '{prince} 쪽 내관',
    why: '늙은 내관 하나가 비단 가마를 타고 찾아왔다. {prince} 쪽 사람이라고 했다. "내탕고에 태자 쪽이 몰래 빼돌린 군자금 장부가 있소. 장부만 가져오면 황위가 바뀌오. 금괴는 마음대로 가져가시오. 내탕고 소환관 하나가 우리 사람이오."',
    read: ['내관의 손에 굳은살 하나 없다.', '{prince} 쪽은 일이 틀어지면 나를 역적으로 몰아 목을 바칠 것이다.', '장부가 넘어가는 날 황위 다툼이 터진다. 끝나고 나면 장부를 본 사람은 살려 두지 않는다. 나도 마찬가지다.'],
    honest: '{inside:은} {prince} 쪽에 식구 목숨을 잡혀 있다. 배신할 처지가 못 된다.', prize: '군자금 장부', pz: ['맨 안쪽 궤짝 밑에 비단으로 싼 장부가 있다.', '장부에는 태자 쪽뿐 아니라 {prince} 쪽 이름도 적혀 있다. 저쪽이 장부를 원한 진짜 까닭이다. 이것을 쥔 사람은 어느 쪽도 함부로 못 죽인다.'],
    inside: '내탕고 소환관', guard: '금의위 천호', gd: [1, 2], loot: 120000, chaser: '동창의 번자 수장', cd: [1, 3], heat: 400 },
];
function heistTier(P) { return Math.max(0, Math.min(3, I().standing(P).stake - 1)); }

CH.k_heist = {
  n: '큰 털이', first: 'offer', noHome: false,
  init(P, S, i) {
    const t = S.v.tier != null ? S.v.tier : heistTier(P), H = HEIST[t];
    S.v.tier = t;
    const clans = LIFE.nearOnly(P, G.FACTIONS.filter(f => f.lad === 'clan' && i.factionAlive(P, f.id)));
    const two = clans.sort(() => P.R() - 0.5).slice(0, 2);
    S.v.owner = H.owner ? pick(P, H.owner) : (two[0] ? two[0].n : '남궁세가');
    S.v.rival = two[1] ? two[1].n : '모용세가';
    S.v.prince = pick(P, ['셋째 황자', '연왕', '여섯째 황자']);
    S.v.broker = i.J ? H.broker.replace(/\{(\w+)\}/g, (m, k) => S.v[k] || m) : H.broker;
    S.v.tg = H.tg.replace(/\{(\w+)\}/g, (m, k) => S.v[k] || m);
    S.v.inside = H.inside.replace(/\{(\w+)\}/g, (m, k) => S.v[k] || m);
    S.v.guard = H.guard.replace(/\{(\w+)\}/g, (m, k) => S.v[k] || m);
    H.read.forEach((x, k) => { S.v['r' + (k + 1)] = x.replace(/\{(\w+)\}/g, (m, q) => S.v[q] || m); });
    S.v.why = H.why; S.v.loot = H.loot; S.v.trap = P.R() < 0.35 ? 1 : 0; S.v.plan = 0; S.v.prize = H.prize;
    H.pz.forEach((x, k) => { S.v['pz' + (k + 1)] = x.replace(/\{(\w+)\}/g, (m, q) => S.v[q] || m); });
    // 길잡이가 이미 팔렸는지는 보는 눈에 따라 다르게 읽힌다. 팔리지 않았으면 깊이 본 사람에게는 '겁이 많을 뿐'으로 보인다
    S.v.tr2 = S.v.trap ? '{inside:이} 묻지도 않은 순찰 시각을 먼저 말했다. 너무 잘 알려 준다.' : '순찰 시각을 물으니 {inside:이} 손가락을 꼽아 가며 더듬더듬 답했다.';
    S.v.tr3 = S.v.trap ? '{inside:은} 이미 주인에게 털렸다. 오늘 밤 길은 함정이다.' : H.honest.replace('{prince}', S.v.prince);
    S.v.where = (G.PLACES2[P.place] || {}).n || '';
    S.until = P.year * 12 + (P.month || 1) + 15; // 오래 끌면 길이 닫힌다
  },
  lateQuit: true, late: '너무 오래 끌었다. 그사이 {inside:이} 붙잡혀 길이 막혔다는 말이 들렸다.',
  steps: {
    offer: {
      title: '찾아온 사람', s: (P, S) => S.v.why,
      facts: [
        { lv: ['', '{r1}', '{r2}', '{r3}'], by: '수읽기' },
        { k: 'info', t: '하오문 쪽 귀띔으로는 {owner:이} 요즘 사람을 더 들였다고 한다.' },
      ],
      ch: [
        { t: '맡는다', h: ['큰돈이 걸렸다. 걸리면 끝이다', '성공하면 큰돈과 함께 쫓기는 몸이 된다'], ok: { t: '고개를 끄덕였다. 저쪽이 약도 한 장을 내밀었다.', go: 'scout', wait: 1 } },
        { t: '선금부터 내놓으라 한다', c: '언변', dc: 60, h: ['몫을 더 받아 낼 수 있을 것 같다', '말이 먹히면 선금이 나온다. 안 먹히면 일이 다른 사람에게 간다'],
          ok: { t: '선금 없이는 움직이지 않는다고 버텼다. 저쪽이 혀를 차며 전대를 풀었다.', fxFn: (P, S) => [`wealth+${Math.round(S.v.loot * 0.08)}`], go: 'scout', wait: 1 },
          bad: { t: '저쪽이 웃으며 일어섰다. "다른 사람을 찾지요." 그 뒤로 소식이 없었다.', end: { quit: true } } },
        { t: '손대지 않는다', ok: { t: '거절했다. 저쪽은 아무 말도 없이 돌아갔다. 이 이야기를 들은 것만으로도 목숨이 걸린 일이라는 걸 안다.', end: { quit: true } } },
      ] },
    scout: {
      title: '정탐', s: ['{tg} 주변을 사흘 동안 살폈다. 길을 여는 사람은 {inside:이다}.', '{tg:을} 살피며 {inside:과} 몰래 두 번 만났다.'],
      facts: [
        '{inside:은} 말끝마다 손을 비볐다.',
        { lv: ['', '{inside:이} 무언가를 두려워하는 것 같다.', (P, S) => S.v.tr2, (P, S) => S.v.tr3], by: '수읽기', open: 'trap', at: 2 },
        { lv: ['담이 높다.', '담 위 기와에 방울을 단 줄이 걸렸다.', '방울 줄은 남쪽 담에만 없다. 거기가 순찰이 바뀌는 자리다.', '남쪽 담 아래 하수 구멍이 금고 바로 밑까지 이어진다.'], by: '지략', open: 'drain', at: 3 },
      ],
      ch: [
        { t: '{inside}의 길로 간다', ok: { go: 'night', wait: 1 } },
        { t: '{inside:을} 다그쳐 본다', need: (P, S) => P._seen && P._seen.has('trap') && S.v.trap, c: '위압', dc: 50, h: ['겁을 주면 털어놓을 것 같다', '함정이라면 거꾸로 쓸 수 있다'],
          ok: { t: '{inside}의 멱살을 잡고 물었다. {inside:이} 무릎을 꿇었다. 주인에게 들켜 오늘 밤 일을 다 불었다고 한다. 매복은 정문 쪽이다.', set: { trap: 0, plan: 25 }, go: 'night', wait: 1 },
          bad: { t: '{inside:은} 끝까지 아니라고 잡아뗐다. 그날 밤 그는 약속한 자리에 나오지 않았다.', set: { plan: -10 }, go: 'night', wait: 1 } },
        { t: '하수 구멍으로 간다', need: (P, S) => P._seen && P._seen.has('drain'), h: ['아무도 모르는 길이다', '함정이 있어도 비켜 간다'], ok: { t: '{inside:은} 믿지 않기로 했다. 남쪽 담 아래 하수 구멍을 넓혀 두었다.', set: { trap: 0, plan: 30 }, go: 'night', wait: 1 } },
        { t: '그만둔다', ok: { t: '무언가 어긋났다. 손을 떼고 그 고을을 떠났다.', end: { quit: true } } },
      ] },
    night: {
      title: '그날 밤', major: true,
      s: (P, S) => S.v.trap ? '! 문이 열려 있었다. 너무 쉽다. 금고 앞에 이르자 사방에 횃불이 켜졌다.' : '삼경, {tg}에 들어갔다. 순찰의 발소리가 멀어진다.',
      ch: [
        { t: '소리 없이 자물쇠를 연다', need: (P, S) => !S.v.trap, c: '정교', dc: (P, S) => 45 + S.v.tier * 12 - (S.v.plan || 0), h: ['손이 빠르면 아무도 모른다', '들키면 {guard:과} 맞붙는다'],
          ok: { t: '자물쇠가 소리 없이 돌아갔다.', go: 'vault', wait: 0 }, bad: { t: '자물쇠 속에서 쇳소리가 났다. 방울이 울렸다.', go: 'guard', wait: 0 } },
        { t: '지키는 자를 먼저 쓰러뜨린다', need: (P, S) => !S.v.trap, fight: { role: '{guard}', d: [0, 1] }, h: ['조용히 끝내면 된다', '이기면 금고가 열린다. 소리가 나면 쫓긴다'],
          ok: { t: '{guard:이} 소리도 못 내고 쓰러졌다.', go: 'vault', wait: 0 }, bad: { t: '{guard}의 칼이 생각보다 무거웠다. 한 걸음 밀려난 사이 호각이 울렸다.', go: 'flee', wait: 0 } },
        { t: '포위를 뚫는다', need: (P, S) => !!S.v.trap, squad: { role: '{guard}', men: (P, S) => 3 + S.v.tier * 2 }, h: ['함정이다. 뚫어야 산다', '뚫으면 빈손으로라도 산다'],
          ok: { t: '포위를 뚫고 담을 넘었다. 빈손이다. 저쪽은 내 얼굴을 보았다.', set: { seen: 1 }, end: { t: '빈손으로 빠져나왔다. 나를 판 {inside}의 얼굴이 떠올랐다.', quit: true } },
          bad: { t: '횃불의 벽은 두꺼웠다. 한쪽을 뚫으면 다른 쪽이 메웠다. 결국 등을 돌려 달아났다.', go: 'flee', wait: 0 } },
      ] },
    flee: {
      title: '쫓기다', s: '! 호각 소리가 사방에서 울린다. 담 밖까지 횃불이 따라붙었다.',
      ch: [
        { t: '경공으로 따돌린다', c: '순발', dc: (P, S) => 50 + S.v.tier * 8, h: ['몸이 가벼우면 산다', '못 따돌리면 다친 채 빈손으로 빠져나온다'],
          ok: { t: '지붕을 타고 달려 횃불을 따돌렸다. 빈손이다. 얼굴을 본 자가 있다.', set: { seen: 1 }, end: { t: '빈손으로 돌아섰다.', quit: true } },
          bad: { t: '등에 칼을 맞고 담 밖 수로로 몸을 던졌다. 빈손이다.', set: { seen: 1 }, fx: ['hurt:등의 깊은 칼자국'], end: { t: '피를 흘리며 겨우 빠져나왔다.', quit: true } } },
      ] },
    guard: {
      title: '들켰다', s: '{guard:이} 칼을 뽑아 들고 막아섰다.',
      ch: [
        { t: '베고 간다', fight: { role: '{guard}', d: [0, 1] }, ok: { t: '{guard:을} 쓰러뜨렸다. 아직 시간이 있다.', set: { seen: 1 }, go: 'vault', wait: 0 }, bad: { t: '칼이 몇 번 부딪치고 내 쪽이 먼저 물러섰다. {guard:이} 호각을 불었다.', go: 'flee', wait: 0 } },
        { t: '물러난다', ok: { t: '담을 넘어 물러났다.', set: { seen: 1 }, end: { t: '빈손으로 돌아섰다.', quit: true } } },
      ] },
    vault: {
      title: '금고 안',
      s: ['금고 안은 생각보다 넓었다. 궤짝이 줄지어 있다.'],
      facts: [
        { lv: ['궤짝마다 은자가 가득하다.', '궤짝마다 봉인이 다르다. 맨 안쪽 궤짝만 봉인이 새것이다.', '{pz1}', '{pz1} {pz2}'], by: '수읽기', open: 'ledger', at: 2 },
      ],
      ch: [
        { t: '은자만 챙긴다', ok: { run(P, S, i) { const v = Math.round(S.v.loot * (0.8 + P.R() * 0.4 + (S.v.plan || 0) / 100)); P.wealth += v; i.say(P, `등짐에 ${i.money(v)}을 채웠다.`, 'ok'); S.v.got = v; }, fx: ['infamy+30'], go: 'out', wait: 0 } },
        { t: '{prize}도 가져간다', need: (P, S) => P._seen && P._seen.has('ledger'), h: ['이게 진짜 값진 물건이다', '쥐고 있으면 저쪽도 나를 함부로 못 치운다. 대신 잃은 쪽은 끝까지 쫓는다'],
          ok: { run(P, S, i) { const v = Math.round(S.v.loot * (0.7 + P.R() * 0.3)); P.wealth += v; S.v.got = v; S.v.ledger = 1; i.say(P, `은자 ${i.money(v)}과 ${S.v.prize}${i.J(S.v.prize, '을를').slice(-1)} 품에 넣었다.`, 'ok'); }, fx: ['infamy+40'], go: 'out', wait: 0 } },
      ] },
    out: {
      title: '빠져나가기', s: (P, S) => S.v.seen ? '! 뒤에서 횃불이 늘어난다. 쫓는 소리가 가깝다.' : '동이 트기 전에 담을 넘었다.',
      ch: [
        { t: '경공으로 따돌린다', need: (P, S) => !!S.v.seen, c: '순발', dc: 55, ok: { t: '지붕을 타고 달려 쫓는 자들을 따돌렸다.', go: 'after', wait: 0 },
          bad: { t: '등에 화살이 스쳤다. 등짐 하나를 버리고 겨우 빠져나왔다.', fx: ['hurt:가벼운 상처'], run(P, S) { const lost = Math.round((S.v.got || 0) * 0.4); P.wealth -= lost; S.v.got -= lost; }, go: 'after', wait: 0 } },
        { t: '조용히 사라진다', need: (P, S) => !S.v.seen, ok: { go: 'after', wait: 0 } },
      ] },
    after: {
      title: '날이 밝고', s: (P, S) => S.v.ledger ? '{tg:이} 털렸다는 말이 퍼졌다. {prize:은} 넘기지 않고 따로 숨겨 두었다. 저쪽에는 은자 몫만 나누었다.' : '{tg:이} 털렸다는 말이 저잣거리에 퍼졌다.',
      facts: [
        { lv: ['', '관아에서 사람이 나왔다.', '{owner} 쪽 사람들이 장물아비들을 하나씩 찾아다닌다.', '{owner:은} 관아를 믿지 않는다. 따로 사람을 사서 풀었다. 몇 해가 걸려도 찾아낼 것이다.'], by: '수읽기' },
      ],
      ch: [{ t: '숨을 죽인다', ok: { run(P, S, i) { S.v.gotT = i.money(S.v.got || 0); }, end: { t: '「{tg}」 일은 그렇게 끝났다. 손에 쥔 것은 {gotT}이다.' } } }],
    },
  },
  onEnd(P, S, i, o) {
    if (!S.v.got && !S.v.seen) return; // 손대지 않았거나 아무도 못 봤으면 뒤탈이 없다
    const H = HEIST[S.v.tier];
    if (S.v.got) i.addFame(P, H.heat, 'infamy');
    const n = i.makeNpc(P, H.chaser.replace(/\{(\w+)\}/g, (m, k) => S.v[k] || m), H.cd);
    i.addHook(P, { k: '뒤탈', n, due: P.year + 1 + Math.floor(P.R() * 2), why: S.v.got ? `${S.v.tg}${i.J(S.v.tg, '을를').slice(-1)} 턴 일` : `${S.v.tg}${i.J(S.v.tg, '을를').slice(-1)} 털려다 들킨 일`, kind: 'heist', tier: S.v.tier, owner: S.v.owner, ledger: !!S.v.ledger, prize: S.v.prize, seen: !!S.v.seen });
    if (S.v.got && S.v.tier >= 2) i.say(P, S.v.ledger ? `${S.v.prize}${i.J(S.v.prize, '이가').slice(-1)} 내 손에 있다는 것을 아는 사람은 아직 없다. 일을 맡긴 쪽도 모른다.` : '일을 맡긴 쪽이 판을 흔들기 시작했다는 소문이 들렸다. 그 판의 첫 수가 나였다.', 'muted');
  },
};

// ---------- 호위 ----------
const ESCORT = [
  { cargo: '{client} 상단의 비단 짐', client: ['진가', '왕가', '소가'], who: '{client} 상단의 행수',
    why: '{who:이} 찾아왔다. 표국에 맡기려다 표두가 앓아누워 내 이름을 듣고 왔다고 한다. 산길에 산적이 잦아 짐을 다섯 번 중 한 번은 잃는다고 했다.',
    goods: '비단 짐 절반', spy: '짐꾼 하나', foe: '산채의 두목', fd: [0, 1], men: 8, pay: 40 },
  { cargo: '{client}의 혼행', client: null, who: '{client}의 총관',
    why: '{client}의 총관이 예물을 들고 찾아왔다. 가주의 딸이 {rival}에 시집간다. 두 집안이 손을 잡는 혼사다. 그걸 막으려는 쪽이 있다며, 세가 무사만으로는 마음이 놓이지 않아 이름난 바깥사람을 붙이고 싶다고 했다.',
    goods: '혼수 예물함', spy: '신부를 모시는 몸종', foe: '혼사를 깨려는 쪽의 무사대장', fd: [1, 2], men: 12, pay: 400 },
  { cargo: '조정 사신의 행렬', client: ['예부'], who: '예부의 낭중',
    why: '예부 낭중이 관인을 찍은 청첩을 보내왔다. 사신이 국서를 품고 변경으로 간다. 지난번 사신은 길에서 목이 잘렸고 국서는 사라졌다. 관군만으로는 막을 수 없는 자들이 노린다고 했다.',
    goods: '국서', spy: '통역관', foe: '국서를 노리는 자객 우두머리', fd: [1, 2], men: 16, pay: 3000 },
  { cargo: '황자의 미행(微行)', client: ['동궁'], who: '이름을 밝히지 않는 귀인의 시위',
    why: '이름을 밝히지 않는 귀인의 시위가 찾아왔다. 말씨가 궁중 것이다. 주인이 신분을 숨기고 남쪽으로 내려간다며, 금의위는 믿을 수 없어 강호 사람을 찾는다고 했다. 황위를 두고 다투는 쪽이 이 길을 안다고 한다.',
    goods: '귀인의 옥패와 밀서', spy: '시위 가운데 하나', foe: '동창이 보낸 자객 수장', fd: [2, 3], men: 20, pay: 20000 },
];
function escortTier(P) { return Math.max(0, Math.min(3, I().standing(P).stake - 1)); }

CH.k_escort = {
  n: '큰 호위', first: 'ask',
  init(P, S, i) {
    const t = S.v.tier != null ? S.v.tier : escortTier(P), E = ESCORT[t];
    S.v.tier = t;
    const clans = LIFE.nearOnly(P, G.FACTIONS.filter(f => f.lad === 'clan' && i.factionAlive(P, f.id))).sort(() => P.R() - 0.5);
    S.v.client = E.client ? pick(P, E.client) : (clans[0] ? clans[0].n : '남궁세가');
    S.v.rival = clans[1] ? clans[1].n : '모용세가';
    const sub = x => x.replace(/\{(\w+)\}/g, (m, k) => S.v[k] || m);
    S.v.cargo = sub(E.cargo); S.v.who = sub(E.who); S.v.spy = E.spy; S.v.goods = E.goods; S.v.foe = E.foe; S.v.why = sub(E.why);
    S.v.pay = E.pay; S.v.mole = P.R() < 0.6 ? 1 : 0;
    S.n.boss = i.makeNpc(P, E.foe, E.fd);
    S.until = P.year * 12 + (P.month || 1) + 12;
  },
  lateQuit: true, late: '몸을 추스르는 사이 {who:은} 다른 호위를 구해 떠났다.',
  steps: {
    ask: {
      title: '찾아온 사람', s: (P, S) => S.v.why,
      facts: [
        { lv: ['', '값을 깎지 않는다. 그만큼 급하다.', '말하지 않은 것이 있다. 지난번에 맡았던 사람이 어떻게 됐는지 묻자 눈을 피했다.', '앞서 맡은 호위가 길에서 몰살당했다. 안에서 길을 흘린 자가 있었다.'], by: '수읽기' },
      ],
      ch: [
        { t: '맡는다', h: ['보수가 크다', '끝까지 가면 보수와 이름, 그리고 저쪽의 원한이 따라온다'], ok: { t: '맡겠다고 했다. {who:이} 품에서 선금을 꺼냈다. 함께 가는 표사와 무사들이 내 말을 따르기로 했다.', run(P, S) { S.v.unit = [6, 10, 14, 18][S.v.tier]; }, fxFn: (P, S) => [`wealth+${Math.round(S.v.pay * 0.3)}`], go: 'road', wait: 1 } },
        { t: '거절한다', ok: { t: '거절했다. {who:은} 다른 사람을 찾아 떠났다.', end: { quit: true } } },
      ] },
    road: {
      title: '길 위', s: ['{cargo:이} 길을 떠난 지 열흘째다. 길이 둘로 갈린다. 관도는 멀고, 산길은 사흘이 빠르다.'],
      facts: [
        '일행은 서른 남짓이다.',
        { lv: ['', '{spy:이} 쉴 때마다 자리를 뜬다.', '{spy:이} 지나는 객잔마다 벽에 손톱으로 무언가를 긋는다.', '{spy:이} 긋는 것은 하오문식 길표시다. 우리가 지나간 길을 뒤에 알리고 있다.'], by: '수읽기', open: 'mole', at: 2 },
      ],
      ch: [
        { t: '관도로 간다', h: ['멀어도 사람 눈이 많다', '덮쳐 오기 어렵다. 대신 늦는다'], ok: { t: '관도로 갔다. 닷새가 더 걸렸다.', set: { safe: 1 }, go: 'ambush', wait: 1 } },
        { t: '산길로 간다', h: ['빠르다', '빠르지만 덮치기 좋은 길이다'], ok: { t: '산길로 들어섰다.', go: 'ambush', wait: 0 } },
        { t: '{spy:을} 붙잡아 캐묻는다', need: (P, S) => P._seen && P._seen.has('mole') && S.v.mole, c: '위압', dc: 45, h: ['길을 흘린 자다', '배후를 알면 덮칠 곳을 미리 안다'],
          ok: { t: '{spy:을} 묶어 놓고 물었다. 처음엔 버티다 끝내 불었다. 저쪽이 기다리는 고개 이름과 저를 산 사람의 이름까지 나왔다.', set: { mole: 0, known: 1 }, go: 'ambush', wait: 1 },
          bad: { t: '{spy:은} 입을 다물었다. 이튿날 아침 그는 사라지고 없었다.', go: 'ambush', wait: 0 } },
      ] },
    ambush: {
      title: '고개', major: true,
      s: (P, S) => S.v.known ? '{spy:가} 불었던 그 고개다. 미리 사람을 능선 위로 올려 보냈다.' : S.v.safe && !S.v.mole ? '관도 위 객잔에서 하룻밤을 묵었다. 밤중에 기척이 들렸다.' : '! 고갯마루에서 화살이 날아왔다. 저쪽은 우리가 올 길을 알고 있었다.',
      ch: [
        { t: '맞서 싸운다', squad: { role: '{foe}', men: (P, S) => Math.round(ESCORT[S.v.tier].men * (S.v.known ? 0.6 : S.v.mole ? 1.3 : 1)) }, h: ['일행을 지켜야 한다', '이기면 끝까지 갈 수 있다. 지면 지키던 것을 잃는다'],
          ok: { t: '덮친 자들이 물러났다.', go: 'boss', wait: 0 }, bad: { t: '밀렸다. 일행 몇이 쓰러지고 짐 몇 바리를 잃었다.', set: { lost: 1 }, go: 'boss', wait: 0 } },
      ] },
    boss: {
      title: '우두머리', s: '물러나는 무리 뒤에서 {foe:이} 홀로 남아 길을 막았다.',
      facts: [{ lv: ['', '저 자는 돈 받고 온 자가 아니다.', '저 자는 이 일에 목숨을 걸었다. 뒤에 있는 사람에게 갚을 것이 있다.', '저 자를 살려 데려가면 누가 시켰는지가 드러난다. 그 이름 하나로 판이 바뀐다.'], by: '수읽기', open: 'boss', at: 3 }],
      ch: [
        { t: '맞선다', fight: { use: 'boss', lethal: true }, h: ['이 자를 넘어야 끝난다', '이기면 무릎 꿇려 배후를 캘 수 있다'],
          ok: { go: 'arrive', wait: 1 }, // 전리품과 배후 캐기는 싸움 쪽(fightAsk)이 한다
          bad: { t: '{foe:이} {goods:을} 빼앗아 사라졌다.', set: { lost: 2 }, go: 'arrive', wait: 1 } },
      ] },
    arrive: {
      title: '닿다', s: (P, S) => S.v.lost >= 2 ? '목적지에는 닿았지만 {goods:을} 잃었다. {who:은} 아무 말 없이 장부에 줄을 그었다.' : S.v.lost ? '상처투성이로 닿았다. 잃은 짐도 있지만 {goods:은} 지켰다.' : '{cargo:이} 무사히 닿았다. {who:이} 처음으로 웃었다.',
      ch: [{ t: '보수를 받는다', ok: { run(P, S, i) { const v = Math.round(S.v.pay * (S.v.lost >= 2 ? 0 : S.v.lost ? 0.4 : 0.7)); if (v) { P.wealth += v; i.say(P, `남은 보수 ${i.money(v)}을 받았다.`, 'ok'); } S.v.done = S.v.lost >= 2 ? 0 : 1; },
        fxFn: (P, S) => S.v.lost >= 2 ? ['fame-30'] : [`fame+${[40, 120, 300, 700][S.v.tier]}`], end: { t: '「{cargo}」 일은 그렇게 끝났다.' } } }],
    },
  },
  onEnd(P, S, i, o) {
    if (o.quit || !S.v.done) return;
    // 판을 깬 사람은 저쪽에 남는다: 배후가 사람을 보낸다
    const E = ESCORT[S.v.tier];
    const n = i.makeNpc(P, `${E.foe.replace(/ 우두머리| 수장| 무사대장/, '')} 쪽에서 보낸 자`, E.fd);
    i.addHook(P, { k: '뒤탈', n, due: P.year + 1 + Math.floor(P.R() * 3), why: `${I().J(S.v.cargo, '을를')} 지켜 낸 일`, kind: 'escort', tier: S.v.tier });
  },
};

// ---------- 제안 ----------
K.offers = function (P) {
  const i = I(), out = [];
  if (!LIFE.C || P.chain || P.age < 18 || (P.flags.kY || -99) > P.year - 3) return out;
  if (i.orgBound(P) && !(P.member && i.facDef(P.member.fid) && i.facDef(P.member.fid).lad === 'escort')) return out;
  const sd = i.standing(P); if (sd.stake < 1 || P.realm < 2) return out;
  const lad = P.member && i.facDef(P.member.fid) ? i.facDef(P.member.fid).lad : '';
  const dark = P.career === 'thief' || P.align <= -20 || ['bandit', 'info', 'assassin'].includes(lad);
  if (dark && P.R() < 0.18) { const t = heistTier(P); out.push({ n: ['장물아비가 들고 온 일', '흑점에서 온 기별', '세가의 밤손님', '궁에서 온 늙은 내관'][t], hint: ['고을 부호의 곳간을 털자는 말', '전장 금고를 털자는 말', '세가의 비고를 털자는 말', '황궁 내탕고를 털자는 말'][t], go: function* () { P.flags.kY = P.year; LIFE.C.start(P, 'k_heist', { tier: t }); yield* LIFE.C.month(P, P.month); } }); }
  if (P.align > -40 && (lad === 'escort' || i.stageOf(P.fame) >= 2) && P.R() < 0.18) { const t = escortTier(P); out.push({ n: ['상단 행수의 부탁', '세가 총관의 예물', '예부의 청첩', '이름 없는 귀인의 시위'][t], hint: ['산길 호위', '혼행 호위', '사신 호위', '신분을 숨긴 귀인의 호위'][t], go: function* () { P.flags.kY = P.year; LIFE.C.start(P, 'k_escort', { tier: t }); yield* LIFE.C.month(P, P.month); } }); }
  if (P.R() < 0.12) { const t = heistTier(P), A = AUCTION[t]; if (P.wealth >= A.price * 0.8) out.push({ n: A.n, hint: A.hint, go: function* () { P.flags.kY = P.year; yield* auction(P, t); } }); }
  return out;
};

// ---------- 경매(H2): 판이 커지면 경매장과 걸린 물건과 맞수가 바뀐다 ----------
const AUCTION = [
  { n: '장날의 골동 경매', hint: '고을 객주가 여는 경매', at: '고을 객주의 뒷마당', host: '객주 주인', item: '이름 모를 고수의 검보 한 권', price: 60, rival: '고을 무관의 관주', why: '고을 객주가 망한 표국의 짐을 넘겨받아 장날에 경매를 연다고 했다. 짐 속에 검보가 한 권 섞여 있다는 말이 돌았다.', got: (P, rob) => I().giveArt(P, '이류', null, rob ? '빼앗은 검보로 익혔다' : '경매에서 사들인 검보로 익혔다') },
  { n: '흑점의 밤 경매', hint: '흑점이 여는 밤 경매', at: '흑점 지하', host: '흑점 대행수', item: '상품 영약 한 알', price: 600, rival: '흑도 방주의 대리인', why: '흑점이 석 달에 한 번 여는 밤 경매에 이름이 올랐다. 이번 물건 가운데 어느 문파 약방에서 빠져나온 영약이 있다고 한다.', got: P => I().givePill(P, '상품') },
  { n: '세가의 비보 경매', hint: '몰락한 세가의 비보를 파는 자리', at: '성도의 큰 장원', host: '몰락한 세가의 늙은 총관', item: '몰락한 세가의 가전 비급', price: 6000, rival: '다른 세가의 소가주', why: '빚에 몰려 문을 닫는 세가가 대대로 지켜 온 비고를 연다고 했다. 비급 한 권이 걸렸다는 말에 이름난 집안들이 사람을 보냈다.', got: (P, rob) => I().giveArt(P, '상승', null, rob ? '빼앗은 세가의 비급으로 익혔다' : '세가의 비보 경매에서 사들인 비급으로 익혔다') },
  { n: '왕부의 은밀한 경매', hint: '황족의 집사가 여는 자리', at: '도성 왕부의 별채', host: '왕부의 집사', item: '전대 검성의 패검', price: 60000, rival: '다른 왕부의 집사', why: '빚이 산더미인 왕야 하나가 선대에게 받은 보물을 몰래 판다고 했다. 이름난 칼 한 자루가 나온다는 말에 초대장이 손에서 손으로 넘어갔다.', got: P => { if ((P.weapon || 0) < 2) P.weapon = 2; I().say(P, '칼집에서 반 치만 뽑아도 서늘한 기운이 손목을 타고 올랐다. 전대 검성의 패검이다.', 'big'); I().addFame(P, 300); } },
];
function* auction(P, t) {
  const i = I(), A = AUCTION[t], mo = P.month, fake = P.R() < 0.3;
  const rv = i.makeNpc(P, A.rival, [0, 1]);
  const text = `${A.why} ${A.at}. ${i.J(A.host, '이가')} 물건을 꺼내 들었다. 「${A.item}」. 값은 ${i.money(A.price)}부터다. 맞은편에서 ${i.J(rv.name, '이가')} 손을 들었다. "${pick(P, ['이 정도 물건에 그 값이면 거저요.', '오늘 저것은 내가 가져가겠소.', '시골 사람이 올 자리가 아닐 텐데.'])}"`;
  const dark = P.align <= -20 || P.career === 'thief';
  const opts = [['값을 부른다', `${i.money(A.price)}부터. 맞수가 값을 올릴 수 있다`, 'fore'], ['물건부터 살핀다', '가짜가 섞이는 자리다', 'fore']].concat(dark ? [['낙찰자를 뒤쫓는다', '물건을 가져간 쪽을 길에서 친다', 'fore']] : []).concat([['구경만 한다', '', 'fore']]);
  const ch = LIFE.AUTO.delegated(P) ? (P.R() < 0.5 ? 1 : 0) : yield { ask: A.n, text, month: mo, who: rv, options: opts };
  i.say(P, text, 'act', mo); const pk2 = opts[ch][0]; i.say(P, `▸ ${pk2}`, 'pick', mo);
  if (pk2 === '구경만 한다') { i.say(P, `${i.J(rv.name, '이가')} 「${A.item}」${i.J(A.item, '을를').slice(-1)} 가져갔다. 값이 오를 때마다 장내가 술렁였다.`, 'muted', mo); return; }
  if (pk2 === '낙찰자를 뒤쫓는다') {
    i.say(P, `${i.J(rv.name, '이가')} 물건을 사 들고 나갔다. 성문 밖 어두운 길에서 앞을 막았다.`, 'act', mo);
    const r = yield* i.fightAsk(P, rv, '경매의 낙찰자', {}); if (!P.alive) return;
    if (r && r.win) { if (fake) i.say(P, `빼앗은 「${A.item}」${i.J(A.item, '은는').slice(-1)} 가짜였다. 경매장이 처음부터 짠 판이었다.`, 'ng', mo); else { i.say(P, `「${A.item}」${i.J(A.item, '이가').slice(-1)} 내 손에 들어왔다.`, 'ok', mo); A.got(P, true); } i.addFame(P, 40 * (t + 1), 'infamy'); i.addHook(P, { k: '뒤탈', n: rv, due: P.year + 1 + Math.floor(P.R() * 2), why: `경매에서 산 물건을 빼앗긴 일`, kind: 'heist', tier: t }); }
    return;
  }
  let bonus = 0;
  if (pk2 === '물건부터 살핀다') {
    const r = i.check(P, '수읽기', 50 + t * 8);
    if (r.ok && fake) { i.say(P, `가까이서 보니 ${pick(P, ['종이가 너무 새것이다. 묵을 차로 물들인 흔적이 있다.', '봉인의 인장이 거꾸로 찍혀 있다.', '칼자루의 이음매가 요즘 대장간 솜씨다.'])} 가짜다. 손을 거두었다. ${i.J(rv.name, '이가')} 웃으며 값을 올려 가져갔다.`, 'ok', mo); return; }
    if (r.ok) { bonus = 15; i.say(P, '진짜다. 맞수가 모르는 흠이 하나 있다는 것도 보였다. 그 흠을 들먹이면 값을 깎을 수 있다.', 'ok', mo); }
    else i.say(P, '봐도 잘 모르겠다. 남들이 다 탐내니 좋은 물건이겠거니 했다.', 'muted', mo);
  }
  const r = i.check(P, '지략', 50 + t * 8, bonus);
  let pay = r.crit ? Math.round(A.price * 0.7) : r.ok ? A.price : Math.round(A.price * 2);
  if (pay > P.wealth) { i.say(P, `${i.J(rv.name, '이가')} 값을 ${i.money(pay)}까지 불렀다. 내 주머니로는 따라갈 수 없었다.`, 'ng', mo); return; }
  P.wealth -= pay;
  i.say(P, r.ok ? `${i.money(pay)}에 「${A.item}」${i.J(A.item, '을를').slice(-1)} 낙찰받았다. ${i.J(rv.name, '이가')} 입술을 깨물었다.` : `${i.J(rv.name, '이가')} 끝까지 따라붙었다. 값이 두 배가 되고서야 손을 내렸다. 치른 값은 ${i.money(pay)}이었다.`, 'ok', mo);
  if (fake) { i.say(P, `집에 돌아와 다시 보니 가짜였다. 경매장 사람들은 이미 자리를 걷은 뒤였다.`, 'ng', mo); return; }
  A.got(P); rv.bond -= 10; i.meet(P, rv, '맞수');
}

// ---------- 뒤탈 ----------
// 털린 쪽, 판이 깨진 쪽이 사람을 풀어 나를 찾아낸다. 왜 왔는지부터 말한다
K.hook = function* (P, h, mo) {
  const i = I(), n = h.n; if (!n || n.alive === false) return;
  const ago = Math.max(1, P.year - h.y);
  const how = h.kind === 'heist'
    ? pick(P, h.seen && !/턴 일/.test(h.why) ? [`${ago}년 전 ${h.why}. 그날 밤 횃불 아래에서 내 얼굴을 본 자가 있었다.`] : [`${ago}년 전 ${h.why}. 그 장물이 돌고 돌아 ${h.owner || '잃은 쪽'}의 손에 들어갔다. 누가 처음 내놓았는지 거슬러 올라온 끝이 나였다.`, `${ago}년 전 ${h.why}. 그때 길을 열어 준 자가 붙잡혀 내 생김새를 불었다고 한다.`])
    : `${ago}년 전 ${h.why}. 그 일로 판이 어그러진 쪽이 그날 누가 길을 막았는지 잊지 않았다.`;
  i.say(P, `${how} ${i.J(n.name, '이가')} 묵는 곳 앞에 나타났다.`, 'big', mo);
  const opts = [['맞선다', '이기면 누가 보냈는지 캘 수 있다', 'fore'], ['값을 치르고 끝낸다', `${i.money(Math.round(P.wealth * 0.3))}쯤 든다`, 'fore'], ['이 땅을 떠난다', '쫓는 자를 따돌린다. 사는 곳이 바뀐다', 'fore']];
  // 소속에 매인 몸은 고을을 버리고 떠나지 않는다. 소속의 담 안으로 들어간다(2026-12-15 관 출신 정독: 금의위 백호가 안탕산으로 달아난 뒤에도 북경 연무장에 서고 관부 녹봉을 받았다)
  const mf = P.member && P.member.fid ? i.facDef(P.member.fid) : null, homeF = mf && (i.orgBound(P) || (mf.t === '관' && P.member.kind !== '객경' && !P.flags.ronin)) ? mf : null; /* 녹봉 받는 관원(고용)도 자리에 매인 몸이다 */
  const inside = homeF ? (homeF.t === '관' ? ['위소 안에 틀어박힌다', '위소'] : homeF.t === '사' || homeF.t === '마' ? ['무리 곁을 떠나지 않는다', '무리의 거처'] : ['산문 안으로 몸을 들인다', '산문']) : null;
  if (inside) opts[2] = [inside[0], '한동안 밖을 나다니지 않는다. 저쪽도 담 안까지는 오지 못한다', 'fore'];
  if (h.ledger) opts.splice(1, 0, [`${h.prize || '장부'}${i.J(h.prize || '장부', '을를').slice(-1)} 들이민다`, '쥔 것이 드러나면 저쪽도 무사하지 못하다', 'fore']);
  const ch = LIFE.AUTO.delegated(P) ? LIFE.autoPick(P, opts) : yield { ask: '뒤탈', text: `${i.J(n.name, '이가')} 칼자루에 손을 얹었다. "찾느라 애먹었다."`, month: mo, options: opts };
  const pickN = opts[ch] ? opts[ch][0] : '맞선다';
  i.say(P, `▸ ${pickN}`, 'pick', mo);
  if (pickN === '맞선다') {
    const r = yield* i.fightAsk(P, n, '뒤탈', { lethal: true });
    // 이기면 전리품과 배후 캐기는 싸움 쪽(fightAsk)이 한다. 지면 돈으로 셈을 치른다
    if (P.alive && !r.win) { const v = Math.round(P.wealth * 0.4); P.wealth -= v; i.say(P, `${i.money(v)}을 빼앗겼다. 저쪽은 그것으로 셈을 끝냈다고 했다.`, 'ng', mo); }
  } else if (/들이민다$/.test(pickN)) {
    i.say(P, `${h.prize || '장부'}에서 한 장을 찢어 내밀었다. ${i.J(n.name, '이가')} 거기 적힌 이름을 보고 얼굴이 굳었다. "나머지는 내가 죽으면 세상에 나간다." 그는 말없이 돌아섰다. 그 뒤로 그쪽에서 사람이 오지 않았다.`, 'ok', mo);
  } else if (pickN === '값을 치르고 끝낸다') {
    const v = Math.round(P.wealth * 0.3); P.wealth -= v; i.say(P, `${i.money(v)}을 내주었다. 그는 셈을 끝냈다는 표시로 칼끝으로 탁자를 한 번 두드리고 떠났다.`, 'muted', mo);
  } else if (inside && pickN === inside[0]) {
    i.say(P, `그 뒤 한동안 ${inside[1]} 밖으로 나가지 않았다. ${i.J(n.name, '은는')} 담 밖을 몇 번 서성이다 발길을 끊었다.`, 'muted', mo);
  } else {
    const np = i.nearPlace ? i.nearPlace(P, 400) : null;
    if (np) { (i.relocate || i.moveTo)(P, np); i.say(P, `그날 밤 짐을 꾸려 ${i.J((G.PLACES2[np] || {}).n || '다른 고을', '으로')} 떠났다.`, 'muted', mo); }
    else i.say(P, '그날 밤 짐을 꾸려 떠났다.', 'muted', mo);
  }
};
})(typeof window !== 'undefined' ? window : globalThis);
