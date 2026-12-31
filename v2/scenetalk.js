// 여느 장면(2026-12-26 사용자: 전체 화면은 주요 인연 사건과 이어지는 이야기만, 나머지는 예전처럼). 엔진이 넘긴 { talk } 조각 가운데 full이 아닌 것을 보통 사건과 같은 대화창에 띄운다.
// 무엇이 full인지는 엔진의 LV.full 한 곳이 정한다(v2/engine/activities/leadev.js). 빠르기, 자동, 넘기기, 탭이 모두 그대로 살아 있다.
// 쪽 스크립트의 cur, pickResolve, draw, hiText, V2_CAST_UI, talesOf, stretchDigest를 부른 때에 쓴다.
/* global cur:writable, pickResolve:writable, lastAskQ:writable, askSpk:writable, stick:writable, spkSeq:writable, spkPerson:writable, results, L, $, esc, plain, draw, npcFace, hiText, NARROW, talesOf, talesHTML, stretchDigest, stretchStart, openDigest, newsMark, allLines, Game, knowSnap, askKnow, V2_CAST_UI, LIFE */
(function (G) {
'use strict';
const T = G.InTalk = {};
const PEOPLE = {}; for (const p of (G.V2_PEOPLE || []).concat(G.V2_PEERS || [])) PEOPLE[p.name] = PEOPLE[p.name] || p;
let S = null; // 지금 열린 장면
const len = b => String(b.t || '').length;
// 한 장에 서술과 주고받는 말을 묶는다. 누르는 수를 줄이되 대화창을 넘치지 않게 글자 수와 대사 수로 자른다
T.pages = function (beats, narrow) {
  const cap = narrow ? 118 : 190, qmax = narrow ? 2 : 3, out = []; let pg = null, bg = null;
  const open = () => { pg = { items: [], n: 0, q: 0, bg }; out.push(pg); };
  if (G.V4 && G.V4.beat) { for (const b of beats) { if (b.bg) { bg = b.bg; continue; } if (!b.t) continue; const l = b.who ? [b.t] : String(b.t).split(/(?<=[.!?…])\s+/).reduce((a, x) => { if (a.length && (a[a.length - 1] + x).length <= 34) a[a.length - 1] += ' ' + x; else a.push(x); return a; }, []); for (const t of l) { open(); pg.items.push(Object.assign({}, b, { t })); pg.n = t.length; pg.q = b.who ? 1 : 0; } } if (!out.length) open(); return out; } // v4: 말 하나, 몸짓 하나가 한 장(v2/index.html BEAT)
  for (const b of beats) {
    if (b.bg) { bg = b.bg; pg = null; continue; } if (!b.t) continue;
    const w = len(b) + (b.who ? 14 : 0);
    if (!pg || pg.n + w > cap || b.who && pg.q >= qmax || !b.who && pg.q && pg.n > cap * 0.55) open(); // 말이 오간 뒤에 긴 서술이 오면 새 장에서 숨을 고른다
    pg.items.push(b); pg.n += w; if (b.who) pg.q++;
  }
  const last = out[out.length - 1], prev = out[out.length - 2];
  if (prev && last.n < 46 && prev.bg === last.bg && prev.n + last.n < cap * 1.2 && prev.q + last.q <= qmax) { prev.items.push(...last.items); prev.n += last.n; prev.q += last.q; out.pop(); } // 한 마디만 남은 끝 장은 앞 장에 붙인다
  if (!out.length) { open(); }
  return out;
};
const nameOf = b => b.me ? '나' : b.lead && S && S.npc ? S.npc.name : b.nm || b.who; // 이름을 가려도 그림은 그 사람이다(leadev.js nm)
T.html = function (P, q, k) {
  const pg = q._talk.pages[k], seq = [], per = {}; let last = null, h = '';
  for (const b of pg.items) {
    if (!b.who) { h += `<span class="vn-dir">${hiText(esc(b.t))}</span>`; last = null; continue; }
    const id = nameOf(b); seq.push(id); const sn = !b.me && LIFE.SIDE && LIFE.SIDE.byName && LIFE.SIDE.byName(P, id), kn = !b.me && PEOPLE[id];
    if (sn) per[id] = sn; else if (kn && !(P.bonds || []).some(x => x.name === id)) per[id] = { name: id, sex: kn.sex, age: P.year - kn.born, v2id: kn.id, fid: kn.fid, role: kn.seat || '' };
    if (last !== b.who) h += V2_CAST_UI.name(G.V4 && G.V4.beat && b.who === '???' ? V4.page.stranger(P, nameOf(b)) : G.V4 && G.V4.beat && G.V4.page && !b.me ? V4.page.label(P, per[id] || (P.bonds || []).find(x => x.name === id), b.who) : b.who, b.me); last = b.who;
    h += `<span class="dq${b.me ? ' me' : ''}" data-spk="${esc(b.who)}"><span class="dqt">${b.dir ? `<span class="vn-tone">(${esc(b.dir)})</span> ` : ''}“${hiText(esc(b.t))}”</span></span>`;
  }
  for (let i = k - 1; i >= 0 && seq.length < 2; i--) for (const b of q._talk.pages[i].items.slice().reverse()) if (b.who && seq.length < 2) seq.unshift(nameOf(b)); // 서술만 있는 장에서도 방금 말한 사람은 그대로 서 있다
  spkSeq = seq; spkPerson = per; askSpk = null;
  const tales = k === q._talk.pages.length - 1 ? q._talk.tales || '' : '';
  return `<div class="q page fresh${seq.length && pg.q ? ' say' : ''}">${h}</div>${tales}`;
};
// 통성명하기 전이면 이름표와 그림 밑 이름을 가린다
T.hid = (q, k) => { if (!q || !q._talk) return false; for (let i = Math.min(k, q._talk.pages.length - 1); i >= 0; i--) for (const b of q._talk.pages[i].items.slice().reverse()) if (b.lead) return b.who === '???'; return !!q._talk.hid; };
T.bg = q => { const t = q && q._talk; const F = G.BG_FILES; if (!t || !F) return null; const pg = t.pages[Math.min((cur && cur.qp) || 0, t.pages.length - 1)], k = (pg && pg.bg) || t.bg; if (!k) return null; const d = k.replace(/_night$/, ''); return F.has(k) ? k : F.has(d) ? d : null; };
// 한 조각을 보이고, 고를 것이 있으면 고른 번호를, 없으면 null을 돌려준다. o.snap: 이 장면을 부른 갈림길의 처음 모습(바뀐 것을 한꺼번에 센다)
T.play = async function (seg, P, o = {}) {
  if (seg.first && seg.beats.length || !S || S.id !== seg.id + ':' + seg.ev) S = { id: seg.id + ':' + seg.ev, snap: o.snap || L.snapshot(P), held: [], pick: null, n: 0, nested: !!o.snap, bg: seg.bg, hid: false };
  S.npc = seg.npc || null; if (seg.bg) S.bg = seg.bg;
  const beats = S.held.concat(seg.beats); S.held = []; const end = () => { const s = S; S = null; return s; };
  if (!seg.opts && P.quietSkip && !S.pick /* 고른 뒤의 답은 보인다 */) { S.held = beats; if (seg.end) end(); return null; } // 「넘기기」: 고를 것이 없는 말은 기록에만 남긴다
  if (!seg.opts && !beats.some(b => b.t)) { if (beats.length) S.held = beats; if (seg.end) end(); return null; }
  const pages = T.pages(beats, NARROW()), deltas = seg.end ? L.diff(P, S.snap) : [], npc = seg.npc;
  const q = { ask: seg.title, text: beats.filter(b => b.t).map(b => b.who ? `“${b.t}”` : esc(b.t)).join(' '), options: seg.opts ? seg.opts.map(t => [t, '']) : [['계속', '']], who: npc || undefined, month: P.month, step: S.n ? 1 : 0,
    where: seg.at && G.PLACES2 && PLACES2[seg.at] ? `${PLACES2[seg.at].r} · ${PLACES2[seg.at].n}` : undefined, _evId: seg.id, _ev: seg.ev, lead: S.pick ? { pick: S.pick, lines: [{ t: '' }] } : null, _talk: { pages, bg: S.bg, cont: !seg.opts, hid: S.hid, tales: deltas.length ? talesHTML(talesOf({ lines: beats.filter(b => b.t), deltas, notes: [] })) : '' } };
  const dg = !S.n && !S.nested && !(cur && cur.type === 'res') ? stretchDigest(P, P.month) : null, face = npc ? npcFace(npc, P, seg) : null; S.n++;
  const v = await new Promise(res => {
    const open = () => { cur = { type: 'ask', q, face, gap: null }; lastAskQ = q; askSpk = null; stick = true; pickResolve = x => { pickResolve = null; cur = null; $('decision').className = 'hide'; res(x); }; draw(); };
    if (digestBig(dg)) openDigest(dg, open); else { if (dg && dg.ml) L.ML.clear(P); if (!S.nested && S.n === 1) stretchStart(P); open(); if (dg) { cur.mini = dg; draw(); } }
  });
  if (!S) return seg.opts ? v : null; // 새 생이 시작되었다
  S.hid = T.hid(q, pages.length - 1);
  if (seg.opts) { S.pick = seg.opts[v] || null; return v; }
  S.pick = null;
  if (seg.end) { if (deltas.length) results.push({ title: seg.title, pick: null, lines: [], deltas, notes: [], at: allLines(P).length }); newsMark(); if (!S.nested) stretchStart(P); end(); }
  return null;
};
T.drop = () => { S = null; };
})(window);
