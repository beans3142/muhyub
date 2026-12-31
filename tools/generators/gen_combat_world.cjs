// 전투 엔진 여섯이 함께 읽는 세계 데이터(데이터만, 함수 없음)를 만든다. 설계: docs/archive/history/combat-v3-design.md 2절.
// 실행: node tools/generators/gen_combat_world.cjs  → v2/combat/world/world.js, v2/combat/world/img/*.webp
// 원본 게임(index.html의 스크립트)을 불러 무공 데이터(data/arts.js)와 초식 생성기(engine/cultivation/forms.js F.forms·F.describe)를 그대로 쓴다.
global.window = global;
const fs = require('node:fs'), path = require('node:path'), cp = require('node:child_process');
const root = path.join(__dirname, '..', '..');
const html = fs.readFileSync(path.join(root, 'tools', 'lib', 'base_scripts.html'), 'utf8');
for (const m of html.matchAll(/<script src="([^"?]+)/g)) if (/^(data|engine|v2\/data|v2\/engine)\//.test(m[1])) /* 화면 스크립트(ui/)는 document가 있어야 돈다 */ require(path.join(root, m[1]));
LIFE.init();
const FM = LIFE.FM;
const OUT = path.join(root, 'v2/combat/world');
fs.mkdirSync(path.join(OUT, 'img'), { recursive: true });

// ---------- 경지 ----------
const REALMS = ['범인', '삼류', '이류', '일류', '절정', '초절정', '화경', '현경', '생사경'];
const MULT = LIFE.MULT.slice();
const STAGES = ['초입', '완숙', '극'];
const STAGE_MUL = [1, 1.18, 1.36];
const QI_YEARS = [0, 1, 10, 20, 40, 60, 110, 160, 260];
// 기 발현(engine/cultivation/artfx.js QI_ROWS): [경지, 단계] → 이름 칸
const QI_STEPS = [[2, 0], [3, 0], [4, 0], [4, 2], [5, 0], [6, 0], [7, 0]];
const QI_NAMES = {
  검: ['내력 실기', '기 두르기', '검기', '검사', '검강', '이기어검', '심검'],
  도: ['내력 실기', '기 두르기', '도기', '도사', '도강', '이기어도', '심도'],
  손: ['내력 실기', '기 두르기', '권기·장풍', '지풍', '권강', '허공섭물', '무형지기'],
};
const REALM_LINE = [
  '무공을 모른다.', '초식의 형을 따라 한다.', '내력을 실어 친다.', '병기에 기를 두른다.', '검기를 뽑아 병기와 갑옷을 가른다.',
  '강기를 일으킨다. 강기는 강기로만 막는다.', '반박귀진. 기를 손발처럼 부리고 병기를 허공에서 다룬다.', '천지의 기와 하나가 된다. 뜻이 곧 검이다.', '생사의 경계를 넘었다.',
];

// ---------- 무공 고르기 ----------
const ART_NAMES = [
  // 화산(주인공·사매·맹상)
  '이십사수매화검법', '매화검법', '매화지', '암향표', '자하신공', '낙매보공', '매화장',
  // 남궁(비무 상대)
  '창궁무애검법', '천뢰보법', '창궁신공',
  // 사도(흑풍도객)
  '사혼도법', '귀왕혈보법', '흑살중호권',
  // 마교
  '천마검법', '혈마수', '천마군림보', '수라속보공', '천마신공', '역혈마금장법', '섭혼쾌검', '혈마장공',
  // 녹림
  '녹림 십팔채 부법', '산적 도법', '광랑보',
  // 무림맹·소림·당가
  '정천섬룡도법', '무림맹 합격진', '호법전보공', '나한권', '반야장', '금강부동신법', '항마정심법', '사자후', '만천화우', '당문 독공',
];
const pickArt = n => { const d = ARTS.find(a => a.n === n); if (!d) throw new Error('무공 없음: ' + n); return d; };
const GRADES = ['삼류', '이류', '일류', '상승', '절세', '신공'];
const MY4 = { 쾌: '쾌', 섬: '쾌', 첨: '쾌', 강: '강', 중: '강', 패: '강', 폭: '강', 절: '강', 둔: '강', 변: '환', 환: '환', 유: '유', 원: '유' };
const W_QUICK = /일섬|섬영|유성|탄지|비성|점성|직권|탄퇴|섬광|비연|일점|직도/;
const W_HEAVY = /개산|벽력|붕산|진산|파산|천붕|낙뢰|단악|패천|벽산|파천|개천|맹호|횡참/;
const W_MULTI = { 연환: 3, 연주: 3, 원앙: 2, 쌍룡: 2, 쌍장: 2, 쌍구: 2, 분광: 3, 이화: 3, 천망: 3, 낙화: 3, 만상: 3, 폭우: 5, 천라: 3, 쇄쇄: 3, 선풍: 2, 열풍: 3, 천군: 3, 낙엽: 2 };
const W_AREA = /천망|천라|만천|폭우|천군|횡소|회선|선풍|열풍|붕운|낙일|분광|이화|진산/;
const W_PRIO = /섬영|탄지|일섬|유성|섬광|비연/;
const FX_KEY = { 회피: 'eva', 위압: 'awe', 둔화: 'slow', 마비: 'stun', 출혈: 'bleed', 중독: 'poison', 화상: 'burn', 파갑: 'break', 연환: 'combo', 선수: 'first', 환영: 'phantom', 호신: 'guard', 반탄: 'reflect', 탈혼: 'confuse', 흡기: 'drain', 일격: 'crit', 상극면제: 'immune', 회복: 'heal' };
const FX_WORD = { eva: '몸을 비켜 흘린다', awe: '기세로 짓눌러 상대의 손을 무디게 한다', slow: '상대의 발을 무겁게 한다', stun: '혈을 짚어 손발을 굳힌다', bleed: '깊이 베어 피를 쏟게 한다', poison: '독기를 스며들게 한다', burn: '열기로 살을 태운다', break: '막는 손과 병기를 부순다', combo: '쉬지 않고 이어 친다', first: '상대보다 반 박자 먼저 나간다', phantom: '그림자가 여럿으로 갈린다', guard: '기운으로 몸을 두른다', reflect: '받은 힘을 되돌린다', confuse: '정신을 흔든다', drain: '상대의 기운을 빨아들인다', crit: '첫 수에 모든 힘을 싣는다', immune: '상성의 불리함을 태극으로 지운다', heal: '숨을 돌려 상처를 다스린다' };
const MY_OVERRIDE = { 이십사수매화검법: '쾌', 매화검법: '쾌' }; // 사용자: 매화검법은 쾌와 환의 묘리
const elemOf = d => (d.tg || []).includes('마공') ? '마' : ((d.tg || []).includes('사공') || d.k === '독공') ? '사' : ['huashan', 'wudang', 'shaolin', 'emei', 'kunlun', 'namgung', 'league', 'zhongnan', 'diancang', 'kongtong', 'gaibang'].includes(d.f) ? '정' : '무';
const BASE = [1.0, 1.05, 1.1, 1.16, 1.22, 1.28]; // 등급의 폭은 좁게: 승패는 경지가 먼저 가른다
const T_MUL = { 공: 1, 변: 0.85, 수: 0.55, 살: 2.0 };
const TIER_MUL = [1, 1.3, 1.62, 2.0]; // 소성·중성·극성·대성(사용자 예시 370/580/900%처럼 단계마다 오른다. 폭은 경지보다 작게)
const COST = [0.2, 0.3, 0.4, 0.5, 0.6, 0.7];
const T_COST = { 공: 1, 변: 1.1, 수: 0.7, 살: 3 };
const r2 = x => Math.round(x * 100) / 100, r1 = x => Math.round(x * 10) / 10;

function artData(d) {
  const g = Math.max(0, GRADES.indexOf(d.g));
  const role = (d.roles || [d.role])[0] || '공격';
  const heart = d.k === '심법' || role === '심법';
  const mx = LIFE._in.artMax(d);
  const base = { n: d.n, k: d.k, g: d.g, gi: g, f: d.f, role, my: MY_OVERRIDE[d.n] || MY4[(d.my || [])[0]] || '강', el: elemOf(d), tg: d.tg || [], max: mx, fx: (d.fx || []).map(x => FX_KEY[x]).filter(Boolean) };
  if (/항마/.test(d.n)) base.hangma = 1;
  if (heart) {
    base.heart = 1; base.layers = d.layers || mx;
    base.line = `${d.n}. ${['정순한 내력이 단전에 고인다', '내력이 맥을 따라 고르게 돈다', '기운이 깊고 두텁다'][g % 3]}.` + (base.hangma ? ' 마기를 누르는 항마의 기운이다.' : '') + (base.el === '마' ? ' 마공이다. 기세가 사납고 몸을 갉는다.' : '');
    return base;
  }
  const forms = FM.forms(d);
  base.forms = forms.map((f, i) => {
    const w = String(f.n).slice(-2);
    const mobile = role === '경신';
    let my = f.t === '변' ? '환' : f.t === '수' ? '유' : W_QUICK.test(w) ? '쾌' : W_HEAVY.test(w) ? '강' : base.my;
    const hits0 = W_MULTI[w] || 1;
    if (base.my === '쾌' && f.t === '공') my = hits0 > 1 ? '환' : '쾌';
    const multi = hits0 > 1;
    const hits = multi ? [hits0, hits0, hits0, hits0 + 1] : [1, 1, 1, f.t === '살' && g >= 4 ? 2 : 1];
    const tot = BASE[g] * T_MUL[f.t] * (1 + 0.04 * i) * (mobile ? 0.7 : 1);
    const pow = TIER_MUL.map((m, k) => r2(tot * m / hits[k] * (multi ? 1.15 : 1)));
    const fx = f.fx ? FX_KEY[f.fx] : null;
    const o = { i, n: f.n, title: f.title, t: f.t, at: f.at, my, pow, hits, cost: r1(COST[g] * T_COST[f.t] + (f.q ? 0.2 : 0)), desc: FM.describe(d, f) };
    if (fx) o.fx = fx;
    if (f.q) o.q = 1;
    if (!mobile && (W_AREA.test(w) || (f.t === '살' && g >= 3))) o.area = f.t === '살' ? 3 : 2;
    if (W_PRIO.test(w) || fx === 'first') o.prio = 1;
    if (mobile) { // 경신의 초식은 몸을 바꾼다(빠르기·회피). 신공이면 두 단계씩
      const st = g >= 5 ? 2 : 1;
      o.self = f.t === '수' ? { eva: st, spd: g >= 5 ? st : 0 } : f.t === '변' ? { spd: st } : { spd: st, eva: st };
      o.move = 1; if (f.t !== '살') { o.pow = o.pow.map(() => 0); o.hits = [0, 0, 0, 0]; }
      o.dist = f.t === '살' ? 0 : 1; // 거리를 벌리거나 좁히는 데 쓴다
    }
    o.word = (fx && FX_WORD[fx]) || '';
    return o;
  });
  return base;
}
const ARTS_OUT = {};
for (const n of ART_NAMES) ARTS_OUT[n] = artData(pickArt(n));

// ---------- 인물 ----------
// realm·stage는 기본값. 허브에서 바꾸면 엔진이 덮어쓴다. arts: [무공, 성(1~max)]. tilt: 힘·속·골·교(경지 안 몸의 기울기)
const C = (o) => o;
const CAST = {
  heroM: C({ name: '연호', ep: '', title: '화산 이대제자', img: 'P_m2_2_huashan', sex: 'm', side: 'ally', fid: 'huashan', realm: 3, stage: 1, weapon: '검', tilt: { 힘: 1, 속: 1.1, 골: 0.95, 교: 1.15 }, arts: [['이십사수매화검법', 6], ['매화검법', 9], ['매화지', 5], ['암향표', 6]], heart: ['자하신공', 4] }),
  heroF: C({ name: '연화', ep: '', title: '화산 이대제자', img: 'P_f2_2_huashan', sex: 'f', side: 'ally', fid: 'huashan', realm: 3, stage: 1, weapon: '검', tilt: { 힘: 0.9, 속: 1.15, 골: 0.9, 교: 1.2 }, arts: [['이십사수매화검법', 6], ['매화검법', 9], ['매화지', 5], ['암향표', 6]], heart: ['자하신공', 4] }),
  sisM: C({ name: '진우', title: '화산 이대제자 · 사형', img: 'P_m2_2_sect', sex: 'm', side: 'ally', fid: 'huashan', realm: 3, stage: 0, weapon: '검', tilt: { 힘: 1.05, 속: 1, 골: 1, 교: 1 }, arts: [['매화검법', 8], ['낙매보공', 8]], heart: ['자하신공', 2] }),
  sisF: C({ name: '설향', title: '화산 이대제자 · 사매', img: 'P_f2_2_sect', sex: 'f', side: 'ally', fid: 'huashan', realm: 3, stage: 0, weapon: '검', tilt: { 힘: 0.9, 속: 1.1, 골: 0.9, 교: 1.1 }, arts: [['매화검법', 8], ['매화장', 6], ['낙매보공', 8]], heart: ['자하신공', 2] }),
  monk: C({ name: '혜공', title: '소림 무승', img: 'C23', sex: 'm', side: 'ally', fid: 'shaolin', realm: 3, stage: 1, weapon: '권', tilt: { 힘: 1.2, 속: 0.9, 골: 1.3, 교: 0.9 }, arts: [['나한권', 12], ['반야장', 8], ['사자후', 6], ['금강부동신법', 6]], heart: ['항마정심법', 5] }),
  guard: C({ name: '하진', title: '무림맹 순찰조장', img: 'C07', sex: 'm', side: 'ally', fid: 'league', realm: 3, stage: 0, weapon: '도', tilt: { 힘: 1.1, 속: 1, 골: 1.1, 교: 0.95 }, arts: [['정천섬룡도법', 7], ['무림맹 합격진', 6], ['호법전보공', 5]] }),
  tang: C({ name: '당연', title: '사천당가 암기수', img: 'C16f', sex: 'f', side: 'ally', fid: 'tang', realm: 4, stage: 0, weapon: '암기', tilt: { 힘: 0.8, 속: 1.2, 골: 0.85, 교: 1.35 }, arts: [['만천화우', 6], ['당문 독공', 7]] }),
  mengsang: C({ name: '맹상', ep: '일검파천', title: '화산 대장로', img: 'C02', sex: 'm', side: 'ally', fid: 'huashan', realm: 6, stage: 1, weapon: '검', named: 1, tilt: { 힘: 1.05, 속: 1.1, 골: 1, 교: 1.3 }, arts: [['이십사수매화검법', 12], ['암향표', 12]], heart: ['자하신공', 9] }),
  // 상대
  namgung: C({ name: '남궁진', title: '남궁세가 후기지수', img: 'C04', sex: 'm', side: 'foe', fid: 'namgung', realm: 3, stage: 1, weapon: '검', tilt: { 힘: 1, 속: 1.05, 골: 1, 교: 1.15 }, arts: [['창궁무애검법', 5], ['천뢰보법', 7]], heart: ['창궁신공', 4], line: '「화산의 매화가 얼마나 피었는지 보겠소.」' }),
  blackwind: C({ name: '사도강', ep: '흑풍도객', title: '사도련 살수', img: 'C14m', sex: 'm', side: 'foe', fid: 'sado', realm: 3, stage: 2, weapon: '도', tilt: { 힘: 1.2, 속: 1.05, 골: 1.05, 교: 0.95 }, arts: [['사혼도법', 9], ['귀왕혈보법', 8], ['흑살중호권', 6]], line: '「산길에서 만났으니 둘 중 하나는 여기 묻힌다.」' }),
  twinA: C({ name: '흑살', ep: '혈영쌍살', title: '마교 혈영대', img: 'C10', sex: 'm', side: 'foe', fid: 'demon', realm: 3, stage: 1, weapon: '조', tilt: { 힘: 1.1, 속: 1.15, 골: 1, 교: 1 }, arts: [['혈마수', 9], ['수라속보공', 8]], line: '「둘을 상대로 버틸 수 있겠느냐.」' }),
  twinB: C({ name: '백살', ep: '혈영쌍살', title: '마교 혈영대', img: 'C10f', sex: 'f', side: 'foe', fid: 'demon', realm: 3, stage: 1, weapon: '검', tilt: { 힘: 0.95, 속: 1.2, 골: 0.95, 교: 1.1 }, arts: [['섭혼쾌검', 12], ['혈마장공', 8], ['수라속보공', 8]], line: '「형님, 왼쪽을 맡지.」' }),
  chief: C({ name: '곽패', ep: '흑웅채주', title: '녹림 흑웅채 채주', img: 'C15', sex: 'm', side: 'foe', fid: 'nokrim', realm: 3, stage: 2, weapon: '부', tilt: { 힘: 1.35, 속: 0.85, 골: 1.3, 교: 0.8 }, arts: [['녹림 십팔채 부법', 9], ['광랑보', 7]], line: '「얘들아, 둘러싸라!」' }),
  hunter: C({ name: '위강', ep: '혈영대주', title: '마교 혈영대주', img: 'C11m', sex: 'm', side: 'foe', fid: 'demon', realm: 4, stage: 0, weapon: '조', tilt: { 힘: 1.1, 속: 1.2, 골: 1, 교: 1.05 }, arts: [['천마군림보', 5], ['혈마수', 12], ['역혈마금장법', 5]], heart: ['천마신공', 3], line: '「서찰을 내놓으면 시체는 온전히 남겨 주마.」' }),
  captain: C({ name: '염소', ep: '흑혈대주', title: '천마신교 흑혈대주', img: 'C11', sex: 'f', side: 'foe', fid: 'demon', realm: 4, stage: 1, weapon: '편', tilt: { 힘: 1, 속: 1.2, 골: 0.95, 교: 1.2 }, arts: [['천마검법', 8], ['천마군림보', 6], ['혈마장공', 9]], heart: ['천마신공', 4], line: '「정파의 선봉이 이 정도인가.」' }),
  ucheonak: C({ name: '우천악', ep: '흑풍노마', title: '천마신교 태상장로', img: 'M06', sex: 'm', side: 'foe', fid: 'demon', realm: 6, stage: 1, weapon: '도', named: 1, tilt: { 힘: 1.3, 속: 1, 골: 1.2, 교: 1.05 }, arts: [['역혈마금장법', 12], ['천마군림보', 12]], heart: ['천마신공', 9], line: '「검신의 제자냐. 네 스승의 목도 곧 거두겠다.」' }),
};
// 무리(머릿수로 다룬다). realm은 기본값
const MOBS = {
  thug: { name: '흑도 졸개', img: ['C13', 'C13_2', 'C13_3'], realm: 1, stage: 1, weapon: '도', art: ['산적 도법', 6], fid: 'nokrim', side: 'foe' },
  cultist: { name: '마교 교도', img: ['C10', 'C10f'], realm: 2, stage: 0, weapon: '검', art: ['섭혼쾌검', 8], fid: 'demon', side: 'foe' },
  leaguer: { name: '연합 무사', img: ['C07', 'C07f', 'C28_2'], realm: 2, stage: 0, weapon: '도', art: ['정천섬룡도법', 3], fid: 'league', side: 'ally' },
  disciple: { name: '화산 삼대제자', img: ['P_m2_1_sect', 'P_f2_1_sect'], realm: 2, stage: 1, weapon: '검', art: ['매화검법', 5], fid: 'huashan', side: 'ally' },
};

// ---------- 상황 ----------
// who: 인물 id 또는 'mob:종류:머릿수'. join: 합류·난입 일정(round = 몇째 합 무렵, side, who, line)
const SCENES = {
  spar: { n: '비무', sub: '화산 연무장 · 남궁세가와의 교류 비무', bg: 'art/bg/sect.webp', time: '늦은 봄 오후', lethal: 0, ally: [], foe: ['namgung'], foeRel: 0, join: [], open: '연무장 둘레로 사형제들이 물러섰다. 남궁진이 검을 비스듬히 세웠다.', end: '먼저 검을 놓치거나 물러서 무릎을 꿇으면 진다. 목숨은 걸지 않는다.' },
  death: { n: '생사결', sub: '종남산 밤길 · 흑풍도객', bg: 'art/bg/mountain_night.webp', time: '초겨울 밤', lethal: 1, ally: [], foe: ['blackwind'], foeRel: 0, join: [], open: '달빛 아래 산길이 좁다. 사도강이 칼집을 땅에 꽂고 칼만 들었다.', end: '둘 중 하나가 쓰러질 때까지. 도망칠 길도 있다.' },
  gang: { n: '협공', sub: '객잔 이층 · 혈영쌍살', bg: 'art/bg/inn_night.webp', time: '장마철 밤', lethal: 1, ally: ['sis'], foe: ['twinA', 'twinB'], foeRel: 0, join: [{ round: 4, side: 'foe', who: 'mob:cultist:3', line: '계단 아래에서 마교 교도 셋이 올라왔다.' }, { round: 6, side: 'ally', who: 'monk', line: '「아미타불.」 소림의 혜공이 창문으로 뛰어들었다.' }], open: '쌍살이 좌우로 갈라섰다. 둘이 한 사람처럼 움직이는 자들이다.', end: '쌍살의 합격을 깨야 한다.' },
  melee: { n: '난전', sub: '하남 장가촌 · 흑웅채 습격', bg: 'art/bg/village_war.webp', time: '가을 새벽', lethal: 1, ally: ['sis', 'guard', 'mob:leaguer:5'], foe: ['chief', 'mob:thug:14'], foeRel: 0, join: [{ round: 3, side: 'foe', who: 'mob:thug:6', line: '마을 뒤편 담을 넘어 흑웅채 졸개 여섯이 더 몰려왔다.' }, { round: 5, side: 'ally', who: 'mob:disciple:4', line: '「사형!」 화산 삼대제자 넷이 마을 어귀로 달려 들어왔다.' }], open: '불붙은 지붕 아래 사람들이 뒤엉켰다. 곽패가 도끼를 들어 마을 한가운데를 가리켰다.', end: '채주를 꺾거나 졸개를 흩으면 이긴다.' },
  chase: { n: '추격·도주', sub: '복우산 숲 · 혈영대의 추격', bg: 'art/bg/forest2_night.webp', time: '한여름 밤', lethal: 1, ally: [], foe: ['hunter', 'mob:cultist:3'], foeRel: 1, join: [{ round: 5, side: 'ally', who: 'tang', line: '나무 위에서 비침이 쏟아졌다. 당가의 당연이 길을 막아섰다.' }], open: '품속 서찰이 무겁다. 등 뒤로 혈영대주의 발소리가 가까워진다.', end: '숲 끝 나루까지 거리를 벌리면 산다. 맞서 싸워도 된다.', distance: 2, goal: 6 },
  war: { n: '세력전', sub: '동관 앞 고개 · 정파 연합 대 천마신교', bg: 'art/bg/pass_war.webp', time: '이른 겨울 아침', lethal: 1, ally: ['mob:leaguer:6'], foe: ['mob:cultist:8'], foeRel: 0, join: [{ round: 3, side: 'foe', who: 'captain', line: '흑혈대주 염소가 마교 선봉을 뚫고 나왔다.' }, { round: 6, side: 'ally', who: 'tang', line: '당가의 암기수들이 고개 위에서 비침을 퍼부었다.' }, { round: 8, side: 'foe', who: 'mob:cultist:6', line: '마교 둘째 물결이 고개를 올라온다.' }], open: '북소리. 고개 아래로 검은 깃발이 끝없이 이어졌다.', end: '적의 기세를 꺾거나 적장을 쓰러뜨리면 이긴다.', armies: { ally: { name: '정파 연합', n: 1200, morale: 60 }, foe: { name: '천마신교', n: 900, morale: 70 } }, named: { ally: 'mengsang', foe: 'ucheonak' } },
};
const ROLES = {
  무인: { line: '스스로 싸운다. 초식을 고르고 맞선다.', scenes: ['spar', 'death', 'gang', 'melee', 'chase', 'war'] },
  병사: { line: '대열 속의 한 사람. 옆 동료와 함께 버티고 찌른다.', scenes: ['melee', 'war'] },
  지휘관: { line: '부대를 움직인다. 명령으로 싸운다.', scenes: ['melee', 'war'] },
  군사: { line: '계책을 쓴다. 싸움 밖에서 판을 바꾼다.', scenes: ['melee', 'war'] },
};
const PREPS = {
  없음: '준비 없이 맞선다.',
  암습: '먼저 숨어 있다가 첫 수를 빈틈에 꽂는다.',
  독: '병기에 독을 발라 두었다.',
  지형: '이 땅을 미리 살펴 두었다.',
};
// 역할별 명령(지휘관)과 계책(군사), 병사의 행동. 엔진이 각자 쓰는 방법은 다르다
const ORDERS = [
  { n: '돌격', line: '정면으로 밀고 들어간다.', my: '강', pow: 1.3, risk: 1.2 },
  { n: '검진', line: '사문의 검진으로 서로 등을 맡긴다.', my: '유', pow: 0.8, guard: 1 },
  { n: '측면 우회', line: '한 무리를 돌려 옆구리를 친다.', my: '쾌', pow: 1.1, flank: 1 },
  { n: '궁수 엄호', line: '활과 비침으로 적의 발을 묶는다.', my: '환', pow: 0.7, ranged: 1 },
  { n: '버티기', line: '자리를 지키며 숨을 고른다.', my: '유', pow: 0, hold: 1 },
  { n: '후퇴', line: '대열을 지키며 물러난다.', my: '유', pow: 0, retreat: 1 },
];
const PLOYS = [
  { n: '화공', line: '바람을 등지고 마른 풀에 불을 놓는다.', pow: 1.6, prep: 2, cond: '바람' },
  { n: '매복', line: '고개 숲에 숨긴 궁수를 깨운다.', pow: 1.3, prep: 1, stun: 1 },
  { n: '이간', line: '적장 사이에 거짓 서찰을 흘린다.', pow: 0, prep: 2, morale: -15 },
  { n: '진법', line: '팔괘진으로 적의 진격로를 꼬아 놓는다.', pow: 0.6, prep: 1, slow: 1 },
  { n: '첩보', line: '적의 다음 움직임을 미리 읽는다.', pow: 0, prep: 0, read: 1 },
  { n: '고수 투입', line: '아껴 둔 고수를 적장에게 보낸다.', pow: 1.0, prep: 1, named: 1 },
];
const SOLDIER = [
  { n: '대열 유지', line: '방패와 창을 맞대고 버틴다.' },
  { n: '함께 찌른다', line: '옆 동료와 같은 적을 노린다.' },
  { n: '돌격', line: '대열 앞으로 뛰쳐나간다.' },
  { n: '동료를 끌어낸다', line: '쓰러진 동료를 뒤로 끌어낸다.' },
];
const ITEMS = {
  금창약: { img: 'art/items/pill_1.webp', line: '상처에 바르면 피가 멎는다.', n: 3, fx: 'stanch' },
  소환단: { img: 'art/items/pill_2.webp', line: '단전에 기운이 얼마간 돌아온다.', n: 2, fx: 'qi' },
  해독단: { img: 'art/items/bidu.webp', line: '몸에 스민 독을 푼다.', n: 1, fx: 'cure' },
  진천뢰: { img: 'art/items/zhentianlei.webp', line: '터지면 둘레의 무리가 쓰러진다.', n: 1, fx: 'bomb' },
  연막탄: { img: 'art/items/kongqing.webp', line: '연기로 눈을 가려 물러설 틈을 만든다.', n: 1, fx: 'smoke' },
};

// ---------- 그림 ----------
const imgIds = new Set();
for (const c of Object.values(CAST)) imgIds.add(c.img);
for (const m of Object.values(MOBS)) for (const i of m.img) imgIds.add(i);
imgIds.add('M26'); // 군사
imgIds.add('C08'); // 지휘관
imgIds.add('N08'); // 관군 장수(전황)
const missing = [];
for (const id of imgIds) {
  const src = require('../assets/charfile.cjs').charPath(id), dst = path.join(OUT, 'img', id + '.webp');
  if (!fs.existsSync(src)) { missing.push(id); continue; }
  if (fs.existsSync(dst) && fs.statSync(dst).mtimeMs > fs.statSync(src).mtimeMs) continue;
  cp.execFileSync('python3', ['-c', `from PIL import Image\nim=Image.open(${JSON.stringify(src)}).convert('RGBA')\nw=420;h=round(im.height*w/im.width)\nim.resize((w,h),Image.LANCZOS).save(${JSON.stringify(dst)},'WEBP',quality=84,method=6)`]);
}
if (missing.length) throw new Error('그림 없음: ' + missing.join(', '));

const W = { REALMS, MULT, STAGES, STAGE_MUL, QI_YEARS, QI_STEPS, QI_NAMES, REALM_LINE, MY_CYCLE: ['쾌', '강', '환', '유'], MY_LINE: { 쾌: '빠른 수가 무거운 수보다 먼저 닿는다', 강: '힘이 허초를 통째로 부순다', 환: '흘려 낼 실체가 없다', 유: '빠른 힘일수록 흘려 되돌리기 쉽다' }, MY_GLYPH: { 쾌: '快', 강: '剛', 환: '幻', 유: '柔' }, ARTS: ARTS_OUT, CAST, MOBS, SCENES, ROLES, PREPS, ORDERS, PLOYS, SOLDIER, ITEMS, IMG: 'v2/combat/world/img/' };
const head = `// 자동 생성: node tools/generators/gen_combat_world.cjs. 손으로 고치지 않는다. 설계 docs/archive/history/combat-v3-design.md 2절.\n// 전투 엔진 여섯이 함께 읽는 데이터만 있다(함수 없음). 원본: data/arts.js, engine/cultivation/forms.js, engine/life.js MULT, art/.\n`;
fs.writeFileSync(path.join(OUT, 'world.js'), head + 'window.KH = ' + JSON.stringify(W) + ';\n');
const nForms = Object.values(ARTS_OUT).reduce((s, a) => s + (a.forms ? a.forms.length : 0), 0);
console.log(`무공 ${Object.keys(ARTS_OUT).length} · 초식 ${nForms} · 인물 ${Object.keys(CAST).length} · 그림 ${imgIds.size} · ${(fs.statSync(path.join(OUT, 'world.js')).size / 1024).toFixed(0)}KB`);
