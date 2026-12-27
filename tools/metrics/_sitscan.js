global.window = global;
const fs = require('node:fs'), path = require('node:path'), root = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(root, 'v2', 'index.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) { const src = m[1]; if (!/^(data|engine|v2\/data|v2\/engine)\//.test(src)) continue; require(path.join(root, src)); }
LIFE.init();
const T = {}; for (const t of LIFE.TPL || []) T[t.id] = t;
const dir = process.argv[2]; let tot = 0; const where = {};
for (const f of fs.readdirSync(dir)) {
  const L = fs.readFileSync(path.join(dir, f), 'utf8').split('\n'); let jin = 0, y = 0;
  for (const ln of L) {
    const h = ln.match(/^== \d+세 \((\d+)\)/); if (h) { y = +h[1]; continue; }
    if (/진산제자 수련에 들었다/.test(ln)) jin = y + 5;
    if (/진산제자의 예|산문 수련은 거기서 끊겼다/.test(ln)) jin = 0;
    const tr = ln.match(/^\[trace\] 사건=.*?tpl:([a-z0-9_]+)/);
    if (tr && jin && y < jin) { const t = T[tr[1]]; const at = t ? t.at : '?'; where[at] = (where[at] || 0) + 1; tot++; if (process.argv[3]) console.log(f, y, tr[1], at, t && t.n); }
  }
}
console.log(tot, JSON.stringify(where));
