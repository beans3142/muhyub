// 옛 저장을 이어 산다. 자료에 사람이 늘거나 줄어도 전에 저장한 생이 끝까지 가야 한다(2026-12-31: 인물이 바뀐 뒤 옛 저장이 이듬해로 넘어가지 못했다)
//  세상의 명부에서 몇 사람을 빼고(그 뒤에 더해진 사람), 자료에 없는 사람과 벗인 채로(그 뒤에 지워진 사람) 생을 끝까지 돌린다
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict'), R = path.join(__dirname, '../..') + '/'; global.window = global;
for (const m of fs.readFileSync(R + 'v2/index.html', 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) require(R + m[1]); LIFE.init();
let lives = 0; for (const [seed, auto] of [[7, true], [9, false], [11, true]]) { const P = V2.create({ seed, start: 'village' }), g = LIFE.run(P); let r = g.next(), n = 0, old = null; P.auto = auto;
  while (!r.done && n++ < 2e5) { if (P.age >= 20 && !old) { const X = P.world.v2, ids = Object.keys(X.people); old = [ids[3], ids[40], ids[ids.length - 2]]; for (const id of old) delete X.people[id]; X.people.gone_person = { id: 'gone_person', name: '없는이', born: 1490, diedY: null, alt: null, peer: true }; const b = P.bonds.find(q => q.alive !== false); P.bonds.push(Object.assign({}, b, { id: 'n99999', name: '없는이', v2id: 'gone_person', sex: 'f', rels: ['벗'], bond: 70 })); }
    const v = r.value; r = g.next(v && v.ask ? (v.input ? null : LIFE.autoPick(P, v.options || [], P.R)) : undefined); }
  assert(r.done && !P.alive, `씨앗 ${seed}: 생이 끝나지 않았다`); assert(old, `씨앗 ${seed}: 스무 살 전에 끝나 재지 못했다`); for (const id of old) assert(P.world.v2.people[id], `씨앗 ${seed}: ${id}가 명부에 돌아오지 않았다`); lives++; }
console.log(`old saves: ${lives} lives finished after people were added to and removed from the data`);
