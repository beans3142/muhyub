// 이 폴더의 게임에 있는 장면을 모두 글로 편다. 화면은 띄우지 않는다. tools/qa/qa.cjs가 고치기 전 코드와 지금 코드에서 한 번씩 부른다
// node tools/qa/qa_dump.cjs <내보낼 파일> [처지;처지] [장면 이름을 한 줄에 하나씩 적은 파일]
const fs = require('node:fs');
{ let s = 7; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; } // 두 코드에서 같은 운이 나오게
const X = require('../lib/draw_lib.cjs'), { S, D, scene, text, lab } = X; D.install(); D.strict = false;
const [, , OUT, ST, ONLY] = process.argv, STATES = (ST || '').split(';'), only = ONLY && new Set(fs.readFileSync(ONLY, 'utf8').split('\n')); let fd = 0, count = 0;
const fd0 = s => { if (!fd) fd = fs.openSync(OUT, 'w'); if (s) fs.writeSync(fd, s + '\n'); return fd; };
// 장면 하나를 편 대로 바로 한 줄로 내보낸다. 모아 두면 메모리를 몇 배로 먹는다. 이름이 없어 같은 글은 두 번 적지 않는다
const save = (key, x) => { for (const q of x.v) for (const r of q.rows) if (r[3] === r[2]) r.length = 3; count++; fd0(JSON.stringify([key, x])); };
const HAN = /[가-힣]/, esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const FX = { align: '선악', bond: '사이', fame: '이름', infamy: '악명', wealth: '돈', merit: '공', skill: '솜씨', real: '실전', men: '수하', enlight: '깨달음' };
const role = (c, k) => { const n = (c.cast || {})[k], l = (c.label || {})[k]; return /^[가-힣]/.test(k) ? k : l && !(n && l === n.name) ? l : (n && n.role) || l || k; };
const fxText = (c, list) => (list || []).map(e => { if (typeof e !== 'string') return null; let who = ''; const m = e.match(/^@([^:]+):(.+)$/); if (m) { who = role(c, m[1]); e = m[2]; }
  let r; if ((r = e.match(/^rel:(.+)$/))) return `${who || role(c, c._draw && c._draw.sc && c._draw.sc.who || c._who)} → ${r[1]}`; if ((r = e.match(/^(\w+)([+-][\d.]+)$/)) && FX[r[1]]) return `${who ? who + ' ' : ''}${FX[r[1]]}${r[2]}`; return (who ? who + ' ' : '') + e; }).filter(Boolean).join(' · ');
// 이름은 태어날 때마다 다를 수 있으니, 견줄 때는 맡은 이름으로 바꾼다
const plain = (c, s) => { for (const k of Object.keys(c.cast || {})) { const n = c.cast[k]; if (n && n.name && n.name.length > 1) s = s.replace(new RegExp(esc(n.name), 'g'), `〈${n.role || k}〉`); } return s.replace(new RegExp(esc(c.P.name || '\u0000'), 'g'), '〈나〉'); };
function walk(r, sp, d, put, seen) {
  const { c } = r; put('글', d, text(c, sp.open)); const l = sp.opts ? sp.opts(c) || [] : []; if (!l.length || d > 3) return 0;
  const all = c._draw && c._draw.all && l[0].dr ? c._draw.all.slice() : l;
  for (const o of all) { const t = lab(c, o.t); put('길', d, t + (o.hint ? ` (${lab(c, o.hint)})` : ''));
    for (const g of o.c ? [true, false] : [true]) { const w = c._draw, keep = w && [w.good, new Set(w.tags), new Set(w.took), w.topics]; c.ok = g; let x = {}; try { x = o.res(c, g, g ? '성공' : '실패') || {}; } catch (e) { put('오류', d, String(e.message).slice(0, 120)); }
      const b = x.beats && x.beats.length ? text(c, x.beats) : '', f = fxText(c, x.fx); put(o.c ? (g ? '성공' : '실패') : '결과', d, b || (x.go ? '(싸움이나 셈으로 이어진다)' : '')); if (f) put('값', d, f);
      const nx = typeof x.next === 'function' ? x.next(c) : x.next; if (nx && !seen.has(nx.id || nx)) { seen.add(nx.id || nx); walk(r, nx, d + 1, put, seen); }
      if (w) [w.good, w.tags, w.took, w.topics] = keep; } }
  return all.length;
}
// 1) 사건 장면
const ids = [...new Set(LIFE.TPL.map(t => t.id).concat(Object.keys(D.index()).map(k => k.split('/')[0])))], raw = D.index();
for (const id of ids) { const A = S.def(id); if (!A || LIFE.EVL.cut(id)) continue; for (const h of A.happen || []) { if (h.off) continue; const key = `${id}/${h.id}`; if (only && !only.has('사건:' + key)) continue; const bad = new Set(), v = []; let title = h.title || '';
  STATES.forEach((st, i) => { const rows = []; let c = null; try {
      const r = scene(key, { state: st.split(',').filter(Boolean), seed: 11 }); c = r.c; if (r.sc && r.sc.who) c._who = r.sc.who; else c._who = h.main; if (!title) title = typeof h.title === 'function' ? h.title(c) : h.title || '';
      const put = (k, d, t) => { t = String(t || '').trim(); if (t || k === '결과') rows.push([k, d, t, plain(c, t)]); if (k === '오류') bad.add(t); };
      const n = walk(r, { open: h.open, opts: h.opts }, 0, put, new Set()); if (n && n < 4) bad.add(`선택지 ${n}개`); if (c.fake) { v.push({ st: st || '보통', rows }); return; } // 그 생에 없는 사람이 나오는 장면은 빈칸이 남는 것이 당연하다
      const say = rows.filter(q => q[0] !== '값'); for (const q of say) { const m = q[2].match(/.{0,14}(undefined|NaN|\[object|\{[a-z가-힣]|\[[!a-z가-힣_:]+\]|\d).{0,14}/); if (m) bad.add('글에 남은 기호나 숫자: ' + m[0].trim()); }
      const top = rows.filter(q => q[0] === '길' && !q[1]).map(q => q[2]); for (const t of new Set(top.filter((t, j) => top.indexOf(t) !== j))) bad.add('같은 선택지가 둘: ' + t);
      // 값이 가는 사람이 글에 한 번도 안 나오면 임자를 잘못 적었을 수 있다
      rows.forEach((q, j) => { if (q[0] !== '값') return; for (const m of q[2].matchAll(/([^·]+?) → (은혜 입은 이|은인)/g)) { const w = m[1].trim(); if (w === '동료') continue; const body = rows.slice(Math.max(0, j - 1), j).map(z => z[3]).join(' '), all = rows[0][3] + body, last = w.split(' ').pop(); if (!all.includes(last) && !all.includes(`〈${w}〉`)) bad.add(`${w}에게 「${m[2]}」가 붙는데 글에 안 나온다`); } });
    } catch (e) { if (i === 0) return; }
    if (rows.length && !v.some(q => JSON.stringify(q.rows.map(z => z[3])) === JSON.stringify(rows.map(z => z[3])))) v.push({ st: st || '보통', rows }); });
  if (v.length) save('사건:' + key, { title: String(title), v, bad: [...bad], src: raw[key] ? String(raw[key]) : '' }); } }
// 2) 메인 장면과 사이드 스토리: 적힌 글을 줄로 편다
const lines = o => { const r = [], add = s => { for (const x of String(s).replace(/\\n/g, '\n').split('\n')) if (HAN.test(x)) r.push(x.trim()); }, seen = new Set();
  const go = (o, k) => { if (o == null || seen.has(o)) return; if (typeof o === 'string') return add(o); if (typeof o === 'function') { const f = Function.prototype.toString.call(o).replace(/\/\*[\s\S]*?\*\//g, ''); if (k === 'if' || k === 'need') r.push('조건 ' + f); for (const m of f.matchAll(/(['"`])((?:\\.|(?!\1)[^\\])*)\1/g)) if (HAN.test(m[2])) add(m[2]); return; } if (typeof o === 'object') { seen.add(o); for (const [q, x] of Object.entries(o)) if (!/^(id|of|sub)$/.test(q)) go(x, q); } }; go(o); return r; };
const flat = (key, title, o) => { if (only) return; const l = lines(o); if (l.length) save(key, { title, bad: [], src: '', v: [{ st: '', rows: l.map(t => [t.startsWith('조건 ') ? '조건' : '글', 0, t.replace(/^조건 /, ''), t]) }] }); };
for (const a of V2.ARCS || []) flat('메인:' + a.id, String(a.title || ''), a);
for (const s of globalThis.SIDE_STORY || []) for (const [k, p] of Object.entries(s.plays || {})) flat(`사이드:${s.id}/${k}`, `${s.n || s.id} · ${p.title || p.id || k}`, p);
fs.closeSync(fd0(null)); console.log(count);
