// 이야기 감독(2026-12-25 대개편 1-1). 장면을 열지 말지는 여기 한 곳이 정한다. 화면에 내는 글은 없다.
// 예전에는 한 해 상한(life.js YEAR_ASK_CAP), 곁가지 문턱(evtax.js slotSkip), 배우는 해 솎기(sectyear.js SY.prune·train.js TR.cap), 저마다의 여덟 번 상한(rapport·orgs·romance·marry),
// 제목 간격(life.js tplOk·tplWeight), 같은 물음·소문·할 일 간격(v2.js quietAnswer)이 따로 놀았다. 모두 이 파일로 옮겼다.
//
//  셈
//   DIR.note(P, q)      실제로 물은 물음 하나를 적는다(depth.js LIFE.run 한 곳에서만 부른다): 올해·이달 물음 수, 갈래마다 몇 번·언제
//  묻기 전에
//   DIR.room(P, tier)   이 급의 장면을 올해 더 열 수 있는가(나이대마다 한 해 예산. 급이 낮은 것부터 자리를 잃는다)
//   DIR.fresh(P, title) 같은 갈래를 다시 열어도 되는가(여섯 해 안에는 다시 열지 않고, 한 생에 GAP·CAP까지)
//   DIR.slot(P, f)      한 해 짜임의 칸(life.js year)을 열어도 되는가
//   DIR.enter(P)        장면 실행기(act.js)가 들어설 때: 이어지는 대목이면 free, 아니면 급을 보고 ok
//   DIR.gate(P, g)      제가 직접 묻는 길: 아무 말도 꺼내지 않은 채 첫 물음에 닿았는데 자리가 없거나 겪은 갈래면 그대로 접는다
//   DIR.monthFull(P, n) 이달 물음이 찼는가(v2_gate G5)
//   DIR.tale(P)        이어지는 이야기나 사이드 스토리가 도는 중인가. 도는 동안 상관없는 일(급 4 아래)은 자리를 얻지 못한다
//   DIR.markDue(P)      앞날을 다시 묻는 삶의 마디인가(life.js commitYear)
//  급: 4 큰 줄기(연표·전쟁·연계·주연·사경·후속·내가 고른 일)는 늘 연다. 3 아는 사람과 내 소속. 2 내 처지에 온 일. 1 낯선 사람과의 한 번짜리 일·소문.
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const DIR = LIFE.DIR = { stats: { shut: {} } };
const GAP = 6, CAP = 2; // 여섯 해 간격. 한 생 세 번까지이되 한 장면이 같은 제목으로 두 번 묻기도 해, 두 번 물은 갈래는 새로 열지 않는다
const cap = (age, v2) => !v2 ? (age < 15 ? 3 : age < 30 ? 5 : age < 50 ? 4 : 2) : age < 15 ? 2 : age < 30 ? 3 : age < 50 ? 2 : 1; // 2026-12-26 사용자: 저절로 오는 사건을 절반쯤으로. 전에는 3·5·4·2였다
const D = P => P.dir || (P.dir = { y: null, n: 0, mk: null, mn: 0, fam: {}, still: false, mark: null, marks: 0, todo: null, same: {}, last: null });
const cur = P => { const d = D(P); if (d.y !== P.year) { d.y = P.year; d.n = 0; } return d; };

// 갈래: 물음에 갈래 열쇠(q.fam)가 실려 있으면 그것이, 없으면 제목이 갈래다. 판마다 제목이 달라도 같은 갈래로 센다. 사람 이름만 바뀌는 제목은 이름을 뗀다
const fam = t => String(t == null ? '' : t).replace(/<[^>]+>/g, '').trim().replace(/^.{1,14} · (나눈 이야기|보낼 서신)$/, '· $1');
// 되풀이로 치지 않는 물음: 싸움의 진행과 차림표
const PLAIN = /^(이번 달 할 일|앞으로 몇 해|찾아가기|싸움|결단|난전|결전|방어전|척후|마지막 한 수|쓰러진 상대|추격|대치|가게|장터|약방|대장간|헌책방|큰 가게|골동품점|흑점|초식|이름)/;

// 한 장면이 같은 제목으로 두세 번 이어 묻는 갈래: 한 번 겪으면 새로 열지 않는다(두 번째부터는 물음이 네댓 번 쌓여 되풀이로 읽힌다)
const ONCE = new Set(['함께 일하자는 제안', '한 자리', '뒷배의 보복', '나를 쫓는 사람', '갈림길의 다툼', '쓰러진 동료', '대신 맞은 칼', '스승의 옛 원수', '산문의 제자 시험', '동료의 지난날', '다른 문파의 후기지수들', '향 세 대', '고개 위']);

// ---------- 셈 ----------
DIR.note = function (P, q) {
  const d = cur(P), mk = P.year * 13 + (P.month || 0);
  d.n++; if (d.mk !== mk) { d.mk = mk; d.mn = 0; } d.mn++;
  const k = fam(q.fam || q.ask); if (!k || PLAIN.test(k) && !(LIFE.srcOf(P) || []).some(x => /^ORG\./.test(x))) return; // 기관 이름을 단 장면(「약방」)은 가게 차림표가 아니다
  const f = d.fam[k] || (d.fam[k] = { n: 0, y: null }); f.n++; f.y = P.year;
};
DIR.asked = P => cur(P).n;
DIR.monthFull = (P, n = 3) => { const d = D(P); return d.mk === P.year * 13 + (P.month || 0) && d.mn >= n; };
// 해의 첫머리(life.js year): 조용한 해를 정한다. 나이가 들수록 잦고, 쉰 뒤에는 이어지는 해를 묶어 넘긴다
DIR.yearStart = function (P) {
  const d = cur(P), p = P.age < 20 ? 0 : P.age < 30 ? 0.08 : P.age < 50 ? 0.22 : P.age < 60 ? 0.38 : 0.5;
  d.still = P.R() < p && !(P.chain && !P.chain.paused) && !P.captivity && !P.jail;
};
const learning = P => !!(LIFE.TR && LIFE.TR.on(P)) || !!(LIFE.SY && LIFE.SY.on && LIFE.SY.on(P));
DIR.budget = P => { const d = cur(P); if (d.still) return 0; return Math.max(P.v2 ? 1 : 2, cap(P.age, !!P.v2) - (P.age >= 8 && P.age < 30 && learning(P) ? 1 : 0)); };
// ---------- 도는 이야기 ----------
// 2026-12-25 사용자: 사이드 스토리는 중간 개입을 최대한 없앤다. 이어지는 이야기는 동시에 두 줄기까지다.
//  chain 연계 이야기가 도는 동안 / side 사이드 스토리가 열리는 달의 앞뒤 한 달 / year 사이드 스토리가 있는 해의 나머지 달
// 줄기 자체의 장면과 주연·연표(급 4), 목숨을 노리고 온 칼은 막지 않는다
DIR.tale = function (P) {
  if (P.chain && !P.chain.paused) return 'chain';
  const V = P.v2, m = P.month || 1; if (!V || !V.queue) return null;
  const q = V.queue.find(x => x.k === 'side' && !x.news && !x.part && x.y === P.year), l = V.side && V.side.log && V.side.log.find(x => x.y === P.year);
  if (q) return m >= q.mo - 1 ? 'side' : 'year'; return l ? (l.mo == null /* 지금 그 장면 안이다 */ || m <= l.mo + 1 ? 'side' : 'year') : LIFE.SIDE && LIFE.SIDE.due(P) ? 'year' : null;
};
const OWN = /^(chain:|SIDE\.)/, ownTale = P => (LIFE.srcOf ? LIFE.srcOf(P) : []).some(x => OWN.test(x));
DIR.cut = (P, tier) => { const t = tier < 4 && !ownTale(P) && DIR.tale(P); return !!t; };
// what: 부르는 쪽이 아는 갈래(한 해 짜임의 칸 이름이나 사건 틀의 src). 넘기지 않으면 출처 더미에서 읽는다
DIR.room = function (P, tier = 2, what) {
  const w = !P.v2 || P._mineArc || P._keep /* 한 생에 한 번뿐인 고비(스승이 바뀌는 날, 대제자를 세우는 날)는 절반으로 줄이지 않는다 */ || !LIFE.WHEN ? null : LIFE.WHEN.gate(P, tier, what); // 처지와 결(engine/events/when.js)
  if (w && w.ok === false) return false; if (tier >= 4) return true; if (DIR.cut(P, tier)) return false;
  if (w && w.free) return cur(P).n < DIR.budget(P) + 2; // 내가 벌인 일은 찾아오는 일의 수에 묶이지 않는다. 한 해가 넘치지 않을 만큼만 본다
  if (!DIR.roomy(P, tier)) return false; if (!P.v2 || P._mineArc || P._keep) return true;
  const k = admKey(P, what), a = ADM.get(P); if (k && (a === k || a === 'S' + P.year + '|' + P.month)) { ADM.set(P, k); return true; } // 이미 뽑힌 일은 그 장면의 첫 물음에서 다시 뽑지 않는다. 전에는 한 번 부른 자리에서 두세 번 굴려, 어떤 길은 절반이고 어떤 길은 넷에 하나였다
  if (P.R() >= (w && w.p != null ? w.p : [1, 0.32, 0.36, 0.48][tier])) return false; if (w && w.kind) LIFE.WHEN.took(P, w.kind); if (k) ADM.set(P, k); return true;
};
const ADM = new WeakMap(), PASS = /^(archAsks|year|DIR\.|LIFE\.|run|KN\.|KA\.|CHX\.|TT\.|SAFE)/ /* 겉을 싸는 이름들. 무슨 일인지 말해 주지 않는다 */, admKey = (P, what) => { const r = !what && LIFE.srcOf ? LIFE.srcOf(P).find(x => !PASS.test(x)) : null; return r ? P.year + '|' + r : null; };
DIR.roomy = function (P, tier) { const b = DIR.budget(P); return cur(P).n < b - (tier === 1 ? Math.min(2, b - 1) : tier === 2 ? Math.min(1, b - 1) : 0); }; // 수만 본다. 뽑지 않는다

// ---------- 저절로 오는 일의 수(2026-12-26 사용자: 이벤트가 너무 많고 대부분 불필요하다. 절반쯤으로. 내가 찾아가는 일은 뺀다) ----------
//  확률을 고루 반으로 자르지 않는다. 먼저 빠지는 것은 되풀이, 나와 줄이 닿지 않는 장면, 먼 세력의 소식, 뒤가 없는 한마디다.
//  남기는 것은 내가 고른 일의 뒷일, 이어지는 이야기, 갈림길, 죽음과 이별, 고향의 사정, 결말이다
//   DIR.far(P, p)    나와 상관없는 먼 소식 한 줄을 올해 더 들어도 되는가. 한 해에 하나, 큰 사건의 소식이 있는 해에는 없다
//   DIR.talks(P)     올해 곁의 사람이 먼저 건네는 한마디의 수
//   DIR.threads(P)   올해 저절로 여는 줄기 장면(주연·접점·소문·찾아온 사람…)의 수
//   DIR.prune(P)     올해 잡힌 줄기 장면이 그 수를 넘으면 뒤가 이어지는 것부터 남기고 나머지는 다음 해로 돌린다
const day = P => { const d = cur(P); if (d.py !== P.year) { d.py = P.year; d.far = 0; d.th = 0; } return d; };
DIR.far = function (P, p = 0.5) {
  const d = day(P), q = P.v2 && P.v2.newsQ; if (d.far >= 1 || q && q.some(x => x.y === P.year)) return false;
  if (P.age < 12) p *= 0.6; if (LIFE.indoors && LIFE.indoors(P)) p *= 0.5; if (P.R() >= p) return false; d.far++; return true;
};
DIR.talks = P => P.age < 10 ? (P.year % 2 ? 1 : 0) : P.age < 15 || P.age >= 50 ? 1 : P.R() < 0.15 ? 2 : 1;
DIR.threads = P => { const r = P.R(); return P.age < 15 ? (r < 0.8 ? 1 : 0) : P.age < 30 ? (r < 0.3 ? 2 : r < 0.9 ? 1 : 0) : P.age < 50 ? (r < 0.1 ? 2 : r < 0.75 ? 1 : 0) : r < 0.6 ? 1 : 0; };
const LOOSE = new Set(['lead', 'bit', 'arc', 'contact', 'cross', 'boon', 'hear', 'hall', 'mind', 'heir', 'season', 'ybtie', 'vil', 'part']);
// 이어지는 이야기인가. 클수록 먼저 남는다
const weigh = function (P, q) {
  if (q.main) return 9; // 이 시대의 큰 줄기(v2/engine/world/fall.js)
  if (q.k === 'mind') return 9; // 낌새를 이미 보였다. 몇 해에 한 번이다(v2/engine/systems/mind.js)
  if (q.ord || q.part || q.k === 'part' || q.k === 'vil') return 9; // 뒷이야기, 이별과 재회, 귀향
  if (q.k === 'hear') { const s = (G.HEAR || []).find(x => x.id === q.id) || {}; return s.home ? 9 : s.sit || s.march ? 5 : 2; }
  if (q.k === 'arc') { const r = LIFE.V2 && LIFE.V2.arcRank ? LIFE.V2.arcRank(q.id) : G.V2 && G.V2.arcRank ? G.V2.arcRank(q.id) : 0; return r >= 4 || G.V2 && G.V2.arcCamp && G.V2.arcCamp(q.id) ? 9 : 3 + r / 10; }
  if (q.k === 'lead') { const e = ((G.LEAD_EV || {})[q.id] || []).find(x => x.id === q.ev) || {}; return e.dead ? 9 : e.need ? 6 : e.love || e.rel ? 5 : 3; }
  return { bit: 3, heir: 4, season: 2, ybtie: 3, hall: 3, contact: 1, cross: 2, boon: 1 }[q.k] || 1;
};
DIR.prune = function (P) {
  const Q = P.v2 && P.v2.queue; if (!Q) return; const d = day(P), H = LIFE.WHEN, fold = q => { Q.splice(Q.indexOf(q), 1);
    if (q.k === 'lead' && P.v2.lv && P.v2.lv.done) delete P.v2.lv.done[q.id + ':' + q.ev]; if (q.k === 'arc' && P.v2.arc && P.v2.arc[q.id] === -1) delete P.v2.arc[q.id]; if (q.k === 'hear' && P.v2.town && P.v2.town.cur && P.v2.town.cur.ask === P.year) P.v2.town.cur.ask = 0; };
  if (H) for (const q of Q.slice()) if ((LOOSE.has(q.k) || q.k === 'side' && !q.part) && H.stale(P, q)) fold(q); // 처지에 막혀 묵힌 일이 때를 넘겼다
  const l = Q.filter(q => q.y === P.year && LOOSE.has(q.k) && (!H || H.due(P, q))).map(q => ({ q, w: weigh(P, q) + P.R() * 0.9 })).sort((a, b) => b.w - a.w); let n = Math.max(0, DIR.threads(P) - d.th);
  for (const x of l) { if (x.w >= 9 || n > 0) { n--; continue; } fold(x.q); /* 미뤄 둔 표시를 풀어 다음 해에 다시 살핀다 */ }
};
DIR.thread = P => { const d = day(P), n = (P.v2 && P.v2.queue || []).filter(q => q.y === P.year && LOOSE.has(q.k)).length; return d.th + n < (P.age < 15 ? 1 : 2) && (P.age < 30 || d.th + n < 1 || P.R() < 0.2); }; // 달마다 살피는 길(찾아온 주연, 길에서 마주침)
DIR.threadIn = P => { day(P).th++; };
DIR.fresh = function (P, title, o = {}) {
  const k = fam(title), f = D(P).fam[k]; if (!k || (PLAIN.test(k) && !f)) return true;
  const n = Math.max(f ? f.n : 0, (P.titleN || {})[k] || 0), y = Math.max(f && f.y != null ? f.y : -1e9, (P.titleY || {})[k] ?? -1e9);
  return n < (ONCE.has(k) ? 1 : o.cap || CAP) && P.year - y >= (o.gap || GAP);
};

// ---------- 보이는 제목 ----------
// 엔진 안쪽은 물음을 갈래 이름(q.ask)으로 알아본다. 화면·기록에 나갈 때만 그 판의 제목으로 바꾸고 갈래는 q.fam에 남긴다(맨 바깥 고리 engine/events/record.js가 부른다)
DIR.head = function (P, q) {
  if (!q || !q.ask) return ''; if (q.head) return q.head;
  const H = G.ASK_HEADS || {}, k = String(q.ask), f = H[k] || H[k.replace(/^.* · /, '· ')];
  let v = null; try { v = f ? f(q, P, LIFE._in.J) : null; } catch (e) { v = null; } return v || k;
};
DIR.show = (P, q0) => { const q = LIFE.LAND && q0 && q0.ask && q0.who ? LIFE.LAND.arrive(P, q0) : q0, h = q && q.ask && !q.input ? DIR.head(P, q) : null; return h && h !== q.ask ? Object.assign({}, q, { ask: h, fam: q.fam || q.ask }) : q; };

// ---------- 급 ----------
// 출처 더미(LIFE.srcOf)에서 가장 바깥의 부른 곳으로 급을 읽는다
const TIER = [[/^(worldYear|dreadYear|OUT\.|WAR\.|LEV\.|PART\.|V2\.|ARC\.|YB\.|CH\.|BR\.|MAD\.|PR\.|SY\.|T\.|LOVE\.|loveStep|matchmaking|captivityYear|rescueYear|sagaYear|pathEvents|earlyYear|gateYear|E\.elixirDay|commitYear|breakYear|hookEvent|TR\.|KY\.|RP\.visitNow|H\.soldYear|LOVE\.pregMonth)/, 4],
  [/^(BE|RP|HOUSE|CIRCLE|SOC|TI|SECT|ORG|CULT|GR|ES|EP|COUNCIL|BD|F|FR|E|PP|EG|T|H|MT|GV|TC)\./, 3], [/^(threatYear|bondStep|npcYear|storyYear|allyYear|careerYear|pillStashYear|seatOffer|tourneyYear|forceBizYear|d:(comp|force|kin|family|heart|debt|jail))/, 3],
  [/^(WGL|WEV)\./, 2], [/^(rumorHear|rumorYear|proposalYear|incident|singleYear|meetSomeone|localCrisis|rumorStep|leadStep|OFFER\.)/, 1]];
const tierOf = id => { for (const [re, t] of TIER) if (re.test(id)) return t; return null; };
// 이 이름이 더미에 있으면 이미 열린 장면 안이다: 내가 고른 일의 뒤이음, 연계 이야기, 연표
const INSIDE = /^(ACT\.run|tplb?:|chain:|arc:|C\.month|d:v2|SC\.|follow:|hook:|fightAsk|fight$|warRun)/;
DIR.where = function (P, skipLast) {
  const S = (LIFE.srcOf ? LIFE.srcOf(P) : []).slice(0, skipLast ? -1 : undefined), out = { free: false, tier: 2 };
  let t = null; for (const id of S) { if (INSIDE.test(id)) out.free = true; if (t == null) t = tierOf(id); }
  // 세상 소식의 해(worldYear) 안에서 도는 마을 일(WGL·WEV)은 큰 줄기가 아니다
  if (S.some(x => /^(WGL|WEV)\./.test(x)) && !S.some(x => /^(d:v2|V2\.)/.test(x))) t = 2;
  if (t != null) out.tier = t; return out;
};
const shut = (P, k) => { const o = DIR.stats.shut; o[k] = (o[k] || 0) + 1; return false; };
DIR.enter = function (P) { const w = DIR.where(P, true); if (w.free || w.tier >= 4 && DIR.room(P, 4)) return { ok: true, free: w.free, tier: w.tier }; return { ok: DIR.room(P, w.tier) || shut(P, 'room'), free: false, tier: w.tier }; };
// 한 해 짜임의 칸
const SLOT = { path: 4, gate: 4 /* 대문파의 대모집 */, incident: 1, single: 1, meet: 1, life: 1, state: 2, scope: 1, mask: 1, invite: 2, match: 4, talent: 4 /* 스승과 무공을 얻는 길. 장면이 줄어도 배움은 줄지 않게 */, career: 2, heir: 3, tourney: 3, fbiz: 3, planAct: 4, fitJob: 3, fitBond: 3, fitWound: 3, fitFac: 4, sect: 3, edge: 3 };
DIR.slot = function (P, f) {
  if (f && typeof f === 'object') return true; // 인연의 떡밥(보은·설욕·복수): 지난 일의 뒤이음
  const s = String(f); ADM.delete(P); if (/^(follow:|sy:|d:(v2|jail)$)/.test(s)) return true; const yes = v => { if (v) ADM.set(P, 'S' + P.year + '|' + P.month); return v; }; // 여기서 뽑힌 칸은 첫 물음에서 다시 뽑지 않는다
  if (P.v2 && s === 'meet' && P.age >= 16 && P.age < 36 && !P.spouse && !(P.bonds || []).some(b => b.alive !== false && (b.rels || []).some(r => ['정인', '혼약', '마음에 둔 사람'].includes(r)))) return yes(P.R() < 0.75) || shut(P, 'slot:meet'); // 짝이 될 사람을 만나는 길은 남긴다
  const t = SLOT[s] || (/^d:/.test(s) ? tierOf(s) || 2 : 2); if (/^d:/.test(s) && LIFE.srcPush && P.v2) { const n = LIFE.srcPush(P, s); try { return yes(DIR.room(P, t)) || shut(P, 'slot:' + s); } finally { LIFE.srcPop(P, n); } }
  return yes(DIR.room(P, t, s)) || shut(P, 'slot:' + s);
};

// ---------- 사건 틀(life.js tplOk·tplWeight가 묻는다) ----------
const ONGOING = new Set(['후속', '세계', '큰']);
// 산문이 없는 집 사람에게 산문 제자의 글이 오지 않게 하던 낱말 훑기는 사건마다의 꼬리표(산문)로 옮겼다(data/when_events.js)
DIR.tpl = function (P, t) {
  if (ONGOING.has(t.src) || !t.n) return true;
  if (t.need && t.need.retryPath) return true; // 배움의 단계를 다시 두드리는 일
  return DIR.fresh(P, t.n, t.src === '놀이' ? { cap: 1 } : {});
};

// ---------- 제가 직접 묻는 길 ----------
const real = q => q && q.ask && !q.notice && !q.input && Array.isArray(q.options) && q.options.length > 1;
const lines = P => ((P.log && P.log[P.log.length - 1] || {}).lines || []).length + (P._sayLater || []).length;
DIR.ok = function (P, q) {
  const w = DIR.where(P); if (w.free || q.sys || q.due) return true;
  if (!DIR.fresh(P, q.fam || q.ask)) return shut(P, 'fam'); return DIR.room(P, w.tier) || shut(P, 'room');
};
DIR.gate = function* (P, g) {
  const L0 = lines(P), base = (LIFE.srcOf(P) || []).length; let r = g.next(), first = true;
  while (!r.done) {
    if (first && real(r.value)) { first = false; if (P.alive && lines(P) === L0 && !DIR.ok(P, r.value)) { try { g.return(); } finally { LIFE.srcPop(P, base); } return undefined; } }
    const v = yield r.value; r = g.next(v);
  }
  return r.value;
};

// ---------- 묻지 않고 넘기는 답(v2.js quietAnswer가 묻는다) ----------
const label = o => String(Array.isArray(o) ? o[0] : o && typeof o === 'object' ? (o.t || o.n || '') : o);
// 이번 달 할 일: 철이 바뀌는 달에, 고를 것이 둘 넘을 때, 두 해에 한 번(쉰 뒤에는 네 해). 그 사이에는 하던 일과대로 흐른다
DIR.todo = function (P, opts, months) { const d = D(P); if (!months.has(P.month) || opts.length <= 2 || !DIR.room(P, 2) || (d.todo != null && P.year - d.todo < (P.age >= 50 ? 4 : 2))) return false; d.todo = P.year; return true; };
// 같은 물음이 같은 선택지로 세 번째 오면 앞서 고른 대로 한다(연계 이야기 안에서만 남는 자리)
DIR.same = function (P, q) {
  const d = D(P), k = String(q.ask); d.last = null; if (PLAIN.test(k) || q.notice || q.input || q._mt /* 가진 것을 내주거나 사람을 가르치는 물음은 늘 묻는다 */ || !Array.isArray(q.options) || q.options.length < 2) return null;
  const key = k + '|' + q.options.map(label).join('|'), e = d.same[key] = d.same[key] || { n: 0, pick: null }; e.n++;
  if (e.n > 2 && e.pick != null && e.pick < q.options.length) return e.pick; d.last = key; return null;
};
DIR.picked = (P, a) => { const d = D(P); if (d.last && typeof a === 'number' && d.same[d.last]) d.same[d.last].pick = a; };

// ---------- 삶의 마디 ----------
// 앞날을 다시 묻는 때: 소속이 바뀜 · 사경에서 일어남 · 혼인 · 쉰 언저리. 한 번 물으면 여덟 해는 다시 묻지 않고, 한 생에 두 번까지. 내가 화면에서 다시 정하겠다고 한 때(boardOpen)는 세지 않는다
DIR.markFree = P => { const d = D(P); return d.marks < 2 && !(d.mark != null && P.year - d.mark < 8); };
DIR.markDue = function (P, o) {
  const d = D(P); if (!DIR.markFree(P) || DIR.monthFull(P, 2)) return null;
  if (P.age >= 49 && P.age <= 52) return 'fifty';
  if (P.age >= 47 && d.marks >= 1) return null; // 쉰 고개 몫을 남겨 둔다
  if (o.seat) return 'seat';
  if (P.married && P.year - P.married <= 1 && ['수련', '폐관', '강호 유람', '협행·의뢰', '재정립'].includes(P.plan) /* 집을 비우는 길을 걷는 사람에게만 */ && P.spouse && P.spouse.alive !== false) return 'wed';
  if (P.flags.brUpY != null && P.year - P.flags.brUpY <= 2 && !(P.hurt >= 2)) return 'up';
  return null;
};
DIR.marked = P => { const d = D(P); d.mark = P.year; d.marks++; };

// 자동은 사건을 고르는 감독과 같은 분류를 읽는다. 새 규모 등급을 만들지 않는다.
const AUTO = LIFE.AUTO = { defaults: { minRank: 4, linked: true, life: true } };
AUTO.rules = P => { if (!AUTO.pref) { try { AUTO.pref = JSON.parse(G.localStorage && G.localStorage.getItem('muhyub.auto.rules') || '{}'); } catch (e) { AUTO.pref = {}; } } return Object.assign({}, AUTO.defaults, P && P.autoRules || AUTO.pref); };
AUTO.configure = (P, rules) => { const r = AUTO.rules(P); if ([0, 3, 4, 5].includes(+rules.minRank)) r.minRank = +rules.minRank; for (const k of ['linked', 'life']) if (typeof rules[k] === 'boolean') r[k] = rules[k]; if (P) P.autoRules = r; AUTO.pref = r; try { if (G.localStorage) G.localStorage.setItem('muhyub.auto.rules', JSON.stringify(r)); } catch (e) {} return r; };
AUTO.tax = (P, q = {}) => q.tax || (G.V2 && G.V2.taxOf ? G.V2.taxOf(q, P) : { rank: DIR.where(P).tier, form: '' });
AUTO.reason = (P, q = {}) => {
  if (q.talk) q = Object.assign({}, q.talk, { ask: q.talk.title || q.talk.ask || '' });
  if (P && P.autoToEvent && !q.notice) return '다음 사건에서 직접 고른다.';
  const r = AUTO.rules(P), t = AUTO.tax(P, q), k = String(q.fam || q.ask || ''), src = String(t.src || '');
  if (r.life && (q.combat && !q.combat.spar && q.combat.lethal !== false || /성인식|진로|입문|혼인|혼약|결혼|가출|사경|생사의|중상|계승|사문을 나가|교를 등지|진전 제자/.test(k) || /^(BR\.|LOVE\.(wed|preg)|pathEvents|gateYear|captivityYear)/.test(src))) return '삶을 바꾸는 선택이라 직접 고른다.';
  if (r.minRank > 0 && t.rank >= r.minRank) return '무게가 큰 사건이라 직접 고른다.';
  if (r.linked && t.rank >= 3 && /^(연계형|회수형)$/.test(t.form || '')) return '이어지는 이야기라 직접 고른다.';
  return '';
};
AUTO.delegated = (P, q) => !!P.auto && !AUTO.reason(P, q);
})(typeof window !== 'undefined' ? window : globalThis);
