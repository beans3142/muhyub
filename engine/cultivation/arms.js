// 25단계(docs/phases/p25-arms-trades.md): 병기술, 공용 기초 무공, 무공을 얻는 길 좁히기, 강호와 연을 끊는 삶, 평범한 사람에게 무인의 일을 주지 않기.
// life.js가 LIFE.W의 함수를 연결 지점에서 부른다. 데이터(기초 무공·특성)는 LIFE.init 전에 G에 넣는다.
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const I = () => LIFE._in;
const W = LIFE.W = {};

// ---------- 갈래 ----------
// 2026-12-03 사용자: 이름을 매번 짓지 않게 「하급·중급·상급 + 검술·도술·창술·권술·각법·암기술」로 단계를 둔다
// 편(채찍)은 창이 아니다. 채찍 무공이 창술 등급·창술 외길·창술 문턱에 묶이던 것을 막는다(원장 L-A380). 맨 뒤에 두어 NPC 병기 갈래(앞 다섯에서 고름)는 그대로
const GROUPS = ['검', '도', '창', '권', '각', '암기', '편'];
const KIND_G = { 검: '검', 도: '도', 부: '도', 창: '창', 봉: '창', 편: '편', 권: '권', 장: '권', 조: '권', 지: '권', 각: '각', 퇴: '각', 암기: '암기' };
const grp = k => KIND_G[k] || null;
W.grp = grp; W.GROUPS = GROUPS;
const TIERS = [[85, '상급'], [60, '중급'], [30, '하급']];
const LV = [[100, '입신'], ...TIERS, [0, '입문']];
const lvName = v => LV.find(x => v >= x[0])[1];
W.lvName = lvName;
const CAP = [55, 70, 80, 90, 100, 100, 100, 100, 100];
const G_WORD = { 검: '검술', 도: '도술', 창: '창술', 권: '권술', 각: '각법', 암기: '암기술', 편: '편술' };
const tierName = (t, g) => `${t} ${G_WORD[g]}`;

// ---------- 공용 기초 무공 ----------
const B = (n, k, my, eff, gr) => ({ n, k, g: '삼류', f: 'free', yy: null, my: [my], eff, gr, cost: '낮음', tech: 1, max: 12, o: 'fixed', role: '공격', basic: 1 });
const NEW_BASICS = [
  B('개산도법', '도', '강', { 힘: 1.05 }, ['근력', '발경', '반응']),
  B('육합창', '창', '변', { 속도: 1.05 }, ['정교', '순발', '유연']),
  B('태조곤법', '봉', '강', { 맷집: 1.05 }, ['근력', '체력', '강골']),
  B('태조장권', '권', '강', { 힘: 1.05 }, ['근력', '체력', '강골']),
  B('탄퇴', '각', '쾌', { 속도: 1.05 }, ['순발', '유연', '근력']),
  B('비도술', '암기', '쾌', { 기술: 1.05 }, ['정교', '반응']),
  { n: '기초 토납법', k: '심법', g: '삼류', f: 'free', yy: '중화', wx: '토', my: ['유'], gr: ['운용', '회복', '이해'], cost: '낮음', ng: 0.5, pur: 100, tech: 1, layers: 3, o: 'fixed', role: '심법', basic: 1 },
];
const OLD_BASICS = ['삼재검법', '삼재공', '양생공', '나려타곤', '금나수'];
if (G.ARTS) {
  for (const a of NEW_BASICS) if (!G.ARTS.some(x => x.n === a.n)) G.ARTS.push(a);
  for (const a of G.ARTS) if (OLD_BASICS.includes(a.n) && a.f === 'free') a.basic = 1;
}
W.isBasic = def => !!(def && def.basic);
const basics = () => W._b || (W._b = (G.ARTS || []).filter(a => a.basic));

// ---------- 특성 ----------
const M = (id, n, e, fx) => ({ id: 'w_' + id, n, e, fx, tier: '범품', c: '성정', w: 2 });
const MINOR = [
  ...GROUPS.map(g => M('knack_' + g, `${G_WORD[g]} 소질`, `${G_WORD[g]} 성장 ×1.5`, { wpn: { [g]: 1.5 } })),
  M('clumsy', '무기에 둔함', '모든 무기술 성장 ×0.7', { wpn: Object.fromEntries(GROUPS.map(g => [g, 0.7])) }),
];
const A = (id, n, e, fx, how) => ({ id: 'w_' + id, n, e, fx, how, lose: '-', tier: '후천', c: '후천' });
const MAD = Object.fromEntries(GROUPS.map(g => [g, `${G_WORD[g]} 외길`]));
// 합일: 검·도는 engine/events/depth.js의 신검합일·인도합일(재능 특성이 합쳐지는 길)을 무기술로도 연다. 창·권은 engine/events/edge.js의 이름을 따른다
const UNITY = { 검: '신검합일', 도: '인도합일', 창: '창인합일', 권: '권의일체' };
const UNITY_E = { 검: '몸과 검이 하나가 되었다. 검이 팔의 끝이 아니라 몸의 일부다.', 도: '몸과 도가 하나가 되었다. 칼날의 무게가 더는 느껴지지 않는다.', 창: '몸과 창이 하나가 되었다. 자루 끝까지 내 손끝처럼 느껴진다.', 권: '주먹을 쥐는 일과 숨 쉬는 일이 다르지 않게 되었다.' };
// 이미 있는 재능 특성도 무기술이 느는 속도에 실린다
const OLD_TALENT = { 검재: ['검', 1.5], 도재: ['도', 1.5], 권재: ['권', 1.5], 창재: ['창', 1.5], 검심: ['검', 1.3], 도심: ['도', 1.3], 권심: ['권', 1.3], 창심: ['창', 1.3] };
const TIER_CHECK = { 하급: 2, 중급: 4, 상급: 6 };
const LIFE_T = [
  // 하급·중급·상급 ○○술: 무기술 값이 30·60·85를 넘으면 붙고, 윗 단계가 붙으면 아랫 단계는 그 자리를 넘겨준다(group)
  // 34단계: 하급·중급·상급 ○○술을 「○○술」 하나로 묶는다. 무기술 30·60·85·100에서 하·중·상·극(등급은 무기술 값이 정한다, lvBy)
  ...GROUPS.map(g => Object.assign(A(`art_${g}`, G_WORD[g], `${G_WORD[g]}의 솜씨. 싸움 판정 +4(중 기준)`, { check: { 싸움: 4 } }, `${G_WORD[g]} 30 이상`), { group: 'wtier_' + g, good: 1, gk: 'grow', lvBy: 'wpn', wg: g })),
  ...GROUPS.map(g => A('mad_' + g, MAD[g], `${G_WORD[g]} 성장 ×1.3`, { wpn: { [g]: 1.3 } }, `${G_WORD[g]} 70 이상으로 수련·폐관에 여덟 해`)),
  A('hundred', '백병에 통함', '무학의 무기술 배율 +0.05', { wpnPlus: 0.05 }, '세 갈래 무기술이 70 이상'),
  A('unity_pole', '창인합일', '창과 몸의 경계가 사라졌다', { mastery: { 창: 2, 봉: 2 }, inner: { mul: 1.12 }, check: { 싸움: 6 } }, '창술 100(입신), 절정 이상, 깨달음 3단계 이상, 창술 외길 또는 창재·창심'),
  A('unity_fist', '권의일체', '주먹과 뜻이 하나다', { mastery: { 권: 2, 장: 2 }, inner: { mul: 1.12 }, check: { 싸움: 6 } }, '권술 100(입신), 절정 이상, 깨달음 3단계 이상, 권술 외길 또는 권재·권심'),
  A('heartsword', '심검', '뜻이 먼저 닿는 검', { mastery: { 검: 1 }, inner: { mul: 1.1 } }, '신검합일, 화경 이상, 깨달음 4단계 이상'),
];
if (G.TRAITS_MINOR) for (const t of MINOR) if (!G.TRAITS_MINOR.some(x => x.n === t.n)) G.TRAITS_MINOR.push(t);
G.TRAITS_LIFE = G.TRAITS_LIFE || [];
for (const t of LIFE_T) if (!G.TRAITS_LIFE.some(x => x.n === t.n)) G.TRAITS_LIFE.push(t);

// ---------- 병기술 값 ----------
const wp = P => P.wpn || (P.wpn = {});
const val = (P, g) => (g && wp(P)[g]) || 0;
W.val = val;
function traitMul(P, key, g) { let m = 1; for (const t of P.traits || []) { const v = t.fx && t.fx[key] && (LIFE.fxOf ? LIFE.fxOf(P, t, key) : t.fx[key]); if (v && v[g]) m *= v[g]; if (key === 'wpn' && OLD_TALENT[t.n] && OLD_TALENT[t.n][0] === g) m *= 1 + (OLD_TALENT[t.n][1] - 1) * (LIFE.TG ? LIFE.TG.factor(P, t) : 1); } return m; } // 34단계: 재능의 등급을 탄다
function bestGroup(P) { let b = null, bv = -1; for (const g of GROUPS) if (val(P, g) > bv) { bv = val(P, g); b = g; } return bv > 0 ? b : null; }
W.bestGroup = bestGroup;
// 타고난 갈래 재능(검재·도재·권재·창재)이 손이 가는 병기를 정한다. 수련 배율에만 쓰이고 무공 고르기에 닿지 않던 것(원장 L-A368)
function talentGroup(P) { const t = (P.traits || []).find(x => OLD_TALENT[x.n] && /재$/.test(x.n)); return t ? OLD_TALENT[t.n][0] : null; }
W.talentGroup = talentGroup;
function focusOf(P) {
  const m = I().mainArt(P), g = m && grp(m.def.k);
  if (g) return g;
  return P.wpnFocus || talentGroup(P) || bestGroup(P);
}
W.focusOf = focusOf;
function raise(P, g, amt, quietly) {
  if (!g || !(amt > 0)) return 0;
  const w = wp(P), cur = w[g] || 0, cap = CAP[Math.min(8, P.realm || 0)];
  if (cur >= cap) return 0;
  const nv = Math.min(cap, cur + amt * Math.max(0.05, Math.pow(Math.max(0, 1 - cur / 110), 1.3)));
  w[g] = nv;
  // 34단계: 「○○술」 하나의 등급을 무기술 값으로 맞춘다(30 하 · 60 중 · 85 상 · 100 극)
  const lvOf = x => x >= 100 ? 4 : x >= 85 ? 3 : x >= 60 ? 2 : x >= 30 ? 1 : 0, l0 = lvOf(cur), l1 = lvOf(nv);
  if (l1 > l0) {
    const nm = G_WORD[g], has = (P.traits || []).find(x => x.n === nm);
    for (const x of (P.traits || []).filter(x => x.group === 'wtier_' + g && x.n !== nm)) I().loseTrait(P, x.n, false); // 예전 하급·중급·상급
    if (!has) I().gainTrait(P, nm, `${nm}이 손에 붙어`);
    const t = (P.traits || []).find(x => x.n === nm);
    if (t && LIFE.TG) { LIFE.TG.set(P, t, l1); if (has && !quietly) I().say(P, `${nm} 솜씨가 한 단 올라 <b>${LIFE.TG.NAMES[l1 - 1]}</b>에 닿았다.`, 'ok'); }
  }
  return nv - cur;
}
W.raise = raise;

// ---------- 무위·수련에 미치는 몫 ----------
W.mul = function (P, def) {
  const g = def ? grp(def.k) : bestGroup(P);
  if (!g) return 1;
  let v = 0.9 + 0.3 * val(P, g) / 100;
  for (const t of P.traits || []) if (t.fx && t.fx.wpnPlus) v += t.fx.wpnPlus;
  return v;
};
// NPC 병기술(2026-12-06): 경지에 맞는 가운데값에서 사람마다 ±12쯤 다르다(이름에서 정해 같은 사람은 늘 같다).
// 무위 배율은 가운데값 대비 0.9+0.3v/100의 비. 평균 세기는 그대로 두고 같은 경지 안의 결만 넓힌다
const NPC_MED = [8, 30, 42, 55, 66, 76, 84, 90, 95];
const hashS = s => { let x = 7; for (const c of String(s)) x = (x * 31 + c.charCodeAt(0)) >>> 0; return x; };
// 무엇을 쓰는 사람인가. 설정에 적힌 무공, 인물표의 무공과 별호, 몸담은 문파가 주로 가르치는 무공 순으로 본다. 아무것도 없는 사람만 이름에서 정한다
const WORD_G = [[/암기|비도|비침|바늘/, '암기'], [/편법|채찍/, '편'], [/검/, '검'], [/도법|도결|도공|대도|도객|도왕|칼/, '도'], [/창|봉법|곤법|작살/, '창'], [/각법|퇴법/, '각'], [/권|장법|신장|주먹|조법|금나/, '권']];
function npcGroup(n, h) {
  if (n.art && n.art.k && grp(n.art.k)) return grp(n.art.k);
  const lead = n.v2id && (G.V2_LEADS || {})[n.v2id];
  for (const a of (lead && lead.arts && lead.arts.core) || []) { const d = (G.ARTS || []).find(x => x.n === a), g = d && grp(d.k); if (g) return g; }
  const p = n.v2id && ((G.V2_PEERS || []).find(x => x.id === n.v2id) || (G.V2_PEOPLE || []).find(x => x.id === n.v2id));
  const w = p && WORD_G.find(([re]) => re.test(`${typeof p.art === 'string' ? p.art : ''} ${p.ep || ''}`)); if (w) return w[1];
  const f = n.fid && I().facDef(n.fid), sum = {}; for (const [k, c] of Object.entries((f && f.style && f.style.kinds) || {})) if (grp(k)) sum[grp(k)] = (sum[grp(k)] || 0) + c;
  const l = Object.entries(sum).map(([k, c]) => [k, c * c]), all = l.reduce((a, x) => a + x[1], 0); // 그 문파의 으뜸 갈래로 크게 기운다
  if (all) { let t = ((h >>> 7) % 1000) / 1000 * all; for (const [k, c] of l) if ((t -= c) < 0) return k; return l[0][0]; }
  return GROUPS[(h >>> 7) % 5];
}
W.npc = function (n) {
  if (!n) return null;
  // 솜씨의 값은 지금 경지에서 잰다. 처음 만난 해의 값을 붙들고 있으면 그 사람이 자라도 솜씨가 그대로였다(2026-12-26)
  const r = Math.max(0, Math.min(8, n.realm || 0)), h = n.wpnH != null ? n.wpnH : (n.wpnH = hashS((n.name || '') + (n.role || '') + (n.id || ''))), v = Math.max(0, Math.min(CAP[r], NPC_MED[r] + (h % 25) - 12));
  if (!n.wpnOk) { n.wpnG = npcGroup(n, h); n.wpnOk = 1; }
  return { g: n.wpnG, v, name: v >= 30 ? tierName(lvName(v), n.wpnG) : `${G_WORD[n.wpnG]} 입문` };
};
W.npcMul = function (n) { if (!n || !(n.realm > 0)) return 1; const x = W.npc(n), med = NPC_MED[Math.min(8, n.realm)]; return (0.9 + 0.3 * x.v / 100) / (0.9 + 0.3 * med / 100); };
W.trainMul = function (P, a) { const g = a && a.def && grp(a.def.k); return g ? 0.8 + 0.5 * val(P, g) / 100 : 1; };

// ---------- 해마다 ----------
W.year = function (P, cnt) {
  if (!P.alive || P.age < 6) return;
  if (P.member) P.flags.everOrg = 1;
  // 기존 사적이 남아 있다는 이유로 은거 선택을 해제하지 않는다.
  const { mainArt, hasTrait, gainTrait, say } = I();
  const w = wp(P);
  let slots = (cnt.수련 || 0) + (cnt.사문 || 0) * 0.5 + (cnt.폐관 || 0) * 0.85;
  if (P.career === 'military' && !P.flags.quiet) { slots += (cnt.생업 || 0) * 0.5; if (!focusOf(P)) P.wpnFocus = '창'; }
  if (P.career === 'hunter' && !P.flags.quiet && (cnt.생업 || 0)) { raise(P, '암기', (cnt.생업 || 0) * 0.3 * 1.6, true); raise(P, '창', (cnt.생업 || 0) * 0.3 * 1.6, true); } // 사냥꾼: 활·덫(암기)과 창·몽둥이(창봉)
  let g = focusOf(P);
  if (!g && slots > 0) g = P.wpnFocus = '권';
  const apt = 0.6 + ((P.apt && P.apt.근골) || 50) / 100;
  const teacher = (P.bonds || []).some(b => b.alive && b.rels && b.rels.includes('스승') && !b.apart);
  const drilled = P.member && ['sect', 'clan', 'escort', 'gov', 'military'].includes(I().ladOf ? I().ladOf(P) : '');
  if (g && slots > 0) raise(P, g, slots * 1.6 * apt * (teacher ? 1.3 : 1) * (drilled ? 1.3 : 1) * traitMul(P, 'wpn', g));
  // 다른 공격 무공의 갈래도 조금씩
  const m = mainArt(P);
  if (slots > 0) for (const a of P.arts || []) { const ag = grp(a.def.k); if (a !== m && ag && ag !== g && !a.lock) raise(P, ag, slots * 0.5 * apt * traitMul(P, 'wpn', ag), true); }
  // 실전
  const dr = (P.real || 0) - (P.wpnReal == null ? (P.real || 0) : P.wpnReal); P.wpnReal = P.real || 0;
  if (g && dr > 0) raise(P, g, dr / 40, true);
  // 특성
  const yrs = P.wpnYrs || (P.wpnYrs = {});
  if (g && val(P, g) >= 70 && slots >= 2.5) { yrs[g] = (yrs[g] || 0) + 1; if (yrs[g] >= 8 && !hasTrait(P, MAD[g]) && !hasTrait(P, '두 가지 병기') && !hasTrait(P, '백병에 통함') /* 두 갈래 이상을 쓰는 몸에 「외길」이 다시 붙지 않는다(원장 L-A173) */) gainTrait(P, MAD[g], `${G_WORD[g]}에만 매달린 여덟 해 끝에`); }
  if (GROUPS.filter(x => val(P, x) >= 70).length >= 3 && !hasTrait(P, '백병에 통함')) gainTrait(P, '백병에 통함', '여러 병기를 두루 손에 익힌 끝에');
  for (const ug of Object.keys(UNITY)) if (val(P, ug) >= 100 && P.realm >= 4 && (P.enl || 0) >= 3 && !hasTrait(P, UNITY[ug]) && (hasTrait(P, MAD[ug]) || (P.traits || []).some(t => OLD_TALENT[t.n] && OLD_TALENT[t.n][0] === ug))) {
    if (gainTrait(P, UNITY[ug], '')) { say(P, `${UNITY_E[ug]} 사람들은 이것을 ${I().J('「' + UNITY[ug] + '」', '이라')} 부른다.`, 'big'); (P.events || []).push(`${P.age}세에 ${UNITY[ug]}에 이르렀다`); }
  }
  if (hasTrait(P, '신검합일') && P.realm >= 6 && (P.enl || 0) >= 4 && !hasTrait(P, '심검') && gainTrait(P, '심검', '')) { say(P, '검을 뽑지 않아도 뜻이 먼저 닿는다. 마음이 곧 검이 되었다. 「심검」이다.', 'big'); (P.events || []).push(`${P.age}세에 심검에 이르렀다`); }
};

// ---------- 기초 무공 고르기 ----------
const HINT = [[/발차기|발길질|다리/, '각'], [/주먹|권법|맨손|발바닥/, '권'], [/창|봉|몽둥이|막대|장대/, '창'], [/검|칼끝|검술/, '검'], [/도|칼|식칼|도끼/, '도'], [/비수|돌팔매|던지/, '암기']];
W.hintOf = function (s) { for (const [re, g] of HINT) if (re.test(s || '')) return g; return null; };
// 무소속 삼류 무공: 공용 기초 무공만 나온다. 다 익혔으면 null
W.basicFor = function (P, role) {
  const known = new Set((P.arts || []).map(a => a.def.n)), { heartArt, pk, wpick } = I();
  const free = basics().filter(a => !known.has(a.n));
  if (!free.length) return null;
  const hint = P._wpnHint; P._wpnHint = null;
  if (role === '심법' || (!hint && !heartArt(P) && !role && P.R() < 0.35)) { const h = free.filter(a => a.role === '심법'); if (h.length) return pk(P, h); }
  const atk = free.filter(a => a.role === '공격');
  if (!atk.length) return pk(P, free);
  const want = hint || P.wpnFocus || talentGroup(P) || bestGroup(P);
  const same = atk.filter(a => grp(a.k) === want);
  if (same.length) return pk(P, same);
  return wpick(P, atk, a => ({ 검: 3, 도: 2, 창: 1.5, 권: 2.5, 각: 1, 암기: 0.5 })[grp(a.k)] || 1);
};
// 기초 무공을 다 익혔거나 무공 대신 손을 다듬는 경우
W.drill = function (P, g, amt, npc) {
  if (!G_WORD[g]) g = G_WORD[focusOf(P)] ? focusOf(P) : '권'; /* 심법처럼 병기 갈래가 아닌 것이 넘어오면 「undefined 솜씨」가 찍혔다 */ if (!P.wpnFocus && !I().mainArt(P)) P.wpnFocus = g;
  raise(P, g, amt, true);
  if (npc && npc.name && npc.alive === false) I().say(P, `${npc.name}에게 배운 수를 처음부터 되짚었다. 살아 있을 때 들은 말이 이제야 손에 들어왔다. ${G_WORD[g]} 솜씨가 달라졌다.`, 'art'); // 죽은 사람이 다시 와서 가르치지 않는다
  else I().say(P, `${npc && npc.name ? I().J(npc.name, '이가') + ' ' : ''}몇 수를 짚어 주었다. 무공 한 권을 통째로 배운 것은 아니지만 ${G_WORD[g]} 솜씨가 달라졌다.`, 'art');
};

// ---------- 사건 효과 art: 의 문 ----------
const OPEN_SRC = new Set(['기연', '스승', '큰', '세계', '문파', '명문', '후속']);
// 반환 true면 여기서 처리했다(무공을 넘기지 않았다)
W.eventArt = function (P, g, npc, t, list) {
  if (g === '견식') return false;
  if (t) P._wpnHint = W.hintOf((t.s || '') + ' ' + (t.n || ''));
  // 글에 병기가 안 보이면 가르치는 사람 손에 든 것을 따른다(2026-12-26 QA: 칼잡이 스승에게서 권법·심법을 배움)
  if (!P._wpnHint && npc && !npc.beast && LIFE.BOARD && LIFE.BOARD.handKind) { const hk = LIFE.BOARD.handKind(P, npc); if (hk) P._wpnHint = W.hintOf(hk) || hk; }
  const teach = npc && npc.rels && npc.rels.includes('스승');
  const sameOrg = npc && npc.fid && P.member && npc.fid === P.member.fid;
  const relSelf = (list || []).some(e => e === 'rel:스승');
  const grade = t && LIFE.gradeOf ? LIFE.gradeOf(t) : '';
  if (teach || sameOrg || relSelf || (t && OPEN_SRC.has(t.src)) || grade === '희귀' || grade === '전설') { P._wpnHint = null; return false; }
  // 지나가던 사람이 가르치는 삼류는 누구나 아는 기초 무공이다(그 사람의 문파 무공이 아니다)
  if (g === '삼류') { const d = W.basicFor(P); if (d) { I().learn(P, d, npc && npc.name ? `${npc.name}에게서 배웠다` : '배우기 시작했다'); return true; } }
  const hg = P._wpnHint; P._wpnHint = null;
  W.drill(P, hg, 6, npc);
  if (I().mainArt(P)) I().giveArt(P, '견식');
  return true;
};

// ---------- 강호와 연을 끊은 삶 ----------
const Q_SRC = new Set(['무대', '협행', '의뢰', '의뢰반전', '강호', '낭인', '표행', '가면', '관문', '약탈', '기연', '유람']);
const Q_OFFER = /영입|사람이 왔다|사람을 구한다|모셔|청한다|표행|호위|비무|대회|도장|객경|초빙|모병|입문|비급|현상|의뢰|스승|제자로|무관|무사|문하|협행|강호|고수|원수를 찾/;
const QUIET_PLANS = new Set(['생업', '사람과 함께', '요양']);
W.QUIET_PLANS = QUIET_PLANS;
W.planOk = (P, n) => !P.flags.quiet || QUIET_PLANS.has(n);
W.filterOffers = function (P, pool) { if (!P.flags.quiet) return; for (let i = pool.length - 1; i >= 0; i--) if (Q_OFFER.test((pool[i].n || '') + ' ' + (pool[i].hint || ''))) pool.splice(i, 1); };
W.quietYears = P => P.flags.quiet ? P.year - P.flags.quiet : 0;
W.goQuiet = function (P, why) {
  if (P.flags.quiet) return;
  P.flags.quiet = P.year; P.plan = '생업'; P.flags.planUntil = Math.max(P.flags.planUntil || 0, P.year + 5); P.flags.sectAt = null; /* 칼을 건 해부터 다섯 해는 「앞으로 몇 해」를 다시 묻지 않는다(2026-12-21: 금분세수 이듬해에 다시 물었다) */ P.wpnFocus = P.wpnFocus || focusOf(P);
  I().say(P, why || '칼을 벽에 걸고 강호 일에서 손을 뗐다. 이제 내 일은 생업과 식구다.', 'big');
  (P.events || []).push(`${P.age}세에 강호와 연을 끊었다`);
};
W.leaveQuiet = function (P) { if (!P.flags.quiet) return; P.flags.quiet = null; P.flags.reJianghu = 1; I().say(P, '걸어 두었던 칼을 다시 내렸다. 다시 강호로 나선다.', 'big'); (P.events || []).push(`${P.age}세에 다시 강호로 나섰다`); };

// ---------- 평범한 사람(무인이 아닌 사람) ----------
// 범인이고, 기초 무공 말고 익힌 공격 무공이 없고, 소속이 없다
// 기초 무공 말고 익힌 공격 무공이 없다
W.basicOnly = P => !(P.arts || []).some(a => !a.def.basic && (a.def.roles || [a.def.role]).includes('공격'));
// 평범한 사람: 삼류 이하이고, 기초 무공뿐이고, 소속·세력이 없다. 기초 주먹질을 아는 농부·점소이도 여기에 든다
W.civil = function (P) {
  if (P.member || P.force) return false;
  if (P.flags.quiet) return true;
  if ((P.realm || 0) > 1) return false;
  return W.basicOnly(P);
};
const CIVIL_SRC = new Set(['무대', '강호', '낭인', '의뢰반전', '가면', '관문']);
const CIVIL_WHO = /살수|자객|암살|현상범|마두|흑도 고수|이름난 고수|고수|검객|도객|무림|협객|낭인 고수|마교|혈교|사파 무인|정파 무인|문파 제자|추격자/;
const CIVIL_TXT = /살수|자객|현상금|현상수배|비무|도전장|무림 대회|뒤를 쫓|추적|청부/;
// 무인의 지난날을 전제하는 문장(옛 동문, 하산한 제자, 빼앗긴 칼, 구해 준 사람). 소속을 거친 적 없는 평범한 사람에게는 오지 않는다
const CIVIL_PAST = /동문|사형|사매|사저|사문|하산|문파가 위기|칼은 내려놓|빼앗긴 내 칼|구해 준|강호에서 이름/;
const CIVIL_ID = new Set(['p13_roof', 'ag_ev_white']);
W.tplOk = function (P, t) {
  if (P.flags.quiet && Q_SRC.has(t.src)) return false;
  if (t.id && t.id.startsWith('genre_') && (P.origin.tag || []).includes(t.need && t.need.tag)) return true; // 내 출신에 직접 연결된 집안 사연은 무공 유무와 별개다
  if (!W.civil(P) || P.age < 15) return true;
  if (CIVIL_SRC.has(t.src) || CIVIL_ID.has(t.id)) return false;
  if (t.src === '소문' && t.id !== 'nw_gate') return false; // 명검·비급·파문자 소문을 쫓아다니는 것은 무인의 일이다. 산문을 연다는 소문만 듣는다
  if (!P.flags.everOrg && CIVIL_PAST.test((t.s || '') + ' ' + ((t.who && t.who.r) || '') + ' ' + t.n)) return false;
  if (['의뢰', '협행', '유람', '표행'].includes(t.src)) {
    const who = (t.who && t.who.r) || '';
    if (CIVIL_TXT.test((t.s || '') + ' ' + t.n) || (CIVIL_WHO.test(who) && (t.ch || []).some(c => c.c === '싸움'))) return false;
  }
  return true;
};

// ---------- 화면 ----------
W.html = function (P, esc) {
  const rows = GROUPS.filter(g => val(P, g) >= 1).sort((a, b) => val(P, b) - val(P, a));
  const t = P.flags && P.flags.quiet ? `<div class="mut">강호와 연을 끊고 산 지 ${P.year > P.flags.quiet ? LIFE.yearsWord(P.year - P.flags.quiet) : '얼마 되지 않았다'}</div>` : '';
  return `<div class="h5">무기술</div>${t}${rows.map(g => `<div class="artrow"><span>${esc(G_WORD[g])}</span><span class="mut">${lvName(val(P, g))}</span></div>`).join('') || '<span class="mut">무기를 제대로 쥐어 본 적이 없다.</span>'}`;
};
})(typeof window !== 'undefined' ? window : globalThis);
