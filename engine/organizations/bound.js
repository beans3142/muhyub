// 거둔 사람·하위 세력·영역·용모가 맺는 인연(T39~T43·T46, 2026-12-08). LIFE.BD
//  1. 뒤탈(T41): 수하로 들이기 전에 그 사람의 사정이 말 한 줄로 보인다. 관상(특성)이나 수읽기가 밝으면 또렷하게, 아니면 흐릿하게.
//     사정은 들일 때 정해지고(n.bag) 몇 해 뒤 그대로 돌아온다: 쫓기는 몸·노름빚·딸린 식솔·서열 다툼·딴마음·숨긴 것 없음.
//  2. 거둔 뒤의 이야기(T40): 그 사정이 사건이 되어 오고, 내가 고른 대로 그 사람과의 사이가 달라진다. 지켜 준 사람은 뒤에 갚는다.
//  3. 이어진 사람이 건네는 것(T43): 스승·사형·의형제·벗·수하·하위 세력이 비급·병기·영약·소식·사람을 보낸다. 늘 까닭이 먼저다
//     (내가 다쳤다, 이름 없는 칼을 쓴다, 누가 나를 노린다, 무리가 싸움에 졌다, 지난번에 지켜 주었다).
//  4. 하위 세력(T42): P.force.vassals. 스스로 일을 벌인다(따로 걷는 자릿세, 제멋대로 차지한 마을, 하위 세력끼리의 다툼, 흔들림,
//     도움 청하기, 공물). 거둘 때 정해진 사정(선대의 원수·관군이 쫓던 무리)이 뒷이야기로 온다.
//  5. 영역(T46): P.force.lands. 보호·점령·수탈로 쥔 마을·장터·나루·고개. 해마다 민심만큼 세가 들어오고(economyYear),
//     수탈한 땅은 민심이 깎여 들고일어난다. 흉년·딴 무리의 넘봄·장정이 찾아옴이 땅에서 생긴다.
//  6. 용모(T39): 비무에서 눈이 맞은 사람의 집안이 혼담을 넣는다. 빼어난 용모를 본 집안이 먼저 사람을 보낸다. 거절하면 그 뒤가 있다.
(function () {
const BD = LIFE.BD = { stats: { hint: 0, sharp: 0, take: {}, bag: {}, gift: {}, vas: {}, vasNew: 0, land: {}, landEv: {}, looks: {} } };
const I = () => LIFE._in;
const pk = (P, a) => a[Math.floor(P.R() * a.length)];
const J = (w, p) => I().J(w, p);
const say = (P, s, k) => I().say(P, s, k || 'bond', P.month);
const ok = (P, k, dc, b) => I().check(P, k, dc, b || 0, P._ckCtx || '').ok; // 고른 길의 글이 판정 라벨이 된다(2026-12-24)
const fx = function* (P, list, n) { yield* I().applyFx(P, list, n); };
const bump = (n, d) => { if (n) n.bond = Math.max(-100, Math.min(Math.max(100, n.bond || 0), (n.bond || 0) + d)); }; // 백을 넘긴 값을 건드릴 때 백으로 깎지 않는다(원장 L-A468, circle·marry·romance·repertoire 같음)
const has = (n, l) => (n.rels || []).some(r => (Array.isArray(l) ? l : [l]).includes(r));
const alive = n => n && n.alive !== false && !n.missing && !n.captive && !n.gone;
const tsum = (P, k) => I().fxAll(P, 'check').reduce((a, c) => a + ((c && c[k]) || 0), 0);
const cnt = (o, k) => { o[k] = (o[k] || 0) + 1; };
const money = v => I().money(v);
function* ask(P, title, text, n, opts) {
  const l = opts.filter(o => !o.need || o.need(P, n)); if (!l.length) return -1;
  const ch = LIFE.AUTO.delegated(P) ? LIFE.autoPick(P, l) : yield { ask: title, text, month: P.month, who: n, npc: n, options: l.map(o => [o.t, typeof o.h === 'function' ? o.h(P, n) : (o.h || '')]) };
  const o = l[ch] || l[0];
  say(P, text, 'act'); say(P, `▸ ${o.t}`, 'pick');
  if (n) (n.log = n.log || []).push(`${P.age}세 · ${title}`);
  const pc = P._ckCtx; P._ckCtx = LIFE.ctxLabel(`${title} · ${o.t}`);
  try { yield* o.go(P, n); } finally { P._ckCtx = pc; }
  return opts.indexOf(o);
}
const unbind = (P, n, rel) => { n.rels = (n.rels || []).filter(r => r !== (rel || '수하')); if (!n.rels.length) n.rels.push('아는 사람'); };

// ---------- 1. 뒤탈: 들이기 전에 보이는 사정 ----------
const BAG = {
  turn: { tell: '더 큰 쪽이 부르면 흔들릴 수 있는 사람이오', n: '딴마음', vague: ['대답보다 눈이 먼저 문 쪽을 살핀다.', '고개는 숙였는데 손이 칼자루 언저리를 떠나지 않는다.', '고맙다는 말이 너무 빨리 나왔다.'], sharp: '눈꼬리에 셈이 앉은 얼굴이다. 더 큰 쪽이 부르면 그쪽으로 갈 사람이다.' },
  hunted: { tell: '예전 일로 쫓기는 몸이오', n: '쫓기는 몸', vague: ['말하는 내내 지나온 길을 자꾸 돌아본다.', '이름을 묻자 잠깐 말이 막혔다. 본디 이름이 따로 있는 눈치다.', '객잔 문이 열릴 때마다 어깨가 굳는다.'], sharp: '목덜미에 묵은 칼자국이 있고 자꾸 뒤를 본다. 누군가에게 쫓기는 몸이다. 들이면 그 칼도 같이 들어온다.' },
  debt: { tell: '노름빚이 아직 남아 있소', n: '노름빚', vague: ['소매는 해졌는데 손가락에 패를 쥐던 굳은살이 배어 있다.', '밥을 사 주자 허겁지겁 먹고는 남은 만두를 품에 넣었다.', '은자 소리가 나면 눈이 먼저 그쪽으로 간다.'], sharp: '노름판 사람의 손이다. 갚지 못한 빚이 뒤를 따라올 것이다.' },
  kin: { tell: '고향에 딸린 식솔이 있소', n: '딸린 식솔', vague: ['품에서 아이 신발 한 짝이 떨어졌다. 얼른 주워 넣는다.', '틈만 나면 고향 쪽 하늘을 본다.', '품삯 이야기가 나오자 처음으로 눈을 들었다.'], sharp: '어딘가에 두고 온 식솔이 있다. 이 사람을 들이면 그 식솔도 언젠가 내 문 앞에 선다.' },
  proud: { tell: '윗자리를 넘보는 성미요', n: '서열 다툼', vague: ['무릎은 꿇었지만 턱은 들고 있다.', '내 사람들을 하나하나 훑어보는 눈이 곱지 않다.', '"맡겨만 주시오"라는 말에 힘이 너무 들어갔다.'], sharp: '남 밑에 설 사람이 아니라고 믿는 얼굴이다. 먼저 있던 이들과 부딪칠 것이다.' },
  none: { tell: '숨긴 것이 없는 사람이오', n: '숨긴 것 없음', vague: ['말수가 적고 눈빛이 곧다.', '묻는 말에 꾸밈없이 답한다.', '받은 밥그릇을 끝까지 비우고 그릇을 제 손으로 씻었다.'], sharp: '숨긴 것이 없는 얼굴이다. 다만 한번 정을 주면 끝까지 갈 사람이다.' },
};
BD.BAG = BAG;
const OUTLAW = /도적|산적|흑도|낭인|살수|두목|왈패|패거리|행동대장|떠돌이|도망/;
// 들일 사람의 사정을 정한다(한 번 정하면 바뀌지 않는다)
BD.bagOf = function (P, n) {
  if (n.bag) return n.bag;
  const g = LIFE.temperOf ? LIFE.temperOf(P, n) : '담담', role = n.role || '';
  const w = { turn: g === '탐' ? 3 : g === '오만' ? 1.5 : 0.5, hunted: OUTLAW.test(role) ? 2.5 : 0.7, debt: 1, kin: 1.2, proud: g === '오만' ? 2.5 : 0.6, none: g === '의' ? 3.5 : 1.4 };
  n.bag = I().wpick(P, Object.keys(w), k => w[k]);
  return n.bag;
};
// 그 사정을 말 한 줄로. 관상술(특성)·수읽기가 밝으면 또렷하다
BD.hint = function (P, n) {
  const b = BAG[BD.bagOf(P, n)]; if (!b) return '';
  const sharp = tsum(P, '관상') >= 10 || ok(P, '수읽기', 80);
  n.bagSeen = sharp ? 2 : 1; BD.stats.hint++; if (sharp) BD.stats.sharp++;
  return (sharp ? `눈여겨보니 ${b.sharp}` : pk(P, b.vague)) + (P.force && LIFE.FR ? LIFE.FR.vetHint(P, n) : ''); // 2026-12-09: 진영·원한이 걸리면 들이기 전에 귀띔
};
// 들였다: 사정이 돌아올 해를 정한다
BD.take = function (P, n, how) {
  BD.bagOf(P, n); n.bagY = P.year; n.bagDue = P.year + 1 + Math.floor(P.R() * 3); n.takeHow = how || '수하';
  cnt(BD.stats.take, how || '수하');
  if (P.force && LIFE.FR) LIFE.FR.vet(P, n, how); // 2026-12-09 사용자: 정사마·은원 가리지 않고 받는다. 들이는 순간 반발·이탈·조건(engine/organizations/forcerun.js)
};
const seenLine = (P, n) => n.bagSeen ? `${P.year - (n.bagY || P.year) || 1}년 전 ${J(n.name, '을를')} 들이던 날 ${n.bagSeen === 2 ? '관상에서 본' : '마음에 걸리던'} 그것이 오늘 문 앞에 왔다.` : `${J(n.name, '을를')} 들인 지 ${P.year - (n.bagY || P.year) || 1}년. 몰랐던 사정이 문 앞에 왔다.`;

// ---------- 2. 거둔 뒤의 이야기 ----------
const BAGEV = {
  hunted: function* (P, n) {
    const who = pk(P, [['관아 포두', '그자가 고을 창고를 털고 포졸을 다치게 했소'], ['옛 패거리 두목', '그놈이 우리 몫을 들고 튀었다'], ['원수 집안의 무사', '그자가 우리 둘째 공자를 베었다']]);
    const p = I().makeNpc(P, who[0], [0, 1], { martial: true });
    const text = `${seenLine(P, n)} ${p.role} ${J(p.name, '이가')} 사람 몇을 데리고 와 섰다. "${J(n.name, '을를')} 내놓으시오. ${who[1]}." ${J(n.name, '은는')} 내 등 뒤에서 아무 말도 하지 않는다.`;
    yield* ask(P, '거둔 사람의 뒤', text, p, [
      { t: '내 사람이다. 칼로 지킨다', h: '싸움', go: function* (P) {
        if (ok(P, '싸움', 50 + (p.realm || 0) * 6 - P.realm * 6)) { bump(n, 30); n.saved = P.year; I().addFame(P, 30); say(P, `${J(p.name, '이가')} 칼을 거두고 물러났다. 그날 밤 ${J(n.name, '이가')} 처음으로 제 지난 일을 다 털어놓았다. "이 목숨은 이제 대인 것입니다."`, 'ok'); }
        else { bump(n, 15); yield* fx(P, ['hurt:경상'], p); say(P, `막기는 막았지만 옆구리를 베였다. ${J(n.name, '이가')} 내 상처에 약을 바르며 이를 악물었다.`, 'ng'); }
      } },
      { t: '사정부터 듣는다', h: '지략', go: function* (P) {
        if (ok(P, '지략', 50)) { bump(n, 15); say(P, `양쪽 이야기를 다 들었다. 셈이 엇갈린 데가 있었다. 모자란 몫을 내가 치르기로 하고 ${J(p.name, '을를')} 돌려보냈다. ${J(n.name, '은는')} 그 은자를 몇 해에 걸쳐 갚겠다 했다.`, 'ok'); P.wealth = Math.max(0, P.wealth - Math.min(P.wealth, 20)); n.saved = P.year; }
        else { bump(n, -5); say(P, `이야기는 길어졌지만 실마리가 풀리지 않았다. ${J(p.name, '은는')} "다시 오겠다"는 말을 남기고 갔다.`, 'muted'); n.bagDue = P.year + 2; n.bagDone = null; return; }
      } },
      { t: '내준다', go: function* (P) { unbind(P, n); n.gone = true; I().loseMen(P, 1); for (const b of I().relPeople(P, ['수하'])) bump(b, -6); say(P, `${J(n.name, '은는')} 끌려가며 한 번도 돌아보지 않았다. 남은 수하들의 눈빛이 달라졌다.`, 'ng'); } },
    ]);
  },
  debt: function* (P, n) {
    const amt = 20 + Math.floor(P.R() * 40) + Math.round(P.wealth * 0.02);
    const c = I().makeNpc(P, '전주의 빚 받는 왈패', [-1, 0], { martial: true });
    const text = `${seenLine(P, n)} ${J(c.name, '이가')} 노름 문서를 흔들었다. "${n.name} 이놈 노름빚이 ${money(amt)}이오. 대인 밑에 숨었다고 빚이 사라지진 않지." ${J(n.name, '이가')} 얼굴이 하얗게 질렸다.`;
    yield* ask(P, '거둔 사람의 빚', text, c, [
      { t: '빚을 대신 갚는다', h: () => money(amt), need: P => P.wealth >= amt, go: function* (P) { P.wealth -= amt; bump(n, 20); n.saved = P.year; say(P, `은자를 세어 건넸다. ${J(n.name, '은는')} 그 자리에서 노름 패를 꺾어 버렸다. "다시는 손대지 않겠습니다."`, 'ok'); } },
      { t: '일해서 갚게 한다', go: function* (P) { bump(n, -4); n.bag = 'none'; say(P, `${n.name}에게 두 해 품삯을 떼어 빚을 갚게 했다. 투덜대면서도 ${J(n.name, '은는')} 끝까지 갚았다.`, 'muted'); } },
      { t: '빚쟁이를 쫓아낸다', h: '위압', go: function* (P) { if (ok(P, '위압', 45)) { I().addFame(P, 15, 'infamy'); bump(n, 10); say(P, `${J(c.name, '이가')} 문서를 구겨 쥐고 물러갔다. 그 전주가 앙심을 품었다는 말이 돌았다.`, 'ok'); yield* fx(P, ['rel:원수'], c); } else { bump(n, -8); say(P, `${J(c.name, '은는')} 코웃음을 쳤다. "흑도 전주를 건드리면 장사 못 하오." 결국 반을 물어 주었다.`, 'ng'); P.wealth = Math.max(0, P.wealth - Math.round(amt / 2)); } } },
    ]);
  },
  kin: function* (P, n) {
    const text = `${seenLine(P, n)} 늙은 어미와 아이 둘이 보따리 하나를 들고 찾아왔다. ${n.name}의 식솔이다. 고향에 흉년이 들어 더는 버틸 수 없었다고 한다. ${J(n.name, '은는')} 내 눈치를 보며 아무 말도 못 한다.`;
    yield* ask(P, '거둔 사람의 식솔', text, n, [
      { t: '거두어 곁에 머물게 한다', h: '해마다 먹을 것이 든다', go: function* (P) { P.wealth = Math.max(0, P.wealth - Math.min(P.wealth, 15)); bump(n, 30); n.saved = P.year; say(P, `빈방 하나를 내주었다. 이튿날 새벽 ${n.name}의 어미가 마당을 쓸고 있었다. ${J(n.name, '은는')} 그날부터 누구보다 먼저 일어났다.`, 'ok'); } },
      { t: '노자를 쥐여 고향 근처 친척에게 보낸다', go: function* (P) { P.wealth = Math.max(0, P.wealth - Math.min(P.wealth, 6)); bump(n, 10); say(P, `노자를 쥐여 보냈다. ${J(n.name, '은는')} 마을 어귀까지 따라가 오래 손을 흔들었다.`, 'muted'); } },
      { t: '식솔까지 먹일 수는 없다', go: function* (P) { bump(n, -25); if (P.R() < 0.5) { unbind(P, n); n.gone = true; I().loseMen(P, 1); say(P, `이튿날 ${n.name}의 자리가 비어 있었다. 식솔을 데리고 떠난 것이다.`, 'ng'); } else say(P, `${J(n.name, '은는')} 식솔을 돌려보내고 남았다. 그 뒤로 웃는 일이 드물었다.`, 'ng'); } },
    ]);
  },
  proud: function* (P, n) {
    const old = I().relPeople(P, ['수하']).filter(b => b !== n && alive(b)).sort((a, b) => (a.since || 0) - (b.since || 0))[0];
    const sr = old ? old.name : '먼저 온 수하들';
    const text = `${seenLine(P, n)} ${J(n.name, '이가')} ${sr}${old ? J(old.name, '과와').slice(-1) : '과'} 마당에서 칼을 뽑았다. 늦게 온 놈이 윗자리를 넘본다는 말에서 시작됐다고 한다. 둘 다 내 얼굴만 본다.`;
    yield* ask(P, '수하들의 서열', text, n, [
      { t: '정식으로 겨루게 하고 이긴 쪽을 세운다', go: function* (P) { const win = (n.realm || 0) + P.R() * 2 > ((old && old.realm) || 0) + P.R() * 2; if (win) { bump(n, 15); if (old) bump(old, -10); say(P, `${J(n.name, '이가')} 이겼다. 그날부터 ${J(n.name, '이가')} 수하들 앞줄에 섰다. 진 쪽은 말없이 칼을 닦았다.`, 'ok'); } else { bump(n, -5); n.bag = 'none'; say(P, `${J(n.name, '이가')} 졌다. 땅바닥에서 일어나 처음으로 ${sr}에게 고개를 숙였다. 그 뒤로 서열 이야기는 없었다.`, 'muted'); } } },
      { t: '먼저 온 쪽의 편을 든다', go: function* (P) { bump(n, -18); if (old) bump(old, 12); if (P.R() < 0.4) { unbind(P, n); n.gone = true; I().loseMen(P, 1); say(P, `${J(n.name, '은는')} "이 집은 늦게 온 놈을 사람으로 안 친다"며 떠났다.`, 'ng'); } else say(P, `${J(n.name, '은는')} 이를 악물고 물러섰다.`, 'muted'); } },
      { t: `${n.name}에게 따로 일을 맡긴다`, h: '풍모', go: function* (P) { if (ok(P, '풍모', 50)) { bump(n, 15); if (old) bump(old, 3); n.bag = 'none'; say(P, `${n.name}에게 바깥 길목 일을 따로 맡겼다. 윗자리 다툼은 사라지고, ${J(n.name, '은는')} 맡은 일로 이름을 냈다.`, 'ok'); } else { bump(n, -6); if (old) bump(old, -6); say(P, '따로 맡겼지만 둘 다 내가 누구 편인지 모르겠다는 얼굴이었다.', 'muted'); } } },
    ]);
  },
  turn: function* (P, n) {
    const text = `${seenLine(P, n)} 밤마다 ${J(n.name, '이가')} 이웃 무리 사람과 뒷골목 주막에서 만난다는 말이 들어왔다. 지난달에는 우리 길목 이야기가 바깥에 샜다.`;
    yield* ask(P, '딴마음을 품은 수하', text, n, [
      { t: '현장을 잡는다', h: '수읽기', go: function* (P) {
        if (ok(P, '수읽기', 50, tsum(P, '관상') / 2)) {
          say(P, `주막 뒷방 문을 열었다. ${J(n.name, '은는')} 은자 주머니를 쥔 채 굳었다.`, 'ok');
          const ch = LIFE.AUTO.delegated(P) ? Math.floor(P.R() * 2) : yield { ask: '들킨 수하', text: `${J(n.name, '이가')} 무릎을 꿇었다. "한 번만…"`, who: n, month: P.month, options: [['내쫓는다', ''], ['거꾸로 저쪽에 거짓을 흘리게 한다', '살려 두고 쓴다']] };
          say(P, `▸ ${ch ? '거꾸로 저쪽에 거짓을 흘리게 한다' : '내쫓는다'}`, 'pick');
          if (ch) { n.bag = 'none'; n.double = P.year; bump(n, 10); say(P, `${J(n.name, '은는')} 그 뒤로 저쪽에 내가 정해 준 말만 흘렸다. 이듬해 저쪽이 헛걸음을 했다.`, 'ok'); }
          else { unbind(P, n); n.gone = true; I().loseMen(P, 1); say(P, `${J(n.name, '을를')} 그 밤으로 내쫓았다.`, 'muted'); }
        } else { say(P, '뒤를 밟았지만 허탕이었다. 며칠 뒤 곳간 은자 일부가 사라지고 그도 사라졌다.', 'ng'); P.wealth = Math.max(0, P.wealth - Math.min(P.wealth, 30)); unbind(P, n); n.gone = true; I().loseMen(P, 1); }
      } },
      { t: '불러서 직접 묻는다', h: '풍모', go: function* (P) { if (ok(P, '풍모', 55, (n.bond || 0) / 4)) { n.bag = 'none'; bump(n, 12); say(P, `${J(n.name, '은는')} 한참 말이 없다가 털어놓았다. 저쪽이 고향 식구를 붙잡고 있었다. 식구를 빼 오자 ${J(n.name, '은는')} 그 길로 내 사람이 되었다.`, 'ok'); } else { say(P, `${J(n.name, '은는')} 끝까지 아니라고 했다. 석 달 뒤 저쪽 무리로 넘어갔다.`, 'ng'); unbind(P, n); n.gone = true; I().loseMen(P, 1); } } },
    ]);
  },
  none: function* (P, n) {
    const text = `${J(n.name, '을를')} 들인 지 ${P.year - (n.bagY || P.year) || 1}년. 술자리 끝에 ${J(n.name, '이가')} 처음으로 제 이야기를 했다. ${pk(P, ['어려서 굶다가 남의 집 머슴으로 컸다고. "대인 밑에서 처음으로 사람 대접을 받았습니다."', '흉년에 부모를 잃고 동냥으로 컸다고. "밥을 나눠 준 사람을 배신하면 사람이 아니라고 배웠습니다."', '예전 주인은 수하를 방패로만 썼다고. "대인은 다친 놈 이름까지 기억하시더군요."'])}`;
    yield* ask(P, '거둔 사람의 속내', text, n, [
      { t: '잔을 채워 준다', go: function* (P) { bump(n, 15); n.saved = n.saved || P.year; say(P, `${J(n.name, '은는')} 그 잔을 단숨에 비우고 웃었다. 그 뒤로 일이 생기면 ${J(n.name, '이가')} 먼저 나섰다.`, 'ok'); } },
      { t: '앞으로 맡길 일을 이야기한다', go: function* (P) { bump(n, 10); if (LIFE.GROW) LIFE.GROW.teach(P, n, 0.6); say(P, `밤새 앞으로 할 일을 이야기했다. ${J(n.name, '은는')} 이튿날부터 새벽 수련을 두 배로 했다.`, 'ok'); } },
    ]);
  },
};
function* bagYear(P) {
  const c = I().relPeople(P, ['수하']).filter(n => alive(n) && n.bag && !n.bagDone && n.bagY != null && P.year >= (n.bagDue || 0) && !(n.bag === 'turn' && n.kneelY));
  if (!c.length || (P.flags.bdBagY || -9) > P.year - 2) return false;
  const n = pk(P, c); n.bagDone = P.year;
  if (n.bag === 'none' && (P.flags.bdNoneN || 0) >= 2) return false; // 숨긴 것 없는 사람의 속내는 한 삶에 두 번까지만 이야기로 남긴다
  if (n.bag === 'none') P.flags.bdNoneN = (P.flags.bdNoneN || 0) + 1;
  P.flags.bdBagY = P.year; cnt(BD.stats.bag, n.bag);
  yield* BAGEV[n.bag](P, n);
  return true;
}

// ---------- 3. 이어진 사람이 건네는 것 ----------
const GIVER = ['스승', '옛 스승', '의형제', '사형', '사저', '사제', '사매', '벗', '수하'];
const sameGate = (P, n) => !!(P.member && n.fid && n.fid === P.member.fid);
function giftPlan(P, n) {
  const i = I(), r = n.rels || [], master = has(n, ['스승', '옛 스승']), senior = has(n, ['사형', '사저']) && sameGate(P, n);
  const threat = (P.hooks || []).find(h => ['복수', '설욕적', '배신', '뒤탈', '보복'].includes(h.k) && h.n && h.n !== n && h.n.alive !== false && !h.warned);
  if ((P.hurt || 0) >= 2 || (P.wounds || []).some(w => w.lv >= 2)) return { k: 'pill', why: `내가 크게 다쳤다는 말을 듣고`, what: '영약 한 알', fxs: [`pill:${(n.realm || 0) >= 6 ? '상품' : '중품'}`] };
  if (threat && P.R() < 0.7) return { k: 'news', why: `${threat.n.name}의 움직임을 먼저 듣고`, what: '귀띔', threat };
  if ((master || senior) && (n.realm || 0) > P.realm && P.age >= 14 && P.R() < 0.6) { const m = i.mainArt(P), gi = m ? i.gIdx(m.def.g) : 0; return { k: 'manual', why: master ? '내가 벽에 막혔다는 말을 듣고' : '내가 벽에 막힌 것을 보고', what: master ? '손수 적은 비결' : '손수 베껴 둔 수련 기록', g: i.GRADES[Math.min(4, gi + (master ? 1 : 0))], hand: true, fxs: [`manual:${i.GRADES[Math.min(4, gi + (master ? 1 : 0))]}`] }; }
  if ((P.weapon || 0) < 1 && P.realm >= 2 && has(n, ['의형제', '벗', '수하']) && (/대장|장인|철|상인|부호|세가/.test(n.role || '') || (n.bond || 0) >= 60)) return { k: 'weapon', why: '내가 이름 없는 칼을 쓰는 것을 보고', what: '잘 벼린 칼 한 자루', fxs: ['weapon:명병'] };
  // 수하는 내 사람이다. 바깥 후원자처럼 서신으로 사람을 보내오지 않는다(원장 L-A355)
  if ((P.force || i.myMen(P) >= 3) && has(n, ['의형제', '벗']) && P.R() < 0.45) return { k: 'people', why: P.flags.warTreasLost ? '싸움에서 사람을 잃었다는 말을 듣고' : '내 무리가 커 간다는 말을 듣고', what: '쓸 만한 사람' };
  if (has(n, ['의형제', '벗', '사형', '사저', '사제', '사매', '수하'])) return { k: 'news', why: '강호를 돌다 들은 것이 있어', what: '소식' };
  return null;
}
function* giftYear(P) {
  if ((P.flags.bdGiftY || -9) > P.year - 3) return false;
  const c = P.bonds.filter(n => alive(n) && has(n, GIVER) && !has(n, ['원수']) && (n.age || 30) >= 16 && ((n.bond || 0) >= 40 || n.saved) && (n.giftY || -9) <= P.year - 6);
  if (!c.length) return false;
  const n = pk(P, c), g = giftPlan(P, n); if (!g) return false;
  P.flags.bdGiftY = P.year; n.giftY = P.year; cnt(BD.stats.gift, g.k);
  const why = n.saved && P.year - n.saved <= 6 ? `${P.year - n.saved <= 1 ? '지난해' : '몇 해 전'} 내가 지켜 준 일을 잊지 않았다며, ` : ''; // 플레이어 글에 햇수 숫자를 쓰지 않는다
  const head = `${J(n.name, '이가')} ${why}${g.why} ${g.what}${J(g.what, '을를').slice(-1)} 보내왔다.`;
  if (g.k === 'news') {
    const body = g.threat ? `${head} "${g.threat.n.name}${J(g.threat.n.name, '이가').slice(-1)} 당신 이름을 입에 올리며 사람을 모으고 있소. 길을 다닐 때 뒤를 보시오."` : `${head} 서신 끝에는 요즘 강호 길이 어수선하니 귀를 열어 두라는 당부가 붙어 있었다.`;
    say(P, body, 'bond'); if (g.threat) { g.threat.warned = P.year; g.threat.due = Math.max(g.threat.due || P.year, P.year + 1); } yield* fx(P, ['rumor:any'], n); bump(n, 4); return true;
  }
  if (g.k === 'people') {
    const m = I().makeNpc(P, `${n.name}${J(n.name, '이가').slice(-1)} 보낸 장정`, [-1, 1], { martial: true }); I().fleshOut(P, m);
    BD.bagOf(P, m); m.bagSeen = 2; const b = BAG[m.bag];
    // 숨긴 것이 없는 사람에게 「다만 …알고 쓰시오」를 붙이면 뜻이 뒤집힌다(원장 L-A355)
    const text = `${head} ${m.bag === 'none' ? '' : `서신 끝에 한 줄이 더 있었다. "다만 이 사람은 ${b.tell}. 알고 쓰시오." `}${J(m.name, '이가')} 문 앞에서 절을 했다.`;
    yield* ask(P, '보내온 사람', text, m, [
      { t: '받아들인다', h: `사정: ${b.n}`, go: function* (P) { I().meet(P, m, '수하'); m.bond = 25; BD.take(P, m, '천거'); I().gainMen(P, 1); bump(n, 6); say(P, `${J(m.name, '이가')} 내 사람이 되었다. ${n.name}에게 고맙다는 답장을 보냈다.`, 'ok'); } },
      { t: '마음만 받고 돌려보낸다', go: function* (P) { bump(n, 2); say(P, `노자를 쥐여 ${J(m.name, '을를')} 돌려보냈다. ${J(n.name, '은는')} "자네답군" 하는 답장을 보냈다.`, 'muted'); } },
    ]);
    return true;
  }
  say(P, `${head} ${g.k === 'manual' ? '"돌려줄 생각은 마라. 다 익히면 태워라."' : g.k === 'pill' ? '"아끼지 말고 먹게. 사람이 먼저야."' : '"칼이 사람을 못 따라가면 쓰나."'}`, 'bond');
  bump(n, 6);
  // 스승·사형이 손수 적어 준 비결은 적은 사람이 내게 맞춰 뜻을 풀어 쓴 것이라 학식 판정 없이 읽힌다. 글을 모르면 그대로 판정한다(원장 L-A482)
  if (g.k === 'manual' && g.hand && (!LIFE.CONT || LIFE.CONT.canRead(P))) I().giveArt(P, g.g, n, `${n.name}에게 받은 비결로 익히기 시작했다`);
  else yield* fx(P, g.fxs, n);
  return true;
}

// ---------- 4. 하위 세력 ----------
const VNAME = { 문하: [['청풍', '송학', '백운', '청하', '운림', '석천', '취죽', '남악'], ['검관', '무관', '문']], 무리: [['흑풍', '적호', '청랑', '혈랑', '황건', '철우', '야묘', '독사'], ['채', '방', '패']] };
const vgroup = k => (k === '문하' ? '문하' : '무리');
BD.addVassal = function (P, kind, bag, lead, name) {
  const f = P.force; if (!f) return null;
  const i = I(), V = f.vassals || (f.vassals = []);
  if (V.filter(v => !v.left).length >= 5) return null;
  const nm = name || (() => { const [a, b] = VNAME[vgroup(kind)]; for (let k = 0; k < 8; k++) { const x = pk(P, a) + pk(P, b); if (!V.some(v => v.n === x) && x !== f.name) return x; } return pk(P, a) + pk(P, b); })();
  const L = lead || i.makeNpc(P, `${nm}의 ${vgroup(kind) === '문하' ? '문주' : '두목'}`, [-1, 0], { martial: true });
  L.org = nm; if (!P.bonds.includes(L) || !has(L, '수하')) i.meet(P, L, '수하'); L.bond = Math.max(L.bond || 0, 15);
  if (bag) L.bag = bag; BD.take(P, L, '하위 세력');
  const v = { id: (f.vSeq = (f.vSeq || 0) + 1), n: nm, kind: vgroup(kind), lead: L, bag: L.bag, y0: P.year, loyal: 55, men: 8 + Math.floor(P.R() * 15), last: P.year };
  V.push(v); f.subs = (f.subs || []).concat(nm); BD.stats.vasNew++;
  return v;
};
const liveV = P => ((P.force && P.force.vassals) || []).filter(v => !v.left && v.lead && v.lead.alive !== false);
const vLeave = (P, v, why) => { v.left = P.year; P.force.subs = (P.force.subs || []).filter(x => x !== v.n); if (v.lead) unbind(P, v.lead); say(P, why, 'ng'); P.events.push(`${P.age}세에 하위 세력 ${J(v.n, '이가')} 떨어져 나갔다`); };
const VACT = {
  // 거둘 때 정해진 사정이 뒷이야기로 온다
  past: { on: (P, v) => v.bag && v.bag !== 'none' && !v.bagDone && P.year - v.y0 >= 1, go: function* (P, v) {
    v.bagDone = P.year; const L = v.lead;
    const back = v.bag === 'hunted' ? `${v.n}${J(v.n, '을를').slice(-1)} 쫓던 관군 교위가 ${P.force.name}에 서찰을 보냈다. "도적 떼를 감싸면 너희도 도적이다. ${J(L.name, '을를')} 넘겨라."`
      : v.bag === 'debt' ? `${v.n}${J(v.n, '이가').slice(-1)} 예전에 이웃 상단에서 꾼 돈이 이자에 이자가 붙어 ${P.force.name} 앞으로 청구서가 날아왔다. "하위 세력의 빚은 주인 집 빚이오."`
      : v.bag === 'kin' || v.bag === 'proud' ? `${L.name}에게는 ${v.kind === '문하' ? '선대 문주를' : '앞선 두목을'} 해친 원수가 있었다. 그 원수가 ${v.n}${J(v.n, '이가').slice(-1)} ${P.force.name}의 깃발 아래 든 것을 알고 사람을 모은다는 말이 들어왔다.`
      : `${J(L.name, '이가')} 몰래 옛 동료 무리와 줄을 대고 있다는 말이 들어왔다. ${v.n}${J(v.n, '이가').slice(-1)} 깃발을 바꿔 달 셈인지도 모른다.`;
    cnt(BD.stats.vas, 'past:' + v.bag);
    yield* ask(P, `${v.n} · 거둘 때의 사정`, `${v.n}${J(v.n, '을를').slice(-1)} 거둘 때 ${L.bagSeen ? '보였던' : '몰랐던'} 일이 왔다. ${back}`, L, [
      { t: '하위 세력을 감싼다', h: '싸움', go: function* (P) { if (ok(P, '싸움', 52)) { v.loyal += 25; v.saved = P.year; I().addFame(P, 40); say(P, `${P.force.name}의 칼이 앞에 섰다. 상대는 물러갔다. ${J(L.name, '이가')} 수하들을 데리고 와 절을 올렸다. "이 빚은 대대로 갚겠소."`, 'ok'); } else { v.loyal += 10; I().loseMen(P, 3); yield* fx(P, ['hurt:경상'], L); say(P, '막아 내긴 했지만 사람을 셋 잃었다. 그래도 하위 세력은 내 등을 보았다.', 'ng'); } } },
      { t: '셈으로 풀고 대가를 하위 세력에 지운다', h: '지략', go: function* (P) { if (ok(P, '지략', 50)) { v.loyal -= 5; P.force.treasury = Math.max(0, (P.force.treasury || 0) - 40); say(P, `중간에 사람을 넣어 값을 치르고 일을 덮었다. 그 값은 ${v.n}의 몫에서 다섯 해에 걸쳐 떼기로 했다. ${J(L.name, '은는')} 고개를 숙였지만 입술을 깨물었다.`, 'muted'); } else { v.loyal -= 15; say(P, '셈은 틀어졌다. 일은 덮이지 않았고 하위 세력은 나를 믿지 못하게 되었다.', 'ng'); } } },
      { t: '깃발에서 내친다', go: function* (P) { I().addFame(P, 10); vLeave(P, v, `${J(v.n, '을를')} 깃발 아래에서 내쳤다. ${J(L.name, '은는')} 대전 문을 나서며 침을 뱉었다.`); } },
    ]);
  } },
  // 내 깃발을 걸고 따로 걷는 자릿세
  squeeze: { on: (P, v) => v.kind === '무리' || P.R() < 0.4, go: function* (P, v) {
    const L = v.lead, at = pk(P, ['나루 마을', '장터 골목', '고개 아래 주막거리', '방앗간 마을']);
    cnt(BD.stats.vas, 'squeeze');
    yield* ask(P, `${v.n} · 따로 걷는 자릿세`, `${v.n}${J(v.n, '이가').slice(-1)} ${at}에서 ${P.force.name}의 깃발을 내걸고 따로 자릿세를 걷는다는 원성이 들어왔다. ${J(L.name, '은는')} "수하들 밥값이 모자라서"라고 한다. 상인 하나가 대전 앞에 엎드려 있다.`, L, [
      { t: '엄히 다스리고 걷은 것을 돌려준다', go: function* (P) { v.loyal -= 10; P.align = I().clamp(P.align + 3, -100, 100); I().addFame(P, 30); say(P, `${J(L.name, '을를')} 대전에 꿇리고 걷은 은자를 상인들에게 돌려주었다. ${at} 사람들은 ${P.force.name}의 이름을 다르게 부르기 시작했다. ${J(L.name, '은는')} 말없이 물러갔다.`, 'ok'); if (P.R() < 0.5) BD.addLand(P, { n: at, k: /장터|주막/.test(at) ? '장터' : '마을', how: '보호', inc: 25, from: '하위 세력의 자릿세를 돌려준 뒤 제 발로 줄을 댐' }); } },
      { t: '몫을 떼어 받고 눈감는다', go: function* (P) { v.loyal += 8; P.force.treasury = (P.force.treasury || 0) + 40; I().addFame(P, 40, 'infamy'); BD.addLand(P, { n: at, k: /장터|주막/.test(at) ? '장터' : '마을', how: '수탈', inc: 40, from: `${v.n}${J(v.n, '이가').slice(-1)} 걷던 자릿세` }); say(P, `${v.n}의 자릿세 가운데 셋에 하나가 ${P.force.name}의 곳간으로 들어왔다. ${at} 사람들은 두 번 뜯기며 이를 갈았다.`, 'muted'); } },
      { t: '모른 척한다', go: function* (P) { v.dirty = P.year; I().addFame(P, 15, 'infamy'); say(P, '상인을 돌려보냈다. 원성은 그치지 않았다.', 'muted'); } },
    ]);
  } },
  // 제멋대로 차지한 마을
  grab: { on: () => true, go: function* (P, v) {
    const L = v.lead, at = pk(P, ['고개 너머 마을', '강 건너 나루', '이웃 고을 장터', '산 아래 역참']);
    cnt(BD.stats.vas, 'grab');
    yield* ask(P, `${v.n} · 제멋대로 차지한 땅`, `${v.n}${J(v.n, '이가').slice(-1)} 묻지도 않고 ${at}의 딴 무리를 몰아내고 그 자리를 차지했다. ${J(L.name, '이가')} 전갈을 보냈다. "${P.force.name}의 이름으로 먹었으니 주인께서 거두십시오." 쫓겨난 무리는 이를 갈고 있다.`, L, [
      { t: '받아들이고 뒤를 봐 준다', go: function* (P) { v.loyal += 10; BD.addLand(P, { n: at, k: /장터/.test(at) ? '장터' : /나루/.test(at) ? '나루' : '마을', how: '점령', inc: 45, from: `${v.n}${J(v.n, '이가').slice(-1)} 제멋대로 차지함` }); P.flags.bdFeud = P.year; say(P, `${J(at, '이가')} ${P.force.name}의 영역에 들었다. 쫓겨난 무리가 언젠가 돌아올 것이다.`, 'ok'); } },
      { t: '돌려주고 하위 세력을 꾸짖는다', go: function* (P) { v.loyal -= 8; I().addFame(P, 30); say(P, `${J(at, '을를')} 본래 무리에 돌려주었다. ${J(L.name, '은는')} "주인께서 겁이 많으시군" 하고 뒤에서 웃었다고 한다.`, 'muted'); } },
    ]);
  } },
  // 하위 세력끼리의 다툼
  quarrel: { on: P => liveV(P).length >= 2, go: function* (P, v) {
    const w = pk(P, liveV(P).filter(x => x !== v));
    cnt(BD.stats.vas, 'quarrel');
    yield* ask(P, '하위 세력의 다툼', `${J(v.n, '과와')} ${J(w.n, '이가')} 나루 하나를 두고 칼을 뽑았다. 둘 다 ${P.force.name}의 깃발 아래 있다. ${J(v.lead.name, '과와')} ${J(w.lead.name, '이가')} 대전에서 서로 노려본다.`, v.lead, [
      { t: '나루를 반씩 나누고 어긴 쪽을 벌한다', h: '지략', go: function* (P) { if (ok(P, '지략', 50)) { v.loyal += 3; w.loyal += 3; say(P, '나루를 동서로 나눴다. 어기는 쪽은 내가 직접 다스리겠다고 했다. 둘 다 술잔을 들었다.', 'ok'); } else { v.loyal -= 6; w.loyal -= 6; say(P, '판결은 냈지만 둘 다 제 몫이 작다고 투덜댔다.', 'muted'); } } },
      { t: `${v.n}의 편을 든다`, go: function* (P) { v.loyal += 12; w.loyal -= 18; say(P, `${J(v.n, '이가')} 나루를 가졌다. ${J(w.lead.name, '은는')} 대전을 나서며 한 번도 돌아보지 않았다.`, 'muted'); } },
    ]);
  } },
  // 흔들림: 더 큰 세력이 꼬인다
  waver: { on: (P, v) => v.loyal < 40, go: function* (P, v) {
    const L = v.lead;
    cnt(BD.stats.vas, 'waver');
    yield* ask(P, `${v.n} · 흔들리는 하위 세력`, `근방의 큰 세력이 ${v.n}에 은자와 자리를 내밀었다는 말이 들어왔다. ${J(L.name, '이가')} 요즘 대전에 발을 끊었다. ${v.dirty ? '지난번 자릿세 일을 내가 덮어 준 것을 저들은 약함으로 읽었다. ' : ''}`, L, [
      { t: '직접 찾아가 술잔을 나눈다', h: '풍모', go: function* (P) { if (ok(P, '풍모', 50, (L.bond || 0) / 4)) { v.loyal += 30; bump(L, 12); say(P, `${v.n}의 터까지 혼자 찾아갔다. ${J(L.name, '은는')} 놀란 얼굴로 술상을 차렸다. 새벽녘에 ${J(L.name, '이가')} 큰 세력의 서찰을 화로에 넣었다.`, 'ok'); } else vLeave(P, v, `${J(L.name, '은는')} 정중했지만 마음은 이미 떠나 있었다. 이듬해 봄 ${J(v.n, '이가')} 깃발을 바꿔 달았다.`); } },
      { t: '본보기로 친다', h: '싸움', go: function* (P) { if (ok(P, '싸움', 50)) { I().addFame(P, 50, 'infamy'); I().gainMen(P, Math.round(v.men / 2), `무너진 ${v.n}의 사람들 가운데`); v.left = P.year; P.force.subs = (P.force.subs || []).filter(x => x !== v.n); if (L) { L.alive = false; L.died = P.year; } say(P, `${J(v.n, '을를')} 하룻밤에 쳤다. ${J(L.name, '은는')} 칼 아래 쓰러졌다. 다른 하위 세력들이 한동안 숨을 죽였다.`, 'ng'); for (const x of liveV(P)) x.loyal = Math.min(100, x.loyal + 10); } else { I().loseMen(P, 4); vLeave(P, v, `치러 갔다가 되레 사람만 잃었다. ${J(v.n, '은는')} 큰 세력의 품으로 갔다.`); } } },
      { t: '놓아준다', go: function* (P) { vLeave(P, v, `${J(v.n, '을를')} 붙잡지 않았다. ${J(L.name, '이가')} 떠나며 "그동안 신세 졌소" 한마디를 남겼다.`); } },
    ]);
  } },
  // 도움 청하기
  need: { on: () => true, go: function* (P, v) {
    const L = v.lead, foe = pk(P, ['떠돌이 산적 떼', '이웃 고을 흑도 무리', '관아 사병']);
    cnt(BD.stats.vas, 'need');
    yield* ask(P, `${v.n} · 구원 요청`, `${v.n}의 터에 ${foe}${J(foe, '이가').slice(-1)} 들이닥쳤다. 피투성이 전령이 달려왔다. "${J(L.name, '이가')} 버티고 있습니다. 사흘이면 무너집니다."`, L, [
      { t: '수하를 이끌고 달려간다', h: '싸움', go: function* (P) { if (ok(P, '싸움', 48)) { v.loyal += 20; v.saved = P.year; I().addFame(P, 40); say(P, `밤길을 달려 새벽에 닿았다. ${foe}${J(foe, '은는').slice(-1)} 앞뒤로 막히자 흩어졌다. ${J(L.name, '이가')} 부서진 문루 아래서 내 손을 잡았다.`, 'ok'); } else { v.loyal += 8; I().loseMen(P, 3); say(P, `늦게 닿았다. ${v.n}의 터는 반이 불탔다. 그래도 온 것을 저들은 보았다.`, 'ng'); } } },
      { t: '은자를 보내 사병을 사게 한다', h: '곳간에서 60냥', need: P => (P.force.treasury || 0) >= 60, go: function* (P) { P.force.treasury -= 60; v.loyal += 5; say(P, `은자를 보냈다. ${v.n}${J(v.n, '은는').slice(-1)} 사병을 사서 버텼다. ${J(L.name, '은는')} "돈은 고맙소만" 하고 말끝을 흐렸다.`, 'muted'); } },
      { t: '스스로 지키라 한다', go: function* (P) { v.loyal -= 25; say(P, `전령은 아무 말 없이 돌아갔다. ${v.n}${J(v.n, '은는').slice(-1)} 혼자 버텼고, 그 일을 잊지 않았다.`, 'ng'); } },
    ]);
  } },
  // 공물(T43): 하위 세력이 건네는 것
  tribute: { on: (P, v) => v.loyal >= 55, go: function* (P, v) {
    const L = v.lead, why = v.saved && P.year - v.saved <= 5 ? `${P.year - v.saved || 1}년 전 터가 불탈 때 와 준 은혜를 갚는다며` : '올해 터가 넉넉했다며';
    const g = pk(P, ((P.hurt || 0) >= 1 ? ['pill'] : []).concat((P.weapon || 0) < 1 ? ['weapon'] : [], ['men', 'silver', 'news']));
    cnt(BD.stats.vas, 'tribute'); cnt(BD.stats.gift, 'vassal:' + g);
    const line = { pill: '산삼 달인 영약 한 함', weapon: '대장간에서 석 달 벼린 칼 한 자루', men: '쓸 만한 장정 다섯', silver: '은자 상자', news: '이웃 무리의 장부 사본' }[g];
    say(P, `${J(v.n, '이가')} ${why} ${line}${J(line, '을를').slice(-1)} 보내왔다. ${J(L.name, '이가')} 직접 들고 와 절을 했다.`, 'bond');
    if (g === 'pill') yield* fx(P, ['pill:중품'], L);
    else if (g === 'weapon') yield* fx(P, ['weapon:명병'], L);
    else if (g === 'men') I().gainMen(P, 5, `${v.n}에서 보낸`);
    else if (g === 'silver') { P.force.treasury = (P.force.treasury || 0) + 60; say(P, `${P.force.name}의 곳간에 ${money(60)}이 들었다.`, 'ok'); }
    else { yield* fx(P, ['rumor:any'], L); say(P, '장부를 넘겨 보니 이웃 무리가 어느 길목에 사람을 두는지 다 보였다.', 'ok'); }
    v.loyal = Math.min(100, v.loyal + 3);
  } },
};
function* vasYear(P) {
  const V = liveV(P).filter(v => P.year - v.last >= 2 && P.year - v.y0 >= 1); if (!V.length) return false;
  const v = pk(P, V), keys = Object.keys(VACT).filter(k => VACT[k].on(P, v)); if (!keys.length) return false;
  const W = { past: 4, squeeze: 1.2, grab: 1, quarrel: 0.8, waver: 3, need: 1, tribute: 1.6 };
  const k = I().wpick(P, keys, x => W[x] || 1); v.last = P.year;
  yield* VACT[k].go(P, v);
  return true;
}
// 해마다 하위 세력의 마음이 조금씩 움직인다: 오래 내버려 두면 식는다
function vasDrift(P) { for (const v of liveV(P)) { v.loyal = Math.max(0, Math.min(100, v.loyal + (P.year - v.last >= 3 ? -3 : 0) + (v.dirty ? -2 : 0))); } }

// ---------- 5. 영역: 보호·점령·수탈 ----------
const HOW0 = { 보호: 55, 점령: 40, 수탈: 25 };
BD.addLand = function (P, o) {
  const f = P.force; if (!f || !o || !o.n) return null;
  const Ls = f.lands || (f.lands = []);
  const same = Ls.find(x => !x.lost && x.n === o.n);
  if (same) { same.inc = Math.round(same.inc * 1.2); if (o.how === '수탈' && same.how !== '수탈') { same.how = '수탈'; same.mood = Math.min(same.mood, 35); } cnt(BD.stats.land, 'again'); return same; }
  if (Ls.filter(x => !x.lost).length >= 10) return null;
  if (LIFE.FR?.breakExpansionPledge) LIFE.FR.breakExpansionPledge(P,o.n);
  const it = { id: (f.lSeq = (f.lSeq || 0) + 1), n: o.n, k: o.k || '마을', how: o.how || '보호', inc: Math.max(5, Math.round(o.inc || 30)), y0: P.year, mood: HOW0[o.how || '보호'] || 50, from: o.from || '' };
  Ls.push(it); cnt(BD.stats.land, it.how);
  say(P, `${J(it.n, '이가')} ${f.name}의 영역이 되었다(${it.how}). 이제 쥔 땅이 ${landN(Ls.filter(x => !x.lost).length)}이다.`, 'ok');
  P.events.push(`${P.age}세에 ${J(it.n, '을를')} ${it.how === '보호' ? '보호 구역으로 삼았다' : it.how === '점령' ? '차지했다' : '수탈하기 시작했다'}`);
  if (Ls.filter(x => !x.lost).length >= 5) I().addAch(P, '영역의 주인');
  return it;
};
const landN = n => (n <= 10 ? ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열'][n] + ' 곳' : '여러 곳'); // 기록에 숫자를 적지 않는다
const liveL = P => ((P.force && P.force.lands) || []).filter(x => !x.lost);
BD.count = P => liveL(P).length;
const moodWord = m => m >= 75 ? '민심 두터움' : m >= 50 ? '민심 무난' : m >= 30 ? '민심 싸늘함' : '민심 들끓음';
// 한 해 장부(life.js economyYear가 부른다): 세는 곳간으로, 넷에 하나는 내 몫
BD.ledger = function (P, gain) {
  const f = P.force, Ls = liveL(P); if (!f || !Ls.length) return;
  let all = 0;
  for (const it of Ls) {
    it.mood = Math.max(0, Math.min(100, it.mood + (it.how === '수탈' ? -4 : it.how === '점령' ? (it.mood < 50 ? 2 : 0) : 2)));
    if (it.famine === P.year && it.relief) continue;
    all += it.inc * (0.5 + it.mood / 200) * (0.85 + P.R() * 0.3) * (it.famine === P.year ? 0.4 : 1);
  }
  all = Math.round(all); f.landInc = all;
  if (all > 0) { f.treasury = (f.treasury || 0) + Math.round(all * 0.75); gain(all * 0.25, `영역 ${LIFE.nativeN(Ls.length)} 곳에서 걷은 세의 몫`); }
};
const LEV = {
  revolt: { on: (P, it) => it.mood < 25 && it.how !== '보호', go: function* (P, it) {
    const n = I().makeNpc(P, `${it.n} 장정 우두머리`, [-2, -1], { martial: true });
    yield* ask(P, `${it.n} · 들고일어난 영역`, `${it.n}${J(it.n, '이가').slice(-1)} 들고일어났다. ${it.how === '수탈' ? '해마다 오른 세에 곳간이 바닥났다.' : '칼로 빼앗은 땅이라 처음부터 마음을 준 적이 없다.'} 걷으러 간 수하 둘이 몽둥이에 맞아 돌아왔다. ${J(n.name, '이가')} 마을 어귀에 목책을 쳤다.`, n, [
      { t: '목책을 부수고 본보기를 보인다', h: '싸움', go: function* (P) { if (ok(P, '싸움', 45)) { it.mood = 35; it.how = '수탈'; I().addFame(P, 50, 'infamy'); P.align = I().clamp(P.align - 6, -100, 100); say(P, `목책은 반나절 만에 무너졌다. ${J(n.name, '은는')} 느티나무에 묶였다. 그 뒤로 ${it.n}에서 고개를 드는 사람은 없었다. 대신 밤마다 한 집씩 마을을 떠났다.`, 'ng'); it.inc = Math.round(it.inc * 0.85); } else { it.lost = P.year; I().loseMen(P, 3); say(P, `장정들은 생각보다 셌다. 수하 셋을 잃고 물러났다. ${J(it.n, '은는')} 관아 편에 붙었다.`, 'ng'); } } },
      { t: '세를 깎고 목책을 걷게 한다', h: '풍모', go: function* (P) { if (ok(P, '풍모', 45)) { it.mood += 35; it.inc = Math.round(it.inc * 0.7); it.how = '보호'; say(P, `${J(n.name, '과와')} 마주 앉아 셈을 다시 했다. 세는 셋에 하나가 줄었다. 마을은 목책을 걷었다.`, 'ok'); } else { it.mood += 10; it.inc = Math.round(it.inc * 0.7); say(P, '세를 깎았는데도 마을 사람들의 눈빛은 풀리지 않았다.', 'muted'); } } },
      { t: '손을 뗀다', go: function* (P) { it.lost = P.year; I().addFame(P, 10); say(P, `${it.n}에서 수하들을 거두었다. 마을 사람들이 목책 위에서 함성을 질렀다.`, 'muted'); } },
    ]);
  } },
  rival: { on: (P, it) => it.how !== '보호' || P.flags.bdFeud >= P.year - 3, go: function* (P, it) {
    const n = I().makeNpc(P, '딴 무리 두목', [-1, 1], { martial: true });
    yield* ask(P, `${it.n} · 영역을 넘보는 무리`, `${P.flags.bdFeud >= P.year - 3 ? '예전에 쫓겨난 무리가 사람을 모아 돌아왔다. ' : ''}${J(n.name, '이가')} ${it.n}에 들어와 따로 세를 걷기 시작했다. 마을 사람들은 두 번 뜯기며 우리를 원망한다. "지켜 준다더니 이게 뭐요?"`, n, [
      { t: `${J(n.name, '을를')} 찾아가 칼로 정리한다`, h: '싸움', go: function* (P) { if (ok(P, '싸움', 50)) { it.mood += 15; I().addFame(P, 40); P.flags.bdFeud = 0; say(P, `${J(n.name, '을를')} 꺾었다. 놈이 걷은 은자를 마을에 되돌려 주자 ${J(it.n, '이가')} 처음으로 우리 편을 들었다.`, 'ok'); } else { it.lost = P.year; yield* fx(P, ['hurt:경상'], n); say(P, `${n.name}의 칼이 더 빨랐다. ${J(it.n, '은는')} 놈들 손에 넘어갔다.`, 'ng'); } } },
      { t: '반씩 나누자고 한다', h: '지략', go: function* (P) { if (ok(P, '지략', 45)) { it.inc = Math.round(it.inc * 0.55); it.mood -= 10; say(P, `${J(it.n, '을를')} 동서로 나눴다. 마을 사람들 짐은 그대로 무거웠다.`, 'muted'); } else { it.lost = P.year; say(P, '나누자 했더니 놈은 우리가 약하다고 읽었다. 한 달 뒤 마을 전체가 놈들 것이 되었다.', 'ng'); } } },
    ]);
  } },
  famine: { on: (P, it) => it.k === '마을' || it.k === '고을', go: function* (P, it) {
    const n = I().makeNpc(P, `${it.n} 늙은 이장`, [-9, -9]);
    yield* ask(P, `${it.n} · 영역의 흉년`, `가뭄에 ${it.n}의 곳간이 반은 비었다. ${J(n.name, '이가')} 마당에 엎드렸다. "올해 다 바치면 아이들이 겨울을 못 넘깁니다." 뒤에서 수하들이 웅성거린다. 수하들도 처자식이 있다.`, n, [
      { t: '올해 세를 면해 준다', go: function* (P) { it.famine = P.year; it.relief = true; it.mood += 25; I().addFame(P, 25); say(P, `올해 ${it.n}의 세는 걷지 않았다. 이듬해 봄 ${it.n} 사람들이 먼저 곡식을 날라 왔다.`, 'ok'); } },
      { t: '반만 걷는다', go: function* (P) { it.famine = P.year; it.mood += 5; say(P, '반만 실었다. 이장이 떠나는 수레 뒤에서 오래 절을 했다.', 'muted'); } },
      { t: '정해진 대로 다 걷는다', go: function* (P) { it.mood -= 25; P.force.treasury = (P.force.treasury || 0) + Math.round(it.inc * 0.5); I().addFame(P, 30, 'infamy'); say(P, `곳간을 털어 수레에 실었다. 그해 겨울 ${it.n}에서 아이 둘이 굶어 죽었다는 말이 올라왔다.`, 'ng'); } },
    ]);
  } },
  youth: { on: (P, it) => it.mood >= 70, go: function* (P, it) {
    const k = 2 + Math.floor(P.R() * 3);
    say(P, `${it.n}의 장정 ${k}명이 ${J(P.force.name, '을를')} 찾아왔다. "도적 걱정 없이 농사지은 게 몇 해 만인지 모릅니다. 우리도 칼을 배우겠습니다."`, 'bond'); // 세력 이름 뒤 조사는 받침을 따른다(원장 L-A185)
    I().gainMen(P, k, `${it.n}에서 온 장정 가운데`); it.mood -= 5;
  } },
};
function* landYear(P) {
  const Ls = liveL(P).filter(it => P.year - it.y0 >= 1 && (it.evY || -9) <= P.year - 3); if (!Ls.length) return false;
  const it = pk(P, Ls), keys = Object.keys(LEV).filter(k => LEV[k].on(P, it)); if (!keys.length) return false;
  const W = { revolt: 5, rival: 0.7, famine: 1, youth: 1 };
  const k = I().wpick(P, keys, x => W[x] || 1); it.evY = P.year; cnt(BD.stats.landEv, k);
  yield* LEV[k].go(P, it);
  return true;
}
// 이벤트 효과 토큰(life.js applyFx): land:이름|종류|방식|수입, landfx:squeeze, vassal:종류:사정
BD.fxLand = function (P, s) { const [n, k, how, inc] = s.split('|'); return BD.addLand(P, { n, k, how, inc: +inc || 30, from: '' }); };
BD.fxLandFx = function (P, s) {
  if (s === 'squeeze') { for (const it of liveL(P)) { it.inc = Math.round(it.inc * 1.25); it.mood -= 15; if (it.how === '보호') it.how = '수탈'; } }
  else if (s === 'ease') { for (const it of liveL(P)) { it.inc = Math.round(it.inc * 0.85); it.mood += 15; } }
};
BD.fxVassal = function (P, s, npc) {
  const [kind, bag] = s.split(':'), v = BD.addVassal(P, kind || '무리', bag || null, npc && npc.alive !== false ? npc : null);
  if (v) say(P, `${J(v.n, '이가')} ${P.force.name}의 하위 세력이 되었다. 이끄는 이는 ${v.lead.name}.`, 'ok');
  return v;
};

// ---------- 6. 용모가 맺는 인연 ----------
const noWed = P => { if (LIFE.palaceBody(P)) return true; const m = P.member; if (!m || m.kind === '객경') return false; const f = I().facDef(m.fid); return !!(f && (f.rules || []).some(r => r === '혼인 금지' || (/^혼인 금지\(출가/.test(r) && LIFE.ordained(P)))) || LIFE.ordained(P); }; // 출가한 몸에게 혼담이 오지 않게(원장 L-A238)
const married = P => !!(P.spouse && P.spouse.alive !== false && has(P.spouse, '배우자'));
function* sparMatch(P) {
  const c = P.bonds.filter(n => alive(n) && n.sparLove && P.year - n.sparLove >= 1 && P.year - n.sparLove <= 6 && has(n, ['마음에 둔 사람', '정인']) && !n.sparAsk && !!n.sex);
  if (!c.length || P.R() > 0.45) return false;
  const n = pk(P, c); n.sparAsk = P.year; cnt(BD.stats.looks, 'spar');
  const elder = I().makeNpc(P, n.org ? `${n.org}의 장로` : `${n.name}의 ${pk(P, ['아버지', '큰오라비', '어머니'])}`, [0, 1]);
  const yrs = P.year - n.sparLove;
  // 햇수는 말로, 「꺾은 솜씨」는 그 비무에서 이겼을 때만(원장 L-A306)
  const text = `${yrs <= 1 ? '지난해' : '몇 해 전'} 비무에서 칼을 맞댄 ${n.name}. 그날 뒤로 ${J(n.name, '이가')} 내 이야기만 한다며 ${elder.role} ${J(elder.name, '이가')} 중매인을 앞세워 찾아왔다. "칼끝으로 맺은 인연이라니 흔치 않지. ${P.realm >= 2 && n.sparWon === true ? '그날 그 아이를 꺾은 솜씨도 보았네. ' : ''}혼사를 이야기해 보세."`;
  yield* ask(P, '비무가 맺은 혼담', text, n, [
    { t: '받아들인다', go: function* (P) { bump(n, 15); say(P, `${J(n.name, '이가')} 문 뒤에서 얼굴을 붉히고 서 있었다.`, 'love'); yield* I().wed(P, n); } },
    { t: '시간을 두고 더 만나 보겠다 한다', go: function* (P) { bump(n, 4); say(P, `${J(elder.name, '은는')} "젊은 것들이란" 하며 웃고 중매인을 물렸다. 혼사 이야기는 둘이 정하기 전에는 꺼내지 않기로 했다.`, 'love'); } },
    { t: '정중히 사양한다', go: function* (P) { bump(n, -25); n.rels = n.rels.filter(r => !['마음에 둔 사람', '정인'].includes(r)); if (!n.rels.length) n.rels.push('아는 사람'); n.spurn = P.year; say(P, `${J(elder.name, '은는')} 말없이 일어섰다. 그 집에서는 다시 사람을 보내지 않았다.`, 'muted'); } },
  ]);
  return true;
}
function* gazeMatch(P) {
  if (P.apt.풍모 < 72 || married(P) || noWed(P) || P.age < 17 || P.age > 32) return false;
  if (P.bonds.some(b => alive(b) && has(b, ['마음에 둔 사람', '정인', '혼약']))) return false;
  if (LIFE.CN && !LIFE.CN.open(P)) return false;
  if ((P.flags.bdGaze || -9) > P.year - 5 || P.R() > 0.06 + (P.apt.풍모 - 72) / 300) return false;
  P.flags.bdGaze = P.year; cnt(BD.stats.looks, 'gaze');
  const sexW = P.sex === 'm' ? 'f' : 'm', rich = P.R() < 0.5;
  const fit = LIFE.LOVE && LIFE.LOVE.high(P) ? LIFE.LOVE.fitMate(P) : null; // 이름 높은 몸에게 이웃 고을 총각이 혼담을 넣지 않는다. 그 처지의 집안이 온다(2026-12-09 사용자 불만)
  const n = fit || I().makeNpc(P, rich ? (sexW === 'f' ? '부잣집 외동딸' : '부잣집 막내아들') : (sexW === 'f' ? '이웃 고을 처녀' : '이웃 고을 총각'), [-3, -1], { sex: sexW, martial: false });
  n.sex = sexW; I().fleshOut(P, n); n.age = Math.max(16, P.age - 4 + Math.floor(P.R() * 6)); n.looks = 55 + Math.floor(P.R() * 35);
  const where = P.member ? pk(P, ['사문 행사에 구경 온 사람들 틈에서', '산문 아래 장날에']) : pk(P, ['등불 축제 날 다리 위에서', '장터에서 짐을 나르다', '나루터에서 배를 기다리다']);
  const text = fit ? `${P.member ? '사문 행사에 하객으로 온' : '연회 자리에서 나를 본'} ${n.org}의 ${J(n.name, '이가')} 그날 뒤로 내 이야기만 한다고 한다. 그 집 어른이 혼서와 예물 목록을 앞세워 사람을 보냈다. ${n.matchWhy}. ${LIFE.LOVE.mateLine(n)}. "얼굴 한 번만 마주 앉아 주시오."` : `${where} 나를 본 ${J(n.name, '이가')} 그날 뒤로 밥을 못 먹는다고 한다. ${rich ? '그 집 어른이 중매인과 혼수 목록부터 앞세워 보냈다.' : '그 어미가 직접 떡 한 시루를 이고 찾아왔다.'} "얼굴 한 번만 봐 주시오."`;
  yield* ask(P, '얼굴이 부른 혼담', text, n, [
    { t: '만나 본다', go: function* (P) { I().meet(P, n, '마음에 둔 사람'); n.bond = 25; n.heart = Math.max(n.heart || 0, 0.6); n.gaze = P.year; say(P, `${J(n.name, '과와')} 마주 앉았다. 고개를 들지 못하던 ${J(n.name, '이가')} 찻잔을 내려놓을 때쯤 처음 웃었다.`, 'love'); } },
    { t: '정중히 거절한다', go: function* (P) { n.gazeSpurn = P.year; P._bdGazeN = n; say(P, rich ? '중매인은 혼수 목록을 접어 들고 혀를 찼다. "이런 자리를 마다하다니."' : '떡 시루는 받지 않고 돌려보냈다. 그 어미가 몇 번이나 뒤를 돌아보았다.', 'muted'); } },
  ]);
  return true;
}
// 거절한 뒤: 한 번은 그 사람이 직접 온다
function* gazeAfter(P) {
  const n = P._bdGazeN; if (!n || !n.gazeSpurn || P.year - n.gazeSpurn < 1 || married(P) || !P.auto) return false;
  P._bdGazeN = null; cnt(BD.stats.looks, 'gazeAfter');
  yield* ask(P, '거절한 혼담의 그 사람', `지난해 혼담을 물린 ${J(n.name, '이가')} 혼자 찾아왔다. 손에 직접 지은 옷 한 벌이 들려 있다. "집안이 시킨 게 아니에요. 그냥, 얼굴 보고 거절당하고 싶었어요."`, n, [
    { t: '차 한 잔을 내고 이야기를 듣는다', go: function* (P) { I().meet(P, n, '마음에 둔 사람'); n.bond = 30; n.heart = Math.max(n.heart || 0, 0.55); say(P, `차가 식을 때까지 이야기했다. ${J(n.name, '은는')} 돌아가며 다음 장날에 또 오겠다고 했다.`, 'love'); } },
    { t: '옷은 받고 마음은 돌려보낸다', go: function* (P) { I().meet(P, n, '아는 사람'); n.bond = 5; say(P, `${J(n.name, '은는')} 고개를 끄덕이고 돌아섰다. 울지 않으려고 입술을 깨무는 것이 보였다.`, 'muted'); } },
  ]);
  return true;
}

// ---------- 해마다: 한 해에 하나까지 ----------
BD.year = function* (P) {
  if (!P.alive || P.age < 16 || P.captivity || P.jail || (P.hurt || 0) >= 3) return;
  vasDrift(P);
  const mo0 = P.month; P.month = 3 + Math.floor(P.R() * 8);
  try {
    if (P.R() < 0.6 && (yield* bagYear(P))) return;
    if (P.force && P.R() < 0.4 && (yield* vasYear(P))) return;
    if (P.force && P.R() < 0.3 && (yield* landYear(P))) return;
    if (!married(P) && !noWed(P) && ((yield* sparMatch(P)) || (yield* gazeAfter(P)) || (yield* gazeMatch(P)))) return;
    if (P.R() < 0.18) yield* giftYear(P);
  } finally { if (P.alive) P.month = mo0; }
};

// ---------- 보기: 영역과 하위 세력 ----------
BD.view = function (P) {
  const f = P.force; if (!f) return [];
  const out = [];
  for (const it of f.lands || []) out.push({ k: it.k, n: it.n, lost: !!it.lost, line: it.lost ? `${LIFE.whenWord(P, it.y0)} 쥠 · ${LIFE.whenWord(P, it.lost)} 잃음` : `${it.how} · 한 해 ${money(it.inc)} 안팎 · ${moodWord(it.mood)}${it.from ? ` · ${it.from}` : ''}` });
  for (const v of f.vassals || []) out.push({ k: '하위 세력', n: v.n, lost: !!v.left, line: v.left ? `${LIFE.whenWord(P, v.y0)} 거둠 · ${LIFE.whenWord(P, v.left)} 떨어져 나감` : `${v.kind} · 이끄는 이 ${v.lead.name} · ${v.loyal >= 70 ? '충성스러움' : v.loyal >= 45 ? '따름' : v.loyal >= 25 ? '흔들림' : '딴마음'}` });
  return out;
};
})();
