// 34단계(docs/p34-trait-grades.md): 특성의 등급(하·중·상·극)과 더함·곱함.
// - 종류(t.gk, data/traits_grade.js): fixed 타고남(태어날 때 등급을 굴리고 오르지 않음) · grow 자람(하에서 극까지) · one 하나뿐 · state 지난 일
//   해로운 특성의 등급은 심한 정도다(버티면 내려간다, engine/depth.js traitStages)
// - 등급은 P.tst[이름].lv에 둔다(1 하 · 2 중 · 3 상 · 4 극). 데이터의 수치는 중 기준이고, 등급 계수 K가 더함과 곱함의 1을 넘는 몫에 곱해진다(life.js fxOne)
// - 더함·곱함: fx.add{대상: n}, fx.mult{대상: ×}. 곱함끼리는 더해 묶는다: (바탕 + Σ더함) × (1 + Σ(곱함 − 1)), 바닥 ×0.05
// - 자질은 두 겹이다. P.aptR 실제 값(위가 열림, 스탯이 자라는 끝을 정한다), P.apt 체감 값(판정·확률·말씨가 읽는 값, 120을 넘으면 로그로 눌린다)
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const GR = LIFE.TG = {};
const NAMES = GR.NAMES = ['하', '중', '상', '극'];
const K = GR.K = [0.35, 1, 2, 3.5];
const APT = GR.APT = ['근골', '오성', '심성', '기연', '풍모'];

// ---------- 종류 ----------
GR.kind = t => !t ? 'one' : t.gk || (t.tier === '후천' || t.c === '후천' ? 'grow' : ['극품', '천품', '신품'].includes(t.tier) ? 'one' : 'fixed');
GR.graded = t => { const k = GR.kind(t); return k === 'fixed' || k === 'grow'; };
GR.KIND_WORD = { fixed: '타고남', grow: '자람', one: '하나뿐', state: '지난 일' };

// ---------- 등급 ----------
const st = (P, n) => { const m = P.tst || (P.tst = {}); return m[n] || (m[n] = { lv: 1, xp: 0 }); };
GR.lv = (P, t) => (GR.graded(t) ? Math.max(1, Math.min(4, ((P.tst || {})[t.n] || {}).lv || 1)) : 0);
GR.name = (P, t) => { const l = GR.lv(P, t); return l ? NAMES[l - 1] : ''; };
GR.factor = (P, t) => { const l = GR.lv(P, t); if (l) return K[l - 1]; return t.good === 0 && ((P.tst || {})[t.n] || {}).adapted ? 0.5 : 1; }; // 등급 없는 흠(외팔 등)은 몸에 익으면 반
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
GR.birth = function (P, want) {
  want = want || {};
  for (const t of P.traits) {
    if (!GR.graded(t)) continue;
    const w = want[t.id] ?? want[t.n];
    st(P, t.n).lv = Number.isFinite(+w) && +w >= 1 ? Math.min(4, +w | 0) : GR.roll(P, t);
    st(P, t.n).born = 1;
  }
};
// 살면서 붙을 때: 이로운 것은 하에서, 해로운 것은 중에서 시작한다(이겨 낼수록 내려간다)
GR.onGain = function (P, t) {
  if (!GR.graded(t)) return;
  const r = st(P, t.n); r.lv = t.good === 0 || (P.age || 0) >= 15 ? 2 : 1; r.xp = 0; // 어른이 몸으로 겪어 얻은 것은 중(예전 Ⅰ의 값), 아이가 얻은 것은 하에서 자란다. 모두 하로 시작하자 노년 생존이 288생 중 67에서 48로 줄었다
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

// ---------- 화면 ----------
// 등급마다 다른 한 줄(data/traits_grade.js TRAIT_LINE_G). 없으면 null(원래 한 줄을 쓴다)
GR.line = (P, t) => { const l = GR.lv(P, t), L = (G.TRAIT_LINE_G || {})[t.n]; return l && L ? L[l - 1] : null; };
GR.tip = (P, t) => { const k = GR.kind(t), g = GR.name(P, t); return `${GR.KIND_WORD[k]}${g ? ` · ${t.good === 0 ? '심한 정도 ' : ''}${g}` : ''}`; };
})(typeof window !== 'undefined' ? window : globalThis);
