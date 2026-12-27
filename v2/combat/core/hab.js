// 합(合) 코어 — 무공 대결(pokemon/)과 선후수(tempo/) 두 엔진만 쓰는 판정 규칙. 설계 docs/archive/history/combat-v3-design.md 3절.
// 다른 엔진은 이 파일을 읽지 않는다. 화면·진행 방식(동시 선택 턴, 행동 시각표)은 각 엔진이 따로 만든다.
// 화면에는 숫자를 내지 않는다: 이 파일의 기혈·단계·배율은 판정용이고, 밖으로는 말(line)과 표지만 나간다.
(function (G) {
const K = G.KH;
const H = G.HAB = {};
const rnd = { s: 1 };
H.seed = s => { rnd.s = (s >>> 0) || 1; };
const R = () => { rnd.s ^= rnd.s << 13; rnd.s >>>= 0; rnd.s ^= rnd.s >> 17; rnd.s ^= rnd.s << 5; rnd.s >>>= 0; return rnd.s / 4294967296; };
H.R = R;
H.seed(Date.now() & 0xffffffff);
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const pickOne = l => l[Math.floor(R() * l.length)];
// 받침에 따른 조사
const bat = w => { const c = String(w).charCodeAt(String(w).length - 1); if (c < 0xac00 || c > 0xd7a3) return 0; const j = (c - 0xac00) % 28; return j === 0 ? 0 : j === 8 ? 2 : 1; };
const Jq = (w, p) => `「${w}」` + J(w, p).slice(String(w).length); // 「이름」 뒤의 조사
const J = (w, p) => { const b = bat(w); const t = { 이: ['가', '이'], 을: ['를', '을'], 은: ['는', '은'], 와: ['와', '과'], 로: ['로', '으로'] }[p]; return w + (p === '로' ? (b === 1 ? '으로' : '로') : t[b ? 1 : 0]); };
H.J = J; H.Jq = (w, p) => Jq(w, p);
const KOR_N = ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉', '열', '열하나', '열둘', '열셋', '열넷', '열다섯', '열여섯', '열일곱', '열여덟', '열아홉', '스물'];
const TENS = ['', '열', '스물', '서른', '마흔', '쉰', '예순', '일흔', '여든', '아흔'];
const SINO = ['', '', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
// 수는 말로 쓴다: 백 아래는 고유어(예순넷), 그 위는 「백스물」「천이백」처럼 어림
H.count = n => { n = Math.max(0, Math.round(n)); if (n <= 20) return KOR_N[n] || '없음'; if (n < 100) return TENS[Math.floor(n / 10)] + (n % 10 ? KOR_N[n % 10] : ''); if (n < 1000) { const h = Math.floor(n / 100), r = Math.round((n % 100) / 10) * 10; return (SINO[h] || '') + '백' + (r ? (r === 100 ? '' : TENS[r / 10]) : ''); } const t = Math.floor(n / 1000), h = Math.round((n % 1000) / 100); return (SINO[t] || '') + '천' + (h ? (h === 10 ? '' : SINO[h] + '백') : ''); };

// ---------- 경지 ----------
const ww = (realm, stage) => K.MULT[clamp(realm, 0, 8)] * K.STAGE_MUL[clamp(stage, 0, 2)];
H.ww = ww;
H.realmName = f => `${K.REALMS[f.realm]} ${K.STAGES[f.stage]}`;
// 경지 차이 d(공격자 - 방어자) → 피해 보정. 높을수록 한 경지가 크다(경지 배율이 이미 벌어지고, 여기서 한 번 더)
const gapDmg = d => d >= 0 ? Math.pow(1.06, d) : Math.pow(0.9, -d); // 무위(기혈·힘 모두 경지 배율)가 이미 제곱으로 벌리므로 여기는 얇게
const gapAcc = d => clamp(d * 0.04, -0.16, 0.16);
const qiStep = f => { let k = 0; for (const [r, s] of K.QI_STEPS) { if (f.realm > r || (f.realm === r && f.stage >= s)) k++; else break; } return k; };
H.qiName = f => { const g = /검|창|봉|편|암기/.test(f.weapon) ? '검' : /도|부/.test(f.weapon) ? '도' : '손'; const k = qiStep(f); return k ? K.QI_NAMES[g][k - 1] : ''; };
// 성 → 성취 구간(0 소성 … 3 대성)
const tierOf = (art, sung) => { const x = sung / art.max; return x >= 1 ? 3 : x >= 0.75 ? 2 : x >= 0.42 ? 1 : 0; };
H.TIER = ['소성', '중성', '극성', '대성'];
// 경지에 맞춘 성취: 허브에서 경지를 바꾸면 무공 성도 따라간다(같은 무공이라도 삼류의 매화검법과 화경의 매화검법은 다르다)
const FR = [0.08, 0.2, 0.34, 0.5, 0.64, 0.78, 0.92, 1, 1]; // 경지마다 무공을 어디까지 익혔나(같은 경지면 비슷하다)
const sungFor = (art, base, realm, baseRealm) => clamp(Math.round(art.max * (FR[realm] + (base / art.max - FR[baseRealm]) * 0.4)), 1, art.max);

// ---------- 싸움꾼 ----------
let uid = 0;
function blank() { return { st: { atk: 0, def: 0, spd: 0, acc: 0, eva: 0 }, status: {}, wounds: { 머리: 0, 몸통: 0, 왼팔: 0, 오른팔: 0, 다리: 0 }, seen: {}, used: {}, hitBy: {}, xp: 0, grow: [], acts: 0 }; }
H.make = function (id, o = {}) {
  const c = K.CAST[id]; if (!c) throw new Error('인물 없음 ' + id);
  const realm = o.realm != null ? o.realm : c.realm, stage = o.stage != null ? o.stage : c.stage;
  const f = Object.assign(blank(), { uid: ++uid, id, name: c.name, ep: c.ep || '', title: c.title, img: K.IMG + c.img + '.webp', side: o.side || c.side, sex: c.sex, fid: c.fid, realm, stage, weapon: c.weapon, tilt: c.tilt, named: !!c.named, line: c.line || '' });
  f.arts = c.arts.map(([n, s]) => { const a = K.ARTS[n]; return { a, sung: sungFor(a, s, realm, c.realm) }; });
  if (c.heart) { const a = K.ARTS[c.heart[0]]; f.heart = { a, sung: sungFor(a, c.heart[1], realm, c.realm) }; }
  f.el = (f.heart && f.heart.a.el) || f.arts[0].a.el; f.hangma = !!(f.heart && f.heart.a.hangma);
  calc(f); f.hp = f.hpMax; f.qi = 10; f.sta = 100;
  return f;
};
H.mob = function (kind, n, o = {}) {
  const m = K.MOBS[kind]; const realm = o.realm != null ? o.realm : m.realm, stage = m.stage;
  const a = K.ARTS[m.art[0]];
  const f = Object.assign(blank(), { uid: ++uid, id: 'mob:' + kind, mob: 1, name: m.name, title: '', img: K.IMG + m.img[0] + '.webp', imgs: m.img.map(i => K.IMG + i + '.webp'), side: o.side || m.side, fid: m.fid, realm, stage, weapon: m.weapon, tilt: { 힘: 1, 속: 1, 골: 1, 교: 0.9 }, arts: [{ a, sung: m.art[1] }], el: a.el });
  f.n = n; f.n0 = n; calc(f); f.hpRef = f.hpMax; f.hpMax *= 0.42; f.hpOne = f.hpMax; f.hp = f.hpOne; f.qi = 10; f.sta = 100; // 졸개 하나는 같은 경지의 제대로 된 한 수에 쓰러진다
  return f;
};
// 부대(지휘관의 조종 대상). 사람 수가 기혈이고 명령이 초식이다
H.unit = function (name, men, realm, side, img) {
  const f = Object.assign(blank(), { uid: ++uid, id: 'unit', unit: 1, name, title: '부대', img: K.IMG + img + '.webp', side, realm, stage: 1, weapon: '검', tilt: { 힘: 1, 속: 1, 골: 1, 교: 1 }, arts: [], el: '무' });
  f.n = men; f.n0 = men; calc(f); f.hpOne = f.hpMax; f.hp = f.hpOne; f.qi = 10; f.sta = 100; f.orders = K.ORDERS.map((o, i) => ({ i, n: o.n, title: o.n, t: o.hold || o.retreat ? '수' : o.guard ? '수' : '공', my: o.my, pow: [o.pow * 2.4, 0, 0, 0], hits: [1, 0, 0, 0], cost: 0, area: 3, order: o, desc: o.line, word: o.line }));
  return f;
};
function calc(f) {
  f.ww = ww(f.realm, f.stage) * (f.burst ? 3 : 1) * (f.mob ? 0.85 : 1);
  const t = f.tilt;
  f.atk = f.ww * t.힘; f.spd = f.ww * t.속 * (1 + 0.04 * f.realm); f.def = f.ww * t.골; f.tec = t.교;
  const old = f.hpMax; f.hpMax = 100 * Math.sqrt(f.ww) * (0.8 + 0.2 * t.골) / (f.burst ? Math.sqrt(3) : 1); // 기혈은 무위의 제곱근: 한 경지 위는 버거운 정도, 두 경지 위는 벽
  if (old && f.hp != null && !f.mob && !f.unit) f.hp = Math.min(f.hpMax, f.hp * f.hpMax / old);
}
H.calc = calc;
H.alive = f => f.mob || f.unit ? f.n > 0 : f.hp > 0 && !f.out;
// 쓸 수 있는 초식(성취로 열린 것, 부상·내공에 막힌 것은 note)
const BASIC = { n: '기본 검격', title: '기본기', t: '공', my: '강', pow: [1.1, 1.1, 1.1, 1.1], hits: [1, 1, 1, 1], cost: 0, basic: 1, desc: '배운 대로 곧게 친다. 내력을 거의 쓰지 않는다.', word: '' };
const BREATH = { n: '숨 고르기', title: '숨 고르기', t: '수', my: '유', pow: [0, 0, 0, 0], hits: [0, 0, 0, 0], cost: 0, breath: 1, desc: '자세를 낮추고 숨을 고른다. 기력이 돌아온다. 내공은 돌아오지 않는다.', word: '' };
H.BASIC = BASIC; H.BREATH = BREATH;
H.forms = function (f, opt = {}) {
  if (f.unit) return f.orders.map(o => ({ art: null, f: o, tier: 0, ok: true }));
  const out = [];
  for (const x of f.arts) {
    if (!x.a.forms) continue;
    const tier = tierOf(x.a, x.sung);
    for (const fm of x.a.forms) if (fm.at <= x.sung) {
      let note = '';
      const hand = /검|도|부|창|봉|편|조|권|장|지|암기/.test(x.a.k) && !/각|퇴|보법|신법|경공/.test(x.a.k);
      if (hand && f.wounds.오른팔 >= 3 && /검|도|부|창|봉|편|암기/.test(x.a.k)) note = '팔을 잃어 쓸 수 없다';
      else if (fm.q && qiStep(f) < 3) note = '';
      const cost = costOf(f, fm);
      if (!note && cost > f.qi + 1e-9) note = '내공이 모자란다';
      out.push({ art: x.a, f: fm, tier, ok: !note, note, cost });
    }
  }
  if (opt.all) return out;
  return out;
};
const costOf = (f, fm) => Math.round(fm.cost * (f.status.internal ? 1.5 : 1) * (f.burst ? 0 : 1) * 10) / 10;
H.costOf = costOf;
// 장착 초식(엔진이 넷이나 여섯을 고른다): 주무공의 높은 초식부터, 공·변·수·살이 섞이게, 경신 하나
H.loadout = function (f, n) {
  const all = H.forms(f).filter(x => x.f.at != null);
  const main = all.filter(x => x.art.role !== '경신'), move = all.filter(x => x.art.role === '경신');
  const pick = [], has = new Set();
  const take = x => { if (x && !has.has(x.f.n) && pick.length < n) { pick.push(x); has.add(x.f.n); } };
  const byT = t => main.filter(x => x.f.t === t).sort((a, b) => b.art.gi - a.art.gi || b.f.i - a.f.i);
  take(byT('살')[0]); take(byT('공')[0]); take(byT('변')[0]); take(move.sort((a, b) => b.art.gi - a.art.gi || b.f.i - a.f.i)[0]); take(byT('수')[0]); take(byT('공')[1]); take(byT('변')[1]); take(byT('공')[2]);
  for (const x of main) take(x);
  return pick;
};

// ---------- 단계 ----------
const stMul = s => s >= 0 ? (2 + s) / 2 : 2 / (2 - s);
const accMul = s => s >= 0 ? (3 + s) / 3 : 3 / (3 - s);
const ST_WORD = { atk: ['손이 무거워졌다', '힘이 실렸다'], def: ['빈틈이 늘었다', '몸이 단단해졌다'], spd: ['발이 무거워졌다', '몸이 가벼워졌다'], acc: ['눈이 흐려졌다', '눈이 맑아졌다'], eva: ['몸놀림이 굳었다', '몸놀림이 날래졌다'] };
const ST_NAME = { atk: '힘', def: '방비', spd: '빠르기', acc: '눈', eva: '몸놀림' };
H.ST_NAME = ST_NAME;
function shift(f, k, d, out) {
  const b = f.st[k], a = clamp(b + d, -6, 6); f.st[k] = a; if (a === b) { out.push({ k: 'line', t: `${J(f.name, '은')} 더 바뀌지 않는다.`, who: f.uid }); return; }
  out.push({ k: 'stat', who: f.uid, stat: k, d: a - b, t: `${f.name}의 ${ST_WORD[k][d > 0 ? 1 : 0]}${Math.abs(d) >= 2 ? ' — 크게' : ''}.` });
}
H.shift = shift;
// 실효 빠르기: 단계·둔화·다리·탈진
H.speed = f => f.spd * stMul(f.st.spd) * (f.status.slow ? 0.67 : 1) * (1 - 0.2 * f.wounds.다리) * (f.sta < 20 ? 0.75 : 1) * (f.mob ? 0.9 : 1);

// ---------- 상성 ----------
const CYC = K.MY_CYCLE;
H.myVs = (a, b) => { if (!a || !b || a === b) return 1; const i = CYC.indexOf(a), j = CYC.indexOf(b); return (i + 1) % 4 === j ? 1.6 : (j + 1) % 4 === i ? 0.62 : 1; };
const elVs = (att, def, fm) => { if (att.hangma && def.el === '마') return 1.5; if (att.el === '마' && def.el !== '마' && !def.hangma) return 1.15; if (def.hangma && att.el === '마') return 0.8; return 1; };
// 상대의 자세(이번 합에 고른 초식의 묘리, 없으면 주무공의 묘리)
H.stance = f => (f.cur && f.cur.f && f.cur.f.my) || (f.arts[0] && f.arts[0].a.my) || '강';

// ---------- 한 수 ----------
// ctx: { gang 협공 수, style 'fast'|'strong'|null(4번 엔진), prep, terrain, lethal }
H.strike = function (att, def, pick, ctx = {}) {
  const out = [], fm = pick.f, art = pick.art, tier = pick.tier || 0;
  att.acts++;
  if (fm.breath) { const g = 22 + 10 * (att.tilt.골); att.sta = Math.min(100, att.sta + g); if (att.status.bleed) att.status.bleed = Math.max(0, att.status.bleed - 1); out.push({ k: 'line', who: att.uid, t: `${J(att.name, '은')} 자세를 낮추고 숨을 골랐다. 거칠던 숨이 가라앉는다.` }); return out; }
  const cost = costOf(att, fm) * (ctx.style === 'strong' ? 1.5 : ctx.style === 'fast' ? 0.8 : 1);
  att.qi = Math.max(0, Math.round((att.qi - cost) * 10) / 10);
  att.sta = Math.max(0, att.sta - ({ 공: 6, 변: 7, 수: 4, 살: 14 }[fm.t] || 5) * (ctx.style === 'strong' ? 1.4 : 1) * (att.realm >= 6 ? 0.5 : 1));
  att.used[fm.n] = (att.used[fm.n] || 0) + 1;
  // 효과만 있는 수(경신·수비 자세)
  if (fm.self) { for (const [k, d] of Object.entries(fm.self)) if (d) shift(att, k, d * (ctx.style === 'strong' ? 2 : 1) / (ctx.style === 'strong' && d >= 2 ? 2 : 1), out); }
  if (art && art.fx && art.fx.includes('awe') && fm.move && def) shift(def, 'atk', -1, out);
  if (fm.order) return orderStrike(att, def, fm, ctx, out);
  if (fm.ploy) return ployStrike(att, def, fm, ctx, out);
  if (fm.sol) return solStrike(att, def, fm, ctx, out);
  const hits = (fm.hits[tier] || 0) + (fm.fx === 'combo' ? 1 : 0);
  if (!hits || !def) return out;
  if (att.status.stun) { att.status.stun = 0; out.push({ k: 'line', who: att.uid, t: `${J(att.name, '은')} 손발이 굳어 움직이지 못했다.` }); return out; }
  if (att.status.confuse && R() < 0.35) { att.status.confuse--; out.push({ k: 'line', who: att.uid, t: `${J(att.name, '은')} 정신이 흔들려 엉뚱한 데를 쳤다.` }); return out; }
  // 명중
  const d = att.realm - def.realm;
  let acc = (fm.t === '변' ? 0.95 : fm.t === '살' ? 0.82 : 0.9) + gapAcc(d) + (att.tec - 1) * 0.3;
  acc *= accMul(att.st.acc - def.st.eva - (def.status.phantom ? 1 : 0) - (ctx.terrainFoe === def.uid ? 0 : 0));
  if (att.wounds.머리) acc *= 0.9;
  const seen = (def.seen[att.uid + fm.n] || 0); if (seen >= 2) acc *= 0.7; // 간파당한 초식
  if (att.used[fm.n] >= 3 && ctx.style !== 'fast') acc *= 0.9; // 같은 수를 거듭 쓰면 읽힌다
  if (ctx.accMul) acc *= ctx.accMul; // 엔진이 얹는 명중 보정(읽힌 연속 수 등)
  if (ctx.ambush) acc = 1.5;
  // 피해의 바탕
  const gang = fm.q && att.realm >= 5, sword = fm.q && att.realm === 4;
  // 피해는 상대 기혈의 몫으로 잰다: 같은 경지면 경지와 상관없이 비슷한 길이, 경지 차이는 무위 비의 1.5제곱으로 벌어진다
  let mul = (def.hpRef || def.hpMax) / 100 * (fm.pow[tier] || 1) * 4.5 * (ctx.ambush ? 1.4 : Math.pow(att.atk / Math.max(0.2, def.def), 0.75) * gapDmg(d)) * stMul(att.st.atk) / stMul(gang && def.realm < 5 ? 0 : def.st.def + (def.status.guard ? 1 : 0));
  const myv = (fm.fx === 'immune' || (art && art.fx && art.fx.includes('immune'))) ? Math.max(1, H.myVs(fm.my, H.stance(def))) : H.myVs(fm.my, H.stance(def));
  mul *= myv * elVs(att, def, fm);
  if (gang) mul *= def.realm >= 5 ? 1 : 1.35; else if (sword) mul *= 1.15;
  if (ctx.style === 'strong') mul *= 1.45; else if (ctx.style === 'fast') mul *= 0.7;
  if (ctx.gang > 1) mul *= 1 + 0.15 * Math.min(4, ctx.gang - 1); // 합격: 막을 손이 모자란다
  if (att.wounds.오른팔 >= 2 && art && /검|도|부|창|봉|편|암기/.test(art.k)) mul *= att.wounds.오른팔 >= 3 ? 0.5 : 0.65;
  if (att.sta < 20) mul *= 0.75;
  if (att.mob) mul *= Math.min(att.n, 4) * 0.42; // 한 번에 덤빌 수 있는 건 넷, 하나하나는 약하다
  if (att.status.awe) mul *= 0.8;
  if (myv > 1) out.push({ k: 'my', who: att.uid, good: 1, t: `상성이 맞았다 — ${K.MY_LINE[fm.my]}.` });
  else if (myv < 1) out.push({ k: 'my', who: att.uid, good: 0, t: `상성이 어긋났다. ${K.MY_GLYPH[fm.my]}의 수가 ${K.MY_GLYPH[H.stance(def)]}의 자세에 걸렸다.` });
  if (gang) out.push({ k: 'gang', who: att.uid, t: def.realm >= 5 ? `강기와 강기가 부딪쳤다.` : `${H.qiName(att)}! 막는 병기도 호신기도 소용이 없다.` });
  else if (sword && R() < 0.5) out.push({ k: 'line', who: att.uid, t: `칼끝에서 ${H.qiName(att)}가 뻗었다.` });
  let landed = 0, total = 0, killed = 0;
  const area = fm.area && (def.mob || def.unit) ? fm.area : 1;
  for (let h = 0; h < hits; h++) {
    if (!H.alive(def)) break;
    if (R() > acc) continue;
    let dm = mul * (0.65 + R() * 0.7) * (h === 0 && fm.fx === 'crit' ? 1.6 : 1);
    const crit = R() < (ctx.ambush ? 1 : 1 / 11 + (fm.fx === 'crit' ? 0.12 : 0) + (att.tec - 1) * 0.1);
    if (crit) dm *= ctx.ambush ? 2.5 : 1.5;
    landed++;
    if (def.mob || def.unit) { const k = killMob(def, dm * area, area); killed += k; total += dm; }
    else { def.hp -= dm; total += dm; }
    if (def.status.reflect) { att.hp -= dm / def.hpMax * att.hpMax * 0.3; def.status.reflect = 0; out.push({ k: 'line', who: def.uid, t: `받은 힘이 되돌아가 ${J(att.name, '을')} 때렸다.` }); }
  }
  if (!landed) { out.push({ k: 'miss', who: att.uid, tgt: def.uid, t: missLine(att, def, fm) }); return out; }
  // 간파: 같은 초식을 두 번 맞으면 그 초식이 읽힌다
  if (!def.mob && !def.unit) { const key = att.uid + fm.n; def.hitBy[key] = (def.hitBy[key] || 0) + 1; if (def.hitBy[key] === 2 && !fm.basic) { def.seen[key] = 2; def.grow.push(`간파 「${fm.n}」`); out.push({ k: 'grow', who: def.uid, t: `${J(def.name, '은')} 「${fm.n}」의 길을 간파했다. 다음에는 쉽게 맞지 않는다.` }); } }
  const frac = total / def.hpMax;
  out.push({ k: 'hit', who: att.uid, tgt: def.uid, frac, hits: landed, of: hits, killed, t: hitLine(att, def, fm, landed, hits, frac, killed) });
  // 효과
  const fx = fm.fx || (ctx.poison ? 'poison' : null);
  if (ctx.poison && !def.mob && fm.t !== '수' && (!def.status.poison || R() < 0.4)) applyFx(att, def, 'poison', out, ctx);
  if (fx && fx !== 'poison') applyFx(att, def, fx, out, ctx, ctx.style === 'strong');
  if (fx === 'poison' && !ctx.poison) applyFx(att, def, 'poison', out, ctx);
  if (ctx.ambush && !def.mob && !def.unit) { def.status.stun = 1; out.push({ k: 'status', who: def.uid, s: '흐트러짐', t: `숨어 있던 칼이었다. ${J(def.name, '은')} 자세가 무너졌다.` }); wound(att, def, Math.max(frac, 0.31), art, ctx, out); }
  else if (!def.mob && !def.unit) wound(att, def, frac, art, ctx, out);
  att.xp += 1 + (myv > 1 ? 1 : 0);
  return out;
};
function killMob(def, dm, area) {
  let k = 0; let left = dm;
  const cap = area <= 1 ? Math.max(1, Math.min(2, Math.floor(dm / def.hpOne))) : area * 2; // 한 칼에 하나, 넘치면 둘. 휩쓰는 초식은 여럿
  while (left > 0 && def.n > 0 && k < cap) { if (left >= def.hp) { left -= def.hp; def.n--; k++; def.hp = def.hpOne; } else { def.hp -= left; left = 0; } }
  return k;
}
function orderStrike(att, def, fm, ctx, out) {
  const o = fm.order;
  if (o.hold) { att.sta = Math.min(100, att.sta + 25); shift(att, 'def', 1, out); out.push({ k: 'line', who: att.uid, t: `${J(att.name, '이')} 자리를 지키며 숨을 골랐다.` }); return out; }
  if (o.retreat) { att.retreat = 1; out.push({ k: 'line', who: att.uid, t: `${J(att.name, '이')} 대열을 지키며 물러섰다.` }); return out; }
  if (o.guard) shift(att, 'def', 2, out);
  if (!def || !o.pow) return out;
  const lost = massHit(att, def, o.pow * (o.flank ? 1.25 : 1), o.my, ctx);
  if (o.risk) { const l = Math.round(att.n * 0.05 * R()); att.n = Math.max(0, att.n - l); }
  if (o.ranged) shift(def, 'spd', -1, out);
  out.push({ k: 'hit', who: att.uid, tgt: def.uid, killed: lost, frac: lost / Math.max(1, def.n0 || 1), t: `${J(att.name, '이')} ${o.n}! ${lost ? `${def.name} ${J(H.count(lost), '이')} 쓰러졌다` : `${J(def.name, '은')} 버텨 냈다`}.` });
  return out;
}
// 무리·부대에 대한 집단 타격: 맞붙는 사람 수(최대 마흔) × 위력 × 경지 차이 × 상성
function massHit(att, def, pow, my, ctx) {
  const d = att.realm - def.realm, men = att.unit || att.mob ? Math.min(att.n, 40) : 6 * att.ww;
  const myv = H.myVs(my, H.stance(def));
  let k = men * pow * 0.07 * gapDmg(d) * stMul(att.st.atk) / stMul(def.st.def) * myv * (0.75 + R() * 0.5) * (ctx.style === 'strong' ? 1.45 : ctx.style === 'fast' ? 0.7 : 1) * (ctx.massMul || 1);
  if (def.mob || def.unit) { const n = Math.min(def.n, Math.round(k)); def.n -= n; return n; }
  def.hp -= def.hpMax * Math.min(0.3, k * 0.02); return 0;
}
H.massHit = massHit;
// 군사의 계책: 준비(prep)가 끝나야 터진다
H.ploys = () => K.PLOYS.map((p, i) => ({ i, n: p.n, title: p.n, t: p.pow ? '공' : '변', my: '환', pow: [p.pow, 0, 0, 0], hits: [1, 0, 0, 0], cost: 0, ploy: p, desc: p.line, word: p.line }));
function ployStrike(att, def, fm, ctx, out) {
  const p = fm.ploy;
  att.plan = att.plan || {};
  if (p.prep && !att.plan[p.n]) { att.plan[p.n] = p.prep; out.push({ k: 'line', who: att.uid, t: `${Jq(p.n, '을')} 준비한다. ${p.line}` }); return out; }
  if (att.plan[p.n] > 1) { att.plan[p.n]--; out.push({ k: 'line', who: att.uid, t: `「${p.n}」 준비가 무르익는다.` }); return out; }
  delete att.plan[p.n];
  if (p.pow && def) { const k = massHit(att, def, p.pow * 1.6, '환', ctx); out.push({ k: 'hit', who: att.uid, tgt: def.uid, killed: k, frac: k / Math.max(1, def.n0 || 1), t: `${Jq(p.n, '이')} 터졌다! ${def.mob || def.unit ? `${def.name} ${J(H.count(k), '이')} 쓰러졌다` : `${J(def.name, '이')} 크게 흔들렸다`}.` }); }
  if (p.stun && def) { def.status.stun = 1; out.push({ k: 'status', who: def.uid, s: '혼란', t: `${J(def.name, '은')} 갑작스러운 화살비에 발이 묶였다.` }); }
  if (p.slow && def) shift(def, 'spd', -2, out);
  if (p.morale) { ctx.war && (ctx.war.foe.morale = clamp(ctx.war.foe.morale + p.morale, 0, 100)); if (def) shift(def, 'atk', -1, out); out.push({ k: 'war', t: '거짓 서찰이 돌았다. 마교 장수들이 서로를 의심한다.' }); }
  if (p.read && def) { def.read = 2; shift(att, 'acc', 2, out); out.push({ k: 'line', who: att.uid, t: `첩자의 전갈 — 적의 다음 움직임이 손바닥처럼 보인다.` }); }
  if (p.named) { if (ctx.war) ctx.war.duelBoost = (ctx.war.duelBoost || 0) + 0.12; out.push({ k: 'war', t: '아껴 둔 고수들이 고개 위 명숙의 싸움으로 달려갔다.' }); }
  return out;
}
// 병사의 행동: 대열과 동료
H.soldier = () => K.SOLDIER.map((p, i) => ({ i, n: p.n, title: p.n, t: i === 0 ? '수' : '공', my: i === 2 ? '강' : '유', pow: [i === 1 ? 1.6 : i === 2 ? 2.4 : 0, 0, 0, 0], hits: [i === 1 || i === 2 ? 1 : 0, 0, 0, 0], cost: 0, sol: i + 1, desc: p.line, word: p.line }));
function solStrike(att, def, fm, ctx, out) {
  const squad = ctx.squad;
  if (fm.sol === 1) { shift(att, 'def', 1, out); if (squad) shift(squad, 'def', 1, out); out.push({ k: 'line', who: att.uid, t: '방패와 창을 맞댔다. 대열이 단단해진다.' }); return out; }
  if (fm.sol === 4) { if (squad && squad.n < squad.n0) { squad.n++; out.push({ k: 'line', who: att.uid, t: `쓰러진 동료를 뒤로 끌어냈다. ${squad.name}이 다시 한 사람을 얻었다.` }); } else out.push({ k: 'line', who: att.uid, t: '끌어낼 동료가 없다. 대열 뒤를 지켰다.' }); return out; }
  const pick = { f: { n: fm.n, t: '공', my: fm.my, pow: [fm.pow[0], 0, 0, 0], hits: [1, 0, 0, 0], cost: 0, basic: 1 }, art: null, tier: 0 };
  const o = H.strike(att, def, pick, Object.assign({}, ctx, { gang: fm.sol === 2 && squad && squad.n ? 2 : 1, style: fm.sol === 3 ? 'strong' : null }));
  if (fm.sol === 3) { shift(att, 'def', -1, o); }
  out.push(...o); return out;
}
function applyFx(att, def, fx, out, ctx, strong) {
  const S = def.status, nm = def.name;
  switch (fx) {
    case 'eva': case 'phantom': shift(att, 'eva', 1, out); break;
    case 'guard': shift(att, 'def', 1, out); break;
    case 'first': break;
    case 'awe': shift(def, 'atk', -1, out); S.awe = 2; break;
    case 'slow': shift(def, 'spd', -1, out); S.slow = 3; break;
    case 'break': shift(def, 'def', -1, out); break;
    case 'stun': if (R() < (strong ? 0.5 : 0.3)) { S.stun = 1; out.push({ k: 'status', who: def.uid, s: '마비', t: `혈이 짚혔다. ${J(nm, '은')} 손발이 굳었다.` }); } break;
    case 'bleed': S.bleed = Math.max(S.bleed || 0, 3); out.push({ k: 'status', who: def.uid, s: '출혈', t: `${nm}의 상처에서 피가 멎지 않는다.` }); break;
    case 'burn': S.burn = 3; shift(def, 'def', -1, out); break;
    case 'poison': if (def.realm >= 6) { out.push({ k: 'line', who: def.uid, t: `독이 스몄지만 ${J(nm, '은')} 만독불침이다.` }); break; } if (!S.poison) out.push({ k: 'status', who: def.uid, s: '중독', t: `독이 스며들었다. ${nm}의 입술이 검게 변한다.` }); S.poison = (S.poison || 0) + 1; break;
    case 'confuse': S.confuse = 2; out.push({ k: 'status', who: def.uid, s: '혼란', t: `${nm}의 눈빛이 흐려졌다.` }); break;
    case 'drain': { const q = Math.min(def.qi, 0.6); def.qi -= q; att.qi = Math.min(10, att.qi + q); out.push({ k: 'line', who: att.uid, t: `${J(att.name, '이')} ${nm}의 기운을 빨아들였다.` }); break; }
    case 'reflect': att.status.reflect = 1; break;
    case 'heal': att.hp = Math.min(att.hpMax, att.hp + att.hpMax * 0.08); break;
    case 'crit': break;
  }
}
const PARTS = [['몸통', 35], ['오른팔', 20], ['왼팔', 13], ['다리', 20], ['머리', 12]];
const SEV = ['', '경상', '중상', '절단'];
function wound(att, def, frac, art, ctx, out) {
  if (frac < 0.14) return;
  let r = R() * 100, part = '몸통'; for (const [p, w] of PARTS) { if ((r -= w) < 0) { part = p; break; } }
  const cur = def.wounds[part];
  let sev = frac >= 0.3 ? 2 : 1;
  const edged = art && /검|도|부/.test(art.k);
  if ((part === '오른팔' || part === '왼팔') && cur >= 2 && edged && ctx.lethal && frac >= 0.22 && R() < 0.45) sev = 3;
  if (part === '머리' || part === '몸통' || part === '다리') sev = Math.min(sev, 2);
  const nv = Math.max(cur, sev === cur && sev < 2 ? sev + 1 : sev);
  if (nv === cur) return;
  def.wounds[part] = nv;
  if (part === '몸통' && art && /장|권/.test(art.k)) def.status.internal = 1;
  const L = {
    1: { 몸통: '옆구리가 베였다', 오른팔: '오른팔이 찢겼다', 왼팔: '왼팔에 상처가 났다', 다리: '허벅지가 베였다', 머리: '이마가 찢겨 피가 눈으로 흐른다' },
    2: { 몸통: '갈비뼈가 나갔다', 오른팔: '오른팔 힘줄이 상했다. 병기가 흔들린다', 왼팔: '왼팔이 축 늘어졌다', 다리: '다리를 깊이 다쳤다. 발이 무겁다', 머리: '머리를 맞아 눈앞이 아찔하다' },
    3: { 오른팔: '오른팔이 떨어져 나갔다', 왼팔: '왼팔이 떨어져 나갔다' },
  };
  out.push({ k: 'wound', who: def.uid, part, sev: nv, t: `${def.name} — ${L[nv][part]}.` });
  if (nv === 3 && part === '오른팔') out.push({ k: 'line', who: def.uid, t: `${J(def.name, '은')} 이제 병기를 쥔 초식을 쓸 수 없다. 남은 손과 발로 싸워야 한다.` });
  if (part === '다리' && nv >= 2) shift(def, 'spd', -1, out);
}
const missLine = (a, d, fm) => pickOne([`${a.name}의 「${fm.n}」 — ${J(d.name, '이')} 반 걸음 비켜섰다.`, `${Jq(fm.n, '이')} 허공을 갈랐다.`, `${J(d.name, '은')} 「${fm.n}」의 끝을 읽고 있었다.`]);
function hitLine(a, d, fm, landed, hits, frac, killed) {
  if (d.mob || d.unit) return killed ? `「${fm.n}」! ${d.name} ${J(H.count(killed), '이')}${killed > 1 ? ' 한꺼번에' : ''} 쓰러졌다.` : `${Jq(fm.n, '이')} ${d.name} 사이를 휩쓸었지만 쓰러뜨리지 못했다.`;
  const deg = frac >= 0.35 ? '깊숙이 파고들었다' : frac >= 0.2 ? '제대로 들어갔다' : frac >= 0.08 ? '닿았다' : '스쳤을 뿐이다';
  const multi = hits > 1 ? (landed === hits ? `${H.count(hits)} 갈래가 모두 ` : `${H.count(hits)} 갈래 가운데 ${H.count(landed)}${landed === 1 ? '이' : '이'} `) : '';
  return `${a.name}의 「${fm.n}」 — ${multi}${deg}.`;
}
// 내공은 숫자가 아니라 말: 남은 양과 드는 양
H.qiWord = q => q >= 8.5 ? '가득' : q >= 6 ? '넉넉' : q >= 3.5 ? '절반' : q >= 1 ? '부족' : '고갈';
H.costWord = c => c <= 0 ? '' : c < 0.5 ? '적음' : c < 0.9 ? '보통' : c < 2 ? '큼' : '매우 큼';
H.hpWord = f => { if (f.mob || f.unit) { const r = f.n / Math.max(1, f.n0 || f.n); return f.n <= 0 ? '흩어졌다' : r > 0.75 ? '무리가 두텁다' : r > 0.45 ? '절반쯤 남았다' : r > 0.2 ? '듬성듬성하다' : '몇 남지 않았다'; } const x = f.hp / f.hpMax; return x > 0.85 ? '멀쩡하다' : x > 0.6 ? '숨이 조금 거칠다' : x > 0.35 ? '피를 흘린다' : x > 0.15 ? '비틀거린다' : x > 0 ? '쓰러지기 직전' : '쓰러졌다'; };
H.frac = f => f.mob || f.unit ? f.n / Math.max(1, f.n0) : clamp(f.hp / f.hpMax, 0, 1);
// 합이 끝날 때: 출혈·독·화상, 기력, 상태 줄이기
H.tick = function (f, out) {
  if (!H.alive(f) || f.mob || f.unit) return;
  const S = f.status;
  if (S.bleed) { f.hp -= f.hpMax * 0.04; S.bleed--; out.push({ k: 'dot', who: f.uid, t: `${J(f.name, '은')} 피를 흘린다.` }); }
  if (S.poison) { f.hp -= f.hpMax * (0.035 + 0.01 * Math.min(3, S.poison)); out.push({ k: 'dot', who: f.uid, t: `독기가 ${f.name}의 맥을 타고 돈다.` }); }
  if (S.burn) { f.hp -= f.hpMax * 0.03; S.burn--; }
  for (const k of ['slow', 'awe', 'confuse']) if (S[k]) S[k]--;
  if (f.burst) { f.burst--; if (!f.burst) { f.spent = 1; calc(f); f.hp = Math.min(f.hp, f.hpMax * 0.08); f.qi = 0; out.push({ k: 'line', who: f.uid, t: `회광반조가 꺼졌다. ${J(f.name, '은')} 무릎이 꺾였다. 단전이 텅 비었다.` }); } }
  f.sta = Math.min(100, f.sta + (f.wounds.몸통 >= 2 ? 1 : 3));
  if (f.sta <= 0 && !S.tired) { S.tired = 1; out.push({ k: 'status', who: f.uid, s: '탈진', t: `${J(f.name, '은')} 탈진했다. 팔이 올라가지 않는다.` }); }
  if (f.sta > 30) S.tired = 0;
  if (f.hp <= 0) out.push({ k: 'down', who: f.uid, t: `${J(f.name, '이')} 쓰러졌다.` });
};
// 깨달음: 위기를 넘기거나 상성으로 큰 수를 넣었을 때
H.insight = function (f, out, why) {
  if (f.mob || f.unit || f.woke >= 2) return false;
  const p = why === 'crisis' ? 0.3 : 0.12;
  if (R() > p) return false;
  f.woke = (f.woke || 0) + 1;
  const main = f.arts[0];
  const next = main.a.forms && main.a.forms.find(x => x.at > main.sung);
  if (next && R() < 0.6) { main.sung = next.at; f.grow.push(`깨달음 「${next.n}」`); out.push({ k: 'grow', who: f.uid, big: 1, t: `깨달음 — 막혀 있던 「${main.a.n}」의 다음 길이 열렸다. ${next.title}!` }); return true; }
  if (f.stage < 2) { f.stage++; calc(f); f.grow.push(`경지 ${K.STAGES[f.stage]}`); out.push({ k: 'grow', who: f.uid, big: 1, t: `벽 하나가 무너졌다. ${J(f.name, '은')} ${K.REALMS[f.realm]} ${K.STAGES[f.stage]}에 들어섰다.` }); return true; }
  shift(f, 'acc', 1, out); f.grow.push('견식'); return true;
};
// 목숨 걸기: 회광반조. 세 합 동안 무위 두 배 남짓, 내공 가득, 끝나면 무너진다. 결과에 두 계절 요양과 내공 손실이 남는다
H.burst = function (f, out) {
  if (f.spent || f.burst) return false;
  f.burst = 3; f.burstUsed = 1; calc(f); f.qi = 10; f.sta = 100;
  out.push({ k: 'burst', who: f.uid, t: `${J(f.name, '이')} 목숨을 걸었다. 회광반조 — 꺼져 가던 기운이 마지막으로 타오른다.` });
  return true;
};
H.useItem = function (f, it, tgts, out) {
  const fx = K.ITEMS[it].fx;
  if (fx === 'stanch') { f.status.bleed = 0; f.hp = Math.min(f.hpMax, f.hp + f.hpMax * 0.12); out.push({ k: 'line', who: f.uid, t: `${J(f.name, '이')} 금창약을 발랐다. 피가 멎었다.` }); }
  if (fx === 'qi') { f.qi = Math.min(10, f.qi + 2.5); out.push({ k: 'line', who: f.uid, t: `${J(f.name, '이')} 소환단을 삼켰다. 단전에 기운이 돈다.` }); }
  if (fx === 'cure') { f.status.poison = 0; out.push({ k: 'line', who: f.uid, t: `${J(f.name, '이')} 해독단을 삼켰다. 검게 죽던 입술에 핏기가 돈다.` }); }
  if (fx === 'bomb') { for (const t of tgts) { if (t.mob) { const k = Math.min(t.n, 2 + Math.floor(R() * 3)); t.n -= k; out.push({ k: 'hit', who: f.uid, tgt: t.uid, killed: k, t: `진천뢰가 터졌다! ${t.name} ${J(H.count(k), '이')} 나가떨어졌다.` }); } else if (H.alive(t)) { t.hp -= t.hpMax * (t.realm >= 5 ? 0.04 : 0.15); shift(t, 'acc', -1, out); } } }
  if (fx === 'smoke') { f.status.phantom = 2; shift(f, 'eva', 2, out); out.push({ k: 'line', who: f.uid, t: `연막이 퍼졌다. 사방이 뿌옇다.` }); }
};

// ---------- 생각(상대·동료) ----------
H.think = function (f, foes, allies, opt = {}) {
  const live = foes.filter(H.alive); if (!live.length) return null;
  const tgt = live.filter(x => !x.mob).sort((a, b) => H.frac(a) - H.frac(b))[0] || live[0];
  if (f.unit) { const os = f.orders; const pick = f.n < f.n0 * 0.25 ? os[5] : H.frac(tgt) < 0.4 ? os[0] : pickOne([os[0], os[1], os[2], os[3], os[0]]); return { pick: { f: pick, art: null, tier: 0 }, tgt }; }
  if (!f.mob && f.hp < f.hpMax * 0.22 && !f.spent && opt.lethal && f.realm >= 3 && R() < 0.35) return { burst: 1, tgt };
  const forms = H.forms(f).filter(x => x.ok);
  if (f.sta < 15 && R() < 0.6) return { pick: { f: BREATH, art: null, tier: 0 }, tgt };
  if (!forms.length) return { pick: { f: BASIC, art: null, tier: 0 }, tgt };
  const st = H.stance(tgt);
  let best = null, bv = -1;
  for (const x of forms) {
    let v = (x.f.pow[x.tier] || 0) * (x.f.hits[x.tier] || 0) + 0.3;
    v *= H.myVs(x.f.my, st);
    if (x.f.self) v = (f.st.spd < 1 ? 2.2 : 0.3) * (f.acts < 3 ? 1.3 : 0.6);
    if (x.f.t === '살') v *= f.qi >= 4 && H.frac(tgt) < 0.55 ? 1.2 : 0.4;
    if (x.f.area && tgt.mob) v *= 2;
    if ((f.used[x.f.n] || 0) >= 2) v *= 0.7;
    v *= 0.75 + R() * 0.5;
    if (v > bv) { bv = v; best = x; }
  }
  return { pick: best, tgt: best && best.f.area && live.find(x => x.mob) ? live.find(x => x.mob) : tgt };
};

// ---------- 세력전 전황(전체) ----------
// 플레이어 주변 장면 밖에서 흘러간다. 명숙 둘의 결투가 사기를 움직이고, 사기와 병력이 다음 합의 증원과 결착을 정한다
H.war = function (sc) {
  const A = sc.armies;
  return { ally: { name: A.ally.name, n: A.ally.n, n0: A.ally.n, morale: A.ally.morale }, foe: { name: A.foe.name, n: A.foe.n, n0: A.foe.n, morale: A.foe.morale }, duel: { a: 0.5, rounds: 0, done: 0 }, log: [] };
};
H.warTick = function (w, mods = {}) {
  const out = [];
  const a = w.ally, f = w.foe;
  const pa = a.n * (0.6 + a.morale / 100) * (mods.ally || 1), pf = f.n * (0.6 + f.morale / 100) * (mods.foe || 1) * 1.25; // 마교 한 사람이 연합 한 사람보다 세다
  const la = Math.round(pf * (0.025 + R() * 0.02)), lf = Math.round(pa * (0.025 + R() * 0.02));
  a.n = Math.max(0, a.n - la); f.n = Math.max(0, f.n - lf);
  a.morale = clamp(a.morale + (lf > la ? 2 : -2) + (mods.allyMorale || 0), 0, 100); f.morale = clamp(f.morale + (la > lf ? 2 : -2) + (mods.foeMorale || 0), 0, 100);
  // 명숙 대결: 맹상(화경 완숙) 대 우천악(화경 완숙). 도움(고수 투입·암습)이 쏠리게 한다
  const d = w.duel;
  if (!d.done) {
    d.rounds++; d.a = clamp(d.a + (R() - 0.5) * 0.18 + (mods.duel || 0), 0, 1);
    if (d.a >= 0.92 || d.a <= 0.08) {
      d.done = d.a >= 0.92 ? 'ally' : 'foe';
      if (d.done === 'ally') { f.morale = clamp(f.morale - 30, 0, 100); a.morale = clamp(a.morale + 15, 0, 100); out.push({ k: 'war', big: 1, t: `고개 위에서 일검파천 맹상의 검이 흑풍노마의 어깨를 꿰뚫었다. 마교 진영이 술렁인다.` }); }
      else { a.morale = clamp(a.morale - 30, 0, 100); f.morale = clamp(f.morale + 15, 0, 100); out.push({ k: 'war', big: 1, t: `흑풍노마의 장력에 맹상이 피를 토하며 물러났다. 연합의 깃발이 흔들린다.` }); }
    } else if (d.rounds % 3 === 0) out.push({ k: 'war', t: d.a > 0.6 ? '고개 위 두 명숙의 싸움 — 맹상의 매화가 흑풍을 밀어낸다.' : d.a < 0.4 ? '고개 위 두 명숙의 싸움 — 흑풍노마의 장력이 매화를 짓누른다.' : '고개 위 두 명숙의 싸움은 아직 어느 쪽으로도 기울지 않았다.' });
  }
  w.log.push(...out);
  return out;
};
H.warWord = w => { const r = (w.ally.n * (0.6 + w.ally.morale / 100)) / Math.max(1, w.foe.n * (0.6 + w.foe.morale / 100) * 1.25); return r > 1.5 ? '크게 우세' : r > 1.12 ? '우세' : r > 0.88 ? '팽팽' : r > 0.6 ? '열세' : '크게 열세'; };
H.warEnd = w => w.foe.morale <= 8 || w.foe.n <= w.foe.n0 * 0.35 ? 'ally' : w.ally.morale <= 8 || w.ally.n <= w.ally.n0 * 0.35 ? 'foe' : null;

// ---------- 결과(생애 연결 지점) ----------
H.result = function (hero, won, extra = {}) {
  const w = hero.wounds, parts = Object.entries(w).filter(([, v]) => v).map(([p, v]) => `${p} ${SEV[v]}`);
  let seasons = 0; for (const v of Object.values(w)) seasons = Math.max(seasons, v >= 3 ? 2 : v >= 2 ? 1 : 0);
  if (hero.burstUsed) seasons = Math.max(seasons, 2);
  const r = { won, wounds: parts, qiLeft: hero.qi, qiLoss: hero.burstUsed ? '단전이 상해 내공 두 해치를 잃는다' : '', growth: hero.grow.slice(), seasons, cut: w.오른팔 >= 3 || w.왼팔 >= 3, ...extra };
  G.KH_RESULT = r;
  return r;
};
H.SEV = SEV;
})(window);
