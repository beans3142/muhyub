// 세력전 고도화(2026-12-06, docs/phases/p30-war.md). LIFE.WAR
// 사용자 요청: 「세력전 고도화. 사기 시스템, 기세 시스템, 고수들의 대전, 실제 전략, 장비, 보급의 철·탄 등 다양한 전술적 요소」.
// 지휘하는 세력전(토벌·굴복, 먼저 쳐들어온 연합, 작은 세력 토벌, 동맹 원군)을 원정 몇 장면으로 푼다.
//   출정 준비(곳간에서 군량·철·탄, 철로 병장기 정비) → 행군(군량 소모, 겨울엔 탄) → 척후(적 계책 읽기·보급로 끊기·이간)
//   → 고수들의 대전(진 앞의 겨룸: 내가 나서거나 휘하 고수를 내보낸다) → 결전 몇 합(전술 상성·지형·날씨) → 추격·논공.
// 수치: 병력, 사기(0~100, 20 아래면 무너져 패주), 기세(-100~100, 합마다 위력에 곱), 장비(0~3), 보급(군량·철·탄).
// 결과는 groupFight와 같은 모양({ win, outcome, retreat, lost })이라 호출처의 뒤처리가 그대로 돈다.
// 소집되어 가는 전쟁(data/chainbook3.js war)에는 사기·기세만 가볍게 잇는다(chainBeat 등).
(function (root) {
const G = root, LIFE = G.LIFE;
if (!LIFE) return;
// 난이도 손잡이(2026-12-07 맞춤, docs/phases/p30-war.md 5장): 본산 결집 배율, 연합 배율, 저쪽 고수·무리 경지 바닥, 명분 없는 싸움의 사기 감점
const K = { rally: 0.75, rallyP: 0.15, coal: 1.3, dreadFloor: 0.95, champGap: 1, avgGap: 0.3, noCause: 6, champCap: 1.15, momIn: 20, read: 0.6, counter: 0.3, morW: 0.6, sharp: 0.9, leadAcc: [0.6, 0.3], dieP: [0.09, 0.18], tacW: 1.6, edge: 0.78 };
const W = LIFE.WAR = { host: P => host(P), K, legacy: false, stats: { camp: 0, win: 0, asks: 0, rounds: 0, rout: 0, routed: 0, died: 0, duel: 0, duelWin: 0, kinds: {}, kindWin: {}, maxAsk: 0 } };
const I = () => LIFE._in;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pick = (P, l) => l[Math.floor(P.R() * l.length)];

// ---------- 전술과 상성 ----------
// s: 짧은 이름, n: 선택지 글
const TAC = {
  정면: { s: '정면돌파', n: '정면으로 밀어붙인다' },
  기습: { s: '기습·야습', n: '밤을 틈타 야습을 건다' },
  매복: { s: '매복', n: '길목에 매복을 깐다' },
  화공: { s: '화공', n: '바람을 타고 불을 지른다' },
  포위: { s: '포위', n: '에워싸고 보급로를 끊는다' },
  수성: { s: '수성', n: '진을 굳혀 받아 낸다' },
  진법: { s: '진법', n: '진법을 펼쳐 맞선다' },
  이간: { s: '이간계', n: '이간계로 저쪽 장수들을 벌린다' },
};
const KEYS = Object.keys(TAC);
// [이기는 쪽, 지는 쪽, 배율]. 거꾸로는 1/배율. 적히지 않은 짝은 1
const BEAT = [
  ['정면', '이간', 1.25], ['정면', '포위', 1.25],
  ['기습', '진법', 1.3], ['기습', '포위', 1.2], ['기습', '화공', 1.25], ['기습', '정면', 1.1],
  ['매복', '정면', 1.35], ['매복', '기습', 1.4],
  ['화공', '매복', 1.4], ['화공', '수성', 1.3], ['화공', '진법', 1.2],
  ['포위', '수성', 1.4], ['포위', '매복', 1.2],
  ['수성', '정면', 1.35], ['수성', '기습', 1.15],
  ['진법', '정면', 1.3], ['진법', '매복', 1.15],
  ['이간', '수성', 1.2], ['이간', '진법', 1.25], ['이간', '매복', 1.1],
];
const M = {}; for (const a of KEYS) { M[a] = {}; for (const b of KEYS) M[a][b] = 1; }
for (const [a, b, v] of BEAT) { M[a][b] = v; M[b][a] = 1 / v; }
W.M = M; W.TAC = TAC; W.BEAT = BEAT; W.sweepLine = sweepLine;
// 압도한 싸움의 한 줄(2026-12-09 감사: 한 생에 '맞서 보기도 전에 무너졌다. 싸움이라 부를 것도 없었다' 27번, 240명이 267명을 그렇게 무너뜨림).
// 무엇이 압도했는지(머릿수인가 손속인가 앞장선 나인가), 어디서(땅·철), 누구를(관군·도적·연합·문파·몇 번째로 꺾인 상대) 따라 짠다. 글은 fresh로 돌린다
function sweepLine(P, x) {
  const { o, C, L, me, foe, T, B, h } = x, i = I(), J = i.J, fr = LIFE.fresh || ((P, k, l) => i.pk(P, l));
  const n0 = foe.men0.toLocaleString(), m0 = me.men.toLocaleString(), Ln = L && L.name || '저쪽 우두머리';
  const many = me.men >= foe.men0 * 1.8, even = !many && foe.men0 >= me.men * 0.8, solo = P.realm >= ((L && L.realm) || 0) + 2;
  const ter = (T && T.n) || '들판', se = B && B.se || '';
  const kind = /관군|관병|금의위/.test(o.foe) ? 'gov' : /의 적$|마적|해적|산채|녹림|도적/.test(o.foe) ? 'band' : o.coal || /연합|맹약/.test(o.foe) ? 'coal' : 'sect';
  const sw = P.flags.swept || (P.flags.swept = {}), again = sw[o.foe] || 0; sw[o.foe] = again + 1;
  // 앞머리: 누가 누구를 어디서
  const head = o.attack ? `${J(C.name, '이가')} ${LIFE.menWord(m0)}으로 ${ter}의 ${J(o.foe, '을를')} 쳤다.` : `${J(o.foe, '이가')} ${LIFE.menWord(n0)}으로 ${ter}까지 밀려왔다.`;
  // 무엇이 판을 갈랐나
  const how = solo ? [`앞장선 ${J(Ln, '이가')} 내 손에 한 번 꺾이자 ${LIFE.menWord(n0)}의 대열이 그대로 흩어졌다.`, `${Ln}${J(Ln, '과와').slice(-1)} 마주친 것은 한순간이었다. 우두머리가 밀려나는 것을 본 저쪽은 더 버티지 않았다.`, `내가 진 앞에 나서자 ${J(Ln, '이가')} 말머리를 돌렸다. 우두머리가 등을 보이자 저쪽 ${LIFE.menWord(n0)}도 따라 무너졌다.`]
    : many ? [`저쪽 ${LIFE.menWord(n0)}은 우리 머릿수를 보고 진을 펴기도 전에 흔들렸다.`, `우리 깃발이 ${J(ter, '을를')} 덮자 저쪽 ${LIFE.menWord(n0)} 가운데 칼을 뽑은 자가 절반도 안 되었다.`, `저쪽은 ${LIFE.menWord(n0)}. 에워싸기도 전에 뒷줄부터 달아났다.`]
    : even ? [`머릿수는 저쪽이 ${LIFE.menWord(n0)}으로 ${foe.men0 > me.men ? '더 많았지만' : '엇비슷했지만'} 손속이 달랐다. 첫 부딪침에 저쪽 앞줄이 통째로 꺾였다.`, `저쪽 ${LIFE.menWord(n0)}도 적은 수가 아니었다. 그러나 우리 쪽 앞줄 하나를 저쪽은 셋이 붙어도 막지 못했다.`, `${LIFE.menWord(n0)}이 ${J(ter, '을를')} 메웠지만 우리 앞줄이 한 번 밀고 들어가자 대열이 실처럼 풀렸다.`]
    : [`저쪽 ${LIFE.menWord(n0)}은 첫 부딪침에 무너졌다.`, `저쪽 ${LIFE.menWord(n0)}은 오래 버티지 못했다.`];
  // 땅·철이 거든 한 마디(있을 때만)
  const place = (o.attack ? { 산길: '좁은 산길이라 달아날 길도 하나뿐이었다.', 물가: '물가로 몰린 자들은 배를 찾다가 무기를 버렸다.', '성벽 아래': '성벽 위에서 버티던 자들이 문을 열고 나왔다.', 관문: '관문은 끝내 닫히지 못했다.', 초원: '초원이라 숨을 곳도 없었다.', 섬: '섬이라 물러설 곳도 없었다.' }
    : { 산길: '좁은 산길을 줄지어 오르던 저쪽은 앞줄이 꺾이자 뒷줄까지 밀려 내려갔다.', 물가: '물을 건너던 자들이 강 한가운데서 돌아섰다.', '성벽 아래': '저쪽은 성벽에 사다리 하나 걸지 못했다.', 관문: '관문 앞까지 온 자가 하나도 없었다.', 초원: '초원 너머로 흙먼지만 멀어졌다.', 섬: '배에서 내린 자들이 다시 배로 쫓겨 갔다.' })[ter];
  const sea = se === '겨울' ? '언 땅 위로 깃발이 떨어졌다.' : se === '여름' ? '한낮의 볕 아래 흙먼지만 자욱했다.' : '';
  // 누구였나
  const who = kind === 'gov' ? [`관군을 이끈 ${J(Ln, '은는')} 관인을 품에 안고 달아났다.`, `관군은 수레와 깃발을 버리고 고을로 물러갔다.`]
    : kind === 'band' ? [`${J(Ln, '은는')} 졸개들을 버려두고 산으로 숨었다.`, `도적 떼는 약탈한 짐을 길에 쏟고 흩어졌다.`]
    : kind === 'coal' ? [`연합의 깃발들이 저마다 다른 쪽으로 달아났다. 처음부터 한 몸이 아니었다.`, `${J(Ln, '은는')} 연합을 추스르려 했지만 먼저 등을 돌린 것은 저쪽 동맹들이었다.`]
    : [`${J(Ln, '은는')} 깃발을 버리고 달아났다.`, `${J(Ln, '이가')} 남은 사람을 수습해 본산 쪽으로 물러났다.`, `${o.foe}의 무사들이 칼을 땅에 꽂고 길을 비켰다.`];
  const tail = again ? [`${o.foe}에게는 ${again === 1 ? '두' : again === 2 ? '세' : '몇'} 번째 꺾임이다. 이번에도 버티지 못했다.`, `${J(o.foe, '은는')} 지난번 패배에서 일어서지 못한 채였다.`] : ['싸움이라 부를 것도 없었다.', '해가 기울기 전에 끝났다.', '우리 쪽은 다친 사람을 꼽을 만큼밖에 잃지 않았다.', '함성이 그치자 들리는 것은 말 울음뿐이었다.'];
  return [head, fr(P, 'sweepHow' + (solo ? 's' : many ? 'm' : even ? 'e' : 'x'), how), place && P.R() < 0.6 ? place : sea && P.R() < 0.4 ? sea : '', fr(P, 'sweepWho' + kind, who), fr(P, 'sweepTail' + (again ? 'a' : ''), tail)].filter(Boolean).join(' ');
}
// 지형(싸움터의 곳 종류). 수성·성벽 보정은 그 땅을 지키는 쪽만 받는다
const TER = {
  산: { n: '산길', 매복: 1.25, 기습: 1.1, 정면: 0.85, 진법: 0.9, 포위: 0.9 },
  물: { n: '물가', 화공: 1.25, 기습: 1.1, 포위: 0.85, 정면: 0.9 },
  성: { n: '성벽 아래', 수성: 1.3, 포위: 1.15, 정면: 0.85, 매복: 0.85 },
  관문: { n: '관문', 수성: 1.35, 정면: 0.8, 이간: 1.1 },
  진: { n: '들판', 진법: 1.15, 정면: 1.1, 매복: 0.85 },
  새외: { n: '초원', 기습: 1.2, 정면: 1.1, 수성: 0.85 },
  섬: { n: '섬', 화공: 1.15, 수성: 1.15, 포위: 1.1 },
};
const DEF_ONLY = new Set(['수성']);
// 날씨
const WEA = { 맑음: {}, 비: { 화공: 0.45, 기습: 1.1, 매복: 1.1, 진법: 0.9 }, 바람: { 화공: 1.35 }, 안개: { 기습: 1.25, 매복: 1.2, 정면: 0.9 }, 눈: { 화공: 0.6, 정면: 0.9, 포위: 1.1 } };
const SKY = { 봄: [['맑음', 5], ['비', 3], ['안개', 2]], 여름: [['맑음', 4], ['비', 4], ['바람', 2]], 가을: [['맑음', 5], ['바람', 3], ['안개', 2]], 겨울: [['맑음', 4], ['눈', 4], ['바람', 2]] };
const SKY_TXT = { 맑음: '하늘이 맑다', 비: '비가 뿌린다', 바람: '바람이 거세다', 안개: '안개가 깔렸다', 눈: '눈발이 날린다' };
// 저쪽의 버릇(세력 성향)
const STYLE = { 정: { 진법: 1.7, 수성: 1.3, 정면: 1.1 }, 마: { 정면: 1.5, 기습: 1.5, 화공: 1.3 }, 사: { 매복: 1.6, 기습: 1.4, 이간: 1.3 }, 암: { 이간: 1.8, 기습: 1.4, 매복: 1.2 }, 중: { 수성: 1.4, 정면: 1.2 }, 관: { 진법: 1.4, 포위: 1.4 } };
// 척후가 반만 읽었을 때 드러나는 결
const KIND = { 정면: '힘으로 오는 수', 기습: '몸을 숨기는 수', 매복: '몸을 숨기는 수', 수성: '버티는 수', 진법: '버티는 수', 화공: '꾀를 쓰는 수', 포위: '꾀를 쓰는 수', 이간: '꾀를 쓰는 수' };
// 장비 등급
const EQN = ['허술함', '보통', '정예', '정병'], EQK = [0.85, 1, 1.15, 1.3];
W.EQN = EQN;
// 무리 한 사람의 값: 경지 눈금(life.js BASEV)을 로그로 잇는다
const BV = LIFE.BASEV;
const lv = a => { a = clamp(a, 0, 8); const f = Math.floor(a), c = Math.min(8, f + 1); return Math.log(BV[f]) + (a - f) * (Math.log(BV[c]) - Math.log(BV[f])); };

// ---------- 보급 ----------
const PRICE = { 식: 2, 철: 5, 탄: 1.5 };
const UNIT = { 식: '섬', 철: '짐', 탄: '짐' };
function host(P) { return P.force || (P.warHost = P.warHost || {}); }
function store(P) { const h = host(P); h.sup = h.sup || { 식: 0, 철: 0, 탄: 0 }; return h.sup; }
W.store = store;
const priceK = P => ((G.REGIONS || {})[P.region] || {}).price || 1;
const cost = (P, k, n) => Math.round(Math.max(0, n) * PRICE[k] * priceK(P));
const purse = P => (P.force ? P.force.treasury || 0 : 0) + P.wealth;
function pay(P, n) { // 곳간 먼저, 모자라면 내 돈
  n = Math.round(n); const f = P.force; let left = n;
  if (f) { const t = Math.min(f.treasury || 0, left); f.treasury = (f.treasury || 0) - t; left -= t; }
  const t2 = Math.min(P.wealth, left); P.wealth -= t2; left -= t2; return n - left;
}
// 필요한 만큼 사들인다. 돈이 모자라면 살 수 있는 만큼만
function buy(P, want) {
  const s = store(P); let spent = 0; const got = {};
  for (const k of ['식', '탄', '철']) {
    const need = Math.max(0, Math.ceil((want[k] || 0) - s[k])); if (!need) continue;
    const unit = PRICE[k] * priceK(P), can = Math.min(need, Math.floor(purse(P) / unit)); if (can <= 0) continue;
    spent += pay(P, can * unit); s[k] += can; got[k] = can;
  }
  return { spent, got };
}
const supN = (n, u) => n >= 1 ? `${LIFE.nativeN(n)} ${u}` : '바닥'; // 곳간에 남은 것은 말로 센다
const supTxt = s => `군량 ${supN(s.식, '섬')} · 철 ${supN(s.철, '짐')} · 탄 ${supN(s.탄, '짐')}`;
W.supTxt = supTxt;

// 해마다: 돈줄·영지에서 조금 들어오고, 묵은 군량은 조금 상한다. 반연합이 서 있으면 보급로를 노린다
W.year = function (P) {
  const i = I(), C = i.commandOf && i.commandOf(P); if (!C) return;
  const s = store(P), h = host(P), men = Math.max(10, P.force ? P.force.men : C.men || 30);
  const kind = P.force ? P.force.kind : '문파', biz = (P.force && P.force.biz) || [], won = ((P.unify || {}).won || []).length;
  let f = Math.ceil(men / 12) + won * 4, fe = Math.ceil(men / 60) + won, ch = Math.ceil(men / 40) + 1;
  if (kind === '산채') f = Math.ceil(f * 1.3); if (kind === '상단') { fe *= 2; ch *= 2; } if (kind === '교단') f = Math.ceil(f * 1.15);
  if (biz.includes('land') || biz.includes('village') || biz.includes('protect')) f += Math.ceil(men / 20);
  if (biz.includes('escort') || biz.includes('goods') || biz.includes('toll')) { fe += Math.ceil(men / 80); ch += Math.ceil(men / 80); }
  s.식 = Math.min(men * 1.5, Math.round(s.식 * 0.9) + f); s.철 = Math.min(men, s.철 + fe); s.탄 = Math.min(men, s.탄 + ch);
  if (h.eq == null) h.eq = 1;
  h.mom = Math.round((h.mom || 0) * 0.5); // 기세는 해가 바뀌면 반으로 식는다
  const U = P.unify;
  if (U && U.coal && P.R() < 0.3 && s.식 > 10) {
    const lost = Math.round(s.식 * 0.3); s.식 -= lost;
    i.say(P, `반${C.name} 연합의 기병이 곳간으로 가던 수레를 덮쳤다. 군량 ${lost}섬이 불탔다.`, 'ng', P.month);
  }
};
// 장터에서 사들이기(기회 목록에 하나)
W.offers = function (P) {
  const i = I(), C = i.commandOf && i.commandOf(P); if (!C || P.age < 20) return [];
  const h = host(P), s = store(P), men = Math.max(10, i.myMen(P));
  if (P.year - (h.buyY ?? -9) < 1) return [];
  const want = { 식: Math.ceil(men / 25) * 3, 철: Math.ceil(men / 15), 탄: Math.ceil(men / 30) };
  const c = cost(P, '식', want.식 - s.식) + cost(P, '철', want.철 - s.철) + cost(P, '탄', want.탄 - s.탄);
  if (c < 20 || purse(P) < c * 0.5) return [];
  return [{ n: '장터에서 군량·철·탄을 사들인다', hint: `원정 한 번 치를 만큼 채운다. 약 ${i.money(c)}. 지금 ${supTxt(s)}`, go: function* () {
    h.buyY = P.year; const r = buy(P, want);
    i.say(P, r.spent ? `${P.force ? P.force.name + '의 ' : ''}총관이 장터를 돌았다. ${Object.entries(r.got).map(([k, n]) => `${k === '식' ? '군량' : k} ${supN(n, UNIT[k])}`).join(', ')}을 들였다. ${i.money(r.spent)}이 나갔다. 이제 ${supTxt(s)}.` : '장터를 돌았지만 값이 맞지 않아 빈손으로 돌아왔다.', r.spent ? 'ok' : 'muted', P.month);
  } }];
};

// ---------- 원정 ----------
function seasonOf(m) { return m <= 2 || m === 12 ? '겨울' : m <= 5 ? '봄' : m <= 8 ? '여름' : '가을'; }
function skyRoll(P, se) { const l = SKY[se]; let r = P.R() * l.reduce((a, x) => a + x[1], 0); for (const [k, w] of l) if ((r -= w) <= 0) return k; return '맑음'; }
function terOf(home) { const p = home && (G.PLACES2 || {})[home]; if (!p) return '진'; if (p.t === '새외' || ((G.REGIONS || {})[p.r] || {}).zone === '새외') return '새외'; return TER[p.t] ? p.t : '진'; }
const mor2 = v => v >= 75 ? '드높다' : v >= 55 ? '굳건하다' : v >= 35 ? '흔들린다' : '무너지기 직전이다';
const mom2 = v => v >= 50 ? '기세가 하늘을 찌른다' : v >= 15 ? '기세가 우리 쪽이다' : v > -15 ? '기세는 아직 어느 쪽도 아니다' : v > -50 ? '기세가 저쪽으로 기운다' : '기세가 완전히 저쪽이다';
function status(B) {
  const s = B.sup, me = B.me, f = B.foe;
  return `<div class="sense">우리 ${LIFE.menWord(me.men)} · 사기가 ${mor2(me.mor)} · 기세 ${B.mom >= 15 ? '우리가 몰아친다' : B.mom > 4 ? '우리 쪽으로 기울었다' : B.mom <= -15 ? '저쪽에 밀린다' : B.mom < -4 ? '저쪽으로 기울었다' : '팽팽하다'} · 장비 ${EQN[me.eq]} · ${supTxt(s)}<br>저쪽 ${LIFE.menWord(f.men)} · 사기가 ${mor2(f.mor)}${f.sup < 1 ? ' · 보급이 끊겼다' : ''}</div>`;
}
// 걷는 화면에서는 앞서 읽은 형편을 물을 때마다 되풀이하지 않는다. 눈에 띄게 달라졌을 때만 다시 적는다(2026-12-31 손 플레이: 「우리 열댓 명」이 싸움 앞뒤로 네 번 나왔다)
const shift9 = B => { const t = status(B); if (B.shown9 === t) return ''; B.shown9 = t; return t; };
// 무리의 힘(머릿수^0.6 × 경지 값^0.12)과 고수 전력(무위)
const troops = side => Math.pow(Math.max(1, side.men), 0.6) * Math.exp(lv(side.avg) * 0.12);
// 고수 전력: 무위 비^0.12, 0.6~1.6배 안에서(주인공의 무위는 같은 경지 상대보다 크게 나와 그대로 두면 대군 싸움을 혼자 정한다)
const champK = (a, b) => clamp(Math.pow(a / Math.max(1, b), 0.12), 1 / K.champCap, K.champCap);
const morK = m => 1 - K.morW / 2 + K.morW * clamp(m, 0, 100) / 100;
function tacMul(B, t, mine, sky) {
  const def = mine ? !B.o.attack : B.o.attack, T = TER[B.ter] || {};
  let k = (DEF_ONLY.has(t) && !def) ? 0.9 : (T[t] || 1);
  k *= (WEA[sky] || {})[t] || 1;
  return k;
}
function foeWeights(B, avail) {
  const st = STYLE[B.o.t] || {}, w = {};
  for (const t of avail) { w[t] = (st[t] || 1) * tacMul(B, t, false, B.sky); if (t === '수성' && !B.o.attack) w[t] *= 1.6; }
  // 영리한 장수는 지난 합에 내가 쓴 수를 꺾는 수를 고른다
  if (B.last && B.foe.cunning) for (const t of avail) w[t] *= Math.pow(M[t][B.last], 2);
  return w;
}
function wpick(P, w) { const e = Object.entries(w); let r = P.R() * e.reduce((a, x) => a + x[1], 0); for (const [k, v] of e) if ((r -= v) <= 0) return k; return e[0][0]; }
function foeAvail(B) { return KEYS.filter(t => !(t === '포위' && B.foe.men < B.me.men * 0.8) && !(t === '이간' && B.foe.used.이간) && !(t === '화공' && B.sky === '비')); }
function myAvail(B) {
  const s = B.sup, need = Math.ceil(B.me.men / 40);
  const l = ['정면'];
  if (B.mom >= -20 || B.read >= 1) l.push('기습');
  if (['산', '물', '진', '관문'].includes(B.ter) || B.read >= 1) l.push('매복');
  if (s.탄 >= need && B.sky !== '비') l.push('화공');
  if (B.o.attack && B.me.men >= B.foe.men * 0.8) l.push('포위');
  l.push('수성');
  if (B.me.eq >= 2 || B.zhi >= 55) l.push('진법');
  if (!B.me.used.이간 && B.zhi >= 45) l.push('이간');
  return l;
}
function hintOf(B, t) {
  const strong = KEYS.filter(x => M[t][x] > 1.05).map(x => TAC[x].s), weak = KEYS.filter(x => M[t][x] < 0.95).map(x => TAC[x].s);
  const k = tacMul(B, t, true, B.sky), T = TER[B.ter];
  const bits = [];
  if (B.known) bits.push(`저쪽 ${TAC[B.known].s}에 ${M[t][B.known] > 1.05 ? '유리' : M[t][B.known] < 0.95 ? '불리' : '비등'}`);
  bits.push(`강: ${strong.join('·') || '없음'} / 약: ${weak.join('·') || '없음'}`);
  if (k >= 1.1) bits.push(`${T.n}·날씨가 돕는다`); else if (k <= 0.9) bits.push(`${T.n}·날씨가 맞지 않는다`);
  if (t === '화공') bits.push(`탄 ${Math.ceil(B.me.men / 40)}짐`);
  return bits.join(' · ');
}
// 자동 선택: 아는 수가 있으면 그것을 꺾는 수, 모르면 저쪽 버릇의 기댓값
function autoTac(P, B, avail) {
  const fw = foeWeights(B, foeAvail(B)), tot = Object.values(fw).reduce((a, b) => a + b, 0) || 1;
  let best = avail[0], bv = -1;
  for (const t of avail) {
    const exp = B.known ? M[t][B.known] : Object.entries(fw).reduce((a, [f, w]) => a + M[t][f] * w / tot, 0);
    const v = exp * tacMul(B, t, true, B.sky) * (0.95 + P.R() * 0.1); if (v > bv) { bv = v; best = t; }
  }
  return best;
}

// 합 하나의 글: 내 수가 먹혔을 때 / 막혔을 때
const OKT = {
  정면: ['북소리에 맞춰 한 덩어리로 밀고 들어갔다. 저쪽 앞줄이 뒤로 밀렸다.', '방패를 맞대고 그대로 들이받았다. 저쪽 대열에 금이 갔다.'],
  기습: ['자정이 지나 횃불 없이 개울을 건넜다. 막사에서 뛰쳐나온 저쪽이 칼을 찾느라 허둥댔다.', '새벽 안개를 타고 저쪽 진 뒤편으로 들어갔다. 말들이 놀라 날뛰었다.'],
  매복: ['골짜기 양쪽 비탈에 숨어 숨을 죽였다. 저쪽 행렬이 한가운데 들어서자 한꺼번에 쏟아져 내려갔다.', '갈대밭에 엎드려 기다렸다. 저쪽 선봉이 지나간 뒤 허리를 끊었다.'],
  화공: ['바람이 저쪽으로 돌자 기름 먹인 화살을 날렸다. 목책과 막사가 한꺼번에 타올랐다.', '마른 풀더미에 불을 놓았다. 연기에 눈이 먼 저쪽이 우왕좌왕했다.'],
  포위: ['저쪽 진을 세 겹으로 둘렀다. 물 길으러 나온 자들까지 붙잡았다. 저쪽 진에서 밥 짓는 연기가 줄었다.', '나루와 고갯길을 막았다. 저쪽 군량 수레가 돌아섰다.'],
  수성: ['목책 뒤에서 버텼다. 들이친 저쪽이 창끝에 걸려 쓰러졌다.', '진문을 닫고 활과 돌로 받아 냈다. 저쪽 사다리가 셋 넘어갔다.'],
  진법: ['깃발 신호에 따라 진이 갈라졌다가 닫혔다. 안으로 들어온 저쪽이 갇혔다.', '앞줄과 뒷줄이 번갈아 나서며 쉬지 않고 찔렀다. 저쪽이 틈을 찾지 못했다.'],
  이간: ['저쪽 장로 하나에게 보낸 거짓 서신이 걸려들었다. 저쪽 진에서 서로 칼을 겨누는 소리가 났다.', '저쪽 부장에게 금을 보냈다는 소문을 흘렸다. 저쪽 수장이 그 부장을 뒤로 물렸다.'],
};
const NGT = {
  정면: ['밀고 들어갔지만 저쪽이 미리 알고 있었다. 양옆에서 칼이 들어왔다.', '정면으로 부딪쳤다. 저쪽 대열이 생각보다 단단했다.'],
  기습: ['야습을 나갔지만 저쪽 진은 비어 있었다. 돌아오는 길에 저쪽이 기다리고 있었다.', '개울을 건너다 저쪽 보초에게 들켰다. 북이 울렸다.'],
  매복: ['하루를 꼬박 숨어 기다렸지만 저쪽은 오지 않았다. 지친 몸으로 돌아왔다.', '매복이 들켰다. 비탈 위에서 저쪽 화살이 먼저 쏟아졌다.'],
  화공: ['불을 놓자마자 바람이 바뀌었다. 연기가 우리 쪽으로 밀려왔다.', '불길이 오르기 전에 저쪽이 물을 끼얹었다. 탄만 날렸다.'],
  포위: ['두른 줄이 얇았다. 저쪽이 한쪽을 뚫고 나와 우리 옆구리를 쳤다.', '에워싸느라 흩어진 사이 저쪽이 한곳을 골라 들이쳤다.'],
  수성: ['진을 굳히고 기다렸지만 저쪽은 서두르지 않았다. 진 안의 군량만 줄었다.', '목책 한쪽이 무너졌다. 저쪽이 그리로 몰려들었다.'],
  진법: ['진이 채 짜이기 전에 저쪽이 들이쳤다. 깃발 신호가 엇갈렸다.', '진을 펼쳤지만 저쪽이 움직이지 않는 곳을 골라 쳤다.'],
  이간: ['보낸 서신이 저쪽 수장 손에 바로 들어갔다. 저쪽이 오히려 더 단단히 뭉쳤다.', '이간계가 들통났다. 붙잡힌 밀정의 목이 진 앞에 걸렸다.'],
};
// 척후가 미리 본 저쪽 채비
const PLAN = { 정면: '북과 깃발을 앞에 모은다. 정면으로 밀고 올 채비다', 기습: '저녁마다 말에 재갈을 물린다. 밤에 칠 채비다', 매복: '골짜기 쪽으로 사람을 빼돌린다. 길목에 숨을 채비다', 화공: '기름 단지와 마른 섶을 나른다. 불을 쓸 채비다', 포위: '좌우 날개를 넓게 벌린다. 에워쌀 채비다', 수성: '목책을 한 겹 더 두른다. 버틸 채비다', 진법: '깃발 신호를 맞춰 본다. 진법을 펼칠 채비다', 이간: '우리 진 쪽으로 장사치 차림의 사람을 들여보낸다. 이간할 채비다' };
const FOET = { 정면: '저쪽은 북을 울리며 정면으로 몰려왔다.', 기습: '저쪽은 밤을 틈타 기습해 왔다.', 매복: '저쪽은 길목에 매복을 깔았다.', 화공: '저쪽은 불화살을 준비했다.', 포위: '저쪽은 우리를 에워싸려 날개를 넓혔다.', 수성: '저쪽은 진을 굳히고 나오지 않았다.', 진법: '저쪽은 깃발을 세우고 진법을 펼쳤다.', 이간: '저쪽은 우리 진에 거짓 소문을 퍼뜨렸다.' };

// 휘하 고수: 수하·제자·사제·의형제 가운데 경지 있는 사람
function myChamps(P) {
  const i = I(); return i.relPeople(P, ['수하', '제자', '사제', '사매', '의형제', '호법']).filter(b => (b.realm || 0) >= 2 && (b.age == null || (b.age >= 16 && b.age <= 75)) && !b.captive && b.g != null).sort((a, b) => b.realm - a.realm).slice(0, 2);
}
const odds2 = p => p > 0.75 ? '이길 만하다' : p > 0.5 ? '조금 앞선다' : p > 0.3 ? '버겁다' : '승산이 적다';

// 원정 하나. o = { foe: 이름, fid, t: 성향, leader, men, avg, home, attack, cause, kind, short, prestige }
W.campaign = function* (P, o) {
  const i = I();
  if (W.legacy) return yield* i.groupFight(P, { men: o.men, avg: o.avg, leader: o.leader });
  if (!o.home && o.fid) o.home = (P.world && P.world.F && P.world.F[o.fid] && P.world.F[o.fid].home) || (i.facDef(o.fid) || {}).at || null;
  if (P.card) P.card.intro = Math.max(P.card.intro || 0, 1); // 「○○라면 들어 본 이름이다」는 한 원정 안에서 한 번까지(facIntro는 카드당 2줄)
  const st = W.stats; st.camp++; st.kinds[o.kind] = (st.kinds[o.kind] || 0) + 1;
  P.flags.warN = (P.flags.warN || 0) + 1;
  const C = i.commandOf(P) || { name: '내 무리' }, h = host(P), s = store(P), L = o.leader;
  if (h.eq == null) h.eq = 1;
  const men0 = Math.max(1, Math.min(o.cap || Infinity, i.myMen(P) + (i.allyHelp ? i.allyHelp(P) : 0))); // cap: 원군·작은 토벌에는 한 갈래만 보낸다
  const myAvg = Math.max(0.6, P.realm * 0.4 + (P.force ? P.force.avg || 1 : Math.max(1, P.realm - 2)) * 0.6 - 0.3);
  const good = P.align >= 0, infam = Math.max(0, i.stageOf(P.infamy) - i.stageOf(P.fame));
  const me = { men: men0, avg: myAvg, eq: h.eq, mor: clamp(45 + Math.min(15, P.realm * 2) + i.stageOf(P.fame) * 2 + (o.cause ? 8 : o.attack ? -10 - K.noCause : 5) - (good ? infam * 4 : 0), 25, 85), used: {}, lost: 0 };
  // 큰 세력은 내 급에 맞는 고수(태상장로·호법)를 진 앞에 세운다
  const big = (o.attack && (o.prestige || 1) >= 2) || o.kind === 'dread', cLo = Math.max(1, L.realm - 1, big ? P.realm - K.champGap : 0);
  const foeChamp = i.makeNpc(P, `${o.foe}의 고수`, [-1, 0], o.fid && i.facDef(o.fid) ? { fac: i.facDef(o.fid) } : { band: [cLo, Math.max(cLo, L.realm)] }); /* 저쪽 고수는 저쪽 세력의 장로급이다(내 경지를 따르지 않는다) */ foeChamp.org = o.foe; if (o.fid) foeChamp.fid = o.fid;
  // 본산이 위태로우면 속가 제자와 이웃 동맹이 몰려온다(위상 2: 내 병력의 0.65배, 위상 3: 0.8배까지)
  const coalK = o.coal ? K.coal : 1;
  const rally = o.attack && (o.prestige || 1) >= 2 ? Math.round(men0 * (K.rally + K.rallyP * o.prestige) * coalK * (0.85 + P.R() * 0.3)) : !o.attack && o.kind === 'dread' ? Math.round(men0 * K.dreadFloor * coalK * (0.85 + P.R() * 0.3)) : 0;
  if (rally > o.men) o.men = rally;
  if (big) o.avg = Math.max(o.avg, myAvg - K.avgGap); else if (o.kind === 'ally') o.avg = Math.max(o.avg, myAvg - 2 * K.avgGap); // 맹약의 적도 맹우를 칠 만한 무리다 // 본산·연합의 무리는 오합지졸이 아니다
  const foe = { men: o.men, men0: o.men, avg: o.avg, eq: clamp(Math.max((o.prestige || 1) >= 3 ? 2 : 1, big ? h.eq : 0), 0, 3), /* 큰 세력은 병장기도 내 급으로 갖춘다 */ mor: clamp(55 + (o.prestige || 1) * 4 + (o.attack ? 8 : 0) + (o.attack && !o.cause ? K.noCause : 0), 30, 85), used: {}, sup: 1, cunning: L.realm >= 5 || P.R() < 0.3, champs: [L, foeChamp] };
  // 고수 전력: 맨 앞의 고수 + 나머지의 30%
  const myCh = [P].concat(myChamps(P));
  const cw = (arr, f) => { const v = arr.filter(x => x && (x === P ? P.alive : x.alive !== false)).map(f).sort((a, b) => b - a); return v.length ? v[0] + v.slice(1).reduce((a, b) => a + b * 0.3, 0) : 1; };
  const myW = x => x === P ? i.wuwei(P) : i.npcWuwei(x), foeW = x => i.npcWuwei(x);
  const B = { o, me, foe, sup: s, mom: clamp((h.mom || 0) + Math.min(12, (h.streak || 0) * 4) + (!o.attack && P.force && P.place === P.force.home && LIFE.EST ? LIFE.EST.guard(P) * 3 : 0), -30, 30), read: 0, known: null, ter: o.attack ? terOf(o.home) : terOf(P.force && P.force.home || P.place), se: seasonOf(P.month), sky: '맑음', zhi: i.baseOf ? i.baseOf(P, '지략') : 50, asks: 0, last: null, leaderDown: false };
  B.sky = skyRoll(P, B.se);
  const T = TER[B.ter];
  const insight = LIFE.V ? LIFE.V.insight(P, '수읽기') : 50;
  const log = (t, c) => i.say(P, t, c || 'act', P.month);
  let routed = 0, retreat = false; // end()가 언제 불려도 읽을 수 있게 먼저 둔다
  // 묻기. 자동 진행은 묻지 않고 고른다
  function* ask(title, text, opts, auto) {
    log(text.replace(/<div class="sense">[\s\S]*<\/div>/, '').trim());
    let ch = auto;
    if (!LIFE.AUTO.delegated(P)) { B.asks++; st.asks++; ch = yield { ask: title, text: text + (P.walks ? shift9(B) : status(B)), who: L, npc: L, month: P.month, options: opts.map(x => [x[0], x[1] || '', 'fore']) }; if (!Number.isInteger(ch) || !opts[ch]) ch = 0; }
    i.say(P, `▸ ${opts[ch][0]}`, 'pick', P.month); return ch;
  }
  // 진중의 일(engine/combat/warlife.js): 주목도·군사·적의 계책이 이 판을 건드린다
  const WL = W.L, X = { B, me, foe, L, s, o, h, log, ask, insight, foeChamp, champ: null, strat: null };
  if (WL) WL.begin(P, X);
  // 압도(2026-12-09 사용자: 힘 차이가 압도적이면 그냥 쓸어버린다. 한 줄, 고를 것 없음). 무리의 값(경지 눈금 × 머릿수)과 앞장선 고수의 값을 합해 여섯 배를 넘거나,
  // 내가 저쪽 우두머리보다 두 경지 위이고 무리도 두 배를 넘으면 원정 장면을 열지 않는다. 사기·장비·사람을 조금만 잃고 끝난다
  { const army = (m, a) => m * Math.exp(lv(a)), mine = army(me.men, myAvg) * EQK[me.eq] + cw(myCh, myW) * 3, theirs = army(foe.men, foe.avg) * EQK[foe.eq] + cw(foe.champs, foeW) * 3;
    const ratio = mine / Math.max(1, theirs);
    if (ratio >= 6 || (P.realm >= L.realm + 2 && ratio >= 2)) {
      st.sweep = (st.sweep || 0) + 1; B.sweep = true; routed = 1;
      me.lost = Math.round(Math.min(me.men * 0.02, foe.men * 0.03 * (P.R() + 0.3))); foe.men = Math.round(foe.men * (0.2 + P.R() * 0.2)); me.mor = Math.min(95, me.mor + 5);
      log(sweepLine(P, { o, C, L, me, foe, T, B, h }), 'ok');
      return end(true, false);
    } }
  
  // 0. 앞머리
  const head = o.attack ? `${J(C.name, '이가')} ${LIFE.menWord(me.men)}으로 ${J(o.foe, '을를')} 치러 나선다. 저쪽은 ${LIFE.menWord(o.men)}${rally === o.men ? (o.coal ? '(연합의 깃발 아래 여러 문파의 무사들이 모였다)' : '(본산이 위태롭다는 말에 속가 제자와 이웃 동맹이 몰려왔다)') : ''}, 앞장선 자는 ${J(L.name, '이다')}. 싸울 땅은 ${o.foe}의 ${T.n}, 때는 ${B.se}이다.`
    : `${J(o.foe, '이가')} ${LIFE.menWord(o.men)}을 이끌고 왔다. 우리는 ${LIFE.menWord(me.men)}. 싸울 땅은 우리 ${T.n}, 때는 ${B.se}이다.`;

  // 1. 출정 준비: 보급 사들이기와 병장기
  const march = o.attack ? (() => { const a = G.PLACES2[P.place], b = G.PLACES2[o.home]; const d = a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 80; return d < 60 ? 1 : d < 160 ? 2 : 3; })() : 0;
  const winter = B.se === '겨울';
  const needF = Math.ceil(me.men / 25) * (march + 1), needC = winter ? Math.ceil(me.men / 40) * Math.max(1, march) : 0;
  const eqIron = Math.ceil(me.men / 15), eqCoal = Math.ceil(me.men / 30);
  if (!o.short) {
    const fillC = cost(P, '식', needF - s.식) + cost(P, '탄', needC - s.탄);
    const eqC = fillC + cost(P, '철', eqIron - s.철) + cost(P, '탄', eqCoal + needC - s.탄) - cost(P, '탄', needC - s.탄);
    const opts = [], has = purse(P);
    opts.push(fillC > 0 ? ['곳간을 열어 군량과 탄을 채운다', `군량 ${needF}섬${needC ? `·탄 ${needC}짐` : ''}이 든다. 모자란 것을 사는 값 ${i.money(fillC)}${has < fillC ? '(다 사기엔 모자란다)' : ''}`, 'fill'] : ['보급을 점검하고 떠난다', `군량 ${needF}섬${needC ? `·탄 ${needC}짐` : ''}이 든다. 곳간에 넉넉하다`, 'fill']);
    if (me.eq < 3) opts.push(['철을 들여 병장기를 벼린다', `장비 ${EQN[me.eq]}→${EQN[me.eq + 1]}. 철 ${eqIron}짐·탄 ${eqCoal}짐. 보급까지 ${i.money(Math.max(0, eqC))}${has < eqC ? '(모자란다)' : ''}`, 'eq']);
    if (o.attack) opts.push(['있는 것만 들고 서둘러 떠난다', `저쪽이 채 준비하지 못한다(기세가 오른다). ${s.식 < needF ? `곳간 군량 ${Math.round(s.식)}섬으로는 길에서 굶는다` : '군량은 곳간 것으로 된다'}`, 'rush']);
    else opts.push(['있는 것으로 맞는다', '은자를 아낀다', 'keep']);
    if (o.cause && o.attack) opts.push(['격문을 돌려 명분을 알린다', `명분: ${o.cause}. 사기가 오르고 저쪽이 흔들린다. 저쪽도 사람을 더 모은다`, 'cause']);
    const auto = (() => { const k = opts.findIndex(x => x[2] === 'eq'); if (k >= 0 && me.eq < 2 && has >= eqC * 1.5) return k; if (fillC > 0 && has >= fillC) return 0; const c = opts.findIndex(x => x[2] === 'cause'); if (c >= 0) return c; return fillC > 0 ? opts.findIndex(x => x[2] === 'rush' || x[2] === 'keep') : 0; })();
    const ch = yield* ask('출정 준비', `${head} 떠나기 전, ${P.force ? P.force.name + '의 ' : ''}총관이 장부를 들고 왔다. 곳간에 ${supTxt(s)}, 은자 ${i.money(purse(P))}.`, opts, auto);
    const k = opts[ch][2];
    if (k === 'fill' || k === 'eq') { const r = buy(P, { 식: needF, 탄: needC + (k === 'eq' ? eqCoal : 0), 철: k === 'eq' ? eqIron : 0 }); if (r.spent) log(`${i.money(r.spent)}을 풀어 ${Object.entries(r.got).map(([x, n]) => `${x === '식' ? '군량' : x} ${n}${UNIT[x]}`).join(', ')}을 들였다.`, 'muted'); }
    if (k === 'eq') { if (s.철 >= eqIron && s.탄 >= eqCoal) { s.철 -= eqIron; s.탄 -= eqCoal; me.eq = h.eq = Math.min(3, me.eq + 1); log(`대장간 화덕이 사흘 밤낮 꺼지지 않았다. 창날을 새로 갈고 갑옷 끈을 바꿨다. 병장기가 ${J(EQN[me.eq], '이가')} 되었다.`, 'ok'); } else log('철이 모자라 병장기를 다 벼리지 못했다.', 'ng'); }
    if (k === 'rush') { B.mom += 15; log('밤새 짐을 꾸려 새벽에 떠났다. 저쪽은 우리가 이리 빨리 올 줄 몰랐다.', 'ok'); }
    if (k === 'cause') { me.mor += 10; foe.mor -= 6; foe.men = Math.round(foe.men * 1.08); log(`격문이 고을마다 나붙었다. "${o.cause}." 우리 쪽 사람들이 칼자루를 고쳐 쥐었다. 저쪽은 이웃에서 사람을 더 불렀다.`, 'ok'); }
  } else log(head);

  // 2. 행군: 군량과 탄을 쓴다. 모자라면 사기가 떨어지고 사람이 빠진다
  if (march) {
    const nf = Math.ceil(me.men / 25) * march, nc = winter ? Math.ceil(me.men / 40) * march : 0;
    const fs = Math.max(0, nf - s.식) / nf, cs = nc ? Math.max(0, nc - s.탄) / nc : 0;
    s.식 = Math.max(0, s.식 - nf); s.탄 = Math.max(0, s.탄 - nc);
    const lines = [`${LIFE.nativeN ? LIFE.nativeN(march * 4) + ' 날' : '며칠'} 길이었다.`]; let asked = false; // 플레이어 글에 숫자를 쓰지 않는다
    if (fs > 0) {
      const dz = Math.round(me.men * 0.15 * fs); me.mor -= Math.round(25 * fs); me.men -= dz; me.lost += dz;
      if (!o.short && fs >= 0.3) {
        const opts = [['근처 고을에서 거둬들인다', '굶주림은 면한다. 이름이 검어진다'], ['말을 잡고 허리띠를 졸라맨다', '사기가 더 떨어진다'], ['다친 이와 늙은이를 돌려보낸다', '머릿수가 준다. 남은 이는 먹는다']];
        asked = true; const ch = yield* ask('행군', `${lines[0]} 사흘째부터 군량이 바닥났다. 밤마다 몇씩 진을 빠져나갔다.${dz ? ` 벌써 ${LIFE.menWord(dz)}이 없다.` : ''}`, opts, good ? 2 : 0);
        if (ch === 0) { me.mor += 12; s.식 += Math.ceil(me.men / 25); i.addFame(P, 40 * (1 + (o.prestige || 1)), 'infamy'); if (good) P.align = clamp(P.align - 5, -100, 100); log('고을 곳간 문을 부쉈다. 울며 매달리는 노인을 떼어 내고 쌀가마를 실었다.', 'ng'); }
        else if (ch === 1) { me.mor -= 6; log('말 다섯 필을 잡았다. 죽 한 그릇씩 돌았다. 다들 말이 없었다.', 'muted'); }
        else { const back = Math.round(me.men * 0.1); me.men -= back; me.mor += 6; log(`${LIFE.menWord(back)}을 돌려보냈다. 남은 이들이 그 몫을 나눠 먹었다.`, 'muted'); }
      } else lines.push(`군량이 모자라 ${dz ? `${LIFE.menWord(dz)}이 밤사이 달아났다` : '다들 허리띠를 졸라맸다'}.`);
    } else lines.push(pick(P, ['길은 순했다. 끼니를 거른 날이 없었다.', '군량 수레가 뒤를 잘 따라왔다.']));
    if (winter) {
      if (cs > 0) { const dz = Math.round(me.men * 0.05 * cs); me.mor -= Math.round(12 * cs); me.men -= dz; me.lost += dz; lines.push(`탄이 떨어져 언 땅에서 불 없이 밤을 났다.${dz ? ` 동상으로 ${LIFE.menWord(dz)}이 걷지 못하게 되었다.` : ''}`); }
      else lines.push('밤마다 숯불을 피워 언 손을 녹였다.');
    }
    const rest = asked ? lines.slice(1) : lines; if (rest.length) log(rest.join(' '), fs > 0 || cs > 0 ? 'ng' : 'muted');
  } else if (!o.attack) {
    // 지키는 쪽은 길을 걷지 않는다. 대신 저쪽이 먼 길을 왔다
    if (P.R() < 0.5) { foe.mor -= 6; log('저쪽은 먼 길을 왔다. 진을 치는 손이 느렸다.', 'muted'); }
  }
  me.men = Math.max(1, me.men);

  if (WL) { yield* WL.march(P, X); if (!P.alive) return end(false, true); }
  // 3. 척후: 계책 읽기, 보급로 끊기, 이간
  if (!o.short) {
    const opts = [['척후를 풀어 저쪽 계책을 읽는다', `수읽기. 저쪽이 어떤 수를 쓸지 미리 안다`, 'read'], ['날랜 이들로 저쪽 보급로를 끊는다', '은신. 저쪽 사기가 떨어지고 군량을 빼앗는다', 'cut'], ['밀정을 보내 이간한다', '지략. 저쪽 고수 하나가 진을 떠난다', 'split'], ['진을 치고 쉬게 한다', '사기가 조금 오른다', 'rest']];
    if (WL) WL.scoutOpts(P, X, opts);
    const auto = WL && X.stratAuto != null ? X.stratAuto : insight >= 70 ? 0 : B.zhi >= 60 ? 2 : i.baseOf && i.baseOf(P, '은신') >= 55 ? 1 : insight >= 50 ? 0 : 3;
    const ch = yield* ask('척후', pick(P, [`저쪽 진이 십 리 앞이다. 밤이면 저쪽 모닥불이 보인다.`, `고개 하나 너머에 저쪽 깃발이 섰다. 밥 짓는 연기가 길게 오른다.`]), opts, auto);
    const k = opts[ch][2], dc = 50 + Math.max(0, L.realm - P.realm) * 8;
    if (k === 'read') { const r = i.check(P, '수읽기', dc, (insight - 60) / 5, '척후'); B.read = r.ok ? 2 : 0; log(r.ok ? `척후가 저쪽 진의 밥 짓는 솥 수와 깃발 자리를 세어 왔다. ${J(L.name, '이가')} 무엇을 노리는지 보인다.` : '척후 둘이 돌아오지 않았다. 저쪽도 우리를 지켜보고 있다.', r.ok ? 'ok' : 'ng'); if (!r.ok) B.mom -= 5; }
    else if (k === 'cut') { const r = i.check(P, '은신', dc, 0, '보급로'); if (r.ok) { foe.sup = 0.5; foe.mor -= 12; const g = Math.ceil(foe.men / 8); s.식 += g; log(`밤길로 돌아가 저쪽 군량 수레를 덮쳤다. 수레 몇은 불태우고 군량 ${g}섬은 끌고 왔다. 저쪽 진에서 죽 냄새가 묽어졌다.`, 'ok'); } else { const d = Math.max(1, Math.round(me.men * 0.03)); me.men -= d; me.lost += d; B.mom -= 8; log(`수레를 지키던 저쪽 기병에게 걸렸다. ${LIFE.menWord(d)}을 잃고 돌아왔다.`, 'ng'); } }
    else if (k === 'split') { const r = i.check(P, '지략', dc + 5, 0, '이간'); if (r.ok) { foe.mor -= 8; foeChamp.alive = false; foe.cunning = false; log(`${foeChamp.name}에게 우리 쪽과 내통한다는 소문을 입혔다. ${J(L.name, '이가')} 그를 의심해 뒤로 물렸다. ${J(foeChamp.name, '은는')} 그날 밤 제 사람들을 데리고 진을 떠났다.`, 'ok'); } else { foe.mor += 5; log('밀정이 붙잡혔다. 저쪽은 오히려 이를 갈며 뭉쳤다.', 'ng'); } }
    else if (WL && WL.scoutDo(P, X, k)) { /* 군사의 계책 */ }
    else { me.mor += 6; log('불을 크게 피우고 고기를 구웠다. 다들 오래간만에 배불리 먹고 잤다.', 'muted'); }
  } else B.read = insight >= 60 ? 1 : 0;
  if (WL) { yield* WL.afterScout(P, X); if (!P.alive) return end(false, true); }

  // 4. 고수들의 대전: 진 앞의 겨룸
  const champ = X.champ || (foeChamp.alive === false ? null : foeChamp);
  if (champ && (!o.short || L.realm >= 3)) {
    st.duel++;
    const per = i.perceive(P, champ), pSelf = i.winP(P, i.wuwei(P), i.npcWuwei(champ), 1, 1, Math.max(P.realm, champ.realm));
    const subs = myChamps(P), opts = [['내가 직접 나선다', `${i.guessOdds(P, champ, per)}. 이기면 기세가 크게 오른다`, 'me']];
    const pSub = subs.map(b => i.winP(P, i.npcWuwei(b), i.npcWuwei(champ), 1, 1, Math.max(b.realm, champ.realm)));
    subs.forEach((b, k) => opts.push([`${J(b.name, '을를')} 내보낸다`, `${i.REALMS[b.realm]} ${b.rels.find(r => ['수하', '제자', '사제', '사매', '의형제', '호법'].includes(r)) || ''}. ${odds2(pSub[k])}. 지면 목숨이 위태롭다`, 'sub', b]));
    const pL = i.winP(P, i.wuwei(P), i.npcWuwei(L), 1, 1, Math.max(P.realm, L.realm));
    if (P.realm >= L.realm - 1) opts.push([`적장 ${L.name}에게 일기토를 청한다`, `생사결. 이기면 저쪽이 무너진다. ${i.guessOdds(P, L, i.perceive(P, L))}`, 'lead']);
    opts.push(['응하지 않는다', '진문을 닫는다. 기세가 꺾인다', 'no']);
    const auto = (() => { let best = 0, bp = pSelf; pSub.forEach((p, k) => { if (p > bp + 0.05) { bp = p; best = k + 1; } }); const li = opts.findIndex(x => x[2] === 'lead'); if (li >= 0 && pL >= 0.7) return li; if (bp < 0.35) return opts.length - 1; return best; })();
    const call = pick(P, ['"이름 있는 자는 나와 칼을 섞자!"', '"숨어서 머릿수로 싸우는 게 그쪽의 무공이냐?"', '"내 칼을 받을 자가 그쪽엔 없는가!"']);
    const ch = yield* ask('진 앞의 겨룸', `해가 오르자 저쪽 진에서 ${J(champ.name, '이가')} 걸어 나왔다. ${per.see ? per.see + ' ' : ''}양쪽 진 한가운데 서서 외쳤다. ${call}`, opts, auto);
    const k = opts[ch][2];
    const won = () => { st.duelWin++; B.mom += 15; me.mor += 5; foe.mor -= 8; champ.alive = false; foe.champs = foe.champs.filter(x => x !== champ); };
    const lost = () => { B.mom -= 25; me.mor -= 8; foe.mor += 5; };
    if (k === 'me') {
      const r = yield* i.fight(P, champ, { title: '진 앞의 겨룸', noGap: true });
      if (!P.alive) return end(false, true);
      if (r.win) { won(); log(`${J(champ.name, '이가')} 무릎을 꿇었다. 우리 진에서 함성이 터졌다. 저쪽 진은 조용했다.`, 'big'); }
      else { lost(); log(`${J(champ.name, '이가')} 칼을 거두며 웃었다. 저쪽 진에서 북이 울렸다. 우리 쪽 사람들이 고개를 떨궜다.`, 'ng'); }
    } else if (k === 'sub') {
      const b = opts[ch][3], p = i.winP(P, i.npcWuwei(b), i.npcWuwei(champ), 1, 1, Math.max(b.realm, champ.realm));
      if (P.R() < p) { won(); b.bond = Math.min(Math.max(100, b.bond || 0), (b.bond || 0) + 8); log(`${J(b.name, '이가')} 말없이 나섰다. 스무 합 만에 ${champ.name}의 칼이 땅에 떨어졌다. ${J(b.name, '이가')} 돌아와 내 앞에 고개를 숙였다.`, 'big'); }
      else { lost(); if (P.R() < 0.35) { b.alive = false; b.died = P.year; log(`${J(b.name, '이가')} 나섰다. ${champ.name}의 칼이 그의 가슴을 꿰뚫었다. 시신을 거두러 나간 이들이 울었다.`, 'ng'); } else log(`${J(b.name, '이가')} 피투성이가 되어 돌아왔다. 목숨은 건졌다.`, 'ng'); }
    } else if (k === 'lead' && P.R() < (foe.cunning ? K.leadAcc[0] : K.leadAcc[1])) {
      // 영리한 적장은 생사결에 잘 응하지 않는다. 저쪽 고수를 대신 받는다
      log(`${J(L.name, '은는')} 진 뒤에서 웃기만 했다. "장수가 칼 한 자루로 싸우는 줄 아는가." 대신 ${J(champ.name, '이가')} 칼을 뽑았다.`, 'muted');
      const r = yield* i.fight(P, champ, { title: '진 앞의 겨룸', noGap: true });
      if (!P.alive) return end(false, true);
      if (r.win) { won(); log(`${J(champ.name, '이가')} 무릎을 꿇었다. 우리 진에서 함성이 터졌다.`, 'big'); } else { lost(); log(`${J(champ.name, '이가')} 칼을 거두며 웃었다. 저쪽 진에서 북이 울렸다.`, 'ng'); }
    } else if (k === 'lead') {
      const r = yield* i.fight(P, L, { title: '일기토', lethal: true, noGap: true, battle: true });
      if (!P.alive) return end(false, true);
      if (r.win) { st.duelWin++; B.mom += 40; me.mor += 10; foe.mor -= 20; B.leaderDown = true; foe.cunning = false; log(`${J(L.name, '이가')} 쓰러졌다. 저쪽 진의 깃발이 하나둘 기울었다.`, 'big'); }
      else { B.mom -= 40; me.mor -= 20; log(`${J(L.name, '을를')} 넘지 못했다. 피를 토하며 진으로 돌아왔다.`, 'ng'); }
    } else { B.mom -= 15; me.mor -= 5; log(`진문을 닫았다. ${J(champ.name, '이가')} 해가 질 때까지 욕을 퍼붓다 돌아갔다.`, 'muted'); }
  }

  // 5. 결전: 합마다 전술을 고른다. 싸움 앞의 일(겨룸·서두름·연승)로 쌓인 기세는 ±40까지만 들고 들어간다
  B.mom = clamp(B.mom, -K.momIn, K.momIn);
  const myCW = cw(myCh, myW);
  const rounds = o.short ? 2 : 3;
  for (let r = 0; r < rounds && P.alive; r++) {
    st.rounds++;
    if (r > 0) B.sky = P.R() < 0.6 ? B.sky : skyRoll(P, B.se);
    let ft = B.leaderDown ? pick(P, ['정면', '수성']) : wpick(P, foeWeights(B, foeAvail(B)));
    // 읽기: 척후가 성공했으면 대개, 아니면 수읽기로 가끔
    const rp = (B.read >= 2 ? K.read : B.read >= 1 ? 0.4 : 0.1 + Math.max(0, insight - 60) / 250) + (X.strat ? 0.12 : 0);
    B.known = P.R() < rp ? ft : null; const half = !B.known && P.R() < rp + 0.25 ? KIND[ft] : null;
    const avail = myAvail(B), opts = avail.map(t => [TAC[t].n, hintOf(B, t), t]);
    if (r >= 1 && me.mor < 45) opts.push(['군을 물린다', '이번 싸움은 진다. 사람은 덜 잃는다', 'back']);
    const intro = `${r === 0 ? '결전의 날이다.' : `${r + 1}합째.`} ${SKY_TXT[B.sky]}. ${mom2(B.mom)}. ${B.known ? `척후가 전하기를, 저쪽이 ${PLAN[B.known]}.` : half ? `저쪽은 ${half}를 준비하는 것 같다.` : '저쪽 움직임이 읽히지 않는다.'}`;
    const autoK = (() => { if (r >= 1 && me.mor < 30 && B.mom < -30 && opts[opts.length - 1][2] === 'back') return opts.length - 1; const t = autoTac(P, B, avail); return avail.indexOf(t); })();
    const ch = yield* ask(o.attack ? '결전' : '방어전', intro, opts, autoK);
    const t = opts[ch][2];
    if (t === 'back') { retreat = true; const d = Math.round(me.men * 0.05); me.men -= d; me.lost += d; log(`후위를 남기고 군을 물렸다. ${d ? `뒤를 막던 ${LIFE.menWord(d)}이 돌아오지 못했다.` : ''}`, 'ng'); break; }
    // 영리한 장수는 내 진이 움직이는 것을 보고 마지막에 진을 바꾼다
    if (foe.cunning && !B.leaderDown && P.R() < K.counter * (X.strat ? 0.5 : 1) + (foe.strat ? 0.15 : 0)) { const fa = foeAvail(B); const c = fa.reduce((a, x) => M[x][t] * tacMul(B, x, false, B.sky) > M[a][t] * tacMul(B, a, false, B.sky) ? x : a, fa[0]); if (c !== ft) { ft = c; log(`${J(L.name, '이가')} 우리 진이 움직이는 것을 보고 막판에 진을 바꿨다. 저쪽은 ${PLAN[ft]}.`, 'ng'); } }
    B.last = t; me.used[t] = 1; foe.used[ft] = 1;
    // 위력: 머릿수^0.6×경지 값 × 장비 × 사기 × 기세 × 고수 전력 × 상성 × 지형·날씨
    let myM = M[t][ft] * tacMul(B, t, true, B.sky), foM = tacMul(B, ft, false, B.sky);
    if (t === '화공') { const need = Math.ceil(me.men / 40); if (s.탄 >= need) s.탄 -= need; else myM *= 0.6; }
    if (t === '진법' && !i.check(P, '지략', 50, 0, '진법').ok) myM *= 0.85;
    if (t === '이간' && me.used.이간 > 1) myM *= 0.8;
    const foCW = cw(foe.champs, foeW) * (B.leaderDown ? 0.3 : 1);
    const ratio = (troops(me) / troops(foe)) * champK(myCW, foCW) * (EQK[me.eq] / EQK[foe.eq]) * (morK(me.mor) / morK(foe.mor)) * ((1 + B.mom / 400) / (1 - B.mom / 400)) * Math.pow(myM / foM, K.tacW) * K.edge; // edge: 저쪽은 제 땅·제 사람을 지키는 싸움이거나 먼저 칼을 든 쪽이다(난이도) // 수를 잘 고르는 값이 크다: 생각해서 고른 쪽과 아무렇게나 고른 쪽의 차
    const p = clamp(1 / (1 + Math.pow(ratio, -K.sharp)), 0.05, 0.95); if (W.trace) (B.ps = B.ps || []).push([t, ft, +p.toFixed(2), +(troops(me) / troops(foe)).toFixed(2), +champK(myCW, foCW).toFixed(2), Math.round(B.mom), Math.round(me.mor), Math.round(foe.mor)]); const win = P.R() < p, mg = win ? 1 - p : p; B.rw = (B.rw || 0) + (win ? 1 : -1); // 뜻밖의 승패일수록 크게 흔들린다
    const shield = (t === '수성' || ft === '수성') ? 0.6 : 1;
    const lw = (0.02 + 0.03 * (1 - mg)) * shield, ll = (0.06 + 0.1 * mg) * shield;
    const dm = Math.round(me.men * (win ? lw : ll)), de = Math.round(foe.men * (win ? ll : lw));
    me.men -= dm; foe.men -= de; me.lost += dm;
    if (win) { me.mor += 3; foe.mor -= 8 + 12 * mg; B.mom += 10 + 8 * mg; } else { foe.mor += 3; me.mor -= 8 + 12 * mg; B.mom -= 10 + 8 * mg; }
    if (win && t === '포위') { foe.sup = Math.max(0, foe.sup - 0.4); foe.mor -= 6; }
    if (win && t === '이간') foe.mor -= 8;
    if (win && t === '기습') B.mom += 8; if (!win && t === '기습') me.mor -= 5;
    if (foe.sup < 1) foe.mor -= Math.round(8 * (1 - foe.sup)); // 굶는 진은 날마다 흔들린다
    B.mom = clamp(B.mom, -100, 100); me.mor = clamp(me.mor, 0, 100); foe.mor = clamp(foe.mor, 0, 100);
    log(`${FOET[ft]} ${pick(P, (win ? OKT : NGT)[t])} ${dm && de ? `우리 쪽 ${LIFE.menWord(dm)}, 저쪽 ${LIFE.menWord(de)}이 쓰러졌다.` : de ? `저쪽 ${LIFE.menWord(de)}이 쓰러졌다.` : dm ? `우리 쪽 ${LIFE.menWord(dm)}이 쓰러졌다.` : ''}`, win ? 'ok' : 'ng');
    if (foe.mor < 20) { routed = 1; break; }
    if (me.mor < 20 || me.men < men0 * 0.3) { routed = -1; break; }
    if (r === 1 && rounds === 3 && foe.mor < 28 && B.mom >= 50) { routed = 1; break; }
  }
  // 전장에서 한 번은 먹는다
  s.식 = Math.max(0, s.식 - Math.ceil(me.men / 25));
  let win;
  if (retreat) win = false;
  else if (routed) win = routed > 0;
  else if (B.rw) win = B.rw > 0; // 이긴 합이 많은 쪽이 이긴다
  else win = (me.mor - foe.mor) * 0.5 + B.mom * 0.3 + Math.log(Math.max(1, me.men) / Math.max(1, foe.men)) * 12 + (P.R() * 30 - 15) > 0;
  return end(win, false);

  function end(win, dead) {
    const foeLost = Math.max(0, foe.men0 - foe.men);
    if (win) { st.win++; st.kindWin[o.kind] = (st.kindWin[o.kind] || 0) + 1; P.flags.warWin = (P.flags.warWin || 0) + 1; h.streak = (h.streak || 0) + 1; if (routed > 0) st.rout++; }
    else { h.streak = 0; if (routed < 0) st.routed++; }
    h.mom = clamp(Math.round(B.mom * 0.3), -30, 30);
    i.loseMen(P, me.lost);
    if (dead || !P.alive) { st.died++; return { win: false, outcome: '실패', lost: me.lost }; }
    P.real = Math.min(1000, P.real + (win ? 60 : 40));
    const lostT = me.lost ? `우리 쪽은 ${LIFE.menWord(me.lost)}을 잃었다.` : '';
    if (win) {
      const g = { 식: Math.ceil(foe.men0 / 6 * (foe.sup + 0.3)), 철: Math.ceil(foe.men0 / 15), 탄: Math.ceil(foe.men0 / 20) };
      s.식 += g.식; s.철 += g.철; s.탄 += g.탄;
      log(`${routed > 0 ? `저쪽이 무너졌다. ${J(o.foe, '이가')} 깃발을 버리고 달아났다.` : `해가 저물 무렵 저쪽이 먼저 물러났다.`} ${lostT} 저쪽 진에서 군량 ${LIFE.nativeN(g.식)} 섬, 철 ${LIFE.nativeN(g.철)} 짐, 탄 ${LIFE.nativeN(g.탄)} 짐을 거두었다.`, 'ok');
      i.afterBeatBacked(P, L);
      i.loot(P, L, 1 + Math.sqrt(foe.men0) / 3, `${o.foe}에게서`);
    } else {
      s.식 = Math.round(s.식 * 0.7);
      log(retreat ? `군을 물려 돌아왔다. ${lostT}` : routed < 0 ? `우리 쪽이 먼저 무너졌다. 대열이 흩어져 저마다 살길을 찾았다. ${lostT} 군량 수레 몇을 버리고 왔다.` : `끝내 밀렸다. ${lostT}`, 'ng');
      if (!retreat && P.R() < (routed < 0 ? 0.45 : 0.25)) i.hurtMe(P, 2, { why: `${J(o.foe, '과와')}의 싸움에서` });
      if (P.alive && !retreat && P.R() < (routed < 0 ? K.dieP[1] : K.dieP[0])) { st.died++; log(`흩어지는 대열 속에서 말이 쓰러졌다. 일어나려는데 ${J(o.foe, '이가')} 보낸 기병이 먼저 닿았다.`, 'ng'); i.die(P, `${J(o.foe, '과와')}의 싸움에서 패주하다 쓰러졌다`, 'combat'); }
    }
    // 병장기는 쓰면 닳는다. 철이 있으면 손보고, 없으면 한 등급 내려간다
    if (h.eq > 1 && P.R() < 0.5) { const need = Math.ceil(men0 / 30); if (s.철 >= need) s.철 -= need; else { h.eq--; log(`벼린 병장기가 이가 빠졌다. 손볼 철이 없어 장비가 ${J(EQN[h.eq], '으로')} 내려갔다.`, 'muted'); } }
    st.maxAsk = Math.max(st.maxAsk, B.asks); P.flags.warEndY = P.year;
    if (WL) WL.end(P, X, win);
    if (W.trace) W.trace.push({ k: o.kind, men: men0, foe: foe.men0, r: P.realm, lr: L.realm, avg: +myAvg.toFixed(1), favg: o.avg, mor: Math.round(me.mor), fmor: Math.round(foe.mor), mom: Math.round(B.mom), win, routed, eq: me.eq, feq: foe.eq, ps: B.ps, duel: B.duelR });
    // 세계: 내가 이끈 싸움의 결과가 다음 판도에 남는다(world.js heroMul, docs/phases/p8-world.md 4-2)
    if (P.world && G.WORLDSIM.hero && C.wid && o.fid) G.WORLDSIM.hero(P.world, win ? { fid: C.wid, foe: o.fid, mul: Math.min(1.5, 1.15 + Math.max(0, B.mom) / 300) } : { fid: o.fid, foe: C.wid, mul: 1.15 });
    return { win, outcome: win ? (routed > 0 && foeLost > foe.men0 * 0.4 ? '대성공' : '성공') : '실패', retreat, lost: me.lost, foeLost, mom: B.mom };
  }
};
function J(w, p) { return I().J(w, p); }

// ---------- 소집되어 가는 전쟁(data/chainbook3.js war)에 사기·기세를 가볍게 잇는다 ----------
// 내 활약(적장 격파·무리 싸움 승리·보급 호위)이 진의 기세와 사기를 올리고, 그것이 무리 싸움 위력과 전쟁의 끝(score)에 얹힌다
const BIG_STEP = new Set(['cmdr', 'challenge', 'vanguard']);
W.chainBeat = function (P, S, c, ok) {
  const v = S.v; if (v.mom == null) { v.mom = 0; v.mor = 60; }
  v.mom *= 0.85;
  if (W.L && ok && P) W.L.heatAdd(P, c && c.fight && BIG_STEP.has(S.step) ? 10 : c && c.squad ? 2 : 0); // 적장을 베고 무리를 꺾을수록 저쪽이 나를 주목한다
  if (c && c.fight) { if (BIG_STEP.has(S.step)) { v.mom += ok ? 30 : -15; v.mor += ok ? 10 : -6; } else { v.mom += ok ? 10 : -10; v.mor += ok ? 3 : -4; } }
  else if (c && c.squad) { v.mom += ok ? 15 : -15; v.mor += ok ? 5 : -10; }
  if (S.step === 'supply') v.mor += ok ? 8 : -12;
  if (S.step === 'lull') v.mor += 4;
  if (S.step === 'fallen') v.mor -= 8;
  if (S.step === 'reinforce') v.mor += 10;
  v.mom = clamp(Math.round(v.mom), -100, 100); v.mor = clamp(Math.round(v.mor), 0, 100);
};
W.chainEdge = S => S.v.mom == null ? 0 : Math.round(S.v.mom / 35) + (S.v.mor >= 75 ? 1 : S.v.mor < 30 ? -1 : 0);
W.chainMul = S => S.v.mom == null ? 1 : (1 + S.v.mom / 250) * (0.75 + S.v.mor / 200);
// 전쟁 물음 끝에 붙는 진의 모습. 사람 수와 사기를 표로 읊지 않고 눈에 보이는 것으로 적는다
const CAMP_MOR = v => v >= 75 ? '밥 짓는 데서 노랫소리가 났다' : v >= 55 ? '다들 말없이 제 칼을 갈고 있었다' : v >= 35 ? '밥을 남기는 사람이 늘었다' : '밤마다 빈 잠자리가 하나씩 생겼다';
const CAMP_MOM = v => v >= 50 ? '저쪽 진의 불빛은 하루가 다르게 줄었다.' : v >= 15 ? '저쪽 진이 조금씩 물러나 있었다.' : v > -15 ? '두 진 사이의 들에는 아직 아무도 발을 들이지 못했다.' : v > -50 ? '저쪽 깃발이 어제보다 가까웠다.' : '저쪽 북소리가 사방에서 들렸다.';
// 달라진 것이 있을 때만 적는다. 물음마다 같은 줄을 달지 않는다
W.chainStatus = S => { if (S.v.mom == null) return ''; const now = [LIFE.menWord(S.v.unit || 0), CAMP_MOR(S.v.mor), CAMP_MOM(S.v.mom)].join('|'); if (S.v.seen === now) return ''; S.v.seen = now; return `<div class="sense">${(S.v.unit || 0) > 0 ? `내 곁에는 ${LIFE.menWord(S.v.unit)}이 있었다. ` : ''}${CAMP_MOR(S.v.mor)}. ${CAMP_MOM(S.v.mom)}</div>`; };
W.chainEnd = function (P, S) {
  // 세계: 내가 싸운 전쟁의 결과가 판도에 남는다. 이긴 전쟁에서 적장을 벤 공이 크면 배율이 크다
  const v = S.v; P.flags.warEndY = P.year; /* 휴전이 지켜지는 동안 전장의 설욕은 꺼내지 않는다(life.js hookOffers, 2026-12-09) */ if (LIFE.ES) LIFE.ES.onWar(P, S); if (!P.world || !G.WORLDSIM.hero || !['won', 'lost'].includes(v.endK)) return;
  const side = I().sideOf(P), my = P.member && P.member.fid, foeT = side === '마' ? '정' : '마';
  const mul = Math.min(1.5, 1.1 + (v.hero ? 0.2 : 0) + Math.max(0, v.score || 0) * 0.02 + Math.max(0, v.mom || 0) / 500);
  if (v.endK === 'won') G.WORLDSIM.hero(P.world, { fid: my, t: side, foe: v.foeFid, foeT, mul, pow: true });
  else G.WORLDSIM.hero(P.world, { fid: v.foeFid, t: foeT, foe: my, foeT: side, mul: 1.1, pow: true });
};

// ---------- 화면: 세력 탭의 보급 ----------
W.html = function (P, esc) {
  const i = I(), C = i.commandOf && i.commandOf(P); if (!C) return '';
  const h = host(P), s = store(P);
  return `<div class="h5">보급과 병장기</div><div class="kv"><span>군량</span><b>${supN(s.식, '섬')}<small style="display:block;color:var(--ink3)">원정 길과 진중의 끼니. 사람 스물다섯에 하루 길마다 한 섬. 모자라면 사기가 떨어지고 밤마다 사람이 달아난다</small></b><span>철</span><b>${supN(s.철, '짐')}<small style="display:block;color:var(--ink3)">병장기를 벼리고 손보는 데 쓴다. 장비 등급(허술함·보통·정예·정병)이 합마다 위력에 곱해진다</small></b><span>탄(숯)</span><b>${supN(s.탄, '짐')}<small style="display:block;color:var(--ink3)">대장간 화덕과 겨울 야영의 불. 겨울 원정에 없으면 얼어 사람이 빠진다. 화공에도 든다</small></b><span>장비</span><b>${EQN[h.eq ?? 1]}</b>${h.streak ? `<span>연승</span><b>${LIFE.timesWord(h.streak)} · 기세가 이어진다</b>` : ''}</div>`;
};
})(typeof window !== 'undefined' ? window : globalThis);
