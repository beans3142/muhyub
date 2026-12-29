// 이립(서른) 전의 높이를 잰다(2026-12-26 사용자). node tools/checks/check_young.cjs [생 수=6]
// ① 서른 전의 초절정은 극소수다 ② 절정은 재능 없이도 들지만 초절정은 재능이 가른다 ③ 일찍 배운 사람이 빠르고, 내가 토납법 한 번만 가르쳐도 남는다
// ④ 용봉지회(이립 전 정파 최고 후기지수의 자리): 우승을 다투는 사람은 절정 극에서 초절정 초입, 본선은 일류 극에서 절정이다
global.window = global;
const fs = require('node:fs'), path = require('node:path'), root = process.cwd();
for (const m of fs.readFileSync(path.join(root, 'v2', 'index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) require(path.join(root, m[1]));
LIFE.init();
const GR = LIFE.GROW, N = +(process.argv[2] || 6), RN = ['범인', '삼류', '이류', '일류', '절정', '초절정', '화경'], nm = c => `${RN[Math.floor(c / 3)]} ${['초입', '완숙', '극'][c % 3]}`, fail = [];
const need = (ok, t) => { console.log(`${ok ? '통과' : '실패'} ${t}`); if (!ok) fail.push(t); };
const med = l => l.slice().sort((a, b) => a - b)[l.length >> 1], avg = l => l.reduce((a, b) => a + b, 0) / l.length, row = id => V2.person(id) || V2_PEERS.find(p => p.id === id);
const open = (i, start) => { const P = V2.create({ seed: 3100 + i * 7919, start }); LIFE.run(P).next(); LIFE._curP = P; return P; };
const HEIR = new Set(V2_WORLD.FALL.HEIR.map(k => (row(k) || { name: k }).name)), young = [], band = { 보통: [0, 0, 0], 뛰어남: [0, 0, 0] }, top = [[], [], [], []];
for (let i = 0; i < N * 2; i++) { // 보통 재질은 한 세상에 예닐곱뿐이라 여섯 생으로는 한 사람에 비율이 크게 흔들린다
  const P = open(i, V2.START_IDS[i % 12]), c = P.world, at = {}; let y30 = 0;
  while (c.year < 1562) {
    WORLDSIM.step(c); P.year = c.year; const field = [], seen = new Set();
    for (const id in c.v2.people) {
      const p = row(id), q = c.v2.people[id]; if (!p || p.born < 1486 || q.diedY != null) continue;
      const a = c.year - p.born, k = GR.cellAt(c.v2, id, c.year), z = at[id] = at[id] || {}; z.a = a; if (k >= 12 && z.j == null) z.j = a; if (k >= 15 && z.c == null) { z.c = a; if (a < 30) y30++; }
      const f = p.fid && LIFE._in.facDef(p.fid); if (a >= 15 && a <= 29 && '정중관'.includes(f ? f.t : '중') && !seen.has(p.name)) { seen.add(p.name); field.push(k); }
    }
    if ([1517, 1520, 1523].includes(c.year)) { field.sort((a, b) => b - a); [0, 1, 7, 14].forEach((r, j) => top[j].push(field[r] || 0)); }
  }
  young.push(y30);
  for (const id in at) { const z = at[id], g = (c.v2.people[id].gr || {}).apt; if (!g || z.a < 45 || LIFE.FALL.on(c.v2) && HEIR.has(row(id).name)) continue; /* 어른들이 죽기 전에 내공을 넘긴 사람은 재질로 오른 것이 아니다(v2/data/fall.js HEIR) */ const t = 0.65 * g[1] + 0.35 * g[0], b = t < 68 ? band.보통 : t >= 78 ? band.뛰어남 : null; if (b) { b[0]++; if (z.j != null) b[1]++; if (z.c != null) b[2]++; } }
}
const pc = (b, k) => b[k] / Math.max(1, b[0]);
need(avg(young) <= 5.5 && avg(young) >= 1, `서른 전의 초절정은 한 생 일흔 해 동안 온 세상에서 ${avg(young).toFixed(1)}명`);
// 천산이 무너진 세상은 마흔다섯을 넘기는 사람이 적고 수련할 해도 짧다. 열여덟 생을 재면 보통 재질의 절정이 61%에서 56%로 줄어 초절정과의 사이도 그만큼 좁다(2026-12-29). 재질이 가르는 폭(보통과 뛰어남의 사이)은 그대로 본다
need(pc(band.보통, 1) >= 0.52 && pc(band.보통, 1) - pc(band.보통, 2) >= 0.15 && pc(band.뛰어남, 2) - pc(band.보통, 2) >= 0.25, `절정은 보통 재질도 ${Math.round(pc(band.보통, 1) * 100)}%가 들고, 초절정은 보통 ${Math.round(pc(band.보통, 2) * 100)}% 뛰어난 재질 ${Math.round(pc(band.뛰어남, 2) * 100)}%`);
need(LIFE.earlyMul(6) > LIFE.earlyMul(10) && LIFE.earlyMul(10) > LIFE.earlyMul(18), '일찍 배운 몸이 빠르다');
const hwa = teach => { const l = []; for (let i = 0; i < N; i++) { const P = open(i + 40, 'jeong'), c = P.world, id = '위소청', p = row(id); while (c.year < 1560) { WORLDSIM.step(c); P.year = c.year; if (teach && c.year - p.born === 7) { const n = V2.meetV2(P, p, '지인'); P.realm = 1; GR.teach(P, n, 0.4); } if (GR.cellAt(c.v2, id, c.year) >= 18) break; } l.push(c.year - p.born); } return avg(l); };
const alone = hwa(false), once = hwa(true);
need(alone >= 39 && alone <= 44, `위소청은 아무 도움이 없으면 ${alone.toFixed(1)}살에 화경`); need(once <= alone - 1, `일곱 살에 토납법을 한 번 가르치면 ${once.toFixed(1)}살`);
const [a, b, e, d] = top.map(med);
need(a >= 14 && a <= 15 && b >= 13 && b <= 15 && e >= 12 && e <= 13 && d >= 11 && d <= 13, `용봉지회 첫째 ${nm(a)}, 둘째 ${nm(b)}, 여덟째 ${nm(e)}, 열다섯째 ${nm(d)}`);
console.log(fail.length ? `실패 ${fail.length}건` : '모두 통과'); process.exitCode = fail.length ? 1 : 0;
