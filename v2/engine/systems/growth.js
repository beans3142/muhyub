// NPC의 성장(2026-12-24 사용자: NPC도 플레이어처럼 전투로 싸움 경험을 쌓고 재능, 오성, 무공을 바탕으로 다 같이 성장한다).
// 규칙과 잰 값: docs/design/systems/v2-growth.md. 경지의 뜻: docs/design/systems/v2-realms.md. 자리별 경지: data/seat_realms.js. 검사: tools/checks/check_growth.cjs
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
const J = (w, p) => I().J(w, p);
const HWA = 18, HYEON = 21, JEOL = 12;

// ---------- 걸음 ----------
// 보통 재질(60)의 사람이 구파의 가르침을 받으며 한창때 한 해에 딛는 걸음. 높을수록 좁다. 화경의 벽(17 위)은 세월만으로는 거의 움직이지 않는다
const IN_HWA = 0.015; // 화경 안의 걸음. 환골탈태로 몸이 앞서므로 내공과 깨달음의 걸음을 좁혀야 완숙과 극이 문서만큼 드물다(2026-12-26 검수)
const STEP = [[3, 0.72], [6, 0.62], [9, 0.46], [12, 0.31], [15, 0.18], [17, 0.155], [18, 0.15], [21, IN_HWA]];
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
const TRAIT = [[/천무지체/, [1.5, 1.6, 1.5]], [/검골|마령지체|패왕|뇌령|천살성/, [1.15, 1.2, 1.25]], [/태음|극음|극양|화행|정정|백독/, [1.3, 1.1, 1.05]], [/금강지체|천생신력|외가의 재능/, [1, 1, 1.3]], [/절맥/, [0.6, 1.1, 0.85]],
  [/오성 천재|^천재$/, [1.05, 1.3, 1]], [/검재|도재|권재|창재|암기의 재능|독공의 재능|싸움 감각/, [1, 1.12, 1.04]], [/무골|근골/, [1, 1, 1.12]], [/근면|꾸준|끈기|집념/, [1.1, 1.08, 1.08]], [/게으|나태/, [0.8, 0.85, 0.8]], [/술고래|주당|주색/, [0.9, 0.94, 0.94]], [/풍류/, [0.85, 0.9, 0.9]], [/승부욕|호승심/, [1, 1.06, 1.06]], [/내가의 재능/, [1.15, 1.05, 1]], [/도골|불연|선골/, [1.08, 1.08, 1]], [/홀로 닦는 버릇/, [1.06, 1.04, 1]], [/허약|병약|잔병치레/, [0.92, 1, 0.8]]];
const traitF = (n, id) => { const r = [1, 1, 1]; for (const t of n.traits || []) { const nm = typeof t === 'string' ? t : t && t.n; if (!nm) continue; for (const [re, v] of TRAIT) if (re.test(nm)) { const d = id && LIFE.BORN ? LIFE.BORN.deg(id, nm) : 1; for (let i = 0; i < 3; i++) r[i] *= 1 + (v[i] - 1) * d; break; } } return r.map(v => clamp(v, 0.5, 1.9)); };
const isLate = n => (n.traits || []).some(t => (typeof t === 'string' ? t : t && t.n) === '대기만성');

// 경지의 문턱. 한 칸짜리 벽 앞에서는 걸음이 반으로 준다. 실전과 가르침만은 벽 앞에서도 그대로 든다
const wall = l => l >= 11 && (l % 3) >= 2 ? 0.6 : 1;
// 화경의 벽은 사람마다 두께가 다르다. 세월만으로 넘는 사람도 있고 끝내 못 넘고 초절정 극에 머무는 사람도 있다. 못 넘던 벽을 넘기는 것은 실전과 가르침이다. 몸이 조건에서 빠진 만큼(2026-12-26) 벽을 두껍게 해, 대문파 장로의 화경을 열에 서넛으로 둔다
const breakOf = (u, apt) => 0.75 * (u < 0.3 ? 0.55 : 0.33 + 2.5 * Math.pow((u - 0.3) / 0.7, 1.5)) * (u > 0.97 ? 2 : 1) * clamp(apt / 62, 0.7, 1.4); // 백에 셋은 벽이 유난히 얇다. 대문파의 장문은 대개 이 사람들이다
// 세 축이 함께 닿은 곳. 절정 아래에서는 내공이 막지 않는다
const joint = g => { const eb = Math.min(g.e, g.b); return eb < JEOL ? eb : Math.min(eb, Math.max(g.q, JEOL - 0.01)); };
// 화경은 내공과 깨달음으로 든다. 몸은 조건이 아니다(2026-12-26 사용자). 두 가지가 차면 그 힘으로 뼈와 살이 새로 짜인다(환골탈태).
// 약한 몸이든 강한 몸이든 제 몸에서 크게 뛴다. 타고난 앞뒤는 그대로 남는다. 초절정에 든 지 세 해가 안 되었으면 아직 이르다
const REBORN = 1.5;
function rebirth(g, y) {
  if (g.c == null || g.c < 15 || g.c >= HWA || g.e < HWA || g.q < HWA || g.b < 15 || (g.b < HWA && y - (g.up == null ? -99 : g.up) < 3)) return;
  g.b = (g.b >= HWA ? g.b : HWA + (g.b - 15) / 6) + REBORN;
}
// 벽을 넘을 채비(2026-12-26 사용자: 강기부터는 오르기 어려워야 한다. 싸움 경험, 초식 숙련, 잘 가르치는 스승, 대문파의 체계적인 교육이 벽을 얇게 한다)
//  스승이 가장 크고(0.4), 초식 숙련과 실전이 뒤를 잇는다(0.3씩). 셋이 다 차면 벽은 예전 두께이고, 하나도 없으면 거의 움직이지 않는다
//  스승 = 나보다 높은 스승이 살아 있는가와 그의 가르치는 솜씨(o.mst). 없으면 문파의 체계(SCHOOL)가 절반을 대신한다
const SCHOOL = { nineTop: 0.9, nine: 0.9, clan5: 0.9, demon: 0.88, big: 0.88, league: 0.6, cult: 0.6, union: 0.45, mid: 0.45, midClan: 0.45, guard: 0.45, assassin: 0.45, gangBig: 0.3, small: 0.25, escort: 0.2, dojo: 0.2, hao: 0.1, gang: 0.1, bandit: 0.1 };
const FIGHTS = { 5: 5, 6: 12 };
function ready(g, o, to) {
  const t = Math.max(o.mst || 0, 0.5 * (o.school || 0)), f = clamp(((g.r || 0) + 0.2 * (g.sp || 0)) / FIGHTS[to], 0, 1), m = clamp((g.m || 0) / (to === 6 ? 1 : 0.75), 0, 1);
  return 0.4 * t + 0.3 * f + 0.3 * m;
}
// 화경은 세월도 먹는다(2026-12-26 사용자: 가장 뛰어난 위소청이 마흔둘 안팎). 서른대의 천재는 벽 앞에서 기다린다. 싸움이 남기는 것도 벽 앞에서는 같은 몫만 든다
// 그 세월은 줄일 수 있다(같은 날 사용자: 일찍 배웠거나, 나보다 강한 사람이 알려 주고 도와주면 서른대에도 된다). ahead = 일찍 든 햇수 + 윗사람이 짚어 준 몫(다섯 해까지)
const ahead = (id, q) => 1.5 * (enterOf0(id) - (q.ent == null ? enterOf0(id) : q.ent)) + Math.min(5, q.hlp || 0);
const enterOf0 = id => (G.LEAD_ENTER || {})[id] || 6;
// 이 생에서 무공에 든 나이. 주연은 설정의 나이에서 두 해 이르거나 한 해 늦을 수 있고, 내가 그보다 먼저 가르치면 그때가 든 나이다(wTeach)
const enterOf = (seedN, id, q) => { if (q.ent == null) q.ent = isLead(id) ? Math.max(4, enterOf0(id) - 2 + Math.floor(strH(`${seedN}|${id}|입문`) * 4)) : enterOf0(id); return q.ent; };
GR.enterAge = (X, id) => { const r = X && X.people && X.people[id]; return r ? enterOf(X.seed, id, r.gr = r.gr || { d: 0 }) : enterOf0(id); };
const ripe = o => clamp(((o.age == null ? 50 : o.age) + (o.ahead || 0) - 32) / 12, 0.05, 1);
// 초절정부터는 재능이 있어야 한다(2026-12-26 사용자: 절정까지는 재능 없이도 되지만 초절정부터는 재능을 요구한다. 이립 전의 초절정은 극소수다)
// 그릇 = 오성과 근골, 타고난 재능 특성. 보통 재질(예순 안팎)은 벽 앞에서 대개 평생을 보내고, 그릇이 아주 큰 사람만 서른 전에 넘는다
// 일찍 배운 몸이 빠르다(같은 날 사용자). 뼈와 혈맥이 굳기 전, 여섯 살 전후에 든 사람을 1로 본다. 열을 넘기면 조금, 열다섯을 넘기면 크게 더디다. 나와 이름난 사람, 이름 없는 사람 모두 이 셈을 쓴다
const early = LIFE.earlyMul = a => a == null ? 1 : clamp(a <= 12 ? 1 - 0.015 * (a - 6) : 0.91 - 0.035 * (a - 12), 0.55, 1.03);
const vessel = o => 0.65 * o.apt[1] + 0.35 * o.apt[0] + 40 * (Math.max((o.tr || [1, 1, 1])[1], (o.tr || [1, 1, 1])[2]) - 1);
const gifted = o => { const t = vessel(o); return clamp((t - 52) / 16, 0.06, 1) * clamp(((o.age == null ? 40 : o.age) + clamp((t - 88) * 0.5, 0, 6) - 24) / 9, 0.08, 1); };
// 절정에는 재능 없이도 들지만, 서른 전에 그 안에서 더 깊어지는 것은 재질의 몫이다. 용봉지회 본선이 일류 극에서 절정 초입, 우승권이 절정 극에서 초절정 초입인 까닭이다(2026-12-26 사용자)
const green = o => { const v = clamp((vessel(o) - 78) / 18, 0.1, 1), a = o.age == null ? 40 : o.age; return v + (1 - v) * clamp((a - 28) / 5, 0, 1); };
const thick = (l, g, o) => l >= 12 && l < 14 ? green(o) : l >= 14 && l < 15 ? 2.2 * gifted(o) * (0.2 + 0.8 * ready(g, o, 5)) * clamp(((g.m || 0) - 0.4) / 0.3, 0.1, 1) : l >= 17 && l < HWA ? 1.34 * ripe(o) * (o.named || 1) * (0.3 + 0.7 * ready(g, o, 6)) * clamp(((g.m || 0) - 0.66) / 0.16, 0.05, 1) : 1;
// 초식 숙련(g.m, 0~1). 체계 있는 문파와 좋은 스승 밑에서 빨리 여물고, 칼을 섞을 때마다 조금 더 여문다. 병기를 타고난 사람은 깨달음의 배율만큼 빠르다
const hone = (g, v) => { g.m = clamp((g.m == null ? clamp((g.c || 0) / 24, 0, 0.7) : g.m) + v, 0, 1); };
const lowest = g => { const j = joint(g); return g.e <= j + 1e-9 ? 'e' : g.b <= j + 1e-9 ? 'b' : 'q'; };

// 이끌어 줄 사람이 없는 높이, 화경의 벽, 화경 안. 화경 안에서는 모두가 혼자이니 그 더딤은 걸음(STEP)에 들어 있다
// 큰 전쟁에서 살아 돌아온 사람은 몇 해 동안 화경 안의 걸음이 빠르다(LIFE.AW, v2/engine/world/afterwar.js). 화경에 드는 벽과 현경에 드는 벽에는 걸지 않는다
function aloft(l, o, a) {
  if (l >= HWA) return l < HYEON - 1 ? o.aw || 1 : 1;
  return (l >= (o.guide == null ? 17 : o.guide) ? ALONE : 1) * (l >= 17 ? (o.brk == null ? 1 : o.brk) * (a >= 66 ? 0.9 : 1) : 1);
}
// 전장에 섰던 해(wy)로부터 몇 해 안인가. 전쟁이 아직 끝나지 않았으면 아니다
const afterWar = (X, g, y) => LIFE.AW && g && g.wy != null && y > g.wy && y - g.wy <= LIFE.AW.YEARS && !LIFE.AW.on(X) ? LIFE.AW.K : 1;
// 한 해. o: { age, nur 가르침, apt, g 무공의 격, tr 특성 배율, late, cap, u 난수(tag) }
function yearOf(g, o) {
  const a = o.age, ag = o.late ? clamp(AGE(a) * (a < 30 ? 0.75 : a < 60 ? 1.6 : 1.4), 0, 1.2) * early(o.ent) : AGE(a) * early(o.ent);
  const plan = g.plan = planOf(g, o), pl = PLAN[plan]; g.lost = 0;
  const slump = g.slump > 0 ? 0.6 : 1, drive = g.drive > 0 ? 1.35 : 1;
  const low = lowest(g), tr = o.tr || [1, 1, 1], lk = 0.65 + 0.7 * o.u('해');
  const one = (k, v, f) => { const l = g[k]; if (l >= o.cap) return; g[k] = Math.min(o.cap, l + stepOf(l) * wall(l) * thick(l, g, o) * aloft(l, o, a) * ag * o.nur * f * v * lk * slowOf(g, k) * slump * drive * pl[k] * (k === low ? 1.2 * (pl.low || 1) : 1) * (0.85 + 0.3 * o.u(k))); };
  hone(g, 0.0152 * (0.6 + 0.5 * (o.school || 0) + 0.25 * (o.mst || 0)) * Math.sqrt(tr[1]) * Math.pow(apF(o.apt[1]), 0.7) * (a < 8 ? 0.4 : 1) * slowOf(g, 'e') * pl.m);
  one('e', tr[1], apF(o.apt[1]));
  one('b', tr[2] * (g.b < JEOL && ownOf(g.traits, 'body') || 1), apF(o.apt[0]));
  one('q', tr[0], apF(o.apt[2] * 0.6 + o.apt[1] * 0.25 + o.apt[0] * 0.15) * artF(o.g) * (a >= 46 ? 1.5 : 1));
  if (a >= 66 && g.b < HWA) g.b -= 0.04;
  mend(g, o, plan === '요양'); for (const k of ['slump', 'drive']) if (g[k] > 0) g[k]--;
  g.n = 0; // 올해 치른 싸움 수
}
// 한 사람에게만 있는 특성이 성장에 남기는 것(2026-12-26). 배우는 길이 사람마다 다르다
//  능소화(당소미): 담 밖에서 핀다. 목숨이 걸린 싸움이 더 많이 남는다
//  독설(당설): 입은 독하고 손은 약이다. 거듭 먹어도 약효가 덜 준다. 독을 이겨 낼 때마다 작은 몸이 여물어 절정까지는 몸이 빨리 따라온다
//  설중매(위소청): 져도 꺾이지 않는다. 진 싸움에서 조금 더 배우고, 대개 이를 갈고 더 닦으며, 밀리던 싸움에서 드물게 깨닫는다
const OWN = { 능소화: { real: 1.4 }, 독설: { sate: 0.4, body: 1.45 }, 설중매: { lose: 1.2, noSlump: 1, drive: 0.85, under: 0.12 } };
const ownOf = (l, k) => { for (const t of l || []) if (OWN[t] && OWN[t][k]) return OWN[t][k]; return 0; };
// 싸움 하나가 남기는 것. 비긴 상대와 목숨을 건 싸움이 가장 크고, 한참 아래와의 싸움은 남기는 것이 없다. 한 해에 거듭될수록 덜 남는다
// o: { win, gap 상대−나, real, war, apt, cap, u }. 돌려주는 것: 이 싸움으로 다친 정도(0~3)
const FH = 0.15; // 화경 안에서 비무 하나가 남기는 몫. 목숨을 건 싸움은 그 1.6배
function battle(g, o) {
  const j = joint(g), gap = clamp(o.gap || 0, -9, 9), k = g.n = (g.n || 0) + 1;
  const near = gap <= -4 ? 0.12 : gap < -1 ? 0.55 : gap <= 3 ? 1.15 : gap <= 6 ? 0.9 : 0.6;
  let gain = (o.real ? 0.62 : 0.2) * near * (o.win ? 1.1 : 0.9) / (1 + 0.55 * (k - 1)) * (o.real && ownOf(g.traits, 'real') || 1) * (!o.win && ownOf(g.traits, 'lose') || 1) * (o.me ? ME : 1);
  // 높은 곳일수록 한 번의 싸움이 주는 것도 준다. 다만 세월의 걸음보다는 덜 줄어, 벽을 넘는 것은 결국 실전이다
  gain *= clamp(0.35 + stepOf(Math.min(j, 17.5)) * 1.4, 0.4, 1.15) * (o.real && j >= JEOL && j < HWA ? 0.6 : j >= HWA ? (o.real ? FH * 1.6 : FH) : 1) * (j >= 16.5 && j < HWA ? ripe(o) : j >= 13.5 && j < 15 ? Math.max(0.35, gifted(o)) : j >= 12 && j < 13.5 ? Math.max(0.35, green(o)) : 1) * apF(o.apt[1]); // 강기를 쓰는 사람에게는 싸움 하나가 남기는 것도 절반 아래다
  g.e = Math.min(o.cap, g.e + gain); g.b = Math.min(o.cap, g.b + gain * 0.55 * Math.sqrt(apF(o.apt[0]))); g.q = Math.min(o.cap, g.q + gain * 0.35);
  if (gap > 0 && ownOf(g.traits, 'under') && o.u('열세') < ownOf(g.traits, 'under')) g.e = Math.min(o.cap, g.e + 0.3 * clamp(stepOf(Math.min(j, 17.5)) * 2, 0.35, 1)); // 밀리던 자리에서 문득 보인 길
  if (o.real && !o.win) g.lost = 1; // 올해 진 싸움이 있다. 이듬해 무엇을 닦을지에 든다(planOf)
  g.w = (g.w || 0) + (o.win ? 1 : 0); g.l = (g.l || 0) + (o.win ? 0 : 1); if (o.real) { g.r = (g.r || 0) + 1; if (o.win) g.rw = (g.rw || 0) + 1; else g.rl = (g.rl || 0) + 1; if (o.war && g.wnY !== o.age) { g.wnY = o.age; g.wn = (g.wn || 0) + 1; } } else g.sp = (g.sp || 0) + 1; hone(g, o.real ? 0.012 : 0.003);
  g.src = g.src || {}; const kind = o.war ? '전쟁' : o.me ? '나' : '싸움'; g.src[kind] = (g.src[kind] || 0) + gain;
  if (o.win) return 0;
  // 진 뒤: 마음이 단단한 사람은 이를 갈고, 무른 사람은 한동안 수련이 손에 안 붙는다
  if (gap <= 1) { if (o.u('분') < (ownOf(g.traits, 'drive') || (o.apt[2] >= 62 ? 0.5 : 0)) * (o.me ? 0.5 : 1)) g.drive = 2; else if (!ownOf(g.traits, 'noSlump') && o.apt[2] < 48 && o.u('분') < 0.6) g.slump = 2; }
  if (!o.real) return 0;
  const r = o.u('상처') - Math.max(0, gap) * 0.015;
  if (r < 0.05) { const k = woundKind(g, o.u); hurtBody(g, 1.2 + o.u('깊이') * 1.8, k, partOf(o.u)); return 3; }
  if (r < 0.42) { injure(g, r < 0.2 ? 2 : 1, woundKind(g, o.u), partOf(o.u)); return r < 0.2 ? 2 : 1; }
  return 0;
}
// ---------- 살면서 얻는 특성 ----------
// 2026-12-26 사용자: 인물도 플레이어처럼 특성을 얻는다. 타고난 것과 달리 그 사람이 실제로 겪은 일(전쟁, 싸움, 패배, 부상, 폐관, 깨달음, 경지)에서만 붙는다. 주연, 이름난 사람, 사는 동안 만난 사람이 같은 규칙을 쓴다
// [이름, 겪은 일, 한 해에 붙는 몫, 소식]. 한 해에 하나, 겪어서 얻는 것은 평생 다섯까지. 경지가 주는 것은 셈에 넣지 않는다
const EARN = [
  ['삼화취정', g => g.c >= HWA, 1], ['오기조원', g => g.c >= 20, 1],
  ['죽다 살아난 몸', g => g.maim > 0 && !(g.hurt > 0), 0.6, '{n} 죽을 고비를 넘기고 일어났다. 전보다 몸을 아끼지 않는다.'],
  ['묵은 내상', g => g.deep > 0 && !(g.hurt > 0), 0.35, '{n} 내상을 다스렸지만 뿌리가 남았다. 기침이 잦아졌다.'],
  ['실전에서 배운 칼', g => g.r >= 6 && g.rw * 2 >= g.r, 0.3, '{n} 손을 쓰는 데 군더더기가 없어졌다. 실전에서 배운 티가 난다.'],
  ['피에 익숙함', g => g.wn >= 3, 0.35, '{n} 전장을 여러 해 겪었다. 이제 피를 보아도 눈빛이 흔들리지 않는다.'],
  ['패배의 쓴맛', g => g.rl >= 3, 0.35, '{n} 여러 번 졌다. 그 뒤로 남보다 늦게까지 연무장에 남는다.'],
  ['흉터투성이', g => g.hn >= 4, 0.4, '{n} 소매를 걷자 흉터가 겹겹이 드러났다.'],
  ['기다릴 줄 앎', g => g.cl >= 4, 0.35, '{n} 폐관을 거듭하더니 서두르는 일이 없어졌다.'],
  ['꾸준함', g => g.fo >= 9, 0.25, '{n} 같은 초식을 여러 해 되풀이했다. 하루도 거르지 않는 버릇이 들었다.'],
  ['깨친 마음', g => g.c >= 15 && g.e - g.b >= 0.8, 0.12, '{n} 무언가를 깨친 듯하다. 웬만한 일에는 마음이 움직이지 않는다.'],
];
const EARN_ROW = {}; for (const x of EARN) EARN_ROW[x[0]] = x;
const tn = t => typeof t === 'string' ? t : t && t.n;
// 셈은 해마다 한 번. have는 이미 가진 특성
function earn(g, have, y, u) {
  if (g.plan === '폐관') g.cl = (g.cl || 0) + 1; if (g.plan === '초식') g.fo = (g.fo || 0) + 1;
  if (g.hurt > 0 && g.hurtY !== y - 1) g.hn = (g.hn || 0) + 1; if (g.hurt > 0) g.hurtY = y; if (g.hurt >= 3 && g.wk === '내상') g.deep = 1;
  const got = g.got || [], own = new Set([...(have || []).map(tn), ...got.map(x => x[0])]), n = got.filter(x => EARN_ROW[x[0]] && EARN_ROW[x[0]][3]).length;
  for (const [t, ok, p, say] of EARN) { if (own.has(t) || (say && n >= 5) || !ok(g)) continue; if (u('얻음' + t) >= p) continue; (g.got = got).push([t, y]); if (say) return; }
}
const gotOf = g => ((g && g.got) || []).map(x => x[0]);
const withGot = (l, g) => { const e = gotOf(g).filter(t => !(l || []).some(x => tn(x) === t)); return e.length ? (l || []).concat(e) : l || []; };
GR.gotOf = (P, n) => gotOf(grOf(P, n));
GR.traitsOf = (P, n) => withGot(n && n.traits, grOf(P, n));
// 얻은 특성이 싸움에 드는 몫. 주연은 leadborn이 이미 셈하므로 뺀다. 타고난 재주를 넘지 못하게 폭을 좁힌다
GR.gotMul = (P, n) => { if (!P || !n || !G.LEAD_TRAIT || (LIFE.BORN && LIFE.BORN.is(n))) return 1; let w = 1; for (const t of gotOf(grOf(P, n))) { const x = G.LEAD_TRAIT[t]; if (x) w *= (x.w || 1) * (1 + (x.exp || 0) * 0.5) * (x.tough ? 1 + (x.tough - 1) * 0.5 : 1); } return clamp(w, 0.8, 1.2); };
// 새로 얻은 것을 알린다. 곁에 있거나 가까운 사람만
GR.tellGot = function (P, n) {
  const g = grOf(P, n); if (!g || !g.got) return; const k = g.told || 0; if (g.got.length <= k) return; const fresh = g.got.slice(k); g.told = g.got.length;
  if (n.alive === false || !((n.bond || 0) >= 50 || P.comp === n.id)) return;
  const x = fresh.filter(t => P.year - t[1] <= 1 && EARN_ROW[t[0]] && EARN_ROW[t[0]][3]).pop(); if (x) I().say(P, `${EARN_ROW[x[0]][3].replace('{n}', J(n.name, '은는'))} <b>${x[0]}</b>`, 'bond');
};

// ---------- 다친 몸 ----------
// 2026-12-26 사용자: 인물도 플레이어처럼 부상이 있어야 한다. 외상은 몸을 쓰는 수련을, 내상은 기운을 돌리는 수련을 막는다. 다친 동안에는 싸움도 약하다(hurtMul)
// g.hurt 깊이(1 가벼움, 2 깊음, 3 위중), g.wk 갈래, g.wp 다친 자리, g.scar 끝내 낫지 않은 자리
const ME = 0.4; // 나와 겨룬 싸움이 그 사람에게 남기는 몫. 나 하나를 상대로 한 거듭된 패배가 벽을 넘겨 주지 않는다
const PARTS = ['오른팔', '왼팔', '어깨', '옆구리', '허벅지', '무릎', '등'];
const partOf = u => PARTS[Math.floor(u('자리') * PARTS.length)];
const woundKind = (g, u) => u('갈래') < ((g.c || 0) >= JEOL ? 0.45 : 0.25) ? '내상' : '외상'; // 기운으로 겨루는 고수일수록 속을 다친다
const SLOW = { 외상: { q: [1, 0.85, 0.65, 0.45], e: [1, 0.75, 0.5, 0.35], b: [1, 0.5, 0.35, 0.2] }, 내상: { q: [1, 0.5, 0.3, 0.15], e: [1, 0.75, 0.5, 0.35], b: [1, 0.7, 0.5, 0.3] } };
const slowOf = (g, k) => g.hurt > 0 ? (SLOW[g.wk] || SLOW.외상)[k][Math.min(3, g.hurt)] : 1;
function injure(g, lv, k, part) { if (lv < (g.hurt || 0)) return; g.hurt = lv; g.wk = k || '외상'; g.wp = k === '내상' ? null : part || null; }
function hurtBody(g, d, k = '외상', part = null) { const ax = k === '내상' && joint(g) >= JEOL ? 'q' : 'b'; g[ax] = Math.max(0, Math.min(g[ax], joint(g) + 0.5) - d); injure(g, 3, k, part); g.maim = (g.maim || 0) + 1; if (g.wp) g.scar = g.wp; }
// 한 해의 회복. 가만두면 한 해에 한 단계, 돌볼 사람이 있거나(o.care) 쉬면 더 빠르다. 이를 갈고 무리하면 그해에는 낫지 않는다
function mend(g, o, rest) {
  if (!(g.hurt > 0)) return; if (g.hurt >= 2 && g.drive > 0 && !rest && o.u('덧남') < 0.3) return;
  g.hurt -= 1 + (o.u('돌봄') < (o.care || 0) + (rest ? 0.4 : 0) ? 1 : 0); if (g.hurt <= 0) { g.hurt = 0; g.wk = g.wp = null; }
}
const CARE = { nineTop: 0.35, nine: 0.35, clan5: 0.35, demon: 0.3, big: 0.3, league: 0.3, cult: 0.2, mid: 0.15, midClan: 0.15 };
const HURT_POW = [1, 0.94, 0.82, 0.6];

// ---------- 올해 무엇을 닦는가 ----------
// 플레이어가 해마다 방침을 고르듯 인물도 하나를 고른다. 처지(다침, 벽 앞, 전쟁, 지난해의 패배)가 먼저이고 성향이 저울을 기울인다. 배율은 1 언저리라 평균은 그대로다
const PLAN = { 고루: { q: 1.03, e: 1.03, b: 1.03, m: 1.05 }, 초식: { q: 0.93, e: 1.05, b: 1, m: 1.5 }, 처진데: { q: 0.96, e: 0.96, b: 0.96, m: 0.9, low: 1.16 }, 폐관: { q: 1.12, e: 1.08, b: 0.86, m: 0.9 }, 실전: { q: 0.92, e: 0.96, b: 1, m: 1.1 }, 약: { q: 1.05, e: 0.95, b: 1.05, m: 0.9 }, 요양: { q: 0.95, e: 0.95, b: 0.85, m: 0.7 } };
const hasT = (l, re) => (l || []).some(t => re.test(typeof t === 'string' ? t : t && t.n || ''));
function planOf(g, o) {
  const T = g.traits || o.names || [], a = o.age, j = joint(g), top = Math.max(g.q, g.e, g.b), u = o.u;
  if (g.hurt >= 2 && u('쉼') < (hasT(T, /설중매|고집|집념/) ? 0.55 : 0.8)) return '요양';
  const w = { 고루: 3, 초식: (hasT(T, /설중매|승부욕|꾸준/) ? 1.6 : 1) * (g.lost ? 3 : 1), 처진데: top - j > 1 ? 2 : 0.6,
    폐관: a >= 20 && !o.war && j >= 11 && j % 3 >= 2 ? 1.6 : 0, 실전: a >= 17 && !o.war && !(g.hurt > 0) ? (hasT(T, /능소화|실전형|역마살|호승심|싸움 감각/) ? 1.6 : 0.5) : 0, 약: hasT(T, /독설|독공의 재능/) ? 2 : 0 };
  let t = u('방침') * Object.values(w).reduce((x, v) => x + v, 0); for (const k in w) if ((t -= w[k]) <= 0) return k; return '고루';
}
GR.core = { house: (...x) => house(...x), GUIDE, yearOf, battle, joint, stepOf, hurtBody, PLACE, SEAT, FREE, apF, planOf, mend, injure };

// ---------- 한 사람의 바탕 ----------
const tierOf = n => { if (n.seatTier && T0(n.seatTier)) return n.seatTier; const f = n.fid && I() && I().facDef(n.fid); return f && SR() ? SR().tierOf(f) : null; };
const T0 = t => PLACE[t] != null;
const rels = (n, l) => (n.rels || []).some(r => l.includes(r));
const curCell = n => (n.realm || 0) * 3 + clamp(n.stage || 0, 0, 2);
// 어디서 누구에게 배우는가
function nurture(P, n) {
  const t = tierOf(n); let v = t ? PLACE[t] : FREE;
  if (t) v *= SEAT[n.seat] || (/속가/.test(n.role || '') ? SEAT.lay : 1);
  if (n.parted) v = Math.max(FREE, v * 0.72); // 산을 내려간 사람은 배운 것으로 혼자 닦는다(v2/engine/activities/partings.js)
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
    g = n.gr = seed({ y: P.year, up: P.year }, c, rnd(P, n, 0), nurture(P, n) < 0.6); if (c === 0 && n.age != null) g.ent = Math.max(4, n.age); // 아직 무공이 없던 사람은 지금 드는 것이다
    if (!n.gSeen) n.gSeen = [c, P.year]; return g;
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
  if (!g.hwa && !drop) rebirth(g, P.year);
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
const V2WAR = { 정: ['war1', 'war1_alt', 'kunlun_fall', 'tongguan_fall', 'sado_war', 'yangtze_front', 'dancheon', 'tianshan_raid', 'false_retreat', 'night_held', 'night_saved', 'night_slain', 'league_15', 'mixed_band', 'mukyeong_falls', 'rout', 'end_back', 'end_both', 'end_demon', 'end_blood', 'end_none', 'end_turned'], 마: ['yeolsa_war', 'potala_war', 'bingung_war', 'war1', 'war1_alt', 'tongguan_lost', 'dancheon', 'tianshan_raid', 'pursuit', 'court_intervenes', 'night_held', 'night_saved', 'night_slain', 'yueyang_fall', 'league_15', 'mixed_band', 'rout', 'end_back', 'end_both', 'end_demon', 'end_blood', 'end_none', 'end_turned'], 사: ['sado_war', 'dancheon', 'yueyang_fall', 'league_15', 'mixed_band', 'mukyeong_falls', 'rout', 'end_back', 'end_both', 'end_demon', 'end_blood', 'end_none', 'end_turned'] };
function warOf(ctx, fid, side, y) {
  const f = fid && ctx && ctx.F && ctx.F[fid]; if (f && f.war) return true;
  const X = ctx && ctx.v2; if (!X) return false;
  if (X._gwY !== y) { X._gwY = y; X._gw = X.fired.filter(e => e.y === y).map(e => e.id); }
  if ((V2WAR[side] || []).some(id => X._gw.includes(id))) return true;
  const u = side === '정' ? 'league' : side === '마' ? 'demon' : side === '사' ? 'sado' : null; return !!(u && ctx.F[u] && ctx.F[u].war);
}
const BLADE = /산적|수적|마적|도적|녹림|채주|두목|왈패|낭인|떠돌이|사냥꾼|살수|자객|표사|표두|국주|포쾌|포두|협객|칼잡이|호위|용병|추격|검객|도객|무뢰/;
function lived(P, n, g, y, o) {
  const age = n.age == null ? 30 : n.age; if (age < 15 || age > 72 || (n.realm || 0) < 1 || n.captive || g.hurt > 0 || g.plan === '폐관' || g.plan === '요양') return;
  const f = n.fid && I().facDef(n.fid), side = n.t || (f && f.t), war = !!f && warOf(P.world, n.fid, side, y) && !n.parted, u = o.u;
  const blade = BLADE.test(`${n.role || ''} ${n.title || ''}`);
  const real = war ? (u('전') < 0.62 ? 1 + (u('전둘') < 0.4 ? 1 : 0) : 0) : u('전') < (blade ? 0.2 : f ? 0.04 : 0.03) + (g.plan === '실전' ? 0.1 : 0) ? 1 : 0;
  for (let i = 0; i < real; i++) {
    const gap = Math.round((u('차' + i) + u('이' + i) - 1) * 4), win = u('승' + i) < clamp(0.62 - gap * 0.09 + ((n.tal || 0.74) - 0.74) * 0.35, 0.12, 0.92);
    const w = battle(g, Object.assign({}, o, { win, gap, real: true, war, u: t => u(t + i) })); note(g, y, war ? '전쟁' : '싸움', win, w);
  }
  if (!real && n.martial !== false && u('비무') < (f ? 0.45 : 0.16)) battle(g, Object.assign({}, o, { win: u('비승') < 0.5, gap: Math.round((u('비차') - 0.5) * 5), real: false }));
}
function note(g, y, k, win, w, who) { if (k === '전쟁') g.wy = y; (g.log = g.log || []).push(who ? [y, k, win ? 1 : 0, w || 0, who] : [y, k, win ? 1 : 0, w || 0]); if (g.log.length > 8) g.log.shift(); }

// ---------- 아는 사람의 한 해 ----------
const TRAINS = n => n.martial === true || (n.martial == null && (n.realm || 0) > 0) || rels(n, ['제자']);
const envOf = (P, n, y) => ({ names: n.traits, care: CARE[tierOf(n)] || (/의원|약당|신의/.test(`${n.role || ''} ${n.job || ''}`) ? 0.4 : 0), ent: n.gr && n.gr.ent, brk: breakOf(strH(`${P.seed}|${n.id != null ? n.id : n.name}|화경의 벽`), aptOf(P, n)[1]), age: n.age == null ? 30 : n.age, nur: nurture(P, n), school: (SCHOOL[tierOf(n)] || 0) * (/속가|방계|외문/.test(n.role || '') ? 0.6 : 1), mst: P.alive !== false && (rels(n, ['제자']) || n.mst === 'me') && P.realm > (n.realm || 0) ? clamp(0.6 * (LIFE.T ? LIFE.T.teach(P) : 1), 0.4, 1) : 0, guide: guideOf(P, n), apt: aptOf(P, n), g: n.g, tr: traitF({ traits: withGot(n.traits, n.gr) }), late: isLate(n), cap: capOf(P, n), u: rnd(P, n, y) });
// 한 사람의 한 해. 경지가 올랐으면 true
// 이름난 사람이 아니어도 명문의 자제면 집안이 먹이고 가르친다(house). 방계와 속가, 집을 나온 사람은 아니다
const NOBLE = /직계|소가주|소문주|소장문|소궁주|소교주|소방주|공자|소저|영애|후계|장문인의|가주의|문주의|궁주의|교주의|장로의 (손|아들|딸)|수석제자|직전/, NOTNOBLE = /방계|속가|외문|호위|시녀|시동|하인|유모/;
const nobleOf = n => { const s = `${n.role || ''} ${n.title || ''}`; return n.fid && !n.parted && n.seat !== 'lay' && NOBLE.test(s) && !NOTNOBLE.test(s) ? (/소가주|소문주|소장문|소궁주|소교주|소방주|후계/.test(s) ? '직계 후계' : '직계') : null; };
GR.nobleOf = nobleOf;
GR.step = function (P, n, o = {}) {
  if (!n || n.alive === false || n.beast || n.legend) return false;
  if (n.v2id) { const r = GR.sync(P, n); GR.tellGot(P, n); return r; }
  const g = state(P, n); if (g.y >= P.year && !o.force) return false;
  if (!TRAINS(n) || n.quitArt) { g.y = P.year; return false; }
  const yrs = clamp(P.year - g.y, 1, 6), c0 = g.c; g.y = P.year; let up = false; // 건너뛴 해가 있으면(폐관·옛 저장) 그만큼 자란다
  for (let k = yrs - 1; k >= 0; k--) {
    const e = envOf(P, n, P.year - k); e.age -= k; e.aw = afterWar(P.world && P.world.v2, g, P.year - k); { const f = n.fid && !n.parted && I().facDef(n.fid); e.war = !!f && warOf(P.world, n.fid, n.t || f.t, P.year - k); } if (o.nur) e.nur *= o.nur; if (o.guide) e.guide = Math.max(e.guide || 0, o.guide); if (o.cap != null) e.cap = Math.min(e.cap, o.cap);
    { const nb = nobleOf(n); if (nb) { house(g, { seat: nb }, e, tierOf(n)); if (g.wash) e.tr = [e.tr[0], e.tr[1], e.tr[2] * 1.1]; } } // 살면서 만난 명문 자제도 집안의 뒷받침을 받는다
    yearOf(g, e); lived(P, n, g, P.year - k, e); earn(g, n.traits, P.year - k, e.u);
  }
  up = settle(P, n, g, joint(g) < c0); GR.tellGot(P, n); return up;
};
GR.year = P => { const out = []; for (const n of P.bonds || []) if (GR.step(P, n)) out.push(n); return out; };
GR.fought = function (P, n, r = {}) {
  if (!n || n.beast || n.legend) return 0;
  if (n.v2id) return wFought(P, n, r);
  if (n.alive === false || !((n.realm || 0) > 0 || n.martial)) return 0;
  const g = state(P, n), e = envOf(P, n, P.year), k = g.n || 0; if (again(P, g, r)) return onlyHurt(P, n, g, r);
  const w = battle(g, Object.assign(e, { win: !!r.win, gap: r.gap || 0, real: !!r.real, me: r.me !== false, war: !!r.war, u: rnd(P, n, `${P.year}f${k}`) }));
  if (r.real) note(g, P.year, r.war ? '전쟁' : '나', !!r.win, w);
  if (settle(P, n, g, w === 3) && !g.hwa) announce(P, n, g);
  return w;
};
// 가르침. 스승은 모자란 데를 본다: 가장 처진 축에 많이 든다
GR.teach = function (P, n, amt = 0.4, src = '가르침') {
  if (!n || n.alive === false || n.legend) return false;
  if (n.v2id) { return wTeach(P, n, amt); }
  const g = state(P, n), e = envOf(P, n, P.year), low = lowest(g), f = clamp(0.4 + stepOf(Math.min(joint(g), 17)) * 1.3, 0.5, 1.2);
  for (const k of ['e', 'b', 'q']) { const v = amt * f * (k === low ? 0.8 : 0.35) * apF(e.apt[k === 'e' ? 1 : k === 'b' ? 0 : 2]) * (k === 'q' ? 0.7 : 1); g[k] = Math.min(e.cap, g[k] + v); }
  g.src = g.src || {}; g.src[src] = (g.src[src] || 0) + amt;
  return settle(P, n, g) && !g.hwa;
};
// 영약은 내공을 채우고 몸을 조금 씻는다. 깨달음은 채워 주지 않는다. 같은 사람에게 거듭 주면 덜 듣는다
const PILL = [0.4, 0.7, 1.1, 1.7, 2.6, 3.6];
GR.pill = function (P, n, gi = 2) {
  if (!n || n.alive === false) return false; if (n.v2id) return wTeach(P, n, 0, (PILL[clamp(gi, 0, 5)] || 1));
  const g = state(P, n), cap = capOf(P, n), v = (PILL[clamp(gi, 0, 5)] || 1) / (1 + 0.8 * (g.pill || 0)) * clamp(1.25 - g.q / 24, 0.45, 1.2);
  if (g.hurt > 0) GR.heal(P, n, 1); g.pill = (g.pill || 0) + 1; g.q = Math.min(cap, g.q + v); g.b = Math.min(cap, g.b + v * 0.35); g.src = g.src || {}; g.src.영약 = (g.src.영약 || 0) + v;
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
const ruled = id => !!row(id); // 2026-12-26 사용자: 주연도 이름난 사람도 해에 묶지 않고, 타고난 특성과 자질로 플레이어처럼 자란다. 설계표는 시작할 때의 경지와 재질을 짐작하는 데만 쓴다
const wState = (P, id) => { const X = P && P.world && P.world.v2, q = X && X.people && X.people[id]; if (!q) return null; return q.gr = q.gr || { d: 0 }; };
const design = (id, y) => { const p = row(id), V = G.V2; return PEER.has(id) ? V.peerDesign(p, y) : V.designAt(p, y); };
const topOf = {}; // 그 사람이 설계에서 끝내 닿는 칸
const designTop = id => { if (topOf[id] == null) { const p = row(id); let m = 0; for (const y of [p.born + 40, p.born + 60, (p.died || p.born + 85) - 1]) m = Math.max(m, design(id, y)); const L = (G.V2_LEADS || {})[id]; if (L && LIFE.BORN) for (const [y] of (L.arts || {}).realms || []) m = Math.max(m, design(id, y)); topOf[id] = m; } return topOf[id]; };
// ---------- 타고난 것 ----------
// 주연의 특성과 자질은 설정(leads.js, lead_born.js)이 적은 그대로다. 그 밖의 이름난 사람은 생의 씨앗에서 뽑는다. 재질이 좋은 사람일수록 좋은 특성이 붙기 쉽다
const GIFT = [['오성 천재', 0.4], ['무골', 1], ['내가의 재능', 1], ['싸움 감각', 1]], HABIT = [['근면', 1], ['꾸준함', 1], ['끈기', 1], ['집념', 0.7], ['승부욕', 1], ['대기만성', 0.5]], FLAWS = [['게으름', 1], ['잔병치레', 0.6]];
const pickW = (l, u) => { let t = u * l.reduce((a, x) => a + x[1], 0); for (const x of l) if ((t -= x[1]) <= 0) return x[0]; return l[0][0]; };
const WEAPON = [[/검/, '검재'], [/도법|도객|도왕|도신|칼/, '도재'], [/창/, '창재'], [/권|장법|주먹/, '권재'], [/암기/, '암기의 재능'], [/독/, '독공의 재능']];
// 재질(보통 재질이 60). 또래는 인물표의 재능, 나이 든 사람은 설계에서 끝내 닿은 자리로 짐작한다
const talOf = id => { const p = row(id); if (p.talent) return p.talent * 0.92 + 5; const t = designTop(id); return t >= HYEON ? 96 : t >= 20 ? 88 : t >= HWA ? 83 : t >= 15 ? 74 : t >= JEOL ? 65 : 56; };
GR.born = function (seedN, id) {
  const p = row(id); if (!p) return null;
  if (isLead(id)) return { apt: ['근골', '오성', '심성'].map(k => LIFE.BORN.apt({ seed: seedN }, id)[k]), traits: G.V2_LEADS[id].traits.born };
  const m = talOf(id), h = t => strH(`${seedN}|${id}|타고남|${t}`), tr = [];
  if (h('재주') < clamp((m - 50) / 60, 0.05, 0.6)) { const w = WEAPON.find(x => x[0].test(`${p.art || ''} ${p.ep || ''}`)); tr.push(w && h('병기') < 0.6 ? w[1] : pickW(GIFT, h('재주둘'))); }
  if (h('버릇') < 0.55) tr.push(pickW(HABIT, h('버릇둘'))); if (h('흠') < clamp(0.3 - (m - 50) / 200, 0.05, 0.3)) tr.push(pickW(FLAWS, h('흠둘')));
  return { apt: ['근골', '오성', '심성'].map(x => Math.round(clamp(m + (strH(`${seedN}|${id}|${x}`) - 0.5) * 14, 25, 100))), traits: tr };
};
const NAMED_PACE = 0.85; // 이름난 사람은 타고난 재질이 높아 배우는 곳의 몫을 조금 줄여 센다
// 그 사람의 스승(v2/data/leads.js ties). 살아 있고 나보다 높을 때만 가르칠 것이 있다. 솜씨는 깨달음과 성품에서 나온다: 가르치는 기쁨을 아는 사람은 잘 가르치고, 차갑거나 거친 사람은 덜 가르친다
let MST = null;
const mastersOf = id => { if (!MST) { MST = {}; for (const k in G.V2_LEADS || {}) for (const t of G.V2_LEADS[k].ties || []) if (t.k === '스승') (MST[k] = MST[k] || []).push(t.id); } return MST[id] || []; };
const skill = (X, id) => { const l = (G.V2_LEADS || {})[id], ts = l && l.traits ? l.traits.born.concat((l.traits.gain || []).map(x => x.n)) : [], b = GR.born(X.seed, id); return clamp(0.45 + ((b ? b.apt[1] : 60) - 50) / 120 + (ts.some(t => /가르치는 기쁨|친전제자|자애로운/.test(t)) ? 0.25 : 0) + (ts.some(t => /온후|정이 많음|꼼꼼함|기다릴 줄/.test(t)) ? 0.1 : 0) - (ts.some(t => /냉혈|광기|오만|불같음/.test(t)) ? 0.15 : 0), 0.3, 1); };
GR.master = function (X, id, y) { let v = 0, who = null; const mine = X && X.people[id] && X.people[id].gr ? X.people[id].gr.c || 0 : 0; for (const m of mastersOf(id)) { const r = X && X.people[m]; if (!r || r.diedY != null || !row(m)) continue; const up = GR.cellAt(X, m, y) - mine; if (up <= 0) continue; const s = skill(X, m) * clamp(0.55 + up / 8, 0.55, 1); if (s > v) { v = s; who = m; } } return { v, who }; };
const wEnv = (seedN, q, p, y, side) => {
  const u = t => strH(`${seedN}|${p.id}|${y}|${t}`), f = I().facDef(p.fid), t = f && SR() ? SR().tierOf(f) : null;
  if (!q.born) { const b = GR.born(seedN, p.id); q.apt = b.apt; q.traits = b.traits; q.born = 1; }
  const n = { traits: withGot(q.traits, q) };
  const luck = !!p.hwaY && y - p.born >= 20 && !['nine', 'nineTop', 'clan5', 'demon', 'big'].includes(t); // 명문 밖에서 한 시대의 고수가 되는 사람(낭인, 사파의 방주, 관의 고수)은 기연이나 숨은 스승을 만난 사람이다
  return { named: 0.36, /* 이름난 사람은 재질이 높아 벽 앞에 일찍 닿는다. 그만큼 화경의 벽을 두껍게 세어 천하의 화경 수를 맞춘다 */ age: y - p.born, nur: NAMED_PACE * Math.max(luck ? 0.95 * PLACE.nine : 0, t ? PLACE[t] : p.home ? 0.55 : FREE) * (/속가/.test(p.seat || '') ? 0.8 : /졸개|일꾼|짐꾼/.test(p.seat || '') ? 0.9 : 1), guide: luck ? 18 : t ? GUIDE[t] : 11, apt: q.apt, g: t && ['nine', 'nineTop', 'clan5', 'demon'].includes(t) ? 4 : 2, school: Math.max(luck ? 0.85 : 0, (SCHOOL[t] || 0) * (/속가|방계|외문/.test(p.seat || '') ? 0.6 : 1)), tr: traitF(n, p.id), late: isLate(n), brk: breakOf(strH(`${seedN}|${p.id}|화경의 벽`), q.apt[1]), aw: q.aw || 1, ent: q.ent, ahead: ahead(p.id, q), cap: designTop(p.id) >= HYEON ? 23.99 : HYEON - 0.01, u, side, care: p.fid === 'tang' || p.fid === 'yaowang' ? 0.6 : CARE[t] || 0 }; // 이름난 사람이 저 혼자 생사경에 들지는 않는다
};
// ---------- 집안과 사문의 뒷받침 ----------
// 2026-12-26 사용자: 명문가 자제는 영단과 내단을 먹고 어른들의 지도를 받으며 큰다. 어느 집인가(HOUSE)와 그 집에서 어떤 자식인가(CORE)가 몫을 정한다
//  벌모세수: 일곱 살 전후에 막힌 맥을 씻어 준다. 몸이 자라는 걸음이 평생 조금 넓다
//  영단: 열, 열넷, 열여덟, 스물둘. 어른들이 모자란 데를 보고 고르므로 처진 축에 많이 든다. 거듭 먹을수록 덜 듣는다
//  대표 영단: 후계자가 일류에 올라 약기운을 버틸 몸이 되면 평생 한 번
//  지도: 여덟 살부터 서른까지 해마다 처진 축을 짚어 준다
const HOUSE = { nineTop: 1, nine: 0.9, clan5: 1, demon: 1, big: 0.8, cult: 0.8, league: 0.6, union: 0.5, gangBig: 0.4, mid: 0.4, midClan: 0.5 };
const CORE = s => /방계|속가|외문|시동|시녀|졸개|일꾼|짐꾼/.test(s) ? 0.2 : /직계|후계|장남|장손|핏줄|손자|손녀|아들|딸|손제자|전인|직전/.test(s) ? 1 : 0.5;
const HEIR = /후계|장남|장손|가주|교주|궁주|장문/, DAN = { 10: 0.5, 14: 0.7, 18: 0.9, 22: 1.1 };
function feed(q, v, cap) { // 약 하나. 처진 축에 절반 넘게 간다. 깨달음은 약으로 채워지지 않는다
  v = v / (1 + 0.4 * (q.pill || 0) * (ownOf(q.traits, 'sate') || 1)) * clamp(1.25 - q.q / 24, 0.45, 1.2); q.pill = (q.pill || 0) + 1;
  const weak = q.b < q.q; q.b = Math.min(cap, q.b + v * (weak ? 0.8 : 0.35)); q.q = Math.min(cap, q.q + v * (weak ? 0.4 : 1));
}
function house(q, p, en, tier) {
  const a = en.age, w = (HOUSE[tier] || 0) * CORE(p.seat || ''); if (!w || a > 60) return;
  if (a <= 8 && w >= 0.5 && !q.wash) q.wash = 1;
  if (DAN[a]) feed(q, DAN[a] * w, en.cap);
  if (w >= 0.8 && !q.top && q.c >= 9 && HEIR.test(p.seat || '')) { q.top = 1; feed(q, 2.6, en.cap); }
  if (a >= 8 && a <= 30) { const low = lowest(q), f = 0.12 * w * clamp(0.4 + stepOf(Math.min(joint(q), 17)) * 1.3, 0.5, 1.2); q[low] = Math.min(en.cap, q[low] + f * apF(en.apt[low === 'e' ? 1 : low === 'b' ? 0 : 2])); }
}
// 스승이 해마다 처진 데를 짚어 준다. 잘 가르치는 스승일수록 많이 남는다. 집안 어른의 지도(house)와 달리 나이에 끝이 없고 스승이 죽거나 넘어서면 끝난다
function lesson(q, en) { const low = lowest(q), f = 0.14 * en.mst * clamp(0.4 + stepOf(Math.min(joint(q), 17)) * 1.3, 0.35, 1.2) * (joint(q) >= 14 ? 0.5 : 1); q[low] = Math.min(en.cap, q[low] + f * apF(en.apt[low === 'e' ? 1 : low === 'b' ? 0 : 2])); }
// 무공을 익히지 않는 또래(비단 가게 딸)는 자라지 않는다
const noArt = p => /^없음/.test(p.art || '');
// 누구와 겨루었는가. 되도록 이름 있는 사람이다: 맞수, 전쟁과 원한의 상대편, 같은 문파의 비슷한 또래. 마땅한 사람이 없으면 이름 모를 상대다
// 상대에게도 같은 싸움이 남고, 상대는 그해 제 몫의 싸움을 이것으로 치른 셈이다
const sideOfP = p => p.side || ((I().facDef(p.fid) || {}).t) || null;
const RIV = (() => { let M = null; return () => { if (!M) { M = {}; for (const k in G.V2_LEADS || {}) for (const t of G.V2_LEADS[k].ties || []) if (/맞수|원수/.test(t.k)) { (M[k] = M[k] || {})[t.id] = t.k; (M[t.id] = M[t.id] || {})[k] = t.k; } } return M; }; })();
let ROWS = null; // 이름 있는 사람들을 차례대로: [id, 사람, 무공을 익히는가]
function foeFor(X, y, id, q, side, u, real) {
  if (!ROWS) ROWS = Object.keys(BY).map(o => [o, BY[o], !noArt(BY[o])]);
  const p = BY[id], R0 = RIV()[id] || {}, l = [];
  for (const [o, b, art] of ROWS) { if (!art || o === id || G.V2.isPlayer(X.P, o)) continue; const r = X.people[o], g = r && r.gr; if (!g || g.c == null || r.diedY != null || g.hurt > 0 || g.fy === y || g.c < 3 || Math.abs(g.c - q.c) > 4) continue; const age = y - b.born; if (age < 15 || age > 70) continue;
    const t = R0[o], s = sideOfP(b), foe = s && side && s !== side && ['정', '사', '마'].includes(s) && ['정', '사', '마'].includes(side);
    const w = real ? (t === '원수' ? 6 : foe ? 1 : 0) : t === '맞수' ? 6 : b.fid && b.fid === p.fid ? 1.5 : s === side && Math.abs(b.born - p.born) <= 8 ? 0.4 : 0; if (w) l.push([o, w, g]); }
  if (!l.length || u('이름') > 0.7) return null; return l.find((() => { let t = u('누구') * l.reduce((a, x) => a + x[1], 0); return x => (t -= x[1]) <= 0; })()) || l[0];
}
function bout(X, y, id, q, en, side, k, real, war) {
  const u = t => en.u(t + (real ? k : '비')), f = foeFor(X, y, id, q, side, u, real), gap = f ? f[2].c - q.c : real ? Math.round((en.u('차' + k) + en.u('이' + k) - 1) * 4) : Math.round((en.u('비차') - 0.5) * 5);
  const win = real ? en.u('승' + k) < clamp(0.62 - gap * 0.09, 0.12, 0.9) : en.u('비승') < (f ? clamp(0.5 - gap * 0.1, 0.08, 0.92) : 0.5), kind = war ? '전쟁' : real ? '싸움' : '비무';
  const w = battle(q, Object.assign({}, en, { win, gap, real, war, u })); if (real || f) note(q, y, kind, win, w, f && f[0]);
  if (!f) return; const o = f[0], g = f[2], oe = wEnv(X.seed, g, BY[o], y, sideOfP(BY[o])), ou = oe.u, w2 = battle(g, Object.assign(oe, { win: !win, gap: -gap, real, war, u: t => ou('맞' + t) })); g.fy = y; note(g, y, kind, !win, w2, id);
  g.c = Math.max(g.c >= HWA ? HWA : 0, w2 === 3 ? Math.floor(joint(g) + 1e-9) : Math.max(g.c, Math.floor(joint(g) + 1e-9)));
}
GR.world = function (ctx, y) {
  const X = ctx && ctx.v2; if (!X || !G.V2 || !G.V2.designAt) return; row('');
  for (const id in BY) {
    const p = BY[id], r = X.people[id]; if (!r || r.diedY != null || p.born > y || G.V2.isPlayer(X.P, id)) continue;
    const age = y - p.born; if (age < 4) continue;
    const q = r.gr = r.gr || { d: 0 }, ent = enterOf(X.seed, id, q); if (age < ent) continue; // 무공에 들기 전에는 자라지 않는다
    if (q.y != null && q.y >= y) continue;
    const f = ctx.F[p.fid], side = p.side || (f && f.t) || null, war = age >= 15 && age <= 70 && warOf(ctx, p.fid, side, y), en = wEnv(X.seed, q, p, y, side);
    if (ruled(id)) {
      if (q.c == null) { const d0 = Math.floor((q.d || 0) + 1e-9); q.e = q.b = q.q = 0; q.c = 0; if (age > ent + 1) seed(q, Math.max(0, design(id, Math.max(y, 1490)) + d0), t => strH(`${X.seed}|${id}|0|${t}`), false); q.up = y; } // 세계가 열릴 때(또는 옛 저장을 처음 셈할 때) 한 번만 설계의 자리에 세운다
      q.y = y; if (noArt(p)) continue;
      if (q.ent0 && age < q.ent0) { en.nur = Math.min(en.nur, FREE * 0.6); en.school = 0; en.guide = 6; yearOf(q, en); q.c = Math.max(q.c, Math.floor(joint(q) + 1e-9)); continue; } // 문파에 들기 전, 내가 조금 일러 준 토납법을 혼자 되풀이하는 해들
      en.war = war; en.aw = afterWar(X, q, y); { const M = GR.master(X, id, y); en.mst = M.v; if (M.v && age >= 8) lesson(q, en); if (q.tb != null && y - q.tb <= 2) en.mst = Math.max(en.mst, q.tbv || 0); } /* 두 해 안에 내가 가르쳤으면 나도 스승이다 */ house(q, p, en, f && SR() ? SR().tierOf(f) : null); if (q.wash) en.tr = [en.tr[0], en.tr[1], en.tr[2] * 1.1]; yearOf(q, en);
      if (age >= 15 && !(q.hurt > 0) && q.plan !== '폐관' && q.plan !== '요양' && q.fy !== y) { // fy: 올해 이미 누구의 상대로 불려 나가 겨루었다
        const n = war ? (en.u('전') < (age < 22 ? 0.4 : 0.6) ? 1 : 0) + (en.u('전둘') < 0.2 ? 1 : 0) : en.u('전') < (side === '사' ? 0.13 : 0.04) + (q.plan === '실전' ? 0.1 : 0) + (hasT(q.traits, /설중매|협기/) ? 0.02 : 0) ? 1 : 0;
        for (let k = 0; k < n; k++) bout(X, y, id, q, en, side, k, true, war);
        if (!n && en.u('비무') < 0.5) bout(X, y, id, q, en, side, 9, false, false);
      }
      rebirth(q, y); const c = Math.max(q.c >= HWA ? HWA : 0, Math.floor(joint(q) + 1e-9)); if (c !== q.c && (c > q.c || q.hurt >= 3)) { if (Math.floor(c / 3) > Math.floor(q.c / 3)) q.up = y; q.c = c; }
      earn(q, isLead(id) ? LIFE.BORN.traits(id, y, q.c) : q.traits, y, en.u);
      continue;
    }
  }
};
// 그해의 칸. 지금 생의 지금 해가 아니면 설계만 본다
GR.cellOf = function (P, id, y) {
  return GR.cellAt(P && P.world && P.world.v2 && P.year === y ? P.world.v2 : null, id, y);
};
GR.cellAt = function (X, id, y) {
  if (X && G.V2.isPlayer(X.P, id) && X.P.year === y) return curCell(X.P);
  const p = row(id); if (!p) return 0; const D = design(id, y), q = X ? (X.people[id] || {}).gr : null;
  return q && q.c != null ? q.c : D;
};
GR.cell = (P, n) => { if (!n) return 0; const id = n.v2id || (n.born != null && n.id); if (id && row(id)) return n.v2id ? Math.max(GR.cellOf(P, id, P.year), 0) : GR.cellOf(P, id, P.year); return curCell(n); };
// 내가 아는 세계 인물의 경지를 세계와 맞춘다. 경지가 올랐으면 true
GR.sync = function (P, n) {
  const id = n && n.v2id; if (!id || !row(id)) return false; const q = wState(P, id), r0 = n.realm || 0; if (!q) return false;
  const c = GR.cellOf(P, id, P.year), was = curCell(n); if (!n.gSeen) n.gSeen = [c, P.year];
  // 다른 사건이 이 사람을 끌어올렸으면 세계에도 적는다
  if (q.sc != null && was > q.sc && was > c) { if (ruled(id)) { q.e = Math.max(q.e || 0, was + 0.1); q.b = Math.max(q.b || 0, was + 0.1); q.q = Math.max(q.q || 0, was + 0.1); q.c = was; } }
  const d = GR.cellOf(P, id, P.year); n.realm = Math.floor(d / 3); n.stage = d % 3; n.capR = Math.max(n.realm, 0); n.g = Math.max(n.g || 0, (I().COMMON_GRADE || [])[n.realm] || 0); q.sc = d;
  if (n.shown != null && n.shown > n.realm) n.shown = n.realm;
  return n.realm > r0;
};
// 이름난 사람을 가르치거나 영약을 준다. 아는 사람을 가르칠 때(GR.teach)와 같은 셈이다
function wTeach(P, n, amt, pill) {
  const id = n.v2id, q = wState(P, id); if (!q || !row(id) || noArt(row(id))) return false;
  if (q.c == null) { const a = P.year - row(id).born; if (pill || !amt || a < 4 || !(P.realm > 0 || (P.arts || []).some(x => !x.lock))) return false; q.ent0 = enterOf(P.world.v2.seed, id, q); q.ent = Math.min(q.ent0, a); q.e = q.b = q.q = q.c = 0; q.y = q.up = P.year; } // 아직 무공에 들지 않은 아이를 내가 먼저 가르쳤다
  if ((P.realm || 0) * 3 + (P.stage || 0) > q.c) { q.hlp = (q.hlp || 0) + (pill ? 0.3 : 1.2 * amt); if (!pill) { q.tb = P.year; q.tbv = clamp(0.6 * (LIFE.T && LIFE.T.teach ? LIFE.T.teach(P) : 1) + 0.03 * ((P.realm || 0) * 3 + (P.stage || 0) - q.c), 0.4, 1); } } // 윗사람이 짚어 준 것은 벽 앞의 세월을 줄인다
  const e = wEnv(P.world.v2.seed, q, row(id), P.year), low = lowest(q), f = clamp(0.4 + stepOf(Math.min(joint(q), 17)) * 1.3, 0.5, 1.2), r0 = n.realm || 0;
  if (pill) { if (q.hurt > 0) GR.heal(P, n, 1); const v = pill / (1 + 0.8 * (q.pill || 0) * (ownOf(q.traits, 'sate') || 1)) * clamp(1.25 - q.q / 24, 0.45, 1.2); q.pill = (q.pill || 0) + 1; q.q = Math.min(e.cap, q.q + v); q.b = Math.min(e.cap, q.b + v * 0.35); }
  else for (const k of ['e', 'b', 'q']) q[k] = Math.max(q[k], Math.min(e.cap, q[k] + amt * f * (k === low ? 0.8 : 0.35) * apF(e.apt[k === 'e' ? 1 : k === 'b' ? 0 : 2]) * (k === 'q' ? 0.7 : 1)));
  rebirth(q, P.year); const c = Math.floor(joint(q) + 1e-9); if (c > q.c) { if (Math.floor(c / 3) > Math.floor(q.c / 3)) q.up = P.year; q.c = c; }
  GR.sync(P, n); return (n.realm || 0) > r0;
}
// 나와 그 사람 사이의 가르침. 가르친 쪽도 제 것을 다시 본다
GR.taughtMe = function (P, n) { // 그 사람이 나를 가르쳤다: 내 주무공의 성취가 오르고, 그 사람에게도 조금 남는다
  const i = I(), m = i.mainArt(P); if (m && !m.lock && (n.realm || 0) >= P.realm) { const cap = i.sungCap(P, m) / 12 * i.artMax(m.def); m.sung = Math.max(m.sung, Math.min(cap, m.sung + i.artMax(m.def) / 24)); }
  return GR.teach(P, n, 0.1, '가르침');
};
// 다음 큰 경지까지 반 칸이 남지 않았다
GR.atWall = (P, id) => { const q = wState(P, id); if (!q || q.c == null) return false; const j = joint(q), next = (Math.floor(q.c / 3) + 1) * 3; return next >= 6 && next - j <= 0.5; };
GR.taughtBy = (P, n, amt = 0.5) => (n.realm || 0) * 3 + (n.stage || 0) < (P.realm || 0) * 3 + (P.stage || 0) && GR.teach(P, n, amt, '지도'); // 내가 그 사람을 가르쳤다
// 나와 거듭 겨루어도 성장에 남는 것은 한 해에 한 번이다. 다치는 것은 셈과 상관없다
const again = (P, g, r) => { if (r.me === false) return false; if (g.myY === P.year) return true; g.myY = P.year; return false; };
function onlyHurt(P, n, g, r) { if (r.win || !r.real) return 0; const u = t => strH(`${P.seed}|${n.v2id || n.id}|${P.year}|${P.fights || 0}|거듭|${t}`), x = u('상처'); if (x >= 0.42) return 0; const lv = x < 0.2 ? 2 : 1; injure(g, lv, woundKind(g, u), partOf(u)); return lv; }
function wFought(P, n, r) {
  const id = n.v2id; if (!row(id) || n.alive === false) return 0; const q = wState(P, id); if (!q) return 0;
  const p = row(id), en = wEnv(P.world.v2.seed, q, p, P.year), k = q.n || 0; en.u = t => strH(`${P.seed}|${id}|${P.year}f${k}|${t}`);
  const sick = (q.hurt || 0) >= 2; // 깊이 다친 사람을 이긴 것은 이긴 것으로 치지 않는다
  if (r.me !== false && !sick) q.meL = r.win ? 0 : (q.meL || 0) + 1; // 나에게 거듭 진 수. 한 번 이기면 털어 낸다
  let w = 0; if (again(P, q, r)) { w = onlyHurt(P, n, q, r); if (r.real) note(q, P.year, '나', !!r.win, w); return w; }
  if (r.me !== false && (P.realm || 0) * 3 + (P.stage || 0) > (q.c || 0)) q.hlp = (q.hlp || 0) + 0.03; // 나보다 강한 사람의 칼을 받아 본 것도 도움이다
  if (ruled(id) && q.c != null) { w = battle(q, Object.assign(en, { win: !!r.win, gap: r.gap || 0, real: !!r.real, me: r.me !== false })); rebirth(q, P.year); const c = Math.floor(joint(q) + 1e-9); if (c > q.c || w === 3) q.c = Math.max(q.c >= HWA ? HWA : 0, c); }
  if (r.real) note(q, P.year, '나', !!r.win, w);
  GR.sync(P, n); return w;
}

// ---------- 세계가 굴리는 이름 없는 세력의 사람(engine/world/worldgen.js) ----------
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

// 대문파의 수장 자리를 물려받는 해. 앞 수장과 집안 어른이 가전 절기의 끝과 공력을 전해, 초절정 완숙을 넘긴 후계는 마지막 벽을 넘는다(docs/design/world/v2-scale.md 8절)
GR.inherit = function (X, id, y) {
  const q = ((X && X.people[id]) || {}).gr; if (!q || q.c == null || q.c < 16 || q.c >= HWA) return false;
  for (const k of ['q', 'e']) q[k] = Math.max(q[k] || 0, HWA + 0.05); q.hurt = 0; q.wk = q.wp = null; rebirth(q, y); q.c = Math.max(HWA, Math.floor(joint(q) + 1e-9)); q.up = y; q.why = '계승'; return true;
};

// ---------- 다친 사람을 보고 돌보는 일 ----------
const grOf = (P, n) => !n ? null : n.v2id && row(n.v2id) ? wState(P, n.v2id) : n.gr || null;
GR.hurtOf = (P, n) => { const g = grOf(P, n); return g && g.hurt > 0 ? { lv: g.hurt, k: g.wk || '외상', part: g.wp || null } : null; };
GR.hurtMul = (P, n) => { const h = P && GR.hurtOf(P, n); return h ? HURT_POW[Math.min(3, h.lv)] : 1; }; // npcWuwei(engine/life.js)가 읽는다
GR.injure = (P, n, lv, k, part) => { const g = grOf(P, n); if (!g || n.alive === false) return false; injure(g, lv, k, part); return true; };
GR.heal = (P, n, v = 1) => { const g = grOf(P, n); if (!g || !(g.hurt > 0)) return false; g.hurt = Math.max(0, g.hurt - v); if (!g.hurt) g.wk = g.wp = null; return true; };
GR.lostToMe = (P, n) => (grOf(P, n) || {}).meL > 0;
// 두 해 안에 이름 있는 사람에게 진 싸움. 되짚는 이야기에 쓴다
GR.lastLoss = (P, n) => { const g = grOf(P, n), l = ((g && g.log) || []).filter(x => x[4] && !x[2] && P.year - x[0] <= 2 && row(x[4])).pop(); return l ? row(l[4]).name : null; };
GR.planOf = (P, n) => (grOf(P, n) || {}).plan || null;
const DOING = { 초식: '요즘은 한 초식만 붙들고 되풀이한다고 한다.', 처진데: '요즘은 남보다 처진 데를 메우느라 바쁘다.', 폐관: '요즘은 문을 닫고 좀처럼 나오지 않는다.', 실전: '요즘은 바깥에서 칼을 섞고 다닌다고 한다.', 약: '요즘은 약과 독을 다루며 몸을 다진다.', 요양: '몸을 추스르느라 수련을 쉬고 있다.' };
// 인연 카드에 적는 두세 마디: 올해 하는 일, 지금 다친 데, 가장 가까운 이름 있는 싸움
GR.lifeLine = function (P, n) {
  const g = grOf(P, n); if (!g || n.alive === false || !((n.realm || 0) > 0) || n.beast) return ''; const out = [], h = GR.hurtOf(P, n);
  if (h) out.push(h.k === '내상' ? (h.lv >= 2 ? '내상이 깊어 기운을 마음대로 쓰지 못한다.' : '가벼운 내상이 남아 있다.') : h.lv >= 2 ? `${J(h.part || '몸', '을를')} 크게 다쳐 아직 힘을 쓰지 못한다.` : `${h.part || '몸'}의 상처가 덜 아물었다.`);
  else if (g.scar) out.push(`${g.scar}에 오래된 상처가 있다.`);
  if (DOING[g.plan] && !(h && g.plan !== '요양')) out.push(DOING[g.plan]);
  const l = (g.log || []).filter(x => x[4] && P.year - x[0] <= 2 && row(x[4])).pop(); if (l) { const who = row(l[4]).name, when = l[0] === P.year ? '올해' : l[0] === P.year - 1 ? '지난해' : '지지난해'; out.push(`${when} ${l[1] === '전쟁' ? '전장에서 ' : ''}${J(who, '과와')} ${l[1] === '비무' ? '비무해' : '싸워'} ${l[2] ? '이겼다' : '졌다'}고 한다.`); }
  return out.join(' ');
};

// ---------- 눈에 보이는 것 ----------
// 소식으로 듣는 말. 무엇이 그를 끌어올렸는지에 따라 다르다. 경지 이름을 부르는 것은 강호의 말이라 그대로 둔다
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
