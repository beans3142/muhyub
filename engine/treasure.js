// 보물 체계(2026-12-07 사용자: 「신병이기면 특수 능력이 있어야 하는 거 아닌가? 명검·보검·보물·전대 고수의 권갑·과거의 비급 등 다양하게」). LIFE.RELIC
// 규칙: docs/p25-arms-trades.md 「보물」 절.
//  1. 보물은 하나하나가 개체다(P.items). 갈래: 병기(검·도·창·편) · 유물(권갑·수투·조갑·호심경·보의·면구) · 암기 · 보물(몸에 지니는 구슬·옥) ·
//     옛 비급(잔본·주석본·대가의 수기) · 영약 원료(내단·영초 뿌리) · 기물(값진 그릇). 등급 범품·양품·상품·극품·신품. 만든 이·재료·옛 주인·전설.
//  2. 능력 하나~셋(ABIL). 싸움(engine/artfx.js AF.pre/post/hurtLv를 감싼다)·수련(AF.trainMul·ngMul)·주화입마(AF.deviateMul)·해마다(독 풀기)에 붙는다.
//     싸움 기록에 가끔 한 줄. 등급 높은 보물은 노리는 자를 부른다.
//  3. 얻는 길: 옛 고수의 동부(洞府)·유적, 경매, 하사(engine/estate.js), 전리품(life.js loot), 명장에게 제작 의뢰(재료 모으기), 떠돌이 상인과의 거래(가짜 감정),
//     도둑맞음·되찾기, 늙어 제자·자식에게 물려줌. 신품 병기는 신병이기(engine/relic.js LIFE.RL)로 들어가고 그 칼에도 능력이 붙는다.
//  4. 남이 쓰는 생성기: LIFE.RELIC.make(grade, kind, P) → 보물 하나(아직 아무에게도 주지 않음). LIFE.RELIC.give(P, item, how) 로 준다.
// 장르 관습(참고 자료는 문서): 피독주·야명주·금사 호신의·차고 더운 옥, 명장과 재료(운철·한철), 동부의 기관, 보물이 원한과 탈취를 부른다.
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const I = () => LIFE._in;
const TR = LIFE.RELIC = { stats: {} };
const S = (k, v = 1) => { TR.stats[k] = (TR.stats[k] || 0) + v; };
const RND = P => (P && P.R ? P.R() : Math.random());
const pk = (P, l) => l[Math.floor(RND(P) * l.length)];
const J = (w, p) => ['의', '에', '에게', '에서', '도', '만'].includes(p) ? String(w) + p : I().J(w, p);
const say = (P, t, c) => I().say(P, t, c || 'act', P.month);
const wch = (P, w) => { let r = RND(P) * w.reduce((a, b) => a + b, 0); for (let k = 0; k < w.length; k++) if ((r -= w[k]) <= 0) return k; return 0; };
if (LIFE.ACHS) for (const a of ['보물 다섯', '동부를 열다', '명장의 칼', '경매의 큰손', '물려준 보물']) if (!LIFE.ACHS.includes(a)) LIFE.ACHS.push(a);
function* ask(P, title, text, opts, auto, who) {
  let ch = auto;
  if (!P.auto) ch = yield Object.assign({ ask: title, text, month: P.month, options: opts.map(o => [o[0], o[1] || '', 'fore']) }, who ? { who } : {});
  if (!Number.isInteger(ch) || !opts[ch]) ch = 0;
  say(P, text, 'path'); say(P, `▸ ${opts[ch][0]}`, 'pick'); return ch;
}

// ---------- 1. 갈래·등급·능력 ----------
const GRADE = ['범품', '양품', '상품', '극품', '신품'];
TR.GRADE = GRADE;
const VALUE = [8, 40, 300, 3000, 30000]; // 보검 1,500·신병이기 30,000냥(life.js WPRICE)과 맞춘다
// 갈래: slot(한 칸에 하나만 덕을 본다), ab(뽑힐 능력과 무게)
const SUB = {
  검: { cat: '병기', slot: '손', t: ['검'], ab: { aura: 3, sever: 2, line: 2, warn: 1, night: 1, calm: 1, rage: 1 } },
  도: { cat: '병기', slot: '손', t: ['도'], ab: { aura: 2, sever: 3, line: 2, rage: 1.5, guard: 0.5 } },
  창: { cat: '병기', slot: '손', t: ['창'], ab: { aura: 2, sever: 1.5, line: 2, warn: 1, first: 2 } },
  편: { cat: '병기', slot: '손', t: ['편'], ab: { aura: 1.5, line: 2, first: 2, hidden: 1 } },
  권갑: { cat: '유물', slot: '팔', t: ['권갑'], ab: { guard: 2, line: 3, sever: 1, aura: 1 } },
  수투: { cat: '유물', slot: '팔', t: ['수투', '장갑'], ab: { antidote: 2, guard: 2, line: 2, sever: 1 } },
  조갑: { cat: '유물', slot: '팔', t: ['조갑'], ab: { first: 2, line: 2, rage: 1, sever: 1 } },
  호심경: { cat: '유물', slot: '몸', t: ['호심경'], ab: { guard: 4, calm: 1, warn: 1 } },
  보의: { cat: '유물', slot: '몸', t: ['보의', '호신의'], ab: { guard: 3, antidote: 1.5, temp: 2 } },
  면구: { cat: '유물', slot: '얼굴', t: ['면구', '가면'], ab: { hidden: 2, warn: 2, night: 1 } },
  암기: { cat: '암기', slot: '허리', t: ['침통', '비도', '비침', '유성추'], ab: { hidden: 3, first: 3, warn: 1 } },
  구슬: { cat: '보물', slot: '품', t: ['주'], ab: { antidote: 2, night: 2, temp: 2, calm: 1.5, regen: 1, warn: 1 } },
  옥: { cat: '보물', slot: '품', t: ['옥', '옥패', '옥침'], ab: { regen: 3, calm: 2, insight: 2, temp: 1.5 } },
  비급: { cat: '비급', slot: null, t: ['잔본', '주석본', '수기'], ab: {} },
  영약재: { cat: '영약재', slot: null, t: ['내단', '뿌리', '열매'], ab: {} },
  기물: { cat: '기물', slot: null, t: ['쟁반', '향로', '병풍', '술잔', '솥'], ab: {} },
};
TR.SUB = SUB;
const CAT_SUBS = {}; for (const [k, d] of Object.entries(SUB)) (CAT_SUBS[d.cat] = CAT_SUBS[d.cat] || []).push(k);
// 능력: n 이름, d 설명, 엔진 효과는 아래 감싸기에서 읽는다
const ABIL = {
  aura: { n: '검기 증폭', d: '병기에 실은 기운이 한층 날카롭다(싸울 힘 +6%)' },
  sever: { n: '병기 절단', d: '이기면 상대의 병기를 자른다(20%)' },
  antidote: { n: '독 막기', d: '해마다 몸의 독을 빨아낸다. 독 쓰는 상대에게 덜 밀린다' },
  temp: { n: '한서불침', d: '한기·열기를 막는다. 얼음·불의 무공에 덜 밀린다' },
  regen: { n: '내공 회복', d: '축기·운기가 빨라진다(내공 쌓기 ×1.1)' },
  guard: { n: '호신 보조', d: '크게 다칠 칼을 한 단계 덜 다치게 한다(30%)' },
  warn: { n: '암습 경고', d: '목숨을 노리는 습격에 먼저 서늘해진다(달아날 틈, 죽을 고비 ×0.85)' },
  line: { n: '계보의 울림', d: '같은 갈래의 무공을 쓰면 위력이 오른다(+8%)' },
  night: { n: '어둠을 밝힘', d: '밤 싸움·동굴에서 눈이 밝다(습격·밤의 싸움 +6%)' },
  calm: { n: '마기 억제', d: '주화입마와 심마가 덜 온다(×0.75)' },
  rage: { n: '마기 증폭', d: '목숨을 건 싸움에서 사나워진다(+7%). 주화입마가 잦아진다(×1.2)' },
  insight: { n: '깨달음 보정', d: '무공을 익히는 손이 빨라진다(×1.08)' },
  first: { n: '선수', d: '첫 수가 빠르다(싸울 힘 +4%, 달아날 틈)' },
  hidden: { n: '숨은 한 수', d: '상대가 모르는 한 수를 품는다(가끔 판을 기울인다)' },
};
TR.ABIL = ABIL;
// 이름 짓기: 앞 글자 × 갈래 꼬리. 재료와 만든 이
const FRONT = {
  병기: ['청', '적', '현', '백', '자', '추', '낙', '단', '은', '한', '유', '벽', '뇌', '풍', '설', '혈', '취', '비', '홍', '묵'],
  병기2: ['하', '월', '성', '운', '린', '상', '광', '영', '룡', '봉', '虹', '천', '수', '양', '화'],
  유물: ['금강', '현철', '오금', '청동', '은사', '금사', '철피', '흑룡', '백호', '귀면', '천잠', '자금', '혈사'],
  보물: ['피독', '야명', '정수', '화룡', '빙백', '온양', '청심', '자운', '월화', '혈옥', '만년'],
  기물: ['금', '은', '칠보', '청자', '백옥', '청동'],
};
FRONT.병기2 = FRONT.병기2.filter(x => /^[가-힣]+$/.test(x));
const MAT = ['운철', '한철', '묵철', '서역 강철', '천외 운석', '오금', '교룡의 힘줄', '금사', '천잠사', '만년 거북 등딱지', '용암 속 돌', '설산 빙정'];
const MAKER = ['이름 없는 산골 대장장이', '황실 병장고의 명장', '운철을 녹인 도사', '서역에서 건너온 장인', '옛 세가의 비전 장인', '바닷가 왜도 장인', '은거한 기관 명인', '마교 혈로(血爐)의 장인', '절 뒤뜰의 늙은 스님'];
const PREV = ['옛 고수', '이름난 협객', '망한 세가의 가주', '마두', '어느 사찰의 고승', '황실의 무관', '대도(大盜)', '서역의 상인'];
const END = ['결투에서 졌다', '늙어 내려놓았다', '독을 마셨다', '마두에게 쓰러졌다', '제자에게 물려주었다', '강에 던지고 사라졌다', '도둑맞았다', '빚 대신 넘겼다'];

// 손으로 쓴 이름난 것(장르 공통 관습으로 지은 이름, 특정 작품의 고유 이름은 쓰지 않는다)
const NAMED = [
  { n: '추수검', sub: '검', g: 3, ab: ['aura', 'calm'], lore: '가을 물처럼 맑아 칼날에 얼굴이 비친다는 검. 칼을 뽑으면 방 안 촛불이 한쪽으로 눕는다.' },
  { n: '낙성검', sub: '검', g: 3, ab: ['aura', 'night'], lore: '떨어진 별의 쇠로 벼렸다는 검. 밤에 뽑으면 칼등에 희미한 빛이 흐른다.' },
  { n: '단하도', sub: '도', g: 3, ab: ['sever', 'rage'], lore: '노을빛 무늬가 날에 흐르는 도. 열두 자루의 칼을 잘랐다는 말이 따라다닌다.' },
  { n: '한상도', sub: '도', g: 2, ab: ['sever'], lore: '서리 낀 새벽에 벼렸다는 도. 날이 늘 차다.' },
  { n: '은린창', sub: '창', g: 3, ab: ['first', 'line'], lore: '창날에 은빛 비늘 무늬. 어느 장군 집안이 대대로 쓰다 잃었다.' },
  { n: '비홍편', sub: '편', g: 2, ab: ['first', 'hidden'], lore: '붉은 기러기 깃털처럼 가볍다는 연편. 휘두르면 소리가 늦게 온다.' },
  { n: '청사편', sub: '편', g: 3, ab: ['first', 'antidote'], lore: '푸른 뱀 껍질을 꼬아 만들었다는 채찍. 독사는 이 채찍을 피해 간다고 한다.' },
  { n: '현철권갑', sub: '권갑', g: 3, ab: ['guard', 'line'], lore: '전대의 권법 고수가 평생 끼었다는 검은 쇠 권갑. 손등에 주먹 자국이 닳아 있다.' },
  { n: '금강수투', sub: '수투', g: 3, ab: ['guard', 'antidote'], lore: '금사로 짠 장갑. 칼날을 맨손으로 잡아도 손이 상하지 않는다. 독을 묻힌 물건도 집는다.' },
  { n: '오금조갑', sub: '조갑', g: 2, ab: ['first', 'line'], lore: '다섯 쇠를 섞은 손톱 갑. 조법을 쓰던 어느 노파의 것이었다.' },
  { n: '호심동경', sub: '호심경', g: 2, ab: ['guard', 'warn'], lore: '가슴에 차는 둥근 구리 거울. 칼끝이 닿으면 맑은 소리가 난다.' },
  { n: '천잠보의', sub: '보의', g: 3, ab: ['guard', 'temp'], lore: '천잠사로 짠 속옷. 얇아서 옷 안에 입어도 모른다. 칼이 미끄러진다.' },
  { n: '금사호신의', sub: '보의', g: 3, ab: ['guard', 'antidote'], lore: '금실을 촘촘히 엮은 호신의. 칼과 독을 함께 막는다는 말이 있다.' },
  { n: '귀면구', sub: '면구', g: 2, ab: ['hidden', 'warn'], lore: '도깨비 얼굴의 쇠 가면. 쓰면 상대가 한 걸음 물러선다.' },
  { n: '매화침통', sub: '암기', g: 2, ab: ['hidden', 'first'], lore: '누르면 매화 꽃잎처럼 다섯 침이 퍼져 나가는 대롱.' },
  { n: '칠성비도', sub: '암기', g: 3, ab: ['first', 'hidden', 'warn'], lore: '일곱 자루가 한 벌인 비도. 자루마다 북두의 별 하나가 새겨져 있다.' },
  { n: '피독주', sub: '구슬', g: 3, ab: ['antidote', 'calm'], lore: '입에 머금으면 독 기운이 구슬로 빨려 든다는 구슬. 독을 먹으면 검게 흐려졌다가 맑아진다.' },
  { n: '야명주', sub: '구슬', g: 2, ab: ['night'], lore: '밤이면 스스로 빛나는 구슬. 동굴 하나를 밝힌다.' },
  { n: '화룡주', sub: '구슬', g: 3, ab: ['temp', 'rage'], lore: '안에 불씨가 도는 붉은 구슬. 쥐고 있으면 겨울에도 땀이 난다.' },
  { n: '정수주', sub: '구슬', g: 2, ab: ['temp', 'warn'], lore: '물속에서도 숨이 트인다는 푸른 구슬.' },
  { n: '빙백한옥', sub: '옥', g: 3, ab: ['calm', 'regen'], lore: '만년 얼음 밑에서 캔 옥. 위에 앉아 운기하면 머리가 맑아진다.' },
  { n: '온양옥패', sub: '옥', g: 3, ab: ['regen', 'temp'], lore: '늘 사람 살처럼 따뜻한 옥패. 지니면 기혈이 잘 돈다.' },
  { n: '청심옥', sub: '옥', g: 2, ab: ['calm', 'insight'], lore: '마음을 맑힌다는 푸른 옥. 심마가 오는 밤에 쥐고 잤다는 고승이 있었다.' },
  { n: '자운옥침', sub: '옥', g: 3, ab: ['insight', 'regen'], lore: '보랏빛 구름 무늬의 옥베개. 베고 자면 낮에 막혔던 초식이 꿈에 풀린다.' },
  { n: '칠보금반', sub: '기물', g: 3, ab: [], lore: '일곱 보석을 박은 금 쟁반. 어느 왕부의 잔칫상에 올랐다.' },
  { n: '청동 사족정', sub: '기물', g: 2, ab: [], lore: '네 발 달린 옛 청동 솥. 골동을 아는 사람이면 눈이 휘둥그레진다.' },
  { n: '천년 이무기의 내단', sub: '영약재', g: 3, ab: [], lore: '천 년 묵은 이무기의 뱃속에서 나온 구슬. 그대로 삼키면 위험하고, 단로에 넣으면 큰 영약이 된다.' },
  { n: '설련 뿌리', sub: '영약재', g: 2, ab: [], lore: '설산 꼭대기에서 백 년에 한 번 피는 연꽃의 뿌리.' },
];
TR.NAMED = NAMED;

function pickAbil(P, sub, g) {
  const ab = SUB[sub].ab, keys = Object.keys(ab); if (!keys.length) return [];
  const n = g >= 4 ? 3 : g >= 3 ? 2 : g >= 2 ? (RND(P) < 0.5 ? 2 : 1) : g >= 1 ? 1 : 0, out = [];
  for (let k = 0; k < n; k++) { const pool = keys.filter(x => !out.includes(x)); if (!pool.length) break; out.push(pool[wch(P, pool.map(x => ab[x]))]); }
  return out;
}
function nameFor(P, sub, g) {
  const d = SUB[sub], tail = pk(P, d.t);
  if (d.cat === '병기') return (g >= 3 ? pk(P, FRONT.병기) + pk(P, FRONT.병기2) : pk(P, FRONT.병기) + pk(P, FRONT.병기2)) + tail;
  if (d.cat === '유물') return pk(P, FRONT.유물) + tail;
  if (d.cat === '암기') return pk(P, ['매화', '칠성', '추혼', '이화', '비연', '오독', '낙엽', '유성']) + tail;
  if (d.cat === '보물') return pk(P, FRONT.보물) + tail;
  if (d.cat === '기물') return pk(P, FRONT.기물) + tail;
  if (d.cat === '영약재') return pk(P, ['백년 영사의', '천년 독교의', '설산 거미의', '심산 산삼의', '화산 영지의']) + ' ' + tail;
  return tail;
}
let SEQ = 0;
// 보물 하나를 만든다. kind: SUB 이름(검·옥…) 또는 갈래 이름(병기·유물·암기·보물·비급·영약재·기물) 또는 비움
function make(grade, kind, P, o = {}) {
  const g = Math.max(0, Math.min(4, grade | 0));
  let sub = SUB[kind] ? kind : CAT_SUBS[kind] ? pk(P, CAT_SUBS[kind]) : pk(P, ['검', '도', '창', '권갑', '보의', '호심경', '암기', '구슬', '옥', '구슬', '비급', '기물', '영약재']);
  const named = !o.plain && g >= 2 && RND(P) < 0.3 ? NAMED.filter(x => x.sub === sub && x.g === Math.min(3, g) && !(P && (P.items || []).some(y => y.n === x.n))) : [];
  const nm = named.length ? pk(P, named) : null;
  const year = P ? P.year : 1500, made = year - 30 - Math.floor(RND(P) * (g >= 3 ? 500 : 150));
  const owners = []; let y = made + 10;
  for (let k = 0, no = g >= 2 ? 1 + Math.floor(RND(P) * 3) : 0; k < no; k++) { owners.push({ name: pk(P, PREV), y, end: pk(P, END) }); y += 20 + Math.floor(RND(P) * 60); if (y > year - 3) break; }
  const it = {
    id: `tr${Date.now() % 100000}_${++SEQ}`, n: nm ? nm.n : nameFor(P, sub, g), sub, cat: SUB[sub].cat, g,
    ab: nm ? nm.ab.slice() : pickAbil(P, sub, g), mat: SUB[sub].cat === '병기' || SUB[sub].cat === '유물' ? pk(P, MAT) : null,
    maker: SUB[sub].cat === '비급' || SUB[sub].cat === '영약재' ? null : pk(P, MAKER), made, owners, lore: nm ? nm.lore : '',
    val: Math.round(VALUE[g] * (0.8 + RND(P) * 0.4)), lure: g >= 3 || (nm && g >= 2),
  };
  if (it.cat === '비급') { it.ag = Math.min(5, g + 1); it.n = `${pk(P, ['실전된 ', '전대 고수의 ', '불탄 장경각의 ', '옛 세가의 '])}${pk(P, ['검보', '도보', '권보', '심법', '보법', '창보'])} ${pk(P, SUB.비급.t)}`; it.lore = it.lore || pk(P, ['절반이 불에 그을렸다. 남은 장마다 붉은 먹으로 주석이 달렸다.', '대가가 늘그막에 적은 수기. 글씨가 떨린다.', '잔본이다. 앞뒤가 끊겨 해독이 필요하다.']); }
  if (it.cat === '영약재') it.pq = ['하품', '중품', '중품', '상품', '극품'][g];
  if (it.cat === '기물') it.val = Math.round(it.val * 1.4);
  if (it.cat === '병기' && g >= 3 && !it.lore) it.lore = pk(P, ['칼집에서 반 치만 뽑아도 방이 서늘해진다.', '날에 물결 무늬가 흐른다.', '임자를 고른다는 말이 따라다닌다.']);
  if (P) { (P._trMade = P._trMade || 0); P._trMade++; }
  return it;
}
TR.make = make;
const WLV = [0, 0, 1, 2, 3]; // 보물 등급 → P.weapon(명병 1·보검 2·신병이기 3)
// 내게 준다. 신품 병기는 신병이기(LIFE.RL)로 들어간다
function give(P, it, how) {
  const i = I(); P.items = P.items || [];
  if (it.cat === '병기' && it.g >= 4 && LIFE.RL && LIFE.RL.bind) {
    const rs = LIFE.RL.gen(P), r = { id: rs.length + 1, n: it.n, kind: it.sub === '편' ? '편' : it.sub, maker: it.maker, made: it.made, owners: it.owners.slice(), holder: null, curse: it.ab.includes('rage'), kin: false, abil: it.ab };
    rs.push(r); LIFE.RL.bind(P, r, ''); S('relicGive'); return it;
  }
  it.from = how || it.from || ''; it.y = P.year; it.owners.push({ name: P.name, y: P.year, end: null, me: true });
  P.items.push(it); S('give'); S('give_' + it.cat);
  if (it.cat === '병기') wield(P, it);
  if (P.items.filter(x => !x.lost).length >= 5) i.addAch(P, '보물 다섯');
  return it;
}
TR.give = give;
// 병기 보물을 쥔다: 지금 병기보다 나을 때만
function wield(P, it) {
  const lv = WLV[it.g]; if (!lv || lv < (P.weapon || 0) || (P.blade && P.blade.relic && !P.blade.lost)) return false;
  const b = P.blade;
  P.blade = { kind: it.sub, name: it.n, born: P.year, broken: false, lost: false, kills: (b && b.kills) || 0, item: it.id };
  P.weapon = lv; it.held = true; for (const x of P.items) if (x !== it && x.cat === '병기') x.held = false;
  return true;
}
const items = P => (P.items || []).filter(x => !x.lost && !x.gone);
// 덕을 보는 보물: 쥔 병기 하나 + 칸마다 하나(등급 높은 것) + 쥔 신병이기의 능력
function active(P) {
  if (P._trA && P._trA.y === P.year && P._trA.k === (P.items || []).length + ':' + (P.blade && P.blade.item) + ':' + P.weapon) return P._trA.l;
  const out = [], slot = {};
  for (const it of items(P).sort((a, b) => b.g - a.g)) {
    if (it.cat === '병기') { if (it.held && P.blade && P.blade.item === it.id && !P.blade.lost && !P.blade.broken) out.push(it); continue; }
    const s = SUB[it.sub].slot; if (!s || slot[s]) continue; slot[s] = 1; out.push(it);
  }
  const r = LIFE.RL && LIFE.RL.mine && LIFE.RL.mine(P);
  if (r) { if (!r.abil) r.abil = pickAbil(P, SUB[r.kind] ? r.kind : '검', 4); out.push({ n: r.n, ab: r.abil, g: 4, cat: '병기', sub: r.kind, relic: true }); }
  P._trA = { y: P.year, k: (P.items || []).length + ':' + (P.blade && P.blade.item) + ':' + P.weapon, l: out };
  return out;
}
TR.active = active;
const has = (P, a) => active(P).find(x => x.ab.includes(a));
TR.has = has;

// ---------- 2. 엔진 효과(artfx 감싸기) ----------
const FOE_COLD = /빙|한|설|북해|얼음|화|염|열양|불/, FOE_POISON = /독|당가|오독|만독|묘강|남만/, NIGHT = /밤|야습|자객|습격|복면|도둑|밤손님|추살|동굴|무덤/;
function wrapAF() {
  const AF = LIFE.AF; if (!AF || AF._trWrapped) return; AF._trWrapped = true;
  const pre0 = AF.pre, post0 = AF.post, hurt0 = AF.hurtLv, train0 = AF.trainMul, ng0 = AF.ngMul, dev0 = AF.deviateMul, scene0 = AF.sceneMul;
  AF.pre = function (P, n, opts, res) {
    const ctx = pre0.apply(this, arguments); if (!ctx || !P.items && !(LIFE.RL && LIFE.RL.mine && LIFE.RL.mine(P))) return ctx;
    const act = active(P); if (!act.length) return ctx;
    const role = (n.role || '') + (n.org || '') + (n.group || ''), title = (opts && opts.title) || '', m = I().mainArt(P), got = [];
    const on = (a, f) => { const it = act.find(x => x.ab.includes(a)); if (it) { f(it); got.push([a, it]); } };
    on('aura', it => { if (it.cat === '병기') ctx.a *= 1.06; });
    on('line', it => { const k = m && m.def.k, g = { 검: '검', 도: '도', 창: '창', 편: '편', 권갑: '권', 수투: '장', 조갑: '조' }[it.sub]; if (k && g && (k === g || (g === '권' && /권|각|퇴/.test(k)) || (g === '창' && /봉|창/.test(k)))) ctx.a *= 1.08; else got.pop(); });
    on('first', () => { ctx.a *= 1.04; ctx.flee += 5; });
    on('hidden', () => { if (RND(P) < 0.35) ctx.a *= 1.07; else got.pop(); });
    on('night', () => { if (NIGHT.test(title + role)) ctx.a *= 1.06; else got.pop(); });
    on('rage', () => { if (opts && opts.lethal) ctx.a *= 1.07; else got.pop(); });
    on('warn', () => { if (opts && opts.lethal) { ctx.flee += 15; ctx.deathMul *= 0.85; } else got.pop(); });
    on('antidote', () => { if (FOE_POISON.test(role)) ctx.b *= 0.94; else got.pop(); });
    on('temp', () => { if (FOE_COLD.test(role)) ctx.b *= 0.95; else got.pop(); });
    ctx.a = Math.max(0.8, Math.min(1.4, ctx.a)); ctx.b = Math.max(0.75, Math.min(1.25, ctx.b));
    ctx.tr = got; if (got.length) S('fightOn');
    return ctx;
  };
  AF.post = function (P, n, stage, ctx, opts) {
    post0.apply(this, arguments);
    if (!ctx || !ctx.tr || !P.alive) return;
    const win = /승/.test(stage), q = !(opts && opts.quiet), act = active(P);
    const sv = act.find(x => x.ab.includes('sever'));
    if (sv && win && !n.beast && !n.broken && RND(P) < 0.2) { n.broken = 1; S('line_sever'); if (q && !ctx.said) { ctx.said = true; say(P, `「${sv.n}」${J(sv.n, '이가').slice(sv.n.length)} 지나간 자리에서 ${n.name}의 칼이 두 동강 났다. 자른 자리가 거울처럼 매끈했다.`, 'ok'); } return; }
    if (!q || ctx.said || !ctx.tr.length || RND(P) > 0.3) return;
    const [a, it] = pk(P, ctx.tr), nm = `「${it.n}」`;
    const L = {
      aura: `${J(nm, '이가')} 울며 칼끝에 서늘한 빛을 토했다. ${J(n.name, '이가')} 받아 낸 손목을 떨었다.`,
      line: `${nm}에 밴 옛 주인의 손버릇이 내 초식과 맞물렸다. 몸이 저절로 다음 수를 알았다.`,
      first: `${nm} 덕에 내 손이 반 박자 먼저 나갔다.`,
      hidden: `품 안의 ${J(nm, '이가')} 마지막 순간에 날았다. ${J(n.name, '은는')} 그것을 보지 못했다.`,
      night: `${J(nm, '이가')} 어둠을 밝혔다. 상대의 그림자가 다 보였다.`,
      rage: `${J(nm, '을를')} 쥔 손에서 피 냄새가 올라왔다. 칼이 사나워졌다.`,
      warn: `싸움 직전 ${J(nm, '이가')} 차갑게 식었다. 덕분에 첫 칼을 피했다.`,
      antidote: `${J(n.name, '이가')} 뿌린 독 기운이 ${nm} 쪽으로 빨려 들었다.`,
      temp: `${J(n.name, '의')} 무공에 실린 한기와 열기가 ${nm} 앞에서 흩어졌다.`,
    };
    if (L[a]) { ctx.said = true; S('line_' + a); say(P, L[a], win ? 'ok' : 'muted'); }
  };
  AF.hurtLv = function (P, lv, o) {
    lv = hurt0.apply(this, arguments);
    if (lv >= 2 && (!o || !o.kind || o.kind === '외상')) { const it = has(P, 'guard'); if (it && RND(P) < 0.3) { S('guard'); if (P._af && !P._af.said && RND(P) < 0.5) { P._af.said = true; say(P, `칼끝이 ${J(`「${it.n}」`, '에')} 걸려 미끄러졌다. 깊이 들지 않았다.`, 'ok'); } return lv - 1; } }
    return lv;
  };
  if (train0) AF.trainMul = function (P) { return train0.apply(this, arguments) * (has(P, 'insight') ? 1.08 : 1); };
  if (ng0) AF.ngMul = function (P) { return ng0.apply(this, arguments) * (has(P, 'regen') ? 1.1 : 1); };
  if (dev0) AF.deviateMul = function (P) { return dev0.apply(this, arguments) * (has(P, 'calm') ? 0.75 : 1) * (has(P, 'rage') ? 1.2 : 1); };
  if (scene0) AF.sceneMul = function (P, n) { let v = scene0.apply(this, arguments); for (const it of active(P)) { if (it.cat === '병기' && it.ab.includes('aura')) v *= 1.06; if (it.ab.includes('first')) v *= 1.04; } return Math.min(1.4, v); };
}
wrapAF();

// ---------- 3. 해마다(life.js 해 끝, 막히지 않는 자리) ----------
TR.tick = function (P) {
  if (!P.alive || !P.items) return;
  // 병기 보물이 부러지거나(AF.post) 다른 병기로 바뀌었으면
  for (const it of P.items) if (it.cat === '병기' && it.held && !(P.blade && P.blade.item === it.id)) it.held = false;
  const h = P.items.find(x => x.held);
  if (h && P.weapon < WLV[h.g]) { h.held = false; h.gone = true; S('broke'); say(P, `「${h.n}」${J(h.n, '이가').slice(h.n.length)} 부러졌다. 조각을 비단에 싸서 짐 바닥에 넣었다.`, 'ng'); }
  // 맞는 갈래의 병기 보물이 있으면 쥔다
  if (!P.items.some(x => x.held) && !(P.blade && P.blade.relic && !P.blade.lost)) {
    const g = LIFE.RL && LIFE.RL.mainG ? LIFE.RL.mainG(P) : null, w = items(P).filter(x => x.cat === '병기' && WLV[x.g] >= (P.weapon || 0) && (!g || g === x.sub || (g === '창' && x.sub === '편'))).sort((a, b) => b.g - a.g)[0];
    if (w) wield(P, w);
  }
  // 독 막기
  if (P.poison && has(P, 'antidote') && RND(P) < 0.7) { P.poison = 0; S('antidoteCure'); say(P, `몸에 남은 독 기운이 ${J(`「${has(P, 'antidote').n}」`, '으로')} 빨려 나갔다. 구슬처럼 맑던 빛이 한동안 흐렸다.`, 'muted'); }
};

// ---------- 4. 얻는 길 · 잃는 길(해마다 사건) ----------
const EV = {}; TR._ev = EV; // 측정용
TR.year = function* (P) {
  if (!P.alive || P.age < 14 || P.captivity || P.jail) return;
  const i = I(), it = items(P), lure = it.filter(x => x.lure);
  // 의뢰한 칼이 나왔다
  if (P.trOrder && P.trOrder.due <= P.year) { P.month = 2 + Math.floor(RND(P) * 10); yield* EV.delivery(P); return; }
  const cand = [];
  if (P.age >= 16 && P.realm >= 1) cand.push(['ruin', 0.018 + P.realm * 0.003]);
  if (P.age >= 20 && P.wealth >= 250) cand.push(['auction', 0.012 + Math.min(0.02, P.wealth / 100000)]);
  if (P.age >= 20 && P.realm >= 2 && P.wealth >= 200 && !P.trOrder && !(P.trOrdY > P.year - 8) && !it.some(x => x.cat === '병기' && x.g >= 3)) cand.push(['order', 0.012]);
  if (P.age >= 16) cand.push(['peddler', 0.015]);
  if (lure.length) cand.push(['thief', 0.03 + lure.length * 0.01]);
  const lost = (P.items || []).find(x => x.lost && !x.gone && !x.back && x.lostY < P.year);
  if (lost && P.realm >= 1) cand.push(['retake', 0.12]);
  if (P.age >= 58 && it.some(x => x.g >= 2)) cand.push(['heir', 0.12]);
  if (it.some(x => x.cat === '비급' && !x.done)) cand.push(['decode', 0.35]);
  if (it.some(x => x.cat === '영약재')) cand.push(['herb', 0.3]);
  const tot = cand.reduce((a, c) => a + c[1], 0);
  if (!cand.length || RND(P) >= Math.min(0.5, tot)) return;
  const k = cand[wch(P, cand.map(c => c[1]))][0];
  P.month = 2 + Math.floor(RND(P) * 10); S('ev_' + k);
  yield* EV[k](P);
};
const gradeFor = (P, bias = 0) => { const r = RND(P) + bias; return r < 0.45 ? 1 : r < 0.82 ? 2 : r < 0.985 ? 3 : 4; };
const gradeW = g => GRADE[g];
function desc(it) { const ab = it.ab.map(a => ABIL[a].n).join('·'); return `${GRADE[it.g]} ${it.sub}${ab ? ` · ${ab}` : ''}`; }
TR.desc = desc;

// 옛 고수의 동부·유적
EV.ruin = function* (P) {
  const i = I(), place = i.nearPlace ? i.nearPlace(P, 120) : P.place, pn = i.placeName ? i.placeName(place) : '';
  const who = pk(P, ['백 년 전에 사라진 검객', '마교를 등진 장로', '이름을 숨긴 기관 명인', '망한 세가의 마지막 가주', '은거한 고승']);
  const how = pk(P, [`${pn} 뒷산 폭포 뒤에 굴이 하나 있다는 나무꾼의 말`, `${pn} 근처 무너진 사당 바닥에서 나온 돌 판`, `약초꾼이 벼랑 아래서 주웠다는 녹슨 열쇠`, `객잔 늙은이가 술값 대신 내민 낡은 지도`]);
  const ch = yield* ask(P, '동부', `${J(how, '을를')} 따라갔다. 이끼 낀 돌문에 「${who}의 거처」라 새겨져 있다. 문틈에서 찬 바람이 나온다. 안에 기관이 있을지도 모른다.`,
    [['안으로 들어간다', '수읽기·순발. 기관을 넘으면 보물'], ['문 앞만 살피고 쓸 만한 것을 챙긴다', '덜 위험하다. 작은 것'], ['돌문을 도로 덮고 떠난다', '']], P.realm >= 3 ? 0 : wch(P, [2, 2, 0.5]));
  if (ch === 2) { say(P, '돌문을 이끼로 덮어 두고 내려왔다. 그날 밤 그 문이 꿈에 나왔다.', 'muted'); return; }
  if (ch === 1) { const it = make(gradeFor(P, -0.3) >= 2 ? 1 : 1, pk(P, ['기물', '암기', '구슬', '영약재']), P); give(P, it, '동부 어귀'); say(P, `문 앞 돌 상자에서 ${J(`「${it.n}」`, '을를')} 찾았다. ${desc(it)}.`, 'ok'); return; }
  const r1 = i.check(P, '수읽기', 55, P.realm * 3), r2 = i.check(P, '순발', 55, P.realm * 3);
  if (!r1.ok && !r2.ok) { i.hurtMe(P, 2, { why: '동부의 기관에 걸려' }); say(P, '발밑 돌이 꺼지며 쇠뇌가 쏟아졌다. 몸을 굴려 빠져나왔지만 화살 하나가 깊이 박혔다. 안쪽 문은 끝내 열지 못했다.', 'ng'); return; }
  const g = gradeFor(P, (r1.ok && r2.ok ? 0.15 : 0) + (r1.crit || r2.crit ? 0.1 : 0));
  const it = make(g, pk(P, ['병기', '유물', '유물', '보물', '비급', '암기']), P); give(P, it, `${who}의 동부`); i.addAch(P, '동부를 열다');
  if (!r1.ok || !r2.ok) i.hurtMe(P, 1, { why: '동부의 기관에 스쳐' });
  say(P, `${r1.ok ? '바닥 돌의 결을 읽고 기관을 피했다.' : '기관 하나를 몸으로 받아 냈다.'} 맨 안쪽 돌 침상 위에 해골 하나가 가부좌를 틀고 있었다. 무릎 위에 ${J(`「${it.n}」`, '이가')} 놓여 있었다. ${desc(it)}. ${it.lore || ''}`, 'big');
  P.events.push(`${P.age}세에 ${who}의 동부에서 ${J(`「${it.n}」`, '을를')} 얻었다`);
};
// 경매
EV.auction = function* (P) {
  const i = I(), lots = [0, 1, 2].map(() => make(gradeFor(P, 0.1), null, P)), city = i.atText(P);
  const price = it => Math.round(it.val * (1.1 + RND(P) * 0.4));
  const opts = lots.map(it => [`「${it.n}」에 값을 부른다`, `${desc(it)} · 시작가 ${i.money(Math.round(it.val * 0.7))}`]).concat([['구경만 한다', '']]);
  const afford = lots.map((it, k) => [k, price(it)]).filter(([, p]) => p <= P.wealth * 0.8);
  const ch = yield* ask(P, '경매', `${city}의 큰 전장 뒤뜰에서 밤 경매가 열렸다. 등불 아래 붉은 천이 하나씩 걷혔다. 앞자리에는 세가의 집사와 이름 모를 큰손이 앉았다.`, opts, afford.length ? afford[afford.length - 1][0] : opts.length - 1);
  if (ch === opts.length -1) { say(P, '값이 오르는 소리만 듣다 나왔다. 마지막 물건은 처음 값의 다섯 배에 팔렸다.', 'muted'); return; }
  const it = lots[ch], p = price(it), rival = i.makeNpc(P, pk(P, ['세가의 집사', '복면을 쓴 큰손', '서역 상인', '흑도 방회의 회계']), [-1, 1]);
  if (p > P.wealth) { say(P, `${J(rival.name, '이가')} 손가락 하나를 더 들었다. 내 주머니로는 따라갈 수 없는 값이었다.`, 'muted'); return; }
  const c2 = yield* ask(P, '경매', `${J(rival.name, '이가')} 끝까지 따라붙었다. 값이 ${i.money(p)}까지 올랐다.`, [['값을 올려 가져온다', `${i.money(p)}`], ['물러선다', ''], ['내주고 뒤를 밟는다', '경매가 끝난 밤길. 싸움이 된다']], P.wealth >= p * 1.5 ? 0 : 1, rival);
  if (c2 === 1) { say(P, '손을 내렸다. 망치 소리가 났다.', 'muted'); return; }
  if (c2 === 0) { P.wealth -= p; give(P, it, '경매'); i.addAch(P, '경매의 큰손'); say(P, `망치 소리와 함께 ${J(`「${it.n}」`, '이가')} 내 것이 되었다. ${i.money(p)}. ${desc(it)}. ${it.lore || ''}`, 'ok'); return; }
  rival.realm = Math.max(rival.realm || 0, P.realm - 1); P.align -= 4;
  const r = yield* i.fightAsk(P, rival, '경매 뒤의 밤길', { lethal: false }); if (!P.alive) return;
  if (r.win) { give(P, it, '빼앗음'); i.addFame(P, 120, 'infamy'); say(P, `골목 끝에서 ${J(rival.name, '을를')} 막아섰다. 보따리를 빼앗아 돌아왔다. ${J(`「${it.n}」`, '이가')} 손에 남았지만 그 밤 일을 본 눈이 있었다.`, 'muted'); }
  else say(P, `${J(rival.name, '의')} 호위가 생각보다 셌다. 빈손으로 돌아왔다.`, 'ng');
};
// 명장에게 제작 의뢰: 재료를 모은다
EV.order = function* (P) {
  const i = I(), smith = i.makeNpc(P, '명장', [-3, -1], { band: [0, 2] }); smith.t = '중';
  const g = I().mainArt(P), sub = LIFE.RL && LIFE.RL.mainG ? ({ 검: '검', 도: '도', 창: '창', 권: '권갑' }[LIFE.RL.mainG(P)] || '검') : '검';
  const mat = pk(P, MAT), cost = Math.round(VALUE[3] * 0.12);
  const ch = yield* ask(P, '명장', `칼 잘 벼리기로 이름난 ${J(smith.name, '이가')} 근처에 산다. 찾아가니 화로 앞에서 고개도 들지 않았다. "${sub} 하나? ${J(mat, '이가')} 있으면 생각해 보지. 쇠가 없으면 칼도 없다."`,
    [[`${J(mat, '을를')} 사서 모은다`, `${i.money(cost)}. 두 해 뒤에 받는다`], [`${J(mat, '을를')} 직접 구하러 간다`, '험한 길. 싸움이나 판정. 성공하면 값이 덜 든다'], ['그만둔다', '']], P.wealth >= cost * 2 ? 0 : P.realm >= 3 ? 1 : 2, smith);
  if (ch === 2) { say(P, '화로 소리를 뒤로하고 나왔다.', 'muted'); return; }
  let bonus = 0;
  if (ch === 0) { if (P.wealth < cost) { say(P, '재료값이 모자랐다. 다음을 기약했다.', 'muted'); return; } P.wealth -= cost; }
  else {
    const n = i.makeNpc(P, pk(P, ['광산을 지키는 흑도', '설산의 독사 떼', '운석 자리를 지키는 산적']), [0, 1]);
    const r = yield* i.fightAsk(P, n, `${J(mat, '을를')} 구하러`, {}); if (!P.alive) return;
    if (!r.win) { say(P, `${J(mat, '을를')} 끝내 손에 넣지 못했다.`, 'ng'); return; }
    P.wealth -= Math.round(cost * 0.3); bonus = 0.1; say(P, `${J(mat, '을를')} 등에 지고 내려왔다. ${J(smith.name, '이가')} 처음으로 고개를 들었다.`, 'ok');
  }
  i.meet(P, smith, '아는 사람'); P.trOrder = { due: P.year + 2, sub, mat, smith: smith.name, sid: smith.id, bonus }; P.trOrdY = P.year; S('ordered');
  say(P, `${J(smith.name, '이가')} 화로에 불을 더 넣었다. "두 해 뒤에 오게. 그 전에 오면 칼 대신 망치가 날아갈 걸세."`, 'muted');
};
EV.delivery = function* (P) {
  const i = I(), o = P.trOrder; P.trOrder = null; S('delivered');
  const r = i.check(P, '자질:근골', 40);
  const g = RND(P) + o.bonus < 0.12 ? 4 : RND(P) + o.bonus < 0.7 ? 3 : 2;
  const it = make(g, o.sub, P, { plain: true }); it.mat = o.mat; it.maker = `명장 ${o.smith}`; it.owners = [];
  it.n = (g >= 3 ? pk(P, FRONT.병기) + pk(P, FRONT.병기2) : pk(P, FRONT.병기) + pk(P, FRONT.병기2)) + (SUB[o.sub].t[0]);
  const ch = yield* ask(P, '명장의 칼', `${J(o.smith, '이가')} 두 해 만에 사람을 보냈다. 대장간 벽에 ${J(o.mat, '으로')} 벼린 ${J(o.sub, '이가')} 걸려 있었다. "이름은 주인이 짓게." ${desc(it)}.`,
    [[`${LIFE._in.J('「' + it.n + '」', '이라')} 부른다`, ''], ['이름 없이 쓴다', '이름 없는 칼']], 0);
  if (ch === 1) it.n = `${o.smith}의 ${o.sub}`;
  give(P, it, '명장의 의뢰'); i.addAch(P, '명장의 칼');
  say(P, `${J(`「${it.n}」`, '을를')} 받았다. 손에 쥐니 무게가 팔에 꼭 맞았다.${g >= 4 ? ' 명장이 칼을 건네며 손을 떨었다. "평생 다시는 이런 걸 못 만들 걸세."' : ''}`, 'big');
  P.events.push(`${P.age}세에 명장 ${o.smith}에게서 ${J(`「${it.n}」`, '을를')} 받았다`);
};
// 떠돌이 상인: 진짜일 수도 가짜일 수도
EV.peddler = function* (P) {
  const i = I(), fake = RND(P) < 0.45, it = make(fake ? 3 : gradeFor(P, -0.1), pk(P, ['구슬', '옥', '유물', '암기', '기물', '비급']), P);
  const ask0 = Math.round((fake ? it.val * 0.25 : it.val * 0.7)), n = i.makeNpc(P, '떠돌이 골동상', [-3, -1]);
  const ch = yield* ask(P, '골동상', `${J(n.name, '이가')} 보따리를 풀었다. "${it.n}이오. ${GRADE[it.g]}이라면 믿겠소? 급한 사정이 있어 ${i.money(ask0)}에 넘기리다."`,
    [['자세히 살펴본다', '학식·수읽기. 진짜인지 가린다'], ['그냥 산다', `${i.money(ask0)}`], ['사지 않는다', '']], P.wealth >= ask0 * 3 ? 0 : 2, n);
  if (ch === 2 || P.wealth < ask0) { say(P, `${J(n.name, '은는')} 보따리를 다시 묶어 다음 고을로 갔다.`, 'muted'); return; }
  if (ch === 0) {
    const r = i.check(P, I().baseOf && I().baseOf(P, '수읽기') >= I().baseOf(P, '학식') ? '수읽기' : '학식', 55);
    if (r.ok && fake) { S('fakeSeen'); say(P, '등불에 비춰 보니 이음매가 보였다. 옛것을 흉내 낸 가짜다. 골동상은 웃으며 보따리를 묶었다.', 'ok'); return; }
    if (r.ok) { const p = Math.round(ask0 * 0.8); P.wealth -= p; give(P, it, '골동상'); say(P, `진짜다. 모르는 척 값을 깎아 ${i.money(p)}에 샀다. ${desc(it)}.`, 'ok'); return; }
  }
  P.wealth -= ask0;
  if (fake) { S('fakeBought'); say(P, `${i.money(ask0)}을 치렀다. 몇 달 뒤 골동에 밝은 사람에게 보이니 고개를 저었다. 가짜였다.`, 'ng'); return; }
  give(P, it, '골동상'); say(P, `${i.money(ask0)}에 ${J(`「${it.n}」`, '을를')} 샀다. ${desc(it)}.`, 'ok');
};
// 도둑·탐내는 자
EV.thief = function* (P) {
  const i = I(), it = pk(P, items(P).filter(x => x.lure)), n = i.makeNpc(P, pk(P, ['밤손님', '이름난 대도', '보물 사냥꾼', '세가가 보낸 자']), [0, 1]);
  const ch = yield* ask(P, '노리는 자', `${J(`「${it.n}」`, '을를')} 지닌 것이 소문났다. 객잔 아래층에서 낯선 얼굴이 내 방 쪽을 자꾸 올려다본다. 오늘 밤이 고비다.`,
    [['칼을 안고 깨어 있는다', '싸움이 된다'], ['다른 데 숨겨 둔다', '수읽기'], ['소문을 거꾸로 흘려 덫을 놓는다', '수읽기 어렵게. 잡으면 이름이 난다']], 0, n);
  if (ch === 1) { const r = i.check(P, '수읽기', 50); if (r.ok) { say(P, '보따리를 마구간 여물통 밑에 묻었다. 밤사이 방이 뒤집혔지만 아무것도 없었다.', 'ok'); return; } }
  if (ch === 2) { const r = i.check(P, '수읽기', 65); if (r.ok) { i.addFame(P, 150); say(P, `빈 상자를 보란 듯이 두고 숨어 기다렸다. 자정에 들어온 ${J(n.name, '을를')} 덮쳐 묶었다. 관아에 넘기니 현상금이 붙은 자였다.`, 'ok'); P.wealth += 20; return; } }
  const r = yield* i.fightAsk(P, n, '보물 도둑', { lethal: true }); if (!P.alive) return;
  if (r.win) { say(P, `${J(n.name, '은는')} 창문으로 달아났다. ${J(`「${it.n}」`, '은는')} 그대로였다.`, 'ok'); return; }
  it.lost = true; it.lostY = P.year; it.taker = n.name; it.held = false; S('stolen');
  if (P.blade && P.blade.item === it.id) { P.blade = null; P.weapon = 0; }
  say(P, `깨어 보니 ${J(`「${it.n}」`, '이가')} 없었다. 창틀에 진흙 발자국 하나. ${J(n.name, '의')} 얼굴을 잊지 않기로 했다.`, 'ng');
  P.events.push(`${P.age}세에 ${J(`「${it.n}」`, '을를')} 도둑맞았다`);
};
EV.retake = function* (P) {
  const i = I(), it = (P.items || []).find(x => x.lost && !x.gone && !x.back), n = i.makeNpc(P, `${J(`「${it.n}」`, '을를')} 가진 자`, [0, 1]);
  const ch = yield* ask(P, '되찾기', `${J(`「${it.n}」`, '이가')} ${pk(P, ['이웃 고을 전당포에 걸렸다는', '어느 흑도 두목의 허리에 차여 있다는', '경매에 나온다는'])} 소문을 들었다. 가져간 자는 ${it.taker || '모르는 사람'}이다.`,
    [['찾아가 되찾는다', '싸움'], ['값을 치르고 되산다', `${i.money(Math.round(it.val * 0.6))}`], ['잊는다', '']], P.realm >= 2 ? 0 : P.wealth >= it.val ? 1 : 2, n);
  if (ch === 2) { it.back = true; it.gone = true; say(P, '손을 떠난 물건은 손을 떠난 것이다. 마음에서 지웠다.', 'muted'); return; }
  if (ch === 1) { const p = Math.round(it.val * 0.6); if (P.wealth < p) { say(P, '값이 모자랐다.', 'muted'); return; } P.wealth -= p; }
  else { const r = yield* i.fightAsk(P, n, '빼앗긴 보물', { lethal: true }); if (!P.alive) return; if (!r.win) { say(P, '되찾지 못했다. 다음에 다시 오기로 했다.', 'ng'); return; } }
  it.lost = false; it.back = true; S('retaken'); say(P, `${J(`「${it.n}」`, '이가')} 다시 손에 돌아왔다. 닦아 보니 흠집 하나가 늘어 있었다.`, 'ok');
};
// 물려준다
EV.heir = function* (P) {
  const i = I(), heirs = (P.bonds || []).filter(b => b.alive !== false && !b.gone && (b.rels || []).some(r => ['제자', '아들', '딸', '자식', '대제자'].includes(r)));
  const it = items(P).sort((a, b) => b.g - a.g)[0]; if (!it) return;
  if (!heirs.length) { if (it.handY) return; it.handY = P.year; say(P, `늘그막에 ${J(`「${it.n}」`, '을를')} 닦다가 물려줄 사람이 없다는 것을 알았다.`, 'muted'); return; }
  const h = heirs.sort((a, b) => (b.bond || 0) - (a.bond || 0))[0];
  const ch = yield* ask(P, '물려준다', `${J(h.name, '이가')} 문안을 왔다. 머리가 희끗해진 내 손에 ${J(`「${it.n}」`, '이가')} 들려 있다. ${desc(it)}.`, [[`${J(h.name, '에게')} 물려준다`, '그 사람이 은혜로 여긴다'], ['아직은 내가 지닌다', '']], 0, h);
  if (ch === 1) { say(P, '아직은 내 손에 두기로 했다.', 'muted'); return; }
  it.gone = true; it.heir = h.name; it.held = false; if (P.blade && P.blade.item === it.id) { P.blade = null; P.weapon = 0; }
  h.bond = Math.min(100, (h.bond || 0) + 15); h.relic = it.n; i.addAch(P, '물려준 보물'); S('handed');
  say(P, `${J(`「${it.n}」`, '을를')} ${J(h.name, '에게')} 건넸다. "${it.owners.length > 1 ? `나도 물려받은 것이다. ${it.owners[0].name}에서부터 내려왔다.` : '네가 더 잘 쓸 것이다.'}" ${J(h.name, '은는')} 두 손으로 받아 한참 고개를 들지 못했다.`, 'big');
  P.events.push(`${P.age}세에 ${J(`「${it.n}」`, '을를')} ${h.name}에게 물려주었다`);
};
// 옛 비급: 해독해 익힌다
EV.decode = function* (P) {
  const i = I(), it = items(P).find(x => x.cat === '비급' && !x.done);
  it.tries = (it.tries || 0) + 1;
  const r = i.check(P, '학식', 50 + it.ag * 6 - it.tries * 5, P.realm * 2);
  if (!r.ok) { if (it.tries === 1) say(P, `${J(`「${it.n}」`, '을를')} 펼쳤다. 끊긴 문장 사이를 메우느라 밤을 새웠다. 아직 길이 보이지 않는다.`, 'muted'); return; }
  it.done = true; it.gone = true; S('decoded');
  say(P, `${J(`「${it.n}」`, '의')} 끊긴 구절이 마침내 이어졌다. 주석을 단 사람이 어디서 막혔는지까지 보였다.`, 'big');
  i.giveArt(P, i.GRADES[Math.min(5, it.ag)], null, `${J(it.n, '을를')} 해독해 익혔다`);
};
// 영약 원료: 먹는다 / 단로에 맡긴다 / 판다
EV.herb = function* (P) {
  const i = I(), it = items(P).find(x => x.cat === '영약재'); const cost = Math.round(it.val * 0.2);
  const ch = yield* ask(P, it.n, `짐 속의 ${J(`「${it.n}」`, '이가')} 향을 풍긴다. ${it.lore || '그대로 먹기에는 기운이 사납다.'}`,
    [['그대로 삼킨다', '기운이 크다. 몸이 못 받으면 탈이 난다'], ['연단사에게 맡겨 단약으로 빚는다', `${i.money(cost)}. 안전하다`], ['팔아 은자로 바꾼다', `${i.money(Math.round(it.val * 0.7))}`]], P.wealth >= cost * 2 ? 1 : 2);
  it.gone = true; S('herb' + ch);
  if (ch === 2) { P.wealth += Math.round(it.val * 0.7); say(P, `약재상이 눈을 빛내며 값을 쳐주었다.`, 'muted'); return; }
  if (ch === 1) { if (P.wealth < cost) { it.gone = false; say(P, '맡길 돈이 모자랐다.', 'muted'); return; } P.wealth -= cost; i.givePill(P, it.pq, null, `연단사가 ${J(it.n, '으로')} 빚은 단약을 먹었다.`); return; }
  if (i.check(P, '자질:근골', 55).ok) i.givePill(P, it.pq, null, `${J(it.n, '을를')} 그대로 삼켰다.`);
  else { i.hurtMe(P, 2, { kind: '내상', why: `${it.n}의 기운을 받아 내지 못해` }); say(P, '삼키자마자 뱃속에서 불이 일었다. 기운이 길을 찾지 못하고 날뛰었다.', 'ng'); }
};

// ---------- 5. 다른 곳에서 부르는 것 ----------
// 전리품(life.js loot): 강한 상대일수록 지닌 보물이 있다
TR.loot = function (P, n, scale = 1) {
  const lv = n.realm || 0; if (lv < 2 || RND(P) >= 0.012 * scale * (lv - 1)) return null;
  const g = lv >= 6 ? 3 : lv >= 4 ? (RND(P) < 0.3 ? 3 : 2) : RND(P) < 0.3 ? 2 : 1;
  const it = make(g, pk(P, ['유물', '암기', '보물', '기물', '비급', '병기']), P); it.owners.push({ name: n.name, y: P.year - 3, end: `${P.name}에게 졌다` });
  give(P, it, `${n.name}의 품`); S('loot');
  return `「${it.n}」(${desc(it)})`;
};
// 상점에서 산 보물(life.js 상점의 treasure)
TR.fromShop = function (P, x) {
  const sub = /주$/.test(x.n) ? '구슬' : /옥/.test(x.n) ? '옥' : /의$|갑/.test(x.n) ? '보의' : '기물';
  const it = make(Math.min(3, Math.max(2, x.price >= 3000 ? 3 : 2)), sub, P, { plain: true }); it.n = x.n; it.shop = true;
  give(P, it, '상점');
};
// 하사(engine/estate.js)
TR.grant = function (P, how) { const it = make(RND(P) < 0.3 ? 3 : 2, pk(P, ['검', '보의', '옥', '기물', '호심경']), P); give(P, it, how || '하사'); return it; };

// ---------- 6. 보이기 ----------
TR.inv = function (P) { return []; };
TR.html = function (P, esc) {
  const l = items(P), lost = (P.items || []).filter(x => x.lost && !x.gone); if (!l.length && !lost.length) return '';
  const act = new Set(active(P).map(x => x.n));
  const ic = { 병기: '劍', 유물: '甲', 암기: '針', 보물: '珠', 비급: '書', 영약재: '藥', 기물: '寶' };
  let h = `<div class="h5">보물 ${l.length}</div>`;
  h += l.map(it => `<div class="it"><div class="ic">${ic[it.cat] || '寶'}</div><div><b>「${esc(it.n)}」</b><small>${esc(GRADE[it.g])} ${esc(it.sub)}${act.has(it.n) ? ' · 지님' : it.cat === '병기' || SUB[it.sub].slot ? ' · 짐 속' : ''} · 값 ${it.val.toLocaleString()}냥 · ${esc(it.from || '')}</small>${it.ab.length ? `<small>${it.ab.map(a => `<b>${esc(ABIL[a].n)}</b> ${esc(ABIL[a].d)}`).join(' / ')}</small>` : ''}<small>${esc([it.maker ? `${it.mat ? `${J(it.maker, '이가')} ${J(it.mat, '으로')}` : J(it.maker, '이가')} 만들었다` : '', it.owners.filter(o => !o.me).map(o => `${o.name} — ${o.end}`).join(' · '), it.lore].filter(Boolean).join(' · '))}</small></div></div>`).join('');
  if (lost.length) h += `<div class="mut" style="font-size:12.5px;color:var(--red)">잃은 것: ${lost.map(x => `「${esc(x.n)}」(${esc(x.taker || '')})`).join(', ')}</div>`;
  return h;
};
})(typeof window !== 'undefined' ? window : globalThis);
