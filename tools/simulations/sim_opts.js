// 소속·성정이 여는 선택지 측정(2026-12-09). 실행: node tools/simulations/sim_opts.js [출신당 생 수] [--dump]
// 사건 틀(runTpl)의 선택 장면마다, 내 소속에 매인 길(소속 길)과 성정 특성이 여는 길(성정 길)이 하나라도 보였는지 센다.
// 소속 길: engine/events/stance.js가 붙인 길(_fac), 처지 길 가운데 사문 이름·관패·본보기. 성정 길: _tmp, 또는 성정 특성(traits.js c:'성정')이 연 특성 길.
const fs = require('node:fs'), path = require('node:path');
global.window = global;
const root = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(root, 'tools', 'lib', 'base_scripts.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) /* 화면 스크립트(ui/)는 document가 있어야 돈다 */ require(path.join(root, m[1]));
LIFE.init();
const G = global, i = LIFE._in, N = +(process.argv.find(a => /^\d+$/.test(a)) || 8), DUMP = process.argv.includes('--dump');
const TEMPER = new Set([].concat(G.TRAITS || [], G.TRAITS_MINOR || []).filter(t => t.c === '성정').map(t => t.n).concat(LIFE.ST ? Object.values(LIFE.ST.TEMPER || {}).flat() : []));
const ORIGINS = (process.env.ORIG ? process.env.ORIG.split(',') : ['demon_188', 'bandit', 'gang', 'huashan_124', 'farmer_강남']);
const isFac = c => c._fac || (c._src === 'ctx' && /의 이름을 대고|관패|본보기로/.test(c.t));
const isTmp = c => c._tmp || (c._src === 'trait' && TEMPER.has((/「([^」]+)」$/.exec(c.t) || [])[1]));
const out = {};
let cur = null;
const pick0 = LIFE.CHX.pick;
LIFE.CHX.pick = function (P, t, chs, baseN, npc) {
  pick0.apply(this, arguments);
  const m = P.member, f = m && i.facDef(m.fid);
  if (chs.length < 2) { cur = null; return; }
  const nd = t.need || {}, own = !!(nd.member || nd.lad || nd.fid || nd.side || /^(sb_|ob_|sp_|fb_|bg_|dm_|x_dm)/.test(t.id || '')) && !/^sb_og_/.test(t.id || '');
  cur = { own, ask: String(t.n || ''), side: i.sideOf(P), mem: f ? f.t + (m.kind ? '/' + m.kind : '') : '-', fac: chs.filter(isFac).map(c => c.t), tmp: chs.filter(isTmp).map(c => c.t), age: P.age, id: t.id, s: String(t.s || '').slice(0, 400).replace(/s+/g, ' '), role: npc ? (npc.role || '') + (npc.org ? '@' + npc.org : '') : '', opts: chs.map(c => (c._src ? '+' : '') + c.t + (c.c === '싸움' ? '⚔' : '')).join(' / ') };
  if (process.env.KDBG && (cur.fac.length || cur.tmp.length)) console.log('KD	' + t.id + '	' + (LIFE.ST ? LIFE.ST.kindsOf(P, t, chs, npc, '').join(',') : '') + '	' + cur.fac.concat(cur.tmp).join(' | ') + '	' + String(t.s || '').replace(/\s+/g, ' ').slice(0, 260));
  // 짝 덤프: 붙은 길과 그 장면 글 전체(전수 검사용, tools/audits/audit_opts.js)
  if (process.env.PAIRS) for (const c of chs.filter(c => isFac(c) || isTmp(c))) console.log('PR	' + o0 + '	' + t.id + '	' + (c._fac ? 'fac' : c._tmp ? 'tmp' : c._src) + '	' + c.t + '	' + String((t.n || '') + ' ' + (t.s || '')).replace(/\s+/g, ' ') + '	' + chs.filter(b => !b._src).map(b => b.t + (b.c === '싸움' ? '⚔' : '')).join(' / ') + '	' + (npc ? (npc.role || '') : ''));
  if (process.env.EVDUMP) console.log('EV	' + o0 + '	' + cur.mem + (P.age >= 15 ? '' : '/kid') + '	' + t.id + '|' + (t.src||'') + '	' + cur.ask + '	' + cur.role + '	' + cur.s + '	' + cur.opts);
};
let o0 = '';
for (const o of ORIGINS) { o0 = o;
  const S = out[o] = { own: 0, ownOrFac: 0, miss: {}, lives: 0, err: 0, scenes: 0, memScenes: 0, fac: 0, facTop: 0, tmp: 0, tmpTop: 0, memFac: 0, memFacTop: 0, memTmp: 0, adult: 0, adultFac: 0, adultTmp: 0, ex: {}, temperLives: 0 };
  for (let s = 0; s < N; s++) {
    const P = LIFE.create({ seed: 7300 + s * 13, custom: { year: [1460, 1480, 1500, 1520][s % 4], origin: o } });
    P.auto = true;
    const gen = LIFE.run(P); let r;
    try {
      r = gen.next(); let guard = 0;
      while (!r.done && guard++ < 30000) {
        const q = r.value && r.value.ask ? r.value : null;
        if (q && cur && Array.isArray(q.options)) {
          const tr = LIFE.CHX.tree(P, q), top = new Set(tr.map(x => x.g ? '' : String(x.label)));
          if (process.env.TOPDBG && cur.fac.length) console.log('TOP', q.options.length, '|', q.options.map(x => x[0]).join(' / '), '=>', tr.map(x => x.g ? '[' + x.label + ']' : x.label).join(' / '));
          const mem = cur.mem !== '-', adult = cur.age >= 16;
          S.scenes++; if (mem) S.memScenes++; if (adult) S.adult++;
          const F = cur.fac.length > 0, T = cur.tmp.length > 0, Ft = cur.fac.some(x => top.has(x)), Tt = cur.tmp.some(x => top.has(x));
          if (F) S.fac++; if (Ft) S.facTop++; if (T) S.tmp++; if (Tt) S.tmpTop++;
          if (mem && F) S.memFac++; if (mem && Ft) S.memFacTop++; if (mem && T) S.memTmp++;
          if (adult && F) S.adultFac++; if (adult && T) S.adultTmp++;
          if (adult && mem) { S.adultMem = (S.adultMem || 0) + 1; if (F) S.adultMemFac = (S.adultMemFac || 0) + 1; if (Ft) S.adultMemFacTop = (S.adultMemFacTop || 0) + 1; if (T) S.adultMemTmp = (S.adultMemTmp || 0) + 1; if (cur.own) S.own++; if (cur.own || F) S.ownOrFac++; if (!cur.own && !F) S.miss[cur.id] = (S.miss[cur.id] || 0) + 1; }
          for (const x of cur.fac.concat(cur.tmp)) { const k = cur.mem + ' · ' + cur.ask.slice(0, 16) + ' → ' + x; S.ex[k] = (S.ex[k] || 0) + 1; }
          cur = null;
        }
        // 교·문파에 남는 쪽을 고른다(소속의 삶을 보려는 것이다)
        const stay = q ? q.options.findIndex(x => /에 남아 수련한다$|입문한다$/.test(String(Array.isArray(x) ? x[0] : x))) : -1;
        r = gen.next(q ? (stay >= 0 ? stay : Math.floor(P.R() * q.options.length)) : undefined);
      }
    } catch (e) { S.err++; console.log('ERR', o, s, e.stack.split('\n').slice(0, 4).join(' | ')); continue; }
    S.lives++; if (P.traits.some(t => TEMPER.has(t.n))) S.temperLives++;
  }
}
const pc = (a, b) => b ? Math.round(100 * a / b) + '%' : '-';
for (const [o, S] of Object.entries(out)) {
  console.log(`${o}: 생 ${S.lives}(오류 ${S.err}, 성정 특성 가진 생 ${S.temperLives}) 장면 ${S.scenes} | 소속 길 ${pc(S.fac, S.scenes)}(첫 장 ${pc(S.facTop, S.scenes)}) 성정 길 ${pc(S.tmp, S.scenes)}(첫 장 ${pc(S.tmpTop, S.scenes)}) | 소속 있는 장면 ${S.memScenes}: 소속 길 ${pc(S.memFac, S.memScenes)}(첫 장 ${pc(S.memFacTop, S.memScenes)}) 성정 길 ${pc(S.memTmp, S.memScenes)} | 16세 이상 ${S.adult}: 소속 ${pc(S.adultFac, S.adult)} 성정 ${pc(S.adultTmp, S.adult)}`);
  console.log(`   소속 있는 16세 이상 ${S.adultMem || 0}: 소속 길 ${pc(S.adultMemFac || 0, S.adultMem)}(첫 장 ${pc(S.adultMemFacTop || 0, S.adultMem)}) 성정 길 ${pc(S.adultMemTmp || 0, S.adultMem)} | 소속의 사건 ${pc(S.own, S.adultMem)} · 소속의 사건이거나 소속 길 ${pc(S.ownOrFac, S.adultMem)}`);
  if (process.env.MISS) console.log('   빈 곳:', Object.entries(S.miss).sort((a, b) => b[1] - a[1]).slice(0, 30).map(([k, v]) => k + ' ' + v).join(', '));
  if (DUMP) for (const [k, v] of Object.entries(S.ex).sort((a, b) => b[1] - a[1]).slice(0, 25)) console.log('   ', v, k);
}
