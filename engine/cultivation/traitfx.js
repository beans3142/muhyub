// 특성 효과 보강(2026-12-06, docs/phases/p2-traits-realms.md 2-5·3장, docs/design/systems/stats.md).
// 나이 구간(fx.age)은 life.js fxAll이, 종류 한정 수련(fx.artTrain)은 engine/cultivation/talent.js T.artMul이 읽는다.
// 여기서는 그 밖의 것을 맡는다.
//  - 해마다(TF.year, acqYear 바로 뒤): 성향 기울기(align), 실전 감각이 무뎌짐, 살생·약탈·배신으로 성품이 깎임, 조건부 특성(3-11), 행운아의 재굴림 되살림
//  - 출생(TF.birth): 출신별 특성 확률(4장)
//  - 이름으로 적힌 배율 mul{이름:×n}, artRisk{정|사|마:×n}, ban[], immune[], special, 종류별 mastery{검:+1}, check 라벨 중 판정이 아닌 곳에서 읽는 것(병·생존·부상·내상)
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const I = () => LIFE._in;
const TF = LIFE.TF = {};

// ---------- 읽기 도우미 ----------
// mul{이름:×n}: 단계(깊이) 배율 없이 그대로 곱한다
TF.mul = (P, name) => { let m = 1; for (const t of P.traits) { const o = (t.fx || {}).mul && (LIFE.fxOf ? LIFE.fxOf(P, t, 'mul') : t.fx.mul); if (o && typeof o[name] === 'number') m *= o[name]; } return m; };
// check{라벨}을 판정 밖에서 읽는다(라벨이 정확히 같은 것만)
TF.ck = (P, label) => { let v = 0; for (const c of I().fxAll(P, 'check')) if (typeof c[label] === 'number') { v += c[label]; const h = P.ckHit || (P.ckHit = {}); h[label] = (h[label] || 0) + 1; } return v; };
// immune[]: 라벨에 그 낱말이 들어 있는 판정은 면제(언제나 넘는다)
const immWords = s => String(s).replace(/\s*판정$/, '').split(/[·\s]/).filter(w => w.length >= 2 && !/^(사건|간파|공포|상대|관문|무공)$/.test(w)); // 흔한 낱말로는 면제하지 않는다(2026-12-15 감사: 피에 익숙함이 「공포」 꼬리표 판정을 다 넘었다)
TF.immune = (P, label) => !!label && I().fxAll(P, 'immune').some(l => [].concat(l).some(x => immWords(x).some(w => label.includes(w))));
TF.immuneTo = (P, what) => I().fxAll(P, 'immune').some(l => [].concat(l).some(x => String(x).includes(what)));
// ban[]: 그 일을 할 수 없다
TF.banned = (P, what) => I().fxAll(P, 'ban').some(l => [].concat(l).some(x => String(x).includes(what)));
TF.special = (P, what) => I().fxAll(P, 'special').some(x => String(x).includes(what));

// ---------- 무공 쪽 ----------
// 무공의 편: 마공·사공 꼬리표, 마교·혈교 무공은 마·사, 나머지는 정
TF.side = def => ((def.tg || []).includes('마공') || def.yy === '마' || def.f === 'demon' || def.f === 'blood') ? '마' : (def.tg || []).includes('사공') ? '사' : '정';
const BOSIN = ['경공', '신법', '보법'];
// mastery{검:+1, 권·장·각:+1, 보신:+1}: 그 종류 무공의 성취 상한(성). 모두는 기술 스탯 상한(life.js statCap)이 맡는다
TF.mastery = (P, def) => {
  let v = 0;
  for (const m of I().fxAll(P, 'mastery')) for (const [k, n] of Object.entries(m)) {
    if (k === '모두' || typeof n !== 'number') continue;
    const ks = k.split('·');
    if (ks.includes(def.k) || (ks.includes('보신') && BOSIN.includes(def.k))) v += n;
  }
  return Math.round(v);
};
// 주화입마 배율: 경계선 지능(×0.7), 정정·패왕·마령지체가 맞지 않는 편의 무공을 주무공·심법으로 쓸 때(×3)
TF.devMul = P => {
  let m = TF.mul(P, '주화입마 확률');
  const risk = I().fxAll(P, 'artRisk'); if (!risk.length) return m;
  const sides = new Set(); const ma = I().mainArt(P), h = I().heartArt(P);
  for (const a of [ma, h]) if (a) sides.add(TF.side(a.def));
  for (const r of risk) for (const s of sides) if (r[s] && r[s].mul) m *= r[s].mul;
  return m;
};
// 영약 기운의 결에 따른 배율: 냉체(양 ×0.8), 열체(음 ×0.8), 만독지체(독 ×2)
TF.pillMul = (P, nat) => {
  const k = (nat && nat.k) || '';
  return TF.mul(P, '영약 효과') * (/양/.test(k) ? TF.mul(P, '양 영약 효과') : 1) * (/음/.test(k) ? TF.mul(P, '음 영약 효과') : 1) * (/독/.test(k) ? TF.mul(P, '독 영약 효과') : 1);
};

// 죽을 고비에서 깨침: 그해 생사결에서 살아남았으면 깨달음 ×1.3(12월 결산의 수련보다 앞서 센 생사결 수와 비교)
TF.lethalEnl = P => ((P.cnt || {}).생사결 || 0) > (P.flags.tfLethal || 0) ? TF.mul(P, '생사결에서 살아남은 해 깨달음 판정') : 1;

// ---------- 몸 ----------
// 다칠 때: 외상은 부상 라벨, 내상은 내상 라벨. +n이면 n% 확률로 한 단계 가볍게, −n이면 n% 확률로 경상이 중상이 된다
TF.hurtLv = (P, lv, kind) => {
  const v = TF.ck(P, '부상') + (kind === '내상' ? TF.ck(P, '내상') : 0);
  if (v > 0 && lv > 1 && P.R() * 100 < v) return lv - 1;
  if (v < 0 && lv === 1 && P.R() * 100 < -v) return 2;
  return lv;
};
// 병치레 배율(병 −5면 ×1.125)과 죽음 판정 배율(생존 +10이면 ×0.9)
TF.sickMul = P => Math.max(0.5, 1 - TF.ck(P, '병') / 40);
TF.liveMul = P => Math.max(0.5, 1 - TF.ck(P, '생존') / 100);

// ---------- 출생: 출신별 특성 확률(p2 4장) ----------
const ORIGIN_BIAS = [
  [o => /사냥꾼/.test(o.n) || o.career === 'hunter', { '매의 눈': 3, '타고난 지근': 3 }],
  [o => /기루|기녀|기생/.test(o.n), { 옥면: 2, 경국지색: 2 }],
  [o => /거지|걸개/.test(o.n), { 손버릇: 2 }],
  [o => /짐꾼|농/.test(o.n) || o.career === 'farm', { '장대한 체구': 1.5 }],
];
const TRAIT_BY = n => (G.TRAITS || []).concat(G.TRAITS_MINOR || []).find(t => t.n === n);
TF.birth = function (P) {
  const og = P.origin || {}, { traitClash } = LIFE;
  const minorW = (G.TRAITS_MINOR || []).reduce((a, t) => a + (t.w || 10), 0);
  for (const [test, bias] of ORIGIN_BIAS) {
    if (!test(og)) continue;
    for (const [n, k] of Object.entries(bias)) {
      const t = TRAIT_BY(n); if (!t || P.traits.some(x => x.n === n) || (t.sex && t.sex !== P.sex)) continue;
      // 이미 한 번 굴린 확률에 (배율 − 1)만큼 한 번 더 굴린다
      const p = t.p != null ? t.p / 1e7 : 4 * (t.w || 10) / minorW;
      if (P.R() < p * (k - 1) && !traitClash(P.traits, t)) { P.traits.push(t); if (t.p != null && !(P.opts || {}).revealTraits) P.hidden.push(t.id); }
    }
  }
  // 세가 직계는 갓난아기 때 벌모세수를 받는다(30%)
  if (/직계|소가주|가주의/.test(og.n || '') && P.R() < 0.3) { const t = (G.TRAITS_EVENT || []).find(x => x.n === '벌모세수'); if (t && !P.traits.some(x => x.n === t.n)) { P.traits.push(t); P.flags.bulmo = 1; } }
};

// ---------- 조건부 특성(p2 3-11). 스탯은 바탕값(경지 배율을 뺀 값). 문턱은 엔진 스탯 분포에 맞췄다 ----------
// [이름, 켜기, 끄기]. 높은 쪽은 서른 넘은 고수 백에 한둘(바탕값 140), 낮은 쪽은 다 자란 몸(열여덟)부터 본다
const COND = [
  ['천근역사', P => P.age >= 12 && I().baseOf(P, '근력') >= 140, P => fell(P, '천근역사', '근력')],
  ['철근', P => P.age >= 12 && I().baseOf(P, '근질') >= 140, P => fell(P, '철근', '근질')],
  ['질풍', P => P.age >= 12 && I().baseOf(P, '순발') >= 140, P => fell(P, '질풍', '순발')],
  ['천리마', P => P.age >= 12 && I().baseOf(P, '지속') >= 140, P => fell(P, '천리마', '지속')],
  ['신속', P => P.age >= 12 && I().baseOf(P, '반응') >= 140, P => fell(P, '신속', '반응')],
  ['철인', P => P.age >= 12 && I().baseOf(P, '체력') >= 140, P => fell(P, '철인', '체력')],
  ['육감', P => P.age >= 12 && I().baseOf(P, '수읽기') >= 140, P => fell(P, '육감', '수읽기')],
  ['연체', P => P.age >= 12 && I().baseOf(P, '유연') >= 140, P => fell(P, '연체', '유연')],
  ['박학', P => P.age >= 12 && I().baseOf(P, '학식') >= 140, P => fell(P, '박학', '학식')],
  ['비실', P => P.age >= 18 && I().baseOf(P, '근력') <= 22, P => I().baseOf(P, '근력') > 35],
  ['허약', P => P.age >= 18 && I().baseOf(P, '체력') <= 22, P => I().baseOf(P, '체력') > 35],
  // 문맹: 열세 살까지 글을 못 깨친 아이. 가난한 집(재산 0~1)은 서당을 못 다녀 문턱이 높고, 세가·학자 집안에서는 나오지 않는다
  ['문맹', P => P.age >= 13 && P.age <= 30 && !lettered(P) && I().baseOf(P, '학식') <= (poorKid(P) ? 28 : 15), P => I().baseOf(P, '학식') > 40],
  ['노쇠', P => LIFE.oldAge(P) >= 65 && !I().hasTrait(P, '반로환동'), P => LIFE.oldAge(P) < 60 || I().hasTrait(P, '반로환동')],
];
// 몸·머리의 높은 특성은 실제 스탯이 붙을 때보다 크게 꺾였을 때만 떨어진다(2026-12-21 플레이: 이류에 오르는 해에 바탕값의 나눗수가 커져 「천리마」「천근역사」「신속」「철인」이 한꺼번에 사라졌다가 몇 해 뒤 다시 붙었다).
// 어린아이는 붙지 않는다(세 살에 「천리마」, 다섯 살에 「천근역사」가 붙었다)
const COND_ST = { 천근역사: '근력', 철근: '근질', 질풍: '순발', 천리마: '지속', 신속: '반응', 철인: '체력', 육감: '수읽기', 연체: '유연', 박학: '학식' };
const fell = (P, n, s) => { const at = (P.flags.condAt || {})[n]; return at != null ? (P.st[s] || 0) < at * 0.8 : I().baseOf(P, s) < 130 && P.realm < 2; };
const lettered = P => { const o = P.origin || {}; if (P.member && /^(sect|clan)$/.test((I().facDef(P.member.fid) || {}).lad)) return true; /* 산문과 세가의 제자는 경전과 구결로 글을 뗀다 */ return o.career === 'scholar' || (o.wealth || 0) >= 3 || /세가|학자|선비|서원|글방|훈장|관리|역관/.test(o.n || ''); };
const poorKid = P => (P.origin || {}).wealth <= 1 && !(P.origin || {}).martial;
const COND_WHY = {
  천근역사: '맨손으로 수레를 들어 올렸다. 사람들이 천근역사라 불렀다.', 철근: '근육이 쇠줄처럼 단단해졌다.', 질풍: '발이 바람보다 먼저 나간다.', 천리마: '하루 종일 달려도 숨이 차지 않는다.',
  신속: '날아오는 것이 느리게 보인다.', 철인: '사흘 밤을 새워도 몸이 버틴다.', 육감: '등 뒤의 기척까지 읽힌다.', 연체: '몸이 물처럼 접힌다.', 박학: '읽은 책이 산을 이룬다.',
  비실: '다 자랐는데도 힘이 없다. 쌀가마 하나를 못 든다.', 허약: '조금만 무리해도 몸져눕는다.', 문맹: '열세 살이 되도록 글을 깨치지 못했다.', 노쇠: '몸이 예전 같지 않다. 계단 하나에도 숨이 찬다.',
};
function condYear(P) {
  const has = n => P.traits.some(t => t.n === n);
  for (const [n, on, off] of COND) {
    const t = (G.TRAITS_COND || []).find(x => x.n === n); if (!t) continue;
    if (!has(n) && on(P)) {
      if (LIFE.traitClash(P.traits, t) || P.year - ((P.flags.lostT || {})[n] ?? -99) < 10) continue; // 사라진 지 열 해 안에는 다시 붙지 않는다
      P.traits.push(t); if (LIFE.D) LIFE.D.traitOn(P, t); if (COND_ST[n]) (P.flags.condAt || (P.flags.condAt = {}))[n] = P.st[COND_ST[n]] || 0;
      I().say(P, `${COND_WHY[n] || ''} 「${n}」${I().J(n, '이가').slice(-1)} ${t.good === 0 || ['비실', '허약', '문맹', '노쇠'].includes(n) ? '몸에 붙었다' : '생겼다'}.`, ['비실', '허약', '문맹', '노쇠'].includes(n) ? 'ng' : 'ok');
    } else if (has(n) && off(P)) {
      I().loseTrait(P, n, n === '문맹' ? '글자를 깨쳤다.' : n === '노쇠' ? '몸에 다시 기운이 돌았다.' : ['비실', '허약'].includes(n) ? '몸에 힘이 붙었다.' : P.age >= 45 ? '나이가 들며 몸이 예전 같지 않다.' : '한동안 몸을 놀렸더니 예전만 못하다.');
    }
  }
}

// ---------- 해마다 ----------
// 성향 기울기: 특성의 align ±n은 해마다 n씩 그쪽으로 끈다. 특성만으로는 30×|n|(최대 100)까지만 간다(그 너머는 행동이 정한다)
function alignYear(P) {
  if (P.age < 6) return;
  for (const t of P.traits) {
    const v = (t.fx || {}).align; if (typeof v !== 'number' || !v) continue;
    const lim = Math.min(100, 30 * Math.abs(v));
    if (v < 0 && P.align > -lim) P.align = Math.max(-lim, P.align + v);
    if (v > 0 && P.align < lim) P.align = Math.min(lim, P.align + v);
  }
}
// 실전 감각(p1 3장): 폐관한 해 −20, 싸우지 않은 해 −10. 열다섯 넘어 실전이 붙은 사람만(백전노장은 줄지 않는다)
function realYear(P) {
  const f = P.fights || 0, prev = P.flags.tfFights; P.flags.tfFights = f;
  if (prev == null || P.age < 15 || !(P.real > 0) || I().hasTrait(P, '백전노장')) return; // 백전노장: 실전이 줄지 않음
  const drop = P.closed && !P.jail && !P.captivity ? 20 : f === prev ? 10 : 0;
  if (drop) P.real = Math.max(0, P.real - drop);
}
// 성품(stats.md 마음 갈래): 그해 벤 사람 하나에 −3(한 해 최대 −15), 약탈 한 번 −5, 배신 −15. 바탕값으로 깎는다
function heartYear(P) {
  const c = P.flags, kills = P.kills || 0, loot = (P.deeds || {}).약탈 || 0;
  const dk = c.tfKills == null ? 0 : kills - c.tfKills, dl = c.tfLoot == null ? 0 : loot - c.tfLoot; c.tfKills = kills; c.tfLoot = loot;
  let cut = Math.min(15, dk * 3) + Math.min(15, dl * 5);
  if (P.flags.turncoat === P.year) cut += 15;
  if (!cut || !P.st || !('성품' in P.st)) return;
  P.st.성품 = Math.max(0, P.st.성품 - cut);  // 34단계: 스탯은 바탕을 저장한다
  if (cut >= 10 && !c.tfHeartSay) { c.tfHeartSay = 1; I().say(P, '피를 묻힌 손을 씻어도 마음 한쪽이 굳어 가는 것이 느껴졌다.', 'muted'); }
}
TF.year = function (P) {
  alignYear(P); realYear(P); heartYear(P); condYear(P); if (LIFE.BENT) LIFE.BENT.year(P); if (LIFE.GK) LIFE.GK.year(P); // 살면서 붙는 클리셰 특성(engine/cultivation/growk.js)
  P.align = Math.max(-100, Math.min(100, P.align || 0)); // 정사는 ±100 안에서 움직인다(다섯 곳이 자르지 않아 −121까지 내려갔다)
  P.flags.tfLethal = (P.cnt || {}).생사결 || 0;
  // 행운아: 해마다 확인 굴림 하나를 다시 굴린다(쓰지 않은 것은 쌓이지 않는다)
  P.flags.reroll = I().fxAll(P, 'luck').reduce((a, v) => a + (v.reroll || 0), 0);
};
})(typeof window !== 'undefined' ? window : globalThis);
