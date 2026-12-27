// 이지를 잃는 것(2026-12-06): 마공·사공의 값과 광증. 규칙과 수치: docs/phases/p29-madness.md
//  1. 사공: 초반 성취가 빠르고(×1.3) 기초가 얕아 절정부터 성취 상한·돌파가 막힌다. 성향 해마다 −1, 정파 평판 상한 0.
//  2. 마공: 정파 평판 상한 0. 마기가 짙으면 정파 무인이 알아보고 칼을 뽑는다(낙인: 정파 평판 상한 −50).
//     마공 심법으로 단전을 세운 사람은 생사결에서 사람을 죽이면 그 기운을 빨아들인다(내공·마기가 오른다).
//  3. 광증: 마기·살생·주화입마·큰 충격·타고난 살성이 「광기」를 쌓는다. 살심 → 광증(발작, 선택이 가끔 손을 떠난다)
//     → 이지 상실(광마: 몇 달 동안 피아를 가리지 못하고 날뛴다. 고르는 대신 폭주가 일어난다).
//     되돌아오는 길: 스승·정인의 손, 고승의 정심, 청심단, 폐관 수양, 탈마. 끝: 주화입마로 죽음·폐인·광마로 남음.
//  4. 입마·탈마: 마공 심법이 몸의 중심이고 마기가 깊은 절정 이상은 마기에 먹힐 수 있다(입마). 화경을 앞둔 고수가
//     깨달음과 정신력으로 마기의 고삐를 잡으면 탈마: 부작용이 사라지고 힘은 남는다.
//  5. 가전·독문·비전: 가전은 혈통이면 수련 ×1.2, 아니면 성취 상한 −2. 독문·몰래 익힌 비전을 그 세력 밖에서 펼치면
//     알아보는 눈이 있다. 이듬해 그 세력이 사람을 보낸다. 몰래 익힌 비전이 드러나면 그 세력과 원수가 된다.
(function () {
const I = () => LIFE._in;
const MAD = LIFE.MAD = {};
const pk = (P, l) => l[Math.floor(P.R() * l.length)];
const tg = (d, t) => !!(d && (d.tg || []).includes(t));
const STAGE = ['', '살심', '광증', '이지 상실'];
const TH = [0, 25, 50, 80]; // 광기 문턱
MAD.STAGE = STAGE; MAD.TH = TH;

// 단계마다 몸에 붙는 특성(살며 얻은 것 목록에 보인다)
const T_ = (id, n, e, fx, good) => ({ id: 'mad_' + id, n, e, fx, tier: '후천', c: '후천', good: good == null ? 0 : good, how: '마기·살생·큰 충격', lose: '광기가 가라앉으면' });
const TRAITS = [
  // 마공은 성정부터 바꾼다(2026-12-09 사용자): 조급 → 울화 → 살심. 이지를 잃는 데까지 가는 것은 하승 마공이다
  Object.assign(T_('haste', '조급증', '마기가 성미를 재촉한다. 기다리는 일을 못 견딘다. 지속 −5, 수읽기 −3, 생사결 결단 +2', { check: { 지속: -5, 수읽기: -3 }, resolve: 2 }), { group: 'maTemper' }),
  Object.assign(T_('temper', '울화', '사소한 일에도 속에서 불길이 치민다. 설득 −8, 정신력 −3, 생사결 결단 +5', { check: { 설득: -8, 정신력: -3 }, resolve: 5 }), { group: 'maTemper' }),
  T_('erode', '마기 침식', '마기가 뼛속까지 배었다. 정신력 판정 −5, 생사결 결단 +5', { check: { 정신력: -5 }, resolve: 5 }),
  T_('kill', '살심', '칼을 쥐면 죽이고 싶은 마음이 먼저 인다. 생사결 결단 +5, 설득 −5', { resolve: 5, check: { 설득: -5 } }),
  T_('mad', '광증', '가끔 정신을 놓는다. 지략·수읽기·설득 −10, 주화입마 ×1.3', { check: { 지략: -10, 수읽기: -10, 설득: -10 }, deviate: { mul: 1.3 } }),
  T_('lost', '이지 상실', '피아를 가리지 못한다. 지략·설득 −25, 학식 −15, 생사결 결단 +20', { check: { 지략: -25, 설득: -25, 학식: -15 }, resolve: 20 }),
  T_('ipma', '입마', '마기에 먹혔다. 싸움에서 힘이 솟고(×1.15) 이지가 깎인다. 정신력·성품 −10, 성향 해마다 −2', { check: { 정신력: -10, 성품: -10 } }),
  T_('talma', '탈마', '마기의 고삐를 잡았다. 마공의 부작용이 사라지고 힘은 남았다. 정신력 +10, 주화입마 ×0.7', { check: { 정신력: 10 }, deviate: { mul: 0.7 } }, 1),
];
{ const L = (window.TRAITS_LIFE = window.TRAITS_LIFE || []); for (const t of TRAITS) if (!L.some(x => x.n === t.n)) L.push(t); }

function st(P) { return P.mad || (P.mad = { pts: 0, lv: 0, max: 0, rage: 0, rages: 0, fits: 0, heal: 0, absorb: 0, dok: 0, seen: 0, dead: [] }); }
MAD.st = st;
const hasT = (P, n) => P.traits.some(t => t.n === n);
function setTrait(P, n, on, why) {
  const i = I(), has = hasT(P, n);
  if (on && !has) { if (P.flags.lostT) delete P.flags.lostT[n]; i.gainTrait(P, n, why); }
  else if (!on && has) { i.loseTrait(P, n, why); if (P.flags.lostT) delete P.flags.lostT[n]; }
}
// 지금 몸으로 쓰는 무공(주무공·심법)
function inUse(P) { const i = I(); return [i.mainArt(P), i.heartArt(P)].filter(a => a && !a.lock && i.s12(a) >= 1); }
const sagong = P => inUse(P).some(a => tg(a.def, '사공'));
const demon = P => !!P.flags.maHeart || inUse(P).some(a => I().isDemonArt(a.def));
MAD.sagong = sagong; MAD.demon = demon;
// 마공의 격(2026-12-09 사용자): 이지를 잃는 것은 하승 마공이다. 상승 마공은 성정을 바꿀 뿐 이지를 앗지 않는다.
// 심법이 마공이면 심법의 격, 아니면 주무공의 격. 1 하승(삼류·이류) — 광증·이지 상실까지 간다, 2 일류 — 광증까지, 3 상승 이상 — 살심까지
function tier(P) {
  const i = I(), h = i.heartArt(P), m = i.mainArt(P);
  const a = [h, m].find(x => x && !x.lock && i.isDemonArt(x.def)); if (!a) return 0;
  const g = i.gIdx(a.def.g); return g >= 3 ? 3 : g >= 2 ? 2 : 1;
}
MAD.tier = tier;
const TIER_CAP = [3, 3, 2, 1];
// 다스리는 법(2026-12-10 사용자: 마교라고 다 미치지 않는다. 낮은 무공·낮은 경지일수록 이지를 잃기 쉽고, 윗사람·교의 집안은 다스리는 법을 안다).
// 마공의 격이 정한 끝에서 경지가 높을수록 한 단씩 내려간다(절정 광증까지, 초절정부터 살심까지).
// 교의 집안에서 났거나 교의 상급 무사 이상·장로의 제자는 다스리는 구결을 배워 한 단 더 내려간다(살심 아래로는 내리지 않는다)
function control(P) {
  const m = P.member, cultM = m && LIFE.CULT && LIFE.CULT.cultOf && LIFE.CULT.cultOf(P);
  return !!(cultM && (m.born || (m.rank || 0) >= 3 || (P.cult && P.cult.master > 0)));
}
function capOf(P) {
  const t = tier(P); let c = TIER_CAP[t];
  if (!t) return c; // 마공이 아닌 광기(살겁·천살성)는 경지로 막지 않는다
  if (P.realm >= 5) c = Math.min(c, 1); else if (P.realm >= 4) c = Math.min(c, 2);
  if (control(P)) c = Math.max(1, c - 1);
  return c;
}
MAD.capOf = capOf; MAD.control = control;
const blood = (P, fid) => !!((P.origin && P.origin.f === fid) || (P.member && P.member.fid === fid && ['직계', '방계'].includes(P.member.kind)));

// ---------- 무공 꼬리표 ----------
MAD.trainMul = function (P, a) {
  const d = a.def; let m = 1;
  if (tg(d, '사공')) m *= P.realm <= 3 ? 1.3 : P.realm === 4 ? 1.1 : 0.9; // 지름길: 일류까지는 빠르고, 절정부터는 기초가 얕아 오히려 더디다
  if (tg(d, '가전') && blood(P, d.f)) m *= 1.2; // 핏줄에 맞춘 무공(문파 무공 일반 가산 ×1.4가 따로 붙는다)
  return m;
};
MAD.capAdj = function (P, a) {
  const d = a.def; let c = 0;
  if (tg(d, '사공')) c -= P.realm >= 5 ? 2 : P.realm >= 4 ? 1 : 0;
  if (tg(d, '가전') && !blood(P, d.f)) c -= 2; // 피가 다르면 끝까지는 들어오지 않는다
  return c;
};
// 사공이 주무공·심법이면 절정 이상 돌파 DC +5, 화경 이상 +10
MAD.breakDC = function (P, h, to) { if (!sagong(P)) return 0; return to >= 6 ? 10 : to >= 4 ? 5 : 0; };
// 싸움 배율: 광기는 힘이 된다
MAD.fightMul = function (P, opts) {
  const m = P.mad, f = P.flags; let v = 1;
  if (f.talma) v *= 1.1; else if (f.ipma) v *= 1.15;
  if (m) { if (m.rage > 0) v *= opts.lethal ? 1.35 : 1.2; else if (m.lv >= 2) v *= opts.lethal ? 1.08 : 1; else if (m.lv >= 1) v *= opts.lethal ? 1.04 : 1; }
  return v;
};
// 정파 평판 상한: 마공·사공을 쓰면 0, 정파가 마기를 알아본 뒤(낙인)면 −50
MAD.repCap = function (P, fid) {
  const f = I().facDef(fid); if (!f || f.t !== '정') return 100;
  if (P.flags.maBrand) return -50;
  return demon(P) || sagong(P) ? 0 : 100;
};
function capReps(P) {
  let hit = null;
  for (const fid of Object.keys(P.rep || {})) { const c = MAD.repCap(P, fid); if (P.rep[fid] > c) { P.rep[fid] = c; hit = fid; } }
  if (hit && !P.flags.capSaid) { P.flags.capSaid = P.year; I().say(P, `정파 사람들이 내 무공의 결을 알아보기 시작했다. ${demon(P) ? '마공' : '사도의 무공'}을 쓰는 자에게 정파의 문은 반쯤 닫혀 있다. 아무리 좋은 일을 해도 그들의 눈길은 차갑다.`, 'muted'); }
}
MAD.capReps = capReps;

// 익힐 때: 가전·비전의 출처를 적어 둔다
MAD.onLearn = function (P, a, how) {
  const i = I(), d = a.def, f = i.facDef(d.f);
  if (!f || d.f === 'free' || d.f === 'own') return;
  a.legit = !!((P.member && P.member.fid === d.f) || (P.origin && P.origin.f === d.f) || /스승|사부|전수|물려|가르|이어|하사|내려|받았/.test(how || ''));
  if (tg(d, '비전') && !a.legit) {
    a.stolen = true; st(P).stolen = (st(P).stolen || 0) + 1;
    i.say(P, `「${d.n}」${i.J(d.n, '은는').slice(-1)} ${f.n}의 비전이다. 허락 없이 익힌 것이 알려지면 ${i.J(f.n, '은는')} 나를 원수로 볼 것이다.`, 'muted');
  }
};

// 생사결에서 죽였을 때: 마공 심법은 쓰러진 자의 기운을 빨아들인다
MAD.onKill = function (P, n, opts) {
  const i = I();
  if (n.beast || P.age < 15) return;
  const h = i.heartArt(P);
  if (!h || h.lock || !i.isDemonArt(h.def) || P.flags.crippled) return;
  const q = i.qn(P), m = st(P);
  q.ma = Math.min(100, q.ma + 1 + (n.realm || 0) * 0.5);
  const gain = Math.min(Math.max(0, (P.capa || 0) - P.qi), 0.4 + (n.realm || 0) * 0.5);
  if (gain < 0.05) return;
  P.qi += gain; m.absorb++;
  if (m.absorb === 1) { i.say(P, `숨이 끊어지는 순간, 쓰러진 자의 몸에 남은 기운이 실오라기처럼 손끝으로 빨려 들어왔다. 「${h.def.n}」${i.J(h.def.n, '이가').slice(-1)} 피를 먹고 자란다는 말이 이것이었다. 단전이 달았다. 그게 무서웠다.`, 'big'); P.events.push(`${P.age}세에 처음으로 죽인 자의 기운을 빨아들였다`); }
  else if (!(P.flags.absorbSayY > P.year - 2) && P.R() < 0.35) { P.flags.absorbSayY = P.year; i.say(P, pk(P, ['쓰러진 자의 기운이 손끝으로 스며들었다. 단전이 조금 더 무거워졌다.', '피 냄새와 함께 남의 기운이 들어왔다. 달았다.', '죽은 자의 온기가 식기도 전에 내 단전으로 옮겨 왔다.']), 'muted'); }
};

// 싸움 뒤: 독문·몰래 익힌 비전을 그 세력 밖에서 펼치면 알아보는 눈이 있다
MAD.afterFight = function (P, n, win, opts) {
  const i = I();
  if (opts.quiet || n.beast || P.age < 15) return;
  const a = i.mainArt(P); if (!a || a.lock || i.s12(a) < 3) return;
  const d = a.def, f = i.facDef(d.f); if (!f || d.f === 'free' || d.f === 'own' || (P.member && P.member.fid === d.f)) return;
  if ((!tg(d, '독문') && !a.stolen) || a.dokDone) return; // 한 무공에 한 번: 그 세력과 이미 매듭을 지었다
  const m = st(P); if (m.dokQ || m.dokY > P.year - 3) return;
  if (P.R() >= (opts.lethal ? 0.3 : 0.15)) return;
  m.dokY = P.year; m.dok++; m.dokQ = { fid: d.f, art: d.n, stolen: !!a.stolen, legit: !!a.legit, y: P.year };
  i.say(P, `싸움이 끝나고 구경꾼 사이에서 누가 중얼거렸다. "저건 ${f.n}의 「${d.n}」인데……." 소문은 발보다 빠르다.`, 'ng');
};

// 큰 충격: 가까운 사람이 한창때 죽었다(늙어 간 부모는 세지 않는다)
const CLOSE = ['아버지', '어머니', '형제자매', '배우자', '정인', '자식', '아들', '딸', '스승', '의형제'];
function shockScan(P, m) {
  const fresh = P.bonds.filter(b => b.alive === false && !m.dead.includes(b.id) && b.rels.some(r => CLOSE.includes(r)));
  if (!fresh.length) return 0;
  for (const b of fresh) m.dead.push(b.id);
  // 지난 해 안에 죽은 사람만 충격으로 센다. 태어난 해에 떠난 아버지를 열두 살에 '한 해 사이에 잃었다'고 하지 않게(2026-12-15 사용자 로그)
  const young = fresh.filter(b => (b.age || 0) < 60 && (b.died == null || b.died >= P.year - 1));
  if (!young.length) return 0;
  let add = 12 * young.length;
  if (young.length >= 2) { add += 15; I().say(P, `한 해 사이에 ${young.slice(0, 3).map(b => b.name).join(', ')}${I().J(young[Math.min(2, young.length - 1)].name, '을를').slice(-1)} 잃었다. 마음속에서 무언가 끊어지는 소리가 났다.`, 'ng'); }
  return add;
}
MAD.shock = function (P, v, why) { const m = st(P); m.pts = Math.min(120, m.pts + v); if (why) m.lastWhy = why; };

// ---------- 단계 ----------
function up(P, m, lv) {
  const i = I();
  m.lv = lv; m.max = Math.max(m.max, lv);
  if (lv === 1) setTrait(P, '살심', true, pk(P, ['칼을 쥐면 상대의 목부터 보게 되었다. 언제부터였는지 모른다.', '사람을 보면 어디를 베면 쓰러질지 먼저 떠오른다.']));
  else if (lv === 2) { setTrait(P, '살심', false, false); setTrait(P, '광증', true, '밤마다 같은 꿈을 꾼다. 정신이 들면 손이 떨리고 있다. 내가 무엇을 했는지 한 토막씩 기억이 비었다.'); P.events.push(`${P.age}세에 광증이 들었다`); }
  else if (lv === 3) {
    setTrait(P, '광증', false, false); setTrait(P, '이지 상실', true, '눈앞이 붉게 물들었다. 그 뒤의 일은 기억나지 않는다. 사람들은 나를 보고 달아났다.');
    m.rage = 6 + Math.floor(P.R() * 13); m.rages++; P.events.push(`${P.age}세에 이지를 잃고 날뛰었다`); i.addAch(P, '피아를 잊다');
    if (m.rages >= 2) P.flags.gwangma = 1;
  }
}
function down(P, m, lv) {
  const i = I(), from = m.lv; m.lv = lv;
  if (from === 2) setTrait(P, '광증', false, '발작이 멎은 지 오래다. 머릿속의 안개가 걷혔다.');
  if (lv === 1) setTrait(P, '살심', true, false);
  if (lv === 0) { setTrait(P, '살심', false, '칼을 쥐어도 피 냄새가 먼저 떠오르지 않는다.'); if (m.max >= 2) { m.heal++; i.addAch(P, '광기를 이겨내다'); P.events.push(`${P.age}세에 광기를 이겨 냈다`); } }
}
// 극마(2026-12-10 사용자): 마공으로 화경에 닿은 사람은 마의 끝에서 마성을 꺾은 것이다. 이지를 되찾고 마기를 부린다.
// 광마로 남았던 사람도 이때 돌아온다. 화경에 닿았는데 광마로 남는 일은 없다(탈마와 같은 자리에 선다)
function geukma(P, m, q) {
  const f = P.flags;
  if (P.realm < 6 || !(demon(P) || f.ipma || f.madForever)) { if (f.talma && (f.madForever || m.rage > 0)) clearMad(P, m, '마기의 고삐를 쥔 손이 붉은 안개를 걷었다. 정신이 돌아왔다.'); return; }
  if (!f.talma) {
    f.talma = P.year; f.geukma = P.year; setTrait(P, '입마', false, false); setTrait(P, '마기 침식', false, false); setTrait(P, '탈마', true, false);
    I().say(P, f.madForever || m.rage > 0 ? '마의 끝에 닿았다. 몇 해를 짐승처럼 날뛰게 한 기운이 어느 날 내 손 안에서 고개를 숙였다. 이름이 돌아왔다. 극마다.' : '마의 끝에 닿았다. 마기는 이제 나를 끌고 가지 않는다. 내가 끌고 간다. 극마다.', 'big');
    P.events.push(`${P.age}세에 극마에 이르러 마성을 꺾었다`);
  }
  clearMad(P, m);
}
function clearMad(P, m, how) {
  const f = P.flags, was = f.madForever || m.rage > 0;
  f.madForever = 0; f.gwangma = 0; m.rage = 0; m.lv = 0; m.pts = Math.min(m.pts, TH[1] - 1);
  for (const t of ['이지 상실', '광증', '살심']) setTrait(P, t, false, false);
  if (was && how) I().say(P, how, 'big');
}
MAD.geukma = geukma;
function endRage(P, m, how) {
  m.rage = 0; m.lv = 2; m.pts = Math.min(m.pts, TH[3] - 5);
  setTrait(P, '이지 상실', false, false); setTrait(P, '광증', true, false);
  I().say(P, how || pk(P, ['정신이 돌아왔다. 옷이 피로 굳어 있었다. 누구의 피인지 다 알지 못한다.', '몇 달 만에 내 이름이 기억났다. 돌아보니 지나온 길마다 사람들이 문을 걸어 잠갔다.']), 'big');
}

// 날뛰는 달들: 고르는 대신 폭주가 일어난다
const KIN = ['배우자', '정인', '자식', '아들', '딸', '형제자매', '제자', '수하', '벗', '사형', '사제', '사저', '사매', '동료', '의형제'];
function* rampage(P, m) {
  const i = I(), J = i.J;
  // 문을 걸어 잠근 석실 안에서는 객잔도 행상도 없다(2026-12-09 사용자: 폐관 중에 객잔을 피바다로 만들었다)
  if (P.closed && !P.captivity && !P.jail) { if (!(m.sealRageY === P.year)) { m.sealRageY = P.year; i.say(P, pk(P, ['석실 벽에 손톱자국이 늘었다. 문을 걸어 둔 것이 다행이었다.', '붉은 안개가 덮친 밤, 석실 문빗장이 휘었다. 문은 끝내 열리지 않았다.']), 'muted', P.month); } return; }
  const near = P.bonds.filter(b => b.alive && !b.captive && !b.gone && !(b.madHit >= 2 && b.cut) && b.rels.some(r => KIN.includes(r))); // 떠난 사람은 곁에 없다(원장 L-I106)
  if (near.length && P.R() < 0.35) {
    const b = pk(P, near); b.bond = (b.bond || 0) - 40;
    if ((b.realm || 0) < P.realm && P.R() < 0.25) { b.alive = false; b.died = P.year; i.say(P, `정신이 들었을 때 ${J(b.name, '이가')} 내 발밑에 쓰러져 있었다. 나를 붙잡으려다 내 손에 숨이 끊어졌다고 한다.`, 'ng', P.month); P.events.push(`${P.age}세에 광기에 휩쓸려 ${J(b.name, '을를')} 죽였다`); m.pts += 10; }
    else { const again = (b.madHit || 0) >= 1; i.say(P, `${J(b.name, '이가')} 나를 말리러 왔다가 내 손에 크게 다쳤다. ${again ? struck(P, b) : `${J(b.name, '은는')} 그 뒤로 나를 똑바로 보지 않았다.`}`, 'ng', P.month); if (!again) { b.madHit = 1; b.hurtY = P.year; } if (!b.rels.some(r => FAMILY.includes(r)) && b.bond < -30) i.meet(P, b, '원수'); }
    return;
  }
  const where = i.placeName ? i.placeName(P.place) : '길가 마을';
  const k = 2 + Math.floor(P.R() * 5); P.kills = (P.kills || 0) + k; (P.cnt || (P.cnt = {})).lastKill = P.year; // 광증으로 벤 것도 마지막 살생이다(원장 L-I074)
  i.say(P, pk(P, [`${where}의 객잔 하나가 하룻밤 사이에 피바다가 되었다. 살아남은 사람들은 붉은 눈을 한 자가 웃으며 칼을 휘둘렀다고 했다. 그게 나였다.`, `길에서 마주친 행상 일행 ${k}명이 쓰러졌다. 왜 그랬는지 나도 모른다.`, `${where} 장터에 피바람이 불었다. 사람들이 「광마(狂魔)」라는 이름을 입에 올리기 시작했다.`]), 'ng', P.month);
  i.addFame(P, 3000 * (1 + P.realm), 'infamy');
  const sv = i.makeNpc(P, pk(P, ['식구를 잃은 무인', '살아남은 표국 무사', '아비를 잃은 젊은 검객']), [-1, 1]); i.meet(P, sv, '원수');
  if (P.member) i.repAdd(P, P.member.fid, -20);
  for (const f of i.nearFactions(P, f => f.t === '정', 300).slice(0, 2)) i.repAdd(P, f.id, -25);
  if (P.R() < 0.35) {
    const fs = i.nearFactions(P, f => f.t === '정', 400), f = fs.length ? pk(P, fs) : null;
    const n = i.makeNpc(P, f ? `${f.n}의 토벌대` : '광마를 쫓는 무인', [0, 1]); if (f) { n.org = f.n; n.fid = f.id; n.t = '정'; }
    i.say(P, `${f ? J(f.n, '이가') : '강호가'} 광마를 베겠다며 사람을 보냈다.`, 'ng', P.month);
    yield* i.fightAsk(P, n, '광마를 막으러 온 칼', { forced: true, lethal: true, why: '광마' });
  }
}

// 발작에 맞은 사람이 어떻게 하나(원장 L-I106): 정이 깊으면 곁에 남고, 원한이 깊으면 원수가 되고, 같은 문하면 윗선에 알리고, 그 밖엔 피한다.
// 같은 사람을 두 번 치면 식구가 아닌 이는 떠난다(관계가 끊긴다). 돌려주는 글은 한 문장이다
const FAMILY = ['배우자', '자식', '아들', '딸', '형제자매'];
function struck(P, b) {
  const i = I(), J = i.J, fam = b.rels.some(r => FAMILY.includes(r)); b.madHit = (b.madHit || 0) + 1; b.hurtY = P.year; // 맞은 사람에게 상처가 남는다(원장 L-A279)
  if (b.madHit >= 2 && !fam) {
    b.cut = { k: 'mad', y: P.year, m: b.bond < -30 ? 'hostile' : 'cold' }; if (P.comp === b) P.comp = null;
    if (b.bond < -30) i.meet(P, b, '원수');
    return `두 번째였다. ${J(b.name, '은는')} 그 길로 내 곁을 떠났다.`;
  }
  if (b.bond >= 40 || fam) return `${J(b.name, '은는')} 상처를 싸맨 채로도 내 곁을 떠나지 않았다.`;
  if (b.bond < -30) { i.meet(P, b, '원수'); return `${J(b.name, '은는')} 이 일을 잊지 않겠다고 했다.`; }
  if (P.member && b.fid === P.member.fid) { if (i.repAdd) i.repAdd(P, P.member.fid, -8); return `${J(b.name, '이가')} 이 일을 윗선에 알렸다.`; }
  b.cut = b.cut || { k: 'mad', y: P.year, m: 'cold' };
  return `그 뒤로 ${J(b.name, '은는')} 나를 피해 다녔다.`;
}
// 광증의 발작(이지 상실 전 단계)
function* fit(P, m) {
  const i = I(), J = i.J; m.fits++;
  const c = yield { ask: '발작', text: pk(P, ['저잣거리 한복판에서 기운이 거꾸로 치솟았다. 귓가에서 누가 「죽여라」 하고 속삭인다.', '술잔을 들던 손이 저절로 칼자루로 갔다. 눈앞의 사람들이 다 적으로 보인다.', '한밤중에 눈을 떴다. 손에 칼이 쥐여 있다. 문밖에서 누군가 내 이름을 부른다.']), options: [['이를 악물고 참는다', '정신력'], ['사람을 피해 산으로 달아난다', '몸을 상하더라도 곁을 비운다']] };
  if (c === 1) { i.say(P, '산속 바위를 밤새 두드렸다. 날이 밝자 두 주먹이 터져 있었다. 그래도 아무도 다치지 않았다.', 'muted', P.month); i.hurtMe(P, 1, { kind: '내상', why: '발작을 홀로 견디다' }); m.pts = Math.max(0, m.pts - 2); return; }
  const r = i.check(P, '정신력', 55 + (P.flags.ipma ? 10 : 0));
  if (r.ok) { i.say(P, '손톱이 손바닥을 파고들 때까지 주먹을 쥐었다. 발작이 지나갔다.', 'ok', P.month); m.pts = Math.max(0, m.pts - 3); return; }
  const near = P.bonds.filter(b => b.alive && !b.captive && !b.gone && !(b.madHit >= 2 && b.cut) && b.rels.some(r => KIN.includes(r))); // 떠난 사람은 곁에 없다(원장 L-I106)
  if (near.length && P.R() < 0.5) { const b = pk(P, near); b.bond = (b.bond || 0) - 25; i.say(P, `정신이 들었을 때 ${J(b.name, '이가')} 피투성이로 쓰러져 있었다. 말리러 왔다가 내 손에 맞았다고 한다. ${struck(P, b)}`, 'ng', P.month); }
  else { P.kills = (P.kills || 0) + (P.R() < 0.4 ? 1 : 0); i.addFame(P, 800 * (1 + P.realm), 'infamy'); i.say(P, '정신이 들었을 때 발치에 낯선 사내 둘이 쓰러져 있었다. 둘레 사람들은 벽에 붙어 떨고 있었다. 내 손의 피가 아직 따뜻했다.', 'ng', P.month); if (P.R() < 0.3) i.meet(P, i.makeNpc(P, '맞아 죽은 사내의 형', [-1, 0]), '원수'); }
  m.pts += 4;
}

// 되돌아오는 길(광증 이상일 때 가끔 묻는다)
function* healAsk(P, m) {
  const i = I(), J = i.J, opts = [], acts = [];
  const helper = P.bonds.filter(b => b.alive && !b.gone && !b.captive && (b.bond || 0) >= 50 && b.rels.some(r => ['스승', '정인', '배우자', '의형제'].includes(r))).sort((a, b) => b.bond - a.bond)[0];
  if (helper) { opts.push([`${helper.name}에게 털어놓는다`, '곁에 있는 사람의 손']); acts.push('helper'); }
  if (!m.monkNo) { opts.push(['고승을 찾아가 마음 다스리는 법을 청한다', '먼 길. 불가의 법문']); acts.push('monk'); } /* 마교 사람이 세 번 같은 산사 문 앞에서 돌아섰다(2026-12-16 정독). 한 번 닫힌 문은 다시 고르지 않는다 */
  const cost = 30 + P.realm * 20;
  if (P.wealth >= cost) { opts.push(['청심단을 구해 먹는다', i.money(cost)]); acts.push('pill'); }
  opts.push(['문을 걸고 마음을 닦는다', '폐관 수양']); acts.push('close');
  opts.push(['그냥 버틴다', '']); acts.push('none');
  const c = yield { ask: '광증을 다스릴 길', text: `${m.lv >= 3 ? '날뛰던 몇 달이 꿈처럼 흐릿하다.' : '요즘 들어 기억이 자꾸 끊긴다.'} 이대로 두면 언젠가 나를 아주 잃을 것 같다.`, options: opts };
  const a = acts[c] || 'none';
  if (a === 'helper') {
    const r = i.check(P, '정신력', 40, (helper.bond - 50) / 3);
    if (r.ok) { m.pts = Math.max(0, m.pts - (helper.bond >= 80 ? 25 : 18)); helper.bond += 5; i.say(P, pk(P, [`${J(helper.name, '이가')} 밤새 내 손을 잡고 있었다. 떨림이 멎었다.`, `${J(helper.name, '이가')} 내 이름을 몇 번이고 불러 주었다. 그 목소리를 붙잡고 돌아왔다.`]), 'ok'); }
    else { helper.bond -= 10; i.say(P, `털어놓으려 했으나 ${J(helper.name, '을를')} 보자 눈앞이 붉어졌다. ${J(helper.name, '이가')} 놀라 물러섰다.`, 'ng'); }
  } else if (a === 'monk') {
    const mf = P.member && I().facDef(P.member.fid);
    if (mf && mf.t === '마' && P.R() < 0.5) { m.monkNo = true; i.say(P, '산사의 문은 열리지 않았다. 늙은 중이 문틈으로 말했다. "마교의 사람에게 드릴 법문은 없소."', 'ng'); return; }
    const r = i.check(P, '정신력', 45, hasT(P, '신심') ? 15 : 0);
    if (r.ok) { m.pts = Math.max(0, m.pts - 25); i.say(P, '늙은 스님이 아무 말 없이 목탁을 두드렸다. 이레 동안 그 소리만 들었다. 산을 내려올 때 머릿속이 비어 있었다.', 'ok'); i.loseTrait(P, '심마', '고승의 법문에'); }
    else { m.pts = Math.max(0, m.pts - 8); i.say(P, '법문을 듣는 동안은 고요했다. 산을 내려오자 다시 귓가가 시끄러워졌다.', 'muted'); }
  } else if (a === 'pill') {
    P.wealth -= cost; m.pts = Math.max(0, m.pts - 15); const q = i.qn(P); if (!P.flags.talma) q.ma = Math.max(0, q.ma - 8);
    i.say(P, '청심단 한 알이 목을 타고 내려가자 머리끝까지 서늘해졌다. 끓던 피가 조금 가라앉았다.', 'ok');
  } else if (a === 'close') {
    if (LIFE.plansFor(P).some(d => d.n === '폐관')) P.plan = '폐관';
    const r = i.check(P, '정신력', 50); m.pts = Math.max(0, m.pts - (r.ok ? 15 : 6));
    i.say(P, r.ok ? '석실 문을 걸고 숨만 셌다. 한 호흡, 또 한 호흡. 마음의 물결이 잦아들었다.' : '문을 걸었지만 어둠 속에서 목소리가 더 커졌다. 그래도 사람을 다치게 하지는 않았다.', r.ok ? 'ok' : 'muted');
  } else { const worse = P.R() < 0.3; if (worse) m.pts += 3; i.say(P, worse ? '아무에게도 말하지 않았다. 밤마다 이를 악물고 아침을 기다렸다. 귓가의 목소리가 조금씩 또렷해졌다.' : '아무에게도 말하지 않았다. 밤마다 이를 악물고 아침을 기다렸다. 그해는 그렇게 넘어갔다.', 'muted'); }
}

// 정파 무인이 마기를 알아본다
function* seen(P, m, q) {
  const i = I(), J = i.J;
  const fs = i.nearFactions(P, f => f.t === '정' && !['beggar', 'info'].includes(f.lad), 400);
  const f = fs.length ? pk(P, fs) : (window.FACTIONS || []).find(f => f.t === '정');
  if (!f) return;
  const n = i.makeNpc(P, `${f.n}의 무인`, [0, 1]); n.org = f.n; n.fid = f.id; n.t = '정';
  m.seen++;
  const c = yield { ask: '마기를 짚어 낸 무인', text: `${f.n}의 무인 ${J(n.name, '이가')} 객잔 문턱에서 걸음을 멈췄다. 내 눈자위를 한참 보더니 칼자루에 손을 얹었다. "마기(魔氣)로군. 어느 마두의 졸개냐."`, options: [['마공의 기운을 숨기고 모르는 척한다', '정신력'], ['맞선다', '생사결'], ['자리를 피한다', '순발']], who: n };
  const brand = () => { if (!P.flags.maBrand) { P.flags.maBrand = P.year; i.say(P, `${f.n}에서 마두가 나타났다는 말이 퍼졌다. 내 얼굴을 그린 종이가 정파 문파마다 돌았다. 이제 정파의 문은 나에게 닫혔다.`, 'big'); P.events.push(`${P.age}세에 정파에 마두로 낙인찍혔다`); } i.repAdd(P, f.id, -20); capReps(P); };
  if (c === 0) { const r = i.check(P, '정신력', 40 + q.ma / 2); if (r.ok) { i.say(P, `숨을 고르고 눈을 내리깔았다. ${J(n.name, '은는')} 한참을 노려보다 지나쳤다.`, 'ok'); return; } i.say(P, '갈무리하려던 기운이 오히려 눈가로 치솟았다.', 'ng'); }
  else if (c === 2) { const r = i.check(P, '순발', 50); if (r.ok) { i.say(P, '뒷문으로 빠져나왔다. 등 뒤에서 「마두다!」 하는 외침이 들렸다.', 'muted'); i.repAdd(P, f.id, -5); return; } }
  brand();
  yield* i.fightAsk(P, n, '마두를 베러 온 칼', { forced: true, lethal: true }); /* 까닭은 위의 대사가 말했다(2026-12-09) */
}

// 독문·비전이 드러난 이듬해: 그 세력이 사람을 보낸다
function* dokVisit(P, m) {
  const i = I(), J = i.J, Q = m.dokQ; m.dokQ = null;
  const f = i.facDef(Q.fid); if (!f || !i.factionAlive(P, f.id)) return;
  const a = P.arts.find(x => x.def.n === Q.art); if (!a) return;
  a.dokDone = P.year;
  if (Q.legit && !Q.stolen && P.flags.expelled !== f.id && !(P.flags.apostate && P.flags.apostate.fid === f.id)) {
    i.repAdd(P, f.id, -5);
    i.say(P, `${f.n}에서 서신이 왔다. 사문을 떠난 몸으로 「${Q.art}」${J(Q.art, '을를').slice(-1)} 함부로 펼치지 말라는 당부였다. 독문 무공은 문 밖에서 쓰라고 가르친 것이 아니라 했다.`, 'muted');
    return;
  }
  const n = i.makeNpc(P, `${f.n}의 추격자`, [0, 1]); n.org = f.n; n.fid = f.id; n.t = f.t;
  const c = yield { ask: `${f.n} · 독문을 캐묻는 사자`, text: `${J(f.n, '이가')} 사람을 보냈다. ${J(n.name, '은는')} 「${Q.art}」${J(Q.art, '을를').slice(-1)} 어디서 배웠는지 물었다. ${Q.stolen ? '비전을 훔친 자는 살려 두지 않는 것이 그들의 법이다.' : '독문 무공은 문 밖으로 나가지 않는 법이라 했다.'}`, options: [['배운 곳을 사실대로 말한다', '풍모'], ['그 무공을 버리겠다고 맹세한다', `「${Q.art}」${J(Q.art, '을를').slice(-1)} 잃는다`], ['칼로 답한다', '생사결']], who: n };
  const enemy = () => { if (Q.stolen) { P.rep[f.id] = Math.min(P.rep[f.id] || 0, -100); i.say(P, `${J(f.n, '은는')} 나를 원수로 정했다. 비전을 훔친 자를 쫓는 일은 대를 이어서라도 한다.`, 'ng'); P.events.push(`${P.age}세에 ${f.n}의 원수가 되었다`); } else i.repAdd(P, f.id, -40); };
  if (c === 0) { const r = i.check(P, '풍모', Q.stolen ? 75 : 60); if (r.ok) { i.repAdd(P, f.id, -10); i.say(P, `사연을 들은 ${J(n.name, '은는')} 오래 말이 없었다. "다시는 사람 많은 데서 펼치지 마시오." 그 말만 남기고 돌아갔다.`, 'muted'); return; } i.say(P, `${J(n.name, '은는')} 내 말을 다 듣지도 않고 칼을 뽑았다.`, 'ng'); }
  else if (c === 1) { P.arts = P.arts.filter(x => x !== a); if (P.flags.maHeart === a.def.n) P.flags.maHeart = null; i.repAdd(P, f.id, Q.stolen ? -20 : -5); i.say(P, `${J(n.name, '이가')} 내 맥문을 짚고 그 무공이 지나는 혈 몇 곳을 눌러 끊었다. 「${Q.art}」의 길이 몸에서 지워졌다.`, 'ng'); return; }
  enemy();
  yield* i.fightAsk(P, n, '무공을 거두러 온 칼', { forced: true, lethal: true, why: '독문' });
}

// 입마·탈마
function ipmaTalma(P, m, q) {
  const i = I(), f = P.flags;
  const h = i.heartArt(P), maHeart = h && !h.lock && i.isDemonArt(h.def);
  if (!f.ipma && !f.talma && maHeart && q.ma >= 75 && P.realm >= 4 && !(f.ipmaY > P.year - 3) && P.R() < 0.4) {
    f.ipmaY = P.year;
    const r = i.check(P, '정신력', 65 + P.realm * 2);
    if (!r.ok) { f.ipma = P.year; setTrait(P, '입마', true, `마기가 단전을 넘어 머리끝까지 차올랐다. 「${h.def.n}」${i.J(h.def.n, '이가').slice(-1)} 나를 부리기 시작했다.`); m.pts += 15; i.addAch(P, '입마'); P.events.push(`${P.age}세에 입마(入魔)했다`); }
    else if (!f.ipmaNear) { f.ipmaNear = 1; i.say(P, '마기가 나를 통째로 삼키려 했다. 사흘 밤을 버틴 끝에 간신히 고삐를 놓치지 않았다. 다음에도 버틸 수 있을지는 모르겠다.', 'big'); }
    return;
  }
  if (f.ipma && !f.talma && P.realm >= 5 && P.enl >= 4 && (P.plan === '폐관' || P.closed) && !(f.talmaTryY > P.year - 2) && P.R() < 0.5) {
    f.talmaTryY = P.year;
    const r = i.check(P, '정신력', 105, P.enl * 4 + (hasT(P, '고요한 마음') ? 10 : 0) + (m.lv === 0 ? 10 : 0));
    if (r.ok && r.margin >= 0) { // 주사위 운(96 이상)만으로는 넘지 못한다
      f.talma = P.year; setTrait(P, '입마', false, false); setTrait(P, '마기 침식', false, false);
      for (const n of ['살심', '광증', '이지 상실']) setTrait(P, n, false, false);
      m.pts = 0; m.lv = 0; m.rage = 0; f.madForever = null;
      setTrait(P, '탈마', true, '석실 안에서 마기와 마주 앉았다. 끌려가지도 밀어내지도 않고, 그 사나운 기운에 고삐를 걸었다. 붉던 눈이 맑아졌다. 힘은 그대로 남았다.');
      i.addAch(P, '탈마'); P.events.push(`${P.age}세에 탈마(脫魔)했다`);
    } else if (r.fum) { i.say(P, '마기의 고삐를 잡으려다 거꾸로 끌려갔다. 기혈이 뒤집혔다.', 'ng'); i.hurtMe(P, 3, { kind: '내상', why: '탈마하다 마기가 거꾸로 치솟아' }); m.pts += 20; }
    else if (!(f.talmaSayY > P.year - 3)) { f.talmaSayY = P.year; i.say(P, '마기의 고삐를 잡으려 했다. 손에 닿는 듯하다 미끄러졌다.', 'muted'); }
  }
}

// 강제 선택: 광증이면 가끔, 이지를 잃으면 늘 손이 먼저 나간다(life.js archAsks가 부른다)
const VIOLENT = /벤다|베어|베고|죽인|죽여|숨통|목을|친다|쳐서|쳐 낸|덮친|덤빈|맞선|맞서|싸운|공격|칼을 뽑|검을 뽑|힘으로|제압|짓밟|부순|빼앗|끝장|피를|칼로/;
MAD.force = function (P, q) {
  const m = P.mad; if (!m || !q || !Array.isArray(q.options) || q.options.length < 2 || P.flags.talma) return null;
  if (!(m.rage > 0) && !(m.lv >= 2 && P.R() < 0.15)) return null;
  const lab = o => String(Array.isArray(o) ? o[0] : (o && o.t) || o || '');
  const vi = q.options.map((o, k) => VIOLENT.test(lab(o)) ? k : -1).filter(k => k >= 0);
  if (!vi.length) return null; // 2026-12-09: 장터·가게·할 일 고르기까지 「이지를 잃은 몸이 먼저 움직였다」가 붙었다. 칼을 뽑는 길이 있을 때만 손이 먼저 나간다
  const idx = pk(P, vi);
  m.forced = (m.forced || 0) + 1;
  return { idx, line: m.rage > 0 ? '이지를 잃은 몸이 먼저 움직였다.' : '생각하기도 전에 손이 먼저 나갔다.', hint: m.rage > 0 ? '광마: 고를 수 없다' : '광증: 손이 먼저 나간다' };
};

// ---------- 해마다(1월) ----------
MAD.year = function* (P) {
  const i = I(); if (!P.alive || P.age < 12) return;
  const m = st(P), q = i.qn(P), f = P.flags;
  geukma(P, m, q);
  // 사공·입마의 성향, 정파 평판 상한
  if (sagong(P)) P.align -= 1;
  if (f.ipma && !f.talma) P.align -= 2;
  capReps(P);
  // 성정이 먼저 바뀐다: 마기가 옅게 배면 조급해지고, 짙어지면 울화가 치민다. 마기가 빠지거나 탈마하면 가라앉는다
  if (!f.talma && demon(P) && q.ma >= 35) { if (!hasT(P, '울화')) setTrait(P, '조급증', false, false); setTrait(P, '울화', true, pk(P, ['사소한 일에도 속에서 불길이 치민다. 찻잔을 쥔 손에 힘이 들어가 잔이 금 갔다.', '누가 말을 더듬자 저도 모르게 탁자를 내리쳤다. 조급하던 성미가 이제는 불길이 되었다.'])); }
  else if (!f.talma && demon(P) && q.ma >= 12 && !hasT(P, '울화')) setTrait(P, '조급증', true, pk(P, ['수련을 거르면 손이 근질거린다. 남이 말을 끝내기도 전에 답이 먼저 나간다.', '기다리는 일이 전보다 견디기 어렵다. 밥 뜸 드는 것도 못 참고 솥뚜껑을 열었다.']));
  else if (f.talma || q.ma < 8) { setTrait(P, '울화', false, f.talma ? '마기에 고삐를 걸자 치밀던 불길도 잦아들었다.' : '마기가 빠지자 치밀던 불길이 잦아들었다.'); setTrait(P, '조급증', false, false); }
  // 마기 침식(src/data/events/murimbook6.js demon_hunger 사건이 찾는 특성)
  if (!f.talma) { const on = hasT(P, '마기 침식'); if (!on && q.ma >= 60) setTrait(P, '마기 침식', true, '마기가 뼛속까지 배었다.'); else if (on && q.ma < 40) setTrait(P, '마기 침식', false, '마기가 옅어졌다.'); }
  // 광기 쌓기와 덜기
  let add = shockScan(P, m);
  if (!f.talma) { if (q.ma >= 30) add += (q.ma - 20) / 20; if (f.ipma) add += 6; }
  if (hasT(P, '천살성')) add += 2; if (hasT(P, '심마')) add += 2; if (hasT(P, '광기')) add += 1.5; if (hasT(P, '살기')) add += 1;
  const nk = (P.kills || 0) - (m.killSeen || 0); m.killSeen = P.kills || 0; add += Math.min(6, Math.max(0, nk) * 1.2);
  const sub = 3 + (q.jeong || 0) / 25 + (hasT(P, '고요한 마음') ? 2 : 0) + (P.plan === '폐관' || P.closed ? 3 : 0) + Math.max(-2, Math.min(3, i.statMod(P, '정신력') / 10));
  if (m.rage > 0) m.pts = Math.min(120, m.pts + add); else m.pts = Math.max(0, Math.min(120, m.pts + add - sub));
  // 마공의 격이 끝을 정한다: 상승 마공은 살심, 일류 마공은 광증에서 멈춘다(입마하면 격이 없다)
  const cap = f.ipma && !f.talma ? 3 : capOf(P);
  if (cap < 3 && !(m.rage > 0)) m.pts = Math.min(m.pts, TH[cap + 1] - 1);
  // 단계: 오를 때는 정신력으로 버틴다
  const target = Math.min(cap, m.pts >= TH[3] ? 3 : m.pts >= TH[2] ? 2 : m.pts >= TH[1] ? 1 : 0);
  if (target > m.lv && !(m.rage > 0)) { const r = i.check(P, '정신력', 40 + 10 * m.lv); if (!r.ok) up(P, m, m.lv + 1); else if (m.lv >= 1 && !(f.madHoldY > P.year - 3)) { f.madHoldY = P.year; i.say(P, '귓가의 속삭임이 커졌다. 이를 악물고 버텼다.', 'muted'); } }
  else if (m.lv > cap && !(m.rage > 0)) down(P, m, m.lv - 1); // 상승 마공으로 단전을 다시 세우면 광증이 한 단씩 가라앉는다
  else if (m.lv > 0 && !(m.rage > 0) && m.pts < TH[m.lv] - 8) down(P, m, m.lv - 1);
  // 이지 상실: 날뛰는 달들
  if (m.rage > 0) {
    const hp = P.bonds.filter(b => b.alive && !b.gone && !b.captive && (b.bond || 0) >= 70 && b.rels.some(r => ['스승', '정인', '배우자', '의형제'].includes(r)));
    if (hp.length && !f.madForever && P.R() < 0.3) { const b = pk(P, hp); if (i.check(P, '정신력', 45, 10).ok) { endRage(P, m, `${J2(b.name)} 피투성이가 된 채 나를 끌어안고 내 이름을 불렀다. 그 목소리가 붉은 안개를 뚫고 들어왔다. 정신이 돌아왔다.`); b.bond += 10; return; } }
    const k = 1 + (P.R() < 0.4 ? 1 : 0);
    for (let t = 0; t < k && P.alive; t++) { P.month = Math.min(12, Math.max(P.month || 1, 1) + 1 + Math.floor(P.R() * 3)); yield* rampage(P, m); } // 달은 앞으로만 간다: 기록에서 죽은 뒤에 날뛴 일이 찍히지 않게(2026-12-09 QA)
    P.month = 1;
    if (!P.alive) return;
    m.rage -= 12;
    if (m.rage <= 0 && f.madForever) endRage(P, m, pk(P, ['붉은 안개가 걷혔다. 이번에도 지나온 길에 사람이 쓰러져 있었다.', '정신이 돌아왔다. 다음에 언제 덮칠지는 나도 모른다.']));
    else if (m.rage <= 0) {
      const r = i.check(P, '정신력', 50 + m.rages * 5);
      if (r.ok) endRage(P, m);
      else if (m.rages >= 3 || (m.ext || 0) >= 2) {
        const u = P.R();
        if (u < 0.3) { i.die(P, '광기에 스스로를 태워 기혈이 터져 숨이 끊어졌다', 'qi'); P.flags.gwangma = 1; return; }
        if (u < 0.6 && i.crippleByQi(P, '광기')) { endRage(P, m, '단전이 깨지자 날뛰던 기운도 함께 흩어졌다. 텅 빈 몸으로 정신이 돌아왔다.'); return; }
        // 2026-12-09(143세 생 QA): 열아홉에 「돌아오지 못한」 뒤 백이십 년 동안 모든 물음이 「이지를 잃은 몸」이었다. 광마의 이름은 남고, 붉은 안개는 몇 해 걸러 다시 덮친다
        f.madForever = P.year; f.gwangma = 1; m.rage = 12 + Math.floor(P.R() * 13); i.say(P, '이번에는 끝내 온전히 돌아오지 못했다. 안개가 걷혀도 언제 다시 덮칠지 모른다. 강호는 나를 광마라 부른다.', 'big'); P.events.push(`${P.age}세에 광마가 되어 온전히 돌아오지 못했다`);
      } else { m.ext = (m.ext || 0) + 1; m.rage = 6 + Math.floor(P.R() * 7); }
    }
    if (f.madForever && m.rage > 0 && !P.closed && P.R() < 0.4) { const fs = i.nearFactions(P, f => f.t === '정', 500), fc = fs.length ? pk(P, fs) : null; const n = i.makeNpc(P, fc ? `${fc.n}의 토벌대` : '광마를 쫓는 고수', [0, 2]); if (fc) { n.org = fc.n; n.fid = fc.id; n.t = '정'; } yield* i.fightAsk(P, n, '광마 토벌', { forced: true, lethal: true, why: '광마' }); if (!P.alive) return; }
    return;
  }
  // 광마의 재발: 몇 해 걸러 붉은 안개가 다시 덮친다. 문을 건 해·늘그막에는 드물다
  if (f.madForever && !(m.rage > 0) && !f.talma && P.R() < (P.closed ? 0.04 : P.age >= 80 ? 0.08 : 0.18)) { m.rage = 6 + Math.floor(P.R() * 13); m.lv = 3; setTrait(P, '광증', false, false); setTrait(P, '이지 상실', true, '오래 잠잠하던 붉은 안개가 다시 눈앞을 덮었다.'); return; }
  // 광증의 발작
  if (m.lv >= 2 && !P.closed && P.R() < 0.35 + (f.ipma ? 0.15 : 0)) { P.month = 2 + Math.floor(P.R() * 10); yield* fit(P, m); P.month = 1; if (!P.alive) return; }
  // 곁에 있는 사람이 붙잡아 준다(묻지 않고)
  if (m.lv >= 1) { const hp = P.bonds.find(b => b.alive && !b.gone && (b.bond || 0) >= 60 && b.rels.some(r => ['스승', '정인', '배우자'].includes(r))); if (hp && P.R() < 0.2) { m.pts = Math.max(0, m.pts - 8); if (!(f.madHelpY > P.year - 4)) { f.madHelpY = P.year; i.say(P, `${J2(hp.name)} 요즘 내 눈빛이 이상하다며 곁을 떠나지 않았다. 그 사람 앞에서는 손이 덜 떨린다.`, 'bond'); } } }
  // 되돌아오는 길을 묻는다
  if (m.lv >= 2 && !(m.askY > P.year - 2) && P.R() < 0.5) { m.askY = P.year; yield* healAsk(P, m); if (!P.alive) return; }
  ipmaTalma(P, m, q);
  // 정파 무인이 마기를 알아본다
  if ((f.maSt || 0) >= 2 && !f.talma && P.age >= 15 && !P.captivity && !P.jail && !P.closed && !(LIFE.CULT && LIFE.CULT.inGwan && LIFE.CULT.inGwan(P)) && !(m.seenY > P.year - 4) && P.R() < 0.03 + q.ma / 600) { m.seenY = P.year; P.month = 2 + Math.floor(P.R() * 10); yield* seen(P, m, q); P.month = 1; if (!P.alive) return; }
  // 독문·비전이 드러난 뒤
  if (m.dokQ && m.dokQ.y < P.year && !P.captivity && !P.jail) { P.month = 2 + Math.floor(P.R() * 10); yield* dokVisit(P, m); P.month = 1; }
};
const J2 = n => I().J(n, '이가');

// 화면(요약 탭): 마음의 상태 한 줄
MAD.view = function (P) {
  const m = P.mad, f = P.flags, q = P.qn || {}, rows = [];
  if (f.talma) rows.push(['마도', '탈마 — 마기를 다스린다']); else if (f.ipma) rows.push(['마도', '입마 — 마기에 먹혔다']);
  if (m && (m.lv || m.rage > 0)) rows.push(['마음', m.rage > 0 ? (f.madForever ? '광마 — 돌아오지 못했다' : '이지 상실 — 피아를 가리지 못한다') : m.lv >= 2 ? '광증 — 가끔 정신을 놓는다' : '살심 — 죽이고 싶은 마음이 먼저 인다']);
  if ((q.ma || 0) >= 10) rows.push(['마기', (q.ma >= 60 ? '뼛속까지 배었다' : q.ma >= 30 ? '눈자위에 붉게 비친다' : '옅게 배었다') + (f.maBrand ? ' · 정파의 낙인' : '')]);
  else if (f.maBrand) rows.push(['마기', '정파의 낙인']);
  return rows;
};
})();
