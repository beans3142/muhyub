// 사건 체계(2026-12-13 사용자: 메인·서브·공통·직업·필수 같은 갈래와 연계형·암시형 같은 꼴을 체계적으로, 지역·특성·명성·경지·직책·풍모와의 연관으로).
// 모든 갈림길에 다섯 축을 붙인다. 갈래(cls)·꼴(form)·단계(sub)·연관(who)·무게(rank). 분류는 엔진 안에서만 쓰고 화면에 내지 않는다.
// 1) 출처: 질문이 어느 사건에서 나왔는지 engine/life.js가 생성기 이름을 쌓는다(LIFE.srcOf). 여기서 engine 모듈(LIFE.X)의 생성기도 같은 식으로 감싼다.
// 2) 갈래: 사건 틀(LIFE.TPL)은 틀의 데이터(src·need·who·at)에서 갈래와 연관을 읽고, 엔진이 만드는 갈림길은 v2/data/evtax.js 표를 따른다.
//    싸움·난전·담판처럼 사건 안의 작은 갈림길은 바깥 사건의 갈래를 따른다.
// 3) 단계: 전란·마교·사도련 같은 큰 사건에 닿는 사건은 그 큰 사건과의 해 차이로 전조·출정·행군·현장·여파를 정한다. 그 밖은 평시.
// 4) 무게: 필수 5 · 메인 4 · 연관이 짙은 서브·문파·직업·인연 3 · 연관이 옅은 2 · 공통 1. 붐비는 해에는 무게 낮은 사건부터 덜 뽑는다(pickTpl 가중치).
(function (G) {
const LIFE = G.LIFE, V2 = G.V2;
const GenF = Object.getPrototypeOf(function* () {}).constructor;
// ---------- 1. 출처 ----------
function wrapObj(o, pre) {
  for (const m of Object.keys(o)) { const f = o[m]; if (!(f instanceof GenF) || f._srcW) continue; const id = pre + m;
    const w = function* (P) { const n = LIFE.srcPush(P, id === 'D.slot' ? 'd:' + arguments[1] : id === 'C.month' ? 'chain:' + ((P && P.chain && P.chain.id) || '') : id === 'V2.arcScene' ? 'arc:' + ((arguments[1] && arguments[1].id) || '') : id); try { return yield* f.apply(this, arguments); } finally { LIFE.srcPop(P, n); } };
    w._srcW = true; o[m] = w; }
}
function wrapMods() {
  if (!LIFE.srcPush) return;
  for (const k of Object.keys(LIFE)) { const o = LIFE[k]; if (!o || typeof o !== 'object' || Array.isArray(o) || k === '_in') continue; wrapObj(o, k + '.'); }
  wrapObj(V2, 'V2.');
}
wrapMods();
const run0 = LIFE.run;
LIFE.run = function* (P) { wrapMods(); return yield* run0.apply(this, arguments); };
V2.wrapSrc = wrapMods;

// ---------- 2. 갈래·꼴·연관·무게 ----------
const T = G.V2_EVTAX, SKIP = new Set(T.SKIP), FRAME = T.FRAME, WAR_FRAMES = new Set(T.WAR_FRAMES);
const NEED_AX = { ph: '처지', pmMax: '풍모', realm: '경지', tierUp: '경지', bigWin: '경지', fame: '명성', infamy: '악명', career: '생업', rung: '직책', rankMin: '직책', member: '소속', lad: '소속', fid: '소속', fcat: '소속', side: '소속', force: '소속', nofid: '소속',
  nomember: '처지', heir: '태생', tag: '태생', rel: '인연', traitsAny: '특성', align: '성향', range: '지역', region: '지역', pm: '풍모', seat: '직책', age: '나이' };
const COND_AX = [[/^rung|^rank|^ftier/, '직책'], [/^fame/, '명성'], [/^infamy/, '악명'], [/^trait:|^blade/, '특성'], [/^풍모:|^pm/, '풍모'], [/^biz|^career:/, '생업'], [/^arts|^realm|^noArts/, '경지'],
  [/^force|^og:|^member|^union|^school|^sp/, '소속'], [/^home:|^산$|^물$|^진$|^region|^place/, '지역'], [/^kids|^kin:|^married|^sib|^disciple/, '인연'], [/^poor|^rich|^wealth|^jail|^wanted|^hurt/, '처지'],
  [/^house|^bghome|^고아|^피란민|^떠돌이|^역졸/, '태생'], [/^align/, '성향'], [/^female|^male/, '성별'], [/^age/, '나이']];
const WEAK = new Set(['나이', '성별', '철']);
function tplTax(t) {
  if (t._tax) return t._tax;
  const [cls0, base] = T.SRC[t.src] || ['공통', 1], who = new Set(), n = t.need || {};
  for (const k of Object.keys(n)) if (NEED_AX[k]) who.add(NEED_AX[k]);
  const cond = String(n.cond || ''); let back = false;
  for (const tok of cond.split(/[\s,&|()]+/)) { const k = tok.replace(/^!/, ''); if (/^(flag:|did:|latey|since:|yy:)/.test(k)) back = true; for (const [re, ax] of COND_AX) if (re.test(k)) { who.add(ax); break; } }
  if (t.who && (t.who.k === 'known' || t.who.rel)) who.add('인연');
  if (n.mon) who.add('철');
  const strong = [...who].filter(x => !WEAK.has(x)).length;
  const chs = JSON.stringify(t.ch || []);
  const form = back || t.src === '후속' ? '회수형' : t.who && (t.who.k === 'known' || t.who.k === 'family') || n.rel ? '연계형' : /thread:|follow|"fu"|hook|flag:/.test(chs) ? '분기형' : (t.ch || []).length <= 1 || t.src === '소문' || n.wst === 'soon' || [].concat(n.ph || []).includes('전조') ? '암시형' : '단발형'; // 전쟁이 오기 전의 낌새는 암시형
  let cls = cls0, rank = base;
  if (rank < 4) rank = strong >= 2 ? Math.max(rank, 3) : strong === 1 ? Math.max(Math.min(rank, 3), 2) : Math.min(rank, 1);
  if (cls === '서브 스토리' && strong === 0) cls = '공통';
  if (cls === '직업' && rank < 2) rank = 2;
  const war = t.src === '세계' || t.src === '큰' || T.WAR_RE.test(t.n || '') || !!(G.WARBOOK && G.WARBOOK.includes(t)) || !!(n.ph || n.war || n.wst);
  return (t._tax = { cls, form, rank, who: [...who], strong, war, fight: /싸움|"c":"싸움|death:/.test(chs), src: 'tpl:' + t.id });
}
let TPL_ID = null;
function tplById(id) { if (!TPL_ID || TPL_ID._n !== (LIFE.TPL || []).length) { TPL_ID = {}; for (const t of LIFE.TPL || []) if (t && t.id) TPL_ID[t.id] = t; TPL_ID._n = (LIFE.TPL || []).length; } return TPL_ID[id]; }
// 사람의 눈길이 오가는 자리: 풍모가 높으면 잦고 낮으면 드물다
const LOOKS_RE = /여인|낭자|기녀|규수|아가씨|공자|과부|미인|혼담|중매|연모|정인|기루|연회|잔치|시회/;
function looksTpl(t) { if (t._looks == null) t._looks = ['연애', '풍모'].includes(t.src) || LOOKS_RE.test((t.n || '') + ' ' + ((t.who && t.who.r) || '') + ' ' + (t.at || '')); return t._looks; }
function frameTax(f) {
  if (FRAME[f]) return FRAME[f];
  const pre = f.replace(/^([a-z]+:).*$/, '$1');
  return pre !== f && FRAME[pre] ? FRAME[pre] : null;
}
// ---------- 3. 단계: 큰 사건(전쟁)과의 해 차이 ----------
let WARS = null;
function wars() {
  if (WARS) return WARS; WARS = [];
  const B = (G.V2_WORLD && G.V2_WORLD.BIG) || [];
  for (const b of B) { if (!b.war || b.war[b.war.length - 1] === 'end') continue; const key = b.war.slice(0, 2).join('|');
    const e = B.find(x => x.war && x.war[x.war.length - 1] === 'end' && x.war.slice(0, 2).join('|') === key && x.y >= b.y);
    WARS.push({ id: b.id, y: b.y, end: e ? e.y : b.y + 3, at: b.at, to: b.to || [], endId: e && e.id }); }
  return WARS;
}
function warFor(P, ids) {
  const side = V2.mySide ? V2.mySide(P) : null, pl = G.PLACES2[P.place] || {}, y = P.year;
  const mine = w => w.to.includes('all') || (side && w.to.includes(side)) || (pl.r && w.to.includes(pl.r));
  const near = w => { const a = G.PLACES2[w.at]; return !!(a && pl.r && a.r === pl.r); };
  const L = wars().filter(w => mine(w) && (!ids || [].concat(ids).includes(w.id)));
  const cur = L.find(w => w.y <= y && y <= w.end); if (cur) return { w: cur, ph: near(cur) ? '현장' : '전조' };
  const soon = L.filter(w => w.y > y && w.y - y <= 2).sort((a, b) => a.y - b.y)[0]; if (soon) return { w: soon, ph: '전조' };
  const past = L.filter(w => w.end < y && y - w.end <= 4).sort((a, b) => b.end - a.end)[0]; if (past) return { w: past, ph: '여파' };
  return null;
}
function phaseOf(P, v, base, S) {
  const k = String(v.ask || '');
  const onWar = !!(P.chain && !P.chain.paused && P.chain.id === 'war') || S.includes('chain:war');
  const warTouch = base.war || S.some(f => WAR_FRAMES.has(f)) || T.WAR_RE.test(k);
  if (!warTouch) return null;
  const wf = warFor(P);
  if (onWar) return { ph: /가는 길|행군|보급/.test(k) ? '행군' : '현장', of: wf && wf.w.id };
  if (wf && (/차출|출정|출병|명단|부름|모집|징집|용병/.test(k) || S.includes('warCall') || S.includes('mercenary'))) return { ph: '출정', of: wf.w.id };
  return wf ? { ph: wf.ph, of: wf.w.id } : null;
}
// ---------- 갈림길 하나의 다섯 축 ----------
const unknown = V2.EVTAX_UNKNOWN = {};
const PH = new Set(['전조', '출정', '행군', '현장', '여파']);
// 할 일 고르기(일과)에서 고른 일이 낳은 갈림길: 메뉴가 아니라 그 일의 갈래를 쓴다
const MENU = /^(이번 달 할 일|앞으로 몇 해|가게|올해 찾아갈 사람)$/;
function actTax(P, v) { const k = String(v.ask || ''); if (/설욕|원수|복수/.test(k)) return { cls: '인연', form: '회수형', rank: 3, who: ['인연'] }; if (/제자|입문|수하로/.test(k)) return { cls: '문파', form: '분기형', rank: 3, who: ['소속', '직책'] }; if (P.member || P.force) return { cls: '문파', form: '단발형', rank: 3, who: ['소속', '직책'] }; if (P.career) return { cls: '직업', form: '단발형', rank: 2, who: ['생업'] }; return { cls: '서브 스토리', form: '단발형', rank: 2, who: ['처지'] }; }
V2.taxOf = function (v, P) {
  const S = LIFE.srcOf ? LIFE.srcOf(P) : [];
  let base = null, src = null;
  for (let i = S.length - 1; i >= 0 && !base; i--) {
    const f = S[i]; if (SKIP.has(f) || /^SC\./.test(f) || /^tplb:/.test(f)) continue;
    if (f.startsWith('arc:')) { const a = V2.ARC_BY_ID && V2.ARC_BY_ID[f.slice(4)]; if (a) { base = { cls: a.cls || '서브 스토리', form: a.form || '단발형', rank: a.rank || 3, who: Object.keys(a.who || {}), strong: 1, war: !!a.camp, arcPh: PH.has(a.sub) ? a.sub : null, of: a.of || null }; src = f; } continue; }
    if (f.startsWith('tpl:')) { const t = tplById(f.slice(4)); if (t) { base = tplTax(t); src = f; } continue; }
    const x = frameTax(f); if (x) { base = Object.assign({ strong: x.who.filter(a => !WEAK.has(a)).length, war: WAR_FRAMES.has(f) }, x); src = f; }
    else unknown[f] = (unknown[f] || 0) + 1;
  }
  if (!base) base = { cls: '공통', form: '단발형', rank: 1, who: [], strong: 0, war: false };
  if (base.cls === '일과' && !MENU.test(String(v.ask || ''))) base = Object.assign({ strong: 1, war: false }, actTax(P, v));
  const out = { cls: base.cls, form: base.form, rank: base.rank, who: base.who.slice(), src: src || '-', ph: '평시', of: null };
  if (src && src.startsWith('tpl:')) { const t = tplById(src.slice(4)), pl = G.PLACES2[P.place]; if (t && t.at && pl && G.SEATS && (G.SEATS[pl.t] || []).includes(t.at)) out.who.push('지역'); if (t && looksTpl(t)) out.who.push('풍모'); }
  // 사람이 걸린 갈림길은 인연, 사문의 일은 문파로 다시 본다(출처가 공통일 때만)
  if (out.cls === '공통') { const who = v.who || v.npc; if (who && (who.rels || []).length) { out.cls = '인연'; out.form = '연계형'; out.rank = 2; out.who.push('인연'); }
    else if (P.member && /사문|문파|장문|장로|사형|사저|사제|사매|사부|교두|방주|가주|본산|산문|문규|당주|궁주|채주/.test(String(v.ask || '') + ' ' + String(v.text || '').slice(0, 80))) { out.cls = '문파'; out.rank = 2; out.who.push('소속'); } }
  const ph = base.arcPh ? { ph: base.arcPh, of: base.of } : out.cls === '일과' || /^arc:/.test(out.src) ? null : phaseOf(P, v, base, S);
  if (!ph && out.cls === '메인 스토리' && !['worldYear', 'dreadYear', 'd:v2'].includes(out.src)) out.cls = '서브 스토리';
  if (ph) { out.ph = ph.ph; out.of = ph.of; if (['서브 스토리', '공통', '문파', '직업'].includes(out.cls)) { out.sub0 = out.cls; out.cls = '메인 스토리'; out.rank = Math.max(out.rank, 3); } }
  return out;
};
// ---------- 4. 무게: 뽑기 가중치와 붐비는 해 ----------
const busyN = P => (P._askN && P._askN.y === P.year ? P._askN.n : 0);
LIFE.EVX = {
  // 사건 틀 가중치: 연관이 짙을수록 더 자주, 누구에게나 오는 일은 덜. 큰 사건 언저리(전조·현장·여파)에는 전란에 닿는 사건이 더 자주
  tplW(P, t) {
    // 싸움이 걸린 틀은 연관으로 더 뽑지 않는다(2026-12-13 게이트: 연관 가중을 싸움 틀에도 주니 서른 전에 죽는 생이 17/36에서 21/36으로 늘었다). 생사의 빈도는 경지·자리 쪽 규칙이 정한다
    const x = tplTax(t), fightT = x.fight; let w = fightT ? 1 : 1 + 0.3 * Math.min(4, x.strong);
    if (x.rank <= 1 && busyN(P) >= 5) w *= 0.4;
    if (x.war) { const wf = warFor(P); if (wf) w *= fightT ? 1.15 : wf.ph === '현장' ? 2.5 : 1.8; }
    if (looksTpl(t)) { const pm = P.apt?.풍모 ?? 50; w *= Math.max(0.5, Math.min(2, 1 + (pm - 55) / 45)); }
    return w;
  },
  // 곁가지 칸(해마다 몇 번 꺼낼지 정하는 칸)은 무게에 따라 붐비는 해의 문턱이 다르다
  SLOT_RANK: { incident: 2, single: 2, meet: 2, state: 3, scope: 3, mask: 3, match: 3, heir: 3, career: 3, fitJob: 3, fitBond: 3, sect: 3, life: 3 },
  slotSkip(P, f, cap) { const r = this.SLOT_RANK[f] || 3, n = busyN(P); return r <= 1 ? n >= cap - 3 : r === 2 ? n >= cap - 1 : n >= cap; },
  tplTax, warFor,
  // ver 2 사건 틀의 조건(need): ph 전쟁과의 단계(전조·현장·여파), region 사는 지방, pm/pmMax 풍모, seat 소속 안의 자리(low·mid·high)
  tplOk(P, t) {
    const n = t.need; if (!n) return true;
    if (n.ph || n.war || n.wst) { const wf = warFor(P, n.war); if (!wf) return false; if (n.ph && ![].concat(n.ph).includes(wf.ph)) return false; if (n.war && ![].concat(n.war).includes(wf.w.id)) return false;
      if (n.wst) { const st = P.year < wf.w.y ? 'soon' : P.year <= wf.w.end ? 'on' : 'after'; if (![].concat(n.wst).includes(st)) return false; } }
    if (n.yr && (P.year < n.yr[0] || P.year > n.yr[1])) return false;
    if (n.region) { const pl = G.PLACES2[P.place]; if (!pl || ![].concat(n.region).includes(pl.r)) return false; }
    const pm = P.apt?.풍모 ?? 50;
    if (n.pm != null && pm < n.pm) return false;
    if (n.pmMax != null && pm > n.pmMax) return false;
    if (n.seat) { const r = P.member && !P.flags.ronin ? (P.member.rank || 0) : -1, s = r < 0 ? null : r >= 4 ? 'high' : r >= 2 ? 'mid' : 'low'; if (!s || ![].concat(n.seat).includes(s)) return false; }
    return true;
  },
};
function count(P, x) { const tl = P.v2 && (P.v2.tax = P.v2.tax || { cls: {}, form: {}, ph: {}, rank: {} }); if (!tl) return; tl.cls[x.cls] = (tl.cls[x.cls] || 0) + 1; tl.form[x.form] = (tl.form[x.form] || 0) + 1; tl.ph[x.ph] = (tl.ph[x.ph] || 0) + 1; tl.rank[x.rank] = (tl.rank[x.rank] || 0) + 1; }
// 분류를 갈림길에 붙인다(V2.catOf를 바꾼다. 원정 장면은 제 분류를 그대로 쓴다)
const catOf0 = V2.catOf;
V2.catOf = function (q, P) {
  if (q && q.cat) { const c = catOf0(q, P); if (c && q.arc) c.tax = { cls: q.cat, form: q.form || '단발형', rank: q.rank || 3, who: q.whoAx || [], src: 'arc:' + q.arc, ph: PH.has(q.phase) ? q.phase : '평시', of: q.of || null }; if (c && c.tax) count(P, c.tax); return c; }
  if (!q || !q.ask) return null;
  const x = V2.taxOf(q, P);
  count(P, x);
  return { cat: x.cls, sub: [x.ph !== '평시' ? x.ph : null, x.form].filter(Boolean).join(' · '), of: x.of, why: x.who.length ? '연관: ' + [...new Set(x.who)].join(' · ') : null, tax: x };
};
})(typeof window !== 'undefined' ? window : globalThis);
