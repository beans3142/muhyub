// 지키는 사람들이 쫓는다(2026-12-31 사용자: 「호위무사나 문지기를 도입한 이유가 이상행동 혹은 살해를 발견하면 추적하거나, 월담, 사람들 못 들어오게 막고 그런 거 하려는 것」).
//  V4.chase.alarm(P, 까닭, 자리)  본 사람이 소리치고, 가까이 있는 문지기·호위·순라·순찰·문파의 순찰 넷까지 나를 쫓는다. 쫓을 사람이 없으면 거짓
//  V4.chase.seen(P, 빼놓을 사람)   그 일을 본 사람. 담이나 지붕에 가려 있으면 보지 못한다
//  V4.harm.can / start          가진 것을 빼앗거나 해친다. 본 사람이 있으면 바로 쫓긴다
// 까닭: 월담 · 도둑(좌판의 물건) · 강도(돈주머니) · 살해. 잡히면 「거기까지다」가 열리고, 멀리 달아나 한동안 눈에 띄지 않으면 놓친다
/* global Game */
(G => { 'use strict'; const V4 = G.V4 = G.V4 || {}, C = V4.chase = { on: null }, HM = V4.harm = {}, S = () => V4.stage, L = () => G.LIFE, FL = () => V4.flow, T = () => V4.town, g = () => S().grid(); if (!V4.scene) return; const SC = V4.scene;
const duty = m => m.guard && m.guard !== '우리집' && !(m.watch && m.dim === .001) || m.sect && m.sect.job === '순찰' || m.band && /순찰/.test(m.band.k), here = m => !m.me && m.a > .5 && m.dim !== .001 && !m.bye, up = m => here(m) && !m.off; /* off는 화면 밖이라 그리지 않는다는 표시다. 본 사람은 화면 안에서 찾고, 달려올 사람은 화면 밖에서도 온다 */
C.seen = (P, not) => { const me = S().me; return S().folk.filter(m => up(m) && m !== not && !m.beast && !m.thing && m.dim !== .001 && S().near(m, me) < 10 && V4.sense.los(m, me) /* 화면이 아니라 담과 집이 가른다 */).sort((a, b) => S().near(a, me) - S().near(b, me)); };
const CRY = { 월담: ['담을 넘었다! 잡아라!', '거기 서라! 누가 담을 넘으래!'], 살해: ['사람을 죽였다! 잡아라!', '저놈이다! 칼 든 놈이다!'], 도둑: ['도둑이야! 저 사람 잡아 주시오!', '좌판 물건을 들고 뛰었다! 잡아라!'], 강도: ['강도야! 저 사람 잡아 주시오!', '돈주머니를 뺏어 갔다! 잡아라!'] }, RUN = ['거기 서라!', '골목을 막아!', '저쪽으로 갔다!'];
C.alarm = (P, why, by) => { const st = S(), me = st.me; if (!me || C.on || P.age < 13) return false; const l = st.folk.filter(m => here(m) && duty(m) && !(m.sect && P.member && m.fid === P.member.fid) && st.near(m, me) < 34).sort((a, b) => st.near(a, me) - st.near(b, me)).slice(0, 4); const cry = by || l[0]; if (cry) T().put(cry, CRY[why][Math.floor(Math.random() * 2)], 2400, 'bark'); if (!l.length) return false; C.on = { why, t: 0, far: 0, cry: 3, men: l.map(m => ({ m, x: m.x, y: m.y, fix: m.fix, sp: m.sp })) }; for (const q of C.on.men) { q.m.fix = 0; q.m.busy = 1; q.m.move9 = null; q.m.sp = Math.max(q.m.sp || 1.7, 2); } return true; };
C.step = dt => { const X = C.on, st = S(), me = st.me; if (!X) return; if (!me || !st.plan() || st.plan().road || !X.men.some(q => st.folk.includes(q.m))) { C.on = null; return; } if (FL().covered() || V4.scene.job) return; X.t += dt; let d = 99; for (const q of X.men) { if (!st.folk.includes(q.m)) continue; const e = st.near(q.m, me); d = Math.min(d, e); if ((q.w = (q.w || 0) - dt) <= 0) { q.w = .7; if (!me.high) st.walk(q.m, [me.x, me.y], { stop: .8, run: 2.15 }); } if (e < 1.7 && !me.high && !me.leap) return caught(X, q.m); } if ((X.cry -= dt) <= 0) { X.cry = 4 + Math.random() * 3; const q = X.men[Math.floor(Math.random() * X.men.length)]; if (st.folk.includes(q.m)) T().put(q.m, RUN[Math.floor(Math.random() * RUN.length)], 1900, 'bark'); } X.far = d > 17 ? X.far + dt : 0; if (X.far > 8 || X.t > 90) { home(X); FL().tell('뒤쫓던 발소리가 멀어졌다. 얼굴은 보였으니 한동안 조심해야 한다.', 4200); } };
const home = X => { C.on = null; for (const q of X.men) { const m = q.m; if (!S().folk.includes(m)) continue; m.busy = 0; m.sp = q.sp; const back = () => { m.fix = q.fix; m.rest = 4; }; if (!S().walk(m, [q.x, q.y], { run: 1.1, stop: .1, done: back })) { m.x = q.x; m.y = q.y; m.z = g().z(q.x, q.y); back(); } } };
const caught = (X, m) => { C.on = null; S().halt(S().me); for (const q of X.men) if (S().folk.includes(q.m)) { S().halt(q.m); S().face(q.m, S().me); } S().face(S().me, m); C.who = m; C.why = X.why; const P = Game.P; fresh(P, 'caught'); SC.start('caught', { done: () => { X.men.forEach(q => { q.w = 0; }); home(X); } }); };
// 그때그때 다른 사람이라 앞 사람의 기억을 지운다(engine의 사이드 이야기 사람 칸)
const fresh = (P, id) => { const n = P.v2 && P.v2.side && P.v2.side.n; if (n) for (const k in n) if (k.startsWith('v4:' + id + ':')) delete n[k]; }, face = m => String((m && m.id) || '').split('~')[0], P9 = m => (G.PORTRAIT_META || {})[face(m)] || {};
const man = (role, w, r) => P => { const m = w() || {}, q = P9(m); return { name: role, role: m.job || m.n || role, sex: q.sex || 'm', born: P.year - (q.age || 32), realm: r(P, m), face: face(m) }; };
SC.add({ id: 'caught', of: 'caught', map: 1, part: 1, again: 0, n: '거기까지다', call: '', word: '', at: '길거리', cast: { '지키는 사람': man('지키는 사람', () => C.who, P => Math.max(1, Math.min(3, (P.realm || 0)))) }, men: ['지키는 사람'], ok: () => true, *play(s) { const P = s.P, w = C.why || '월담', r = yield* s.talk({ id: 'caught', t: '거기까지다', bg: '', play: `
앞뒤에서 발소리가 멎었다. 창대가 내 앞을 가로막았다.
[월담] 지키는 사람: 문을 두고 왜 담을 넘었소? 안에서 뭘 보았는지 말하시오.
[강도] 지키는 사람: 뺏은 돈주머니부터 내놓으시오. 본 사람이 있으니 아니라고 해도 소용없소.
[도둑] 지키는 사람: 좌판에서 집은 것부터 내놓으시오. 옷 속에 든 것도 다 꺼내시오.
[살해] 지키는 사람: 칼을 버리시오. 저 사람이 숨을 안 쉬오. 당신이 한 짓을 본 사람이 있소.
* [월담] 길을 잘못 들었다고 빈다 -> 빈다
* [도둑] 훔친 값을 치른다 -> 값
* [강도] 돈주머니를 내놓는다 -> 돌려준다
* [살해] 칼을 버리고 손을 내민다 -> 묶인다
* 벌금을 물겠다고 한다 -> 벌금
* 사람을 잘못 보았다고 우긴다 (풍모 52) -> 우김 / 탄로
* 다친 척 주저앉아 틈을 본다 (지략 50) -> 빠져나감 / 넘어짐
* 앞을 막은 사람을 밀치고 달아난다 (순발 55) -> 빠져나감 / 넘어짐
* 칼을 뽑아 맞선다 -> 맞섬
# 빈다
지키는 사람: 다음에도 길을 잘못 들면 관아로 보내겠소. 돌아가시오.
그는 내 팔을 붙들고 골목 어귀까지 끌고 갔다. 지나가던 사람들이 걸음을 멈추고 쳐다보았다.
~ infamy+1 out:풀림
-> 끝
# 돌려준다
주머니를 건네자 그가 끈을 풀어 속을 세어 보았다.
지키는 사람: 돈은 돌려주겠소. 당신 얼굴은 적어 두겠소. 이 골목에 다시 나타나지 마시오.
~ gold-3 infamy+3 out:풀림
-> 끝
# 값
그는 내 주머니에서 값을 세어 내고 나머지를 돌려주었다. 좌판 주인은 돈을 받으면서 내 얼굴을 오래 보았다.
지키는 사람: 오늘은 값만 받겠소. 다음에 또 보면 관아로 데려가겠소.
~ gold-2 infamy+2 out:풀림
-> 끝
# 묶인다
밧줄이 손목을 두 번 감았다. 그날 밤은 옥의 짚자리에서 보냈다.
~ infamy+10 out:옥
-> 끝
# 벌금
[살해] -> 벌금거절
지키는 사람: 이걸로 이번 일은 덮겠소. 받았다는 말은 하지 마시오.
~ gold-10 infamy+1 out:풀림
-> 끝
# 벌금거절
지키는 사람: 사람이 죽었는데 돈으로 되겠소? 묶으시오!
밧줄이 손목을 두 번 감았다. 그날 밤은 옥의 짚자리에서 보냈다.
~ infamy+10 out:옥
-> 끝
# 우김
[살해] -> 탄로
내가 하도 태연하게 굴자 창을 든 사람들이 서로 얼굴을 보았다. 달려오던 사람과 옷 색이 다른 것 같다는 말도 나왔다.
지키는 사람: …가시오. 이 근처에서 다시 보이면 그때는 묻지 않고 묶겠소.
~ grow:지략 out:풀림
-> 끝
# 탄로
뒤에서 누가 소리쳤다. 저 사람이 맞다고, 옷깃이 찢어진 것까지 똑같다고 했다.
[살해] -> 묶인다
지키는 사람: 거짓말한 값까지 내고 가시오.
~ gold-6 infamy+3 out:풀림
-> 끝
# 빠져나감
어깨로 창대를 밀어내고 그 틈으로 몸을 빼냈다. 골목 셋을 꺾고 나서야 뒤가 조용해졌다.
~ infamy+4 grow:순발 out:달아남
-> 끝
# 넘어짐
창대에 발이 걸려 앞으로 넘어졌다. 무릎이 돌바닥에 깨졌고, 등 위로 무릎 하나가 올라왔다.
[살해] -> 묶인다
지키는 사람: 뛰면 더 다친다고 했소. 벌금을 내고 가시오.
~ gold-5 hurt:1 infamy+3 out:풀림
-> 끝
# 맞섬
! 흉적 -> 이김 / 짐
# 이김
지키는 사람이 무릎을 꿇었다. 다른 사람들은 더 다가오지 못했다. 나는 뒤를 보며 골목을 빠져나왔다.
~ infamy+12 align-3 out:달아남
-> 끝
# 짐
손에서 칼이 떨어졌다. 두 사람이 내 팔을 뒤로 꺾었다.
~ infamy+8 out:옥
-> 끝` }, '지키는 사람', [w], {}, { foe: '지키는 사람' }), out = r || s.out; if (out === '옥') yield* L()._in.applyFx(P, ['jail:' + (w === '살해' ? 3 : 1)], null); return typeof out === 'string' ? out : '봄'; } });
C.duty = duty; C.man = man;
// ── 해치기 ── 아이와 스님에게는 뜨지 않는다. 마음이 사도로 기울었거나 이미 틀어진 사이라야 한다
HM.can = (P, m, v) => P.age >= 16 && (P.realm || 0) >= 1 && !m.who && !m.guard && !m.sect && !m.band && !/^(kid|monk|road)$/.test(m.kind) && ((P.align || 0) <= -20 || v < -3) && !(S().plan() || {}).road && !C.on;
let prey = null; HM.prey = m => { prey = m; }; HM.start = (P, m) => { prey = m; S().halt(m); fresh(P, 'harm'); SC.start('harm', { done: out => { const l = C.seen(P, m), by = l[0], killed = /^(죽임|묻음|꾸밈|지움)$/.test(out); if (killed) { dead(P, m); S().drop(m); } else if (S().folk.includes(m)) { V4.meet.warm(P, m, out === '그만' ? -2 : -10); if (out !== '그만') { m.busy = 0; const me = S().me, c = g().near(Math.floor(m.x * 2 - me.x + (m.x - me.x) * 6), Math.floor(m.y * 2 - me.y + (m.y - me.y) * 6), 8); if (c) S().walk(m, [c[0] + .5, c[1] + .5], { run: 2.3 }); } } if (out === '그만' || out === '봄') return; const why = killed ? '살해' : '강도'; if (killed && L().TRACE) { const c = L().TRACE.note(P, { n: '', hid: out === '묻음', fake: out === '꾸밈', near: 0 }); if (out === '지움') { delete c.c.떨굼; } delete c.c.본; c.asked = 1; if (!by) return FL().tell('둘레에 아무도 없었다.', 2600); c.wit = V4.react ? V4.react.word(by) : '지나던 사람'; if (duty(by)) { c.st = '드러남'; L()._in.addFame(P, 20, 'infamy'); } else return V4.react.flee(P, by, c); } if (!by && killed) return FL().tell('둘레에 아무도 없었다.', 2600); setTimeout(() => { if (!C.alarm(P, why, by || m)) FL().tell(killed ? '본 사람이 비명을 지르며 달아났다.' : '그 사람이 소리를 지르며 달아났다.', 3200); }, 700); } }); };
const DK = P => 'v4.dead.' + P.seed; let DS = null; C.gone = P => { const k = DK(P); if (!DS || DS.k !== k) { let l = []; try { l = JSON.parse(localStorage.getItem(k) || '[]'); } catch (e) { /* 없음 */ } DS = new Set(l); DS.k = k; } return DS; }; const dead = (P, m) => { if (!m.key) return; const d = C.gone(P); d.add(m.key); try { localStorage.setItem(d.k, JSON.stringify([...d].slice(-300))); } catch (e) { /* 저장 못 함 */ } };
C.dead = dead;
SC.add({ id: 'harm', of: 'harm', map: 1, part: 1, again: 0, n: '막다른 골목', call: '', word: '', at: '길거리', cast: { '그 사람': man('그 사람', () => prey, (P, m) => m.kind === 'mart' ? Math.max(1, Math.min(4, (P.realm || 1) + (L().LAND.hash(P.seed + (m.key || m.id)) < .4 ? 1 : 0))) : 0) }, men: ['그 사람'], ok: () => true, *play(s) { const mart = prey && prey.kind === 'mart', f = prey && P9(prey).sex === 'f', a = mart ? '무인' : f ? '여인' : '여느', r = yield* s.talk({ id: 'harm', t: '막다른 골목', bg: '', play: `
나는 그 사람 앞을 막아섰다. 둘 사이가 두 걸음도 되지 않았다.
[여느] 그 사람: 왜, 왜 이러시오? 나는 가진 것도 별로 없소.
[여인] 그 사람: 왜 이러세요? 소리 지를 거예요.
[무인] 그 사람: 비키시오. 칼 뽑을 생각이면 그만두는 게 좋소.
* 돈주머니를 내놓으라고 한다 -> 돈
* 칼을 뽑아 벤다 -> 벤다
* 길을 물으려던 것이라고 둘러댄다 -> 둘러댐
* 됐다고 하고 비켜선다 -> 비킴
# 돈
[무인] -> 겨룸
그 사람은 허리춤을 더듬어 주머니를 바닥에 던졌다. 손이 떨려 매듭이 잘 풀리지 않았다.
[여느] 그 사람: 가져가시오. 그러니 제발 그냥 보내 주시오.
[여인] 그 사람: 가져가세요. 이제 됐죠?
주머니는 가벼웠다. 약방 종이에 싼 것이 하나 같이 들어 있었다.
~ gold+3 infamy+5 align-6 out:뺏음
-> 끝
# 벤다
[무인] -> 겨룸
그 사람은 도망치려고 돌아섰다가 몇 걸음 못 가 쓰러졌다. 골목 바닥에 신 한 짝이 떨어져 있었다.
칼을 닦는 동안 손이 멈추지 않고 떨렸다.
~ align-18
* 골목 안쪽 마른 우물에 시신을 내려놓고 돌을 덮는다 -> 우물
* 전대를 거두어 강도를 만난 것처럼 꾸민다 -> 강도짓
* 신을 주워 들고 피가 튄 자리를 흙으로 덮는다 -> 지움
* 그대로 두고 골목을 빠져나간다 -> 떠남
# 우물
돌을 다 내려놓았을 때는 팔이 후들거렸다. 우물 위에 거적을 도로 덮어 놓았다.
~ out:묻음
-> 끝
# 강도짓
전대는 가벼웠다. 빈 주머니를 뒤집어 골목 바닥에 던져 두었다.
~ gold+3 out:꾸밈
-> 끝
# 지움
흙을 한 줌씩 뿌려 밟았다. 신 한 짝은 다리 위에서 물에 던졌다.
~ out:지움
-> 끝
# 떠남
골목 어귀에서 소매를 뒤집어 입었다. 뒤를 돌아보지 않았다.
~ out:죽임
-> 끝
# 겨룸
! 흉적 -> 이김 / 짐
# 이김
그 사람이 칼을 놓치고 벽에 기대앉았다. 주머니를 풀어 내 발 앞으로 밀었다.
그 사람: 가져가시오. 얼굴은 기억해 두겠소.
~ gold+8 infamy+6 align-5 out:뺏음
-> 끝
# 짐
칼등이 어깨를 때렸다. 무릎이 저절로 꺾였다.
그 사람: 이번은 살려 두겠소. 다음에 또 길을 막으면 그때는 날을 세우겠소.
~ hurt:1 infamy+2 out:그만
-> 끝
# 둘러댐
[여느] 그 사람: 길을 묻는 사람이 왜 앞을 막소? …나루는 저쪽이오.
[여인] 그 사람: 길을 물으면서 왜 앞을 막아요? …나루는 저쪽이에요.
[무인] 그 사람: 다음부터는 멀찍이 서서 물으시오. 하마터면 벨 뻔했소.
그 사람은 가리킨 쪽과 반대로 빠르게 걸어갔다.
~ out:그만
-> 끝
# 비킴
내가 옆으로 비켜서자 그 사람은 벽에 등을 붙이고 지나갔다. 한참 가서야 뒤를 돌아보았다.
~ out:그만
-> 끝` }, '그 사람', [a], {}, { foe: '그 사람' }), out = r || s.out; return typeof out === 'string' ? out : '봄'; } });
})(typeof window !== 'undefined' ? window : globalThis);
