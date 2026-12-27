// 문파 사람의 경지와 스승(LIFE.SCOUT). 2026-12-26 사용자: 화산파 도장이 스승인데 삼류였다.
//   floor(P, n)  자리와 배분이 말하는 가장 낮은 경지까지 끌어올린다. 값은 자리표(src/data/characters/seat_realms.js)의 맨 아래 칸이다
//   year(P)      실력과 재능이 앞선 제자를 더 높은 사람이 데려간다: 교두·사부 → 단주·당주 → 장로. 대제자와 세가의 소가주는 수장이 직접 거둔다
// 배분은 사부를 따른다. 사부보다 한 칸 아래다. 장면은 src/data/scenes/act_scout.js, 검사는 tests/checks/check_masters.cjs
(function (G) {
'use strict';
const LIFE = G.LIFE; if (!LIFE) return;
const S = LIFE.SCOUT = {}, I = () => LIFE._in, SR = () => G.SEAT_REALMS;
const has = (n, l) => (n.rels || []).some(r => l.includes(r));
const live = n => n && n.alive !== false && !n.gone && !n.captive && !n.missing;
const HOUSE = ['sect', 'clan'], TEACH = /교두|사범|사부|스승|사숙|사백|사고|어른|무사장|수련을 맡은/;
const KID = /(?:의|집) ?(?:손자|손녀|아들|딸|자식|제자|시동|하인|부인|아내|조카)$/;

// ---------- 자리의 가장 낮은 경지 ----------
S.low = function (n) {
  const T = SR(), f = n && n.fid != null && I().facDef(n.fid); if (!T || !f || !HOUSE.includes(f.lad)) return null;
  const role = `${n.role || ''}`, t = `${role} ${n.title || ''}`, age = n.age || 40;
  if (KID.test(role) && !n.title) return null;
  let b = /방계 집안/.test(role) ? null : T.band(f, t.trim(), age);
  // 가르치는 사람: 마흔 앞뒤부터는 일대제자 배분이고, 젊으면 이대제자 배분이다
  if (TEACH.test(role) || has(n, ['스승'])) { const g = T.band(f, age >= 35 ? '일대제자' : '이대제자', age); if (g && (!b || b.lo < g.lo || TEACH.test(role) && !n.title)) b = b && b.lo > g.lo ? b : g; }
  if (!b || !['nine', 'nineTop', 'clan5', 'big'].includes(b.tier) || ['gen2', 'gen3', 'kid', 'lay', 'member', 'direct'].includes(b.seat) && !has(n, ['스승'])) return null;
  return Math.min(b.lo, T.ageTop ? T.ageTop(age) : 99);
};
S.floor = function (P, n) {
  if (!n || n.v2id || n.family || n.beast || n.legend || n.saga || n.crippled || n.quitArt || n.alive === false || n.parted) return false;
  if (has(n, ['아버지', '어머니', '배우자', '자식', '형제자매'])) return false;
  const lo = S.low(n), c = (n.realm || 0) * 3 + (n.stage || 0); if (lo == null || c >= lo) return false;
  n.realm = Math.floor(lo / 3); n.stage = lo % 3; n.martial = true; n.capR = Math.max(n.capR || 0, n.realm); n.g = Math.max(n.g || 0, I().COMMON_GRADE[n.realm] || 0);
  if (n.gr && n.gr.c != null) { for (const k of ['q', 'e', 'b']) n.gr[k] = Math.max(n.gr[k] || 0, lo + 0.1); n.gr.c = lo; }
  if (n.observed && n.observed.realm != null) { n.observed.realm = n.realm; n.observed.stage = n.stage; }
  const p = n.wp != null && P.world && P.world.people && P.world.people[n.wp]; if (p && !p.fixed && (p.realm || 0) < n.realm) p.realm = n.realm;
  return true;
};

// ---------- 스승의 높이 ----------
const tierOf = S.tier = n => { const t = `${n.role || ''} ${n.title || ''}`; return n.v2id ? 2 : /장문|방장|가주|교주|방주/.test(t) ? 3 : /장로|원로|호법|태상/.test(t) ? 2 : /당주|단주|각주|원주|전주|대주|검주|도주|권주|장주|창주|봉주/.test(t) ? 1 : 0; };
const facOf = P => P.member && !P.flags.ronin ? I().facDef(P.member.fid) : null;
const same = (f, n) => n.fid === f.id || n.org === f.n;
const cell = P => (P.realm || 0) * 3 + (P.stage || 0);
const heir = P => !!(LIFE.HEIR ? LIFE.HEIR.is(P) : P.member && P.member.disc === '대제자');
// 얼마나 눈에 띄는가: 또래보다 앞선 경지, 타고난 바탕, 사문의 믿음, 이긴 비무
S.shine = function (P) {
  const m = P.member || {}, T = SR(), base = T ? T.cohort(P.age).mode : 6;
  return Math.max(-0.4, Math.min(0.9, (cell(P) - base) * 0.12)) + ((P.apt.근골 + P.apt.오성) / 2 - 60) / 90 + ((m.st ?? 30) - 40) / 200 + Math.min(5, m.sparWin || 0) * 0.03;
};
S.chance = P => Math.max(0, Math.min(0.32, S.shine(P) * 0.35));
const masterOf = (P, f) => (P.bonds || []).filter(n => live(n) && has(n, ['스승']) && same(f, n)).sort((a, b) => tierOf(b) - tierOf(a) || (b.realm || 0) - (a.realm || 0))[0] || null;
S.master = P => { const f = facOf(P); return f && masterOf(P, f); };

const SEAT = { sect: ['', '당주', '장로'], clan: ['', '무사대주', '원로'], demon: ['', '당주', '호법'] };
function pick(P, f, tier) {
  const i = I(), ok = n => live(n) && !n.v2id && !n.family && same(f, n) && tierOf(n) === tier && !has(n, ['스승', '옛 스승', '원수', '아버지', '어머니', '배우자', '정인']) && (n.age || 0) >= 35;
  const known = (P.bonds || []).filter(ok).sort((a, b) => (b.bond || 0) - (a.bond || 0))[0];
  let n = known;
  // 이미 자리에 앉은 기관의 수장. 새로 앉히지는 않는다(빈자리에 지금 사부가 앉아 버린다)
  if (!n) { const hs = Object.values(((P.orgCast || {})[f.id] || {}).heads || {}).filter(h => h && !h.me && ok(h)); if (hs.length) n = hs[Math.floor(P.R() * hs.length)]; }
  if (!n) { n = i.makeNpc(P, SEAT[f.lad][tier], [0, 0], { fac: f, martial: true, keep: true }); n.fid = f.id; n.org = f.n; n.age = Math.max(n.age || 0, (tier === 2 ? 55 : 42) + Math.floor(P.R() * 12)); if (LIFE.sectKinName) LIFE.sectKinName(P, n, '장로'); }
  S.floor(P, n); return (n.realm || 0) > P.realm ? n : null;
}
// 새 스승을 모신다. 옛 스승은 「옛 스승」으로 남는다
function take(P, n, old, gen, kind) {
  const i = I(), m = P.member, f = i.facDef(m.fid);
  i.meet(P, n, '스승'); i.relHook(P, n, '스승'); n.bond = Math.max(n.bond || 0, 20);
  if (old && old !== n) old.rels = old.rels.map(r => r === '스승' ? '옛 스승' : r).filter((r, k, a) => a.indexOf(r) === k);
  if (f.lad === 'sect') {
    if (gen < (m.gen || 3)) { m.gen = gen; const c = LIFE.sectGenChar && LIFE.sectGenChar(f, gen); if (c && P.dharma) P.dharma = c + P.dharma.slice(1); }
    if (kind && !['친전제자', '직전제자', '대제자', '진산제자'].includes(m.disc)) { m.disc = kind; if (kind === '친전제자') m.cls = '갑'; }
  }
  P.flags.scoutY = P.year; (P.events = P.events || []).push(`${P.age}세에 ${n.name}의 제자가 되었다`);
}
S.take = take;
const label = (f, n) => `${/^(?:[가-힣]+(?:각|원|당|대|부|전|회)) /.test(n.role || '') || !n.title ? n.role : n.title}`.replace(`${f.n}의 `, '').replace(`${f.n} `, '');

// 문파의 수장. 세계에 정해진 사람이 있으면 그 사람이고, 없으면 만나 둔 수장이나 새 사람이다. 개방과 마교처럼 따로 정한 곳은 만들지 않는다
S.head = function (P, f) {
  const i = I(), h = LIFE.ED && LIFE.ED.leader ? LIFE.ED.leader(P, f) : null; if (live(h)) return h;
  let n = (P.bonds || []).find(b => live(b) && same(f, b) && tierOf(b) === 3 && !b.v2id); if (n || !['sect', 'clan'].includes(f.lad)) return n || null;
  n = i.makeNpc(P, f.lad === 'clan' ? '가주' : f.rel === '불' ? '방장' : '장문인', [0, 0], { fac: f, martial: true, keep: true });
  n.fid = f.id; n.org = f.n; n.age = Math.max(n.age || 0, 52); if (LIFE.sectKinName) LIFE.sectKinName(P, n, '장로'); S.floor(P, n); i.meet(P, n, '사문 어른'); return n;
};
// 후계자를 고르는 저울(2026-12-26 사용자: 비무가 아니라 임명이다. 강함, 공적, 재능 등을 함께 본다)
//   강함 경지 · 공적 나이에 견주어 사문 일을 해낸 몫 · 재능 근골과 오성 · 믿음 사문의 평판 · 이름 강호의 명성
//   맏이 세가만 본다. 소가주는 장자가 우선이라(2026-12-26 사용자) 몫이 경지 두 단계만큼 크다. 아우나 방계는 그만큼을 다른 것으로 넘어서야 한다
// 그 집의 맏이인가: 직계이고 위로 살아 있는 형이 없는 아들. 아들이 없는 집은 맏딸
S.eldest = P => {
  if (!P.member || P.member.kind !== '직계') return false;
  const sib = (P.bonds || []).filter(b => b.alive !== false && has(b, ['형제자매']) && !b.crippled), men = sib.filter(b => b.sex !== 'f');
  return P.gender === 'f' ? !men.length && !sib.some(b => (b.age || 0) > P.age) : !men.some(b => (b.age || 0) > P.age);
};
// 돌려주는 값: win 내가 뽑히는가, top 내가 가장 앞선 것, low 내가 가장 뒤진 것
S.weigh = function (P, n) {
  const m = P.member, c = k => Math.max(0, Math.min(20, k)), fs = LIFE.fameName ? LIFE.fameName(P).fs : 0, r = n.heirW || (n.heirW = [0, 0, 0].map(() => P.R()));
  const me = { 강함: cell(P) * 4, 공적: c((P.merit || 0) * 10 / (8 * Math.max(4, P.age - 12))), 재능: c(((P.apt.근골 + P.apt.오성) / 2 - 40) / 2), 믿음: c((m.st ?? 30) / 4), 이름: c(fs * 4), 맏이: 0 };
  const he = { 강함: ((n.realm || 0) * 3 + (n.stage || 0)) * 4, 공적: 4 + r[0] * 12, 재능: c(6 + ((n.tal || 1) - 0.6) * 12), 믿음: 5 + r[1] * 10, 이름: r[2] * 6, 맏이: 0 };
  if (I().facDef(m.fid).lad === 'clan') { if (S.eldest(P)) me.맏이 = 24; else if (n.firstborn) he.맏이 = 24; }
  const d = Object.keys(me).filter(k => k !== '맏이' || me[k] || he[k]).map(k => [k, me[k] - he[k]]).sort((a, b) => b[1] - a[1]), sum = d.reduce((t, x) => t + x[1], 0);
  return { win: sum >= 0, sum, top: d[0][0], low: d[d.length - 1][0] };
};
S.WHY = { 강함: '네 또래에 너를 이길 사람이 없다.', 공적: '맡긴 일을 가장 많이 해낸 사람이 너다.', 재능: '앞으로 가장 크게 될 사람이 너다.', 믿음: '아랫사람들이 네 말을 믿고 따른다.', 이름: '밖에서도 네 이름을 안다.', 맏이: '너는 이 집의 맏이고, 맏이로서 모자람이 없다.' };
S.LACK = { 강함: '무공이 아직 모자라다. 더 강해져야 한다.', 공적: '맡아서 해낸 일이 적다. 앞으로는 일을 더 맡아라.', 재능: '무공이 느는 것이 남보다 더디다. 그만큼 더 오래 익혀라.', 믿음: '어른들이 아직 너를 다 믿지 못한다. 약속한 일부터 지켜라.', 이름: '밖에서 네 이름을 아는 사람이 적다. 나가서 사람을 만나라.', 맏이: '우리 집은 맏이가 뒤를 잇는다. 네가 못나서가 아니다.' };

// 대제자와 소가주는 수장이 직접 가르친다. 고르는 일이 아니라 사문의 법이다
function headTakes(P, f, old) {
  const i = I(), J = i.J, n = S.head(P, f);
  if (!n || (n.realm || 0) <= P.realm || has(n, ['스승', '원수', '아버지', '어머니', '형제자매'])) return false;
  const word = f.lad === 'clan' ? '가주' : f.lad === 'demon' ? '교주' : f.rel === '불' ? '방장' : '장문인', me = LIFE.HEIR && LIFE.HEIR.word(f) || '대제자';
  take(P, n, old, 1, null);
  i.say(P, `${J(me, '이가')} 되자 ${word} ${J(n.name, '이가')} 나를 직접 가르치기로 했다. 다음 ${J(word, '을를')} 기르는 일은 남에게 맡기지 않는다고 했다.${old && old !== n ? ` 그동안 가르쳐 준 ${old.name}에게는 따로 찾아가 절을 올렸다.` : ''}`, 'big', P.month);
  return true;
}
S.year = function* (P) {
  const f = facOf(P), m = P.member; if (!f || !SEAT[f.lad] || ['속가', '객경'].includes(m.kind) || m.kind === '고용' && f.lad !== 'clan' || m.disc === '속가제자') return false;
  if (P.jail || P.captivity || P.closed || P.plan === '폐관' || (P.hurt || 0) >= 2 || P.flags.crippled || P.flags.leader || P.force) return false;
  const old = masterOf(P, f), now = old ? tierOf(old) : 0;
  if (heir(P)) return (!old || !/장문|방장|가주|교주/.test(`${old.role || ''} ${old.title || ''}`)) && headTakes(P, f, old);
  if (P.age < 12 || P.age > 35 || P.realm < 1 || now >= 2 || P.year - (P.flags.scoutY ?? -9) < 3 || P.R() >= S.chance(P)) return false;
  // 세가에 품 팔러 온 무사는 무사대주까지만 거둔다. 단주와 당주는 이류부터, 장로는 열여섯이 넘은 일류부터 본다. 크게 빼어나면 단주와 당주를 건너뛰고 장로가 온다
  const canElder = P.age >= 16 && P.realm >= 3 && m.kind !== '고용', sh = S.shine(P);
  const tier = now === 1 ? (canElder ? 2 : 0) : canElder && P.R() < sh - 0.4 ? 2 : P.realm >= 2 ? 1 : 0;
  if (!tier) return false;
  const n = pick(P, f, tier); if (!n) return false;
  P.flags.scoutY = P.year; if (!(P.bonds || []).includes(n)) I().meet(P, n, '윗사람');
  const gen = tier === 2 ? 1 : 2, kind = tier === 2 ? '친전제자' : '내문제자', up = f.lad === 'sect' && gen < (m.gen || 3);
  const bump = (x, d) => { if (x) x.bond = Math.max(-100, Math.min(100, (x.bond || 0) + d)); };
  const allow = !old || (old.bond || 0) >= 45 || P.R() < 0.65;
  P._keep = 1; try { return yield* LIFE.BE.act(P, tier === 2 ? 'scout_elder' : 'scout_hall', '나를 부르는 어른', n, { old, up, allow, cast: old ? { o: old } : {}, label: { seat: label(f, n), old: old ? old.name : '', gen: ['', '일대제자', '이대제자', '삼대제자'][gen] }, go: {
    yes: function* () { take(P, n, old, gen, kind); bump(old, -12); },
    ask: function* () { if (allow) { take(P, n, old, gen, kind); bump(old, 5); } else bump(old, 6); },
    stay: function* () { bump(old, 15); bump(n, -3); },
  } }); } finally { delete P._keep; }
};
})(typeof window !== 'undefined' ? window : globalThis);
