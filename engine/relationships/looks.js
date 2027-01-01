// 상대의 생김새가 여는 내 쪽 선택지(2026-12-04 사용자: "내 쪽에서 나오는 선택지 추가도 있어야 함. 상대와 비무하고 고백하거나 그런 거, 상대 외모 기준으로").
// 1) 비무가 끝난 뒤: 상대가 이성이고 눈에 띄게 고우면 고백·이름 묻기·다시 겨루자 청하기·예를 갖추고 돌아서기 중에서 고른다.
// 2) 여느 사건 중: 칼이 오가지 않는 한가한 자리에 고운 이성이 있으면 "따로 말을 붙여 본다"는 길이 열린다.
// 성패는 내 풍모(판정)와 상대의 생김새(높을수록 어렵다), 그날 비무의 결과가 정한다. 대사는 갈래가 여럿이라 매번 다르다.
(function () {
const LK = LIFE.LK = {};
const I = () => LIFE._in;
const pk = (P, a) => a[Math.floor(P.R() * a.length)];
const J = (w, p) => I().J(w, p);
const say = (P, s, k, n) => I().say(P, n && LIFE.SP && LIFE.SP.event ? LIFE.SP.event(P, n, s, { strict: false }) : s, k || 'bond', P.month);
const has = (n, r) => (n.rels || []).includes(r);
const NO_REL = ['원수', '배우자', '스승', '사부', '제자', '가족', '어머니', '아버지', '형제자매', '자식', '정혼', '혼약'];

// 생김새 점수는 이름과 생으로 정해진다. 화면(ui/core.js looksOf)이 얼굴을 고를 때와 사건이 말로 옮길 때가 같은 값을 봐야
// 고운 얼굴의 사람을 투박하다고 적지 않는다(2026-12-31). 
// 네 등급과 백 명 가운데 몇(2026-12-31 사용자: 고운 사람의 비율을 정하고 네 단계로 한다). [절색 86~95, 고움 72~85, 여느 32~71, 못생김 15~28]. 경국지색은 주인공의 특성에만 있고 여느 사람에게는 두지 않는다
// 기루와 궁은 고운 사람을 골라 들이고, 부잣집과 세가의 딸은 가꾸고 자란다
LK.GRADES = [['절색', 86, 95], ['고움', 72, 85], ['여느', 32, 71], ['못생김', 15, 28]];
// 몸담은 곳과 하는 일, 남녀에 따라 다르다. 녹림과 거지는 험한 살림에 못생긴 사람이 훨씬 많고, 정파와 세가는 고운 사람이 조금 많다(2026-12-31 사용자)
LK.ODDS = {
  court: { f: [25, 55, 20, 0], m: [12, 40, 44, 4] }, // 기녀·무희·궁중
  lady: { f: [10, 30, 56, 4], m: [8, 27, 59, 6] }, // 부잣집·세가의 자식
  clan: { f: [10, 30, 56, 4], m: [7, 25, 62, 6] }, // 세가 사람
  jeong: { f: [8, 27, 60, 5], m: [5, 20, 68, 7] }, // 정파와 새외 문파
  sa: { f: [7, 20, 58, 15], m: [3, 11, 64, 22] }, // 사파·방·하오문·흑도
  ma: { f: [9, 23, 54, 14], m: [4, 15, 59, 22] }, // 마교·암중 세력
  nok: { f: [3, 11, 58, 28], m: [1, 6, 51, 42] }, // 녹림·수적·마적
  beg: { f: [2, 9, 60, 29], m: [1, 7, 60, 32] }, // 개방·거지
  gov: { f: [6, 20, 67, 7], m: [4, 16, 71, 9] }, // 관부
  folk: { f: [5, 17, 71, 7], m: [3, 13, 74, 10] }, // 여느 백성
};
LK.WOMEN = { court: 85, lady: 50, clan: 35, jeong: 30, sa: 22, ma: 28, nok: 8, beg: 15, gov: 8, folk: 18 }; // 남녀가 정해지지 않은 자리에 여자가 설 확률(백 가운데)
const SHE = { haomun: 45, emei: 90, bingung: 65 }; // 하오문은 기루와 객잔을 끼고, 아미와 빙궁은 여자가 많다
LK.kind = n => {
  const r = n.role || '', f = n.fid && LIFE.facDef ? LIFE.facDef(n.fid) : null;
  if (/기녀|기생|무희|교방|요녀|귀비|후궁|비빈|궁녀|나인/.test(r)) return 'court';
  if (/규수|아가씨|소저|낭자|영애|귀부인|공자|도련님/.test(r)) return 'lady';
  if (f && !n.family) {
    if (f.lad === 'clan') return 'clan'; if (f.lad === 'beggar') return 'beg'; if (f.lad === 'bandit' && f.cat !== '연합') return 'nok'; if (f.t === '관') return 'gov';
    if (f.t === '마' || f.t === '암' || f.lad === 'shadow' && f.t !== '정') return 'ma'; if (f.t === '사') return 'sa'; if (f.lad === 'sect' || f.lad === 'league' || f.lad === 'escort' || f.lad === 'shadow') return 'jeong';
  }
  if (/산적|녹림|수적|마적|해적|산채|수채|채주/.test(r)) return 'nok'; if (/거지|걸인|비렁뱅이/.test(r)) return 'beg';
  if (/흑도|왈패|건달|파락호|도박장|사파|살수|자객|낭인|밀매/.test(r)) return 'sa'; if (/마교|교도|혈교/.test(r)) return 'ma';
  if (/포졸|포쾌|포두|군졸|병졸|군관|현령|지현|천호|백호|아전|서리/.test(r)) return 'gov'; if (/제자|장문|협객|여협|검객|문도|사형|사제|사매|사저|비구니|스님/.test(r)) return 'jeong';
  return 'folk';
};
LK.odds = n => LK.ODDS[LK.kind(n)][n.sex === 'f' ? 'f' : 'm'];
LK.women = (role, f) => (f && SHE[f.id] != null ? SHE[f.id] : LK.WOMEN[LK.kind({ role, fid: f && f.id })]) / 100;
LK.grade = l => l >= 86 ? 0 : l >= 72 ? 1 : l > 28 ? 2 : 3;
const roll = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); h = Math.imul(h ^ (h >>> 15), 0x2c1b3c6d); h = Math.imul(h ^ (h >>> 12), 0x297a2d39); return ((h ^ (h >>> 15)) >>> 0) / 4294967296; };
LK.of = function (P, n) {
  if (typeof n.looks === 'number') return n.looks;
  const s = (P && P.seed || 0) + '|' + (n.name || n.role || ''), r = roll(s + '|a'), q = roll(s + '|b');
  const odds = LK.odds(n); let x = r * 100, i = 0; while (i < 3 && x >= odds[i]) x -= odds[i++];
  const [, lo, hi] = LK.GRADES[i]; return lo + Math.floor(q * (hi - lo + 1));
};
LK.ensure = function (P, n) {
  if (typeof n.looks !== 'number') { if (n.looks && !n.lookTxt) n.lookTxt = n.looks; /* 예전 저장본은 생김새 글이 숫자 자리에 들어 있다 */ n.looks = LK.of(P, n); }
  return n.looks;
};
// 생김새를 말로(숫자 대신 느낌)
LK.word = function (P, n) {
  const l = LK.ensure(P, n), f = n.sex === 'f';
  if (l >= 86) return f ? '눈을 떼기 어려울 만큼 고운' : '눈이 부실 만큼 훤칠한';
  if (l >= 72) return pk(P, f ? ['고운', '눈매가 맑은', '단정하게 예쁜'] : ['훤칠한', '눈매가 시원한', '이목구비가 반듯한']);
  if (l <= 28) return pk(P, ['투박한 얼굴의', '험상궂은 인상의']);
  return '';
};
LK.eligible = function (P, n) {
  if (!n || !n.sex || (n.sex === P.sex && (n.bond || 0) < 45) || n.alive === false || n.captive || n.family) return false;
  const na = n.age || 25;
  if (P.age < 16 || P.age > 50 || na < 16 || na > 50 || Math.abs(na - P.age) > 15) return false;
  if ((n.rels || []).some(r => NO_REL.includes(r))) return false;
  if (P.spouse && P.spouse.alive !== false && P.spouse !== n) return false;
  return true;
};

// ---------- 대사 갈래 ----------
const CONF_OK = [
  (m, n) => `칼을 거두고도 자리를 뜨지 못했다. 내가 먼저 입을 뗐다. "칼끝이 엇갈릴 때마다 칼보다 얼굴이 먼저 보였소. 이런 말 하는 내가 우습지만…." ${J(n, '이가')} 한참 말이 없다가 고개를 숙였다. "우습지 않아요. …저도 몇 번이나 칼끝이 흔들렸는걸요." 귀끝이 붉었다. 내가 웃자 ${J(n, '이가')} 따라 웃었다. "다음엔 비무 말고 차나 한잔해요."`,
  (m, n) => `내가 숨을 고르고 말했다. "비무는 끝났는데 내 쪽은 아직 안 끝났소. 그대를 또 보고 싶소." ${J(n, '이가')} 눈을 크게 떴다. "그 말 하려고 칼을 그렇게 휘둘렀어요?" 내가 머리를 긁었다. "그건 아니고… 반은 그렇소." ${J(n, '이가')} 웃음을 참지 못했다. "솔직해서 좋네요. 보름 뒤에 이 자리로 와요."`,
  (m, n) => `구경꾼들이 흩어지기를 기다렸다가 다가갔다. "실은 처음 마주 섰을 때부터 눈을 못 떼겠더이다." ${J(n, '이가')} 칼집을 매만졌다. "그래서 첫 수를 늦게 냈군요. 봐준 줄 알고 화가 났는데." "봐준 게 아니라 넋이 나갔던 거요." ${J(n, '이가')} 결국 소리 내어 웃었다. "그런 말은 처음 들어요. …싫지 않네요."`,
];
const CONF_BAD = [
  (m, n) => `내가 용기를 내어 말했다. "그대가 마음에 들었소." ${J(n, '이가')} 눈을 가늘게 떴다. "비무에서 칼보다 얼굴을 봤다는 말이네요." "그게…." "칼은 칼로 보세요. 그게 상대에 대한 예의예요." ${J(n, '이가')} 돌아섰다. 구경꾼 하나가 킥 웃었다.`,
  (m, n) => `"한 가지 청이 있소. 다음에 따로 만나 주겠소?" ${J(n, '이가')} 곤란한 얼굴로 웃었다. "마음은 고맙지만… 정한 사람이 있어요." 내가 얼른 손을 저었다. "아, 그렇다면 못 들은 걸로 하시오." "아니에요. 칼은 정말 좋았어요." 위로가 더 아팠다.`,
  (m, n) => `내가 말을 꺼내자마자 ${J(n, '이가')} 손을 들었다. "방금까지 칼을 겨눈 사람한테요? 순서가 틀렸어요." "순서를 지키면 받아 주겠소?" ${J(n, '이가')} 어이없다는 듯 웃었다. "글쎄요. 다음 비무에서 이기면 생각해 보죠." 반쯤은 거절이었고 반쯤은 아니었다.`,
];
const NAME_ASK = [
  (m, n) => `내가 포권하며 물었다. "좋은 칼이었소. 어느 고을 분이시오?" ${J(n, '이가')} 땀을 훔치며 답했다. "강 건너 마을이에요. 그쪽은요?" "떠도는 몸이오. 그래도 이 근처는 자주 지나오." ${J(n, '이가')} 슬쩍 웃었다. "그럼 지날 때 들러요. 다음엔 안 질 거예요."`,
  (m, n) => `"이름이나 압시다. 칼을 섞고 이름도 모르면 서운하잖소." ${J(n, '이가')} 머뭇거리다 이름을 일러 주었다. "외워 둘 거예요?" "벌써 외웠소." ${J(n, '이가')} 고개를 돌렸지만 입꼬리는 올라가 있었다.`,
];
// 몸담은 곳이 있는 사람은 고을이 아니라 그곳을 댄다
const NAME_ORG = [
  n => `내가 포권하며 물었다. "좋은 칼이었소. 어느 문하이시오?" ${J(n.name, '이가')} 땀을 훔치며 답했다. "${n.org} 사람이에요. 문 앞에서 제 이름을 대면 막지는 않을 거예요." 말끝에 한마디를 더 붙였다. "겨루러 온 거라면요."`,
  n => `"이름이나 압시다." ${J(n.name, '이가')} 이름을 일러 주고 ${n.org} 쪽 산길을 가리켰다. "보름마다 저 길로 심부름을 내려와요." 묻지 않은 말이었다. ${J(n.name, '은는')} 말해 놓고 저도 놀란 얼굴이었다.`,
];
const REMATCH = [
  (m, n) => `"오늘은 끝났지만 아쉽소. 석 달 뒤에 다시 겨룹시다." ${J(n, '이가')} 칼을 거꾸로 쥐고 내밀었다. "약속이에요. 그때까지 칼 녹슬게 두면 안 돼요." "그쪽이야말로." 둘이 동시에 웃었다.`,
  (m, n) => `내가 말했다. "그 마지막 초식, 다시 보고 싶소." ${J(n, '이가')} 눈을 빛냈다. "다시 보면 깰 수 있을 것 같아요?" "그러려고 청하는 거요." "좋아요. 다음 장날, 같은 자리."`,
];
const BOW = [
  (m, n) => `예를 갖추어 포권하고 돌아섰다. 몇 걸음 가다 돌아보니 ${J(n, '이가')} 아직 그 자리에 서 있었다. 눈이 마주치자 ${J(n, '이가')} 얼른 고개를 돌렸다.`,
  (m, n) => `"좋은 비무였소." 그 한마디만 남기고 돌아섰다. 등 뒤에서 ${J(n, '이가')} 작게 말하는 소리가 들렸다. "…싱겁기는."`,
];

// ---------- 1) 비무가 끝난 뒤 ----------
LK.afterSpar = function* (P, n, win, stage) {
  if (!LK.eligible(P, n) || n._lkSpar || P._lkSparY === P.year) return false; // 대회에서 판마다 이 장면이 서면 한 대회에 열 번 넘게 누른다. 한 해에 한 사람만
  const look = LK.ensure(P, n);
  if (!(look >= 62 || P.R() < 0.15) || P.R() > 0.55) return false;
  n._lkSpar = P._lkSparY = P.year;
  const w = LK.word(P, n), nm = n.name;
  const text = `${J(nm, '이가')} 칼을 거두고 숨을 골랐다. ${w ? `${w.replace(/ ?얼굴의$/, '')} 얼굴에 땀이 맺혀 있었다. ` : ''}${win ? '진 쪽인데도 눈빛이 꺾이지 않았다.' : '이긴 쪽인데 오히려 나를 오래 보았다.'} 비무는 끝났는데 발이 떨어지지 않는다.`;
  const already = has(n, '마음에 둔 사람');
  const opts = [['마음을 고백한다', '풍모. 상대가 고울수록 어렵다'], ['이름과 사는 곳을 묻는다', ''], ['다시 겨루자고 청한다', ''], ['예를 갖추고 돌아선다', '']];
  const kin = (P.member && n.fid && n.fid === P.member.fid) || (n.met && n.met < P.year) || (n.bond || 0) >= 15, map = kin ? [0, 2, 3] : [0, 1, 2, 3], shown = map.map(j => opts[j]); // 한 지붕 사람이나 이미 아는 사람에게 이름과 문하를 묻지 않는다(2026-12-27 검수)
  let ch = LIFE.AUTO.delegated(P) ? LIFE.autoPick(P, shown) : yield { ask: '비무가 끝나고', text, month: P.month, who: n, options: shown }; ch = map[ch] == null ? 3 : map[ch];
  if (n.alive === false) return true;
  say(P, text, 'bond'); say(P, `▸ ${opts[ch][0]}`, 'pick');
  (n.log = n.log || []).push(`${P.age}세 · 비무 뒤`);
  const i = I();
  if (ch === 0) {
    const dc = 48 + Math.max(0, look - 70) / 2 - (win ? 0 : 4) - (already ? 10 : 0) + (stage === '대승' ? 6 : 0);
    if (i.check(P, '풍모', dc, (n.bond || 0) / 6, '마음을 고백한다 · 연정 · 고백').ok) {
      say(P, pk(P, CONF_OK)(P, nm), 'ok', n);
      if (already) { i.meet(P, n, '정인'); n.bond = Math.max(n.bond || 0, 50); } else i.meet(P, n, '마음에 둔 사람'); if (!n.sparLove) n.sparWon = !!win; /* 혼담 대사가 이긴 비무만 「꺾었다」고 회상한다(원장 L-A306) */ n.sparLove = n.sparLove || P.year; // 비무로 맺은 사이: 그 집안이 뒤에 혼담을 넣는다(engine/organizations/bound.js)
      n.bond = (n.bond || 0) + 18; n.heart = Math.max(n.heart || 0, already ? 0.7 : 0.55);
    } else { say(P, pk(P, CONF_BAD)(P, nm), 'ng', n); n.bond = (n.bond || 0) - 4; i.meet(P, n, '아는 사람'); }
  } else if (ch === 1) { say(P, n.org ? pk(P, NAME_ORG)(n) : pk(P, NAME_ASK)(P, nm), 'bond', n); i.meet(P, n, '아는 사람'); n.bond = (n.bond || 0) + 7; n.heart = Math.max(n.heart || 0, 0.3); }
  else if (ch === 2) { say(P, pk(P, REMATCH)(P, nm), 'bond', n); i.meet(P, n, '맞수'); n.bond = (n.bond || 0) + 8; }
  else { say(P, pk(P, BOW)(P, nm), 'muted', n); n.bond = (n.bond || 0) + 2; }
  return true;
};

// ---------- 2) 여느 사건 중: 따로 말을 붙여 본다 ----------
const CALM_SRC = new Set(['유람', '강호', '생업', '쉼', '벗', '의뢰', '표행', '연애', '협행', '세계']);
const FOE_R = /흑도|왈패|건달|패거리|방회|산적|녹림|수적|마적|살수|자객|마교|마두|마인|빚|고리대|두목|졸개|복면|도적|흉적|사냥개|첩자|탐관|인신매매|원수/;
const URGENT = /자릿세|보호세|상납|뜯어|죽|피를|피가|다쳐|다친|쓰러|살려|불이 났|급하|숨이|울며|울고|시체|칼을 뽑|덮쳤|습격|도망|쫓기|역병|장례|상여|빚|협박/;
const TALK_OK = [
  n => `일이 끝나고 ${J(n, '을를')} 따로 불렀다. 내가 말했다. "아까부터 묻고 싶었소. 이 고을 사람이오?" ${J(n, '이가')} 놀란 듯 보다가 웃었다. "그걸 물으려고 여태 서 있었어요?" "그것도 있고… 그냥 이야기를 더 하고 싶었소." ${J(n, '이가')} 머리칼을 귀 뒤로 넘겼다. "그럼 저 앞 찻집까지만 같이 걸어요." 찻집까지는 생각보다 가까웠고, 이야기는 생각보다 길었다.`,
  n => `내가 ${n}에게 다가가 말을 걸었다. "실례지만, 어디서 본 얼굴 같아서." ${J(n, '이가')} 눈썹을 올렸다. "그 말, 오늘만 세 번째 들어요." 내가 웃었다. "그럼 네 번째는 진심이라고 해 두겠소." ${J(n, '이가')} 결국 웃음을 터뜨렸다. "말은 잘하시네요. 이름이 뭐예요?"`,
  n => `헤어지기 전에 용기를 냈다. "다음에 또 볼 수 있겠소?" ${J(n, '이가')} 한참 내 얼굴을 보았다. "왜요? 볼일이 남았어요?" "볼일은 없소. 보고 싶을 것 같아서." ${J(n, '이가')} 얼굴을 붉히며 돌아섰다가, 몇 걸음 가서 말했다. "장날마다 저 다리 건너 약방에 가요."`,
];
const TALK_BAD = [
  n => `내가 ${n}에게 말을 붙였다. "저, 잠깐만…." ${J(n, '이가')} 경계하는 눈으로 한 걸음 물러섰다. "무슨 일이세요?" "아니, 그냥 이야기나…." "볼일 없으면 가 볼게요." 등 뒤로 바람만 지나갔다.`,
  n => `"혹시 시간 있으시오?" ${J(n, '이가')} 피식 웃었다. "얼굴 좀 반반한 사람 보면 다들 그 말부터 하더라고요." "나는 그런 뜻이…." "그럼 무슨 뜻인데요?" 대답할 말을 찾는 사이 ${J(n, '이가')} 사람들 속으로 사라졌다.`,
  n => `말을 걸려는데 ${n}의 일행이 먼저 끼어들었다. "누구시오? 우리 아가씨한테 무슨 볼일이오?" 내가 손을 저었다. "그냥 길을 물으려…." 일행이 위아래로 훑어보았다. "길은 저쪽이오." ${J(n, '이가')} 미안한 얼굴로 돌아보았지만 그뿐이었다.`,
];
LK.choices = function (P, t, chs, npc) {
  if (!npc || !LK.eligible(P, npc) || chs.some(c => c.c === '싸움' || c.lkCh)) return [];
  if (FOE_R.test(npc.role || '') || npc.t === '사' || npc.t === '마' || (npc.rels || []).includes('맞수')) return [];
  if (!CALM_SRC.has(t.src) || URGENT.test(String(t.s || '')) || /^lk_/.test(t.id || '')) return [];
  const look = LK.ensure(P, npc);
  if (look < 72 || P.R() > 0.35) return [];
  const nm = npc.name, w = LK.word(P, npc);
  const fem = npc.sex === 'f';
  const okT = pk(P, TALK_OK)(nm), badT = pk(P, TALK_BAD)(nm).replace('우리 아가씨', fem ? '우리 아가씨' : '우리 도련님');
  return [{ t: `${w ? w + ' ' : ''}${nm}에게 자꾸 눈이 간다. 따로 말을 붙여 본다`, c: '풍모', dc: Math.round(46 + (look - 72) / 2), ok: ['rel:마음에 둔 사람', 'bond+10'], bad: ['bond-2'], crit: [], fum: [], r: { ok: okT, bad: badT }, lkCh: 1 }];
};
})();
