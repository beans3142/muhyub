// 주고받는 일상 대화(data/say/chat_*.js, engine/relationships/npcchat.js)를 검사한다(docs/design/story/npc-voice.md)
// node tools/checks/check_npc_chat.cjs [시작 번호=0] [몇 생=0] [show=말씨: 그 말씨로 바꾼 글을 모두 찍는다]
// 생을 돌리지 않으면 글만 본다. 말씨마다 모든 편을 바꾸어 못 바꾸는 줄, 남은 빈칸, 숫자, 없던 물건, 끊긴 갈래를 센다. 하나라도 나오면 1로 끝난다
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), root = path.join(__dirname, '..', '..');
global.window = global;
for (const m of fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) vm.runInThisContext(fs.readFileSync(path.join(root, m[1]), 'utf8'), { filename: m[1] });
LIFE.init();
// 넷까지 늘린 대답(v4/chatmore.js)도 함께 본다. 없는 편, 물음마다 할 말의 후보가 셋은 되는가(화면에는 셋까지와 「그만 이야기한다」가 선다. 2027-01-01 사용자), 말씨로 못 바꿔 빠지는 길
if (!process.argv.includes('v2')) for (const f of ['v4/chatmore.js', 'v4/more/chat.js']) vm.runInThisContext(fs.readFileSync(path.join(root, f), 'utf8'), { filename: f });
const { NV, CHAT: CH, LEV, NR } = LIFE; NV.strict = true;
const nums = process.argv.slice(2).filter(a => /^\d+$/.test(a)), from = +nums[0] || 0, lives = +nums[1] || 0, show = (process.argv.find(a => /^show=/.test(a)) || '').slice(5);
const plain = s => String(s == null ? '' : s).replace(/<[^>]+>/g, '').replace(/⁠/g, '');
const LN = {}, bad = {}, put = (k, s) => (bad[k] = bad[k] || []).push(s), all = CH.parse(), by = {};
if (CH.MORE) for (const k in CH.MORE) if (!all.some(u => u.id === k)) put('없는 편의 덧길', k);
const P0 = V2.create({ seed: 9100, start: V2.START_IDS[0] }); P0.age = 30;
for (const u of all) {
  for (const { h, c } of u.hs) { for (const x of h.결 || ['모두']) by[x] = (by[x] || 0) + 1; for (const t of c) { const k = t.replace(/^!/, ''); if (!NV.COND[k] && !/^(나이|그나이|경지|해):\d+(-\d+)?$/.test(k) && !(/^난:/.test(k) && k.slice(2).split('/').every(x => (window.TOWN_SIT || {})[x])) && !/^뒤:/.test(k)) put('모르는 조건', u.id + ' ' + t); const m = k.match(/^뒤:([^/]+)(?:\/(.+))?$/); if (m) { const v = all.find(x => x.id === m[1]); if (!v) put('없는 앞이야기', u.id + ' ' + k); else for (const b of (m[2] || '').split('/').filter(Boolean)) if (!v.body.includes('# ' + b)) put('없는 앞이야기', u.id + ' ' + k); } } }
  const txt = u.t + ' ' + u.body.filter(l => l[0] !== '~').join(' '); if (/[0-9]/.test(txt)) put('숫자', u.id); if (/담배|감자|고구마|고추|옥수수|땅콩/.test(txt)) put('없던 물건', u.id);
  for (const l of u.body) { const m = l.match(/^그[^:]*:\s*(.{8,})$/); if (m) { if (LN[m[1]]) put('같은 대사', u.id + ' ' + m[1]); LN[m[1]] = 1; } }
  for (const { h } of u.hs) if (h.곳 && !fs.existsSync(path.join(root, 'art/bg', h.곳[0] + '.webp'))) put('없는 배경', u.id + ' ' + h.곳[0]);
  const labels = u.body.filter(l => l[0] === '#').map(l => l.slice(1).trim()), gos = u.body.filter(l => l[0] === '*' || l.startsWith('->')).map(l => l.slice(l.lastIndexOf('->') + 2).trim());
  for (const g of gos) if (g !== '끝' && !labels.includes(g)) put('끊긴 갈래', u.id + ' ' + g); for (const l of labels) if (!gos.includes(l)) put('닿지 않는 갈래', u.id + ' ' + l);
  for (const [i, l] of u.body.entries()) if (l[0] === '#' && i && u.body[i - 1][0] === '~') put('다음 갈래로 흘러듦', u.id + ' ' + l);
  if (u.body.some(l => /^나[:(]/.test(l))) put('고르지 않은 내 말', u.id);
  const master = u.hs[0].h.말 === '라';
  for (const reg of master ? ['haera'] : ['hae', 'haera', 'haeyo', 'hapsyo']) for (const me of master ? ['hapsyo'] : reg === 'hae' ? ['hae', 'haeyo', 'hapsyo', 'hao'] : ['hae', 'haera']) {
    const n = { name: '왕오', age: 40, sex: 'm', rels: ['벗'], role: '상인' }, pol = r => /yo$/.test(r), c = { P: P0, n, sai: '벗', sp: [0, 0], mem: [], gap: 0, bond: 50, mo: 5, 결: '다정', rel: { reg, you: reg === 'hao' ? '그쪽' : '너', humble: pol(reg), hon: pol(reg) }, me: { reg: me, you: me === 'hao' ? '그쪽' : '너', humble: pol(me), hon: pol(me) } };
    const play = CH.render(c, u, u.hs[0]); if (!play) { put('못 바꾸는 말씨', `${u.id} ${reg}/${me} ${CH.why}`); continue; }
    if (CH.MORE) { for (const x of CH.lost || []) put('빠지는 덧길', `${u.id} ${reg}/${me} ${x}`); CH.lost = []; for (const g of play.match(/(?:^\*.*\n)+/gm) || []) { const k = g.trim().split('\n').length; if (k < 3) put('할 말이 셋이 안 되는 물음', `${u.id} ${k}`); } for (const g of play.match(/\{[a-z]+:(이|은|을|과)\}/g) || []) put('못 읽는 조사', `${u.id} ${g}`); }
    try { LEV.parse({ id: u.id, play }); } catch (e) { put('대본 모양', u.id + ' ' + e.message); }
    if (/yo$/.test(reg)) for (const m of play.matchAll(/^왕오[^:]*: (.+)$/gm)) { const x = m[1].match(/[^.!?…]*(?:[었았했겠렸졌됐있없]어|쉬어|안 돼|어떡해|거야|이야|[하먹]자|냐|줄게|다고|뭐입니까)[.!?]/); if (x) put('반말이 샘', `${u.id} ${reg} ${x[0]}`); } // 높이는 말 사이에 해체가 남은 줄
    if (/[|]|undefined|null|NaN|습니까요|네요이|는이요/.test(play)) put('남은 빈칸', u.id + ' ' + reg);
    for (const m of play.matchAll(/\{([a-z]+)(?::([가-힣]+))?\}/g)) if (!['who', 'whom', 'dead', 'side', 'pal'].includes(m[1])) put('남은 빈칸', u.id + ' ' + m[0]);
    if (show === reg + (process.argv.includes('me=' + me) || !process.argv.some(a => /^me=/.test(a)) ? '' : '!')) console.log(`\n== ${u.id} (${reg}, 나 ${me})\n` + play);
  }
}
console.log(`대화 ${all.length}편. 결마다`, JSON.stringify(by));
const tot = { chats: 0, years: 0 }, regs = {}, SPR = (P, n) => LIFE.SP.relMe(P, n).reg;
for (let i = from; i < from + lives; i++) {
  const P = V2.create({ seed: 9100 + i * 7919, start: V2.START_IDS[i % V2.START_IDS.length] }); P.auto = true; const l = [];
  CH.log = (p, n, f, k) => { l.push({ a: P.age, id: f.u.id, n: n.name, 결: f.c.결, sai: f.c.sai, k }); const rk = f.c.rel.reg + '/' + (f.c.me ? f.c.me.reg : SPR(P, n)); regs[rk] = (regs[rk] || 0) + 1; if (n.alive === false) put('죽은 사람', f.u.id); const b = CH.place(p, f.c, f.hd.h); if (b && !fs.existsSync(path.join(root, 'art/bg', b + '.webp'))) put('없는 배경', f.u.id + ' ' + b); };
  const g = LIFE.run(P); let r = g.next(), k = 0; const t0 = Date.now();
  while (!r.done && k++ < 15000 && Date.now() - t0 < 40000) { const o = r.value && r.value.options; r = g.next(o ? LIFE.autoPick(P, o, P.R) : null); }
  if (new Set(l.map(x => x.id)).size !== l.length) put('한 생에 되풀이', i + '번');
  tot.chats += l.length; tot.years += P.age; console.log(`${i}번 산 나이 ${P.age} 대화 ${l.length}: ` + l.map(x => `${x.a}${x.n}(${x.결} ${x.sai}) ${x.id}/${x.k}`).join(', '));
}
if (lives) console.log(`한 해에 ${(tot.chats / tot.years).toFixed(2)}편. 말씨(그 사람/나)`, JSON.stringify(regs));
let n = 0; for (const [k, l] of Object.entries(bad)) { n += l.length; console.log(`✗ ${k} ${l.length}`); l.slice(0, 60).forEach(x => console.log('   ' + x)); }
console.log(n ? '실패' : '✓ 모두 0'); process.exit(n ? 1 : 0);
