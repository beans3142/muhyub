// 사람과 짐을 세울 자리 고르기(설계: docs/design/world/v4-map-walk.md 「가려지지 않는 자리」). 화면은 모르고 판과 바닥(v4/grid.js)만 본다. tools/checks/check_v4seat.cjs가 같은 것을 부른다
//  V4.seat.front(w, m, box, all) → 그 자리 앞에 서서 가리는 것들. w는 돌린 판, m은 돌린 판의 자리, box는 화면의 네모, all(z)이 참이면 센다
//  V4.seat.cover(o, x, y) → 본래 판에서 그 자리에 선 사람을 가리는 것의 수
//  V4.seat.pick(o, g, c, { r, off, props, wild, cover }) → 가려지지 않고, 문간을 막지 않고, 짐이 벽에 겹치지 않는 가까운 자리
(function (G) {
'use strict';
const V4 = G.V4 = G.V4 || {}, T = V4.seat = {}, LV = 18;
T.front = (w, m, box, all) => { const out = [], x = m.x, y = m.y; if (!w.list || !w.list.length) return out; for (const k of G.TILEVIEW.index(w).near(box)) { const z = w.list[k]; if (z.c) continue; const u = z.s, b = z.b; if ((m.leap || m.high) && (b[5] <= m.z + (m.arc || 0) + 14 || b[0] < x && b[2] > x && b[1] < y && b[3] > y)) continue; if (u[0] > box[2] || u[2] < box[0] || u[1] > box[3] || u[3] < box[1] || b[5] - b[4] < 8) continue; const E = .1, back = b[2] <= x + E || b[3] <= y + E, fr = b[0] >= x - E || b[1] >= y - E; if (!fr || back && (b[0] + b[2] + b[1] + b[3]) / 2 <= x + y) continue; if (all && !all(z)) continue; out.push(k); } return out; };
T.cover = (o, x, y) => { if (o.alp) return 0; const z = V4.grid(o).z(x, y), X = (x - y) * 32, Y = (x + y) * 16 - z + (o.dn ? o.dn(x, y) : 0); return T.front(o, { x, y }, [X - 5, Y - 15, X + 5, Y]).length; };
// 짐이 차지하는 자리. 짐은 화면의 오른쪽 아래(본래 판으로는 i가 커지는 쪽)에 놓이지만, 화면을 돌리면 네 쪽으로 다 간다
const RING = [[1, 0], [0, 1], [-1, 0], [0, -1], [2, 0], [0, 2], [-2, 0], [0, -2]], ROOM = { 말: RING, 표행: RING.concat([[2, 2], [-2, -2], [2, -2], [-2, 2], [3, 0], [0, 3]]) };
T.room = k => ROOM[k] || RING; T.foot = k => k === '표행' ? [[1, 0], [0, 1], [2, 0]] : [[1, 0], [0, 1]]; // 이 칸이 막히면 짐이 벽에 겹쳐 보인다
T.widest = props => { const l = Object.values(props || {}); return l.includes('표행') ? '표행' : l[0] || ''; };
T.gate = (o, i, j) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const c = o.at(i + a, j + b); return c && c.gate; }); // 성문 밑이나 바로 앞. 드나드는 길을 막는다
T.jam = (o, g, i, j, k) => k ? T.room(k).filter(([a, b]) => !g.ok(i + a, j + b) || T.gate(o, i + a, j + b)).length : 0;
T.pick = (o, g, c, s = {}) => { const cov = s.cover || ((x, y) => T.cover(o, x, y)), k = T.widest(s.props), wide = k ? 1.3 : .35, off = s.off || 0, l = [], R = s.r || 9, re = s.wild ? /^(길|터|돌길|풀)$/ : /^(길|터|돌길)$/;
  for (let a = -R; a <= R; a++) for (let b = -R; b <= R; b++) { const d = Math.hypot(a, b), i = c[0] + a, j = c[1] + b, e = o.at(i, j); if (d < off || !e || !(re.test(e.t) || s.any && !a && !b) || !g.ok(i, j)) continue; let open = 0; for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) if (g.ok(i + x, j + y)) open++; let hid = cov(i + .5, j + .5); const foul = hid || T.gate(o, i, j) || k && T.foot(k).some(([x, y]) => !g.ok(i + x, j + y)) ? 1 : 0; if (k) hid += (cov(i + 1.5, j + .5) + cov(i + 2.5, j + .5)) / 2; l.push([foul * 200 + T.jam(o, g, i, j, k) * 6 + (T.gate(o, i, j) ? 40 : 0) + (g.slope(i, j) ? 14 : 0) + Math.abs(d - off) - open * wide + hid * 12, i, j, foul]); }
  l.sort((a, b) => a[0] - b[0]);
  // 담이나 해자 건너편이 아니라 걸어서도 가까운 자리만
  const z = g.near(c[0], c[1]), near = R < 24 && !s.wide; let n = 0; for (const q of l) { if (q[3] && near) return T.pick(o, g, c, Object.assign({}, s, { r: R * 2 + 2, wide: R * 2 > 24 })); /* 깨끗한 자리가 없으면 더 넓게 찾는다 */ if (n++ > 60) break; if (z && g.span([z[0] + .5, z[1] + .5], [q[1], q[2]]) < Math.hypot(q[1] - z[0], q[2] - z[1]) * (s.wide ? 3 : 1.7) + (s.wide ? 24 : 5)) return [q[1], q[2]]; } return near ? T.pick(o, g, c, Object.assign({}, s, { r: R * 2 + 2, wide: R * 2 > 24 })) : z; };
})(typeof window !== 'undefined' ? window : globalThis);
