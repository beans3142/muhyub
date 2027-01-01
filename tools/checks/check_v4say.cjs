// 머리 위에 저절로 뜨는 말(v4)의 검사. 규칙: docs/rules/dialogue.md 「머리 위에 뜨는 말」
//  1. 혼잣말은 짧다(공백 넣어 스물네 자 안). 길면 설명이다
//  2. 제 사정을 남에게 알리는 말(나는 …하오, 우리는, …라 하오)은 혼잣말에 두지 않는다
//  3. 조건은 v4/town.js FIT가 아는 것만 쓴다   4. 아라비아 숫자를 쓰지 않는다   5. 다른 일을 하는 사람이 같은 말을 하지 않는다
//  6. 부부와 부모 자식만 할 말에는 「한집」이 붙어 있다   7. 주고받는 말은 두 마디 이상이다
const fs = require('fs'), path = require('path'), vm = require('vm'), root = path.join(__dirname, '../..'), rd = f => fs.readFileSync(path.join(root, 'v4', f), 'utf8');
const G = {}; G.window = G; vm.createContext(G); for (const f of ['talk.js', 'sect_say.js']) vm.runInContext(rd(f), G);
const pick = (f, re) => { const m = re.exec(rd(f)); if (!m) throw Error(`${f}: 말 묶음을 찾지 못했다`); return m; };
const FIT = new Set([...pick('town.js', /FIT = \{(.*?)\};/s)[1].matchAll(/(?:^|[,{ ])([가-힣]+): (?:P|\()/g)].map(m => m[1]).concat('한집')), bad = [], own = new Map(); let n = 0;
const solo = (who, l) => { for (const e of l || []) { let t = typeof e === 'string' ? e : e[0], c = typeof e === 'string' ? '' : e[1]; const m = /^([가-힣]{1,2}):(.+)/.exec(t); if (m) { c = m[1]; t = m[2]; } n++; cond(who, c, t); if (t.length > 24) bad.push(`${who}: 길다(${t.length}자) 「${t}」`); if (/(^|[ .])(나는|저는|우리는) .*(오|요|다)\.$|라 하[오네]|이라오/.test(t)) bad.push(`${who}: 혼자서 제 사정을 설명한다 「${t}」`); num(who, t); const o = own.get(t); if (o && o !== who && t.length > 6 && t !== '나무아미타불.' /* 염불은 누구나 같다 */) bad.push(`${who}: ${o}와 같은 말 「${t}」`); own.set(t, who); } };
const cond = (who, c, t) => { for (const k of (c || '').split(' ').filter(Boolean)) if (!FIT.has(k)) bad.push(`${who}: 모르는 조건 「${k}」 (${t})`); }, num = (who, t) => { if (/\d/.test(t)) bad.push(`${who}: 숫자 「${t}」`); };
const duo = (who, c, l) => { n += l.length; cond(who, c, l[0]); if (l.length < 2) bad.push(`${who}: 대답이 없다 「${l[0]}」`); l.forEach(t => { num(who, t); if (t.length > 32) bad.push(`${who}: 한 마디가 길다(${t.length}자) 「${t}」`); }); };
const B = G.V4_BARK; for (const r of ['rich', 'mid', 'poor', 'market', 'farm']) for (const k in B[r]) solo(`${r}.${k}`, B[r][k]); for (const k of ['monk', 'dawn', 'dusk', 'night', 'cold', 'hot', 'siege']) solo(k, B[k]); for (const k in B.shop) solo(`가게.${k}`, B.shop[k]);
for (const k in B.post) { if (!Array.isArray(B.post[k][4]) || !B.post[k][4].length) bad.push(`${k}: 머리 위에 뜰 말이 없다`); solo(`집.${k}`, B.post[k][4]); } for (const x of B.pair) { duo('고을 둘', x[3], x[4]); if (/엄마|아버지, |반찬|긁어 줘|언제 고쳐요|뭐 먹어요/.test(x[4].join(' ')) && !/한집/.test(x[3]) && x[0] !== 'kid' && x[1] !== 'kid') bad.push(`고을 둘: 한 식구끼리 할 말에 「한집」이 없다 「${x[4][0]}」`); }
for (const j in G.V4_SECT) for (const v in G.V4_SECT[j]) solo(`문파.${j}.${v}`, G.V4_SECT[j][v].혼); for (const v in G.V4_SECT_PAIR) for (const x of G.V4_SECT_PAIR[v]) duo(`문파 둘.${v}`, x[1], x[2]);
for (const [f, re, tag] of [['vendor.js', /  ([가-힣]+): \{ ids:.*? say: (\[[^\]]*\])/g, '좌판'], ['band.js', /  ([가-힣]+): \{ when:.*?say: (\[[^\]]*\])/gs, null], ['hong.js', /^  ([가-힣]+): \[(\[[^\]]*\])/gm, '홍등·광장']]) { let c = 0; for (const m of rd(f).matchAll(re)) { c++; const l = vm.runInNewContext(m[2]); if (tag) solo(`${tag}.${m[1]}`, l); else { n += l.length; l.forEach(t => num(`떼.${m[1]}`, t)); } } if (c < 5) bad.push(`${f}: 말 묶음을 ${c}개밖에 읽지 못했다`); }
// 말을 걸면 하는 말. 조건과 숫자는 같은 잣대로 보고, 열세 살 아래인 나에게는 아무도 높이지 않는다. 하는 일의 말은 남녀의 말씨가 섞이지 않는다
const T = G.V4_TALK, each = (who, l, f) => { for (const e of l || []) { const t = typeof e === 'string' ? e : e[0]; n++; cond(who, typeof e === 'string' ? '' : e[1], t); num(who, t); if (f) f(t); } };
for (const k in T) if (Array.isArray(T[k])) each('말 걸기.' + k, T[k]);
for (const k in T.job) each('하는 일.' + k, T.job[k], t => { if (/f$/.test(k) ? /(하|시|으|겠|이|오|쪼|써지)오[.?!]|[소겠]소[.?!]/.test(t) : /요[.?!]/.test(t)) bad.push(`하는 일.${k}: 말씨가 섞였다 「${t}」`); });
for (const k in T.child) { const l = T.child[k], w = '아이에게.' + k; each(w, Array.isArray(l) ? l : Object.values(l), t => { if (/(요|시오|[하이겠]소|[하이]오|니다)[.?!]/.test(t)) bad.push(`${w}: 아이를 높였다 「${t}」`); }); }
// 장면 대본의 이름 칸은 {이름:조사}로 적는다. {이름|조사}로 적으면 칸이 채워지지 않고 「wit 끌려 나왔다」처럼 나온다
for (const f of ['chase.js', ...['scenes', 'more'].flatMap(d => fs.readdirSync(path.join(root, 'v4', d)).filter(x => x.endsWith('.js')).map(x => `${d}/${x}`))]) for (const m of rd(f).matchAll(/\{[a-z]+\|[가-힣]+\}/g)) bad.push(`${f}: 이름 칸을 잘못 적었다 「${m[0]}」`);
console.log(`머리 위 말 ${n}줄`); if (bad.length) { console.log(bad.join('\n')); console.log(`틀림 ${bad.length}`); process.exit(1); } console.log('걸린 말 없음');
