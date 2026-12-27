// 대응 층 측정(src/engine/cultivation/repertoire.js). 수동 경로(P.auto=false)로 생을 굴려 사건 물음마다 선택지 수를 센다.
// 실행: node scripts/metrics/rp_stat.js [생 수] [--ex]
// 센다: 일반 선택지 평균·최소·최대(특수 수는 빼고), 특수 수가 하나 이상 붙은 사건 비율, 장면 갈래별 평균, 뉘앙스가 셋을 넘은 물음, 숫자 글자가 든 선택지
// 사건 물음: 메뉴(이번 달 할 일·앞으로 몇 해·가게·이름)와 싸움 방식 물음은 뺀다
global.window = global; global.addEventListener = () => {}; global.document = undefined;
const fs = require('node:fs'), path = require('node:path');
const root = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(root, 'v2', 'index.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) { if (/^src\/(ui|combat\/shared)/.test(m[1])) continue; try { require(path.join(root, 'v2', m[1])); } catch (e) { try { require(path.join(root, m[1].replace(/^\.\.\//, ''))); } catch (e2) {} } }
LIFE.init();
const N = +process.argv[2] || 8, EX = process.argv.includes('--ex'), SC = process.argv.includes('--scenes'), scenes = {};
const strip = s => String(s == null ? '' : s).replace(/<[^>]+>/g, '');
const rows = [], kinds = {}, bad = [], ex = [];
const RPT = LIFE.RPT, open0 = RPT.open;
let cur = null;
RPT.open = function (P, q, taken) { const r = open0.apply(this, arguments); cur = Object.assign({}, RPT.last, { age: P.age, labels: r.map(x => x.label), all: (q.options || []).map(o => strip(Array.isArray(o) ? o[0] : o)).concat((taken || []).map(x => x.label)) }); return r; };
for (let i = 0; i < N; i++) {
  const P = V2.create({ seed: 9100 + i * 7919, start: V2.START_IDS[i % V2.START_IDS.length] }); P.auto = false;
  const g = LIFE.run(P); let r = g.next(), k = 0;
  while (!r.done && k++ < 90000) {
    const v = r.value; let a;
    if (v && v.combat) { r = g.next(null); continue; }
    if (v && v.ask && cur && cur.q && strip(cur.q.ask) === strip(v.ask)) {
      if (!cur.skip) {
        const reg = cur.base + cur.reg; rows.push({ reg, sp: cur.sp, kind: cur.kind });
        const K = kinds[cur.kind] || (kinds[cur.kind] = { n: 0, s: 0, sp: 0 }); K.n++; K.s += reg; if (cur.sp) K.sp++;
        for (const l of cur.labels) if (/\d/.test(l)) bad.push('숫자: ' + l);
        if (SC) { const L = scenes[cur.kind] || (scenes[cur.kind] = new Map()); const key = strip(v.ask); if (!L.has(key) && L.size < 45) L.set(key, `■ ${key}\n  글: ${strip(typeof cur.q.text === 'string' ? cur.q.text : '').slice(0, 260)}\n  상대: ${cur.q.who && cur.q.who.name ? cur.q.who.name + ' · ' + (cur.q.who.role || '') : '없음'} · 나 ${cur.age}살\n  바탕 선택지: ${cur.all.join(' / ')}\n  지금 붙는 수: ${cur.labels.join(' / ')}`); }
        if (EX && ex.length < 300) ex.push(`[${cur.kind}] ${strip(v.ask)} (${reg}+${cur.sp}) | ${cur.all.concat(cur.labels).join(' / ')}`);
      }
      cur = null;
    }
    if (v && v.ask) {
      a = v.input ? null : LIFE.autoPick(P, v.options || [], P.R);
      if (v.options && v.options[a] && v.options[a].back) a = 0;
    }
    r = g.next(a);
  }
}
const avg = a => a.length ? (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1) : '-';
const regs = rows.map(r => r.reg);
console.log(`사건 물음 ${rows.length} | 일반 선택지 평균 ${avg(regs)} 최소 ${Math.min(...regs)} 최대 ${Math.max(...regs)} | 여섯 미만 ${regs.filter(x => x < 6).length} | 특수 수 붙은 사건 ${(100 * rows.filter(r => r.sp).length / Math.max(1, rows.length)).toFixed(0)}%`);
console.log('갈래별', Object.entries(kinds).sort((a, b) => b[1].n - a[1].n).map(([k, o]) => `${k} ${o.n}회 평균 ${(o.s / o.n).toFixed(1)} 특수 ${Math.round(100 * o.sp / o.n)}%`).join(' · '));
if (bad.length) console.log('문제', bad.slice(0, 10).join(' | '));
if (SC) { const d = path.join(root, '_workspace', 'rp_scenes'); fs.mkdirSync(d, { recursive: true }); for (const [k, L] of Object.entries(scenes)) fs.writeFileSync(path.join(d, k + '.txt'), [...L.values()].join('\n\n')); }
if (EX) { fs.mkdirSync(path.join(root, '_workspace'), { recursive: true }); fs.writeFileSync(path.join(root, '_workspace', 'rp_ex.txt'), ex.join('\n')); }
