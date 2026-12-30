// 장면 실행기(2026-12-14 사용자: 하나의 사건이 사람·처지·지난 일에 따라 수십 수백 사건 노릇을 해야 한다).
// 예전 장면 대본은 완성된 글 한 덩어리를 뽑고 그 위에 말씨·이름·경지 문구를 글자 단위로 덧칠했다. 그래서 시작과 끝이
// 다른 판본에서 나오고(연싸움의 겁 많던 아이가 결과에서 낄낄댄다), 대사 주인이 바뀌고, 말씨가 한 따옴표 안에서 섞였다.
// 여기서는 달라질 것을 글보다 먼저 정한다.
//  1. ctx: 나(나이·직계/방계·경지·풍모·혼인), 가문 기질, 자리마다 누가 앉는지(산 사람만), 이 사건을 지난번에 어떻게 겪었는지
//  2. happen: 그 처지에서 벌어질 수 있는 일들. 가중치가 0이면 뜨지 않는다. 지난번과 같은 일은 덜 뜬다
//  3. 그 일의 시작·선택지·결과는 한 벌이다. 결과는 시작에 나온 사람과 사실만 쓴다
//  4. 대사는 줄마다 말하는 사람이 정해져 있다: ['nar', 서술] · ['me', 말머리, 대사] · [자리, 말머리, 대사]
//     말씨는 쓰는 사람이 처음부터 그 사람의 말씨로 쓴다. 다 쓴 대사의 어미를 고치지 않는다(keepTalk)
//  5. 제목은 둘이다: title은 갈래(되풀이를 세는 열쇠), head는 화면에 보이는 그 판의 제목(data/act_heads.js)
//  6. 무엇을 골랐고 어떻게 됐는지를 사람(P.actMem)에 남겨, 다시 뜨면 그 뒤에서 시작한다
(function (G) {
'use strict';
const L = G.LIFE, S = L.ACT = {}, I = () => L._in;
S.def = id => (G.ACTS || {})[id] || null;
S.mem = (P, id) => { const m = P.actMem || (P.actMem = {}); return m[id] || (m[id] = []); };

// {cousin} 이름 · {cousin|이가} 이름+조사 · {me} 내 이름
function slots(ctx, s) {
  const J = I().J;
  return String(s).replace(/\{([a-zA-Z]+)(?:\|([가-힣]+))?\}(이었다|였다)?/g, (a, k, p, e) => {
    const v = k === 'me' ? ctx.P.name : ctx.label[k];
    if (v == null) return a;
    const w = p ? J(v, p) : v; return e ? w + (!p && J(v, '이가') === v + '이' ? '이었다' : !p ? '였다' : e) : w;
  });
}
// 대사마다 말한 사람을 화면에 알려 준다. 화면(ui/core.js dlg)은 문장에서 화자를 짐작하기 전에 여기를 먼저 본다.
// 짐작에만 기대서 「상대는 옥운이었다」의 「상대」가 사람 이름이 되고, 그 이름의 엉뚱한 얼굴이 섰다(2026-12-25)
L.SAID = [];
function noteSaid(ctx, who, t) {
  let label = '나', n = null;
  if (who !== 'me') {
    n = (ctx.cast && ctx.cast[who]) || null;
    const d = Object.getOwnPropertyDescriptor(ctx.label, who), v = d && !d.get ? ctx.label[who] : null; // 처음 한 번만 이름을 붙이는 호칭(get)은 읽으면 글이 바뀌므로 이름을 쓴다
    label = v || (n && n.name) || (d && d.get ? null : v); if (!label) return;
  }
  L.SAID.push({ t: ctx.fix ? ctx.fix(t) : t, who: String(label), n }); if (L.SAID.length > 300) L.SAID.splice(0, 100);
}
// 우리 문파 사람으로 세운 손님 역에게 소속과 도호·법명을 준다(이름을 글에 쓰기 전에 부른다)
S.join = (P, n) => {
  const f = P.member && I().facDef(P.member.fid); if (!f || !n || n.fid || n.org !== f.n) return n;
  n.fid = f.id; if (L.sectKinName) L.sectKinName(P, n, n.role); return n;
};
// 서술의 마지막 주어가 이 사람인가. 이름이 어디엔가 나왔다는 것만으로는 누가 말했는지 알 수 없다
// (「{n}이 종채를 잡고 있었다. 나도 모르게 다른 쪽을 잡았다. "놓으시오!"」는 내 말로 읽힌다. 2026-12-25)
const ROLE_W = '노인|노파|사내|여인|아이|소년|소녀|청년|처녀|아낙|어른|사형|사저|사제|사매|사숙|사고|사부|스승|장로|장문인|당주|향주|채주|두목|두령|교두|표두|교관|포졸|포쾌|하인|주인|점소이|행수|상인|승려|도사|무인|졸개|동료';
const reEsc = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function subjOf(ctx, nar, who, name) {
  const names = [name]; for (const k of Object.keys(ctx.label || {})) { const d = Object.getOwnPropertyDescriptor(ctx.label, k); if (d && !d.get && typeof d.value === 'string' && d.value) names.push(d.value); } // 읽으면 글이 바뀌는 호칭(get)은 읽지 않는다
  for (const n of Object.values(ctx.cast || {})) if (n && n.name) names.push(n.name);
  const own = ctx.cast && ctx.cast[who] && ctx.cast[who].name, re = new RegExp(`(?<![가-힣])(${[...new Set(names)].sort((a, b) => b.length - a.length).map(reEsc).join('|')}|${ROLE_W}|내|나|그녀|그)(?:이|가|은|는|께서|도)(?=[\\s,.])`, 'g');
  let last = null, m; while ((m = re.exec(nar))) if (!(m[1] === '그' || m[1] === '그녀') || last == null || last === '나') last = /^[내나]$/.test(m[1]) ? '나' : m[1];
  return last === name || last === own || last === '그' || last === '그녀';
}
function beat(ctx, b, st) {
  if (typeof b === 'function') b = b(ctx);
  if (!b) return '';
  if (typeof b === 'string') { st.prev = 'nar'; return (st.nar = slots(ctx, b)); }
  const [who, lead, said] = b;
  if (who === 'nar') { st.prev = 'nar'; return (st.nar = slots(ctx, lead)); }
  const t = typeof said === 'function' ? said(ctx) : said;
  if (!t) { if (lead) st.prev = 'nar'; return lead ? (st.nar = slots(ctx, lead)) : ''; }
  // 말머리가 없는 대사: 바로 앞이 서술이거나, 둘이 주고받던 사이에 새 사람이 끼면 누가 말했는지 밝힌다
  let head = lead ? slots(ctx, lead) + ' ' : '';
  // 바로 앞 서술이 그 사람을 주어로 썼으면(「가주가 아이들을 불러 세웠다.」) 화면이 그 사람 말로 읽으니 덧붙이지 않는다
  const named = who !== 'me' && ctx.label[who] && st.prev === 'nar' && st.nar && st.nar.includes(ctx.label[who]) && subjOf(ctx, st.nar, who, ctx.label[who]);
  // 처음 입을 여는 사람도 밝힌다(내 말 뒤에 윗사람이 끼어들면 화면이 앞사람 말로 읽는다)
  if (!lead && !named && (st.prev === 'nar' || st.prev == null || (who !== 'me' && !st.seen.has(who)) || (st.talk.length >= 2 && !st.talk.includes(who)))) {
    const ask = /\?$/.test(String(t).trim());
    head = who === 'me' ? (ask ? '내가 물었다. ' : '내가 말했다. ') : ctx.label[who] ? `${I().J(ctx.label[who], '이가')} ${ask ? '물었다' : '말했다'}. ` : '';
  }
  st.prev = who; st.seen.add(who); st.talk = st.talk.filter(x => x !== who).concat(who).slice(-2);
  // 말 속의 말은 홑따옴표로 적는다. 겹치면 화면이 어디까지가 말인지 잃는다(‘’기를 배에 모으고… 하고 깨졌다, 2026-12-30 플레이 QA)
  const said9 = slots(ctx, t).replace(/["“]([^"“”]*)["”]/g, '‘$1’').replace(/["“”]/g, '');
  noteSaid(ctx, who, said9);
  // 남의 말에는 보이지 않는 표식(U+2060)을 붙여 화면이 내 말과 남의 말을 가른다
  return `${head}"${who === 'me' ? '' : '\u2060'}${said9}"`;
}
// 말한 사람(ctx.spoke)을 남긴다: 갈림길 화면이 그 사람들을 장면에 세우고 대사에 이름표를 붙인다(q.people)
S.render = (ctx, beats) => { const st = { prev: null, talk: [], nar: '', seen: new Set() }; let out = [].concat(typeof beats === 'function' ? beats(ctx) : beats || []).map(b => beat(ctx, b, st)).filter(Boolean).join(' '); if (ctx.fix) out = ctx.fix(out); ctx.spoke = [...st.seen].filter(k => k !== 'me'); if (ctx._draw && L.DRAW && out) { L.DRAW.own.push(out); if (L.DRAW.own.length > 30) L.DRAW.own.shift(); } return out; };

// ---------- 여러 사건이 함께 쓰는 처지 읽기 ----------
// 소속의 결: cult 마교 / bandit 산채·수로채 / gang 방회·하오문 / sect 정파 문파 / monk 불가 / clan 세가 / gov 관부 / merc 표국·상단 / null 소속 없음
S.bucket = P => {
  const m = P.member, f = m && I().facDef(m.fid);
  if (!f) return null;
  if (f.t === '마' || (f.t === '암' && f.rel === '마')) return 'cult';
  if (f.t === '관') return 'gov';
  if (f.t === '정') return f.rel === '불' ? 'monk' : f.lad === 'clan' ? 'clan' : 'sect';
  if (f.t === '사') return f.lad === 'bandit' ? 'bandit' : 'gang';
  if (f.t === '암') return 'gang';
  if (f.t === '중') return ['escort', 'info'].includes(f.lad) ? 'merc' : f.rel === '불' ? 'monk' : 'sect';
  return 'sect';
};
S.sapa = b => b === 'bandit' || b === 'gang';
// 성정: engine/events/stance.js의 특성 묶음(hot·cold·sly·loyal·proud·zeal·timid·grudge)
S.temper = P => { const T = L.ST && L.ST.tempersOf ? L.ST.tempersOf(P) : []; const o = {}; for (const x of T) o[x.g] = x.n; return o; };
// 대사 속 나이는 우리말로
S.KN = n => { const T = ['', '열', '스물', '서른', '마흔', '쉰', '예순', '일흔', '여든', '아흔'], O = ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉']; return n > 0 && n < 100 ? (T[Math.floor(n / 10)] + O[n % 10]) || '' : n >= 100 ? '백' : ''; };
S.alive = b => b && b.alive !== false && !b.captive && !b.missing;
S.kin = (P, rel) => P.bonds.find(b => S.alive(b) && !b.apart && !b.far && (b.rels || []).includes(rel)) || null;
const FAM = ['아버지', '어머니', '형제자매', '배우자', '자식', '스승', '제자'];
// 같은 소속의 동료: 아는 사람 가운데 나이가 가까운 이를 먼저, 없으면 새로 만든다
S.peer = (P, o = {}) => {
  const i = I(), fid = P.member && P.member.fid, span = o.span || 5;
  const fit = b => S.alive(b) && b.fid === fid && Math.abs((b.age || 0) - P.age) <= span && !(b.rels || []).some(r => FAM.includes(r)) && !/장문|가주|교주|장로|사부|채주|방주|향주|당주|교두/.test(b.role || '') && (!o.not || !o.not.includes(b));
  const known = P.bonds.filter(fit);
  if (known.length && !o.fresh) return i.pk(P, known);
  const n = i.makeNpc(P, o.role || '동료', [0, 0], o.sex ? { sex: o.sex } : {});
  n.age = Math.max(o.min || 10, P.age + (o.age != null ? o.age : Math.floor(P.R() * 5) - 2)); n.born = P.year - n.age; n.fid = fid; n.org = (i.facDef(fid) || {}).n; n.home = P.home;
  i.meet(P, n, '아는 사람');
  return n;
};
// 수련을 맡은 윗사람: 소속에 따라 부르는 말이 다르다
S.elderWord = (b, sex, me) => ({ sect: sex === 'f' ? '사고' : '사숙', monk: sex === 'f' ? '사고' : '사숙', clan: '교두', cult: '향주', bandit: '두령', gang: sex === 'f' ? (me === 'f' ? '언니' : '누님') : me === 'f' ? '오라버니' : '형님', gov: '교관', merc: '표두' })[b] || '어른';
// 같은 소속 동료끼리 말씨: 정파·불가는 배분(먼저 든 사람이 위), 나머지는 나이로. 다섯 살 넘게 위면 윗사람
S.senior = (P, n, b) => (b === 'sect' || b === 'monk') ? (n.age || 0) > P.age : (n.age || 0) - P.age >= 5;
// 정파·불가의 동료 호칭: 위면 사형·사저, 아래면 사제·사매
S.sibTitle = (P, n, b) => (b === 'sect' || b === 'monk') ? (S.senior(P, n, b) ? (n.sex === 'f' ? '사저' : '사형') : (n.sex === 'f' ? '사매' : '사제')) : '';

// ---------- 나를 읽기: 성정·몸·눈·소속 ----------
// 선택지는 「누구나 같은 셋」이 아니라 나에게서 나온다. 수치의 절대값은 나이마다 달라(열두 살 수읽기 스물여덟) 문턱을 못 넘으니,
// 내 능력치 가운데 위쪽 삼분의 일에 드는지로 「그 사람다운 것」을 본다
S.top = (P, k) => { const v = Object.values(P.st || {}).filter(x => typeof x === 'number').sort((a, b) => b - a); if (!v.length || P.st[k] == null) return false; return P.st[k] >= v[Math.floor(v.length / 3)]; };
S.me = P => {
  // 34단계: 등급이 있는 특성은 하(얕음)면 남 눈에 그런 사람으로 보이지 않는다. 중 이상이거나 등급 없는 몸만 센다
  const tr = new Set((P.traits || []).filter(t => !LIFE.TG || (LIFE.TG.lv(P, t) || 2) >= 2).map(t => t.n)), tm = S.temper(P), b = S.bucket(P);
  const has = (...l) => l.some(x => tr.has(x));
  return Object.assign({}, tm, {
    big: has('장대한 체구', '패왕지체', '금강지체') || (S.top(P, '근력') && S.top(P, '강골') && !has('왜소한 체구')),
    small: has('왜소한 체구'), quick: has('타고난 속근', '원숭이 팔') || S.top(P, '순발'), frail: has('유리몸') || (P.hurt || 0) >= 2, onearm: has('외팔'),
    strong: has('장대한 체구', '철골', '무골', '패왕지체') || S.top(P, '근력'),
    sharp: S.top(P, '수읽기') || has('의심의 눈', '살수의 눈', '늙은 여우'), // 사람 속을 읽는 눈
    tongue: S.top(P, '지략') || has('능청', '장사꾼의 셈'), fair: ((P.apt && P.apt.풍모) || 0) >= 60,
    realm: P.realm || 0, bucket: b, jeong: ['sect', 'monk', 'clan'].includes(b), sapa: S.sapa(b), ma: b === 'cult', tr,
  });
};

// 화면에 보이는 제목: 판 자료의 head, 없으면 제목 자료(data/act_heads.js). 갈래 이름(title)은 엔진이 되풀이를 세고 자료를 찾는 열쇠로 그대로 간다. 바꿔 다는 곳은 engine/events/director.js DIR.show
S.head = (ctx, t, h, sp) => { let v = sp.head || (sp.title && sp.title !== h.title ? null : h.head || ((G.ACT_HEADS || {})[t.id] || {})[h.id]); if (typeof v === 'function') v = v(ctx); return v ? slots(ctx, v) : undefined; };
// 선택지는 넷까지: 첫 길과 물러서는 길과 그 장면에 꼭 있어야 하는 길(core: 1)을 남기고, 나에게서 나온 길(me: 1)을 먼저, 물러서는 길과 뜻이 같은 길(out: 1)은 빼고, 남는 자리는 해와 사람마다 다르게 채운다. 차례는 자료의 차례 그대로
const OUT_ID = /^(no|home|down|flee|run|leave|back|refuse|decline|obey|tomorrow)$/;
const hash = s => { let x = 7; for (const ch of s) x = (x * 31 + ch.charCodeAt(0)) >>> 0; return x; };
S.four = (ctx, t, opts) => {
  if (opts.length <= 4) return opts;
  const P = ctx.P, tx = o => slots(ctx, o.t), roll = o => hash(`${t.id}|${o.id}|${P.year}|${P.name || ''}`) % 1000, out = opts.slice(1).reverse().find(o => OUT_ID.test(o.id)) || null;
  const pick = [...new Set([opts[0], out, ...opts.filter(o => o.core)])].filter(Boolean).slice(0, 4), rest = opts.filter(o => !pick.includes(o) && !(out && o.out)).sort((a, b) => (b.me ? 1 : 0) - (a.me ? 1 : 0) || roll(a) - roll(b));
  for (const o of rest) if (pick.length < 4 && !(L.RPT && pick.some(q => L.RPT.same(tx(q), tx(o))))) pick.push(o);
  return opts.filter(o => pick.includes(o));
};

function weighted(P, list) {
  const tot = list.reduce((a, [, w]) => a + w, 0); let r = P.R() * tot;
  for (const [x, w] of list) if ((r -= w) <= 0) return x;
  return list.length ? list[list.length - 1][0] : null;
}

// 싸움 직전의 말: 결과 창은 싸움을 먼저 치르고 그 뒤에 모아 보이므로(ui/core.js), 칼을 뽑기 전에 오간 말이 싸움 뒤에 떴다(2026-12-20 화면 QA: 일대일을 청하는 말이 싸움이 끝난 뒤에 나옴).
// pre(칼을 뽑는다 같은 한마디)를 단 대목은 그 말을 갈림길 하나로 먼저 보여 주고, 고르면 싸움으로 간다. 기록에 남기는 같은 글은 결과 창이 물음 글과 같다고 보고 거른다
function* hold(P, ctx, t, h, sp, month, text, label) {
  const main = ctx.cast[sp.main || h.main || 'cousin'] || null;
  yield { stake: 2, ask: sp.title || h.title || t.n, head: S.head(ctx, t, h, sp), text, options: [[ctx.fix ? ctx.fix(slots(ctx, label)) : slots(ctx, label), '']], at: t.at, month, npc: main && { name: main.name, role: main.role }, who: main, keepTalk: true, noVar: true };
}

// ---------- 한 장면(갈림길 하나) ----------
// sp = { title, open, opts } 또는 고를 것 없이 이어지는 대목 { open, fx, next }.
// 결과가 next를 주면 이야기가 거기서 이어진다: 되던진 뼈다귀에 맞은 아이가 상을 넘어오고, 싸움이 나면 어른이 끼어든다
// 값을 준다. 새 글이 「@누구:값」을 읽는다. 새 글 없이 도는 자리(그림 검사)에서는 그대로 준다
function* give(P, ctx, l, on, t) { yield* L.DRAW ? L.DRAW.fx(P, ctx, l, on, t) : LIFE._in.applyFx(P, l, on, t); }
function* stage(P, t, month, ctx, h, sp, depth) {
  if (!sp) return;
  if (typeof sp === 'function') sp = sp(ctx);
  if (!sp) return;
  const text = S.render(ctx, sp.open), shown = text || (depth ? ctx._tail || '' : ''); // 시작 글이 없는 갈림길은 방금 본 것을 붙들고 묻는다(빈 글에 선택지만 서던 것)
  let opts = (sp.opts ? sp.opts(ctx) : []).filter(o => o && (!o.if || o.if(ctx)));
  if (opts.some(o => o.dr)) ; // 대사 뽑기 장면(engine/events/draw.js)은 이미 골라 온 것이다
  else if (P.v2 && L.POOL && !L.POOL.off) { ctx.slots = s => slots(ctx, s); opts = L.POOL.act(ctx, t, h, opts, depth); } // 처지와 특성으로 무게를 달아 여섯까지 뽑는다(engine/events/pool.js)
  else { opts = S.four(ctx, t, opts); if (depth === 0 && L.MEANS && !ctx.drawn) opts = L.MEANS.widen(P, ctx, t.id, h.id, opts); } // 1권: 넷까지
  if (!opts.length) { // 고를 것이 없는 대목: 그대로 흘러간다
    if (text && sp.pre) { yield* hold(P, ctx, t, h, sp, month, text, sp.pre); I().say(P, text, '', month); }
    else if (text) { I().say(P, text, sp.cls || (sp.bad ? 'ng' : 'ok'), month); const Ln = P.log[P.log.length - 1].lines, ln = Ln[Ln.length - 1]; if (ln) ln.full = true; }
    if (sp.fx && sp.fx.length) yield* give(P, ctx, sp.fx, ctx.cast[sp.on || h.main || 'cousin'] || null, t);
    if (sp.mark) Object.assign(ctx.acc, sp.mark);
    const gv0 = sp.go ? yield* sp.go(ctx, P) : null; // 엔진의 일(싸움·입문·사로잡힘)을 그대로 부른다. 다음 대목을 돌려줄 수 있다
    if (!P.alive) return;
    const nx0 = typeof sp.next === 'function' ? sp.next(ctx) : sp.next || gv0;
    if (nx0 && depth < 5) yield* stage(P, t, month, ctx, h, nx0, depth + 1);
    return;
  }
  const main = ctx.cast[sp.main || h.main || 'cousin'] || null;
  const people = [main, ...ctx.spoke.map(k => ctx.cast[k])].filter((n, k, a) => n && n.name && a.indexOf(n) === k).slice(0, 3);
  let i = 0;
  if (opts.length > 1) {
    const title = sp.title || h.title || t.n, gist = sp.gist || (depth ? '' : h.gist || '');
    i = yield { stake: 2, step: depth > 0, _ac: { t, h, opts, ctx, main } /* 하찮은 일인지 재는 데 쓴다(engine/events/trifle.js) */, _ev: `${t.id}/${h.id}`, _oid: opts.map(o => [o.id, ctx.fix ? ctx.fix(slots(ctx, o.t)) : slots(ctx, o.t)]) /* 어느 사건의 어느 길인가(engine/events/selfact.js) */, drawn: ctx.drawn || undefined /* 새로 쓴 대화 장면 */, _k: ctx.drawn ? opts.map(o => o.k || '') : undefined /* 길의 뜻(거절·속내…). engine/consent.js가 본다 */, ask: title, head: S.head(ctx, t, h, sp), gist: ctx.fix ? ctx.fix(slots(ctx, gist)) : slots(ctx, gist), text: shown, options: opts.map(o => [ctx.fix ? ctx.fix(slots(ctx, o.t)) : slots(ctx, o.t), o.hint ? slots(ctx, typeof o.hint === 'function' ? o.hint(ctx) || '' : o.hint) : '', ...(o.k || o.odd ? [{ k: o.k, odd: o.odd ? 1 : undefined, n: main ? main.id : undefined }] : [])]), at: t.at, month, pool: P.v2 && L.POOL ? L.POOL.MAX : undefined,
      npc: main && { name: main.name, role: main.role }, who: main, people: people.length > 1 ? people : undefined, keepTalk: true, noVar: true, _call: depth === 0 && opts.some(o => /\{pal/.test(o.t)) ? ctx.label.pal : undefined };
  }
  if (!Number.isInteger(i) || !opts[i]) i = 0;
  const o = opts[i];
  if (text) I().say(P, text, '', month);
  if (opts.length > 1) I().say(P, `▸ ${ctx.fix ? ctx.fix(slots(ctx, o.t)) : slots(ctx, o.t)}`, 'pick', month); // 기록의 고른 줄도 화면 선택지와 같은 말로 남긴다(원장 L-A029)
  let st = '성공';
  if (o.c) { P._drawn = !!ctx._draw; const r = I().check(P, o.c, o.dc || 50, o.mod ? o.mod(ctx) : 0, `${t.n} ${o.t}`); P._drawn = false; st = r.stage; }
  const good = st === '대성공' || st === '성공';
  ctx.picks.push(o.id); if (depth === 0) { ctx.pick = o.id; ctx.ok0 = good; }
  ctx.ok = good;
  const res = o.res(ctx, good, st) || {};
  const body = S.render(ctx, res.beats);
  const cls = res.cls || (good ? 'ok' : 'ng');
  ctx._tail = body;
  if (body && res.pre) { yield* hold(P, ctx, t, h, sp, month, body, res.pre); I().say(P, body, '', month); }
  else if (body) { I().say(P, body, cls, month); const Ln = P.log[P.log.length - 1].lines, ln = Ln[Ln.length - 1]; if (ln && ln.cls === cls) ln.full = true; } // 손으로 짠 결과는 결과 창이 가운데를 접지 않는다(v2 resultSeq)
  const on = ctx.cast[o.on || sp.main || h.main || 'cousin'] || null;
  P.fxWhy = o.c ? `${o.c} 판정 · ${st}` : `「${slots(ctx, o.t)}」를 택해서`;
  // 새 대화 장면은 길마다 이어질 사이를 글쓴이가 정해 두었다. 거절이 아닌 길이면 그 마음을 내가 고른 것으로 본다(engine/relationships/consent.js CN.rel). 옛 글귀로만 가리면 「등 만드는 법을 가르쳐 달라」로 이어진 마음이 지워졌다
  const love = ctx.drawn && L.CN && o.k !== '거절'; if (love) L.CN.scene = true;
  P._noTeach = !!ctx._draw && !/가르|초식|무공|검법|배우|배웠/.test(`${slots(ctx, o.t)} ${body}`); // 아이를 거두거나 곁에 두기만 한 길은 사문의 무공을 가르친 것이 아니다
  try { yield* give(P, ctx, res.fx || [], on, t); } finally { if (love) L.CN.scene = false; P._noTeach = false; }
  P.fxWhy = null;
  if (res.mark) Object.assign(ctx.acc, res.mark);
  let gv = null; if (res.go) { if (love) L.CN.scene = true; try { gv = yield* res.go(ctx, P); } finally { if (love) L.CN.scene = false; } } // 엔진의 일(싸움·입문·사로잡힘)을 그대로 부른다. 다음 대목을 돌려줄 수 있다
  if (!P.alive) return;
  const nx = typeof res.next === 'function' ? res.next(ctx) : res.next || gv;
  if (nx && depth < 5) yield* stage(P, t, month, ctx, h, nx, depth + 1);
}

// 이 사건을 지금 돌리면 장면이 하나라도 열리는가. 사건을 고를 때(engine/life.js tplOk) 본다.
// 전에는 고른 뒤에야 갈래가 하나도 맞지 않는 것을 알아 그 칸이 빈손으로 지나갔다(2026-12-25 측정: 새 형식 장면의 열에 하나 남짓).
// 사건 정리 대장이 합친 옛 사건(나이·경지 폭이 다른 것)이 특히 그랬다. 확인은 run의 갈래 고르기와 같은 셈이고, 사람을 세우거나 기억을 남기지 않는다
S.can = (P, t) => {
  const D = S.def(t.id); if (!D) return true;
  let ctx; try { ctx = D.ctx(P, t); } catch (e) { return true; }
  if (!ctx) return false;
  const mem = (P.actMem && P.actMem[t.id]) || [];
  Object.assign(ctx, { P, mem, last: mem[mem.length - 1] || null, label: ctx.label || {}, me: ctx.me || S.me(P), picks: [], acc: {} });
  ctx.lastOf = hid => { for (let k = mem.length - 1; k >= 0; k--) if (mem[k].h === hid) return mem[k]; return null; };
  try { return D.happen.some(h => { const w = h.w(ctx) || 0; return w > 0 && (!L.SCENE_MON || L.monOf(P, t.id, h.id)) && (h.again || !mem.some(m => m.h === h.id)) && (['후속', '세계', '큰'].includes(t.src) || L.DIR.fresh(P, h.title || t.n)); }); } catch (e) { return true; }
};
S.run = function* (P, t, month) {
  if (P._parkMo > (month || 1)) { month = P._parkMo; if ((P.month || 1) < month) P.month = month; } // 앞 달에 시작한 일이 뒤로 밀려 이제 열리면, 글도 지금 달에 맞춘다(8월에 눈이 왔다)
  const D = S.def(t.id); if (!D) return;
  if (L.door && !L.door(P, t.id)) return; // 산문 안에 있는 몸에게 바깥 장면은 오지 않는다(engine/events/door.js)
  const adm = L.DIR.enter(P); if (!adm.ok) return; // 이야기 감독(engine/events/director.js): 올해 이 급의 자리가 없으면 장면을 열지 않는다
  const ctx = D.ctx(P, t);
  if (!ctx) return;
  ctx.P = P; ctx._month = month; ctx.mem = S.mem(P, t.id); ctx.last = ctx.mem[ctx.mem.length - 1] || null;
  ctx.label = ctx.label || {}; ctx.me = ctx.me || S.me(P); ctx.picks = []; ctx.acc = {};
  ctx.lastOf = hid => { for (let k = ctx.mem.length - 1; k >= 0; k--) if (ctx.mem[k].h === hid) return ctx.mem[k]; return null; };
  const cand = D.happen.map(h => { let w = h.w(ctx) || 0; if (w > 0 && L.door && !L.door(P, t.id, h.id)) w = 0; if (w > 0 && L.SCENE_MON && !L.monOf(P, t.id, h.id)) w = 0; /* 글이 철을 못 박은 장면은 그 철에만 */ if (w > 0 && L.WHEN) w *= L.WHEN.own(P, t.id, h.id); /* 이 고을과 내 처지를 짚는 갈래가 앞선다(engine/events/when.js) */ if (w > 0 && !h.again && ctx.mem.some(m => m.h === h.id)) w = 0; return [h, w]; } /* 한 번 겪은 일은 같은 글로 다시 오지 않는다. 다시 올 일은 again 갈래가 잇는다 */).filter(x => x[1] > 0);
  if (P._actForce) { const f = cand.filter(x => x[0].id === P._actForce); if (f.length) cand.splice(0, cand.length, ...f); } // 점검 도구용
  // 같은 갈래(제목)는 여섯 해 안에 다시 열지 않는다. 이미 열린 이야기의 뒤이음은 새 갈래를 먼저 고르되 막지는 않는다
  { const fr = cand.filter(x => L.DIR.fresh(P, x[0].title || t.n)); if (fr.length || !(adm.free || adm.tier >= 4)) cand.splice(0, cand.length, ...fr); }
  if (!cand.length) return;
  const h = weighted(P, cand);
  ctx.h = h.id; ctx.prev = ctx.lastOf(h.id);
  // 속내: 같은 일이라도 상대가 왜 그러는지가 갈린다(깔봄·짓궂은 관심·등 떠밀림·앙갚음…). 글보다 먼저 정하고, 시작·선택지·결과가 모두 이것을 따른다.
  // 플레이어에게는 말하지 않는다. 눈이 밝으면(me.sharp) 시작 글에 단서가 보일 뿐이다. 같은 상대의 마음은 쉽게 바뀌지 않아 지난번 속내를 잘 이어 간다
  if (h.mo) {
    const ws = Object.entries(h.mo).map(([k, f]) => [k, Math.max(0, +(typeof f === 'function' ? f(ctx) : f) || 0)]).filter(x => x[1] > 0);
    const pv = ctx.prev && ctx.prev.mo;
    ctx.mo = pv && ws.some(x => x[0] === pv) && P.R() < 0.6 ? pv : weighted(P, ws);
    if (P._actMo && P._actMo in h.mo) ctx.mo = P._actMo; // 점검 도구용
  }
  if (h.prep) h.prep(ctx);
  // 「저쪽 스승」은 이 장면에 나온 다른 문파 제자와 같은 문파 사람이다
  { const l = Object.values(ctx.cast || {}).filter(Boolean), o = l.find(n => n._other); if (o) for (const n of l) if (!n.fid && !n.org && /^(저쪽|그의 사부|이웃 문파|상대 문파)/.test(n.role || '')) { n.fid = o.fid; n.org = o.org; } }
  P.used[t.id] = (P.used[t.id] || 0) + 1; P.usedYear[t.id] = P.year;
  // 제목을 본 해(titleY)는 적지 않는다: 그걸 적으면 「본 제목은 열두 해 동안 뺀다」(engine/life.js 후보 고르기)에 걸려 명절이 한 생에 여덟 살 한 번만 왔다(2026-12-20 측정).
  // 이 형식의 사건은 제 간격(gap)·횟수(max)를 따르고, 지난번을 기억해 다른 일로 오기 때문에 다시 와도 같은 글이 아니다
  if (t.n) (P.titleN = P.titleN || {})[t.n] = (P.titleN[t.n] || 0) + 1;
  yield* stage(P, t, month, ctx, h, { title: h.title, open: h.open, opts: h.opts, main: h.main }, 0);
  for (const b of (P.bonds || []).concat(Object.values(ctx.cast || {}))) if (b && b.alive === false && b.died === 0) b.died = P.year; // 장면의 글이 떠나보낸 사람은 올해 떠난 것이다(글 쪽은 해를 모르고 0을 적는다)
  const main = ctx.cast[h.main || 'cousin'] || null;
  ctx.mem.push(Object.assign({ y: P.year, h: h.id, pick: ctx.pick, ok: ctx.ok0, picks: ctx.picks, mo: ctx.mo || null, peer: main ? main.name : null }, ctx.acc));
  if (ctx.mem.length > 12) ctx.mem.shift();
  if (P._self && L.SELF) L.SELF.done(P, `${t.id}/${h.id}`, ctx); // 묻지 않고 성격대로 지나간 일이면 여기서 한 줄을 적는다
  // 돌아선 일의 뒷일을 예약한다(data/wev_past.js)
  { const f = ((G.AFTER_OF || {})[t.id + '/' + h.id] || {})[ctx.pick]; if (f && P.alive && L.WEV && L.WEV.byId(f[0]) && !(P.wgLater || []).some(l => l.id === f[0])) (P.wgLater = P.wgLater || []).push({ id: f[0], due: P.year + f[1], data: {}, from: t.id }); }
};
})(typeof window !== 'undefined' ? window : globalThis);
