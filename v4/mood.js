// 말의 표정(2026-12-31 사용자가 시험본을 보고 「괜찮은거같음」). 그리는 것은 ui/pieces.js FACE, 여기서는 언제 어떤 낯을 할지만 정한다
//  V4.mood.read(글)            그 말을 하는 사람의 낯. 뚜렷하지 않으면 '' (평온)
//  V4.mood.set(m, 낯, 밀리초)   정해 준 낯을 잠깐 짓는다
//  V4.mood.of(m)               지금 이 사람의 낯
//  V4.mood.get(m, 도는 각, 크기, 걸음, 차례)  V4.cast.get과 같다. 낯을 한 그림이 아직 없으면 기본 낯의 그림을 준다
//  V4.mood.base(m)             말하지 않을 때의 낯(2026-12-31 사용자: 「표정 좀 더 넣을만한 애들 기본 표정 세팅도」)
// 말하는 동안과 그 뒤 잠깐은 말에 맞는 낯을 하고, 그다음에는 그 사람의 기본 낯으로 돌아온다. 헷갈리는 말은 낯을 바꾸지 않는다
// 기본 낯은 옅다. 활짝 웃거나 화난 얼굴로 종일 다니는 사람은 없다. 아는 사람은 성미, 여느 사람은 하는 일과 그림의 인상이 정하고, 뚜렷하지 않으면 평온이다
// 주연은 한 사람씩 깎은 얼굴이라 바꾸지 않는다(V4.cast.mood)
/* global Game */
(G => { 'use strict'; const V4 = G.V4 = G.V4 || {}, X = V4.mood = {}, now = () => performance.now(), AFTER = 1600;
X.NAMES = ['웃음', '화남', '놀람', '슬픔', '난처함', '아픔']; X.CALM = ['미소', '굳음', '험상', '능청', '나른', '온화', '근심', '비웃음', '음흉', '냉혹']; X.DARK = ['광소', '살기']; /* 비웃음과 음흉은 말할 때도 짓는다. 광소와 살기는 말하거나 덤빌 때만 짓는다 */
// 지문이 적어 준 낯이 먼저다. 그다음이 말에 드러난 마음이다
const SEEN = [['슬픔', /눈물을|눈물이|눈시울|울먹|흐느|훌쩍|목이 메/], ['화남', /눈살을 찌푸|얼굴을 찌푸|눈을 부라|노려보|이를 갈|버럭|화를 냈|혀를 찼|언성을 높/], ['놀람', /눈이 휘둥|눈이 커졌|눈을 크게 떴|깜짝 놀|화들짝/], ['난처함', /얼굴을 붉|얼굴이 붉어|머리를 긁적|뒷머리를 긁|말끝을 흐|눈을 피했|눈길을 피했|머뭇거|쭈뼛/], ['웃음', /(?<!안 |억지로 |비)웃었다|웃으며|웃음을 터|빙그레|싱긋|활짝|입이 벌어졌|배시시|반색/]];
// 사악한 낯은 사파, 마교, 흑도, 녹림, 살수에게만 준다. 여느 사람이 같은 말을 하면 웃음이나 화남이 된다
const TAME = { 광소: '웃음', 음흉: '웃음', 살기: '화남', 비웃음: '' };
const SAID = [
  ['광소', /[크으]하하|캬하|크핫/], ['음흉', /흐흐|크크|킬킬|낄낄|클클/], ['살기', /죽여 (?:주|버리|라)|목을 (?:내놓|치|베|따)|죽고 싶|살려 둘|살려 두지|뼈도 못|피를 보/], ['비웃음', /^[“"]?…?흥[,.!…]|가소롭|네까짓|네깟|꼴에|주제에|겁먹었/],
  ['아픔', /아야[야!.,]|아이고,? (?:허리|무릎|다리|삭신)|쿨럭|콜록|(?:허리|무릎|어깨|다리|삭신)[이가도]? ?(?:쑤[시신셔]|결[리린려]|욱신)/],
  ['웃음', /하하|허허|헤헤|히히|껄껄|호호|까르르|고맙(?!다고)[다네소구습]|고마워|고마우|반갑[다네소구습]|반가워|반가우|(?<!안 )(?<!별로 )(?:신난다|신나네|재밌[다네어]|재미있[다네어소]|기쁘[다네오구]|기뻐|기쁩)|축하(?:한다|하오|해|드)|우아|만세|잘됐[다네소구]|마음에 드[네는오]|마음에 쏙/],
  ['슬픔', /돌아가셨|세상을 떠|세상을 떴|보고 싶[다어네소구]|그립[다네소구]|그리워|눈물|서럽|서러|슬프|슬퍼|흑흑|엉엉|못 가 봤|묻어 주/],
  ['화남', /네 이놈|이놈[!아]|이 녀석!|썩 (?:꺼|물러|나가|비켜|내려|나와)|꺼져|당장 (?:나가|내려|나와|물러|그만|비켜|서|멈)|게 섰거라|거기 서[!라]|멈춰라|(?<!한 걸음 )물러서라|가만두지|가만 안 둬|용서 못|괘씸|감히|닥쳐|도둑이야|도둑 잡아|버르장머리|뻔뻔/],
  ['놀람', /^“?(?:어이쿠|아이쿠|에구머니|아이고머니|으악|꺅|헉|엄마야|어머나|깜짝이야)|깜짝이야|이게 무슨 일|무슨 일이(?:야|냐)!|정말[?!]!?$|진짜[?!]!?$|뭐라고[?!]|뭣이|세상에[!.,]|사람 살려/],
  ['난처함', /미안(?!하다는|하단| 할|하지만)|죄송(?!할|하지만)|면목이 없|면목 없|얼굴이 뜨겁|부끄럽|부끄러|쑥스|민망|난처|곤란|어쩌나|어쩌지|어떡하지|큰일 났|큰일났|내 입이 문제|제 입이 문제|그게 (?:말이|저)|저기, |말하기 (?:좀|뭐)/]];
const NOT = [['웃음', /웃지 마|우습[지냐소]|우스우|안 웃|비웃|고맙지만|반갑지 않|고맙다는 말도|고맙단 말도|귀찮|싫[다어네소]/], ['화남', /화내지 말|이놈의|멈춰라 하|했다가|하더[라군]|단다|라던|다던/], ['난처함', /미안해할 것|미안할 것|죄송할 것|부끄러워할 것|부끄러운 줄|하나도 안|안 미안|부끄럽지 않|곤란하(?:게|다던)/], ['슬픔', /눈물 (?:나게|이 쏙)|슬퍼할 것|돌아가셨(?:다던|는지)/]];
const memo = new Map(); X.read = t => { t = String(t || '').replace(/<[^>]+>/g, '').trim(); if (!t) return ''; let r = memo.get(t); if (r != null) return r; const q = [...t.matchAll(/[“「"]([^”」"]+)[”」"]/g)].map(m => m[1]), told = q.length ? t.replace(/[“「"][^”」"]*[”」"]/g, ' ') : t, said = q.length ? q.join(' ') : t, no = (n, s) => NOT.some(([k, re]) => k === n && re.test(s));
  const a = SEEN.find(([n, re]) => re.test(told) && !/나는|내가/.test(told.slice(0, 6))); if (a) r = a[0]; else { let at = 1e9; r = ''; for (const [n, re] of SAID) { const m = re.exec(said); if (m && m.index < at && !no(n, said)) { at = m.index; r = n; } } } /* 먼저 나온 마음이 그 말의 낯이다 */ if (memo.size > 400) memo.clear(); memo.set(t, r); return r; };
X.set = (m, n, ms = 3000) => { if (!m || n && !X.NAMES.concat(X.CALM, X.DARK).includes(n)) return; m.mood9 = n ? [n, now() + ms] : null; };
X.of = m => { if (m.thing || m.beast || m.fauna) return ''; const C = V4.chat, line = C && C.open && C.who === m ? C.line : m.say || m.bark || '', t = now(); if (line) { const n = C && C.who === m && C.open && C.mood || tame(m, X.read(line)); if (n) m.mood9 = [n, t + AFTER]; else if (m.mood9 && line !== m.moodT) m.mood9 = null; /* 다음 말이 담담하면 낯도 돌아온다 */ m.moodT = line; }
  if (m.mood9) { if (m.mood9[1] > t) return m.mood9[0]; m.mood9 = null; const S = V4.stage; if (S && S.dirty) S.dirty(); } return m.foe && !m.hid ? dark(m) ? '살기' : '화남' : ''; };
// ---------- 기본 낯 ----------
const TEMPER = { 다정: '미소', 수다: '미소', 뚝뚝: '굳음', 냉: '굳음', 짓궂: '능청', 허영: '능청', 여림: '근심', 느긋: '온화' }; /* 당차고 고집 세고 의리 있고 셈 밝은 것은 낯에 늘 드러나지 않는다(engine/relationships/persona.js) */
const ROUGH = /^(black|demon|shadow)$/, meta = m => (G.PORTRAIT_META || {})[String(m.id || '').split('~')[0]] || {}, HOUSE = /차림(사파|마교|흑도|녹림|수적|마적)/, dark = m => ROUGH.test(meta(m).cls) || HOUSE.test(m.k || '') || !!m.band && /^(흑도|녹림)$/.test(m.band.k), tame = (m, n) => n in TAME && !dark(m) ? TAME[n] : n;
const h9 = s => { let h = 7; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return (h ^ h >>> 13) >>> 0; }, EVIL_T = { 냉: '냉혹', 뚝뚝: '냉혹', 짓궂: '비웃음', 허영: '비웃음', 셈: '음흉', 당차: '험상', 고집: '험상' };
// 험한 무리라고 모두 같은 낯이 아니다. 그림의 인상이 먼저고, 인상이 없으면 셋에 하나는 그냥 평온하다
const evil = (m, q) => { const i = h9(m.key || m.n || m.id) % 6; return q.mood === 'cold' ? i % 2 ? '냉혹' : '험상' : q.mood === 'sly' ? i % 2 ? '비웃음' : '음흉' : q.mood === 'proud' ? '비웃음' : q.mood === 'warm' ? '능청' : m.band ? ['험상', '비웃음', '음흉'][i % 3] : ['험상', '냉혹', '비웃음', '험상', '', ''][i]; };
const FACE_OF = { warm: '미소', cold: '굳음', sly: '능청' };
const settle = m => { const q = meta(m), n = m.who, age = n ? n.age || 30 : q.age || 30, tag = q.tag || [], k = m.band && m.band.k; if (tag.includes('sick')) return '근심';
  if (n && V4.bond && V4.bond.base) { const p = V4.bond.base(n), t = age >= 16 && dark(m) && EVIL_T[p] || TEMPER[p] || ''; return age < 13 && t !== '미소' || t === '온화' && age < 40 ? '' : t; }
  if (m.guard) return m.guard === '기루' ? '능청' : '굳음'; if (k === '순찰' || k === '표행') return '굳음'; if (k === '흑도' || k === '녹림') return age < 16 ? '험상' : evil(m, q); if (m.foe) return '험상'; if (k === '탁발') return '온화';
  if (age < 13) return q.mood === 'warm' ? '미소' : ''; if (m.vend) return (m.vend.q || {}).n === '점괘상' ? '능청' : q.mood === 'cold' ? '굳음' : '미소';
  if (q.cls === 'monk') return age >= 40 || q.mood === 'calm' ? '온화' : FACE_OF[q.mood] || ''; if (q.cls === 'beggar' && !FACE_OF[q.mood]) return '나른'; if (age >= 16 && dark(m)) return evil(m, q); if (q.mood === 'calm' && age >= 60) return '온화'; if (q.cls === 'gov' && !q.mood) return '굳음';
  return FACE_OF[q.mood] || ''; };
X.base = m => { if (m.me || m.thing || m.beast || m.fauna) return ''; if (m.who && V4.strife && typeof Game !== 'undefined' && Game.P && V4.strife.cold(Game.P, m.who)) return '굳음'; /* 서먹한 동안 */ const k = m.id + '|' + m.k + '|' + (m.who ? m.who.id : ''); if (m.mood0 == null || m.moodK !== k) { m.moodK = k; m.mood0 = settle(m); } return m.mood0; };
X.get = (m, yaw, px, step, rank) => { const C = V4.cast, far = px < 70 /* 멀리서는 점눈도 겨우 보인다 */, b0 = far ? '' : X.base(m), b = b0 ? C.mood(m.k, b0) : m.k, n = far ? '' : X.of(m), k = n ? C.mood(m.k, n) : b; if (k !== b) { const s = C.now(k, yaw, px, step); if (s) return s; C.get(k, yaw, px, step, 0); } return C.get(b, yaw, px, step, rank); };
})(typeof window !== 'undefined' ? window : globalThis);
