// 앞 일의 뒤탈이 실제로 찾아오는 장면(engine/events/act.js 형식, 2026-12-25 원장 첫 묶음, 사용자가 줄거리를 보고 승인).
//  px_bloodprice   이름난 세력의 자리 있는 사람을 죽인 뒤 그 세력이 사람을 보낸다(원장 L-A134). engine/life.js hookEvent '피값'
//  px_master_hunt  사문을 등진 나를 옛 스승이 직접 찾아와 가르친 것을 거두려 한다(원장 L-A326). engine/relationships/ties.js huntScene
//  px_feud_end     여러 해 쫓은 원수와의 결판. 모은 단서가 길을 연다(원장 L-I089). engine/life.js 원수를 쫓는 길 done
//  px_bribe_due    받은 은자 상자의 값을 치를 때가 온다(원장 L-I081). engine/life.js hookEvent '뒷값'
//  px_ink_oath     흑수방 먹물을 새긴 몸이 다른 세력에 들었다(원장 L-I131). engine/relationships/ties.js inkYear
//  px_cult_line    교 안의 줄을 고른 뒤 그 줄의 대주가 일을 맡긴다(원장 L-I134). engine/cultivation/cult.js
//  px_pill_rumor   간직한 영약 소문이 퍼져 누가 노리고 온다(원장 L-I107). engine/life.js pillStashYear
// 선택지는 넷까지. 결과 글은 시작 글에 나온 사람과 사실만 쓴다.
(function (G) {
'use strict';
const I = () => G.LIFE._in, A = () => G.LIFE.ACT;
// 말씨: 어린 나에게는 해라, 어른에게는 하오
const W = (c, low, hao) => (c.P.age < 20 ? low : hao);
const say = (c, beats, cls) => I().say(c.P, A().render(c, beats), cls || 'muted', c.P.month);
G.ACTS = G.ACTS || {};

// ───────── 피값 ─────────
const sideOf = f => (f.t === '마' || f.lad === 'demon' || f.lad === 'cult') ? 'ma' : f.t === '사' || f.lad === 'bandit' || f.lad === 'gang' ? 'sa' : 'jeong';
function* bloodFight(c) {
  const P = c.P, i = I(), a = c.a;
  const r = yield* i.fightAsk(P, a.av, '피값', { lethal: true, forced: true, noAfter: true, anon: true });
  if (!P.alive || !(r && r.win)) return null;
  i.addFame(P, 120);
  const lv = (a.h.lv || 0) + 1;
  if (lv <= 2) {
    i.addHook(P, { k: '피값', n: a.dead, f: a.f.id, lv, due: P.year + 2 + Math.floor(P.R() * 3), why: a.h.why });
    say(c, [['nar', lv === 1 ? '{fac}와의 일은 이걸로 끝나지 않았다. 다음에는 {av}보다 자리가 높은 사람이 올 것이다.' : '{fac}에서 두 번째로 보낸 사람까지 돌아가지 못했다. 이제 그 문파의 어른들이 직접 움직일 것이다.']]);
  } else {
    say(c, [['nar', '{fac}는 더 사람을 보내지 않았다. 대신 그 세력의 장부에 내 이름이 원수로 올랐다는 말이 들렸다.']]);
    i.repAdd(P, a.f.id, -30);
  }
  return null;
}
G.ACTS.px_bloodprice = {
  gap: 0, max: null,
  ctx: (P, t) => {
    const a = t.arg; if (!a || !a.av || !a.f) return null;
    const i = I(), f = a.f, mine = P.member && P.member.fid !== f.id && i.facDef(P.member.fid);
    const c = { a, cast: { av: a.av }, label: { av: a.av.name, dead: a.dead.name, fac: f.n } };
    c.side = sideOf(f); c.cost = (100 + (f.prestige || 1) * 100) * 5; c.costW = i.money(c.cost);
    c.myFac = mine && (mine.prestige || 0) >= (f.prestige || 1) ? mine : null;
    if (c.myFac) c.label.mine = c.myFac.n;
    return c;
  },
  happen: [{ id: 'come', again: true, title: '피값', main: 'av', w: () => 1,
    open: c => {
      const b = [['nar', (c.a.h.lv || 0) ? '{fac}에서 다시 사람이 왔다. 이번에는 {av|이가} 왔다. 지난번에 온 사람보다 자리가 높은 사람이다.' : '{fac}에서 사람이 왔다. {av|이가} 앞에 나섰다. 자신을 {dead}의 사제라고 밝혔다.']];
      if (c.side === 'jeong') b.push(['av', '', W(c, '네가 {dead} 사형을 죽였다. {fac}는 사람을 잃고 입을 다무는 문파가 아니다. 보름 뒤, 사람들이 보는 앞에서 생사결로 끝내자.', '당신이 {dead} 사형을 죽였소. {fac}는 사람을 잃고 입을 다무는 문파가 아니오. 보름 뒤, 사람들이 보는 앞에서 생사결로 끝냅시다.')]);
      else if (c.side === 'sa') b.push(['av', '{av|이가} 탁자 위에 칼을 눕혀 놓았다.', W(c, `{dead} 형님 목숨값은 싸지 않다. ${c.costW}을 가져오든지 목을 내놓든지 해라.`, `{dead} 형님 목숨값은 싸지 않소. ${c.costW}을 가져오든지 목을 내놓든지 하시오.`)]);
      else b.push(['nar', '{av|은는} 인사도 하지 않았다. 교에서 받은 명은 하나뿐이라고 했다. {dead|을를} 죽인 자의 목이다. 흥정할 말은 처음부터 없었다.']);
      return b;
    },
    opts: c => {
      const P = c.P, i = I(), a = c.a, out = [];
      const close = () => { P.hooks = (P.hooks || []).filter(x => !(x.k === '피값' && x.n === a.dead)); };
      out.push(c.side === 'jeong'
        ? { id: 'duel', t: '생사결을 받는다', hint: '사람들 앞에서 목숨을 건 싸움', res: () => ({ beats: [['nar', '보름 뒤 고을 밖 공터에 사람들이 모였다. {fac}의 제자들이 한쪽에 줄지어 섰다. {av|이가} 칼을 뽑아 들었다.']], pre: '공터 가운데로 나간다', go: bloodFight }) }
        : { id: 'fight', t: '칼을 뽑는다', hint: '목숨을 건 싸움', res: () => ({ beats: [['nar', c.side === 'ma' ? '{av}의 뒤에 섰던 자들이 소리 없이 흩어져 길을 막았다.' : '{av|이가} 눕혀 두었던 칼을 집어 들었다.']], pre: '맞선다', go: bloodFight }) });
      if (c.side === 'jeong') out.push({ id: 'tell', t: '{fac}의 산문으로 가서 그날 일을 밝힌다', hint: '어른들이 끝까지 들어 줄지가 갈린다', c: '풍모', dc: 55 + (a.h.lv || 0) * 10, res: (c, ok) => ok
        ? { beats: [['nar', '{fac}의 산문에 들어가 어른들 앞에 섰다. 그날 어디서 어떻게 마주쳤고, 왜 끝까지 갔는지 처음부터 말했다.'], ['av', '{av|은는} 끝까지 듣고 나서 한참 입을 다물었다.', W(c, '…우리가 들은 이야기와 다르다. 문파에서 다시 따져 보겠다.', '…우리가 들은 이야기와 다르구려. 문파에서 다시 따져 보겠소.')], ['nar', '그 뒤로 {fac}에서 사람이 오지 않았다. 다만 {fac} 사람들은 길에서 나를 보면 눈을 돌렸다.']], go: function* () { close(); i.repAdd(P, a.f.id, 10); } }
        : { beats: [['nar', '어른들은 끝까지 듣지 않았다. 말이 끝나기도 전에 {av|이가} 자리에서 일어섰다.'], ['av', '', W(c, '변명은 충분히 들었다.', '변명은 충분히 들었소.')]], pre: '칼을 받는다', go: bloodFight } });
      if (c.side === 'sa' && P.wealth >= c.cost) out.push({ id: 'pay', t: '목숨값을 치른다', hint: c.costW, res: () => ({ beats: [['nar', `${c.costW}을 내놓았다. {av|이가} 전대를 풀어 하나하나 세어 보고 칼을 거두었다.`], ['av', '', W(c, '형님 몫은 받았다. 그래도 길에서 마주치거든 아는 척은 하지 마라.', '형님 몫은 받았소. 그래도 길에서 마주치거든 아는 척은 마시오.')]], go: function* () { P.wealth -= c.cost; close(); i.repAdd(P, a.f.id, 5); } }) });
      out.push({ id: 'flee', t: '그 지방을 떠나 몸을 숨긴다', hint: '쫓는 눈은 남는다', res: () => ({ beats: [['nar', '그날 밤 짐을 꾸렸다. 고을 몇을 지나도록 자꾸 뒤를 돌아보았다.']], go: function* () {
        close(); i.relocate(P, i.nearPlace(P, 400)); i.addFame(P, -20);
        i.addHook(P, { k: '피값', n: a.dead, f: a.f.id, lv: a.h.lv || 0, due: P.year + 2 + Math.floor(P.R() * 3), why: a.h.why, av: a.av });
      } }) });
      if (c.myFac) out.push({ id: 'sect', t: '{mine}에 알려 어른들께 맡긴다', hint: '두 세력 사이의 일이 된다. 공적이 깎인다', res: () => ({ beats: [['nar', '{mine}에 서찰을 보냈다. 달포 뒤 {mine}의 어른 한 분이 {fac}에 다녀왔다.'], ['nar', '무슨 말이 오갔는지는 듣지 못했다. {fac}에서는 더 사람이 오지 않았다. 돌아온 어른은 나를 불러 한마디만 했다. "이번 한 번이다."']], go: function* () { close(); P.merit = (P.merit || 0) - 8; i.repAdd(P, a.f.id, -10); } }) });
      return out;
    } }],
};

// ───────── 옛 스승의 추격 ─────────
// 사문 무공(def.f가 그 문파)을 거둔다. 맹세는 손에서 내려놓는 것이고, 억지로 거두면 내상이 남는다
function sealArts(P, f, hard) {
  const i = I(), held = P.arts.filter(x => x.def && x.def.f === f.id);
  for (const x of held) P.arts.splice(P.arts.indexOf(x), 1);
  if (hard && i.hurtMe) i.hurtMe(P, 2, { kind: '내상', why: '스승이 사문의 무공을 거두어 가다' });
  return held;
}
G.ACTS.px_master_hunt = {
  gap: 0, max: null,
  ctx: (P, t) => {
    const a = t.arg; if (!a || !a.m || !a.f) return null;
    const held = P.arts.filter(x => x.def && x.def.f === a.f.id);
    return { a, cast: { m: a.m }, label: { m: a.m.name, fac: a.f.n, art: held.length ? `「${held[0].def.n}」` : '사문의 무공' }, held };
  },
  happen: [{ id: 'yard', again: true, title: '옛 스승', main: 'm', w: () => 1,
    open: () => [['nar', '해 질 녘, 묵던 객잔 마당에 {m|이가} 서 있었다. 혼자였다. 사문을 나온 뒤 처음 보는 얼굴이었다.'], ['m', '', '오래 찾았다. 앉아라. 칼은 거기 두고.'], ['nar', '{m|은는} 마당 평상에 먼저 앉았다. 칼을 뽑을 기색은 없었다.'], ['m', '', '네 목을 가지러 온 게 아니다. 내가 가르친 것을 거두러 왔다. {art|을를} 다시는 쓰지 않겠다고 맹세하든지, 내 손에 거두어 가게 하든지. 둘 중 하나다.']],
    opts: c => {
      const P = c.P, i = I(), a = c.a, m = a.m;
      const done = () => { m.rels = (m.rels || []).filter(r => r !== '추적자'); const H = P.flags.heat && P.flags.heat[a.f.id]; if (H) { H.lv = Math.max(0, H.lv - 1); H.y = P.year; if (!H.lv) delete P.flags.heat[a.f.id]; } };
      return [
        { id: 'oath', t: '무릎을 꿇고 다시는 쓰지 않겠다고 맹세한다', hint: '사문의 무공을 잃는다. 스승과의 정은 남는다', res: () => ({ beats: [['nar', '평상 앞에 무릎을 꿇었다. {art|을를} 다시는 쓰지 않겠다고, 사문의 이름도 입에 올리지 않겠다고 했다.'], ['m', '{m|은는} 내 어깨에 손을 얹었다가 거두었다.', '…그 말을 듣자고 여기까지 왔다. 몸 성히 살아라.'], ['nar', '{m|은는} 객잔 문을 나서며 한 번도 돌아보지 않았다. 그날 밤 손에 익은 초식이 몸에서 빠져나가는 것 같았다. 다음 날부터 처음 배우는 사람처럼 칼을 잡았다.']], go: function* () { sealArts(P, a.f, false); done(); m.bond = Math.max(m.bond || 0, 10); } }) },
        { id: 'why', t: '사문을 나온 까닭을 말한다', hint: '스승이 그 까닭을 알고 있을지도 모른다', c: '언변', dc: 55, res: (c, ok) => ok
          ? { beats: [['nar', '왜 사문을 나왔는지 처음부터 말했다. 무엇을 보았고, 누구에게 말했다가 무슨 대답을 들었는지.'], ['m', '{m|은는} 오래 마당의 흙만 내려다보았다.', '…그 일은 나도 알고 있었다. 알면서 입을 다물었지.'], ['nar', '{m|이가} 일어섰다.'], ['m', '', '돌아가서는 너를 놓쳤다고 하겠다. 다시는 내 눈에 띄지 마라. 다음에 오는 사람은 나처럼 앉아서 말하지 않는다.']], go: function* () { done(); m.bond = Math.max(m.bond || 0, 0) + 10; P.flags.masterNews = { id: m.id, fid: a.f.id, y: P.year + 1, k: 'lie' }; } }
          : { beats: [['m', '{m|이가} 고개를 저었다.', '까닭이 있었으면 사문 안에서 말했어야지. 담을 넘고 나서 하는 말은 핑계다.']], pre: '칼을 집는다', go: function* (c) { return yield* masterFight(c); } } },
        { id: 'fight', t: '스승과 겨룬다', hint: '이기면 스승은 빈손으로 돌아간다', res: () => ({ beats: [['nar', '대답 대신 칼을 집었다. {m|은는} 한숨을 쉬고 평상에서 일어났다.']], pre: '마당 가운데로 나선다', go: function* (c) { return yield* masterFight(c); } }) },
        { id: 'flee', t: '틈을 봐 담을 넘는다', hint: '스승은 다시 온다', c: '순발', dc: 50 + Math.max(0, ((m.realm || 0) - (P.realm || 0)) * 10), res: (c, ok) => ok
          ? { beats: [['nar', '물을 떠 오겠다며 일어서서 뒷담으로 몸을 날렸다. 등 뒤에서 {m}의 목소리가 들렸다. 쫓아오는 발소리는 없었다.'], ['m', '', '…도망치는 것까지 내가 가르쳤구나.']] }
          : { beats: [['nar', '담에 손이 닿기도 전에 발목이 잡혔다. {m|이가} 나를 마당에 내려놓았다.'], ['m', '', '그것도 내가 가르친 것이다.']], pre: '돌아선다', go: function* (c) { return yield* masterFight(c); } } },
      ];
    } }],
};
function* masterFight(c) {
  const P = c.P, i = I(), a = c.a, m = a.m;
  const r = yield* i.fightAsk(P, m, '옛 스승', { lethal: false, forced: true, noAfter: true });
  if (!P.alive) return null;
  if (r && r.win) {
    m.rels = (m.rels || []).filter(x => x !== '추적자');
    const H = P.flags.heat && P.flags.heat[a.f.id]; if (H) { H.lv = Math.max(0, H.lv - 1); H.y = P.year; if (!H.lv) delete P.flags.heat[a.f.id]; }
    P.flags.masterNews = { id: m.id, fid: a.f.id, y: P.year + 1, k: 'lost' };
    say(c, [['nar', '{m|은는} 흙을 털고 일어나 칼을 거두었다.'], ['m', '', '…가르친 것보다 커졌구나. 돌아가서는 놓쳤다고 하마.'], ['nar', '{m|은는} 절뚝이며 객잔을 나갔다.']]);
  } else {
    const held = sealArts(P, a.f, true);
    m.bond = Math.min(m.bond || 0, -20); m.rels = (m.rels || []).filter(x => x !== '추적자');
    say(c, [['nar', `{m|이가} 쓰러진 내 등 뒤로 와서 혈 몇 군데를 짚었다. 손가락이 닿는 곳마다 ${held.length ? '배운 구결이 하나씩 끊겼다' : '기운이 흩어졌다'}.`], ['m', '', '이제 너는 {fac}의 무공을 모른다. 그것으로 됐다.']], 'ng');
  }
  return null;
}

// ───────── 원수와의 결판 ─────────
function lastWords(c) {
  const g = G.LIFE.temperOf ? G.LIFE.temperOf(c.P, c.a.foe) : '담담';
  return g === '오만' ? '이긴 쪽이 옳은 거다. 그날도 그랬고, 오늘도 그렇다.'
    : g === '탐' ? '…그때 그것만 손에 넣지 않았어도.'
    : g === '의' ? '쫓아올 줄 알았다. 그날 이후로 잠을 편히 잔 날이 없었다.'
    : '여러 해 동안 뒤를 돌아보며 살았다. 이제 안 돌아봐도 되겠구나.';
}
function* feudFight(c, mul) {
  const P = c.P, i = I(), foe = c.a.foe;
  const r = yield* i.fight(P, foe, { lethal: true, pMul: mul, fated: true });
  if (!P.alive) return null;
  if (r && r.win) { foe.rels = (foe.rels || []).filter(x => x !== '원수'); foe.alive = false; i.addAch(P, '원수를 갚다'); say(c, [['f', '쓰러진 {f|이가} 마지막으로 입을 열었다.', lastWords(c)], ['nar', '나는 그 말에 대꾸하지 않았다. 여러 해 품고 다닌 것이 그 자리에서 다 빠져나갔다.']], 'big'); }
  return null;
}
G.ACTS.px_feud_end = {
  gap: 0, max: null,
  ctx: (P, t) => {
    const a = t.arg; if (!a || !a.foe) return null;
    const i = I(), f = a.foe.fid && i.facDef(a.foe.fid);
    const c = { a, cast: { f: a.foe }, label: { f: a.foe.name, org: f ? f.n : '' } };
    c.sect = P.member && i.settledIn && i.settledIn(P) && P.member.kind !== '고용' ? i.facDef(P.member.fid) : null;
    if (c.sect) c.label.sect = c.sect.n;
    return c;
  },
  happen: [{ id: 'end', again: true, title: '원수의 거처', main: 'f', w: () => 1,
    open: c => [['nar', '{f|이가} 머무는 곳을 마침내 알아냈다. ' + (c.label.org ? '{org}의 객청에 손님으로 들어 있었다.' : '이름을 바꾸고 외진 마을에 숨어 살고 있었다.')
      + (c.a.route ? ' 해 뜨기 전에 혼자 강가 길을 걷는다는 것까지 알아 두었다.' : '') + (c.a.witness ? ' 그날 일을 제 눈으로 본 사람도 하나 찾아 두었다.' : '')]],
    opts: c => {
      const out = [{ id: 'face', t: '혼자 찾아가 정면으로 생사결을 청한다', hint: '숨지 않고 이름을 걸고 싸운다', res: () => ({ beats: [['nar', '{f}의 거처 앞에서 이름을 대고 나오라 했다. 한참 뒤 문이 열렸다.']], pre: '마주 선다', go: function* (c) { I().addFame(c.P, 40); return yield* feudFight(c, 1.0); } }) }];
      if (c.a.route) out.push({ id: 'ambush', t: '강가 길에 숨어 기다린다', hint: '첫 수가 내 것이다. 떳떳한 싸움은 아니다', res: () => ({ beats: [['nar', '새벽 안개 속에서 발소리가 다가왔다. 갈대 뒤에서 숨을 죽였다.']], pre: '뛰쳐나간다', go: function* (c) { if (c.me.jeong) I().addFame(c.P, -15); return yield* feudFight(c, 1.35); } }) });
      if (c.a.witness) out.push({ id: 'talk', t: '증인을 데리고 가서 그날 일을 털어놓게 한다', hint: '증인 앞에서는 말을 꾸미기 어렵다', c: '풍모', dc: 55, res: (c, ok) => ok
        ? { beats: [['nar', '증인을 앞세우고 {f}의 방에 들어섰다. {f|은는} 증인의 얼굴을 보자 앉은 채로 굳었다.'], ['f', '', lastWords(c)], ['nar', '그날 일을 다 들었다. 이제 이 사람을 어떻게 할지는 내가 정한다.']], next: { title: '털어놓은 원수', main: 'f', open: [], opts: () => [
            { id: 'kill', t: '그 자리에서 끝낸다', res: () => ({ beats: [['nar', '{f|은는} 피하지 않았다.']], go: function* (c) { const foe = c.a.foe; foe.rels = (foe.rels || []).filter(x => x !== '원수'); foe.alive = false; I().addAch(c.P, '원수를 갚다'); } }) },
            { id: 'law', t: '사람들 앞에 끌고 가 죄를 밝힌다', hint: '목숨은 남지만 이름이 끝난다', res: () => ({ beats: [['nar', '{f|을를} 끌고 고을 관아 앞에 섰다. 증인이 그날 일을 다시 말했다. 구경꾼들이 {f}의 얼굴을 오래 보았다.'], ['nar', '{f|은는} 그날로 옥에 갇혔다. 그 이름을 다시 강호에서 듣는 일은 없었다.']], go: function* (c) { const foe = c.a.foe; foe.rels = (foe.rels || []).filter(x => x !== '원수'); foe.jailed = c.P.year; I().addFame(c.P, 120); I().addAch(c.P, '원수를 갚다'); } }) },
            { id: 'go', t: '놓아준다', hint: '원한은 여기서 내려놓는다', res: () => ({ beats: [['nar', '칼을 거두었다. {f|은는} 한참 뒤에야 내가 그냥 나간다는 것을 알았다. 등 뒤에서 무릎 꿇는 소리가 났다.']], fx: ['align+10'], go: function* (c) { const foe = c.a.foe; foe.rels = (foe.rels || []).filter(x => x !== '원수'); (c.P.cnt = c.P.cnt || {}).용서 = ((c.P.cnt || {}).용서 || 0) + 1; } }) },
          ] } }
        : { beats: [['nar', '증인이 입을 열기도 전에 {f|이가} 탁자를 걷어찼다.']], pre: '맞선다', go: function* (c) { return yield* feudFight(c, 1.0); } } });
      if (c.sect) out.push({ id: 'sect', t: '{sect}의 사람들과 함께 간다', hint: '쉽게 이기지만 사문에 빚이 남는다', res: () => ({ beats: [['nar', '사형제 몇이 따라나섰다. 사문의 옷을 입은 사람들이 {f}의 거처를 에워쌌다.']], pre: '문을 연다', go: function* (c) { c.P.merit = (c.P.merit || 0) - 6; return yield* feudFight(c, 1.6); } }) });
      return out;
    } }],
};

// ───────── 받은 것의 값 ─────────
G.ACTS.px_bribe_due = {
  gap: 0, max: null,
  ctx: (P, t) => {
    const a = t.arg; if (!a || !a.ld) return null;
    return { a, cast: { ld: a.ld }, label: { ld: a.ld.name, org: (a.L && a.L.n) || a.ld.org || '그쪽' } };
  },
  happen: [{ id: 'due', again: true, title: '받은 것의 값', main: 'ld', w: () => 1,
    mo: { jail: 1, feud: 1 },
    open: c => [['nar', '{org}의 {ld|이가} 밤늦게 찾아왔다. 전에 은자 상자를 들고 왔던 사람이다.'], c.mo === 'jail'
      ? ['ld', '', W(c, '우리 아이 하나가 장부 일로 관아에 잡혀 들어갔다. 네 이름이면 관아도 한 번은 들어줄 거다. 그때 받은 것, 기억하지?', '우리 아이 하나가 장부 일로 관아에 잡혀 들어갔소. 당신 이름이면 관아도 한 번은 들어줄 거요. 그때 받은 것, 기억하지요?')]
      : ['ld', '', W(c, '건넛마을 패가 우리 나루를 넘본다. 한 번만 나와서 우리 쪽에 서 있어 다오. 칼은 안 뽑아도 된다. 그때 받은 것, 기억하지?', '건넛마을 패가 우리 나루를 넘보오. 한 번만 나와서 우리 쪽에 서 있어 주시오. 칼은 안 뽑아도 되오. 그때 받은 것, 기억하지요?')]],
    opts: c => {
      const P = c.P, i = I(), ld = c.a.ld, back = 50;
      const out = [{ id: 'do', t: c.mo === 'jail' ? '관아에 가서 그 사람을 빼낸다' : '나루에 나가 그쪽 패 앞에 선다', hint: '청은 들어주지만 뒷말이 붙는다', res: () => ({ beats: c.mo === 'jail'
        ? [['nar', '관아에 가서 이름을 대고 그 사람의 보증을 섰다. 이튿날 그 사람이 풀려났다. 관아를 나서는데 아전 하나가 내 얼굴을 오래 보았다.']]
        : [['nar', '나루에 나가 {org} 사람들 앞에 섰다. 건넛마을 패는 내 얼굴을 보더니 배를 돌렸다. 그날 저녁 나루 사람들은 내가 {org}의 뒷배라고 수군거렸다.']], fx: ['infamy+30', 'bond+10'], go: function* () { P.flags.bribeOwned = { y: P.year, org: c.label.org }; } }) }];
      if (P.wealth >= back) out.push({ id: 'return', t: '받은 돈을 돌려주고 연을 끊는다', hint: '돈이 나가고 원한이 남는다', res: () => ({ beats: [['nar', '상자째 내밀었다. {ld|은는} 상자를 받아 들고 한참 서 있었다.'], ['ld', '', W(c, '그때는 받더니 이제 와서 손을 씻는다? 그래, 기억해 두마.', '그때는 받더니 이제 와서 손을 씻겠다? 그래요, 기억해 두겠소.')]], fx: ['bond-30'], go: function* () { P.wealth -= back; } }) });
      out.push({ id: 'ignore', t: '못 들은 척한다', hint: '그쪽이 입을 다물지 않을 것이다', res: () => ({ cls: 'ng', beats: [['nar', '대답하지 않고 문을 닫았다.'], ['nar', '달포 뒤 장터에 내가 {org}의 은자를 받았다는 말이 돌았다. 받은 날짜와 상자의 생김새까지 붙어 있었다.']], fx: ['fame-25', 'bond-20'] }) });
      out.push({ id: 'report', t: '관아에 이 일을 고한다', hint: '받은 것부터 내놓아야 한다', c: '풍모', dc: 50, res: (c, ok) => ok
        ? { beats: [['nar', '관아에 가서 그때 받은 은자를 내놓고 {org}의 일을 다 말했다. 아전이 받아 적었다.'], ['nar', '{org}의 장부가 압수되었다. {ld|은는} 고을을 떠났다. 떠나기 전에 내 집 대문에 칼자국을 하나 남겼다.']], fx: ['fame+20', 'rel:원수'], go: function* () { P.wealth = Math.max(0, P.wealth - back); } }
        : { beats: [['nar', '관아는 은자를 받아 두기만 하고 아무것도 하지 않았다. 사흘 뒤 {ld|이가} 사람을 보내 한마디를 전했다. 관아에도 아는 사람이 있다고.']], fx: ['fame-10', 'rel:원수'], go: function* () { P.wealth = Math.max(0, P.wealth - back); } } });
      return out;
    } }],
};

// ───────── 먹물 맹세 ─────────
G.ACTS.px_ink_oath = {
  gap: 0, max: 1,
  ctx: (P, t) => {
    const a = t.arg; if (!a || !a.hm || !a.mine) return null;
    return { a, cast: { hm: a.hm }, label: { hm: a.hm.name, mine: a.mine.n, gang: a.f.n } };
  },
  happen: [{ id: 'come', title: '먹물 맹세', main: 'hm', w: () => 1,
    open: c => [['nar', '{mine}에 든 지 한 해쯤 지났을 때, 묵는 곳으로 {hm|이가} 찾아왔다. {gang}에서 어린 나를 부리던 형님이다.'], ['hm', '{hm|이가} 내 어깨 쪽을 턱으로 가리켰다.', W(c, '그 물결 아직 있지? 있으면 너는 아직 방 사람이다. 방 밖에서 밥을 벌려면 방에 몫을 내야 해. 아니면 돌아오든가.', '그 물결 아직 있지? 있으면 너는 아직 방 사람이야. 방 밖에서 밥을 벌려면 방에 몫을 내야 해. 아니면 돌아오든가.')]],
    opts: c => {
      const P = c.P, i = I(), a = c.a;
      const heat = lv => { const H = P.flags.heat = P.flags.heat || {}; H[a.f.id] = { lv: Math.max(lv, H[a.f.id] ? H[a.f.id].lv : 0), y: P.year, how: 'ink' }; };
      return [
        { id: 'pay', t: '해마다 벌이의 몫을 바친다', hint: '돈이 나간다. 방과는 탈이 없다', res: () => ({ beats: [['hm', '{hm|이가} 씩 웃었다.', '그래야지. 물결 새긴 놈은 어디 가도 방 사람이다. 해마다 이맘때 사람을 보내마.'], ['nar', '그해부터 벌이의 한 몫이 {gang} 쪽으로 갔다.']], go: function* () { P.flags.inkTithe = { y: P.year, fid: a.f.id }; } }) },
        { id: 'burn', t: '불에 달군 쇠로 물결을 지진다', hint: '몸에 흉이 남고 방과 원수가 된다', c: '의지', dc: 50, res: (c, ok) => ({ cls: 'ng', beats: ok
          ? [['nar', '{hm}이 보는 앞에서 쇠꼬챙이를 화로에 넣었다. 붉어진 쇠를 어깨에 댔다. 살 타는 냄새가 방에 찼다. 물결이 있던 자리에 검붉은 흉만 남았다.'], ['hm', '{hm|은는} 한참 그 자리를 보았다.', '…그럼 이제 남이구나. 남은 방에서 어떻게 대하는지 알지?']]
          : [['nar', '쇠를 대다가 손이 떨려 물결 반이 그대로 남았다. 다시 달굴 엄두가 나지 않았다.'], ['hm', '', '반만 지웠으면 반만 남이냐? 방에서는 그런 셈 안 한다.']], fx: ['hurt:경상:어깨'], go: function* () { heat(2); a.hm.bond = Math.min(a.hm.bond || 0, -20); } }) },
        { id: 'spy', t: '방 밖에서 방의 일을 몰래 봐주겠다고 한다', hint: '몫 대신 귀를 판다. 드러나면 탈이 난다', res: () => ({ beats: [['nar', '{mine}에서 듣는 것 가운데 방에 쓸 만한 것을 흘려 주겠다고 했다.'], ['hm', '{hm|이가} 눈을 가늘게 떴다.', '돈보다 그게 낫지. 대신 한 번이라도 거짓말을 흘리면, 그땐 물결 대신 목에 금을 긋는다.']], fx: ['bent:sly+2'], go: function* () { P.flags.inkSpy = { y: P.year, fid: a.f.id }; } }) },
        { id: 'fight', t: '형님과 붙는다', hint: '지면 몫을 내야 한다', res: () => ({ beats: [['nar', '대답 대신 일어섰다. {hm|이가} 소매를 걷었다. 형님의 팔에도 물결이 있었다.']], pre: '맞선다', go: function* (c) {
          const r = yield* i.fightAsk(P, a.hm, '먹물 맹세', { lethal: false, forced: true, noAfter: true }); if (!P.alive) return null;
          if (r && r.win) { heat(1); say(c, [['hm', '{hm|이가} 피 섞인 침을 뱉었다.', '많이 컸네. 방에는 그렇게 전하마. 너를 데려오려면 나 혼자로는 안 된다고.']]); }
          else { P.flags.inkTithe = { y: P.year, fid: a.f.id }; say(c, [['hm', '{hm|이가} 내 어깨의 물결을 손바닥으로 쳤다.', '몫은 해마다 이맘때다. 잊지 마라.']], 'ng'); }
          return null;
        } }) },
      ];
    } }],
};

// ───────── 교 안의 줄 ─────────
G.ACTS.px_cult_line = {
  gap: 0, max: 1,
  ctx: (P, t) => {
    const a = t.arg; if (!a || !a.boss || !a.f) return null;
    const c = { a, cast: { bs: a.boss }, label: { bs: a.boss.name, fac: a.f.n } };
    if (a.sus) { c.cast.sus = a.sus; c.label.sus = a.sus.name; }
    return c;
  },
  happen: [
    { id: 'watch', title: '장로원의 일', main: 'bs', w: c => (c.a.camp === 'elder' && c.a.sus ? 1 : 0),
      open: () => [['nar', '장로원 쪽 대주 {bs|이가} 나를 따로 불렀다. 문을 닫고 등불을 낮추었다.'], ['bs', '', '혈마전의 {sus|이가} 정파 쪽 사람과 서찰을 주고받는다는 말이 있다. 가까이 붙어서 보아라. 본 것은 나에게만 말해라.'], ['nar', '두 달 동안 {sus}의 뒤를 밟았다. 말은 사실이었다. {sus|은는} 정파 객잔에서 서찰을 받았다. 서찰에는 혈마전이 언제 어디를 칠지가 적혀 있었다.']],
      opts: c => {
        const P = c.P, i = I(), a = c.a;
        return [
          { id: 'tell', t: '본 대로 {bs}에게 고한다', hint: '{sus|은는} 형당으로 간다', res: () => ({ beats: [['nar', '{bs|은는} 끝까지 듣고 고개만 한 번 끄덕였다.'], ['nar', '사흘 뒤 {sus|이가} 형당으로 끌려갔다. 다시 나오지 않았다. 장로원 쪽 사람들이 그 뒤로 나를 먼저 불렀다.']], fx: ['merit+10', 'bent:cold+2'], go: function* () { a.sus.alive = false; a.boss.bond = (a.boss.bond || 0) + 15; } }) },
          { id: 'hide', t: '못 본 것으로 덮어 준다', hint: '{bs|은는} 빈손으로 돌아온 나를 의심할 것이다', res: () => ({ beats: [['nar', '{bs}에게는 별것 없더라고 말했다. {bs|은는} 대답 없이 나를 오래 보았다.'], ['nar', '며칠 뒤 {sus|이가} 복도에서 나를 스쳐 지나가며 낮게 말했다. "빚진 걸로 하지."']], fx: ['merit-3'], go: function* () { i.meet(P, a.sus, '아는 사람'); a.sus.bond = (a.sus.bond || 0) + 20; a.boss.bond = (a.boss.bond || 0) - 10; } }) },
          { id: 'both', t: '{bs}에게 고하되 {sus}에게도 귀띔한다', hint: '둘 다에게 빚을 지우지만, 들키면 형당이다', c: '지략', dc: 60, res: (c, ok) => ok
            ? { beats: [['nar', '{bs}에게 고하기 전날 밤, {sus}의 방문 틈으로 쪽지 한 장을 밀어 넣었다.'], ['nar', '형당 사람들이 들이닥쳤을 때 {sus}의 방은 비어 있었다. {bs|은는} 늦었다며 혀를 찼지만 나를 탓하지는 않았다.']], fx: ['merit+5'], go: function* () { a.boss.bond = (a.boss.bond || 0) + 8; i.meet(P, a.sus, '아는 사람'); a.sus.bond = (a.sus.bond || 0) + 25; a.sus.fid = null; a.sus.org = null; } }
            : { beats: [['nar', '쪽지를 밀어 넣는 것을 순찰 하나가 보았다. 이튿날 형당에서 나를 불렀다.'], ['nar', '닷새 동안 형당 바닥에 묶여 있었다. 풀려난 날 {bs|은는} 나를 보지도 않았다.']], cls: 'ng', fx: ['hurt:중상', 'merit-10'], go: function* () { a.boss.bond = (a.boss.bond || 0) - 25; } } },
        ];
      } },
    { id: 'raid', title: '혈마전의 일', main: 'bs', w: c => (c.a.camp === 'blood' ? 1 : 0),
      open: () => [['nar', '혈마전 쪽 대주 {bs|이가} 사람들을 모았다. 다음 그믐에 정파 변경의 마을 하나를 친다고 했다. 나에게 앞장을 서라 했다.'], ['bs', '', '앞에 서는 놈이 공을 먹는다. 뒤에 서는 놈은 형당에 가서 먹고.']],
      opts: c => {
        const P = c.P, a = c.a;
        return [
          { id: 'lead', t: '앞장서서 마을로 들어간다', hint: '공을 세운다. 손에 피가 남는다', res: () => ({ beats: [['nar', '그믐밤, 맨 앞에서 마을 담을 넘었다. 지키는 사람은 몇 없었다. 불길이 오르고 나서는 뒤를 돌아보지 않았다.'], ['nar', '돌아오는 길에 {bs|이가} 내 어깨를 쳤다. 그날 밤 혈마전 공적부 맨 위에 내 이름이 올랐다.']], fx: ['merit+12', 'infamy+40', 'bent:cold+3'], go: function* () { a.boss.bond = (a.boss.bond || 0) + 15; } }) },
          { id: 'warn', t: '습격 전날 밤 마을에 몰래 알린다', hint: '드러나면 형당이다', c: '순발', dc: 55, res: (c, ok) => ok
            ? { beats: [['nar', '전날 밤 혼자 산을 넘어 마을 촌장의 창을 두드렸다. 얼굴은 가렸다.'], ['nar', '그믐밤에 들이닥친 마을은 비어 있었다. 솥은 식어 있고 우리에는 짐승 한 마리 없었다. {bs|이가} 빈 마을 한가운데서 욕을 했다. 누가 새어 나가게 했는지 끝내 찾지 못했다.']], fx: ['align+8'], go: function* () { P.flags.cultLeak = { y: P.year }; } }
            : { beats: [['nar', '산을 넘다가 혈마전의 척후와 마주쳤다. 둘러댈 말이 없었다.'], ['nar', '형당에서 보름을 보냈다. 살아서 나온 것은 {bs|이가} 내 손을 아직 쓸 데가 있다고 했기 때문이다.']], cls: 'ng', fx: ['hurt:중상', 'merit-15'], go: function* () { a.boss.bond = (a.boss.bond || 0) - 30; } } },
          { id: 'kids', t: '공은 세우되 아이들은 뒷산으로 빼돌린다', hint: '{bs}의 눈을 피해야 한다', c: '지략', dc: 60, res: (c, ok) => ok
            ? { beats: [['nar', '앞장서 들어가면서 아이들이 모인 헛간 문을 열어 두었다. 뒷산 쪽으로 손짓만 했다. 아이들은 말없이 어둠 속으로 사라졌다.'], ['nar', '{bs|은는} 내가 세운 공만 셌다. 빈 헛간은 세지 않았다.']], fx: ['merit+6', 'align+4', 'infamy+20'] }
            : { beats: [['nar', '헛간 문을 열어 두는 것을 {bs|이가} 보았다. 아이들은 한 명도 달아나지 못했다.'], ['bs', '돌아오는 길에 {bs|이가} 말했다.', '다음에도 문을 열면, 그땐 네가 헛간에 들어간다.']], cls: 'ng', fx: ['merit-8', 'infamy+20'], go: function* () { a.boss.bond = (a.boss.bond || 0) - 20; } } },
        ];
      } },
  ],
};

// ───────── 영약 소문 ─────────
const PILL_PRICE = { 하품: 20, 중품: 60, 상품: 200, 극품: 800 };
G.ACTS.px_pill_rumor = {
  gap: 0, max: 1,
  ctx: (P, t) => {
    const a = t.arg; if (!a || !a.x || !a.kid) return null;
    const c = { a, cast: { kid: a.kid }, label: { kid: a.kid.name, pill: a.x.n || '영약' } };
    if (a.el) { c.cast.el = a.el; c.label.el = a.el.name; }
    return c;
  },
  happen: [
    { id: 'thief', title: '영약 소문', head: '담장 밖의 발소리', main: 'kid', w: c => (c.a.el ? 0 : 1),
      open: () => [['nar', '언젠가 {kid}에게 약함을 열어 보인 적이 있었다. 그게 탈이었다. {kid|이가} 여기저기 떠벌린 탓에, 내 품에 「{pill}」이 있다는 말이 장터까지 갔다.'], ['nar', '그날부터 밤마다 담장 밖에서 낯선 발소리가 오래 서성였다.']],
      opts: c => {
        const P = c.P, i = I(), x = c.a.x, lose = () => { const k = (P.pills || []).indexOf(x); if (k >= 0) P.pills.splice(k, 1); };
        return [
          { id: 'guard', t: '방문 앞에 앉아 밤을 지킨다', hint: '오는 자와 마주친다', res: () => ({ beats: [['nar', '사흘째 밤, 담을 넘어온 그림자와 마주쳤다.']], pre: '막아선다', go: function* (c) {
            const th = i.makeNpc(P, '영약을 노리는 좀도둑', [0, 1]); th.age = Math.max(18, th.age || 25);
            const r = yield* i.fightAsk(P, th, '담을 넘은 그림자', { lethal: false, forced: true, noAfter: true, anon: true }); if (!P.alive) return null;
            if (r && r.win) say(c, [['nar', '그림자는 담을 도로 넘어 달아났다. 그 뒤로 담장 밖 발소리는 들리지 않았다.']]);
            else { lose(); say(c, [['nar', '정신을 차렸을 때 품이 가벼웠다. 「{pill}」은 그 그림자와 함께 사라졌다.']], 'ng'); }
            return null;
          } }) },
          { id: 'hide', t: '다른 곳에 깊이 숨긴다', hint: '찾지 못하게', c: '지략', dc: 50, res: (c, ok) => ok
            ? { beats: [['nar', '함은 비워 원래 자리에 두고, 약은 기름종이에 싸서 부뚜막 밑 돌 틈에 넣었다. 며칠 뒤 함이 열린 채 마당에 굴러 있었다. 빈 함이었다.']] }
            : { cls: 'ng', beats: [['nar', '숨긴 자리가 너무 뻔했다. 장에 다녀온 사이 돌 틈이 비어 있었다.']], go: function* () { lose(); } } },
          { id: 'sell', t: '차라리 장터에 내다 판다', hint: i.money(PILL_PRICE[x.g] || 20), res: () => ({ beats: [['nar', '약방 주인은 환약을 코에 대 보고 값을 불렀다. 흥정은 길지 않았다. 품이 가벼워지자 담장 밖 발소리도 그쳤다.']], go: function* () { lose(); P.wealth += PILL_PRICE[x.g] || 20; } }) },
        ];
      } },
    { id: 'elder', title: '영약 소문', head: '어른의 청', main: 'el', w: c => (c.a.el ? 1 : 0),
      open: () => [['nar', '언젠가 {kid}에게 약함을 열어 보인 적이 있었다. 그게 탈이었다. {kid|이가} 여기저기 떠벌린 탓에, 내 품에 「{pill}」이 있다는 말이 집안 어른들 귀에까지 들어갔다.'], ['nar', '사흘 뒤 {el|이가} 찾아왔다. 아들이 몇 달째 피를 토한다고 했다.'], ['el', '', '그 약을 내 아들에게 다오. 이 은혜는 평생 잊지 않으마.']],
      opts: c => {
        const P = c.P, i = I(), x = c.a.x, el = c.a.el, lose = () => { const k = (P.pills || []).indexOf(x); if (k >= 0) P.pills.splice(k, 1); };
        return [
          { id: 'give', t: '약을 내준다', hint: '약은 사라지고 은혜가 남는다', res: () => ({ beats: [['nar', '함째 건넸다. {el|은는} 두 손으로 받아 들고 고개를 깊이 숙였다.'], ['nar', '한 달 뒤 {el}의 아들이 마당에 나와 앉아 있는 것을 보았다. 볕을 쬐고 있었다.']], go: function* () { lose(); i.meet(P, el, '은혜 입은 이'); el.bond = (el.bond || 0) + 30; } }) },
          { id: 'no', t: '내 목숨 줄이라며 거절한다', hint: '어른과 사이가 틀어진다', res: () => ({ cls: 'muted', beats: [['el', '{el|은는} 한참 나를 보다가 일어섰다.', '…그래. 네 것이니 네가 정해야지.'], ['nar', '그 뒤로 {el|은는} 집안 잔치에서 내 쪽을 보지 않았다.']], go: function* () { el.bond = (el.bond || 0) - 20; } }) },
          { id: 'doctor', t: '의원부터 불러 보자고 한다', hint: '약 없이 나을 병일지도 모른다', c: '지략', dc: 50, res: (c, ok) => ok
            ? { beats: [['nar', '읍내 의원을 데려갔다. 의원은 아들의 맥을 짚더니 영약을 쓸 병이 아니라고 했다. 탕약 몇 첩 값은 내가 냈다.'], ['el', '', '…네 덕이다. 약 이야기는 잊어라.']], go: function* () { P.wealth = Math.max(0, P.wealth - 10); el.bond = (el.bond || 0) + 10; } }
            : { cls: 'ng', beats: [['nar', '의원은 고개를 저었다. 영약이 아니면 어렵다고 했다.'], ['el', '{el|이가} 나를 돌아보았다.', '의원을 부른 건 약을 안 주려는 핑계였구나.']], go: function* () { el.bond = (el.bond || 0) - 15; } } },
        ];
      } },
  ],
};

// ───────── 앓는 해의 품속 약(원장 L-A319·L-I107) ─────────
// 독이 들었거나 크게 다쳤거나 큰 병을 앓는 해에, 품에 간직한 영약이 있으면 이때 쓸지 정한다. engine/life.js illPillYear
G.ACTS.px_ill_pill = {
  gap: 0, max: 3,
  ctx: (P, t) => {
    const a = t.arg; if (!a || !a.x) return null;
    const c = { a, cast: {}, label: { pill: a.x.n || '영약', ill: a.kind === 'poison' ? '독' : a.kind === 'wound' ? '상처' : (P.illYear || '병') } };
    if (a.kin) { c.cast.kin = a.kin; c.label.kin = a.kin.name; }
    return c;
  },
  happen: [
    { id: 'me', title: '품속의 약', head: '앓는 밤', main: null, w: () => 1,
      open: c => [['nar', c.a.kind === 'poison' ? '몸에 든 독이 빠지지 않는다. 밤마다 손끝이 저리고 입술이 검어진다.' : c.a.kind === 'wound' ? '상처가 아물지 않는다. 열이 오르내리고 자리에서 일어나기가 어렵다.' : '{ill}이 깊어졌다. 한 철을 누워 지내는 중이다.'], ['nar', '머리맡에 늘 두던 약함이 눈에 들어왔다. 함 안에는 「{pill}」이 있다. 아껴 둔 약이다.']],
      opts: c => {
        const P = c.P, i = I(), x = c.a.x, use = () => { const k = (P.pills || []).indexOf(x); if (k >= 0) P.pills.splice(k, 1); };
        const RANK = { 하품: 0, 중품: 1, 상품: 2, 극품: 3 }[x.g] || 0;
        const o = [
          { id: 'eat', t: '지금 삼킨다', hint: '아껴 둔 약을 쓴다', res: () => ({ beats: [['nar', '함을 열어 약을 삼켰다. 쓴맛 뒤로 뜨거운 기운이 배 속에서 번졌다.'], ['nar', c.a.kind === 'poison' ? '이튿날 아침 검은 땀이 이불을 적셨다. 저리던 손끝이 풀렸다.' : '사흘 뒤 열이 내렸다. 몸이 가벼워졌다.']], go: function* () {
            use(); P.pillYear = P.year;
            if (c.a.kind === 'poison') P.poison = null;
            if (c.a.kind === 'wound') { i.treatWound(P, 0.5 + RANK * 0.15); i.treatWound(P, 0.5); }
            else P.illYear = null;
            P.flags.illPillUsed = P.year;
            return null;
          } }) },
          { id: 'bear', t: '약은 아끼고 몸으로 버틴다', hint: '더 큰 고비를 위해 남긴다', c: '체력', dc: 55, res: (c, ok) => ok
            ? { beats: [['nar', '이를 악물고 한 철을 버텼다. 봄이 오자 일어나 앉을 수 있었다. 약함은 그대로 머리맡에 있다.']], go: function* () { if (c.a.kind === 'poison') P.poison = null; else if (c.a.kind !== 'wound') P.illYear = null; } }
            : { cls: 'ng', beats: [['nar', '버티는 사이 몸이 더 상했다. 일어나기는 했지만 예전 같지 않다.']], go: function* () { i.hurtMe(P, 1, { kind: '내상', why: '앓는 몸을 약 없이 버티다가' }); } } },
          { id: 'sell', t: '약을 팔아 이름난 의원을 부른다', hint: '약 대신 의원의 손을 빌린다', c: '지략', dc: 45, res: (c, ok) => ok
            ? { beats: [['nar', '약방에 약을 넘기고 그 돈으로 성 안의 의원을 불렀다. 의원은 침 몇 대와 탕약으로 고비를 넘겨 주었다.']], go: function* () { use(); if (c.a.kind === 'poison') P.poison = null; else if (c.a.kind === 'wound') i.treatWound(P, 0.5); else P.illYear = null; } }
            : { cls: 'ng', beats: [['nar', '약은 헐값에 넘어갔다. 불러온 의원은 맥만 짚고 고개를 저었다. 약도 돈도 남지 않았다.']], go: function* () { use(); } } },
        ];
        if (c.a.kin) o.push({ id: 'kin', t: '{kin}에게 먼저 주겠다고 한다', hint: '{kin}도 앓고 있다', res: () => ({ beats: [['nar', '{kin}도 같은 철에 앓고 있었다. 약은 {kin}에게 갔다.'], ['kin', '{kin|이가} 약을 받아 들고 한참 말이 없었다.', '…이 은혜를 어떻게 갚나.']], go: function* () { use(); c.a.kin.bond = (c.a.kin.bond || 0) + 25; } }) });
        return o;
      } },
  ],
};

// ───────── 돌아온 일(원장 L-A273·L-I114·L-I115) ─────────
// 몇 해 전에 저지른 무거운 일(밀고·횡령·청부 살인·밀수·독 쓰기·비급 훔치기)이 사람·장부·소문으로 돌아온다. engine/life.js sinYear
const SIN_FOE = { inform: '밀고당한 집의 아들', embezzle: '장부를 맞춰 보는 회계', hit: '죽은 이의 제자', smuggle: '염운사의 포두', poison: '독에 식구를 잃은 사람', book: '비급을 잃은 문파의 집법' };
G.ACTS.px_sin_return = {
  gap: 0, max: null,
  ctx: (P, t) => {
    const a = t.arg; if (!a || !a.s) return null;
    const i = I(), k = a.s.k, band = [Math.max(1, P.realm - 1), Math.min(7, P.realm + (k === 'hit' || k === 'book' ? 1 : 0))];
    const foe = i.makeNpc(P, SIN_FOE[k] || '낯선 사람', [0, 1], k === 'embezzle' || k === 'smuggle' ? {} : { band });
    if (k === 'inform' || k === 'hit' || k === 'poison') foe.age = Math.max(20, Math.min(foe.age || 30, P.age + 5));
    const art = k === 'book' ? (P.arts || []).slice().reverse().find(x => x.def && !(P.member && x.def.fid === P.member.fid) && i.gIdx(x.def.g) >= 1) : null;
    // 처음 보는 사람이라 이름 대신 처지로 부른다(통성명 전에는 이름을 쓰지 않는다)
    const FOE_W = { inform: '그 사내', embezzle: '회계', hit: '그 젊은이', smuggle: '포두', poison: '그 사람', book: '그 사람' };
    const c = { a, cast: { foe }, label: { foe: FOE_W[k] || '그 사람', tn: a.s.tn, dead: a.s.who || '그 사람', art: art ? art.def.n : '그 무공' } };
    c.art = art; c.k = k;
    return c;
  },
  happen: [
    { id: 'inform', title: '돌아온 일', head: '밀고당한 집', main: 'foe', w: c => (c.k === 'inform' ? 1 : 0),
      open: c => [['nar', '몇 해 전 {tn}에서 관아에 남의 이름을 넘긴 일이 있었다. 그 집은 그해 겨울에 흩어졌다.'], ['foe', '오늘 문 앞에 한 사람이 섰다. 자신이 그 집 아들이라고 했다.', '아버지는 옥에서 나오지 못했소. 누가 이름을 넘겼는지 알아내는 데 몇 해가 걸렸소.']],
      opts: c => { const P = c.P, i = I(), foe = c.cast.foe; return [
        { id: 'pay', t: '잘못을 인정하고 값을 치르겠다고 한다', hint: '돈으로 다 갚을 수 없는 일이다', res: () => ({ beats: [['nar', '가진 것의 많은 부분을 내놓았다. {foe|은는} 그것을 받지도 밀어내지도 않고 한참 보았다.'], ['foe', '', '돈은 받겠소. 용서는 하지 않소.']], go: function* () { P.wealth = Math.max(0, Math.round(P.wealth * 0.6)); i.repAdd && P.member && i.repAdd(P, P.member.fid, -3); foe.grudge = 1; } }) },
        { id: 'deny', t: '모르는 일이라고 잡아뗀다', hint: '말로 돌려보낸다', c: '화술', dc: 60, res: (c, ok) => ok
          ? { beats: [['nar', '이름을 넘긴 것은 다른 사람이라고, 나도 그 일로 관아에 불려 갔다고 말했다. {foe|은는} 끝내 반쯤 믿는 얼굴로 돌아갔다.'], ['nar', '그 뒤로도 가끔 저잣거리에서 그 얼굴이 나를 보고 있었다.']] }
          : { cls: 'ng', beats: [['foe', '{foe|이가} 품에서 종이 한 장을 꺼냈다. 관아 서리가 베껴 준 진술서였다. 내 이름이 적혀 있었다.', '이걸 보고도 모른다 하시오?']], go: function* () { const r = yield* i.fightAsk(P, foe, '밀고의 값', { lethal: true, forced: true, noAfter: true, anon: true }); if (!P.alive) return null; if (r && r.win) i.addFame(P, -20); return null; } } },
        { id: 'fight', t: '칼을 뽑아 돌려보낸다', hint: '원한은 더 깊어진다', res: () => ({ beats: [['nar', '말 대신 칼을 뽑았다.']], pre: '맞선다', go: function* () { const r = yield* i.fightAsk(P, foe, '밀고의 값', { lethal: false, forced: true, noAfter: true, anon: true }); if (!P.alive) return null; if (r && r.win) say(c, [['nar', '{foe|은는} 피를 닦으며 일어났다. "오늘은 내가 졌소. 다음에는 혼자 오지 않겠소."']], 'ng'); return null; } }) },
      ]; } },
    { id: 'embezzle', title: '돌아온 일', head: '맞지 않는 장부', main: 'foe', w: c => (c.k === 'embezzle' ? 1 : 0),
      open: c => [['nar', '몇 해 전 {tn}에서 맡은 것을 몰래 빼돌린 일이 있었다. 그때는 아무도 몰랐다.'], ['foe', '올해 {foe|이가} 묵은 장부를 처음부터 다시 맞춰 보기 시작했다. 사흘째 되는 날 그 사람이 나를 불렀다.', '이 해의 이 줄이 맞지 않소. 그때 이 일을 맡은 사람이 당신이더군.']],
      opts: c => { const P = c.P, i = I(), foe = c.cast.foe; return [
        { id: 'refill', t: '모자란 것을 조용히 채워 넣는다', hint: '돈이 든다', res: () => ({ beats: [['nar', '빼돌린 것보다 더 많이 채워 넣었다. {foe|은는} 장부의 그 줄에 먹을 다시 그었다.'], ['foe', '', '이번에는 덮겠소. 이 장부를 본 사람이 나 하나라서 다행인 줄 아시오.']], go: function* () { P.wealth = Math.max(0, P.wealth - Math.max(30, Math.round(P.wealth * 0.25))); foe.bond = (foe.bond || 0) - 10; } }) },
        { id: 'frame', t: '그때 같이 일한 사람에게 덮어씌운다', hint: '다른 사람이 벌을 받는다', c: '지략', dc: 55, res: (c, ok) => ok
          ? { cls: 'ng', beats: [['nar', '그때 함께 장부를 맡았던 사람의 이름을 댔다. 그 사람은 매를 맞고 쫓겨났다. 나는 그 사람과 다시 눈을 마주치지 않았다.']], go: function* () { P.align = Math.max(-100, P.align - 8); } }
          : { cls: 'ng', beats: [['foe', '{foe|은는} 웃지도 않았다.', '그 사람은 그해 내내 앓아누워 있었소. 장부에 손댈 수 없었지.'], ['nar', '빼돌린 일에 거짓말이 더해졌다. 소문은 빨랐다.']], go: function* () { P.align = Math.max(-100, P.align - 5); if (P.member && i.repAdd) i.repAdd(P, P.member.fid, -15); i.addFame(P, -30); } } },
        { id: 'confess', t: '스스로 털어놓는다', hint: '벌은 받되 거짓은 없다', res: () => ({ beats: [['nar', '윗사람 앞에 나가 그때 일을 다 말했다. 벌을 받았다. 맡은 일에서 물러났다.'], ['nar', '몇 해 뒤, 그때 장부를 맞춘 {foe|이가} 나를 다른 일에 추천했다. 털어놓은 사람은 다시 믿을 수 있다고 했다.']], go: function* () { P.wealth = Math.max(0, P.wealth - 20); if (P.member) P.member.rank = Math.max(0, (P.member.rank || 0) - 1); foe.bond = (foe.bond || 0) + 15; P.align = Math.min(100, P.align + 3); } }) },
      ]; } },
    { id: 'hit', title: '돌아온 일', head: '죽은 이의 제자', main: 'foe', w: c => (c.k === 'hit' ? 1 : 0),
      open: c => [['nar', '몇 해 전 {tn}에서 돈을 받고 사람 목숨을 거둔 일이 있었다.'], ['foe', '그 사람에게 제자가 있었다는 것은 몰랐다. {foe|이가} 객잔 앞에서 길을 막았다.', c.P.walks ? '사부님의 상처를 본 의원이 어느 무공인지 알아보았소. 그 무공을 쓰는 사람을 하나씩 찾아다니다 여기까지 왔소. 누가 돈을 냈는지도 말해 주시오.' : '사부님을 벤 칼이 누구 손에 있었는지 찾느라 몇 해를 떠돌았소. 누가 돈을 냈는지도 말해 주시오.']],
      opts: c => { const P = c.P, i = I(), foe = c.cast.foe; return [
        { id: 'duel', t: '생사결을 받아 준다', hint: '어느 한쪽은 여기서 끝난다', res: () => ({ beats: [['nar', '칼집에서 칼을 뽑았다. {foe|은는} 사부의 칼을 들고 있었다.']], pre: '생사결', go: function* () { const r = yield* i.fightAsk(P, foe, '사부의 원수', { lethal: true, forced: true, noAfter: true, anon: true }); if (!P.alive) return null; if (r && r.win) { P.align = Math.max(-100, P.align - 3); say(c, [['nar', '두 번째 무덤이 생겼다. 같은 손으로 판 무덤이다.']], 'ng'); } return null; } }) },
        { id: 'name', t: '돈을 낸 사람의 이름을 알려 준다', hint: '원한이 그쪽으로 간다', res: () => ({ beats: [['nar', '청부를 맡긴 사람의 이름을 말했다. {foe|은는} 한참 이를 악물었다.'], ['foe', '', '당신 목은 맡겨 두겠소. 그 사람이 먼저요.'], ['nar', '그해 겨울, 청부를 맡겼던 사람이 집에서 죽었다는 소식이 들렸다.']], go: function* () { P.align = Math.max(-100, P.align - 2); } }) },
        { id: 'run', t: '자리를 피해 그 고을을 떠난다', hint: '쫓김이 남는다', c: '경공', dc: 50, res: (c, ok) => ok
          ? { beats: [['nar', '밤길로 고을을 떠났다. 그 뒤로 가는 객잔마다 문간을 먼저 살피는 버릇이 생겼다.']], go: function* () { if (!i.hasTrait(P, '쫓기는 과거')) i.gainTrait(P, '쫓기는 과거', '죽은 이의 제자가 뒤를 쫓는다.'); } }
          : { cls: 'ng', beats: [['nar', '고을 어귀에서 따라잡혔다.']], go: function* () { const r = yield* i.fightAsk(P, foe, '사부의 원수', { lethal: true, forced: true, noAfter: true, anon: true }); return null; } } },
      ]; } },
    { id: 'smuggle', title: '돌아온 일', head: '염운사의 포두', main: 'foe', w: c => (c.k === 'smuggle' ? 1 : 0),
      open: c => [['nar', '몇 해 전 {tn}에서 금령을 어기고 소금 짐을 실어 나른 일이 있었다. 그때 같이 배를 탔던 뱃사람 하나가 올봄 관아에 잡혔다.'], ['foe', '{foe|이가} 포졸 둘을 데리고 찾아왔다.', '그 뱃사람이 이름을 몇 댔소. 그 가운데 하나가 당신이오. 관아까지 같이 가 줘야겠소.']],
      opts: c => { const P = c.P, i = I(), foe = c.cast.foe; return [
        { id: 'bribe', t: '은자를 쥐여 주고 돌려보낸다', hint: '돈이 들고 약점이 남는다', res: () => ({ beats: [['nar', '소매 속으로 은자 꾸러미를 넣었다. {foe|은는} 무게를 가늠하고 고개를 끄덕였다.'], ['foe', '', '그 이름은 내가 못 들은 것으로 하겠소. 다음 해에도 이맘때 들르겠소.']], go: function* () { P.wealth = Math.max(0, P.wealth - Math.max(40, Math.round(P.wealth * 0.2))); P.flags.smuggleBribe = P.year; } }) },
        { id: 'sell', t: '함께한 다른 사람들의 이름을 댄다', hint: '나는 빠지고 남이 잡힌다', res: () => ({ cls: 'ng', beats: [['nar', '아는 이름을 다 댔다. 포두는 받아 적고 돌아갔다. 그 이름들 가운데 둘이 그해에 목이 달아났다.'], ['nar', '강가의 뱃사람들은 그 뒤로 내 배에 짐을 싣지 않았다.']], go: function* () { P.align = Math.max(-100, P.align - 6); i.addFame(P, -20); } }) },
        { id: 'go', t: '관아에 가서 죄를 받는다', hint: '옥살이를 한다', res: () => ({ cls: 'ng', beats: [['nar', '포졸을 따라 관아로 갔다. 죄는 가볍지 않았다.']], go: function* () { yield* i.applyFx(P, ['jail:1'], null, { n: '금령을 어긴 소금배' }); } }) },
        { id: 'flee', t: '포졸을 밀치고 달아난다', hint: '수배가 붙는다', c: '경공', dc: 45, res: (c, ok) => ok
          ? { cls: 'ng', beats: [['nar', '담을 넘어 달아났다. 이튿날 고을 어귀에 내 얼굴이 그려진 방이 붙었다.']], go: function* () { yield* i.applyFx(P, ['wanted'], null, { n: '밀수와 도주' }); } }
          : { cls: 'ng', beats: [['nar', '포졸에게 붙잡혔다. 달아나려 한 죄까지 더해졌다.']], go: function* () { yield* i.applyFx(P, ['jail:2'], null, { n: '밀수와 도주' }); } } },
      ]; } },
    { id: 'poison', title: '돌아온 일', head: '독의 소문', main: 'foe', w: c => (c.k === 'poison' ? 1 : 0),
      open: c => [['nar', '몇 해 전 {tn}에서 독을 쓴 일이 있었다. 그때 그 자리에 있던 구경꾼들이 본 것을 말하고 다녔다. 그 독에 죄 없는 사람도 다쳤다는 말이 함께 돌았다.'], ['foe', '{foe|이가} 찾아왔다. 눈이 붉었다.', '내 식구가 그날 그 물을 마셨소. 당신이 쓴 독이라고 다들 그럽디다.']],
      opts: c => { const P = c.P, i = I(), foe = c.cast.foe; return [
        { id: 'cure', t: '해독약을 구해 다친 집들을 돈다', hint: '돈과 시간이 든다', c: '지략', dc: 45, res: (c, ok) => ok
          ? { beats: [['nar', '약방을 돌아 해독약을 구했다. 다친 집마다 찾아가 약을 놓고 머리를 숙였다. {foe}의 식구는 살아났다.'], ['foe', '', '…내 식구를 살린 것도 당신이고 다치게 한 것도 당신이오. 어느 쪽으로 기억해야 할지 모르겠소.']], go: function* () { P.wealth = Math.max(0, P.wealth - 30); P.align = Math.min(100, P.align + 4); foe.bond = (foe.bond || 0) + 10; } }
          : { cls: 'ng', beats: [['nar', '해독약을 구했지만 늦었다. {foe}의 식구는 그 겨울을 넘기지 못했다.']], go: function* () { P.wealth = Math.max(0, P.wealth - 30); foe.grudge = 1; } } },
        { id: 'ignore', t: '독은 쓰는 쪽이 강한 것이라며 돌려보낸다', hint: '독으로 이름이 난다', res: () => ({ cls: 'ng', beats: [['nar', '{foe|은는} 아무 말 없이 돌아갔다. 그 뒤로 고을 사람들은 내가 지나가면 우물 뚜껑을 덮었다.'], ['nar', '강호에서는 나를 두고 독을 쓰는 손이라고들 했다.']], go: function* () { yield* i.applyFx(P, ['infamy+30'], null, {}); P.align = Math.max(-100, P.align - 5); } }) },
        { id: 'teller', t: '소문을 낸 구경꾼을 찾아 입을 막는다', hint: '일이 더 커질 수 있다', c: '수읽기', dc: 55, res: (c, ok) => ok
          ? { cls: 'ng', beats: [['nar', '소문의 시작은 그날 찻집에 있던 장사치였다. 그 사람은 돈을 받고 고을을 떠났다. 소문은 줄었지만 {foe}의 눈은 그대로였다.']], go: function* () { P.wealth = Math.max(0, P.wealth - 15); } }
          : { cls: 'ng', beats: [['nar', '구경꾼을 찾아다니는 것 자체가 소문이 되었다. 관아에서 사람이 나왔다.']], go: function* () { yield* i.applyFx(P, ['wanted'], null, { n: '독을 쓴 일' }); } } },
      ]; } },
    { id: 'book', title: '돌아온 일', head: '알아본 초식', main: 'foe', w: c => (c.k === 'book' ? 1 : 0),
      open: c => [['nar', '몇 해 전 {tn}에서 남의 비급을 몰래 손에 넣은 일이 있었다. 거기서 익힌 {art}을 오늘 남들 앞에서 썼다.'], ['foe', '구경꾼 틈에서 한 사람이 나섰다. {foe|이가} 내 손을 가리켰다.', '방금 그 초식은 우리 문의 것이오. 밖으로 나간 적이 없는 초식이오. 어디서 배웠소?']],
      opts: c => { const P = c.P, i = I(), foe = c.cast.foe, art = c.art; return [
        { id: 'return', t: '베낀 책을 돌려주고 사죄한다', hint: '그 무공은 더 쓰지 않겠다고 맹세한다', res: () => ({ beats: [['nar', '숨겨 둔 책을 꺼내 두 손으로 내밀었다. 다시는 그 초식을 쓰지 않겠다고 맹세했다.'], ['foe', '{foe|은는} 책장을 넘겨 보고 고개를 끄덕였다.', '돌려준 사람을 벨 수는 없지. 그 맹세는 우리 문에서 지켜보겠소.']], go: function* () { if (art) { const k = P.arts.indexOf(art); if (k >= 0) P.arts.splice(k, 1); } P.align = Math.min(100, P.align + 3); } }) },
        { id: 'lie', t: '떠돌이 고수에게 배웠다고 둘러댄다', hint: '말로 넘긴다', c: '화술', dc: 60, res: (c, ok) => ok
          ? { beats: [['nar', '이름도 모르는 떠돌이에게 배웠다고 했다. {foe|은는} 의심을 다 거두지는 않았지만 돌아갔다.'], ['nar', '그 뒤로 그 초식은 사람 많은 데서 쓰지 않았다.']] }
          : { cls: 'ng', beats: [['foe', '', '그 떠돌이 이름을 대 보시오. 못 대겠지. 그 책은 우리 서고에서 없어졌소.'], ['nar', '그 문파의 장부에 내 이름이 올랐다.']], go: function* () { const f = P.flags.bookFrom; if (i.repAdd && f) i.repAdd(P, f, -30); i.addFame(P, -20); const r = yield* i.fightAsk(P, foe, '훔친 초식', { lethal: false, forced: true, noAfter: true, anon: true }); return null; } } },
        { id: 'fight', t: '배운 것은 내 것이라며 맞선다', hint: '그 문파와 원수가 된다', res: () => ({ beats: [['nar', '"배운 것은 몸에 있소. 가져갈 수 있으면 가져가 보시오."']], pre: '맞선다', go: function* () { const r = yield* i.fightAsk(P, foe, '훔친 초식', { lethal: true, forced: true, noAfter: true, anon: true }); if (!P.alive) return null; i.addFame(P, -10); return null; } }) },
      ]; } },
  ],
};

// ───────── 산문 안의 도둑(원장 L-I071) ─────────
// 약재 장부가 비고, 장경각 책이 없어지고, 끝내 외문 제자 하나가 누명을 쓴다. 세 해에 걸친 한 줄기다. 도둑은 처음부터 같은 사람이고,
// 앞의 두 해에 모은 단서가 셋째 해의 길을 연다. 까닭: 장부를 맡은 사형의 노모가 오래 앓아 약값 빚을 졌고, 빚쟁이가 약재와 책을 요구했다. engine/life.js thiefYear
G.ACTS.px_inner_thief = {
  gap: 0, max: 3,
  ctx: (P, t) => {
    const a = t.arg; if (!a || !a.th || !a.th.cul) return null;
    const c = { a, th: a.th, cast: { cul: a.th.cul }, label: { cul: a.th.cul.name, kid: a.th.kid ? a.th.kid.name : '외문 제자', sect: a.f.n } };
    if (a.th.kid) c.cast.kid = a.th.kid;
    return c;
  },
  happen: [
    { id: 'herb', title: '맞지 않는 장부', head: '약재 창고', main: 'cul', w: c => (c.th.step === 1 ? 1 : 0),
      open: c => [['nar', '약재 창고의 장부가 맞지 않는다. 귀한 약재 몇 근이 빈다. 장로들은 외문 제자들을 의심하기 시작했다.'], ['cul', '장부를 맡은 {cul|이가} 나를 불렀다. 눈 밑이 검었다.', '장부 맞추는 걸 좀 도와주게. 내가 맡은 장부에서 빈 것이 나왔으니 내 목이 먼저 날아가게 생겼네.']],
      opts: c => { const P = c.P, th = c.th; return [
        { id: 'audit', t: '장부를 처음부터 꼼꼼히 맞춘다', hint: '빈 날짜를 찾는다', c: '지략', dc: 50, res: (c, ok) => ok
          ? { beats: [['nar', '사흘 밤을 장부와 씨름했다. 약재가 빈 날을 모아 보니 모두 같은 사람이 창고 당번을 선 날이었다. {cul} 자신이었다.'], ['nar', '그 말은 아직 아무에게도 하지 않았다. {cul|은는} 장부를 덮으며 고맙다고만 했다.']], go: function* () { th.clue = (th.clue || 0) + 1; th.saw = 'duty'; } }
          : { beats: [['nar', '장부는 끝내 맞지 않았다. 빈 약재는 쥐가 먹은 것으로 적혔다. {cul|은는} 한숨을 쉬었다.']] } },
        { id: 'blame', t: '외문 제자들이 수상하다는 말에 맞장구친다', hint: '의심이 아래로 간다', res: () => ({ cls: 'ng', beats: [['nar', '장로 앞에서 외문 제자들 이야기를 꺼냈다. 그날부터 외문 제자들의 짐을 뒤지기 시작했다. {cul|은는} 그 뒤로 내 눈을 피했다.']], go: function* () { th.blamed = 1; P.align = Math.max(-100, P.align - 2); } }) },
        { id: 'away', t: '내 일이 아니라며 빠진다', hint: '', res: () => ({ beats: [['nar', '바쁘다고 둘러댔다. {cul|은는} 혼자 창고 등불을 밤늦게까지 켜 두었다.']] }) },
      ]; } },
    { id: 'book', title: '또 한 권', head: '장경각', main: 'cul', w: c => (c.th.step === 2 ? 1 : 0),
      open: c => [['nar', '"또 한 권 없어졌다더라." 저녁 공양 때 사형제들이 수군거렸다. 이번에는 약재가 아니라 장경각의 책이다. 밤 순찰이 늘었고, 장경각 열쇠를 빌린 사람의 이름을 적기 시작했다.'], ['nar', '{cul|은는} 요즘 부쩍 말랐다. 공양 때 밥을 반도 먹지 않았다.']],
      opts: c => { const P = c.P, th = c.th; return [
        { id: 'patrol', t: '밤 순찰을 자원한다', hint: '담을 넘는 그림자를 본다', c: '수읽기', dc: 55, res: (c, ok) => ok
          ? { beats: [['nar', '자정 무렵 장경각 뒤 담장에서 그림자 하나가 넘어갔다. 쫓지는 않았다. 달빛에 그 사람이 왼쪽 다리를 조금 끄는 것이 보였다.'], ['nar', '이튿날 아침 {cul|이가} 왼쪽 발목을 감싸고 있었다. 계단에서 삐었다고 했다.']], go: function* () { th.clue = (th.clue || 0) + 1; th.saw2 = 'limp'; } }
          : { beats: [['nar', '사흘 밤을 돌았지만 아무것도 보지 못했다. 나흘째 되는 날 아침, 또 한 권이 없어졌다는 말이 돌았다.']] } },
        { id: 'keys', t: '장경각 열쇠 기록을 몰래 살핀다', hint: '누가 언제 열쇠를 빌렸나', c: '학식', dc: 50, res: (c, ok) => ok
          ? { beats: [['nar', '열쇠 기록에는 책이 없어진 전날마다 {cul}의 이름이 있었다. 약재 창고 열쇠를 반납하러 가는 길에 함께 빌렸다고 적혀 있었다.']], go: function* () { th.clue = (th.clue || 0) + 1; th.saw2 = 'keys'; } }
          : { cls: 'ng', beats: [['nar', '기록을 넘기다 장경각을 지키는 노승에게 들켰다. "네가 왜 이걸 보느냐." 그날 밤 내 이름도 의심받는 사람 명단에 올랐다.']], go: function* () { th.suspect = 1; } } },
        { id: 'ask', t: '{cul}에게 요즘 무슨 일이 있냐고 묻는다', hint: '', c: '성품', dc: 50, res: (c, ok) => ok
          ? { beats: [['cul', '{cul|은는} 한참 말이 없다가 입을 열었다.', '고향의 노모가 여러 해 앓으셨네. 약값으로 진 빚이 이자에 이자가 붙었어. …더는 묻지 말게.'], ['nar', '그가 무엇을 숨기는지 반쯤은 알 것 같았다.']], go: function* () { th.clue = (th.clue || 0) + 1; th.why = 1; c.th.cul.bond = (c.th.cul.bond || 0) + 5; } }
          : { beats: [['cul', '', '아무 일 없네. 자네나 조심하게. 요즘 장로들 눈이 날카로워.']] } },
      ]; } },
    { id: 'frame', title: '누명', head: '계율당 앞', main: 'kid', w: c => (c.th.step === 3 ? 1 : 0),
      open: c => [['nar', c.th.blamed ? '결국 외문 제자 하나가 붙잡혔다. 내가 장로 앞에서 꺼낸 말이 그쪽으로 눈을 돌린 탓도 있었다.' : '결국 외문 제자 하나가 붙잡혔다.'], ['kid', '{kid|이가} 묶인 채 계율당 앞에 꿇어앉아 있었다. 그의 짐에서 장경각 책장 몇 장이 나왔다고 한다.', '저는 아닙니다. 그 책장은 어젯밤 누가 제 이불 밑에 넣은 겁니다!'], ['nar', '계율당은 내일 파문을 정한다. 장부를 맡은 {cul|은는} 멀찍이 서서 땅만 보고 있었다.']],
      opts: c => { const P = c.P, i = I(), th = c.th, cul = th.cul, kid = th.kid, f = c.a.f;
        const out = (how) => { cul.gone = 1; cul.fate = how; };
        const o = [];
        if ((th.clue || 0) >= 2) o.push({ id: 'expose', t: '모은 단서를 들고 계율당에 들어간다', hint: '진짜 도둑을 밝힌다', res: () => ({ beats: [['nar', `장부의 빈 날짜${th.saw2 === 'keys' ? ', 열쇠 기록' : th.saw2 === 'limp' ? ', 담을 넘던 그림자의 절뚝이는 다리' : ''}를 차례로 말했다. 장로들의 눈이 {cul}에게로 갔다.`], ['cul', '{cul|은는} 무릎을 꿇었다.', '…제가 했습니다. 빚쟁이가 약재를 요구했고, 그다음엔 책을 요구했습니다. 노모 약값이었습니다.'], ['nar', '{kid|은는} 풀려났다. {cul|은는} 그날로 산문에서 쫓겨났다. 떠나는 날 아무도 배웅하지 않았다.']], go: function* () { out('파문'); kid.bond = (kid.bond || 0) + 30; i.addFame(P, 40); if (i.repAdd) i.repAdd(P, f.id, 8); } }) });
        if ((th.clue || 0) >= 1) o.push({ id: 'confess', t: '{cul}을 먼저 찾아가 스스로 털어놓게 한다', hint: '벌은 가벼워질 수 있다', c: '성품', dc: th.why ? 40 : 55, res: (c, ok) => ok
          ? { beats: [['nar', '그 밤 {cul}의 방문을 두드렸다. 아는 것을 다 말했다. {cul|은는} 오래 울었다.'], ['nar', '이튿날 아침 {cul|이가} 스스로 계율당에 들어갔다. 장로들은 노모의 병을 듣고 파문 대신 면벽 세 해를 내렸다. 빚은 사문이 대신 갚고 그의 몫에서 덜기로 했다. {kid|은는} 풀려났다.']], go: function* () { cul.bond = (cul.bond || 0) + 40; kid.bond = (kid.bond || 0) + 20; P.align = Math.min(100, P.align + 3); cul.wall = P.year; } }
          : { cls: 'ng', beats: [['cul', '{cul|은는} 문을 열지 않았다. 문 너머에서 목소리만 들렸다.', '자네가 무엇을 아는지 모르지만, 나는 할 말이 없네.'], ['nar', '이튿날 {kid|은는} 파문되었다. {cul|은는} 그날 밤 산문을 넘어 사라졌다.']], go: function* () { out('도주'); kid.gone = 1; } } });
        o.push({ id: 'speak', t: '{kid}의 편을 들어 다시 조사하자고 한다', hint: (th.clue || 0) ? '아는 것은 말하지 않고 조사만 청한다' : '단서 없이 말로만', c: '화술', dc: (th.clue || 0) ? 50 : 65, res: (c, ok) => ok
          ? { beats: [['nar', '책장이 이불 밑에 있었다면 넣은 사람도 있을 것이라고, 날짜를 다시 맞춰 보자고 했다. 장로들이 파문을 미루었다. 사흘 뒤 {cul|이가} 산문에서 사라졌다. 그의 방에 빚 문서가 쌓여 있었다.']], go: function* () { out('도주'); kid.bond = (kid.bond || 0) + 20; } }
          : { cls: 'ng', beats: [['nar', '장로 하나가 물었다. "그럼 누가 했단 말이냐." 대답하지 못했다. {kid|은는} 파문되었다.']], go: function* () { kid.gone = 1; } } });
        o.push({ id: 'silent', t: '입을 다문다', hint: '', res: () => ({ cls: 'ng', beats: [['nar', '{kid|은는} 파문되었다. 산문을 내려가며 한 번 뒤를 돌아보았다.'], ['nar', '그 뒤로 약재도 책도 더는 없어지지 않았다. {cul|은는} 그해 겨울 나에게 아무 말 없이 술 한 병을 놓고 갔다.']], go: function* () { kid.gone = 1; th.silent = 1; P.align = Math.max(-100, P.align - 3); } }) });
        return o.slice(0, 4);
      } },
  ],
};

// ───────── 스승의 내력(원장 L-I117) ─────────
// 문파 밖에서 만난 스승의 지난날이 세 해에 걸쳐 단서로 쌓인다: 갈아 없앤 칼자루 문양 → 밤의 위패 → 옛 사문 사람의 방문.
// 스승은 옛 사문에서 사형을 죽였다는 누명을 쓰고 추살령을 받아 떠돌았다. 뒤에 추살령 장면이 와도 까닭을 안다. engine/life.js masterPastYear
G.ACTS.px_master_past = {
  gap: 0, max: 3,
  ctx: (P, t) => {
    const a = t.arg; if (!a || !a.m || !a.st) return null;
    const c = { a, st: a.st, cast: { m: a.m }, label: { m: a.m.name, old: a.st.old, dead: a.st.dead } };
    if (a.vis) { c.cast.vis = a.vis; c.label.vis = '그 사람'; }
    return c;
  },
  happen: [
    { id: 'hilt', title: '스승의 내력', head: '갈아 없앤 문양', main: 'm', w: c => (c.st.step === 1 ? 1 : 0),
      open: c => [['nar', '스승의 칼을 닦다가 칼자루 끝을 보았다. 무언가 새겨져 있던 자리를 일부러 갈아 없앤 자국이 있었다. 문파의 표식이 들어가는 자리다.']],
      opts: c => { const P = c.P, st = c.st, m = c.a.m; return [
        { id: 'ask', t: '스승에게 그 자국을 묻는다', hint: '', c: '성품', dc: 55, res: (c, ok) => ok
          ? { beats: [['m', '{m|은는} 칼을 받아 들고 한참 자국을 쓸었다.', '…예전에 몸담았던 곳의 표식이다. 그곳은 이제 나를 사람으로 치지 않는다. 더 묻지 마라.']], go: function* () { st.know = (st.know || 0) + 1; m.bond = (m.bond || 0) + 5; } }
          : { beats: [['m', '', '칼은 닦으라고 준 것이지 들여다보라고 준 것이 아니다.'], ['nar', '{m|은는} 그날 저녁 말이 없었다.']], go: function* () { m.bond = (m.bond || 0) - 3; } } },
        { id: 'rub', t: '몰래 종이를 대고 자국을 떠 둔다', hint: '남은 획을 본다', c: '정교', dc: 50, res: (c, ok) => ok
          ? { beats: [['nar', '먹을 묻혀 얇은 종이에 떴다. 갈린 자리 아래로 획 몇 개가 남아 있었다. 장터의 늙은 서생에게 보이자 {old}의 표식 같다고 했다.']], go: function* () { st.know = (st.know || 0) + 1; st.sawOld = 1; } }
          : { beats: [['nar', '종이가 찢어졌다. 남은 것은 알아볼 수 없는 먹 자국뿐이었다.']] } },
        { id: 'leave', t: '보지 못한 것으로 한다', hint: '', res: () => ({ beats: [['nar', '칼을 다시 칼집에 넣었다. 스승이 말하지 않는 일은 묻지 않기로 했다.']], go: function* () { m.bond = (m.bond || 0) + 2; } }) },
      ]; } },
    { id: 'tablet', title: '스승의 내력', head: '밤의 위패', main: 'm', w: c => (c.st.step === 2 ? 1 : 0),
      open: c => [['nar', '한밤에 깨어 보니 스승의 방에 불이 켜져 있었다. 문틈으로 보니 스승이 작은 위패 앞에 술을 따르고 있었다. 위패에 이름 하나가 적혀 있었다. 「{dead}」.'], ['m', '{m|이가} 낮게 중얼거렸다.', '사형. 올해도 못 갔소. 그 일은 아직 아무도 모르오.']],
      opts: c => { const P = c.P, st = c.st, m = c.a.m; return [
        { id: 'join', t: '들어가 함께 절을 올린다', hint: '스승이 무엇을 말할지 모른다', c: '성품', dc: 45, res: (c, ok) => ok
          ? { beats: [['m', '{m|은는} 놀랐지만 나를 내쫓지 않았다. 함께 절을 올린 뒤 술잔을 내밀었다.', '{dead|은는} 내 사형이었다. {old}에서 함께 자랐지. 누가 사형을 죽였고, 그 칼이 내 칼이라고들 했다. 나는 그 밤 그 자리에 없었다. 믿어 주는 사람이 없어 산문을 넘었다.'], ['nar', '그 뒤로 {old|은는} 스승에게 추살령을 내렸다고 했다.']], go: function* () { st.know = (st.know || 0) + 2; st.told = 1; m.bond = (m.bond || 0) + 15; } }
          : { beats: [['m', '', '나가 있거라.'], ['nar', '문이 닫혔다. 그 밤 스승의 방 불은 새벽까지 꺼지지 않았다.']] } },
        { id: 'ask', t: '다음 날 장터에서 그 이름을 수소문한다', hint: '', c: '수읽기', dc: 50, res: (c, ok) => ok
          ? { beats: [['nar', '객잔의 늙은 표사가 그 이름을 알았다. {old}의 대제자였는데 스무 해쯤 전에 산문 안에서 칼에 맞아 죽었다고 했다. 범인으로 몰린 사제는 달아났고, {old|은는} 그 사제에게 추살령을 내렸다고 했다.'], ['nar', '그 사제가 누구인지는 묻지 않아도 알 것 같았다.']], go: function* () { st.know = (st.know || 0) + 1; } }
          : { beats: [['nar', '아무도 그 이름을 몰랐다. 아니면 아는 척하지 않았다.']] } },
        { id: 'away', t: '문 앞을 조용히 떠난다', hint: '', res: () => ({ beats: [['nar', '잠자리로 돌아갔다. 위패의 이름이 눈앞에서 지워지지 않았다.']] }) },
      ]; } },
    { id: 'visit', title: '스승의 내력', head: '옛 사문의 사람', main: 'vis', w: c => (c.st.step === 3 ? 1 : 0),
      open: c => [['nar', '{old}의 옷을 입은 사람이 스승을 찾아왔다. 스승보다 나이가 조금 많아 보였다. 칼은 뽑지 않았다.'], ['vis', '그 사람이 스승을 보고 말했다.', '추살령은 아직 살아 있다. 장문께서 돌아가시기 전에 거두지 않으면 젊은 것들이 칼을 들고 올 거다. 같이 가서 그날 일을 다시 말해 다오.'], ['m', '{m|은는} 대답하지 않았다.', '']],
      opts: c => { const P = c.P, i = I(), st = c.st, m = c.a.m, vis = c.a.vis; return [
        { id: 'go', t: '스승에게 함께 가자고 한다', hint: '누명을 벗길 수도, 그 자리에서 죽을 수도 있다', c: '화술', dc: st.told ? 45 : 60, res: (c, ok) => ok
          ? { beats: [['nar', '{m|은는} 나를 오래 보다가 고개를 끄덕였다. 석 달 뒤 {old}의 산문에서 그날 밤 일이 다시 따져졌다. 사형을 죽인 칼은 다른 사람의 것이었다. 그 사람은 이미 늙어 죽고 없었다.'], ['nar', '추살령이 거두어졌다. 스승은 산문에 들어가 사형의 무덤에 처음으로 절을 올렸다.']], go: function* () { st.done = 'cleared'; m.bond = (m.bond || 0) + 25; i.addFame(P, 60); } }
          : { beats: [['m', '', '나는 가지 않는다. 스무 해 동안 아무도 묻지 않던 일을 이제 와서 왜 묻느냐.'], ['nar', '{vis|은는} 한숨을 쉬고 돌아갔다. 떠나며 나에게만 말했다. "네 스승을 지켜라. 오는 자들은 말을 듣지 않는다."']], go: function* () { st.done = 'hunted'; } } },
        { id: 'guard', t: '스승 곁에 서서 그 사람을 돌려보낸다', hint: '', res: () => ({ beats: [['nar', '"스승님은 가지 않으십니다." 내가 앞에 섰다. {vis|은는} 나와 스승을 번갈아 보았다.'], ['vis', '', '제자가 있었구나. …그럼 너도 조심해라. 추살령은 제자까지 묻지는 않지만, 칼끝은 가리지 않는다.']], go: function* () { st.done = 'hunted'; m.bond = (m.bond || 0) + 10; } }) },
        { id: 'truth', t: '그 사람에게 그날 일을 묻는다', hint: '스승이 말하지 않은 쪽을 듣는다', c: '수읽기', dc: 50, res: (c, ok) => ok
          ? { beats: [['vis', '그 사람은 한참 망설이다 말했다.', '그날 밤 네 스승은 산 아래 마을에 있었다. 나도 안다. 그때 그 말을 하지 못한 게 나다.'], ['nar', '스승은 등을 돌린 채 아무 말도 하지 않았다. 그 사람은 장문께 그 말을 전하겠다며 돌아갔다.']], go: function* () { st.done = 'witness'; st.know = (st.know || 0) + 2; } }
          : { beats: [['vis', '', '그건 네 스승에게 물어라.']], go: function* () { st.done = 'hunted'; } } },
      ]; } },
  ],
};

// ───────── 쌍검의 사이 해(원장 L-A313) ─────────
// 사제가 마교의 책을 본 해(제2장)와 피 묻은 산문(제3장) 사이: 몸에 드러나는 기미. 산문 일(제3장) 뒤 추살령(제4장) 전: 사문이 나에게 묻는 책임과, 교가 보낸 사람.
// 고른 것은 S.flags에 남는다(pulse: 맥을 짚어 마공의 결을 앎, warned: 스승께 미리 알림, owned: 사문 앞에서 내 탓이라 함, letter: 사제의 편지를 받음, sold: 교에 사제의 옛 버릇을 팖)
G.ACTS.px_twin_mid = {
  gap: 0, max: 3,
  ctx: (P, t) => {
    const a = t.arg; if (!a || !a.S) return null; const S = a.S, j = S.cast.사제, m = S.cast.스승; if (!j) return null;
    const c = { S, F: S.flags = S.flags || {}, cast: { j }, label: { j: j.name } };
    if (m) { c.cast.m = m; c.label.m = m.name; }
    if (a.ch && a.ch.id === 'c4') { if (!S.mid.sect) c.want = 'sect'; else c.want = 'cult';
      if (c.want === 'cult') { const v = makeNpcSafe(P, '교에서 온 사내'); if (v) { c.cast.v = v; c.label.v = '교에서 온 사내'; } } }
    else c.want = 'sign';
    return c;
  },
  happen: [
    { id: 'sign', title: '쌍검', head: '사제의 기미', main: 'j', w: c => (c.want === 'sign' ? 1 : 0),
      open: c => [c.F.hid ? ['nar', '그해 겨울, {j}의 손은 늘 차가웠다. 밤마다 그의 방에서 운기하는 숨소리가 들렸다. 사부님께 배운 호흡이 아니었다. 아침 수련 때 그의 눈가가 벌겋게 물들어 있었다.']
        : ['nar', '책은 없어졌는데 {j}는 그 뒤로 나를 피했다. 장작더미를 옮기다 그 밑에서 접힌 종이 몇 장을 찾았다. 그 책을 베껴 둔 것이었다. 먹이 아직 새것이었다.'],
        ['j', '{j|이가} 목검을 휘두르다 멈추고 웃었다.', '사형, 요즘은 사형 칼이 느리게 보여.']],
      opts: c => { const P = c.P, F = c.F, S = c.S, j = c.cast.j; return [
        { id: 'pulse', t: '대련을 핑계로 {j}의 손목을 잡아 맥을 짚는다', hint: '그 기운의 결을 안다', c: '이해', dc: 55, res: (c, ok) => ok
          ? { beats: [['nar', '손목을 잡자 {j}의 맥이 거꾸로 뛰었다. 기운이 단전에서 올라오는 것이 아니라 심장에서 내려가고 있었다. 사부님 서고에서 본 적이 있다. 피를 먼저 태워 힘을 얻는 길이다. 오래 가면 심맥이 탄다.'], ['j', '{j|은는} 손을 뿌리쳤다.', '사형은 걱정이 너무 많아.']], go: function* () { F.pulse = true; S.mid.sign = 1; } }
          : { beats: [['nar', '손목을 잡기도 전에 {j|이가} 몸을 뺐다. 전에 없이 빨랐다.'], ['j', '', '어딜 잡아. 대련이면 칼로 해.']], go: function* () { S.mid.sign = 1; } } },
        { id: 'warn', t: '사부님께 지금 본 것을 말씀드린다', hint: '사제도 눈치챈다', res: () => ({ beats: [['m', '{m|은는} 오래 말이 없었다.', '알았다. 내가 지켜보마. 너는 아무 일도 없던 것처럼 대하거라.'], ['nar', '그 뒤로 {m|이가} {j}의 처소 앞을 지나는 일이 잦아졌다. 사제도 그걸 알았다. 나와 눈이 마주치면 웃었는데, 웃음이 전과 달랐다.']], go: function* () { F.warned = true; S.mid.sign = 1; if (c.cast.m) c.cast.m.bond = (c.cast.m.bond || 0) + 5; j.bond = (j.bond || 0) - 10; } }) },
        { id: 'stay', t: '말하지 않고 밤 수련을 같이 한다', hint: '곁에 있으면 멈출지도 모른다', c: '성품', dc: 50, res: (c, ok) => ok
          ? { beats: [['nar', '밤마다 {j}의 방 앞에서 목검을 휘둘렀다. 사흘째 되는 밤 {j|이가} 나와서 옆에 섰다. 그날은 그 호흡을 하지 않았다.'], ['j', '', '사형이 있으면 그거 못 하겠어. 숨소리가 들려서.']], go: function* () { F.stayed = true; S.mid.sign = 1; j.bond = (j.bond || 0) + 10; } }
          : { beats: [['nar', '내가 방 앞에 서자 {j}의 방 불이 꺼졌다. 이튿날 밤에는 그가 산 뒤편으로 나가는 발소리가 들렸다.']], go: function* () { S.mid.sign = 1; } } },
      ]; } },
    { id: 'sect', title: '쌍검', head: '사문의 추궁', main: 'm', w: c => (c.want === 'sect' ? 1 : 0),
      open: c => [['nar', c.F.sheltered ? '산문의 시신 셋을 두고 문중 어른들이 모였다. 그 밤 {j|을를} 업고 내려간 사람이 있다는 말이 돌았다. 모두가 나를 보았다.' : '산문의 시신 셋을 두고 문중 어른들이 모였다. {j|이가} 달아난 밤, 그 곁에 가장 가까이 있던 것은 나였다.'],
        ['m', '{m|이가} 어른들 앞에서 나에게 물었다.', c.F.warned ? '너는 미리 나에게 말했다. 그래도 막지 못한 것은 내 탓이다. 그러니 이 자리에서 아는 것을 다 말해라.' : '너는 알고 있었느냐.']],
      opts: c => { const P = c.P, F = c.F, S = c.S, m = c.cast.m; return [
        { id: 'own', t: '알고도 덮었다고 내 탓으로 받는다', hint: '벌을 받는다', res: () => ({ beats: [['nar', '"알고 있었습니다. 덮어 준 것은 저입니다." 어른 하나가 혀를 찼다. 나는 석 달 동안 석실에서 벽을 보았다.'], ['m', '석실 문이 열리던 날 {m|이가} 말했다.', '그 아이를 만나거든, 그날 네가 한 말을 기억해라.']], go: function* () { F.owned = true; S.mid.sect = 1; if (m) m.bond = (m.bond || 0) + 10; P.merit = (P.merit || 0) - 10; } }) },
        { id: 'tell', t: '본 것을 빠짐없이 말한다', hint: '{j}의 맥과 책장', c: '언변', dc: 50, res: (c, ok) => ok
          ? { beats: [['nar', F.pulse ? '맥이 거꾸로 뛰던 것, 심장에서 내려가던 기운을 말했다. 어른들이 서로를 보았다. 그 마공을 아는 얼굴이었다.' : '베낀 책장과 밤의 숨소리를 말했다. 어른들이 고개를 끄덕였다.'], ['m', '', '그 길은 오래 가지 못한다. 쫓는 일은 서두르지 않아도 된다는 뜻이다.']], go: function* () { F.told2 = true; S.mid.sect = 1; } }
          : { beats: [['nar', '말이 자꾸 엉켰다. 어른 하나가 "감싸는 것이냐" 하고 물었다. 대답하지 못했다.']], go: function* () { S.mid.sect = 1; P.merit = (P.merit || 0) - 5; } } },
        { id: 'deny', t: '몰랐다고 한다', hint: '', res: () => ({ beats: [['nar', '"몰랐습니다." {m|은는} 나를 한 번 보고 고개를 돌렸다. 그 뒤로 사부님은 나와 단둘이 남는 자리를 만들지 않았다.']], go: function* () { S.mid.sect = 1; if (m) m.bond = (m.bond || 0) - 10; } }) },
      ]; } },
    { id: 'cult', title: '쌍검', head: '교에서 온 사람', main: 'v', w: c => (c.want === 'cult' && c.cast.v ? 1 : 0),
      open: c => [['nar', '객잔에서 밥을 먹는데 맞은편에 검은 옷의 사내가 앉았다. 소매 끝에 붉은 실로 불꽃이 수놓여 있었다. 마교 사람의 표식이다.'],
        ['v', '사내가 탁자 위에 접힌 종이 한 장을 밀었다.', '{j|이가} 교에서 피를 받았소. 이제 우리 사람이오. 그 아이가 이걸 사형에게 전하라 했소. 답장을 써 주면 내가 가져가겠소.']],
      opts: c => { const P = c.P, F = c.F, S = c.S, i = I(), j = c.cast.j; return [
        { id: 'read', t: '편지를 읽고 답장을 쓴다', hint: '사문이 알면 탈이 난다', res: () => ({ beats: [['nar', '편지에는 한 줄뿐이었다. 「사형, 나 이제 사부님보다 세.」 글씨가 떨려 있었다.'], ['nar', '답장에 「그 길 끝은 심맥이 탄다. 돌아와라.」라고 썼다. 사내는 종이를 받아 품에 넣고 일어섰다.']], go: function* () { F.letter = true; S.mid.cult = 1; j.bond = (j.bond || 0) + 15; } }) },
        { id: 'burn', t: '편지를 펴 보지 않고 촛불에 태운다', hint: '', res: () => ({ beats: [['v', '사내는 종이가 타는 것을 끝까지 보았다.', '그 아이가 물으면 그렇게 전하겠소. 사형이 읽지도 않았다고.']], go: function* () { S.mid.cult = 1; j.bond = (j.bond || 0) - 15; } }) },
        { id: 'grab', t: '사내를 붙잡아 사문으로 끌고 간다', hint: '교의 연락책이다', c: '싸움', dc: 60, res: (c, ok) => ok
          ? { beats: [['nar', '탁자를 걷어차고 사내의 손목을 꺾었다. 사문에 넘기자 어른들이 그의 품에서 교의 연락 표식을 찾아냈다. 추살령의 길이 그 표식을 따라 정해졌다.']], go: function* () { F.caught = true; S.mid.cult = 1; i.addFame(P, 40); } }
          : { beats: [['nar', '사내는 의자째 뒤로 물러나 창밖으로 사라졌다. 탁자 위에 편지만 남았다. 펴 보지 못한 채로 품에 넣었다.']], go: function* () { S.mid.cult = 1; } } },
      ]; } },
  ],
};
function makeNpcSafe(P, role) { try { const n = I().makeNpc(P, role, [2, 4]); n.sex = 'm'; n.age = 30 + Math.floor(P.R() * 15); return n; } catch (e) { return null; } }

// ───────── 공청석유의 뒤(원장 L-I119) ─────────
// 나눔(share): 물이 남았다고 믿는 무리가 굴을 처음 찾은 노인을 괴롭힌다. 다 마심(all)·한 모금 남김(sip): 그 기운을 빨아들이려는 노괴가 온다. 간직(keep): 호리병을 알아본 의원이 병든 아이를 데려온다
G.ACTS.px_milk_after = {
  gap: 0, max: 1,
  ctx: (P, t) => { const a = t.arg; if (!a || !a.m || !a.foe) return null; return { a, m: a.m, cast: { f: a.foe }, label: { f: '그 사람', man: a.m.man } }; },
  happen: [
    { id: 'share', title: '공청석유의 뒤', head: '굴을 묻는 사람들', main: 'f', w: c => (c.m.k === 'share' ? 1 : 0),
      open: c => [['nar', '단천협에서 아들의 뼈를 찾던 노인이 사람을 보내 왔다. 물이 아직 남았다고 믿는 자들이 굴로 가는 뒷길을 대라며 집까지 찾아왔다고 했다.'], ['nar', '그 무렵 칼 찬 사내들이 나를 찾아왔다.'], ['f', '앞선 사내가 말했다.', '단천협 굴에 들어갔다 나온 사람이 당신이라지. 남은 물이 어디 있는지만 알려 주면 사례는 하겠소. 아니면 그 노인한테 다시 물어보든지.']],
      opts: c => { const P = c.P, i = I(); return [
        { id: 'dry', t: '굴은 이미 말랐다고 말한다', hint: '사실이다. 믿을지는 모른다', c: '언변', dc: 50, res: (c, ok) => ok
          ? { beats: [['nar', '"물길이 끊긴 바위요. 고인 것은 그날 다친 사람들에게 다 썼소." 사내들은 서로 보다가 돌아갔다. 노인의 집 쪽으로는 가지 않았다.']] }
          : { beats: [['nar', '사내들은 믿지 않았다. 그날 밤 노인의 집에 불이 났다고 들었다. 노인은 살았지만 다리를 다쳤다.']], go: function* () { P.align = Math.max(-100, P.align - 2); } } },
        { id: 'guard', t: '노인의 집에 가서 그 사내들을 기다린다', hint: '싸움이 될 수 있다', c: '싸움', dc: 55, res: (c, ok) => ok
          ? { beats: [['nar', '사흘째 밤 사내들이 왔다. 마당에서 셋을 쓰러뜨리자 나머지가 달아났다. 노인이 지팡이를 짚고 나와 내 손을 잡았다.']], go: function* () { i.addFame(P, 40); P.align = Math.min(100, P.align + 3); } }
          : { beats: [['nar', '사내들은 여럿이었다. 노인을 등에 업고 산길로 빠져나왔다. 노인의 집은 그날 밤 텅 비었다.']], go: function* () { i.hurtMe(P, 1, { kind: '외상', why: '노인의 집을 지키다' }); } } },
        { id: 'sell', t: '길을 알려 주고 사례를 받는다', hint: '굴에 남은 것은 없다', res: () => ({ beats: [['nar', '길을 그려 주고 은자를 받았다. 굴에 아무것도 없다는 말은 하지 않았다. 한 달 뒤 그 사내들이 단천협에서 둘을 잃었다는 소문이 돌았다.']], go: function* () { P.wealth += 30; P.align = Math.max(-100, P.align - 4); } }) },
      ]; } },
    { id: 'all', title: '공청석유의 뒤', head: '기운을 노리는 노인', main: 'f', w: c => (c.m.k === 'all' || c.m.k === 'sip' ? 1 : 0),
      open: c => [['nar', '객잔 구석에서 늙은이 하나가 나를 오래 보고 있었다. 일어설 때 그가 따라 일어섰다. 길모퉁이에서 그가 코를 킁킁거렸다.'], ['f', '늙은이가 웃었다.', '공청석유 냄새다. 몸에 들어간 지 몇 해가 지났는데도 혈맥에서 찬 기운이 난다. 그거 네 몸에 두기엔 아깝구나. 내 손바닥에 등을 대 보겠느냐.']],
      opts: c => { const P = c.P, i = I(), f = c.cast.f; return [
        { id: 'fight', t: '칼을 뽑는다', hint: '노인의 손이 닿으면 안 된다', res: () => ({ go: function* () { const x = yield* i.fightAsk(P, f, '공청석유를 노린 노괴', { lethal: false, forced: true, noAfter: true, anon: true }); if (!P.alive) return; if (x && x.win) { i.say(P, '노인은 소매를 털고 물러났다. "몇 해 더 익혀 두어라. 그때 다시 오마."', 'ok'); i.addFame(P, 60); } else { i.say(P, '등에 노인의 손바닥이 닿았다. 혈맥의 찬 기운이 빠져나가는 것이 느껴졌다. 정신을 차렸을 때 노인은 없었다. 몸이 텅 빈 듯했다.', 'ng'); P.qi = Math.max(0, (P.qi || 0) * 0.8); } } }) },
        { id: 'run', t: '사람 많은 장터 쪽으로 달아난다', hint: '경공', c: '경공', dc: 55, res: (c, ok) => ok
          ? { beats: [['nar', '장터 인파 속으로 뛰어들었다. 등 뒤의 기척이 사람들 사이에서 흩어졌다. 그날 밤 고을을 떴다.']], go: function* () { P.flags.milkHunt = P.year; } }
          : { beats: [['nar', '몇 걸음 못 가 노인의 손이 어깨에 얹혔다. 손바닥이 닿은 자리에서 찬 기운이 빠져나갔다. 노인은 만족한 얼굴로 떠났다.']], go: function* () { P.qi = Math.max(0, (P.qi || 0) * 0.85); } } },
        { id: 'talk', t: '"그 기운은 이미 내 단전에 녹았소."', hint: '사실을 말해 물린다', c: '수읽기', dc: 58, res: (c, ok) => ok
          ? { beats: [['f', '노인이 내 손목을 잠깐 짚어 보고 혀를 찼다.', '정말이구나. 다 녹여 먹었어. 아깝다, 아까워.'], ['nar', '노인은 그 길로 사라졌다.']] }
          : { beats: [['f', '', '녹았는지 아닌지는 내가 빨아 보면 알지.'], ['nar', '노인의 손이 뻗어 왔다. 겨우 몸을 비틀어 피했다. 소매가 찢어졌다.']], go: function* () { i.hurtMe(P, 1, { kind: '내상', why: '노괴의 손바닥에 스쳐' }); } } },
      ]; } },
    { id: 'keep', title: '공청석유의 뒤', head: '호리병을 알아본 의원', main: 'f', w: c => (c.m.k === 'keep' ? 1 : 0),
      open: c => [['nar', '의원 하나가 아이를 업고 찾아왔다. 아이의 입술이 새파랬다. 열이 이레째 내리지 않는다고 했다.'], ['f', '의원이 내 품을 똑바로 보았다.', '공청석유를 가지고 계시지요. 호리병에서 찬 냄새가 납니다. 한 방울이면 이 아이가 삽니다. 저는 그것밖에 방법을 모릅니다.']],
      opts: c => { const P = c.P, i = I(); return [
        { id: 'give', t: '한 방울을 떨어뜨려 준다', hint: '죽을 고비에 쓸 것이 줄어든다', res: () => ({ beats: [['nar', '호리병을 기울여 아이 혀에 한 방울을 떨어뜨렸다. 새벽에 아이가 눈을 떴다. 의원은 문지방에 이마를 대고 일어나지 않았다.'], ['nar', '호리병이 가벼워졌다. 남은 것으로 죽을 고비를 넘길 수 있을지 알 수 없었다.']], go: function* () { const w = LIFE.MILK && LIFE.MILK.flask(P); if (w) w.g = '상품'; else P.flags.kongqing = Math.max(0, (P.flags.kongqing || 1) - 1); P.align = Math.min(100, P.align + 6); i.addFame(P, 50); } }) },
        { id: 'other', t: '다른 약을 함께 찾아 준다', hint: '의술·학식', c: '학식', dc: 55, res: (c, ok) => ok
          ? { beats: [['nar', '의원과 이틀 밤을 새워 약방을 뒤졌다. 찬 성질의 약초를 세 가지 섞어 달였다. 사흘째 아이 열이 내렸다. 호리병은 그대로였다.']], go: function* () { P.align = Math.min(100, P.align + 2); } }
          : { beats: [['nar', '이틀을 뒤졌지만 맞는 약을 찾지 못했다. 의원은 아이를 업고 다른 고을로 갔다. 그 뒤 소식은 듣지 못했다.']] } },
        { id: 'no', t: '없다고 한다', hint: '', res: () => ({ beats: [['nar', '"그런 것은 없소." 의원은 한참 내 품을 보다가 돌아섰다. 아이의 새파란 입술이 오래 떠올랐다.']], go: function* () { P.align = Math.max(-100, P.align - 3); } }) },
      ]; } },
  ],
};

// ───────── 표행 호위(원장 L-I146) ─────────
// 화주가 수레에 함께 탄다. 길을 가는 동안 무엇을 했느냐가 싸움을 바꾼다: 화주와 말을 텄으면 화주가 활을 들고 함께 서고, 길목을 살폈으면 매복을 먼저 보고,
// 짐을 몰래 풀어 봤으면 자루 속(사염일 수도 있다)을 안다. 사염이면 그 뒤가 갈린다
G.ACTS.px_escort_job = {
  gap: 0, max: null,
  ctx: (P, t) => {
    const a = t.arg || {}, i = I(); const esc = a.esc || { n: '표국' };
    const guk = i.makeNpc(P, `${esc.n}의 표두`, [0, 1], { band: [Math.max(1, P.realm), Math.min(4, P.realm + 1)] }); guk.age = 45; guk.sex = 'm';
    const cl = i.makeNpc(P, '비단 장수라는 화주', [-2, -1], { martial: false }); cl.age = 40 + Math.floor(P.R() * 10); cl.sex = 'm';
    const st = { salt: P.R() < 0.4, ally: 0, early: 0, knew: 0 };
    return { a, st, esc, cast: { g: guk, cl }, label: { g: '표두', cl: '화주', esc: esc.n } };
  },
  happen: [
    { id: 'road', again: true, title: '표행 호위', head: '수레 셋', main: 'cl', w: () => 1,
      open: c => [['nar', '{esc}의 수레 셋을 따라 길을 나섰다. 화주는 비단 장수라고 했다. 짐은 자루 마흔. 비단치고는 수레바퀴가 깊이 박혔다.'], ['g', '표두가 고갯길을 가리켰다.', '사흘째 저 고개가 고비요. 지난달에도 저기서 한 패가 털렸소.']],
      opts: c => { const P = c.P, st = c.st, i = I();
        const ambush = function* (pre) {
          const foe = i.makeNpc(P, '고갯길 산적 두목', [0, 1], { band: [Math.max(1, P.realm - (st.ally ? 1 : 0) - (st.early ? 1 : 0)), Math.max(1, P.realm + 1 - (st.ally ? 1 : 0))] });
          i.say(P, (pre ? pre + ' ' : '') + (st.early ? '고개 마루에 닿기 전, 덤불 사이로 창끝이 번쩍였다. 표두에게 눈짓하자 수레가 멈췄다. 저쪽이 먼저 뛰어나오느라 대열이 흐트러졌다.' : '고개 마루에서 덤불이 일제히 일어섰다. 산적들이 길을 막았다.'), 'act', P.month);
          if (st.ally) i.say(P, '화주가 수레 위에서 짐 사이에 감춰 둔 활을 꺼냈다. 첫 화살에 두목 옆의 졸개가 쓰러졌다. "젊어서 사냥으로 먹고살았소!"', 'act', P.month);
          const r = yield* i.fightAsk(P, foe, '고갯길의 매복', { lethal: false, forced: true, noAfter: true, anon: true }); if (!P.alive) return null;
          const wage = Math.round((2 + P.realm * 2) * (1 + P.R()) * (st.ally || st.early ? 1.3 : 1));
          if (r && r.win) { P.wealth += wage; i.addFame(P, 20); i.say(P, `두목이 쓰러지자 산적들이 흩어졌다. 고개를 넘었다. ${st.ally ? '화주가 활을 도로 짐 사이에 넣으며 웃었다. "이것도 오랜만이오."' : '표두가 내 어깨를 두드렸다.'} 품삯 ${i.money(wage)}을 받았다.`, 'ok', P.month); }
          else { const w2 = Math.round(wage / 2); P.wealth += w2; i.say(P, `수레 하나를 내주고 겨우 고개를 넘었다. 표두는 아무 말 없이 품삯을 반만 셌다. ${i.money(w2)}.`, 'ng', P.month); }
          return null;
        };
        return [
          { id: 'peek', t: '밤에 자루 하나를 몰래 풀어 본다', hint: '비단치고는 무겁다', c: '정교', dc: 45, res: (c, ok) => ({ go: function* () {
            if (!ok) { i.say(P, '자루 끈을 풀다 말고 화주가 뒤척이는 소리에 손을 뗐다. 이튿날 화주가 내 쪽을 자주 보았다.', 'muted', P.month); yield* ambush(); return; }
            if (!st.salt) { st.knew = 1; i.say(P, '자루 속은 정말 비단이었다. 다만 비단 사이사이에 납작한 쇠붙이가 끼워져 있었다. 무게를 맞춰 세금을 덜 내려는 꾀였다. 그 정도는 흔한 일이다.', 'muted', P.month); yield* ambush(); return; }
            const k = yield { ask: '자루 속', text: '자루 속은 비단이 아니라 소금이었다. 손가락에 묻혀 혀에 대 보니 달았다. 관염은 쓰다. 이건 사염이다. 사염은 나르기만 해도 목이 걸린다. 마흔 자루가 다 그럴 것이다.', options: [['표두에게 알린다', '표행을 멈춘다'], ['못 본 척 고개를 넘는다', '관문을 지날 때가 걱정이다'], ['화주를 따로 불러 따진다', '입막음 값이 나올 것이다']] };
            if (k === 0) { P.merit = (P.merit || 0) + 10; i.addFame(P, 30); P.align = Math.min(100, P.align + 3); i.say(P, '표두는 자루를 직접 풀어 보고 얼굴이 굳었다. 수레를 돌려 관문에 넘겼다. 화주는 그날 밤 사라졌다. 관문 포두가 표국 이름을 장부에 좋게 적었다. 품삯은 받지 못했지만 표두가 제 주머니에서 은자를 꺼냈다.', 'ok', P.month); P.wealth += 3 + P.realm; return; }
            if (k === 2) { P.wealth += 30; P.align = Math.max(-100, P.align - 5); i.say(P, '화주는 놀라지도 않았다. 은자 한 줌을 내 손에 쥐여 주며 말했다. "고개만 넘겨 주시오. 저 너머에 받을 사람이 있소."', 'ng', P.month); }
            else i.say(P, '자루 끈을 도로 묶었다. 그날부터 관문이 가까워질 때마다 등이 서늘했다.', 'muted', P.month);
            yield* ambush();
          } }) },
          { id: 'talk', t: '화주와 말을 튼다', hint: '어떤 사람인지 본다', c: '화술', dc: 42, res: (c, ok) => ({ go: function* () {
            if (ok) { st.ally = 1; i.say(P, st.salt ? '화주는 말이 많았다. 젊어서 사냥꾼이었고, 비단은 사위 일이라고 했다. 짐 이야기가 나오면 말을 돌렸다. 그래도 사람은 나쁘지 않아 보였다.' : '화주는 젊어서 산에서 사냥으로 먹고살았다고 했다. 활은 지금도 짐 사이에 둔다고 했다. "산적이 나오면 나도 거들겠소. 내 짐이니."', 'bond', P.month); }
            else i.say(P, '화주는 내 말에 고개만 끄덕였다. 짐 이야기가 나오면 자리를 떴다.', 'muted', P.month);
            yield* ambush();
          } }) },
          { id: 'watch', t: '표두 곁에서 앞길을 살핀다', hint: '매복을 먼저 본다', c: '수읽기', dc: 48, res: (c, ok) => ({ go: function* () {
            if (ok) { st.early = 1; i.say(P, '사흘째 아침, 고갯길 흙에 말발굽 자국이 없는데 사람 발자국만 많았다. 길가 나뭇가지가 같은 높이에서 꺾여 있었다. 표두에게 말하자 그가 수레 간격을 좁혔다.', 'act', P.month); }
            yield* ambush();
          } }) },
        ];
      } },
  ],
};

// ───────── 무림 집안과 혼인한 뒤(원장 L-I078) ─────────
// 첫 부름: 그 집 아래로 옮길지. 둘째: 그 집이 다른 문파와 다툴 때 손을 빌려 달라 한다. 여인이면 시댁·시아버지, 사내면 처가·장인
G.ACTS.px_inlaws = {
  gap: 0, max: 2,
  ctx: (P, t) => { const a = t.arg; if (!a || !a.sp || !a.f || !a.par) return null; const fem = P.sex === 'f';
    const c = { a, st: a.st, fem, cast: { sp: a.sp, par: a.par }, label: { sp: a.sp.name, par: fem ? '시아버지' : '장인', fac: a.f.n, home: fem ? '시댁' : '처가' } };
    if (a.foe) { c.cast.foe = a.foe; c.label.foe = '그쪽 고수'; } return c; },
  happen: [
    { id: 'call', title: '혼인한 뒤', head: '그 집의 부름', main: 'par', w: c => (c.st.step === 1 ? 1 : 0),
      open: c => [['nar', '혼례를 올린 이듬해 봄, {fac}에서 사람이 왔다. {par}께서 부르신다는 전갈이었다.'], ['sp', '{sp|이가} 편지를 접으며 말했다.', c.fem ? '아버지는 우리가 산문 아랫마을에 살기를 바라시오. 집도 벌써 봐 두셨다 하오.' : '아버지는 우리가 그 집 곁에 살기를 바라세요. 집안 사람이 밖에 사는 걸 싫어하시거든요.'], ['par', '{fac}에 가자 {par}께서 차를 따르며 말했다.', '한집 식구가 되었으면 한 지붕 가까이 사는 게 도리다. 네 사문 일은 철마다 다녀오면 되지 않겠느냐.']],
      opts: c => { const P = c.P, st = c.st, sp = c.a.sp, i = I(); return [
        { id: 'move', t: '짐을 싸서 그 집 아랫마을로 옮긴다', hint: '내 자리와는 멀어진다', res: () => ({ beats: [['nar', '그해 여름 {fac} 아랫마을로 옮겼다. 처음 몇 달은 아침마다 {home} 사람들의 인사를 받는 것이 어색했다. {sp|은는} 고향에 돌아온 사람처럼 밝아졌다.'], ['par', '가을에 {par}께서 마당에 들렀다.', '네 칼은 네 사문 것이니 묻지 않으마. 다만 이 집 아이들이 보는 데서는 부끄럽지 않게 써라.']], go: function* () { st.moved = 1; sp.bond = (sp.bond || 0) + 12; if (i.moveTo && c.a.f.at) i.moveTo(P, c.a.f.at); } }) },
        { id: 'stay', t: '"제 자리를 비울 수는 없습니다. 대신 자주 찾아뵙겠습니다."', hint: '그 집 어른이 서운해한다', c: '언변', dc: 50, res: (c, ok) => ok
          ? { beats: [['par', '{par}께서 한참 찻잔을 돌리다 웃었다.', c.fem ? '고집은 내 아들 쪽이 더 센 줄 알았더니. 그래, 대신 명절에는 꼭 와라.' : '고집은 내 딸 쪽이 더 센 줄 알았더니. 그래, 대신 명절에는 꼭 와라.'], ['nar', '{sp|은는} 돌아오는 길 내내 내 손을 잡고 있었다.']], go: function* () { st.stay = 1; sp.bond = (sp.bond || 0) + 5; } }
          : { beats: [['par', '{par}께서 잔을 내려놓았다.', '그 집 사람 다 되었구나. 알았다.'], ['nar', '돌아오는 길에 {sp|은는} 말이 없었다. 그해 {home}에서 오는 편지가 뜸해졌다.']], go: function* () { st.stay = 1; st.cold = 1; sp.bond = (sp.bond || 0) - 10; } } },
        { id: 'half', t: '{sp}만 먼저 보내고 나는 오가며 산다', hint: '한 해의 반은 떨어져 산다', res: () => ({ beats: [['nar', '{sp|은는} {fac} 아랫마을로 먼저 갔다. 나는 달마다 하루 길을 오갔다. 떨어져 사는 날이 길수록 만나는 날의 밥상이 길어졌다.']], go: function* () { st.half = 1; sp.bond = (sp.bond || 0) - 3; } }) },
      ]; } },
    { id: 'help', title: '혼인한 뒤', head: '그 집의 다툼', main: 'par', w: c => (c.st.step === 2 && c.cast.foe ? 1 : 0),
      open: c => [['nar', c.st.cold ? '한동안 소식이 뜸하던 {home}에서 급한 편지가 왔다.' : '{home}에서 급한 편지가 왔다.'], ['nar', '{fac|이가} 이웃 문파와 산자락 땅을 두고 다투다가 젊은 제자 둘이 크게 다쳤다고 했다. 저쪽에서 이번 보름에 고수 하나를 앞세워 다시 온다고 했다.'], ['par', '{par}의 편지 끝 줄은 짧았다.', '식구라면 와 다오. 아니라면 오지 마라. 원망은 하지 않으마.']],
      opts: c => { const P = c.P, st = c.st, sp = c.a.sp, foe = c.cast.foe, i = I(); return [
        { id: 'go', t: '그 집 마당에 가서 함께 선다', hint: '내 사문과 상관없는 싸움이다', res: () => ({ go: function* () {
          i.say(P, `보름날 ${c.a.f.n}의 마당에 섰다. 저쪽 앞장이 칼을 뽑았다.`, 'act', P.month);
          const r = yield* i.fightAsk(P, foe, '그 집의 다툼', { lethal: false, forced: true, noAfter: true, anon: true }); if (!P.alive) return;
          if (r && r.win) { sp.bond = (sp.bond || 0) + 20; i.addFame(P, 40); st.kin = 1; i.say(P, `저쪽 고수가 칼을 거두고 물러났다. 그날 밤 ${P.sex === 'f' ? '시아버지' : '장인'}께서 처음으로 내 잔에 술을 따랐다. "이제 정말 우리 집 사람이다."`, 'ok', P.month); }
          else { sp.bond = (sp.bond || 0) + 10; i.say(P, `밀려났다. 그래도 ${c.a.f.n} 사람들은 내가 피를 흘리고도 마당을 떠나지 않은 것을 보았다. 땅은 반을 내주는 것으로 끝났다.`, 'ng', P.month); }
        } }) },
        { id: 'sect', t: '내 사문에 알려 정식으로 중재를 청한다', hint: '문파 대 문파의 일이 된다', c: '풍모', dc: 55, res: (c, ok) => ok
          ? { beats: [['nar', '사문 어른들이 내 말을 듣고 사람을 보냈다. 두 문파 사이에 다른 문파가 끼자 저쪽은 보름날 오지 않았다. 산자락 땅은 반씩 나누는 것으로 정해졌다.'], ['par', '{par}의 답장이 왔다.', '칼보다 무거운 것을 보냈구나. 고맙다.']], go: function* () { sp.bond = (sp.bond || 0) + 12; i.addFame(P, 30); if (P.member) i.repAdd(P, P.member.fid, 3); } }
          : { beats: [['nar', '사문 어른들은 남의 집 땅 다툼에 끼지 않는다고 했다. 답장을 쓰지 못한 채 보름이 지났다.']], go: function* () { sp.bond = (sp.bond || 0) - 10; } } },
        { id: 'no', t: '가지 않는다', hint: '', res: () => ({ beats: [['nar', '편지를 접어 서랍에 넣었다. {sp|은는} 보름날 혼자 {home}에 갔다가 사흘 뒤 돌아왔다. 다친 사람이 하나 더 늘었다고만 했다.']], go: function* () { sp.bond = (sp.bond || 0) - 15; st.cold = 1; } }) },
      ]; } },
  ],
};
})(typeof window !== 'undefined' ? window : globalThis);
