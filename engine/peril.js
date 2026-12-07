// 피할 수 없는 화(2026-12-04 사용자: 너무 안 죽는다. 무림은 강자존이다. 어이없고 억울하게 죽는 일도 있어야 한다.
//  악명이 높거나 원수가 많으면 피할 수 없는 일이 연달아 오고, 독으로 갈 수도 있다).
//  1. 추적: 악명·살아 있는 원수·나를 미워하는 세력이 쌓은 「노림」만큼 해마다 자객·현상금 사냥꾼·원수가 찾아온다.
//     한 번 오면 이듬해 더 잘 온다(소문이 돈다). 폐관 중이든 다쳤든 강호와 연을 끊었든 온다(연을 끊으면 덜 온다).
//  2. 독: 추적의 한 갈래. 칼 대신 밥상에 독이 오른다. 알아채지 못하면 경지가 낮을수록 그대로 숨이 끊긴다.
//     살아남아도 독이 오래 남고, 산공독이면 단전이 녹는다(폐인).
//  까닭 없는 화는 없다: 노림은 내가 쌓은 악명·원한·세력의 미움에서만 나온다.
(function () {
const I = () => LIFE._in;
const PR = LIFE.PR = {};
const pk = (P, l) => l[Math.floor(P.R() * l.length)];
// 독을 알아채지 못했을 때 그 자리에서 숨이 끊길 몫. 범인은 대개 죽고, 화경 위는 독을 밀어낸다
const POISON_DIE = [0.6, 0.45, 0.32, 0.22, 0.12, 0.06, 0.02, 0.01, 0];

// 노림: 악명 단계 + 살아 있는 원수(나를 해칠 만한, 둘까지) + 나를 깊이 미워하는 세력(평판 -100 이하, 하나까지) + 손에 묻힌 피(열 명 넘게 벰)
function heatOf(P) {
  const i = I();
  const inf = i.stageOf(P.infamy || 0);
  const foes = i.relPeople(P, ['원수']).filter(b => b.alive !== false && !b.captive && (b.realm || 0) >= Math.max(0, P.realm - 2) && !/노파|노인|할머니|할아버지|아낙|과부|어미|아비|농부|소작농|점원|하녀|약재상|부탁한|딸을 찾는|아들을 찾는|서생|선비|훈장/.test(b.role || '')); // 칼을 들지 않는 원수(부탁을 외면당한 노파 등)는 찾아와 칼을 겨누지 않는다(2026-12-04 QA)
  const facs = (window.FACTIONS || []).filter(f => ((P.rep || {})[f.id] || 0) <= -100 && i.factionAlive(P, f.id) && !['beggar', 'info'].includes(f.lad));
  const blood = (P.kills || 0) >= 10 ? 1 : 0;
  const WL = LIFE.WAR && LIFE.WAR.L; // 전쟁의 주목도가 아주 높으면 노림에 1을 얹고, 이름을 바꾸고 숨은 탈영자는 덜 받는다(engine/warlife.js)
  const h = (inf + Math.min(2, foes.length) + Math.min(1, facs.length) + blood + (WL ? WL.perilAdd(P) : 0)) * (WL ? WL.perilMul(P) : 1);
  return { h: P.flags.quiet ? h * 0.6 : h, foes, facs, inf };
}
PR.heatOf = heatOf;

// 독을 받는 자리. who: 독을 넣은 쪽의 이름, why: 까닭(기록용)
function* poison(P, who, why) {
  const i = I();
  if (i.fxAll(P, 'special').flat().includes('독 면역')) { i.say(P, `밥상에 오른 국에서 쓴맛이 났다. 몸 안의 기운이 독을 저절로 밀어냈다. ${who}의 손이 닿은 독이었다.`, 'ok', P.month); return; }
  const scene = pk(P, [
    '객잔에서 시킨 술 한 병. 두 잔째에 혀끝이 저렸다.',
    '늘 먹던 국밥이었다. 숟가락을 내려놓기도 전에 손끝이 차가워졌다.',
    '선물로 들어온 찻잎을 우렸다. 향이 유난히 짙었다.',
    '밤에 마신 물 한 사발. 새벽에 배를 움켜쥐고 깼다.',
  ]);
  const spot = i.check(P, '수읽기', 60 - P.realm * 4 - (LIFE.OM ? LIFE.OM.poisonBonus(P) : 0), (P.real || 0) / 60); // 낌새를 읽으면 문턱이 낮다(engine/omen.js)
  if (spot.ok) {
    i.say(P, `${scene} 무언가 이상했다. 곧바로 뱉어 내고 손가락을 목에 넣었다. 그릇을 들고 온 자는 이미 사라진 뒤였다. ${who}의 짓이라는 말이 뒤에 돌았다.`, 'ng', P.month);
    i.hurtMe(P, 1, { kind: '내상', why: '독을 뱉어 내고' });
    return;
  }
  i.say(P, `${scene} 알아챘을 때는 이미 늦었다. 피가 거꾸로 솟고 눈앞이 검게 물들었다.`, 'ng', P.month);
  if (P.R() < POISON_DIE[P.realm] * (P.hurt >= 2 ? 1.3 : 1)) { i.die(P, `${i.J(who, '이가')} 넣은 독에 쓰러져 세상을 떠났다`, 'poison'); return; }
  // 살아남았다. 독이 몸에 남고, 산공독이면 단전이 녹는다
  P.poison = 1; P.cnt = P.cnt || {}; P.cnt.중독 = (P.cnt.중독 || 0) + 1;
  i.hurtMe(P, 3, { kind: '내상', why: `${who}의 독` });
  if (!P.alive) return;
  if (P.realm >= 1 && P.R() < 0.2) {
    P.qi = 0; P.pqi = 0; P.realm = 0; P.stage = 0; P.flow = 0; P.gates = {}; P.flags.crippled = true;
    i.say(P, '사흘 밤을 사경에서 헤매다 눈을 떴다. 아랫배가 텅 비어 있었다. 산공독(散功毒)이었다. 쌓아 온 내공이 독에 녹아 흩어졌다.', 'ng', P.month);
    i.gainTrait(P, '단전 파괴', `${who}의 산공독에 단전이 녹았다.`);
    P.events.push(`${P.age}세에 산공독에 단전을 잃었다`);
  } else i.say(P, '사흘 밤을 사경에서 헤매다 눈을 떴다. 독이 아직 핏줄 속에 남아 있다.', 'ng', P.month);
}
PR.poison = poison;

// 추적: 해마다 한 번 노림을 따진다. 이어진 해(chain)만큼 더 잘 온다. 노림이 크면 한 해에 두 번도 온다
PR.year = function* (P) {
  const i = I();
  if (!P.alive || P.age < 16 || P.captivity || P.jail) return;
  const H = heatOf(P), f = P.flags;
  if (H.h < 2) { f.huntChain = Math.max(0, (f.huntChain || 0) - 1); return; }
  const p = Math.min(0.6, 0.05 * H.h + 0.03 * H.inf * H.inf + 0.1 * (f.huntChain || 0)); // 악명은 가파르게: 천하에 퍼지면 거의 해마다
  if (P.R() >= p) { f.huntChain = Math.max(0, (f.huntChain || 0) - 1); return; }
  f.huntChain = Math.min(3, (f.huntChain || 0) + 1);
  for (let wave = 0; wave < 2 && P.alive; wave++) {
    yield* hunt(P, H, wave);
    if (!P.alive || H.h < 4 || P.R() >= 0.25) break;
  }
};

function* hunt(P, H, wave) {
  const i = I(), J = i.J;
  // 누가 오는가: 원수 본인, 원수가 산 칼, 세력의 추살대, 악명에 붙은 현상금
  const kinds = [];
  if (H.foes.length) kinds.push(['foe', 3], ['foeHire', 2]);
  if (H.facs.length) kinds.push(['fac', 3]);
  if (H.inf >= 2) kinds.push(['bounty', H.inf]);
  if (!kinds.length) kinds.push(['bounty', 1]);
  let t = P.R() * kinds.reduce((a, k) => a + k[1], 0), kind = kinds[0][0];
  for (const k of kinds) if ((t -= k[1]) <= 0) { kind = k[0]; break; }
  let n, who, lead;
  if (kind === 'foe') { n = pk(P, H.foes); who = n.name; lead = `${J(n.name, '이가')} 직접 찾아왔다. 이번에는 끝을 보겠다는 눈이었다.`; }
  else if (kind === 'foeHire') { const f0 = pk(P, H.foes); n = i.makeNpc(P, '살수', [0, 1]); who = `${f0.name}의 손`; lead = `${f0.name}${J(f0.name, '이가').slice(-1)} 돈으로 칼을 샀다는 말이 돌던 참이었다.`; }
  else if (kind === 'fac') { const f = pk(P, H.facs); n = i.makeNpc(P, `${f.n}의 추살대`, [0, 1]); n.org = f.n; n.fid = f.id; who = f.n; lead = `${J(f.n, '이가')} 끝내 사람을 풀었다.`; }
  else { n = i.makeNpc(P, '현상금 사냥꾼', [-1, 1]); who = '현상금 사냥꾼'; lead = `내 목에 걸린 현상금이 ${i.money(Math.round(30 + Math.pow(4, H.inf) * 10))}이라는 방이 붙었다.`; }
  // 독은 사람을 사서 넣는다: 원수가 산 손·세력은 칼 대신 독을 쓰기도 한다
  const usePoison = kind !== 'foe' && kind !== 'bounty' && P.R() < 0.35;
  if (wave > 0) i.say(P, '한 무리를 물리친 지 달포도 되지 않아 또 사람이 왔다.', 'ng', P.month);
  i.say(P, lead, 'ng', P.month);
  if (usePoison) { yield* poison(P, who, '노림'); return; }
  // 칼: 피할 수 없다. 달아나려면 싸움 안에서 틈을 봐야 한다
  const r = yield* i.fightAsk(P, n, kind === 'bounty' ? '현상금 사냥꾼' : kind === 'fac' ? '추살대' : '찾아온 칼', { forced: true, lethal: true, why: '노림' });
  if (!P.alive) return;
  if (r && r.win) { i.addFame(P, 60 * (H.inf + 1), H.inf >= 2 ? 'infamy' : 'fame'); i.say(P, pk(P, ['쓰러진 자의 품에서 내 얼굴을 그린 종이가 나왔다.', '살아남았다. 그러나 이것으로 끝이 아니라는 것을 안다.', '다음은 누가 올지 모른다. 잠을 깊이 자지 못하게 되었다.']), 'muted', P.month); }
}
})();
