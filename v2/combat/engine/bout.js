// 전투 판정기(BOUT): 게임이 이미 계산한 승산을 바탕으로, 한 수씩 주고받는 싸움을 돌린다.
// 화면이 없다. 세 화면(일합·연의·간)과 노드 시뮬레이션이 같은 판정기를 쓴다.
//
// 바탕: engine/life.js fight()가 경지·단계·특성·상성·결단·실전 경험까지 넣어 얻은 승산 p.
// 그 위에서 손이 하는 일이 승패를 움직인다.
//   순서   — 레전즈 아르세우스식 행동 시각. 한 수를 쓰면 (100 ÷ 빠르기) × 무게만큼 뒤로 간다.
//   무게   — 속공(얕고 빨리 돌아옴) · 보통 · 강공(깊고 막기를 깸, 늦게 돌아옴). 초식의 묘리가 무게를 바꾼다.
//   상성   — 게임과 같은 순환: 유가 강을, 강이 변을, 변이 쾌를, 쾌가 유를 이긴다(engine/life.js STYLE_BEAT).
//   방어   — 막기(크게 줄임, 강공에 깨짐) · 흘리기(유: 운이 맞으면 되받음) · 비키기(빠르기 싸움, 실패하면 다 맞음).
//   부위   — 크게 맞으면 부위가 상한다(왼팔·오른팔·다리·몸통). 상한 곳은 다음 수에 짐이 된다.
// 결과는 게임이 쓰는 승패 단계(대승·승·신승·패·대패, 비무는 무승부)로 돌려준다.
(function (root) {
'use strict';
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
// ---------- 상성·무게 ----------
const BEAT = { 유: '강', 강: '변', 변: '쾌', 쾌: '유' };          // 왼쪽이 오른쪽을 이긴다
const MY = { 快: '쾌', 剛: '강', 柔: '유', 幻: '변' };              // 화면의 한자 인장
const GLYPH = { 쾌: '快', 강: '剛', 유: '柔', 변: '幻' };
const styleMul = (a, b) => BEAT[a] === b ? 1.3 : BEAT[b] === a ? 0.78 : 1;
// 무게: [시각 배율, 위력 배율]. 묘리마다 다르다
const WEIGHT = {
  쾌: { 속공: [0.45, 0.62], 보통: [1, 1], 강공: [1.75, 1.35] },
  강: { 속공: [0.7, 0.6], 보통: [1, 1.05], 강공: [1.5, 1.75] },
  유: { 속공: [0.6, 0.6], 보통: [1, 0.95], 강공: [1.35, 1.4] },
  변: { 속공: [0.55, 0.62], 보통: [1, 1], 강공: [1.6, 1.5] },
};
const REALM_SPD = [6, 7, 8, 10, 12, 13, 14, 15, 16];             // 범인 … 생사경
let BASE_DMG = 0.13, K_EXP = 0.3;
const PART = ['왼팔', '오른팔', '다리', '몸통'];

// ---------- 싸움꾼 ----------
// f = { id, n, img, rk, realm, stage(0·1·2), side:'me'|'ally'|'foe', mob(머릿수), sty, forms:[{n,my,t,pow,fx}], agi(-1~1), guardK, evadeK }
function mkFighter(f) {
  const x = Object.assign({ hp: 1, qi: 1, hurt: {}, guard: null, alive: true, t: 0, sty: '강', agi: 0 }, f);
  x.spd = x.spd || (REALM_SPD[clamp(x.realm | 0, 0, 8)] + (x.stage === 2 ? 0.5 : x.stage === 0 ? -0.5 : 0)) * (1 + 0.12 * clamp(x.agi, -1, 1));
  if (x.mob) { x.count = x.count || 5; x.hp = 1; }
  if (!x.forms || !x.forms.length) x.forms = defaultForms(x);
  x.forms.forEach(m => { m.sty = m.sty || MY[m.my] || x.sty; m.pow = m.pow || 0.5; });
  return x;
}
function defaultForms(x) {
  const s = x.sty || '강', g = GLYPH[s];
  const W = { 쾌: ['일섬', '연환', '추혼'], 강: ['내려찍기', '쓸어 베기', '개산'], 유: ['흘려 찌르기', '감아 돌리기', '면장'], 변: ['허초', '분광', '환영'] }[s];
  return W.map((n, i) => ({ n, my: g, sty: s, pow: 0.42 + i * 0.1, t: i === 2 ? '살' : '공' }));
}

// ---------- 판 ----------
// spec = { p, me, allies:[], foes:[], lethal, spar, seed, maxTurns }
function create(spec) {
  const R = rng(spec.seed == null ? (Math.random() * 1e9) | 0 : spec.seed);
  const B = { spec, R, clock: 0, turn: 0, log: [], over: null, bonus: 0, fighters: {} };
  const all = [mkFighter(Object.assign({ id: 'me', side: 'me' }, spec.me)), ...(spec.allies || []).map(a => mkFighter(Object.assign({ side: 'ally' }, a))), ...(spec.foes || []).map(a => mkFighter(Object.assign({ side: 'foe' }, a)))];
  all.forEach((f, i) => { B.fighters[f.id] = f; f.t = f.id === 'me' ? 0 : (100 / f.spd) * (0.5 + 0.18 * i) * (0.9 + R() * 0.2); });
  // 힘의 비: 게임의 승산 p를 '아무 생각 없이 보통으로 치는' 싸움에서 그대로 나오게 맞춘 값(tools/bout_sim.cjs로 맞춤)
  const p = clamp(Number.isFinite(spec.p) ? spec.p : 0.5, 0.01, 0.99);
  B.edge = 1.32 * Math.pow(p / (1 - p), 0.52);                           // 나 ÷ 맞상대
  B.main = (spec.foes || []).find(f => !f.mob) ? (spec.foes.find(f => !f.mob).id) : (spec.foes[0] || {}).id;
  return B;
}
function rng(s) { let a = s >>> 0 || 1; return () => { a ^= a << 13; a ^= a >>> 17; a ^= a << 5; return ((a >>> 0) % 1e6) / 1e6; }; }
const alive = (B, id) => B.fighters[id] && B.fighters[id].alive && !B.fighters[id].gone;
const foesOf = (B, f) => Object.values(B.fighters).filter(x => x.alive && !x.gone && (f.side === 'foe' ? x.side !== 'foe' : x.side === 'foe'));

// 다음에 움직이는 사람과 앞으로의 차례
function queue(B, n = 7, over = {}) {
  const t = {}; Object.values(B.fighters).forEach(f => { if (f.alive && !f.gone && (f.side !== 'ally' || over.withAllies)) t[f.id] = over[f.id] != null ? over[f.id] : f.t; });
  const out = [];
  while (out.length < n && Object.keys(t).length) { const id = Object.keys(t).sort((a, b) => t[a] - t[b])[0]; out.push(id); t[id] += 100 / B.fighters[id].spd; }
  return out;
}
const next = B => { const v = Object.values(B.fighters).filter(f => f.alive && !f.gone); return v.sort((a, b) => a.t - b.t)[0]; };
// 이 무게로 치면 앞으로 일곱 차례가 어떻게 되나(화면의 미리 보기)
function peek(B, form, weight) {
  const me = B.fighters.me, w = weightOf(me, form, weight);
  return queue(B, 7, { me: Math.max(B.clock, me.t) + (100 / me.spd) * w[0] * hurtSlow(me) });
}
function weightOf(f, form, weight) { const s = (form && form.sty) || f.sty; return (WEIGHT[s] || WEIGHT.강)[weight || '보통']; }
const hurtSlow = f => (f.hurt.다리 ? 1.18 : 1) * (f.qi < 0.15 ? 1.12 : 1);

// ---------- 한 수의 피해 ----------
function power(B, a, d) {
  // 맞상대끼리는 힘의 비, 무리·동료는 그보다 약하게
  const k = a.id === 'me' ? B.edge : d.id === 'me' ? 1 / B.edge : 1;
  // 맞상대(승산 p의 상대)가 아닌 상대 대표는 그보다 약하다: 여럿이 한꺼번에 오면 판이 승산과 따로 놀지 않게
  const crowd = a.mob ? 0.4 : a.side === 'ally' ? 0.7 : a.side === 'foe' && a.id !== B.main ? 0.5 : 1;
  const vsMob = d.mob ? 1.25 : 1;
  return BASE_DMG * Math.pow(k, K_EXP) * crowd * vsMob;
}
// 공격: who가 to에게 form을 weight로. 반응(react)은 막는 쪽이 고른 방어(없으면 서 있는 자세)
function strike(B, who, to, form, weight, react) {
  const a = B.fighters[who], d = B.fighters[to]; if (!a || !d) return [];
  const ev = [], w = weightOf(a, form, weight), sm = styleMul(form.sty, d.sty);
  // 몸: 근력은 무겁게 친 수를, 강골은 맞는 몸을, 수읽기는 흘리기를 받친다(게임 세부 능력치, -1~1)
  let dmg = power(B, a, d) * (form.pow / 0.5) * w[1] * sm * (a.hurt.오른팔 ? 0.82 : 1) * (a.qi < 0.15 ? 0.8 : 1) * (weight === '강공' ? 1 + 0.15 * (a.str || 0) : 1) * (1 - 0.12 * (d.tough || 0)) * (0.55 + B.R() * 0.9);
  const heavy = weight === '강공', light = weight === '속공';
  let out = 'hit', note = '';
  const guard = react || d.guard;
  if (guard === '막기') { const brk = heavy && (form.sty === '강' || B.R() < 0.45); dmg *= brk ? 0.75 : (d.sty === '강' ? 0.3 : 0.4); out = brk ? 'break' : 'block'; }
  else if (guard === '흘리기') { const ok = B.R() < clamp(0.42 + 0.15 * d.agi + 0.1 * (d.read || 0) + (d.sty === '유' ? 0.15 : 0) + (light ? -0.1 : heavy ? 0.12 : 0) - (form.sty === '변' ? 0.18 : 0), 0.1, 0.8); if (ok) { out = 'parry'; dmg = 0; } else { out = 'slip'; dmg *= 1.2; } }
  else if (guard === '비키기') { const ok = B.R() < clamp(0.48 + 0.12 * (d.spd - a.spd) / 3 + 0.12 * d.agi - (light ? 0.14 : 0) + (heavy ? 0.12 : 0) - (d.hurt.다리 ? 0.2 : 0), 0.08, 0.85); if (ok) { out = 'evade'; dmg = 0; } else out = 'hit'; }
  if (light && form.sty === '변' && out === 'block') { out = 'hit'; dmg *= 1.6; note = '허초'; }     // 환의 속공은 막기를 비켜 든다
  if (d.mob) {                                                                                         // 무리는 머릿수가 준다
    const wide = /횡|쓸|천망|천라|만천|폭우|회선|분광|뇌|진천/.test(form.n);
    const kill = dmg > 0 ? Math.max(0, Math.round(dmg * (wide ? 9 : 4) + (B.R() < 0.4 ? 1 : 0))) : 0;
    d.count = Math.max(0, d.count - kill); d.hp = d.count / 5; ev.push({ k: out === 'hit' || out === 'break' ? 'hit' : out, who, to, art: form.n, my: GLYPH[form.sty], weight, sm, kill, fx: wide ? 'split' : null });
    if (!d.count) { d.alive = false; ev.push({ k: 'rout', who: to }); }
    return ev;
  }
  d.hp = clamp(d.hp - dmg, 0, 1);
  const e = { k: out, who, to, art: form.n, my: GLYPH[form.sty], weight, sm, dmg, note, fx: form.fx || null };
  if (dmg >= 0.22 && d.hp > 0 && B.R() < 0.55) { const pt = PART[(B.R() * 4) | 0]; if (!d.hurt[pt]) { d.hurt[pt] = 1; e.maim = pt; } }
  ev.push(e);
  if (d.hp <= 0) { d.alive = false; ev.push({ k: 'fall', who: to, by: who, art: form.n }); }
  return ev;
}

// ---------- 차례 진행 ----------
// 화면이 부르는 순서: B.waiting()이 'me'이면 B.options()를 보여 주고 B.act(choice)를 부른다.
// 아니면 B.step()이 남의 수 하나를 진행하고 사건 목록을 돌려준다.
function waiting(B) { if (B.over) return null; const f = next(B); return f ? f.id : null; }
function options(B) {
  const me = B.fighters.me;
  return { forms: me.forms.filter(f => !f.no), targets: foesOf(B, me).map(f => f.id), weights: ['속공', '보통', '강공'], guards: ['막기', '흘리기', '비키기'], canFlee: !!B.spec.canFlee };
}
// choice = { kind:'atk', form, weight, target } | { kind:'guard', guard } | { kind:'evade' } | { kind:'item', item } | { kind:'flee' }
function act(B, choice) {
  const me = B.fighters.me; if (B.over) return [];
  B.clock = Math.max(B.clock, me.t); B.turn++; me.guard = null;
  let ev = [], mult = 1;
  if (choice.kind === 'atk') {
    const form = typeof choice.form === 'object' ? choice.form : me.forms.find(f => f.n === choice.form) || me.forms[0];
    const to = alive(B, choice.target) ? choice.target : (foesOf(B, me)[0] || {}).id;
    mult = weightOf(me, form, choice.weight)[0];
    me.qi = clamp(me.qi - (choice.weight === '강공' ? 0.12 : choice.weight === '속공' ? 0.03 : 0.06) * (form.t === '살' ? 1.6 : 1), 0, 1);
    ev = strike(B, 'me', to, form, choice.weight || '보통', react(B, to, form, choice.weight));
  } else if (choice.kind === 'guard') { me.guard = choice.guard || '막기'; mult = me.guard === '막기' ? 0.8 : 0.7; ev = [{ k: 'stance', who: 'me', guard: me.guard }]; }
  else if (choice.kind === 'evade') { me.guard = '비키기'; mult = 0.55; ev = [{ k: 'stance', who: 'me', guard: '비키기' }]; }
  else if (choice.kind === 'item') { if (choice.item === '금창약') me.hp = clamp(me.hp + 0.22, 0, 1); if (choice.item === '진천뢰') foesOf(B, me).filter(f => f.mob).forEach(f => { f.count = Math.max(0, f.count - 3); f.hp = f.count / 5; if (!f.count) f.alive = false; }); ev = [{ k: 'item', who: 'me', item: choice.item }]; mult = 1; }
  else if (choice.kind === 'flee') { const ok = B.R() < clamp(0.35 + 0.15 * me.agi + (me.spd - Math.max(...foesOf(B, me).map(f => f.spd))) / 10, 0.1, 0.85); ev = [{ k: ok ? 'flee' : 'stuck', who: 'me' }]; if (ok) { B.over = { stage: '패', fled: true }; return finish(B, ev); } mult = 0.8; }
  me.t = B.clock + (100 / me.spd) * mult * hurtSlow(me);
  return finish(B, ev);
}
// 상대의 반응: 맞상대는 자기 결에 맞춰 막거나 흘리거나 비킨다
function react(B, to, form, weight) {
  const d = B.fighters[to]; if (!d || d.mob) return null;
  if (d.guard) return d.guard;
  const r = B.R();
  if (d.side === 'foe' && r < 0.35) return d.sty === '유' ? '흘리기' : d.sty === '쾌' ? '비키기' : '막기';
  return null;
}
// 남의 차례 하나. 화면이 반응을 물어볼 수 있으면 askReact(attack)이 '막기'·'흘리기'·'비키기'·null을 돌려준다
// 남이 무엇을 하려는지 먼저 정해 둔다(화면이 '들어온다'를 보여 주고 내 반응을 물을 수 있게)
function intent(B) {
  if (B.over) return null;
  const f = next(B); if (!f || f.id === 'me') return null;
  if (B.pending && B.pending.who === f.id) return B.pending;
  const tg = pickTarget(B, f); if (!tg) return null;
  const form = pickForm(B, f, tg), weight = pickWeight(B, f, tg);
  return (B.pending = { who: f.id, to: tg.id, form, art: form.n, my: GLYPH[form.sty], weight });
}
function step(B, askReact) {
  if (B.over) return [];
  const f = next(B); if (!f || f.id === 'me') return [];
  const plan = intent(B); B.pending = null;
  B.clock = Math.max(B.clock, f.t); f.guard = null;
  if (!plan) { f.t = B.clock + 100 / f.spd; return []; }
  const tg = B.fighters[plan.to], form = plan.form, weight = plan.weight;
  if (!tg || !tg.alive) { f.t = B.clock + 50 / f.spd; return []; }
  const atk = plan;
  const rx = tg.id === 'me' && askReact ? askReact(atk) : react(B, tg.id, form, weight);
  const ev = strike(B, f.id, tg.id, form, weight, rx);
  f.t = B.clock + (100 / f.spd) * weightOf(f, form, weight)[0] * hurtSlow(f);
  return finish(B, ev);
}
function pickTarget(B, f) {
  const opp = foesOf(B, f); if (!opp.length) return null;
  if (f.side === 'foe') { const me = opp.find(x => x.id === 'me'); if (me && (!f.mob || B.R() < 0.6)) return me; return opp[(B.R() * opp.length) | 0]; }
  const named = opp.filter(x => !x.mob); return (f.side === 'ally' && opp.find(x => x.mob)) || named[0] || opp[0];
}
function pickForm(B, f, tg) {
  if (f.mob) return { n: '난도', sty: f.sty, pow: 0.42 };
  // 상성이 맞는 결을 고르는 눈은 경지와 같이 간다
  const good = f.forms.filter(m => styleMul(m.sty, tg.sty) > 1);
  if (good.length && B.R() < 0.25 + 0.06 * (f.realm || 0)) return good[(B.R() * good.length) | 0];
  return f.forms[(B.R() * f.forms.length) | 0];
}
function pickWeight(B, f, tg) { const r = B.R(); if (tg.guard === '막기' && r < 0.6) return '강공'; if (tg.guard === '비키기' && r < 0.6) return '속공'; return r < 0.28 ? '속공' : r < 0.78 ? '보통' : '강공'; }

// ---------- 끝 ----------
function finish(B, ev) {
  B.log.push(...ev);
  const me = B.fighters.me, foes = Object.values(B.fighters).filter(f => f.side === 'foe' && !f.gone);
  if (!B.over) {
    if (!me.alive) B.over = { stage: B.spec.spar ? '패' : (foes.some(f => !f.mob && f.hp < 0.3) ? '패' : '대패') };
    else if (!foes.some(f => f.alive)) B.over = { stage: me.hp > 0.7 ? '대승' : me.hp > 0.35 ? '승' : '신승' };
    else if (B.turn >= (B.spec.maxTurns || 14)) {           // 길어진 싸움: 형세로 가른다(비무는 무승부가 날 수 있다)
      const mf = foes.find(f => !f.mob) || foes[0], gap = me.hp - (mf ? mf.hp : 0);
      B.over = { stage: Math.abs(gap) < 0.12 && B.spec.spar && B.spec.draw ? '무승부' : gap > 0.25 ? '승' : gap > 0 ? '신승' : gap > -0.25 ? '패' : '대패', long: true };
    }
  }
  if (B.over && !B.over.done) { B.over.done = true; ev.push({ k: 'end', stage: B.over.stage }); }
  return ev;
}
function result(B) {
  const me = B.fighters.me;
  return { stage: B.over ? B.over.stage : null, hp: me.hp, qi: me.qi, hurt: Object.keys(me.hurt), turns: B.turn, fled: !!(B.over && B.over.fled) };
}
// 합류·난입: 판 중간에 사람이 들어온다
function join(B, f, side) { const x = mkFighter(Object.assign({ side }, f)); x.t = B.clock + (100 / x.spd) * 0.4; B.fighters[x.id] = x; return [{ k: side === 'foe' ? 'cut' : 'join', who: x.id }]; }

// ---------- 말 ----------
// 사건 하나를 한 문장으로. 화면마다 이 문장을 그대로 쓰거나 자기 말로 바꾼다
const J = (w, p) => { if (w === '나' && p === '이가') return '내가'; const s = String(w).replace(/[^가-힣0-9]+$/, ''), c = s.charCodeAt(s.length - 1) - 0xac00; const has = c >= 0 && c < 11172 && c % 28 !== 0; const t = { 이가: ['이', '가'], 을를: ['을', '를'], 은는: ['은', '는'], 과와: ['과', '와'] }[p]; return w + (t ? t[has ? 0 : 1] : ''); };
function say(B, e) {
  const nm = id => id === 'me' ? '나' : (B.fighters[id] || {}).n || '상대';
  const W = { 속공: '빠르게', 강공: '무게를 실어', 보통: '' };
  const sm = e.sm > 1 ? ' 결이 맞았다.' : e.sm < 1 ? ' 결이 맞지 않아 힘이 흩어졌다.' : '';
  switch (e.k) {
    case 'hit': if (B.fighters[e.who] && B.fighters[e.who].mob) return `${J(nm(e.who), '이가')} ${['한꺼번에 덤벼든다', '사방에서 칼을 들이민다', '틈을 노려 몰려든다'][B.turn % 3]}. ${e.dmg >= 0.12 ? '몇 군데 베였다' : '옷자락만 스쳤다'}.`;
      return e.kill != null ? `「${e.art}」. ${nm(e.to)} 가운데 ${e.kill ? ['', '하나가', '둘이', '셋이', '넷이', '다섯이'][Math.min(5, e.kill)] + ' 나뒹군다' : '아무도 쓰러지지 않았다'}.` : `${e.who === 'me' ? '' : J(nm(e.who), '이가') + ' '}${W[e.weight] ? W[e.weight] + ' ' : ''}${J('「' + e.art + '」', '을를')} ${e.who === 'me' ? '펼쳤다' : '펼친다'}. ${e.note === '허초' ? '허초가 막는 손을 비켜 들었다. ' : ''}${e.dmg >= 0.22 ? '깊이 들어갔다' : e.dmg >= 0.1 ? '들어갔다' : '스쳤다'}.${e.maim ? ` ${e.to === 'me' ? '내' : nm(e.to) + '의'} ${J(e.maim, '이가')} 상했다.` : ''}${sm}`;
    case 'block': return `${e.to === 'me' ? '칼을 세워' : J(nm(e.to), '이가') + ' 칼을 세워'} ${J('「' + e.art + '」', '을를')} 받았다.`;
    case 'break': return `무게를 실은 ${J('「' + e.art + '」', '이가')} 막는 칼을 부쉈다.`;
    case 'parry': return `${e.to === 'me' ? J('「' + e.art + '」', '을를') + ' 흘려 냈다' : J(nm(e.to), '이가') + ' 「' + e.art + '」를 흘려 냈다'}.`;
    case 'slip': return `흘리려다 놓쳤다. ${J('「' + e.art + '」', '이가')} 그대로 박혔다.`;
    case 'evade': return `${e.to === 'me' ? '몸을 비켜' : J(nm(e.to), '이가') + ' 몸을 비켜'} ${J('「' + e.art + '」', '을를')} 흘려보냈다.`;
    case 'fall': return B.spec.spar ? `${J(nm(e.who), '이가')} ${e.who === 'me' ? '칼을 거두었다. 더 버틸 수 없다' : '칼을 거두며 물러섰다'}.` : `${J(nm(e.who), '이가')} 쓰러졌다.`;
    case 'rout': return `${J(nm(e.who), '이가')} 흩어졌다.`;
    case 'stance': return { 막기: '칼을 세우고 상대의 수를 기다린다.', 흘리기: '힘을 빼고 흘릴 자리를 본다.', 비키기: '발끝에 무게를 싣고 비킬 틈을 본다.' }[e.guard];
    case 'item': return { 금창약: '금창약으로 상처를 싸맸다.', 진천뢰: '진천뢰를 던졌다. 무리가 흩어진다.' }[e.item] || '';
    case 'flee': return '틈을 보아 몸을 뺐다.';
    case 'stuck': return '빠질 틈이 없다.';
    case 'join': return `${J(nm(e.who), '이가')} 곁에 섰다.`;
    case 'cut': return `${J(nm(e.who), '이가')} 끼어들었다.`;
    case 'end': return { 대승: '싸움이 끝났다. 크게 이겼다.', 승: '싸움이 끝났다. 이겼다.', 신승: '간신히 이겼다.', 패: '졌다.', 대패: '크게 졌다.', 무승부: '끝내 승부를 가르지 못했다.' }[e.stage];
  }
  return '';
}

// ---------- 게임 쪽 다리: 게임 인물(P)·상대(n)로 판의 명세를 만든다 ----------
// life.js가 부른다. 그림 주소는 화면 쪽(ui)이 채운다
function specFromGame(L, P, n, opts, p) {
  const st = def => (L.styleOf ? L.styleOf(def) : '강');
  const glyph = { 쾌: '快', 강: '剛', 유: '柔', 변: '幻' };
  const main = L.mainArt ? L.mainArt(P) : null;
  const forms = [];
  if (main && L.FM && L.FM.forms) {
    const s = st(main.def), un = (L.FM.unlocked ? L.FM.unlocked(main) : L.FM.forms(main.def)).filter(f => f.t !== '수');
    // 초식의 힘은 서로 견준 값만 쓴다(무공 전체의 세기는 이미 승산 p에 들어 있다): 0.42~0.62
    const ps = un.map(f => f.pow || 0.5), lo = Math.min(...ps), hi = Math.max(...ps);
    un.slice(-5).forEach(f => forms.push({ n: f.n, my: glyph[f.t === '변' ? '변' : s] || glyph[s], sty: f.t === '변' ? '변' : s, pow: +(0.42 + 0.2 * (hi > lo ? ((f.pow || 0.5) - lo) / (hi - lo) : 0.5)).toFixed(2), t: f.t, fx: f.fx }));
  }
  if (!forms.length) [['정권 지르기', 0.44], ['후려치기', 0.48], ['어깨로 들이받기', 0.52]].forEach(([n, pw]) => forms.push({ n, my: '剛', sty: '강', pow: pw, t: '공' }));
  // 두 번째 공격 무공이 있으면 그 결의 초식 하나를 더한다(상성을 바꿔 잡는 손)
  const second = (P.arts || []).filter(a => a !== main && !a.lock && (a.def.roles || [a.def.role]).includes('공격'))[0];
  if (second && L.FM) { const f2 = (L.FM.unlocked ? L.FM.unlocked(second) : L.FM.forms(second.def)).slice(-1)[0]; if (f2 && !forms.some(f => f.n === f2.n)) forms.push({ n: f2.n, my: glyph[st(second.def)], sty: st(second.def), pow: 0.5, t: f2.t, fx: f2.fx }); }
  const sm = s => clamp((L.statMod ? L.statMod(P, s) : 0) / 25, -1, 1);
  const rk = (L.REALMS || [])[P.realm] || '';
  const me = { n: P.name || '나', realm: P.realm, stage: P.stage, rk: `${rk}${['초입', '완숙', '극'][P.stage] ? ' ' + ['초입', '완숙', '극'][P.stage] : ''}`, sty: main ? st(main.def) : '강', forms, agi: (sm('순발') + sm('반응')) / 2, str: sm('근력'), tough: sm('강골'), read: sm('수읽기'), hp: clamp(1 - (P.hurt || 0) * 0.15, 0.4, 1) };
  const ns = L.npcStyle ? L.npcStyle(P, n) : '강';
  const foe = { id: 'f1', n: n.name || '상대', realm: n.realm || 0, stage: n.stage || 0, rk: `${(L.REALMS || [])[n.shown != null ? n.shown : n.realm] || ''}`, sty: ns, agi: 0, sex: n.sex, role: n.role, face: n.face };
  const important = !!(opts.spar || (n.rels || []).some(r => ['원수', '맞수', '사형제', '스승'].includes(r)) || n.named || opts.duel);
  const spec = { p, me, foes: [foe], allies: [], lethal: !!opts.lethal, spar: !!opts.spar, draw: !!opts.draw, canFlee: !opts.spar, important, place: opts.place || '', seed: (P.seed || 1) * 31 + (P.fights || 0), line: opts.spar ? `${J(foe.n, '과와')} 마주 섰다.` : `${J(foe.n, '이가')} 앞을 막았다.` };
  Object.defineProperty(spec, 'npc', { value: n, enumerable: false }); // 화면이 그림을 고를 때 쓴다(창 사이로는 넘어가지 않는다)
  return spec;
}
// 어느 화면으로 보일까: 비무·주요 일대일은 간, 나머지는 일합 열에 여덟 반·연의 열에 한 반 남짓(사용자 2026-12-11: 85:15)
function pickMode(spec, r) { if (spec.important && spec.foes.length === 1) return 'gan'; return r < 0.85 ? 'ilhap' : 'yeonui'; }

const tune = (b, k) => { BASE_DMG = b; K_EXP = k; };
const BOUT = { intent, tune, BEAT, MY, GLYPH, WEIGHT, styleMul, create, queue, peek, next, waiting, options, act, step, strike, join, result, say, specFromGame, pickMode, alive, weightOf };
// 게임 안 창(?live)에서는 시안 목록으로 가는 길을 숨긴다
if (typeof document !== 'undefined' && /[?&]live\b/.test(location.search)) { const st = document.createElement('style'); st.textContent = 'a[href="../../"]{display:none!important}'; document.head.appendChild(st); }
if (typeof module !== 'undefined' && module.exports) module.exports = BOUT;
root.BOUT = BOUT;
})(typeof window !== 'undefined' ? window : globalThis);
