// 대개편(2026-12-25) 전후 비교용 측정. 엔진 자동 진행으로 생을 돌려 「흐름」의 수치를 잰다. 화면·글의 질은 재지 않는다.
// 실행: node tools/metrics/overhaul_measure.cjs [시작점마다 몇 생=3] [시드 바탕=20261225] [--json 파일]
// 재는 것: 끝난 나이(가운데 값, 서른 전·마흔 전 비율), 죽은 까닭 갈래, 한 해 갈림길 수, 같은 제목이 한 생에 세 번 넘게 나온 생의 수,
//          제목은 화면에 보이는 것(q.ask)이다. 판마다 제목이 다르므로 되풀이는 갈래(q.fam || q.ask)로도 센다. 목록형이 아닌데 선택지가 넷을 넘은 물음,
//          많이 나온 제목, 제도 물음(앞으로 몇 해 등. 제목이 장면으로 바뀐 앞날 물음도 q.sys로 센다)의 한 생 평균 횟수, 나이대마다 한 해 물음 수, 대전(1512~1517)을 산 생에서 큰 줄기(arc·chain:war·d:v2) 물음 수, 주연과 말한 생의 비율
global.window = global;
const fs = require('node:fs'), path = require('node:path'), root = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(root, 'v2', 'index.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) { const src = m[1]; if (!/^(data|engine|v2\/data|v2\/engine)\//.test(src)) continue; require(path.join(root, src)); }
LIFE.init();
const args = process.argv.slice(2), nums = args.filter(a => /^\d+$/.test(a)).map(Number), per = nums[0] || 3, seed0 = nums[1] || 20261225;
const jsonAt = args.indexOf('--json'), jsonFile = jsonAt >= 0 ? args[jsonAt + 1] : null;
// --long: 예순 전에는 죽지 않게 해서 대전을 사는 자리를 고루 본다(v2_gate.js의 --long과 같은 방식. 생존율의 근거가 아니다)
if (args.includes('--long')) { const orig = LIFE.AF.save; LIFE.AF.save = function (P) { if (P.age < 60) { P.v2saved = (P.v2saved || 0) + 1; return true; } return orig.apply(this, arguments); }; }
const SYS = /^(앞으로 몇 해|생업|떠돌이의 몇 해|사문에서 보낸 세월|일할 곳|올해 찾아갈 사람|맡은 일을 바꾼다)$/;
const med = a => { const s = a.slice().sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : 0; };
const causeKind = c => /노환|중풍|잠든 채|좌화|등선/.test(c) ? '늙어서' : /병으로|해수병|폐병|학질|이질|열병|돌림병|종기|고뿔|배앓이|역병/.test(c) ? '병' : /상처/.test(c) ? '덧난 상처' : /사고/.test(c) ? '사고' : /주화입마|광기|절맥/.test(c) ? '기혈' : /단천|동귀어진/.test(c) ? '큰 사건' : /손에|칼이|살해|싸우다|무리|처형|목이/.test(c) ? '남의 손' : '그 밖';
const bands = {}, band = a => { const k = a < 15 ? '어린 날' : a < 30 ? '열다섯~스물아홉' : a < 50 ? '서른~마흔아홉' : '쉰 뒤'; return bands[k] || (bands[k] = { asks: 0, years: 0 }); };
const lives = [], titles = {}, titleLives = {}, wide = {};
V2.START_IDS.forEach((st, i) => { for (let j = 0; j < per; j++) {
  const seed = seed0 + i * 7919 + j * 104729, P = V2.create({ seed, start: st }); P.auto = true; P.autoStyle = (i + j) % 5;
  const g = LIFE.run(P); let r = g.next(), k = 0, nAsk = 0, sys = 0, sysM = null, sysRun = 0, warMain = 0, lead = 0; const tc = {}, sc = {}, fc = {}; let lastSc = null, lastFc = null;
  while (!r.done && k++ < 400000) { const v = r.value; let a = null;
    if (v && v.ask) { nAsk++; if (!v.input) a = LIFE.autoPick(P, v.options || [], P.R); tc[v.ask] = (tc[v.ask] || 0) + 1; { const m = P.year * 13 + (P.month || 0) + '|' + v.ask; if (m !== lastSc) sc[v.ask] = (sc[v.ask] || 0) + 1; lastSc = m; } { const fam = v.fam || v.ask, m = P.year * 13 + (P.month || 0) + '|' + fam; if (m !== lastFc) fc[fam] = (fc[fam] || 0) + 1; lastFc = m; } if (!v.input && (v.options || []).length > 4 && !LIFE.RPT.LISTY(v)) wide[v.fam || v.ask] = Math.max(wide[v.fam || v.ask] || 0, v.options.length); if (v.sys || SYS.test(v.fam || v.ask)) { sys++; const m = P.year * 13 + (P.month || 0); if (sysM === m) sysRun++; sysM = m; } band(P.age).asks++;
      const src = (LIFE.srcOf ? LIFE.srcOf(P) : []).join('>'); if (P.year >= 1512 && P.year <= 1517 && /arc:|chain:war|d:v2|WAR\.|warCall/.test(src)) warMain++; }
    if (v && v.talk) lead++;
    if (v && v.tick === 'year') band(P.age - 1).years++;
    r = g.next(a); }
  // 자동 진행에서는 v2/engine/activities/arcs.js가 물음을 내지 않고 스스로 고른다(P.auto). 그래서 위의 출처 세기에 큰 줄기 장면이 하나도 잡히지 않는다. 엔진이 남긴 P.v2.arcLog에서 고를 것이 있던 장면을 더한다
  const arcs = (P.v2.arcLog || []).filter(x => x.y >= 1512 && x.y <= 1517 && (V2.ARC_BY_ID[x.id].opts || []).length); warMain += arcs.length;
  let rep3 = 0; for (const [t, c] of Object.entries(tc)) { titles[t] = (titles[t] || 0) + c; titleLives[t] = (titleLives[t] || 0) + 1; if (c >= 3 && !SYS.test(t)) rep3++; }
  lives.push({ st, seed, age: P.age, cause: P.cause || '', peak: LIFE.REALMS[P.peak], asks: nAsk, sys, sysRun, rep3, repSc: Object.entries(sc).filter(([t, c]) => c >= 3 && !SYS.test(t)).length, repFam: Object.entries(fc).filter(([t, c]) => c >= 3 && !SYS.test(t)).map(x => x.join(' ')), home: P.member ? P.member.fid : P.career || '-', arcs: arcs.map(x => x.id), warLived: P.age >= 22 + 0 && 1490 + P.age >= 1512, warMain, lead, done: r.done });
} });
const n = lives.length, ages = lives.map(l => l.age), yrs = ages.reduce((a, b) => a + b, 0), kinds = {};
lives.forEach(l => { const k = causeKind(l.cause); kinds[k] = (kinds[k] || 0) + 1; });
const warL = lives.filter(l => l.age >= 27);
const out = { 생: n, '끝난 나이 가운데 값': med(ages), '서른 전에 끝난 생': lives.filter(l => l.age < 30).length, '마흔 전에 끝난 생': lives.filter(l => l.age < 40).length, '죽은 까닭': kinds,
  '한 해 갈림길': +(lives.reduce((a, l) => a + l.asks, 0) / yrs).toFixed(2), '나이대마다 한 해 물음': Object.fromEntries(Object.entries(bands).map(([k, b]) => [k, +(b.asks / Math.max(1, b.years)).toFixed(2)])), '서른 뒤 한 해 물음': (b => +(b.reduce((a, x) => a + x.asks, 0) / Math.max(1, b.reduce((a, x) => a + x.years, 0))).toFixed(2))(['서른~마흔아홉', '쉰 뒤'].map(k => bands[k]).filter(Boolean)),
  '일흔까지 산 생의 물음 수': (l => ({ 생: l.length, 평균: l.length ? Math.round(l.reduce((a, x) => a + x.asks, 0) / l.length) : 0, 최대: l.length ? Math.max(...l.map(x => x.asks)) : 0 }))(lives.filter(l => l.age >= 70)),
  '같은 달에 이어진 제도 물음': lives.reduce((a, l) => a + l.sysRun, 0), '한 생 제도 물음': +(lives.reduce((a, l) => a + l.sys, 0) / n).toFixed(1),
  '같은 제목 세 번 넘는 제목 수(한 생 평균)': +(lives.reduce((a, l) => a + l.rep3, 0) / n).toFixed(2), '같은 제목 세 번 넘게 나온 생': lives.filter(l => l.rep3 > 0).length,
  '같은 제목의 장면이 세 번 넘게 열린 생(한 장면에서 이어 물은 것은 하나로)': lives.filter(l => l.repSc > 0).length, '같은 갈래(q.fam)의 장면이 세 번 넘게 열린 생': lives.filter(l => l.repFam.length).length, '그 갈래': lives.flatMap(l => l.repFam), '선택지가 넷을 넘은 물음(목록형 빼고)': wide, '대전을 다 산 생': warL.length, '그 가운데 대전 큰 줄기 물음이 없던 생': warL.filter(l => !l.warMain).length, '대전 큰 줄기 물음(생 평균)': warL.length ? +(warL.reduce((a, l) => a + l.warMain, 0) / warL.length).toFixed(1) : 0,
  '주연과 마주 앉은 생': lives.filter(l => l.lead > 0).length, '주연 장면 조각(생 평균)': +(lives.reduce((a, l) => a + l.lead, 0) / n).toFixed(1),
  '많이 나온 제목': Object.entries(titles).sort((a, b) => b[1] - a[1]).slice(0, 25).map(([t, c]) => `${t} ${c}회/${titleLives[t]}생`) };
console.log(JSON.stringify(out, null, 1));
for (const l of lives) console.log(`${l.st}\t${l.age}세\t${l.peak}\t갈림길 ${l.asks}\t제도 ${l.sys}\t되풀이 ${l.rep3}\t대전 ${l.warMain}(${l.arcs.join(',')})\t주연 ${l.lead}\t${l.cause}`);
if (jsonFile) fs.writeFileSync(jsonFile, JSON.stringify({ made: new Date().toISOString(), seed0, per, summary: out, lives }, null, 1));
