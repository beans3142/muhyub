// 성격대로 지나가는 일(2026-12-27 사용자: 짧거나 의미 없는 사건 30%쯤은 내 성정, 성격, 특성에 따라 자동으로 고르고 결과만 얻는다).
// 설계와 목록 고른 기준은 docs/design/systems/self-act.md, 글은 data/auto/*.js(G.AUTO_EV), 보여 주는 곳은 engine/events/monthlog.js.
//  - 표에 적힌 사건만 묻지 않는다. 사건은 예전 그대로 벌어진다. 판정, 값, 사람의 기억, 뒷일이 모두 엔진의 것이고 여기서는 고르기와 한 줄만 맡는다
//  - 고르기: 선택지마다 적어 둔 성격(o.p)에 내 성향(P.bent), 특성, 형편을 곱해 가장 나다운 것을 고른다. 난수를 쓰지 않는다: 같은 씨앗이면 같고, 이어하기로 바뀌지 않는다
//  - 선택지에 r: 1이 붙은 길(크게 다칠 수 있다, 원수나 스승이 생긴다, 특성이 붙는다, 큰돈이 나간다)이 뽑히면 묻는다
//  - 목숨, 싸움, 혼인과 정인, 소속이 걸리면 표에 있어도 묻는다(SELF.may). 이어진 물음에 싸움이 끼면 그 자리에서 화면을 세우고 앞일을 함께 보여 준다
(function (G) {
'use strict';
const LIFE = G.LIFE; if (!LIFE) return;
const A = G.AUTO_EV = G.AUTO_EV || {}, S = LIFE.SELF = {}, I = () => LIFE._in;
const plain = s => String(s == null ? '' : s).replace(/<[^>]+>/g, '').replace(/[\u2060\u2063]/g, '').replace(/^\([^)]*\)\s*/, '').trim(), lab = o => plain(Array.isArray(o) ? o[0] : o && (o.t || o.n) || o);
const hash = s => { let x = 7; for (const ch of String(s)) x = (x * 31 + ch.charCodeAt(0)) >>> 0; return x; };
const has = (P, re) => (P.traits || []).some(t => re.test(t.n));

// ---------- 나는 어떤 사람인가 ----------
// 성격 여덟은 engine/bent.js의 값(타고난 성정에서 시작해 고른 길로 굳는다)을 그대로 쓴다. 나머지는 특성과 지금 형편이다
//  정 다정하다 · 냉 차갑게 따진다 · 꾀 셈이 빠르다 · 불 성미가 급하다 · 오 자존심이 세다 · 겁 조심스럽다 · 믿 가르침을 따른다 · 끈 끈질기다
//  넉 사람과 잘 어울린다 · 낯 낯을 가린다 · 밝 눈이 밝다 · 정파 / 사파 마음이 기운 쪽 · 부 넉넉하다 · 빈 주머니가 비었다 · 다 몸이 성치 않다 · 의 의술을 안다 · 힘 힘이 좋다 · 무 수련이 먼저다
S.KEYS = ['정', '냉', '꾀', '불', '오', '겁', '믿', '끈', '넉', '낯', '밝', '정파', '사파', '부', '빈', '다', '의', '힘', '무'];
const BENT = { 정: 'loyal', 냉: 'cold', 꾀: 'sly', 불: 'hot', 오: 'proud', 겁: 'timid', 믿: 'zeal', 끈: 'grudge' };
S.me = function (P) {
  const m = {}, b = LIFE.BENT ? LIFE.BENT.of(P).v : {}, band = LIFE.BENT ? LIFE.BENT.band(P) : '중';
  for (const k in BENT) m[k] = Math.min(2, (b[BENT[k]] || 0) / 40);
  if (has(P, /넉살|쾌활|잘 웃|능청|입담|말재주|친화|수다/)) m.넉 = 1; if (has(P, /낯가림|낯을 가림|과묵|사귐이 느림|무뚝뚝/)) m.낯 = 1;
  if (has(P, /꼼꼼|눈치|신중|의심의 눈|관찰|눈썰미/)) m.밝 = 1; if (has(P, /신중/)) m.겁 = Math.min(2, m.겁 + 0.5);
  if (band === '정') m.정파 = 1; if (band === '사' || band === '마') m.사파 = 1;
  const w = P.wealth || 0; if (w >= 60) m.부 = 1; else if (w < 5) m.빈 = 1; if ((P.hurt || 0) >= 1) m.다 = (P.hurt >= 2 ? 1.6 : 0.8);
  if (Math.max((P.skill && P.skill.doctor) || 0, (P.skill && P.skill.herb) || 0) >= 100) m.의 = 1;
  if (has(P, /장대한 체구|철골|무골|패왕지체|힘이 장사/)) m.힘 = 1; if (has(P, /수련|무공광|노력|근면|부지런/) || P.plan === '폐관') m.무 = 1;
  return m;
};
// 까닭 한마디. 고른 길에 가장 크게 실린 성격이 말한다. 뒤에 「…했다」가 이어진다
const WHY = {
  정: ['정이 많은 성격이라', '모른 척할 수가 없어서', '마음이 쓰여서'], 냉: ['냉정하게 따져 보고', '감정은 접어 두고', '차분히 생각한 끝에'], 꾀: ['셈이 빠른 편이라', '속셈이 있어서', '잠깐 머리를 굴린 끝에'],
  불: ['성미가 급해서', '참지 못하고', '성미를 못 이기고'], 오: ['자존심이 강해서', '지고 싶지 않아서', '얕보이기 싫어서'], 겁: ['조심스러운 성격이라', '일이 커지는 것이 싫어서', '조심하는 편이 낫겠다 싶어서'], 믿: ['배운 가르침대로', '정해진 법도를 따라'], 끈: ['한번 시작하면 끝을 보는 성격이라', '포기를 모르는 성격이라'],
  넉: ['넉살이 좋아서', '사람을 어려워하지 않는 성격이라'], 낯: ['낯을 가리는 편이라', '말수가 적은 편이라'], 밝: ['눈썰미가 좋아서', '어딘가 이상한 데가 보여서'], 정파: ['옳다고 여긴 대로'], 사파: ['내 방식대로'], 부: ['주머니에 여유가 있어서'], 빈: ['주머니가 비어서', '가진 돈이 없어서'], 다: ['몸이 성치 않아서'], 의: ['약과 침을 조금 알아서'], 힘: ['힘쓰는 일은 자신이 있어서'], 무: ['수련이 먼저라고 생각해서'],
};
S.WHY = WHY;

// ---------- 표에서 찾기 ----------
// 표의 열쇠: 새 장면 형식은 '사건/갈래', 그 밖의 물음은 'q:갈래 이름'
S.keyOf = q => q && q._ev ? q._ev : q && q.ask ? 'q:' + plain(q.fam || q.ask) : '';
S.of = q => A[S.keyOf(q)] || null;
const FIGHT = /정면으로 맞선다|정면으로 부딪친다|단숨에 파고든다|칼을 뽑아|벤다$|죽인다/;
const LOVE = ['배우자', '정인', '혼약', '마음에 둔 사람'];
S.may = function (P, q) {
  if (!q || !q.ask || q.input || q.notice || q.sys || q.fork || !Array.isArray(q.options) || q.options.length < 2) return null;
  const e = S.of(q); if (q.major && !(e && e.major)) return null; if (!e || q.step && q._ev) return null;
  const n = q.who || q.npc; if (n && n.name) { const r = n.rels || []; if (r.some(x => LOVE.includes(x)) && !e.love) return null; if (n.v2id && ((n.bond || 0) >= 20 || r.includes('원수'))) return null; }
  if (e.if && !e.if(P, q)) return null;
  return e;
};
// 화면에 선 길과 표의 길을 맞춘다. 새 형식은 길의 이름(id)으로, 나머지는 선택지 글로 찾는다
const idsOf = q => { const L = q.options.map(lab); if (!q._oid) return L.map(() => null); const own = q._oid; return L.map((l, i) => { const x = own.find(o => plain(o[1]) === l); return x ? x[0] : own.length === L.length ? own[i][0] : null; }); };
const optOf = (e, id, l) => { if (id && e.o[id]) return e.o[id]; for (const k in e.o) if (k[0] === '/' && new RegExp(k.slice(1)).test(l)) return e.o[k]; return null; };
const LITTLE = 0.45; // 성격이 말해 주는 것이 없을 때만 갈리게 하는 작은 흔들림(해, 사람, 사건마다 정해진 값)
S.score = (P, m, o, key) => { let s = o.b || 0, top = null; for (const k in o.p || {}) { const v = (m[k] || 0) * o.p[k]; s += v; if (v > 0 && (!top || v > top[1])) top = [k, v]; } return { s: s + (hash(`${P.name}|${P.born || 0}|${P.year}|${key}`) % 1000) / 1000 * LITTLE, top: top && top[1] >= 0.6 && o.p[top[0]] >= 2 ? top[0] : null }; };
S.pick = function (P, q, e) {
  const m = S.me(P), ids = idsOf(q), key = S.keyOf(q); let best = null;
  q.options.forEach((o, i) => { const l = lab(o), x = optOf(e, ids[i], l); if (!x || x.if && !x.if(P, q)) return; const r = S.score(P, m, x, key + '|' + (ids[i] || l)); if (!best || r.s > best.s) best = { i, o: x, id: ids[i], l, s: r.s, top: r.top }; });
  return best;
};
// 이어진 물음(같은 장면의 다음 갈래)과 표에 없는 길: 성향에 맞는 손을 고른다. 싸우거나 빼앗는 길은 고르지 않는다
const HAND = { 베풂: '정', 받아들임: '정', 말: '넉', 꾀: '꾀', 챙김: '꾀', 물러남: '겁', 윗선: '믿' };
S.next = function (P, q) {
  const m = S.me(P), B = LIFE.BENT; let best = null;
  q.options.forEach((o, i) => { const l = lab(o); if (FIGHT.test(l)) return; const h = B ? B.handOf({ t: l }) : null; if (h === '칼' || h === '모질게') return; const s = (h ? 0.3 + (m[HAND[h]] || 0) : 0.2) + (hash(`${P.name}|${P.year}|${l}`) % 1000) / 1000 * LITTLE; if (!best || s > best.s) best = { i, s, l }; });
  return best;
};

// ---------- 글 ----------
// s: 무슨 일이 있었나(까닭이 뒤에 붙는다). a: 내가 한 일(by: 사건의 결 ctx.mo마다 다른 a). m: 뒷날 상대가 떠올릴 이름. bad: 뜻대로 안 됐을 때의 a. z: 그래서 어떻게 됐나(없으면 바뀐 것만 적는다)
const J = (w, p) => I().J(w, p), PJ = { 이: '이가', 가: '이가', 은: '은는', 는: '은는', 을: '을를', 를: '을를', 과: '과와', 와: '과와' };
const fill = (P, t, L, ctx) => { if (typeof t === 'function') t = t(P, ctx); if (!t) return ''; const v = k => k === 'n' ? L.n : k === 'me' ? P.name : L[k]; return String(t).replace(/\{([a-zA-Z]+)(?:\|([가-힣]+))?\}/g, (_, k, p) => { const w = v(k); return w == null ? '\u0000' : p ? J(w, PJ[p] || p) : w; }); };
const good = t => !!t && !/[\u0000{}]|undefined|null|NaN/.test(t);
S.whyOf = function (P, k) { const l = WHY[k]; if (!l) return ''; const u = P.selfWhy || (P.selfWhy = {}), i = (u[k] = (u[k] == null ? hash(P.name + k) % l.length : u[k] + 1)) % l.length; return l[i]; };
S.line = function (P, run, ctx) {
  const { e, best, q } = run, o = best.o, n = q.who || q.npc || null, L = Object.assign({}, run.lab, { n: n && n.name ? n.name : '그 사람' });
  if (ctx && ctx.label) for (const k of Object.keys(ctx.label)) if (L[k] == null) L[k] = ctx.label[k];
  const bad = run.ok === false, by = ctx && o.by && o.by[ctx.mo], a = fill(P, by || (bad && o.bad ? o.bad : o.a), L, ctx), s = fill(P, o.s || e.s, L, ctx), z = bad || by ? '' : fill(P, o.z, L, ctx);
  if (!good(a) || s && !good(s)) return null;
  const say = o.why !== 0 && best.top && (P.selfL || []).filter(x => x === best.top).length < 1; // 까닭은 뚜렷할 때만, 같은 성격을 잇달아 대지 않는다
  const why = !say ? '' : typeof o.why === 'string' ? o.why : S.whyOf(P, best.top); P.selfL = (P.selfL || []).concat(say ? best.top : '').slice(-3);
  const again = s && P.selfN && P.selfN.k[run.key] ? '이번에도 ' : '';
  return [again + s, `${why ? why + ' ' : ''}${a}`, good(z) ? z : ''].filter(Boolean).join(' ');
};

// ---------- 고르고 지나간다 ----------
const snap = P => ({ f: P.fame || 0, i: P.infamy || 0, w: P.wealth || 0, h: P.hurt || 0, mr: P.merit || 0, al: P.align || 0, b: new Map((P.bonds || []).map(b => [b, { v: b.bond || 0, r: (b.rels || []).join(), a: b.alive !== false }])) });
const start = (P, q, e, best) => { const n = q.who || q.npc, L = {}; if (n && n.name) L.n = n.name; (q.people || []).forEach((x, i) => { if (x && x.name) L['p' + i] = x.name; }); return { key: S.keyOf(q), e, best, q, lab: L, at: snap(P), y: P.year, m: P.month || 1, ok: null, done: false, n: 0, card: P.log && P.log[P.log.length - 1], ln: P.log && P.log.length ? P.log[P.log.length - 1].lines.length : 0 }; };
// 장면이 끝난 바로 그 자리에서 engine/act.js가 부른다. 그 일로 바뀐 것만 정확히 센다
S.done = function (P, key, ctx) { const r = P._self; if (!r || r.done || r.key !== key) return; r.ok = ctx.ok0; settle(P, r, ctx); };
function settle(P, r, ctx) {
  r.done = true; if (!P.alive) return;
  // 기록에는 온 글이 그대로 남는다. 묻지 않고 지나간 일이라는 표시만 단다(화면의 요약이 같은 일을 두 번 싣지 않는다)
  const mark = (c, from) => { if (c) for (const l of c.lines.slice(from)) { l.self = 1; if (l.cls === 'pick' && !/성격대로|하찮은 일/.test(l.t)) l.t = `${l.t} <span class="selfmk">(${r.tri ? '하찮은 일' : '성격대로'})</span>`; } };
  const c1 = P.log && P.log[P.log.length - 1]; if (r.card === c1) mark(c1, r.ln); else { mark(r.card, r.ln); mark(c1, 0); }
  if (r.ok == null) { const ls = r.card === c1 ? (c1 ? c1.lines.slice(r.ln) : []) : [...(r.card ? r.card.lines.slice(r.ln) : []), ...(c1 ? c1.lines : [])], x = ls.find(l => l.cls === 'ok' || l.cls === 'ng'); if (x) r.ok = x.cls === 'ok'; } // 새 형식이 아닌 물음은 기록의 빛깔로 됐는지를 안다
  const t = r.tri ? LIFE.TRIFLE.line(P, r, r.card === c1 ? (c1 ? c1.lines.slice(r.ln) : []) : [...(r.card ? r.card.lines.slice(r.ln) : []), ...(c1 ? c1.lines : [])]) : S.line(P, r, ctx); r.ctx = !!ctx || !!r.tri; const b = snap(P), A0 = r.at, tl = S.tails(P, A0, b, r, t || '');
  const who = r.q.who && (P.bonds || []).includes(r.q.who) ? r.q.who : tl.who || null;
  if (who && who.name) { who.self = (who.self || []).concat({ y: P.year, k: r.key, o: r.best.id || r.best.l, d: tl.dv || 0, ok: r.ok !== false, m: r.best.o.m || '' }).slice(-6); } // 이 사람은 이 일을 기억한다. SELF.past로 읽는다
  (P.selfN = P.selfN || { n: 0, k: {} }).n++; P.selfN.k[r.key] = P.year;
  const row = [t || plain(r.best.l).replace(/^["“].*/, ''), ...tl.l].filter(Boolean); while (row.length > 1 && row.join(' ').length > 165) row.pop(); // 앞말이 길면 덧붙이는 말부터 뺀다. 한 줄이 화면에서 넘친다
  if (LIFE.ML) LIFE.ML.add(P, { y: r.y, m: r.m, k: r.e.k || '일', t: row.join(' '), self: 1, ev: r.key, tri: r.tri || undefined });
}
// 바뀐 것을 말로. 실제로 바뀐 것만 적는다
S.tails = function (P, a, b, r, t) {
  const kin = n => (n.rels || []).find(x => /^(스승|사부|제자|사형|사저|사제|사매|동료|벗|형제|자매|아버지|어머니|은인|이웃|부하|수하)$/.test(x)), nameOf = n => String(t).includes(n.name) || !kin(n) ? n.name : `${kin(n)} ${n.name}`;
  const l = [], up = [], dn = [], pick = (xs, k) => xs[hash(k + P.year + r.key) % xs.length]; let who = null, dv = 0;
  for (const [n, x] of b.b) { const o = a.b.get(n), v = x.v - (o ? o.v : 0); if (!n.name || !x.a || !o && v < 3) continue; const inT = String(t).includes(n.name); if (r.only && n !== r.only) continue; if (!inT && !kin(n) && Math.abs(v) < 10 || !r.ctx && !inT && n !== (r.q.who || r.q.npc)) continue; // 글에 나오지 않은 사람은 누구인지 함께 말하고, 모르는 사람이면 말하지 않는다 if (o && o.r !== x.r) { const nr = (n.rels || []).filter(y => !(o.r || '').split(',').includes(y))[0]; if (nr === '벗') { l.push(pick([`${J(n.name, '과와')} 벗이 되었다.`, `그 뒤로 ${J(n.name, '은는')} 나를 벗이라 부른다.`], n.name)); who = who || n; dv = v; continue; } }
    if (v >= 3) up.push([n, v]); else if (v <= -3) dn.push([n, v]); }
  up.sort((x, y) => y[1] - x[1]); dn.sort((x, y) => x[1] - y[1]);
  if (up.length) { who = who || up[0][0]; dv = dv || up[0][1]; const nm = up.slice(0, 2).map(x => nameOf(x[0])), w = nm.join(', '); if (!l.length) l.push(up[0][1] >= 12 ? pick([`${J(w, '과와')} 많이 가까워졌다.`, `${J(w, '이가')} 나를 다시 본 것 같다.`], w) : pick([`${J(w, '과와')} 조금 친해졌다.`, `${J(w, '과와')} 말이 늘었다.`, `${J(w, '과와')} 한결 편해졌다.`], w)); }
  else if (dn.length) { who = who || dn[0][0]; dv = dn[0][1]; l.push(dn[0][1] <= -10 ? `${J(nameOf(dn[0][0]), '과와')} 사이가 틀어졌다.` : pick([`${J(nameOf(dn[0][0]), '과와')} 조금 서먹해졌다.`, `${J(nameOf(dn[0][0]), '은는')} 서운한 눈치였다.`], dn[0][0].name)); }
  const mr = b.mr - a.mr, fm = b.f - a.f, inf = b.i - a.i, wl = b.w - a.w;
  const sure = !!r.ctx, OUTM = /샀|냈|치렀|갚아|대신 내|사 주/, INM = /팔|받았|벌|챙/; // 끝나는 자리를 정확히 아는 일(새 장면 형식)이 아니면 글이 말한 것과 맞는 돈만 적는다
  if (b.h > a.h && !/다쳤|다쳐|베였|데었|부러|멍이|맞았/.test(t) && sure) l.push('그 일로 몸을 다쳤다.');
  if (!sure) ; else if (mr >= 2 && P.member) l.push(pick(['윗사람들이 나를 좋게 보는 것 같다.', '윗사람의 눈에 든 것 같다.'], 'mr')); else if (mr <= -2 && P.member) l.push(pick(['윗사람의 눈 밖에 난 것 같다.', '윗사람에게 한 소리 들었다.'], 'mr'));
  else if (fm >= Math.max(3, a.f * 0.02)) l.push(pick(['주위에서 나를 좋게 말하는 것 같다.', '내 이름을 아는 사람이 조금 늘었다.'], 'fm')); else if (inf >= Math.max(3, a.i * 0.03)) l.push(pick(['뒤에서 수군대는 소리가 들린다.', '나를 피하는 사람이 생겼다.'], 'in'));
  if (wl <= -Math.max(1, a.w * 0.03) && (sure ? !/팔았/.test(t) : OUTM.test(t))) l.push(pick([`${J(I().moneyWord(-wl), '이가')} 나갔다.`, `${J(I().moneyWord(-wl), '을를')} 썼다.`], 'w')); else if (wl >= Math.max(1, a.w * 0.03) && (sure ? !/샀|치렀/.test(t) : INM.test(t) && !OUTM.test(t))) l.push(pick([`${J(I().moneyWord(wl), '이가')} 들어왔다.`, `${J(I().moneyWord(wl), '을를')} 벌었다.`], 'w'));
  return { l: l.slice(0, 2), who, dv };
};
// 해마다 한 번쯤: 같은 곳에서 함께 수련하는 또래와는 저절로 조금씩 가까워진다(사용자의 보기: 「같이 수련하던 A, B, C랑 조금 친해졌다」). 데면한 사이까지만이고 난수를 쓰지 않는다
S.together = function (P) {
  if (!P.alive || !P.member || P.flags && P.flags.ronin || P.captivity || P.jail || P.closed || P.plan === '폐관' || P.age > 45 || (P.hurt || 0) >= 2 || hash(`${P.name}함께${P.year}`) % 2) return;
  const l = (P.bonds || []).filter(b => b.name && b.alive !== false && !b.gone && b.fid === P.member.fid && Math.abs((b.age != null ? b.age : P.year - (b.born || 0)) - P.age) <= 6 && (b.bond || 0) >= 0 && (b.bond || 0) < 35 && !(b.rels || []).some(r => /원수|정인|배우자|혼약|스승|제자/.test(r)))
    .sort((a, b) => hash(a.name + P.year) - hash(b.name + P.year)).slice(0, 3); if (!l.length) return;
  for (const n of l) { n.bond = Math.min(35, (n.bond || 0) + 2); if (LIFE.ML) LIFE.ML.skipBond(P, n, 2); }
  const nm = J(l.map(n => n.name).join(', '), '과와');
  if (LIFE.ML) LIFE.ML.add(P, { k: '사람', w: 3, t: LIFE.ML.say(P, '함께', [`같이 수련하던 ${nm} 조금 친해졌다.`, `아침마다 같이 뛰는 ${nm} 말이 늘었다.`, `수련이 끝나면 ${nm} 밥을 같이 먹는 날이 많아졌다.`, `${nm} 서로 초식을 봐 주는 사이가 되었다.`]) });
};
// 지난 일 읽기: 이 사람과 묻지 않고 지나간 일. 사건의 조건과 대사가 쓸 수 있다
S.past = (P, n, key) => (n && n.self || []).filter(x => !key || x.k === key);

// 짧은 대화
S.FAR = 40; // 이보다 가까우면 화면에서 직접 이야기한다
S.chat = (P, t) => { const e = /^chat_/.test(t.ev || '') && !t.full ? A['chat:' + t.ev.slice(5)] : null, n = t.npc; return e && n && n.name && !n.v2id && (n.bond || 0) < S.FAR && !(n.rels || []).some(r => LOVE.includes(r) || r === '원수' || r === '벗' || r === '의형제') ? e : null; };
S.talkPick = function (P, t, e, key) {
  const m = S.me(P); let best = null; (t.go || []).forEach((k, i) => { const o = e.o[k]; if (!o) return; const x = S.score(P, m, o, key + '|' + k); if (!best || x.s > best.s) best = { i, o, id: k, l: t.opts[i], s: x.s, top: x.top }; });
  return best || Object.assign({ i: 0, l: t.opts[0] }, S.next(P, { options: t.opts.map(x => [x]) }) || {});
};
const run0 = LIFE.run;
LIFE.run = function* (P) {
  const g = run0.apply(this, arguments); let r = g.next(), cur = null;
  const end = () => { if (!cur) return; P._triv = null; if (!cur.done) settle(P, cur, null); P._self = null; cur = null; };
  while (!r.done) {
    const q = r.value;
    if (cur) {
      // 같은 장면이 이어 묻는다: 싸움만 아니면 끝까지 성격대로 간다
      if (q && q.ask && !q.input && !cur.done && q._ev === cur.key && q._ev && cur.n < 4) { const b = q.options.length < 2 ? { i: 0 } : S.next(P, q); if (b) { cur.n++; r = g.next(b.i); continue; } }
      if (q && (q.ask || q.combat || q.talk) && !cur.done) { const c = cur; end(); if (q.ask && LIFE.ML) { const t = LIFE.ML.last(P, c.key); if (t) q.lead = q.lead || { pick: plain(c.best.l), lines: [{ t }] }; } } // 앞일을 물음 머리에 붙인다
      else end();
    }
    const old = LIFE.smallPick && q && q.ask ? LIFE.smallPick(P, q) : null;
    if (old) { P.smallN = (P.smallN || 0) + 1; if (LIFE.ML) LIFE.ML.add(P, { y: P.year, m: P.month || 1, k: '일', t: old.why, self: 1, ev: S.keyOf(q) }); I().say(P, old.why, 'muted', P.month); r = g.next(old.i); continue; }
    const e = S.off ? null : S.may(P, q), own = e ? S.pick(P, q, e) : null, best = own && own.o.r ? null : own; // r: 크게 다치거나 원수, 스승, 특성, 큰돈이 걸린 길. 그 길이 나다우면 저절로 가지 않고 묻는다
    if (best) { cur = P._self = start(P, q, e, best); r = g.next(best.i); continue; }
    // 지금의 나에게 하찮은 일(engine/events/trifle.js): 싸우지 않고 가볍게 끝나는 길을 성격대로 고르고, 까닭을 달아 기록에 남긴다
    const tri = !e && !S.off && LIFE.TRIFLE && q && (q._tp || q._ac) ? LIFE.TRIFLE.may(P, q) : null;
    if (tri) { cur = P._self = start(P, q, { k: '일', o: {} }, { i: tri.i, l: tri.l, o: {}, id: null, top: null }); cur.tri = P._triv = tri.why; if (!q._ac) cur.key = 'tri:' + q._tp.t.id; r = g.next(tri.i); continue; }
    // 가깝지 않은 사람과의 짧은 대화(engine/relationships/npcchat.js): 처음부터 끝까지 성격대로 주고받고 한 줄만 남긴다. 가까운 사람과의 대화와 뒷이야기는 그대로 화면에서 나눈다
    const c = !S.off && q && q.talk && q.talk.first && S.chat(P, q.talk);
    if (c) {
      const run = P._self = start(P, { ask: q.talk.title, who: q.talk.npc, options: [] }, c, null); run.key = 'chat:' + q.talk.ev.slice(5); let v = q;
      while (!r.done && v && v.talk && v.talk.ev === q.talk.ev) { let a = null; if (v.talk.opts) { const b = S.talkPick(P, v.talk, c, run.key); if (b.o) run.best = b; a = b.i; } const last = v.talk.end; r = g.next(a); v = r.value; if (last) break; }
      run.done = true; run.only = q.talk.npc; if (run.best) settle(P, run, { label: {}, ok0: true }); P._self = null; continue;
    }
    const a = yield q; if (q && q.tick === 'month' && !S.off && LIFE.TRIFLE) yield* LIFE.TRIFLE.minor(P); // 작은 사건(data/trifle/minor.js)
    r = g.next(a);
  }
  end(); return r.value;
};
})(typeof window !== 'undefined' ? window : globalThis);
