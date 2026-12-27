// 사건 틀 정적 감사(2026-12-09 선택지 점검): 고정 전개, 판정 없는 공짜 이득, 등급에 맞지 않는 길이, 선택지 수
// 실행: node scripts/audits/audit_events_static.js [--show]
global.window = global;
const fs = require('node:fs'), path = require('node:path');
const root = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(root, 'scripts', 'lib', 'base_scripts.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) if (!/^src\/ui\//.test(m[1])) require(path.join(root, m[1])); // 화면 파일은 DOM이 있어야 돈다
LIFE.init();
const SHOW = process.argv.includes('--show');
const T = LIFE.TPL, plain = s => String(s || '').replace(/<[^>]+>/g, '').replace(/\{[^}]*\}/g, '그');
const gradeOf = t => t.grade || (t.src === '큰' || t.src === '기연' ? '희귀' : '흔함');
const fx = c => [].concat(c.ok || []).join(' ');
const BIG = /fame\+(\d{3,})|art:|manual:|pill:|weapon:|trait:(?!-)|enlight|realm\+|wealth\+(\d{2,})/;
const COST = /wealth-|time-|hurt|bond-|align-|infamy|fame-|merit-/;
let fixed = [], free = [], over4 = [], lens = {};
for (const t of T) {
  const ch = t.ch || [];
  if (ch.length > 4) over4.push(t);
  if (ch.length >= 2 && ch.every(c => (!c.c || c.c === '없음')) && new Set(ch.map(fx)).size === 1 && new Set(ch.map(c => JSON.stringify(c.r || ''))).size === 1) fixed.push(t);
  for (const c of ch) { const e = fx(c); if ((!c.c || c.c === '없음') && !c.need && BIG.test(e) && !COST.test(e)) free.push([t, c]); }
  const sc = LIFE.SCENES && LIFE.SCENES[t.id];
  const body = sc && sc.s ? [].concat(sc.s).map(plain) : [plain(t.s)];
  const L = Math.round(body.reduce((a, b) => a + b.length, 0) / body.length);
  (lens[gradeOf(t)] = lens[gradeOf(t)] || []).push([L, t]);
}
console.log(`사건 틀 ${T.length}개`);
console.log(`\n선택지 5개 이상인 틀: ${over4.length} (화면에서는 src/engine/events/choice.js가 묶는다)`);
console.log(`\n고정 전개(판정 없음, 고르는 것과 상관없이 결과가 같음): ${fixed.length}`);
for (const t of fixed.slice(0, SHOW ? 50 : 10)) console.log(`  ${t.id} 「${t.n}」 — ${t.ch.map(c => c.t).join(' / ')}`);
console.log(`\n판정·대가 없는 큰 이득: ${free.length}`);
for (const [t, c] of free.slice(0, SHOW ? 80 : 15)) console.log(`  ${t.id} 「${t.n}」 ▸ ${c.t} → ${fx(c)}`);
console.log('\n등급별 본문 길이(평균 갈래 기준): 중앙 / 90% / 400자 넘는 수');
for (const g of ['일상', '흔함', '드묾', '희귀', '전설']) { const l = (lens[g] || []).sort((a, b) => a[0] - b[0]); if (!l.length) continue; console.log(`  ${g}: ${l.length}개 중앙 ${l[l.length >> 1][0]} 90% ${l[Math.floor(l.length * 0.9)][0]} 400+ ${l.filter(x => x[0] > 400).length}`); }
