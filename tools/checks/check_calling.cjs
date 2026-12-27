// 삶의 길(v2/data/calling)의 대본을 살핀다: 갈래 이름, 조건·결과 낱말, 선택지 수, 거절할 길, 앞뒤 사건의 이음, 실제로 끝까지 도는지.
// node tools/checks/check_calling.cjs [도는 횟수] [길 이름]
'use strict';
const fs = require('fs'), vm = require('vm'), path = require('path'), root = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8'); globalThis.window = globalThis; { let z = 20261228; Math.random = () => { z = (Math.imul(z, 1664525) + 1013904223) >>> 0; return z / 4294967296; }; } // 돌릴 때마다 결과가 달라지지 않게 한다
for (const m of html.matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) vm.runInThisContext(fs.readFileSync(path.join(root, m[1]), 'utf8'), { filename: m[1] });
LIFE.init();
const G = globalThis, LV = LIFE.LEV, C = LIFE.CALL, bad = [], say = (id, m) => bad.push(`${id}: ${m}`), N = +process.argv[2] || 12, only = process.argv[3];
const STAT = new Set('근력 근질 발경 순발 지속 반응 체력 강골 회복 정교 유연 수읽기 이해 지략 학식 정신력 의지 성품'.split(' ')); // check_side.cjs와 같은 목록
let evN = 0, askN = 0, optN = 0, few = 0; const hist = {};
for (const id of C.ids) { if (only && id !== only) continue; const d = G.CALLING[id], ids = new Set(d.ev.map(e => e.id)); if (ids.size !== d.ev.length) say(id, '사건 이름이 겹친다');
  for (const e of d.ev) { evN++; const at = `${id}/${e.id}`; let r; try { r = LV.parse(e); } catch (x) { say(at, x.message); continue; }
    for (const a of e.after || []) if (!ids.has(a)) say(at, `앞 사건이 없다: ${a}`); if (e.who && !d.cast[e.who]) say(at, `사람이 없다: ${e.who}`);
    const used = new Set(); let first = true;
    for (const x of r.out) { const go = [x.to, x.no, x.die].filter(Boolean); for (const g of go) { if (g !== '끝' && r.label[g] == null) say(at, `갈래가 없다: ${g}`); used.add(g); }
      if (x.k === 'ask') { askN++; const n = x.opts.length; optN += n; hist[n] = (hist[n] || 0) + 1; if (n > 6) say(at, `선택지 ${n}개`); for (const o of x.opts) if (o.ck && !o.no) say(at, `판정이 있는데 실패 갈래가 없다: ${String(o.t).slice(0, 24)}`); const free = x.opts.filter(o => !o.cond).length; if (free < 2) say(at, `조건 없는 선택지가 ${free}개`); if (first && n < 4) say(at, `첫 물음의 선택지가 ${n}개`); first = false; const ts = new Set(x.opts.map(o => o.to)); if (ts.size < Math.min(3, n)) few++;
        for (const o of x.opts) { for (const g of [o.to, o.no].filter(Boolean)) { if (g !== '끝' && r.label[g] == null) say(at, `갈래가 없다: ${g}`); used.add(g); } if (o.ck && !C.SK[o.ck[0]] && !/^(근력|체력|순발|이해|정교|지략|의지|학식|풍모|지속|수읽기|성품)$/.test(o.ck[0])) say(at, `판정 이름: ${o.ck[0]}`); } }
      if ((x.k === 'nar' || x.k === 'say') && /[0-9~]|^\*|->/.test(x.t)) say(at, `글에 기호나 숫자: ${x.t.slice(0, 40)}`); }
    r.out.forEach((x, i) => { if (x.k === 'label' && !used.has(x.n)) { const p = r.out[i - 1]; if (p && (p.k === 'ask' || p.k === 'go' && !p.cond)) say(at, `닿지 않는 갈래: ${x.n}`); } });
    for (const m of e.play.matchAll(/~[^\n]*?grow:([가-힣]+)/g)) if (!STAT.has(m[1])) say(at, `없는 능력치 성장: ${m[1]}`);
    for (const m of e.play.matchAll(/~[^\n]*?item:(\S+)/g)) if (!G.GOODS[m[1]]) say(at, `없는 물건: ${m[1]}`);
    // 문을 두드리는 일은 그 일을 하겠다고 답할 수 있어야 한다. 물어 놓고 끝내지 않는다
    if (e.k === '문' && !/문파/.test(e.need || '') && !/take:/.test(e.play)) say(at, '이 일을 하겠다고 고를 길이 없다');
    // 문의 물음은 처지가 어떻든(일 없음, 직업 있음, 매인 몸, 글 모름) 넷 이상이 떠야 하고, 답하기 전에 길을 열면 안 된다
    if (e.k === '문') {
      for (const st of [['업없음', '글앎'], ['직업', '글앎'], ['글앎'], ['업없음'], []]) { let n = 0; for (const l of (e.play + '\n#').split('\n').map(x => x.trim())) { if (l[0] === '*') { const c = (l.match(/^\*\s*\[([^\]]+)\]/) || [])[1]; if (!c || c.split(',').some(p => p.split('&').every(w => w[0] === '!' ? !st.includes(w.slice(1)) : st.includes(w)))) n++; if (!n) n = 0.1; } else if (n) { if (n < 4) say(at, `${st.join('+') || '매인 몸, 글 모름'}이면 선택지가 ${Math.floor(n)}개`); n = 0; } } }
      if (/^take:|\btake:/.test(e.play)) { const b = e.play.slice(0, e.play.search(/# (뒤|노인|고을)\n/)); if (/\bopen:/.test(b)) say(at, '답하기 전에 길이 열린다'); } }
    // 대본의 마지막 말이 물음이면 대답할 자리가 있어야 한다
    { const body = e.play.trim().split('\n').filter(l => l.trim() && !/^[~#*]|^->/.test(l.trim())), z = body[body.length - 1] || ''; if (/\?\s*$/.test(z) && e.play.trim().endsWith(z.trim())) say(at, `물어 놓고 끝난다: ${z.trim().slice(0, 40)}`); }
    const conds = []; for (const x of r.out) { if (x.cond) conds.push(x.cond); if (x.k === 'ask') for (const o of x.opts) if (o.cond) conds.push(o.cond); }
    for (const c0 of conds) for (const t of c0.split(/[,&]/)) { const w = t.replace('!', '').trim(); if (w.includes(':') ? !(LV.TEST[w.split(':')[0]] || /^(해|나이|경지|특성|사건|산사람|소속|지방|시작|정|일|상)$/.test(w.split(':')[0])) : false) say(at, `조건 낱말: ${w}`); } } }
// 그 일을 시작하면 엔진도 그 일을 하는 사람으로 보아야 한다(2026-12-28: 표국 사람이 표사로 안 보여 자리가 있어야 오는 일이 하나도 오지 않았다)
{ const TAKE = { office: 'scholar' }; for (const id of C.ids) { const P = V2.create({ seed: 31, start: 'village' }); P.age = 20; P.career = null; P.member = null; C.fx(P, { call: id }, [['take', TAKE[id] || id]]); if (C.now(P, id) < 0) say(id, '이 일을 시작해도 하는 사람으로 보지 않는다'); } }
// 표시(flag)는 어디선가 켜져야 물을 수 있다
const made = new Set(), asked = {}; for (const id of C.ids) for (const e of G.CALLING[id].ev) { let r; try { r = LV.parse(e); } catch (x) { continue; } for (const x of r.out) { if (x.k === 'fx') for (const f of x.fx.flag || []) made.add(f); const cs = [x.cond].concat((x.opts || []).map(o => o.cond)).concat([e.need]).filter(Boolean); for (const c of cs) for (const t of c.split(/[,&]/)) { const w = t.replace('!', '').trim(); if (!w.includes(':') && !LV.COND[w]) asked[w] = `${id}/${e.id}`; } } }
for (const w in asked) if (!made.has(w) && !['문파', '떠돌이'].includes(w)) say(asked[w], `아무도 켜지 않는 표시: ${w}`);
// 실제로 돌려 본다: 사건마다 N번, 고르는 것은 마구잡이로
let runs = 0, words = {}; const P0 = globalThis.V2 || LIFE.V2;
for (const id of C.ids) { if (only && id !== only) continue; for (const e of G.CALLING[id].ev) for (let k = 0; k < N; k++) {
  const P = V2.create({ seed: 9000 + k * 7, start: 'village' }); P.age = 30; P.year = P.year + 30; P.realm = k % 4; P.st && 0; if (LIFE.LEV) P.v2.queue = P.v2.queue || []; P.skill = P.skill || {}; P.wealth = 100; P.card = P.card || null;
  try { const g = C.scene(P, { c: id, id: e.id, force: true }, 5); let r = g.next(), guard = 0; while (!r.done && guard++ < 400) { const y = r.value, t = y && y.talk; let a = null; if (t && t.opts) { a = Math.floor(Math.random() * t.opts.length); words[t.opts.length] = (words[t.opts.length] || 0) + 1; } else if (y && y.combat) a = null; else if (y && y.ask) a = 0; r = g.next(a); } runs++; if (guard >= 400) say(`${id}/${e.id}`, '끝나지 않는다'); } catch (x) { say(`${id}/${e.id}`, `돌다가 멈춤: ${x.message} ${(x.stack || '').split('\n')[1] || ''}`); } } }
console.log(`길 ${only ? 1 : C.ids.length}, 사건 ${evN}편, 물음 ${askN}곳(대본의 선택지 평균 ${(optN / Math.max(1, askN)).toFixed(1)}개, ${JSON.stringify(hist)}), 돌린 횟수 ${runs}, 화면에 뜬 선택지 수 ${JSON.stringify(words)}`);
const u = [...new Set(bad)]; for (const b of u) console.log('  걸림', b); console.log(u.length ? `걸린 곳 ${u.length}` : '걸린 곳 없음'); process.exit(u.length ? 1 : 0);
