// 고를 길을 성정 바탕으로 세운다(2026-12-31 사용자: 수를 채우려고 억지로 끼운 길은 어색하다. 성정에 맞는 길이 먼저 서야 한다. 2027-01-01: 무조건 넷을 띄우지 않는다). 설계: docs/design/systems/heart.md. v4만 읽는다(P.walks)
// 대본과 사건의 길 뒤에 이렇게 보탠다: 물음마다 손으로 쓴 길(F.add, v4/four_asks.js) → 오간 이야깃거리와 내 성정이 만나는 길(v4/four_mix.js) → 나라서 할 수 있는 길(v4/four_me.js: 성정, 경지, 직책, 나이)
// 맞는 길이 없으면 둘이든 셋이든 그대로 둔다. 셋일 때만 이 자리에 맞는 순한 길 하나를 찾아 짝을 맞춘다. 자리를 가리지 않는 여느 말(왜 묻는지 묻는다, 고개만 끄덕인다)은 두지 않는다.
// 뚜렷한 성정의 길은 바탕 길 바로 뒤에 선다. 결과는 저마다 다르고, 고른 뒤 이야기가 그 자리에서 매듭지어진다. 고른 길은 다시 성정을 움직인다(v4/heart.js H.pick)
(function (G) {
'use strict';
const LIFE = G.LIFE, V4 = G.V4 = G.V4 || {}; if (!LIFE || !LIFE.POOL) return;
const F = LIFE.FOUR = { N: 4, WANT: 6, MAX: 8, L: [], ME: [], MIX: [] }, H = LIFE.HEART, O = LIFE.POOL, plain = s => String(s == null ? '' : s).replace(/<[^>]+>/g, ''), lab = o => plain(Array.isArray(o) ? o[0] : o), hash = s => { let x = 7; for (const c of s) x = (x * 31 + c.charCodeAt(0)) >>> 0; return x; };
// re: 물음 제목이나 서 있는 길의 글. ways: [{ t 글, r 결과(글이나 함수), to 잇는 바탕 길(번호나 정규식), when }]
F.add = (re, ways, o) => F.L.push(Object.assign({ re, ways }, o));
const J = (w, j) => LIFE._in.J(w, j);
const fill = (s, c) => String(s).replace(/\{n(?:\|([가-힣]+))?\}/g, (m, j) => { const w = c.n ? c.nm : '그 사람'; return !j ? w : /^(이가|은는|을를|과와|이|가|은|는|을|를|과|와|으로|로|이라|라)$/.test(j) ? J(w, j) : w + j; }).replace(/\{([^{}|]*)‖([^{}|]*)‖([^{}|]*)\}/g, (m, a, b, d) => [a, b, d][c.reg]);
const regOf = (P, n) => { if (!n) return P.age < 15 ? 0 : 1; try { const r = LIFE.SP.relMe(P, n).reg; return r === 'hapsyo' || r === 'haeyo' ? 2 : r === 'hao' || r === 'hage' ? 1 : 0; } catch (e) { return P.age < 15 ? 0 : 1; } };
// 세울 것이 아닌 물음: 이름 적기, 물건과 묶음 고르기, 이야기를 넘기는 하나짜리
F.free = q => O.list(q) || q.input || (q.options || []).length < 2 && /^(계속|다음|닫는다|알겠다)/.test(lab((q.options || [])[0]));
const KIN = ['친척', '사촌', '숙부', '고모', '이모', '외숙', '아버지', '어머니', '배우자', '자식', '형제자매', '형제', '자매', '스승', '사부', '제자', '정인', '혼약', '의형제', '벗', '손주', '마음에 둔 사람', '가족', '은인'];
const ctx = (P, q, ls, talk) => {
  const n = q.who && typeof q.who === 'object' && q.who.name && !q.who.beast ? q.who : null, beats = talk ? (q.beats || []).filter(b => b && b.t) : [], last = beats[beats.length - 1] || null;
  const text = talk ? beats.map(b => b.t).join(' ') : plain(q.text).replace(/\s+/g, ' ').trim(), lastS = talk ? (last ? last.t : '') : (text.match(/[^.?!"“”]*[.?!]["”]?\s*$/) || [''])[0].trim();
  const heard = talk ? !!last && !!last.who && !last.me : /["”]\s*$/.test(text), nm = talk && heard && last.who !== '???' && n && last.who !== n.name ? last.who : n ? (talk && beats.some(b => b.who === '???') ? '그 사람' : n.name) : heard ? '상대' : ''; /* 이름이 안 붙은 사람도 말을 건 사람이다 */
  const fight = ls.some(l => /맞선|막아선|칼을|싸운|싸워|덤빈|덤벼|친다$|벤다|겨루|겨룬|마주 선/.test(l)) || /칼을 뽑|살기|달려들|포위|습격/.test(lastS);
  return { P, q, n, nm, ls, text, last: lastS, near: talk ? lastS : text.slice(-160), talk: !!talk, heard, ask: heard && /[?？]["”]?\s*$/.test(lastS), fight, sad: /죽|무덤|장례|상여|위패|울었|눈물|피를|쓰러|앓|병상|유언/.test(text), reg: regOf(P, n), kid: P.age < 13, solo: !n && !heard, far: !!n && (n.bond || 0) < 40 && (n.age == null || n.age >= 15) && !n.family && !n.legend && !n.captive && !(n.rels || []).some(r => KIN.includes(r)), sub: !!q.sub, ti: plain(q.ask || q.title || '') };
};
// 내 처지에 맞는 길. 조건의 뜻은 engine/events/situ.js 한 곳에 있다
const AT = { 말: c => c.heard && !c.fight, 물음: c => c.ask, 칼: c => c.fight, '!칼': c => !c.fight, 일: c => !c.heard && !c.fight && !c.n, 남: c => c.far, 사람: c => !!c.n, 슬픔: c => c.sad, '!슬픔': c => !c.sad, '!아이': c => !c.P || c.P.age >= 15 };
// 묶음이 기대는 성정. 특성으로 열리든 살면서 기운 값으로 열리든 그 값이 높을수록 앞선다
const AX = { 모짊: 'kill', 앙심: 'grudge', 꾀: 'sly', 불: 'hot', 오만: 'proud', 겁: 'timid', 냉정: 'cold', 협: 'just', 정: 'mercy', 장난: 'play', 욕심: 'greed' }, ROUGH = new Set(['모짊', '앙심', '욕심']);
const LV9 = P => { const st = P.four = P.four || {}; return st.seen || (st.seen = {}); };
// 지금 상대가 나에게 하는 일(v4/four_mix.js의 자리). 상대가 마지막으로 한 말과, 사건 글이면 끝 두 문장만 본다
F.acts = c => { const o = new Set(), said = c.said, sit = c.talk ? '' : c.ti + '. ' + (c.text.replace(/["“][^"”]*["”]/g, ' ').match(/[^.?!]+[.?!]*/g) || []).slice(-3).join(' '); for (const [n, z] of F.ACT || []) { const t = z.say && said && z.say.test(said) ? said : z.sit && sit && z.sit.test(sit) ? sit : ''; if (t && !(z.not && z.not.test(c.talk ? said : said + ' ' + sit)) && (!z.ok || z.ok(c))) o.add(n); } return o; };
const CLASH = ['빚', '억지', '모욕', '관원', '남의 곤경', '진 사람', '도둑'];
// 이야깃거리와 성정이 만나는 길. 이야기에 딱 맞는 것이라 가장 먼저 본다. 뚜렷한 갈래(와 겹친 성정)마다 하나씩, 센 것부터
const PLAIN = ['just', 'mercy', 'loyal', 'cold', 'timid']; // 성정이 뚜렷하지 않아도 할 법한 길
F.mixed = (c, low) => {
  const P = c.P; if (!H || c.fight) return []; const lv = LV9(P), kid = P.age < 13, mx = new Set(H.mixes(P).map(m => m.id)), bar = H.bar(P), known = !!c.n && !!c.n.name;
  const l = F.MIX.filter(w => w.kid === kid && c.acts.has(w.grp) && !(w.tx && !w.tx.test(c.near)) && !(lv[w.id] > P.year - 3) && !(w.ps && (!known || c.kin)) && !(w.un && known) && (w.go !== 'slay' && !(w.fx || []).some(f => /infamy\+(8|9|\d\d)/.test(f)) || !c.kin) && (known || c.heard || !/\{n/.test(w.t + w.r)));
  const val = w => (mx.has(w.ax) ? H.level(P, w.ax) + 8 : H.KEYS.includes(w.ax) ? H.v(P, w.ax) : 0);
  // 뚜렷한 성정의 길이 먼저. low면 성정이 덜 뚜렷해도 이 자리에 맞는 순한 길을 준다(모질거나 속이거나 놀리는 길은 그런 사람에게만 선다)
  return l.map(w => [w, val(w)]).filter(([w, v]) => low ? v < bar - 6 && PLAIN.includes(w.ax) : v >= bar - 6).map(([w, v]) => [w, v + hash(`${c.ti}|${P.year}|${P.month}|${w.id}`) % 100 / 9]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
};
// 이야기와 상관없이 서면 어색한 것이라, 부딪치는 자리(빚, 억지, 모욕, 관원 …)와 칼을 앞에 둔 자리에서만 세운다
const fits = (w, c) => c.fight || c.clash;
F.mine = c => { const T = LIFE.SITU, m = {}, is = k => (k in m ? m[k] : (m[k] = k[0] === '!' ? !T.is(c.P, k.slice(1), c.n) : !!T.is(c.P, k, c.n))), st = c.P.four = c.P.four || {}, at = w => { const l = w.at, who = l.filter(k => /^(말|물음|칼|일)$/.test(k)); return (!who.length || who.some(k => AT[k](c))) && l.filter(k => !who.includes(k)).every(k => AT[k](c)); };
  c.at = at; const lv = LV9(c.P), val = g => (AX[g] && H ? H.v(c.P, AX[g]) : 50); // 본 길은 세 해를 쉰다
  return F.ME.filter(w => at(w) && fits(w, c) && !(c.P.age < 13 && ROUGH.has(w.grp)) && !(ROUGH.has(w.grp) && c.kin) && !(lv[w.id] > c.P.year - 3) && (!w.tx || w.tx.test(c.near)) && w.me.every(k => k.split('/').some(is))).map(w => [w, (st[w.id] || 0) * .7 + hash(`${c.ti}|${c.P.year}|${c.P.month}|${w.id}`) % 1000 / 1400 - val(w.grp) / 45 - (w.grp === '아이' ? .6 : 0) - (w.tx ? .4 : 0) - (w.pri || 0)]).sort((a, b) => a[1] - b[1]).map(x => x[0]); };
F.ways = function (P, q, opts, talk) {
  const ls = opts.map(lab), c = ctx(P, q, ls, talk), out = [], room = F.MAX - ls.length; if (room <= 0) return []; c.said = talk ? (c.heard ? (c.last.match(/[^.?!]+[.?!]*/g) || []).slice(-2).join('') : '') : ((c.text.match(/["“][^"”]*["”]/g) || []).slice(-1)[0] || '').replace(/["“”]/g, '').split(/(?<=[.?!])\s/).slice(-2).join(' '); c.kin = !!c.n && ((c.n.family || (c.n.rels || []).some(r => KIN.includes(r))) && (c.n.bond || 0) > -30); c.acts = F.acts(c); c.clash = CLASH.some(a => c.acts.has(a));
  const got = (l, max) => { let k = 0; for (const w of l) { if (out.length >= room || k >= max) return k; let ok = false; try { ok = !w.when || !!w.when(c); } catch (e) { ok = false; } if (!ok) continue; const t = fill(w.t, c); if (w.ax && out.filter(x => x.w.ax === w.ax).length >= (H.v(P, w.ax) >= 60 ? 2 : 1)) continue; /* 아주 뚜렷한 성정이면 그 갈래의 길이 둘까지 선다 */ if (ls.includes(t) || out.some(x => x.t === t ||  w.grp && !w.ax && x.w.grp === w.grp) || ls.concat(out.map(x => x.t)).some(l => LIFE.RPT && LIFE.RPT.same(l, t))) continue; if (w.sk && (ls.some(l => w.sk.test(l)) || out.some(x => w.sk.test(x.t)))) continue; out.push({ w, t, r: [].concat(w.r).map(s => fill(typeof s === 'function' ? s(c) : s, c)), no: w.no ? fill(w.no, c) : '' }); k++; } return k; };
  for (const e of F.L) if (e.re.test(c.ti) || e.on && ls.some(l => e.on.test(l))) got(e.ways, 9);
  // 이름과 드러난 솜씨가 여는 길. 둘까지(v4/four_name.js)
  if (P.age >= 5 && F.named) got(F.named(c), 2);
  // 성정의 길. 이야기에 맞는 것이 있으면 넷까지, 없으면 내 결의 몸짓으로 둘까지. 이미 여럿이 서 있으면 그만큼 덜 보탠다
  if (P.age >= 5) { const have = ls.length + out.length, a = got(F.mixed(c), have >= F.WANT ? 2 : 4), l = F.mine(c); got(l, Math.max(have + a >= F.WANT ? 0 : have + a >= F.N ? 1 : 2, a ? 0 : 1)); }
  const full = () => ls.length + out.length;
  if (P.age >= 5 && full() === 3) got(F.mixed(c, 1), 1);
  if (full() > F.N && full() % 2 && out.length) out.pop(); // 두 줄로 서니 늘 짝을 맞춘다(2026-12-31 사용자: 다섯은 한 칸이 빈다). 맨 끝이 가장 덜 맞는 길이다
  for (const x of out) if (x.w.id) LV9(P)[x.w.id] = P.year;
  return out;
};
// 새 길을 고르면 결과를 읽히고, 바탕 이야기는 가장 덜 엮이는 길로 잇는다
// 고른 길을 치른다. 읽을 글의 줄들을 돌려준다. y.cut이면 장면을 여기서 맺는다
F.go = function* (P, y, n, q) {
  used(P, y); const I = LIFE._in, w = y.w; let r = y.r, fx = w.fx || []; y.cut = !!w.cut && w.no == null;
  if (w.ck) { const g = I.check(P, w.ck[0], w.ck[1], 0, y.t).ok; if (!g) { r = [y.no]; fx = w.nx ? w.nx.split(' ') : []; y.cut = !!w.cut; } }
  if (w.rv && F.reveal && !(w.ck && y.cut === false && r[0] === y.no)) F.reveal(P, w, n);
  if (w.go === 'slay' && n) { y.cut = true; const s = LIFE.CHX.dpScene(P, Object.assign({}, q, { who: n })); if (s) { s.n = n; for (const t of r) I.say(P, t, 'act', P.month); yield* LIFE.CHX.DISPO.find(d => d.id === 'kill').go(P, s); if (P.alive && n.alive === false) P._dpDead = n; } return []; }
  if (w.tr && LIFE.TRACE && r[0] !== y.no) { LIFE.TRACE.note(P, { n: n ? n.name : '빚을 준 사람', ref: n || null, nid: n && n.id, near: 1 }); if (n && !(P.bonds || []).includes(n)) { n.alive = false; n.died = P.year; } } /* 남모르게 죽인 일은 단서가 정한다(v4/trace.js) */
  if (fx.length) yield* I.applyFx(P, fx.filter(Boolean), n || null, null);
  return r; };
const MILD = /지나|물러|돌아|거절|사양|그만|미룬|두고|지켜|듣|그냥|말없이|고개/, HARD = /싸|칼|죽|벤|친다|맞선|덤|뺏|훔|버린|폐|떠난|혼인|청혼|받아들|맡는|팔|일러/;
F.base = (x, ls) => { const to = x.w.to; if (Number.isInteger(to)) return Math.min(to, ls.length - 1); if (to) { const i = ls.findIndex(l => to.test(l)); if (i >= 0) return i; } let i = -1; ls.forEach((l, k) => { if (MILD.test(l) && !HARD.test(l)) i = k; }); if (i < 0) i = ls.findIndex(l => !HARD.test(l)); return i < 0 ? ls.length - 1 : i; };
// 고른 길이 성정을 움직인다. 성정의 길은 제 갈래를 그대로 키운다
const feel = (P, t, n, y) => { if (!H || !t) return; const w = y && y.w, ks = w && w.ax ? (H.KEYS.includes(w.ax) ? [w.ax] : (G.HEART.MIX.find(m => m.id === w.ax) || { k: [] }).k) : w && AX[w.grp] ? [AX[w.grp]] : []; H.pick(P, t, n, ks.length ? Object.fromEntries(ks.map(k => [k, 4])) : null); };
// 고른 길의 결과는 반드시 남는다. 같은 꼴 문장을 거르는 층(engine/life.js say, v2/engine/v2.js scrubLog)이 지우지 않게 한다. 다음 달로 미룬 글(_sayLater)은 제때 나온다
const tell = (P, t, cls) => { const I = LIFE._in, w = (P._sayLater || []).length; I.say(P, I.OWN + t, cls, P.month); if ((P._sayLater || []).length > w) return null; const L = P.card && P.card.lines; if (!L) return null; const key = s => plain(s).replace(/[^가-힣]/g, '').slice(0, 9), k = key(t); let l = L.slice(-4).find(x => key(x.t).includes(k)); if (!l) L.push(l = { t, cls, m: P.month || null }); l.keep = 1; return l; };
// 일상 대화(engine/relationships/npcchat.js)의 물음. 할 말은 셋까지이고 마지막 칸은 늘 「그만 이야기한다」다(2027-01-01 사용자). 내 성정에서 나온 말이 있으면 한 칸을 얻고, 나머지는 해마다 돌아가며 선다
const BYE = '그만 이야기한다';
const chatted = function* (P, s) {
  const x = F.ways(P, { who: s.npc, beats: s.beats, title: s.title }, s.opts, 1).find(y => y.w.ax && !y.w.cut && y.w.go !== 'slay'), n = 3 - (x ? 1 : 0), key = i => hash(`${s.ev}|${P.seed}|${P.year}|${i}`);
  const keep = s.opts.map((t, i) => i).sort((a, b) => key(a) - key(b)).slice(0, n).sort((a, b) => a - b), opts = keep.map(i => s.opts[i]).concat(x ? [x.t] : [], BYE), a = yield { talk: Object.assign({}, s, { opts, go: s.go ? keep.map(i => s.go[i]).concat(x ? [null] : [], null) : s.go }) };
  if (!Number.isInteger(a)) return a; if (opts[a] === BYE) { tell(P, '하던 이야기는 거기서 끝났다.', 'muted'); return 'cut'; }
  feel(P, opts[a], s.npc, x && opts[a] === x.t ? x : null); if (!x || opts[a] !== x.t) return keep[a];
  for (const t of yield* F.go(P, x, s.npc, { ask: s.title || '', text: (s.beats || []).map(b => b.t || '').join(' '), options: s.opts.map(t => [t]) })) { const l = tell(P, t, 'bond'); if (l) l._tt = 1; } return 'cut'; };
const run0 = LIFE.run; LIFE.run = function* (P) {
  const g = run0.apply(this, arguments); let r = g.next(), pre = null;
  while (!r.done) { const v = r.value;
    if (!P.walks || P.auto || !v) { r = g.next(yield v); continue; }
    if (v.talk) { const s = v.talk; if (pre) { s.beats = pre.concat(s.beats || []); pre = null; }
      if (/^chat_/.test(s.ev || '') && s.opts && s.opts.length) { const a = yield* chatted(P, s); r = g.next(a); continue; }
      const x = s.opts && s.opts.length > 1 && !s.input ? F.ways(P, { who: s.npc, beats: s.beats, title: s.title }, s.opts, 1).filter(y => !(s.need && (y.w.cut || y.w.go === 'slay')) /* 사건이 답을 기다리면 여기서 맺지 않는다 */) : []; if (!x.length) { const a = yield v; if (s.opts && s.opts.length > 1 && Number.isInteger(a)) feel(P, s.opts[a], s.npc); r = g.next(a); continue; }
      const n0 = s.opts.length, a = yield { talk: Object.assign({}, s, { opts: s.opts.concat(x.map(y => y.t)), go: s.go ? s.go.concat(x.map(() => null)) : s.go }) }, y = Number.isInteger(a) && a >= n0 ? x[a - n0] : null; if (!y) { feel(P, s.opts[a], s.npc); r = g.next(a); continue; } feel(P, y.t, s.npc, y);
      const rs = yield* F.go(P, y, s.npc, { ask: s.title || '', text: (s.beats || []).map(b => b.t || '').join(' '), options: s.opts.map(t => [t]) }); if (!P.alive) { r = g.next('cut'); continue; } pre = rs.map(t => ({ t })); for (const b of pre) { const l = tell(P, b.t, 'bond'); if (l) l._tt = 1; } r = g.next(y.cut ? 'cut' : F.base(y, s.opts)); continue; }
    if (!Array.isArray(v.options) || !v.ask || F.free(v) || v.sys && !v.fork || v.options.length < 2) { r = g.next(yield v); continue; }
    const real = v.options.filter(o => !O.back(o)), x = F.ways(P, v, v.options, 0); if (!x.length || !real.length) { const a = yield v; if (Number.isInteger(a)) feel(P, lab(v.options[a] || ''), v.who && typeof v.who === 'object' ? v.who : null); r = g.next(a); continue; }
    const n0 = v.options.length, a = yield Object.assign({}, v, { options: v.options.concat(x.map(y => [y.t, ''])), groups: undefined }), y = Number.isInteger(a) && a >= n0 ? x[a - n0] : null, w9 = v.who && typeof v.who === 'object' ? v.who : null; if (!y) { feel(P, lab(v.options[a] || ''), w9); r = g.next(a); continue; } feel(P, y.t, w9, y);
    { const n9 = v.who && typeof v.who === 'object' ? v.who : null; for (const t of yield* F.go(P, y, n9, v)) tell(P, t, 'act'); } P.curPick = y.t; r = g.next(F.base(y, v.options.map(lab))); }
  return r.value;
};
const used = (P, y) => { const st = P.four = P.four || {}; if (y.w.id) st[y.w.id] = (st[y.w.id] || 0) + 1; };

V4.four = F;
})(typeof window !== 'undefined' ? window : globalThis);
