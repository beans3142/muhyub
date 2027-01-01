#!/usr/bin/env node
// 지도 화면(v4)의 선택지와 성정(2026-12-31 사용자: 성정이 먼저이고 수를 채우려는 억지 길은 어색하다. 2027-01-01: 무조건 넷을 띄우지 않는다. 대화의 마지막 칸은 「그만 이야기한다」). 설계 docs/design/systems/heart.md
// 여러 생을 걸리며 본다: 멈추지 않는가, 여덟을 넘거나 같은 글이 둘 서지 않는가, 보탠 길을 고르면 결과 글이 남는가, 채우지 못한 글자가 없는가
// 일상 대화는 할 말 셋까지와 「그만 이야기한다」로 서고, 그만두어도 생이 이어지는가. 넷이 안 되는 물음의 수는 참고로만 보인다
// 성정: 출신과 고른 길을 따라 갈리는가, 어릴 때 더 크게 움직이는가, 특성이 폭을 바꾸는가, 같은 물음에 성정마다 다른 길이 서는가
// 쓰는 법: node tools/checks/check_v4even.cjs [--from=0 --to=16 --sec=45]
'use strict';
const fs = require('fs'), vm = require('vm'), path = require('path'), root = path.resolve(__dirname, '../..'), G = globalThis; G.window = G;
const arg = (k, d) => { const m = process.argv.find(a => a.startsWith(`--${k}=`)); return m ? +m.split('=')[1] : d; }, from = arg('from', 0), to = arg('to', 16), sec = arg('sec', 45);
{ let z = from * 7919 + 11; Math.random = () => { z = (Math.imul(z, 1664525) + 1013904223) >>> 0; return z / 4294967296; }; }
const run = f => vm.runInThisContext(fs.readFileSync(path.join(root, f), 'utf8'), { filename: f });
for (const m of fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) run(m[1]);
const LIFE = G.LIFE; LIFE.init(); LIFE.POOL.MAX = 6; LIFE.POOL.SAME = 1; G.V4 = { town: { shops: [1, 2, 3, 4] } };
for (const f of ['later', 'more', 'heart_book', 'heart', 'known', 'four', 'four_asks', 'four_me', 'four_mix', 'four_name', 'mourn', 'nest', 'garb', 'hands', 'fauna_draw', 'fauna_more', 'fauna', 'hunt']) run(`v4/${f}.js`);
for (const m of fs.readFileSync(path.join(root, 'v4/index.html'), 'utf8').matchAll(/'(v4\/(?:more|chatmore|scenes?)(?:\/\w+)?\.js)'/g)) run(m[1]);
const plain = t => String(t == null ? '' : t).replace(/<[^>]+>/g, ''), lab = o => plain(Array.isArray(o) ? o[0] : o), O = LIFE.POOL;
const shown = (P, q, l) => l, free = q => LIFE.FOUR.free(q);
const bad = new Map(), few = new Map(), hits = { 물음: 0, 섞: 0, 나: 0, 이름: 0 }, count = {}, t0 = Date.now(), ST = ['jeong', 'shaolin', 'namgung', 'tang', 'sa', 'nokrim', 'river', 'ma', 'bingung', 'guan', 'il', 'village']; let lives = 0, chats = 0;
const see = (P, q, l, ask) => { const v = shown(P, q, l), n = v.length; count[n] = (count[n] || 0) + 1; if (n < 4 && !(q.options && free(q) || q.sys && !q.fork)) { const k = `${plain(ask).slice(0, 24)}: ${v.map(o => lab(o).slice(0, 26)).join(' / ')}`; few.set(k, (few.get(k) || 0) + 1); } const t = v.map(lab); if (n > 8) bad.set(`여덟을 넘음: ${t.join(' / ')}`, 1); if (new Set(t).size < n && !free(q)) bad.set(`같은 글이 둘: ${t.join(' / ')}`, 1); for (const x of t) if (/\{|undefined|\bnull\b/.test(x)) bad.set(`덜 채운 글: ${x}`, 1); return v; };
// 보탠 길을 그대로 집어낸다
let added = []; { const w0 = LIFE.FOUR.ways; LIFE.FOUR.ways = function () { return added = w0.apply(this, arguments); }; }
const from9 = y => LIFE.FOUR.MIX.includes(y.w) ? '섞' : LIFE.FOUR.ME.includes(y.w) ? '나' : LIFE.FOUR.NAME.includes(y.w) ? '이름' : '물음';
for (let s = from; s < to && Date.now() - t0 < sec * 1000; s++) {
  const P = G.V2.create({ seed: s * 31 + 7, start: ST[s % 12] }); P.walks = 1; P.auto = false; const g = LIFE.run(P); let r, k = 0, want = null; lives++;
  try { r = g.next(); while (!r.done && P.alive && k++ < 60000 && Date.now() - t0 < sec * 1000) {
    const v = r.value; let a = null;
    if (want) { const said = P.log.slice(-3).flatMap(c => c.lines || []).concat(P._sayLater || []).map(x => plain(x.t)).join(' ').replace(/[^가-힣]/g, ''); if (P.alive && !want.w.go && !want.r.concat(want.no || []).filter(Boolean).some(t => { const q = plain(t).replace(/[^가-힣]/g, ''); return said.includes(q.slice(0, 9)) || said.includes(q.slice(-9)); /* 통성명 전인 사람의 이름은 「노파」처럼 가려져 나온다. 그래서 첫머리나 끝머리 하나가 맞으면 된다 */ })) bad.set(`결과 글이 없음: ${want.t}`, 1); hits[from9(want)]++; want = null; }
    const l = v && (v.talk ? v.talk.opts : v.options), q = v && v.talk ? { who: v.talk.npc, ask: '' } : v;
    if (v.talk && /^chat_/.test(v.talk.ev || '') && l && l.length) { chats++; if (l.length > 4 || l[l.length - 1] !== '그만 이야기한다') bad.set(`대화의 끝맺음이 없음: ${v.talk.title}: ${l.join(' / ')}`, 1); }
    if (l && l.length) { see(P, q, l, v.talk ? v.talk.title : v.ask); const x = added.filter(y => l.some(o => lab(o) === y.t)); added = [];
      if (x.length && Math.random() < .5) { want = x[Math.floor(Math.random() * x.length)]; a = l.findIndex(o => lab(o) === want.t); } else a = v.talk || Math.random() < .5 ? Math.floor(Math.random() * l.length) : LIFE.autoPick(P, l, Math.random); }
    r = g.next(a);
  } } catch (e) { bad.set(`멈춤(${ST[s % 12]} ${s}): ${e.message} ${String(e.stack).split('\n')[1]}`, 1); }
}
// ---------- 성정 ----------
const H = LIFE.HEART, man = (st, seed) => { const P = G.V2.create({ seed, start: st }); P.walks = 1; return P; }, is = (ok, t) => { if (!ok) bad.set(`성정: ${t}`, 1); };
{ // 같은 길을 골라도 어릴 때 더 크게 움직이고, 늘 한쪽만 고르면 뚜렷해진다
  const move = (age, trait) => { const P = man('jeong', 5); P.traits = trait ? [{ n: trait }] : []; P.year += age - P.age; P.age = age; for (const k of H.KEYS) H.of(P).v[k] = 20; H.pick(P, '', null, { greed: 4 }); return H.v(P, 'greed') - 20; };
  is(move(8) > move(17) && move(17) > move(35) && move(35) > 0, `나이에 따라 움직이는 폭 ${[8, 17, 35].map(a => move(a).toFixed(1))}`);
  is(move(9, '잘 물드는 아이') !== move(9, '제 뜻이 먼저인 아이'), '특성이 폭을 바꾸지 않는다');
  const P = man('jeong', 7); P.age = 9; for (let k = 0; k < 40; k++) H.pick(P, '', null, { kill: 4 }); is(H.v(P, 'kill') > 60, `늘 모진 길만 골라도 ${H.v(P, 'kill').toFixed(0)}`); }
{ // 고을과 가르침: 정파는 의협, 마교는 믿음, 사파와 녹림은 제 이득이 가장 높다
  const mean = (st, k) => { let a = 0; for (let s = 0; s < 14; s++) { const P = man(st, s * 53 + 3); LIFE.run(P).next(); P.bonds = []; for (let y = 0; y < 15; y++) { P.age++; P.year++; H.year(P); } a += H.v(P, k); } return a / 14; }, tab = {}; for (const st of ['jeong', 'ma', 'sa']) tab[st] = Object.fromEntries(['just', 'zeal', 'greed'].map(k => [k, Math.round(mean(st, k))]));
  console.log('열여섯 살의 성정(곁의 사람 없이)', JSON.stringify(tab)); is(tab.jeong.just > tab.ma.just && tab.jeong.just > tab.sa.just, '정파의 의협'); is(tab.ma.zeal > tab.jeong.zeal && tab.ma.zeal > tab.sa.zeal, '마교의 믿음'); is(tab.sa.greed > tab.jeong.greed && tab.sa.greed > tab.ma.greed, '사파의 사욕'); }
{ // 같은 물음, 다른 성정
  const ask = (age, v) => { const P = man('jeong', 9); P.year += age - P.age; P.age = age; const b = H.of(P).v; for (const k in b) b[k] = 8; Object.assign(b, v); const q = { ask: '빚 독촉', text: '좌판 주인이 내 소매를 잡았다. "지난달 외상값은 언제 줄 거요?"', options: [['돈을 갚는다', ''], ['다음 달에 주겠다고 한다', '']] }; return LIFE.FOUR.ways(P, q, q.options, 0); };
  const on = { 모짊: ask(30, { kill: 75, greed: 70 }), 꾀: ask(30, { sly: 75 }), 자비: ask(30, { mercy: 75, just: 60 }), 여느: ask(30, {}), 아이: ask(8, {}) }, tx = Object.fromEntries(Object.entries(on).map(([k, l]) => [k, l.map(x => x.t)]));
  for (const k in tx) { console.log(`  외상값 앞의 ${k}: ${tx[k].join(' / ')}`); if (k !== '여느' && k !== '아이') is(tx[k].length >= 1, `외상값 앞에서 ${k}에게 제 길이 안 선다`); } is(on.모짊.some(x => x.w.ax === 'kill') && on.모짊.some(x => x.w.ax === 'greed'), '모진 사람에게 모진 길'); is(on.꾀[0] && on.꾀[0].w.ax === 'sly', '꾀 많은 사람에게 꾀'); is(![...on.자비, ...on.여느].some(x => ['kill', 'greed', 'grudge'].includes(x.w.ax)), '모질지 않은 사람에게 모진 길'); is(on.아이.every(x => x.w.kid), '아이에게 어른의 길'); }
{ const r9 = require('child_process').spawnSync(process.execPath, [path.join(root, 'tools/maintenance/choice_gaps.cjs')], { encoding: 'utf8' }), t = String(r9.stdout), m = t.match(/모자란 물음 (\d+)/); if (!m) bad.set('choice_gaps.cjs가 읽히지 않음', 1); else if (r9.status) bad.set('덧길을 잘못 적음(choice_gaps.cjs)', 1); console.log(`대본에서 넷이 안 되는 물음 ${m && m[1]}`); }
const all9 = Object.values(count).reduce((a, b) => a + b, 0), low = [1, 2, 3].reduce((a, k) => a + (count[k] || 0), 0);
if (lives > 3 && !chats) bad.set('일상 대화가 하나도 안 나왔다', 1); console.log(`생 ${lives} · 일상 대화 ${chats} · 선택지 수 ${JSON.stringify(count)} · 평균 ${(Object.entries(count).reduce((a, [k, n]) => a + k * n, 0) / all9).toFixed(1)} · 넷 미만 ${Math.round(low / all9 * 100)}% · 골라 본 보탠 길 ${JSON.stringify(hits)}`);
if (process.argv.includes('--few')) for (const [k, n] of [...few].sort((a, b) => b[1] - a[1])) console.log(`  ${n}번 ${k}`);
for (const [k] of bad) console.log(`  실패 ${k}`); if (bad.size) process.exit(1); console.log('선택지와 성정 통과');
