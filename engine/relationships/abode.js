// 내 거처와 식구의 거처·생사 상태 칸(2026-12-22 삶 QA K04·K09·K17).
// 문구가 이 칸을 읽는다: 떠돌이·귀향 문구, 고향 판정, 한 해 요약, 「빈 안방」, 「식구와 벗 곁에서」, 부모의 무덤·기일·꿈.
//
// 내 거처 P.abode
//   born     난 고을(P.birthHome)
//   settled  지금 사는 집이 있는 고을(P.home). 길을 떠나도 집은 그대로다
//   since    그 집에 든 해
//   left     난 고을을 실제로 떠난 적이 있는가(한 해라도 다른 고을에 있었으면 참). leftY는 처음 떠난 해
//   back     난 고을로 돌아와 산 해의 수(이어서). 떠나면 0으로 돌아간다
//   trail    해마다 머문 고을(최근 것만)
// 식구 상태 kinState(P, n)
//   '한집' 나와 한 고을 한 지붕 아래 산다 / '따로' 산 채 떨어져 산다 / '끌려감' 붙잡히거나 행방을 모른다
//   '넘김' 내가 남의 손에 넘겼다(죽지 않았다) / '죽음' 죽었다
// 자식을 누가 기르는가 raiser(P, n): '나' '짝' '사문' '친가' '제 살림'(다 자람)
(function (G) {
'use strict';
const L = G.LIFE, AB = L.AB = {}, I = () => L._in;
const has = (n, ...l) => (n.rels || []).some(r => l.includes(r));
const KIN = ['아버지', '어머니', '형제자매', '배우자', '자식'];
const isKin = n => n && KIN.some(r => (n.rels || []).includes(r));

// ---------- 내 거처 ----------
AB.state = function (P) {
  const a = P.abode || (P.abode = { born: P.birthHome || P.home || P.place, settled: P.home || P.place, since: P.year, left: false, leftY: null, back: 0, trail: [] });
  if (!a.born) a.born = P.birthHome || P.home || P.place;
  if (P.home && a.settled !== P.home) { a.settled = P.home; a.since = P.year; }
  if (P.place && a.born && P.place !== a.born && !a.left) { a.left = true; a.leftY = P.year; }
  return a;
};
// 해가 끝날 때 부른다(engine/life.js 한 해 끝). 이해 머문 고을을 남기고, 고향에서 이어 산 해를 센다
AB.year = function (P) {
  const a = AB.state(P), t = a.trail, last = t[t.length - 1];
  if (!last || last.y !== P.year) t.push({ y: P.year, at: P.place, moved: P.movedY === P.year }); if (t.length > 12) t.shift();
  a.back = AB.atHome(P) ? (a.back || 0) + 1 : 0;
};
AB.born = P => AB.state(P).born;
AB.everLeft = P => AB.state(P).left;
// 고향에 있는가: 난 고을에 있어야 고향이다. 같은 도 안의 다른 고을은 고향이 아니다(05c 숭산 → 주선진에 「고향에서 세 해」)
AB.atHome = P => { const b = AB.born(P); return !!b && P.place === b; };
// 이해에 고을을 옮기지 않았는가. 옥·포로는 몸이 묶였다
AB.stayed = P => !!(P.jail || P.captivity) || P.movedY !== P.year;
// 고향을 떠나지 않은 토박이인가
AB.native = P => !AB.everLeft(P) && AB.atHome(P);

// ---------- 식구 ----------
const adult = n => n.age != null && n.age >= 16;
// 식구가 사는 고을. 짝과 어린 자식은 내 집에 산다. 혼인 전 고을이 n.home에 남아 있는 일이 많아 그 칸을 믿지 않는다
AB.kinHome = function (P, n) {
  if (has(n, '배우자') || (has(n, '자식') && !adult(n) && !n.fid)) return n.apart ? (n.home || null) : (P.home || P.place);
  return n.home || P.home || P.place;
};
AB.kinState = function (P, n) {
  if (!n) return null;
  if (n.handedOver) return '넘김';
  if (n.alive === false) return '죽음';
  if (n.captive || n.missing || n.gone) return '끌려감';
  if (n.apart || n.far) return '따로';
  if (P.jail || P.captivity) return '따로';
  return AB.kinHome(P, n) === P.place ? '한집' : '따로';
};
AB.kin = P => (P.bonds || []).filter(isKin);
AB.together = P => AB.kin(P).filter(n => AB.kinState(P, n) === '한집');
// 직접 물건을 건네는 자리. 길 위에서는 고향의 식구가 아니라 실제 동행자만 곁에 있다.
AB.present = (P, n) => {
  if (!n || n.alive === false || n.captive || n.missing || n.gone || n.jail) return false;
  if (P.road) return n.id === P.comp || (P.road.with || []).includes(n.id);
  return AB.kinState(P, n) === '한집';
};
AB.alive = P => AB.kin(P).filter(n => ['한집', '따로'].includes(AB.kinState(P, n)));
AB.raiser = function (P, n) {
  if (!n || !has(n, '자식') || n.alive === false) return null;
  if (adult(n)) return '제 살림';
  if (n.fid != null && n.home && n.home !== P.home) return '사문';
  if (AB.kinState(P, n) === '한집') return '나';
  const sp = P.spouse && P.spouse.alive !== false && !P.spouse.handedOver ? P.spouse : null;
  if (sp && !sp.apart) return '짝';
  return '친가';
};
// 「빈 안방」: 죽은 부모가 살던 집에 남은 부모가 그대로 살면 안방은 비지 않는다
AB.roomEmpty = function (P, dead) {
  const other = (P.bonds || []).find(b => b !== dead && (has(b, '아버지') || has(b, '어머니')) && b.alive !== false && !b.captive && !b.missing && !b.gone && !b.handedOver);
  return !(other && !other.apart && (other.home || P.home) === (dead.home || P.home));
};

// ---------- 문구가 상태를 읽는 자리 ----------
// 부모를 두고 하는 말이 생사를 전제할 때: 무덤·산소·기일·꿈에 보임은 그 부모가 죽었을 때만
const P_DEAD = [
  [/(?:^|[^제그저네])\s?(?:아버지|아버님)(?:의)? ?(?:무덤|산소|묘소|기일|제삿날)|아비 무덤|네 아비가? 꿈에|아버지가 꿈에|아버지는 꿈에도/, ['아버지']],
  [/(?:^|[^제그저네])\s?(?:어머니|어머님|엄마)(?:의)? ?(?:무덤|산소|묘소|기일|제삿날)|어미 무덤|네 어미가? 꿈에|어머니가 꿈에|엄마는 꿈에도|어머니는 꿈에도/, ['어머니']],
  [/부모(?:님)?의? ?(?:무덤|산소|묘소|기일)|「부모의 무덤」/, ['아버지', '어머니']],
];
const parentDead = (P, r) => (P.bonds || []).some(b => has(b, r) && b.alive === false && !b.handedOver);
// 첫 기일이 오기 전에 「해마다」를 쓰지 않는다
const YEARLY_GRAVE = /해마다[^.。"]{0,30}(?:기일|무덤|산소|오시더이다)|(?:기일|무덤|산소)[^.。"]{0,30}해마다/;
AB.textOk = function (P, t) {
  t = String(t || ''); if (!t) return true;
  for (const [re, rels] of P_DEAD) if (re.test(t) && !rels.some(r => parentDead(P, r))) return false;
  if (YEARLY_GRAVE.test(t) && /아버지|어머니|아비|어미|부모|엄마/.test(t)) {
    const dead = (P.bonds || []).filter(b => (has(b, '아버지') || has(b, '어머니')) && b.alive === false && b.died != null);
    if (!dead.length || dead.every(b => P.year - b.died < 2)) return false;
  }
  // 귀향: 난 고을을 떠난 적 없는 사람에게 「오랜만에 고향」「고향 마을은 많이 변해」는 없다
  if (/고향 마을은 많이 변해|오랜만에 고향|몇 해 만에 고향|고향 땅을 다시 밟|알아보지 못하는 고향|수십 년 만에 (?:고향|돌아)|고향에 돌아오니/.test(t) && !AB.everLeft(P)) return false;
  // 한곳에 사는 사람에게 「혼자 다니는 꼴」은 없다
  if (/혼자 다니는 꼴|떠돌이 신세|떠도는 몸|길 위에서 늙/.test(t) && AB.native(P)) return false;
  // 함께 사는 식구가 없는데 식구를 데리고 피하거나 식구 얼굴을 세는 말
  if (/식구를 데리고|가족을 데리고|식구부터 숨긴|식구들 얼굴을 하나하나|식구들을 깨워/.test(t) && !AB.together(P).length) return false;
  return true;
};
// 장면 대본(data/scenebook*.js)의 본문도 함께 본다. 장면 글은 고른 뒤에 갈아 끼워지기 때문이다(engine/life.js premOf와 같은 방식)
const tplText = t => { const sc = L.SCENES && t.id && L.SCENES[t.id]; return [t.n, t.s, t.at].concat(sc && sc.s ? [].concat(sc.s) : []).filter(x => typeof x === 'string').join(' '); };
const chText = c => typeof c === 'string' ? c : Array.isArray(c) ? String(c[0] || '') : c && typeof c.t === 'string' ? c.t : '';

// 사건 문턱(engine/relationships/continuity.js CONT.allowed)에 걸어 둔다. 본문이 상태와 어긋나면 사건이 오지 않는다
if (L.CONT && L.CONT.allowed && !L.CONT._abode) {
  const prev = L.CONT.allowed; L.CONT._abode = true;
  L.CONT.allowed = function (P, t) { return AB.textOk(P, tplText(t || {})) && prev.call(this, P, t); };
}
// 선택지 하나만 어긋나면 그 선택지만 뺀다(둘은 남긴다)
if (L.CONT && L.CONT.before && !L.CONT._abodeCh) {
  const prev = L.CONT.before; L.CONT._abodeCh = true;
  L.CONT.before = function (P, t) {
    const x = prev.call(this, P, t);
    if (!x || !Array.isArray(x.ch) || x.ch.length < 3) return x;
    const keep = x.ch.filter(c => AB.textOk(P, chText(c)));
    return keep.length >= 2 && keep.length < x.ch.length ? Object.assign({}, x, { ch: keep }) : x;
  };
}
// 식구가 곁에 있는가(engine/relationships/continuity.js CONT.nearFamily): 짝·어린 자식은 혼인 전 고을이 아니라 내 집에 산다
if (L.CONT && L.CONT.nearFamily && !L.CONT._abodeNear) {
  const prev = L.CONT.nearFamily; L.CONT._abodeNear = true;
  L.CONT.nearFamily = function (P) {
    const out = prev.call(this, P), seen = new Set(out);
    for (const n of AB.together(P)) if (!seen.has(n)) out.push(n);
    return out;
  };
}
// 평소 말(engine/relationships/npcsay.js NV.guard)도 같은 문턱을 지난다
if (L.NV && L.NV.guard && !L.NV._abode) {
  const prev = L.NV.guard; L.NV._abode = true;
  L.NV.guard = function (c, t) { return prev.call(this, c, t) && (!c || !c.P || AB.textOk(c.P, t)); };
}
// 한 해 요약(engine/events/depth.js D.vary): 고을을 옮기지 않은 해에 「강호를 떠돌았다」를 적지 않는다
const STAY_LINES = ['이해에는 멀리 나서지 못했다. 고을 둘레의 길만 오갔다.', '떠날 채비만 하다 한 해가 갔다. 고을 어귀를 벗어난 날이 손에 꼽혔다.', '이해에는 고을 안팎의 일거리를 찾아다녔다. 먼 길은 다음으로 미뤘다.'];
if (L.D && L.D.vary && !L.D._abode) {
  const prev = L.D.vary; L.D._abode = true;
  L.D.vary = function (P, k, t) {
    if (k === '유람' && AB.stayed(P)) { const n = P.flags.stayLineN = ((P.flags.stayLineN || 0) + 1) % STAY_LINES.length; return STAY_LINES[n]; }
    return prev.call(this, P, k, t);
  };
}
// 「사람과 함께」 방침의 말: 함께 사는 식구가 없으면 「식구와 벗」이라 부르지 않는다
AB.peopleWord = function (P, w) {
  if (!Array.isArray(w)) return w;
  if (AB.together(P).length) return w;
  return w.map(x => typeof x === 'string' ? x.replace(/식구와 벗/g, '벗과 가까운 이들').replace(/식구·벗·제자/g, '벗·제자') : x);
};
})(typeof window !== 'undefined' ? window : globalThis);
