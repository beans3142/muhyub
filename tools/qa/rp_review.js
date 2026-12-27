// 사건 하나하나 재현해 보기. 수동 경로로 생을 굴려 사건 물음마다 아래를 적는다.
//   - 장면 글, 상대, 나이
//   - 바탕 선택지마다 실제 결과: 같은 생을 그 물음까지 똑같이 다시 굴리고, 그 길을 골라 다음 물음까지 나온 글
//   - 대응 층(engine/cultivation/repertoire.js)이 붙인 수마다 내 한마디, 판정, 잘 됐을 때와 안 됐을 때의 글
// 실행: node tools/qa/rp_review.js [생 수] [시작 번호] [--no-replay]
// 나오는 것: tools/.rp_review/<갈래>.txt (사건마다 한 덩이), tools/.rp_review/index.html (눈으로 보기)
global.window = global; global.addEventListener = () => {}; global.document = undefined;
const fs = require('node:fs'), path = require('node:path');
const root = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(root, 'v2', 'index.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) { if (/ui\/|combat\/draft|^ui/.test(m[1])) continue; try { require(path.join(root, 'v2', m[1])); } catch (e) { try { require(path.join(root, m[1].replace(/^\.\.\//, ''))); } catch (e2) {} } }
LIFE.init();
const N = +process.argv[2] || 6, FROM = +process.argv[3] || 0, REPLAY = false; // 같은 프로세스에서 다시 굴리면 전역 상태 때문에 어긋난다: 바탕 길의 결과는 원본 자리(where)를 읽어 확인
// 사건 제목이 어느 파일 몇째 줄에 있는지(바탕 선택지의 결과를 원본에서 읽게)
const SRC = []; for (const dir of ['engine', 'data', 'v2/engine', 'v2/data']) { const D = path.join(root, dir); if (!fs.existsSync(D)) continue; for (const f of fs.readdirSync(D)) if (/\.js$/.test(f) && !/^rp_/.test(f)) SRC.push([dir + '/' + f, fs.readFileSync(path.join(D, f), 'utf8').split('\n')]); }
const whereOf = ask => { const key = ask.replace(/^.*· /, '').trim(); const hits = []; if (key.length < 2) return ''; for (const [f, L] of SRC) for (let k = 0; k < L.length && hits.length < 3; k++) if (L[k].includes(`'${key}'`) || L[k].includes(`"${key}"`) || L[k].includes('`' + key)) hits.push(`${f}:${k + 1}`); return hits.join(' '); };
const strip = s => String(s == null ? '' : s).replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
const labOf = o => strip(Array.isArray(o) ? o[0] : o && o.label != null ? o.label : o);
const RPT = LIFE.RPT, open0 = RPT.open, val = (v, c) => typeof v === 'function' ? v(c) : v;
let cur = null;
RPT.open = function (P, q, taken) { const r = open0.apply(this, arguments); cur = { last: Object.assign({}, RPT.last), q, taken: (taken || []).map(x => x.label), items: r }; return r; };
const lineCount = P => (P.log || []).reduce((s, c) => s + ((c && c.lines) || []).length, 0);
const linesFrom = (P, k) => { const all = []; for (const c of P.log || []) for (const l of (c && c.lines) || []) all.push(l); return all.slice(k).map(l => strip(l.t)).filter(Boolean); };
function renderRp(it) {
  const x = it._x, c = it._c, out = [];
  try {
    let s = val(x.say, c); if (s && typeof s === 'object') s = s[c.reg] || s.hao || s.pl;
    if (s) out.push(`    나: "${RPT.fill(s, c)}"`);
    if (x.check) out.push(`    판정: ${x.check[0]}`);
    const ok = [].concat(val(x.ok, c) || []).map(t => RPT.fill(t, c)).join(' ');
    out.push(`    ${x.check ? '잘 되면' : '결과'}: ${strip(ok)}`);
    if (x.check && x.no) out.push(`    안 되면: ${strip([].concat(val(x.no, c) || []).map(t => RPT.fill(t, c)).join(' '))}`);
    out.push(`    이어짐: ${x.route || 'own'}${it.special ? ' · 특수' : ''} · 뉘앙스 ${x.fam || '-'} · id ${x.id}`);
  } catch (e) { out.push('    (글을 만들다 오류: ' + e.message + ')'); }
  return out;
}
const pickOf = (P, v) => { let a = v.input ? null : LIFE.autoPick(P, v.options || [], P.R); if (v.options && v.options[a] && v.options[a].back) a = 0; return a; };
// 한 생: 사건 물음마다 기록, 내린 답을 모두 적어 둔다(다시 굴리기용)
function record(i) {
  const seed = 9100 + i * 7919, start = V2.START_IDS[i % V2.START_IDS.length];
  const P = V2.create({ seed, start }); P.auto = false;
  const g = LIFE.run(P), dec = [], ev = []; let r = g.next(), y = 0, open = null;
  while (!r.done && y < 90000 && P.alive !== false) {
    const v = r.value; let a = null;
    if (v && v.combat) { dec.push(null); r = g.next(null); y++; continue; }
    if (v && v.ask && cur && cur.q && strip(cur.q.ask) === strip(v.ask) && !cur.last.skip) {
      if (open) { open.result = linesFrom(P, open.k0); open = null; }
      const q = cur.q, base = q.options.map(labOf);
      open = { life: i, seed, start, y, ask: strip(v.ask), kind: cur.last.kind, age: P.age, year: P.year, who: q.who && q.who.name ? `${q.who.name}${q.who.role ? ' · ' + q.who.role : ''}` : '', text: strip(typeof q.text === 'string' ? q.text : ''), base, taken: cur.taken, rp: cur.items.map(it => ({ label: it.label, grp: it.grp, lines: renderRp(it) })), k0: lineCount(P), pre: linesFrom(P, Math.max(0, lineCount(P) - 4)) };
      ev.push(open); cur = null;
    }
    if (v && v.ask) a = pickOf(P, v);
    dec.push(a); r = g.next(a); y++;
  }
  if (open) open.result = linesFrom(P, open.k0);
  process.stderr.write(`  끝난 나이 ${P.age} · 답 ${dec.length} · 사건 ${ev.length}\n`);
  return { seed, start, dec, ev };
}
// 같은 생을 그 물음까지 똑같이 굴리고, 그 물음에서 j번째 길을 고른다
function replay(life, e, j) {
  const P = V2.create({ seed: life.seed, start: life.start }); P.auto = false;
  const g = LIFE.run(P); let r = g.next(), y = 0, k0 = -1, hit = false;
  try { while (!r.done && y < e.y - 1) { r = g.next(life.dec[y]); y++; } } catch (err) { return ['(같은 길로 다시 굴리다 어긋남: ' + err.message + ')']; }
  LIFE._forcePick = (P2, q) => { if (hit || P2 !== P || strip(q.ask) !== e.ask) return null; const ix = q.options.findIndex(o => labOf(o) === j); if (ix < 0) return null; hit = true; k0 = lineCount(P); return ix; };
  try {
    r = g.next(life.dec[y]); y++;
    let n = 0;
    while (!r.done && n < 40) { const v = r.value; if (hit && v && v.ask && !(v._menu && v.keepTalk)) break; const a = v && v.ask ? pickOf(P, v) : null; r = g.next(a); n++; }
  } catch (err) { return ['(다시 굴리다 오류: ' + err.message + ')']; } finally { LIFE._forcePick = null; }
  if (!hit) return ['(같은 물음에 다시 이르지 못함)'];
  return linesFrom(P, k0);
}
const out = {}, seen = new Set();
for (let i = FROM; i < FROM + N; i++) {
  const life = record(i);
  for (const e of life.ev) {
    if (seen.has(e.ask)) continue; seen.add(e.ask);
    const blk = [`■ ${e.ask}  [${e.kind}] · ${e.age}살 · ${e.year}년 · 생 ${e.life}${e.who ? ' · 상대 ' + e.who : ''}`, `  원본: ${whereOf(e.ask) || '(못 찾음: 제목이 조립됨)'}`, `  앞: ${e.pre.join(' / ')}`, `  글: ${e.text}`];
    blk.push('  바탕 선택지:');
    const plain = [...new Set(e.base.concat(e.taken))], nRp = e.rp.length; // 바탕 선택지 + 성향의 답·속내 층·변주
    for (const l of plain) {
      blk.push(`  - ${l}`);
      if (REPLAY) blk.push('    → ' + replay(life, e, l).slice(0, 8).join(' / '));
    }
    blk.push(`  이 생에서 고른 길의 결과: ${(e.result || []).slice(0, 10).join(' / ')}`);
    blk.push(`  대응 층이 붙인 수(${nRp}):`);
    for (const it of e.rp) { blk.push(`  ◇ ${it.label}  〔${it.grp}〕`); blk.push(...it.lines); }
    (out[e.kind] || (out[e.kind] = [])).push(blk.join('\n'));
  }
  process.stderr.write(`생 ${i} 끝 · 사건 ${seen.size}\n`);
}
const d = path.join(root, '_workspace', 'rp_review'); fs.mkdirSync(d, { recursive: true });
for (const [k, L] of Object.entries(out)) fs.appendFileSync(path.join(d, k + '.txt'), L.join('\n\n') + '\n\n');
const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
fs.writeFileSync(path.join(d, `index_${FROM}.html`), `<!doctype html><meta charset="utf-8"><title>사건 재현</title><style>body{font:14px/1.6 sans-serif;max-width:1100px;margin:auto;background:#f6f1e7}pre{white-space:pre-wrap;background:#fff;padding:12px;border-radius:6px}h2{margin-top:40px}</style>` + Object.entries(out).map(([k, L]) => `<h2>${k} (${L.length})</h2>` + L.map(b => `<pre>${esc(b)}</pre>`).join('')).join(''));
console.log('사건', seen.size, Object.entries(out).map(([k, L]) => `${k} ${L.length}`).join(' · '));
