// 25단계: 싸움을 장면으로. 버튼 한 번에 결과가 쏟아지지 않고, 대치 → 교전(난전) → 전환점 → 끝과 그 뒤로 나누어
// 장면마다 상황을 읽고 그에 맞는 선택을 한다. 판정의 바탕은 그대로(무위·승산)이고, 선택이 흐름(기세)을 바꿔 마지막 판정에 실린다.
// 자동 진행·헤드리스는 예전처럼 한 번에 끝난다. 싸우는 도중의 깨달음은 묘리(P.myori)로 남아 무위에 실린다.
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const I = () => LIFE._in;
const jo0 = (w, a, b) => { const c = (w || '').charCodeAt((w || '').length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 && !(a === '으로' && c % 28 === 8) ? a : b) /* ㄹ 받침 뒤는 「로」 */; }, ga0 = w => jo0(w, '이', '가'), ul0 = w => jo0(w, '을', '를'); // 병기 낱말에 붙는 조사
const SC = LIFE.SC = {};

// ---------- 묘리 ----------
// 쾌(빠름)·중(무거움)·변(변화)·수(지킴)·검로(읽기). 단계마다 무위 +4%(합쳐 최대 +40%)
function jo(w, a, b) { const c = (w || '').charCodeAt((w || '').length - 1) - 0xAC00; return w + (c >= 0 && c < 11172 && c % 28 && !(a === '으로' && c % 28 === 8) ? a : b) /* ㄹ 받침 뒤는 「로」 */; }
const MYORI = { 쾌: '쾌(快)', 중: '중(重)', 변: '변(變)', 수: '수(守)', 독: '수읽기' };
// 2026-12-03 사용자: "쾌의 묘리가 깊어졌다" 같은 뜬 말 대신, 이 싸움의 무엇이 무엇을 바꿨는지 쓴다.
// 깨친 것은 P.myoriWhy에 남아 다음 싸움 첫머리에서 기세(m)를 조금 앞세운다
const MYORI_LINE = {
  쾌: (nm, art, lose, t) => lose ? `${nm}의 칼끝이 내 옷깃을 베고 지나갔다. 내 ${t}이 반 박자 늦은 까닭은 팔꿈치가 먼저 움직였기 때문이었다. 「${art}」의 첫 수를 손목부터 내자 다음 합에서는 내 ${t}이 먼저 닿았다.` : `${jo(nm, '이', '가')} 숨을 고르는 틈에 「${art}」의 첫 수를 손목부터 냈다. 팔꿈치를 기다리지 않은 ${t}이 한 박자 먼저 닿았다.`,
  중: (nm, art, lose, t) => lose ? `${nm}의 칼을 세 번 받고 세 번 밀렸다. 네 번째에는 받지 않고 칼날 위를 내리눌렀다. ${nm}의 손목이 꺾였다. 「${art}」의 힘은 휘두를 때가 아니라 누를 때 실린다.` : `「${art}」${jo(art, '을', '를').slice(art.length)} 휘두르지 않고 ${nm}의 칼 위에 얹어 눌렀다. 힘을 한 점에 모으자 상대의 자세가 통째로 주저앉았다.`,
  변: (nm, art, lose, t) => lose ? `같은 초식을 두 번 쓰자 ${jo(nm, '이', '가')} 읽고 들어왔다. 세 번째에 「${art}」의 끝을 비틀어 다른 길로 보냈다. ${jo(nm, '이', '가')} 헛칼을 쳤다. 초식은 끝을 정하지 않을 때 산다.` : `「${art}」의 같은 첫 수로 시작해 세 번 모두 다른 끝으로 맺었다. ${jo(nm, '은', '는')} 세 번째에야 따라오기를 그만두었다.`,
  수: (nm, art, lose, t) => lose ? `${nm}의 연환이 몰아칠 때 물러서지 않고 ${t}을 반 자만 움직여 받았다. 막은 자리에서 그대로 찔러 들어갔다. 막는 ${t}과 치는 ${t}이 같은 길에 있었다.` : `${nm}의 칼을 한 치도 물러서지 않고 받아 냈다. 받은 자리에서 ${t}을 돌려 그대로 되찔렀다.`,
  독: (nm, art, lose, t, r) => r < 0.5 ? MYORI_READ2(nm, lose) : lose ? `${jo(nm, '은', '는')} 칠 때마다 왼 어깨가 먼저 내려갔다. 맞으면서 그걸 세 번 보았고, 네 번째에는 칼이 올 자리에 내가 먼저 가 있었다.` : `${jo(nm, '은', '는')} 크게 칠 때마다 뒷발 뒤꿈치가 들렸다. 그걸 본 뒤로는 칼이 오기 전에 비켜서 있었다.`,
};
const MYORI_READ2 = (nm, lose) => lose ? `${jo(nm, '은', '는')} 찌르기 전에 꼭 숨을 한 번 들이켰다. 세 번을 그 숨소리에 맞고서야 알아들었다. 네 번째 숨소리가 들리자 몸이 먼저 비켜 있었다.` : `${jo(nm, '은', '는')} 물러설 때마다 칼끝이 먼저 내려갔다. 칼끝이 내려가는 걸 보고 그 자리로 한 걸음 먼저 들어갔다.`;
// 같은 묘리가 한 단 더 깊어질 때: 지난번에 깨친 것에서 한 걸음 더 나간 것을 쓴다
const MYORI_DEEP = {
  쾌: (nm, who, art, t) => `${jo(who, '과', '와')} 싸우며 손목부터 내던 첫 수를, 이번에는 발보다 먼저 냈다. ${jo(nm, '이', '가')} 자세를 잡기도 전에 내 ${t}이 닿아 있었다.`,
  중: (nm, who, art, t) => `${jo(who, '에게', '에게')}서 배운 '누르기'를 이번에는 ${nm}의 첫 수에 썼다. 받기 전에 먼저 얹어 누르자 상대의 둘째 수가 아예 나오지 못했다.`,
  변: (nm, who, art, t) => `${jo(who, '과', '와')}의 싸움에서는 셋째 수에야 끝을 비틀었다. 이번에는 첫 수부터 비틀었다. ${jo(nm, '이', '가')} 첫 합부터 헛칼을 쳤다.`,
  수: (nm, who, art, t) => `반 자만 움직여 받던 ${t}을 이번에는 세 치로 줄였다. ${nm}의 칼이 내 ${t}에 닿는 순간 이미 되돌아가는 길 위에 있었다.`,
  독: (nm, who, art, t) => `${who}의 버릇을 읽던 눈이 이번에는 ${nm}의 첫 수에서 셋째 수까지를 한꺼번에 읽었다. 세 수가 내가 비켜 선 자리를 차례로 지나갔다.`,
};
const MYORI_AGAIN = {
  쾌: (who, art, t) => `${jo(who, '과', '와')} 싸우며 고친 대로, 「${art}」의 첫 수를 손목부터 냈다. 이번에도 내 ${t}이 먼저 닿았다.`,
  중: (who, art, t) => `${who}에게서 배운 대로 받지 않고 눌렀다. 상대의 칼이 아래로 꺾였다.`,
  변: (who, art, t) => [`${jo(who, '과', '와')}의 싸움 뒤로 「${art}」의 끝을 정하지 않는다. 상대가 첫 수를 읽고 들어왔다가 헛칼을 쳤다.`, `「${art}」의 끝을 그때그때 바꾸었다. ${who}에게 배운 버릇이다. 상대의 칼이 내가 없는 자리를 갈랐다.`, `같은 초식을 두 번 같은 데서 끝내지 않았다. 상대가 읽은 자리에는 이미 내가 없었다.`][(String(who).length + String(art).length + (+t || 0)) % 3], /* 시드 재현을 위해 Math.random 대신 */
  수: (who, art, t) => `${jo(who, '과', '와')} 싸우며 익힌 대로 물러서지 않고 반 자만 움직여 받았다. 받은 자리에서 ${t}이 그대로 나갔다.`,
  독: (who, art, t) => `${who}의 버릇을 읽던 눈으로 상대를 보았다. 어깨가, 발이, 다음 수를 먼저 말해 주었다.`,
};
SC.myoriMul = P => { const m = P.myori || {}; const sum = Object.values(m).reduce((a, v) => a + v, 0); return 1 + Math.min(0.4, sum * 0.04); };
/* 단수를 숫자로 쓰지 않는다(숫자 금지 규칙, 2026-12-16 정독: 「(수읽기 1단)」) */
const DAN_W = v => (['', '첫', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열'][v] || '여러') + ' 단';
SC.myoriText = P => Object.entries(P.myori || {}).filter(([, v]) => v > 0).map(([k, v]) => `${MYORI[k]} ${DAN_W(v)}`).join(' · ');
function kindOfArt(P) { const m = I().mainArt(P), k = m ? m.def.k : '권'; return /도|부|봉|퇴/.test(k) ? '중' : /검|암기|지/.test(k) ? '쾌' : /창|편|장/.test(k) ? '변' : '수'; }
// 싸우는 도중의 깨달음: 힘겨울수록, 오성이 높을수록 온다. 경지도 한 걸음 다가온다
function* insightBeat(P, n, hard) {
  const i = I(); const p = (0.05 + 0.1 * Math.max(0, hard)) * (0.6 + P.apt.오성 / 100) * Math.pow(0.85, Object.values(P.myori || {}).reduce((a, v) => a + v, 0));
  if (P.R() >= p) return false;
  const k = P.flags.holdK && P.R() < 0.5 ? P.flags.holdK : P.R() < 0.35 ? '독' : P.R() < 0.6 ? kindOfArt(P) : i.pk(P, ['쾌', '중', '변', '수']); // 붙든 이치(SC.hold) 쪽으로 깨달음이 더 자주 온다
  P.myori = P.myori || {}; P.myori[k] = (P.myori[k] || 0) + 1; P.trigger = Math.max(P.trigger, 1);
  const m0 = i.mainArt(P), art = m0 ? m0.def.n : '맨손 초식', t = LIFE.EG ? LIFE.EG.toolOf(m0 && m0.def.k).t : '칼';
  const prev = (P.myoriWhy || {})[k];
  i.say(P, `${prev && P.myori[k] >= 2 ? MYORI_DEEP[k](n.name, prev.who, art, t) : MYORI_LINE[k](n.name, art, hard > 0, t, P.R())} (${MYORI[k]} ${DAN_W(P.myori[k])}${P.myori[k] >= 3 ? ', 경지의 벽이 한 뼘 가까워졌다' : ''})`, 'big');
  (P.myoriWhy || (P.myoriWhy = {}))[k] = { who: n.name, art, t, y: P.year };
  (P.fxNotes || (P.fxNotes = [])).push({ k: '깨달음', v: `${MYORI[k]}의 묘리`, why: `${jo(n.name, '과', '와')} 싸우다`, good: true });
  return true;
}

// ---------- 붙들 이치를 고른다(T25, 2026-12-08) ----------
// 수련이 정·기·신 가운데 한쪽으로 기울기 시작하면(이류 이상) 한 번, 붙든 이치가 벽에 닿으면(초절정 이상) 한 번 더 묻는다.
// 고른 이치는 그 자리에서 한 단 깊어지고, 그 뒤 싸우다 오는 깨달음이 절반쯤 그쪽으로 온다(insightBeat). 두 번째에는 끝까지 파거나 다른 이치로 옮긴다
const HOLD = {
  쾌: ['빠름을 붙든다', '먼저 닿는 싸움이 늘 것 같다', (art, t) => `그 뒤로 몇 달을 「${art}」의 첫 수만 되풀이했다. 발을 떼기 전에 ${t}이 먼저 나가도록. 장작을 패던 동네 아이가 내 손이 언제 움직였는지 못 보았다고 했다.`],
  중: ['무거움을 붙든다', '받아 내기보다 눌러 이기는 싸움이 늘 것 같다', (art, t) => `그 뒤로 몇 달을 「${art}」의 초식마다 한 번씩 멈춰 섰다. 휘두르지 않고 얹어 누르는 연습이었다. 나무 기둥에 대고 누르기만 했는데 기둥에 ${t} 자국이 파였다.`],
  변: ['변화를 붙든다', '수가 읽히지 않는 싸움이 늘 것 같다', (art, t) => `그 뒤로 몇 달을 「${art}」의 같은 첫 수에서 매번 다른 끝을 냈다. 함께 수련하던 이들이 나와 겨루기를 꺼리기 시작했다. 다음 수를 모르겠다고 했다.`],
  수: ['지킴을 붙든다', '덜 다치고 오래 버티는 싸움이 늘 것 같다', (art, t) => `그 뒤로 몇 달을 제자리에 선 채 받기만 했다. 한 걸음도 물러서지 않고 ${t}을 반 자만 움직였다. 대련에서 맞는 일이 눈에 띄게 줄었다.`],
  독: ['읽기를 붙든다', '처음 보는 상대에게도 덜 당할 것 같다', () => `그 뒤로 몇 달을 대련마다 칼보다 상대의 어깨와 발을 먼저 보았다. 몇 번을 맞고 나서야 보였다. 사람마다 칠 때 먼저 움직이는 곳이 있었다.`],
};
const AX_KIND = { 정: '중', 기: '수', 신: '변' };
SC.hold = function* (P) {
  const i = I(), f = P.flags, N9 = P.walks ? 4 : 3; // 지도 화면의 선택지는 둘 아니면 넷
  if (P.auto || !P.alive || P.age < 15 || P.realm < 2 || !P.arts.length || (P.hurt || 0) >= 2) return false;
  const first = !f.holdK, second = f.holdK && !f.hold2 && P.realm >= 5 && P.year - (f.holdY || 0) >= 5;
  if (!first && !second) return false;
  const tot = Object.values(P.myori || {}).reduce((a, v) => a + v, 0);
  if (first && tot < 1 && (P.real || 0) < 300) return false; // 싸워 본 것이 있어야 붙들 것도 생긴다
  if (P.R() >= 0.5) return false;
  const a = LIFE.EG ? LIFE.EG.axes(P) : { 정: 0, 기: 0, 신: 0 }, top = ['정', '기', '신'].sort((x, y) => a[y] - a[x])[0];
  const m0 = i.mainArt(P), art = m0 ? m0.def.n : '맨손 초식', t = LIFE.EG ? LIFE.EG.toolOf(m0 && m0.def.k).t : '칼';
  let ks, text;
  if (first) {
    ks = [kindOfArt(P), AX_KIND[top], '독'];
    ks = [...new Set(ks)]; for (const x of ['쾌', '변', '수', '중']) if (ks.length < N9 && !ks.includes(x)) ks.push(x);
    const axW = { 정: '몸을 단련하는 쪽', 기: '내공을 쌓는 쪽', 신: '초식의 뜻을 파는 쪽' }[top];
    text = `요즘 수련이 ${axW}으로 기울었다. 「${art}」${jo(art, '을', '를').slice(art.length)} 펼칠 때마다 손에 남는 것이 조금씩 달랐다. 빠르게 닿았던 날, 눌러 이겼던 날, 끝을 바꿔 빠져나간 날, 상대의 버릇을 먼저 본 날. 다 붙들 수는 없다. 하나를 골라 몸에 새겨야 한다.`;
  } else {
    const h = f.holdK;
    ks = [h].concat(['쾌', '중', '변', '수', '독'].filter(x => x !== h && (P.myori || {})[x]).slice(0, 1)); for (const x of ['독', '변', '쾌', '수', '중']) if (ks.length < N9 && !ks.includes(x)) ks.push(x);
    text = `여러 해 ${MYORI[h]}의 이치 하나를 붙들고 왔다. 그 이치가 이제 벽에 닿았다. 같은 자리를 더 파도 손에 잡히는 것이 줄었다. 끝까지 파고들 것인가, 다른 이치에서 길을 찾을 것인가.`;
  }
  const opts = ks.map(k => second && k === f.holdK ? ['붙든 이치를 끝까지 판다', '벽을 뚫으면 크게 깊어질 것 같다. 뚫지 못할 수도 있다', 'fore'] : [HOLD[k][0], HOLD[k][1], 'fore']);
  const c = yield { ask: first ? '붙들 이치' : '이치의 벽', text, options: opts };
  const pick = (opts[c] || opts[0])[0], k = ks[c] != null ? ks[c] : ks[0];
  i.say(P, text, 'big'); i.say(P, `▸ ${pick}`, 'pick');
  P.myori = P.myori || {};
  if (second && k === f.holdK) {
    f.hold2 = 'deep';
    const ok = i.check(P, '이해', 60, LIFE.aptMod(P.apt.오성, 3) + (P.myori[k] || 0) * 3).ok;
    if (ok) { P.myori[k] = (P.myori[k] || 0) + 2; P.trigger = Math.max(P.trigger || 0, 2); i.say(P, `같은 수를 만 번 더 냈다. 어느 날 「${art}」의 초식들이 모두 그 한 이치의 다른 얼굴로 보였다. 벽이 무너진 자리에서 경지의 다음 문이 보였다.`, 'big'); (P.fxNotes || (P.fxNotes = [])).push({ k: '깨달음', v: `${MYORI[k]}의 묘리를 끝까지`, why: '붙든 이치를 놓지 않아', good: true }); }
    else { P.myori[k] = (P.myori[k] || 0) + 1; i.say(P, '같은 수를 만 번 더 냈다. 벽은 끝내 무너지지 않았다. 그래도 손에 남은 것은 있었다. 한 치쯤 더 깊어졌다.', 'muted'); }
  } else {
    if (second) { f.hold2 = 'switch'; i.say(P, `붙들던 이치를 내려놓지는 않았다. 다만 이제 ${MYORI[k]}의 이치 쪽에서 같은 벽을 다시 보았다.`, 'muted'); }
    P.myori[k] = (P.myori[k] || 0) + 1; f.holdK = k; f.holdY = P.year;
    i.say(P, HOLD[k][2](art, t), 'ok');
    (P.fxNotes || (P.fxNotes = [])).push({ k: '수련', v: `${MYORI[k]}의 이치를 붙듦`, why: '수련의 갈림길에서', good: true });
  }
  P.events.push(`${P.age}세에 ${MYORI[k]}의 이치를 ${f.hold2 === 'deep' && second ? '끝까지 팠다' : '붙들었다'}`);
  return true;
};
// ---------- 전투 중 돈오(頓悟) ----------
// 2026-12-03 사용자: "내공이 좀 극적으로 오르거나 (전투중에 깨달음을 얻어서)". 묘리(위)는 작은 깨달음이고, 돈오는 한 생에 한두 번 오는 큰 깨달음이다.
// 계기: 목숨을 건 싸움, 승산이 반 아래로 팽팽하거나 밀릴 때, 특히 사생결단으로 나섰을 때. 판정: 정신력(오성이 돕는다). 오면 싸움이 뒤집히고 경지가 크게 다가온다.
const DONO_WORD = {
  스승: ['"칼은 손으로 쥐는 것이 아니다. 뜻으로 쥐는 것이다."', '"막히거든 버려라. 버린 자리에 길이 난다."', '"초식을 외우지 마라. 초식이 너를 외우게 해라."', '"두려우면 숨을 봐라. 숨이 먼저 무너진다."'],
  부모: ['"사람은 쓰러질 때 앞으로 쓰러져야 한다."', '"끝까지 보거라. 끝을 보는 놈이 산다."', '"겁이 나면 한 걸음만 더 가라. 그다음은 몸이 안다."'],
  나: ['살려고 하면 죽고, 죽으려 하면 산다는 말이 떠올랐다.', '처음 칼을 쥐던 날의 손 떨림이 떠올랐다. 그때도 지금처럼 무서웠다.', '수천 번 되풀이하던 첫 초식이 떠올랐다. 그 단순한 한 수가 모든 초식의 뿌리였다.'],
};
const DONO_SEE = [
  n => `${jo(n.name, '의', '의')} 칼끝이 목젖 한 치 앞까지 들어오는 순간, 세상이 소리를 잃었다.`,
  n => `피가 눈으로 흘러들었다. 반쯤 가려진 눈에 ${jo(n.name, '이', '가')} 내미는 칼의 궤적이 실처럼 가늘게 보였다.`,
  n => `${jo(n.name, '의', '의')} 장력이 가슴을 때렸다. 숨이 끊어질 듯한 찰나, 머릿속이 거짓말처럼 맑아졌다.`,
  n => `무릎이 꺾였다. ${jo(n.name, '이', '가')} 마지막 일격을 위해 기운을 모으는 것이 느리게, 아주 느리게 보였다.`,
];
const DONO_SEE_BEAST = [
  n => `${jo(n.name, '이', '가')} 아가리를 벌리고 덮쳐 오는 순간, 세상이 소리를 잃었다.`,
  n => `피가 눈으로 흘러들었다. 반쯤 가려진 눈에 ${jo(n.name, '의', '의')} 꼬리가 바람을 가르며 날아드는 것이 느리게, 아주 느리게 보였다.`,
  n => `${jo(n.name, '이', '가')} 온몸으로 나를 짓눌렀다. 갈비뼈가 울리는 찰나, 머릿속이 거짓말처럼 맑아졌다.`,
];
const DONO_BREAK = ['단전 깊은 곳에서 막혀 있던 둑이 터졌다. 기운이 혈맥을 거슬러 정수리까지 치솟았다.', '몸 안에서 무언가 깨지는 소리가 났다. 뼈가 아니었다. 오래 막혀 있던 벽이었다.', '손에 쥔 무공이 갑자기 낯설어졌다. 아니, 처음으로 제대로 보였다. 초식과 초식 사이에 숨은 길이 환했다.'];
// 이 싸움에서 돈오가 올 만한가: 자격과 굴림, 마음의 판정까지. 글은 적지 않는다
function donoRoll(P, n, opts, res, p) {
  const i = I();
  if (opts.spar || opts.quiet || P.realm < 1 || P.realm >= 8 || P.age < 14 || !P.arts.length) return false;
  if (!(opts.lethal || opts.saga || n.saga) || p < 0.06 || p > 0.62 || (n.realm || 0) < P.realm) return false;
  const f = P.flags, n0 = f.donoN || 0;
  if (n0 >= 3 || f.donoY === P.year) return false;
  if (opts._donoOpen) opts._donoOpen.ok = true; // 자격은 된다
  const ch = 0.6 * (res === '사생결단' ? 2.5 : res === '동귀어진' ? 3 : 1) * (p < 0.4 ? 1.6 : 1) * ((n.realm || 0) > P.realm ? 1.3 : 1) * Math.pow(0.3, n0);
  if (P.R() >= ch) return false;
  // 벽이 깨지려면 마음이 버텨야 한다. 오성이 높으면 보인 것을 붙잡는다
  const r = i.check(P, '정신력', 60, LIFE.aptMod(P.apt.오성, 2) + (res === '사생결단' || res === '동귀어진' ? 8 : 0));
  return r.ok ? 'yes' : 'miss';
}
// 떠오르는 말: 스승, 부모, 아니면 내 지난 날
function donoMem(P) {
  const i = I(), t = P.bonds.find(b => b.rels.includes('스승')), par = P.bonds.find(b => b.rels.includes('아버지') || b.rels.includes('어머니'));
  return t ? `${t.alive ? '스승' : '세상을 떠난 스승'} ${jo(t.name, '의', '의')} 목소리가 귓가에 울렸다. ${i.pk(P, DONO_WORD.스승)}` : par && P.R() < 0.6 ? `${par.rels.includes('아버지') ? '아버지' : '어머니'}가 하던 말이 떠올랐다. ${i.pk(P, DONO_WORD.부모)}` : i.pk(P, DONO_WORD.나);
}
// 손으로 겨루는 판: 싸움이 열리기 전에 피 흘리는 장면을 세우지 않는다(2026-12-28 사용자: 싸움 진입이 이상하다). 올 만한 싸움인지만 정해 두고, 판에서 정말로 몰렸을 때 터진다
// 굴림이 빗나가도 자격이 되면 판 안에서 버틴 만큼 드물게 온다(slow, docs/phases/p36-duel-affinity.md 9절)
SC.donoReady = (P, n, opts, res, p) => { const open = {}, r = donoRoll(P, n, Object.assign({}, opts, { _donoOpen: open }), res, p); return r === 'yes' ? { line: donoMem(P) } : open.ok ? { line: donoMem(P), slow: true } : false; };
SC.donoAfter = function (P, n) {
  if (!P.alive) return;
  const i = I(), m = i.mainArt(P), f = P.flags; f.donoN = (f.donoN || 0) + 1; f.donoY = P.year;
  i.say(P, `죽음이 코앞이던 그 순간에 본 것이 싸움이 끝난 뒤에도 사라지지 않았다. ${m ? `「${m.def.n}」의` : '몸에 익은'} 초식들이 한 줄기로 이어져 있었다.`, 'big');
  if (LIFE.AG && m) LIFE.AG.giveWk(P, m, '돈오');
  i.surge(P, { prog: 80, enl: 1, qiAdd: (i.REQQI[Math.min(8, P.realm + 1)] || 20) * 0.12 });
  P.events.push(`${P.age}세에 ${jo(n.name, '과', '와')}의 사투 속에서 돈오했다`);
  (P.fxNotes || (P.fxNotes = [])).push({ k: '돈오', v: '경지의 벽이 깨짐', why: `${jo(n.name, '과', '와')} 목숨을 걸고 싸우다`, good: true });
  i.addAch(P, '싸움 속의 돈오');
};
SC.dono = function* (P, n, opts, res, p) {
  const i = I(), f = P.flags, n0 = f.donoN || 0, got = donoRoll(P, n, opts, res, p);
  if (!got) return false;
  if (got === 'miss') { if (!(f.donoMissY > P.year - 5)) { f.donoMissY = P.year; i.say(P, `${jo(n.name, '과', '와')} 칼을 섞던 찰나, 무언가 보일 듯하다가 사라졌다. 손끝에 남은 그 감각이 오래 잊히지 않았다.`, 'muted'); P.trigger = Math.max(P.trigger || 0, 1); } return false; }
  f.donoN = n0 + 1; f.donoY = P.year;
  const why = res === '사생결단' || res === '동귀어진' ? '물러설 길은 이미 스스로 지웠다.' : p < 0.4 ? `${jo(n.name, '은', '는')} 한 수 위였다. 어깨와 옆구리에서 피가 흘렀다.` : '한 치도 물러설 수 없는 싸움이었다.';
  const mem = donoMem(P);
  const m = i.mainArt(P), art = m ? `「${m.def.n}」` : '내 무공';
  const text = [n.beast ? (res === '사생결단' || res === '동귀어진' ? '물러설 길은 이미 스스로 지웠다.' : '짐승의 힘은 사람의 것이 아니었다. 어깨와 옆구리에서 피가 흘렀다.') : why, i.pk(P, n.beast ? DONO_SEE_BEAST : DONO_SEE)(n), mem, i.pk(P, DONO_BREAK)].join(' ');
  i.say(P, text, 'big');
  const A = [[`보인 길을 따라 ${ul0((LIFE.QC ? LIFE.QC.myW(P) : '칼'))} 낸다`, `${art}의 이치가 몸에 새겨질 것 같다`, 'fore'], ['터진 기운을 끝까지 끌어올린다', '내공이 크게 불어날 것 같다. 몸이 버틸지는 모르겠다', 'fore']];
  const a = yield { ask: '돈오', text, who: n, npc: n, options: A };
  const pick = (A[a] || A[0])[0]; i.say(P, `▸ ${pick}`, 'pick');
  if (/길을 따라/.test(pick)) {
    if (LIFE.AG) LIFE.AG.giveWk(P, i.mainArt(P), '돈오');
    i.say(P, `생각하기 전에 ${ga0((LIFE.QC ? LIFE.QC.myW(P) : '칼'))} 나갔다. ${art}의 초식 셋이 한 줄기로 이어지며 ${jo(n.name, '의', '의')} 빈틈으로 흘러들었다. 머리로만 알던 이치가 몸에 새겨졌다.`, 'big');
    i.surge(P, { prog: 80, enl: 1, qiAdd: (i.REQQI[Math.min(8, P.realm + 1)] || 20) * 0.12 });
  } else {
    const ok = i.check(P, '정신력', 60, LIFE.aptMod(P.apt.근골, 3)).ok;
    i.say(P, ok ? `터진 기운을 놓치지 않고 끌어올렸다. 단전이 넓어지며 기운이 강물처럼 차올랐다. ${jo(n.name, '이', '가')} 내 칼에 실린 힘을 받다가 뒷걸음질 쳤다.` : `터진 기운을 끝까지 붙잡았지만 혈맥이 다 받아 내지 못했다. 입가로 피가 흘렀다. 그래도 단전은 전보다 훨씬 깊어졌다.`, ok ? 'big' : 'ng');
    if (!ok) i.hurtMe(P, 1, { kind: '내상', why: '돈오의 기운을 억지로 끌어올려' });
    i.surge(P, { prog: 30, qiAdd: (i.REQQI[Math.min(8, P.realm + 1)] || 20) * (ok ? 0.4 : 0.25) });
  }
  i.say(P, n.beast ? `${jo(n.name, '이', '가')} 낮게 울며 처음으로 몸을 사렸다.` : `${jo(n.name, '이', '가')} 한 걸음 물러섰다. "${i.pk(P, ['너… 방금 그건 뭐냐.', '싸우는 도중에 벽을 넘다니…', '눈빛이 달라졌다. 아까의 그놈이 아니야.'])}"`, 'act');
  P.events.push(`${P.age}세에 ${jo(n.name, '과', '와')}의 사투 속에서 돈오했다`);
  (P.fxNotes || (P.fxNotes = [])).push({ k: '돈오', v: '경지의 벽이 깨짐', why: `${jo(n.name, '과', '와')} 목숨을 걸고 싸우다`, good: true });
  i.addAch(P, '싸움 속의 돈오');
  return true;
};
const aheadUs = (m, us, few) => { const t = us ? ahead(m).replace('내가', '우리가') : ahead(m); return few && m >= 0.5 ? (us ? '머릿수는 적어도 기세는 우리 쪽이다' : '혼자지만 기세는 내 쪽이다') : t; }; /* 머릿수가 적은데 '확실히 앞선다'만 쓰면 모순으로 읽힌다(2026-12-08 QA: '우리 6명, 저쪽 7명. 우리가 확실히 앞선다') */
const ahead = m => m >= 1.5 ? '내가 확실히 앞선다' : m >= 0.5 ? '내가 조금 앞선다' : m > -0.5 ? '아직 어느 쪽으로도 기울지 않았다' : m > -1.5 ? '조금씩 밀린다' : '크게 밀린다';
function trueP(P, n, opts) { const i = I(); if (LIFE.hyeonWall(P, n)) return 0; return i.winP(P, LIFE.wuwei(P) * SC.myoriMul(P) * (LIFE.MAD ? LIFE.MAD.fightMul(P, opts || {}) : 1) * (LIFE.AF ? LIFE.AF.sceneMul(P, n) : 1), i.npcWuwei(n), 1, 1, Math.max(P.realm, n.realm)); } // 광기·입마 배율(engine/cultivation/madness.js)도 장면의 흐름에 싣는다. 마지막 판정은 fight가 다시 곱한다
const roll = (P, p, bonus) => (P.R() < Math.min(0.95, Math.max(0.05, p + bonus)) ? 1 : -1);


// 2026-12-09 QA: 대치 중의 변수(한 싸움에 한 번). 곁에 있는 사람·수하·근처의 인연이 끼어들거나, 상대 쪽 원군이 온다.
//  누가 오는지는 상대의 결(정·사·마, 무리·뒷배)과 내 처지(동행·수하·이 고을에 사는 벗·은인, 이름)가 정한다. 정파 상대는 원군을 부르지 않는다.
function allyNear(P, n) {
  const w = P._withId != null && (P.bonds || []).find(b => b.id === P._withId); if (w) return { who: w, k: 'comp' }; // 대본이 곁에 세운 사람(v2/engine/activities/leadev.js 「함께」)
  const i = I(), c = LIFE.D && LIFE.D.compOf ? LIFE.D.compOf(P) : null;
  if (c && c.id !== n.id) return { who: c, k: 'comp' };
  const b = (P.bonds || []).filter(b => b.id !== P._soloId && b.alive && !b.captive && !b.missing && b.id !== n.id && b.home === P.place && (b.bond || 0) >= 35 && (b.realm || 0) >= Math.max(1, (n.realm || 0) - 1) && (b.rels || []).some(r => /벗|의형제|은인|사형|사저|사제|사매|스승|정인|배우자|수하|제자/.test(r)) && !(b.rels || []).some(r => /원수|악연/.test(r)));
  if (b.length) return { who: i.pk(P, b), k: 'bond' };
  if ((i.myMen(P) || 0) > 0) return { who: null, k: 'men' };
  return null;
}
function foeBacked(P, n) {
  if (n.t === '정' || n.beast || n.saga) return false;
  return !!(n.men || n.backer || n.t === '사' || n.t === '마' || /두목|산적|흑도|살수|자객|마두|사자|추살|채주|수적|왈패|흉적/.test(n.role || ''));
}
function* turnBeat(P, n, opts, m, title) {
  const i = I(); if (opts.spar || opts.quiet || P.age < 14) return { dm: 0 };
  const ally = allyNear(P, n), backed = foeBacked(P, n), side = i.sideOf ? i.sideOf(P) : '중';
  const nm = x => x && x.name ? x.name : '';
  // 1) 내가 밀릴 때 내 편이 끼어든다
  if (m < -0.4 && ally && P.R() < (ally.k === 'comp' ? 0.6 : ally.k === 'bond' ? 0.3 : 0.4)) {
    const w = ally.who;
    if (ally.k === 'men') { i.say(P, i.pk(P, ['밀리는 것을 본 수하들이 함성을 지르며 뛰어들었다. 상대가 칼끝을 돌려야 했다.', '수하 하나가 몸을 던져 상대의 칼을 대신 받았다. 그 틈에 숨을 골랐다.']), 'act'); if (P.R() < 0.3) i.loseMen(P, 1); return { dm: 0.7 }; }
    w.bond = (w.bond || 0) + 3; P._allyBeat = P.year * 12 + (P.month || 0);
    const hurt = P.R() < 0.25 && (w.realm || 0) <= (n.realm || 0);
    i.say(P, `${ally.k === 'comp' ? '곁에 있던' : '소식을 듣고 달려온'} ${i.J(w.name, '이가')} ${i.pk(P, ['내 옆으로 뛰어들어 상대의 칼을 막았다.', '등 뒤를 막아섰다. "혼자 다 하려 들지 마라."', '상대의 옆구리를 찔러 들어갔다. 상대가 물러섰다.'])}${hurt ? ` 그 대신 ${i.J(w.name, '이가')} 팔에 칼을 받았다.` : ''}`, 'ok');
    if (hurt) w.hurtY = P.year;
    return { dm: ally.k === 'comp' ? 0.9 : 0.8 };
  }
  // 2) 사·마 상대가 맞서던 중 정파 협객이 지나다 끼어든다(내가 정파이고 이름이 있을 때)
  if (m < -0.6 && (n.t === '마' || n.t === '사') && side === '정' && i.stageOf(P.fame) >= 1 && P.R() < 0.15) {
    const h = i.makeNpc(P, '지나가던 협객', [0, 1]); i.meet(P, h, '은인');
    i.say(P, `"${i.pk(P, ['마도의 무리가 대낮에 칼을 뽑다니.', '혼자 상대하기엔 버거워 보이는구려.', '그 이름 들은 적 있소. 거들겠소.'])}" 지나가던 ${i.J(h.name, '이가')} 칼을 뽑아 들고 끼어들었다.`, 'ok');
    return { dm: 0.8 };
  }
  // 3) 상대 쪽 원군: 밀리는 사·마·흑도는 패거리를 부른다
  const grudge = (P.bonds || []).find(b => b.alive && !b.captive && b.id !== n.id && b.home === P.place && (b.rels || []).some(r => /원수|악연/.test(r)) && (b.realm || 0) >= P.realm - 1);
  if (m > 0.3 && ((backed && P.R() < 0.3) || (grudge && P.R() < 0.12))) {
    const k = 2 + Math.floor(P.R() * 4), useG = grudge && (!backed || P.R() < 0.4);
    const head = useG ? `구경꾼 틈에서 낯익은 얼굴이 걸어 나왔다. ${(grudge.rels || []).includes('원수') ? '원수' : '악연'} ${i.J(grudge.name, '이가')} ${n.name} 옆에 섰다. "${i.pk(P, ['네가 지치기를 오래 기다렸다.', '혼자 상대하기엔 아깝지.', '빚은 오늘 함께 받아 가마.'])}"` : `${i.pk(P, ['날카로운 휘파람 소리가 났다.', `${i.J(n.name, '이가')} 품에서 호각을 꺼내 불었다.`, '골목 양쪽에서 발소리가 몰려왔다.'])} ${n.name}의 패거리 ${LIFE.menWord(k)}이 뛰어들어 나를 에워쌌다.`;
    const O = [['포위가 닫히기 전에 몸을 뺀다', '틈을 보면 빠져나갈 수 있을 것 같다. 놓치면 등에 칼을 받는다', 'fore'], [`${n.name}부터 쓰러뜨린다`, '우두머리가 쓰러지면 패거리도 흩어질 것 같다', 'fore']];
    if (ally && ally.k !== 'men' && ally.who) O.push([`${ally.who.name}에게 등을 맡긴다`, '둘이면 버틸 만할 것 같다', 'fore']);
    if ((i.myMen(P) || 0) > 0) O.push(['수하들에게 졸개를 맡긴다', '머릿수로 맞설 수 있을 것 같다', 'fore']);
    const c = LIFE.AUTO.delegated(P) ? 1 : yield { ask: title, text: head, who: n, npc: n, options: O, _menu: 1 }; // 칼을 섞는 중의 수 고르기: 대응 층의 공통 수(차 권하기·이름 묻기)를 붙이지 않는다(4차 검수 p16)
    const pc = (O[c] || O[1])[0]; i.say(P, head, 'act'); i.say(P, `▸ ${pc}`, 'pick');
    if (/몸을 뺀다/.test(pc)) { const r = i.check(P, '순발', 50, P.real / 60); if (r.ok) { i.say(P, '좁혀 오는 칼끝 사이로 빠져나왔다. 뒤에서 욕설이 쏟아졌다.', 'muted'); return { flee: true }; } i.say(P, '빠져나가려다 옆구리에 칼을 받았다.', 'ng'); i.hurtMe(P, 1, { kind: '외상', why: `${n.name}의 패거리에게 에워싸여` }); return { dm: -0.8 }; }
    if (/등을 맡긴다/.test(pc)) { ally.who.bond = (ally.who.bond || 0) + 4; i.say(P, `${i.J(ally.who.name, '과와')} 등을 맞댔다. 졸개들이 쉽게 들어오지 못했다.`, 'ok'); return { dm: -0.1 }; }
    if (/수하들에게/.test(pc)) { i.say(P, '수하들이 졸개들을 막아섰다. 다시 둘만 남았다.', 'ok'); if (P.R() < 0.5) i.loseMen(P, 1); return { dm: -0.1 }; }
    const r = i.check(P, '근력', 55, P.real / 60); i.say(P, r.ok ? `졸개들이 다가오기 전에 ${n.name}에게 파고들었다.` : '졸개들의 칼이 사방에서 들어왔다. 막는 데만 힘을 다 썼다.', r.ok ? 'ok' : 'ng');
    return { dm: r.ok ? -0.2 : -0.9 };
  }
  // 4) 정파 상대가 크게 밀리면 손을 거두자고 한다(목숨이 걸린 싸움이 아닐 때)
  return { dm: 0 };
}
// ---------- 지형·난전·협공(2026-12-09 사용자) ----------
// 「싸움 내에서 상황을 좀 크게 다채롭게」: 싸움마다 그 자리의 땅(산길·강가·골목·숲·해·비)이 한 줄로 서고, 한 번은 그 땅을 쓸 수 있다.
// 「단체 싸움에서 이러고 있으면 난전임이 좀 보여야」: 우두머리와 맞서는 동안 둘레의 무리(n.men)가 움직인다. 내 편(동행·이 고을의 인연·수하)이 막아 주거나 밀리고, 졸개가 쓰러지고, 원이 좁혀 온다.
// 「협공 같은 것」: 무리를 거느린 상대는 졸개와 함께 나를 협공한다. 곁에 사람이 있으면 나도 그와 협공하고, 같은 사문 사형제와는 사문의 진(data/arts.js 진법)으로 선다.
SC.stat = { terrain: 0, terrainUse: 0, crowd: 0, foeGang: 0, joint: 0, jointOk: 0, formation: 0, meleeBeat: 0 };
const LONG = /검|도|창|봉|편|부/;
const TERRAIN = [
  { k: '비탈', t: /산|관문/, line: '비탈진 산길이다. 발밑에서 자갈이 구른다.', opt: ['비탈 위쪽을 먼저 잡는다', '위에서 내려치는 쪽이 무게를 얻을 것 같다', '순발'], ok: '한 걸음 먼저 비탈 위로 올라섰다. 올려 쳐야 하는 {foe}의 수가 무거워졌다.', ng: '위쪽으로 오르다 자갈에 발이 미끄러졌다. 무릎이 땅에 닿았다.' },
  { k: '숲', t: /산|새외/, line: '나무 사이가 좁다. 늘어진 가지가 눈앞을 가린다.', opt: ['나무를 방패 삼아 돈다', '나무를 사이에 두면 수가 끊길 것 같다', '유연'], ok: '굵은 나무 둥치를 사이에 두고 돌았다. {foe}의 수가 나무에 박혀 끊겼다.', ng: '나무를 돌다 드러난 뿌리에 발이 걸렸다.' },
  { k: '강가', t: /물|섬|진/, line: '강가의 진흙이 발목까지 빠진다. 발을 떼기가 무겁다.', opt: ['상대를 진흙 깊은 쪽으로 몬다', '발이 묶이면 몸놀림이 굼떠질 것 같다', '지략'], ok: '물러서는 척 {foe}를 물가 쪽으로 끌었다. {foe}의 발이 진흙에 박혔다.', ng: '몰아넣으려다 내 발이 먼저 진흙에 빠졌다.' },
  { k: '골목', t: /성|진/, line: '좁은 골목이다. 양쪽 담이 어깨에 닿을 듯하다.', opt: ['좁은 데로 끌어들인다', '긴 병기는 좁은 데서 마음껏 휘두르지 못할 것 같다', '수읽기'], ok: '골목 안쪽으로 한 발 물러섰다. 크게 휘두른 {foe}의 {ft}이 담벼락에 걸렸다.', ng: '끌어들인 골목에서 오히려 내 등이 담에 막혔다.', need: (me, fl) => !LONG.test(me) && LONG.test(fl) },
  { k: '객잔', t: /성|진/, line: '객잔 안이다. 탁자와 걸상이 발에 걸린다.', opt: ['걸상을 차올려 눈을 가린다', '한 박자를 벌 수 있을 것 같다', '반응'], ok: '발끝으로 걸상을 차올렸다. {foe}가 그것을 쳐내는 사이 품으로 들어갔다.', ng: '차올린 걸상을 {foe}가 피하지도 않고 쪼개 버렸다.' },
  { k: '해', t: null, line: '해가 기운다. 서쪽 하늘이 붉다.', opt: ['해를 등지고 선다', '눈부신 쪽이 한 박자 늦을 것 같다', '수읽기'], ok: '반 바퀴 돌아 해를 등졌다. {foe}가 눈을 찡그렸다.', ng: '해를 등지려 도는 사이 {foe}에게 옆구리를 내주었다.' },
  { k: '비', t: null, line: '빗발이 굵다. 손에 쥔 것이 미끄럽다.', opt: ['미끄러지지 않게 짧게 끊어 친다', '크게 휘두르면 미끄러질 것 같다', '정교'], ok: '크게 휘두르지 않고 짧게 끊어 쳤다. 크게 휘두른 {foe}의 발이 빗물에 미끄러졌다.', ng: '짧게 끊는 사이 빗물에 손이 미끄러졌다.', when: P => [5, 6, 7].includes(P.month) },
  { k: '눈', t: /새외|산/, line: '눈이 발목까지 쌓였다. 숨이 하얗게 흩어진다.', opt: ['눈을 차올려 시야를 가린다', '한순간 눈을 가릴 수 있을 것 같다', '순발'], ok: '발등으로 눈을 차올렸다. 흰 가루 너머로 {foe}의 수가 반 박자 늦었다.', ng: '차올린 눈이 바람에 내 쪽으로 되날아왔다.', when: P => [11, 12, 1, 2].includes(P.month) },
];
const YARD = '사람들이 물러서며 둥글게 자리가 비었다. 숨을 데도 핑계 댈 데도 없다.';
// 싸움 바로 앞 장면이 말한 자리. 객잔 앞에서 불려 나갔는데 산비탈이고, 뜰에서 목검을 받았는데 골목이던 것을 막는다(2026-12-24 docs/design/story/scene-craft.md)
const SPOT = [[/소나무 아래|솔밭/, ['해', '비', '눈']], [/뒷담|담을 넘|지붕/, ['비', '눈']], [/산길|고개|비탈|벼랑|산문 앞|숲/, ['비탈', '숲', '해', '비', '눈']], [/강가|나루|부두|물가|뱃전|개울/, ['강가', '해', '비']], [/골목/, ['골목', '비']], [/객잔 안|주막 안|술청|탁자/, ['객잔']], [/뜰|마당|연무장|장터|저잣거리|비무대|투기장|(?:대|단) 위|(?:문|객잔|집) 앞|들판|길을 막/, ['해', '비', '눈']], [/방 안|대청|동굴|창고|감방|신궁|처소|구덩이/, []]];
function justSeen(P) { const l = LIFE._seenAsk; return l && l.P === P && l.y === P.year && l.m === P.month ? l.t : ''; }
// 물음과 싸움 사이에 적힌 두 줄(「사흘째 밤, 지붕 위에서 기와 밟는 소리가 났다」)도 함께 본다
function ground(P) { const L = P.card && P.card.lines || []; return `${justSeen(P)} ${L.slice(-2).map(x => typeof x.t === 'string' ? x.t.replace(/<[^>]+>/g, ' ') : '').join(' ')}`.replace(/"[^"]*"/g, ''); }
const NIGHT = /한밤|밤중|깊은 밤|[ ]밤[,이에 ]|새벽|횃불|달빛|등불|자정|삼경/;
function spotOf(P) { const t = ground(P), hit = SPOT.filter(([re]) => re.test(t)); return hit.length ? new Set(hit.flatMap(h => h[1])) : null; }
function terrainOf(P, n, opts) {
  if (opts.spar || opts.indoor || n.beast && P.R() < 0.5) return null; // 철창·방 안 싸움에는 하늘도 비탈도 없다(opts.indoor)
  const pl = (G.PLACES2 || {})[P.place] || {}, i = I(), me = (i.mainArt(P) || { def: { k: '권' } }).def.k, fl = n.wk || (n.arts && n.arts[0]) || (/검|도|창|칼/.test(n.role || '') ? '검' : '도');
  const spot = spotOf(P);
  const night = NIGHT.test(ground(P));
  const l = TERRAIN.filter(t => !(night && t.k === '해') && (spot ? spot.has(t.k) : !t.t || t.t.test(pl.t || '')) && (!t.when || t.when(P)) && (!t.need || t.need(me, fl)) && !(t.k === '객잔' && !opts.inn && P._tplAt !== '객잔' && !spot) && !(opts.battle && ['골목', '해'].includes(t.k))); // 객잔은 객잔에서 벌어진 싸움에만(opts.inn). 장터·장원·산채 난전에 '객잔 안이다'가 붙었다. 사문 외원을 지키는 밤 싸움은 골목도 해 질 녘도 아니다(2026-12-13 QA)
  return l.length ? l[Math.floor(P.R() * l.length)] : null;
}
// 곁의 사람이 같은 사문 사형제인가
const FELLOW = /사형|사제|사저|사매|동문|사숙|사백/;
function fellowOf(P, a) { return !!(a && a.who && P.member && (a.who.rels || []).some(r => FELLOW.test(r))); }
// 내 사문의 진: 익힌 것이 있으면 그것, 없으면 사문의 가장 흔한 진법
function sectFormation(P) {
  const i = I(), m = P.member; if (!m) return null;
  const mine = P.arts.find(a => a.def.k === '진법' && !a.lock);
  if (mine) return { n: mine.def.n, s: i.s12(mine) };
  const l = (G.ARTS || []).filter(d => d.k === '진법' && d.f === m.fid).sort((a, b) => i.gIdx(a.def ? a.def.g : a.g) - i.gIdx(b.def ? b.def.g : b.g));
  return l.length ? { n: l[0].n, s: 0 } : null;
}
SC.sectFormation = sectFormation;
const rot = (P, k, l) => l[(P.flags[k] = (P.flags[k] || 0) + 1) % l.length];
// 우두머리와 맞서는 동안 둘레의 무리
function crowdBeat(P, n, m, ally) {
  const i = I(), L = n.name, A = ally && ally.who ? ally.who.name : null;
  let l;
  if (A && m >= 0) l = [`${i.J(A, '이가')} 달려드는 졸개 둘을 막아섰다. 내 등 뒤가 비지 않았다.`, `옆에서 ${i.J(A, '이가')} "왼쪽!" 하고 외쳤다. 고개를 숙이자 몽둥이가 머리 위로 지나갔다.`, `${A}의 손이 내게 달려들던 졸개의 손목을 쳤다. 졸개가 병기를 떨어뜨리고 나뒹굴었다.`];
  else if (A) l = [`${i.J(A, '이가')} 졸개 셋에게 둘러싸였다. 이쪽으로 건너오지 못한다.`, `${A}의 어깨에서 피가 튀었다. 그래도 맡은 자리를 내주지 않았다.`, `${i.J(A, '이가')} 밀려 한 걸음 물러섰다. 그 틈으로 졸개 하나가 내 옆구리를 노리고 들어왔다.`];
  else if (ally && ally.k === 'men') l = m >= 0 ? ['수하들이 졸개들과 뒤엉켰다. 함성과 비명이 한데 섞였다.', `수하 둘이 졸개들을 밀어내 ${i.J(L, '과와')} 나 사이를 비웠다.`] : ['수하 하나가 졸개 둘에게 밀려 쓰러졌다. 다른 하나가 그 자리를 메웠다.', '수하들이 밀린다. 졸개들의 고함이 가까워졌다.'];
  else l = m >= 0.5 ? [`내 발에 걸린 졸개 하나가 나뒹굴더니 일어나지 못했다. 나머지가 한 걸음씩 물러섰다.`, `뒤에서 덤비던 졸개를 돌려차 밀어냈다. 둘러선 원이 넓어졌다.`, `졸개들이 ${L}의 눈치만 본다. 먼저 나서는 자가 없다.`]
    : m <= -0.5 ? [`등 뒤로 졸개들의 숨소리가 가까워졌다. 에워싼 원이 좁아진다.`, `졸개 하나가 뒤에서 몽둥이를 휘둘렀다. 몸을 틀어 피했지만 어깨가 저렸다.`, `${i.J(L, '이가')} 밀리는 나를 보고 웃었다. 졸개들이 한 걸음씩 다가선다.`]
      : [`졸개들이 횃불을 들고 둘러섰다. ${i.J(L, '과와')} 나 사이만 비워 두고 고함을 지른다.`, `졸개 하나가 비켜선 자리로 다른 졸개가 들어찼다. 빈틈이 쉬이 나지 않는다.`, `여기저기서 병기 부딪는 소리가 난다. ${L}의 무리가 사방에서 고함을 지른다.`]; /* 숲·산길 싸움에도 「마을 장정」이 나왔다(2026-12-16 정독) */
  SC.stat.crowd++;
  return rot(P, 'crowdN', l);
}
// 상대 쪽 협공: 우두머리가 졸개들과 한꺼번에 든다
function gangMove(P, n, ally) {
  const i = I(), L = n.name, t = LIFE.QC ? LIFE.QC.tool((n.arts && n.arts[0]) || '도') : ['도', '도기', '도강', '칼'], k = (n.men || 0) >= 12 ? '셋' : '둘';
  const txt = rot(P, 'gangN', [`${i.J(L, '이가')} 턱짓하자 졸개 ${k}이 좌우에서 한꺼번에 들어왔다. 정면에서는 ${L}의 ${i.J(t[3], '이가')} 노린다. 협공이다.`, `졸개 ${k}이 뒤로 돌아 퇴로를 막았다. ${i.J(L, '이가')} 정면에서 들어오는 순간 뒤에서도 병기가 날아들었다. 협공이다.`, `${i.J(L, '이가')} 일부러 크게 물러섰다. 빈 자리로 졸개 ${k}이 한꺼번에 몰려들었다. 협공이다.`]);
  const me = LIFE.QC ? LIFE.QC.tool(i.mainArt(P) && i.mainArt(P).def.k)[3] : '손';
  const A = [
    { n: '등을 담에 붙이고 하나씩 받는다', tip: '한꺼번에 들어오지 못하게 하면 버틸 것 같다', st: '수읽기', dc: 52, up: 0.5, dn: -0.5, ok: `등을 담에 붙였다. 한꺼번에 들어오지 못하게 되자 하나씩 받아 냈다.`, ng: `물러설 담을 찾는 사이 옆구리에 몽둥이가 박혔다.`, hurt: 0.25, qi: 0 },
    { n: '졸개 하나를 붙잡아 앞에 세운다', tip: '우두머리의 수가 멈칫할 것 같다. 힘이 받쳐야 한다', st: '근력', dc: 55, up: 0.8, dn: -0.6, ok: `먼저 닿은 졸개의 멱살을 잡아 돌려세웠다. ${L}의 수가 제 수하 앞에서 멈칫했다.`, ng: `잡은 팔을 뿌리치고 졸개가 빠져나갔다. 그 틈에 ${L}의 수가 들어왔다.`, hurt: 0.3, qi: 0 },
    { n: '가장 엉성한 쪽을 뚫고 빠진다', tip: '포위 밖으로 나가면 다시 하나씩 상대할 수 있을 것 같다', st: '순발', dc: 50, up: 0.4, dn: -0.4, ok: `가장 엉성하게 선 졸개의 무릎을 차고 그 자리로 빠져나왔다. 다시 ${i.J(L, '과와')} 하나 대 하나가 되었다.`, ng: `빠져나가려던 쪽이 제일 단단했다. ${me}이 막혀 되돌아왔다.`, hurt: 0.2, qi: 0 },
  ];
  if (ally && ally.who) A.unshift({ n: `${ally.who.name}에게 등을 맡긴다`, tip: '둘이 등을 맞대면 들어올 데가 반으로 준다', st: '수읽기', dc: 42 - Math.max(-2, Math.min(2, (ally.who.realm || 0) - P.realm)) * 6, up: 0.7, dn: -0.3, ok: `${i.J(ally.who.name, '과와')} 등을 맞댔다. 졸개들이 들어올 자리를 찾지 못하고 맴돌았다.`, ng: `등을 맞대려는 사이 ${i.J(ally.who.name, '이가')} 다른 졸개에게 끌려갔다. 혼자 막아야 했다.`, hurt: 0.15, qi: 0 });
  SC.stat.foeGang++;
  return { mv: { k: '협공', t, nl: LIFE.QC ? LIFE.QC.npcLv(n) : 0, txt }, ans: A };
}
// 내 쪽 협공: 곁의 사람과 둘이서, 같은 사문이면 사문의 진으로
function jointOpt(P, n, ally, used) {
  if (used || !ally || !ally.who || (n.realm || 0) < P.realm) return null;
  const fs = fellowOf(P, ally) ? sectFormation(P) : null, A = ally.who.name, i = I();
  return fs ? [`${I().J(A, '과와')} 「${fs.n}」의 자리로 선다`, `사문에서 함께 익힌 진이다. 앞이 막히면 옆이 열릴 것 같다`, 'fore', { joint: 1, fs }]
    : [`${i.J(A, '과와')} 협공한다`, (ally.who.realm || 0) >= (n.realm || 0) ? '둘이 한꺼번에 들어가면 다 막지 못할 것 같다' : `${i.J(A, '이가')} 정면을 끌어 주면 내가 옆을 칠 수 있을 것 같다`, 'fore', { joint: 1 }];
}
function jointDo(P, n, ally, o) {
  const i = I(), A = ally.who.name, L = n.name, ag = Math.max(-3, Math.min(2, (ally.who.realm || 0) - (n.realm || 0)));
  const bonus = ag * 10 + Math.min(10, (ally.who.bond || 0) / 8) + (o.fs ? 10 + Math.min(10, o.fs.s) : 0) + (LIFE.gapMod ? LIFE.gapMod(P, n, 6) : 0);
  const r = i.check(P, '수읽기', 50, bonus, '싸움 협공');
  SC.stat.joint++; if (o.fs) SC.stat.formation++; if (r.ok) SC.stat.jointOk++;
  ally.who.bond = (ally.who.bond || 0) + 2;
  if (o.fs) i.say(P, r.ok ? rot(P, 'jinN', [`${i.J(A, '과와')} 눈이 마주쳤다. 말없이 「${o.fs.n}」의 자리를 잡았다. 앞을 막는 쪽과 옆을 치는 쪽이 번갈아 바뀌었다. ${i.J(L, '이가')} 어느 쪽을 막아야 할지 몰라 발을 멈췄다.`, `「${o.fs.n}」이다. 새벽마다 연무장에서 맞춰 온 걸음이 그대로 나왔다. 내가 물러서면 ${i.J(A, '이가')} 들어가고, ${i.J(A, '이가')} 물러서면 내가 들어갔다. ${L}의 숨이 먼저 가빠졌다.`]) : `「${o.fs.n}」의 자리를 잡으려 했지만 둘로는 진의 모양이 서지 않았다. ${i.J(L, '이가')} 그 빈 귀퉁이로 파고들었다.`, r.ok ? 'big' : 'ng');
  else i.say(P, r.ok ? rot(P, 'jointN', [`${i.J(A, '이가')} 정면에서 ${L}의 수를 받아 묶는 사이, 나는 왼쪽으로 돌아 들어갔다. 두 방향에서 동시에 들어오는 수를 ${i.J(L, '은는')} 다 막지 못했다.`, `내가 위를 노리고 ${i.J(A, '이가')} 아래를 쓸었다. ${i.J(L, '이가')} 위를 막는 순간 다리가 걸렸다.`, `${i.J(A, '이가')} 허초로 눈을 끌고 내가 실초를 넣었다. 미리 말을 맞춘 것도 아닌데 호흡이 맞았다.`]) : rot(P, 'jointNg', [`호흡이 반 박자 어긋났다. ${i.J(A, '이가')} 들어간 자리에 내가 늦게 닿았다. ${i.J(L, '이가')} 그 틈으로 빠져나갔다.`, `둘이 한꺼번에 들어가다 서로의 길을 막았다. ${L}의 수가 그 사이를 갈랐다.`]), r.ok ? 'ok' : 'ng');
  if (!r.ok && P.R() < 0.25) { ally.who.hurtY = P.year; i.say(P, `${i.J(A, '이가')} 그 수를 대신 받아 팔을 베였다.`, 'ng'); }
  return r.ok ? (o.fs ? 1.1 : 0.9) : -0.25;
}
// 무리 싸움 한 마당의 난전: 누가 누구를 막고, 누가 쓰러지고, 어디가 에워싸였나
function meleeBeat(P, s, mine, theirs, ally) {
  const i = I(), A = ally && ally.who ? ally.who.name : null; let l;
  if (mine <= 2 && theirs >= 4) l = s > 0 ? ['넷이 한꺼번에 나를 노렸다. 협공이다. 가장 먼저 닿은 자의 손목을 꺾어 그 몸으로 뒤의 둘을 막았다.', '둘러싼 원 한쪽을 무너뜨리고 빠져나와 다시 돌아섰다. 쫓아오던 자들이 한 줄로 늘어섰다. 하나씩 받기 좋았다.', '등 뒤를 노린 자의 발을 걸어 넘겼다. 그 몸에 걸려 옆의 하나도 넘어졌다.']
    : ['앞뒤에서 동시에 병기가 들어왔다. 협공이다. 앞을 막으니 등이 뜨거워졌다.', '에워싼 원이 좁혀 왔다. 한 놈을 밀어내면 그 자리를 다른 놈이 메웠다.', '셋이 번갈아 들어왔다. 하나를 받으면 다른 하나가 옆을 친다. 숨 돌릴 틈이 없다.'];
  else if (A) l = s > 0 ? [`${i.J(A, '이가')} 내 왼편을 맡았다. 둘이 한 걸음씩 번갈아 나서자 저쪽 대열에 구멍이 났다.`, `${i.J(A, '이가')} 저쪽 둘을 상대하는 사이 내가 그 옆을 쳤다. 둘이 한꺼번에 무너졌다.`, `"뒤!" ${A}의 외침에 몸을 틀었다. 등을 노리던 칼이 허공을 갈랐다.`]
    : [`${i.J(A, '이가')} 저쪽 셋에게 둘러싸였다. 그쪽을 터 주느라 내 앞이 비었다.`, `${A}의 신음이 들렸다. 돌아보니 팔을 감싸 쥐고도 자리를 지키고 있었다.`, `${i.J(A, '과와')} 나 사이가 벌어졌다. 저쪽이 그 틈으로 밀고 들어왔다.`];
  else l = s > 0 ? ['우리 쪽 맨 앞줄이 방패처럼 버티고, 뒷줄이 그 틈으로 찔러 나갔다.', '저쪽 하나가 무너지자 그 옆의 둘이 덩달아 물러섰다. 대열이 갈라졌다.', '우리 쪽 젊은 무사 하나가 넘어진 동료를 끌어내고 그 자리에 섰다.', '저쪽 기수가 쓰러지자 깃발이 땅에 끌렸다. 저쪽 뒷줄이 웅성거렸다.', '우리 쪽 둘이 등을 맞대고 돌며 다가오는 자마다 쳐 냈다.', '저쪽 오른편이 진흙에 발이 묶였다. 그쪽으로 밀어붙였다.', '쓰러진 저쪽 무사의 병기를 우리 쪽 하나가 주워 들고 다시 앞으로 나섰다.']
    : ['우리 쪽 하나가 셋에게 둘러싸여 쓰러졌다. 메우러 간 자도 밀려났다.', '저쪽이 둘씩 짝을 지어 우리 쪽 하나를 노린다. 그 협공에 대열이 자꾸 끊긴다.', '왼쪽이 무너졌다. 저쪽이 그 틈으로 몰려들어 우리를 반쯤 에워쌌다.', '우리 쪽 깃발 든 자가 화살에 맞았다. 깃발이 기울자 뒷줄이 머뭇거렸다.', '저쪽 뒷줄에서 암기가 쏟아졌다. 앞줄이 고개를 숙인 사이 저쪽이 파고들었다.', '우리 쪽 하나가 발을 헛디뎌 넘어졌다. 그 위로 저쪽 셋이 한꺼번에 덮쳤다.', '저쪽이 한 걸음 물러나는 척하다 되받아쳤다. 쫓아 나간 우리 쪽 둘이 돌아오지 못했다.'];
  SC.stat.meleeBeat++; return LIFE.fresh ? LIFE.fresh(P, 'meleeN' + (mine <= 2 && theirs >= 4 ? 'g' : A ? 'a' : '') + (s > 0 ? '+' : '-'), l) : rot(P, 'meleeN', l);
}
SC.crowd = { meleeBeat, crowdBeat, gangMove, jointOpt, jointDo, terrainOf, fellowOf };
// ---------- 싸움으로 들어가는 장면(2026-12-28 사용자) ----------
// 손으로 겨루는 판(v2/combat)이 열리는 싸움은 대치에서 수를 고르고 각오를 또 고르던 두 창을 한 장면으로 합친다.
// 누가, 왜, 어디서, 무엇을 걸고 붙는지만 알리고 바로 판으로 간다. 수 읽기·힘 아끼기·동귀어진은 판 안에서 고른다.
// 앞선 물음(경지 차이, 다친 몸, 무리의 우두머리)이 이미 상대를 보였으면 다시 세우지 않는다(P._entered)
const MERC = /산적|수적|마적|녹림|채주|살수|자객|마두|흉적|복면|추살|습격/;
function stakeLine(P, n, opts, lethal) {
  if (opts.spar) return opts.sparKill ? '비무의 모양만 빌렸다. 둘 중 하나는 일어나지 못한다.' : '';
  const k = !lethal ? ((n.rels || []).includes('원수') ? 'feud' : 'light') : n.t === '사' || n.t === '마' || MERC.test(n.role || '') ? 'cruel' : 'death';
  return rot(P, 'stakeN' + k, { feud: ['당장 숨통을 끊을 기세는 아니어도 봐줄 마음은 없어 보였다.', '죽이러 온 걸음은 아니다. 그래도 손을 아끼지는 않을 것이다.'], light: ['목숨까지 노리는 기색은 아니다.', '죽일 듯한 살기는 없다. 그래도 맞으면 다친다.'], death: ['둘 중 하나가 쓰러져야 끝날 싸움이다.', '한번 붙으면 물릴 수 없다. 목숨을 건 싸움이 된다.'], cruel: ['지면 살려 보내 줄 상대가 아니다.', '봐주고 말고 할 상대가 아니다. 지면 목숨을 장담할 수 없다.'] }[k]);
}
// 말로 푸는 길(2026-12-28 사용자: 전투 시작을 다양하게). 상대의 업에 따라 할 말도 받는 답도 다르다(docs/rules/combat.md F1).
// 부른 쪽이 opts.parley를 켠 싸움에만 뜬다: 말로 끝나도(r.talked, r.retreat) 뒷이야기가 어긋나지 않는 사건이라는 뜻이다. 비급을 되찾거나 볼모를 구하러 간 싸움은 켜지 않는다.
// 말 없는 살수, 꼭 붙어야 하는 자리(강제·결투·시험·추격)에는 켜도 열지 않는다. 거절하면 그 말을 듣고 싸움이 열린다
const KIN = /벗|동문|사형|사제|사매|사저|의형제|스승|제자|연인/; // 이런 사이는 숨어서 덮치지 않는다. 마주 서서 말부터 한다
const NO_PARLEY = /결투|생사결|결판|시험|토벌|추격|추살|보복|대회|비무/;
const PARLEY = {
  bandit: { t: '짐값을 치르고 길을 열어 달라고 한다', d: '지닌 돈을 조금 내주어야 한다', st: '언변', lb: '흥정', dc: 45,
    ok: ['상대가 돈을 손바닥에 올려 무게를 가늠했다. "길값치고는 넉넉하군." 앞을 막던 몸이 비켜섰다.', '상대가 돈을 세어 보고 품에 넣었다. "말이 통하는 사람이군. 가 봐."'],
    no: ['상대가 웃으며 고개를 저었다. "그깟 푼돈 말고, 네 목숨값을 내놓으라는 거다."', '"돈은 네가 쓰러진 뒤에 챙겨도 된다." 상대가 병기를 고쳐 잡았다.'] },
  foe: { t: '지난 일을 말로 매듭짓자고 한다', d: '원한이 깊으면 듣지 않을 것 같다', st: '성품', lb: '설득', dc: 70,
    ok: ['상대는 한참 말이 없었다. "용서한 건 아니다. 오늘은 네 말을 들은 걸로 해 두마." 그가 등을 돌려 떠났다.', '"그 말을 진작 했어야지." 상대가 병기를 내렸다. 원한은 남았지만 오늘 싸우지는 않았다.'],
    no: ['"이제 와서 말로 하자고? 늦었다." 상대가 다가섰다.', '상대는 끝까지 듣지 않았다. "네 말을 들으러 온 게 아니다."'] },
  ma: { t: '기세를 드러내며 비키라고 한다', d: '강한 쪽의 말만 듣는 상대다', st: '위압', lb: '위협', dc: 60,
    ok: ['상대가 내 눈을 마주 보다가 한 걸음 물러섰다. "강한 자의 길을 막지는 않겠다."', '상대의 어깨에서 힘이 빠졌다. 상대는 고개를 짧게 숙이고 길을 비켰다.'],
    no: ['상대가 웃었다. "말은 됐다. 강한지는 붙어 보면 안다."', '"그 정도 기세로 나를 물리려 했나." 상대가 성큼 다가왔다.'] },
  law: { t: '무슨 죄목인지 따져 묻는다', d: '앞뒤가 어긋나면 물러갈지도 모른다', st: '언변', lb: '설득', dc: 55,
    ok: ['상대가 들고 온 문서를 다시 읽었다. 적힌 생김새가 나와 달랐다. "사람을 잘못 보았소." 상대가 돌아갔다.', '하나씩 따져 묻자 상대의 말이 막혔다. "더 알아보고 다시 오겠소." 상대가 물러갔다.'],
    no: ['"할 말은 관아에 가서 하시오." 상대가 병기를 겨누었다.', '"죄인은 다 그렇게 말하지." 상대가 거리를 좁혔다.'] },
  kin: { t: '우리끼리 싸우지 말자고 말린다', d: '정이 남아 있으면 들어 줄 것 같다', st: '성품', lb: '설득', dc: 45,
    ok: ['상대가 입술을 깨물다가 병기를 내렸다. "그래. 우리가 이럴 사이는 아니지."', '상대가 긴 숨을 내쉬었다. "네가 그렇게까지 말하니 오늘은 그만두자."'],
    no: ['"나도 이러고 싶지 않다. 그래도 물러설 수는 없다." 상대가 자세를 잡았다.', '상대가 고개를 저었다. "말로 될 일이었으면 여기까지 오지도 않았다."'] },
  any: { t: '싸울 까닭이 없다고 말한다', d: '들어 줄 사람인지는 모른다', st: '언변', lb: '설득', dc: 55,
    ok: ['상대가 내 말을 끝까지 듣고 병기를 내렸다. "듣고 보니 그렇군. 없던 일로 합시다."', '"내가 성급했소." 상대가 두 손을 모아 보이고 길을 비켰다.'],
    no: ['"말이 길다." 상대가 내 말을 자르고 다가섰다.', '상대가 고개를 저었다. "그쪽에는 없어도 나에게는 있소."'] },
};
function parleyOf(P, n, opts, x) {
  const r = n.role || '', rel = n.rels || [];
  if (!opts.parley || opts.spar || opts.forced || opts.saga || n.saga || opts.battle || opts.indoor || n.beast || n.legend || x.unaware || P.age < 12 || (LIFE.mute && LIFE.mute(n)) || /살수|자객|복면|추살|광인/.test(r) || NO_PARLEY.test(x.title)) return null;
  if (rel.includes('원수')) return 'foe';
  if (rel.some(k => KIN.test(k))) return 'kin';
  if (/산적|수적|마적|녹림|채주|왈패|도적|강도/.test(r)) return P.wealth >= 1 ? 'bandit' : 'any';
  if (/관병|포쾌|포두|금의위|군관/.test(r)) return 'law';
  return n.t === '마' ? 'ma' : 'any';
}
// 풀렸으면 결과를, 거절당했으면 { line }을 돌려준다. 아슬아슬하게 못 미치면 상대가 조건을 건다
function* parley(P, n, k, x) {
  const i = I(), D = PARLEY[k], gap = P.realm - (n.realm || 0), quiet = { win: false, retreat: true, talked: true, outcome: '실패' };
  const cost = share => { const c = Math.max(1, Math.round(P.wealth * share)); P.wealth = Math.max(0, P.wealth - c); };
  const r = i.check(P, D.st, D.dc, gap * (k === 'ma' ? 20 : 10) + (k === 'kin' ? Math.max(-20, Math.min(20, (n.bond || 0) / 4)) : 0) - (x.lethal && k !== 'bandit' ? 10 : 0), D.lb);
  if (r.ok) { if (k === 'bandit') cost(0.12); if (k === 'kin' && n.bond != null) n.bond += 3; i.say(P, rot(P, 'parOk' + k, D.ok), 'ok'); return quiet; }
  if (r.margin >= -25 && !r.fum && k === 'bandit' && P.wealth >= 3) {
    const a = yield { ask: x.title, text: '상대가 돈을 보고 코웃음을 쳤다. "그걸로는 어림없다. 지닌 돈의 절반쯤은 내놓아야 보내 주지."', who: n, npc: n, options: [['달라는 대로 내준다', '돈이 크게 줄지만 싸움은 피한다', 'fore'], ['한 푼도 못 준다며 싸운다', '돈을 지키려면 이겨야 한다', 'fore']], _menu: 1 };
    if (!a) { cost(0.45); i.say(P, '지닌 돈을 뭉텅 덜어 내주었다. 상대는 돈을 챙기고 길을 비켰다.', 'muted'); return quiet; }
    return { line: '"그럼 다 놓고 가게 해 주마." 상대가 달려들었다.' };
  }
  if (r.margin >= -20 && !r.fum && (k === 'any' || k === 'ma') && !x.lethal && !x.crowd) {
    const a = yield { ask: x.title, text: '상대가 잠시 생각하더니 말했다. "좋다. 목숨은 걸지 말고 한 판만 겨루자. 지는 쪽이 비키는 거다."', who: n, npc: n, options: [['좋다고 하고 한 판 겨룬다', '져도 크게 다치지는 않는다', 'fore'], ['필요 없다며 그대로 싸운다', '봐주는 것 없는 싸움이 된다', 'fore']], _menu: 1 };
    return a ? { line: '"그럼 봐주지 않겠다." 상대가 자세를 낮추었다.' } : { spar: true, line: '지는 쪽이 비키기로 하고 마주 섰다.' };
  }
  const line = rot(P, 'parNo' + k, D.no); i.say(P, line, 'ng'); return { line };
}
// 상대가 덮쳐 오는 모양. 살수는 숨어 있고, 무리는 길을 끊는다
const AMBUSH_IN = {
  살수: ['지나가던 사람의 소매에서 날붙이가 튀어나왔다.', '등 뒤에서 옷자락 스치는 소리가 났다. 돌아보기도 전에 칼이 들어왔다.'],
  무리: ['앞에서 나무가 쓰러져 길을 막더니 옆에서 고함이 터졌다.', '길가 덤불이 갈라지며 사람이 뛰쳐나왔다.'],
  그밖: ['말을 건넬 틈도 없었다.', '모퉁이를 도는 순간 그림자가 덮쳤다.'],
};
function* enter(P, n, opts, per, x) {
  const i = I(), E = P._entered; P._entered = null;
  const flat = s => String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const terr = terrainOf(P, n, opts), crowd = !opts.spar && (n.men || 0) >= 2, stake = stakeLine(P, n, opts, x.lethal);
  const near = opts.spar ? null : (a => a && a.k === 'bond' && !crowd && !x.seenT.includes(a.who.name) ? null : a)(allyNear(P, n));
  let m = 0;
  const go = (line, more) => i.fight(P, n, Object.assign({}, opts, more, { noScene: true, noGap: true, openLine: line || '', boutAlly: opts.boutAlly || near, pMul: Math.max(0.4, Math.min(2, (opts.pMul || 1) * (1 + 0.16 * m))) }));
  if (E && E.n === n) return yield* go(E.line || stake);
  if (terr) SC.stat.terrain++;
  const place = `${terr ? terr.line : opts.spar && !opts.scene ? YARD : ''}${crowd ? ` ${n.org ? n.org + ' ' : '저쪽 '}무리 ${n.men >= 20 ? '수십' : n.men >= 8 ? '여남은' : '몇'} 명이 ${x.unaware ? '그 곁에 모여 있다' : '둘레를 에워쌌다'}.` : ''}`;
  const qi = LIFE.QC ? LIFE.QC.qiNote(LIFE.QC.qiStart(P)) : ''; // 앞선 싸움에 쓴 내력
  const text = l => l.map(flat).filter(Boolean).join(' ');
  if (x.ambush && i.check(P, '수읽기', 75, P.real / 40 + (P.realm >= 5 ? 20 : 0), '기습 간파').ok) {
    // 매복을 먼저 알아챘다: 모르는 척 끌어들이거나, 불러내거나, 돌아간다
    const O = [['모르는 척 다가가다 먼저 친다', '덮치려는 순간을 거꾸로 노린다', 'fore'], ['숨은 것을 안다고 말하고 불러낸다', '기습은 막지만 정면으로 싸워야 한다', 'fore'], ['다른 길로 돌아간다', '싸우지 않고 빠져나간다', 'fore']];
    const a = yield { ask: x.title, text: text([place, '새소리가 뚝 끊겼다. 누군가 숨어서 나를 기다리고 있다. 저쪽은 내가 알아챈 줄 모른다.', x.dire, qi, stake]), who: n, npc: n, options: O, _menu: 1 };
    if (a === 2) { i.say(P, '숨은 자리를 멀리 돌아 지나갔다. 뒤쫓는 발소리는 없었다.', 'muted'); return { win: false, retreat: true, outcome: '실패' }; }
    if (a === 1) return yield* go('들킨 것을 안 상대가 숨은 자리에서 걸어 나왔다.');
    const ok = i.check(P, '순발', 50, P.real / 60, '기습').ok, l = ok ? '상대가 덮치려고 몸을 일으킨 순간 내가 먼저 파고들었다.' : '손이 병기로 가는 것을 상대가 보았다. 둘이 한꺼번에 움직였다.';
    m = ok ? 1.3 : 0; i.say(P, l, ok ? 'ok' : 'act'); return yield* go(l, ok ? { first: 'me' } : null);
  }
  if (x.ambush) {
    const r = i.check(P, '반응', 55, P.real / 60 + (P.realm >= 5 ? 15 : 0)), al = !r.ok && near && near.k !== 'bond' && P.R() < 0.6 ? near : null;
    m = r.ok ? -0.1 : al ? -0.15 : -0.6;
    const hit = r.ok ? '몸을 비틀어 첫 칼을 흘렸다.' : al ? (al.k === 'men' ? '곁을 지키던 수하가 몸을 날려 첫 칼을 대신 받았다.' : `${i.J(al.who.name, '이가')} 내 앞을 막아서며 첫 칼을 쳐냈다.`) : '첫 칼이 옷깃을 가르고 살을 스쳤다.';
    if (al && al.k === 'men' && P.R() < 0.4) i.loseMen(P, 1); else if (al && al.who) al.who.bond = (al.who.bond || 0) + 3;
    yield { ask: x.title, text: text([place, rot(P, 'ambIn', AMBUSH_IN[/살수|자객|복면|추살/.test(n.role || '') ? '살수' : crowd || /산적|수적|마적|녹림|채주/.test(n.role || '') ? '무리' : '그밖']), `${i.J(x.metNow ? n.name : per.who, '이가')} 곧장 달려들었다.`, hit, opts.fore, qi, stake]), who: n, npc: n, options: [['맞서 싸운다', '물러설 틈을 주지 않는다', 'fore']], _menu: 1 };
    return yield* go(stake, r.ok || al ? null : { first: 'foe' });
  }
  const why = opts.whyLine || (LIFE.TI ? LIFE.TI.why(P, n, opts) : '');
  const by = near && near.who ? `${i.J(near.who.name, '이가')} 내 곁에 섰다.` : '';
  const head = `${i.J(x.metNow ? n.name : per.who, opts.spar ? '과와' : '이가')}${opts.spar ? ' 마주 섰다.' : x.unaware ? ' 저만치 보였다. 아직 나를 보지 못했다.' : ' 앞을 막았다.'}`;
  const talk = x.unaware ? '' : muteEntry(P, n) || (LIFE.talk && !opts.scene ? LIFE.talk(P, n, opts.spar ? 'spar' : 'foe') : '');
  const away = x.unaware ? '들키기 전에 비켜 간다' : '싸우지 않고 물러난다'; // 「물러난다」는 말로 바뀌는 층(choice.js)이 있어 뜻이 흐려진다
  const O = [[opts.spar ? '겨룬다' : x.unaware ? '앞으로 나서서 싸운다' : '맞서 싸운다', i.guessOdds(P, n, per), 'fore']];
  const pk = parleyOf(P, n, opts, x);
  if (pk) O.push([PARLEY[pk].t, PARLEY[pk].d, 'fore']);
  const men = (i.myMen(P) || 0) > 0 && !opts.spar; // 수하를 부를 수 있으면 혼자 쓰는 꾀 하나를 대신한다. 한 화면에 넷까지
  if (x.unaware) O.push(...(men ? [] : [['등 뒤로 다가가 먼저 친다', '아직 나를 알아채지 못했다', 'fore']]), ['길목에 숨어 기다렸다가 덮친다', '들키지 않으면 첫 수가 깊이 들어갈 것 같다', 'fore']);
  // 물러나는 척하는 속임수는 그런 짓을 할 만한 사람에게만 열린다: 사파·마교에 몸담았거나 꾀가 밝을 때
  else if (!opts.spar && !crowd && !men && (['사', '마'].includes(i.sideOf(P)) || i.statMod(P, '지략') >= 15)) O.push(['물러나는 척하다가 돌아서며 친다', '속으면 첫 수를 내가 가져온다', 'fore']);
  if (men) O.push(['수하를 불러 함께 친다', '머릿수로 누를 수 있을 것 같다', 'fore']);
  if (!opts.spar) O.push([away, x.unaware ? '상대는 아직 내가 여기 있는 줄 모른다' : '몸을 빼면 체면이 깎일 것 같다', 'fore']);
  const a = yield { ask: x.title, text: text([head, x.metNow && x.seenT.includes(per.see || '\0') ? '' : per.see, why, place, by, opts.hurtNote ? '몸이 성치 않지만 상대는 그런 사정을 봐주지 않는다.' : '', x.dire, qi, opts.fore, talk, !x.unaware ? stake : x.lethal ? '한번 붙으면 둘 중 하나가 쓰러져야 끝난다.' : '']), who: n, npc: n, options: O, _menu: 1 };
  const pick = (O[a] || O[0])[0];
  if (pick === away) {
    const fg = i.fleeGap(P, n, opts);
    if (i.check(P, '순발', 50, P.real / 60 - fg * 15 + (x.unaware ? 30 : 0)).ok) { i.say(P, LIFE.D ? LIFE.D.vary(P, '빠짐', '틈을 보아 몸을 뺐다.') : '틈을 보아 몸을 뺐다.', 'muted'); if (!x.unaware) i.fleeCut(P, n, fg); return { win: false, retreat: true, outcome: '실패' }; }
    const l = i.pk(P, ['물러나려 했지만 상대가 놓아주지 않았다.', '물러서는 발보다 상대의 발이 빨랐다.', '빠져나갈 길을 찾는 사이 상대가 거리를 다시 좁혔다.']); i.say(P, l, 'ng'); m = -0.5; return yield* go(l);
  }
  if (pk && pick === PARLEY[pk].t) {
    const r = yield* parley(P, n, pk, Object.assign({ crowd }, x));
    return r.talked ? r : yield* go(r.line, r.spar ? { spar: true, lethal: false } : null);
  }
  // 기습. 정파 사람을 뒤에서 치면 말이 돈다
  const sly = () => { if (n.t === '정') { i.addFame(P, -4); i.say(P, '등 뒤에서 손을 썼다는 말이 뒤에 남았다.', 'muted'); } };
  if (/^등 뒤로/.test(pick)) { m = 0.9; const l = '상대가 고개를 돌리는 순간 등 뒤에서 파고들었다.'; i.say(P, l, 'ok'); sly(); return yield* go(l, { first: 'me' }); }
  if (/^길목에/.test(pick)) {
    const ok = i.check(P, '은신', 50, P.real / 60, '매복').ok, l = ok ? '숨을 죽이고 기다렸다. 상대가 코앞까지 온 순간 뛰쳐나가 덮쳤다.' : '발밑에서 마른 가지가 부러졌다. 상대가 내가 숨은 쪽을 똑바로 보았다.';
    m = ok ? 1.8 : -0.4; i.say(P, l, ok ? 'ok' : 'ng'); if (ok) sly(); return yield* go(l, { first: ok ? 'me' : 'foe' });
  }
  if (/^물러나는 척/.test(pick)) {
    const ok = i.check(P, '지략', 55, ((P.realm || 0) - (n.realm || 0)) * 10, '기습').ok, l = ok ? '등을 보이자 상대가 병기를 내렸다. 그 순간 돌아서며 파고들었다.' : '등을 보였지만 상대는 병기를 내리지 않았다. "그런 수에 속을 것 같으냐."';
    m = ok ? 0.9 : -0.4; i.say(P, l, ok ? 'ok' : 'ng'); if (ok) sly(); return yield* go(l, { first: ok ? 'me' : 'foe' });
  }
  if (/수하를/.test(pick)) { m = 0.9; const l = i.pk(P, ['수하들이 사방을 막았다. 상대가 혼자 버텨야 한다.', '수하 둘이 좌우로 붙고 하나가 뒤를 막았다. 달아날 길이 없어졌다.', '내가 앞을 막는 사이 수하들이 상대를 둥글게 에워쌌다.']); i.say(P, l, 'ok'); return yield* go(l); }
  return yield* go('');
}
// ---------- 일대일 ----------
SC.duel = function* (P, n, opts, per) {
  const i = I(), title = opts.title || (opts.spar ? '비무' : '싸움'); P._turnDone = 0;
  let m = 0, res = '평상', hard = n.realm > P.realm ? n.realm - P.realm : 0;
  const p0 = trueP(P, n, opts);
  // 내 쪽이 크게 앞서면 장면으로 묻지 않고 넘긴다(2026-12-03 사용자: 경지 차이가 극심하면 자동으로 넘어가도 된다)
  const dire = LIFE.BR.warn(P, opts); // 사경을 겪은 지 얼마 안 된 몸(engine/events/brink.js)
  if (!dire && !opts.mustAsk && !opts.saga && !n.saga && p0 >= (opts.spar ? 0.93 : 0.9)) { { const fl = i.pk(P, ['겨룰 만한 상대로 보이지 않았다.', '몇 합이면 끝날 싸움 같았다.', '제 솜씨를 다 낼 것도 없어 보였다.', '어깨에 힘이 들어가지 않았다. 쉬운 상대 같았다.']); i.say(P, foeShown(P, per) ? fl : `${LIFE.josa(per.who, '이가')} 앞에 섰다. ${fl}`, 'act'); } return yield* i.fight(P, n, Object.assign({}, opts, { noScene: true, noGap: true, quiet: opts.quiet, expect: 'easy' })); }
  /* 나를 쫓아온 사람(살수·자객·미행)은 나를 모를 수 없다. 사흘을 따라붙은 복면 살수에게 「상대는 아직 이쪽을 알아채지 못했다」(2026-12-15 정독) */
  const seenT = justSeen(P), metNow = seenT.includes(n.name); // 방금 나와 말을 섞은 사람이 나를 못 보았을 수는 없다
  const unaware = !opts.spar && !metNow && !/살수|자객|추살|추적|미행|그림자|복면/.test(n.role || '') && P.R() < (LIFE.senseScore ? Math.min(0.5, LIFE.senseScore(P) / 400) : 0.2) && P.realm >= n.realm - 1 && !n.facing /* 이미 마주 선 짐승(v4/scenes/hunt.js) */;
  // 싸움의 무게(2026-12-03 사용자: 늘 대치·교전·결정 세 박자라 밋밋하다): 쉬운 싸움은 짧게, 목숨이 걸린 팽팽한 싸움은 마지막 한 수를 따로 묻는다
  const lethal = !!(opts.lethal || opts.saga || n.saga), decisive = !opts.spar && (lethal || n.realm > P.realm) && p0 < 0.7, routine = !decisive && p0 >= 0.7;
  // 기습: 살수·흉적·복면은 말을 섞지 않는다. 대치 없이 첫 칼부터 받는다(내가 먼저 알아챈 때는 아니다)
  const ambush = !dire && !opts.spar && !opts.mustAsk && !unaware && lethal && !opts.saga && !n.saga && (n.t === '사' || n.t === '마' || /살수|자객|복면|흉적|산적|마두|추살/.test(n.role || '')) && P.R() < 0.25;
  if (i.boutLive(P, n, opts)) return yield* enter(P, n, opts, per, { title, seenT, metNow, unaware: unaware && !opts.why && !opts.forced && !opts.scene && !(n.rels || []).some(k => KIN.test(k)), ambush, lethal, dire }); // 볼일이 있어 찾아온 상대가 나를 못 보았을 수는 없다
  if (ambush) {
    const r = i.check(P, '반응', 55, P.real / 60 + (P.realm >= 5 ? 15 : 0)); // 초절정부터 암습을 미리 느낀다(docs/phases/p2-traits-realms.md 1-5)
    i.say(P, r.ok ? `말을 건넬 틈도 없었다. ${jo(n.name, '이', '가')} 그림자처럼 덮쳐 왔다. 몸을 비틀어 첫 칼을 흘렸다.` : `말을 건넬 틈도 없었다. ${jo(n.name, '이', '가')} 그림자처럼 덮쳐 왔다. 첫 칼이 옷깃을 가르고 살을 스쳤다.`, r.ok ? 'act' : 'ng');
    let rr = r.ok ? -0.1 : -0.6;
    // 호위·동행이 곁에 있으면 첫 칼을 대신 막는다(2026-12-09 QA: 내 호위가 지켜 주는 일이 없었다)
    if (!r.ok) { const al = allyNear(P, n); if (al && (al.k !== 'bond') && P.R() < 0.6) { rr = -0.15; i.say(P, al.k === 'men' ? '곁을 지키던 수하가 몸을 날려 그 칼을 대신 받았다.' : `${i.J(al.who.name, '이가')} 내 앞을 막아서며 칼을 쳐냈다.`, 'ok'); if (al.k === 'men' && P.R() < 0.4) i.loseMen(P, 1); else if (al.who) al.who.bond = (al.who.bond || 0) + 3; } }
    m += rr;
  }
  // 1. 대치
  const TIP = (k, d) => (LIFE.READ ? LIFE.READ.tip(P, k) : d);
  // 살핀 것은 상대의 말 앞에, 한 가지만 놓는다(docs/design/story/scene-craft.md). 둘러싼 무리를 이미 말했으면 머릿수를 다시 말하지 않는다
  const flat = s => String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const senseOf = cr => (flat(LIFE.GA ? LIFE.GA.sense(P, n) : '') || (cr ? '' : flat(LIFE.senseScene ? LIFE.senseScene(P, n, true) : ''))).split(/(?<=[.!?])\s+/).filter(x => !(/단전/.test(x) && /내공이 얕/.test(per.see || ''))).slice(0, 2).join(' '); // 내공은 기감으로 짐작, 외공은 부딪혀 봐야 안다
  const terr = terrainOf(P, n, opts), crowd = !opts.spar && !n.beast && (n.men || 0) >= 2, near = opts.spar ? null : (a => a && a.k === 'bond' && !crowd && !seenT.includes(a.who.name) ? null : a)(allyNear(P, n)); /* 같은 고을에 산다고 외길의 결투에 불쑥 곁에 서지 않는다. 무리가 붙은 난전이거나 장면에 나온 사람일 때만 */ let terrUsed = !terr || !terr.opt, jointUsed = false, gangDone = false;
  if (terr) SC.stat.terrain++;
  const place = (terr ? terr.line : opts.spar && !opts.scene ? YARD : '') + (crowd ? ` ${n.org ? n.org + ' ' : '저쪽 '}무리 ${n.men >= 20 ? '수십' : n.men >= 8 ? '여남은' : '몇'} 명이 둘레를 에워쌌다.${near && near.who ? ` 저쪽에서 ${i.J(near.who.name, '이가')} 졸개들과 맞붙었다.` : ''}` : ''), by = !crowd && near && near.who ? ` ${i.J(near.who.name, '이가')} 내 곁에 섰다.` : '';
  const A = [['정면으로 맞선다', i.guessOdds(P, n, per), 'fore'], ['먼저 피하며 수를 읽는다', TIP('read', '버릇이 보이면 한결 나을 것 같다'), 'fore']];
  if (unaware) A.push(['먼저 친다', TIP('first', '상대가 아직 나를 알아채지 못한 것 같다'), 'fore']);
  if ((i.myMen(P) || 0) > 0 && !opts.spar) A.push(['수하를 불러 함께 친다', TIP('men', '머릿수로 누를 수 있을 것 같다'), 'fore']);
  const bout = LIFE.QC ? LIFE.QC.bout(P, n, opts) : null;
  if (bout && !opts.quiet && LIFE.QC.qiNote(bout.qi / 100)) i.say(P, LIFE.QC.qiNote(bout.qi / 100), 'muted'); // 앞선 싸움에 쓴 내력(2026-12-17)
  if (bout && !routine) A.push(...LIFE.QC.planOpts(P, n, bout));
  if (!opts.spar) A.push(['물러난다', TIP('retreat', '몸을 빼면 체면이 깎일 것 같다'), 'fore']);
  const a = ambush ? 0 : yield { ask: title, text: `${LIFE.josa(metNow ? n.name : per.who, opts.spar ? '과와' : '이가')}${opts.spar ? ' 마주 섰다.' : unaware ? ' 저만치 보였다.' : ' 앞을 막았다.'}${per.see && !(metNow && seenT.includes(per.see)) ? ' ' + per.see : ''}${opts.hurtNote ? ' 몸이 성치 않지만 상대는 그런 사정을 봐주지 않는다.' : ''}${place ? ' ' + flat(place) : ''}${(s => s ? ' ' + s : '')(senseOf(crowd))}${by}${opts.fore ? ' ' + flat(opts.fore) : ''}${unaware ? ' 아직 나를 보지 못했다.' : ''}${unaware ? '' : muteEntry(P, n)}${dire ? ' ' + dire : ''}${LIFE.talk && !opts.scene /* 주연 대본의 싸움: 그 사람 말은 대본에만 있다 */ && !unaware ? ' ' + LIFE.talk(P, n, opts.spar ? 'spar' : 'foe') : ''}`, who: n, options: A }; // fore: 엔진 사건(원수·설욕)의 낌새 한 줄(T15)
  const pick = ambush ? '받아친다' : (A[a] || A[0])[0]; if (place && ambush) i.say(P, place.trim(), 'act'); if (!ambush && P.auto) { const lc = P.log[P.log.length - 1], ll = lc && lc.lines && lc.lines[lc.lines.length - 1]; if ((!ll || ll.t !== `▸ ${pick}`) && !foeShown(P, per)) { i.say(P, LIFE.foeLine(per), 'act'); i.say(P, `▸ ${pick}`, 'pick'); } } /* 상대 소개도 기록에 남긴다. 손으로 고른 물음은 engine/events/record.js가 본 글 그대로 적는다 */ /* 숙명의 '정면으로 맞선다' 바로 뒤에 같은 줄이 두 번 찍히지 않게 */
  const fg = i.fleeGap(P, n, opts); // 자비 없는 상대는 경지가 위일수록 놓아주지 않고, 빠져나와도 등에 칼이 온다(2026-12-04)
  if (pick === '물러난다') { const r = i.check(P, '순발', 50, P.real / 60 - fg * 15); if (r.ok) { i.say(P, LIFE.D ? LIFE.D.vary(P, '빠짐', '틈을 보아 몸을 뺐다.') : '틈을 보아 몸을 뺐다.', 'muted'); i.fleeCut(P, n, fg); return { win: false, retreat: true, outcome: '실패' }; } i.say(P, i.pk(P, ['물러나려 했지만 상대가 놓아주지 않았다.', '물러서는 발보다 상대의 발이 빨랐다.', '빠져나갈 길을 찾는 사이 상대가 거리를 다시 좁혔다.']), 'ng'); m -= 0.5; }
  else if (/수를 읽는다/.test(pick)) { const r = i.check(P, '수읽기', 50, P.real / 50); if (r.ok) { m += 0.7; i.say(P, `몇 합을 흘려보내며 지켜보았다. ${i.pk(P, ['오른 어깨가 먼저 움직인다.', '세 번째 수 뒤에 숨을 고른다.', '왼발을 디딜 때 틈이 생긴다.'])}`, 'ok'); } else { m -= 0.3; i.say(P, i.pk(P, ['지켜보는 사이 상대가 먼저 몰아쳤다.', '읽기도 전에 상대의 칼이 먼저 닿았다.', '버릇을 찾는 사이 내 쪽이 먼저 읽혔다.']), 'ng'); } }
  else if (/단기결전/.test(pick)) m += LIFE.QC.planDo(P, n, bout, '단기');
  else if (/장기전/.test(pick)) LIFE.QC.planDo(P, n, bout, '장기');
  else if (/먼저 친다/.test(pick)) { m += 1.2; i.say(P, '상대가 고개를 돌리는 순간 먼저 파고들었다.', 'ok'); }
  else if (/수하를/.test(pick)) { m += 0.9; i.say(P, i.pk(P, ['수하들이 사방을 막았다. 상대가 혼자 버텨야 한다.', '휘파람 한 번에 수하들이 뒤를 끊었다. 상대의 눈이 흔들렸다.', '수하 둘이 좌우로 붙고 하나가 뒤를 막았다. 달아날 길이 없어졌다.', '내가 앞을 막는 사이 수하들이 상대를 둥글게 에워쌌다.']), 'ok'); }
  // 손으로 겨루는 판(v2/combat, 2026-12-11): 화면이 판을 받아 주면 교전과 마지막 한 수는 판에서 한 수씩 치른다. 대치에서 얻은 기세(m)는 승산에 싣는다
  if (LIFE.BOUT && LIFE.BOUT_ON && !LIFE.AUTO.delegated(P) && !opts.quiet) { delete P._duelM; return yield* i.fight(P, n, Object.assign({}, opts, { noScene: true, noGap: true, boutAlly: opts.boutAlly || near, res: res !== '평상' ? res : opts.res, pMul: Math.max(0.4, Math.min(2, (opts.pMul || 1) * (1 + 0.16 * m))) })); }
  // 2. 교전. 전에 싸우며 깨친 것이 있으면 첫머리에 그대로 써먹는다(묘리의 출처)
  { const w = P.myoriWhy && Object.entries(P.myoriWhy).filter(([, v]) => v.who !== n.name); if (w && w.length && P.R() < 0.3 && !(P.flags.myoAgainY > P.year - 2)) { P.flags.myoAgainY = P.year; const [k, v] = w[Math.floor(P.R() * w.length)]; i.say(P, MYORI_AGAIN[k](v.who, v.art, v.t || '칼'), 'ok'); m += 0.3; } }
  // 2. 교전 — 쉬운 싸움은 묻지 않고 한 번에 넘긴다
  if (routine && !ambush) {
    m += roll(P, p0, m * 0.08) + 0.3;
    { const fn = LIFE.FM && m >= 0.5 && P.R() < 0.5 && LIFE.FM.finisher(P); if (fn) i.say(P, `「${fn}」 한 수가 깊이 들어갔다.`, 'act'); }
    { const qf = LIFE.QC && m >= 0.5 && P.R() < 0.5 && LIFE.QC.flavor(P, n); if (qf) i.say(P, qf, 'act'); }
    i.say(P, m >= 0.5 ? i.pk(P, [`몇 합 만에 ${jo(n.name, '의', '의')} 손이 느려졌다.`, `${jo(n.name, '이', '가')} 세 번째 수를 내기 전에 승부가 기울었다.`, '몇 번 손이 오가고 나자 더 볼 것이 없었다.']) : i.pk(P, ['쉽게 끝날 줄 알았는데 상대가 생각보다 끈질겼다.', `${jo(n.name, '이', '가')} 뜻밖에 버텼다. 방심할 일이 아니었다.`]), m >= 0.5 ? 'ok' : 'muted');
  }
  const CLASH = [m => m >= 1 ? '열 합이 넘게 오갔다. 상대의 숨이 거칠어진다.' : m > -1 ? '열 합이 넘게 오갔다.' : '열 합을 넘기는 사이 옷자락이 몇 군데 찢겼다.', m => m >= 1 ? '상대가 한 걸음씩 밀려난다. 발밑의 흙이 패였다.' : m > -1 ? '서로 한 치도 내주지 않는다. 맞부딪칠 때마다 손끝이 저릿하다.' : '상대의 수가 점점 깊이 들어온다. 막는 팔이 저려 온다.', m => m >= 1 ? '상대의 초식이 흐트러지기 시작했다.' : m > -1 ? '숨을 고를 틈도 없이 다시 맞붙었다.' : '등 뒤로 벽이 느껴졌다. 더 물러설 곳이 줄어든다.'];
  // 교전(2026-12-07): 합마다 상대가 제 결·경지·기세대로 수를 내고(engine/cultivation/qi.js), 나는 내가 가진 것(기의 발현·보법·초식·내력)으로 받는다.
  // 목숨이 걸린 팽팽한 싸움은 두 합을 묻는다
  // 버티며 읽기를 고르면 합이 이어진다(최대 넷): 오성·무재가 좋은 사람은 버티는 사이 상대의 버릇을 찾고, 상대는 일부러 허점을 보이기도 한다
  const said = new Set(), clash = m => { let l = CLASH.map(f => f(m)).filter(x => !said.has(x)); if (!l.length) { said.clear(); l = CLASH.map(f => f(m)); } const x = i.pk(P, l); said.add(x); return x; }; // 한 싸움에서 같은 합 글을 되풀이하지 않는다
  let asks = (decisive ? 2 : 1) + (bout && bout.plan === '장기' ? 1 : 0);
  for (let round = routine && !ambush ? asks : 0; round <= asks; round++) {
    m += roll(P, p0, m * 0.08) * (round === 0 ? 0.8 : round < asks ? 0.6 : 1);
    // 싸우는 도중의 깨달음은 한 싸움에 한 번(합이 길어져도 묘리가 쏟아지지 않게)
    if (P.alive && !(bout && bout.insight) && (yield* insightBeat(P, n, hard + (m < 0 ? 1 : 0)))) { m += 0.6; if (bout) bout.insight = 1; }
    if (round === asks) break;
    if (round === 0 && !P._turnDone) { P._turnDone = 1; const tb = yield* turnBeat(P, n, opts, m, title); if (tb.flee) { delete P._turnDone; i.fleeCut(P, n, fg); return { win: false, retreat: true, outcome: '실패' }; } m += tb.dm || 0; }
    if (LIFE.QC) m += LIFE.QC.tick(P, n, bout);
    P._duelM = m;
    const gang = crowd && !gangDone && round >= 0 && P.R() < 0.45 ? gangMove(P, n, near) : null; if (gang) gangDone = true;
    const mv = gang ? gang.mv : LIFE.QC ? LIFE.QC.foeMove(P, n, m, bout) : null;
    if (mv && !gang && LIFE.GA) mv.txt = LIFE.GA.firstMove(P, n, bout, mv) + mv.txt;
    const ans = gang ? gang.ans : mv ? LIFE.QC.answers(P, n, mv, bout) : [];
    // 대응은 셋까지: 내 기로 받는 수가 있으면 맨몸의 수 하나와 기의 수 둘, 없으면 맨몸의 수 셋
    const keep = ans.filter(x => x.keep), qa = ans.filter(x => x.qi && !x.keep), ba = ans.filter(x => !x.qi && !x.keep), pickA = (qa.length ? ba.slice(0, 3 - Math.min(2, qa.length)).concat(qa.slice(0, 2)) : ba.slice(0, 3)).concat(keep);
    const B = pickA.map(x => [x.n, x.tip, 'fore', x]);
    if (!B.length) B.push(['몰아친다', m >= 0 ? TIP('pushUp', '이 기세면 끝낼 수 있을 것 같다') : TIP('pushDn', '밀리는 중에 몰아치면 크게 다칠 것 같다'), 'fore'], ['버티며 틈을 본다', TIP('hold', '크게 무너지지는 않을 것 같다'), 'fore']);
    // 초식(engine/cultivation/forms.js): 상대가 밀고 들어오면 수비 초식, 아니면 공세·변초
    const def = mv && /몰아침|내려침|강기|발출|암기|덮침|물어뜯음|후려침|협공/.test(mv.k), gap = mv && mv.k === '허점';
    const fp = LIFE.FM && LIFE.FM.pick(P, def || m < -0.3 ? '수' : '공') || (LIFE.FM && LIFE.FM.pick(P, '공'));
    if (fp && !gap) { const fc = LIFE.FM.chance(P, fp, n, { mv, m, bout }).p; B.splice(Math.min(1, B.length), 0, [`「${fp.f.n}」${i.J(fp.f.n, '을를').slice(fp.f.n.length)} 펼친다`, `${fp.art.def.n} ${fp.f.title} — ${LIFE.FM.formLine(fp.f)}${LIFE.QC ? LIFE.QC.formTail(P, fp.art, fp.f) : ''}. ${fc >= 0.7 ? '통할 것 같다' : fc >= 0.45 ? '해 볼 만하다' : (bout && bout.seenF && bout.seenF[fp.f.n]) ? '이미 보여 준 초식이라 읽힐 것 같다' : '쉽게 통하지 않을 것 같다'}`, 'fore']); }
    if (!terrUsed && round === 0) B.splice(Math.min(2, B.length), 0, [terr.opt[0], terr.opt[1], 'fore', { terrain: 1 }]);
    { const jo2 = jointOpt(P, n, near, jointUsed); if (jo2) B.splice(Math.min(2, B.length), 0, jo2); }
    if (opts.lethal || m < -0.5) B.push(['사생결단으로 나선다', '목숨을 거는 길이다. 마음이 버텨 주면 판을 뒤집지만, 지면 살아 돌아오지 못한다', 'fore']);
    if (!opts.spar) B.push(['물러난다', '', 'fore']);
    const cb = crowd ? crowdBeat(P, n, m, near) : ''; if (cb) i.say(P, cb, m >= 0 ? 'act' : 'ng');
    const head = `${cb ? cb + ' ' : ''}${clash(m)} ${ahead(m)}.${m < -0.5 && n.realm > P.realm ? ' 상대의 내공이 한 수 위다.' : ''}`;
    const b = yield { ask: title, text: `${head}${mv ? ' ' + mv.txt : ''}${LIFE.EG ? LIFE.EG.hint(P, n) : ''}${LIFE.QC ? LIFE.QC.status(bout) : ''}`, who: n, npc: n, options: B.map(x => x.slice(0, 3)), _menu: 1 }; // 칼을 섞는 중에는 곁말(첫인사·자기소개)을 붙이지 않는다
    const chosen = B[b] || B[0], pb = chosen[0];
    if (mv) i.say(P, mv.txt, 'act');
    i.say(P, `▸ ${pb}`, 'pick');
    if (chosen[3] && chosen[3].terrain) { terrUsed = true; SC.stat.terrainUse++; const ft = mv && mv.t ? mv.t[3] : '칼'; const r = i.check(P, terr.opt[2], 50, (LIFE.gapMod ? LIFE.gapMod(P, n, 8) : 0) + P.real / 80, '싸움 지형'); i.say(P, (r.ok ? terr.ok : terr.ng).replace(/\{foe\}(이가|가|이|을|를|은|는)(?![가-힣])/g, (_, p) => i.J(n.name, { 이가: '이가', 가: '이가', 이: '이가', 을: '을를', 를: '을를', 은: '은는', 는: '은는' }[p])).replace(/\{foe\}/g, n.name).replace(/\{ft\}/g, ft), r.ok ? 'ok' : 'ng'); m += r.ok ? 0.6 : -0.3; }
    else if (chosen[3] && chosen[3].joint) { jointUsed = true; m += jointDo(P, n, near, chosen[3]); }
    else if (chosen[3]) { let dm = LIFE.QC.resolve(P, n, mv, chosen[3], bout); if (dm >= 0.5 && LIFE.GA && !chosen[3].hold) dm *= LIFE.GA.onHit(P, n, bout, chosen[3]); m += dm; if (chosen[3].hold && asks < 4 && round + 1 >= asks) asks++; }
    else if (fp && pb.startsWith('「')) { const u = LIFE.FM.use(P, fp, n, { mv, m, bout }); m += u.d; if (!u.ok && m < 0 && P.R() < 0.2) i.hurtMe(P, 1, { kind: '외상', why: `${n.name}에게 초식이 막혀` }); }
    else if (pb === '몰아친다') { m += 0.4; if (m < 0 && P.R() < 0.3) i.hurtMe(P, 1, { kind: '외상', why: `${n.name}에게 무리하게 덤비다` }); }
    else if (pb === '버티며 틈을 본다') m += 0.15;
    else if (/사생결단/.test(pb)) { if (i.check(P, '의지', 50).ok) { res = '사생결단'; m += 0.5; i.say(P, '물러설 길을 지웠다. 칼끝에 살기가 실렸다.', 'big'); } else i.say(P, '마음이 따라 주지 않았다.', 'muted'); }
    else if (pb === '물러난다') { const r = i.check(P, '순발', 55, P.real / 60 + m * 10 - fg * 15); if (r.ok) { i.say(P, LIFE.D ? LIFE.D.vary(P, '빠짐', '틈을 보아 몸을 뺐다.') : '틈을 보아 몸을 뺐다.', 'muted'); i.fleeCut(P, n, fg); return { win: false, retreat: true, outcome: '실패' }; } i.say(P, i.pk(P, ['등을 보인 순간 칼이 날아왔다.', '몸을 돌리기도 전에 길이 막혔다. 물러설 자리가 없다.', '한 걸음 물러서자 상대가 두 걸음 따라붙었다.', '빠져나갈 틈을 찾았지만 상대의 칼끝이 그 틈마다 먼저 와 있었다.']), 'ng'); m -= 0.6; }
  }
  // 2-2. 마지막 한 수 — 목숨이 걸린 싸움이 아직 어느 쪽으로도 기울지 않았을 때만
  let lastOk = null; // 마지막 한 수가 통했는지: 결과 줄이 이 장면과 어긋나지 않게 fight에 넘긴다(2026-12-09)
  if (decisive && P.alive && Math.abs(m) < 1.5) {
    const C = [['필살의 한 수에 모든 것을 건다', `목숨을 거는 길이다. ${m >= 0 ? TIP('killUp', '들어가면 끝낼 것 같다. 빗나가면 크게 열린다') : TIP('killDn', '뒤집을 길은 이것뿐인 것 같다. 빗나가면 끝이다')}`, 'fore'], ['상대의 한 수를 받아 흘린다', TIP('parry', '수를 읽어 내면 빈틈이 생길 것 같다'), 'fore']];
    if (i.effQi(P) >= (i.REQQI[P.realm] || 1) * 1.3) C.push(['내공을 끌어올려 맞받는다', TIP('qi', '내공으로는 밀리지 않을 것 같다'), 'fore']);
    const kp = LIFE.FM && LIFE.FM.pick(P, '살');
    const qo = LIFE.QC ? LIFE.QC.finalOpts(P, n) : []; for (const q of qo) C.splice(1, 0, q);
    if (kp) C.unshift([`절초 「${kp.f.n}」${i.J(kp.f.n, '으로').slice(kp.f.n.length)} 결판낸다`, `${kp.art.def.n} ${kp.f.title} — ${LIFE.FM.formLine(kp.f)}. 빗나가면 크게 열린다`, 'fore']);
    if (P.hurt >= 3 && LIFE.AF && LIFE.AF.canHoegwang(P, Object.assign({}, opts, { lethal }))) C.push(['회광반조', '남은 생을 태운다. 이겨도 수명과 내공을 잃고, 지면 죽는다', 'fore']); // 생에 한 번(engine/cultivation/artfx.js)
    const LM = k => { const f = LIFE.QC ? ga0(LIFE.QC.foeW(P, n)) : '상대의 손끝이'; return i.pk(P, G.LASTMOVE[k]).replace(/\{n(?:\|([^}]+))?\}/g, (_, x) => x ? i.J(n.name, x) : n.name).replace('{foe}', f); }; // 글은 data/act_deep.js
    const txt = LM(m >= 0.5 ? 'up' : m > -0.5 ? 'even' : 'dn');
    const c = yield { ask: '마지막 한 수', text: txt, who: n, npc: n, options: C.map(x => x.slice(0, 3)), _menu: 1 }; // npc를 두면 곁말(anyTalk)이 붙지 않는다
    const pc = (C[c] || C[0])[0]; i.say(P, txt, 'act'); i.say(P, `▸ ${pc}`, 'pick');
    const qc = (C[c] || C[0])[3];
    if (qc) { const dq = LIFE.QC.finalDo(P, n, qc); m += dq; lastOk = dq >= 0.5 ? true : dq <= -0.5 ? false : null; }
    else if (kp && pc.startsWith('절초')) { const u = LIFE.FM.use(P, kp, n, { m, bout }); m += u.ok ? 1.3 + u.d * 0.3 : -1.1; lastOk = !!u.ok; if (!u.ok && P.R() < 0.4) i.hurtMe(P, 1, { kind: '외상', why: `${n.name}에게 절초가 빗나가` }); }
    else if (/필살/.test(pc)) { const hit = P.R() < Math.min(0.85, Math.max(0.15, p0 + 0.1 + m * 0.1)); m += hit ? 1.3 : -1.1; lastOk = hit; i.say(P, LM(hit ? 'all1' : 'all0'), hit ? 'big' : 'ng'); if (!hit && P.R() < 0.4) i.hurtMe(P, 1, { kind: '외상', why: `${n.name}에게 필살의 한 수를 걸었다가 빗나가` }); if (!hit && !/사생결단|동귀어진/.test(res)) res = '사생결단'; }
    else if (pc === '회광반조') { res = '회광반조'; m += 0.8; i.say(P, LM('burn'), 'big'); }
    else if (/받아 흘린다/.test(pc)) { const r = i.check(P, '수읽기', 55, P.real / 50); m += r.ok ? 0.8 : -0.4; lastOk = r.ok; i.say(P, LM(r.ok ? 'parry1' : 'parry0'), r.ok ? 'ok' : 'ng'); }
    else { const r = i.check(P, '의지', 50, (i.effQi(P) / Math.max(1, i.REQQI[P.realm] || 1) - 1) * 20); m += r.ok ? 0.7 : 0.1; if (r.ok) lastOk = true; i.say(P, LM(r.ok ? 'qi1' : 'qi0'), r.ok ? 'ok' : 'muted'); }
  }
  // 3. 끝 — 바탕 판정에 기세를 싣는다. 팔을 끊긴 상대는 끝까지 버티지 못한다
  if (bout && bout.foeArm) m += 0.4;
  // 남은 숨의 차이: 오래 끈 싸움일수록, 장기전을 고른 사람일수록 크게 갈린다(단기결전은 처음 몇 합에 걸고 끝은 숨으로 치른다)
  if (bout && bout.turn >= 2) m += Math.max(-0.8, Math.min(0.8, (bout.sta - bout.fsta) / (bout.plan === '장기' ? 60 : bout.plan === '단기' ? 240 : 120)));
  if (bout && bout.myArm) m -= 0.2;
  delete P._duelM;
  const expect = lastOk === true || (lastOk == null && (m >= 1 || (routine && !ambush && m >= 0.5))) ? 'win' : lastOk === false || (lastOk == null && m <= -1) ? 'lose' : null;
  const r = yield* i.fight(P, n, Object.assign({}, opts, { noScene: true, noGap: true, res, expect, boutQi: bout ? Math.max(0, bout.qi) / 100 : null, pMul: Math.max(0.4, Math.min(2, (opts.pMul || 1) * (1 + 0.16 * m))) }));
  return r;
};

// 바로 앞(다친 몸으로 맞설지 묻는 자리 등)에서 같은 상대를 이미 소개했으면 다시 찍지 않는다(2026-12-03 QA)
// 말하지 않는 상대는 짓으로 보인다. 다친 데가 있으면 그쪽부터 노린다(docs/rules/combat.md F1)
function muteEntry(P, n) {
  if (!LIFE.mute || !LIFE.mute(n)) return '';
  const w = (P.wounds || []).filter(x => x.part).sort((x, y) => y.lv - x.lv)[0];
  if (w && (P.hurt || 0) >= 1) return ` 말은 없었다. 칼끝이 아직 아물지 않은 ${w.part} 쪽을 먼저 겨눴다.`;
  return ' ' + LIFE._in.pk(P, ['누가 보냈느냐고 물었지만 대답이 없었다. 칼이 먼저 뽑혔다.', '내 얼굴을 한 번 확인하더니 말없이 칼을 뽑았다.', '보는 사람이 없는지 둘레를 훑고는 아무 말 없이 거리를 좁혔다.']);
}
function foeShown(P, per) { const lc = P.log[P.log.length - 1], head = LIFE.josa(per.who, '이가'); return !!(lc && lc.lines && lc.lines.slice(-4).some(l => String(l.t).replace(/<[^>]+>/g, '').startsWith(head))); }
// ---------- 무리 싸움 ----------
SC.melee = function* (P, enemy, core) {
  const i = I(), L = enemy.leader; let mine = P._squadN != null ? P._squadN : i.myMen(P) + (i.allyHelp ? i.allyHelp(P) : 0), theirs = enemy.men, m = 0;
  const read = LIFE.V ? LIFE.V.insight(P, '수읽기') : 0;
  const myAvg = P._squadAvg != null ? P._squadAvg : Math.max(0.6, P.realm * 0.4 + (P.force ? P.force.avg || 1 : 1) * 0.6 - 0.3); // 이야기 속 임시 단원은 그 이야기가 정한 무위
  const stronger = enemy.avg > myAvg + 0.3 ? `상대들의 평균적인 무위가 ${mine > 1 ? '우리' : '나'}보다 높은 것 같다` : enemy.avg < myAvg - 0.3 ? (theirs > mine ? '상대들은 머릿수만 많고 손이 서툰 것 같다' : '상대들은 손이 서툰 것 같다') : '양쪽 무위가 엇비슷한 것 같다';
  const lp = i.wuwei && i.winP ? i.winP(P, i.wuwei(P), i.npcWuwei(L)) : 0.5;
  const A = [['정면으로 부딪친다', '', 'fore'], ['진을 짜고 받아 낸다', '지략이 받쳐 주면 피해가 적을 것 같다', 'fore'], [`적장 ${jo(L.name, '을', '를')} 노린다`, lp < 0.3 && read >= 50 ? '적장을 꺾으면 판이 갈리겠지만, 내 손에 버거운 상대 같다' : '적장을 꺾으면 판이 갈릴 것 같다', 'fore']];
  if (read >= 70 || (LIFE.senseScore && LIFE.senseScore(P) >= 110)) A.push(['돌아가 옆구리를 친다', '저쪽이 아직 측면을 보지 못한 것 같다', 'fore']);
  A.push(['물러난다', '', 'fore']);
  const fs = mine >= 3 ? sectFormation(P) : null, mAlly = allyNear(P, L); // 사문의 진(진법)과 이 싸움에 함께 선 사람
  if (fs) { const o = A.find(o => /진을/.test(o[0])); if (o) { o[0] = `「${fs.n}」${I().J(fs.n, '을를').slice(fs.n.length)} 펼친다`; o[1] = fs.s >= 6 ? '사문에서 몸에 익힌 진이다. 흩어지지 않고 받아 낼 것 같다' : '사문의 진이다. 익힌 만큼 단단할 것 같다'; } }
  if (mine <= 1) { const k = A.findIndex(o => /진을/.test(o[0])); if (k >= 0) A.splice(k, 1); const o = A.find(o => /옆구리/.test(o[0])); if (o) o[0] = '돌아가 등 뒤를 친다'; }
  const open = P._squadOpen; P._squadOpen = null; // 이야기 쪽에서 이미 첫 수(매복 등)를 정했으면 대치 없이 그 수로 시작한다
  if (open) { A.length = 0; A.push([open.t, '', 'fore']); }
  // 2026-12-09 사용자: 난전 첫머리에 양쪽 누가 이끄는지, 몇 명인지, 대강 얼마나 센지가 없었다. 적장은 가늠(perceive)이 허락하는 만큼, 저쪽 무리의 손속은 수읽기가 받쳐 줄 때만 말한다
  const RL = x => i.REALMS[Math.max(0, Math.min(8, Math.round(x)))], perL = i.perceive(P, L);
  const ours = mine > 1 ? (P._squadLead ? `우리 쪽은 ${jo0(P._squadLead, '이', '가')} 이끄는 ${LIFE.menWord(mine)}, 나도 그 가운데 하나다. 대부분 ${RL(myAvg)} 언저리다.` : `우리 쪽은 내가 이끄는 ${LIFE.menWord(mine)}, 대부분 ${RL(myAvg)} 언저리다.`) : '우리 쪽은 나 혼자다.'; // 사문의 토벌 명에서는 이끄는 사람이 따로 있다
  const foes = `저쪽 ${LIFE.menWord(theirs)}을 이끄는 자는 ${jo(perL.who, '이다', '다')}.${perL.see ? ' ' + perL.see : ''}${read >= 50 ? ` 저쪽 무리는 대부분 ${RL(enemy.avg)} 언저리다.` : ''}`;
  const forceTxt = `${ours} ${foes}`;
  const a = open ? 0 : yield { ask: '난전', text: `${mine > 1 ? `우리 ${LIFE.menWord(mine)}` : '나 혼자'}, 저쪽 ${LIFE.menWord(theirs)}이 마주 섰다. ${forceTxt}${read >= 50 ? ' ' + stronger + '.' : ''}${LIFE.senseScene ? LIFE.senseScene(P, Object.assign({}, L, { men: 0 }), true) : ''}`, who: L, npc: L, options: A }; if (!open) L._faced = P.year * 12 + (P.month || 0);
  const pa = (A[a] || A[0])[0]; i.say(P, forceTxt, 'act'); i.say(P, `${LIFE.headcount(P, mine, theirs)}맞붙었다.`, 'act'); i.say(P, `▸ ${pa}`, 'pick');
  if (pa === '물러난다') { const lost = Math.min(theirs, Math.round(mine * 0.1 * Math.min(1, 2 * theirs / Math.max(1, mine)))); i.loseMen(P, lost); i.say(P, `${i.pk(P, ['싸움을 피해 물러났다.', '더 버티지 않고 사람들을 물렸다.', '신호를 보내 모두 뒤로 빠지게 했다.'])}${lost ? ` ${i.pk(P, [`뒤를 막던 ${LIFE.menWord(lost)}을 잃었다.`, `${LIFE.menWord(lost)}이 끝내 따라오지 못했다.`, `빠지는 길에 ${LIFE.menWord(lost)}이 쓰러졌다.`])}` : ''}`, 'muted'); return { win: false, retreat: true, outcome: '실패' }; }
  if (fs && pa.startsWith('「')) { SC.stat.formation++; if (i.check(P, '지략', 55, Math.min(15, fs.s * 1.5), '싸움 진법').ok) { m += 0.9; i.say(P, rot(P, 'jinMN', [`「${fs.n}」이다. 우리 쪽이 사문에서 맞춰 온 자리로 흩어졌다. 앞줄이 막고 옆줄이 감아 들자 저쪽의 첫 돌격이 진 안에서 길을 잃었다.`, `「${fs.n}」의 자리로 섰다. 하나가 물러서면 둘이 나서고, 둘이 물러서면 셋이 감아 들었다. 저쪽은 누구를 쳐야 할지 몰라 머뭇거렸다.`]), 'big'); } else { m -= 0.2; i.say(P, `「${fs.n}」의 자리를 잡기 전에 저쪽이 들이쳤다. 진이 반쯤 선 채로 맞붙었다.`, 'ng'); } }
  else if (/진을/.test(pa)) { if (i.check(P, '지략', 55).ok) { m += 0.6; i.say(P, i.pk(P, ['진을 짜고 받아 냈다. 저쪽의 첫 돌격이 꺾였다.', '방패와 창을 앞에 세우고 버텼다. 들이친 저쪽이 진 앞에서 멈칫했다.', '좌우를 좁혀 길목을 막았다. 저쪽이 한꺼번에 들어오지 못했다.']), 'ok'); } else { m -= 0.3; i.say(P, '진이 채 짜이기 전에 저쪽이 들이쳤다.', 'ng'); } }
  if (open) { m += open.m || 1; if (open.say) i.say(P, open.say, 'ok'); }
  if (/옆구리|등 뒤/.test(pa)) { m += 1; i.say(P, mine > 1 ? (fl => fl[(P.flags.flankN = (P.flags.flankN || 0) + 1) % fl.length])(['능선을 돌아 저쪽 옆구리를 쳤다. 저쪽 대열이 흔들렸다.', '덤불 사이로 돌아 들어가 저쪽 허리를 끊었다. 뒤쪽이 앞쪽을 놓쳤다.', '해를 등지고 비탈을 내려가 옆을 쳤다. 저쪽이 눈을 찡그리며 돌아섰다.', '절반을 앞에 세워 눈을 끌고, 나머지를 이끌고 개울을 건너 옆을 찔렀다.', '저쪽이 앞만 보는 사이 뒤편 수레 쪽으로 돌아 들어갔다. 저쪽 뒷줄이 먼저 무너졌다.']) : '몸을 숨겨 돌아가 저쪽 등 뒤를 쳤다. 대열이 흔들렸다.', 'ok'); }
  let leaderDown = false, leaderLost = false; // 적장에게 한 번 진 몸으로 다시 칼을 겨누게 하지 않는다(2026-12-09 QA: 한 난전에 패배·부상이 두 번씩)
  if (/적장/.test(pa)) { const r = yield* i.fight(P, L, { lethal: true, noScene: true, noGap: true, quiet: false, battle: true }); if (!P.alive) return { win: false, outcome: '실패' }; if (r.win) { leaderDown = true; m += 1.5; } else { m -= 1; leaderLost = true; } }
  // 난전 두 마당
  const a0 = core.power(P, mine, theirs, myAvg, enemy);
  for (let round = 0; round < 2 && !leaderDown; round++) {
    const s = roll(P, a0, m * 0.08); m += s;
    const lm = Math.round(mine * (s > 0 ? 0.04 + P.R() * 0.05 : 0.08 + P.R() * 0.1)), le = Math.round(theirs * (s > 0 ? 0.12 + P.R() * 0.1 : 0.03 + P.R() * 0.05));
    mine -= lm; theirs -= le; i.loseMen(P, lm);
    i.say(P, `난전이다. ${lm && le ? `우리 쪽 ${LIFE.menWord(lm)}, 저쪽 ${LIFE.menWord(le)}이 쓰러졌다.` : lm ? `우리 쪽 ${LIFE.menWord(lm)}이 쓰러졌다. 저쪽은 한 명도 쓰러지지 않았다.` : le ? `저쪽 ${LIFE.menWord(le)}이 쓰러졌다. 우리 쪽은 아무도 쓰러지지 않았다.` : '양쪽 다 쓰러진 사람 없이 칼만 부딪친다.'} ${aheadUs(m, mine > 1, mine < theirs)}.`, s > 0 ? 'ok' : 'ng');
    i.say(P, meleeBeat(P, s, mine, theirs, mAlly), s > 0 ? 'act' : 'ng');
    if (P.alive && (yield* insightBeat(P, L, Math.max(0, L.realm - P.realm) + (m < 0 ? 1 : 0)))) m += 0.5;
    if (round === 1) break;
    if (m >= 1.5 && mine >= theirs * 2) { i.say(P, i.pk(P, ['기세가 이미 기울었다. 물을 것도 없이 그대로 밀어붙였다.', '저쪽 대열이 먼저 흔들렸다. 그대로 몰아쳤다.', '머릿수도 기세도 이쪽이다. 멈추지 않고 밀고 들어갔다.']), 'muted'); continue; } /* 이미 기운 싸움에서 물러설지 묻는 것은 의미 없는 갈림길이다(2026-12-03 QA) */
    const B = [['계속 싸운다', '', 'fore'], mine > 1 ? ['피해를 감수하고 물러난다', '사람은 잃겠지만 살아 나갈 것 같다', 'fore'] : ['몸을 빼 달아난다', '상처는 입겠지만 빠져나갈 것 같다', 'fore'], ['사생결단으로 앞장선다', mine > 1 ? '내가 앞서면 기세가 오를 것 같다. 다칠 수도 있을 것 같다' : '목숨을 걸면 뚫을 수도 있을 것 같다. 다칠 것 같다', 'fore'], ...(leaderLost ? [] : [[`적장 ${L.name}에게 곧장 달려든다`, '', 'fore']])];
    const b = yield { ask: '난전', text: `${mine > 1 ? `우리 ${LIFE.menWord(mine)}` : '나 혼자'}, 저쪽 ${LIFE.menWord(theirs)}이 남았다. ${aheadUs(m, mine > 1, mine < theirs)}.`, who: L, npc: L, options: B }; /* 칼을 섞는 중에는 적장의 첫인사·잡담을 붙이지 않는다(2026-12-08 QA: 난전 중 '저 집 국수를 드셔 보시오') */
    const pb = (B[b] || B[0])[0]; i.say(P, `▸ ${pb}`, 'pick');
    if (/달아난다/.test(pb)) { i.say(P, '포위를 뚫고 몸을 뺐다. 등에 칼자국 하나를 얻었다.', 'ng'); i.hurtMe(P, 1, { kind: '외상', why: '포위를 뚫고 달아나다' }); return { win: false, retreat: true, outcome: '실패' }; }
    if (/물러난다/.test(pb)) { const lost = Math.round(mine * 0.15); i.loseMen(P, lost); i.say(P, lost ? `피해를 감수하고 물러났다. ${LIFE.menWord(lost)}을 더 잃었다.` : '피해를 감수하고 물러났다.', 'ng'); return { win: false, retreat: true, outcome: '실패' }; }
    if (/사생결단/.test(pb)) { m += 0.7; if (P.R() < 0.35) i.say(P, i.pk(P, ['맨 앞에서 칼을 휘둘렀다. 뒤따르는 함성이 커졌다.', '가장 먼저 뛰어들었다. 뒤에서 머뭇거리던 발소리가 따라붙었다.', '칼을 높이 들고 앞장섰다. 내 등을 보고 우리 쪽이 한 덩어리로 밀고 나갔다.']), 'big'); i.hurtMe(P, 1, { why: '앞장서 싸우다' }); }
    if (/적장/.test(pb)) { const r = yield* i.fight(P, L, { lethal: true, noScene: true, noGap: true, battle: true, noSpare: !!P.walks /* 아직 난전이다. 대장을 업혀 보내고 나서 「수장이 쓰러지자」가 이어졌다(2026-12-31) */ }); if (!P.alive) return { win: false, outcome: '실패' }; if (r.win) { leaderDown = true; m += 1.5; } else { m -= 1; leaderLost = true; } }
  }
  // 수장을 잃은 저쪽의 반응
  if (leaderDown) {
    const t = L.t === '마' || /마교|혈교|교도/.test(L.org || '') ? (P.R() < 0.6 ? '광폭' : '투항') : P.R() < 0.4 ? '투항' : P.R() < 0.7 ? '오합' : '광폭';
    const txtL = { 광폭: ['수장을 잃은 저쪽이 물러서기는커녕 미친 듯이 날뛰기 시작했다.', '수장이 쓰러지자 저쪽에서 짐승 같은 소리가 터졌다. 원수를 갚겠다며 눈이 뒤집혔다.', '저쪽 무리가 쓰러진 수장을 넘어 한꺼번에 몰려왔다. 물러설 생각이 없다.'], 투항: ['수장을 잃은 저쪽이 하나둘 칼을 버리고 무릎을 꿇었다.', '수장이 쓰러지자 저쪽 맨 앞의 사내가 먼저 칼을 내려놓았다. 뒤가 줄줄이 따랐다.', '저쪽에서 누군가 "그만!" 하고 외쳤다. 칼 떨어지는 소리가 이어졌다.'], 오합: ['수장을 잃은 저쪽이 오합지졸이 되어 흩어지기 시작했다.', '수장이 쓰러지자 저쪽은 누가 명을 내릴지 몰라 우왕좌왕했다.', '저쪽 무리가 서로 먼저 도망치려고 어깨를 밀쳤다.'] }[t]; const txt = txtL[(P.flags.ldN = (P.flags.ldN || 0) + 1) % txtL.length];
    // 2026-12-09 사용자: 열 명 남짓한 단으로 추격하자 적의 소굴 앞까지 갔다. 소굴까지 쫓는 것은 머릿수가 확실히 앞서거나 뒤에 군세가 있을 때뿐이다.
    // 전쟁 한가운데서는 소굴이 곧 저쪽 본진이라, 추격은 들판 끝에서 멎는다(본산은 전쟁 이야기의 '패주'가 다룬다)
    const warNow = P._warMul != null || (P.chain && P.chain.id === 'war'), army = !!(i.commandOf && i.commandOf(P)) && i.myMen(P) >= 30;
    const lairOK = !warNow && (army || (mine >= 5 && mine >= theirs * 2));
    const C = t === '광폭' ? [['끝까지 친다', '피해가 나겠지만 끝낼 수 있을 것 같다', 'fore'], ['물러서며 지치게 한다', '저들이 지칠 때까지 버티면 될 것 같다', 'fore']]
      : t === '투항' ? [['투항을 받아들인다', '사로잡은 이들 가운데 따르는 이가 나올 것 같다', 'fore'], ['모두 벤다', '뒤탈은 없겠지만 이름이 검어질 것 같다', 'fore']]
      : [['추격한다', lairOK ? '전리품을 더 챙길 것 같다' : '흩어지는 자들을 들판 끝까지만 쫓을 수 있을 것 같다', 'fore'], ['다친 이부터 돌본다', '우리 쪽을 잃지 않을 것 같다', 'fore']];
    const c = yield { ask: '난전', text: txt, who: L, npc: L, options: C };
    const pc = (C[c] || C[0])[0]; i.say(P, txt, 'big'); i.say(P, `▸ ${pc}`, 'pick');
    if (/끝까지/.test(pc)) { const lm = Math.round(mine * 0.12); i.loseMen(P, lm); i.say(P, lm ? `끝까지 쳐서 꺾었다. 우리도 ${LIFE.menWord(lm)}을 더 잃었다.` : '끝까지 쳐서 꺾었다.', 'ok'); }
    else if (/지치게/.test(pc)) i.say(P, '날뛰던 자들이 제풀에 지쳐 쓰러졌다.', 'ok');
    else if (/투항을/.test(pc)) { const k = Math.max(1, Math.round(theirs * (0.15 + P.R() * 0.2))); i.gainMen(P, k, '투항한 이들 가운데'); i.addFame(P, 50); }
    else if (/모두 벤다/.test(pc)) { i.addFame(P, 200, 'infamy'); P.align = Math.max(-100, P.align - 6); i.say(P, '무릎 꿇은 이들까지 베었다. 주위가 조용해졌다.', 'ng'); }
    else if (/추격/.test(pc) && !lairOK) {
      const caught = Math.min(theirs, Math.max(1, Math.round(theirs * (0.1 + P.R() * 0.2))));
      if (theirs > 0 && i.check(P, '순발', 50).ok) { const c = Math.max(1, Math.round(caught * (2 + (enemy.avg || 1) * 3) * (0.6 + P.R() * 0.6))); P.wealth += c; i.say(P, `흩어지는 자들을 들판 끝까지 쫓았다. 처진 ${LIFE.menWord(caught)}을 붙잡고, 버리고 간 짐에서 은자 ${c}냥을 거두었다. 숲 어귀에서 발을 멈췄다. ${warNow ? '더 들어가면 저쪽 진 한가운데다.' : '이 머릿수로 저들 소굴까지 따라 들어갈 수는 없었다.'}`, 'ok'); }
      else i.say(P, `흩어지는 자들을 쫓았지만 숲으로 사라졌다. ${warNow ? '저쪽 진 쪽으로 더 들어가지 않고 돌아섰다.' : '더 쫓지 않고 돌아섰다.'}`, 'muted');
    }
    else if (/추격/.test(pc)) {
      // 추격은 본거지까지 이어진다(2026-12-02). 달아나는 자의 뒤를 밟아 소굴을 찾고, 칠지 곳간만 노릴지 고른다
      const home = L.org || `${L.name}의 무리`, bad = L.t === '사' || L.t === '마' || /산적|녹림|흑도|수적|마적|채주|두목/.test(L.role || '');
      const lair = bad ? '목책을 두른 산채' : '담 높은 장원';
      const t0 = [`흩어지는 자들 가운데 다리를 저는 하나를 골라 뒤를 밟았다.`, `산길을 두 번 꺾자 ${jo(lair, '이', '가')} 보였다. ${home}의 본거지였다.`,
        theirs > 5 ? `달아난 ${LIFE.menWord(theirs)}이 문 안으로 뛰어들었다. 망루에 횃불이 하나둘 켜졌다.` : '망루에 횃불 하나가 졸고 있었다.', mine > 1 ? `우리 쪽은 ${LIFE.menWord(mine)}이 따라왔다.` : '혼자였다.'].join(' ');
      const D = [['밤을 틈타 친다', theirs > 5 ? '남은 자들이 문 안에서 버틸 것 같다' : '지키는 자가 적을 것 같다', 'fore'], ['곳간만 노린다', '싸움은 짧고 챙기는 건 적을 것 같다', 'fore'], ['돌아선다', '다친 이들을 데리고 돌아간다', 'fore']];
      const d = yield { ask: '소굴 앞에서', text: t0, who: L, options: D };
      const pd = (D[d] || D[0])[0]; i.say(P, t0, 'act'); i.say(P, `▸ ${pd}`, 'pick');
      if (/친다/.test(pd)) {
        const g = i.makeNpc(P, `${home}의 부두목`, [-1, 0], { band: [Math.max(1, (L.realm || 1) - 1), Math.max(1, L.realm || 1)], keep: true });
        i.say(P, `자정이 지나 목책을 넘었다. 막사에서 뛰쳐나온 ${g.name}${jo(g.name, '이', '가')} 앞을 막았다. "두목을 쓰러뜨린 놈이 제 발로 왔구나."`, 'act');
        const r = yield* i.fight(P, g, { lethal: true, noScene: true });
        if (!P.alive) return { win: false, outcome: '실패' };
        if (r.win) {
          i.sackForce(P, home, Math.max(6, theirs + (enemy.men || 0) / 2), Math.max(1, enemy.avg || 1));
          if (bad && P.R() < 0.5) { i.addFame(P, 150); P.align = Math.min(100, P.align + 4); i.say(P, `광 문을 부수자 묶여 있던 사람 몇이 눈을 떴다. 지난달 끌려온 마을 사람들이었다. 날이 밝자 그들이 앞장서 산을 내려갔다.`, 'ok'); }
          if (i.afterBeatBacked) i.afterBeatBacked(P, L);
        } else i.say(P, `${g.name}의 칼을 끝내 넘지 못했다. 목책 밖으로 몸을 뺐다. 등 뒤에서 횃불이 길게 따라왔다.`, 'ng');
      } else if (/곳간/.test(pd)) {
        const ok = i.check(P, '은신', 50).ok;
        if (ok) { const c = Math.round(theirs * (3 + (enemy.avg || 1) * 4) * (0.6 + P.R() * 0.6)); P.wealth += c; i.say(P, `개 짖는 소리가 멎기를 기다려 뒤쪽 담을 넘었다. 곳간 자물쇠는 녹슬어 있었다. 은자 ${c}냥이 든 궤짝을 지고 나왔다.`, 'ok'); }
        else { i.say(P, '곳간 문을 여는 순간 징이 울렸다. 빈손으로 담을 넘었다. 팔에 화살 한 대가 스쳤다.', 'ng'); i.hurtMe(P, 1, { kind: '외상', why: '곳간을 털다 들켜' }); }
      } else i.say(P, '본거지의 위치를 눈에 담고 돌아섰다. 다친 이들이 먼저였다.', 'muted');
    }
    return core.finish(P, enemy, true, 0);
  }
  const win = P.R() < Math.max(0.05, Math.min(0.97, 0.5 + 0.25 * m));
  if (!win && m > 0) i.say(P, `앞서던 판이 끝에 뒤집혔다. ${jo(L.name, '이', '가')} 몸소 앞으로 나서 길을 텄다.`, 'ng');
  return core.finish(P, enemy, win, theirs);
};
})(typeof window !== 'undefined' ? window : globalThis);
