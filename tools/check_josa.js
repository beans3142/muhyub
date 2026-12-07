// T23 조사(받침) 검사: 자동 진행 생의 기록·물음·선택지에서 조사가 받침과 어긋난 곳을 찾는다.
// 실행: node tools/check_josa.js [생 수=200] [--world] [--show=30]
// 찾는 것
//  1) 고르지 않은 조사 짝이 그대로 찍힘: 「을를·은는·과와·으로로·이(가)·을(를)·(이)·(으)로」
//  2) 아는 이름(인연·나·세력·지명·무공·별호·소지품) 바로 뒤 조사가 받침과 어긋남: 「방청를」「소림사로」(→으로)「이영으로」(→로) 등
//  3) 「…」·『…』 바로 뒤 조사가 안쪽 끝 글자의 받침과 어긋남
// 끝 글자가 한글이 아니면(숫자·영문) 보지 않는다. 이름 앞이 한글이면(더 긴 낱말의 일부) 보지 않는다.
global.window = global;
const ROOT = require('path').join(__dirname, '..');
const html = require('fs').readFileSync(ROOT + '/index.html', 'utf8');
for (const m of html.matchAll(/<script src="((?:data|engine)\/[^"?]+)/g)) require(ROOT + '/' + m[1]);
const LIFE = global.LIFE; LIFE.init();
const args = process.argv.slice(2), N = +(args.find(a => /^\d+$/.test(a)) || 200), WORLD = args.includes('--world');
const SHOW = +((args.find(a => a.startsWith('--show=')) || '').slice(7) || 30);

const plain = s => String(s == null ? '' : s).replace(/<[^>]+>/g, '').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/[⁣​]/g, '');
const lastHan = w => { const c = w.charCodeAt(w.length - 1); return c >= 0xAC00 && c <= 0xD7A3 ? (c - 0xAC00) % 28 : -1; }; // -1 한글 아님, 0 받침 없음, 8 ㄹ
// 조사 뒤에 올 수 있는 것: 끝, 공백, 문장부호, 따옴표 닫힘, 일부 조사 꼬리
const END = '(?=$|[\\s.,!?…·"」』)\\]~:;\'“”’])';
const PAIRS = [ // [바른 형태 고르기(fin)→ 기대 형태, 패턴에 쓸 형태들]
  { forms: ['이', '가'], pick: f => f ? '이' : '가' },
  { forms: ['을', '를'], pick: f => f ? '을' : '를' },
  { forms: ['은', '는'], pick: f => f ? '은' : '는' },
  { forms: ['과', '와'], pick: f => f ? '과' : '와' },
  { forms: ['으로', '로'], pick: (f, r) => f && !r ? '으로' : '로', tail: '(?:는|서|도|부터)?' },
  { forms: ['이었다', '였다'], pick: f => f ? '이었다' : '였다' },
  { forms: ['이라', '라'], pick: f => f ? '이라' : '라', tail: '(?:고|는|면|서)?' },
];
const RAW = /(을를|를을|은는|는은|과와|와과|으로로|이\(가\)|가\(이\)|을\(를\)|를\(을\)|은\(는\)|는\(은\)|\(이\)|\(을\)|\(으\)로|\(과\)|\(와\))/;
const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function namesOf(P) {
  const s = new Set();
  const add = n => { n = plain(n).trim(); if (n.length >= 2 && n.length <= 14 && lastHan(n) >= 0 && !/\s/.test(n)) s.add(n); };
  add(P.name); add(P.dharma);
  for (const b of P.bonds || []) add(b.name);
  for (const a of P.arts || []) add(a.def ? a.def.n : a.n);
  for (const e of P.epithets || []) add(e.n);
  for (const f of global.FACTIONS || []) add(f.n);
  const PL = global.PLACES2 || {}; for (const k in PL) add(PL[k].n);
  try { for (const x of LIFE.inventory(P)) add(x.n); } catch (e) { /* 소지품 목록이 없을 때 */ }
  return [...s].sort((a, b) => b.length - a.length);
}
function scan(text, names, out, where) {
  const t = plain(text); if (!t) return;
  const hit = (k, frag) => out.push({ k, frag, where });
  let m;
  if ((m = t.match(RAW))) hit('짝 그대로', t.slice(Math.max(0, m.index - 12), m.index + 10));
  // 「…」 뒤 조사
  for (const mm of t.matchAll(new RegExp('([「『])([^「『」』]{1,30})([」』])(' + PAIRS.map(p => p.forms.join('|')).join('|') + ')' + END, 'g'))) {
    const inner = mm[2].replace(/\s*\([^)]*\)$/, ''), f = lastHan(inner); if (f < 0) continue;
    const j = mm[4], P_ = PAIRS.find(p => p.forms.includes(j)); if (!P_) continue;
    if (P_.pick(f > 0, f === 8) !== j) hit('따옴 뒤', t.slice(Math.max(0, mm.index - 4), mm.index + mm[0].length + 4));
  }
  if (!names.re) return;
  for (const mm of t.matchAll(names.re)) {
    const pre = t[mm.index - 1]; if (pre && /[가-힣]/.test(pre)) continue;
    const name = mm[1], j = mm[2], f = lastHan(name); if (f < 0) continue;
    if (names.some(n2 => n2.length > name.length && t.startsWith(n2, mm.index))) continue; // 더 긴 이름(「전초이」)의 앞부분
    const P_ = PAIRS.find(p => p.forms.includes(j)); if (!P_) continue;
    // 「가」 뒤에 이름이 「…가」(집 가 家)로 끝나는 경우 등 애매한 것은 빼지 않는다 — 이름 목록이 정확하므로 그대로 본다
    if (P_.pick(f > 0, f === 8) !== j) hit('이름 뒤', t.slice(Math.max(0, mm.index - (process.env.WIDE ? 60 : 6)), mm.index + mm[0].length + (process.env.WIDE ? 40 : 6)));
  }
}
const JO = PAIRS.map(p => '(?:' + p.forms.map(esc).join('|') + ')' + (p.tail || '')).join('|');
const tot = { lives: 0, texts: 0, hits: 0 }, byK = {}, ex = {};
for (let i = 0; i < N; i++) {
  const P = LIFE.create({ seed: 101 + i * 7919, noWorld: !WORLD }); P.auto = true; tot.lives++;
  const gen = LIFE.run(P); let r = gen.next(), g = 0; const texts = [];
  while (!r.done && g++ < 100000) {
    const v = r.value; let ans;
    if (v && v.ask) { texts.push(['물음 ' + v.ask, v.text]); for (const o of v.options || []) texts.push(['선택지 ' + v.ask, Array.isArray(o) ? o.join(' / ') : o]); ans = Math.floor(P.R() * v.options.length); }
    r = gen.next(ans);
  }
  for (const c of P.log || []) for (const l of c.lines || []) texts.push(['기록 ' + (l.cls || ''), l.t]);
  const names = namesOf(P);
  names.re = names.length ? new RegExp('(' + names.map(esc).join('|') + ')(' + PAIRS.map(p => p.forms.map(esc).join('|')).join('|') + ')' + '(?:는|서|도|부터|고|면)?' + END, 'g') : null;
  const out = [];
  for (const [w, t] of texts) { tot.texts++; scan(t, names, out, w); }
  for (const h of out) { tot.hits++; byK[h.k] = (byK[h.k] || 0) + 1; const key = h.k + '|' + h.frag; (ex[h.k] = ex[h.k] || new Map()).set(key, (ex[h.k].get(key) || 0) + 1); }
}
console.log(`생 ${tot.lives} · 글 ${tot.texts} · 조사 어긋남 ${tot.hits}`);
for (const k in byK) {
  console.log(`\n[${k}] ${byK[k]}`);
  [...ex[k].entries()].sort((a, b) => b[1] - a[1]).slice(0, SHOW).forEach(([key, n]) => console.log(`  ${n}× ${key.split('|').slice(1).join('|')}`));
}
process.exitCode = tot.hits ? 1 : 0;
