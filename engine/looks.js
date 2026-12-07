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

LK.ensure = function (P, n) {
  if (n.looks == null) { const r = P.R(); n.looks = r < 0.08 ? 85 + Math.floor(P.R() * 12) : r < 0.16 ? 15 + Math.floor(P.R() * 15) : 32 + Math.floor(P.R() * 50); }
  return n.looks;
};
// 생김새를 말로(숫자 대신 느낌)
LK.word = function (P, n) {
  const l = LK.ensure(P, n), f = n.sex === 'f';
  if (l >= 88) return pk(P, f ? ['눈을 떼기 어려울 만큼 고운', '한 번 보면 잊히지 않을 얼굴의'] : ['눈이 부실 만큼 훤칠한', '그림에서 걸어 나온 듯한']);
  if (l >= 72) return pk(P, f ? ['고운', '눈매가 맑은', '단정하게 예쁜'] : ['훤칠한', '눈매가 시원한', '이목구비가 반듯한']);
  if (l <= 28) return pk(P, ['투박한 얼굴의', '험상궂은 인상의']);
  return '';
};
LK.eligible = function (P, n) {
  if (!n || !n.sex || n.sex === P.sex || n.alive === false || n.captive || n.family) return false;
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
  if (!LK.eligible(P, n) || n._lkSpar) return false;
  const look = LK.ensure(P, n);
  if (!(look >= 62 || P.R() < 0.15) || P.R() > 0.55) {
    // 거꾸로 상대가 내 얼굴에 눈이 간다(T39): 내 풍모가 빼어나면 비무가 끝나고도 상대가 나를 오래 본다. 몇 달 뒤 핑계를 대고 찾아온다(LK.year)
    if ((P.apt.풍모 || 50) >= 64 && !n.lkSmit && !n.drawn && P.R() < 0.4 + ((P.apt.풍모 || 50) - 64) / 60) {
      n.lkSmit = P.year; n.heart = Math.max(n.heart || 0, 0.35); n._lkSpar = P.year; (P.lk || (P.lk = { c: {} })).c.smit = ((P.lk.c || {}).smit || 0) + 1;
      say(P, pk(P, [`${J(n.name, '이가')} 칼을 거두고도 한참 내 얼굴을 보았다. 눈이 마주치자 얼른 고개를 돌렸다. 귀끝이 붉었다.`, `포권을 하던 ${J(n.name, '이가')} 손을 내리는 것을 잊었다. 동무가 옆구리를 찌르고서야 돌아섰다.`, `${J(n.name, '은는')} 진 것보다 다른 일로 얼굴이 달아오른 듯했다. 돌아가다 두 번이나 돌아보았다.`]), 'bond', n);
    }
    return false;
  }
  n._lkSpar = P.year;
  const w = LK.word(P, n), nm = n.name;
  const text = `${J(nm, '이가')} 칼을 거두고 숨을 골랐다. ${w ? `${w} 얼굴에 땀이 맺혀 있었다. ` : ''}${win ? '진 쪽인데도 눈빛이 꺾이지 않았다.' : '이긴 쪽인데 오히려 나를 오래 보았다.'} 비무는 끝났는데 발이 떨어지지 않는다.`;
  const already = has(n, '마음에 둔 사람');
  const opts = [['마음을 고백한다', '풍모. 상대가 고울수록 어렵다'], ['이름과 사는 곳을 묻는다', ''], ['다시 겨루자고 청한다', ''], ['예를 갖추고 돌아선다', '']];
  const ch = P.auto ? Math.floor(P.R() * opts.length) : yield { ask: '비무가 끝나고', text, month: P.month, who: n, options: opts };
  say(P, text, 'bond'); say(P, `▸ ${opts[ch][0]}`, 'pick');
  (n.log = n.log || []).push(`${P.age}세 · 비무 뒤`);
  const i = I();
  if (ch === 0) {
    const dc = 48 + Math.max(0, look - 70) / 2 - (win ? 0 : 4) - (already ? 10 : 0) + (stage === '대승' ? 6 : 0);
    if (i.check(P, '풍모', dc, (n.bond || 0) / 6).ok) {
      say(P, pk(P, CONF_OK)(P, nm), 'ok', n);
      if (already) { i.meet(P, n, '정인'); n.bond = Math.max(n.bond || 0, 50); } else i.meet(P, n, '마음에 둔 사람');
      n.bond = (n.bond || 0) + 18; n.heart = Math.max(n.heart || 0, already ? 0.7 : 0.55);
    } else { say(P, pk(P, CONF_BAD)(P, nm), 'ng', n); n.bond = (n.bond || 0) - 4; i.meet(P, n, '아는 사람'); }
  } else if (ch === 1) { say(P, pk(P, NAME_ASK)(P, nm), 'bond', n); i.meet(P, n, '아는 사람'); n.bond = (n.bond || 0) + 7; n.heart = Math.max(n.heart || 0, 0.3); }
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
// ---------- 3) 용모가 낳는 인연: 해마다(T39) · 측실과 다정한 일생(design.md 하렘 엔딩) ----------
// 무협의 관습: 빼어난 용모는 인연도 부르고 화도 부른다. 비무에서 눈이 맞은 사람이 핑계를 대고 찾아오고, 저잣거리 화공의 그림 한 장이 혼담을 부르고,
// 권세가가 탐을 낸다. 이름과 자리를 얻은 사내는 정실의 허락을 얻어 측실을 들이기도 한다(처첩). 노골적인 장면은 쓰지 않는다.
const LST = P => P.lk || (P.lk = { c: {} });
const lcnt = (P, k) => { const c = LST(P).c; c[k] = (c[k] || 0) + 1; };
for (const a of ['그림 속의 얼굴', '두 번째 혼례', '꽃 속의 일생']) if (LIFE.ACHS && !LIFE.ACHS.includes(a)) LIFE.ACHS.push(a);
const alive = n => n && n.alive !== false && !n.missing && !n.captive && !n.gone;
const spouseOf = P => (P.spouse && alive(P.spouse) && has(P.spouse, '배우자')) ? P.spouse : null;
const noWed = P => { const m = P.member; if (!m) return false; const f = I().facDef(m.fid); return !!(f && (f.rel === '불' || ((f.rules || []).includes('혼인 금지') && m.kind !== '객경'))); };
function* lkAsk(P, title, text, n, opts) {
  const l = opts.filter(o => !o.need || o.need(P, n)); if (!l.length) return;
  let ch;
  if (P.auto) { const w = l.map(o => o.w == null ? 1 : o.w); let r = P.R() * w.reduce((a, b) => a + b, 0); ch = 0; for (let k = 0; k < w.length; k++) if ((r -= w[k]) <= 0) { ch = k; break; } }
  else ch = yield { ask: title, text, month: P.month, who: n, npc: n, options: l.map(o => [o.t, o.h || '']) };
  if (!l[ch]) ch = 0;
  say(P, text, 'bond'); say(P, `▸ ${l[ch].t}`, 'pick');
  if (n) (n.log = n.log || []).push(`${P.age}세 · ${title}`);
  yield* l[ch].go(P, n);
}
// 함께 사는 정(배우자·측실·정인·혼약)의 수. 다정한 일생 엔딩이 본다
LK.harem = function (P) {
  const k = P.bonds.filter(b => alive(b) && (b.bond || 0) >= 30 && (b.rels || []).some(r => ['배우자', '측실', '정인', '혼약'].includes(r))).length;
  P.flags.haremMax = Math.max(P.flags.haremMax || 0, k);
  // 측실을 들인 집(정실+측실 둘 이상)도 하렘 엔딩의 문턱으로 센다(2026-12-07: 셋 동시는 너무 드물었다)
  const c = P.bonds.filter(b => alive(b) && (b.rels || []).includes('측실')).length;
  if (c && k >= 2) P.flags.haremHouse = Math.max(P.flags.haremHouse || 0, k);
  if (k >= 3) I().addAch(P, '꽃 속의 일생');
  return k;
};
// 비무에서 내게 눈이 갔던 사람이 핑계를 대고 찾아온다
function* pretext(P, n) {
  n.lkCame = P.year; lcnt(P, 'pretext');
  const lover = P.bonds.find(b => alive(b) && b !== n && (b.rels || []).some(r => ['정인', '혼약', '마음에 둔 사람'].includes(r)));
  const why = pk(P, [`지난번 비무 때 떨어뜨린 칼술을 돌려주러 왔다고 했다. 칼술은 내 것이 아니었다.`, `다시 겨루자며 왔는데 칼은 끝내 뽑지 않았다.`, `이 근처에 볼일이 있어 지나는 길이라 했다. 객잔 주인 말로는 사흘째 같은 방에 묵고 있다.`, `그날 다친 데는 괜찮으냐며 약 한 단지를 내밀었다. 다친 데는 없었다.`]);
  const text = `${P.year - n.lkSmit ? `${P.year - n.lkSmit}년 전` : '얼마 전'} 비무에서 겨뤘던 ${J(n.name, '이가')} 찾아왔다. ${why}`;
  yield* lkAsk(P, '핑계를 대고 온 사람', text, n, [
    { t: '그 마음을 알아채고 받아 준다', h: '마음에 둔 사람이 된다', w: lover ? 0.4 : 1.1, go: function* (P, n) { I().meet(P, n, '마음에 둔 사람'); n.bond = Math.max(n.bond || 0, 20) + 10; n.heart = Math.max(n.heart || 0, 0.6); say(P, `"칼술 주인을 찾을 때까지 같이 다녀 드리지요." 내가 웃자 ${J(n.name, '이가')} 얼굴을 붉히며 따라 웃었다. 그날 해가 질 때까지 고을을 걸었다.`, 'ok', n); I().addAch(P, '첫 만남'); } },
    { t: '비무만 받아 준다', h: '비무', w: 0.8, need: P => P.realm >= 1 && (P.hurt || 0) < 2, go: function* (P, n) { const r = yield* I().fightAsk(P, n, '다시 청한 비무', { spar: true, quiet: true }); if (!P.alive) return; n.bond = (n.bond || 0) + 6; I().meet(P, n, '맞수'); say(P, `칼을 거두자 ${J(n.name, '이가')} 한숨을 쉬었다. "…칼만 보셨군요." 그래도 다음 비무 날을 먼저 정한 것은 그쪽이었다.`, 'muted', n); } },
    { t: lover ? `${lover.name}이 있다고 말한다`.replace(`${lover.name}이`, J(lover.name, '이가')) : '정중히 선을 긋는다', w: 0.6, go: function* (P, n) { n.heart = 0; n.bond = (n.bond || 0) - 2; I().meet(P, n, '아는 사람'); if (lover) lover.bond = (lover.bond || 0) + 5; say(P, `${J(n.name, '은는')} 잠깐 굳었다가 웃었다. "알아요. 그냥… 한 번은 와 보고 싶었어요." 약 단지는 끝내 두고 갔다.`, 'muted', n); } },
  ]);
}
// 저잣거리 화공의 그림 한 장이 혼담을 부른다
function* portrait(P) {
  LST(P).rumY = P.year; lcnt(P, 'portrait');
  const i = I(), F = ((typeof window !== 'undefined' ? window : globalThis).FACTIONS || []).filter(x => x.cat === '세가' || x.lad === 'clan'), f = F.length ? pk(P, F) : null, org = f ? f.n : '이웃 고을 부잣집';
  const sexW = P.sex === 'm' ? 'f' : 'm';
  const n = i.makeNpc(P, sexW === 'f' ? `${org}의 아가씨` : `${org}의 공자`, [-3, -1], { sex: sexW }); n.sex = sexW; n.org = f ? f.n : null; n.fid = f ? f.id : null; n.age = Math.max(16, P.age - 4 + Math.floor(P.R() * 6)); i.fleshOut(P, n); LK.ensure(P, n);
  const lover = P.bonds.find(b => alive(b) && (b.rels || []).some(r => ['정인', '혼약', '마음에 둔 사람'].includes(r)));
  const text = `저잣거리 화공이 몰래 내 얼굴을 그려 팔았다고 한다. 그 그림이 돌고 돌아 ${org}까지 갔다. ${org}에서 중매인이 왔다. "우리 ${sexW === 'f' ? '아가씨' : '공자'}께서 그림을 보시고 사흘을 앓으셨습니다. 한 번만 뵙게 해 주십시오."`;
  yield* lkAsk(P, '그림 한 장', text, n, [
    { t: '선을 본다', h: '풍모', w: lover ? 0.4 : 1, go: function* (P, n) { if (i.check(P, '풍모', 40).ok) { i.meet(P, n, '마음에 둔 사람'); n.bond = 25; n.heart = Math.max(n.heart || 0, 0.65); say(P, `찻집에서 마주 앉았다. ${J(n.name, '이가')} 그림과 나를 번갈아 보더니 웃었다. "그림이 덜 그렸네요." 헤어질 때 다음 만날 날을 그쪽에서 먼저 정했다.`, 'ok', n); i.addAch(P, '그림 속의 얼굴'); } else { i.meet(P, n, '아는 사람'); n.bond = 6; say(P, `${J(n.name, '은는')} 그림과 나를 한참 견주어 보았다. "…그림이 더 낫네요." 찻잔만 비우고 일어섰다.`, 'muted', n); } } },
    { t: '그림값부터 받아 내겠다며 화공을 찾아간다', w: 0.5, go: function* (P, n) { P.wealth += 1; i.addFame(P, 15); say(P, `화공은 무릎을 꿇고 번 돈을 내놓았다. "나리 얼굴이 잘 팔려서…." 그 말이 고을에 퍼져 한동안 웃음거리가 되었다. 중매인은 빈손으로 돌아갔다.`, 'muted'); } },
    { t: lover ? '마음에 둔 사람이 있다며 거절한다' : '정중히 거절한다', w: 0.7, go: function* (P, n) { if (lover) { lover.bond = (lover.bond || 0) + 8; say(P, `거절했다는 말이 ${lover.name}의 귀에 들어갔다. 다음에 만났을 때 ${J(lover.name, '이가')} 아무 말 없이 내 소매를 잡았다.`, 'ok'); } else say(P, `중매인은 그림을 품에 넣고 돌아갔다. "아가씨가 또 앓으시겠습니다."`, 'muted'); if (f) i.repAdd(P, f.id, -3); } },
  ]);
}
// 권세가가 탐을 낸다
function* covet(P) {
  LST(P).covY = P.year; lcnt(P, 'covet');
  const i = I(), f = P.sex === 'f';
  const who = f ? pk(P, ['현령의 아들', '세가의 방탕한 공자', '흑도 방주']) : pk(P, ['권세가의 과부', '흑도 방주의 누이', '염상 대행수의 딸']);
  const n = i.makeNpc(P, who, [0, 1], { sex: f ? 'm' : 'f' }); n.sex = f ? 'm' : 'f'; n.age = Math.max(20, P.age + Math.floor(P.R() * 12) - 2); i.fleshOut(P, n);
  const text = `${who} ${J(n.name, '이가')} 나를 한 번 보고는 눈을 떼지 못한다고 한다. ${f ? '사람을 시켜 비단과 패물을 보내왔다. 받지 않으면 "고을에서 살기 힘들 것"이라는 말이 붙어 있었다.' : '사람을 시켜 집 한 채 문서를 보내왔다. "곁에 두고 싶다"는 말이 붙어 있었다. 거절하면 뒤가 시끄러울 것이다.'}`;
  yield* lkAsk(P, '탐내는 눈', text, n, [
    { t: '선물을 돌려보내고 맞선다', h: '싸움이 될 수 있다', w: 1, go: function* (P, n) { i.meet(P, n, '아는 사람'); n.bond = -20; if (P.realm >= 1) { const g = i.makeNpc(P, `${n.name}의 호위 무사`, [0, 0], { martial: true }); const r = yield* i.fightAsk(P, g, '탐내는 눈', {}); if (!P.alive) return; if (r && r.win) { say(P, `호위 무사가 담장 밖으로 나가떨어졌다. 그 뒤로 ${J(n.name, '은는')} 내 앞에 다시 사람을 보내지 않았다. 고을에서는 내 칼을 두고 말이 많았다.`, 'ok'); i.addFame(P, 30); } else { say(P, '호위 무사에게 밀렸다. 그래도 끝내 선물은 받지 않았다. 몇 달 뒤 그 사람은 다른 고을로 갔다.', 'ng'); } } else say(P, '선물을 돌려보냈다. 몇 달 동안 장터에서 일이 꼬였다. 그래도 버텼다.', 'muted'); } },
    { t: '몸을 피해 한동안 고을을 떠난다', w: 0.7, go: function* (P, n) { P.wealth = Math.max(0, P.wealth - 1); say(P, '한 철을 먼 친척 집에서 지냈다. 돌아오니 그 사람은 다른 데로 눈을 돌린 뒤였다.', 'muted'); } },
    { t: '웃으며 선을 긋되 뒷배로 삼는다', h: '언변', w: 0.6, go: function* (P, n) { i.meet(P, n, '아는 사람'); if (i.check(P, '언변', 55).ok) { n.bond = 15; P.wealth += 2; i.addFame(P, 10); say(P, `"마음은 고맙게 받겠습니다." 선은 그었지만 차는 함께 마셨다. ${J(n.name, '은는')} 그 뒤로 내 일에 이따금 손을 써 주었다.`, 'ok'); } else { n.bond = -10; say(P, `말이 엇나갔다. ${J(n.name, '은는')} 놀림을 받았다며 이를 갈았다.`, 'ng'); } } },
  ]);
}
// 측실: 이름과 자리를 얻은 사내가 정실의 허락을 얻어 둘째 사람을 들인다. 허락을 못 얻으면 집안이 흔들린다
function* concubine(P, sp) {
  const i = I(), st = LST(P);
  let n = P.bonds.find(b => alive(b) && b !== sp && b.sex && b.sex !== P.sex && (b.age || 25) >= 17 && (b.age || 25) <= 45 && (b.bond || 0) >= 40 && (b.rels || []).some(r => ['정인', '마음에 둔 사람'].includes(r)) && !(b.rels || []).some(r => ['배우자', '측실', '가족', '자식'].includes(r)));
  let how = '';
  if (!n) {
    const W = pk(P, [{ r: '구해 준 여인', s: '몇 해 전 산적 손에서 구해 준 여인이 찾아왔다. 갈 곳이 없으니 곁에서 시중이라도 들겠다고 한다.' }, { r: '동맹 집안의 딸', s: '맹약을 맺은 집안에서 딸을 보내왔다. 두 집안을 잇자는 뜻이다. 정실 자리를 바라는 것은 아니라고 했다.' }, { r: '오래 곁을 지킨 시녀', s: '집안 일을 맡아 온 시녀가 여러 해 나를 마음에 두었다는 말을 정실이 먼저 꺼냈다.' }]);
    n = i.makeNpc(P, W.r, [-3, 0], { sex: 'f' }); n.sex = 'f'; n.age = Math.max(17, Math.min(P.age - 2, 18 + Math.floor(P.R() * 10))); i.fleshOut(P, n); i.meet(P, n, '마음에 둔 사람'); n.bond = 40; how = W.s;
  }
  st.conY = P.year; lcnt(P, 'concubine');
  const k = P.bonds.filter(b => alive(b) && (b.rels || []).includes('측실')).length;
  const text = `${how || `${J(n.name, '과와')}의 일이 정실 ${sp.name}의 귀에 들어갔다. ${J(n.name, '은는')} 정실 자리를 바라지 않는다며 곁에만 있게 해 달라고 한다.`} 집안 어른들은 「${P.force ? '세력을 거느린 사람' : '이름 있는 집'}에 측실 하나 둘은 흔한 일」이라 한다. 그래도 ${J(sp.name, '은는')} 말이 없다.`;
  yield* lkAsk(P, '두 번째 인연', text, n, [
    { t: `정실 ${sp.name}에게 먼저 털어놓고 허락을 구한다`, h: '언변. 정실의 마음이 깊을수록 쉽다', w: 1, go: function* (P, n) {
      if (i.check(P, '언변', 42 + k * 10, (sp.bond || 0) / 6).ok) {
        n.rels = (n.rels || []).filter(r => !['정인', '마음에 둔 사람', '아는 사람'].includes(r)).concat('측실', '가족'); n.family = true; n.home = P.place; n.bond = Math.max(n.bond || 0, 45);
        sp.bond = (sp.bond || 0) - 6;
        say(P, `${J(sp.name, '은는')} 밤새 말이 없다가 새벽에 입을 열었다. "당신 사람이면 내 사람이기도 하지요. 다만 이 집의 안주인은 나예요." 작은 상을 차려 ${J(n.name, '을를')} 들였다. ${J(n.name, '이가')} 정실에게 먼저 절을 올렸다.`, 'big');
        P.events.push(`${P.age}세에 ${J(n.name, '을를')} 측실로 들였다`); i.addAch(P, '두 번째 혼례'); LK.harem(P);
      } else {
        sp.bond = (sp.bond || 0) - 20; n.bond = (n.bond || 0) - 10;
        say(P, `${J(sp.name, '은는')} 그날 밤 친정으로 갔다. 열흘 만에 돌아와 한 마디만 했다. "그 사람 얼굴은 보고 싶지 않아요." ${J(n.name, '은는')} 말없이 고을을 떠났다.`, 'ng');
        n.rels = (n.rels || []).filter(r => !['정인', '마음에 둔 사람'].includes(r)).concat('헤어진 사람');
      }
    } },
    { t: '정실 몰래 곁에 둔다', w: 0.4, go: function* (P, n) { i.meet(P, n, '정인'); n.bond = (n.bond || 0) + 8; if (!P.flags.affair) P.flags.affair = { n: n.id, y: P.year, mate: sp.id }; say(P, `${J(n.name, '을를')} 고을 끝 작은 집에 두었다. 아직은 아무도 모른다.`, 'love'); LK.harem(P); } },
    { t: '마음을 접는다', w: 0.7, go: function* (P, n) { n.rels = (n.rels || []).filter(r => !['정인', '마음에 둔 사람'].includes(r)).concat('헤어진 사람'); n.bond = (n.bond || 0) - 10; sp.bond = (sp.bond || 0) + 6; say(P, `${J(n.name, '은는')} 고개를 숙이고 떠났다. ${J(sp.name, '은는')} 그날 저녁 내가 좋아하는 반찬을 올렸다. 아무것도 묻지 않았다.`, 'muted'); } },
  ]);
}
// 정실이 떠난 뒤 측실을 정실로 올릴지
function* raise(P, n) {
  LST(P).raiseY = P.year;
  yield* lkAsk(P, '빈 안방', `정실이 떠난 지 세 해가 지났다. 그동안 집안을 맡아 온 것은 ${J(n.name, '이다')}. 아이들도 그 사람을 어머니라 부른다. 집안 어른들이 정실 자리를 채우자고 한다.`, n, [
    { t: `${n.name}을 정실로 올린다`.replace(`${n.name}을`, J(n.name, '을를')), w: 1, go: function* (P, n) { n.rels = (n.rels || []).filter(r => r !== '측실'); const i = I(); if (i.wed) yield* i.wed(P, n); n.bond = (n.bond || 0) + 10; } },
    { t: '그대로 둔다', w: 0.5, go: function* (P, n) { say(P, `${J(n.name, '은는')} "지금이 좋습니다" 하고 웃었다. 안방은 비워 둔 채였다.`, 'muted'); } },
  ]);
}
LK.year = function* (P) {
  if (!P.alive || P.age < 16 || P.captivity || P.jail) return;
  LK.harem(P);
  if (P._askN && P._askN.y === P.year && P._askN.n >= 7) return;
  const st = LST(P), look = P.apt.풍모 || 50, sp = spouseOf(P), i = I();
  const mo0 = P.month; P.month = 2 + Math.floor(P.R() * 9);
  try {
    // 1) 비무에서 내게 눈이 갔던 사람
    const sm = P.bonds.find(n => n.lkSmit && !n.lkCame && P.year - n.lkSmit <= 3 && LK.eligible(P, n));
    if (sm && P.R() < 0.55) { yield* pretext(P, sm); return; }
    if (noWed(P)) return;
    const single = !sp && !(LIFE.loveOf && LIFE.loveOf(P)) && !(LIFE.SOC && LIFE.SOC.mourning && LIFE.SOC.mourning(P));
    // 2) 그림 한 장(용모 소문 혼담)
    if (single && look >= 66 && P.age >= 17 && P.age <= 32 && !(st.rumY > P.year - 6) && P.R() < 0.05 + (look - 66) / 300) { yield* portrait(P); return; }
    // 3) 탐내는 눈
    if (look >= 72 && P.age <= 36 && !(st.covY > P.year - 8) && P.R() < (P.sex === 'f' ? 0.05 : 0.025)) { yield* covet(P); return; }
    // 4) 측실: 이름·자리·재산이 있는 사내, 정실과 산 지 세 해 넘음, 다섯 해에 한 번, 셋까지
    const k = P.bonds.filter(b => alive(b) && (b.rels || []).includes('측실')).length;
    const status = P.force || i.stageOf(P.fame || 0) >= 2 || P.wealth >= 150 || (P.member && P.member.rank >= 3);
    if (sp && P.sex === 'm' && status && k < 3 && P.age >= 24 && P.age <= 55 && P.year - (P.married || P.year) >= 3 && !(st.conY > P.year - 5) && !P.flags.affair && P.R() < 0.13 + (look - 50) / 300) { yield* concubine(P, sp); return; }
    // 5) 정실이 떠난 집의 측실
    const cn = !sp && P.bonds.find(b => alive(b) && (b.rels || []).includes('측실'));
    if (cn && !(st.raiseY > P.year - 4) && !(LIFE.SOC && LIFE.SOC.mourning && LIFE.SOC.mourning(P)) && P.R() < 0.4) { yield* raise(P, cn); return; }
  } finally { if (P.alive) P.month = mo0; }
};
})();
