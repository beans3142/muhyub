// 고을을 쥔 쪽의 방침과 그것이 거리에 드러나는 모습(2026-12-31 사용자: 「행동이나 방침 분위기 쪽 추가 설계 진행」). 설계: docs/design/world/v4-air.md
//  LIFE.RULE.lord(P, 곳)   이 고을을 쥔 쪽 하나. { n 이름, way 지킴·걷음·겁줌·내버려둠, fid, mine 내 세력인가 } 없으면 null
//  LIFE.RULE.shown(P, 곳)  그 방침이 거리에서 보이면 그 임자
//  LIFE.RULE.push(P, 곳)   방침과 이웃 고을이 분위기의 점수(v4/air.js score)를 미는 만큼
//  LIFE.RULE.root(P, 곳)   내가 바꾸어 놓은 일의 기억. 누구와 무슨 일이었나
// 방침은 이미 있는 값에서 끌어낸다. 세력의 편과 갈래, 전쟁에서 넘어간 땅, 내가 쥔 땅을 다루는 법(보호·점령·수탈). 엔진의 난수를 쓰지 않는다
/* global Game */
(G => { 'use strict'; const L = G.LIFE; if (!L || !L.TOWN || !L.LAND || !L.AIR) return; const R = L.RULE = {}, A = L.AIR, H = s => L.LAND.hash(s), at = (P, id) => id || P.place;
R.WAYS = ['지킴', '걷음', '겁줌', '내버려둠'];
const seed = P => P.world && P.world.v2 && P.world.v2.seed || P.seed;
// 세력의 편과 갈래가 백성을 대하는 법을 정한다. 같은 갈래도 집안마다 다르다
R.way = (P, f) => { const h = H([seed(P), f.id, '방침'].join('|')); if (f.t === '마') return '겁줌'; if (f.t === '사' || f.t === '암') return h < .55 ? '걷음' : '겁줌'; if (f.t === '관') return '걷음'; if (f.lad === 'clan') return h < .6 ? '지킴' : '걷음'; if (f.t === '정') return f.rel === '도' && h < .5 ? '내버려둠' : '지킴'; return h < .4 ? '지킴' : '내버려둠'; };
// 내가 쥔 땅. 그 마을이 어느 고을에 있는지는 이름으로 찾고, 못 찾으면 우리 세력이 앉은 고을로 친다
const MINE = { 보호: '지킴', 점령: '겁줌', 수탈: '걷음' };
R.mine = (P, id) => { const f = P.force; if (!f || !f.lands) return null; id = at(P, id); const T = L.LAND.town(id), names = T ? T.vil.map(v => (L.LAND.vil(P, v) || {}).n) : []; const l = f.lands.filter(x => !x.lost && (names.includes(x.n) || f.home === id)); if (!l.length) return null; const it = l.slice().sort((a, b) => b.y0 - a.y0)[0]; return { n: f.name, way: MINE[it.how] || '지킴', fid: null, mine: it }; };
const WON = { demon: ['천마신교', '겁줌'], sapa: ['사도련', '걷음'], league: ['무림맹', '지킴'] };
R.lord = (P, id) => { id = at(P, id); if (!P || !P.walks) return null; const m = R.mine(P, id); if (m) return m; const e = L.FRONT && L.FRONT.at ? L.FRONT.at(P, id) : null; if (e && /넘어감|눌러앉음/.test(e.st || '') && WON[e.by]) return { n: WON[e.by][0], way: WON[e.by][1], fid: null }; const s = L.LAND.side(P, id), f = s && s.fid && L.facDef(s.fid); return f ? { n: f.n, way: R.way(P, f), fid: f.id } : null; };
// 방침이 거리에서 눈에 띄는가. 지킨다고 하면서 방회가 날뛰는 고을이면 그 세력의 손이 아직 닿지 않은 것이다. 내 땅은 늘 드러난다
const HIDE = { 지킴: /흑도|탐관|건달|모른척/, 걷음: /도움/, 겁줌: /도움/ }; R.shown = (P, id) => { const d = R.lord(P, id); return d && (d.mine || !(HIDE[d.way] && HIDE[d.way].test(A.of(P, id)))) ? d : null; };
const PUSH = { 지킴: { 도움: .1, 흑도: -.22, 건달: -.14, 탐관: -.1 }, 걷음: { 도움: -.14, 모른척: .14, 건달: -.12 }, 겁줌: { 도움: -.25, 모른척: .34, 건달: -.3, 흑도: -.1 }, 내버려둠: {} };
// 이웃 고을에서 번지는 것. 나쁜 이웃에서는 사람이 도망쳐 와 살림과 인심이 빠듯해진다
const BAD = /^(흑도|탐관)$/; R.near = (P, id) => { const t = L.LAND.town(at(P, id)); return !t ? [] : (t.road || []).map(k => [k, A.base(P, k)]).filter(e => BAD.test(e[1])); };
R.push = (P, id) => { const o = {}, add = q => { for (const k in q) o[k] = (o[k] || 0) + q[k]; }, l = R.lord(P, id); if (l) { add(PUSH[l.way]); if (l.mine) add(PUSH[l.way]); /* 내가 쥔 땅은 내 방침이 더 세게 민다 */ } const n = R.near(P, id).length, all = (L.LAND.town(at(P, id)) || {}).road; if (n && all && n * 2 >= all.length) add({ 모른척: .12, 도움: -.1, 건달: .08 }); return o; };
// 내가 바꾼 고을은 누구와 무슨 일이 있었는지 기억한다
R.keep = (P, out, who) => { const s = P.air4 && P.air4[P.place]; if (s) { s.out = out; s.who = who; } }; R.root = (P, id) => { const s = P.air4 && P.air4[at(P, id)]; return s && s.out && P.year < s.y ? s : null; };
// ── 거리에서 들리는 말 ── {n}은 그 세력. 둘이 주고받는다
R.SAY = {
  지킴: [['어젯밤에 개가 짖더니 도둑이 도로 담을 넘어갔대.', '{n} 사람들이 밤마다 도니까 이 동네는 오래 못 있지.'], ['저 사람들이 다리를 놓아 준대.', '돈도 안 받고? 그럼 밥이라도 해서 날라야지.'], ['아들을 {n}에 보냈다며?', '받아 줄지 모르겠어. 글부터 배워 오라고 하더라고.']],
  걷음: [['{n}에서 이번 달 것 걷으러 왔다 갔어?', '아침에 왔다 갔어. 작년보다 더 달래.'], ['장사가 안되면 깎아 준다더니.', '장부를 보여 달라고 하더니 그냥 가져가던데.'], ['그래도 저 사람들이 있으니 패거리는 안 오잖아.', '패거리한테 내나 저기 내나 나가는 돈은 같아.']],
  겁줌: [['쉿. {n} 사람들 지나간다.', '고개 숙여. 눈 마주치지 말고.'], ['옆집 사람이 아침부터 안 보이네.', '묻지 마. 어제 술 마시고 {n} 욕을 했대.'], ['밤에 불을 켜도 되나?', '끄라고 했어. 켜 놓은 집에는 와서 문을 두드린대.']],
  내버려둠: [['{n}에서는 우리가 굶어도 모를걸.', '모르는 게 낫지. 걷으러 오지도 않잖아.'], ['산 위 사람들한테 도와 달라고 해 볼까?', '작년에도 갔었어. 세상일에는 안 나선다고 하더라.']] };
R.NEAR = [['저 짐 진 사람들은 누구야?', '{t}에서 왔대. 거기서는 못 살겠다고 하더라.'], ['방을 얻으려는 사람이 왜 이렇게 많아?', '{t}에서 넘어온 사람들이야. 두 집이 한 방에 잔대.']];
// 내가 바꾸어 놓은 뒤의 말. 열쇠는 장면의 끝(v4/scenes/air.js TURN)
R.AFTER = { 장부: [['구 서리가 안 보이니까 길이 다 넓어 보이네.', '장부를 소리 내어 읽은 사람이 저 사람이래.']], 쫓아냄: [['약방이 다시 문을 열었더라.', '배 의원이 그러는데, 문 앞에 섰던 놈들이 이제 안 온대.']], 불켬: [['저 집 불이 또 꺼졌네. 가 보고 올게.', '같이 가. 지난번 일이 있은 뒤로는 그냥 못 지나가겠어.']], 일꾼: [['우물가에서 놀던 녀석들이 짐을 나르던데?', '품삯을 받아서 제 어머니한테 줬대. 나는 아직도 안 믿겨.']], 갈라섬: [['장팔이 혼자 다니더라.', '다들 일하러 갔대. 혼자서는 평상도 못 엎지.']] };
const fill = (l, o) => l.map(s => s.replace(/\{(\w)\}/g, (_, k) => o[k] || ''));
// 지나가는 말의 차례(v4/air.js step이 부른다). 분위기, 내가 한 일, 쥔 쪽, 이웃 고을이 돌아가며 나온다
R.lines = (P, n) => { const l = [], w = R.root(P), d = R.shown(P), b = R.near(P); if (w && R.AFTER[w.out]) l.push(R.AFTER[w.out][0]); if (d && R.SAY[d.way]) { const q = (L.facDef(d.fid) || {}).lad === 'beggar' ? R.SAY[d.way].slice(0, 1) /* 개방에 아들을 보내지는 않는다 */ : R.SAY[d.way]; l.push(fill(q[(n + Math.floor(H(P.seed + d.n) * q.length)) % q.length], { n: d.n })); } if (b.length) l.push(fill(R.NEAR[n % R.NEAR.length], { t: G.PLACES2[b[n % b.length][0]].n })); return l; };
// ── 내가 쥔 땅에서 나를 보는 눈 ── 지킨 땅에서는 다가와 인사하고, 걷어 간 땅에서는 길을 비키고 말을 멈춘다
R.EYE = { 지킴: ['어르신, 올해는 빼앗긴 것이 없습니다. 그 댁 분들이 돌아 주신 덕입니다.', '우리 애가 저 집 무사가 되겠답니다. 말려도 안 듣네요.', '오셨습니까. 감이 익었는데 몇 개 가져가시지요.', '밤에 도는 분들 덕에 문을 열어 놓고 잡니다.'], 걷음: ['이번 달 것은 벌써 냈습니다. 장부를 보시면 나옵니다.', '애야, 이리 와. 저분 앞에서 뛰지 마라.', '…아닙니다. 아무 말도 안 했습니다.', '열흘만 미뤄 주시면 안 되겠습니까. 비가 안 와서요.'], 겁줌: ['비켜 드려라. 저 집 우두머리다.', '저희는 시키는 대로 다 했습니다.', '…안녕히 지나가십시오.'] };
const YOUNG = { 어르신: 40 }; let t = 11, last = 0, nth = 0; R.step = dt => { const V4 = G.V4, st = V4.stage, P = typeof Game !== 'undefined' && Game.P; if (!P || !P.walks || !P.force || !st || !st.on || !st.me || (t -= dt) > 0) return; t = 3; const o = st.plan(); if (!o || o.road || V4.flow.covered() || V4.scene.job || V4.chat.open || V4.react.on || V4.react.run || Date.now() - last < 45000) return; const m = R.mine(P); if (!m || !R.EYE[m.way]) return; const f = V4.deeds.near(4.5, q => V4.deeds.idle(q) && !q.who && !q.re9 && /^(man|woman|old)$/.test(q.kind) && V4.sense.at(q, st.me).see)[0]; if (!f) return; last = Date.now(); const l = R.EYE[m.way]; let s = l[nth++ % l.length]; if (s.startsWith('어르신') && P.age < YOUNG.어르신) s = s.replace('어르신, ', ''); st.halt(f); f.rest = 4; st.face(f, st.me); V4.town.put(f, s, 3200, 'bark'); if (m.way !== '지킴') setTimeout(() => { if (!st.folk.includes(f) || f.busy) return; const g = st.grid(), dx = f.x - st.me.x, dy = f.y - st.me.y, u = Math.hypot(dx, dy) || 1, c = g.near(f.x + dx / u * 5, f.y + dy / u * 5, 3); if (c) st.walk(f, [c[0] + .5, c[1] + .5], {}); }, 2400); };
// ── 이름값 ── 고을이 나를 찾는 까닭이 다르다(v4/toll.js). 돕는 고을에서는 부탁이 잦고, 모른 척하는 고을에서는 누구도 먼저 오지 않는다. 기다리는 달에 곱한다
const BID = { 도움: { 청탁: .6, 비웃음: 1.4 }, 모른척: { 청탁: 2, 비웃음: 1.6, 시기: 1.3 }, 흑도: { 눈독: .5, 청탁: 1.6, 영입: .8 }, 탐관: { 현상금: .7, 청탁: .8 }, 건달: { 시험: .6, 비웃음: .7, 도전: .8 } }; R.bid = (P, kind) => (BID[A.of(P)] || {})[kind] || 1;
})(typeof window !== 'undefined' ? window : globalThis);
