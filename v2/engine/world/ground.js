// 땅의 칸(2026-12-27 사용자: 육각형 블록 같은 바이옴). 칸은 뒤에서 땅을 나누기만 한다. 화면에는 번진 빛깔로 보이고, 고을과 마을은 칸이 아니라 제 자리(x, y)에 선다.
// 칸 하나는 바이옴 하나와 고을 하나에 딸린다. 어느 생에서나 같다. 달라지는 것은 무리가 웅크리는 곳(산채, 수채, 마적 소굴)뿐이다.
//  정하는 차례: 고을 자리 → 큰 산줄기(data/mapgeo.js ranges) → 사막과 풀밭과 고원의 테두리 → 가까운 고을 셋의 바이옴. 자료 v2/data/biome.js, 설계 docs/design/world/neighborhood.md 14절
(function (G) {
'use strict';
const D = G.LAND, LIFE = G.LIFE, A = LIFE && LIFE.LAND; if (!D || !D.LAIR || !A || !A.biome) return;
const GR = LIFE.GROUND = {}, hash = A.hash, place = id => G.PLACES2[id], W = 6, S = W / Math.sqrt(3), NAT = 9; // W 칸의 너비, NAT 산 고을의 땅이 번지는 거리
GR.W = W;
const pip = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const BOX = new Map();
const seg = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(a[0] + dx * t - x, a[1] + dy * t - y); };
const line = (pts, x, y) => { let m = 1e9; const o = BOX.get(pts) || BOX.set(pts, [0, 1].flatMap(i => [Math.min(...pts.map(p => p[i])) - 12, Math.max(...pts.map(p => p[i])) + 12])).get(pts); if (x < o[0] || x > o[1] || y < o[2] || y > o[3]) return m; for (let i = 1; i < pts.length; i++) m = Math.min(m, seg(x, y, pts[i - 1], pts[i])); return m; };
const inLake = (x, y) => (G.MAPGEO ? G.MAPGEO.lakes : []).some(([cx, cy, rx, ry, rot]) => { const a = -rot * Math.PI / 180, dx = x - cx, dy = y - cy, u = dx * Math.cos(a) - dy * Math.sin(a), v = dx * Math.sin(a) + dy * Math.cos(a); return (u / rx) ** 2 + (v / ry) ** 2 <= 1; });
GR.land = (x, y) => { const g = G.MAPGEO; return !g || pip(g.landX || g.land, x, y) || g.isles.some(s => pip(s.pts, x, y)); };
GR.dry = (x, y) => GR.land(x, y) && !inLake(x, y); // 집을 지을 수 있는 땅인가
// 바이옴의 이름이 그 이름이거나 그 어버이인가. 옛 이름으로 적힌 자료는 모두 이 셈으로 읽는다
GR.is = (b, l) => l.includes(b) || !!(D.BIOME[b] && D.BIOME[b].up && l.includes(D.BIOME[b].up));

const key = (x, y) => { const q = (Math.sqrt(3) / 3 * x - y / 3) / S, r = 2 / 3 * y / S; let a = Math.round(q), c = Math.round(r); const b = Math.round(-q - r), da = Math.abs(a - q), dc = Math.abs(c - r), db = Math.abs(b + q + r); if (da > db && da > dc) a = -b - c; else if (dc >= db) c = -a - b; return [a, c]; };
const CELL = new Map(); let TOWNS = null;
const towns = () => TOWNS || (TOWNS = Object.keys(A.map().at).map(id => { const p = place(id), b = A.biome(id); return { id, x: p.x, y: p.y, r: p.r, b, far: D.BIOME[b].r || (p.t === '산' || p.t === '특수' ? NAT : Infinity) }; }));
const hill = r => { const b = (D.BIOME_OF[r] || [])[1]; return b && D.BIOME[b].ter.includes('산') ? b : ['요동', '해동', '북해'].includes(r) ? '깊은산' : '바위산'; }; // 산줄기가 지나는 땅
GR.cell = function (q, r) {
  const k = q + ',' + r, old = CELL.get(k); if (old) return old; const x = S * Math.sqrt(3) * (q + r / 2), y = S * 1.5 * r, c = { k, q, r, x, y, land: landAt(q, r), lake: inLake(x, y) }; CELL.set(k, c);
  let n = []; for (const t of towns()) { const d = Math.hypot(t.x - x, t.y - y); if (n.length < 3 || d < n[2][0]) { n.push([d, t]); n.sort((a, b) => a[0] - b[0]); if (n.length > 3) n.pop(); } }
  const [d0, t0] = n[0], g = G.MAPGEO; c.town = t0.id; c.d = d0; if (!c.land) { c.b = null; c.ter = ['바다']; return c; }
  Object.defineProperty(c, 'ter', { configurable: true, get: () => { const v = terOf(c); Object.defineProperty(c, 'ter', { value: v }); return v; } }); // 지형은 물어볼 때 셈한다. 지도에 칠할 때는 쓰지 않는다
  const dry = b => GR.is(b, ['사막']), peak = g && g.ranges.some(z => line(z.pts, x, y) < 3.6 * z.s);
  if (d0 < W * 0.55) c.b = t0.b;
  else if (peak) c.b = D.BIOME[t0.b].ter.includes('산') && d0 <= t0.far ? t0.b : hill(t0.r);
  else if (g && d0 > 5 && !(dry(t0.b) && d0 <= t0.far) && g.desert.some(p => pip(p, x, y))) c.b = '모래 바다';
  else if (g && d0 > 6 && g.plateau.some(p => pip(p, x, y))) c.b = '고원';
  else if (g && d0 > 6 && g.steppe.some(p => pip(p, x, y))) c.b = '초원';
  else c.b = n.map(([d, t]) => [(0.88 + 0.24 * hash(`칸|${k}|${t.id}`)) / Math.pow(d + 1, 1.5), d <= t.far ? t.b : (D.BIOME_OF[t.r] || ['중원들'])[0]]).sort((a, b) => b[0] - a[0])[0][1];
  return c;
};
const LANDC = new Map(), landAt = (q, r) => { const k = q + ',' + r; let v = LANDC.get(k); if (v == null) LANDC.set(k, v = GR.land(S * Math.sqrt(3) * (q + r / 2), S * 1.5 * r)); return v; }, SIX = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, -1], [-1, 1]];
function terOf(c) {
  const { x, y } = c, g = G.MAPGEO, s = new Set(D.BIOME[c.b].ter); if (g && g.rivers.some(z => line(z.pts, x, y) < 3)) s.add('강'); if (inLake(x - W, y) || inLake(x + W, y) || inLake(x, y - W) || inLake(x, y + W)) s.add('호수');
  if (SIX.some(([a, b]) => !landAt(c.q + a, c.r + b))) s.add('바다'); return [...s];
}
GR.at = (x, y) => GR.cell(...key(x, y));
GR.around = function (x, y, far) { const out = [], [q0, r0] = key(x, y), n = Math.ceil(far / W * 1.2) + 1; for (let r = r0 - n; r <= r0 + n; r++) for (let q = q0 - n * 2; q <= q0 + n * 2; q++) { const cx = W * (q + r / 2), cy = S * 1.5 * r; if (Math.hypot(cx - x, cy - y) <= far) out.push(GR.cell(q, r)); } return out; };
const tone = c => D.BIOME[c.b || A.biome(c.town)].g;
GR.tone = function (x, y) { // 지도에 칠할 빛깔의 이름. 둘레와 혼자 다른 칸은 둘레를 따른다(고을이 선 칸은 그대로 둔다)
  const c = GR.at(x, y); if (c.tone) return c.tone; const me = tone(c); if (!c.land || c.d < W * 0.6) return c.tone = me; const n = {}; for (const [a, b] of SIX) { const t = tone(GR.cell(c.q + a, c.r + b)); n[t] = (n[t] || 0) + 1; }
  if ((n[me] || 0) >= 2) return c.tone = me; return c.tone = Object.entries(n).sort((a, b) => b[1] - a[1])[0][0];
};

// ---------- 무리가 웅크리는 곳 ----------
// 산채의 부모는 마을이 아니라 산의 칸이다. 쥔 마을은 줄로 이어질 뿐이다. 알맞은 칸이 없는 마을에는 산채가 붙지 않고 방회나 무관이 힘을 쓴다(A.seed)
const kindOf = c => { const t = c.ter, hi = t.some(x => ['산', '벼랑'].includes(x)); return ['산채', '마적 소굴', '수채'].filter(k => k === '수채' ? !hi && D.LAIR[k].ter.some(x => t.includes(x)) : D.LAIR[k].ter.some(x => t.includes(x)) && (k !== '산채' || hi || !t.some(x => ['늪', '사막'].includes(x)))); };
let SPOT = null; // 마을마다 웅크릴 만한 칸
const spots = () => { if (SPOT) return SPOT; const M = A.map(), busy = new Set(); for (const v of Object.values(M.vil)) busy.add(GR.at(v.x, v.y).k); for (const id in M.at) busy.add(GR.at(place(id).x, place(id).y).k);
  SPOT = {}; for (const v of Object.values(M.vil)) { const p = place(v.town), wet = p.t === '물' || ['고기잡이', '갯마을'].includes(v.work); SPOT[v.id] = GR.around(v.x, v.y, D.LAIR_FAR).filter(c => c.land && !c.lake && !busy.has(c.k)).flatMap(c => kindOf(c).map(k => [Math.hypot(c.x - v.x, c.y - v.y) + (k === '수채' ? wet ? 0 : 5 : k === '산채' ? wet ? 3 : 0 : 1.5), k, c])).sort((a, b) => a[0] - b[0]).slice(0, 14); } return SPOT; };
const LAIRS = new Map();
GR.lairs = function (seed) { // {마을: { k, c }}. 한 생에 한 번 정한다. 두 무리가 한 칸에 들지 않는다
  if (LAIRS.has(seed)) return LAIRS.get(seed); const out = {}, used = new Set(), P = spots(); for (const v in P) { let b = null; for (const [d, k, c] of P[v]) { if (used.has(c.k)) continue; const s = d + hash(`${seed}|웅크림|${v}|${c.k}|${k}`) * 4; if (!b || s < b[0]) b = [s, k, c]; } if (b) { used.add(b[2].k); out[v] = { k: b[1], c: b[2] }; } }
  if (LAIRS.size > 8) LAIRS.clear(); LAIRS.set(seed, out); return out;
};
})(typeof window !== 'undefined' ? window : globalThis);
