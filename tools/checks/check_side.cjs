// 사이드 스토리를 갈래마다 무작위로 끝까지 돌린다. node tools/checks/check_side.cjs [이야기 id] [초]
// 잡는 것: 오류, 끝나지 않는 이야기, 글에 남은 숫자·빈칸·undefined, 다섯 개 넘는 선택지. 찍는 것: 결말과 표시마다 몇 번 지나갔는지(한 번도 안 지나간 갈래를 찾는 데 쓴다)
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), root = path.join(__dirname, '..', '..');
globalThis.window = globalThis;
for (const f of [...fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)].map(m => m[1]).filter(f => /^(data|engine|v2\/data|v2\/engine)\//.test(f))) vm.runInThisContext(fs.readFileSync(path.join(root, f), 'utf8'), { filename: f });
LIFE.init();
const only = process.argv[2] && process.argv[2] !== 'all' ? process.argv[2] : null, limit = (+process.argv[3] || 45) * 1000;
const list = SIDE_STORY.filter(s => !only || s.id === only), bad = {}, seen = {}, STARTS = ['jeong', 'il', 'nokrim', 'shaolin', 'namgung', 'sa'];
if (!list.length) { console.log('그런 이야기가 없다'); process.exit(1); }
const t0 = Date.now(), pick = n => Math.floor(Math.random() * n);
for (const s of list) for (const p of Object.values(s.plays || {})) try { LIFE.LEV.parse(p); } catch (e) { bad[`${s.id} ${p.id}: ${e.message}`] = 1; }
// 시간이 다 되어도 한 번도 못 본 이야기가 있으면 그것만 더 돌린다(주인공이 그 해 전에 죽으면 못 본다)
const left = () => list.filter(s => !seen[s.id] || !seen[s.id].돌림);
for (let k = 0, more; Date.now() - t0 < limit || (more = left()).length && Date.now() - t0 < limit * 4; k++) {
  const s = more ? more[k % more.length] : list[k % list.length], start = STARTS[Math.floor(k / list.length) % STARTS.length], P = V2.create({ seed: 4000 + k, start }); P.auto = true;
  const life = LIFE.run(P); let r = life.next(), m = 0; const year = s.y ? s.y[0] + 1 : 1512;
  while (!r.done && P.alive && P.year < year && m++ < 4000) r = life.next(r.value && r.value.options ? LIFE.autoPick(P, r.value.options, P.R) : 0);
  if (!P.alive) continue;
  const role0 = s.role, roles = s.roles || [role0(P)].filter(Boolean), age0 = s.age, covers = LIFE.REACH.covers;
  for (let j = 0; j < 6 && roles.length && P.alive; j++) {
    const role = roles[j % roles.length]; s.role = () => role; s.age = [0, 200]; LIFE.REACH.covers = () => true; P.hurt = 0; P.wounds = []; P.closed = 0; P.chain = null; P.realm = Math.max(P.realm, 2);
    P.v2.side = { done: {}, log: [], n: {} }; if (P.v2.lv && P.v2.lv.flag) delete P.v2.lv.flag.null; const queue = P.v2.queue; P.v2.queue = []; P.auto = false;
    const c = seen[s.id] = seen[s.id] || { 돌림: 0, 결말: {}, 표시: {} };
    try {
      for (const q of [{ id: s.id }].concat((s.later || []).map(x => ({ id: s.id, part: x.id })))) {
        if (q.part && !P.v2.queue.some(x => x.part === q.part)) continue;
        const it = LIFE.SIDE.scene(P, q, 8); let x = it.next(), n = 0;
        while (!x.done && n++ < 1200) { const v = x.value || {}, o = v.talk ? v.talk.opts : v.options;
          if (v.talk) { for (const b of v.talk.beats) if (b.t && /\d|undefined|null|NaN|[{}]/.test(b.t)) bad[`${s.id} 글: ${b.t.slice(0, 80)}`] = 1; if (o && o.length > 6) bad[`${s.id} 선택지 ${o.length}개: ${v.talk.title}`] = 1; }
          x = it.next(o && o.length ? pick(o.length) : 0); }
        if (n >= 1200) bad[`${s.id} 끝나지 않는다`] = 1; if (!P.alive) break;
      }
    } catch (e) { bad[`${s.id} ${e.message} ${(e.stack.split('\n')[1] || '').trim()}`] = 1; }
    const L = P.v2.side.log[0]; if (L) { c.돌림++; const end = P.alive ? L.end || L.out : '내가 죽음'; c.결말[end] = (c.결말[end] || 0) + 1; for (const t of L.tags) c.표시[t] = (c.표시[t] || 0) + 1; }
    P.v2.queue = queue; P.auto = true;
  }
  s.role = role0; s.age = age0; LIFE.REACH.covers = covers;
}
for (const id in seen) console.log(id, JSON.stringify(seen[id]));
for (const s of list) if (!seen[s.id] || !seen[s.id].돌림) bad[`${s.id} 한 번도 못 돌렸다(roles를 적어 두었는지 본다)`] = 1;
// 대본의 능력치 이름. 게임에 없는 이름(언변·경공·담력)을 쓰면 판정이 능력과 상관없이 굴러가고 성장은 조용히 사라진다(2026-12-26)
{ const fs = require('fs'), path = require('path'), ST = new Set('근력 근질 발경 순발 지속 반응 체력 강골 회복 정교 유연 수읽기 이해 지략 학식 정신력 의지 성품'.split(' '));
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : /\.js$/.test(e.name) ? [path.join(d, e.name)] : []);
  for (const f of walk(path.resolve(__dirname, '../../v2/data'))) { const t = fs.readFileSync(f, 'utf8'), at = i => `${path.basename(f)}:${t.slice(0, i).split('\n').length}`;
    for (const m of t.matchAll(/\(([가-힣]+) \d+\) *->/g)) if (!ST.has(m[1]) && m[1] !== '풍모' && !(/calling/.test(f) && LIFE.CALL.SK[m[1]])) bad[`${at(m.index)} 없는 능력치로 판정: ${m[1]}`] = 1;
    for (const m of t.matchAll(/~[^\n]*?grow:([가-힣]+)/g)) if (!ST.has(m[1])) bad[`${at(m.index)} 없는 능력치 성장: ${m[1]}`] = 1; } }
const l = Object.keys(bad); console.log(`걸린 것 ${l.length}`); for (const x of l) console.log('  ' + x); process.exit(l.length ? 1 : 0);
