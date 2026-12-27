// 대응 층 자료(src/engine/cultivation/repertoire.js 꼴): 어느 갈래에나 덧붙는 공통 수
//  any: 상대가 있는 모든 장면(needN). anySolo: 상대가 없는 모든 장면({n} 금지)
// 엉뚱한 데 붙지 않게 c.kind로 거른다. 숫자 글자 금지
(function (G) {
const R = G.RP_DATA = G.RP_DATA || {};
const alive = b => b && b.alive !== false && !b.missing && !b.captive;
const ROUGH = ['war', 'contest', 'hostile', 'crime'];          // 칼이 오가거나 오갈 판
const SITDOWN = c => !ROUGH.includes(c.kind) && c.kind !== 'mourning'; // 마주 앉아 말할 수 있는 판
const stranger = c => !c.kin && !c.master && !c.lover && Math.abs(c.bond) < 15 && !c.foe;
const masterOf = c => (c.P.bonds || []).find(b => alive(b) && (b.rels || []).some(r => r === '스승' || r === '사부')) || null;
// 2차: 칼이 오가거나 사람이 쓰러진 급한 장면에선 마주 앉는 수를 거른다(c.all = 사건 글·바탕 선택지)
const URGENT = /쓰러|피를|피가|매복|습격|복면|칼을 뽑|덤벼|불길|비명|숨이 넘|독이 퍼|에워싸|쫓기|추살|일격|베었|찔렸|숨을 거|살려|물난리|둑이|싸움이 붙|달려든|마지막 한 수/;
const CALM = /이야기|술|차를|찾아왔|마주|앉|객잔|들렀|방문|만났|나눈|담소|밤|한잔|지난|안부|오랜만/;
const compOf = c => c.P.comp != null ? (c.P.bonds || []).find(b => b.id === c.P.comp && alive(b)) || null : null;

// ==========================================================================
// any: 상대가 있는 모든 장면
// ==========================================================================
R.any = (R.any || []).concat([
  { id: 'a_name', stranger: true, notScene: URGENT, fam: '묻기', label: '{n}의 이름과 출신을 먼저 묻는다', hint: '누구인지부터', needN: true, when: c => stranger(c) && c.kind !== 'war', fit: c => 1.1 + (c.me.cold || c.me.sharp ? 0.3 : 0),
    say: { pl: '잠깐. 너 이름이 뭐고 어디서 왔어?', hao: '잠깐. 존성대명과 어디 분이신지부터 들읍시다.', pol: '실례지만 존함과 출신부터 여쭙겠습니다.' },
    ok: c => c.n && c.n.org ? `{n|은는} 잠깐 망설이다 이름과 함께 ${c.n.org}의 이름을 댔다. 소속을 밝히는 순간 어깨가 조금 펴졌다. 그 이름을 등에 업고 다니는 사람이었다.` : '{n|은는} 이름은 댔지만 고향을 물으니 말끝을 흐렸다. 「여기저기 떠돌았소.」 말투에 남쪽 억양이 묻어 있었다. 숨길 까닭이 있는 사람이었다.',
    fx: { bond: 3 }, route: 'own' },
  { id: 'a_weapon', stranger: true, fam: '관망', label: '{n}의 병기를 눈여겨본다', hint: '손잡이가 말해 준다', needN: true, when: c => c.nRealm >= 1 && c.realm >= 1 && c.nRealm >= 1, fit: c => 1 + (c.me.sharp ? 0.6 : 0) + (ROUGH.includes(c.kind) ? 0.4 : 0),
    check: ['수읽기', 45], ok: c => c.nRealm >= c.realm + 1 ? '칼자루를 감은 천이 손가락 모양대로 닳아 있었다. 칼집 끝에는 긁힌 자국 하나 없었다. 칼을 뽑을 일이 드물거나, 뽑으면 칼집에 닿기 전에 끝나는 사람이었다. 말을 고르기로 했다.' : '병기 손잡이가 새것처럼 반들거렸다. 날의 이가 빠진 자리를 숫돌로 덮어 놓았다. 쓰기보다 보여 주려고 차고 다니는 칼이었다.',
    no: '병기를 보았지만 읽히는 게 없었다. 오히려 {n|이가} 내 시선을 알아차리고 칼자루에 손을 얹었다.', fx: { enl: 1 }, nofx: { bond: -4 }, route: 'own' },
  { id: 'a_tea', scene: CALM, notScene: URGENT, fam: '베풂', label: '{n}에게 차 한 잔을 권한다', hint: '앉아서 이야기하자', needN: true, when: c => SITDOWN(c) && c.kind !== 'kid' && c.bond > -40, fit: c => 1 + (c.me.cold ? 0.2 : 0) + (c.age >= 30 ? 0.3 : 0),
    say: { pl: '서서 이럴 거 없어. 차나 한잔하자.', hao: '서서 이럴 것 없소. 차나 한잔합시다.', pol: '앉으시지요. 차 한 잔 올리겠습니다.' },
    ok: c => c.pk(['찻물이 끓는 동안 둘 다 말이 없었다. 첫 잔을 비우자 {n|이가} 먼저 이야기를 꺼냈다. 서서 할 때와는 말이 달랐다.', '{n|은는} 찻잔을 두 손으로 감싸 쥐었다. 손이 차가웠던 모양이다. 그제야 그가 먼 길을 왔다는 게 보였다.']),
    fx: { bond: 8 }, route: 'own' },
  { id: 'a_keepsake', notScene: URGENT, fam: '회상', label: '예전에 {n}에게 받은 것을 꺼낸다', hint: '아직 가지고 있다', needN: true, when: c => c.bond >= 40 && !ROUGH.includes(c.kind), fit: c => 1.2 + (c.me.jeong ? 0.3 : 0),
    ok: c => c.pk(['품에서 낡은 매듭 하나를 꺼냈다. {n|이가} 오래전에 준 것이었다. {n|은는} 그걸 보고 한참 말이 없다가 「아직도 그걸」 하고 웃었다. 눈가가 젖어 있었다.', '오래전 {n|이가} 빌려준 손수건을 아직 돌려주지 않았다. 그걸 꺼내 보이자 {n|은는} 「그거 내 거 아니냐」며 낚아채려 했다. 둘 다 웃었다.']),
    fx: { bond: 12 }, route: 'own' },
  { id: 'a_grudge', fam: '따짐', label: '{n|과와}의 지난 원한을 꺼낸다', hint: '덮어 둔 일', needN: true, when: c => c.foe || c.bond <= -30, fit: c => 1.2 + (c.me.grudge ? 0.6 : 0) + (c.me.hot ? 0.3 : 0),
    say: { pl: '그날 일, 잊은 척하지 마.', hao: '그날 일을 잊은 척하지 마시오.', pol: '그날 일을 잊으셨다고 하지는 마십시오.' },
    check: ['의지', 45], ok: c => c.pk(['{n|의} 얼굴이 굳었다. 「그 일은 너도 잘한 거 없잖아.」 말이 오가는 사이 서로 몰랐던 대목이 하나씩 나왔다. 원한이 풀리지는 않았다. 다만 모양이 달라졌다.', '{n|은는} 대꾸하지 않았다. 대신 소매를 걷어 오래된 흉터를 보였다. 그날 생긴 흉터였다. 나만 상처를 입은 게 아니었다.']),
    no: '말을 꺼내자마자 {n|이가} 비웃었다. 「아직도 그 얘기냐.」 오래 묵힌 말이 상대에겐 아무 무게도 없었다. 그게 더 분했다.', fx: { bond: 6, enl: 1 }, nofx: { bond: -8, hook: '앙금', p: 0.3 }, route: 'own' },
  { id: 'a_master', stranger: true, notScene: URGENT, fam: '공경', label: '{n}의 스승 안부를 묻는다', hint: '어디서 배웠나', needN: true, when: c => c.nRealm >= 1 && c.nRealm >= 2 && !c.master && !c.kin && c.kind !== 'war', fit: c => 1 + (c.member ? 0.3 : 0) + (c.me.loyal ? 0.2 : 0),
    say: { pl: '네 사부님은 잘 계셔?', hao: '사부께서는 강녕하시오?', pol: '사부님께서는 평안하십니까?' },
    ok: c => c.pk(['{n|의} 얼굴이 처음으로 풀렸다. 사부 이야기가 나오자 말이 길어졌다. 고집 세고 잔소리 많은 늙은이라고 했지만 목소리는 자랑이었다.', '{n|은는} 잠깐 말이 없었다. 「돌아가셨소. 지난겨울에.」 그 뒤로 그는 내 말을 조금 더 귀담아들었다.', '{n|은는} 사부가 누구인지 말하지 않았다. 대신 「그분은 이름을 밝히지 말라 하셨소」라고 했다. 그 말이 더 궁금했다.']),
    fx: { bond: 8, hook: '연', p: 0.15 }, route: 'own' },
  { id: 'a_home', scene: CALM, notScene: URGENT, fam: '정', label: '{n}에게 고향 이야기를 청한다', hint: '어디서 자랐나', needN: true, when: c => SITDOWN(c) && c.bond >= -10, fit: c => 0.9 + (c.me.jeong ? 0.4 : 0),
    ok: c => c.pk(['{n|은는} 강가 마을에서 자랐다고 했다. 여름이면 물에 뛰어들고 겨울이면 얼음 위로 썰매를 탔다고. 말하는 동안 그 사람 얼굴이 열 살쯤 어려 보였다.', '{n|은는} 고향이 없다고 했다. 기억나는 가장 오래된 곳이 남의 집 헛간이라고. 그 말을 웃으며 했다. 웃을 수 있게 되기까지 오래 걸렸을 것이다.', '{n|의} 고향은 우리 고향과 산 하나를 사이에 둔 마을이었다. 같은 장터에 다녔을지도 몰랐다.']),
    fx: { bond: 9 }, route: 'own' },
  // 개방 제자의 길(원장 L-I123): 분타 소식망과 동냥 구역. 거지가 귀다
  { id: 'a_gb_net', stranger: true, notScene: URGENT, fam: '뒷조사', label: '분타 거지들에게 {n}의 뒤를 물린다', hint: '동냥 그릇이 귀다', needN: true, when: c => c.member && c.f && c.f.id === 'gaibang' && c.kind !== 'kid', fit: () => 2.2,
    check: ['언변', 40], ok: c => c.pk(['사흘 만에 어린 거지 하나가 쪽지를 물고 왔다. {n|은는} 이 고을에 온 지 한 달이 안 되었고, 밤마다 객잔 뒷문으로 드나든다고 했다. 같이 다니는 사람은 늘 같은 셋이었다.', '분타 늙은 거지가 동냥 그릇을 두드리며 말했다. "{n}? 그 사람 지난봄에 남쪽 나루에서 빚을 지고 도망쳤소. 거기 거지들은 다 압디다."', '거지들의 대답은 짧았다. {n|은는} 밥값을 늘 제때 치르고 거지에게도 동전을 던진다고 했다. 그런 사람은 대개 숨길 것이 없거나, 숨길 것이 아주 크다.']),
    no: '분타 거지들이 고개를 저었다. {n|은는} 거지 눈에 띄는 곳으로는 다니지 않는 사람이었다. 그것도 하나의 대답이었다.', fx: { enl: 0.5 }, route: 'own' },
  { id: 'a_gb_turf', fam: '뒷조사', label: '동냥 구역 표식을 따라 그 동네 거지 우두머리부터 찾는다', hint: '구역마다 주인이 있다', when: c => c.member && c.f && c.f.id === 'gaibang' && ['search', 'travel', 'crime', 'care'].includes(c.kind), fit: () => 2,
    check: ['화술', 40], ok: '담벼락 밑 숯 표식을 따라가자 다리 밑에 그 구역 거지 우두머리가 있었다. 매듭을 보여 주자 그가 일어나 앉았다. 이 동네에서 일어난 일이라면 그가 모르는 것이 없었다.', no: '표식은 찾았지만 그 구역 우두머리는 분타와 사이가 나빴다. 매듭을 보고도 눈을 감고 돌아누웠다.', fx: { enl: 0.3 }, route: 'own' },
  { id: 'a_hands', stranger: true, notScene: URGENT, fam: '뒷조사', label: '{n}의 손바닥 굳은살을 살핀다', hint: '무엇을 익혔나', needN: true, when: c => c.nRealm >= 1 && c.realm >= 1 && c.kind !== 'kid', fit: c => 0.9 + (c.me.sharp ? 0.6 : 0) + (c.realm >= 3 ? 0.3 : 0),
    check: ['수읽기', 50], ok: c => c.pk(['엄지와 검지 사이 굳은살이 두꺼웠다. 검을 쥐는 손이었다. 그런데 새끼손가락 바깥쪽에도 굳은살이 있었다. 칼끝을 뒤집어 쓰는 검법이었다.', '손바닥은 곱고 손가락 끝만 단단했다. 병기를 쓰는 사람이 아니었다. 지법이나 암기를 익힌 손이었다.', '손바닥 전체가 거칠었다. 무공보다 먼저 농사를 지은 손이었다. 무공은 늦게 시작한 사람이었다.']),
    no: '손을 볼 틈이 없었다. {n|은는} 소매 속에 손을 넣은 채였다.', fx: { enl: 1 }, route: 'own' },
  { id: 'a_praise', stranger: true, notScene: URGENT, fam: '설득', label: '{n}의 지난 일을 들어 치켜세운다', hint: '사람은 칭찬에 약하다', needN: true, when: c => !c.foe && c.kind !== 'mourning', fit: c => 0.9 + (c.me.tongue || c.me.sly ? 0.5 : 0),
    check: ['언변', 45], ok: c => c.pk(['예전에 {n|이가} 했다는 일을 꺼내 추어올렸다. {n|은는} 손사래를 쳤지만 귀 끝이 빨개졌다. 그다음부터 말이 한결 부드러웠다.', '{n|은는} 칭찬을 듣고 웃더니 정정했다. 「그건 내가 아니라 내 사형이 한 일이오.」 틀린 칭찬이 오히려 웃음을 불렀다.']),
    no: '{n|은는} 칭찬을 듣자 눈을 가늘게 떴다. 「원하는 게 뭐요?」 속이 너무 빤히 보였다.', fx: { bond: 8 }, nofx: { bond: -5 }, route: 'own' },
  { id: 'a_wait', notScene: URGENT, fam: '관망', hint: '침묵은 무겁다', needN: true, when: c => c.kind !== 'war', fit: c => 0.9 + (c.me.cold ? 0.5 : 0) + (c.has('늙은 여우') ? 0.4 : 0),
    label: c => `${c.J(c.nm || c.n.name, '이가')} 먼저 입을 열 때까지 기다린다`,
    check: ['정신력', 45], ok: c => c.pk(['아무 말 없이 기다렸다. 바람 소리만 오갔다. 결국 {n|이가} 먼저 헛기침을 하고 말을 꺼냈다. 준비해 온 말이 아니라 속에 있던 말이었다.', '침묵이 길어지자 {n|은는} 묻지도 않은 것까지 말하기 시작했다. 말이 많은 사람은 침묵을 견디지 못한다.']),
    no: '내가 먼저 못 견뎠다. 헛기침과 함께 엉뚱한 말이 튀어나왔다.', fx: { bond: 2, enl: 1 }, route: 'own' },
  { id: 'a_bread', scene: /길|노숙|배고|굶|허기|쉬|진영|진 앞|산길|밤을 새|하루|객잔|떠나/, notScene: URGENT, fam: '곁', label: '{n|과와} 마른 떡을 나눠 먹는다', hint: '한 끼를 함께', needN: true, when: c => ['travel', 'care', 'war', 'search', 'meet', 'rumor', 'sect', 'plea', 'confide'].includes(c.kind) && c.bond > -30, fit: c => 0.9 + (c.kind === 'war' || c.kind === 'travel' ? 0.5 : 0),
    ok: c => c.kind === 'war' ? '진흙 묻은 손으로 떡을 반으로 갈라 건넸다. {n|은는} 말없이 받아 씹었다. 저 멀리서 북소리가 났다. 둘 다 끝까지 다 먹었다.' : '보따리에서 마른 떡을 꺼내 반으로 갈랐다. 딱딱해서 씹기 힘들었다. {n|이가} 물통을 내밀었다. 같이 먹은 한 끼가 몇 마디 말보다 나았다.',
    fx: { bond: 9 }, route: 'own' },
  { id: 'a_family', scene: CALM, notScene: URGENT, fam: '정', label: '{n}의 식구 안부를 묻는다', hint: '집은 다 무고한가', needN: true, when: c => c.bond >= 10 && !c.kin && c.kind !== 'contest', fit: c => 0.9 + (c.age >= 30 ? 0.3 : 0),
    ok: c => c.pk(['{n|은는} 막내가 올해 걸음마를 뗐다고 했다. 자랑하는 얼굴이 우스울 만큼 환했다.', '{n|의} 대답이 늦었다. 「어머니가 올봄부터 앓으시오.」 그 말을 하고 나서야 그가 왜 요즘 날이 서 있었는지 알 것 같았다.']),
    fx: { bond: 8, hook: '연', p: 0.15 }, route: 'own' },
  { id: 'a_rumor', stranger: true, notScene: URGENT, fam: '소문', label: '{n}에 대해 들은 소문을 슬쩍 꺼낸다', hint: '반응을 본다', needN: true, when: c => !c.kin && !c.lover && c.kind !== 'mourning', fit: c => 0.9 + (c.me.sly ? 0.5 : 0) + (c.me.sharp ? 0.3 : 0),
    say: { pl: '너에 대해 이상한 말이 돌던데.', hao: '그대에 대해 묘한 말이 돌던데.', pol: '요즘 묘한 말이 돌더군요.' },
    check: ['수읽기', 45], ok: c => c.pk(['{n|은는} 웃어넘겼다. 그런데 웃기 전에 눈이 한 번 문 쪽을 보았다. 소문이 전부 헛말은 아니었다.', '{n|은는} 정색을 했다. 「누가 그럽디까?」 누가 했는지가 소문 내용보다 더 중요한 사람이었다.']),
    no: '{n|은는} 어깨를 으쓱했다. 들을 만큼 들은 소문이라는 얼굴이었다.', fx: { hook: '앙금', p: 0.15 }, nofx: { bond: -3 }, route: 'own' },
  { id: 'a_mymaster', stranger: true, notScene: URGENT, fam: '윗선', label: c => `내 스승 ${masterOf(c).name}의 이름을 댄다`, hint: '배운 데를 밝힌다', needN: true, when: c => c.nRealm >= 1 && !!masterOf(c) && masterOf(c) !== c.n && !c.kin && String(masterOf(c).name).length <= 6, fit: c => 0.9 + (masterOf(c) && (masterOf(c).realm || 0) >= 5 ? 0.6 : 0),
    ok: c => (masterOf(c).realm || 0) >= 5 ? '스승의 이름이 나오자 {n|의} 자세가 바뀌었다. 허리가 조금 굽었다. 그 이름이 강호에서 무엇인지 그제야 실감했다.' : '{n|은는} 스승의 이름을 듣고 고개를 갸웃했다. 모르는 이름이었다. 「좋은 분이시겠지.」 예의 바른 대답이었다.',
    fx: { bond: 4 }, route: 'own' },
  { id: 'a_cup', scene: CALM, notScene: URGENT, fam: '시범', label: '찻잔을 손끝으로 띄워 {n}에게 건넨다', hint: '말없이 보이는 공력', needN: true, when: c => c.realm >= 4 && c.gap != null && c.gap >= 1 && !c.kin && SITDOWN(c), fit: c => 1 + (c.me.proud ? 0.4 : 0),
    ok: ['손바닥을 펴자 찻잔이 한 뼘 떠올라 탁자 위를 미끄러졌다. 찻물은 한 방울도 넘치지 않았다.', '{n|은는} 잔을 받아 들고 내 얼굴을 다시 보았다. 그다음부터 말투가 달라졌다.'], fx: { fame: 3, bond: 2 }, route: 'own' },
  { id: 'a_bow', stranger: true, notScene: URGENT, fam: '몸낮춤', label: '{n}에게 먼저 포권하여 예를 차린다', hint: '아랫사람처럼', needN: true, when: c => !c.kin && !c.lover && c.kind !== 'war' && (c.stronger || c.nAge > c.age + 10 || stranger(c)), fit: c => 0.9 + (c.me.timid || c.me.loyal ? 0.3 : 0) + (c.realm >= 5 ? 0.4 : 0),
    say: { pl: '실례가 많았어. 인사가 늦었네.', hao: '인사가 늦었소. 실례했소.', pol: '인사가 늦었습니다. 무례를 용서하십시오.' },
    ok: c => c.realm >= 5 ? '내 이름을 아는 {n|은는} 먼저 포권하는 나를 보고 황급히 더 깊이 허리를 숙였다. 높은 사람이 먼저 숙이면 낮은 사람은 더 숙일 수밖에 없다.' : '{n|은는} 포권을 받고 마주 예를 갖췄다. 그 짧은 예 하나로 말의 온도가 달라졌다.',
    fx: { bond: 6, fame: 1 }, route: 'own' },
  { id: 'a_later', notScene: URGENT, fam: '미룸', label: '{n}에게 다음에 다시 보자 한다', hint: '오늘은 여기까지', needN: true, when: c => c.kind !== 'war' && c.kind !== 'contest', fit: c => 0.8 + (c.me.cold || c.me.timid ? 0.3 : 0),
    say: { pl: '오늘은 여기까지 하자. 다음에 다시 봐.', hao: '오늘은 여기까지 합시다. 다음에 다시 봅시다.', pol: '오늘은 이만하시지요. 다음에 다시 뵙겠습니다.' },
    ok: c => c.pk(['{n|은는} 아쉬운 얼굴로 고개를 끄덕였다. 「다음이 있긴 하겠지.」 그 말에는 대답하지 않았다.', '{n|은는} 붙잡지 않았다. 등을 돌려 몇 걸음 가다 돌아보니 그도 아직 그 자리에 서 있었다.']),
    fx: { hook: '연', p: 0.2 }, route: 'own' },
  { id: 'a_nick', scene: CALM, notScene: URGENT, fam: '농', label: '{n}에게 별호를 지어 불러 준다', hint: '놀리듯 친하게', needN: true, when: c => c.bond >= 20 && !c.master && c.kind !== 'mourning', fit: c => 0.9 + (c.me.sly || c.me.tongue ? 0.4 : 0),
    ok: c => c.pk(['{n|의} 버릇을 따서 별호를 지어 불렀다. {n|은는} 펄쩍 뛰었지만 사흘 뒤 다른 사람이 그 별호로 부르자 대답을 하고 있었다.', '별호를 듣고 {n|은는} 한참 웃더니 내게도 별호를 하나 지어 주었다. 내 것이 훨씬 고약했다.']),
    fx: { bond: 10 }, route: 'own' },
  { id: 'a_scar', scene: CALM, notScene: URGENT, fam: '캐묻기', label: '{n}의 흉터 내력을 묻는다', hint: '몸에 새긴 이야기', needN: true, when: c => c.nRealm >= 1 && c.nRealm >= 2 && c.bond >= 0 && c.kind !== 'contest' && c.kind !== 'mourning', fit: c => 0.8 + (c.me.sharp ? 0.3 : 0),
    ok: c => c.pk(['{n|은는} 목덜미 흉터를 만지며 웃었다. 「사형하고 장난치다 생긴 거요. 남들한텐 마교와 싸우다 생겼다고 하오.」', '{n|은는} 대답 대신 소매를 내렸다. 「그건 나중에.」 그 흉터는 아직 이야기가 되지 못한 상처였다.', '{n|은는} 흉터 하나하나에 이름을 붙여 두고 있었다. 가장 긴 흉터의 이름은 자기를 버린 사람의 이름이었다.']),
    fx: { bond: 7 }, route: 'own' },
]);

// ==========================================================================
// anySolo: 상대가 없는 모든 장면. {n} 쓰지 않는다
// ==========================================================================
const OUT = ['travel', 'search', 'war', 'rumor', 'temptation', 'crime', 'care', 'solo'];
R.anySolo = (R.anySolo || []).concat([
  { id: 'as_sky', scene: /길|산|들|강|나루|비|바람|하늘|밤|날이|떠나|어디로|진|숲|흔적/, notScene: /군령|명을|불태워/, fam: '관망', label: '하늘을 보고 때를 헤아린다', hint: '해와 구름과 바람', when: c => OUT.includes(c.kind), fit: c => 1 + (c.kind === 'travel' || c.kind === 'war' ? 0.4 : 0),
    check: ['학식', 40], ok: c => c.pk(['서쪽 구름이 낮게 깔려 있었다. 밤이 되기 전에 비가 올 것이다. 서둘러야 했다.', '해가 생각보다 많이 기울어 있었다. 그만큼 시간을 흘려보낸 것이다. 걸음을 재촉했다.']),
    no: '하늘은 아무것도 말해 주지 않았다. 그냥 맑기만 했다.', fx: {}, route: 'own' },
  { id: 'as_pack', notScene: /군령|명을|불태워|불길|물난리|둑이/, fam: '미룸', label: '짐을 풀어 다시 꾸린다', hint: '떠날 채비부터', when: c => ['travel', 'search', 'war', 'rumor', 'solo'].includes(c.kind), fit: c => 0.9 + (c.me.cold ? 0.3 : 0),
    ok: c => c.pk(['짐을 다 풀어 펼쳐 놓았다. 쓸모없는 것을 셋 덜어 내고 약과 마른 음식을 맨 위로 올렸다. 짐이 가벼워지자 머리도 가벼워졌다.', '짐을 풀다 오래전에 넣어 둔 것을 발견했다. 잊고 있던 사람의 물건이었다. 다시 넣었다. 맨 안쪽에.']),
    fx: {}, route: 'own' },
  { id: 'as_comp', fam: '동료', label: c => `${compOf(c).name}에게 의견을 묻는다`, hint: '함께 가는 사람', when: c => !!compOf(c) && String(compOf(c).name).length <= 6, fit: 1.2,
    ok: c => { const m = compOf(c); return [`${c.J(m.name, '은는')} 잠깐 생각하더니 내가 생각지 못한 쪽을 짚었다. 「거기 말고 저기부터 보자.」`, `그 말대로 해 보니 길이 하나 더 보였다. 혼자였으면 못 봤을 길이었다.`]; },
    fx: { enl: 1 }, route: 'own' },
  { id: 'as_self', notScene: URGENT, fam: '깨달음', label: '지금 내 처지를 돌아본다', hint: '나는 어디쯤 왔나', fit: c => 0.9 + (c.age >= 30 ? 0.3 : 0) + (c.me.cold ? 0.2 : 0),
    ok: c => c.realm >= 5 ? '천하에 이름이 났다. 그런데 이 자리에서 나를 아는 사람은 아무도 없었다. 이름이란 그런 것이었다.' : c.member ? `${c.fac || '사문'}에 몸담은 지 몇 해가 지났다. 배운 것과 잃은 것을 나란히 놓아 보았다. 아직 배운 쪽이 조금 무거웠다.` : '이름도 소속도 없이 여기까지 왔다. 그게 약점인지 강점인지 아직 모르겠다. 다만 내 발로 온 길이었다.',
    fx: { enl: 1 }, route: 'own' },
  { id: 'as_ground', fam: '뒷조사', label: '발밑의 흔적부터 살핀다', hint: '땅은 기억한다', when: c => ['search', 'travel', 'crime', 'war', 'temptation', 'care'].includes(c.kind), fit: c => 1 + (c.me.sharp ? 0.5 : 0),
    check: ['수읽기', 45], ok: c => c.pk(['진흙에 발자국이 겹쳐 있었다. 하나는 깊고 하나는 얕았다. 무거운 것을 지고 간 사람과 가볍게 걷는 사람. 둘 다 동쪽으로 갔다.', '풀이 한쪽으로 눌려 있었다. 아직 일어서지 않은 풀이었다. 지나간 지 얼마 되지 않았다.']),
    no: '흔적이 너무 많아 뭐가 뭔지 알 수 없었다.', fx: { enl: 1 }, route: 'own' },
  { id: 'as_breath', fam: '수련', label: '숨을 고르며 내력을 한 바퀴 돌린다', hint: '몸부터 가다듬는다', when: c => c.realm >= 1, fit: c => 0.9 + (c.hurt ? 0.4 : 0) + (c.kind === 'war' ? 0.3 : 0),
    ok: c => c.realm >= 4 ? '단전에서 일어난 기운이 막힘없이 돌았다. 한 바퀴를 마치자 오감이 맑아졌다. 멀리서 나는 작은 소리까지 들렸다.' : '내력이 한 군데서 걸렸다. 거기서 천천히 숨을 밀었다. 조금씩 풀렸다. 다 돌고 나니 손끝이 따뜻했다.',
    fx: { qi: 1 }, route: 'own' },
  { id: 'as_teaching', fam: '회상', label: c => `${masterOf(c) ? '스승' : '옛 어른'}의 한마디를 떠올린다`, hint: '그분이라면', fit: c => 0.9 + (masterOf(c) ? 0.4 : 0),
    ok: c => masterOf(c) ? c.pk(['스승은 늘 「급할수록 발을 봐라」 했다. 발을 보았다. 지금 서 있는 자리가 생각보다 좁았다.', '스승은 「모르면 기다려라. 기다리면 보인다」 했다. 기다리기로 했다.']) : '어릴 적 동네 노인이 「길을 모르면 물 흐르는 쪽으로 가라」 했다. 우스갯소리였는데 지금은 그 말밖에 떠오르지 않았다.',
    fx: { enl: 1 }, route: 'own' },
  { id: 'as_home', notScene: URGENT, fam: '정', label: '고향 쪽 하늘을 한 번 돌아본다', hint: '두고 온 것들', when: c => c.kind !== 'war' || c.age >= 18, fit: c => 0.8 + (c.has('효심') ? 0.5 : 0),
    ok: c => (c.P.bonds || []).some(b => alive(b) && (b.rels || []).some(r => r === '어머니' || r === '아버지')) ? '고향 쪽 하늘은 다른 하늘과 다를 게 없었다. 그래도 한참 보았다. 지금쯤 어머니는 저녁을 짓고 계실 것이다.' : '고향 쪽 하늘을 보았지만 기다리는 사람이 떠오르지 않았다. 그래서 더 오래 보았다.',
    fx: {}, route: 'own' },
  { id: 'as_ask', notScene: URGENT, fam: '묻기', label: '근처 사람을 붙잡고 사정을 묻는다', hint: '아는 사람은 있다', when: c => ['travel', 'search', 'rumor', 'care', 'crime', 'temptation', 'official', 'trade'].includes(c.kind), fit: c => 1 + (c.me.tongue ? 0.4 : 0),
    check: ['언변', 40], ok: c => c.pk(['지나가던 나무꾼이 지게를 내려놓고 한참 이야기했다. 묻지 않은 이야기까지. 그 가운데 하나가 쓸모 있었다.', '주막 아낙이 행주를 쥔 채 목소리를 낮췄다. 「그 일이라면 저 윗마을 박 노인이 알 거요.」']),
    no: '묻는 사람마다 고개를 저었다. 외지 사람에게는 입을 열지 않는 동네였다.', fx: { enl: 1 }, route: 'own' },
  { id: 'as_sleepon', notScene: URGENT, fam: '물러섬', label: '하룻밤 자고 내일 정하기로 한다', hint: '밤엔 판단이 흐리다', when: c => c.kind !== 'war', fit: c => 0.8 + (c.me.cold || c.me.timid ? 0.3 : 0),
    ok: c => c.pk(['일단 눈을 붙였다. 아침에 일어나니 어제 그리 급해 보이던 일이 한결 작아 보였다.', '잠이 오지 않았다. 밤새 뒤척이다 새벽에 일어났을 때는 이미 마음이 정해져 있었다.']),
    fx: {}, route: 'own' },
  { id: 'as_purse', scene: /돈|냥|값|사|팔|빚|살림|품삯|노자|여비|떠나|어디로/, fam: '이익', label: '주머니 사정부터 헤아린다', hint: '돈이 있어야 움직인다', when: c => c.age >= 15 && c.kind !== 'war', fit: c => 0.8 + (c.has('장사꾼의 셈') ? 0.5 : 0) + (c.wealth < 1 ? 0.3 : 0),
    ok: c => c.wealth >= 3 ? '주머니는 넉넉했다. 문제는 돈이 아니었다. 돈으로 해결될 일이었다면 벌써 끝났을 것이다.' : c.wealth >= 1 ? '주머니를 털어 보니 며칠은 버틸 만했다. 그 며칠 안에 끝내야 했다.' : '주머니가 가벼웠다. 오늘 저녁부터가 문제였다. 할 일의 순서가 저절로 바뀌었다.',
    fx: {}, route: 'own' },
  { id: 'as_mark', notScene: /불길|물난리/, fam: '꾀', label: '돌아올 길에 표식을 남겨 둔다', hint: '길을 잃지 않게', when: c => ['travel', 'search', 'war', 'temptation'].includes(c.kind), fit: c => 0.9 + (c.me.sharp || c.me.cold ? 0.3 : 0),
    ok: c => c.pk(['갈림길마다 나뭇가지를 꺾어 방향을 표시했다. 남이 보면 바람에 꺾인 줄 알 만큼만.', c.member ? '바위에 작은 칼자국을 남겼다. 같은 소속 사람만 알아보는 표식이었다. 누군가 뒤따라온다면 알아볼 것이다.' : '바위 밑에 돌 셋을 겹쳐 쌓았다. 지나가는 사람 눈엔 아이 장난으로 보일 것이다.']),
    fx: {}, route: 'own' },
]);
})(typeof window !== 'undefined' ? window : globalThis);
