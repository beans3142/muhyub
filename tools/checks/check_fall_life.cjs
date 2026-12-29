// 실제 생을 굴려 1518년 뒤의 장면이 정말 오는지 본다. node tools/checks/check_fall_life.cjs [생 수=5]
// check_fall_sits.cjs는 장면을 바로 열어 보므로, 다른 줄기에 밀려 끝내 오지 않는 것은 잡지 못한다(2026-12-29: 맹의 밤이 대기열에 묻혀 한 번도 뜨지 않았다)
global.window = global;
const fs = require('node:fs'), path = require('node:path'), root = path.join(__dirname, '..', '..');
for (const m of fs.readFileSync(path.join(root, 'v2', 'index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) require(path.join(root, m[1]));
LIFE.init();
const N = +(process.argv[2] || 5), bad = [], save = LIFE.AF.save; let on = 0, nights = 0, all = 0;
LIFE.AF.save = (P, ...x) => P.age < 56 ? true : save.call(LIFE.AF, P, ...x); // 끝까지 살게 해 1530년대를 본다
for (let i = 0; i < N * 3 && on < N; i++) {
  const P = V2.create({ seed: 7000 + i * 7919, start: V2.START_IDS[i % V2.START_IDS.length] }); P.auto = true;
  const g = LIFE.run(P); let r = g.next(), k = 0; while (!r.done && k++ < 60000 && P.year < 1536) { const v = r.value; r = g.next(v && v.ask && !v.input ? LIFE.autoPick(P, v.options || [], P.R) : null); }
  const X = P.world.v2; if (!P.alive || !LIFE.FALL.on(X)) continue; on++; const m = LIFE.FALL.st(X).mine, big = m.filter(q => /^fs_night/.test(q.id)), ch = P.v2.chap.log.map(c => c.id);
  nights += big.length ? 1 : 0; all += m.length; console.log(`${P.v2.start} 장면 ${m.length}: ${m.map(q => `${q.y} ${q.id.slice(3)}`).join(' · ')}`);
  if (m.length < 3) bad.push(`${P.v2.start}: 열다섯 해 동안 장면이 ${m.length}개뿐이다`);
  const ys = m.map(q => q.y); if (new Set(ys).size !== ys.length) bad.push(`${P.v2.start}: 한 해에 둘이 왔다`);
  if (!ch.includes('burning')) bad.push(`${P.v2.start}: 다섯째 장이 바뀌지 않았다 (${ch.join(' ')})`);
}
if (on < N) bad.push(`천산이 무너진 생이 ${on}뿐이다`); if (nights < Math.ceil(on * 0.6)) bad.push(`맹의 밤을 겪은 생이 ${nights}/${on}`);
console.log(`생 ${on}, 맹의 밤을 겪은 생 ${nights}, 한 생의 장면 ${(all / on).toFixed(1)}개`);
if (bad.length) { console.log(bad.join('\n')); process.exit(1); } console.log('통과');
