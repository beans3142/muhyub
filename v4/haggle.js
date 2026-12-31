// 흥정(설계: docs/design/world/v4-map-walk.md 「흥정」). 주인과 말을 주고받으며 값을 내린다. 말 장수, 거간, 가게가 같은 틀을 쓴다
//  V4.haggle.run(P, { who 상대(이름·얼굴), kind: '말'|'집'|'물건', n 이름, price 부른 값, flaws [[내 말, 물러서는 대꾸, 버티는 대꾸]], trust 단골, key 씨앗, open 첫마디, buy 끝에 사는가 }) → { price, out: 'buy'|'keep'|'leave', mad }
//  물러설 바닥은 처음 값에서 정해져 있고 화면에 보이지 않는다. 주인의 참을성이 다하면 그날은 더 깎아 주지 않는다. 엔진의 난수를 쓰지 않는다
/* global LIFE */
(function (G) {
'use strict';
const V4 = G.V4 = G.V4 || {}, A = V4.haggle = { open: false }, I = () => LIFE._in, H = k => LIFE.LAND.hash(k), money = c => A.word(c), J = (w, p) => I().J(w, p), has = (P, n) => P.traits.some(t => t.n === n);
// v4에서는 돈을 늘 정확한 금액으로 말한다(engine/life.js moneyFine)
LIFE.FINE = true; A.word = c => LIFE.money(c);
// 돈의 가장 작은 단위는 냥이다(2026-12-31 사용자). 글 속의 「서른 문」은 어림으로 읽는다. 문(門)과 헷갈리는 한두세네는 돈 이야기일 때만 바꾼다
const NUM = { 한: 1, 두: 2, 세: 3, 네: 4, 석: 3, 넉: 4, 닷: 5, 엿: 6, 다섯: 5, 여섯: 6, 일곱: 7, 여덟: 8, 아홉: 9, 열: 10, 스무: 20, 스물: 20, 서른: 30, 마흔: 40, 쉰: 50, 예순: 60, 일흔: 70, 여든: 80, 아흔: 90, 일: 1, 이: 2, 삼: 3, 사: 4, 오: 5, 육: 6, 칠: 7, 팔: 8, 구: 9, 몇: 5, 수: 4 }, WORD = Object.keys(NUM).filter(w => w.length > 1).concat(Object.keys(NUM).filter(w => w.length < 2), ['십', '백', '천']).join('|');
const count = w => { let sum = 0, k = 0; for (const [q] of w.matchAll(new RegExp(WORD, 'g'))) { const u = q === '십' ? 10 : q === '백' ? 100 : q === '천' ? 1000 : 0; if (u) { sum += (k || 1) * u; k = 0; } else k += NUM[q]; } return sum + k; };
const COIN = new RegExp(`(동전 |엽전 |돈 |은자 )?(?<![가-힣])((?:${WORD})+) 문(?=이(?:[^가-힣]|오|에|었|면|야|나|라|지|고|요|며|던|다)|을|은|만|도|씩|짜리|에(?:[ ,.]|도)|으로|어치|[ ,.?!"”']|$)(?! (?:앞|밖|안|가|틈|턱|곁|옆|뒤|쪽|위|두드|열|닫))`, 'g'), DOOR = /^(?:이(?:오|에|었|야|라도|면)|씩|짜리|어치|만 | 더 |도 |[.,!?"”]|$)/;
const pieces = n => n < 10 ? '동전 몇 닢' : n < 60 ? '동전 한 줌' : n < 400 ? '동전 여러 줌' : n < 750 ? '은 반 냥' : n < 950 ? '한 냥이 채 안 되는 돈' : null;
LIFE.coin = t => typeof t !== 'string' || !t.includes(' 문') ? t : t.replace(COIN, (all, pre, w, at) => { const n = count(w), rest = t.slice(at + all.length); if (!n || n < 5 && !pre && !DOOR.test(rest)) return all; if (n === 1 && /^(?:이라도|도)/.test(rest)) return '동전 한 닢'; return pieces(n) || (pre === '은자 ' ? pre : '') + LIFE.money(Math.round(n / 1000)); });
// 특성의 흥정 몫. 엔진의 판정이 읽는 칸(check.흥정)을 그대로 읽고, 말이 서툰 특성은 깎인다
const knack = P => P.traits.reduce((n, t) => { const c = (t.fx || {}).check || {}; return n + (+c.흥정 || 0) + (c.흥정 ? 0 : (+c.장사 || 0) * .5); }, 0) + (has(P, '말재주') ? 8 : 0) + (P.career === 'merchant' ? 12 : 0);
const st = (P, k) => ((P.st || {})[k] || 40) - 45;
// 주인의 말씨. 0 하오체, 1 해요체, 2 반말. 가게마다 장사할 때 쓰는 말씨(v2/engine/systems/economy.js의 VOICE)를 그대로 따른다. 아이에게는 다 반말이다
const TONE = { 장터: 2, 철방: 2, 창고: 2, soft: 1, dry: 1, polite: 1, 골동품점: 1 }; A.tone = sh => sh ? TONE[sh.k === '상회' ? (sh.house || {}).tone : sh.k] || 0 : 0;
const voice = (P, o) => P.age < 14 ? 2 : o.v === 2 && (P.age >= 50 || (P.fame || 0) >= 20000) ? 0 : o.v || 0; // 장터 주인도 나이 든 사람과 이름난 사람에게는 말을 올린다
// 흠. [내 말, 물러서는 대꾸, 버티는 대꾸]. 대꾸는 말씨 셋을 다 적거나, 하오체 하나만 적는다(말 장수와 거간)
const ALL = {
  물건: [['여기 흠이 하나 있는데요. 이것도 같은 값입니까?', ['눈도 밝소. 그만큼은 빼 드리리다.', '어머, 그걸 보셨네. 그만큼은 빼 드릴게요.', '눈도 밝다. 그만큼은 빼 줄게.'], ['쓰는 데는 아무 탈 없소. 값은 그대로요.', '쓰는 데는 아무렇지도 않아요. 값은 그대로예요.', '쓰는 데는 멀쩡해. 값은 그대로야.']], ['먼지가 앉았네요. 오래 안 팔린 물건이지요?', ['들켰군. 자리만 차지하던 것이니 조금 내리겠소.', '들켰네요. 자리만 차지하던 거니까 조금 내릴게요.', '들켰네. 자리만 차지하던 거니 조금 내려 줄게.'], ['어제 닦았소. 이 길이 원래 먼지가 많소.', '어제 닦았어요. 이 길이 원래 먼지가 많아요.', '어제 닦았어. 이 길이 원래 먼지가 많아.']], ['저번 장에서는 더 싸게 팔던데요.', ['그 사람은 물건을 떼어 오는 데가 다르오. 알겠소, 조금 맞춰 드리리다.', '그 집은 물건 떼어 오는 데가 달라요. 알았어요, 조금 맞춰 드릴게요.', '그 집은 떼어 오는 데가 달라. 알았다, 조금 맞춰 줄게.'], ['그럼 저번 장에 가서 사시오. 말리지 않겠소.', '그럼 거기 가서 사세요. 안 말려요.', '그럼 거기 가서 사. 안 말려.']]],
  집: [['기둥 밑이 젖어 있네요. 비가 들이친 지 오래됐지요?', '주인이 그 말은 하지 말라고 했는데. 조금 내려 드리리다.', '어제 물청소를 해서 그렇소. 이틀이면 마르오.'], ['부엌 벽이 다 그을었네요. 굴뚝이 막힌 것 같은데요.', '굴뚝 뚫을 값은 빼 드리겠소.', '밥을 많이 해 먹은 집이라 그렇소. 살림이 넉넉했다는 말이오.'], ['담 한쪽이 기울었네요. 봄에 다시 쌓아야겠습니다.', '그건 나도 눈에 걸렸소. 품삯만큼 내리겠소.', '저 담은 내가 아이 때부터 저랬소. 아직 안 넘어졌소.']],
};
const pick = (l, s) => Array.isArray(l) ? l[s.v] : l, fl = s => s.flaws[s.used.흠 || 0];
// 할 수 있는 말. p 통할 셈, c 바닥까지 남은 값에서 물러서는 몫, lose 통하지 않았을 때 닳는 참을성, on 나올 처지
const MOVES = [
  { k: '이름', on: (P, s) => (P.fame || 0) >= 20000 && !s.used.이름, t: P => `“저는 ${P.name}입니다. 이름은 들어 보셨을 겁니다.”`, p: () => .55, c: .4, ok: P => [`${P.name}? 그 이름은 나도 들었소. 우리 가게에서 사 갔다고 말해 주시오. 조금 내리겠소.`, `${P.name}요? 그 이름은 저도 들었어요. 우리 가게에서 샀다고 말해 주세요. 조금 내릴게요.`, `${P.name}? 그 이름은 나도 들었지. 우리 가게에서 샀다고 말해 줘. 조금 내려 줄게.`], no: () => ['이름은 들었소. 그래도 값은 값이오.', '이름은 들었어요. 그래도 값은 값이에요.', '이름은 들었어. 그래도 값은 값이지.'] },
  { k: '단골', on: (P, s) => s.trust >= 2 && s.kind === '물건' && !s.used.단골, t: () => '“여기서만 사잖아요. 단골 값으로 해 주세요.”', p: (P, s) => .5 + s.trust * .08, c: .35, ok: () => ['그 말을 하면 내가 할 말이 없지. 조금 내리겠소.', '그 말을 하시면 제가 할 말이 없지요. 조금 내릴게요.', '그 말을 하면 내가 할 말이 없지. 조금 내려 줄게.'], no: () => ['단골이라고 벌써 한 번 뺀 값이오.', '단골이라고 벌써 한 번 뺀 값이에요.', '단골이라고 벌써 한 번 뺀 값이야.'] },
  { k: '흠', on: (P, s) => s.flaws.length > (s.used.흠 || 0) && P.age >= 10, t: (P, s) => `“${fl(s)[0]}”`, p: P => .46 + st(P, '수읽기') / 220, c: .42, ok: (P, s) => fl(s)[1], no: (P, s) => fl(s)[2] },
  { k: '사정', on: (P, s) => !s.used.사정, t: P => P.age < 14 ? '“가진 돈이 이것밖에 없어요. 조금만 깎아 주세요.”' : '“이번 달에는 돈이 이것뿐입니다. 조금 내려 주시면 지금 바로 사겠습니다.”', p: (P, s) => P.age < 14 ? .72 : (P.wealth || 0) < s.price * 1.6 ? .6 : .34, c: .3, ok: P => P.age < 14 ? '아이한테 다 받기도 그렇네. 조금 빼 줄게.' : ['지금 바로 산다면 조금 내리겠소.', '지금 바로 사신다면 조금 내릴게요.', '지금 바로 산다면 조금 내려 줄게.'], no: P => P.age < 14 ? '그럼 집에 가서 더 가져와. 안 팔고 기다릴게.' : ['사정은 나도 있소. 집에 밥 먹는 입이 일곱이오.', '사정은 저도 있어요. 집에 밥 먹는 입이 일곱이에요.', '사정은 나도 있어. 집에 밥 먹는 입이 일곱이야.'] },
  { k: '절반', on: (P, s) => !s.used.절반 && P.age >= 13, t: () => '“절반이면 지금 사겠습니다.”', p: P => .24 + st(P, '지략') / 260, c: .75, lose: 2, ok: () => ['절반이라니, 너무하오. 절반은 안 되고 여기까지는 내려 보겠소.', '절반이라니 너무하시네. 절반은 안 되고 여기까지는 내릴게요.', '절반이라니, 너무하네. 절반은 안 되고 여기까지는 내려 줄게.'], no: () => ['절반? 딴 데 가서도 그렇게 말해 보시오.', '절반요? 딴 데 가서도 그렇게 말해 보세요.', '절반? 딴 데 가서도 그렇게 말해 봐.'] },
  { k: '침묵', on: (P, s) => !s.used.침묵, t: (P, s) => `아무 말 없이 ${LOOK[s.kind]} 오래 쳐다본다`, mute: 1, p: P => .4 + st(P, '의지') / 260, c: .28, ok: () => ['왜 말이 없소? 비싸오? 알겠소, 조금 내리리다.', '왜 말씀이 없으세요? 비싸요? 알았어요, 조금 내릴게요.', '왜 말이 없어? 비싸? 알았다, 조금 내려 줄게.'], no: () => '', act: '주인도 말없이 나를 쳐다보았다. 내가 먼저 눈을 돌렸다.' },
  { k: '발길', on: (P, s) => s.turn > 0 && !s.used.발길, t: () => '고개를 젓고 돌아선다', mute: 1, p: (P, s) => .3 + s.left * .7, c: .6, ok: () => ['잠깐만! 그냥 가면 어쩌오. 값을 다시 부르겠소.', '잠깐만요! 그냥 가시면 어떡해요. 값을 다시 부를게요.', '잠깐만! 그냥 가면 어떡해. 값을 다시 부를게.'], no: () => ['살펴 가시오. 붙잡지 않겠소.', '살펴 가세요. 안 붙잡아요.', '그래, 살펴 가.'], end: 1 },
];
const LOOK = { 집: '지붕만', 말: '말의 눈만', 물건: '물건만' };
A.moves = MOVES;
A.run = async (P, o) => {
  const who = Object.assign({ name: '주인', age: 45, sex: 'm', rels: [] }, o.who), v9 = voice(P, o), T3 = (a, b, c) => [a, b, c][v9], seed = `${P.seed}|흥정|${o.key}|${P.year}|${P.month}`, bold = has(P, '에누리꾼') ? .03 : 0;
  const s = { v: v9, kind: o.kind || '물건', price: o.price, floor: o.price * (.7 - bold + H(seed + '바닥') * .12), first: o.price, trust: o.trust || 0, flaws: (o.flaws || ALL[o.kind] || ALL.물건).slice().sort((a, b) => H(seed + a[0]) - H(seed + b[0])), used: {}, turn: 0, wait: 3 + (o.trust >= 3 ? 1 : 0), left: 1 };
  const say = (t, dir) => ({ who: who.name, lead: 1, t, dir }), mine = t => ({ who: P.name, me: 1, t }), act = t => ({ t }), snap = LIFE.snapshot(P), seg = q => Object.assign({ id: 'v4:haggle', ev: o.key, title: o.title || `${o.n} 흥정`, npc: who, here: 1 }, q);
  let beats = [].concat((o.open || []).map(t => typeof t === 'string' ? say(t) : t), say(`${J(o.n, '은는')} ${money(s.price)}${T3('이오', '이에요', '이야')}.`)), first = true, mad = false; A.open = true;
  try { for (;;) { const l = mad || s.turn > 4 ? [] : MOVES.filter(m => m.on(P, s)), l9 = l.sort((a, b) => H(seed + s.turn + a.k) - H(seed + s.turn + b.k)), can = (P.wealth || 0) >= s.price, yes = o.buy ? (can ? [`${money(s.price)}에 산다`] : []) : [P.age < 14 ? `“그럼 ${money(s.price)}에 주세요.”` : `“${money(s.price)}이면 됐습니다.”`], n9 = 3 - yes.length, opt = l9.slice(0, l9.length >= n9 ? n9 : n9 - 2) /* 사는 말과 그만두는 말까지 둘 아니면 넷 */, opts = opt.map(m => m.t(P, s)).concat(yes, '오늘은 그만둔다');
    const v = await G.InTalk.play(seg({ beats, opts, first }), P, { snap }); first = false; if (v == null) return { price: s.price, out: 'keep', mad };
    if (v >= opt.length) { const buy = v < opt.length + yes.length, c9 = P.v4n = P.v4n || {}, cut = s.price < s.first * .97; if (buy && cut) { c9.cut = (c9.cut || 0) + 1; }
      await G.InTalk.play(seg({ beats: buy ? [say(o.buy ? '좋소. 셈은 끝났소.' : T3('좋소. 그 값에 드리겠소.', '좋아요. 그 값에 드릴게요.', '그래, 그 값에 가져가.'))] : [say(T3('생각이 바뀌면 다시 오시오. 그때까지 있을지는 모르겠소.', '생각이 바뀌면 다시 오세요. 그때까지 있을지는 몰라요.', '생각이 바뀌면 다시 와. 그때까지 있을지는 몰라.'))], opts: null, end: true }), P, { snap });
      if (buy && c9.cut >= 12) I().gainTrait(P, '에누리꾼', '장터에서 내 얼굴을 보면 값부터 높여 부른다.'); return { price: s.price, out: buy ? o.buy ? 'buy' : 'keep' : 'leave', mad }; }
    const m = opt[v], p = Math.max(.08, Math.min(.92, m.p(P, s) + knack(P) / 100 + st(P, '지략') / 400 + s.trust * .03 - s.turn * .07)), ok = H(seed + m.k + s.turn + '셈') < p, line = m.t(P, s), my = m.mute ? act(m.k === '발길' ? '나는 고개를 젓고 돌아섰다.' : `나는 아무 말 없이 ${LOOK[s.kind]} 오래 쳐다보았다.`) : mine(line.replace(/^“|”$/g, '')), re = pick(ok ? m.ok(P, s) : m.no(P, s), s); s.used[m.k] = (s.used[m.k] || 0) + 1; s.turn++; beats = [my];
    if (ok) { s.price = Math.max(s.floor, s.price - (s.price - s.floor) * m.c); s.price = s.price >= 10 ? Math.round(s.price) : Math.round(s.price * 100) / 100; s.left = (s.price - s.floor) / Math.max(.01, s.first - s.floor); beats.push(say(re), say(s.left < .12 ? `${money(s.price)}. ${T3('여기서 더 내리면 나는 남는 게 없소.', '여기서 더 내리면 저는 남는 게 없어요.', '여기서 더 내리면 나는 남는 게 없어.')}` : `${money(s.price)}${T3('에 하겠소.', '에 해 드릴게요.', '만 내.')}`)); if (s.left < .12) s.turn = 9; }
    else { if (re) beats.push(say(re)); else beats.push(act(m.act)); if (m.end) { await G.InTalk.play(seg({ beats, opts: null, end: true }), P, { snap }); return { price: s.price, out: 'leave', mad }; } s.wait -= m.lose || 1; if (s.wait <= 0) { mad = true; beats.push(say(T3('그만하시오. 살 거요, 말 거요?', '이제 그만하세요. 사실 거예요, 마실 거예요?', '이제 그만해. 살 거야, 말 거야?'))); } } } } finally { A.open = false; V4.flow.closed = Date.now(); } };
})(typeof window !== 'undefined' ? window : globalThis);
