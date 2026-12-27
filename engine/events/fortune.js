// 큰 기연(2026-12-03 사용자: "빠르게 기연 등으로 강해지는게 거의 불가능 같음").
// 평범한 기연(data의 src '기연' 사건)은 내공 10~30, 이류 무공 하나 정도다. 큰 기연은 여러 단계를 거치고 목숨이 걸리며, 넘기면 경지 하나 몫이 한꺼번에 온다.
// 재료는 여러 무협 작품에 공통으로 나오는 구조만 쓴다: 벼랑 아래 동굴의 유골과 비급, 쫓기는 노고수의 내공 전수, 영물의 내단, 공청석유.
// 기연 자질이 높을수록 평범한 기연 대신 큰 기연이 온다. 한 생에 둘까지.
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const I = () => LIFE._in;
const KY = LIFE.KY = {};
function jo(w, a, b) { const c = (w || '').charCodeAt((w || '').length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 && !(a === '으로' && c % 28 === 8) ? a : b) /* ㄹ 받침 뒤는 「로」 */; }
const ask = (title, text, options, who) => ({ ask: title, text, who, npc: who, options: options.map(o => [o[0], o[1] || '', 'fore']) });
const pickOf = (A, a) => (A[a] || A[0])[0];

KY.want = function (P) {
  const f = P.flags, n = f.bigKiyonN || 0;
  if (n >= 2 || !P.alive || !P.arts.length || P.realm < 1 || P.realm > 6 || P.age < 14 || P.age > 65 || P.captivity) return false;
  if (P.year - (f.bigKiyonY ?? -99) < 6) return false;
  const c = LIFE.T ? LIFE.T.cur(P.apt.기연) : 1;
  return P.R() < Math.min(0.85, 0.3 * Math.pow(c, 1.5)) * (n ? 0.5 : 1);
};

KY.run = function* (P, mo) {
  const f = P.flags, done = f.bigKiyonDone || (f.bigKiyonDone = []);
  const ks = LIFE.SIDE ? ['cave', 'master', 'milk'] : ['cave', 'master', 'beast', 'milk'], all = ks.filter(k => !done.includes(k)); // ver 2의 영물은 「영물 쟁탈전」 하나로 모은다
  const k = I().pk(P, all.length ? all : ks);
  done.push(k);
  f.bigKiyonY = P.year;
  const res = yield* STORY[k](P);
  if (!P.alive) return;
  if (res && res.got) {
    const i = I();
    f.bigKiyonN = (f.bigKiyonN || 0) + 1;
    P.kiyon = (P.kiyon || 0) + 1; i.addAch(P, '기연'); i.addAch(P, '큰 기연'); if (P.kiyon >= 3) i.addAch(P, '세 번의 기연');
    if (LIFE.T) LIFE.T.kiyonReveal(P);
    P.events.push(`${P.age}세에 ${res.ev}`);
    (P.fxNotes || (P.fxNotes = [])).push({ k: '기연', v: res.title, why: res.ev, good: true });
  }
  if (res && res.got && ['cave', 'master'].includes(k) && P.alive) yield* askedWhere(P); // 몇 달 자리를 비운 사문 제자에게 사문이 행방을 묻는다(원장 L-I083)
  if (res && res.close) yield* I().notice(P, res.title, res.close, '마음에 새긴다');
};
function* askedWhere(P) {
  const i = I(); if (!P.member || !i.settledIn || !i.settledIn(P)) return;
  const f = i.facDef(P.member.fid) || {}, t = P.bonds.find(b => b.alive !== false && (b.rels || []).includes('스승') && (b.fid === P.member.fid || b.org === f.n));
  const who = t ? `${t.name} 사부` : `${f.n || '사문'}의 어른`;
  const text = `${f.n || '사문'}에 돌아오자 ${i.J(who, '이가')} 나를 불렀다.\n"몇 달을 어디 있었느냐. 산문 장부에 네 이름 옆 점이 빈 날이 너무 많다. 바깥에서 무슨 일이 있었는지 말해 보아라."`;
  const A = [['있었던 일을 그대로 말씀드린다', '사문이 내가 얻은 것을 안다'], ['산에서 길을 잃었다고 둘러댄다', '지략'], ['까닭은 말하지 않고 벌을 받겠다고 한다', '공이 깎인다']];
  const c = P.auto ? Math.floor(P.R() * 3) : yield { ask: '비운 자리', text, options: A, who: t || null };
  i.say(P, text, 'bond'); if (!P.auto) i.say(P, `▸ ${A[c][0]}`, 'pick');
  if (c === 0) { P.flags.kiyonTold = P.year; i.say(P, `${i.J(who, '은는')} 끝까지 듣고 한숨을 쉬었다. "그런 일은 다음부터 먼저 알려라. 바깥에서 얻은 것은 산문 안에서 다시 보여야 제 것이 된다." 그해 공적부에 그 일이 한 줄 올랐다.`, 'ok'); P.merit = (P.merit || 0) + 3; }
  else if (c === 1) {
    if (i.check(P, '지략', 50).ok) i.say(P, `${i.J(who, '은는')} 내 얼굴을 한참 보다가 고개를 끄덕였다. "다음에는 길을 잃기 전에 돌아오너라." 더 묻지 않았다.`, 'muted');
    else { P.merit = Math.max(0, (P.merit || 0) - 5); i.say(P, `${i.J(who, '은는')} 대답 대신 장부를 덮었다. 거짓말인 줄 아는 얼굴이었다. 그해 내 몫의 당번이 두 배로 늘었다.`, 'ng'); }
  } else { P.merit = Math.max(0, (P.merit || 0) - 3); i.say(P, `벌로 한 달 동안 새벽마다 물을 길었다. ${i.J(who, '은는')} 더 묻지 않았다. 물동이를 지고 계단을 오를 때마다 그 몇 달이 떠올랐다.`, 'muted'); }
}
// 경지 하나 몫: 숙련을 극까지, 모자란 깨달음 한 단계, 다음 경지의 내공 조건까지. part는 그 절반쯤
const q4 = P => (I().REQQI[Math.min(8, P.realm + 1)] || 20) * 0.25; // 이미 다음 경지 내공을 넘긴 사람도 기운이 늘어나게
const FULL = P => ({ prog: 100, enl: 1, qiTo: 1.05, qiAdd: q4(P) });
const part = P => ({ prog: 50, qiAdd: (I().REQQI[Math.min(8, P.realm + 1)] || 20) * 0.3 });
const realmWord = P => { const i = I(), n = i.NEXT[P.realm + 1]; return n ? `${i.REALMS[P.realm + 1]}의 문턱이 손에 잡힐 듯 가까워졌다` : '더 오를 곳이 보이지 않던 길에 한 걸음이 더 생겼다'; };

const STORY = {};
// ---------- 1. 벼랑 아래 동굴: 추격 → 추락 → 유골과 석벽 ----------
STORY.cave = function* (P) {
  const i = I(), boss = i.makeNpc(P, '산적 두목', [0, 1]);
  const t0 = `${i.atText(P)} 북쪽 고갯길이었다. 해가 지기 전에 넘으려고 서둘렀는데, 바위 뒤에서 ${jo(boss.name, '이', '가')} 칼을 들고 나섰다. 뒤로 졸개 넷이 길을 막았다. "짐 내려놓고 가면 목숨은 붙여 주지." 한쪽은 바위, 한쪽은 안개 낀 벼랑이었다.`;
  const A = [['칼을 뽑는다', '두목만 꺾으면 졸개들은 흩어질 것 같다'], ['벼랑 쪽으로 몸을 뺀다', '발 디딜 곳이 있을지 모르겠다'], ['짐을 내준다', '목숨은 건질 것 같다']];
  const a = yield ask('고갯길', t0, A, boss); const pa = pickOf(A, a);
  i.say(P, t0, 'act'); i.say(P, `▸ ${pa}`, 'pick');
  if (pa === '짐을 내준다') { P.wealth = Math.max(0, P.wealth * 0.6); i.say(P, `봇짐을 던져 주었다. ${jo(boss.name, '이', '가')} 짐을 뒤지며 낄낄거렸다. 고개를 넘는 내내 벼랑 아래 안개가 마음에 걸렸다. 저 아래에 무엇이 있을지는 끝내 알 수 없었다.`, 'muted'); return { got: false }; }
  if (pa === '칼을 뽑는다') {
    const r = yield* i.fight(P, boss, { lethal: true, noGap: true });
    if (!P.alive) return { got: false };
    i.say(P, r.win ? `${jo(boss.name, '이', '가')} 쓰러지자 졸개 하나가 악을 쓰며 등 뒤에서 몸을 날려 왔다. 엉겨 붙은 채 둘이 함께 벼랑 끝을 넘었다.` : '밀리고 밀리다 발밑의 바위가 무너졌다. 몸이 허공에 떴다.', 'ng');
  } else i.say(P, '벼랑 끝 바위를 딛는 순간 이끼에 발이 미끄러졌다. 몸이 허공에 떴다.', 'ng');
  // 추락
  const fall = i.check(P, '순발', 55, P.realm * 6);
  if (fall.ok) i.say(P, '떨어지면서 손을 뻗어 벼랑에 늘어진 칡넝쿨을 잡았다. 손바닥 살갗이 다 벗겨졌지만 몸은 멈췄다. 발밑에 사람 하나 설 만한 바위 턱이 있었다.', 'act');
  else { i.say(P, '나뭇가지 몇 개를 부러뜨리며 떨어지다 바위 턱에 처박혔다. 한참 숨을 쉴 수 없었다. 갈비뼈 몇 대가 나간 것 같았다.', 'ng'); i.hurtMe(P, 2, { kind: '외상', why: '벼랑에서 떨어져' }); }
  if (!P.alive) return { got: false };
  const t1 = '바위 턱 안쪽, 넝쿨에 가려진 틈으로 서늘한 바람이 새어 나왔다. 기어 들어가 보니 안이 넓었다. 돌 침상 위에 유골 하나가 가부좌를 튼 채 앉아 있었다. 맞은편 석벽에는 칼로 새긴 글자와 사람 그림이 빽빽했다. 맨 첫 줄에 이렇게 적혀 있었다. "뒤에 오는 이여, 내 뼈를 거두어 준다면 내 평생을 주겠다."';
  const B = [['유골부터 묻어 준다', '여러 날이 걸릴 것 같다. 몸도 성치 않다'], ['석벽의 글부터 읽는다', '당장 살아 나갈 힘이 필요하다'], ['아무것도 건드리지 않고 나갈 길을 찾는다', '남의 무덤이다']];
  const b = yield ask('석실', t1, B); const pb = pickOf(B, b);
  i.say(P, t1, 'act'); i.say(P, `▸ ${pb}`, 'pick');
  if (/나갈 길/.test(pb)) { P.align = Math.min(100, P.align + 3); i.say(P, '유골에 절을 세 번 하고 돌아섰다. 넝쿨을 타고 사흘 만에 벼랑을 올랐다. 그 동굴 이야기는 아무에게도 하지 않았다.', 'muted'); return { got: false }; }
  if (/석벽/.test(pb)) {
    const r = i.check(P, '이해', 60, LIFE.aptMod(P.apt.오성, 2));
    i.say(P, r.ok ? '석벽의 그림을 따라 몸을 움직였다. 한 달이 지나자 그림 속 사람의 호흡이 내 호흡이 되었다. 다만 마지막 몇 줄은 유골의 등 뒤에 가려 읽을 수 없었다.' : '석벽의 글은 어려웠다. 한 달 내내 들여다보아 겨우 앞의 몇 초식만 몸에 익혔다. 나머지는 손이 따라가지 않았다.', r.ok ? 'ok' : 'muted');
    i.surge(P, r.ok ? part(P) : { prog: 30, qiAdd: (i.REQQI[Math.min(8, P.realm + 1)] || 20) * 0.15 });
    // 주무공이 없으면 견식은 아무 데도 남지 않는다. 석벽에서 익힌 무공을 이름째 남긴다(원장 L-I118)
    // 이름 모를 고수의 벽이니 내 사문의 무공이 아니라 떠도는 무공에서 고른다
    const wallArt = i.mainArt(P) ? null : i.pk(P, (LIFE.ARTS_BY_G[1] || []).filter(x => x.f === 'free' && !P.arts.some(b => b.def.n === x.n)));
    if (wallArt) i.learn(P, wallArt, '석실 벽에 새겨진 그림을 따라 익히기 시작했다'); else i.giveArt(P, '견식');
    return { got: true, title: '벼랑 아래 석실', ev: '벼랑 아래 석실에서 이름 모를 고수의 석벽 무공을 익혔다', close: `석벽의 앞부분을 몸에 새기고 벼랑을 올랐다. ${r.ok ? realmWord(P) + '. ' : ''}끝까지 읽지 못한 마지막 몇 줄이 자꾸 떠올랐다. 유골을 거두지 않은 것이 마음에 걸렸다.` };
  }
  // 유골을 묻는다
  i.say(P, `${fall.ok ? '살갗이 벗겨진 손으로' : '갈비뼈가 나간 몸으로'} 흙을 팠다. 이레가 걸렸다. 유골을 들어 올리자 돌 침상 밑에 쇠 상자가 있었다. 상자 안에는 두툼한 비급 한 권과 편지 한 통이 들어 있었다.`, 'act');
  i.say(P, '"내 뼈를 거둔 이라면 마음 바른 사람일 것이다. 석벽은 겉이고, 이 책이 속이다. 나는 원수를 피해 이곳에 숨었다가 끝내 나가지 못했다. 원수는 이미 죽었을 터이니 너는 이것을 짐으로 여기지 말고 그저 써라."', 'bond');
  const r = i.check(P, '이해', 55, LIFE.aptMod(P.apt.오성, 2) + 10);
  i.say(P, r.ok ? '석벽과 비급을 함께 놓고 석 달을 보냈다. 석벽에서 막히던 대목이 비급에서 풀렸다. 어느 새벽 운기를 마치자 단전에서 기운이 강물처럼 돌았다.' : '석 달을 매달렸지만 비급의 반은 끝내 이해하지 못했다. 그래도 몸 안의 기운은 들어올 때와 전혀 달랐다.', r.ok ? 'big' : 'ok');
  i.surge(P, r.ok ? FULL(P) : part(P));
  i.giveArt(P, '다음 등급', null, '벼랑 아래 석실의 비급으로 익히기 시작했다');
  P.align = Math.min(100, P.align + 3);
  return { got: true, title: '벼랑 아래 석실', ev: '벼랑 아래 석실에서 이름 모를 고수의 유골을 거두고 그 평생의 무공을 얻었다', close: `무덤 앞에 돌을 세우고 절을 올린 뒤 넝쿨을 타고 벼랑을 올랐다. 들어올 때는 쫓기던 몸이었다. 나갈 때는 ${realmWord(P)}.` };
};

// ---------- 2. 쫓기는 노고수: 숨겨 줌 → 독 → 내공 전수 ----------
STORY.master = function* (P) {
  const i = I(), old = i.makeNpc(P, '은거 고수', [2, 3], {});
  const foe = i.makeNpc(P, '추살대 우두머리', [0, 1], {});
  const t0 = `밤길이었다. 길가 수풀에서 신음이 들렸다. 백발의 노인 하나가 피투성이로 쓰러져 있었다. 입술이 검었다. 독이었다. 멀리 산등성이를 따라 횃불 여남은 개가 이쪽으로 내려오고 있었다. 노인이 내 소매를 붙잡았다. "저놈들에게… 넘기지 말게."`;
  const A = [['노인을 업고 숨긴다', '들키지 않으면 싸우지 않아도 될 것 같다'], ['노인 앞을 막고 선다', '우두머리를 꺾으면 물러날 것 같다'], ['못 본 척 지나간다', '남의 원한에 끼지 않는다']];
  const a = yield ask('밤길의 노인', t0, A, old); const pa = pickOf(A, a);
  i.say(P, t0, 'act'); i.say(P, `▸ ${pa}`, 'pick');
  if (/못 본 척/.test(pa)) { i.say(P, '발길을 돌렸다. 등 뒤에서 횃불이 노인이 있던 자리에 모여들었다. 비명은 들리지 않았다. 그 밤이 오래 잊히지 않았다.', 'muted'); P.align = Math.max(-100, P.align - 2); return { got: false }; }
  if (/숨긴다/.test(pa)) {
    const r = i.check(P, '지략', 55, P.realm * 4);
    if (r.ok) i.say(P, '노인을 업고 개울을 따라 내려가 물소리에 발소리를 묻었다. 버려진 숯막에 노인을 눕혔다. 횃불들이 개울 위쪽을 헤매다 멀어졌다.', 'ok');
    else {
      i.say(P, `숯막 문을 닫는 순간 개가 짖었다. 문이 걷어차이며 ${jo(foe.name, '이', '가')} 들어섰다. "그 늙은이를 내놔라. 너까지 묻히기 싫으면."`, 'ng');
      const f = yield* i.fight(P, foe, { lethal: true, noGap: true });
      if (!P.alive) return { got: false };
      if (!f.win) { i.say(P, '정신을 차렸을 때 노인은 끌려가고 없었다. 바닥에 노인이 남긴 피 묻은 손자국만 남아 있었다.', 'ng'); return { got: false }; }
    }
  } else {
    i.say(P, `${jo(foe.name, '이', '가')} 횃불을 든 무리 앞으로 나섰다. "비켜라. 그 늙은이가 무엇을 가졌는지 알기나 하느냐."`, 'act');
    const f = yield* i.fight(P, foe, { lethal: true, noGap: true });
    if (!P.alive) return { got: false };
    if (!f.win) { i.say(P, '쓰러진 채 노인이 끌려가는 것을 보았다. 노인은 끌려가면서도 나를 돌아보며 고개를 끄덕였다.', 'ng'); return { got: false }; }
    i.say(P, '우두머리가 쓰러지자 무리가 횃불을 버리고 흩어졌다.', 'ok');
  }
  // 독과 내공 전수
  const t1 = `새벽녘, 노인이 눈을 떴다. "${jo(old.name, '이라는', '라는')} 이름을 들어 본 적이 있는가. 없겠지. 이십 년을 숨어 살았으니." 노인은 웃다가 피를 토했다. "독이 심맥에 닿았다. 오늘을 넘기지 못한다. 평생 쌓은 것을 저놈들 손에 넘기느니 땅에 묻으려 했는데, 하늘이 자네를 보냈군." 노인이 손바닥을 내 쪽으로 들었다. "등을 돌려 앉게. 남의 공력을 받는 일은 쉽지 않네. 마음을 단단히 잡아야 해."`;
  const B = [['등을 돌려 앉는다', '몸이 그 공력을 받아 낼지 모르겠다'], ['사양하고 의원을 찾아 나선다', '노인을 살릴 수 있을지도 모른다']];
  const b = yield ask('숯막의 새벽', t1, B, old); const pb = pickOf(B, b);
  i.say(P, t1, 'bond'); i.say(P, `▸ ${pb}`, 'pick');
  if (/사양/.test(pb)) {
    i.say(P, `노인이 고개를 저었다. "착한 사람이군. 하지만 늦었네." 노인은 품에서 낡은 책 한 권을 꺼내 내 손에 쥐여 주었다. 해가 뜨기 전에 숨이 멎었다.`, 'bond');
    i.giveArt(P, '다음 등급', old, `${jo(old.name, '이', '가')} 숨을 거두며 남긴 비급으로 익히기 시작했다`);
    i.surge(P, { prog: 40 });
    return { got: true, title: '숯막의 새벽', ev: `숨어 살던 고수 ${old.name}의 마지막을 지키고 그 비급을 물려받았다`, close: `${jo(old.name, '을', '를')} 숯막 뒤에 묻었다. 공력은 받지 않았다. 그 대신 노인이 평생 고친 비급이 품에 남았다. 쫓던 자들이 노린 것이 이 책이었을 것이다.` };
  }
  const r = i.check(P, '정신력', 58 + P.realm * 3, LIFE.aptMod(P.apt.심성, 3));
  i.say(P, '노인의 손바닥이 등에 닿자 뜨거운 기운이 쏟아져 들어왔다. 혈맥이 터질 듯 부풀었다. 노인의 목소리가 멀리서 들렸다. "밀어내지 말게. 강물이 바다로 가듯 흘려보내."', 'act');
  if (r.ok) { i.say(P, '세 번 정신을 잃을 뻔했다. 세 번 다 노인의 목소리를 붙잡고 버텼다. 마지막 기운이 단전에 가라앉았을 때 등 뒤의 손이 스르르 떨어졌다.', 'big'); i.surge(P, { prog: 60, qiTo: 1.15, qiAdd: q4(P) }); }
  else { i.say(P, '기운이 한꺼번에 몰려와 혈맥 하나가 끊어지는 소리가 났다. 받아 낸 것은 절반쯤이었다. 나머지는 몸 밖으로 흩어졌다.', 'ng'); i.hurtMe(P, 2, { kind: '내상', why: '남의 공력을 받다 기혈이 역류해' }); i.surge(P, part(P)); }
  old.alive = false;
  return { got: true, title: '숯막의 새벽', ev: `숨어 살던 고수 ${old.name}에게서 평생의 공력을 물려받았다`, close: `눈을 떴을 때 노인은 웃는 얼굴로 숨져 있었다. 이름 말고는 아무것도 묻지 못했다. 단전에 남의 이십 년이 들어앉았다. ${r.ok ? realmWord(P) + '.' : '절반을 흘렸어도 전과는 다른 몸이다.'}` };
};

// ---------- 3. 영물의 내단: 마을의 부탁 → 추적 → 사투 → 내단 ----------
STORY.beast = function* (P) {
  // 짐승의 경지는 나를 따라오지 않는다(docs/design/systems/v2-elixirs-beasts.md 2절): 묵은 햇수가 경지를 정한다. 백 년은 일류~절정 초입, 오백 년은 초절정, 천 년은 초절정 극~화경 초입
  const i = I(), kind = i.pk(P, [['천년 묵은 대망', '구렁이', [5, 6]], ['오백 년 묵은 혈망', '구렁이', [5, 5]], ['백 년 묵은 흑웅', '곰', [3, 4]]]), far = kind[2][0] >= P.realm + 2, bear = kind[1] === '곰';
  const t0 = `${i.atText(P)} 아랫마을에서 장정들이 모여 웅성거리고 있었다. 지난달부터 골짜기 쪽에서 소가 사라지더니 어제는 나무하러 간 아이가 돌아오지 않았다고 했다. 사냥꾼 하나가 몸을 떨었다. "${kind[1]}였소. 몸통이 절구통만 하고 눈이 등불 같았소. 그냥 짐승이 아니오." 촌장이 내 허리의 칼을 보더니 무릎을 꿇었다.`;
  const A0 = [['맡는다', far ? '사냥꾼의 말이 맞다면 내 손에 감당될 짐승이 아니다' : '그냥 짐승이 아니라면 목숨을 걸어야 할 것 같다'], ['관아에 알리라고 이르고 떠난다', far ? '살고 싶다면 이쪽이다' : '']], A = far ? [A0[1], A0[0]] : A0;
  const a = yield ask('골짜기의 짐승', t0, A); const pa = pickOf(A, a);
  i.say(P, t0, 'act'); i.say(P, `▸ ${pa}`, 'pick');
  if (/관아/.test(pa)) { i.say(P, '마을을 떠났다. 몇 달 뒤 그 골짜기에서 사냥꾼 셋이 더 죽었다는 소문을 들었다.', 'muted'); return { got: false }; }
  const tr = i.check(P, '수읽기', 55, P.real / 60);
  i.say(P, tr.ok ? `부러진 나뭇가지와 ${bear ? '발톱' : '비늘'} 자국을 따라 사흘을 올랐다. 폭포 뒤 동굴 앞에서 ${jo(kind[0], '이', '가')} ${bear ? '앞발에 턱을 괴고' : '똬리를 틀고'} 잠들어 있었다. 동굴 안쪽에서 아이 울음소리가 희미하게 들렸다.` : `흔적을 쫓다 길을 잃었다. 해 질 녘 등 뒤에서 비린내가 훅 끼쳤다. 돌아보니 ${jo(kind[0], '이', '가')} ${bear ? '두 발로 일어서' : '머리를 치켜들고'} 있었다.`, tr.ok ? 'ok' : 'ng');
  const beast = i.makeNpc(P, '영물', [1, 1], { band: kind[2] });
  Object.assign(beast, { name: kind[0], t: '사', org: null, fid: null, legend: true, beast: true, role: '영물' });
  const r = yield* i.fight(P, beast, { lethal: true, noGap: true, noScene: true, pMul: tr.ok ? 1.25 : 0.85 });
  if (!P.alive) return { got: false };
  if (!r.win) { i.say(P, `끝내 ${jo(kind[0], '을', '를')} 넘지 못했다. 짐승은 피를 흘리며 동굴 안으로 사라졌다. 나는 기다시피 마을로 돌아왔다. 아이는 찾지 못했다.`, 'ng'); return { got: false }; }
  i.say(P, `${jo(kind[0], '이', '가')} 마지막으로 몸을 뒤틀다 늘어졌다. 핏자국을 따라 짐승의 굴로 들어가, 웅크린 채 떨고 있던 아이를 안고 나왔다. 짐승의 배를 가르자 주먹만 한 구슬이 붉은 빛을 내며 굴러 나왔다. 내단이었다.`, 'big');
  const t1 = `구슬에서 뜨거운 기운이 손바닥으로 스며들었다. 백 년, 아니 그 이상 쌓인 기운이었다. 마을 사람들이 멀리서 숨을 죽이고 보고 있었다. 촌장이 말했다. "그런 것은 고을 약방에서도 금값이라 들었소."`;
  const B = [['그 자리에서 삼키고 운기한다', '한꺼번에 받으면 크게 얻겠지만 기운이 사나울 것 같다'], ['가져가 조금씩 녹인다', '얻는 것은 덜하겠지만 몸이 상하지는 않을 것 같다'], ['팔아서 마을 살림에 보탠다', '']];
  const b = yield ask('내단', t1, B); const pb = pickOf(B, b);
  i.say(P, t1, 'act'); i.say(P, `▸ ${pb}`, 'pick');
  i.addFame(P, 300); P.align = Math.min(100, P.align + 3);
  if (/팔아서/.test(pb)) { P.wealth += 200; i.addFame(P, 500); i.say(P, '내단을 촌장에게 맡겼다. 이듬해 그 마을에 내 이름을 새긴 비석이 섰다는 소식을 들었다.', 'ok'); return { got: false, title: '골짜기의 짐승', close: '내단은 마을 살림이 되었다. 아이를 안고 내려오던 길이 오래 기억에 남았다.' }; }
  if (/삼키고/.test(pb)) {
    const ok = i.check(P, '정신력', 62, LIFE.aptMod(P.apt.근골, 3)).ok;
    if (ok) { i.say(P, '내단이 목을 넘어가자 불덩이가 뱃속에서 터졌다. 사흘 밤낮을 동굴에 앉아 기운을 돌렸다. 나흘째 아침, 몸이 깃털처럼 가벼웠다.', 'big'); i.surge(P, { prog: 50, qiTo: 1.2, qiAdd: q4(P) }); }
    else { i.say(P, '삼키자마자 사나운 기운이 혈맥을 거꾸로 치달았다. 피를 토하며 쓰러졌다. 깨어 보니 기운의 반은 몸에 남고 반은 흩어져 있었다.', 'ng'); i.hurtMe(P, 2, { kind: '내상', why: '내단의 기운을 다스리지 못해' }); i.surge(P, part(P)); }
    return { got: true, title: '골짜기의 짐승', ev: `골짜기의 ${jo(kind[0], '을', '를')} 베고 그 내단을 삼켰다`, close: `아이를 마을에 돌려주고 내단의 기운을 몸에 들였다. ${ok ? realmWord(P) + '.' : '절반을 흘렸지만 단전이 전보다 깊어졌다.'}` };
  }
  i.say(P, '내단을 기름종이에 싸서 품에 넣었다. 그 뒤 한 해 동안 운기할 때마다 손톱만큼씩 깎아 녹였다.', 'ok');
  i.surge(P, { prog: 40, qiTo: 0.9, qiAdd: q4(P) });
  return { got: true, title: '골짜기의 짐승', ev: `골짜기의 ${jo(kind[0], '을', '를')} 베고 그 내단을 한 해에 걸쳐 녹였다`, close: `아이를 마을에 돌려주었다. 내단은 한 해에 걸쳐 조금씩 몸에 녹아들었다. 서두르지 않은 만큼 탈은 없었다.` };
};

// ---------- 4. 공청석유: 약초꾼의 은혜 → 절벽 → 석유 ----------
STORY.milk = function* (P) {
  const i = I(), man = i.makeNpc(P, '약초꾼', [0, 0], { band: [0, 0], martial: false });
  const t0 = `산자락을 지나다 절벽 밑에서 사람을 발견했다. 약초꾼 ${jo(man.name, '이', '가')} 다리가 부러진 채 쓰러져 있었다. 망태기에 든 약초가 사방에 흩어져 있었다. 부목을 대고 업어서 그의 오두막까지 데려다주었다.`;
  i.say(P, t0, 'act');
  const t1 = `${jo(man.name, '이', '가')} 끙끙대다 나를 불렀다. "은혜를 갚을 것이 이것밖에 없소. 내가 떨어진 그 절벽 중턱에 굴이 하나 있소. 들여다만 보았는데, 천장에서 젖빛 물방울이 떨어져 돌확에 고여 있었소. 할아버지가 하던 말이 떠오르더이다. 수천 년에 한 방울씩 맺히는 돌 젖이 있는데, 그걸 마시면 사람이 바뀐다고. 나는 손이 닿지 않았소. 당신이라면 오를 수 있을지도."`;
  const A = [['절벽에 오른다', '중턱까지 손 디딜 곳이 드물 것 같다'], ['약초꾼의 다리가 나을 때까지 돌보고 떠난다', '']];
  const a = yield ask('약초꾼의 오두막', t1, A, man); const pa = pickOf(A, a);
  i.say(P, t1, 'bond'); i.say(P, `▸ ${pa}`, 'pick');
  if (/돌보고/.test(pa)) { P.align = Math.min(100, P.align + 2); i.say(P, `보름을 머물며 장작을 패고 약을 달였다. 떠나는 날 ${jo(man.name, '이', '가')} 말린 영지 한 덩이를 쥐여 주었다. 절벽은 끝내 오르지 않았다.`, 'muted'); return { got: false }; }
  const c = i.check(P, '순발', 58, P.realm * 5);
  if (!c.ok) {
    i.hurtMe(P, 1, { kind: '외상', why: '절벽을 오르다 떨어져' });
    i.say(P, '중턱을 앞두고 디딘 돌이 빠졌다. 몇 길을 미끄러져 내려왔다. 다시 올려다보니 굴 입구가 아득했다.', 'ng');
    const B = [['상처를 싸매고 다시 오른다', '이번에 떨어지면 크게 다칠 것 같다'], ['물러선다', '']];
    const b = yield ask('절벽', '팔에서 피가 흘렀다. 해는 아직 남아 있다.', B); const pb = pickOf(B, b); i.say(P, `▸ ${pb}`, 'pick');
    if (/물러선다/.test(pb) || !i.check(P, '의지', 50, P.realm * 5).ok) { i.say(P, '손이 떨려 더 오를 수 없었다. 굴은 다음을 기약해야 했다. 그 다음은 오지 않았다.', 'muted'); return { got: false }; }
    i.say(P, '이를 악물고 다시 붙었다. 손톱이 두 개 빠졌다. 해가 질 무렵 굴 입구에 손이 걸렸다.', 'act');
  } else i.say(P, '바위틈마다 손가락을 박으며 올랐다. 해가 기울 무렵 굴 입구에 손이 걸렸다.', 'act');
  const t2 = '굴 안은 서늘하고 고요했다. 천장의 종유석 끝에 젖빛 물방울 하나가 맺혀 있었다. 그 아래 돌확에 손바닥 하나를 겨우 적실 만큼 고여 있었다. 비릿하지도 달지도 않은, 처음 맡는 냄새였다. 공청석유(空靑石乳)였다.';
  const B = [['남김없이 마신다', '한꺼번에 들이면 크게 바뀌겠지만 몸이 견딜지 모르겠다'], ['반은 마시고 반은 약초꾼에게 가져간다', '그의 부러진 다리가 붙을 것 같다'], ['호리병에 담아 간직한다', '죽을 고비에 쓸 수 있을 것 같다']];
  const b = yield ask('공청석유', t2, B); const pb = pickOf(B, b);
  i.say(P, t2, 'big'); i.say(P, `▸ ${pb}`, 'pick');
  P.flags.milk = { k: /호리병/.test(pb) ? 'keep' : /반은/.test(pb) ? 'share' : 'all', y: P.year, man: man.name, place: P.place }; // 뒤에 회수(원장 L-I119, engine/life.js milkYear)
  if (/호리병/.test(pb)) { P.flags.kongqing = (P.flags.kongqing || 0) + 1; i.surge(P, { prog: 20 }); i.say(P, '조심스레 호리병에 담아 품 깊이 넣었다. 굴을 나서는데 손끝에 묻은 한 방울을 핥았다. 그 한 방울에도 온몸의 혈맥이 시원해졌다.', 'ok'); return { got: true, title: '공청석유', ev: '절벽 중턱의 굴에서 공청석유를 얻어 간직했다', close: '공청석유를 담은 호리병을 품에 넣고 내려왔다. 언젠가 목숨이 걸린 날, 이 한 병이 나를 붙들 것이다.' }; }
  if (/반은/.test(pb)) {
    i.say(P, '반을 마셨다. 차가운 것이 목을 넘어가더니 단전에서 따뜻하게 퍼졌다. 남은 반을 호리병에 담아 내려가 약초꾼의 다리에 바르고 먹였다. 이레 만에 그가 지팡이 없이 섰다.', 'ok');
    i.surge(P, { prog: 60, qiTo: 0.9, qiAdd: q4(P) }); P.align = Math.min(100, P.align + 4); i.addFame(P, 100); if (LIFE.AF) LIFE.AF.pillSide(P, '공청석유');
    return { got: true, title: '공청석유', ev: '절벽 중턱의 굴에서 공청석유를 얻어 약초꾼과 나누었다', close: `${jo(man.name, '이', '가')} 성한 다리로 마을까지 배웅을 나왔다. "내 평생 그런 걸 본 사람은 당신뿐이오." 반만 마셨어도 몸 안의 기운이 전과 달랐다.` };
  }
  // 마지막 한 모금(원장 L-I119): 다 마시면 크게 바뀌지만 몸이 못 받을 수 있다. 한 모금을 남기면 덜 위험하고 약초꾼 몫이 된다
  const Cq = [['마지막 한 모금까지 마신다', '몸이 견딜지 모른다'], ['한 모금은 남겨 약초꾼에게 가져간다', '덜 받지만 덜 위험하다']];
  const cq = yield ask('마지막 한 모금', '반 넘게 마시자 손끝이 얼어붙기 시작했다. 돌확 바닥에 한 모금이 남았다. 혈맥이 벌써 아우성이다.', Cq); const pq = pickOf(Cq, cq); i.say(P, `▸ ${pq}`, 'pick');
  if (/남겨/.test(pq)) { P.flags.milk.k = 'sip'; P.align = Math.min(100, P.align + 2); i.say(P, '남은 한 모금을 호리병에 따랐다. 가부좌를 틀자 들어간 만큼의 기운이 천천히 돌았다. 내려가 약초꾼의 다리에 그 한 모금을 발랐다. 열흘 만에 그가 섰다.', 'ok'); i.surge(P, { prog: 75, qiTo: 1.0, qiAdd: q4(P) }); if (LIFE.AF) LIFE.AF.pillSide(P, '공청석유');
    return { got: true, title: '공청석유', ev: '절벽 중턱의 굴에서 공청석유를 마시고 마지막 한 모금을 약초꾼에게 남겼다', close: `${jo(man.name, '이', '가')} 성한 다리로 문 앞까지 나왔다. "한 모금이 이렇게 크구려." 몸 안의 기운이 전과 달랐다.` }; }
  const ok = i.check(P, '정신력', 60, LIFE.aptMod(P.apt.근골, 3) + 5).ok;
  if (ok) { i.say(P, '돌확을 두 손으로 들어 남김없이 마셨다. 얼음 같은 기운이 정수리에서 발끝까지 내리꽂혔다. 그 자리에 가부좌를 틀었다. 밤새 몸 안에서 막혀 있던 곳들이 하나씩 뚫렸다. 새벽에 눈을 뜨자 굴 밖 산새 날갯짓까지 들렸다.', 'big'); i.surge(P, { prog: 100, enl: 1, qiTo: 1.2, qiAdd: q4(P) }); if (LIFE.AF) LIFE.AF.pillSide(P, '공청석유'); }
  else { i.say(P, '남김없이 마셨다. 얼음 같은 기운이 혈맥을 휩쓸었다. 몸이 그 기운을 다 받지 못했다. 사흘을 굴 바닥에서 떨었다. 그래도 정신을 차렸을 때 단전이 전보다 훨씬 깊었다.', 'ng'); i.hurtMe(P, 2, { kind: '내상', why: '공청석유의 기운을 다 받지 못해' }); i.surge(P, { prog: 60, qiTo: 0.9, qiAdd: q4(P) }); }
  return { got: true, title: '공청석유', ev: '절벽 중턱의 굴에서 수천 년 맺힌 공청석유를 마셨다', close: `굴을 내려와 약초꾼에게 고맙다는 말을 전했다. 그는 내 얼굴을 한참 보더니 "사람이 바뀐다더니 정말이구려" 했다. ${ok ? realmWord(P) + '.' : ''}` };
};
})(typeof window !== 'undefined' ? window : globalThis);
