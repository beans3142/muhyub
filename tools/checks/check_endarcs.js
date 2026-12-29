// 결말 시나리오(engine/world/endarcs.js, data/arcbook.js, docs/phases/p33-endings.md) 검사.
// 1) 시나리오 장면 글과 결말 글에 숫자·받침 없는 자리표시가 없다.
// 2) 자동으로 끝까지 돈 생에서: 시나리오가 맡은 꼭대기 자리(문파·세가·사파 무리)는 계승 장면을 넘은 생만 앉는다(옛 4% 굴림으로 오르지 않는다).
// 3) 닿은 결말 목록에 대표 엔딩과 같은 이름·겹치는 이름이 없고, 시나리오 결말과 닿지 못한 결말이 서로 같지 않다.
// 4) 단계마다 장면을 강제로 띄워 글에 자리표시가 남지 않는지, 결말 글이 바른지 본다(드문 단계도).
// 쓰기: node tools/checks/check_endarcs.js [출신마다 생 수=3]
global.window = global;
const fs = require('fs'), path = require('path');
process.chdir(path.resolve(__dirname, '..', '..'));
const html = fs.readFileSync('v2/index.html', 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) require(path.resolve(m[1]));
LIFE.init();
const N = +process.argv[2] || 3, errs = [];
// 1) 글
const walk = (o, p) => {
  if (typeof o === 'string') {
    if (/\d/.test(o)) errs.push(`숫자: ${p}: ${o.slice(0, 60)}`);
    const bad = o.match(/\{\w+\}(이|가|을|를|은|는|과|와|로|으로)(?![가-힣])/g); if (bad) errs.push(`받침: ${p}: ${bad.join(',')}`);
  } else if (Array.isArray(o)) o.forEach((x, i) => walk(x, `${p}[${i}]`));
  else if (o && typeof o === 'object') for (const k in o) if (!['fx', 'set', 'fight', 'c', 'dc'].includes(k)) walk(o[k], `${p}.${k}`);
};
const arcChains = Object.keys(CHAINS).filter(k => k.startsWith('arc_'));
if (arcChains.length < 22) errs.push(`시나리오 장면이 ${arcChains.length}개뿐이다`);
for (const k of arcChains) walk(CHAINS[k].steps, k);
for (const d of LIFE.ARC.defs) for (const st of d.stages) for (const ch of [st.chain].concat(st.alt || [])) if (!CHAINS[ch]) errs.push(`없는 장면: ${d.id}/${st.k} → ${ch}`);
// 까닭: 단계는 문턱(near)이 아니라 까닭(cause: 세계·상대)이나 내가 시작하는 일(act)로만 온다. 천하제일의 「벽」은 대회(A.onTour)로도 온다
for (const d of LIFE.ARC.defs) for (const st of d.stages) { if (st.near) errs.push(`문턱이 남은 단계: ${d.id}/${st.k}`); if (!st.cause && !st.act) errs.push(`까닭이 없는 단계: ${d.id}/${st.k}`); }
// 2)·3) 생
let lives = 0, arcs = 0;
const split = require('../lib/split.cjs'); // 생을 나눠 돌리고 합쳐서 판정한다
for (const st of V2.START_IDS) for (let s = 1; s <= N; s++) {
  if (!split.turn()) continue;
  const P = V2.create({ seed: s * 104729 + 7, start: st }); P.auto = true;
  const startLeader = P.flags.leader;
  const g = LIFE.run(P); let r = g.next(), k = 0;
  while (!r.done && k++ < 400000) r = g.next(0);
  lives++; const e = P.end, tag = `${st}#${s}`;
  if (!e) { errs.push(`${tag}: 엔딩 없음`); continue; }
  if (e.arcs && e.arcs.length) arcs++;
  const lf = P.flags.leader && LIFE.facDef(P.flags.leader);
  if (lf && !startLeader && LIFE.ARC.ownsTop(P, lf) && !(P.arcs && P.arcs.seat && P.arcs.seat.v.fid === lf.id && P.arcs.seat.st >= 2)) errs.push(`${tag}: 계승 장면 없이 ${lf.n}의 꼭대기에 앉음`);
  const names = (e.reached || []).map(x => x.n);
  if (names.includes(e.name)) errs.push(`${tag}: 닿은 결말에 대표 엔딩(${e.name})이 겹침`);
  if (new Set(names).size !== names.length) errs.push(`${tag}: 닿은 결말 중복 ${names.join(',')}`);
  for (const a of e.arcs || []) {
    if (a.miss && a.miss === a.n) errs.push(`${tag}: 닿지 못한 결말이 닿은 결말과 같음 ${a.n}`);
    if (/\d/.test(a.n + a.t)) errs.push(`${tag}: 결말 글에 숫자 ${a.n} ${a.t}`);
  }
}
// 4) 드문 단계도 글과 결말을 본다: 스무 살 무렵에 그 단계의 처지를 만들어 장면을 강제로 띄우고, 장면에 나온 글과 결말 글을 검사한다
const I = LIFE._in, forced = {};
function setup(P, id, k, alt) {
  const d = LIFE.ARC.byId(id); P.arcs = P.arcs || {};
  P.realm = Math.max(P.realm, id === 'peak' ? 6 : 4); P.peak = Math.max(P.peak || 0, P.realm);
  if (id === 'peak') { P.fame = Math.max(P.fame, 6e5); P.fameMax = Math.max(P.fameMax || 0, P.fame); P.flags.bigDojo = { y: P.year - 1, n: '화산파', fid: 'huashan' }; if (k >= 3) P.flags.tianxiaWin = true; }
  if (id === 'feud') { const n = I.makeNpc(P, '원수', [0, 0]); I.meet(P, n, '원수'); P.flags.familyFoe = n.id; }
  if (id === 'demon') { P.infamy = P.infamyMax = 6e5; P.align = -60; if (alt) { const c = I.makeNpc(P, '진범', [0, 0]); I.meet(P, c, '맞수'); P.flags.framed = { y: P.year - 3, id: c.id, n: c.name, dead: '나루 객주' }; } else P.flags.massacre = { y: P.year - 2, n: '흑풍채' }; if (k >= 1) P.flags.gongjeok = P.year - 4; }
  if (id === 'hermit') P.flags.retired = true;
  const v = d.open(P); if (!v) { errs.push(`강제 ${id}/${k}: 계기가 열리지 않음`); return false; }
  if (id === 'hermit') v.since = P.year - 10;
  const s = P.arcs[id] = { st: k - 1, ripe: 0, since: P.year, v, hint: {} };
  if (id === 'peak' && k >= 3) s.v.winY = P.year - 6;
  if (id === 'feud' && k >= 3) { const c = I.makeNpc(P, '원수의 자식', [0, 0]); I.meet(P, c, '원수'); s.v.childId = c.id; s.v.res = 'slay'; s.v.endY = P.year - 8; s.v.foster = P.R() < 0.5 ? 1 : 0; }
  if (id === 'hermit' && k >= 1) s.v.passY = P.year - 2;
  if (id === 'demon' && k >= 2) s.v.huntY = P.year - 3;
  return LIFE.C.start(P, alt || d.stages[k].chain, Object.assign({ arcId: id, arcSt: k, cause: s.st % 2 ? 'me' : 'foe' }, id === 'hermit' && k === 2 ? { trouble: P.R() < 0.5 ? 'war' : 'sect' } : {}));
}
const RUNS = []; for (const d of LIFE.ARC.defs) for (let k = 0; k < d.stages.length; k++) for (const alt of [null].concat(d.stages[k].alt || [])) RUNS.push([d, k, alt]);
for (const [d, k, alt] of RUNS.filter(() => split.turn())) for (let s = 1; s <= (d.id === 'hermit' ? 12 : 3); s++) { // 은거는 마흔까지 살아남은 생에서만 띄울 수 있어 시드를 더 쓴다
  if ((forced[`${d.id}/${d.stages[k].k}${alt ? '/' + alt : ''}`] || 0) >= 3) break; // 단계마다 세 번 띄웠으면 넉넉하다
  if (d.id === 'unify' || d.id === 'found') continue; // 일통·개파는 정벌·세력 상태가 있어야 하므로 자연 생에서만 본다
  const P = V2.create({ seed: s * 7349 + k * 31 + d.id.length, start: d.id === 'seat' ? 'shaolin' : 'jeong' }); P.auto = true;
  const g = LIFE.run(P); let r = g.next(), n = 0, on = false; const said = [];
  const say0 = I.say;
  while (!r.done && n++ < 400000) {
    if (!on && P.alive && P.age >= ({ seat: 30, hermit: 40 }[d.id] || 20) && !P.chain && !P.closed && !P.jail && !P.captivity) {
      if (d.id === 'seat' && !(P.member && LIFE.ARC.byId('seat').open(P))) break;
      on = setup(P, d.id, k, alt); if (!on) break; I.say = (p, t, ...x) => { said.push(String(t)); return say0(p, t, ...x); };
    }
    const v = r.value; r = g.next(v && v.options ? (V2.autoPick ? V2.autoPick(P, v) : 0) : 0);
    const a = on && P.arcs[d.id]; if (a && !P.chain && (a.st !== k - 1 || a.end || a.fails || a.void)) break; // 장면이 끝났다
  }
  I.say = say0;
  if (!on) continue;
  const key = `${d.id}/${d.stages[k].k}${alt ? '/' + alt : ''}`; forced[key] = (forced[key] || 0) + 1;
  if (process.env.DUMP) { const st0 = P.arcs[d.id], e0 = st0 && d.endOf(P, st0); console.log(`\n=== ${key} #${s} 나이 ${P.age}`); for (const t of said) console.log('  ' + t.replace(/<[^>]+>/g, '').slice(0, 260)); console.log('  → 결말:', e0 ? e0.join(' / ') : '-'); } // DUMP=1: 강제로 띄운 장면의 글을 찍는다
  for (const t of said) { const x = t.replace(/<[^>]+>/g, ''); if (/\{[a-zA-Z]+(:[^}]*)?\}|undefined|NaN|null/.test(x)) errs.push(`강제 ${key}: 남은 자리표시 ${x.slice(0, 90)}`); }
  const st = P.arcs[d.id], e = st && d.endOf(P, st);
  if (e && /\d|undefined|null/.test(e[1] + e[2])) errs.push(`강제 ${key}: 결말 글 ${e[1]} ${e[2]}`);
}
({ lives, arcs } = split.join({ errs, lives, arcs, forced }));
console.log('강제로 띄운 단계', Object.entries(forced).map(([k, v]) => `${k} ${v}`).join(' · '));
for (const d of LIFE.ARC.defs) for (const st of d.stages) if (!['unify', 'seat', 'found'].includes(d.id) && !forced[`${d.id}/${st.k}`]) errs.push(`강제 실행에서 한 번도 뜨지 않은 단계: ${d.id}/${st.k}`);
console.log(`생 ${lives} · 시나리오가 붙은 생 ${arcs} · 장면 ${arcChains.length}`);
if (errs.length) { console.log(errs.slice(0, 40).join('\n')); console.log(`실패 ${errs.length}`); process.exit(1); }
console.log('통과');
