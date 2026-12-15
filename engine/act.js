// 장면 실행기(2026-12-14 사용자: 하나의 사건이 사람·처지·지난 일에 따라 수십 수백 사건 노릇을 해야 한다).
// 예전 장면 대본은 완성된 글 한 덩어리를 뽑고 그 위에 말씨·이름·경지 문구를 글자 단위로 덧칠했다. 그래서 시작과 끝이
// 다른 판본에서 나오고(연싸움의 겁 많던 아이가 결과에서 낄낄댄다), 대사 주인이 바뀌고, 말씨가 한 따옴표 안에서 섞였다.
// 여기서는 달라질 것을 글보다 먼저 정한다.
//  1. ctx: 나(나이·직계/방계·경지·풍모·혼인), 가문 기질, 자리마다 누가 앉는지(산 사람만), 이 사건을 지난번에 어떻게 겪었는지
//  2. happen: 그 처지에서 벌어질 수 있는 일들. 가중치가 0이면 뜨지 않는다. 지난번과 같은 일은 덜 뜬다
//  3. 그 일의 시작·선택지·결과는 한 벌이다. 결과는 시작에 나온 사람과 사실만 쓴다
//  4. 대사는 줄마다 말하는 사람이 정해져 있다: ['nar', 서술] · ['me', 말머리, 대사] · [자리, 말머리, 대사]
//     말씨는 쓰는 사람이 처음부터 그 사람의 말씨로 쓴다. 다 쓴 대사의 어미를 고치지 않는다(keepTalk)
//  5. 무엇을 골랐고 어떻게 됐는지를 사람(P.actMem)에 남겨, 다시 뜨면 그 뒤에서 시작한다
(function (G) {
'use strict';
const L = G.LIFE, S = L.ACT = {}, I = () => L._in;
S.def = id => (G.ACTS || {})[id] || null;
S.mem = (P, id) => { const m = P.actMem || (P.actMem = {}); return m[id] || (m[id] = []); };

// {cousin} 이름 · {cousin|이가} 이름+조사 · {me} 내 이름
function slots(ctx, s) {
  const J = I().J;
  return String(s).replace(/\{([a-zA-Z]+)(?:\|([가-힣]+))?\}/g, (a, k, p) => {
    const v = k === 'me' ? ctx.P.name : ctx.label[k];
    if (v == null) return a;
    return p ? J(v, p) : v;
  });
}
function beat(ctx, b, st) {
  if (typeof b === 'function') b = b(ctx);
  if (!b) return '';
  if (typeof b === 'string') { st.prev = 'nar'; return (st.nar = slots(ctx, b)); }
  const [who, lead, said] = b;
  if (who === 'nar') { st.prev = 'nar'; return (st.nar = slots(ctx, lead)); }
  const t = typeof said === 'function' ? said(ctx) : said;
  if (!t) { if (lead) st.prev = 'nar'; return lead ? (st.nar = slots(ctx, lead)) : ''; }
  // 말머리가 없는 대사: 바로 앞이 서술이거나, 둘이 주고받던 사이에 새 사람이 끼면 누가 말했는지 밝힌다
  let head = lead ? slots(ctx, lead) + ' ' : '';
  // 바로 앞 서술이 그 사람을 주어로 썼으면(「가주가 아이들을 불러 세웠다.」) 화면이 그 사람 말로 읽으니 덧붙이지 않는다
  const named = who !== 'me' && ctx.label[who] && st.prev === 'nar' && st.nar && st.nar.includes(ctx.label[who]);
  // 처음 입을 여는 사람도 밝힌다(내 말 뒤에 윗사람이 끼어들면 화면이 앞사람 말로 읽는다)
  if (!lead && !named && (st.prev === 'nar' || st.prev == null || (who !== 'me' && !st.seen.has(who)) || (st.talk.length >= 2 && !st.talk.includes(who)))) {
    const ask = /\?$/.test(String(t).trim());
    head = who === 'me' ? (ask ? '내가 물었다. ' : '내가 말했다. ') : ctx.label[who] ? `${I().J(ctx.label[who], '이가')} ${ask ? '물었다' : '말했다'}. ` : '';
  }
  st.prev = who; st.seen.add(who); st.talk = st.talk.filter(x => x !== who).concat(who).slice(-2);
  // 남의 말에는 보이지 않는 표식(U+2060)을 붙여 화면이 내 말과 남의 말을 가른다
  return `${head}"${who === 'me' ? '' : '\u2060'}${slots(ctx, t)}"`;
}
// 말한 사람(ctx.spoke)을 남긴다: 갈림길 화면이 그 사람들을 장면에 세우고 대사에 이름표를 붙인다(q.people)
S.render = (ctx, beats) => { const st = { prev: null, talk: [], nar: '', seen: new Set() }; let out = [].concat(typeof beats === 'function' ? beats(ctx) : beats || []).map(b => beat(ctx, b, st)).filter(Boolean).join(' '); if (ctx.fix) out = ctx.fix(out); ctx.spoke = [...st.seen].filter(k => k !== 'me'); return out; };

// ---------- 여러 사건이 함께 쓰는 처지 읽기 ----------
// 소속의 결: cult 마교 / bandit 산채·수로채 / gang 방회·하오문 / sect 정파 문파 / monk 불가 / clan 세가 / gov 관부 / merc 표국·상단 / null 소속 없음
S.bucket = P => {
  const m = P.member, f = m && I().facDef(m.fid);
  if (!f) return null;
  if (f.t === '마' || (f.t === '암' && f.rel === '마')) return 'cult';
  if (f.t === '관') return 'gov';
  if (f.t === '정') return f.rel === '불' ? 'monk' : f.lad === 'clan' ? 'clan' : 'sect';
  if (f.t === '사') return f.lad === 'bandit' ? 'bandit' : 'gang';
  if (f.t === '암') return 'gang';
  if (f.t === '중') return ['escort', 'info'].includes(f.lad) ? 'merc' : f.rel === '불' ? 'monk' : 'sect';
  return 'sect';
};
S.sapa = b => b === 'bandit' || b === 'gang';
// 성정: engine/stance.js의 특성 묶음(hot·cold·sly·loyal·proud·zeal·timid·grudge)
S.temper = P => { const T = L.ST && L.ST.tempersOf ? L.ST.tempersOf(P) : []; const o = {}; for (const x of T) o[x.g] = x.n; return o; };
// 대사 속 나이는 우리말로
S.KN = n => { const T = ['', '열', '스물', '서른', '마흔', '쉰', '예순', '일흔'], O = ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉']; return n > 0 && n < 80 ? (T[Math.floor(n / 10)] + O[n % 10]) || '' : String(n); };
S.alive = b => b && b.alive !== false && !b.captive && !b.missing;
S.kin = (P, rel) => P.bonds.find(b => S.alive(b) && !b.apart && !b.far && (b.rels || []).includes(rel)) || null;
const FAM = ['아버지', '어머니', '형제자매', '배우자', '자식', '스승', '제자'];
// 같은 소속의 동료: 아는 사람 가운데 나이가 가까운 이를 먼저, 없으면 새로 만든다
S.peer = (P, o = {}) => {
  const i = I(), fid = P.member && P.member.fid, span = o.span || 5;
  const fit = b => S.alive(b) && b.fid === fid && Math.abs((b.age || 0) - P.age) <= span && !(b.rels || []).some(r => FAM.includes(r)) && !/장문|가주|교주|장로|사부|채주|방주|향주|당주|교두/.test(b.role || '') && (!o.not || !o.not.includes(b));
  const known = P.bonds.filter(fit);
  if (known.length && !o.fresh) return i.pk(P, known);
  const n = i.makeNpc(P, o.role || '동료', [0, 0], o.sex ? { sex: o.sex } : {});
  n.age = Math.max(o.min || 10, P.age + (o.age != null ? o.age : Math.floor(P.R() * 5) - 2)); n.born = P.year - n.age; n.fid = fid; n.org = (i.facDef(fid) || {}).n; n.home = P.home;
  i.meet(P, n, '아는 사람');
  return n;
};
// 수련을 맡은 윗사람: 소속에 따라 부르는 말이 다르다
S.elderWord = b => ({ sect: '사숙', monk: '사숙', clan: '교두', cult: '향주', bandit: '두령', gang: '형님', gov: '교관', merc: '표두' })[b] || '어른';
// 같은 소속 동료끼리 말씨: 정파·불가는 배분(먼저 든 사람이 위), 나머지는 나이로. 다섯 살 넘게 위면 윗사람
S.senior = (P, n, b) => (b === 'sect' || b === 'monk') ? (n.age || 0) > P.age : (n.age || 0) - P.age >= 5;
// 정파·불가의 동료 호칭: 위면 사형·사저, 아래면 사제·사매
S.sibTitle = (P, n, b) => (b === 'sect' || b === 'monk') ? (S.senior(P, n, b) ? (n.sex === 'f' ? '사저' : '사형') : (n.sex === 'f' ? '사매' : '사제')) : '';

function weighted(P, list) {
  const tot = list.reduce((a, [, w]) => a + w, 0); let r = P.R() * tot;
  for (const [x, w] of list) if ((r -= w) <= 0) return x;
  return list.length ? list[list.length - 1][0] : null;
}

S.run = function* (P, t, month) {
  const D = S.def(t.id); if (!D) return;
  const ctx = D.ctx(P, t);
  if (!ctx) return;
  ctx.P = P; ctx.mem = S.mem(P, t.id); ctx.last = ctx.mem[ctx.mem.length - 1] || null;
  ctx.label = ctx.label || {};
  ctx.lastOf = hid => { for (let k = ctx.mem.length - 1; k >= 0; k--) if (ctx.mem[k].h === hid) return ctx.mem[k]; return null; };
  const cand = D.happen.map(h => { let w = h.w(ctx) || 0; if (w > 0 && !h.again && ctx.mem.some(m => m.h === h.id)) w = 0; return [h, w]; } /* 한 번 겪은 일은 같은 글로 다시 오지 않는다. 다시 올 일은 again 갈래가 잇는다 */).filter(x => x[1] > 0);
  if (P._actForce) { const f = cand.filter(x => x[0].id === P._actForce); if (f.length) cand.splice(0, cand.length, ...f); } // 점검 도구용
  if (!cand.length) return;
  const h = weighted(P, cand);
  ctx.h = h.id; ctx.prev = ctx.lastOf(h.id);
  if (h.prep) h.prep(ctx);
  P.used[t.id] = (P.used[t.id] || 0) + 1; P.usedYear[t.id] = P.year;
  if (t.n) { (P.titleY = P.titleY || {})[t.n] = P.year; (P.titleN = P.titleN || {})[t.n] = (P.titleN[t.n] || 0) + 1; }
  const text = S.render(ctx, h.open);
  const opts = h.opts(ctx).filter(o => !o.if || o.if(ctx));
  const main = ctx.cast[h.main || 'cousin'] || null;
  const people = [main, ...ctx.spoke.map(k => ctx.cast[k])].filter((n, k, a) => n && n.name && a.indexOf(n) === k).slice(0, 3);
  let i = 0;
  if (opts.length > 1) {
    i = yield { stake: 2, ask: h.title || t.n, gist: ctx.fix ? ctx.fix(slots(ctx, h.gist || '')) : slots(ctx, h.gist || ''), text, options: opts.map(o => [ctx.fix ? ctx.fix(slots(ctx, o.t)) : slots(ctx, o.t), o.hint || '']), at: t.at, month,
      npc: main && { name: main.name, role: main.role }, who: main, people: people.length > 1 ? people : undefined, keepTalk: true, noVar: true };
  }
  if (!Number.isInteger(i) || !opts[i]) i = 0;
  const o = opts[i];
  I().say(P, text, '', month);
  if (opts.length > 1) I().say(P, `▸ ${slots(ctx, o.t)}`, 'pick', month);
  let stage = '성공';
  if (o.c) { const r = I().check(P, o.c, o.dc || 50, o.mod ? o.mod(ctx) : 0, `${t.n} ${o.t}`); stage = r.stage; }
  const good = stage === '대성공' || stage === '성공';
  const res = o.res(ctx, good, stage) || {};
  const body = S.render(ctx, res.beats);
  if (body) { I().say(P, body, good ? 'ok' : 'ng', month); const Ln = P.log[P.log.length - 1].lines, ln = Ln[Ln.length - 1]; if (ln && ln.cls === (good ? 'ok' : 'ng')) ln.full = true; } // 손으로 짠 결과는 결과 창이 가운데를 접지 않는다(v2 resultSeq)
  const on = ctx.cast[o.on || h.main || 'cousin'] || null;
  P.fxWhy = o.c ? `${o.c} 판정 · ${stage}` : `「${slots(ctx, o.t)}」를 택해서`;
  yield* I().applyFx(P, res.fx || [], on, t);
  P.fxWhy = null;
  ctx.mem.push(Object.assign({ y: P.year, h: h.id, pick: o.id, ok: good, peer: main ? main.name : null }, res.mark || {}));
  if (ctx.mem.length > 12) ctx.mem.shift();
};
})(typeof window !== 'undefined' ? window : globalThis);
