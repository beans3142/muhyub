// 실내의 짜임(2026-12-30 사용자: 「건물 형태별내부 생성 알고리즘같은거 구축 필요할듯 층수 넓이 이런거 고려해서 칸당 1*1m로잡고」)
//   V4.rooms.plan({ kind, w, d, fl, rank, key, name }) → { kind, W, D, floors: [{ rooms, tile, walls, doors, things, seats, lamps, hang, stairs, entry, block }] }
// 한 칸이 한 걸음(1미터)이다. x는 오른쪽 아래로, y는 왼쪽 아래로 간다. y = 0과 x = 0에 선 두 벽만 온 높이로 그리고, 앞의 두 벽은 튼다. 바깥문은 늘 앞쪽(y = D)에 있다
// 차례: 크기 → 큰방과 골방으로 가르기 → 문과 계단 → 방마다 세간(벽에 붙는 것부터, 가운데 것은 나중) → 문에서 모든 방과 계단까지 걸어 닿는지 확인
// 같은 집은 언제 들어가도 같은 짜임이다. 엔진의 난수를 쓰지 않는다. 그림은 v4/room_art.js, 드나들기는 v4/inside.js
(function (G) {
'use strict';
const V4 = G.V4 = G.V4 || {}, R = V4.rooms = {}, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return (h >>> 0) / 4294967296; };
// ── 집의 갈래 ──
//   main 큰방, back 뒤쪽 골방(왼쪽부터), side 옆방, up 위층의 방, hall 위층 복도, min 가장 작은 크기, who 지키는 이의 자리 이름
const K = R.KIND = {
  객잔: { main: '객청', back: ['부엌', '술광'], side: ['별실'], up: ['객방'], top: ['상방'], min: [16, 13], fl: 2, open: 1 },
  주루: { main: '객청', back: ['부엌', '술광'], side: ['별실'], up: ['별실'], min: [16, 13], fl: 2, open: 1 },
  기루: { main: '가무청', back: ['단장방', '술광'], side: ['별실'], up: ['별실'], min: [17, 13], fl: 2, open: 1 },
  약방: { main: '약청', back: ['약광', '살림방'], side: ['진맥방'], min: [10, 9] },
  의원: { main: '약청', back: ['병자방', '약광'], side: ['진맥방'], min: [12, 10] },
  대장간: { main: '화덕방', back: ['쇠광', '살림방'], min: [10, 9] },
  전당포: { main: '전당청', back: ['곳간', '장부방'], min: [9, 9] },
  가게: { main: '점포', back: ['곳간', '살림방'], min: [8, 8] },
  책방: { main: '책청', back: ['서고', '살림방'], min: [9, 9] },
  포목점: { main: '점포', back: ['베틀방', '곳간'], min: [9, 9] },
  푸줏간: { main: '고기청', back: ['곳간', '살림방'], min: [8, 8] },
  공방집: { main: '작업청', back: ['곳간', '살림방'], min: [9, 9] },
  목욕집: { main: '목욕청', back: ['부엌', '대기방'], min: [12, 10] },
  토지묘: { main: '작은사당', back: [], min: [6, 6], max: [8, 7] },
  음식집: { main: '밥청', back: ['부엌', '살림방'], min: [8, 8] },
  관아: { main: '동헌', back: ['장부방', '곳간'], side: ['숙직방'], min: [18, 14] },
  옥: { main: '감옥', back: [], min: [14, 9] },
  포청: { main: '동헌', back: ['무기고', '장부방'], side: ['숙직방'], min: [14, 12] },
  표국: { main: '표국청', back: ['곳간', '무기고'], side: ['장부방'], up: ['숙소'], min: [15, 12] },
  도박장: { main: '노름청', back: ['장부방', '술광'], min: [13, 11] },
  역참: { main: '역청', back: ['곳간', '숙직방'], side: ['객방'], min: [17, 11] },
  마방: { main: '마구간', back: ['건초광'], min: [15, 10] },
  무관: { main: '수련청', back: ['무기고', '살림방'], min: [14, 12] },
  학관: { main: '강당', back: ['서고', '살림방'], min: [13, 11] },
  절: { main: '법당', back: ['서고', '선방'], min: [13, 11] },
  도관: { main: '도전', back: ['연단방', '선방'], min: [13, 11] },
  움집: { main: '흙방', back: [], min: [6, 6], max: [9, 8] /* 움막이 다닥다닥 붙은 빈민굴도 문 하나 안은 움막 한 채다 */ },
  초가: { main: '안방', back: ['부엌'], min: [8, 8] },
  민가: { main: '안방', back: ['부엌', '살림방'], min: [9, 9] },
  담집: { main: '대청', back: ['안방', '부엌'], side: ['서재'], min: [12, 10] },
  부잣집: { main: '대청', back: ['안방', '서재', '부엌'], side: ['손님방'], up: ['침방'], min: [17, 13] },
  // 세력의 채
  본전: { main: '대전', back: ['밀실', '서고'], side: ['대기방'], min: [22, 16] },
  장로각: { main: '회의청', back: ['침방', '서재'], min: [14, 12] },
  연무당: { main: '수련청', back: ['무기고', '대기방'], min: [17, 13] },
  장경각: { main: '서고', back: ['서재', '밀실'], up: ['서고'], min: [15, 12], fl: 2 },
  전략당: { main: '군막청', back: ['장부방', '서재'], min: [14, 12] },
  약당: { main: '약청', back: ['연단방', '약광'], side: ['병자방'], min: [14, 11] },
  독당: { main: '독청', back: ['독광', '연단방'], min: [14, 11] },
  공방: { main: '공방청', back: ['쇠광', '곳간'], min: [14, 11] },
  숙소: { main: '현관', cells: ['제자방', '제자방', '목간', '제자방'], min: [16, 12] },
  객당: { main: '손님청', back: ['객방', '객방', '객방'], side: ['객방'], min: [17, 12] },
  총관부: { main: '장부청', back: ['곳간', '서재'], min: [13, 11] },
  마구: { main: '마구간', back: ['건초광'], min: [16, 10] },
  사당: { main: '사당', back: [], min: [12, 9], max: [17, 12] },
  집법당: { main: '동헌', back: ['밀실', '장부방'], min: [15, 12] },
};
// 바닥: 마루 널, 전돌, 돌, 흙, 장판(기름 먹인 종이), 자리(돗자리), 옻칠(검붉은 마루)
const FLOOR = { 현관: '전돌', 제자방: '장판', 상방: '자리', 트임: '', 객청: '마루', 가무청: '옻칠', 별실: '자리', 객방: '마루', 부엌: '전돌', 술광: '흙', 곳간: '흙', 약청: '전돌', 약광: '마루', 진맥방: '장판', 병자방: '장판', 살림방: '장판', 화덕방: '흙', 쇠광: '흙', 전당청: '전돌', 장부방: '마루', 장부청: '전돌', 점포: '전돌', 책청: '마루', 서고: '마루', 베틀방: '마루', 밥청: '전돌', 동헌: '돌', 숙직방: '장판', 감옥: '돌', 무기고: '돌', 표국청: '전돌', 숙소: '마루', 노름청: '마루', 역청: '전돌', 마구간: '흙', 건초광: '흙', 수련청: '마루', 강당: '마루', 법당: '돌', 선방: '자리', 도전: '돌', 연단방: '전돌', 흙방: '흙', 안방: '장판', 대청: '마루', 서재: '마루', 손님방: '장판', 침방: '자리', 단장방: '자리', 대전: '옻칠', 밀실: '돌', 대기방: '마루', 회의청: '옻칠', 군막청: '마루', 독청: '돌', 독광: '돌', 공방청: '전돌', 목간: '전돌', 손님청: '마루', 사당: '돌', 복도: '마루', 고기청: '전돌', 작업청: '마루', 목욕청: '돌', 작은사당: '돌' };
R.FLOOR = FLOOR; const WIN = /객청|가무청|별실|객방|점포|책청|강당|수련청|대청|서재|제자방|상방|안방|손님|침방|장부|약청|회의청|장부청|숙소|대전|밥청|복도|선방|단장방|살림방|진맥방|군막청|노름청/;

// ── 세간 놓기 ──
// 자리표에는 한 칸에 하나만 놓인다. 문 앞과 계단 앞은 비운다
const Floor = (W, D, key) => { const f = { W, D, rooms: [], tile: Array.from({ length: D }, () => new Array(W).fill('마루')), walls: [], doors: [], things: [], seats: [], lamps: [], hang: [], stairs: [], block: new Uint8Array(W * D), keep: new Uint8Array(W * D) }; let n = 0; f.r = () => hash(key + '|' + n++); return f; };
const inn = (f, x, y) => x >= 0 && y >= 0 && x < f.W && y < f.D;
const free = (f, r, x, y, w, d) => { if (x < r.x || y < r.y || x + w > r.x + r.w || y + d > r.y + r.d) return false; for (let b = y; b < y + d; b++) for (let a = x; a < x + w; a++) if (f.block[b * f.W + a] || f.keep[b * f.W + a]) return false; return true; };
// 막히는 물건을 놓아도 방 안의 모든 빈 칸이 서로 이어지는가
const whole = f => { const { W, D } = f, S = new Uint8Array(W * D), wall = new Set(f.walls.filter(q => !q.door).map(q => q.s + q.x + ',' + q.y)), shut = (x, y, a, b) => a > x ? wall.has('w' + a + ',' + y) : a < x ? wall.has('w' + x + ',' + y) : b > y ? wall.has('n' + x + ',' + b) : wall.has('n' + x + ',' + y); let s = -1, all = 0; for (let i = 0; i < W * D; i++) if (!f.block[i]) { all++; if (s < 0) s = i; } if (f.entry) s = f.entry[1] * W + f.entry[0]; const q = [s]; S[s] = 1; let n = 1; for (const i of q) { const x = i % W, y = (i / W) | 0; for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) { const k = b * W + a; if (!inn(f, a, b) || S[k] || f.block[k] || shut(x, y, a, b)) continue; S[k] = 1; n++; q.push(k); } } return n === all; };
const set = (f, x, y, w, d, v) => { for (let b = y; b < y + d; b++) for (let a = x; a < x + w; a++) f.block[b * f.W + a] = v; };
const put = (f, r, n, x, y, w = 1, d = 1, o = {}) => { x = Math.round(x); y = Math.round(y); if (o.flat) { /* 밟고 다니는 것(자리, 방석, 깔개) */ if (x < r.x || y < r.y || x + w > r.x + r.w || y + d > r.y + r.d) return null; const t = Object.assign({ n, x, y, w, d, r: r.t, r9: f.rooms.indexOf(r) }, o); f.things.push(t); return t; } if (!free(f, r, x, y, w, d)) return null; set(f, x, y, w, d, 1); if (!whole(f)) { set(f, x, y, w, d, 0); return null; } const t = Object.assign({ n, x, y, w, d, r: r.t, r9: f.rooms.indexOf(r) }, o); f.things.push(t); return t; };
// 뒷벽(북)과 옆벽(서)에 붙인다. at은 벽을 따라 0~1의 자리. 막혔으면 가까운 빈자리로 비켜 앉는다
const slide = (lo, hi, at) => { const m = Math.round(lo + (hi - lo) * at), l = []; for (let k = 0; k <= hi - lo; k++) for (const e of k ? [m + k, m - k] : [m]) if (e >= lo && e <= hi) l.push(e); return l; };
const N = (f, r, n, w, d, at, o) => { for (const x of slide(r.x, r.x + r.w - w, at)) { const t = put(f, r, n, x, r.y, w, d, Object.assign({ wall: 'n' }, o)); if (t) return t; } return null; };
const Wl = (f, r, n, w, d, at, o) => { for (const y of slide(r.y, r.y + r.d - d, at)) { const t = put(f, r, n, r.x, y, w, d, Object.assign({ wall: 'w' }, o)); if (t) return t; } return null; };
const C = (f, r, n, w, d, u = .5, v = .5, o) => { const X = r.x + (r.w - w) * u, Y = r.y + (r.d - d) * v, l = []; for (let y = r.y; y + d <= r.y + r.d; y++) for (let x = r.x; x + w <= r.x + r.w; x++) l.push([Math.hypot(x - X, y - Y), x, y]); l.sort((a, b) => a[0] - b[0]); for (const [q, x, y] of l) { if (q > 3.5) break; const t = put(f, r, n, x, y, w, d, o); if (t) return t; } return null; };
// 셈하는 상. 벽에서 한 칸 떼어 놓아 주인이 뒤에 선다
const bar = (f, r, n) => put(f, r, n, r.x + 1, r.y + 1, 3, 1) || put(f, r, n, r.x + 1, r.y + 1, 2, 1) || N(f, r, n, 2, 1, .2);
// 한가운데에 줄 맞춰 놓는다. 사이는 한 칸씩 비운다
const grid = (f, r, n, w, d, gx, gy, pad = [1, 1, 1, 1], o = {}) => { const [pl, pt, pr, pb] = pad, aw = r.w - pl - pr, ad = r.d - pt - pb, nx = Math.max(0, Math.floor((aw + gx) / (w + gx))), ny = Math.max(0, Math.floor((ad + gy) / (d + gy))), ox = r.x + pl + Math.floor((aw - nx * w - (nx - 1) * gx) / 2), oy = r.y + pt + Math.floor((ad - ny * d - (ny - 1) * gy) / 2), out = []; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { if (o.max && out.length >= o.max) return out; const t = put(f, r, n, ox + i * (w + gx), oy + j * (d + gy), w, d, o); if (t) out.push(t); } return out; };
const rug = (f, r, n, w, d, u = .5, v = .5) => { w = Math.min(w, r.w - 1); d = Math.min(d, r.d - 1); if (w > 1 && d > 1) f.things.push({ n, x: r.x + (r.w - w) * u, y: r.y + (r.d - d) * v, w, d, flat: 1, r: r.t }); };
const seat = (f, x, y, role, face = 0) => { f.seats.push({ x, y, role, face }); keep(f, x, y); };
// 물건 곁의 빈 칸 가운데 앞쪽(남, 동)을 먼저 고른다
const by = (f, t, role) => { if (!t) return null; const m = f.rooms[t.r9], l = []; for (let a = 0; a < t.w; a++) l.push([t.x + a, t.y + t.d], [t.x + a, t.y - 1]); for (let b = 0; b < t.d; b++) l.push([t.x + t.w, t.y + b], [t.x - 1, t.y + b]); const c = role === '주인' ? l.slice().sort((a, b) => a[1] - b[1]) : l; for (const [x, y] of c) if (x >= m.x && y >= m.y && x < m.x + m.w && y < m.y + m.d && !f.block[y * f.W + x] && !f.seats.some(s => s.x === x && s.y === y)) { seat(f, x, y, role, [t.x + t.w / 2, t.y + t.d / 2]); return [x, y]; } return null; };
const mid3 = (v, a, b) => clamp(Math.floor(v / 3) * 3 + 1.5, a, b); // 벽의 기둥은 세 칸마다 선다. 거는 것은 기둥 사이 한가운데로
const hang = (f, r, n, at = .5) => { /* 벽에 거는 것. 뒷벽의 방에만 */ if (r.y === 0) f.hang.push({ n, s: 'n', at: mid3(r.x + r.w * at, r.x + 1, r.x + r.w - 1), r: r.t }); else if (r.x === 0) f.hang.push({ n, s: 'w', at: mid3(r.y + r.d * at, r.y + 1, r.y + r.d - 1), r: r.t }); };

// ── 방마다의 세간 ── q: { rich 0~2, u 난수, name }
const ROOM = R.ROOM = {
  객청: (f, r, q) => { const c = bar(f, r, '계산대'); by(f, c, '주인'); N(f, r, '술독장', 3, 1, .62); N(f, r, '술독장', 2, 1, .95); const l = grid(f, r, '탁자', 2, 2, 2, 1, [2, 2, 1, 1]); l.forEach((t, i) => { if (i % 3 !== 1) by(f, t, '손님'); }); f.lamps.push([r.x + r.w * .3, r.y + r.d * .45], [r.x + r.w * .75, r.y + r.d * .55]); },
  밥청: (f, r) => { const c = bar(f, r, '찜솥대'); by(f, c, '주인'); N(f, r, '찬장', 2, 1, .8); grid(f, r, '탁자', 2, 2, 1, 1, [1, 2, 1, 1]).forEach((t, i) => i % 2 || by(f, t, '손님')); f.lamps.push([r.x + r.w * .5, r.y + r.d * .5]); },
  가무청: (f, r) => { const t = C(f, r, '춤마루', Math.min(5, r.w - 4), 3, .5, .02); if (t) { seat(f, t.x + 1, t.y + 3, '악사', [t.x, t.y + 6]); } N(f, r, '거문고', 2, 1, .02); N(f, r, '병풍', 3, 1, .98); rug(f, r, '꽃깔개', Math.min(8, r.w - 4), 3, .5, .72); grid(f, r, '찻상', 2, 2, 2, 1, [1, 4, 1, 1]).forEach((e, i) => i % 2 || by(f, e, '손님')); const c = Wl(f, r, '계산대', 1, 2, .9); by(f, c, '주인'); for (const u of [.2, .5, .8]) f.lamps.push([r.x + r.w * u, r.y + r.d * .4]); },
  별실: (f, r) => { N(f, r, '병풍', 3, 1, .5); const t = C(f, r, '찻상', 2, 2, .5, .6); by(f, t, '손님'); N(f, r, '분재', 1, 1, 1); f.lamps.push([r.x + r.w / 2, r.y + r.d / 2]); },
  상방: (f, r) => { Wl(f, r, '장막침상', 2, 2, 0) || Wl(f, r, '침상', 1, 2, 0); N(f, r, '병풍', 3, 1, 1); { const t = C(f, r, '찻상', 2, 2, .8, .7); if (f.r() < .5) by(f, t, '손님'); } N(f, r, '경대', 1, 1, .6); f.lamps.push([r.x + r.w * .6, r.y + r.d * .5]); },
  제자방: (f, r) => { Wl(f, r, '침상', 1, 2, 0); if (r.w > 3) { const t = C(f, r, '침상', 1, 2, 1, 0); if (t && f.r() < .4) by(f, t, '제자'); } N(f, r, '궤', 1, 1, .5); C(f, r, '경상', 1, 1, f.r(), 1); if (f.r() < .5) N(f, r, '칼걸이', 2, 1, .5); },
  현관: (f, r) => { const t = C(f, r, '작은탁자', 1, 1, 1, .1); by(f, t, '주인'); C(f, r, '신발장', 2, 1, 0, .5); f.lamps.push([r.x + r.w * .5, r.y + r.d * .4]); },
  객방: (f, r) => { Wl(f, r, '침상', 1, 2, 0); if (r.w > 4) C(f, r, '침상', 1, 2, 1, 0); N(f, r, '궤', 1, 1, .5); const t = C(f, r, '작은탁자', 1, 1, .5, .9); if (f.r() < .55) by(f, t, '손님'); /* 묵는 손님 */ },
  부엌: (f, r) => { const t = N(f, r, '부뚜막', 3, 1, .2) || N(f, r, '부뚜막', 2, 1, .2); by(f, t, '일꾼'); N(f, r, '찬장', 2, 1, 1); Wl(f, r, '물독', 1, 1, 1); C(f, r, '도마상', 2, 1, .7, .7); N(f, r, '장작단', 1, 1, 0); },
  술광: (f, r) => { N(f, r, '술독줄', Math.min(4, r.w - 1), 1, 0); Wl(f, r, '술독줄', 1, 1, .8); C(f, r, '곡식자루', 1, 1, 1, .6); },
  곳간: (f, r) => { N(f, r, '선반', Math.min(3, r.w - 1), 1, 0); C(f, r, '상자더미', 1, 1, .95, .1); C(f, r, '곡식자루', 1, 1, .02, .9); C(f, r, '상자더미', 1, 1, 1, .9); },
  약청: (f, r) => { N(f, r, '약장', 3, 1, .3); if (r.w > 9) N(f, r, '약장', 3, 1, .8); const c = C(f, r, '약계산대', 3, 1, .35, .34); by(f, c, '주인'); Wl(f, r, '약재채반', 1, 1, .9); C(f, r, '긴의자', 2, 1, .95, .75); N(f, r, '약탕로', 1, 1, 1); f.lamps.push([r.x + r.w * .5, r.y + r.d * .5]); },
  약광: (f, r) => { N(f, r, '약장', Math.min(3, r.w - 1), 1, .1); Wl(f, r, '약재채반', 1, 1, .9); C(f, r, '단지줄', 2, 1, .9, .9); },
  진맥방: (f, r) => { const t = C(f, r, '찻상', 2, 2, .5, .4); by(f, t, '손님'); N(f, r, '병풍', 3, 1, .5); },
  병자방: (f, r) => { const n = Math.floor((r.w + 1) / 2); for (let i = 0; i < n; i++) put(f, r, '침상', r.x + i * 2, r.y, 1, 2); const b = f.things.filter(t => t.r === r.t && t.n === '침상'); if (b[0]) by(f, b[0], '환자'); C(f, r, '약탕로', 1, 1, 1, 1); },
  살림방: (f, r, q) => { Wl(f, r, q.rich ? '침상' : '이부자리', 1, 2, 0); N(f, r, '옷궤', 2, 1, .8); C(f, r, '소반', 1, 1, .6, .7); },
  화덕방: (f, r) => { const t = N(f, r, '화덕', 3, 2, .1); const m = C(f, r, '모루', 1, 1, .4, .55); by(f, m || t, '주인'); N(f, r, '칼걸이', 3, 1, .85); Wl(f, r, '담금통', 1, 1, .75); C(f, r, '연장대', 2, 1, .95, .55); C(f, r, '숯더미', 1, 1, .02, 1); },
  쇠광: (f, r) => { N(f, r, '쇠괴더미', 2, 1, 0); N(f, r, '연장대', 2, 1, 1); C(f, r, '숯더미', 1, 1, 0, 1); },
  전당청: (f, r) => { const y = r.y + Math.max(2, Math.floor(r.d * .42)), w = Math.max(2, r.w - 2); const t = put(f, r, '쇠창계산대', r.x, y, w, 1); by(f, t, '주인'); N(f, r, '골동장', 3, 1, .15); N(f, r, '골동장', 2, 1, .9); C(f, r, '긴의자', 2, 1, 0, 1); f.lamps.push([r.x + r.w * .5, y + 1.5]); },
  장부방: (f, r) => { const t = C(f, r, '책상', 2, 1, .5, .55); by(f, t, '서리'); N(f, r, '책장', 2, 1, .1); N(f, r, '책장', 2, 1, .9); hang(f, r, '족자', .5); },
  장부청: (f, r) => { const l = grid(f, r, '책상', 2, 1, 2, 2, [1, 3, 1, 2], { max: 4 }); l.forEach((t, i) => by(f, t, i ? '서리' : '주인')); N(f, r, '책장', 2, 1, .05); N(f, r, '책장', 2, 1, .35); N(f, r, '책장', 2, 1, .95); Wl(f, r, '철궤', 1, 1, .5); f.lamps.push([r.x + r.w * .5, r.y + r.d * .5]); },
  점포: (f, r, q) => { const c = C(f, r, '계산대', Math.min(3, r.w - 3), 1, .25, .4); by(f, c, '주인'); N(f, r, '진열장', 3, 1, .1, { g: q.goods }); N(f, r, '진열장', 3, 1, .9, { g: q.goods }); Wl(f, r, '진열장', 1, 2, .95, { g: q.goods }); C(f, r, '진열상', 2, 1, 1, .6, { g: q.goods }); f.lamps.push([r.x + r.w * .55, r.y + r.d * .55]); },
  책청: (f, r) => { for (const u of [0, .35, .7, 1]) N(f, r, '책장', 2, 1, u); const c = C(f, r, '책상', 2, 1, .25, .5); by(f, c, '주인'); Wl(f, r, '책장', 1, 2, .95); C(f, r, '책더미', 1, 1, .95, .55); f.lamps.push([r.x + r.w * .5, r.y + r.d * .5]); },
  서고: (f, r) => { for (const u of [0, .5, 1]) N(f, r, '책장', 2, 1, u); if (r.d > 5) for (let y = r.y + 2; y < r.y + r.d - 2; y += 2) { const n = Math.floor((r.w - 3) / 2); for (let i = 0; i < n; i++) put(f, r, '책장', r.x + 1 + i * 2 + (i >= n / 2 ? 1 : 0), y, 2, 1); } const t = C(f, r, '책상', 2, 1, .5, 1); by(f, t, '서생'); if (r.d > 5) f.lamps.push([r.x + r.w * .5, r.y + r.d * .7]); },
  베틀방: (f, r) => { const t = C(f, r, '베틀', 2, 2, .2, .3); by(f, t, '일꾼'); N(f, r, '진열장', 2, 1, 1, { g: '포목' }); C(f, r, '물레', 1, 1, 1, .8); },
  동헌: (f, r, q) => { const w = Math.min(6, r.w - 4), t = C(f, r, '단상', w, 2, .5, 0, { flat: 0 }); if (t) f.seats.push({ x: t.x + t.w / 2 - .5, y: t.y + .05, role: '주인', face: [t.x + t.w / 2, t.y + 9], up: 8, free: 1 }); hang(f, r, '해그림', .5); for (const u of [0, 1]) N(f, r, '의장창', 1, 1, u); for (let i = 0; i < 3; i++) for (const u of [.12, .88]) { const x = Math.round(r.x + (r.w - 1) * u), y = r.y + 3 + i * 2; if (y < r.y + r.d - 1 && inn(f, x, y) && !f.block[y * f.W + x]) seat(f, x, y, '나졸', [r.x + r.w / 2, y]); } C(f, r, '신문고9', 1, 1, 1, .9); Wl(f, r, '형틀9', 2, 1, .75); if (t) f.things.push({ n: '붉은길', x: t.x + t.w / 2 - 1, y: t.y + t.d, w: 2, d: r.y + r.d - t.y - t.d, flat: 1, r: r.t }); void q; },
  숙직방: (f, r) => { Wl(f, r, '침상', 1, 2, 0); N(f, r, '칼걸이', 2, 1, 1); const t = C(f, r, '작은탁자', 1, 1, .6, .7); by(f, t, '나졸'); },
  감옥: (f, r) => { const n = Math.floor((r.w - 1) / 4); for (let i = 0; i < n; i++) { const t = put(f, r, '감방', r.x + 1 + i * 4, r.y, 3, 3, { i }); if (t && i % 2) f.seats.push({ x: t.x + 1, y: t.y + 1, role: '죄수', face: [t.x + 1.5, t.y + 6], free: 1, in: 1 }); } const t = C(f, r, '작은탁자', 1, 1, .85, .95); by(f, t, '주인'); C(f, r, '형틀9', 2, 1, .1, 1); f.lamps.push([r.x + r.w * .5, r.y + r.d - 2]); },
  무기고: (f, r) => { N(f, r, '창걸이', 3, 1, 0); N(f, r, '칼걸이', 3, 1, 1); C(f, r, '갑옷걸이', 1, 1, 0, 1); C(f, r, '활통', 1, 1, 1, 1); },
  표국청: (f, r) => { const t = C(f, r, '큰탁자', 3, 2, .5, .3); by(f, t, '주인'); by(f, t, '표사'); N(f, r, '창걸이', 3, 1, 0); N(f, r, '칼걸이', 3, 1, 1); hang(f, r, '표기', .5); C(f, r, '짐궤', 2, 1, 0, .9); C(f, r, '짐궤', 2, 1, 1, .9); C(f, r, '상자더미', 1, 1, 0, .65); f.lamps.push([r.x + r.w * .3, r.y + r.d * .5], [r.x + r.w * .7, r.y + r.d * .5]); },
  숙소: (f, r) => { const row = y => { for (let x = r.x; x < r.x + r.w; x += 2) { const t = put(f, r, '침상', x, y, 1, 2); if (t) t.bunk = 1; } }; row(r.y); if (r.d > 7) row(r.y + r.d - 4); const t = C(f, r, '긴상', 3, 1, .5, .5); by(f, t, '제자'); C(f, r, '신발장', 2, 1, 1, .95); f.lamps.push([r.x + r.w * .5, r.y + r.d * .5]); },
  노름청: (f, r) => { grid(f, r, '노름판', 2, 2, 2, 1, [1, 2, 1, 1], { max: 6 }).forEach((t, i) => { by(f, t, '손님'); if (i < 2) by(f, t, '손님'); }); const c = bar(f, r, '계산대'); by(f, c, '주인'); N(f, r, '술독장', 2, 1, .9); for (const u of [.3, .7]) f.lamps.push([r.x + r.w * u, r.y + r.d * .5]); },
  역청: (f, r) => { const c = bar(f, r, '계산대'); by(f, c, '주인'); hang(f, r, '지도', .65); N(f, r, '편지장', 2, 1, .95); C(f, r, '긴의자', 2, 1, .1, .7); C(f, r, '짐궤', 2, 1, .95, .75); f.lamps.push([r.x + r.w * .5, r.y + r.d * .5]); },
  마구간: (f, r) => { const n = Math.floor(r.w / 3); for (let i = 0; i < n; i++) { put(f, r, '마구칸', r.x + i * 3, r.y, 3, 3, { i, horse: i % 3 !== 2 }); } C(f, r, '건초더미', 2, 1, 0, .95); C(f, r, '건초더미', 2, 1, .25, .95); Wl(f, r, '안장틀', 1, 1, .5); Wl(f, r, '연장대', 1, 2, .68); C(f, r, '물통', 1, 1, .5, .7); C(f, r, '물통', 1, 1, .58, .7); C(f, r, '곡식자루', 1, 1, .95, .5); const t = C(f, r, '안장틀', 1, 1, 1, .9); by(f, t, '주인'); },
  건초광: (f, r) => { N(f, r, '건초더미', 2, 1, 0); N(f, r, '건초더미', 2, 1, 1); C(f, r, '곡식자루', 1, 1, .5, .9); },
  수련청: (f, r) => { N(f, r, '창걸이', 3, 1, 0); N(f, r, '칼걸이', 3, 1, 1); hang(f, r, '무자', .5); for (const u of [.02, .98]) { const t = C(f, r, '목인', 1, 1, u, .45); by(f, t, '제자'); } C(f, r, '모래자루', 1, 1, 0, .8); C(f, r, '들돌', 1, 1, 1, .85); rug(f, r, '수련자리', Math.min(7, r.w - 5), Math.min(5, r.d - 4), .5, .55); seat(f, Math.floor(r.x + r.w / 2), r.y + 1, '주인', [r.x + r.w / 2, r.y + 9]); f.lamps.push([r.x + r.w * .5, r.y + r.d * .4]); },
  강당: (f, r) => { const t = C(f, r, '책상', 2, 1, .5, .14); by(f, t, '주인'); grid(f, r, '경상', 1, 1, 1, 1, [1, 4, 1, 1], { max: 12 }).forEach((e, i) => i % 2 === 0 && by(f, e, '서생')); N(f, r, '책장', 2, 1, 0); N(f, r, '책장', 2, 1, 1); hang(f, r, '족자', .5); f.lamps.push([r.x + r.w * .5, r.y + r.d * .5]); },
  법당: (f, r) => { const t = C(f, r, '불단', Math.min(5, r.w - 4), 2, .5, 0); if (t) seat(f, Math.floor(t.x + t.w / 2), t.y + 3, '주인', [t.x + t.w / 2, t.y]); for (const u of [0, 1]) N(f, r, '촛대', 1, 1, u); C(f, r, '목탁상', 1, 1, .3, .4); C(f, r, '종틀', 1, 1, 0, .8); for (let y = r.y + 4; y < r.y + r.d - 2; y += 1.5) for (let i = -3; i <= 3; i++) if (i && r.w / 2 + Math.abs(i) * 1.4 < r.w - 1) f.things.push({ n: '방석', x: r.x + r.w / 2 - .5 + i * 1.4, y, w: 1, d: 1, flat: 1, r: r.t }); f.lamps.push([r.x + r.w * .5, r.y + 3]); },
  선방: (f, r) => { rug(f, r, '왕골자리', 3, 2, .5, .6); f.things.push({ n: '방석', x: r.x + r.w / 2 - .5, y: r.y + r.d * .5, w: 1, d: 1, flat: 1, r: r.t }); N(f, r, '경상', 1, 1, .1); hang(f, r, '족자', .6); N(f, r, '향로', 1, 1, 1); },
  도전: (f, r) => { const t = C(f, r, '신단', Math.min(5, r.w - 4), 2, .5, 0); if (t) seat(f, Math.floor(t.x + t.w / 2), t.y + 3, '주인', [t.x + t.w / 2, t.y]); for (const u of [0, 1]) N(f, r, '촛대', 1, 1, u); rug(f, r, '태극자리', 3, 3, .5, .72); C(f, r, '향로', 1, 1, .2, .4); f.lamps.push([r.x + r.w * .5, r.y + 3]); },
  연단방: (f, r) => { const t = C(f, r, '단로', 2, 2, .3, .2); by(f, t, '일꾼'); N(f, r, '약장', 2, 1, 1); C(f, r, '단지줄', 2, 1, 1, .9); },
  흙방: (f, r) => { Wl(f, r, '이부자리', 1, 2, 0); N(f, r, '작은화덕', 1, 1, .7); C(f, r, '소반', 1, 1, .6, .55); C(f, r, '물독', 1, 1, 1, 0); C(f, r, '넝마', 1, 1, 0, 1); seat(f, r.x + Math.floor(r.w / 2), r.y + 1, '주인', [r.x + r.w / 2, r.y + 9]); },
  안방: (f, r, q) => { q.rich > 1 ? Wl(f, r, '장막침상', 2, 2, 0) : Wl(f, r, q.rich ? '침상' : '이부자리', 1, 2, 0); N(f, r, '옷궤', 2, 1, .75); if (q.rich) N(f, r, '경대', 1, 1, .4); const t = C(f, r, '소반', 1, 1, .6, .65); by(f, t, '주인'); by(f, t, '식구'); if (!q.rich) C(f, r, '물레', 1, 1, 1, 1); f.lamps.push([r.x + r.w * .55, r.y + r.d * .5]); },
  대청: (f, r, q) => { const t = C(f, r, q.rich > 1 ? '큰탁자' : '찻상', q.rich > 1 ? 3 : 2, 2, .5, .4); by(f, t, '주인'); by(f, t, '식구'); N(f, r, '병풍', 3, 1, .5); N(f, r, '도자기대', 1, 1, 0); N(f, r, '도자기대', 1, 1, 1); if (r.w > 9) { C(f, r, '의자', 1, 1, 0, .55); C(f, r, '의자', 1, 1, 1, .55); } if (q.rich) rug(f, r, '꽃깔개', 5, 4, .5, .45); C(f, r, '분재', 1, 1, 0, 1); f.lamps.push([r.x + r.w * .3, r.y + r.d * .5], [r.x + r.w * .7, r.y + r.d * .5]); },
  서재: (f, r) => { const t = C(f, r, '책상', 2, 1, .5, .55); by(f, t, '서생'); N(f, r, '책장', 2, 1, 0); N(f, r, '책장', 2, 1, .95); hang(f, r, '산수화', .5); C(f, r, '분재', 1, 1, 1, 1); },
  손님방: (f, r) => { N(f, r, '침상9', 2, 1, 0); C(f, r, '찻상', 2, 2, .6, .6); N(f, r, '분재', 1, 1, 1); },
  침방: (f, r) => { Wl(f, r, '장막침상', 2, 2, 0) || Wl(f, r, '침상', 1, 2, 0); N(f, r, '경대', 1, 1, .7); N(f, r, '옷궤', 2, 1, 1); },
  단장방: (f, r) => { N(f, r, '경대', 1, 1, .1); N(f, r, '경대', 1, 1, .4); N(f, r, '옷걸이', 2, 1, 1); },
  대전: (f, r) => { const w = Math.min(8, r.w - 6), t = C(f, r, '높은단', w, 3, .5, 0); if (t) f.seats.push({ x: t.x + t.w / 2 - .5, y: t.y + .75, role: '주인', face: [t.x + t.w / 2, t.y + 12], up: 13, free: 1 }); if (t) f.things.push({ n: '붉은길', x: t.x + t.w / 2 - 1.5, y: t.y + t.d, w: 3, d: r.y + r.d - t.y - t.d, flat: 1, r: r.t }); /* 길은 옥좌 한가운데에서 뻗는다 */ for (let y = r.y + 4; y < r.y + r.d - 1; y += 4) for (const u of [.2, .8]) { const t9 = put(f, r, '붉은기둥', r.x + Math.round((r.w - 1) * u), y); void t9; } for (let i = 0; i < 4; i++) for (const u of [.32, .68]) { const y = r.y + 5 + i * 2; if (y < r.y + r.d - 2) { const e = put(f, r, '의자', r.x + Math.round((r.w - 1) * u), y, 1, 1, { face: u < .5 ? 1 : -1 }); if (e && i < 2) by(f, e, '장로'); } } for (const u of [0, 1]) N(f, r, '세발향로9', 1, 1, u); hang(f, r, '문장걸개', .12); hang(f, r, '문장걸개', .88); for (const u of [.3, .7]) for (const v of [.4, .75]) f.lamps.push([r.x + r.w * u, r.y + r.d * v]); },
  고기청: (f, r) => { const c = C(f, r, '고기도마', 2, 1, .3, .42); by(f, c, '주인'); N(f, r, '고기걸이', 3, 1, .1); N(f, r, '고기걸이', 2, 1, .95); Wl(f, r, '물독', 1, 1, .9); C(f, r, '고기도마', 2, 1, .95, .6); f.lamps.push([r.x + r.w * .5, r.y + r.d * .55]); },
  작업청: (f, r, q) => { if (q.goods === '관') { const c = C(f, r, '관짝', 1, 2, .55, .45); by(f, c, '주인'); N(f, r, '연장대', 2, 1, .1); N(f, r, '널더미', 3, 1, .95); C(f, r, '관짝', 1, 2, 0, .8); } else { const c = C(f, r, '작업대', 3, 1, .35, .42); by(f, c, '주인'); N(f, r, '진열장', 3, 1, .08, { g: q.goods }); N(f, r, '진열장', 3, 1, .95, { g: q.goods }); C(f, r, '진열상', 2, 1, 1, .7, { g: q.goods }); Wl(f, r, '연장대', 1, 2, .95); } f.lamps.push([r.x + r.w * .5, r.y + r.d * .55]); },
  목욕청: (f, r) => { const c = bar(f, r, '계산대'); by(f, c, '주인'); const l = grid(f, r, '목욕통', 2, 2, 1, 1, [1, 3, 1, 1], { max: 6 }); void l; N(f, r, '옷걸이', 2, 1, .7); N(f, r, '물독', 1, 1, 1); Wl(f, r, '긴의자9', 1, 2, .9) || C(f, r, '긴의자', 2, 1, 0, .95); f.lamps.push([r.x + r.w * .3, r.y + r.d * .5], [r.x + r.w * .75, r.y + r.d * .5]); },
  작은사당: (f, r) => { const t = C(f, r, '토지단', 2, 1, .5, 0); if (t) { C(f, r, '향로', 1, 1, .9, .4); f.things.push({ n: '방석', x: t.x + .5, y: t.y + 2.4, w: 1, d: 1, flat: 1, r: r.t }); } N(f, r, '촛대', 1, 1, 0); seat(f, r.x, r.y + r.d - 2, '주인', [r.x + r.w / 2, r.y]); f.lamps.push([r.x + r.w * .15, r.y + r.d * .85]); },
  밀실: (f, r) => { N(f, r, '철궤', 1, 1, 0); N(f, r, '비급대', 1, 1, .5); C(f, r, '촛대', 1, 1, 1, 0); f.things.push({ n: '방석', x: r.x + r.w / 2 - .5, y: r.y + r.d - 2, w: 1, d: 1, flat: 1, r: r.t }); },
  대기방: (f, r) => { C(f, r, '긴의자', 2, 1, 0, .9); C(f, r, '작은탁자', 1, 1, .7, .4); N(f, r, '칼걸이', 2, 1, .5); },
  회의청: (f, r) => { const t = C(f, r, '회의상', Math.min(6, r.w - 6), 2, .5, .45); if (t) { by(f, t, '주인'); by(f, t, '장로'); by(f, t, '장로'); } N(f, r, '병풍', 3, 1, .5); N(f, r, '도자기대', 1, 1, 0); N(f, r, '분재', 1, 1, 1); for (const u of [.25, .75]) f.lamps.push([r.x + r.w * u, r.y + r.d * .5]); },
  군막청: (f, r) => { const t = C(f, r, '모래지도상', 3, 2, .5, .4); by(f, t, '주인'); by(f, t, '참모'); hang(f, r, '지도', .5); N(f, r, '책장', 2, 1, 0); N(f, r, '군기꽂이', 1, 1, 1); C(f, r, '책상', 2, 1, 0, 1); f.lamps.push([r.x + r.w * .5, r.y + r.d * .5]); },
  독청: (f, r) => { const t = C(f, r, '독솥', 2, 2, .5, .3); by(f, t, '주인'); N(f, r, '단지장', 3, 1, 0); N(f, r, '단지장', 3, 1, 1); C(f, r, '벌레단지', 1, 1, 0, .8); C(f, r, '도마상', 2, 1, 1, .8); f.lamps.push([r.x + r.w * .5, r.y + r.d * .5]); },
  독광: (f, r) => { N(f, r, '단지장', Math.min(3, r.w - 1), 1, 0); C(f, r, '벌레단지', 1, 1, 1, .8); },
  공방청: (f, r) => { const t = C(f, r, '작업대', 3, 1, .3, .4); by(f, t, '주인'); const e = C(f, r, '작업대', 3, 1, .8, .75); by(f, e, '일꾼'); N(f, r, '연장대', 2, 1, 0); N(f, r, '선반', 3, 1, 1); Wl(f, r, '모루', 1, 1, .9); f.lamps.push([r.x + r.w * .5, r.y + r.d * .5]); },
  목간: (f, r) => { C(f, r, '목욕통', 2, 2, .3, .3); N(f, r, '물독', 1, 1, 1); },
  손님청: (f, r) => { const t = C(f, r, '찻상', 2, 2, .5, .45); by(f, t, '주인'); by(f, t, '손님'); N(f, r, '병풍', 3, 1, .5); N(f, r, '분재', 1, 1, 1); rug(f, r, '꽃깔개', 5, 4, .5, .5); f.lamps.push([r.x + r.w * .5, r.y + r.d * .5]); },
  사당: (f, r) => { const t = C(f, r, '위패단', Math.min(8, r.w - 6), 2, .5, 0); if (t) { for (const s of [-1, 1]) { const x = s < 0 ? t.x - 1 : t.x + t.w; put(f, r, '촛대', x, r.y); } put(f, r, '향로', Math.floor(t.x + t.w / 2), t.y + 3); seat(f, r.x + 1, r.y + 3, '주인', [t.x + t.w / 2, t.y + 2]); } for (const u of [0, 1]) N(f, r, '도자기대', 1, 1, u); Wl(f, r, '책장', 1, 3, .35) /* 족보와 제문 */; Wl(f, r, '분재', 1, 1, .9); for (const [j, n9] of [[0, 3], [1, 5]]) for (let i = 0; i < n9; i++) f.things.push({ n: '방석', x: (t ? t.x + t.w / 2 : r.x + r.w / 2) - .5 + (i - (n9 - 1) / 2) * 1.5, y: Math.min(r.y + r.d - 3.4, r.y + 4.5) + j * 1.5, w: 1, d: 1, flat: 1, r: r.t }); hang(f, r, '문장걸개', .05); hang(f, r, '문장걸개', .95); f.lamps.push([r.x + r.w * .2, r.y + 3], [r.x + r.w * .8, r.y + 3]); },
  복도: (f, r) => { C(f, r, '분재', 1, 1, .5, 0); f.lamps.push([r.x + r.w * .4, r.y + 1], [r.x + r.w * .8, r.y + 1]); },
};

// 방마다 어울리는 것으로 빈 벽과 구석을 마저 채운다. 가운데는 사람이 다니게 비운다. [이름, 벽을 따라, 벽에서, 놓는 법(n 뒷벽 w 옆벽 c 구석)]
const FILL = R.FILL = {
  상방: [['도자기대', 1, 1, 'n'], ['옷궤', 2, 1, 'n'], ['분재', 1, 1, 'c'], ['거문고', 2, 1, 'c'], ['향로', 1, 1, 'c']], 제자방: [['옷궤', 2, 1, 'n'], ['물통', 1, 1, 'c'], ['활통', 1, 1, 'c'], ['궤', 1, 1, 'c']], 현관: [['물독', 1, 1, 'c'], ['신발장', 2, 1, 'c'], ['긴의자', 2, 1, 'c']],
  객방: [['병풍', 3, 1, 'n'], ['옷걸이', 2, 1, 'n'], ['경대', 1, 1, 'n'], ['물통', 1, 1, 'c'], ['짐궤', 2, 1, 'c'], ['분재', 1, 1, 'c']], 별실: [['도자기대', 1, 1, 'n'], ['거문고', 2, 1, 'n'], ['향로', 1, 1, 'c'], ['도자기대', 1, 1, 'c'], ['찻상', 2, 2, 'c']],
  부엌: [['선반', 2, 1, 'n'], ['단지줄', 2, 1, 'c'], ['곡식자루', 1, 1, 'c'], ['물통', 1, 1, 'c'], ['장작단', 1, 1, 'c'], ['도마상', 2, 1, 'c']], 술광: [['술독줄', 2, 1, 'n'], ['술독줄', 2, 1, 'c'], ['상자더미', 1, 1, 'c'], ['술독줄', 3, 1, 'c'], ['물통', 1, 1, 'c']],
  곳간: [['선반', 2, 1, 'n'], ['짐궤', 2, 1, 'c'], ['곡식자루', 1, 1, 'c'], ['상자더미', 1, 1, 'c'], ['단지줄', 2, 1, 'c'], ['상자더미', 1, 1, 'c']], 약광: [['약장', 2, 1, 'n'], ['단지장', 2, 1, 'n'], ['약재채반', 1, 1, 'c'], ['곡식자루', 1, 1, 'c'], ['단지줄', 2, 1, 'c']],
  살림방: [['궤', 1, 1, 'n'], ['물레', 1, 1, 'c'], ['작은탁자', 1, 1, 'c'], ['단지줄', 2, 1, 'c'], ['경대', 1, 1, 'n']], 안방: [['병풍', 3, 1, 'n'], ['궤', 1, 1, 'n'], ['작은탁자', 1, 1, 'c'], ['단지줄', 2, 1, 'c'], ['분재', 1, 1, 'c']], 침방: [['병풍', 3, 1, 'n'], ['작은탁자', 1, 1, 'c'], ['향로', 1, 1, 'c'], ['옷걸이', 2, 1, 'n'], ['분재', 1, 1, 'c']],
  쇠광: [['선반', 2, 1, 'n'], ['쇠괴더미', 2, 1, 'c'], ['상자더미', 1, 1, 'c'], ['숯더미', 1, 1, 'c']], 장부방: [['철궤', 1, 1, 'n'], ['책더미', 1, 1, 'c'], ['편지장', 2, 1, 'n'], ['분재', 1, 1, 'c'], ['책장', 2, 1, 'c']], 서재: [['도자기대', 1, 1, 'n'], ['책더미', 1, 1, 'c'], ['향로', 1, 1, 'c'], ['경상', 1, 1, 'c'], ['거문고', 2, 1, 'n']],
  무기고: [['연장대', 2, 1, 'n'], ['갑옷걸이', 1, 1, 'c'], ['활통', 1, 1, 'c'], ['짐궤', 2, 1, 'c'], ['갑옷걸이', 1, 1, 'c']], 숙직방: [['궤', 1, 1, 'n'], ['침상', 1, 2, 'w'], ['신발장', 2, 1, 'c'], ['물통', 1, 1, 'c']], 진맥방: [['약장', 2, 1, 'n'], ['분재', 1, 1, 'c'], ['향로', 1, 1, 'c'], ['침상', 1, 2, 'w']], 병자방: [['약재채반', 1, 1, 'c'], ['물통', 1, 1, 'c'], ['작은탁자', 1, 1, 'c']],
  건초광: [['건초더미', 2, 1, 'c'], ['곡식자루', 1, 1, 'c'], ['물통', 1, 1, 'c'], ['건초더미', 2, 1, 'c']], 연단방: [['단지장', 2, 1, 'n'], ['약재채반', 1, 1, 'c'], ['숯더미', 1, 1, 'c'], ['약탕로', 1, 1, 'c']], 독광: [['단지장', 2, 1, 'n'], ['단지줄', 2, 1, 'c'], ['벌레단지', 1, 1, 'c'], ['약재채반', 1, 1, 'c']], 베틀방: [['진열장', 2, 1, 'n'], ['베틀', 2, 2, 'c'], ['상자더미', 1, 1, 'c']],
  밀실: [['책장', 2, 1, 'n'], ['철궤', 1, 1, 'c'], ['골동장', 2, 1, 'n'], ['촛대', 1, 1, 'c']], 대기방: [['분재', 1, 1, 'c'], ['옷걸이', 2, 1, 'n'], ['긴의자', 2, 1, 'c'], ['도자기대', 1, 1, 'c']], 손님방: [['옷걸이', 2, 1, 'n'], ['병풍', 3, 1, 'n'], ['작은탁자', 1, 1, 'c'], ['향로', 1, 1, 'c']], 단장방: [['옷궤', 2, 1, 'n'], ['거문고', 2, 1, 'c'], ['옷걸이', 2, 1, 'c'], ['병풍', 3, 1, 'n']], 목간: [['물통', 1, 1, 'c'], ['옷걸이', 2, 1, 'n'], ['물독', 1, 1, 'c'], ['장작단', 1, 1, 'c']], 선방: [['경상', 1, 1, 'c'], ['책장', 2, 1, 'n'], ['분재', 1, 1, 'c']],
  약청: [['단지줄', 2, 1, 'c'], ['약재채반', 1, 1, 'c'], ['분재', 1, 1, 'c'], ['긴의자', 2, 1, 'c']], 화덕방: [['쇠괴더미', 2, 1, 'c'], ['물통', 1, 1, 'c'], ['상자더미', 1, 1, 'c'], ['숯더미', 1, 1, 'c']], 전당청: [['도자기대', 1, 1, 'c'], ['분재', 1, 1, 'c'], ['철궤', 1, 1, 'c']], 점포: [['상자더미', 1, 1, 'c'], ['단지줄', 2, 1, 'c'], ['분재', 1, 1, 'c'], ['긴의자', 2, 1, 'c']], 책청: [['책더미', 1, 1, 'c'], ['책장', 2, 1, 'c'], ['분재', 1, 1, 'c'], ['긴의자', 2, 1, 'c']],
  밥청: [['물독', 1, 1, 'c'], ['곡식자루', 1, 1, 'c'], ['단지줄', 2, 1, 'c']], 객청: [['분재', 1, 1, 'c'], ['술독줄', 2, 1, 'c'], ['도자기대', 1, 1, 'c']], 가무청: [['도자기대', 1, 1, 'c'], ['분재', 1, 1, 'c'], ['향로', 1, 1, 'c']], 동헌: [['책상', 2, 1, 'c'], ['의장창', 1, 1, 'c'], ['긴의자', 2, 1, 'c']], 표국청: [['상자더미', 1, 1, 'c'], ['짐궤', 2, 1, 'c'], ['활통', 1, 1, 'c'], ['갑옷걸이', 1, 1, 'c']],
  역청: [['상자더미', 1, 1, 'c'], ['짐궤', 2, 1, 'c'], ['안장틀', 1, 1, 'c'], ['긴의자', 2, 1, 'c']], 노름청: [['술독줄', 2, 1, 'c'], ['긴의자', 2, 1, 'c'], ['분재', 1, 1, 'c']], 수련청: [['목인', 1, 1, 'c'], ['활통', 1, 1, 'c'], ['모래자루', 1, 1, 'c'], ['물통', 1, 1, 'c']], 강당: [['분재', 1, 1, 'c'], ['책더미', 1, 1, 'c'], ['긴의자', 2, 1, 'c']], 법당: [['향로', 1, 1, 'c'], ['촛대', 1, 1, 'c'], ['도자기대', 1, 1, 'c']], 도전: [['촛대', 1, 1, 'c'], ['세발향로9', 1, 1, 'c'], ['군기꽂이', 1, 1, 'c'], ['분재', 1, 1, 'c']],
  대청: [['분재', 1, 1, 'c'], ['거문고', 2, 1, 'c'], ['향로', 1, 1, 'c'], ['긴의자', 2, 1, 'c']], 회의청: [['도자기대', 1, 1, 'c'], ['의자', 1, 1, 'c'], ['향로', 1, 1, 'c'], ['의자', 1, 1, 'c']], 장부청: [['책더미', 1, 1, 'c'], ['짐궤', 2, 1, 'c'], ['분재', 1, 1, 'c'], ['상자더미', 1, 1, 'c']], 군막청: [['군기꽂이', 1, 1, 'c'], ['긴의자', 2, 1, 'c'], ['책더미', 1, 1, 'c'], ['갑옷걸이', 1, 1, 'c']], 독청: [['단지줄', 2, 1, 'c'], ['약재채반', 1, 1, 'c'], ['벌레단지', 1, 1, 'c']], 공방청: [['상자더미', 1, 1, 'c'], ['쇠괴더미', 2, 1, 'c'], ['물통', 1, 1, 'c'], ['짐궤', 2, 1, 'c']], 손님청: [['도자기대', 1, 1, 'c'], ['찻상', 2, 2, 'c'], ['향로', 1, 1, 'c'], ['분재', 1, 1, 'c']], 숙소: [['궤', 1, 1, 'c'], ['옷걸이', 2, 1, 'c'], ['물통', 1, 1, 'c'], ['긴상', 3, 1, 'c']], 대전: [['향로', 1, 1, 'c'], ['도자기대', 1, 1, 'c'], ['의장창', 1, 1, 'c']], 복도: [['도자기대', 1, 1, 'c'], ['긴의자', 2, 1, 'n'], ['분재', 1, 1, 'c']], 사당: [['향로', 1, 1, 'c'], ['경상', 1, 1, 'c']], 흙방: [['장작단', 1, 1, 'c'], ['단지줄', 2, 1, 'c'], ['곡식자루', 1, 1, 'c']], 감옥: [['창걸이', 3, 1, 'c'], ['긴의자', 2, 1, 'c'], ['물통', 1, 1, 'c']], 마구간: [['곡식자루', 1, 1, 'c'], ['건초더미', 2, 1, 'c'], ['연장대', 2, 1, 'c']], 서고: [['책더미', 1, 1, 'c'], ['경상', 1, 1, 'c'], ['촛대', 1, 1, 'c']],
};
// 벽 가의 자리: 뒷벽, 옆벽, 오른쪽 가, 앞쪽 가. 키 큰 것은 앞쪽 가에 두지 않는다(뒤가 가린다)
const edge = (f, r, n, w, d) => { const l = [], tall = R.TALL.test(n) || /도자기대|의장창|갑옷|군기|모래자루|목인|베틀|술독줄/.test(n); for (let x = r.x; x + w <= r.x + r.w; x++) { l.push([x, r.y]); if (!tall) l.push([x, r.y + r.d - d]); } for (let y = r.y; y + d <= r.y + r.d; y++) { l.push([r.x, y]); if (!tall || y < r.y + r.d / 2) l.push([r.x + r.w - w, y]); } const k = f.r(); l.sort((a, b) => hash(a + '|' + k) - hash(b + '|' + k)); for (const [x, y] of l) { const near = f.things.some(t => !t.flat && t.n === n && Math.abs(t.x - x) + Math.abs(t.y - y) < 4); if (near && !/술독줄|건초더미|상자더미/.test(n)) continue; const t = put(f, r, n, x, y, w, d); if (t) return t; } return null; };
const stuff = (f, r, q) => { const l = FILL[r.t]; if (!l) return; const area = r.w * r.d, full = () => f.things.reduce((a, t) => a + (t.flat || f.rooms[t.r9] !== r ? 0 : t.w * t.d), 0) / area, goal = area < 30 ? .3 : area < 60 ? .26 : .2; for (let i = 0; i < l.length * 2 && full() < goal; i++) { const [n, w, d, m] = l[i % l.length]; if (i >= l.length && /병풍|거문고|찻상|베틀|작은탁자|경대/.test(n)) continue; if (q.rich === 0 && /도자기|병풍|분재|향로|거문고|경대/.test(n)) continue; m === 'n' ? N(f, r, n, w, d, f.r()) || edge(f, r, n, w, d) : m === 'w' ? Wl(f, r, n, w, d, f.r()) : edge(f, r, n, w, d); } };

// ── 가르기 ──
const add = (f, t, x, y, w, d) => { const r = { t, x, y, w, d }; f.rooms.push(r); for (let b = y; b < y + d; b++) for (let a = x; a < x + w; a++) f.tile[b][a] = FLOOR[t] || '마루'; return r; };
const keep = (f, x, y) => { if (inn(f, x, y)) f.keep[y * f.W + x] = 1; };
// 두 방 사이의 칸막이. 문 하나를 내고 문 앞뒤를 비운다
const hwall = (f, x, w, y, at) => { const g = at == null ? -1 : clamp(at, x, x + w - 1); for (let a = x; a < x + w; a++) f.walls.push({ s: 'n', x: a, y, door: a === g ? 1 : 0 }); if (g >= 0) { f.doors.push({ s: 'n', x: g, y }); keep(f, g, y); keep(f, g, y - 1); } };
const vwall = (f, y, d, x, at) => { const g = at == null ? -1 : clamp(at, y, y + d - 1); for (let b = y; b < y + d; b++) f.walls.push({ s: 'w', x, y: b, door: b === g ? 1 : 0 }); if (g >= 0) { f.doors.push({ s: 'w', x, y: g }); keep(f, x, g); keep(f, x - 1, g); } };
const split = (f, W, n, d, types, y0, xm = W) => { /* 뒤쪽 띠를 여러 방으로 */ const l = []; let x = 0; for (let i = 0; i < n; i++) { const w = i === n - 1 ? W - x : Math.round(W / n + (f.r() - .5) * 1.6); l.push(add(f, types[i % types.length], x, y0, w, d)); const g = x + Math.round(w * (.35 + f.r() * .3)), off = i && x > xm - 2; /* 옆방 위에 앉은 골방은 옆방을 거치지 않고 이웃 골방으로 통한다 */ if (i) vwall(f, y0, d, x, off ? y0 + d - 2 : null); hwall(f, x, w, y0 + d, off ? null : Math.min(g, xm - 1)); x += w; } return l; };
const STAIR = 4;
R.plan = o => { const S = K[o.kind] || K.가게, key = o.key || o.kind, W = clamp(Math.round((o.w || 2) * 5.6), S.min[0], S.max ? S.max[0] : 26), D = clamp(Math.round((o.d || 2) * 5.3), S.min[1], S.max ? S.max[1] : 18), nf = clamp(o.fl || S.fl || 1, 1, S.up ? 3 : 1), q = { rich: o.rank == null ? 1 : o.rank, goods: o.goods || '', name: o.name }, out = { kind: o.kind, name: o.name, W, D, rank: q.rich, floors: [] };
  // 방줄: 가운데 복도를 두고 앞뒤로 방이 늘어선다. gap은 앞줄에서 방 대신 비워 둘 자리 [x, 너비, 이름]
  const rows = (f, types, gap, k) => { const dc = k || nf > 1 ? 3 : 2, db = Math.ceil((D - dc) / 2), df = D - dc - db, n = Math.max(2, Math.floor(W / 5)); split(f, W, n, db, types, 0); const uniq = t => t === '목간' && f.rooms.some(r => r.t === t) ? '제자방' : t; const hall = add(f, '복도', 0, db, W, dc), y = db + dc, one = (x0, x1, j) => { const w0 = x1 - x0; if (w0 < 3) return j; const m = Math.max(1, Math.round(w0 / 5)); let x = x0; for (let i = 0; i < m; i++) { const w = i === m - 1 ? x1 - x : Math.round(w0 / m); add(f, uniq(types[(i + j + 1 + k) % types.length]), x, y, w, df); hwall(f, x, w, y, x + Math.round((w - 1) * .6)); if (x) vwall(f, y, df, x, null); x += w; } if (x1 < W) vwall(f, y, df, x1, null); return j + m; }; if (gap) { let [a, w, t] = gap; const g = add(f, t, a, y, w, df); one(a + w, W, one(0, a, 0)); return [hall, g]; } one(0, W, 0); return [hall]; };
  for (let k = 0; k < nf; k++) { const f = Floor(W, D, key + k), up = k < nf - 1, dn = k > 0, st = up || dn; f.k = k;
    if (!k && S.cells) { const w = 5, x = Math.floor((W - w) / 2), [h, g] = rows(f, S.cells, [x, w, S.main], 0); void h; f.main = g; const gx = x + 2; f.entry = [gx, D - 1]; for (let a = -1; a < 2; a++) for (let b = 1; b < 3; b++) keep(f, gx + a, D - b); }
    else if (!k) { const nb = S.back.length && D >= 8 ? Math.min(S.back.length, Math.floor(W / 4)) : 0, db = nb ? clamp(Math.round(D * .36), 3, 5) : 0, side = S.side && W >= 17 ? S.side[0] : null, ws = side ? clamp(Math.round(W * .27), 4, 6) : 0; if (nb) split(f, W, nb, db, S.back, 0, W - ws); const m = add(f, S.main, 0, db, W - ws, D - db); if (side) { const sd = add(f, side, W - ws, db, ws, D - db); void sd; vwall(f, db, D - db, W - ws, db + Math.round((D - db) * .55)); } f.main = m; const gx = clamp(Math.floor((W - ws) / 2), 1, W - 2); f.entry = [gx, D - 1]; f.gate = [gx - (W > 11 ? 1 : 0), W > 11 ? 2 : 1]; for (let a = -1; a < 2; a++) for (let b = 1; b < 3; b++) keep(f, gx + a, D - b); }
    else { const T = k === nf - 1 && k > 1 && S.top || S.up, v = S.open && k === 1 && W >= 16 && D >= 12 ? Math.round(W * .55) : 0, [h, g] = rows(f, T, v ? [0, v, '트임'] : null, k); f.main = h; if (g) { set(f, g.x, g.y, g.w, g.d, 1); f.open = g; } }
    // 계단은 옆벽(서)에 붙어 뒤로 오른다. 층마다 자리를 갈마들어 오르는 것과 내려가는 것이 겹치지 않는다
    for (const [on, to, x] of [[up, k + 1, k % 2 ? 1 : 0], [dn, k - 1, k % 2 ? 0 : 1]]) if (on) { const L = f.main.d < 3 ? 1 : f.main.d < STAIR + 1 ? 2 : 3, y = f.main.y + f.main.d - 1 - L, s = { x, y, w: 1, d: L, to, up: to > k, foot: [x, y + L] }; set(f, x, y, 1, L, 1); f.stairs.push(s); keep(f, x, y + L); if (!f.entry) f.entry = [x, y + L]; }
    if (!f.entry) f.entry = [0, D - 1]; void st;
    const O = f.rooms.slice().sort((a, b) => b.w * b.d - a.w * a.d); for (const r of O) if (r.t !== '트임') (ROOM[r.t] || ROOM.살림방)(f, r, q); /* 넓은 방에는 지붕을 받치는 기둥이 선다 */ if (f.main && f.main.w > 10 && f.main.d > 5 && !/대전|감옥|마구간/.test(f.main.t)) { const r = f.main; for (const u of r.w > 17 ? [.2, .5, .8] : [.24, .76]) for (const v of r.d > 11 ? [.33, .7] : [.5]) { /* 깔개와 문에서 드는 길, 앉은 사람 앞은 비켜 선다 */ const X = r.x + (r.w - 1) * u, Y = r.y + (r.d - 1) * v, l = []; for (let y = r.y + 1; y < r.y + r.d - 1; y++) for (let x = r.x + 1; x < r.x + r.w - 1; x++) { const q9 = Math.hypot(x - X, y - Y); if (q9 > 3.2 || f.entry && Math.abs(x - f.entry[0]) < 2 || f.things.some(t => t.flat && x + 1 > t.x && x < t.x + t.w && y + 1 > t.y && y < t.y + t.d) || f.seats.some(s => Math.abs(s.x - x) < 2 && Math.abs(s.y - y) < 2) || f.things.some(t => t.n === '기둥' && Math.hypot(t.x - x, t.y - y) < 3)) continue; l.push([q9, x, y]); } l.sort((a, b) => a[0] - b[0]); for (const [, x, y] of l) if (put(f, r, '기둥', x, y)) break; } }
    for (const r of O) stuff(f, r, q);
    // 창. 뒷벽과 옆벽에서 키 큰 세간이 가리지 않는 데마다 하나씩
    f.wins = []; for (const r of f.rooms) { if (!WIN.test(r.t)) continue; for (const [sd, a, b] of [['n', r.x, r.x + r.w], ['w', r.y, r.y + r.d]]) if (sd === 'n' ? r.y === 0 : r.x === 0) for (let u = Math.ceil(a / 3) * 3; u < b - 2; u += 3) f.wins.push({ s: sd, at: u + .55, w: 2 }); }
    f.wins = f.wins.filter(w => !f.things.some(t => R.TALL.test(t.n) && t.wall === w.s && (w.s === 'n' ? t.y === 0 && t.x < w.at + 1.9 && t.x + t.w > w.at + .1 : t.x === 0 && t.y < w.at + 1.9 && t.y + t.d > w.at + .1)) && !f.hang.some(h => h.s === w.s && Math.abs(h.at - w.at - 1) < 2) && !f.stairs.some(s => w.s === 'w' && s.x < 2 && s.y < w.at + 2 && s.y + s.d > w.at));
    f.seats = f.seats.filter(s => s.free || !f.block[s.y * W + s.x]); if (!k && !f.seats.some(s => s.role === '주인')) { const s = f.seats.find(s => !s.free && f.rooms.indexOf(f.main) >= 0 && s.x >= f.main.x && s.x < f.main.x + f.main.w && s.y >= f.main.y); if (s) s.role = '주인'; }
    for (const t of f.things) if (t.wall === 'n' && t.y > 0 || !t.wall && t.y > 0 && R.TALL.test(t.n)) t.low = 1; /* 칸막이 앞의 장은 뒷방을 가리지 않게 허리 높이다 */
    const at = (x, y) => f.rooms.findIndex(r => x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.d); f.at = at; f.runs = []; for (const w0 of f.walls) { const w = Object.assign({ n: 1, a: at(w0.x, w0.y), b: w0.s === 'n' ? at(w0.x, w0.y - 1) : at(w0.x - 1, w0.y) }, w0), l = f.runs[f.runs.length - 1]; if (l && !w.door && !l.door && l.s === w.s && l.a === w.a && l.b === w.b && (w.s === 'n' ? l.y === w.y && l.x + l.n === w.x : l.x === w.x && l.y + l.n === w.y)) l.n++; else f.runs.push(w); }
    for (const w of f.runs) if (!w.door && w.n > 2) { const h = hash(key + k + w.s + w.x + ',' + w.y), t = f.rooms[w.a].t, b = f.rooms[w.b].t; w.deco = /흙방|마구간|감옥|화덕방|트임/.test(t) ? '' : /객청|가무청|복도|별실/.test(t) && /별실|객방|상방|가무|단장/.test(b) ? '살창' : f.things.some(q => q.r9 === w.a && q.wall === 'n' && w.s === 'n' && q.x < w.x + w.n / 2 + 1 && q.x + q.w > w.x + w.n / 2 - 1) ? '' : ['산수화', '족자', '걸개', '살창'][(h * 4) | 0]; }
    for (const w of f.runs) if (!w.door) { const at9 = (q, u) => q !== w && q.s === w.s && (w.s === 'n' ? q.y === w.y && q.x === u : q.x === w.x && q.y === u), s0 = w.s === 'n' ? w.x : w.y; w.p0 = f.runs.some(q => q.door && at9(q, s0 - 1)) ? 0 : 1; w.p1 = f.runs.some(q => at9(q, s0 + w.n)) ? 0 : 1; }
    if (f.open) { const g = f.open; f.runs = f.runs.filter(w => f.rooms[w.a] !== g); f.runs.push({ s: 'n', x: g.x, y: g.y, n: g.w, rail: 1 }); }
    f.whole = whole(f); out.floors.push(f); }
  return out; };
R.TALL = /장$|술독장|약장|책장|선반|병풍|걸이|의장창|단지장|골동장|편지장|찬장|장막침상|단상|높은단|불단|신단|위패단|감방|마구칸|화덕|부뚜막/;
R.whole = whole;
if (typeof module !== 'undefined') module.exports = R;
})(typeof window !== 'undefined' ? window : globalThis);
