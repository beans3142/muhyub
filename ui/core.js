// 화면 버전들이 함께 쓰는 부분(9-56): 기록·해금·그림 고르기·진행. 화면 그리기는 버전마다 따로 한다
const L = LIFE; L.init();
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sleep = ms => new Promise(r => setTimeout(r, ms));
const R = L.REALMS, GORDER = ['천품', '극품', '상품', '중품', '하품', '범품'];

// 기록 역추적(2026-12-15 사용자: 기록만으로 사건이나 능력치를 되짚을 수 있게). 갈림길마다 어느 사건에서 나왔는지, 누가 골랐는지, 그때의 경지·내공·깨달음·명성·소속을 짧게 남긴다.
// 화면에는 보이지 않고 기록 내보내기(.txt)에만 [trace] 줄로 붙는다. 저장 크기를 생각해 한 줄 문자열로, 최근 삼천 개까지
function traceAsk(P, q, ans, by) {
  if (!P || !q) return;
  if (window.V4 && V4.journal) V4.journal.capture(P, q, ans, by);
  try {
    const src = (L.srcOf ? L.srcOf(P) : []).slice(-3).join('>'), ev = q.arc || q.id || src || '';
    const m = P.member, f = m && L._in && L._in.facDef ? L._in.facDef(m.fid) : null;
    const side = L.sideOf ? L.sideOf(P) : '';
    const snap = `${R[P.realm] || P.realm}${['초입', '완숙', '극'][P.stage || 0] || ''} 내공${Math.round(P.qi || 0)}/${Math.round(P.capa || 0)} 깨달음${P.enl || 0} 명성${Math.round(P.fame || 0)} 악명${Math.round(P.infamy || 0)} ${f ? f.n + (m.kind ? '·' + m.kind : '') + (m.rank != null ? '·' + m.rank : '') : '무소속'}${side ? '(' + side + ')' : ''}`;
    const pk = q.input ? '입력' : `${(ans ?? -1) + 1}/${(q.options || []).length}`;
    (P.trace = P.trace || []).push(`${P.year}|${P.month || 0}|${by}|${ev}|${String(q.ask || '').slice(0, 30)}|${pk}|${snap}`);
    if (P.trace.length > 3000) P.trace.splice(0, P.trace.length - 3000);
  } catch (e) { /* 기록용이라 게임을 멈추지 않는다 */ }
}
const yr = y => (y < 0 ? '기원전 ' + -y : y) + '년';

// ---------- 기록 ----------
const KEY = 'gangho_v3';
const old = JSON.parse(localStorage.getItem('gangho_v2') || '{}');
const rec = Object.assign({ lives: 0, endings: {}, achs: {}, origins: [], traits: [], legends: [], on: {}, pick: {} }, old.endings ? { lives: old.lives || 0, endings: old.endings, achs: old.achs || {}, origins: old.origins || [], traits: old.traits || [] } : {}, JSON.parse(localStorage.getItem(KEY) || '{}'));
const save = () => {
  if (!window.MuhyubAccount?.ownsRecords()) localStorage.setItem(KEY, JSON.stringify(rec));
  window.MuhyubAccount?.save(rec);
};
function applyAccountRecord(data) {
  for (const key of Object.keys(rec)) delete rec[key];
  Object.assign(rec, { lives: 0, endings: {}, achs: {}, origins: [], traits: [], legends: [], on: {}, pick: {} }, data || {});
  for (const id of STARTER) if (rec.on[id] === undefined) rec.on[id] = true;
  return rec;
}
// 엔딩 등급을 天地玄黃에서 품으로 바꿨다(2026-12-02). 예전 기록도 품으로 읽는다
{ const OLD_G = { 神: '천품', 天: '극품', 地: '상품', 玄: '중품', 黃: '하품' }; for (const [n, e] of Object.entries(rec.endings)) if (OLD_G[e.g]) e.g = n === '범부의 일생' ? '범품' : OLD_G[e.g]; }
const endCount = () => Object.values(rec.endings).reduce((a, e) => a + e.c, 0);
const endKinds = g => Object.values(rec.endings).filter(e => !g || g.includes(e.g)).length;
const has = n => !!rec.achs[n];

// ---------- 해금(켜고 끄기, 10단계 9-10) ----------
const CH = [[-500, -222, '검의 시대'], [-221, 219, '제국과 유협'], [220, 588, '산문의 시작'], [589, 906, '승병과 이교'], [907, 1126, '문파의 태동'], [1127, 1278, '구파 정립'], [1279, 1367, '명교와 홍건'], [1368, 1449, '마교의 굴기'], [1450, 1549, '강호의 전성기'], [1550, 1643, '왜구와 동영'], [1644, 1779, '반청'], [1780, 1840, '황혼']];
// 해금(9-59): 켜고 끄기만. 항목마다 카드 하나이고, 업적을 이룰수록 하 → 중 → 상으로 강해진다. 켜면 지금까지 연 가장 높은 단계가 적용된다
const TIER_N = ['하', '중', '상'];
const G_ = (id, n, tiers) => ({
  id, base: n, tiers,
  lv() { let k = 0; for (const t of tiers) if (t.open()) k++; else break; return k; },
  open() { return this.lv() > 0; },
  get n() { const k = this.lv(); return tiers.length > 1 && k ? `${n} (${TIER_N[k - 1]})` : n; },
  get d() { const k = this.lv(); if (!k) return tiers[0].d; const nx = tiers[k]; return tiers[k - 1].d + (nx ? ` · 다음: ${nx.why} ${TIER_N[k]}` : ''); },
  get why() { return `${tiers[0].why} 열린다`; },
  apply(o) { const k = this.lv(); if (k) tiers[k - 1].set(o); },
});
const APT_TIERS = { 근골: [['첫걸음', '삼류에 오르면'], ['소년고수', '스무 살 전에 일류가 되면'], ['벽을 넘다', '절정에 오르면']], 오성: [['대성', '무공 하나를 대성하면'], ['무공 창안', '무공을 지으면'], ['신공', '신공을 익히면']], 심성: [['사부님', '스승을 모시면'], ['주화입마를 넘다', '주화입마를 이겨 내면'], ['폐관 수련', '세 해를 이어 폐관하면']], 기연: [['기연', '기연을 만나면'], ['세 번의 기연', '한 생에 기연을 세 번 만나면'], ['전설의 무덤', '전설 고수의 무덤에 닿으면']], 풍모: [['첫 만남', '마음에 둔 사람이 생기면'], ['혼례', '혼례를 올리면'], ['명동일방', '명동일방에 이르면']] };
const APT_ADD = [5, 10, 20];
// 타고날 것 설명은 숫자 대신 말로(점검표 U1)
const APT_WORD = ['남보다 조금 낫다', '남보다 눈에 띄게 낫다', '빼어나다'];
// 초기 특전(2026-12-01): 첫 생부터 열려 있다. 켜고 끄기만 하고, 처음에는 켜져 있다
const STARTER = ['start_basic']; // 부모·이웃이 베푸는 특전(어미의 정성·노잣돈)은 뺐다. 부모가 모질 수도 있는 세상이다
const UNLOCKS = [
  G_('start_basic', '기본기', [
    { open: () => true, why: '처음부터', d: '여덟 살까지 배운 무공이 없으면 어깨너머로 본 기본 무공 하나를 혼자 익힌다', set: o => { o.startBasic = 1; } },
    { open: () => has('첫 승'), why: '처음으로 싸워 이기면', d: '여섯 살에 기본 무공을 배우고, 세 성까지 다져 놓는다', set: o => { o.startBasic = 2; } },
    { open: () => has('도장 깨기'), why: '도장을 깨면', d: '여섯 살에 기본 무공 둘을 배우고, 다섯 성까지 다져 놓는다', set: o => { o.startBasic = 3; } }]),
  ...Object.entries(APT_TIERS).map(([k, l]) => G_(`apt_${k}`, k, l.map(([ach, why], i) => ({ open: () => has(ach), why, d: `${k}${(k.charCodeAt(k.length - 1) - 0xac00) % 28 ? '이' : '가'} ${APT_WORD[i]}`, set: o => { o.aptBonus[k] = APT_ADD[i]; } })))),
  G_('rich', '재산', [
    { open: () => has('돈으로 산 강함'), why: '가게에서 물건을 사면', d: '집안 살림이 넉넉하다', set: o => { o.wealthMul = 3; } },
    { open: () => has('부자'), why: '한 생에 만 냥을 모으면', d: '이름난 부잣집에서 태어난다', set: o => { o.wealthMul = 10; } },
    { open: () => has('거부'), why: '한 생에 십만 냥을 모으면', d: '고을에서 손꼽히는 부호 집에서 태어난다', set: o => { o.wealthMul = 30; } }]),
  G_('clan', '가문', [
    { open: () => has('구파일방에 들다') || has('세가에 들다'), why: '구파일방이나 세가에 들면', d: '무가(武家)에서 태어나기 쉽다', set: o => { o.martial = true; } },
    { open: () => !!rec.endings['장로'], why: '장로로 생을 마치면', d: '이름난 문파·세가 집안에서 태어나기 쉽다', set: o => { o.noble = true; } },
    { open: () => has('수장의 자리'), why: '세력의 수장이 되면', d: '세가 직계로 태어나기 쉽다', set: o => { o.noble = true; o.nobleMain = true; } }]),
  G_('gift', '특성 운', [
    { open: () => endKinds(['중품', '상품', '극품', '천품']) >= 1, why: '중품 이상으로 생을 마치면', d: '큰 특성이 두 배 잘 나온다', set: o => { o.traitMul = 2; } },
    { open: () => endKinds(['상품', '극품', '천품']) >= 3, why: '상품 이상의 끝을 세 가지 보면', d: '큰 특성이 두 배 잘 나오고, 한 번 더 굴린다', set: o => { o.traitMul = 2; o.extraBig = true; } },
    { open: () => endKinds(['극품', '천품']) >= 1, why: '극품 이상으로 생을 마치면', d: '큰 특성이 다섯 배 잘 나오고, 한 번 더 굴린다', set: o => { o.traitMul = 5; o.extraBig = true; } }]),
  G_('reveal', '제 몸을 안다', [{ open: () => endCount() >= 3, why: '세 번 살아 보면', d: '타고난 특성을 처음부터 안다', set: o => { o.revealTraits = true; } }]),
  G_('longLife', '장수 집안의 피', [{ open: () => has('백세'), why: '백 살을 넘기면', d: '「장수 집안」을 타고난다', set: o => { o.longLife = true; } }]),
  G_('masterLuck', '스승 복', [{ open: () => has('스승의 부름') && has('청출어람'), why: '스승의 부름을 받고, 그 스승을 넘어서면', d: '고수가 먼저 찾아와 제자로 삼겠다는 일이 두 배', set: o => { o.masterLuck = true; } }]),
  G_('founder', '개파조사의 기억', [{ open: () => has('삼대 제자') || has('큰 세력의 주인'), why: '삼대 제자를 두거나 큰 세력의 주인이 되면', d: '세력을 세우는 데 드는 돈이 절반', set: o => { o.founder = true; } }]),
];
// 예전 기록(단계마다 따로 켜던 것)을 옮긴다
for (const k of Object.keys(APT_TIERS)) if ([0, 1, 2].some(i => rec.on[`apt_${k}_${i}`])) rec.on[`apt_${k}`] = true;
if (['rich_0', 'rich_1', 'rich_2'].some(i => rec.on[i])) rec.on.rich = true;
if (rec.on.extra || rec.on.traitX2) rec.on.gift = true;
for (const id of STARTER) if (rec.on[id] === undefined) rec.on[id] = true;
const unlockLevels = () => UNLOCKS.map(u => u.lv());
// 업적이 다음 생에 무엇을 여는가(업적 알림에 쓴다): 해금 단계 가운데 그 업적 하나로 열리는 것
const ACH_OPENS = {};
for (const [k, l] of Object.entries(APT_TIERS)) l.forEach(([ach], i) => { ACH_OPENS[ach] = `${k} (${TIER_N[i]})`; });
Object.assign(ACH_OPENS, { '첫 승': '기본기 (중)', '도장 깨기': '기본기 (상)', '돈으로 산 강함': '재산 (하)', 부자: '재산 (중)', 거부: '재산 (상)', '수장의 자리': '가문 (상)', 백세: '장수 집안의 피' });
function buildOpts() {
  const o = { legends: rec.legends.slice(-60), aptBonus: {} };
  for (const u of UNLOCKS) if (rec.on[u.id]) u.apply(o);
  if (L.PAST) o.past = L.PAST.opts(rec, rec.relics); // 지난 생이 남기는 것(engine/world/legacy.js)
  if (L.PAST && rec.want) { const w = rec.want, c = {}; if (w.name && L.PAST.can(rec, 'name')) c.name = w.name; if (/^[mf]$/.test(w.sex || '') && L.PAST.can(rec, 'sex')) c.sex = w.sex; if (c.name || c.sex) o.custom = c; }
  return o;
}
// ---------- 초상(10단계 9-11) ----------
const CAREER_B = { farm: 1, fisher: 3, hunter: 5, herb: 7, smith: 9, merchant: 11, cook: 13, craft: 15, artist: 17, troupe: 19, geomancer: 21, scholar: 22, military: 24, eunuch: 26, doctor: 27, thief: 29 };
const CAT_C = ['구파일방', '세가', '연합', '사교', '흑도', '암중', '관부', '오악도불', '새외', '생업'];
const pad = n => String(n).padStart(2, '0');
// 세력 초상(docs/phases/p11-cast.md 3장): 직위를 네 단(0 삼대제자, 1 일대·이대제자, 2 장로, 3 수장)으로 묶는다
// 직위 이름으로 네 단을 정한다(사다리 길이가 바뀌어도 맞게): 맨 위는 수장, 장로·원로·호법·부수장 급은 장로, 맨 아래 견습 급은 삼대제자
const TIER_ELDER = /장로|원로|태상|호법|부교주|부맹주|군사|총관|부채주|부막주|부수뇌|칠결|팔결|지휘첨사|부국주|소가주|각주|^당주|^채주/;
const TIER_LOW = /입문|평제자|방계|맹원|조원|교도|하급|졸개|행동대원|^1결|^2결|심부름|정보원|견습|말단|소기|쟁자수/;
const facTier = (lad, rank, n) => { const nm = (LADDERS[lad] || [])[rank] || ''; return rank >= n - 1 ? 3 : TIER_ELDER.test(nm) ? 2 : TIER_LOW.test(nm) ? 0 : 1; };
// 그림의 성별: A는 번호, B는 짝홀(단독 생업 제외), C는 roster.json, F/N/M은 이름·데이터에서 읽는다
const C_FEMALE = new Set([6, 11, 14, 17, 22, 24, 26, 30]);
// id 뒤의 ~팔레트(주인공 문파 무복의 세력 색)는 그림 파일과 상관없다
const artFile = id => String(id).split('~')[0];
const hasArt = id => !!(window.FAC_ART && FAC_ART.has(artFile(id)));
// 그림 속 사람의 화면 키(어른 남자 170cm = 1). 2026-12-14 사용자: 그림마다 cm를 정하고 화면은 그 키대로 그린다.
// cm·fh·pose는 tools/assets/gen_portrait_meta.js가 정한다: cm ÷ 170 × pose(앉음·웅크림) ÷ fh(캔버스에서 발끝~머리끝이 차지하는 비율).
// 그 사람의 실제 나이가 그림 나이와 다르면 성장·노화 곡선 비율만큼 고친다(같은 나이 단계 그림을 여러 나이에 쓰므로)
const ART_GROW = { m: [[4, .60], [6, .67], [8, .73], [10, .78], [12, .84], [14, .90], [16, .94], [20, .97], [26, 1]], f: [[4, .64], [6, .72], [8, .79], [10, .85], [12, .91], [14, .94], [17, .97], [20, .97], [26, 1]] };
function artHcurve(age, sx) {
  const t = ART_GROW[sx === 'f' ? 'f' : 'm']; let g = 1;
  if (age <= t[0][0]) g = t[0][1]; else for (let i = 1; i < t.length; i++) if (age <= t[i][0]) { const [a0, g0] = t[i - 1], [a1, g1] = t[i]; g = g0 + (g1 - g0) * (age - a0) / (a1 - a0); break; }
  return g * (age >= 65 ? (sx === 'f' ? .96 : .97) : age >= 45 ? .99 : 1);
}
function artScale(id, age, sex) {
  const bz = window.BEASTART && BEASTART.of(id); if (bz) return bz.h / 170;
  const m = window.PORTRAIT_META && PORTRAIT_META[artFile(id)] || {}, sx = sex || m.sex || 'm';
  let s = (m.cm || (sx === 'f' ? 158 : 170)) / 170 * (m.pose || 1) / (m.fh || .98);
  if (age != null && m.age != null) s *= Math.max(.8, Math.min(1.25, artHcurve(age, sx) / artHcurve(m.age, sx)));
  return s;
}
function artSex(id) {
  id = artFile(id).replace(/_\d$/, '');
  if (window.PORTRAIT_META && PORTRAIT_META[id]) return PORTRAIT_META[id].sex;
  if (/^[CB]\d\d[mf]$/.test(id)) return id.slice(-1);
  if (id[0] === 'F') return id.slice(-1);
  if (id[0] === 'A') return ((+id.slice(1) - 1) % 6) >= 3 ? 'f' : 'm';
  if (id[0] === 'B') { const n = +id.slice(1); return (n <= 20 ? n % 2 === 0 : [23, 25, 28, 30, 32].includes(n)) ? 'f' : 'm'; }
  if (id[0] === 'C') return C_FEMALE.has(+id.slice(1)) ? 'f' : 'm';
  const nm = (window.NAMED || []).find(n => n.id === id); return nm ? nm.sex : 'm';
}
// 계열 그림(C): 성별이 다르면 반대 성별 그림, 없으면 같은 계열에서 성별이 맞는 가까운 단, 그것도 없으면 무인 그림
function catArt(cat, tier, sex) {
  const id = n => `C${pad(cat * 3 + n + 1)}`;
  if (artSex(id(tier)) === sex) return id(tier);
  if (hasArt(id(tier) + sex)) return id(tier) + sex;
  for (const t of [tier - 1, tier + 1, tier - 2, tier + 2]) if (t >= 0 && t <= 2 && artSex(id(t)) === sex) return id(t);
  return sex === 'f' ? 'B32' : 'B31';
}
const careerArt = (career, sex) => {
  const b = CAREER_B[career]; if (!b) return null;
  if ([21, 26].includes(b)) return sex === 'f' ? (hasArt(`B${pad(b)}f`) ? `B${pad(b)}f` : null) : `B${pad(b)}`;
  return `B${pad(b + (sex === 'f' ? 1 : 0))}`;
};
const civArt0 = (age, sex, wb) => `A${pad((age < 10 ? 0 : age < 16 ? 1 : age < 35 ? 2 : age < 55 ? 3 : 4) * 6 + (sex === 'f' ? 3 : 0) + wb + 1)}`;
// 평민 자리 그림이 그림에 보이는 나이와 다르면(2026-12-09 눈 검사: A19 '장년 빈천 남'은 예순 노인 얼굴) 같은 성별·나이 단계의 평민 그림 중 형편이 가장 가까운 것
const BUN_ART = /^A08_2(_s2)?$/; // 만두 찜기를 받쳐 든 사내는 객잔 사람만(fitFace0의 JOB_PIC). 여기서 고르는 아이·이웃에게는 주지 않는다(2026-12-24)
const civArt = (age, sex, wb, noProp) => { /* noProp: 무공을 하는 몸은 만두 찜기·쟁반 든 그림을 쓰지 않는다(2026-12-16 1배 QA: 마교 삼류 아이가 찜기를 들었다) */
  const id = civArt0(age, sex, wb), M = window.PORTRAIT_META, m = M && M[id];
  if (hasArt(id) && (!m || (m.sex === sex && faceStage(m.age) === faceStage(age))) && !(noProp && propArt(id))) return id; /* 뺀 그림(2026-12-14 A08: 호리병 지팡이 사내)이면 같은 자리의 다른 평민 그림 */
  let best = null, bd = 9;
  for (const [k, v] of Object.entries(M)) if (/^A\d\d(_\d)?$/.test(k) && hasArt(k) && v.cls === 'civ' && v.sex === sex && faceStage(v.age) === faceStage(age) && !BUN_ART.test(k) && !(noProp && propArt(k))) { const d = Math.abs((v.wb ?? 1) - wb); if (d < bd) { bd = d; best = k; } }
  return best || id;
};
// 세력 계열 그림을 세력 성격(종교·사다리·정사)으로 고른다. 계열만으로 고르면 소림 장문인에게 개방 방주(C03)가,
// 전진교 도사에게 소림 무승(C23)이, 사도련에게 무림맹 복장(C07~C09)이, 세가 딸에게 쉰 살 여가주(C06)가 뜬다
const MED_FAC = new Set(['shenyi', 'yaowang', 'yijia']);
const or_ = (id, alt) => hasArt(id) ? id : alt;
// 승려: 남 제자 C22m(없으면 무승 C23), 여 고수·수장 C23f(없으면 비구니 C22). 도사: 남 수장 C24m, 여 제자·고수 C01f·C02f
// 쉰다섯 넘은 승려는 무승 그림을 후보로 두고 fitFace가 나이 맞는 승복 그림을 찾는다(C24m·C24는 도가 수장이라 쓰지 않는다)
// 나이를 알면 나이로 고른다: 서른다섯 아래는 젊은 승려(C22m·C22), 그 위는 무승·여승 고수(C23·C23f)
// (2026-12-09) C24m·C24는 불진을 든 도가 수장이라 늙은 승려에게 쓰지 않는다. 쉰다섯 넘은 승려는 무승 그림을 후보로 두고, 나이 맞는 승복 그림은 fitFace가 찾는다
const MONK = (sex, t, age) => { if (age != null) t = age < 35 ? 0 : 1; return age >= 55 ? (sex === 'm' ? 'C23' : 'C22') : sex === 'm' ? (t === 0 ? or_('C22m', 'C23') : 'C23') : 'C22'; };
const TAO_M = t => t >= 2 ? or_('C24m', 'C02') : t === 1 ? 'C02' : 'C01';
const TAO_F = t => t >= 2 ? 'C24' : t === 1 ? or_('C02f', 'B32') : or_('C01f', 'B32');
function famArt(f, tier, sex, age) {
  const cat = CAT_C.indexOf(f.cat);
  if (f.id === 'gaibang') return tier >= 2 && sex === 'm' ? 'C03' : civArt(age, sex, 0);
  // 동영·해동·북해빙궁은 새외 공용 그림(초원 기마병·서역 무희) 대신 전용 그림(D17~D22)
  const FOREIGN = { dongying: 'D17', dongyingro: 'D17', haidongp: 'D19', bingung: 'D21' }[f.id];
  if (FOREIGN) { const d = sex === 'm' ? FOREIGN : `D${pad(+FOREIGN.slice(1) + 1)}`; if (hasArt(d)) return d; }
  if (f.id === 'shaolin' && sex === 'f' && age >= 35 && age < 55) return 'K_sect_1f'; // 장년의 속가 여제자는 머리 기른 무복
  if (f.rel === '불') return MONK(sex, tier, age);
  if (MED_FAC.has(f.id) && tier < 2) return careerArt('doctor', sex);
  if (f.lad === 'assassin') return catArt(5, tier, sex);
  if (f.lad === 'escort') return catArt(9, tier, sex);
  if (f.cat === '연합' && f.t === '사') return catArt(4, tier, sex);
  if (cat === 0 || cat === 7 || cat < 0) return sex === 'm' ? TAO_M(tier >= 2 ? 2 : tier === 1 && age >= 40 ? 1 : 0) : TAO_F(tier);
  // 세가 여자 제자·고수: 반대 성별 그림(C04f 젊은 제자, C05f 노고수)이 나이 단계에 맞으면 그것, 아니면 부잣집 옷
  if (cat === 1 && sex === 'f' && tier < 2) { const c = ['C04f', 'C05f'].find(c => compatibleArt(c, age, 'f')); return c || civArt(age, 'f', 2); }
  if (cat === 9 && tier < 2) return careerArt(f.id === 'smithunion' ? 'smith' : 'merchant', sex);
  return catArt(cat, tier, sex);
}
// ---------- 주인공 전용 초상 ----------
// 주인공은 NPC 그림과 따로 그린 여섯 사람(남녀 × 풍모 하·중·상: 37 이하·38~71·72 이상)을 쓴다. 같은 사람이 옷만 바꿔 입는다.
// 파일 id: P_<성별><풍모 1~3>_<나이 단계>_<옷>. 옷은 civ(평민), sect(문파 무복), 세력 id(남궁세가 namgung 같은 전용 옷).
// sect는 키 색(상의 파랑, 하의 초록)으로 그려 두고 세력 색을 칠해 쓴다(id 뒤 ~팔레트, PAL). 전용 그림이 없는 처지
// (어린 시절, 생업·떠돌이 무인·세력 우두머리, 승려·새외·의가 같은 다른 세력)는 아래 NPC 규칙으로 고른다
// 경국지색은 타고난 얼굴이라 평생 풍모 상의 얼굴로 그린다(옷차림 그림을 따로 두지 않는다: 수수한 얼굴에 화려한 옷만 입히면 억지스럽다)
// 반로환동한 사람도 경국지색 얼굴로 그린다(젊어지며 몸과 낯이 새로 피어난다). 여자는 경국지색 그림, 남자는 풍모 상 얼굴
const isBeauty = P => (P.traits || []).some(t => t.n === '경국지색') || !!(P.flags && P.flags.rejuv);
const lookTier = P => { if (isBeauty(P)) return 3; const v = P.apt && P.apt.풍모 != null ? P.apt.풍모 : 50; return v >= 72 ? 3 : v <= 37 ? 1 : 2; };
// 색을 바꿔 입히는 무복을 쓰는 세력의 색(2026-12-24 사용자: 문파 소속은 색을 바꿀 수 있는 옷만 입힌다). 여기 있는 세력이 곧 키 색 무복을 입는 세력이다.
// 소림·개방·마교·관부·흑도 산채·살수·표국·상단·하오문처럼 복장을 따로 그려 둔 세력은 넣지 않는다(그 세력의 전용 그림만 쓴다)
const SECT_PAL = {
  tang: 'tang', huashan: 'huashan', wudang: 'wudang', kunlun: 'kunlun', diancang: 'diancang', hainan: 'teal', qingcheng: 'teal',
  jiange: 'tan', taibai: 'f_azure', xueshan: 'snow', changbaip: 'purple', qilian: 'f_plum', jianke: 'jeong',
  zhongnan: 'f_smoke', kongtong: 'f_ochre', quanzhen: 'grey', taishanp: 'f_stone', hengshanS: 'f_rust', maoshan: 'f_gold', wuyi: 'f_olive', luofu: 'f_lilac', penglai: 'f_haze',
  baji: 'f_iron', wuling: 'f_jade', guangling: 'f_indigo', qingyuan: 'f_haze', tengpai: 'f_olive', dansha: 'f_scarlet',
  // 절: 승복 색도 문파마다 하나로 고정한다
  emei: 'f_lilac', hengshanN: 'm_grey', songshanp: 'm_ochre', putuo: 'f_haze', jiuhua: 'm_brown', wutaip: 'f_gold', potala: 'f_maroon', tianzhu: 'f_ochre', leiyin: 'f_gold', xiaoleiyin: 'f_rust',
  // 세가
  namgung: 'f_azure', murong: 'f_jade', zhuge: 'f_indigo', peng: 'f_bear', huangfu: 'f_scarlet', yan: 'f_smoke', yue: 'f_iron', yang: 'f_ochre', zhao: 'f_silver', sima: 'f_plum',
  yuchi: 'f_stone', ximen: 'f_crimson', ouyang: 'f_olive', helian: 'f_maroon', baili: 'f_haze', dugu: 'black', shangguan: 'f_gold', shijia: 'f_stone', lujia: 'teal', duan: 'jeong',
  gongsun: 'purple', xiahou: 'f_navy', dongfang: 'f_lilac', beigong: 'f_ink', yijia: 'f_herb',
  yaowang: 'f_herb', shenyi: 'f_silver',
  // 무림맹은 여러 문파가 모인 곳이지만 맹의 사람은 맹의 무복 하나를 입는다(2026-12-26)
  league: 'f_navy',
  // 새외
  bingung: 'snow', beast: 'f_bear', taiyanggong: 'f_ochre', nanhaisun: 'f_scarlet', wudu: 'f_plum', haidongp: 'f_silver',
  // 방·회: 짙은 옷에 이름을 따른 색
  tiexue: 'g_red', heilong: 'g_gold', xuesha: 'f_crimson', heishui: 'g_blue', bishou: 'g_grey', badao: 'g_rust', xuelang: 'g_red', heiyan: 'g_orange', heisha: 'g_sand', tiezhang: 'f_iron',
  heihu: 'g_orange', tiejia: 'g_grey', qisha: 'g_violet', xuefeng: 'f_crimson', dulong: 'g_violet', jialing: 'f_navy', chisha: 'f_rust', guiying: 'g_violet', heizhao: 'black',
  hongqi: 'f_scarlet', tiejianbang: 'f_iron', jinfen: 'g_gold', qinhuai: 'f_plum', shitou: 'f_stone', wulinbang: 'g_blue', qiantang: 'f_navy', sizhou: 'f_olive', laohua: 'g_orange', mangshan: 'g_grey',
  zhengyang: 'f_maroon', shuimen: 'g_blue', baqiao: 'f_bear', yanbang: 'g_sand', chaguan: 'f_olive', xiguan: 'g_rust', huating: 'f_smoke', sado: 'g_violet',
  // v2 세계에만 있는 세력(v2/data/world.js)
  v2_qingyun: 'f_azure', v2_nanhai: 'teal', v2_jincheng: 'f_gold', v2_jishi: 'f_rust', v2_shenquan: 'f_ochre', v2_tiejian: 'f_iron', v2_shuanglong: 'f_jade', v2_hongjia: 'f_scarlet', v2_yinjian: 'f_silver',
  v2_xuelang: 'g_red', v2_guidao: 'g_grey', v2_xuesha: 'f_crimson', v2_wansha: 'g_sand', v2_xueshou: 'f_maroon', v2_yeolsa: 'f_ochre', v2_heukryong: 'g_gold',
};
// 특별 그림(나이 단계와 상관없는 것은 단계 자리에 x): 반로환동 > 세력 수장(교주·맹주·사도련주, 부수장 포함) > 소속 옷
const LEADER_ART = f => f.lad === 'demon' ? 'leader_demon' : f.lad === 'league' ? 'leader_league' : f.id === 'sado' ? 'leader_sado' : null;
// 10~15세: 같은 사람의 열두 살 그림 다섯 가지. 문파·세가·방파에 든(세가 직계·방계로 난) 아이는 무복(세력 색),
// 나머지는 집안 형편(출신 재산 0 가난, 1~2 평민, 3 이상 부잣집). 10세 아래는 그림이 없어 NPC 규칙
const KID_SECT = f => !!SECT_PAL[f.id];
// 키 색 무복 세력 사람이 입어도 되는 그림: 문파 무복(K_sect), 그 부류의 키 색 그림(승려·의원·방파 왈패·무인), 띠 색을 돌릴 수 있는 승복(MONK_BAND), 그 세력만의 전용 그림(OWN_ART)
const OWN_ART = { beast: ['C27', 'C27f', 'C26m_n4'], bingung: ['C25f_n2', 'Z_foreign_1'], tang: ['Z_tang_1'], emei: ['Z_monk_9'] };
const MONK_BAND = new Set(['C23_2', 'C23_3']); // C23·C23f는 주황 천이 살색과 겹쳐 색을 바꾸면 얼룩진다. 소림만 쓴다
// 열 살 아래 문파 아이가 입는 그림: 무복과 똑같은 두 키 색 옷(웃옷 파랑, 띠·바지 초록)을 입은 성한 차림의 꼬마(2026-12-24). 누더기·맨발 그림은 뺀다
const SECT_TOT = { m: ['A02_2', 'A02_n1'], f: ['A05_n1', 'A05_2', 'A05_3'] };
// 나이별 벌(art/roster_age.json)의 문파 꼬마는 자라서 같은 얼굴의 제자가 된다. 창고 문지기나 맹 사람의 아이 그림(only)은 뺀다
for (const [k, m] of Object.entries(window.PORTRAIT_META || {})) if (m.of && m.age < 10 && m.cls === 'sect' && !m.only) SECT_TOT[m.sex].push(k);
// 나이별 벌에서 온 그림은 자리·일감·고장 규칙을 원래 그림(of)대로 따른다. 평민 옷을 입은 꼬마 때 그림에는 걸리지 않는다
const rootPic = k => { const m = (window.PORTRAIT_META || {})[k]; return m && m.of && !(m.age < 10 && m.cls === 'civ') ? m.of : k; };
// 절의 아이는 머리 깎은 동자승이 섞인다(2026-12-29)
// 제 문파 아이만 입는 옷(2026-12-31 당가 계집아이)
const OWN_TOT = { tang: { f: ['Z_tang_1'] } };
const TEMPLE_TOT = Object.fromEntries([['m', ['Z_monk_7', 'Z_monk_1_s0', 'Z_monk_2_s0', 'Z_monk_3_s0']], ['f', ['Z_monk_8', 'Z_monk_4_s0', 'Z_monk_5_s0', 'Z_monk_6_s0', 'Z_monk_12_s0']]].map(([s, l]) => [s, [...Array(Math.ceil(SECT_TOT[s].length / l.length)).fill(l).flat(), ...SECT_TOT[s]]])); // 절반은 승복이다
const isTot = id => SECT_TOT.m.includes(artFile(id || '')) || SECT_TOT.f.includes(artFile(id || ''));
const facWear = (f, id) => {
  const k = artFile(id), m = window.PORTRAIT_META && PORTRAIT_META[k]; if (!m) return false;
  if ((OWN_ART[f.id] || []).includes(rootPic(k)) || isTot(k)) return true;
  if (f.rel === '불') return m.cls === 'monk' ? !/^F_shaolin_0m$|^F_shaolin_[123]/.test(k) && (!!m.pal || MONK_BAND.has(k)) : /^K_sect/.test(k);
  if (rootPic(k) === 'K_sect_g2f_6') return f.id === 'league'; // 가슴에 맹의 표식이 있다
  if (/^K_sect/.test(k)) return true;
  return !!m.pal && (m.cls === 'mart' && f.lad !== 'clan' || m.cls === 'black' && f.lad === 'gang' || m.cls === 'med' && (MED_FAC.has(f.id)));
};
// 그 세력 색으로 칠한 id. 키 색이 없는 전용 그림은 그대로
const facPaint = (f, v) => {
  const [b, rest] = String(v).split('~'), m = window.PORTRAIT_META && PORTRAIT_META[b], keep = (rest || '').split('+').filter(t => HAIR[t] || SKIN[t] || t === 'd');
  const p = SECT_PAL[f.id] || (f.id === 'shaolin' ? 'f_ochre' : 'jeong'), c = /^K_sect/.test(b) || (m && m.pal) ? p : MONK_BAND.has(b) && f.id !== 'shaolin' ? 'mb_' + p : '';
  const l = c ? [c, ...keep] : keep; return l.length ? b + '~' + l.join('+') : b;
};
function kidArt(P) {
  const bk = beautyKid(P); if (bk) return bk;
  const base = `P_${P.sex}${lookTier(P)}_1_`, has = o => hasArt(base + o);
  const o = P.origin || {}, fid = P.member ? P.member.fid : o.f && o.rank != null ? o.f : null, f = fid && L.facDef(fid);
  if (f && KID_SECT(f) && has('sect')) return base + 'sect~' + SECT_PAL[f.id];
  if (P.member) return null;
  const w = o.wealth || 0, k = w === 0 ? 'poor' : w <= 2 ? 'civ' : 'rich';
  return has(k) ? base + k : null;
}
// 경국지색 여자 주인공: 처지마다 다른 일곱 미인(P_fb<사람>_2_<옷>). A 마교, B 정파, C 사파, G 관부, D 방사(풍수가 생업·화거도사 집 출신),
// F 기녀(기루 출신·기예인 생업), E 그 밖의 평민. 16~34세(2단계)와 35~54세(3단계) 그림을 따로 둔다. 10~15세는 beautyKid,
// 쉰다섯 뒤는 풍모 상 얼굴(lookTier 3)이다. 소속이 있으면 소속(정·사·마·관이 아닌 소속은 일반 규칙), 없으면 생업·출신으로 고른다
// 경국지색 여자아이(10~15세): 키 색 옷 한 장(P_fbK_1_kid)을 처지 색으로 칠한다. 문파 제자는 문파 색, 마교·사파·관부 소속은 그 색,
// 기루·화거도사 집 출신은 기녀·방사 색, 그 밖은 형편(가난 e_poor, 평민 e_civ). 세가·부잣집 아이와 다른 소속은 일반 아이 그림
function beautyKid(P) {
  if (P.sex !== 'f' || !isBeauty(P) || !hasArt('P_fbK_1_kid')) return null;
  const o = P.origin || {}, fid = P.member ? P.member.fid : o.f && o.rank != null ? o.f : null, f = fid && L.facDef(fid), k = 'P_fbK_1_kid~';
  if (f) {
    if (KID_SECT(f)) return k + (SECT_PAL[f.id] || 'jeong');
    if ((f.t === '사' || f.t === '암') && hasArt('P_fbC_1_sa')) return 'P_fbC_1_sa'; // 어른 그림과 같은 사람의 소녀 때(2026-12-31)
    const p = { 마: 'k_ma', 사: 'k_sa', 암: 'k_sa', 관: 'k_gwan' }[f.t];
    return p ? k + p : null;
  }
  if (o.id === 'gisaeng') return k + 'k_gis';
  if (o.id === 'taoistfam') return k + 'k_fang';
  const w = o.wealth || 0;
  return w >= 3 ? null : k + (w === 0 ? 'e_poor' : 'e_civ');
}
const EX_JEONG_PAL = ['c_brown', 'c_slate', 'c_indigo', 'c_olive'];
const BEAUTY_T = { 마: 'A', 정: 'B', 사: 'C', 암: 'C', 관: 'G' }, BEAUTY_OUT = { A: 'ma', B: 'jeong', C: 'sa', G: 'gwan' };
// 확정한 그림만 쓴다. 확정은 나이 단계별이다. 평민은 2026-12-08에 걷다 돌아보는 그림을 35~54로 옮기고 16~34를 수줍은 땋은 머리 그림으로 새로 넣었다.
// 새 처지를 더할 때는 확정 전까지 여기서 빼 두면 일반 주인공 그림이 나온다
const BEAUTY_DONE = /^P_fb[ABCDFG]_[23]_|^P_fbE_[23]_rich$|^P_fbE_[23]_civ$/, beautyHas = k => BEAUTY_DONE.test(k) && hasArt(k);
// 경국지색은 어느 처지에서도 미인 그림을 벗지 않는다(2026-12-09 사용자: 화산파를 나와 장난파를 세우자 미인 얼굴이 뚱뚱하게 웃는 아저씨 같은 그림으로 바뀌었다).
// 처지에 맞는 그림이 없으면 같은 나이 단계에서 마지막으로 쓴 미인 그림을 그대로 두고, 그것도 없으면 평민 미인 그림으로 메운다
function beautyArt(P) {
  if (P.sex !== 'f' || !isBeauty(P)) return null;
  const st = faceStage(P.age); if (st !== 2 && st !== 3) return null;
  const b = beautyArt0(P, st);
  if (b) { P._beautyLast = { st, id: b }; return b; }
  const l = P._beautyLast; if (l && l.st === st && hasArt(l.id)) return l.id;
  const r = (P._wb ?? 1) >= 2 && beautyHas(`P_fbE_${st}_rich`) && `P_fbE_${st}_rich`; if (r) return r;
  return beautyHas(`P_fbE_${st}_civ`) ? `P_fbE_${st}_civ~` + ['e_poor', 'e_civ', 'e_mid'][Math.min(2, P._wb ?? 1)] : null;
}
const ROAD_PLAN = /^(강호 유람|협행·의뢰)$/;
function beautyArt0(P, st) {
  const o = P.origin || {}, mf = P.member && L.facDef(P.member.fid);
  const id = (w, k) => beautyHas(`P_fb${w}_${st}_${k}`) ? `P_fb${w}_${st}_${k}` : null; // 다른 나이 단계 그림으로 메우지 않는다
  // B 정파 옷과 E 평민 옷은 키 색으로 그려 팔레트로 칠한다: 정파는 문파 색(SECT_PAL, 없으면 흰 옷에 남색), 평민은 형편(_wb 0 하층민, 1 평민, 2 넉넉한 집)
  if (mf) {
    const w = BEAUTY_T[mf.t], b = w && (mf.t === '암' && id(w, 'shadow') || id(w, BEAUTY_OUT[w])); // 살막은 망토 두른 살수 옷(2026-12-31)
    // 강호로 나선 해에는 삿갓과 바깥 겉옷 차림(2026-12-31 사용자). 젊은 판만 있다
    const road = w === 'B' && st === 2 && ROAD_PLAN.test(P.plan || '') && hasArt('P_fbB_2_jeong_out') ? 'P_fbB_2_jeong_out' : b;
    return !b ? null : w === 'B' ? road + '~' + (SECT_PAL[mf.id] || 'jeong') : w === 'A' && A_BAND[mf.id] ? b + '~' + A_BAND[mf.id] : b;
  }
  // 내가 세운 세력의 우두머리: 세력의 결(엔진 foundForce와 같은 셈: 교단 마, 산채 사, 상단 중, 그 밖은 내 성향)로 고른다.
  // 정파 문파를 세웠으면 정파 옷 그림에 떠난 무인과 같은 색을 입힌다(옛 사문 색은 벗는다). 상단은 비단옷
  if (P.force) {
    const k = P.force.kind, t = k === '교단' ? '마' : k === '산채' || k === '살막' ? '사' : k === '상단' ? '중' : (P.align || 0) < -20 ? '사' : '정';
    if (t === '중') return id('E', 'rich');
    const w = BEAUTY_T[t], b = w && (k === '살막' && id(w, 'shadow') || id(w, BEAUTY_OUT[w]));
    if (b) return w === 'B' ? b + '~' + EX_JEONG_PAL[(P.seed || 0) % EX_JEONG_PAL.length] : b;
    return null;
  }
  // 정파를 떠난 무인(하산·파문·배신, 2026-12-09)은 정파 옷 그림을 그대로 두고 색만 바꾼다. 평민 그림으로 갈아입히면 다른 사람(아줌마)처럼 보였다
  const exF = !P.career && P.flags && P.flags.ronin && ((P.flags.apostate && P.flags.apostate.fid) || P.flags.expelled || P._exFac), xf = exF && L.facDef(exF);
  if (xf && BEAUTY_T[xf.t] === 'B') { const b = id('B', 'jeong'); if (b) return b + '~' + EX_JEONG_PAL[(P.seed || 0) % EX_JEONG_PAL.length]; }
  if (P.career === 'artist' || (!P.career && o.id === 'gisaeng')) return id('F', 'gisaeng'); // 2026-12-09 새 기녀(연분홍·산호 옷)는 보라 띠가 없어 색 바꾸기(f_*)를 쓰지 않는다. 연분홍이 보라 띠에 걸쳐 얼룩진다
  if (P.career === 'geomancer' || (!P.career && o.id === 'taoistfam')) return id('D', 'fangshi');
  // 넉넉한 집(_wb 2)은 같은 사람의 비단옷 그림. 팔레트만 바꾼 평민 옷은 부잣집으로 안 보였다
  const rich = !P.career && (P._wb ?? 1) >= 2 && id('E', 'rich');
  // 비단옷 그림은 두 단계 다 키 색 없이 그린 그림이라 원래 색 그대로 쓴다
  if (rich) return rich;
  const e = !P.career && id('E', 'civ');
  return e ? e + '~' + ['e_poor', 'e_civ', 'e_mid'][Math.min(2, P._wb ?? 1)] : null;
}
// 키 색 무복 세력에 든 열 살 아래는 제 나이 꼬마 그림(SECT_TOT)에 문파 색을 칠한다. 열두 살 무복 그림을 쓰면 나이가 안 맞았다(2026-12-24)
const sectKid = (age, fid) => { const f = age >= 5 && age < 10 && fid && L.facDef(fid); return !!(f && KID_SECT(f)); };
function playerArt(P) {
  if (P.age >= 10 && P.age < 16) return kidArt(P);
  if (P.age < 16) return null;
  const tier = lookTier(P), base = `P_${P.sex}${tier}_${faceStage(P.age)}_`, has = o => hasArt(base + o), anyAge = o => [tier, 2].map(t => `P_${P.sex}${t}_x_${o}`).find(hasArt) || null; // 그 풍모의 특별 그림이 없으면 풍모 중 그림
  const rejuv = P.flags && P.flags.rejuv, out = playerArt0(P, base, has, anyAge);
  // 반로환동 전용 그림은 경국지색·풍모 상 옷 그림이 없는 처지(생업·세력 우두머리 등)에서만 쓴다
  return out || (rejuv && anyAge('rejuv')) || null;
}
function playerArt0(P, base, has, anyAge) {
  if (P.member) {
    const f = L.facDef(P.member.fid), lad = f && LADDERS[f.lad], lead = f && lad && P.age < 55 && P.member.rank >= lad.length - 2 && LEADER_ART(f); // 수장 그림은 젊은 얼굴 한 장뿐이라 쉰다섯부터는 나이에 맞는 우두머리 그림
    // 경국지색 여자는 교주·맹주·사도련주가 되어도 자기 얼굴(수장 그림은 일반 얼굴이라 미인이 다른 사람이 된다, 2026-12-09)
    if (lead && anyAge(lead) && !beautyArt(P)) return anyAge(lead);
  }
  const beauty = beautyArt(P);
  if (beauty) return beauty;
  if (P.member) {
    const f = L.facDef(P.member.fid);
    if (!f) return null;
    if (has(f.id)) return base + f.id;
    if (KID_SECT(f) && f.rel !== '불' && has('sect')) return base + 'sect~' + SECT_PAL[f.id];
    return null;
  }
  if (P.force || P.career || (P.flags && P.flags.ronin && (P.arts || []).length)) return null;
  return (P._wb ?? 1) <= 1 && has('civ') ? base + 'civ' : null;
}
const NEWBIE = 20;
function rawPortraitCandidate(P) {
  if (P._asNpc) return npcFace(Object.assign({}, P._asNpc, { age: P.age, realm: P.realm, stage: P.stage, fid: P.member && P.member.fid || null, role: L.rankName(P) || P._asNpc.role }), P, { out: true });
  const pa = playerArt(P);
  if (pa) return pa;
  if (P.age >= 10 && P.age < 16 && P.member && compatibleArt(`F_${P.member.fid}_0${P.sex}`, P.age, P.sex)) return `F_${P.member.fid}_0${P.sex}`;
  if (P.age >= 16 && P.member) {
    const f = L.facDef(P.member.fid), lad = LADDERS[f.lad] ? f.lad : 'sect';
    const id = `F_${f.id}_${facTier(lad, P.member.rank, LADDERS[lad].length)}${P.sex}`;
    if (hasArt(id)) return id;
  }
  if (P.age >= 16 && (P.member || P.force)) {
    let cat, tier;
    if (P.member) { const f = L.facDef(P.member.fid), lad = LADDERS[f.lad] || LADDERS.sect, fr = P.member.rank / Math.max(1, lad.length - 1); tier = fr >= 0.95 ? 2 : fr >= 0.4 || P.realm >= 4 ? 1 : 0; return famArt(f, tier, P.sex, P.age); }
    else { cat = { 문파: 0, 방회: 4, 산채: 4, 상단: 9 }[P.force.kind] ?? 0; tier = P.force.men >= 50 ? 2 : 1; }
    return catArt(cat, tier, P.sex);
  }
  if (P.age >= 16 && P.career) { const b = careerArt(P.career, P.sex), m = b && window.PORTRAIT_META && PORTRAIT_META[b]; if (b && !(P.age < NEWBIE && m && m.age - P.age >= 10)) return b; } // 열여섯 살 서생이 수염 난 서른 살 그림으로 나왔다(2026-12-31). 갓 생업을 시작한 나이에는 제 또래 그림을 쓰고 스무 살에 다시 고른다
  if (P.age >= 16 && P.flags.ronin && P.arts.length) return P.sex === 'f' ? 'B32' : 'B31';
  // 생업도 소속도 없는 중년 주인공이 주판 든 장사꾼(A20)이나 국자 든 아낙으로 나오지 않게, 물건이 없는 평민 차림을 먼저(2026-12-24)
  const mid = P.age >= 35 && P.age < 55 && (P.sex === 'f' ? P._wb === 1 && 'G11' : ['M16', 'N02', 'A27_n1'][P._wb ?? 0]);
  return mid && hasArt(mid) ? mid : civArt(P.age, P.sex, P._wb ?? 0, true);
}
// 초상은 나이 단계(10·16·35·55세)가 바뀔 때만 다시 고른다. 그 사이에 소속·생업·재산·경지가 바뀌어도 얼굴은 그대로이고,
// 다음 단계로 넘어갈 때 그때의 처지로 새로 고른다. 어린 시절은 출신 집안의 형편으로 고른다.
// 환골탈태·반로환동은 몸이 바뀌는 일이라 그 자리에서 다시 고르고, 반로환동 뒤에는 서른 살 얼굴로 돌아간다.
// 같은 자리에 그림이 여럿이면(A14, A14_2 … A14_6, art/roster_variants.json) 사람마다 하나를 고정해 쓴다. 플레이어는 생의 seed, 상대는 이름으로 고른다
const hashStr = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
// 같은 그림을 쓰는 사람끼리도 옷이 달라 보이게 화면에 띄울 때 필터를 씌운다(그림 파일은 하나, palSwap이 칠한다).
// 평민·생업 그림(A·B)은 옷 색을 돌리고(v1~v3, 갈색·살색은 그대로), 문파·세력 그림(F_·C)은 문파 색을 지키려고 짙고 옅음만(t1·t2),
// 주인공 평민 옷(P_…_civ)도 색을 돌린다. 이름난 사람(N·M)과 이미 팔레트를 쓰는 그림(~)은 그대로. 사람마다 하나로 고정(salt)
// 머리색도 사람마다 조금 다르게(현실적인 차이만): 그린 그대로, 아주 검게(hk), 조금 연한 검정(hs), 갈색 도는 검정(hb).
// 흰색·회색·밝은 갈색·이국적인 색은 쓰지 않는다(사용자 요청). 이미 늙은 모습으로 그린 그림(그린 나이 55 이상)과 이름난 사람은 그대로
const hairTag = (id, salt, age) => {
  if (!id || legendArt(id) || age == null) return null;
  const meta = window.PORTRAIT_META && PORTRAIT_META[artFile(id)];
  if (meta && meta.age >= 55) return null;
  const list = ['hk', 'hs', 'hb'], i = hashStr(salt + '^') % (list.length + 1);
  return i ? list[i - 1] : null;
};
// 피부 톤 다섯 단계(짙게 그을림 st2 · 그을림 st · 그대로 · 흰 낯 sp · 아주 흰 낯 sp2)는 처지로 정한다.
// 종일 볕 아래(농사·고기잡이·사냥·막일·거지) st2, 밖을 도는 일(약초·대장간·병졸·표사·산적·떠돌이) st, 안에서 글·약·예를 하는 사람 sp,
// 해를 거의 안 보는 사람(규수·귀부인·환관·궁녀·병약) sp2. 어느 쪽도 아닌 보통 사람은 사람마다 st·그대로·sp 중 하나(반은 그대로)
const TONE_CAREER = { farm: 'st2', fisher: 'st2', hunter: 'st2', herb: 'st', smith: 'st', military: 'st', troupe: 'st', scholar: 'sp', doctor: 'sp', artist: 'sp', eunuch: 'sp2' };
const TONE_ROLE = [
  [/농부|농사|어부|어민|사공|사냥꾼|포수|나무꾼|숯|목동|짐꾼|머슴|품팔이|인부|일꾼|광부|거지|노비/, 'st2'],
  [/약초꾼|마부|하인|대장장이|산적|녹림|수적|도적|표사|표두|쟁자수|낭인|떠돌이|유랑|병사|병졸|군졸|군관|장수|장군|포졸|포쾌/, 'st'],
  [/아가씨|규수|소저|귀부인|마님|궁녀|환관|내관|병자|병약|공자|도련님/, 'sp2'],
  [/서생|선비|학사|유생|훈장|문사|기녀|기생|의원|관리|서리|지주|부호/, 'sp'],
];
const toneOf = (career, role, wb, salt) => {
  if (TONE_CAREER[career]) return TONE_CAREER[career];
  const r = TONE_ROLE.find(([re]) => re.test(role || '')); if (r) return r[1];
  if (!career && wb === 0) return 'st2';
  if (!career && wb >= 2) return 'sp2';
  return [null, null, 'st', 'sp'][hashStr(String(salt) + '#') % 4];
};
const CIVIL_DYE = new Set(['civ', 'inn', 'farm', 'fish', 'hunt', 'herb', 'smith', 'merchant', 'craft', 'med', 'porter', 'village', 'steward']);
const varyTag = (id, salt, age, tone) => {
  if (!id) return id;
  // 이름난 사람(N·M)은 그린 그대로, 열 살 아래는 톤을 두지 않는다. 경국지색은 그을리지 않는다
  if (legendArt(id) || age < 10 || (/^st/.test(tone) && /^P_fb/.test(id))) tone = null;
  const hair = hairTag(id, salt, age), add = t => t ? (String(id).includes('~') ? `${id}+${t}` : `${id}~${t}`) : id;
  if (!String(id).includes('~')) {
    const list = /^[AB]\d/.test(id) || /^P_[mf]\d_[234]_civ$/.test(id) || /^(Z_|[DE]\d)/.test(id) && CIVIL_DYE.has(((window.PORTRAIT_META || {})[id] || {}).cls) /* 평복은 모두 물을 들인다. 관복과 무복, 춤꾼 옷은 그대로 둔다(2026-12-31) */ ? ['v1', 'v2', 'v3'] : /^(F_|C\d)/.test(id) ? ['t1', 't2'] : null;
    const i = list ? hashStr(salt + '~') % (list.length + 1) : 0;
    if (i) id = `${id}~${list[i - 1]}`;
  }
  id = add(hair);
  return add(tone);
};
const variant = (id, salt, age, tone) => varyTag(variant0(id, salt, age), salt, age, tone);
const noHue = v => String(v).replace(/~v[123]\+/, '~').replace(/~v[123]$/, '');
// A13은 부러진 큰 칼을 어깨에 멘 그림이다. 가난한 청년의 기본 그림이라 이웃 총각과 글방 형까지 칼을 메고 나왔다. 같은 줄기의 빈손 그림만 쓴다(2026-12-31)
const BLADE_ART = new Set(['A13']);
const variant0 = (id, salt, age) => { if (!id || id.startsWith('P_')) return id; const vs = [id, 2, 3, 4, 5, 6].map((n, i) => i ? `${id}_${n}` : id).filter((v, i) => hasArt(v) && !(BLADE_ART.has(v) && hasArt(v + '_2')) && (!window.PORTRAIT_META || PORTRAIT_META[v] && PORTRAIT_META[id] && PORTRAIT_META[v].sex === PORTRAIT_META[id].sex && Math.abs(PORTRAIT_META[v].age - PORTRAIT_META[id].age) <= 8 && !(age >= 13 && age < 16 && i && PORTRAIT_META[v].age <= 11) && !RETIRED.has(v) && !PORTRAIT_META[v].elder === !PORTRAIT_META[id].elder && !PORTRAIT_META[v].officer === !PORTRAIT_META[id].officer && faceStage(PORTRAIT_META[v].age) === faceStage(PORTRAIT_META[id].age))); return vs[hashStr(salt) % vs.length]; };
const faceStage = a => a < 10 ? 0 : a < 16 ? 1 : a < 35 ? 2 : a < 55 ? 3 : 4;
// 경지가 높으면 늙는 속도가 느려진다(2026-12-09 사용자): 그림의 나이 단계를 넘기는 데 드는 햇수가 초절정 1.2배, 화경 2배, 현경부터는 늙지 않는다.
// 그해의 경지로 한 해씩 쌓아 가므로, 화경에 오른 뒤의 세월만 느리게 간다. 반로환동하면 서른 살 얼굴로 돌아간다
const AGE_RATE = r => r >= 7 ? 0 : r === 6 ? 0.5 : r === 5 ? 1 / 1.2 : 1;
function lookAge(P) {
  const lk = P._lk && P.age >= P._lk.a ? P._lk : (P._lk = { a: P.age, l: P.age });
  if (P.age > lk.a) { lk.l += (P.age - lk.a) * AGE_RATE(P.realm || 0); lk.a = P.age; }
  return P.flags && P.flags.rejuv ? Math.min(lk.l, 30) : lk.l;
}
// 상대는 언제 경지에 올랐는지 모르므로 마흔에 올랐다고 보고 그 뒤 세월만 느리게 센다
const npcLook = (age, realm) => age == null || !(realm >= 5) || age <= 40 ? age : 40 + (age - 40) * AGE_RATE(realm);
// 지도 화면의 주인공은 슬픈 밤에도 무서운 자리에도 늘 서 있다. 활짝 웃거나 나무칼을 치켜들거나 큰 몸짓을 하는 그림은 어느 장면에나 맞지 않아 차분한 그림으로 바꾼다(2026-12-31)
const LOUD_KID = { A01_n1: ['A01'], A02: ['A02_n3', 'A02_2'], A02_n1: ['A02_n3', 'A02_2'], A02_n4: ['A02_n3', 'A02_2'], A02_n2: ['A05_n1', 'A05_3'], A05: ['A05_n1', 'A05_3'], A05_2: ['A05_n1', 'A05_3'], A03_3: ['A03_2'] };
function portrait(P) {
  if (P._inheritedFace && P._inheritedFace.sex === P.sex && P._inheritedFace.lookStage === faceStage(lookAge(P))) return P._inheritedFace.id;
  const reborn = (P.traits || []).filter(t => /환골탈태|반로환동/.test(t.n)).length;
  const age = lookAge(P);
  const ow = P.origin ? P.origin.wealth || 0 : 1;
  // 어른의 옷차림: 천 냥이 넘으면 비단옷, 그 아래는 평민 옷. 누더기는 가난한 집 출신이 돈도 없을 때만 입는다
  // (평민 집 출신이 잠깐 빈털터리가 됐다고 거지 옷을 입지 않게 한다)
  // 의원 집, 목수 집 아이가 찢어진 옷에 깨진 그릇을 들고 부모 곁에 서 있던 것(2026-12-31). 가난해도 부모와 집이 있으면 여느 아이의 옷을 입는다
  const kept = age < 16 && ow === 0 && P.house && !P.house.split && !P.captivity && !(P.lot && /노비|거지|개방|양고당/.test(P.lot.k || '')) && (P.bonds || []).some(n => n.alive !== false && !n.apart && !n.missing && (n.rels || []).some(x => /^(아버지|어머니)$/.test(x)));
  const wb = age < 16 ? (ow === 0 && !kept ? 0 : ow <= 2 ? 1 : 2) : (P.wealth >= 1000 ? 2 : P.wealth >= 30 || ow >= 1 ? 1 : 0);
  P._wb = wb;
  // 마지막으로 몸담은 세력(떠난 뒤 옷 그림을 이어 쓰려고). 엔진은 떳떳이 떠난 경우 옛 소속을 남기지 않는다
  if (P.member) P._exFac = P.member.fid;
  // 주인공 전용 그림은 같은 얼굴에 옷만 바뀌므로, 소속이 바뀌면 나이 단계 안에서도 옷을 갈아입는다
  const outfit = playerArt(age === P.age ? P : Object.assign(Object.create(P), { age }));
  // 피부 톤은 지금 사는 처지를 따라 바뀐다(밭일을 그만두고 글을 읽으면 차츰 희어진다)
  const tone = toneOf(P.career || (P.origin && P.origin.career), '', wb, P.seed);
  const key = `${faceStage(age)}|${reborn}|${outfit ? outfit.split('_').slice(3).join('_') : ''}|${tone}|${P.member ? P.member.fid : ''}|${P._face && propArt(P._face.id) && ((P.realm || 0) > 0 || P.member) ? 'np' : ''}${age >= 16 && age < NEWBIE && P.career && !P.member ? 'y' : ''}${window.V4 && age < 10 ? 'c' : ''}`; /* 찜기 든 얼굴로 무공을 시작하면 다시 고른다 */
  if (!P._face || P._face.key !== key || !compatibleArt(P._face.id, age, P.sex)) {
    // 문파 무복을 입던 어른이 문파를 나오면 같은 얼굴에 옷 색만 바꾼다(경국지색과 같은 규칙). 문파를 옮겨도 얼굴은 그대로 두고 새 문파 색을 칠한다
    const old = P._face && age >= 16 && P._face.reborn === reborn && /^K_sect/.test(P._face.id) && compatibleArt(P._face.id, age, P.sex) ? P._face.id : null, mf = P.member && L.facDef(P.member.fid);
    const worn = old && !outfit && (mf ? KID_SECT(mf) && facWear(mf, old) && facPaint(mf, old) : !P.career && !P.force && P.flags && P.flags.ronin && old.replace(/~[^+]*/, '~' + EX_JEONG_PAL[(P.seed || 0) % EX_JEONG_PAL.length]));
    const kid = age < 16 && mf && facKid({ name: 'P#' + P.seed, sex: P.sex, age, fid: mf.id }, null);
    let id = worn || kid || variant(rawPortrait(age === P.age ? P : Object.assign(Object.create(P), { age })), P.seed, age, tone);
    if (window.V4 && age < 10 && !worn && !kid) { const b = id.split('~')[0]; if (LOUD_KID[b]) { const l = LOUD_KID[b], v = l[(P.seed || 0) % l.length]; id = id.replace(b, v); } }
    if (mf && !kid) id = noHue(id);
    // 키 색으로 그린 NPC 그림을 주인공이 쓸 때도 칠한다: 문파 무복(K_sect)은 문파 색, 직업·승복 그림(pal)은 사람마다 고른 색(안 칠하면 파랑·초록 키 색이 그대로 보인다)
    if (worn || kid) { /* 이미 칠했다 */ }
    else if (mf && !/^P_/.test(id) && (KID_SECT(mf) || mf.id === 'shaolin')) id = facPaint(mf, id);
    else if (!/^P_/.test(id)) id = keyPal(id, P.seed, P._wb);
    // 돈 없는 어른 주인공이 평민 옷을 입으면 옷에 때를 얹는다(얼굴은 그대로)
    if (P._wb === 0 && age >= 16 && /^P_[mf]\d_\d_civ/.test(id)) id = id.includes('~') ? id + '+d' : id + '~d';
    P._face = { key, id, reborn };
  }
  return P._face.id;
}
// 상대의 얼굴(사건·갈림길). 이름난 사람이면 그 사람 그림, 아니면 소속·역할·성별·나이로 고른다
// 정파 문파 직위(엔진 배분: 삼대제자 ~20, 이대제자 20~35, 일대제자 35~50, 그 위 당주·장로·태상장로·장문인)
const ksectTier = (role, age) => /장문|(?<!소)가주|교주|(?<!부)방주|맹주|궁주|곡주|문주/.test(role) ? 'hd' : /태상/.test(role) ? 'ts' : /장로|원로|호법/.test(role) ? 'el'
  : /당주|각주|단주|총관|원주|대주|향주|부방주|소가주/.test(role) ? 'dg' : age < 16 || /어린 제자|사손/.test(role) ? 'k' : /일대제자|대사형|대사저|교두|사범/.test(role) ? 'g1'
  : /이대제자/.test(role) ? 'g2' : /삼대제자/.test(role) ? 'g3' : age < 21 ? 'g3' : age < 35 ? 'g2' : age < 55 ? 'g1' : age < 75 ? 'el' : 'ts';
// 엔진이 소속을 붙이지 않은 같은 문파 사람(같은 소속의 동료·동문·사형·수련을 맡은 윗사람)은 주인공의 소속으로 본다.
// 전에는 소속 없는 사람으로 쳐서 문파 동료 대부분이 청년 평민 그림(A14)으로 나왔다
// 사문의 장로·사범·교두처럼 플레이어 문파 사람이 분명한 역할도 소속을 받는다(강론하는 장로가 표두 그림으로 나오던 문제)
// 「서당 동문」은 마을 글방 동무다. 문파 사람으로 쳐서 서당 동문이 내 문파 무복(K_sect)을 입고 나왔다(2026-12-09)
// 세력 집안에 난 사람
const BORN_ROLE = /직계|방계|자제|소공자|외동딸|외동아들|집사$/;
const ofFac = (f, role) => BORN_ROLE.test(role || '') || String(role || '').startsWith(f.n + '의 ') || String(role || '').startsWith(f.n + ' '); // 「기련파의 규수」처럼 세력 이름이 앞에 붙은 사람도 그 세력 사람이다
const PEER_ROLE = /같은 소속|같은 항렬|(?<!서당 )동문|수련을 맡은 윗사람|^동료$|사형|사저|(?<!함께 자란 )사제|사매|사숙|사백|강론하는 장로|폐관 중인 장로|계율당 장로|사문의 장로|^문파 장로$|^장로$|반 교두|제자 반의 아이|같은 반/;
// 역할 이름 끝이 성별을 말하면 그쪽을 따른다(주막 아주머니가 젊은 사내 그림으로 나오던 문제)
const ROLE_F = /(아주머니|아낙|할머니|노파|할미|처녀|아가씨|누이|누나|언니|어머니|과부|기녀|기생|비구니|여인|부인|며느리|규수|낭자|여협|아내|모친|이모|고모|숙모|하녀|시녀|딸|첩|무녀|찬모|어멈|안주인|여주인|여자|외동딸)$/, ROLE_M = /(아버지|아비|할아버지|영감|총각|아들|사내|오라비|오라버니|도령|도련님|공자|장정)$/;
// 「장물아비」는 장물 거간을 이르는 말이지 아비가 아니다(여자 장물아비가 사내 그림으로 나오던 문제)
const roleSex = n => { const r = ((n && n.role) || '').replace(/장물아비$/, '장물꾼'); return ROLE_F.test(r) && n.sex !== 'f' ? Object.assign({}, n, { sex: 'f' }) : ROLE_M.test(r) && n.sex === 'f' ? Object.assign({}, n, { sex: 'm' }) : n; };
// 도가 문파 제자 곁의 진인·도장은 소속이 비어 있으면 같은 산 사람으로 본다(2026-12-14 사용자: 화산 장면에 태극 도포의 무당 사람이 나왔다)
const TAO_ELDER = /(진인|도장|도사)$/;
// 소속 칸은 비었는데 역할이 「사천당가의 고수」처럼 세력 이름과 자리를 말하면 그 세력 사람이다(하인·소작인 같은 말은 빼고)
// 「소림사의 보초」 「숭산파의 추격대」처럼 자리 이름이 목록에 없어도 세력 이름으로 시작하면 그 세력 사람이다. 원수·손님·하인은 빼고
const ROLE_OUT = /원수|손님|하인|하녀|머슴|소작|부엌|숙수|마부|나무꾼|의원|상인|장수|추격을|쫓기는|포로|인질|어부|촌장|아내|아비|어미|어머니|아버지|아들|딸/;
// 「화산 도사」「무당 장로」처럼 끝 글자(파·사·교)를 뗀 이름도 그 문파 사람이다. 소속을 못 읽어 화산 도사가 부적 든 노란 옷 술사로 나왔다(2026-12-28 사용자)
const SECT_FOLK = /^\S+?(?:의)? .*(?:도사|도인|도장|진인|장로|제자|검수|고수|장문인|스님|무승|사형|사제|사저|사매)$/;
const headFid = role => { const r = String(role || ''); if (ROLE_OUT.test(r)) return null; const f = FACTIONS.find(x => x.n.length >= 2 && (r.startsWith(x.n + '의 ') || r.startsWith(x.n + ' '))) || (SECT_FOLK.test(r) ? FACTIONS.find(x => /^[가-힣]{2,}[파사교]$/.test(x.n) && x.lad === 'sect' && (r.startsWith(x.n.slice(0, -1) + '의 ') || r.startsWith(x.n.slice(0, -1) + ' '))) : null); return f ? f.id : null; };
const roleFid = role => { const h = headFid(role); if (h) return h; return roleFid0(role); };
const roleFid0 = role => { const m = /^(\S+?)의 .*(?:고수|제자|무사|무인|검객|도객|장로|원로|당주|각주|단주|대주|향주|총관|호법|가주|장문인|방주|문주|공자|소저|규수|후계자|사형|사제|사저|사매|교두)$/.exec(role || ''), f = m && FACTIONS.find(x => x.n === m[1]); return f ? f.id : null; };
const withFid = (n, P) => { if (n && !n.fid && !n.disguise) { const r = roleFid(n.role) || (n.org && !n.family && (FACTIONS.find(x => x.n === n.org) || {}).id); if (r) return Object.assign({}, n, { fid: r }); } if (!n || n.fid || !P || !P.member || !P.member.fid) return n; const f = L.facDef(P.member.fid); return PEER_ROLE.test(n.role || '') || (f && f.rel === '도' && (TAO_ELDER.test(n.role || '') || TAO_ELDER.test(n.name || ''))) ? Object.assign({}, n, { fid: P.member.fid }) : n; };
// 문파 NPC 키 색 무복(K_sect_…)은 얼굴·머리·피부를 고른 뒤 맨 앞에 그 문파 색 팔레트를 붙인다(SECT_PAL, 없으면 흰 옷에 남색)
// 키 색으로 그린 직업 그림(PORTRAIT_META.pal: civ 평민 옷, monk 승복)은 사람마다 옷 색을 골라 칠한다. 같은 그림이 여러 색으로 나온다
const KEY_PALS = { civ: ['c_hemp', 'c_brown', 'c_indigo', 'c_slate', 'c_olive', 'c_rust', 'c_teal', 'e_civ', 'e_poor'], monk: ['m_grey', 'm_ochre', 'm_brown'] };
// 형편이 가난하지 않은 사람(wb 1 이상)에게는 누더기 색(e_poor)을 칠하지 않는다. 넉넉한 집 어머니가 해진 옷 색으로 나오던 문제(2026-12-09)
const keyPal = (v, salt, wb) => {
  const [b, rest] = String(v).split('~'), g0 = window.PORTRAIT_META && PORTRAIT_META[b] && KEY_PALS[PORTRAIT_META[b].pal];
  if (!g0) return v;
  const g = wb >= 1 ? g0.filter(p => p !== 'e_poor') : g0;
  const keep = (rest ? rest.split('+') : []).filter(t => !/^(v[123]|t[12])$/.test(t));
  return b + '~' + [g[hashStr(String(salt) + '|pal') % g.length], ...keep].join('+');
};
// ---------- 그림 맞추기(2026-12-04): 나이·성별·부류가 맞는 그림만 쓴다 ----------
// 그림마다 부류(PORTRAIT_META.cls: civ 평민, farm·smith·inn… 생업, sect 정파 문파, monk 승려, tao 도가, black 흑도, demon 마교, gov 관부 …)와
// 형편(wb)·우두머리(lead)·원로(elder)·표정(mood)이 있다(tools/assets/gen_portrait_meta.js). 사람은 역할 이름·소속·경지·직업·성정으로 어느 부류가
// 얼마나 맞는지 점수를 받는다. 역할 규칙(npcFace0)이 고른 그림은 맞기만 하면 덤을 받아 거의 그대로 남고, 안 맞으면 점수가 가장 높은 그림으로
// 바꾼다. 맞는 그림이 하나도 없으면 그림을 붙이지 않는다(나이·옷이 틀린 그림보다 없는 편이 낫다)
const FAC_CLS = f => !f ? null : KID_SECT(f) ? (f.rel === '불' ? 'monk' : 'sect') : f.id === 'merchants' ? 'merchant' : f.id === 'smithunion' ? 'smith' : f.lad === 'info' ? 'shady' : f.lad === 'clan' ? 'clan' : f.lad === 'demon' || f.cat === '사교' ? 'demon'
  : f.lad === 'shadow' || f.lad === 'assassin' ? 'shadow' : f.lad === 'bandit' || f.cat === '흑도' ? 'black' : f.lad === 'guard' ? 'gov'
  : f.lad === 'escort' ? 'escort' : f.lad === 'league' ? 'mart' : f.lad === 'beggar' ? 'beggar' : f.cat === '새외' ? 'foreign'
  : MED_FAC.has(f.id) ? 'med' : f.rel === '불' ? 'monk' : 'sect';
// 역할 이름 → 부류 점수. 여러 줄이 맞으면 부류마다 큰 점수를 쓴다. civ:1은 '맞는 생업 그림이 없으면 평민 차림'이라는 뜻
const ROLE_CLS = [
  [/스님|노승|고승|무승|탁발|비구니|승려|선사|방장|주지|행각승|산사|불문|사찰|노스님|^승$|행자/, { monk: 30 }],
  [/(?<!전)도사|도인|(?<!마)도관|도장|진인|도고|선고/, { tao: 30, sect: 8 }],
  [/개방|걸개|거지 왕초/, { beggar: 30 }],
  [/마교|혈교|교단|전도사|마도관|사교|천마|교주|마두|배교|마인|교도(?! 마을| 가족)|형당의|^교의 |성화각|혈영대|귀영궁/, { demon: 30 }],
  // 소속 칸이 빈 새외 사람. 전에는 새외 그림 열네 장이 한 번도 안 나오고 서역 고수가 중원 무인 옷을 입었다(2026-12-24)
  [/서역|천축|새외|포달랍|라마|달단|몽골|초원|오아시스|색목|파사(?!국 상)/, { foreign: 36 }],
  [/행려승|행각승|탁발승|떠돌이 중|비구(?!니)|(?<!잡)화상(?!을|이 |에)|노승|사미/, { monk: 30 }], // 행각승이 주판 든 상인 그림으로 나왔다(원장 L-A448)
  [/흑의인|검은 옷의|얼굴을 가린/, { shadow: 26 }],
  [/(흑수|철혈|해사|철갑|혈수|흑사|혈살)방|귀도문|오독문|만사곡|무뢰배|모병꾼|행동대장/, { black: 26 }],
  [/자객|살수|암살|복면|살문|추살|첩자|밀정|암영/, { shadow: 30, black: 10 }],
  [/흑도|산적|녹림|수적|수로채|마적|왈패|졸개|두목|채주|산채|방회|인신매매|흉적|현상범|수배|사도련|사파|흑점|해적|(?<!복)수하|패거리|요녀|요부|합환/, { black: 25, shady: 10, mart: 3 }],
  [/장물|도박장|고리대금|거간|하오문|정보원|소매치기|도둑|빚쟁이|노름|밀수/, { shady: 25, civ: 2 }],
  // 포졸·관병·나졸이 빠져 있어 관문을 지키는 포졸이 평민·낭인 그림으로 나왔다(2026-12-09)
  [/포쾌|포두|포교|포졸|관병|나졸|관군|백호|천호|군 장수|^장수$|장군|병사|군졸|지현|(?<!하오문 )지부(?!장)|현령|원님|관리|탐관|금의위|아전|관원|태감|환관|내관|어사|사또|순검|옥졸|군관|관아/, { gov: 30 }],
  // 문관 차림(관복·사모): 궁중 여관과 관아의 글 다루는 관리
  [/상궁|궁녀|나인|여관$|궁중|귀비|후궁|비빈/, { court: 30 }],
  [/아전|관원|호방|형방|이방|관리$/, { court: 28 }],
  [/대신들|조정의|(?<!터줏)대감$|학관|시관|순라|친병|관부|서리|관문 세리|옥리|지휘첨사|관아의 나리/, { gov: 28 }],
  [/표사|표두|표국|국주|호위/, { escort: 30, mart: 10 }],
  // 「권세가」는 세도가(권력 있는 집)이지 무림 세가가 아니다(권세가의 하인이 세가 무사 옷으로 나오던 문제)
  [/(?<!권)세가|가주|가문|총관/, { clan: 25, mart: 8 }],
  [/장로|장문|문파|사형|사제|사매|사저|사숙|사백|(?<!서당 )동문|제자|교두|사범|당주|각주|분타|항렬|사문|태상|문도|입문|무림맹/, { sect: 20, mart: 12 }],
  // 「문주」(작은 문하의 우두머리)가 빠져 있어 늙은 문주가 마을 노인 그림(A26·E07)으로 나왔다(2026-12-09)
  [/무사|무인|검객|고수|낭인|협객|맞수|후기지수|기인|관주|무관|강호|무림|동도|여협|검수|도객|참가자|(?<!석)수장|문주|문하|^원로$|천하제일인|비급을 품은|궁주/, { mart: 25 }],
  // 세력·무리의 우두머리는 무인이다. 이 줄이 없어 「이웃 세력 우두머리」「부하 우두머리」가 마을 노인·평민 그림으로 나왔다.
  // 흑도(25)보다 낮게 두어 왈패·산적 우두머리는 흑도 차림 그대로
  [/우두머리|세력/, { mart: 18 }],
  [/방주/, { black: 15, beggar: 15, mart: 12 }],
  [/부호|유지|대인|지주|귀한|도련님|공자|아가씨|규수|부잣집|귀족|마님|자제/, { civ: 15 }],
  [/농부|농사|소작|머슴|일꾼|촌부|아낙|물 긷는/, { farm: 25, civ: 6 }],
  [/어부|사공|뱃사|선주|뗏목|어촌|갯마을/, { fish: 25, civ: 6 }],
  [/사냥꾼|엽사|포수/, { hunt: 25, civ: 2 }],
  [/약초|약방|약재/, { herb: 25, med: 12, merchant: 8, civ: 2 }],
  [/약재상|약재 상인|약장수/, { merchant: 26, herb: 15 }],
  [/대장장이|대장간|야장/, { smith: 25, civ: 2 }],
  [/상인|행수|객주|상단|장궤|거상|골동품|포목|비단|전주|장사|점원|목재상|전장|[가-힣]장수$|(?:소금|종이|털가죽|신발|양탄자|삿갓|옷감|그릇) 장수$/, { merchant: 25, civ: 4 }],
  [/골목대장|건달|불량배/, { shady: 25, civ: 4 }],
  [/주막|객잔|숙수|점소이|주모|술집/, { inn: 25, civ: 2 }],
  [/장인|목수|도공|직공|석공|칠장|공방/, { craft: 25, civ: 2 }],
  [/기녀|기생|악사|무희|예인|가객|기루/, { artist: 30 }],
  [/광대|꼭두쇠|곡예|극단(?!파)|재주꾼/, { troupe: 30, artist: 14 }],
  [/두령/, { black: 25 }], [/교관|향주/, { mart: 22 }],
  [/찻집/, { inn: 22, civ: 4 }], [/행상|노새 장수|고물상|책방|대서방/, { merchant: 22, civ: 4 }], [/쟁자수/, { escort: 28 }], [/목공|풀무꾼/, { craft: 22, civ: 4 }], [/금객|가객/, { artist: 26 }], [/연단사/, { tao: 24 }],
  [/풍수|지관|점쟁이|무당(?![파산]| \S*제자)|박수|신어미|무녀|술사|방사/, { geo: 25, civ: 2 }],
  [/훈장|서생|선비|수재|서당|유생|문사|학사|글방/, { scholar: 25, civ: 4 }],
  [/의원|의녀|의생|침술|(?<![가-힣])산파|약왕|신의|의술/, { med: 30, herb: 8 }], // 「화산파」 안의 「산파」를 산파로 읽어 화산 사람이 의원 옷을 입던 것(2026-12-15 QA)
  [/사자$|집사|청지기|심부름|하인|시종|가솔|전령/, { steward: 25, civ: 6 }],
  [/이야기꾼|만담|설서/, { story: 30 }],
  [/촌장|이장|중매|마을 어른/, { village: 30, civ: 4 }],
  [/나무꾼|짐꾼|짐을 진|소작인 늙은이|묘지기|품팔이/, { porter: 25, civ: 6 }],
  [/거지|걸인|구걸|동냥/, { civ: 20, beggar: 18 }], [/굶주린|난민|유랑민/, { civ: 20 }],
  // ---- 2026-12-26: 역할 이름 전부(천오백여 가지)를 놓고 어느 줄에도 안 걸리던 오백 가지를 채웠다. 줄이 없으면 평민으로 보아 「정파의 큰 어른」이 괭이를, 「장경각 지기」가 장난감을 들고 나왔다
  [/^상관$|세리|낭관|소기$|진무$|모병관|토벌대장|토벌 장수|병졸|회자수|파발|첨사|순찰사/, { gov: 28 }],
  [/부단주|단주|대주$|척후|보초|당번|추격대|추격자|보복대장|단원$|순찰|조장|칼잡이|도전자|연승자|쫓아온|쫓는 자|해친 자|원수$|칼 찬|대련|동기$|함께 배우는|옆 단|우리 쪽|의형|용병|지휘관|적장|보낸 장정|패잔|친위|큰 어른|사부$|스승|따르던 이|단의 막내|맏형|윗자리 형님|방의 형님|위에서 온|후계$|삼협의|사검의|비무|수련을 맡은|아버지와 칼을|호걸|의병|소궁주|칼을 놓은|칼을 알아본|패의 (?:사내|여인)|^같은 패$|옛 편|교대하러|내 앞을 막는|병기|토벌/, { mart: 24 }],
  [/집법|호법|형당|계율|파문당한/, { sect: 18, mart: 20 }],
  [/직계|방계|종친|당숙|본가의/, { clan: 22, civ: 8 }],
  [/장경각|경전고|서고|시인|(?<!장)문인|책사|모사$|서원|장부꾼|장부잡이|서기$|묵객|글 받아/, { scholar: 24, civ: 3 }],
  [/가마 속|귀부인|세도가|토호|장원의|댁의|혼담|혼주|정혼|안주인|귀공자|선단 주인|처가/, { civ: 16 }],
  [/필방|가게|점포|전당포|옹기점|쌀집|품 주인|상회|도매상|중개인|객상|거래처|저울|삿갓|콩밭 주인|옆 판의 주인|술도가|경매/, { merchant: 24, civ: 5 }],
  [/국숫집 주인|국밥집 주인|떡집|두부집|두부 장수|주걱|부엌|어멈|만두|술상/, { inn: 26, civ: 6 }],
  [/외팔이 낫꾼|보호비|덩치|앞잡이|거친 사내|뒤를 밟는|문패 돌리는|수금꾼|소식 파는|소문 파는|빚지고|죄를|죄수|곰보|끌려온/, { shady: 20, black: 18, civ: 8 }],
  [/도적|강도$/, { black: 26 }],
  [/창고지기|곳간지기/, { merchant: 24, scholar: 8 }], // 장부와 열쇠를 맡은 사람이지 짐꾼이 아니다(2026-12-31 플레이 피드백)
  [/수레|마부|낙타|몰이|인부|잡역|지게|들것|우물 파는|산지기|무덤지기|집지기|문지기|불목하니|짐 지는|짐을 지는|마당 쓰는|심부름꾼|종지기/, { porter: 24, civ: 8 }],
  [/이발장이|염색|직조|대목$|명장$|석수|재봉|침모/, { craft: 24, civ: 5 }],
  [/심마니/, { herb: 26 }], [/침구사|접골|독의|독공/, { med: 28 }], [/장구잡이|줄 타/, { troupe: 26, artist: 14 }],
  [/^사절$|하녀|시동|충복|살림 맡은|밥을 (?:날라|놓는)/, { steward: 22, civ: 8 }],
  [/신도$|교인$|입교/, { demon: 14, civ: 16 }], [/제사장/, { geo: 26 }],
];
// 역할 이름에 두 가지 일이 함께 들었을 때 사람이 실제로 하는 일. 「기루의 문지기」는 예인이 아니라 주먹이고, 「의원을 찾는 손님」은 의원이 아니다
const ROLE_FIX = [
  [/의승$/, { monk: 36, foreign: 36 }], // 붙잡힌 포달랍궁 의승이 쌍칼 든 서역 무희로 나왔다(2026-12-28)
  [/수령$/, { gov: 30 }], // 고을 수령이 약초 바구니를 메고 나왔다(2026-12-28)
  [/단방 도사|가짜 도사|퇴마/, { geo: 30, tao: 10 }],
  [/^심부름꾼$/, { steward: 28, civ: 8 }],
  [/(?:산적|도적)이 된/, { black: 30 }],
  [/서리$|아전$|세리$/, { scholar: 30, gov: 14, civ: 6 }], // 흉배 달린 고관 옷을 입고 나왔다(2026-12-26)
  [/동자승|사미승/, { monk: 30 }], [/^교위$|역졸|관선 수군/, { gov: 30 }], [/셈꾼/, { merchant: 28 }],
  [/의 (?:옛 )?원수$|쫓아온 자$|해친 자$|쫓는 자$|칼 찬|칼을 알아본/, { mart: 25 }], // 「사공정의 옛 원수」가 뱃사공으로 나왔다
  [/^약방 주인$/, { med: 26, merchant: 24 }], // 가게를 보는 사람이 약초 바구니와 낫을 들고 나왔다(2026-12-26)
  [/대장장이$/, { smith: 30, civ: 2 }], [/마부$/, { porter: 26, civ: 6 }], [/객잔 점원/, { inn: 28, civ: 4 }],
  [/상단의 주인|큰돈을 들고/, { merchant: 28 }], [/시회의 주인/, { scholar: 28 }], [/서당의 맞수/, { scholar: 24, civ: 8 }], [/피란민의|부두 아이들/, { civ: 20 }], [/악단/, { artist: 28 }], [/객잔의 협객|자격전/, { mart: 28 }],
  [/기루의? ?(?:문지기|칼잡이)|노름방의? ?(?:문지기|칼잡이)/, { black: 30, mart: 10 }],
  [/기방 주인|기방 행수|기루 (?:주인|행수)|포주|루주/, { artist: 30, shady: 20 }],
  [/나무꾼/, { porter: 30, civ: 4 }], [/소금 짐|쟁자수/, { porter: 26, escort: 12, civ: 4 }],
  [/밤배의 선주|배 주인|선주$/, { merchant: 24, fish: 14 }],
  [/지관$/, { geo: 30 }], [/나무하는/, { civ: 20 }],
  [/하오문의/, { shady: 30, merchant: 12 }],
  [/표두의 (?:아들|딸)/, { mart: 18, civ: 12 }],
  [/토벌 장수|조정의 장수/, { gov: 30 }],
  [/촌장/, { village: 30, civ: 4 }],
  [/(?:손님|단골|벗|지인|동무|환자|증인|친척|이웃)$/, { civ: 15 }],
];
// 하는 일이 장사·부엌·들일인 사람은 세력에 이름이 걸려 있어도 그 일을 하는 차림이다(「주막 주인」이 도복을 입고 나왔다)
const TRADE_ROLE = /주인$|숙수|점소이|행상|대장장이|농부|어부|사공|나무꾼|하인|하녀|어멈|머슴|마부|짐꾼/;
// 사람이 아닌 상대에게는 사람 그림을 붙이지 않는다
const BEAST_ROLE = /영물$|이무기$|맹수$|^호랑이$/;
const MARTIAL_CLS = new Set(['sect', 'monk', 'tao', 'beggar', 'demon', 'shadow', 'black', 'gov', 'escort', 'clan', 'mart', 'foreign', 'court']);
const CAREER_CLS = { farm: 'farm', fisher: 'fish', hunter: 'hunt', herb: 'herb', smith: 'smith', merchant: 'merchant', cook: 'inn', craft: 'craft', artist: 'artist', troupe: 'troupe', geomancer: 'geo', scholar: 'scholar', military: 'gov', eunuch: 'gov', doctor: 'med', thief: 'shady' };
// 소두목·부두목·부채주와 당주·분타주는 우두머리가 아니라 간부다(2026-12-09). 우두머리 그림이 아니라 간부 그림(OFFICER_ROLE)을 받는다
const BOSS_ROLE = /장문|(?<!소)가주|(?<!부)교주|(?<!부)방주|수장|포주|기루 주인|기방 주인|행수|(?<!부)맹주|(?<![소부])두목|(?<!부)채주|우두머리|수령|(?<!부)국주|문주|관주|촌장|궁주|곡주|대두목|주지|방장/;
const ELDER_PIC_ROLE = /장로|원로|태상|노승|은거|노고수|사부/;
// 간부(우두머리 아래 중간 직위). 간부 그림(meta.officer)은 이 역할에 덤을 받고, 졸개·제자 역할에는 쓰지 않는다(2026-12-09: 당주·호법·두목·천호가 모두 '고수' 그림 한 칸으로 뭉치던 문제)
const OFFICER_ROLE = /부방주|부교주|부맹주|부국주|소가주|당주|각주|호법|단주|향주|분타주|두목|부채주|천호|백호|당두|표두|대주|조장|총관|습격대장|사자$|밀사|지휘/;
const LOW_PIC_ROLE = /제자|졸개|조원|교도|입문|견습|말단|심부름|지망생|수하|교두|사범|무사$|^(사문의 |같은 항렬 )?(사형|사저|사제|사매|동문|동료)$/; // 사형·사저 같은 동문은 당주 옷(간부 그림)을 입지 않는다(2026-12-09 플레이 QA: 서른 살 사형이 당주 그림) // 교두·사범: 갑옷 장수(C08) 같은 간부 그림이 세가 무사 교두로 나오던 문제(2026-12-09)
const TEMPER_MOOD = { 다정하다: 'warm', 쾌활하다: 'warm', '의리가 있다': 'warm', 무뚝뚝하다: 'cold', 차갑다: 'cold', '고집이 세다': 'proud', '허영심이 있다': 'proud', 당차다: 'proud', '욕심이 많다': 'sly', 짓궂다: 'sly', '수줍음이 많다': 'shy', '속이 깊다': 'calm' };
// 부모 성정(G.PARENT_TEMPER)처럼 문장으로 된 성정도 읽는다
const moodOf = t => !t ? null : TEMPER_MOOD[t] || (/웃음|정이 많|다정|쾌활|나선다/.test(t) ? 'warm' : /말수가 적|무뚝뚝|차갑|화를/.test(t) ? 'cold' : /고집|허영|당차/.test(t) ? 'proud' : /셈이 밝|욕심|짓궂/.test(t) ? 'sly' : /겁이|수줍/.test(t) ? 'shy' : /부지런|신중|깊/.test(t) ? 'calm' : null);
// 「속가 제자의 아비」「장로의 아들」처럼 다른 사람의 가족이면 앞쪽(소속·자리)은 그 사람 것이 아니다. 「형제자매」의 '제자', 「제자 지망생」은 문파 사람이 아니다
const KIN_END = /(아비|어미|아버지|어머니|아들|딸|손자|손녀|아내|남편|동생|자제|조카|며느리|사위|식솔|가족)$/;
const roleCore = r => { r = String(r || '').replace(/형제자매/g, '형제').replace(/제자 ?지망생|입문 지망생/g, '지망생'); return r.includes('의 ') && KIN_END.test(r) ? r.split('의 ').pop() : r; };
// 역할이 콕 집는 그림: 맞으면 덤을 준다
const PREF_PIC = [[/숙수|국밥/, ['Z_inn_3']], [/빙궁|^궁주/, ['Z_foreign_1']], [/루주|(?:기루|기방) (?:주인|행수)|포주/, ['G08', 'Z_shady_8']], [/포졸|포쾌|옥졸|나졸/, ['C19', 'C19f', 'E06', 'E06_n1', 'E06_n2']], [/관주/, ['D07']], [/탐관|지현|현령|원님/, ['C21', 'C21_s2', 'C21f', 'A21', 'N12']], [/포두|포교/, ['E06', 'E06_s3']], [/백호|천호|군 장수|^장수$|장군|군관/, ['B24', 'B24_s2', 'B24_s4', 'B25', 'N08', 'N11', 'Z_gov_21', 'Z_gov_25', 'C29_n3']],
  [/라마|포달랍|천축/, ['M21', 'M09', 'C26m_n1', 'C26m_n3']], [/초원|달단|몽골/, ['C25', 'C25f']], [/서역|파사|색목|오아시스/, ['C26', 'C26m', 'C26m_s4', 'M12']],
  [/은거/, ['D03', 'D04', 'Z_civ_23', 'Z_civ_24']], [/이장|촌장/, ['E01', 'E01_s3', 'E03_n1', 'Z_village', 'Z_village_5b', 'Z_village_6']], [/유배|몰락|망한|양반/, ['E01_n1']], [/원로/, ['Z_village_6']], [/도공|옹기|가마터/, ['Z_craft_5']], [/집사|청지기|사자$/, ['D14', 'D14_s2', 'C05_s2']], [/중매/, ['E03']], [/하오문/, ['E05']], [/흑점|장물|도박장|고리대금|거간/, ['D12']], [/장터|채소|나물/, ['G11']], [/금의위/, ['C20', 'C20f']], [/마님|안주인/, ['G03', 'G04']]];
function npcClasses(n, P, age) {
  const w = {}, put = (c, v) => { w[c] = Math.max(w[c] || 0, v); };
  // 정체를 숨긴 사람은 소속만 감춘다. 이름표가 「길에서 만난 무인」이면 소속 표시 없는 무인 차림이고(전에는 주판 든 장사꾼·낚시꾼 그림이었다, 2026-12-24), 그 밖에는 평민 차림
  if (n.disguise) return /무인|무사|검객|낭인|협객|고수/.test(n.role || '') ? { mart: 25 } : { civ: 20 };
  // 복면을 쓴 사람은 소속이 무엇이든 복면 차림이다(정체가 그림으로 드러나지 않게)
  if (/복면/.test(n.role || '')) return { shadow: 40, black: 10 };
  const role = roleCore(n.role);
  const fix = ROLE_FIX.find(([re]) => re.test(role));
  if (fix) for (const c in fix[1]) put(c, fix[1][c]);
  else for (const [re, cs] of ROLE_CLS) if (re.test(role)) for (const c in cs) put(c, cs[c]);
  if (w.clan && w.civ) w.civ = 5; // 「명문 세가의 공자」는 부호의 아들이 아니라 세가 사람이다
  const martialRole = Object.keys(w).some(c => MARTIAL_CLS.has(c));
  const f = n.fid && L.facDef(n.fid), own = f && ((LADDERS[f.lad] || []).some(x => x === role || x.split(/[\/·]/).includes(role)) || KID_SECT(f) && ofFac(f, n.role) || f.lad === 'sect' && !n.family && n.org === f.n && !/하인|머슴|일꾼|부엌|숙수|소작|마부|수레|청지기|의원|상인|행수|임자|손님|노비|시종|품꾼/.test(role)), fc = (!n.family || n.kinFac) && f && !(n.family && n.sex === 'f' && FAC_CLS(f) === 'gov') /* 금의위 집 어머니가 갑주와 관복을 입고 나왔다 */ && (own || PEER_ROLE.test(role) || martialRole || n.realm >= 1 && !TRADE_ROLE.test(role)) ? FAC_CLS(f) : null; // own: 그 세력 직위 이름 그대로인 사람(세가 직계 자제·방계·가솔, 방파 방도)은 무공을 익히기 전이라도 세력 사람이다
  // 소속이 있으면 소속의 부류가 먼저다: 소림 사형은 정파 무복(sect)이 아니라 승복, 흑도 사형은 흑도 차림
  if (fc) { for (const c of MARTIAL_CLS) if (c !== fc && w[c]) w[c] = c === 'mart' && !['monk', 'tao', 'gov', 'med', 'foreign', 'demon'].includes(fc) ? Math.min(w[c], 8) : 0; put(fc, 40); if (OWN_ART[f.id] && f.rel !== '불') put('foreign', 40); if (f.id === 'shaolin' && n.sex === 'f') put('sect', 36); /* 절의 여자는 머리 기른 속가제자가 섞인다 */ if (KID_SECT(f)) { put('sect', f.rel !== '불' ? 30 : n.sex === 'f' ? 39 : 34); /* 비구니 그림은 나이마다 한 장이라 절의 여자는 머리 기른 속가제자와 섞는다 */ put('mart', 12); if (f.lad === 'gang') put('black', 38); if (MED_FAC.has(f.id)) put('med', 42); }
    // 절에 딸린 집안의 공자·규수와 속가제자는 머리 기른 속가 사람이다. 삭발한 승려 그림이 나왔다
    if (f.rel === '불' && /공자|규수|자제|도령|아가씨|소저|속가/.test(n.role || '')) { w.monk = 0; put(KID_SECT(f) ? 'sect' : 'mart', 40); }
    if (['shady', 'merchant', 'smith'].includes(fc)) { put('merchant', 14); if (fc !== 'smith') put('inn', 12); put('civ', 10); w.mart = 0; }
    if (fc === 'black' && age < 16) put('shady', 20); } // 산채와 수채의 아이는 거리 아이 차림이 어울린다
  // 하오문·상단 사람은 저잣거리 차림이지 무림맹 여협 차림이 아니다
  // 가족은 집안 생업 차림을 하되 관복·기녀·광대·도둑 차림은 입지 않는다(군관 집 어머니가 궁중 여관 옷으로 나오지 않게)
  // 역할 이름이 이미 무인·승려·관원이라 말하거나 귀한 집 사람이면 출신 집의 생업은 보지 않는다(「담을 넘던 제자」가 괭이를, 「연회에서 본 귀공자」가 술 쟁반을 들고 나왔다)
  if (n.career && CAREER_CLS[n.career] && !martialRole && (n.family || personWb(n, P) !== 2) && !(n.family && ['gov', 'artist', 'troupe', 'shady'].includes(CAREER_CLS[n.career]))) put(CAREER_CLS[n.career], 20);
  // 무인 부류가 하나도 없으면 맞는 생업 그림이 없을 때 평민 차림을 쓴다. 가족은 무공이 있어도 집에서는 평민 차림일 수 있다
  if (!Object.keys(w).some(c => MARTIAL_CLS.has(c) && w[c] > 0) && Object.values(w).some(v => v > 0)) put('civ', 6);
  if (n.family) put('civ', 10);
  if (!Object.values(w).some(v => v > 0)) {
    // 역할 이름이 아무것도 말하지 않는 사람(형제자매·동무·옛 정인 …): 무공이 깊으면 무인 차림, 아니면 평민
    if (n.realm >= 2 && !n.family) { put('mart', 15); put('civ', 8); } else { put('civ', 15); if (n.realm >= 1) put('mart', 6); }
  }
  if (age < 16) put('civ', 5);
  if (!n.disguise && w.civ >= Math.max(...Object.values(w)) && personWb(n, P) !== 2) PLAIN_FOLK.add(w);
  return w;
}
// 하는 일이 정해지지 않은 여느 마을 사람(npcClasses가 돌려준 무게표)과, 그 사람에게 함께 쓰는 수수한 생업 차림. 중년 평민 사내 그림이 주판 든 A20 한 장뿐이라
// 아버지·외삼촌·옛 동무가 모두 그 얼굴로 나왔다(생 135번에 601번, 2026-12-24)
const PLAIN_FOLK = new WeakSet();
// 2026-12-26 눈으로 다시 가름: 붓·주판·열쇠 꾸러미·약통을 든 그림(선비 B22, 장사꾼 C18·B12, 집사 D14_n4, 서리 E03_n1, 의녀 B28)은 빼고, 손에 든 것이 살림살이거나 없는 그림만 남겼다
const PLAIN_PIC = new Set('Z_civ_23 Z_civ_24 Z_village_1 Z_village_2 Z_village_3 Z_village_5b Z_farm_1 Z_farm_2 Z_farm_3 Z_farm_4 Z_farm_5 Z_farm_6 Z_farm_7 Z_farm_8 Z_porter_1 Z_porter_2 Z_craft_1 Z_craft_3 Z_craft_4 A23_n2 A23_n3 A23_n4 A23_n5 A23_n6 A26_n3 A26_n4 A26_n5 E01_n4 E01_n5 E01_n6 E04_n5 E04_n6 B07 B07_s2 C28_2 C28_3 D14_n3 A23_n1 N02 E01_s3 E01_n1 E01_n3 E01 E01_n2 B13_n8 G12 G11 B02_n3 B02_s4 B01_s2 E02_s2 B01 E02_n2 B02_s2 B02_n1 B02_n2 B02_n4 E02_n1 B01_s4'.split(' '));
// 하는 일이 뻔히 보이는 물건을 든 평민 그림: 그 일을 하는 사람에게만 제값을 주고 나머지에게는 뒤로 민다. off가 큰 음식 그림은 아예 쓰지 않는다
const JOB_PIC = [
  { ids: 'A08_2 A08_2_s2 A23 A29_n1', re: /객잔|주막|숙수|점소이|주루|술집|주모|국밥|찻집|어멈|만두|요리|하녀|부엌/, car: /cook/, home: true, off: 99 },
  { ids: 'A07_3 A08_n1 A08_n1_s2 A13_n1 E07', re: /어부|사공|뱃|나루|낚시|수채|어촌|부두/, car: /fisher/, off: 14 },
  { ids: 'A07 A10_2 A08_3_s2 Z_civ_31 Z_civ_45', re: /나무꾼|짐꾼|약초|산골|산길|땔감/, car: /hunter|herb|farm/, off: 14 },
  { ids: 'A11 A11_3 A28_n1 A28_n2 A28 A19', re: /농부|소작|채소|나물|약초|밭|촌/, car: /farm|herb/, off: 8 },
  { ids: 'A22 A22_n1 A10_3 A16 A11_n1', re: /빨래|하녀|염색|어멈|물지게|물 긷/, car: /farm/, home: true, off: 6 },
  { ids: 'G11 A29_n2', re: /채소|나물|장터|시장|아낙|촌|마을|이웃|동네|농/, car: /farm/, home: true, off: 6 },
  { ids: 'C10f_n4', re: /상인|행수|재정|장부|회계|총관|전주|셈|점주|주인/, car: /merchant/, off: 10 }, // 주판 든 교인
  { ids: 'C10_n5', re: /총관|장부|서기|창고|옥|지기|학사|책사|군사/, car: /merchant|scholar/, off: 10 }, // 장부와 열쇠 꾸러미
  { ids: 'D14_n3', re: /사냥|포수|궁수|활|호위|경비|파수/, car: /hunter|escort/, off: 12 }, // 화살통 멘 사내
  { ids: 'A14_n1 Z_civ_52 Z_civ_55', re: /짐꾼|길손|행상|나그네|떠돌|보부|마부|일꾼|품/, car: /merchant|escort/, off: 8 }, // 짐자루 멘 사내
  { ids: 'E02_s2', re: /나무꾼|짐꾼|장작|땔감|산골|머슴|일꾼/, car: /hunter|farm|herb/, off: 12 }, // 장작과 도끼
  // 2026-12-28 그림 육백예순 장을 역할과 하나씩 대조해 채운 것
  { ids: 'A29', re: /할머니|할미|할멈|노파|어머니|시어미|아낙|아내|과부|침모|바느질|마을|이웃|동네|고을|노인|노부인|단골/, car: /craft|farm/, off: 6 }, // 반짇고리
  { ids: 'G12 A11 B02_n3', re: /농|소작|채소|나물|장터|시장|아낙|촌|마을|이웃|동네|고을|밭|닭|어머니|부인|과부|아내|좌판|딸|누이|아이|동무|손님|사람|여인|벗|친척|정인|연인|배우자|형제자매|부모/, car: /farm|herb/, off: 6 },
  { ids: 'G20', re: /빨래|하녀|시녀|염색|물 긷|아낙|처녀|하인|이웃집 딸|소작 집 딸/, car: /farm/, off: 8 },
  { ids: 'C28 C28_n4', re: /표국|표사|표두|쟁자수|호위|표행|심부름/, car: /escort/, off: 8 }, // 표국 깃발과 등짐
  { ids: 'E04_n3', re: /소매치기|도둑|노름|골목|하오문|건달|빚|패거리/, car: /thief/, off: 99 }, // 동전 튕기는 소매치기
  { ids: 'A20 A26_n2', re: /상인|행수|객주|상단|가게|점원|장사|전주|거래|빚|(?<!는 |토벌 |관군 |수군 |의 )장수$/, car: /merchant/, off: 12 },
];
const JOB_OF = new Map(JOB_PIC.flatMap(j => j.ids.split(' ').map(id => [id, j])));
// 이 그림의 물건이 이 사람과 안 어울리는 정도(0이면 어울린다). 집안 여자와 동네 아낙은 국자·빨래를 들어도 자연스럽다. 열여섯 아래 아이의 낚싯대·나뭇짐은 놀이와 심부름이라 봐준다
const jobHit = (k, n) => { const j = JOB_OF.get(rootPic(artFile(k))); return !!j && (j.re.test(n.role || '') || j.car.test(n.career || '')); };
const jobOff = (k, n, age) => { const j = JOB_OF.get(rootPic(artFile(k))); if (!j || jobHit(k, n)) return 0;
  if (j.home && n.sex === 'f' && age >= 26 && (n.family || /모$|머니|아낙|어미|과부|할미|노파/.test(n.role || ''))) return 0; return age < 16 && j.off < 99 && (!n.fid || n.family) ? Math.min(j.home ? 1 : 3, j.off) : j.off; }; // 빨래는 어느 집 딸아이나 돕는다
// 관부 그림 가운데 붓을 쥔 벼슬아치 차림. 지현이 포두 옷을, 백호가 부채 든 문관 옷을 입지 않게 가른다
const CIVIL_GOV = new Set(['Z_gov_2', 'Z_gov_3', 'Z_gov_5', 'A21', 'B24_n3', 'B26', 'C19f_n1', 'C21', 'C21f', 'C21_s2', 'N12', 'Z_gov_13', 'Z_gov_14', 'Z_gov_18', 'Z_gov_22']);
const CIVIL_GOV_ROLE = /지현|현령|원님|탐관|나리|관리|관원|어사|대신|(?<!터줏)대감|사신|서리|아전|시관|학관|세리|지부|태감|환관|내관/, ARMS_GOV_ROLE = /장수|백호|천호|장군|군관|병사|병졸|군졸|포두|포졸|포쾌|포교|나졸|관병|옥졸|옥리|순라|교두|교관|군호|친병|소기|진무|지휘|토벌/;
// 고장 차림이 뚜렷한 새외 그림은 그 고장 사람에게만
// 창·활을 든 졸병 그림은 장수와 천호에게 주지 않는다
const SOLDIER_PIC = new Set(['B24_s2', 'B25', 'E06_n2', 'E06_n3', 'E06_n4', 'Z_gov_10', 'Z_gov_11', 'Z_gov_12', 'Z_gov_19']), GENERAL_ROLE = /(^|의 |토벌 |관군 |수군 )장수$|장군|천호|도독|지휘사/;
// 그 자리 사람에게만 어울리는 그림: 어깨를 드러낸 고운 장삼(G08)은 산채 여인이 아니라 기루 사람, 감정하는 노인(D12_n3)은 장물과 골동품을 보는 사람
const COURTESAN = [/기루|기녀|기생|기방|포주|무희|퇴기|교방/, null], ABACUS = [/총관|집사|청지기|마름|행수|상단|장부|서기|주인/, null];
const ONLY_PIC = {
  // 옛 인물의 그림 다섯 장. 이름을 떼고 차림에 맞는 사람에게만(2026-12-31 사용자)
  N06: [/탁발|떠돌이|행각승|천축|서역|고승|파계|고행/, 'tianzhu'], N10: [/개방|걸개|거지|은거|기인|노고수/, 'gaibang'], M06: [/방사|술사|주술|부적|사술|저주/, null], M08: [/여도사|도고|선고|관주|도관|법사|점쟁이|방사/, null], M13: [/은거|은퇴|전대|노고수|기인|이름을 감춘|칼을 놓은/, null],
  Z_monk_9: [/아미/, 'emei'], // 보라 승복에 검을 찬 아미파 무사(2026-12-31)
  // 관부의 아랫사람(2026-12-30). 손에 든 것과 옷이 하는 일을 말하므로 그 일을 하는 사람에게만
  ...Object.fromEntries(['Z_gov_6', 'Z_gov_7', 'Z_gov_8'].map(k => [k, [/포졸|포쾌|포교|나졸|순라|순검|관아 사람|관아의 사람/, null]])),
  ...Object.fromEntries(['Z_gov_9', 'Z_gov_17'].map(k => [k, [/옥졸|옥리|옥지기|간수|옥을 지키/, null]])),
  ...Object.fromEntries(['Z_gov_10', 'Z_gov_12'].map(k => [k, [/군졸|병졸|병사|관병|관군|창병|노병|수졸|군호|수비/, null]])),
  Z_gov_11: [/수군|수병|조운/, null], Z_gov_13: [/서리|아전|서기|관아의 글/, null], Z_gov_14: [/세리|아전|서리/, null], Z_gov_15: [/역졸|파발|역참/, null],
  Z_gov_16: [/관비|하녀|여종|시녀|심부름/, null], Z_gov_18: [/지현|현령|원님|사또|수령/, null],
  Z_gov_19: [/군관|백호|소기|교관|교두|무관|수비/, null], Z_gov_20: [/금의위|교위|친병|천호부/, 'jinyiwei'],
  // 기녀 차림은 기루 사람에게만. 맹인 악사와 광대패 꼭두쇠가 술병 든 기녀로 나왔다(2026-12-28)
  ...Object.fromEntries('B18 B18_n2 G05 G06 G14 G14_s3 G15 G15_s3 G16 G23 G26 G27'.split(' ').map(k => [k, COURTESAN])),
  ...Object.fromEntries('C05_s2 C05_s3 D14_n5'.split(' ').map(k => [k, ABACUS])), // 주판과 장부를 찬 총관. 세가 공자와 가주에게 갔다
  B30_n1: [/하오문|정보|거간|객잔|주루|주막|찻집/, 'haomun'], // 찻쟁반 든 하오문 여인
  D14_n1: [/하인|하녀|시녀|시동|심부름|찻|객잔|주막|가솔|종$/, null], // 찻쟁반 든 계집아이가 맹의 전령으로 나왔다
  // 2026-12-31 사용자가 버린 그림에서 살린 것. 옷과 든 물건이 하는 일을 말하는 그림은 그 일을 하는 사람에게만
  ...Object.fromEntries([1, 2, 3, 4, 5, 6, 8, 9].map(i => ['Z_artist_' + i, [/기녀|기생|무희|교방|기루의 (?:여인|사람|아이)/, null]])),
  // 2026-12-31 두 번째로 살린 것
  Z_artist_7: [/기녀|기생|예인|악사|비파|교방|기루의/, null], Z_shady_8: [/루주|기루|기방|요녀|색공|미인계|포주|하오문/, 'haomun'], Z_black_21: [/방사|술사|주술|부적|사술|저주/, null], Z_craft_5: [/도공|옹기|가마|공방|찻집|다관|장인/, null],
  Z_inn_4: [/주모|객잔|주막|술집|주루|주인/, null], Z_fish_5: [/어부|어촌|갯마을|포구|나루|뱃|바닷가|섬|그물/, null], Z_civ_33: [/거지|걸인|구걸|동냥/, 'gaibang'], Z_monk_10: [/탁발|떠돌이|행각승|천축|서역|고승|파계|고행/, 'tianzhu'],
  Z_gov_22: [/지현|지부|태수|어사|대신|고관|순무|대감|탐관/, null], Z_gov_23: [/포두|포쾌|포졸|포교|순검|순라|옥졸/, null], Z_gov_24: [/금의위|교위|친병|천호부/, 'jinyiwei'], Z_gov_25: [/장수$|장군|천호|도독|지휘사|백호/, null], C29_n3: [/장수$|장군|천호|백호|군관|노장|교두/, null],
  Z_court_1: [/귀비|후궁|비빈|궁녀|상궁|나인|궁인|궁중/, null], Z_geo_1: [/무녀|신어미|무당(?![파산]| \S*제자)|만신/, null], Z_fish_4: [/어부|어촌|갯마을|포구|나루|뱃|해녀|바닷가|섬/, null],
  Z_inn_3: [/숙수|주막|객잔|찻집|국밥|국수|주모|찬모|어멈|부엌|할미|할멈|할머니|노파/, null], Z_foreign_1: [/빙궁.*궁주|^궁주/, 'bingung'], Z_civ_27: [/거지|걸인|구걸|동냥/, 'gaibang'], Z_shady_7: [/골목대장|왈패|불량|패거리|건달/, null], Z_tang_1: [/당가/, 'tang'],
  G08: [/루주|기루|기방|요녀|색공|미인계|포주|하오문/, 'haomun'], D12_n3: [/장물|전당|골동|감정|흑점|고리대금|거간/, 'heidian'] };
// 털옷 입은 산사람 차림은 산채와 마적에게만. 물길의 수적과 왜의 낭인에게는 안 맞는다
const HILL = [['nokrim', 'mazei'], /산적|녹림|산채|채주|마적|두목|산길|흑도/, true]; // 셋째 칸: 다른 세력 사람은 역할 이름이 맞아도 안 된다
const DONGYING = [['dongying', 'dongyingro'], /동영|왜구|왜인|사무라이/];
// 2026-12-30 마적(초원 말 도적)과 수적(강 도적) 차림. 저마다 제 땅 사람에게만
const RAIDER = ['mazei', /마적|초원|북방|달단|몽골|변방/], WATER = [['river', 'haisha'], /수적|수로|수채|해적|강패|뱃길/];
const LAND_PIC = { ...Object.fromEntries([6, 7, 8, 9, 10, 11, 12].map(i => ['Z_black_' + i, RAIDER])), ...Object.fromEntries([13, 14, 15, 16, 17, 18].map(i => ['Z_black_' + i, WATER])), Z_black_20: HILL, Z_black_23: HILL, C15_s4: HILL, Z_black_1: HILL, Z_black_2: HILL, Z_black_3: HILL, C15: HILL, C15f: HILL, C15_n1: HILL, C13f_s4: HILL, Z_dongying_1: DONGYING, Z_dongying_2: DONGYING, Z_dongying_3: DONGYING, Z_dongying_4: DONGYING, Z_dongying_5: DONGYING, Z_black_5: RAIDER, Z_black_4: WATER, C27: ['beast', /남만|묘강|야수/], C27f: ['beast', /남만|묘강|야수/], C26m_n4: ['beast', /남만|묘강|야수/], C25f_n2: ['bingung', /북해|빙궁/], M12: ['', /파사|색목/], M21: ['', /라마|포달랍/] };
// 고운 얼굴(meta.fair)은 생김새가 그만한 사람에게만 간다(2026-12-31 사용자: 평민 가운데 드물게 섞이게). 생김새 점수는 엔진과 같다(engine/relationships/looks.js)
const looksOf = (n, P) => L.LK ? L.LK.of(P, n) : 50;
const gradeOf = (n, P) => L.LK ? L.LK.grade(looksOf(n, P)) : 2, picG = k => PORTRAIT_META[k].g ?? 2; // 0 절색, 1 고움, 2 여느, 3 못생김
const fairOk = (k, n, P) => { const f = (PORTRAIT_META[k] || {}).fair; return !f || looksOf(n, P) >= f; };
// 부류가 둘인 그림: 역할이 뒤의 말에 맞으면 앞의 부류로도 본다(마을 늙은이가 은퇴한 고수로, 부잣집 딸이 세가 규수로)
const HERMIT = /은거|은퇴|전대|노고수|기인|이름을 감춘|칼을 놓은/, LADY = /규수|아가씨|소저|낭자|영애|따님/;
const picCls = (k, role, w) => { const c = PORTRAIT_META[k].cls, al = ALSO_PIC[rootPic(k)]; return al && al[1].test(role) && (w[al[0]] || 0) > (w[c] || 0) ? al[0] : c; };
const ALSO_PIC = { M06: ['geo', /방사|술사|주술|부적|사술|저주/], N10: ['mart', HERMIT], Z_black_21: ['geo', /방사|술사|주술|부적|사술|저주/], Z_civ_48: ['mart', HERMIT], Z_civ_44: ['clan', LADY], Z_civ_21: ['farm', /아낙|농|촌|소작/], Z_civ_22: ['farm', /아낙|농|촌|소작/], Z_civ_19: ['clan', LADY], Z_civ_20: ['clan', LADY], Z_civ_23: ['mart', HERMIT], Z_civ_24: ['mart', HERMIT] };
const landOk = (k0, n) => { const k = rootPic(k0), o = ONLY_PIC[k]; if (o && !o[0].test(n.role || '') && !(o[1] && n.fid === o[1])) return false; if (/의승$|라마/.test(n.role || '') && (PORTRAIT_META[k] || {}).cls === 'foreign' && !/^(M21|C26m_n1)$/.test(k)) return false; /* 새외 승려는 승려 차림만 */ const l = LAND_PIC[k]; return !l || onLand(l, n) || !(l[2] && n.fid) && l[1].test(n.role || ''); };
const onLand = (l, n) => !!n.fid && [].concat(l[0]).includes(n.fid);
// 맞는 그림이 다 나와서 남은 것이 남의 일감을 든 그림뿐이면, 나이가 가까운 수수한 평민 차림에서 사람마다 하나
// 앓는 사람·상을 당한 사람에게 일감 든 그림·웃는 그림은 쓰지 않는다(원장 L-A449)
const moodOk = (k, n) => { const tg = (PORTRAIT_META[k] || {}).tag || [], r = n.role || ''; if (/앓|병든|병자|환자|누운|죽어 가|기침|열병/.test(r) && (tg.includes('tool') || tg.includes('smile') || JOB_OF.has(rootPic(artFile(k))))) return false; if (/잃은|상주|과부|홀로 남|곡하/.test(r) && tg.includes('smile')) return false; return !tg.includes('baby'); };
const plainPic = (n, P) => { const age = npcAge(n, P), sex = n.sex === 'f' ? 'f' : 'm', l = [...PLAIN_PIC].filter(k => hasArt(k) && toolOk(k, n) && moodOk(k, n) && PORTRAIT_META[k].sex === sex && faceStage(PORTRAIT_META[k].age) === faceStage(age)); return l.length ? l[hashStr((n.name || n.role) + '|plain') % l.length] : null; };
// 도구가 먼저 눈에 드는 생업 그림. 하는 일을 모르는 사람에게는 마을 사람일 때만 쓴다(비무 상대가 톱을, 사부가 약초 바구니를 들고 나오던 것, 2026-12-25)
const TOOL_PIC = new Set('B07 B07_s2 B01 B01_s2 B01_s4 E02_s2 E02_n1 E02_n2 B02_n1 B02_s2 B02_n2 B02_s4 B02_n4'.split(' '));
const toolOk = (k, n) => !TOOL_PIC.has(rootPic(k)) || !/무당|방사|심부름|수령|이장/.test(n.role || '') && /이웃|동네|마을|고을|촌|농|장정|건넛집|옆집/.test(n.role || '');
// 흰 도복 차림이라 어느 자리에도 안 맞는 그림(2026-12-25 사용자)
const RETIRED = new Set(['B32_2', 'B32_3', 'C23f', 'C10f_n8']); // C10f_n8은 근육질 사내로 보인다 // C23f는 여자라 적혔지만 민머리의 근육질 사내로 보인다(2026-12-26)
// 호위·문지기·그림자 호위 전용 그림(art/roster_post.json, 2026-12-29 사용자: 자리 신설). 여느 사람의 후보에는 들어가지 않고 postPic만 고른다
// K_sect_hw·gt는 키 색 옷이라 문파·세가 색으로 칠한다. HW 상단 호위, GT_m1·m2 부잣집, GT_m3 기루·노름방, GT_m4 관아·성문, SH 그림자 호위
const POST_PIC = /^(K_sect_(hw|gt)[mf]|HW_|GT_|SH_)/;
const POST_PALS = ['c_slate', 'c_indigo', 'c_brown', 'c_teal'];
// 동영 사람은 나이가 조금 멀어도 제 고장 차림이 먼저다. 털옷 두른 산적 그림이 왜의 검객으로 나오던 것(2026-12-29)
function dongyingPic(n, P) {
  if (!['dongying', 'dongyingro'].includes(n.fid) || n.family || n.disguise) return null;
  const age = npcAge(n, P), sex = n.sex === 'f' ? 'f' : 'm', gap = k => Math.abs(PORTRAIT_META[k].age - age);
  const k = age >= 16 && Object.keys(window.PORTRAIT_META || {}).filter(x => /^Z_dongying_/.test(x) && hasArt(x) && PORTRAIT_META[x].sex === sex && gap(x) <= 25).sort((a, b) => gap(a) - gap(b))[0];
  return k || null;
}
function postPic(n, P) {
  const role = roleCore(n.role), age = npcAge(n, P), sex = n.sex === 'f' ? 'f' : 'm';
  if (n.family || n.disguise || age < 16) return null;
  const shade = /그림자 (?:호위|무사)|암위|은신 ?호위/.test(role), gate = /문지기|수문장|수문 무사/.test(role) && !/수문지기/.test(role), guard = /호위/.test(role) && !/집사/.test(role);
  if (!shade && !gate && !guard) return null;
  const f = n.fid && L.facDef(n.fid), keyed = !!f && KID_SECT(f) && f.rel !== '불';
  // 소림·개방·마교·관부처럼 전용 복장이 있는 세력은 제 옷을 입는다. 그림자 호위의 야행의만 어느 세력에서나 같다
  if (f && !keyed && !shade && !['merchants', 'escortunion'].includes(f.id)) return null;
  const want = shade ? /^SH_/ : gate ? (keyed ? /^K_sect_gt/ : /기루|기방|노름|도박|주루/.test(role) ? /^GT_m3(_s\d)?$/ : /관아|관사|성문|관문|현청|부청|수문/.test(role) ? /^GT_m4(_s\d)?$/ : /^GT_m[12](_s\d)?$/) : keyed ? /^K_sect_hw/ : /상단|표행|상행/.test(role) || f ? /^HW_(m1|f1|m3|m4)(_s\d)?$/ : /^(K_sect_hw|HW_m2)/;
  const gap = k => Math.abs(PORTRAIT_META[k].age - age), all = Object.keys(window.PORTRAIT_META || {}).filter(k => want.test(k) && hasArt(k) && PORTRAIT_META[k].sex === sex && gap(k) <= 18);
  const free = FIT_AVOID ? all.filter(k => !FIT_AVOID.has(k)) : all, l0 = free.length ? free : all, least = Math.min(...l0.map(gap)),
    // 나이가 비슷한 그림이 여럿이면 사람마다 하나로 정한다(그림을 더 넣어도 이미 뽑힌 사람의 그림은 거의 그대로)
    lot = k => { const h = hashStr((n.name || role) + '|post|' + k); return Math.imul(h ^ (h >>> 16), 0x45d9f3b) >>> 0; }, k = l0.filter(x => gap(x) <= Math.max(6, least + 3)).sort((a, b) => lot(b) - lot(a) || (a < b ? -1 : 1))[0];
  if (!k) return null;
  return !/^K_sect/.test(k) ? k : keyed ? facPaint(f, k) : k + '~' + POST_PALS[hashStr((n.name || role) + '|post') % POST_PALS.length];
}
const PIC_POOL = () => PIC_POOL.l && PIC_POOL.l.length ? PIC_POOL.l : (PIC_POOL.l = Object.keys(window.PORTRAIT_META || {}).filter(k => PORTRAIT_META[k].cls && !PORTRAIT_META[k].only && hasArt(k) && !RETIRED.has(k) && !POST_PIC.test(k)));
// 성별과 나이 단계로 나눈 묶음. 그림이 삼천 장을 넘어 사람마다 모두 훑으면 느리다. PIC_POOL.l이 바뀌면 다시 나눈다
const picPart = (sex, st) => { const l = PIC_POOL(); if (picPart.of !== l) { picPart.of = l; picPart.m = {}; for (const k of l) { const m = PORTRAIT_META[k], g = m.sex + faceStage(m.age); (picPart.m[g] || (picPart.m[g] = [])).push(k); } } return picPart.m[sex + st] || []; };
const fitCache = new Map();
// 생김새가 거의 같은 그림(meta.tw)은 한 장으로 친다. 한 생에서 이미 쓰는 그림의 쌍둥이까지 피한다
const withTwins = set => { const T = withTwins.t && withTwins.t.size ? withTwins.t : (withTwins.t = Object.keys(window.PORTRAIT_META || {}).reduce((t, k) => { const w = PORTRAIT_META[k].tw; if (w) t.set(w, [...(t.get(w) || [w]), k]); return t; }, new Map()));
  for (const k of [...set]) { const m = (window.PORTRAIT_META || {})[k]; for (const x of T.get(m && m.tw || k) || []) set.add(x); } return set; };
let FIT_AVOID = null, FIT_WIDE = 10; // FIT_WIDE: 다른 그림을 찾을 때 봐주는 점수 폭
// 이 사람이 전에 쓰던 그림(나이 단계가 바뀌어 다시 고를 때만). 맞는 그림 여럿 중 성장 그래프(art/face_graph.js)에서 그 얼굴과 가장 닮은 것을 고른다
let FIT_PREV = null;
const graphScore = (prev, k, age) => { const F9 = window.FACE_GRAPH, M9 = PORTRAIT_META, p9 = M9[prev] || {}, m = M9[k]; if (!F9 || !m) return 0; if (p9.line && p9.line === m.line) return 1; const g = F9[prev] || F9[p9.of]; if (!g) return 0;
  const find = (l, id) => { if (l) for (let i = 0; i < l.length; i += 2) if (l[i] === id) return l[i + 1]; return 0; };
  if (!m.of) return find(g[faceStage(age)] && g[faceStage(age)][m.cls], k);
  const o = M9[m.of]; let bs = 0; for (const st in g) bs = Math.max(bs, find(g[st][o.cls], m.of)); return bs * .95; }; // 나이별 벌은 원래 그림(of)의 줄로 닮은 정도를 읽는다
// 손에 먹을 것·쟁반·주전자를 든 그림(2026-12-16 사용자: 만두 든 놈이 싸움 상대로 계속 나온다). 무공을 하는 사람·싸움 상대에게는 쓰지 않는다. 같은 줄기(meta.line)의 성장판도 같은 물건을 든다
const PROP_LINE = new Set(['Z_inn_4', 'Z_craft_5', 'Z_inn_2', 'Z_civ_14', 'Z_shady_6', 'Z_shady_4', 'A08_2', 'A01', 'A03_3', 'K_sect_km_2', 'B13_n7', 'B13_n5', 'D14_n1', 'B30_n1', 'E05_n3', 'A29_n1', 'A23', 'A07_n1']);
// 옛 전설 인물 그림(N·M) 가운데 부류가 없는 것은 그 사람만의 얼굴이다. 부류를 붙인 것(tools/assets/gen_portrait_meta.js LEGEND_NPC)은 여느 그림처럼 고른다
const legendArt = id => /^[NM]\d/.test(id || '') && !((window.PORTRAIT_META || {})[artFile(id)] || {}).cls;
const propArt = k => { const m = window.PORTRAIT_META && PORTRAIT_META[artFile(k || '')]; return !!m && !(m.of && m.age < 10) && (PROP_LINE.has(m.line || '') || PROP_LINE.has(artFile(k).replace(/_s\d$/, ''))); };
let BOUT_PICK = false;
const FIGHT_ROLE = /골목대장|덩치|불량|싸움|무사|무인|제자|검객|도객|협객|도적|산적|마적|수적|건달|왈패|살수|자객|호위|표사|포쾌|포졸|관병|낭인|고수|장로|교관|교두|사형|사제|사저|사매|동문|채주|두목|졸개|패거리/;
const fightish = n => BOUT_PICK || (n.realm || 0) > 0 || !!n.fid || FIGHT_ROLE.test(n.role || '');
const WHISK = new Set(['K_sect_elm_2', 'K_sect_elm_4', 'K_sect_elf_2', 'K_sect_elf_3', 'K_sect_hdm_n2', 'K_sect_tsm', 'K_sect_tsm_2', 'K_sect_tsf', 'K_sect_tsf_2', 'K_sect_tsm_3', 'K_sect_tsf_3', 'K_sect_elm_6']);
// 전용 복장 세력에 그 나이·성별 그림이 없을 때: 우두머리 그림이라도 같은 복장이면 쓰고, 그것도 없으면 제 세력 그림 중 나이가 가장 가까운 것(개방 중년이 표두 옷을, 살문 노파가 바느질 할멈 옷을 입던 문제)
// 전용 복장을 따로 그린 세력의 아이(2026-12-26: 개방·소림·관부 아이가 말끔한 마을 옷이었다). 개방은 누더기, 소림과 관부는 그 옷 색을 칠한 아이 옷
const facKid = (n, P) => {
  const f = n.fid && !n.disguise && !n.family && L.facDef(n.fid), age = npcAge(n, P), sex = n.sex === 'f' ? 'f' : 'm';
  if (!f || age >= 16 || KID_SECT(f) || !(f.id === 'gaibang' || f.id === 'shaolin' || f.lad === 'guard')) return null;
  const young = age < 10, pal = f.id === 'gaibang' ? 'e_poor' : f.id === 'shaolin' ? 'f_ochre' : 'f_crimson';
  const list = f.id === 'gaibang' ? (young ? { m: ['A01', 'Z_civ_27', 'Z_civ_36'], f: ['A04', 'Z_civ_35', 'Z_civ_38'] } : { m: ['A07_n1', 'Z_civ_42', 'Z_civ_50'], f: ['A10', 'Z_civ_33'] })[sex]
    : young ? (f.id === 'shaolin' ? TEMPLE_TOT : SECT_TOT)[sex] : f.id === 'shaolin' && sex === 'm' ? ['F_shaolin_0m', 'F_shaolin_0m_n1', 'F_shaolin_0m_n2'] : PIC_POOL().filter(k => /^K_sect_/.test(k) && rootPic(k) !== 'K_sect_g2f_6' && PORTRAIT_META[k].sex === sex && PORTRAIT_META[k].age >= 10 && PORTRAIT_META[k].age < 17); // 이름으로만 고르면 늙은 때 그림(_s4)까지 섞인다
  const l = list.filter(k => hasArt(k)), free = l.filter(k => !(FIT_AVOID && FIT_AVOID.has(k))), pool = free.length ? free : l; if (!pool.length) return null;
  const hv = hashStr((n.name || n.role) + '|kid'), id = pool[((hv ^ (hv >>> 13)) >>> 0) % pool.length];
  return PORTRAIT_META[id].pal || /^K_sect/.test(id) ? id + '~' + pal : id;
};
function fitFace(n, P, cand) {
  const id = fitFace0(n, P, cand), f = n.fid && !n.disguise && L.facDef(n.fid), age = npcAge(n, P);
  if (!f || age < 16 || (n.family && !n.kinFac)) return id;
  const fc = FAC_CLS(f), w = npcClasses(n, P, age); if (!w[fc] || ['shady', 'merchant', 'smith', 'mart'].includes(fc)) return id;
  const ok = k => k && (KID_SECT(f) ? facWear(f, k) : PORTRAIT_META[artFile(k)] && (PORTRAIT_META[artFile(k)].cls === fc || f.id === 'shaolin' && n.sex === 'f' && /^K_sect/.test(k)));
  if (ok(id) || /복면/.test(n.role || '')) return id;
  const lead = fitFace0(n, P, null, true); if (ok(lead)) return lead;
  const gap = k => Math.abs(PORTRAIT_META[k].age - age) + (PORTRAIT_META[k].age > age ? 6 : 0); // 마흔여섯에게 예순 얼굴보다 서른둘 얼굴이 낫다
  const sex = n.sex === 'f' ? 'f' : 'm', near = PIC_POOL().filter(k => ok(k) && PORTRAIT_META[k].sex === sex && PORTRAIT_META[k].age >= 16 && (!/^F_/.test(k) || k.startsWith(`F_${f.id}_`))).sort((a, b) => gap(a) - gap(b) || (a < b ? -1 : 1));
  return near[0] || id;
}
function fitFace0(n, P, cand, leadOk) {
  const age = npcAge(n, P), sex = n.sex === 'f' ? 'f' : 'm', role = n.role || '';
  const wb = personWb(n, P), key = [n.name, role, age, sex, n.fid, n.realm, n.career, n.temper, n.family ? 1 : 0, n.disguise ? 1 : 0, wb, gradeOf(n, P), cand, FIT_PREV, BOUT_PICK ? 1 : 0, leadOk ? 1 : 0].join('|');
  if (!FIT_AVOID && fitCache.has(key)) return fitCache.get(key);
  const stA = sectKid(age, n.fid) ? 1 : faceStage(age);
  const w = npcClasses(n, P, age), boss = BOSS_ROLE.test(role), elder = ELDER_PIC_ROLE.test(role) || age >= 70;
  const mood = moodOf(n.temper), c0 = cand && artFile(cand), m0 = c0 && PORTRAIT_META[c0], maxW = Math.max(...Object.values(w)), core = roleCore(role);
  const pref = new Set(PREF_PIC.filter(([re]) => re.test(core)).flatMap(([, l]) => l));
  // 소속이 있고 무인으로 나온 사람(집안 식구·변장은 뺀다): 키 색 무복 세력은 facWear가 허락한 그림만
  const nf = n.fid && !n.disguise && !/복면/.test(role) && L.facDef(n.fid), worn = nf && !!w[FAC_CLS(nf)] && (!n.family || n.kinFac) ? nf : null, keyed = worn && KID_SECT(worn);
  // 열 살 아래 문파 아이는 제 나이 꼬마 그림 가운데서. 한 생에 아이가 많아 다 쓰였으면 아래에서 열 살 무렵 무복 그림을 고른다
  if (keyed && sectKid(age, n.fid)) {
    const hv = hashStr((n.name || role) + '|tot'), tot = [...((OWN_TOT[worn.id] || {})[sex] || []), ...(worn.rel === '불' ? TEMPLE_TOT : SECT_TOT)[sex]].filter(k => hasArt(k) && !(FIT_AVOID && FIT_AVOID.has(k)));
    if (tot.length) { const out = tot[((hv ^ (hv >>> 13)) >>> 0) % tot.length]; if (!FIT_AVOID) fitCache.set(key, out); return out; }
  }
  // 평민에게 함께 쓰는 생업 차림도 나이가 가까울 때만(스물여덟 사내에게 열일곱 얼굴이 가지 않게)
  const folk = !/거지|걸인|구걸|동냥/.test(role) && PLAIN_FOLK.has(w) || !/거지|걸인|구걸|동냥/.test(role) && w.civ > 0 && wb !== 2 && !n.disguise && !Object.keys(w).some(c => w[c] > 0 && MARTIAL_CLS.has(c) && w[c] > w.civ), ageNear = m => Math.abs(m.age - age) <= (age < 35 ? 7 : 16), base = m => w[m.cls] || 0;
  let best = -1, list = [];
  for (const k of picPart(sex, stA)) {
    const m1 = PORTRAIT_META[k], pc = picCls(k, role, w), m = pc !== m1.cls ? { ...m1, cls: pc } : m1;
    if (!fairOk(k, n, P)) continue;
    const rk = rootPic(k);
    if (!BOUT_PICK && (m.tag || []).includes('blade') && (m.cls === 'sect' || m.cls === 'mart')) continue; // 칼을 빼 든 그림은 싸우는 자리에서만 새로 고른다
    if (keyed && !facWear(worn, k)) continue;
    // 소림은 황토 승복 하나로 맞춘다. 색을 못 바꾸는 흰 장삼(N07)과 회색 승복(M17·C22)이 섞여 나왔다(2026-12-29)
    if (n.fid === 'shaolin' && !n.disguise && m.cls === 'monk' && !m.pal && !/^F_shaolin/.test(k) && !MONK_BAND.has(k)) continue;
    // 무림맹 수장 옷(C09)은 무림맹 사람에게만
    if (/^C09f?$/.test(rk) && n.fid !== 'league' && (n.fid || !/맹주|장문/.test(n.role || '') || /젊은/.test(n.role || ''))) continue;
    if (m.sex !== sex || faceStage(m.age) !== stA || !(w[m.cls] > 0 || folk && PLAIN_PIC.has(k) && toolOk(k, n) && ageNear(m))) continue;
    if (fightish(n) && propArt(k)) continue;
    if (!moodOk(k, n) && !legendArt(k)) continue; // 갓·아기 업은 그림, 앓는 사람에게 일감·웃음(원장 L-A448·L-A449·L-A459)
    const off = keyed ? 0 : jobOff(k, n, age); if (off >= 99 || !landOk(k, n)) continue;
    // 다른 세력 전용 그림(F_소속_…)은 그 소속 사람에게만
    // (소림 승복 F_shaolin은 다른 절의 승려에게도 쓴다. 승복은 절마다 크게 다르지 않다)
    const own = n.fid && (k.startsWith(`F_${n.fid}_`) || n.fid === 'gaibang' && /^Z_beggar_/.test(rk));
    if (/^F_/.test(k) && !own && m.cls !== 'monk' && !(/^F_gaibang_1[mf]_tmp1$/.test(k) && /거지|걸인|구걸|동냥/.test(n.role || ''))) continue; // 중년 거지는 누더기 그림이 이것뿐이다
    // 키 색 무복(K_sect_…)은 그 색을 가진 정파·도가 문파 사람에게만. 소속이 없거나 절·새외·사파 사람이 입으면 문파 색이 안 칠해져 가슴 표식이 흰 네모로 남는다
    if (/^K_sect/.test(k)) { const kf = n.fid && L.facDef(n.fid); if (!kf || !(KID_SECT(kf) || kf.id === 'shaolin' && m.sex === 'f')) continue;
      // 절 사람은 승복이 먼저다. 머리 기른 무복 차림은 속가제자라 당주·주지 자리에는 덤을 주지 않는다(아래 lay)
      if (kf.rel === '불' && m.lead && !leadOk) continue;
      // 불진 든 도인 차림은 도가 문파 사람에게(다른 문파는 태상장로일 때만)
      if (WHISK.has(rk) && kf.rel !== '도' && !/태상/.test(role)) continue; }
    // 태상장로 그림(흰머리에 젊은 얼굴의 신선형)은 태상장로에게만, 태상장로는 그 그림을 먼저(장로와 섞여 나오던 문제)
    const ts = /^K_sect_ts/.test(k), lay = keyed && worn.rel === '불' && /^K_sect/.test(k);
    if (ts && (!/태상/.test(role) || age < 66 || keyed && worn.rel === '불')) continue; // 여든 안팎의 얼굴이라 예순여섯부터
    // 같은 나이 단계 안에서도 그림의 나이가 멀수록 뒤로(열일곱에게 서른한 살 얼굴, 쉰여섯에게 여든 얼굴이 가던 문제, 2026-12-24)
    const far = Math.max(0, Math.abs(m.age - age) - (age < 16 ? 2 : age < 35 ? 4 : 6)), ks = /^K_sect/.test(k) && age >= 35 && age < 55; // 서른여섯 당주에게 쉰 넘은 당주 얼굴보다 또래 무복이 낫다
    const kid11 = age >= 13 && age < 16 && m.age <= 11 && m.cls === 'civ'; // 열다섯 소녀에게 당과를 든 꼬마 그림이 가던 것(2026-12-26)
    const plain = folk && PLAIN_PIC.has(k) && toolOk(k, n) && ageNear(m), job = !keyed && jobHit(k, n) && wb !== 2 && m.cls === 'civ' && age >= 13; // job: 제 일을 하는 사람(어부의 그물, 나무꾼의 도끼)
    let s = (job ? Math.max(base(m), age < 16 ? maxW : Math.min(maxW, 25)) /* 지게꾼의 소년 그림이 생기자 도끼 멘 산골 아이가 나무꾼 아이 자리에서 밀려났다(2026-12-31) */ : plain ? Math.max(base(m), w.civ) : base(m)) - off + (ts ? 40 : 0) - (stA === faceStage(age) ? Math.min(ks || kid11 ? 45 : 14, far * (ks ? 5 : kid11 ? 12 : age < 16 ? 2 : 1.2)) : 0);
    // 역할 규칙이 고른 그림은 그 부류가 이 사람에게 으뜸 부류일 때만 덤을 받는다(평민 덤으로 흑도·표사를 이기던 문제)
    // 같은 부류·같은 나이·같은 우두머리 여부의 그림(동무 그림)도 같은 덤을 받아 사람마다 고루 나온다(새로 들인 그림이 묻히지 않게)
    if (w[m.cls] >= maxW - 10 && m0 && m.cls === m0.cls && !m.lead === !m0.lead && faceStage(m.age) === faceStage(m0.age) && (m.wb == null || m0.wb == null || m.wb === m0.wb) && (m0.wb == null || m0.wb === wb)) s += 25;
    // 새 얼굴 그림(_n1, _n2)도 바탕 그림과 같은 덤(도박장 주인·촌장에 새 그림이 안 나오던 문제)
    if (pref.has(rk.replace(/_\d$/, '')) || pref.has(rk.replace(/_n\d+$/, ''))) s += 20;
    // 그 일을 하는 모습으로 그린 관부 아랫사람(열쇠 든 옥졸, 몽둥이 든 포졸)도 같은 덤. 없으면 옛 포졸 두 장이 자리를 다 차지했다(2026-12-30)
    else if (/^Z_gov_(6|7|9|17|18|20|22|23|24)$/.test(rk)) s += 20; else if (/^(Z_gov_(19|25)|C29_n3)$/.test(rk)) s += 15; else if (rk === 'Z_gov_16') s += 10;
    // 여느 마을 사람에게 함께 쓰는 생업 차림도 평민 그림과 같은 덤을 받는다. 하는 일이 정해진 사람은 빼고(소년 점소이가 왈패 아이 그림을 받았다, 2026-12-28)
    if (plain && m.cls !== 'civ' && m0 && m0.cls === 'civ' && w.civ >= maxW - 10 || job && m0 && m0.cls !== 'civ') s += 25;
    if (m.cls === 'civ' && m.wb !== 0 && m.age >= 16 && /거지|걸인|구걸|동냥/.test(core)) s -= 24; // 마흔 줄 거지가 새장 든 부자와 배부른 상인으로 나왔다
    if (m.cls === 'gov' && (CIVIL_GOV_ROLE.test(core) && !CIVIL_GOV.has(rk) || (ARMS_GOV_ROLE.test(core) || n.fid && !n.family && !CIVIL_GOV_ROLE.test(core)) && CIVIL_GOV.has(rk))) s -= 20; // 금의위의 「같은 패」가 붓 쥔 문관으로 나왔다
    if (SOLDIER_PIC.has(rk) && GENERAL_ROLE.test(core)) s -= 30;
    if (rk === 'Z_foreign_1' && !pref.has(rk)) s -= 40; else if (rk === 'Z_foreign_1' || (rk === 'G08' || rk === 'Z_shady_8') && pref.has(rk)) s += 40; else if (rk === 'Z_inn_3' && pref.has(rk)) s += 5; // 궁주와 루주 자리의 그림, 부엌과 계산대를 보는 할머니
    if (m.fair && w[m.cls] >= maxW - 10) s += 30; // 고운 사람은 고운 얼굴로
    if (own) s += 30;
    // 옷의 화려함과 세력의 크기: 자수 놓은 옷은 큰 문파와 세가, 민무늬 옷은 작은 문파가 먼저(2026-12-31 사용자)
    if (keyed && rk === 'K_sect_elm_5') s += (worn.size || 0) >= 600 || worn.lad === 'clan' ? -8 : 8; else if (keyed && rk === 'K_sect_g2f_5') s += worn.lad === 'clan' ? 4 : -4; else if (rk === 'K_sect_g2f_6') s += 6;
    if (n.fid && LAND_PIC[rk] && onLand(LAND_PIC[rk], n)) s += 25; // 야수궁·빙궁만의 옷
    // 우두머리 그림은 우두머리에게만(늙은 채주 그림이 강론하는 장로로 나오던 문제)
    if (m.lead && !boss && !leadOk) continue;
    // 우두머리 역할은 역할 규칙이 졸개 그림을 골랐어도 같은 부류의 우두머리 그림이 이긴다(후보 덤 25보다 크게). 15일 때 운림검관 문주가 중년 무인(C07) 그림으로 나왔다(2026-12-09)
    if (m.lead) s += 30;
    if (m.elder && elder) s += lay ? 0 : 10;
    // 원로 그림(장로 옷)은 원로가 아닌 늙은 제자에게는 뒤로(동점 폭 2보다 크게). 늙은 제자 그림이 없을 때만 나온다. 서각의 제자가 장로 그림(K_sect_elm_2)으로 47번 나왔다(2026-12-09)
    else if (m.elder) s -= 6;
    // 낮은 자리 사람에게 간부 그림은 뒤로만 민다. 같은 부류에 평 제자 그림이 없을 때(중년 여자 정파 제자)는 다른 부류 옷보다 간부 옷이 낫다(2026-12-15 QA: 화산 이대제자 여인이 떠돌이 무인 옷)
    if (rk === 'B26' && !/태감|환관|내관|내시/.test(role)) s -= 25; // 불진 든 환관 차림은 환관에게
    if (rk === 'M22' && !/전장|노병|참전|은거|낭인|떠돌|검객|여협/.test(role)) s -= 12; // 찢긴 갑옷 차림 노검객이 마흔 줄 여자 자리를 다 차지했다
    if (m.officer && LOW_PIC_ROLE.test(core) && !OFFICER_ROLE.test(core)) s -= 15;
    // 갇힌 사람·옥을 나와 쫓기는 사람에게 갑옷·간부 옷 그림은 쓰지 않는다(2026-12-26 QA: 「옥에 갇힌 무인」이 천호 갑옷 그림 C08로 나왔다)
    if ((m.officer || m.lead || m.elder) && /갇힌|옥에|옥을|풀려난|죄수|포로|도망/.test(core)) s -= 40;
    // 그림에 그려진 것(art/portrait_meta.js tag)과 사람의 처지를 견준다(원장 L-A448·L-A449·L-A459)
    { const tg = m.tag || [];
      if (/스님|행각승|비구|(?<!잡)화상|선사|대사$|노승|승려|사미/.test(core) && !tg.includes('shaved') && m.cls !== 'monk') s -= 35; // 중은 머리를 깎았다(행각승에 상투)
      if (m.cls === 'monk' && age < 16 && !tg.includes('shaved') && k !== 'Z_monk_9' && !/행자/.test(core)) s -= 25; // 머리 기른 절 아이는 아직 스님이 아니라 행자다
      if (tg.includes('shaved') && !/스님|행각승|비구|승|(?<!잡)화상|선사|대사|소림|아이|꼬마/.test(core) && m.age >= 16 && m.age < 60 /* 늙어 벗어진 머리는 중이 아니다 */ && m.cls !== 'monk') s -= 8;
      if (tg.includes('baby') && !/어미|어머니|아낙|누이|언니|과부|유모/.test(core)) s -= 35; // 한 사람 자리에 아기까지 둘이 그려진 그림
      if (/앓|병든|병자|환자|누운|죽어 가|기침|열병/.test(core)) { if (tg.includes('sick')) s += 20; if (tg.includes('tool') || JOB_OF.has(rootPic(artFile(k)))) s -= 45; if (tg.includes('smile')) s -= 30; } // 앓는 사람이 광주리를 들고 웃던 것
      if (/묶인|포박|끌려|잡혀 온|볼모/.test(core) && tg.includes('bound')) s += 15;
      if (/복면|가린|정체 모를|자객/.test(core) && tg.includes('mask')) s += 12;
      if (/잃은|상주|과부|홀로 남|곡하|울던|넋/.test(core) && tg.includes('smile')) s -= 20; // 식구를 잃은 밤에 웃는 얼굴
    }
    // 정파 키 색 무복은 직위가 옷의 마름새로 드러나므로 당주 그림을 먼저. 다른 세력의 간부 그림은 같은 부류 그림과 동점 폭 안에서 섞인다(한 장이 표두 전부를 차지하지 않게)
        if (m.officer && OFFICER_ROLE.test(core) && !lay) s += /^K_sect/.test(k) ? 15 : 2;
    // 그 부류에 우두머리 그림이 없으면 우두머리는 간부 그림을 먼저(중년 국주가 표사 그림으로 나오던 문제)
    else if (m.officer && boss && !lay) s += 5;
    // 형편 한 단계 차이(8)는 성격 덤(+1·-3)과 동점 폭(2)을 합친 것보다 커야 한다. 6일 때는 부잣집 아버지가 성격만 맞으면 평민 옷으로 나왔다
    if (m.wb != null && wb != null && !job) s -= 8 * Math.abs(m.wb - wb);
    if (wb === 2 && m.cls === 'civ' && m.wb != null && m.wb < 2 && RICH_ROLE.test(n.role || '')) s -= 24; // 쌀을 꿔 주는 토호가 손을 맞잡은 품팔이꾼 그림으로 나왔다(2026-12-31)
    // 성격이 맞는 그림의 덤은 동점 폭(2) 안: 맞는 그림 하나가 독식하거나, 표시 없는 그림만 남던 문제
    if (mood && m.mood) s += m.mood === mood ? 1 : (mood === 'warm' && m.mood === 'cold') || (mood === 'cold' && m.mood === 'warm') ? -3 : 0;
    if (off) s = nf ? .5 : Math.max(.5, s); // 뒤로 밀 뿐, 달리 맞는 그림이 없으면 쓴다. 세력 사람에게는 남의 일감을 맨 끝으로(상단 아이가 괭이를 메고 나왔다)
    if (s <= 0) continue;
    if (s > best) best = s;
    list.push([k, s]);
  }
  // 이 생에서 다른 사람이 이미 쓰는 그림(FIT_AVOID)은 맞는 그림이 남아 있으면 뺀다. 그때는 점수 폭을 10까지 넓혀 같은 부류의 다른 그림을 찾는다
  // 다른 사람이 쓰는 그림을 피해 넓게 찾을 때도 형편이 다른 그림(부잣집 아내에게 누더기 노파)은 넣지 않는다
  // 넓게 찾을 때 자리 그림(우두머리·원로·간부)을 졸개 그림으로 내리지 않는다. 장로 둘이 한 생에 나오면 둘째 장로가 일대제자 무복(K_sect_g1m)을 입었다(2026-12-09)
  const tier = k => { const m = PORTRAIT_META[k]; return m.lead ? 3 : m.elder ? 2 : m.officer ? 1 : 0; }, top = list.length ? Math.min(1, Math.max(...list.filter(x => x[1] === best).map(x => tier(x[0])))) : 0;
  const near = list.filter(x => x[1] >= best - 2).map(x => x[0]), free = FIT_AVOID && list.filter(x => x[1] >= best - FIT_WIDE && !FIT_AVOID.has(x[0]) && tier(x[0]) >= top && (PORTRAIT_META[x[0]].wb == null || PORTRAIT_META[x[0]].wb === wb)).map(x => x[0]);
  const all = list; list = (free && free.length && near.some(k => FIT_AVOID.has(k)) ? free : near).sort();
  // 얼굴 등급을 사람에게 맞춘다(2026-12-31). 같은 폭 안에 그 등급이 없으면 폭을 10까지 넓혀 찾고, 그래도 없으면 가장 가까운 등급. 더 고운 쪽보다 덜 고운 쪽을 먼저
  const kin = list;
  if (stA >= 2 && list.length) { const g = gradeOf(n, P), hit = l => l.filter(k => picG(k) === g), wide = all.filter(x => x[1] >= best - 10 && tier(x[0]) >= top && !(FIT_AVOID && FIT_AVOID.has(x[0])) && (PORTRAIT_META[x[0]].wb == null || PORTRAIT_META[x[0]].wb === wb)).map(x => x[0]).sort();
    const d = k => Math.abs(picG(k) - g) + (picG(k) < g ? .5 : 0), lo = Math.min(...list.map(d)); let to = [hit(list), hit(wide), list.filter(k => d(k) === lo)].find(l => l.length);
    // 그 등급의 그림이 한 장뿐이면 그 자리 사람이 모두 한 얼굴이 된다(젊은 기녀의 절반이 B18_n2였다). 이때만 바로 옆 등급까지 섞는다
    if (to.length === 1) to = [...new Set([...to, ...list.filter(k => Math.abs(picG(k) - picG(to[0])) <= 1)])].sort(); list = to; }
  // 역할 규칙이 고른 그림이 맞으면 그것(같은 그림의 얼굴 판 고르기는 variant가 한다)
  // FNV 해시의 낮은 비트는 이름 글자에 묶여 있어(아이 형편 %2와 같이 움직임) 섞은 뒤 고른다. 안 섞으면 동무 그림 일부가 전혀 안 나왔다
  const hv = hashStr((n.name || role) + '|fit'), hm = Math.imul(hv ^ (hv >>> 16), 0x45d9f3b) >>> 0;
  let pick = list.length ? list[((hm ^ (hm >>> 13)) >>> 0) % list.length] : null;
  // 나이 단계를 넘은 아는 사람: 맞는 그림 중 전 얼굴과 가장 닮은 것(그래프 점수 0.25 미만이면 닮은 것이 없다고 보고 평소대로)
  // 눈으로 보고 이어 둔 짝(점수 0.95)은 점수 폭을 7까지 넓혀 찾는다. 형편이 다르거나 자리가 낮은 그림은 넓혀도 넣지 않는다(2026-12-31)
  if (FIT_PREV) { let bs = 0.25; const hand = all.filter(x => x[1] >= best - 7 && tier(x[0]) >= top && graphScore(FIT_PREV, x[0], age) >= .9 && (PORTRAIT_META[x[0]].wb == null || PORTRAIT_META[x[0]].wb === wb)).map(x => x[0]); for (const k of new Set([...kin, ...hand])) { const sc = graphScore(FIT_PREV, k, age); if (sc > bs) { bs = sc; pick = k; } } }
  // 뽑힌 그림이 역할 규칙의 그림이면 그 규칙이 붙인 꼬리(옷 색 등)를 그대로 둔다
  // (꼬리를 살리는 것은 역할 규칙의 그림이 이 사람 나이에 맞을 때만. C28(14세)의 얼굴 판 C28_2(17세)가 뽑혔는데 C28을 돌려주어 열여섯 표사가 열네 살 그림으로 나왔다, 2026-12-09)
  const out = !pick ? null : !keyed && c0 && m0 && PORTRAIT_META[pick].cls === m0.cls && faceStage(m0.age) === faceStage(age) && pick.replace(/_\d$/, '') === c0.replace(/_\d$/, '') && !(fightish(n) && propArt(cand)) ? cand : pick; /* 싸움 상대에게 만두 찜기 든 그림(같은 얼굴의 다른 판)을 되돌려주지 않는다 */
  if (!FIT_AVOID) fitCache.set(key, out);
  return out;
}
// 때 묻은 옷: 하층민·산적·거지·갇힌 사람
const DIRT_ROLE = /거지|구걸|동냥|굶주린|난민|유랑민|산적|녹림|졸개|왈패|포로|갇힌|옥에|도망|머슴|노비|짐꾼|소작/;
const addDirt = (v, n) => !v || /~(e_poor|k_poor)/.test(v) || legendArt(v) || /^P_/.test(v) || !(DIRT_ROLE.test(n.role || '') || (!n.family && roleWb(n.role || '') === 0)) ? v : String(v).includes('~') ? v + '+d' : v + '~d';
// 한 사람은 한 생 동안 한 그림이다(2026-12-04). 사건 줄마다 엔진이 넘기는 상대가 이름·역할만 든 조각일 때가 있어(성별·나이·경지 없음)
// 줄마다 다른 그림이 나왔다. 이름으로 인연 목록의 온전한 사람을 찾아 빈 칸을 채우고, 한 번 고른 그림은 그 사람의 나이 단계·성별·변장이
// 바뀌기 전까지 다시 쓴다
const FACE_MEMO = new WeakMap();
// 이름·역할만 든 조각이면 같은 이름의 인연(온전한 사람)으로 빈 칸을 채운다
function npcResolve(n, P) {
  if (!n || !n.name || !P || (n.sex != null && n.age != null)) return n;
  // 같은 이름이 둘이면 역할까지 같은 사람을 먼저
  const bs = (P.bonds || []).filter(x => x && x.name === n.name && x !== n), b = bs.find(x => x.role === n.role) || bs[0];
  return b ? Object.assign({}, b, Object.fromEntries(Object.entries(n).filter(([, v]) => v != null))) : n;
}
// 나이별 그림이 있는 이름난 사람(주연의 성장판: id, id_s0 어린 시절, id_s1 후기지수, id_s3 중년, id_s4 노년)은 그림에 보이는 나이가 지금 나이와 가장 가까운 판을 쓴다
function namedStage(id, age) {
  const base = artFile(id), alts = [base, ...[0, 1, 2, 3, 4].map(k => `${base}_s${k}`)].filter(k => hasArt(k) && window.PORTRAIT_META && PORTRAIT_META[k]);
  if (alts.length < 2 || age == null) return id;
  return alts.sort((a, b) => Math.abs(PORTRAIT_META[a].age - age) - Math.abs(PORTRAIT_META[b].age - age))[0];
}
// 문서에 생김새가 적혀 있으나 제 그림이 없는 이름난 사람: 적힌 모습에 가장 가까운 그림을 붙박아 쓴다
const FACE_OF = { 사공량: 'C10_n3' }; // 마른 몸, 창백한 얼굴, 짧은 칼 두 자루
// 같은 사람의 그림이 한 나이에 여럿이면: 전에 들던 무기 그대로, 없으면 칼을 빼 들지 않은 것
const armOf = k => (/_s\d_([a-z]+)$/.exec(artFile(k)) || [])[1] || '', kinArm = (k, was) => (armOf(k) === armOf(was) ? 0 : 2) + (((PORTRAIT_META[artFile(k)] || {}).tag || []).includes('blade') ? 1 : 0);
function npcFace(n, P) {
  if (n && !n.face && FACE_OF[n.name] && n.fid === 'demon' && hasArt(FACE_OF[n.name])) return FACE_OF[n.name];
  // 사이드 스토리가 정해 준 얼굴(v2/engine/activities/side.js cast.face). 그림의 나이에서 열두 해 넘게 벌어지면 놓는다
  if (n && n.face && hasArt(artFile(n.face)) && Math.abs(((window.PORTRAIT_META || {})[artFile(n.face)] || {}).age - n.age) <= 12) { const f = n.fid && L.facDef(n.fid); const c = f ? facPaint(f, n.face) : n.face; return c.includes('~') ? c : keyPal(c, n.name || n.role || c, n.wb); } // 키 색 무복이면 그 세력 색을, 키 색 평상복이면 사람마다 다른 옷 색을 입힌다
  if (n && (n.beast || BEAST_ROLE.test(n.role || ''))) { return window.BEASTART ? BEASTART.pick(n.name) : null; } // 짐승에게 사람 얼굴을 빌려 주지 않는다. 제 그림(ui/beastart.js)이 있으면 그것을, 없으면 v4 지도 위의 그 짐승만 보인다
  if (!n || !n.name || !P || typeof P !== 'object') return npcFaceOnce(n, P);
  // 성장판이 있는 이름난 사람은 만날 때마다 지금 나이의 판(같은 나이 단계 안에서도 스무 살과 서른 살이 다르다)
  { const nm = (window.NAMED || []).find(x => (x.name === n.name || x.name === n.secular) && x.id); if (nm && hasArt(nm.id + '_s0')) return namedStage(nm.id, npcAge(npcResolve(n, P), P)); }
  let memo = FACE_MEMO.get(P) || (P.faceMemo instanceof Map ? P.faceMemo : null); if (!memo) memo = new Map(); FACE_MEMO.set(P, memo); P.faceMemo = memo; // 고른 얼굴을 P에 담아 이어하기 뒤에도 같은 얼굴이다(ui/resume.js가 Map째 담는다, 원장 L-A233)
  // 이미 본 사람의 조각이면 본 그림 그대로(같은 이름의 다른 인연으로 채우지 않는다)
  n = npcResolve(n, P);
  // 붙들고 있던 그림이 지금 소속의 옷이 아니면 다시 고르고, 옷은 맞는데 색만 전 소속 것이면 색만 바꾼다
  const nw = kinFid(withFid(roleSex(n), P), P), wf = nw && nw.fid && !nw.disguise && (!nw.family || nw.kinFac) && L.facDef(nw.fid), wornBy = wf && npcClasses(nw, P, npcAge(nw, P))[FAC_CLS(wf)] ? wf : null;
  { const h = memo.get(n.name); if (h && h.id && wornBy && KID_SECT(wornBy) && n.sex != null && facWear(wornBy, h.id)) { const c = facPaint(wornBy, h.id); if (c !== h.id) memo.set(n.name, { ...h, id: c }); } }
  const badWear = id => !!wornBy && !legendArt(id) && !/^P_|^V2_/.test(id || '') && (KID_SECT(wornBy) ? !facWear(wornBy, id) : /^K_sect/.test(id || ''));
  const m = memo.get(n.name), whole = n.sex != null, sex = roleSex(n).sex === 'f' ? 'f' : 'm', age = npcAge(n, P), st = faceStage(age), dis = !!n.disguise;
  if (m && m.dis === dis) {
    if (!whole || (!m.id && m.sex === sex && m.st === st)) return m.id;
    // 고른 그림이 지금의 나이·성별에도 맞으면 그대로 쓴다(조각으로 먼저 본 사람도 여기서 굳는다). 나이 단계가 바뀌었거나 처음 짐작한 나이가 틀렸으면 다시 고른다
    // 나이가 단계 경계를 막 넘었어도 그림에 보이는 나이와 열 해 안쪽이면 같은 얼굴을 그대로 쓴다(held). 한 번 붙든 그림은 그 단계가 끝날 때까지 놓지 않는다(단계 중간에 바뀌지 않게). 경계(16·35·55세)마다 다른 사람 얼굴로 바뀌던 역변을 줄인다(2026-12-09)
    // 붙들어도 그림 나이와 열다섯 해 넘게 벌어지면 놓는다(쉰넷 어머니가 서른한 살 얼굴 그대로던 것, 2026-12-24)
    const far15 = id => { const mm = window.PORTRAIT_META && PORTRAIT_META[artFile(id)]; return !!mm && age >= 16 && faceStage(mm.age) !== st && Math.abs(mm.age - age) > 15; };
    const near = id => { const mm = window.PORTRAIT_META && PORTRAIT_META[artFile(id)]; return mm && mm.sex === sex && Math.abs(mm.age - age) <= (age < 10 ? 5 : age < 16 ? 3 : 10) && (mm.age < 16) === (age < 16); };
    // 처지가 바뀌어 지금 부류와 동떨어진 그림(문파에 든 동무가 아직 평민 옷)은 붙들지 않고 다시 고른다(2026-12-15 QA: 화산 삼대제자가 평상복). 지금 으뜸 부류의 절반에 못 미치면 다시
    const mm0 = !legendArt(m.id) && !/^P_/.test(m.id || '') && window.PORTRAIT_META && PORTRAIT_META[artFile(m.id || '')], cw0 = mm0 && mm0.cls ? npcClasses(n, P, age) : null, top0 = cw0 && Object.keys(cw0).sort((a, b) => cw0[b] - cw0[a])[0], mf0 = whole && mm0 ? misfit(m.id, nw, P) : '', off = isSil(m.id) || whole && n.family && mm0 && mm0.wb === 2 && personWb(n, P) < 2 /* 이름만으로 먼저 고른 귀부인 그림을 네 냥 가진 집 어머니가 붙들고 있었다(2026-12-30) */ || mf0 && mf0 !== 'age' && (mf0 === 'wear' || mf0 === 'sex' || m.st !== st) || cw0 && !(n.family && !n.fid) && MARTIAL_CLS.has(top0) && !MARTIAL_CLS.has(mm0.cls) && (cw0[mm0.cls] || 0) * 2 < cw0[top0];
    if (m.id && !off && !badWear(m.id) && !(fightish(n) && propArt(m.id)) && (legendArt(m.id) || compatibleArt(artFile(m.id), age, sex) || near(m.id) || ((m.held || !m.weak) && m.st === st && m.sex === sex && !far15(m.id)))) { /* 온전한 사람으로 본 그림은 그 나이 단계 안에서는 그림의 나이 폭을 넘어도 붙든다(2026-12-15 검사: 서른여섯에 고른 얼굴이 쉰둘에 다른 사람으로) */ if (!compatibleArt(artFile(m.id), age, sex) && !legendArt(m.id)) { memo.set(n.name, { ...m, weak: false, sex, st, held: true }); return m.id; } if (m.weak || m.st !== st) memo.set(n.name, { ...m, weak: false, sex, st }); return m.id; }
  }
  // 나이 단계가 바뀐 사람은 전에 쓰던 그림의 다른 나이 판(B01_s2 → B01, C29 → C29_s4)이 있으면 그것으로 늙힌다. 다른 사람 얼굴로 바뀌지 않게(2026-12-08)
  const old = m && m.dis === dis && m.id && !isSil(m.id) && !legendArt(m.id) && artFile(m.id).replace(/_s\d(_[a-z]+)?$/, '');
  // 성장 줄기(meta.line, tools/assets/gen_portrait_meta.js): 이름이 달라도 같은 사람으로 그린 그림을 함께 본다
  const line = old && window.PORTRAIT_META && (PORTRAIT_META[artFile(m.id)] || {}).line, lineIds = line ? Object.keys(PORTRAIT_META).filter(k => PORTRAIT_META[k].line === line) : [];
  // 같은 사람의 여러 갈래(평민·문파 제자·왈패 …) 중 지금 직책·처지에 맞는 부류(npcClasses 무게가 큰 것)를 고른다. 맞는 갈래가 없으면 나이만 맞는 마디
  // 지금 처지에 안 맞는 부류의 성장판은 쓰지 않는다(평민 소년이 마교에 들었는데 평민 청년 그림으로 자라던 문제). 그때는 성장 그래프로 닮은 그림을 고른다
  const cw = old ? npcClasses(n, P, age) : {};
  const agedC = old ? [...new Set([old, ...[0, 1, 2, 3, 4].map(k => `${old}_s${k}`), ...lineIds])].filter(k => k !== artFile(m.id) && compatibleArt(k, age, sex) && !badWear(k) && !misfit(k, nw, P) && !(fightish(n) && propArt(k)) && (cw[PORTRAIT_META[artFile(k)].cls] || 0) * 2 >= Math.max(1, ...Object.values(cw))) : [];
  // 같은 생의 다른 사람이 이미 쓰는 성장판은 건너뛴다(어릴 때 같은 꼬마 그림을 받은 동문 여럿이 같은 청년 얼굴로 자라던 문제, 2026-12-09 플레이 QA)
  const takenA = withTwins(new Set([...memo].filter(([k, v]) => k !== n.name && v.id).map(([, v]) => artFile(v.id))));
  const aged = agedC.filter(k => !takenA.has(artFile(k))).sort((a, b) => (cw[PORTRAIT_META[artFile(b)].cls] || 0) - (cw[PORTRAIT_META[artFile(a)].cls] || 0) || kinArm(a, m.id) - kinArm(b, m.id))[0];
  let id = aged ? aged + (String(m.id).includes('~') ? '~' + String(m.id).split('~')[1] : '') : null;
  if (aged && wornBy && KID_SECT(wornBy)) id = facPaint(wornBy, id);
  if (!aged) { FIT_PREV = old ? artFile(m.id) : null; try { id = npcFaceOnce(n, P); } finally { FIT_PREV = null; } }
  // 한 생에서 이미 다른 사람이 쓰는 그림이면 다른 그림을 찾는다. 형제 둘, 손님 둘이 같은 얼굴로 나오던 문제(2026-12-08). 맞는 그림이 그것뿐이면 그대로
  const taken = new Set([...memo].filter(([k, v]) => k !== n.name && v.id && !isSil(v.id)).map(([, v]) => artFile(v.id))); if (P._face && P._face.id) taken.add(artFile(P._face.id)); withTwins(taken); /* 내 얼굴과 같은 그림도 피한다 */
  if (!aged && id && !legendArt(id) && !/^P_/.test(id) && taken.has(artFile(id))) {
    FIT_AVOID = taken;
    try {
      for (let k = 0; k <= 8 && taken.has(artFile(id)); k++) { const alt = npcFaceOnce(k ? Object.assign({}, n, { name: n.name + '#' + k }) : n, P); if (alt && !isSil(alt) && !taken.has(artFile(alt))) id = alt; }
    } finally { FIT_AVOID = null; }
  }
  // 맞는 그림이 바닥나 내 얼굴과 같은 그림만 남으면, 나이가 조금 멀어도 다른 얼굴을 쓴다(마주 선 둘이 같은 사람으로 보이지 않게)
  const mine = P._face && P._face.id && artFile(P._face.id);
  if (!aged && id && mine && artFile(id) === mine && !legendArt(id)) {
    FIT_AVOID = new Set([mine]); FIT_WIDE = 45;
    try { const alt = npcFaceOnce(n, P); if (alt && !isSil(alt) && artFile(alt) !== mine) id = alt; } finally { FIT_AVOID = null; FIT_WIDE = 10; }
  }
  memo.set(n.name, { id, sex, st, dis, weak: !whole });
  return id;
}
// 이 사람의 하는 일이 분명한데 그 나이 단계에 그 일의 그림이 없으면, 나이가 조금(열두 해 안) 먼 같은 일의 그림을 먼저 쓴다.
// 마흔넷 도사가 표사 옷을, 마흔 줄 대장장이가 빨래 바구니를 들고 나왔다(2026-12-26). 어른에게만, 우두머리 그림은 우두머리에게만
function nearJob(n, P, id) {
  const age = npcAge(n, P); if (age < 16 || n.family) return id;
  const w = npcClasses(n, P, age), top = Math.max(...Object.values(w)), m0 = id && PORTRAIT_META[artFile(id)], c0 = m0 && picCls(artFile(id), n.role || '', w);
  const pen = CIVIL_GOV_ROLE.test(n.role || '') && (w.gov || 0) === top; // 쉰다섯 넘은 지현이 갑옷 장수로 나왔다. 붓 쥔 관리 그림은 쉰둘까지뿐이다
  if (pen ? id && CIVIL_GOV.has(artFile(id)) : top < 20 || (w.civ || 0) === top || c0 && (w[c0] || 0) >= top - 14 || jobHit(id, n)) return id;
  const sex = n.sex === 'f' ? 'f' : 'm', boss = BOSS_ROLE.test(n.role || ''), gap = k => Math.abs(PORTRAIT_META[k].age - age), tk = FIT_AVOID || new Set();
  const l = PIC_POOL().filter(k => { const m = PORTRAIT_META[k]; return (w[m.cls] || 0) === top && m.sex === sex && m.age >= 16 && (pen ? gap(k) <= 25 && CIVIL_GOV.has(k) : gap(k) <= 12) && !/^(K_sect|F_)/.test(k) && (!m.lead || boss) && landOk(k, n) && !(fightish(n) && propArt(k)); }).sort((a, b) => tk.has(a) - tk.has(b) || gap(a) - gap(b) || (a < b ? -1 : 1));
  if (!l.length) return id;
  const near = l.filter(k => gap(k) <= gap(l[0]) + 2 && tk.has(k) === tk.has(l[0]));
  return near[hashStr((n.name || n.role) + '|job') % near.length];
}
// ---------- 맞는 그림이 없는 사람 ----------
// 남의 옷을 입혀 억지로 세우지 않고 검은 실루엣으로 둔다(2026-12-26 사용자). 어떤 그림이 모자라는지는 tools/audits/face_audit/need.js가 이 판정으로 센다
const isSil = id => /^SIL_/.test(id || '');
const silOf = (age, sex) => `SIL_${sex === 'f' ? 'f' : 'm'}${age < 16 ? 0 : age < 55 ? 1 : 2}`;
// 서로 바꿔 입어도 그 사람으로 보이는 차림
const NEAR_CLS = { mart: ['escort', 'clan'], escort: ['mart'], black: ['shady'], shady: ['black'], clan: ['mart'], shadow: [], gov: ['court'], court: ['gov'], herb: ['med'], village: ['civ'], story: ['scholar'], geo: ['tao'] };
// 어긋난 까닭: 'sex' 성별, 'age' 나이, 'prop' 남의 일감, 'wear' 소속 옷, 'cls' 부류. 맞으면 ''
function misfit(id, n, P) {
  if (!id || isSil(id) || legendArt(id) || /^P_|^V2_/.test(id)) return '';
  const k = artFile(id), m = PORTRAIT_META[k]; if (!m || !m.cls) return '';
  const age = npcAge(n, P), role = n.role || '', w = npcClasses(n, P, age), top = Math.max(...Object.values(w)), gap = m.age - age, also = picCls(k, role, w) !== m.cls;
  if (m.sex !== (n.sex === 'f' ? 'f' : 'm')) return 'sex';
  if (age < 16 ? Math.abs(gap) > (age < 10 ? 5 : 4) || m.age >= 18 : m.age < 16 ? age > 17 : age < 35 ? gap > 12 || gap < -14 : age < 55 ? gap > 15 || gap < -17 : gap < -20 && m.age < 60) return 'age'; // 예순 넘은 얼굴은 아흔에도 노인으로 보인다
  const f = n.fid && !n.disguise && !/복면/.test(role) && L.facDef(n.fid), worn = f && w[FAC_CLS(f)] && (!n.family || n.kinFac) ? f : null, kid = age < 16 && worn && facKid(n, P) === id;
  if (worn && KID_SECT(worn) && !facWear(worn, k) && !kid) return 'wear';
  if (kid || worn && KID_SECT(worn)) return '';
  if (jobOff(k, n, age) >= 6 || !toolOk(k, n) && !Object.keys(w).some(c => c === m.cls && w[c] >= 14) || fightish(n) && propArt(k)) return 'prop';
  if (!moodOk(k, n)) return 'prop'; // 갓, 업은 아기, 앓는 사람의 일감과 웃음
  if (!landOk(k, n)) return 'wear';
  if (also) return '';
  if (!f && age >= 16 && m.cls === 'civ' && m.wb === 2 && personWb(n, P) < 2 && !/손님|얼굴을 가린/.test(role)) return 'cls'; // 나무꾼 여인이 비단옷을 입고 나왔다
  if (!f && (m.officer || m.lead) && /^(고을|마을|동네|이웃|옆집) .*(청년|총각|처녀|사내|여인|사람|아낙|노인)$/.test(role)) return 'cls'; // 고을 청년이 갑옷 차림이었다
  if ((w[m.cls] || 0) >= top * 0.45) return '';
  const tops = Object.keys(w).filter(c => w[c] >= top - 2);
  if (tops.some(c => (NEAR_CLS[c] || []).includes(m.cls))) return '';
  if (age < 16 && tops.includes('clan') && m.cls === 'civ' && m.wb === 2) return ''; // 세가의 아이는 부잣집 아이 차림
  // 무인·관원이 아닌 사람은 수수한 평민 차림이어도 그 사람으로 보인다
  if ((m.cls === 'civ' || PLAIN_PIC.has(k)) && (age < 10 && !tops.some(c => ['monk', 'demon', 'shadow'].includes(c)) || !tops.some(c => MARTIAL_CLS.has(c)))) return '';
  return 'cls';
}
// 고른 그림이 어긋나면 이 사람에게 맞는 그림을 그림 전체에서 한 번 더 찾고, 그래도 없으면 실루엣
function orSil(id, n, P) {
  if (!id || !misfit(id, n, P)) return id;
  const age = npcAge(n, P), sex = n.sex === 'f' ? 'f' : 'm', w = npcClasses(n, P, age), boss = BOSS_ROLE.test(n.role || ''), tk = FIT_AVOID || new Set();
  const l = PIC_POOL().filter(k => { const m = PORTRAIT_META[k]; return m.sex === sex && !/^(F_|K_sect)/.test(k) && (!m.lead || boss) && !misfit(k, n, P); });
  if (!l.length) return silOf(age, sex);
  const sc = k => (w[PORTRAIT_META[k].cls] || 0) - Math.abs(PORTRAIT_META[k].age - age) * 1.5 - (tk.has(k) ? 30 : 0), best = Math.max(...l.map(sc)), near = l.filter(k => sc(k) >= best - 3);
  return near[hashStr((n.name || n.role) + '|sil') % near.length];
}
// 지도에 함께 선 사람들의 그림(used)을 피해 고른다. 맞는 그림이 바닥나면 겹쳐도 그대로 준다(v4/sect.js)
function npcFaceApart(n, P, used) { const was = FIT_AVOID; FIT_AVOID = withTwins(new Set(used)); try { let id = npcFaceOnce(n, P); for (let k = 1; k <= 4 && id && FIT_AVOID.has(artFile(id)); k++) { const alt = npcFaceOnce(Object.assign({}, n, { name: n.name + '#' + k }), P); if (alt && !isSil(alt) && !FIT_AVOID.has(artFile(alt))) id = alt; } return id; } finally { FIT_AVOID = was; } }
function npcFaceOnce(n, P) {
  n = kinFid(withFid(roleSex(n), P), P);
  const id0 = npcFace0(n, P); if (!id0 || id0[0] === 'N' || id0[0] === 'M') return id0;
  const kid = facKid(n, P); if (kid) return kid;
  const post = postPic(n, P) || dongyingPic(n, P); if (post) return post;
  // 맞는 부류 그림이 키 색 무복뿐이라 걸러졌으면(사파 곡·새외 문파) 역할 규칙이 고른 그림을 그대로 쓴다
  let id = nearJob(n, P, fitFace(n, P, id0)) || (/^K_sect|^F_/.test(id0) ? null : (jobOff(id0, n, npcAge(n, P)) || (PORTRAIT_META[artFile(id0)] && !moodOk(artFile(id0), n))) ? plainPic(n, P) || id0 : id0);
  id = orSil(id, n, P); if (!id || isSil(id)) return id || null;
  const wb = personWb(n, P), v1 = variant(id, n.name || n.role, npcAge(n, P), toneOf(n.career, n.role, wb, n.name || n.role)), v0 = misfit(v1, n, P) && !misfit(id, n, P) ? id : v1 /* 같은 줄기의 다른 그림으로 바꾸다 남의 일감을 들게 되던 것(2026-12-28) */, v = n.fid && !n.disguise ? noHue(v0) : v0; // 세력 사람의 옷은 색을 돌리지 않는다(갑옷이 파랑·초록으로 갈렸다)
  const f = n.fid && L.facDef(n.fid);
  if (f && (KID_SECT(f) || f.id === 'shaolin') && (f.id === 'shaolin' || facWear(f, v)) && PORTRAIT_META[artFile(v)] && (PORTRAIT_META[artFile(v)].cls !== 'civ' || sectKid(npcAge(n, P), n.fid) && isTot(v))) return facPaint(f, v);
  if (/^K_sect/.test(v)) return v.replace(/~|$/, m => m ? '~jeong+' : '~jeong');
  return addDirt(keyPal(v, n.name || n.role, wb), n);
}
function npcFaceCandidate(n, P) {
  if (!n) return null;
  const sex = n.sex === 'f' ? 'f' : 'm', role = n.role || '';
  const nm = (window.NAMED || []).find(x => x.name === n.name || x.name === n.secular); // 도호를 받은 고정 인물은 속명으로 그림을 찾는다
  if (nm && hasArt(nm.id)) return namedStage(nm.id, npcAge(n, P));
  const age = npcAge(n, P);
  // 아이의 옷차림은 역할의 형편을 따른다: 거지·고아·머슴 아이는 가난한 그림, 도련님·아가씨는 부잣집 그림
  // 집안 아이는 집안 형편, 「부호의 아들」처럼 역할이 말하면 그 형편(부호가 빠져 부잣집 아들이 누더기로 나오던 문제)
  const kidWb = n.family ? personWb(n, P) : POOR_ROLE.test(role) ? 0 : RICH_ROLE.test(role) ? 2 : hashStr(n.name || role) % 2;
  if (age >= 10 && age < 16 && n.fid && compatibleArt(`F_${n.fid}_0${sex}`, age, sex)) return `F_${n.fid}_0${sex}`;
  // 정파 문파의 어린 제자는 키 색 수련복(K_sect_k…)
  if (sectKid(age, n.fid)) return SECT_TOT[sex][0];
  if (age >= 10 && age < 16 && n.fid && L.facDef(n.fid) && KID_SECT(L.facDef(n.fid)) && compatibleArt(`K_sect_k${sex}`, age, sex)) return `K_sect_k${sex}`;
  if (age < 16) return civArt(age, sex, kidWb);
  if (n.disguise && npcClasses(n, P, age).civ) return civArt(age, sex, 1);
  if (n.fid) {
    const f = L.facDef(n.fid);
    if (f) {
      const lad = LADDERS[f.lad] ? f.lad : 'sect', L0 = LADDERS[lad], rk = /장문|가주|교주|방주|맹주|채주/.test(role) ? L0.length - 1 : /장로|호법/.test(role) ? Math.max(0, L0.findIndex(x => TIER_ELDER.test(x))) : n.realm >= 4 ? Math.min(3, L0.length - 2) : 1;
      const id = `F_${f.id}_${facTier(lad, rk, LADDERS[lad].length)}${sex}`;
      if (hasArt(id)) return id;
      // 전용 그림이 없는 정파·도가 문파는 키 색 무복 그림(K_sect_<직위><성별>)을 직위로, 직위 말이 없으면 나이로 고른다
      if (KID_SECT(f) && f.rel !== '불') for (const t of [ksectTier(role, age), ksectTier('', age)]) for (const v of ['', '_2', '_3', '_4', '_5', '_6']) { const k = `K_sect_${t}${sex}${v}`; if (hasArt(k) && compatibleArt(k, age, sex)) return k; }
      return famArt(f, /장문|가주|교주|방주|맹주|(?<![소부])두목|(?<!부)채주|우두머리|수령|국주|문주/.test(role) ? 2 : n.realm >= 4 || /장로|호법|표두|조장|대주|당주/.test(role) ? 1 : 0, sex, age);
    }
  }
  const boss = /(?<![소부])두목|(?<!부)채주|우두머리|수령|대장/.test(role) ? 2 : n.realm >= 3 ? 1 : 0;
  if (/산적|녹림|산채|수적|수로채|수채|해적|도적|왈패|패거리|흑도|채주|강도/.test(role)) return catArt(4, boss, sex);
  if (/마교|마두|사교|혈교/.test(role)) return catArt(3, boss, sex);
  if (/살수|자객|추살|밀정/.test(role)) return catArt(5, boss, sex);
  if (/지현|현령|현감|지부|지주부|태수|관아의 주인/.test(role)) return catArt(6, 2, sex);
  // 군관·백호는 군관 그림(B24), 포두는 포두 그림(E06). 둘 다 전에는 포졸·금의위 그림이나 젊은 평민으로 나왔다
  // 장수는 앞에 물건 이름이 붙으면(비단 장수, 엿장수) 장사꾼이다. 맨 앞이거나 '…의 장수'일 때만 장수(將帥)
  if (/관군|백호|천호|군관|장군|병사|병졸|군졸/.test(role) || /(^|의 )장수/.test(role)) { const b = careerArt('military', sex); if (b && hasArt(b)) return b; }
  if (/포두|포교/.test(role) && sex === 'm' && hasArt('E06')) return 'E06';
  if (/포쾌|포졸|포두|포교|관병|관리|금의위|관원|군관|아전/.test(role)) return catArt(6, /포두|포교/.test(role) ? Math.max(1, boss) : boss, sex);
  if (/스님|승려|노승|비구니|사태|무승|탁발|행각승|파계승|선사|라마|승$/.test(role)) return MONK(sex, boss || (age >= 35 ? 1 : 0), age);
  if (/도사|도인|진인|도장/.test(role)) return sex === 'm' ? TAO_M(boss || (age >= 40 ? 1 : 0)) : TAO_F(boss);
  if (/왜구|낭인|새외|오랑캐/.test(role)) return catArt(8, boss, sex);
  // 소속이 정해지지 않은 세가 사람(대회를 연 세가 가주, 소가주, 총관, 가문 원로)은 세가 그림(C04 제자·C05 고수·C06 가주)
  if ((/세가|가문|명문가/.test(role) && /가주|총관|원로|장로|어른/.test(role)) || /소가주|총관/.test(role)) return catArt(1, /소가주/.test(role) ? 0 : /원로|장로|어른|총관/.test(role) ? 1 : 2, sex);
  // 무공 없는 노인은 경지가 있어도 노인 그림(무인 그림 묶음에는 노인이 없다)
  // 마을 사람 중 하는 일이 분명한 역할은 그 그림(대장간 영감=대장장이, 약방 할아버지=약초꾼, 촌장·나무꾼·중매쟁이). 나이가 안 맞으면 npcFace0이 다른 나이 그림이나 평민으로 돌린다
  for (const [re, c] of [[/대장간/, 'smith'], [/약방/, 'herb']]) if (re.test(role)) { const b = careerArt(c, sex); if (b) return b; }
  for (const [re, m, f] of [[/촌장|이장/, 'E01', null], [/나무꾼|짐을 진|짐꾼|소작/, 'E02', null], [/중매/, null, 'E03']]) if (re.test(role)) { const d = sex === 'm' ? m : f; if (d && hasArt(d)) return d; }
  if (OLD_ROLE.test(role) && !/무사|검객|고수|도사|도인|승|장로|표두|졸개|무인/.test(role)) return civArt(age, sex, personWb(n, P));
  const CR = { 약재상: 'merchant', 상인: 'merchant', 객잔: 'cook', 주막: 'cook', 숙수: 'cook', 주루: 'cook', 목재상: 'merchant', 행수: 'merchant', 객주: 'merchant', 장수: 'merchant', 의원: 'doctor', 대장장이: 'smith', 사냥꾼: 'hunter', 어부: 'fisher', 농부: 'farm', 약초: 'herb', 기녀: 'artist', 악사: 'artist', 광대: 'troupe', 선비: 'scholar', 서생: 'scholar', 훈장: 'scholar', 도둑: 'thief', 풍수: 'geomancer', 장인: 'craft' };
  for (const k in CR) if (role.includes(k)) { const b = careerArt(CR[k], sex); if (b) return b; }
  // 무림 클리셰·직업 그림(D 묶음, art/roster_more.json). 그림이 아직 없으면 아래 원래 규칙으로 고른다
  const D_ROLE = [
    [/동영|왜구/, 'D17', 'D18'], [/해동/, 'D19', 'D20'], [/빙궁|북해/, 'D21', 'D22'],
    [/은거|절대고수|떠돌이 고수|늙은 무인|노사부/, 'D03', 'D04'], [/무관 관주|관주|사범/, 'D07', null],
    [/복면/, 'D08', 'D09'], [/의형|호탕/, 'D10', null], [/거상|상단의 주인|부호/, 'D11', null],
    [/흑점|고리대금|거간|도박장/, 'D12', null], [/이야기꾼/, 'D13', null], [/사자|식객|집사|청지기/, 'D14', null],
    [/점소이/, 'D15', null], [/골목대장/, 'E04', null], [/하오문/, 'E05', null], [/기녀|기생|악사/, null, 'D16'],
    [/맞수|사형|사매|사제|젊은 무사|세가의 젊은이|후기지수/, 'D05', 'D06'],
  ];
  for (const [re, m, f] of D_ROLE) if (re.test(role)) { const d = sex === 'm' ? m : f; if (d && hasArt(d)) return d; }
  // 표국: 표두·국주는 노련한 표두(C29), 표사는 남자면 표사(B31), 여자면 무관 사범(B32). 여자 표사에게 쉰 살 거상(C30)이 뜨던 문제
  if (/표두|국주/.test(role)) return sex === 'm' ? 'C29' : or_('C29f', 'B32');
  if (/표사/.test(role)) return sex === 'm' ? 'B31' : 'B32';
  // 돈 많은 범인(부호·고리대금업자·지주)은 무인 그림이 아니라 부유한 범인 그림
  if (RICH_ROLE.test(role) && !/무사|검객|고수/.test(role)) return civArt(age, sex, 2);
  // 소속 없는 무인은 이름으로 그림 하나를 고정해 고른다. 같은 그림이 줄줄이 겹치지 않게 한다
  const h = hashStr(n.name || role);
  // 소속 모르는 장로·호법은 표사·무관·클리셰 그림 말고 고수 그림에서 고른다
  if (n.realm >= 2 || /무사|검객|고수|관주|사범|무인|협객|장로|호법/.test(role)) { const all = MARTIAL_POOL.filter(id => !(/장로|호법/.test(role) && /^(B3|D)/.test(id)) && hasArt(id) && (window.PORTRAIT_META && PORTRAIT_META[id] ? PORTRAIT_META[id].sex : artSex(id)) === sex), fit = all.filter(id => compatibleArt(id, age, sex)), pool = fit.length ? fit : all; return pool[h % pool.length]; }
  return civArt(age, sex, personWb(n, P));
}
// 소속 없는 무인 그림: 표사·무관 사범·무림맹 순찰·노련한 표두처럼 어느 세력 복장도 아닌 그림만 쓴다
// (전에는 세가 도련님·초원 기마병·서역 무희까지 섞여 길에서 만난 무인이 새외인으로 나왔다)
// 나이 단계마다 고를 수 있게 젊은 제자(C07·C28·C07f·C01f)와 늙은 고수(C02·C05·C02f·C05f)도 넣는다. 고를 때 나이·성별이 맞는 것만 쓴다
const MARTIAL_POOL = ['B31', 'B32', 'C07', 'C08', 'C29', 'C28', 'C07f', 'C01f', 'C08f', 'C29f', 'C02', 'C05', 'C02f', 'C05f', 'D01', 'D02', 'D05', 'D06'];

// 소속·직업보다 실제 그림의 나이 단계와 성별을 먼저 지킨다.
function compatibleArt(id, age, sex) {
  const meta = window.PORTRAIT_META && PORTRAIT_META[artFile(id)];
  // 주인공 특별 그림 중 나이를 가리지 않는 것(P_…_x_…)은 나이 단계를 보지 않는다
  return hasArt(id) && !!meta && meta.sex === sex && (/^P_[mf]\d_x_|^P_fb/.test(id) || faceStage(meta.age) === faceStage(age) || /^F_|^C03/.test(id) && age >= 16 && meta.age >= 16 && Math.abs(meta.age - age) <= 18);
}
function rawPortrait(P) {
  const id = rawPortraitCandidate(P);
  // 소속 있는 어른 주인공에게 주인공 전용 옷 그림이 없으면(서른다섯 넘은 나이, 전용 옷 없는 세력) NPC처럼 소속·직위·나이로 맞춘다(2026-12-09).
  // 전에는 계열 그림이 나이에 안 맞으면 평민 옷으로 떨어져 마흔 살 무당파 제자가 장사꾼으로, 늙은 소림 비구니가 도가 수장(C24)으로 나왔다
  if (P.age >= 16 && P.member && !/^P_/.test(id || '')) {
    const f = L.facDef(P.member.fid);
    if (f) {
      const n = { name: 'P#' + P.seed, role: (LADDERS[f.lad] || LADDERS.sect)[P.member.rank] || '', sex: P.sex, age: P.age, fid: f.id, realm: Math.max(1, P.realm || 0) };
      const fit = fitFace(n, null, id), m = fit && PORTRAIT_META[artFile(fit)];
      if (m && (m.cls !== 'civ' || KID_SECT(f))) return fit; // 키 색 무복(K_sect)의 문파 색은 portrait가 얼굴 판을 고른 뒤 칠한다
    }
  }
  // 문파 아이는 주인공 전용 아이 그림이 없으면(열 살 아래, 그 풍모의 문파 옷 그림이 없을 때) 같은 반 아이들처럼 문파 무복(K_sect)을 입는다(2026-12-14 사용자: 화산 반 아이들 가운데 나만 초록 평상복)
  if (P.age < 16 && P.member && !/^P_/.test(id || '')) { const f = L.facDef(P.member.fid);
    // 전용 복장 세력(마교·살문·관부 …)의 아이도 그 복장의 아이 그림이 있으면 그것
    if (f && !KID_SECT(f)) { const fit = fitFace({ name: 'P#' + P.seed, role: '어린 제자', sex: P.sex, age: P.age, fid: f.id, realm: 1 }, null, id), m = fit && PORTRAIT_META[artFile(fit)]; if (m && m.cls === FAC_CLS(f)) return fit; }
    if (f && KID_SECT(f)) { const fit = fitFace({ name: 'P#' + P.seed, role: '어린 제자', sex: P.sex, age: P.age, fid: f.id, realm: 0 }, null, id); if (sectKid(P.age, f.id) && fit && !isTot(fit)) { const l = SECT_TOT[P.sex].filter(hasArt); return l[(P.seed || 0) % l.length]; } /* 절에 맡겨진 아이라도 주인공은 머리를 깎지 않은 속가의 아이다 */ if (fit && (/^K_sect/.test(fit) || isTot(fit))) return fit; } }
  return compatibleArt(id, P.age, P.sex) ? id : civArt(P.age, P.sex, P._wb ?? 1, true); /* 주인공은 먹을 것 든 그림을 쓰지 않는다(2026-12-24) */
}
// 나이가 없는 상대는 역할 이름으로 어림한다. 전에는 모두 28세로 쳐서 훈장·집안 어른·표두가 스물두 살 그림으로 나왔다
const OLD_ROLE = /노인|노파|노승|늙은|할아범|할미|할머니|할아버지|원로|태상|영감/;
const YOUNG_ROLE = /규수|아가씨|낭자|소저|공자|도련님|사매|사제|견습|새내기|막내/;
// 엔진은 이름·역할만 든 조각을 먼저 넘기고 나이는 나중에 붙인다(engine/life.js fleshOut: 주인공 나이 ±6, 15~90세, 아이 역할 5~15세,
// 노인 역할 60~79세, 젊은 역할 17~26세, 자리 이름은 42세·28세 아래로 안 내려감). 짐작도 같은 규칙의 가운데 값을 쓴다. 전에는 28세로 쳐서
// 열다섯 살 주인공의 동료·길에서 만난 무인이 처음엔 스물여덟 살 그림, 나이가 붙은 뒤엔 열다섯 살 그림으로 바뀌었다(2026-12-08)
const FLESH_TITLE = /촌장|이장|지현|현령|지부|태수|상서|대감|원로|장로|신어미|큰무당|터줏대감|훈장|주지|도독|장군|태감|교두|총숙수|향교|장인태감|병필|도목수/;
// 관주·사범·우두머리도 어른이다. 빠져 있어 열다섯 살 주인공이 엿본 무관 관주가 소년 그림(A08)으로 나왔다(2026-12-09)
const FLESH_RANK = /관주|사범|우두머리|주인|행수|거상|지주|두목|채주|고참|백호|천호|국주|표두|스승|사부|마름|집사|청지기|아전|포두|상관|단골|홀아비|과부|어미|아비|아낙|객주|선주|꼭두쇠/;
const LEADER_ROLE = /장문|가주|교주|맹주|방주|문주|족장|어른|대인|나리/;
function npcAge(n, P) {
  const role = n.role || '';
  if (Number.isFinite(n.age) && n.age >= 0) return npcLook(n.age, n.realm);
  if (Number.isFinite(n.born) && Number.isFinite(P?.year)) return npcLook(Math.max(0,P.year-n.born),n.realm);
  const pa = P && P.age != null ? P.age : 28, base = 28;
  // Explicit cohort/kinship may relate to the player. An unknown stranger's age does not.
  if (/또래|동갑|동무|같은 반/.test(role)) return Math.max(5,pa);
  if (/^(?:동네 |골목의 )?골목대장$/.test(role)) return Math.max(6,Math.min(14,pa));
  if (/소년|소녀/.test(role)) return 13;
  if (/아이|어린|꼬마/.test(role)) return 8;
  if (OLD_ROLE.test(role)) return 68;
  if (/장문인/.test(role)) return 58;
  if (/정인|마음에 둔|배우자|혼약/.test((n.rels || []).join())) return P ? P.age : 25;
  if (/부모|어머니|아버지|어미|아비/.test(role) && P) return Math.min(70, P.age + 26);
  if (/젊은|청년|총각|처녀|신병|신참|새내기|애송이|막내|도제|견습/.test(role)) return 21;
  if (FLESH_TITLE.test(role)) return Math.max(base, 50);
  if (FLESH_RANK.test(role)) return Math.max(base, 35);
  if (LEADER_ROLE.test(role)) return Math.max(base, 48);
  if (YOUNG_ROLE.test(role)) return 19;
  return base;
}
// 상대의 형편(옷차림): 역할 이름이 말하면 그대로, 아니면 평민
const POOR_ROLE = /거지|가난|빈|고아|떠돌이|소매치기|머슴|하인|노비|업둥|동냥|짐꾼|품팔이|유랑민|난민|도망/;
// 직계(세가 직계 자제·직계 사촌)도 넉넉한 집이다. 빠져 있어 열다섯 살 직계 사촌이 누더기 아이(A07)로 나왔다(2026-12-09)
const RICH_ROLE = /부유한|귀비|가마 속|비단옷|댁의 (?:외동딸|외아들)|귀부인|세도가|토호|장원의|귀공자|안주인|선단 주인|도령|도련님|공자|아가씨|규수|부잣집|부호|유지|대인|나리|지주|고리대금|전주|세가|귀한|귀족|관리의|대갓집|직계/; // 권세가의 하인은 POOR_ROLE(하인)이 먼저
const roleWb = role => POOR_ROLE.test(role) ? 0 : RICH_ROLE.test(role) ? 2 : 1;
// 집안 사람의 형편(2026-12-09): 낳아 준 집(부모·형제)은 출신 재산(0 가난, 1~2 평민, 3 이상 부잣집), 혼인으로 맺은 집(배우자·자식·손주)은 지금 내 형편.
// 전에는 가족의 형편을 보지 않아 세가 직계의 늙은 아버지가 누더기 노인(A25)으로, 빈농 어머니가 부잣집 마님(G03)으로 나왔다
const originWb = P => { const ow = P && P.origin ? P.origin.wealth || 0 : 1; return ow === 0 ? 0 : ow <= 2 ? 1 : 2; };
const BIRTH_KIN = /^(아버지|어머니|형제자매)$/;
const isBirthKin = n => BIRTH_KIN.test(n.role || '') || (n.rels || []).some(r => BIRTH_KIN.test(r));
// 혼인으로 들어온 사람은 역할이 형편을 말하면(혼담이 오간 집 규수) 그것, 아니면 지금 내 형편
const personWb = (n, P) => !n.family ? roleWb(n.role || '') : isBirthKin(n) ? originWb(P) : roleWb(n.role || '') !== 1 ? roleWb(n.role || '') : P && P._wb != null ? P._wb : 1;
// 무가 출신(세가 직계·장로의 손주·속가 관주 집처럼 출신에 소속과 자리가 있는 집)의 무공 하는 부모·형제는 그 소속 사람이다. 소속 옷을 입힌다
// (전에는 소속이 없는 가족이라 평민 옷만 골라, 남궁세가 직계의 아버지가 장사꾼 차림으로 나왔다)
// 절(소림·아미 같은 불가)의 집안 사람은 속가 사람이다. 승복을 입히지 않는다(속가 관주 집 어머니가 삭발한 무승으로 나오던 문제)
// 제 소속이 적힌 무공 하는 가족(남궁세가 부모·문파에서 만난 배우자)도 그 소속 사람이다(2026-12-24: 세가 부모가 평상복으로 나오던 것)
const kinFid = (n, P) => { if (n && n.family && n.fid && !n.kinFac && n.disguise !== true) { const d = L.facDef(n.fid); return d && (n.realm >= 1 || ofFac(d, n.role)) && d.rel !== '불' ? Object.assign({}, n, { kinFac: true }) : n; } if (!n || !n.family || n.fid || n.martial === false || !(n.realm >= 1) || !isBirthKin(n)) return n; const o = P && P.origin, f = o && (o.f || (o.join && o.join[0])), d = f && L.facDef(f); return d && o.rank != null && o.martial && d.rel !== '불' ? Object.assign({}, n, { fid: f, kinFac: true }) : n; };
function npcFace0(n, P) {
  if (!n) return null;
  // (engine legendNpc는 이름만 옮기고 성별·나이는 만난 자리에서 새로 정한다. 그래도 그림은 그 사람이다)
  const named = !n.family && (window.NAMED || []).find(x => x.name === n.name || x.name === n.secular);
  if (named && hasArt(named.id)) return named.id;
  const age = npcAge(n, P), sex = n.sex === 'f' ? 'f' : 'm';
  const wb = personWb(n, P);
  const civilFamily = n.family && (n.martial === false || n.realm === 0);
  // 가족은 직업 그림 중 예인·광대·도둑(기루 무희, 곡예 의상, 도둑 차림)을 쓰지 않는다. 어머니가 무희 옷으로 나오던 문제
  const famCareer = n.career && !/artist|troupe|thief/.test(n.career) ? n.career : null;
  const id = civilFamily ? careerArt(famCareer, sex) : npcFaceCandidate(n, P);
  if (compatibleArt(id, age, sex)) return id;
  // 직업·계열 그림의 다른 나이 판(B31_s2 = 청년 표사, B27_s2 = 청년 의원, C15_s4 = 늙은 채주, art/roster_npc3.json)이 있으면 그것
  const alt = id && /^[BCDE]\d\d$/.test(artFile(id)) && `${artFile(id)}_s${faceStage(age)}`;
  if (alt && compatibleArt(alt, age, sex)) return alt;
  // 역할이 정한 그림(의원·훈장·표두 등)이 나이 한 단계만 어긋나면 그대로 쓴다. 평민 그림으로 바꾸면 직업이 사라진다
  const m0 = id && window.PORTRAIT_META && PORTRAIT_META[id];
  // (무인 그림 C·표사 B31·무관 B32는 나이 맞는 다른 무인 그림이 많으니 봐주지 않는다)
  if (m0 && hasArt(id) && m0.sex === sex && /^B/.test(id) && !/^B3[12]/.test(id) && Math.abs(faceStage(m0.age) - faceStage(age)) <= 1) return id;
  // 나이가 안 맞으면 같은 소속·같은 계열·무인 그림에서 나이와 성별이 맞는 것을 먼저 찾는다(무인이 범인 그림으로 떨어지지 않게)
  const role = n.role || '';
  // 관부·세가처럼 계열 그림(C)으로 정해진 사람도 나이가 안 맞으면 같은 계열의 다른 단을 먼저 찾는다(포두가 평민 그림으로 떨어지던 문제)
  if (!civilFamily && (n.realm >= 1 || n.fid || /^C\d/.test(id || '') || /복면|자객|살수|무사|검객|고수|마두|채주|두목|장수|협객|낭인/.test(role))) {
    // 수장 그림(각 계열 3번째: C03 개방 방주, C09 무림맹 맹주 …)은 수장이 아닌 무인의 대체 후보에서 뺀다
    const leader = k => /^C\d\d/.test(k) && (+k.slice(1, 3)) % 3 === 0;
    const isBoss = /장문|가주|교주|방주|맹주|(?<![소부])두목|(?<!부)채주|우두머리|수령|국주|문주/.test(role);
    const ok = Object.keys(window.PORTRAIT_META || {}).filter(k => compatibleArt(k, age, sex) && (isBoss || !leader(k)));
    const cat = k => /^C\d\d/.test(k) ? Math.floor((+k.slice(1, 3) - 1) / 3) : -1;
    const tiers = [
      n.fid ? ok.filter(k => k.startsWith(`F_${n.fid}_`)) : [],
      id && cat(id) >= 0 ? ok.filter(k => cat(k) === cat(id)) : [],
      /복면|자객|살수|암살/.test(role) ? ok.filter(k => cat(k) === 5) : [],
      // 수장 그림(C03 개방 방주, C06 여가주, C09 무림맹 맹주 등 각 계열 3번째)은 떠돌이 무인에게 쓰지 않는다
      ok.filter(k => (/^B3[12]/.test(k) || [0, 2, 9].includes(cat(k))) && !(/^C\d\d/.test(k) && (+k.slice(1, 3)) % 3 === 0)),
    ];
    if (tiers[0].length) return tiers[0][hashStr(n.name || role) % tiers[0].length];
    // 역할이 정한 그림(승려·도사·자객 등)이 나이 한 단계만 어긋나면 다른 계열로 바꾸기보다 그대로 쓴다
    const m = id && window.PORTRAIT_META && PORTRAIT_META[id];
    if (m && hasArt(id) && m.sex === sex && /^C(2[2-4]|1[6-8])/.test(id) && Math.abs(faceStage(m.age) - faceStage(age)) <= 1) return id;
    const pool = tiers.slice(1).find(l => l.length);
    if (pool) return pool[hashStr(n.name || role) % pool.length];
  }
  return civArt(age, sex, wb);
}

// 경지 기운(index.html .scene-art figure.aura): 절정(4) 이상이면 외곽선 빛. 세기는 경지(4~7), 색은 편(정·마·사·그 밖)
function auraOf(x, isPlayer) {
  const r = x && +x.realm; if (!(r >= 4)) return '';
  let side = '중';
  try { side = isPlayer ? L._in.sideOf(x) : (x.t && x.t !== '중' ? x.t : x.fid && (L.facDef(x.fid) || {}).t) || '중'; } catch (e) { /* 편을 모르면 금빛 */ }
  return `aura a${Math.min(7, r)} a-${side === '정' ? 'j' : side === '마' ? 'm' : side === '사' || side === '암' ? 's' : 'n'}`;
}
// ---------- 그림 주소 ----------
const tangArtRevision=id=>/^V2_(dangsomi|dangseol|wisocheong)(?:_s[0134])?$/.test(artFile(id))?'?v=1227':'';
const beastPic = id => !!window.BEASTART && BEASTART.is(id);
const faceSrc = id => beastPic(id) ? BEASTART.src(id) : id ? `art/thumbs/${artFile(id)}.webp${tangArtRevision(id)}` : '';
// 전신 그림은 주연(V2_*, M25)만 PNG이고 나머지는 webp다. tools/assets/charfile.py가 같은 규칙으로 저장한다
const artExt = id => /^(V2_|M25$)/.test(id) ? 'png' : 'webp';
const bodySrc = id => beastPic(id) ? BEASTART.src(id) : id ? `art/chars/${artFile(id)}.${artExt(artFile(id))}${tangArtRevision(id)}` : '';
const palKnown = pal => pal && pal.split('+').every(t => PAL[t] || BAND[t] || VAR[t] || HAIR[t] || SKIN[t] || t === 'd');
// 색을 바꾼 그림이 이미 만들어져 있으면 처음부터 그 그림을 쓴다. 다시 그릴 때마다 원본이 잠깐 비쳐 피부·옷색이 깜빡이지 않게
const imgTag = (id, cls = '', big = false) => { if (!id) return ''; const pal = String(id).split('~')[1], src = big ? bodySrc(id) : faceSrc(id), done = palKnown(pal) && palCache.get(new URL(src, location.href).href + '|' + pal); return `<img class="${cls}" src="${done || src}"${palKnown(pal) && !done ? ` data-pal="${pal}" onload="palSwap(this)"` : ''} onerror="this.onerror=null;this.src='${big ? faceSrc(id) : bodySrc(id)}'" alt="">`; };
// 키 색 옷을 세력 색으로 칠한다(tools/assets/palette_swap.py와 같은 방식). 상의 키는 파랑(색상 0.53~0.70), 하의 키는 초록(0.26~0.42).
// 팔레트는 [상의, 하의], 각각 [색상, 채도 배율, 명도 배율]. 채도를 낮추면 흰·회색·검은 옷이 된다. 한 키(파랑만)로 그린 그림은 상의 색만 쓴다
const PAL = {
  tang: [[.39,.58,.72],[.39,.44,.38]],
  huashan: [[0.98, 0.95, 1.00], [0.60, 0.08, 1.45]], wudang: [[0.60, 0.25, 0.90], [0.60, 0.15, 0.45]],
  kunlun: [[0.60, 0.10, 1.55], [0.62, 0.65, 0.70]], diancang: [[0.33, 0.70, 0.95], [0.33, 0.70, 0.70]],
  teal: [[0.50, 0.85, 1.00], [0.50, 0.40, 0.60]], tan: [[0.08, 0.55, 0.85], [0.08, 0.35, 0.55]],
  snow: [[0.60, 0.10, 1.55], [0.60, 0.08, 1.30]], purple: [[0.75, 0.60, 0.85], [0.75, 0.25, 0.50]],
  grey: [[0.60, 0.06, 0.85], [0.60, 0.06, 0.55]], black: [[0.60, 0.15, 0.45], [0.60, 0.15, 0.40]],
  jeong: [[0.60, 0.08, 1.50], [0.62, 0.45, 0.60]],
  // 세력 색(SECT_PAL). f_ 정파·세가·새외, g_ 방파(검은 옷에 색 띠와 바지)
  f_azure: [[0.60, 0.95, 1.10], [0.60, 0.06, 1.40]], f_jade: [[0.40, 0.40, 1.05], [0.40, 0.06, 1.35]], f_indigo: [[0.67, 0.75, 0.75], [0.60, 0.06, 1.30]], f_navy: [[0.61, 0.90, 0.60], [0.60, 0.12, 0.45]],
  f_haze: [[0.55, 0.45, 1.35], [0.60, 0.06, 1.40]], f_silver: [[0.60, 0.05, 1.30], [0.60, 0.20, 0.50]], f_smoke: [[0.60, 0.10, 0.70], [0.60, 0.06, 1.35]], f_stone: [[0.10, 0.18, 1.05], [0.08, 0.25, 0.55]],
  f_ink: [[0.62, 0.35, 0.45], [0.55, 0.45, 1.10]], f_iron: [[0.60, 0.10, 0.55], [0.98, 0.75, 0.65]], f_bear: [[0.06, 0.45, 0.55], [0.98, 0.65, 0.50]], f_maroon: [[0.98, 0.80, 0.60], [0.10, 0.65, 0.95]],
  f_crimson: [[0.99, 0.95, 0.75], [0.60, 0.12, 0.38]], f_scarlet: [[0.01, 0.95, 1.05], [0.10, 0.60, 0.95]], f_rust: [[0.04, 0.80, 0.90], [0.60, 0.10, 0.45]], f_ochre: [[0.09, 0.95, 1.15], [0.07, 0.45, 0.55]],
  f_gold: [[0.13, 0.80, 1.20], [0.60, 0.12, 0.45]], f_olive: [[0.17, 0.55, 0.80], [0.08, 0.30, 0.50]], f_herb: [[0.28, 0.35, 1.15], [0.08, 0.35, 0.65]], f_lilac: [[0.76, 0.35, 1.15], [0.60, 0.06, 1.30]],
  f_plum: [[0.86, 0.60, 0.65], [0.60, 0.12, 0.42]],
  g_red: [[0.60, 0.12, 0.42], [0.99, 0.95, 0.80]], g_gold: [[0.60, 0.12, 0.42], [0.12, 0.85, 1.05]], g_blue: [[0.60, 0.15, 0.42], [0.58, 0.85, 0.85]], g_grey: [[0.60, 0.10, 0.42], [0.60, 0.06, 0.95]],
  g_rust: [[0.60, 0.12, 0.42], [0.04, 0.75, 0.85]], g_orange: [[0.60, 0.12, 0.42], [0.07, 0.95, 1.10]], g_sand: [[0.60, 0.12, 0.42], [0.11, 0.35, 1.15]], g_violet: [[0.60, 0.15, 0.42], [0.77, 0.65, 0.85]],
  // 경국지색 평민(E) 형편: 하층민 바랜 갈색, 평민 쪽빛·회색, 넉넉한 집 청록 비단에 황토 치마
  // 경국지색 여자아이 키 색 옷(P_fbK_1_kid): 마교 검은 저고리에 진홍 바지, 사파 검정에 자주, 관부 진홍에 검정, 방사 흰 옷에 남색, 기녀 연보라
  k_ma: [[0.60, 0.10, 0.35], [0.98, 0.90, 0.80]], k_sa: [[0.60, 0.15, 0.45], [0.78, 0.50, 0.70]], k_gwan: [[0.99, 0.90, 0.95], [0.60, 0.15, 0.40]],
  k_fang: [[0.60, 0.06, 1.50], [0.62, 0.60, 0.60]], k_gis: [[0.78, 0.35, 1.20], [0.85, 0.60, 0.60]],
  e_poor: [[0.09, 0.28, 1.05], [0.08, 0.22, 0.85]], e_civ: [[0.63, 0.45, 0.70], [0.60, 0.12, 0.55]], e_mid: [[0.50, 0.70, 0.85], [0.10, 0.55, 0.75]],
  // 키 색 직업 그림(KEY_PALS): 삼베·갈색·쪽빛·잿빛·국방색·녹슨 붉은빛·청록 평민 옷, 승복은 잿빛·황토·갈색
  c_hemp: [[0.10, 0.35, 1.25], [0.08, 0.35, 0.80]], c_brown: [[0.07, 0.55, 0.80], [0.08, 0.30, 0.55]], c_indigo: [[0.63, 0.55, 0.70], [0.60, 0.12, 0.55]],
  c_slate: [[0.58, 0.12, 0.85], [0.08, 0.30, 0.60]], c_olive: [[0.17, 0.45, 0.75], [0.08, 0.30, 0.55]], c_rust: [[0.03, 0.55, 0.80], [0.60, 0.12, 0.50]],
  c_teal: [[0.48, 0.45, 0.70], [0.08, 0.30, 0.55]],
  m_grey: [[0.60, 0.05, 0.95], [0.60, 0.05, 0.60]], m_ochre: [[0.10, 0.75, 1.05], [0.07, 0.55, 0.70]], m_brown: [[0.07, 0.45, 0.70], [0.60, 0.05, 0.65]],
};
// 키 색이 아닌 그림의 색 바리에이션: 한 색으로 칠한 옷의 색상 띠 [lo, hi]만 새 색상으로 돌린다.
// [lo, hi, 새 색상, 채도 배율, 명도 배율, 최소 채도, 살색 보호]. 머리 쪽(위 17%)은 눈·입술 색이 바뀌지 않게 건드리지 않고,
// 살색 보호면 밝고 채도 낮은 붉은 기(손)도 건너뛴다
const BAND = {
  // 경국지색 마교(A, 진홍 옷): 천마신교는 원래 색, 다른 마도 세력은 자주·남색·청록·흑금
  a_purple: [0.90, 0.05, 0.80, 1, 1, 0.12, 1], a_navy: [0.90, 0.05, 0.64, 0.9, 0.9, 0.12, 1],
  a_teal: [0.90, 0.05, 0.47, 0.9, 0.85, 0.12, 1], a_gold: [0.90, 0.05, 0.11, 0.7, 0.8, 0.12, 1],
  // 경국지색 기녀(F, 연보라 비단): 분홍·하늘·연두·살구
  f_pink: [0.68, 0.97, 0.95, 1.2, 1.05, 0.08, 0], f_sky: [0.68, 0.97, 0.55, 1.2, 1.05, 0.08, 0],
  f_lime: [0.68, 0.97, 0.25, 1.1, 1.05, 0.08, 0], f_apricot: [0.68, 0.97, 0.06, 1.3, 1.05, 0.08, 0],
};
// 주황·황토 가사(MONK_BAND)를 그 절의 색으로. 색상 띠만 돌리므로 살색(채도 낮음)은 남는다. 배율은 키 색 팔레트의 상의 색에서 가져온다
for (const p of new Set(Object.entries(SECT_PAL).filter(([id]) => { const f = L.facDef(id); return f && f.rel === '불'; }).map(([, p]) => p))) { const [h, sk, vk] = PAL[p][0]; BAND['mb_' + p] = [0.09, 0.22, h, sk * 1.1, Math.min(1.9, vk * 1.15), 0.2, 0, 1]; }
// 머리색 [R, G, B, 세기]. 머리칼 평균색을 그 색 쪽으로 통째로 옮겨(더하기) 결·선·하이라이트 명암은 그대로 둔다
const HAIR = { hk: [12, 11, 14, 0.9], hs: [40, 36, 34, 0.9], hb: [56, 40, 30, 0.85] };
// 머리칼 찾기: 위 20%의 살색으로 얼굴 자리를 잡고, 그 둘레(턱 아래 조금까지)에서 두껍게 어두운 곳(선이 아닌 칠)만 고른다. 얼굴 바로 옆(눈·눈썹)은 뺀다
function hairPass(a, w, h, t) {
  const n = w * h, sk = new Uint8Array(n), dk = new Uint8Array(n), vv = new Float32Array(n), fx = [], fy = [];
  for (let k = 0; k < n; k++) {
    const i = k * 4; if (a[i + 3] < 128) continue;
    const r = a[i] / 255, g = a[i + 1] / 255, b = a[i + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn + 1e-6, s = (mx - mn) / (mx + 1e-6);
    const hu = (mx === r ? (((g - b) / d) % 6 + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4) / 6;
    vv[k] = mx;
    if ((hu < 0.11 || hu > 0.97) && s > 0.12 && s < 0.75 && mx > 0.42) { sk[k] = 1; if (k < w * h * 0.2) { fx.push(k % w); fy.push((k / w) | 0); } }
    else if (mx < 0.4 && s < 0.5) dk[k] = 1;
  }
  if (fx.length < 50) return;
  const med = [...fx].sort((p, q) => p - q)[fx.length >> 1], ks = [], ys = [];
  fx.forEach((x, j) => { if (Math.abs(x - med) < h * 0.05) { ks.push(x); ys.push(fy[j]); } });
  if (ks.length < 30) return;
  const x0 = Math.min(...ks), x1 = Math.max(...ks), fw = x1 - x0, cx = (x0 + x1) / 2, fy1 = ys.sort((p, q) => p - q)[Math.floor(ys.length * 0.95)];
  const integ = m => { const I = new Float32Array((w + 1) * (h + 1)); for (let y = 0; y < h; y++) { let row = 0; for (let x = 0; x < w; x++) { row += m[y * w + x]; I[(y + 1) * (w + 1) + x + 1] = I[y * (w + 1) + x + 1] + row; } } return I; };
  const Id = integ(dk), Is = integ(sk), mean = (I, x, y, r) => { const xa = Math.max(0, x - r), xb = Math.min(w, x + r + 1), ya = Math.max(0, y - r), yb = Math.min(h, y + r + 1); return (I[yb * (w + 1) + xb] - I[ya * (w + 1) + xb] - I[yb * (w + 1) + xa] + I[ya * (w + 1) + xa]) / ((xb - xa) * (yb - ya)); };
  const r = Math.max(2, (h / 300) | 0), yEnd = Math.min(h, Math.floor(fy1 + h * 0.06)), [tr, tg, tb, lift] = t, pk = [], pw = [];
  let sw = 0, mr = 0, mg = 0, mb = 0;
  for (let y = 0; y < yEnd; y++) for (let x = Math.max(0, Math.floor(cx - fw * 1.7)); x < Math.min(w, Math.ceil(cx + fw * 1.7)); x++) {
    const k = y * w + x; if (!dk[k]) continue;
    const th = mean(Id, x, y, r); if (th <= 0.6 || mean(Is, x, y, r * 2) > 0.02) continue;
    const wt = Math.min(1, (th - 0.6) / 0.2) * Math.min(1, Math.max(0, 1 - (y - fy1) / (h * 0.06))), i = k * 4;
    pk.push(i); pw.push(wt); sw += wt; mr += a[i] * wt; mg += a[i + 1] * wt; mb += a[i + 2] * wt;
  }
  if (sw < 1) return;
  // 턱 아래로 두껍게 어두운 칠이 이어지면(어깨 너머로 늘어진 긴 머리·땋은 머리, 또는 검은 옷) 그 끝을 가를 수 없어 위만 물들면 이음매가 드러난다. 그럴 땐 원래 색을 둔다
  let below = 0, tot = 0;
  for (let y = yEnd; y < Math.min(h, yEnd + Math.floor(h * 0.1)); y++) for (let x = Math.max(0, Math.floor(cx - fw * 1.7)); x < Math.min(w, Math.ceil(cx + fw * 1.7)); x++) { tot++; if (dk[y * w + x] && mean(Id, x, y, r) > 0.6) below++; }
  if (below > tot * 0.12) return;
  const dr = (tr - mr / sw) * lift, dg = (tg - mg / sw) * lift, db = (tb - mb / sw) * lift;
  pk.forEach((i, j) => { const f = pw[j]; a[i] += dr * f; a[i + 1] += dg * f; a[i + 2] += db * f; });
}
// 피부 톤 [색상 이동, 채도 배율, 명도 배율]. 짙게 그을림 st2 · 그을림 st · 흰 낯 sp · 아주 흰 낯 sp2 (toneOf)
const SKIN = { st2: [-0.005, 1.16, 0.9], st: [-0.0025, 1.08, 0.95], sp: [0.002, 0.86, 1.015], sp2: [0.003, 0.72, 1.03] };
// 얼굴(위 20%)의 살색 중앙값을 기준으로, 그 색상·채도에 가까운 곳(얼굴·목·손·팔다리)만 바꾼다. 베이지 옷은 채도가 얼굴보다 낮아 빠진다
function skinPass(a, w, h, t) {
  const hs = [], ss = [], vs = [], hsv = i => { const r = a[i] / 255, g = a[i + 1] / 255, b = a[i + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn + 1e-6;
    let hu = (mx === r ? (((g - b) / d) % 6 + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4) / 6; if (hu > 0.5) hu -= 1; return [hu, (mx - mn) / (mx + 1e-6), mx]; };
  for (let i = 0, end = Math.floor(h * 0.2) * w * 4; i < end; i += 4) {
    if (a[i + 3] < 128) continue; const [hu, s, v] = hsv(i);
    if (hu > -0.03 && hu < 0.11 && s > 0.12 && s < 0.75 && v > 0.42) { hs.push(hu); ss.push(s); vs.push(v); }
  }
  if (hs.length < 200) return;
  const med = l => l.sort((p, q) => p - q)[l.length >> 1], fh = med(hs), fs = med(ss), fv = med(vs), [dh, sk, vk] = t;
  // 이미 그을리게 그린 얼굴(가죽옷 사냥꾼 등)은 옷도 살색과 비슷해 가를 수 없고, 바꿀 까닭도 없다
  if (fv < 0.8) return;
  for (let i = 0; i < a.length; i += 4) {
    if (a[i + 3] < 128) continue; const [hu, s, v] = hsv(i);
    // 밝은 살(얼굴 밝기 가까이)이거나, 그늘진 살(어둡지만 채도는 얼굴보다 높다)만. 어둡고 채도도 비슷한 것은 베이지 천
    if (v < fv * 0.45 || (v < fv - 0.1 && s < fs + 0.04)) continue;
    const wt = Math.min(1, Math.max(0, 1 - (Math.abs(hu - fh) - 0.015) / 0.02)) * Math.min(1, Math.max(0, (s - (fs - 0.09)) / 0.04)) * (s > fs + 0.3 ? 0 : 1);
    if (wt <= 0) continue;
    const nh = ((hu + dh) % 1 + 1) % 1, ns = Math.min(1, s * sk), nv = Math.min(1, v * vk), k = Math.floor(nh * 6) % 6, f = nh * 6 - Math.floor(nh * 6);
    const P_ = nv * (1 - ns), Q = nv * (1 - f * ns), T = nv * (1 - (1 - f) * ns), [R, G, B] = [[nv, T, P_], [Q, nv, P_], [P_, nv, T], [P_, Q, nv], [T, P_, nv], [nv, P_, Q]][k];
    a[i] += (R * 255 - a[i]) * wt; a[i + 1] += (G * 255 - a[i + 1]) * wt; a[i + 2] += (B * 255 - a[i + 2]) * wt;
  }
}
// 아무 그림에나 쓰는 바리에이션. v는 옷 색상을 돌린다(rot), t는 채도·명도만 바꾼다. d(때)는 따로 얹는다
// v1~v3은 옷을 정해 둔 물감 색(쪽빛·쑥색·잿빛 남색)으로 다시 물들인다. 전에는 색상을 통째로 돌려(rot) 저고리만 청록, 치마는 자주로
// 남는 등 옷 부분마다 따로 놀았다(2026-12-08)
const VAR = { v1: { dye: 0.61, sk: 0.75 }, v2: { dye: 0.27, sk: 0.5 }, v3: { dye: 0.58, sk: 0.25 }, t1: { sk: 1.1, vk: 0.72 }, t2: { sk: 0.55, vk: 1.15 } };
const A_BAND = { riyue: 'a_purple', bailian: 'a_navy', mijiao: 'a_navy', baijiao: 'a_teal', mingjiao: 'a_gold', persia: 'a_gold' };
// 기녀·부잣집 색은 사람마다(seed) 정해진다. 0번은 원래 색
const seedBand = (P, list) => { const i = (P.seed || 0) % (list.length + 1); return i ? '~' + list[i - 1] : ''; };
// ---------- 물건 그림(art/items/<id>.webp, tools/assets/item_sheet.py) ----------
// 이름으로 그림을 고른다. 위에서부터 먼저 맞는 것: 기보 → 병기 → 영약(품) → 천재지보 → 영물
// 영물·약재는 홑낱말일 때만(앞이 한글이 아니고 뒤가 조사). 「교룡창술」「혈망독대법」 같은 무공, 「영호성」「초백원」「금설련」 같은 사람,
// 군관 백호(百戶)에 이무기·원숭이·흰 호랑이 그림이 붙던 것을 막는다(2026-12-24)
const IT = w => new RegExp(`(?<![가-힣])(?:[오백천만]+년 ?)?${w}(?=(?:이|가|을|를|은|는|의|에|과|와|도|로|으로|까지|이다|다|였다|이었다)?(?![가-힣]))`);
const ITEM_ART = [
  [/천잠보의|천잠사/, 'tiancansi'], [/야명주/, 'yemingzhu'], [/인피면구/, 'renpi'], [/피독주/, 'bidu'],
  [/만년한철|(?<![가-힣])(?:현철|묵철|운철)/, 'wanniantie'], [/진천뢰/, 'zhentianlei'],
  [/신병이기/, 'w_shenbing'], [/보검/, 'w_baojian'], [/명병|쓸 만한 칼/, 'w_mingbing'],
  [/극품 영약|대환단/, 'pill_4'], [/상품 영약|자소단|태청신단|구천신단|설련단|혈혼단|세수단/, 'pill_3'],
  [/중품 영약|소환단|매화단|소청단|금정단/, 'pill_2'], [/주안단/, 'pill_3'], [/당가 독단/, 'pill_dok'], [/금창약/, 'pill_2'], [/해독단/, 'pill_green'], [/하품 영약|호심단|벽곡단/, 'pill_1'],
  [/내단/, 'naedan'], [/공청석유/, 'kongqing'], [IT('설련'), 'xuelian'], [IT('영지'), 'lingzhi'], [/[백천만]년설삼|인형설삼/, 'seolsam'], [/[백천만]년화삼/, 'hwasam'], [/[백천만]년(?:설|화)?삼|인형(?:설)?삼|산삼/, 'shanshen'],
  [IT('화리'), 'huoli'], [IT('빙잠'), 'bingcan'], [IT('(?:묵린)?혈망'), 'xuemang'], [IT('금섬'), 'jinchan'], [IT('금구'), 'jingui'], [IT('은호'), 'baihu'], [/년 묵은 백호|백호의? 내단/, 'baihu'],
  [IT('(?:이무기(?!가 수놓)|교룡)'), 'jiao'], [IT('구미호'), 'huli'], [IT('(?:백원|통비원)'), 'baiyuan'],
];
const ITEM_BEAST = new Set(['huoli', 'bingcan', 'xuemang', 'jinchan', 'jingui', 'baihu', 'jiao', 'huli', 'baiyuan']);
const itemArt = t => { if (!t || !window.ITEM_FILES) return null; for (const [re, id] of ITEM_ART) if (re.test(t) && ITEM_FILES.has(id)) return id; return null; };
// 기록 줄에는 물건을 얻은 줄에만 그림을 붙인다(소문·값 흥정 같은 줄은 빼고). 영물은 나타난 줄에도 붙인다
const GAIN_RE = /손에 넣|얻었|얻어|먹었|삼켰|샀다|받았|캐냈|캤다|건졌|주웠|챙겼|물려받|벼려 냈/;
const logItemArt = t => { const id = itemArt(t); return id && (ITEM_BEAST.has(id) || GAIN_RE.test(t)) ? id : null; };
const itemTag = (id, cls = 'itm') => id ? `<img class="${cls}" src="art/items/${id}.webp" alt="">` : '';
// ---------- 장면 배경(art/bg/<장소>[_night|_war].webp, tools/assets/bg_clean.py) ----------
// 지금 있는 곳의 종류(data/places.js t)와 지역으로 배경을 고른다. 강남·호남·호북·복건·광동의 마을은 물가 마을(village_s).
// 새외는 땅마다: 대막·서역 사막, 몽고 초원, 북해 눈벌판, 남만·천축 밀림, 서장 고원, 해동·동영 바닷가.
// 밤: 지금 사건 글에 밤·달빛·야음 같은 말이 있으면. 전쟁: 전장 줄기(chain war)에 있거나 사건 글이 전쟁·습격·불탄 마을을 말하면.
// 그 장소의 밤·전쟁 그림이 없으면 낮 그림을 쓴다
const BG_SOUTH = new Set(['강남', '호남', '호북', '복건', '광동']);
const BG_OUT = { 대막: 'desert', 서역: 'desert', 북해: 'snow', 남만: 'jungle', 천축: 'jungle', 서장: 'plateau', 해동: 'coast', 동영: 'coast' };
const BG_NIGHT = /밤|달빛|(?<!(?:한|두|석|서너|넉|몇|이번|지난|다음|다섯|여섯|일곱|여덟|아홉|열|그|반|첫|윤) ?)달이 (?!지[나났]|넘|바뀌|갔|흘)|야음|자정|한밤|어둠 속|횃불|등불 아래|별빛|야습|밤길/;
const BG_WAR = /전쟁|전란|습격|불타|불길|약탈|공성|난리|피란|패잔병|불탄|잿더미/;
// 장면 글이 가리키는 자리(실내·특정 장소)가 있으면 있는 곳보다 먼저 쓴다. 위에서부터 처음 맞는 것
// 사건이 장소(q.at)를 알려 주면 글의 낱말보다 먼저 쓴다. 표에 없는 장소(신당 등)는 있는 곳 배경 그대로
// 앞쪽 규칙이 이긴다. 「절벽」이 /^절/에 걸려 절 그림이 나오던 것처럼 앞 글자만 보는 규칙은 뒤에 둔다(2026-12-24 등장 위치 전수 확인)
const BG_AT = [
  ['prison', /옥$|뇌옥|감옥/], ['gorge', /절벽|벼랑|낭떠러지|협곡/], ['cave', /동굴|바위굴|석굴|석실|폐관/],
  ['grave', /무덤|선산|묘지|산소/], ['forest', /숲/],
  ['yamen', /^관아/], ['inn', /객잔|주루|주막|주방|찻집|객점|도박장|노름판/], ['gibang', /기루/], ['temple', /^절|폐사|불당/],
  ['daoguan', /^(도관|단방)/], ['palace', /^(도성|궁|어전|사례감|동궁|내각|후궁|내탕고|궁성)/],
  ['sect', /연무장|수련장|수련실|산문|^문파|사문|대회장|장경각|형당|^분타|^대전|본당/],
  ['manor', /장원|본가|방계 집|부호 집|서당|서원|사당|대청|객청|표국|무관/],
  ['market', /장터|저잣거리|가게|좌판|대장간|약방|의원|직조방|대서방|상가|전장/],
  ['river', /나루|포구|부두|선착장|고깃배|물길|냇가|물가|갈대밭|운하|수채/],
  ['mountain', /^(산|깊은 산|산중|산채|산길|뒷산|고개)/], ['pass', /^(군영|위소|변방|관문)/],
  ['town', /골목|^성$|저자/], ['home', /^집|^마을|^고향|^처소|^숙소|우물|어귀|^논|^들판|방앗간|^공터|^마당|^문 앞/],
];
const BG_SCENE = [
  ['prison', /감옥|뇌옥|옥 안|옥 창살|옥방|옥에 갇|옥사에|투옥|하옥|옥졸/],
  ['yamen', /관아(?!의 나리)|현청|포청|송사|재판/],
  ['palace', /황궁|궁궐|대궐|어전|입궐/],
  ['gibang', /기루|기방|청루|홍루|기녀/],
  ['inn', /객잔|주루|객점|주막|점소이/],
  ['cave', /동굴|(?<!용문)석굴|석실|폐관(?!에 들어 보낸|에 든다고|에서 나)/],
  ['daoguan', /(?<!마)도관|삼청전|도교 사원/],
  ['temple', /사찰|법당|대웅전|불당|산사|(?<![계시])절에/],
  ['grave', /무덤|묘지|산소|장례|묘소|성묘/],
  ['manor', /저택|대갓집|안채|장원(?!급제)/],
  ['market', /장터|저잣거리|시장|장날/],
  // 부두·선창의 장면은 성 안이라도 물가 그림이다(2026-12-15 QA: 흑수방 부두 아이의 장면에 성벽이 나왔다)
  ['river', /부두|선창|나루터|포구|뱃전|짐배|짐꾼들이 배/],
  ['sect', /연무장|산문|사문|본산|장문인/],
  // 전장(錢莊)은 돈집이기도 하다. 금고·주인·어음·맡긴 돈·망했다 같은 돈 말이 붙으면 싸움터로 치지 않는다
  ['battlefield', /(?<![가-힣])전장(?!\s*(?:집사|의 집사|의 빚|이다|[가-힣]+의 밥줄|금고|주인|어음|표|이 망|에 맡|에서 빌|돈|의 돈))|싸움터|대군이|진영/],
  ['forest', /숲길|숲속|숲 속|산길|오솔길/],
];
// 그 고장에 꼭 맞는 판이 있는 곳. 전에는 이름 글자 합으로 골라 용문석굴에 산 그림이, 카라코룸에 사막이 나왔다
const BG_PLACE = {
  longmen: ['temple3'], jianzhong: ['cave', 'cave2'], heidian: ['market_night'], guihun: ['gorge'], fengdu: ['gorge'], duogu: ['jungle'], wushan: ['gorge2'], duanchang: ['gorge2'], sanxia: ['river2', 'gorge2'],
  menggu: ['steppe'], helin: ['steppe'], hulun: ['steppe2'], mobei: ['desert3'], dunhuang: ['desert2'], hami: ['desert2'], turfan: ['desert2'], kashi: ['desert2'], bosi: ['desert2'], huoyan: ['desert'], liusha: ['desert3'], yumen: ['desert3'],
  qinghai: ['plateau2'], xizang: ['plateau2'], lasa: ['plateau'], xueshan: ['snow2'], beihai: ['snow'], heilong: ['snow2'], nanman: ['jungle'], miaojiang: ['jungle'], jiaozhi: ['jungle2'], tianzhu: ['jungle2'],
  quanzhou: ['coast2'], guangzhou: ['coast2'], hainan: ['coast2'], macau: ['coast2'], yuegang: ['coast2'], chaozhou: ['coast2'], ningbo: ['coast3'], fuzhou: ['coast3'], zhangzhou: ['coast3'], dengzhou: ['coast3'], jinmen: ['coast'], putuo: ['coast'],
  hanyang: ['coast3'], haidong: ['coast'], dongying: ['coast3'], duima: ['coast'], jingdu: ['town'],
  taihu: ['river3'], xihu: ['river3'], dongting: ['river3'], guilin: ['river3'], chongqing: ['river2'], wanxian: ['river2'], yichang: ['river2'], shanhai: ['pass3'], juyong: ['pass3'], yanmen: ['pass2'], jiayu: ['pass2'],
  yanan: ['village3'], yulin: ['village3'], wudang: ['mountain2'], huashan: ['mountain3'], huangshan: ['mountain3'], beijing: ['town3'], changan: ['town3'], luoyang: ['town2'], hangzhou: ['town2'], suzhou: ['town2', 'market3'], yangzhou: ['town2'] };
// 글이 말하는 자리. 「~에서·~ 앞·~ 안」처럼 지금 서 있는 곳을 말할 때만 배경을 바꾼다(「기루에 드나든다」, 「도전장」 속의 전장은 자리가 아니다).
// 전에는 표의 차례대로 골라, 장터 이야기에 「석굴에서 받은 약」이 한마디 나오면 동굴이 됐다
const BG_HERE = /^\s*$|^[가-힣]{0,3}\s?(?:「|에 흙|에서(?! (?:받|온|나온|가져|왔))|에 (?:들|앉|서|갇|이르|모|끌려|나서|나섰|닿|도착)|앞|안(?:에|의|은|이)|마당|한구석|구석|창살|문간|뒷문|처마)/;
function bgScene(txt) {
  let best = null;
  for (const [key, re] of BG_SCENE) {
    if (!BG_FILES.has(key)) continue;
    for (const m of txt.matchAll(new RegExp(re.source, 'g'))) if (BG_HERE.test(txt.slice(m.index + m[0].length)) && (!best || m.index < best[1])) best = [key, m.index];
  }
  return best;
}
function bgOf(P, cur) {
  if (!window.BG_FILES || !BG_FILES.size) return null;
  const p = window.PLACES2 && PLACES2[P.place], pick = l => l[[...String(P.place || '')].reduce((a, c) => a + c.charCodeAt(0), 0) % l.length];
  const out = p && (p.t === '새외' || BG_OUT[p.r] && p.t !== '산'), home = p && BG_SOUTH.has(p.r) ? 'village_s' : 'village';
  let k = home;
  if (p) k = p.t === '성' || p.t === '진' ? out ? BG_OUT[p.r] : p.t === '성' ? 'town' : home
    : { 산: 'mountain', 물: 'river', 관문: 'pass', 섬: 'coast', 특수: 'gorge' }[p.t] || (p.t === '새외' ? BG_OUT[p.r] || home : home);
  // 그 고장에 정해 둔 판이 있으면 그것(vs0), 없으면 같은 종류의 판 가운데 곳마다 하나
  let vs0 = p && (BG_PLACE[P.place] || []).filter(x => BG_FILES.has(x)); if (vs0 && vs0.length) k = pick(vs0).replace(/\d?(_night)?$/, ''); else vs0 = null;
  if (!BG_FILES.has(k)) k = 'village';
  const q = cur && (cur.q || cur.r), txt = q ? plain([q.ask, q.text, ...((q.lines || []).map(l => l.t))].filter(Boolean).join(' ')) : '';
  const at = q && (typeof q.at === 'string' ? q.at : q.spot);
  let sc = at ? BG_AT.find(([key, re]) => (key === 'home' || BG_FILES.has(key)) && re.test(at)) : bgScene(txt);
  sc = sc && sc[0];
  if (sc === 'manor' && /서당/.test(at || '') && /담 (밑|너머|밖)|담벼락/.test(txt)) sc = 'home'; /* 담 밖에서 엿듣는 아이의 뒤에 부잣집 안뜰이 깔렸다 */
  // 집·마을: 중원은 그 지방 마을, 성 안의 집은 넉넉하면 저택이고 아니면 거리. 새외는 그 땅 그림 그대로
  if (sc === 'home') sc = out ? null : p && p.t === '성' && !/마을|논|들판|우물|방앗간/.test(at) ? (/^집|^처소|^마당|^문 앞/.test(at) && P._wb >= 2 ? 'manor' : 'town') : home;
  // 천산·새외의 교단 자리는 중원 문파 마당이 아니다. 그 땅 그림을 둔다
  if (sc === 'sect' && out) sc = null;
  // 마을 대장간·약방은 마을 안에 있다. 산이나 물가에서만 장터 그림을 빌린다
  if (sc === 'market' && /대장간|약방|의원/.test(at || '') && /^village/.test(k)) sc = null;
  if (sc && sc !== k) { k = sc; vs0 = null; }
  const war = (P.chain && P.chain.id === 'war') || BG_WAR.test(txt), night = BG_NIGHT.test(txt);
  if (war && BG_FILES.has(k + '_war')) return k + '_war';
  if (war && !sc && BG_FILES.has('battlefield')) { k = 'battlefield'; vs0 = null; }
  // 같은 종류의 곳도 고을마다 달라 보이게: 다른 판(<곳>2, <곳>3)이 있으면 곳 이름 글자 합으로 그중 하나를 고정해서 쓴다
  const v = pick(vs0 || [k, k + '2', k + '3'].filter(x => BG_FILES.has(x)));
  if (night && BG_FILES.has(v + '_night')) return v + '_night';
  if (night && BG_FILES.has(k + '_night')) return k + '_night';
  return BG_FILES.has(v) ? v : BG_FILES.has(k) ? k : null;
}
const palCache = new Map();
// 하층민 옷: 색을 바꾼 옷 위에 때 층을 얹는다(얼룩진 큰 반점 + 옷자락 아래로 갈수록 더러움 + 잔 얼룩). 그림마다 같은 무늬가 나오게 고정 난수
const DIRTY = new Set(['e_poor', 'k_poor']);
function grime(a, cloth, w, h) {
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const cell = Math.max(8, Math.round(w / 14)), gw = Math.ceil(w / cell) + 2, gh = Math.ceil(h / cell) + 2, grid = Array.from({ length: gw * gh }, rnd);
  const noise = (x, y) => { const fx = x / cell, fy = y / cell, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0, v = (i, j) => grid[(y0 + j) * gw + x0 + i];
    return (v(0, 0) * (1 - tx) + v(1, 0) * tx) * (1 - ty) + (v(0, 1) * (1 - tx) + v(1, 1) * tx) * ty; };
  let top = h, bot = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (cloth[y * w + x]) { if (y < top) top = y; bot = y; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const k = y * w + x; if (!cloth[k]) continue;
    const blot = Math.max(0, noise(x, y) - 0.55) * 1.6, hem = Math.max(0, (y - top) / Math.max(1, bot - top) - 0.7) * 1.2, speck = rnd() < 0.015 ? 0.25 : 0;
    const dk = Math.min(0.55, blot + hem + speck), i = k * 4;
    // 흙빛(갈색)으로 어둡게
    a[i] = a[i] * (1 - dk) + 70 * dk * 0.6; a[i + 1] = a[i + 1] * (1 - dk) + 55 * dk * 0.6; a[i + 2] = a[i + 2] * (1 - dk) + 35 * dk * 0.6;
  }
}
// 당주 그림 가슴의 빈 네모 표식(원본에 그려진 것). 색을 칠하면 흰 네모로 남아서, 칠하기 전에 양옆 옷감으로 메운다. 값은 그림 크기에 대한 왼쪽·위·오른쪽·아래
const BADGE = { K_sect_dgf: [.548, .229, .669, .265], K_sect_dgf_2: [.598, .220, .667, .242], K_sect_dgf_3: [.637, .225, .744, .260], K_sect_dgm: [.612, .241, .698, .277],
  K_sect_dgm_2: [.443, .230, .621, .285], K_sect_dgm_3: [.624, .220, .747, .271], K_sect_dgm_4: [.503, .245, .653, .291], K_sect_dgm_5: [.585, .260, .689, .297] };
function palSwap(img) {
  const name = img.dataset.pal, toks = String(name).split('+'), hair = HAIR[toks.find(t => HAIR[t])], tone = SKIN[toks.find(t => SKIN[t])], c0 = toks.find(t => t !== 'd' && !HAIR[t] && !SKIN[t]), pal = PAL[c0], band = BAND[c0], vr = VAR[c0], dirt = toks.includes('d') || DIRTY.has(c0), key = img.src + '|' + name;
  img.removeAttribute('data-pal'); img.onload = null;
  if (!pal && !band && !vr && !dirt && !hair && !tone) return;
  if (palCache.has(key)) { img.src = palCache.get(key); return; }
  try {
    const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
    const g = c.getContext('2d'); g.drawImage(img, 0, 0);
    const bg = BADGE[img.src.split('/').pop().split(/[.?]/)[0]];
    if (bg) { const x0 = Math.floor((bg[0] - .018) * c.width), x1 = Math.ceil((bg[2] + .018) * c.width), y0 = Math.floor((bg[1] - .008) * c.height), y1 = Math.ceil((bg[3] + .008) * c.height), r = g.getImageData(x0 - 2, y0, x1 - x0 + 4, y1 - y0 + 1), q = r.data, w = r.width;
      for (let y = 0; y < r.height; y++) for (let x = 2; x < w - 2; x++) { const t = (x - 1) / (w - 3), L0 = y * w * 4, R0 = L0 + (w - 1) * 4; const dk = p => q[p] + q[p + 1] + q[p + 2] < 180, A = dk(L0) ? R0 : L0, B = dk(R0) ? L0 : R0; /* 옷 주름 먹선에서 색을 따오지 않는다 */ for (let j = 0; j < 4; j++) q[L0 + x * 4 + j] = q[A + j] * (1 - t) + q[B + j] * t; }
      g.putImageData(r, x0 - 2, y0); }
    const d = g.getImageData(0, 0, c.width, c.height), a = d.data, cloth = dirt ? new Uint8Array(a.length / 4) : null;
    let amb = null, lab = null, w9 = 1;
    // 물들일 때 옅은 천은 압축 때문에 칸마다 빛깔이 흔들린다. 칸마다 따로 정하면 얼룩지므로, 둘레를 뭉갠 빛깔로 그 천을 칠할지 정한다(2026-12-31)
    let sm = null; if (vr && vr.dye != null) { const c2 = document.createElement('canvas'), W2 = c2.width = Math.max(1, Math.round(c.width / 12)), H2 = c2.height = Math.max(1, Math.round(c.height / 12)), g2 = c2.getContext('2d'); g2.imageSmoothingQuality = 'high'; g2.drawImage(c, 0, 0, W2, H2); const c3 = document.createElement('canvas'); c3.width = c.width; c3.height = c.height; const g3 = c3.getContext('2d'); g3.imageSmoothingQuality = 'high'; g3.drawImage(c2, 0, 0, c.width, c.height); sm = g3.getImageData(0, 0, c.width, c.height).data; }
    const top = Math.floor(c.height * 0.17) * c.width * 4;
    for (let i = 0; i < a.length; i += 4) {
      if (a[i + 3] < 128) continue;
      const r = a[i] / 255, gg = a[i + 1] / 255, b = a[i + 2] / 255, mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), dd = mx - mn + 1e-6;
      const s = (mx - mn) / (mx + 1e-6);
      const h = (mx === r ? (((gg - b) / dd) % 6 + 6) % 6 : mx === gg ? (b - r) / dd + 2 : (r - gg) / dd + 4) / 6;
      let p;
      // 살색(밝고 채도 낮은 붉은 기)은 칠하지 않는다
      const skin = (h < 0.11 || h > 0.97) && s > 0.12 && s < 0.75 && mx > 0.42;
      if (!pal && !band) {
        if (i < top) continue;
        // 때는 손발에도 묻는다(베이지 옷은 살색과 가려지지 않는다). 머리 쪽(위 17%)만 빼고
        if (cloth) cloth[i / 4] = 1;
        // 물들일 때 자주·분홍 천(색상 0.9 위)은 살색으로 보지 않는다. 자주 치마가 살색 보호에 걸려 안 칠해지던 문제
        if (!vr || (skin && !(vr.dye != null && h > 0.9))) continue;
        if (vr.dye != null) {
          // 붉은 천·갈색·가죽·금붙이(색상 0.97~0.14)와 무채색은 그대로, 나머지 색 천(푸른·초록·보라·자주)은 모두 같은 물감으로. 붉은 갈색은 살빛과 맞닿아 얼룩이 졌다
          if (mx <= 0.08) continue;
          let h1 = h, s1 = s; if (s < 0.34) { const r1 = sm[i] / 255, g1 = sm[i + 1] / 255, b1 = sm[i + 2] / 255, m1 = Math.max(r1, g1, b1), n1 = Math.min(r1, g1, b1), d1 = m1 - n1 + 1e-6; s1 = (m1 - n1) / (m1 + 1e-6); h1 = (m1 === r1 ? (((g1 - b1) / d1) % 6 + 6) % 6 : m1 === g1 ? (b1 - r1) / d1 + 2 : (r1 - g1) / d1 + 4) / 6; }
          // 경계에서는 딱 끊지 않고 서서히 섞는다
          w9 = Math.min(1, Math.max(0, (s1 - 0.05) / 0.06)) * (h1 < 0.5 ? Math.min(1, (h1 - 0.14) / 0.03) : Math.min(1, (0.975 - h1) / 0.045)); if (w9 <= 0) continue;
          p = [vr.dye, vr.sk, 1];
        }
        else { if (mx <= 0.05) continue; p = [h, vr.sk, vr.vk]; }
      } else if (band) {
        const [lo, hi, nh, sk, vk, smin, skin, whole] = band; // whole: 머리 쪽까지 칠한다(민머리 승려의 어깨 천)
        if (i < top && !whole || s <= smin || !(lo < hi ? h >= lo && h <= hi : h >= lo || h <= hi) || (skin && mx > 0.55 && s < 0.5)) continue;
        p = [nh, sk, vk];
      } else {
        const keyH = h >= 0.53 && h <= 0.70 ? 1 : h >= 0.23 && h <= 0.42 ? 2 : 0; // 연둣빛 띠(0.23~0.26)도 하의 키 색이다. 0.26부터로 잡아 K_sect_g2m_4의 띠가 문파마다 초록으로 남았다
        // 키 색 그늘(소매 밑·목둘레·바지 주름)은 청록(0.42~0.53)으로 비끼거나 아주 어둡다. 바로 칠하지 않고 아래에서 둘레의 키 색을 따라 칠한다
        if (i >= top && ((h >= 0.42 && h < 0.53 && s > 0.12 && mx > 0.03) || (keyH && mx > 0.02 && (mx <= 0.10 || (s > 0.10 && s <= 0.18))))) { (amb || (amb = [])).push(i); continue; }
        if (s <= 0.18 || mx <= 0.10 || !keyH) continue;
        p = pal[keyH - 1]; (lab || (lab = new Uint8Array(a.length / 4)))[i / 4] = keyH;
      }
      const ns = Math.min(1, s * p[1]), nv = Math.min(1, mx * p[2]), k = Math.floor(p[0] * 6) % 6, f = p[0] * 6 - Math.floor(p[0] * 6);
      const P_ = nv * (1 - ns), Q = nv * (1 - f * ns), T = nv * (1 - (1 - f) * ns);
      const [R, G, B] = [[nv, T, P_], [Q, nv, P_], [P_, nv, T], [P_, Q, nv], [T, P_, nv], [nv, P_, Q]][k];
      if (sm) { a[i] += (R * 255 - a[i]) * w9; a[i + 1] += (G * 255 - a[i + 1]) * w9; a[i + 2] += (B * 255 - a[i + 2]) * w9; } else { a[i] = R * 255; a[i + 1] = G * 255; a[i + 2] = B * 255; }
      if (cloth) cloth[i / 4] = 1;
    }
    // 둘레(위·아래·좌·우 14px 안)에 칠한 키 색이 있는 그늘만 그 키의 팔레트로 칠한다. 머리칼·장식의 푸른 기는 둘레에 키 색이 없어 그대로
    if (amb && lab) {
      const W = c.width;
      for (const i of amb) {
        const q = i / 4; let hit = 0;
        for (let d = 1; d <= 14 && !hit; d++) hit = lab[q - d * W] || lab[q + d * W] || ((q % W) >= d && lab[q - d]) || ((q % W) + d < W && lab[q + d]) || 0;
        if (!hit) continue;
        const r = a[i] / 255, gg = a[i + 1] / 255, b = a[i + 2] / 255, mx = Math.max(r, gg, b), s = (mx - Math.min(r, gg, b)) / (mx + 1e-6), p = pal[hit - 1];
        const ns = Math.min(1, Math.max(s, 0.2) * p[1]), nv = Math.min(1, mx * p[2]), k = Math.floor(p[0] * 6) % 6, f = p[0] * 6 - Math.floor(p[0] * 6);
        const P_ = nv * (1 - ns), Q = nv * (1 - f * ns), T = nv * (1 - (1 - f) * ns);
        const [R, G, B] = [[nv, T, P_], [Q, nv, P_], [P_, nv, T], [P_, Q, nv], [T, P_, nv], [nv, P_, Q]][k];
        a[i] = R * 255; a[i + 1] = G * 255; a[i + 2] = B * 255;
        if (cloth) cloth[q] = 1;
      }
    }
    if (cloth) grime(a, cloth, c.width, c.height);
    if (hair) hairPass(a, c.width, c.height, hair);
    if (tone) skinPass(a, c.width, c.height, tone);
    g.putImageData(d, 0, 0);
    const url = c.toDataURL('image/png'); palCache.set(key, url); img.src = url;
  } catch (e) { /* file:// 등에서 캔버스가 막히면 키 색 그대로 둔다 */ }
}

// ---------- 한 생의 끝 기록 ----------
function recordEnding(P, e) {
  const before = unlockLevels();
  const firstEnd = !rec.endings[e.name];
  const newA = [...P.ach].filter(a => !rec.achs[a]), was = L.PAST ? JSON.parse(JSON.stringify({ lives: rec.lives, achs: rec.achs, endings: rec.endings, reached: rec.reached, causes: rec.causes })) : null;
  if (P.causeKind) { rec.causes = rec.causes || {}; rec.causes[P.causeKind] = (rec.causes[P.causeKind] || 0) + 1; } // 어떻게 죽었는가도 유품을 연다
  rec.lives++;
  rec.endings[e.name] = { g: e.grade, c: (rec.endings[e.name] || { c: 0 }).c + 1 };
  // 33단계: 대표 엔딩 말고도 이 생이 닿은 결말(시나리오 결말·다른 갈래)을 따로 모은다. 처음 닿은 것은 엔딩 화면 도장에 「처음」을 붙인다
  const R0 = rec.reached = rec.reached || {}, newEnds = [];
  for (const x of [...(e.arcs || []).filter(a => !a.under), ...(e.reached || [])]) if (x.n !== e.name) { if (!R0[x.n] && !rec.endings[x.n]) newEnds.push(x.n); R0[x.n] = { g: x.g, c: (R0[x.n] || { c: 0 }).c + 1 }; }
  for (const a of P.ach) rec.achs[a] = (rec.achs[a] || 0) + 1;
  if (!rec.origins.includes(P.origin.id)) rec.origins.push(P.origin.id);
  for (const t of P.traits) if (!L.MINOR_IDS.has(t.id) && !L.isHidden(P, t) && !rec.traits.includes(t.id)) rec.traits.push(t.id);
  rec.legends.push(L.legendOf(P)); if (rec.legends.length > 300) rec.legends.shift();
  rec.last = L.lastOf(P);
  // 새로 열린 항목은 켜 둔다(9-59). 단계만 오른 것은 켜고 끈 상태를 그대로 둔다
  const opened = UNLOCKS.filter((u, i) => u.lv() > before[i]); for (const u of opened) if (!before[UNLOCKS.indexOf(u)]) rec.on[u.id] = true;
  save();
  return { firstEnd, newA, newEnds, opened, past: was ? L.PAST.gain(was, rec) : null, summary: L.summary(P) };
}

// ---------- 기록 한 줄 목록 ----------
// P.log의 해마다 카드에서 줄을 꺼낸다. 각 줄은 { age, year, place, m, t, cls }
function allLines(P, exclude) { const out = []; for (const c of P.log) for (const l of c.lines) if(!exclude||!exclude.has(l))out.push({ age: c.age, year: c.year, place: c.place, m: l.m, t: l.t, cls: l.cls || '', full: l.full, _tt: l._tt, _sp: l._sp }); return out; }
const plain = t => String(t || '').replace(/<[^>]+>/g, '');
// 갈림길 본문을 고른 뒤 기록에 다시 찍는 일(말투 바꿈 때문에 글자가 조금 다르다)을 잡는다: 따옴표·공백을 뺀 앞 30자
// 방금 물은 글이 앞머리만 달리 하여(가게 소개가 붙거나 이름이 끼어) 기록에 다시 적힌 것인가. 문장 셋 이상이고 열에 일곱이 물음에 있으면 같은 글이다(2026-12-31 손 플레이: 장면을 통째로 두 번 읽었다)
// 방금 읽은 글로 시작하는 물음은 읽은 데를 떼고 잇는다. 벼랑에서 길을 고른 뒤 「나부산 벼랑 어딘가에 붉은 꽃이 피었다고 한다」가 처음부터 다시 나왔다(2026-12-31 손 플레이)
const goOn = (t, seen) => { const s = String(t || ''); let cut = 0; const re = /[.!?…]+["”]?\s+/g; let m; const old = (seen || []).map(x => plain(x).replace(/\s+/g, ' ')); const has = x => { const y = plain(x).replace(/\s+/g, ' ').trim(); return y.length >= 12 && old.some(o => o.includes(y)); };
  while ((m = re.exec(s))) { const e = m.index + m[0].length, h = s.slice(0, e); if (!has(h)) break; if ((plain(h).match(/["“”]/g) || []).length % 2 === 0) cut = e; } return cut ? s.slice(cut) : s; };
const aside = (t, q) => { const m = /class="say-by" data-by="([^"]+)"/.exec(String(t)); return !!m && /^(?:[^.!?]{0,60}[.!?…]\s*)?<i class="say-by"[^>]*><\/i>\s*["“][^"”]+["”]\s*$/.test(String(t).replace(/<i class="nv-yr"><\/i>/g, '')) && !plain(q.text || '').includes(m[1]) && !((q.who || q.npc || {}).name === m[1]) && !(q.options || []).some(o => String(o[0]).includes(m[1])) && !/^(내가|나는)/.test(plain(t)); };
const retold = (t, q) => { const bare = s => s.replace(/[\s"“”'⁠⁣]/g, ''), l = plain(String(t || '')).split(/[.!?…]+/).map(bare).filter(s => s.length >= 4), b = bare(plain(String(q || ''))); return l.length >= 3 && l.filter(s => b.includes(s)).length >= l.length * .7; };
const sameHead = t => { const s = plain(String(t || '').split('<div class="sense">')[0]).replace(/[\s"“”'⁠⁣.,…!?]/g, ''); return s.length >= 30 ? s.slice(0, 30) : ''; };
// 다음 갈림길이 같은 일의 이어짐인가: 같은 제목, 또는 같은 상대
const sameThread = (a, b) => { if (!a || !b || b.notice || b.input) return false; if (a.ask === b.ask) return true; const p = a.who || a.npc; return !!p && (b.who === p || b.npc === p); };
// ---------- 장면 글 강조: 사람·세력·곳 이름을 굵게, 갈래마다 다른 색으로(index.html .hi-n/.hi-f/.hi-p) ----------
// 곳 이름은 세 글자 이상과 지역 이름, 그리고 낱말과 헷갈리지 않는 이름난 두 글자만 쓴다(이해·장사·진정·대리 같은 지명은 뺀다)
const HI_PLACE_OK = new Set(['태산', '화산', '형산', '항산', '숭산', '천산', '황산', '황하', '장강', '태호', '서호', '낙양', '항주', '성도', '금릉', '무창', '양양', '계림', '곤명', '돈황', '난주', '북경', '묘강', '귀곡', '독곡', '검총', '풍도']);
const HI_FAC_SKIP = new Set(['의가', '연합', '철방']);
let hiBase = null, hiNames = [];
function hiTerms() {
  if (hiBase) return hiBase;
  const m = new Map(), W = window;
  for (const f of W.FACTIONS || []) if (f.n && f.n.length >= 2 && !/\s/.test(f.n) && !HI_FAC_SKIP.has(f.n)) m.set(f.n, 'f');
  for (const w of ['마교', '사파', '정파', '관부', '관군']) m.set(w, 'f');
  for (const p of Object.values(W.PLACES2 || {})) {
    if (p.n && (p.n.length >= 3 || HI_PLACE_OK.has(p.n)) && !m.has(p.n)) m.set(p.n, 'p');
    if (p.r && !m.has(p.r)) m.set(p.r, 'p');
  }
  return (hiBase = m);
}
// 지금 장면에 나오는 사람 이름을 정한다(story()가 그릴 때마다 부른다)
function hiSet(names) { hiNames = [...new Set((names || []).filter(n => n && n.length >= 2))]; hiMood = new Map(); }
// 관계가 움직인 사람은 이름 색으로만 비춘다(따뜻해짐 w, 차가워짐 c). "벗이 되었다"처럼 말로 선언하지 않는다
let hiMood = new Map();
function hiMoodSet(list) { hiMood = new Map(list || []); for (const [n] of hiMood) if (n && n.length >= 2 && !hiNames.includes(n)) hiNames.push(n); }
// 대사는 서술과 한 줄에 몰아넣지 않는다: 따옴표로 묶인 말은 제 줄로 떼어 놓고, 누가 한 말인지 이름표를 단다(2026-12-04 사용자: 화자가 잘 안 보인다)
// 화자 찾기: ① 「노인이 말했다.」 같은 꼬리표(이름표가 되고 문장은 빠진다) ② 대사 바로 앞 문장의 주어(이름·호칭·「내가」) ③ 「그가 말했다」의 「그」는 앞서 나온 사람
// ctx는 한 장면 안에서 이어진다(앞 장의 「할아버지가…」 뒤 「그가 말했다」). 바로 앞이 대사면 이름표 없이 이어 말한 것으로 둔다
const SPK_ROLES = ['어른', '약재상', '포목상', '비단장수', '소금장수', '쌀장수', '장사치', '장사꾼', '태감', '찬모', '객주', '선주', '봇짐장수', '숯장이', '나무꾼', '염부', '우물지기', '대행수', '도사공', '도감', '십장', '청지기', '훈장', '행수', '사자', '분타주', '타주', '당주', '향주', '채주', '장궤', '점주', '포쾌', '고참', '동료', '교두', '교관', '표두', '쟁자수', '마부', '사공', '뱃사공', '하녀', '머슴', '노비', '과부', '처녀', '총각', '중매쟁이', '매파', '법사', '무당', '점쟁이', '악사', '기녀', '광대', '상단주', '주인장', '영감님', '사범', '아재비', '여승', '행자', '시동', '서동', '산적', '두령', '채주', '형', '동생', '오빠', '누나', '삼촌', '숙부', '이모', '고모', '외숙', '사촌', '아재', '할아범', '꼬마', '아우', '부하', '수하', '제자', '손님', '장군', '대협', '선배', '후배', '노사', '대사', '진인', '할아버지', '할머니', '아버지', '어머니', '아비', '어미', '아이', '사내', '노인', '노파', '주인', '스승', '사부', '사형', '사제', '사매', '사저', '사숙', '사백', '형님', '누이', '언니', '오라비', '소년', '소녀', '여인', '아낙', '장정', '상인', '의원', '포졸', '포두', '관리', '도사', '스님', '노승', '승려', '청년', '낭인', '무사', '장문인', '문주', '방주', '교주', '대인', '공자', '소저', '부인', '아가씨', '점소이', '주모', '두목', '도적', '산적', '거지', '노인장', '장로', '호법', '사신', '표사', '객', '나그네', '사냥꾼', '어부', '농부', '대장장이', '약초꾼', '선비', '서생', '아낙네', '동무', '벗', '친구', '사람', '놈', '녀석', '여자', '남자', '노장', '장수', '병사', '군관', '현령', '자객', '살수', '도인', '비구니', '할멈', '영감', '아저씨', '아주머니', '총관', '집사', '하인', '시녀', '계집', '사또', '우두머리', '촌장', '이장', '약방 주인', '책방 주인', '주정뱅이', '술꾼', '불량배', '왈패', '패거리', '심부름꾼', '전도사', '경전지기', '아전', '여관 주인', '객잔 주인', '상대', '이웃', '막내', '형제', '졸개', '조카', '며느리', '아들', '딸', '할미', '무인', '원수', '사위', '손자', '손녀', '아내', '남편', '장인', '장모', '문지기', '수문장', '보초', '관원', '나졸', '군졸', '선원', '뱃사람', '애', '꼬맹이', '유모', '마님', '나리', '도령', '도련님', '아씨', '사장', '형수', '제수', '동서', '식객', '가솔', '하객', '구경꾼', '노름꾼', '술손님', '거간', '중개인', '전주', '대장', '부대장', '부두목', '향도', '길잡이', '안내인', '문도', '제자들', '동문', '사질', '사손', '사조', '태사부', '방장', '주지', '대주', '조장', '대원', '수비', '역졸', '노복', '종', '마름', '지주', '소작인', '장꾼', '행상', '약장수', '떠돌이', '거렁뱅이', '광부', '목수', '석수', '도공', '숙수', '요리사', '서기', '역관', '통역', '사신', '관주', '무관 관주', '국주', '표국주', '장주', '방장', '총표두', '추격자', '지현', '현감', '사또'];
// 그녀만 가리키는 호칭: 「그가」를 풀 때 건너뛴다
const SPK_FEM = /^(며느리|딸|할미|아내|손녀|장모|유모|아씨|형수|제수|어머니|어미|할머니|할멈|노파|누나|누이|언니|이모|고모|아주머니|아낙|아낙네|여인|소녀|아가씨|처녀|과부|부인|소저|사저|사매|여승|비구니|하녀|시녀|기녀|주모|계집|여자|매파|무당|마님|엄마)$/;
function spkHe(ctx, fem, plural) {
  const h = (ctx.hist || []).slice().reverse(), c = h.concat(ctx.mention ? [ctx.mention] : [], ctx.last ? [ctx.last] : []);
  // 그녀: 여자 호칭을 먼저, 그다음 성별을 모르는 이름. 그: 여자 호칭이 아닌 사람
  if (fem) return c.find(x => SPK_FEM.test(x)) || c.find(x => !SPK_ROLES.includes(x) && !/(꾼|졸|병|병졸|놈|사내|장정|두목|총각|도령)$/.test(x)) || null; // 사내 일꾼(가마꾼)은 그녀로 잇지 않는다
  const pl = x => x.length >= 3 && /들$/.test(x) && !/아들$/.test(x); // 「그」는 여럿(하인들)이 아니고, 「그들」은 여럿이다(아들은 여럿이 아니다)
  if (plural) return c.find(pl) || c[0] || null;
  return c.find(x => !SPK_FEM.test(x) && !pl(x)) || c.find(x => !pl(x)) || null;
}
function spkNote(ctx, w) { if (!w || w === '나' || w === '누군가') return; ctx.last = w; const h = ctx.hist || (ctx.hist = []); const i = h.indexOf(w); if (i >= 0) h.splice(i, 1); h.push(w); if (h.length > 6) h.shift(); }
let jobs9 = 0; const spkJobs = () => { if (jobs9 || !window.CAREERS) return; jobs9 = 1; for (const c of window.CAREERS) if (c.n && c.n.length >= 2 && !SPK_ROLES.includes(c.n)) SPK_ROLES.push(c.n); }; /* 생업의 이름도 사람이다. 「구경 온 방사가」를 놓치면 앞 문장의 「사형제들」이 말한 것이 된다 */
function spkIsRole(st, ctx) { spkJobs(); const b = String(st).replace(/(님들|님|들)$/, ''); return b && b !== st && spkIsRole(b, ctx) || (ctx.names || []).includes(st) || SPK_ROLES.some(r => st === r || (r.length >= 2 && st.endsWith(r) && st.length <= r.length + 2)); }
const SPK_VERB = '물었다|말했다|대답했다|답했다|중얼거렸다|외쳤다|덧붙였다|입을 열었다|소리쳤다|속삭였다|되물었다|일렀다|타일렀다|말을 이었다|웃으며 말했다|소리를 질렀다|말을 건넸다|말을 꺼냈다';
const SPK_TAG = new RegExp(`^([가-힣]{1,8}(?: [가-힣]{1,6})?)(?:이|가|은|는|께서) (?:다시 |낮게 |조용히 |작게 |크게 |먼저 |천천히 |나직이 |불쑥 |웃으며 |혀를 차며 )?(?:${SPK_VERB})\\.$`);
function spkResolve(w, ctx) { w = String(w).replace(/ (하나|둘|셋|한 명|한 분)$/, '').replace(/^(한|어떤|웬|저|이|그) (?=[가-힣])/, '').replace(/^[가-힣]+(에서|에게|에|으로|로|와|과|며|고|서|의) /, ''); if (w === '누군' || w === '누' || w === '누구') return '누군가'; if (/^(하나|그중|그중 하나|다른|다른 하나|다른 이|하나는)$/.test(w)) return ctx.mention || '누군가'; if (w === '자') return '그자'; if (/^(그쪽|그이|그분|그 사람)$/.test(w)) return spkHe(ctx, false); if (/^(사람|한 사람)$/.test(w)) return '누군가'; if (/^(내|나|저|제)$/.test(w)) return '나'; if (w === '그') return spkHe(ctx, false); if (w === '그들') return spkHe(ctx, false, true); if (w === '그녀') return spkHe(ctx, true); return w; }
// 문장의 주어: 첫 주어를 잡되, 「~하자·~는데·~고」로 절이 넘어가면 뒤 절의 주어로 바꾼다(「내가 고개를 들자 노인이 웃었다」→ 노인)
function spkWho(w, ctx) {
  const m = w.replace(/[,.!?…]+$/, '').match(/^([가-힣]+?)(이|가|은|는|께서|도)$/) || (/^(내가|나는|나도|제가|저는)$/.test(w) ? [w, w.slice(0, 1)] : null);
  if (!m) return undefined;
  const st = m[1];
  if (/^(내|나|제|저)$/.test(st)) return '나';
  if (st === '그') return spkHe(ctx, false);
  if (st === '그녀') return spkHe(ctx, true);
  if (st === '누군' || st === '사람' || st === '누' || st === '누구') return '누군가';
  if (st === '상대' || st === '상대방') return ctx.first || undefined; // 「상대는 옥운이었다」의 「상대」는 이름이 아니다. 이 일의 그 사람이다
  if (st === '목소리') return '목소리'; // 모습 없이 들리는 말(마공의 속삭임)
  if (/^(그쪽|그이|그분)$/.test(st)) return spkHe(ctx, false);
  if (spkIsRole(st, ctx) || (ctx.hist || []).includes(st)) return st; // 앞에서 말한 사람(「빚쟁이」)은 다시 주어로 나와도 사람이다
  return undefined;
}
const SPK_SAYV = /(말했다|물었다|웃었다|외쳤다|속삭였다|소리쳤다|중얼거렸다|혀를 찼다|불렀다|투덜댔다|투덜거렸다|울먹였다|수군거렸다|수군댔다|비웃었다|대답했다|답했다|되물었다|졸랐다|한숨을 쉬었다|고개를 저었다|입을 열었다|말을 이었다|덧붙였다|일렀다|타일렀다|소리를 질렀다|웃음을 터뜨렸다|울음을 터뜨렸다|코웃음을 쳤다|빈정거렸다|으르렁거렸다|호통쳤다|다그쳤다|재촉했다|우겼다|빌었다|애원했다)\.$/;
// 몸짓(「침을 뱉었다」「어깨를 으쓱했다」)의 주어는 사람이다
const SPK_BODY = /(?:^|\s)(?:(?:고개|어깨|손|눈|눈살|입|입술|침|코|혀|무릎|손뼉|눈썹|턱|이마|가슴|주먹|이|목청|머리)(?:을|를)|한숨을|콧방귀를) [가-힣 ]{0,12}(었다|았다|였다|했다|쳤다|뀌었다)\.$/;
const SPK_GSTOP = /^(소리|목소리|말|그것|이것|저것|무엇|누구|아무|모두|다들|하나|둘|셋|몇|눈|손|입|얼굴|발|몸|마음|목|귀|코|피|칼|검|문|해|달|바람|비|불|물|땅|하늘|길|배|말|술|등|종이|편지|글|기운|숨|가슴|머리|고개|어깨|팔|다리|이|눈물|웃음|침묵|분위기|소문|기척|그림자|안개|연기|빛|냄새|같|함께|그중|하나|다른|모두들|사람들|누구|아무도|그쪽|여기|거기|저기|오늘|어제|내일|이제|그때|처음|마침)$/;
// 여럿을 묶은 이름(「사형제들」). 「아들」은 한 사람이다
const spkMany = w => /(들|모두)$/.test(String(w)) && !/아들$/.test(w);
function spkSubject(sent, ctx) {
  sent = String(sent).replace(/([가-힣])\([^()]{1,12}\)(?=[가-힣])/g, '$1'); // 2026-12-08 「곽평(옆집 아이)이 손짓했다」: 이름 뒤 괄호 풀이 때문에 주어를 놓쳐 앞 문장의 「어른들」이 화자가 되었다
  let who, open = true, prev = '';
  for (const w of sent.split(/\s+/).slice(0, 16)) {
    if (w === '종이') { prev = w; continue; } /* 「종이 한 봉」의 종이는 종이라는 사람이 아니다 */
    let r = spkWho(w, ctx);
    // 「옥학 진인이」: 띄어 쓴 도호·법명 뒤 호칭만 주어로 잡혀 이름 칸이 「진인」이 되던 것(2026-12-14 사용자). 앞 낱말이 이름이면 붙여서 한 사람으로 본다
    if (r && /^(진인|도장|도사|대사|선사|사태|스님|신니|노사)$/.test(r) && /^[가-힣]{1,4}$/.test(prev) && !SPK_ROLES.includes(prev) && !/(의|와|과|한|던|은|는|을|를)$/.test(prev)) r = prev + ' ' + r;
    // 「아낙 하나가」: 수를 세는 말이 주어면 앞 낱말이 그 사람이다
    if (r === undefined && /^(하나|둘|셋|한 명|몇)(가|이)$/.test(w) && (spkIsRole(prev, ctx) || /^[가-힣]+(인|장이|쟁이|꾼|지기)$/.test(prev) /* 「구경 온 기예인 하나가」: 표에 없는 생업도 사람이다. 놓치면 앞 문장의 사형제들이 말한 것이 된다 */)) r = prev === '사람' ? '누군가' : prev;
    if (r === undefined && /^(하나|한 명)가$/.test(w) && /^(|그중|그 중|중|다른|또|가운데)$/.test(prev) && ctx.many) r = /^사람/.test(ctx.many) ? '누군가' : ctx.many.replace(/들$/, ''); // 「마부들이 앉았다. 그중 하나가 손목을 잡았다.」: 여럿이 아니라 그 한 사람이다
    if (r && spkMany(r)) ctx.many = r;
    // 「우두머리 장석이」: 직함 뒤에 이름이 오면 그 직함은 이 사람이다
    if (r && r !== '나' && prev && prev !== r && SPK_ROLES.includes(prev) && (ctx.names || []).includes(r)) (ctx.alias || (ctx.alias = {}))[prev] = r;
    // 주어가 아니어도 이름이나 호칭이 나오면 기억해 둔다(「할머니를 따라」 뒤의 「그가」)
    if (r === undefined && (SPK_ROLES.includes(w.replace(/[,.!?…]+$/, '')) || (ctx.names || []).includes(w.replace(/[,.!?…]+$/, ''))) && w.replace(/[,.!?…]+$/, '').length >= 2 && !/^(사람|놈|녀석)$/.test(w)) { const b = w.replace(/[,.!?…]+$/, ''); ctx.mention = b; ctx.mNow = ctx.mNow === undefined || ctx.mNow === b ? b : null; }
    else if (r === undefined) { const b = w.replace(/[,.!?…]+$/, '').replace(/(을|를|의|에게|께|와|과|하고|한테)$/, ''); if (b !== w && b.length >= 2 && spkIsRole(b, ctx) && !/^(사람|놈|녀석)$/.test(b)) { ctx.mention = b; ctx.mNow = ctx.mNow === undefined || ctx.mNow === b ? b : null; } }
    prev = w.replace(/[,.!?…]+$/, '');
    if (r !== undefined && open) { who = r; open = false; }
    if ((/(자|고|는데|은데|니|며|면서|어서|아서|때|지만|더니|다가)[,]?$/.test(w) || /^(순간|찰나|참에|무렵|즈음|사이|뒤|후|때에|순간에|틈에)[,]?$/.test(w)) && r === undefined) open = true;
  }
  if (!who && (SPK_SAYV.test(sent) || SPK_BODY.test(sent))) { const ws = sent.split(/\s+/), ok = x => x && !SPK_GSTOP.test(x[1]) && !/(다|었|았|였|했|찾아|아가|어가)$/.test(x[1]) && !/^(칼끝|칼날|칼등|창끝|검끝|화살|벽돌|돌멩이|발끝|손끝|주먹|피|불길|파도)$/.test(x[1]); let g = ws.slice(0, 3).map(w => w.match(/^([가-힣]{2,5})(이|가|께서)$/)).find(ok); if (!g) { const c = sent.match(/([가-힣]{2,4}) (?:하나|한 명|한 분|한 사람)(?:이|가) /); const n = c && c[1].replace(/의$/, ''); if (n && n.length >= 2 && (spkIsRole(n, ctx) || (SPK_SAYV.test(sent) && !/(나자|하자|되자|오자|가자|서자|들자|지자|리자|치자|르자|고|며|면|니|서)$/.test(n)))) g = [c[0], n]; } // 「삼류로 보이는 정파 첩자가 지나가며 말했다.」: 말하는 꼬리 바로 앞 절의 주어(꾸밈말이 길어 앞 세 낱말 밖에 있다)
    if (!g && SPK_SAYV.test(sent)) { const k = ws.findIndex(w => /(며|면서|고|서)$/.test(w)); const lim = k > 0 ? k : ws.length - 1; for (let q = Math.min(lim, 10) - 1; q >= 3 && !g; q--) { const mm = ws[q].match(/^([가-힣]{2,5})(이|가|께서)$/); if (ok(mm)) g = mm; } } if (ok(g)) who = g[1]; }
  return who || null;
}
// 문장 가운데 낀 대사(「그가 "왜?" 하고 물었다.」)는 대화창이 대사와 꼬리를 따로 쪼개 「하고 물었다.」만 한 장으로 남았다.
// 「그가 물었다. "왜?"」로 돌려 꼬리가 이름표가 되게 한다. 꼬리가 다른 일로 이어지면(「하고 흉내 내자 웃었다」) 건드리지 않는다
function dlgInlineQ(s) {
  return s.replace(/(?<=^|[.!?…”"]\s)(\s*)([^."“”!?…<>\s][^."“”!?…<>]{0,59}?|)\s*["“]([^"“”<>]{1,140})["”]\s?(하고만|하고|하며|라고|고만|고|라며|며)\s([^."“”!?…<>]{1,40}?다)\./g, (m, pre, a, q, j, v) => {
    let verb = v.trim();
    if (/(자|니|면|는데|더니|다가|지만) /.test(verb)) return m;
    if (/^(고만|하고만)$/.test(j)) verb = /^(했다|말했다)$/.test(verb) ? '한마디만 했다' : `한마디만 하고 ${verb}`;
    else if (/^(고|라고)$/.test(j)) verb = /^(했다|말했다)$/.test(verb) ? '말했다' : `말하고 ${verb}`;
    const q2 = /[.!?…~]$/.test(q.trim()) ? q.trim() : q.trim() + '.';
    if (!a.trim()) return /^(말했다|물었다|되물었다|외쳤다|소리쳤다|대답했다|답했다|한마디만 했다)$/.test(verb) ? `${pre}"${q2}"` : `${pre}"${q2}" 그러고는 ${verb}.`; // 말머리가 없으면 대사가 앞에 선다
    return `${pre}${a.trim()} ${verb}. "${q2}"`;
  });
}
// 장면 대본이 알려 준 화자(engine/events/act.js L.SAID). 긴 대사를 나눈 앞 장도 첫머리로 찾는다
function saidBy(tk) {
  const l = typeof LIFE !== 'undefined' && LIFE.SAID; if (!l || !l.length) return null;
  const t = String(tk).replace(/^["“]|["”]$/g, '').replace(/[\u2060\u2063]/g, '').trim(); if (!t) return null;
  for (let i = l.length - 1; i >= 0; i--) if (t.length >= 6 ? l[i].t.trim().startsWith(t) : l[i].t.trim() === t) return l[i];
  return null;
}
function dlg(html, ctx) {
  ctx = ctx || {}; if (html) dlg.text = ctx.text = ((ctx.text || '') + ' ' + String(html).replace(/<[^>]+>/g, '')).slice(-1500);
  // 말만 전하는 꼬리표(「노인이 말했다.」「내가 물었다.」)는 따로 한 줄을 차지하지 않고 대사 위 이름표가 된다
  return String(html || '').split(/(<[^>]+>)/).map(s => {
    if (s[0] === '<') { const by = /class="say-by" data-by="([^"]+)"/.exec(s); if (by) ctx.by = by[1]; return s; } // 덧붙는 한마디의 화자(engine/events/choice.js asCue)
    s = dlgInlineQ(s);
    const toks = s.match(/"[^"<>]{2,}"|“[^”<>]{2,}”|[^"“”]+|["“”]/g) || [];
    let out = '', held = '', prevQ = false;
    toks.forEach((tk, i) => {
      if (ctx.cnt && i > 0 && toks[i - 1].trim()) ctx.cnt.n++;
      const isQ = /^["“].{2,}["”]$/s.test(tk);
      if (!isQ) {
        const parts = tk.split(/(?<=[.!?…])(\s+)/);
        for (const x of parts) {
          if (!x.trim()) { if (held) held += x; else out += x; continue; }
          if (held) { out += held; held = ''; }
          const tm = x.trim().match(SPK_TAG);
          if (tm && !/^[가-힣]+(이|가|은|는) /.test(tm[1])) { const w = spkResolve(tm[1], ctx); if (w) { held = x; ctx.tag = w; ctx.subj = null; ctx.sm = null; continue; } }
          ctx.tag = null; ctx.afterQ = false; ctx.mNow = undefined; { const pm = x.trim().match(/^(?:[가-힣]+ )?([가-힣]{2,6}?)(?:였다|이었다|이다)\.$/); if (pm && spkIsRole(pm[1], ctx)) { spkNote(ctx, pm[1]); ctx.mention = pm[1]; } } // 「집법사였다.」: 나타난 사람을 기억해 다음 「그가」로 잇는다
          let sb = spkSubject(x.trim(), ctx); if (!sb && SPK_SAYV.test(x.trim()) && !/^[^\s]+(이|가|은|는|께서) /.test(x.trim())) sb = ctx.prevSubj || null; ctx.carry = sb ? null : ctx.subj && ctx.mNow === undefined && !SPK_SAYV.test(x.trim()) ? ctx.subj : null; ctx.subj = sb; ctx.prevSubj = sb; spkNote(ctx, sb); ctx.sm = sb || SPK_SAYV.test(x.trim()) ? null : ctx.mNow !== undefined ? (ctx.mNow && ctx.mNow !== '나' ? ctx.mNow : null) : ctx.sm || null;
          if (!sb && /^(나를|내게|나에게|내 쪽)/.test(x.trim()) && ctx.lastSpk && !/^(나|누군가|목소리)$/.test(ctx.lastSpk)) ctx.carry = ctx.lastSpk; // 「나를 보더니 허리에 손을 얹었다.」: 주어 없이 나를 향한 몸짓은 방금 말한 그 사람의 것
          out += x;
        }
        if (tk.trim()) prevQ = false;
        return;
      }
      // 바로 앞이 대사였으면(서술 없이 말이 이어지면) 주고받는 말로 본다: 앞앞 사람이 받는다
      // 긴 대사를 나눈 뒤 장(첫머리 U+2063)은 앞 장과 같은 사람이 이어 말한다
      if (tk.charAt(1) === '\u2063') { const w = ctx.lastSpk || null; (ctx.seq = ctx.seq || []).push(w); if (held) { if (!w) out += held; held = ''; } out = out.replace(/\s+$/, ''); ctx.tag = null; ctx.subj = null; ctx.sm = null; ctx.carry = null; ctx.afterQ = true; prevQ = true; out += `<span class="dq${w === '나' ? ' me' : ''}"${w ? ` data-spk="${w}"` : ''}>${w ? `<i class="spk">${w}</i>` : ''}<span class="dqt">${tk.replace('\u2063', '')}</span></span>`; return; }
      const consec = prevQ || ctx.afterQ, told = ctx.by ? null : saidBy(tk);
      if (told) dlg.near = ctx.prevSubj && ctx.prevSubj !== '나' && !spkMany(ctx.prevSubj) && spkIsRole(ctx.prevSubj, ctx) ? ctx.prevSubj : ''; /* 대본이 이름을 먼저 부른 사람을 글은 무엇이라 불렀나(「약재상이 와서」) */
      if (told) { ctx.scr = 1; ctx.by = told.who; if (told.n) (ctx.person || (ctx.person = {}))[told.who] = told.n; }
      // 서술 없이 말이 이어지면 주고받는 말이다: 앞앞 사람이 받고, 처음 주고받는 자리면 나와 그 사람이 주고받는다
      // 2026-12-08 사용자: 이름표·색 막대 대화창이 쓰레기 같다 → 소설처럼. 앞 서술(꼬리표·주어)로 누가 말하는지 드러나면 이름을 따로 달지 않고, 짐작해 붙인 화자만 작게(cue)
      const named = !ctx.by && !!(ctx.tag || (!consec && ctx.subj));
      let who = ctx.by || ctx.tag || (consec ? null : ctx.subj) || (consec && !(ctx.scr && !told) /* 대본이 말한 사람을 적어 주는 장면에서 이름 없이 나온 말은 딴 사람 말이다. 정찰에서 돌아온 사람의 말이 「나」로 떴다(2026-12-31) */ ? ctx.other || (ctx.lastSpk && ctx.lastSpk !== '나' && ctx.lastSpk !== '누군가' && ctx.lastSpk !== '목소리' ? '나' : null) : null);
      // 글이 대사로 바로 시작하면(「"긴말 필요 없다."」) 이 일의 상대가 먼저 입을 연 것이다
      // 「곽위와 마주 섰다.」처럼 주어 없이 한 사람만 마주한 장면 뒤의 말은 그 사람 말이다
      // 「"누가 그 책을 찾으라 했소?" 고융은 대답 대신 칼을 뽑았다.」: 말 뒤에 상대가 대꾸하는 몸짓이 오면 그 말은 내 말이다. 고융의 이름패가 붙었다(2026-12-31)
      if (!who && !consec && answered(tk)) who = '나';
      if (!who && !consec && ctx.sm && !/^(제자|사람|상대|손님|무인|아들|딸)$/.test(ctx.sm)) who = ctx.sm;
      if (!who && !consec && ctx.carry) who = ctx.carry; // 「그녀가 은자를 깨물었다. 이빨 자국이 남았다. "가짜다."」
      if (!who && !consec && ctx.first && ctx.cnt && !ctx.cnt.n && !out.trim()) who = ctx.first;
      if (who && !told && !named && spkMany(who)) who = null; // 여럿이 한목소리로 말하는 일은 글이 그렇게 적었을 때뿐이다. 짐작으로는 붙이지 않는다(「사형제들: 내 밑으로 오너라」, 2026-12-31 사용자)
      dlg.person = ctx.person || null;
      if (who && !told && ctx.alias && (ctx.alias[who] || ctx.alias[who.replace(/님$/, '')])) who = ctx.alias[who] || ctx.alias[who.replace(/님$/, '')]; // 「할아버지」가 이 일의 그 사람(손정)이면 이름으로
      if (who === '나' && tk.charAt(1) === '\u2060') who = ctx.first || (ctx.lastSpk !== '나' && ctx.lastSpk) || spkHe(ctx, false) || null; // 남의 말 표식(engine/events/act.js)이 붙은 대사는 내 말이 아니다(「다리를 저는 표사가」의 「저는」을 나로 읽었다, 2026-12-24)
      (ctx.seq = ctx.seq || []).push(who);
      if (held) { out += held; held = ''; } // 「노인이 말했다.」 같은 꼬리표도 글로 남긴다(소설체)
      out = out.replace(/\s+$/, '');
      ctx.tag = null; ctx.subj = null; ctx.sm = null; ctx.carry = null; ctx.afterQ = true; ctx.by = null;
      spkNote(ctx, who);
      if (who && who !== ctx.lastSpk) { ctx.other = ctx.lastSpk || null; ctx.lastSpk = who; }
      const me = who === '나';
      out += `<span class="dq${me ? ' me' : ''}${!who && consec ? ' cont' : ''}${who && !named ? ' cue' : ''}"${who ? ` data-spk="${who}"` : ''}>${who ? `<i class="spk">${who}</i>` : ''}<span class="dqt">${tk}</span></span>`;
      prevQ = true;
    });
    if (ctx.cnt && toks.some(t => t.trim())) ctx.cnt.n++;
    if (held) out += held;
    return out;
  }).join('');
}
function dlgCtx(names, first, pool) {
  const alias = {};
  // 이 일에 나오는 사람의 호칭(「약방 할아버지」의 할아버지)은 그 사람 이름으로 읽는다. 한 호칭이 둘에게 걸리면 쓰지 않는다
  for (const n of pool || []) { if (!n || !n.name) continue; const rw = `${n.role || ''} ${n.title || ''}`; for (const r of SPK_ROLES) if (r.length >= 2 && rw.includes(r)) alias[r] = alias[r] && alias[r] !== n.name ? '' : n.name; }
  // 「노인」「할머니」「아저씨」 같은 두루 부르는 말은 이 일에 그 나이·성별인 사람이 하나뿐일 때 그 사람으로 읽는다
  const Pn = P_(), GEN = [[/^(노인|영감|할아버지|노인장|할아범|늙은이|노옹)$/, 'm', 50], [/^(노파|할머니|할멈)$/, 'f', 50], [/^(아저씨|사내)$/, 'm', 20], [/^(아주머니|아낙|여인)$/, 'f', 20], [/^(아이|꼬마|동무|녀석)$/, '*', -15], [/^(소년|사내아이)$/, 'm', -15], [/^(소녀|계집아이)$/, 'f', -15]];
  for (const w of SPK_ROLES) for (const g of GEN) { if (alias[w] !== undefined || !g[0].test(w)) continue;
    const fit = (pool || []).filter(n => { try { const a = npcAge(n, Pn) || 0; return n && n.name && (g[1] === '*' || (roleSex(n).sex === 'f' ? 'f' : 'm') === g[1]) && (g[2] < 0 ? (n.age != null ? n.age > 0 && n.age <= -g[2] : /(아이|꼬마|동무|소년|소녀|또래|도령|동자)$/.test(n.role || '') && !/사범|교두|관주|사부|스승|훈장|주인|장로|어른/.test(n.role || '')) : a >= g[2]); } /* 나이를 안 정한 어른(무관 사범)은 어린 주인공 곁에서 열다섯으로 어림된다. 그 어른을 '아이'로 읽지 않는다(2026-12-08 UI QA: 옆 무관 아이들의 놀림이 사범 이름표로) */ catch (e) { return false; } }); if (fit.length === 1) alias[w] = fit[0].name; }
  return { names: names.concat([first], (pool || []).map(n => n && n.name)).filter(Boolean), /* 이 일의 상대 이름도 사람으로 읽는다(2026-12-08 QA: 「마옥란이 … 그가」의 그를 앞의 「아이」로 읽음) */ last: first || null, first: first || null, cnt: { n: 0 }, alias, seq: [] };
}
// 이름칸의 말(이름·호칭)이 가리키는 사람. 이 장면의 사람 → 아는 사람 → 줄거리의 사람 순으로 찾는다.
// 못 찾으면 얼굴을 지어내지 않는다(nopic). 「상대」「담평」 같은 말로 새 사람을 만들어 톱 든 목수, 약초꾼을 세우던 것(2026-12-25 사용자)
const SAY_REL = { 사부: ['스승'], 사부님: ['스승'], 스승: ['스승'], 스승님: ['스승'], 아버지: ['아버지'], 아버님: ['아버지'], 아빠: ['아버지'], 어머니: ['어머니'], 어머님: ['어머니'], 엄마: ['어머니'], 아내: ['배우자'], 남편: ['배우자'], 부인: ['배우자'], 할아버지: ['조부모'], 할머니: ['조부모'],
  형: ['형제자매'], 형님: ['형제자매', '의형제'], 누나: ['형제자매'], 누이: ['형제자매'], 언니: ['형제자매'], 오빠: ['형제자매'], 오라버니: ['형제자매'], 아우: ['형제자매', '의형제'], 동생: ['형제자매'], 아들: ['자식'], 딸: ['자식'], 제자: ['제자'], 사형: ['사형'], 사저: ['사저'], 사제: ['사제'], 사매: ['사매'], 사숙: ['사숙'], 사백: ['사백'], 사고: ['사고'] };
const SAY_F = /(어머니|어머님|엄마|어미|아내|부인|할머니|할멈|할미|노파|누나|누이|언니|딸|딸아이|사저|사매|사고|여자|여인|소녀|처녀|새댁|아낙|아낙네|아주머니|과부|아씨|아가씨|주모|여두목|여승|비구니)$/, SAY_M = /^(아버지|아버님|아빠|남편|할아버지|형|오빠|오라버니|아들|사형|사제)$/;
// 여럿이거나 모습이 없는 말: 얼굴을 세우지 않는다
const SAY_NOBODY = /(들|목소리|소리|편지|쪽지|방문|소문)$|^(상대|상대방|누군가|사람|모두|다들|무리|일행|이쪽|저쪽|저편|하나|수련|아래|위|주사위|그자|자|놈|녀석|막내|주인|제자)$/;
// 나이·성별만 말하는 말: 수수한 마을 사람이면 된다
const SAY_FOLK = /(노인|영감|노파|할멈|할미|할머니|할아버지|아이|꼬마|소년|소녀|사내|사내아이|여인|여자|아낙|아낙네|아주머니|아저씨|아재|처녀|총각|새댁|청년|젊은이|동무|이웃|과부|아비|어미)$/;
const SAY_SECT = /(장로|장문인|사형|사저|사제|사매|사숙|사백|사고|사조|교두|사범|당주|각주|대주|단주|향주|호법|조장|동문|가주|교주|방주|부교주)$/;
// 이 대사 바로 뒤에 상대의 대꾸(대답 대신·고개를 끄덕)가 오는가. 장마다 끊어 보이므로 온 글에서 찾는다
function answered(tk) {
  if (typeof cur === 'undefined' || !cur) return false; const q = cur.q || {}, r = cur.r || {}, full = plain([q.text, ...(r.lines || []).map(l => l && l.t)].filter(Boolean).join(' ')), s = plain(tk).trim(), i = s.length > 3 ? full.indexOf(s) : -1;
  return i >= 0 && /^\s*[가-힣]{1,8}(?: [가-힣]{1,6})?[은는이가] (?:대답 대신|대답하지 않|대답을 못|대꾸하지 않|고개를 끄덕)/.test(full.slice(i + s.length));
}
function speakerPerson(P, s, pool, person) {
  s = String(s || ''); pool = (pool || []).filter(Boolean); const bs = (P && P.bonds) || [], live = b => b.alive !== false;
  const told = (person || dlg.person || {})[s]; if (told) return told;
  const nm = pool.find(n => n.name === s) || bs.find(b => b.name === s && live(b)) || bs.find(b => b.name === s); if (nm) return nm;
  if (/^(상대|상대방)$/.test(s)) return pool[0] || { role: s, _cap: s, nopic: true };
  // 줄거리(전쟁·연쇄 사건)에만 있는 사람
  for (const c of [P && P.chain].concat((P && P.chains) || [])) { const l = c && c.n && typeof c.n === 'object' ? Object.values(c.n) : [], x = l.find(n => n && n.name === s); if (x) return x; }
  const rel = SAY_REL[s]; if (rel) { const x = pool.concat(bs).find(b => live(b) && (b.rels || []).some(r => rel.includes(r)) && !(SAY_F.test(s) && b.sex === 'm') && !(SAY_M.test(s) && b.sex === 'f')); if (x) return x; }
  if (s.length >= 2) { const x = pool.find(n => `${n.role || ''} ${n.title || ''}`.includes(s)) || bs.find(b => live(b) && (b.rels || []).includes(s)); if (x) return x; }
  const none = { role: s, _cap: s, nopic: true }; if (!s || SAY_NOBODY.test(s)) return none;
  const f = P && P.member && L.facDef(P.member.fid);
  // 문파의 자리 이름(「장로」「가주 남궁위」): 글이 「청성파의 장문인」처럼 어느 문파인지 말하면 그 문파 사람, 다른 세력 이름이 섞여 있어 알 수 없으면 얼굴을 세우지 않는다
  const seat = s.replace(/ [가-힣]{2,4}$/, '');
  if (SAY_SECT.test(seat)) {
    const t = String(dlg.text || ''), hit = FACTIONS.filter(x => t.includes(x.n)), by = hit.find(x => new RegExp(x.n + '의 (?:[가-힣]+ )?' + seat.replace(/[^가-힣 ]/g, '')).test(t)), g = by || (f && hit.every(x => x.id === f.id) && !/저쪽|이쪽|맹우|이웃 문파/.test(t) ? f : null);
    return g ? { role: seat, fid: g.id, sex: SAY_F.test(seat) ? 'f' : 'm', realm: 1, _cap: s } : none;
  }
  if (SAY_FOLK.test(s)) return { role: s, sex: SAY_F.test(s) ? 'f' : 'm', age: /(할멈|할미|할머니|노파|노인|영감|할아버지)$/.test(s) ? 68 : undefined, _cap: s };
  const w = npcClasses({ role: s }, P, 30), top = Math.max(...Object.values(w)), k = Object.keys(w).find(c => w[c] === top);
  return top >= 20 && k !== 'civ' ? { role: s, sex: SAY_F.test(s) ? 'f' : 'm', _cap: s } : none; // 의원·포졸·대장장이처럼 하는 일이 또렷한 말만 그 일의 그림을 쓴다
}
const speakerFace = (P, n, q) => !n || n.nopic ? null : npcFace(n._cap ? { role: n.role, fid: n.fid, sex: n.sex, age: n.age, realm: n.realm } : n, P, q);
// 도가·불가 사람의 이름표: 「도호 옥운 · 이강」(2026-12-25 사용자). 본이름을 모르면 도호만
function daoText(n) {
  if (!n || !n.name) return ''; const f = n.fid && L.facDef(n.fid), k = f && (f.rel === '불' ? '법명' : f.rel === '도' ? '도호' : ''), sec = n.secular && n.secular !== n.name ? n.secular : '';
  return k && !n.v2id && (sec || / (진인|도장|대사|사태)$/.test(n.name)) ? `${k} ${n.name}${sec ? ' · ' + sec : ''}` : n.name;
}
const daoMe = P => { const f = P.dharma && P.member && L.facDef(P.member.fid), k = f && (f.rel === '불' ? '법명' : f.rel === '도' ? '도호' : ''); return P.dharma ? `${k ? k + ' ' : ''}${P.dharma}${P.name && P.name !== P.dharma ? ' · ' + P.name : ''}` : P.name || ''; };
function hiText(html) {
  const m = new Map(hiTerms());
  const V9 = window.V4 && window.V4.page; if (V9) for (const [w, k] of V9.terms()) if (!m.has(w)) m.set(w, k); // v4는 무공과 물건도 가린다(v4/page.js)
  for (const n of hiNames) if (!V9 || V9.person(n)) m.set(n, 'n');
  if (!m.size) return html;
  const re = new RegExp('(?<![가-힣])(?:' + [...m.keys()].sort((a, b) => b.length - a.length).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')', 'g'); // 낱말 가운데는 칠하지 않는다. 「천강북두진」의 강북이 땅 이름으로 칠해졌다
  const out = String(html || '').split(/(<[^>]+>|「[^」<]*」)/).map(s => s[0] === '<' || s[0] === '「' && !m.has(s.slice(1, -1)) /* 무공과 특성의 이름은 통째로만 칠한다 */ ? s : s.replace(re, w => `<b class="hi-${m.get(w)}${m.get(w) === 'n' && hiMood.get(w) ? ' hi-' + hiMood.get(w) : ''}">${w}</b>`)).join('');
  return V9 ? curl(V9.money(out)) : out;
}
// 따옴표 두 꼴(" "와 “ ”)이 한 화면에 섞였다. 걷는 화면의 글은 둥근 따옴표 하나로 그린다. 태그 안은 건드리지 않는다
const curl = h => { let on = false; return h.split(/(<[^>]+>)/).map(s => s[0] === '<' ? s : s.replace(/["“”]/g, c => { on = c === '“' ? true : c === '”' ? false : !on; return on ? '“' : '”'; })).join(''); };

// ---------- 진행 ----------
// 화면은 hooks로 받는다.
//  onAsk(q) → Promise<답>        갈림길(q.ask, q.text, q.options, q.who/npc, q.input)
//  onResult(r) → Promise          갈림길 직후의 결과 { title, pick, lines, deltas, face }
//  onTick(kind)                   'month' | 'year' | 'start'
//  onEnd(e, rec)                  생의 끝
// 자동 기한은 실제로 흐른 달 수로 센다(P.month는 사건 순서에 따라 앞뒤로 흔들린다). 달 틱이 없는 어린 해는 해 틱에서 열두 달을 뺀다
const autoTick = (P, k) => { if (P.autoLeft == null) return; if (k === 'month') { P.autoLeft--; P._autoMT = true; } else { if (!P._autoMT) P.autoLeft -= 12; P._autoMT = false; } };
// 큰 화면을 보다가 자동을 켜면 엔진은 남은 조각을 내지 않는다. 그때 화면을 거둔다
const closeTalk = (g, seg) => { if (g.auto && seg.full && window.LeadTalk && window.LeadTalk.open) window.LeadTalk.close(); };
const Game = {
  P: null, speed: 1, paused: false, auto: false, hooks: null,
  // 자동 진행: 성향(L.AUTO_STYLES)과 기한(나이). 기한이 차면 자동을 끄고 다음 갈림길에서 멈춘다
  setAuto(P, on, style, years) {
    this.auto = !!on; if (!P) return; P.auto = this.auto;
    if (on) { P.autoStyle = style == null ? null : style; P.autoUntil = years ? P.age + years : null; P.autoLeft = years ? Math.round(years * 12) : null; P._autoMT = false;
      if (L._in && L._in.say) L._in.say(P, `▸ 자동 진행: ${style == null ? '운에 맡긴다' : L.AUTO_STYLES[style].k}${years ? `, ${(years < 1 ? L.nativeN(Math.max(1, Math.round(years * 12))) + ' 달' : L.yearsWord(years))}` : ', 끝까지'}`, 'pick', P.month); }
    else { P.autoUntil = null; P.autoLeft = null; }
  },
  autoCheck(P) {
    if (!this.auto || !P || P.autoLeft == null || P.autoLeft > 0) return;
    this.setAuto(P, false);
    if (L._in && L._in.say) L._in.say(P, '자동 진행의 기한이 찼다. 다시 직접 고른다.', 'muted', P.month);
    this.hooks && this.hooks.onAutoEnd && this.hooks.onAutoEnd();
  },
  // 한 번 쉴 때 40ms보다 짧게 쉴 수 없으므로, 50배에서는 남은 시간을 다음 달로 넘겨 여러 달을 한 번에 흘린다
  async wait(ms, run = this.run) { let t = this.speed >= 50 ? this.carry || 0 : 0; while (t < ms || this.paused || this.hold) { if (this.run !== run) return; await sleep(40); if (!this.paused && !this.hold) t += 40 * this.speed; } /* hold: 성장 카드가 떠 있는 동안(멈춤 단추와 따로) */ this.carry = t - ms; },
  async start(hooks, opts) {
    this.hooks = hooks; this.paused = false;
    if (window.MuhyubResume) { MuhyubResume.prime(); MuhyubResume.clear(); } // 새 생을 시작하면 이어하던 생은 버린다
    const settings = Object.assign(buildOpts(), opts || {}); if (settings.custom && Number.isFinite(settings.custom.seed)) settings.seed = settings.custom.seed;
    const successor = settings.successor, person = successor && (successor.previous.bonds || []).find(n => n.id === successor.id), inheritedFace = person && { id: npcFace(person, successor.previous), sex: person.sex, lookStage: faceStage(npcLook(person.age, person.realm)) };
    const P = this.P = L.create(settings); if (inheritedFace && inheritedFace.id) P._inheritedFace = inheritedFace; P.auto = this.auto; P.quietSkip = !!rec.quietSkip;
    return this.drive(hooks, P, L.run(P), opts);
  },
  // 이어하기(ui/resume.js): 해가 바뀐 자리에서 담아 둔 생을 그 해 첫머리부터 다시 흘린다
  async resume(hooks, P) {
    this.hooks = hooks; this.paused = false; this.P = P;
    this.auto = !!P.auto; P.quietSkip = !!rec.quietSkip;
    P._resume = 1; // engine/life.js LIFE.run: 태어남을 건너뛰고 LIFE.live로
    return this.drive(hooks, P, L.run(P), null, P._yearState && P._yearState.safe ? { value: { tick: 'checkpointResume' }, done: false } : null);
  },
  async drive(hooks, P, gen, opts, initial) {
    const run = this.run = (this.run || 0) + 1;
    const advance = a => { if (window.MuhyubResume) MuhyubResume.boundary(null); return gen.next(a); };
    let r = initial || advance(), ticks = 0, carry = null;
    hooks.onTick && hooks.onTick('start');
    while (!r.done) {
      if (this.run !== run) return; // 새 생이 시작되면 이전 진행은 멈춘다
      this.currentValue = r.value;
      if (window.MuhyubResume) MuhyubResume.boundary(P, r.value && r.value.tick);
      if (this.auto && L.AUTO && !(this.demo && !this.demo.hit)) {
        const value = r.value || {}, q = value.talk ? { ask: value.talk.title || '', tax: value.talk.tax, cat: value.talk.cat } : value;
        const why = (value.ask || value.talk || value.combat) && L.AUTO.reason(P, q);
        if (why) { this.setAuto(P, false); P.autoStop = { why, year: P.year, month: P.month, ask: q.ask || '' }; hooks.onAutoEnd && hooks.onAutoEnd(); if (L._in && L._in.say) L._in.say(P, why, 'muted', P.month); }
      }
      let ans;
      if (window.Outing && window.Outing.open && !(r.value && r.value.outing)) window.Outing.hide(); // 나들이 밖의 조각이 오면 비켜선다
      if (L.CUT) { await L.CUT.flush(P,{fast:this.auto || this.speed>=50 || this.demo && !this.demo.hit,cancelled:()=>this.run!==run}); if(this.run!==run)return; }
      // 손으로 겨루는 판(v2/combat): 엔진이 {combat: 명세}를 내면 화면이 판을 띄우고 결과 단계를 돌려준다. 자동 진행·점검용 빨리 감기·화면 없음이면 null(엔진이 굴림으로 정한다)
      if (r.value && r.value.combat) {
        let res = null;
        if (!this.auto && hooks.onCombat && !(this.demo && !this.demo.hit)) { hooks.onTick && hooks.onTick('ask'); res = await hooks.onCombat(r.value.combat, P); }
        if (this.run !== run) return;
        r = advance(res); continue;
      }
      // 주연과 마주 앉는 장면(v2/leadtalk.js): 고를 것이 있으면 고른 번호를 돌려준다. 자동·빨리 감기면 엔진이 고른다
      if (r.value && r.value.talk) {
        let res = null;
        demoTalk(this, P, r.value.talk, hooks); if (!this.auto && hooks.onTalk && !(this.demo && !this.demo.hit)) { hooks.onTick && hooks.onTick('ask'); res = await hooks.onTalk(r.value.talk, P); }
        if (this.run !== run) return; closeTalk(this, r.value.talk);
        r = advance(res); continue;
      }
      // 장 표지(v2/chapter.js): 보고 넘기기만 한다. 자동·빨리 감기면 띄우지 않는다
      if (r.value && r.value.chapter) { if (!this.auto && !P.quietSkip && (hooks.onChapter || window.ChapterCard) && !(this.demo && !this.demo.hit)) { hooks.onTick && hooks.onTick('ask'); await (hooks.onChapter ? hooks.onChapter(r.value.chapter) : window.ChapterCard.show(r.value.chapter)); } if (this.run !== run) return; r = advance(null); continue; }
      // 가게와 선물(v2/market.js): 진열을 보여 주고 고른 행동을 돌려준다. 자동·빨리 감기면 엔진이 고른다
      if (r.value && r.value.market) { let res = null; if (!this.auto && window.Market && !(this.demo && !this.demo.hit)) { hooks.onTick && hooks.onTick('ask'); res = await window.Market.show(r.value.market, P); } if (this.run !== run) return; r = advance(res); continue; }
      // 나들이(v2/outing.js): 곳을 고르고 객잔·노름방·손놀이를 한다. 자동·빨리 감기면 그 자리에서 접는다
      if (r.value && r.value.outing) { let res = null; if (!this.auto && window.Outing && !(this.demo && !this.demo.hit)) { hooks.onTick && hooks.onTick('ask'); res = await window.Outing.show(r.value.outing, P); } if (this.run !== run) return; r = advance(res); continue; }
      if (r.value && r.value.ask) {
        hooks.onTick && hooks.onTick('ask');
        const q = r.value, snap = carry ? carry.snap : L.snapshot(P), from = new Set(P.log.flatMap(c=>c.lines||[]));
        // 2026-12-08 같은 일(같은 사건·같은 상대)의 다음 갈림길이 곧바로 이어지면, 그 사이에 생긴 일을 따로 창으로 띄우지 않고 다음 갈림길 첫 장 머리(q.lead)에 붙인다.
        // 바뀐 것(deltas)은 첫 갈림길의 스냅샷부터 세어 마지막 결과에 한꺼번에 적는다
        if (carry) { if (carry.lines.length) q.lead = { pick: carry.pick, lines: carry.lines }; carry = null; }
        const face = npcFace(q.who || q.npc, P, q);
        // 점검용 빨리 감기: 목표 나이(필요하면 얼굴 있는 갈림길)까지는 아무거나 고른다
        const D = this.demo, skip = D && !D.hit && (P.age < D.age || (D.face && !face) || D.st === 'full' || D.st === 'talk' || D.st === 'way');
        if (D && !D.hit && !skip) { D.hit = true; hooks.onDemo && hooks.onDemo(D); }
        if (skip) { const a0 = q.input ? null : Math.floor(Math.random() * q.options.length); traceAsk(P, q, a0, '빨리감기'); r = advance(a0); continue; }
        this.autoCheck(P);
        if (P.walks && !this.auto && typeof q.text === 'string' && !q._talk) { q.text = goOn(q.text, this.seen9); this.seen9 = (this.seen9 || []).slice(-3).concat(q.text); }
        if (P.walks && Array.isArray(q.options)) q.options = q.options.map(o => Array.isArray(o) && /^◆ /.test(o[0]) ? [o[0].slice(2), ...o.slice(1)] : o);
        ans = this.auto ? (q.input ? null : L.autoPick(P, q.options, Math.random)) : D && D.st === 'res' && !D.done ? (D.done = true, 0) : await hooks.onAsk(q, face);
        if (this.run !== run) return;
        traceAsk(P, q, ans, this.auto ? '자동' : '직접');
        if (this.auto && hooks.onAuto) hooks.onAuto(q, ans);
        P.fxNotes = []; const late0 = new Set(P._sayLater || []); if (P.walks) P._hush = []; r = advance(ans);
        // 2026-12-15 플레이 QA: 고른 뒤 곧바로 싸움이 열리면 싸움 전에 빈 「그 일은 그렇게 끝났다」가 뜨고, 싸움이 끝난 뒤 승패·상처는 결과창 없이 지나갔다.
        // 고른 갈래에 딸린 싸움은 먼저 치르고, 그 뒤까지 생긴 일을 한 결과창에 모은다
        // 고른 일이 곧바로 장면(대본)으로 이어지는 때도 같다. 장면을 먼저 보고, 그 앞에 빈 결과창을 띄우지 않는다(2026-12-26)
        let talked = 0;
        while (r.value && (r.value.combat || r.value.talk)) {
          let cres = null; const tk = r.value.talk, hook = tk ? hooks.onTalk : hooks.onCombat;
          if (tk) demoTalk(this, P, tk, hooks);
          if (!this.auto && hook && !(this.demo && !this.demo.hit)) { hooks.onTick && hooks.onTick('ask'); cres = await hook(tk || r.value.combat, P, { snap }); if (tk) talked = tk.full ? 2 : talked || 1; }
          if (this.run !== run) return; if (tk) closeTalk(this, tk);
          r = advance(cres);
        }
        const notes = P.fxNotes.slice();
        // 다음 멈춤까지 엔진을 돌린 뒤 무엇이 바뀌었는지 센다
        // 22단계: 고른 일은 대화창에서 끝맺는다. 다음 갈림길이 곧바로 이어져도 그 사이에 생긴 일을 먼저 보여 주고,
        // 아무것도 바뀌지 않았어도 사건이 끝났으면 끝맺는 한 줄을 띄운다. 직접 고른 결과는 빠르기와 상관없이 계속을 누를 때까지 남는다
        const hushed = P._hush || []; P._hush = null;
        if (hooks.onResult) {
          const nextAsk = !!(r.value && r.value.ask);
          const qHeads = [q.text, q._text0].map(sameHead).filter(Boolean);
          const lines = allLines(P,from).filter(l => l.cls !== 'pick' && !(P.walks && retold(l.t, q.text)) && l.cls !== 'qtext' /* 방금 읽은 물음을 결과에 다시 펴지 않는다 */ && !/class="nv-yr"/.test(l.t) /* 해마다의 한마디는 이 일의 결과가 아니다(engine/relationships/npcsay.js) */ && !l._tt /* 말을 주고받으며 이미 읽은 글(engine/relationships/talkturn.js) */ && l.cls !== 'world' && !(P.walks && l.m && q.month && l.m > q.month && /class="say-by"/.test(l.t)) && !(P.walks && aside(l.t, q)) /* 이 일과 상관없는 사람이 같은 달에 건넨 말도 끼지 않는다 */ /* 뒷달에 딴 사람이 건넨 말이 앞 장면의 끝에 끼지 않는다 */ && plain(l.t).trim() !== plain(q.text).trim() && !(plain(l.t).length > 60 && qHeads.includes(sameHead(l.t))));
          if (P.walks) { /* 결과에 뒷달의 일이 이어 붙으면 언제 일인지 먼저 적는다. 「횃불을 들었다」 바로 뒤에 「고뿔에 걸려 자리보전을 했다」가 붙었다(2026-12-31 손 플레이) */ const at0 = (q.year || lines.length && lines[0].year || P.year) * 12 + (q.month || 0); let seen9 = 0; for (let i = 0; i < lines.length; i++) { const l = lines[i], d9 = l.m && l.year && q.month ? l.year * 12 + l.m - at0 : 0; if (d9 > seen9 && !['world', 'opts', 'intro', 'bout'].includes(l.cls)) { lines.splice(i++, 0, { t: d9 - seen9 === 1 ? '한 달이 지났다.' : `${['', '', '두', '석', '넉', '다섯', '여섯', '일곱', '여덟', '아홉', '열', '열한'][d9 - seen9] || '여러'} 달이 지났다.`, cls: '', m: l.m, year: l.year }); seen9 = d9; } } }
          const pick = typeof ans === 'string' ? ans : q.options[ans] ? q.options[ans][0] : '';
          const deltas = L.diff(P, snap);
          // 지도 화면: 고른 일의 결과가 뒷달 칸으로 밀려 있거나(engine/life.js _sayLater), 같은 생에서 한 번 나온 글이라 빠졌으면 창에는 「그 일은 그렇게 끝났다」만 남았다(2026-12-31 한 생 손 테스트: 하오문에 드는 날). 밀린 글은 지금 읽히고, 빠진 글은 달리 읽을 것이 없을 때만 되살린다
          const back = []; if (P.walks && !this.auto) { for (const x of P._sayLater || []) if (!late0.has(x) && !['pick', 'opts', 'qtext', 'world', 'intro'].includes(x.cls) && !/class="nv-yr"/.test(x.t)) { x._tt = 1; back.push({ t: x.t, cls: x.cls || '', m: x.m }); } if (!lines.length && !back.length) for (const x of hushed) if (x.cls !== 'world' && plain(x.t).trim() !== plain(q.text).trim()) back.push({ t: x.t, cls: x.cls || '', m: q.month }); lines.push(...back); }
          if (q.notice || (talked && !lines.length && (talked === 1 || !deltas.length)) /* 바뀐 것은 장면의 끝 장에서 이미 보았다 */ || (!lines.length && !deltas.length && (nextAsk || this.auto || q.input))) continue; // 이어지는 갈림길(싸움의 결단 등)만 있으면 그대로 넘어간다
          { const keep = lines.filter(l => !['world', 'opts', 'intro', 'pick', 'bout'].includes(l.cls) && !/^(고를 수 있던 길|상대: )/.test(plain(l.t)));
            if (!this.auto && nextAsk && sameThread(q, r.value) && !/["“]/.test(plain(keep.map(l => l.t).join(' '))) && plain(keep.map(l => l.t).join(' ')).length <= 160) { carry = { snap, pick, lines: keep }; continue; } } // 대사가 섞인 결과는 대사창 그대로 보인다
          if (P.walks) this.seen9 = [q.text, lines.map(l => l.t).join(' ')];
          if (!this.auto) await hooks.onResult({ title: q.ask, pick, lines: P.walks ? allLines(P, from).filter(l => l.cls === 'pick').concat(lines) : lines /* 지도 화면은 고른 뒤 일어난 일을 적은 줄도 읽힌다(v2/index.html pastPick) */, deltas, notes, face, month: q.month, cont: nextAsk, spot: q.at }); // spot: 결과 배경이 갈림길과 같은 자리에 머문다(2026-12-14 명절 잔치 화면 QA: 장원 안뜰이 결과에서 거리로 바뀜). r.at은 v2 화면이 줄 번호로 쓴다
          else if (hooks.onAutoResult) hooks.onAutoResult({ title: q.ask, pick, lines, deltas, face });
          if (this.run !== run) return;
        }
        continue;
      }
      if (this.demo && !this.demo.hit) {
        if ((this.demo.st === 'idle' || this.demo.st === 'way' && demoWay(P)) && P.age >= this.demo.age) { this.demo.hit = true; this.paused = true; hooks.onDemo && hooks.onDemo(this.demo); }
        else { r = advance(ans); continue; }
      }
      if (r.value && (r.value.tick === 'inherit' || r.value.tick === 'checkpointResume')) { if (window.MuhyubResume) MuhyubResume.boundary(P, r.value.tick === 'inherit' ? 'inherit' : 'month'); hooks.onTick && hooks.onTick('resume', ticks); await this.wait(110, run); }
      else if (r.value && r.value.tick === 'month') { ticks++; if (this.auto) autoTick(P, 'month'); this.autoCheck(P); hooks.onTick && hooks.onTick('month', ticks); if (!r.value.road) this.roadSkip = false; await this.wait((r.value.road && !this.roadSkip && window.WAY ? window.WAY.month * (this.auto ? 0.5 : 1) : P.age < 6 ? 40 : 110) + (!this.auto && hooks.readMs ? hooks.readMs(P) : 0), run); }
      else if (r.value && r.value.tick === 'year') { if (this.auto) autoTick(P, 'year'); this.autoCheck(P); if (window.MuhyubResume && !this.demo && P.alive) MuhyubResume.save(P, { auto: this.auto }); hooks.onTick && hooks.onTick('year'); await this.wait(120, run); }
      r = advance(ans);
    }
    if (window.Outing && window.Outing.open) window.Outing.hide();
    if (this.demo && !this.demo.hit && this.demo.tries++ < 40) { this.demo.seed++; seedRandom(this.demo.seed); return this.start(hooks, opts); } // 목표 나이 전에 죽으면 다시
    if(L.CUT)await L.CUT.flush(P,{fast:this.auto || this.speed>=50,cancelled:()=>this.run!==run});
    hooks.onTick && hooks.onTick('end');
    await this.wait(800, run);
    if (this.run !== run) return;
    const info = recordEnding(P, r.value);
    if (window.MuhyubResume) MuhyubResume.clear(); // 끝난 생은 이어할 수 없다
    hooks.onEnd && hooks.onEnd(r.value, info);
  },
};

// ---------- 화면 공용 글귀 ----------
const roleText = P => { if (P.age < 10) return '어린 날'; const f = P.member && L.facDef(P.member.fid), c = P.career && L.careerDef(P.career); const post = (P.posts || []).slice().sort((x, y) => ({ 맹주: 3, 부맹주: 2, 호법: 1 }[y.k] || 0) - ({ 맹주: 3, 부맹주: 2, 호법: 1 }[x.k] || 0))[0], pt = post ? ` · ${L.facDef(post.fid).n} ${post.k}` : ''; return f ? `${f.n} · ${L.rankName(P)}${pt}` : post && !P.force ? pt.slice(3) : P.force ? `${P.force.name} ${L.forceTitle(P)}` : c ? `${c.n} · ${c.lad[P.rung]}` : P.age >= 18 ? L.roninTitle(P) : '어린 날'; };
// 처음 하는 사람을 위한 설명(9-58)
const GUIDE = [
  '한 사람의 일생을 태어날 때부터 지켜본다. 시간은 저절로 흐르고, 멈춤·빠르기를 고를 수 있다.',
  '갈림길이 오면 고른다. 고른 결과와 바뀐 것(명성·재산·경지·인연…)이 바로 보인다.',
  '열다섯이 되면 앞으로 몇 해를 어떻게 보낼지 정하고, 열두 살부터 지도에서 갈 곳을 고를 수 있다.',
  '죽으면 한 생이 끝난다. 이룬 일이 업적으로 남고, 업적이 다음 생의 「타고날 것」을 연다.',
];
const TIP = {
  realm: '삼류·이류·일류는 싸움 실력을 종합한 호칭이다. 절정 → 초절정 → 화경 → 현경 → 생사경부터 깨달음의 경지이며, 초입·완숙·극으로 깊어진다',
  ww: '전투력: 싸움 실력을 하나로 센 값. 경지가 오르면 크게 뛴다. 절정 하나가 일류 여럿을 당해 내고, 화경 앞에서는 머릿수가 뜻을 잃는다',
  fame: '명성: 강호에 이름이 알려진 정도. 무명소졸에서 시작한다',
  plan: '방침: 한 해를 무엇에 쓸지. 수련·생업·유랑 등에 따라 크는 것과 만나는 일이 달라진다',
  speed: '시간 빠르기. 멈추고 다시 흐르게 할 수 있다',
  auto: '켜면 갈림길에서 멈추지 않고 아무것이나 고른다',
};
// 시작 화면의 「타고날 것」: 아직 하나도 안 열렸으면 목록 대신 한 줄로
function unlockIntro(render) { const open = UNLOCKS.filter(u => u.open()).length; return open ? render() : `<p style="opacity:.75;font-size:14px;grid-column:1/-1;margin:0">지난 생의 업적으로 「타고날 것」이 열린다. 지금은 열린 것이 없다.</p>`; }
const guideHTML = cls => `<ol class="${cls || 'guide'}">${GUIDE.map(g => `<li>${g}</li>`).join('')}</ol>`;
const bodyText = P => { const wv = LIFE.woundView && LIFE.woundView(P); const b = wv ? wv.main + (wv.more ? ` 외 ${['', '한', '두', '세', '네'][Math.min(4, wv.more)]} 곳` : '') : P.hurt ? ['', '경상', '중상', '위중'][P.hurt] : P.poison ? '중독' : '성함', g = P.preg; return g && g.mom === 'me' && g.st >= 1 ? `${b} · 홀몸 아님 ${L.monthsWord(P.year * 12 + (P.month || 1) - g.start)}` : b; }; // 잉태가 몸 칸에 보인다(2026-12-09)
const realmText = P => P.realm < 4 ? (L.GA ? L.GA.tile(P) : R[P.realm]) : R[P.realm] + ' ' + L.STAGES[P.stage];
const nameText = P => P.dharma || P.name || '';
// 한 해 안의 줄을 달 순서로(달이 없는 줄은 앞 줄의 달을 따른다)
function byMonth(ls) { let m = 0; return ls.map((l, i) => ({ l, i, m: l.m ? (m = l.m) : m })).sort((a, b) => a.m - b.m || a.i - b.i).map(x => x.l); }
const INV_ICON = { 병기: '劍', 보물: '寶', 약기: '藥', 비급: '書', 가게: '店', 장원: '莊', 투자: '錢', 요리: '食', '벼린 칼': '鍛' };
const BOND_ORDER = ['배우자', '정인', '혼약', '마음에 둔 사람', '스승', '제자', '의형제', '벗', '수하', '맞수', '원수', '은인'];
function bondList(P) { const rk = b => Math.min(...b.rels.map(r => { const i = BOND_ORDER.indexOf(r); return i < 0 ? 99 : i; })); return P.bonds.filter(b => b.rels.length).sort((a, b) => (b.alive - a.alive) || rk(a) - rk(b)); }
// 23단계: 모자란 것을 이름으로 대지 않고 몸이 느끼는 말로(가장 모자란 것 하나만)
const NEXT_FEEL = { 내공: '다음 경지에 필요한 내공이 아직 모자란 것 같다', 깨달음: '무언가 하나를 아직 깨치지 못한 것 같다', 몸: '몸이 아직 그 경지를 버티지 못하는 것 같다', 운용: '기운이 몸 안에서 매끄럽게 돌지 않는 것 같다', '경지 숙련': '지금 경지의 이치를 수련과 실전으로 더 익혀야 한다', '생사 통찰': '무학을 하나로 엮거나, 생사의 경험을 성찰하거나, 폐관하여 깊이 관조할 길이 남아 있다', 관문: '넘어야 할 벽 하나가 앞을 막고 있는 것 같다' };
const nextText = P => { const ax = L.nextAxes(P); if (!ax) return null; const fill = ax.rows.reduce((a, r) => a + r[2], 0) / ax.rows.length; const lack = ax.rows.filter((r, i) => !ax.ok[i]).sort((x, y) => x[2] - y[2])[0];
  return { to: ax.to, fill, need: !lack ? '문턱에 섰다. 때만 오면 넘을 것 같다' : (fill >= 0.85 ? '거의 다 왔다. ' : fill >= 0.5 ? '' : '아직 멀다. ') + (NEXT_FEEL[lack[0]] || '아직 무언가 모자란 것 같다') }; };
function realmTrainingView(P) {
  if (!P.realm) return '';
  const p = L.realmProgress(P), next = nextText(P);
  if (P.realm < 4) return next ? `<div class="h5">무공 수련</div><div class="kv"><span>${P.realm < 3 ? '수련 방향' : esc(next.to) + '으로'}</span><b>${esc(next.need.replace('다음 경지에 필요한', '더 깊이 익히기 위한'))}</b></div>` : '';
  const mastery = ['새로 얻은 이치를 집중하여 펼치는 단계다. 수련과 실전으로 몸에 익힌다', '이치가 몸에 익었다. 여러 상황에서 자유롭게 펼치는 수련이 남았다', '지금 경지의 이치를 자유롭게 펼친다'][P.stage];
  let rows = `<span>숙련</span><b>${esc(mastery)}</b>`;
  if (next) rows += `<span>${esc(next.to)}으로</span><b>${esc(next.need)}</b>`;
  const t = p.transcending;
  if (t) {
    const depth = v => v >= 100 ? '이치를 깨쳤다' : v >= 65 ? '하나의 이치에 가까워졌다' : v > 0 ? '이치를 되짚으며 쌓는 중이다' : '아직 길을 닦지 않았다';
    rows += t.path ? `<span>생사 통찰</span><b>${esc(t.path)}. 문이 보인다. 관문과 돌파는 실패해도 다시 도전할 수 있다</b>` : `<span>생사경 준비</span><b>현경 극에서 내공·깨달음·무공·운용의 바탕을 갖춘 뒤, 아래 세 길 중 하나를 깊이 닦는다</b><span>무학 통합</span><b>${depth(t.unity)}. 공격·심법을 깊이 익히고 경신·방어를 숙련한 뒤 수련으로 한 이치에 엮는다</b><span>생사의 통찰</span><b>${t.crisisYear == null ? '현경에서 겪은 생사의 경험을 회복 후 수련과 성찰로 이해하는 길이다' : P.hurt > 1 ? '생사의 경계를 스쳤다. 먼저 몸을 회복해야 한다' : depth(t.deathInsight) + '. 살아 돌아온 순간을 수련과 성찰로 되짚는다'}</b><span>폐관 관조</span><b>${depth(t.contemplation)}. 오랜 폐관으로 몸·기운·의식의 경계를 관조한다</b>`;
  }
  if (P.flags.transcendedBy) rows += `<span>무학의 이치</span><b>${esc(P.flags.transcendedBy)}의 길로 초식의 형식을 넘어섰다. 평생 익힌 무공의 이치가 한 호흡에 녹아 있다</b>`;
  return `<div class="h5">경지 수련</div><div class="kv">${rows}</div>`;
}

// ---------- 지도 ----------
// 활동 범위(all이면 천하)를 맞춰 그린 SVG와 볼일 있는 곳 목록. 점은 .pl[data-p]
const PLACE_T = { 성: '큰 고을', 진: '작은 고을', 산: '산', 물: '물가', 관문: '관문', 새외: '새외', 섬: '섬', 특수: '이름난 곳' };
// 지도 그리기는 ui/worldmap.js(WMAP), 지도 탭·큰 지도는 ui/mapui.js가 맡는다(v3 세력 지도)

// 점검용 주소: v1.html#demo=23&s=지도&st=ask|res|idle&face=1&seed=7
// st=full은 그 나이 뒤 첫 전체 화면 장면에서, st=talk은 첫 이야기 자리 장면에서 멈춘다
const demoWay = P => { const GO = LIFE.GO; return !GO.hold(P) && P.wealth >= 60 && P.bonds.some(n => { const v = GO.visit(P, n); return v.ok && v.kind === 'trip' && GO.plan(P, v.at).mo >= 4; }); }; // st=way: 먼 길을 나설 수 있는 달에서 멈춘다
const demoTalk = (g, P, t, hooks) => { const D = g.demo; if (D && !D.hit && P.age >= D.age && D.st === (t.full ? 'full' : 'talk') && t.first && t.beats.length) { D.hit = true; hooks.onDemo && hooks.onDemo(D); } };
function seedRandom(n) { let a = n >>> 0; Math.random = () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
Game.demoArgs = function () {
  const m = new URLSearchParams(decodeURIComponent(location.hash.slice(1))); if (!m.has('demo')) return null;
  const d = { age: +m.get('demo'), s: m.get('s'), st: m.get('st') || 'ask', face: m.get('face') === '1', seed: +(m.get('seed') || 1), tries: 0, hit: false, done: false };
  if (!this.demo) { const show = x => { document.title = '오류 ' + String(x && x.stack || x).replace(/\s+/g, ' ').replace(/https?:\S*\//g, '').slice(0, 180); }; addEventListener('unhandledrejection', e => show(e.reason)); addEventListener('error', e => e.error && show(e.error)); } // 점검 주소에서는 진행기가 던진 오류를 창 제목에 보인다
  seedRandom(d.seed); this.demo = d; return d;
};

// 마우스를 올리면 바로 설명이 뜬다([data-tip])
function installTips(tipEl) {
  document.addEventListener('mouseover', e => { const el = e.target.closest && e.target.closest('[data-tip]'); if (!el || !el.dataset.tip) { tipEl.style.display = 'none'; return; } tipEl.textContent = el.dataset.tip; tipEl.style.display = 'block'; });
  document.addEventListener('mousemove', e => { if (tipEl.style.display !== 'block') return; const w = tipEl.offsetWidth, h = tipEl.offsetHeight; let x = e.clientX + 14, y = e.clientY + 16; if (x + w > innerWidth - 8) x = e.clientX - w - 10; if (y + h > innerHeight - 8) y = e.clientY - h - 10; tipEl.style.left = x + 'px'; tipEl.style.top = y + 'px'; });
}
const traitTip = t => `${(L.traitGrade ? L.traitGrade(t).g : t.tier) || ''} · ${clean(t.e)}`;
const artLevel = s => s >= 12 ? '대성' : s >= 10 ? '극성' : s >= 7 ? '중성' : s >= 4 ? '소성' : '입문';
const FXW = { train: '수련', enlight: '깨달음', ng: '축기', cap: '상한', grow: '성장', check: '판정', mastery: '성취', capa: '단전', inner: '내공', real: '실전', life: '수명', death: '요절 위험', flow: '운용', mind: '상단전', mul: '배율', start: '시작', max: '최대', fiber: '근섬유', luck: '운', deviate: '주화입마', break: '돌파', resolve: '결단', career: '생업', bond: '인연', align: '성향', aging: '노화', stat: '자질', eventRate: '사건' };
const clean = e => String(e || '').replace(/`/g, '').replace(/\b([a-zA-Z]+)\b/g, w => FXW[w] || w);
const PROJECT_NAME = { decode: '잔결 비급 해독', manor: '장원을 짓는다', revenge: '원수를 쫓는 길', pupil: '아이 하나를 길러 낸다', journey: '천하를 한 바퀴 돈다', create: '평생의 무공을 짓는다' };
