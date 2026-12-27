// 자리표: 사람의 경지는 내 경지가 아니라 그 사람이 속한 집단과 그 안의 자리가 정한다(2026-12-24 사용자: 「내 경지를 기준으로 하지 말고 집단으로」,
// 「무림맹 추살대주는 초절정 초입~완숙 이런 식으로」). 정본은 설계 문서의 자리별 보편 경지다:
//   docs/design/world/v2-scale.md 4절(대문파 경지 분포)·7절(중형·소형 문파, 무림맹, 사도련과 사파, 관과 표국)
//   docs/design/world/v2-jeongpa-1490.md 2절(구파·세가의 짜임), docs/design/world/v2-world-150.md 3절(나이와 자리)·4절(교의 짜임)
// 경지는 「경지 단계」 칸으로 센다: 범인 0, 삼류 초입 3 … 일류 초입 9 … 절정 초입 12 … 초절정 초입 15 … 화경 초입 18 … 현경 초입 21.
// 한 자리는 [아래 끝, 가장 흔한 칸, 위 끝]이다. 가장 흔한 칸 둘레에 많고 끝으로 갈수록 드물다(「대부분 절정, 다섯에 하나쯤 일류 극, 맨 위 초절정 완숙」).
// 현경은 이 표에서 나오지 않는다. 천하제일을 다투는 사람은 세계 고정 인물(v2)과 rivalSeat가 정한다.
(function (G) {
const RN = ['범인', '삼류', '이류', '일류', '절정', '초절정', '화경', '현경', '생사경'], SN = ['초입', '완숙', '극'];
// '절정 완숙' → 13, '절정' → 그 경지의 가운데(13)
const at = s => { const [r, t] = String(s).split(' '); const ri = RN.indexOf(r); if (ri < 0) throw new Error('자리표 경지: ' + s); return ri === 0 ? 0 : ri * 3 + (t == null ? 1 : SN.indexOf(t)); };
const row = (lo, mode, hi, age) => ({ lo: at(lo), mode: at(mode), hi: at(hi), age });
// 칸마다 비율을 정해 둔 자리. w는 { '초절정 완숙': 35, … }(합은 상관없다). 가장 흔한 칸이 mode가 된다
const mix = (w, age) => { const l = Object.entries(w).map(([k, v]) => [at(k), v]).sort((a, b) => a[0] - b[0]); return { lo: l[0][0], mode: l.reduce((a, b) => b[1] > a[1] ? b : a)[0], hi: l[l.length - 1][0], age, w: l }; };

// ---------- 집단의 층 ----------
// 대문파의 어른(2026-12-24 사용자): 장로는 60~80%가 초절정이고 나머지는 화경, 태상장로는 20~40%가 초절정 극이고 나머지는 화경, 장문인은 최소 화경이다.
// 대문파는 구파일방, 오대세가, 대형 문파다(v2-scale 4절). 강한 곳일수록 화경이 많다: 천하 대종 60, 구파와 세가 70, 대형 문파 80
// 구파일방(정본). 다른 층은 여기서 반 칸(한두 단계)씩 내려가거나, 문서가 따로 정한 자리는 따로 적는다
const NINE = {
  head: mix({ '화경 초입': 62, '화경 완숙': 30, '화경 극': 8 }, [50, 66]), // 수장: 최소 화경이고 드물게 극
  retired: mix({ '초절정 극': 30, '화경 초입': 37, '화경 완숙': 25, '화경 극': 8 }, [70, 88]), // 태상장로·원로
  elder: mix({ '초절정 초입': 15, '초절정 완숙': 35, '초절정 극': 20, '화경 초입': 24, '화경 완숙': 6 }, [50, 72]), // 장로
  officer: row('초절정 초입', '초절정 초입', '초절정 완숙', [45, 60]), // 전주·당주·원주·분타주
  gen1: row('절정 초입', '절정 초입', '초절정 완숙', [30, 50]),        // 일대제자: 최소 절정(2026-12-26 사용자), 맨 위 초절정 완숙
  gen2: row('이류 극', '일류 초입', '절정 완숙', [20, 32]),          // 이대제자: 대부분 일류, 열에 하나 절정(용봉지회 본선)
  gen3: row('삼류 초입', '이류 초입', '일류 초입', [14, 22]),        // 삼대제자: 삼류·이류가 거의 다
  kid: row('범인', '삼류 초입', '삼류 극', [8, 13]),                 // 동자·어린 제자
  lay: row('삼류 초입', '이류 초입', '일류 초입', [16, 50]),         // 속가 제자
  unit: row('절정 완숙', '절정 완숙', '절정 극', [35, 50]),          // 대주(무사대·순찰대)
  captain: row('일류 극', '일류 극', '절정 초입', [28, 42]),          // 조장
  member: row('이류 극', '일류 초입', '일류 극', [20, 40]),          // 무사(문파가 내보낸)
  bottom: row('삼류 초입', '삼류 완숙', '이류 완숙', [16, 40]),       // 잡역·문지기
};
// 층을 반 칸(k 단계)씩 내린 사본. 수장·장로처럼 문서가 따로 정한 자리는 over로 덮는다
const shift = (base, k, over = {}) => { const o = {}; for (const [s, r] of Object.entries(base)) o[s] = { lo: Math.max(0, r.lo - k), mode: Math.max(0, r.mode - k), hi: Math.max(0, r.hi - k), age: r.age }; return Object.assign(o, over); };
const T = {};
T.nine = NINE;
// 소림·무당: 천하 대종이라 같은 자리가 조금 위다(2026-12-09 사용자). 끝은 그대로 두고 가장 흔한 칸만 한 단계 올린다(끝까지 올리면 이대제자 셋에 하나가 절정이 된다)
const lift = (base, k, keep = []) => { const o = {}; for (const [s, r] of Object.entries(base)) o[s] = keep.includes(s) ? r : { lo: r.lo, mode: Math.min(r.hi, r.mode + k), hi: r.hi, age: r.age }; return o; };
T.nineTop = Object.assign(lift(NINE, 1), {
  head: mix({ '화경 초입': 45, '화경 완숙': 43, '화경 극': 12 }, [50, 66]), retired: mix({ '초절정 극': 20, '화경 초입': 38, '화경 완숙': 31, '화경 극': 11 }, [70, 88]),
  elder: mix({ '초절정 초입': 10, '초절정 완숙': 29, '초절정 극': 21, '화경 초입': 31, '화경 완숙': 9 }, [50, 72]),
});
// 오대세가(v2-jeongpa 2절 「오대세가」): 직계는 같은 나이 문파 제자보다 반 칸 위, 가솔 무사는 반 칸 아래
T.clan5 = Object.assign({}, NINE, {
  head: Object.assign({}, NINE.head, { age: [48, 66] }),
  officer: row('초절정 초입', '초절정 초입', '초절정 완숙', [40, 58]), unit: row('절정 초입', '절정 완숙', '절정 극', [32, 50]),
  member: row('삼류 완숙', '이류 극', '일류 극', [18, 45]), // 가솔 무사
});
// 대형 문파(새외 대문파 포함): 구파보다 반 칸쯤 낮다. 수장은 화경 초입이 많다
T.big = shift(NINE, 1, {
  gen1: row('절정 초입', '절정 초입', '초절정 초입', [30, 50]), // 일대제자는 최소 절정
  head: mix({ '화경 초입': 80, '화경 완숙': 20 }, [50, 66]), retired: mix({ '초절정 극': 40, '화경 초입': 40, '화경 완숙': 20 }, [70, 88]),
  elder: mix({ '초절정 초입': 25, '초절정 완숙': 37, '초절정 극': 18, '화경 초입': 20 }, [50, 72]),
});
// 중형 문파(v2-scale 7절): 문주 초절정 초입~완숙, 장로·사형제 절정 극~초절정 초입, 당주 절정 완숙~극, 대주 절정 초입~완숙, 조장 일류 완숙~극, 제자 삼류~일류
T.mid = {
  head: row('초절정 초입', '초절정 초입', '초절정 완숙', [48, 66]), retired: row('절정 극', '초절정 초입', '초절정 완숙', [68, 85]),
  elder: row('절정 극', '절정 극', '초절정 초입', [45, 68]), officer: row('절정 완숙', '절정 완숙', '절정 극', [40, 58]),
  gen1: row('일류 완숙', '일류 극', '절정 완숙', [30, 50]), gen2: row('이류 완숙', '이류 극', '일류 극', [20, 32]),
  gen3: row('삼류 초입', '삼류 극', '이류 완숙', [14, 22]), kid: NINE.kid, lay: row('삼류 초입', '삼류 극', '이류 극', [16, 50]),
  unit: row('절정 초입', '절정 초입', '절정 완숙', [35, 50]), captain: row('일류 완숙', '일류 극', '일류 극', [28, 42]),
  member: row('삼류 극', '이류 극', '일류 완숙', [20, 40]), bottom: row('삼류 초입', '삼류 초입', '이류 초입', [16, 40]),
};
// 중세가: 가주 초절정 초입~완숙(중형 문파 꼴). 소세가(○가장·○가보)·소형 문파: 문주 절정, 사형제 일류 극~절정 초입, 제자 삼류~이류
T.midClan = T.mid;
T.small = {
  head: row('절정 초입', '절정 완숙', '절정 극', [45, 66]), retired: row('일류 극', '절정 초입', '절정 극', [65, 85]),
  elder: row('일류 극', '일류 극', '절정 초입', [40, 66]), officer: row('일류 극', '일류 극', '절정 초입', [40, 58]),
  gen1: row('일류 초입', '일류 완숙', '절정 초입', [30, 50]), gen2: row('이류 초입', '이류 완숙', '일류 완숙', [20, 32]),
  gen3: row('삼류 초입', '삼류 완숙', '이류 초입', [14, 22]), kid: NINE.kid, lay: row('삼류 초입', '삼류 완숙', '이류 완숙', [16, 50]),
  unit: row('일류 극', '일류 극', '일류 극', [32, 50]), captain: row('일류 초입', '일류 초입', '일류 완숙', [26, 42]),
  member: row('삼류 완숙', '이류 초입', '일류 초입', [18, 40]), bottom: row('범인', '삼류 초입', '삼류 극', [16, 40]),
};
// 동네 무관: 일류면 관주다
T.dojo = Object.assign({}, T.small, { head: row('이류 극', '일류 완숙', '절정 초입', [40, 62]), elder: row('이류 완숙', '이류 극', '일류 완숙', [30, 60]), officer: row('이류 완숙', '이류 극', '일류 완숙', [30, 55]) });
// 무림맹(v2-scale 7절). 추살대주는 단주급(사용자 2026-12-24: 초절정 초입~완숙)
T.league = {
  head: row('화경 초입', '화경 완숙', '화경 극', [55, 72]), retired: row('화경 초입', '화경 초입', '화경 극', [65, 85]),
  elder: row('초절정 극', '화경 초입', '화경 완숙', [52, 72]), // 장로원
  officer: row('초절정 초입', '초절정 완숙', '초절정 완숙', [45, 62]), // 당주·단주(추살대주·집법)
  gen1: NINE.gen1, gen2: NINE.gen2, gen3: NINE.gen3, kid: NINE.kid, lay: NINE.lay,
  unit: row('절정 완숙', '절정 완숙', '절정 극', [35, 50]), captain: row('일류 극', '일류 극', '절정 초입', [28, 42]),
  member: row('일류 초입', '일류 완숙', '일류 극', [22, 40]), bottom: row('이류 초입', '이류 극', '일류 초입', [18, 35]),
  branch: row('절정 극', '절정 극', '초절정 초입', [40, 58]), // 분타주
};
// 천마신교(v2-world-150 4절 「교의 짜임」). 마공으로 한 칸쯤 빨리 오른다
T.demon = {
  head: row('화경 완숙', '화경 극', '화경 극', [50, 75]), second: row('화경 극', '화경 극', '화경 극', [50, 75]), // 좌우사·대호법(교주는 세계 인물)
  retired: mix({ '초절정 극': 20, '화경 초입': 48, '화경 완숙': 32 }, [65, 88]), elder: mix({ '초절정 극': 62, '화경 초입': 38 }, [48, 72]), // 장로·궁주
  hall: row('초절정 극', '초절정 극', '초절정 극', [45, 62]), // 각주
  officer: row('초절정 초입', '초절정 초입', '초절정 완숙', [40, 58]), // 당주·단주
  guard: row('초절정 완숙', '초절정 극', '화경 초입', [40, 60]), // 천마호위
  unit: row('절정 완숙', '절정 완숙', '절정 극', [32, 50]), captain: row('일류 극', '일류 극', '절정 초입', [26, 42]),
  member: row('이류 초입', '이류 극', '절정 초입', [18, 40]), // 하·중·상급 무사를 아우른다
  bottom: row('삼류 초입', '삼류 극', '이류 극', [15, 40]), elite: row('절정 초입', '절정 완숙', '초절정 초입', [26, 45]),
  gen1: row('절정 초입', '절정 완숙', '초절정 완숙', [30, 50]), gen2: row('일류 초입', '일류 완숙', '절정 극', [20, 32]), gen3: row('삼류 완숙', '이류 완숙', '일류 완숙', [14, 22]), kid: NINE.kid, lay: NINE.lay,
};
// 다른 사교(명교·배교 등): 짜임은 같고 한 칸 아래
T.cult = shift(T.demon, 3);
// 사도련(v2-scale 7절)
T.union = {
  head: row('화경 초입', '화경 완숙', '화경 극', [50, 72]), second: row('화경 초입', '화경 초입', '화경 완숙', [48, 70]),
  elder: row('초절정 극', '초절정 극', '화경 초입', [45, 68]), officer: row('초절정 초입', '초절정 완숙', '초절정 극', [38, 58]), // 총단 대의 부대주
  unit: row('절정 초입', '절정 완숙', '초절정 초입', [32, 50]), captain: row('일류 초입', '일류 극', '절정 초입', [26, 45]),
  member: row('삼류 완숙', '이류 극', '일류 완숙', [18, 45]), bottom: row('삼류 초입', '삼류 완숙', '이류 완숙', [16, 45]),
  gen1: row('일류 초입', '일류 극', '절정 완숙', [30, 50]), gen2: row('이류 초입', '이류 극', '일류 극', [20, 32]), gen3: row('삼류 초입', '삼류 극', '이류 완숙', [14, 22]), kid: NINE.kid, lay: NINE.lay,
};
// 큰 방파(위상 2): 방주 초절정 극~화경 초입. 향주·타주 일류~절정 초입, 방도 삼류~이류
T.gangBig = Object.assign({}, T.union, {
  head: row('초절정 완숙', '초절정 극', '화경 초입', [45, 66]), second: row('절정 극', '초절정 초입', '초절정 완숙', [40, 62]),
  elder: row('절정 극', '초절정 초입', '초절정 완숙', [42, 66]), officer: row('절정 초입', '절정 완숙', '초절정 초입', [36, 55]),
  unit: row('일류 극', '절정 초입', '절정 완숙', [30, 50]), captain: row('일류 초입', '일류 완숙', '절정 초입', [26, 45]),
});
// 중·소방파(위상 1): 방주 일류~초절정 초입(가운데 절정). 사파의 방도는 평생 일류에 못 닿는 사람이 많다
T.gang = Object.assign({}, T.union, {
  head: row('일류 극', '절정 완숙', '초절정 초입', [38, 62]), second: row('일류 완숙', '절정 초입', '절정 극', [35, 58]),
  elder: row('일류 완숙', '일류 극', '절정 완숙', [40, 64]), officer: row('일류 초입', '일류 완숙', '절정 초입', [30, 55]),
  unit: row('이류 극', '일류 초입', '일류 극', [28, 48]), captain: row('이류 완숙', '이류 극', '일류 완숙', [24, 45]),
  member: row('삼류 초입', '삼류 극', '이류 극', [16, 45]), bottom: row('범인', '삼류 초입', '이류 초입', [15, 45]),
});
// 녹림·수로채: 사파로 치지 않는 산적·수적. 총채주·채주(한 산채의 주인)·두령·졸개
T.bandit = Object.assign({}, T.gang, {
  head: row('일류 완숙', '절정 초입', '초절정 초입', [38, 62]), // 총채주는 아래 seatAlias에서 second 위로
  second: row('일류 초입', '일류 극', '절정 완숙', [32, 58]), // 채주
  officer: row('이류 극', '일류 완숙', '절정 초입', [28, 55]), // 두령
});
// 하오문 같은 뒷골목 정보 조직: 지부장 일류~절정
T.hao = Object.assign({}, T.gang, { head: row('절정 초입', '절정 극', '초절정 완숙', [45, 66]), officer: row('일류 초입', '일류 극', '절정 극', [30, 58]) });
// 살수 조직: 살주 초절정~화경 초입, 살수 일류~절정
T.assassin = Object.assign({}, T.gang, { head: row('초절정 초입', '초절정 극', '화경 초입', [40, 62]), officer: row('절정 초입', '절정 완숙', '초절정 초입', [32, 55]), member: row('이류 극', '일류 극', '절정 완숙', [20, 45]), unit: row('절정 초입', '절정 완숙', '초절정 초입', [30, 50]) });
// 관(v2-scale 7절 「관과 표국」)
T.guard = {
  head: row('초절정 초입', '초절정 극', '화경 초입', [45, 66]), elder: row('절정 초입', '절정 극', '초절정 완숙', [40, 60]), // 지휘사·제독 / 천호
  officer: row('일류 초입', '일류 극', '절정 완숙', [32, 55]), // 백호
  unit: row('이류 극', '일류 완숙', '절정 초입', [30, 50]), captain: row('이류 초입', '이류 극', '일류 완숙', [28, 50]), // 포두
  member: row('삼류 초입', '삼류 극', '이류 극', [18, 45]), bottom: row('범인', '삼류 초입', '삼류 극', [18, 45]), // 포쾌·관병
  gen1: NINE.gen1, gen2: NINE.gen2, gen3: NINE.gen3, kid: NINE.kid, lay: NINE.lay,
};
T.escort = Object.assign({}, T.guard, {
  head: row('절정 초입', '절정 극', '초절정 완숙', [45, 66]), elder: row('일류 극', '절정 초입', '절정 극', [40, 60]), // 국주·총표두
  officer: row('일류 초입', '일류 완숙', '일류 극', [30, 55]), unit: row('일류 초입', '일류 완숙', '일류 극', [30, 55]), // 표두
  member: row('삼류 초입', '삼류 극', '이류 극', [18, 45]), bottom: row('범인', '범인', '삼류 초입', [16, 45]), // 표사 / 쟁자수
});
// 집단이 없는 사람(떠돌이·이름 없는 강호인): 문서의 「재능·투자 없이 평범하게 사는 강호인은 이류」
T.free = {
  wanderer: row('삼류 완숙', '이류 완숙', '일류 극', [20, 55]),  // 낭인·떠돌이 무사·칼잡이
  hunter: row('이류 초입', '일류 초입', '절정 완숙', [25, 50]),  // 현상금 사냥꾼
  killer: row('이류 극', '일류 극', '절정 완숙', [22, 48]),      // 자객·살수
  outlaw: row('이류 초입', '일류 초입', '절정 완숙', [22, 55]),  // 흉적·마두 아닌 악인
  demonHead: row('절정 초입', '초절정 초입', '화경 초입', [40, 70]), // 마두
  hermit: row('절정 극', '초절정 완숙', '화경 완숙', [55, 90]),   // 은거 고수
  thug: row('삼류 초입', '삼류 극', '이류 극', [16, 45]),         // 왈패·건달
  bandit: row('삼류 초입', '삼류 극', '이류 극', [18, 45]),       // 이름 없는 산적·수적
  banditBoss: row('이류 완숙', '일류 초입', '일류 극', [28, 55]), // 이름 없는 산채 두목
  guest: row('일류 초입', '일류 극', '절정 극', [30, 60]),        // 객경·식객
  guardHire: row('이류 극', '일류 완숙', '절정 초입', [28, 55]),   // 상단·가문이 부리는 호위대장
  unitFree: row('일류 극', '절정 초입', '절정 극', [30, 50]),      // 이름 모를 무리의 대주
  master: row('일류 완숙', '절정 초입', '초절정 초입', [30, 65]),  // 이름 없는 고수
  kingHall: row('절정 초입', '절정 극', '초절정 완숙', [38, 58]),   // 금의위·관군 천호
  kingCap: row('일류 초입', '일류 극', '절정 완숙', [30, 55]),     // 백호
  folk: row('범인', '범인', '이류 초입', [16, 70]),               // 무공을 따로 익히지 않은 보통 사람
  guardLow: row('이류 초입', '이류 극', '일류 극', [25, 55]),     // 포두·관군 장수(관부의 이름 없는 무관)
};

// ---------- 집단 고르기 ----------
function tierOf(f) {
  if (!f) return null;
  const p = f.prestige || 1;
  if (f.lad === 'league' || f.id === 'league') return 'league';
  if (f.lad === 'demon') return p >= 3 ? 'demon' : 'cult';
  if (f.lad === 'shadow') return 'cult';
  if (f.cat === '연합' && f.t === '사') return 'union';
  if (f.lad === 'assassin') return 'assassin';
  if (f.lad === 'guard') return 'guard';
  if (f.lad === 'escort') return 'escort';
  if (f.lad === 'info') return f.t === '중' ? 'escort' : 'hao';
  if (f.lad === 'gang') return p >= 2 ? 'gangBig' : 'gang';
  if (f.lad === 'bandit') return f.cat === '새외' || p >= 2 ? 'gang' : 'bandit';
  if (f.lad === 'beggar') return 'nine';
  if (f.lad === 'clan') return p >= 2 ? 'clan5' : 'midClan';
  if (f.lad === 'sect') { if (f.cat === '구파일방') return p >= 3 ? 'nineTop' : 'nine'; return p >= 3 ? 'nine' : p >= 2 ? 'big' : 'mid'; }
  return p >= 2 ? 'big' : 'mid';
}
// ---------- 자리 고르기 ----------
// 이름표의 낱말로 자리를 읽는다. 위에서부터 먼저 맞는 줄. 제자처럼 나이가 배분을 정하는 자리는 'gen'
const SEAT_RE = [
  [/태상|원로|선대|물러난/, 'retired'],
  [/사조|사숙조|사백조/, 'elder'], [/사숙|사백|사고/, 'gen1'], // 사문의 윗배분: 사부와 같은 배분은 일대제자급, 사부의 사부는 장로급
  [/소교주|소가주|소문주|소방주|소맹주|소궁주|성녀|성자/, 'heir'], // 후계는 젊다: 같은 나이 제자보다 반 칸 위
  [/좌사|우사|대호법|총호법|부교주|부맹주|부련주|부방주|부두목|부채주|군사|련주의 오른팔/, 'second'],
  [/장문인|장문|가주|방주|문주|교주|련주|맹주|궁주(?!.*각)|주지|방장|국주|총표두|관주|회주|성주|지휘사|제독|살주|총채주/, 'head'],
  [/집법장로|장로|호법|장로원|원로원|천호/, 'elder'],
  [/각주/, 'hall'],
  [/추살대주|추격대장|추살대 우두머리|토벌대장|단주|당주|전주|원주|분타주|총관|천호|백호|대두령|검주|외당|형당/, 'officer'],
  [/호위대주|무사대주|대주/, 'unit'],
  [/정예|친위|마검대|혈영대|대원$/, 'elite'],
  [/채주/, 'second'],
  [/조장|두목|두령|향주|타주|우두머리|표두|포두|십인장/, 'captain'],
  [/객경|식객/, 'guest'],
  [/의 고수$|^고수$/, 'elder'], // 한 세력이 내세우는 고수는 그 세력의 장로급이다
  [/일대제자|대사형|대사저/, 'gen1'], [/이대제자/, 'gen2'], [/삼대제자/, 'gen3'], [/어린 제자|동자|사손/, 'kid'],
  [/속가/, 'lay'],
  [/직계|공자|아가씨|자제|후기지수|제자|사형|사저|사제|사매|동문|사절|젊은|비무 상대|출전|선발전|예선|본선|결선/, 'gen'],
  [/추격자|추적자|추살대|토벌대|집법|사문의 추격/, 'hunter'],
  [/졸개|잡졸|쟁자수|말단|심부름|하수인|문지기/, 'bottom'],
  [/무사|교도|방도|맹원|수하|도적|산적|수적|마적|표사|포쾌|포졸|군졸|병사|위사|번자|살수|자객|같은 패/, 'member'],
];
// 집단 없는 이름표
const FREE_RE = [
  [/은거|숨은 고수|이름난 고수|떠도는 고수|천하의 고수|기인/, 'hermit'],
  [/천호/, 'kingHall'], [/백호/, 'kingCap'],
  [/마두|마인/, 'demonHead'],
  [/현상금|사냥꾼|추살대|추격|추적|쫓는 자|쫓는 사람/, 'hunter'],
  [/고주|독문|독인/, 'outlaw'],
  [/포두|관군|장수$|관병|포쾌|포졸/, 'guardLow'],
  [/자객|살수|암살/, 'killer'],
  [/흉적|악당|복면|습격자|위선자|흑도 두목|이름을 판/, 'outlaw'],
  [/산채 두목|녹림의 두목|수적 두목|산적 두목|도적 두목|마적 두목|채주|총채주|흑도 두목|패거리 두목|두목$/, 'banditBoss'],
  [/호위대장|호위 대장|호위무사|호위 무사/, 'guardHire'],
  [/무사대주|대주$|보복대장|매복조/, 'unitFree'],
  [/산적|수적|마적|녹림|도적/, 'bandit'],
  [/왈패|건달|불량배|깡패|양아치|주정뱅이|패거리/, 'thug'],
  [/^(?!.*젊은).*고수/, 'master'],
  [/객경|식객|떠도는 무인|낭인|떠돌이|칼잡이|무사|무인|검객|도객|협객|고수|길에서 만난/, 'wanderer'],
];
// 나이로 배분을 정한다(v2-scale 4절: 삼대 십대 중반~이십대, 이대 이삼십대, 일대 삼사십대)
const genOfAge = a => a == null ? 'gen2' : a < 13 ? 'kid' : a < 20 ? 'gen3' : a < 30 ? 'gen2' : a < 50 ? 'gen1' : 'elder';
function seatOf(role, tier, age) {
  const r = String(role || '');
  for (const [re, s] of SEAT_RE) if (re.test(r)) {
    let k = s;
    if (k === 'gen') k = /직계|공자|아가씨/.test(r) && tier === 'clan5' ? 'direct' : genOfAge(age);
    if (k === 'heir') k = 'direct';
    if (k === 'hunter') k = ['nine', 'nineTop', 'big', 'mid', 'small', 'clan5', 'midClan', 'dojo'].includes(tier) ? 'gen1' : 'unit'; // 문파는 일대제자를 보내고, 무리는 대주를 보낸다
    if (k === 'guest') return null;
    return k;
  }
  return null;
}
// ---------- 한 사람의 자리 폭 ----------
// f: 세력(없으면 null), role: 이름표, age: 알면 나이. 돌려주는 것: {lo, mode, hi, age:[a,b], tier, seat} 또는 null(표에 없는 사람)
function band(f, role, age) {
  const tier = tierOf(f), r = String(role || '');
  if (tier) {
    let seat = seatOf(r, tier, age), tb = T[tier];
    if (seat === 'direct' && genOfAge(age) !== 'elder') { const b = tb[genOfAge(age)] || tb.gen2; return { lo: b.lo + 1, mode: b.mode + 1, hi: b.hi + 2, age: b.age, tier, seat }; } if (seat === 'direct') seat = 'elder'; // 쉰을 넘긴 직계는 원로회의 어른이다. 세가 직계: 같은 나이 제자보다 반 칸 위
    if (seat && !tb[seat]) seat = { second: 'elder', hall: 'officer', elite: 'unit', branch: 'officer', retired: 'elder', lay: 'member' }[seat] || null;
    if (seat && tb[seat]) {
      let b = tb[seat];
      // 총채주는 녹림 전체의 주인이다. 한 산채의 채주(second)보다 위
      if (tier === 'bandit' && /총채주|녹림왕/.test(r)) b = row('절정 완숙', '초절정 초입', '초절정 극', [45, 66]);
      return Object.assign({ tier, seat }, b);
    }
  }
  for (const [re, s] of FREE_RE) if (re.test(r)) return Object.assign({ tier: 'free', seat: s }, T.free[s], /젊은|후기지수|소년|청년/.test(r) ? { age: [18, 30] } : null);
  if (!tier && /문의 |파의 |문파의 |가의 /.test(r)) { const s = seatOf(r, 'mid', age); if (s && T.mid[s]) return Object.assign({ tier: 'mid', seat: s }, T.mid[s]); }
  return null;
}
// 가장 흔한 칸에 몰리고 끝으로 갈수록 드문 뽑기(삼각 분포). R은 0~1 난수 함수
function draw(b, R) {
  const { lo, mode, hi } = b; if (hi <= lo) return lo;
  if (b.w) { let u = R() * b.w.reduce((a, x) => a + x[1], 0); for (const [c, v] of b.w) if ((u -= v) < 0) return c; return hi; } // 비율을 정해 둔 자리
  const u = R(), c = (mode - lo) / (hi - lo);
  const x = u < c ? lo + Math.sqrt(u * (hi - lo) * (mode - lo)) : hi - Math.sqrt((1 - u) * (hi - lo) * (hi - mode));
  return Math.max(lo, Math.min(hi, Math.round(x)));
}
// 나이가 경지의 끝을 정한다(v2-world-150 3절: 열 대는 삼류~이류, 후기지수의 맨 위는 초절정 초입이고 한 세대에 한둘). 집단 표 밖의 천재는 세계 고정 인물이 맡는다
const ageTop = a => a == null ? 99 : a < 13 ? at('삼류 극') : a < 17 ? at('일류 완숙') : a < 20 ? at('절정 초입') : a < 30 ? at('절정 극') : a < 40 ? at('초절정 완숙') : 99;
// 이름값도 자리가 정한다. 같은 초절정이라도 구파 장문인은 천하가 알고, 소방파 방주는 그 고을만 안다
const TIER_FAME = { nineTop: 3, nine: 2.5, clan5: 2.5, league: 2.5, demon: 3, union: 2.5, big: 1.6, cult: 1.5, gangBig: 1.3, guard: 1, mid: 1, midClan: 1, escort: 0.6, gang: 0.6, bandit: 0.6, hao: 0.5, small: 0.4, assassin: 0.3, dojo: 0.2, free: 0.5 };
const SEAT_FAME = { head: 3, second: 2.5, retired: 2, elder: 1.5, hall: 1.2, guard: 1, officer: 1, direct: 0.8, unit: 0.6, elite: 0.5, branch: 0.8, captain: 0.4, gen1: 0.5, gen2: 0.3, gen3: 0.1, kid: 0, lay: 0.1, member: 0.15, bottom: 0.05, hermit: 0.3, demonHead: 1.5, killer: 0.2, hunter: 0.4 };
const fameW = b => Math.max(0.05, Math.min(3, (TIER_FAME[b.tier] ?? 1) * (SEAT_FAME[b.seat] ?? 0.5) / 2));
// 한 사람만 앉는 자리. 같은 세력의 그 자리는 한 생 안에서 같은 사람이 지킨다(죽거나 물러나면 다음 사람)
const ONE_SEAT = /총채주|장문인|장문|부가주|가주|부방주|방주|부문주|문주|부교주|소교주|교주|부련주|련주|부맹주|맹주|국주|총표두|관주|살주|좌사|우사|대호법|총관|군사|추살대주|집법장로|형당 장로|외당 장로|지휘사|제독|채주/;
function oneSeat(f, role) { const m = String(role || '').match(ONE_SEAT); if (!m || !f) return null; if (m[0] === '채주' && /녹림/.test(f.n || '')) return null; return `${f.id}|${m[0]}`; }
// 나이로 보는 무인의 보통 경지(docs/design/world/v2-world-150.md 3절): 열 대 삼류~이류, 스무 대 일류, 서른 대 절정, 마흔 대 절정 극~초절정, 쉰 넘어 초절정. 이름난 사람 기준이라 끝을 넓게 둔다
function cohort(a) { return a == null ? T.free.wanderer : a < 13 ? row('범인', '범인', '삼류 완숙') : a < 20 ? row('범인', '삼류 완숙', '이류 극') : a < 30 ? row('삼류 초입', '이류 완숙', '일류 극') : a < 40 ? row('삼류 완숙', '이류 극', '절정 완숙') : row('삼류 완숙', '일류 초입', '절정 극'); }
G.SEAT_REALMS = { cohort, fameW, oneSeat, T, at, band, draw, tierOf, seatOf, genOfAge, ageTop, RN, SN };
})(typeof window !== 'undefined' ? window : globalThis);
