// 25단계: 전쟁(정마대전·세력 전쟁)을 연계 이야기로.
// 전쟁이 몇 달 갈지, 몇 번 싸울지는 정해져 있지 않다. 전쟁마다 숨은 시계(S.v.len)가 있고, 사절이 오가면 휴전이 앞당겨진다.
// 진중에서는 그때그때 명이 내려온다(저쪽의 공세, 야습, 보급 호위, 정찰, 소강, 진 앞의 도전, 옆 단의 전사, 휴전 사절, 적장).
// 다치면 전선을 떠나는 게 아니라 후방 막사로 옮겨지고, 그사이에도 전쟁은 흐른다(D.camp, D.resume). 고향 기별로 진을 비우는 일은 없다(D.noHome).
// 무리 싸움은 engine/scene.js의 난전 장면으로 이어진다.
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
  const n = i.makeNpc(P, `${S.v.foe} ${t}`, [0, 1], { band: [Math.max(1, P.realm - 1 + (lv >= 4 ? 1 : 0)), Math.min(8, P.realm + 1 + (lv >= 5 ? 1 : 0))] });
  n.org = S.v.foe; n.role = `${S.v.foe} ${t}`; if (S.v.foeFid) n.fid = S.v.foeFid;
  const wl = top && S.v.foeFid && P.world && P.world.F && P.world.F[S.v.foeFid] && P.world.F[S.v.foeFid].leader; if (wl && wl.name && !wl.dies && wl.name !== S.v.slain) n.name = wl.name;
  S.n.cmdr = n; S.v.cmdrT = t;
}
G.WAR_MKCMDR = mkCmdr; // 다른 데서 적장이 죽었으면 연계가 새 적장을 세운다(engine/chain.js runStep)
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
  const sc = S.v.score + (G.LIFE && G.LIFE.WAR ? G.LIFE.WAR.chainEdge(S) : 0); // 진의 기세·사기가 전쟁의 끝에 얹힌다(engine/war.js)
  if (el >= S.v.len) return canPursue(P, S) ? 'pursue' : canFollow(P, S) ? 'pursueOrd' : sc >= 2 ? 'won' : sc <= -2 ? 'lost' : 'truce';
  if (S.v.mor != null && S.v.mor < 25 && !S.v.fellBack) { S.v.fellBack = 1; return 'fallback'; } // 사기가 꺾인 진은 물러선다
  if (el >= 6 && P.R() < (S.v.parley ? 0.2 : 0.04)) return 'truce';
  if (S.v.unit < S.v.unit0 * 0.5 && P.R() < 0.5) return 'reinforce';
  if (S.v.score <= -3 && !S.v.fellBack) { S.v.fellBack = 1; return 'fallback'; }
  const pool = [['assault', 3], ['nightraid', 2], ['supply', 2], ['scout', 2], ['lull', 3], ['challenge', 1.5]];
  if (!S.v.fallen && el >= 3) pool.push(['fallen', 1]);
  if (!S.v.parleyDone && el >= 5) pool.push(['parley', 1]);
  if (!S.v.cmdrDone && el >= 4) pool.push(['cmdr', 1.5]);
  if (S.v.tier >= 2 && el >= 2) pool.push(['vanguard', 2]);
  // 직책 없는 젊은 제자는 적장과 마주 서지 않는다. 진 앞의 도전도 드물게 닿고, 보급과 소강이 잦다
  if (S.v.junior) { for (let k = pool.length - 1; k >= 0; k--) { const id = pool[k][0]; if (id === 'cmdr' || id === 'vanguard') pool.splice(k, 1); else if (id === 'challenge') pool[k] = ['challenge', 0.5]; else if (id === 'supply' || id === 'lull') pool[k] = [id, pool[k][1] + 1.5]; } }
  if (G.LIFE && G.LIFE.WAR && G.LIFE.WAR.L) G.LIFE.WAR.L.chainPool(P, S, pool, el); // 상부의 지시·나를 노리는 칼·진중의 일(engine/warlife.js)
  // 휴전 이야기가 오가는 동안에는 저쪽도 우리도 큰 공세를 걸지 않는다(2026-12-09 QA: 12월에 사절이 왔는데 이듬해 공세가 이어졌다)
  const opts = pool.filter(p => p[0] !== S.v.last && !(S.v.parley && ['assault', 'nightraid', 'challenge', 'cmdr', 'vanguard'].includes(p[0])));
  let r = P.R() * opts.reduce((a, p) => a + p[1], 0);
  for (const [k, w] of opts) { r -= w; if (r <= 0) { S.v.last = k; return k; } }
  return 'lull';
}

// 전쟁 장면 글(2026-12-09 감사: 네댓 해 가는 전쟁이 장면 머리 네 개의 돌림). 바탕 글에 저쪽이 누구인지(마·정·사), 싸움터(나루·들판·고개·관도·갈대밭·성 밖),
// 철, 기세(이기는 중·밀리는 중), 해를 넘긴 전쟁, 앞서 벤 적장·잃은 옆 단을 따라 글을 보태고, 한 전쟁 안에서는 다 돌 때까지 같은 글을 다시 쓰지 않는다
const LAND = { '구강 나루': 'river', '형산 아래 들판': 'field', '무한 남쪽 고개': 'pass', '신양 관도': 'road', '장사 외곽의 갈대밭': 'reed', '양양 성 밖': 'wall' };
function cx(P, S) {
  const ff = (G.FACTIONS || []).find(f => f.n === S.v.foe), m = P.month || 1;
  return { foeT: ff ? ff.t : /마교|혈교|천마|마도/.test(S.v.foe || '') ? '마' : '정', land: LAND[S.v.front] || 'field', se: m >= 3 && m <= 5 ? '봄' : m <= 8 && m >= 6 ? '여름' : m >= 9 && m <= 11 ? '가을' : '겨울',
    mom: S.v.score >= 3 ? 'up' : S.v.score <= -2 ? 'down' : 'even', long: now(P) - S.v.t0 >= 20, slain: S.v.slain, fallen: S.v.fallen && S.v.ally };
}
function vary(key, base, more) {
  return (P, S) => {
    const c = cx(P, S), x = more || MORE[key], l = base.concat(x ? x(c).filter(Boolean) : []);
    const u = S.v.u || (S.v.u = {}), seen = u[key] || (u[key] = []), left = l.filter(t => !seen.includes(t)), t = pick(P, left.length ? left : l);
    seen.push(t); while (seen.length >= l.length) seen.shift();
    return t;
  };
}
const MORE = {
  assault: c => [
    c.foeT === '마' && '{foe}의 진에서 비린 향이 밤새 피어올랐다. 마공을 끌어올리는 의식이라 했다. 날이 밝자 저쪽이 쏟아져 나왔다.',
    c.foeT === '마' && '{foe:가} 얼굴에 붉은 칠을 하고 함성 없이 다가왔다. 소리 없는 돌격이 더 무섭다.',
    c.foeT === '정' && '{foe}의 검진이 펼쳐졌다. 짝을 지은 칼끝이 햇빛을 받아 번쩍인다. 저쪽이 우리 진을 친다.',
    c.foeT === '정' && '{foe} 쪽에서 사문의 이름을 외치는 소리와 함께 대열이 밀려왔다.',
    c.foeT === '사' && '{foe:가} 북도 깃발도 없이 사방에서 몰려왔다. 대열이랄 것은 없지만 수가 많다.',
    { river: '{foe:가} 밤새 뗏목을 엮었다. 새벽에 나루를 건너온다.', reed: '갈대밭 너머에서 불화살이 날아들었다. 연기 뒤로 {foe:가} 밀려온다.', pass: '고개 위에서 {foe:가} 바위를 굴리며 내려온다. 우리 단이 맡은 길목이다.', wall: '{foe:가} 성 밖 우리 진에 사다리와 갈고리를 걸었다.', road: '관도를 따라 {foe}의 방패 수레가 줄지어 밀려왔다.', field: '들판 끝에서 {foe}의 말들이 먼지를 일으키며 달려왔다.' }[c.land],
    c.se === '겨울' && '눈발 속에서 {foe:가} 언 땅을 밟고 다가왔다. 손이 곱아 칼자루가 미끄럽다.',
    c.se === '여름' && '한여름 볕 아래 {foe:가} 몰려왔다. 땀이 눈으로 흘러든다.',
    c.mom === 'down' && '잇단 패배로 진 안이 술렁인다. 그 틈을 {foe:가} 놓치지 않았다. 저쪽이 우리 진을 친다.',
    c.mom === 'up' && '밀리던 {foe:가} 남은 힘을 모아 우리 진을 쳤다. 이번이 고비다.',
    c.slain && '{slain}의 원수를 갚겠다며 {foe} 무리가 흰 띠를 두르고 몰려왔다.',
    c.long && '전쟁이 해를 넘겼다. 이번 공세에는 저쪽도 사람을 아끼지 않는다.',
  ],
  nightraid: c => [
    c.foeT === '마' && '저쪽 진에서 밤마다 북소리와 읊조림이 그치지 않았다. 오늘은 조용하다. {hq}에서 야습을 명했다.',
    c.land === 'river' && '안개 낀 나루를 건너 저쪽 진 뒤로 돌아가라는 명이 왔다.',
    c.land === 'reed' && '갈대밭에 바람이 분다. 저쪽 진에 불을 놓으라는 명이 내려왔다.',
    c.land === 'pass' && '고개 뒤 샛길로 저쪽 진 머리 위에 오르라는 명이 왔다. 달이 지면 떠난다.',
    c.se === '겨울' && '눈 내리는 밤, 저쪽 보초들이 불가에 웅크렸다. {hq}에서 지금 치라 한다.',
    c.mom === 'down' && '밀리는 판을 뒤집으려면 한 번 크게 쳐야 한다. {hq}에서 야습을 명했다.',
    c.slain && '{slain:가} 쓰러진 뒤 저쪽 진의 경계가 어수선하다. 오늘 밤 친다.',
  ],
  supply: c => [
    c.se === '겨울' && '눈길에 수레바퀴가 빠진다. 솜옷과 숯을 실은 수레를 진까지 호위하라는 명이다.',
    c.se === '여름' && '장마에 진 안 곡식이 썩었다. 새 쌀을 실은 수레를 호위하라 한다.',
    c.land === 'river' && '보급선이 나루에 닿았다. 짐을 수레에 옮겨 진까지 호위하라 한다.',
    c.mom === 'down' && '보급로가 끊겼다는 소문에 단원들이 끼니를 줄였다. 이번 수레는 꼭 닿아야 한다.',
    c.fallen && '{ally}의 단이 지키던 보급로를 이제 우리 단이 맡는다. 첫 수레가 출발한다.',
    c.long && '오래 끈 전쟁에 고을 곡식도 바닥이다. 멀리서 사 온 쌀 수레를 호위하라 한다.',
  ],
  scout: c => [
    c.foeT === '마' && '{foe} 진 쪽에서 밤마다 붉은 불빛이 오른다. 무슨 의식인지 알아 오라는 명이다.',
    c.foeT === '정' && '{foe}의 깃발 사이에 처음 보는 문파의 깃발이 섞였다. 원군이 왔는지 알아 오라 한다.',
    c.land === 'pass' && '고개 너머 {foe} 진의 움직임이 보이지 않는다. 고개를 넘어가 보라는 명이다.',
    c.land === 'river' && '강 건너 {foe} 진에서 배를 모은다는 말이 돈다. 건너가 보라는 명이다.',
    c.slain && '{slain}의 자리를 누가 이었는지 알아 오라는 명이다.',
  ],
  lull: c => [
    c.se === '겨울' && '눈이 쌓여 양쪽 다 움직이지 못한다. 막사마다 화로 연기만 오른다.',
    c.se === '봄' && '진 둘레에 들꽃이 피었다. 단원 하나가 고향 이야기를 꺼내자 다들 말이 없어졌다.',
    c.se === '가을' && '근처 마을 사람들이 곡식을 거두는 동안 양쪽 다 칼을 거두었다.',
    c.foeT === '마' && '저쪽 진에서 밤마다 무언가 태우는 냄새가 넘어온다. 단원들이 잠을 설친다.',
    c.foeT !== '마' && '저쪽 진에서 칼 가는 소리가 밤늦도록 들린다. 이쪽에서도 칼을 간다.',
    c.mom === 'up' && '저쪽이 진을 물리고 웅크렸다. 이기는 쪽의 진에도 지친 기색이 돈다.',
    c.mom === 'down' && '진에서 달아난 자가 나왔다는 말이 돈다. 남은 이들은 말수가 줄었다.',
    c.fallen && '{ally}의 무덤 앞에 누군가 술잔을 놓고 갔다.',
    c.long && '해가 바뀌었다. 처음 같이 떠난 얼굴 가운데 몇이 남았는지 세어 보았다.',
  ],
  challenge: c => [
    c.foeT === '마' && '{foe}의 고수 하나가 사로잡은 우리 단원을 진 앞에 꿇려 놓고 소리친다. "구할 자 있으면 나오너라!"',
    c.foeT === '정' && '{foe} 쪽에서 젊은 검수 하나가 나와 이름과 사문을 밝히고 겨룸을 청했다.',
    c.slain && '"{slain}의 원수를 갚겠다!" 저쪽 진에서 한 사람이 뛰어나왔다.',
  ],
  cmdr: c => [
    { river: '나루의 진흙밭에서 {foe}의 {cmdrT} {cmdr:이} 앞을 막았다.', reed: '불탄 갈대밭 한가운데서 {foe}의 {cmdrT} {cmdr:이} 칼을 뽑았다.', pass: '고갯마루 좁은 길에서 {foe}의 {cmdrT} {cmdr:과} 마주쳤다. 비켜설 자리가 없다.', wall: '성문 앞 다리 위에서 {foe}의 {cmdrT} {cmdr:이} 길을 막았다.', road: '관도 한복판, 엎어진 수레 사이로 {foe}의 {cmdrT} {cmdr:이} 걸어 나왔다.', field: '' }[c.land],
  ],
  vanguard: c => [
    { river: '두 진이 나루를 사이에 두고 마주 섰다. {hq}에서 나에게 먼저 건너라 한다. 건너편 맨 앞에 {foe}의 {cmdrT} {cmdr:이} 있다.', pass: '고개를 사이에 둔 두 진이 맞붙는다. 선봉은 나다. 고갯마루에 {foe}의 {cmdrT} {cmdr:이} 버티고 섰다.', wall: '성 밖 벌판에서 두 진이 맞붙는다. 성벽 위에서 {hq}의 북이 울렸다. 저쪽 맨 앞에 {foe}의 {cmdrT} {cmdr:이} 있다.' }[c.land],
    c.mom === 'up' && '기세는 우리 쪽이다. {hq}에서 끝을 보자며 나에게 선봉을 맡겼다. {foe}의 {cmdrT} {cmdr:이} 마지막 진을 지킨다.',
  ],
};
// 결과 글도 같은 결로 돌린다
const OK_ASSAULT = vary('okAssault', ['저쪽 공세를 꺾었다.', '저쪽 앞줄이 무너지자 뒷줄도 따라 물러갔다.', '진 앞에 저쪽 깃발 몇이 떨어졌다. 저쪽이 북을 거두었다.'], c => [c.land === 'river' && '저쪽을 나루까지 밀어붙였다. 뗏목 몇이 물에 휩쓸렸다.', c.land === 'pass' && '고갯길로 저쪽을 되밀어 올렸다.']);
const OK_PALISADE = vary('okPalisade', ['목책 너머로 저쪽 돌격이 세 번 꺾였다. 저쪽이 물러갔다.', '목책 틈으로 창을 내밀어 저쪽 돌격을 받아 냈다. 해 질 녘 저쪽이 물러갔다.', '목책 한쪽이 흔들렸지만 끝내 버텼다. 저쪽이 쓰러진 이들을 거두어 물러갔다.']);
const OK_RAID = vary('okRaid', ['저쪽 진에 불길이 솟았다. 날이 밝기 전에 돌아왔다.', '저쪽 군량 창고를 태우고 돌아왔다. 날이 밝자 저쪽 진에서 연기가 종일 올랐다.', '저쪽 막사 몇을 쓸고 빠져나왔다. 뒤쫓는 횃불이 한참 따라왔다.']);
const OK_SUPPLY = vary('okSupply', ['수레가 무사히 진에 닿았다. 진 안에 밥 냄새가 돌았다.', '수레가 진에 닿자 단원들이 몰려와 짐을 풀었다. 그날 밤은 다들 배불리 먹었다.', '수레 하나 잃지 않고 진에 닿았다. 군량 관리가 장부를 펴고 고개를 끄덕였다.']);
const OK_DRILL = vary('okDrill', ['새벽마다 단원들을 세워 칼을 맞춰 보았다. 단원들의 손이 조금씩 맞아 간다.', '단원들을 둘씩 짝지어 막고 찌르는 것만 백 번씩 시켰다. 저녁이면 팔을 못 드는 자가 많았다.', '진 뒤 공터에서 셋이 한 몸처럼 움직이는 법을 가르쳤다. 처음엔 서로 발을 밟았다.']);

CH.war = {
  n: '전쟁',
  first: 'order',
  noHome: true,
  battle: true, // 진중의 칼은 싸움터의 칼이다(engine/chain.js)
  // 2026-12-06 세력전: 내 활약이 진의 기세·사기를 움직이고, 그것이 무리 싸움 위력과 전쟁의 끝에 얹힌다(engine/war.js)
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
    S.v.foeUnit = side === '마' ? pick(P, ['검대', '순찰대', '선봉대']) : pick(P, ['혈랑대', '흑귀대', '선봉대']);
    S.v.rankTxt = mem && G.LIFE.rankName ? `${f.n} ${G.LIFE.rankName(P)}인` : '';
    S.v.unit = Math.max(8, i.squadOf(P) + Math.floor(P.R() * 8));
    S.v.unit0 = S.v.unit;
    S.v.unitAvg = Math.max(0.6, P.realm - 2); // 붙여 준 단원은 나보다 두 단 아래
    S.v.t0 = now(P);
    S.v.len = /정마대전/.test(S.v.txt) ? 18 + Math.floor(P.R() * 42) : 6 + Math.floor(P.R() * 24); // 아무도 모른다
    S.v.score = 0;
    const foeT = side === '마' ? '정파' : '마교';
    const ff = (G.FACTIONS || []).find(f => f.n === S.v.foe);
    if (ff && ff.t === '정' && /혈랑|흑귀/.test(S.v.foeUnit)) S.v.foeUnit = pick(P, ['검대', '순찰대', '선봉대']); // 정파끼리 붙은 전쟁에서 저쪽 정파 무리가 혈랑대로 나왔다(2026-12-09)
    S.v.foeFid = ff ? ff.id : null; S.v.foeBig = !ff || ['league', 'demon'].includes(ff.lad) || (ff.prestige || 1) >= 3;
    S.v.foeLad = FOE_LADS[ff ? ff.lad : (side === '마' ? 'league' : 'demon')] || FOE_LADS.sect;
    S.v.tier = myTier(P, i); S.v.foeLv = [0, 1, 3, 4][S.v.tier];
    if (S.v.tier >= 2) S.v.foeUnit = pick(P, ['정예대', '친위대', '장로원 무사들']);
    mkCmdr(P, S, i); void foeT;
    // 우리 쪽 진을 누가 맡는가(2026-12-09 사용자: 양쪽 누가 이끄는지가 보이지 않는다). 수장이면 내가 맡는다
    if (i.isHead(P) || S.v.tier >= 3) { S.v.lead = P.name; S.v.leadT = ''; } else { const ld = i.makeNpc(P, `${S.v.hq} 장로`, [1, 2], { band: [Math.max(3, P.realm), Math.min(7, P.realm + 2)] }); if (f && f.lad === 'sect' && ['불', '도'].includes(f.rel) && G.LIFE.religiousName) ld.name = G.LIFE.religiousName(P, f, true, 1); S.v.lead = ld.name; S.v.leadT = side === '마' && !mem ? '호법' : '장로'; }
    S.v.ally = i.makeNpc(P, '옆 단 단주', [-1, 0]).name;
    // ver 2: 사람을 거느리는 자리(조장·대주·단주·장로)가 없는 젊은 제자는 단을 이끌지 않고 사형이 이끄는 단의 뒷줄에 선다
    S.v.junior = P.v2 && S.v.sworn && S.v.tier === 0 && !hasPost(P, i) && (mem.rank || 0) < 4 ? 1 : 0;
    if (S.v.junior) { const sect = f && f.lad === 'sect'; S.v.capt = i.makeNpc(P, sect ? `${S.v.hq} 일대제자` : `${S.v.hq} 단주`, [1, 2]).name; S.v.captT = sect ? '사형' : '단주'; }
    S.v.where = S.v.front;
  },
  steps: {
    // 진중의 일(engine/warlife.js): 상부의 지시, 주목도가 부른 칼, 투항 권유·밀고·포로·공 다툼·적장과의 은원
    edict: { gen: (P, S, i, mo) => G.LIFE.WAR.L.edict(P, S, mo), go: next },
    marked: { gen: (P, S, i, mo) => G.LIFE.WAR.L.marked(P, S, mo), go: next },
    turn: { gen: (P, S, i, mo) => G.LIFE.WAR.L.turn(P, S, mo), go: next },
    order: {
      title: '소집',
      s: (P, S) => S.v.junior
        ? pick(P, ['{hq}의 전령이 말을 달려왔다. {txt} {front}에 전선이 섰다. 나는 {captT} {capt:이} 이끄는 {unit}명의 단에 들어 {front:로} 간다. 앞줄은 윗배분이 서고, 나 같은 젊은 제자는 뒷줄을 맡는다.', '{hq}의 명이 내려왔다. {txt} 젊은 제자들도 모두 나간다. 나는 {captT} {capt}의 단에 들었다. {unit}명이 {front:로} 간다.']) + (S.v.leadT ? ' 그곳 우리 진은 {hq}의 {leadT} {lead:이} 맡는다.' : '')
        : S.v.sworn
        ? pick(P, ['{hq}의 전령이 말을 달려왔다. {txt} {front}에 전선이 섰다. {rankTxt} 나에게 {unit}명을 이끌고 {front:로} 가라는 지령이다.', '밤중에 문을 두드리는 소리가 났다. {hq}의 전령이다. {txt} {unit}명을 데리고 {front:로} 가서 길목을 막으라 한다.']) + (S.v.leadT ? ' 그곳 우리 진은 {hq}의 {leadT} {lead:이} 맡는다.' : ' 그곳 우리 진은 내가 맡는다.')
        : '{txt} 고을 관아 앞에 {hq}의 방이 붙었다. 뜻있는 무인은 {front:로} 모이라 한다. 무공이 있는 자에게는 사람을 맡긴다고 적혀 있다.' + (S.v.leadT ? ' 진을 맡은 이는 {hq}의 {leadT} {lead:이다}.' : ''),
      read: [
        '쉽게 끝날 싸움이 아닌 것 같다.',
        '건너편은 {foe}의 {foeUnit:가} 맡은 것 같다. 앞줄에 설 자리다.',
        '건너편에는 {foe}의 {foeUnit:가} 와 있다. 우두머리는 {cmdr}. 전쟁이 얼마나 갈지는 {hq}도 모른다.',
      ],
      ch: [
        { t: (P, S) => S.v.sworn ? '지령대로 떠난다' : '방에 응한다', h: ['전쟁이 끝날 때까지 전장에 있게 될 것 같다', '언제 끝날지 모른다. 공을 세우면 직책과 사람이 따른다'], ok: { t: '짐을 꾸렸다.', go: 'road', wait: 0 } },
        { t: '전황부터 묻는다', c: '수읽기', dc: 50, h: ['물어보면 저쪽이 누군지 알 것 같다', '알아 두면 길에서 한 수 앞선다'],
          ok: { t: '전령에게 술 한 잔을 따르며 물었다. {front}의 저쪽은 {foe}의 {foeUnit}, 우두머리 이름은 {cmdr:이다}.', set: { knows: 1 }, go: 'road', wait: 0 },
          bad: { t: '"가 보면 안다"는 말만 들었다.', go: 'road', wait: 0 } },
        { t: '응하지 않는다', need: (P, S) => !S.v.sworn, h: ['소속이 없으니 탓할 사람은 없을 것 같다', '탓하는 이는 없지만 이름은 조금 깎인다'],
          ok: { t: '방을 한 번 보고 지나쳤다.', fx: ['fame-100'], end: { quit: true, keepUnit: true } } },
      ],
    },
    road: {
      title: '전장으로 가는 길',
      enter(P, S, i) {
        S.v.foeMen = Math.max(6, Math.round(S.v.unit * (0.7 + P.R() * 0.6)));
        const sense = G.LIFE && G.LIFE.senseScore ? G.LIFE.senseScore(P) : 0;
        S.v.unaware = sense >= 90 && P.R() < 0.4 + sense / 600 ? 1 : 0;
        S.v.foeRealm = i.REALMS[Math.max(0, P.realm - 2)];
      },
      s: (P, S) => S.v.junior ? pick(P, ['{captT} {capt}의 뒤를 따라 {front:로} 향했다. 닷새째, 앞서 보낸 척후가 숨을 헐떡이며 돌아왔다. 앞 골짜기에 {foe}의 무리가 있다.', '{front}까지 열흘 길. 사흘째 저녁, 맨 앞의 {captT} {capt:이} 손을 들어 단을 멈췄다. 골짜기 어귀에 말 발자국이 어지럽다. {foe}의 무리가 가까이 있다.']) : pick(P, [
        '{unit}명을 이끌고 {front:로} 향했다. 닷새째, 앞서 보낸 척후가 숨을 헐떡이며 돌아왔다. 앞 골짜기에 {foe}의 무리가 있다.',
        '{front}까지 열흘 길. 사흘째 저녁, 골짜기 어귀에서 말 발자국이 어지럽게 찍힌 것을 보았다. {foe}의 무리가 가까이 있다.',
      ]),
      readStat: '수읽기',
      read: [
        '골짜기 쪽 기척이 무겁다. 가볍게 볼 무리가 아니다.',
        '{foeMen}명. 숨결로 보아 대부분 {foeRealm} 언저리다.',
        (P, S) => `${LIFE.menWord(S.v.foeMen)}. 대부분 ${S.v.foeRealm}, 앞장선 자는 그보다 한 수 위다. ${S.v.unaware ? '저쪽은 아직 우리를 모른다.' : '저쪽도 우리 척후를 본 것 같다.'}`,
      ],
      ch: [
        { t: '정면으로 친다', squad: { band: BAND, role: '{foe} {foeUnit}', men: (P, S) => S.v.foeMen }, h: ['정면으로 붙으면 피해가 클 것 같다', '머릿수와 손속이 그대로 승부가 된다'],
          ok: { t: '골짜기를 차지하고 {front}의 진에 닿았다.', run: win(1), go: next }, bad: { t: '골짜기를 내주고 먼 길을 돌아 {front}의 진에 닿았다.', run: win(1), go: next } },
        { t: '매복한다', need: (P, S) => S.v.unaware, squad: { open: { t: '능선 위에서 기다렸다가 덮친다', m: 1.2, say: '능선 위에서 숨을 죽였다가 한꺼번에 쏟아져 내려갔다. 저쪽은 칼을 뽑기도 전에 무너지기 시작했다.' }, band: BAND, role: '{foe} {foeUnit}', men: (P, S) => Math.max(3, Math.round(S.v.foeMen * 0.55)) },
          h: ['저쪽이 우리를 모른다. 먼저 치면 판이 기울 것 같다', '먼저 치면 저쪽 절반은 칼을 뽑기 전에 쓰러진다'],
          ok: { t: '골짜기를 차지했다. 우리 쪽 피해는 적었다. {front}의 진에서는 이 소식을 먼저 듣고 있었다.', run: win(2), fx: ['fame+300'], go: next }, bad: { t: '먼저 쳤지만 저쪽 우두머리가 대열을 추슬렀다. 길을 돌아 {front}의 진에 닿았다.', go: next } },
        { t: '길을 돌아 피한다', c: '지략', dc: 55, h: ['돌아가면 싸움 없이 지나갈 수도 있을 것 같다', '들키지 않으면 단원을 온전히 전선에 데려간다. 들키면 불리한 자리에서 싸운다'],
          ok: { t: '능선 뒤로 돌아 골짜기를 비켜 갔다. 저쪽은 끝내 우리를 보지 못했다. 단원 하나 잃지 않고 {front}의 진에 닿았다.', go: next },
          bad: { t: '돌아가던 길에 저쪽 척후와 마주쳤다.', go: 'breach', wait: 0 } },
        { t: '버티며 지원을 청한다', c: '지략', dc: 45, h: ['버티면 옆 단이 와 줄 것 같다', '봉화가 닿으면 {ally}의 단이 반나절 안에 온다'],
          ok: { t: '방패를 세우고 버티며 봉화를 올렸다.', go: 'aid', wait: 0 },
          bad: { t: '봉화를 올렸지만 바람에 연기가 흩어졌다.', go: 'breach', wait: 0 } },
      ],
    },
    aid: {
      title: '지원',
      enter(P, S) { S.v.aid = Math.max(4, Math.round(S.v.unit * (0.3 + P.R() * 0.3))); S.v.unit += S.v.aid; },
      s: '반나절을 버텼다. 해 질 무렵 {ally}의 단 {aid}명이 함성을 지르며 달려왔다. 이제 {unit}명이다.',
      ch: [{ t: '함께 친다', squad: { band: BAND, role: '{foe} {foeUnit}', men: (P, S) => S.v.foeMen }, ok: { t: '두 단이 앞뒤에서 몰아쳐 길을 열었다. 함께 {front}의 진에 닿았다.', run: win(1), go: next }, bad: { t: '두 단이 함께 쳤지만 저쪽이 더 단단했다. 밤을 틈타 길을 돌아 {front}의 진에 닿았다.', go: next } }],
    },
    breach: {
      title: '불리한 자리',
      s: '저쪽이 비탈 위에서 내려다보며 달려든다. 물러설 길이 좁다.',
      ch: [{ t: '맞받아친다', squad: { band: BAND, role: '{foe} {foeUnit}', men: (P, S) => Math.round((S.v.foeMen || S.v.unit) * 1.1) }, ok: { t: '비탈을 거슬러 올라 저쪽을 밀어냈다.', run: win(1), go: next }, bad: { t: '비탈 아래로 밀려났다. 다친 이들을 업고 진으로 돌아왔다.', run: win(1), go: next } }],
    },
    reinforce: {
      title: '보충',
      enter(P, S) { S.v.add = Math.max(3, S.v.unit0 - S.v.unit); S.v.unit += S.v.add; },
      s: ['후방에서 새로 모은 {add}명이 내려왔다. 칼 잡는 손이 아직 서툴다. 이제 {unit}명이다.', '{hq}에서 보충병 {add}명을 보냈다. 앳된 얼굴이 섞여 있다. 이제 {unit}명이다.'],
      ch: [{ t: '받아들인다', ok: { run(P, S) { S.v.unitAvg = Math.max(0.6, S.v.unitAvg - 0.1); }, go: next } }],
    },
    // ---------- 진중의 일 ----------
    assault: {
      title: '저쪽의 공세',
      s: vary('assault', ['새벽 안개 속에서 {foe}의 북소리가 울렸다. 저쪽이 우리 진을 친다.', '해 질 녘 {foe}의 깃발이 들판을 덮으며 밀려왔다. 우리 단이 맡은 쪽이다.']),
      read: ['저쪽 기세가 사납다. 오래 버티기는 어려울 것 같다.', '저쪽은 오른쪽으로 몰려온다. 목책은 그쪽이 약하다.', '저쪽 돌격은 세 번이다. 세 번째를 꺾으면 물러간다.'],
      ch: [
        { t: '진 앞에서 맞받는다', squad: { band: BAND, role: '{foe} {foeUnit}', men: (P, S) => Math.round(S.v.unit * (0.8 + P.R() * 0.6)) }, h: ['맞받으면 공은 크지만 피해도 클 것 같다', '꺾으면 저쪽 공세가 한동안 멎는다'],
          ok: { t: OK_ASSAULT, run: win(1), fx: ['fame+300'], go: next }, bad: { t: '진 앞을 내주고 목책 뒤로 물러났다. 진은 지켰다.', run: win(1), go: next } },
        { t: '목책 뒤에서 버틴다', c: '지략', dc: 50, h: ['목책 뒤라면 덜 잃을 것 같다', '목책이 버티면 저쪽이 지쳐 물러간다'],
          ok: { t: OK_PALISADE, run: win(1), go: next }, bad: { t: '목책 한쪽이 무너졌다.', go: 'breach', wait: 0 } },
      ],
    },
    nightraid: {
      title: '야습',
      s: vary('nightraid', ['{hq}에서 오늘 밤 저쪽 진을 치라는 명이 내려왔다. 달이 없는 밤이다.', '저쪽 진의 불빛이 드문드문해졌다. {hq}에서 지금이라며 야습을 명했다.']),
      read: ['저쪽 진은 조용하다. 너무 조용한 것 같기도 하다.', '저쪽 경계는 해 질 녘에 바뀐다. 그 틈이면 깊이 들어간다.', '저쪽 경계는 해 질 녘에 바뀐다. 동쪽 목책 둘째 문이 비어 있다.'],
      ch: [
        { t: '앞장서 들어간다', squad: { open: { t: '어둠을 타고 목책을 넘는다', m: 1, say: '어둠을 타고 목책을 넘었다. 저쪽이 놀라 횃불을 찾는다.' }, band: BAND, role: '{foe} 진의 수비', men: (P, S) => Math.round(S.v.unit * (0.7 + P.R() * 0.5)) },
          h: ['들키지만 않으면 크게 이길 것 같다', '저쪽 진이 흔들리면 {cmdr:가} 직접 나온다'],
          ok: { t: OK_RAID, run: win(2), fx: ['fame+500'], go: next }, bad: { t: '저쪽이 먼저 알아챘다. 다친 이들을 데리고 돌아왔다.', run: win(1), go: next } },
        { t: '길잡이를 세워 뒤를 받친다', c: '수읽기', dc: 50, h: ['공은 작겠지만 덜 위험할 것 같다', '앞선 단이 돌아올 길을 지키면 모두 산다'],
          ok: { t: '앞선 단이 돌아올 길목을 지켰다. 모두 무사히 돌아왔다.', run: win(1), go: next }, bad: { t: '길목을 잘못 짚었다. 앞선 단 몇이 돌아오지 못했다.', run: win(1), go: next } },
      ],
    },
    supply: {
      title: '보급 호위',
      s: vary('supply', ['보급 수레 스무 대를 {front}의 진까지 호위하라는 명이 왔다. 쌀이 떨어진 지 사흘이다.', '약재와 화살을 실은 수레가 후방에서 출발한다. 우리 단이 호위를 맡았다.']),
      read: ['큰길은 빠르지만 눈에 띈다.', '저쪽은 보급로를 노린다. 산길 쪽이 덜 드러난 것 같다.', '저쪽 유격대가 큰길 쪽 숲에 숨어 있다. 산길은 비어 있다.'],
      ch: [
        { t: '큰길로 간다', c: '지략', dc: 50, h: ['빠르지만 노려질 것 같다', '닷새 안에 닿지만 숲에서 한 번은 붙는다'],
          ok: { t: OK_SUPPLY, run: win(1), go: next }, bad: { t: '숲에서 저쪽 유격대가 덮쳤다.', go: 'raided', wait: 0 } },
        { t: '산길로 돌아간다', c: '수읽기', dc: 55, h: ['늦겠지만 들키지 않을 것 같다', '사흘이 더 걸리지만 저쪽 눈을 피한다'],
          ok: { t: '사흘 늦게, 수레 하나 잃지 않고 진에 닿았다.', run: win(1), go: next }, bad: { t: '산길 어귀에서 저쪽 척후에게 들켰다.', go: 'raided', wait: 0 } },
      ],
    },
    raided: {
      title: '수레를 노린 무리',
      s: '수레를 노린 저쪽 무리가 덮쳤다. 수레꾼들이 수레 밑으로 숨는다.',
      ch: [{ t: '수레를 지킨다', squad: { band: BAND, role: '{foe} 유격대', men: (P, S) => Math.max(5, Math.round(S.v.unit * 0.7)) }, ok: { t: '유격대를 쫓아내고 수레를 진까지 끌고 왔다.', run: win(1), go: next }, bad: { t: '수레 절반을 잃었다. 남은 수레만 끌고 진에 닿았다.', run: win(1), go: next } }],
    },
    scout: {
      title: '정찰',
      s: vary('scout', ['{hq}에서 저쪽 진의 동태를 살피라 한다. 저쪽이 무언가 준비하는 것 같다는 말이 돈다.', '며칠째 저쪽 진에서 연기가 많이 오른다. 무슨 일인지 알아 오라는 명이다.']),
      read: ['저쪽이 사람을 늘린 것 같다.', '저쪽 진의 뒷길이 비어 있다. 그리로 들어가면 볼 수 있다.', '저쪽 진의 뒷길이 비어 있다. 새로 온 무리는 {cmdr}의 사람들이다.'],
      ch: [
        { t: '몸소 다녀온다', c: '수읽기', dc: 55, h: ['직접 보면 확실히 알 것 같다', '알아 오면 다음 싸움에서 한 수 앞선다. 들키면 쫓긴다'],
          ok: { t: '저쪽 진 뒷길까지 들어가 보고 왔다. 새로 온 무리의 머릿수와 깃발을 {hq}에 알렸다.', set: { intel: 1 }, run: win(1), fx: ['fame+200'], go: next },
          bad: { t: '저쪽 보초에게 들켜 쫓겼다. 겨우 진으로 돌아왔다.', fx: ['hurt:외상'], go: next } },
        { t: '날랜 단원을 보낸다', c: '지략', dc: 45, h: ['나는 안전하겠지만 단원이 걱정된다', '돌아오면 같은 것을 알아 온다. 못 돌아올 수도 있다'],
          ok: { t: '보낸 단원이 이틀 만에 돌아왔다. 들은 것을 {hq}에 알렸다.', run: win(1), go: next },
          bad: { t: '보낸 단원이 돌아오지 않았다.', fx: ['unit-1'], go: next } },
      ],
    },
    lull: {
      title: '소강',
      s: vary('lull', ['며칠째 싸움이 없다. 양쪽 다 숨을 고른다. 진중에 빨래가 널렸다.', '비가 열흘째 내린다. 들판이 진창이라 양쪽 다 움직이지 못한다.', '저쪽 진에서도 밥 짓는 연기만 오른다. 싸움이 멎은 지 보름이다.']),
      ch: [
        { t: '사형들 틈에서 칼을 맞춰 본다', need: (P, S) => !!S.v.junior, h: ['윗배분의 칼을 곁에서 볼 것 같다', '앞줄 사람들의 손속이 몸에 붙는다'], ok: { t: '새벽마다 앞줄 사형들 틈에 끼어 칼을 맞춰 보았다. 그들이 왜 살아 돌아오는지 조금 알 것 같았다.', fx: ['real+30'], go: next } },
        { t: '단원들을 조련한다', need: (P, S) => !S.v.junior, h: ['단원들 손이 나아질 것 같다', '다음 싸움에서 단원들이 덜 쓰러진다'], ok: { t: OK_DRILL, run(P, S) { S.v.unitAvg += 0.2; }, go: next } },
        { t: '다친 단원들을 돌본다', h: ['단원들이 나를 다시 볼 것 같다', '나은 이가 돌아오고 단원들이 마음을 준다'], ok: { t: '막사를 돌며 다친 단원들의 상처를 살폈다. 몇은 다시 칼을 잡았다.', fx: ['unit+2', 'align+1'], go: next } },
        { t: '홀로 칼을 다듬는다', h: ['싸우며 본 것이 정리될 것 같다', '전장에서 본 수들이 몸에 붙는다'], ok: { t: vary('okAlone', ['진 뒤 개울가에서 지난 싸움의 수를 하나씩 되짚었다.', '모두 잠든 뒤 막사 밖에서 혼자 칼을 휘둘렀다. 낮에 놓친 수가 손에 잡혔다.', '저쪽 고수가 쓰던 걸음을 땅에 그려 놓고 밤새 들여다보았다.']), fx: ['real+40'], go: next } },
      ],
    },
    challenge: {
      title: '진 앞의 도전',
      s: vary('challenge', ['{foe}의 고수 하나가 진 앞에 나와 말 위에서 소리친다. "{hq}에 사내가 없느냐!"', '저쪽 진에서 한 사람이 걸어 나와 칼을 땅에 꽂았다. 일대일로 겨루자는 것이다.']),
      ch: [
        { t: '나선다', fight: { role: '{foe}의 고수', d: [0, 1], lethal: true }, ok: { t: '저쪽 고수가 쓰러지자 우리 진에서 함성이 터졌다.', run: win(2), fx: ['fame+1000'], go: next }, bad: { t: '겨우 몸을 빼 진으로 돌아왔다. 저쪽 진에서 웃음소리가 들렸다.', run: win(1), go: next } },
        { t: '응하지 않는다', h: ['진의 기세가 꺾일 것 같다', '저쪽이 기세를 올린다'], ok: { t: '진문을 닫고 응하지 않았다. 해가 질 때까지 저쪽의 욕설이 이어졌다.', run(P, S) { S.v.score -= 1; }, go: next } },
      ],
    },
    fallen: {
      title: '옆 단의 전사',
      enter(P, S) { S.v.fallen = 1; S.v.left = Math.max(4, Math.round(S.v.unit * (0.4 + P.R() * 0.4))); },
      s: '{ally:가} 전사했다. 그 단의 남은 {left}명이 갈 곳을 잃었다. {hq}에서 그들을 내 밑에 붙이라 한다.',
      ch: [
        { t: '맡는다', h: ['사람이 늘겠지만 낯선 이들이다', '처음엔 겉돌지만 함께 싸우면 내 사람이 된다'], ok: { t: '{ally}의 장례를 치르고, 남은 {left}명을 단에 받아들였다.', run(P, S, i) { S.v.unit += S.v.left; i.say(P, `이제 우리 단은 ${S.v.unit}명이다.`, 'muted'); }, go: next } },
        { t: '그 단에서 새 단주를 세우자고 청한다', c: '지략', dc: 45, h: ['그 단 사람들이 고마워할 것 같다', '새 단주가 서면 그 단은 나와 벗처럼 움직인다'], ok: { t: '그 단의 부단주가 단주가 되었다. 이 일을 잊지 않겠다고 했다.', fx: ['fame+200'], go: next }, bad: { t: '{hq:는} 청을 받아 주지 않았다. 남은 {left}명을 단에 받아들였다.', run(P, S, i) { S.v.unit += S.v.left; i.say(P, `이제 우리 단은 ${S.v.unit}명이다.`, 'muted'); }, go: next } },
      ],
    },
    parley: {
      title: '휴전 사절',
      enter(P, S) { S.v.parleyDone = 1; },
      s: '{foe} 쪽에서 백기를 든 사절이 왔다. {hq:는} 사절을 본진까지 무사히 호위하라 한다. 진 안에는 사절을 베자는 목소리도 높다.',
      read: ['사절은 진심인 것 같다. 저쪽도 지쳤다.', '사절을 베면 전쟁이 길어진다. 진 안에서 칼을 든 자들이 있다.'],
      ch: [
        { t: '약속대로 호위한다', c: '의지', dc: 45, h: ['전쟁이 끝날 길이 열릴 것 같다', '사절이 무사하면 휴전 이야기가 오간다'],
          ok: { t: '칼을 든 자들 앞을 막아서며 사절을 본진까지 데려갔다. 휴전 이야기가 오가기 시작했다.', set: { parley: 1 }, run(P, S) { S.v.len = Math.min(S.v.len, now(P) - S.v.t0 + 1 + Math.floor(P.R() * 3)); }, fx: ['align+2'], go: next },
          bad: { t: '사절은 본진에 닿았지만 오는 길에 칼을 맞았다. 이야기는 멎었다.', go: next } },
        { t: '사절을 베자는 쪽에 선다', h: ['전쟁이 길어질 것 같다', '전쟁이 길어지고, 이름이 검어진다'], ok: { t: '사절의 목이 저쪽 진 앞에 걸렸다. 저쪽 진에서 북소리가 밤새 울렸다.', run(P, S) { S.v.len += 6; S.v.parley = 0; }, fx: ['infamy+300'], go: next } },
      ],
    },
    cmdr: {
      title: '적장',
      enter(P, S) { S.v.cmdrDone = 1; },
      s: vary('cmdr', ['들판 한가운데서 피비린내 속에 {cmdr:이} 앞을 막았다. {foe}의 {cmdrT:이다}.', '저쪽 깃발 아래 {foe}의 {cmdrT} {cmdr:이} 칼을 뽑아 들고 서 있다. 주위가 물러나 길을 텄다.']),
      ch: [
        { t: '맞선다', fight: { use: 'cmdr', lethal: true }, ok: { t: '{cmdr:이} 쓰러졌다. 저쪽 깃발이 기울었다.', set: { hero: 1 }, run: escalate(3), fx: ['fame+2000', 'real+60'], go: next }, bad: { t: '{cmdr}의 칼끝에 밀려 단원들 틈으로 물러났다.', run: win(1), go: next } },
        { t: '단원들과 함께 에워싼다', need: (P, S) => S.v.unit >= 5, squad: { band: BAND, role: '{foe} {foeUnit} 친위', men: (P, S) => Math.max(4, Math.round(S.v.unit * 0.5)) }, h: ['함께 치면 덜 위험하겠지만 공은 나뉠 것 같다', '단원을 몇 잃겠지만 {cmdr:을} 확실히 잡는다'],
          ok: { t: '단원들이 친위를 막는 사이 {cmdr:을} 베었다.', set: { hero: 1 }, run: escalate(2, true), fx: ['fame+1200'], go: next }, bad: { t: '친위가 단단했다. {cmdr:은} 빠져나갔다.', run: win(1), go: next } },
      ],
    },
    // 높은 자리에서는 전면전의 선봉에 선다. 저쪽의 우두머리급을 꺾고 진을 가른다
    vanguard: {
      title: '전면전',
      s: vary('vanguard', ['양쪽 본진이 들판에서 맞붙는다. {hq}에서 나에게 선봉을 맡겼다. 저쪽 맨 앞에 {foe}의 {cmdrT} {cmdr:이} 서 있다.', '북이 세 번 울리고 두 진이 마주 달렸다. 앞장선 나를 보고 {foe}의 {cmdrT} {cmdr:이} 마주 나왔다.']),
      ch: [
        { t: '선봉에 서서 저쪽 진을 가른다', fight: { use: 'cmdr', lethal: true }, h: ['꺾으면 저쪽 진이 통째로 무너질 것 같다', '우두머리를 꺾으면 저쪽 진이 갈라지고, 저쪽은 더 높은 사람을 내보낸다'],
          ok: { t: '{cmdr:을} 꺾고 저쪽 진 한가운데로 파고들었다. 뒤따른 단원들이 갈라진 진을 휩쓸었다.', run: escalate(3), fx: ['fame+2500', 'real+60'], go: next },
          bad: { t: '{cmdr}의 칼에 막혀 선봉이 꺾였다. 진을 다시 추슬렀다.', run: win(1), go: next } },
        { t: '본진을 지키며 단원들을 보낸다', squad: { band: BAND, role: '{foe} {foeUnit}', men: (P, S) => Math.round(S.v.unit * (0.8 + P.R() * 0.4)) }, h: ['덜 위험하겠지만 공은 작을 것 같다', '단원들이 맞붙는다. 우두머리는 그대로 남는다'],
          ok: { t: '단원들이 저쪽 앞줄을 밀어냈다.', run: win(1), go: next }, bad: { t: '단원들이 밀려 돌아왔다.', run: win(1), go: next } },
      ],
    },
    // 크게 이기고 있으면 본산까지 몰아칠 수 있다
    pursue: {
      title: '패주',
      enter(P, S) { S.v.pursued = 1; },
      s: '{foe:가} 무너지고 있다. 저쪽 깃발이 본산 쪽으로 달아난다. {hq}에서는 여기서 화의를 받자는 말과 끝까지 몰아치자는 말이 엇갈린다.',
      read: ['저쪽은 다시 일어설 힘이 없어 보인다.', (P, S) => S.v.foeBig ? '저쪽은 뿌리가 깊다. 본산을 쳐도 문을 닫게 할 수는 있어도 뿌리째 뽑기는 어렵다.' : '저쪽 본산은 비어 간다. 산문만 넘으면 끝이다.'],
      ch: [
        { t: '끝까지 몰아쳐 본산을 친다', h: ['저쪽 우두머리와 마주하게 될 것 같다', '본산 앞에서 저쪽의 맨 윗사람이 기다린다'], ok: { t: '단원들을 이끌고 패주하는 저쪽의 뒤를 밟았다.', go: 'siege', wait: 0 } },
        { t: '화의를 받아들인다', h: ['전쟁을 여기서 끝낸다', '이긴 채로 끝내고, 저쪽은 살아남는다'], ok: { t: '화의를 받아들였다.', go: 'won', wait: 0 } },
      ],
    },
    // 직책 없이 크게 이긴 전쟁(2026-12-09 사용자: 자리 없는 제자가 끝장을 보자고 나서서 저쪽 장문인에게 몸소 덤볐다).
    // 본산을 칠지는 장막 안의 윗선이 정한다. 나는 명을 받들거나, 달아나는 패잔병을 쫓는 일에 자원한다
    pursueOrd: {
      title: '패주',
      enter(P, S) { S.v.pursued = 1; S.v.hqPush = (S.v.foeBig ? P.R() < 0.3 : P.R() < 0.65) ? 1 : 0; },
      s: (P, S) => '{foe:가} 무너지고 있다. 저쪽 깃발이 본산 쪽으로 달아난다. 장막 안에서 {leadT} {lead:과} {hq}의 어른들이 화의를 받을지 끝까지 몰아칠지 밤새 논의했다. 나는 그 자리에 들지 못했다. ' + (S.v.hqPush ? '새벽에 명이 내려왔다. 본대가 본산을 치고, 우리 단은 뒤를 받친다.' : '새벽에 명이 내려왔다. 화의를 받는다. 각 단은 진을 거둘 채비를 하라.'),
      read: ['장막에서 나오는 어른들 낯빛이 무겁다.', (P, S) => S.v.foeBig ? '저쪽은 뿌리가 깊다. 본산을 쳐도 문을 닫게 할 뿐 뿌리째 뽑기는 어렵다는 말이 돈다.' : '저쪽 본산은 비어 간다는 말이 돈다.'],
      ch: [
        { t: '명대로 뒤를 받친다', need: (P, S) => S.v.hqPush, h: ['공은 크지 않겠지만 단원들을 잃지 않을 것 같다', '본산은 본대가 친다. 우리 단은 산 아래 길목을 지킨다'],
          ok: { t: '본대가 산문으로 오르는 동안 산 아래 길목을 지켰다. 밤새 산 위에서 함성이 들렸다.', go: (P, S) => P.R() < 0.55 ? (crush(P, S, true), 'razedBy') : 'heldOff', wait: 0 } },
        { t: '달아나는 패잔병을 쫓겠다고 자원한다', need: (P, S) => S.v.hqPush, squad: { band: BAND, role: '{foe}의 패잔병', men: (P, S) => Math.max(3, Math.round(S.v.unit * 0.5)) }, h: ['공이 따로 서겠지만 쫓기는 자들도 칼을 든다', '본대 옆길로 빠지는 저쪽 무리를 막는다. 장부나 사람을 건질 수 있다'],
          ok: { t: '본산 뒷길로 빠지던 {foe}의 무리를 골짜기에서 막았다. 짐 속에서 {foe}의 장부와 인장이 나왔다. 장막에 올리자 {lead:이} 내 이름을 물었다.', run: win(1), fx: ['fame+600'], go: (P, S) => P.R() < 0.6 ? (crush(P, S, true), 'razedBy') : 'heldOff', wait: 0 },
          bad: { t: '골짜기에서 저쪽 무리에 막혀 물러났다. 뒷길로 몇이 빠져나갔다.', go: (P, S) => P.R() < 0.5 ? (crush(P, S, true), 'razedBy') : 'heldOff', wait: 0 } },
        { t: '명을 받들어 진을 거둔다', need: (P, S) => !S.v.hqPush, h: ['이긴 채로 끝난다', '저쪽은 살아남는다'], ok: { t: '진을 거둘 채비를 했다.', go: 'won', wait: 0 } },
        { t: '본산을 치자는 글을 올린다', need: (P, S) => !S.v.hqPush, c: '지략', dc: 60, h: ['정해진 일은 바뀌지 않겠지만 어른들 눈에 들 수도 있을 것 같다', '화의는 그대로다. 글이 닿으면 이름이 남는다'],
          ok: { t: '글이 {lead}에게 닿았다. 화의는 그대로 맺어졌지만, {lead:이} 글 끝에 내 이름을 적어 두었다고 했다.', run(P) { P.merit = (P.merit || 0) + 3; }, go: 'won', wait: 0 },
          bad: { t: '글은 장막 앞에서 막혔다. 직책 없는 제자의 말이 오를 자리가 아니었다.', go: 'won', wait: 0 } },
      ],
    },
    razedBy: {
      title: '전쟁의 끝',
      s: (P, S) => S.v.razed === 'wipe' ? '날이 밝자 {foe}의 산문에 {hq}의 깃발이 올랐다. {foe:는} 이날로 강호에서 이름이 지워졌다. 산 아래에서 그 깃발을 올려다보았다.' : '날이 밝자 {foe:가} 남은 제자들을 거두어 문을 닫았다는 전갈이 내려왔다. 봉문이다.',
      ch: [{ t: '진을 거둔다', ok: { set: { endK: 'won' }, go: 'reward', wait: 0 } }],
    },
    heldOff: {
      title: '전쟁의 끝',
      s: '본대는 끝내 산문을 넘지 못했다. {hq}에서 화의를 받기로 했다. 저쪽 깃발은 본산 위에 그대로 남았다.',
      ch: [{ t: '진을 거둔다', ok: { set: { endK: 'won' }, go: 'reward', wait: 0 } }],
    },
    siege: {
      title: '본산',
      enter(P, S, i) { S.v.foeLv = S.v.foeLad.length - 1; mkCmdr(P, S, i); },
      s: ['{foe}의 본산 앞이다. 부서진 산문 위에 {foe}의 {cmdrT} {cmdr:이} 홀로 섰다. "여기까지 왔으면 나를 넘어가라."', '{foe}의 본산 마당. 남은 제자들이 물러서고 {cmdrT} {cmdr:이} 칼을 들고 내려왔다.'],
      ch: [
        { t: '맞선다', fight: { use: 'cmdr', lethal: true }, h: ['저쪽의 마지막 칼이다', '이기면 저쪽은 끝난다'],
          ok: { t: '{cmdr:이} 쓰러졌다. 남은 제자들이 칼을 내려놓았다.', run(P, S, i, ok) { if (ok) { S.v.hero = 1; fallen(P, S, S.n.cmdr); } crush(P, S, ok); }, fx: ['fame+3000', 'real+80'], go: 'razed' },
          bad: { t: '끝내 산문을 넘지 못했다. 군을 물렸다.', go: 'won', wait: 0 } },
        { t: '단원들과 함께 산문을 깨뜨린다', need: (P, S) => S.v.unit >= 5, squad: { band: BAND, role: '{foe}의 남은 제자', men: (P, S) => Math.max(5, Math.round(S.v.unit * 0.8)) }, h: ['함께 치면 덜 위험하겠지만 우두머리는 빠져나갈 수 있다', '산문은 깨지지만 우두머리는 달아날 수 있다'],
          ok: { t: '산문이 깨졌다. {cmdr:은} 남은 제자 몇을 데리고 뒷산으로 사라졌다.', run(P, S, i, ok) { S.v.foeBig = true; crush(P, S, ok); }, fx: ['fame+1500'], go: 'razed' },
          bad: { t: '산문은 끝내 열리지 않았다. 군을 물렸다.', go: 'won', wait: 0 } },
      ],
    },
    razed: {
      title: '전쟁의 끝',
      s: (P, S) => S.v.razed === 'wipe' ? '{foe}의 현판이 떨어졌다. 전각마다 불길이 올랐다. {foe:는} 이날로 강호에서 이름이 지워졌다.' : '{foe:는} 남은 제자들을 거두어 문을 닫았다. 봉문이다. 다시 일어서기까지 오랜 세월이 걸릴 것이다.',
      ch: [{ t: '진을 거둔다', ok: { set: { endK: 'won' }, go: 'reward', wait: 0 } }],
    },
    fallback: {
      title: '물러나라는 명',
      s: '선이 밀렸다. {hq}에서 물러나 다음 고개에 진을 다시 치라는 명이 왔다. 저쪽 추격대가 뒤를 쫓는다.',
      ch: [
        { t: '뒤를 막는다', squad: { band: BAND, role: '{foe} 추격대', men: (P, S) => Math.max(4, Math.round(S.v.unit * 0.6)) }, h: ['내가 막으면 단원들이 살 것 같다', '내가 막으면 단원 대부분이 산다. 나는 다칠 수 있다'],
          ok: { t: '추격대를 막아 세웠다. 단원들이 무사히 고개를 넘었다. 새 진에서 다시 깃발을 세웠다.', run(P, S) { S.v.score += 1; }, fx: ['fame+400'], go: next }, bad: { t: '추격대에 밀리며 고개를 넘었다. 새 진에서 다시 깃발을 세웠다.', go: next } },
        { t: '대열을 지켜 물러난다', c: '지략', dc: 50, h: ['대열만 지키면 덜 잃을 것 같다', '대열을 지키면 추격대가 함부로 덤비지 못한다'],
          ok: { t: '대열을 흐트러뜨리지 않고 고개를 넘었다. 추격대는 따라붙지 못했다.', go: next }, bad: { t: '대열이 늘어지며 뒤처진 이들을 잃었다. 새 진에서 다시 깃발을 세웠다.', fx: ['unit-2'], go: next } },
      ],
    },
    // ---------- 전쟁의 끝 ----------
    truce: {
      title: '휴전',
      s: '{front}에 백기가 올랐다. 양쪽이 휴전에 합의했다는 전갈이 왔다. 언제 다시 불붙을지는 아무도 모른다.',
      ch: [{ t: '진을 거둔다', ok: { set: { endK: 'truce' }, go: 'reward', wait: 0 } }],
    },
    won: {
      title: '승전',
      s: '{foe:가} {front}에서 물러났다. 저쪽 깃발이 하나둘 고개 너머로 사라졌다. 전쟁은 끝났다.',
      ch: [{ t: '진을 거둔다', ok: { set: { endK: 'won' }, fx: ['fame+500'], go: 'reward', wait: 0 } }],
    },
    lost: {
      title: '화의',
      s: '{hq:가} 선을 크게 물리고 화의를 청했다. 이번 전쟁은 밀렸다. 그래도 전쟁은 끝났다.',
      ch: [{ t: '진을 거둔다', ok: { set: { endK: 'lost' }, go: 'reward', wait: 0 } }],
    },
    reward: {
      title: '논공',
      s: (P, S) => {
        const head = S.v.endK === 'won' ? '{hq}에서 공을 센다.' : S.v.endK === 'lost' ? '진 것은 진 것이지만 {hq}에서 공은 센다.' : '휴전이 맺어지고 {hq}에서 공을 센다.';
        return `${head} ${S.v.hero && S.v.slain ? (S.v.slainDead ? '{slainT} {slain:을} 벤 자로 내 이름이 맨 먼저 불렸다.' : '{slainT} {slain:을} 꺾은 자로 내 이름이 맨 먼저 불렸다.') : S.v.score >= 4 ? '우리 단의 이름이 앞쪽에서 불렸다.' : '우리 단의 공은 크지 않았다.'}`;
      },
      read: ['함께 피를 흘린 이들이 내 눈치를 본다.', '남은 {unit}명 가운데 따르겠다는 이가 있다.', '붙잡으면 셋에 하나는 내 사람이 된다.'],
      ch: [
        { t: '공을 받고 단원들을 붙잡는다', h: ['따르는 이가 생길 것 같다', '공은 직책으로 돌아오고, 남는 이는 내 사람이 된다'],
          ok: { run(P, S) { P.merit = (P.merit || 0) + (S.v.hero ? 30 : 10) + Math.max(0, S.v.score) * 2; }, fxFn: (P, S) => [...(S.v.hero || S.v.score >= 6 ? ['rank+1'] : []), ...(S.v.hero && /정마대전/.test(S.v.txt) ? ['title:정마대전의 영웅'] : []), 'oath'], end: { t: '우리 단의 싸움은 그렇게 끝났다. 큰 싸움까지 끝났는지는 아무도 몰랐다.' /* 휴전 뒤에도 동관이 떨어지는데 「전쟁이 끝났다」(2026-12-15 정독) */ } } },
        { t: '공을 단원들에게 돌린다', h: ['이름은 덜 나겠지만 인심을 얻을 것 같다', '단원들이 이 일을 오래 기억한다'],
          ok: { t: '받은 상을 단원들에게 나누었다. 단원들이 고개를 숙였다.', run(P, S) { P.merit = (P.merit || 0) + 5; }, fx: ['align+3', 'oath'], end: { t: '우리 단의 싸움은 그렇게 끝났다. 큰 싸움까지 끝났는지는 아무도 몰랐다.' /* 휴전 뒤에도 동관이 떨어지는데 「전쟁이 끝났다」(2026-12-15 정독) */ } } },
      ],
    },
  },
};
})(typeof window !== 'undefined' ? window : globalThis);
