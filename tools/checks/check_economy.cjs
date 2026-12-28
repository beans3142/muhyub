// 강호의 경제 검사(docs/design/systems/v2-economy.md 7절). 실행: node tools/checks/check_economy.cjs [생 수=12] [--show]
// 1 자료 · 2 같은 고을에서 사고팔아 남는 구멍 · 3 산지와 사건이 값에 드러나는가 · 4 사서 담고 먹고 입고 맡기고 갚고 선물하는 길 · 5 약재 길 대본의 모든 갈래 · 6 여러 신분의 생
global.window = global;
const fs = require('node:fs'), path = require('node:path'), root = path.join(__dirname, '..', '..');
require('../../v2/combat/engine/conditions.js');
for (const m of fs.readFileSync(path.join(root, 'v2/index.html'), 'utf8').matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) require(path.join(root, m[1]));
LIFE.init();
const args = process.argv.slice(2), N = +(args.find(a => /^\d+$/.test(a)) || 20), SHOW = args.includes('--show'), t0 = Date.now();
const E = LIFE.ECON, B = LIFE.BAG, GD = global.GOODS, fails = []; let seen = 0;
const ok = (c, m) => { seen++; if (!c) fails.push(m); return c; }, near = m => console.log(`${((Date.now() - t0) / 1000).toFixed(1)}초  ${m}`);
const DIGIT = /[0-9]/;

// 생을 어느 나이까지 굴린다. 물음에는 pick이 답한다
function live(start, seed, age, pick) {
  const P = V2.create({ seed, start }); P.auto = false; const g = LIFE.run(P); let r = g.next(), n = 0;
  while (!r.done && P.age < age && n++ < 60000) r = g.next(pick(r.value, P)); return { P, over: r.done || !P.alive };
}
const R = s => () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
const plain = rr => v => v && v.ask ? Math.floor(rr() * v.options.length) : v && v.talk && v.talk.options ? Math.floor(rr() * v.talk.options.length) : null;
const drive = (g, f) => { let r = g.next(), n = 0; while (!r.done && n++ < 400) r = g.next(f(r.value)); if (n >= 400) fails.push('끝나지 않는 물음'); return r.value; };

const split = require('../lib/split.cjs'); if (split.child) lives(); // 6의 생을 나눠 돌리고 합쳐서 판정한다. 나눠 도는 몫은 1~5를 건너뛴다

// ---------- 1 자료 ----------
for (const g of Object.values(GD)) {
  ok(!DIGIT.test(g.n + g.d), `${g.id}: 글에 숫자`); ok(g.d, `${g.id}: 묘사 없음`); ok(global.ECON_LANES[g.lane], `${g.id}: 물길 없음 ${g.lane}`); ok(g.art || g.ch, `${g.id}: 그림도 글자패도 없음`);
  if (g.art) ok(['webp', 'png', 'jpg'].some(x => fs.existsSync(path.join(root, 'art/items', g.art + '.' + x))), `${g.id}: 그림 파일 없음 ${g.art}`);
}
for (const [k, l] of Object.entries(global.ECON_LANES)) for (const [w, s] of Object.entries(l.say)) ok(s.length === 2 && !s.some(x => DIGIT.test(x)), `물길 ${k}/${w}: 말`);
// 최상급 영약은 정해 둔 자리에서만 나온다(docs/design/systems/v2-elixirs-beasts.md 1-9절). 다른 자리에서 새로 주면 여기서 걸린다
for (const g of Object.values(GD)) ok(!(g.g === '극품' && g.at.length && g.tags.includes('영약')), `${g.id}: 최상급 영약을 판다`);
for (const dir of ['data', 'data/evl', 'data/say', 'engine', 'engine/events', 'engine/relationships', 'engine/cultivation', 'engine/organizations', 'engine/combat', 'engine/world', 'v2/data', 'v2/data/side', 'v2/engine', 'v2/engine/activities', 'v2/engine/world', 'v2/engine/systems']) for (const f of fs.existsSync(path.join(root, dir)) ? fs.readdirSync(path.join(root, dir)).filter(f => f.endsWith('.js')) : []) {
  const at = `${dir}/${f}`, src = fs.readFileSync(path.join(root, at), 'utf8');
  for (const m of src.matchAll(/['";,]pill:([가-힣]+)/g)) ok(['최하품', '하품', '중품', '상품', '극품', '내단'].includes(m[1]), `${at}: 없는 영약 등급 ${m[0].slice(1)}`);
  if (at !== 'data/chainbook2.js') ok(!/['";,]pill:극품/.test(src), `${at}: 정해 두지 않은 자리에서 최상급 영약을 준다`);
  if (at !== 'v2/engine/systems/heir.js') ok(!/(give|eat|keep)Pill\(P, '극품'/.test(src), `${at}: 정해 두지 않은 자리에서 최상급 영약을 준다`);
}
near('자료');

// ---------- 견본 사람 ----------
const base = {}; for (const [s, sd] of [['jeong', 3], ['il_s', 5], ['namgung', 7], ['nokrim', 11], ['tang', 13], ['shaolin', 17], ['ma', 19]]) { for (let k = 0; k < 6 && !base[s]; k++) { const x = live(s, sd + k * 101, 21, plain(R(sd + k))); if (!x.over) base[s] = x.P; } ok(base[s], `${s}: 스물까지 산 견본이 없다`); }
const P0 = base.il_s; const free = P => { P.jail = null; P.captivity = null; P.chain = null; P.closed = null; P.hurt = 0; P.wounds = []; P.poison = 0; P.econ = null; P.flags.crippled = false; };
near('견본 사람');

// ---------- 2 차익 ----------
{ let worst = 0, what = '', shops = 0; const P = P0, keep = [P.place, P.region, P.year, P.fame];
  for (const [at, p] of Object.entries(global.PLACES2)) { if (!['성', '진', '관문'].includes(p.t)) continue;
    for (const y of [0, 7, 14]) { free(P); P.place = at; P.region = p.r; P.year = keep[2] + y; P.fame = y ? 3000 : keep[3]; P.wealth = 50000; const V = E.shops(P); for (const sh of V.list) { sh.who.trust = 5; shops++; }
      for (const sh of V.list) for (const x of E.stock(P, V, sh)) { if (!x.g || x.merit != null || x.empty) continue; ok(x.price > 0 && isFinite(x.price), `${at}/${sh.k}/${x.g}: 값 ${x.price}`); const low = x.price * 0.86, d = GD[x.g];
        const it = { id: 'q', g: x.g, n: d.n, tags: d.tags, q: d.g, hot: x.hot }; for (const s2 of V.list) { const o = E.offer(P, V, s2, it); if (o && o.v / low > worst) { worst = o.v / low; what = `${p.n} ${sh.k}에서 ${d.n} 사서 ${s2.k}에`; } } } } }
  [P.place, P.region, P.year, P.fame] = keep; ok(shops > 200, `가게 ${shops}`); ok(worst < 0.95, `같은 고을에서 남는다: ${what} ${worst.toFixed(2)}배`); near(`차익: 가게 ${shops}곳, 가장 잘 받아도 산 값의 ${worst.toFixed(2)}배 (${what})`); }

// ---------- 3 값의 까닭 ----------
{ const P = P0; free(P); let moved = 0, far = 0, tot = 0; const texts = new Set();
  const homes = l => global.ECON_LANES[l].run[0][0], away = l => global.ECON_LANES[l].run.slice(-1)[0][0];
  for (const l of Object.keys(global.ECON_LANES)) { if (l === 'local') continue; const id = Object.keys(GD).find(g => GD[g].lane === l); if (!id) continue; tot++; const pr = r => (global.REGIONS[r] || {}).price || 1.1; if (E.market(P, id, away(l)) / pr(away(l)) > E.market(P, id, homes(l)) / pr(homes(l)) * 1.3) far++;
    // 일어날 수 있는 일을 하나씩 일으켜 보고 길이 달라지는지 본다
    const X = P.world.v2, F = P.world.F, fs0 = X.firedSet, hz0 = P.world.hz, why = new Set(), look = () => { const s = E.lane(P, l, away(l)); why.add(s.s + s.k); texts.add(s.text); }; X.firedSet = {}; P.world.hz = []; look();
    const src = String(global.ECON_LANES[l].state); for (const m of src.matchAll(/'([a-z][a-z0-9_]+)'/g)) { X.firedSet = { [m[1]]: P.year }; look(); X.firedSet = {}; const f = F[m[1]]; if (f) { const w = f.war, a = f.alive; f.war = { with: 'x' }; look(); f.war = w; f.alive = false; look(); f.alive = a; } }
    for (const r of Object.keys(global.REGIONS)) for (const k of ['가뭄', '홍수', '마적', '역병', '왜구']) { P.world.hz = [[P.year, r, k]]; look(); } X.firedSet = fs0; P.world.hz = hz0; if (why.size > 1) moved++; else fails.push('어떤 일에도 안 움직이는 물길 ' + l); }
  ok(far === tot, `거리가 값에 안 드러나는 물길 ${tot - far}`); ok(moved >= Math.ceil(tot * 0.6), `사건에 움직이는 물길이 ${moved}/${tot}뿐`); 
  const h0 = E.market(P, 'hasuo', '강남'); for (const o of ['풀림', '굳음', '나눔', '빼앗김']) { E.settle(P, o); const v = E.market(P, 'hasuo', '강남'); ok(o === '풀림' ? v < h0 : o === '굳음' || o === '빼앗김' ? v > h0 : true, `결말 ${o}이 시세에 안 남는다 ${h0} ${v}`); }
  const heal = E.market(P, 'geumchang', '강남'); void heal; free(P); near(`까닭: 물길 ${tot}, 움직이는 길 ${moved}, 가게 말 ${texts.size}가지`); }

// ---------- 4 사서 쓰는 길 ----------
{ const P = P0; free(P); P.member = null; /* 문파 사람이면 그 문파 고을에서 약방 대신 문파 창고가 먼저 열린다 */ Object.assign(P, { place: 'hangzhou', region: '강남', wealth: 9000 }); P.realm = Math.max(P.realm, 1);
  const buyAt = (k, f, act = 'buy', more = {}) => { let step = 0, got = null; drive(E.visit(P), v => { const m = v && v.market; if (!m) return 0; if (m.view === 'street') { if (step) return { a: 'leave' }; step = 1; const s = m.list.find(x => x.k === k && x.open); return s ? { a: 'go', i: s.i } : { a: 'leave' }; } if (step === 1) { step = 2; const x = m.items.find(f); if (x) { got = x.n; return Object.assign({ a: act, i: x.i }, more); } } return { a: 'leave' }; }); return got; };
  const svc = (k, re) => { let step = 0, hit = null; drive(E.visit(P), v => { const m = v && v.market; if (!m) return 0; if (m.view === 'street') { if (step) return { a: 'leave' }; step = 1; const s = m.list.find(x => x.k === k && x.open); return s ? { a: 'go', i: s.i } : { a: 'leave' }; } if (step === 1) { step = 2; const s = m.svc.find(x => re.test(x.id) && x.can); if (s) { hit = s.id; return { a: 'svc', id: s.id }; } } return { a: 'leave' }; }); return hit; };
  const w0 = P.wealth; ok(buyAt('약방', x => /금창약/.test(x.n)), '약방에 금창약이 없다'); ok(B.has(P, 'geumchang') && P.wealth < w0, '산 금창약이 가방에 없다');
  P.wounds = [{ k: '외상', lv: 1, part: '팔', left: 6, total: 6, y: P.year }]; drive(B.use(P, B.list(P).find(x => x.g === 'geumchang').id), () => 0); ok(!B.has(P, 'geumchang') && (!P.wounds.length || P.wounds[0].left < 6), '금창약이 듣지 않는다'); P.wounds = [];
  P.weapon = 0; B.sync(P); ok(buyAt('철방', x => /^(용천|이름난 장인의) /.test(x.n)), '철방에 명병이 없다'); { const it = B.list(P, x => x.lv === 1 && !x.broken && !x.worn).pop(); if (ok(it, '산 병기가 가방에 없다')) { drive(B.use(P, it.id), () => 0); ok(P.weapon === 1, '찬 병기가 장비에 안 이어진다'); } }
  P.weapon = 0; B.sync(P); { const b = B.list(P).find(x => x.broken); ok(b, '부러진 병기가 가방에 안 남는다'); ok(svc('철방', /^fix/), '부러진 것을 못 잇는다'); ok(P.weapon === 1, '이은 병기를 못 찬다'); }
  for (const x of B.list(P, y => B.def(y).use === 'mail')) B.take(P, x.id); P.flags.armor = false; { const it = B.add(P, 'gajuk', '검사'); drive(B.use(P, it.id), () => 0); ok(P.flags.armor && P.flags.armorK, '속갑이 안 이어진다'); drive(B.use(P, it.id), () => 0); ok(!P.flags.armor, '속갑을 못 벗는다'); }
  { const it = B.add(P, 'hasuo', '검사'), n = P.pills.length; ok(it.pill && B.get(P, it.id), '영약이 가방에 없다'); drive(B.use(P, it.id), () => 0); ok(P.pills.length === n - 1, '영약이 안 줄었다'); }
  { B.add(P, 'mukcheol', '검사'); ok(svc('철방', /^forge/), '쇠를 못 맡긴다'); P.year++; const n = B.list(P).length; drive(E.month(P, 3), () => 0); ok(B.list(P).length > n && !E.st(P).work.length, '맡긴 병기가 안 온다'); }
  { E.st(P).order.push({ g: 'hasuo', h: 'x', hn: '덕창상회', key: 'x', rest: 5, a: 3, y: P.year, tries: 1, r: '강남' }); drive(E.month(P, 3), () => 0); ok(!E.st(P).order.length, '구해 달란 물건이 안 끝난다'); }
  for (const c of [0, 1, 2]) { E.st(P).due = [{ h: 'x' + c, hn: '덕창상회', key: 'x', v: 20, y: P.year, g: '하수오' }]; P.wealth = 500; drive(E.month(P, 10), v => v && v.ask ? c : null); ok(c === 1 ? E.st(P).due.length === 1 : !E.st(P).due.length, `외상 갈래 ${c}`); }
  { P.wealth = 1000; const n = LIFE._in.makeNpc(P, '객잔 주인', null, { age: 40 }); LIFE._in.meet(P, n, '아는 사람'); n.bond = 30; n.likes = '차'; const it = B.add(P, 'yongjeong', '검사'), b0 = n.bond; const give = id => { P.wealth = 1000; const L = LIFE.LEV.gift; LIFE.LEV.gift = null; drive(E.gift(P, n, ''), v => v && v.market ? { a: 'bag', id } : 0); LIFE.LEV.gift = L; }; give(it.id); const b1 = n.bond; ok(!B.get(P, it.id) && b1 > b0, `좋아하는 선물에 정이 안 오른다 ${b0} ${b1}`);
    const j = B.add(P, 'yongjeong', '검사'); give(j.id); ok(n.bond <= b1, '한 해 두 번째 선물에도 정이 오른다'); P.year += 5; n.bond = 5; n.likes = null; n.hates = null; let back = 0; const N0 = LIFE.BOARD.nature; LIFE.BOARD.nature = () => '강직'; const x = B.add(P, 'yamyeong', '검사'); give(x.id); if (B.get(P, x.id)) back = 1; LIFE.BOARD.nature = N0; ok(back && n.bond <= 5, '서먹한 강직한 사람이 비싼 것을 받았다'); 
    const LG = LIFE.LEV.gift; LIFE.LEV.gift = function* (P, n, it) { ok(it.n && it.tags, '주연 선물에 물건이 안 간다'); return '거절'; }; const z = B.add(P, 'boi', '검사'); drive(E.gift(P, n, ''), v => v && v.market ? { a: 'bag', id: z.id } : 0); ok(B.get(P, z.id), '주연이 물린 물건이 안 돌아왔다'); LIFE.LEV.gift = LG; }
  // 합쳐진 실제 실행기에 견본 대본을 넣어 받음, 거절, 대본 없음을 지난다
  { const LEV = LIFE.LEV, id = Object.keys(LEV.PERSON)[0], old = global.LEAD_GIFT, n = LIFE._in.makeNpc(P, '검사 주연', null, { age: 30 }); LIFE._in.meet(P, n, '아는 사람'); n.v2id = id; n.bond = 30; P.wealth = 1000;
    global.LEAD_GIFT = { [id]: [{ if: '차', play: '차를 받아 들었다.\n~ out:받음' }, { if: '장신구', play: '상자를 도로 밀었다.\n~ out:거절' }] };
    const give = g => { const it = B.add(P, g, '검사'), r = drive(E.gift(P, n, ''), v => v && v.market ? { a: 'bag', id: it.id } : 0); return [r, !!B.get(P, it.id)]; };
    ok(give('boi').join() === 'true,false', '주연이 받은 물건이 남았다'); ok(give('yamyeong').join() === 'false,true', '주연이 거절한 물건이 사라졌다'); ok(give('gotgam').join() === 'true,false', '대본 없는 선물이 보통 반응으로 안 이어진다'); global.LEAD_GIFT = old; }
  { const M = base.namgung; free(M); M.place = 'hefei'; M.region = '안휘'; M.merit = 200; let r = 0, step = 0; drive(E.visit(M), v => { const m = v && v.market; if (!m) return 0; if (m.view === 'street') { const s = m.list.find(x => x.k === '창고'); if (!s || step++) return { a: 'leave' }; return { a: 'go', i: s.i }; } if (r++) return { a: 'leave' }; const x = m.items.find(y => y.can); return x ? { a: 'buy', i: x.i } : { a: 'leave' }; }); ok(!M.member || M.merit < 200, '문파 창고에서 공적으로 못 받는다'); }
  { const old = base.jeong; old.bag = null; old.treasures = ['천잠보의']; old.pills = [{ g: '중품', from: '옛 저장', y: old.year }]; old.weapon = 2; const l = B.list(old); ok(l.some(x => x.n === '천잠보의') && l.some(x => x.pill) && l.some(x => x.lv === 2 && x.worn), '옛 저장이 안 옮겨진다'); ok(B.rows(old).every(x => x.n && !DIGIT.test(x.n + x.d)), '소지품 줄에 숫자'); JSON.stringify(old.bag); }
  near('사서 쓰는 길'); }

function mkSect() { for (let sd = 1; sd < 25; sd++) { const P = V2.create({ seed: sd, start: 'shaolin' }); P.auto = true; const g = LIFE.run(P); let r = g.next(), k = 0; while (!r.done && k++ < 60000 && P.age < 15) r = g.next(r.value && r.value.ask ? 0 : null); if (P.alive && P.member && LIFE.boundWhy(P)) return P; } ok(false, '산문에 묶인 견본을 못 찾았다'); return null; }
// ---------- 산문에 묶인 문도: 바깥 가게는 닫히고 사문 창고는 열린다 ----------
{ const P = mkSect(); if (P) { ok(LIFE.boundWhy(P), '묶인 문도 견본이 묶여 있지 않다'); const l = LIFE.ECON.shops(P).list; ok(l.length === 1 && l[0].k === '창고', `묶인 문도에게 열린 가게 ${l.map(x => x.k)}`); ok(LIFE.actions(P).find(a => a.id === 'shop').ok, '묶인 문도가 사문 창고에 들르지 못한다'); P.auto = false; const r = LIFE.ECON.visit(P).next(); ok(r.value && r.value.market, '들렀는데 화면이 없다'); } }
// ---------- 5 대본의 모든 갈래 ----------
{ const T = global.ECON_TALE, outs = {}; let runs = 0; const orig = LIFE._in.check;
  const lab = (s, id) => { const bad = [...s.play.matchAll(/->\s*([^\n]+)/g)].flatMap(m => m[1].split('/')).map(x => x.trim()).filter(x => x !== '끝' && !new RegExp('^# ' + x + '$', 'm').test(s.play)); ok(!bad.length, `${id}: 없는 이름표 ${bad}`); ok(!DIGIT.test(s.play.split('\n').filter(l => !/^(~|\*)/.test(l)).join('')), `${id}: 글에 숫자`); ok(!/^(\[[^\]]+\]\s*)?나[:(]/m.test(s.play), `${id}: 고르지 않은 내 말이 있다`); };
  // 조건 줄의 낱말은 앞 마디가 남긴 결말이어야 한다. 같은 마디에서 남긴 것은 다음 마디부터 읽힌다
  for (const acts of Object.values(T.roles)) acts.forEach((s, a) => { const had = new Set(acts.slice(0, a).flatMap(x => [...x.play.matchAll(/out:([^\s]+)/g)].map(m => m[1]))); for (const m of s.play.matchAll(/^(?:\*\s*)?\[([^\]]+)\]/gm)) for (const w of m[1].split(/[&,]/)) ok(had.has(w.replace('!', '')), `${s.id}: 앞에서 남긴 적 없는 낱말 ${w}`); });
  for (const [role, acts] of Object.entries(T.roles)) for (let a = 0; a < 3; a++) { const s = acts[a]; lab(s, s.id); const tagSets = a ? [...new Set([...acts[a - 1].play.matchAll(/out:([^\s]+)/g)].map(m => m[1]))].map(x => [x]) : [[]];
    for (const tags of tagSets) for (let sd = 1; sd <= 20; sd++) { const P = P0; free(P); P.wealth = 300; const c = T.cast[s.n], n = LIFE._in.makeNpc(P, c[3], null, { name: c[0], sex: c[1], age: c[2] }), rr = R(sd * 77 + a); let ob = P.bonds; P.bonds = ob.concat(n); const out = drive(LIFE.LEV.script(P, s, { n, tags }), plain(rr)); P.bonds = ob; runs++; if (a === 2) { ok(['풀림', '굳음', '나눔', '빼앗김'].includes(out), `${s.id}: 끝이 ${out}`); (outs[role] = outs[role] || new Set()).add(out); } else ok(out, `${s.id}: 나온 것이 없다`); } }
  for (const [o, s] of Object.entries(T.after)) { lab(s, s.id); const c = T.cast[s.n], n = LIFE._in.makeNpc(P0, c[3], null, { name: c[0], sex: c[1], age: c[2] }); drive(LIFE.LEV.script(P0, s, { n, tags: [] }), plain(R(5))); runs++; void o; } void orig;
  for (const [k, v] of Object.entries(outs)) ok(v.size >= 3, `${k}: 끝이 ${[...v]}뿐`); near(`대본 ${runs}번: ${Object.entries(outs).map(([k, v]) => k + ' ' + [...v].join('·')).join(' / ')}`); }

// ---------- 6 여러 신분의 생 ----------
lives();
function lives() { const starts = V2.START_IDS, by = {}, tale = {}; let visits = 0, buys = 0, bad = 0, digit = new Set(), dry = 0, decades = 0;
  for (let k = 0; k < N; k++) { if (!split.turn()) continue; const start = starts[k % starts.length], rr = R(900 + k * 37), pl = plain(rr); let n = 0, cntV = 0; const dec = {};
    const P = V2.create({ seed: 4000 + k * 13, start }); P.auto = false; const g = LIFE.run(P); let r = g.next(), i = 0, last = null;
    while (!r.done && i++ < 90000) { const v = r.value; let a; if (P.age !== last) { last = P.age; if (P.age >= 20) { const d = Math.floor(P.age / 10) * 10; (dec[d] = dec[d] || []).push(P.wealth); } if (!isFinite(P.wealth) || P.wealth < -1) bad++; if (P.age >= 14 && P.age % 2 === 0 && !P.pending) P.pending = 'shop'; }
      if (v && v.market) { const m = v.market; const txt = JSON.stringify([m.line, m.list && m.list.map(x => x.n + x.sign), m.items && m.items.map(x => x.n + x.d + x.tag + x.note + x.use), m.svc && m.svc.map(x => x.n + x.d + x.tag), m.purse]); if (DIGIT.test(txt)) digit.add(txt.match(/.{0,20}[0-9].{0,20}/)[0]);
        if (m.view === 'street') { n = 0; if (m.first) cntV++; const l = m.list.filter(x => x.open); a = !m.first && rr() < 0.4 || !l.length ? { a: 'leave' } : { a: 'go', i: l[Math.floor(rr() * l.length)].i }; } else if (m.view === 'shop') { const x = m.items[Math.floor(rr() * m.items.length)], s = m.svc[Math.floor(rr() * m.svc.length)], b = m.bag[Math.floor(rr() * m.bag.length)], z = rr(); a = n++ > 5 ? { a: 'back' } : z < 0.15 && s ? { a: 'svc', id: s.id } : z < 0.25 && b ? { a: 'sell', id: b.id } : x ? { a: x.order && rr() < 0.5 ? 'order' : pickAct(rr), i: x.i, credit: x.credit } : { a: 'back' }; if (a.a === 'buy' && x && x.can) buys++; } else a = m.bag.length && rr() < 0.6 ? { a: 'bag', id: m.bag[Math.floor(rr() * m.bag.length)].id } : m.road.length ? { a: 'road', i: 0 } : { a: 'leave' }; }
      else a = pl(v); r = g.next(a); }
    ok(r.done, `${start}: 끝나지 않는 생`); visits += cntV; for (const [d, l] of Object.entries(dec)) { const md = l.sort((a, b) => a - b)[l.length >> 1]; (by[d] = by[d] || []).push(md); decades++; if (md < 0.3) dry++; }
    if (P.econ && P.econ.tale) tale[P.econ.tale.role + ':' + (P.econ.tale.out || '도중')] = (tale[P.econ.tale.role + ':' + (P.econ.tale.out || '도중')] || 0) + 1; for (const c of P.log || []) for (const l of c.lines || []) if (/undefined|NaN|\[object/.test(l.t || '')) fails.push(`${start}: 깨진 글 ${l.t.slice(0, 80)}`); }
  ({ visits, buys, bad, dry, decades, seen } = split.join({ visits, buys, bad, dry, decades, seen, by, tale, digit, fails }));
  ok(!bad, '재산이 음수이거나 숫자가 아니다'); ok(!digit.size, `가게 화면에 숫자: ${[...digit].slice(0, 4).join(' | ')}`); ok(visits > N, `가게에 간 일이 ${visits}번`); ok(dry <= decades * 0.35, `빈털터리 십 년이 ${dry}/${decades}`);
  const md = l => l.sort((a, b) => a - b)[l.length >> 1]; ok(!by[60] || md(by[60]) < 20000, `예순대 재산 중앙값 ${by[60] && md(by[60])}`); near(`생 ${N}: 들른 일 ${visits}, 산 물건 ${buys}, 빈손 십 년 ${dry}/${decades}, 재산 중앙값 ${Object.entries(by).map(([d, l]) => `${d}대 ${Math.round(md(l))}(${l.length})`).join(' · ')}, 약재 길 ${JSON.stringify(tale)}`); }
function pickAct(rr) { const z = rr(); return z < 0.55 ? 'buy' : z < 0.75 ? 'haggle' : z < 0.9 ? 'look' : 'eye'; }

if (SHOW || fails.length) for (const f of [...new Set(fails)].slice(0, 40)) console.log('  ✗ ' + f);
console.log(fails.length ? `economy: ${new Set(fails).size}가지 실패 / ${seen}` : `economy: ${seen}가지 통과`); process.exit(fails.length ? 1 : 0);
