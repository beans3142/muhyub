// v4 장면(v4/scenes)을 살핀다: 자리와 부르는 글, 대본의 갈래와 조건, 이어지는 장면의 이음, 이름표가 켜지는지, 실제로 끝까지 도는지.
// node tools/checks/check_v4scene.cjs [도는 횟수] [이야기 이름]
'use strict';
const fs = require('fs'), vm = require('vm'), path = require('path'), root = path.join(__dirname, '..', '..'), G = globalThis, N = +process.argv[2] || 24, only = process.argv[3];
globalThis.window = globalThis; { let z = 20261229; Math.random = () => { z = (Math.imul(z, 1664525) + 1013904223) >>> 0; return z / 4294967296; }; }
const run = f => vm.runInThisContext(fs.readFileSync(path.join(root, f), 'utf8'), { filename: f });
for (const m of fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) run(m[1]);
LIFE.init(); G.V4 = { town: { shops: [1, 2, 3, 4] } };
const list = [...fs.readFileSync(path.join(root, 'v4/index.html'), 'utf8').matchAll(/'(v4\/scenes?(?:\/\w+)?\.js)'/g)].map(m => m[1]); list.forEach(run);
const bad = [], say = (id, m) => bad.push(`${id}: ${m}`), SC = V4.scene, LV = LIFE.LEV, BY = {};
for (const f of fs.readdirSync(path.join(root, 'v4/scenes'))) if (!list.includes('v4/scenes/' + f)) say(f, 'v4/index.html에 실리지 않았다');
// Game은 window에 달려 있지 않다. G.Game으로만 물으면 늘 거짓이라 그 아래가 조용히 돌지 않는다(2026-12-29 장면 곁의 말과 길잡이가 그래서 멎어 있었다)
for (const f of fs.readdirSync(path.join(root, 'v4')).filter(f => /\.js$/.test(f))) if (/(?:G|window)\.Game\s*&&\s*Game\b/.test(fs.readFileSync(path.join(root, 'v4', f), 'utf8'))) say(f, 'G.Game으로 물으면 늘 거짓이다. typeof Game으로 묻는다');
// 지도 위의 사람이 하는 말에도 숫자가 없어야 한다
for (const f of ['band.js', 'vendor.js', 'sect_say.js', 'guard.js', 'hong.js', 'ring.js']) for (const m of fs.readFileSync(path.join(root, 'v4', f), 'utf8').matchAll(/'([^'\n(){}=;]*[가-힣][^'\n(){}=;]*)'/g)) if (/[0-9]/.test(m[1]) && / /.test(m[1])) say(f, `말에 숫자: ${m[1].slice(0, 40)}`);
// 자리 낱말은 v4/flow.js의 spotFor가 아는 것만
const SPOT = /^(집|객잔|약방|책방|장터|문파|연무장|비무대|관아|절|마을|성문|산길|물가|들|길거리|뒷문|전당포)$/, STAT = new Set('근력 근질 발경 순발 지속 반응 체력 강골 회복 정교 유연 수읽기 이해 지략 학식 정신력 의지 성품 풍모'.split(' '));
const src = list.map(f => fs.readFileSync(path.join(root, f), 'utf8')).join('\n'), bgs = new Set(fs.readdirSync(path.join(root, 'art/bg')).map(f => f.replace(/\..*$/, '')));
for (const s of SC.list) { if (BY[s.id]) say(s.id, '이름이 겹친다'); BY[s.id] = s; }
for (const s of SC.list) {
  if (!SPOT.test(s.at || '')) say(s.id, `모르는 자리: ${s.at}`); if (!s.call || !s.word) say(s.id, '부르는 글이 없다'); if (!(s.men || []).length) say(s.id, '서 있을 사람이 없다'); if ((!s.part || s.band) && !s.ok) say(s.id, '열리는 조건이 없다'); if (!s.part && !s.miss) say(s.id, '지나쳤을 때의 글이 없다');
  for (const m of s.men || []) if (!(s.cast || {})[m] && !(s.kin || {})[m]) say(s.id, `모르는 사람: ${m}`); if (s.guide && !s.men.includes(s.guide)) say(s.id, '앞장설 사람이 서 있지 않다');
  for (const b of s.bark || []) if (!s.men[b[0]]) say(s.id, `말할 사람이 없는 말: ${b[1]}`); for (const t of [s.call, s.word, s.miss, s.fork, s.go, ...(s.bark || []).map(b => b[1])]) if (/[0-9]/.test(t || '')) say(s.id, `글에 숫자: ${t}`); }
// 실제로 돌리며 대본을 하나하나 살핀다
const seen = new Map(), shown = {}, outs = {}; let asks = 0, runs = 0; const s0 = LV.script;
LV.script = function* (P, e, o) { const at = cur.id; if (!seen.has(e.play)) { seen.set(e.play, at); let r; try { r = LV.parse(e); } catch (x) { say(at, x.message); throw x; }
    const go = g => { if (g && g !== '끝' && r.label[g] == null) say(at, `갈래가 없다: ${g}`); if (g) used.add(g); }, used = new Set(); if (!bgs.has(e.bg)) say(at, `배경 그림이 없다: ${e.bg}`);
    r.out.forEach(x => { [x.to, x.no, x.die].forEach(go); if (x.k === 'ask') { asks++; const base = x.opts.filter(q => !q.cond).length; if (base < 4 || x.opts.length > 7) say(at, `늘 뜨는 선택지 ${base}개, 모두 ${x.opts.length}개`); for (const q of x.opts) { go(q.to); go(q.no); if (q.ck && !q.no) say(at, `실패 갈래가 없다: ${q.t}`); if (q.ck && !STAT.has(q.ck[0])) say(at, `모르는 판정: ${q.ck[0]}`); if (/[0-9]/.test(q.t)) say(at, `선택지에 숫자: ${q.t}`); } }
      if ((x.k === 'nar' || x.k === 'say') && /[0-9~]|^\*|->/.test(x.t)) say(at, `글에 기호나 숫자: ${x.t.slice(0, 40)}`);
      if (x.k === 'say' && !['나', '???', '{foe}' /* 그때 맞서는 사람 */].includes(x.who) && !(cur.cast || {})[x.who] && !(cur.kin || {})[x.who] && !Object.values(cur.cast || {}).some(f => (typeof f === 'function' ? f(P) : f).name === x.who)) say(at, `모르는 사람이 말한다: ${x.who}`); });
    r.out.forEach((x, i) => { if (x.k === 'label' && !used.has(x.n)) { const p = r.out[i - 1]; if (p && (p.k === 'ask' || p.k === 'go' && !p.cond)) say(at, `닿지 않는 갈래: ${x.n}`); } });
    for (const m of e.play.matchAll(/grow:([가-힣]+)/g)) if (!STAT.has(m[1])) say(at, `없는 능력치: ${m[1]}`);
    // 조건 낱말은 대본이 켜는 이름표이거나 부를 때 넘기는 낱말이어야 한다
    for (const m of e.play.matchAll(/^\s*(?:\*\s*)?\[([^\]]+)\]/gm)) for (const w0 of m[1].split(/[,&]/)) { const w = w0.replace('!', '').trim(), n = src.split(w).length - 1; if (w.includes(':') || LV.TEST[w] || LV.COND[w]) continue; if (!new RegExp(`'${w}'|out:${w}|flag:${w}`).test(src) && !(w.length > 1 && [...src.matchAll(/s\.tag\('([가-힣]+)' \+ r\)/g)].some(t => w.startsWith(t[1]) && new RegExp(`out:${w.slice(t[1].length)}`).test(src)))) say(at, `아무도 켜지 않는 이름표: ${w}`); } }
  return yield* s0.call(this, P, e, o); };
let cur = null; const drive = (P, s) => { const g = SC.play(P); let r = g.next(), k = 0; const lines = []; while (!r.done && k++ < 400) { const t = r.value && r.value.talk; let a = null; if (t) { if (t.beats) t.beats.forEach(b => b.t && lines.push(b.t)); if (t.opts) { (shown[s.id] = shown[s.id] || {})[t.opts.length] = 1 + (shown[s.id][t.opts.length] || 0); if (t.opts.length < 4) say(s.id, `뜬 선택지가 ${t.opts.length}개`); a = Math.floor(Math.random() * t.opts.length); } } else if (r.value && r.value.ask) a = 0; r = g.next(a); } if (k >= 400) say(s.id, '끝나지 않는다');
  for (const t of lines) if (/[{}]|undefined|NaN|null/.test(t)) say(s.id, `덜 채운 글: ${t.slice(0, 50)}`); };
const tales = {}; for (const s of SC.list) (tales[s.of || s.id] = tales[s.of || s.id] || []).push(s);
for (const id in tales) { if (only && id !== only) continue; for (let i = 0; i < N; i++) { const P = V2.create({ seed: 7000 + i * 13, start: ['village', 'market'][i % 2] }); P.auto = true; { const g = LIFE.run(P); let r = g.next(), k = 0; while (!r.done && k++ < 900 && !(P.place && P.age >= 5)) r = g.next(0); } P.auto = false; if (!P.alive) continue; /* 식구와 고을은 첫 해를 돌아야 생긴다 */ P.walks = 1; P.chain = null; P.wealth = [3, 40][i >> 1 & 1]; P.realm = 0; P.v4home0 = P.place; const T = SC.st(P);
  if (P.age < 6) { P.year += 6 - P.age; P.age = 6; }
  for (let m = 0; m < 780 && P.alive; m++) { P.month = (P.month || 1) + 1; if (P.month > 12) { P.month = 1; P.year++; P.age++; if (P.age === 18) P.realm = i % 3; } if (P.age === 15 && !P.member && tales[id].some(q => q.member)) { P.member = { fid: 'wudang', rank: 1, disc: '입문제자', since: P.year, gen: 3, kind: '정식' }; P.place = 'wudang'; } /* 문파 사람의 이야기는 열다섯에 산문에 들어 있는 몸으로 돌린다 */ if (P.age === 34 && tales[id].some(q => q.famed)) { P.realm = 3; P.fame = 2000; } /* 이름난 사람의 이야기는 서른넷에 이름이 나 있는 몸으로 돌린다(실제 생 열여덟 가운데 열하나가 조건에 닿는다) */ if (P.age === 24 && P.member && tales[id].some(q => q.member)) { P.place = P.v4home0; P.plan = '강호 유람'; } let s = null; try { s = tales[id].find(q => (!q.part || q.band) && !T.done[q.id] && (cur = q).ok(P, SC)); } catch (x) { say(cur.id, `조건이 멈춤: ${x.message}`); break; }
    if (!s) continue; T.live = { id: s.id, or: s.or || [], place: P.place, mo: SC.now(P), till: SC.now(P) + 6 }; for (let k = 0; k < 6 && T.live && P.alive; k++) { const or = [T.live.id, ...(T.live.or || [])]; for (const q of or) if (!BY[q]) say(s.id, `이을 장면이 없다: ${q}`); if (T.live.id !== s.id && !BY[T.live.id].part) say(s.id, `이어지는 장면에 part가 없다: ${T.live.id}`); SC.pick = or[Math.floor(Math.random() * or.length)]; cur = BY[SC.pick]; runs++; const q = cur; try { drive(P, q); } catch (x) { say(q.id, `돌다가 멈춤: ${x.message} ${(x.stack || '').split('\n')[1] || ''}`); T.live = null; } const o = (T.done[q.id] || {}).out; (outs[q.id] = outs[q.id] || {})[o] = 1 + ((outs[q.id] || {})[o] || 0); P.hurt = 0; } } } }
for (const s of SC.list) if ((!only || (s.of || s.id) === only) && !outs[s.id]) say(s.id, '한 번도 열리지 않았다');
console.log(`이야기 ${Object.keys(tales).length}, 장면 ${SC.list.length}, 물음 ${asks}곳, 돌린 횟수 ${runs}`); for (const k in outs) console.log(' ', k, JSON.stringify(outs[k]), '뜬 선택지', JSON.stringify(shown[k] || {}));
// 짐승: 버릇이 있는 것은 붓이 있고, 사건의 짐승 이름은 붓으로 이어지고, 붓은 어느 털빛과 걸음에서도 멈추지 않는다
if (!only) { G.V4 = Object.assign(G.V4 || {}, {}); for (const f of ['v4/fauna_draw.js', 'v4/fauna.js']) vm.runInThisContext(fs.readFileSync(path.join(root, f), 'utf8'), { filename: f }); const A = G.V4.beastArt, F = G.V4.fauna, c = new Proxy({}, { get: (t, k) => k in t ? t[k] : () => {}, set: (t, k, v) => { t[k] = v; return true; } });
  for (const k in F.HERD) if (!A[k]) say('짐승', `붓이 없다: ${k}`); for (const k in A) { if (!F.HERD[k]) say('짐승', `버릇이 없다: ${k}`); for (const a of A[k].tone) for (const t of [null, 0, 1.6, 3.1]) for (const o of [{}, { fly: 1 }, { swim: 1 }, { peck: 1, graze: 1 }]) try { A[k].draw(c, t, a, o); } catch (e) { say('짐승', `${k}: ${e.message}`); } }
  for (const n of ['눈 붉은 백호', '은빛 여우', '흰 사슴', '외뿔 산양', '흰 여우', '검은 구렁이', '늙은 원숭이', '늙은 호랑이', '곰']) { const b = F.of({ name: n, beast: true }); if (!b || !A[b.k] || b.k === '늑대') say('짐승', `이름을 붓으로 잇지 못한다: ${n}`); } }
const u = [...new Set(bad)]; for (const b of u) console.log('  걸림', b); console.log(u.length ? `걸린 곳 ${u.length}` : '걸린 곳 없음'); process.exit(u.length ? 1 : 0);
