// 읽는 눈(2026-12-03): 같은 선택지라도 누가 보느냐에 따라 짐작이 다르다.
// 숫자(확률·냥·년)는 쓰지 않는다. 느낌으로 말한다.
// 눈의 종류(겹칠 수 있다): 우둔(경계선 지능·천치…), 아이, 천기(천기를 읽음·풍수·방사·무당), 관상(사람을 꿰뚫는 눈),
// 수장(문주·채주·세력의 우두머리), 바닥(거지·도둑·고아 출신), 노강호(겪은 것이 많은 사람), 무인(높은 경지), 서생(책을 많이 본 사람).
// 또렷함(0~1): 판정 갈래의 바탕값과 눈치(foresee.js insight)에서 온다. 흐리면 짐작이 빗나가기도 한다.
// foresee.js가 LIFE.READ를 쓴다. life.js 뒤, foresee.js 앞에 불러야 한다.
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const I = () => LIFE._in;
const R = LIFE.READ = {};
const has = (P, ...ns) => (P.traits || []).some(t => ns.includes(t.n));
const pk = (P, a) => a[Math.floor(P.R() * a.length)];
const bat = w => { const s = String(w).replace(/[」』"')\s]+$/, ''); const c = s.charCodeAt(s.length - 1); return c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 !== 0; };
const jo = (w, a, b) => w + (bat(w) ? a : b);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

// ---------- 누구의 눈인가 ----------
R.lens = function (P) {
  const i = I(), f = P.member && i.facDef ? i.facDef(P.member.fid) : null;
  const og = P.origin || {}, w = LIFE.H ? LIFE.H.worldly(P) : 0;
  return {
    dim: has(P, '경계선 지능', '천치', '멍청함', '노망기'),
    kid: P.age < 14,
    fate: has(P, '천기를 읽음', '꿈이 맞음') || ['geomancer', 'fangshi', 'mudang'].includes(P.career),
    seer: has(P, '꿰뚫어 보는 눈', '관상술', '이목총명'),
    head: !!(LIFE.isHead && LIFE.isHead(P)) || !!(P.member && P.member.rank >= 4),
    street: !!(f && f.lad === 'beggar') || P.career === 'thief' || (og.tag || []).some(t => /거지|고아|떠돌이/.test(t)) || /거지|빈민|떠돌이/.test(og.n || ''),
    vet: has(P, '노강호', '늙은 여우', '강호 견문', '천하를 본 눈') || w >= 42 || P.age >= 55,
    warrior: P.realm >= 3,
    scholar: has(P, '박학', '책을 가까이함', '과목불망') || P.career === 'scholar',
    w,
  };
};
// ---------- 겪은 만큼 보인다(2026-12-09) ----------
// 사용자: "경지도 낮고 뭐 아는 것도 없는데 벌써부터 다 뜸". 눈치(insight)만으로는 보통 사람도 결과까지 훤히 읽었다.
// 앞일을 읽는 깊이의 상한을 경지·실전·살아온 경험·그 일의 솜씨·같은 일을 몇 번 겪었나로 정한다.
// 상한 0.14 아래는 아무 짐작도 없다, 0.36 아래는 될까 말까의 막연한 느낌만, 0.6 아래는 얻고 잃을 것까지 '것 같다', 그 위로 단정.
// 열네 살 아래 아이는 대개 아무것도 모른다. 삼류 젊은이는 막연한 느낌, 이류는 짐작, 일류 이상이나 한 우물을 판 사람은 단정한다.
const DEP_REALM = [0, 0.06, 0.14, 0.24, 0.34, 0.42, 0.5, 0.56, 0.6];
const FT_REALM = [0, 0.12, 0.24, 0.36, 0.46, 0.54, 0.6, 0.64, 0.68];
const expertOf = (P, st) => { if (!st || !P.st || !(st in P.st) || P.age < 14) return 0; return clamp((I().baseOf(P, st) - 110) / 90, 0, 1); };
// 같은 갈래의 일을 몇 번 앞에 두어 보았나(한 질문에 한 번만 센다)
R.famTick = function (P, key, at) { const f = P.fam || (P.fam = {}); if (P._famAt === at + key) return; P._famAt = at + key; f[key] = Math.min(99, (f[key] || 0) + 1); };
R.depth = function (P, st, L) {
  L = L || R.lens(P);
  const w = LIFE.H ? LIFE.H.worldly(P) : clamp(P.age - 12, 0, 40);
  let d = 0.04 + DEP_REALM[P.realm || 0] + Math.min(P.real || 0, 1000) / 1000 * 0.18 + clamp(w / 60, 0, 1) * 0.22
    + expertOf(P, st) * 0.18 + Math.min(10, (P.fam || {})[st || '일'] || 0) / 10 * 0.15;
  if (L.vet) d += 0.1; if (L.fate || L.seer) d += 0.06; if (L.head) d += 0.05; if (L.scholar && /학식|지략|의술|이해/.test(st || '')) d += 0.05;
  if (L.kid) d = Math.min(d, P.age < 10 ? 0.1 : 0.2); if (L.dim) d = Math.min(d, 0.3);
  return clamp(d, 0, 1);
};
// 싸움 상대를 읽는 깊이: 경지와 칼을 섞어 본 횟수가 거의 전부다
R.fightDepth = function (P, L) {
  L = L || R.lens(P);
  let d = 0.1 + FT_REALM[P.realm || 0] + Math.min(P.real || 0, 1000) / 1000 * 0.35 + expertOf(P, '수읽기') * 0.1 + (L.vet ? 0.08 : 0);
  if (L.kid) d = Math.min(d, 0.2); if (L.dim) d = Math.min(d, 0.3);
  return clamp(d, 0, 1);
};
// 또렷함: 0이면 아무것도 모른다, 1이면 훤히 본다. 눈치가 밝아도 겪은 만큼(R.depth)만 본다
R.clarity = function (P, st, L) {
  L = L || R.lens(P);
  const v = LIFE.V && LIFE.V.insight ? LIFE.V.insight(P, st) : 60;
  let k = (v - 35) / 75;
  if (L.vet) k += 0.08; if (L.fate) k += 0.06;
  if (L.dim) k = Math.min(k, 0.32); if (L.kid) k = Math.min(k, 0.42);
  return clamp(Math.min(k + (P.R() - 0.5) * 0.12, R.depth(P, st, L) + (P.R() - 0.5) * 0.06), 0, 1);
};
// 흐린 눈은 빗나간다: 실제 확률에 흔들림을 섞는다. 우둔한 눈은 좋게 보는 쪽으로 기운다
R.seen = function (P, p, k, L) {
  const wob = (P.R() + P.R() - 1) * (1 - k) * 0.55;
  return clamp(p + wob + (L && L.dim ? 0.12 : 0) + (L && L.kid ? 0.06 : 0), 0, 1);
};

// ---------- 말끝: 또렷함에 따라 단정하는 정도가 달라진다 ----------
// a는 'ㄹ'로 끝나는 꾸밈꼴(잘될 / 다칠 / 이름이 날)
const HEDGE = {
  0: [a => `${a}지 어떨지 모르겠다`, a => `${a}지 감이 오지 않는다`],
  1: [a => `${a}지도 모르겠다`, a => `어쩌면 ${a}지도 모른다`, a => `${a} 수도 있겠다`, a => `${a}지도?`, a => `혹시 ${a}지도 모르겠다`],
  2: [a => `${a} 것 같다`, a => `${a} 듯하다`, a => `아무래도 ${a} 것 같다`, a => `${a} 성싶다`, a => `${a} 것으로 보인다`],
  3: [a => `${a} 것이다`, a => `${a} 공산이 크다`, a => `십중팔구 ${a} 것이다`, a => `아마 ${a} 거다`],
  4: [a => `${a} 것이 틀림없다`, a => `${a} 것이 분명하다`, a => `틀림없이 ${a} 것이다`, a => `보나 마나 ${a} 것이다`],
};
const HEDGE_L = {
  dim: { 1: [a => `음… ${a}지도`, a => `${a}지도 모르겠다`], 2: [a => `${a} 것 같다`, a => `그냥 ${a} 것 같다`, a => `왠지 ${a} 것 같다`], 3: [a => `${a} 것 같다!`] },
  kid: { 1: [a => `${a}지도 몰라`], 2: [a => `${a} 것 같다`, a => `왠지 ${a} 것 같다`] },
  vet: { 2: [a => `이런 일은 대개 ${a} 것이다`, a => `겪어 본 바로는 ${a} 것 같다`], 3: [a => `이런 판은 대개 ${a} 것이다`, a => `오래 굴러 본 눈에는 ${a} 것이 보인다`] },
  fate: { 2: [a => `${a} 기색이 보인다`, a => `${a} 운이 비친다`], 3: [a => `${a} 운이다`, a => `하늘의 기운이 ${a} 쪽으로 기운다`], 4: [a => `${a} 것이 천기에 적혀 있다`] },
  head: { 3: [a => `셈해 보니 ${a} 것이다`, a => `${a} 것으로 판단된다`] },
  street: { 2: [a => `${a} 낌새가 난다`, a => `바닥 눈으로 보면 ${a} 것 같다`], 3: [a => `${a} 것이 뻔하다`] },
};
function band(k) { return k < 0.14 ? 0 : k < 0.36 ? 1 : k < 0.6 ? 2 : k < 0.86 ? 3 : 4; }
function lensKey(P, L) { if (L.dim) return 'dim'; if (L.kid) return 'kid'; /* 아이는 천기·문중 셈으로 말하지 않는다 */ const ks = ['fate', 'street', 'head', 'vet'].filter(x => L[x]); return ks.length ? pk(P, ks) : null; }
R.hedge = function (P, a, k, L, plain) {
  L = L || R.lens(P); const b = band(k), key = plain && !L.dim && !L.kid ? null : lensKey(P, L);
  const own = key && HEDGE_L[key] && HEDGE_L[key][b];
  let pool = own && P.R() < 0.55 ? own : HEDGE[b];
  // 꾸밈꼴 안에 조건·이음(…면, …고, …나)이 있으면 앞에 붙는 말(혹시·아마·틀림없이…)을 쓰지 않는다
  if (/(면|고|나|서|지만) /.test(a)) { const f = pool.filter(x => /^a => `\$\{a\}/.test(String(x))); pool = f.length ? f : HEDGE[b].filter(x => /^a => `\$\{a\}/.test(String(x))); }
  // 한 힌트 안에서 같은 말끝을 되풀이하지 않는다
  const used = L._used; if (used) { const f = pool.filter(x => !used.has(String(x))); if (!f.length) pool = HEDGE[b].filter(x => !used.has(String(x))); else pool = f; if (!pool.length) pool = HEDGE[b]; }
  const fn = pk(P, pool); if (used) used.add(String(fn));
  return fn(a);
};
// 아무것도 안 보일 때
const BLANK = {
  base: ['어떻게 될지 모르겠다', '감이 오지 않는다', '짐작이 가지 않는다', '어느 쪽으로 굴러갈지 알 수 없다', '앞일이 안개 속이다'],
  dim: ['잘 모르겠다', '머리가 복잡하다', '생각이 잘 안 난다', '뭐가 뭔지 모르겠다', '어렵다'],
  kid: ['잘 모르겠다', '어른들 일은 잘 모르겠다', '뭐가 뭔지 모르겠다'],
  fate: ['기운이 어지러워 읽히지 않는다', '천기가 흐려 보이지 않는다'],
};
R.blank = (P, L) => pk(P, BLANK[L.dim ? 'dim' : L.kid ? 'kid' : L.fate ? 'fate' : 'base']);

// ---------- 될까 말까 ----------
const CH = {
  base: [[0.86, ['어렵지 않게 될', '무난히 풀릴', '손쉽게 될']], [0.66, ['잘될', '해낼', '뜻대로 될']], [0.46, ['해볼 만할', '반반일']], [0.26, ['쉽지 않을', '버거울', '힘에 부칠']], [0, ['안 될', '무리일', '어림없을']]],
  dim: [[0.66, ['쉬울', '될']], [0.4, ['될']], [0.2, ['어려울']], [0, ['안 될']]],
  kid: [[0.66, ['될', '쉬울']], [0.35, ['어려울']], [0, ['안 될']]],
};
// 단정 / 짐작
const SURE = [[0.86, ['어렵지 않은 일이다', '눈 감고도 될 일이다', '무난히 될 일이다']], [0.66, ['될 일이다', '해낼 수 있는 일이다']], [0.46, ['해볼 만한 일이다', '될지 말지 반반이다']], [0.26, ['쉽지 않은 일이다', '버거운 일이다']], [0, ['안 될 일이다', '무리다', '어림없는 일이다']]];
const OMEN = [[0.72, [['길한 기운이 이쪽으로 기운다', '길한 기운이 이쪽으로 기우는 것 같다'], ['바람이 순하다', '바람이 순한 것 같다'], ['운이 등을 떠민다', '운이 등을 떠미는 것 같다']]], [0.45, [['기운이 반반으로 갈린다', '기운이 반반으로 갈리는 것 같다'], ['길흉이 섞여 있다', '길흉이 섞여 있는 것 같다']]], [0.22, [['흉한 기색이 어린다', '흉한 기색이 어리는 것 같다'], ['기운이 거스른다', '기운이 거스르는 것 같다']]], [0, [['흉한 기운이 짙다', '흉한 기운이 짙은 것 같다'], ['하늘이 막아선다', '하늘이 막아서는 것 같다']]]];
const bandOf = (T, p) => T.find(x => p >= x[0])[1];
R.chance = function (P, p, k, L) {
  L = L || R.lens(P);
  // 겪어 보지 못한 일은 짐작도 없다. 아이와 우둔한 사람만 가끔 막연한 느낌(때로는 틀리게)을 말한다
  if (band(k) === 0) { if ((L.dim || L.kid) && P.R() < 0.18) k = 0.2; else return ''; }
  const q = R.seen(P, p, k, L);
  if (L.fate && !L.kid && !L.dim && P.R() < 0.6) { const o = pk(P, bandOf(OMEN, q)); return band(k) >= 3 ? o[0] : o[1]; }
  if (band(k) >= 3 && !L.dim && !L.kid && (band(k) === 4 || P.R() < 0.55)) return pk(P, bandOf(SURE, q));
  return R.hedge(P, pk(P, bandOf(CH[L.dim ? 'dim' : L.kid ? 'kid' : 'base'], q)), k, L);
};

// ---------- 싸움 ----------
const FT = [
  [0.86, ['가볍게 이길', '어렵지 않게 꺾을', '손쉽게 이길'], ['내 상대가 아니다', '손속을 아껴도 되겠다', '기도가 얕다. 겁낼 상대가 아니다']],
  [0.63, ['이길 만할', '이길', '내가 한 수 위일'], ['해볼 만한 상대다', '빈틈이 보인다']],
  [0.42, ['팽팽할', '쉽게 끝나지 않을', '어느 쪽이 이길지 모를'], ['만만치 않은 상대다', '호각이다']],
  [0.22, ['밀릴', '버거울', '고전할'], ['쉽지 않은 상대다', '기도가 깊다']],
  [0, ['질', '당해 내기 어려울', '손도 못 써 볼'], ['내가 상대할 사람이 아니다', '나는 저 사람의 상대가 못 된다', '격이 다르다']],
];
const FT_DIM = [[0.6, ['이길', '약해 보일']], [0.35, ['세 보일', '아플']], [0, ['무서울', '맞을']]];
R.fight = function (P, p, per) {
  const L = R.lens(P);
  if (!per || per.know == null) return pk(P, L.dim || L.kid ? ['무섭다', '잘 모르겠다', '세 보인다'] : ['가늠할 수 없다', '기척이 읽히지 않는다', '얼마나 강한지 짐작도 가지 않는다', '깊이를 알 수 없는 상대다']);
  let k = { exact: 0.92, realm: 0.7, shown: 0.48, odd: 0.3 }[per.level] || 0.4;
  k += (I().baseOf(P, '수읽기') - 100) / 300 + (L.vet ? 0.08 : 0) + (L.warrior ? 0.05 : 0);
  if (L.dim) k = Math.min(k, 0.35); if (L.kid) k = Math.min(k, 0.4);
  // 경지 차이로 상대가 훤히 보여도(exact) 칼을 섞어 본 적이 드물면 승산까지는 못 읽는다
  k = clamp(Math.min(k + (P.R() - 0.5) * 0.1, R.fightDepth(P, L) + (per.level === 'exact' ? 0.15 : 0)), 0.05, 1);
  if (band(k) === 0) return pk(P, L.dim || L.kid ? ['무섭다', '잘 모르겠다', '세 보인다'] : ['얼마나 센지 감이 오지 않는다', '칼을 섞어 본 적이 드물어 가늠이 서지 않는다', '센지 약한지 알 수 없다']);
  const q = R.seen(P, p, k, L);
  if (per.level === 'odd' && q > 0.4) return pk(P, ['방심할 수 없다', '기척이 묘하다. 방심할 수 없을 것 같다', '보이는 게 다가 아닌 것 같다']);
  if (L.dim || L.kid) return R.hedge(P, pk(P, bandOf(FT_DIM, q)), k, L);
  let row = FT.find(x => q >= x[0]) || FT[FT.length - 1]; if (row === FT[FT.length - 1] && per.know === P.realm) row = FT[FT.length - 2]; // 「나와 비슷해 보였다. 손도 못 써 볼지도 모르겠다」가 한 글에 나란히 섰다
  // 확신이 서면 단정, 아니면 말끝을 흐린다. 높은 경지는 기도(氣度)로 말한다
  if (band(k) >= 3 && P.R() < 0.55) return pk(P, row[2]);
  return R.hedge(P, pk(P, row[1]), k, L);
};

// ---------- 얻을 것, 잃을 것 ----------
const PILL_K = { 하품: 1, 중품: 2, 상품: 3, 극품: 4, 내단: 3 };
const QI_W = ['', '내공이 조금 늘', '내공이 꽤 늘', '내공이 크게 늘', '내공이 몰라보게 늘'];
function wealthNoun(P, x, L) {
  const r = x / Math.max(1, P.wealth || 1);
  if (L.street && x >= 0.5) return x >= 20 ? '평생 만져 보지 못한 돈' : x >= 2 ? '한동안 배곯지 않을 돈' : '며칠 끼니값';
  if (L.head && x >= 50) return '살림에 보탬이 될 돈';
  if (L.dim || L.kid) return x >= 5 ? '많은 돈' : '돈';
  return x < 1 ? '푼돈' : r < 0.08 ? '용돈 정도의 돈' : r < 0.4 ? '쏠쏠한 돈' : r < 1.5 ? '목돈' : '큰돈';
}
function artClaim(P, g, L) {
  const i = I(), m = LIFE.mainArt ? LIFE.mainArt(P) : null, G0 = LIFE.GRADES || [];
  if (L.dim || L.kid) return { n: '싸우는 기술', a: '싸우는 기술을 배울' };
  if (g === '견식') return { n: '견문', a: '보는 눈이 넓어질' };
  if (!m) return { n: '무공', a: '처음으로 제대로 된 무공을 얻을' };
  const gi = g === '다음 등급' ? i.gIdx(m.def.g) + 1 : G0.indexOf(g), mi = i.gIdx(m.def.g);
  if (gi < 0) return { n: '무공', a: pk(P, ['내 무공과 잘 맞을', '내 무공에 보탬이 될']) };
  if (gi > mi) return { n: '윗길의 무공', a: pk(P, ['지금 무공보다 윗길인 무공을 얻을', '한 단계 높은 무공을 손에 넣을']) };
  if (gi === mi) return { n: '무공', a: pk(P, ['내 무공과 잘 맞을', '내 무공의 빈 곳을 메워 줄', '내 무공과 결이 맞을']) };
  return { n: '무공', a: pk(P, ['배울 거리는 많지 않을', '내 무공보다는 한 수 아래일']) };
}
function enlClaim(P, L) {
  const ax = LIFE.nextAxes ? LIFE.nextAxes(P) : null, wall = ax && !ax.ok[1] && ax.ok[0];
  if (L.dim || L.kid) return { n: '무언가', a: '뭔가 알게 될' };
  if (wall) return { n: '실마리', a: pk(P, ['벽에 막힌 것을 풀 실마리를 얻을', '막힌 벽에 금이 갈', '오래 막혀 있던 곳이 뚫릴']) };
  return { n: '깨달음', a: pk(P, ['깨달음의 실마리를 얻을', '무언가 깨칠']) };
}
const REL_N = { 벗: '벗', 스승: '스승', 제자: '제자', 의형제: '의형제', 정인: '정인', 혼약: '혼약', 배우자: '배필', '은혜 입은 이': '은혜 갚을 사람', 수하: '수하', '마음에 둔 사람': '마음 둘 사람', 은인: '은인' };
// 효과 하나를 { n: 이름, a: 꾸밈꼴 } 로. 우선순위(pri)가 높은 것만 말한다
function gainOf(P, e, L) {
  let m;
  if ((m = e.match(/^wealth\+(\d+(?:\.\d+)?)$/))) { if (+m[1] < 0.3) return null; const n = wealthNoun(P, +m[1], L); return { n, a: jo(n, '이', '가') + ' 생길', pri: +m[1] / Math.max(1, P.wealth) > 0.4 ? 3 : 1 }; }
  if (/^wealth%\+/.test(e)) return { n: '큰돈', a: '큰돈을 만질', pri: 3 };
  if ((m = e.match(/^fame\+(\d+)$/))) { if (+m[1] < 100) return null; const big = +m[1] >= 1000; return L.head ? { n: '체면', a: big ? '문파의 이름이 설' : '체면이 설', pri: 2 } : { n: big ? '큰 이름' : '이름', a: big ? '이름이 널리 날' : '이름이 조금 날', pri: big ? 3 : 1 }; }
  if ((m = e.match(/^art:(.+)$/))) return Object.assign(artClaim(P, m[1], L), { pri: 4 });
  if (/^manual:/.test(e)) return { n: '비급', a: L.dim ? '책을 얻을' : '비급을 손에 넣을', pri: 4 };
  if ((m = e.match(/^pill:([^:]+)/))) return { n: '영약', a: L.dim ? '몸에 좋은 걸 얻을' : '귀한 영약을 얻을', qi: PILL_K[m[1]] || 1, pri: 4 };
  if ((m = e.match(/^qi\+(\d+)$/))) { const y = +m[1], q = y >= 40 ? 4 : y >= 20 ? 3 : y >= 8 ? 2 : 1; return { n: '내공', a: L.dim ? '힘이 세질' : QI_W[q], pri: 4 }; }
  if ((m = e.match(/^weapon:(.+)$/))) return { n: L.dim ? '좋은 무기' : m[1], a: (L.dim ? '좋은 무기를' : jo(m[1], '을', '를')) + ' 얻을', pri: 3 };
  if ((m = e.match(/^trait:([^-].*)$/))) { const t = (G.TRAITS_ALL_BY_N || {})[m[1]]; if (t && t.good === false) return null; return { n: `「${m[1]}」`, a: L.dim ? '뭔가 달라질' : `「${m[1]}」${bat(m[1]) ? '을' : '를'} 얻을`, pri: 2 }; }
  if ((m = e.match(/^rel:([^-].*)$/))) { const n = REL_N[m[1]]; if (!n) return null; return { n, a: jo(n, '이', '가') + ' 생길', pri: 2 }; }
  if (/^rep\+/.test(e)) return { n: '신임', a: L.head ? '아랫사람들이 더 따를' : '윗선의 신임을 얻을', pri: 1 };
  if (/^(enlight|realm\+1)$/.test(e)) return Object.assign(enlClaim(P, L), { pri: 5 });
  if (/^men\+/.test(e)) return { n: '따르는 이들', a: '따르는 이가 늘', pri: 2 };
  if ((m = e.match(/^real\+(\d+)$/))) return +m[1] >= 20 ? { n: '경험', a: '싸움 경험이 쌓일', pri: 1 } : null;
  if (/^(rank|rung)\+1$/.test(e)) return { n: '자리', a: '한 자리 올라설', pri: 2 };
  if (/^epithet/.test(e)) return { n: '별호', a: '별호가 붙을', pri: 2 };
  if (/^(heal|treat)/.test(e)) return { n: '치료', a: '몸이 나을', pri: 2 };
  if (/^rumor:/.test(e)) return { n: '소문', a: '쓸 만한 소문을 들을', pri: 1 };
  if (/^skill\+/.test(e)) return { n: '솜씨', a: '솜씨가 늘', pri: 1 };
  if (/^biz\+1$/.test(e)) return { n: '밑천', a: '밑천이 하나 생길', pri: 2 };
  if (/^thread:/.test(e)) return { n: '실마리', a: '새 실마리를 잡을', pri: 1 };
  return null;
}
function lossOf(P, e, L, cost) {
  let m;
  // 고르는 순간 치르는 값(돈을 내는 선택)은 위험이 아니라 드는 값으로 말한다
  if (cost && (m = e.match(/^wealth-(\d+(?:\.\d+)?)$/))) { const x = +m[1]; if (x < 0.3) return null; const r = x / Math.max(0.3, P.wealth || 0.3); return r >= 0.8 ? '가진 돈을 거의 다 털어야 할' : r >= 0.3 ? '돈이 꽤 들' : '돈이 조금 들'; }
  if ((m = e.match(/^hurt:([^:]+)/))) return { 경상: '조금 다칠', 중상: '크게 다칠', 위중: '목숨이 위태로울' }[m[1]] || '다칠';
  if (/^death:/.test(e)) return L.dim ? '죽을' : '목숨을 잃을';
  if ((m = e.match(/^wealth-(\d+(?:\.\d+)?)$/))) { const x = +m[1]; if (x < 0.3) return null; const r = x / Math.max(1, P.wealth || 1); return r >= 0.8 ? '가진 돈을 다 날릴' : r >= 0.3 ? '돈을 꽤 잃을' : '돈을 조금 잃을'; }
  if (/^wealth%-/.test(e)) return '재산을 잃을';
  if (/^fame-/.test(e)) return L.head ? '문파의 체면이 깎일' : '이름에 흠이 갈'; if (/^infamy\+/.test(e)) return '악명이 붙을';
  if ((m = e.match(/^rel:([^-].*)$/))) return { 원수: '원수가 생길', 맞수: '맞수가 생길' }[m[1]] || null;
  if (/^rep-/.test(e)) return '윗선의 눈 밖에 날'; if (/^poison:/.test(e)) return '독에 당할';
  if ((m = e.match(/^trait:-(.+)$/))) return `「${m[1]}」${bat(m[1]) ? '을' : '를'} 잃을`;
  if ((m = e.match(/^trait:(.+)$/))) { const t = (G.TRAITS_ALL_BY_N || {})[m[1]]; return t && t.good === false ? `몸에 탈이 남을` : null; }
  if (/^men-/.test(e)) return '사람을 잃을'; if (/^bond-/.test(e)) return '사이가 멀어질';
  if ((m = e.match(/^chance:(\d+):(.+)$/))) return +m[1] >= 30 ? lossOf(P, m[2], L) : null;
  return null;
}
R.gains = function (P, list, L) {
  const out = [];
  for (const e of list || []) { let m, g;
    if ((m = e.match(/^chance:(\d+):(.+)$/))) { if (+m[1] < 30) continue; g = gainOf(P, m[2], L); if (g && +m[1] < 60) g = Object.assign({}, g, { luck: true }); }
    else g = gainOf(P, e, L);
    if (g && !out.some(x => x.n === g.n)) out.push(g); }
  return out.sort((a, b) => b.pri - a.pri);
};
R.losses = function (P, list, L, cost) { const out = []; for (const e of list || []) { const l = lossOf(P, e, L, cost); if (l && !out.includes(l)) out.push(l); } return out; };
// 얻을 것 한 덩이의 꾸밈꼴: 가장 큰 것 하나, 둘째가 이름으로 묶이면 함께
R.gainClaim = function (P, gs, eat, L) {
  if (!gs.length) return '';
  const g = gs[0];
  if (eat && g.qi) return (L.dim ? '먹으면 힘이 세질' : '먹으면 ' + QI_W[g.qi]);
  let a = g.a;
  if (g.luck) a = '운이 좋으면 ' + a;
  return a;
};
// 가진 눈에서 한 마디(늘 붙지는 않는다)
const FLAVOR = {
  vet: ['이런 꼴은 전에도 본 적이 있다.', '강호 밥을 오래 먹으면 보이는 게 있다.', '비슷한 일을 몇 번 겪었다.'],
  head: ['아랫사람들이 지켜보고 있다.', '위에 선 사람은 한 수 앞을 봐야 한다.', '문중의 일로 셈해 본다.'],
  street: ['바닥에서 굴러 본 놈은 안다.', '이런 놈들 눈빛은 익숙하다.', '배고파 본 사람은 냄새를 먼저 맡는다.'],
  fate: ['괘가 묘하게 떨어진다.', '바람의 결이 심상치 않다.', '별자리가 기울어 있다.'],
  seer: ['얼굴에 속이 비친다.', '눈빛을 보면 안다.'],
  scholar: ['책에서 읽은 일과 닮았다.', '옛 기록에 비슷한 일이 있었다.'],
};
// 맥락에 맞는 눈만 말한다: 사람을 읽는 눈은 상대가 있을 때, 서생의 눈은 글·꾀를 쓸 때
const PEOPLE = /언변|풍모|간파|관상|수읽기|싸움|설득|흥정|위압/;
R.flavor = function (P, L, ctx = {}) {
  const ok = { vet: true, fate: true, head: !!ctx.head, street: !!ctx.npc && PEOPLE.test(ctx.st || ''), seer: !!ctx.npc && PEOPLE.test(ctx.st || ''), scholar: /학식|지략|이해|의술|약초/.test(ctx.st || '') };
  const ks = Object.keys(FLAVOR).filter(k => L[k] && ok[k] && !L.dim && !L.kid);
  if (!ks.length || P.R() > 0.3) return '';
  return pk(P, FLAVOR[pk(P, ks)]);
};
// 직접 쓴 예견 문장(짐작 / 확신)을 눈에 맞게 고른다. 흐린 눈은 짐작 문장도 다 못 읽는다
R.authored = function (P, own, k, L) {
  if (!own) return '';
  const b = band(k), g = R.numFeel(P, own[0] || ''), f = R.numFeel(P, own[1] || '');
  // 확신 문장 가운데 "빼어나면 정인."처럼 말이 끊긴 것은 쓰지 않는다
  const natural = f && f.split(/\.\s*/).filter(Boolean).every(x => /(다|요|라|지|네|군)$/.test(x.trim()));
  const sure = x => x.replace(/ 것 같다$/, pk(P, [' 것이다', ' 것이 분명하다', ' 것이다'])).replace(/ 듯하다$/, ' 것이다');
  const maybe = x => x.replace(/ 것 같다$/, pk(P, ['지도 모르겠다', ' 수도 있겠다', '지도?'])).replace(/ 것이다$/, '지도 모르겠다');
  if (L.dim || L.kid) return b >= 2 && g && P.R() < 0.4 ? g : '';
  if (b >= 4) return natural ? f : g ? sure(g) : '';
  if (b === 3) return natural && (P.R() < 0.5 || !g) ? f : g ? sure(g) : '';
  if (b === 2) return g;
  return ''; // 막연한 느낌(1단)뿐인 눈에는 무엇이 어떻게 될지까지 보이지 않는다(2026-12-09)
};

// ---------- 대화 선택지의 짧은 귀띔을 눈에 맞게 ----------
// "언변", "지략. 들키면 끝이다", "한 철 수련을 쉰다. 사이가 깊어진다" 같은 고정 귀띔을 읽는 눈에 따라 짐작으로 바꾼다.
// 규칙("~해야 한다", "~이상")은 그대로 둔다
const RULE = /(해야 한다|높아야|있어야|깊어야|이상$|방식이다|각오한다|수 있다$|수도 있다$)/;
const STATW = { 언변: 1, 지략: 1, 이해: 1, 학식: 1, 의술: '학식', 정교: 1, 위압: 1, 풍모: 1, 지속: 1, 정신력: 1, 수읽기: 1, 셈: '지략', 경공: '순발', 교습: '이해', 성품: 1 };
function toAdn(v) {
  v = v.replace(/\.$/, '');
  if (!/다$/.test(v)) return null;
  if (/이다$/.test(v)) return v.replace(/이다$/, '일');
  if (/는다$/.test(v)) return v.replace(/는다$/, '을');
  const st = v.slice(0, -1), c = st.charCodeAt(st.length - 1); if (!(c >= 0xAC00 && c <= 0xD7A3)) return null;
  const j = (c - 0xAC00) % 28, base = c - j;
  if (j === 4) return st.slice(0, -1) + String.fromCharCode(base + 8); // 진다 → 질, 쉰다 → 쉴
  if (j === 0) return st.slice(0, -1) + String.fromCharCode(base + 8);  // 크다 → 클
  if (j === 8) return st;                                                // 길다 → 길
  return st + '을';                                                      // 없다 → 없을, 좋다 → 좋을
}
R.soft = function (P, h, npc) {
  if (!h || typeof h !== 'string') return h || '';
  const L = R.lens(P); L._used = new Set();
  const parts = h.split(/\.\s+|\s·\s/).filter(Boolean), out = [];
  for (let idx = 0; idx < parts.length; idx++) {
    const x = parts[idx].trim();
    if (idx === 0 && STATW[x]) { const st = STATW[x] === 1 ? x : STATW[x]; const k = R.clarity(P, st, L); const p = LIFE.V && LIFE.V.odds ? LIFE.V.odds(P, st, 50) : 0.5; const ch = R.chance(P, p, k, L); if (ch) out.push(ch); continue; }
    if (idx === 0 && x === '싸움' && npc && typeof npc === 'object' && LIFE.perceive) { const per = LIFE.perceive(P, npc); out.push(I().guessOdds(P, npc, per)); continue; }
    if (RULE.test(x)) { out.push(x); continue; }
    const k = R.clarity(P, null, L), a = toAdn(x);
    if (!a) { out.push(x); continue; }
    if (band(k) === 0) continue; // 겪어 보지 못한 일이면 아무 말도 덧붙이지 않는다
    out.push(band(k) >= 4 && P.R() < 0.6 ? x : R.hedge(P, a, k, L));
  }
  return out.join('. ').replace(/([?!])\./g, '$1');
};
R.toAdn = toAdn;

// ---------- 싸움 장면 안의 선택지 귀띔(scene.js) ----------
// 같은 싸움 선택지도 매번 다른 말로, 수읽기·경험에 따라 단정하는 정도가 다르다
const TIP = {
  read: [['버릇이 보이면 한결 나을', '몇 합 지켜보면 틈이 보일', '흘려보내며 보면 수가 읽힐'], ['저 사람 버릇부터 알아내면 좋을']],
  first: [['기습이 먹힐', '먼저 치면 기세를 잡을'], ['먼저 때리면 이길']],
  men: [['머릿수로 누를', '수하들과 에워싸면 쉬울'], ['다 같이 덤비면 이길']],
  retreat: [['몸을 빼면 체면이 깎일', '물러나면 뒷말이 남을', '지금 빠지면 겁쟁이 소리를 들을'], ['도망치면 놀림받을']],
  pushUp: [['이 기세면 끝낼', '밀어붙이면 무너질', '한 번 더 몰면 끝날'], ['계속 때리면 이길']],
  pushDn: [['밀리는 중에 몰아치면 크게 다칠', '무리하게 덤비면 칼을 맞을', '지금 덤비면 빈틈을 내줄'], ['덤비면 다칠']],
  hold: [['크게 무너지지는 않을', '버티면 틈이 날', '숨을 고르면 버텨 낼'], ['버티면 괜찮을']],
  allin: [['마음이 버텨 주면 판을 뒤집을', '목숨을 걸면 판이 뒤집힐', '물러설 곳을 지우면 길이 열릴'], ['죽을힘을 다하면 될']],
  killUp: [['들어가면 끝낼', '이 한 수면 끝날'], ['한 방이면 이길']],
  killDn: [['뒤집을 길은 이것뿐일', '이 한 수에 걸어야 할'], ['이거 말고는 없을']],
  parry: [['수를 읽어 내면 빈틈이 생길', '받아 흘리면 열린 데가 보일'], ['막으면 될']],
  qi: [['내공으로는 밀리지 않을', '내력으로 맞받으면 버틸'], ['힘으로는 안 질']],
};
const TIP_TAIL = { killUp: ['빗나가면 크게 열린다', '빗나가면 내가 위험하다'], killDn: ['빗나가면 끝이다', '빗나가면 다시는 기회가 없다'] };
R.tip = function (P, key) {
  const L = R.lens(P); L._used = new Set();
  const T = TIP[key]; if (!T) return '';
  const simple = L.dim || L.kid;
  const sh = LIFE.D && LIFE.D.sharp ? LIFE.D.sharp(P) : 100;
  let k = clamp((Math.max(sh, I().baseOf(P, '수읽기')) - 50) / 90 + (L.vet ? 0.1 : 0) + (L.warrior ? 0.08 : 0) + (P.R() - 0.5) * 0.15, 0.2, 0.92);
  if (simple) k = Math.min(k, 0.4);
  // 싸움을 겪은 만큼만 수가 보인다. 싸움이 낯선 사람은 이 수가 어떻게 될지 모른다
  k = Math.min(k, R.fightDepth(P, L) + (P.R() - 0.5) * 0.06);
  if (band(k) === 0 || (band(k) === 1 && P.R() < 0.5)) return '';
  let t = R.hedge(P, pk(P, T[simple ? 1 : 0]), k, L, true);
  if (TIP_TAIL[key] && !simple) t += (/[.?!]$/.test(t) ? ' ' : '. ') + pk(P, TIP_TAIL[key]); // '끝낼지도?.' 겹침 막기(2026-12-04 UI QA)
  return t;
};

// 손으로 쓴 문장 속 숫자를 느낌으로(30냥 → 쏠쏠한 돈, 내공 15년 → 꽤 깊은 내공, 열에 셋 → 드물다)
R.numFeel = function (P, t) {
  if (!t || !/\d|열에/.test(t)) return t;
  const L = R.lens(P), qa = y => (y < 8 ? '조금' : y < 20 ? '꽤' : y < 40 ? '크게' : '몰라보게'), qn = y => (y < 8 ? '얕은 내공' : y < 20 ? '꽤 깊은 내공' : y < 40 ? '깊은 내공' : '아주 깊은 내공');
  return t.replace(/(\d+)냥(?:\s?\d+문)?/g, (_, n) => wealthNoun(P, +n, L))
    .replace(/내공이 (?:약 )?(\d+)년 (늘|는)/g, (_, y, v) => `내공이 ${qa(+y)} ${v}`)
    .replace(/내공 (?:약 )?(\d+)년/g, (_, y) => qn(+y))
    .replace(/(\d+)년/g, '더 많이').replace(/(\d+)문/g, '푼돈')
    .replace(/열에 여덟은 된다/g, '대개 된다').replace(/열에 (하나|둘)는/g, '아주 드물게').replace(/열에 (셋|넷)이다/g, '드물다').replace(/열에 ([가-힣]+)/g, '몇몇');
};
// ---------- 화면 칸의 돈과 머릿수를 느낌으로(T19) ----------
// 정확한 액수·수는 칸에 마우스를 올리면 본다(data-tip). 사건 선택지의 값(20냥을 낸다)과 맞춰 볼 때 쓴다
R.purse = function (x) {
  if (LIFE.FINE) return (x = Math.max(0, x || 0)) <= 0 ? '한 푼도 없음' : x < 1 ? '한 냥이 못 됨' : LIFE.money(Math.floor(x)); // v4는 냥까지만 센다(2026-12-31 사용자)
  x = x || 0;
  return x < 1 ? '빈털터리' : x < 5 ? '끼니 걱정할 형편' : x < 30 ? '근근이 버틸 만큼' : x < 150 ? '넉넉지는 않다' : x < 600 ? '살 만하다' : x < 3000 ? '넉넉하다' : x < 20000 ? '부자 소리를 듣는다' : x < 100000 ? '큰 부자' : '거부';
};
R.till = function (x) { // 세력의 금고·한 해 수입: 한 사람 살림보다 큰 셈
  x = x || 0;
  return x < 10 ? '바닥났다' : x < 100 ? '빠듯하다' : x < 500 ? '한 철은 버틴다' : x < 3000 ? '넉넉하다' : x < 20000 ? '두둑하다' : '창고가 넘친다';
};
R.flow = function (x) { // 한 해 수입
  x = x || 0;
  return x <= 0 ? '들어오는 돈이 없다' : x < 50 ? '조금씩 들어온다' : x < 300 ? '먹고살 만큼 들어온다' : x < 2000 ? '쏠쏠하게 들어온다' : '크게 들어온다';
};
R.heads = function (n) {
  n = n || 0;
  return n <= 0 ? '아무도 없다' : n < 4 ? '몇 사람' : n < 8 ? '대여섯' : n < 15 ? '열 남짓' : n < 25 ? '스물 남짓' : n < 60 ? '수십' : n < 150 ? '백여 명' : n < 1000 ? '수백' : '천을 넘는다';
};
R.band = band;
R.pk = pk;
})(typeof window !== 'undefined' ? window : globalThis);
