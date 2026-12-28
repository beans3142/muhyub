// 내가 아는 세상의 넓이(2026-12-26 사용자: 활동 범위, 경지, 직책, 인연에 따라 세계가 넓어지게). 설계 docs/design/world/land.md 「넓어지는 세상」.
// 자는 하나다. engine/life.js rangeLevel이 고을 / 지방 / 몇 성 / 천하를 정하고, 지도와 소문과 제안과 떠날 곳이 모두 그것을 본다.
// 경지·직책·이름값·나이는 rangeLevel이 세고, 여기서는 다닌 길과 인연이 넓히는 몫을 보탠다. 이 둘은 「몇 성」까지만 넓힌다. 천하는 내 힘과 이름으로만 열린다
//  인연  정 붙인 사람이 사는 고을은 멀어도 지도에 보이고, 그 고을의 일이 들리고, 그 사람을 보러 간 길에 일을 만난다
(function (G) {
'use strict';
const LIFE = G.LIFE, R = LIFE && LIFE.REACH, A = LIFE && LIFE.LAND; if (!R || !A) return;
const S = LIFE.SPHERE = {}, I = () => LIFE._in, place = id => G.PLACES2[id], reg = id => (place(id) || {}).r;
const st = P => P.v2.sphere = P.v2.sphere || { lv: null, at: {}, y: -9 };
const CLOSE = ['배우자', '정인', '혼약', '스승', '사부', '제자', '자식', '아버지', '어머니', '형제자매', '의형제', '은인'];
const cache = new WeakMap();
// 정 붙인 사람이 사는 먼 고을 [{ at, n, v }]. 고을마다 가장 가까운 사람 하나
S.ties = function (P) {
  const key = `${P.year}|${P.month}|${P.place}|${(P.bonds || []).length}`, c = cache.get(P); if (c && c.key === key) return c.l; const by = {};
  if (P.age >= 12) for (const b of P.bonds || []) {
    if (b.alive === false || b.gone || b.missing || b.captive || !b.name || b.beast) continue; const near = (b.rels || []).some(r => CLOSE.includes(r)), v = (b.bond || 0) + (near ? 30 : 0); if ((b.bond || 0) < 0 || v < 40) continue;
    const at = b.v2id ? R.seat(b.v2id, P.year, P) || b.home : b.home; if (!at || at === P.place || !place(at) || reg(at) === undefined) continue; if (!by[at] || by[at].v < v) by[at] = { at, n: b, v };
  }
  const l = Object.values(by).sort((a, b) => b.v - a.v).slice(0, 8); cache.set(P, { key, l }); return l;
};
S.tieAt = (P, at) => S.ties(P).find(t => t.at === at) || null;
S.more = function (P) {
  if (P.age < 14 || !place(P.place)) return []; const out = [], been = ((P.v2.land || {}).been || []).filter(place), regs = new Set(been.map(reg)).size;
  out.push({ k: '길', lv: regs >= 5 ? 2 : been.length >= 3 ? 1 : 0 });
  const far = new Set(S.ties(P).map(t => reg(t.at)).filter(r => r !== reg(P.place))).size; out.push({ k: '인연', lv: far >= 3 ? 2 : far >= 1 ? 1 : 0 });
  return out;
};
// 같은 넓이 안에서도 자리, 이름, 길, 인연이 저마다 보탠다. 0이면 그 넓이의 기본, 1이면 다음 넓이의 바로 앞이다
S.parts = function (P) {
  if (P.age < 14 || !place(P.place)) return []; const f = P.member && I().facDef(P.member.fid), been = new Set(((P.v2.land || {}).been || []).filter(place).map(reg)).size;
  return [['자리', f ? Math.min(0.45, (P.member.rank || 0) * 0.07 + ((P.member.rank || 0) >= 1 ? (f.prestige || 0) * 0.04 : 0)) : Math.min(0.4, (P.rung || 0) * 0.1)], ['이름', Math.min(0.3, 0.1 * Math.max(LIFE.stageOf(P.fame), LIFE.stageOf(P.infamy)))], ['인연', Math.min(0.35, 0.09 * S.ties(P).length)], ['길', Math.min(0.25, 0.05 * Math.max(0, been - 1))]].filter(x => x[1] > 0);
};
S.extra = P => P.v2 ? Math.min(1, S.parts(P).reduce((a, x) => a + x[1], 0)) : 0;
// 넓이마다 정한 거리 l을 지금의 나에게 맞춘다
S.stretch = (P, l) => { const lv = LIFE.rangeLevel(P), a = l[lv], b = l[Math.min(lv + 1, l.length - 1)]; return a + (Math.min(b, a * 2.2) - a) * 0.8 * S.extra(P); };
// 무엇이 넓혔나. 말로 알려 줄 때 쓴다
function cause(P, lv) {
  const m = S.more(P).find(x => x.lv >= lv), f0 = P.fame, i0 = P.infamy, r0 = P.member; if (LIFE.rangeBase(P) < lv) return m ? m.k : '나이';
  try { P.fame = 0; P.infamy = 0; if (LIFE.rangeBase(P) < lv) return '이름'; P.member = null; if (LIFE.rangeBase(P) < lv) return '자리'; } finally { P.fame = f0; P.infamy = i0; P.member = r0; }
  return P.realm >= 1 ? '경지' : P.force ? '자리' : '나이';
}
const LINE = {
  경지: ['', '장터에서 만난 표사들이 이웃 고을 이야기를 나에게도 들려주기 시작했다. 칼을 쥔 사람으로 쳐 준다는 뜻이었다.', '이웃 성에서 온 무인이 내 이름을 묻고 갔다. 이제 그쪽 일도 내 귀에 들어온다.', '먼 성의 소식이 나를 찾아온다. 천하에서 벌어지는 일 가운데 나와 상관없다고 할 수 있는 것이 줄었다.'],
  자리: ['', '맡은 자리가 생기니 고을 밖 소식도 내 앞으로 온다.', '내 자리로 오는 서신이 늘었다. 이웃 성의 일까지 내가 읽고 답해야 한다.', '내 앞에 놓이는 서신에 모르는 땅이 없다. 천하의 일을 듣고 정하는 자리가 되었다.'],
  이름: ['', '고을 밖 사람도 내 이름을 안다. 처음 보는 행상이 먼저 인사하고 제 고을 일을 털어놓았다.', '내 이름이 이웃 성까지 퍼졌다. 모르는 고을 사람이 청을 들고 찾아온다.', '어느 고을에 가도 내 이름을 아는 사람이 있다. 천하의 소문이 나를 비켜 가지 않는다.'],
  나이: ['', '이제 어른으로 쳐 준다. 고을 밖 심부름과 장삿길 이야기에 나도 끼게 되었다.', '여러 해 알고 지낸 사람이 늘어 이웃 성의 일도 듣게 되었다.', '오래 살고 보니 천하 곳곳에 내가 아는 이야기가 하나씩 있다.'],
  길: ['', '여러 고을을 다녀 보니 길이 눈에 익었다. 들르는 주막마다 지난번 그 고을 소식을 묻는다.', '여러 성을 돌아다닌 덕에 어느 객잔에 가도 아는 얼굴이 하나쯤 있다. 먼 고을 일도 그들이 들려준다.', ''],
  인연: ['', '{at}에 사는 {n}에게서 서신이 왔다. 그 고을 일을 읽고 있으면 가 보지 않은 거리도 아는 곳 같다.', '{at}의 {n}부터 다른 성에 사는 이들까지 서신이 끊이지 않는다. 그들이 사는 땅의 일이 이제 남의 일 같지 않다.', ''],
};
// 활동 범위 옆에 적는 한마디: 무엇이 지금 넓이를 만들었나
const WHY = { 경지: '무공이 늘어 아는 땅이 넓어졌다', 자리: '맡은 자리 덕에 아는 땅이 넓어졌다', 이름: '이름이 나서 아는 땅이 넓어졌다', 나이: '나이가 들어 아는 땅이 넓어졌다', 길: '많이 다녀서 아는 땅이 넓어졌다', 인연: '먼 데 사는 인연 덕에 아는 땅이 넓어졌다' };
S.why = P => { const lv = P && P.v2 && P.alive ? LIFE.rangeLevel(P) : 0; if (!lv) return ''; const c = cause(P, lv), p = S.parts(P).filter(x => x[0] !== c && x[1] >= 0.12).sort((a, b) => b[1] - a[1])[0]; return WHY[c] + (p ? `. ${{ 자리: '맡은 자리', 이름: '이름', 인연: '먼 데 사는 인연', 길: '다닌 길' }[p[0]]} 덕도 있다` : ''); };
S.year = function (P) {
  if (!P.v2 || !P.alive || !place(P.place) || P.age < 12) return; const T = st(P), lv = LIFE.rangeLevel(P); if (T.lv == null) { T.lv = lv; for (const t of S.ties(P)) T.at[t.at] = 1; return; }
  const J = I().J, say = t => I().say(P, t, 'world', P.month || 1);
  if (lv > T.lv) { T.lv = lv; T.y = P.year; const k = cause(P, lv), t = S.ties(P)[0], s = LINE[k][lv] || LINE.경지[lv]; for (const x of S.ties(P)) T.at[x.at] = 1; if (k === '인연' && lv === 1 && t && [P.birthHome, P.home].includes(t.at)) { say(`고향에서 ${J(t.n.name, '이가')} 서신을 보내왔다. 장터 이야기 두 줄을 읽는 동안 거기 서 있는 것 같았다.`); return; } say(s.replace('{at}', t ? place(t.at).n : '').replace('{n}', t ? t.n.name : '')); return; }
  if (LIFE.rangeLevel(P) >= 3 || P.year - T.y < 2) return;
  const t = S.ties(P).find(x => !T.at[x.at] && !A.known(P, x.at) && R.dist(x.at, P.place) > [30, 70, 140][lv]); if (!t) return; T.at[t.at] = 1; T.y = P.year;
  say(`${J(t.n.name, '이가')} ${place(t.at).n}에 산다. 가 본 적 없는 고을인데도 이제 그곳 이야기가 나오면 귀를 기울이게 된다.`);
};
})(typeof window !== 'undefined' ? window : globalThis);
