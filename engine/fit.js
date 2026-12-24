// 20단계 맞춤 사건(docs/p20-fit.md). life.js가 LIFE.E의 함수를 연결 지점에서 부른다.
// 1 떠날 곳에 까닭을 붙인다  2 다친 몸의 일  3 소속에 맞는 일(낮은 직위)  4 사문과 이웃 세력의 사이  5 맺은 인연의 첫 후속
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const I = () => LIFE._in;
const E = LIFE.E = {};
const st = P => P.p20 || (P.p20 = { used: {} });
// 한 생 안에서 같은 문장을 되도록 다시 쓰지 않는다
// 같은 틀(이름만 다른 글)은 한 바퀴 다 쓰기 전에 다시 쓰지 않는다. 글 전체로 세면 이름이 바뀔 때마다 새 글로 보여 같은 장면이 스무 번 나왔다(2026-12-20 출신별 정독: 「너는 이기려고 쳤고」)
function fresh(P, key, list, gap = 4, quiet = false) { const u = st(P).used, seen = (u[key] && !Array.isArray(u[key])) ? u[key] : (u[key] = {}); const y = P.year || 0; let l = list.filter((x, k) => seen[k] == null || y - seen[k] >= gap); if (!l.length) { if (quiet && list.length > 1 && P.R() < 0.75) return ''; l = list; } const t = I().pk(P, l); seen[list.indexOf(t)] = y; return t; }
// 한 줄로만 남는 일상 글: 같은 틀을 몇 해 안에 또 쓸 차례면 대개 아무 말도 남기지 않는다(say가 빈 글을 버린다)
const freshQ = (P, key, list) => fresh(P, key, list, 12, true);
const KIN_R = ['아버지', '어머니', '형제자매', '배우자', '자식'];

// ---------- 1 떠날 곳 ----------
// 무작위 고을 다섯 대신, 갈 까닭이 있는 곳부터: 고향·사문 본산·아는 사람이 사는 곳·소문·쫓는 일. 모자라면 가까운 성·진
E.travelChoices = function (P) {
  const { J, atText, facDef, placesInRange } = I();
  const out = [], seen = new Set([P.place]);
  const add = (pid, why) => { if (!pid || seen.has(pid) || !G.PLACES2[pid]) return; seen.add(pid); out.push([pid, why]); };
  for (const rq of P.rumorQueue || []) add(rq.place, `「${rq.kind}」 소문이 들린 곳`);
  for (const th of P.threads || []) if (th.place) add(th.place, `쫓던 「${th.kind || th.k}」의 자취`);
  if (P.home && P.home !== P.place) { const kin = P.bonds.find(b => b.alive && b.home === P.home && KIN_R.some(r => b.rels.includes(r))); add(P.home, kin ? `고향. ${kin.rels.find(r => KIN_R.includes(r))} ${J(kin.name, '이가')} 산다` : '고향'); }
  if (P.member) { const f = facDef(P.member.fid); if (f && f.at) add(f.at, `${f.n}의 본산`); }
  const close = P.bonds.filter(b => b.alive && b.home && b.rels.some(r => ['스승', '의형제', '벗', '정인', '제자', '원수', '맞수'].includes(r))).sort((a, b) => b.bond - a.bond);
  for (const b of close.slice(0, 3)) { const r = b.rels.find(x => ['스승', '의형제', '벗', '정인', '제자', '원수', '맞수'].includes(x)); add(b.home, r === '원수' ? `원수 ${J(b.name, '이가')} 숨어 사는 곳` : `${r} ${J(b.name, '이가')} 사는 곳`); }
  const near = placesInRange(P, ['성', '진']).sort(() => P.R() - 0.5);
  for (const [pid, p] of near) { if (out.length >= 4) break; add(pid, p.t === '성' ? '사람과 일이 모이는 큰 성' : '길목의 작은 진'); }
  if (out.length < 5) { const far = placesInRange(P, ['산', '관문', '새외', '섬']).sort(() => P.R() - 0.5)[0]; if (far) add(far[0], far[1].note ? far[1].note.split('.')[0] : '이름난 곳'); }
  return out.slice(0, 5);
};
// 도착하면 그곳에 사는 아는 사람을 만난다
E.arrive = function (P) {
  const { J, say, know } = I();
  const here = P.bonds.filter(b => b.alive && b.home === P.place && b.visited !== P.year && b.rels.some(r => r !== '아는 사람' && r !== '수하'));
  for (const b of here.slice(0, 2)) {
    b.visited = P.year; know(P, b);
    if (b.rels.includes('원수')) { say(P, `원수 ${J(b.name, '이가')} 이 고을에 산다. 길에서 마주치지 않게 조심해야 한다.`, 'ng', P.month); continue; }
    b.bond += 5; b.met = P.year;
    say(P, `${LIFE.kinWord(P, b)} ${J(b.name, '이가')} 이 고을에 산다. 짐을 풀자마자 얼굴을 보러 갔다.`, 'bond', P.month);
  }
};

// ---------- 2 다친 몸의 일 ----------
// 크게 다치면 비무·이동·표행 같은 제 발로 나서는 일은 기회에 오르지 않는다. 대신 몸을 돌보는 일이 오른다
const ROUGH = /비무|도장|떠난다|표행|표국|모병|용병|순찰|마두|습격|털|청부|토벌|시비|심부름|쫓는다|구역을|물길을|습격|교류 비무|깊은 산|교역|가문을 친다|분타를 친다|배신자|역도|수색|강호에 나간다/;
E.rough = o => !!(o && (o.rough || ROUGH.test(o.n || '')));
const MED = { shaolin: '약왕원', wudang: '단약방', huashan: '매화의당', emei: '약사전', kunlun: '설련각', tang: '해독당', namgung: '가문 의원', zhuge: '제세당', gaibang: '구휼막', demon: '혈약당', mingjiao: '성화의당', blood: '혈의방', wudu: '해독당', yaowang: '약왕전', shenyi: '회춘당', beast: '약초막', bingung: '한옥의당', potala: '약사전' };
const MED_GEN = { 불: ['약사전', '의승당', '약당'], 도: ['단약방', '양생각', '단방'], clan: ['가문 의원', '약방채', '의약채'], demon: ['혈약당', '의약단'], bandit: ['약막', '의방'], _: ['의약당', '의각', '약당', '회춘당', '제세당'] };
function medHall(f) { if (MED[f.id]) return MED[f.id]; const l = MED_GEN[f.rel === '불' ? '불' : f.rel === '도' ? '도' : ['clan', 'demon', 'bandit'].includes(f.lad) ? f.lad : f.lad === 'shadow' ? 'demon' : '_']; return l[[...f.id].reduce((a, c) => a + c.charCodeAt(0), 0) % l.length]; }
function medDoc(f) { return f.rel === '불' ? '의승' : f.rel === '도' ? '약을 다루는 도인' : f.lad === 'clan' ? '가문의 의원' : f.lad === 'demon' || f.lad === 'shadow' ? '약당의 의원' : '사문의 의원'; }
LIFE.medHall = medHall;
function worst(P) { return (P.wounds || []).slice().sort((x, y) => y.lv - x.lv || y.left - x.left)[0]; }
E.woundOffers = function (P) {
  const w = worst(P); if (!w) return [];
  const { J, say, money, check, treatWound, relPeople, mainArt, artMax, makeNpc, meet } = I();
  const used = st(P).used, ok1 = k => !(used['w_' + k] >= P.year - 1), mark = k => { used['w_' + k] = P.year; P.wActM = P.year * 12 + P.month; };
  const out = [], what = `${w.part ? w.part + '의 ' : ''}${w.k === '내상' ? '내상' : w.k === '병' ? '병' : '상처'}`;
  // 2026-12-04 사용자: 30냥만 내면 낫고, 경지 높은 사람의 큰 상처도 동네 의원이 고친다. 결과도 늘 같다.
  //  값은 상처 무게와 경지를 따른다. 경지 높은 사람의 큰 상처(위중, 또는 일류 이상 중상, 이류 이상 깊은 내상)는 동네 의원·사문 의원이 손을 못 대고 큰 의원(명의)을 찾아가라 한다.
  //  명의는 비싸고 길이 멀고, 자리에 없기도 하고, 고칠 수 없는 것은 고칠 수 없다고 말한다. 치료마다 잘 맞음·보통·효과 없음·덧남·뜻밖의 덤이 갈린다
  const big = w.lv >= 3 || (w.lv >= 2 && (P.realm >= 3 || (w.k === '내상' && P.realm >= 2)));
  const cost = Math.round([0, 3, 12, 30][w.lv] * (1 + P.realm * 0.5));
  const bigCost = Math.round([0, 0, 120, 400][w.lv] * (1 + P.realm * 0.6));
  const roll = W => { let r = P.R() * W.reduce((a, x) => a + x[1], 0); for (const x of W) if ((r -= x[1]) <= 0) return x[0]; return W[0][0]; };
  const tell = (t, cls) => say(P, t, cls || 'muted', P.month);
  // 보통 의원의 손: 잘 맞음 / 보통 / 효과 없음 / 덧남 / 다른 데까지 짚어 줌
  function* plainDoc(doc, where, warm) {
    if (big) { tell(`${J(doc.name, '이가')} ${where ? where + '에서 ' : ''}맥을 짚고 상처를 들여다보더니 오래 말이 없었다. "${P.realm >= 3 ? '고수의 몸은 제 손으로 다룰 그릇이 아닙니다.' : '이건 제 손으로는 안 됩니다.'} 큰 의원을 찾아가십시오. 늦으면 늦을수록 덧납니다." 아픈 것만 달래는 약을 지어 주었다.`, 'ng'); w.left = Math.max(0, w.left - 1); st(P).referY = P.year; return; }
    const k = roll([['good', warm ? 0.32 : 0.26], ['ok', 0.38], ['none', 0.16], ['worse', 0.08 + (w.lv >= 2 ? 0.04 : 0)], ['extra', 0.06]]);
    if (k === 'good') treatWound(P, 0.5, `${J(doc.name, '이가')} ${fresh(P, 'docG', ['상처를 씻고 살을 꿰맨 뒤 고약을 붙였다. 약이 몸에 잘 맞았다. 붓기가 사흘 만에 빠졌다.', '침 일곱 대를 놓았다. 침 자리마다 따뜻한 기운이 번졌다. 낫는 날이 크게 당겨졌다.', '쓴 탕약을 지어 주었다. 이레 만에 잠을 깊이 잤다.'])}`);
    else if (k === 'ok') treatWound(P, 0.75, `${J(doc.name, '이가')} ${fresh(P, 'docO', ['약을 지어 주고 보름 뒤에 다시 오라 했다. 조금씩 나아졌다.', '맥을 짚고 고개를 끄덕였다. "시간이 약이오. 덧나지만 않게 하시오."', '상처를 다시 싸매 주었다. 아픈 것은 그대로지만 덧날 걱정은 덜었다.'])}`);
    else if (k === 'none') tell(`${J(doc.name, '이가')} ${fresh(P, 'docN', ['지어 준 약을 다 먹었지만 차도가 없었다.', '침을 맞았지만 아픈 자리는 그대로였다. 의원도 고개를 갸웃했다.', '"약이 들지 않는 몸이구려." 의원이 약값만 받고 돌려보냈다.'])}`, 'ng');
    else if (k === 'worse') { const add = 1 + Math.floor(P.R() * 3); w.left += add; w.total += add; tell(`${fresh(P, 'docW', ['고약을 붙인 자리가 곪았다. 다른 의원에게 가서야 고약이 상했다는 것을 알았다.', '센 약이 몸에 맞지 않았다. 사흘을 토하고 설사했다.', '꿰맨 자리가 덧나 다시 째야 했다.'])} 낫는 날이 ${add}달 밀렸다.`, 'ng'); }
    else { treatWound(P, 0.7, `${J(doc.name, '이가')} 상처를 보다가 손목을 다시 잡았다. "상처보다 이게 문제요. 오래 묵은 체기가 있소." 상처 약과 함께 묵은 병까지 다스리는 약을 지어 주었다.`); I().grow(P, '회복', 0.03); }
    if (LIFE.SOC) LIFE.SOC.pulse(P, doc.name, false); // 맥진: 숨은 체질이 드러난다(p19 2-4)
  }
  // 큰 의원(명의): 비싸고 멀다. 잘 고침 / 고침 / 자리에 없음(헛걸음) / 고칠 수 없는 것은 못 고친다 / 조건을 건다 / 묵은 몸까지 고친다
  function* bigDoc(pay) {
    const name = pk2(P, ['귀수신의', '만리의선', '청낭자', '백초선옹', '침성']), far = 1 + Math.floor(P.R() * 3);
    tell(`${J(name, '이가')} ${pk2(P, ['깊은 산 약초 움막', '강남의 한 의가', '먼 고을의 절간', '성 밖 오두막'])}에 있다는 말을 듣고 길을 나섰다. 다친 몸으로 ${far}달 길이었다.`, 'act');
    const k = roll([['great', 0.22], ['good', 0.33], ['away', 0.13], ['limit', w.lv >= 3 ? 0.14 : 0.06], ['task', 0.1], ['body', 0.06]]);
    if (k === 'away') { pay(0.3); tell(`찾아가 보니 ${J(name, '은는')} 한 달 전에 길을 떠났다고 했다. 언제 돌아올지는 아무도 몰랐다. 길에서 덧난 상처를 안고 돌아왔다.`, 'ng'); w.left += far; w.total += far; return; }
    pay(1);
    if (LIFE.SOC) LIFE.SOC.pulse(P, name, true);
    if (k === 'great') { treatWound(P, 0.3, `${J(name, '이가')} 상처를 보고 코웃음을 쳤다. "이걸 여태 이리 두었나." 칼로 썩은 살을 도려내고 금침으로 막힌 맥을 이었다. 열흘 만에 몸이 제 것 같아졌다.`); return; }
    if (k === 'good') { treatWound(P, 0.5, `${J(name, '이가')} 사흘을 곁에 두고 침과 약을 번갈아 썼다. "나머지는 시간이 할 일이오."`); return; }
    if (k === 'limit') { treatWound(P, 0.6, `${J(name, '이가')} 오래 맥을 짚었다. "살은 붙일 수 있소. 그러나 한번 상한 것은 예전 같지 않을 게요." 숨기지 않는 말이 오히려 무거웠다.`); if (P.R() < 0.4) I().gainTrait(P, w.k === '내상' ? '묵은 내상' : '굳은 몸', `${name}도 다 고치지는 못했다.`); return; }
    if (k === 'task') { treatWound(P, 0.45, `${J(name, '이가')} 고쳐 주는 값으로 돈 대신 부탁을 걸었다. "다 나으면 내 약초밭을 노리는 자들을 쫓아 주게." 손이 빨랐다.`); const n = I().makeNpc(P, name, [-9, -9]); n.realm = 0; I().meet(P, n, '은인'); I().addHook(P, { k: '연', n, due: P.year + 1 + Math.floor(P.R() * 3), why: `${name}에게 진 치료의 빚` }); return; }
    treatWound(P, 0.35, `${J(name, '이가')} 상처를 고치다 말고 혀를 찼다. "몸이 오래 막혀 있었군." 상처와 함께 묵은 혈까지 풀어 주었다. 일어서니 몸이 다치기 전보다 가벼웠다.`); I().grow(P, '회복', 0.06); I().grow(P, '체력', 0.03);
  }
  // 소속에 묶인 몸이면 바깥 의원을 찾아 나서지 않는다. 소속 안의 의료 처소에 몸을 맡긴다. 처소 이름은 소속마다 다르다(2026-12-02)
  const og = LIFE.orgBound && LIFE.orgBound(P) && I().facDef(P.member.fid);
  if (og && ok1('doc')) { const hall = medHall(og), doc0 = medDoc(og); out.push({ n: `${hall}에 몸을 맡긴다`, hint: big ? `${I().J(doc0, '이가')} 돌본다. 이 정도 상처를 다룰 수 있을지는 모르겠다` : `${I().J(doc0, '이가')} 돌본다. 돈은 들지 않는다`, go: function* () {
    mark('doc'); P.merit = Math.max(0, P.merit - 2);
    const doc = makeNpc(P, doc0, [-1, 0]); doc.org = og.n; doc.fid = og.id;
    const r = check(P, '풍모', 40);
    yield* plainDoc(doc, hall, r.ok);
    if (r.ok && !big) { meet(P, doc, '아는 사람'); doc.bond = 15; say(P, `${J(doc.name, '이가')} 다음에는 덜 다쳐서 오라며 혀를 찼다.`, 'bond', P.month); }
  } }); }
  if (!og && !big && P.wealth >= cost && ok1('doc')) out.push({ n: '고을 의원을 찾아간다', hint: `${money(cost)}. 잘 맞으면 빨리 낫는다`, go: function* () {
    P.wealth -= cost; mark('doc');
    const doc = makeNpc(P, pk2(P, ['떠돌이 의원', '약방 노의원', '침술에 밝은 의녀']), [-9, -9]); doc.realm = 0;
    const r = check(P, '풍모', 40);
    yield* plainDoc(doc, null, r.ok);
    if (r.ok) { meet(P, doc, '아는 사람'); doc.bond = 15; say(P, `${J(doc.name, '이가')} 몸이 또 상하면 찾아오라 했다.`, 'bond', P.month); }
  } });
  if (!og && big && !(st(P).referY >= P.year - 1) && P.wealth >= cost && ok1('doc')) out.push({ n: '고을 의원에게 보인다', hint: `${money(cost)}. 이 정도 상처를 볼 수 있을지는 모르겠다`, go: function* () {
    P.wealth -= cost; mark('doc');
    const doc = makeNpc(P, pk2(P, ['떠돌이 의원', '약방 노의원', '침술에 밝은 의녀']), [-9, -9]); doc.realm = 0;
    yield* plainDoc(doc, null, false);
  } });
  if (big && ok1('bigdoc')) {
    const viaSect = og && P.merit >= 10, afford = P.wealth >= bigCost;
    if (viaSect || afford) out.push({ n: '큰 의원을 찾아간다', hint: viaSect ? `사문에 청을 넣는다(공로가 깎인다). 먼 길이다` : `${money(bigCost)}. 먼 길이다. 만나지 못할 수도 있다`, go: function* () {
      mark('bigdoc'); mark('doc');
      yield* bigDoc(f => { if (viaSect) P.merit = Math.max(0, P.merit - Math.round(10 * f)); else P.wealth -= Math.round(bigCost * f); });
    } });
  }
  if (w.k === '내상' && (!LIFE.FOUNDATION||LIFE.FOUNDATION.hasDan(P)) && ok1('qi')) out.push({ n: '운기로 내상을 다스린다', hint: '잘 되면 낫는 날이 당겨진다. 서두르면 도지고, 무거운 내상이면 위험하다', go: function* () {
    // 2026-12-04: 크게 풀림 / 조금 / 효과 없음 / 도짐 / 막힌 혈이 트임 / (위중이면) 기운이 되돌아쳐 폐인이 될 수도
    mark('qi'); const r = check(P, '정신력', 45 + w.lv * 5), neg = ['조급함', '성급함', '성급한 버릇', '다혈질', '심마', '변덕'].filter(t => P.traits.some(x => x.n === t)).length;
    const k = roll([['great', r.ok ? 0.24 : 0.08], ['some', 0.34], ['none', 0.18], ['relapse', (0.06 + 0.05 * w.lv) * (1 + neg)], ['open', r.ok ? 0.06 : 0.02], ['wreck', w.lv >= 3 ? 0.05 * (1 + neg) : 0]]);
    if (k === 'great') treatWound(P, 0.5, fresh(P, 'qiok', ['기를 실낱처럼 돌려 막힌 혈을 하나씩 풀었다. 가슴의 응어리가 옅어졌다.', '뭉친 어혈을 기로 밀어내자 검은 피를 한 사발 토했다. 그 뒤로 몸이 가벼웠다.']));
    else if (k === 'some') treatWound(P, 0.8, fresh(P, 'qisome', ['하루 두 번 기를 돌려 상처 언저리를 데웠다. 더디지만 조금씩 나아졌다.', '새벽마다 한 주천씩, 서두르지 않고 기를 돌렸다. 숨이 조금 깊어졌다.']));
    else if (k === 'none') tell(fresh(P, 'qinone', ['기를 돌릴 때마다 상처 앞에서 막혔다. 몇 달을 해도 그대로다.', '기는 돌았지만 상처까지 닿지 않았다. 헛돈 셈이다.']), 'ng');
    else if (k === 'relapse') { const add = 1 + Math.floor(P.R() * 2); w.left += add; w.total += add; tell(fresh(P, 'qing', ['기를 서두르다 피를 한 모금 토했다. 내상이 도졌다.', '막힌 혈을 억지로 뚫으려다 눈앞이 캄캄해졌다.', '기가 엉뚱한 맥으로 새어 식은땀만 흘렸다.']) + ` 낫는 날이 ${add}달 밀렸다.`, 'ng'); }
    else if (k === 'open') { treatWound(P, 0.6, '상처 언저리에 막혀 있던 혈 하나가 기를 돌리던 중에 탁 트였다. 상처도 풀리고, 기가 지나는 길이 한 뼘 넓어졌다.'); P.qi = Math.min(P.capa || P.qi, (P.qi || 0) + 2); }
    else { tell('위중한 내상을 안고 기를 억지로 돌렸다. 막힌 혈 앞에서 기운이 되돌아쳤다.', 'ng'); if (!I().crippleByQi(P, '내상을 안고 무리한 운기')) { w.left += 6; w.total += 6; tell('피를 한 사발 토하고 쓰러졌다. 반년은 더 누워야 한다.', 'ng'); } }
  } });
  const m = mainArt(P);
  if (m && ok1('train')) out.push({ n: '다친 몸으로 수련을 잇는다', hint: '어떻게 될지 모른다. 더디거나, 상처가 벌어지거나, 뜻밖에 트이기도 한다', go: function* () {
    // 2026-12-04: 결과는 life.js woundedTrainRoll이 고른다(벌어짐·헛수고·더딤·조금·안 다친 듯·막힌 곳이 뚫림)
    mark('train'); const r = I().woundedTrainRoll(P, w, m); if (!P.alive) return;
    m.sung = Math.min(artMax(m.def), m.sung + artMax(m.def) / 30 * r.mul);
  } });
  const fr = relPeople(P, ['벗', '의형제', '정인', '스승', '제자']).filter(b => b.alive && b.bond >= 20 && !b.captive)[0];
  if (fr && w.lv >= 2 && ok1('visit')) out.push({ n: `${LIFE.kinWord(P, fr)} ${fr.name + '에게'} 기별을 넣는다`, hint: '앓는 소식을 알린다', go: function* () {
    mark('visit'); fr.met = P.year;
    // 2026-12-04: 찾아와 돌봄 / 약만 보냄 / 답장만 옴 / 소식이 없음 / 아는 명의를 데려옴
    const vk = roll([['come', 0.4 + Math.min(0.2, fr.bond / 500)], ['letter', 0.25], ['none', 0.15], ['doc', big ? 0.12 : 0.05]]);
    if (vk === 'none') { tell(`${fr.name}에게서 끝내 답이 없었다. 기별이 닿지 않았는지, 바쁜 것인지 알 수 없었다.`, 'muted'); return; }
    fr.bond += 8;
    if (vk === 'letter') { tell(`${fr.name}의 답장이 왔다. ${pk2(P, ['"다 나으면 술 한잔하자. 그때까지 죽지 마라."', '"지금은 갈 수가 없다. 미안하다. 몸조심해라."', '"또 다쳤냐. 네 몸은 네가 아껴라."'])} 짧은 글에 마음이 조금 놓였다.`, 'bond'); return; }
    if (vk === 'doc') { treatWound(P, 0.45, `${J(fr.name, '이가')} 아는 이름난 의원을 모시고 왔다. 의원이 상처를 다시 손보는 동안 ${J(fr.name, '이가')} 곁을 지켰다.`); return; }
    treatWound(P, 0.75, fresh(P, 'visitT', ['{a} 약재를 한 짐 지고 찾아왔다. 머리맡에 앉아 밤새 말동무를 해 주었다.', '{a} 먼 길을 달려왔다. "꼴이 이게 뭐냐" 하며 웃었지만 눈가가 붉었다.', '{n}에게서 답장과 함께 귀한 금창약 한 병이 왔다.', '{a} 사흘을 머물며 죽을 쑤고 약을 달였다. 떠나는 날 아무 말 없이 어깨만 두드렸다.', '{a} 아는 의원을 데리고 왔다. 의원이 상처를 다시 꿰매는 동안 손을 꽉 잡아 주었다.', '{n}의 편지가 왔다. "다 나으면 술 한잔하자. 그때까지 죽지 마라." 짧은 글에 웃음이 났다.', '{a} 문을 열자마자 혀를 찼다. "또냐." 그래도 밤마다 상처를 갈아 주었다.', '{a} 고향에서 담근 약술 한 병을 들고 왔다. 먹지는 말고 상처에 바르라 했다.']).replace('{a}', J(fr.name, '이가')).replace('{n}', fr.name)); /* 틀로 거른다: 사람이 달라도 같은 장면이 되풀이되지 않게 */
  } });
  return out;
};
function pk2(P, l) { return l[Math.floor(P.R() * l.length)]; }
// 상처 때문에 생기는 일(해마다 한 번까지): 굳은 몸, 얕보는 눈, 상처가 남긴 깨달음
E.woundYear = function* (P) {
  const w = worst(P); if (!w || w.lv < 2 || P.age < 15 || P.R() >= 0.35) return;
  const { J, say, check, makeNpc, fightAsk, addFame, addHook, fleshOut } = I();
  const r = P.R();
  if (r < 0.35 && P.member && !['고용', '객경'].includes(P.member.kind) && ['sect', 'clan'].includes((I().facDef(P.member.fid) || {}).lad)) { say(P, freshQ(P, 'wmem', ['누워 있는 동안 사형제들이 번갈아 약을 달여 왔다.', '사문 어른이 사람을 보내 몸을 먼저 돌보라 일렀다. 맡은 일은 다른 제자가 대신한다.', '앓아누운 사이 사문의 소식이 한 박자씩 늦게 닿았다.']), 'muted', P.month); return; }
  // 다친 틈을 노리는 자는 나에게 앙심을 품은 사람이어야 한다(2026-12-02). 원한이 없으면 아무도 찾아오지 않는다
  // 수장 자리에 앉은 사람이나 경지가 한참 위인 사람은 다친 삼류를 몸소 찾아오지 않는다(파문한 화경 장문인이 열다섯을 찾아오던 것, 원장 L-A396)
  const grudge = r < 0.6 && P.realm <= 3 ? I().relPeople(P, ['원수', '맞수']).find(b => b.alive && !b.captive && (b.realm || 0) <= P.realm + 2 && !/장문인|가주|교주|방주|맹주|채주|문주|국주|방장/.test(b.role || '') && !/노파|노인|할머니|할아버지|아낙|과부|어미|아비|농부|소작농|점원|하녀|약재상|부탁한|딸을 찾는|아들을 찾는|서생|선비|훈장/.test(b.role || '')) : null;
  if (grudge) {
    const n = grudge, fd = n.feud;
    say(P, `${fd && fd.t ? `「${fd.t}」 일로 앙심을 품은 ` : ''}${J(n.name, '이가')} ${fresh(P, 'wfoe', [`내가 누워 있다는 말을 들었다. 사흘 뒤 밤, 묵는 곳 담 너머로 그의 목소리가 들렸다. "몸은 좀 어떠냐."`, `내가 다쳤다는 소문을 들은 모양이다. 약을 사러 나간 길목에 그가 서 있었다.`, `사람을 풀어 내 거처를 알아냈다. 새벽녘 문고리가 조용히 돌아갔다.`, `해 질 녘 마당 끝에 칼을 짚고 서서 물었다. "이번엔 일어설 수 있겠느냐."`])}` /* 이름 뒤에 말하는 동사 없이 대사가 붙던 것(원장 L-A396) */, 'ng', P.month); /* 같은 사람이 다칠 때마다 같은 글로 찾아왔다(2026-12-16 정독: 다섯 번) */
    const x = yield* fightAsk(P, n, '다친 틈을 노린 자', { forced: true });
    if (P.alive && x.win) { addFame(P, 30); say(P, freshQ(P, 'hurtWin', ['다친 몸으로도 물리쳤다. 소문이 오히려 이름을 올렸다.', '한쪽 팔로 버텨 끝내 이겼다. 「다친 몸으로도 이긴 사람」이라는 말이 붙었다.', '상처가 벌어지는 줄도 모르고 싸웠다. 이기고 나서야 피가 신발까지 젖은 것을 알았다.']), 'ok', P.month); }
    return;
  }
  if (r < 0.8 && w.why && /싸움|에게|의 손/.test(w.why)) { { const wp = `${w.part ? w.part + '의 ' : ''}${w.k === '내상' ? '내상이' : '상처가'}`; say(P, freshQ(P, 'wlose', [`${wp} 쑤실 때마다 그날 진 한 수가 떠올랐다. 어디서 졌는지 조금씩 보인다.`, `누운 채 그날의 싸움을 처음부터 다시 그려 보았다. 열 번째쯤에 내가 먼저 틈을 연 자리가 보였다.`, `${wp} 욱신거리는 밤마다 상대의 칼끝을 떠올렸다. 이번엔 피할 수 있을 것 같았다.`, `진 싸움은 몸보다 머리에 오래 남는다. 그날 놓친 한 걸음을 수없이 되짚었다.`]), 'muted', P.month); } P.trigger = Math.max(P.trigger || 0, 1); return; }
  const c = check(P, '의지', 50);
  say(P, c.ok ? fresh(P, 'lieok', ['누운 채로 할 수 있는 일을 찾았다. 호흡과 심법만은 거르지 않았다.', '머리맡에 비급을 펴 두고 초식을 눈으로만 따라갔다.', '앓는 동안 미뤄 둔 책을 읽었다. 몸은 묶였어도 머리는 바빴다.']) : fresh(P, 'liebad', ['오래 누워 있자니 마음이 꺾였다. 이대로 끝나는 것은 아닌가 하는 생각이 들었다.', '창밖으로 지나가는 무인들을 보며 이를 악물었다.', '밤마다 상처가 쑤셔 잠을 설쳤다. 성미가 날카로워졌다.']), c.ok ? 'muted' : 'ng', P.month);
};

// ---------- 3 소속에 맞는 일 ----------
// 문파·세가의 평제자·입문제자에게도 사문의 일이 있다: 심부름, 이웃 문파와의 시비, 사절 맞이, 장경각 당번
const SECTISH = ['sect', 'clan', 'league'];
function myFac(P) { const m = P.member; if (!m || m.kind === '객경' || m.kind === '고용') return null; const f = I().facDef(m.fid); return f && SECTISH.includes(f.lad) ? f : null; }
function friendOf(P, f) { const l = I().nearFactions(P, x => x.id !== f.id && SECTISH.includes(x.lad) && (x.t === f.t || x.t === '중'), 200); return l.length ? pk2(P, l) : null; }
function foeOf(P, f) {
  const feud = st(P).feud; if (feud && feud.until >= P.year) { const x = I().facDef(feud.id); if (x) return x; }
  const opp = f.t === '정' ? ['사', '마'] : f.t === '사' || f.t === '마' ? ['정'] : ['사'];
  let l = I().nearFactions(P, x => x.id !== f.id && opp.includes(x.t) && x.lad !== 'guard', 220);
  if (!l.length) l = I().nearFactions(P, x => x.id !== f.id && x.cat === f.cat && SECTISH.includes(x.lad), 220); // 같은 갈래의 경쟁 문파
  return l.length ? pk2(P, l) : null;
}
// 서고 당번(2026-12-02): 아는 만큼 보인다. 옛 주석 한 줄은 사문 무공의 요결일 수도, 숨은 일의 실마리일 수도, 집안의 옛일일 수도 있다.
// 무엇인지 알아보는 데는 학식·이해와 책 읽는 특성이 든다. 그 자리에서 못 알아들은 줄은 적어 두었다가 몇 해 뒤 경지가 오르면 다시 떠오른다
const LIB_NOTE = {
  검: ['검끝이 먼저 가는 것이 아니다. 팔꿈치가 먼저 간다.', '셋째 초식은 보여 주는 칼이다. 벨 칼은 넷째에 숨겨 두었다.', '숨을 내쉬며 베라. 들이쉬며 벤 칼은 반만 든다.'],
  도: ['도는 무게로 벤다. 손목으로 베려 들면 손목이 먼저 상한다.', '물러서는 척 반 걸음. 이 도법은 그 반 걸음이 전부다.'],
  권: ['주먹은 허리에서 나온다. 어깨로 친 주먹은 반만 들어간다.', '막는 손이 곧 치는 손이다. 둘로 나누는 순간 늦는다.'],
  장: ['손바닥은 때리는 것이 아니라 밀어 넣는 것이다.', '닿기 한 치 앞에서 힘을 풀어라. 그래야 안에서 터진다.'],
  각: ['발은 땅을 차고 나서야 상대를 찬다. 디딤발이 먼저다.'],
  창: ['창은 찌르고 거두는 것이 한 동작이다. 거두지 못한 창은 빼앗긴다.'],
  심법: ['기를 끌어올리지 말고 가라앉혀라. 가라앉힌 만큼 다시 오른다.', '셋째 주천에서 숨을 멈추지 마라. 이 대목에서 사조 둘이 상했다.'],
  보법: ['발이 아니라 무릎으로 걷는다. 무릎이 먼저 가면 몸은 따라온다.'],
};
const LIB_MERIT = 40;
const LIB_DEF = ['초식을 외우지 말고 까닭을 외워라. 까닭을 아는 자는 초식을 새로 짓는다.'];
E.libraryDuty = (...a) => libraryDuty(...a); E.foeOf = (...a) => foeOf(...a);
function* libraryDuty(P, f, foe, earned) {
  const X = I(), { J, say, check, pk, baseOf, giveArt, mainArt, applyFx, makeNpc, meet } = X;
  const clan = f.lad === 'clan', room = clan ? '가문 서고' : LIFE.archOf(f);
  P.flags.libY = P.year;
  // 서고에는 그것을 맡은 장로가 있다(각주·전주). 사문마다 서고 이름이 다르니 직책 이름도 그 이름을 따른다(2026-12-09 사용자: 각이면 각주 같은 직책이 있을 것)
  const m0 = P.member; let head = m0 && m0.libHead && m0.libHead.alive !== false ? m0.libHead : null;
  if (m0 && !head) { head = m0.libHead = makeNpc(P, `${f.n}의 장로`, [0, 0], { fac: f, seated: true, keep: true }); head.org = f.n; head.fid = f.id; head.role = clan ? '서고를 맡은 집안 어른' : `${room}주`; if (head.age == null || head.age < 55) head.age = 58 + Math.floor(P.R() * 20); }
  const headN = head ? (clan ? `서고를 맡은 어른 ${head.name}` : `${room}주 ${head.name}`) : null;
  if (earned) { P.merit = Math.max(0, P.merit - LIB_MERIT); say(P, pk(P, [`그간 쌓은 공이 윗전에 올라갔다. ${headN ? J(headN, '이가') : (clan ? '가문 어른이' : '사문 어른이')} ${room}의 열쇠를 한 달 동안 내주었다. "읽은 것은 머리에만 담아라. 한 글자도 밖으로 나가서는 안 된다."`, `${clan ? '가문' : '사문'}의 일을 거듭 해낸 상으로 ${room} 출입이 한 달 허락되었다. 아무나 들이는 곳이 아니다.`]), 'act', P.month); }
  const sharp = P.traits.reduce((x, t) => x + ({ 꼼꼼함: 15, 박학: 15, 일목십행: 12, '눈치 빠름': 10, '책을 가까이함': 10, 똑똑함: 8, 난독증: -15, 문맹: -30 }[t.n] || 0), 0);
  const eye = Math.max(baseOf(P, '학식'), baseOf(P, '이해')) + sharp + LIFE.aptMod(P.apt.오성, 3);
  const keeper = pk(P, clan ? ['서고를 지키는 늙은 집사', '눈이 침침한 종조부'] : f.rel === '불' ? [`${I().J(room, '을를')} 지키는 노승`, '귀가 어두운 서고지기 노승'] : f.rel === '도' ? [`${I().J(room, '을를')} 지키는 늙은 도인`, '귀가 어두운 서고지기 노인'] : [`${I().J(room, '을를')} 지키는 노인`, '귀가 어두운 서고지기 노인']);
  say(P, pk(P, [`${room}에 앉아 한 달 동안 먼지를 털고 책을 말렸다. ${J(keeper, '이가')} 책은 바람을 쐬어야 오래간다며 창을 열어 두라 했다.`, `${room} 당번이 돌아왔다. 등잔 하나를 켜 두고 좀먹은 책들을 한 권씩 손보았다. ${J(keeper, '은는')} 구석에서 졸고 있었다.`]), 'act', P.month);
  const a = mainArt(P), r = P.R();
  if (P.traits.some(t => t.n === '맹인')) { say(P, '책장을 손끝으로 쓸어 보았지만 먹 자국은 손에 잡히지 않았다. 한 달 동안 책 냄새만 맡았다.', 'muted', P.month); return; }
  if ((eye < 35 && P.R() < 0.6) || P.traits.some(t => t.n === '문맹')) { say(P, pk(P, ['글자를 따라가다 보면 눈이 감겼다. 무엇이 적혀 있었는지는 한 달이 지나도 떠오르지 않았다.', '책장마다 무언가 빼곡했지만 내 눈에는 먹물 자국일 뿐이었다.']), 'muted', P.month); return; }
  // 1) 사문 무공의 요결
  if (a && r < 0.55) {
    const k = a.def.role === '심법' ? '심법' : a.def.role === '보법' ? '보법' : (a.def.k || '').replace(/법$/, '');
    const line = pk(P, LIB_NOTE[k] || LIB_DEF), who = pk(P, ['삼대', '사대', '오대']) + ' 조사';
    say(P, `「${a.def.n}」 필사본 여백에 ${who}의 잔글씨가 있었다. "${line}"`, 'act', P.month);
    if (check(P, '이해', 50 + X.gIdx(a.def.g) * 5, sharp).ok) {
      say(P, pk(P, ['그날 밤 연무장에 나가 그대로 해 보았다. 늘 반 박자 늦던 곳이 맞아 들어갔다. 백 년 전 사람이 내 손을 잡아 주는 것 같았다.', '읽는 순간 몸이 먼저 알아들었다. 몇 해를 막혀 있던 대목이 그 한 줄로 풀렸다.']), 'ok', P.month);
      giveArt(P, '견식'); a.sung = Math.min(X.artMax(a.def), a.sung + X.artMax(a.def) / 24);
    } else {
      (P.libNotes = P.libNotes || []).push({ art: a.def.n, line, y: P.year, realm: P.realm });
      say(P, '무슨 뜻인지는 알 수 없었다. 버리기엔 아까워 내 치부첩에 옮겨 적어 두었다.', 'muted', P.month);
    }
    return;
  }
  // 2) 숨은 일의 실마리: 알아보는 눈이 있어야 실마리로 보인다
  if (r < 0.8) {
    const at = X.nearPlace ? X.nearPlace(P) : null, place = at ? X.atText({ place: at }) : '산 너머';
    if (eye >= 60 || check(P, '수읽기', 60, sharp).ok) {
      say(P, `오래된 출입 장부 끝장에 누군가 덧붙인 한 줄이 있었다. "${place}, 셋째 바위 아래. 돌아오지 못하면 아무도 찾지 마라." 날짜는 사십 년 전이다. 장부를 덮고도 그 글씨가 눈에 남았다.`, 'act', P.month);
      say(P, `${keeper}에게 슬쩍 물었다. 노인은 한참 말이 없더니 "그 사람은 끝내 돌아오지 않았다" 하고는 다시 눈을 감았다.`, 'bond', P.month);
      yield* applyFx(P, ['rumor:any']);
    } else say(P, '장부 끝에 낙서 같은 한 줄이 있었지만 대수롭지 않게 넘겼다.', 'muted', P.month);
    return;
  }
  // 3) 집안·사문의 옛일
  const enemy = foe ? foe.n : '이웃 문파';
  say(P, `${clan ? '선대 가주' : '전대 장문인'}의 일기 한 권이 서가 뒤로 떨어져 있었다. "${J(enemy, '과와')}의 일은 내 대에서 끝내지 못했다. 뒤를 잇는 아이들에게 짐을 남긴다." 마지막 장은 찢겨 나가고 없었다.`, 'act', P.month);
  if (eye >= 55) say(P, `찢긴 자국이 고르다. 누군가 칼로 도려낸 것이다. ${room}의 열쇠를 가진 사람은 몇 되지 않는다.${headN ? ` ${headN}도 그 가운데 하나다.` : ''}`, 'ng', P.month);
  else say(P, `${J(keeper, '이가')} 다가와 책을 받아 들었다. "아이가 볼 책은 아니다." 노인은 그 책을 품에 넣고 나갔다.`, 'muted', P.month);
}
// 서고에서 적어 둔 줄이 경지가 오르며 다시 떠오른다
E.libRecall = function (P) {
  const { say, mainArt } = I(); if (!P.libNotes || !P.libNotes.length) return;
  const n = P.libNotes.find(x => P.realm > x.realm && P.year - x.y >= 2); if (!n) return;
  P.libNotes = P.libNotes.filter(x => x !== n);
  say(P, `${P.year - n.y}년 전 서고에서 옮겨 적은 그 한 줄이 문득 떠올랐다. "${n.line}" 이제야 무슨 말인지 알 것 같다.`, 'big');
  const a = P.arts.find(x => x.def.n === n.art) || mainArt(P); if (a) a.sung = Math.min(I().artMax(a.def), a.sung + I().artMax(a.def) / 18);
};
E.memberOffers = function (P) {
  const f = myFac(P); if (!f || P.flags.roamUntil > P.year) return [];
  const { J, say, check, makeNpc, meet, fightAsk, addFame, repAdd, atText, giveArt, mainArt } = I();
  const m = P.member, out = [], used = st(P).used;
  const add = (id, n, hint, go, cond = true) => { if (cond && !(P.age < 15 && ['errand', 'quarrel', 'trail'].includes(id)) && !(used['m_' + id] >= P.year - 2) && P.R() < 0.6) out.push({ n, hint, rough: ['errand', 'quarrel', 'trail'].includes(id), go: function* () { used['m_' + id] = P.year; yield* go(); } }); };
  const ally = friendOf(P, f), foe = foeOf(P, f), elder = f.lad === 'clan' ? '가문 어른' : '사문 어른';
  if (ally) add('errand', `${elder}의 서신을 ${ally.n + '에'} 전한다`, `${atText({ place: ally.at })}. 다녀오는 길`, function* () {
    P.merit += 5; repAdd(P, ally.id, 5);
    say(P, `${f.n}의 서신을 품고 ${atText({ place: ally.at })}의 ${ally.n + '에'} 다녀왔다.`, 'act', P.month);
    const r = P.R();
    if (r < 0.45) { const n = makeNpc(P, `${ally.n}의 제자`, [-1, 0]); n.org = ally.n; n.fid = ally.id; n.home = ally.at; n.age = Math.max(14, P.age + Math.floor(P.R() * 7) - 3); meet(P, n, '아는 사람'); n.bond = 18;
      say(P, `답장을 기다리는 사흘 동안 ${ally.n}의 ${J(n.name, '과와')} 말이 통했다. 헤어질 때 다음에 꼭 들르라 했다.`, 'bond', P.month); }
    else if (r < 0.75 && foe) { const n = makeNpc(P, `${foe.n}의 무인`, [-1, 1]); n.org = foe.n; n.fid = foe.id;
      say(P, `돌아오는 길에 ${J(foe.n, '이가')} 보낸 ${J(n.name, '이가')} 서신을 내놓으라며 길을 막았다.`, 'ng', P.month);
      const x = yield* fightAsk(P, n, '서신을 노린 자', {}); if (P.alive && x.win) { P.merit += 8; addFame(P, 40); say(P, '서신을 지켜 냈다. 사문 어른이 고개를 끄덕였다.', 'ok', P.month); } }
    else say(P, `${ally.n}의 어른이 서신을 읽고 "${f.n}에 쓸 만한 아이가 있구나" 했다.`, 'ok', P.month);
  });
  if (foe && P.realm >= 1 && P.age >= 13 && !seniorOf(P)) add('quarrel', `${foe.n} 제자들과 시비가 붙었다`, `${f.n}의 체면이 걸렸다. 비무로 끝낼지는 상대 하기`, function* () {
    const n = makeNpc(P, `${foe.n}의 제자`, [-1, 1]); n.org = foe.n; n.fid = foe.id; n.home = foe.at;
    say(P, freshQ(P, 'quarrel', [`장터에서 ${foe.n} 제자들이 ${f.n}의 이름을 비웃었다.`, `${foe.n}의 ${J(n.name, '이가')} 사문의 약초밭에 함부로 들어왔다.`, `객잔 자리를 두고 ${foe.n} 제자들과 언성이 높아졌다.`]), 'act', P.month);
    const x = yield* fightAsk(P, n, `${foe.n}의 제자`, { spar: foe.t === f.t, draw: true });
    if (!P.alive) return;
    if (x.win) { P.merit += 8; addFame(P, 40); repAdd(P, foe.id, -4); say(P, `${J(n.name, '이가')} 무릎을 털고 물러났다. 돌아가니 사형들이 등을 두드렸다.`, 'ok', P.month); if (P.R() < 0.4) { meet(P, n, '맞수'); n.bond = 10; say(P, `${J(n.name, '이가')} 돌아서며 이름을 물었다. 다시 보게 될 얼굴이다.`, 'bond', P.month); } }
    else if (x.draw) { P.merit += 3; say(P, `${J(n.name, '이가')} 돌아서며 이름을 물었다. 다음에는 끝을 보자고 했다.`, 'bond', P.month); }
    else if (!x.retreat) { P.merit = Math.max(0, P.merit - 3); say(P, `사문 어른이 "${f.n}의 제자가 밖에서 맞고 다니느냐" 하며 벌로 한 달 물을 긷게 했다.`, 'ng', P.month); }
  });
  if (ally && (m.rank || 0) >= 1) add('envoy', `${ally.n} 사절을 맞는다`, '풍채. 사문의 얼굴이 된다', function* () {
    const c = check(P, '풍모', 50);
    if (c.ok) { P.merit += 6; repAdd(P, ally.id, 6); const n = makeNpc(P, `${ally.n}의 사절`, [0, 1]); n.org = ally.n; n.fid = ally.id; n.home = ally.at; meet(P, n, '아는 사람'); n.bond = 15; say(P, `${ally.n} 사절단을 객당에 모셨다. ${J(n.name, '이가')} 떠나며 내 이름을 기억해 두겠다 했다.`, 'ok', P.month); }
    else say(P, freshQ(P, 'envoyNg', ['차를 따르다 손이 떨려 찻물을 쏟았다. 사절은 웃어넘겼지만 사부의 얼굴이 굳었다.', `${ally.n} 사절의 이름을 한 번 잘못 불렀다. 사절은 못 들은 척했지만 돌아가는 길에 사부가 한숨을 쉬었다.`, '사절이 사문의 내력을 묻는데 말문이 막혔다. 옆에 선 사형이 대신 답했다.']), 'ng', P.month);
  });
  // 서고(장경각)는 아무나 드나드는 곳이 아니다(2026-12-09 사용자: 정파에도 맨날 장경각이 뜬다).
  // 윗자리는 몇 해에 한 번 서고를 돌볼 까닭이 생기고, 아랫사람은 공을 쌓아(공적 LIB_MERIT 이상) 출입을 허락받아야 한다. 경고를 받은 몸이면 들이지 않는다
  { const room = f.lad === 'clan' ? '가문 서고' : LIFE.archOf(f), senior = seniorOf(P), libGap = P.year - (P.flags.libY ?? -99);
    const earned = !senior && (m.rank || 0) >= 1 && P.age >= 15 && P.merit >= LIB_MERIT && !(m.warn > 0);
    const n0 = out.length;
    if ((senior || earned) && libGap >= 5 && P.R() < 0.5) add('library', senior ? `${room}의 옛 주석을 살핀다` : `공을 인정받아 ${room} 출입을 청한다`, senior ? '학식. 몇 해 만에 서고를 돌아본다' : '학식. 쌓은 공로를 쓴다. 사문 무공의 옛 주석을 읽는다', function* () {
      yield* libraryDuty(P, f, foe, earned);
    });
    if (out.length > n0) P.flags.libY = P.year; } // 고르지 않아도 한 번 권한 뒤로는 몇 해 동안 다시 권하지 않는다
  if (foe && P.realm >= 2 && (m.rank || 0) >= 1) add('trail', `${seniorOf(P) ? '아랫사람들을 이끌고' : '사형을 따라'} ${I().J(foe.t === '정' ? '사문의 적' : foe.n + '의 흔적', '을를')} 쫓는다`, '사문의 명. 진검', function* () {
    const n = makeNpc(P, `${foe.n}의 무인`, [-1, 1]); n.org = foe.n; n.fid = foe.id;
    say(P, `${seniorOf(P) ? '아랫사람 몇을 이끌고' : '사형 몇과 함께'} ${J(foe.n, '이가')} 남긴 흔적을 쫓았다.`, 'act', P.month);
    const x = yield* fightAsk(P, n, `${foe.n}의 무인`, { lethal: true });
    if (P.alive && x.win) { P.merit += 12; addFame(P, 80); repAdd(P, foe.id, -6); }
  });
  return out;
};

// ---------- 3-2 소속의 일과(2026-12-02) ----------
// 소속에 몸담은 사람이 "하던 대로 지낸다"를 고르면 아무 일 없이 지나가지 않는다. 그 소속의 하루가 한 장면으로 온다:
// 윗사람의 가르침, 사형제·동료와의 대련, 아랫사람 가르치기, 일과 노동, 밤의 수다. 이름은 이미 아는 사람을 먼저 쓴다
function peers(P, f) { const { relPeople } = I(); return relPeople(P, f.lad === 'sect' ? ['사형', '사저', '사제', '사매'] : ['동료', '사형', '사제', '벗']).filter(b => !b.captive&&!b.storyOnly&&(b.fid===f.id||b.org===f.n)&&(!LIFE.CONT||LIFE.CONT.contact(P,b)==='visit')); }
function peerOf(P, f, up) {
  const { makeNpc, meet, J } = I(), sect = f.lad === 'sect';
  const l = peers(P, f).filter(b => up == null || (up ? (b.age || 0) >= P.age : (b.age || 0) < P.age&&(b.realm||0)<=P.realm));
  if (l.length) return pk2(P, l);
  const rel = sect ? (up ? (P.R() < 0.5 ? '사형' : '사저') : (P.R() < 0.5 ? '사제' : '사매')) : '동료';
  const n = makeNpc(P, sect ? rel : `${f.n}의 동료`, up ? [0, 1] : [-1, 0]); n.org = f.n; n.fid = f.id; n.home = f.at; n.age = Math.max(8, P.age + (up ? 2 + Math.floor(P.R() * 6) : -(2 + Math.floor(P.R() * 5))));
  meet(P, n, rel); n.bond = 20; return n;
}
function elderOf(P, f) { const { relPeople } = I(); const t = relPeople(P, ['스승']).find(b => !b.captive&&!b.storyOnly&&(b.fid===f.id||b.org===f.n)&&(!LIFE.CONT||LIFE.CONT.contact(P,b)==='visit')); return t ? { name: t.name, t } : { name: f.lad === 'sect' ? (P.age < 20 ? '교두' : '사부') : f.lad === 'clan' ? '가문 어른' : '윗사람', t: null }; }
// 윗자리(직위 셋째 단 이상·절정 이상·마흔 이상)는 배우는 일과가 아니라 돌보는 일과다
const seniorOf = P => (P.member && (P.member.rank || 0) >= 3) || P.realm >= 4 || P.age >= 40;
E.routineName = function (P) { const f = LIFE.orgBound && LIFE.orgBound(P) && myOrg(P); if (f && seniorOf(P)) return [`${f.lad === 'sect' ? '사문' : f.n}의 일을 돌본다`, '아랫사람을 살피고 안살림을 본다']; return f ? [`${f.lad === 'sect' ? '사문' : f.n}의 일과를 따른다`, f.lad === 'sect' ? '가르침을 받고 사형제와 부대낀다' : '윗사람에게 배우고 동료와 부대낀다'] : null; };
// 오성이 밝은 사람(사문 반 나누기의 「빠른 아이」 기준과 같다)이나 깨침을 타고난 사람
function quickWit(P) { return ((P.apt && P.apt.오성) ?? 50) >= 72 || !!(LIFE.T && LIFE.T.insight && LIFE.T.insight(P) > 1); }
function myOrg(P) { const m = P.member; if (!m || ['객경', '고용'].includes(m.kind)) return null; return I().facDef(m.fid) || null; }
E.routine = function* (P) {
  const f = myOrg(P); if (!f) return;
  const { J, say, check, mainArt, artMax, pk } = I(), sect = f.lad === 'sect', mo = P.month, m = mainArt(P), art = m ? `「${m.def.n}」` : '기본 초식';
  const bump = d => { if (m) m.sung = Math.min(artMax(m.def), m.sung + artMax(m.def) * d); };
  if (seniorOf(P)) {
    const n = peerOf(P, f, false);
    say(P, freshQ(P, 'r_sr', [
      `아침 수련 때 연무장을 한 바퀴 돌며 아랫사람들 자세를 바로잡았다. ${n.name}의 발끝만 세 번 고쳐 주었다.`,
      '윗자리 사람들과 둘러앉아 안살림을 의논했다. 쌀값과 약값 이야기로 해가 졌다.',
      `${J(n.name, '이가')} 다른 아이와 겨루는 것을 끝까지 지켜본 뒤 ${n.name}에게 한마디만 했다. "너는 이기려고 쳤고, 저 아이는 안 지려고 쳤다."`,
      '해 질 녘 담장을 따라 한 바퀴 돌며 무너진 데와 빈 물독을 짚어 두었다. 이튿날 아랫사람들이 말없이 손을 보았다.']), 'act', mo);
    if (n.bond != null) n.bond += 3; P.merit += 2; return;
  }
  const beats = ['teach', 'spar', 'chore', 'night'];
  if (P.age >= 18 || (P.member.rank || 0) >= 1) beats.push('junior', 'junior');
  const k = fresh(P, 'routine', beats);
  if (k === 'teach') {
    const e = elderOf(P, f), r = check(P, '이해', 50);
    say(P, freshQ(P, 'r_teach', [
      `${J(e.name, '이가')} 연무장을 돌다 내 앞에 섰다. "${art}의 둘째 초식, 다시." 열 번을 펼치자 손목을 탁 쳤다. "칼이 아니라 허리가 먼저다."`,
      `새벽 강습. ${J(e.name, '이가')} 반 아이들 앞에서 내 자세를 본보기로 세웠다. 잘해서가 아니라 틀린 곳이 많아서였다. "이것이 다리가 먼저 나간 칼이다."`,
      `${J(e.name, '이가')} 찻잔 하나를 내 정수리에 얹었다. "물이 흔들리지 않게 보법을 밟아라." 첫날은 잔을 일곱 번 깼다.`,
      `${J(e.name, '이가')} 구결 한 대목을 외게 했다. 뜻을 물으니 "몸이 먼저 알면 입은 나중에 안다"고만 했다.`]) + (r.ok ? ' 저녁 무렵 무엇을 말한 것인지 알 것 같았다.' : quickWit(P) ? ' 뜻은 알겠는데 몸이 아직 따라가지 않았다.' : ' 몇 번을 다시 해도 감이 오지 않았다.'), r.ok ? 'ok' : 'act', mo); /* 오성이 밝은 아이에게 「감이 오지 않았다」가 붙던 것(원장 L-A371) */
    bump(r.ok ? 1 / 30 : 1 / 80); if (e.t) e.t.bond += 2;
  } else if (k === 'spar') {
    const n = peerOf(P, f, true), r = check(P, '싸움', 50, (P.realm - (n.realm || 0)) * 10);
    say(P, freshQ(P, 'r_spar', [
      `${/암기|독/.test(I().mainArt(P)?.def.k||'')?J(n.name,'이가')+' 표적과 무딘 연습침을 가져왔다. 실제 독은 쓰지 않았다.':J(n.name,'이가')+' 목검 두 자루를 들고 왔다.'} "한 판. 지는 쪽이 저녁 설거지." ${r.ok ? '몇 차례 겨룬 뒤 그쪽이 먼저 빈틈을 보였다. 그는 투덜대며 소매를 걷었다.' : '다섯 합을 못 버텼다. 그날 밤 손이 퉁퉁 붇도록 그릇을 씻었다.'}`,
      `${J(n.name, '이가')} 대련 짝으로 나왔다. ${r.ok ? '빈틈을 하나 찾아 찔렀다. "언제 그걸 배웠냐." 그가 웃으며 이마를 훔쳤다.' : '그는 일부러 늘 같은 자리를 비워 두었다. 세 번을 걸려들고서야 미끼라는 것을 알았다.'}`,
      `${J(n.name, '과와')} 둘이 남아 해가 질 때까지 초식을 맞췄다. ${r.ok ? '마지막에는 말없이도 서로의 칼이 어디로 올지 알았다.' : (n.realm || 0) >= P.realm ? '그의 칼은 늘 반 박자 먼저 와 있었다. "내일 또 하자." 그가 말했다.' : '손발이 자꾸 어긋나 끝내 합이 맞지 않았다. "내일 또 하자." 그가 말했다.'}`]), r.ok ? 'ok' : 'act', mo); /* 나보다 뒤진 짝을 「반 박자 먼저」라 하지 않는다(원장 L-A397) */
    n.bond += 4; bump(1 / 60); if (I().grow) I().grow(P, '반응', 0.03);
  } else if (k === 'junior') {
    const n = peerOf(P, f, false);
    say(P, freshQ(P, 'r_jr', [
      `${J(n.name, '이가')} 초식 순서를 또 거꾸로 외웠다. 손을 잡고 천천히 세 번 같이 밟아 주었다. 네 번째에 혼자 해냈다.`,
      `${J(n.name, '이가')} 몰래 와서 물었다. "${I().J(sect ? '사형' : '선배', '은는')} 처음에 몇 번이나 맞았어요?" 셀 수 없었다고 하자 그제야 웃었다.`,
      `점검에서 떨어진 ${J(n.name, '이가')} 장작더미 뒤에서 울고 있었다. 옆에 앉아 내가 떨어졌던 날 이야기를 해 주었다.`]), 'bond', mo);
    n.bond += 6; P.merit += 1;
  } else if (k === 'chore') {
    say(P, freshQ(P, 'r_chore', [
      `한 달 내내 ${I().J(sect ? '산문 돌계단' : '연무장 바닥', '을를')} 쓸었다. 빗자루질도 보법으로 하라는 말에 처음엔 웃었다. 그믐 무렵에는 발이 먼저 움직였다.`,
      '장작 패기 당번. 도끼 대신 손날로 쪼개 보려다 손바닥이 터졌다. 사형들이 보고 한참 웃었다.',
      '물지게를 지고 산길을 하루 열두 번 올랐다. 어깨가 짓물렀지만 숨은 처음보다 덜 찼다.']), 'act', mo);
    if (I().grow) I().grow(P, '체력', 0.04);
  } else {
    const n = peerOf(P, f, null);
    say(P, freshQ(P, 'r_night', [
      `소등 뒤에 ${J(n.name, '이가')} 이불 속에서 속삭였다. "장로님들 사이가 요즘 좀 이상하대." 누구에게 들었냐고 묻자 입을 다물었다.`,
      `${J(n.name, '이가')} 부엌에서 몰래 얻어 온 누룽지를 반 갈라 주었다. 둘이 지붕에 올라 별을 보며 고향 이야기를 했다.`,
      (n.age??P.age)<16?`${J(n.name,'이가')} 어른들에게 꾸중 들은 날 이야기를 꺼냈다. 둘이 연습하던 마당에서 다음에는 어떻게 말할지 생각했다.`:`${J(n.name,'이가')} 산 아래 마을에 마음에 둔 사람이 있다고 털어놓았다. 둘이 자신의 처지와 바람을 이야기했다.`]), 'bond', mo);
    n.bond += 5;
  }
};
// ---------- 3-2b 사문의 정: 윗사람이 끌어 주고 사형제가 당겨 준다(2026-12-03 사용자 지적: 사문 안에 돌봄이 없다) ----------
// 까닭이 있을 때 온다: 다쳤으면 돌봐 주고, 무공이 더디면 따로 봐 주고, 그 밖에는 가끔 제 것을 나눈다. 마교는 강자존이라 이 돌봄이 없다
E.care = function (P) {
  const f = myOrg(P); if (!f || !['sect', 'clan'].includes(f.lad) || !(LIFE.orgBound && LIFE.orgBound(P)) || P.age < 8) return;
  const { J, say, mainArt, artMax, treatWound, grow, s12 } = I(), mo = 8, m = mainArt(P), e = elderOf(P, f), sect = f.lad === 'sect';
  if ((P.hurt || 0) >= 1) {
    const n = P.R() < 0.5 && e.t ? e.t : peerOf(P, f, true), who = n.name || e.name;
    say(P, freshQ(P, 'c_hurt', [
      `${J(who, '이가')} 밤마다 약탕을 달여 들고 왔다. "식기 전에 마셔라." 쓴 약을 다 비울 때까지 문 앞에서 기다렸다.`,
      `${J(who, '이가')} 내 등 뒤에 앉아 손바닥을 댔다. 따뜻한 기운이 막힌 데를 하나씩 더듬어 풀었다. "${sect ? '사문' : '집안'}의 아이를 이렇게 두지는 않는다."`,
      `내 몫의 일과는 ${J(who, '이가')} 말없이 대신 섰다. 고맙다고 하자 "나도 그때 그렇게 받았다"고만 했다.`]), 'bond', mo);
    if (n.bond != null) n.bond += 6; treatWound(P, 0.6); return;
  }
  // 「남보다 늦다」는 정말 더딘 아이에게만. 오성이 밝거나 깨침을 타고난 아이는 늦은 게 아니다(원장 L-A371)
  // 출정·포위 중에는 연무장에 남아 짚어 주는 일도, 산 아래 심부름 이야기도 없다(원장 L-A244)
  const war = !!(LIFE.V3 && LIFE.V3.sit && LIFE.V3.sit(P).has('전장'));
  if (!war && m && s12(m) < 6 && P.age <= 24 && !quickWit(P) && P.R() < 0.5) {
    const n = peerOf(P, f, true);
    say(P, freshQ(P, 'c_slow', [
      `「${m.def.n}」이 영 늘지 않자 ${J(n.name, '이가')} 저녁마다 연무장에 남았다. "나도 이 대목에서 석 달을 막혔다. 발을 반 치만 당겨 봐라."`,
      `${J(n.name, '이가')} 자기가 처음 배울 때 적어 둔 초식 요점을 건넸다. 귀퉁이마다 "여기서 넘어짐"이라고 적혀 있었다.`,
      `${J(e.name, '이가')} 따로 불렀다. "남보다 늦다고 조급해하지 마라. 늦게 익힌 것이 오래 간다." 그날부터 한 초식씩 짚어 주었다.`]), 'bond', mo);
    if (n.bond != null) n.bond += 5; m.sung = Math.min(artMax(m.def), m.sung + artMax(m.def) / 12); return;
  }
  if (!war && P.R() < 0.3 && P.age <= 30 && !P.closed) { // 바깥 이야기·건량은 막 들어온 젊은 제자 몫이다
    const n = peerOf(P, f, true);
    say(P, freshQ(P, 'c_share', [
      `강호에 나갔다 돌아온 ${J(n.name, '이가')} 밤새 바깥 이야기를 해 주었다. 객잔에서 누구를 조심해야 하는지, 칼을 뽑기 전에 무엇을 보는지.`,
      `${J(n.name, '이가')} 아껴 둔 건량 한 봉을 내 짐에 넣어 주었다. "산 아래 심부름 갈 때 배곯지 마라."`,
      `${J(e.name, '이가')} 구결의 막힌 대목을 한 줄씩 풀어 주었다. 책에는 없는 말이었다.`]), 'bond', mo);
    if (n.bond != null) n.bond += 4; if (grow) grow(P, P.R() < 0.5 ? '수읽기' : '이해', 0.04);
  }
};
// ---------- 3-3 영약 분배의 날(2026-12-02, docs/무협-클리셰-사전.md 13-2) ----------
// 영약은 사문 전체 지급과 합쳐 다섯 해 간격을 둔다. 같은 공적을 여러 지급 경로에서 중복 보상하지 않는다.
// 받으면: 못 받은 사형제의 눈빛이 남고, 혼자 먹지 않는다. 호법을 서 줄 사람을 고른다. 아무도 없으면 기운이 날뛸 수 있다
// 못 받으면: 받은 사형제가 호법을 청할 수 있다. 서 주면 정이 깊어지고, 돌아서면 시기가 남는다
const ELIXIR_GAP = { sect: 5, clan: 5, demon: 5 };
E.elixirDay = function* (P) {
  const f = myOrg(P); if (!f || !(LIFE.orgBound && LIFE.orgBound(P)) || P.age < 10) return;
  if (P.realm >= 6 || P.year - (P.flags.sectPillY || -99) < 5) return;
  if (P.age > 35 || (P.flags.elixirN || 0) >= 4) return; // 영약 차례는 젊은 배분의 일이고 한 생에 몇 번뿐이다(원장 L-A013: 【영약의 차례】 여덟 번)
  const gap = ELIXIR_GAP[f.lad]; if (!gap || (P.year + [...f.id].length) % gap) return;
  const { J, say, check, makeNpc, pk } = I(), m = P.member, mo = 12;
  const sect = f.lad === 'sect', clan = f.lad === 'clan', demon = f.lad === 'demon';
  const rival = peerOf(P, f, null);
  const score = (m.rank || 0) * 25 + Math.min(40, P.merit / 4) + P.realm * 8 + (m.cls === '갑' || m.noticed ? 15 : 0) + (clan && m.kind === '직계' ? 25 : 0) + P.R() * 30;
  const me = score >= 70 && P.merit - (P.member.elixirMerit || 0) >= 45;
  const g = (f.prestige || 1) >= 3 && P.R() < 0.3 ? '상품' : '중품';
  const nth = (P.flags.elixirN = (P.flags.elixirN || 0) + 1);
  const day = sect ? fresh(P, 'ex_s', ['세 해 만의 대 비무가 끝났다. 장문인이 단 아래에 붉은 함을 열었다.', '대 비무의 마지막 판이 끝나자 장로 하나가 약방에서 함을 받쳐 들고 나왔다.', '대 비무 뒤 대전. 이번 함은 지난번보다 작았다. 사문 살림이 빠듯하다는 말이 돌았다.'])
    : clan ? fresh(P, 'ex_c', ['연말 회합 날, 가주가 큰상 머리에서 작은 옥함을 열었다. "올해는 누구 차례냐."', '연말 회합. 숙부들이 술잔을 내려놓았다. 가주가 옥함을 상 위에 올렸다.', '올해 회합은 조용했다. 가주가 옥함을 열기 전에 한참 자식들 얼굴을 훑었다.'])
    : demon ? fresh(P, 'ex_d', ['성화의 날. 제단 앞에 붉은 함이 놓였다. 교도들이 이마를 땅에 댔다.', '성화의 날. 천마의 이름을 세 번 외자 단주가 붉은 함을 열었다.']) : '';
  if (me) {
    P.flags.sectPillY=P.year; m.elixirMerit=P.merit;
    const helpers = I().relPeople(P, ['스승', '사형', '사저', '사제', '사매', '벗', '의형제', '동료']).filter(b => !b.captive && b.bond >= 40 && b !== rival&&(b.age||0)>=16&&(b.realm||0)>=P.realm&&(!LIFE.CONT||LIFE.CONT.contact(P,b)==='visit'));
    say(P, `${day} ${sect ? '내 이름이 불렸다.' : clan ? '가주의 손이 나를 가리켰다.' : '단주가 내 이름을 불렀다.'} ${LIFE.pillGN(g)} 영약 한 알이 손바닥에 놓였다. 돌아서는데 ${J(rival.name, '이가')} 함을 유심히 바라보는 것이 보였다.`, 'big', mo);
    const envious = /질투|야심|호승|도도|승부/.test([rival.temper,rival.persona].join(' '));
    rival.bond -= envious ? 4 : 0; rival.rivalry = (rival.rivalry || 0) + 1; if (envious) I().meet(P, rival, '맞수'); /* 겨뤄 승부가 안 났던 사람만 맞수가 된다 */
    const opts = helpers.slice(0, 2).map(b => [`${b.name}에게 호법을 부탁한다`, `정 ${b.bond >= 70 ? '깊음' : '보통'}`, 'fore']).concat([['혼자 문을 걸어 잠그고 먹는다', '날뛰는 기운을 잡아 줄 사람이 없다', 'fore'], ['먹지 않고 간직한다', '나중에 필요한 사람에게', 'fore']]);
    const ch = yield { ask: '영약의 차례', text: fresh(P, 'ex_q', ['영약은 혼자 먹지 않는다고 했다. 기운이 날뛸 때 등 뒤에서 잡아 줄 사람이 있어야 한다.', '약효가 도는 밤에는 누군가 문 앞을 지켜야 한다. 기운이 길을 잃으면 혼자서는 되돌리지 못한다.', '함을 품에 넣고 처소로 돌아왔다. 언제, 누구 곁에서 녹일지 정해야 한다.', '손바닥 위의 환약이 따뜻했다. 영약을 녹이는 밤에는 호법이 있어야 한다고 윗사람들은 늘 말했다.']), month: mo, options: opts };
    const pick = (opts[ch] || opts[opts.length - 2])[0]; say(P, `▸ ${pick}`, 'pick', mo);
    if (/간직한다/.test(pick)) { LIFE.keepPill(P, g, f.n, '', f.id); say(P, '영약을 기름종이에 싸서 품에 넣었다.', 'muted', mo); return; }
    const h = helpers.find(b => pick.startsWith(b.name));
    if (h) { h.bond += 10; say(P, `${J(h.name, '이가')} 정실 문 앞에 앉아 밤을 새웠다. 새벽 무렵 기운이 거꾸로 치솟자 등 뒤에서 손바닥이 닿았다. 기운이 제 길로 돌아갔다.`, 'bond', mo); P.flags.guarded = P.year; }
    else if (!check(P, '정신력', 60).ok) { say(P, '새벽에 기운이 날뛰었다. 혼자 붙잡느라 피를 한 모금 토했다.', 'ng', mo); I().hurtMe(P, 1, { kind: '내상', why: '호법 없이 영약을 녹이다' }); }
    yield* I().eatPill(P, g, { fid: f.id, alone: !h });
    return;
  }
  say(P, `${day} ${J(rival.name, '이가')} 앞으로 나갔다. 내 이름은 불리지 않았다.`, 'act', mo);
  if (nth >= 2 && P.R() < 0.5) { say(P, freshQ(P, 'ex_no', ['돌아오는 길에 아무 말도 하지 않았다. 다음 차례까지 또 세 해다.', '그날 저녁 밥이 넘어가지 않았다.', `${J(rival.name, '이가')} 함을 받쳐 들고 지나가며 눈을 피했다.`]), 'muted', mo); return; }
  const child=(rival.age||0)<13||P.age<13;
  const opts = [[child?`${rival.name}의 처소 앞을 지킨다`:`${rival.name}의 호법을 서 준다`,child?'운기는 약당의 어른이 맡는다. 나는 심부름과 문밖 당번을 돕는다':'밤을 새워 문 앞을 지킨다'], ['이번에는 내 수련을 한다', '받지 못한 마음을 수련에 붙든다']];
  const ch = yield { ask: '영약의 차례', text: `그날 밤 ${J(rival.name, '이가')} 찾아왔다. ${child?'"약당 어른이 약을 봐 주신대. 끝날 때까지 문밖에 있어 줄래? 나 혼자 기다리는 건 좀 무서워."':'"어른께 운기를 봐 달라 청했다. 그동안 문밖과 심부름을 맡아 주겠나?"'}`, month: mo, who: rival, options: opts };
  say(P, `▸ ${(opts[ch] || opts[1])[0]}`, 'pick', mo);
  if (ch === 0) { rival.bond += child?8:12;LIFE.CONT?.shared(P,rival,'guard',child?'약당 어른이 운기를 돕는 동안 문밖과 심부름을 맡았다':'운기하는 밤의 문밖 당번을 맡았다');say(P,child?`약당 어른이 맥을 짚는 동안 나는 물을 갈고 문밖에 앉아 기다렸다. ${J(rival.name,'이가')} 나오며 내 소매를 잡았다. "안 갔네. 고마워. 내일은 같이 연습하자."`:`약당 어른이 운기를 살피는 동안 문밖을 지켰다. 새벽에 ${J(rival.name,'이가')} 나와 물 한 사발을 건넸다. "밤을 꼬박 샜군. 다음 당번은 내가 맡지."`, 'bond', mo); }
  else {const mm=I().mainArt(P);if(mm)mm.sung=Math.min(I().artMax(mm.def),mm.sung+I().artMax(mm.def)/50);say(P,`이번에는 내 수련을 하겠다고 말했다. ${J(rival.name,'이가')} 고개를 끄덕이고 다른 동료에게 부탁하러 갔다. 나는 표적 앞에 남았다. 마음은 가라앉지 않았지만 손을 거듭 움직일수록 겨눌 곳은 또렷해졌다.`,'act',mo);}

};
// ---------- 4 사문과 이웃 세력의 사이 ----------
// 해마다 한 번까지. 사이가 틀어지면 몇 해 동안 시비·심부름의 상대가 그 세력이 된다
E.factionYear = function* (P) {
  const f = myFac(P); if (!f || P.age < 12 || P.R() >= 0.22) return;
  const { J, say, makeNpc, fightAsk, addFame, atText } = I();
  const s = st(P), r = P.R();
  if (r < 0.4) {
    const foe = foeOf(P, f); if (!foe) return;
    s.feud = { id: foe.id, until: P.year + 3 };
    say(P, freshQ(P, 'feud', [`${foe.n} 쪽 사람들이 ${f.n}의 영역에서 사람을 쳤다. 두 세력 사이가 서늘해졌다.`, `${J(foe.n, '이가')} ${f.n}의 제자를 빼 갔다는 말이 돈다. 사문 어른들이 입을 굳게 다물었다.`, `${J(f.n, '과와')} ${J(foe.n, '이가')} ${atText({ place: foe.at })} 근처 물길을 두고 다툰다.`]), 'world', P.month);
  } else if (r < 0.7) {
    const ally = friendOf(P, f); if (!ally) return;
    s.allyF = { id: ally.id, until: P.year + 3 };
    say(P, freshQ(P, 'ally', [`${J(f.n, '과와')} ${J(ally.n, '이가')} 해마다 제자들끼리 교류 비무를 하기로 약조했다.`, `${ally.n}의 장로가 ${J(f.n, '을를')} 찾아와 사흘을 머물렀다. 두 문의 사이가 가까워졌다.`, `${J(ally.n, '이가')} ${f.n}에 혼담을 넣었다는 말이 돈다.`]), 'world', P.month);
  } else if (P.age >= 15) {
    // 적대 세력이 사문을 친다: 폐관이든 부상이든 사문에 있으면 피할 수 없다. 정파는 사파·마도의 습격을, 사파·마도는 정파의 토벌을 받는다.
    // 목숨이 걸린 싸움이다(2026-12-04 사용자: 사문에서 잘 살다가 마교가 쳐들어와 죽을 수 있어야 한다)
    const foe = foeOf(P, f); if (!foe || foe.t === f.t) return;
    const purge = foe.t === '정';
    // 멀리 있는 세력은 사문 담장까지 오지 않는다. 다툼은 기별로만 닿는다(2026-12-13 QA: 광주의 혈수방이 낙양 철검문을 밤에 덮쳤다)
    const pa = G.PLACES2[foe.at], pb = G.PLACES2[f.at], far = !pa || (pa.t === '새외' && !(pb && pb.t === '새외')) || (pb && Math.hypot(pa.x - pb.x, pa.y - pb.y) > 240); /* 근거지가 지도에 없는 무리(대막의 마적단)는 하남 소림 외원까지 밤에 오지 않는다(2026-12-15 정독) */
    if (far || (LIFE.V2RAID && !LIFE.V2RAID(P, f, foe))) { s.feud = { id: foe.id, until: P.year + 3 }; say(P, `${J(foe.n, '과와')} ${f.n} 사이에 칼부림이 났다는 기별이 왔다. 사문 어른들이 산문 경계를 늘렸다.`, 'world', P.month); return; }
    // 연계 이야기를 따라 사문을 떠나 있는 몸은 그 밤 산문에 없다. 기별로만 듣는다(2026-12-08: 용병 전장에 있는데 사문 외원에서 칼을 뽑았다)
    if (P.chain && !P.chain.paused) { s.feud = { id: foe.id, until: P.year + 3 }; say(P, `멀리서 기별이 닿았다. ${J(foe.n, '이가')} ${purge ? '토벌을 내걸고' : '밤을 틈타'} ${f.n}의 근거지를 덮쳤다고 한다. 그 밤 나는 산문에 없었다.`, 'ng', P.month); return; }
    const n = makeNpc(P, purge ? `${foe.n}의 토벌대` : `${foe.n}의 습격대`, [-1, 1]); n.org = foe.n; n.fid = foe.id;
    say(P, purge ? `${J(foe.n, '이가')} 토벌을 내걸고 ${f.n}의 근거지를 에워쌌다. 새벽 안개 속에서 화살이 먼저 날아들었다.` : `${J(foe.n, '이가')} 밤을 틈타 ${f.n}의 외원을 덮쳤다. 잠자던 제자들이 칼을 찾아 뛰쳐나왔다.`, 'big', P.month);
    const x = yield* fightAsk(P, n, purge ? '토벌' : '사문 습격', { forced: true, lethal: true, battle: true }); /* 산문을 지키며 벤 것은 사사로운 살생이 아니다(2026-12-09) */
    if (P.alive && x.win) { P.merit += 15; addFame(P, 120); say(P, '외원 담장 아래에서 습격자를 막아 냈다.', 'ok', P.month); }
  }
};
// 약조한 이웃 문파와의 교류 비무
E.allyOffers = function (P) {
  const f = myFac(P), a = st(P).allyF; if (!f || !a || a.until < P.year || P.realm < 1 || st(P).used.m_xspar >= P.year) return [];
  const ally = I().facDef(a.id); if (!ally) return [];
  return [{ n: `${I().J(ally.n, '과와')}의 교류 비무에 나간다`, hint: '사문을 대표한다', rough: true, go: function* () {
    const { J, say, makeNpc, meet, fightAsk, addFame } = I(); st(P).used.m_xspar = P.year;
    const n = makeNpc(P, `${ally.n}의 제자`, [-1, 1]); n.org = ally.n; n.fid = ally.id; n.home = ally.at; n.age = Math.max(15, P.age + Math.floor(P.R() * 7) - 3);
    const x = yield* fightAsk(P, n, '교류 비무', { spar: true, draw: true }); if (!P.alive) return;
    P.merit += x.win ? 8 : x.draw ? 5 : 2; if (x.win) addFame(P, 60);
    if (x.draw) { n.bond = 15; say(P, `비무가 끝나고 ${J(n.name, '이가')} 먼저 잔을 들었다. "다음 교류 때 끝을 봅시다."`, 'bond', P.month); }
    else if (P.R() < 0.5) { meet(P, n, x.win ? '맞수' : '벗'); n.bond = x.win ? 12 : 25; say(P, x.win ? `진 ${J(n.name, '이가')} 다음 교류 때 다시 보자며 이를 갈았다.` : `이긴 ${J(n.name, '이가')} 술을 샀다. 밤새 서로의 사문 이야기를 했다.`, 'bond', P.month); }
  } }];
};

// ---------- 5 맺은 인연의 첫 후속 ----------
// 벗·맞수·정인·의형제·은인이 생기면 한두 해 안에 그 인연이 무엇인지 보여 주는 일이 한 번은 온다
const FOLLOW = ['벗', '맞수', '정인', '마음에 둔 사람', '의형제', '은인', '은혜 입은 이'];
E.bondYear = function* (P) {
  const { J, say, makeNpc, meet, fightAsk, addFame, check, facDef, atText, know } = I();
  for (const b of P.bonds) {
    if (!b.alive) continue;
    b.relY = b.relY || {};
    for (const r of b.rels) if (FOLLOW.includes(r) && b.relY[r] == null) b.relY[r] = P.year;
  }
  // 경쟁심이 남은 사람(같이 시험을 보고, 한 스승 밑에서 다투고, 한 번 붙었던 사람)이 겨루자고 찾아온다. 승부가 나지 않으면 그때 맞수가 된다(2026-12-09 사용자: 맞수는 처음 붙어서 승패가 나지 않는 사람)
  { const rv = P.age >= 12 && P.bonds.find(b => b.alive && !b.captive && b.rivalry && !b.rels.includes('맞수') && !b.rels.some(r => ['원수', '정인', '배우자', '스승', '제자', '수하'].includes(r)) && (b.realm || 0) > 0 && Math.abs((b.realm || 0) - P.realm) <= 1 && (b.rivalY || 0) < P.year - 1);
    if (rv && P.R() < 0.35) {
      rv.rivalY = P.year;
      const young = P.age < 16 || (rv.age ?? 30) < 16; /* 아이들의 겨룸에 칼은 없다(2026-12-15 정독) */
      say(P, pk2(P, [young ? `${J(rv.name, '이가')} 찾아왔다. "그때 일, 아직 끝나지 않았다." 소매를 걷어붙였다.` : `${J(rv.name, '이가')} 찾아왔다. "그때 일, 아직 끝나지 않았다." 칼을 뽑아 들었다.`, `${J(rv.name, '이가')} 마을 어귀 공터에서 기다리고 있었다. 한 번 제대로 겨뤄 보자고 했다.`, `${J(rv.name, '과와')} 장터에서 마주쳤다. 서로 눈을 떼지 못하다가 누가 먼저랄 것 없이 공터로 걸어갔다.`]), 'bond', P.month);
      const f = yield* fightAsk(P, rv, '겨룸', { spar: true, draw: true }); if (!P.alive) return;
      if (f.draw) say(P, `${J(rv.name, '이가')} 숨을 고르며 웃었다. "다음에는 끝을 보자." 그날부터 그는 내 맞수다.`, 'bond', P.month);
      else if (f.win) { rv.rivalry = 0; say(P, `${J(rv.name, '이가')} 한동안 말이 없다가 고개를 숙였다. 그 뒤로 나를 넘보지 않았다.`, 'muted', P.month); }
      else if (!f.retreat) { rv.rivalry = 0; say(P, `${J(rv.name, '이가')} ${young ? '옷을 털며' : '칼을 거두며'} 돌아섰다. 나를 더는 상대로 여기지 않는 눈이었다.`, 'ng', P.month); }
      return;
    }
  }
  // 맺은 지 1~4년, 아직 후속이 없던 인연 하나
  // 동네 사람(옆집 아이·대장간·주막·약방·골목대장)은 어린 날 동안 골목 사건이 맡는다. 일곱 살 동무가 문파에 들었다는 편지가 오지 않게
  const NEIGH = /옆집 아이|대장간 영감|주막 아주머니|약방 할아버지|골목대장/;
  const cand = P.bonds.filter(b => b.alive && !b.captive && !(P.age < 15 && NEIGH.test(b.role || '')) && FOLLOW.some(r => b.rels.includes(r) && b.relY[r] < P.year && b.relY[r] >= P.year - 4 && !(b.fu || {})[r]));
  if (!cand.length || P.R() >= 0.55) return;
  const b = pk2(P, cand), r = FOLLOW.find(x => b.rels.includes(x) && !(b.fu || {})[x] && b.relY[x] < P.year);
  if (!r) return;
  (b.fu = b.fu || {})[r] = P.year; know(P, b);
  if (r === '벗') {
    const x = P.R();
    /* 문파에 드는 건 젊은 벗만, 소속 없는 벗만(2026-12-16: 예순 넘은 고향 노인이 보타문에 들었다는 편지) */ if (x < 0.35 && !b.org && !b.fid && (b.born == null || P.year - b.born <= 30)) { const fs = G.FACTIONS.filter(f => ['sect', 'clan', 'escort', 'beggar'].includes(f.lad) && G.PLACES2[f.at]); const f = fs.length ? pk2(P, fs) : null; if (f) { b.org = f.n; b.fid = f.id; b.home = f.at; b.martial = true; } say(P, f ? `벗 ${J(b.name, '이가')} ${f.n + '에'} 들었다는 편지가 왔다. ${atText({ place: f.at })}에 오거든 찾으라 한다.` : `벗 ${J(b.name, '이가')} 먼 길을 떠난다며 작별 인사를 왔다.`, 'bond', P.month); b.bond += 5; return; }
    if (x < 0.7 && P.age >= 14 && P.realm <= 3 && I().stageOf(P.fame) < 2 && (b.realm || 0) <= 2 && !/수장|장문|가주|장로|두목|분타주|채주|대협/.test(b.role || '')) { // 세력 수장 벗은 떼인 품삯을 들고 오지 않는다 // 품삯 받으러 같이 가는 일은 이름 없는 시절의 일이다
      const text = `벗 ${J(b.name, '이가')} 찾아왔다. 이웃 고을 장사치가 품삯을 떼먹었다며 같이 가 달라 한다.`, opts = [['같이 간다', '싸움이 날 수도 있다'], ['말로 달랜다', '']];
      const ch = P.auto ? (P.R() < 0.6 ? 0 : 1) : yield { ask: '벗의 청', text, who: b, month: P.month, options: opts };
      say(P, text, 'bond', P.month); say(P, `▸ ${opts[ch][0]}`, 'pick', P.month);
      if (ch === 0) { const n = makeNpc(P, '품삯을 떼먹은 장사치의 호위', [-1, 0]); const f = yield* fightAsk(P, n, '벗의 일', {}); if (!P.alive) return; if (f.win) { b.bond += 15; P.wealth += 10; say(P, `받아 낸 품삯에서 ${J(b.name, '이가')} 몫을 떼어 주었다. "역시 너뿐이다."`, 'bond', P.month); } else b.bond += 5; }
      else { b.bond -= 3; say(P, `${J(b.name, '이가')} 서운한 얼굴로 혼자 떠났다.`, 'muted', P.month); }
      return;
    }
    const n = makeNpc(P, pk2(P, ['벗의 사촌', '벗의 사형', '벗의 누이', '벗의 동향 친구']), [-1, 0]); meet(P, n, '아는 사람'); n.bond = 12;
    say(P, `벗 ${J(b.name, '이가')} ${J(n.name, '을를')} 데려와 인사시켰다. 벗의 사람은 내 사람이라 했다.`, 'bond', P.month); return;
  }
  if (r === '맞수') {
    const x = P.R();
    if (x < 0.5 && P.age >= 12 && b.realm < P.realm - 1) { b.bond += 4; say(P, `맞수 ${J(b.name, '이가')} 나와 마주치자 칼자루에서 손을 뗐다. "…아직은 아니다." 그 뒤로 더 독하게 수련한다는 소문이 들렸다.`, 'bond', P.month); return; } // 멀어진 맞수는 억지로 따라붙지 않는다(2026-12-09)
    if (x < 0.5 && P.age >= 12) { say(P, `맞수 ${J(b.name, '이가')} 장터 한복판에서 이름을 부르며 결투를 청했다. 구경꾼이 둘러섰다.`, 'bond', P.month);
      const f = yield* fightAsk(P, b, '맞수의 결투', { spar: true, draw: true }); if (!P.alive) return; addFame(P, f.win ? 60 : f.draw ? 20 : -20); b.bond += 5; if (b.alive !== false && f.draw) say(P, '이번에도 승부가 나지 않았다. 구경꾼들은 다음 결투 날을 두고 내기를 걸었다.', 'bond', P.month); else if (b.alive !== false) say(P, f.win ? '구경꾼들이 내 이름을 외쳤다. 맞수는 다음을 기약했다.' : '맞수가 칼을 거두며 아직 멀었다고 했다. 그 말이 오래 귀에 남았다.', f.win ? 'ok' : 'ng', P.month); return; }
    // 맞수의 경지는 스스로 닦아 오른 만큼이다(해마다 수련, life.js). 여기서 올려 주지 않고, 최근에 실제로 오른 일이 있을 때만 그 소식을 듣는다(2026-12-09)
    if (x < 0.8 && b.roseY != null && P.year - b.roseY <= 1 && b.roseHeard !== b.roseY) { b.roseHeard = b.roseY; say(P, `맞수 ${J(b.name, '이가')} ${LIFE.REALMS[b.realm]}에 올라섰다는 소식이 들렸다.${b.realm > P.realm ? ' 이제 나보다 앞서 있다.' : ''} 가만히 있을 수 없었다.`, 'bond', P.month); P.trigger = Math.max(P.trigger || 0, 1); return; }
    b.bond += 10; say(P, `맞수 ${J(b.name, '이가')} 다른 자에게 크게 졌다는 소식을 들었다. 이상하게 마음이 쓰였다.`, 'bond', P.month); return;
  }
  if (r === '정인' || r === '마음에 둔 사람') {
    const x = P.R();
    if (x < 0.4) { b.bond += 8; say(P, freshQ(P, 'love', [`${J(b.name, '이가')} 손수 지은 옷 한 벌을 인편에 보내왔다.`, `${J(b.name, '이가')} 보낸 짧은 편지에 매화 한 송이가 눌려 있었다.`, `${J(b.name, '과와')} 강가에서 해가 질 때까지 걸었다.`]), 'bond', P.month); return; }
    if (x < 0.75 && P.age >= 15) {
      const text = `${b.name}의 집안이 둘 사이를 알고 반대한다. ${J(b.name, '이가')} 몰래 만나자는 쪽지를 보냈다.`, opts = [['만나러 간다', '들키면 시끄러워진다'], ['때를 기다린다', '']];
      const ch = P.auto ? (P.R() < 0.6 ? 0 : 1) : yield { ask: '집안의 반대', text, who: b, month: P.month, options: opts };
      say(P, text, 'bond', P.month); say(P, `▸ ${opts[ch][0]}`, 'pick', P.month);
      if (ch === 0) { const c = check(P, '순발', 45); if (c.ok) { b.bond += 15; say(P, '담을 넘어 달빛 아래서 만났다. 오래 기다리겠다는 말을 들었다.', 'bond', P.month); } else { b.bond += 5; addFame(P, -20); say(P, '하인에게 들켜 쫓겨났다. 동네에 소문이 났다.', 'ng', P.month); } }
      else { b.bond -= 5; say(P, '답을 보내지 않았다. 마음 한쪽이 무거웠다.', 'muted', P.month); }
      return;
    }
    say(P, `${J(b.name, '이가')} 시름시름 앓는다는 말을 들었다. 약값을 보탰다.`, 'bond', P.month); P.wealth = Math.max(0, P.wealth - 10); b.bond += 6; return;
  }
  if (r === '의형제') { b.bond += 8; say(P, freshQ(P, 'sworn', [`의형제 ${J(b.name, '이가')} 처음 얻은 녹봉으로 술을 샀다. 결의하던 날 이야기로 밤을 새웠다.`, `의형제 ${J(b.name, '이가')} 원수의 이름을 알려 달라 했다. 네 원수는 내 원수라 했다.`, `의형제 ${J(b.name, '이가')} 낳은 아이의 이름을 지어 달라 했다.`]), 'bond', P.month); return; }
  // 은인·은혜 입은 이
  b.bond += 6;
  say(P, r === '은인' && NEIGH.test(b.role || '') ? `어릴 적 동네의 ${J(b.name, '이가')} 장에 나왔다가 들러 안부를 물었다. 아직도 나를 꼬맹이 적 이름으로 불렀다.` : r === '은인' ? `은인 ${J(b.name, '이가')} 지나는 길에 들러 안부를 물었다. 그때 그 일은 잊으라 했지만 잊을 수 없었다.` : `전에 도와준 ${J(b.name, '이가')} 떡 한 시루를 지고 찾아왔다. 이 고을에 일이 있으면 자기를 부르라 했다.`, 'bond', P.month);
};

// ---------- 6 본업 ----------
// 소속이 정해지면 그 소속의 일이 해마다 몇 번씩 저절로 돈다. 표사는 표행을, 녹림은 털이를, 살수는 청부를 한다.
// 기회 목록의 "해 볼 만한 일"과 따로, 일상으로 돈다. 크게 다친 해에는 쉰다
const JOB_RUNS = { escort: 3, bandit: 2, guard: 2, assassin: 1, info: 1, beggar: 1, demon: 1, shadow: 1 };
function jobLad(P) { const m = P.member; if (!m || m.kind === '객경') return null; const f = I().facDef(m.fid); if (!f) return null; return m.fid === 'escortunion' ? 'escort' : f.lad; }
E.jobRuns = function (P) {
  const lad = jobLad(P); if (!lad || P.age < 14 || P.hurt >= 2 || P.captivity) return 0;
  const n = JOB_RUNS[lad] || 0; return n ? n + ((P.member.rank || 0) >= 2 && lad === 'escort' ? 1 : 0) : 0;
};
const CARGO = ['비단 스무 필', '소금 수레 셋', '약재 상자', '은자 상자 둘', '혼수 짐', '관아의 봉인 문서', '차 덩이 백 근', '상단의 장부 궤짝', '도자기 마흔 점', '쌀 수레 다섯'];
const QUIET = ['길은 조용했다. 표두가 오는 내내 말 위에서 졸았다.', '고갯마루 산채가 표기를 알아보고 길을 비켜 주었다.', '사흘 내내 비가 와 수레바퀴가 진흙에 박혔다. 밀고 끌며 겨우 닿았다.', '객잔 주인이 바가지를 씌우려다 표두의 눈빛에 값을 내렸다.', '짐꾼 하나가 열병에 걸려 하루를 묵었다.', '나루에서 배를 기다리느라 이틀을 허비했다.', '짐 속에 무엇이 들었는지 끝내 아무도 말해 주지 않았다.', '돌아오는 길에 빈 수레에 장사꾼 노인을 태워 주었다.', '밤마다 불침번을 섰다. 아무 일도 없었지만 눈이 퀭해졌다.', '수상한 그림자가 이틀을 따라오다 표기를 보고 사라졌다.', '받는 쪽 상인이 짐을 하나하나 뜯어 세느라 반나절이 걸렸다.', '표국 깃발을 세 번 바꿔 꽂으며 세 고을을 지났다.'];
const TROUBLE = ['짐 한 궤짝이 비어 있었다. 떠날 때부터 빈 것인지 누가 빼 갔는지 따지느라 표국이 시끄러웠다.', '관문에서 세리가 웃돈을 요구했다. 표두가 한참 실랑이 끝에 은자 몇 냥을 쥐여 주었다.', '수레가 강물에 빠질 뻔했다. 짐은 건졌지만 노새 한 마리를 잃었다.', '짐주인이 약속한 값을 깎자고 버텼다. 표두가 칼자루에 손을 얹자 말이 없어졌다.'];
E.jobOnce = function* (P) { if (P.plan === '폐관') return; // 한 해 중간에 문을 걸었으면 남은 소속 일도 쉰다
  const lad = jobLad(P); if (!lad || P.hurt >= 2 || !P.alive) return;
  const { J, say, atText, facDef, placesInRange, pickTpl, runTpl, foeGroup, squadFight, squadOf, addFame, money, memberOffers } = I();
  const m = P.member, f = facDef(m.fid), rank = m.rank || 0;
  if (lad === 'escort') {
    P.deeds.표행 = (P.deeds.표행 || 0) + 1;
    const r = P.R();
    if (r < 0.2) { const t = pickTpl(P, '표행'); if (t) { say(P, `${f.n}의 표행에 나섰다.`, 'act', P.month); yield* runTpl(P, t, P.month); if (P.alive) { const w = 15 + rank * 12; P.wealth += w; P.merit += 5; } return; } }
    const to = (placesInRange(P, ['성', '진']).sort(() => P.R() - 0.5)[0] || [P.place])[0];
    const head = `${f.n}의 표기를 꽂고 ${atText({ place: to })}까지 ${J(CARGO[Math.floor(P.R() * CARGO.length)], '을를')} ${rank >= 3 ? '실은 표행을 이끌었다' : '지켜 날랐다'}.`;
    if (r < 0.45) {
      const g = foeGroup(P, pk2(P, ['녹림 산적 두목', '수적 두목', '흑도 패거리 두목', '복면 강도']), null, 5 + Math.floor(P.R() * 10));
      say(P, `${head} 길목에서 ${J(g.leader.role, '이가')} ${LIFE.menWord(g.men)}을 이끌고 앞을 막았다.`, 'act', P.month);
      const res = yield* squadFight(P, rank >= 3 ? squadOf(P) : 3, g); if (!P.alive) return;
      if (res.win) { const w = 25 + rank * 15; P.wealth += w; P.merit += 10; addFame(P, 40); say(P, `표물을 지켜 냈다. 품삯에 웃돈이 얹혀 ${money(w)}을 받았다.`, 'ok', P.month); }
      else { P.merit = Math.max(0, P.merit - 8); say(P, LIFE._in.pk(P, ['표물을 빼앗겼다. 표국이 물어 줘야 해서 그해 품삯이 깎였다.', '산모퉁이에서 수레 하나를 잃었다. 국주가 장부에 내 이름을 적었다. 품삯에서 깎겠다고 한다.', '짐을 지키지 못했다. 돌아오는 길 내내 아무도 말을 하지 않았다. 그해 품삯이 줄었다.']), 'ng', P.month); }
      return;
    }
    const w = 12 + rank * 10; P.wealth += w; P.merit += 4;
    if (r < 0.47) say(P, `${head} ${fresh(P, 'esct', TROUBLE)} 품삯 ${money(w)}.`, 'muted', P.month);
    else say(P, `${head} ${fresh(P, 'escq', QUIET)} 품삯 ${money(w)}.`, 'muted', P.month);
    return;
  }
  // 그 밖의 소속: 소속의 일 가운데 하나를 그해의 일로 한다(가르치는 일은 빼고)
  const l = memberOffers(P).filter(o => !/가르친다/.test(o.n));
  if (!l.length) return;
  const o = pk2(P, l); say(P, `▸ ${o.n}`, 'pick', P.month); yield* o.go();
};
})(typeof window !== 'undefined' ? window : global);
