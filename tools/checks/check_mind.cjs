// 사람의 판단 검사(2026-12-29): 글(갈래·이름 자리·숫자·선택지 수·뒷소식)과 실제 생에서의 빈도. node tools/checks/check_mind.cjs [생 수=12] [-v 글까지]
global.window = global; const fs = require('fs'), path = require('path'), bad = [];
for (const m of fs.readFileSync('v2/index.html', 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) require(path.resolve(m[1]));
LIFE.init(); const LV = LIFE.LEV, SITU = LIFE.SITU, D = globalThis.MIND, TONES = ['밝음', '거침', '무뚝뚝', '차가움', '여림', '욕심'], WANTS = Object.keys(D.WANT), JOBS = Object.keys(D.JOB);
const NAMED = { 순찰: 'guard', 집법: 'law', 약방: 'healer', 곳간: 'store', 서고: 'book', 교습: 'teacher' }, V0 = { who: '가', sa: '사형', a: '나', b: '다', m: '장로', to: '성도', arm: '검', hall: '집법당', o: '라', boss: '형님', nest: '강 건너 빈 창고' };
const varsOf = tags => { const v = { ...V0 }; for (const k in NAMED) if (tags.includes('사람:' + k)) v[NAMED[k]] = '마'; return v; };
const txt = (id, t, tags = []) => { if (/[0-9]/.test(t)) bad.push(id + ' 숫자: ' + t.slice(0, 30)); try { const r = LV.fill({ P: { name: '가' }, vars: varsOf(tags), tags: new Set(tags) }, t); if (/[{}‖]/.test(r)) bad.push(id + ' 남은 표시: ' + r.slice(0, 40)); } catch (e) { bad.push(id + ' ' + e.message + ' (' + t.slice(0, 24) + ')'); } };
// 내 처지는 실제 생 대신 이름 목록으로 켜고 끈다. 이름이 게임에 있는지는 따로 본다
const real = LV.TEST.처; LV.TEST.처 = (c, _a, _b, s) => c.me ? c.me.has(s) : real(c, _a, _b, s);
const meOf = play => [...new Set([...play.matchAll(/처:([^&,\]]+)/g)].map(m => m[1].trim()))];
// 이 처지에서 닿는 모든 갈래의 결말
const REACHED = {};
function walk(e, tags, me = []) {
  const { out, label } = LV.parse(e), c = { P: { name: '가', bonds: [] }, tags: new Set(tags), me: new Set(me), has: () => false, flag: () => false, realm: 1, bond: 20 }, outs = new Set(), seen = new Set(), all = REACHED[e.id] = REACHED[e.id] || { label, hit: new Set(), base: new Set(), mine: new Set() };
  const to = t => { if (t === '끝' || seen.has(t)) return; if (label[t] == null) { bad.push(`${e.id} 갈래 없음 ${t}`); return; } seen.add(t); all.hit.add(t); go(label[t]); };
  function go(k, end) {
    while (k < out.length) {
      let x = out[k++]; if (x.alt) { const g = [x]; while (out[k] && out[k].alt === x.alt) g.push(out[k++]); const ok = g.filter(q => !q.cond || LV.test(c, q.cond)); ok.forEach(q => q.t && txt(e.id, q.t, tags)); continue; }
      if (x.cond && !LV.test(c, x.cond)) continue;
      if (x.t) txt(e.id, x.t, tags); if (x.k === 'fx' && x.fx.out) outs.add(x.fx.out);
      if (x.k === 'go') return to(x.to); if (x.k === 'fight') { to(x.to); to(x.no); return; }
      if (x.k === 'ask') { const l = x.opts.filter(o => !o.cond || LV.test(c, o.cond)), base = x.opts.filter(o => !o.cond); if (l.length < 2 || base.length < 2 || base.length > 4) bad.push(`${e.id} 선택지 ${l.length}, 누구나 ${base.length} (${tags})`); x.opts.forEach(o => all[o.cond ? 'mine' : 'base'].add(o.to)); l.forEach(o => { txt(e.id, o.t, tags); to(o.to); if (o.no) to(o.no); }); return; }
    }
  }
  go(0); return outs;
}
const PEOPLE = Object.keys(NAMED).map(k => '사람:' + k), lists = x => [].concat(x), closed = (id, l) => { const q = lists(l); if (q.slice(0, -1).some(x => !x.if) || q[q.length - 1].if) bad.push(id + ' 갈래의 끝에 조건 없는 글이 하나 있어야 한다'); };
for (const d of D.DEED) {
  for (const k of ['바람', '뼈대', '느낌', 't', 'bg', 'me', 'alone', 'later']) if (!d[k]) bad.push(d.id + ' 빈칸 ' + k);
  for (const w of lists(d.바람)) if (!D.WANT[w]) bad.push(d.id + ' 없는 바람 ' + w); for (const w of d.me) if (!D.WHY[w]) bad.push(d.id + ' 없는 까닭 ' + w); for (const j of [...(d.job || []), ...Object.values(d.set || {}), ...Object.values(d.by || {})]) if (!D.JOB[j]) bad.push(d.id + ' 없는 소임 ' + j); for (const k in d.fit || {}) if (!D.JOB[k] && !TONES.includes(k)) bad.push(d.id + ' fit ' + k);
  if (!fs.existsSync(`art/bg/${d.bg}.webp`)) bad.push(d.id + ' 배경 ' + d.bg); const alone = typeof d.alone === 'string' ? [{ t: d.alone }] : d.alone; closed(d.id + ' alone', alone); alone.forEach(x => txt(d.id, x.t));
  for (const x of meOf(d.play)) if (!SITU.known(x)) bad.push(`${d.id} 모르는 처지 ${x}`); const mine = meOf(d.play), jobs = d.job || [...new Set([...d.play.matchAll(/맡음:([가-힣/]+)/g)].flatMap(m => m[1].split('/')))].concat(''); let outs = new Set();
  for (const tone of d.tone || TONES) for (const up of [0, 1]) for (const why of d.me) { if (up && why === '만만') continue; for (const LAD of d.집 === '흑도' ? [0, 1] : [0]) for (const first of d.job ? [0] : [0, 1]) for (const job of jobs) for (const who of d.집 ? [[]] : [[], PEOPLE]) for (const m of [[], ...mine.map(x => [x]), mine]) {
    outs = new Set([...outs, ...walk(d, [tone, '왜:' + why].concat(job ? '맡음:' + job : [], up ? '높임' : [], '집:' + (d.집 || '산문'), LAD ? '집:산채' : [], first ? '먼저물음' : [], who.filter(x => x !== '사람:' + job)), m)]); } }
  for (const o of outs) if (!d.later[o]) bad.push(`${d.id} 뒷소식 없는 결말 ${o}`);
  for (const o in d.later) { closed(`${d.id} ${o}`, d.later[o]); lists(d.later[o]).forEach(x => { txt(d.id, x.t, d.by && d.by[o] ? ['사람:' + d.by[o]] : []); if (x.set && !D.JOB[x.set]) bad.push(d.id + ' 없는 소임 ' + x.set); }); if (!outs.has(o)) bad.push(`${d.id} 오지 않는 결말 ${o}`); }
  for (const k of ['set', 'by', 'oBond']) for (const o in d[k] || {}) if (!outs.has(o)) bad.push(`${d.id} ${k}에 없는 결말 ${o}`);
  if (d.집 && (!d.hint || d.hint.length !== 2)) bad.push(d.id + ' 낌새 없음'); (d.hint || []).forEach(t => txt(d.id, t)); // 다른 집의 일은 낌새를 스스로 갖는다
  const r = REACHED[d.id]; if (r.mine.size < 4) bad.push(`${d.id} 처지로 여는 길 ${r.mine.size}. 넷은 있어야 한다`); // 규칙 M12
}
for (const [id, p] of D.DEED.map(d => [d.id, d.play]).concat(['go', 'road', 'back'].map(k => [k, D.ROAM[k].play]))) p.split('\n').forEach((l, i, a) => { if (/^\? (?!\[)/.test(l) && /^\? /.test(a[i + 1] || '')) bad.push(`${id} 두 묶음이 붙어 한 줄만 나온다: ${l.slice(0, 24)}`); });
for (const k in D.PAST) for (const t of TONES) { const l = D.PAST[k][t]; if (!l) bad.push(`지난 일 말 없음 ${k} ${t}`); else l.forEach(x => txt('지난 일', x)); }
for (const w of WANTS) {
  D.WANT[w].hint.forEach(h => { if (h.length < 2 || h[2] && !D.JOB[h[2]]) bad.push('낌새의 다른 까닭 없음 ' + w); h.slice(0, 2).forEach(t => txt(w, t)); }); if (!D.DEED.some(d => !d.job && !d.집 && lists(d.바람).includes(w))) bad.push('거는 일이 없는 바람 ' + w);
  const mr = meOf(D.ROAM.road.play), r = new Set(); for (const m of [[], ...mr.map(x => [x]), mr]) for (const j of ['', ...JOBS]) for (const t3 of [[], ['셋']]) for (const o of walk(D.ROAM.road, ['바람:' + w].concat(j ? '맡음:' + j : [], t3), m)) r.add(o); if (r.size !== 5) bad.push(`길의 결말이 다섯이 아니다 ${w} ${[...r]}`);
  for (const o of r) { const t = D.ROAM.after[o + w]; if (!t) bad.push('뒷소식 없는 길 ' + o + w); else txt('길', t); for (const t3 of [[], ['셋']]) for (const m of [[], ...meOf(D.ROAM.back.play).map(x => [x])]) walk(D.ROAM.back, ['바람:' + w, '길에서:' + o].concat(t3), m); }
}
for (const k of ['go', 'road', 'back']) for (const x of meOf(D.ROAM[k].play)) if (!SITU.known(x)) bad.push(`${k} 모르는 처지 ${x}`);
for (const j of ['', ...JOBS]) for (const m of [[], ...meOf(D.ROAM.go.play).map(x => [x])]) walk(D.ROAM.go, j ? ['맡음:' + j] : [], m); for (const id in REACHED) for (const l in REACHED[id].label) if (!REACHED[id].hit.has(l)) bad.push(`${id} 닿지 않는 갈래 ${l}`);
if (process.argv.includes('--text')) { console.log([...new Set(bad)].join('\n') || '글 문제 0'); process.exit(bad.length ? 1 : 0); }

// 실제 생. --home=세가,흑도 처럼 집을 고른다. 고르지 않으면 산문이다
const SET = { 산문: ['jeong', 'shaolin'], 세가: ['namgung', 'tang'], 흑도: ['sa', 'nokrim', 'river'], 마교: ['ma'], 개방: ['il'], 관: ['guan'], 빙궁: ['bingung'], 이웃: ['village', 'il_s'] }, WHERE = (process.argv.find(a => a.startsWith('--home=')) || '--home=산문').slice(7), HOME = WHERE.split(',').flatMap(k => SET[k]);
const N = +(process.argv[2] || 12), v = process.argv.includes('-v'), S = { 생: 0, 바람을품은생: 0, 걸림: 0, 혼자: 0, 헛짚음: 0, 접힘: 0, 강호: 0, 길까지: 0 }, kind = {}, plain = s => String(s || '').replace(/<[^>]+>/g, '');
const SETS = {}, JOBN = {}, OPEN = {}; let asks = 0, opened = 0;
const EV = new Set(D.DEED.map(d => 'mind_' + d.id).concat(['go', 'road', 'back'].map(k => 'mind_roam_' + k)));
for (let i = 0; i < N; i++) {
  const P = V2.create({ seed: 900 + i, start: HOME[i % HOME.length] }), seen = []; let n = 0, g = LIFE.run(P), r = g.next();
  while (!r.done && n++ < 6000 && P.age < 45) {
    const q = r.value, t = q && q.talk; let a = 0;
    if (t && t.opts && EV.has(t.ev)) { asks++; if (t.opts.length > 4) bad.push(`${t.ev} 화면의 선택지 ${t.opts.length}`); const src = (D.DEED.find(d => 'mind_' + d.id === t.ev) || D.ROAM[t.ev.slice(10)]), cond = new Set([...src.play.matchAll(/^\* \[[^\]]+\].*-> ([^/\n]+)$/gm)].map(m => m[1].trim())); const oc = OPEN[t.ev] = OPEN[t.ev] || [0, 0]; oc[1]++; if ((t.go || []).some(x => cond.has(x))) { opened++; oc[0]++; } (SETS[t.ev] = SETS[t.ev] || new Set()).add((t.go || []).join('/')); }
    if (t) { if (EV.has(t.ev)) seen.push(`  [${P.age}세 ${P.month}월] <${t.title}> ` + t.beats.map(b => (b.who ? b.who + ': ' : '') + plain(b.t)).join(' / ') + (t.opts ? '\n     ? ' + t.opts.join(' | ') : '')); a = t.opts ? Math.floor(P.R() * t.opts.length) : 0; }
    else if (q && q.opts) a = LIFE.autoPick(P, q.opts, P.R); r = g.next(a);
  }
  const m = P.v2.mind; S.생++; if (m && Object.keys(m.p).length) S.바람을품은생++;
  for (const id in (m && m.j) || {}) JOBN[m.j[id].k || '없음'] = (JOBN[m.j[id].k || '없음'] || 0) + 1;
  for (const x of m ? m.why : []) { if (x.d === 'roam') { S.강호++; if (x.out) S.길까지++; continue; } kind[x.d] = (kind[x.d] || 0) + 1; if (x.out === '혼자') S.혼자++; else if (x.out === '헛짚음') S.헛짚음++; else if (x.out) S.걸림++; else S.접힘++; }
  if (v && m) { console.log(`== 생 ${900 + i} ${P.name} ${P.age}세 ${P.member ? P.member.fid : '-'}`); m.why.forEach(x => console.log('  까닭', JSON.stringify(x))); console.log(seen.join('\n')); }
}
if (HOME.includes('jeong')) { // 낌새를 보고 먼저 찾아갔을 때: 첫머리가 달라지고, 계획이 비고, 기억과 뒷소식이 남는다
  let ok = 0; for (let i = 0; i < 6 && !ok; i++) {
    const P = V2.create({ seed: 902 + i * 4, start: 'jeong' }); let n = 0, g = LIFE.run(P), r = g.next(); while (!r.done && n++ < 3000 && P.age < 40 && !(P.v2.mind && P.v2.mind.plan)) { const q = r.value, t = q && q.talk; r = g.next(t ? 0 : q && q.opts ? LIFE.autoPick(P, q.opts, P.R) : 0); }
    const m = P.v2.mind, pl = m && m.plan, b = pl && P.bonds.find(x => x.id === pl.id); if (!pl) continue; const h = LIFE.WILL.visit(P, b); let x = h.next(); if (x.done) continue; ok = 1;
    const d = D.DEED.find(q => q.id === pl.d); const first = String(d.play).split('\n').find(l => l.startsWith('[먼저물음]')).slice(7, 15).trim(); if (!x.value.talk || x.value.talk.beats[0].t.slice(0, 4) !== first.replace('{who:이가}', b.name).slice(0, 4)) bad.push('먼저 물었는데 첫머리가 그대로다 ' + pl.d);
    let k = 0; while (!x.done && k++ < 40) x = h.next(0); if (m.plan) bad.push('들은 뒤에도 계획이 남았다'); if (!m.after.some(a => a.id === b.id)) bad.push('뒷소식이 잡히지 않았다'); if (!(b.mem || []).some(e => e.t === d.t)) bad.push('기억이 남지 않았다'); if (!m.why.some(w => w.first)) bad.push('먼저 물은 기록이 없다');
  }
  if (!ok) bad.push('먼저 찾아갈 자리가 한 번도 없었다');
}
console.log('물은 화면', asks, '내 처지나 곁의 사람이 연 길이 섞인 화면', opened, '소임', JSON.stringify(JOBN));
console.log('선택지 조합', JSON.stringify(Object.fromEntries(Object.entries(SETS).map(([k, x]) => [k.slice(5), x.size]))));
console.log('길이 열린 화면/물은 화면', JSON.stringify(Object.fromEntries(Object.entries(OPEN).map(([k, x]) => [k.slice(5), x.join('/')]))));
for (const k in OPEN) if (OPEN[k][1] >= 5 && OPEN[k][0] / OPEN[k][1] < 0.4) bad.push(`${k} 내 처지가 길을 여는 화면이 너무 적다 ${OPEN[k].join('/')}`); // 규칙 M12
console.log('출발지', HOME.join(' ')); console.log(JSON.stringify(S), JSON.stringify(kind)); if (N >= 12 && !S.걸림) bad.push('실제 생에서 한 번도 걸리지 않았다'); if (N >= 12) for (const h of WHERE.split(',')) if (!D.DEED.some(d => (d.집 || '산문') === h && kind[d.id])) bad.push('그 집의 일이 한 번도 나지 않았다 ' + h);
if (bad.length) { console.log([...new Set(bad)].join('\n')); process.exit(1); } console.log(`사람의 판단: 거는 일 ${D.DEED.length}, 바람 ${WANTS.length}, 문제 0`);
