// 원한(2026-12-03). 두 가지를 맡는다.
//  1. 파문당한 사람의 원한. 쫓겨나고 몇 해가 지나 칼과 이름이 자라면 빚을 어떻게 할지 정한다.
//     - 세력을 세워 정면으로 되갚는다: 사람을 모으고, 초절정에 이르면 산문 앞에 선다.
//     - 그림자처럼 갉아먹는다: 표물·분타·돈줄을 친다. 세 번 치면 사문이 추살대를 보내고, 그것을 넘기면 사문이 먼저 화해를 청한다.
//     - 내려놓는다: 내 이름으로 살아 증명한다. 이름이 퍼지면 사문이 먼저 찾아와 그날의 판결을 거둔다.
//     복수귀는 내려놓으려 해도 의지 판정을 넘어야 한다.
//  2. 복수귀. 원수가 살아 있는 동안 원수의 소식이 자주 들리고 수련이 붙지만(traits_life), 원수의 그림자만 봐도 칼이 먼저 나간다.
(function () {
const I = () => LIFE._in;
const GR = LIFE.GR = {};
const pk = (P, l) => l[Math.floor(P.R() * l.length)];
function* ask(P, title, text, options, who) {
  const i = I();
  const ch = yield { ask: title, text, month: P.month, who, options };
  const o = options[ch] || options[options.length - 1];
  i.say(P, text, 'act', P.month); i.say(P, `▸ ${o[0]}`, 'pick', P.month);
  return options.indexOf(o);
}
const menOf = P => (P.force ? P.force.men || 0 : 0) + (P.men || 0);
function healed(P, f, line) {
  const i = I();
  P.flags.expelHealed = P.year; i.repAdd(P, f.id, 30);
  i.say(P, line, 'big');
  P.events.push(`${P.age}세에 ${I().J(f.n, '과와')}의 원한을 매듭지었다`);
}

function* exileYear(P) {
  const i = I(), fid = P.flags.expelled;
  if (!fid || P.flags.expelHealed || P.age < 18 || P.captivity) return;
  const f = i.facDef(fid); if (!f || !i.factionAlive(P, fid)) return;
  const g = P.flags.exg || (P.flags.exg = { y: P.year, step: 0, hits: 0 });
  const avenger = i.hasTrait(P, '복수귀');
  if (g.step === 0) {
    if (P.year - g.y < 3 || (P.realm < 3 && P.age < 28) || P.R() > (avenger ? 0.6 : 0.3)) return;
    const yrs = P.year - (g.from || g.y);
    g.from = g.from || g.y;
    const ch = yield* ask(P, '닫힌 산문', `${f.n}에서 쫓겨난 지 ${yrs}해. 산문이 닫히던 소리가 아직 귀에 남았다. 그사이 칼도, 곁의 사람도 달라졌다. 이 빚을 어떻게 할지 정할 때가 왔다.`, [
      ['사람을 모아 정면으로 되갚는다', '세력을 세운다. 오래 걸리고 판이 크다'],
      ['표물과 돈줄을 몰래 쳐서 조금씩 갚는다', '표물·분타·돈줄을 친다. 악명이 붙는다'],
      ['원한을 내려놓는다', '내 이름으로 살아 증명한다'],
      ['아직 때가 아니다', ''],
    ]);
    if (ch === 3) { g.y = P.year; return; }
    if (ch === 2 && avenger && !i.check(P, '의지', 65).ok) {
      i.say(P, '내려놓겠다고 마음먹은 밤, 꿈에 그날의 계율당이 나왔다. 깨어 보니 칼을 쥐고 있었다. 아직은 놓을 수 없다.', 'ng', P.month);
      g.path = 'raid';
    } else g.path = ['force', 'raid', 'peace'][ch];
    g.step = 1; g.y = P.year;
    if (g.path === 'peace') { i.say(P, '그날의 일은 가슴에 묻었다. 사문의 이름을 입에 올리지 않기로 했다.', 'muted', P.month); if (i.hasTrait(P, '원한') && i.loseTrait) i.loseTrait(P, '원한', '원한을 내려놓았다.'); } /* 내려놓은 원한이 십 년 뒤 「복수귀」로 붙었다(2026-12-22 QA 03a) */
    return;
  }
  if (P.year - g.y < 2 || P.R() > 0.5) return;
  g.y = P.year;
  if (g.path === 'force') {
    if (g.step === 1) {
      if (i.stageOf(P.fame) + i.stageOf(P.infamy) < 2 && menOf(P) < 10) { if (g.told) return; g.told = 1; i.say(P, `${f.n}에 맞설 사람을 모으러 다녔다. 파문당한 자의 깃발 아래 서겠다는 사람은 드물었다.`, 'muted', P.month); return; }
      i.say(P, `${f.n}에서 쫓겨난 자, 등 돌린 자, 내 칼을 보고 찾아온 자들이 하나둘 모였다. 밤마다 산문의 지도를 펴 놓고 둘러앉았다.`, 'act', P.month);
      yield* i.applyFx(P, ['men+15']); g.step = 2; return;
    }
    if (P.realm < 5 || menOf(P) < 20) { if (P.R() < 0.4) i.say(P, `아직 ${f.n}의 장로들을 넘을 칼이 아니다. 사람들에게 조금만 더 기다리라 했다.`, 'muted', P.month); return; }
    const ch = yield* ask(P, '산문 앞', `${f.n}의 산문 앞에 ${menOf(P)}명을 세웠다. 돌계단 위에서 장로들이 내려다본다. 쫓겨나던 날 내려가던 그 계단이다.`, [
      ['산문을 깨고 들어간다', '싸움'], ['장문인과 단둘이 결판을 청한다', '싸움'], ['그날의 판결을 거두라고만 요구한다', '위압'],
    ]);
    if (ch === 2) {
      if (i.check(P, '위압', 60, i.stageOf(P.fame) * 5).ok) { healed(P, f, `한나절을 버티던 장로들이 끝내 산문을 열었다. 장문인이 내려와 그날의 판결을 거두었다. 피 한 방울 흘리지 않았다. 강호가 그 일을 오래 이야기했다.`); i.addFame(P, 3000); }
      else { i.say(P, `장로들은 대꾸하지 않았다. 해가 지자 사람들이 하나둘 등을 돌렸다.`, 'ng', P.month); yield* i.applyFx(P, ['men-5']); }
      return;
    }
    const n = i.makeNpc(P, ch === 0 ? `${f.n} 장로` : `${f.n} 장문인`, [-1, 0], { fac: f, gen: ch === 0 ? 'elder' : 'head' }); n.org = f.n; n.fid = f.id;
    const r = yield* i.fightAsk(P, n, `${f.n}의 산문`, { lethal: true, why: '파문의 원한' });
    if (!P.alive) return;
    if (r && r.win) { healed(P, f, `${J2(f.n)} 무릎을 꿇었다. 계율당이 그날의 판결문을 내 앞에서 불살랐다. 쫓겨난 자가 산문을 깨고 들어온 일은 강호에 처음이라 했다.`); i.addFame(P, 5000); i.repAdd(P, f.id, -40); }
    else { i.say(P, `산문을 넘지 못했다. 따르던 사람들이 흩어졌다. 다시 일어서려면 몇 해가 걸릴 것이다.`, 'ng', P.month); yield* i.applyFx(P, ['men-10']); }
    return;
  }
  if (g.path === 'raid') {
    if (g.hits < 3) {
      const what = pk(P, ['표물 수레', '분타 곳간', '전장에 맡긴 돈', '약초밭', '하산한 제자들의 숙소']);
      const ch = yield* ask(P, '그림자', `${f.n}의 ${i.J(what, '이가')} ${i.atText(P)} 근처를 지난다는 말을 들었다. 지키는 사람은 많지 않다.`, [['밤을 틈타 몰래 친다', '정교'], ['이번에는 그냥 지나가게 둔다', '']]);
      if (ch === 1) return;
      if (i.check(P, '정교', 55 + g.hits * 5).ok) { g.hits++; i.repAdd(P, f.id, -15); i.addFame(P, 300, 'infamy'); i.say(P, `밤을 틈타 ${i.J(what, '을를')} 쳤다. 아침에 ${f.n} 사람들이 잿더미 앞에서 얼굴을 붉혔다. 누구 짓인지는 다들 짐작한다.`, 'ok', P.month); }
      else { yield* i.applyFx(P, ['hurt:경상']); i.say(P, `지키는 자가 생각보다 많았다. 화살을 맞고 물러났다.`, 'ng', P.month); }
      return;
    }
    const n = i.makeNpc(P, `${f.n} 추살대장`, [0, 1]); n.org = f.n; n.fid = f.id;
    i.say(P, `${J2(f.n)} 더는 참지 않았다. 추살대가 산문을 나섰다는 소식이 돌았다.`, 'ng', P.month);
    const r = yield* i.fightAsk(P, n, `${f.n}의 추살대`, { lethal: true, why: '파문의 원한' });
    if (!P.alive) return;
    if (!r || !r.win) { g.hits = 1; return; }
    const ch = yield* ask(P, '사문의 서신', `추살대가 돌아가지 못한 지 석 달, ${f.n}에서 서신이 왔다. 「그날의 판결은 사문이 성급했다. 이제 그만 칼을 거두자.」 장문인의 인장이 찍혀 있다.`, [['받아들인다', ''], ['끝까지 간다', '산문 앞에 선다']]);
    if (ch === 0) healed(P, f, `서신을 받아들였다. 몇 해를 이어 온 그림자 싸움이 끝났다. ${J2(f.n)} 쫓겨난 자에게 먼저 고개를 숙였다는 말이 돌았다.`);
    else { g.path = 'force'; g.step = 2; i.say(P, '서신을 불살랐다. 고개 숙인 서신 한 장으로 끝낼 일이 아니다.', 'act', P.month); }
    return;
  }
  if (g.path === 'peace') {
    if (i.stageOf(P.fame) < 2 && P.realm < 5) return;
    const el = i.makeNpc(P, `${f.n} 장로`, [0, 0], { fac: f, gen: 'elder' }); el.org = f.n; el.fid = f.id;
    const ch = yield* ask(P, '찾아온 장로', `${J2(el.name)} 찾아왔다. ${f.n}의 장로다. 내 이름이 강호에 퍼진 뒤였다. "그때 사문이 성급했소. 장문인께서 다시 이름을 올리자 하시오."`, [
      P.force ? ['서로 오가며 지내기로 한다', '돌아가지는 않는다'] : ['사문으로 돌아간다', '객경으로'], ['사과만 받는다', ''], ['돌려보낸다', ''],
    ], el);
    if (ch === 0 && P.force) healed(P, f, '내게는 이끌 ' + i.J(P.force.name, '이가') + ' 있다. 돌아가는 대신 ' + i.J(f.n, '과와') + ' 서로 사람을 보내 오가기로 했다. 쫓겨난 자에게 옛 사문의 사자가 드나드는 것을 보고 강호가 수군댔다.'); // 내 세력을 이끄는 사람은 옛 사문의 객경으로 들어가지 않는다
    else if (ch === 0 && !P.member) { healed(P, f, `${f.n}의 명부에 내 이름이 다시 올랐다. 산문을 오르는 계단이 쫓겨나던 날보다 짧게 느껴졌다.`); i.join(P, f.id, '다시 ', Math.min(3, i.ladderOf(f).length - 2), null, '객경'); }
    else if (ch <= 1) healed(P, f, `장로의 사과를 받았다. 돌아가지는 않았다. 그날의 일은 이제 지나간 일이다.`);
    else { healed(P, f, `장로를 돌려보냈다. 사문이 먼저 찾아왔다는 것으로 충분했다.`); i.addFame(P, 800); }
  }
}
const J2 = s => I().J(s, '이가');

// 복수귀: 원수의 그림자에 칼이 먼저 나간다
function* avengerYear(P) {
  const i = I();
  if (!i.hasTrait(P, '복수귀') || P.captivity || P.age < 16) return;
  const foes = i.relPeople(P, ['원수']); if (!foes.length) return;
  const foe = pk(P, foes);
  if (P.year - (P.flags.avNewsY || -99) >= 4 && P.R() < 0.4) P.flags.avNewsY = P.year, i.say(P, `${foe.name}의 소식이 들렸다. ${pk(P, ['요즘은 ' + (foe.org || '어느 고을') + '에 머문다고 한다', '잔치를 열었다고 한다', '새 수하를 들였다고 한다', '어디서 크게 이겼다고 한다'])}. 그날 밤 칼을 닦았다.`, 'bond', P.month);
  if (P.year - (P.flags.avOutY || -99) < 5 || P.R() >= 0.08) return;
  if (window.LIFE.indoors && window.LIFE.indoors(P)) return; // 장터와 객잔에서 마주치는 일이다
  P.flags.avOutY = P.year;
  const lookalike = P.R() < 0.4, F = foe.name, Fj = i.J(F, '과와');
  const text = lookalike
    ? pk(P, [`장터 인파 속에서 ${Fj} 꼭 닮은 뒷모습을 보았다. 어깨를 트는 버릇까지 같다. 손이 칼자루로 간다.`, `나루에서 배를 기다리는데 ${Fj} 같은 목소리가 들렸다. 웃음 끝을 길게 끄는 것까지 같다. 숨이 거칠어진다.`, `해 질 녘 골목 끝에 ${Fj} 같은 차림의 사내가 서 있다. 허리에 찬 칼집 무늬가 눈에 익다.`])
    : pk(P, [`객잔 옆자리에서 누가 ${F}의 이름을 들먹이며 웃었다. ${F}의 사람이라고 한다. 귀에 피가 몰린다.`, (foe.org || (foe.realm || 0) >= 2 ? `${F}의 깃발을 단 수레가 길을 비키라며 채찍을 휘둘렀다. 마부가 ${F}의 이름을 대며 거들먹거린다.` : `장터 한복판에서 ${i.J(F, '이가')} 내 험담을 늘어놓고 있었다. 사람들이 힐끔힐끔 나를 본다.`), `찻집에서 ${F}의 수하라는 자가 내 이야기를 안주 삼는다. "그 사람도 한물갔지." 찻잔이 손안에서 금이 간다.`]);
  const ch = yield* ask(P, '참지 못하다', text, [['참는다', '의지'], ['칼을 뽑는다', '싸움']], null);
  if (ch === 0 && i.check(P, '의지', 65).ok) { i.say(P, '손톱이 손바닥을 파고들 때까지 주먹을 쥐었다. 끝내 칼은 뽑지 않았다.', 'muted', P.month); return; }
  if (ch === 0) i.say(P, '참으려 했다. 손이 먼저 나갔다.', 'ng', P.month);
  if (lookalike) {
    i.say(P, `칼끝이 목에 닿고서야 그가 돌아보았다. 처음 보는 얼굴이었다. 그 사람이 주저앉아 떨었다. 장터 사람들이 나를 미친 사람 보듯 했다.`, 'ng', P.month);
    yield* i.applyFx(P, ['align-3', 'infamy+150']);
    return;
  }
  const spot = /^찻집/.test(text) ? '찻집' : /수레|길을 비키/.test(text) ? '길' : '객잔';
  const n = i.makeNpc(P, `${foe.name}의 수하`, [-1, 0]); n.org = foe.org;
  const r = yield* i.fightAsk(P, n, `${spot}의 칼부림`, { why: `${foe.name}의 이름` });
  if (!P.alive) return;
  i.say(P, r && r.win ? `${spot === '길' ? '길바닥' : spot + ' 바닥'}에 피가 고였다. ${foe.name}의 귀에도 곧 들어갈 것이다. 놈이 이제 나를 경계할 것이다.` : `분을 못 이겨 휘두른 칼은 무디었다. 얻어맞고 ${spot === '길' ? '길가로 밀려났다' : spot + '에서 쫓겨났다'}.`, r && r.win ? 'act' : 'ng', P.month);
  yield* i.applyFx(P, ['infamy+100']);
}

// 중상의 소문(2026-12-03 사용자 요청). 이름(협명이든 악명이든)이 난 사람이 크게 다쳐 누우면 그 소문이 돈다.
// 원수는 이때를 놓치지 않고, 나와 칼을 맞댄 세력은 자객을 보낸다
function* woundedYear(P) {
  const i = I();
  const w = (P.wounds || []).filter(x => x.left >= 3 && x.lv >= 2).sort((a, b) => b.lv - a.lv)[0];
  // 일류까지는 fit.js의 '다친 틈을 노린 자'가 맡는다. 여기서는 절정 위의 이름 난 사람만 본다(같은 상처에 습격이 두 번 오지 않게)
  if (!w || P.realm <= 3 || P.captivity || P.year - (P.flags.woundHuntY || -99) < 4) return;
  const st = Math.max(i.stageOf(P.fame), i.stageOf(P.infamy)); if (st < 2) return;
  const foes = i.relPeople(P, ['원수']).filter(b => (b.realm || 0) >= Math.max(1, P.realm - 2));
  const side = i.sideOf(P), FOE = { 정: ['사', '마'], 사: ['정'], 마: ['정'], 중: [] }[side] || [];
  const facs = (window.FACTIONS || []).filter(f => i.factionAlive(P, f.id) && (((P.rep || {})[f.id] || 0) <= -30 || (st >= 3 && FOE.includes(f.t))) && !['beggar', 'info'].includes(f.lad));
  if (!foes.length && !facs.length) return;
  if (P.R() >= 0.3) return;
  P.flags.woundHuntY = P.year;
  const reach = ['', '고을에', '한 지방에', '여러 성에', '천하에'][st];
  let n, who;
  if (foes.length && (P.R() < 0.6 || !facs.length)) { n = pk(P, foes); who = `${J2(n.name)} 그 소문을 들었다.`; }
  else { const f = pk(P, facs); n = i.makeNpc(P, `${f.n}의 자객`, [0, 1]); n.org = f.n; n.fid = f.id; who = `${J2(f.n)} 그 소문을 들었다.`; }
  const men = menOf(P);
  const opts = [['몸을 일으켜 맞선다', '싸움'], ['밤을 틈타 거처를 옮긴다', '순발']];
  if (men >= 5) opts.push(['수하들에게 문을 지키게 한다', '지략']);
  const ch = yield* ask(P, '누운 범', `내가 크게 다쳐 자리보전한다는 소문이 ${reach} 돌았다. ${who} 사흘째 밤, 담장 너머 기와가 한 장 미끄러지는 소리가 났다.`, opts, null);
  if (ch === 1) {
    if (i.check(P, '순발', 55).ok) { i.moveTo(P, i.nearPlace(P, 120)); i.say(P, '뒷문으로 빠져나가 이웃 고을로 숨어들었다. 이튿날 비어 있는 거처가 쑥대밭이 되었다고 한다.', 'ok', P.month); return; }
    i.say(P, '다리가 말을 듣지 않았다. 뒷문을 나서기도 전에 길이 막혔다.', 'ng', P.month);
  } else if (ch === 2) {
    if (i.check(P, '지략', 50, Math.min(20, men / 5)).ok) { i.say(P, `수하들이 횃불을 들고 담장을 돌았다. 숨어든 자들이 기척을 들키고 물러났다. ${n.name}의 이름이 그들 입에서 나왔다고 한다.`, 'ok', P.month); yield* i.applyFx(P, ['men-2']); return; }
    i.say(P, '수하들이 막아섰지만 오래가지 못했다. 방문이 부서졌다.', 'ng', P.month); yield* i.applyFx(P, ['men-4']);
  }
  const r = yield* i.fightAsk(P, n, '누운 범', { lethal: true, why: '중상의 소문' });
  if (!P.alive) return;
  i.say(P, r && r.win ? '성치 않은 몸으로 끝내 물리쳤다. 다친 범을 건드리면 어떻게 되는지 강호가 알게 되었다.' : '몸이 따라 주지 않았다. 겨우 목숨만 건졌다.', r && r.win ? 'ok' : 'ng', P.month);
  if (r && r.win) i.addFame(P, 400);
}

GR.year = function* (P) {
  yield* exileYear(P); if (!P.alive) return;
  yield* avengerYear(P); if (!P.alive) return;
  yield* woundedYear(P);
};
})();
