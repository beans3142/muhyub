// 천마신교의 짜임을 그대로 산에 놓는다(2026-12-29 사용자: 「궁은 봉우리, 각 당 단은 적절히 흩뿌려서」 「다 붙여놓지 말라」).
// 네 궁, 여덟 각, 스물네 당, 스물네 단. 이름과 하는 일은 docs/design/world/v2-org-charts.md 5절과 v2-forces.md 2절을 따른다.
//   궁은 큰 봉우리 하나를 차지하고, 각은 그 곁 어깨에, 당과 단은 제 각 둘레의 비탈과 골짜기에 흩어진다. 터끼리는 스물네 칸 넘게 떨어진다
//   숨어야 할 곳과 가두는 곳, 터지는 것을 다루는 곳은 산비탈의 굴 안에 있고, 밖에는 굴문만 보인다($굴문)
//   줄: 이름 | 쓰임 | 하는 일 | 터(축대는 ; 로 나눈다. 글자는 v2/data/forts.js와 같다)
(G => { if (!G.FORTPK || !G.RANGES || !G.UNITS) return; const S = [
// 본산과 교도와 재물
{ n: '천산궁', k: '사', d: '본산과 천산 아래 교도의 살림, 교의 재물을 맡는다', at: [690, 690, 300], o: { bend: [[-99, 5], [-12, 0], [12, 5]] }, t: '16 5 32 | $천산궁채21x12@0,1:천산궁 i@±12,8;10 4 36 | M9x4@±11,1 F@±4,2 F@±4,5 i@±4,8;9 0 30 | K8x3@±9,1 k6x2@±9,5 J@±4,6', u: [
 { n: '성화각', d: '교리를 가르치고 교도의 아이들을 기른다', k: '사', at: [560, 880, 0], t: '13 4 22 | $성화대12x11@0,1:성화각 $마염로2x2@±9,6;9 0 24 | L7x3@±7,1 k5x2@±7,5 F@±3,3', u: `경전당|책|교리를 적은 책을 지키고 외우게 한다|10 0 18 | M9x5@0,1:경전당 h4x2@±6,7 i@±3,7
육영당|숙|교도의 아이들을 먹이고 가르친다|11 0 18 | K9x3@0,1:육영당 d7x4@-4,6 u@5,5 t@6,7 t@3,8
제사당|사|천마 대제와 달마다의 제례를 맡는다|10 0 16 | N8x6@0,1:제사당 $마염로2x2@±6,3 F@±3,8
천산수비단|대|천산으로 드는 길목을 지킨다|10 0 20 | K7x3@-5,1:천산수비단 a8x6@5,2 J@±9,1 k6x2@-5,6
성화단|대|본산 둘레를 돈다|10 0 18 | L8x3@0,1:성화단 d8x4@0,5 J@±7,2 F@±6,6
산문단|대|산문을 지키고 드나드는 사람을 가린다|9 0 20 | K6x3@±5,1:산문단 a7x4@-5,5 J@±9,6 k5x2@5,5` },
 { n: '천보각', d: '교의 재물과 상로를 쥔다', k: '살', at: [880, 560, 0], t: '12 3 24 | $천보고15x9@0,1:천보각 F@±9,3;9 0 26 | B6x3@±7,1 B6x3@±7,5 C@±3,3', u: `상로당|살|서역과 하서회랑으로 가는 상단의 길을 정한다|9 0 18 | L9x3@0,1:상로당 B4x2@±5,5 C@±2,6
고방당|살|곳간과 장부를 맡는다|10 0 20 | B9x4@0,1:고방당 B3x5@±7,2 B4x2@±3,7
마정당|마|산 아래 들에서 말과 낙타를 돌본다|10 0 20 | K7x3@0,1:마정당 Q3x2@-7,2 Q3x2@7,2 Q3x2@-7,5 Q3x2@7,5 j@0,6
상단호위단 일단|대|낙타 줄의 앞을 지킨다|9 0 16 | K7x3@0,1:상단호위단_일단 a8x4@0,4 C@±6,2
상단호위단 이단|대|낙타 줄의 가운데를 지킨다|9 0 18 | L7x3@-4,1:상단호위단_이단 d6x5@5,1 k7x2@-4,5
상단호위단 삼단|대|낙타 줄의 뒤를 지킨다|9 0 16 | K6x3@3,1:상단호위단_삼단 k3x6@-5,1 a7x4@3,4` }] },
// 무력의 본대
{ n: '만마궁', k: '대', d: '교의 무력 본대다. 출정하면 맨 앞에 선다', at: [250, 740, 390], o: { wall: '성', inner: '흑담 문길' }, t: '17 6 34 | $만마궁채23x13@0,1:만마궁 F@±14,4 F@±14,8;13 4 38 | a11x9@±10,2 S@±3,3 S@±3,6 S@±3,9;8 0 34 | K9x3@±9,1:만마궁_병기고/ D@±4,4 J@±15,3', u: [
 { n: '파천각', d: '정면에서 싸우는 주력이다', k: '대', at: [90, 680, 0], t: '12 4 24 | $파천당17x9@0,1:파천각 F@±10,5;9 0 24 | a9x6@±6,1', u: `도 연무당|연|혈마공의 도법을 가르친다|10 0 18 | L9x3@0,1:도_연무당 a12x5@0,4 S@±8,5
검 연무당|연|검을 쥔 무사들이 겨룬다|11 0 16 | M8x4@0,1:검_연무당 a8x5@0,5 S@±6,6
권 연무당|연|맨손으로 바위를 친다|10 0 16 | K7x3@-3,1:권_연무당 d7x5@3,4 n@-5,6 n@-3,7
파천일단|대|맨 앞에 서는 단이다|10 0 20 | K8x3@±5,1:파천일단 k8x2@±5,5 D@0,3 F@±1,7
파천이단|대|일단의 뒤를 받친다|11 0 16 | k3x9@±6,1:파천이단 a7x7@0,1 J@±3,9
파천삼단|대|셋째로 나가 싸움을 끝낸다|10 0 18 | L7x3@-4,1:파천삼단 L7x3@-4,5 a7x7@5,1` },
 { n: '멸혼각', d: '돌격과 기습을 맡는다', k: '대', at: [330, 880, 0], t: '13 4 20 | $멸혼루11x11@0,1:멸혼각 S@±8,4 S@±8,8;8 0 22 | k7x2@±6,1 k7x2@±6,4', u: `창 연무당|연|긴 창으로 말 위의 적을 끌어내린다|10 0 18 | L8x3@0,1:창_연무당 d12x5@0,4 S@±7,2
편 연무당|연|채찍과 사슬을 가르친다|10 0 16 | K7x3@0,1:편_연무당 $쇠사슬기둥5x1@0,5 S@±5,6
기마 연무당|마|산 아래 들에서 말 위의 싸움을 가르친다|11 0 22 | K7x3@-6,1:기마_연무당 a11x8@5,1 Q3x2@-8,5 Q3x2@-4,5
멸혼일단|대|밤길로 적의 뒤를 친다|9 0 16 | K8x3@0,1:멸혼일단 k3x4@±5,4 D@0,5
멸혼이단|대|일단이 연 틈으로 들어간다|9 0 18 | k7x2@-4,1:멸혼이단 k7x2@-4,4 a7x5@5,1
철기단|마|쇠로 싼 말을 탄다. 산 아래 들에 진을 친다|10 0 22 | L9x3@0,1:철기단 Q3x2@±8,2 Q3x2@±8,5 a9x4@0,5` }] },
// 독, 암기, 약
{ n: '암독궁', k: '독', d: '독과 암기와 약을 맡는다', at: [740, 250, 390], o: { bend: [[-99, 3], [-10, 0], [11, 2]], rough: 1 }, t: '19 5 30 | $암독궁채18x17@0,1:암독궁 v@±12,5 v@±12,10;11 3 36 2 | f9x7@-11,2 f9x7@11,2 j@±4,3 j@±4,6;9 0 28 -2 | R7x3@±8,1 h6x2@±8,5', u: [
 { n: '만독각', d: '독과 약을 다룬다', k: '독', at: [680, 90, 0], t: '12 3 22 | $독탑셋13x10@0,1:만독각 v@±9,3;9 0 24 | f8x6@±7,1', u: `약전당|약|약재를 거두고 말린다|10 0 18 | B9x3@0,1:약전당 f6x4@-4,5 f6x4@4,5
독전당|독|독을 모으고 빚는다|10 0 18 | R7x4@0,1:독전당 v@±3,6 v@±5,6 j@0,7
의당|약|다친 무사를 고친다|10 0 18 | L9x3@0,1:의당 h6x2@-4,5 h6x2@4,5 u@0,7
독인단|독|독을 몸에 익힌 자들이다|12 0 18 | $굴문11x6@0,1:독인단 v@±4,8 v@±7,3
약초단|약|천산의 벼랑에서 약초를 캔다|10 0 18 | f12x4@0,5 K6x3@-4,1:약초단 B4x2@4,1
의무단|약|싸움터를 따라가 다친 이를 돌본다|9 0 16 | K7x3@0,1:의무단 X@-4,5 X@-2,5 X@2,5 X@4,5` },
 { n: '천기각', d: '암기와 기관을 만든다', k: '공', at: [880, 330, 0], t: '12 4 20 | $천기루11x11@0,1:천기각 J@±8,3;8 0 22 | L7x3@±6,1 S@±3,5', u: `기관당|공|문과 함정과 수레를 만든다|10 0 18 | L9x4@0,1:기관당 C@-5,6 *@-1,6 *@1,7 B5x2@5,6
암기당|공|바늘과 비수를 벼린다|9 0 16 | R7x3@0,1:암기당 S@-4,5 S@-2,5 S@2,5 S@4,5
화약당|공|외딴 돌집에서 화약을 다룬다|11 0 18 | $굴문9x5@0,1:화약당 j@±4,7 R3x2@6,7
암기단|대|어둠 속에서 던진다|9 0 16 | K7x3@0,1:암기단 d9x4@0,4
공병단|공|길을 내고 다리를 놓는다|9 0 18 | L7x3@-4,1:공병단 C@4,2 C@6,2 B5x2@4,5
노궁단|대|큰 쇠뇌를 끈다|10 0 20 | K7x3@-5,1:노궁단 a7x7@5,1 J@-8,6 J@-3,6` }] },
// 귀와 눈, 교의 법
{ n: '귀영궁', k: '객', d: '교의 귀와 눈이다. 교의 법도 함께 쥔다', at: [270, 270, 340], o: { bend: [[-99, 6], [-10, 2], [0, 0], [8, 3]] }, t: '18 5 30 | $귀영궁채17x16@0,1:귀영궁 n@±11,6 n@±11,10;9 3 34 3 | k8x2@±10,1 k8x2@±10,4 F@±4,3;9 0 28 -3 | L7x3@±8,1 J@±4,5', u: [
 { n: '천리각', d: '첩보와 소문을 모은다', k: '객', at: [110, 370, 0], t: '11 4 18 | $천리대9x9@0,1:천리각 J@±7,2;8 0 20 | L6x3@±6,1 F@±2,4', u: `서역당|객|서쪽 길의 소문을 모은다|9 0 16 | V5x5@0,1:서역당 C@±5,4
중원당|객|중원에서 온 소식을 풀어 읽는다|10 0 18 | L9x3@0,1:중원당 h5x2@±5,5 i@±1,7
새외당|객|다섯 궁의 움직임을 살핀다|9 0 16 | K6x3@0,1:새외당 Y2x2@-5,4 Y2x2@5,4
잠영단 일단|정|얼굴을 바꾸고 산다|11 0 18 | $굴문9x5@0,1:잠영단_일단 n@±5,7
잠영단 이단|정|상단에 섞여 길을 나선다|11 0 18 | $굴문9x5@0,1:잠영단_이단 C@-4,7 n@4,7
잠영단 삼단|정|이름을 남기지 않는다|11 0 18 | $굴문9x5@0,1:잠영단_삼단 n@-5,7 k4x2@5,7` },
 { n: '혈옥각', d: '심문을 맡고 배교자를 가둔다', k: '법', at: [370, 110, 0], o: { stone: '#77706b' }, t: '13 3 22 | $혈옥옥16x10@0,1:혈옥각 J@±10,4;8 0 22 | R6x3@±7,1 F@±3,3', u: `형당|법|교의 벌을 내린다|10 0 16 | N7x5@0,1:형당 n@±4,7 F@±2,7
옥당|법|옥의 문과 열쇠를 맡는다|12 0 20 | $굴문12x6@0,1:옥당 J@±7,7
추살당|법|달아난 자의 이름을 적는다|11 0 18 | $굴문9x5@0,1:추살당 k4x2@±6,7 n@0,8
추살단|대|달아난 자를 끝까지 쫓는다|9 0 16 | K8x3@0,1:추살단 d8x4@0,4 S@±6,5
옥수단|대|옥을 지킨다|9 0 16 | k3x6@±5,1:옥수단 R4x3@0,2 J@±2,6
혈옥단|대|살기에 삼켜진 자를 붙잡는다|10 0 18 | L8x3@0,1:혈옥단 R3x3@-6,5 R3x3@6,5 a6x4@0,5` }] }];
const N = 1000, h = s => { let v = 2166136261; for (const c of s) v = Math.imul(v ^ c.charCodeAt(0), 16777619); v ^= v >>> 13; v = Math.imul(v, 1540483477); return ((v ^ v >>> 15) >>> 0) / 4294967296; }, units = [], LIST = [];
const put = (z, th, o) => { G.FORTPK('demon', z.n, Object.assign({ fill: 'k4x2 h3x2' }, o, z.o), z.t.split(';').join('\n')); units.push(`${z.n}|${z.k}|${z.d}`); };
// 천산궁과 성화각과 천보각은 본산 안에 앉는다(v2/data/forts.js의 demon). 딸린 당과 단만 산허리에 흩어진다
const HOME = new Set(['천산궁', '성화각', '천보각']), SEAT = {}; const one = (z, th, up) => { if (HOME.has(z.n)) { units.push(`${z.n}|${z.k}|${z.d}`); SEAT[z.n] = { i: z.at[0], j: z.at[1] }; } else { put(z, th); LIST.push({ n: z.n, th, at: z.at, up }); } };
for (const z of S) { one(z, '궁'); for (const v of z.u) one(v, '각', z.n); }
for (const z of S) for (const v of z.u) for (const s of v.u.split('\n')) { const [n, k, d, t] = s.split('|'), low = /Q/.test(s), th = /단$/.test(n) || /단 .단$/.test(n) ? '단' : '당'; put({ n, k, d, t: t + '|' + s.split('|').slice(4).join('|') }, th, { rough: low ? 0 : 1 }); LIST.push({ n, th, low, up: v.n }); }
// ── 산세 ── (2026-12-29 사용자 그림: 둥글고 묵직한 산들이 겹치고, 봉우리와 중턱의 어깨에 터가 앉는다. 가운데가 가장 높다)
//   본단과 네 궁은 큰 산의 꼭대기, 각과 당과 단은 그 비탈에 도드라진 어깨다. 앞의 것이 뒤 터를 가리지 않는지 화면에 비치는 자리로 견준다
//   산을 네 방향으로 돌려 볼 수 있어 빙 둘러 모든 비탈을 쓴다. 터는 산 바깥쪽을 보고 앉는다(face 0 아래 왼쪽, 1 아래 오른쪽, 2 위 오른쪽, 3 위 왼쪽)
//   top은 터의 높이(칸 높이), R은 산자락의 너비(칸)
// 터를 앉히는 셈이 길어 쉬어 가며 한다(steps). 한 번에 끝내려면 alp()
const steps9 = function* () { if (alp.o) return alp.o; const dim = n => { const F = n ? G.FORTS.demon.pk[n] : G.FORTS.demon, t = F.t; return [Math.max(...t.map(b => b.w + 2 * Math.abs(b.ax))) + 3, t.reduce((a, b) => a + b.d, 0) + 1 + Math.max(0, ...(F.bend || []).map(q => -q[1])), t.reduce((a, b) => a + b.up, 0)]; };
  const site = [], bad = [], dec = [], X = o => (o.i - o.j) * 32, half = o => ((o.w || 0) + (o.d || 0)) * 16;
  // 뒤의 터 b가 앞의 봉우리 a에 가리지 않는가
  const spin = (o, k) => k ? Object.assign({}, o, k === 1 ? { i: o.j, j: N - o.i, w: o.d, d: o.w } : k === 2 ? { i: N - o.i, j: N - o.j } : { i: N - o.j, j: o.i, w: o.d, d: o.w }) : o, faceOf = (i, j) => { const x = i - 500, y = j - 500; return Math.abs(x) > Math.abs(y) ? x > 0 ? 1 : 3 : y >= 0 ? 0 : 2; };
  // 네 방향의 화면 자리. 수십만 번 견주므로 한 번만 셈한다: [앞뒤, 좌우]
  const view = o => o.v4 || (o.v4 = [[o.i + o.j, X(o)], [o.j + N - o.i, (o.j - N + o.i) * 32], [2 * N - o.i - o.j, (o.j - o.i) * 32], [N - o.j + o.i, (N - o.j - o.i) * 32]]);
  const clear = (b, a) => { if (b.th === '본단' || b.th === '궁') { for (let k = 0; k < 4; k++) if (!seen(b, a, k)) return false; return true; } return seen(b, a, (4 - b.face) % 4) && seen(b, a, (5 - b.face) % 4); }, seen = (b, a, k) => { const [sb, xb] = view(b)[k], [sa, xa] = view(a)[k]; if (sa <= sb) return true; const dx = Math.max(0, Math.abs(xa - xb) - half(b) - half(a)), Yb = (sb + (b.w + b.d) / 2) * 16 - 18 * (b.top - b.up / 2), Ya = (sa - ((a.w || 0) + (a.d || 0)) / 2) * 16 - 18 * (a.top + (a.up || 0) / 2) + dx * 1.05; return Yb < Ya - 60; };
  const gap = (a, b) => Math.max(Math.abs(a.i - b.i) - (a.w + b.w) / 2, Math.abs(a.j - b.j) - (a.d + b.d) / 2), add = (z, i, j, top, R) => { const face = i === 500 ? 0 : faceOf(i, j), [w0, d0, up] = dim(z.n), [w, d] = face % 2 ? [d0, w0] : [w0, d0]; site.push({ n: z.n, th: z.th, low: z.low, face, up9: z.up, i, j, w, d, up, top, R }); return site[site.length - 1]; };
  const dome = (o, i, j) => { const u = Math.hypot(Math.max(0, Math.abs(i - o.i) - o.w * .35), Math.max(0, Math.abs(j - o.j) - o.d * .35)) / o.R; return u < 1 ? o.top * (1 + Math.cos(Math.PI * u)) / 2 : 0; }, flank = (i, j) => Math.max(0, ...site.filter(o => o.R).map(o => dome(o, i, j)));
  add({ n: '', th: '본단' }, 500, 500, 540, 360);
  for (const z of LIST.filter(z => z.th === '궁')) add(z, z.at[0], z.at[1], z.at[2], z.at[2] * .62);
  for (const z of LIST.filter(z => z.th === '각')) add(z, z.at[0], z.at[1], Math.round(Math.max(40, flank(z.at[0], z.at[1])) + 26), 0);
  for (const z of LIST.filter(z => !z.at)) { const v = site.find(s => s.n === z.up) || SEAT[z.up], [w0, d0, up] = dim(z.n); let b = null; for (let q = 0; q < 700; q++) { const a = h(z.n + '쪽' + q) * 6.283, r = (z.low ? 90 : 50) + h(z.n + '멀' + q) * (46 + q * (z.low ? .5 : .12)), i = Math.round(v.i + Math.cos(a) * r), j = Math.round(v.j + Math.sin(a) * r), s = i + j, face = faceOf(i, j), [w, d] = face % 2 ? [d0, w0] : [w0, d0]; if (Math.min(i - w / 2, j - d / 2) < 34 || Math.max(i + w / 2, j + d / 2) > N - 34 || i > 790 && j > 790 || z.low && (s < 1180 || flank(i, j) > 40)) continue; const top = z.low ? 14 : Math.round(Math.max(26, flank(i, j)) + 8 + h(z.n + '키' + q) * 18), o = { i, j, w, d, up, top, R: 0, face, th: z.th }; let g = 1e9, ok = true; for (const e of site) { const k = gap(o, e); g = Math.min(g, k); if (k < 32 || !clear(o, e) || !clear(e, o)) { ok = false; break; } } if (!ok) continue; const p = r - Math.min(g, 46) * .8 + h(z.n + '값' + q) * 14; if (!b || p < b[0]) b = [p, o]; } yield; if (!b) { bad.push(z.n); continue; } add(z, b[1].i, b[1].j, b[1].top, b[1].R); }
  // 터가 없는 봉우리. 뒤와 옆으로 겹겹이 이어져 산맥이 된다
  for (let q = 0; q < 1500 && dec.length < 110; q++) { if (!(q & 63)) yield; const i = Math.round(-90 + h('산가로' + q) * (N + 150)), j = Math.round(-90 + h('산세로' + q) * (N + 150)), s = i + j, r = Math.hypot(i - 500, j - 500); if (i > 700 && j > 700 && s > 1500) continue; const top = (74 + 330 * Math.exp(-r * r / 150000) ) * (.55 + h('산키' + q) * .6), o = { i, j, w: 0, d: 0, up: 0, top, R: top * (.62 + h('산폭' + q) * .3) + 14 }; if (dec.some(e => Math.hypot(e.i - i, e.j - j) < (e.R + o.R) * .52) || site.some(e => gap(o, e) < Math.min(o.R, 90) * .55 + 10 || !clear(e, o))) continue; dec.push(o); }
  return alp.o = { n: N, foot: [832, 832, 168], site, dec, bad, clear, spin }; };
const alp = () => { const s = steps9(); let r = s.next(); while (!r.done) r = s.next(); return r.value; }; alp.steps = steps9;
const R = G.RANGES.tianshan; R.n = N; R.alp = alp; const keep = G.UNITS.of(G.FACTIONS ? G.FACTIONS.find(f => f.id === 'demon') : { id: 'demon' }).filter(u => !/각$/.test(u.n)).map(u => `${u.n}|${u.k}|${u.d || u.t || ''}`); G.UNITPUT('demon', keep.concat(units).join('\n'));
})(typeof window !== 'undefined' ? window : globalThis);
