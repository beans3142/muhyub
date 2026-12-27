// 대사 뽑기(2026-12-26 사용자: 대사 전면 개편. 사건마다 내 강함·경지·인연에 따라 전개와 대사가 갈리게 한다). 설계는 docs/design/story/dialogue-draw.md.
// 글은 src/data/scenes/draw/*.js(G.DRAW_TEXT)에 미리 써 둔다. 여기서는 지금 처지에 맞는 것을 골라 장면 하나로 엮는다. 플레이 중에 AI를 부르지 않는다.
// 하는 일 다섯
//  1. 판: 그 처지에서 이야기가 어디로 흐를지 먼저 정한다(@판)
//  2. 칸: 장면의 자리마다 맞는 줄 가운데 조건이 가장 자세한 쪽에서 뽑는다. 맞는 것이 없으면 그 칸은 비운다(칸! 은 꼭 채운다)
//  3. 아는 것: 남이 나에 대해 말하는 줄은, 그 사람이 그것을 알 수 있을 때만 나온다(D.knows)
//  4. 길: 선택지도 처지로 열리고 닫히며, 고르는 말도 처지에 맞게 바뀐다. 앞에 나온 말에만 붙는 대꾸가 있다(나온말:)
//  5. 되풀이: 한 생에 나온 줄은 다시 내지 않는다(src/engine/npcsay.js와 같은 장부). 주사위는 생의 난수를 쓰지 않는다
// 옛 장면의 글은 그대로 두고 그 위에 선다. 2권(P.v2)에서만 돌고, 뽑기가 잘못되면 옛 글이 나온다.
(function (G) {
'use strict';
const L = G.LIFE, NV = L.NV, S = L.ACT, I = () => L._in; if (!NV || !S || !L.SITU || !L.POOL || L.DRAW) return;
const D = L.DRAW = { own: [] }, DO = G.DRAW_DO = G.DRAW_DO || {};

// ---------- 글 읽기 ----------
// === 사건/갈래 | 상대의 자리(없으면 n)
// @안다 힘                              이 자리에 선 사람은 내 힘을 이미 겪었다(싸움 뒤)
// @판 이름 [조건]                        조건이 자세한 판이 이긴다. 조건 없는 판이 바탕이다
// 여는 / 길 이름 [조건] {고른 뒤를 알리는 말} / 판정 언변 50
// 칸 이름 [조건] · 칸! 이름              아래의 줄 가운데 하나를 뽑는다
//   [조건] 서술: 글 · [조건] 그(몸짓): 말 #표 · + 그: 이어지는 말    # 뒤의 표는 「나온말:표」로 받는다
// 길 안의 이긴 · 진 · 죽인               그 길이 싸움으로 이어질 때, 싸움이 끝난 뒤의 칸과 값을 따로 적는다(없으면 옛 글)
// 말 [조건] 선택지 글 · 값 [조건] bond+5;fame+3 · 일 pay · 원래 pay(옛 장면의 그 길을 그대로 쓴다) · 남김 표
// 덤 [조건] trait:담력                  값이나 옛 길의 셈을 덮지 않고 더한다(값은 옛 셈을 덮는다)
// 말씨: 해체로 적으면 그 사이의 말씨로 바꾼다(src/engine/relationships/npcreg.js). 해체 || 하오체 || 높임말 로 셋을 다 적을 수도 있다. =로 시작하면 적힌 그대로
// 켤 때는 「=== 열쇠」로 자리만 나누고, 장면 하나는 처음 뜰 때 풀어 읽는다(글이 커서 켜는 시간을 줄인다). 같은 열쇠가 둘이면 뒤엣것이 이긴다
let IDX = null; const GOT = {};
D.index = () => { if (IDX) return IDX; IDX = {}; for (const src of G.DRAW_TEXT || []) { const at = [...src.matchAll(/^[ \t]*=== (\S+)/gm)]; at.forEach((m, i) => { IDX[m[1]] = src.slice(m.index, i + 1 < at.length ? at[i + 1].index : src.length); }); } return IDX; };
D.scene = key => GOT[key] || (D.index()[key] ? GOT[key] = read(IDX[key]) : null);
D.parse = () => Object.fromEntries(Object.keys(D.index()).map(k => [k, D.scene(k)]));
const COND = /^\[([^\]]*)\]\s*/, conds = s => (s || '').split(/\s+/).filter(Boolean);
function read(src) {
    let sc = null, part = null, slot = null, cand = null, way = null, list = null;
    for (const raw of src.split('\n')) {
      let l = raw.trim(), m; if (!l || l.startsWith('//')) continue;
      if ((m = l.match(/^=== (\S+)(?:\s*\|\s*(\S+))?/))) { sc = { key: m[1], who: m[2] || 'n', pan: [], sure: [], open: { slots: [] }, opts: [], nodes: {} }; list = sc.opts; part = way = null; continue; }
      const cut = s => { const c = s.match(COND); return c ? [conds(c[1]), s.slice(c[0].length).trim()] : [[], s.trim()]; };
      if ((m = l.match(/^@안다\s+(.+)/))) { sc.sure = m[1].split(/\s+/); continue; }
      if ((m = l.match(/^@판\s+(\S+)\s*(.*)$/))) { sc.pan.push({ n: m[1], c: cut(m[2])[0] }); continue; }
      if (l === '여는') { part = sc.open; slot = null; continue; }
      if ((m = l.match(/^마디\s+(\S+)$/))) { part = sc.nodes[m[1]] = { id: '@' + m[1], slots: [], opts: [] }; list = part.opts; way = null; slot = null; continue; }
      if ((m = l.match(/^무게\s+(.*?)\s*[×x]([\d.]+)$/))) { if (!way) throw Error(`길 밖의 무게 ${sc.key}`); way.w.push({ c: cut(m[1])[0], m: +m[2] }); continue; }
      if ((m = l.match(/^이음\s+(.*)$/))) { const [c, t] = cut(m[1]); if (!way) throw Error(`길 밖의 이음 ${sc.key}`); way.next.push({ c, n: t }); continue; }
      if (/^(이긴|진|죽인)$/.test(l)) { if (!way) throw Error(`길 밖의 ${l} ${sc.key}`); part = (way.after = way.after || {})[l] = { slots: [], fx: [] }; slot = null; continue; }
      if ((m = l.match(/^길\s+(\S+)\s*(.*)$/))) { let [c, r] = cut(m[2]); const kk = [], fl = {}; r = r.replace(/<([^<>]+)>/g, (a, k) => (kk.push(k), '')).replace(/\*(기본|엉뚱|꼭)/g, (a, k) => (fl[k] = 1, '')).trim(); const h = r.match(/^\{(.*)\}$/); part = { id: m[1], c, k: kk[0] || null, base: !!fl.기본, odd: !!fl.엉뚱, core: !!fl.꼭, w: [], next: [], hint: h ? h[1] : r, slots: [], says: [], fx: [], plus: [], old: null, go: null, ck: null, mark: [] }; way = part; list.push(part); slot = null; continue; }
      if ((m = l.match(/^칸(!?)\s+(\S+)\s*(.*)$/))) { slot = { n: m[2], must: !!m[1], c: cut(m[3])[0], l: [] }; part.slots.push(slot); continue; }
      if ((m = l.match(/^말\s+(.*)$/))) { const [c, t] = cut(m[1]); part.says.push({ c, t }); continue; }
      if ((m = l.match(/^값\s+(.*)$/))) { const [c, t] = cut(m[1]); part.fx.push({ c, t: t.split(';').map(x => x.trim()).filter(Boolean) }); continue; }
      if ((m = l.match(/^덤\s+(.*)$/))) { if (!way || part !== way) throw Error(`길 밖의 덤 ${sc.key}`); const [c, t] = cut(m[1]); way.plus.push({ c, t: t.split(';').map(x => x.trim()).filter(Boolean) }); continue; }
      if ((m = l.match(/^판정\s+(\S+)\s+(\d+)$/))) { part.ck = [m[1], +m[2]]; continue; }
      if ((m = l.match(/^(일|원래|남김)\s+(\S+)$/))) { if (m[1] === '남김') part.mark.push(m[2]); else part[m[1] === '일' ? 'go' : 'old'] = m[2]; continue; }
      const more = l[0] === '+'; if (more) l = l.slice(1).trim();
      const [c, r] = cut(l); m = r.match(/^(서술|나|그|곁|[a-z]+)(?:\(([^)]*)\))?:\s*(.+?)(?:\s+#(\S+))?$/);
      if (!m || !slot) throw Error(`뽑기 글의 모양 ${sc && sc.key}: ${raw}`);
      const b = { who: m[1], lead: m[2] || '', t: m[3] };
      if (more) { cand.beats.push(Object.assign(b, { c })); continue; }
      cand = { c, tag: m[4] || null, beats: [b] }; cand.id = 'd' + NV_hash(sc.key + part.id + slot.n + b.t); slot.l.push(cand);
    }
    return sc;
}
const NV_hash = s => L.PS.hash(s).toString(36);

// ---------- 처지 ----------
// 조건은 src/engine/npcsay.js의 것을 그대로 쓰고 장면에서만 쓰는 것을 더한다
const stage = P => I().stageOf(P.fame || 0);
const past = (c, l) => (c.rec || []).some(m => !l || l.includes(m.pick));
const C = D.COND = {
  한참위: c => c.nv.gap >= 2, 한참아래: c => c.nv.gap <= -2, 고수: c => (c.P.realm || 0) >= 5, 무공: c => (c.P.realm || 0) >= 1,
  살려줬음: c => c.n.spared != null && c.n.spared < c.P.year, 원수: c => (c.n.rels || []).some(r => r === '원수' || r === '숙적'), 다시: c => past(c), 식구원수: c => c.n.id != null && c.P.flags && c.P.flags.familyFoe === c.n.id, 습격: c => (c.n.rels || []).includes('습격자'),
  알려짐: c => stage(c.P) >= 3, 별호: c => !!c.P.epithet,
  빈털터리: c => (c.P.wealth || 0) < 5, 가난: c => (c.P.wealth || 0) < 15, 큰부자: c => (c.P.wealth || 0) >= 1500,
  성공: c => c.good === true, 실패: c => c.good === false,
};
// 조건마다 어떤 앎이 있어야 남이 입에 올릴 수 있는가
const NEED = { 강함: '힘', 약함: '힘', 비등: '힘', 한참위: '힘', 한참아래: '힘', 고수: '힘', 이름남: '이름', 알려짐: '이름', 악명: '이름', 별호: '이름', 부자: '재물', 가난: '재물', 빈털터리: '재물', 큰부자: '재물', 다침: '몸', 크게다침: '몸', 다시: '겪음', 살려줬음: '겪음' };
const near = (P, n) => (n.bond || 0) >= 25 || !!(P.member && n.fid != null && n.fid === P.member.fid);
D.knows = (c, who, k) => {
  if (c.sure.has(k) || who === '곁') return true; // 함께 다니는 사람은 내 사정을 다 안다
  const P = c.P, n = who === '그' ? c.n : c.x.cast && c.x.cast[who]; if (!n) return k === '몸' ? (P.hurt || 0) >= 2 : k === '이름' ? stage(P) >= 2 : k === '겪음' ? true : k === '재물' ? (P.wealth || 0) >= 1500 || (P.wealth || 0) < 10 : false; // 이름 없는 구경꾼은 눈에 보이는 것과 소문만 안다
  if (k === '힘') return near(P, n) || (n.mem || []).some(e => /spar|together|helped/.test(e.k || '')) || ((n.realm || 0) >= 1 && (P.realm || 0) - (n.realm || 0) <= 1) || D.knows(c, who, '이름'); // 한참 위의 힘은 겪거나 소문을 듣기 전에는 모른다
  if (k === '이름') return stage(P) >= 2 && ((P.bonds || []).includes(n) || stage(P) >= 3);
  if (k === '재물') return near(P, n) || n.home === P.place && (P.bonds || []).includes(n) || (P.wealth || 0) >= 1500 || (P.wealth || 0) < 10;
  if (k === '몸') return (P.hurt || 0) >= 2 || (P.hurt || 0) >= 1 && ((n.bond || 0) >= 25 || (n.realm || 0) >= 2);
  return who === '그' ? !!(n.spared != null || past(c)) : true;
};
function test(c, t, who) { // who가 남이면 아는 것만 참이 된다. 「모름:한참위」는 사실이지만 그 사람은 모른다
  let neg = false; if (t[0] === '!') { neg = true; t = t.slice(1); }
  let m, r; const say = who && who !== '서술' && who !== '나' ? who : null;
  if (t.includes('/') && !t.includes(':')) r = t.split('/').some(q => test(c, q, who));
  else if ((m = t.match(/^모름:(.+)$/))) r = test(c, m[1]) && !D.knows(c, '그', NEED[m[1]]);
  else if ((m = t.match(/^앎:(.+)$/))) r = test(c, m[1]) && D.knows(c, say || '그', NEED[m[1]]);
  else if ((m = t.match(/^판:(.+)$/))) r = m[1].split('/').includes(c.pan);
  else if ((m = t.match(/^나온말:(.+)$/))) r = m[1].split('/').some(x => c.tags.has(x));
  else if ((m = t.match(/^지난:(.+)$/))) r = past(c, m[1].split('/')) && (!say || D.knows(c, say, '겪음'));
  else if (t === '동행') r = !!c.mate;
  else if ((m = t.match(/^곁:(.+)$/))) r = !!c.mate && (m[1] === '그여' ? c.mate.sex === 'f' : m[1] === '그남' ? c.mate.sex !== 'f' : L.SITU.is(c.P, m[1], c.mate));
  else if ((m = t.match(/^고른:(.+)$/))) r = m[1].split('/').some(x => c.took.has(x));
  else if ((m = t.match(/^값:(.+)$/))) r = !!(c.x.a && c.x.a[m[1]]);
  else if (C[t]) { r = !!C[t](c); if (say && NEED[t] && r && !neg) r = D.knows(c, say, NEED[t]); }
  else if (!NV.COND[t] && L.SITU.known(t)) { r = L.SITU.is(c.P, t, c.n); if (say && NEED[t] && r && !neg) r = D.knows(c, say, NEED[t]); }
  else { r = NV.test(c.nv, t); if (say && NEED[t] && r && !neg) r = D.knows(c, say, NEED[t]); }
  return neg ? !r : r;
}
// 자세함: 지난 일을 아는 줄 > 사이 > 힘·이름·몸·재물 > 성격. 아닌 조건(!)은 조금만 친다
const HEAVY = [[/^(지난|나온말):/, 7], [/^(살려줬음|다시|원수)$/, 6], [/^판:/, 4], [/^(깊음|가까움|데면|틀어짐)$/, 2]];
const score = l => l.reduce((a, t) => a + (t[0] === '!' ? 0.4 : (HEAVY.find(([re]) => re.test(t)) || [0, 3])[1]), 0);
const topic = t => { const k = t.replace(/^!/, '').replace(/^(모름|앎):/, ''); return NEED[k] || (/^지난:/.test(k) ? '겪음' : null); };
const said = P => NV.st(P).said;
const pickW = (P, l, w) => { const s = l.reduce((a, x) => a + w(x), 0); let r = NV.rnd(P) * s; for (const x of l) if ((r -= w(x)) <= 0) return x; return l[l.length - 1]; };

// 글에 나오는데 사건 틀이 사람을 만들어 두지 않은 자리: 이름표에 맞는 사람을 그 자리에 세운다. 없으면 새 글이 통째로 접히고 옛 글이 떴다.
// 가족·스승·정인은 지어내지 않는다. 그런 사람이 없는 생에서는 그 장면의 새 글을 열지 않는다
const KIN = /^(우리 |내 )?(아버지|어머니|엄마|아빠|스승|스승님|사부|사부님|아내|남편|배우자|정인|아들|딸|자식|형|누나|언니|오빠|동생|할머니|할아버지)$/;
const KINOF = { 엄마: ['어머니'], 아빠: ['아버지'], 스승님: ['스승', '사부'], 사부: ['스승', '사부'], 사부님: ['스승', '사부'], 스승: ['스승', '사부'], 아내: ['배우자'], 남편: ['배우자'], 아들: ['자식'], 딸: ['자식'], 동생: ['동생', '형제', '남동생', '여동생'] };
const FEM = /할머니|할멈|노파|어머니|엄마|아주머니|아낙|부인|처녀|여인|여자|소녀|낭자|누이|누나|언니|딸|궁녀|비구니|과부|며느리|기생|무녀/, OLD = /노인|영감|할아버지|할머니|할멈|노파|늙은|어른|장로/, KID = /아이|소년|소녀|꼬마|막내|아기|동자/;
D.stand = function (x, k) {
  if (!x.cast) x.cast = {}; if (x.cast[k]) return x.cast[k];
  const lb = (x.label || {})[k] || (/^[가-힣]/.test(k) ? k : ''); /* 이름표에 없는 사람은 「흑도 토호」처럼 말로 적는다 */ const kin = lb.match(KIN); if (kin) { const w = KINOF[kin[2]] || [kin[2]], b = (x.P.bonds || []).find(b => b && b.alive !== false && (b.rels || []).some(r => w.includes(r))); if (b) x.cast[k] = b; return b || null; }
  if (!lb && k in x.cast && k !== 'none') return null;
  const o = {}; if (FEM.test(lb)) o.sex = 'f'; if (KID.test(lb)) o.age = 11; else if (OLD.test(lb)) o.age = 66;
  const n = I().makeNpc(x.P, lb || '사람', [0, 0], o); if (o.sex) n.sex = 'f'; if (o.age) n.age = o.age;
  if (k !== 'none') { x.cast[k] = n; if (x.label && !x.label[k]) x.label[k] = n.name; } return n;
};
// 혼자 겪는 장면: 상대가 말하지도, 이름이 나오지도 않는다. 사람을 세우지 않고 말씨를 잴 자리만 채운다
const solo = sc => { if (sc.solo == null) { const t = JSON.stringify([sc.open, sc.opts, sc.nodes]); sc.solo = !(t.includes('"who":"그"') || new RegExp(`"who":"${sc.who}"|\\{${sc.who}[|}]`).test(t)); } return sc.solo; };
// 값 앞의 「@누구:」는 그 사람에게 가는 값이다(@kid:rel:제자). 없으면 장면의 임자에게 간다
D.fx = function* (P, x, list, on, t) { let run = []; const flush = function* () { if (run.length) { const l = run; run = []; yield* I().applyFx(P, l, on, t); } }; for (const e of list) { const m = typeof e === 'string' && e.match(/^@([^:]+):(.+)$/); if (!m) { run.push(e); continue; } yield* flush(); const n = D.stand(x, m[1]); if (n) yield* I().applyFx(P, [m[2]], n, t); } yield* flush(); };
D.ctx = function (x, sc) { // x: 장면의 처지(src/engine/events/act.js ctx)
  const P = x.P, n = D.stand(x, sc.who) || (!KIN.test((x.label || {})[sc.who] || '') && solo(sc) ? I().makeNpc(P, '사람', [0, 0], {}) : null); if (!n) return null;
  const id = sc.key.split('/')[0], rec = ((P.actMem || {})[id] || []).filter(m => m.peer === n.name && m.h === sc.key.split('/')[1]);
  return { P, n, x, sc, nv: NV.ctx(P, n, { month: x._month }) /* 철은 해의 달이 아니라 이 장면이 놓인 달로 본다 */, rec, tags: new Set(), topics: new Set(), took: new Set(), sure: new Set(sc.sure), pan: null, mate: null };
};
// ---------- 말씨 ----------
// {n|이가}는 장면이 채우고({src/engine/events/act.js slots}), {너}·{부름}·{남|여}는 말씨 자료가 채운다. {남|여}는 나를 부르는 말({형장이|낭자가}), {상대:남|여}는 내가 상대를 부르는 말이다. 둘이 서로를 건드리지 않게 가려 둔다
const F = (c, t) => { t = t.replace(/\{곁/g, '{mate'); const P = c.P, w = P.epithet ? `「${P.epithet}」` : P.name; return NV.fill(c.nv, t.replace(/\{상대:([^{}|]*)\|([^{}|]*)\}/g, (m, a, b) => (c.n.sex === 'f' ? b : a)).replace(/\{(\w+)\|/g, '{$1\u000e').replace(/\{별호(?::([^}]+))?\}/g, (m, p) => p === '이에요' ? w + (I().J(P.epithet || P.name, '이가').endsWith('이') ? '이에요' : '예요') : w)).replace(/\u000e/g, '|'); };
const FAM = r => (r === 'hao' ? 1 : r === 'haeyo' || r === 'hapsyo' ? 2 : 0);
const shut = t => t.replace(/\{(\w+)\|/g, '{$1\u000e'), open1 = t => t == null ? t : t.replace(/\u000e/g, '|'); // {n|이가}가 {남|여}로 읽히지 않게
function voice(c, who, t) { const r = voice0(c, who, shut(t)); if (r == null) { (c.lost = c.lost || []).push([who, t]); } return r == null ? r : t[0] === '=' ? open1(r) : eung(open1(r), who === '나' ? FAM(L.SP.relMe(c.P, c.n).reg) : who === '곁' ? FAM(c.mnv.rel.reg) : who === '그' ? FAM(c.nv.rel.reg) : 0); }
const noun = t => t.replace(/([가-힣]*상)읍시다(?=\?)/g, '$1자'); // 「무슨 상자?」는 청하는 말이 아니다
const eung = (t, f) => (!f ? t : noun(t).replace(/(^|[.!?…] |^…)응([.!,])/g, (m, a, b) => a + (f === 1 ? (b === ',' ? '음' : '그렇소') : '네') + b)); // 짧은 대답은 말씨 바꾸는 표에 없다
const pick3 = (l, r) => l[FAM(r)].replace(/^=/, '');
function voice0(c, who, t) {
  if (who === '서술') return F(c, t);
  if (t[0] === '=') return F(c, t.slice(1));
  const three = t.split(/\s*\|\|\s*/);
  if (who === '나') { const r = L.SP.relMe(c.P, c.n); if (three.length === 3) return F(c, pick3(three, r.reg)); const o = L.NR.fit(t, r.reg, { you: r.you, humble: r.humble, hon: r.hon, addr: '', proud: !r.humble, keepPolite: r.reg === 'hao' }); return o; }
  if (who === '곁') { const m = c.mnv; return three.length === 3 ? NV.fill(m, F(c, pick3(three, m.rel.reg))) : NV.speak(m, { h: {}, t: t.replace(/\{곁/g, '{mate') }); }
  if (three.length === 3) return F(c, pick3(three, c.nv.rel.reg));
  return who === '그' ? NV.speak(c.nv, { h: {}, t }) : F(c, t); // 구경꾼의 말은 적힌 그대로
}
// 선택지 속의 내 말도 그 사이의 말씨로 바꾼다
const label = (c, t) => { if (t[0] === '=') return F(c, t.slice(1)); let bad = false; const three = t.split(/\s*\|\|\s*/); if (three.length === 3) return F(c, pick3(three, L.SP.relMe(c.P, c.n).reg)); const o = F(c, t).replace(/"([^"]+)"/g, (m, q) => { const y = voice(c, '나', q); if (y == null) bad = true; return `"${y}"`; }); return bad ? null : o; };

// ---------- 뽑기 ----------
const TIGHT = /^(판|나온말|고른|지난|값):|^(크게다침|다침|빈털터리|가난|성공|실패|다시)$/;
D.fill = function (c, slots) {
  const out = [];
  for (const s of slots) {
    if (!s.c.every(t => test(c, t))) continue;
    const S0 = said(c.P), ok = [];
    for (const u of s.l) { const w0 = u.beats[0].who; if (!c.mate && u.beats.some(b => b.who === '곁' && !b.c.length)) continue; if (!u.c.every(t => test(c, t, w0))) continue; const v = u.beats.filter(b => (b.who !== '곁' || c.mate) && (!b.c || b.c.every(t => test(c, t, b.who)))).map(b => [b, voice(c, b.who, b.t)]); if (v.some(x => x[1] == null)) continue; ok.push({ u, v, sc: score(u.c), old: S0[u.id] ? 1 : 0 }); }
    const hi = Math.max(-9, ...ok.map(x => x.sc)), band = ok.filter(x => x.sc >= hi - 1.5), base = band.some(x => x.u.c.some(t => TIGHT.test(t))) ? band : ok; // 그 사정에 맞춰 쓴 줄이 있으면, 이미 나왔더라도 사정이 다른 바탕 줄로 내려가지 않는다
    let l = base.filter(x => !x.old); if (!l.length) { if (!s.must) continue; l = base; } if (!l.length) { if (s.must) throw Error(`뽑기 빈칸 ${c.sc.key} ${s.n}`); continue; }
    // 한 장면에서 같은 이야깃거리(내 힘, 내 돈…)를 두 칸이 되풀이하지 않게 한 번 나온 것은 뒤로 민다
    for (const x of l) if (x.u.c.some(t => t[0] !== '!' && c.topics.has(topic(t))) && !x.u.c.some(t => /^(판|나온말|지난):|^살려줬음$|^원수$/.test(t))) x.sc = Math.min(x.sc, 0.5);
    const top = Math.max(...l.map(x => x.sc)), z = l.filter(x => x.sc >= top - 1.5), k = pickW(c.P, z, x => Math.pow(2, x.sc - top));
    S0[k.u.id] = 1; if (k.u.tag) c.tags.add(k.u.tag); if (k.v.some(([b]) => b.who !== '서술' && b.who !== '나')) for (const t of k.u.c) if (t[0] !== '!' && topic(t)) c.topics.add(topic(t)); // 남이 입에 올린 것만 센다
    if (D.trace) D.trace.push({ slot: s.n, c: k.u.c, n: ok.length, id: k.u.id, at: out.length, len: k.v.length });
    for (const [b, t] of k.v) out.push(b.who === '서술' ? ['nar', t] : [b.who === '그' ? c.sc.who : b.who === '나' ? 'me' : b.who === '곁' ? 'mate' : b.who, b.lead ? lead(c, b) : '', t]);
  }
  return out;
};
// 몸짓만 적으면 누가 했는지 붙인다. 「{n|이가} …」처럼 임자가 있으면 그대로 둔다
const lead = (c, b) => { const k = b.who === '그' ? c.sc.who : b.who === '곁' ? 'mate' : b.who, t = F(c, b.lead); return b.who === '나' || c.x.label[k] && (t.startsWith(c.x.label[k]) || ['이', '가', '은', '는'].some(j => t.includes(c.x.label[k] + j))) || /\{\w+(?:\|(?:이가|은는|이서)|\})/.test(t) || !c.x.label[k] || /^(?:[가-힣]+ )?[가-힣]+의 (?:[가-힣]+ )?[가-힣]+(?:이|가|은|는) /.test(t) || /^(주인|도박장 주인|두목|낫을 든 장정|낫 든 장정|장정|고개 아래|맨 뒤)/.test(t) ? t : `{${k}|이가} ${t}`; };
D.start = function (x, sc) {
  const c = x._draw = D.ctx(x, sc); if (!c) return null;
  { const m = x.cast.mate || (x.label.mate && x.label.mate !== '동행' ? null : L.SITU.mate(c.P, sc.key, { not: Object.values(x.cast).filter(v => v && v.name) })); /* 장면이 짝의 이름을 mate로 쓰고 있으면 덮지 않는다 */ if (m && m !== c.n) { c.mate = x.cast.mate = m; x.label.mate = m.name; c.mnv = NV.ctx(c.P, m); } }
  const l = sc.pan.filter(p => p.c.every(t => test(c, t))).map(p => ({ p, s: score(p.c) })), top = Math.max(-1, ...l.map(q => q.s)), z = l.filter(q => q.s === top);
  c.pan = z.length ? pickW(c.P, z, () => 1).p.n : null; x.판 = c.pan; return c;
};
D.open = (x, sc) => { const c = D.start(x, sc); return c ? D.fill(c, sc.open.slots) : null; };
// 길마다 성립 조건([…])과 나올 무게(무게 줄 × 뜻마다의 표)를 가진다. 몇 개를 어떻게 뽑는지는 src/engine/events/pool.js
D.ways = function (x, sc, ways, old, key) {
  const c = x._draw, out = [];
  for (const o of ways) {
    if (!o.c.every(t => test(c, t))) continue;
    const b = o.old ? old.find(q => q.id === o.old) : null; if (o.old && (!b || b.if && !b.if(x))) continue;
    const l = o.says.filter(s => s.c.every(t => test(c, t))).map(s => ({ t: label(c, s.t), s: score(s.c) })).filter(s => s.t).sort((p, q) => q.s - p.s), top = l.filter(s => s.s === (l[0] || {}).s);
    const t = top.length ? pickW(c.P, top, () => 1).t : b ? b.t : null; if (!t) continue;
    const w = o.w.reduce((a, q) => (q.c.every(t => test(c, t)) ? a * q.m : a), 1) * (1 + 0.15 * score(o.c));
    out.push({ w, o: Object.assign({}, b || {}, { id: o.id, t, hint: o.hint || (b && b.hint) || '', me: o.c.some(q => q[0] !== '!') ? 1 : 0, if: undefined, dr: 1, k: o.k || undefined, odd: o.odd || undefined, core: o.core, base: o.base },
      o.ck ? { c: o.ck[0], dc: o.ck[1] } : {}, { res: (x2, good, st) => D.res(x2, o, b, good, st) }) });
  }
  if (key === sc.key && L.MEANS && !ways.some(o => o.k)) for (const m of L.MEANS.open(x, ...sc.key.split('/'))) if (!out.some(q => q.o.t === m.t) && !(DO[sc.key] && (DO[sc.key].drop ? DO[sc.key].drop(c) : []).includes(m.id))) out.splice(Math.max(1, out.length - 1), 0, { w: 1, o: Object.assign({}, m, { me: 1, dr: 1 }) });
  c.all = out.map(q => q.o); // 점검 도구가 본다
  const got = L.POOL.choose(c.P, c.n, key, out.map(q => ({ id: q.o.id, t: q.o.t, k: q.o.k || null, w: q.w, base: q.o.base, core: q.o.core, odd: q.o.odd })));
  return got.map(g => out[g.i].o);
};
D.opts = function (x, sc, old) { if (!x._draw) return null; x._old = old; x.drawn = true; return D.ways(x, sc, sc.opts, old, sc.key); };
// 두세 번 주고받는 장면: 길이 「이음 이름」을 가지면 「마디 이름」의 글과 길로 이어진다. 처음 나온 말(나온말:)과 앞에서 고른 길(고른:)을 뒤에서 조건으로 쓸 수 있다
D.node = (x, sc, n) => { const q = sc.nodes[n]; if (!q) throw Error(`없는 마디 ${sc.key} ${n}`); return { open: () => { x._draw.topics = new Set(); return D.fill(x._draw, q.slots); }, opts: q.opts.length ? () => D.ways(x, sc, q.opts, x._old || [], sc.key + ':' + n) : undefined, nd: n }; };
// 싸움이 끝난 뒤의 글도 처지에 맞게 갈아 끼운다. 셈(기록·죽음)은 싸움이 이미 했으므로 글과 값만 바꾼다
D.afterPart = (c, o, k) => { const q = o.after && (o.after[k] || k === '죽인' && o.after.이긴); if (!q) return null; c.topics = new Set(); const beats = D.fill(c, q.slots), fx = q.fx.filter(f => f.c.every(t => test(c, t))).map(f => ({ s: score(f.c), t: f.t })).sort((p, z) => z.s - p.s)[0]; return { beats, fx: fx ? fx.t : null }; };
const after = (c, o, g) => function* (x, P) { const n0 = P.fights || 0, w0 = P.wins || 0; let r = yield* g(x, P); if (!P.alive) return r; if (!r) { if ((P.fights || 0) === n0) return r; r = { bad: (P.wins || 0) === w0 }; } if (r.back) return r; /* 싸우기 전에 물러섰으면 이긴 글도 진 글도 아니다. 물러선 글을 그대로 낸다 */ /* 옛 길 가운데는 지면 아무것도 돌려주지 않는 것이 있다 */ let q = null; try { q = D.afterPart(c, o, r.bad ? '진' : c.n.alive === false ? '죽인' : '이긴'); } catch (e) { if (D.strict) throw e; } return q && q.beats.length ? Object.assign({}, r, { open: q.beats }, q.fx ? { fx: q.fx } : {}) : r; };
D.res = function (x, o, b, good, st) {
  const c = x._draw; c.good = good; c.took.add(o.id); const nx = o.next.find(q => q.c.every(t => test(c, t))); c.topics = new Set(); /* 고른 뒤에는 이야깃거리를 새로 센다 */ const beats = D.fill(c, o.slots), r = b && b.res ? b.res(x, good, st) || {} : {};
  const fx = o.fx.filter(f => f.c.every(t => test(c, t))).map(f => ({ s: score(f.c), t: f.t })).sort((p, q) => q.s - p.s)[0], go0 = o.go && DO[c.sc.key] && DO[c.sc.key][o.go] || (o.after ? r.go : null), go = o.after && go0 ? after(c, o, go0) : go0;
  const plus = o.plus.filter(f => f.c.every(t => test(c, t))).flatMap(f => f.t); // 덤: 값이나 옛 길의 셈을 덮지 않고 더한다(얻는 특성)
  // 새 글이 있으면 옛 길의 글은 쓰지 않고 그 길의 일(싸움·셈)만 잇는다
  return Object.assign({}, r, beats.length ? { beats } : {}, fx || plus.length ? { fx: (fx ? fx.t : r.fx || []).concat(plus) } : beats.length && b ? { fx: r.fx || [] } : {}, go ? { go } : {}, nx ? { next: () => (c.P.alive ? D.node(x, c.sc, nx.n) : null) } : {}, { cls: r.cls || (good ? 'ok' : 'ng'), mark: Object.assign({}, r.mark || {}, { pan: c.pan }, Object.fromEntries(o.mark.map(k => [k, 1]))) });
};
// 주연 대본(src/engine/activities/leadev.js)의 ? 줄: 이어진 ? 줄은 한 칸이다. 조건이 가장 많이 맞는 줄에서 하나를 뽑는다
D.lead = function (P, c, l, okf) {
  const S0 = said(P), z = l.filter(x => !x.cond || okf(c, x.cond)).map(x => ({ x, id: 'l' + NV_hash(x.t), s: x.cond ? x.cond.split(/[&,]/).filter(t => t.trim()[0] !== '!').length : 0 })), f = z.filter(q => !S0[q.id]), y = f.length ? f : z; if (!y.length) return null;
  const top = Math.max(...y.map(q => q.s)), k = pickW(P, y.filter(q => q.s === top), () => 1); S0[k.id] = 1; return k.x;
};

// ---------- 옛 장면 위에 세우기 ----------
D.install = function () {
  for (const key of Object.keys(D.index())) {
    const [id, hid] = key.split('/'), A = (G.ACTS || {})[id], h = A && A.happen.find(x => x.id === hid); if (!h || h._draw0) continue;
    const o0 = h.open, p0 = h.opts, prep = h.prep; h._draw0 = { open: o0, opts: p0 };
    if (DO[key] && DO[key].prep) h.prep = c => { if (prep) prep(c); if (c.P.v2) DO[key].prep(c); };
    h.open = c => { c._draw = null; if (c.P.v2 && !D.off) try { const b = D.open(c, D.scene(key)); if (b && b.length) { c.fix = c.fixDraw || null; return b; } } catch (e) { if (D.strict) throw e; c._draw = null; } return typeof o0 === 'function' ? o0(c) : o0; };
    h.opts = c => { const old = p0 ? p0(c) : []; if (c._draw) try { const l = D.opts(c, D.scene(key), old); if (l && l.length >= 2) return l; } catch (e) { if (D.strict) throw e; c._draw = null; } c.drawn = false; return old; };
  }
};
D.test = test; D.score = score; D.known = t => { t = t.replace(/^!/, ''); let m; if (/^(판|나온말|지난|고른|값):./.test(t) || t === '동행') return true; if ((m = t.match(/^(모름|앎):(.+)$/))) return !!NEED[m[2]] && D.known(m[2]); if ((m = t.match(/^곁:(.+)$/))) return /^그[남여]$/.test(m[1]) || L.SITU.known(m[1]); if (t.includes('/') && !t.includes(':')) return t.split('/').every(D.known); return !!C[t] || !!NV.COND[t] || L.SITU.known(t) || /^(그나이|해):\d+/.test(t) || /^(뒤|난):/.test(t); }; D.NEED = NEED; D.ready = () => D.install();
})(typeof window !== 'undefined' ? window : globalThis);
