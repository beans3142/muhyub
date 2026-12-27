// 정파·사파·마교 소속 사람들의 그림이 한 생 안에서 얼마나 겹치나, 어떤 역할에 어떤 그림이 나오나(2026-12-09 사용자 QA: 정파·마교 그림 중복과 안 어울리는 그림)
// node scripts/audits/audit_faction_faces.js [생 수]  → _workspace/faction_faces.json
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path');
const root = path.join(__dirname, '..', '..');
const ctx = vm.createContext({ console, Set, Map, localStorage: { getItem: () => null, setItem() {} }, document: {} }); ctx.window = ctx;
for (const [, f] of fs.readFileSync(path.join(root, 'scripts', 'lib', 'base_scripts.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
const R = s => vm.runInContext(s, ctx), N = +(process.argv[2] || 120), LIFE = ctx.LIFE; LIFE.init && LIFE.init();
const face = R('npcFace'), facDef = R('L.facDef'), plain = id => String(id || '').split('~')[0];
const out = { 정: { people: 0, dupPeople: 0, use: {}, roles: {} }, 사: { people: 0, dupPeople: 0, use: {}, roles: {} }, 마: { people: 0, dupPeople: 0, use: {}, roles: {} } };
for (let i = 0; i < N; i++) {
  const P = LIFE.create({ seed: 7000 + i * 7919, noWorld: true }); P.auto = true;
  const gen = LIFE.run(P); let r = gen.next(), g = 0; const who = new Map();
  const look = n => { if (!n || !n.name || !n.fid) return; const f = facDef(n.fid); if (!f || !out[f.t]) return; const id = face(n, P); if (!id) return; who.set(n.name, { t: f.t, fid: n.fid, role: n.role || '', art: plain(id), sex: n.sex, age: n.age }); };
  while (!r.done && g++ < 100000) { const v = r.value || {}; for (const n of [v.who, v.npc, ...(v.people || [])]) look(n); r = gen.next(v.ask && v.options ? Math.floor(P.R() * v.options.length) : undefined); }
  for (const b of P.bonds || []) look(b);
  const byArt = {};
  for (const [nm, x] of who) { (byArt[x.t + x.art] = byArt[x.t + x.art] || []).push(nm); const o = out[x.t]; o.people++; o.use[x.art] = (o.use[x.art] || 0) + 1; const rk = x.role.replace(/[0-9]/g, '') + ' → ' + x.art; o.roles[rk] = (o.roles[rk] || 0) + 1; }
  for (const [k, l] of Object.entries(byArt)) if (l.length > 1) out[k[0]].dupPeople += l.length;
}
for (const [t, o] of Object.entries(out)) {
  const arts = Object.entries(o.use).sort((a, b) => b[1] - a[1]);
  console.log(`\n[${t}파] 사람 ${o.people}명, 한 생에서 남과 같은 그림인 사람 ${o.dupPeople}명 (${(100 * o.dupPeople / Math.max(1, o.people)).toFixed(0)}%), 쓰인 그림 ${arts.length}장`);
  console.log(' 많이 쓰인 그림:', arts.slice(0, 25).map(([k, v]) => `${k}×${v}`).join(' '));
  console.log(' 역할→그림 상위:', Object.entries(o.roles).sort((a, b) => b[1] - a[1]).slice(0, 30).map(([k, v]) => `${k}×${v}`).join(' | '));
}
fs.mkdirSync(path.join(root, '_workspace'), { recursive: true });
fs.writeFileSync(path.join(root, '_workspace', 'faction_faces.json'), JSON.stringify(out, null, 1));
