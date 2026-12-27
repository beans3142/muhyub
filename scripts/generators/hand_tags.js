// 선택지 손 꼬리표 만들기(2026-12-21 판세 게이트 3단계). 실행: node scripts/generators/hand_tags.js [--write] [--dump 손]
// 사건 틀(LIFE.TPL)의 선택지마다 「손」을 매긴다. 글(동사)을 먼저 보고, 판정 갈래·효과는 글로 못 가를 때만 본다.
// 손: 칼 · 모질게 · 죽임 · 챙김 · 베풂 · 말 · 꾀 · 살핌 · 돌봄 · 윗선 · 물러남 · 받아들임
// --write: src/data/dialogue/handtags.js에 쓴다(손으로 고친 줄은 src/data/events/handtags_fix.js가 이긴다). 못 가른 길은 적지 않는다(게이트가 저마다 하나로 본다)
const fs = require('node:fs'), path = require('node:path');
global.window = global;
const root = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(root, 'scripts', 'lib', 'base_scripts.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) if (/^src\/(data|engine)\//.test(m[1]) && !/handtags/.test(m[1])) require(path.join(root, m[1]));
LIFE.init();
const RULES = [
  ['죽임', /숨통|목을 벤|목을 친|죽인다|죽여|끝장을 낸|베어 버린|없애 버린|묻어 버린|입을 영원히/],
  ['물러남', /^(?:그냥 |조용히 |말없이 )?(?:물러난다|물러선다|피한다|지나친다|돌아선다|자리를 뜬다|거절한다|사양한다|모른 척|외면한다|돌려보낸다|손을 뗀다|관여하지 않는다|응하지 않는다|그만둔다|흘려듣는다|못 본 척|내버려 둔다|그대로 둔다|하던 대로|미룬다)|물러나|피해 간|달아난|몸을 뺀|빠져나|숨는다|숨어|정중히 거절|단호히 거절|거절하고|사양하고|선을 긋|답을 미룬|다음으로 미룬|발을 뺀/],
  ['윗선', /아뢴|알린다|고한다|신고|관아에 넘|관아에 알|사문에 맡|사문에 알|장로께|장로에게|어른께|위에 보고|맡긴다$|일러바|문초를 청|맹에 알/],
  ['모질게', /협박|겁을 준|빼앗|윽박|짓밟|으름장|본보기|혼쭐|패 준|두들겨|기세만으로|제압|무릎 꿇|꿇린|손목을|팔을 꺾|위협|몰아낸|쫓아낸|내쫓|불태|부순다|가로챈|털어 간|약탈|판을 엎/],
  ['칼', /칼을 뽑|칼을 든|맞선다|맞서|덤빈|덤벼|싸운다|겨룬다|붙는다|막아선|베고|친다$|공격|기습|습격|매복|사생결단|일전|결투|비무답게|받아친|쳐들어|토벌/],
  ['베풂', /쥐여 주|값을 대신|대신 치러|대신 갚|내준다|내어 준|나눠 준|나누어 준|빌려준|베푼|보탠다|건넨다|선물|밥을 사|밥상|술을 산|돈을 댄|후원|살림을 보|돌려준다|돌려주고/],
  ['챙김', /챙긴|몫을|값을 부|값을 다|값을 올|흥정|판다$|팔아|팔고|사 둔다|사들|받는다$|받아 챙|은자를 받|거래|수수료|품삯|이문|가져간|가진다|차지|손에 넣|훔친|슬쩍 챙|돈을 받/],
  ['꾀', /꾀|속여|속인|떠본|슬쩍|몰래|엿듣|뒤를 밟|미행|거짓|둘러댄|핑계|함정|미끼|이간|역이용|흘려 둔|소문을 낸|입을 막|엉뚱한 이야기|변장|위장|모르는 척 따라/],
  ['살핌', /살핀다|살펴|알아본|캐묻|캔다$|조사|뒤진다|찾는다|찾아본|읽는다|짚는다|짚어|따져 본|헤아린|지켜본|지켜보|기다려 본|확인|짚어 본|훑어|들여다/],
  ['돌봄', /돌본|간호|치료|약을 지어|상처를 싸|곁을 지|곁에 있|위로|달래 재|가르친|가르쳐|업고|부축|품에 안|안아 준|재운|먹인다|씻긴|챙겨 먹|업어/],
  ['말', /달랜|타이른|설득|말로|사정을 묻|물어본|묻는다|따진다|따져 묻|부탁|청한다|청해|까닭부터|중재|화해|사과|용서를 빈|꾸짖|타일|권한|말한다|이야기를|털어놓|밝힌다|호소|약조|다짐|맹세/],
  ['받아들임', /받아들|응한다|응하고|따른다|수락|맡는다|맡고|돕는다|도와|들어준|나선다|반긴다|어울려|함께 간다|함께 한다|같이 간다|손을 잡|들어간다|입문|간다$|한다$/],
];
function handOfText(t) { t = String(t || ''); for (const [h, re] of RULES) if (re.test(t)) return h; return null; }
function handOf(c) {
  const t = String(c.t || ''); let h = handOfText(t);
  if (h) return h;
  const k = String(c.c || ''), fx = [].concat(c.ok || [], c.bad || []).join(' ');
  if (k === '싸움' || c.fight) return /st:kill/.test(fx) ? '죽임' : '칼';
  if (/st:kill/.test(fx)) return '죽임';
  if (/의술|약초/.test(k)) return '돌봄';
  if (/설득|언변|풍모|성품/.test(k)) return '말';
  if (/지략|속임|손재주|잠입/.test(k)) return '꾀';
  if (/간파|수읽기|학식|감각|눈치/.test(k)) return '살핌';
  return null;
}
const out = {}, cnt = {}, none = [], DUMP = (process.argv[process.argv.indexOf('--dump') + 1] || ''), dumpL = [];
let total = 0;
for (const t of LIFE.TPL) for (let i = 0; i < (t.ch || []).length; i++) {
  const c = t.ch[i]; total++;
  const h = handOf(c); cnt[h || '없음'] = (cnt[h || '없음'] || 0) + 1;
  if (h) out[`${t.id}#${i}`] = h; else none.push(`${t.id}#${i}\t${t.n}\t${c.t}\t${c.c || ''}`);
  if (process.argv.includes('--dump') && (h || '없음') === DUMP && dumpL.length < 4000) dumpL.push(`${t.id}#${i}\t${t.n}\t${c.t}`);
}
// 같은 틀 안에서 같은 손이 둘 이상인 틀
let dupT = 0; const dupEx = [];
for (const t of LIFE.TPL) { const hs = (t.ch || []).map((c, i) => out[`${t.id}#${i}`]).filter(Boolean); const d = hs.length - new Set(hs).size; if (d > 0) { dupT++; if (dupEx.length < 40) dupEx.push(`${t.id}\t${t.n}\t` + t.ch.map((c, i) => `${c.t}[${out[`${t.id}#${i}`] || '-'}]`).join(' / ')); } }
console.log(`선택지 ${total} · 손을 가른 것 ${total - none.length} (${Math.round(100 * (total - none.length) / total)}%) · 같은 손이 둘 이상인 틀 ${dupT}/${LIFE.TPL.length}`);
console.log(Object.entries(cnt).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(' · '));
if (process.argv.includes('--dupes')) dupEx.forEach(x => console.log(x));
if (process.argv.includes('--none')) none.forEach(x => console.log(x));
if (process.argv.includes('--dump')) dumpL.forEach(x => console.log(x));
if (process.argv.includes('--write')) {
  const body = Object.entries(out).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`).join(',\n');
  fs.writeFileSync(path.join(root, 'src/data/dialogue/handtags.js'), `// 선택지 손 꼬리표(scripts/generators/hand_tags.js가 만든다. 손으로 고칠 것은 src/data/events/handtags_fix.js에)\n// 열쇠: 사건 틀 id#선택지 순번\nwindow.HAND_TAGS = {\n${body}\n};\n`);
  console.log('src/data/dialogue/handtags.js 씀');
}
