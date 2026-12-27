// 성격대로 지나가는 일(src/data/scenes/auto/*.js, src/engine/events/selfact.js, src/engine/events/selfback.js)과 몇 달 기록(src/engine/events/monthlog.js)을 검사한다. 설명은 docs/design/systems/self-act.md
// node tests/checks/check_self.cjs [시작=0] [몇 생=2] [show: 기록을 글로 찍는다]
//  글: 없는 사건, 없는 선택지, 숫자, 부호, 길이, 조사, 모르는 이름 칸
//  생: 같은 씨앗이면 같은가, 이어하기를 해도 같은가, 빈 이름이나 빈칸이 남는가, 같은 줄이 되풀이되는가, 묻는 일과 지나가는 일의 몫
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), root = path.join(__dirname, '..', '..');
global.window = global;
for (const m of fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^src\/(data|engine)\//.test(m[1]) || m[1] === 'src/ui/resume.js') vm.runInThisContext(fs.readFileSync(path.join(root, m[1]), 'utf8'), { filename: m[1] });
LIFE.init(); LIFE.ML.strict = true;
const from = +process.argv[2] || 0, lives = process.argv[3] == null ? 2 : +process.argv[3], show = process.argv.includes('show');
const plain = s => String(s == null ? '' : s).replace(/<[^>]+>/g, '').replace(/[\u2060\u2063]/g, ''), hash = s => { let x = 7; for (const ch of String(s)) x = (x * 31 + ch.charCodeAt(0)) >>> 0; return x; };
const bad = {}, put = (k, s) => (bad[k] = bad[k] || []).push(s), A = AUTO_EV, S = LIFE.SELF, chats = new Map(LIFE.CHAT.parse().map(u => [u.id, u]));
// ---------- 글 ----------
let paths = 0; const PJ = /^(이가|은는|을를|과와|으로|이라|이|가|은|는|을|를|과|와)$/;
for (const k in A) {
  const e = A[k], act = !/^(q|chat):/.test(k), id = k.split('/'), def = act && (ACTS[id[0]] || {}).happen, h = def && def.find(x => x.id === id[1]), src = h ? String(h.opts) + String(h.open) + h.gist + ((ACT_MORE || {})[k] || '') : '';
  if (act && !h) { put('없는 사건', k); continue; } const u = k.startsWith('chat:') ? chats.get(k.slice(5)) : null; if (k.startsWith('chat:') && !u) { put('없는 대화', k); continue; }
  const ts = [[e.s, 60]]; for (const i in e.o) { const o = e.o[i]; paths++; if (u && !u.body.includes('# ' + i)) put('없는 갈래', k + ' ' + i); for (const x in o.p || {}) if (!S.KEYS.includes(x)) put('모르는 성격', k + ' ' + x); ts.push([o.s, 60], [o.a, 60], [o.bad, 70], [o.z, 60], ...Object.values(o.by || {}).map(x => [x, 70])); if (o.m && !/일$/.test(o.m)) put('기억의 이름', k + ' ' + o.m); }
  for (const [t, max] of ts) { if (t == null || t === '') continue; if (typeof t !== 'string') { put('글이 아님', k); continue; } if (/[0-9]/.test(t)) put('숫자', k + ' ' + t); if (/["“”!?—–…()]/.test(t)) put('부호', k + ' ' + t); if (!/다\.$/.test(t)) put('끝맺음', k + ' ' + t); if (t.replace(/\{[^}]*\}/g, '이름이').length > max) put('길이', k + ' ' + t); for (const m of t.matchAll(/\{([a-zA-Z]+)(?:\|([^}]*))?\}/g)) if (m[2] && !PJ.test(m[2])) put('조사', k + ' ' + m[0]); }
}
// 크게 다치거나 죽거나 원수, 스승, 특성이 생기는 길은 r: 1을 달아 묻는다. 장면 글에 바로 적힌 값만 본다. 나머지는 아래에서 살아 보며 센다
const HARD = /hurt:(중상|위중)|death:|trait:[가-힣]|rel:(스승|정인|배우자|원수|의형제|혼약|제자)/;
for (const k in A) { if (/^(q|chat):/.test(k)) continue; const [a, h] = k.split('/'), x = ((ACTS[a] || {}).happen || []).find(y => y.id === h); if (!x) continue; const src = String(x.opts) + String((typeof ACT_MORE !== 'undefined' && ACT_MORE[k]) || '');
  for (const o in A[k].o) { if (A[k].o[o].r || o[0] === '/') continue; const i = src.search(new RegExp(`\\bid: ?['"]${o}['"]`)); if (i < 0) continue; let b = src.slice(i + 4); const n = b.search(/\bid: ?['"]/); if (n > 0) b = b.slice(0, n); const m = b.match(HARD); if (m) put('묻지 않고 가면 안 되는 길', `${k} ${o} ${m[0]}`); } }
console.log(`사건 ${Object.keys(A).filter(k => !k.startsWith('chat:')).length}개, 짧은 대화 ${Object.keys(A).filter(k => k.startsWith('chat:')).length}편, 길 ${paths}개`);
// ---------- 생 ----------
const answer = (P, q) => q.ask && q.options && !q.input ? hash(P.year + plain(q.ask) + q.options.length) % q.options.length : q.talk && q.talk.opts ? hash(P.year + q.talk.ev) % q.talk.opts.length : null;
const Rr = global.MuhyubResume;
// 저절로 지나간 일로 크게 다치거나 죽거나 소속이 바뀌거나 스승, 정인, 원수, 제자가 생기면 안 된다
const near = P => (P.bonds || []).filter(b => (b.rels || []).some(r => /^(스승|정인|배우자|원수|의형제|혼약|제자)$/.test(r))).map(b => b.name), risk = { on: null };
{ const p0 = S.pick, a0 = LIFE.ML.add; S.pick = function (P, q, e) { const x = p0.apply(this, arguments); risk.on = x && !x.o.r ? { k: S.keyOf(q) + ' ' + x.l, h: P.hurt || 0, f: P.member ? P.member.fid : '', n: near(P), w: (P.wounds || []).length } : null; return x; };
  // 같은 달에 뒤이어 온 죽을 고비(src/engine/events/brink.js)에서 다친 것은 앞서 고른 일의 탓이 아니다
  { const h0 = LIFE.BR.hold; LIFE.BR.hold = function (P) { const v = h0.apply(this, arguments); if (risk.on) risk.on.h = Math.max(risk.on.h, P.hurt || 0); return v; }; }
  LIFE.ML.add = function (P, r) { const o = risk.on; if (r && r.self && o) { risk.on = null; const s = []; if ((P.hurt || 0) >= 2 && P.hurt > o.h) s.push('크게 다쳤다'); if (!P.alive) s.push('죽었다'); if ((P.member ? P.member.fid : '') !== o.f) s.push('소속이 바뀌었다'); const x = near(P).filter(y => !o.n.includes(y)); if (x.length) s.push('인연 ' + x); if (s.length) put('저절로 지나갔는데 큰일이 났다', `${o.k}: ${s.join(', ')}`); } return a0.apply(this, arguments); }; }
// 한 생을 돌며 지나간 일과 기록 줄을 모은다. save: 이 나이의 해 틱에서 생을 담는다
function live(P, { save = 0, to = 200, live0 = false } = {}) {
  const out = { rows: [], ask: 0, chat: 0, talk: 0, full: 0, pack: null, y: null }, add0 = LIFE.ML.add; if (live0) P._resume = 1;
  LIFE.ML.add = function (Q, r) { if (Q === P && r && r.t) out.rows.push(`${Q.year}.${Q.month || 1} ${r.self ? '*' : ' '} ${r.t}`); return add0.apply(this, arguments); };
  try { const g = LIFE.run(P); let r = g.next(), n = 0, prev = '';
    while (!r.done && n++ < 60000) { const q = r.value; if (q && q.tick === 'year') { if (save && !out.pack && P.age >= save) { out.pack = JSON.stringify([Rr._encode(P), Rr._tablesNow()]); out.at = out.rows.length; } if (P.age >= to) break; }
      if (q && q.ask && !q.input && q.options.length > 1 && !q.step && prev !== (q._ev || q.ask) + P.year + P.month) { out.ask++; prev = (q._ev || q.ask) + P.year + P.month; } if (q && q.talk && q.talk.first) out[q.talk.full ? 'full' : /^chat_/.test(q.talk.ev) ? 'chat' : 'talk']++;
      if (q && (q.ask || q.talk) && LIFE.ML.count(P)) { const pg = LIFE.ML.pages(P, { per: 3, max: 4 }); out.pages = (out.pages || []).concat(pg); LIFE.ML.clear(P); }
      r = g.next(q ? answer(P, q) : null); } } finally { LIFE.ML.add = add0; }
  return out;
}
const sum = { yr: 0, self: 0, ask: 0, chat: 0, talk: 0, full: 0, pages: 0, rows: 0 };
for (let i = from; i < from + lives; i++) {
  const mk = () => { const P = V2.create({ seed: 77000 + i * 7919, start: V2.START_IDS[i % V2.START_IDS.length] }); P.auto = false; return P; };
  const tb = JSON.stringify(Rr._tablesNow()), back = () => Rr._tablesPut(JSON.parse(tb));
  const P = mk(), a = live(P, { save: 24 }); sum.yr += P.age; sum.self += (P.selfN || { n: 0 }).n; for (const k of ['ask', 'chat', 'talk', 'full']) sum[k] += a[k]; sum.pages += (a.pages || []).length; sum.rows += a.rows.length;
  back(); const b = live(mk(), { to: 40 }); { const j = b.rows.findIndex((x, k) => x !== a.rows[k]); if (j >= 0) put('같은 씨앗인데 다르다', `${i}번 ${a.rows[j]} // ${b.rows[j]}`); }
  if (a.pack) { const [pk, tn] = JSON.parse(a.pack); Rr._tablesPut(tn); const Q = Rr._decode(pk); LIFE.revive(Q); const c = live(Q, { to: 40, live0: true }), rest = a.rows.slice(a.at); const j = c.rows.findIndex((x, k) => x !== rest[k]); if (j >= 0) put('이어하기 뒤에 다르다', `${i}번 ${rest[j]} // ${c.rows[j]}`); else if (!c.rows.length && rest.length) put('이어하기 뒤에 기록이 없다', i + '번'); }
  back(); const seen = {}; for (const p of a.pages || []) for (const r of p.rows) { if (/[{}\u0000]|undefined|null|NaN/.test(r.t)) put('남은 빈칸', r.t); if (/[0-9]/.test(r.t)) put('기록에 숫자', r.t); if (r.t.length > 170) put('너무 긴 줄', r.t); seen[r.t] = (seen[r.t] || 0) + 1; }
  for (const t in seen) if (seen[t] > 5) put('한 생에 여섯 번 넘게', `${i}번 ${seen[t]}번 ${t}`);
  if (show) for (const p of a.pages || []) console.log(`\n${p.span}\n` + p.rows.map(r => '  ' + r.t).join('\n'));
}
if (lives) { const n = k => (sum[k] / lives).toFixed(1), all = sum.self + sum.ask + sum.chat; console.log(`한 생에(평균 ${n('yr')}세) 지나간 일 ${n('self')}, 물은 일 ${n('ask')}, 짧은 대화 ${n('chat')}, 주연과 곁이야기 ${n('talk')}, 온 화면 ${n('full')}. 고르는 일 가운데 지나간 몫 ${(sum.self / all * 100).toFixed(0)}%. 기록 ${n('pages')}장`); }
let n = 0; for (const k in bad) { n += bad[k].length; console.log(`■ ${k} ${bad[k].length}\n   ` + bad[k].slice(0, 6).join('\n   ')); }
console.log(n ? `걸린 곳 ${n}` : '걸린 곳 없음'); process.exit(n ? 1 : 0);
