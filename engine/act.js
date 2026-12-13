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
  if (!lead && !named && (st.prev === 'nar' || st.prev == null || (st.talk.length >= 2 && !st.talk.includes(who)))) {
    const ask = /\?$/.test(String(t).trim());
    head = who === 'me' ? (ask ? '내가 물었다. ' : '내가 말했다. ') : ctx.label[who] ? `${I().J(ctx.label[who], '이가')} ${ask ? '물었다' : '말했다'}. ` : '';
  }
  st.prev = who; st.talk = st.talk.filter(x => x !== who).concat(who).slice(-2);
  // 남의 말에는 보이지 않는 표식(U+2060)을 붙여 화면이 내 말과 남의 말을 가른다
  return `${head}"${who === 'me' ? '' : '\u2060'}${slots(ctx, t)}"`;
}
S.render = (ctx, beats) => { const st = { prev: null, talk: [], nar: '' }; return [].concat(typeof beats === 'function' ? beats(ctx) : beats || []).map(b => beat(ctx, b, st)).filter(Boolean).join(' '); };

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
  const cand = D.happen.map(h => { let w = h.w(ctx) || 0; if (w > 0 && ctx.last && ctx.last.h === h.id && !h.again) w *= 0.25; return [h, w]; }).filter(x => x[1] > 0);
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
  let i = 0;
  if (opts.length > 1) {
    i = yield { stake: 2, ask: h.title || t.n, gist: slots(ctx, h.gist || ''), text, options: opts.map(o => [slots(ctx, o.t), o.hint || '']), at: t.at, month,
      npc: main && { name: main.name, role: main.role }, who: main, keepTalk: true };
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
  if (body) I().say(P, body, good ? 'ok' : 'ng', month);
  const on = ctx.cast[o.on || h.main || 'cousin'] || null;
  P.fxWhy = o.c ? `${o.c} 판정 · ${stage}` : `「${slots(ctx, o.t)}」를 택해서`;
  yield* I().applyFx(P, res.fx || [], on, t);
  P.fxWhy = null;
  ctx.mem.push(Object.assign({ y: P.year, h: h.id, pick: o.id, ok: good }, res.mark || {}));
  if (ctx.mem.length > 12) ctx.mem.shift();
};
})(typeof window !== 'undefined' ? window : globalThis);
