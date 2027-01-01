// 경지 != 강함 (2026-12-03 사용자): 같은 경지 안에서도, 때로는 한 경지 아래에서도 승부를 뒤집는 것들.
// 극한의 외공(칼이 박히지 않는 몸), 경지의 바닥을 한참 넘은 내공, 무술의 경지(신검합일), 신공(재능이 모자라도 전수받으면 격이 달라진다).
// 무위(wuwei·npcWuwei)에 배율로 실리고, 싸움 뒤에는 무엇이 승부를 갈랐는지 글로 남긴다.
// 신공을 얻는 길: 사문이 명문의 자제에게 몰아주거나(engine/cultivation/talent.js T.isHeir), 늙은 스승이 평생의 무공과 공력을 넘겨준다.
// 맞수: 재능은 없고 오만한 장로의 손자가 할아버지 덕에 신공을 받아 경지가 아래인데도 덤빈다.
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const I = () => LIFE._in;
const EG = LIFE.EG = {};
const REQQI = [1, 1, 10, 20, 40, 60, 90, 120, 200];
const EDGE = { 외공: 1.8, 내공: 1.45, 합일: 1.7, 신공: 1.5 };
const HAP = { 검: '신검합일(身劍合一)', 도: '신도합일(身刀合一)', 창: '창인합일(槍人合一)', 권: '권의일체(拳意一體)', 장: '권의일체(拳意一體)', 지: '권의일체(拳意一體)' };
const hapName = k => HAP[k] || '심신합일(心身合一)';
const isSg = d => d && (d.g === '신공' || d.g === '절세');
const gWord = g => g === '신공' ? '신공' : '절학';
const ps = (w, p) => I().J(String(w), p).slice(String(w).length);
const myoriSum = P => Object.values(P.myori || {}).reduce((a, v) => a + v, 0);

// ---------- 무엇이 나를 강하게 하나 ----------
EG.edgesP = function (P) {
  const out = []; if (!P || P.realm < 1 || !P.arts) return out;
  const i = I();
  const oe = P.arts.find(a => !a.lock && a.def.k === '외공' && i.s12(a) >= 11);
  if (oe) out.push({ k: '외공', art: oe.def.n });
  if (P.realm >= 2 && P.qi * (P.pur || 100) / 100 >= REQQI[P.realm] * 3) out.push({ k: '내공' });
  const m = i.mainArt(P);
  if (P.realm >= 3 && m && !m.lock && i.s12(m) >= 12 && (P.real >= 700 || myoriSum(P) >= 4)) out.push({ k: '합일', art: m.def.n, kind: m.def.k });
  const sg = [m, i.heartArt(P)].find(a => a && !a.lock && isSg(a.def) && i.s12(a) >= 3);
  if (sg) { const fm = EG.family(P, sg.def); out.push({ k: '신공', art: sg.def.n, g: sg.def.g, fam: fm.name, parts: fm.parts, span: fm.parts.length }); }
  return out;
};

// ---------- 신공의 일맥: 한 신공이 여러 갈래(검·심·보…)에 걸친다 ----------
// 2026-12-03 사용자: "천마신공(검/심/신)… 천마검공, 천마심공, 천마군림보처럼 여러 갈래에 걸친 무공".
// 같은 세력의 신공·절세 무공을 한 일맥으로 본다. 갈래마다 실리는 곳이 다르다(심법은 기, 검·도·권 같은 초식은 신, 외공·보법·신법·경공은 정).
// 일맥의 갈래를 여럿 쥘수록 신공의 기세가 커진다(한 갈래 1.5배, 갈래 하나 더할 때마다 +0.15, 셋이면 1.8배)
const PART_LABEL = k => k === '심법' ? '심' : /외공/.test(k) ? '체' : /보법|신법|경공/.test(k) ? '보' : /권|장|지|수|각/.test(k) ? '권' : k;
// 갈래의 자리(심·초·보·체). 검과 장은 둘 다 초식 갈래라 한 갈래로 센다
const BRK = k => k === '심법' ? '심' : /외공/.test(k) ? '체' : /보법|신법|경공/.test(k) ? '보' : '초';
const PART_AXIS = k => k === '심법' ? '기' : /외공|보법|신법|경공/.test(k) ? '정' : '신';
EG.PART_AXIS = PART_AXIS;
// 일맥의 무공들: data/sglines.js(신공·절세를 줏대로 빠진 갈래를 채운 표). 표가 없으면 그 세력의 신공·절세끼리
const lineOf = f => (G.SG_LINES && G.SG_LINES[f]) || null;
const inLine = d => { if (!d || d.f === 'free') return false; const l = lineOf(d.f); return l ? l.all.includes(d.n) : isSg(d); };
EG.lineOf = lineOf;
EG.family = function (P, def) {
  // 무소속(free) 비급끼리는 일맥이 아니다
  const own = def.f === 'free' ? [] : P.arts.filter(a => !a.lock && a.def.f === def.f && inLine(a.def) && I().s12(a) >= 3);
  const seen = new Set(), labels = []; for (const a of own) { const b = BRK(a.def.k); if (!seen.has(b)) { seen.add(b); labels.push(PART_LABEL(a.def.k)); } }
  // 일맥의 이름: 갈래들이 같은 머리(천마·태극·자하…)를 쓰면 그 머리, 아니면 세력 이름
  const heads = own.map(a => a.def.n.slice(0, 2)), head = heads.find(h => heads.filter(x => x === h).length >= 2);
  const f = I().facDef(def.f);
  return { name: head || (f ? f.n : def.n.slice(0, 2)), parts: labels.length ? labels : [PART_LABEL(def.k)], arts: own.map(a => a.def.n) };
};
// deep: 그 갈래를 끝까지 파고들어 깨친 사람(축 깨달음)은 같은 강함이 한 겹 더 단단하다
const mulOfList = (l, deep) => Math.min(2.4, (l || []).reduce((x, e) => x * ((EDGE[e.k] || 1) + (deepOf(deep, e.k) ? 0.25 : 0) + (e.k === '신공' && e.span > 1 ? 0.15 * Math.min(2, e.span - 1) : 0)), 1));
// 몸·기운·초식이 한 줄로 꿰인 사람(고른 깨달음)은 한 수에 셋이 함께 실린다
// 닦은 끝을 넘은 갈래는 싸움에 실린다: 넘은 백마다 사 할(이백오십이면 한 갈래 1.6배)
EG.overMul = P => { if (!P || !P.traits || !P.traits.some(t => EG.traitAxis(t))) return 1; const a = EG.axes(P); return AXES.reduce((m, k) => m * (1 + Math.max(0, a[k] - 100) / 250), 1); };
EG.mulP = P => mulOfList(EG.edgesP(P), P.flags && P.flags.axIns) * (P.flags && P.flags.axBal != null ? 1.15 : 1) * EG.overMul(P);
EG.mulN = n => (n && n.edge && n.edge.length ? mulOfList(n.edge) : 1);

// ---------- 외공의 극한 ----------
// 2026-12-26 사용자: 외공을 끝까지 닦은 사람은 내공이 없어도 싸움에서 한두 단계 위와 맞선다. 다만 강기부터는 몸으로 메우지 못한다. 그래서 절정이 끝이다.
// 돌려주는 값은 몇 경지 위의 싸움을 하는가(0~2). 외공 하나를 대성하고 근력·체력·강골이 보통 무인을 크게 넘어야 한다
const HARD_TOP = 4;
const hardCap = (r, h) => r >= 1 && r < HARD_TOP ? Math.min(h, HARD_TOP - r) : 0;
EG.hardP = function (P) {
  if (!P || !P.arts || !P.st || P.realm < 1 || P.realm >= HARD_TOP || !P.arts.some(a => !a.lock && a.def.k === '외공' && I().s12(a) >= 11)) return 0;
  const b = ['근력', '체력', '강골'].reduce((v, k) => v + (P.st[k] || 0), 0) / 3;
  return hardCap(P.realm, Math.max(0, Math.min(1, (b - 118) / 50)) + Math.max(0, Math.min(1, (b - 200) / 120)));
};
EG.hardN = n => { const e = n && n.edge && n.edge.find(x => x.k === '외공'); return e && e.h ? hardCap(n.realm || 0, e.h) : 0; };
// 경지마다 보통 무인(완숙, 흔한 무공, 마흔 살)의 무위. 경지 사이는 곱으로 잇는다
let TYP = null;
const typ = r => { if (!TYP) { TYP = []; for (let k = 0; k <= 8; k++) TYP[k] = I().npcWuwei({ realm: k, stage: 1, g: I().COMMON_GRADE[k], sung: 10, qiK: 1, real: 600, age: 40 }); } return TYP[r]; };
EG.typ = typ;
const steps = (r, h, f) => { let v = 1; for (let k = r; h > 0 && k < 8; k++, h--) v *= Math.pow(f(k + 1) / f(k), Math.min(1, h)); return v; };
EG.hardMul = (r, h) => h > 0 ? Math.max(1, steps(r | 0, h, typ) / EDGE.외공) : 1; // 외공의 몫(EDGE)은 mulP·mulN이 이미 실었으므로 겹치지 않게 뺀다
EG.hardAx = (r, h, mult) => h > 0 ? steps(r | 0, h, k => mult[k]) : 1; // 싸움 화면의 축은 그 화면의 경지 배율로 잇는다
// 외공으로 이름난 곳: 산채의 힘꾼, 짐승과 뒹구는 야수궁, 거구의 팽가
const HARD_FID = new Set(['nokrim', 'beast', 'peng']);
const u01 = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.codePointAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; return (h >>> 0) / 4294967296; };

// 길에서 만나는 상대도 열에 하나는 경지 밖의 무언가를 지녔다. 처음 칼을 섞을 때 정해진다
function tagNpc(P, n) {
  if (!n || n.edge !== undefined) return;
  n.edge = [];
  if (!n.realm || n.realm < 2 || n.legend) return;
  const role = (n.role || '') + (n.org || ''), r = P.R(), ext = HARD_FID.has(n.fid) || /녹림|야수궁|팽가/.test(role), u = u01(`${P.seed}|${n.id}|${n.name}|외공`);
  if (r < (ext ? 0.25 : /소림|승|금강|철|역사|장사|권사|산적|녹림/.test(role) ? 0.1 : 0.04)) n.edge.push({ k: '외공', h: +(ext ? 0.6 + u : u * 1.1).toFixed(2) });
  else if (r < 0.09) n.edge.push({ k: '내공' });
  else if (n.realm >= 3 && r < 0.12) n.edge.push({ k: '합일', kind: /검/.test(role) ? '검' : /도/.test(role) ? '도' : '' });
}
const prevOnFight = LIFE.onFight;
LIFE.onFight = function (P, n, opts) { if (prevOnFight) prevOnFight(P, n, opts); tagNpc(P, n); };

// ---------- 싸움 중의 낌새(장면 싸움) ----------
EG.hint = function (P, n) {
  const e = n && n.edge && n.edge[0]; if (!e || P.R() > 0.7) return '';
  const t = {
    외공: '상대의 팔뚝이 쇠처럼 검붉다. 칼을 맨살로 받아 낸다.',
    내공: '상대의 숨이 고요하고 길다. 경지에 비해 내공이 깊어 보인다.',
    합일: `상대가 칼을 쥔 손에 힘이 하나도 들어가 있지 않다. 칼이 몸의 일부처럼 움직인다.`,
    신공: `기척은 ${n.realm < P.realm ? '나보다 얕은데' : '흔한 고수와 다를 바 없는데'}, 칼끝에서 묘하게 무거운 기운이 흘러나온다. 초식의 격이 다르다.`,
  }[e.k];
  return t ? ' ' + t : '';
};

// ---------- 무엇이 승부를 갈랐나 ----------
function npcLine(P, n, e, win, spar) {
  const i = I(), nm = n.name, gap = P.realm - n.realm, J = i.J, ma = i.mainArt(P), tl = toolOf(ma && ma.def.k);
  const pre = gap > 0 ? '경지는 내가 위인데, ' : gap === 0 ? '경지는 같은데, ' : '';
  const sj = e.heart ? `「${e.art}」로 쌓은 기운` : `펼친 「${e.art || gWord(e.g)}」의 기세`;
  if (!win) return {
    외공: tl.t === '칼' ? `${pre}칼이 ${nm}의 어깨에 닿고도 박히지 않았다. 외공이 극에 달한 몸이었다. 베지 못하는 상대를 무엇으로 이기나.` : `${pre}${tl.t}${ps(tl.t, '이가')} ${nm}의 어깨에 닿고도 먹히지 않았다. 외공이 극에 달한 몸이었다. 들어가지 않는 몸을 무엇으로 이기나.`,
    내공: `${pre}${nm}의 장력에 실린 내공이 경지의 바닥을 한참 넘어 있었다. 맞부딪칠 때마다 내 기운이 밀려났다.`,
    합일: `${pre}${nm}의 칼과 몸이 하나로 움직였다. ${hapName(e.kind)} — 초식과 초식 사이에 틈이 없었다.`,
    신공: `${pre}${nm}${ps(nm, '이가')} ${sj}${ps(sj, gap > 0 ? '이가' : '은는')} ${gap > 0 ? '경지의 차이를 덮었다' : '격이 달랐다'}. 같은 초식을 받아도 손목이 저렸다. ${e.half ? '반쯤 익힌 것이 이 정도다.' : ''}`.trim(),
  }[e.k];
  return {
    외공: `외공으로 굳힌 몸에도 혈도는 있었다. ${tl.e}${ps(tl.e, '을를')} 한 점에 모아 ${nm}의 옆구리 혈도를 ${spar ? '짚었다' : '뚫었다'}.`,
    내공: `${nm}의 내공은 깊었지만 초식이 따라가지 못했다. 힘이 실리기 전에 끊었다.`,
    합일: `${nm}의 칼은 몸과 하나였지만, 그 하나를 통째로 흘려 보냈다.`,
    신공: e.half ? `${nm}의 「${e.art || gWord(e.g)}」${ps(e.art || gWord(e.g), '은는')} 무서웠지만 반쯤 익힌 것이라 이음새에 틈이 있었다. 몸이 그 틈을 먼저 알았다.` : `${nm}의 「${e.art || gWord(e.g)}」${ps(e.art || gWord(e.g), '을를')} 끝까지 받아 냈다. 격이 다른 무공도 쓰는 사람이 먼저 지친다.`,
  }[e.k];
}
function myLine(P, n, e) {
  const gap = n.realm - P.realm, deep = deepOf(P.flags.axIns, e.k), dn = AX_INS_NAME[DEEP_OF[e.k]];
  // 「깨친 뒤로 처음 맞는」은 깨친 뒤 그 갈래로 처음 풀어 쓸 때 한 번만(원장 L-A377: 수십 번 싸운 뒤에도 「처음」)
  const df = P.flags.deepFirst || (P.flags.deepFirst = {}), first = !!deep && !df[e.k]; if (first) df[e.k] = P.year;
  const pre = (first ? `${dn}${ps(dn, '을를')} 깨친 뒤로 처음 맞는 ${gap > 0 ? '윗 경지의 ' : ''}상대였다. ` : '') + (gap > 0 && !first ? '경지는 아래였지만, ' : '');
  return {
    외공: `${pre}${n.name}의 칼이 내 몸에 닿고도 박히지 않았다. 외공이 극에 달해 있었다. ${n.name}의 눈이 흔들렸다.`,
    내공: `${pre}경지의 바닥을 한참 넘어 쌓은 내공이 손바닥에 실렸다. 맞부딪칠 때마다 ${n.name}의 몸이 밀려났다.`,
    합일: `${pre}칼과 몸이 하나로 움직였다. ${hapName(e.kind)} — 생각보다 칼이 먼저 갔다.`,
    신공: `${pre}${e.span > 1 ? `${e.fam}의 신공이 ${e.parts.join('·')} ${LIFE.nativeN(e.span)} 갈래로 한꺼번에 실렸다. ` : ''}「${e.art}」의 기세가 ${n.name}${ps(n.name, '을를')} 눌렀다. ${gap > 0 ? gWord(e.g) + '의 격은 경지 하나쯤은 덮는다.' : '같은 경지라면 무공의 격이 먼저 드러난다.'}`,
  }[e.k];
}
// 같은 문장이 해마다 되풀이되지 않게(2026-12-03 QA: 외공 줄이 서른 해 동안 열한 번 그대로 나옴).
// 처음 그 강함이 승부를 가를 때, 그리고 처음 맞는 윗 급의 상대에게만 다 풀어 쓴다. 그 밖에는 팽팽했던 싸움에서만 짧게, 같은 줄은 몇 해 안에 다시 쓰지 않는다
const SHORT_MY = {
  외공: [t => `칼이 몸에 닿았다가 미끄러졌다.`, t => `맨팔로 상대의 칼을 걷어 냈다.`, t => `맞고도 물러서지 않았다. 상대가 먼저 숨을 몰아쉬었다.`],
  내공: [t => `장력이 실린 한 수에 상대가 두 걸음 밀렸다.`, t => `맞부딪칠 때마다 상대 쪽 기운이 먼저 흩어졌다.`, t => `숨 한 번 흐트러지지 않고 끝까지 밀어붙였다.`],
  합일: [t => `생각하기 전에 ${t}${ps(t, '이가')} 먼저 나갔다.`, t => `${t}${ps(t, '과와')} 몸 사이에 틈이 없었다.`, t => `초식의 이름을 떠올릴 새도 없이 승부가 났다.`],
  신공: [(t, a) => `「${a}」의 기운이 ${t}끝에 실렸다.`, (t, a) => `「${a}」의 격이 상대의 초식을 눌렀다.`, (t, a) => `상대가 「${a}」의 기세에 한 걸음 물러섰다.`],
};
const SHORT_FOE = {
  외공: [n => `${n.name}의 몸은 이번에도 칼을 받아 냈다.`, n => `칼이 ${n.name}의 살갗에서 미끄러졌다.`],
  내공: [n => `${n.name}의 장력에 또 기운이 밀렸다.`, n => `맞부딪칠 때마다 손바닥이 저렸다. ${n.name}의 내공이 깊었다.`],
  합일: [n => `${n.name}의 칼에는 이번에도 틈이 없었다.`, n => `${n.name}의 칼이 생각보다 먼저 왔다.`],
  신공: [n => `${n.name}의 기세가 경지 이상으로 무거웠다.`, n => `${n.name}의 초식은 격이 달랐다.`],
};
function shortOf(P, pool, key, ...args) {
  const last = P.flags.edgeLast || (P.flags.edgeLast = {}), l = pool[key]; if (!l) return null;
  let k = Math.floor(P.R() * l.length); if (l.length > 1 && last[key] === k) k = (k + 1) % l.length;
  last[key] = k; return l[k](...args);
}
EG.after = function (P, n, win, opts, stage) {
  if (!n || (opts && opts.quiet) || P.realm < 1 || n.beast) return; /* 영물에게 「초식이 따라가지 못했다」·「장력」을 붙이지 않는다(2026-12-16 정독) */
  const i = I(), ne = n.edge || [], ep = EG.edgesP(P), close = stage === '신승' || stage === '패';
  const said = P.flags.edgeSaid || (P.flags.edgeSaid = {}), cool = key => (said[key] && P.year - said[key].y < 4);
  if (ne.length) {
    const e = ne[0], key = 'foe' + e.k;
    // 그 상대에게서 처음 본 것이면 다 풀어 쓴다(몇 해 안에 같은 갈래를 풀어 썼으면 짧게)
    if (!n.edgeSeen && (!win || n.realm >= P.realm)) { n.edgeSeen = true; if (!cool(key)) { said[key] = { y: P.year }; i.say(P, npcLine(P, n, e, win, !!(opts && opts.spar)), win ? 'ok' : 'ng'); } else i.say(P, shortOf(P, SHORT_FOE, e.k, n), win ? 'ok' : 'ng'); return; }
    if (close && P.R() < 0.5) { i.say(P, shortOf(P, SHORT_FOE, e.k, n), win ? 'ok' : 'ng'); return; }
  }
  if (!win || n.realm < P.realm) return;
  if (!ep.length) { if (P.flags.axBal != null && close && !cool('bal') && P.R() < 0.4) { said.bal = { y: P.year }; i.say(P, `받아 낸 반동이 허리와 발로 흘러 땅에 박혔다. 정·기·신이 한 수에 실리자 ${n.name}${ps(n.name, '이가')} 한 걸음 물러섰다.`, 'ok'); } return; }
  const e = ep.find(x => x.k === '신공') || ep[Math.floor(P.R() * ep.length)], rec = said[e.k];
  // 처음, 또는 처음 맞는 윗 급(전보다 높은 경지)의 상대: 다 풀어 쓴다
  if (!rec || n.realm > rec.r) { said[e.k] = { y: P.year, r: Math.max(n.realm, rec ? rec.r : 0) }; i.say(P, myLine(P, n, e), 'ok'); return; }
  if (close && P.R() < 0.5) { const m = i.mainArt(P); i.say(P, shortOf(P, SHORT_MY, e.k, toolOf(m && m.def.k).t, e.art), 'ok'); }
};

// ---------- 강함의 갈래: 정(精)·기(氣)·신(神) ----------
// 2026-12-03 사용자: 총합이 차거나 어느 한쪽으로 치우치기만 해도 깨달음을 얻게, 수련 방향과 문파의 결이 드러나게. 갈래는 정·기·신이다(사용자 확정).
// 새 스탯을 만들지 않는다. 정·기·신 자질(속 키 근골·심성·오성, docs: side-session-notes jeong-gi-shin.md)에 닦은 것을 얹어 읽는다. 0~100. 경지는 이와 별개다
//   정 = 몸: 외공 무공의 성 + 정(근골)   기 = 내공: 경지 바닥 위로 쌓은 내공 + 기(심성)   신 = 뜻: 주무공의 성·실전·묘리 + 신(오성)
const AXES = ['정', '기', '신'];
const AX_FULL = { 정: '정(精)', 기: '기(氣)', 신: '신(神)' };
const AX_APT = { 정: '근골', 기: '심성', 신: '오성' };
// 싸움에 실리는 강함(edge)이 어느 갈래의 끝인가
const DEEP_OF = { 외공: '정', 내공: '기', 합일: '신', 신공: '신' };
const deepOf = (deep, k) => !!(deep && (deep[DEEP_OF[k]] || deep[k]));
// 무기 갈래에 맞는 낱말(손으로 치는 무공에 '칼'을 쓰지 않게)
const toolOf = k => /검|도|암기/.test(k || '') ? { t: '칼', e: '칼끝', v: '그은' } : /창/.test(k || '') ? { t: '창', e: '창끝', v: '찌른' } : /봉|편/.test(k || '') ? { t: '봉', e: '봉끝', v: '휘두른' } : { t: '손', e: '손끝', v: '내지른' };
EG.toolOf = toolOf;
const AX_INS_NAME = { 정: '금강불괴의 이치', 기: '반박귀진(返璞歸眞)', 신: '심검(心劍)의 경지' };
const aptPart = (P, k) => Math.max(0, Math.min(30, ((P.apt[AX_APT[k]] ?? 50) - 40) * 0.6));
// 특성의 배율(2026-12-15 사용자: 「정기신 제한이 0~100으로 작다. 특성이 배율 체계로 들어가거나 더 깊이 있게」).
// 보통 사람은 백이 닦은 끝이다. 좋은 특성은 그 갈래를 배로 닦게 해 끝을 넘는다(최대 이백오십). 넘은 만큼 싸움에 실린다(EG.mulP).
// 체질 특성은 이름으로 정하고, 나머지는 효과가 닿는 곳(몸·내공·깨달음)과 등급으로 읽는다. 범품·나쁜 특성은 배율이 없다
const AX_NAMED = { 천무지체: { 정: 2, 기: 2, 신: 2 }, 천살성: { 정: 1.8, 신: 1.8 }, 지살성: { 정: 1.3, 신: 1.3 }, 공령지체: { 기: 1.8, 신: 1.2 }, 금강불괴지체: { 정: 1.8 }, 만독불침지체: { 정: 1.3, 기: 1.2 } };
const AX_TIER = { 천품: 2, 극품: 1.7, 상품: 1.5, 중품: 1.25, 하품: 1.1 };
const AX_SIG = {
  정: fx => !!(fx.grow && (fx.grow.몸 || fx.grow.힘 || fx.grow.맷집)) || !!(fx.stat && fx.stat.근골 > 0) || !!(fx.bd && Object.keys(fx.bd).some(k => /근막|골강도|관절|재생|맷집|근력|호신|피부|체력/.test(k) && fx.bd[k] > 0)),
  기: fx => !!(fx.ng || fx.capa || fx.qi || fx.flowMul > 1 || fx.breath > 1 || fx.qiReq < 1 || (fx.inner && fx.inner.mul > 1)),
  신: fx => !!(fx.enlight || fx.sungPlus > 0 || fx.mastery || fx.artTrain || (fx.train && fx.train.mul > 1) || fx.insight || (fx.stat && fx.stat.오성 > 0) || fx.prodigy),
};
EG.traitAxis = function (t) {
  if (!t) return null;
  if (t._ax !== undefined) return t._ax;
  let ax = AX_NAMED[t.n] || null;
  if (!ax && t.good && AX_TIER[t.tier]) { const fx = t.fx || {}, m = AX_TIER[t.tier]; for (const k of AXES) if (AX_SIG[k](fx)) (ax || (ax = {}))[k] = m; }
  return (t._ax = ax);
};
EG.axisMul = function (P, k) {
  let m = 1; for (const t of P.traits || []) { const ax = EG.traitAxis(t); if (ax && ax[k]) m *= ax[k]; }
  return Math.min(2.5, m);
};
const AX_TOP = 250;
EG.axes = function (P) {
  const i = I(), a = { 정: 0, 기: 0, 신: 0 }; if (!P || !P.arts) return a;
  const best = f => P.arts.filter(x => !x.lock && f(x.def)).reduce((v, x) => Math.max(v, i.s12(x)), 0);
  // 신공 일맥의 갈래는 제 갈래(정·기·신)에 한 겹 더 얹힌다
  const sgOn = ax => Math.round(best(d => inLine(d) && PART_AXIS(d.k) === ax) / 12 * 15);
  a.정 = Math.min(100, Math.round(best(d => d.k === '외공') / 12 * 70 + aptPart(P, '정')) + sgOn('정'));
  a.기 = P.realm >= 1 ? Math.min(100, Math.round(Math.min(1, P.qi * (P.pur || 100) / 100 / (REQQI[P.realm] * 3)) * 70 + aptPart(P, '기')) + sgOn('기')) : 0;
  const m = i.mainArt(P);
  a.신 = m && !m.lock ? Math.min(100, Math.round(i.s12(m) / 12 * 50 + Math.min(20, Math.max((P.real || 0) / 700 * 20, myoriSum(P) * 5)) + aptPart(P, '신')) + sgOn('신')) : 0;
  for (const k of AXES) a[k] = Math.min(AX_TOP, Math.round(a[k] * EG.axisMul(P, k))); // 특성이 그 갈래를 배로 닦는다. 백을 넘을 수 있다
  return a;
};
// 문파의 결: 불가는 정과 기, 도가·마교는 기, 검문은 신, 세가는 가전 신공으로 신
EG.sectAxis = function (f) {
  if (!f) return null;
  const k = (f.style && f.style.kinds) || {}, w = { 정: 0, 기: 0, 신: 0 };
  if (f.rel === '불') { w.정 += 1; w.기 += 1; }
  if (f.rel === '도' || f.rel === '마') w.기 += 1;
  if ((k.권 || 0) + (k.장 || 0) >= 8) w.정 += 0.6;
  if ((k.심법 || 0) >= 4) w.기 += 0.5;
  if ((k.검 || 0) >= 7) w.신 += 1.5; else if ((k.검 || 0) >= 5 || (k.도 || 0) >= 5) w.신 += 1;
  if (f.lad === 'clan') w.신 += 2;
  if (/bandit|guard/.test(f.lad || '')) w.정 += 0.6;
  const top = ['신', '기', '정'].sort((x, y) => w[y] - w[x])[0]; // 같으면 신을 앞세운다(아미·청성 같은 검문이 정으로 가지 않게)
  return w[top] > 0 ? top : '신';
};
const SECT_DRILL = {
  정: f => `${f.n}${ps(f.n, '은는')} 정(精)부터 다진다. 새벽마다 젖은 모래 자루를 맨팔로 치고, ${f.lad === 'sect' ? '사형' : '고참'}이 휘두르는 몽둥이를 등으로 받는다.${f.t === '사' ? ' 쓰러지면 그날 밥이 없다.' : ''}`,
  기: f => `${f.n}${ps(f.n, '은는')} 기(氣)를 먼저 가르친다. 해 뜨기 전 두 시진, 해 진 뒤 두 시진을 가부좌로 기를 돌린다. ${/[검도]/.test(drillW(f)) ? '칼' : '초식'}은 그다음이다.${f.t === '마' ? ' 기가 엉켜 쓰러진 아이는 이튿날 명부에서 지워지고 광산으로 간다.' : ''}`,
  신: f => f.lad === 'clan' ? `${f.n}의 핏줄에게는 가전의 구결을 밤마다 외우게 한다. 초식보다 그 뜻(神)을 먼저 몸에 새기라 한다.` : f.t === '사' ? `${f.n}에는 사범도 서책도 없다. 교두나 형님 하나가 아이들을 맡아, 제가 휘두르는 칼을 받아 내게 하며 가르친다. 받아 내지 못한 손은 칼에 손가락을 잃는다. 손가락이 모자란 놈은 말단 짐일로 밀려난다.` : (w => `${f.n}${ps(f.n, '은는')} 신(神)을 닦는다. 같은 초식을 하루에 천 번 ${/[검도]/.test(w) ? '긋게' : /[창봉]/.test(w) ? '내뻗게' : '내지르게'} 하고, ${{ 검: '칼끝이', 도: '칼끝이', 창: '창끝이', 봉: '봉끝이' }[w] || '손끝이'} 한 치라도 흔들리면 뜻이 흐트러졌다며 처음부터 다시 세운다.`)(drillW(f)),
};
// 그 세력이 주로 쥐는 병기. 봉·장을 쓰는 개방에 「칼끝」 검문 글이 붙던 것을 막는다(원장 L-A432)
function drillW(f) { return LIFE.ORG && LIFE.ORG.weaponOf ? LIFE.ORG.weaponOf(f) : '검'; }
// 한 해의 수련이 어느 갈래로 가나: 소속의 일이면 문파의 결, 홀로 수련이면 이미 기운 쪽으로 더 기운다
function focusOf(P) {
  const i = I(), slots = i.planSlots ? i.planSlots(P) : [];
  const f = P.member && i.facDef(P.member.fid), sect = f && slots.some(x => x === '사문' || x === '수련') ? EG.sectAxis(f) : null;
  if (sect && (slots.includes('사문') || P.R() < 0.5)) return { k: sect, sect: true, clan: f.lad === 'clan' };
  if (!slots.includes('수련') && !slots.includes('운기')) return null;
  const a = EG.axes(P); return { k: AXES.slice().sort((x, y) => a[y] - a[x])[0] };
}
function grind(P, a, d) { const i = I(), cap = i.sungCap(P, a) / 12 * i.artMax(a.def); if (a.sung < cap) a.sung = Math.min(cap, a.sung + i.artMax(a.def) / 12 * d); }
function axisYear(P) {
  if (!P.alive || P.realm < 1 || !P.arts.length || P.age < 13 || (P.hurt || 0) >= 2) return;
  const i = I(), fo = focusOf(P); if (!fo) return;
  let k = fo.k;
  if (k === '정') {
    let a = P.arts.filter(x => !x.lock && x.def.k === '외공').sort((x, y) => i.s12(y) - i.s12(x))[0];
    if (!a && fo.sect) { const d = G.ARTS.filter(x => x.k === '외공' && x.f === P.member.fid && i.gIdx(x.g) <= i.accessGrade(P)).sort((x, y) => i.gIdx(x.g) - i.gIdx(y.g))[0]; if (d) a = i.learn(P, d, `${i.facDef(P.member.fid).lad === 'sect' ? '사문' : '소속'}의 새벽 일과로 몸에 들이기 시작했다`); }
    if (a) grind(P, a, 0.6); else k = '신';
  }
  if (k === '기') P.qi = Math.min(P.capa || P.qi, P.qi + REQQI[P.realm] * 0.12);
  if (k === '신') {
    const sg = fo.clan && P.arts.filter(x => !x.lock && isSg(x.def)).sort((x, y) => i.s12(y) - i.s12(x))[0];
    if (sg) grind(P, sg, 0.4); else { const m = i.mainArt(P); if (m && !m.lock) grind(P, m, 0.5); }
    P.real = Math.min(1000, (P.real || 0) + 8);
  }
  if (fo.sect) familyNext(P);
  const said = P.flags.axSaid || (P.flags.axSaid = {});
  // 소속의 수련 소개는 새로 든 사람에게만. 태어날 때부터 그 안에서 자란 아이에게 열세 살에 계기 없이 나오던 것을 막는다(원장 L-A430)
  if (fo.sect && !said[P.member.fid]) { said[P.member.fid] = P.year; if (!P.member.born && P.year - (P.member.since ?? P.year) <= 3) i.say(P, SECT_DRILL[fo.k](i.facDef(P.member.fid)), 'muted'); }
  axisInsight(P, fo);
}
// 일맥의 다음 갈래: 사문의 신공 한 갈래를 4성 넘게 익힌 일류 이상의 제자에게, 다섯 해에 한 번쯤 같은 일맥의 다른 갈래가 내려온다
function familyNext(P) {
  const i = I(), fid = P.member.fid, f = i.facDef(fid); if (!f || P.realm < 3 || P.flags.famY > P.year - 5 || P.R() > 0.25) return;
  const have = P.arts.filter(a => !a.lock && isSg(a.def) && a.def.f === fid && i.s12(a) >= 4); if (!have.length) return;
  const own = new Set(P.arts.map(a => a.def.n)), heldL = new Set(P.arts.filter(a => a.def.f === fid && inLine(a.def)).map(a => BRK(a.def.k))), line = lineOf(fid);
  const may = d => i.gIdx(d.g) < 4 || !LIFE.T || LIFE.T.artSeat(P, f, d); // 신공은 일인전승이라 이을 사람에게만 내려온다(engine/cultivation/talent.js)
  // 일맥 표의 갈래 가운데 아직 쥐지 못한 것(심 → 초식 → 보 순)
  const next = line ? ['심', '초', '보', '체'].map(l => line.br[l]).filter(Boolean).map(n => G.ARTS.find(d => d.n === n)).find(d => d && !own.has(d.n) && !heldL.has(BRK(d.k)) && may(d) && (f.t === '마' || !(d.tg || []).includes('마공')))
    : G.ARTS.find(d => isSg(d) && d.f === fid && !own.has(d.n) && !heldL.has(BRK(d.k)) && may(d));
  if (!next) return;
  P.flags.famY = P.year;
  const h = have[0].def.n, fm = EG.family(P, have[0].def);
  i.say(P, `「${h}」${ps(h, '을를')} 익힌 지 여러 해, 장로가 나를 서고 깊은 방으로 불렀다. "「${h}」만으로는 ${fm.name}의 신공 가운데 한 갈래다. ${PART_LABEL(next.k) === '심' ? '기운을 담는 심법' : PART_LABEL(next.k) === '보' ? '몸을 옮기는 보법' : '뜻을 싣는 초식'}이 함께 서야 온전해진다." 장로가 내민 것은 「${next.n}」의 구결이었다.`, 'path');
  i.learn(P, next, `${f.n}의 같은 일맥 갈래로 전수받았다`);
  P.events.push(`${P.age}세에 ${fm.name}의 신공 일맥 가운데 「${next.n}」${ps(next.n, '을를')} 더 받았다`);
}
// 깨달음: 정·기·신 가운데 하나만 끝까지 파고들었거나, 셋이 고르게 차서 하나로 꿰였을 때. 깨친 갈래의 자질(정·기·신)도 오른다
function enlUp(P) { if (P.enl >= 5) return false; P.enl++; P.trigger = 2; const i = I(); if (i.enlApt) i.enlApt(P); return true; }
function aptUp(P, k, v) { const i = I(); if (i.aptUp) i.aptUp(P, AX_APT[k], v); }
function axisInsight(P, fo) {
  const i = I(), a = EG.axes(P), ins = P.flags.axIns || (P.flags.axIns = {});
  for (const k of AXES) {
    // 한쪽 끝: 일류 이상, 올해 바로 그 갈래를 닦았고(수련 방향), 그 갈래가 92를 넘고 다른 두 갈래보다 35 이상 앞설 때
    if (ins[k] || a[k] < 92 || P.realm < 3 || fo.k !== k) continue;
    const second = Math.max(...AXES.filter(x => x !== k).map(x => a[x]));
    if (a[k] < second + 35) continue;
    ins[k] = P.year;
    const m = i.mainArt(P), oe = P.arts.filter(x => !x.lock && x.def.k === '외공').sort((x, y) => i.s12(y) - i.s12(x))[0];
    const nm = k === '정' ? (oe ? oe.def.n : '') : m ? m.def.n : '', tl = toolOf(m && m.def.k);
    const head = `정·기·신 가운데 ${AX_FULL[k]}만 홀로 멀리 나가 있었다. `;
    const txt = {
      정: `아침마다 몸을 두드리던 쇠막대가 등에 맞고 부러졌다. 부러진 자리를 보다가 알았다. ${nm ? `「${nm}」${ps(nm, '으로')} 굳힌 ` : ''}살갗 아래에서 힘줄과 뼈가 한 덩이로 맞물리는 자리가 있다. 기를 그 자리에 모으자 내리친 칼이 튕겨 나갔다. ${AX_INS_NAME.정} — 이제 칼끝이 살에 닿는 순간 몸이 먼저 막는다.`,
      기: `운기를 하던 밤, 단전이 넘쳐 기운이 저절로 소주천을 두 바퀴 돌았다. 누르지 않고 흘려보내자 넘친 기운이 손끝 발끝까지 고르게 찼다. 눈을 뜨니 촛불이 흔들리지 않았다. ${AX_INS_NAME.기} — 이제 장력을 몇 번 내도 숨이 흐트러지지 않는다.`,
      신: `「${nm}」${ps(nm, '을를')} 몇만 번째 ${tl.v} 날, 초식의 이름이 떠오르지 않았다. 그런데도 ${tl.t}${ps(tl.t, '은는')} 다음 자리에 먼저 가 있었다. 팔꿈치가 움직이기 전에 뜻이 먼저 움직였다. ${m && HAP[m.def.k] ? hapName(m.def.k) : AX_INS_NAME.신} — 이제 생각보다 ${tl.t}${ps(tl.t, '이가')} 먼저 간다.`,
    }[k];
    aptUp(P, k, 3);
    i.say(P, head + txt + (enlUp(P) ? ` 깨달음이 한 단계 깊어졌다 — <b>${i.ENL[P.enl]}</b>.` : ''), 'big');
    P.events.push(`${P.age}세에 ${AX_FULL[k]}만 끝까지 파고들어 ${AX_INS_NAME[k]}${ps(AX_INS_NAME[k], '을를')} 깨쳤다`);
    (P.fxNotes || (P.fxNotes = [])).push({ k: '깨달음', v: AX_INS_NAME[k], why: `${AX_FULL[k]}만 파고든 끝에`, good: true });
    return;
  }
  // 고르게: 정·기·신의 합이 깨달음 단계마다 높아지는 문턱을 넘고, 가장 모자란 갈래도 가장 앞선 갈래의 절반은 될 때
  const tri = AXES.map(x => a[x]), sum = tri.reduce((x, v) => x + v, 0), need = 170 + 25 * P.enl;
  if (sum >= need && Math.min(...tri) >= Math.max(...tri) * 0.5 && (P.flags.axBal ?? -1) < P.enl && P.enl < 5 && !(P.flags.axBalY > P.year - 3)) {
    P.flags.axBal = P.enl; P.flags.axBalY = P.year; const bn = P.flags.axBalN = (P.flags.axBalN || 0) + 1;
    const m = i.mainArt(P), nm = m ? m.def.n : '초식';
    for (const x of AXES) aptUp(P, x, 1);
    const balTxt = [
      `대련에서 「${nm}」의 한 수를 내지르자, 받아 낸 상대보다 내 몸이 먼저 놀랐다. 반동이 어깨에서 멈추지 않고 허리와 발로 흘러 땅에 박혔다. 따로 닦던 정(精)과 기(氣)와 신(神)이 한 줄로 꿰여 있었다. 이제 한 수에 셋이 함께 실린다.`,
      `새벽 수련을 마치고 숨을 고르는데, 땀이 식기도 전에 기운이 다시 찼다. 몸이 지친 만큼 기운이 메우고, 기운이 흐트러진 만큼 뜻이 붙잡았다. 정·기·신이 서로를 받친다.`,
      `「${nm}」의 마지막 초식을 거두고 보니 발자국이 처음 자리에서 한 치도 벗어나지 않았다. 힘을 쓴 데도 기를 돌린 데도 따로 표가 나지 않는다. 쌓은 것이 이제 하나의 결로 남았다.`,
      `오래 앓던 어깨가 어느 날 아프지 않았다. 몸을 고친 것도 아닌데, 기운이 그 자리를 돌아 흐르고 초식이 그 자리를 비켜 쓰고 있었다. 고르게 쌓은 것이 서로의 빈 데를 메운다.`,
    ][Math.min(bn - 1, 3)];
    i.say(P, `${balTxt}${enlUp(P) ? ` 깨달음이 한 단계 깊어졌다 — <b>${i.ENL[P.enl]}</b>.` : ''}`, 'big');
    P.events.push(`${P.age}세에 정·기·신이 한 줄로 꿰였다`);
    (P.fxNotes || (P.fxNotes = [])).push({ k: '깨달음', v: '정·기·신의 일관', why: '셋을 고르게 쌓은 끝에', good: true });
  }
}

// ---------- 신공을 얻는 길과 장로의 손자 ----------
const lowTal = P => ((P.apt.근골 ?? 50) + (P.apt.오성 ?? 50)) / 2 < 60;
function sgPool(P, fid, prefer) {
  // 싸움에 실리는 것(공격 무공·심법)만. 잡술·경공 비급은 몰아줘도 칼끝의 격이 달라지지 않는다
  const all = G.ARTS.filter(d => isSg(d) && !(d.tg || []).includes('마공') && ((d.roles || [d.role]).includes('공격') || d.k === '심법'));
  const f = I().facDef(fid), sole = f && LIFE.T && LIFE.T.soleHeir(P, f);
  let l = all.filter(d => d.f === fid && (!LIFE.T || LIFE.T.artTier(d) !== 'one' || sole)); // 일인전승은 이을 사람이 아니면 몰아줄 수 없다
  if (!l.length) l = all.filter(d => d.f === 'free');
  const pick = l.filter(d => (prefer || []).includes(d.k));
  return pick.length ? pick : l;
}
function homeFid(P) { const o = P.origin || {}; return (o.join || [])[0] || o.f; }
function canHeir(P) {
  if (P.flags.sgGift || !LIFE.T || !LIFE.T.isHeir(P) || !P.member || P.member.fid !== homeFid(P)) return false;
  return lowTal(P) && P.age >= 13 && P.age <= 24 && P.realm >= 1 && sgPool(P, P.member.fid).some(d => !P.arts.some(a => a.def.n === d.n));
}
function canMaster(P) {
  const t = P.teacher;
  return !P.flags.sgGift && t && t.alive !== false && (t.realm || 0) >= 5 && (t.bond || 0) >= 30 && (t.age || 60) >= 55 && lowTal(P) && P.age >= 16 && P.age <= 45 && P.realm >= 1;
}
function canRival(P) {
  return !P.flags.sgRival && P.member && !(LIFE.T && LIFE.T.isHeir(P)) && P.age >= 15 && P.age <= 35 && P.realm >= 2 && P.realm <= 6 && I().facDef(P.member.fid) && I().facDef(P.member.fid).lad !== 'clan';
}
EG.plan = function (P, put) {
  if (P.age < 13 || P.captivity || P.jail) return;
  P._egChain = (canHeir(P) && P.R() < 0.35) || (canMaster(P) && P.R() < 0.2) || (canRival(P) && P.R() < 0.025);
  if (P._egChain || (P.realm >= 1 && P.arts.length)) put(1 + Math.floor(P.R() * 12), 'edge');
};
EG.year = function* (P) {
  axisYear(P);
  if (LIFE.SC && LIFE.SC.hold && P.alive) yield* LIFE.SC.hold(P); // 붙들 이치(T25)
  if (!P._egChain || !P.alive) return; P._egChain = false;
  if (canHeir(P)) return yield* heirGift(P);
  if (canMaster(P)) return yield* masterGift(P);
  if (canRival(P)) return yield* elderGrandson(P);
};

// ---------- 실전으로 다듬어지는 무공(T26, 2026-12-08) ----------
// 삼류·이류 무공이나 심법도 목숨을 걸고 여러 번 써 보면 책과 달라진다. 싸울 때마다 그 무공에 싸운 횟수가 쌓이고(fight → a.fought),
// 충분히 익힌 채 열 번 넘게 싸웠으면 고친 대로 굳힐지(한 등급 위의 내 무공이 된다) 책대로 다시 다듬을지(성취가 깊어진다) 고른다.
// 무공 없이 주먹으로만 싸워 온 사람(어릴 적 골목 싸움 포함, P.flags.brawlN)은 그 손버릇을 권법으로 정리할 수 있다.
const TECHG = [1, 1.5, 2.2, 4, 8, 15];
const FORGE_N = 10, BRAWL_N = 3;
function forgeCand(P) {
  const i = I();
  return P.arts.filter(a => !a.lock && !a.forged && i.gIdx(a.def.g) <= 1 && (a.fought || 0) >= FORGE_N && i.s12(a) >= 8 && ((a.def.roles || [a.def.role]).includes('공격') || a.def.k === '심법'))
    .sort((x, y) => (y.fought || 0) - (x.fought || 0))[0] || null;
}
EG.forge = function* (P) {
  const i = I(), f = P.flags, J0 = i.J;
  if (!P.alive || P.age < 13 || P.captivity || P.jail || f.forgeY > P.year - 4 || P.R() >= 0.5) return;
  const a = P.realm >= 1 ? forgeCand(P) : null;
  if (a) {
    f.forgeY = P.year; a.forged = true;
    const old = a.def.n, heart = a.def.k === '심법', gi = i.gIdx(a.def.g) + 1, tl = toolOf(a.def.k);
    const text = heart
      ? `「${old}」${ps(old, '은는')} 책에 적힌 대로 돌지 않았다. 목숨이 걸린 싸움마다 기운이 책의 길을 버리고 더 빠른 길로 달렸다. 처음에는 엇나간 줄 알았다. 여러 번 살아남고 보니 그 길이 내 몸의 길이었다.`
      : `「${old}」${ps(old, '은는')} 이제 책에 적힌 모양이 아니다. 열 번 넘는 싸움에서 초식 몇은 버렸고 몇은 짧게 줄였다. 쓸데없이 크게 돌던 ${tl.t}${ps(tl.t, '이가')} 이제 곧장 간다. 사부가 보면 틀렸다 할 모양이다.`;
    const opts = [['싸움에서 고친 대로 굳힌다', '책과 달라진다. 내 몸에는 더 맞을 것 같다', 'fore'], ['책에 적힌 대로 다시 다듬는다', '처음 배운 바탕을 지킨다. 그 바탕이 더 깊어질 것 같다', 'fore']];
    // 2026-12-09 선택지 세분화: 스승이 살아 있으면 고친 수를 보이고 여쭙는 길, 글을 알면 책 여백에 적어 두는 길
    const T = (P.bonds || []).find(b => b.alive && !b.captive && (b.rels || []).includes('스승') && (b.bond || 0) >= 20);
    if (T) opts.push([`고친 수를 스승 ${T.name}께 보이고 여쭌다`, '이해. 스승이 받아 주면 둘을 다 살린다. 꾸중을 들을 수도 있다', 'fore']);
    if (i.baseOf(P, '학식') >= 60) opts.push(['책 여백에 고친 수를 적어 두고 둘 다 익힌다', '느리지만 잃는 것이 없다', 'fore']);
    let c = LIFE.AUTO.delegated(P) ? 0 : yield { ask: '실전이 고친 무공', text, options: opts };
    i.say(P, text, 'art'); if (!P.auto) i.say(P, `▸ ${opts[c][0]}`, 'pick');
    if (opts[c] && /스승 .*께 보이고/.test(opts[c][0])) {
      if (i.check(P, '이해', 55, (T.realm || 0) * 3).ok) { T.bond += 6; a.sung = Math.min(i.sungCap(P, a) / 12 * i.artMax(a.def), a.sung + i.artMax(a.def) / 12); i.say(P, `${J0(T.name, '이가')} 내 손을 한참 보더니 말했다. "버린 수는 버린 대로 두고, 줄인 수는 줄인 대로 써라. 다만 셋째 초식은 다시 넣어라. 그건 살려고 있는 수다." 스승이 짚어 준 대로 고쳤다. 「${old}」${ps(old, '이가')} 내 몸에 더 붙었다.`, 'ok'); P.events.push(`${P.age}세에 스승 ${T.name}${ps(T.name, '과와')} 함께 「${old}」${ps(old, '을를')} 다시 세웠다`); return; } // 이름 뒤 조사는 받침을 따른다(원장 L-A185)
      T.bond -= 3; i.say(P, `"누가 책을 네 멋대로 고치라 했느냐." ${J0(T.name, '이가')} 목검으로 내 손등을 쳤다. 결국 책대로 다시 다듬었다.`, 'muted'); c = 1;
    } else if (opts[c] && /책 여백에/.test(opts[c][0])) { a.sung = Math.min(i.sungCap(P, a) / 12 * i.artMax(a.def), a.sung + i.artMax(a.def) / 12 * 0.8); i.say(P, `책 여백이 내 글씨로 까맣게 찼다. 책의 수와 싸움의 수를 번갈아 펼쳤다. 어느 쪽이 맞는지는 다음 싸움이 알려 줄 것이다.`, 'ok'); return; }
    if (c === 0) {
      const nm = `실전 ${old}`;
      a.def = Object.assign({}, a.def, { n: nm, g: i.GRADES[gi], tech: TECHG[gi], nx: null, forged: old }); if (f.maHeart === old) f.maHeart = nm;
      a.sung = Math.min(a.sung, i.artMax(a.def) * 0.7);
      i.say(P, heart ? `기운이 달리는 새 길을 종이에 옮겼다. 책보다 거칠지만 더 깊이 담긴다. 「${nm}」 — 이제 ${i.GRADES[gi]}의 심법과 견줄 만하다. 바뀐 길이 몸에 붙으려면 다시 돌려야 한다.` : `버린 초식과 줄인 초식을 정리해 다시 적었다. 「${nm}」 — 이제 ${i.GRADES[gi]}의 무공과 겨룰 만하다. 다만 고친 손이 굳으려면 다시 익혀야 한다.`, 'big');
      P.events.push(`${P.age}세에 싸움에서 고친 대로 「${old}」${ps(old, '을를')} 다시 세웠다`);
      (P.fxNotes || (P.fxNotes = [])).push({ k: '무공', v: `「${nm}」`, why: '여러 번의 실전이 고쳐 놓아', good: true });
    } else {
      const cap = i.sungCap(P, a) / 12 * i.artMax(a.def);
      a.sung = Math.min(cap, a.sung + i.artMax(a.def) / 12 * 1.5); P.trigger = Math.max(P.trigger || 0, 1);
      i.say(P, `책을 다시 펴 첫 장부터 따라 했다. 싸움에서 버렸던 초식이 왜 거기 있었는지 그제야 보였다. 버린 수는 다음 수를 위한 자리였다. 「${old}」의 바탕이 한층 단단해졌다.`, 'ok');
      P.events.push(`${P.age}세에 실전을 겪은 눈으로 「${old}」${ps(old, '을를')} 처음부터 다시 다듬었다`);
    }
    return;
  }
  // 손버릇으로 세운 권법을 생 중간에 알아보는 사람(원장 L-I116). 세운 지 몇 해 뒤, 한 생에 한 번
  if (f.brawlArt && !['asked', 'kept'].includes(f.brawlArt) && !f.brawlSeen && P.year - (f.forgeY || P.year) >= 3 && P.age <= 60 && P.R() < 0.3 && P.arts.some(x => x.def.forged === 'brawl')) {
    f.brawlSeen = P.year; const nm = f.brawlArt;
    const text = `장터 끝에서 술 취한 짐꾼 둘을 떼어 놓다가 주먹을 몇 번 썼다. 구경꾼 사이에서 늙은 권사 하나가 나를 불러 세웠다.\n"방금 그 팔꿈치, 누구한테 배웠나? 내가 이 바닥에서 사십 년을 굴렀는데 그런 순서는 처음 보네."`;
    const opts = [['"혼자 세운 것입니다."', '이름이 조금 난다'], ['웃고 대답하지 않는다', '']];
    const c = LIFE.AUTO.delegated(P) ? (P.R() < 0.5 ? 0 : 1) : yield { ask: '내 주먹을 알아본 사람', text, options: opts };
    i.say(P, text, 'art'); if (!P.auto) i.say(P, `▸ ${opts[c][0]}`, 'pick');
    if (c === 0) { i.addFame(P, 15); i.say(P, `노인이 눈을 크게 떴다. "혼자? 이름도 붙였나?" 「${nm}」이라고 하자 노인이 웃음을 터뜨렸다. "막싸움에 이름이라니. 그래도 잘 붙였네." 이튿날 노인이 제자 둘을 데려와 한 번만 다시 보여 달라고 했다. 그 뒤로 그 장터에서는 내 주먹을 「${nm}」이라 불렀다.`, 'ok'); }
    else i.say(P, '노인이 고개를 갸웃하다 말했다. "가르쳐 줄 생각이 없으면 아무 데서나 쓰지 말게. 아는 눈에는 다 보이네. 순서가 보이면 깨는 법도 보이거든." 그 말이 오래 귀에 남았다.', 'muted');
    return;
  }
  // 손버릇이 무학이 된다
  if (f.brawlArt || (f.brawlN || 0) < BRAWL_N || P.age > 35 || P.arts.some(x => !x.lock && i.gIdx(x.def.g) >= 1 && (x.def.roles || [x.def.role]).includes('공격'))) return;
  f.forgeY = P.year; f.brawlArt = 'asked';
  const kid = (f.brawlKid || 0) >= 2;
  const own = P.arts.find(x => !x.lock && (x.def.roles || [x.def.role]).includes('공격'));
  const text = `${kid ? '어릴 적 골목에서부터 주먹을 섞어 왔다.' : own ? '싸움판에서는 배운 초식보다 몸이 먼저 나가곤 했다.' : '배운 무공 없이 몸으로만 여러 번 싸워 왔다.'} 누가 가르친 것도 아닌데 손에 버릇이 붙었다. 상대가 크게 휘두르면 안으로 파고들고, 붙잡히면 팔꿈치부터 낸다. ${own ? `「${own.def.n}」의 초식보다 그 버릇이 먼저 나갈 때가 많다.` : '이름 없는 주먹이지만 싸움에서 지는 일이 줄었다.'}`;
  const opts = [['손버릇을 초식으로 정리한다', '내 주먹이 하나의 무공이 될 것 같다', 'fore'], [own ? '배운 무공에 녹인다' : '몸에 남겨 둔다', own ? `「${own.def.n}」이 내 손에 더 붙을 것 같다` : '이름은 없어도 싸움 감각은 남을 것 같다', 'fore']];
  const c = LIFE.AUTO.delegated(P) ? 0 : yield { ask: '손에 붙은 버릇', text, options: opts };
  i.say(P, text, 'art'); if (!P.auto) i.say(P, `▸ ${opts[c][0]}`, 'pick');
  if (c === 0) {
    const hi = (P.real || 0) >= 400 && (P.apt.오성 ?? 50) >= 60 ? 1 : 0;
    const nm = i.pk(P, ['야권', '난전권', '들개권', '막손권']);
    const def = { n: nm, k: '권', g: i.GRADES[hi], f: 'own', o: 'own', yy: null, my: [P.R() < 0.5 ? '쾌' : '중'], gr: ['근력', '반응', '강골'], cost: '낮음', tech: TECHG[hi], max: 10, role: '공격', nx: null, forged: 'brawl', inv: { acts: [(P.tried || {}).여럿 >= 2 ? 'quake' : (P.tried || {}).속임 >= 2 ? 'startle' : 'bear', ...(hi ? ['chain'] : [])], flaw: 'hollow' } }; // 싸움에서 겪은 것이 그 무공의 조각이 된다(engine/cultivation/invent.js)
    f.brawlArt = nm;
    i.say(P, `몇 달 동안 밤마다 혼자 주먹을 내지르며 버릇 하나하나에 순서를 붙였다. 파고들기, 팔꿈치, 어깨로 밀기. 남들이 보면 막싸움이었지만 내게는 초식이었다.`, 'big');
    const na = i.learn(P, def, '싸움에서 붙은 손버릇을 정리해 스스로 세웠다');
    if (na) na.sung = i.artMax(def) * 0.35;
    P.created = (P.created || []).concat(nm); i.addAch(P, '무공 창안');
    P.events.push(`${P.age}세에 싸움에서 붙은 손버릇을 「${nm}」${ps(nm, '으로')} 정리했다`);
  } else {
    f.brawlArt = 'kept';
    if (own) { const cap = i.sungCap(P, own) / 12 * i.artMax(own.def); own.sung = Math.min(cap, own.sung + i.artMax(own.def) / 12); i.say(P, `버릇을 버리지 않고 「${own.def.n}」의 초식 사이에 끼워 넣었다. 배운 초식이 비로소 내 몸처럼 나갔다.`, 'ok'); }
    else { P.real = Math.min(1000, (P.real || 0) + 40); i.say(P, '이름은 붙이지 않았다. 버릇은 그대로 몸에 남아 싸울 때마다 먼저 나갔다.', 'muted'); }
  }
};

// 사문의 몰아주기: 재능은 모자라도 핏줄이 장로 회의를 이긴다
function* heirGift(P) {
  const i = I(), f = i.facDef(P.member.fid), o = P.origin || {};
  const clan = f.lad === 'clan', hall = clan ? '가문 어른들의 회의' : '장로 회의', peer = clan ? '사촌' : '사형';
  const who = /손주|손녀|조부/.test(o.n || '') ? '할아버지' : /가주|소가주|문주|장문인|교주/.test(o.n || '') ? '아버지' : '집안 어른';
  const own = new Set(P.arts.map(a => a.def.n)), def = sgPool(P, f.id, ['심법', '검', '도', '장', '권', '봉', '창']).find(d => !own.has(d.n));
  if (!def) return;
  P.flags.sgGift = 'pending';
  const g = gWord(def.g);
  i.say(P, `${f.n}의 ${hall}가 사흘째 이어졌다. 연무장에서는 ${who}${ps(who, '이가')} ${g} 「${def.n}」의 비급을 내게 내리려 한다는 말이 돌았다.`, 'path');
  i.say(P, `"그 아이 근골로 ${g}을 익히면 비급만 썩힙니다." 회의실 문틈으로 새어 나온 목소리였다. ${who}의 목소리가 그 위를 덮었다. "썩히든 말든 내 피붙이다. 영약으로 맥을 넓히면 된다."`, 'act');
  const ch = yield { ask: '몰아주기', text: `그날 밤 ${who}${ps(who, '이가')} 나를 불렀다. 탁자 위에 낡은 비급 한 권과 옥함 셋이 놓여 있었다. "${peer}들이 뭐라 하든 듣지 마라. 이건 네 것이다."`, options: [['받는다', `${peer}들의 눈총은 감수해야 할 것 같다`], ['사양한다', '이름은 지키겠지만 다시 오지 않을 기회 같다']] };
  if (ch === 1) {
    P.flags.sgGift = 'declined';
    i.say(P, `▸ 사양한다`, 'pick');
    i.say(P, `"제 손으로 오르겠습니다." ${who}${ps(who, '은는')} 한참 말이 없다가 비급을 거두었다. 이튿날부터 ${peer}들이 내 이름을 조금 다르게 불렀다.`, 'ok');
    i.addFame(P, 80); P.align = Math.min(100, P.align + 3);
    return;
  }
  i.say(P, `▸ 받는다`, 'pick');
  P.flags.sgGift = 'heir';
  i.say(P, `옥함 셋을 하나씩 비웠다. 사흘 밤을 열에 들떠 앓았고, 깨어났을 때 막혔던 맥 몇 곳이 뚫려 있었다.`, 'muted');
  P.qi = Math.min(P.capa || P.qi + 99, P.qi + REQQI[Math.min(8, P.realm + 1)] * 0.6);
  i.learn(P, def, `${who}의 고집으로 전수받았다`);
  P.events.push(`${P.age}세에 ${who}의 고집으로 ${g} 「${def.n}」${ps(def.n, '을를')} 받았다`);
  const rv = i.makeNpc(P, peer, [0, 1], { sex: 'm' }); rv.org = f.n; rv.fid = f.id;
  i.say(P, `연무장 공기가 달라졌다. ${rv.name} ${peer}${ps(peer, '이가')} 내 앞을 지나며 들으라는 듯 말했다. "좋겠다. 우리는 십 년을 굴러도 구경도 못 하는 걸 핏줄 하나로 받으니."`, 'ng');
  i.meet(P, rv, '맞수');
}

// 늙은 스승의 전수: 평생의 무공과, 원하면 남은 공력까지
function* masterGift(P) {
  const i = I(), t = P.teacher;
  const fid = t.fid || (P.member && P.member.fid);
  const own = new Set(P.arts.map(a => a.def.n)), def = sgPool(P, fid, ['심법', '검', '도', '장', '권']).find(d => !own.has(d.n));
  if (!def) { P.flags.sgGift = 'none'; return; }
  P.flags.sgGift = 'master';
  const g = gWord(def.g), up = i.REALMS[Math.min(8, P.realm + 1)];
  i.say(P, `요즘 사부 ${t.name}의 기침이 잦다. 손수건에 묻은 것을 서둘러 감추는 것을 두 번 보았다.`, 'muted');
  i.say(P, `그믐날 밤, 사부가 나를 처소로 불렀다. "네 자질로는 평생을 굴러도 ${up}${ps(up, '이가')} 고작일 게다. 탓하는 게 아니다. 너는 내 제자 가운데 가장 성실했다."`, 'act');
  const ch = yield { ask: '전수', text: `사부가 품에서 비급 한 권을 꺼냈다. 「${def.n}」. "${g}이다. 네 그릇에 다 담기지는 않겠지. 반만 담아도 남들 한평생 공부보다 낫다. 그리고 남은 공력을 네 단전에 밀어 넣어 주마."`, who: t, options: [['무릎을 꿇고 받는다', '사부의 공력이 줄어들 것 같다'], ['공력만은 사양한다', '비급만 받고 사부의 몸을 지킨다']] };
  i.learn(P, def, `사부 ${t.name}에게 평생의 무공으로 전수받았다`);
  P.events.push(`${P.age}세에 사부 ${t.name}에게 ${g} 「${def.n}」${ps(def.n, '을를')} 전수받았다`);
  if (ch === 1) {
    i.say(P, `▸ 공력만은 사양한다`, 'pick');
    t.bond = (t.bond || 0) + 10;
    i.say(P, `"고집도 나를 닮았구나." 사부가 웃다가 다시 기침을 했다.`, 'bond');
    return;
  }
  i.say(P, `▸ 무릎을 꿇고 받는다`, 'pick');
  P.qi = Math.min(P.capa || P.qi + 99, P.qi + REQQI[Math.min(8, P.realm + 1)] * 0.8);
  t.realm = Math.max(1, t.realm - 1); t.bond = (t.bond || 0) + 20;
  i.say(P, `사부의 손바닥이 등에 닿자 뜨거운 기운이 쏟아져 들어왔다. 날이 밝을 무렵 사부의 머리가 하얗게 세어 있었다. "됐다. 이제 나는 그냥 늙은이다."`, 'big');
}

// 장로의 손자: 기초 시험에 두 번 떨어진 사람이 할아버지 덕에 신공을 받고, 내 자리를 넘본다
function* elderGrandson(P) {
  const i = I(), f = i.facDef(P.member.fid);
  P.flags.sgRival = P.year;
  const def = i.pk(P, sgPool(P, f.id, ['검', '도', '장', '권', '봉', '창', '심법']));
  if (!def) return;
  const g = gWord(def.g);
  const elder = i.makeNpc(P, '장로', [0, 0], { band: [4, 6], sex: 'm' }); elder.org = f.n; elder.fid = f.id;
  // 한 경지 아래에서 덤빈다. 경지가 담지 못하는 성까지 영약으로 억지로 열었다(같은 경지면 한 성만 더)
  const r = Math.max(2, P.realm - 1), gg = def.g === '신공' ? 5 : 4;
  const rv = i.makeNpc(P, '장로의 손자', [0, 0], { band: [r, r], surname: elder.surname, sex: 'm' });
  Object.assign(rv, { org: f.n, fid: f.id, g: gg, sung: 3, qiK: 1.6 + P.R() * 0.3, real: 120 + Math.floor(P.R() * 100), stage: 0, edge: [{ k: '신공', art: def.n, g: def.g, half: true, heart: def.k === '심법' }], elder: elder.name, sty: null });
  // 영약으로 억지로 연 맥이 어디까지 닿았나: 성을 맞춰 무위가 내 무위의 일곱~열 할 남짓이 되게(경지가 아래인데도 붙어 볼 만한 상대)
  { const goal = i.wuwei(P) * (0.7 + 0.35 * P.R()); let lo = 1, hi = 12; for (let k = 0; k < 12; k++) { const mid = (lo + hi) / 2; rv.sung = mid; if (i.npcWuwei(rv) < goal) lo = mid; else hi = mid; } rv.sung = Math.round(lo * 2) / 2; rv.edge[0].half = rv.sung <= 7; }
  i.say(P, `${f.n}에 소문이 돌았다. ${elder.name} 장로가 손자 ${rv.name}에게 ${g} 「${def.n}」${ps(def.n, '을를')} 내렸다고. ${rv.name}${ps(rv.name, '은는')} 기초 시험에 두 번 떨어진 사람이었다.`, 'path');
  i.say(P, `영약 상자가 장로 처소로 줄지어 들어갔다. 곁의 사형 하나가 침을 뱉었다. "저 약값이면 외문 제자 쉰 명이 한 해를 먹는다."`, 'muted');
  i.say(P, `몇 달 뒤, 사문 대표로 나갈 비무 자리 하나에 당주가 내 이름을 올렸다. 다음 날 명단에는 ${rv.name}의 이름이 나란히 적혀 있었다. "자리는 하나다. 겨뤄서 가리지." ${rv.name}${ps(rv.name, '이가')} 턱을 들었다. "너 따위와 겨루는 것만으로도 할아버님 체면이 깎이지만."`, 'act');
  const per = i.perceive(P, rv);
  const ch = yield { ask: '대표 선발', text: `${LIFE.foeLine(per)} ${i.guessOdds(P, rv, per)}. 구경꾼들 틈에 ${elder.name} 장로가 팔짱을 끼고 서 있다.`, who: rv, options: [['겨룬다', '장로의 눈 밖에 날 것 같다'], ['자리를 내준다', '다투지 않으면 장로와 척지지는 않을 것 같다']] };
  if (ch === 1) {
    i.say(P, `▸ 자리를 내준다`, 'pick');
    i.say(P, `명단에서 내 이름을 지웠다. ${rv.name}${ps(rv.name, '이가')} 코웃음을 쳤다. "주제를 아는군." 당주가 말없이 내 어깨를 두드렸다.`, 'muted');
    i.meet(P, rv, '맞수');
    return;
  }
  i.say(P, `▸ 겨룬다`, 'pick');
  const res = yield* i.fight(P, rv, { spar: true, title: '대표 선발 비무', mustAsk: true });
  if (!P.alive) return;
  i.meet(P, rv, '맞수');
  if (res && res.win) {
    i.say(P, `"이럴 리가 없다… 할아버님이 ${g}이면 된다고…" ${rv.name}${ps(rv.name, '이가')} 바닥을 짚은 채 중얼거렸다. 구경하던 ${elder.name} 장로의 얼굴이 굳었다.`, 'ok');
    i.addFame(P, 150); P.merit = (P.merit || 0) + 10;
    P.events.push(`${P.age}세에 신공을 받은 장로의 손자 ${rv.name}${ps(rv.name, '을를')} 비무에서 꺾었다`);
  } else {
    i.say(P, `${rv.name}${ps(rv.name, '이가')} 칼을 거두며 내 귀에 대고 속삭였다. "재능? 그런 건 할아버님이 사 주시면 돼."`, 'ng');
    P.events.push(`${P.age}세에 신공을 받은 장로의 손자 ${rv.name}에게 비무에서 졌다`);
  }
}
})(typeof window !== 'undefined' ? window : globalThis);
