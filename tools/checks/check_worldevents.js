// 세계 사건(engine/world/worldevents.js, data/wev_*.js) 점검. 규칙: docs/design/world/v3-world-events.md
// 1) 정의: 수, id 겹침, 계기·선택지 꼴, 뒷일(fx.later) 대상이 있는지
// 2) 생: 출신마다 여러 생을 자동으로 굴리며 아직 안 나온 사건을 먼저 부른다(WEV.prefer). 나온 사건·고른 길을 세고,
//    사건이 남긴 글의 숫자·원시 토큰·이름 뒤 조사를 본다
// 실행: node tools/checks/check_worldevents.js [생 수, 기본 48] [--show N] [--min 150] [--only id 머리]
global.window = global; const G0 = global;
const fs = require('node:fs'), path = require('node:path'), root = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(root, 'v2', 'index.html'), 'utf8');
const loadErr = [];
for (const m of html.matchAll(/<script src="([^"?]+)/g)) { const src = m[1]; if (!/^(data|engine|v2\/data|v2\/engine)\//.test(src)) continue;
  if (/^data\/wev_/.test(src)) { try { require(path.join(root, src)); } catch (e) { loadErr.push(`${src}: ${e.message}`); } continue; } // 한 파일이 깨져도 나머지는 본다
  require(path.join(root, src)); }
LIFE.init();
const args = process.argv.slice(2), ONLY = args.includes('--only') ? args[args.indexOf('--only') + 1] : null, N = +(args.find(a => /^\d+$/.test(a)) || 48), showN = +(args[args.indexOf('--show') + 1] || 6), MIN = +(args[args.indexOf('--min') + 1] || 150);
const WEV = LIFE.WEV, D = WEV.defs().filter(d => !ONLY || String(d.id).startsWith(ONLY)), errs = loadErr.slice(), warn = [];
// ---------- 1. 정의 ----------
const ids = new Set();
for (const d of D) {
  if (!d.id) { errs.push('id 없음'); continue; }
  if (ids.has(d.id)) errs.push(`id 겹침 ${d.id}`); ids.add(d.id);
  if (!WEV.ON.has(d.on)) errs.push(`${d.id}: 계기 ${d.on}`);
  if (d.act) { if (!(G0.ACTS || {})[d.act] || typeof d.arg !== 'function') errs.push(`${d.id}: 장면 ${d.act} 없음`); continue; } // 글은 data/act_world.js가 짓는다
  if (typeof d.text !== 'function') errs.push(`${d.id}: text가 함수가 아님`);
  if (!Array.isArray(d.opts) || d.opts.length < 2) errs.push(`${d.id}: 선택지 둘 미만`);
  for (const o of d.opts || []) { if (!o.t) errs.push(`${d.id}: 이름 없는 선택지`); if (o.go && o.go.constructor.name !== 'GeneratorFunction') errs.push(`${d.id}: go가 function*가 아님`); }
}
const src = fs.readdirSync(path.join(root, 'data')).filter(f => /^wev_.*\.js$/.test(f)).map(f => fs.readFileSync(path.join(root, 'data', f), 'utf8')).join('\n');
const allIds = new Set(WEV.defs().map(d => d.id));
for (const m of src.matchAll(/fx\.later\('([^']+)'/g)) if (!allIds.has(m[1]) && (!ONLY || m[1].startsWith(ONLY))) errs.push(`뒷일 대상 없음 ${m[1]}`);
const laters = D.filter(d => d.on === 'later'), main = D.filter(d => d.on !== 'later');
for (const d of laters) if (!new RegExp(`fx\\.later\\('${d.id.replace(/\./g, '\\.')}'`).test(src)) warn.push(`부르는 곳 없는 뒷일 ${d.id}`);
if (D.length < MIN) errs.push(`사건 ${D.length}종, 기준 ${MIN}`);
// ---------- 2. 생 ----------
const hasB = ch => { const c = ch.charCodeAt(0) - 0xac00; return c >= 0 && c < 11172 && c % 28 !== 0; };
const rieul = ch => { const c = ch.charCodeAt(0) - 0xac00; return c >= 0 && c < 11172 && c % 28 === 8; };
const PAIR = { 을: ['을', '를'], 를: ['을', '를'], 은: ['은', '는'], 는: ['은', '는'], 이: ['이', '가'], 가: ['이', '가'], 과: ['과', '와'], 와: ['과', '와'] };
function josaBad(t, names) {
  const out = [];
  for (const nm of names) { let k = t.indexOf(nm); while (k >= 0) { if (k > 0 && /[가-힣]/.test(t[k - 1])) { k = t.indexOf(nm, k + 1); continue; } const nx = t.slice(k + nm.length, k + nm.length + 3), j = nx[0], last = nm[nm.length - 1];
    if (PAIR[j] && /^[을를은는이가과와](?=[\s.,!?"」…]|$)/.test(nx) && !/[A-Za-z0-9)]/.test(last)) { const want = hasB(last) ? PAIR[j][0] : PAIR[j][1]; if (want !== j) out.push(`${nm}${j}`); }
    if (/^(으로|로)(?=[\s.,])/.test(nx)) { const m = nx.startsWith('으로') ? '으로' : '로', want = hasB(last) && !rieul(last) ? '으로' : '로'; if (m !== want) out.push(`${nm}${m}`); }
    k = t.indexOf(nm, k + 1); } }
  return out;
}
WEV.prefer = args.includes('--natural') ? null : new Set();
const ELIG = {}; let eligLife = null; WEV.seen = (P, ids) => { for (const id of ids) { (ELIG[id] = ELIG[id] || new Set()).add(eligLife); } };
const OUT = [], SAMP = {}, DUMP = args.includes('--dump'); WEV.out = (t, id) => { OUT.push([t, id]); if (COVER && id === CUR.id) { const k = id + ' #' + CUR.o; const b = BR[k] = BR[k] || []; if (b.length < 14) b.push(t); } };
const COVER = args.includes('--cover'), coverOut = COVER ? args[args.indexOf('--cover') + 1] : null, CUR = { id: null, o: null }, BR = {};
if (COVER) WEV.choose = (P, d, idx) => { const s = picks[d.id] || new Set(); let c = idx.findIndex(k => !s.has(k)); if (c < 0) c = Math.floor(P.R() * idx.length); CUR.id = d.id; CUR.o = idx[c]; return c; };
const fired = {}, picks = {}, bad = { num: [], tok: [], josa: [] }, err2 = [];
WEV.spy = (P, d, x, o) => { if (ONLY && !d.id.startsWith(ONLY)) return; fired[d.id] = (fired[d.id] || 0) + 1; (picks[d.id] = picks[d.id] || new Set()).add(o); if (COVER && WEV.prefer && picks[d.id].size >= (d.opts || []).length) WEV.prefer.add(d.id); };
const starts = V2.START_IDS;
const split = require('../lib/split.cjs'); // 생을 나눠 돌리고 합쳐서 판정한다
for (let k = 0; k < N; k++) {
  if (!COVER && !split.turn()) continue; // --cover는 앞 생이 지나간 선택지를 피해 고르므로 나누지 않는다
  eligLife = k; const st = starts[k % starts.length], P = V2.create({ seed: 4242 + k * 7919, start: st }); P.auto = true;
  const g = LIFE.run(P); let r, n = 0, li = 0;
  try { r = g.next(); while (!r.done && n++ < 200000) { const v = r.value; r = g.next(v && v.ask ? (v.input ? null : LIFE.autoPick(P, v.options || [], P.R)) : null); } }
  catch (e) { err2.push(`${st} seed ${4242 + k * 7919}: ${e.stack.split('\n').slice(0, 3).join(' / ')}`); continue; }
  const w = P.world, names = new Set();
  if (w && w.wg) { for (const f of Object.values(w.F)) if (f.n) names.add(f.n); for (const p of Object.values(w.wg.people)) { names.add(p.n); names.add(LIFE.WGL && G_disp(w, p)); } }
  names.delete(undefined); names.delete(null);
  const L = [...names].filter(Boolean).sort((a, b) => b.length - a.length);
  for (const [t0, id] of OUT.splice(0)) { if (ONLY && !id.startsWith(ONLY)) continue; if (DUMP) (SAMP[id] = SAMP[id] || []).length < 8 && SAMP[id].push(t0);
    const t = String(t0 || '').replace(/<[^>]+>/g, '');
    if (/\d/.test(t.replace(/\d{4}년/g, ''))) bad.num.push(`${id} | ${t.slice(0, 110)}`);
    if (/undefined|NaN|\[object|\$\{|null|그 사람의 그 사람/.test(t)) bad.tok.push(`${id} | ${t.slice(0, 110)}`);
    for (const j of josaBad(t, L)) bad.josa.push(`${id} | ${j} | ${t.slice(0, 100)}`);
  }
}
if (!COVER) split.join({ fired, picks, bad, err2, ELIG, SAMP });
function G_disp(w, p) { try { return G.WORLDGEN.disp(w, p); } catch (e) { return null; } }
// ---------- 보고 ----------
const fireIds = Object.keys(fired), byOn = {};
for (const d of D) { const k = d.on; byOn[k] = byOn[k] || [0, 0]; byOn[k][0]++; if (fired[d.id]) byOn[k][1]++; }
console.log(`세계 사건 ${D.length}종(뒷일 ${laters.length}) · 생 ${N} · 나온 사건 ${fireIds.length}종`);
for (const [k, [a, b]] of Object.entries(byOn)) console.log(`  ${k}: ${b}/${a}`);
const never = D.filter(d => !fired[d.id]).map(d => d.id);
console.log(`안 나온 사건 ${never.length}: ${never.slice(0, showN * 3).join(' ')}${never.length > showN * 3 ? ' …' : ''}`);
if (args.includes('--natural')) console.log('안 나온 사건이 후보에 오른 생 수: ' + never.filter(id => !id.includes('.later.')).map(id => `${id}=${ELIG[id] ? ELIG[id].size : 0}`).join(' '));
const one = Object.entries(picks).filter(([id, s]) => s.size < 2 && !WEV.byId(id).act).length;
console.log(`선택지를 하나만 지나 본 사건 ${one}`);
for (const [k, v] of Object.entries(bad)) { console.log(`${k} ${v.length}`); for (const x of v.slice(0, showN)) console.log('   ' + x); }
for (const e of err2.slice(0, showN)) console.log('생 오류 ' + e);
for (const w of warn.slice(0, showN)) console.log('주의 ' + w);
for (const e of errs) console.log('오류 ' + e);
const fail = errs.length + err2.length + bad.num.length + bad.tok.length + bad.josa.length;
console.log(fail ? `실패 ${fail}` : '통과');
process.exitCode = fail ? 1 : 0;
if (args.includes('--natural')) { const tot = Object.values(fired).reduce((a, b) => a + b, 0); console.log(`자연 빈도: 생 하나에 세계 사건 ${(tot / N).toFixed(2)}번`); }
if (DUMP) for (const [id, l] of Object.entries(SAMP)) console.log(`\n[${id}]\n  ` + l.join('\n  '));
if (COVER && coverOut) { const D2 = WEV.defs(); let n = 0, all = 0; const lines = [];
  for (const d of D2) { if (ONLY && !d.id.startsWith(ONLY)) continue; lines.push(`\n### ${d.id}`); for (let k = 0; k < (d.opts || []).length; k++) { all++; const b = BR[d.id + ' #' + k]; if (b) { n++; lines.push(`- [${k}] ` + b.join(' / ')); } else lines.push(`- [${k}] (안 지남)`); } }
  fs.writeFileSync(coverOut, lines.join('\n')); console.log(`갈래 ${n}/${all} 지남 → ${coverOut}`); }
