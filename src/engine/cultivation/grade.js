// 34단계(docs/phases/p34-trait-grades.md): 특성의 등급(하·중·상·극)과 더함·곱함.
// - 종류(t.gk, src/data/cultivation/traits_grade.js): fixed 타고남(태어날 때 등급을 굴리고 오르지 않음) · grow 자람(하에서 극까지) · one 하나뿐 · state 지난 일
//   해로운 특성의 등급은 심한 정도다(버티면 내려간다, src/engine/events/depth.js traitStages)
// - 등급은 P.tst[이름].lv에 둔다(1 하 · 2 중 · 3 상 · 4 극). 데이터의 수치는 중 기준이고, 등급 계수 K가 더함과 곱함의 1을 넘는 몫에 곱해진다(life.js fxOne)
// - 더함·곱함: fx.add{대상: n}, fx.mult{대상: ×}. 곱함끼리는 더해 묶는다: (바탕 + Σ더함) × (1 + Σ(곱함 − 1)), 바닥 ×0.05
// - 자질은 두 겹이다. P.aptR 실제 값(위가 열림, 스탯이 자라는 끝을 정한다), P.apt 체감 값(판정·확률·말씨가 읽는 값, 120을 넘으면 로그로 눌린다)
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const GR = LIFE.TG = {};
const NAMES = GR.NAMES = ['하', '중', '상', '극'];
const K = GR.K = [0.35, 1, 2, 3.5];
// 등급 곡선은 계열마다 다르다(2026-12-23 사용자: 비슷한 계열끼리만 배율을 나누고, 다 똑같이 하지 말 것). 계열은 src/data/cultivation/traits_grade.js가 효과 열쇠로 붙인다(t.gc)
//  무공 재능: 무위에 곧바로 곱해지는 그 갈래의 힘. 극은 한 시대의 천재여서 가장 가파르다(도재 하 ×1.05 · 극 ×1.53)
//  경지·수련: 내공·깨달음·수련 속도. 해마다 쌓여 경지를 밀므로 칸 사이를 좁힌다(극이 가파르면 마흔에 경지가 둘씩 뛴다)
//  타고난 바탕: 자질·바탕 상한·세부에 얹히는 몸과 머리와 얼굴의 결. 무공 재능보다 조금 완만하다
//  판정·생업: 판정 한 번에 더하는 값과 생업 배율. 극이 너무 크면 판정이 늘 성공해 무의미해진다
//  성정·버릇: 몸에 밴 성격. 깊어져도 사람이 바뀌지는 않으므로 가장 완만하다
//  흠: 심한 정도. 극의 흠이 세 배 반이면 한 가지로 생이 끝나므로 두 배에서 멈춘다
// 2026-12-23 사용자: 「배율 차이가 너무 작다, 유의미하지 않다」. 칸 사이를 넓혔다(하는 중의 절반 아래, 극은 중의 서너 배)
GR.CURVE = {
  art: { w: '무공 재능', k: [0.4, 1, 2.2, 4.2] },
  axis: { w: '경지·수련', k: [0.5, 1, 1.8, 2.8] },
  body: { w: '타고난 바탕(몸·머리·얼굴)', k: [0.4, 1, 2, 3.6] },
  knack: { w: '판정·생업', k: [0.5, 1, 1.8, 2.8] },
  temper: { w: '성정·버릇', k: [0.5, 1, 1.6, 2.4] },
  flaw: { w: '흠', k: [0.5, 1, 1.7, 2.6] },
};
GR.curve = t => { if (!t.gc && G.TRAIT_FAMILY) t.gc = G.TRAIT_FAMILY(t); return GR.CURVE[t.gc] || GR.CURVE.art; }; // 늦게 실리는 특성 묶음도 처음 쓸 때 계열을 붙인다
const APT = GR.APT = ['근골', '오성', '심성', '기연', '풍모'];

// ---------- 종류 ----------
GR.kind = t => !t ? 'one' : t.gk || (t.tier === '후천' || t.c === '후천' ? 'grow' : ['극품', '천품', '신품'].includes(t.tier) ? 'one' : 'fixed');
GR.graded = t => { const k = GR.kind(t); return k === 'fixed' || k === 'grow'; };
GR.KIND_WORD = { fixed: '타고남', grow: '자람', one: '하나뿐', state: '지난 일' };

// ---------- 등급 ----------
const st = (P, n) => { const m = P.tst || (P.tst = {}); return m[n] || (m[n] = { lv: 1, xp: 0 }); };
GR.lv = (P, t) => (GR.graded(t) ? Math.max(1, Math.min(4, ((P.tst || {})[t.n] || {}).lv || 1)) : 0);
GR.name = (P, t) => { const l = GR.lv(P, t); return l ? NAMES[l - 1] : ''; };
// 결(q, 0~1): 같은 등급 안의 개인차(2026-12-23 사용자: 같은 등급이라도 미세한 차이). 태어나거나 붙을 때 굴려 P.tst[이름].q에 두고 등급이 올라도 그대로 간다
//  등급이 있는 것은 ±25%(하 0.3~0.5 · 중 0.75~1.25 · 상 1.65~2.75 · 극 3.15~5.25배 — 칸끼리 겹치지 않는다), 하나뿐인 것은 ±12%, 지난 일은 결이 없다
//  예전 기록처럼 q가 없으면 사람 씨앗과 이름으로 정해(같은 사람은 늘 같은 결) 적어 둔다
const hashQ = (P, n) => { let h = 2166136261 ^ ((P.seed | 0) >>> 0); for (let i = 0; i < n.length; i++) h = Math.imul(h ^ n.charCodeAt(i), 16777619); return ((h >>> 0) % 10007) / 10006; };
GR.q = (P, t) => { const r = (P.tst || (P.tst = {}))[t.n] || (P.tst[t.n] = { lv: GR.graded(t) ? 1 : 0, xp: 0 }); if (typeof r.q !== 'number') r.q = hashQ(P, t.n); return r.q; };
GR.QW = { grow: 0.25, fixed: 0.25, one: 0.12, state: 0 };
GR.qMul = (P, t) => { const w = GR.QW[GR.kind(t)] || 0; return w ? 1 + w * (2 * GR.q(P, t) - 1) : 1; };
GR.factor = (P, t) => { const l = GR.lv(P, t), qm = GR.qMul(P, t); if (l) return GR.curve(t).k[l - 1] * qm; return (t.good === 0 && ((P.tst || {})[t.n] || {}).adapted ? 0.5 : 1) * qm; }; // 등급 없는 흠(외팔 등)은 몸에 익으면 반
GR.set = function (P, t, lv) {
  if (!GR.graded(t)) return;
  const r = st(P, t.n), before = r.lv || 1;
  r.lv = Math.max(1, Math.min(4, lv | 0));
  if (r.lv !== before) { P._bdC = null; GR.refreshApt(P); }
};
// 태어날 때 굴리는 등급. 범품은 하가 많고, 하품 이상은 조금 더 고르다. 시작 설정에서 고른 등급(custom.tg{id|이름: 1~4})이 있으면 그것을 쓴다
const BORN_DIST = { 범품: [0.6, 0.28, 0.1, 0.02], _: [0.45, 0.33, 0.17, 0.05] };
GR.roll = function (P, t) {
  const d = BORN_DIST[t.tier] || BORN_DIST._, r = P.R(); let a = 0;
  for (let i = 0; i < 4; i++) { a += d[i]; if (r < a) return i + 1; }
  return 1;
};
GR.birth = function (P, want, wq) {
  want = want || {};
  for (const t of P.traits) {
    if (!GR.graded(t)) continue;
    const w = want[t.id] ?? want[t.n];
    st(P, t.n).lv = Number.isFinite(+w) && +w >= 1 ? Math.min(4, +w | 0) : GR.roll(P, t);
    st(P, t.n).born = 1;
  }
  // 결: 시작 설정에서 고른 결(custom.tq{id|이름: 0~1})이 있으면 그것을, 없으면 굴린다
  wq = wq || {};
  for (const t of P.traits) { if (!GR.QW[GR.kind(t)]) continue; const q = wq[t.id] ?? wq[t.n]; st(P, t.n).q = Number.isFinite(+q) && q !== '' ? Math.max(0, Math.min(1, +q)) : P.R(); }
};
// 살면서 붙을 때: 이로운 것은 하에서, 해로운 것은 중에서 시작한다(이겨 낼수록 내려간다)
GR.onGain = function (P, t) {
  if (!GR.graded(t)) return;
  const r = st(P, t.n); r.lv = t.good === 0 || (P.age || 0) >= 15 ? 2 : 1; r.xp = 0; r.q = P.R(); // 어른이 몸으로 겪어 얻은 것은 중(예전 Ⅰ의 값), 아이가 얻은 것은 하에서 자란다. 모두 하로 시작하자 노년 생존이 288생 중 67에서 48로 줄었다
  if (P._ruleGain) (P.flags.ruleGain || (P.flags.ruleGain = [])).push(P.age);
};
// 이력 특성은 덜 붙게: 해마다 조건을 보고 붙는 것(acqYear·traitfx·marks)만 센다. 이야기가 주는 처지·흠은 막지 않는다
GR.allowGain = function (P, t) {
  if (!P._ruleGain || !GR.graded(t)) return true;
  const l = (P.flags.ruleGain || []).filter(a => a > P.age - 10);
  return l.length < (P.age < 15 ? 1 : 2);
};

// ---------- 더함·곱함 ----------
const BODY = new Set(['힘', '속도', '맷집']);
GR.am = function (P, keys) {
  let a = 0, m = 0;
  for (const t of P.traits || []) {
    const fx = t.fx; if (!fx || !(fx.add || fx.mult || fx.stat)) continue;
    const ad = fx.add && LIFE.fxOf(P, t, 'add'), mu = fx.mult && LIFE.fxOf(P, t, 'mult'), sv = fx.stat && LIFE.fxOf(P, t, 'stat');
    for (const k of keys) {
      if (ad && typeof ad[k] === 'number') a += ad[k];
      if (sv && typeof sv[k] === 'number' && APT.includes(k)) a += sv[k]; // 예전 fx.stat{자질}은 더함으로 읽는다
      if (mu && typeof mu[k] === 'number') m += mu[k] - 1;
    }
  }
  return { a, m: Math.max(0.05, 1 + m) };
};
GR.statAM = (P, s, br) => GR.am(P, [s, br, ...(BODY.has(br) ? ['몸'] : [])]);
GR.bdAM = (P, k, g) => GR.am(P, [k, '세부:' + g, '세부']);
// 체감 값: 120까지는 그대로, 넘으면 두 배마다 +30(경국지색 오만 → 약 380). 판정·확률이 터지지 않게
const felt = v => v <= 120 ? v : 120 + 30 * Math.log2(v / 120);
GR.felt = felt;
// 자질: 굴린 값(raw)은 그대로 두고 특성 몫만 다시 얹는다. 다른 코드가 P.apt를 깎거나 올리면(흉, 영약) 그 몫은 raw로 들어간다
GR.refreshApt = function (P) {
  if (!P.apt) return;
  const d = P._aptD || (P._aptD = {}), R = P.aptR || (P.aptR = {});
  for (const k of APT) {
    const raw = (P.apt[k] ?? 50) - (d[k] || 0), am = GR.am(P, [k]);
    const real = Math.max(5, (raw + am.a) * am.m), f = felt(real);
    R[k] = real; d[k] = f - raw; P.apt[k] = f;
  }
};
GR.raw = (P, k) => (P.apt[k] ?? 50) - ((P._aptD || {})[k] || 0);
// 굴린 값(raw)을 바꾼다: 영약·집안의 정성·흉. hi는 굴린 값의 윗선(이미 넘었으면 깎지 않는다), lo는 바닥
LIFE.aptBump = function (P, k, v, hi = Infinity, lo = 5) {
  if (!P.apt || !(k in P.apt)) return;
  const raw = GR.raw(P, k), nr = Math.max(lo, v > 0 ? (raw >= hi ? raw : Math.min(hi, raw + v)) : raw + v);
  P.apt[k] += nr - raw; GR.refreshApt(P);
};
// 무공 갈래의 위력(무위의 무학 몫). k '권·장·각'처럼 여럿을 묶어 적을 수 있다
GR.artPow = function (P, kind) {
  if (!kind) return 1;
  let m = 0;
  for (const t of P.traits || []) { if (!(t.fx || {}).artPow) continue; const v = LIFE.fxOf(P, t, 'artPow'); for (const [k, x] of Object.entries(v || {})) if (k === kind || k === '모두' || k.split('·').includes(kind)) m += x - 1; }
  return Math.max(0.05, 1 + m);
};

// ---------- 품(品) 10단계 ----------
// 2026-12-23 사용자: 범·하·중·상·극·절·천·신 대신 일반·최하·하·중하·중·중상·상·최상·극상·천상. 좋은 것·흠·양날 모두 같은 사다리.
// 품은 그 사람에게 붙은 특성의 실제 효과(등급 × 결을 거친 값)로 매긴다. 그래서 도재(하)가 중하급, 도재(중)이 중급이거나 중상급일 수 있다
// 효과마다 무게가 다르다: 측정(docs/phases/p34-trait-grades.md 10절)에서 무위·판정을 움직이는 정도로 「삶에 드러나는 크기」 점수를 매긴다
const PUM = GR.PUM = ['일반', '최하', '하', '중하', '중', '중상', '상', '최상', '극상', '천상'];
GR.pumWord = i => (i <= 0 ? '일반' : PUM[i] + '급');
const lnw = (m, w) => (typeof m === 'number' && m > 0 ? w * Math.log(m) : 0);
const ADDW = { 근골: 38, 오성: 30, 심성: 18, 기연: 15, 풍모: 12, 세부: 45 };
const MULW = Object.assign({ 몸: 40, 힘: 15, 속도: 14, 맷집: 12, 기술: 18, 지능: 10, 마음: 10, 세부: 45 }, ADDW);
const tw = k => MULW[k] ?? (/^세부:/.test(k) ? 10 : LIFE.STAT_BRANCH && LIFE.STAT_BRANCH[k] ? 6 : 3);
const mulOfV = v => (typeof v === 'number' ? v : v && typeof v === 'object' ? v.mul ?? (v.gain && v.gain.mul) ?? 1 : 1);
const each = (v, f) => (Array.isArray(v) ? v.forEach(f) : v != null && f(v));
// 한 특성 효과(등급을 거친 값)의 이득(pos)과 손해(neg)
GR.weigh = function (fx) {
  let pos = 0, neg = 0;
  const put = x => { if (x > 0) pos += x; else neg -= x; };
  for (const [key, v] of Object.entries(fx || {})) {
    if (v == null) continue;
    switch (key) {
      case 'artPow': for (const [k, m] of Object.entries(v)) put(lnw(m, k === '모두' ? 60 : 40)); break;
      case 'artTrain': each(v, a => put(lnw(a.mul, 20))); break;
      case 'mastery': for (const n of Object.values(v)) put(3 * n); break;
      case 'mult': for (const [k, m] of Object.entries(v)) put(lnw(m, tw(k))); break;
      case 'add': case 'stat': for (const [k, n] of Object.entries(v)) if (typeof n === 'number' && (key === 'add' || ADDW[k])) put(Math.sign(n) * tw(k) * Math.log(1 + Math.abs(n) / (k === '세부' ? 60 : 50))); break;
      case 'bd': for (const n of Object.values(v)) if (typeof n === 'number') put(Math.sign(n) * 3 * Math.log(1 + Math.abs(n) / 60)); break;
      case 'bdg': for (const [k, m] of Object.entries(v)) put(lnw(m, k === '모두' ? 24 : ['힘', '속도', '맷집', '기술', '기', '지능', '마음'].includes(k) ? 8 : 3)); break;
      case 'bdcap': for (const n of Object.values(v)) put(0.1 * n); break;
      case 'cap': for (const n of Object.values(v)) if (typeof n === 'number') put(0.08 * n); break;
      case 'grow': for (const [k, g] of Object.entries(v)) put(lnw(mulOfV(g), k === '몸' ? 15 : 5)); break;
      case 'check': for (const [k, n] of Object.entries(v)) if (typeof n === 'number') put(n * (/싸움|비무|부상|도주/.test(k) || k.split('·').some(z => FIGHT_KIND.has(z)) ? 0.5 : 0.25)); break; // 병기 열쇠(검·도…)는 그 병기로 싸울 때 싸움 힘에 든다
      case 'train': put(lnw(mulOfV(v), 60)); break;
      case 'enlight': put(lnw(mulOfV(v), 50)); break;
      case 'ng': for (const [k, g] of Object.entries(v)) put(lnw(mulOfV(g), k === '모두' ? 45 : 15)); break;
      case 'real': put(lnw(mulOfV(v), 15)); break;
      case 'flow': put(lnw(mulOfV(v.grow || v), 20)); break;
      case 'flowMul': put(lnw(v, 30)); break;
      case 'curve': put(10); break;
      case 'ww': put(lnw(mulOfV(v), 100)); break;
      case 'inner': case 'outer': each(v, a => put(lnw(mulOfV(a), 40))); break;
      case 'capa': put(lnw(mulOfV(v), 20)); break;
      case 'resolve': if (typeof v === 'number') put(0.3 * v); break;
      case 'life': if (typeof v === 'number') put(1.2 * v); break;
      case 'deviate': put(-lnw(mulOfV(v), 20)); break;
      case 'career': for (const g of Object.values(v)) put(lnw(mulOfV(g), 8)); break;
      case 'bond': if (typeof v.rate === 'number') put(lnw(v.rate, 5)); if (typeof v.start === 'number') put(0.2 * v.start); break;
      case 'pace': case 'breath': case 'sungPlus': if (typeof v === 'number') put(3 * v); break;
      case 'immune': put(5 * (Array.isArray(v) ? v.length : 1)); break;
      case 'special': case 'prodigy': put(5); break;
      case 'mul': for (const m of Object.values(v)) if (typeof m === 'number' && m > 0) pos += 5 * Math.abs(Math.log(m)); break; // 이름 붙은 배율은 방향이 제각각이다: 크기만 센다
      case 'ban': neg += 6 * (Array.isArray(v) ? v.length : 1); break;
      case 'death': neg += 8; break;
      case 'fiber': if (typeof v === 'number') pos += 0.1 * Math.abs(v); break;
    }
  }
  return { pos, neg };
};
// 점수 → 품. 칸마다 1.5배. 보통 결의 도재 중이 중급과 중상급의 경계에 오도록 맞췄다(하는 하·중하, 상은 상, 극은 최상·극상)
const PUM_AT = GR.PUM_AT = [0, 3.7, 5.6, 8.4, 12.7, 19, 28.5, 43, 64, 96];
GR.pumOfScore = s => { let i = 0; while (i < 9 && s >= PUM_AT[i + 1]) i++; return i; };
// 손으로 매긴 바탕 품(src/data/cultivation/traits_more.js TRAIT_GRADE): 하나뿐인 몸·운명은 수치로 다 잡히지 않는 몫(남이 탐냄·불침·특별한 일)이 있어 이 칸 아래로는 내려가지 않는다
const FIGHT_KIND = new Set(['검', '도', '창', '봉', '권', '장', '각', '지', '조', '편', '암기', '곤', '지법']);
const HAND = { 범품: 0, 하품: 3, 중품: 4, 상품: 5, 극품: 6, 절품: 7, 천품: 8, 신품: 9, '가벼운 흠': 2, '무거운 흠': 4, 천형: 7 };
GR.pumScore = function (P, t) {
  const fx = {}; for (const k of Object.keys(t.fx || {})) fx[k] = P ? LIFE.fxOf(P, t, k) : t.fx[k];
  const { pos, neg } = GR.weigh(fx);
  // 흠의 「좋아 보이는」 수치는 대개 나쁜 일의 다른 얼굴이다(오만: 적이 잘 생김, 잔혹: 위협이 먹힘). 흠은 크기를 심한 정도로 본다
  return t.good === 0 ? neg + 0.5 * pos : t.good === 2 ? Math.max(pos, neg) : pos - 0.6 * neg;
};
const SHIFT = [-2, 0, 1, 2];
GR.pum = function (P, t) {
  if (!t) return 0;
  const k = GR.kind(t), hand = HAND[(G.TRAIT_GRADE || {})[t.n]] ?? (k === 'one' ? HAND[t.tier] ?? 0 : 0);
  const raw = GR.weigh(t.fx), lv = P ? GR.lv(P, t) : 2;
  let i;
  // 수치로 잡히지 않는 특성(나이 구간·특별한 일만 있는 것): 손으로 매긴 품에서 등급만큼 옮긴다
  if (raw.pos + raw.neg < 1) i = GR.graded(t) ? Math.max(0, hand + SHIFT[lv - 1]) : hand;
  else i = Math.min(8, GR.pumOfScore(GR.pumScore(P, t))); // 천상은 하늘이 낸 몸(천무지체·천살성)만
  if (k === 'one' || k === 'state') i = Math.max(i, hand);
  return Math.max(0, Math.min(9, i));
};

// ---------- 화면 ----------
// 등급마다 다른 한 줄(src/data/cultivation/traits_grade.js TRAIT_LINE_G). 없으면 null(원래 한 줄을 쓴다)
GR.line = (P, t) => { const l = GR.lv(P, t), L = (G.TRAIT_LINE_G || {})[t.n]; return l && L ? L[l - 1] : null; };
GR.tip = (P, t) => { const k = GR.kind(t), g = GR.name(P, t); return `${GR.KIND_WORD[k]}${g ? ` · ${t.good === 0 ? '심한 정도 ' : ''}${g}` : ''}`; };
})(typeof window !== 'undefined' ? window : globalThis);
