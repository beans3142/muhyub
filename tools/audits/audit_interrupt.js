// 끼어들기·영역 침범 감사: 연계 이야기(P.chain)가 이어지는 동안, 폐관·옥중·포로 동안, 소속·생업의 영역 밖에서
// 어떤 사건이 끼어드는지 센다.
// 실행: node tools/audits/audit_interrupt.js [생 수] [--auto] [--show]
//   기본은 수동 흉내(P.auto=false, 고르는 칸은 무작위). --auto는 자동 진행. --show는 칸마다 예시 몇 개를 찍는다.
global.window = global;
const fs = require('node:fs'), path = require('node:path');
const root = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(root, 'tools', 'lib', 'base_scripts.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) /* 화면 스크립트(ui/)는 document가 있어야 돈다 */ require(path.join(root, m[1]));
LIFE.init();
const N = +(process.argv.find(a => /^\d+$/.test(a)) || 150), AUTO = process.argv.includes('--auto'), SHOW = process.argv.includes('--show');
const I = LIFE._in;
const bins = {}; const ex = {};
const hit = (k, s) => { bins[k] = (bins[k] || 0) + 1; if (s) { const e = ex[k] = ex[k] || {}; e[s] = (e[s] || 0) + 1; } };
const chainOn = P => !!(P.chain && !P.chain.paused);
// 사건 틀을 부른 자리(year 안의 어느 함수가 불렀나)
function caller() {
  const st = (new Error().stack || '').split('\n').slice(3, 12).map(l => (l.match(/at (?:Generator\.next \()?(?:\w+\.)?([\w$]+)/) || [])[1]).filter(x => x && !/^(next|runTpl|runTplBody|onTpl|caller|Object|Generator)$/.test(x));
  return st[0] || '?';
}
let CUR = null, CTX = [], LAST = null;
// 물음이 어디서 왔는지: 밖으로 드러난 생성기를 감싸 이름을 쌓는다. 그 밖은 이번 달에 시작한 사건 틀, 없으면 한 해 안의 함수
function wrap(obj, name, tag) { const f = obj && obj[name]; if (typeof f !== 'function') return; obj[name] = function* (...a) { CTX.push(tag); try { return yield* f.apply(this, a); } finally { CTX.pop(); } }; }
if (LIFE.PR) wrap(LIFE.PR, 'year', '피할 수 없는 화');
if (LIFE.E) for (const k of ['factionYear', 'woundYear', 'jobOnce', 'bondYear', 'elixirDay']) wrap(LIFE.E, k, 'E.' + k);
if (LIFE.D) wrap(LIFE.D, 'slot', 'D.slot');
if (LIFE.KY) wrap(LIFE.KY, 'run', '큰 기연');
for (const m of ['SECT', 'ORG', 'LOVE', 'HOUSE', 'CIRCLE', 'COUNCIL', 'GR', 'TI', 'BE', 'F', 'EG']) if (LIFE[m]) wrap(LIFE[m], 'year', m + '.year');
const ctxOf = () => CTX.length ? CTX[CTX.length - 1] : LAST ? 'tpl ' + LAST : '한 해 안';
LIFE.onTpl = (P, t) => {
  if (P !== CUR) return;
  LAST = t.src + ':' + t.id;
  const who = caller();
  if (chainOn(P)) hit('연계 중 사건 틀', `${who} > ${t.src}:${t.id}`);
  if (P.closed && !P.captivity && !P.jail && t.id !== 'st_deviation') hit('폐관 중 사건 틀', `${who} > ${t.src}:${t.id}`);
  if (P.captivity) hit('포로 중 사건 틀', `${who} > ${t.src}:${t.id}`);
  if (P.jail) hit('옥중 사건 틀', `${who} > ${t.src}:${t.id}`);
  if (t.src === '생업' && I.orgBound(P)) hit('소속에 매인 몸에 생업 사건', `${who} > ${t.id}`);
  if (t.src === '생업' && !P.career) hit('생업 없는 몸에 생업 사건', `${who} > ${t.id}`);
  if (t.src === '문파' && !P.member) hit('소속 없는 몸에 문파 사건', `${who} > ${t.id}`);
  if (['표행', '의뢰', '협행', '낭인'].includes(t.src) && I.orgBound(P) && (I.ladOf ? I.ladOf(P) : '') === 'sect') hit('산문 제자에 바깥 일', `${who} > ${t.src}:${t.id}`);
  if (['가면', '무대'].includes(t.src) && I.orgBound(P)) hit('소속에 매인 몸에 가면·무대', `${who} > ${t.src}:${t.id}`);
  if (P.flags.quiet && ['협행', '의뢰', '표행', '강호', '낭인', '무대', '가면'].includes(t.src)) hit('강호와 연을 끊은 몸에 강호 일', `${who} > ${t.src}:${t.id}`);
  if ((P.hurt || 0) >= 2 && ['협행', '의뢰', '표행', '유람', '강호'].includes(t.src)) hit('크게 다친 몸에 바깥 일', `${who} > ${t.src}:${t.id}`);
};
// 연계 한 걸음이 문 건 몸·매인 몸에서 도는가
const origMonth = LIFE.C.month;
LIFE.C.month = function* (P, mo) {
  const S = P.chain, n0 = S && S.log.length, id = S && S.id, wasOn = chainOn(P);
  const closedNow = P.closed && !P.captivity && !P.jail, cap = !!P.captivity, jail = !!P.jail;
  CTX.push('연계'); try { yield* origMonth(P, mo); } finally { CTX.pop(); }
  const ran = wasOn && ((P.chain && P.chain.log.length > n0) || (!P.chain && S));
  if (ran && closedNow) hit('폐관 중 연계 걸음', id);
  if (ran && cap) hit('포로 중 연계 걸음', id);
  if (ran && jail) hit('옥중 연계 걸음', id);
};
let lives = 0, chainLives = 0, chainMonths = 0;
for (let i = 0; i < N; i++) {
  const P = LIFE.create({ seed: 7000 + i * 7919, noWorld: true }); CUR = P;
  P.auto = AUTO;
  const gen = LIFE.run(P); let r = gen.next(), g = 0, hadChain = false;
  while (!r.done && g++ < 60000) {
    const v = r.value; let a;
    if (v && v.tick === 'month') { LAST = null; if (chainOn(P)) { chainMonths++; hadChain = true; } }
    if (v && v.ask) {
      if (chainOn(P)) {
        const D = (globalThis.CHAINS || {})[P.chain.id] || {};
        const t = String(v.ask);
        if (!t.startsWith(D.n || '\u0000') && !v.notice && !CTX.includes('연계')) hit('연계 중 다른 물음', ctxOf() + ' | ' + t.replace(/[0-9]+/g, '#').slice(0, 30));
      }
      if (P.closed && !P.captivity && !P.jail && !v.notice && v.ask !== '앞으로 몇 해') hit('폐관 중 물음', ctxOf() + ' | ' + String(v.ask).slice(0, 30));
      a = Array.isArray(v.options) ? Math.floor(P.R() * v.options.length) : 0;
    }
    r = gen.next(a);
  }
  lives++; if (hadChain) chainLives++;
}
console.log(`${lives}생 (${AUTO ? '자동' : '수동 흉내'}) / 연계를 겪은 생 ${chainLives}, 연계가 이어진 달 ${chainMonths}`);
for (const [k, v] of Object.entries(bins).sort((a, b) => b[1] - a[1])) {
  console.log(`- ${k}: ${v}`);
  if (SHOW && ex[k]) for (const [s, n] of Object.entries(ex[k]).sort((a, b) => b[1] - a[1]).slice(0, +(process.env.TOP || 25))) console.log(`    ${n}  ${s}`);
}
