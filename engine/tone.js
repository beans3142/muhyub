// 이야기의 결(2026-12-07, 점검표 T61, docs/p7-events.md 「결」 절). 처절·아름다움·잔혹·훈훈·해학·긴장·담담.
// 1) 사건마다 결을 붙인다: 낱말(본문·제목·선택지·결과 글)과 효과(죽음·중상·정·은인)로 점수를 매겨 가장 큰 것, 아무것도 없으면 담담.
//    손으로 고친 것(data/tonebook.js G.TONE_FIX)과 데이터에 적은 t.tone이 먼저다.
// 2) 분포를 잰다: TONE.dist()(사건 틀 전체), P.toneN(한 생에 실제로 겪은 결).
// 3) 한 생에서 결이 고르게 나오게 뽑기 가중: 이미 많이 겪은 결은 덜, 못 겪은 결은 더(×0.6~×1.7). 결이 열 번 넘게 쌓인 뒤부터.
// 연결: life.js tplWeight(TONE.mul), LIFE.onTpl(TONE.note). 처지 장면(engine/standing.js)도 같은 장부를 쓴다.
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const TONE = LIFE.TONE = {};
const TONES = ['처절', '아름다움', '잔혹', '훈훈', '해학', '긴장', '담담'];
TONE.TONES = TONES;
// 낱말 규칙. 같은 낱말이 두 결에 걸리면 둘 다 점수를 받는다
const RULE = {
  잔혹: /목을 베|목이 잘|목을 쳐|몰살|도륙|난도질|고문|산 채로|불태워|불에 태|시신|시체|핏물|살점|눈알|사지를|배를 갈|생매장|학살|씨를 말|목을 매|매질|짓밟|팔을 자르|혀를 자르|인신매매|팔려 가|피바다|피범벅|잔인|잔혹|참혹|처참/g,
  처절: /피투성이|마지막|숨을 거두|숨이 끊|임종|유언|원수|복수|통곡|오열|목숨을 걸|홀로 남|죽어 가|피를 토|최후|순절|희생|멸문|무너졌|지키다 죽|대신 죽|끝내 돌아오지|가슴이 찢|피눈물|한이 맺|원한|사지에|결사|동귀어진|목숨을 바/g,
  아름다움: /달빛|달이 뜨|보름달|꽃잎|꽃이|매화|벚꽃|복사꽃|단풍|첫눈|함박눈이 소복|노을|피리|거문고|퉁소|연등|별빛|은하수|안개|물안개|호수|반딧불|봄비|비 갠|정인|연모|시를 읊|그림을 그|향기|버들|달 아래|강물에 비친|아름다/g,
  훈훈: /고맙|웃었|웃으며|미소|따뜻|떡을|밥을 사|밥 한 끼|나눠 먹|나누어|도와주|돕겠|은혜|감사|품에 안|업어|덕분|정이 들|손을 잡|반겨|다독|위로|감싸|챙겨|국밥|찐빵|아이들이 웃|꿀물/g,
  해학: /허풍|주정|술주정|망신|엉덩|닭|돼지|강아지|꽁무니|배탈|코를 골|딸꾹|헛웃음|우스꽝|웃음바다|낄낄|껄껄|머쓱|뒷간|엿장수|엿을|수염을 그슬|넘어졌|자빠|씩씩대|투덜|능청|너스레|장난|골탕/g,
  긴장: /음모|밀서|첩자|함정|매복|배신|밀고|추격|쫓기|쫓는|숨어|몰래|비밀|암살|자객|살수|독을|독이|정체|의심|수상|낌새|노린다|노리는|협박|덫/g,
};
const ORDER = ['잔혹', '처절', '아름다움', '해학', '훈훈', '긴장'];
// 본문(제목·도입)은 두 번 센다: 사건의 결은 무엇이 벌어지는가에서 먼저 나온다
function textOf(t) {
  const parts = [t.n, t.s, t.n, t.s];
  for (const c of t.ch || []) { parts.push(c.t); const r = c.r || {}; for (const k of ['ok', 'bad']) { const v = r[k]; if (typeof v === 'string') parts.push(v); else if (v && v.t) parts.push(v.t); else if (Array.isArray(v)) for (const x of v) parts.push(typeof x === 'string' ? x : x && x.t); } }
  return parts.filter(Boolean).join(' ');
}
function fxOf(t) { return (t.ch || []).flatMap(c => [].concat(c.ok || [], c.bad || [], c.crit || [], c.fum || [])).map(String); }
// 결 점수. 효과도 한몫: 죽음·위중은 처절, 정·벗·은인은 훈훈
TONE.score = function (t) {
  const x = textOf(t), sc = {};
  for (const k of ORDER) sc[k] = (x.match(RULE[k]) || []).length;
  const fx = fxOf(t);
  if (fx.some(e => /^death:|^hurt:위중/.test(e))) sc.처절 += 1;
  if (fx.filter(e => /^bond\+|^rel:(벗|은인|은혜 입은 이|의형제|정인)/.test(e)).length >= 2) sc.훈훈 += 1;
  if (fx.some(e => /^infamy\+/.test(e)) && sc.잔혹) sc.잔혹 += 1;
  return sc;
};
TONE.classify = function (t) {
  const sc = TONE.score(t); let best = '담담', v = 0;
  for (const k of ORDER) if (sc[k] > v) { v = sc[k]; best = k; }
  // 낱말 하나만 스친 것으로는 결을 붙이지 않는다(본문에 한 번 = 2점, 선택지·결과에 한 번 = 1점). 긴장은 흔한 말이 많아 3점부터
  if (v < (best === '긴장' ? 3 : 2)) best = '담담';
  return best;
};
TONE.of = function (t) {
  if (!t) return '담담';
  if (t._tone) return t._tone;
  const fix = (G.TONE_FIX || {})[t.id];
  return (t._tone = fix || t.tone || TONE.classify(t));
};
// 사건 틀 전체의 분포(기본 몫). 처음 부를 때 한 번 센다
TONE.dist = function () {
  if (TONE._dist) return TONE._dist;
  const n = {}; let tot = 0;
  for (const k of TONES) n[k] = 0;
  for (const t of LIFE.TPL || []) { n[TONE.of(t)]++; tot++; }
  const share = {}; for (const k of TONES) share[k] = tot ? n[k] / tot : 1 / TONES.length;
  return (TONE._dist = { n, tot, share });
};
// 바라는 몫: 기본 몫과 고른 몫(1/7)의 반반. 담담은 세 할로 묶는다(사건 틀의 일곱 할이 담담이라 그대로 두면 한 생의 네 할을 넘었다)
TONE.target = function () {
  if (TONE._tg) return TONE._tg;
  const d = TONE.dist().share, tg = {}, even = 1 / TONES.length;
  const flat = Math.min(d.담담, 0.3), rest = 1 - flat; let sum = 0;
  for (const k of TONES) if (k !== '담담') { tg[k] = 0.5 * d[k] + 0.5 * rest / (TONES.length - 1); sum += tg[k]; }
  for (const k of TONES) if (k !== '담담') tg[k] = tg[k] / sum * rest;
  tg.담담 = flat; void even;
  return (TONE._tg = tg);
};
// 한 생 장부
TONE.note = function (P, tone) { if (!tone) return; const n = P.toneN || (P.toneN = {}); n[tone] = (n[tone] || 0) + 1; };
TONE.mulTone = function (P, tone) {
  const n = P.toneN; if (!n || !tone) return 1;
  let tot = 0; for (const k in n) tot += n[k];
  if (tot < 10) return 1;
  const share = (n[tone] || 0) / tot, tg = TONE.target()[tone] || 0.1;
  return Math.max(0.6, Math.min(1.7, Math.sqrt((tg + 0.01) / (share + 0.01))));
};
TONE.mul = (P, t) => TONE.mulTone(P, TONE.of(t));
// 사건을 겪을 때 장부에 적는다
const prev = LIFE.onTpl;
LIFE.onTpl = function (P, t) { if (t) TONE.note(P, TONE.of(t)); if (prev) return prev(P, t); };
})(typeof window !== 'undefined' ? window : globalThis);
