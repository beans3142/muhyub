// 일인전승 무공을 잇는 길(2026-12-09 사용자: 「은거고수나 유명 무공들 만들어서」). 무공 목록과 사연은 data/arts_heir.js(G.HEIR_ARTS).
// 한 대에 한 사람: 무공마다 지금 쥔 사람(P.ijReg[이름].holder: master 숨은 고수 · P 나 · rival 다른 후인 · none 끊김)이 하나뿐이다.
// 고수가 먼저 나를 눈여겨본 까닭이 있어야 온다. 정은 남을 도운 일(협행 둘 이상), 사는 칼을 쓴 일(약탈·청부 또는 사람을 벤 일), 마는 망설임 없이 벤 일(다섯 이상)이나 마공.
// 시험은 주사위가 아니라 사람됨이다. 세 해에 걸친다.
//  1해: 일을 시킨다(나룻배·돌 나르기·지붕 고치기…). 중간에 큰돈이나 이름이 걸린 일이 끼어든다. 남느냐 떠나느냐.
//  2해: 다른 후보가 하나 나타나고, 마음이 시험받는 일이 실제로 벌어진다. 정은 약속과 물에 빠진 아이, 사는 고수를 팔자는 꾐, 마는 하나만 남으려는 칼.
//  3해: 고수가 이름과 맹세와 옛 원수를 털어놓는다. 받느냐 사양하느냐. 받으면 한 해 동안 입으로 배우고, 마지막에 고수가 제 기운으로 맥 하나를 뚫어 준다(개맥).
//       개맥은 평생 한 번이다. 그래서 이 무공은 한 사람에게만 넘어간다. 둘째 제자가 청해도 가르칠 수 없다.
// 이은 뒤: 고수는 옛 원수를 찾아 떠나고, 한두 해 뒤 그 원수가 나를 찾아온다. 몇 해 안에 맹세가 시험받는 날이 온다(어기면 무공이 손에 설어진다).
//          나이 들어 제자 가운데 하나를 고르고(개맥), 다른 제자가 청하면 물리친다. 제자가 없으면 사람을 찾아 나서거나 내 대에서 끊는다.
(function () {
const LIFE = window.LIFE; if (!LIFE || !LIFE.D) return;
const G = window, D = LIFE.D, I = () => LIFE._in;
const HA = LIFE.HA = {};
const lay = (...a) => a.filter(Boolean).join(' ');
const R12 = P => 1 + Math.floor(P.R() * 12);
const i_J = (s, p) => I().J(s, p);
const ARTS = () => G.HEIR_ARTS || [];
for (const a of ['일인전승', '의발 전수']) if (LIFE.ACHS && !LIFE.ACHS.includes(a)) LIFE.ACHS.push(a);
HA.isHeir = def => !!(def && (def.tg || []).includes('일인전승'));
const reg = P => P.ijReg || (P.ijReg = Object.fromEntries(ARTS().map(a => [a.n, { holder: 'master' }])));
HA.reg = reg;
const defOf = n => ARTS().find(a => a.n === n);
const alive = n => n && n.alive !== false && !n.gone;
// 고수가 나를 눈여겨본 까닭. 없으면 오지 않는다
function sideOf(P) {
  const i = I(), d = P.deeds || {}, kills = P.kills || 0;
  const ma = ((i.qn && i.qn(P).ma) || 0) >= 30 || (P.arts || []).some(a => i.isDemonArt && i.isDemonArt(a.def));
  if ((P.align <= -25 && kills >= 5) || (ma && P.align < 0)) return '마';
  if (P.align >= 10 && (d.협행 || 0) >= 2 && P.infamy <= P.fame) return '정';
  if (P.align < 15 && P.align > -40 && ((d.약탈 || 0) + (d.청부 || 0) >= 1 || kills >= 3)) return '사';
  return null;
}
HA.sideOf = sideOf;
const RATE = 0.04; // 까닭이 있는 사람에게 한 해 4%. 잰 값(tools/audits/audit_pungmo.js 600생): 자동 진행 시 고수를 만난 생 3%, 전인이 된 생 1%. 갈림길을 무작위로 고르면 만난 생 4%, 전인 0%
const disciples = P => I().relPeople(P, ['제자']).filter(alive);
const ownArt = P => P.ij && (P.arts || []).find(a => a.def.n === P.ij.art);

const oPlan = D.plan, oSlot = D.slot;
D.plan = function (P, put, closed, sch) {
  oPlan.call(this, P, put, closed, sch);
  if (closed || P.jail || P.captivity || !ARTS().length) return;
  const J = P.ij;
  if (!J) { if (!P.flags.ijMet && P.age >= 16 && P.age <= 42 && P.realm >= 2 && sideOf(P) && P.R() < RATE) put(R12(P), 'd:ij'); return; }
  if ([1, 2, 3].includes(J.step)) { if (P.year >= J.y) put(R12(P), 'd:ij'); return; }
  if (J.step !== 'held' || !ownArt(P)) return;
  if (!J.foeDone && P.year >= J.foeY) put(R12(P), 'd:ij');
  else if (!J.dutyDone && P.year >= J.dutyY) put(R12(P), 'd:ij');
  else if (!J.heir && !J.end && P.age >= 45 && disciples(P).length && P.year - (J.waitY ?? -99) >= 3 && P.R() < 0.35) put(R12(P), 'd:ij');
  else if (!J.heir && !J.end && P.age >= 56 && !disciples(P).length && P.year - (J.waitY ?? -99) >= 3) put(R12(P), 'd:ij');
  else if (J.heir && !J.askDone && disciples(P).some(d => d.name !== J.heir && (d.bond || 0) >= 20) && P.R() < 0.3) put(R12(P), 'd:ij');
};
D.slot = function* (P, k, mo) {
  if (k !== 'ij') { yield* oSlot.call(this, P, k, mo); return; }
  const J = P.ij;
  if (!J) { if (!(G.LIFE.indoors && G.LIFE.indoors(P))) yield* meetStep(P, mo); return; } // 숨은 고수는 저잣거리에서 만난다
  if (J.step === 1) { P.ij = null; delete P.flags.ijMet; return; } // 첫 만남이 문 앞에서 막혀(engine/events/director.js) 이야기가 열리지 않은 채 남은 자리. 없는 함수를 불러 생이 멈추었다(2026-12-26). 처음부터 다시 만난다
  if (J.step === 2) { yield* secondYear(P, mo); return; }
  if (J.step === 3) { yield* burden(P, mo); return; }
  if (J.step !== 'held' || !ownArt(P)) return;
  if (!J.foeDone && P.year >= J.foeY) { yield* foeStep(P, mo); return; }
  if (!J.dutyDone && P.year >= J.dutyY) { yield* dutyStep(P, mo); return; }
  if (!J.heir && !J.end && P.age >= 45 && disciples(P).length) { yield* chooseHeir(P, mo); return; }
  if (!J.heir && !J.end && P.age >= 56) { yield* lonely(P, mo); return; }
  if (J.heir && !J.askDone) yield* refuseSecond(P, mo);
};

const whoOf = ms => (ms.sex === 'f' ? '노파' : '노인');
function fail(P, why) { const J = P.ij; J.step = 'fail'; J.why = why; } // 무공은 고수(또는 다른 후인)에게 그대로 남는다
function rivalTakes(P) {
  const J = P.ij, rv = J.rv, x = defOf(J.art).ij; if (!alive(rv)) return;
  reg(P)[J.art] = { holder: 'rival', name: rv.name }; rv.arts = (rv.arts || []).concat(J.art); rv.ijHeir = J.art;
  I().say(P, `이듬해 봄, ${I().J(rv.name, '이가')} 「${x.ep}」의 것을 이었다는 말이 들려왔다. 한 대에 한 사람이라던 그 자리였다.`, 'rumor', P.month);
}

// ---------- 처음 만남 ----------
function* meetStep(P, mo) {
  const i = I(), side = sideOf(P); if (!side) return;
  const R = reg(P), pool = ARTS().filter(a => a.ij.side === side && R[a.n] && R[a.n].holder === 'master'); if (!pool.length) return;
  const def = i.pk(P, pool), x = def.ij;
  const ms = i.makeNpc(P, x.role, [5 - P.realm, 6 - P.realm], { band: [5, 6], keep: true, sex: /노파/.test(x.role) ? 'f' : 'm' });
  ms.age = 72 + Math.floor(P.R() * 18); ms.epithet = x.ep; ms.martial = true; ms.hiddenMaster = true;
  P.flags.ijMet = P.year; P.ij = { art: def.n, ms, step: 1, y: P.year };
  const w = whoOf(ms);
  const text = lay(x.cover, `처음 몇 번은 그냥 스쳐 지나갔다. 네 번째 마주쳤을 때 ${i_J(w, '이가')} 먼저 말을 걸었다.`, x.seen, x.chore);
  const ch = LIFE.AUTO.delegated(P) ? 0 : yield { ask: '숨어 사는 늙은이', month: mo, who: ms, text, options: [['시키는 대로 한다', '까닭은 묻지 않는다'], ['무엇을 가르쳐 줄 것인지 먼저 묻는다', ''], ['갈 길이 바쁘다며 사양한다', '']] };
  i.say(P, text, 'act', mo);
  if (ch === 2) { i.say(P, `${i_J(w, '은는')} 붙잡지 않았다. "그래, 갈 길이 있는 놈은 가야지." 몇 달 뒤 다시 그 길을 지났을 때 ${i_J(w, '은는')} 없었다.`, 'muted', mo); fail(P, '사양'); return; }
  if (ch === 1) i.say(P, `"가르칠 것이 있는지 없는지는 네가 정하는 게 아니다." ${i_J(w, '이가')} 등을 돌렸다. 그래도 내쫓지는 않았다. 이튿날부터 시킨 일을 했다.`, 'muted', mo);
  else i.say(P, '이튿날부터 시킨 일을 했다. 까닭은 묻지 않았다.', 'act', mo);
  i.meet(P, ms, '아는 사람'); ms.bond = ch === 0 ? 20 : 10;
  // 중간에 끼어드는 일: 내 처지가 부르는 일감이나 이름이 걸린 자리
  const fameCall = i.stageOf(P.fame || 0) >= 1;
  const lure = fameCall ? `두 달째 되던 날, 이름난 세가에서 비무 초청장이 왔다. 이긴 사람에게는 강호에 이름이 하나 더 붙는 자리였다. 열흘 안에 와야 한다고 했다.` : `두 달째 되던 날, 큰 상단에서 호위를 구한다는 기별이 왔다. 석 달 품삯이 한 해 벌이와 맞먹었다. 내일 떠난다고 했다.`;
  const ch2 = LIFE.AUTO.delegated(P) ? (P.R() < 0.6 ? 0 : 1) : yield { ask: '두 달째', month: mo, who: ms, text: lure, options: [['남아서 시킨 일을 마저 한다', ''], ['다녀와서 마저 하겠다 한다', fameCall ? '이름이 오를 수 있다' : '돈이 든다']] };
  i.say(P, lure, 'act', mo);
  if (ch2 === 1) {
    yield* i.applyFx(P, fameCall ? ['fame+10'] : ['wealth+12'], null);
    i.say(P, `"다녀오너라." ${i_J(w, '은는')} 그 말만 했다. 돌아와 보니 거처에는 다른 사람이 살고 있었다. ${i_J(w, '이가')} 어디로 갔는지 아는 사람은 없었다.`, 'muted', mo); fail(P, '떠남'); return;
  }
  i.say(P, `${fameCall ? '초청장은 화로에 들어갔다.' : '기별을 가져온 사람을 돌려보냈다.'} ${i_J(w, '이가')} 불을 쬐며 아무 말도 하지 않았다. 석 달이 지나자 ${i_J(w, '이가')} 말했다. "내년에 다시 와라."`, 'bond', mo);
  ms.bond += 10; P.ij.step = 2; P.ij.y = P.year + 1;
}

// ---------- 둘째 해: 다른 후보와 마음의 시험 ----------
function* secondYear(P, mo) {
  const i = I(), J = P.ij, def = defOf(J.art), x = def.ij, ms = J.ms, w = whoOf(ms);
  if (!alive(ms)) { fail(P, '고수의 죽음'); return; }
  const rv = i.makeNpc(P, '또 하나의 후인 후보', [0, 1], { keep: true }); J.rv = rv;
  const nm = rv.name, J_ = (s, p) => i.J(s, p);
  if (x.side === '정') {
    const text = lay(`해가 바뀌었다. ${i_J(w, '이가')} 처음으로 초식 하나를 보여 주겠다며 날을 잡았다. 개울이 내려다보이는 바위 위, 해 뜰 무렵이었다.`, `그 자리에는 한 사람이 더 불려 온다고 했다. ${nm}. ${i_J(w, '이가')} 나보다 먼저 눈여겨본 사람이었다.`,
      '약속한 날 새벽, 바위로 오르는 길에 개울가에서 아낙 하나가 울부짖었다. 밤새 불어난 물에 아이가 떠내려가고 있었다. 뛰어들면 해 뜨기 전에 바위에 닿지 못한다.', `"그날 오지 않는 놈에게는 다시 보여 주지 않는다." ${w}의 말이 귀에 남아 있었다.`);
    const ch = LIFE.AUTO.delegated(P) ? (P.align >= 15 ? 0 : 1) : yield { ask: '약속한 새벽', month: mo, who: ms, text, options: [['물에 뛰어든다', ''], ['바위로 오른다', '']] };
    i.say(P, text, 'act', mo);
    if (ch === 0) {
      i.say(P, lay('아이를 건져 아낙에게 안기고 나니 해가 중천이었다. 젖은 채로 바위에 올랐다.', `${J_(nm, '은는')} 이미 초식 하나를 받고 내려간 뒤였다. ${i_J(w, '이가')} 바위 끝에서 개울을 내려다보고 있었다.`, `"여기서는 개울이 다 보인다." 한참 뒤에 말을 이었다. "저놈은 물이 불기 전에 지나갔으니 탓할 일이 없다. 그런데 내 것은 물에 뛰어든 놈에게 간다."`), 'bond', mo);
      i.meet(P, rv, '맞수'); rv.bond = -10; ms.bond += 20; J.step = 3; J.y = P.year + 1; return;
    }
    i.say(P, lay(`바위에 오르니 ${J_(nm, '이가')} 먼저 와 있었다. ${i_J(w, '은는')} 초식을 보여 주는 대신 오래 개울 쪽을 내려다보았다. 아래에서 마을 사람들이 장대로 아이를 건져 올리고 있었다.`, `"여기서는 개울이 다 보인다." 그 말뿐이었다. 그날 이후 ${i_J(w, '은는')} 나를 부르지 않았다.`), 'ng', mo);
    i.meet(P, rv, '맞수'); fail(P, '약속'); rivalTakes(P); return;
  }
  if (x.side === '사') {
    const text = lay(`해가 바뀌었다. 이번엔 나 말고 한 사람이 더 ${w} 곁을 맴돌았다. ${nm}. 같은 일을 시킨다 했다.`, `어느 밤 ${J_(nm, '이가')} 술병을 들고 찾아왔다. "저 늙은이 거처 바닥에 궤짝이 하나 있소. 구결만 든 게 아니오. 늙은이를 쫓는 놈들이 그 머리에 건 돈이 천 냥이오. 거처만 알려 주면 반은 그대 몫이오."`);
    const ch = LIFE.AUTO.delegated(P) ? (P.align >= 0 ? 0 : P.R() < 0.5 ? 1 : 2) : yield { ask: '술병을 든 손님', month: mo, who: rv, text, options: [['거절하고 늙은이에게 알린다', ''], ['거절하고 모른 척한다', ''], ['손을 잡는다', '천 냥의 반']] };
    i.say(P, text, 'act', mo);
    if (ch === 0) {
      i.say(P, `${w}에게 그대로 말했다. ${i_J(w, '이가')} 피식 웃었다. "알고 있었다. 저놈 발자국이 사흘째 거처 뒤에 찍혀 있더구나. 나는 네가 올지 안 올지를 보고 있었다." 이튿날 ${J_(nm, '은는')} 자취를 감췄다.`, 'bond', mo);
      i.meet(P, rv, '원수'); rv.bond = -20; ms.bond += 20; J.step = 3; J.y = P.year + 1; return;
    }
    if (ch === 1) { i.say(P, `거절했다. 그것으로 끝이라 여겼다. 열흘 뒤 밤, 거처에 횃불이 몰려왔다. ${i_J(w, '은는')} 피를 흘리며 산으로 몸을 피했다. 이레 뒤 나타난 ${i_J(w, '이가')} 나를 보았다. "알면서 입을 다물었구나. 입을 다문 것도 한패다." 그 뒤로 다시 보지 못했다.`, 'ng', mo); fail(P, '침묵'); return; }
    i.say(P, `손을 잡았다. 거처를 적은 쪽지를 건넸다. 열흘 뒤 밤 거처에 횃불이 몰려왔다. ${i_J(w, '은는')} 피를 흘리며 산으로 사라졌다. 약속한 돈은 오지 않았다. ${nm}도 함께 사라졌다.`, 'ng', mo);
    yield* i.applyFx(P, ['infamy+2'], null); i.meet(P, rv, '원수'); fail(P, '배신'); return;
  }
  // 마
  const text = lay(`해가 바뀌었다. ${i_J(w, '은는')} 나 말고 한 사람을 더 거두었다. ${nm}. 둘에게 같은 것을 가르치지 않았다. 까닭을 묻자 대답 대신 웃기만 했다.`, `어느 그믐밤 ${J_(nm, '이가')} 칼을 들고 거처 앞에 섰다. "늙은이는 하나만 남기겠다 했지. 그럼 하나만 남으면 되는 거 아니오."`);
  i.say(P, text, 'act', mo);
  if (!LIFE.AUTO.delegated(P)) yield { ask: '그믐밤', month: mo, who: rv, text, options: [['맞선다', '이겨야 남는다']] };
  const r = yield* i.fight(P, rv, {}); if (!P.alive) return;
  if (!r || !r.win) {
    i.say(P, `싸움은 그것으로 갈렸다. 이튿날 ${i_J(w, '은는')} ${nm}만 데리고 거처를 떠났다. 거처 앞에는 식은 화톳불만 남아 있었다.`, 'ng', mo);
    i.meet(P, rv, '원수'); fail(P, '패배'); rivalTakes(P); return;
  }
  const ch = LIFE.AUTO.delegated(P) ? (P.align <= -30 ? 0 : 1) : yield { ask: '쓰러진 후보', month: mo, who: rv, text: `${J_(nm, '이가')} 피를 흘리며 쓰러져 있다.`, options: [['숨을 끊는다', ''], ['살려 보낸다', '']] };
  if (ch === 0) { rv.alive = false; rv.died = P.year; P.kills = (P.kills || 0) + 1; P.align -= 5; i.say(P, `숨을 끊었다. ${i_J(w, '이가')} 다가와 시신을 내려다보았다. "그게 이 장의 셈이다." 그러고는 무덤 하나를 더 파라 했다.`, 'big', mo); }
  else { i.meet(P, rv, '원수'); rv.bond = -40; i.say(P, `칼을 거두었다. ${J_(nm, '이가')} 기어서 어둠 속으로 사라졌다. ${i_J(w, '이가')} 혀를 찼다. "살려 두면 그놈이 언젠가 네 등을 찌른다." 한참 뒤 덧붙였다. "…그래도 남은 건 너다."`, 'big', mo); }
  ms.bond += 15; J.step = 3; J.y = P.year + 1;
}

// ---------- 셋째 해: 이름과 맹세와 원수 ----------
function* burden(P, mo) {
  const i = I(), J = P.ij, def = defOf(J.art), x = def.ij, ms = J.ms, w = whoOf(ms);
  if (!alive(ms)) { fail(P, '고수의 죽음'); return; }
  const text = lay(`다시 해가 바뀌었다. ${i_J(w, '이가')} 거처 안으로 나를 불러 앉혔다. 처음으로 제 이름을 말했다. 「${x.ep}」.`, x.why, x.duty.s, `"하나 더. 나를 찾는 자가 있다. ${i_J(x.foe.role, '이다')}. 묵은 원한이다. 이것을 받으면 그 원한도 네 몫이 된다."`);
  const ch = LIFE.AUTO.delegated(P) ? 0 : yield { ask: `「${x.ep}」`, month: mo, who: ms, text, options: [['받는다', `「${def.n}」(${def.g} ${def.k}). 한 대에 한 사람. 맹세(${x.duty.n})와 옛 원수도 함께`], ['짐이 무겁다며 사양한다', '']] };
  i.say(P, text, 'big', mo);
  if (ch === 1) {
    i.say(P, `"그 짐은 제 것이 아닙니다." ${i_J(w, '은는')} 한참 나를 보다 고개를 끄덕였다. "짐을 아는 놈이 사양하는 거라면 그것도 답이다." 이듬해 봄 ${w}의 거처는 비어 있었다.`, 'muted', mo);
    fail(P, '사양'); if (alive(J.rv) && J.rv.rels && !J.rv.rels.includes('원수')) rivalTakes(P); return;
  }
  i.meet(P, ms, '스승'); if (i.relHook) i.relHook(P, ms, '스승'); ms.bond = Math.max(ms.bond || 0, 60);
  i.learn(P, def, `「${x.ep}」에게서 일인전승으로 물려받았다`);
  reg(P)[def.n] = { holder: 'P' }; P.flags.ijHeir = P.year; i.addAch(P, '일인전승');
  P.events.push(`${P.age}세에 「${x.ep}」의 ${i_J('「' + def.n + '」', '을를')} 홀로 이었다`);
  i.say(P, lay(`가르침은 한 해 걸렸다. 구결은 글로 남기지 않았다. ${i_J(w, '이가')} 입으로 한 줄 일러 주면 내가 외워 되뇌었다.`,
    `마지막 날 ${i_J(w, '이가')} 내 등 뒤에 앉아 막힌 맥 하나를 제 기운으로 뚫었다. "이걸 개맥이라 한다. 평생 한 번 할 수 있다. 나는 이걸 너한테 썼다. 너도 언젠가 한 사람에게 쓸 것이다. 둘에게는 못 한다."`,
    `이튿날 ${i_J(w, '은는')} 보이지 않았다. 옛 원수를 찾아 떠난다는 쪽지 한 장이 남아 있었다.`), 'big', mo);
  J.step = 'held'; J.foeY = P.year + 1 + Math.floor(P.R() * 2); J.dutyY = P.year + 2 + Math.floor(P.R() * 4);
}

// ---------- 옛 원수 ----------
function* foeStep(P, mo) {
  const i = I(), J = P.ij, def = defOf(J.art), x = def.ij, ms = J.ms; J.foeDone = true;
  if (ms && alive(ms)) { ms.alive = false; ms.died = P.year; }
  i.say(P, `기별이 왔다. ${i_J('「' + x.ep + '」', '이가')} 옛 원수와 겨루다 죽었다고 했다. 끝까지 손을 거두지 않았다고.`, 'rumor', mo);
  const foe = i.makeNpc(P, x.foe.role, [0, 1], { keep: true, sex: 'm' }); foe.martial = true;
  const text = lay(`석 달 뒤 한 사내가 찾아왔다. ${x.foe.role}, ${i_J(foe.name, '이라')} 했다.`, x.foe.why, `"${i_J('「' + x.ep + '」', '은는')} 숨이 넘어가면서 웃더군. 제 것은 이미 넘어갔다고. 그게 너로구나."`);
  const ch = LIFE.AUTO.delegated(P) ? 0 : yield { ask: '옛 원수', month: mo, who: foe, text, options: [['맞선다', '싸움'], ['그 셈은 스승과 끝났다고 말로 꺾는다', '풍모'], ['몸을 피한다', '지략']] };
  i.say(P, text, 'act', mo);
  let fightIt = ch === 0;
  if (ch === 1) { const r = i.check(P, '풍모', 60, P.realm >= foe.realm ? 10 : 0, '원수를 달랜다'); if (r.ok) { i.say(P, `"그 셈은 ${i_J('「' + x.ep + '」', '과와')} 그대 사이에서 끝났소. 그분은 칼을 든 채 갔고, 그대는 살아서 여기 서 있소. 더 받을 것이 남았소?" ${i.J(foe.name, '이가')} 오래 말이 없다가 돌아섰다. 원한은 다 풀리지 않았지만 칼은 거두었다.`, 'ok', mo); i.meet(P, foe, '아는 사람'); return; } i.say(P, '"말로 끝날 셈이었으면 사십 년을 기다리지 않았다." 그의 칼이 먼저 나왔다.', 'ng', mo); fightIt = true; }
  if (ch === 2) { const r = i.check(P, '지략', 55, 0, '몸을 피한다'); if (r.ok) { i.say(P, '그날 밤 고을을 떴다. 그가 쫓아오는 기척은 없었다. 다만 그는 잊지 않을 것이다.', 'muted', mo); i.meet(P, foe, '원수'); foe.bond = -40; return; } i.say(P, '고을 어귀에서 그가 기다리고 있었다.', 'ng', mo); fightIt = true; }
  if (!fightIt) return;
  const r = yield* i.fight(P, foe, {}); if (!P.alive) return;
  if (r && r.win) { yield* i.applyFx(P, ['fame+15'], foe); i.say(P, `「${x.ep}」에게서 받은 것으로 그를 꺾었다. ${i.J(foe.name, '이가')} 무릎을 짚고 일어나며 말했다. "…그 늙은이가 사람은 제대로 골랐군." 그는 다시 오겠다는 말 없이 떠났다.`, 'big', mo); i.meet(P, foe, '원수'); foe.bond = -20; }
  else { i.say(P, `그는 쓰러진 나를 내려다보았다. "「${x.ep}」의 것을 들고 이 정도라니. 다음엔 끝을 보겠다." 원한은 그대로 남았다.`, 'ng', mo); i.hurtMe(P, 2, { kind: '외상', why: `「${x.ep}」의 원수에게 져서` }); i.meet(P, foe, '원수'); foe.bond = -50; }
}

// ---------- 맹세가 시험받는 날 ----------
function* dutyStep(P, mo) {
  const i = I(), J = P.ij, def = defOf(J.art), x = def.ij, t = x.duty.test; J.dutyDone = true;
  const ch = LIFE.AUTO.delegated(P) ? (P.align >= 0 ? 0 : 1) : yield { ask: `맹세 — ${x.duty.n}`, month: mo, text: t.s, options: [[t.keep[0], `${i_J('「' + x.ep + '」', '과와')}의 맹세를 지킨다`], [t.brk[0], '맹세를 어긴다']] };
  i.say(P, t.s, 'act', mo);
  const pick = ch === 0 ? t.keep : t.brk;
  const fx = pick[1].filter(e => e[0] !== '#');
  if (pick[1].includes('#halfqi')) P.qi = (P.qi || 0) / 2;
  i.say(P, pick[2], ch === 0 ? 'big' : 'ng', mo);
  yield* i.applyFx(P, fx, null);
  if (ch === 1) { J.broken = P.year; const a = ownArt(P); if (a) a.dim = Math.min(a.dim || 1, 0.85); i.say(P, `그날부터 ${i_J('「' + def.n + '」', '이가')} 손에 설었다. ${i_J('「' + x.ep + '」', '이가')} 왜 그 맹세를 무공과 함께 넘겼는지, 쓸 때마다 생각났다.`, 'muted', mo); }
  else J.kept = P.year;
}

// ---------- 다음 대 ----------
const heirLine = (P, d, x, def) => lay(`${i_J(d.name, '을를')} 불러 앉혔다. 구결은 글로 남기지 않았다. 한 해 동안 한 줄씩 입으로 일렀다.`, `마지막 날 ${d.name}의 등 뒤에 앉아 막힌 맥 하나를 내 기운으로 뚫었다. 기운이 반쯤 빠져나갔다. ${i_J('「' + x.ep + '」', '이가')} 왜 그 이튿날 떠났는지 그제야 알았다.`);
function passTo(P, d, mo) {
  const i = I(), J = P.ij, def = defOf(J.art), x = def.ij;
  d.arts = (d.arts || []).concat(def.n); d.ijHeir = def.n; d.bond = (d.bond || 0) + 20; J.heir = d.name;
  P.qi = (P.qi || 0) * 0.5; reg(P)[def.n] = { holder: 'P', next: d.name };
  i.say(P, heirLine(P, d, x, def), 'big', mo); i.addAch(P, '의발 전수');
  P.events.push(`${P.age}세에 ${i_J('「' + def.n + '」', '을를')} 제자 ${d.name}에게 넘겼다`);
}
function* chooseHeir(P, mo) {
  const i = I(), J = P.ij, def = defOf(J.art), x = def.ij;
  const ds = disciples(P).sort((a, b) => (b.bond || 0) - (a.bond || 0)).slice(0, 3);
  const text = lay(`나이가 들었다. ${i_J('「' + def.n + '」', '을를')} 누구에게 넘길지 정할 때가 되었다.`, `「${x.ep}」의 말이 생각났다. 개맥은 평생 한 번이다. 한 사람을 고르면 나머지는 평생 이 무공을 배우지 못한다.`, `곁에 남은 제자는 ${ds.length > 1 ? ds.map(d => d.name).join(', ') + ', ' + (['', '하나', '둘', '셋'][ds.length] || '여럿') : ds[0].name + ' 하나'}이다.`);
  const opts = ds.map(d => [`${d.name}에게 넘긴다`, `${d.realm != null ? (i.REALMS[d.realm] || '') + ', ' : ''}${(d.bond || 0) >= 60 ? '정이 깊다' : (d.bond || 0) >= 30 ? '정이 들었다' : '아직 서먹하다'}`]).concat([['아직 때가 아니다', '세 해 뒤 다시 생각한다']]);
  const ch = LIFE.AUTO.delegated(P) ? 0 : yield { ask: '의발', month: mo, text, options: opts };
  i.say(P, text, 'act', mo);
  if (ch >= ds.length) { J.waitY = P.year; i.say(P, '아직은 넘기지 않았다. 사람은 몇 해를 더 보아야 안다.', 'muted', mo); return; }
  passTo(P, ds[ch], mo);
}
function* lonely(P, mo) {
  const i = I(), J = P.ij, def = defOf(J.art), x = def.ij;
  const text = lay(`${i_J('「' + def.n + '」', '을를')} 넘길 사람이 없다.`, `이대로 가면 「${x.ep}」에게서 받은 것이 내 대에서 끊긴다. 그 늙은이가 강가에서, 산속에서, 골목에서 몇십 년을 기다린 까닭을 이제 알 것 같았다.`);
  const ch = LIFE.AUTO.delegated(P) ? 0 : yield { ask: '끊기는 줄', month: mo, text, options: [['한 사람을 찾아 나선다', '몇 해를 들여 사람됨을 본다'], ['내 대에서 끊는다', '']] };
  i.say(P, text, 'act', mo);
  if (ch === 1) { J.end = P.year; reg(P)[def.n] = { holder: 'P', last: true }; i.say(P, `구결을 입 밖에 내지 않기로 했다. ${i_J('「' + def.n + '」', '은는')} 나와 함께 묻힐 것이다.`, 'muted', mo); return; }
  const d = i.makeNpc(P, '일을 맡겨 지켜본 젊은이', [-9, -9], { band: [1, 2] }); d.age = 18 + Math.floor(P.R() * 8); d.martial = true;
  i.meet(P, d, '제자');
  i.say(P, `${i_J('「' + x.ep + '」', '이가')} 나를 고른 것처럼 나도 일을 시켜 보고 사람을 보았다. 셋이 오고 둘이 떠났다. 세 해째 남은 ${i.J(d.name, '이가')} 그날 일에 까닭을 묻지 않았다.`, 'bond', mo);
  passTo(P, d, mo);
}
function* refuseSecond(P, mo) {
  const i = I(), J = P.ij, def = defOf(J.art);
  const o = disciples(P).filter(d => d.name !== J.heir && (d.bond || 0) >= 20).sort((a, b) => (b.bond || 0) - (a.bond || 0))[0]; if (!o) return;
  J.askDone = true;
  const text = `${i.J(o.name, '이가')} 무릎을 꿇었다. "사부님, 저도 ${i_J('「' + def.n + '」', '을를')} 배우고 싶습니다. ${J.heir} 사형만 배우는 것은 공평하지 않습니다."`;
  const ch = LIFE.AUTO.delegated(P) ? 0 : yield { ask: '둘째 제자의 청', month: mo, who: o, text, options: [['개맥의 이치를 말하고 거절한다', '가르칠 수는 없다'], ['한마디로 물리친다', '가르칠 수는 없다']] };
  i.say(P, text, 'act', mo);
  if (ch === 0) { o.bond += 5; i.say(P, `"이 무공은 한 대에 한 사람이다. 구결은 입으로 이르고, 마지막엔 내 기운으로 맥을 뚫어 줘야 한다. 그건 평생 한 번밖에 못 한다. 나는 그걸 이미 ${J.heir}에게 썼다." ${i.J(o.name, '이가')} 한참 고개를 숙이고 있었다. "…그럼 제 것은 제가 찾겠습니다." 그 뒤로 ${i.J(o.name, '은는')} 남의 무공을 탐내지 않고 제 길을 팠다.`, 'bond', mo); }
  else { o.bond -= 10; i.say(P, `"안 된다." 그 말뿐이었다. ${i.J(o.name, '이가')} 입술을 깨물고 물러갔다. 그날 밤 ${J.heir}의 방 앞에서 둘이 언성을 높이는 소리가 들렸다.`, 'ng', mo); }
}
})();
