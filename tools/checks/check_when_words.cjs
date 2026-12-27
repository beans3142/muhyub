// 등장 조건(WHEN_EVENTS)의 말을 게임이 모두 아는지 본다. 모르는 말은 그 사건을 물을 때 생을 멈추게 한다. node tools/checks/check_when_words.cjs
global.window = global; const fs = require('node:fs'), path = require('node:path'), root = path.join(__dirname, '..', '..');
for (const m of fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) require(path.join(root, m[1]));
LIFE.init(); const P = V2.create({ seed: 1, start: 'il' }), bad = []; let n = 0;
for (const [k, v] of Object.entries(WHEN_EVENTS)) { let e = null; try { e = LIFE.WHEN.tags(k); } catch (x) { bad.push(`${k} 「${v}」 ${x.message}`); continue; } if (!e) continue; n++;
  for (const w of e.need) for (const q of [w]) try { LIFE.WHEN.cond(P, q); } catch (x) { if (/모르는/.test(x.message)) bad.push(`${k} 「${v}」 ${x.message}`); }
  if (e.kind && !(e.kind in (globalThis.WHEN && WHEN.KIND || {})) && LIFE.WHEN.open) try { LIFE.WHEN.open(P, e.kind); } catch (x) { bad.push(`${k} 「${v}」 ${x.message}`); }
  const [id, h] = k.split('/'); if (h && ACTS[id] && ACTS[id].happen && !ACTS[id].happen.some(q => q.id === h)) bad.push(`${k} 없는 갈래`); }
console.log(`조건 ${n} · 걸린 것 ${bad.length}`); bad.forEach(b => console.log('  ' + b)); process.exitCode = bad.length ? 1 : 0;
