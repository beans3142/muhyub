// 글이 지금 처지와 어긋나는 자리를 실제 생에서 센다(docs/design/story/scene-craft.md)
// node tools/checks/check_contradictions.cjs [시작 번호=0] [몇 생=6] [show]
// 하나라도 나오면 1로 끝난다. 번호가 같으면 같은 생이다. 나눠 돌리려면 시작 번호를 바꾼다(둘까지 동시에)
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), root = process.env.FLOW_ROOT || path.join(__dirname, '..', '..');
global.window = global;
for (const m of fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) vm.runInThisContext(fs.readFileSync(path.join(root, m[1]), 'utf8'), { filename: m[1] });
LIFE.init();
const from = +process.argv[2] || 0, lives = +process.argv[3] || 6, show = process.argv.includes('show');
const plain = s => String(s == null ? '' : s).replace(/<[^>]+>/g, ' ').replace(/⁠/g, '').replace(/\s+/g, ' ').trim();
const lab = o => plain(Array.isArray(o) ? o[0] : o && (o.t || o.n) || o), noTalk = s => s.replace(/"[^"]*"|“[^”]*”/g, ' ');
const has = (n, ...r) => (n.rels || []).some(x => r.includes(x));

const hits = {}; const put = (k, P, what) => (hits[k] = hits[k] || []).push(`[${P.age}] ${what.slice(0, 900)}`);
const KEYS = ['매인_몸이_떠돎', '다_커서도_매임', '혼인한_몸에_혼담', '죽은_사람이_나옴', '함께_사는데_찾아옴', '호칭과_성별', '두_호칭', '한_입에_두_말투', '철이_어긋남', '사문_없는데_사문', '없는_부모가_말함'];
KEYS.forEach(k => hits[k] = []);
const ROAM = /강호를 떠돌|발 닿는 대로|한 해를 떠돌|한 해를 길 위에서|객잔에서 객잔으로|떠돌다 보니|떠돌며 강호|석실|문을 걸기 전에|폐관했|길 위에서 보냈/;
const SAY = '(?:말했|물었|웃었|고개를|대답했|속삭였|중얼거렸|소리쳤|내밀었)';

// 글 한 줄(기록이든 물음이든)
function line(P, t, was) {
  const n = noTalk(t);
  if (was.held && (P.captivity || P.jail) && ROAM.test(n)) put('매인_몸이_떠돎', P, t);
  // 이름 없이 하는 일로만 불리는 이(살수)는 이름과 일이 같다. 뒤에 나온 살수는 딴 사람이라 세지 않는다
  for (const b of P.bonds || []) if (b.name && b.name.length >= 2 && t.includes(b.name)) {
    if (b.alive === false && b.name !== b.role && b.died < P.year && new RegExp(`(?<![가-힣])${b.name}(이|가|은|는) [^.]{0,30}${SAY}`).test(n) && !/꿈|생전|지난|옛|그때|그날|떠올|무덤|제사|위패|먼저 떠난/.test(n)) put('죽은_사람이_나옴', P, t);
    if (b.sex === 'f' && new RegExp(`(사형|사제|형님|사숙조) ${b.name}`).test(t) || b.sex === 'm' && new RegExp(`(사저|사매|누님|언니|사고) ${b.name}`).test(t)) put('호칭과_성별', P, t);
    const c = new Set([...t.matchAll(new RegExp(`(사형|사제|사저|사매|사숙|사고|사백|사조) ${b.name}`, 'g'))].map(m => m[1])); if (c.size > 1) put('두_호칭', P, t);
  }
  for (const q of t.match(/"[^"]*"/g) || []) if (/(하마|이구나|하구나|있구나|[가-힣]거라)[.!,"]/.test(q) && /(요|[^아]니다|시오)[.!?,"]/.test(q)) put('한_입에_두_말투', P, q);
}
function ask(P, v) {
  const a = plain(v.ask), t = plain(v.text), n = noTalk(t), ls = (v.options || []).map(lab), w = v.who || v.npc;
  if (P.captivity && P.captivity.kind === 'sold' && P.age > 17) put('다_커서도_매임', P, a);
  if (P.spouse && P.spouse.alive !== false && P.married && P.married < P.year && /정략혼|혼담|맞선|데릴사위|집에 들일 사위/.test(a) && !/벗의 혼담/.test(a) && !(w && has(w, '자식', '제자', '형제자매'))) put('혼인한_몸에_혼담', P, `${a}: ${t}`);
  if (/찾아온 날/.test(a) && w && w.apart === false && w.home === P.place) put('함께_사는데_찾아옴', P, `${a}: ${t}`);
  const mo = v.month || P.month;
  if (mo >= 6 && mo <= 8 && /눈이 (내리|내려|내렸|쌓|발목)|눈발|함박눈|한겨울(?!에도)|얼음이 얼/.test(n) || (mo === 12 || mo <= 2) && /매미|한여름|장맛비|땡볕|모내기/.test(n)) put('철이_어긋남', P, `${mo}월 ${a}: ${t}`);
  if (!P.member && !P.force && P.age >= 15 && !/파문|무공을 거두러|스승의 병|남의 장경각/.test(a)) for (const l of ls) if (/(내|우리) (사문|문파)|사문(을|에|의)|장문(께|인께)|사형제(에게|들에게|를)/.test(l) && !/떠난|나온|나왔|옛|버린|망한|(?:네|그|그대|당신) 사문|사문에서|{/.test(l)) put('사문_없는데_사문', P, `${a}: ${l}`);
  for (const r of ['아버지', '어머니']) { const l = (P.bonds || []).filter(b => has(b, r)); if (l.length && l.every(b => b.alive === false && b.died < P.year) && new RegExp(`(^|[.] )${r}(가|는) [^.]{0,24}${SAY}`).test(n)) put('없는_부모가_말함', P, `${a}: ${t}`); }
}

let total = 0;
for (let i = from; i < from + lives; i++) {
  const P = V2.create({ seed: 9100 + i * 7919, start: V2.START_IDS[i % 12] }); P.auto = false;
  const seen = new WeakSet(), g = LIFE.run(P), was = { held: false }, t0 = Date.now(); let r = g.next(), k = 0;
  const flush = () => { for (const c of (P.log || []).slice(-2).concat(P.card || [])) for (const l of (c && c.lines) || []) if (!seen.has(l)) { seen.add(l); if (l.cls !== 'pick') line(P, plain(l.t), was); } was.held = !!(P.captivity || P.jail); };
  while (!r.done && k++ < 30000 && Date.now() - t0 < 60000) {
    const v = r.value; let a = null; flush();
    if (v && v.talk) { const o = v.talk.opts; a = o ? Math.floor(P.R() * o.length) : null; }
    else if (v && v.ask && !v.input && Array.isArray(v.options)) { total++; line(P, plain(v.text), was); ask(P, v); a = LIFE.autoPick(P, v.options, P.R); if (!Number.isInteger(a)) a = 0; }
    r = g.next(a);
  }
  flush();
}
let bad = 0; console.log(`${lives}생 물음 ${total}개`);
for (const k of KEYS) { const l = hits[k]; if (l.length) bad++; console.log(`${l.length ? '✗' : '✓'} ${k.replace(/_/g, ' ')} ${l.length}번`); if (l.length || show) l.slice(0, show ? 14 : 4).forEach(x => console.log('    ' + x)); }
process.exitCode = bad ? 1 : 0;
