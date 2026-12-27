// 별호 고도화(2026-12-06, docs/phases/p31-epithet.md). 사용자: 「별호는 하나가 아닐 수 있음. 가장 유명한것 혹은 윗줄의 고수가 지어주거나 계승하는 형식.
// 뇌기의 무공을 다루는 후기지수 -> 뇌룡, 나이 좀 먹고 뇌전협검. 검왕을 이기고 검왕 칭호 계승. 정파에선 뭐로 불려도 사파에선 뭐로 불리는 시스템」
//  1. 여러 별호: P.epithets = [{ n, side(정·사·마·민·all), from(소문·윗줄·장문인·세력·적·계승·동행·스스로·사건), who, y, age, fame, why, ph, tier, title, gone, lost }].
//     P.epithet은 「가장 널리 퍼진 별호」로 늘 맞춰 둔다(sync). 옛 코드가 P.epithet을 바로 써 넣어도 해마다 목록으로 거둔다.
//  2. 나이·경지: 서른다섯 전(화경 전)은 짐승·기상(뇌룡·소검룡·옥면소협), 그 뒤는 무공 성질 + 기풍 + 호칭(뇌전협검·뇌정검제).
//     무공 성질은 주무공의 sp(뇌·독·혈) → 이름 음절(G.ART_RULES.SYL) → wx → my 순으로 읽는다.
//  3. 윗줄 고수(스승·경지 높은 인연)가 비무·가르침 뒤 지어 준다. 사문 장문인이 하사한다.
//  4. 칭호 계승: 천하 칭호 다섯(검왕·도왕·권왕·창신·독왕)과 지방 칭호(하북제일검 등)의 명부 P.epReg. 이기면 넘어오고, 진 쪽은 다시 온다. 지니면 도전을 받는다.
//  5. 진영별 이름: 정파·사파·마교·저잣거리가 행적(명성·악명·누구를 죽였나)을 보고 저마다 부른다. NPC가 나를 부를 때 그 진영의 별호를 쓴다(speech.js addrFor).
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const I = () => LIFE._in;
const EP = LIFE.EP = {};
const pk = (P, l) => l[Math.floor(P.R() * l.length)];
const hash = s => { let h = 7; for (const c of String(s || '')) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const hp = (s, l) => l[hash(s) % l.length];
const SIDE_N = { 정: '정파', 사: '사파', 마: '마교', 민: '저잣거리', all: '강호' };
const FROM_N = { 소문: '강호의 소문', 윗줄: '윗줄 고수가 지어 줌', 장문인: '장문인이 내림', 세력: '세력이 부름', 적: '적이 부름', 계승: '칭호 계승', 동행: '동행과 함께', 스스로: '스스로 내세움', 사건: '사건에서 나옴' };
if (LIFE.ACHS) for (const a of ['세 개의 이름', '칭호 계승', '칭호를 지키다']) if (!LIFE.ACHS.includes(a)) LIFE.ACHS.push(a);
const C = P => P.epc || (P.epc = {}); // 측정용 계수
const cnt = (P, k, v = 1) => { const c = C(P); c[k] = (c[k] || 0) + v; };

// ---------- 무공 성질 ----------
const SP_W = { 뇌: ['뇌전', '뇌정', '벽력', '섬뢰'], 독: ['만독', '오독', '천독'], 혈: ['혈영', '혈수', '적혈'] };
const WX_W = { 화: ['열화', '적염', '염화'], 수: ['한빙', '빙백', '설한'], 목: ['청목', '춘풍'], 토: ['후토', '태산'], 금: ['금광', '백금'] };
const WX_1 = { 화: '화', 수: '빙', 목: '청', 토: '산', 금: '금' };
const MY_W = { 쾌: ['질풍', '섬전', '유성'], 중: ['패천', '중악', '거암'], 유: ['유운', '청운', '유수'], 강: ['철벽', '금강', '철혈'], 변: ['천변', '만변', '유령'], 환: ['몽환', '환영', '무영'], 둔: ['부동', '묵산', '반석'], 절: ['단혼', '절명', '파천'] };
const MY_1 = { 쾌: '섬', 중: '패', 유: '운', 강: '철', 변: '환', 환: '영', 둔: '석', 절: '절' };
const KIND_W = { 검: '검', 도: '도', 권: '권', 장: '장', 지: '지', 조: '조', 각: '각', 창: '창', 봉: '봉', 편: '편', 암기: '비', 음공: '음', 독공: '독', 진법: '진' };
const PLAIN = { S1: '청', S2: ['청운', '일섬', '무영', '추풍'] };
function artInfo(P) {
  const m = I().mainArt(P), d = m && m.def;
  if (!d) return { S1: '청', S2: hp(P.name, PLAIN.S2), W: '객', k: null, sp: null };
  const nm = d.n || '', key = nm;
  let sp = d.sp || null, wx = d.wx || null, my = (d.my || [])[0] || null;
  // 이름 음절이 말하는 성질(뇌·벽력 → 뇌, 빙·한·설 → 수 …). 데이터 sp가 없어도 이름이 「뇌전신검」이면 뇌다
  for (const s of ((G.ART_RULES || {}).SYL || [])) if (s.s.some(x => nm.includes(x))) { if (!sp && s.sp) sp = s.sp; if (!wx && s.wx) wx = s.wx; if (!my && s.my) my = s.my; }
  let S1, S2;
  if (/태극|양의|혼원/.test(nm)) { S1 = '태'; S2 = hp(key, ['태극', '양의', '혼원']); }
  else if (sp && SP_W[sp]) { S1 = sp; S2 = hp(key, SP_W[sp]); }
  else if (wx && WX_W[wx]) { S1 = WX_1[wx]; S2 = hp(key, WX_W[wx]); }
  else if (my && MY_W[my]) { S1 = MY_1[my]; S2 = hp(key, MY_W[my]); }
  else { S1 = PLAIN.S1; S2 = hp(key, PLAIN.S2); }
  return { S1, S2, W: KIND_W[d.k] || '검', k: d.k, sp, art: nm };
}
EP.artInfo = artInfo;

// ---------- 지금 어떤 때인가 ----------
const stage = P => I().stageOf(Math.max(P.fame || 0, P.infamy || 0));
const fs = P => I().stageOf(P.fame || 0), is = P => I().stageOf(P.infamy || 0);
const phaseOf = P => (P.realm >= 6 || (P.age >= 35 && P.realm >= 3) || P.age >= 45) ? 'old' : 'young';
// 호칭의 층: 경지가 먼저, 이름값이 받친다
const tierOf = P => { const r = P.realm, s = stage(P); return r >= 7 ? 4 : r >= 6 ? 3 : r >= 5 && s >= 3 ? 2 : r >= 4 ? 1 : 0; };
// 협명인가 악명인가는 이름 체계(LIFE.renown) 하나가 정한다(T53). 마음이 아주 기운 사람은 이름보다 먼저 악명 쪽 별호가 붙는다
const evil = P => (LIFE.renown ? LIFE.renown(P).face === '악명' : P.infamy > P.fame * 1.2) || P.align <= -30;

// ---------- 이름 짓기 ----------
function young(P, A, bad) {
  if(EP.compose)return EP.compose(P)||'무명객';
  const f = P.sex === 'f';
  if (bad) return pk(P, [A.S1 + pk(P, ['랑', '귀', '살']), '소' + A.S1 + '마', A.S2 + '귀랑', '혈' + A.W + '랑']);
  const l = [A.S1 + (f ? pk(P, ['봉', '봉', '학']) : pk(P, ['룡', '룡', '호', '응'])), '소' + A.W + (f ? '봉' : '룡'), A.S2 + (f ? '소저' : '소협')];
  if ((P.apt.풍모 || 0) >= 90) l.push(/* 풍모는 능력치(P.st)가 아니라 자질(P.apt)이다. baseOf로 읽으면 늘 0이라 이 이름이 한 번도 붙지 않았다(2026-12-09) */ f ? '옥녀소저' : '옥면소협', (f ? '옥녀' : '옥면') + A.W);
  return pk(P, l);
}
// 진영·태도에 따른 어른의 이름. stance: fond(우러름) · fear(두려움) · hate(미움)
// 승려·도사(불·도 문파의 정식 제자)는 꼬리말이 따로 있다: 선사·신승(비구니 사태·신니), 진인·진군(여도사 선고)
function cleric(P) { const m = P.member; if (!m || m.kind === '속가' || m.kind === '객경' || m.kind === '고용') return null; const f = I().facDef(m.fid); return f && (f.rel === '불' || f.rel === '도') ? f.rel : null; }
EP.cleric = cleric;
function mature(P, A, side, stance) {
  if(EP.compose)return EP.compose(P)||'무명객';
  const t = tierOf(P), f = P.sex === 'f', W = A.W, S1 = A.S1, S2 = A.S2;
  const cl = cleric(P);
  if (cl && (side === 'all' || side === '정' || side === '민') && stance === 'fond') return S2 + (cl === '불' ? (f ? (t >= 3 ? '신니' : '사태') : (t >= 3 ? '신승' : '선사')) : (f ? '선고' : (t >= 3 ? '진군' : '진인')));
  const king = f ? '후' : '왕';
  if (side === '마') {
    if (stance === 'fond') return t >= 3 ? S1 + pk(P, ['마존', '마신']) : S1 + pk(P, ['마', '마군', W + '마']);
    return t >= 3 ? S1 + pk(P, ['마왕', W + '마왕']) : S1 + pk(P, ['마', W + '마']);
  }
  if (side === '사') {
    if (stance === 'fond') return t >= 3 ? S2 + '패' + king : S2 + '패' + W;
    if (stance === 'fear' && (P.epK || {}).사 >= 3) return S2 + pk(P, ['살귀', '염라']);
    return S1 + W + pk(P, ['귀', '흉', '광']);
  }
  if (side === '민') {
    if (stance === 'fond') { const d = P.deeds || {}; return (d.구휼 || 0) >= 2 ? pk(P, ['활인', '자비']) + (f ? '보살' : '대협') : S2 + (f ? '여협' : '대협'); }
    return S2 + pk(P, ['저승사자', '귀신']);
  }
  // 정파와 강호 전체(all)
  if (stance === 'hate') return t >= 3 ? S2 + pk(P, ['마왕', '마존']) : S2 + pk(P, ['마두', '살마', '마']);
  if (t >= 4) return S2 + W + pk(P, ['신', '성', '제']);
  if (t >= 3) return S2 + W + pk(P, ['제', king]);
  if (t >= 2) return pk(P, [S2 + W + '호', S2 + (f ? '여협' : '대협')]);
  if (t >= 1) return pk(P, [S2 + '협' + W, S2 + W + '객', S2 + '협' + W]);
  return pk(P, [S2 + '협' + W, S2 + W + '객']);
}
EP.young = (P, bad) => young(P, artInfo(P), bad);
EP.mature = (P, side, stance) => mature(P, artInfo(P), side || 'all', stance || 'fond');

// ---------- 목록 ----------
function list(P) {
  const l = P.epithets || (P.epithets = []);
  // 옛 코드가 P.epithet에 바로 써 넣은 이름(사건 효과·조합 별호 등)은 목록으로 거둔다
  if (P.epithet && !l.some(e => e.n === P.epithet)) l.push({ n: P.epithet, side: 'all', from: '소문', y: P.year, age: P.age, fame: 15 + 8 * stage(P), why: '강호가 부르던 이름', ph: phaseOf(P) });
  if(EP.validate)for(const e of l)e.unverified=!EP.validate(P,e);
  return l;
}
const live = e => !e.gone && !e.lost && !e.unverified;
EP.list = list;
EP.active = P => list(P).filter(live);
function sync(P) {
  const l = P.epithets || [];
  const a = l.filter(live).sort((x, y) => (EP.score?EP.score(y)-EP.score(x):y.fame-x.fame));
  const best = a[0] || l.filter(e => !e.lost&&!e.unverified).sort((x, y) => (y.y || 0) - (x.y || 0))[0] || null;
  P.epithet = best ? best.n : null;
  return P.epithet;
}
EP.sync = sync;
EP.has = (P, n) => list(P).some(e => e.n === n && live(e));
// 이 이름을 다른 사람이 쓰고 있나(별호는 한 사람 것이다)
function taken(P, n) {
  if ((P.bonds || []).some(b => b.epithet === n && b.alive !== false)) return true;
  const R = P.epReg; if (R) for (const t of Object.values(R)) if (t.holder !== 'P' && t.t === n) return true;
  return list(P).some(e => e.n === n && live(e));
}
const EP_WORD = /^(의지|정교|반응|지략|풍모|성품|근골|오성|심성|기연|학식|순발|유연|위압|정신력|수읽기|의사|의자|의술|지도|도사|사자|사지|기사|광대|설사|도장|철도|청소|홍수|소장|소지|소각|소조)$/;
const bad = n => !n || n.length < 2 || EP_WORD.test(n);
// 이름을 하나 짓는다(겹치면 몇 번 다시)
function gen(P, fn) { let n = fn(); for (let k = 0; k < 8 && (bad(n) || taken(P, n)); k++) n = fn(); return bad(n) || taken(P, n) ? null : n; }

// 새 별호를 붙인다. o.quiet면 기록 줄 없이, o.line이면 그 줄로
function add(P, e, o = {}) {
  if (!e || bad(e.n) || (EP.validate&&!EP.validate(P,e))) return null;
  const l = list(P);
  if (l.some(x => x.n === e.n && live(x))) return null;
  e = Object.assign({ side: 'all', from: '소문', y: P.year, age: P.age, fame: 15, ph: phaseOf(P) }, e);
  // 같은 진영·같은 출처·같은 때의 소문 별호는 갈아 끼운다(옛 이름은 「옛 이름」으로 남는다)
  let old = null;
  if (o.replace !== false && ['소문', '세력', '적'].includes(e.from)) old = l.find(x => live(x) && x.side === e.side && ['소문', '세력', '적'].includes(x.from) && (x.ph === e.ph || e.side !== 'all') && !x.group && !x.title);
  if (old) { old.gone = P.year; e.fame = Math.max(e.fame, Math.round(old.fame * 0.8)); }
  if(EP.stamp)EP.stamp(P,e);
  l.push(e);
  const prev = P.epithet; sync(P);
  P.epAddY = P.year; cnt(P, 'add'); cnt(P, 'side_' + e.side); cnt(P, 'from_' + e.from);
  if (!o.quiet) {
    const J = I().J, q = '「' + e.n + '」';
    let line = o.line;
    if (!line) {
      const who = e.side === 'all' ? '사람들이' : `${SIDE_N[e.side]} 사람들은`;
      line = old ? `${who} 이제 나를 ${J('「' + old.n + '」', '이라')} 하지 않고 ${J(q, '이라')} 부른다.` : `${who} 나를 ${J(q, '이라')} 부르기 시작했다.`;
      if (e.why) line += ` ${e.why}.`;
    }
    I().say(P, line, 'big');
  }
  if (prev !== P.epithet && prev && !o.quiet && e.side !== 'all' && P.epithet === e.n) { /* 대표 별호가 진영 별호로 바뀐 경우는 위 줄로 충분하다 */ }
  I().addAch(P, '별호');
  if (new Set(l.map(x => x.n)).size >= 3) I().addAch(P, '세 개의 이름');
  return e;
}
EP.add = add;
EP.rename = (P, from, to) => { const e = list(P).find(x => x.n === from && live(x)); if (e && to) { e.n = to; sync(P); } };
EP.drop = (P, n) => { const e = list(P).find(x => x.n === n && live(x)); if (e) { e.gone = P.year; sync(P); } };

// ---------- life.js makeEpithet을 대신한다 ----------
// src: realm·tier·face(엔진), 사건 효과의 epithet:○○(남이 지은 것·내가 고른 것·비웃음 섞인 것·옛 이름 유지·사건에서 딴 것·신의·거상·협·의·녹림·고향·핏줄)
const EVENT_NAME = {
  신의: P => pk(P, ['신의', '활인신의', '묘수의선']), 거상: P => pk(P, ['천금거상', '만금상', '금전신']), 의: P => pk(P, ['의선', '활인의협']),
  녹림: P => '녹림' + pk(P, ['왕', '패', '호']), 고향: P => (P.region || '중원') + pk(P, ['일협', '의협']), 핏줄: P => artInfo(P).S2 + pk(P, ['혈협', '의웅']),
  '비웃음 섞인 것': P => pk(P, ['허풍' + artInfo(P).W, '종이호랑이', '개구리검객', '말뿐인 협객']),
  // 풍채로 붙는 이름(2026-12-09, src/data/events/bearingbook.js 설서인 사건): 젊어서는 옥면·옥녀, 나이 들면 미염·선풍. 얼굴값은 비웃음이 묻은 쪽
  풍채: P => { const W = artInfo(P).W, f = P.sex === 'f'; return phaseOf(P) === 'young' ? pk(P, f ? ['옥녀' + W, '월하선자', '설화소저'] : ['옥면' + W + '랑', '옥면공자', '풍류' + W + '객']) : pk(P, f ? ['백발선녀', '월하' + W + '후'] : ['미염공', '선풍' + W + '옹']); },
  얼굴값: P => pk(P, ['분칠' + artInfo(P).W + '객', '꽃단장' + artInfo(P).W + '객', '거울' + artInfo(P).W + '객']),
};
EP.make = function (P, src) {
  const l = list(P), A = artInfo(P), ph = phaseOf(P);
  if (src === '옛 이름 유지' && EP.active(P).length) { const e = EP.active(P).sort((x, y) => y.fame - x.fame)[0]; e.fame += 6; sync(P); I().say(P, `${I().J('「' + e.n + '」', '이라')}는 이름을 지켰다. 새 이름은 금세 잊혔다.`, 'ok'); return e; }
  // 같은 해에 이미 새 이름을 얻었으면 하나로 친다(명성 단계가 오른 해에 사건과 연말 결산이 둘 다 짓던 일)
  if (P.epAddY === P.year && /^(tier|realm|남이 지은 것)$/.test(src)) return null;
  if (EVENT_NAME[src]) {
    const mock = src === '비웃음 섞인 것' || src === '얼굴값', side = mock ? '민' : src === '녹림' ? '사' : 'all';
    const n = gen(P, () => EVENT_NAME[src](P));
    return n ? add(P, { n, side, from: mock ? '소문' : '사건', fame: 18 + 6 * stage(P), civic:['신의','거상','의'].includes(src), why: mock ? '비웃음이 섞인 이름이다' : src === '풍채' ? '풍채를 두고 남들이 지어 붙인 이름이다' : '' }, { replace: false }) : null;
  }
  const b = evil(P), side = 'all';
  const rumor = l.find(x => live(x) && x.side === 'all' && x.from === '소문' && x.ph === ph && !x.group);
  const name = () => (ph === 'young' ? young(P, A, b) : mature(P, A, 'all', b ? 'hate' : 'fond'));
  // 젊은 날의 별호는 단계가 오를 때마다 갈지 않고 더 멀리 퍼진다. 어른의 별호는 호칭의 층이 바뀔 때만 간다
  if (rumor && src !== 'face' && src !== '내가 고른 것' && (ph === 'young' || rumor.tier === tierOf(P))) {
    rumor.fame += 10; sync(P); cnt(P, 'spread');
    if (src === 'tier' || src === '남이 지은 것') I().say(P, `${I().J('「' + rumor.n + '」', '이라')}는 이름이 더 멀리 퍼졌다.`, 'ok');
    return rumor;
  }
  const n = gen(P, name); if (!n) return null;
  const why = src === 'face' ? (b ? '협명이 악명에 덮였다' : '쌓은 협명이 옛 악명을 덮었다') : src === '내가 고른 것' ? '스스로 내세운 이름이 그대로 굳었다' : ph === 'old' && l.some(x => x.ph === 'young') ? '나이가 들고 손이 무거워지자 이름도 바뀌었다' : '';
  return add(P, { n, side, from: src === '내가 고른 것' ? '스스로' : '소문', fame: 15 + 8 * stage(P), why, tier: ph === 'old' ? tierOf(P) : null });
};

// ---------- 누구를 죽였나 ----------
const sideKey = s => (s === '정' ? '정' : s === '사' || s === '암' ? '사' : s === '마' ? '마' : '민');
const sideOfN = n => sideKey(LIFE.talkSideN ? LIFE.talkSideN(n) : (n.t || '중'));
EP.onKill = function (P, n) {
  if (!n) return; const K = P.epK || (P.epK = {}), s = sideOfN(n); K[s] = (K[s] || 0) + 1;
  EP.onBeat(P, n, { lethal: true }, true);
};
// 칭호를 가진 사람을 꺾으면 그 칭호가 넘어온다(내가 건 도전 안에서는 거기서 처리한다)
const TITLE_RE = /^(검|도|권|창|독|장|지|봉)(왕|신|성|존|제|후)$/;
EP.onBeat = function (P, n, opts, killed) {
  if (!n || P._epFight || !P.alive) return;
  const R = reg(P);
  const e = Object.values(R).find(t => t.holder && t.holder !== 'P' && (t.holder === n || (t.holder.name === n.name && t.holder.id === n.id)));
  if (e && (killed || opts.lethal || P.R() < 0.7)) { inherit(P, e, n, killed ? '생사결' : '비무'); return; }
  if (!e && n.epithet && TITLE_RE.test(n.epithet) && (n.realm || 0) >= 4 && !taken0(P, n.epithet) && (killed || P.R() < 0.5)) {
    const t = { t: n.epithet, k: [], grand: true, holder: n, since: P.year - 5, prev: [], key: 'npc:' + n.epithet };
    R[t.key] = t; inherit(P, t, n, killed ? '생사결' : '비무');
  }
};
const taken0 = (P, n) => list(P).some(e => e.n === n && live(e));

// ---------- 칭호 명부 ----------
const GRAND = [
  { key: '검왕', t: '검왕', k: ['검'], side: ['정', '정', '중'] }, { key: '도왕', t: '도왕', k: ['도'], side: ['중', '사', '정'] },
  { key: '권왕', t: '권왕', k: ['권', '장', '지', '조', '각'], side: ['정', '중', '중'] }, { key: '창신', t: '창신', k: ['창', '봉'], side: ['정', '중'] },
  { key: '독왕', t: '독왕', k: ['독공', '암기'], sp: '독', side: ['사', '마', '사'] },
];
function holderNpc(P, realm, role, side) {
  const i = I(), n = i.makeNpc(P, '고수', [realm - P.realm, realm - P.realm], { band: [realm, realm], keep: true });
  n.realm = realm; n.shown = realm; n.stage = 1 + Math.floor(P.R() * 2); n.g = Math.min(5, i.COMMON_GRADE[realm] + 1);
  n.age = realm >= 5 ? 42 + Math.floor(P.R() * 25) : 30 + Math.floor(P.R() * 20); n.role = role; n.t = side; n.martial = true;
  n.fame = Math.max(n.fame || 0, realm >= 5 ? 500000 : 50000);
  return n;
}
function reg(P) { return P.epReg || (P.epReg = {}); }
function grandOf(P, g) {
  const R = reg(P);
  if (!R[g.key]) { const side = pk(P, g.side), n = holderNpc(P, P.R() < 0.7 ? 5 : 6, `천하의 「${g.t}」`, side); n.epithet = g.t; R[g.key] = { key: g.key, t: g.t, k: g.k, sp: g.sp, grand: true, holder: n, since: P.year - 1 - Math.floor(P.R() * 12), prev: [] }; }
  return R[g.key];
}
function regionalOf(P, A) {
  // 지방 칭호의 병기 글자: 손을 쓰는 무공은 권, 긴 병기는 창으로 묶는다(「운남제일장」은 장(章) 머리말로 읽힌다)
  const TW = ({ 검: '검', 도: '도', 권: '권', 장: '권', 지: '권', 조: '권', 각: '권', 창: '창', 봉: '창' })[A.W] || '고수';
  const R = reg(P), rg = P.region || '중원', key = rg + '|' + TW, t = rg + '제일' + TW;
  if (!R[key]) { const n = holderNpc(P, EP.regionalBenchmark?EP.regionalBenchmark(P,rg).realm:6, `「${t}」`, pk(P, ['정', '중', '사'])); n.epithet = t; R[key] = { key, t, k: [A.k], grand: false, region: rg, holder: n, since: P.year - 1 - Math.floor(P.R() * 8), prev: [] }; }
  return R[key];
}
const fitsGrand = (g, A) => g.k.includes(A.k) || (g.sp && A.sp === g.sp);
// 해마다: 칭호를 가진 NPC도 늙고 죽는다. 죽으면 다른 사람이 잇는다
function regYear(P) {
  for (const t of Object.values(reg(P))) {
    if (t.holder === 'P' || !t.holder) continue;
    const h = t.holder; h.age = (h.age || 50) + 1;
    if (h.alive === false || (h.age > 72 && P.R() < 0.15) || P.R() < 0.012) {
      const nx = holderNpc(P, t.grand ? (P.R() < 0.75 ? 5 : 6) : (EP.regionalBenchmark?EP.regionalBenchmark(P,t.region).realm:6), t.grand ? `천하의 「${t.t}」` : `「${t.t}」`, h.t || '중'); nx.epithet = t.t;
      t.prev.push({ name: h.name, y: P.year, how: h.alive === false ? '죽음' : '물러남' }); t.holder = nx; t.since = P.year;
      if (t.seen && (P.news || 0) < 3) I().say(P, `소문: 「${t.t}」 ${J0(h.name, '이가')} ${h.alive === false ? '세상을 떠났다' : '칼을 놓았다'}. 이제 ${J0(nx.name, '이가')} ${RA(t.t)} 불린다.`, 'rumor', P.month);
    }
  }
}
const J0 = (w, p) => I().J(w, p);
const RA = w => J0('「' + w + '」', '이라'); // 「검왕」이라 / 「도왕」이라
const ESS0 = w => w + (J0(w, '이가').endsWith('이') ? '이었다' : '였다');

// 칭호가 넘어온다
function inherit(P, t, n, how) {
  const i = I(), J = i.J, was = t.holder;
  if(!t.grand&&!EP.canRegional?.(P,t.region)){i.say(P,'이겼지만 이 한 번으로 지방의 모든 대문파를 넘어섰다고 할 수는 없다. 제일의 칭호는 아직 공인되지 않았다.','muted');return;}
  if(t.grand&&EP.honor&&!EP.honor(P))return;
  t.prev.push({ name: n.name, y: P.year, how: how === '생사결' ? '죽음' : '패배' }); t.holder = 'P'; t.since = P.year; t.refused = 0;
  t.rival = (how !== '생사결' && n.alive !== false) ? n : null; t.rivalY = P.year; t.rivalGave = 1;
  if (t.rival) { t.rival.epithet = null; t.rival.exTitle = t.t; }
  const e = add(P, { n: t.t, side: 'all', from: '계승', who: n.name, fame: t.grand ? 62 : 38, why: `「${t.t}」 ${J(n.name, '을를')} ${how}로 꺾고 이어받았다`, title: t.key, ph: 'title', evidence: t.grand?{fullTitle:true}:{regional:true,region:t.region} },
    { replace: false, line: `${n.alive === false ? `${J(n.name, '이가')} 쓰러져 다시 일어나지 못했다` : `${J(n.name, '이가')} 무릎을 꿇었다${how === '생사결' ? '. 다시 일어나지 못했다' : ''}`}. 그날로 ${RA(t.t)}는 이름이 내게로 넘어왔다. ${t.grand ? '천하에 「' + t.t + '」는 한 사람뿐이다.' : `${t.region || ''}에서 ${t.k[0] === '검' ? '칼' : '손'}을 쓰는 사람들은 이제 내 이름부터 꺼낸다.`}` });
  if (!e) { const old = list(P).find(x => x.n === t.t); if (old) { old.lost = null; old.gone = null; old.fame = Math.max(old.fame, t.grand ? 55 : 32); sync(P); } }
  if (LIFE.V && LIFE.V.addTitle) LIFE.V.addTitle(P, t.t, null, { event: true });
  i.addFame(P, t.grand ? 30000 : 3000); i.addAch(P, '칭호 계승'); cnt(P, 'inherit'); cnt(P, t.grand ? 'inheritG' : 'inheritR');
  (P.events = P.events || []).push(`${P.age}세에 ${J(n.name, '을를')} 꺾고 「${t.t}」의 이름을 이었다`);
  void was;
}
// 칭호를 잃는다
function lose(P, t, n, why) {
  const i = I(), J = i.J;
  const e = list(P).find(x => x.title === t.key && live(x)); if (e) e.lost = P.year;
  t.prev.push({ name: P.name, y: P.year, how: why }); t.holder = n; t.since = P.year; n.epithet = t.t; t.refused = 0; t.rival = null;
  if (LIFE.V && LIFE.V.endTitle) LIFE.V.endTitle(P, t.t);
  sync(P); cnt(P, 'lost');
  i.say(P, why === '거절' ? `도전을 두 번 피하자 강호는 더는 나를 ${RA(t.t)} 부르지 않았다. 그 이름은 ${J(n.name, '이가')} 가져갔다.` : `${RA(t.t)}는 이름이 ${n.name + '에게'} 넘어갔다. 사람들은 이제 나를 ${RA('전 ' + t.t)} 부른다.`, 'ng');
}

// ---------- 해마다(12월 결산): 이름이 퍼지고 잊히고, 진영마다 새 이름이 생긴다 ----------
function stanceOf(P, s) {
  const i = I(), my = i.sideOf ? i.sideOf(P) : '중', K = P.epK || {}, f = fs(P), x = is(P);
  const rv = LIFE.renown ? LIFE.renown(P).views : [], rep = t => { const x = rv.find(v => v.t === t); return x ? x.v : 0; }; // 진영이 보는 값도 이름 체계의 것(T53)
  if (s === '정') { if ((K.정 || 0) >= 3 || my === '마' || P.flags.gongjeok || (x >= 2 && x > f)) return 'hate'; if (f >= 2 && (my === '정' || P.align >= 15 || rep('정') >= 12)) return 'fond'; return null; }
  if (s === '사') { if (my === '사' || my === '암') return 'fond'; if ((K.사 || 0) >= 3 || (f >= 2 && P.align >= 30 && ((K.사 || 0) >= 1 || rep('사') <= -12))) return 'fear'; return null; }
  if (s === '마') { if (my === '마') return 'fond'; if ((K.마 || 0) >= 2 || (my === '정' && stage(P) >= 3)) return 'fear'; return null; }
  if (s === '민') { const d = P.deeds || {}; if (f >= 2 && ((d.협행 || 0) + (d.구휼 || 0)) >= 3 && f >= x) return 'fond'; if (x >= 2 && x > f) return 'fear'; return null; }
  return null;
}
EP.stanceOf = stanceOf;
EP.tick = function (P) {
  const l = list(P), st = stage(P), ph = phaseOf(P);
  regYear(P);
  // 명성 단계가 오른 해(옛 makeEpithet 자리)
  const any = l.some(live), face = l.find(x => live(x) && x.side === 'all' && x.from === '소문' && !x.group);
  if (P.flags.tierUp && !any && st >= 1) EP.make(P, 'tier');
  else if (face && !(P.flags.epFaceY > P.year - 5) && ((/협|[^마]존$/.test(face.n) && is(P) > fs(P)) || (/마|살|귀|흉/.test(face.n) && !/협/.test(face.n) && fs(P) > is(P) + 1))) { P.flags.epFaceY = P.year; EP.make(P, 'face'); }
  else if (P.flags.tierUp && any && P.R() < 0.5) EP.make(P, 'tier');
  // 나이가 들면 젊은 날의 별호 대신 어른의 이름이 붙는다(뇌룡 → 뇌전협검)
  else if (ph === 'old' && st >= 1 && P.epAddY !== P.year && l.some(x => live(x) && x.ph === 'young') && !l.some(x => live(x) && x.ph === 'old' && x.side === 'all') && P.R() < 0.45) {
    const yo = l.filter(x => live(x) && x.ph === 'young').sort((a, b) => b.fame - a.fame)[0];
    const n = gen(P, () => mature(P, artInfo(P), 'all', evil(P) ? 'hate' : 'fond'));
    if (n) { add(P, { n, side: 'all', from: '소문', fame: 18 + 8 * st, tier: tierOf(P), ph: 'old' }, { replace: false, line: `${P.age < 25 ? '손이 여물자' : '나이가 들자'} 사람들은 나를 더는 ${I().J('「' + yo.n + '」', '이라')} 부르지 않았다. 손이 무거워진 뒤로 붙은 이름은 ${I().J('「' + n + '」', '이다')}.` }); cnt(P, 'grow'); }
  }
  // 진영마다 부르는 이름(한 해에 하나까지)
  if (st >= 2 && (P.age >= 22 || P.realm >= 4) && P.epAddY !== P.year) {
    // 진영 이름은 그 진영의 태도가 바뀔 때(우러름→미움 같은)만 새로 붙는다. 나이(젊음→어른)로는 갈지 않는다. 이미 부르는 이름이 셋이면 처음 부르는 진영은 있는 이름을 쓴다
    // (2026-12-09 143년 로그: 운살→청운살마→운마군→청운귀신→소운마→유운마존→운마존→유운귀신→유운마왕→유운패후→운마왕, 열한 개가 돌고 돌았다)
    const nLive = l.filter(x => live(x) && !x.title).length;
    const ss = ['정', '사', '마', '민'].filter(s => { const k = stanceOf(P, s); const sd = String((P.epSide || {})[s] || '').replace(/^(young|old)/, ''); return k && sd !== k && (sd || nLive < 3); });
    if (ss.length && P.R() < 0.4) {
      const s = pk(P, ss), k = stanceOf(P, s);
      const n = gen(P, () => mature(P, artInfo(P), s, k));
      if (n) {
        (P.epSide = P.epSide || {})[s] = k;
        const K = P.epK || {};
        const why = s === '정' ? (k === 'hate' ? ((K.정 || 0) >= 3 ? `정파 사람을 ${I().menWord(K.정)}이나 베었다` : '정파는 내 이름에서 피 냄새를 맡는다') : '정파가 내 협행을 기억한다')
          : s === '사' ? (k === 'fond' ? '흑도의 사내들이 나를 형님으로 모신다' : (K.사 || 0) >= 1 ? `흑도 사람 ${I().menWord(K.사)}을 벤 뒤로 사파는 내 이름을 입에 올리기를 꺼린다` : '사파는 내 칼을 두려워한다')
          : s === '마' ? (k === 'fond' ? '신교가 나를 제 사람으로 친다' : (K.마 || 0) >= 1 ? `마교도 ${I().menWord(K.마)}을 벤 뒤로 신교는 나를 원수로 적었다` : '신교는 정파의 칼을 그렇게 부른다')
          : (k === 'fond' ? '장터 사람들이 내 이야기를 노래로 부른다' : '장터 아이들이 내 이름을 들으면 울음을 그친다');
        add(P, { n, side: s, from: k === 'fond' ? '세력' : '적', fame: 12 + 8 * st, why, tier: tierOf(P), ph }); cnt(P, 'sideNew'); // 별호의 까닭 글에 벤 사람 수를 숫자로 쓰지 않는다(원장 L-A159 손볼 때 같이)
      }
    }
  }
  // 퍼지고 잊힌다
  const cap = 30 + 15 * st;
  for (const e of l) {
    if (e.lost) { e.fame = Math.max(3, e.fame - 4); continue; }
    if (e.gone) { e.fame = Math.max(0, e.fame - 5); continue; }
    if (e.ph === 'young' && P.age >= 36) { e.fame = Math.max(5, e.fame - 3); continue; }
    const top = e.title ? cap + (e.ph === 'title' ? 15 : 0) : e.side === 'all' ? cap : cap - 10;
    if (e.fame < top) e.fame = Math.min(top, e.fame + Math.max(1, Math.round((top - e.fame) * 0.15)));
    else e.fame = Math.max(top, e.fame - 1);
  }
  sync(P);
};

// ---------- 칭호 도전의 말 ----------
const fillT = (l, t, n, P) => l.replace(/\{tra\}/g, J0(t.t, '이라')).replace(/\{t\}/g, t.t).replace(/\{n:이가\}/g, J0(n.name, '이가')).replace(/\{n\}/g, n.name).replace(/\{at\}/g, (P.region || '중원'));
const LETTER_IN = [ // 내게 오는 도전장
  '객잔 탁자에 비수 한 자루가 꽂혔다. 비수에 매인 종이에 「{t} 귀하. 그 이름의 값을 확인하러 왔소. 보름 뒤 성 밖 버드나무 아래.」라고 적혀 있었다.',
  '아침에 문간에 도전장이 놓여 있었다. 「{tra}는 이름은 한 사람의 것이 아니라 강호의 것이오. 내가 들고 갈 수 있는지 보겠소.」 끝에 {n}의 이름이 있었다.',
  '장터 한복판에서 누가 내 이름을 크게 불렀다. "{t}! 그 이름, 오늘 내가 걸고 겨루겠소!" 구경꾼이 둘러섰다.',
];
const LETTER_OUT = [ // 내가 보내는 도전장
  '밤새 먹을 갈아 도전장을 썼다. 「{t} {n} 어른께. 감히 그 이름을 걸고 한 수 청합니다.」',
  '{n:이가} 머문다는 장원 문에 도전장을 걸었다. 「{t}의 이름을 묻습니다. 날짜와 자리는 어른께서 정하십시오.」',
];
const HOLDER_SAY = { // 칭호 주인이 싸움 앞에 하는 말
  정: ['"이름이 탐나서 온 것인가, 칼이 궁금해서 온 것인가. 어느 쪽이든 받아 주지."', '"{tra}는 이름은 칼끝에 붙어 있네. 내 칼끝을 넘어 보게."', '"기개는 좋군. 다치지 말고 돌아가게."'],
  중: ['"이십 년 동안 아무도 못 가져간 이름이오. 가져가 보시오."', '"이름은 가볍고 칼은 무겁소. 둘 다 들 수 있겠소?"'],
  사: ['"이름이 탐나면 목숨도 걸어야지. 그게 셈이다."', '"하하, 또 하나 왔구나. 지난번 놈은 아직 다리를 전다."'],
  마: ['"신교 밖에서 그 이름을 탐하는 자가 있었나. 재미있군."'],
};
const HOLDER_LOSE = ['"…졌네. {tra}는 이름, 무거울 걸세. 잘 지고 다니게."', '"오늘부터 그 이름은 자네 것이오. 나는 이제 이름 없는 늙은이로 살겠소."', '"한 수 차이였소. 그 한 수가 이름 값이오."'];
const RIVAL_WIN = ['"그 이름, 내가 가져가오. 언제든 되찾으러 오시오."', '"오래 기다렸소. 이 이름이 얼마나 무거운지 이제 내가 알아보겠소."'];

// ---------- 해마다 사건: 지켜 내기 · 도전 · 윗줄의 이름 · 장문인의 하사 (한 해에 하나) ----------
function* ask(P, title, text, opts, who, autoW) {
  let ch;
  if (P.auto) { const w = autoW || opts.map(() => 1); let r = P.R() * w.reduce((a, b) => a + b, 0); ch = 0; for (let k = 0; k < w.length; k++) if ((r -= w[k]) <= 0) { ch = k; break; } }
  else ch = yield { ask: title, text, who, month: P.month, options: opts };
  if (ch == null || ch >= opts.length) ch = opts.length - 1;
  I().say(P, text, 'act'); I().say(P, `▸ ${opts[ch][0]}`, 'pick');
  return ch;
}
EP.year = function* (P) {
  if (!P.alive || P.age < 14 || P.captivity) return;
  if (yield* defend(P)) return;
  if (yield* challenge(P)) return;
  if (yield* masterName(P)) return;
  yield* headName(P);
};
// 내가 가진 칭호에 도전이 온다
function* defend(P) {
  const i = I(), J = i.J;
  const mine = Object.values(reg(P)).filter(t => t.holder === 'P');
  if (!mine.length) return false;
  const t = pk(P, mine);
  if (P.R() > (t.grand ? 0.3 : 0.22) || P.hurt >= 3) return false;
  // 진 도전자가 다시 오는 것은 두 번까지, 진 지 열다섯 해 안에만(2026-12-09 143년 로그: 같은 사람이 일흔 해 뒤까지, 바뀐 사람이 번갈아 왔다)
  const rv = t.rival, rvOk = rv && rv.alive !== false && !rv.captive && (rv.epBack || 0) < 2 && P.year - (t.rivalY || t.since) <= 15 && (rv.age || 30) <= 70;
  let n = rvOk && P.R() < 0.5 ? rv : null, back = !!n;
  if (n) { n.epBack = (n.epBack || 0) + 1; if (LIFE.GROW) LIFE.GROW.hone(P, n, P.year - (t.rivalY || P.year)); n.shown = n.realm; }
  else { const r = Math.max(t.grand ? 4 : 2, P.realm - (P.R() < 0.5 ? 1 : 0)); n = holderNpc(P, r, P.R() < 0.5 ? '후기지수' : '도전자', pk(P, ['정', '중', '사'])); if (n.role === '후기지수') n.age = 20 + Math.floor(P.R() * 10); }
  i.meet(P, n);
  const deadly = n.t === '사' && P.R() < 0.35;
  const letter = back ? '' : fillT(pk(P, LIFE.indoors && LIFE.indoors(P) ? LETTER_IN.filter(l => !/^객잔|^장터/.test(l)) : LETTER_IN), t, n, P) + ' ';
  const text = back ? `${t.rivalY || t.since}년에 ${t.rivalGave === 0 ? `「${t.t}」를 걸고 내게 졌던` : `내게 「${t.t}」를 내준`} ${J(n.name, '이가')} 다시 찾아왔다. ${pk(P, ['그동안 칼을 갈았다고 했다.', '눈빛이 그때와 달랐다.', '한 팔에 새 흉터가 늘어 있었다.'])} "그 이름, 돌려받으러 왔소."` : `${n.role === '후기지수' ? '이름 없는 후기지수' : (n.org ? n.org + '의 고수' : '먼 데서 온 고수')} ${J(n.name, '이가')} 「${t.t}」의 이름을 걸고 겨루자며 찾아왔다. ${letter}${deadly ? '비무가 아니라 생사결을 청했다.' : ''}`.trim();
  const ch = yield* ask(P, '칭호를 건 도전', text, [['도전을 받는다', deadly ? '생사결. 지면 목숨과 칭호를 함께 잃는다' : '비무. 지면 칭호가 넘어간다'], ['거절한다', t.refused ? '두 번째 거절이면 칭호를 잃는다' : '이름값이 깎인다']], n, [4, 1]);
  cnt(P, 'challenged');
  if (ch === 1) {
    t.refused = (t.refused || 0) + 1; const e = list(P).find(x => x.title === t.key && live(x)); if (e) e.fame = Math.max(5, e.fame - 10);
    i.addFame(P, -20);
    if (t.refused >= 2) lose(P, t, n, '거절'); else i.say(P, `${J(n.name, '이가')} 코웃음을 치고 돌아갔다. 객잔마다 「${t.t}」가 도전을 피했다는 말이 돌았다.`, 'muted');
    return true;
  }
  P._epFight = t.key;
  const r = yield* i.fightAsk(P, n, `「${t.t}」를 건 ${deadly ? '생사결' : '비무'}`, deadly ? { lethal: true, forced: true } : { spar: true, forced: true });
  P._epFight = null;
  if (!P.alive) return true;
  if (r && r.win) {
    t.refused = 0; const e = list(P).find(x => x.title === t.key && live(x)); if (e) e.fame += 6;
    i.addFame(P, t.grand ? 3000 : 400); cnt(P, 'defended'); t.defN = (t.defN || 0) + 1; if (t.defN >= 3) i.addAch(P, '칭호를 지키다');
    if (n.alive !== false) { if (!back) n.epBack = 0; t.rival = n; t.rivalY = P.year; t.rivalGave = 0; } else if (t.rival === n) t.rival = null;
    i.say(P, n.alive === false ? `「${t.t}」는 그대로 내 것이었다. 다시 그 이름을 걸고 올 사람은 없다.` : back ? `${J(n.name, '이가')} 또 졌다. 칼을 거두며 "다음에는…" 하고 말끝을 흐렸다.` : `${RA(t.t)}는 이름은 그대로 내 것이었다.`, 'ok');
  } else if (r && !r.retreat) { if (P.alive) i.say(P, `${J(n.name, '이가')} ${J(LIFE.QC ? LIFE.QC.foeW(P, n) : '칼', '을를')} 거두며 말했다. ${fillT(pk(P, RIVAL_WIN), t, n, P)}`, 'muted'); lose(P, t, n, '패배'); }
  else lose(P, t, n, '거절');
  return true;
}
// 내가 칭호에 도전한다
function* challenge(P) {
  const i = I(), J = i.J, A = artInfo(P), st = stage(P);
  if (!A.k || P.age < 18 || P.age > 70 || P.hurt >= 2 || (P.flags.epChY > P.year - 3)) return false;
  const cands = [], held = Object.values(reg(P)).filter(x => x.holder === 'P');
  // 칭호는 천하 하나, 지방 하나까지만 쥔다(고을을 옮겨 다니며 지방 칭호를 모으던 일)
  if ((!EP.honor||EP.honor(P)) && (P.realm >= 5 || (P.realm >= 4 && st >= 3)) && st >= 2 && P.age >= 20 && !held.some(x => x.grand)) for (const g of GRAND) if (fitsGrand(g, A)) { const t = grandOf(P, g); if (t.holder !== 'P' && P.realm >= t.holder.realm - 1) cands.push(t); }
  if (EP.canRegional?.(P) && st >= 2 && P.region && !held.length) { const t = regionalOf(P, A); if (t.holder !== 'P' && P.realm >= t.holder.realm - 1) cands.push(t); }
  if (!cands.length || P.R() > 0.2) return false;
  const t = cands.find(x => x.grand) && P.R() < 0.6 ? cands.find(x => x.grand) : pk(P, cands), n = t.holder;
  if (LIFE.CULT && LIFE.CULT.dojoWhy(P) && LIFE.talkEnemy && LIFE.talkEnemy(P, n)) return false; // 교도는 홀로 정파 사람에게 도전장을 보내지 않는다(src/engine/cultivation/cult.js, 2026-12-09)
  t.seen = true; P.flags.epChY = P.year; i.meet(P, n); n.intel = true;
  const text = `${t.grand ? '천하' : t.region}에서 ${RA(t.t)} 불리는 사람은 ${J(n.name, '이다')}. ${t.since}년부터 그 이름을 지켜 왔다.${t.prev.length ? ` 그 앞의 주인은 ${ESS0(t.prev[t.prev.length - 1].name)}.` : ''} ${A.art ? `${J('「' + A.art + '」', '을를')} 쥔 손이 근질거렸다.` : ''}`;
  const ch = yield* ask(P, `「${t.t}」에게 도전`, text + ' ' + fillT(pk(P, LETTER_OUT), t, n, P), [['비무로 칭호를 다툰다', '이기면 칭호가 넘어온다. 지면 이름값이 깎인다'], ['생사결을 청한다', '이기면 칭호를 잇고, 지면 죽을 수 있다'], ['아직은 때가 아니다', '']], n, [3, 1, 2]);
  cnt(P, 'challenge');
  if (ch === 2) { i.say(P, `「${t.t}」의 이름을 마음에만 새겼다.`, 'muted'); return true; }
  i.say(P, `${J(n.name, '이가')} 도전장을 읽고 나를 맞았다. ${fillT(pk(P, HOLDER_SAY[n.t] || HOLDER_SAY.중), t, n, P)}`, 'act');
  P._epFight = t.key;
  const r = yield* i.fightAsk(P, n, `「${t.t}」와의 ${ch === 1 ? '생사결' : '비무'}`, ch === 1 ? { lethal: true, forced: true } : { spar: true, forced: true });
  P._epFight = null;
  if (!P.alive) return true;
  if (r && r.win) { if (n.alive !== false && ch !== 1) i.say(P, `${J(n.name, '이가')} 숨을 고르며 말했다. ${fillT(pk(P, HOLDER_LOSE), t, n, P)}`, 'muted'); inherit(P, t, n, ch === 1 ? '생사결' : '비무'); }
  else if (r && !r.retreat) { i.addFame(P, -10); n.bond = (n.bond || 0) + 5; i.say(P, `${J(n.name, '이가')} 칼을 거두었다. "몇 해 더 갈고 오게." 「${t.t}」는 아직 멀었다.`, 'muted'); }
  return true;
}
// 윗줄 고수(스승·경지 높은 인연)가 비무나 가르침 끝에 이름을 지어 준다
function* masterName(P) {
  const i = I(), J = i.J;
  // 2026-12-21 플레이: 이류 제자에게 스승이 「금검객」을 지어 주었다. 「강호에 나서지도 않은 이류에게 이름은 이르다. 사문이 내리는 이름은 최고수의 계승이거나, 강호가 먼저 불러야 한다」.
  // 그래서 윗줄이 이름을 주는 일은 절정에 올라 이름이 한 지방에 퍼진 뒤, 화경 이상의 윗줄에게서만 온다. 스승이 늙어 제 별호를 넘기면 계승이다
  if (P.age < 20 || P.age > 55 || P.realm < 4 || stage(P) < 2 || list(P).some(e => e.from === '윗줄' || e.from === '계승') || P.R() > 0.09) return false;
  const l = (P.bonds || []).filter(b => b.alive !== false && !b.captive && (b.realm || 0) >= Math.max(5, P.realm) && (((b.rels || []).some(r => /스승|사부/.test(r)) && (b.bond || 0) >= 10) || ((b.realm || 0) >= P.realm + 1 && (b.bond || 0) >= 30)));
  { const near = l.filter(b => !LIFE.CONT || LIFE.CONT.contact(P, b) === 'visit'); l.length = 0; l.push(...near); } /* 십이 년 못 본 스승이 「가르침을 마치고」 이름을 지어 주었다(2026-12-16 정독). 곁에 있는 사람만 */
  if (!l.length) return false;
  const n = l.sort((a, b) => (b.realm || 0) - (a.realm || 0))[0], A = artInfo(P), ph = phaseOf(P);
  if (LIFE.RP && LIFE.RP.saw) LIFE.RP.saw(P, n);
  const teacher = (n.rels || []).some(r => /스승|사부/.test(r));
  const heir = teacher && n.epithet && (n.age || 0) >= 60 && !taken(P, n.epithet) ? n.epithet : null;
  const nm = heir || gen(P, () => (ph === 'young' ? young(P, A, false) : mature(P, A, 'all', 'fond'))); if (!nm) return false;
  const sense = A.sp === '뇌' ? `네 ${({ 검: '칼끝', 도: '칼끝', 창: '창끝', 봉: '봉끝', 편: '채찍 끝' })[A.W] || '주먹'}에서 우레 소리가 난다` : A.sp === '독' ? '네 손은 닿는 곳마다 시든다' : A.sp === '혈' ? '네 초식에서 피 냄새가 난다' : /빙|한|설/.test(A.S2) ? `네 ${({ 검: '검기', 도: '도기', 창: '창끝', 봉: '봉끝', 편: '채찍' })[A.W] || '권풍'}${({ 검: '가', 도: '가', 창: '이', 봉: '이', 편: '이' })[A.W] || '이'} 지나간 자리에 서리가 앉는다` /* 권을 쓰는 제자에게 「검기」라 했다(2026-12-16 정독) */ : /열|염/.test(A.S2) ? '네 장력이 지나간 자리가 뜨겁다' : `네 ${({ 검: '검', 도: '칼', 창: '창', 봉: '봉', 편: '채찍' })[A.W] || '손'}에 「${A.S2}」의 기운이 있다`;
  const heard = pk(P, ['밖에서 네 이야기가 여기까지 들리더구나', '강호가 벌써 너를 두고 말이 많다', '네가 다녀간 고을마다 네 얘기가 남았더구나']);
  const text = heir ? `스승 ${J(n.name, '이가')} 나를 앉혀 놓고 오래 말이 없었다. "${heard}. ${sense}. 나는 이제 칼을 놓을 나이다. ${J('「' + nm + '」', '은는')} 내가 평생 지고 다닌 이름이다. 오늘부터 네가 지고 다녀라."`
    : `${teacher ? '스승' : (n.role || '이름난 고수')} ${J(n.name, '이가')} ${teacher ? '가르침을 마치고' : '몇 수를 받아 준 뒤'} 칼을 거두었다. "${heard}. ${sense}. 남들이 아무렇게나 부르게 두기는 아깝다. 앞으로 ${J('「' + nm + '」', '이라')} 하거라."`;
  // 2026-12-09 선택지 세분화: 받는다/사양한다 둘뿐이던 것에, 학식이 있으면 이름을 다듬어 청하고, 사문이 있으면 사문의 이름으로 돌린다
  const alt = i.baseOf(P, '학식') >= 60 ? gen(P, () => mature(P, A, 'all', 'fond')) : null;
  const O = heir ? [['무릎을 꿇고 이름을 잇는다', `${J('「' + nm + '」', '을를')} 잇는다`], ['스승의 이름은 스승의 것이라며 사양한다', `${n.name}의 정 +5`]] : [['고맙게 받는다', `${J('「' + nm + '」', '이가')} 붙는다`], ['아직 이름을 얻을 때가 아니라며 사양한다', `${n.name}의 정 +5`]];
  if (!heir && alt && alt !== nm) O.push([`한 글자를 고쳐 「${alt}」은 어떠냐고 여쭌다`, '학식. 마음에 들어 하면 내가 고른 이름이 붙는다']);
  if (P.member && !teacher) O.push(['사문의 이름에 누가 될까 사문 어른께 먼저 여쭙겠다고 한다', '사문에서 얼굴이 선다. 이름은 늦게 붙는다']);
  const ch = yield* ask(P, '윗줄이 지어 준 이름', text, O, n, [5, 1, 1, 1].slice(0, O.length));
  cnt(P, 'masterAsk');
  if (O[ch] && /한 글자를 고쳐/.test(O[ch][0])) { if (i.check(P, '학식', 50).ok) { n.bond = (n.bond || 0) + 6; add(P, { n: alt, side: 'all', from: '윗줄', who: n.name, fame: 22 + 4 * stage(P), why: `${J(n.name, '과와')} 함께 다듬은 이름이다`, ph, tier: ph === 'old' ? tierOf(P) : null }, { replace: false, line: `${J(n.name, '이가')} 「${alt}」을 입속으로 몇 번 굴려 보더니 무릎을 쳤다. "네 말이 낫다." 그날로 그 이름이 내 것이 되었다.` }); cnt(P, 'master'); return true; } i.say(P, `${J(n.name, '이가')} 눈썹을 찌푸렸다. "이름 받는 자리에서 글자를 따지느냐." 결국 처음 이름이 붙었다.`, 'muted'); }
  else if (O[ch] && /사문 어른께/.test(O[ch][0])) { i.repAdd && i.repAdd(P, P.member.fid, 3); n.bond = (n.bond || 0) + 2; i.say(P, `${J(n.name, '이가')} 고개를 끄덕였다. "법도를 아는구나." 사문 어른들은 그 이야기를 듣고 흡족해했다. 이름은 한 해 뒤에야 강호에 돌았다.`, 'ok'); return true; }
  if (ch === 1) { n.bond = (n.bond || 0) + 5; i.say(P, `${J(n.name, '이가')} 껄껄 웃었다. "그 말이 더 마음에 드는구나."`, 'ok'); return true; }
  add(P, { n: nm, side: 'all', from: heir ? '계승' : '윗줄', who: n.name, fame: (heir ? 40 : 22) + 4 * stage(P), why: heir ? `스승 ${J(n.name, '이가')} 평생 쓰던 이름을 물려주었다` : `${J(n.name, '이가')} 지어 준 이름이다`, ph, tier: ph === 'old' ? tierOf(P) : null }, { replace: false, line: heir ? `그날부터 ${J('「' + nm + '」', '은는')} 스승이 아니라 나를 가리키는 이름이 되었다. 스승은 그 뒤로 제 이름 대신 성으로만 불렸다.` : `${J(n.name, '이가')} 지어 준 ${J('「' + nm + '」', '이가')} 그날로 내 이름이 되었다. ${pk(P, ['같이 있던 사람들이 그 이름을 객잔에 옮겼다.', '그 이름이 퍼지는 데는 한 철이면 넉넉했다.'])}` });
  n.bond = (n.bond || 0) + 3; cnt(P, 'master'); if (heir) { n.epithetGave = n.epithet; n.epithet = null; }
  return true;
}
// 사문 장문인이 이름을 내린다
function* headName(P) {
  const i = I(), J = i.J, m = P.member; if (!m || m.kind === '속가' || m.kind === '객경' || m.kind === '고용') return false;
  const f = i.facDef(m.fid); if (!f || !['sect', 'clan'].includes(f.lad) || !['정', '중'].includes(f.t)) return false;
  if (P.realm < 4 || stage(P) < 2 || list(P).some(e => e.from === '장문인') || P.flags.headNameAsked || P.R() > 0.1) return false; /* 사양한 이름을 해마다 다시 내리지 않는다(2026-12-16 정독: 같은 이름을 세 번 내렸다) */
  const A = artInfo(P), ph = phaseOf(P), mark = LIFE.sectMark ? LIFE.sectMark(f) : [f.n.slice(0, 2), A.W];
  if (!mark[0]) return false;
  const W = A.k ? A.W : mark[1];
  const nm = gen(P, () => EP.compose?EP.compose(P,{faction:true}):mark[0]+W+'객');
  if (!nm) return false;
  const head = f.lad === 'clan' ? '가주' : '장문인';
  const text = `${J(head, '이가')} 대전으로 나를 불렀다. 장로들이 늘어서 있었다. "${f.n}의 이름을 밖에서 높였다. 오늘부터 너를 ${J('「' + nm + '」', '이라')} 부르겠다. ${mark[0]} 두 글자를 욕되게 하지 마라."`;
  const ch = yield* ask(P, `${J(head, '이가')} 내린 이름`, text, [['엎드려 받든다', `${J('「' + nm + '」', '이가')} 붙는다. 사문 평판 +5`], ['과분하다며 사양한다', '사문 평판 +2']], null, [6, 1]);
  cnt(P, 'headAsk'); P.flags.headNameAsked = P.year;
  if (ch === 1) { i.repAdd(P, f.id, 2, true); i.say(P, `${J(head, '은는')} 고개를 끄덕였다. "겸손도 이름값이다."`, 'ok'); return true; }
  i.repAdd(P, f.id, 5, true);
  add(P, { n: nm, side: 'all', from: '장문인', who: `${f.n} ${head}`, fame: 30 + 4 * stage(P), why: `${f.n} ${J(head, '이가')} 내린 이름이다`, ph, tier: ph === 'old' ? tierOf(P) : null }, { replace: false, line: `${f.n} ${J(head, '이가')} 내린 ${J('「' + nm + '」', '이가')} 문 밖으로 퍼졌다. 사형제들이 그 이름으로 나를 불렀다.` });
  cnt(P, 'head');
  return true;
}

// ---------- 부르는 쪽에 맞는 이름 ----------
// side: 정·사·마·민. 그 진영이 부르는 이름이 있으면 그것, 없으면 강호 전체의 대표 별호
EP.nameFor = function (P, side) {
  const a = (P.epithets || []).filter(live);
  if (!a.length) return P.epithet || null;
  const s = a.filter(e => e.side === side).sort((x, y) => y.fame - x.fame)[0];
  if (s) return s.n;
  const all = a.filter(e => e.side === 'all').sort((x, y) => y.fame - x.fame)[0];
  return all ? all.n : null;
};
EP.nameForN = (P, n) => EP.nameFor(P, n ? sideOfN(n) : 'all');
// NPC가 나를 부를 때(speech.js addrFor). 이름이 한 지방 넘게 퍼졌고, 아는 사이가 아닌 사람의 셋 중 둘이 별호로 부른다
EP.callFor = function (P, n) {
  if (!n || !P.epithet || stage(P) < 2 || (n.rels || []).length || hash(n.name) % 3 === 0) return null;
  const nm = EP.nameFor(P, sideOfN(n));
  if (nm) cnt(P, 'call_' + sideOfN(n));
  return nm;
};
// 화면(요약 탭): 모든 별호와 내력
const FAME_W = f => (f >= 70 ? '천하가 안다' : f >= 45 ? '여러 성에 퍼졌다' : f >= 25 ? '한 지방에 퍼졌다' : f >= 10 ? '아는 사람이 있다' : '잊혀 가는 이름');
EP.view = function (P) {
  const l = list(P); if (!l.length) return [];
  sync(P);
  return l.slice().sort((a, b) => (live(b) - live(a)) || b.fame - a.fame).map(e => ({
    n: e.lost ? '전 ' + e.n : e.n, main: e.n === P.epithet && live(e), side: SIDE_N[e.side] || '강호', sideK: e.side,
    from: (FROM_N[e.from] || e.from) + (e.who ? ` · ${e.who}` : ''), age: e.age, y: e.y,
    state: e.lost ? `${LIFE.whenWord(P, e.lost)} 잃음` : e.gone ? '옛 이름' : e.ph === 'young' && P.age >= 36 ? '젊은 날의 이름' : FAME_W(e.fame), why: LIFE.recText(P, e.why || ''), dim: !live(e),
  }));
};
// 엔딩 글: 진영마다 다르게 불렀으면 한 줄
EP.endLine = function (P) {
  const a = (P.epithets || []).filter(live), parts = [], J = I().J;
  for (const s of ['정', '사', '마']) { const e = a.filter(x => x.side === s).sort((x, y) => y.fame - x.fame)[0]; if (e && e.n !== P.epithet) parts.push([SIDE_N[s], e.n]); }
  const t = (P.epithets || []).filter(e => e.title).map(e => e.n);
  let s = parts.length ? parts.map((p, k) => `${p[0]}는 ${k === parts.length - 1 ? J('「' + p[1] + '」', '이라') : '「' + p[1] + '」'}`).join(', ') + ' 불렀다.' : '';
  if (t.length) s += `${s ? ' ' : ''}「${t[0]}」의 이름을 ${(P.epithets || []).some(e => e.title && live(e)) ? '끝까지 지녔다' : '한때 지녔다'}.`;
  return s;
};
})(typeof window !== 'undefined' ? window : globalThis);
