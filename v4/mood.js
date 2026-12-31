// 말의 표정(2026-12-31 사용자가 시험본을 보고 「괜찮은거같음」). 그리는 것은 ui/pieces.js FACE, 여기서는 언제 어떤 낯을 할지만 정한다
//  V4.mood.read(글)            그 말을 하는 사람의 낯. 뚜렷하지 않으면 '' (평온)
//  V4.mood.set(m, 낯, 밀리초)   정해 준 낯을 잠깐 짓는다
//  V4.mood.of(m)               지금 이 사람의 낯
//  V4.mood.get(m, 도는 각, 크기, 걸음, 차례)  V4.cast.get과 같다. 낯을 한 그림이 아직 없으면 기본 낯의 그림을 준다
//  V4.mood.base(m)             말하지 않을 때의 낯(2026-12-31 사용자: 「표정 좀 더 넣을만한 애들 기본 표정 세팅도」)
// 말하는 동안과 그 뒤 잠깐은 말에 맞는 낯을 하고, 그다음에는 그 사람의 기본 낯으로 돌아온다. 헷갈리는 말은 낯을 바꾸지 않는다
// 기본 낯은 그림이 짓고 있는 낯에서 온다(v4/faces.js). 소속과 나이와 하는 일에 어긋나면 맞는 낯으로 바꾸고, 아는 사람은 성미도 본다
// 주연은 한 사람씩 깎은 얼굴이라 바꾸지 않는다(V4.cast.mood)
/* global Game */
(G => { 'use strict'; const V4 = G.V4 = G.V4 || {}, X = V4.mood = {}, now = () => performance.now(), AFTER = 1600;
X.NAMES = ['웃음', '화남', '놀람', '슬픔', '난처함', '아픔', '겁먹음', '장난기']; X.CALM = ['미소', '굳음', '험상', '능청', '나른', '온화', '근심', '비웃음', '음흉', '냉혹', '수줍음', '당참', '호탕', '도도', '뚱함', '깐깐', '지침', '병색', '매서움', '사나움', '음침']; X.DARK = ['광소', '살기']; /* 비웃음과 음흉은 말할 때도 짓는다. 광소와 살기는 말하거나 덤빌 때만 짓는다 */
// 지문이 적어 준 낯이 먼저다. 그다음이 말에 드러난 마음이다
const SEEN = [['겁먹음', /(?:벌벌|덜덜|오들오들|바들바들) 떨|(?:하얗게|파랗게|새파랗게) 질|겁에 질|뒷걸음질/], ['장난기', /혀를 (?:쏙 |날름 )?내밀|한쪽 눈을 (?:찡긋|감)|눈을 찡긋/], ['슬픔', /눈물을|눈물이|눈시울|울먹|흐느|훌쩍|목이 메/], ['화남', /눈살을 찌푸|얼굴을 찌푸|눈을 부라|노려보|이를 갈|버럭|화를 냈|혀를 찼|언성을 높/], ['놀람', /눈이 휘둥|눈이 커졌|눈을 크게 떴|깜짝 놀|화들짝/], ['난처함', /얼굴을 붉|얼굴이 붉어|머리를 긁적|뒷머리를 긁|말끝을 흐|눈을 피했|눈길을 피했|머뭇거|쭈뼛/], ['웃음', /(?<!안 |억지로 |비)웃었다|웃으며|웃음을 터|빙그레|싱긋|활짝|입이 벌어졌|배시시|반색/]];
// 사악한 낯은 사파, 마교, 흑도, 녹림, 살수에게만 준다. 여느 사람이 같은 말을 하면 웃음이나 화남이 된다
const TAME = { 광소: '웃음', 음흉: '웃음', 살기: '화남', 비웃음: '' };
const SAID = [
  ['광소', /[크으]하하|캬하|크핫/], ['음흉', /흐흐|크크|킬킬|낄낄|클클/], ['살기', /죽여 (?:주|버리|라)|목을 (?:내놓|치|베|따)|죽고 싶|살려 둘|살려 두지|뼈도 못|피를 보/], ['비웃음', /^[“"]?…?흥[,.!…]|가소롭|네까짓|네깟|꼴에|주제에|겁먹었/],
  ['겁먹음', /사람 살려|살려(?:만)? (?:주(?:시|세|십|게|오)|줘|다오)|목숨만|제발 (?:때리|죽이)지|(?<!안 )(?<!하나도 )무서[워웠]|(?<!안 )(?<!하나도 )무섭[다네소구습]/], ['장난기', /메롱|농담이[야오지네다]|농담이었[어소다네]/],
  ['아픔', /아야[야!.,]|아이고,? (?:허리|무릎|다리|삭신)|쿨럭|콜록|(?:허리|무릎|어깨|다리|삭신)[이가도]? ?(?:쑤[시신셔]|결[리린려]|욱신)/],
  ['웃음', /하하|허허|헤헤|히히|껄껄|호호|까르르|고맙(?!다고)[다네소구습]|고마워|고마우|반갑[다네소구습]|반가워|반가우|(?<!안 )(?<!별로 )(?:신난다|신나네|재밌[다네어]|재미있[다네어소]|기쁘[다네오구]|기뻐|기쁩)|축하(?:한다|하오|해|드)|우아|만세|잘됐[다네소구]|마음에 드[네는오]|마음에 쏙/],
  ['슬픔', /돌아가셨|세상을 떠|세상을 떴|보고 싶[다어네소구]|그립[다네소구]|그리워|눈물|서럽|서러|슬프|슬퍼|흑흑|엉엉|못 가 봤|묻어 주/],
  ['화남', /네 이놈|이놈[!아]|이 녀석!|썩 (?:꺼|물러|나가|비켜|내려|나와)|꺼져|당장 (?:나가|내려|나와|물러|그만|비켜|서|멈)|게 섰거라|거기 서[!라]|멈춰라|(?<!한 걸음 )물러서라|가만두지|가만 안 둬|용서 못|괘씸|감히|닥쳐|도둑이야|도둑 잡아|버르장머리|뻔뻔/],
  ['놀람', /^“?(?:어이쿠|아이쿠|에구머니|아이고머니|으악|꺅|헉|엄마야|어머나|깜짝이야)|깜짝이야|이게 무슨 일|무슨 일이(?:야|냐)!|정말[?!]!?$|진짜[?!]!?$|뭐라고[?!]|뭣이|세상에[!.,]/],
  ['난처함', /미안(?!하다는|하단| 할|하지만)|죄송(?!할|하지만)|면목이 없|면목 없|얼굴이 뜨겁|부끄럽|부끄러|쑥스|민망|난처|곤란|어쩌나|어쩌지|어떡하지|큰일 났|큰일났|내 입이 문제|제 입이 문제|그게 (?:말이|저)|저기, |말하기 (?:좀|뭐)/]];
const NOT = [['겁먹음', /무섭지|무섭다(?:고|는|던)|무서워하지|무서워할|뭐가 무서|무서울 (?:것|게)/], ['장난기', /농담이 아니/], ['웃음', /웃지 마|우습[지냐소]|우스우|안 웃|비웃|고맙지만|반갑지 않|고맙다는 말도|고맙단 말도|귀찮|싫[다어네소]/], ['화남', /화내지 말|이놈의|멈춰라 하|했다가|하더[라군]|단다|라던|다던/], ['난처함', /미안해할 것|미안할 것|죄송할 것|부끄러워할 것|부끄러운 줄|하나도 안|안 미안|부끄럽지 않|곤란하(?:게|다던)/], ['슬픔', /눈물 (?:나게|이 쏙)|슬퍼할 것|돌아가셨(?:다던|는지)/]];
const memo = new Map(); X.read = t => { t = String(t || '').replace(/<[^>]+>/g, '').trim(); if (!t) return ''; let r = memo.get(t); if (r != null) return r; const q = [...t.matchAll(/[“「"]([^”」"]+)[”」"]/g)].map(m => m[1]), told = q.length ? t.replace(/[“「"][^”」"]*[”」"]/g, ' ') : t, said = q.length ? q.join(' ') : t, no = (n, s) => NOT.some(([k, re]) => k === n && re.test(s));
  const a = SEEN.find(([n, re]) => re.test(told) && !/나는|내가/.test(told.slice(0, 6))); if (a) r = a[0]; else { let at = 1e9; r = ''; for (const [n, re] of SAID) { const m = re.exec(said); if (m && m.index < at && !no(n, said)) { at = m.index; r = n; } } } /* 먼저 나온 마음이 그 말의 낯이다 */ if (memo.size > 400) memo.clear(); memo.set(t, r); return r; };
X.set = (m, n, ms = 3000) => { if (!m || n && !X.NAMES.concat(X.CALM, X.DARK).includes(n.replace('그늘', ''))) return; m.mood9 = n ? [n, now() + ms] : null; };
X.of = m => { if (m.thing || m.beast || m.fauna) return ''; const C = V4.chat, line = C && C.open && C.who === m ? C.line : m.say || m.bark || '', t = now(); if (line) { const n = C && C.who === m && C.open && C.mood || tame(m, X.read(line)); if (n) m.mood9 = [n, t + AFTER]; else if (m.mood9 && line !== m.moodT) m.mood9 = null; /* 다음 말이 담담하면 낯도 돌아온다 */ m.moodT = line; }
  if (m.mood9) { if (m.mood9[1] > t) return m.mood9[0]; m.mood9 = null; const S = V4.stage; if (S && S.dirty) S.dirty(); } return m.foe && !m.hid ? dark(m) ? '살기' : '화남' : ''; };
// ---------- 기본 낯 ----------
const TEMPER = { 다정: '미소', 수다: '미소', 뚝뚝: '굳음', 냉: '굳음', 짓궂: '능청', 허영: '능청', 여림: '근심', 느긋: '온화' }; /* 당차고 고집 세고 의리 있고 셈 밝은 것은 낯에 늘 드러나지 않는다(engine/relationships/persona.js) */
const ROUGH = /^(black|demon|shadow)$/, meta = m => (G.PORTRAIT_META || {})[String(m.id || '').split('~')[0]] || {}, HOUSE = /차림(사파|마교|흑도|녹림|수적|마적)/, dark = m => ROUGH.test(meta(m).cls) || HOUSE.test(m.k || '') || !!m.band && /^(흑도|녹림)$/.test(m.band.k), tame = (m, n) => n in TAME && !dark(m) ? TAME[n] : n;
const h9 = s => { let h = 7; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return (h ^ h >>> 13) >>> 0; }, EVIL_T = { 냉: '냉혹', 뚝뚝: '냉혹', 짓궂: '비웃음', 허영: '비웃음', 셈: '음흉', 당차: '험상', 고집: '험상' };
// 그림을 한 장씩 보고 매긴 낯(v4/faces.js)이 먼저다. 그 낯을 소속과 나이와 하는 일에 맞춘다(2026-12-31 사용자: 「캐릭터들 이미지 분위기 + 소속 등의 분위기」, 「얼굴이 잘못 표현되는 것을 막기 위해」)
// 험한 무리는 순한 낯이 없고, 여느 사람은 사악한 낯이 없다
const SOFT = { 평온: ['험상', '냉혹', '', '음침'], 미소: ['능청', '비웃음'], 온화: ['나른', '능청'], 수줍음: ['굳음', '음침'], 근심: ['지침', '음침'], 당참: ['험상', '비웃음'], 병색: ['음침'], 장난기: ['비웃음', '능청'], 도도: ['비웃음', '도도'], 매서움: ['매서움', '냉혹'], 굳음: ['굳음', '험상', '냉혹'], 뚱함: ['뚱함', '험상'] };
const PLAIN = { 비웃음: '도도', 음흉: '능청', 냉혹: '매서움', 사나움: '험상', 음침: '지침' }, SHADY = { 비웃음: 1, 음흉: 1 }; /* 속이는 것을 업으로 삼은 사람(shady)은 비웃음과 음흉을 짓는다 */
// 늘 한쪽 눈을 감고 다니는 사람은 없다. 호탕하게 웃고 다니는 것은 험한 무리와 무인과 술 좋아하는 이들이다
const HEARTY = /^(black|demon|shadow|gov|mart|escort|beggar|foreign|hunt|smith)$/;
// 아이는 험한 낯을 짓지 않는다. 눈을 부릅뜬 아이는 당차 보이고, 험한 무리의 아이는 굳어 있다
const CHILD = { 굳음: '당참', 험상: '당참', 매서움: '당참', 도도: '뚱함', 비웃음: '뚱함', 음흉: '미소', 냉혹: '뚱함', 사나움: '뚱함', 음침: '근심', 호탕: '미소', 장난기: '미소', 능청: '미소', 나른: '', 깐깐: '뚱함', 지침: '뚱함', 온화: '미소' };
const STERN = /^(굳음|험상|매서움|뚱함|깐깐|도도|지침|냉혹|비웃음|사나움|음침)(그늘)?$/, KIND = /^(미소|온화|호탕|능청|수줍음)$/;
const fit = (n, m, q, age) => { const bad9 = dark(m), i = h9(m.key || m.n || m.id); if (age < 13) return bad9 && /^(굳음|험상|매서움|냉혹|사나움|비웃음)$/.test(n) ? '굳음' : n in CHILD ? CHILD[n] : n === '평온' ? '' : n;
  if (bad9 || m.band && /^(흑도|녹림)$/.test(m.band.k)) { const l = age >= 16 && SOFT[n]; if (n === '장난기' && !l) n = '능청'; n = l ? l[i % l.length] : n; if (n === '냉혹' && q.cls === 'shadow') n = '냉혹그늘'; /* 밤에 사는 사람 */ return n === '평온' ? '' : n; }
  if (n in PLAIN && !(q.cls === 'shady' && SHADY[n])) n = PLAIN[n]; if (n === '장난기') n = '능청'; if (n === '호탕' && !HEARTY.test(q.cls)) n = '미소'; if (n === '미소' && age >= 60 && i % 2) n = '온화'; return n === '평온' ? '' : n; };
const FACE_OF = { warm: '미소', cold: '굳음', sly: '능청', proud: '도도', shy: '수줍음', calm: '평온' };
const settle = m => { const q = meta(m), id = String(m.id || '').split('~')[0], F = V4.FACES || {}, n = m.who, age = n ? n.age || 30 : q.age || 30, tag = q.tag || [], k = m.band && m.band.k, seen = F[id] || FACE_OF[q.mood] || (q.cls === 'gov' ? '굳음' : '평온'), f = fit(seen, m, q, age);
  if (/^V2_/.test(id) && !F[id]) return ''; /* 주연 열세 명 */ if (tag.includes('sick')) return dark(m) && !m.vend ? '음침' : '병색';
  // 하는 일이 정하는 낯. 지키는 사람은 웃지 않고, 파는 사람은 찌푸리지 않는다
  if (!n) { if (m.guard) return m.guard === '기루' ? '능청' : STERN.test(f) ? f : '굳음'; if (k === '순찰' || k === '표행') return STERN.test(f) ? f : '굳음'; if (k === '흑도' || k === '녹림') return age < 16 ? '험상' : f && !KIND.test(f) || f === '능청' || f === '호탕' ? f : ['험상', '비웃음', '사나움'][h9(m.key || m.n || m.id) % 3]; if (m.foe) return age < 16 ? '굳음' : f === '사나움' || f === '냉혹' ? f : '험상'; if (k === '탁발') return KIND.test(f) ? f : '온화';
    if (m.vend) return (m.vend.q || {}).n === '점괘상' ? '능청' : STERN.test(f) ? '굳음' : f || '미소'; return f; }
  // 아는 사람. 그림과 성미가 어긋나면 담담하고, 그림이 담담하면 성미가 정한다
  const p = V4.bond && V4.bond.base ? V4.bond.base(n) : '', t = age >= 16 && dark(m) && EVIL_T[p] || TEMPER[p] || ''; if (!p) return f; if (!f) return age < 13 && t !== '미소' || t === '온화' && age < 40 ? '' : t; return KIND.test(f) && f !== '능청' && /^(냉|뚝뚝)$/.test(p) || STERN.test(f) && /^(다정|수다)$/.test(p) && !dark(m) ? '' : f; };
X.base = m => { if (m.me || m.thing || m.beast || m.fauna) return ''; if (m.who && V4.strife && typeof Game !== 'undefined' && Game.P && V4.strife.cold(Game.P, m.who)) return '굳음'; /* 서먹한 동안 */ const k = m.id + '|' + m.k + '|' + (m.who ? m.who.id : ''); if (m.mood0 == null || m.moodK !== k) { m.moodK = k; m.mood0 = settle(m); } return m.mood0; };
X.get = (m, yaw, px, step, rank) => { const C = V4.cast, far = px < 70 /* 멀리서는 점눈도 겨우 보인다 */, b0 = far ? '' : X.base(m), b = b0 ? C.mood(m.k, b0) : m.k, n0 = far ? '' : X.of(m), n = n0 && /그늘$|^(지침|병색|음침)$/.test(b0) ? n0 + '그늘' : n0, k = n ? C.mood(m.k, n) : b; if (k !== b) { const s = C.now(k, yaw, px, step); if (s) return s; C.get(k, yaw, px, step, 0); } return C.get(b, yaw, px, step, rank); };
})(typeof window !== 'undefined' ? window : globalThis);
