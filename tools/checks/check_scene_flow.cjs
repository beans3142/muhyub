// 사건 앞뒤와 선택지에 엔진이 덧붙이는 층이 장면을 깨지 않는지 실제 생에서 센다(docs/design/story/scene-craft.md 1절의 증상)
// node tools/checks/check_scene_flow.cjs [시작 번호=0] [몇 생=6] [show]
// 한 증상이라도 기준(물음 1,000개에 몇 번)을 넘으면 1로 끝난다. 한 생에 물음 300개까지만 보므로 여섯 생에 1분을 넘지 않는다. 나눠 돌리려면 시작 번호를 바꾼다(둘까지 동시에)
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), root = process.env.FLOW_ROOT || path.join(__dirname, '..', '..');
global.window = global;
for (const m of fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) vm.runInThisContext(fs.readFileSync(path.join(root, m[1]), 'utf8'), { filename: m[1] });
LIFE.init();
const from = +process.argv[2] || 0, lives = +process.argv[3] || 6, show = process.argv.includes('show'), PER_LIFE = 300;
const plain = s => String(s == null ? '' : s).replace(/<[^>]+>/g, ' ').replace(/⁠/g, '').replace(/\s+/g, ' ').trim();
const lab = o => plain(Array.isArray(o) ? o[0] : o && (o.t || o.n) || o), key = s => plain(s).replace(/[^가-힣]/g, '');
const sents = s => plain(s).match(/"[^"]*"|“[^”]*”|[^"“”.!?…]+[.!?…]*/g)?.map(x => x.trim()).filter(x => /[가-힣]/.test(x)) || [];

// 증상마다 기준: 물음 1,000개에 이만큼까지
const LIMIT = {
  같은_물음_되풀이: 1,   // 고른 다음에 새로 일어난 일 없이 같은 물음이 다시 나온다
  돌려쓰는_때움글: 0,    // 제목이 다른 사건들의 두 번째 물음에 같은 글이 되풀이된다
  괄호_덧말: 0,          // 선택지 앞에 마음이나 형세를 괄호로 단다
  기록_읊기: 0,          // 지난 사건의 제목이나 선택지 글을 읊는다
  어긋난_인사: 0,        // 다쳐 실려 온 사람, 함께 사는 사람, 이미 말하는 사람이 오랜만이라 인사한다
  이름_사이_경지: 0,     // 경지를 알리는 말이 역할이나 이름 앞에 낀다
  끝에_몰린_단서: 1,     // 물음 바로 앞이 살핀 것 두 줄 넘게로 끝난다
  같은_뜻의_길: 2,       // 엔진이 얹은 길이 이미 선 길과 뜻이 같다
  글에_없는_사람: 1,     // 엔진이 얹은 길이 글에 안 나온 사람을 가리킨다
  고르기_전_내_말: 0,     // 내가 고르지 않은 말이 「내가 물었다. "…"」로 물음 글에 이미 들어 있다
  괄호_지문: 0,          // 따옴표 앞에 「(나를 보자마자)」 같은 괄호 지문이 붙는다
  너무_많이_누름: 0,     // 한 사건에 열 번 넘게 누른다(목록·계획 화면은 빼고, 그 안의 싸움은 넣는다)
};
const hits = Object.fromEntries(Object.keys(LIMIT).map(k => [k, []])), second = new Map();
let total = 0, top = 0;

// 살핀 것으로 쓰인 글(사건 자료의 단서와 낌새)
const clues = new Set(); const addClue = s => { for (const x of sents(s)) if (key(x).length >= 8) clues.add(key(x)); };
for (const t of LIFE.TPL) for (const f of t.facts || []) if (f && f.lv) f.lv.forEach(addClue);
for (const v of Object.values(global.FORESIGHT || {})) for (const l of [].concat(v && v.r || [], v && v.tw || [])) addClue(l);
// 사건 자료에 처음부터 적힌 길. 여기 없는 길이 엔진이 얹은 길이다
const own = new Set(), names = new Set();
for (const t of LIFE.TPL) { if (t.n && t.n.length >= 3) names.add(t.n); for (const c of [].concat(t.ch || [], ...(t.variants || []).map(v => v.ch || []))) if (c && c.t) own.add(key(c.t.replace(/\{[^}]*\}/g, ''))); }
const added = l => !own.has(key(l)), hurt = /실려|업혀|들것|부축|피투성|신음/, REALM = '(?:범인|삼류|이류|일류|절정|초절정|화경|현경|생사경)';
// 두 길의 뜻이 같은가: 엔진(engine/cultivation/repertoire.js RP.same)의 잣대를 그대로 쓰면 늘 0이 나오므로 따로 잰다. 알맹이 낱말이 셋 중 둘 겹치거나, 절반이 겹치고 끝말이 같거나, 같은 갈래의 일이면 같다
const KIND = [/(끝까지|말없이|가만히|잠자코).{0,12}(듣|들어)/, /흘려듣|못 들은 척|적어만 두/, /거절한|사양한|마다한/, /^(말없이 |그냥 |조용히 )?(지나친|못 본 척)/, /(사정|까닭|속사정)(을|부터)? .{0,8}묻는/];
// 엔진·자료의 물음 글 속 내 말. 「내가 문을 열자 노인이 물었다.」는 노인의 말이라 뺀다
const MINE = /^(그래서 |그러자 |결국 |잠시 뒤 |마침내 )?(내가|나는|나도)\s.*[.…]$/, OTHERS = /[가-힣]+ ?(자|니|는데|더니|며|고|전에|까지|사이|동안|순간),? [^.]*[가-힣](이|가|은|는) [^.]*(말|물|답|외치|외쳤|소리|웃|중얼|속삭|덧붙|이었|막|붙잡|잡아|불러|불렀|나왔|손뼉|혀를|끄덕|저었|돌아보|흔들|멈추|멈췄|노려|가슴을 쳤|굳었|숨)/, QUIET = /혼잣말|속으로|생각했다/;
const commons = new Set(); for (const t of LIFE.TPL) for (const c of [].concat(t.ch || [], ...(t.variants || []).map(v => v.ch || []))) if (c && c.t) for (const w of plain(c.t).split(' ')) { const x = w.replace(/(을|를|이|가|은|는|의|과|와|도)$/, ''); if (x.length === 2) commons.add(x); } // 「진위를 묻는다」의 진위는 사람 이름이 아니다
const words = l => new Set(plain(l).replace(/^◆ ?/, '').replace(/[^가-힣 ]/g, ' ').split(/\s+/).filter(w => w.length >= 2 && !/^(한다|준다|먼저|그대로|조용히|하고|있는|없는|내가|나는|함께|본다|달라고|몰래|초식을|펼친다)$/.test(w)).map(w => w.slice(0, 2)));
const same = (a, b) => { if (key(a) === key(b) || KIND.some(re => re.test(a) && re.test(b))) return true; const A = words(a), B = words(b); let n = 0; for (const w of A) if (B.has(w)) n++; const end = l => plain(l).split(' ').pop(), r = n / Math.min(A.size, B.size); return n >= 2 && (r >= 0.67 || (r >= 0.5 && end(a) === end(b))); };

function look(P, v, prev) {
  const ask = plain(v.ask), text = plain(v.text), ls = v.options.map(lab), menu = ls.some(l => /…$|^←/.test(l)), fight = /내 숨|앞을 막았다|마주 섰다/.test(text) || /난전|결단|전쟁|겨룸|비무/.test(ask);
  const put = (k, what) => hits[k].push(`[${P.age}] ${ask}: ${what}`);
  const tail = plain(ask).replace(/^.*· /, ''), tpl = P._tplName && P._tplName.replace(/^.*· /, '') === tail;
  if (prev && prev.ask === ask && !menu && !fight && !prev.fight && !v._tt && prev.year === P.year && prev.ls.filter(l => ls.includes(l)).length >= 2 && ask !== '이번 달 할 일') { // 달마다 새로 서는 일정판은 같은 물음이 아니다
    const fresh = sents(text).filter(x => !key(prev.text).includes(key(x))).map(key).join(''); if (fresh.length < 18) // 새로 알게 된 것이 없는 한 줄로 같은 길을 다시 내민다
      put('같은_물음_되풀이', `「${prev.pick}」 다음에 「${text.slice(0, 60)}」`);
    const k = key(text); if (k.length >= 6) (second.get(k) || second.set(k, new Set()).get(k)).add(ask.replace(/^.* · /, '')); // 「아무개 · 나눈 이야기」는 사람이 달라도 한 사건
  }
  for (const l of ls) if (/^\((?!\d)[^)]{1,24}\)\s*\S/.test(l)) put('괄호_덧말', l);
  const old = [...text.matchAll(/「([^」]+)」/g)].map(m => m[1]).filter(t => names.has(t));
  if (/쪽을 (골랐|택했)/.test(text) && !/갈림길/.test(text) || /때 「/.test(text) || (old.length && /때|생긴 실마리/.test(text.split(old[0])[1].slice(0, 12)))) put('기록_읊기', text.slice(0, 90));
  if (/만이구려|만이구나|만입니다|오랜만/.test(text)) { const w = v.npc || v.who, home = w && ((w.rels || []).some(r => /^(배우자|아내|남편)$/.test(r)) || w === P.spouse); if (hurt.test(text) || home) put('어긋난_인사', text.slice(0, 110)); }
  const tok = text.match(/"[^"]*"|“[^”]*”|[^"“”]+/g) || [];
  tok.forEach((t, i) => { if (v.drawn || v.keepTalk && ls.length < 2 || /^["“]/.test(t) || !/^["“]/.test(tok[i + 1] || '')) return; const x = (t.split(/(?<=[.!?…])\s+/).filter(y => y.trim()).pop() || '').trim(); if (MINE.test(x) && !OTHERS.test(x) && !QUIET.test(x) && !(i === 0 && t.trim() === x && prev && prev.ask === ask)) put('고르기_전_내_말', `${x} ${tok[i + 1]}`.slice(0, 120)); }); // 고른 말을 옮기며 시작하는 다음 물음은 괜찮다
  if (/data-by="나"/.test(String(v.text)) && !v._after && !v.drawn && !(v.keepTalk && ls.length < 2) /* 고른 뒤에 이어지는 한 줄짜리 넘김(「자세를 잡는다」)은 고르기 전이 아니다 */) put('고르기_전_내_말', text.slice(0, 110));
  const cue = text.match(/\([가-힣 ]{2,18}\) ?["“]/); if (cue) put('괄호_지문', cue[0]);
  const m = text.replace(/"[^"]*"/g, ' ').match(new RegExp(`(내공이 얕아 보이는|기척이 묘한|가늠이 되지 않는|${REALM}(?:으로|로) 보이는) [가-힣]{2,}`)); if (m) put('이름_사이_경지', m[0]);
  if (!fight) { const ss = sents(text); let n = 0; while (n < ss.length && clues.has(key(ss[ss.length - 1 - n]))) n++; if (n >= 2 && ss.length > n + 1) put('끝에_몰린_단서', ss.slice(-n - 1).join(' ').slice(0, 160)); }
  if (tpl && !menu) for (let i = 0; i < ls.length; i++) {
    for (let j = 0; j < i; j++) if ((added(ls[i]) || added(ls[j])) && !/^["“]/.test(ls[i]) && !/^["“]/.test(ls[j]) && same(ls[i], ls[j])) put('같은_뜻의_길', `${ls[j]} / ${ls[i]}`);
    if (added(ls[i])) { const who = (P.bonds || []).find(b => b && b.name && !commons.has(b.name) && b !== v.npc && b !== v.who && new RegExp(`(^|[ "“])${b.name}(이|가|은|는|을|를|의|과|와|도|에게|께|한테|부터|이나|나)?(?=[ ,.]|$)`).test(ls[i]) && !(b.name.length < 3 && !new RegExp(`${b.name}(이|가|은|는|을|를|의|과|와|도|에게|께|한테)`).test(ls[i])) && !text.includes(b.name)); if (who && !(prev && prev.text.includes(who.name))) put('글에_없는_사람', ls[i]); }
  }
  return { ask, text: prev && prev.ask === ask && prev.year === P.year ? `${prev.text} ${text}` : text, ls, fight, year: P.year };
}

const t0 = Date.now();
for (let i = from; i < from + lives; i++) {
  const P = V2.create({ seed: 9100 + i * 7919, start: V2.START_IDS[i % 12] }); P.auto = false;
  const g = LIFE.run(P); let r = g.next(), n = 0, prev = null, k = 0, press = { k: '', n: 0 };
  while (!r.done && n < PER_LIFE && k++ < 4000) {
    const v = r.value; let a = null;
    if (v && v.talk) { const o = v.talk.opts; a = o ? Math.floor(P.R() * o.length) : null; prev = null; }
    else if (v && v.ask && !v.input && Array.isArray(v.options)) { a = LIFE.autoPick(P, v.options, P.R); if (!Number.isInteger(a)) a = 0; if (!v.notice) { n++; const now = look(P, v, prev); now.pick = lab(v.options[a]); prev = now;
      if (!/^(앞으로 몇 해|이번 달 할 일)/.test(now.ask) && !v.options.some(o => /…$|^←/.test(lab(o)))) { const key = `${P.year}|${P.month}|${now.ask.split(' · ')[0]}`; if (now.fight && press.n && key.split('|', 2).join() === press.k.split('|', 2).join() || key === press.k) press.n++; else press = { k: key, n: 1 }; if (press.n === 11) hits.너무_많이_누름.push(`[${P.age}] ${press.k.split('|')[2]}: 열한 번째 「${now.ask}」`); top = Math.max(top, press.n); } } }
    r = g.next(a);
  }
  total += n;
}
for (const [k, s] of second) if (s.size >= 3) hits.돌려쓰는_때움글.push(`${[...s].slice(0, 4).join(', ')}: ${k.slice(0, 40)}`);

let bad = 0;
console.log(`${lives}생 물음 ${total}개, ${((Date.now() - t0) / 1000).toFixed(0)}초, 한 사건에 누른 횟수 많아야 ${top}번`);
for (const [k, max] of Object.entries(LIMIT)) {
  const n = hits[k].length, per = n * 1000 / Math.max(1, total), over = max ? per > max : n > 0; if (over) bad++;
  console.log(`${over ? '✗' : '✓'} ${k.replace(/_/g, ' ')} ${n}번(천에 ${per.toFixed(1)}, 기준 ${max})`);
  if (over || show) for (const h of [...new Set(hits[k])].slice(0, show ? 40 : 4)) console.log(`    ${h}`);
}
process.exit(bad ? 1 : 0);
