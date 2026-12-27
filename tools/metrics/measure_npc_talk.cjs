// 인연이 평생 몇 마디를 하고 무엇을 되풀이하는지 잰다: node tools/metrics/measure_npc_talk.cjs [시작 생=0] [몇 생=6] [잴 저장소 폴더]
// 생의 기록에 남은 말을 센다. 말한 사람은 sayBy 표시(data-by)와 「이름 … "말"」 둘로 안다. 고른 횟수는 선택지가 뜬 횟수다. 셋째 값으로 옛 판의 폴더를 주면 같은 자로 전후를 견줄 수 있다. SHOW=1을 앞에 두면 되풀이된 말을 찍고, NOCHAT=1이면 주고받는 대화를 끈다
const path = require('path'), fs = require('fs'), vm = require('vm');
process.chdir(process.argv[4] || path.join(__dirname, '..', '..')); global.window = global;
for (const m of fs.readFileSync('v2/index.html', 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) vm.runInThisContext(fs.readFileSync(m[1], 'utf8'), { filename: m[1] });
LIFE.init(); if (process.env.NOCHAT && LIFE.CHAT) LIFE.CHAT.find = () => null;
const a = +process.argv[2] || 0, N = +process.argv[3] || 6, sum = [0, 0, 0, 0, 0, 0];
for (let i = a; i < a + N; i++) {
  const P = V2.create({ seed: 9100 + i * 7919, start: V2.START_IDS[i % V2.START_IDS.length] }); P.auto = true;
  const g = LIFE.run(P); let r = g.next(), k = 0, asks = 0;
  while (!r.done && k++ < 40000) { const o = r.value && r.value.options; if (o && o.length > 1) asks++; r = g.next(o ? LIFE.autoPick(P, o, P.R) : null); }
  const names = [...new Set((P.bonds || []).map(b => b.name).filter(Boolean))].sort((x, y) => y.length - x.length), by = {}, seen = {};
  for (const c of P.log || []) for (const l of c.lines || []) {
    const raw = String(l.t || '').replace(/\u2060/g, ''), s = raw.replace(/<i class="say-by" data-by="?([^">]*)"?><\/i>/g, '\u0001$1\u0002').replace(/<[^>]+>/g, '');
    for (const m of s.matchAll(/"([^"]{5,300})"/g)) {
      const head = s.slice(Math.max(0, m.index - 90), m.index), tag = head.match(/\u0001([^\u0002]*)\u0002\s*$/); let who = tag ? tag[1] : null;
      if (!who || !names.includes(who)) { const plain = head.replace(/\u0001[^\u0002]*\u0002/g, '').split('"').pop(); who = names.map(n => [n, plain.lastIndexOf(n)]).filter(x => x[1] >= 0).sort((x, y) => y[1] - x[1]).map(x => x[0])[0]; }
      if (!who) continue; by[who] = (by[who] || 0) + 1; const t = names.reduce((x, n) => x.split(n).join('□'), m[1]); seen[t] = (seen[t] || 0) + 1;
    }
  }
  const v = Object.values(by).sort((x, y) => y - x), all = v.reduce((x, y) => x + y, 0), rep = Object.values(seen).filter(n => n > 1), empty = (P.bonds || []).filter(b => !b.temper).length;
  console.log(`${i}번 나이 ${P.age} 인연 ${P.bonds.length} 말한 사람 ${v.length} 말 ${all} 많이 한 다섯 ${v.slice(0, 5).join()} 되풀이된 말 ${rep.length}(최다 ${Math.max(1, ...rep)}번) 성정 빈 사람 ${empty} 고른 횟수 ${asks} 한 해에 ${(asks / P.age).toFixed(1)}`);
  if (process.env.SHOW) for (const [t, n] of Object.entries(seen)) if (n > 1) console.log(`   ${n}번 ${t}`);
  [P.age, P.bonds.length, all, rep.length, empty, asks].forEach((x, j) => { sum[j] += x; });
}
console.log(`합 나이 ${sum[0]} 인연 ${sum[1]} 말 ${sum[2]} 되풀이된 말 ${sum[3]} 성정 빈 사람 ${sum[4]} 고른 횟수 ${sum[5]} | 한 해에 말 ${(sum[2] / sum[0]).toFixed(1)} 고른 횟수 ${(sum[5] / sum[0]).toFixed(1)}`);
