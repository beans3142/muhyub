// 선물의 셈(2026-12-31 사용자: 「선물은 선호하는 것과 가치에 따라 오르는 양이 달라지게」). 모르는 이웃과 아는 사람과 주연이 같은 셈을 쓴다
//  V4.gift.up(P, n, it, f)     아는 사람: 정이 오르는 폭. f는 ECON.giftFit이 본 어울림 { s -1~3, k, d }    heavy(P, n, it, f) 받기 어려운 값인가
//  V4.gift.hand(P, n, done) 눈앞에서 건넨다
//  V4.gift.fold(P, m, it)      모르는 이웃: { v 정, k 반색|과분|받음|시큰둥|귀해, s, r }
//  V4.gift.taste(P, m)         이웃이 좋아하는 것(집과 씨앗이 정한다)    V4.gift.say(취향) 말로 풀어 쓴 취향
// 폭은 어울림 × 값어치다. 값어치는 물건 값이 아니라 받는 사람의 살림에 견준 값이다. 같은 술 한 병이 지게꾼에게는 귀하고 객주에게는 흔하다.
// 숫자는 화면에 내지 않는다. 얼마나 기뻐하는지는 말과 몸짓으로만 안다. 엔진의 난수를 쓰지 않는다
(G => { 'use strict'; const V4 = G.V4 = G.V4 || {}, W = V4.gift = {}, L = () => G.LIFE, H = s => L().LAND.hash(s), B = () => L().BAG;
const meta = m => (G.PORTRAIT_META || {})[String(m.id || '').split('~')[0]] || {}, has = (n, re) => (n.rels || []).some(r => re.test(r)), CLOSE = /^(스승|사부|아버지|어머니|배우자|자식|제자|형제자매|조부모|손주|의형제)$/;
const BASE = { '-2': -3, '-1': -1, 0: 1, 1: 2, 2: 3.5, 3: 4.5 }, ratio = r => r < .1 ? .4 : r < .4 ? .7 : r < 1.2 ? 1 : r < 4 ? 1.4 : r < 12 ? 1.8 : 2.2;
// ── 살림 ── 이 사람에게 「제법 되는 선물」이 몇 냥인가
W.means = (P, n) => { const t = `${n.role || ''} ${n.title || ''}`, a = n.age || 30, z = n.realm || 0; return a < 13 ? .5 : /가주|장문|방주|교주|맹주|대행수|부호|장주|궁주|소가주/.test(t) ? 40 : /행수|객주|전주|지현|현령|장로|당주|총관/.test(t) || z >= 5 ? 18 : z >= 3 ? 7 : z >= 1 ? 3 : /거지|걸인|품팔이|머슴|종|고아/.test(t) ? .5 : 1.6; };
const PURSE = { poor: .5, farm: 1, mid: 2.2, market: 2.2, rich: 18 };
// ── 싫어하는 것 ── ties.js의 「싫어하는 것」 가운데 물건에 걸리는 것
const HATED = (h, d, r) => h === '비린 것' ? d.id === 'geoneo' || /물고기/.test(d.n || '') : h === '쓴 약' ? (d.tags || []).some(t => /약재|단약/.test(t)) : h === '허세' || h === '아첨' ? r > 9 : false;
W.fit = (P, n, it, f) => { const d = f.d || B().def(it), r = (d.p || 0) / W.means(P, n); return { r, hate: f.k !== 'like' && HATED(n.hates, Object.assign({ id: it.g }, d), r) }; };
W.heavy = (P, n, it, f) => { const { r } = W.fit(P, n, it, f), b = n.bond || 0; if (has(n, CLOSE)) return false; return r > (f.k === 'like' ? 70 : 22) * (b >= 60 ? 6 : b >= 35 ? 3 : 1); };
W.up = (P, n, it, f, o = {}) => { const { r, hate } = W.fit(P, n, it, f), s = it.broken ? -1 : hate ? -2 : f.s; let v = BASE[s] * (s < 0 ? 1 : ratio(r)); if (o.same) v -= 2; if (o.again) v *= .25; v = v < 0 ? Math.round(v) : Math.max(s > 0 && !o.again && !o.same ? 1 : 0, Math.round(v)); return { v, hate, r, k: hate ? '싫음' : v >= 7 ? '크게' : v >= 4 ? '반색' : v >= 2 ? '좋음' : v > 0 ? '받음' : '시큰둥' }; };
// 값어치가 말에 드러난다. 어울림에 따른 말은 economy.js LINES가 하고, 여기서는 값과 싫어하는 것에서 나오는 한마디만 더한다
const Q = (P, n, l) => L().RP.quote(P, n, l);
W.tail = (P, n, u, k) => u.hate ? ({ '비린 것': Q(P, n, ['…나는 비린 것을 못 먹소. 냄새만 맡아도 속이 뒤집히오.', '…나 비린 거 못 먹어. 냄새만 맡아도 속이 뒤집혀.', '…저는 비린 것을 못 먹어요. 냄새만 맡아도 속이 안 좋아요.']) + ' 받은 것을 팔을 뻗어 멀찍이 내려놓았다.', '쓴 약': Q(P, n, ['약이라면 어릴 때 평생 먹을 것을 다 먹었소.', '약은 어릴 때 평생 먹을 걸 다 먹었어.', '약이라면 어릴 때 평생 먹을 것을 다 먹었어요.']) + ' 고맙다고는 했지만 풀어 보지 않았다.' }[n.hates] || Q(P, n, ['이런 것을 받으려고 사귄 것이 아니오.', '이런 거 받으려고 만나는 거 아니야.', '이런 걸 받으려고 만난 게 아니에요.']) + ' 얼굴이 조금 굳었다.')
  : u.r >= 12 && u.v >= 7 ? L()._in.J(n.name, '은는') + ' 값을 짐작하고는 한동안 손에서 내려놓지 못했다.' : u.r >= 4 && k === 'plain' ? '값이 나가는 물건인 줄은 알아보았다. 쓸 데를 찾는 눈치였다.' : u.r < .1 && u.v <= 2 && (n.age || 30) > 12 ? '흔한 물건이었지만 받아 두었다.' : '';
// ── 모르는 이웃 ── 취향은 엔진과 같은 낱말(engine/relationships/ties.js LIKES)을 쓴다. 이름을 아는 사이가 되면 그대로 옮겨 간다(v4/bond.js)
const T9 = { kid: ['단 과자', '단 과자', '아이들', '고양이', '좋은 말'], poor: ['독한 백주', '고향 음식', '단 과자', '투전', '노래', '차'], farm: ['고향 음식', '독한 백주', '낚시', '차', '단 과자', '노래'], mid: ['차', '바둑', '독한 백주', '비단옷', '단 과자', '낚시', '고양이', '시 짓기'], rich: ['차', '비단옷', '바둑', '시 짓기', '매화', '좋은 말'], mart: ['칼 손질', '독한 백주', '사냥', '좋은 말', '옛 병서'], monk: ['차', '새벽 산책', '바둑', '단 과자'] };
W.taste = (P, m) => { const l = T9[m.kind === 'kid' ? 'kid' : m.kind === 'monk' ? 'monk' : m.kind === 'mart' || meta(m).cls === 'mart' ? 'mart' : m.rank] || T9.mid; return l[Math.floor(H(`${P.seed}|${m.key || m.id}|좋아하는것`) * l.length)]; };
// 「나는 {}이라면」에 들어갈 말. 엔진의 낱말은 이름표라 그대로 읽으면 어색한 것이 있다
const WORD = { 아이들: '팽이나 연', '좋은 말': '말', '칼 손질': '날 세우는 일', '시 짓기': '글과 먹', '새벽 산책': '새벽에 걷는 것', 매화: '매화 향', 노래: '노랫말' }; W.say = t => WORD[t] || t;
const goodFor = (m, d, like) => (d.likes || []).includes(like) ? 3 : m.kind === 'kid' ? (d.tags || []).some(t => /장난감|먹을것/.test(t)) ? 3 : -1 : /약재|단약/.test(d.tags || '') && m.kind === 'old' ? 2 : /술/.test(d.tags || '') && m.kind === 'monk' ? -2 : /술|차|먹을것/.test(d.tags || '') ? 1 : /옷감|장신구/.test(d.tags || '') && (m.sex || meta(m).sex) === 'f' ? 2 : /병기|갑옷/.test(d.tags || '') ? m.kind === 'mart' ? 2 : -1 : /독약재|장난감/.test(d.tags || '') ? -1 : 0;
W.fold = (P, m, it, v0 = 0) => { const d = B().def(it), like = W.taste(P, m), s = it.broken ? -1 : goodFor(m, d, like), r = (d.p || 0) / (m.kind === 'kid' ? .5 : m.kind === 'monk' ? 1.2 : m.kind === 'mart' ? 4 : PURSE[m.rank] || 2.2); if (r > (s === 3 ? 40 : 14) && v0 < 7 || m.kind === 'kid' && (d.p || 0) > 3) return { v: 0, k: '귀해', s, r }; const v = s < 0 ? s === -2 ? -.5 : .3 : BASE[s] * ratio(r) / 2.6; return { v: Math.round(v * 10) / 10, s, r, k: s < 0 ? '시큰둥' : s === 3 ? '반색' : r >= 4 && s > 0 ? '과분' : '받음', like: s === 3 && (d.likes || []).includes(like) }; };
// 아는 사람에게 눈앞에서 건넨다. 주러 가는 길에 살 수 있는 것은 보이지 않는다
// 빈손일 때. 철마다 길섶에서 줍는 것을 건넨다. 아이는 무엇이든 주워 주고, 어른은 꽃 피는 철에만 꽃을 꺾는다. 값은 없어도 마음은 조금 전해진다
const PICK = { 봄: ['민들레', '길섶에 민들레가 피어 있다', '꺾어'], 여름: ['매끈한 조약돌', '발치에 매끈한 조약돌이 하나 있다', '주워'], 가을: ['단풍잎', '붉은 단풍잎이 발치에 떨어져 있다', '주워'], 겨울: ['솔방울', '솔방울 하나가 길가에 굴러와 있다', '주워'] };
const BIGP = { 봄: ['들꽃', '길섶에 들꽃이 피어 있다', '꺾어'], 가을: ['들국화', '길섶에 들국화가 피어 있다', '꺾어'] };
const FROMKID = { 민들레: ['민들레구나. 물에 꽂아 두면 며칠은 가겠다.', '나 주려고 꺾어 왔어? 귀에 꽂아 볼까.'], '매끈한 조약돌': ['어디서 이렇게 매끈한 걸 주웠어? 주머니에 넣고 다닐게.', '돌이 따뜻하네. 손에 꼭 쥐고 왔구나.'], 단풍잎: ['색이 참 곱다. 문틀에 끼워 둬야겠다.', '벌써 이렇게 물들었구나. 고맙다.'], 솔방울: ['솔방울이네. 이건 아궁이에 안 넣고 둘게.', '예쁜 걸 잘도 찾았다. 고맙다.'] };
const KIDKID = ['이거 나 가져도 돼? 나도 좋은 거 주우면 너 줄게.', '우아, 어디서 났어? 나도 거기 데려가 줘.'], FLOWER = [['꽃을 다 꺾어 오셨소. 물에 꽂아 두겠소.', '꽃을 다 꺾어 왔네. 물에 꽂아 둘게.', '꽃을 다 꺾어 오셨네요. 물에 꽂아 둘게요.'], ['꽃 받은 지가 언제인지 모르겠소. 고맙소.', '꽃 받은 지가 언제인지 모르겠다. 고마워.', '꽃 받은 지가 언제인지 모르겠어요. 고마워요.']];
const seas = P => ['겨울', '봄', '여름', '가을'][Math.floor(((P.month || 1) % 12) / 3)], got9 = {};
W.bare = (P, m) => { const n = m.who, M = V4.meet, now = P.year * 12 + (P.month || 1), k = P.seed + '|' + (n ? n.id : m.key || m.id), kid = P.age < 13, q = (kid ? PICK : BIGP)[seas(P)], back = () => n ? M.board(P, m, n, `${L()._in.J(M.name(P, m, n), '은는')} 내 말을 기다렸다.`, 1) : M.show(P, m, M.line(P, m, '무슨말')), say = (t, o) => n ? M.board(P, m, n, t, 1, o) : M.show(P, m, t, Object.assign({ plain: 1 }, o));
  if (!q || got9[k] === now) return say(got9[k] === now ? '이번 달에는 이미 하나 건넸다. 빈손으로 또 내밀기는 멋쩍다.' : '품을 뒤져 보았지만 건넬 만한 것이 없다. 저자에 들러 무엇이든 마련해야겠다.', { opts: [], back });
  say(`품에는 건넬 만한 것이 없다. ${q[1]}.`, { opts: [[`${L()._in.J(q[0], '을를')} ${q[2]} 건넨다`, () => { got9[k] = now; const age = n ? n.age || 30 : (G.PORTRAIT_META[String(m.id).split('~')[0]] || {}).age || 30, i = Math.floor(L().LAND.hash(k + now) * 2), t = kid ? age < 13 ? KIDKID[i] : FROMKID[q[0]][i] : n ? V4.bond.q(P, n, FLOWER[i]) : M.line(P, m, '받음', { g: q[0] }); if (n) { V4.bond.up(P, n, kid ? 2 : 1); M.board(P, m, n, t); } else { M.warm(P, m, 1); M.show(P, m, t); } }]], back }); };
W.hand = (P, n, done) => { P._hand9 = 1; return V4.scene.run(p => L().ECON.gift(p, n), () => { P._hand9 = 0; if (done) done(); }); };
// 이웃에게 줄 것을 고르는 창. 가게의 진열과 같은 창이다(v2/market.js view gift)
W.pick = function* (P, m, name, hint) { const bg = B(), l = bg.list(P, x => !x.job && !x.worn && !x.sect && !x.pill); if (!l.length) return null; const c = yield { market: { view: 'gift', who: { look: m.id, name }, purse: L().money(P.wealth), hint: hint || null, say: hint ? `${hint}이라면 사양하지 않을 사람이다.`.replace(/(.)이라면/, (a, c0) => c0 + ((c0.charCodeAt(0) - 0xAC00) % 28 ? '이라면' : '라면')) : '', bag: l.map(it => { const d = bg.def(it); return { id: it.id, n: it.n, d: d.d || '', ...bg.pic(it.n, d), tag: it.from && it.from !== '전에 얻은 것' ? it.from : '' }; }), road: [] } }; return c && c.a === 'bag' ? bg.get(P, c.id) : null; };
})(typeof window !== 'undefined' ? window : globalThis);
