#!/usr/bin/env node
// 세가와 문파의 뜰(2026-12-30 사용자: 「내벽이랑 거리 일정 이상 두기」 「1~2칸정도띄우기」 「내부에 나무 심을거면 가로수길이나 화단처럼 깔끔하게」 「지붕색은 다통일하자」)
// ① 이름 있는 채는 안담에서 한 칸은 떨어진다 ② 대문에서 문을 지나 모든 뜰에 닿는다 ③ 큰 집은 안담으로 뜰을 셋 넘게 나눈다 ④ 가지런한 집의 나무는 화단이나 가로수 줄에만 있다 ⑤ 연무장이나 큰길에 집안 문양이 있다
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..', '..'); global.window = global;
for (const m of fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1]) || /^ui\/tile\w*\.js$/.test(m[1])) require(path.join(root, m[1]));
LIFE.init(); let ok = 0; const bad = {}, yes = (c, k, m) => { if (c) ok++; else (bad[k] = bad[k] || []).push(m); };
for (const own of new Set([...Object.keys(FORTS), ...Object.keys(MANORS)])) { const m = TILECITY.fort(own); if (!m || !m.clean) continue; const R = m.rows, w = R[0].length, d = R.length, cell = (x, y) => (R[y] || [])[x] || '_', z = (x, y) => m.zz && m.zz[y] ? parseInt(m.zz[y][x] || '0', 36) : 0, key = ([x, y, s]) => s === 'n' ? `h${x},${y}` : s === 's' ? `h${x},${y + 1}` : s === 'w' ? `v${x},${y}` : `v${x + 1},${y}`, W = new Set(m.iw.map(key)), D = new Set((m.iw.gates || []).map(key));
  // ①
  let close = 0, ex = ''; if (MANORS[own] || HALLS9(own)) for (const h of m.halls) { if (h.home || /[$,b:~]/.test(R[h.y][h.x]) && /원$/.test(h.n) /* 정원 */ || /거처|녹죽원|방계|직계|식솔|별원|살림/.test(h.n)) continue; let t = 0; for (let e = 0; e < h.w; e++) { if (W.has(`h${h.x + e},${h.y}`)) t++; if (W.has(`h${h.x + e},${h.y + h.d}`)) t++; } for (let e = 0; e < h.d; e++) { if (W.has(`v${h.x},${h.y + e}`)) t++; if (W.has(`v${h.x + h.w},${h.y + e}`)) t++; } if (t) { close++; ex = ex || h.n; } } yes(!close, '안담에 붙은 채', `${own} ${close} (${ex})`);
  // ②
  const solid = c => /[A-EH-Z0-9&#%$~kxhl_]/.test(c), G = new Int32Array(w * d), size = [0]; let n = 0; for (let y = 0; y < d; y++) for (let x = 0; x < w; x++) { if (G[y * w + x] || solid(cell(x, y))) continue; const q = [[x, y]]; G[y * w + x] = ++n; for (const [a, b] of q) for (const [p, r, k] of [[a + 1, b, `v${a + 1},${b}`], [a - 1, b, `v${a},${b}`], [a, b + 1, `h${a},${b + 1}`], [a, b - 1, `h${a},${b}`]]) { if (solid(cell(p, r)) || G[r * w + p] || W.has(k) && !D.has(k) || z(p, r) !== z(a, b) && !(/[=:Gg]/.test(cell(p, r)) && /[=:Gg]/.test(cell(a, b)))) continue; G[r * w + p] = n; q.push([p, r]); } size.push(q.length); }
  let g = 0; for (let x = 0; x < w; x++) for (let y = d - 1; y >= 0 && !g; y--) if (cell(x, y) === 'G') g = G[y * w + x]; const lost = size.map((s, i) => [s, i]).filter(([s, i]) => i && i !== g && s >= 60); yes(!lost.length, '문으로 닿지 않는 뜰', `${own} ${lost.map(([s, i]) => { const q = G.indexOf(i); return `${s}칸@${q % w},${q / w | 0}`; }).slice(0, 3)}`);
  // ③
  if (w * d > 1400 && new Set([].concat(...R.map((r, y) => [...r].map((c, x) => c === '=' ? z(x, y) : 0)))).size < 5 /* 층층이 갈린 산문은 축대가 담을 대신한다 */) yes(W.size >= 60 && D.size >= 3, '안담이 모자란 큰 집', `${own} 담 ${W.size} 문 ${D.size}`);
  // ④
  let stray = 0; ex = ''; R.forEach((r, y) => [...r].forEach((c, x) => { if (!/[ptmcwb]/.test(c)) return; if ([[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]].some(([a, b]) => /[,~:]/.test(cell(x + a, y + b)))) return; stray++; ex = ex || `${x},${y}`; })); yes(stray <= 6, '화단 밖에 흩어진 나무', `${own} ${stray} (${ex})`);
  // ⑤
  const H = new Set([...W].map(k => `${k.slice(1)},${k[0] === 'h' ? 'n' : 'w'}`)), arena = R.some(r => /[ad]{4}/.test(r)); yes(arena || TILEKIT.crestAt(R, (b, a) => z(a, b), (a, b, k) => H.has(`${a},${b},${k}`)).length, '문양이 없는 집', own); }
function HALLS9(id) { const m = TILECITY.fort(id); return m && m.fort && !FORTS[id]; }
const ks = Object.keys(bad); console.log(`맞음 ${ok} 틀림 ${ks.reduce((a, k) => a + bad[k].length, 0)}`); for (const k of ks) console.log(k, bad[k].length, bad[k].slice(0, 14).join(' / ')); process.exit(ks.length ? 1 : 0);
