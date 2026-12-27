// 엔진에서 옮긴 장면(src/data/scenes/act_deep.js) 검사. node tests/checks/check_actdeep.cjs [장면 id: 그 글을 모두 보인다]
// 모든 갈래의 모든 선택지를 됨·안 됨 둘 다 끝까지 가 보고, 빈칸·숫자·선택지 수·멈춤과 done이 엔진이 아는 이름으로 불렸는지 본다
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), root = path.join(__dirname, '..', '..');
global.window = global; const read = f => fs.readFileSync(path.join(root, f), 'utf8'), files = [...read('v2/index.html').matchAll(/<script src="([^"?]+)/g)].map(m => m[1]).filter(f => /^src\/(data|engine)\//.test(f));
for (const f of files) vm.runInThisContext(read(f), { filename: f });
LIFE.door = () => true; /* 산문 안팎도 여기서 재지 않는다 */ LIFE.init(); LIFE.DIR.enter = () => ({ ok: true, free: true, tier: 4 }); LIFE.door = () => true; LIFE.indoors = () => false; // 이야기 감독의 한 해 예산은 여기서 재지 않는다
const show = process.argv[2], bad = new Set(), I = LIFE._in, plain = s => String(s == null ? '' : s).replace(/<[^>]+>/g, '').replace(/\u2060/g, '');
let P; for (let seed = 4001; seed < 4040; seed++) { // 사건이 늘면 주사위가 밀려 같은 씨앗의 사람이 일찍 죽기도 한다. 스물네 살까지 산 사람을 찾는다
  P = V2.create({ seed, start: V2.START_IDS[0] }); P.auto = true; const g = LIFE.run(P); let r = g.next(), k = 0; while (!r.done && P.alive && P.age < 24 && k++ < 9000) { const o = r.value && r.value.options; r = g.next(o ? LIFE.autoPick(P, o, P.R) : null); } if (P.alive && P.age >= 24) break; }
if (!P.alive) throw new Error('검사할 사람이 죽었다. 씨앗을 바꾼다');
P.auto = false; P.wealth = 500; P.realm = Math.max(1, P.realm || 0); // 싸움이 붙는 부탁은 무공이 있는 사람에게만 온다
const mk = (role, o = {}) => { const n = I.makeNpc(P, role, [0, 0], Object.assign({ martial: true }, o)); n.age = o.age || 30; return n; };
const KEYS = { px_comp: ['with', 'no', 'stay'], px_compask: [], px_spare: ['kill', 'spare', 'kneel', 'hide'], px_rumor: ['go', 'pass'], px_secret: ['hide', 'talk', 'sell', 'cover', 'return', 'read', 'learn', 'pass', 'use', 'keep', 'home', 'pay', 'fight', 'cure', 'fail', 'stay', 'found', 'miss'], px_elixir: ['guard', 'alone', 'keep', 'self'], px_master: ['ask', 'secret', 'wait', 'past', 'back'], px_favor: ['helped', 'tried', 'no'], px_crew: ['go', 'no'], px_confess: ['forgive', 'cut', 'laugh'], px_visit: ['note', 'paid'], px_force: ['a', 'b', 'both', 'none', 'open', 'shut', 'land', 'rich', 'alone', 'dam', 'rite', 'pay', 'eat', 'fight'] };
const TONE = [['해', 'hae'], ['하오', 'hao'], ['합쇼', 'hapsyo']], rel0 = LIFE.SP.rel;
const args = (id, h, tone) => { const n = mk(id === 'px_master' ? '스승' : '벗', { age: 20 + tone * 20 }), base = { cast: { n }, k: null };
  if (id === 'px_comp') return ['pupil', 'men', 'love', 'peer'].flatMap(kind => [null, 'with', 'no', 'stay'].map(prev => Object.assign({}, base, { kind, prev, canStay: kind !== 'peer', weak: tone > 0 })));
  if (id === 'px_compask') return [{ cast: { n, b: mk('산적 두목') } }];
  if (id === 'px_spare') return [[1, 0, 0], [0, 1, 0], [0, 0, 0], [0, 0, 1]].flatMap(([seen, men, foe]) => ['의', '오만', '탐', '담담'].map(g => Object.assign({}, base, { seen, men, foe, g, can: { kneel: true, hide: !seen }, hint: { kill: '', kneel: '수하로', hide: '들키면' } }))).concat([0, 1].map(seen => ({ cast: { n: mk('복면 살수') }, k: null, seen, men: 0, foe: 0, g: '담담', can: { kneel: true, hide: !seen }, hint: { kill: '', kneel: '수하로', hide: '들키면' } })));
  if (id === 'px_rumor') return Object.keys(G_RUMORS).flatMap(kind => ['', '눈 붉은 백호', '외뿔 산양'].map(site => ({ cast: {}, kind, old: !site, site, hint: '긴 길', label: { place: '화산', site, leg: '「무영객」 장도' } })));
  if (id === 'px_secret') return ['쫓기는 몸', '파문', '숨은 고수', '끄나풀', '세가 자제', '빚', '병', '잃은 아이'].flatMap(k => [true, false].map(z => Object.assign({}, base, { k, above: z, enough: z, label: { f: '화산파' } })));
  if (id === 'px_elixir') return [{ me: true, cast: { r: n, a: mk('사형'), b: mk('사저') } }, { me: false, child: true, cast: { r: n } }, { me: false, child: false, cast: { r: n } }];
  if (id === 'px_master') return [0, 1, 2].flatMap(sn => [true, false].map(away => Object.assign({}, base, { sn, away, secret: !away, art: sn ? '매화검법' : '', label: { art: '매화검법' } }))).concat([Object.assign({}, base, { sn: 0, away: false, boss: true, secret: true, art: '', label: { art: '' } }), Object.assign({}, base, { sn: 0, away: false, craft: true, secret: false, art: '', label: { art: '' } })]);
  if (id === 'px_favor') { const who = (role, rels) => { const n = mk(role, { age: 45 }); n.fid = null; n.org = null; n.rels = rels; return { cast: { n }, can: true, costT: '은자 몇 냥', done: base.done }; }; return [who('이웃', ['아는 사람']), who('객잔 주인', ['단골']), who('어머니', ['가족', '어머니'])]; } // 부탁은 그 사람의 처지에서 나온다
  if (id === 'px_crew') return ['bandit', 'assassin', 'escort', 'guard', 'info', 'lay'].map(lad => Object.assign({}, base, { lad }));
  if (id === 'px_visit') return ['errand', 'past', 'drink', 'job', 'greet', 'home', 'support', 'repay'].map(k => Object.assign({}, base, { k }));
  if (id === 'px_force') return ['row', 'famine', 'rite', 'foe'].flatMap(k => [true, false].flatMap(z => ['짓궂다', '고집이 세다', '무뚝뚝하다', '차갑다', '수줍음이 많다', '욕심이 많다'].map(t => { const a = mk('총관'), b = mk('책사'); a.temper = b.temper = t; a.persona = b.persona = ''; return { k, cast: { a, b, foe: mk('흑도 두목'), rich: mk('고을 부호') }, big: z, bad: z, full: !z, wed: z, need: '은자 몇 냥', wage: '은자 몇 냥', name: 0, label: { ra: '총관', rb: '책사', fr: '이웃 고을 흑도 두목', where: '악양', rich: '셋째 집 주인' } }; })));
  return [base]; };
const G_RUMORS = RUMORS, snap = () => ({ hurt: P.hurt, wealth: P.wealth, alive: P.alive, bonds: P.bonds.slice(), log: P.log.length });
const text = (at, s) => { if (/\{|\}|undefined|NaN|\[object|\|/.test(s)) bad.add(`${at}: 빈칸 ${s.slice(0, 90)}`); if (/\d/.test(s) && !/구결을/.test(s) /* 무공 층수를 알리는 엔진의 줄 */) bad.add(`${at}: 숫자 ${s.slice(0, 70)}`); };
let total = 0; const seen = {}, check0 = I.check; let force = true;
I.check = function () { const r = check0.apply(this, arguments); return Object.assign({}, r, { ok: force, stage: force ? '성공' : '실패' }); };
const fa = I.fightAsk; I.fightAsk = function* (p, n, t) { text('fight', String(t)); return force ? { win: true } : { win: false }; };
for (const id of Object.keys(KEYS)) for (const h of ACTS[id].happen) { if (h.off) continue; /* 원장에서 일부러 닫은 갈래(src/data/scenes/evl/z2_*.js off) */ const at0 = `${id}/${h.id}`; seen[at0] = 0; let shown = false;
  for (const tone of [0, 1, 2]) { LIFE.SP.rel = (p, n, c) => Object.assign({}, rel0(p, n, c), { reg: ['hae', 'hao', 'hapsyo'][tone] });
    for (const arg of args(id, h, tone)) { let nOpt = 1; for (let pick = 0; pick < nOpt; pick++) for (force of [true, false]) {
      const s0 = snap(), used = []; if (arg.cast.n && !P.bonds.includes(arg.cast.n)) P.bonds.push(arg.cast.n);
      const A = Object.assign({}, arg, { cast: Object.assign({}, arg.cast), done: k => { used.push(k); return k === 'hide' ? force : k === 'ask' ? '스승이 손목을 짚었다.' : undefined; } });
      const c = ACTS[id].ctx(P, { arg: A }); c.P = P; c.me = {}; c.lastOf = () => null; const late = /^[bx]\d$/.test(h.id); /* 다 본 뒤에 오는 짧은 갈래 */ if (late) c.lastOf = k => k === h.id ? null : { h: k }; if (!(h.w(c) > 0)) continue;
      P.actMem = late ? { [id]: ACTS[id].happen.filter(q => q !== h).map(q => ({ h: q.id, y: P.year })) } : {}; P._actForce = h.id; const at = `${at0}#${pick}${force ? 'o' : 'x'}`;
      try { const g = LIFE.ACT.run(P, { id, n: h.title, arg: A }, 3); let r = g.next(), k = 0; seen[at0]++; total++;
        if (r.done) bad.add(`${at}: 고를 것이 없다`);
        while (!r.done && k++ < 30) { const v = r.value || {}, os = (v.options || []).map(o => plain(Array.isArray(o) ? o[0] : o)); text(at, plain(v.ask)); text(at, plain(v.text)); os.forEach(o => text(at, o)); (v.options || []).forEach(o => /undefined|NaN/.test(String(o[1])) && bad.add(`${at}: 귀띔 ${o[1]}`));
          if (k === 1) { nOpt = Math.max(nOpt, os.length); if (os.length < 2 || os.length > 6) bad.add(`${at}: 선택지 ${os.length}`); if (!v.drawn && /내가 (물었다|말했다|대답했다)/.test(v.text)) bad.add(`${at}: 고르기 전에 내가 말한다`);
            if (show === id && tone === 0 && force && !pick && !shown) { shown = true; console.log(`\n■ ${h.id} ${plain(v.ask)}\n  ${plain(v.text)}\n${os.map(o => '   · ' + o).join('\n')}`); } }
          r = g.next(os.length ? Math.min(pick, os.length - 1) : null); }
        if (k >= 30) bad.add(`${at}: 끝나지 않는다`);
        const ls = P.log.flatMap(l => l.lines || []).slice(-4).map(l => plain(l.t)); ls.forEach(s => text(at, s)); if (show === id && tone === 0) console.log(`   ${pick}${force ? '○' : '×'} ${ls.filter(s => !/^▸/.test(s)).slice(-1)}`);
        for (const u of used) if (!KEYS[id].includes(u)) bad.add(`${at}: 모르는 셈 ${u}`);
      } catch (e) { bad.add(`${at}: ${e.stack.split('\n').slice(0, 3).join(' ')}`); }
      P.hurt = s0.hurt; P.wealth = s0.wealth; P.alive = true; P.bonds = s0.bonds; if (P.poison) P.poison = null;
    } } } }
for (const k of Object.keys(LASTMOVE)) for (const t of LASTMOVE[k]) text('LASTMOVE/' + k, t.replace(/\{n(\|[^}]+)?\}|\{foe\}/g, '그'));
const none = Object.keys(seen).filter(k => !seen[k]); none.forEach(k => bad.add(`${k}: 뜰 자리가 없다`));
console.log(`옮긴 장면 ${Object.keys(seen).length}편, ${total}번 돌림, 걸린 것 ${bad.size}`); for (const b of [...bad].slice(0, 40)) console.log(' ', b);
process.exitCode = bad.size ? 1 : 0;
