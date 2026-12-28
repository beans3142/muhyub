// 무공의 값(docs/phases/p38-art-worth.md 3장): 등급 안의 하·중·상, 늦게 피는 무공과 일찍 피는 무공, 한 우물.
// 칸은 무공 자료에서 셈하고 저장하지 않는다. 저장하는 것은 한 우물의 햇수와 넘은 벽(a.well)뿐이다.
// 부르는 곳: life.js artPow·npcWuwei·축기·learn, artfx.js trainMul·year, forms.js html, v2/combat/engine/bout.js artQ
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const I = () => LIFE._in;
const AW = LIFE.WORTH = {};
const GRADES = ['삼류', '이류', '일류', '상승', '절세', '신공'];
const TIER_K = [0.85, 1, 1.2];     // 위력. 윗등급의 하에 닿을 듯 말 듯하다
AW.TIER_G = [-0.24, 0, 0.24];      // 싸움에서 등급 한 칸을 1로 볼 때의 자리
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const seed = s => { let h = 7; for (const c of String(s || '')) h = (h * 31 + c.charCodeAt(0)) >>> 0; return (h % 1000) / 1000; };

// ---------- 하·중·상 ----------
// 위력의 폭, 특수한 효과, 묘리의 수, 요구하는 그릇, 내려오는 자리(비전·독문·가전, 이어지는 무공의 뒤쪽)로 줄을 세운다
function score(d) {
  const tg = d.tg || [];
  let v = 10 * Object.values(d.eff || {}).reduce((s, x) => s + (x - 1), 0);
  v += (d.fx || []).length + 0.5 * Math.max(0, (d.my || []).length - 1);
  v += Object.values(d.req || {}).reduce((s, x) => s + (typeof x === 'number' ? x : 0), 0) / 100;
  v += tg.includes('비전') || tg.includes('독문') ? 0.8 : tg.includes('가전') ? 0.3 : 0;
  v += (d.pre && d.pre.length ? 0.4 : 0) - (d.nx && d.nx.length ? 0.3 : 0) + (d.uq ? 1 : 0) + (d.peak ? 0.4 : 0);
  return v + 0.4 * seed(d.n); // 자료가 똑같은 무공끼리의 앞뒤
}
let cuts = null; const memo = new Map();
const cutKey = d => d.g + '/' + (d.role || (d.k === '심법' ? '심법' : '공격'));
function cutsOf() {
  if (cuts) return cuts;
  const by = {};
  for (const d of G.ARTS || []) (by[cutKey(d)] || (by[cutKey(d)] = [])).push(score(d));
  cuts = {};
  for (const k in by) { const l = by[k].sort((a, b) => a - b); cuts[k] = [l[Math.floor(l.length / 3)], l[Math.floor(l.length * 2 / 3)]]; }
  return cuts;
}
AW.tier = function (d) {
  if (!d || d.g === '신공') return 1;
  const key = d.n + '/' + d.g; if (memo.has(key)) return memo.get(key);
  const c = cutsOf()[cutKey(d)], s = score(d), t = !c ? 1 : s < c[0] ? 0 : s < c[1] ? 1 : 2;
  memo.set(key, t); return t;
};
// 상대의 무공: 이름난 무공을 가졌으면 그 칸, 아니면 사람마다 정해진 칸
AW.npcTier = function (n) {
  const a = (n.arts || [])[0], d = a && (typeof a === 'string' ? (G.ARTS || []).find(x => x.n === a) : a.def || a);
  if (d && d.g) return AW.tier(d);
  // 이름 없는 상대도 나처럼 흔한 무공부터 배운다. 고르게 나누면 상대만 좋은 무공을 든 셈이 된다(살아 보면 내 주무공의 칸은 평균 0.57이다)
  const r = seed('무' + (n.v2id || n.id || n.name)); return r < 0.57 ? 0 : r < 0.87 ? 1 : 2;
};
AW.tierK = d => d && d.g === '신공' ? 1 : TIER_K[AW.tier(d)];
AW.npcK = n => TIER_K[AW.npcTier(n)];

// ---------- 피는 때 ----------
AW.bloom = function (d) {
  if (!d) return '';
  const tg = d.tg || [], i = I();
  if (tg.includes('마공') || (i && i.isDemonArt && i.isDemonArt(d))) return 'early';
  if (tg.includes('사공')) return d.wx || d.yy === '음' || d.yy === '양' || d.k === '독공' ? 'early' : '';
  if (d.peak) return 'late';
  if (d.k !== '심법' || !(GRADES.indexOf(d.g) >= 2)) return '';
  const f = i && i.facDef ? i.facDef(d.f) : null;
  return f && f.t === '정' ? 'late' : '';
};
// 성에 따른 위력. s는 열두 성으로 고른 값
AW.powK = function (d, s) {
  const b = AW.bloom(d), top = s >= 12;
  if (b === 'early') return top ? 1.08 : 1 + 0.15 * clamp((12 - s) / 9, 0, 1);
  if (b === 'late') return top ? 1.4 : 1 - 0.15 * clamp((11 - s) / 7, 0, 1);
  return top ? 1.15 : 1;
};
// 싸움에서 한 수에 얹는 몫. 하는 일이 늘고 주는 것은 v2/combat/engine/pieces.js가 맡으므로 작게 둔다
AW.edge = function (d, s) {
  const b = AW.bloom(d);
  if (b === 'early') return 0.04 - 0.06 * clamp((s - 5) / 7, 0, 1);
  if (b === 'late') return s >= 12 ? 0.05 : -0.05 * clamp((10 - s) / 4, 0, 1);
  return 0;
};
// 익히는 빠르기. 사람도 늦게 피는데 무공까지 더디면 젊은 날이 너무 비므로 겹치지 않는다
AW.train = function (P, a) {
  const b = AW.bloom(a.def);
  if (b === 'early') return 1.2;
  if (b !== 'late') return a.def.slow || 1;
  return P.traits && P.traits.some(t => /^(대기만성|늦된 아이|늦게 핀 꽃)$/.test(t.n)) ? 0.97 : 0.86;
};
// 심법이 피는 때는 쌓이는 내공으로 드러난다
AW.breath = function (a, s) {
  const b = AW.bloom(a.def);
  return b === 'late' ? (s >= 12 ? 1.25 : s >= 9 ? 1.08 : 0.92) : b === 'early' ? (s >= 12 ? 0.94 : 1.06) : 1;
};

// ---------- 한 우물 ----------
// 기초 무공을 대성한 뒤에도 그것만 주력으로 닦으면 드물게 등급의 벽을 넘는다. 넘을 수 있는 벽은 둘까지다
AW.well = a => (a && a.well && a.well.up) || 0;
AW.gi = a => Math.min(3, Math.max(0, GRADES.indexOf(a.def.g)) + AW.well(a));
AW.grade = a => Math.max(GRADES.indexOf(a.def.g), AW.well(a) ? AW.gi(a) : 0);
AW.year = function (P) {
  const i = I(), m = i.mainArt(P);
  if (!m || m.lock || P.flags.retired || GRADES.indexOf(m.def.g) > 1 || i.s12(m) < 12) return;
  const w = m.well || (m.well = { y: 0, up: 0 }); w.y++;
  if (w.up >= 2 || w.y < 20 + 12 * w.up) return;
  if (P.R() >= 0.01 * clamp(((P.apt && P.apt.오성) || 50) / 50, 0.5, 1.8)) return;
  w.up++;
  i.say(P, w.up === 1
    ? `「${m.def.n}」만 붙들고 산 세월이 길었다. 오늘 새벽, 늘 하던 첫 동작에서 군더더기가 사라졌다. 남들이 기초라고 부르는 수로 이름난 무공을 받아 낼 수 있게 되었다.`
    : `「${m.def.n}」${i.J(m.def.n, '을를').slice(-1)} 펼치는 데 이제 정해진 순서가 없다. 누구나 아는 동작인데 누구도 막는 법을 모른다.`, 'big');
  P.events.push(`${P.age}세에 「${m.def.n}」 하나를 닦아 새 경지를 열었다`);
};

// ---------- 말 ----------
AW.tierWord = function (d) {
  if (!d || d.g === '신공') return '';
  return [`${d.g} 가운데서는 수수한 편이다`, `${d.g} 무공으로 모자람도 넘침도 없다`, `${d.g} 가운데서도 손꼽힌다`][AW.tier(d)];
};
AW.bloomWord = function (d) {
  const h = d && d.k === '심법';
  return { early: h ? '처음에는 기운이 금세 불어난다. 깊어질수록 더디다' : '몇 성만 익혀도 사납다. 그 대신 끝까지 가도 크게 달라지지 않는다', late: h ? '오래도록 표가 나지 않는다. 끝까지 닦은 사람만 그 깊이를 안다' : '익히는 동안은 어설퍼 보인다. 대성하면 전혀 다른 무공이 된다' }[AW.bloom(d)] || '';
};
AW.learnLine = function (d) {
  const t = AW.tier(d), l = [d.g !== '신공' && t !== 1 ? AW.tierWord(d) + '.' : '', AW.bloomWord(d) ? AW.bloomWord(d) + '.' : ''].filter(Boolean);
  return l.join(' ');
};
})(typeof window !== 'undefined' ? window : globalThis);
