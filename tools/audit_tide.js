// 28단계 휩쓸림 측정(docs/p28-tide.md 5장): 지역별로 10년에 휩쓸리는 사건 수·3단계 수·객잔 난투 수, 사건 제목 분포.
// 실행: node tools/audit_tide.js [생 수=120] [--samples]
global.window = global;
const path = require('path'), fs = require('fs');
const root = path.join(__dirname, '..'), html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
for (const m of html.matchAll(/<script src="((?:data|engine)\/[^"?]+)/g)) require(path.join(root, m[1]));
const LIFE = global.LIFE; LIFE.init();
const args = process.argv.slice(2), N = +(args.find(a => /^\d+$/.test(a)) || 120), SAMPLES = args.includes('--samples');
const CORE = ['하남', '강남', '호북', '하북'], EDGE = ['운남', '요동', '감숙'], FAR = ['서장', '북해', '천축', '동영'];
const reg = {}, titles = {}, samples = [];
let cur = null;
const orig = LIFE.TIDE.year;
LIFE.TIDE.year = function* (P) {
  const g = orig(P); let r = g.next();
  while (!r.done) {
    const v = r.value;
    if (v && v.ask && cur) {
      const brawl = /객잔|공자의 행패|젓가락|빚쟁이|정과 사/.test(v.ask), house = v.ask === '부서진 집';
      const k = house ? 'house' : brawl ? 'brawl' : 'tide';
      cur.reg[k]++; titles[v.ask] = (titles[v.ask] || 0) + 1;
      if (/전장|습격|약탈|주인이 바뀐/.test(v.ask)) cur.reg.s3++;
      if (SAMPLES && samples.length < 30) samples.push(`[${P.region} ${P.age}세] ${v.ask}: ${v.text}\n   ${v.options.map(o => o[0]).join(' / ')}`);
    }
    r = g.next(yield v);
  }
};
let errs = 0;
for (let i = 0; i < N; i++) {
  const P = LIFE.create({ seed: 9100 + i * 7919 }); P.auto = true;
  const gen = LIFE.run(P); let r, g = 0, lastY = -1;
  try {
    r = gen.next();
    while (!r.done && g++ < 300000) {
      if (P.year !== lastY) { lastY = P.year; const k = P.region || '?'; cur = { reg: reg[k] = reg[k] || { yrs: 0, tide: 0, s3: 0, brawl: 0, house: 0, lives: new Set() } }; cur.reg.yrs++; cur.reg.lives.add(i); }
      const v = r.value; const ans = v && v.ask ? Math.floor(P.R() * v.options.length) : undefined;
      r = gen.next(ans);
    }
  } catch (e) { errs++; if (errs <= 3) console.log('오류', i, e.stack.split('\n').slice(0, 4).join('\n')); }
}
const row = (k, v) => `${k.padEnd(4)} ${String(v.yrs).padStart(5)}년 휩쓸림 ${(v.tide / v.yrs * 10).toFixed(2)} (3단계 ${(v.s3 / v.yrs * 10).toFixed(2)}) 난투 ${(v.brawl / v.yrs * 10).toFixed(2)} 집 ${(v.house / v.yrs * 10).toFixed(2)} /10년`;
const group = (name, ks) => { const s = { yrs: 0, tide: 0, s3: 0, brawl: 0, house: 0 }; for (const k of ks) if (reg[k]) for (const f of Object.keys(s)) s[f] += reg[k][f]; return s.yrs ? row(name, s) : `${name} 표본 없음`; };
console.log(`${N}생, 오류 ${errs}`);
console.log(group('중심', CORE)); console.log(group('변두리', EDGE)); console.log(group('오지', FAR));
console.log('--- 지역별'); for (const [k, v] of Object.entries(reg).sort((a, b) => b[1].yrs - a[1].yrs)) console.log(row(k, v));
console.log('--- 제목'); console.log(Object.entries(titles).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${v} ${k}`).join('\n'));
if (SAMPLES) console.log('--- 표본\n' + samples.join('\n'));
