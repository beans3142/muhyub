// 메인 스토리의 장(章): 지금이 이야기의 어디인지 알린다. 자료는 v2/data/chapters.js, 화면은 v2/chapter.js.
// 장이 바뀌는 달(해)에 { chapter } 조각을 하나 낸다. 물음이 아니다(답을 읽지 않는다). 자동 진행·엔진만 돌리는 도구는 null을 돌려주고 지나가면 된다.
//   조각: { chapter: { id, no, n, world, me, past: { n, lines } | null } }. past는 막 끝난 장의 「이 시절의 나」
// 기록: P.v2.chap = { i: 지금 장 번호, log: [{ id, n, y, age, me, lines }] }. lines는 그 장이 끝날 때(또는 죽을 때) 채운다. 끝 화면·일대기가 읽을 수 있다.
// 불러오는 순서: v2/engine/activities/evtax.js 다음(LIFE.run을 바깥에서 감싼다).
(function (G) {
'use strict';
const LIFE = G.LIFE, V2 = G.V2; if (!LIFE || !V2) return;
const CH = G.V2_CHAPTERS || [], I = () => LIFE._in;
const CHAP = LIFE.CHAP = { LIST: CH };
// 이 생의 장 차례. 천산이 무너진 세상에서는 「재 위의 강호」 다음이 다르다
const CUT = CH.findIndex(c => c.id === 'ashes') + 1, FALLEN = CH.slice(0, CUT).concat(G.V2_CHAPTERS_FALL || []);
CHAP.of = P => LIFE.FALL && P && P.world && LIFE.FALL.on(P.world.v2) ? FALLEN : CH;
CHAP.at = (y, mo, l = CH) => { let k = 0; for (let i = 0; i < l.length; i++) if (y > l[i].y || (y === l[i].y && (!l[i].mo || (mo || 1) >= l[i].mo))) k = i; return k; };
const X = P => P.world && P.world.v2;
// 올해의 큰 사건은 해 첫머리에 한꺼번에 불린다. 그 철이 지났을 때만 일어난 것으로 본다
const happened = (P, id) => { const x = X(P), f = x && x.fired.find(e => e.id === id); return !!f && (f.y < P.year || (f.y === P.year && [3, 6, 9, 11][f.s || 0] <= (P.month || 1))); };
CHAP.world = (P, c) => { const side = V2.mySide ? V2.mySide(P) : null; const w = c.world.find(e => (!e.side || e.side === side) && (!e.if || e.if.every(id => happened(P, id))) && (!e.fa || e.fa.every(c => LIFE.FALL.is(X(P), c)))); return w ? w.t : ''; };

// ---------- 내가 어디에 서 있는가 ----------
const AGE = a => a < 10 ? '어린아이다.' : a < 16 ? '아직 다 자라지 않았다.' : a < 20 ? '스무 살이 채 안 되었다.' : a < 25 ? '스물을 갓 넘겼다.' : a < 30 ? '서른이 멀지 않다.' : a < 34 ? '서른 줄에 들었다.' : a < 40 ? '마흔이 멀지 않다.' : a < 44 ? '마흔 줄에 들었다.' : a < 50 ? '쉰이 멀지 않다.' : a < 54 ? '쉰 줄에 들었다.' : a < 60 ? '예순이 멀지 않다.' : a < 70 ? '예순을 넘겼다.' : a < 80 ? '일흔을 넘겼다.' : '나보다 늙은 사람을 찾기 어려운 나이다.';
const KIN = ['배우자', '스승', '의형제', '어머니', '아버지', '자식', '벗'];
CHAP.me = function (P) {
  const i = I(), pl = (G.PLACES2 || {})[P.place] || {}, at = pl.r === pl.n ? pl.n : [pl.r, pl.n].filter(Boolean).join(' '), st = V2.startOf(P);
  if (P.age < 1) return `${at}, ${st.kid || '작은 집'}에서 내가 태어났다.`;
  const f = P.member && !P.flags.ronin ? i.facDef(P.member.fid) : null, car = P.career && LIFE.careerDef ? LIFE.careerDef(P.career) : null;
  let where;
  if (P.jail || P.captivity) where = '나는 갇힌 몸으로 이 소식을 듣는다.';
  else if (P.chain && P.chain.id === 'war' && !P.chain.paused) where = f ? `나는 ${f.n} 사람으로 싸움터에 나와 있다.` : '나는 싸움터에 나와 있다.';
  else if (P.force) where = `나는 ${at}에서 ${P.force.name}의 사람들을 거느리고 있다.`;
  else if (f) where = `나는 ${at}에서 ${i.J(`${f.n}의 ${LIFE.rankName ? LIFE.rankName(P) : '사람'}`, '으로')} 산다.`;
  else if (car && P.age >= 12) where = `나는 ${at}에서 ${i.J((car.lad && car.lad[P.rung || 0]) || car.n, '으로')} 산다.`;
  else if (P.age < 16) where = `나는 ${at}, ${P.place === st.home ? st.kid || '고향' : '낯선 고을'}에서 자란다.`;
  else where = `나는 ${at}에 산다. 어느 문에도 들지 않았고, 정해 둔 일도 없다.`;
  const live = (P.bonds || []).filter(n => n.alive !== false && n.name && !n.captive && !n.apart), k = P.age >= 16 ? KIN.find(r => live.some(n => (n.rels || []).includes(r))) : null, n = k && live.find(b => (b.rels || []).includes(k));
  const by = !n ? '' : k === '배우자' ? ` 곁에는 ${n.sex === 'f' ? '아내' : '남편'} ${i.J(n.name, '이가')} 있다.` : ['자식', '의형제', '벗'].includes(k) ? ` ${k === '자식' ? (n.sex === 'f' ? '딸' : '아들') : k} ${i.J(n.name, '이가')} 있다.` : P.walks ? ` ${i.J(k, '은는')} 아직 살아 계신다.` : ` ${k} ${i.J(n.name, '이가')} 살아 있다.`;
  return `${AGE(P.age)} ${where}${by}`.replace(/  +/g, ' ');
};

// ---------- 이 시절의 나 ----------
// 고른 길의 글(「~한다」)을 지난 일로 바꾼다. 장면이 mem을 적어 두었으면 그것을 쓴다
const HB = 0xAC00, syl = c => { const x = c.charCodeAt(0) - HB; return x >= 0 && x < 11172 ? [Math.floor(x / 588), Math.floor((x % 588) / 28), x % 28] : null; }, mk = (a, b, c) => String.fromCharCode(HB + a * 588 + b * 28 + c);
const ODD = { 든다: '들었다', 만든다: '만들었다', 판다: '팔았다', 턴다: '털었다', 단다: '달았다', 연다: '열었다', 산다: '샀다', 묻는다: '물었다', 듣는다: '들었다', 걷는다: '걸었다', 짓는다: '지었다', 젓는다: '저었다', 잇는다: '이었다', 낫는다: '나았다', 긋는다: '그었다', 붓는다: '부었다', 눕는다: '누웠다', 돕는다: '도왔다', 줍는다: '주웠다', 굽는다: '구웠다', 따른다: '따랐다', 들른다: '들렀다', 치른다: '치렀다', 민다: '밀었다', 분다: '불었다', 푼다: '풀었다', 문다: '물었다', 쓴다: '썼다', 끈다: '껐다', 뜬다: '떴다', 매단다: '매달았다', 내민다: '내밀었다', 번다: '벌었다', 건다: '걸었다', 배운다: '배웠다', 안다: '알았다', 간다: '갔다', 온다: '왔다', 싣는다: '실었다', 만다: '말았다', 둔다: '두었다', 준다: '주었다', 이른다: '일렀다', 논다: '놀았다', 떠든다: '떠들었다', 이끈다: '이끌었다', 숨긴다: '숨겼다', 머문다: '머물렀다' };
CHAP.past = function (t) {
  t = String(t || '').replace(/<[^>]+>/g, '').trim();
  if (/^["“]/.test(t)) { const q = t.replace(/^["“]|["”]$/g, ''); return /["“”]/.test(q) ? null : `"${q}" 하고 말했다`; }
  const m = t.match(/^(.*?)([가-힣]+다)\.?$/); if (!m) return null;
  const w = m[2]; if (/[았었였했갔왔]다$/.test(w)) return t.replace(/\.$/, '');
  for (let k = 0; k < w.length - 1; k++) if (ODD[w.slice(k)]) return m[1] + w.slice(0, k) + ODD[w.slice(k)]; // 끝말이 불규칙이면 그 낱말로
  let st;
  if (w === '운다') return m[1] + '울었다';
  if (/는다$/.test(w)) st = w.slice(0, -2); else { const l = syl(w.slice(-2, -1)); if (!l || l[2] !== 4) return null; st = w.slice(0, -2) + mk(l[0], l[1], 0); }
  const s = syl(st.slice(-1)), pre = st.slice(0, -1); if (!s) return null;
  if (st.endsWith('하')) return m[1] + pre + '했다';
  if (st.endsWith('르') && pre) { const q = syl(pre.slice(-1)); return q && !q[2] ? m[1] + pre.slice(0, -1) + mk(q[0], q[1], 8) + ([0, 8].includes(q[1]) ? '랐다' : '렀다') : null; }
  if (s[2]) return m[1] + st + ([0, 8].includes(s[1]) ? '았다' : '었다');
  if (s[1] === 18 && pre) { const q = syl(pre.slice(-1)); if (q && [0, 8].includes(q[1])) return m[1] + pre + mk(s[0], 0, 20) + '다'; } // 담그다·모으다: 앞 소리가 밝으면 ㅏ로(담갔다·모았다)
  const V = { 0: 0, 4: 4, 1: 1, 5: 5, 6: 6, 8: 9, 13: 14, 20: 6, 18: 4, 11: 10, 16: null }[s[1]];
  return V == null ? null : m[1] + pre + mk(s[0], V, 20) + '다';
};
const LOSS = ['배우자', '정인', '자식', '스승', '어머니', '아버지', '의형제', '형제자매', '제자', '벗'];
const dot = s => String(s).replace(/[.。]$/, '') + '.';
// 제목이 이미 날을 말하면(「그날 담 위의 아이」「처형 날」) 「…」의 날을 붙이지 않는다(2026-12-26 QA: 「그날 담 위의 아이」의 날)
const dayOf = n => !n ? '' : /^그날|날$|밤$|아침$/.test(n) ? `「${n}」, ` : `「${n}」의 날, `;
CHAP.recap = function (P, a, b) { // 나이 a 이상 b 이하
  const i = I(), out = [];
  const L = ((P.v2 && P.v2.arcLog) || []).filter(x => (x.age != null ? x.age : x.y - P.start.y) >= a && (x.age != null ? x.age : x.y - P.start.y) <= b && (x.mem || x.t))
    .map((x, k) => ({ k, w: (x.rank || 3) + (x.mem ? 0.5 : 0), t: x.mem || (s => s && s.length <= 46 ? s : null)(CHAP.past(x.t)), id: x.id })).filter(x => x.t && !/\d/.test(x.t) && !(P.walks && /^["“]/.test(x.t)) /* 고른 말 한마디만 떼어 놓으면 무슨 일이었는지 모른다 */);
  const arcs = L.sort((x, y) => y.w - x.w || x.k - y.k).slice(0, 2);
  for (const x of arcs.sort((p, q) => p.k - q.k)) { const def = V2.ARC_BY_ID[x.id], own = ((P.v2.arcLog || []).find(e => e.id === x.id) || {}).mem; out.push(own ? dot(x.t) : `${dayOf(def ? def.title : '')}${dot(x.t)}`); }
  const seen = new Set();
  const ev = (P.events || []).map(e => { const m = String(e).match(/^(\d+)세에 (.+)$/); return m && +m[1] >= a && +m[1] <= b ? m[2] : null; }).filter(t => t && !/\d/.test(t) && G.V2_CHAPTER_EVENTS.test(t) && !G.V2_CHAPTER_SKIP.test(t) && !seen.has(t) && seen.add(t));
  const ew = t => /혼인|등졌|파문|쫓겨|세웠다|불렸다/.test(t) ? 3 : /들었다$|절정|화경|현경|딸 |아들 /.test(t) ? 2 : 1;
  const e1 = ev.map((t, k) => ({ t, k })).sort((x, y) => ew(y.t) - ew(x.t) || x.k - y.k)[0]; if (e1) out.push(dot(e1.t));
  const y0 = P.start.y + a, y1 = P.start.y + b;
  const dead = (P.bonds || []).filter(n => n.alive === false && n.name && n.died >= y0 && n.died <= y1 && (n.deathKnown || (n.rels || []).some(r => r !== '벗'))).map(n => ({ n, r: LOSS.find(r => (n.rels || []).includes(r)) })).filter(x => x.r).sort((x, y) => LOSS.indexOf(x.r) - LOSS.indexOf(y.r))[0];
  { const f = out.length < 3 && LIFE.FORK && LIFE.FORK.best(P, a, b); if (f && f.did.length <= 46) out.push(`${dayOf(f.n)}${dot(f.did)}`); } // 그 시절을 가른 자리에서 고른 길(engine/events/forks.js)
  if (dead && out.length < 4) { const r = dead.r === '배우자' ? (dead.n.sex === 'f' ? '아내' : '남편') : dead.r === '자식' ? (dead.n.sex === 'f' ? '딸' : '아들') : dead.r === '형제자매' ? '동기' : dead.r; out.push(`${r} ${i.J(dead.n.name, '을를')} 잃었다.`); }
  return out.slice(0, 3);
};

// ---------- 장을 넘긴다 ----------
function close(P, lastAge) { const c = P.v2.chap, e = c && c.log[c.log.length - 1]; if (!e || e.lines) return e || null; e.lines = CHAP.recap(P, e.age, lastAge); return e; }
CHAP.turn = function (P) { // 지금 낼 장이 있으면 조각을, 없으면 null을 준다
  if (!P || !P.v2 || !P.alive || !CH.length) return null;
  const c = P.v2.chap = P.v2.chap || { i: -1, log: [] }, CL = CHAP.of(P), k = CHAP.at(P.year, P.month, CL); if (k <= c.i) return null;
  if (c.i >= 0 && (P.closed || P.plan === '폐관')) return null; // 문을 닫고 있는 동안에는 세상이 바뀐 것을 모른다. 나온 날 쌓인 소식과 함께 안다(v2/engine/systems/inner.js)
  const before = c.i < 0 ? null : close(P, P.month > 1 ? P.age : P.age - 1), d = CL[k], me = CHAP.me(P), world = CHAP.world(P, d);
  c.i = k; c.log.push({ id: d.id, n: d.n, no: d.no, y: P.year, age: P.age, me, lines: null });
  I().say(P, `\u2063${d.no} 「${d.n}」. ${world}` /* 세상 이야기라 내 소속의 말로 바꾸지 않는다 */, 'world', P.month || 1);
  return { id: d.id, no: d.no, n: d.n, world, me, past: before && before.lines.length ? { n: before.n, lines: before.lines } : null };
};
const run0 = LIFE.run;
LIFE.run = function* (P) {
  const g = run0.apply(this, arguments); let r = g.next(), first = true;
  while (!r.done) {
    const v = r.value;
    if (first || (v && v.tick)) { first = false; const seg = CHAP.turn(P); if (seg) yield { chapter: seg }; }
    r = g.next(yield v);
  }
  if (P.v2) close(P, P.age);
  return r.value;
};
})(typeof window !== 'undefined' ? window : globalThis);
