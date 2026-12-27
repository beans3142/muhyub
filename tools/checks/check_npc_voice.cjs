// 주연이 아닌 사람들의 말을 실제 생에서 검사한다(docs/design/story/npc-voice.md)
// node tools/checks/check_npc_voice.cjs [시작 번호=0] [몇 생=6] [show] [life=번호: 그 생에서 가장 많이 말한 다섯 사람의 말을 순서대로 뽑는다]
// 하나라도 나오면 1로 끝난다. 사건 글(data/evl, data/act_*)에서 온 되풀이는 따로 세고 실패로 치지 않는다
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), root = path.join(__dirname, '..', '..');
global.window = global;
for (const m of fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) vm.runInThisContext(fs.readFileSync(path.join(root, m[1]), 'utf8'), { filename: m[1] });
LIFE.init();
const NV = LIFE.NV, PS = LIFE.PS, NR = LIFE.NR; NV.strict = true;
const arg = process.argv.slice(2), one = (arg.find(a => /^life=/.test(a)) || '').slice(5), show = arg.includes('show'), nums = arg.filter(a => /^\d+$/.test(a)), from = one ? +one : +nums[0] || 0, lives = one ? 1 : +nums[1] || 6;
const plain = s => String(s == null ? '' : s).replace(/<[^>]+>/g, '').replace(/⁠/g, '');
const hits = {}, KEYS = ['나쁜_조건', '숫자', '남은_빈칸', '없던_물건', '말씨가_샘', '성격_빈_사람', '되풀이', '죽은_사람이_말함', '첫_만남에_옛정', '다친_몸에_비무', '배분에_어긋남', '함께_사는데_오랜만', '없는_사람_이야기', '두_번_부름']; KEYS.forEach(k => hits[k] = []);
const put = (k, s) => hits[k].push(s);

// ---------- 글 ----------
const units = NV.parse().map(u => u).concat(...Object.values(NV.saga()).map(S => S.l.map(u => Object.assign({}, u, { h: S.h }))));
const seen = new Map();
for (const u of units) {
  const t = u.dir + ' ' + u.t, w = t.slice(0, 60);
  for (const c of u.c) { const k = c.replace(/^!/, ''); if (!NV.COND[k] && !/^(나이|그나이|경지|해):\d+(-\d+)?$/.test(k) && !(/^난:/.test(k) && k.slice(2).split('/').every(x => (window.TOWN_SIT || {})[x]))) put('나쁜_조건', c + ' | ' + w); }
  if (/[0-9０-９]/.test(t)) put('숫자', w);
  if (/담배|감자|고구마|고추|옥수수|땅콩|토마토|커피|유리창|시계|분침|초침|만원|버스|기차/.test(t)) put('없던_물건', w);
  if (seen.has(u.t) && u.t.length > 6) put('되풀이', '같은 글 두 줄: ' + w); seen.set(u.t, 1);
}
// 말씨: 모든 토막을 말씨마다 바꿔 본다. 빈칸이 남거나 다른 말씨가 섞이면 센다
{ const P = V2.create({ seed: 9100, start: V2.START_IDS[0] }); P.age = 30;
  for (const reg of ['hae', 'haera', 'hage', 'hao', 'haeyo', 'hapsyo']) for (const u of units) {
    const c = { P, n: { name: '왕오', age: 40, sex: 'm', rels: ['벗'], role: '상인' }, sai: '벗', rel: { reg, you: reg === 'hao' ? '그쪽' : reg === 'hage' ? '자네' : '너', humble: /yo$/.test(reg) } }; const t = NV.speak(c, u); if (t == null) continue;
    if (/[{}|]|undefined|null|NaN|\[object/.test(t)) put('남은_빈칸', reg + ' ' + t.slice(0, 70));
    if ((reg === 'haeyo' || reg === 'hapsyo') && !u.h.말 && NR.left(t, reg).length) put('말씨가_샘', reg + ' ' + t.slice(0, 70));
    if (reg === 'haera' && !u.h.말 && /(?:예요|에요|습니다|습니까|하오)[.?!]/.test(t)) put('말씨가_샘', reg + ' ' + t.slice(0, 70));
  } }

// ---------- 생 ----------
const srcOther = fs.readdirSync(path.join(root, 'data')).filter(f => /^act_/.test(f)).map(f => 'data/' + f).concat(fs.readdirSync(path.join(root, 'v2/data')).filter(f => /\.js$/.test(f)).map(f => 'v2/data/' + f)).concat(['data/evl', 'data/draw', 'data/auto', 'v2/data/calling'].flatMap(d => fs.readdirSync(path.join(root, d)).map(f => d + '/' + f))).map(f => fs.statSync(path.join(root, f)).isFile() ? fs.readFileSync(path.join(root, f), 'utf8') : '').join('\n');
let outside = 0, passers = 0; const outs = {}, pass = {};
let said = [], cur = null; const pick0 = NV.pick;
NV.pick = function (P, n, slot, o) {
  const r = pick0.call(this, P, n, slot, o); if (!r || P !== cur) return r; const c = r.c, t = r.t, w = `[${P.age}] ${slot} ${c.sai} ${n.name}(${PS.base(n)}): ${t.slice(0, 110)}`;
  said.push({ n, age: P.age, year: P.year, slot, sai: c.sai, dir: r.dir, t });
  if (n.alive === false) put('죽은_사람이_말함', w);
  if (/[0-9]/.test(t + r.dir)) put('숫자', w); if (/[{}|]|undefined|null|NaN/.test(t + r.dir)) put('남은_빈칸', w);
  if ((n.since == null ? 0 : P.year - n.since) < 1 && !['부모', '형제', '조부모', '자식', '짝'].includes(c.sai) && /오랜만|얼마 만|몇 년 만|옛날에 우리|우리 처음 만난|예전의 {0,1}너|그때 네가 아니었|언젠가 오겠지|한참 기다렸/.test(t)) put('첫_만남에_옛정', w);
  if (slot === '비무청' && ((P.hurt || 0) >= 1 || (n.hurt || 0) >= 1)) put('다친_몸에_비무', w);
  if (slot === '오랜만' && c.home) put('함께_사는데_오랜만', w);
  const up = ['사부', '부모', '조부모'].includes(c.sai), down = ['제자', '수하', '자식'].includes(c.sai);
  if (up && /(?:예요|에요|습니다|습니까|세요|십시오|어요|아요|네요|지요|죠)[.?!]/.test(t) && !/['‘]/.test(t) || down && c.na >= 13 && c.sai !== '자식' && !['haeyo', 'hapsyo'].includes(c.rel.reg) || up && /(?:사부님|어르신|선배님|형님|누님|나리|도련님|아가씨)[,.!? ]/.test(t) && !/['‘]|사부님이|다른 /.test(t) && NV.fill(c, '{부름}') !== '' && t.startsWith(NV.fill(c, '{부름}')) && /님|나리/.test(NV.fill(c, '{부름}'))) put('배분에_어긋남', w);
  const live = (...k) => (P.bonds || []).some(b => b.alive !== false && k.includes(NV.sai(b))), any = (...k) => (P.bonds || []).some(b => k.includes(NV.sai(b)));
  if (/사부님/.test(t) && c.sai !== '제자' && !(P.member || any('사부')) || LIFE.NV.about && !LIFE.NV.about(c, t) || /(?<!우리 )(?:어머니|아버지|부모님)(?:가|께서|는|도) (?:너|네|{너}|찾으)/.test(t) && !live('부모')) put('없는_사람_이야기', w);
  return r;
};
const talkers = [];
for (let i = from; i < from + lives; i++) {
  const P = V2.create({ seed: 9100 + i * 7919, start: V2.START_IDS[i % V2.START_IDS.length] }); P.auto = true; cur = P; said = [];
  const g = LIFE.run(P); let r = g.next(), k = 0, y = 0; const t0 = Date.now();
  while (!r.done && k++ < 15000 && Date.now() - t0 < 40000) { if (P.year !== y) { y = P.year; for (const b of P.bonds || []) if (b.name && !b.beast && !b.storyOnly && b.alive !== false && !b.temper) put('성격_빈_사람', `${i}번 [${P.age}] ${b.name} ${b.rels}`); } const o = r.value && r.value.options; r = g.next(o ? LIFE.autoPick(P, o, P.R) : null); }
  const lines = P.log.flatMap(c => (c.lines || []).map(l => [c.age, plain(l.t)])), leads = new Set((P.bonds || []).filter(b => NV.lead(b)).map(b => b.name)), q = {}, bonds = (P.bonds || []).filter(b => b.name && !b.storyOnly && NV.sai(b) && NV.sai(b) !== '원수');
  for (const [a, t] of lines) {
    for (const m of t.matchAll(/"([^"]{8,})"/g)) { const pre = t.slice(Math.max(0, m.index - 160), m.index), post = t.slice(m.index + m[0].length, m.index + m[0].length + 40); (q[m[1]] = q[m[1]] || []).push([a, (pre + m[0] + post).slice(-150), (t.match(/[가-힣]: "/g) || []).length < 2 && !/장로원|장로회|대청에 모/.test(t.slice(0, 200)) && bonds.some(b => pre.includes(b.name) || post.includes(b.name))]); }
    for (const m of t.matchAll(/([가-힣]{2,4})(?:과|와) [^."]{2,40}\. (?:벗|의형제|사형|사제|사저|사매|동료) ([가-힣]{2,4})[이가] /g)) if (m[1] === m[2]) put('두_번_부름', `${i}번 [${a}] ${t.slice(0, 90)}`);
  }
  for (const [s, l] of Object.entries(q)) if (new Set(l.map(x => x[0])).size > 1 && !/▸|다친다/.test(l[0][1].slice(0, 2)) && ![...leads].some(n => l[0][1].includes(n))) { if (l[0][1].startsWith('나는') || /^나는|내가 (?:말했|물었)/.test(l[0][1])) continue; const key = s.split(/[가-힣]*\$|[.!?,…]/).map(x => x.trim()).filter(x => x.length > 5).sort((a, b) => b.length - a.length)[0] || s; if (srcOther.includes(key.slice(0, 12))) { outside++; outs[s] = (outs[s] || 0) + l.length; } else if (!l.every(x => x[2])) { passers++; pass[s] = `${i}번 [${l.map(x => x[0])}] ${l[0][1]}`; } else put('되풀이', `${i}번 ${l.length}번 [${l.map(x => x[0])}] ${l[0][1]}`); }
  const by = new Map(); for (const s of said) { if (!by.has(s.n)) by.set(s.n, []); by.get(s.n).push(s); }
  const top = [...by].sort((a, b) => b[1].length - a[1].length).slice(0, 5); talkers.push(`${i}번 산 나이 ${P.age} 인연 ${P.bonds.length} 말한 사람 ${by.size} 말 ${said.length} 들은 말로 적음 ${NV.st(P).nHush || 0} 많이 한 사람 ${top.map(x => x[1].length).join()}`);
  if (one) for (const [n, l] of top) { console.log(`\n## ${n.name} · ${PS.base(n)} · ${n.temper} · 버릇 ${PS.habit(n)} · ${n.rels} · ${n.role || ''}`); for (const s of l) console.log(`  ${s.age} ${s.slot} ${s.sai} | ${s.dir ? s.dir + ' ' : ''}${plain(s.t)}`); }
}
console.log('토막', units.length); talkers.forEach(t => console.log(t));
let bad = 0; for (const k of KEYS) { const l = hits[k]; bad += l.length; console.log(`${l.length ? '✗' : '✓'} ${k} ${l.length}`); if (l.length) (show ? l : l.slice(0, 5)).forEach(x => console.log('    ' + x)); }
console.log(`(사건 글에서 온 되풀이 ${outside}: 다른 세션 몫)`); if (show) Object.entries(outs).forEach(([s, n]) => console.log('    ', n, s.slice(0, 80)));
console.log(`(지나가는 사람과 여럿이 맞서는 회의 장면이 다시 나온 것 ${passers})`); if (show) Object.values(pass).forEach(x => console.log('     ', x));
process.exit(bad ? 1 : 0);
