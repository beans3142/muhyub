// 주연 대본 검사(docs/design/story/lead-events.md, docs/design/story/scene-craft.md). node tools/checks/check_lead_events.cjs [인물 id] [--draft]
// 1) 대본 모양: 갈래 이름, 이름 자리, 없는 사람·능력치, 선택지 수  2) 갈래를 모두 걸어 보아 닿지 않는 갈래, 다른 갈래로 새는 갈래, 맺지 않고 도는 갈래
// 3) 작법: 빈 카드, 갈래별 편수, 숫자, 긴 서술, 똑같은 첫 문장·맺음·되풀이된 줄, 고른 뒤 같은 대꾸, 실패 갈래에 할 말이 없음  4) 실제 엔진으로 돌려 오류를 본다
// --part 1/3: 글 검사는 모두 하고, 오래 걸리는 엔진 돌리기만 세 몫 가운데 하나를 한다
// --draft: 편수와 빈 카드는 알리기만 한다
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), root = path.join(__dirname, '..', '..');
global.window = global;
for (const m of fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) vm.runInThisContext(fs.readFileSync(path.join(root, m[1]), 'utf8'), { filename: m[1] });
LIFE.init();
const args = process.argv.slice(2), draft = args.includes('--draft'), part = args.includes('--part') ? args[args.indexOf('--part') + 1].split('/').map(Number) : [1, 1], one = args.find((a, i) => a[0] !== '-' && args[i - 1] !== '--part');
const TALKED = new Set(['도청하', '당소미', '당설', '강소어', '방소연', '마철구', '곽은설', '남궁린', '설하린', '위소청', '원지', '야율초', '염소화', '연비홍']); // 작은 자리를 주고받는 말로 다시 쓴 주연(2026-12-28)
const LEV = LIFE.LEV, bad = [], note = [], NAMES = new Set(Object.values(LEV.PERSON).map(p => p.name)), WANT = { 정: 6, 문: 6, 싸움: 6, 일: 10 }, WANT1 = { 정: 3, 싸움: 2, 일: 4 }; // WANT1: 첫 벌 대본(LEAD_SCOPE '첫 벌'). 모두 열여섯 편 넘게. 문파에 든 적 없는 사람도 있어 문 갈래는 따지지 않는다
// 능력치는 태어난 뒤에 채워지므로 몇 해를 살린 사람으로 본다
const live = require('../lib/life_copy.cjs').once((seed, start, sex) => { for (let t = 0; t < 6; t++) { const P = V2.create({ seed: seed + t * 1009, start, sex }); P.auto = true; const g = LIFE.run(P); let r = g.next(), k = 0; while (!r.done && P.age < 8 && k++ < 3000) { const o = r.value && r.value.options; r = g.next(o ? LIFE.autoPick(P, o, P.R) : null); } if (P.alive && !r.done) return P; } throw Error('살아 있는 사람을 만들지 못했다'); }); // 같은 씨앗은 한 번만 키우고 베껴 쓴다
const P0 = live(5, V2.START_IDS[0]), stats = new Set(Object.keys(P0.st).concat(Object.keys(P0.apt || {}))), sayLine = b => b.k === 'say' || b.k === 'nar';
const lines = new Map(), opens = new Map(), ends = new Map(), seen = (m, k, at) => { if (!m.has(k)) m.set(k, new Set()); m.get(k).add(at); };
function script(id, src, at) {
  let r; try { r = LEV.parse(src); } catch (e) { bad.push(`${at}: ${e.message}`); return; }
  const { out, label } = r, to = t => t === '끝' ? out.length : label[t], used = new Set();
  const check = t => { used.add(t); if (t !== '끝' && label[t] == null) bad.push(`${at}: 갈래 「${t}」가 없다`); };
  const c = { id, P: P0, n: null, vars: { gift: '물건', elder: '장로', dead: '유백천', child: '아이', rep: '대표', foe: '상대', last: '석도린', place: '낙양' }, fac: '문파', force: '세력', fem: false };
  const text = [];
  // 이름 자리 뒤의 조사는 {me:이오}처럼 써야 받침에 맞는다. 바로 붙여 쓰면 「옥허이오」가 된다
  for (const m of String(src.play || '').matchAll(/\{(?:me|call|child|dead|rep|elder|foe|last)\}(?:이에요|예요|이오|이랑|랑|으로|로|은|는|이|가|과|와|을|를|아|야)(?=[^가-힣])/g)) bad.push(`${at}: 이름 자리 뒤에 조사를 바로 붙였다 「${m[0]}」`);
  // 내 말은 내가 고른 때에만 나온다(2026-12-24 사용자). 첫 고르기 앞에서 주인공이 먼저 말하면 걸린다
  { const first = out.findIndex(b => b.k === 'ask'), pre = out.slice(0, first < 0 ? out.length : first).filter(b => b.k === 'say' && b.who === '나'); if (pre.length) bad.push(`${at}: 고르기 전에 내가 말한다 「${pre[0].t.slice(0, 30)}」${pre.length > 1 ? ` 말고 ${pre.length - 1}줄` : ''}`); }
  for (const b of out) {
    if (b.k === 'say' && !(b.who === '나' || /^\{/.test(b.who) || NAMES.has(b.who))) { const w = b.who; if (!/(주인|노인|아이|사내|아낙|제자|장로|스님|도사|무사|상인|의원|총관|사형|사저|사제|사매|문지기|하인|두목|졸개|병사|사범|할머니|할아버지|어머니|아버지|언니|누이|집사|점소이|환자|장수|서생|기녀|악공|포졸|표사|표두)$/.test(w)) note.push(`${at}: 말하는 사람 「${w}」을 확인할 것`); }
    if (sayLine(b)) for (const fem of [false, true]) { c.fem = fem; let t; try { t = LEV.fill(c, b.t); } catch (e) { bad.push(`${at}: ${e.message}`); continue; } if (fem) continue; text.push(t); if (/\[!?[가-힣]/.test(t)) bad.push(`${at}: 조건은 줄 맨 앞에만 쓴다. 글 속에 그대로 보인다 「${t.slice(0, 40)}」`); if (/\d/.test(t)) bad.push(`${at}: 숫자 「${t.slice(0, 40)}」`); if (t.length >= 14) seen(lines, t, at); }
    if (b.k === 'ask') { if (b.opts.length < 2 || b.opts.filter(o => !o.cond).length > 4) bad.push(`${at}: 고르는 자리의 길이 ${b.opts.length}개`); if (!b.opts.some(o => !o.cond)) bad.push(`${at}: 조건 없는 길이 하나도 없는 고르는 자리`);
      for (const o of b.opts) { check(o.to); if (o.no) check(o.no); if (o.ck && !stats.has(o.ck[0]) && !/^[가-힣]+:/.test(o.ck[0])) bad.push(`${at}: 없는 능력치 「${o.ck[0]}」`); if (o.ck && !o.no) bad.push(`${at}: 판정에 실패 갈래가 없다 「${o.t}」`); if (/\d/.test(o.t)) bad.push(`${at}: 선택지에 숫자 「${o.t}」`); if (/^\(/.test(o.t)) bad.push(`${at}: 선택지 앞의 괄호 「${o.t}」`);
        if (/^(받아들인다|거절한다|사양한다|승낙한다|수락한다)$/.test(o.t)) bad.push(`${at}: 빈 선택지 「${o.t}」`); } }
    if (b.k === 'go') check(b.to); if (b.k === 'fight') { check(b.to); check(b.no); if (b.die) check(b.die); if (b.real && !b.die) note.push(`${at}: 생사결에 그 사람이 숨졌을 때의 갈래가 없다(짧은 맺음 한 줄로 끝난다)`); }
    if (b.k === 'fx' && b.fx.grow) for (const s of Object.keys(b.fx.grow)) if (!stats.has(s)) bad.push(`${at}: 없는 능력치 grow:${s}`);
  }
  for (const n of Object.keys(label)) if (!used.has(n)) bad.push(`${at}: 아무도 가지 않는 갈래 「${n}」`);
  // 갈래의 첫 대꾸, 새는 갈래
  const lead = t => { const g = []; for (let k = to(t), i = 0; k != null && k < out.length && i++ < 12; k++) { const b = out[k]; if (b.k === 'say' || b.k === 'nar') { g.push(b.t); if (b.k === 'say') break; } if (b.k === 'go' && !b.cond) { if (to(b.to) == null) break; k = to(b.to) - 1; } if (b.k === 'ask' || b.k === 'fight') break; } return g; };
  out.forEach((b, k) => {
    if (b.k === 'label' && k) { let j = k - 1; while (j >= 0 && out[j].cond) j--; const p = out[j]; if (p && !['go', 'ask', 'fight'].includes(p.k)) bad.push(`${at}: 앞 갈래가 「${b.n}」로 새어 든다(-> 가 빠졌다)`); }
    if (b.k === 'ask') { const by = {}; for (const o of b.opts) { const f = lead(o.to)[0] || ''; if (!f && o.to !== '끝') note.push(`${at}: 「${o.t}」을 고른 뒤 할 말이 없다`); if (f && by[f] && by[f] !== o.to) bad.push(`${at}: 「${o.t}」의 첫 대꾸가 다른 길과 같다`); by[f] = o.to; if (o.no && !lead(o.no).length) bad.push(`${at}: 「${o.t}」에 실패한 쪽에 이야기가 없다`); if (o.to === '끝') note.push(`${at}: 「${o.t}」은 고르자마자 끝난다`); } }
  });
  // 모든 갈래 걷기: 도는 갈래와 서술만 이어지는 자리
  const vis = new Set(); (function walk(k, nar) { for (;;) { if (k == null || k >= out.length) return; const key = k + '/' + Math.min(nar, 5); if (vis.has(key)) return; vis.add(key); const b = out[k]; if (b.k === 'nar' && !b.cond) { if (++nar === 5) note.push(`${at}: 서술이 다섯 줄 이어진다 「${b.t.slice(0, 24)}」`); } if (b.k === 'say' || b.k === 'ask') nar = 0; if (b.k === 'go') { if (b.cond) walk(to(b.to), nar); else { k = to(b.to); continue; } } if (b.k === 'fight') { walk(to(b.to), 0); if (b.die) walk(to(b.die), 0); return walk(to(b.no), 0); } if (b.k === 'ask') { for (const o of b.opts) { walk(to(o.to), 0); if (o.no) walk(to(o.no), 0); } return; } k++; } })(0, 0);
  const reach = new Set([...vis].map(v => +v.split('/')[0])); for (const [n, k] of Object.entries(label)) if (used.has(n) && !reach.has(k)) bad.push(`${at}: 닿지 않는 갈래 「${n}」`);
  if (text.length) { seen(opens, text[0].slice(0, 16), at); seen(ends, text[text.length - 1], at); }
  return { say: out.filter(b => b.k === 'say').length, nar: out.filter(b => b.k === 'nar').length, ask: out.filter(b => b.k === 'ask').length };
}
const at0 = (nm, b) => `${nm} 자리 ${b.id}`;
const FL = {}, flagsOf = id => FL[id] = FL[id] || new Set([...JSON.stringify([(global.LEAD_EV || {})[id], (global.LEAD_MINI || {})[id], (global.LEAD_TOPIC || {})[id], (global.LEAD_DOOR || {})[id], (global.LEAD_GIFT || {})[id], (global.LEAD_CROSS || {})[id]]).matchAll(/flag:([^\s"\\]+)/g)].map(m => m[1])); // 그 사람의 대본이 남기는 표시
const ids = [...new Set(['LEAD_EV', 'LEAD_MINI', 'LEAD_DOOR', 'LEAD_TOPIC', 'LEAD_GIFT'].flatMap(k => Object.keys(global[k] || {})))].filter(id => !one || id === one || (LEV.PERSON[id] || {}).name === one);
for (const id of ids) { const mine = ids.indexOf(id) % part[1] === part[0] - 1;
  if (!LEV.PERSON[id]) { bad.push(`없는 사람 ${id}`); continue; }
  const nm = LEV.PERSON[id].name, mini = !(global.LEAD_EV || {})[id], evs = (global.LEAD_EV || {})[id] || (global.LEAD_MINI || {})[id] || [], kinds = {}, T = { say: 0, nar: 0, ask: 0 }, dup = new Set();
  for (const e of evs) {
    if (dup.has(e.id)) bad.push(`${nm} ${e.id}: 같은 id`); dup.add(e.id); kinds[e.kind || '?'] = (kinds[e.kind || '?'] || 0) + 1;
    if (!e.card) (draft ? note : bad).push(`${nm} ${e.id}: 카드가 비었다`);
    (e.cases || [e]).forEach((k, i) => { const r = script(id, k, `${nm} ${e.id}${e.cases ? `#${i + 1}` : ''}`); if (r) for (const x in T) T[x] += r[x]; });
  }
  for (const [k, l] of [['문턱', 'LEAD_DOOR'], ['말감', 'LEAD_TOPIC'], ['선물', 'LEAD_GIFT']]) ((global[l] || {})[id] || []).forEach((x, i) => script(id, x, `${nm} ${k} ${x.id || i + 1}`));
  // 작은 자리(LEAD_BIT): 모양, 자리 이름, 조건, 같은 id. 처지를 바꿔 고를 수 있는 길마다 실제 엔진으로 돌린다
  { const B = (global.LEAD_BIT || {})[id] || [], ATS = Object.values(LEV.ACT_AT || {}).concat((LEV.COME_AT || []).map(x => '옴:' + x)), dupB = new Set(), cnt = {};
    for (const b of B) { const at = `${nm} 자리 ${b.id}`; if (dupB.has(b.id)) bad.push(`${at}: 같은 id`); dupB.add(b.id); if (!ATS.includes(b.at)) bad.push(`${at}: 없는 자리 「${b.at}」`); if (!b.t) bad.push(`${at}: 제목이 없다`); cnt[b.at] = (cnt[b.at] || 0) + 1;
      const r = script(id, b, at); if (r && !r.ask && b.at !== '비무') bad.push(`${at}: 고르는 자리가 없다`);
      for (const t of (b.if || '').split(/[&,]/).map(t => t.trim().replace(/^!/, '')).filter(Boolean)) if (!LEV.COND[t] && !/^(해|나이|경지|특성|사건|산사람|소속|지방|시작|정):/.test(t) && !flagsOf(id).has(t)) bad.push(`${at}: 없는 조건 「${t}」`);
      if (b.at === '옴:호법섬' && !/~[^\n]*out:맡김/.test(b.play)) bad.push(`${at}: 맡기는 갈래에 ~ out:맡김이 없다`); }
    if (TALKED.has(nm)) for (const e of B) { let best = 0, run = 0, last = ''; for (let l of e.play.split('\n')) { l = l.trim().replace(/^\[[^\]]*\]\s*/, ''); const m = /^[#*~!@]|^$/.test(l) ? null : l.match(/^([가-힣{}a-z ]{1,12})(?:\([^)]*\))?: /); if (!m) { if (/^[#*~!@]|^$/.test(l)) { run = 0; last = ''; } continue; } if (m[1] !== last) run++; last = m[1]; best = Math.max(best, run); } if (best < 4) bad.push(`${nm} 자리 ${e.id}: 말이 ${best}번 오가고 끝난다. 두 사람이 이어서 주고받게 쓴다(docs/design/story/lead-events.md 「작은 자리」)`); }
    if (B.length) { console.log(`${nm} 작은 자리 ${B.length}편 ${JSON.stringify(cnt)}`); let n1 = 0; const pool = [0, 1, 2, 3].map(v => live(911 + v * 17, V2.START_IDS[v * 3 % 12], v % 2 ? 'f' : 'm'));
      for (const b of B) for (let v = 0; mine && v < 8; v++) { const P = pool[v % 4]; Object.assign(P, { auto: false, alive: true, hurt: 0, age: 34, year: 1524, month: 5 }); LIFE._curP = P; P.card = P.card || { lines: [] };
        try { const p = LEV.PERSON[id], n = P.bonds.find(x => x.v2id === id) || (LEV.peer(id) ? V2.meetPeer(P, p, '아는 사람') : V2.meetV2(P, p, '아는 사람')); Object.assign(n, { alive: true, bond: 40, age: P.year - p.born }); const g = LEV.side(P, n, b, b.t, { here: true }); let r = g.next(), k = 0; while (!r.done && k++ < 300) { const q = r.value, os = q && (q.talk ? q.talk.opts : q.options); r = g.next(os && os.length ? (v + k) % os.length : null); } if (!r.done) bad.push(`${at0(nm, b)}: 끝나지 않는다`); n1++; } catch (x) { bad.push(`${at0(nm, b)} 돌리기: ${x.message}`); break; } }
      console.log(`  엔진으로 ${n1}번 돌림`); } }
  // 길에서 마주치는 일(LEAD_CROSS, v2/engine/activities/crossing.js): 카드·모양·결말 낱말, 까닭을 바꿔 가며 실제 엔진으로
  { const X = (global.LEAD_CROSS || {})[id] || [], WHY = ['동행', '한솥', '이웃', '길'], TAG = new Set(WHY.concat(['의뢰', '진적'])); let n2 = 0; const outs = {};
    for (const b of X) { const at = `${nm} 마주침 ${b.id}`; if (!b.card) bad.push(`${at}: 카드가 비었다`); if (!['추적', '재등장', '비무', '구함'].includes(b.k)) bad.push(`${at}: 없는 갈래 「${b.k}」`); script(id, b, at);
      for (const t of [...`[${b.if || ''}]\n${b.play}`.matchAll(/^(?:\* )?\[([^\]]+)\]/gm)].flatMap(m => m[1].split(/[&,]/)).map(t => t.trim().replace(/^!/, '')).filter(Boolean)) if (!TAG.has(t) && !LEV.COND[t] && !/^(해|나이|경지|특성|사건|산사람|소속|지방|시작|정):/.test(t) && !flagsOf(id).has(t)) bad.push(`${at}: 없는 조건 「${t}」`);
      for (let v = 0; mine && v < 16; v++) { const P = live(1311 + v % 4 * 17, V2.START_IDS[v % 4 * 3], v % 2 ? 'f' : 'm'); Object.assign(P, { auto: false, alive: true, hurt: 0, wounds: [], age: 34, year: 1524, month: 5, realm: 3 }); LIFE._curP = P; P.card = P.card || { lines: [] };
        try { const p = LEV.PERSON[id], n = LEV.peer(id) ? V2.meetPeer(P, p, '아는 사람') : V2.meetV2(P, p, '아는 사람'); Object.assign(n, { alive: true, bond: 40, age: P.year - p.born }); const vil = LIFE._in.makeNpc(P, '수배된 흉적', [0, 0], { band: [1, 1 + v % 4] }), g = LEV.side(P, n, b, b.t, { vil, vars: { foe: vil.name, last: '석도린', place: '낙양' }, tags: [WHY[v % 4]].concat(v & 4 ? ['의뢰', '진적'] : []) }); let r = g.next(), k = 0; while (!r.done && k++ < 400) { const q = r.value, os = q && (q.talk ? q.talk.opts : q.options); r = g.next(os && os.length ? (v * 7 + k * 3 + (v >> 2)) % os.length : null); }
          if (!r.done) bad.push(`${at}: 끝나지 않는다`); else if (P.alive && ['추적', '재등장'].includes(b.k)) { if (!['잡음', '놓침', '달아남'].includes(r.value)) bad.push(`${at}: 결말 낱말이 없다 「${r.value}」`); outs[r.value] = (outs[r.value] || 0) + 1; } n2++; } catch (x) { bad.push(`${at} 돌리기: ${x.message}`); break; } } }
    if (X.length) console.log(`${nm} 마주침 ${X.length}편, 엔진으로 ${n2}번, 결말 ${JSON.stringify(outs)}`); }
  // 평소 말(LEAD_SAY): 모양, 조건 낱말, 숫자, 내 말 금지, 같은 토막
  { const S = LEV.says && LEV.says(id), n0 = {}, all = new Set(); if (!S) note.push(`${nm}: 평소 말이 없다`); else for (const kind in S) { if (!['찾아감', '마주침', '비무앞', '비무짐', '비무이김', '원수앞', '원수짐', '원수이김', '벽넘음', '벽막힘', '벽구함'].concat(LEV.SITU).includes(kind)) bad.push(`${nm} 평소 말: 없는 자리 「${kind}」`); n0[kind] = S[kind].length;
    for (const x of S[kind]) { const at = `${nm} 평소 말 ${kind}#${x.k + 1}`; if (all.has(x.play)) bad.push(`${at}: 같은 토막`); all.add(x.play); if (/^나:|\n나:/.test(x.play)) bad.push(`${at}: 고르지 않은 내 말`); if (kind === '찾아감' || (LEV.SITU.includes(kind) && /\n|:/.test(x.play.replace(/\{[^}]*\}/g, "")))) { script(id, x, at); if (kind !== '찾아감' && !/^[^\s:][^:\n]*: /m.test(x.play)) bad.push(`${at}: 여러 줄이면 「이름: 대사」 줄이 있어야 한다`); } else { if (/\n/.test(x.play)) bad.push(`${at}: 한 줄이 아니다`); try { if (/\d/.test(LEV.fill({ id, P: P0, n: null, fac: '문파', force: '세력', fem: false, vars: { dead: '유백천', child: '아이' } }, x.play))) bad.push(`${at}: 숫자`); } catch (e) { bad.push(`${at}: ${e.message}`); } }
      for (const t of `${x.base}&${x.if}&${x.own}`.split(/[&,]/).map(t => t.trim().replace(/^!/, '')).filter(Boolean)) if (!LEV.COND[t] && !/^(해|나이|경지|특성|사건|산사람|소속|지방|시작|정|일|상):/.test(t) && !(LEV.SITU.includes(kind) && LEV.TAGS.includes(t)) && !flagsOf(id).has(t)) bad.push(`${at}: 없는 조건 「${t}」`); } }
    if (S) console.log(`${nm} 평소 말 ${JSON.stringify(n0)}, 문턱 ${((global.LEAD_DOOR || {})[id] || []).length}`); }
  const first1 = (global.LEAD_SCOPE || {})[id] === '첫 벌'; if (mini && evs.length < 4) bad.push(`${nm}: 짧은 인연 ${evs.length}편(기준 4)`); if (first1 && evs.length < 16) (draft ? note : bad).push(`${nm}: 첫 벌 대본 ${evs.length}편(기준 16)`);
  for (const [k, n] of Object.entries(mini ? {} : first1 ? WANT1 : WANT)) if ((kinds[k] || 0) < n) (draft ? note : bad).push(`${nm}: ${k} 갈래 ${kinds[k] || 0}편(기준 ${n})`);
  console.log(`${nm}: ${evs.length}편 ${JSON.stringify(kinds)}, 대사 ${T.say} 서술 ${T.nar} 고르는 자리 ${T.ask}`);
  // 실제 엔진으로 돌린다: 대본마다 여덟 번, 처지를 바꿔 가며
  let runs = 0; const body = v => live(77 + v * 31 + (runs >> 3) % 3 * 7 /* 대본마다 스물네 사람을 돌아가며 쓴다 */, V2.START_IDS[v % 12], v % 2 ? 'f' : 'm'); for (const e of evs) for (let v = 0; mine && v < 8; v++) {
    const P = body(v), a = e.age || [20, 40]; P.auto = false; P.age = Math.min(a[1] || 60, (a[0] || 20) + v); P.year = 1490 + P.age; P.month = 5; LIFE._curP = P; P.card = P.card || { lines: [] };
    try { const g = LEV.play(P, id, e, 5); let r = g.next(), k = 0; while (!r.done && k++ < 400) { const q = r.value, os = q && (q.talk ? q.talk.opts : q.options); r = g.next(os && os.length ? (v + k) % os.length : null); } runs++; } catch (x) { bad.push(`${nm} ${e.id} 돌리기: ${x.message}`); break; }
  }
  if (runs) console.log(`  엔진으로 ${runs}번 돌림`);
}
for (const [t, s] of lines) if (s.size >= 2) bad.push(`되풀이된 줄 「${t.slice(0, 40)}」: ${[...s].slice(0, 4).join(', ')}`);
for (const [t, s] of opens) if (s.size >= 2) note.push(`첫 문장이 같다 「${t}」: ${[...s].slice(0, 4).join(', ')}`);
for (const [t, s] of ends) if (s.size >= 2) note.push(`맺음이 같다 「${t.slice(0, 30)}」: ${[...s].slice(0, 4).join(', ')}`);
if (note.length) console.log(`살펴볼 것 ${note.length}\n  ${note.slice(0, 60).join('\n  ')}`);
if (bad.length) { console.log(`틀린 것 ${bad.length}\n  ${bad.slice(0, 80).join('\n  ')}`); process.exitCode = 1; } else console.log('검사 통과');
