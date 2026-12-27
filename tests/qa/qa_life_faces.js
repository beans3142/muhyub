// 플레이 QA용: 소속 계열(정·사·마)에 든 생을 골라 그 생의 인연과 만난 사람의 그림을 모은다 → _workspace/qa_lives.json
// node tests/qa/qa_life_faces.js <계열 정|사|마> [생 수] [나이]  (그림 묶음은 tests/qa/qa_life_sheet.py로 그린다)
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const root = path.join(__dirname, '..', '..');
const ctx = vm.createContext({ console, Set, Map, localStorage: { getItem: () => null, setItem() {} }, document: {} }); ctx.window = ctx;
for (const [, f] of fs.readFileSync(path.join(root, 'scripts', 'lib', 'base_scripts.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
const R = s => vm.runInContext(s, ctx), [T, NN, AGE] = [process.argv[2] || '마', +(process.argv[3] || 4), +(process.argv[4] || 999)], LIFE = ctx.LIFE; LIFE.init && LIFE.init();
const face = R('npcFace'), age = R('npcAge'), facDef = R('L.facDef'), out = [];
for (let i = 0; i < 3000 && out.length < NN; i++) {
  const P = LIFE.create({ seed: 31000 + i * 7919, noWorld: true }); P.auto = true;
  const gen = LIFE.run(P); let r = gen.next(), g = 0; const seen = new Map();
  const look = n => { if (!n || !n.name || seen.has(n.name)) return; const id = face(n, P); if (id) seen.set(n.name, { name: n.name, role: n.role || '', age: age(n, P), sex: n.sex, fid: n.fid || '', art: String(id).split('~')[0], at: P.age }); };
  while (!r.done && g++ < 100000 && P.age < AGE) { const v = r.value || {}; for (const n of [v.who, v.npc, ...(v.people || [])]) look(n); r = gen.next(v.ask && v.options ? Math.floor(P.R() * v.options.length) : undefined); }
  const f = P.member && facDef(P.member.fid);
  if (!f || f.t !== T) continue;
  for (const b of P.bonds || []) if (b.name) seen.set(b.name, { name: b.name, role: b.role || '', age: age(b, P), sex: b.sex, fid: b.fid || '', art: String(face(b, P) || '').split('~')[0], at: P.age, bond: 1 });
  out.push({ seed: 31000 + i * 7919, fac: f.n, age: P.age, people: [...seen.values()].filter(x => x.art && !/^P_/.test(x.art)) });
  console.log(out.length, f.n, P.age, seen.size);
}
fs.writeFileSync(path.join(root, '_workspace', 'qa_lives.json'), JSON.stringify(out));
