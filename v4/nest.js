// 천산의 아이들. 교도와 명문가의 아이는 육영당에 다니고, 끌려온 아이는 양고당에서 자란다
// (2026-12-31 사용자: 「기존 교도나 뭐 명문가 애들이 들어가는곳과 / 애들 납치해서 데려와서 고독같은거 먹이고 키우는곳」. 설계 docs/design/world/v4-map-walk.md 「천산의 두 학당」, 글 v4/scenes/nest.js와 v4/scenes/hall.js)
//  P.v4nest = { k: 길(아직 집에 있다) | 굴(양고당에 산다) | 밖(빠져나왔다) | 교(교의 사람으로 남았다), from 끌려간 해, home 난 마을, gu: 배 속의 벌레(0 없음, 1 굶는 중, 2 약을 먹어 자는 중), due 다음에 아플 달 }
//  엔진의 난수(P.R)는 쓰지 않는다
(function (G) {
'use strict';
const V4 = G.V4 = G.V4 || {}, LIFE = G.LIFE, V2 = G.V2; if (!LIFE || !V2) return;
const N = V4.nest = {}, I = () => LIFE._in, now = P => P.year * 12 + (P.month || 1), H = (P, k) => LIFE.LAND.hash(`${P.seed}|양고당|${k}`), of = P => P.v4nest || null; N.of = of;
N.LOT = '양고당'; if (LIFE.LOT_NAME) LIFE.LOT_NAME[N.LOT] = '양고당에 끌려온 아이';
// ---------- 시작 ---------- 감숙의 마을에서 태어나 일곱 살에 끌려간다. 태어나는 법은 이름 없는 마을과 같다
V2.STARTS.taken = Object.assign({}, V2.STARTS.village, { n: '마', title: '끌려간 아이', home: 'tianshan', d: '감숙 변방의 가난한 마을에서 태어난다. 우물이 마른 해에 낯선 수레가 와서 아이들을 싣고 간다. 닿는 곳은 천산의 굴이다. 거기 아이들은 이름 대신 번호로 불리고, 달마다 약을 받아야 산다.' });
const make0 = V2.create; V2.create = function (o = {}) { if (o.start !== 'taken') return make0.call(this, o); const P = make0.call(this, Object.assign({}, o, { start: 'village', wish: '감숙' })); P.v4nest = { k: '길' }; return P; };
{ const box = typeof document !== 'undefined' && document.getElementById('v2start'), ma = box && box.querySelector('[data-st="ma"]'); if (ma && !box.querySelector('[data-st="taken"]')) { const b = document.createElement('button'); b.type = 'button'; b.dataset.st = 'taken'; b.textContent = V2.STARTS.taken.title; b.onclick = () => { G.V2_START = 'taken'; try { sessionStorage.setItem('v2_start', 'taken'); } catch (e) { /* 저장을 막아 둔 창 */ } G.V2_DRAW_START(); }; ma.after(b); if (G.V2_DRAW_START) G.V2_DRAW_START(); } }
// ---------- 끌려가고, 빠져나오고, 남는다 ----------
const parents = P => I().familyOf(P).filter(n => (n.rels || []).some(r => /^(아버지|어머니)$/.test(r)) && n.alive !== false);
N.take = P => { const T = of(P) || (P.v4nest = {}); Object.assign(T, { k: '굴', from: P.year, home: P.place, gu: 0 }); for (const n of I().familyOf(P)) n.apart = true; P.flags.leftHome = P.year; if (P.v2.vil) P.v2.vil.left = P.year; P.moveSay = { to: 'tianshan', t: '낯선 수레에 실려 스무 날을 달려 천산에 닿았다.' }; I().moveTo(P, 'tianshan'); P.lot = { k: N.LOT, since: P.year }; (P.events = P.events || []).push(`${P.age}세에 천산의 양고당으로 끌려갔다`); };
N.free = P => { const T = of(P); T.k = '밖'; T.out = P.year; P.lot = null; delete P.flags.leftHome; if (P.v2.vil) { P.v2.vil.at = P.v2.vil.at || P.v2.vil.born; P.v2.vil.left = null; } for (const n of I().familyOf(P)) delete n.apart; P.moveSay = { to: T.home, t: '상단의 짐 사이에 숨어 산을 내려와, 물어물어 집으로 돌아왔다.' }; I().moveTo(P, T.home); if (T.gu) T.due = now(P) + 1; P.events.push(`${P.age}세에 양고당을 빠져나와 집으로 돌아왔다`); };
// 교에 남는다. 열다섯에 교도의 자식들과 함께 마도관에 드는 길(engine/cultivation/cult.js)로 이어진다
N.stay = (P, how) => { const T = of(P); T.k = '교'; P.lot = null; P.home = 'tianshan'; I().join(P, 'demon', how, 0, null, '교도'); if (P.member && P.member.fid === 'demon') P.member.born = true; P.events.push(`${P.age}세에 양고당에서 살아 나와 교도가 되었다`); };
N.in = P => !!(of(P) && of(P).k === '굴'); N.know = P => !!(of(P) && of(P).k !== '길');
// ---------- 달마다 ----------
const ACHE = ['그믐이 지나자 배 속에서 무언가가 돌아누웠다. 밤새 무릎을 안고 앉아 있었다.', '한 달 만에 또 배가 뒤틀렸다. 지난번보다 짧았다.', '이번에는 식은땀만 났다. 배 속의 것이 힘을 잃어 가는 모양이었다.', '넉 달째에는 아무 일도 없었다. 배 속이 조용했다. 벌레가 죽은 것이다.'];
N.month = P => { const T = of(P); if (!T || !P.alive) return; const say = (t, k) => I().say(P, t, k || 'path', P.month);
  if (T.k === '길' && P.age >= 8 && !P.captivity && P.month >= 3) { say('우물이 마른 두 번째 봄, 새벽에 물을 길러 나갔다가 뒤에서 자루가 씌워졌다. 눈을 떴을 때는 수레가 밤길을 달리고 있었다. 스무 날 뒤 눈 덮인 산허리에서 문 하나가 열렸다.', 'big'); N.take(P); T.gu = 2; return; }
  if (T.k === '굴' && P.age >= 15) { say('열다섯이 된 아이들은 굴에서 나와 겉옷과 칼을 받았다. 번호를 적은 나무패는 거두어 갔다. 나는 이제 교도였다.', 'big'); N.stay(P, '양고당에서 살아 나와 '); return; }
  // 약이 끊긴 배. 굶는 벌레는 석 달을 날뛰다가 죽는다. 약이 거의 다 듣던 몸일수록 더 아프다
  if (T.k === '밖' && T.gu === 1 && now(P) >= (T.due || 0)) { const n = T.ache = (T.ache || 0) + 1; say(ACHE[Math.min(n, ACHE.length) - 1], n > 3 ? 'ok' : ''); if (n === 1) I().hurtMe(P, 1, { kind: '내상', why: '배 속의 고독이 굶주려' }); if (n > 3) T.gu = 0; else T.due = now(P) + 1; } };
// ---------- 자리 ----------
N.site = (o, n) => (o.spots || []).find(s => s.n === n) || null;
const door = (o, n) => { const s = N.site(o, n), g = s && V4.grid(o), d = s && (g.door(s) || g.near(s.i + (s.w >> 1), s.j + s.d, 12)); return d ? [Math.floor(d[0]), Math.floor(d[1])] : null; }; N.door = door;
// 굴에 사는 아이의 집은 양고당이다(v4/flow.js homeAt)
N.seat = (P, o) => { if (!N.in(P) || !o || o.road) return null; const d = door(o, N.LOT); return d && [d[0] + .5, d[1] + .5]; };
N.mine = (P, s) => N.in(P) && !!s && s.n === N.LOT;
// ---------- 하루 ---------- 할 일 판(v4/todo.js)의 한 줄. 두 달에 한 번 새 하루가 열린다
const pupil = P => P.place === 'tianshan' && P.age >= 7 && P.age < 15 && !P.lot && !!P.member && P.member.fid === 'demon' && !P.jail && !P.captivity; N.pupil = pupil;
N.day = P => { const T = N.in(P) ? 'nest' : pupil(P) ? 'hall' : ''; if (!T || P.age < 7) return null; const at = P.v4day || -9; if (now(P) - at < 2) return null; const l = V4.scene.list.filter(s => s.day === T && (!s.ok || s.ok(P))), s = l.length && l[Math.floor(now(P) / 2) % l.length]; return s ? { h: T === 'nest' ? '굴의 하루' : '학당의 하루', t: T === 'nest' ? '아이들 줄에 선다' : '육영당에 올라간다', s: T === 'nest' ? '' : '산허리까지 반나절', id: s.id, at: s.at, lift: s.lift } : null; };
N.did = P => { P.v4day = now(P); };
})(typeof window !== 'undefined' ? window : globalThis);
