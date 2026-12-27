// 주연의 옷 검사(src/data/characters/cast-wear.js). node tests/checks/check_cast_wear.cjs
// 1) 옷 표의 장면 id가 실제 대본에 있다  2) 채택한 서른여섯 장이 저마다 뜨는 처지가 있고 고르는 그림은 모두 채택본이다  3) 나이에 안 맞는 옷이 없다  4) 혼례 장면이 엔진에서 실제로 이어진다
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), root = path.join(__dirname, '..', '..');
global.window = global; global.npcFace = () => 'ordinary'; global.esc = s => String(s);
const html = fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) if (/^src\/(data|engine)\//.test(m[1])) vm.runInThisContext(fs.readFileSync(path.join(root, m[1]), 'utf8'), { filename: m[1] });
vm.runInThisContext(fs.readFileSync(path.join(root, 'src/ui/cast-visuals.js'), 'utf8'));
LIFE.init();
const LV = LIFE.LEV, IDS = ['위소청', 'pr_dang_somi', '당설'], PRE = { 위소청: 'V2_wisocheong', pr_dang_somi: 'V2_dangsomi', 당설: 'V2_dangseol' };
const evs = id => new Set([].concat(LEAD_EV[id], LEAD_BIT[id], LEAD_TOPIC[id]).map(e => e.id));
for (const id of IDS) { const all = evs(id), seen = new Set(); for (const [k, l] of Object.entries(V2_CAST_WEAR.EV[id])) for (const ev of l) { assert.ok(all.has(ev), `${id} ${k}: 없는 장면 ${ev}`); assert.ok(!seen.has(ev), `${id}: 두 옷에 적힌 장면 ${ev}`); seen.add(ev); } }
for (const ev of V2_CAST_WEAR.HOME) assert.ok(evs('위소청').has(ev), 'HOME: 없는 장면 ' + ev);
// 채택본: scripts/assets/import_lead_outfits.py와 docs/assets의 채택 목록에서 게임에 들어간 이름
const OK = { 위소청: ['_s0', '_s1', '', '_s3', '_s4', '_s1_daily', '_daily', '_farm', '_tianshan', '_league', '_league2', '_wed1', '_wed'],
  pr_dang_somi: ['_s0', '_s1', '', '_s3', '_s4', '_silk', '_red', '_teal', '_ochre', '_navy', '_outing', '_plum', '_war', '_wed'], 당설: ['_s0', '_s1', '', '_s3', '_s4', '_silk', '_clinic', '_league', '_war'] };
const AGE = { _farm: [6, 12], _s1_daily: [13, 22], _daily: [23, 37], _wed1: [18, 22], _wed: [18, 47], _tianshan: [23, 37], 위소청_league: [40, 49], 당설_league: [18, 37], _league2: [50, 58], _silk: [18, 37], _red: [23, 37], _teal: [23, 37], _ochre: [23, 37], _navy: [23, 37], _outing: [23, 37], _plum: [16, 37], _clinic: [18, 37] };
const yearOf = e => { const r = e.y || ((e.if || '').match(/해:(\d+)-(\d+)/) || []).slice(1).map(Number); return r.length ? r : [1490, 1590]; };
const got = {};
for (const id of IDS) {
  const p = LV.PERSON[id], hit = got[id] = new Map(), list = [null].concat(LEAD_EV[id], LEAD_BIT[id], LEAD_TOPIC[id]);
  for (let y = p.born + 6; y <= p.born + 78; y++) for (const war of [false, true]) for (const fid of [null, 'tang']) for (const lover of [false, true]) for (const e of list) {
    if (e) { const [a, b] = yearOf(e); if (y < a || y > b) continue; if (war && !e.war && e.at !== 'front') continue; }
    const firedSet = {}; for (const [k, v] of [['tianshan_raid', 1517], ['league_15', 1533], ['league_16', 1566]]) if (y >= v) firedSet[k] = v;
    const P = { v2: {}, year: y, bonds: [], chain: war ? { id: 'war' } : null, member: fid ? { fid } : null, world: { v2: { firedSet, people: {} } } }, n = { name: p.name, v2id: id, age: y - p.born, rels: lover ? ['정인'] : [], bond: 10 };
    for (const q of e ? [{ id, ev: e.id }] : [null, { out: true }, { lethal: true }]) {
      const art = npcFace(n, P, q), suf = art.slice(PRE[id].length), age = y - p.born; assert.ok(art.startsWith(PRE[id]) && OK[id].includes(suf), `${id} ${e && e.id} ${age}세: ${art}`);
      const lim = AGE[id + suf] || AGE[suf]; if (lim) assert.ok(age >= lim[0] && age <= lim[1], `${id} ${art}: ${age}세 ${e && e.id}`); if (!hit.has(suf)) hit.set(suf, new Set()); hit.get(suf).add(e ? e.id : JSON.stringify(q));
    }
  }
  const none = OK[id].filter(s => !hit.has(s)); assert.deepEqual(none, [], `${id}: 한 번도 안 뜨는 그림`);
  for (const s of OK[id]) assert.ok(fs.existsSync(path.join(root, 'assets/chars', PRE[id] + s + '.png')) && fs.existsSync(path.join(root, 'assets/thumbs', PRE[id] + s + '.webp')), PRE[id] + s);
}
assert.equal(Object.values(OK).flat().length, 36);
// 남의 장면에 나온 주연은 그 장면의 옷 표를 쓰지 않는다
{ const P = { v2: {}, year: 1526, bonds: [], world: { v2: {} } }; assert.notEqual(npcFace({ name: '당소미' }, P, { id: '당설', ev: 'wedday' }), 'V2_dangsomi_wed'); }
// 혼례: 청혼으로도, 대본 안에서도 혼례 장면이 바로 이어진다. 배 위에서 혼인한 당소미에게는 오지 않는다
const live = seed => { for (let t = 0; t < 8; t++) { const P = V2.create({ seed: seed + t * 1009, start: V2.START_IDS[0], sex: 'm' }); P.auto = true; const g = LIFE.run(P); let r = g.next(), k = 0; while (!r.done && P.age < 8 && k++ < 3000) { const o = r.value && r.value.options; r = g.next(o ? LIFE.autoPick(P, o, P.R) : null); } if (P.alive && !r.done) return P; } throw Error('산 사람이 없다'); };
const drain = (g, pick) => { const out = []; let r = g.next(), k = 0; while (!r.done && k++ < 300) { const t = r.value.talk; if (t && t.first) out.push({ ev: t.ev, art: npcFace(t.npc, LIFE._curP, t) }); r = g.next(t && t.opts ? pick(t) : r.value.options ? 0 : null); } assert.ok(r.done, '끝나지 않는다'); return out; };
const body = (id, y, bond) => { const P = live(4100 + y), p = LV.PERSON[id]; Object.assign(P, { auto: false, age: 30, year: y, month: 5, spouse: null, hurt: 0, chain: null }); P.bonds = P.bonds.filter(b => !b.rels.includes('배우자')); LIFE._curP = P; P.card = P.card || { lines: [] }; const n = LV.peer(id) ? V2.meetPeer(P, p, '아는 사람') : V2.meetV2(P, p, '아는 사람'); Object.assign(n, { bond, age: y - p.born, alive: true }); n.rels = ['정인']; return { P, n }; };
for (const [id, y, art] of [['위소청', 1514, 'V2_wisocheong_wed1'], ['위소청', 1524, 'V2_wisocheong_wed'], ['pr_dang_somi', 1524, 'V2_dangsomi_wed']]) { const { P, n } = body(id, y, 80), l = drain(LIFE._in.wed(P, n), () => 0); assert.deepEqual(l, [{ ev: 'wedday', art }], id + y); assert.ok(n.rels.includes('배우자')); }
{ const { P, n } = body('위소청', 1520, 80), e = LEAD_EV.위소청.find(e => e.id === 'wed'), l = drain(LV.play(P, '위소청', e, 5), () => 0); assert.deepEqual(l.map(x => x.ev), ['wed', 'wedday']); assert.ok(P.spouse === n); assert.ok(P.card.lines.concat(P.log.flatMap(c => c.lines)).some(l => /메밀 베개를 두 개/.test(l.t))); }
{ const { P, n } = body('pr_dang_somi', 1518, 80), e = LEAD_EV.pr_dang_somi.find(e => e.id === 'branch'); P.v2.start = 'jeong'; P.member = null; const l = drain(LV.play(P, 'pr_dang_somi', e, 5), () => 0); assert.ok(P.spouse === n, '배 위의 혼인'); assert.deepEqual(l.map(x => x.ev), ['branch']); }
{ const { P, n } = body('당설', 1525, 80); assert.deepEqual(drain(LIFE._in.wed(P, n), () => 0), []); }
for (const id of IDS) console.log(LV.PERSON[id].name, [...got[id]].map(([s, l]) => `${s || '(바탕)'}:${l.size}`).join(' '));
console.log('cast wear passed: 36 pictures reachable, scene ids exist, ages fit, weddings follow');
