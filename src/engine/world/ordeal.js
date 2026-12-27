// 인물이 겪는 일(2026-12-28 사용자: 당설이 전쟁에서 고립되었다가 구출되는 일. 인물이 겪는 일이고 플레이어는 얽힐 수도, 얽히지 않을 수도 있다. 반대편이면 죽일 수도 있다).
//  - 일은 그 사람에게 일어난다. 내가 그 땅에 있으면 선 자리(섬 안·같은 편·에워싼 적·도적·강가 사람)대로 끼고, 없으면 갇혔다는 소식과 빠져나왔다는 소식을 차례로 듣는다
//  - 장면은 주연 대본(LEAD_EV)에 ord: true로 적는다. 해마다 뽑는 장면에는 들지 않고 여기서만 놓는다. any: true는 아는 사이든 처음 보는 사이든 열린다
//  - 내가 끼지 않으면 세상이 매듭짓는다. 난수를 쓰지 않으므로 끼지 않은 생의 다른 일은 달라지지 않는다
(function (G) {
'use strict';
const LIFE = G.LIFE, V2 = G.V2, LV = LIFE && LIFE.LEV, R = LIFE && LIFE.REACH; if (!LV || !V2) return;
const I = () => LIFE._in, O = LIFE.ORD = {};
const ID = '당설', EV = 'galdae', RANSOM = 'galdae_ransom', AT = 'wuchang', START = 6, END = 8; // 1516년 여름 장마. 단천협은 그해 가을이다
const st = P => P.v2.ord = P.v2.ord || {}, X = P => (P.world && P.world.v2) || {}, year = (P, id) => (X(P).firedSet || {})[id];
const bond = (P, id) => (P.bonds || []).find(b => b.v2id === id) || null, flag = (P, k) => ((P.v2.lv && P.v2.lv.flag && P.v2.lv.flag[ID]) || {})[k] != null;
const mark = (P, k) => { const v = P.v2.lv = P.v2.lv || { done: {}, met: {}, flag: {}, yr: {}, log: [] }; (v.flag[ID] = v.flag[ID] || {})[k] = P.year; };
const dead = P => { const q = (X(P).people || {})[ID], n = bond(P, ID); return !!(q && q.diedY != null) || !!(n && n.alive === false); };
const hash = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.codePointAt(0), 16777619) >>> 0; return (h >>> 7) % 1000 / 1000; };
const near = (P, d) => { const v = R ? R.dist(P.place, AT) : Infinity; return v <= d; };
const RIVER = ['sado', 'heishui', 'tiexue', 'heisha', 'v2_xuelang', 'v2_guidao', 'v2_xuesha'];

// 내가 선 자리. 그 땅에 있을 까닭이 없으면 null
O.seat = function (P) {
  const f = P.member && !P.flags.ronin ? P.member.fid : null, side = V2.mySide ? V2.mySide(P) : null, chain = P.chain && P.chain.id === 'war' ? P.chain : null, river = chain && /장강|무창|무한|악양/.test(`${chain.v && chain.v.front || ''}`), here = river || !chain && near(P, 25);
  if (chain && !river) return null; // 다른 전선에 나가 있다
  if (f === 'tang') return '안';
  if (f === 'river') return '도적';
  if (f === 'nokrim') { const af = P.v2.af || {}; return here || af.nokrim_went != null || af.nokrim_stayed == null && hash(`${P.seed}|모래섬`) < 0.5 ? '도적' : null; } // 사도련의 사자에게 어떻게 답했는지를 따른다(src/data/events/arcs.js nokrim_called)
  if (f && RIVER.includes(f)) return P.realm >= 1 ? '적' : null;
  if (f === 'demon') return P.realm >= 1 && (here || hash(`${P.seed}|모래섬`) < 0.3) ? '적' : null;
  if (!here) return null;
  if (side === '정' && f) return (P.hurt || 0) >= 1 ? '안' : P.realm >= 1 ? '편' : null;
  return f ? null : '강가';
};
const put = (P, ev, mo) => { const s = P.v2.lv, k = ID + ':' + ev; s.done[k] = -1; P.v2.queue.push({ k: 'lead', id: ID, ev, y: P.year, mo, ord: 1 }); };
const evOf = id => ((G.LEAD_EV || {})[ID] || []).find(e => e.id === id);
const canOpen = (P, ev) => { P.v2.lv = P.v2.lv || { done: {}, met: {}, flag: {}, yr: {}, log: [] }; const e = evOf(ev); return !!e && LV.ok(P, ID, e, 'ord', bond(P, ID)); };
const name = P => { const n = bond(P, ID); return n ? '사천당가의 당설' : '사천당가의 어린 의원 하나'; };
const hears = P => P.age >= 8 && (!!bond(P, ID) || ['정', '사', '마'].includes(V2.mySide ? V2.mySide(P) : null) || ['호북', '호남', '사천'].includes((G.PLACES2[P.place] || {}).r));

O.year = function (P) {
  if (!P.v2 || !P.alive || !X(P).firedSet) return; const s = st(P);
  if (s.y && s.y < P.year && !s.end) finish(P, s, null); // 길 위에서 해를 넘겼으면 조용히 매듭짓는다
  if (flag(P, 'galdae_held') && !flag(P, 'galdae_freed') && !dead(P) && !P.v2.queue.some(q => q.ev === RANSOM)) { if (canOpen(P, RANSOM)) put(P, RANSOM, Math.max(3, P.month || 1)); else if (P.year > 1517 || !canOpen(P, RANSOM) && P.year > (s.y || P.year)) mark(P, 'galdae_freed'); }
  if (s.y || P.year !== 1516 || dead(P) || year(P, 'yangtze_front') == null || (year(P, 'sado_truce') != null && year(P, 'sado_truce') < P.year)) return;
  s.y = P.year; const m = (X(P).people || {}).당매; if (m && (m.diedY == null || m.diedY >= P.year)) mark(P, 'galdae_master'); // 당매는 그해 가을 단천협에서 죽는다. 여름에는 살아 있다
  if (O.seat(P) && canOpen(P, EV)) { put(P, EV, Math.max(START, P.month || 1)); s.me = 1; }
};
// 소식과 매듭. 달마다 부른다(src/engine/activities/leadev.js LV.month)
// 이름난 집 사람을 벴으면 그 집에서 반드시 사람을 보낸다. 직책이 없는 젊은 주연은 보통의 셈(src/engine/life.js spareSettle)에서 넷에 하나만 뒷일이 있었다
const PRICE = [[ID, 'galdae_killed', 'tang', '사천당가의 당설을 벤 일'], ['위소청', 'hill_killed', 'huashan', '화산의 위소청을 벤 일'], ['pr_dang_somi', 'som_killed', 'tang', '사천당가의 당소미를 벤 일']];
function price(P) {
  const L = P.v2 && P.v2.lv && P.v2.lv.flag; if (!L) return;
  for (const [id, k, f, why] of PRICE) { const F = L[id]; if (!F || F[k] == null || F.price != null) continue; F.price = P.year; const n = bond(P, id); if (n && !(P.member && P.member.fid === f) && !(P.hooks || []).some(h => h.n === n && ['피값', '복수'].includes(h.k))) I().addHook(P, { k: '피값', n, f, lv: 0, due: P.year + 1, why }); }
}
O.month = function (P, mo) {
  if (P.alive) price(P);
  const s = P.v2 && P.v2.ord; if (!s || !s.y || !P.alive) return;
  if (dead(P)) { grief(P, s, mo); s.end = 1; return; }
  if (s.y === P.year && flag(P, 'galdae_held') && !flag(P, 'galdae_freed') && !s.ask && mo < 12) { s.ask = 1; if (canOpen(P, RANSOM)) put(P, RANSOM, Math.min(12, mo + 2)); }
  if (s.end || s.y !== P.year) return;
  if (flag(P, 'galdae_out')) { s.end = 1; return; }
  const wait = P.v2.queue.some(q => q.ev === EV);
  if (!s.told && !wait && mo >= START) { s.told = 1; if (hears(P)) I().say(P, `장강에서 소식이 왔다. 부상자를 옮기던 정파의 배가 불어난 물에 떠밀려 모래섬에 얹혔고, 흑수방이 그 섬을 에워쌌다고 한다. 배에 탄 의원은 ${name(P)}였다.`.replace('하나였다', '한 사람이었다'), 'world', mo); }
  if (mo >= END && !(wait && mo < 11)) { P.v2.queue = P.v2.queue.filter(q => q.ev !== EV); if (P.v2.lv) delete P.v2.lv.done[ID + ':' + EV]; finish(P, s, mo); }
};
function finish(P, s, mo) {
  s.end = 1; if (dead(P) || flag(P, 'galdae_out')) return; mark(P, 'galdae_far');
  if (mo && hears(P)) I().say(P, `모래섬에 갇혔던 의원이 살아 나왔다고 한다. 약재를 태운 연기로 사흘 밤을 버텼고, 나흘째 새벽에 ${flag(P, 'galdae_master') ? '당가의 장로 당매가' : '당가 사람들이'} 피리 소리를 듣고 배를 몰아 들어갔다. 함께 있던 부상자 가운데 둘은 끝내 나오지 못했다.`, 'world', mo);
}
// 내 손에 죽었을 때 세상에 남는 일: 독을 풀 사람이 없어진 장강 전선, 당가의 피값, 언니
function grief(P, s, mo) {
  if (s.grief || !flag(P, 'galdae_killed')) return; s.grief = 1; const i = I(), F = P.world.F || {};
  const war = year(P, 'sado_truce') == null || year(P, 'sado_truce') >= P.year; if (war && P.year === s.y) for (const id of ['tang', 'wudang', 'namgung', 'emei']) if (F[id] && F[id].alive) F[id].pow *= 0.92;
  if (war && P.year === s.y) i.say(P, '장강의 막사에서 교의 독에 쓰러진 사람들이 다시 죽어 나가기 시작했다. 독을 풀던 의원이 없어진 뒤부터라고 한다.', 'world', mo);
  const sis = bond(P, 'pr_dang_somi'); if (sis && sis.alive !== false && !(sis.rels || []).includes('원수')) { sis.bond = Math.min(sis.bond || 0, -70); i.meet(P, sis, '원수'); i.say(P, '당소미에게서 편지가 왔다. 「내 동생이 마지막에 뭐라고 했는지, 네 입으로 들으러 갈게.」 그 한 줄이 다였다.', 'ng', mo); }
}
O.held = P => flag(P, 'galdae_held') && !flag(P, 'galdae_freed');
})(typeof window !== 'undefined' ? window : globalThis);
