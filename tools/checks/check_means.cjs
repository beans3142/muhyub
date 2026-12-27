// 내가 가진 것으로 여는 길(data/more_*.js) 검사. node tools/checks/check_means.cjs
// 모든 처지를 연 채 길마다 성공·실패 글을 펴 보고 조사 표기·빈 칸·숫자·겹치는 id·없는 장면을 잡는다. 문(engine/events/door.js)에 적힌 갈래가 실제로 있는지도 본다
const fs = require('fs'), path = require('path'), vm = require('vm'); global.window = global; process.env.MEANS_STRICT = '1';
const root = path.join(__dirname, '..', '..');
for (const f of [...fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)].map(m => m[1]).filter(f => /^(data|engine|v2\/data|v2\/engine)\//.test(f))) vm.runInThisContext(fs.readFileSync(path.join(root, f), 'utf8'), { filename: f });
LIFE.init();
const K = LIFE.MEANS, bad = [], CAN = ['근력', '순발', '체력', '정교', '유연', '반응', '지속', '이해', '수읽기', '학식', '지략', '언변', '의지', '정신력', '성품', '풍모', '위압', '은신'];
for (const k of ['doc', 'rich', 'realm', 'fit', 'light', 'men', 'fame', 'feared', 'read', 'sharp', 'strong', 'tongue', 'close', 'scar', 'trait']) K[k] = () => true;
let paths = 0, sides = 0;
const mk = (n, bond) => ({ name: n, sex: 'f', age: 30, bond: bond || 50, realm: 4, rels: ['벗'], role: '의원', alive: true });
for (const key of Object.keys(G_MORE())) {
  const [id, h] = key.split('/'), D = ACTS[id];
  if (!D || (h !== '*' && !D.happen.some(x => x.id === h))) { bad.push(`${key}: 그런 장면이 없다`); continue; }
  const kinds = id === 'px_rumor' ? Object.keys(RUMORS) : [null], ids = new Set();
  for (const kind of kinds) for (const R of [0.1, 0.99]) {
    const P = V2.create({ seed: 7, start: 'jeong' }); P.realm = 3; P.bonds.push(mk('강한별'), mk('유소원')); P.R = () => R; P.wealth = 100;
    const c = { P, me: LIFE.ACT.me(P), b: 'sect', a: { kind, go: {}, away: true, blood: true, done: () => {}, n: mk('유소원') }, cast: {}, label: {} };
    const src = String(D.happen.find(x => h === '*' || x.id === h).open || '') + JSON.stringify(D.happen.map(x => x.open));
    for (const s of ['n', 'a', 'b', 'f', 'o', 'k', 'ln', 'sib', 'sp', 'peer', 'bd', 'role', 'place', 'w', 'who', 'r', 'm', 'e', 'el', 'foe', 'item', 'pill', 'yard', 'h', 'word', 'top', 'seat']) { c.cast[s] = mk('송지안'); c.label[s] = '송지안'; }
    for (const o of K.open(c, id, h)) {
      paths++; if (!/^x_/.test(o.id)) bad.push(`${key}: id ${o.id}`); if (R === 0.1 && !kind) { if (ids.has(o.id)) bad.push(`${key}: 겹친 id ${o.id}`); ids.add(o.id); }
      if (o.c && !CAN.includes(o.c)) bad.push(`${key}: 없는 능력치 ${o.c}`);
      for (const ok of [true, false]) {
        const z = o.res(c, ok) || {}; sides++;
        const all = [o.t, o.hint || '', ...(z.beats || []).flat()].filter(x => typeof x === 'string');
        for (const t of all) {
          for (const m of t.matchAll(/\{(\w+)(?:\|([가-힣]+))?\}/g)) { if (!c.label[m[1]]) bad.push(`${key}: 칸 ${m[0]}`); if (m[2]) try { LIFE._in.J('송지안', m[2]); } catch (e) { bad.push(`${key}: 조사 ${m[0]}`); } }
          if (/\{[^}]*$|undefined|NaN/.test(t)) bad.push(`${key}: 깨진 글 ${t.slice(0, 40)}`); if (/\d/.test(t)) bad.push(`${key}: 숫자 ${t.slice(0, 40)}`);
        }
      }
    }
  }
}
function G_MORE() { return global.ACT_MORE || {}; }
for (const [id, v] of Object.entries(LIFE.DOOR_OUT)) if (ACTS[id] && Array.isArray(v)) for (const h of v) if (!ACTS[id].happen.some(x => x.id === h)) bad.push(`문 ${id}/${h}: 그런 갈래가 없다`);
const b = [1, 2, 3].map(i => ({ id: 'b' + i, t: '바탕' + i }));
for (let n = 1; n <= 4; n++) { const P = V2.create({ seed: 3, start: 'jeong' }); P.bonds.push(mk('강한별')); const c = { P, me: {}, a: {}, cast: {}, label: {} }, base = [...b, { id: 'b4', t: '바탕4' }].slice(0, n), r = K.widen(P, c, 'bd_debt', 'surety', base); if (r.length > 4 || r[0] !== base[0] || (n > 1 && r[r.length - 1] !== base[n - 1])) bad.push(`넷 넘거나 첫째·마지막이 빠짐(${n})`); }
console.log(`장면 ${Object.keys(G_MORE()).length} · 길 ${paths} · 펴 본 글 ${sides} · 걸린 것 ${new Set(bad).size}`); for (const x of new Set(bad)) console.log('  ' + x); process.exit(bad.length ? 1 : 0);
