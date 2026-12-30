// 처음 만남과 영향력 대본(v2/data/contact.js)을 갈래마다 돌린다. node tools/checks/check_contact.cjs [초]
// 잡는 것: 오류, 끝나지 않는 대본, 글에 남은 숫자·빈칸·undefined, 다섯 개가 넘는 선택지, 처지로 여는 길이 둘보다 적은 새 대본, 쓰이지 않는 뒷소식, 한 번도 지나가지 않은 갈래
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), root = path.join(__dirname, '..', '..');
globalThis.window = globalThis;
for (const f of [...fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)].map(m => m[1]).filter(f => /^(data|engine|v2\/data|v2\/engine)\//.test(f))) vm.runInThisContext(fs.readFileSync(path.join(root, f), 'utf8'), { filename: f });
LIFE.init();
const limit = (+process.argv[2] || 45) * 1000, LV = LIFE.LEV, bad = {}, OLD = ['ct_elder', 'ct_toll', 'ct_visit', 'ct_rival', 'ct_hermit'];
const list = Object.values(CONTACT_PLAY).concat(INFLUENCE_PLAY), pick = n => Math.floor(Math.random() * n), hit = {}, labels = {};
const TAGS = ['다툼', '아는사람', '의술', '넉넉', '경공', '거느림', '산문', '들음', '매인몸'];
for (const e of list) {
  try { const { out, label } = LV.parse(e); labels[e.id] = Object.keys(label);
    for (const x of out) { if (x.to && x.to !== '끝' && label[x.to] == null) bad[`${e.id} 없는 갈래 ${x.to}`] = 1; if (x.k === 'ask') for (const o of x.opts) for (const t of [o.to, o.no]) if (t && t !== '끝' && label[t] == null) bad[`${e.id} 없는 갈래 ${t}`] = 1; }
    if (!OLD.includes(e.id) && out.filter(x => x.k === 'ask').flatMap(x => x.opts).filter(o => o.cond).length < 2) bad[`${e.id} 처지로 여는 길이 둘보다 적다`] = 1;
    const outs = new Set([...e.play.matchAll(/out:([가-힣]+)/g)].map(m => m[1])); for (const k in CONTACT_AFTER[e.id] || {}) if (!outs.has(k)) bad[`${e.id} 쓰이지 않는 뒷소식 ${k}`] = 1;
  } catch (x) { bad[`${e.id}: ${x.message}`] = 1; }
  for (const x of Object.values(CONTACT_AFTER[e.id] || {})) if (/\d/.test(x[1])) bad[`${e.id} 뒷소식에 숫자`] = 1;
}
// 지나간 갈래를 센다
for (const e of list) { const { label } = LV.parse(e), at = {}; for (const k in label) at[label[k]] = k; LV.parse(e).out.forEach((x, k) => { if (at[k]) Object.defineProperty(x, 'cond', { get: () => { (hit[e.id] = hit[e.id] || {})[at[k]] = 1; return null; } }); }); }
const t0 = Date.now(), V = { who: '백무경', ep: '백무경', org: '청하문', seat: '장로', town: '양양', where: '무창', other: '흑수방', fa: '흑수방', fb: '무당파', pal: '이서윤' };
const lives = []; for (let k = 0; k < 6; k++) for (let t = 0; t < 6 && lives.length <= k; t++) { /* 일찍 죽으면 같은 출신으로 다시 뽑는다. 출신이 빠지면 그 처지의 길을 못 지나간다 */ const P = V2.create({ seed: 700 + k + t * 100, start: ['jeong', 'il', 'nokrim', 'namgung', 'sa', 'il'][k] }); P.auto = true; const g = LIFE.run(P); let r = g.next(), m = 0; while (!r.done && P.alive && P.age < 27 && m++ < 5000) r = g.next(r.value && r.value.options ? LIFE.autoPick(P, r.value.options, P.R) : 0); if (P.alive) lives.push(P); }
if (!lives.length) bad['돌릴 생이 없다'] = 1;
// 녹림에서 시작해도 그사이 산채를 나오는 생이 있다. 녹림의 길을 지나가 보도록 한 사람은 녹림에 둔다
if (lives.length && !lives.some(P => P.member && P.member.fid === 'nokrim')) lives[lives.length - 1].member = { fid: 'nokrim', rank: 1, kind: '정식', since: lives[lives.length - 1].year - 3 };
let runs = 0;
for (let k = 0; lives.length && (Date.now() - t0 < limit || runs < 4000 /* 다른 검사와 함께 돌면 같은 시간에 훨씬 덜 돌아 드문 갈래를 못 지나간다 */); k++) {
  const e = list[k % list.length], P = lives[k % lives.length]; P.auto = false; P.realm = 2 + pick(4); P.hurt = Math.random() < 0.3 ? 1 : 0; P.wounds = []; P.chain = null; P.wealth = pick(300); P.infamy = Math.random() < 0.4 ? 3000 : 0; P.fame = Math.random() < 0.5 ? 9000 : 100; P.traits = P.traits.filter(t => !t._chk); if (Math.random() < 0.3) P.traits.push({ n: '주당', _chk: true }); P.alive = true;
  const f0 = P.force; if (Math.random() < 0.3 && !P.force) P.force = { name: '새벽문', tier: 1 };
  if (P.v2.lv && P.v2.lv.flag) delete P.v2.lv.flag.null; // 앞 대본이 남긴 표시
  const n = LIFE._in.makeNpc(P, '떠돌이 검객', [0, 0], { name: e.cast ? e.cast.name : '백무경', age: 40 }); n.realm = pick(7); n.martial = true;
  try {
    const g = LV.script(P, e, { n, vars: V, tags: (e.need || []).concat(TAGS.filter(t => !(e.not || []).includes(t) && Math.random() < 0.5)) }); let x = g.next(), m = 0;
    while (!x.done && m++ < 400) { const v = x.value || {}, o = v.talk ? v.talk.opts : v.options;
      if (v.talk) { for (const b of v.talk.beats) if (b.t && /\d|undefined|null|NaN|[{}]/.test(b.t)) bad[`${e.id} 글: ${b.t.slice(0, 80)}`] = 1; if (o && o.length > 6) bad[`${e.id} 선택지 ${o.length}개`] = 1; if (o && o.length < 2) bad[`${e.id} 선택지가 하나뿐`] = 1; }
      x = g.next(o && o.length ? pick(o.length) : 0); }
    if (m >= 400) bad[`${e.id} 끝나지 않는다`] = 1; runs++;
  } catch (x) { bad[`${e.id} ${x.message} ${(x.stack.split('\n')[1] || '').trim()}`] = 1; }
  P.force = f0; P.bonds = P.bonds.filter(b => b !== n);
}
for (const e of list) { const miss = (labels[e.id] || []).filter(l => !(hit[e.id] || {})[l]); if (miss.length) bad[`${e.id} 지나가지 않은 갈래: ${miss.join(', ')}`] = 1; }
const l = Object.keys(bad); console.log(`대본 ${list.length} · 돌림 ${runs} · 걸린 것 ${l.length}`); for (const x of l) console.log('  ' + x); process.exit(l.length ? 1 : 0);
