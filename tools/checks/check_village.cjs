// 난 마을과 주인공의 속 검사(2026-12-26, docs/design/world/village.md): 자료의 빈칸과 숫자, 떠올리는 낱말이 정말 그 이야기에 있는지, 까닭의 갈래, 생을 돌려 말없는 이사와 어긋난 줄이 없는지. node tools/checks/check_village.cjs [시작 번호] [몇 생]
global.window = global; const fs = require('fs'), path = require('path'), bad = [];
for (const m of fs.readFileSync('v2/index.html', 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) require(path.resolve(m[1]));
LIFE.init(); const M = LIFE.LAND.map(), flat = x => typeof x === 'string' ? x : typeof x === 'function' ? '' : Array.isArray(x) ? x.map(flat).join('\n') : x && typeof x === 'object' ? Object.values(x).map(flat).join('\n') : '';
const digit = t => /[0-9]/.test(t), dash = t => /[—–]/.test(t);
// ---------- 자료 ----------
let folk = 0; const KIND = ['말', '일', '또래', '곤란', '촌장', '다툼'];
for (const v in VILLAGE) { const D = VILLAGE[v]; if (!M.vil[v]) bad.push(`${v} 땅에 없는 마을`); const kinds = (D.folk || []).map(f => f.k); folk += kinds.length;
  for (const k of KIND) if (!kinds.includes(k)) bad.push(`${v} ${k} 없음`); const t = flat(D); if (digit(t)) bad.push(`${v} 숫자`); if (dash(t)) bad.push(`${v} 줄표`); }
const homes = HEAR.filter(s => s.home); for (const s of homes) {
  if (!s.miss || !!s.kid !== !!s.kidEnd || /huashan|songshan|beihai/.test(s.home) && !s.kid /* 원문이 산문에 든 아이의 글인 세 고을 */) bad.push(`${s.id} 마을 아이의 글이나 못 겪은 사람이 듣는 글이 없다`); const I = INNER_HOME[s.id]; if (!I) { bad.push(`${s.id} 떠올리는 줄이 없다`); continue; } if (!(I[0] instanceof RegExp) || digit(I[1])) bad.push(`${s.id} 떠올리는 줄`); }
for (const [n, x] of Object.entries({ INNER_WHY, INNER_DISC, INNER_LAST, INNER_LEFT, INNER_HELD, INNER_ENGAGE, INNER_DAY, INNER_ITEM, INNER_KILL, INNER_DEAD, INNER_MOVE })) { const t = flat(x); if (digit(t)) bad.push(`${n} 숫자`); if (dash(t)) bad.push(`${n} 줄표`); }
for (const k in INNER_WHY) { const W = INNER_WHY[k]; if (W.l.length < 4) bad.push(`까닭 ${k} 갈래가 넷보다 적다`); for (const x of W.l) if (x.length !== 5 || !x[4]) bad.push(`까닭 ${k} ${x[0]} 뒤에 돌아올 줄이 없다`); }
// ---------- 생 ----------
const from = +(process.argv[2] || 11), n = +(process.argv[3] || 12), starts = Object.keys(V2.STARTS || {}).length ? Object.keys(V2.STARTS) : ['jeong', 'il', 'shaolin', 'sa', 'ma', 'tang', 'guan', 'river'];
const T = { 생: 0, 떠난날: 0, 까닭: 0, 떠올림: 0, 소식: 0 };
for (let i = 0; i < n; i++) {
  const st = starts[i % starts.length], P = V2.create({ seed: from + i * 7919, start: st }); P.auto = false; const g = LIFE.run(P); let r = g.next(), k = 0, at = null, silent = null;
  try { while (!r.done && k++ < 60000 && P.age <= 45) { const v = r.value; let a = null; if (v && v.talk && v.talk.opts) a = Math.floor(P.R() * v.talk.opts.length); else if (v && v.ask && !v.input) { a = LIFE.autoPick(P, v.options || [], P.R); if (!Number.isInteger(a)) a = 0; } r = g.next(a); } } catch (e) { bad.push(`${st} ${P.seed} 멈춤: ${e.message}`); continue; }
  T.생++; const S = P.v2.vil, N = P.v2.inn; if (!S || !S.born) { bad.push(`${st} ${P.seed} 난 마을이 없다`); continue; }
  const L = P.log.flatMap(y => y.lines.map(l => [y.age, String(l.t).replace(/<[^>]+>/g, '')])); for (const [a, t] of L) if (/undefined|NaN|\{[a-z]+[:}|]/.test(t)) bad.push(`${st} ${P.seed} ${a}살 빈칸: ${t.slice(0, 80)}`);
  if (S.at && S.at.split(':')[0] !== P.place && P.age > 15 && !P.captivity && !P.jail && P.home === P.place) bad.push(`${st} ${P.seed} 집이 옮겨졌는데 마을은 그대로다`);
  if (S.left) T.떠난날++; if (N) { T.까닭 += Object.keys(N.why).length; T.떠올림 += Object.values(N.mem).reduce((a, b) => a + b, 0) + Object.values(N.why).filter(w => w.done).length; for (const [k, u] of Object.entries(N.mem)) if (u > 3) bad.push(`${st} ${P.seed} 같은 기억이 ${u}번: ${k}`); }
  T.소식 += L.filter(x => /고향 마을을 지나왔다|고향 쪽 사람을 만났다|고향 사람이 볼일/.test(x[1])).length;
}
console.log(`마을 ${Object.keys(VILLAGE).length} · 이웃 ${folk} · 고향의 사정 ${homes.length} · 까닭 갈림길 ${Object.keys(INNER_WHY).length}`); console.log(JSON.stringify(T));
if (bad.length) { console.log('✗ ' + bad.length); for (const b of bad.slice(0, 40)) console.log('  ' + b); process.exit(1); } console.log('✓ 걸린 것 없음');
