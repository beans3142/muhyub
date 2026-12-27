// 생업: 장사·신령·약·예인 묶음의 사건 정리 대장과 새 장면. 규칙은 docs/ev-ledger/README.md, 원래 사건 목록은 docs/ev-ledger/tradeb.tsv
// 이 파일에는 장면을 적는 틀만 둔다. 글은 직업마다 나눈 tradeb_*.js에 있다. 결과는 src/engine/events/act.js의 형식 그대로다.
//
// S(id, { from: [합치는 사건], sc: [장면…] })  장면이 하나면 sc 없이 바로 적는다
//   장면 { src: [이 장면으로 오는 사건], t: 제목, call: 상대를 부르는 말(없으면 이름), who: '역할', kn: '관계'(이미 아는 사람),
//          ex: { a: ['부르는 말', '관계나 역할'] }, if: 조건, o: 여는 글, ch: [갈래…] }
//   글: 한 줄이 한 대목. 「w: 말」은 상대의 말, 「me: 말」은 내 말, 나머지는 서술. 줄 앞의 [조건]이 맞을 때만 나온다. {w|이가} {me}
//   갈래: ['고를 말', 0, 글, '효과', 다음] 또는 ['고를 말', '지략50', 된 글, '효과', 안 된 글, '효과', { next, bad }]
//   조건: src/engine/life.js의 cond 문법에 src:사건id, p:번호(지금까지 고른 갈래), ok(바로 앞 판정)를 더했다. &로 잇고 !로 뒤집는다
(function (G) {
'use strict';
const L = G.EV_LEDGER = G.EV_LEDGER || {}, A = G.ACTS = G.ACTS || {}, I = () => G.LIFE._in;
const test = (c, s) => String(s).split('&').every(x => {
  if (x[0] === '!') return !test(c, x.slice(1));
  if (x === 'ok') return !!c.ok;
  if (x.startsWith('src:')) return x.slice(4).split(',').includes(c.src);
  if (x.startsWith('p:')) return c.picks.includes(x.slice(2));
  if (x.startsWith('has:')) return !!c.cast[x.slice(4)];
  if (x.startsWith('was:')) { const [k, v] = x.slice(4).split('/'), m = (c.P.actMem || {})[k]; return !!m && (!v || m.some(y => y.h === v || (y.picks || []).includes(v))); } // 앞서 겪은 장면
  if (x === 'mor') return (c.P.traits || []).length > 0 && c.P.align >= 20;
  return I().cond(c.P, x, c.cast.w);
});
const beats = s => c => String(typeof s === 'function' ? s(c) : s || '').split('\n').map(l => l.trim()).filter(Boolean).map(l => {
  let m; while ((m = l.match(/^\[([^\]]+)\]\s*/))) { if (!test(c, m[1])) return null; l = l.slice(m[0].length); }
  if ((m = l.match(/^(w|me|[a-e]):\s*(.*)$/))) return [m[1], '', m[2]];
  return ['nar', l];
}).filter(Boolean);
const fxs = s => (Array.isArray(s) ? s : String(s || '').split(/\s+/)).filter(Boolean);
const opt = (o, k) => {
  let t = o[0], cd = null; const m = t.match(/^\[([^\]]+)\]\s*/); if (m) { cd = m[1]; t = t.slice(m[0].length); }
  const id = String(k + 1), ck = o[1] && String(o[1]).match(/^([^\d]+)(\d+)$/);
  const nx = n => n ? (c => stage(typeof n === 'function' ? n(c) : n)) : null;
  if (!ck) return { id, t, if: cd && (c => test(c, cd)), res: () => ({ beats: beats(o[2]), fx: fxs(o[3]), next: nx(o[4]), cls: 'ok' }) };
  const x = o[6] || {};
  if (ck[1] === '싸움') return { id, t, if: cd && (c => test(c, cd)), res: () => ({ beats: beats(x.pre || ''), go: function* (c) {
    const i = I(), P = c.P, foe = x.foe ? i.makeNpc(P, x.foe, [-1, 0]) : c.cast.w, r = yield* i.fight(P, foe, x.spar ? { spar: true } : {}); if (!P.alive) return null;
    const win = !!(r && r.win); c.ok = win; return { open: beats(win ? o[2] : o[4]), bad: !win, fx: fxs(win ? o[3] : o[5]), next: nx(win ? x.next : x.bad) }; } }) };
  return { id, t, c: ck[1], dc: +ck[2], if: cd && (c => test(c, cd)), res: (c, ok) => ({ beats: beats(ok ? o[2] : o[4]), fx: fxs(ok ? o[3] : o[5]), next: nx(ok ? x.next : x.bad) }) };
};
const stage = s => s && ({ title: s.t, main: 'w', open: beats(s.o), fx: fxs(s.fx), opts: s.ch && s.ch.length ? () => s.ch.map(opt) : null, next: s.next ? (c => stage(s.next)) : null });
const near = b => b.alive !== false && !b.gone && !b.captive && !b.missing;
const TREL = new Set(['사부', '도제', '맞수', '동업자', '단골']);
const known = (P, rel) => { const l = (P.bonds || []).filter(b => near(b) && (b.rels || []).includes(rel) && !(TREL.has(rel) && b.trade && b.trade !== P.career && b.trade !== 1)); return rel === '자식' ? l.filter(b => (b.age || 0) >= 14).sort((a, b) => (b.age || 0) - (a.age || 0))[0] || l[0] || null : l.length ? l[Math.floor(P.R() * l.length)] : null; };
function S(id, d) {
  const up = {}; for (const k of ['call', 'who', 'ex', 'kn', 'role', 'w']) if (d.sc && d[k] !== undefined) up[k] = d[k]; // 묶음에 적은 상대는 장면이 물려받는다
  const sc = d.sc ? d.sc.map(x => Object.assign({}, up, x)) : [d], all = new Set([id].concat(d.from || [], ...sc.map(x => x.src || [])));
  L[id] = ['새로']; for (const x of all) if (x !== id) L[x] = ['합침', id];
  const kid = d.kid || /_k\d?_|^hk_|^dk_(pulse|night|ledger|fake)/.test(id); A[id] = { trade: kid || d.any ? null : G.TRB.job, home: kid ? G.TRB.job : null, marks: d.marks || [], max: d.max || sc.length, gap: d.gap || 2,
    ctx(P, t) {
      const i = I(), from = t.from || t, src = from.id, c = { src, cast: {}, label: {}, picks: [], P };
      c.make = h => { // 장면이 정해진 뒤에 사람을 세운다
        const tw = from.who || {}, rel = h.kn || (h.who ? null : tw.rel), role = h.who || tw.r || '손님';
        let w = rel ? known(P, rel) : null;
        if (!w && !(h.who === '' || (!rel && !h.who && !tw.r))) { w = i.makeNpc(P, rel ? h.role || rel : role, [0, 0], h.w || {}); if (rel) { i.meet(P, w, '아는 사람'); if (!w.rels.includes(rel)) w.rels.push(rel); w.trade = P.career || 1; } }
        c.cast.w = w; c.label.w = h.call || (w ? w.name : '');
        for (const [k, v] of Object.entries(h.ex || {})) { const b = v[1] && v[1][0] !== '+' ? known(P, v[1]) : v[1] ? i.makeNpc(P, v[1].slice(1), [0, 0], v[2] || {}) : null; c.cast[k] = b; c.label[k] = v[0] || (b ? b.name : ''); }
      };
      return c;
    },
    happen: sc.map((h, k) => ({ from: h.src, rung: h.rung, id: h.id || (h.src ? h.src[0] : id), title: h.t || null, main: 'w',
      w: c => (h.src && !h.src.includes(c.src) && c.src !== undefined ? (c.src === id && !sc.some(x => x.src && x.src.includes(id)) ? 1 : 0) : 1) && (!h.if || test(Object.assign({ picks: [] }, c), h.if)) ? h.wt || 1 : 0,
      prep: c => c.make(h), open: beats(h.o), opts: () => h.ch.map(opt) })) };
}
G.TRB = { S, CUT: o => { for (const [id, why] of Object.entries(o)) L[id] = ['뺌', why]; }, KEEP: o => { for (const [id, why] of Object.entries(o)) L[id] = ['둠', why]; } };
})(typeof window !== 'undefined' ? window : globalThis);
