// 사건 하나하나에 대응 층이 무엇을 붙이는지 본다(원본에서 읽은 사건을 그대로 넣어서).
// 실행: node scripts/metrics/rp_probe.js <입력.json> [출력.txt]
//   입력: [{ "ask": "제목", "text": "장면 글", "options": ["바탕 선택지", ...], "who": "상대 역할(없으면 빼기)", "age": 18 }, ...]
//   처지 표본(출신 셋 × 사건의 나이 또는 아홉·열여덟·스물일곱·마흔)마다 붙는 수와 갈래를 적는다. 표본은 한 번만 만든다
global.window = global; global.addEventListener = () => {}; global.document = undefined;
const fs = require('node:fs'), path = require('node:path');
const root = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(root, 'v2', 'index.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) { if (/^src\/(ui|combat\/shared)/.test(m[1])) continue; try { require(path.join(root, 'v2', m[1])); } catch (e) { try { require(path.join(root, m[1].replace(/^\.\.\//, ''))); } catch (e2) {} } }
LIFE.init();
const inp = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), outF = process.argv[3];
const RPT = LIFE.RPT, strip = s => String(s == null ? '' : s).replace(/<[^>]+>/g, '');
const ages = [...new Set(inp.map(e => e.age).filter(Boolean))].concat([9, 18, 27, 40]);
const states = {};
for (const age of [...new Set(ages)]) for (let s = 0; s < 3; s++) {
  for (let t = 0; t < 4; t++) { // 그 나이 전에 죽으면 다른 씨앗으로
    const P = V2.create({ seed: 5300 + s * 1777 + t * 31, start: V2.START_IDS[(s * 7 + t) % V2.START_IDS.length] }); P.auto = true;
    const g = LIFE.run(P); let r = g.next(), k = 0;
    while (!r.done && k++ < 90000 && P.alive && P.age < age) r = g.next(0);
    if (P.alive && !P.captivity) { (states[age] || (states[age] = [])).push(P); break; }
  }
}
const lines = [];
for (const e of inp) {
  const age = e.age || 18, Ps = (states[age] || states[18] || []).filter(Boolean);
  lines.push(`■ ${e.ask}${e.who ? ' · 상대 ' + e.who : ''} · ${age}살`);
  for (const P of Ps.slice(0, 3)) {
    P.auto = false;
    let n = null; if (e.who) { try { n = LIFE._in.makeNpc(P, e.who, [0, 1], { band: [1, 2] }); n.role = e.who; } catch (err) { n = null; } }
    const q = { ask: e.ask, text: e.text || '', options: (e.options || []).map(o => [o, '']), who: n, story: !!e.story, major: !!e.major }; // story: 숙명의 장처럼 실제 게임이 붙이는 표시
    let r = []; try { r = RPT.open(P, q, []); } catch (err) { lines.push('  오류: ' + err.message); }
    const L = RPT.last || {};
    lines.push(`  [${L.kind || '-'}] ${P.age}살 ${P.sex === 'f' ? '여' : '남'} · 일반 ${L.reg || 0} 특수 ${L.sp || 0}: ${r.map(x => x.label + '〈' + (x._x && x._x.id) + '〉').join(' / ')}`);
    if (n && P.bonds) { const k = P.bonds.indexOf(n); if (k >= 0) P.bonds.splice(k, 1); }
  }
}
const txt = lines.join('\n');
if (outF) fs.writeFileSync(outF, txt); else console.log(txt);
