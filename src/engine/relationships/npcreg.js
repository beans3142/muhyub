// 해체로 적은 말(src/data/dialogue/say/*.js)을 그 사이의 말씨로 바꾼다. 공용 변환(LIFE.SP.fit)은 옛 말투로 적힌 글을 위한 것이라 해체의 짧은 끝(「가져가.」 「두 마리야.」)을 놓친다.
// 높이는 사이: 해요체를 바탕으로, 아랫사람이면 지난 일과 이름씨 끝만 합쇼체 / 하게 하는 사이: 부르는 말만 「자네」로 바꾸고 해체 그대로 / 해라 하는 어른: 해라체 / 하오 하는 사이: 공용 변환, 안 바뀐 끝이 남으면 그 토막을 쓰지 않는다
(function (G) {
'use strict';
const L = G.LIFE, NR = L.NR = {}, SP = () => L.SP;
const T = ch => { const k = ch.charCodeAt(0) - 0xac00; return k >= 0 && k < 11172 ? k % 28 : -1; }, last = w => w[w.length - 1], bat = w => T(last(w)) > 0;
// 임자말 없이 쓰이면 시키는 말
const IMP = { 마: '마세요', 봐: '보세요', 줘: '주세요', 앉아: '앉으세요', 먹어: '드세요', 마셔: '드세요', 일어나: '일어나세요', 기다려: '기다리세요', 말해: '말하세요', 가져: '가지세요', 누워: '누우세요', 조심해: '조심하세요', 가져가: '가져가세요', 믿어: '믿으세요', 웃어: '웃으세요', 놔둬: '놔두세요', 축하해: '축하해요', 돌아가: '돌아가세요' };
const IMPD = { 마: '마라', 봐: '봐라', 줘: '다오', 앉아: '앉아라', 먹어: '먹어라', 마셔: '마셔라', 일어나: '일어나라', 기다려: '기다려라', 말해: '말해라', 가져: '가져라', 누워: '누워라', 조심해: '조심해라', 가져가: '가져가라', 믿어: '믿어라', 웃어: '웃어라', 놔둬: '놔둬라', 돌아가: '돌아가라' };
// 공용 풀이가 놓치는 해체 풀이말
const V = new Set('가 와 자 져 새 커 내 차 뛰어 보내 도망가 지내 개 사 대 싸 혼나 숨차 나 떠나 써 돼 안돼 그래 좋아 해 비싸 짜 세 매 빼 깨 캐 해내 끝나 만나 화나 겁나 놀라 모자라 자라 다 쳐 켜 펴 서 어때 이래 저래 시끄러워 떠 꺼 바빠 아파 고파 배고파 슬퍼 예뻐 나빠 기뻐 비쳐 버텨 걸려 덤벼 마려워 돌아와 나와 나가 들어가 지나가 올라가 내려가 걸어가 따라가 따라와 찾아와 데려와 가져와 돌려보내 드러내 데어 데여 베 쪄 메 매여 무서워 더워 추워 매워 가려워 고마워 미안해 이뻐 붙어 튀어 삐져 건너 놔 둬 뒀어 봐줘 어울려 틀려 달라 몰라 골라 말라 빨라 불러 흘러 굴러 눌러 질러 돌아누워 아쉬워 부끄러워 귀찮아 괜찮아 많아 않아 싫어 있어 없어 같아 맞아 알아 남아 놓아 낮아 작아 높아 깊어 넓어 짧어 짧아 길어 멀어 울어 풀어 물어 걸어 열어 들어 늘어 줄어 불어 떨어 얼어 벌어 덜어 털어 갈아 팔아 살아 날아 돌아 말아 막아 녹아 박아 죽어 먹어 식어 썩어 익어 읽어 늙어 긁어 묶어 닦아 볶아 꺾어 겪어 섞어 싸워 배워 세워 재워 채워 태워 지워 비워 키워 피워 외워 메워 누워 구워 주워 도와 고와 가까워 가벼워 무거워 어려워 쉬워 뜨거워 차가워 반가워 못써 껴 비어 넘어가 비켜 이겨 넘겨 숨겨 챙겨 맡겨 옮겨 남겨 웃겨 당겨 즐겨 아껴 느껴 골 벌려 기억나 잘해 못해 잘라 갈라 올라 펴져 터져 빠져 꺼져 달려 그려 가려 흐려 느려 여려 때려 노려 뿌려 버려 내려 올려 살려 날려 놀려 물려 빌려 밀려 풀려 졸려 어지러워 시커메 쬐어 나아 혼내 바뀌어 꿔 오래가 가져가 조심해'.split(' '));
const REST = /^(?:그래|아이고|이야|아야|으악|하하|에취|이런|흥|짹|짹짹|메롱|와|와아아아|아|어이쿠|자|잠깐|잠깐만|퉤|히힝|까치|옳지|그렇지)$/;
const TAIL = /(?:고|는데|은데|던데|인데|한데|건데|텐데|데|니까|서|려고|거든|라고|다고|냐고|자고|면서|지만|든지|거나|도록|느라|러|걸|면|잖아|네|지|게|래|대|까|더라고|며|는지|은지|나|거늘|ㄹ지|을지|인지|니)$/;
const parts = s => s.match(/[^.?!…]*[.?!…~]+['」]?\s*|[^.?!…]+$/g) || [s];
const each = (s, f) => parts(s).map(p => { const m = p.match(/^([\s\S]*?)([^\s.?!…~,'‘]+)(['」]?[.?!…~]*['」]?\s*)$/); if (!m) return p; const r = f(m[2], m[1], /\?/.test(m[3]), m[3]); return r == null ? p : m[1] + r + m[3]; }).join('');
// 말하는 이가 저 자신이나 남의 일을 말하는 마디인가(시키는 말이 아니다)
const TELL = /(?:^|[\s,])(?:나|나는|난|내가|나도|우리|우리는|우리가|사람들이|다들|누가|아무도|안|못|잘|왜|어디|언제|뭘|뭐|매일|늘|자꾸|그래서)(?=\s)|[가-힣](?:이|가)\s+(?:\S+\s+)?$/;
const verb = w => { if (V.has(w)) return true; const a = SP().parse(w, false); return !!(a && !a.cop && a.reg === 'hae' && a.bare); };
function yo(s, o = {}) { // 해요체
  return each(s, (w, head, q) => {
    const alone = !head.replace(/[\s,]/g, ''); if (w === '모자라') return '모자라요'; if (w === '봐' && /[까나]\s*$/.test(head)) return '봐요'; if (w === '달라' && /[이가는과와]\s*$/.test(head)) return '달라요'; if (/는구나$/.test(w)) return w.slice(0, -3) + '네요';
    if (alone && /^(응|어|그래)$/.test(w)) return '네'; if (alone && w === '아니') return '아니요'; if (alone && REST.test(w)) return null;
    if (IMP[w] && !q && !TELL.test(head)) return IMP[w]; if (w === '마') return '마세요';
    if (/아니야$/.test(w)) return w.slice(0, -1) + '에요'; if (w === '나야') return o.humble ? '저예요' : '나예요'; if (/잖아$/.test(w)) return w + '요';
    if (/이야$/.test(w) && w.length > 2 && bat(w.slice(0, -2))) return w.slice(0, -1) + '에요'; if (/야$/.test(w) && w.length > 1) return w.slice(0, -1) + (bat(w.slice(0, -1)) ? '이에요' : '예요');
    if (/더라$/.test(w)) return w + '고요'; if (/(?:로)?구나$/.test(w)) return w.replace(/(?:로)?구나$/, '네요'); if (/(?:로)?군$/.test(w) && w.length > 1) return w + '요';
    if (w === '자' && !alone) return '자요';
    const a = SP().parse(w, q, (head.match(/(\S+)\s*$/) || [])[1]);
    if (a && a.mood === 'prop') return SP().inf(a.stem) + '요'; // 하자 → 해요
    if (a && a.reg === 'haera') { const r = SP().render(a, 'haeyo'); if (r) return r; }
    if (verb(w) || TAIL.test(w) && w.length > 1 && !/^(?:거나|언제나|누나|하나|혼자서|어머니|할머니|바다|아래|노래|빨래|고래|모래|파도|가게|무지|휴지|강아지|송아지|망아지|바가지|여러|가지|거지|돼지|아버지|할아버지|순대|까|제자리|집게|지게|번개|안개|무게|동네|그네|미꾸라지|모레|그제서|이제서)$/.test(w)) return w + '요';
    return null;
  }).replace(/지요\?/g, '죠?');
}
function sida(s) { return each(s, (w, h, q) => { let m; if (/(?:^|\s)왜\s*$/.test(h)) q = true; if (/^(?:누구|뭐|어디)(?:예요|이에요)$/.test(w)) return q ? w.replace(/(?:예요|이에요)$/, '입니까') : null; if ((m = w.match(/^(.*[가-힣])어요$/)) && (T(last(m[1])) === 20 || /없$/.test(m[1]))) return m[1] + (q ? '습니까' : '습니다'); if (/아니에요$/.test(w)) return w.slice(0, -3) + (q ? '닙니까' : '닙니다'); if ((m = w.match(/^(.+[^니])(?:이에요|예요)$/))) return m[1] + (q ? '입니까' : '입니다'); if (/세요$/.test(w) && !q) return w.slice(0, -2) + '십시오'; return null; }); }
const RAW = { 불려: '불려라', 두드려: '두드려라', 축하해: '축하한다', 웃겨: '웃기다', 괜찮아: '괜찮다', 비싸: '비싸다', 아파: '아프다', 좋아해: '좋아한다', 고마워: '고맙다', 미안해: '미안하다', 무서워: '무섭다', 추워: '춥다' };
function ra(s) { // 해라체
  return each(s, (w, head, q, end) => {
    if (/!/.test(end) && /(?:^|\s)(?:어떤|몇이서|무슨|누가|얼마나|왜|어디) [^,]*$/.test(head)) q = true; /* 「어떤 놈이야!」는 물음이다 */ if (w === '있어' && !q && /(?:서|앉아|누워|가만히|가만|엎드려)\s*$/.test(head) && !/(?:누가|[가-힣][이가])\s/.test(head)) return '있어라';
    const alone = !head.replace(/[\s,]/g, ''); if (alone && REST.test(w)) return null; if (alone && /^(응|어)$/.test(w)) return '오냐';
    if (w === '줘' && /(?:남|한테|에게)\s*$/.test(head)) return '줘라'; if (IMPD[w] && !q && !TELL.test(head)) return IMPD[w]; if (w === '마') return '마라'; if (!q && RAW[w]) return RAW[w]; if (w === '돼' && !q && /면\s*$/.test(head)) return '된다'; if (w === '거야') return q ? '거냐' : '거다'; if (/^(?:뭐|누구|어디|언제)야$/.test(w)) return w.slice(0, -1) + '냐'; if (/아니야$/.test(w) && !/[할볼갈될] 거\s*$/.test(head)) return w.slice(0, -1) + (q ? '냐' : '다'); if (/아니야$/.test(w)) return null;
    const a = SP().parse(w, q, (head.match(/(\S+)\s*$/) || [])[1]);
    const ask = q || /어디\s*$|왜 |뭘 |누가 /.test(head) && /있어|없어/.test(w);
    // 뜻이 하나뿐인 끝만 바꾼다(지난 일·있다/없다·겠·이름씨·다짐·물음). 시키는 말인지 알 수 없는 끝은 해체로 둔다. 어른은 두 말씨를 섞어 쓴다
    if (a && a.reg === 'hae' && (a.cop || a.mood === 'prom' || q && a.mood === 'q' || a.bare && (T(last(a.stem)) === 20 || /없$/.test(a.stem)))) return SP().render(ask ? Object.assign({}, a, { mood: 'q' }) : a, 'haera') || null;
    if (/이야$/.test(w) && w.length > 2 && bat(w.slice(0, -2))) return w.slice(0, -1) + (q ? '냐' : '다'); if (/야$/.test(w) && w.length > 1) return w.slice(0, -1) + (bat(w.slice(0, -1)) ? '이' : '') + (q ? '냐' : '다');
    return null;
  });
}
// 바꾼 뒤에도 해체로 남은 마디. 높이는 사이와 하오 하는 사이에서는 하나라도 있으면 그 토막을 쓰지 않는다
NR.left = (s, reg) => { const out = []; each(s, (w, h, q) => { const alone = !h.replace(/[\s,]/g, ''); if (alone && REST.test(w)) return null; if (/사람아$|(?:^|\s)야$/.test(w) || w !== '마' && /[가-힣]야$/.test(w) || w === '마' || verb(w) && !/^(?:다|대|내|나|새|개|차|세|매|자|서)$/.test(w)) out.push(w); else if (/^(?:가|와|져|커|사|싸)$/.test(w)) out.push(w); return null; }); if (/(?:^|[\s"'(…,])(?:너|네|넌|널)(?:는|가|를|도|만|한테|랑|보다|처럼)?(?=[\s.,?!…]|$)/.test(s) && !/(?:^|[.?!…]\s*)네[.,?!…]|네 (?:번|가지|마디|살|명|해|개|끼|푼|군데)/.test(s)) out.push('너'); return out; };
NR.yo = yo; NR.ra = ra; NR.sida = sida;
// 하오체에서 앞말을 보아야 뜻이 갈리는 짧은 끝: 시키는 말(「얼른 갔다 와.」)이면 시오, 제 일이면 오
const HAO1 = { 와: ['오시오', '온다오'], 가: ['가시오', '간다오'], 걸어가: ['걸어가시오', ''], 가져가: ['가져가시오', ''], 사: ['사시오', ''], 펴: ['펴시오', ''], 앞장서: ['앞장서시오', ''], 나아: ['나으시오', '낫소'], 끝나: ['', '끝난다오'], 뛰어: ['', '뛴다오'], 져: ['', '지오'] };
const HAO = (w, h) => { const x = HAO1[w]; if (!x) return ''; if (/(?:^|\s)안\s*$/.test(h)) return w === '와' ? '오지 않소' : w === '져' ? '지지 않소' : ''; return !x[1] || x[0] && /(?:전에|에|보러|갔다|주고|얼른|빨리|나서|같이|그냥)\s*$/.test(h) && !/(?:내가|나는|저는)\s/.test(h) ? x[0] : /(?:가|이|나는|내가|면|번)\s/.test(h) ? x[1] : ''; };
NR.fit = function (t, reg, o) { // 못 바꾸면 null
  if (reg !== 'hae' && reg !== 'hage') t = t.replace(/있어, 없어\?/g, { haera: '있느냐, 없느냐?', haeyo: '있어요, 없어요?', hapsyo: '있습니까, 없습니까\u0003', hao: '있소, 없소?' }[reg] || '$&');
  if (reg === 'hae') return t; /* 해체로 적은 글이다 */ if (reg === 'haera') return ra(t.replace(/기억나\?/g, '기억나느냐?').replace(/ 그래\?/g, ' 그러냐?')); if (reg === 'hage') return t;
  if (reg === 'haeyo' || reg === 'hapsyo') {
    t = t.replace(/(^|[\s…"])([가-힣]+),(?=\s)/g, (m, a, w) => (w === '봐' ? a + '보세요,' : /^(?:그래|몰라|알아|좋아|앉아|자라|됐어|괜찮아|있잖아)$/.test(w) || /[았었였했됐졌겠없]어$/.test(w) ? a + w + '요,' : /^(?:얘야|아니야)$/.test(w) ? (w === '얘야' ? m : a + '아니에요,') : /이야$/.test(w) && w.length > 2 && bat(w.slice(0, -2)) ? a + w.slice(0, -1) + '에요,' : /거야$/.test(w) ? a + w.slice(0, -1) + '예요,' : m));
    let s = yo(t, o); if (o.humble) s = s.replace(/((?:화가|큰일|소리가|병이|겁이|맛이|땀이?|불이|안|혼) )나는/g, '$1\u0002').replace(/(^|[\s"'(…,])내가(?=[\s.,?!…]|$)/g, '$1제가').replace(/(^|[\s"'(…,])나(는|도|를|한테|만|랑|보다|부터|처럼|보고)?(?=[\s.,?!…]|$)/g, '$1저$2').replace(/(^|[\s"'(…,])내(?= [가-힣])/g, '$1제').replace(/(^|\s)내(것|거)/g, '$1제 $2').replace(/\u0002/g, '나는');
    if (reg === 'hapsyo') s = sida(s); s = s.replace(/요?\u0003/g, '?').replace(/(^|[.?!…] )자\.(?= |$)/g, '$1주무세요.').replace(/봐 보세요/g, '보세요'); return NR.left(s, reg).length ? null : s;
  }
  let s = each(t, (w, h, q) => (w === '마' ? '마시오' : (/^(?:옮겨|졸아)$/.test(w) || w === '들어' && /(?:^|\s)(?:내 말|끝까지|얘기부터|말고)\s*$/.test(h) || w === '앉아' && !/와서\s*$/.test(h)) && !q ? { 옮겨: '옮기시오', 들어: '들으시오', 졸아: '존다오', 앉아: '앉으시오' }[w] : !q && HAO(w, h) ? HAO(w, h) : w === '나와' ? '나온다오' : w === '앞장서' ? '앞장서시오' : w === '누워' ? '누우시오' : w === '할래' && q ? '하겠소' : /(?:했|있)지$/.test(w) && q ? w.slice(0, -1) + '잖소' : w === '모자라' ? '모자라오' : w === '자' && !h.trim() ? '주무시오' : w === '좋아' ? '좋소' : w === '기억나' ? '기억나오' : w === '그래' && h.trim() ? '그렇소' : /[^니]야$/.test(w) && w.length > 1 && !/사람아|이야$/.test(w) ? w.slice(0, -1) + (bat(w.slice(0, -1)) ? '이오' : '요') : null));
  s = s.replace(/축하해/g, '축하하오').replace(/([가-힣]*[가-힣])대(?=[.!]|$)/g, (m, x) => (/(?:^|\s)(?:세|그|군|침|시|상|절|기)$/.test(x) ? m : x + '다오')); // 들은 말: 「없대」는 「없다오」
  s = SP().fit(s.replace(/네 (?=번|가지|마디|살|명|해|개|끼|푼|군데)/g, '\u0001').replace(/까지(?=[.?!…])/g, '까\u0004'), 'hao', o).replace(/\u0001/g, '네 ').replace(/\u0004/g, '지').replace(/까오(?=[.?!…])/g, '까지요').replace(/(데|까|거든|고|서|며)요(?=[.?!…])/g, '$1').replace(/됐다, /g, '됐소, ');
  return NR.left(s, reg).length || /기억소|(?:왔|갔|했|뒀)더구려/.test(s) ? null : s;
};
})(typeof window !== 'undefined' ? window : globalThis);
