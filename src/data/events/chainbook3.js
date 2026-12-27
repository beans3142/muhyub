// 25단계: 전쟁(정마대전·세력 전쟁)을 연계 이야기로.
// 전쟁이 몇 달 갈지, 몇 번 싸울지는 정해져 있지 않다. 전쟁마다 숨은 시계(S.v.len)가 있고, 사절이 오가면 휴전이 앞당겨진다.
// 진중에서는 그때그때 명이 내려온다(저쪽의 공세, 야습, 보급 호위, 정찰, 소강, 진 앞의 도전, 옆 단의 전사, 휴전 사절, 적장).
// 다치면 전선을 떠나는 게 아니라 후방 막사로 옮겨지고, 그사이에도 전쟁은 흐른다(D.camp, D.resume). 고향 기별로 진을 비우는 일은 없다(D.noHome).
// 무리 싸움은 src/engine/events/scene.js의 난전 장면으로 이어진다.
(function (G) {
const CH = G.CHAINS = G.CHAINS || {};
// 직책 없는 젊은 제자(junior)는 단의 뒷줄에 서서 저쪽의 졸개를 맞는다(2026-12-13 사용자: 이대제자도 바로 전선에 서지만 덜 위험하게)
const BAND = (P, S) => S && S.v && S.v.junior ? [Math.max(1, P.realm - 2), Math.max(1, P.realm - 1)] : [Math.max(1, P.realm - 1), Math.max(1, P.realm)];
const pick = (P, l) => l[Math.floor(P.R() * l.length)];
const now = P => P.year * 12 + (P.month || 1);
// 본산을 꺾은 결과를 세계에 남긴다. 뿌리 깊은 곳(무림맹·마교·명문)은 봉문, 그 밖은 멸문
function crush(P, S, ok) {
  if (!ok) return; S.v.razed = S.v.foeBig ? 'ruin' : 'wipe';
  if (P.world && G.WORLDSIM && G.WORLDSIM.crush) G.WORLDSIM.crush(P.world, S.v.foeFid, P.member && P.member.fid, P.year, S.v.razed);
}
const win = n => (P, S, i, ok) => { S.v.score += ok ? n : -n; };
// 저쪽의 직책 사다리(2026-12-03 사용자): 아래에서는 단주·검주·각주를 상대하고, 자리가 높을수록 장로·원로·태상장로를 상대한다. 맨 끝(장문인)은 본산을 칠 때만 나온다
const FOE_LADS = { sect: ['단주', '검주', '각주', '장로', '원로', '태상장로', '장문인'], clan: ['무사대주', '총관', '각주', '장로', '원로', '태상가주', '가주'], demon: ['조장', '단주', '당주', '호법', '장로', '부교주', '교주'], bandit: ['소두목', '두목', '부채주', '채주', '대채주', '부총채주', '총채주'], league: ['조장', '대주', '단주', '각주', '호법', '장로', '맹주'] };
function myTier(P, i) { if (i.isHead(P)) return 3; const r = P.member ? P.member.rank || 0 : 0; if (r >= 7 || P.realm >= 6) return 2; if (r >= 4 || P.realm >= 4) return 1; return 0; }
function mkCmdr(P, S, i) {
  const lv = S.v.foeLv, lad = S.v.foeLad, t = lad[lv], top = lv >= lad.length - 1;
  const n = i.makeNpc(P, `${S.v.foe} ${t}`, [0, 1], S.v.foeFid && i.facDef ? { fac: i.facDef(S.v.foeFid) } : {});
  n.org = S.v.foe; n.role = `${S.v.foe} ${t}`; if (S.v.foeFid) n.fid = S.v.foeFid;
  const wl = top && S.v.foeFid && P.world && P.world.F && P.world.F[S.v.foeFid] && P.world.F[S.v.foeFid].leader; if (wl && wl.name && !wl.dies && wl.name !== S.v.slain) n.name = wl.name;
  S.n.cmdr = n; S.v.cmdrT = t;
}
G.WAR_MKCMDR = mkCmdr; // 다른 데서 적장이 죽었으면 연계가 새 적장을 세운다(src/engine/events/chain.js runStep)
// 2026-12-09 사용자: 전쟁에서 적장을 베었는데 논공에서는 그 뒤에 나온 다른 사람(태명도장)을 벤 자로 불렸고, 그 사람이 나중에 가르침을 주었다.
// 내가 꺾은 적장은 그 자리에서 기록해 두고(S.v.slain), 죽였으면 같은 이름의 인연과 세계의 장문 자리에도 죽음을 남긴다
function fallen(P, S, c, kill) {
  if (!c) return; if (kill && c.alive !== false) { c.alive = false; c.died = P.year; }
  S.v.slain = c.name; S.v.slainT = S.v.cmdrT; S.v.slainDead = c.alive === false ? 1 : 0;
  if (c.alive !== false) return;
  for (const b of P.bonds || []) if (b !== c && b.name === c.name && b.alive !== false && (!b.org || !c.org || b.org === c.org)) { b.alive = false; b.died = P.year; }
  const wf = S.v.foeFid && P.world && P.world.F && P.world.F[S.v.foeFid], wl = wf && wf.leader;
  if (wl && wl.name === c.name) wl.dies = P.year; // 세계는 다음 해에 새 장문을 세운다
}
// 이기면 저쪽이 더 높은 사람을 내보낸다. kill: 이야기가 '베었다'고 적는 갈래(단원들과 에워싸 벤다)
const escalate = (n, kill) => (P, S, i, ok) => { S.v.score += ok ? n : -n; if (ok) { S.v.hero = 1; fallen(P, S, S.n.cmdr, kill); if (S.v.foeLv < S.v.foeLad.length - 2) { S.v.foeLv++; mkCmdr(P, S, i); S.v.cmdrDone = 0; } else if (S.n.cmdr && S.n.cmdr.alive === false) mkCmdr(P, S, i); /* 더 올라갈 자리가 없어도 벤 사람은 다시 나오지 않는다. 같은 자리에 다른 사람이 선다(2026-12-09 143세 생: 벤 부교주 마웅이 다음 판에 다시 마주 나왔다) */ } };
// 직책(당주·대주·장로·장문 등 사람을 거느리는 자리)이 있는가. 직책 없는 제자는 명을 따르거나 맡은 일에 자원할 뿐, 전쟁의 큰 줄기를 정하지 않는다(2026-12-09 사용자)
const hasPost = (P, i) => i.isHead(P) || (G.LIFE && G.LIFE.unitSize && G.LIFE.unitSize(P) > 0) || !!(P.member && P.member.instHead);
// 본산을 칠 수 있는가: 내가 이끄는 자리이고, 저쪽이 세계에 있는 세력이고, 크게 이기고 있을 때
const foeAlive = (P, S) => S.v.foeFid && P.world && P.world.F && P.world.F[S.v.foeFid] && P.world.F[S.v.foeFid].alive;
const canPursue = (P, S) => !S.v.pursued && S.v.tier >= 1 && S.v.score >= 6 && foeAlive(P, S) && hasPost(P, G.LIFE._in);
// 직책 없이 크게 이긴 전쟁: 본산을 칠지는 윗선이 정하고, 나는 명을 받거나 패잔병을 쫓는 일에 자원한다
const canFollow = (P, S) => !S.v.pursued && S.v.score >= 6 && foeAlive(P, S) && !hasPost(P, G.LIFE._in);

// 다음에 무슨 일이 올지: 전쟁의 시계가 다 됐으면 끝, 아니면 진중의 일 하나
function next(P, S) {
  const el = now(P) - S.v.t0;
  const sc = S.v.score + (G.LIFE && G.LIFE.WAR ? G.LIFE.WAR.chainEdge(S) : 0); // 진의 기세·사기가 전쟁의 끝에 얹힌다(src/engine/combat/war.js)
  if (el >= S.v.len) return canPursue(P, S) ? 'pursue' : canFollow(P, S) ? 'pursueOrd' : sc >= 2 ? 'won' : sc <= -2 ? 'lost' : 'truce';
  if (S.v.mor != null && S.v.mor < 25 && !S.v.fellBack) { S.v.fellBack = 1; return 'fallback'; } // 사기가 꺾인 진은 물러선다
  if (el >= 6 && P.R() < (S.v.parley ? 0.2 : 0.04)) return 'truce';
  if (S.v.unit < S.v.unit0 * 0.5 && P.R() < 0.5) return 'reinforce';
  if (S.v.score <= -3 && !S.v.fellBack) { S.v.fellBack = 1; return 'fallback'; }
  // 이 생에서 아직 겪지 않은 이야기가 남은 걸음만 뽑는다. 다 떨어지면 묻지 않고 지나가는 달이 온다(src/data/scenes/jh_war.js)
  const JW = G.JHWAR, pool = [['assault', 3], ['nightraid', 2], ['supply', 2], ['scout', 2], ['lull', 3], ['challenge', 1.5]].filter(p => JW.left(P, S, p[0]));
  pool.push(['quiet', pool.length ? 1 : 3]);
  if (!S.v.fallen && !S.v.junior && el >= 3) pool.push(['fallen', 1]);
  if (!S.v.parleyDone && el >= 5) pool.push(['parley', 1]);
  if (!S.v.cmdrDone && el >= 4) pool.push(['cmdr', 1.5]);
  if (S.v.tier >= 2 && el >= 2) pool.push(['vanguard', 2]);
  // 직책 없는 젊은 제자는 적장과 마주 서지 않는다. 진 앞의 도전도 드물게 닿고, 보급과 소강이 잦다
  if (S.v.junior) { for (let k = pool.length - 1; k >= 0; k--) { const id = pool[k][0]; if (id === 'cmdr' || id === 'vanguard') pool.splice(k, 1); else if (id === 'challenge') pool[k] = ['challenge', 0.5]; else if (id === 'supply' || id === 'lull') pool[k] = [id, pool[k][1] + 1.5]; } }
  if (G.LIFE && G.LIFE.WAR && G.LIFE.WAR.L) G.LIFE.WAR.L.chainPool(P, S, pool, el); // 상부의 지시·나를 노리는 칼·진중의 일(src/engine/combat/warlife.js)
  // 휴전 이야기가 오가는 동안에는 저쪽도 우리도 큰 공세를 걸지 않는다(2026-12-09 QA: 12월에 사절이 왔는데 이듬해 공세가 이어졌다)
  const opts = pool.filter(p => (p[0] !== S.v.last || p[0] === 'quiet') && !(S.v.parley && ['assault', 'nightraid', 'challenge', 'cmdr', 'vanguard'].includes(p[0])));
  let r = P.R() * opts.reduce((a, p) => a + p[1], 0);
  for (const [k, w] of opts) { r -= w; if (r <= 0) { S.v.last = k; return k; } }
  return 'quiet';
}

CH.war = {
  n: '전쟁',
  first: 'order',
  noHome: true,
  plain: true, // 손으로 짠 장면이라 덧붙임 층(다시 묻기·꼬리말)을 받지 않는다(src/engine/events/chain.js)
  battle: true, // 진중의 칼은 싸움터의 칼이다(src/engine/events/chain.js)
  // 2026-12-06 세력전: 내 활약이 진의 기세·사기를 움직이고, 그것이 무리 싸움 위력과 전쟁의 끝에 얹힌다(src/engine/combat/war.js)
  beat: (P, S, i, c, ok) => { if (G.LIFE && G.LIFE.WAR) G.LIFE.WAR.chainBeat(P, S, c, ok); },
  status: (P, S) => G.LIFE && G.LIFE.WAR ? G.LIFE.WAR.chainStatus(S) : '',
  mul: (P, S) => G.LIFE && G.LIFE.WAR ? G.LIFE.WAR.chainMul(S) : 1,
  onEnd: (P, S) => { if (G.LIFE && G.LIFE.WAR) G.LIFE.WAR.chainEnd(P, S); },
  worldOver: (P, S) => !!S.v.wEnd && P.year * 12 + (P.month || 1) > S.v.wEnd + 2,
  worldOverT: '몸을 추스르고 나니 전쟁은 이미 끝나 있었다. {front}의 진도 흩어진 뒤였다.',
  worldOverHurtT: '후방 막사에 누워 있는 사이 휴전 소식이 왔다. {front}의 진은 흩어졌고, 나는 들것에 실려 돌아왔다.',
  lateJoin: {
    t: '{txt} 소집령이 왔지만 아직 자리에서 일어날 수 없는 몸이다. 상처가 아무는 대로 {front:로} 가기로 했다.',
    back: '상처가 아물었다. 짐을 꾸려 {front:로} 향했다.',
    over: (P, S) => P.year * 12 + (P.month || 1) - S.v.t0 >= S.v.len,
    overT: '상처가 아물기도 전에 {front}의 싸움이 멎었다는 소식이 왔다.',
    go: 'road',
  },
  camp: '크게 다쳐 후방 막사로 옮겨졌다. 의원이 상처를 꿰매며 한동안 칼을 잡지 말라 했다. 전쟁은 나 없이도 이어진다.',
  resume(P, S, i) {
    const gone = now(P) - (S.pausedAt || now(P));
    const n = next(P, S);
    if (['won', 'lost', 'truce'].includes(n)) { i.say(P, `막사에서 몸을 추스르는 사이 ${S.v.front}의 소식이 들려왔다.`, 'recall'); return n; }
    i.say(P, `상처가 아물어 다시 ${S.v.front}의 진으로 돌아갔다. 그사이 ${gone >= 12 ? `${Math.floor(gone / 12)}년` : `${Math.max(1, gone)}달`}이 흘렀다. 단원들이 반겼다.`, 'recall');
    return n;
  },
  init(P, S, i) {
    const side = i.sideOf(P);
    const mem = P.member && !['객경', '속가'].includes(P.member.kind) ? P.member : null, f = mem && i.facDef(mem.fid);
    S.v.sworn = mem && !P.flags.ronin ? 1 : 0; S.v.fid = mem && mem.fid;
    S.v.hq = f ? f.n : side === '마' ? '교' : '맹';
    S.v.foe = S.v.foe || (side === '마' ? '무림맹' : '마교');
    S.v.txt = S.v.txt || '';
    S.v.front = pick(P, ['구강 나루', '형산 아래 들판', '무한 남쪽 고개', '신양 관도', '장사 외곽의 갈대밭', '양양 성 밖']);
    S.v.rankTxt = mem && G.LIFE.rankName ? `${f.n} ${G.LIFE.rankName(P)}인` : '';
    S.v.unit = Math.max(8, i.squadOf(P) + Math.floor(P.R() * 8));
    S.v.unit0 = S.v.unit;
    S.v.unitAvg = Math.max(0.6, P.realm - 2); // 붙여 준 단원은 나보다 두 단 아래
    S.v.t0 = now(P);
    S.v.len = /정마대전/.test(S.v.txt) ? 18 + Math.floor(P.R() * 42) : 6 + Math.floor(P.R() * 24); // 아무도 모른다
    S.v.score = 0;
    const foeT = side === '마' ? '정파' : '마교';
    const ff = (G.FACTIONS || []).find(f => f.n === S.v.foe);
    // 저쪽 부대 이름은 저쪽 세력의 결을 따른다: 정파는 검대·순찰대, 마교는 혈랑대·마검대, 사도련·사파는 흑귀대·흑살대. 마교와 사도련이 한 표를 쓰지 않는다(원장 L-A408. 2026-12-09: 정파끼리 붙은 전쟁에서 저쪽이 혈랑대)
    const foeT0 = ff ? ff.t : side === '마' ? '정' : '마';
    S.v.foeUnit = pick(P, foeT0 === '마' ? ['혈랑대', '마검대', '선봉대'] : foeT0 === '사' || foeT0 === '암' ? ['흑귀대', '흑살대', '선봉대'] : ['검대', '순찰대', '선봉대']);
    // 정파와 마교가 맞붙은 큰 싸움의 화의는 한 문파가 아니라 우리 편의 맹·교가 받는다(원장 L-A439)
    S.v.truceBy = /정마대전/.test(S.v.txt) || !ff || ['league', 'demon'].includes(ff.lad) ? ({ 정: '무림맹', 마: '교', 사: '사도련' })[side] || null : null;
    S.v.foeFid = ff ? ff.id : null; S.v.foeBig = !ff || ['league', 'demon'].includes(ff.lad) || (ff.prestige || 1) >= 3;
    S.v.foeLad = FOE_LADS[ff ? ff.lad : (side === '마' ? 'league' : 'demon')] || FOE_LADS.sect;
    S.v.tier = myTier(P, i); S.v.foeLv = [0, 1, 3, 4][S.v.tier];
    if (S.v.tier >= 2) S.v.foeUnit = pick(P, ['정예대', '친위대', '장로원 무사들']);
    mkCmdr(P, S, i); void foeT;
    // 우리 쪽 진을 누가 맡는가(2026-12-09 사용자: 양쪽 누가 이끄는지가 보이지 않는다). 수장이면 내가 맡는다
    if (i.isHead(P) || S.v.tier >= 3) { S.v.lead = P.name; S.v.leadT = ''; } else { const ld = i.makeNpc(P, `${S.v.hq} 장로`, [1, 2], P.member && i.facDef ? { fac: i.facDef(P.member.fid) } : {}); if (f && f.lad === 'sect' && ['불', '도'].includes(f.rel) && G.LIFE.religiousName) ld.name = G.LIFE.religiousName(P, f, true, 1); S.v.lead = ld.name; S.v.leadT = side === '마' && !mem ? '호법' : '장로'; }
    S.v.ally = i.makeNpc(P, '옆 단 단주', [-1, 0]).name;
    // ver 2: 사람을 거느리는 자리(조장·대주·단주·장로)가 없는 젊은 제자는 단을 이끌지 않고 사형이 이끄는 단의 뒷줄에 선다
    S.v.junior = P.v2 && S.v.sworn && S.v.tier === 0 && !hasPost(P, i) && (mem.rank || 0) < 4 ? 1 : 0;
    if (S.v.junior) { const sect = f && f.lad === 'sect'; S.v.capt = i.makeNpc(P, sect ? `${S.v.hq} 일대제자` : `${S.v.hq} 단주`, [1, 2]).name; S.v.captT = sect ? '사형' : '단주'; }
    S.v.where = S.v.front;
  },
  steps: {
    // 진중의 일(src/engine/combat/warlife.js): 상부의 지시, 주목도가 부른 칼, 투항 권유·밀고·포로·공 다툼·적장과의 은원
    edict: { gen: (P, S, i, mo) => G.LIFE.WAR.L.edict(P, S, mo), go: next },
    marked: { gen: (P, S, i, mo) => G.LIFE.WAR.L.marked(P, S, mo), go: next },
    turn: { gen: (P, S, i, mo) => G.LIFE.WAR.L.turn(P, S, mo), go: next },
    // 장면 대본(src/data/scenes/jh_war.js, 카드는 docs/design/story/events-jianghu-cards.md): 뒷줄과 단주의 이야기가 따로 있다
    supply: { gen: G.JHWAR.step('supply'), go: next },
    assault: { gen: G.JHWAR.step('assault'), go: next },
    nightraid: { gen: G.JHWAR.step('nightraid'), go: next },
    scout: { gen: G.JHWAR.step('scout'), go: next },
    lull: { gen: G.JHWAR.step('lull'), go: next },
    challenge: { gen: G.JHWAR.step('challenge'), go: next },
    quiet: { gen: function* (P, S, i, mo) { return G.JHWAR.quiet(P, S, i, mo); }, go: next },
    road: { gen: function* (P, S, i, mo) { S.v.foeMen = Math.max(6, Math.round(S.v.unit * (0.7 + P.R() * 0.6))); return yield* G.JHWAR.step('road')(P, S, i, mo); }, go: next },
    order: {
      title: '소집',
      genIf: (P, S) => S.v.sworn, gen: G.JHWAR.step('order'), go: 'road', // 명을 받는 사람은 대본으로, 매인 데 없는 사람은 아래의 방 앞 장면으로
      s: '{txt} 고을 관아 앞에 {hq}의 방이 붙었다. 뜻있는 무인은 {front:로} 모이라는 글이었다. 탁자 뒤에 서기가 붓을 들고 앉아 있었고, 내 앞에 선 농부는 낫을 들고 있었다. 서기가 낫은 안 된다고 하자 농부가 뒤를 돌아보았다. "그럼 이 사람은 됩니까?" 서기의 눈이 내 허리춤으로 왔다.',
      ch: [
        { t: '이름을 대고 장부에 적게 한다', h: ['전쟁이 끝날 때까지 전장에 있게 될 것 같다', '언제 끝날지 모른다. 공을 세우면 직책과 사람이 따른다'], ok: { t: '서기가 이름 옆에 무인이라고 적었다. 농부는 낫을 든 채 서 있다가 수레꾼은 받느냐고 물었다. 떠나는 날 그는 정말로 소를 끌고 나왔다.', go: 'road', wait: 0 } },
        { t: '"저쪽은 누구요?" 하고 먼저 묻는다', c: '수읽기', dc: 50, h: ['물어보면 저쪽이 누군지 알 것 같다', '알아 두면 길에서 한 수 앞선다'],
          ok: { t: '{foe}의 {foeUnit}, 우두머리 이름은 {cmdr}. 서기가 목소리를 낮췄다. "봄에도 이 탁자에서 이름을 적었소. 종이 한 장이 꽉 찼지. 돌아와서 제 이름을 지운 사람은 하나요." 그 하나가 농부의 형이었다. 나는 붓을 받아 내 손으로 이름을 적었다.', set: { knows: 1 }, go: 'road', wait: 0 },
          bad: { t: '가 보면 안다고 했다. 뒤에 선 사람들이 밀었고, 서기는 이미 다음 줄을 비워 두고 있었다. 이름을 말하자 그 줄이 찼다.', go: 'road', wait: 0 } },
        { t: '농부의 어깨를 두드리고 줄에서 빠진다', h: ['소속이 없으니 탓할 사람은 없을 것 같다', '탓하는 이는 없지만 이름은 조금 깎인다'],
          ok: { t: '서기가 붓을 든 채 나를 보다가 다음 사람을 불렀다. 골목을 돌 때까지 등이 따가웠다. 칼을 찬 사람이 줄에서 빠지는 것을 다들 보고 있었다.', fx: ['fame-100'], end: { quit: true, keepUnit: true } } },
      ],
    },
    reinforce: {
      title: '보충',
      enter(P, S) { S.v.add = Math.max(3, S.v.unit0 - S.v.unit); S.v.unit += S.v.add; },
      s: (P, S) => pick(P, ['후방에서 새로 모은 {add}명이 왔다. 신발이 다 새것이었다. 먼저 있던 사람들이 그 신발을 보고 저마다 제 발을 내려다보았다. ', '{hq}에서 사람 {add}명을 보냈다. 인솔해 온 자가 명단을 넘기며 몇은 칼을 잡은 지 석 달이 안 됐다고 했다. 그 몇이 누구인지는 말하지 않아도 보였다. ']) + (S.v.junior ? '뒷줄에서 나보다 뒤에 서는 사람이 처음으로 생겼다. 하나가 어디서 자면 되느냐고 물어서 내 옆자리를 가리켰다.' : '빈자리마다 새 얼굴이 하나씩 들어갔다. 이제 {unit}명이다.'),
      ch: [{ t: '받아들인다', ok: { run(P, S) { S.v.unitAvg = Math.max(0.6, S.v.unitAvg - 0.1); }, go: next } }],
    },
    fallen: {
      title: '옆 단의 전사',
      enter(P, S) { S.v.fallen = 1; S.v.left = Math.max(4, Math.round(S.v.unit * (0.4 + P.R() * 0.4))); },
      s: '{ally:가} 죽었다. 큰 싸움도 아니었다. 물을 길으러 나갔다가 화살 하나를 맞았다고 했다. 저녁에 그의 단 {left}명이 솥을 들고 우리 불가로 왔다. {hq}에서 나에게 붙이라 했다는 것이다. 맨 앞에 선 부단주가 솥을 내려놓지 못하고 물었다. "저희는 어디에 앉으면 됩니까."',
      ch: [
        { t: '자리를 내주고 그들을 우리 단에 받아들인다', h: ['사람이 늘겠지만 낯선 이들이다', '처음엔 겉돌지만 함께 싸우면 내 사람이 된다'], ok: { t: '두 솥이 나란히 끓었다. 며칠은 저희 솥에서만 떠먹었다. 어느 저녁 누가 국자를 잘못 넣었고, 그 뒤로는 아무 솥에서나 떴다.', run(P, S, i) { S.v.unit += S.v.left; i.say(P, `이제 우리 단은 ${G.LIFE.menWord(S.v.unit)}이다.`, 'muted'); }, go: next } },
        { t: '"그대가 단주를 맡으시오. 내가 위에 청해 보겠소."', c: '지략', dc: 45, h: ['그 단 사람들이 고마워할 것 같다', '새 단주가 서면 그 단은 나와 벗처럼 움직인다'], ok: { t: '이틀 만에 답이 왔다. 부단주가 단주가 되었다. 그는 솥을 도로 들고 제 불가로 갔다. 다음 싸움에서 그 단은 부르지 않았는데도 우리 옆에 와서 섰다.', fx: ['fame+200'], go: next }, bad: { t: '{hq:는} 청을 받지 않았다. 사람이 모자라 단 하나를 따로 둘 수 없다고 했다. 부단주는 그럴 줄 알았다며 솥을 내려놓았다.', run(P, S, i) { S.v.unit += S.v.left; i.say(P, `이제 우리 단은 ${G.LIFE.menWord(S.v.unit)}이다.`, 'muted'); }, go: next } },
      ],
    },
    parley: {
      title: '휴전 사절',
      enter(P, S) { S.v.parleyDone = 1; },
      s: (P, S) => `저쪽에서 백기를 든 노인이 나귀를 타고 왔다. 화의를 말하러 온 사절이라 했다. ${S.v.junior ? '{captT} {capt:이} 앞에 서고 나와 몇이 뒤를 맡아' : '우리 단이 앞뒤를 맡아'} 본진까지 데려가라는 명이었다. 막사 사이를 지나는데 사람들이 하나둘 일어섰다. 지난달 아우를 묻은 사람이 칼을 뽑은 채 길 가운데에 섰다. "비켜 주시오. 저 늙은이 목 하나면 되오." 나귀 위의 노인은 백기를 두 손으로 쥐고 있었다. 깃대가 떨렸다.`,
      ch: [
        { t: '칼을 뽑지 않고 사절 앞을 막아선다', c: '의지', dc: 45, h: ['전쟁이 끝날 길이 열릴 것 같다', '사절이 무사하면 휴전 이야기가 오간다'],
          ok: { t: '그의 칼끝이 내 가슴에 닿았다. 옷이 조금 갈라졌다. 나는 아우의 이름을 물었다. 그가 이름을 말했고, 말하고 나서 칼이 내려갔다. 노인이 나귀에서 내려 그 이름을 종이에 적었다. 본진에서는 사흘 밤 불이 꺼지지 않았다. 화의 이야기가 오가기 시작했다.', set: { parley: 1 }, run(P, S) { S.v.len = Math.min(S.v.len, now(P) - S.v.t0 + 1 + Math.floor(P.R() * 3)); }, fx: ['align+2'], go: next },
          bad: { t: '앞을 막는 사이 옆에서 다른 칼이 나왔다. 노인은 어깨를 맞고도 백기를 놓지 않았다. 본진에는 닿았지만 입을 열지 못했고, 나귀는 다음 날 혼자 돌아갔다.', go: next } },
        { t: '고개를 돌리고 비켜서 사절을 베게 둔다', h: ['전쟁이 길어질 것 같다', '전쟁이 길어지고, 이름이 검어진다'], ok: { t: '백기가 땅에 떨어지는 소리는 작았다. 칼을 든 사람은 원하던 것을 하고 나서 그 자리에 주저앉았다. 저녁에 저쪽 진에서 북이 울렸고 아침까지 멎지 않았다. 사절이 온 길을 누가 열어 주었는지, 며칠 뒤에는 모르는 사람이 없었다.', run(P, S) { S.v.len += 6; S.v.parley = 0; }, fx: ['infamy+300'], go: next } },
      ],
    },
    cmdr: {
      title: '적장',
      enter(P, S) { S.v.cmdrDone = 1; },
      s: '싸움이 가장 엉킨 자리에서 갑자기 앞이 비었다. 저쪽 사람들이 스스로 물러나 둥근 빈터를 만들었다. 가운데에 {cmdr:이} 서 있었다. {foe}의 {cmdrT}. 여태 깃발 밑에서만 보던 얼굴이었다. 그가 칼에 묻은 것을 소매로 닦으며 말했다. "네가 거기 서 있으면 우리 애들이 앞으로 못 간다. 비켜 주겠느냐?"',
      ch: [
        { t: '"비켜 줄 생각 없소. 나와 겨룹시다."', fight: { use: 'cmdr', lethal: true }, h: ['일대일이다. 목숨이 걸린다', '꺾으면 저쪽이 흔들리고, 더 높은 사람이 나온다'], ok: { t: '{cmdr:이} 쓰러지자 둥글게 섰던 저쪽 사람들이 한 걸음씩 물러섰다. 깃발을 든 사람이 깃발을 내려야 할지 몰라 두리번거렸다. 우리 쪽에서 누가 먼저 뛰었고, 그다음은 다 같이 뛰었다.', set: { hero: 1 }, run: escalate(3), fx: ['fame+2000', 'real+60'], go: next }, bad: { t: '칼이 두 번 맞고 세 번째에 내 발이 밀렸다. 단원들이 사이로 뛰어들어 나를 뒤로 끌어냈다. {cmdr:은} 쫓아오지 않았다. 빈터를 가로질러, 아까 비키라던 그 자리로 걸어왔다.', run: win(1), go: next } },
        { t: '손짓으로 단원들을 불러 함께 에워싼다', need: (P, S) => S.v.unit >= 5, squad: { band: BAND, role: '{foe} {foeUnit} 친위', men: (P, S) => Math.max(4, Math.round(S.v.unit * 0.5)) }, h: ['함께 치면 덜 위험하겠지만 공은 나뉠 것 같다', '단원을 몇 잃겠지만 {cmdr:을} 확실히 잡는다'],
          ok: { t: '빈터가 사라졌다. 친위와 단원들이 엉킨 틈으로 창 셋이 한꺼번에 들어갔다. {cmdr:은} 누구 손에 죽는지 보려는 듯 고개를 돌렸는데, 창을 쥔 사람들도 누구 것이 먼저였는지 몰랐다.', set: { hero: 1 }, run: escalate(2, true), fx: ['fame+1200'], go: next }, bad: { t: '친위가 먼저 알아채고 그를 감쌌다. {cmdr:은} 끌려가면서 뒤를 돌아보고 고개를 저었다. 화난 얼굴이 아니라 시시하다는 얼굴이었다.', run: win(1), go: next } },
      ],
    },
    // 높은 자리에서는 전면전의 선봉에 선다. 저쪽의 우두머리급을 꺾고 진을 가른다
    vanguard: {
      title: '전면전',
      s: (P, S) => S.v.vgN ? '두 번째 선봉이었다. 지난번에 내 왼쪽에 섰던 사람은 없고 그 자리에 새 얼굴이 서 있었다. 맞은편 맨 앞에 {foe}의 {cmdrT} {cmdr:이} 나와 있었다. 그도 옆 사람에게 무언가 말하고 있었다. 북이 울리기 전에 하는 말은 어느 쪽이나 비슷할 것이다.' : '양쪽 본진이 다 나왔다. 선봉은 우리였다. 북이 울리기 전의 짧은 동안은 이상하게 조용해서, 뒷사람 갑옷 끈 당기는 소리까지 들렸다. 맞은편 맨 앞에 {foe}의 {cmdrT} {cmdr:이} 있었다. 북이 울렸다. 내가 뛰어야 뒤가 뛴다.',
      enter(P, S) { S.v.vgSeen = (S.v.vgSeen || 0) + 1; S.v.vgN = S.v.vgSeen > 1 ? 1 : 0; },
      ch: [
        { t: '{cmdr:을} 보고 곧장 달린다', fight: { use: 'cmdr', lethal: true }, h: ['꺾으면 저쪽 진이 통째로 무너질 것 같다', '우두머리를 꺾으면 저쪽 진이 갈라지고, 저쪽은 더 높은 사람을 내보낸다'],
          ok: { t: '{cmdr:을} 꺾은 자리에서 멈추지 못했다. 뒤에서 미는 힘이 그대로 나를 저쪽 진 한가운데로 밀어 넣었다. 정신이 들었을 때는 저쪽 솥단지들 사이에 서 있었다. 앞에 아무도 없었다.', run: escalate(3), fx: ['fame+2500', 'real+60'], go: next },
          bad: { t: '첫 부딪힘에서 막혔다. 내가 멈추자 뒤가 내 등에 부딪혀 멈췄고, 선봉 전체가 그 자리에서 엉켰다. {hq} 쪽에서 물러나라는 북이 울렸다.', run: win(1), go: next } },
        { t: '뛰는 단원들의 옆을 따라가며 줄을 맞춘다', squad: { band: BAND, role: '{foe} {foeUnit}', men: (P, S) => Math.round(S.v.unit * (0.8 + P.R() * 0.4)) }, h: ['덜 위험하겠지만 공은 작을 것 같다', '단원들이 맞붙는다. 우두머리는 그대로 남는다'],
          ok: { t: '줄이 끊어지지 않은 채로 부딪쳤다. 저쪽 앞줄이 먼저 한 걸음 물러났고, 한 걸음이 두 걸음이 되었다. {cmdr:은} 마지막까지 제자리에 있다가 혼자 남은 것을 알고 돌아섰다.', run: win(1), go: next }, bad: { t: '가운데가 먼저 끊어졌다. 양쪽으로 갈라진 단원들을 하나씩 주워 모아 돌아왔다. 다 모으지는 못했다.', run: win(1), go: next } },
      ],
    },
    // 크게 이기고 있으면 본산까지 몰아칠 수 있다
    pursue: {
      title: '패주',
      enter(P, S) { S.v.pursued = 1; },
      s: '아침에 나가 보니 {foe}의 진이 비어 있었다. 밥이 솥째 남아 있었다. 깃발과 수레바퀴 자국이 저들의 본산 쪽으로 나 있었다. 장막에서는 말이 갈렸다. 지금 화의를 받으면 이긴 채로 끝난다는 쪽과, 돌려보내면 십 년 뒤에 다시 온다는 쪽이었다. 양쪽이 말을 멈추고 나를 보았다.',
      read: ['솥에 든 밥이 아직 따뜻하다. 멀리 못 갔다.', (P, S) => S.v.foeBig ? '저쪽은 뿌리가 깊다. 본산을 쳐도 문을 닫게 할 수는 있어도 뿌리째 뽑기는 어렵다.' : '저쪽 본산은 비어 간다. 산문만 넘으면 끝이다.'],
      ch: [
        { t: '"바퀴 자국이 지워지기 전에 따라갑시다."', h: ['저쪽 우두머리와 마주하게 될 것 같다', '본산 앞에서 저쪽의 맨 윗사람이 기다린다'], ok: { t: '반대하던 사람들도 말에 올랐다. 자국을 따라가는 길에 버려진 짐이 갈수록 많아졌다. 갑옷, 이불, 나중에는 신발이었다.', go: 'siege', wait: 0 } },
        { t: '"저 솥에 밥을 두고 간 사람들입니다. 여기서 끝냅시다."', h: ['전쟁을 여기서 끝낸다', '이긴 채로 끝내고, 저쪽은 살아남는다'], ok: { t: '십 년 뒤를 말하던 사람은 끝까지 고개를 저었다. 그래도 화의의 글은 그날로 나갔다. 남은 밥은 단원들이 데워 먹었다.', go: 'won', wait: 0 } },
      ],
    },
    // 직책 없이 크게 이긴 전쟁(2026-12-09 사용자: 자리 없는 제자가 끝장을 보자고 나서서 저쪽 장문인에게 몸소 덤볐다).
    // 본산을 칠지는 장막 안의 윗선이 정한다. 나는 명을 받들거나, 달아나는 패잔병을 쫓는 일에 자원한다
    pursueOrd: {
      title: '패주',
      enter(P, S) { S.v.pursued = 1; S.v.hqPush = (S.v.foeBig ? P.R() < 0.3 : P.R() < 0.65) ? 1 : 0; },
      s: (P, S) => '아침에 {foe}의 진이 비어 있었다. 바퀴 자국은 저들의 본산 쪽으로 나 있었다. 장막 안에서 {leadT} {lead:과} 어른들이 밤새 다투는 소리가 났다. 말뜻은 들리지 않고 탁자 치는 소리만 들렸다. 새벽에 휘장이 걷혔다. ' + (S.v.hqPush ? '본대가 본산을 친다. 우리 단은 뒤를 받친다. 전령이 그렇게 외치고 다음 막사로 뛰어갔다.' : '화의를 받는다. 각 단은 진을 거둘 채비를 하라. 전령의 목소리가 어쩐지 들떠 있었다.'),
      read: ['장막에서 나오는 어른들 낯빛이 무겁다.', (P, S) => S.v.foeBig ? '저쪽은 뿌리가 깊다. 본산을 쳐도 문을 닫게 할 뿐 뿌리째 뽑기는 어렵다는 말이 돈다.' : '저쪽 본산은 비어 간다는 말이 돈다.'],
      ch: [
        { t: '명대로 산 아래 길목에 선다', need: (P, S) => S.v.hqPush, h: ['공은 크지 않겠지만 단원들을 잃지 않을 것 같다', '본산은 본대가 친다. 우리 단은 산 아래 길목을 지킨다'],
          ok: { t: '산 위에서 밤새 함성이 들렸다. 새벽녘에 늙은 종지기 하나가 종을 안고 내려오다가 우리를 보고 멈췄다. 아무도 막지 않았다. 그는 종이 울리지 않게 안쪽을 손으로 쥐고 지나갔다.', go: (P, S) => P.R() < 0.55 ? (crush(P, S, true), 'razedBy') : 'heldOff', wait: 0 } },
        { t: '뒷길로 빠지는 자들을 막겠다고 나선다', need: (P, S) => S.v.hqPush, squad: { band: BAND, role: '{foe}의 패잔병', men: (P, S) => Math.max(3, Math.round(S.v.unit * 0.5)) }, h: ['공이 따로 서겠지만 쫓기는 자들도 칼을 든다', '본대 옆길로 빠지는 저쪽 무리를 막는다. 장부나 사람을 건질 수 있다'],
          ok: { t: '골짜기에서 막아 세운 무리의 짐에서 {foe}의 장부와 인장이 나왔다. 그것을 지고 있던 사람은 끝까지 쌀이라고 우겼다. 장막에 올리자 {lead:이} 인장을 뒤집어 보다가 내 이름을 물었다.', run: win(1), fx: ['fame+600'], go: (P, S) => P.R() < 0.6 ? (crush(P, S, true), 'razedBy') : 'heldOff', wait: 0 },
          bad: { t: '쫓기는 사람들이 더 무서웠다. 골짜기에서 밀려났고, 몇이 뒷길로 빠져나갔다. 짐을 진 사람이 마지막으로 돌아보았다.', go: (P, S) => P.R() < 0.5 ? (crush(P, S, true), 'razedBy') : 'heldOff', wait: 0 } },
        { t: '더 쫓지 않고 진을 거두어 돌아간다', need: (P, S) => !S.v.hqPush, h: ['이긴 채로 끝난다', '저쪽은 살아남는다'], ok: { t: '말뚝을 뽑은 구멍마다 물이 고였다. 누가 이제 뭘 하느냐고 물었고, 아무도 바로 대답하지 못했다.', go: 'won', wait: 0 } },
        { t: '지금 쳐야 한다는 글을 써서 장막에 올린다', need: (P, S) => !S.v.hqPush, c: '지략', dc: 60, h: ['정해진 일은 바뀌지 않겠지만 어른들 눈에 들 수도 있을 것 같다', '화의는 그대로다. 글이 닿으면 이름이 남는다'],
          ok: { t: '화의는 그대로 맺어졌다. 며칠 뒤 {lead:이} 지나가다 멈춰 섰다. "네 말이 틀린 건 아니다. 틀린 말이 아니라고 다 하는 것도 아니다." 글은 돌려주지 않았다. 품에 넣어 둔 모양이었다.', run(P) { P.merit = (P.merit || 0) + 3; }, go: 'won', wait: 0 },
          bad: { t: '글은 장막 앞에서 막혔다. 문을 지키던 사람이 겉봉의 이름만 보고 돌려주었다. 뜯지도 않은 채였다.', go: 'won', wait: 0 } },
      ],
    },
    razedBy: {
      title: '전쟁의 끝',
      s: (P, S) => S.v.razed === 'wipe' ? '날이 밝자 {foe}의 산문에 {hq}의 깃발이 올랐다. 산 위에서 내려온 사람들은 이겼다는 말보다 물부터 찾았다. 등에 진 현판 조각을 땔감으로 쓰려는 것을 누가 말렸다. {foe:는} 이날로 강호에서 이름이 지워졌다.' : '날이 밝자 산 위의 문이 안에서 닫혔다. 빗장 지르는 소리가 아래까지 들렸다. {foe:가} 남은 제자들을 거두어 봉문한다는 전갈이 내려왔다. 문 앞에 신발 한 짝이 떨어져 있었는데 아무도 가지러 나오지 않았다.',
      ch: [{ t: '진을 거둔다', ok: { set: { endK: 'won' }, go: 'reward', wait: 0 } }],
    },
    heldOff: {
      title: '전쟁의 끝',
      // 저쪽 본산의 문을 「산문」이라 쓰면 내 소속 말씨로 바뀌어(세가면 「본가 대문」) 남의 본산에 붙는다. 큰 전쟁의 화의는 내 문파가 아니라 우리 편의 맹·교·련이 받는다(원장 L-A439)
      s: (P, S) => `본대는 끝내 {foe}의 본산 문턱을 넘지 못했다. 들것이 줄지어 내려왔다. ${S.v.truceBy || '{hq}'}에서 화의를 받기로 했다. 저쪽 깃발은 본산 위에 그대로 있었고, 그 밑에서 누가 이쪽을 내려다보고 있었다. 서로 욕을 하기에는 너무 멀었다.`,
      ch: [{ t: '진을 거둔다', ok: { set: { endK: 'won' }, go: 'reward', wait: 0 } }],
    },
    siege: {
      title: '본산',
      enter(P, S, i) { S.v.foeLv = S.v.foeLad.length - 1; mkCmdr(P, S, i); },
      s: '{foe}의 본산은 조용했다. 부서진 산문 안쪽 마당을 {cmdrT} {cmdr:이} 비로 쓸고 있었다. 뒤로 남은 제자들이 섬돌에 앉아 있었는데 칼을 쥔 사람은 몇 되지 않았다. 그가 비를 기둥에 기대 놓고 칼을 집었다. "손님이 온다고 해서 쓸던 참이오. 마당은 더럽히지 맙시다. 나 하나로 끝냅시다."',
      ch: [
        { t: '단원들을 산문 밖에 세워 두고 마당으로 들어선다', fight: { use: 'cmdr', lethal: true }, h: ['저쪽의 마지막 칼이다', '이기면 저쪽은 끝난다'],
          ok: { t: '{cmdr:이} 쓰러진 자리는 그가 쓸어 놓은 자국 위였다. 섬돌에 앉았던 제자들이 일어나 칼을 한데 모아 내려놓았다. 그중 가장 어린 아이가 비를 집어 들었다가, 어디를 쓸어야 할지 몰라 서 있었다.', run(P, S, i, ok) { if (ok) { S.v.hero = 1; fallen(P, S, S.n.cmdr); } crush(P, S, ok); }, fx: ['fame+3000', 'real+80'], go: 'razed' },
          bad: { t: '마당을 나올 때는 단원들의 어깨를 빌려야 했다. {cmdr:은} 쫓지 않았다. 산을 내려오는 동안 뒤에서 비질하는 소리가 다시 났다.', go: 'won', wait: 0 } },
        { t: '손을 들어 단원들을 함께 들여보낸다', need: (P, S) => S.v.unit >= 5, squad: { band: BAND, role: '{foe}의 남은 제자', men: (P, S) => Math.max(5, Math.round(S.v.unit * 0.8)) }, h: ['함께 치면 덜 위험하겠지만 우두머리는 빠져나갈 수 있다', '산문은 깨지지만 우두머리는 달아날 수 있다'],
          ok: { t: '섬돌에 앉았던 사람들이 다 일어섰다. 칼이 없는 사람은 비를 들었다. 마당이 비었을 때 {cmdr:은} 보이지 않았다. 뒷산 쪽 쪽문이 열려 있었고, 문턱에 핏자국이 작게 이어져 있었다.', run(P, S, i, ok) { S.v.foeBig = true; crush(P, S, ok); }, fx: ['fame+1500'], go: 'razed' },
          bad: { t: '칼 없는 사람들까지 문을 막고 섰다. 밟고 넘어가야 하는데 앞줄이 먼저 멈췄다. 해가 지고 군을 물렸다.', go: 'won', wait: 0 } },
      ],
    },
    razed: {
      title: '전쟁의 끝',
      s: (P, S) => S.v.razed === 'wipe' ? '{foe}의 현판을 내리는 데 네 사람이 붙었다. 못이 깊이 박혀 있었다. 전각에 불이 붙자 새들이 처마에서 한꺼번에 날아올라 한참을 돌다가 다른 산으로 갔다. {foe:는} 이날로 강호에서 이름이 지워졌다.' : '{foe}의 남은 사람들이 안에서 문을 닫았다. 봉문이다. 다시 열리는 날을 내가 볼 수 있을지는 모르겠다. 문틈으로 향냄새가 나왔다.',
      ch: [{ t: '진을 거둔다', ok: { set: { endK: 'won' }, go: 'reward', wait: 0 } }],
    },
    fallback: {
      title: '물러나라는 명',
      s: (P, S) => '선이 무너졌다. 다음 고개까지 물러나 진을 다시 치라는 명이 왔다. 고개로 오르는 길은 하나고 다리도 하나였다. 다친 사람을 실은 수레가 아직 다리 이쪽에 있는데 저쪽 추격대의 먼지가 보였다. ' + (S.v.junior ? '{captT} {capt:이} 다리 앞에서 몸을 돌렸다. "뒷줄은 건너라. 앞줄은 나하고 있는다." 그러고는 앞줄이 몇 남지 않은 것을 보았다.' : '수레를 끌던 사람이 나를 보았다. 버리고 건너도 되느냐는 눈이었다.'),
      ch: [
        { t: '다리 이쪽에 남아 막는다', squad: { band: BAND, role: '{foe} 추격대', men: (P, S) => Math.max(4, Math.round(S.v.unit * 0.6)) }, h: ['내가 막으면 단원들이 살 것 같다', '내가 막으면 단원 대부분이 산다. 나는 다칠 수 있다'],
          ok: { t: '마지막 수레가 건너고 나서 우리도 뒷걸음으로 건넜다. 다리 널을 뜯어 물에 던졌다. 추격대는 건너편에 서서 우리가 널을 다 뜯을 때까지 보고만 있었다.', run(P, S) { S.v.score += 1; }, fx: ['fame+400'], go: next }, bad: { t: '다리 위까지 밀렸다. 수레는 건넜고, 우리는 물로 뛰어내린 사람이 더 많았다. 새 진에서 젖은 깃발을 말려 다시 세웠다.', go: next } },
        { t: '수레를 가운데 끼우고 줄을 맞춰 건넌다', c: '지략', dc: 50, h: ['대열만 지키면 덜 잃을 것 같다', '대열을 지키면 추격대가 함부로 덤비지 못한다'],
          ok: { t: '뛰고 싶은 것을 참는 일이 가장 힘들었다. 뛰지 않고 걸었더니 추격대도 달려들지 못했다. 매복이 있는 줄 안 모양이다. 다 건너고 나서야 다들 뛰었다.', go: next }, bad: { t: '다리 가운데서 수레바퀴가 빠졌다. 줄이 앞뒤로 끊어졌고 뒤에 남은 사람들은 고개를 넘지 못했다.', fx: ['unit-2'], go: next } },
      ],
    },
    // ---------- 전쟁의 끝 ----------
    truce: {
      title: '휴전',
      s: (P, S) => '{front}에 백기 둘이 나란히 섰다. 하나는 우리 것이고 하나는 저쪽 것이었다. 싸움을 멈춘다는 전갈이 왔는데 아무도 소리를 지르지 않았다. 다들 정말이냐고 옆 사람에게 물었고, 옆 사람도 옆 사람에게 물었다. ' + (S.v.junior ? '저녁이 되자 저쪽에서 노랫소리가 넘어왔다. 아는 가락이었다.' : '해가 지고, 보초를 세워야 하느냐고 누가 물었다. 세우라고 했다.'),
      ch: [{ t: '진을 거둔다', ok: { set: { endK: 'truce' }, go: 'reward', wait: 0 } }],
    },
    won: {
      title: '승전',
      s: '{foe}의 깃발이 고개 너머로 하나씩 사라졌다. 마지막 것이 보이지 않게 되고도 한동안 아무도 움직이지 않았다. 그러다 누가 투구를 벗어 하늘로 던졌고, 떨어진 투구에 맞은 사람이 욕을 했다. 그 욕에 다들 웃기 시작했다. {front}의 싸움은 끝났다.',
      ch: [{ t: '진을 거둔다', ok: { set: { endK: 'won' }, fx: ['fame+500'], go: 'reward', wait: 0 } }],
    },
    lost: {
      title: '화의',
      s: '{hq:가} 화의를 청했다. 청했다는 말은 졌다는 말이었다. 진을 비우는 날, 저쪽 사람들이 길 양쪽에 서서 우리가 나가는 것을 보았다. 욕하는 사람도 있고 고개를 돌리는 사람도 있었다. 깃발은 말아서 짐 밑에 넣었다.',
      ch: [{ t: '진을 거둔다', ok: { set: { endK: 'lost' }, go: 'reward', wait: 0 } }],
    },
    reward: {
      title: '논공',
      s: (P, S) => {
        const lead = S.v.endK === 'lost' ? '진 싸움에도 공을 세는 자리는 있었다. 술은 없고 물이 나왔다.' : S.v.endK === 'won' ? '마당에 상이 길게 놓이고 서기가 두루마리를 폈다.' : '휴전이 맺어지고 며칠 뒤, 서기가 두루마리를 들고 진을 돌았다.';
        const mine = S.v.hero && S.v.slain ? (S.v.slainDead ? '{slainT} {slain:을} 벤 자. 그 말 뒤에 내 이름이 맨 먼저 나왔다.' : '{slainT} {slain:을} 꺾은 자. 그 말 뒤에 내 이름이 맨 먼저 나왔다.') : S.v.score >= 4 ? '우리 단의 이름은 앞쪽에서 나왔다.' : '우리 단의 이름은 거의 끝에서야 나왔다.';
        const tail = S.v.junior ? '이름이 불린 사람은 앞으로 나가 상을 받고, 불려도 나오지 않는 사람은 옆에서 대신 대답했다. {captT} {capt:이} 자리마다 다니며 옷 안쪽의 베 조각을 도로 떼라고 했다. 살아 있으니 필요 없다는 것이었다. 내 손에는 아직 상을 적은 종이가 있었다.' : '죽은 사람의 이름도 함께 불렸다. 대답이 없으면 서기는 잠깐 기다렸다가 먹으로 점을 찍고 다음으로 넘어갔다. 남은 {unit}명이 내 뒤에 서 있었다. 서기가 단에 내릴 상을 어떻게 나누느냐고 물었다.';
        return `${lead} ${mine} ${tail}`;
      },
      ch: [
        { t: (P, S) => S.v.junior ? '종이를 접어 넣고, 함께 싸운 사람들과 술자리에 앉는다' : '장부대로 받고, 남은 사람들에게 함께 가자고 한다', key: 'take', h: ['따르는 이가 생길 것 같다', '공은 직책으로 돌아오고, 남는 이는 내 사람이 된다'],
          ok: { run(P, S) { S.v.tookCredit = 1; P.merit = (P.merit || 0) + (S.v.hero ? 30 : 10) + Math.max(0, S.v.score) * 2; }, fxFn: (P, S) => [...(S.v.hero || S.v.score >= 6 ? ['rank+1'] : []), ...(S.v.hero && /정마대전/.test(S.v.txt) ? ['title:정마대전의 영웅'] : []), 'oath'], end: { t: (P, S) => S.v.junior ? '떼어 낸 베 조각을 버릴 데가 마땅치 않았다. 짐 맨 밑에 넣어 가지고 돌아왔다.' : '돌아오는 길은 갈 때보다 짧았다. 갈 때 묵었던 객잔 주인이 방을 몇 개 드리느냐고 물었다. 갈 때보다 적게 달라고 했다.' } } }, // 휴전 뒤에도 동관이 떨어지므로 「전쟁이 끝났다」고 쓰지 않는다(2026-12-15 정독)
        { t: '"상 대신 다친 사람들이 겨울을 날 방과 약을 주십시오."', key: 'care', h: '다친 사람들이 오래 기억할 것 같다',
          ok: { t: '서기가 셈을 해 보더니 상보다 비싸다고 했다. 모자란 만큼은 내가 나르고 짓겠다고 했다. 뒤에 서 있던 사람 몇이 손을 들었다. 사흘 뒤 마구간 하나를 비워 주었다. 바닥에 짚을 깔고 벽의 틈을 막는 데 열흘이 걸렸다.', run(P, S) { S.v.oathMore = 1; P.merit = (P.merit || 0) + 8; }, fx: ['align+2', 'oath'], end: { t: '봄이 되자 마구간에 누웠던 사람 절반이 제 발로 걸어 나왔다. 그중 하나가 고향에서 서신을 보냈다. 다리를 절지만 올해 밭은 자기가 갈았다고 했다.' } } },
        { t: (P, S) => S.v.junior ? '"제 몫은 이름만 불리고 못 나온 사람들 집으로 보내 주십시오."' : '"죽은 사람들 몫부터 나누어 주시오."', key: 'give', h: ['이름은 덜 나겠지만 인심을 얻을 것 같다', '단원들이 이 일을 오래 기억한다'],
          ok: { t: (P, S) => S.v.junior ? '서기가 붓을 멈추고 나를 보다가 종이를 도로 받았다. 주소를 아는 이름보다 모르는 이름이 많았다. {captT} {capt:이} 품에서 베 묶음을 꺼내 서기 앞에 놓았다. 고향은 거기 다 적혀 있었다.' : '서기가 두루마리를 거꾸로 되감아 처음부터 다시 읽었다. 이번에는 점 찍힌 이름만 읽었다. 뒤에 선 사람들이 아는 이름마다 고을을 불러 주었다. 다 읽는 데 해가 졌다.', run(P, S) { S.v.oathMore = 1; P.merit = (P.merit || 0) + 5; }, fx: ['align+3', 'oath'], end: { t: (P, S) => S.v.junior ? '돌아와서 한 철이 지났을 때 모르는 고을에서 말린 나물 한 꾸러미가 왔다. 보낸 사람 이름은 없고 고을 이름만 있었다.' : '돌아오는 길에 단원 몇이 갈림길마다 짐을 나눠 지고 빠져나갔다. 점 찍힌 이름의 집에 들렀다 오겠다고 했다. 다들 늦게 돌아왔다.' } } },
      ],
    },
  },
};
})(typeof window !== 'undefined' ? window : globalThis);
