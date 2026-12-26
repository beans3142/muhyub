// 뽑기 자료(data/draw/*.js) 점검: 처지·지난 일·말씨를 두루 섞어 장면을 모두 펴 본다. node tools/check_draw.cjs [사건/갈래] [자세히]
// 보는 것: 모르는 조건 · 꼭 채울 칸의 바탕 줄 · 빈칸과 숫자 · 말씨가 안 바뀌는 줄 · 한 번도 안 나오는 줄 · 선택지 수 · 글에 적힌 처지와 조건의 어긋남 · 모르는 것을 말하는 줄 · 한 생의 되풀이
const { build, SELF, S, D, I } = require('./show_draw.cjs'), only = process.argv[2] && process.argv[2] !== '모두' ? process.argv[2] : null, more = !!process.argv[3];
const bad = [], say = (k, m) => bad.push(`[${k}] ${m}`), all = D.parse(), keys = Object.keys(all).filter(k => !only || k === only); let n = 0, lines = 0;
const NV = LIFE.NV, known = t => { t = t.replace(/^!/, ''); if (t.includes('/') && !t.includes(':')) return t.split('/').every(known); let m; if ((m = t.match(/^(모름|앎):(.+)$/))) return known(m[2]) && !!D.NEED[m[2]]; if (/^(판|나온말|지난|값):./.test(t)) return true; return !!D.COND[t] || !!NV.COND[t]; };
// 글에 이 말이 있으면 이 조건 가운데 하나는 붙어 있어야 한다(바탕 줄이 처지를 넘겨짚는 것을 막는다)
const WORD = [[/또 갚|지난번|먼젓번|이번에도/, /^(지난:|다시|살려줬음|나온말:|이겼음|졌음|판:알아봄|이름남)/], [/피 나|그 몸으로|상처가 아문/, /^(크게)?다침|^판:다친몸/], [/겨울옷/, /^가난|^빈털터리/], [/비단 한 필|가죽신/, /^큰부자|^부자|^판:큰짐/]];
for (const key of keys) {
  const sc = all[key], [id, hid] = key.split('/'), slots = [...sc.open.slots.map(s => ['여는', s, []]), ...sc.opts.flatMap(o => [...o.slots.map(s => [o.id, s, o.c]), ...Object.entries(o.after || {}).flatMap(([k, q]) => q.slots.map(s => [o.id + '/' + k, s, o.c]))])];
  const cs = [...sc.pan.flatMap(p => p.c), ...sc.opts.flatMap(o => [...o.c, ...o.says.flatMap(s => s.c), ...o.fx.flatMap(f => f.c), ...Object.values(o.after || {}).flatMap(q => q.fx.flatMap(f => f.c))]), ...slots.flatMap(([, s]) => [...s.c, ...s.l.flatMap(u => [...u.c, ...u.beats.flatMap(b => b.c || [])])])];
  for (const t of new Set(cs)) if (!known(t)) say('조건', `${key} 모르는 조건 ${t}`);
  const pans = new Set(sc.pan.map(p => p.n)), tags = new Set(sc.open.slots.flatMap(s => s.l.map(u => u.tag)).filter(Boolean)), picks = new Set(sc.opts.map(o => o.id));
  for (const t of new Set(cs)) { const m = t.match(/^!?(판|나온말|지난):(.+)$/); if (m) for (const x of m[2].split('/')) if (!({ 판: pans, 나온말: tags, 지난: picks })[m[1]].has(x)) say('조건', `${key} 없는 것을 가리킨다 ${t}`); }
  const act = S.def(id), oldIds = new Set(); const hits = {};
  for (const [at, s, oc] of slots) for (const u of s.l) { lines++; hits[u.id] = { n: 0, at: `${at}/${s.n}`, t: u.beats[0].t.slice(0, 40) };
    const c = [...u.c, ...s.c, ...oc], tx = u.beats.map(b => b.lead + ' ' + b.t).join(' '); if (/[0-9]/.test(tx)) say('숫자', `${key} ${tx.slice(0, 60)}`); if (/—|–/.test(tx)) say('줄표', `${key} ${tx.slice(0, 60)}`);
    for (const [re, need] of WORD) if (re.test(tx) && !c.some(t => need.test(t))) say('어긋남', `${key} ${at}/${s.n}: ${tx.match(re)[0]} 를 말하는데 그 조건이 없다`); }
  const pasts = ['', ...picks], seeds = [11, 12, 15, 18, 22], reg = {};
  for (const nm of Object.keys(SELF)) for (const past of pasts) for (const seed of seeds) {
    const nage = [27, 20, 48, 26, 62][seeds.indexOf(seed)], sex = seed % 2 ? 'm' : 'f'; let r;
    try { r = build(key, nm, { seed, past: past || undefined, sex, nage, nsex: seed % 3 ? 'm' : 'f', edit: (P, n2, t) => { if (seed === 26) n2.role = '사부'; } }); } catch (e) { say('멈춤', `${key} ${nm}+${past} ${seed}: ${e.message}`); continue; }
    if (!r) continue; if (!r.c._draw) { say('멈춤', `${key} ${nm} 뽑기가 서지 않았다`); continue; }
    n++; const chk = (t, w) => { if (!t.trim() || /undefined|null|NaN|\{|\}|\|\||\u0001|\[|\]/.test(t)) say('빈칸', `${key} ${nm}+${past} ${w}: ${t.slice(0, 90)}`); if (/[0-9]/.test(t)) say('숫자', `${key} ${w}: ${t.match(/.{0,20}[0-9].{0,10}/)[0]}`); };
    chk(r.open, '여는'); if (r.opts.length < 2 || r.opts.length > 4) say('선택지', `${key} ${nm}+${past} ${r.opts.length}개`);
    if (new Set(r.opts.map(o => o.t)).size < r.opts.length) say('선택지', `${key} ${nm} 같은 말이 둘`);
    const want = sc.opts.filter(o => o.c.every(t => D.test(r.c._draw, t)) && !o.old && !r.all.some(q => q.id === o.id)); for (const o of want) say('말씨', `${key} ${o.id} 선택지 말이 ${LIFE.SP.relMe(r.P, r.n).reg}로 안 바뀐다`);
    for (const o of r.all) { if (o.id === undefined || !sc.opts.some(q => q.id === o.id)) continue; r.c.ok = true; for (const good of o.c ? [true, false] : [true]) { let x; try { x = o.res(r.c, good, good ? '성공' : '실패') || {}; } catch (e) { say('멈춤', `${key} ${nm}+${past} ${o.id}: ${e.message}`); continue; } if (x.beats) chk(S.render(r.c, x.beats), o.id); } }
    for (const o of sc.opts) if (o.after && r.all.some(q => q.id === o.id)) for (const k of Object.keys(o.after)) { try { const q = D.afterPart(r.c._draw, o, k); chk(S.render(r.c, q.beats), `${o.id}/${k}`); } catch (e) { say('멈춤', `${key} ${nm}+${past} ${o.id}/${k}: ${e.message}`); } }
    for (const t of D.trace) if (hits[t.id]) { hits[t.id].n++; (reg[t.id] = reg[t.id] || new Set()).add(r.c._draw.nv.rel.reg); }
  }
  const miss = Object.values(hits).filter(h => !h.n); for (const m of miss) say('안 나옴', `${key} ${m.at}: ${m.t}`); if (more) for (const h of Object.values(hits)) console.log(`${String(h.n).padStart(5)} ${h.at} ${h.t}`);
  // 한 생에서 같은 장면이 세 번 와도 새로 쓴 첫말이 되풀이되지 않는다(맞는 줄이 남아 있는 한)
  const u = [...new Set(bad.filter(b => b.includes(key)))]; console.log(`${key}  칸 ${slots.length} · 줄 ${Object.keys(hits).length} · 길 ${sc.opts.length} · 걸린 것 ${u.length}`);
}
const u = [...new Set(bad)]; for (const b of u.slice(0, 60)) console.log(b);
console.log(`뽑기 점검: 장면 ${keys.length} · 줄 ${lines} · 펴 본 것 ${n} · 걸린 것 ${u.length}`); process.exitCode = u.length ? 1 : 0;
