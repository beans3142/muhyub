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
  const ch = P.auto ? LIFE.autoPick(P, l) : yield { ask: title, text, month: P.month, who: n, _own: 1, options: l.map(o => [o.t, o.h || '']) };
  if (!P.auto && P._dpOwn) { if (n) (n.log = n.log || []).push(`${P.age}세 · ${title}`); return; } // 고른 수가 그 자리의 끝이면 바탕 길은 걷지 않는다
  say(P, text, 'bond'); say(P, `▸ ${l[ch].t}`, 'pick');
  if (n) (n.log = n.log || []).push(`${P.age}세 · ${title}`);
  if (n && MEM[title] && ['마음에 둔 사람', '정인', '혼약'].some(r => has(n, r))) LOVE.mark(P, n, MEM[title]); // 함께 겪은 일로 쌓는다(2026-12-09)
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
    o: [{ t: '직접 만든 것을 건넨다', h: '정교', go: function* (P, n) { if (ok(P, '정교', 40)) { bump(n, 10); const hk = n.handN = (n.handN || 0) + 1; say(P, ['서툴게 깎은 나무 빗을 건넸다. 그 빗이 다음 날 그 머리에 꽂혀 있었다.', '밤마다 조금씩 엮은 매듭 장식을 건넸다. 그 뒤로 허리춤에서 흔들리는 것이 자주 보였다.', '조약돌을 갈아 구멍을 뚫고 끈을 꿴 것을 건넸다. 받는 사람이 한참 손바닥 위에서 굴려 보았다.', '지난 일을 몇 줄 적어 접은 종이를 건넸다. 그 자리에서 펴 보지 않고 품에 넣었다.'][(hk - 1) % 4]); /* 같은 빗이 해마다(2026-12-20) */ } else { bump(n, 4); say(P, '모양이 엉망이었다. 그래도 받아 주었다.', 'muted'); } } },
      { t: '장터에서 좋은 것을 산다', h: P => `${I().money(2)}`, need: P => P.wealth >= 2, go: function* (P, n) { P.wealth -= 2; bump(n, 7); const gk = n.giftN = (n.giftN || 0) + 1; say(P, ['비단 손수건을 건넸다. 고운 것이었다. 받는 손이 조금 떨렸다.', '향낭 하나를 건넸다. 그 뒤로 곁을 지날 때마다 같은 향이 났다.', n.sex === 'm' ? '옥 장식을 단 허리띠를 건넸다. 이튿날 바로 매고 나왔다.' : '옥 노리개를 건넸다. 이튿날 그 노리개가 치마끈에서 흔들렸다.', '좋은 붓 한 자루와 먹을 건넸다. "이걸로 무얼 쓰라고요." 웃었지만 품에 넣었다.'][(gk - 1) % 4]); } }, /* 생일마다 같은 비단 손수건(2026-12-16 정독) */
      { t: '모른 척한다', go: function* (P, n) { say(P, pk(P, ['마음만 먹고 말았다. 생일날 저녁, 그 집 담 너머로 웃음소리가 넘어왔다.', `마음만 먹고 말았다. 며칠 뒤 ${J(n.name, '이가')} 처음 보는 머리끈을 매고 지나갔다. 누가 준 것인지 묻지 못했다.`]), 'muted'); } }] },
];
// ---------- 정인 ----------
const LOVER = [
  { t: '연적', s: (P, n, c) => `${n.name} 곁에 요즘 ${c.r.role} ${J(c.r.name, '이가')} 자꾸 맴돈다. ${c.r.name}의 집안이 혼담을 넣었다는 말까지 들린다.`, pre: (P, n) => ({ r: rival(P, n) }),
    o: [{ t: `${'정인'}을 믿고 지켜본다`, go: function* (P, n, c) { if ((n.bond || 0) + (n.heart || 0) * 30 >= 55) { bump(n, 10); say(P, `${J(n.name, '이가')} 혼담을 물렸다고 했다. "기다린 사람이 있다고 했어요."`); } else { bump(n, -12); say(P, `${J(n.name, '이가')} 요즘 말수가 줄었다. 혼담은 아직 살아 있다.`, 'ng'); } I().meet(P, c.r, '아는 사람'); } },
      { t: `${'상대'}를 찾아가 담판한다`, h: '언변', go: function* (P, n, c) { I().meet(P, c.r, '맞수'); if (ok(P, '언변', 50)) { say(P, `${J(c.r.name, '이가')} 한참 나를 보더니 술잔을 비웠다. "졌소. 그 사람 눈이 당신만 보더군." 혼담은 거두어졌다.`, 'ok'); bump(n, 6); } else { say(P, `말이 엇나갔다. ${J(c.r.name, '이가')} "누가 고를지는 그 사람이 정할 일"이라며 일어섰다.`, 'ng'); } } },
      { t: '청혼을 서두른다', need: P => !(P.spouse && P.spouse.alive), go: function* (P, n) { bump(n, 8); n.bond = Math.max(n.bond, 60); say(P, '연적이 생긴 김에 마음을 굳혔다. 다음 달에 정식으로 청하기로 했다.', 'ok'); } }] },
  // 집안의 반대는 누가 반대하는지(내 집안인지 그 사람 집안인지)와 내 힘에 따라 LOVE.barAsk가 짓는다(2026-12-09 사용자 불만: 천하제일인에게 "칼 쓰는 떠돌이에게 줄 수 없다")
  { t: '집안의 반대', need: (P, n) => P.age >= 16 && !(n && ((n.rels || []).includes('혼약') || n.blessed)), bar: true },
  { t: '밀회', s: (P, n) => `${pk(P, ['보름달이 뜬 밤', '첫눈 오는 저녁', '등불 축제 날'])}, ${J(n.name, '과와')} 남몰래 만났다.`,
    o: [{ t: '앞날을 이야기한다', go: function* (P, n) { bump(n, 7); say(P, pk(P, [`${J(n.name, '이가')} 아이 이름을 벌써 생각해 두었다며 웃었다.`, `둘이 살 집 이야기를 했다. ${J(n.name, '은는')} 마당에 감나무 한 그루만 있으면 된다고 했다.`, `${J(n.name, '이가')} 늙으면 무얼 하고 살지 물었다. 대답을 하다 보니 둘 다 하얗게 센 머리가 그려져 웃음이 났다.`])); } },
      { t: '말없이 곁에 앉아 있는다', go: function* (P, n) { bump(n, 5); say(P, pk(P, ['아무 말도 하지 않았다. 그래도 됐다.', `${J(n.name, '이가')} 내 어깨에 머리를 기댔다. 해가 질 때까지 그대로 있었다.`, '곁에 앉아 같은 쪽을 바라보았다. 말은 필요 없었다.'])); } }] },
  { t: '떠나는 날의 정표', need: P => P.member || P.realm >= 2, s: (P, n) => `강호의 일로 먼 길을 떠나야 한다. ${J(n.name, '이가')} 마을 어귀까지 따라 나왔다.`,
    o: [{ t: '정표를 건네고 돌아오겠다 약속한다', go: function* (P, n) { bump(n, 8); n.token = P.year; say(P, `${J(n.name, '이가')} 정표를 두 손으로 받아 품에 넣었다. "몸만 성히 돌아와요."`); } },
      { t: '기다리지 말라 하고 떠난다', go: function* (P, n) { bump(n, -15); say(P, `${J(n.name, '이가')} 아무 말 없이 돌아섰다.`, 'ng'); } }] },
];
// ---------- 혼인 생활 ----------
function inlaw(P, sp) {
  if (sp.inlaw && alive(sp.inlaw)) return sp.inlaw;
  const i = I(), w = sp.sex === 'f' ? (P.sex === 'm' ? '장인' : '시아버지') : (P.sex === 'm' ? '장인' : '시아버지');
  const n = i.makeNpc(P, `${sp.name}의 아버지`, [0, 0], { sex: 'm', martial: false }); n.age = (sp.age || 25) + 25 + Math.floor(P.R() * 8); n.home = sp.home; n.role = w;
  sp.inlaw = n; return n;
}
const MARRIED = [
  { t: '처가의 부탁', s: (P, sp, c) => `${sp.name}의 집안에서 사람이 왔다. ${sp.name}의 아버지 ${J(c.ln.name, '이가')} ${pk(P, ['빚에 몰렸다', '땅 문제로 이웃과 송사가 붙었다', '병이 깊다'])}고 한다. ${J(sp.name, '이가')} 말은 못 하고 나만 본다.`, pre: P => ({ ln: inlaw(P, P.spouse) }),
    o: [{ t: '내 일처럼 나선다', h: P => `${I().money(5)}`, need: P => P.wealth >= 5, go: function* (P, sp, c) { P.wealth -= 5; bump(sp, 12); I().meet(P, c.ln, '은혜 입은 이'); say(P, `${sp.name}의 집안 일을 매듭지었다. ${J(c.ln.name, '이가')} 처음으로 내 손을 잡았다.`, 'ok'); } },
      { t: '할 수 있는 만큼만 돕는다', go: function* (P, sp) { bump(sp, 5); say(P, '가진 만큼 보냈다. 모자랐지만 성의는 닿았다.', 'muted'); } },
      { t: '거절한다', go: function* (P, sp) { bump(sp, -12); say(P, (sp.inlawNo = (sp.inlawNo || 0) + 1) === 1 ? `${J(sp.name, '이가')} 그날 밤 등을 돌리고 누웠다.` : sp.inlawNo === 2 ? `${J(sp.name, '은는')} 이번엔 아무 말도 하지 않았다. 다음 날 혼자 ${sp.sex === 'm' ? '본가' : '친정'}에 다녀왔다.` : `${J(sp.name, '이가')} 쓴웃음을 지었다. "당신한테 기대한 내가 잘못이지요." 그 뒤로 ${sp.sex === 'm' ? '본가' : '친정'} 일은 내게 묻지 않았다.`, 'ng'); } }] }, /* 처가 부탁을 세 번 거절하고 세 번 같은 글(2026-12-16 정독) */
  { t: '오래 비운 집', need: P => P.member || P.force || P.realm >= 2, s: (P, sp) => `반년 만에 집에 돌아왔다. ${J(sp.name, '이가')} 마당을 쓸다 빗자루를 떨어뜨렸다. ${kids(P).some(k => (k.age || 0) <= 5) ? `아이가 낯선 사람을 보듯 ${sp.sex === 'm' ? '아비 등 뒤로' : '어미 치마 뒤로'} 숨는다.` : '집이 조용하다.'}`,
    o: [{ t: '한 철을 그대로 집에 머문다', go: function* (P, sp) { bump(sp, 12); for (const k of kids(P)) bump(k, 6); say(P, kids(P).length ? '칼을 걸어 두고 한 철을 집에서 보냈다. 아이가 다시 내 무릎에 올라왔다.' : `칼을 걸어 두고 한 철을 집에서 보냈다. 무너진 담을 고치고 지붕을 새로 이었다. ${J(sp.name, '이가')} 처마 밑에서 그걸 보며 웃었다.`); } },
      { t: '며칠 쉬고 다시 떠난다', go: function* (P, sp) { bump(sp, -6); say(P, `${J(sp.name, '이가')} 짐을 싸 주며 아무 말도 하지 않았다.`, 'muted'); } },
      // 2026-12-09 선택지 세분화: 아이가 있으면 데리고 나서는 길, 살림이 넉넉하면 집을 옮겨 곁에 두는 길
      { t: '아이를 데리고 가까운 길만 함께 다닌다', need: P => kids(P).some(k => (k.age || 0) >= 6 && (k.age || 0) <= 14), go: function* (P, sp) { bump(sp, 4); for (const k of kids(P)) bump(k, 10); say(P, `아이를 데리고 이웃 고을까지만 다녀왔다. 아이가 길에서 본 것을 밤마다 ${sp.sex === 'm' ? '아비' : '어미'}에게 늘어놓았다.`, 'bond'); } },
      { t: '식구를 일터 가까운 곳으로 옮긴다', need: P => (P.wealth || 0) >= 50, go: function* (P, sp) { P.wealth -= Math.min(50, P.wealth * 0.15); bump(sp, 8); say(P, `일터에서 반나절 거리에 집을 얻었다. ${J(sp.name, '이가')} 낯선 동네를 둘러보며 "여기도 사람 사는 데네" 했다.`, 'ok'); } }] },
  { t: '부부 싸움', s: (P, sp) => `${J(sp.name, '과와')} 다퉜다. 사소한 일이었다. ${pk(P, ['저녁 반찬', '내가 잊은 약속', '돈 씀씀이'])} 이야기로 시작해 언성이 높아졌다.`,
    o: [{ t: '먼저 사과한다', go: function* (P, sp) { bump(sp, 6); const k = sp.sorryN = (sp.sorryN || 0) + 1; /* 다섯 번 사과하고 다섯 번 같은 반찬(2026-12-16 정독) */ say(P, ['먼저 고개를 숙였다. 이튿날 아침상에 좋아하는 반찬이 올라왔다.', `먼저 미안하다고 했다. ${J(sp.name, '이가')} 한참 등을 돌리고 있다가 "…알면 됐어요" 하고 돌아누웠다.`, `이번에도 내가 먼저 졌다. ${J(sp.name, '이가')} 웃음을 참다 결국 터뜨렸다. "당신은 싸움을 못 해서 탈이에요."`, '말없이 물을 길어다 독을 채워 두었다. 저녁상에서 먼저 말을 건 것은 저쪽이었다.'][(k - 1) % 4]); } },
      { t: '나가서 머리를 식힌다', go: function* (P, sp) { bump(sp, -2); say(P, pk(P, ['밤늦게 들어왔다. 상이 덮여 있었다.', '강가를 한참 걷다 돌아왔다. 방에 불이 꺼져 있었다.', '주막에서 혼자 한 병을 비우고 들어왔다. 이불이 따로 깔려 있었다.']), 'muted'); } }] },
];
// 유혹: 혼인했거나 정인이 있는 사람에게. 바람은 이야기가 되지만 끝장은 아니다
function tempter(P) {
  const i = I(), old = P.bonds.find(b => alive(b) && has(b, '헤어진 사람'));
  if (old && P.R() < 0.4) return old;
  const fit = LOVE.high && LOVE.high(P) && P.R() < 0.7 ? LOVE.fitMate(P) : null; if (fit) return fit; // 이름 높은 몸을 흔드는 사람도 그 처지의 자리(연회·맹약)에서 만난 사람이다(2026-12-09)
  const n = i.makeNpc(P, pk(P, P.sex === 'm' ? ['기루의 이름난 기녀', '홀로 된 객잔 안주인', '연회에서 본 귀부인'] : ['풍류 공자', '이름난 검객', '연회에서 본 귀공자']), [0, 1], { sex: P.sex === 'm' ? 'f' : 'm' });
  n.age = Math.max(18, P.age + Math.floor(P.R() * 10) - 6); return n;
}
function* temptation(P, mate) {
  const n = tempter(P), old = has(n, '헤어진 사람');
  const text = old ? `옛 정인 ${J(n.name, '이가')} 같은 고을에 와 있다. 우연히 마주친 자리에서 ${J(n.name, '이가')} 말했다. "잘 사는 것 같네." 눈빛이 옛날 그대로다.` : `${n.role} ${J(n.name, '이가')} 자꾸 내 곁에 앉는다. ${pk(P, ['술잔을 채워 주는 손이 오래 머문다.', '헤어질 때마다 다음 약속을 묻는다.', '내 이야기에만 웃는다.'])} 집에는 ${kin(P, mate) || '짝'} ${J(mate.name, '이가')} 있다.`;
  yield* ask(P, '흔들리는 마음', text, n, [
    { t: '선을 긋고 자리를 피한다', h: '의지', go: function* (P) { if (ok(P, '의지', 40)) { bump(mate, 3); say(P, '자리에서 일어났다. 돌아오는 길에 짝에게 줄 떡을 샀다.', 'ok'); } else { say(P, '일어서긴 했는데 그 얼굴이 며칠 눈에 밟혔다.', 'muted'); P.flags.wavering = P.year; } } },
    { t: '술 한잔만 나누고 돌아온다', go: function* (P) { I().meet(P, n, '아는 사람'); bump(n, 10); say(P, '술 한잔이 두 잔이 되었다. 그래도 밤이 깊기 전에 집으로 돌아왔다.', 'muted'); if (P.R() < 0.3) { bump(mate, -5); say(P, `${J(mate.name, '이가')} 옷에 밴 분 냄새를 맡고 아무 말도 하지 않았다.`, 'ng'); } } },
    { t: '마음이 가는 대로 둔다', go: function* (P) { I().meet(P, n, '마음에 둔 사람'); bump(n, 25); P.flags.affair = { n: n.id, y: P.year, mate: mate.id }; say(P, `그날 밤 집에 들어가지 않았다. ${J(n.name, '과와')}의 일은 아무도 모른다. 아직은.`, 'love'); } },
  ]);
}
// 들킴: 해마다 30%. 짝이 고른다(정·성정에 따라). 칼은 나오지 않는다
function* found(P, mate, n) {
  const text = `${J(mate.name, '이가')} 알았다. ${pk(P, [`${n.name}에게서 온 쪽지를 내 옷소매에서 찾았다.`, '이웃 사람이 본 것을 말해 주었다고 한다.', `${J(n.name, '이가')} 집 앞까지 찾아왔다.`])} ${J(mate.name, '은는')} 울지도 않고 나를 보았다.`;
  yield* ask(P, '들킨 마음', text, mate, [
    { t: '무릎 꿇고 그 사람과의 일을 그만둔다', go: function* (P) { n.rels = (n.rels || []).filter(r => r !== '마음에 둔 사람' && r !== '정인').concat('헤어진 사람'); P.flags.affair = null; if ((mate.bond || 0) >= 40) { bump(mate, -15); say(P, `${J(mate.name, '은는')} 한참 뒤에 말했다. "다시는 그러지 마요." 그 뒤로 몇 해 동안 웃음이 조금 적었다.`, 'muted'); } else { yield* part(P, mate, '용서는 했지만 마음은 돌아오지 않았다.'); } } },
    { t: '변명한다', h: '언변', go: function* (P) { if (ok(P, '언변', 60)) { bump(mate, -10); say(P, '말을 이어 붙였다. 믿는 눈치는 아니었지만 더 묻지 않았다.', 'muted'); } else { bump(mate, -25); say(P, `${J(mate.name, '이가')} "거짓말까지 하지는 마요"라고 했다.`, 'ng'); if ((mate.bond || 0) < 20) yield* part(P, mate, `짐을 싸서 ${mate.sex === 'm' ? '본가' : '친정'}으로 갔다.`); } } },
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
  yield* ask(P, '짝의 낌새', `요즘 ${J(sp.name, '이가')} ${pk(P, sp.sex === 'm' ? ['자주 본가에 간다며 집을 비운다', '내가 들어오면 하던 말을 멈춘다', '새 허리띠를 매고 다닌다'] : ['자주 친정에 간다며 집을 비운다', '내가 들어오면 하던 말을 멈춘다', '새 비녀를 꽂고 다닌다'])}. 마음 한쪽이 서늘하다.`, sp, [
    { t: '조용히 알아본다', h: '눈치', go: function* (P) { if (!truth) { bump(sp, 4); say(P, `알아보니 ${J(sp.name, '이가')} 몰래 내 생일 선물을 마련하고 있었다. 부끄러웠다.`, 'ok'); } else { say(P, `${sp.name}에게 다른 사람이 있다. 장터의 ${pk(P, ['비단 장수', '약방 의원', '서당 훈장'])}다.`, 'ng'); sp.cheat = P.year; } } },
    { t: '직접 묻는다', go: function* (P) { if (!truth) { bump(sp, -4); say(P, `${J(sp.name, '이가')} 기막혀 웃었다. "나를 그렇게 몰라요?"`, 'muted'); } else { yield* ask(P, '털어놓은 말', `${J(sp.name, '이가')} 고개를 숙였다. "당신은 늘 없었어요." 다른 사람이 있다고 했다.`, sp, [
      { t: '내 탓이라며 지난 일은 흘려보내자 한다', go: function* (P) { bump(sp, 15); say(P, '그해 겨울은 집에서 났다. 둘 다 서툴렀지만 다시 시작했다.'); } },
      { t: '헤어진다', go: function* (P) { yield* part(P, sp, '말없이 혼서를 태웠다.'); } },
      { t: '상대를 찾아가 다시는 오지 말라 한다', go: function* (P) { bump(sp, -5); say(P, P.realm >= 1 ? '상대는 내 칼을 보고 얼굴이 하얘졌다. 칼은 뽑지 않았다. 그 사람은 고을을 떠났다.' : '상대의 가게 문을 닫고 마주 앉았다. 목소리를 높이지 않았다. 다음 장날, 그 가게는 다른 고을로 옮겨 갔다.', 'muted'); } }]); } } },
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
    const l = LOVER.filter(e => !e.need || e.need(P, lv)); const e = pk(P, l);
    if (e.bar) { yield* LOVE.barAsk(P, lv, function* (P2, n) { n.blessed = P2.year; }); return; }
    const c = e.pre ? e.pre(P, lv) : {};
    yield* ask(P, e.t, e.s(P, lv, c), lv, e.o.map(o => Object.assign({}, o, { t: o.t.replace(/정인(을)?/, (a, p) => p ? J(lv.name, '을를') : lv.name).replace(/상대(를)?/, (a, p) => c.r ? (p ? J(c.r.name, '을를') : c.r.name) : a), go: function* (P2) { yield* o.go(P2, lv, c); } })));
    return;
  }
  const cr = crushes(P)[0];
  // 같은 사건을 해마다 되풀이하지 않는다. '같은 길'(우연히 세 번째 마주침)은 아직 서먹할 때 한 번뿐(2026-12-04 QA: '이번이 세 번째다' 네 번)
  const used = cr && (cr.crushEv || (cr.crushEv = {})), pool = cr ? CRUSH.filter(e => (!e.need || e.need(P)) && !(used[e.t] > P.year - 3) && !(e.t === '같은 길' && (used[e.t] || (cr.bond || 0) >= 40)) && !(e.t === '감싸 주기' && used[e.t]) /* 같은 사람이 세 해마다 저잣거리에서 시달렸다(2026-12-16 정독) */) : [];
  if (cr && r < 0.4 && pool.length) { const e = pk(P, pool); used[e.t] = P.year; yield* ask(P, e.t, e.s(P, cr), cr, e.o); return; }
  // 혼담: 세가 교류에서 오간 혼처
  if (P.matchOffer && !sp && P.age >= 16 && P.age <= 40 && r < 0.6) { const o = P.matchOffer; P.matchOffer = null; yield* matchAsk(P, o); }
};
LOVE.matchFrom = function (P, f, guest) { if (!(P.spouse && P.spouse.alive)) P.matchOffer = { fid: f.id, n: f.n }; };
// 혼담: 내 처지가 높으면 그 집안의 이름 있는 자제가 오고, 왜 그 혼인인지(집안의 정치)가 먼저 선다. 내 힘으로 고를 길을 준다(2026-12-09)
function* matchAsk(P, o) {
  const i = I(), hi = LOVE.high(P), pw = LOVE.pow(P);
  let mate = hi ? LOVE.fitMate(P, { fid: o.fid }) : null;
  if (!mate) { mate = i.makeNpc(P, P.sex === 'm' ? `${o.n}의 규수` : `${o.n}의 공자`, [-2, 0], { sex: P.sex === 'm' ? 'f' : 'm' }); mate.org = o.n; mate.fid = o.fid; mate.age = Math.max(16, P.age + Math.floor(P.R() * 7) - 4); }
  const lv = lovers(P)[0];
  const text = hi ? `지난번 ${o.n}에 다녀온 일 끝에 혼담이 들어왔다. ${mate.matchWhy}. 상대는 ${LOVE.mateLine(mate)}. 두 집안 어른들은 이미 마음이 기울었다.${lv ? ` 그런데 내게는 ${J(lv.name, '이가')} 있다.` : ''}`
    : `지난번 ${o.n}에 다녀온 일 끝에 혼담이 들어왔다. 상대는 ${o.n}의 ${mate.name}, ${LIFE.ageWord(mate.age)}. 두 집안 어른들은 이미 마음이 기울었다.${lv ? ` 그런데 내게는 ${J(lv.name, '이가')} 있다.` : ''}`;
  yield* ask(P, '혼담', text, mate, [
    { t: '혼담을 받아들인다', go: function* (P) { if (lv) { lv.rels = lv.rels.filter(r => r !== '정인' && r !== '혼약').concat('헤어진 사람'); bump(lv, -40); say(P, `${J(lv.name, '은는')} 소식을 듣고 찾아오지 않았다.`, 'ng'); } i.meet(P, mate, '아는 사람'); if (i.wed) yield* i.wed(P, mate); else i.meet(P, mate, '배우자'); i.repAdd && i.repAdd(P, o.fid, 15); say(P, `${o.n}${J(o.n, '과와').slice(-1)} 사돈이 되었다.`, 'big'); } },
    { t: '먼저 만나 보고 정하겠다고 한다', need: () => !lv, h: '선을 본다. 마음이 가면 그때 정한다', go: function* (P) { i.meet(P, mate, '마음에 둔 사람'); mate.bond = Math.max(mate.bond || 0, 18); LOVE.mark(P, mate, '선을 보던 날'); say(P, `${o.n}의 후원 정자에서 ${J(mate.name, '과와')} 마주 앉았다. 처음에는 둘 다 찻잔만 보았다. ${mate.realm >= 3 ? '무공 이야기가 나오자 말이 풀렸다.' : '날씨 이야기 끝에 겨우 웃음이 나왔다.'} 혼인은 서두르지 않기로 했다.`, 'love'); } },
    { t: '혼인 없이 맹약만 맺자고 한다', need: () => pw.high, h: '두 집안이 바라는 것은 결국 손을 잡는 일이다. 언변에 내 이름이 무게를 더한다', go: function* (P) { if (ok(P, '언변', 50, pw.top ? 25 : 10)) { i.repAdd && i.repAdd(P, o.fid, 10); say(P, `${o.n}의 어른 앞에서 말했다. "두 집안이 손을 잡는 데 혼례가 꼭 필요하겠습니까. 귀 문에 일이 생기면 제가 직접 가겠습니다." 어른은 한참 수염을 쓸다가 웃었다. "그 한마디가 혼서보다 무겁소." 혼담 대신 맹약의 술잔이 돌았다.`, 'ok'); } else { i.repAdd && i.repAdd(P, o.fid, -6); say(P, `${o.n} 쪽에서는 혼인 없는 약조를 가볍게 여겼다. "그럼 없던 일로 하지요." 서운한 말이 돌았다.`, 'muted'); } } },
    { t: '정중히 거절한다', go: function* (P) { i.repAdd && i.repAdd(P, o.fid, -8); say(P, `${o.n} 쪽에서 서운하다는 말이 돌았다.`, 'muted'); } },
  ]);
}
// ---------- 처지(2026-12-09) ----------
// 사용자 불만(2026-12-09): 천하제일인에 명문정파 직계인 여자 주인공에게 아무 칼잡이가 짝으로 붙고, 본가는 이름이나 얻어 오라 하고,
// 주선은 한참 아래 사람을 잇는다. 혼처·주선·집안의 압박은 내 경지·명성·집안의 격과 집안의 정치(동맹·숙적)를 따른다.
// 내 처지 = 경지 + 명성 단계 + 집안의 격(세력 격 + 직계 1, 소속 문파의 격과 큰 쪽) + 천하제일인 2
// 사람의 처지 = 경지 + 별호 1 + 소속의 격(자제·제자면 +1) + 수장 2. tools/audit_romance.js가 같은 셈으로 잰다
const W = typeof window !== 'undefined' ? window : globalThis;
const fdef = id => { try { return id ? I().facDef(id) : null; } catch (e) { return null; } };
function houseOf(P) { const og = P.origin || {}, id = og.f || (og.join || [])[0], f = fdef(id); return f && I().factionAlive(P, f.id) ? f : null; }
LOVE.house = houseOf;
LOVE.stand = function (P) {
  const og = P.origin || {}, f = houseOf(P), m = P.member && fdef(P.member.fid);
  const house = f ? (f.prestige || 0) + (/직계/.test(og.n || '') ? 1 : 0) : 0;
  const mem = m && ['sect', 'clan'].includes(m.lad) ? (m.prestige || 0) : 0;
  return (P.realm || 0) + I().stageOf(Math.max(P.fame || 0, 0)) + Math.max(house, mem) + (P.flags.tianxiaWin ? 2 : 0);
};
LOVE.standN = function (n) {
  const f = fdef(n.fid) || (n.org && (W.FACTIONS || []).find(x => x.n === n.org)) || null;
  let s = (n.realm || 0) + (n.epithet ? 1 : 0);
  if (f) s += (f.prestige || 0) + (/공자|규수|소가주|가주|장문|장로|후기지수|소저|아가씨|직계|제자/.test(n.role || '') ? 1 : 0);
  if (/가주|장문인|맹주|교주|련주|천하제일/.test(n.role || '')) s += 2;
  return s;
};
LOVE.high = P => LOVE.stand(P) >= 9; // 명문 직계(3) + 일류(3) + 명진강호(3) 즈음부터 집안이 혼처를 가린다
LOVE.pow = P => ({ top: !!P.flags.tianxiaWin || (P.realm || 0) >= 7, high: (P.realm || 0) >= 5 || I().stageOf(P.fame || 0) >= 3 });
const SPRE = ['옥면', '청풍', '비룡', '현천', '설화', '자운', '창해', '낙월'], SFX = { f: ['선자', '검희', '옥녀', '비연'], m: ['검룡', '신검', '옥룡', '검협'] };
// 처지에 맞는 혼처: 내 집안의 동맹을 먼저, 숙적은 빼고, 이름 높은 세가·문파의 자제. 왜 그 사람인지(집안의 정치)를 matchWhy에 남긴다
LOVE.fitMate = function (P, o = {}) {
  const i = I(), sexW = P.sex === 'm' ? 'f' : 'm', hf = houseOf(P), good = (P.align || 0) > -30;
  const part = hf && LIFE.SOC && LIFE.SOC.partners ? LIFE.SOC.partners(P, hf.id) : { al: [], rv: [] };
  const pool = (W.FACTIONS || []).filter(f => (!hf || f.id !== hf.id) && i.factionAlive(P, f.id) && (f.prestige || 0) >= 1 && ['clan', 'sect'].includes(f.lad) && (good ? ['정', '중'] : ['사', '마', '중', '암']).includes(f.t) && !(f.rules || []).includes('혼인 금지') && f.rel !== '불' && !part.rv.includes(f.id));
  let f = fdef(o.fid);
  if (!f) f = i.wpick(P, pool, x => (part.al.includes(x.id) ? 4 : 1) * (1 + (x.prestige || 0)));
  if (!f) return null;
  const clan = f.lad === 'clan';
  const role = o.role || (clan ? (sexW === 'f' ? `${f.n}의 규수` : pk(P, ['소가주', `${f.n}의 공자`])) : `${f.n}의 ${pk(P, ['수석제자', '장문인의 친전제자'])}`);
  const r = Math.max(2, Math.min(6, (P.realm || 0) - 1 - (P.R() < 0.5 ? 1 : 0)));
  const n = i.makeNpc(P, role, [0, 0], { sex: sexW, band: [r, r], keep: true, surname: clan && f.sur ? f.sur : undefined });
  i.fleshOut(P, n); n.sex = sexW; n.org = f.n; n.fid = f.id; n.home = f.at; n.martial = true; n.role = role; n.realm = r;
  n.age = Math.max(18, P.age + Math.floor(P.R() * 8) - 4);
  if (LOVE.stand(P) >= 12 && !n.epithet) n.epithet = pk(P, SPRE) + pk(P, SFX[sexW]);
  const ally = part.al.includes(f.id), rv = part.rv.map(fdef).filter(Boolean)[0];
  n.matchWhy = ally ? `${J(f.n, '과와')} ${hf ? hf.n : '우리 집안'}은 대를 이어 손을 잡아 온 사이다` : rv && hf ? `두 집안이 맺어지면 ${rv.n}도 ${hf.n}을 함부로 넘보지 못한다` : `${J(f.n, '은는')} 천하에 이름 높은 ${clan ? '집안' : '문파'}다`;
  n.fitted = P.year;
  return n;
};
// 이미 만들어진 사람(사건 글의 혼담 상대)을 내 처지에 맞는 집안 자제로 세운다. 역할 이름은 글에 맞게 그대로 둔다
LOVE.lift = function (P, n) {
  const f = LOVE.fitMate(P); if (!f) return n;
  for (const k of ['name', 'surname', 'realm', 'stage', 'g', 'real', 'org', 'fid', 'home', 'epithet', 'age', 'sex', 'matchWhy', 'fitted']) n[k] = f[k];
  n.martial = true; return n;
};
LOVE.mateLine = n => `${n.org ? n.org + '의 ' : ''}${n.name}${n.epithet ? `, 「${n.epithet}」` : ''}. ${n.age}살에 ${I().REALMS[n.realm || 0]}에 이른 사람이다`;

// ---------- 함께 지난 일(2026-12-09) ----------
// 사용자 불만: 연인이 감정선 없이 나타나 진척된다. 마음에 둔 뒤로 함께 겪은 일(court.h)이 쌓여야 고백하고, 정인으로 한 해는 지나야 청혼한다.
// 고백·청혼 장면은 그 일 가운데 하나를 꺼내 말한다. 기억 말은 모두 '날·밤·때·세월'로 끝나 '~부터'를 붙일 수 있다
const MEM = { '같은 길': '길에서 자꾸 마주치던 날들', '감싸 주기': '저잣거리에서 그 사람을 막아서 주던 날', 선물: '서툰 선물을 건네던 날', 밀회: '남몰래 만나던 밤', '떠나는 날의 정표': '마을 어귀에서 정표를 건네던 날', 연적: '연적이 곁을 맴돌던 때', '집안의 반대': '집안의 반대를 함께 견디던 때', '내 집안의 반대': '가문 어른들 앞에 함께 서던 때' };
LOVE.mark = function (P, n, what) {
  if (!n || !what) return; const c = n.court || (n.court = { n: 0, h: [] });
  c.n++; if (!c.h.includes(what)) c.h.push(what); if (c.h.length > 6) c.h.shift();
};
LOVE.memory = (P, n) => { const h = (n.court && n.court.h) || []; return h.length ? h[Math.floor(P.R() * h.length)] : null; };
// 이미 가까운 사람(벗·사형제·동료·맞수·은인)에게 마음이 기우는 장면. engine/life.js meetSomeone이 낯선 사람보다 먼저 찾는다
const NEAR_R = ['벗', '의형제', '사형', '사저', '사제', '사매', '동료', '맞수', '은인', '은혜 입은 이', '동문'];
const NOT_R = ['원수', '배우자', '스승', '제자', '수하', '가족', '형제자매', '자식', '아버지', '어머니', '손주', '헤어진 사람', '정혼자'];
// 같은 성끼리도 마음이 기울 수 있다(2026-12-16 사용자: 여자와 여자, 남자와 남자도 호감·연인이 되게). 다만 오래 쌓인 정이 있어야 한다
LOVE.sexOk = (P, b) => !!b && !!b.sex && (b.sex !== P.sex || (b.bond || 0) >= 45);
LOVE.nearOnes = P => P.bonds.filter(b => alive(b) && !b.gone && LOVE.sexOk(P, b) && (b.rels || []).some(r => NEAR_R.includes(r)) && !(b.rels || []).some(r => NOT_R.includes(r)) && Math.abs((b.age || P.age) - P.age) <= 12 && (b.age || 20) >= 16 && !b.married && !b.spouseOf && (b.bond || 0) >= 25 && P.year - (b.met ?? P.year) >= 1 && !(b.loveNo > P.year - 6));
const GATE = ['사형', '사저', '사제', '사매'];
const PAST = (r, n) => GATE.includes(r) ? ['연무장에서 함께 구르던 세월', `새벽 연무장에서 같이 구르고, 같이 벌을 서고, 같은 사부의 꾸지람을 들으며 지낸 사이다.`]
  : r === '동문' ? ['같은 문 아래서 지낸 세월', '같은 문 아래서 밥을 먹고 같은 규율 아래 지낸 사이다.']
  : r === '동료' ? ['등을 맡기던 세월', '같은 일에 나서며 몇 번이나 서로 등을 맡긴 사이다.']
  : r === '맞수' ? ['칼을 맞대던 세월', '만날 때마다 칼을 맞대고, 지면 이를 갈며 다음을 기약하던 사이다.']
  : r === '은인' ? ['나를 살려 준 그날', `죽을 자리에서 ${J(n.name, '이가')} 나를 끌어낸 그날부터 빚을 진 사이다.`]
  : r === '은혜 입은 이' ? ['그 사람을 구해 내던 날', `${J(n.name, '을를')} 위태로운 자리에서 건져 낸 뒤로 이어진 사이다.`]
  : r === '의형제' ? ['형제로 지낸 세월', '형제의 연을 맺고 서로의 일을 제 일처럼 여겨 온 사이다.']
  : ['술잔을 나누던 세월', '속 이야기를 다 털어놓고 술잔을 나누던 사이다.'];
const MOMENT = [
  (P, n) => [`${J(n.name, '이가')} 칼에 베여 돌아온 날, 상처를 싸매 주다 손이 떨렸다. 그 사람이 아픈 것이 내가 아픈 것보다 견디기 어려웠다.`, '상처를 싸매 주던 밤'],
  (P, n) => [`${J(n.name, '이가')} 혼담이 들어왔다며 웃었다. 웃으며 축하한다고 했는데, 돌아오는 길 내내 가슴 한쪽이 무거웠다.`, '혼담 이야기를 듣던 날'],
  (P, n) => [`내가 크게 앓던 겨울, ${J(n.name, '이가')} 아무 말 없이 사흘 밤을 곁에 앉아 있었다. 눈을 떴을 때 그 사람이 먼저 보였다.`, '앓던 겨울 곁을 지켜 주던 밤'],
  (P, n) => [`먼 길에서 돌아오니 ${J(n.name, '이가')} 마중을 나와 있었다. "늦었네." 그 한마디가 이상하게 오래 남았다.`, '마중 나와 있던 날'],
  (P, n) => [`술자리에서 ${J(n.name, '이가')} 취해 잠든 얼굴을 오래 보았다. 오래 알던 얼굴인데 처음 보는 것 같았다.`, '취해 잠든 얼굴을 보던 밤'],
];
LOVE.nearScene = function* (P, n) {
  if (n.loveShut) return; // 내가 접은 마음은 저절로 다시 일지 않는다
  const r = (n.rels || []).find(x => NEAR_R.includes(x)), yrs = Math.max(1, P.year - (n.met ?? P.year)), [past, line] = PAST(r, n), [mo, mem] = pk(P, MOMENT)(P, n);
  const text = `${J(n.name, '과와')} 알고 지낸 지 ${I().nativeN(yrs)} 해다. ${line} ${mo}`;
  yield* ask(P, '기우는 마음', text, n, [
    { t: '그 마음을 인정한다', h: '마음에 둔 사람이 된다. 지금의 사이는 그대로 남는다', go: function* (P2) { I().meet(P2, n, '마음에 둔 사람'); n.wasClose = true; n.bond = (n.bond || 0) + 5; n.heart = Math.max(n.heart || 0, 0.45 + Math.min(0.25, (n.bond || 0) / 300)); LOVE.mark(P2, n, past); LOVE.mark(P2, n, mem); say(P2, `그날 밤 잠이 오지 않았다. ${J(n.name, '을를')} 다시 보면 무슨 얼굴을 해야 할지 몰랐다.`); } },
    // 2026-12-09 선택지 세분화: 인정/접는다 사이에 떠보는 길과 거리를 두는 길
    { t: '넌지시 떠본다', h: '상대 마음을 짐작할 수 있다. 어색해질 수도 있다', need: () => (n.bond || 0) >= 30, go: function* (P2) { const warm = (n.heart || 0) >= 0.3 || I().check(P2, '수읽기', 50).ok; if (warm) { n.bond = (n.bond || 0) + 3; n.heart = Math.max(n.heart || 0, 0.35); say(P2, `"요즘 누구 마음에 둔 사람 있소?" ${J(n.name, '이가')} 대답 대신 귀가 붉어졌다. 그걸로 충분했다.`, 'love'); } else { n.loveNo = P2.year; say(P2, `"요즘 누구 마음에 둔 사람 있소?" ${J(n.name, '이가')} 껄껄 웃었다. "그런 거 없소. 칼이 내 짝이오." 묻지 말 걸 그랬다.`, 'muted'); } } },
    { t: '한동안 먼 길을 떠나 마음을 식힌다', h: '사이는 그대로다. 몇 해는 흔들리지 않는다', need: () => P.age >= 16 && !P.captivity, go: function* (P2) { n.loveNo = P2.year; say(P2, `짐을 꾸려 석 달 먼 길을 돌았다. 돌아와 보니 ${J(n.name, '이가')} "어디 갔었소?" 하고 아무렇지 않게 물었다. 나도 아무렇지 않게 웃었다.`, 'muted'); } },
    { t: '지금의 사이를 지킨다', h: '마음을 접는다. 몇 해는 다시 흔들리지 않는다', go: function* (P2) { n.loveNo = P2.year; bump(n, 2); say(P2, `${r === '맞수' ? '맞수' : r === '벗' || r === '의형제' ? '벗' : '지금'}으로 남는 편이 오래 곁에 둘 수 있는 길이라고 스스로를 달랬다.`, 'muted'); } },
  ]);
};

// ---------- 집안의 반대: 누가 반대하는가(2026-12-09) ----------
// 사용자 불만: 천하제일인에게 그 사람의 집안이 "칼 쓰는 떠돌이에게 줄 수 없다"고 하고, 혼약 뒤에는 의지 판정 한 번으로만 결판났다.
// 내 처지가 그 사람보다 한참 위면 반대하는 쪽은 내 집안이다. 어느 쪽이든 내 힘과 처지로 고를 수 있는 길을 준다.
LOVE.mine = (P, n) => !!houseOf(P) && LOVE.high(P) && !n.fitted && LOVE.standN(n) < 6 && LOVE.stand(P) - LOVE.standN(n) >= 5; // 집안이 고른 혼처(fitted)나 이름 있는 집안 자제·고수(처지 6 이상)는 반대하지 않는다
LOVE.barAsk = function* (P, n, wedNow) {
  if (n.barY === P.year) return; n.barY = P.year;
  /* 해마다 같은 반대·같은 문전박대가 되풀이됐다(2026-12-16 정독: 「또 문전박대를 당했다」 일곱 번). 버틴 해가 쌓이면 문이 조금씩 열리고, 끝내 어른들이 진다 */
  const barN = n.barN = (n.barN || 0) + 1;
  const i = I(), pw = LOVE.pow(P), hf = houseOf(P), mine = LOVE.mine(P, n), wed = wedNow || i.wed;
  const elders = mine ? `${hf.n}의 어른들` : `${n.name}의 ${pk(P, ['아버지', '어머니', '큰오라비'])}`;
  const text = mine
    ? `${J(elders, '이가')} ${J(n.name, '을를')} 두고 말이 많다. "${hf.n} 직계의 짝이 ${n.org ? n.org + '의 이름 없는 사람' : '근본도 모르는 ' + (n.role || '사람')}이라니, 천하가 웃을 일이다." ${pw.top ? '내 앞에서는 입을 다물지만, 뒤에서는 다른 혼처를 고르고 있다.' : '혼처는 따로 알아보겠다 한다.'} ${J(n.name, '은는')} 그 말을 전해 듣고도 내 앞에서는 웃었다.`
    : barN >= 5 && !mine ? `${J(elders, '이가')} 먼저 사람을 보냈다. "몇 해를 버티는 걸 보았소. 우리가 졌소."` : `${J(elders, '이가')} ${barN >= 3 ? '올해도 고개를 젓는다. 다만 목소리가 전보다 낮다.' : barN === 2 ? '여전히 고개를 젓는다.' : '아직 고개를 젓는다.'} ${pw.high ? `"이름이 높은 줄은 아오. 그러니 더 걱정이오. 그 칼 곁에는 원수가 따라붙지 않소."` : `"${P.realm >= 1 ? '칼 쓰는 사람에게' : '가진 것 없는 사람에게'} 우리 아이를 줄 수 없소."`}`;
  const yieldW = function* (P2, how, real) { LOVE.mark(P2, n, MEM[mine ? '내 집안의 반대' : '집안의 반대']); bump(n, 8); say(P2, how, 'ok'); yield* (real ? i.wed : wed)(P2, n); };
  if (barN >= 5 && !mine) { yield* ask(P, '열린 대문', text, n, [{ t: '절을 올리고 받아들인다', go: function* (P2) { yield* yieldW(P2, `그 집 대청에서 어른들께 절을 올렸다. ${J(n.name, '이가')} 뒤에서 소매로 눈가를 훔쳤다.`); } }]); return; }
  const opts = mine ? [
    { t: '어른들 앞에서 내 뜻을 밝힌다', h: pw.top ? '천하제일인의 말을 누를 사람은 없다. 어른들과는 사이가 벌어진다' : '의지. 내 경지와 이름이 무게를 더한다', go: function* (P2) {
      if (pw.top || ok(P2, '의지', 60, pw.high ? 15 : 0)) { for (const p of P2.bonds.filter(b => alive(b) && has(b, '가족') && (has(b, '아버지') || has(b, '어머니')))) bump(p, -8); yield* yieldW(P2, `가문 회의 자리에서 일어섰다. "${hf.n}의 이름은 제가 지켜 왔습니다. 제 짝은 제가 고릅니다." 아무도 말을 잇지 못했다. 그 침묵이 허락이었다.`); }
      else { bump(n, -4); say(P2, '말은 했지만 어른들의 낯빛은 그대로였다. 한 해를 더 넘겨야 한다.', 'ng'); }
    } },
    { t: `${J(n.name, '이가')} 제 이름을 세울 자리를 마련한다`, h: '가문의 연무장에 세운다. 버텨 내면 어른들이 받아들인다', go: function* (P2) {
      const win = P2.R() < 0.25 + (n.realm || 0) * 0.08 + (n.bond || 0) / 400;
      if (win) { WORLDGEN.enter(P2, n); WORLDGEN.nurture(P2, n, 1.6, '시험', 0.6); i.addFame(P2, 10); yield* yieldW(P2, `${J(n.name, '이가')} 가문 연무장에서 고수 셋을 차례로 받아 냈다. 셋째 판에 쓰러질 듯 비틀거리면서도 물러서지 않았다. 가주가 손을 들었다. "됐다. 저만하면 우리 집 사위로 부끄럽지 않다."`.replace('사위', P2.sex === 'f' ? '사위' : '며느리')); }
      else { bump(n, -6); LOVE.mark(P2, n, '연무장에서 무릎 꿇던 날'); say(P2, `${J(n.name, '이가')} 둘째 판에서 무릎을 꿇었다. 어른들은 "보아라" 한마디만 했다. 그날 밤 ${J(n.name, '이가')} 내 앞에서 처음 울었다. "다음에는 버틸게요."`, 'ng'); }
    } },
    { t: '가문을 떠나서라도 혼례를 올린다', h: '어른들과 크게 틀어지고 가문 평판이 깎인다', go: function* (P2) { for (const p of P2.bonds.filter(b => alive(b) && has(b, '가족') && (has(b, '아버지') || has(b, '어머니')))) bump(p, -25); if (hf) i.repAdd(P2, hf.id, -20); P2.flags.leftHouse = P2.year; yield* yieldW(P2, `가문의 축복 없이 ${J(n.name, '과와')} 작은 사당에서 맞절을 했다. 하객은 몇 되지 않았다. ${hf.n}에서는 아무도 오지 않았다.`, true); } },
    { t: '때를 기다린다', go: function* (P2) { bump(n, -3); say(P2, `${J(n.name, '은는')} "기다리는 건 잘해요"라고만 했다.`, 'muted'); } },
  ] : [
    { t: '대문 앞에서 버틴다', h: '의지. 버틴 해가 쌓일수록 문이 열린다', go: function* (P2) { if (ok(P2, '의지', 60, (barN - 1) * 10)) yield* yieldW(P2, `${n.name}의 집 대문 앞에 사흘을 서 있었다. 나흘째 아침 문이 열렸다. "들어오게. 밥은 먹고 서 있어야지."`); else { bump(n, 2); say(P2, barN <= 1 ? `문전박대를 당했다. 담 너머로 ${J(n.name, '이가')} 우는 소리가 들렸다.` : barN === 2 ? `또 문전박대였다. 다만 이번엔 하인이 물 한 바가지를 내다 주었다.` : `대문은 열리지 않았지만 어른의 헛기침이 전보다 짧았다. ${J(n.name, '이가')} 담 너머로 손을 흔들었다.`, 'ng'); } } },
    { t: '내 이름을 걸고 지키겠다고 맹세한다', need: () => pw.high, h: '이름과 경지가 말을 대신한다. 원수가 따라붙을까 하는 걱정까지 지워 주어야 한다', go: function* (P2) { if (ok(P2, '언변', 45, pw.top ? 25 : 10)) yield* yieldW(P2, `그 집 대청에 앉아 내 칼을 탁자 위에 내려놓았다. "이 칼이 닿는 곳까지 이 사람을 해칠 자는 없습니다." 어른이 칼집에 새겨진 이름을 한참 보더니 고개를 끄덕였다.`); else { bump(n, 1); say(P2, '어른은 끝내 걱정을 거두지 않았다. "그 이름이 클수록 노리는 칼도 많은 법이오."', 'ng'); } } },
    { t: `${J(n.name, '과와')} 함께 떠난다`, h: '그 집과 크게 틀어진다', need: () => !(n.elopeNo > P.year - 3) /* 한 번 고개를 저은 사람에게 이듬해 또 같은 말을 꺼내지 않는다(2026-12-16 정독: 「부모를 버리고는 못 가요」가 한 생에 여덟 번) */, go: function* (P2) { if ((n.bond || 0) >= 60) { n.eloped = P2.year; const to = i.nearPlace(P2, 160); if (to) i.moveTo(P2, to); yield* yieldW(P2, '달 없는 밤에 둘이서 고을을 빠져나왔다. 새 고을의 작은 사당에서 맞절을 올렸다.', true); } else { bump(n, -10); const again = n.elopeNo; n.elopeNo = P2.year; say(P2, again ? `${J(n.name, '은는')} 이번에는 대답도 하지 않았다. 한참 뒤에야 "그 말은 다시 하지 마세요" 하고 돌아섰다.` : `${J(n.name, '은는')} 고개를 저었다. "부모를 버리고는 못 가요."`, 'ng'); } } },
    { t: '때를 기다린다', go: function* (P2) { say(P2, barN <= 1 ? '한 해만 더 기다려 보기로 했다.' : pk(P2, ['기다리는 해가 또 하나 늘었다.', `${J(n.name, '이가')} "괜찮아요" 하고 웃었다. 그 웃음이 해마다 조금씩 짧아진다.`]), 'muted'); } },
  ];
  yield* ask(P, mine ? '내 집안의 반대' : '혼약의 벽', text, n, opts);
};

// ---------- 잉태와 해산(2026-12-09) ----------
// 사용자 불만: 홀몸이 아닌 때가 없이 갑자기 아이를 가지고 낳았다. 잉태를 알게 되는 달(두 달째), 남들이 알아보는 달(넉 달째),
// 먼 길과 바깥일을 못 하는 달(다섯 달째부터)을 거쳐 열 달 즈음 낳는다. 그동안 크게 다치거나 몸을 함부로 쓰면 아이를 잃을 수 있다.
// 남자 주인공이면 배우자의 몸이 그렇고, 해산하는 달에 곁에 없으면 그 일이 남는다. 상태 칸(H.status)과 특성 칸에 보인다
W.TRAITS_LIFE = W.TRAITS_LIFE || [];
W.TRAITS_LIFE.push({ id: 'h_preg', n: '홀몸이 아닌 몸', e: '수련 ×0.7, 싸움·순발 판정 −8, 싸우는 힘이 준다. 다섯 달째부터 먼 길과 바깥일을 나서지 않는다. 크게 다치면 아이를 잃을 수 있다', fx: { train: { mul: 0.7 }, check: { 싸움: -8, 순발: -8 }, outer: { mul: 0.85 } }, how: '아이를 가졌다', lose: '해산하거나 아이를 잃음', tier: '후천', c: '후천', good: 0 });
const nowM = P => P.year * 12 + (P.month || 1);
const pregMate = (P, g) => P.bonds.find(b => b.id === (g.mom === 'me' ? g.fa : g.mom));
LOVE.heavy = P => !!(P.preg && P.preg.mom === 'me' && nowM(P) - P.preg.start >= 5);
LOVE.conceive = function (P) {
  const sp = P.spouse;
  if (P.preg || !sp || sp.alive === false || sp.captive || P.captivity || !has(sp, '배우자')) return false;
  const momAge = P.sex === 'f' ? P.age : (sp.age || P.age);
  if (P.age < 19 || P.age > 45 || momAge < 17 || momAge > 45) return false;
  if (P.flags.bornAt && nowM(P) - P.flags.bornAt < 10) return false; // 해산하거나 잃은 뒤 한동안은 몸을 추스른다
  if (P.R() >= 0.2) return false;
  P.preg = { start: P.year * 12 + 12 - Math.floor(P.R() * 3), mom: P.sex === 'f' ? 'me' : sp.id, fa: P.sex === 'f' ? sp.id : 'me', st: 0, h: P.hurt || 0, f: P.fights || 0, late: P.R() < 0.3 ? 1 : 0 };
  return true;
};
LOVE.pregStatus = function (P) {
  const g = P.preg; if (!g) return null; const k = nowM(P) - g.start; if (k < 2 || g.st < 1) return null;
  const mate = pregMate(P, g);
  return g.mom === 'me' ? `아이를 가졌다 · ${k}달째${k >= 5 ? ' · 먼 길과 바깥일을 나서지 않는다' : ''}${g.scare ? ' · 한 번 피가 비쳤다' : ''}` : `${mate ? J(mate.name, '이가') : '짝이'} 아이를 가졌다 · ${k}달째`;
};
function doctorOf(P) { const m = P.member && fdef(P.member.fid); return m ? (m.lad === 'clan' ? '가문의 의원이' : m.lad === 'sect' ? '사문의 의약당 어른이' : '아는 의원이') : '고을 의원이'; }
function* pregLose(P, g, why) {
  const mate = pregMate(P, g), known = g.st >= 1;
  P.preg = null; P.flags.bornAt = nowM(P);
  if (g.mom === 'me') { I().loseTrait(P, '홀몸이 아닌 몸', false); }
  say(P, `${why} 그날 밤 아랫배가 끊어질 듯 아팠다. 새벽에 ${doctorOf(P)} 고개를 저었다. ${known ? '배 속의 아이를 잃었다.' : '아이가 있었다는 것을 아이를 잃고서야 알았다.'}${mate ? ` ${J(mate.name, '이가')} 내 머리맡에서 밤을 새웠다. 둘 다 그 아이 이야기를 꺼내지 못했다.` : ''}`, 'ng');
  if (mate) bump(mate, 4);
  P.events.push(`${P.age}세에 배 속의 아이를 잃었다`);
}
LOVE.pregMonth = function* (P, mo) {
  const g = P.preg; if (!g || !P.alive) return;
  const i = I(), me = g.mom === 'me', mate = pregMate(P, g), k = nowM(P) - g.start;
  if (!mate || mate.alive === false) { if (!me) { P.preg = null; return; } }
  if (k < 0) return;
  const held = !!(P.captivity || P.jail), onChain = !!(P.chain && !P.chain.paused), free = !P.auto && !held && !onChain;
  // 다치면: 크게 다친 달에 아이가 위태롭다. 다섯 달 넘어 칼을 쓴 달에는 한 번 피가 비치고, 두 번째에는 잃는다
  if (me) {
    const hurtUp = (P.hurt || 0) > g.h && (P.hurt || 0) >= 2, fought = (P.fights || 0) > g.f;
    g.h = P.hurt || 0; g.f = P.fights || 0;
    if (hurtUp && P.R() < ((P.hurt || 0) >= 3 ? 0.65 : 0.35) * (k < 4 ? 1.3 : 1)) { yield* pregLose(P, g, '크게 다친 몸으로 버티던 달이었다.'); return; }
    if (fought && k >= 5 && g.st >= 1) {
      if (g.scare) { if (P.R() < 0.5) { yield* pregLose(P, g, '피가 비친 뒤에도 또 칼을 들었다.'); return; } }
      else if (P.R() < 0.5) { g.scare = P.year; say(P, `싸움이 끝나고 배가 돌처럼 뭉쳤다. 속곳에 피가 비쳤다. ${doctorOf(P)} 혀를 찼다. "한 번 더 이러면 아이를 장담 못 합니다."`, 'ng'); }
    }
  }
  // 알게 되는 달
  if (g.st === 0 && k >= 2) {
    g.st = 1;
    if (me) {
      { const t = i.acqTrait('홀몸이 아닌 몸'); if (t && !P.traits.some(x => x.n === t.n)) { P.traits.push(t); if (LIFE.D) LIFE.D.traitOn(P, t); } } // 특성 칸에 보이되 '떨쳐지지 않는다' 같은 붙는 말은 없이(장면이 대신 말한다)
      const pn = P._pregN = (P._pregN || 0) + 1; /* 아이를 가질 때마다 같은 글이 되풀이되지 않게(2026-12-16 정독: 한 생에 네 번 똑같은 「달거리가 두 달째」) */
      if (pn > 1) say(P, ((l) => l[(pn - 2) % l.length])([`이번에는 몸이 먼저 알았다. 아침 밥 냄새에 속이 뒤집히는 것이 지난번과 같았다. ${doctorOf(P)} 맥을 짚고는 고개를 끄덕였다.${mate ? ` ${J(mate.name, '은는')} 말없이 내 어깨에 겉옷을 덮어 주었다.` : ''}`, `달이 두 번 지나도록 아무 기별이 없었다. 이제는 무슨 뜻인지 안다.${mate ? ` ${J(mate.name, '이가')} 내 손을 잡았다. "이번에도 잘 지켜 보자."` : ''}`, `또 아이가 들어섰다. 이번엔 의원보다 내가 먼저 알았다. 배를 쓸어 보며 혼자 웃었다.${mate ? ` ${J(mate.name, '이가')} 그 얼굴을 보고 무슨 일인지 바로 알아챘다.` : ''}`]), 'big');
      else say(P, `달거리가 두 달째 없었다. 아침마다 밥 냄새에 속이 뒤집혔다. ${doctorOf(P)} 맥을 짚더니 손을 거두고 웃었다. "경하드립니다. 석 달이 채 안 되었습니다."${mate ? ` 그 말을 전하자 ${J(mate.name, '이가')} 한참 아무 말도 못 하다가 내 손을 두 손으로 감쌌다.` : ''}`, 'big');
      if (free) yield* ask(P, '홀몸이 아닌 몸', `${P.member ? `${(fdef(P.member.fid) || {}).n || '사문'}에는 아직 아무도 모른다.` : '아직 남들은 모른다.'} 배가 부르기 전까지는 감출 수도 있다.${LOVE.pow(P).high ? ' 내 이름을 노리는 자들이 이 일을 알면 어떻게 나올지도 모른다.' : ''}`, mate, [
        { t: '알리고 바깥일에서 물러난다', h: '해산까지 바깥일과 칼부림을 피한다. 맡은 일은 줄어든다', go: function* (P2) { g.care = 2; g.st = 2; if (P2.member && LIFE.ORG) LIFE.ORG.st(P2, -2, '아이를 가져 바깥일을 내려놓았다'); if (mate) bump(mate, 6); const ft = P2.member && (fdef(P2.member.fid) || {}).t; say(P2, ft === '사' ? '윗선에 알렸다. 그날로 바깥일 명단에서 빠졌고, 내 몫도 같이 빠졌다. 형님들은 일 못 하는 입은 오래 못 간다고 웃었다.' : ft === '마' ? '대주에게 아뢰었다. 대주가 명부의 내 이름 옆에 표시를 했다. "교도의 배에 든 것은 교의 것이다. 낳으면 교가 받는다." 보약은 없었다. 바깥일만 빠졌다.' : P2.member ? '어른들께 아뢰었다. 그날로 내 이름이 바깥일 명단에서 빠졌다. 사형제들이 번갈아 보약을 달여 왔다.' : (P2._pregN || 1) <= 1 ? '식구들에게 알렸다. 그날부터 무거운 것은 내 손에 들리지 않았다.' : ['이번에도 식구들이 먼저 짐을 빼앗아 들었다. 이제는 말하지 않아도 안다.', '알리자마자 부엌에 장작이 쌓이고 쌀독이 채워졌다. 다들 손이 익었다.', '식구들에게 알렸다. 큰아이가 제 동생이 생긴다며 마당을 뛰어다녔다.'][(P2._pregN - 2) % 3], 'ok'); /* 아이마다 같은 글(2026-12-16 정독) */ } },
        { t: '알리지 않고 하던 대로 지낸다', h: '배가 부르기 전까지는 아무도 모른다. 다치거나 칼을 쓰면 아이가 위태롭다', go: function* (P2) { g.hide = true; say(P2, '아무에게도 말하지 않았다. 허리띠를 조금 느슨하게 맸을 뿐이다.', 'muted'); } },
      ]);
    } else {
      const pn2 = P._pregN = (P._pregN || 0) + 1;
      say(P, pn2 > 1 ? (P._pregLine = pk(P, [`${J(mate.name, '이가')} 빨래를 개다 말고 배에 손을 얹었다. "또 생긴 것 같아요." 이번에는 떨지 않고 웃었다.`, `${J(mate.name, '이가')} 등잔을 끄려다 말고 내 옆에 앉았다. "식구가 하나 더 늘겠어요." 나는 한참 그 얼굴을 보았다.`, `아이들이 잠든 밤, ${J(mate.name, '이가')} 내 손을 끌어 제 배에 얹었다. "이번엔 누굴 닮을까요."`, `${J(mate.name, '이가')} 아침상 앞에서 숟가락을 내려놓고 입을 막았다. 눈이 마주치자 둘 다 웃음이 터졌다.`].filter(x => x !== P._pregLine))) : `${J(mate.name, '이가')} 저녁상을 물리고 한참 머뭇거리다 말했다. "…아이가 생긴 것 같아요." 손끝이 떨리고 있었다. 나도 모르게 그 손을 잡았다.`, 'big');
      const due = g.start + 9 + (g.late || 0), dueY = Math.floor((due - 1) / 12);
      if (free) yield* ask(P, '아이가 생겼다', `의원은 해산이 ${dueY > P.year ? '내년' : '올해'} ${['정월', '이월', '삼월', '사월', '오월', '유월', '칠월', '팔월', '구월', '시월', '동짓달', '섣달'][(due - 1) % 12]}께라고 했다. ${P.member || P.force ? '맡은 일은 해마다 나를 먼 길로 부른다.' : '그때까지 어디에 있을지 정해야 한다.'}`, mate, [
        { t: '곁에 머물며 먼 길은 미룬다', h: '해산하는 달에 곁에 있다', go: function* (P2) { g.care = 2; bump(mate, 8); say(P2, `먼 길 일을 줄였다. ${J(mate.name, '이가')} 배에 내 손을 얹어 주었다. 아직 아무것도 느껴지지 않았는데 그래도 웃음이 났다.`, 'love'); } },
        { t: '하던 일을 이어 간다', go: function* (P2) { bump(mate, 1); say(P2, pk(P2, [`${J(mate.name, '은는')} "알아요, 당신 일이 있는 거"라고만 했다.`, `${J(mate.name, '은는')} 고개만 끄덕였다. 그날 밤 내 짐 속에 새로 기운 버선이 들어 있었다.`, `"이번엔 꼭 제때 와요." ${J(mate.name, '이가')} 웃으며 말했지만 눈은 웃지 않았다.`]), 'muted'); } },
        { t: '돈을 들여 산파와 의원을 미리 붙여 둔다', h: '돈이 든다. 해산이 한결 순할 것 같다', need: () => (P.wealth || 0) >= 10, go: function* (P2) { const cost = Math.min(30, Math.round(P2.wealth * 0.05)); P2.wealth -= cost; g.midwife = 1; bump(mate, 5); say(P2, `고을에서 제일 이름난 산파에게 미리 사람을 보냈다. ${J(mate.name, '이가')} 웃었다. "벌써요? 아직 배도 안 불렀는데."`, 'love'); } },
        { t: '처가 식구에게 곁을 부탁하고 일을 다녀온다', h: '해산 때 곁에 없을 수 있다. 마음은 놓인다', need: () => (mate.rels || []).length > 0 && P.age < 60, go: function* (P2) { g.care = 1; bump(mate, 3); say(P2, `처가에 서신을 보냈다. 장모가 보따리를 싸 들고 왔다. "일 다녀오게. 내 딸은 내가 본다."`, 'muted'); } },
      ]);
    }
    return;
  }
  // 남들이 알아보는 달
  if (g.st >= 1 && g.st < 3 && k >= 4) {
    g.st = 3;
    if (me) {
      const who = P.bonds.find(b => alive(b) && (b.rels || []).some(r => ['사형', '사저', '사제', '사매', '스승', '벗', '어머니'].includes(r)));
      const lines = [];
      if (g.hide && who) lines.push((P._pregN || 1) <= 1 ? `배가 불러 오자 더는 감출 수 없었다. ${J(who.name, '이가')} 먼저 알아보고 눈을 크게 떴다. "…언제부터야? 그 몸으로 지난달까지 칼을 들었단 말이야?"` : pk(P, [`이번에도 배가 불러서야 들켰다. ${J(who.name, '이가')} 한숨부터 쉬었다. "또 말 안 했지."`, `${J(who.name, '이가')} 내 허리춤을 보더니 말없이 내 칼을 빼앗아 갔다. 해산 때까지 돌려주지 않겠다고 한다.`]));
      else lines.push(`배가 눈에 띄게 불렀다.${who ? ` ${J(who.name, '이가')} 볼 때마다 내 손에서 짐을 빼앗아 들었다.` : ''}`);
      const m = P.member && fdef(P.member.fid);
      if (m && m.lad === 'clan') lines.push('가문 어른들이 내 처소에 산파를 들이고 바깥 출입을 줄이라 일렀다.');
      else if (m && m.lad === 'sect') lines.push('장로가 해산 때까지 산문 밖 일을 맡기지 말라고 일렀다.');
      if (i.stageOf(P.fame || 0) >= 3) lines.push(`${J(P.name, '이가')} 아이를 가졌다는 말이 강호에 퍼졌다. 축하 예물이 줄을 이었고, 이 틈을 엿보는 눈도 늘었다.`);
      say(P, lines.join(' '), 'bond');
    } else say(P, `${mate.name}의 배가 불러 왔다. 이웃 아낙들이 아들이네 딸이네 내기를 걸었다.${g.care ? '' : ' 먼 길에서 돌아올 때마다 배가 한 뼘씩 불러 있었다.'}`, 'bond');
    return;
  }
  if (me && g.st === 3 && k >= 6 && !g.heavySaid) { g.heavySaid = true; say(P, '배가 무거워 먼 길은 엄두가 나지 않는다. 칼을 걸어 두고 해산을 기다린다.', 'muted'); }
  // 해산
  if (k >= 9 + (g.late || 0)) yield* LOVE.birth(P, g, mo);
};
LOVE.birth = function* (P, g, mo) {
  const i = I(), me = g.mom === 'me', mate = pregMate(P, g), away = !!P.captivity || !!P.jail || (!g.care && (!!(P.chain && !P.chain.paused) || !!P.pendingTravel)); // 곁에 머물기로 했으면 먼 길을 미뤄 두었다
  P.preg = null; P.flags.bornAt = nowM(P); P.kids++;
  const sur = (LIFE.HOUSE ? LIFE.HOUSE.kidSurname : (P2, d) => d)(P, P.sex === 'm' ? P.surname : ((mate && (mate.surname || String(mate.name || '').slice(0, 1))) || P.surname));
  const child = i.makeNpc(P, '자식', [0, 0], { band: [0, 0], sex: P.R() < 0.5 ? 'f' : 'm', martial: false, surname: sur });
  child.age = 0; child.family = true; child.home = (mate && mate.home) || P.place; child.bond = 55; i.meet(P, child, '자식'); child.rels.push('가족');
  const sx = child.sex === 'f' ? '딸' : '아들', hard = me ? !i.check(P, '의지', 40, g.midwife ? 15 : 0).ok : P.R() < (g.midwife ? 0.1 : 0.25);
  if (me) {
    i.loseTrait(P, '홀몸이 아닌 몸', false);
    say(P, `${mo}월, 진통이 왔다. ${hard ? '하루 밤낮을 꼬박 앓았다. 산파가 몇 번이나 고개를 저었고, 나는 이를 악물고 버텼다.' : '반나절을 앓았다.'} 새벽녘 문틈으로 첫 울음소리가 새어 나갔다. ${sx}이다. ${mate ? `문밖을 서성이던 ${J(mate.name, '이가')} 들어와 아이를 받아 안고는 어쩔 줄을 몰랐다.` : ''} 아이 이름은 ${child.name}. ${hard ? '해산 뒤 한 달을 자리에서 일어나지 못했다.' : ''}`.replace(/\s+/g, ' ').trim(), 'big');
  } else if (away) {
    if (mate) bump(mate, -6);
    say(P, `해산 기별은 먼 데서 받았다. ${mate ? `${J(mate.name, '이가')} ` : ''}${sx}을 낳았다고 한다. 이름은 ${child.name}. 돌아가 보니 아이는 벌써 내 얼굴을 보고 울었다. ${mate ? `${J(mate.name, '은는')} 웃었지만, 그날 곁에 없던 일은 오래 둘 사이에 남았다.` : ''}`.replace(/\s+/g, ' ').trim(), 'bond');
  } else {
    if (mate) bump(mate, 8);
    say(P, `${mo}월, ${mate ? J(mate.name, '이가') : '짝이'} 진통을 시작했다. ${hard ? '하루 밤낮을 문밖에서 서성였다. 안에서 비명이 그칠 때마다 숨이 멎었다.' : '반나절을 문밖에서 서성였다.'} 마침내 울음소리가 들렸다. ${sx}이다. 이름은 ${child.name}. 땀에 젖은 ${mate ? mate.name : '짝'}의 손을 오래 잡고 있었다.`, 'big');
  }
  P.events.push(`${P.age}세에 ${sx} ${J(child.name, '을를')} 얻었다`);
  if (P.kids >= 5) i.addAch(P, '다복');
};
})();
