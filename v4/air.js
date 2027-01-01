// 고을의 분위기(2026-12-31 사용자: 마을의 분위기가 필요하다. 서로 도움, 모른 척, 악독한 탐관오리나 흑도 세력이 날뛰거나 양아치). 설계: docs/design/world/v4-air.md
//  LIFE.AIR.of(P, 곳)        도움 · 모른척 · 탐관 · 흑도 · 건달 · 여느. 관아의 세기, 방회가 있나, 마을 사람들의 성격, 살림으로 정한다. 살림과 임자가 바뀌면 분위기도 바뀐다
//  LIFE.AIR.shift(P, k, 해)  내가 한 일로 바뀐다(v4/scenes/air.js). 그 해 수가 지나면 땅의 사정대로 돌아간다
//  LIFE.AIR.role(P, k, 짓, 담)  길에서 일이 났을 때 이 고을 사람은 다르게 움직인다(v4/react.js)
// 무엇이라고 이름 붙여 알려 주지 않는다. 지나가는 사람들의 말, 몰려다니는 무리, 일이 났을 때 하는 짓으로 드러난다. 엔진의 난수를 쓰지 않는다
/* global Game */
(G => { 'use strict'; const L = G.LIFE; if (!L || !L.TOWN || !L.LAND) return; const A = L.AIR = {}, H = s => L.LAND.hash(s), at = (P, id) => id || P.place, cache = new WeakMap();
A.KINDS = ['도움', '모른척', '탐관', '흑도', '건달', '여느'];
// 다른 고을의 표를 볼 때 쓰는 눈. 표는 본 사람(P)마다 한 해에 한 번 셈하므로 눈 하나를 돌려쓴다
const eyes = new WeakMap(), view = (P, id) => { if (id === P.place) return P; let e = eyes.get(P); if (!e) eyes.set(P, e = Object.create(P, { place: { value: id, writable: true } })); e.place = id; return e; };
// 점수가 가장 높은 것. 땅의 사정에 그 고을을 쥔 쪽의 방침과 이웃 고을(v4/rule.js)이 얹힌다. 셋 다 땅의 사정에서 나오고, 해시는 비슷한 고을끼리 갈리게만 한다
A.score = (P, id, bare) => { let T = null; try { T = L.TOWN.table(view(P, id)); } catch (e) { T = null; } if (!T || !T.vil || !T.vil.length) return null;
  const n = T.vil.length, part = (...k) => T.vil.filter(v => k.includes(v.temper)).length / n, mood = T.vil.reduce((a, v) => a + v.mood, 0) / n, h = k => H([P.world.v2 && P.world.v2.seed || P.seed, id, k].join('|')), hold = T.vil.some(v => v.hold && v.hold.k === '방회'), gang = hold || T.small.some(x => x.kind === '방회'), g = T.guan;
  const q = { 여느: .84, 도움: .1 + part('인심', '믿음') * .9 + mood * .16 - (gang ? .2 : 0) + h('도움') * .4, 모른척: .12 + part('겁많음', '닫힘', '숨김') * .85 + (gang ? .12 : 0) + h('모른척') * .4, 탐관: g >= 1.8 ? .3 + (1.4 - Math.min(1.4, mood)) * .35 + h('탐관') * .5 : 0, 흑도: gang ? .3 + (hold ? .28 : 0) + (g < 1.5 ? .2 : 0) + h('흑도') * .4 : 0, 건달: gang ? 0 : .3 + part('억셈', '갈라짐') * .5 + (g < 1.8 ? .15 : 0) + h('건달') * .4 }; if (!bare && L.RULE) { const e = L.RULE.push(P, id); for (const k in e) if (q[k]) q[k] += e[k]; } return q; };
A.of = (P, id) => { id = at(P, id); if (!P || !P.walks) return '여느'; const s = P.air4 && P.air4[id]; if (s && P.year < s.y) return s.k; const c = cache.get(P), key = P.year + '|' + id; if (c && c.key === key) return c.k; const q = A.score(P, id), k = q ? Object.keys(q).sort((a, b) => q[b] - q[a])[0] : '여느'; cache.set(P, { key, k }); return k; };
// 방침과 이웃을 빼고 땅의 사정만 본 분위기. 이웃 고을끼리 서로 물고 물리지 않게 한다
const bases = new WeakMap(); A.base = (P, id) => { let c = bases.get(P); if (!c || c.y !== P.year) bases.set(P, c = { y: P.year, by: {} }); if (c.by[id]) return c.by[id]; const q = A.score(P, id, true); return c.by[id] = q ? Object.keys(q).sort((a, b) => q[b] - q[a])[0] : '여느'; };
A.shift = (P, k, years, id) => { id = at(P, id); (P.air4 = P.air4 || {})[id] = { k, y: P.year + years }; };
// 이 고을 사람은 다르게 움직인다. 담(0~1)은 그 사람의 것이라 같은 사람은 늘 같은 쪽이다
const HELP = /말림|살핌|쫓음|알림/; A.role = (P, k, r, v) => { const a = A.of(P);
  if (a === '도움') { if (/구경|지남/.test(r) && v > .1 && !/칼|시신|언성/.test(k)) return k === '도둑' ? '쫓음' : k === '주먹' ? '말림' : '살핌'; return r; }
  if (a === '모른척') return HELP.test(r) || r === '소리' ? v > .92 ? r : /칼|시신/.test(k) ? '도망' : '지남' : r === '구경' && v < .6 ? '지남' : r;
  if (a === '흑도') return r === '알림' ? '지남' : r === '말림' && v < .85 ? '구경' : r === '쫓음' && v < .8 ? '소리' : r;
  if (a === '탐관') return r === '알림' && k !== '쓰러짐' ? '구경' : r;
  return r; };
// 본 사람이 관아에 가서 말하기까지. 모른 척하는 고을에서는 오래 걸리고 아예 말하지 않는 사람도 많다. 흑도가 쥔 고을에서는 관아에 가는 사람이 드물다
A.mute = (P, id, key) => { const a = A.of(P, id), h = H(key + '입'); return a === '모른척' ? h < .55 : a === '흑도' ? h < .4 : a === '탐관' ? h < .25 : false; };
A.crowd = (P, k) => { const a = A.of(P), t = { 흑도: { 흑도: 2, 순찰: .4 }, 탐관: { 순찰: 1.7, 흑도: .8 }, 건달: { 건달: 1.6, 순찰: .7 }, 도움: { 흑도: .25, 아이들: 1.5 }, 모른척: { 아이들: .6 } }[a]; return t && t[k] || 1; };
// 길에서 나는 일의 차례. 도둑과 주먹다짐은 어지러운 고을에서 잦고, 쓰러진 사람과 우는 아이는 어디서나 난다
A.turn = (P, l) => { const a = A.of(P), w = { 도움: [3, 2, 0, 1], 흑도: [0, 1, 2, 3], 건달: [1, 0, 2, 3] }[a]; return w && H([P.seed, P.year, P.month, '차례'].join('|')) < .6 ? w.map(i => { const [brawl, fallen, theft, crying] = l; return [theft, brawl, fallen, crying][i]; }) : null; };
// ── 지나가는 사람들의 말 ── 새 고을에 들어서면 한 번, 그 뒤로는 석 달에 한 번쯤. 둘이 주고받는다
A.SAY = {
  도움: [['오늘 저녁은 우리 집에서 먹어. 국을 많이 끓였어.', '그럼 나는 나물을 들고 갈게.'], ['허리는 좀 어떠세요? 물은 제가 길어다 놨어요.', '번번이 미안해서 어쩌나.'], ['내일 방앗간 고친다는데 갈 거지?', '가야지. 지난번에 우리 집도 도와줬잖아.'], ['그 집 애가 열이 난다며?', '약방 아저씨가 돈은 나중에 달래. 지금 가 보려고.']],
  모른척: [['어젯밤에 비명 들었어?', '못 들었어. 자네도 못 들은 걸로 해.'], ['저 집 문이 사흘째 안 열리던데.', '남의 집 일이야. 신경 쓰지 마.'], ['낯선 사람이 와서 그 사람 집을 묻던데.', '모른다고 했지? 잘했어.'], ['길에 사람이 누워 있어.', '보지 말고 걸어. 괜히 엮이면 관아에 불려 가.']],
  탐관: [['다리 고친다고 돈을 또 걷어 갔어.', '작년에도 걷었잖아. 다리는 아직도 부서져 있고.'], ['관아에 갔더니 빈손으로 왔느냐고 하더라.', '달걀이라도 들고 가야 말을 들어 준대.'], ['낼 쌀을 다 달아 갔는데 모자란다고 하네.', '저울이 이상한 거야. 쉿, 하졸 지나간다.'], ['그 사람은 왜 풀려났대?', '장인이 논을 팔았대.']],
  흑도: [['그 가게가 오늘도 문을 안 열었네.', '방회에 낼 돈을 못 맞췄대.'], ['해가 지면 나루 쪽으로는 가지 마.', '거기는 이제 순라꾼도 안 가.'], ['새로 온 포졸이 방회 사람들하고 술을 마시더라.', '그러니 우리가 누구한테 말을 해.'], ['딸은 어디 보냈어?', '이모네 집에. 저놈들이 자꾸 이름을 물어봐서.']],
  건달: [['우물가에 또 그놈들이 앉아 있어.', '돌아서 가자. 어제도 물통을 걷어찼어.'], ['애를 혼자 심부름 보내지 마.', '안 그래도 어제 엿값을 뺏기고 왔어.'], ['술값을 또 안 내고 갔다고?', '달라고 했더니 평상을 엎어 놨어.'], ['저 녀석 어릴 때는 인사도 잘했는데.', '일을 안 하니까 저러지.']],
};
let o = null, t = 6; A.step = dt => { const V4 = G.V4, st = V4.stage, P = typeof Game !== 'undefined' && Game.P; if (!P || !st || !st.on || !st.me || !st.plan() || !P.walks) return; if (st.plan() !== o) { o = st.plan(); t = 5; } if ((t -= dt) > 0) return; t = 6; if (o.road || V4.flow.covered() || V4.scene.job || V4.chat.open || V4.react.on || V4.react.run) return;
  const k = A.of(P), cnt = (P.airsay && P.airsay.n[k]) || 0, l = (A.SAY[k] || []).slice(); if (L.RULE) { const x = L.RULE.lines(P, cnt); x.forEach((e, i) => l.splice(Math.min(l.length, i * 2 + 1), 0, e)); } if (!l.length) return; const s = P.airsay = P.airsay || { n: {} }, mo = P.year * 12 + (P.month || 1), key = P.place + k; if (s.key === key && mo - s.mo < 3) return; const D = V4.deeds, pair = D.near(7, f => D.idle(f) && !f.who && !f.re9 && /^(man|woman|old)$/.test(f.kind) && !st.cover(f.x, f.y)); const a = pair[0], b = a && pair.find(f => f !== a && st.near(f, a) < 6 && (!a.h9 || f.h9 !== a.h9)); if (!b) return;
  const i = s.n[k] = ((s.n[k] == null ? Math.floor(H(P.seed + k) * l.length) : s.n[k]) + 1) % l.length; s.key = key; s.mo = mo; st.halt(a); st.halt(b); a.rest = b.rest = 9; st.face(a, b); st.face(b, a); V4.town.put(a, l[i][0], 3000, 'bark'); setTimeout(() => { if (st.folk.includes(b)) V4.town.put(b, l[i][1], 3000, 'bark'); }, 2600); };
})(typeof window !== 'undefined' ? window : globalThis);
