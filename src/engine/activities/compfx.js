// 동행의 덕(2026-12-26 사용자: 「동행 보너스도 있으면 좋겠는데」, 「당설에 치유랑 독 감지 넣고 당소미는 흥정이나 다른거」, 「고유 특성의 효과랑 동행 효과를 분리해서」).
// 함께 다니는 동안에만 있고, 헤어지거나 그 사람이 크게 다쳐 누우면 멈춘다. 정이 깊을수록 크다. 둘째 줄은 많이 가까워진 뒤에 열린다.
//  위소청  새벽 수련(내 무공이 조금 빨리 는다) / 되짚기(내가 진 싸움에서 조금 더 배운다)
//  당소미  흥정(값을 깎고 사람을 이끄는 일이 수월하다) / 발 넓음(소문이 더 자주 들린다)
//  당설    치유(상처와 중독이 빨리 낫는다) / 독 감지(독이 퍼지기 전에 막는다)
// 함께 싸우면 강해지는 것은 누구에게나 같다(src/engine/events/depth.js fightMul). 여기서는 세지 않는다.
// 그 사람의 전용 특성이 나와의 사이에 미치는 일도 여기서 해마다 센다(year).
(function (G) {
'use strict';
const LIFE = G.LIFE, I = () => LIFE._in; if (!LIFE) return;
const CF = LIFE.CF = {}, DEEP = 75;
const KIT = {
  위소청: { fx: { train: 0.12 }, deep: { loss: 0.3 }, say: '새벽마다 위소청이 먼저 일어나 마당을 쓴다. 나도 덩달아 일찍 검을 든다.', deepSay: '내가 진 날이면 위소청이 그 싸움을 처음부터 같이 되짚어 준다.' },
  pr_dang_somi: { fx: { haggle: 14, lead: 8 }, deep: { rumor: 0.5 }, say: '값을 깎을 일이 있으면 당소미가 나보다 먼저 웃으며 나선다.', deepSay: '당소미가 부두와 객잔에서 들은 이야기를 저녁마다 풀어놓는다.' },
  당설: { fx: { heal: 0.35 }, deep: { sniff: 0.5 }, say: '다친 데가 있으면 당설이 말하기도 전에 소매부터 걷는다.', deepSay: '내 밥그릇과 물그릇에는 당설의 침이 먼저 들어갔다 나온다.' },
};
const kitOf = P => { const c = P && P.v2 && LIFE.D && LIFE.D.compOf ? LIFE.D.compOf(P) : null, k = c && KIT[c.v2id]; if (!k) return null; const h = LIFE.GROW && LIFE.GROW.hurtOf ? LIFE.GROW.hurtOf(P, c) : null; return h && h.lv >= 2 ? null : { c, k }; };
const val = (P, key) => { const x = kitOf(P); if (!x) return 0; const b = x.c.bond || 0, v = x.k.fx[key] != null ? x.k.fx[key] : b >= DEEP ? x.k.deep[key] || 0 : 0; return v * Math.max(0.7, Math.min(1.2, 0.7 + (b - 50) / 100)); };
CF.mul = (P, key) => 1 + val(P, key);
CF.check = (P, stat, label, ctx) => { const t = `${label || ''} ${ctx || ''}`; if (/흥정|값을/.test(t)) return Math.round(val(P, 'haggle')); if (/통솔|용인/.test(t)) return Math.round(val(P, 'lead')); return 0; };
// 독이 스미려는 자리. 막았으면 참
CF.poison = (P, toxin, src) => { if (!toxin || src && (src.say === false || src.migrate)) return false; const v = val(P, 'sniff'); if (!v || P.R() >= v) return false; I().say(P, '당설이 내 낯빛을 보자마자 손목부터 잡았다. 붉은 실을 감은 침이 들어왔고, 독은 퍼지기 전에 가라앉았다.', 'ok', P.month); return true; };
// 인연 카드의 한두 마디
CF.line = (P, n) => { const x = kitOf(P); return x && x.c === n ? x.k.say + ((n.bond || 0) >= DEEP ? ' ' + x.k.deepSay : '') : ''; };

// ---------- 해마다: 전용 특성이 나와의 사이에 미치는 일 ----------
const has = (n, r) => (n.rels || []).includes(r), HURTFUL = -8, KIND = 8;
CF.year = function (P) {
  if (!P.v2 || !P.alive || P.age < 12) return; const S = P.v2.cf = P.v2.cf || { align: P.align || 0, told: {} }, d = (P.align || 0) - S.align; S.align = P.align || 0;
  const x = kitOf(P), i = I(); if (x) for (const [k, t] of [['1', x.k.say], ['2', (x.c.bond || 0) >= DEEP && x.k.deepSay]]) if (t && !S.told[x.c.v2id + k]) { S.told[x.c.v2id + k] = P.year; i.say(P, t, 'bond', P.month); }
  // 설중매: 약한 사람에게 모질게 군 해에는 정이 식고, 도운 해에는 늘어난다. 곁에 있거나 같은 산에 살아야 안다
  const w = (P.bonds || []).find(b => b.v2id === '위소청' && b.alive !== false && !has(b, '원수')); if (w && LIFE.LEV && LIFE.LEV.nearMe(P, w)) {
    if (d <= HURTFUL) { w.bond = Math.max(-100, (w.bond || 0) - 10); i.say(P, x && x.c === w ? '올해 내가 한 일을 위소청은 옆에서 다 보았다. 왜 그랬느냐고 물었고, 대답을 듣고는 며칠 동안 말을 하지 않았다.' : '올해 내가 한 일을 위소청이 다 들었다. 만나서도 그 일을 먼저 물었고, 대답을 듣고는 한동안 찾아오지 않았다.', 'ng', P.month); }
    else if (d >= KIND) { w.bond = Math.min(100, (w.bond || 0) + 4); if (!(S.kindY > P.year - 5)) { S.kindY = P.year; i.say(P, '위소청이 올해 내가 도운 사람들 이야기를 꺼냈다. 몇 집인지까지 세고 있었다.', 'bond', P.month); } } }
  // 독설: 함께 다니면 친하지 않은 사람과 가끔 말로 틀어진다
  if (x && x.c.v2id === '당설' && !(S.rowY > P.year - 4) && P.R() < 0.3) {
    const l = P.bonds.filter(b => b !== x.c && b.alive !== false && !b.v2id && !b.family && (b.age || 20) >= 15 && (b.bond || 0) >= 5 && (b.bond || 0) < 45 && !has(b, '원수')), b = l[Math.floor(P.R() * l.length)];
    if (b) { S.rowY = P.year; b.bond -= 6; i.say(P, `당설이 ${b.name}의 안색을 보고 이대로 가면 오래 못 산다고 했다. 맞는 말이었지만 ${i.J(b.name, '은는')} 얼굴을 붉히고 자리를 떴다. 나와도 서먹해졌다.`, 'muted', P.month); } }
};
})(typeof window !== 'undefined' ? window : globalThis);
