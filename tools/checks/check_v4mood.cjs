#!/usr/bin/env node
// 말의 표정(v4/mood.js, ui/pieces.js FACE). 설계: docs/design/world/v4-piece-style.md 「표정」
//  말에 맞는 낯을 읽는다. 헷갈리는 말은 낯을 바꾸지 않는다. 낯마다 얼굴이 서로 다르게 그려진다. 주연의 얼굴은 바꾸지 않는다
//  기본 낯은 그림을 보고 매긴 낯(v4/faces.js)에서 오고 소속·나이·하는 일에 어긋나지 않는다. 눈에는 흰자를 쓰지 않는다
const fs = require('fs'), path = require('path'), root = path.join(__dirname, '..', '..'), run = f => (0, eval)(fs.readFileSync(path.join(root, f), 'utf8')); global.window = global;
global.document = { createElement: () => ({ getContext: () => ({}) }), querySelector: () => null }; global.keyPal = id => id; global.CIVIL_DYE = new Set(); global.PAL = {}; global.HAIR = {}; global.SKIN = {};
for (const f of ['art/portrait_meta.js', 'art/piece_data.js', 'ui/pieces.js', 'ui/piece_carve.js', 'ui/piece_leads.js', 'ui/piece_house.js', 'v4/cast.js', 'v4/faces.js', 'v4/mood.js']) run(f);
const X = V4.mood, F = PIECES.FACE, bad = [], no = t => bad.push(t), M = PORTRAIT_META;
const WANT = { 웃음: ['고맙소. 잘 쓰겠소.', '하하, 그래. 그렇게 나오니 오히려 편하오.', '그 사람은 말없이 나를 보다가 빙그레 웃었다.'], 화남: ['거기 서라!', '도둑이야! 저 사람 잡아 주시오!', '그는 눈살을 찌푸렸다. “바쁘오.”'], 놀람: ['깜짝이야. 이 시각에 누구요?', '으악, 소똥 밟았다!'], 슬픔: ['어머니가 작년에 돌아가셨소.', '그 아이가 보고 싶소.'], 난처함: ['미안하오. 그믐 전에는 끝날 거요.', '쌀이 다 떨어졌는데 어쩌지.', '저기, 화내지 말고 들으시오. 다른 데서 조금 말했소.'], 아픔: ['아야, 물집이 또 터졌네.', '무릎이 쑤시니 비가 오겠군.'], 겁먹음: ['살려 주시오! 가진 것은 이것뿐이오.', '그 사람은 벌벌 떨었다.', '무서워. 집에 갈래.'], 장난기: ['농담이야. 그렇게 놀라지 마.', '아이는 혀를 쏙 내밀었다.'],
  '': ['오늘은 물이 차오.', '팔라고 하는 사람이 많은데, 이놈이 내 말벗이라 못 파오.', '도둑 잡는 방은 읽어 달라는 사람이 많소.', '미안하지만 조금만 비켜 주시오. 수레가 지나가야 하오.', '비늘 튄다. 한 걸음 물러서라.', '어두운 데가 뭐가 무서워.', '농담이 아니오. 어젯밤 일이오.', '고맙다고는 했지만 풀어 보지 않았다.', '자리는 있소. 이층은 비싸고 아래층은 시끄럽소.', '얘, 이 밤에 혼자 다니면 어떡하니? 집이 어디야?'] };
for (const n in WANT) for (const t of WANT[n]) if (X.read(t) !== n) no(`「${t}」의 낯이 ${X.read(t) || '평온'}이다(${n || '평온'}이어야 한다)`);
// 그릴 수 있는 낯과 쓰는 낯이 같다. 얼굴이 서로 다르다
const all = X.NAMES.concat(X.CALM, X.DARK); for (const n of all) if (!F.EYE[n] || !F.MOUTH[n]) no(`${n}: 얼굴이 없다`); for (const n of F.names) if (!all.includes(n)) no(`${n}: 쓰지 않는 얼굴`);
const grid = n => { let s = '', eye = 0, lip = 0; for (let i = -24; i <= 24; i++) for (let j = -20; j <= 12; j++) { const X9 = i / 34, y = j / 34, x = Math.abs(X9) - .4, a = F.MOUTH[n](x, y, X9), b = !a && F.EYE[n](x, y, X9, [1, 1, 1], [2, 2, 2]); if (a) lip++; if (b) eye++; s += a ? a[0] % 10 : b ? 'e' : '.'; } if (eye < 12) no(`${n}: 눈이 너무 작다`); if (lip < 2) no(`${n}: 입이 안 보인다`); return s; }, G9 = all.map(grid);
// 눈에 밝은 빛이 없다(2026-12-31 사용자: 「눈은 흰자 없이 검은 그것만. (주연만 흰자 만들생각)」). 살빛을 받지 못하면 그늘은 그려지지 않으므로 남는 것은 눈과 눈썹뿐이다
for (const n of all) for (let i = -34; i <= 34; i++) for (let j = -34; j <= 20; j++) { const X9 = i / 34, a = F.EYE[n](Math.abs(X9) - .4, j / 34, X9, [30, 24, 26], [40, 32, 30]); if (a && (a[1] > 60 || a[2] > 60)) { no(`${n}: 눈에 밝은 빛이 있다`); i = j = 99; } }
for (let i = 0; i < all.length; i++) for (let j = 0; j < i; j++) { let d = 0; for (let k = 0; k < G9[i].length; k++) if (G9[i][k] !== G9[j][k]) d++; if (d < 14) no(`${all[i]}과 ${all[j]}의 얼굴이 비슷하다(다른 점 ${d})`); }
// 주연은 그대로
for (const k of Object.keys(PIECES.WHO)) if (PIECES.WHO[k].carve && V4.cast.mood(k, '웃음') !== k) no(`${k}: 깎은 얼굴에 표정을 덧그린다`);
{ const k = V4.cast.key('Z_civ_1'), q = V4.cast.mood(k, '웃음'); if (q === k || PIECES.WHO[q].mood !== '웃음' || PIECES.WHO[k].mood) no('여느 말에 낯이 안 붙는다'); }
// 기본 낯
const base = (id, o) => X.base(Object.assign({ id }, o)), c = {}, F9 = V4.FACES, LEAD = /^V2_(wisocheong|dangsomi|dangseol|namgungrin|gwakeunseol|macheolgu|yayulcho|seolbinghwa|yeonbihong|soyeonbi|takbaljeong|gongsoncheok|hasomae)/, L = Object.keys(M).filter(id => M[id].cls && !/^(V|P)/.test(id)), bare = n => n.replace('그늘', '');
for (const id in F9) { if (F9[id] !== '평온' && !X.CALM.concat('장난기').includes(F9[id])) no(`${id}: 매길 수 없는 낯 ${F9[id]}`); if (!M[id]) no(`${id}: 없는 그림에 낯을 매겼다`); if (LEAD.test(id)) no(`${id}: 주연에게 낯을 매겼다`); }
{ const D = path.join(root, 'art'), miss = Object.keys(M).filter(id => !F9[id] && !LEAD.test(id) && V4.cast.mood(V4.cast.key(id), '굳음') !== V4.cast.key(id) && ['chars', 'thumbs'].some(d => fs.existsSync(path.join(D, d, id + '.webp')))); if (miss.length) no(`낯을 매기지 않은 그림 ${miss.length}장: ${miss.slice(0, 8).join(', ')}(v4/faces.js)`); }
for (const id of L) { const b = base(id), age = M[id].age; c[bare(b)] = (c[bare(b)] || 0) + 1; if (b && !X.CALM.includes(bare(b))) no(`${id}: 기본 낯이 ${b}이다`); if (age < 13 && /험상|비웃음|음흉|냉혹|사나움|매서움|음침|호탕|능청|나른|깐깐|도도/.test(b)) no(`${id}: 아이의 기본 낯이 ${b}이다`); }
for (const n in c) if (c[n] > L.length * .3) no(`${n || '평온'}: 한 낯이 너무 많다(${c[n]}/${L.length})`); for (const n of X.CALM) if (!c[n]) no(`${n}: 이 낯을 한 사람이 없다`);
for (const id of L.filter(i => M[i].age >= 16).filter((_, i) => i % 7 === 0)) { const x = base(id, { guard: '관아' }), y = base(id, { band: { k: '흑도' }, key: id }), z = base(id, { vend: { n: '떡장수' } }); if (/미소|온화|호탕|능청|수줍음/.test(x)) no(`${id}: 문지기가 ${x}이다`); if (!y || /미소|온화|수줍음|근심/.test(y)) no(`${id}: 흑도 패거리의 낯이 ${y || '평온'}이다`); if (/험상|사나움|냉혹|음침|비웃음/.test(z)) no(`${id}: 좌판 주인이 ${z}이다`); }
if (base('Z_civ_1', { me: 1 })) no('내 말에 기본 낯을 붙인다'); if (base('V2_wisocheong_s1')) no('주연에게 기본 낯을 붙인다');
// 소속과 어긋나지 않는다. 사악한 낯은 험한 무리에게만, 순한 낯은 험한 무리의 어른에게 없다
for (const id of L) { const b = base(id), k = M[id].cls, evil = /^(black|demon|shadow)$/.test(k); if (!evil && /냉혹|사나움|음침/.test(b) || !evil && k !== 'shady' && /비웃음|음흉/.test(b)) no(`${id}: 여느 사람(${k})의 기본 낯이 ${b}이다`); if (evil && M[id].age >= 16 && /미소|온화|수줍음|근심|당참/.test(b)) no(`${id}: 험한 무리(${k})의 기본 낯이 ${b}이다`); }
for (const [t, a, b] of [['흐흐, 제 발로 걸어 들어왔군.', '음흉', '웃음'], ['크하하! 이제야 오는군.', '광소', '웃음'], ['목을 내놓아라.', '살기', '화남'], ['흥, 네까짓 것이.', '비웃음', '']]) { const x = X.of({ id: 'C10_n3', say: t }), y = X.of({ id: 'Z_civ_1', say: t }); if (x !== a) no(`마교 사람이 「${t}」 할 때 ${x || '평온'}이다`); if (y !== b) no(`마을 사람이 「${t}」 할 때 ${y || '평온'}이다`); }
// 눈동자 빛. 붉은 눈은 마교에만 있고, 한 사람의 나이별 벌은 같은 빛이다
{ const n = {}, of = {}; for (const id of L) { const e = V4.cast.eye(id), l = M[id].line; n[e] = (n[e] || 0) + 1; if (e === '붉은') { if (M[id].cls !== 'demon') no(`${id}: ${M[id].cls} 사람의 눈이 붉다`); } else if (l && M[id].cls !== 'foreign') { if (of[l] && of[l] !== e && !Object.keys(M).some(i => M[i].line === l && M[i].cls === 'foreign')) no(`${id}: 나이가 들며 눈 빛이 ${of[l]}에서 ${e}으로 바뀐다`); of[l] = e; } } for (const e of ['검정', '갈색', '옅은갈색', '붉은']) if (!n[e]) no(`${e} 눈을 한 사람이 없다`); if (V4.cast.key('V2_wisocheong') && PIECES.WHO[V4.cast.key('V2_wisocheong')].eyec === '#643a1e') no('주연의 눈빛을 바꾸었다'); globalThis.eyes9 = n; }
// 말이 끝나면 돌아온다
{ const real = performance.now.bind(performance); let t = 1000; performance.now = () => t; const m = { id: 'Z_civ_1', say: '고맙소.' }; if (X.of(m) !== '웃음') no('말하는 동안 낯이 안 바뀐다'); m.say = null; t += 500; if (X.of(m) !== '웃음') no('말이 끝나자마자 낯이 툭 바뀐다'); t += 3000; if (X.of(m)) no('말이 끝났는데 낯이 안 돌아온다'); m.say = '고맙소.'; X.of(m); m.say = '내일 봅시다.'; if (X.of(m)) no('담담한 말에 앞말의 낯이 남는다'); performance.now = real; }
if (bad.length) { console.error('어긋난 것 ' + bad.length + '\n  ' + bad.slice(0, 30).join('\n  ')); process.exit(1); }
console.log('눈동자:', Object.entries(eyes9).map(x => x.join(' ')).join(', ')); console.log('말의 표정:', all.length, '가지, 기본 낯', Object.entries(c).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k || '평온'} ${v}`).join(', '));
