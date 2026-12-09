// 26단계 연애·정인·혼인·바람·자식(docs/p26-orgs.md 6장). LIFE.LOVE
// 처지마다 그 처지의 일이 온다: 마음에 둔 사람에게는 설렘, 정인에게는 밀회·연적·집안의 반대, 혼인한 사람에게는 처가와 유혹과 의심,
// 자식에게는 나이마다의 일(돌잡이·열병·반항·정인·혼례·손주). 바람은 끝장으로 가지 않는다. 들키면 말로, 눈물로, 헤어짐으로 끝난다.
(function () {
const LOVE = LIFE.LOVE = {};
const I = () => LIFE._in;
const pk = (P, a) => a[Math.floor(P.R() * a.length)];
const J = (w, p) => I().J(w, p);
const say = (P, s, k) => I().say(P, s, k || 'love', P.month);
const ok = (P, k, dc, b) => I().check(P, k, dc, b || 0).ok;
const fx = function* (P, list, n) { yield* I().applyFx(P, list, n); };
const bump = (n, d) => { if (n) n.bond = Math.max(-100, Math.min(100, (n.bond || 0) + d)); };
const has = (n, r) => (n.rels || []).includes(r);
const alive = n => n && n.alive !== false && !n.missing && !n.captive;
const kin = (P, n) => (LIFE.kinWord ? LIFE.kinWord(P, n) : '');
function* ask(P, title, text, n, opts) {
  const l = opts.filter(o => !o.need || o.need(P, n)); if (!l.length) return;
  const ch = P.auto ? Math.floor(P.R() * l.length) : yield { ask: title, text, month: P.month, who: n, options: l.map(o => [o.t, o.h || '']) };
  say(P, text, 'bond'); say(P, `▸ ${l[ch].t}`, 'pick');
  if (n) (n.log = n.log || []).push(`${P.age}세 · ${title}`);
  yield* l[ch].go(P, n);
}
const lovers = P => P.bonds.filter(b => alive(b) && (has(b, '정인') || has(b, '혼약')));
const crushes = P => P.bonds.filter(b => alive(b) && has(b, '마음에 둔 사람'));
const spouseOf = P => (P.spouse && alive(P.spouse) && has(P.spouse, '배우자')) ? P.spouse : null;
const kids = P => P.bonds.filter(b => alive(b) && has(b, '자식'));
const rival = (P, n) => { const i = I(), r = i.makeNpc(P, pk(P, n.sex === 'f' ? ['부잣집 도령', '젊은 무인', '선비'] : ['부잣집 아가씨', '여협', '이웃 처녀']), [0, 1], { sex: n.sex === 'f' ? 'm' : 'f' }); r.age = Math.max(16, (n.age || 20) + Math.floor(P.R() * 7) - 3); return r; };

// ---------- 마음에 둔 사람 ----------
const CRUSH = [
  { t: '같은 길', s: (P, n) => `${pk(P, ['장 보러 가는 길', '우물가', '나루터', '산문 아래 돌계단'])}에서 ${J(n.name, '과와')} 또 마주쳤다. 이번이 세 번째다. 우연인지 아닌지 모르겠다.`,
    o: [{ t: '말을 건다', h: '풍모', go: function* (P, n) { if (ok(P, '풍모', 45, (n.bond || 0) / 5)) { bump(n, 8); say(P, `${J(n.name, '이가')} 웃었다. 별말 아닌 이야기가 길어졌다.`); } else { bump(n, 2); say(P, '입을 뗐는데 엉뚱한 말이 나왔다. 그래도 대답은 들었다.', 'muted'); } } },
      { t: '눈인사만 하고 지나간다', go: function* (P, n) { bump(n, 3); say(P, `고개를 까딱하고 지나쳤다. 등 뒤에서 ${J(n.name, '이가')} 잠깐 멈춰 선 것 같았다.`, 'muted'); } }] },
  { t: '감싸 주기', s: (P, n) => `${J(n.name, '이가')} 저잣거리에서 ${pk(P, ['술 취한 왈패', '셈을 속이는 장사치', '무례한 도령'])}에게 시달리고 있다.`,
    o: [{ t: '나서서 막아선다', go: function* (P, n) { bump(n, 12); I().addFame(P, 5); say(P, P.realm >= 1 ? '한 걸음 나서자 상대가 슬그머니 물러갔다.' : '어깨를 펴고 막아섰다. 다행히 상대가 먼저 물러났다.', 'ok'); say(P, `${J(n.name, '이가')} 고맙다며 소매를 붙잡았다가 얼른 놓았다.`); } },
      { t: '사람을 불러 온다', go: function* (P, n) { bump(n, 5); say(P, '포쾌를 불러 왔다. 일은 끝났지만 영웅은 포쾌였다.', 'muted'); } }] },
  { t: '선물', s: (P, n) => `${J(n.name, '이가')} 머지않아 생일이라는 말을 들었다.`,
    o: [{ t: '직접 만든 것을 건넨다', h: '정교', go: function* (P, n) { if (ok(P, '정교', 40)) { bump(n, 10); say(P, '서툴게 깎은 나무 빗을 건넸다. 그 빗이 다음 날 그 머리에 꽂혀 있었다.'); } else { bump(n, 4); say(P, '모양이 엉망이었다. 그래도 받아 주었다.', 'muted'); } } },
      { t: '장터에서 좋은 것을 산다', h: P => `${I().money(2)}`, need: P => P.wealth >= 2, go: function* (P, n) { P.wealth -= 2; bump(n, 7); say(P, '비단 손수건을 건넸다. 고운 것이었다. 받는 손이 조금 떨렸다.'); } },
      { t: '모른 척한다', go: function* (P, n) { say(P, '마음만 먹고 말았다.', 'muted'); } }] },
];
// ---------- 정인 ----------
const LOVER = [
  { t: '연적', s: (P, n, c) => `${n.name} 곁에 요즘 ${c.r.role} ${J(c.r.name, '이가')} 자꾸 맴돈다. ${c.r.name}의 집안이 혼담을 넣었다는 말까지 들린다.`, pre: (P, n) => ({ r: rival(P, n) }),
    o: [{ t: `${'정인'}을 믿고 기다린다`, go: function* (P, n, c) { if ((n.bond || 0) + (n.heart || 0) * 30 >= 55) { bump(n, 10); say(P, `${J(n.name, '이가')} 혼담을 물렸다고 했다. "기다린 사람이 있다고 했어요."`); } else { bump(n, -12); say(P, `${J(n.name, '이가')} 요즘 말수가 줄었다. 혼담은 아직 살아 있다.`, 'ng'); } I().meet(P, c.r, '아는 사람'); } },
      { t: `${'상대'}를 찾아가 담판한다`, h: '언변', go: function* (P, n, c) { I().meet(P, c.r, '맞수'); if (ok(P, '언변', 50)) { say(P, `${J(c.r.name, '이가')} 한참 나를 보더니 술잔을 비웠다. "졌소. 그 사람 눈이 당신만 보더군." 혼담은 거두어졌다.`, 'ok'); bump(n, 6); } else { say(P, `말이 엇나갔다. ${J(c.r.name, '이가')} "누가 고를지는 그 사람이 정할 일"이라며 일어섰다.`, 'ng'); } } },
      { t: '청혼을 서두른다', need: P => !(P.spouse && P.spouse.alive), go: function* (P, n) { bump(n, 8); n.bond = Math.max(n.bond, 60); say(P, '연적이 생긴 김에 마음을 굳혔다. 다음 달에 정식으로 청하기로 했다.', 'ok'); } }] },
  { t: '집안의 반대', need: (P, n) => P.age >= 16 && !(n && (n.rels || []).includes('혼약')), s: (P, n) => `${n.name}의 ${pk(P, ['아버지', '어머니', '큰오라비'])}가 우리 사이를 알았다. "${P.realm >= 1 ? '칼 쓰는 떠돌이에게' : '가진 것 없는 사람에게'} 우리 아이를 줄 수 없다."`,
    o: [{ t: '찾아가 엎드려 청한다', h: '의지', go: function* (P, n) { if (ok(P, '의지', 55)) { bump(n, 10); say(P, '사흘을 대문 앞에 앉아 있었다. 나흘째 문이 열렸다. "밥은 먹고 앉아 있게."', 'ok'); } else { bump(n, 3); say(P, '문은 끝내 열리지 않았다. 담 너머로 그 사람의 울음소리만 들렸다.', 'ng'); } } },
      { t: '이름을 얻어 다시 오겠다고 한다', go: function* (P, n) { n.promise = P.year; bump(n, 6); say(P, `${J(n.name, '은는')} "기다릴게요"라고만 했다. 몇 해가 될지는 아무도 모른다.`); } },
      { t: '함께 떠나자고 한다', go: function* (P, n) { if ((n.bond || 0) >= 70) { bump(n, 15); say(P, '그날 밤 둘이서 고을을 떠났다. 뒤에서 누군가 이름을 불렀지만 돌아보지 않았다.', 'big'); n.eloped = P.year; } else { bump(n, -10); say(P, `${J(n.name, '은는')} 고개를 저었다. "그럴 수는 없어요."`, 'ng'); } } }] },
  { t: '밀회', s: (P, n) => `${pk(P, ['보름달이 뜬 밤', '첫눈 오는 저녁', '등불 축제 날'])}, ${J(n.name, '과와')} 남몰래 만났다.`,
    o: [{ t: '앞날을 이야기한다', go: function* (P, n) { bump(n, 7); say(P, `${J(n.name, '이가')} 아이 이름을 벌써 생각해 두었다며 웃었다.`); } },
      { t: '말없이 곁에 앉아 있는다', go: function* (P, n) { bump(n, 5); say(P, '아무 말도 하지 않았다. 그래도 됐다.'); } }] },
  { t: '떠나는 날의 정표', need: P => P.member || P.realm >= 2, s: (P, n) => `강호의 일로 먼 길을 떠나야 한다. ${J(n.name, '이가')} 마을 어귀까지 따라 나왔다.`,
    o: [{ t: '정표를 건네고 돌아오겠다 약속한다', go: function* (P, n) { bump(n, 8); n.token = P.year; say(P, `${J(n.name, '이가')} 정표를 두 손으로 받아 품에 넣었다. "몸만 성히 돌아와요."`); } },
      { t: '기다리지 말라 한다', go: function* (P, n) { bump(n, -15); say(P, `${J(n.name, '이가')} 아무 말 없이 돌아섰다.`, 'ng'); } }] },
];
// ---------- 혼인 생활 ----------
function inlaw(P, sp) {
  if (sp.inlaw && alive(sp.inlaw)) return sp.inlaw;
  const i = I(), w = sp.sex === 'f' ? (P.sex === 'm' ? '장인' : '시아버지') : (P.sex === 'm' ? '장인' : '시아버지');
  const n = i.makeNpc(P, `${sp.name}의 아버지`, [0, 0], { sex: 'm', martial: false }); n.age = (sp.age || 25) + 25 + Math.floor(P.R() * 8); n.home = sp.home; n.role = w;
  sp.inlaw = n; return n;
}
const MARRIED = [
  { t: '처가의 부탁', s: (P, sp, c) => `${sp.name}의 집안에서 사람이 왔다. ${J(c.ln.name, '이가')} ${pk(P, ['빚에 몰렸다', '땅 문제로 이웃과 송사가 붙었다', '병이 깊다'])}고 한다. ${J(sp.name, '이가')} 말은 못 하고 나만 본다.`, pre: P => ({ ln: inlaw(P, P.spouse) }),
    o: [{ t: '내 일처럼 나선다', h: P => `${I().money(5)}`, need: P => P.wealth >= 5, go: function* (P, sp, c) { P.wealth -= 5; bump(sp, 12); I().meet(P, c.ln, '은혜 입은 이'); say(P, `${sp.name}의 집안 일을 매듭지었다. ${J(c.ln.name, '이가')} 처음으로 내 손을 잡았다.`, 'ok'); } },
      { t: '할 수 있는 만큼만 돕는다', go: function* (P, sp) { bump(sp, 5); say(P, '가진 만큼 보냈다. 모자랐지만 성의는 닿았다.', 'muted'); } },
      { t: '거절한다', go: function* (P, sp) { bump(sp, -12); say(P, `${J(sp.name, '이가')} 그날 밤 등을 돌리고 누웠다.`, 'ng'); } }] },
  { t: '오래 비운 집', need: P => P.member || P.force || P.realm >= 2, s: (P, sp) => `반년 만에 집에 돌아왔다. ${J(sp.name, '이가')} 마당을 쓸다 빗자루를 떨어뜨렸다. ${kids(P).some(k => (k.age || 0) <= 5) ? '아이가 낯선 사람을 보듯 어미 치마 뒤로 숨는다.' : '집이 조용하다.'}`,
    o: [{ t: '한 철을 집에 머문다', go: function* (P, sp) { bump(sp, 12); for (const k of kids(P)) bump(k, 6); say(P, '칼을 걸어 두고 한 철을 집에서 보냈다. 아이가 다시 내 무릎에 올라왔다.'); } },
      { t: '며칠 쉬고 다시 떠난다', go: function* (P, sp) { bump(sp, -6); say(P, `${J(sp.name, '이가')} 짐을 싸 주며 아무 말도 하지 않았다.`, 'muted'); } }] },
  { t: '부부 싸움', s: (P, sp) => `사소한 일이었다. ${pk(P, ['저녁 반찬', '내가 잊은 약속', '돈 씀씀이'])} 이야기로 시작해 언성이 높아졌다.`,
    o: [{ t: '먼저 사과한다', go: function* (P, sp) { bump(sp, 6); say(P, '먼저 고개를 숙였다. 이튿날 아침상에 좋아하는 반찬이 올라왔다.'); } },
      { t: '나가서 머리를 식힌다', go: function* (P, sp) { bump(sp, -2); say(P, '밤늦게 들어왔다. 상이 덮여 있었다.', 'muted'); } }] },
];
// 유혹: 혼인했거나 정인이 있는 사람에게. 바람은 이야기가 되지만 끝장은 아니다
function tempter(P) {
  const i = I(), old = P.bonds.find(b => alive(b) && has(b, '헤어진 사람'));
  if (old && P.R() < 0.4) return old;
  const n = i.makeNpc(P, pk(P, P.sex === 'm' ? ['기루의 이름난 기녀', '홀로 된 객잔 안주인', '연회에서 본 귀부인'] : ['풍류 공자', '이름난 검객', '연회에서 본 귀공자']), [0, 1], { sex: P.sex === 'm' ? 'f' : 'm' });
  n.age = Math.max(18, P.age + Math.floor(P.R() * 10) - 6); return n;
}
function* temptation(P, mate) {
  const n = tempter(P), old = has(n, '헤어진 사람');
  const text = old ? `옛 정인 ${J(n.name, '이가')} 같은 고을에 와 있다. 우연히 마주친 자리에서 ${J(n.name, '이가')} 말했다. "잘 사는 것 같네." 눈빛이 옛날 그대로다.` : `${n.role} ${J(n.name, '이가')} 자꾸 내 곁에 앉는다. ${pk(P, ['술잔을 채워 주는 손이 오래 머문다.', '헤어질 때마다 다음 약속을 묻는다.', '내 이야기에만 웃는다.'])} 집에는 ${kin(P, mate) || '짝'} ${J(mate.name, '이가')} 있다.`;
  yield* ask(P, '흔들리는 마음', text, n, [
    { t: '선을 긋고 일어선다', h: '의지', go: function* (P) { if (ok(P, '의지', 40)) { bump(mate, 3); say(P, '자리에서 일어났다. 돌아오는 길에 짝에게 줄 떡을 샀다.', 'ok'); } else { say(P, '일어서긴 했는데 그 얼굴이 며칠 눈에 밟혔다.', 'muted'); P.flags.wavering = P.year; } } },
    { t: '술 한잔만 나누고 돌아온다', go: function* (P) { I().meet(P, n, '아는 사람'); bump(n, 10); say(P, '술 한잔이 두 잔이 되었다. 그래도 밤이 깊기 전에 집으로 돌아왔다.', 'muted'); if (P.R() < 0.3) { bump(mate, -5); say(P, `${J(mate.name, '이가')} 옷에 밴 분 냄새를 맡고 아무 말도 하지 않았다.`, 'ng'); } } },
    { t: '마음이 가는 대로 둔다', go: function* (P) { I().meet(P, n, '마음에 둔 사람'); bump(n, 25); P.flags.affair = { n: n.id, y: P.year, mate: mate.id }; say(P, `그날 밤 집에 들어가지 않았다. ${J(n.name, '과와')}의 일은 아무도 모른다. 아직은.`, 'love'); } },
  ]);
}
// 들킴: 해마다 30%. 짝이 고른다(정·성정에 따라). 칼은 나오지 않는다
function* found(P, mate, n) {
  const text = `${J(mate.name, '이가')} 알았다. ${pk(P, [`${n.name}에게서 온 쪽지를 내 옷소매에서 찾았다.`, '이웃 사람이 본 것을 말해 주었다고 한다.', `${J(n.name, '이가')} 집 앞까지 찾아왔다.`])} ${J(mate.name, '은는')} 울지도 않고 나를 보았다.`;
  yield* ask(P, '들킨 마음', text, mate, [
    { t: '무릎 꿇고 다 끝내겠다 한다', go: function* (P) { n.rels = (n.rels || []).filter(r => r !== '마음에 둔 사람' && r !== '정인').concat('헤어진 사람'); P.flags.affair = null; if ((mate.bond || 0) >= 40) { bump(mate, -15); say(P, `${J(mate.name, '은는')} 한참 뒤에 말했다. "다시는 그러지 마요." 그 뒤로 몇 해 동안 웃음이 조금 적었다.`, 'muted'); } else { yield* part(P, mate, '용서는 했지만 마음은 돌아오지 않았다.'); } } },
    { t: '변명한다', h: '언변', go: function* (P) { if (ok(P, '언변', 60)) { bump(mate, -10); say(P, '말을 이어 붙였다. 믿는 눈치는 아니었지만 더 묻지 않았다.', 'muted'); } else { bump(mate, -25); say(P, `${J(mate.name, '이가')} "거짓말까지 하지는 마요"라고 했다.`, 'ng'); if ((mate.bond || 0) < 20) yield* part(P, mate, '짐을 싸서 친정으로 갔다.'); } } },
    { t: '그 사람을 택하겠다 한다', go: function* (P) { yield* part(P, mate, '짝은 짐을 쌌다.'); n.rels = (n.rels || []).filter(r => r !== '마음에 둔 사람').concat('정인'); bump(n, 10); P.flags.affair = null; } },
  ]);
}
function* part(P, mate, line) {
  mate.rels = (mate.rels || []).filter(r => r !== '배우자').concat('헤어진 사람'); if (P.spouse === mate) P.spouse = null;
  for (const k of kids(P)) bump(k, -15);
  say(P, `${line} ${J(mate.name, '과와')}의 연은 거기서 끝났다.${kids(P).length ? ' 아이들은 오래도록 그날을 기억할 것이다.' : ''}`, 'ng');
  P.events.push(`${P.age}세에 ${J(mate.name, '과와')} 헤어졌다`);
}
// 짝의 바람 낌새: 오래 비웠거나 정이 식었을 때
function* doubt(P, sp) {
  const truth = (sp.bond || 0) < 30 && P.R() < 0.5;
  yield* ask(P, '짝의 낌새', `요즘 ${J(sp.name, '이가')} ${pk(P, ['자주 친정에 간다며 집을 비운다', '내가 들어오면 하던 말을 멈춘다', '새 비녀를 꽂고 다닌다'])}. 마음 한쪽이 서늘하다.`, sp, [
    { t: '조용히 알아본다', h: '눈치', go: function* (P) { if (!truth) { bump(sp, 4); say(P, `알아보니 ${J(sp.name, '이가')} 몰래 내 생일 선물을 마련하고 있었다. 부끄러웠다.`, 'ok'); } else { say(P, `${sp.name}에게 다른 사람이 있다. 장터의 ${pk(P, ['비단 장수', '약방 의원', '서당 훈장'])}다.`, 'ng'); sp.cheat = P.year; } } },
    { t: '직접 묻는다', go: function* (P) { if (!truth) { bump(sp, -4); say(P, `${J(sp.name, '이가')} 기막혀 웃었다. "나를 그렇게 몰라요?"`, 'muted'); } else { yield* ask(P, '털어놓은 말', `${J(sp.name, '이가')} 고개를 숙였다. "당신은 늘 없었어요." 다른 사람이 있다고 했다.`, sp, [
      { t: '내 탓도 있다며 다시 시작하자 한다', go: function* (P) { bump(sp, 15); say(P, '그해 겨울은 집에서 났다. 둘 다 서툴렀지만 다시 시작했다.'); } },
      { t: '헤어진다', go: function* (P) { yield* part(P, sp, '말없이 혼서를 태웠다.'); } },
      { t: '상대를 찾아가 다시는 오지 말라 한다', go: function* (P) { bump(sp, -5); say(P, '상대는 내 칼을 보고 얼굴이 하얘졌다. 칼은 뽑지 않았다. 그 사람은 고을을 떠났다.', 'muted'); } }]); } } },
    { t: '믿고 묻지 않는다', go: function* (P) { if (truth) { bump(sp, -3); sp.cheat = P.year; } else bump(sp, 3); say(P, '묻지 않기로 했다.', 'muted'); } },
  ]);
}
// ---------- 자식 ----------
const KID = [
  { at: [1, 1], t: '돌잡이', s: (P, k) => `${k.name}의 첫돌이다. 상 위에 붓, 실타래, 엽전, 목검을 늘어놓았다. 아이가 기어간다.`, go: function* (P, k) { const g = pk(P, ['붓', '실타래', '엽전', '목검']); k.doljabi = g; bump(k, 5); say(P, `${J(k.name, '이가')} 「${g}」${J(g, '을를').slice(-1)} 쥐었다. ${{ 붓: '글을 할 아이라고 다들 웃었다.', 실타래: '오래 살 아이라고 할머니가 좋아했다.', 엽전: '재물 복이 있다고 했다.', 목검: '칼을 쥘 팔자라고 누군가 혀를 찼다.' }[g]}`, 'bond'); if (g === '목검') k.martial = true; } },
  { at: [2, 6], t: '열병', s: (P, k) => `${J(k.name, '이가')} 사흘째 열이 내리지 않는다. 의원은 고개를 젓는다.`, o: [
    { t: '밤새 곁을 지키며 몸을 닦는다', go: function* (P, k) { bump(k, 10); say(P, P.R() < 0.85 ? '나흘째 새벽 열이 내렸다. 아이가 눈을 뜨고 배고프다고 했다.' : '열은 내렸지만 아이는 한쪽 귀가 어두워졌다.', 'bond'); } },
    { t: '내공으로 열을 다스린다', need: P => P.realm >= 2, go: function* (P, k) { bump(k, 12); P.qi = (P.qi || 0) * 0.97; say(P, '등에 손을 대고 밤새 기를 흘려 넣었다. 새벽에 열이 꺾였다.', 'ok'); } },
    { t: '먼 고을의 명의를 모셔 온다', h: P => `${I().money(8)}`, need: P => P.wealth >= 8, go: function* (P, k) { P.wealth -= 8; bump(k, 8); say(P, '명의가 침 세 대를 놓았다. 아이는 그날 밤 땀을 흘리고 나았다.', 'ok'); } }] },
  { at: [13, 16], t: '반항', s: (P, k) => `${J(k.name, '이가')} 요즘 말을 듣지 않는다. ${pk(P, ['밤늦게 들어온다', '서당을 빼먹는다', '왈패들과 어울린다는 말이 들린다'])}. "${P.sex === 'f' ? '어머니' : '아버지'}처럼 살기 싫어요."`, o: [
    { t: '호되게 꾸짖는다', go: function* (P, k) { bump(k, -10); say(P, '아이는 대꾸하지 않고 방문을 닫았다. 문 너머가 조용했다.', 'ng'); } },
    { t: '데리고 나가 하루를 함께 보낸다', go: function* (P, k) { bump(k, 12); say(P, '산에 올라 둘이서 해를 보았다. 아이가 처음으로 속을 털어놓았다.', 'bond'); } },
    { t: '스스로 깨칠 때까지 둔다', go: function* (P, k) { say(P, P.R() < 0.5 ? '한 해쯤 지나 아이가 먼저 돌아왔다.' : '아이는 더 멀어졌다.', 'muted'); } }] },
  { at: [17, 28], t: '자식의 정인', need: (P, k) => !k.married, s: (P, k) => `${J(k.name, '이가')} 데려온 사람을 소개한다. ${pk(P, ['가난한 집 사람이다', '이름난 집안 사람이다', '강호에서 칼 쓰는 사람이다'])}. 아이의 얼굴이 굳어 있다. 내 대답을 기다린다.`, o: [
    { t: '아이의 뜻을 따른다', go: function* (P, k) { bump(k, 15); k.married = P.year; say(P, `${k.name}의 혼례를 올렸다. 아이가 절을 올리며 울었다.`, 'big'); P.events.push(`${P.age}세에 ${kin(P, k) || '자식'} ${k.name}의 혼례를 치렀다`); } },
    { t: '반대한다', go: function* (P, k) { bump(k, -20); if (P.R() < 0.4) { k.married = P.year; k.home = null; say(P, `${J(k.name, '이가')} 그 사람과 함께 집을 나갔다.`, 'ng'); } else say(P, '아이는 고개를 숙였다. 그날부터 웃지 않는다.', 'ng'); } },
    { t: '한 해만 지켜보자 한다', go: function* (P, k) { bump(k, 3); say(P, '한 해 뒤에 다시 이야기하기로 했다.', 'muted'); } }] },
];
function* kidYear(P) {
  const ks = kids(P).filter(k => !k.cut);
  for (const k of ks) {
    const done = k.kdone || (k.kdone = {});
    const e = KID.find(x => !done[x.t] && (k.age || 0) >= x.at[0] && (k.age || 0) <= x.at[1] && (!x.need || x.need(P, k)));
    if (!e || (e.t === '열병' && P.R() > 0.3) || (e.t === '반항' && P.R() > 0.5)) continue;
    done[e.t] = P.year;
    if (e.go) { const t = e.s(P, k); say(P, t, 'bond'); yield* e.go(P, k); }
    else yield* ask(P, e.t, e.s(P, k), k, e.o);
    return true;
  }
  // 손주: 혼인한 자식에게서 몇 해 뒤
  const m = ks.find(k => k.married && P.year - k.married >= 1 && !k.grand && P.R() < 0.35);
  if (m) {
    const i = I(), g = i.makeNpc(P, '손주', [0, 0], { band: [0, 0], martial: false, sex: P.R() < 0.5 ? 'f' : 'm', surname: m.surname }); g.age = 0; g.family = true; g.home = m.home || P.place; g.bond = 50;
    i.meet(P, g, '손주'); g.rels.push('가족'); m.grand = P.year; bump(m, 6);
    say(P, `${kin(P, m) || '자식'} ${J(m.name, '이가')} 아이를 낳았다. 손주 ${J(g.name, '이가')} 내 손가락을 꼭 쥐었다.`, 'big'); I().addAch && I().addAch(P, '손주를 보다');
    return true;
  }
  return false;
}

// ---------- 해마다 ----------
LOVE.year = function* (P) {
  if (!P.alive || P.captivity || P.age < 13) return;
  if (P._askN && P._askN.y === P.year && P._askN.n >= 8) return;
  if (P.member && /출가|불|도/.test((I().facDef(P.member.fid) || {}).rel || '') && (I().facDef(P.member.fid) || {}).rel === '불') return; // 출가 사문
  const sp = spouseOf(P);
  // 바람: 들킬 일부터
  if (P.flags.affair && sp && sp.id === P.flags.affair.mate) { const n = P.bonds.find(b => b.id === P.flags.affair.n); if (!n || !alive(n)) P.flags.affair = null; else if (P.R() < 0.3) { yield* found(P, sp, n); return; } }
  if (kids(P).length && P.R() < 0.55 && (yield* kidYear(P))) return;
  const r = P.R();
  if (sp) {
    if (r < 0.08 * (P.traits.some(t => t.n === '정 없는 혼인') ? 2.5 : 1) * (P.traits.some(t => t.n === '지킬 것이 있는 몸') && (sp.bond || 0) >= 40 ? 0.6 : 1) && P.age >= 22 && !P.flags.affair && (P.year - (P.flags.tempY || 0)) >= 6) { P.flags.tempY = P.year; yield* temptation(P, sp); return; }
    if (r < 0.14 && (sp.bond || 0) < 45 && !sp.cheat) { yield* doubt(P, sp); return; }
    if (r < 0.4) { const sy = P.mEvY = P.mEvY || {}, ml = MARRIED.filter(e => (!e.need || e.need(P)) && !(P.year - (sy[e.t] ?? -99) < 5)); if (!ml.length) return; const e = pk(P, ml); sy[e.t] = P.year; /* 같은 집안일이 해마다 되풀이되지 않게 다섯 해 쉰다(2026-12-08 QA: 처가의 부탁 세 번) */ const c = e.pre ? e.pre(P, sp) : {}; yield* ask(P, e.t, e.s(P, sp, c), sp, e.o.map(o => Object.assign({}, o, { go: function* (P2) { yield* o.go(P2, sp, c); } }))); }
    return;
  }
  const lv = lovers(P)[0];
  if (lv && r < 0.45) {
    const l = LOVER.filter(e => !e.need || e.need(P, lv)); const e = pk(P, l); const c = e.pre ? e.pre(P, lv) : {};
    yield* ask(P, e.t, e.s(P, lv, c), lv, e.o.map(o => Object.assign({}, o, { t: o.t.replace(/정인(을)?/, (a, p) => p ? J(lv.name, '을를') : lv.name).replace(/상대(를)?/, (a, p) => c.r ? (p ? J(c.r.name, '을를') : c.r.name) : a), go: function* (P2) { yield* o.go(P2, lv, c); } })));
    return;
  }
  const cr = crushes(P)[0];
  // 같은 사건을 해마다 되풀이하지 않는다. '같은 길'(우연히 세 번째 마주침)은 아직 서먹할 때 한 번뿐(2026-12-04 QA: '이번이 세 번째다' 네 번)
  const used = cr && (cr.crushEv || (cr.crushEv = {})), pool = cr ? CRUSH.filter(e => (!e.need || e.need(P)) && !(used[e.t] > P.year - 3) && !(e.t === '같은 길' && (used[e.t] || (cr.bond || 0) >= 40))) : [];
  if (cr && r < 0.4 && pool.length) { const e = pk(P, pool); used[e.t] = P.year; yield* ask(P, e.t, e.s(P, cr), cr, e.o); return; }
  // 혼담: 세가 교류에서 오간 혼처
  if (P.matchOffer && !sp && P.age >= 16 && P.age <= 40 && r < 0.6) { const o = P.matchOffer; P.matchOffer = null; yield* matchAsk(P, o); }
};
LOVE.matchFrom = function (P, f, guest) { if (!(P.spouse && P.spouse.alive)) P.matchOffer = { fid: f.id, n: f.n }; };
function* matchAsk(P, o) {
  const i = I(), mate = i.makeNpc(P, P.sex === 'm' ? `${o.n}의 규수` : `${o.n}의 공자`, [-2, 0], { sex: P.sex === 'm' ? 'f' : 'm' }); mate.org = o.n; mate.fid = o.fid; mate.age = Math.max(16, P.age + Math.floor(P.R() * 7) - 4);
  const lv = lovers(P)[0];
  yield* ask(P, '혼담', `지난번 ${o.n}에 다녀온 일 끝에 혼담이 들어왔다. 상대는 ${o.n}의 ${mate.name}, ${mate.age}살. 두 집안 어른들은 이미 마음이 기울었다.${lv ? ` 그런데 내게는 ${J(lv.name, '이가')} 있다.` : ''}`, mate, [
    { t: '혼담을 받아들인다', go: function* (P) { if (lv) { lv.rels = lv.rels.filter(r => r !== '정인' && r !== '혼약').concat('헤어진 사람'); bump(lv, -40); say(P, `${J(lv.name, '은는')} 소식을 듣고 찾아오지 않았다.`, 'ng'); } if (i.wed) yield* i.wed(P, mate); else i.meet(P, mate, '배우자'); i.repAdd && i.repAdd(P, o.fid, 15); say(P, `${o.n}${J(o.n, '과와').slice(-1)} 사돈이 되었다.`, 'big'); } },
    { t: '정중히 거절한다', go: function* (P) { i.repAdd && i.repAdd(P, o.fid, -8); say(P, `${o.n} 쪽에서 서운하다는 말이 돌았다.`, 'muted'); } },
  ]);
}
})();
