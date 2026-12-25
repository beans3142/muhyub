// NPC의 성장(2026-12-24 사용자: NPC도 플레이어처럼 전투로 싸움 경험을 쌓고 재능, 오성, 무공을 바탕으로 다 같이 성장한다).
// 규칙과 잰 값: docs/v2-growth.md. 경지의 뜻: docs/v2-realms.md. 자리별 경지: data/seat_realms.js. 검사: tools/check_growth.cjs
//
// 사람마다 내공(q)·깨달음(e)·몸(b)이 해마다 쌓이고 가장 낮은 것이 경지다. 세 축 모두 「경지 단계」 칸으로 센다(삼류 초입 3, 일류 초입 9, 절정 초입 12 … 현경 초입 21).
// 난수는 생의 씨앗·사람·해에서 뽑는다(P.R을 쓰지 않는다). 그래서 사람 하나를 더 셈해도 다른 사건의 주사위가 흔들리지 않는다.
//
// 밖에서 부르는 것
//   cell(P, n)                          지금 경지 칸. n은 인연 인물이거나 세계 인물(V2_PEOPLE·V2_PEERS의 줄)
//   year(P)                             아는 사람 모두의 한 해. 같은 해에 두 번 불러도 한 번만 자란다
//   fought(P, n, { win, gap, real })    n이 치른 싸움 하나. win은 「n이」 이겼는가, gap은 상대의 칸 − n의 칸, real은 목숨을 건 싸움인가
//   teach(P, n, 몫)  pill(P, n, 등급)    가르침과 영약. 그 일로 경지가 올랐으면 true
//   maim(P, n)                          몸을 크게 다친다
//   world(ctx, y)                       세계 인물의 한 해(v2.js의 해마다)
//   seen(P, n)                          오랜만에 마주한 사람이 어떻게 달라졌는지 한 문장. 볼 것이 없으면 ''
(function (G) {
'use strict';
const LIFE = G.LIFE; if (!LIFE) return;
const GR = LIFE.GROW = {}, I = () => LIFE._in, SR = () => G.SEAT_REALMS;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const strH = s => { let h = 2166136261; for (const ch of String(s)) h = Math.imul(h ^ ch.codePointAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; h = Math.imul(h, 3266489917); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
const HWA = 18, HYEON = 21, JEOL = 12;

// ---------- 걸음 ----------
// 보통 재질(60)의 사람이 구파의 가르침을 받으며 한창때 한 해에 딛는 걸음. 높을수록 좁다. 화경의 벽(17 위)은 세월만으로는 거의 움직이지 않는다
const STEP = [[3, 0.72], [6, 0.62], [9, 0.46], [12, 0.31], [15, 0.2], [17, 0.1], [18, 0.15], [21, 0.05]];
const stepOf = l => { for (const [top, v] of STEP) if (l < top) return v; return 0; };
// 나이. 스물 안팎이 가장 빠르고 쉰을 넘으면 더디다. 내공은 늙어도 쌓인다. 몸은 예순다섯부터 내려앉는다(화경에 든 몸은 늙음이 더디다)
const AGE = a => a < 8 ? 0.35 : a < 12 ? 0.75 : a < 28 ? 1.05 : a < 36 ? 0.95 : a < 46 ? 0.78 : a < 56 ? 0.58 : a < 66 ? 0.4 : 0.22;
// 어디서 배우는가. 구파의 정식 제자를 1로 본다
const PLACE = { nineTop: 1.025, nine: 1, clan5: 1, league: 0.97, demon: 1.14, cult: 0.98, union: 0.84, big: 0.98, assassin: 0.84, gangBig: 0.78, mid: 0.84, midClan: 0.86, guard: 0.74, small: 0.68, escort: 0.66, hao: 0.62, gang: 0.62, dojo: 0.6, bandit: 0.58 };
const SEAT = { direct: 1.1, lay: 0.74, member: 0.8, bottom: 0.55, kid: 0.9 };
const FREE = 0.46;
// 이끌어 줄 사람이 있는 높이(칸). 스승보다 높은 데는 혼자 더듬어 오른다. 작은 문파의 천재가 초절정 앞에서 멈추는 까닭이다
const GUIDE = { nineTop: 18, nine: 18, clan5: 18, league: 18, demon: 18, cult: 15, union: 15, big: 18, assassin: 14, gangBig: 14, mid: 14, midClan: 14, guard: 14, small: 11, escort: 12, hao: 11, gang: 11, dojo: 9, bandit: 9 };
const GUIDE_FREE = 8, ALONE = 0.42;
// 바탕. 60이 보통 재질이다. 축마다 보는 것이 다르다: 몸은 근골, 깨달음은 오성, 내공은 심성과 심법의 격
const apF = v => Math.pow(clamp(v, 20, 110) / 60, 1.35);
const artF = g => 0.86 + 0.055 * clamp(g || 0, 0, 5);
// 특성이 성장에 싣는 힘 [내공, 깨달음, 몸]. 이름에 든 말로 읽는다
const TRAIT = [[/천무지체/, [1.5, 1.6, 1.5]], [/검골|마왕|패왕|뇌령|천살성/, [1.15, 1.2, 1.25]], [/태음|극음|극양|화행|정정|백독/, [1.3, 1.1, 1.05]], [/금강지체|천생신력|외가의 재능/, [1, 1, 1.3]], [/절맥/, [0.6, 1.1, 0.85]],
  [/오성 천재|^천재$/, [1.05, 1.3, 1]], [/검재|도재|권재|창재|암기의 재능|독공의 재능|싸움 감각/, [1, 1.12, 1.04]], [/무골|근골/, [1, 1, 1.12]], [/근면|꾸준|끈기|집념/, [1.1, 1.08, 1.08]], [/게으|나태/, [0.8, 0.85, 0.8]], [/술고래|주색/, [0.9, 0.94, 0.94]], [/허약|병약/, [0.92, 1, 0.8]]];
const traitF = n => { const r = [1, 1, 1]; for (const t of n.traits || []) { const nm = typeof t === 'string' ? t : t && t.n; if (!nm) continue; for (const [re, v] of TRAIT) if (re.test(nm)) { r[0] *= v[0]; r[1] *= v[1]; r[2] *= v[2]; break; } } return r.map(v => clamp(v, 0.5, 1.9)); };
const isLate = n => (n.traits || []).some(t => (typeof t === 'string' ? t : t && t.n) === '대기만성');

// 경지의 문턱. 한 칸짜리 벽 앞에서는 걸음이 반으로 준다. 실전과 가르침만은 벽 앞에서도 그대로 든다
const wall = l => l >= 11 && (l % 3) >= 2 ? 0.6 : 1;
// 화경의 벽은 사람마다 두께가 다르다. 세월만으로 넘는 사람도 있고 끝내 못 넘고 초절정 극에 머무는 사람도 있다. 못 넘던 벽을 넘기는 것은 실전과 가르침이다
const breakOf = (u, apt) => (u < 0.3 ? 0.08 : 0.25 + 2 * Math.pow((u - 0.3) / 0.7, 1.5)) * clamp(apt / 62, 0.7, 1.4);
// 세 축이 함께 닿은 곳. 절정 아래에서는 내공이 막지 않는다
const joint = g => { const eb = Math.min(g.e, g.b); return eb < JEOL ? eb : Math.min(eb, Math.max(g.q, JEOL - 0.01)); };
const lowest = g => { const j = joint(g); return g.e <= j + 1e-9 ? 'e' : g.b <= j + 1e-9 ? 'b' : 'q'; };

// 이끌어 줄 사람이 없는 높이, 화경의 벽, 화경 안. 화경 안에서는 모두가 혼자이니 그 더딤은 걸음(STEP)에 들어 있다
// 큰 전쟁에서 살아 돌아온 사람은 몇 해 동안 화경 안의 걸음이 빠르다(LIFE.AW, v2/engine/afterwar.js). 화경에 드는 벽과 현경에 드는 벽에는 걸지 않는다
function aloft(l, o, a) {
  if (l >= HWA) return l < HYEON - 1 ? o.aw || 1 : 1;
  return (l >= (o.guide == null ? 17 : o.guide) ? ALONE : 1) * (l >= 17 ? (o.brk == null ? 1 : o.brk) * (a >= 66 ? 0.9 : 1) : 1);
}
// 전장에 섰던 해(wy)로부터 몇 해 안인가. 전쟁이 아직 끝나지 않았으면 아니다
const afterWar = (X, g, y) => LIFE.AW && g && g.wy != null && y > g.wy && y - g.wy <= LIFE.AW.YEARS && !LIFE.AW.on(X) ? LIFE.AW.K : 1;
// 한 해. o: { age, nur 가르침, apt, g 무공의 격, tr 특성 배율, late, cap, u 난수(tag) }
function yearOf(g, o) {
  const a = o.age, ag = o.late ? clamp(AGE(a) * (a < 30 ? 0.75 : a < 60 ? 1.6 : 1.4), 0, 1.2) : AGE(a);
  const hurt = g.hurt > 0 ? 0.45 : 1, slump = g.slump > 0 ? 0.6 : 1, drive = g.drive > 0 ? 1.35 : 1;
  const low = lowest(g), tr = o.tr || [1, 1, 1], lk = 0.65 + 0.7 * o.u('해');
  const one = (k, v, f) => { const l = g[k]; if (l >= o.cap) return; g[k] = Math.min(o.cap, l + stepOf(l) * wall(l) * aloft(l, o, a) * ag * o.nur * f * v * lk * hurt * slump * drive * (k === low ? 1.2 : 1) * (0.85 + 0.3 * o.u(k))); };
  one('e', tr[1], apF(o.apt[1]));
  one('b', tr[2], apF(o.apt[0]));
  one('q', tr[0], apF(o.apt[2] * 0.6 + o.apt[1] * 0.25 + o.apt[0] * 0.15) * artF(o.g) * (a >= 46 ? 1.5 : 1));
  if (a >= 66 && g.b < HWA) g.b -= 0.04;
  for (const k of ['hurt', 'slump', 'drive']) if (g[k] > 0) g[k]--;
  g.n = 0; // 올해 치른 싸움 수
}
// 싸움 하나가 남기는 것. 비긴 상대와 목숨을 건 싸움이 가장 크고, 한참 아래와의 싸움은 남기는 것이 없다. 한 해에 거듭될수록 덜 남는다
// o: { win, gap 상대−나, real, war, apt, cap, u }. 돌려주는 것: 이 싸움으로 다친 정도(0~3)
function battle(g, o) {
  const j = joint(g), gap = clamp(o.gap || 0, -9, 9), k = g.n = (g.n || 0) + 1;
  const near = gap <= -4 ? 0.12 : gap < -1 ? 0.55 : gap <= 3 ? 1.15 : gap <= 6 ? 0.9 : 0.6;
  let gain = (o.real ? 0.62 : 0.2) * near * (o.win ? 1.1 : 0.9) / (1 + 0.55 * (k - 1));
  // 높은 곳일수록 한 번의 싸움이 주는 것도 준다. 다만 세월의 걸음보다는 덜 줄어, 벽을 넘는 것은 결국 실전이다
  gain *= clamp(0.35 + stepOf(Math.min(j, 17.5)) * 1.4, 0.4, 1.15) * apF(o.apt[1]);
  g.e = Math.min(o.cap, g.e + gain); g.b = Math.min(o.cap, g.b + gain * 0.55 * Math.sqrt(apF(o.apt[0]))); g.q = Math.min(o.cap, g.q + gain * 0.35);
  g.w = (g.w || 0) + (o.win ? 1 : 0); g.l = (g.l || 0) + (o.win ? 0 : 1); if (o.real) g.r = (g.r || 0) + 1;
  g.src = g.src || {}; const kind = o.war ? '전쟁' : o.me ? '나' : '싸움'; g.src[kind] = (g.src[kind] || 0) + gain;
  if (o.win) return 0;
  // 진 뒤: 마음이 단단한 사람은 이를 갈고, 무른 사람은 한동안 수련이 손에 안 붙는다
  if (gap <= 1) { if (o.apt[2] >= 62 && o.u('분') < 0.5) g.drive = 2; else if (o.apt[2] < 48 && o.u('분') < 0.6) g.slump = 2; }
  if (!o.real) return 0;
  const r = o.u('상처') - Math.max(0, gap) * 0.015;
  if (r < 0.05) { hurtBody(g, 1.2 + o.u('깊이') * 1.8); return 3; }
  if (r < 0.42) { g.hurt = Math.max(g.hurt || 0, r < 0.2 ? 2 : 1); return r < 0.2 ? 2 : 1; }
  return 0;
}
function hurtBody(g, d) { g.b = Math.max(0, Math.min(g.b, joint(g) + 0.5) - d); g.hurt = 3; g.maim = (g.maim || 0) + 1; }
GR.core = { GUIDE, yearOf, battle, joint, stepOf, hurtBody, PLACE, SEAT, FREE, apF };

// ---------- 한 사람의 바탕 ----------
const tierOf = n => { if (n.seatTier && T0(n.seatTier)) return n.seatTier; const f = n.fid && I() && I().facDef(n.fid); return f && SR() ? SR().tierOf(f) : null; };
const T0 = t => PLACE[t] != null;
const rels = (n, l) => (n.rels || []).some(r => l.includes(r));
const curCell = n => (n.realm || 0) * 3 + clamp(n.stage || 0, 0, 2);
// 어디서 누구에게 배우는가
function nurture(P, n) {
  const t = tierOf(n); let v = t ? PLACE[t] : FREE;
  if (t) v *= SEAT[n.seat] || (/속가/.test(n.role || '') ? SEAT.lay : 1);
  if (n.parted) v = Math.max(FREE, v * 0.72); // 산을 내려간 사람은 배운 것으로 혼자 닦는다(v2/engine/partings.js)
  if (P && P.alive !== false && (rels(n, ['제자']) || n.mst === 'me') && P.realm > (n.realm || 0)) v = Math.max(v, 0.62 + 0.07 * P.realm) * (LIFE.T ? clamp(LIFE.T.teach(P), 0.8, 1.4) : 1);
  if (rels(n, ['맞수'])) v *= 1.12; // 이기고 싶은 사람이 있다
  return v;
}
// 어디까지 이끌어 줄 사람이 있는가. 내 제자는 내가 선 데까지다
function guideOf(P, n) { const t = tierOf(n), me = P && (rels(n, ['제자']) || n.mst === 'me') ? (P.realm || 0) * 3 + (P.stage || 0) : 0; return Math.max(t ? GUIDE[t] : GUIDE_FREE, me); }
// 재질. 만들 때 정해지지 않은 사람은 지금 경지가 나이와 배운 곳에 견주어 앞섰는지로 짐작한다. 스물다섯에 절정이면 재질이 있는 사람이다
const NORM = [[8, 0], [12, 2.6], [16, 5.3], [20, 7.4], [25, 9.3], [30, 10.7], [35, 11.9], [40, 12.8], [50, 14.2], [60, 15.1], [70, 15.6], [120, 15.6]];
const normOf = (age, nur) => { let v = 0; for (let i = 1; i < NORM.length; i++) if (age <= NORM[i][0] || i === NORM.length - 1) { const [a0, c0] = NORM[i - 1], [a1, c1] = NORM[i]; v = c0 + (c1 - c0) * clamp((age - a0) / (a1 - a0), 0, 1); break; } return v * clamp(0.32 + 0.68 * nur, 0.5, 1.15); };
GR.norm = normOf;
GR.tal = function (P, n) {
  if (n.tal != null) return n.tal;
  const age = n.age == null ? 25 : n.age, d = curCell(n) - normOf(age, nurture(P, n)), u = strH(`${P.seed}|${n.id}|${n.name}|재질`);
  return +clamp(0.74 + (age < 12 ? 0 : d * 0.085) + (u - 0.5) * 0.46, 0.3, 1.35).toFixed(3);
};
const aptOf = (P, n) => {
  if (n.apt) return [n.apt.근골, n.apt.오성, n.apt.심성];
  const m = 35 + (n.tal == null ? 0.74 : n.tal) * 32, k = `${P.seed}|${n.id}|${n.name}`;
  return ['근골', '오성', '심성'].map(x => clamp(m + (strH(k + x) + strH(x + k) - 1) * 17, 22, 105));
};
// 처음 셈하는 사람(옛 저장 파일의 사람도 같다): 지금 경지에 맞추어 세 축을 세운다. 가장 낮은 축이 지금 칸이다
function seed(g, c, u, poor) {
  const f = 0.1 + 0.8 * u('칸'), lag = c < JEOL ? (u('처짐') < 0.5 ? 'e' : 'b') : ['e', 'b', 'q'][Math.floor(u('처짐') * 3)];
  for (const k of ['q', 'e', 'b']) g[k] = c + f + (k === lag ? 0 : u('앞' + k) * 1.6);
  if (c < JEOL) g.q = Math.max(0, (c + f) * (poor ? 0.55 : 0.85) + u('내공') * 1.5);
  g.c = c; return g;
}
const rnd = (P, n, y) => tag => strH(`${P.seed}|${n.id != null ? n.id : n.v2id || n.name}|${y}|${tag}`);
function state(P, n) {
  let g = n.gr; const c = curCell(n);
  if (!g || typeof g !== 'object' || g.c == null) {
    if (n.tal == null) n.tal = GR.tal(P, n);
    g = n.gr = seed({ y: P.year, up: P.year }, c, rnd(P, n, 0), nurture(P, n) < 0.6); if (!n.gSeen) n.gSeen = [c, P.year]; return g;
  }
  if (g.hwa) return g; // 벽을 넘었고 자리를 기다린다(life.js npcLife의 seatUp)
  // 다른 사건이 경지를 바꿔 두었으면 축을 거기에 맞춘다
  if (c > g.c) { for (const k of ['e', 'b']) g[k] = Math.max(g[k], c + 0.1); if (c >= JEOL) g.q = Math.max(g.q, c + 0.1); g.c = c; g.up = P.year; }
  else if (c < g.c) { g.b = Math.min(g.b, c + 0.9); if (c >= JEOL || c === 0) g.q = Math.min(g.q, c + 0.9); g.c = c; }
  return g;
}
const capOf = (P, n) => {
  if (n.legend) return 26.99;
  let top = LIFE.realmCapOf ? LIFE.realmCapOf(P, n) : 5; if (top === 5 && (n.age || 0) >= 40) return Math.max(HWA + 0.9, curCell(n) + 0.99); // 벽을 밀어 볼 수는 있다. 넘어서려면 빈자리가 있어야 한다(settle)
  return Math.min(HYEON - 0.01, Math.max(top * 3 + 2.99, curCell(n) + 0.99)); // 현경은 설계된 절대고수만 든다
};
// 축이 닿은 곳을 그 사람의 경지로 적는다. 경지(칸이 아니라 여덟 경지)가 올랐으면 true
function settle(P, n, g, drop) {
  const c0 = g.c, r0 = n.realm || 0; let c = clamp(Math.floor(joint(g) + 1e-9), 0, 26);
  if (c >= HWA && r0 < 6 && !n.v2id) { if (!GR.seatOpen(P, n)) { c = Math.min(c, HWA - 1); } else { g.c = c; g.up = P.year; n.stage = 0; g.hwa = true; return true; } } // 화경은 자리와 함께 온다. life.js의 seatUp이 자리를 정한다
  if (!drop && c <= c0) return false;
  if (c === c0) return false;
  g.c = c; n.realm = Math.floor(c / 3); n.stage = c % 3; n.capR = n.realm; n.g = drop ? n.g : Math.max(n.g || 0, I().COMMON_GRADE[n.realm] || 0);
  if (n.shown != null && n.shown > n.realm) n.shown = n.realm;
  if (n.realm > r0) { g.up = P.year; g.why = whyOf(g); g.src = {}; return true; }
  return false;
}
const whyOf = g => { let k = '닦음', m = 0.8; for (const [x, v] of Object.entries(g.src || {})) if (v > m) { m = v; k = x; } return k; };
GR.seatOpen = (P, n) => !!(LIFE.hwaOpen && LIFE.hwaOpen(P, n));

// ---------- 나 없는 곳에서 치른 싸움 ----------
// 편이 전쟁 중이면 전선에 서고, 칼로 먹고사는 사람은 평시에도 싸운다. 사문에 있는 사람은 대개 비무다
const V2WAR = { 정: ['war1', 'war1_alt', 'kunlun_fall', 'tongguan_fall', 'sado_war', 'yangtze_front', 'dancheon', 'tianshan_raid', 'war2'], 마: ['yeolsa_war', 'potala_war', 'bingung_war', 'war1', 'war1_alt', 'tongguan_lost', 'dancheon', 'tianshan_raid', 'pursuit', 'court_intervenes', 'war2'], 사: ['sado_war', 'dancheon'] };
function warOf(ctx, fid, side, y) {
  const f = fid && ctx && ctx.F && ctx.F[fid]; if (f && f.war) return true;
  const X = ctx && ctx.v2; if (!X) return false;
  if (X._gwY !== y) { X._gwY = y; X._gw = X.fired.filter(e => e.y === y).map(e => e.id); }
  if ((V2WAR[side] || []).some(id => X._gw.includes(id))) return true;
  const u = side === '정' ? 'league' : side === '마' ? 'demon' : side === '사' ? 'sado' : null; return !!(u && ctx.F[u] && ctx.F[u].war);
}
const BLADE = /산적|수적|마적|도적|녹림|채주|두목|왈패|낭인|떠돌이|사냥꾼|살수|자객|표사|표두|국주|포쾌|포두|협객|칼잡이|호위|용병|추격|검객|도객|무뢰/;
function lived(P, n, g, y, o) {
  const age = n.age == null ? 30 : n.age; if (age < 15 || age > 72 || (n.realm || 0) < 1 || n.captive || g.hurt > 0) return;
  const f = n.fid && I().facDef(n.fid), side = n.t || (f && f.t), war = !!f && warOf(P.world, n.fid, side, y) && !n.parted, u = o.u;
  const blade = BLADE.test(`${n.role || ''} ${n.title || ''}`);
  const real = war ? (u('전') < 0.62 ? 1 + (u('전둘') < 0.4 ? 1 : 0) : 0) : u('전') < (blade ? 0.22 : f ? 0.05 : 0.04) ? 1 : 0;
  for (let i = 0; i < real; i++) {
    const gap = Math.round((u('차' + i) + u('이' + i) - 1) * 4), win = u('승' + i) < clamp(0.62 - gap * 0.09 + ((n.tal || 0.74) - 0.74) * 0.35, 0.12, 0.92);
    const w = battle(g, Object.assign({}, o, { win, gap, real: true, war, u: t => u(t + i) })); note(g, y, war ? '전쟁' : '싸움', win, w);
  }
  if (!real && n.martial !== false && u('비무') < (f ? 0.45 : 0.16)) battle(g, Object.assign({}, o, { win: u('비승') < 0.5, gap: Math.round((u('비차') - 0.5) * 5), real: false }));
}
function note(g, y, k, win, w) { if (k === '전쟁') g.wy = y; (g.log = g.log || []).push([y, k, win ? 1 : 0, w || 0]); if (g.log.length > 8) g.log.shift(); }

// ---------- 아는 사람의 한 해 ----------
const TRAINS = n => n.martial === true || (n.martial == null && (n.realm || 0) > 0) || rels(n, ['제자']);
const envOf = (P, n, y) => ({ brk: breakOf(strH(`${P.seed}|${n.id != null ? n.id : n.name}|화경의 벽`), aptOf(P, n)[1]), age: n.age == null ? 30 : n.age, nur: nurture(P, n), guide: guideOf(P, n), apt: aptOf(P, n), g: n.g, tr: traitF(n), late: isLate(n), cap: capOf(P, n), u: rnd(P, n, y) });
// 한 사람의 한 해. 경지가 올랐으면 true
GR.step = function (P, n, o = {}) {
  if (!n || n.alive === false || n.beast || n.legend) return false;
  if (n.v2id) return GR.sync(P, n);
  const g = state(P, n); if (g.y >= P.year && !o.force) return false;
  if (!TRAINS(n) || n.quitArt) { g.y = P.year; return false; }
  const yrs = clamp(P.year - g.y, 1, 6), c0 = g.c; g.y = P.year; let up = false; // 건너뛴 해가 있으면(폐관·옛 저장) 그만큼 자란다
  for (let k = yrs - 1; k >= 0; k--) {
    const e = envOf(P, n, P.year - k); e.age -= k; e.aw = afterWar(P.world && P.world.v2, g, P.year - k); if (o.nur) e.nur *= o.nur; if (o.guide) e.guide = Math.max(e.guide || 0, o.guide); if (o.cap != null) e.cap = Math.min(e.cap, o.cap);
    yearOf(g, e); lived(P, n, g, P.year - k, e);
  }
  up = settle(P, n, g, joint(g) < c0); return up;
};
GR.year = P => { const out = []; for (const n of P.bonds || []) if (GR.step(P, n)) out.push(n); return out; };
GR.fought = function (P, n, r = {}) {
  if (!n || n.beast || n.legend) return 0;
  if (n.v2id) return wFought(P, n, r);
  if (n.alive === false || !((n.realm || 0) > 0 || n.martial)) return 0;
  const g = state(P, n), e = envOf(P, n, P.year), k = g.n || 0;
  const w = battle(g, Object.assign(e, { win: !!r.win, gap: r.gap || 0, real: !!r.real, me: r.me !== false, war: !!r.war, u: rnd(P, n, `${P.year}f${k}`) }));
  if (r.real) note(g, P.year, r.war ? '전쟁' : '나', !!r.win, w);
  if (settle(P, n, g, w === 3) && !g.hwa) announce(P, n, g);
  return w;
};
// 가르침. 스승은 모자란 데를 본다: 가장 처진 축에 많이 든다
GR.teach = function (P, n, amt = 0.4, src = '가르침') {
  if (!n || n.alive === false || n.legend) return false;
  if (n.v2id) { const q = wState(P, n.v2id); if (!q) return false; const r0 = n.realm; q.d = clamp((q.d || 0) + amt * 0.4, -3, 2.9); GR.sync(P, n); return n.realm > r0; }
  const g = state(P, n), e = envOf(P, n, P.year), low = lowest(g), f = clamp(0.4 + stepOf(Math.min(joint(g), 17)) * 1.3, 0.5, 1.2);
  for (const k of ['e', 'b', 'q']) { const v = amt * f * (k === low ? 0.8 : 0.35) * apF(e.apt[k === 'e' ? 1 : k === 'b' ? 0 : 2]) * (k === 'q' ? 0.7 : 1); g[k] = Math.min(e.cap, g[k] + v); }
  g.src = g.src || {}; g.src[src] = (g.src[src] || 0) + amt;
  return settle(P, n, g) && !g.hwa;
};
// 영약은 내공을 채우고 몸을 조금 씻는다. 깨달음은 채워 주지 않는다. 같은 사람에게 거듭 주면 덜 듣는다
const PILL = [0.4, 0.7, 1.1, 1.7, 2.6, 3.6];
GR.pill = function (P, n, gi = 2) {
  if (!n || n.alive === false) return false; if (n.v2id) return GR.teach(P, n, 0.5);
  const g = state(P, n), cap = capOf(P, n), v = (PILL[clamp(gi, 0, 5)] || 1) / (1 + 0.8 * (g.pill || 0)) * clamp(1.25 - g.q / 24, 0.45, 1.2);
  g.pill = (g.pill || 0) + 1; g.q = Math.min(cap, g.q + v); g.b = Math.min(cap, g.b + v * 0.35); g.src = g.src || {}; g.src.영약 = (g.src.영약 || 0) + v;
  return settle(P, n, g) && !g.hwa;
};
GR.maim = function (P, n) { if (!n || n.v2id) return; const g = state(P, n); hurtBody(g, 1.5 + rnd(P, n, P.year)('폐') * 2.5); settle(P, n, g, true); };
// 원한을 품고 간 해들: 졌던 사람이 칼을 갈며 보낸 세월. 경지가 올랐으면 true
GR.hone = function (P, n, yrs) { const r0 = n.realm || 0; if (n.v2id) return false; GR.step(P, n); const g = state(P, n), e = envOf(P, n, P.year); for (let k = 0; k < clamp(yrs, 0, 8); k++) yearOf(g, Object.assign({}, e, { nur: e.nur * 0.45, u: rnd(P, n, `${P.year}h${k}`) })); settle(P, n, g); return (n.realm || 0) > r0; };

// ---------- 세계 인물 ----------
// 설계표가 있는 사람(V2_PEOPLE, 주연)은 설계의 칸에 이 생에서 겪은 만큼(d)을 더한다. 표가 없는 또래(V2_PEERS)는 규칙으로 자란다
let BY = null, PEER = null;
const row = id => { if (!BY) { BY = {}; PEER = new Set(); for (const p of G.V2_PEOPLE || []) BY[p.id] = BY[p.id] || p; for (const q of G.V2_PEERS || []) if (!BY[q.id]) { BY[q.id] = q; PEER.add(q.id); } } return BY[id]; };
const isLead = id => !!(LIFE.BORN && LIFE.BORN.is({ v2id: id }));
const ruled = id => !!row(id) && PEER.has(id) && !isLead(id);
const wState = (P, id) => { const X = P && P.world && P.world.v2, q = X && X.people && X.people[id]; if (!q) return null; return q.gr = q.gr || { d: 0 }; };
const design = (id, y) => { const p = row(id), V = G.V2; return PEER.has(id) ? V.peerDesign(p, y) : V.designAt(p, y); };
const topOf = {}; // 그 사람이 설계에서 끝내 닿는 칸
const designTop = id => { if (topOf[id] == null) { const p = row(id); let m = 0; for (const y of [p.born + 40, p.born + 60, (p.died || p.born + 85) - 1]) m = Math.max(m, design(id, y)); const L = (G.V2_LEADS || {})[id]; if (L && LIFE.BORN) for (const [y] of (L.arts || {}).realms || []) m = Math.max(m, design(id, y)); topOf[id] = m; } return topOf[id]; };
const wEnv = (seedN, q, p, y, side) => {
  const u = t => strH(`${seedN}|${p.id}|${y}|${t}`), f = I().facDef(p.fid), t = f && SR() ? SR().tierOf(f) : null, m = p.talent || 72;
  if (!q.apt) q.apt = ['근골', '오성', '심성'].map(x => Math.round(clamp(m * 0.92 + 5 + (strH(`${seedN}|${p.id}|${x}`) - 0.5) * 14, 25, 100)));
  return { age: y - p.born, nur: (t ? PLACE[t] : p.home ? 0.55 : FREE) * (/속가/.test(p.seat || '') ? 0.8 : /졸개|일꾼|짐꾼/.test(p.seat || '') ? 0.9 : 1), guide: t ? GUIDE[t] : 11, apt: q.apt, g: t && ['nine', 'nineTop', 'clan5', 'demon'].includes(t) ? 4 : 2, tr: [1, 1, 1], cap: HWA - 0.01, u, side };
};
// 무공을 익히지 않는 또래(비단 가게 딸)는 자라지 않는다
const noArt = p => /^없음/.test(p.art || '');
GR.world = function (ctx, y) {
  const X = ctx && ctx.v2; if (!X || !G.V2 || !G.V2.designAt) return; row('');
  for (const id in BY) {
    const p = BY[id], r = X.people[id]; if (!r || r.diedY != null || p.born > y) continue;
    const age = y - p.born; if (age < 6) continue;
    const q = r.gr = r.gr || { d: 0 }; if (q.y != null && q.y >= y) continue;
    const f = ctx.F[p.fid], side = p.side || (f && f.t) || null, war = age >= 15 && age <= 70 && warOf(ctx, p.fid, side, y), en = wEnv(X.seed, q, p, y, side);
    if (ruled(id)) {
      if (q.c == null) { q.e = q.b = q.q = 0; q.c = 0; if (age > 7) seed(q, Math.max(0, Math.min(design(id, y), 17)), t => strH(`${X.seed}|${id}|0|${t}`), false); q.up = y; }
      q.y = y; if (noArt(p)) continue;
      yearOf(q, en);
      if (age >= 15 && !(q.hurt > 0)) {
        const n = war ? (en.u('전') < (age < 22 ? 0.45 : 0.7) ? 1 : 0) + (en.u('전둘') < 0.3 ? 1 : 0) : en.u('전') < (side === '사' ? 0.14 : 0.05) ? 1 : 0;
        for (let k = 0; k < n; k++) { const gap = Math.round((en.u('차' + k) + en.u('이' + k) - 1) * 4), win = en.u('승' + k) < clamp(0.62 - gap * 0.09, 0.12, 0.9), w = battle(q, Object.assign({}, en, { win, gap, real: true, war, u: t => en.u(t + k) })); note(q, y, war ? '전쟁' : '싸움', win, w); }
        if (!n && en.u('비무') < 0.5) battle(q, Object.assign({}, en, { win: en.u('비승') < 0.5, gap: Math.round((en.u('비차') - 0.5) * 5), real: false }));
      }
      const c = Math.min(17, Math.floor(joint(q) + 1e-9)); if (c !== q.c && (c > q.c || q.hurt >= 3)) { if (Math.floor(c / 3) > Math.floor(q.c / 3)) q.up = y; q.c = c; }
      continue;
    }
    q.y = y; if (!war || en.u('전') > 0.5) continue;
    // 설계는 그 사람이 전쟁을 겪고도 그만큼 자란다고 이미 적어 두었다. 여기서는 이 생의 전선에서 유난히 잘 풀렸거나 크게 다친 몫만 더하고 뺀다
    const win = en.u('승') < 0.6, big = en.u('큰') < 0.3, v = (win ? 0.26 : -0.28) * (big ? 2.2 : 1);
    q.d = clamp((q.d || 0) + v, -3, 2); note(q, y, '전쟁', win, !win && big ? 2 : 0); if (!win && big) q.hurt = 2;
  }
};
// 그해의 칸. 지금 생의 지금 해가 아니면 설계만 본다
GR.cellOf = function (P, id, y) {
  return GR.cellAt(P && P.world && P.world.v2 && P.year === y ? P.world.v2 : null, id, y);
};
GR.cellAt = function (X, id, y) {
  const p = row(id); if (!p) return 0; const D = design(id, y), q = X ? (X.people[id] || {}).gr : null;
  if (ruled(id)) return q && q.c != null ? q.c : Math.min(17, D);
  if (!q || !q.d) return D;
  if (D >= HYEON) return Math.max(HYEON, Math.floor(D + q.d)); // 절대고수는 자리에서 내려오지 않는다
  if (D < 3) return D;
  const top = designTop(id), cap = top >= HWA ? HYEON - 1 : HWA - 1; // 설계에서 화경에 닿지 않는 사람은 초절정까지, 현경은 설계된 해에만
  return clamp(Math.floor(D + q.d + 1e-9), D >= HWA ? HWA : Math.max(1, D - 3), cap); // 넘은 벽은 뒤로 물러나지 않는다. 화경은 다쳐도 숙련만 내려간다
};
GR.cell = (P, n) => { if (!n) return 0; const id = n.v2id || (n.born != null && n.id); if (id && row(id)) return n.v2id ? Math.max(GR.cellOf(P, id, P.year), 0) : GR.cellOf(P, id, P.year); return curCell(n); };
// 내가 아는 세계 인물의 경지를 세계와 맞춘다. 경지가 올랐으면 true
GR.sync = function (P, n) {
  const id = n && n.v2id; if (!id || !row(id)) return false; const q = wState(P, id), r0 = n.realm || 0; if (!q) return false;
  const c = GR.cellOf(P, id, P.year), was = curCell(n); if (!n.gSeen) n.gSeen = [c, P.year];
  // 다른 사건이 이 사람을 끌어올렸으면 세계에도 적는다
  if (q.sc != null && was > q.sc && was > c) { if (ruled(id)) { q.e = Math.max(q.e || 0, was + 0.1); q.b = Math.max(q.b || 0, was + 0.1); q.q = Math.max(q.q || 0, was + 0.1); q.c = Math.min(17, was); } else q.d = clamp((q.d || 0) + (was - c), -3, 2); }
  const d = GR.cellOf(P, id, P.year); n.realm = Math.floor(d / 3); n.stage = d % 3; n.capR = Math.max(n.realm, 0); n.g = Math.max(n.g || 0, (I().COMMON_GRADE || [])[n.realm] || 0); q.sc = d;
  if (n.shown != null && n.shown > n.realm) n.shown = n.realm;
  return n.realm > r0;
};
function wFought(P, n, r) {
  const id = n.v2id; if (!row(id) || n.alive === false) return 0; const q = wState(P, id); if (!q) return 0;
  const p = row(id), en = wEnv(P.world.v2.seed, q, p, P.year), k = q.n || 0; en.u = t => strH(`${P.seed}|${id}|${P.year}f${k}|${t}`);
  let w = 0;
  if (ruled(id) && q.c != null) { w = battle(q, Object.assign(en, { win: !!r.win, gap: r.gap || 0, real: !!r.real, me: r.me !== false })); const c = Math.min(17, Math.floor(joint(q) + 1e-9)); if (c > q.c || w === 3) q.c = c; }
  else {
    // 설계가 있는 사람: 나와 치른 싸움은 설계에 없던 일이다. 비등하거나 위인 상대에게서 배우고, 목숨 건 싸움에 지면 뒤처진다
    q.n = k + 1; const near = (r.gap || 0) <= -4 ? 0.1 : (r.gap || 0) <= 3 ? 1 : 0.8;
    let v = (r.real ? 0.3 : 0.1) * near / (1 + 0.5 * k); if (!r.win && r.real && en.u('상처') < 0.35) { v = -0.6; w = 2; q.hurt = 2; }
    q.d = clamp((q.d || 0) + v, -3, 2);
  }
  if (r.real) note(q, P.year, '나', !!r.win, w);
  GR.sync(P, n); return w;
}

// ---------- 세계가 굴리는 이름 없는 세력의 사람(engine/worldgen.js) ----------
GR.cast = function (ctx, f, p, y, topRealm) {
  const u = t => strH(`${ctx.seed || 0}|${p.id}|${y}|${t}`), tier = SR() ? SR().tierOf(f.def || f) : null, g = p.gr = p.gr || seed({ up: y }, (p.realm || 0) * 3, t => strH(`${p.id}|${t}`), false);
  if ((p.realm || 0) > Math.floor(g.c / 3)) seed(g, p.realm * 3, t => strH(`${p.id}|${y}|${t}`), false);
  if (!p.apt) p.apt = ['근골', '오성', '심성'].map(x => 58 + Math.round(strH(p.id + x) * 24));
  const e = { age: y - p.born, nur: (tier ? PLACE[tier] : 0.7) * (p.seat === '후계' ? 1.1 : 1), guide: tier ? GUIDE[tier] : 14, apt: p.apt, g: 3, tr: [1, 1, 1], cap: Math.min(topRealm, 6) * 3 + 2.99, u };
  yearOf(g, e); if (f.war && u('전') < 0.6) battle(g, Object.assign({}, e, { win: u('승') < 0.6, gap: Math.round((u('차') - 0.5) * 5), real: true, war: true }));
  const c = Math.floor(joint(g)); if (c > g.c) { g.c = c; const r = Math.floor(c / 3); if (r > p.realm && r < 6) { p.realm = r; return true; } }
  return false;
};

// 사건이 벽을 넘겨 준 사람. 다음 경지의 첫 칸까지 성장 기록에 적는다. 화경까지이고, 현경은 설계된 절대고수뿐이다
GR.castWall = function (p, y) {
  if (!p || p.fixed || (p.realm || 0) >= 6) return false;
  const r = (p.realm || 0) + 1, u = t => strH(`${p.id}|${y}|벽${t}`), g = p.gr = p.gr || seed({ up: y }, (p.realm || 0) * 3, u, false);
  for (const k of ['e', 'b', 'q']) g[k] = Math.max(g[k] || 0, r * 3 + 0.05 + u(k) * 0.4);
  g.c = Math.max(g.c || 0, r * 3); g.up = y; g.src = g.src || {}; g.src.사건 = (g.src.사건 || 0) + 1; p.realm = r; return true;
};

// ---------- 눈에 보이는 것 ----------
// 소식으로 듣는 말. 무엇이 그를 끌어올렸는지에 따라 다르다. 경지 이름을 부르는 것은 강호의 말이라 그대로 둔다
const J = (w, p) => I().J(w, p);
const NEWS = {
  전쟁: ['전선에서 돌아왔는데, 떠날 때의 그 손이 아니라고 한다. {r}의 손이라고들 했다.', '여러 싸움에서 살아 돌아오더니 {r}에 올랐다고 한다. 함께 나갔던 이들 이름은 아무도 꺼내지 않았다고 했다.', '무너진 대열 끝에 남아 버티다 {r}의 문턱을 넘었다고 한다.'],
  싸움: ['칼부림 끝에 반죽음이 되어 누웠다가, 일어나서는 {r}의 손을 썼다고 한다.', '이름난 고수와 붙고 나서 석 달을 문밖에 나오지 않았다고 한다. 나왔을 때는 {r}이었다고 했다.', '길에서 시비를 여러 번 넘기더니 {r} 소리를 듣는다고 한다.'],
  나: ['나와 겨룬 뒤로 같은 수를 밤마다 되짚더라는 말을 들었다. 그 끝에 {r}에 올랐다고 했다.', '내게 내준 그 수 하나를 붙들고 두문불출하더니 {r}에 올랐다고 한다.'],
  가르침: ['배운 것을 뒤늦게 깨쳐 {r}에 올랐다고 한다.', '스승에게 들은 한마디를 오래 물고 있더니 {r}에 올랐다고 한다.'],
  내제자: ['내가 지나가듯 한 말을 오래 물고 있더니 {r}에 올랐다고 한다.', '배운 것을 뒤늦게 깨쳐 {r}에 올랐다고 한다. 깨친 날 밤에 불을 켜 놓고 같은 동작만 했다고 했다.'],
  영약: ['약 기운을 다 녹이고 나온 날 {r}의 숨을 쉬더라고 한다.'],
  닦음: ['새벽마다 같은 자리에 서더니 {r}에 올랐다고 한다.', '별일 없이 닦기만 하더니 어느 날 {r}이더라고 한다.', '{r}에 올랐다고 한다. 곁의 사람들이 먼저 알아보았다고 했다.', '문을 닫고 한 철을 보내더니 {r}이 되어 나왔다고 한다.', '남들 쉬는 날에도 물동이를 지더니 {r}에 올랐다고 한다.', '한동안 자세를 처음부터 다시 배우더라고 했는데, 그 끝이 {r}이었다고 한다.', '제자리걸음이라 놀림을 받더니 {r}에 올라 놀리던 사람들을 조용하게 했다고 한다.'],
};
GR.news = (P, n) => { const g = n.gr || {}, beaten = (g.log || []).some(x => P.year - x[0] <= 1 && x[3]), l0 = g.why === '가르침' && rels(n, ['제자']) ? NEWS.내제자 : NEWS[g.why] || NEWS.닦음, l = l0.filter(x => beaten || !/반죽음/.test(x)), s = P._growN = P._growN || {}, k = g.why || '닦음', i = (s[k] = (s[k] == null ? Math.floor(strH(P.seed + k) * l.length) : s[k] + 1)) % l.length, r = I().REALMS[n.realm], bat = (r.charCodeAt(r.length - 1) - 44032) % 28 > 0; return l[i].replace(/\{r\}(이었|이더|이 |의|에)/g, (m, t) => r + (bat ? t : { 이었: '였', 이더: '더', '이 ': '가 ' }[t] || t)).replace(/\{r\}/g, r); };
function announce(P, n) { if (LIFE.riseNews) LIFE.riseNews(P, n); }

// 오랜만에 마주한 사람. 숫자도 경지 이름도 없이 걸음과 숨과 손으로 보인다. 내가 읽을 수 있는 데까지만 읽는다
const SEEN = {
  크게: [
    '{n:이가} 마당을 가로질러 오는데 자갈 밟는 소리가 나지 않았다. 예전에는 발소리만 듣고도 누군지 알았던 사람이다.',
    '{n:이가} 문턱을 넘자 처마 밑 참새가 한꺼번에 날아올랐다. {n:은는} 그런 줄도 모르는 얼굴이었다.',
    '마주 앉아 한참이 지나도록 {n}의 숨 쉬는 때를 잡지 못했다. 예전에는 그 틈이 훤히 보였다.',
    '{n:이가} 찻잔을 내려놓는데 물이 흔들리지 않았다. 그사이 무엇을 하고 지냈는지 묻지 않아도 되었다.',
    '등 뒤에서 다가갔는데 {n:이가} 돌아보지도 않고 내 이름을 불렀다.',
    '{n:이가} 소매를 걷었다. 손목이 예전보다 가늘어졌는데, 잡아 보니 돌 같았다.' ],
  조금: [
    '{n:이가} 선 자세가 바뀌어 있었다. 늘 앞으로 쏠려 있던 무게가 뒤꿈치까지 내려와 있었다.',
    '{n}의 손바닥에서 굳은살 박인 자리가 옮겨 가 있었다. 쥐는 법을 고친 모양이었다.',
    '{n:은는} 말하는 동안 한 번도 숨을 고르지 않았다. 전에는 산문 계단만 올라도 가슴이 들썩이던 사람이다.',
    '{n}의 걸음 폭이 고르게 변해 있었다. 혼자 오래 연습한 사람의 걸음이었다.' ],
  그대로: [
    '{n}의 자세는 헤어질 때 그대로였다. 고치려던 그 버릇도 그대로 남아 있었다.',
    '연무 이야기를 꺼내자 {n:이가} 웃으며 말을 돌렸다. 몇 해째 같은 자리에 걸려 있다는 것을 그 웃음으로 알았다.',
    '{n}의 신 앞코가 닳아 있었다. 연습은 거르지 않은 모양인데, 어깨는 여전히 먼저 올라갔다.' ],
  상함: [
    '{n:이가} 일어설 때 기둥을 짚었다. 내가 본 것을 알고 얼른 손을 뗐다.',
    '{n:이가} 잔을 왼손으로 들었다. 오른손은 소매 안에서 나오지 않았다.',
    '계단 앞에서 {n:이가} 먼저 가라고 손짓했다. 뒤에서 한 발을 끄는 소리가 났다.' ],
  높음: [
    '{n}에게서 아무것도 읽히지 않았다. 길에서 스쳤다면 글 읽는 사람인 줄 알았을 것이다.',
    '{n:이가} 옆에 앉아 있는데 빈자리 같았다. 눈으로 보고서야 거기 있는 줄 알았다.' ],
};
GR.mark = (P, n) => { n.gSeen = [GR.cell(P, n), P.year]; };
GR.seen = function (P, n) {
  if (!n || n.beast || n.alive === false || !((n.realm || 0) > 0)) return '';
  const s = n.gSeen, c = GR.cell(P, n), g = n.v2id ? wState(P, n.v2id) || {} : n.gr || {}; GR.mark(P, n);
  if (!s || P.year - s[1] < 3) return '';
  const d = c - s[0], me = (P.realm || 0) * 3 + (P.stage || 0); if ((P.realm || 0) < 1) return '';
  const k = (g.maim && !n.gMaimSeen) || d < 0 ? '상함' : d >= 1 && c - me >= 6 ? '높음' : d >= 3 ? '크게' : d >= 1 ? '조금' : P.year - s[1] >= 6 && (n.age || 30) < 55 ? '그대로' : null;
  if (!k) return ''; if (k === '상함') n.gMaimSeen = true;
  const used = P.growSeen = P.growSeen || {}, l = SEEN[k].map((t, i) => [t, k + i]).filter(x => !used[x[1]]); if (!l.length) return '';
  const x = l[Math.floor(strH(`${P.seed}|${n.id}|${P.year}|봄`) * l.length)]; used[x[1]] = P.year;
  return x[0].replace(/\{n(?::([가-힣]+))?\}/g, (m, j) => j ? J(n.name, j) : n.name);
};
// 비무 뒤. 지난번에 겨룬 뒤로 그가 얼마나 달라졌는지가 칼끝에서 드러나는 순간
const PUSH = {
  밀림: ['지난번에는 이 수에서 {n:이가} 물러섰다. 이번에는 물러선 것이 나였다.', '{n:이가} 한 박자 먼저 와 있었다. 내가 들어갈 자리에 {n:이가} 이미 서 있었다. 지난번에는 없던 일이다.', '끝까지 받아 냈지만 손목이 저렸다. 예전의 {n:은는} 힘으로 밀어붙이던 사람이 아니었다.'],
  이김: ['이기기는 했다. 그러나 지난번에 세 수면 끝나던 사람을 상대로 등이 다 젖었다.', '{n:이가} 졌다고 말했지만 숨은 내가 더 거칠었다. 다음에는 모를 일이었다.', '예전에 먹히던 속임수를 {n:이가} 쳐다보지도 않았다. 다른 길로 이겨야 했다.'],
  앞섬: ['{n:이가} 어디로 들어올지 훤히 보였다. 지난번에는 땀을 쥐고 받아 낸 손이다. 달라진 것은 내 쪽이었다.'],
};
GR.afterSpar = function (P, n, win) {
  const c = GR.cell(P, n), s = n.gSpar, me = (P.realm || 0) * 3 + (P.stage || 0); n.gSpar = [c, me, P.year]; GR.mark(P, n);
  if (!s || P.year - s[2] < 2) return '';
  const mine = me - s[1], his = c - s[0], k = his >= 2 && his > mine ? (win ? '이김' : '밀림') : mine >= 3 && his <= 0 && win ? '앞섬' : null; if (!k) return '';
  const used = P.growSeen = P.growSeen || {}, l = PUSH[k].map((t, i) => [t, k + i]).filter(x => !used[x[1]]); if (!l.length) return '';
  const x = l[Math.floor(strH(`${P.seed}|${n.id}|${P.year}|칼`) * l.length)]; used[x[1]] = P.year;
  return x[0].replace(/\{n(?::([가-힣]+))?\}/g, (m, j) => j ? J(n.name, j) : n.name);
};
// fight(engine/life.js)가 끝날 때 부르는 한 줄. 나와 싸운 사람에게 남는 것
GR.onFight = function (P, n, win, draw, opts) {
  if (!n || n.beast) return;
  const me = (P.realm || 0) * 3 + (P.stage || 0), spar = !!opts.spar && !opts.sparKill, line = spar && !opts.quiet && n.alive !== false ? GR.afterSpar(P, n, win) : '';
  if (n.alive !== false) GR.fought(P, n, { win: !win && !draw, gap: me - GR.cell(P, n), real: !!(opts.lethal || opts.wasLethal || opts.sparKill), war: !!opts.battle || !!(P.chain && P.chain.id === 'war') });
  if (line) I().say(P, line, 'bond', P.month);
};
})(typeof window !== 'undefined' ? window : globalThis);
