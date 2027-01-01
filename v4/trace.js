// 단서(2026-12-31 사용자: 살인멸구는 단서가 없으면 못 찾아야 한다. 내 검법이 남았거나 누가 뭘 봤거나). 설계: docs/design/systems/trace.md. v4만 읽는다(P.walks)
//  아무도 못 본 자리에서 사람을 죽이면 일(case)이 하나 남는다. 단서가 없으면 끝까지 누가 했는지 모른다. 단서가 있어도 그 단서가 나에게 닿아야 의심이 온다
//  P.tr9 = { l: [{ id, n 이름, nid, fid, y, mo, at 고을, hid 묻음, c: { 본, 자국, 떨굼, 함께 }, art 무공 이름, thing 떨어뜨린 것, wit 본 사람, st, hook 미뤄 둔 뒷일 }] }
//    st  묻힘 → 찾음(시신이 나왔다) → 모름(단서가 없다) · 의심(나를 찾아온다) → 드러남 / 풀림 · 누명(엉뚱한 사람이 잡혔다)
//  T.killed*(P,n,o,ctx) 목숨을 건 싸움 끝(engine/life.js fight). 남긴 것이 있으면 어떻게 하고 떠날지 묻는다
//  T.note(P,v)          지도에서 벌어진 일(v4/chase.js)과 고른 길(v4/four.js)이 바로 적는 자리
//  T.hold(P,h)          핏줄의 복수·사문의 추격·피값: 누가 했는지 모르면 올 수 없다. 드러난 뒤에 온다
//  T.leads(P,c)         지금 나에게 닿는 단서   T.expose(P,c,k)   드러난다. 무엇으로 드러났는지 말한다
(function (G) {
'use strict';
const L = G.LIFE; if (!L || !L.KNOWN) return;
const K = L.KNOWN, T = L.TRACE = {}, I = () => L._in, now = P => P.year * 12 + (P.month || 1), S = T.S = P => P.tr9 || (P.tr9 = { l: [], k: 0 });
const H = s => { let x = 7; for (const c of String(s)) x = (x * 31 + c.charCodeAt(0)) >>> 0; x ^= x >>> 15; x = Math.imul(x, 0x2c1b3c6d) >>> 0; return ((x ^ x >>> 13) >>> 0) % 10000 / 10000; };
const ROGUE = /산적|도적|마적|수적|강도|자객|살수|복면|습격|추격|추살|사냥꾼|왈패/, THING = ['소매 단추 하나', '칼집 끝의 쇠붙이', '허리끈에 달았던 매듭', '늘 차고 다니던 나무 패'];
// 찾는 사람이 있는 목숨인가. 먼저 목숨을 노리고 온 자객이나 산적은 아무도 관아에 알리지 않는다
T.sought = (P, n) => !!n && !n.beast && P.age >= 13 && !(ROGUE.test(`${n.role || ''}${n.org || ''}`) && !n.fid && !(P.bonds || []).includes(n));
const mine = P => (P.arts || []).filter(a => a.def && /^(검|도|창|권|장|각|조|지|금나)/.test(a.def.k || '')).sort((a, b) => (b.lv || 0) - (a.lv || 0))[0];
const near = (P, n) => (P.bonds || []).includes(n) || (n.rels || []).some(r => /원수|맞수|동문|수하|벗/.test(r)) || !!(n.fid && P.member && n.fid === P.member.fid);
T.of = (P, n) => S(P).l.find(c => n && (c.ref === n || n.id != null && c.nid === n.id));
// 아무도 못 본 자리에 남은 것. 본 사람은 드물고, 자국은 솜씨가 뛰어날수록 또렷하고, 오래 겨룰수록 흘린 것이 많다
T.note = (P, v) => {
  const s = S(P), id = `${P.seed}|${now(P)}|${s.k++}`, a = mine(P), c = Object.assign({ id, n: '', y: P.year, mo: now(P), at: P.place, c: {}, st: '묻힘' }, v);
  if (!v.c) { if (v.saw || H(id + '본') < .1) c.c.본 = 1; if (a && (P.realm || 0) >= 2 && H(id + '자국') < [0, 0, .35, .6, .7, .7, .8, .8][P.realm || 0]) c.c.자국 = 1; if (H(id + '떨굼') < (v.hard ? .35 : .15)) c.c.떨굼 = 1; if (v.near && H(id + '함께') < .5) c.c.함께 = 1; }
  if (c.c.자국 && a) c.art = a.def.n; if (c.c.떨굼) c.thing = THING[Math.floor(H(id + '물건') * THING.length)]; if (c.c.본 && !c.wit) c.wit = ['나무꾼', '약초 캐는 사람', '밤길 가던 봇짐장수', '물 길으러 나온 사람'][Math.floor(H(id + '눈') * 4)];
  s.l.push(c); if (s.l.length > 24) s.l.splice(s.l.findIndex(q => /모름|풀림|드러남/.test(q.st)) < 0 ? 0 : s.l.findIndex(q => /모름|풀림|드러남/.test(q.st)), 1); return c;
};
const eye = (P, n, o) => { const e = P._eye9; return e && e.n === n ? e.w : K.eyes(P, n, o || {}).w; };
// 남모르게 끝난 일인가. 비무대와 진 앞, 사람 많은 저자에서 벤 것은 숨은 일이 아니다. P._tr9는 방금 답한 것을 뒤의 셈이 다시 쓰는 칸이다
T.dark = (P, n, o = {}, bury) => { if (!P.walks) return false; const l = P._tr9; if (l && l.n === n && l.mo === now(P)) return l.d; const d = !(o.battle || o.spar) && !o.fated && (bury || eye(P, n, o) <= 0); P._tr9 = { n, mo: now(P), d }; return d; };
const make = (P, n, o, ctx) => T.of(P, n) || T.note(P, { n: n.name, ref: n, nid: n.id, fid: n.fid, near: near(P, n), hard: (n.realm || 0) >= (P.realm || 0), saw: !!ctx.tried, hid: !!(ctx.secret || ctx.bury), realm: n.realm || 0 });
T.hold = (P, h) => {
  if (!P.walks || !/^(복수|피값|사문의 추격)$/.test(h.k) || !/벤 일$/.test(h.why || '')) return false; const l = P._tr9, n = h.k === '사문의 추격' ? l && l.n : h.n; if (!n || !T.dark(P, n)) return false;
  if (!T.sought(P, n)) return true; const c = make(P, n, {}, {}); (c.hook = c.hook || []).push(h); return true; };
// ---------- 끝낸 자리에서 ----------
const HINT = (P, c) => [c.c.본 && `${c.wit} 하나가 멀리서 이쪽을 보다가 달아나기 시작했다.`, c.c.자국 && `상처에 내가 쓰는 무공의 자국이 그대로 남아 있다. 아는 사람이 보면 알아볼 것이다.`, c.c.떨굼 && `겨루는 동안 옷에서 무언가 떨어져 나갔다. ${c.thing}, 그것이 보이지 않는다.`, c.c.함께 && `나와 ${L.josa(c.n, '이가')} 사이가 나빴던 것을 아는 사람이 있다.`].filter(Boolean).join(' ');
T.killed = function* (P, n, o = {}, ctx) {
  ctx = ctx || {}; if (!P.walks || !P.alive || !T.dark(P, n, o, ctx.bury || ctx.secret) || !T.sought(P, n)) return null;
  const c = make(P, n, o, ctx); if (ctx.bury || ctx.secret) c.hid = 1; const hint = HINT(P, c); if (c.asked || P.auto) return c; c.asked = 1; if (!hint) { say(P, '둘레를 한 바퀴 돌아보았다. 본 사람도, 남긴 것도 없었다.'); return c; }
  const W = [];
  if (c.c.본) W.push(['달아나는 사람을 쫓아가 붙잡는다', () => { const g = I().check(P, '순발', 50, (P.realm || 0) * 6).ok; if (!g) return say(P, `갈대밭까지 쫓았지만 놓쳤다. ${c.wit}의 짚신 한 짝만 길에 남아 있었다. 그 사람은 내 얼굴을 보았다.`); c.got = 1; }]);
  if (!c.hid) W.push(['땅을 파고 시신을 묻는다', () => { c.hid = 1; say(P, '맨땅을 파는 데 한참이 걸렸다. 흙을 덮고 그 위에 마른 잎을 쓸어 놓았다.'); }]); else W.push(['흙을 더 덮고 큰 돌을 굴려다 놓는다', () => { c.deep = 1; say(P, '돌을 굴려 오는 동안 손바닥이 다 까졌다. 비가 와도 흙이 쓸려 나가지는 않을 것이다.'); }]);
  if (c.c.자국) W.push(['상처를 다른 무기로 그은 것처럼 고쳐 놓는다', () => { if (I().check(P, '지략', 48).ok) { delete c.c.자국; say(P, '도끼로 찍힌 것처럼 상처를 넓혔다. 이제 누가 보아도 어느 무공인지 말할 수 없을 것이다.'); } else say(P, '상처를 넓혀 보았지만 처음 그은 자리가 더 또렷해 보였다. 손을 대지 않는 편이 나았다.'); }]);
  if (c.c.떨굼) W.push([`풀숲을 뒤져 ${L.josa(c.thing, '을를')} 찾는다`, () => { if (I().check(P, '수읽기', 45).ok) { delete c.c.떨굼; say(P, `해가 다 기울 무렵 ${L.josa(c.thing, '을를')} 찾았다. 피가 묻어 있어 흙으로 닦았다.`); } else say(P, `한참을 뒤졌지만 ${L.josa(c.thing, '은는')} 나오지 않았다. 더 머물 수 없었다.`); }]);
  W.push(['전대를 거두어 도적이 한 짓처럼 꾸민다', () => { c.fake = 1; delete c.c.함께; P.wealth += 5 + 5 * (n.realm || 0); say(P, '전대를 거두고 봇짐을 풀어 길에 흩어 놓았다. 지나가는 사람은 도적을 만났다고 여길 것이다.'); }]);
  W.push(['그대로 두고 자리를 뜬다', () => say(P, '돌아보지 않고 걸었다. 냇물에서 손을 씻었다.')]);
  W.push(['관아에 가서 내가 한 일이라고 말한다', () => { c.st = '드러남'; c.own = 1; I().addFame(P, 12 + 6 * (n.realm || 0), 'infamy'); say(P, '포두는 까닭을 끝까지 듣고 적었다. 서로 칼을 뽑은 일이라 옥에 가두지는 않았지만, 내 이름은 장부에 남았다.'); free(P, c); }]);
  if (W.length % 2) W.splice(W.length - 3, 1);
  const k = yield { ask: '끝낸 자리', noVar: true, major: true, text: `${L.josa(c.n, '은는')} 숨을 쉬지 않는다. ${c.c.본 ? '' : '주위에는 나밖에 없다. '}${hint} 어떻게 하고 떠날까.`, options: W.map(w => [w[0], '']) };
  const w = W[k] || W[W.length - 1]; I().say(P, `▸ ${w[0]}`, 'pick', P.month); w[1](); if (c.got) { c.got = 0; yield* T.hush(P, c); } return c;
};
const say = (P, t, cls = 'act') => { I().say(P, t, cls, P.month); }, J = (w, p) => L.josa(w, p);
// 붙잡은 목격자. 죽이거나, 겁을 주거나, 돈을 주거나, 놓아주거나. 고른 만큼만 막힌다
T.hush = function* (P, c) {
  const W = [['여기서 죽여 입을 막는다', () => { delete c.c.본; P.align = Math.max(-100, (P.align || 0) - 15); P.kills = (P.kills || 0) + 1; T.note(P, { n: c.wit, hid: c.hid, c: H(c.id + '둘째') < .25 ? { 함께: 1 } : {} }); say(P, `${J(c.wit, '은는')} 아무것도 못 봤다고 되풀이했다. 그 말을 끝까지 듣지 않았다. 돌아가는 길에 그 사람이 지고 있던 짐이 길가에 놓여 있었다.`, 'ng'); }],
    ['오늘 본 것을 말하면 집으로 찾아가겠다고 겁을 준다', () => { P.align = Math.max(-100, (P.align || 0) - 4); if (I().check(P, '풍모', 45, (P.realm || 0) * 5).ok) { delete c.c.본; say(P, `${J(c.wit, '은는')} 고개를 끄덕이다가 주저앉았다. 그 뒤로 그 길에는 다시 나타나지 않았다고 한다.`); } else { c.late = 6; say(P, `${J(c.wit, '은는')} 알았다고 했다. 그러나 돌아서서 뛰는 걸음이 관아 쪽이었다.`); } }],
    ['은자를 쥐여 주고 못 본 것으로 해 달라고 한다', () => { const g = Math.min(P.wealth, 20); P.wealth -= g; if (g >= 10) { c.late = 24; c.paid = 1; say(P, `${J(c.wit, '은는')} 은자를 받아 품에 넣었다. 다 쓰고 나면 또 찾아올 얼굴이었다.`); } else say(P, `가진 것이 얼마 없었다. ${J(c.wit, '은는')} 동전을 내려다보고는 손을 뿌리치고 달아났다.`); }],
    ['까닭을 다 말하고 보내 준다', () => { P.align = Math.min(100, (P.align || 0) + 2); if (I().check(P, '풍모', 50).ok) { delete c.c.본; say(P, `${J(c.wit, '은는')} 한참 듣더니, 자신도 그런 일을 당하면 그랬을 것이라고 했다. 끝내 아무에게도 말하지 않았다.`); } else say(P, `${J(c.wit, '은는')} 듣는 둥 마는 둥 뒷걸음질만 쳤다. 길이 보이자 그대로 달아났다.`); }]];
  const k = yield { ask: '본 사람', noVar: true, major: true, text: `${J(c.wit, '을를')} 붙잡았다. "아무 말도 안 하겠습니다. 집에 아이가 있습니다." 온몸을 떨고 있다. 이 사람을 어떻게 할까.`, options: W.map(w => [w[0], '']) }, w = W[k] || W[3]; I().say(P, `▸ ${w[0]}`, 'pick', P.month); w[1]();
};
// ---------- 단서가 나에게 닿는가 ----------
// 자국은 내 솜씨가 알려져 있거나, 그 무공이 우리 문파의 것일 때만 나를 가리킨다. 이름 없는 사람의 칼자국은 누구의 것인지 모른다
const marked = P => (P.fame || 0) + (P.infamy || 0) >= 8000 || K.rare(P) && K.world(P).k === '앎' || !!P.member;
T.leads = (P, c) => { const m = now(P) - c.mo, o = []; if (c.c.본 && m >= (c.late || 1) && !(L.AIR && !c.st9 && L.AIR.mute(P, c.at, c.id)) /* 본 사람이 끝내 입을 열지 않는 고을이 있다(v4/air.js) */) o.push('본'); if (!/묻힘/.test(c.st)) { if (c.c.떨굼) o.push('떨굼'); if (c.c.자국 && marked(P)) o.push('자국'); if (c.c.함께) o.push('함께'); } return o; };
const where = c => (I().placeName ? I().placeName(c.at) : ((G.PLACES2 || {})[c.at] || {}).n) || '그 고을';
T.month = P => {
  if (!P.walks || !P.alive || !P.tr9) return; const t = now(P);
  for (const c of S(P).l) {
    if (/드러남|풀림/.test(c.st) || t - c.mo > 180) continue; const m = t - c.mo, here = P.place === c.at && !P.jail && !P.captivity && !P.road;
    if (c.st === '묻힘' && m >= 1 && (!c.hid || H(`${c.id}|${t}`) < (c.deep ? .0015 : .007))) { c.st = '찾음'; c.found = t; if (here) say(P, c.hid ? `큰비에 흙이 쓸려 내려가 시신 하나가 드러났다고 한다. ${c.n ? `${J(c.n, '이가')} 맞다는 말이 돌았다.` : '누구인지는 아직 모른다고 한다.'}` : `${c.n ? `${c.n}의 시신이` : '시신 하나가'} 발견되었다는 말이 돌았다. ${c.fake ? '전대가 없어져 도적의 짓이라고들 한다.' : '관아에서 사람이 나와 둘레를 살폈다고 한다.'}`, 'rumor'); continue; }
    const l = T.leads(P, c); if (l.length && !/의심/.test(c.st)) { c.st = '의심'; c.sus = t; c.by = l[0]; c.try = c.try || 0; continue; }
    if (c.st === '의심') { if (!l.length) c.st = '찾음'; else if (t - c.sus > 30) T.expose(P, c, l[0]); /* 물으러 온 사람을 끝내 만나지 않으면 그쪽에서 마음대로 맺는다 */ continue; }
    if (c.st === '찾음' && t - c.found >= 3) { const w = H(c.id + '누명') < .3 && c.n; c.st = w ? '누명' : '모름'; c.wrong = w ? t : 0; if (here) say(P, w ? `${J(c.n, '을를')} 죽인 사람이 잡혔다고 한다. 내가 모르는 사람이다.` : `${c.n ? `${J(c.n, '을를')} 죽인 사람은` : '그 시신의 일은'} 끝내 밝혀지지 않았다. 관아에서도 더 알아볼 것이 없다며 장부를 덮었다고 한다.`, 'rumor'); }
  }
};
const free = (P, c) => { for (const h of c.hook || []) { h.due = Math.max(h.due || 0, P.year + 1); I().addHook(P, Object.assign(h, { told: 1 })); } c.hook = null; if (c.fid && I().repAdd) I().repAdd(P, c.fid, -30); };
const HOW = { 본: c => `그날 나를 본 ${J(c.wit || '사람', '이가')} 관아에 가서 말했다.`, 자국: c => `시신에 남은 ${c.art ? `「${c.art}」` : '내 무공'}의 자국을 알아본 사람이 있었다.`, 떨굼: c => `시신 곁에서 나온 ${J(c.thing || '물건', '이가')} 내 것이라는 말이 나왔다.`, 함께: c => `${c.n ? J(c.n, '과와') : '그 사람과'} 나 사이의 일을 아는 사람이 관아에 가서 말했다.` };
T.expose = (P, c, k) => {
  if (c.st === '드러남') return; c.st = '드러남'; c.how = k; I().addFame(P, 40 + 25 * (c.realm || 0), 'infamy'); P.wanted = Math.max(P.wanted || 0, P.year + 3); (P.crimes || (P.crimes = [])).push({ y: P.year, n: c.n ? `${J(c.n, '을를')} 죽인 일` : '사람을 죽인 일' });
  say(P, `${HOW[k] ? HOW[k](c) : '내가 한 일이라고 스스로 말했다.'} 고을 어귀에 내 얼굴을 그린 방이 붙었다.`, 'big'); free(P, c); if (P.member) L.ruleBreak(P, '살생', '숨긴 일이 드러났다', { hid: true });
};
// 악행이 돌아오는 해(engine/life.js sinYear). 청부로 벤 일은 자국이 남았을 때만 제자가 찾아온다
T.sin = (P, x) => { if (x.k !== 'hit') return true; if (x.clue == null) x.clue = mine(P) && H(`${P.seed}|${x.y}|청부`) < .5 ? 1 : 0; return !!x.clue; };
// 장면이 묻는 것(v4/scenes/trace.js)
T.ask = P => S(P).l.find(c => c.st === '의심' && c.at === P.place && now(P) - c.sus >= 1); T.wrong = P => S(P).l.find(c => c.st === '누명' && c.at === P.place && now(P) - c.wrong < 10 && !c.met);
})(typeof window !== 'undefined' ? window : globalThis);
