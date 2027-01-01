// 드러난 강함(2026-12-31 사용자: 다섯 살에 절정이라도 본 사람이 있어야 믿는 사람이 생긴다. 너무 어린 나이라 안 믿는 사람도 많다. 뒤에서 조용히 해치우거나 일부러 티를 안 낼 수도 있다.
// 상대가 월등히 강하거나 기감이 좋아 알아보는 것과, 세상에 알려지는 것은 별개다). 설계: docs/design/systems/known.md. v4만 읽는다(P.walks)
//  실제 경지는 P.realm 그대로다. 여기서는 남이 아는 경지를 따로 센다. 숫자는 화면에 내지 않는다. 엔진의 난수를 쓰지 않는다
//  P.seen4 = { l: [{ r 보인 경지, w 본 눈, at 고을, fid 문파 안에서만, by 맞선 사람, mo, k 무슨 자리 }], mask 감추는 중, st 마지막으로 들린 소문의 꼴 }
//  n.saw9 = { r, mo }  그 사람이 제 눈으로 본 내 솜씨. n.mum9 = 1  말하지 않기로 한 사람
//  K.view(P, n)  이 사람이 아는 내 경지 → { r, how: 봄 · 느낌 · 들음 · 못믿음 · 모름, say 소문 속 경지 }
//  K.world(P)    이 고을에 퍼진 꼴 → { k: 모름 · 헛소문 · 반반 · 앎, r }
(function (G) {
'use strict';
const L = G.LIFE; if (!L || !L.RP) return;
const K = L.KNOWN = {}, I = () => L._in, now = P => P.year * 12 + (P.month || 1), cl = (x, a, b) => Math.max(a, Math.min(b, x));
const hash = s => { let x = 7; for (const c of String(s)) x = (x * 31 + c.charCodeAt(0)) >>> 0; x ^= x >>> 15; x = Math.imul(x, 0x2c1b3c6d) >>> 0; return ((x ^ x >>> 13) >>> 0) % 10000 / 10000; };
const S = K.S = P => P.seen4 || (P.seen4 = { l: [], mask: false, st: '모름' }), has = (n, ...r) => (n.rels || []).some(x => r.includes(x)), pl = id => (G.PLACES2 || {})[id] || {};
// 그 나이에 재주 있는 사람이 닿는 경지. 이보다 높으면 남들이 놀란다
K.usual = a => a < 9 ? 0 : a < 14 ? 1 : a < 20 ? 2 : a < 27 ? 3 : a < 36 ? 4 : a < 50 ? 5 : 6;
K.rare = P => (P.realm || 0) > K.usual(P.age);
// 그 경지라고 해도 고개를 끄덕일 나이. 어릴수록 안 믿는다. 본 눈이 많을수록 믿는다
const FIT = [0, 9, 14, 20, 27, 36, 46, 60, 80];
K.trust = (P, r, w) => 1 - cl((FIT[cl(r, 0, 8)] - P.age) / (FIT[cl(r, 0, 8)] * .7 || 1), 0, 1) * .95 * Math.exp(-w * .3);
// 소문이 거기까지 갔는가(docs/rules/news.md H2). 문파 안의 일은 문파 안에서 먼저 돈다
const reach = (P, e, at, fid) => { const d = now(P) - e.mo; if (e.fid && fid === e.fid) return true; if (e.fid && d < 6) return false; if (!e.w) return false; if (at === e.at) return true; if (pl(at).r && pl(at).r === pl(e.at).r) return d >= 3 && e.w >= .7; return d >= 9 && e.w >= 2.5; };
const heard = (P, at, fid, over) => { const l = S(P).l.filter(e => e.r > over && reach(P, e, at, fid)); if (!l.length) return null; const r = Math.max(...l.map(e => e.r)); return { r, w: l.filter(e => e.r === r).reduce((a, e) => a + e.w, 0) }; };
const LIVE = ['스승', '사부', '아버지', '어머니', '배우자', '의부', '의모'];
K.view = (P, n) => {
  const me = P.realm || 0; if (!P.walks || !n) return { r: me, how: '봄' }; const s = S(P), saw = n.saw9 ? Math.min(n.saw9.r, me) : -1, nr = n.realm || 0;
  if (saw >= me) return { r: me, how: '봄' }; if (!s.mask && has(n, ...LIVE)) return { r: me, how: '봄' }; // 한집에서 보는 사람. 감추기로 했으면 이 사람도 모른다
  if (me >= 1 && (nr >= me + 2 || nr >= me && nr >= 2 && !s.mask && hash(`${n.id || n.name}|기감`) < .3)) return { r: me, how: '느낌' }; // 월등히 강하거나 기감이 좋은 사람. 그 사람만 안다
  const h = heard(P, n.home || P.place, n.fid, Math.max(saw, K.usual(P.age))); if (h) { const r = Math.min(h.r, me); if (hash(`${P.seed}|${n.id || n.name}|${h.r}`) < K.trust(P, h.r, h.w)) return { r, how: '들음', say: r }; return { r: Math.max(saw, Math.min(me, K.usual(P.age))), how: '못믿음', say: r }; }
  return saw >= 0 ? { r: saw, how: '봄' } : { r: Math.min(me, K.usual(P.age)), how: '모름' };
};
K.world = P => { if (!P.walks) return { k: '앎', r: P.realm }; const h = heard(P, P.place, P.member && P.member.fid, K.usual(P.age)); if (!h) return { k: '모름', r: Math.min(P.realm || 0, K.usual(P.age)) }; const t = K.trust(P, h.r, h.w); return { k: t < .45 ? '헛소문' : t < .8 ? '반반' : '앎', r: h.r }; };
K.masked = P => !!(P.walks && S(P).mask);
// ---------- 누가 보고 있나 ----------
const BIG = /대회|비무대|용봉|지회|일기토|진 앞|결승|예선|선발/, DARK = /밤|새벽|숲|산길|고개|외딴|뒷산|동굴|벼랑|갈대|몰래|복면|아무도 없/, OPEN = /장터|저자|객잔|나루|주막|거리|잔치|연무장|구경/;
const eyes = K.eyes = (P, n, o) => {
  const t = `${o.title || ''} ${P.card && P.card.title || ''}`, near = t + ' ' + ((P.card && P.card.lines) || []).slice(-3).map(x => x.t).join(' ');
  if (o.battle || BIG.test(t)) return { w: 3, k: '큰 판' };
  if (o.spar) { if (has(n, ...LIVE)) return { w: 0, k: '스승 앞' }; if (P.member && n.fid && n.fid === P.member.fid) return { w: 1, fid: n.fid, k: '연무장' }; return { w: OPEN.test(near) ? 1 : .5, k: '비무' }; }
  if (DARK.test(near) || P.road) return { w: 0, k: '외진 곳' }; return ['성', '진'].includes(pl(P.place).t) || OPEN.test(near) ? { w: 1, k: '저자' } : { w: 0, k: '외진 곳' };
};
// ---------- 겨루기 앞 ---------- engine/life.js fight가 부른다. 남이 모르는 솜씨를 여럿 앞에서 꺼낼 때만 묻는다
K.before = function* (P, n, o) {
  if (!P.walks || o.quiet || !n || n.beast) return; if (o.noScene && P._eye9 && P._eye9.n === n) return;
  const e = P._eye9 = Object.assign(eyes(P, n, o), { n, how: '다' }), v = K.view(P, n), s = S(P);
  if (n.realm >= 1 && v.r <= P.realm - 2 && !/봄|느낌/.test(v.how)) { o.pMul = (o.pMul || 1) * 1.1; I().say(P, P.age < 15 ? '상대는 내 키부터 보았다. 자세도 제대로 잡지 않았다.' : '상대는 내 나이를 보고 칼을 반쯤만 뽑았다.', 'act'); }
  if (P.auto || !K.rare(P) || (n.realm || 0) > P.realm || !e.w || o.lethal && e.w < 3) return; const w = K.world(P); if (w.k === '앎' && w.r >= P.realm && !s.mask || e.w < 3 && now(P) - (s.asked || -99) < 4) return; s.asked = now(P);
  const c = yield { ask: '구경하는 사람들 앞에서', who: n, noVar: true, text: `${e.w >= 3 ? '둘러선 사람이 많다.' : e.fid ? '동문 몇이 하던 일을 멈추고 이쪽을 보고 있다.' : '지나던 사람 몇이 걸음을 멈추었다.'} ${s.mask ? '그동안 감춰 온 솜씨를 여기서 쓰면 모두가 보게 된다.' : '내 솜씨가 어느 정도인지 아는 사람은 여기에 없다.'} 얼마나 보일까.`,
    options: [['익힌 것을 숨기지 않고 다 쓴다', ''], ['힘을 반만 써서 또래만큼 하는 척한다', ''], ['비긴 것처럼 보이게 끝낸다', ''], ['시작하자마자 한 수로 끝낸다', '']] };
  e.how = ['다', '반', '비김', '한수'][c] || '다'; s.mask = c === 1 || c === 2; o.pMul = (o.pMul || 1) * [1, .9, .85, 1.05][c];
};
// ---------- 겨룬 뒤 ----------
K.see = (P, n, r) => { if (n && (!n.saw9 || n.saw9.r < r)) n.saw9 = { r, mo: now(P) }; };
K.show = (P, r, w, k, o) => { const l = S(P).l; l.push(Object.assign({ r, w, at: P.place, k, mo: now(P) }, o)); if (l.length > 30) l.splice(0, l.length - 30); };
const after0 = L.RP.afterFight; L.RP.afterFight = function (P, n, win, stage, o = {}) {
  const e = P._eye9; if (P.walks && e && e.n === n && n && !n.beast && !o.quiet) {
    const me = P.realm || 0, nr = n.realm || 0, mean = Math.min(me, K.usual(P.age)); let r = e.how === '한수' && win ? me : !win ? Math.min(me, nr) : nr >= me - 1 ? me : nr + 1; if (e.how === '반') r = Math.min(r, Math.max(mean, nr)); if (e.how === '비김') r = Math.min(r, mean);
    const live = n.alive !== false; if (live) K.see(P, n, r); for (const m of L.SITU.mates(P)) K.see(P, m, r); if (e.fid) for (const b of P.bonds || []) if (b.fid === e.fid && b.alive !== false && hash(`${b.id}|${now(P)}`) < .4) K.see(P, b, r);
    const w = e.w * (e.how === '한수' ? 1.5 : 1) + (live && !has(n, ...LIVE) && !(o.spar && (n.bond || 0) >= 40) ? .3 : 0); if (w && r > 0) K.show(P, r, w, e.k, { fid: e.fid, by: live ? n.id : null });
    if (e.how === '한수' && win && live) n.bond = (n.bond || 0) - 4;
    if (win && e.how === '반') I().say(P, '이기고도 숨이 찬 척 허리를 짚었다. 구경하던 사람들은 아슬아슬했다고 떠들며 흩어졌다.', 'act'); else if (win && e.how === '비김') I().say(P, '마지막에 일부러 발을 헛디뎠다. 비긴 것으로 하자는 말이 나왔고, 나는 그러자고 했다.', 'act'); else if (win && e.how === '한수') I().say(P, '한 수였다. 무슨 일이 있었는지 못 본 사람이 옆 사람에게 물었다. 옆 사람도 대답을 못 했다.', 'act');
  }
  if (P.walks && e && e.n === n && n && !n.beast && !o.quiet && G.V4 && G.V4.react && !o.battle) G.V4.react.after(P, { w: o.title && BIG.test(o.title) ? 0 : e.w, lethal: !!o.lethal, dead: n.alive === false }); // 둘레 사람들이 몰려오거나 흩어진다
  if (e) P._eye9 = null; return after0.apply(this, arguments);
};
// 본 사람이 없는 싸움은 이름이 되지 않는다. 너무 어려서 안 믿는 만큼도 깎인다(engine/life.js addFame)
K.fame = (P, key) => { const e = P.walks && P._eye9; if (!e) return 1; const a = e.w <= 0 ? .2 : e.w < 1 ? .6 : 1; return key === 'infamy' ? (e.w <= 0 && L.TRACE ? 0 /* 아무도 모르는 일은 악명이 되지 않는다(v4/trace.js) */ : Math.max(.35, a)) : a * ({ 반: .5, 비김: .2, 한수: 1.2 }[e.how] || 1) * (.4 + .6 * K.trust(P, P.realm || 0, e.w)); };
// ---------- 달마다 도는 소문 ----------
// 경지 이름을 입에 올리지 않는다. 본 사람은 본 일을 말한다(2026-12-31 사용자: 「검에 기를 피워내는 걸 보았다」). 모습은 docs/design/systems/v2-realms.md를 따른다(일류 날에 기가 서림, 절정 기를 떼어 날림, 초절정 강기)
// 앞은 무공을 아는 사람의 말, 뒤는 모르는 사람이 본 대로 옮기는 말
const DEED = { 날: [null, ['칼 든 어른을 한 번에 물러서게 했다'], ['무사 셋을 혼자 물리쳤다'], ['{날}에 기를 피워 올렸다', '칼날에서 푸른 빛을 냈다'], ['{날기} 날려 열 걸음 밖의 나무를 베었다', '칼이 닿지도 않은 나무를 베었다'], ['{날}에 강기를 둘러 쇠를 끊었다', '쇠방패를 두부처럼 잘랐다'], ['강기를 두르고도 숨 한 번 고르지 않았다', '한칼에 바위를 갈랐다'], ['손도 대지 않고 {날:을를} 움직였다', '칼이 혼자 날아다니게 했다']],
  손: [null, ['맨손으로 어른 장정을 넘어뜨렸다'], ['맨손으로 무사 셋을 물리쳤다'], ['주먹에 기를 실어 돌을 깼다', '맨주먹으로 돌을 깼다'], ['장풍으로 다섯 걸음 밖의 문짝을 부쉈다', '손도 안 댄 문짝을 부쉈다'], ['손에 강기를 둘러 쇠를 우그러뜨렸다', '맨손으로 쇠를 우그러뜨렸다'], ['강기를 두른 손으로 칼을 모두 부러뜨렸다', '맨손으로 칼을 다 부러뜨렸다'], ['눈길만으로 사람을 주저앉혔다']] };
const EDGE = P => { const l = (P.arts || []).filter(a => a.def && /^(검|도|창|권|장|각|조|지|금나)/.test(a.def.k || '')).sort((a, b) => (b.lv || 0) - (a.lv || 0))[0]; return l && /^(검|도|창)/.test(l.def.k) ? l.def.k[0] : ''; };
K.deed = (P, r, lay) => { const e = EDGE(P), d = DEED[e ? '날' : '손'][Math.max(1, Math.min(7, r))], t = lay && d[1] || d[0]; return t.replace(/\{날:을를\}/, e === '도' ? '도를' : e + '을').replace(/\{날기\}/, e === '창' ? '창끝의 기를' : e + '기를').replace(/\{날\}/, e); };
const WHO = P => P.age < 13 ? '이 고을의 어린아이 하나가' : P.age < 20 ? '아직 스물도 안 된 사람이' : '젊은 사람 하나가', that = t => t.replace(/다$/, '다는');
K.month = P => { if (!P.walks || !P.alive) return; const s = S(P), l = s.l; for (let i = l.length - 1; i >= 0; i--) if (now(P) - l[i].mo > (l[i].w >= 2.5 ? 120 : 36)) l.splice(i, 1); /* 작은 일은 세 해면 잊힌다(H7) */ if (P.jail || P.captivity || P.road || !K.rare(P)) return; const w = K.world(P), k = w.k + w.r; if (k === s.st || w.r < 1) { s.st = k; return; } const was = s.st; s.st = k; if (w.k === '모름' || now(P) - (s.told || -99) < 6) return; s.told = now(P); const a = `${WHO(P)} ${that(K.deed(P, w.r))}`;
  I().say(P, w.k === '헛소문' ? `객잔에서 칼 찬 사람 둘이 웃고 있었다. ${a} 말을 들었느냐고 했다. 둘 다 믿지 않았다. 그것이 나라는 것은 모르는 눈치였다.` : w.k === '반반' ? `${a} 말이 돈다. 객잔에 모인 무인들이 본 사람이 있다는 쪽과 부풀린 말이라는 쪽으로 갈려 다투었다고 한다.` : `이제 이 고을 무인 가운데 내 솜씨를 의심하는 사람은 드물다. ${/헛소문|반반/.test(was) ? '전에 웃어넘기던 사람도 길에서 만나면 먼저 비켜선다.' : '본 사람이 여럿이라 말이 빨리 퍼졌다.'}`, 'rumor', P.month); };
// ---------- 입막음 ---------- 본 사람에게 말하지 말아 달라고 한다
K.canHush = (P, n) => !!(P.walks && n && n.saw9 && !n.mum9 && K.rare(P) && n.saw9.r > K.usual(P.age) && K.world(P).k !== '앎' && !has(n, ...LIVE));
K.hush = (P, n) => { const ok = (n.bond || 0) >= 15 || hash(`${n.id}|입`) < .3; if (ok) { n.mum9 = 1; for (const e of S(P).l) if (e.by === n.id) e.w = Math.max(0, e.w - .3); } else n.bond = (n.bond || 0) - 1; return ok; };
// ---------- 조건 이름 ----------
const C = L.SITU && L.SITU.COND; if (C) Object.assign(C, { 안믿음: P => !!P.walks && K.rare(P) && /헛소문|반반/.test(K.world(P).k), 솜씨알려짐: P => !!P.walks && K.rare(P) && K.world(P).k === '앎', 솜씨숨김: P => K.masked(P) && K.rare(P), 상대가모름: (P, n) => !!P.walks && !!n && (P.realm || 0) >= 2 && K.view(P, n).r <= P.realm - 2 });
})(typeof window !== 'undefined' ? window : globalThis);
