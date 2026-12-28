// 대응 층 자료 점검(data/rp_*.js, engine/cultivation/repertoire.js 꼴). 실행: node tools/checks/rp_check.js [갈래,갈래...]
// 나눠 돌리기: for i in 0 1 2 3; do SHARD=$i/4 node tools/checks/rp_check.js & done; wait
// 여러 생의 여러 나이에서 실제 사람(P)과 인연(n)을 뽑아, 갈래마다 수를 하나하나 열어 본다.
// 잡는 것: 함수 오류, 숫자 글자, 채워지지 않은 {자리}, 빈 글, 너무 긴 선택지 글(서른 자 넘음), 같은 갈래 안의 같은 글, 모르는 뉘앙스·길, id 겹침
// 보이는 것: 갈래마다 수의 개수와, 여러 처지에서 열리는 일반 수의 평균(바탕 선택지 셋을 더하면 사건 하나의 선택지 수에 가깝다)
global.window = global; global.addEventListener = () => {}; global.document = undefined;
const fs = require('node:fs'), path = require('node:path');
const root = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(root, 'v2', 'index.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) { if (/ui\/|combat\/draft|^ui/.test(m[1])) continue; try { require(path.join(root, 'v2', m[1])); } catch (e) { try { require(path.join(root, m[1].replace(/^\.\.\//, ''))); } catch (e2) {} } }
LIFE.init();
const RPT = LIFE.RPT, D = window.RP_DATA || {}, only = (process.argv[2] || '').split(',').filter(Boolean);
const FAMS = new Set(Object.keys(RPT.FAM_GRP)), ROUTES = new Set(['own', 'accept', 'fight', 'exit', 'talk']);
const KIND_ASK = { hostile: '시비', plea: '부탁', offer: '제안', order: '심부름', confide: '밤늦게 찾아온 사람', contest: '비무', romance: '연정', kin: '집안 일', sect: '사문의 일', official: '관아', trade: '거래', care: '다친 사람', search: '영초', rumor: '소문', war: '전장', teach: '제자', mourning: '장례', festival: '잔치', temptation: '주인 없는 보따리', travel: '산길', crime: '도둑', kid: '마을 아이', meet: '길에서 만난 사람', solo: '홀로 있는 밤' };
// 처지 표본: 여러 출신을 몇 살까지 굴린다
const states = [];
const starts = V2.START_IDS;
const { copy } = require('../lib/life_copy.cjs');
for (let s = 0; s < 6; s++) { // 한 생을 이어 키우며 나이마다 베껴 둔다
  const P = V2.create({ seed: 4200 + s * 977, start: starts[(s * 5) % starts.length] }); P.auto = true;
  const g = LIFE.run(P); let r = g.next(), k = 0;
  for (const age of [9, 18, 27, 40, 62]) {
    while (!r.done && k++ < 80000 && P.alive && P.age < age) r = g.next(0);
    if (!P.alive) break;
    const Q = copy(P); Q.auto = false;
    const ns = (Q.bonds || []).filter(b => b.alive && b.name).slice(0, 6);
    states.push({ P: Q, ns: ns.length ? ns : [null] });
  }
}
const errs = [], warn = [], per = {}, ids = new Map();
const S = x => typeof x === 'string';
function texts(x, c) {
  const out = [];
  for (const k of ['label', 'hint', 'ok', 'no', 'say']) {
    let v = x[k]; if (v == null) continue;
    try { if (typeof v === 'function') v = v(c); } catch (e) { errs.push(`${x.id} ${k} 오류: ${e.message}`); continue; }
    if (v && typeof v === 'object' && !Array.isArray(v)) v = [v.pl, v.hao, v.pol].filter(Boolean);
    for (const t of [].concat(v || [])) if (S(t)) out.push([k, RPT.fill(t, c)]);
  }
  for (const k of ['fx', 'nofx', 'fit', 'check']) { const v = x[k]; if (typeof v === 'function') { try { v(c); } catch (e) { errs.push(`${x.id} ${k} 오류: ${e.message}`); } } }
  if (x.check && typeof x.check[1] === 'function') { try { x.check[1](c); } catch (e) { errs.push(`${x.id} check 난이도 오류: ${e.message}`); } }
  return out;
}
const x0kinds = () => false;
// 사건 하나하나 전용 수(G.RP_EV): 「ev」로 고르면 모두 점검. deny에 적은 id가 실제로 있는지도
const EVD = window.RP_EV || {};
if (!only.length || only.includes('ev')) for (const [t, e] of Object.entries(EVD)) { if (e.add && e.add.length) D['ev:' + t] = e.add; }
const kinds = Object.keys(D).filter(k => !only.length || only.includes(k) || (only.includes('ev') && /^ev:/.test(k)));
const [SI, SN] = (process.env.SHARD || '0/1').split('/').map(Number); // SHARD=0/4 처럼 나눠 여럿을 나란히 돌린다. id 겹침은 조각마다 전부 훑는다
for (const [ki, kind] of kinds.entries()) {
  const list = D[kind] || [], st = per[kind] = { n: list.length, sp: list.filter(x => x.special).length, open: [], openSp: [] };
  const labs = new Set();
  for (const x of list) {
    if (!x.id) errs.push(`${kind}: id 없음`);
    else if (ids.has(x.id) && ids.get(x.id).x.ok !== x.ok) errs.push(`id 겹침 ${x.id} (${ids.get(x.id).kind}, ${kind})`); else if (!ids.has(x.id)) ids.set(x.id, { kind, x }); // 같은 사건의 다른 제목이 같은 수를 나눠 쓰는 것은 겹침이 아니다
    if (!x.special && !FAMS.has(x.fam)) errs.push(`${x.id} 모르는 뉘앙스 ${x.fam}`);
    if (!(x.route instanceof RegExp) && !ROUTES.has(x.route || 'own')) errs.push(`${x.id} 모르는 길 ${x.route}`);
    if (S(x.label)) { if (labs.has(x.label)) errs.push(`${kind} 같은 글 ${x.label}`); labs.add(x.label); }
  }
  const MIX = ['hostile', 'plea', 'confide', 'contest', 'sect', 'travel', 'trade', 'romance', 'meet', 'kid', 'solo'];
  const LEADS = Object.entries(window.V2_LEADS || {}).filter(([, v]) => v.tier === '주연').map(([id, v], j) => ({ name: /^pr_/.test(id) ? (v.name || id) : id, v2id: id, rels: [['벗', '스승', '정인', '맞수', '사형'][j % 5]], bond: [10, 40, 70, -20][j % 4], realm: 2 + j % 5, age: 20 + (j * 7) % 40, sex: j % 3 ? 'm' : 'f', alive: true, role: '무인' }));
  if (ki % SN !== SI) continue;
  let mixI = 0;
  for (const { P, ns } of states) for (const n of (kind === 'leads' ? LEADS : ns)) {
    const k2 = ['special', 'any', 'anySolo', 'leads'].includes(kind) || /^ev:/.test(kind) ? MIX[mixI++ % MIX.length] : kind;
    if (kind === 'anySolo' && n) continue; if (kind === 'any' && !n) continue;
    const q = { ask: KIND_ASK[k2] || k2, text: '', options: [['받아들인다', ''], ['거절한다', '']], who: n };
    const c = RPT.ctxOf(P, q); c.kind = k2;
    if (x0kinds(kind, c)) continue;
    let reg = 0, sp = 0;
    for (const x of list) {
      if (x.needN && !c.n) continue;
      if (x.kinds && !x.kinds.includes(c.kind)) continue;
      let ok = false; try { ok = !x.when || !!x.when(c); } catch (e) { errs.push(`${x.id} when 오류: ${e.message}`); }
      if (!ok) continue;
      if (x.special) sp++; else reg++;
      for (const [k, t] of texts(x, c)) {
        if (/\d/.test(t)) errs.push(`${x.id} ${k} 숫자: ${t.slice(0, 50)}`);
        if (/\{[^}]*\}|undefined|null|NaN|\[object/.test(t)) errs.push(`${x.id} ${k} 자리 남음: ${t.slice(0, 60)}`);
        if (!t.trim()) errs.push(`${x.id} ${k} 빈 글`);
        if (/[가-힣.!?…]["”](?!(하고만|하고|하며|라고|고만|고|라며|며)[ .])[가-힣]/.test(t)) errs.push(`${x.id} ${k} 대사에 조사가 붙음(대화창에서 쪼개짐, ui/core.js dlgInlineQ가 못 돌림): ${t.slice(0, 60)}`);
        if (k === 'label' && t.length > 32) warn.push(`${x.id} 선택지 글이 김(${t.length}자): ${t}`);
      }
    }
    st.open.push(reg); st.openSp.push(sp);
  }
}
{ const all = new Set(); for (const L of Object.values(window.RP_DATA || {})) for (const x of L) all.add(x.id); for (const [k, L] of Object.entries(D)) if (/^ev:/.test(k)) for (const x of L) all.add(x.id);
  for (const [t, e] of Object.entries(EVD)) for (const d of e.deny || []) if (typeof d === 'string' && !all.has(d)) errs.push(`사건 「${t}」 deny에 없는 id ${d}`); }
const avg = a => a.length ? (a.reduce((x, y) => x + y, 0) / a.length).toFixed(1) : '-';
for (const [k, o] of Object.entries(per)) if (!/^ev:/.test(k)) console.log(`${k}: 수 ${o.n}(특수 ${o.sp}) · 열리는 일반 수 평균 ${avg(o.open)} 최소 ${Math.min(...o.open)} 최대 ${Math.max(...o.open)} · 특수 평균 ${avg(o.openSp)}`);
{ const ev = Object.keys(per).filter(k => /^ev:/.test(k)); if (ev.length) console.log(`사건 전용: 사건 ${ev.length} · 수 ${ev.reduce((s, k) => s + per[k].n, 0)}`); }
const uniq = [...new Set(errs)];
console.log(uniq.length ? `오류 ${uniq.length}\n` + uniq.slice(0, 40).join('\n') : '오류 없음');
if (warn.length) console.log(`주의 ${new Set(warn).size}\n` + [...new Set(warn)].slice(0, 15).join('\n'));
process.exitCode = uniq.length ? 1 : 0;
