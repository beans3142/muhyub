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
  // 2026-12-09 QA: 아흔 살 일류 산적이 현경의 고을을 치러 오고, 이제 내 수하가 된 사람이 원수로 찾아왔다. 일흔다섯 넘은 늙은이와 내 사람(수하·제자·의형제)은 칼을 들고 찾아오지 않는다
  const foes = i.relPeople(P, ['원수']).filter(b => b.alive !== false && !b.captive && (b.age == null || b.age <= 75) && !(b.rels || []).some(r => ['수하', '제자', '의형제', '배우자', '정인'].includes(r)) && (b.realm || 0) >= Math.max(0, P.realm - 2) && !/노파|노인|할머니|할아버지|아낙|과부|어미|아비|농부|소작농|점원|하녀|약재상|부탁한|딸을 찾는|아들을 찾는|서생|선비|훈장/.test(b.role || '')); // 칼을 들지 않는 원수(부탁을 외면당한 노파 등)는 찾아와 칼을 겨누지 않는다(2026-12-04 QA)
  const facs = (window.FACTIONS || []).filter(f => ((P.rep || {})[f.id] || 0) <= -100 && i.factionAlive(P, f.id) && !['beggar', 'info'].includes(f.lad));
  const blood = (P.kills || 0) >= 10 ? 1 : 0;
  const WL = LIFE.WAR && LIFE.WAR.L; // 전쟁의 주목도가 아주 높으면 노림에 1을 얹고, 이름을 바꾸고 숨은 탈영자는 덜 받는다(src/engine/combat/warlife.js)
  const h = (inf + Math.min(2, foes.length) + Math.min(1, facs.length) + blood + (WL ? WL.perilAdd(P) : 0)) * (WL ? WL.perilMul(P) : 1);
  return { h: P.flags.quiet ? h * 0.6 : h, foes, facs, inf };
}
PR.heatOf = heatOf;
// 내 목에 걸린 값(2026-12-09 QA: 악명 단계 끝(둘)에 묶여 126년 동안 190냥이었다. 추살령 글은 해마다 올랐다고 한다).
// 악명의 크기, 벤 사람 수, 공적으로 선포된 햇수만큼 오르고 내려가지 않는다. 사면되면 society.js가 flags.bounty를 지운다
function bountyOf(P) {
  const i = I(), inf = i.stageOf(P.infamy || 0), yrs = P.flags.gongjeok ? Math.max(0, P.year - P.flags.gongjeok) : 0;
  const v = Math.round(30 + Math.pow(4, Math.min(5, inf)) * 10 + Math.min(200, P.kills || 0) * 6 + (yrs ? 80 * Math.pow(yrs, 1.3) : 0) + (P.flags.wanted ? 200 : 0));
  P.flags.bounty = Math.max(P.flags.bounty || 0, v);
  return P.flags.bounty;
}
// 그 값을 보고 오는 사냥꾼의 경지: 몇십 냥이면 이류·일류, 수천 냥이면 절정, 몇만 냥이라야 초절정이 움직인다. 내 경지를 따라오지 않는다
function hunterBand(amt) { return amt < 150 ? [1, 3] : amt < 1500 ? [2, 4] : amt < 15000 ? [3, 5] : amt < 150000 ? [4, 5] : [5, 6]; }
PR.bountyOf = bountyOf; PR.hunterBand = hunterBand;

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
  const spot = i.check(P, '수읽기', 60 - P.realm * 4, (P.real || 0) / 60);
  if (spot.ok) {
    i.say(P, `${scene} 무언가 이상했다. 곧바로 뱉어 내고 손가락을 목에 넣었다. 그릇을 들고 온 자는 이미 사라진 뒤였다. ${who}의 짓이라는 말이 뒤에 돌았다.`, 'ng', P.month);
    i.hurtMe(P, 1, { kind: '내상', why: '독을 뱉어 내고' });
    return;
  }
  i.say(P, `${scene} 알아챘을 때는 이미 늦었다. 피가 거꾸로 솟고 눈앞이 검게 물들었다.`, 'ng', P.month);
  if (P.R() < POISON_DIE[P.realm] * (P.hurt >= 2 ? 1.3 : 1)) { i.die(P, `${i.J(who, '이가')} 넣은 독에 쓰러져 세상을 떠났다`, 'poison'); return; }
  // 산공독은 운기를 막는 독이다. 영구 단전 파괴와 구별한다.
  if (LIFE.STA) { LIFE.STA.expose(P, P.realm>=1&&P.R()<.2?'sangong':'poison',1.2,{realm:P.realm,name:who}); }
  else { P.poison=1;i.hurtMe(P,2,{kind:'내상',why:`${who}의 독`}); }
  i.say(P,'눈을 떴지만 기혈이 순조롭게 돌지 않는다. 독의 성질을 알아보고 처치해야 한다.','ng',P.month);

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
  // 2026-12-09 사용자: 폐관 중인데 자꾸 뭐가 뜬다. 문을 건 몸에게 칼은 닿지 않는다. 문하·수하가 산문 앞에서 돌려보내거나,
  // 홀몸이면 숨은 석실을 찾지 못하고 돌아간다. 노림은 줄지 않고 문을 연 뒤로 미뤄진다(한 해에 한 줄, 나중에 들은 말로)
  if (P.closed && !P.captivity && !P.jail) {
    const guard = !!P.force || !!P.member || i.relPeople(P, ['제자', '수하']).some(b => b.alive && !b.gone);
    if (f.sealHuntSeal !== (P.flags.planUntil || P.year)) { f.sealHuntSeal = P.flags.planUntil || P.year; /* 한 번 문을 건 동안 한 줄 */ i.say(P, guard ? pk(P, ['문을 걸어 둔 사이 산문 앞까지 칼을 든 자들이 왔다가 돌아갔다고, 나중에 문하가 전했다.', '석실 밖의 일은 문 아래로 들어온 쪽지 한 장으로 알았다. 내 목을 노린 자들이 산문 앞에서 막혀 돌아갔다고 한다.']) : pk(P, ['석실 어귀 눈밭에 낯선 발자국이 찍혀 있었다. 누군가 이 근처까지 나를 찾아왔다가 길을 못 찾고 돌아간 모양이다.', '폐관하던 곳 아래 마을에 내 얼굴을 그린 방이 붙어 있었다고 나중에 들었다.']), 'muted', P.month); }
    return;
  }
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
  if (kind === 'foe') { n = pk(P, H.foes); who = n.name; lead = n.cameY ? pk(P, [`${J(n.name, '이가')} 또 찾아왔다. 이번에는 끝을 보겠다는 눈이었다.`, `${J(n.name, '이가')} 다시 길을 막았다. 지난번에 진 자리를 아직 문지르고 있었다.`, `또 ${n.name}. 이제는 반가운 척도 하지 않는다. 칼부터 뽑았다.`].filter(x => x !== n.lastLead)) : `${J(n.name, '이가')} 칼을 들고 찾아왔다. 묵은 일을 따지러 왔다고 했다.`; n.cameY = P.year; }
  else if (kind === 'foeHire') { const f0 = pk(P, H.foes); n = i.makeNpc(P, '살수', [0, 1]); who = `${f0.name}의 손`; lead = `${f0.name}${J(f0.name, '이가').slice(-1)} 돈으로 칼을 샀다는 말이 돌던 참이었다.`; }
  else if (kind === 'fac') { const f = pk(P, H.facs); n = i.makeNpc(P, `${f.n}의 추살대`, [0, 1]); n.org = f.n; n.fid = f.id; who = f.n; lead = `${J(f.n, '이가')} 끝내 사람을 풀었다.`; }
  else { const amt = bountyOf(P); n = i.makeNpc(P, '현상금 사냥꾼', [-1, 1], { band: hunterBand(amt) }); who = '현상금 사냥꾼'; lead = `내 목에 걸린 현상금이 ${i.money(amt)}이라는 방이 붙었다.`; }
  if (kind === 'foe') n.lastLead = lead;
  // 내 경지에 한참 못 미치는 칼은 싸움이 되지 않는다: 한 줄로 끝난다(2026-12-09 사용자: 힘 차이가 압도적이면 그냥 쓸어버린다)
  if (!(kind === 'foe') && n.realm <= P.realm - 3) { i.say(P, `${lead} ${kind === 'bounty' ? '현상금 사냥꾼 몇이' : `${who}에서 보낸 자들이`} 고을 어귀까지 왔다가 내 기척을 읽고는 칼을 뽑지도 못하고 물러갔다.`, 'muted', P.month); return; }
  // 독은 사람을 사서 넣는다: 원수가 산 손·세력은 칼 대신 독을 쓰기도 한다
  const usePoison = kind !== 'foe' && kind !== 'bounty' && P.R() < 0.35;
  if (wave > 0) i.say(P, '한 무리를 물리친 지 달포도 되지 않아 또 사람이 왔다.', 'ng', P.month);
  // 같은 방(현상금 액수)을 한 해에 두 번, 해마다 같은 글로 알리지 않는다(2026-12-09 143세 생: 「2,070냥이라는 방」 일곱 번)
  if (kind === 'bounty' && P.flags.bountySaid === P.flags.bounty && P.flags.bountySaidY > P.year - 5) lead = pk(P, ['현상금을 노린 칼잡이가 또 찾아왔다.', '방에 걸린 현상금을 보고 온 자가 또 있었다.', '객잔 문을 열자 칼 찬 사내가 먼저 일어섰다. 현상금 방에 그려진 얼굴을 확인하는 눈이었다.']);
  else if (kind === 'bounty') { P.flags.bountySaid = P.flags.bounty; P.flags.bountySaidY = P.year; }
  i.say(P, lead, 'ng', P.month);
  if (usePoison) { yield* poison(P, who, '노림'); return; }
  // 칼: 피할 수 없다. 달아나려면 싸움 안에서 틈을 봐야 한다
  const r = yield* i.fightAsk(P, n, kind === 'bounty' ? '현상금 사냥꾼' : kind === 'fac' ? '추살대' : '찾아온 칼', { forced: true, lethal: true }); /* 까닭은 위의 lead 줄이 이미 말했다. '싸울 까닭은 노림이다'를 붙이지 않는다(2026-12-09 QA: 한 생에 10~16번) */
  if (!P.alive) return;
  if (r && r.win && kind === 'foe' && n.alive !== false && (n.lostN = (n.lostN || 0) + 1) >= 3) { n.rels = (n.rels || []).filter(x => x !== '원수'); i.say(P, `${J(n.name, '은는')} 그 뒤로 다시 오지 않았다. 세 번을 지고 나서야 원한보다 목숨이 무겁다는 것을 안 모양이다.`, 'muted', P.month); } /* 같은 원수가 해마다 「또 찾아왔다」(2026-12-16 정독) */
  if (r && r.win) { i.addFame(P, 60 * (H.inf + 1), H.inf >= 2 ? 'infamy' : 'fame'); if (!(P.flags.huntAfterY > P.year - 4)) { P.flags.huntAfterY = P.year; i.say(P, pk(P, ['쓰러진 자의 품에서 내 얼굴을 그린 종이가 나왔다.', '살아남았다. 그러나 이것으로 끝이 아니라는 것을 안다.', '다음은 누가 올지 모른다. 잠을 깊이 자지 못하게 되었다.']), 'muted', P.month); } }
}
})();
