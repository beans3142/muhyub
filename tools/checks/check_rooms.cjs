#!/usr/bin/env node
// 건물 안(v4/room_plan.js)이 갖출 것(docs/design/world/v4-map-walk.md 「건물 안」)
//  어느 방이든 문과 계단으로 걸어서 닿는다. 짜는 쪽의 셈을 믿지 않고 여기서 따로 걸어 본다
//  첫 층에 주인이 있다. 그림 없는 세간과 이름 없는 방이 없다. 아래층의 오르는 계단과 위층의 내리는 계단이 짝이 맞는다
//  고을의(--all이면 모든 고을) 가게와 문파의 채가 제 갈래로 들어간다. 손대는 세간은 실제로 놓이는 것이다. 안에서 하는 말에 숫자와 빈칸이 없다
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..', '..'), at = p => path.join(root, p); global.window = global;
for (const m of fs.readFileSync(at('v2/index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1]) || /^ui\/tile\w*\.js$/.test(m[1])) require(at(m[1]));
const load = f => { const M = require(at(f)); return M && Object.keys(M).length ? M : null; };
const R = load('v4/room_plan.js') || V4.rooms; load('v4/room_art.js'); load('v4/room_say.js'); const A = V4.roomArt || G9('art'); function G9() { throw new Error('room_art을 찾지 못했다: ' + Object.keys(V4)); }
const bad = new Map(), no = t => bad.set(t, (bad.get(t) || 0) + 1), used = new Set(); let plans = 0, rooms = 0, sat = 0, stood = 0;
const walk = f => { const { W, D } = f, wall = new Set(); for (const r of f.runs) if (!r.door) for (let i = 0; i < r.n; i++) wall.add(r.s + (r.s === 'n' ? r.x + i : r.x) + ',' + (r.s === 'n' ? r.y : r.y + i)); const s0 = [Math.floor(f.entry[0]), Math.floor(f.entry[1])], seen = new Set([s0.join()]), q = [s0];
  for (const [x, y] of q) for (const [a, b, w] of [[x + 1, y, 'w' + (x + 1) + ',' + y], [x - 1, y, 'w' + x + ',' + y], [x, y + 1, 'n' + x + ',' + (y + 1)], [x, y - 1, 'n' + x + ',' + y]]) { const k = a + ',' + b; if (a < 0 || b < 0 || a >= W || b >= D || seen.has(k) || wall.has(w) || f.block[b * W + a]) continue; seen.add(k); q.push([a, b]); } return seen; };
for (const k in R.KIND) for (const [w, d, fl] of [[1, 1, 0], [2, 1, 0], [2, 2, 0], [3, 2, 2], [4, 3, 3], [6, 4, 3]]) for (let s = 0; s < 6; s++) { const p = R.plan({ kind: k, w, d, fl, rank: s % 3, key: k + w + d + s }), nm = `${k} ${p.W}x${p.D}`; plans++;
  p.floors.forEach((f, z) => { const go = walk(f), up = p.floors[z + 1]; for (const t of f.things) { used.add(t.n); if (!A.known(t.n)) no(`${k}: 그림 없는 세간 ${t.n}`); }
    f.rooms.forEach((r, i) => { if (!r.w || r === f.open) return; rooms++; if (!R.ROOM[r.t] && r.t !== '트임' && r.t !== '복도') no(`${k}: 이름 없는 방 ${r.t}`); let ok = 0; for (let y = r.y; y < r.y + r.d; y++) for (let x = r.x; x < r.x + r.w; x++) if (f.at(x, y) === i && go.has(x + ',' + y)) ok++; if (!ok) no(`${nm} ${z + 1}층 ${r.t}: 걸어서 닿지 않는다`); });
    for (const t of f.stairs) if (!go.has(t.foot.map(Math.floor).join())) no(`${nm} ${z + 1}층: 계단에 닿지 않는다`);
    if (up && !(f.stairs.some(t => t.to === z + 1) && up.stairs.some(t => t.to === z))) no(`${nm}: ${z + 1}층과 위층의 계단이 짝이 없다`);
    // 의자와 걸상과 방석에 앉는 이는 그 위에 앉는다. 두 사람이 한자리에 앉지 않고, 키 큰 세간이 안쪽 문을 가리지 않는다
    for (const s of f.seats) { if (s.on && !(s.x + .5 >= s.on.x && s.x + .5 <= s.on.x + s.on.w && s.y + .5 >= s.on.y && s.y + .5 <= s.on.y + s.on.d)) no(`${k}: ${s.role}이(가) 앉은 자리가 ${s.on.n} 밖이다`); if (!s.sit && /손님|서생|장로/.test(s.role)) stood++; else if (s.sit) sat++; for (const e of f.seats) if (e !== s && Math.hypot(e.x - s.x, e.y - s.y) < .6) no(`${k}: 두 사람이 한자리에 있다(${s.role}, ${e.role})`); }
    for (const t of f.things) if (!t.flat && R.TALL.test(t.n)) for (const q of f.doors) if (q.s === 'n' ? q.y === t.y && t.x > q.x && t.x <= q.x + t.d : q.x === t.x && t.y > q.y && t.y <= q.y + t.w) no(`${k}: ${t.n}이(가) 안쪽 문을 가린다`);
    const on = (t, q) => t.x < q.x + q.w && t.x + t.w > q.x && t.y < q.y + q.d && t.y + t.d > q.y; for (const t of f.things.filter(t => t.n === '기둥')) { if (f.things.some(q => q.flat && on(t, q))) no(`${nm} ${z + 1}층: 기둥이 깔개 위에 섰다`); if (f.entry && t.y > f.D - 4 && Math.abs(t.x - f.entry[0]) < 1.5) no(`${nm}: 기둥이 문에서 드는 길을 막는다`); }
    for (const t of f.things.filter(t => /^(단상|높은단)$/.test(t.n))) for (const q of f.things) if (q.n === '붉은길' && Math.abs(q.x + q.w / 2 - t.x - t.w / 2) > .6) no(`${nm}: 붉은 길이 ${t.n}과 어긋난다`);
    if (!z && !f.seats.some(q => q.role === '주인')) no(`${nm}: 주인이 없다`); }); }
if (stood * 12 > sat) no(`앉을 사람이 서 있다: ${stood}명(앉은 이 ${sat}명)`);
// 실제 고을의 가게와 채
global.document = global.document || { addEventListener() {}, body: { classList: { add() {}, remove() {}, contains: () => false } }, getElementById: () => null, createElement: () => ({ style: {}, classList: { add() {}, remove() {} }, getContext: () => null }) }; global.addEventListener = global.addEventListener || (() => {}); require(at('v4/grid.js')); load('v4/inside.js'); LIFE.init(); const P = V2.create({ seed: 5, start: 'il' }); LIFE.run(P).next(); let sites = 0, halls = 0; const kinds = {}, main9 = new Set();
for (const id of process.argv.includes('--all') ? Object.keys(PLACES2) : ['il', 'luoyang', 'songshan', 'wudang', 'hefei', 'chengdu', 'beijing', 'huashan'].filter(k => PLACES2[k])) { P.place = id; TILECITY.forget(); const o = TILECITY.plan(P, id); if (!o || !o.spots) continue; for (const s of o.spots) { const k = V4.inside.kind(s); if (!k) continue; sites++; kinds[k] = 1; if (!R.KIND[k]) no(`${o.n || id} ${s.n}: 모르는 갈래 ${k}`); } for (const h of V4.inside.halls(o, V4.grid(o))) { halls++; kinds[h.k] = 1; if (!R.KIND[h.k]) no(`${id} ${h.n}: 갈래 없는 채`); if (h.k === '본전') main9.add(h.n); }
  /* 두 집이 문 앞 칸을 함께 쓰면 한 집에는 못 들어간다 */ const u9 = new Map(); for (const [s, q] of V4.inside.doors(o, V4.grid(o))) { const k = q.join(); if (u9.has(k)) no(`${id}: ${u9.get(k)}와(과) ${s.n}의 문이 한 칸에 겹친다`); u9.set(k, s.n); } }
// 옥좌가 놓이는 대전은 우두머리의 집뿐이다
for (const [n, k] of [['대웅전', '절'], ['백의전', '절'], ['달마원', '연무당'], ['조사전', '사당'], ['단조각', '공방'], ['구난당', '약당'], ['한림원', '장경각'], ['감원', '장로각'], ['재초원', '도관'], ['육영당', '숙소']]) if (main9.has(n)) no(`${n}: ${k}이어야 할 채에 옥좌가 놓였다`);
if (process.argv.includes('--names')) console.log('대전', [...main9].join(' '));
// 말과 손대는 세간
const say = (v, w) => typeof v === 'string' ? (/[0-9]/.test(v) && no(`말에 숫자: ${v}`), v.trim() || no(`빈 말: ${w}`), /—|{|undefined/.test(v) && no(`말에 남은 표시: ${v}`)) : v && Object.entries(v).forEach(([k, x]) => say(x, w + '/' + k)); say(V4.roomSay.D, '말');
// 어른 자리에 소년을 앉히지 않는다. 맡은 일마다 사내, 여자, 늙은이의 말이 다 있다(여자가 하오체로 떨어지지 않는다). 우리 문파 사람에게 하는 말도 같다
global.PIECE_DATA = global.PIECE_DATA || (() => { const w = {}; new Function('window', fs.readFileSync(at('art/piece_data.js'), 'utf8') + ';')(w); return w.PIECE_DATA || {}; })(); load('art/portrait_meta.js'); global.PORTRAIT_META = window.PORTRAIT_META || PORTRAIT_META; load('v4/folk.js'); { const Q = V4.folk.pool(), A9 = id => (PORTRAIT_META[id] || {}).age || 30; for (const k of ['man', 'woman', 'old']) { if (Q[k].length < 20) no(`사람 모음 ${k}이(가) 너무 적다`); for (const id of Q[k]) if (A9(id) < 18) no(`어른 모음 ${k}에 ${A9(id)}살 ${id}`); } for (const id of V4.folk.grown(Q.mart, 20)) if (A9(id) < 20) no(`나이를 거르지 못했다: ${id}`); }
for (const [r, l] of Object.entries(V4.roomSay.D)) for (const [k, v] of Object.entries(l)) if (r === '주인' || k === '*' && r !== '악사') for (const t of ['남', '여', '노']) if (!(v[t] || []).length && !(t === '노' && v.남) && !(v.승 && !v.남)) no(`${r} ${k}: ${t} 말이 없다`);
for (const k in R.KIND) if (!V4.roomSay.D.주인[k]) no(`${k}: 주인의 말이 없다`);
const hold = fs.readFileSync(at('v4/room_hold.js'), 'utf8'); for (const m of hold.matchAll(/^put\('([^']+)'/gm)) for (const n of m[1].split(' ')) if (!used.has(n)) no(`손대는 세간 ${n}: 어느 방에도 놓이지 않는다`);
for (const m of hold.replace(/\/\/.*$/gm, '').matchAll(/'([^'\n]*[가-힣][^'\n]*)'/g)) if (/[0-9]/.test(m[1].replace(/^\S+9(?= |$)|침상9/g, ''))) no(`손대는 글에 숫자: ${m[1]}`);
console.log(`짜임 ${plans} 방 ${rooms} 세간 ${used.size}종 고을의 집 ${sites}(갈래 ${Object.keys(kinds).length}) 문파의 채 ${halls} 틀림 ${bad.size}`); if (bad.size) console.log([...bad].slice(0, 25).map(([t, n]) => `${t}${n > 1 ? ' ×' + n : ''}`).join('\n')); process.exit(bad.size || plans < 100 || sites < 100 || halls < 60 ? 1 : 0);
