// 같은 사건, 다른 처지: 실제 생에서 뜬 장면을 그 자리에서 처지 하나만 바꿔 다시 펴 보고, 글·선택지·결과가 달라지는지 센다.
// node scripts/metrics/measure_state_diff.cjs [시작 생=0] [몇 생=12] [결과 json]
// 장면 형식(src/engine/events/act.js)만 본다. 갈래(happen)는 묶어 두고 여는 글·선택지·결과를 견준다. 갈래가 바뀔 수 있는지는 따로 센다. 생은 건드리지 않는다(값은 바꿨다가 되돌리고, 난수는 따로 쓴다).
const fs = require('fs'), path = require('path'), vm = require('vm'); process.chdir(path.join(__dirname, '..', '..')); global.window = global;
for (const m of fs.readFileSync('v2/index.html', 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^src\/(data|engine)\//.test(m[1])) vm.runInThisContext(fs.readFileSync(m[1], 'utf8'), { filename: m[1] });
if (process.env.OLD && LIFE.DRAW) LIFE.DRAW.off = true; // 뽑기를 끄고 옛 글로 잰다
LIFE.init(); const S = LIFE.ACT, I = LIFE._in, from = +process.argv[2] || 0, N = +process.argv[3] || 12, out = process.argv[4];
const plain = s => String(s || '').replace(/<[^>]+>/g, '').replace(/\u2060/g, '').trim();
// 달라진 정도: 0 같다 · 1 말끝과 부르는 말만 · 2 내용이 다르다. 문장마다 앞의 어절들을 견준다
const core = s => plain(s).split(/(?<=[.!?"])\s+/).map(x => x.replace(/["“”.,!?…]/g, '').split(/\s+/).filter(Boolean).map(w => w.slice(0, 2)).join(' ')).filter(Boolean);
const diff = (a, b) => { if (plain(a) === plain(b)) return 0; const A = core(a).join(' ').split(' '), B = core(b).join(' ').split(' '), m = new Map(); for (const w of A) m.set(w, (m.get(w) || 0) + 1); let k = 0; for (const w of B) if (m.get(w) > 0) { k++; m.set(w, m.get(w) - 1); } return k / Math.max(A.length, B.length) >= 0.75 ? 1 : 2; };
const has = (n, r) => (n.rels || []).includes(r);
const FAMS = ['아버지', '어머니', '형제자매', '배우자', '자식', '스승', '제자', '손주'];
const V = { // 처지 하나씩. 상대가 있는 것은 (P, n)
  약함: P => { P.realm = 0; P.eff = 0; }, 강함: P => { P.realm = 6; },
  가난: P => { P.wealth = 0; }, 부자: P => { P.wealth = 5000; },
  무명: P => { P.fame = 0; P.infamy = 0; P.epithet = ''; }, 이름남: P => { P.fame = 600000; /* 명진강호 */ },
  다침: P => { P.hurt = 2; }, 멀쩡: P => { P.hurt = 0; },
  서먹: (P, n) => { n.bond = 2; n.mem = []; if (!(n.rels || []).some(r => FAMS.includes(r))) n.rels = ['아는 사람']; }, 벗: (P, n) => { n.bond = 85; n.mem = [{ k: 'helped', y: P.year - 2 }, { k: 'together', y: P.year - 1 }]; if (!(n.rels || []).some(r => FAMS.includes(r))) n.rels = ['벗']; }, 원수: (P, n) => { n.bond = -70; n.mem = [{ k: 'quarrel', y: P.year - 1 }, { k: 'refused', y: P.year - 1 }]; if (!(n.rels || []).some(r => FAMS.includes(r))) n.rels = ['원수']; },
};
const PAIR = { 힘: ['약함', '강함'], 재물: ['가난', '부자'], 이름: ['무명', '이름남'], 몸: ['멀쩡', '다침'], '벗과 원수': ['벗', '원수'], '서먹과 벗': ['서먹', '벗'] };
const KEEP = ['realm', 'eff', 'wealth', 'fame', 'infamy', 'epithet', 'hurt'], NK = ['bond', 'mem', 'rels'];
function look(P, t, hid, mut, past) { // 처지를 바꿔 갈래 하나를 편다
  const D = S.def(t.id), h = D.happen.find(x => x.id === hid), sv = {}, bonds = P.bonds.slice(), R = P.R, log = P.log, act = P.actMem; for (const k of KEEP) sv[k] = P[k];
  const ns = new Map(), n = mut && mut.n; if (n) ns.set(n, Object.fromEntries(NK.map(k => [k, n[k]])));
  P.R = LIFE.rng(4242); P.log = log.slice(0, -1).concat([Object.assign({}, log[log.length - 1], { lines: log[log.length - 1].lines.slice() })]); const said = L_SAID();
  try {
    if (mut) mut.f(P, n);
    const ctx = D.ctx(P, t); if (!ctx) return null;
    const mem = (act && act[t.id]) || []; Object.assign(ctx, { P, mem: past === 'none' ? [] : mem, picks: [], acc: {} }); ctx.last = ctx.mem[ctx.mem.length - 1] || null; ctx.label = ctx.label || {}; ctx.me = ctx.me || S.me(P); ctx.lastOf = id => ctx.mem.slice().reverse().find(m => m.h === id) || null; ctx.h = hid; ctx.prev = ctx.lastOf(hid);
    const cand = D.happen.filter(x => (x.w(ctx) || 0) > 0).map(x => x.id).join();
    if (h.mo) { const k = Object.entries(h.mo).map(([k, f]) => [k, +(typeof f === 'function' ? f(ctx) : f) || 0]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1])[0]; ctx.mo = k && k[0]; }
    if (h.prep) h.prep(ctx);
    const open = S.render(ctx, h.open); let opts = (h.opts ? h.opts(ctx) : []).filter(o => o && (!o.if || o.if(ctx))); if (LIFE.MEANS) opts = LIFE.MEANS.widen(P, ctx, t.id, hid, S.four(ctx, t, opts));
    const res = {}; for (const o of opts) { ctx.ok = true; ctx.pick = o.id; ctx.picks = [o.id]; let r; try { r = o.res ? o.res(ctx, true, '성공') || {} : {}; } catch (e) { continue; } res[o.id] = S.render(ctx, r.beats) + '|' + JSON.stringify(r.fx || []); }
    const main = ctx.cast && ctx.cast[h.main || 'cousin'];
    return { open, opts: opts.map(o => o.id + ':' + plain(typeof o.t === 'function' ? '' : o.t)), res, cand, main, known: main && bonds.includes(main) };
  } finally { for (const k of KEEP) P[k] = sv[k]; for (const [b, o] of ns) for (const k of NK) if (o[k] === undefined) delete b[k]; else b[k] = o[k]; P.bonds.length = 0; P.bonds.push(...bonds); P.R = R; P.log = log; LIFE.SAID.length = 0; LIFE.SAID.push(...said); }
}
const L_SAID = () => (LIFE.SAID || []).slice();
const row = {}, tot = {}; let seen = 0, wob = 0, err = 0, asks = 0;
const add = (ax, k, v) => { const a = tot[ax] || (tot[ax] = { n: 0, 글: [0, 0, 0], 선택지: 0, 결과: [0, 0, 0], 갈래: 0, 아무것도: 0 }); if (k === 'n') a.n++; else if (Array.isArray(a[k])) a[k][v]++; else a[k] += v; };
const run0 = S.run; S.run = function* (P, t, month) {
  const len = ((P.actMem || {})[t.id] || []).length, hs0 = null; let first = null;
  const g = run0.call(S, P, t, month); let r = g.next();
  // 갈래가 정해지는 것은 첫 물음(또는 끝) 때다. 제목으로 되찾는다
  const D = S.def(t.id), pickH = v => v && v.ask && D ? D.happen.find(h => h.title === v.ask) || (D.happen.length === 1 ? D.happen[0] : null) : null;
  const h = pickH(r.value); if (h && !row[t.id + '/' + h.id + '@' + P.year + P.name]) { row[t.id + '/' + h.id + '@' + P.year + P.name] = 1; try { probe(P, t, h.id); } catch (e) { err++; if (process.env.ERR) console.log(t.id, h.id, e.message); } }
  while (!r.done) r = g.next(yield r.value); return r.value;
};
const cases = [];
function probe(P, t, hid) {
  const b = look(P, t, hid), b2 = look(P, t, hid); if (!b) return; if (diff(b.open, b2.open) || b.opts.join() !== b2.opts.join()) { wob++; return; } /* 펼 때마다 저절로 달라지는 장면은 뺀다 */ seen++; const rec = { id: t.id + '/' + hid, title: S.def(t.id).happen.find(x => x.id === hid).title, ax: {} };
  for (const [ax, [x, y]] of Object.entries(PAIR)) {
    const two = V[x].length === 2; if (two && !(b.main && b.known)) continue; const n = two ? b.main : null;
    const a = look(P, t, hid, { f: V[x], n }), c = look(P, t, hid, { f: V[y], n }); if (!a || !c) continue;
    const o = diff(a.open, c.open), q = a.opts.join('|') === c.opts.join('|') ? 0 : 1, ids = Object.keys(a.res).filter(k => k in c.res), z = ids.length ? Math.max(...ids.map(k => diff(a.res[k], c.res[k]))) : 0, d = a.cand === c.cand ? 0 : 1;
    add(ax, 'n'); add(ax, '글', o); add(ax, '선택지', q); add(ax, '결과', z); add(ax, '갈래', d); add(ax, '아무것도', o < 2 && !q && z < 2 && !d ? 1 : 0); rec.ax[ax] = [o, q, z, d];
  }
  cases.push(rec);
}
// ---------- 틀 사건(새 장면 형식이 아닌 것) ----------
// 생을 통째로 베낀 뒤(src/ui/resume.js의 담기·되살리기) 그 사건만 바깥 층까지 거쳐 첫 물음까지 돌린다
try { vm.runInThisContext(fs.readFileSync('src/ui/resume.js', 'utf8'), { filename: 'src/ui/resume.js' }); MuhyubResume.prime(); } catch (e) { console.log('담기 없음', e.message); }
const tt = {}; let tseen = 0, twob = 0, terr = 0, inside = false; const tcases = [], tdone = {};
const tpl = (pack, t, month, f) => { const P = MuhyubResume._decode(pack); LIFE.revive(P); P.R = LIFE.rng(777); if (f) f(P, null); P._resume = true; const live = LIFE.live; LIFE.live = function* (P) { yield* I.runTpl(P, t, month); }; inside = true;
  try { const g = LIFE.run(P), n0 = (P.log[P.log.length - 1] || { lines: [] }).lines.length; let r = g.next(), k = 0; const q = r.value; if (!q || !q.options) return { open: P.log[P.log.length - 1].lines.slice(n0).map(l => l.t).join(' '), opts: [], res: '' }; const o = q.options.map(o => plain(Array.isArray(o) ? o[0] : o.t || o.n || o)); r = g.next(0); while (!r.done && k++ < 40) r = g.next(r.value && r.value.options ? r.value.options.length - 1 : null); return { open: q.text, opts: o, res: P.log[P.log.length - 1].lines.slice(n0).map(l => l.t).join(' ') }; } finally { LIFE.live = live; inside = false; } };
const onTpl0 = LIFE.onTpl; LIFE.onTpl = function (P, t) {
  if (!inside && P.R && !tdone[t.id + P.name] && P.age >= 6) { tdone[t.id + P.name] = 1; const cur = LIFE._curP; try {
    const m = {}; for (const k of ['NAMED']) m[k] = 1; const tb = MuhyubResume._tablesNow(), pack = JSON.parse(JSON.stringify(MuhyubResume._encode(P))), a0 = tpl(pack, t, P.month), a1 = tpl(pack, t, P.month);
    if (diff(a0.open, a1.open) || a0.opts.join() !== a1.opts.join()) twob++; else { tseen++; const rec = { id: t.id, title: t.n, ax: {} };
      for (const ax of ['힘', '재물', '이름', '몸']) { const [x, y] = PAIR[ax], a = tpl(pack, t, P.month, V[x]), c = tpl(pack, t, P.month, V[y]), o = diff(a.open, c.open), same = a.opts.join('|') === c.opts.join('|'), core2 = a.opts.filter(z => !c.opts.includes(z)).length, z = a.opts[0] === c.opts[0] ? diff(a.res, c.res) : 0; const T = tt[ax] || (tt[ax] = { n: 0, 글: [0, 0, 0], 선택지: 0, 결과: [0, 0, 0], 없음: 0 }); T.n++; T.글[o]++; T.선택지 += same ? 0 : 1; T.결과[z]++; T.없음 += o < 2 && same && z < 2 ? 1 : 0; rec.ax[ax] = [o, same ? 0 : 1, z, core2]; }
      tcases.push(rec); }
    MuhyubResume._tablesPut(tb); } catch (e) { terr++; if (process.env.ERR) console.log('틀', t.id, e.message); } LIFE._curP = cur; } else if (!inside) tdone[t.id + P.name] = 1;
  return onTpl0 && onTpl0.call(LIFE, P, t); };
const t0 = Date.now();
for (let i = from; i < from + N; i++) {
  const P = V2.create({ seed: 9100 + i * 7919, start: V2.START_IDS[i % V2.START_IDS.length] }); P.auto = false; const g = LIFE.run(P); let r = g.next(), k = 0;
  while (!r.done && k++ < 40000) { const v = r.value, o = v && (v.talk ? v.talk.opts : v.options); if (o && o.length > 1) asks++; let a = null; if (v && v.talk) a = o ? Math.floor(P.R() * o.length) : null; else if (o && !v.input) { a = LIFE.autoPick(P, o, P.R); if (!Number.isInteger(a)) a = 0; } r = g.next(a); }
}
const pc = (a, b) => (b ? (a / b * 100).toFixed(0) : '-') + '%';
console.log(`생 ${N} · 고른 자리 ${asks} · 견준 장면 ${seen}(가짓수 ${new Set(cases.map(c => c.id)).size}) · 흔들려서 뺀 것 ${wob} · 못 편 것 ${err} · ${((Date.now() - t0) / 1000).toFixed(0)}초`);
for (const [ax, a] of Object.entries(tot)) console.log(`${ax.padEnd(8)} 견준 수 ${a.n} | 여는 글: 같음 ${pc(a.글[0], a.n)} 말끝만 ${pc(a.글[1], a.n)} 내용 다름 ${pc(a.글[2], a.n)} | 선택지 달라짐 ${pc(a.선택지, a.n)} | 결과 내용 다름 ${pc(a.결과[2], a.n)} | 다른 갈래 ${pc(a.갈래, a.n)} | 아무것도 안 달라짐 ${pc(a.아무것도, a.n)}`);
console.log(`틀 사건 ${tseen} · 흔들린 것 ${twob} · 못 편 것 ${terr}`);
for (const [ax, a] of Object.entries(tt)) console.log(`틀 ${ax.padEnd(5)} ${a.n} | 여는 글 내용 다름 ${pc(a.글[2], a.n)} | 선택지 달라짐 ${pc(a.선택지, a.n)} | 결과 내용 다름 ${pc(a.결과[2], a.n)} | 아무것도 안 달라짐 ${pc(a.없음, a.n)}`);
if (out) fs.writeFileSync(out, JSON.stringify({ tt, tcases, tot, cases, seen, asks }));
