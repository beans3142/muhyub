// 세력의 살림과 한 해(2026-12-09). LIFE.FR
// 사용자(현경·생사경으로 제 세력의 수장): "세력 운영이 여전히 운영 같지 않다." 짚은 것과 여기서 하는 일:
//  1. 운영이 보이지 않는다 → 해마다 「○○의 한 해」 보고(직속·하위 세력·맹약·영역·곳간·사기·자리·올해 있었던 일). 화면 탭에도 같은 것(FR.view).
//  2. 머릿수가 크든 작든 10~20명씩 걸어 들어온다 → 들고 나는 사람을 갈래별로 센다(입문·영입·투항·합병 / 떠남·죽음).
//     들어오는 수는 세력의 크기·이름값·영역·곳간·사기·문을 지키는 사람의 솜씨로 정한다(FR.growth, FR.intake).
//     큰 문파는 봄마다 입문 시험을 한꺼번에 치른다. 시험은 자리에 앉힌 사람이 맡고 나는 결과만 듣는다.
//     다른 무리를 거두는 일은 까닭이 있는 사건이다: 투항(내 영역에 눌린 무리), 합병(수장이 죽은 맹우), 비호 요청(더 큰 쪽에 쫓기는 무리).
//     사파는 은자와 칼로 무리를 사고 꺾어 거두고, 마도(교단)는 향주 자리를 주어 분타로 삼는다.
//  4. 정·사·마와 은원을 가리지 않고 받는다 → 들이는 순간(BD.take) 진영·원한을 따져 반발·이탈·조건이 붙는다(FR.vet). 들이기 전에 귀띔(FR.vetHint).
//  5. 세력을 쥐고 있으면 저절로 지나가는 일 → 다툼·작은 습격·교역·죽음·이탈은 자리에 앉힌 사람이 처리하고 한 줄로 알린다.
//     사람을 얻을 기회(밀서 영입·떠돌이 고수의 의탁)와 제자 가운데 난 천재(편애·경쟁·후계·빼앗김)는 묻는다.
//  7. 거침없이 커지면 견제가 온다 → 이웃의 맹약, 무림맹·관부의 요구, 습격(FR.press).
//  8. 무림맹이 높은 경지를 꼽준다 → 맹은 경지와 이름을 보고 예우하거나 경계하거나 끌어들이려 한다(leagueVisit).
//  9. 마공을 익혀도 아무 일이 없다 → 정파 세력의 수장이 마공을 쓰면 소문이 돌고, 자리의 사람·맹우가 돌아서고, 문도가 떠난다.
(function () {
const LIFE = (typeof window !== 'undefined' ? window : globalThis).LIFE; if (!LIFE) return;
const G = typeof window !== 'undefined' ? window : globalThis;
const FR = LIFE.FR = { stats: { auto: 0, ask: 0, vet: {}, absorb: {}, press: {}, league: {}, ma: 0, prodigy: {} } };
const I = () => LIFE._in;
const pk = (P, a) => a[Math.floor(P.R() * a.length)];
const J = (w, p) => I().J(w, p);
const say = (P, s, k) => I().say(P, s, k || 'act', P.month);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const cnt = (o, k) => { o[k] = (o[k] || 0) + 1; };
const money = v => I().money(v);
const ok = (P, k, dc, b) => I().check(P, k, dc, b || 0).ok;
const alive = n => n && n.alive !== false && !n.gone && !n.captive;

// ---------- 장부: 올해 들고 난 사람과 있었던 일 ----------
function yr(P) { const f = P.force; if (!f.yr || f.yr.y !== P.year) f.yr = { y: P.year, inn: {}, out: {}, ev: [], men0: f.men, tr0: f.treasury || 0 }; return f.yr; }
FR.note = function (P, line, inn, out) {
  if (!P.force) return; const y = yr(P);
  if (line) y.ev.push(line);
  for (const [k, v] of Object.entries(inn || {})) if (v) y.inn[k] = (y.inn[k] || 0) + v;
  for (const [k, v] of Object.entries(out || {})) if (v) y.out[k] = (y.out[k] || 0) + v;
};
const mood = (P, d) => { const f = P.force; f.mood = clamp((f.mood ?? 60) + d, 0, 100); };
const moodWord = m => m >= 80 ? '드높다' : m >= 62 ? '좋다' : m >= 45 ? '그저 그렇다' : m >= 28 ? '가라앉았다' : '흉흉하다';
FR.moodWord = moodWord;
function addMen(P, n, k) { if (n <= 0) return 0; P.force.men += n; FR.note(P, null, { [k]: n }); return n; }
function subMen(P, n, k) { const f = P.force; n = Math.max(0, Math.min(n, f.men - 3)); if (!n) return 0; f.men -= n; FR.note(P, null, null, { [k]: n }); return n; }

// 세력의 진영: 교단은 마도, 산채나 성향이 검으면 사파, 상단은 중립, 그 밖은 정파. 수장의 마공이 드러났으면 정파 세력도 그렇게 보인다
function side(P) { const f = P.force, k = f.kind; return k === '교단' ? '마' : k === '산채' || P.align < -20 ? '사' : k === '상단' ? '중' : '정'; }
FR.side = side;
const fs = P => Math.max(I().stageOf(P.fame), Math.floor(I().stageOf(P.infamy) * 0.8));
// 자리에 앉힌 사람(이름으로 일을 맡긴다). 없으면 이름 없는 문도
function postHolder(P, re) {
  const f = P.force, l = (f.posts || []).map(x => ({ x, b: P.bonds.find(y => y.id === x.id) })).filter(o => alive(o.b));
  const o = (re ? l.find(o => re.test(o.x.post)) : null) || l[0];
  return o ? { name: o.b.name, post: o.x.post, n: o.b } : null;
}
const holderText = h => h ? `${h.post} ${h.name}` : '나이 든 문도 하나';
const liveV = P => ((P.force && P.force.vassals) || []).filter(v => !v.left && v.lead && v.lead.alive !== false);
const lands = P => (LIFE.BD ? LIFE.BD.count(P) : 0);

// ---------- 2. 들어오는 사람: 크기·이름·영역·곳간·사기 ----------
// 끌어당기는 힘(1 안팎): 이름값이 가장 크고, 영역·하위 세력·넉넉한 곳간·사기가 보탠다. 마공이 드러난 정파 세력은 사람이 덜 온다
function pull(P) {
  const f = P.force, tr = f.treasury || 0;
  let a = 0.6 + fs(P) * 0.35 + Math.min(0.6, lands(P) * 0.12) + Math.min(0.5, liveV(P).length * 0.12) + (tr >= f.men * 3 ? 0.25 : tr <= 0 ? -0.35 : 0) + ((f.mood ?? 60) - 60) / 60 + (P.realm >= 6 ? 0.3 : 0);
  if (f.maKnown && side(P) !== '마') a -= 0.4;
  if (P.flags.gongjeok) a -= 0.3;
  if (LIFE.SECTS) a *= LIFE.SECTS.pull(P); // 가르칠 사람 수와 내 몸(v2/engine/world/house.js)
  return clamp(a, 0.15, 3);
}
FR.pull = pull;
// 한 번 문을 열 때 들어오는 수. drive=제 손으로 모집에 나섬(행동)
FR.intake = function (P, drive) {
  const f = P.force, room = clamp(1 - f.men / Math.max(10, f.cap || 50), 0, 1);
  const base = (2 + f.men * 0.05) * pull(P) * (drive ? 1.2 : 1) * (0.3 + 0.7 * room);
  return Math.max(drive ? 2 : 0, Math.round(base * (0.8 + P.R() * 0.4)));
};
// 한 해: 봄 입문(문파·교단은 시험, 나머지는 찾아온 사람), 해마다 떠나고 죽는 사람. forceYear(engine/life.js)가 부른다
FR.growth = function (P) {
  const f = P.force; if (!f) return; yr(P);
  const room = 1 - f.men / Math.max(10, f.cap || 50);
  const sect = f.kind === '문파' || f.kind === '교단';
  const ex = postHolder(P, /장로|대제자|교두|총관|호법|향주|좌사|사부/);
  if (room > 0) {
    if (sect) {
      // 입문 시험: 지원자는 이름과 크기를 따라온다. 붙는 비율은 시험을 맡은 사람의 눈
      const apply = Math.round(((3 + fs(P) * 3) * pull(P) + f.men * 0.07 * Math.min(1.5, pull(P))) * (0.85 + P.R() * 0.3) * Math.min(1, room * 1.5));
      const rate = clamp(0.3 + (ex && ex.n ? (ex.n.realm || 1) * 0.04 : 0) + (f.tier || 0) * 0.02, 0.25, 0.65);
      const pass = Math.round(apply * rate);
      if (apply >= 3) { addMen(P, pass, f.kind === '교단' ? '입교' : '입문'); f.lastExam = { y: P.year, apply, pass, by: holderText(ex) }; }
    } else addMen(P, Math.round(((1 + fs(P)) * pull(P) + f.men * 0.035 * Math.min(1.5, pull(P))) * Math.min(1, room * 1.5) * (0.8 + P.R() * 0.4)), f.kind === '상단' ? '고용' : '찾아옴');
  }
  // 떠나고 죽는 사람: 사기가 낮으면 더 떠난다. 그릇보다 크면 떨어져 나간다
  const old = Math.round(f.men * 0.01 + (P.R() < f.men * 0.01 % 1 ? 1 : 0)), quit = Math.round(f.men * (0.008 + Math.max(0, 55 - (f.mood ?? 60)) / 500) + (P.R() < 0.4 ? 1 : 0));
  subMen(P, old, '늙고 병들어 죽음'); subMen(P, quit, '떠남');
  if (room < -0.3) subMen(P, Math.round(f.men * 0.08), '그릇보다 커서 떨어져 나감');
  // 사기는 천천히 60으로 돌아오고, 곳간이 비거나 그릇을 넘으면 깎인다
  mood(P, Math.round((60 - (f.mood ?? 60)) * 0.2) + ((f.treasury || 0) <= 0 ? -6 : 0) + (room < 0 ? -4 : 0) + (f.maKnown && side(P) !== '마' ? -4 : 0));
};

// ---------- 4. 들일 때의 반발: 진영과 은원 ----------
function nSide(n) { const f = n.fid != null ? I().facDef(n.fid) : null; return (f && f.t) || n.t || '중'; }
function clash(P, n) {
  if (!P.force || !n) return null;
  const me = side(P), s = nSide(n), why = [];
  let lv = 0;
  if (me === '정' && s === '마') { lv = 2; why.push('마도의 사람이다'); }
  else if (me === '마' && s === '정') { lv = 2; why.push('정파의 사람이다'); }
  else if ((me === '정' && s === '사') || (me === '사' && s === '정')) { lv = Math.max(lv, 1); why.push(s === '사' ? '사파에 몸담았던 사람이다' : '정파 물이 든 사람이다'); }
  if ((n.rels || []).some(r => r === '원수' || r === '원한')) { lv = 2; why.push('나와 원한이 있는 사람이다'); }
  if (n.fid != null && I().facDef(n.fid) && (P.rep[n.fid] || 0) <= -30) { lv = Math.max(lv, 1); why.push(`${I().J(I().facDef(n.fid).n, '과와')}의 묵은 원한이 걸린다`); }
  const foeOf = (P.force.posts || []).map(x => P.bonds.find(b => b.id === x.id)).find(b => alive(b) && b.fid != null && n.fid != null && b.fid !== n.fid && I().facDef(b.fid) && I().facDef(n.fid) && ((I().facDef(b.fid).t === '정' && I().facDef(n.fid).t === '마') || (I().facDef(b.fid).t === '마' && I().facDef(n.fid).t === '정')));
  if (foeOf) { lv = 2; why.push(`${foeOf.name}의 옛 사문과 칼을 섞던 쪽이다`); }
  if (me === '정' && n.bag === 'hunted') { lv = Math.max(lv, 1); why.push('쫓기는 몸이다'); }
  return lv ? { lv, why: why.join(', ') } : null;
}
FR.clash = clash;
FR.vetHint = function (P, n) { const c = clash(P, n); return c ? ` 다만 ${c.why}. 들이면 ${P.force.name} 안에서 ${c.lv >= 2 ? '거센 반발이 일 것이다' : '말이 나올 것이다'}.` : ''; };
FR.vet = function (P, n, how) {
  const c = clash(P, n); if (!c) return;
  const f = P.force, h = postHolder(P), who = holderText(h);
  cnt(FR.stats.vet, 'lv' + c.lv);
  if (c.lv === 1) {
    n.watch = P.year + 2; mood(P, -4); if (h && h.n) h.n.bond = (h.n.bond || 0) - 5;
    say(P, `${J(n.name, '을를')} 들이자 ${J(who, '이가')} 대전에서 고개를 저었다. "${c.why}." 조건을 걸었다. 두 해 동안 ${J(n.name, '은는')} 외당에 머물고 문도들을 거느리지 않는다.`, 'muted');
    FR.note(P, `${J(n.name, '을를')} 들인 일로 말이 났다(조건부)`);
    return;
  }
  // 거센 반발: 자리의 사람이 등을 돌리고, 문도 몇이 떠나고, 정파 맹우의 눈이 식는다
  n.watch = P.year + 3; mood(P, -10);
  if (h && h.n) h.n.bond = (h.n.bond || 0) - 15;
  const lost = subMen(P, Math.max(1, Math.round(f.men * (0.03 + P.R() * 0.04))), '반발해 떠남');
  if (side(P) === '정') for (const a of f.allies || []) { const af = I().facDef(a.fid); if (af && af.t === '정') I().repAdd(P, a.fid, -8); }
  say(P, `${J(n.name, '을를')} ${how === '굴복' ? '수하로 거두었다' : '들였다'}. ${c.why}. ${J(who, '이가')} 문을 닫고 사흘 동안 나오지 않았다.${lost ? ` 문도 ${LIFE.menWord(lost)}이 "저런 자와 한 깃발 아래 설 수 없다"며 짐을 쌌다.` : ''}`, 'ng');
  FR.note(P, `${J(n.name, '을를')} 들이자 반발이 일었다${lost ? `, ${LIFE.menWord(lost)}이 떠났다` : ''}`);
  if (h && h.n && (h.n.bond || 0) < -10 && P.R() < 0.5) {
    f.posts = (f.posts || []).filter(x => x.id !== h.n.id); h.n.title = null; h.n.rels = (h.n.rels || []).filter(r => r !== '수하'); if (!h.n.rels.length) h.n.rels.push('아는 사람');
    say(P, `${J(h.name, '은는')} 끝내 ${h.post} 자리를 내려놓고 산문을 떠났다.`, 'ng'); FR.note(P, `${h.post} ${J(h.name, '이가')} 떠났다`);
  }
};

// ---------- 2. 다른 무리를 거두는 일: 까닭이 있다 ----------
function* absorbEvent(P) {
  const i = I(), f = P.force, me = side(P), good = me === '정' || me === '중';
  if (f.men < 25 || liveV(P).length >= 5 || P.year - (f.absorbY ?? -9) < 3) return false;
  const causes = [];
  if (lands(P) >= 1 || f.men >= 80) causes.push('surrender');
  const mergeOk = a => a.k === '동맹' && i.factionAlive(P, a.fid) && ((i.facDef(a.fid) || {}).prestige || 1) <= 1 && (i.facDef(a.fid) || {}).cat !== '연합'; // 무림맹·사도련 같은 연합은 합칠 맹우가 아니다(원장 L-A420)
  if ((f.allies || []).some(mergeOk)) causes.push('merge');
  causes.push('shelter');
  const cause = pk(P, causes); f.absorbY = P.year; cnt(FR.stats.absorb, cause);
  const nm0 = pk(P, good ? ['송학', '청하', '운림', '석천', '남악', '취죽'] : ['흑풍', '적호', '청랑', '혈랑', '철우', '야묘']) + pk(P, good ? ['무관', '검관', '문'] : ['채', '방', '패']);
  const men = Math.max(6, Math.round(f.men * (0.08 + P.R() * 0.12)));
  const gangSide = cause === 'surrender' ? (good ? '사' : '사') : good ? '정' : '사';
  const L = i.makeNpc(P, `${nm0}의 ${/채|방|패/.test(nm0) ? '두목' : '문주'}`, [-2, -1], { martial: true }); L.org = nm0; L.t = gangSide;
  let text, lead;
  if (cause === 'surrender') { lead = '투항'; text = `${J(nm0, '이가')} 사람을 보내왔다. ${f.name}의 영역이 넓어지자 길목마다 막혀 굶게 되었다고 한다. ${J(L.name, '이가')} 무리 ${LIFE.menWord(men)}을 이끌고 산 아래에 와서 칼을 내려놓고 기다린다.`; }
  else if (cause === 'merge') { const a = pk(P, f.allies.filter(mergeOk)); lead = '합병'; text = `맹우 ${a.n}의 수장이 병으로 죽었다. 뒤를 이을 사람이 없어 남은 이들이 ${f.name}에 합치기를 청한다. 무리 ${LIFE.menWord(men)}, 앞장선 이는 ${L.name}. "선대의 뜻을 이을 깃발은 ${f.name}뿐이오."`; L.t = nSide({ fid: a.fid }); }
  else { const big = pk(P, i.nearFactions(P, x => (x.prestige || 0) >= 2 && x.t !== '관', 400).concat([{ n: '이웃 고을의 큰 방회' }])); lead = '비호'; text = `${J(nm0, '이가')} 비호를 청한다. ${big.n}에 땅을 빼앗기고 쫓기는 중이다. ${J(L.name, '이가')} 무리 ${LIFE.menWord(men)}을 데리고 왔다. 받아 주면 ${big.n}의 눈 밖에 날 것이다.`; L.chaser = big.n; }
  const warn = FR.vetHint(P, L);
  const opts = [
    { t: me === '마' ? '향주 자리를 주고 분타로 삼는다' : '하위 세력으로 거둔다', h: `${nm0}의 이름은 남고 내 깃발 아래 선다`, k: 'vassal' },
    { t: '무리를 풀어 직속으로 받는다', h: `원하는 사람만 받는다. 절반 남짓`, k: 'direct' },
  ];
  if (!good && cause !== 'merge') opts.push({ t: '은자로 우두머리를 사서 거둔다', h: `곳간에서 ${money(men * 8)}`, k: 'buy', need: () => (f.treasury || 0) >= men * 8 });
  opts.push({ t: '돌려보낸다', h: '', k: 'no' });
  const l = opts.filter(o => !o.need || o.need());
  const ch = LIFE.AUTO.delegated(P) ? Math.floor(P.R() * l.length) : yield { ask: `${nm0} · ${lead}`, text: text + warn, who: L, npc: L, month: P.month, options: l.map(o => [o.t, o.h]) };
  FR.stats.ask++;
  const o = l[ch] || l[0]; say(P, text, 'act'); say(P, `▸ ${o.t}`, 'pick');
  if (o.k === 'no') { say(P, `${J(L.name, '은는')} 고개를 숙이고 돌아갔다.`, 'muted'); FR.note(P, `${nm0}의 ${lead}를 물리쳤다`); return true; }
  if (o.k === 'buy') f.treasury -= men * 8;
  if (o.k === 'direct') { const n = Math.round(men * (0.4 + P.R() * 0.25)); addMen(P, n, lead); i.meet(P, L, '수하'); if (LIFE.BD) LIFE.BD.take(P, L, lead); say(P, `${nm0}의 현판을 내렸다. ${LIFE.menWord(n)}이 ${f.name}의 문도가 되었고 나머지는 흩어졌다.`, 'ok'); FR.note(P, `${nm0}의 ${lead}: ${LIFE.menWord(n)}을 직속으로 받았다`); }
  else { const v = LIFE.BD ? LIFE.BD.addVassal(P, /채|방|패/.test(nm0) ? '무리' : '문하', null, L, nm0) : null; if (v) { v.men = men; v.how = lead; } say(P, `${J(nm0, '이가')} ${f.name}의 ${me === '마' ? '분타' : '하위 세력'}가 되었다. ${J(L.name, '이가')} ${me === '마' ? '향주' : '수장'}로 남는다.`, 'ok'); FR.note(P, `${J(nm0, '이가')} ${lead}해 하위 세력이 되었다(${LIFE.menWord(men)})`); }
  if (cause === 'shelter') f.press = (f.press || 0) + 3;
  i.addFame(P, 100 + men * 5, me === '사' || me === '마' ? 'infamy' : 'fame');
  return true;
}

// ---------- 5. 저절로 지나가는 일: 자리의 사람이 맡는다 ----------
const AUTO = [
  { k: 'dispute', w: P => 1 + P.force.men / 150, go: P => { const h = postHolder(P, /총관|장로|군사|오른팔|향주/), a = pk(P, ['외당과 내당이 연무장 쓰는 날을 두고', '두 조가 나루의 몫을 두고', '고참과 새로 든 이들이 숙소를 두고', '약방 셈을 두고 두 장부 담당이']), r = P.R(); mood(P, r < 0.6 ? 1 : -2); return `${a} 다퉜다. ${J(holderText(h), '이가')} ${r < 0.6 ? '양쪽을 불러 셈을 갈라 주었다' : '판결을 냈지만 한쪽이 끝내 불만이다'}.`; } },
  { k: 'raid', w: P => 1 + lands(P) * 0.4, go: P => { const f = P.force, h = postHolder(P, /호위|두목|당주|조장|교두|호법/), foe = pk(P, ['떠돌이 산적 몇', '이웃 고을 왈패들', '굶주린 패잔병 무리', '흑도 졸개 열댓']); const lost = LIFE.EST && LIFE.EST.guard(P) >= 2 ? 0 : f.men >= 60 ? (P.R() < 0.3 ? 1 : 0) : (P.R() < 0.5 ? 1 + Math.floor(P.R() * 2) : 0); subMen(P, lost, '싸우다 죽음'); I().addFame(P, 20 + (f.tier || 0) * 20); return `${foe}${J(foe, '이가').slice(-1)} 영역 끝 마을을 넘봤다. ${J(holderText(h), '이가')} 문도들을 이끌고 나가 쫓아 보냈다${lost ? `(우리 쪽 ${LIFE.menWord(lost)}이 죽었다)` : ''}.`; } },
  { k: 'trade', w: P => P.force.kind === '상단' ? 3 : 1 + ((P.force.biz || []).length) * 0.3, go: P => { const f = P.force, g = Math.round((10 + f.men * 0.6) * (0.6 + P.R() * 0.8)); f.treasury = (f.treasury || 0) + g; const h = postHolder(P, /총관|행수|분점장|장부|대행수/); return `${J(holderText(h), '이가')} ${pk(P, ['소금 몇 수레를', '약재를', '비단을', '철을'])} 이웃 성에 넘겨 곳간에 ${money(g)}을 더했다.`; } },
  { k: 'death', w: P => P.force.men >= 40 ? 0.8 : 0.2, go: P => { subMen(P, 1, '늙고 병들어 죽음'); mood(P, -1); return `개파 때부터 함께한 ${pk(P, ['늙은 문도', '부엌을 맡던 노인', '첫해에 들어온 고참', '대장간을 맡던 이'])} 하나가 숨을 거두었다. 문도들이 사흘 상을 치렀다.`; } },
  { k: 'defect', w: P => ((P.force.mood ?? 60) < 45 ? 3 : 0.4), go: P => { const f = P.force, n = subMen(P, Math.max(1, Math.round(f.men * (0.02 + P.R() * 0.04))), '다른 세력으로 옮김'); mood(P, -2); const to = pk(P, I().nearFactions(P, x => (x.prestige || 0) >= 1 && x.t !== '관', 400).concat([{ n: '이웃 세력' }])); return `${LIFE.menWord(n)}이 ${J(to.n, '으로')} 옮겨 갔다. ${(f.mood ?? 60) < 45 ? '사기가 꺾인 탓이다.' : '더 높은 녹봉을 쳐준다는 말에 넘어갔다.'}`; } },
  { k: 'tax', w: P => P.force.men >= 100 ? 1 : 0, go: P => { const f = P.force, g = Math.round(f.men * 0.5); f.treasury = Math.max(0, (f.treasury || 0) - g); const h = postHolder(P, /총관|장부|군사/); return `관아에서 세리가 왔다. ${J(holderText(h), '이가')} ${money(g)}을 쥐여 보내 일을 조용히 덮었다.`; } },
  { k: 'collect', w: P => side(P) === '사' ? 1.5 : 0, go: P => { const f = P.force, g = Math.round(15 + f.men * 0.4); f.treasury = (f.treasury || 0) + g; mood(P, 1); return `장터 보호비가 걷혔다. ${money(g)}. 버티던 가게 하나는 밤사이 간판이 부서졌다.`; } },
  { k: 'rite', w: P => side(P) === '마' ? 1.5 : 0, go: P => { mood(P, 3); addMen(P, Math.round(2 + P.force.men * 0.01), '입교'); return '보름 제례에 교도들이 모였다. 향주들이 새로 끌어온 신도들이 피로 맹세를 올렸다.'; } },
  { k: 'drill', w: () => 0.8, go: P => { const f = P.force; if (P.R() < 0.25) f.avg = Math.min(P.realm, (f.avg || 1) + 0.1); const h = postHolder(P, /교두|대제자|사부|당주|조장|호법/); return `${J(holderText(h), '이가')} 겨우내 문도들을 조련했다.${P.R() < 0.3 ? ' 이류에 오른 이가 몇 나왔다.' : ''}`; } },
];
function autoYear(P) {
  const f = P.force, n = 1 + (f.men >= 60 ? 1 : 0) + (f.men >= 300 ? 1 : 0), used = new Set();
  for (let t = 0; t < n; t++) {
    const l = AUTO.filter(a => !used.has(a.k) && a.w(P) > 0); if (!l.length) break;
    const a = I().wpick(P, l, x => x.w(P)); used.add(a.k);
    const line = a.go(P); FR.note(P, line); FR.stats.auto++;
  }
}

// ---------- 5. 사람을 얻을 기회 ----------
function* talentEvent(P) {
  const i = I(), f = P.force; if (P.year - (f.talY ?? -9) < 2 || P.R() > 0.45) return false;
  f.talY = P.year;
  const secret = P.R() < 0.55, rival = secret ? pk(P, i.nearFactions(P, x => (x.prestige || 0) >= 1 && x.t !== '관', 500)) : null;
  const top = Math.max(2, Math.min(5, P.realm - 1));
  const n = i.makeNpc(P, rival ? `${rival.n}의 당주` : pk(P, ['떠돌이 검객', '이름난 고수', '은거하던 노고수']), [-2, -1], { band: [Math.max(2, top - 1), top], martial: true });
  if (rival) { n.org = rival.n; n.fid = rival.id; n.t = rival.t; }
  i.fleshOut(P, n);
  const warn = FR.vetHint(P, n);
  const text = rival ? `밤중에 밀서 한 통이 들어왔다. ${rival.n}의 ${J(n.name, '이가')} 보낸 것이다. 「주인이 공을 가로채고 사람을 버립니다. ${f.name}에서 받아 주신다면 수하 몇과 함께 넘어가겠습니다.」` : `${J(n.name, '이가')} ${f.name}의 산문을 두드렸다. 강호를 떠돈 지 스무 해, 이제 몸을 의탁할 곳을 찾는다고 한다. "밥값은 칼로 하겠소."`;
  const ch = LIFE.AUTO.delegated(P) ? (P.R() < 0.6 ? 0 : 1) : yield { ask: rival ? '밀서' : '찾아온 고수', text: text + warn, who: n, npc: n, month: P.month, options: [[rival ? '받아들인다' : '객경으로 맞는다', rival ? `${J(rival.n, '과와')} 사이가 틀어진다` : '식객의 녹봉이 든다'], ['정중히 돌려보낸다', '']].concat(rival ? [[`${rival.n}에 알린다`, '그쪽 평판이 오른다']] : []) };
  FR.stats.ask++;
  say(P, text, 'act'); say(P, `▸ ${[rival ? '받아들인다' : '객경으로 맞는다', '정중히 돌려보낸다', `${rival && rival.n}에 알린다`][ch]}`, 'pick');
  if (ch === 0) {
    i.meet(P, n, rival ? '수하' : '식객'); n.bond = Math.max(n.bond || 0, 20); if (LIFE.BD) LIFE.BD.take(P, n, rival ? '영입' : '의탁');
    if (rival) { i.repAdd(P, rival.id, -20); f.press = (f.press || 0) + 1; addMen(P, 2 + Math.floor(P.R() * 4), '영입'); }
    say(P, `${J(n.name, '이가')} ${f.name}에 들었다.`, 'ok'); FR.note(P, `${n.name}(${i.REALMS[n.realm]})이 ${rival ? `${J(rival.n, '을를')} 등지고` : '찾아와'} 들었다`);
  } else if (ch === 2 && rival) { i.repAdd(P, rival.id, 15); say(P, `밀서를 그대로 ${rival.n}에 보냈다. 그쪽에서 정중한 답례가 왔다. ${n.name}의 소식은 그 뒤로 끊겼다.`, 'muted'); n.alive = false; }
  else say(P, rival ? `답서는 쓰지 않았다. 밀서는 화로에 넣었다. ${J(rival.n, '과와')} 칼을 맞댈 까닭을 굳이 만들지 않았다.` : `${J(n.name, '은는')} 말없이 돌아섰다.`, 'muted');
  return true;
}

// ---------- 제자 가운데 난 천재(2026-12-09 사용자 요청): 나타남 → 편애·경쟁·빼앗김 → 후계 ----------
function prodigyNpc(P) { const f = P.force, d = f.prodigy; return d && P.bonds.find(b => b.id === d.id); }
function* prodigyEvent(P) {
  const i = I(), f = P.force; if (!(f.kind === '문파' || f.kind === '교단') || f.men < 30) return false;
  let d = f.prodigy, n = prodigyNpc(P);
  if (d && (!alive(n) || d.done)) return false;
  if (!d) {
    if (P.R() > 0.3 || P.year - f.since < 2) return false;
    n = i.makeNpc(P, '눈빛이 남다른 제자', [-9, -9]); n.realm = 1; n.age = 13 + Math.floor(P.R() * 5); i.fleshOut(P, n); n.tal = 1.6; n.org = f.name;
    const ex = holderText(postHolder(P, /장로|대제자|교두|사부|호법/));
    f.prodigy = d = { id: null, y: P.year, step: 0 };
    const text = `${J(ex, '이가')} 올봄 입문한 아이 하나를 데려왔다. ${J(n.name, '이가')} 기초 권법을 석 달 만에 다 떼고, 사형들의 초식을 한 번 보고 따라 한다고 한다. "백 년에 하나 날까 말까 한 재목입니다."`;
    const ch = LIFE.AUTO.delegated(P) ? Math.floor(P.R() * 3) : yield { ask: '난 재목', text, who: n, npc: n, month: P.month, options: [['직접 제자로 삼는다', '내 손으로 기른다. 다른 제자들의 눈이 쏠린다'], ['맡은 이에게 그대로 맡긴다', '눈에 띄지 않게 자란다'], ['문도들 앞에서 시험한다', '이름이 나지만 시기도 산다']] };
    FR.stats.ask++; cnt(FR.stats.prodigy, 'appear');
    say(P, text, 'act'); say(P, `▸ ${['직접 제자로 삼는다', '맡은 이에게 그대로 맡긴다', '문도들 앞에서 시험한다'][ch]}`, 'pick');
    i.meet(P, n, ch === 0 ? '제자' : '수하'); d.id = n.id; n.bond = ch === 0 ? 40 : 15; if (ch === 0) { d.fav = true; i.relHook(P, n, '제자'); }
    if (ch === 1) say(P, `${J(n.name, '을를')} ${ex}에게 그대로 맡겼다. "재목이라는 말은 아이 귀에 들어가지 않게 하라." ${J(n.name, '은는')} 그날도 사형들 틈에서 마당을 쓸었다.`, 'muted');
    if (ch === 2) { d.shown = true; i.addFame(P, 150); say(P, `${J(n.name, '이가')} 연무장 한가운데서 삼 년 차 사형을 쓰러뜨렸다. 박수와 함께 수군거림이 일었다.`, 'ok'); }
    FR.note(P, `제자 가운데 ${n.name}이라는 재목이 났다`);
    return true;
  }
  // 자란다
  if (P.year - (d.growY ?? d.y) >= 2 && LIFE.GROW && (d.growY = P.year, LIFE.GROW.teach(P, n, 0.7))) { FR.note(P, `${J(n.name, '이가')} ${i.REALMS[n.realm]}에 올랐다`); }
  if (P.year - (d.stepY ?? d.y) < 2) return false;
  d.stepY = P.year;
  const steps = [];
  if (!d.favDone && (d.fav || d.shown)) steps.push('fav');
  if (!d.rivalDone) steps.push('rival');
  if (!d.poachDone && n.realm >= 3) steps.push('poach');
  if (!d.heirDone && (n.realm >= Math.max(3, P.realm - 2) || P.age >= 55)) steps.push('heir');
  if (!steps.length) { d.done = true; return false; }
  const s = pk(P, steps); cnt(FR.stats.prodigy, s);
  if (s === 'fav') {
    d.favDone = true;
    const text = `고참 제자들이 대전 앞에 모였다. "${n.name}만 장문 곁에서 배우고 영약도 먼저 받습니다. 저희는 십 년을 닦았습니다." ${J(n.name, '은는')} 뒤에서 입술을 깨물고 있다.`;
    const ch = LIFE.AUTO.delegated(P) ? Math.floor(P.R() * 2) : yield { ask: '편애', text, who: n, npc: n, month: P.month, options: [['모두에게 같은 몫을 준다', `${n.name}의 마음이 조금 식는다`], ['재목은 재목답게 기른다', '고참들의 마음이 식는다']] };
    FR.stats.ask++; say(P, text, 'act'); say(P, `▸ ${['모두에게 같은 몫을 준다', '재목은 재목답게 기른다'][ch]}`, 'pick');
    if (ch === 0) { n.bond -= 10; mood(P, 5); say(P, '영약과 가르침을 고르게 나눴다. 고참들이 물러갔다.', 'muted'); } else { n.bond += 10; mood(P, -8); say(P, '"재목을 키우는 것이 문파를 키우는 길이다." 고참 몇은 끝내 고개를 들지 않았다.', 'muted'); }
  } else if (s === 'rival') {
    d.rivalDone = true;
    const r = i.makeNpc(P, `${f.name}의 대제자`, [-3, -2], { band: [Math.max(1, n.realm), Math.max(1, n.realm + 1)] }); r.org = f.name; i.fleshOut(P, r);
    const text = `대제자 ${J(r.name, '이가')} ${n.name}에게 생사를 걸지 않는 비무를 청했다. 문도들이 둘로 갈렸다. 진 쪽은 이 문파에서 고개를 들기 어려울 것이다.`;
    const ch = LIFE.AUTO.delegated(P) ? Math.floor(P.R() * 3) : yield { ask: '두 제자', text, who: r, npc: r, month: P.month, options: [['맞붙게 둔다', '이긴 쪽이 선다'], ['비무를 막는다', '불씨는 남는다'], ['둘을 함께 앉혀 서로의 초식을 가르치게 한다', '풍모']] };
    FR.stats.ask++; say(P, text, 'act'); say(P, `▸ ${['맞붙게 둔다', '비무를 막는다', '둘을 함께 앉혀 서로의 초식을 가르치게 한다'][ch]}`, 'pick');
    if (ch === 0) { const w = P.R() < 0.6; if (w) { n.bond += 5; say(P, `${J(n.name, '이가')} 이겼다. ${J(r.name, '은는')} 이튿날 새벽 산문을 내려갔다.`, 'muted'); subMen(P, 1, '떠남'); } else { n.bond -= 10; say(P, `${J(r.name, '이가')} 이겼다. ${J(n.name, '은는')} 한 달 동안 연무장에 나오지 않았다.`, 'muted'); } }
    else if (ch === 1) { mood(P, -2); say(P, '비무를 막았다. 두 사람은 복도에서 마주쳐도 눈을 마주치지 않는다.', 'muted'); }
    else if (ok(P, '풍모', 55)) { mood(P, 4); n.bond += 5; i.meet(P, r, '수하'); say(P, '둘을 마주 앉혔다. 사흘 뒤 대제자가 막내의 초식 하나를 고쳐 주는 것이 보였다.', 'ok'); }
    else { mood(P, -3); say(P, '마주 앉혔지만 둘 다 끝까지 입을 열지 않았다.', 'muted'); }
  } else if (s === 'poach') {
    d.poachDone = true;
    const big = pk(P, i.nearFactions(P, x => (x.prestige || 0) >= 2 && x.t !== '관', 800).concat([{ n: '구파의 한 곳' }]));
    const text = `${big.n}에서 사람이 와 ${J(n.name, '을를')} 만났다는 말이 들어왔다. 장문 직전 제자 자리와 장경각의 문을 열어 주겠다고 했다 한다. ${J(n.name, '은는')} 아직 답을 하지 않았다.`;
    const ch = LIFE.AUTO.delegated(P) ? Math.floor(P.R() * 3) : yield { ask: '빼앗기는 재목', text, who: n, npc: n, month: P.month, options: [['직접 불러 붙잡는다', '나와의 정이 버팀목이다'], ['내가 줄 수 있는 것을 내놓는다', `곳간에서 ${money(300)}, 상승 무공의 문을 연다`], ['가고 싶으면 보내 준다', '']] };
    FR.stats.ask++; say(P, text, 'act'); say(P, `▸ ${['직접 불러 붙잡는다', '내가 줄 수 있는 것을 내놓는다', '가고 싶으면 보내 준다'][ch]}`, 'pick');
    const stay = ch === 0 ? (n.bond || 0) >= 30 || P.R() < 0.35 : ch === 1 ? (f.treasury || 0) >= 300 && P.R() < 0.8 : false;
    if (ch === 1 && (f.treasury || 0) >= 300) f.treasury -= 300;
    if (stay) { n.bond += 10; say(P, `${J(n.name, '이가')} ${big.n}의 사자를 돌려보냈다. "저를 처음 알아봐 주신 곳은 여기입니다."`, 'ok'); FR.note(P, `${J(big.n, '이가')} ${J(n.name, '을를')} 데려가려 했으나 남았다`); }
    else { d.done = true; n.rels = (n.rels || []).filter(r => r !== '제자' && r !== '수하'); if (!n.rels.length) n.rels.push('아는 사람'); n.org = big.n; mood(P, -6); say(P, `${J(n.name, '이가')} ${J(big.n, '으로')} 떠났다. 산문 앞에서 세 번 절하고 갔다.`, 'ng'); FR.note(P, `${J(n.name, '이가')} ${big.n}으로 떠났다`); }
  } else {
    d.heirDone = true;
    const text = `원로들이 조심스레 말을 꺼냈다. "${f.name}의 다음 대를 정해 두셔야 합니다." 모두의 눈이 ${n.name}에게 간다. ${J(n.name, '은는')} 이제 ${i.REALMS[n.realm]}이다.`;
    const ch = LIFE.AUTO.delegated(P) ? Math.floor(P.R() * 2) : yield { ask: '다음 대', text, who: n, npc: n, month: P.month, options: [[`${J(n.name, '을를')} 후계로 세운다`, '고참들 가운데 등을 돌리는 이가 있을 수 있다'], ['아직 정하지 않는다', '']] };
    FR.stats.ask++; say(P, text, 'act'); say(P, `▸ ${ch === 0 ? `${J(n.name, '을를')} 후계로 세운다` : '아직 정하지 않는다'}`, 'pick');
    if (ch === 0) { f.heir = n.id; n.title = `${f.name}의 소문주`; n.bond += 15; mood(P, P.R() < 0.5 ? 3 : -5); say(P, `${J(n.name, '을를')} ${f.name}의 후계로 세웠다. 현판 아래서 제자들이 새로 절을 올렸다.`, 'big'); P.events.push(`${P.age}세에 ${J(n.name, '을를')} ${f.name}의 후계로 세웠다`); d.done = true; }
    else say(P, '원로들이 더 말하지 않았다.', 'muted');
  }
  return true;
}

// ---------- 7. 견제: 거침없이 커지면 ----------
function pressNow(P) {
  const f = P.force, h = f.hist || [], back = h.length >= 3 ? h[h.length - 3] : h[0];
  const grow = back ? Math.max(0, f.men - back.men) / Math.max(120, back.men) : 0;
  return grow * 8 + lands(P) * 0.8 + liveV(P).length * 1.2 + (f.tier || 0) * 1.5 + (f.press || 0) + (side(P) !== '정' ? 2 : 0);
}
FR.pressNow = pressNow;
function* pushback(P) {
  const i = I(), f = P.force, p = pressNow(P);
  if (p < 7 || P.year - (f.pushY ?? -9) < 2 || (f.calmUntil || 0) > P.year || P.R() > Math.min(0.7, p / 18)) return false;
  f.pushY = P.year;
  const me = side(P), kinds = ['pact'];
  if ((me !== '정' || p >= 12) && (f.tier || 0) >= 2 && i.factionAlive(P, 'league')) kinds.push('league'); // 무림맹은 백 명 넘는 세력부터 견제한다(원장 L-A410)
  if (f.men >= 200 || lands(P) >= 3) kinds.push('court');
  const pk0 = f.pushK = f.pushK || {}, fresh = kinds.filter(x => !(pk0[x] > P.year - 8)); if (!fresh.length) return false; // 같은 압박(맹약·무림맹·관부의 세)은 여덟 해 안에 다시 오지 않는다(2026-12-09 143세 생: 관부의 세 요구가 몇 해 걸러 같은 글로)
  const k = pk(P, fresh); pk0[k] = P.year; cnt(FR.stats.press, k);
  if (k === 'pact') {
    // 견제하러 맹약을 맺는 쪽은 내 크기에 걸맞은 무리다. 스무남은 사람의 방회를 구파가 견제하지 않는다(원장 L-A410): 위상 셋(소림급)은 천 명, 둘은 삼백 명 넘는 세력에만
    const ns = i.nearFactions(P, x => x.t !== '관' && (x.prestige || 0) >= 1 && (x.prestige || 1) <= Math.max(1, (f.tier || 0) - 1), 400).slice(0, 3).map(x => x.n);
    const who = ns.length >= 2 ? ns.join('·') : '이웃 세 무리';
    f.pact = { y: P.year, who };
    say(P, `${J(who, '이가')} 몰래 맹약을 맺었다는 말이 들어왔다. "${J(f.name, '이가')} 다음에 삼킬 곳은 우리다." 경계가 길목마다 늘었다.`, 'ng');
    FR.note(P, `${J(who, '이가')} ${J(f.name, '을를')} 견제하려 맹약을 맺었다`);
    // 맹약의 무리가 먼저 친다. 힘 차이가 크면 한 줄로 끝난다(engine/combat/war.js 압도)
    if (P.R() < 0.5) {
      const men = Math.max(10, Math.round(f.men * (0.5 + P.R() * 0.5)));
      const g = i.foeGroup(P, `${who.split('·')[0]}의 당주`, null, men);
      const r = yield* i.warRun(P, g, { foe: `${who} 맹약`, attack: false, cause: '먼저 칼을 든 쪽은 저들이다', kind: 'dread', short: true, prestige: 1 });
      if (!P.alive) return true;
      FR.note(P, r && r.win ? `맹약의 무리가 쳐들어왔다가 물러갔다` : `맹약의 무리에게 밀렸다`);
      if (r && r.win) { f.press = Math.max(0, (f.press || 0) - 3); mood(P, 6); } else { mood(P, -8); }
    }
    return true;
  }
  if (k === 'league') {
    const text = me === '정' ? `무림맹에서 서신이 왔다. 「${f.name}의 기세가 대단하다는 말을 들었습니다. 맹의 형제 문파들이 불안해합니다. 세 해 동안 새 땅을 거두지 말아 주시기를 청합니다.」` : `무림맹에서 서신이 왔다. 「${J(f.name, '이가')} 더 커지면 맹은 손을 놓고 있을 수 없습니다. 세 해 동안 새 땅을 거두지 않겠다고 약조해 주시면 맹도 당장의 압박을 거두겠습니다.」`;
    const ch = LIFE.AUTO.delegated(P) ? Math.floor(P.R() * 3) : yield { ask: '무림맹의 요구', text, month: P.month, options: [['받아들인다', '세 해 동안 새로 거두지 않는다'], ['사람을 보내 협상한다', '풍모와 이름값'], ['거절한다', '맹과 사이가 틀어진다']] };
    FR.stats.ask++; say(P, text, 'act'); say(P, `▸ ${['받아들인다', '사람을 보내 협상한다', '거절한다'][ch]}`, 'pick');
    if (ch === 0) { f.calmUntil = P.year + 3; f.expansionPledgeUntil = P.year + 3; f.press = 0; i.repAdd(P, 'league', 10); say(P, `세 해 동안 새 땅을 거두지 않겠다는 답서를 보냈다. 맹의 사자가 답서를 받아 돌아갔다. 약조한 세 해 동안은 새 깃발을 꽂지 않기로 했다. 당장의 압박은 가라앉았다.`, 'ok'); FR.note(P, '무림맹의 청을 받아들여 세 해 동안 땅을 거두지 않기로 했다'); }
    else if (ch === 1 && ok(P, '풍모', 55, fs(P) * 6 + P.realm * 2)) { f.calmUntil = P.year + 2; i.repAdd(P, 'league', 5); say(P, '맹의 장로와 교섭한 끝에 경계 분쟁을 두 해 동안 유예하기로 했다. 당장의 견제는 누그러졌다.', 'ok'); FR.note(P, '무림맹과 경계 분쟁을 두 해 동안 유예했다'); }
    else { i.repAdd(P, 'league', -20); f.press = (f.press || 0) + 2; say(P, ch===1 ? '보낸 사신이 빈손으로 돌아왔다. 맹은 조건을 낮추지 않았고, 형제 문파들의 경계는 더 강해졌다.' : '요구를 받아들일 수 없다는 답을 보냈다. 맹의 형제 문파들이 사람을 모은다는 말이 돌았다.', 'ng'); FR.note(P, ch===1?'무림맹과의 교섭이 결렬됐다':'무림맹의 요구를 물리쳤다'); }
    return true;
  }
  const tax = Math.round(f.men * 2 + lands(P) * 60);
  const text = `관부에서 관원이 왔다. 무리를 이만큼 거느리면 관에 이름을 올리고 해마다 세를 내야 한다고 한다. 올해 몫은 ${money(tax)}. 뒤에 관군 백호 하나가 서 있다.`;
  const ch = LIFE.AUTO.delegated(P) ? Math.floor(P.R() * 2) : yield { ask: '관부의 요구', text, month: P.month, options: [['세를 낸다', `곳간에서 ${money(tax)}`], ['물리친다', '관군이 온다']] };
  FR.stats.ask++; say(P, text, 'act'); say(P, `▸ ${['세를 낸다', '물리친다'][ch]}`, 'pick');
  if (ch === 0) { f.treasury = Math.max(0, (f.treasury || 0) - tax); f.press = Math.max(0, (f.press || 0) - 2); say(P, `곳간을 열어 세를 셈해 주었다. 관원이 장부에 ${f.name}의 이름을 적고 돌아갔다. 관군 백호는 끝내 칼자루에서 손을 떼지 않았다.`, 'muted'); FR.note(P, `관부에 세 ${money(tax)}을 냈다`); }
  else {
    const g = i.foeGroup(P, '관군 천호', [3, 5], Math.max(30, Math.round(f.men * 0.6)));
    const r = yield* i.warRun(P, g, { foe: '관군', attack: false, cause: '먼저 칼을 든 쪽은 관이다', kind: 'dread', short: true, prestige: 2, t: '관' });
    if (!P.alive) return true;
    FR.note(P, r && r.win ? '관군을 물리쳤다. 관과는 이제 원수다' : '관군에게 밀렸다'); P.flags.wanted = P.flags.wanted || (r && r.win ? P.year : null);
  }
  return true;
}

// ---------- 8. 무림맹이 나를 대하는 법: 경지와 이름을 본다 ----------
function* leagueVisit(P) {
  const i = I(), f = P.force; if (!i.factionAlive(P, 'league') || P.year - (f.leagueY ?? f.since) < 3) return false;
  if (P.realm < 5 && fs(P) < 3) return false;
  if (P.R() > 0.5) return false;
  f.leagueY = P.year;
  const me = side(P), dark = me === '사' || me === '마' || f.maKnown || P.flags.gongjeok;
  const rank = P.realm >= 7 ? '천하에 손꼽히는 경지' : P.realm >= 6 ? '화경의 고수' : '이름난 고수';
  const elder = i.makeNpc(P, '무림맹의 장로', [0, 0], {}); elder.org = '무림맹'; elder.fid = 'league'; elder.t = '정';
  const honored = (f.allies || []).some(a => a.fid === 'league');
  if (!dark) {
    if (honored) return false;
    cnt(FR.stats.league, 'court');
    const text = `무림맹의 ${J(elder.name, '이가')} 직접 ${f.name}의 산문을 찾았다. 수행 무사들을 산 아래 두고 혼자 올라와 먼저 포권했다. "${rank}께서 맹의 일에 이름을 빌려주신다면 맹의 형제들이 든든해할 것입니다. 원로의 자리를 비워 두었습니다. 분담금은 받지 않습니다."`;
    const ch = LIFE.AUTO.delegated(P) ? Math.floor(P.R() * 2) : yield { ask: '무림맹의 예우', text, who: elder, npc: elder, month: P.month, options: [['맹의 원로 자리를 받는다', '분담금 없이 맹약. 큰일에 이름을 빌려준다'], ['정중히 사양한다', '']] };
    FR.stats.ask++; say(P, text, 'act'); say(P, `▸ ${ch === 0 ? '맹의 원로 자리를 받는다' : '정중히 사양한다'}`, 'pick');
    if (ch === 0) { (f.allies = f.allies || []).push({ k: '연맹', fid: 'league', n: '무림맹', y: P.year, honored: true }); i.repAdd(P, 'league', 25); say(P, `${J(elder.name, '이가')} 깊이 허리를 숙였다. ${f.name}의 이름이 맹의 원로 명부에 올랐다.`, 'big'); FR.note(P, '무림맹 원로의 예로 맹약을 맺었다'); }
    else { i.repAdd(P, 'league', 5); say(P, `${J(elder.name, '은는')} 아쉬운 얼굴로 물러가며 "문은 늘 열려 있습니다" 했다.`, 'muted'); FR.note(P, '무림맹의 원로 자리를 사양했다'); }
    return true;
  }
  // 적이어도 업신여기지 않는다: 칼보다 서찰이 먼저 온다
  cnt(FR.stats.league, 'wary');
  const text = `무림맹이 칼 대신 서찰을 보냈다. 맹의 ${J(elder.name, '이가')} 손수 쓴 것이다. 「${rank}와 칼을 맞대면 맹의 형제 셋 가운데 하나는 돌아오지 못할 것을 압니다. ${J(f.name, '이가')} 강을 건너지 않으면 맹도 산을 넘지 않겠습니다.」 정중했지만, 맹의 순찰대가 길목마다 늘었다.`;
  const ch = LIFE.AUTO.delegated(P) ? Math.floor(P.R() * 2) : yield { ask: '무림맹의 서신', text, who: elder, npc: elder, month: P.month, options: [['불가침을 받아들인다', '견제가 잦아든다'], ['답하지 않는다', '맹이 경계를 늦추지 않는다']] };
  FR.stats.ask++; say(P, text, 'act'); say(P, `▸ ${ch === 0 ? '불가침을 받아들인다' : '답하지 않는다'}`, 'pick');
  if (ch === 0) { f.press = Math.max(0, (f.press || 0) - 4); i.repAdd(P, 'league', 10); say(P, `답서를 써 ${elder.name}에게 보냈다. 「강을 넘지 않겠소.」 이듬달부터 길목의 순찰대가 하나둘 줄었다.`, 'muted'); FR.note(P, '무림맹과 서로 건드리지 않기로 했다'); }
  else { f.press = (f.press || 0) + 1; say(P, '서찰은 답 없이 서랍에 들어갔다. 맹의 순찰대는 줄지 않았고, 길목의 등불이 밤새 꺼지지 않았다.', 'muted'); FR.note(P, '무림맹의 불가침 서신에 답하지 않았다'); }
  return true;
}

// ---------- 9. 수장의 마공 ----------
function maYear(P) {
  const i = I(), f = P.force; if (!LIFE.MAD || !LIFE.MAD.demon(P) || side(P) === '마') return;
  const ma = (i.qn(P) || {}).ma || 0;
  if (!f.maKnown) {
    if (P.R() > 0.25 + ma / 200) return;
    f.maKnown = P.year; FR.stats.ma++;
    mood(P, -15);
    const lost = subMen(P, Math.round(f.men * (0.08 + P.R() * 0.07)), '수장의 마공에 등을 돌림');
    for (const x of f.posts || []) { const b = P.bonds.find(y => y.id === x.id); if (alive(b)) b.bond = (b.bond || 0) - 20; }
    const broke = [];
    f.allies = (f.allies || []).filter(a => { const af = i.facDef(a.fid); if (af && (af.t === '정' || af.id === 'league')) { i.repAdd(P, a.fid, -25); broke.push(a.n); return false; } return true; });
    say(P, `수장이 마공을 쓴다는 말이 ${f.name} 안팎에 돌았다. 연무장에서 내 장력에 검은 기운이 어리는 것을 본 문도가 있었다. ${lost ? `${LIFE.menWord(lost)}이 밤사이 산문을 내려갔다. ` : ''}${broke.length ? `${J(broke.join('·'), '이가')} 맹약을 거두었다. ` : ''}자리에 앉힌 이들이 나를 보는 눈이 달라졌다.`, 'big');
    P.events.push(`${P.age}세에 ${f.name}의 수장이 마공을 쓴다는 소문이 돌았다`);
    FR.note(P, `수장의 마공이 드러났다${lost ? `, ${LIFE.menWord(lost)}이 떠났다` : ''}${broke.length ? `, ${J(broke.join('·'), '이가')} 맹약을 거두었다` : ''}`);
    // 자리의 사람 가운데 정이 바닥난 이는 떠난다
    for (const x of (f.posts || []).slice()) { const b = P.bonds.find(y => y.id === x.id); if (alive(b) && (b.bond || 0) < 0 && P.R() < 0.5) { f.posts = f.posts.filter(y => y !== x); b.title = null; say(P, `${x.post} ${J(b.name, '이가')} "정파의 깃발 아래 마공이라니" 한마디를 남기고 떠났다.`, 'ng'); FR.note(P, `${x.post} ${J(b.name, '이가')} 마공을 이유로 떠났다`); } }
    return;
  }
  // 드러난 뒤: 해마다 몇이 떠나고, 마기에 끌린 사파·마도 사람이 대신 든다
  const q = subMen(P, Math.round(f.men * 0.02), '수장의 마공에 등을 돌림'); mood(P, -3);
  const dk = addMen(P, Math.round(f.men * 0.01 * (0.5 + P.R())), '마기에 끌려 찾아옴');
  if (q || dk) FR.note(P, `마공의 소문에 ${LIFE.menWord(q)}이 떠나고 ${LIFE.menWord(dk)}이 찾아왔다. 찾아온 이들의 눈빛이 예전 문도들과 다르다`);
}

// ---------- 2. 신교(마도 대세력)에서 달아나 세운 세력: 쫓긴다 ----------
function* cultHunt(P) {
  const i = I(), f = P.force, fid = f.huntedBy; if (!fid || !i.factionAlive(P, fid) || P.R() > 0.3) return false;
  const cf = i.facDef(fid);
  const n = i.makeNpc(P, `${cf.n}의 추살대주`, [0, 1], { fac: cf }); n.org = cf.n; n.fid = fid; n.t = '마'; n.men = 10 + Math.floor(P.R() * 20);
  const hn = f.huntN = (f.huntN || 0) + 1; /* 해마다 같은 글로 추살대가 왔고 끝이 없었다(2026-12-16 정독) */
  say(P, hn === 1 ? `${cf.n}에서 추살대가 왔다. 교를 버린 자가 세운 깃발은 꺾어야 한다는 교주의 명이다.` : hn === 2 ? `${cf.n}의 추살대가 다시 왔다. 지난번보다 머릿수가 많고, 앞선 자의 눈빛이 다르다.` : `또 ${cf.n}의 검은 옷들이다. 이제 수하들도 놀라지 않는다. 묵묵히 병장기를 챙길 뿐이다.`, 'ng');
  const r = yield* i.fightAsk(P, n, `${cf.n}의 추살대`, { lethal: true, forced: true }); if (!P.alive) return true;
  FR.note(P, r && r.win ? `${cf.n}의 추살대를 물리쳤다` : `${cf.n}의 추살대에 밀렸다`); if (r && r.win && (f.huntWin = (f.huntWin || 0) + 1) >= 3) { f.huntedBy = null; i.say(P, `${cf.n}에서 더는 추살대가 오지 않았다. 세 번이나 꺾이고 나자 교주도 셈을 바꾼 모양이다. 대신 내 깃발이 걸린 고을에 교도들의 발길이 끊겼다.`, 'big'); } if (!(r && r.win)) { subMen(P, Math.round(f.men * 0.1), '싸우다 죽음'); mood(P, -8); }
  return true;
}

// ---------- 해마다(6월 무렵): 저절로 지나가는 일 + 물음은 한 해에 하나 ----------
FR.year = function* (P) {
  const f = P.force; if (!f || !P.alive || P.captivity || P.jail) return;
  yr(P); if (f.mood == null) f.mood = 60;
  if (LIFE.EST) { const m = P.month; P.month = 6; yield* LIFE.EST.year(P); P.month = m; if (!P.alive) return; } // 터를 정하는 일
  const mo0 = P.month; P.month = 6;
  try {
    autoYear(P); maYear(P);
    if (yield* cultHunt(P)) return;
    if (!P.alive) return;
    const order = [pushback, leagueVisit, absorbEvent, prodigyEvent, talentEvent].sort(() => P.R() - 0.5);
    for (const g of order) { if (yield* g(P)) break; if (!P.alive) return; }
  } finally { if (P.alive) P.month = mo0; }
};

// 영토를 새로 얻는 행동은 약조를 어길 수도 있다. 선택은 허용하되 외교적 결과를 남긴다.
FR.breakExpansionPledge=function(P,land){const f=P.force;if(!f||!(f.expansionPledgeUntil>P.year))return false;f.expansionPledgeUntil=0;f.calmUntil=0;f.press=(f.press||0)+4;I().repAdd(P,'league',-25);say(P,`${J(land,'을를')} 새로 거두면서 맹과 한 약조를 깼다. 약조를 깼다는 항의서가 왔다. 유예는 끝났고, 이웃 문파들의 경계가 다시 거세졌다.`,'ng');FR.note(P,'새 땅을 거두어 무림맹과의 약조를 깼다');return true;};
// ---------- 1. 한 해 보고 ----------
FR.report = function (P) {
  const f = P.force; if (!f) return; const y = yr(P), i = I();
  const inn = Object.entries(y.inn).filter(([, v]) => v), out = Object.entries(y.out).filter(([, v]) => v);
  const h0 = (f.hist || [])[(f.hist || []).length - 1], d = f.men - (h0 ? h0.men : y.men0), V = liveV(P), vm = V.reduce((a, v) => a + (v.men || 0), 0), allies = (f.allies || []).filter(a => i.factionAlive(P, a.fid));
  const posts = (f.posts || []).map(x => ({ x, b: P.bonds.find(b => b.id === x.id) })).filter(o => alive(o.b)).map(o => `${o.x.post} ${o.b.name}`);
  const tr = f.treasury || 0, last = (f.hist || [])[(f.hist || []).length - 1], dt = tr - (last ? last.tr : y.tr0);
  // 기록에는 숫자를 적지 않는다(2026-12-09 사용자: 내공 말고는 숫자 금지. 143세 생의 「직속 321명(-20 · 든 사람 … 16)」「곳간 8,675냥(0문)」). 늘고 준 결만 말로
  const KN = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉', '열'], cntW = (n, u) => n <= 10 ? `${KN[n]} ${u}` : `여러 ${u}`;
  const menW = n => n < 10 ? '열이 채 안 되는 사람' : n < 30 ? '스무남은 사람' : n < 100 ? '수십 명' : n < 1000 ? '수백 명' : n < 10000 ? '수천 명' : '만이 넘는 사람';
  const chgW = (dv, base) => { const r = dv / Math.max(1, base); return dv === 0 ? '그대로다' : r >= 0.15 ? '크게 늘었다' : dv > 0 ? '조금 늘었다' : r <= -0.15 ? '크게 줄었다' : '조금 줄었다'; };
  const trW = tr >= 50000 ? '곳간이 그득하다' : tr >= 5000 ? '곳간이 넉넉하다' : tr >= 500 ? '곳간은 버틸 만하다' : tr > 0 ? '곳간이 바닥을 보인다' : '곳간이 비었다';
  const dtW = dt === 0 ? '' : Math.abs(dt) < Math.max(50, tr * 0.05) ? '' : dt > 0 ? '(올해 불었다)' : '(올해 줄었다)';
  const ex = f.lastExam && f.lastExam.y === P.year ? ` 봄 ${f.kind === '교단' ? '입교' : '입문'} 시험은 ${J(f.lastExam.by, '이가')} 맡았다. ${f.lastExam.pass <= 0 ? '붙은 사람이 없었다.' : f.lastExam.pass * 4 <= f.lastExam.apply ? '청한 사람은 많았는데 붙은 사람은 몇 되지 않았다.' : '청한 사람 가운데 꽤 많이 붙었다.'}` : '';
  // 결산은 괄호·가운뎃점 목록이 아니라 짧은 문장으로. 곳간이 비어 내 주머니로 메운 해는 그렇게 말하고, 아무 일 없던 해는 적지 않는다(원장 L-A460)
  const jn = l => l.length <= 1 ? (l[0] || '') : l.slice(0, -1).join(', ') + ', ' + l[l.length - 1];
  const hold = [V.length ? `하위 세력 ${cntW(V.length, '곳')}` : '', lands(P) ? `영역 ${cntW(lands(P), '곳')}` : ''].filter(Boolean);
  const trS = tr <= 0 && (P.wealth || 0) > 0 ? '곳간이 비어 살림을 내 주머니로 메웠다.' : `${trW}.${dt > 0 && dtW ? ' 올해 들어 불었다.' : dt < 0 && dtW ? ' 올해 들어 줄었다.' : ''}`;
  const evs = y.ev.slice(0, 3).map(e => e.replace(/[.]$/, '') + '.');
  const line = [`<b>${f.name}의 한 해</b> — 직속은 ${menW(f.men)}이고 ${d === 0 ? '지난해와 같다' : '지난해보다 ' + chgW(d, f.men - d)}.`,
    f.expansionPledgeUntil > P.year ? `맹과의 약조는 ${KN[f.expansionPledgeUntil - P.year] || '몇'} 해 남았다.` : '',
    hold.length ? `거느린 것은 ${hold.join('과 ')}이다.` : '',
    allies.length ? `${J(jn(allies.map(a => a.n)), '과와')} 맹약을 맺고 있다.` : '',
    `${trS} 사기는 ${moodWord(f.mood ?? 60)}.`,
    posts.length ? `${J(jn(posts.slice(0, 5)), '이가')} 자리를 맡고 있다.` : '',
    ex.trim(), evs.length ? `올해 ${evs.join(' ')}${y.ev.length > 3 ? ' 그 밖에도 몇 가지 일이 있었다.' : ''}` : ''].filter(Boolean).join(' ');
  if (d !== 0 || y.ev.length || ex || dtW || !(f.hist || []).length || P.year % 3 === 0) i.say(P, line, 'muted');
  f.hist = (f.hist || []).concat({ y: P.year, men: f.men, vm, tr, mood: f.mood ?? 60, inn: y.inn, out: y.out, ev: y.ev.slice(0, 8) }).slice(-12);
};
// 화면 탭(index.html tForce)
FR.view = function (P) {
  const f = P.force; if (!f) return null; const i = I(), V = liveV(P);
  const posts = (f.posts || []).map(x => ({ x, b: P.bonds.find(b => b.id === x.id) })).filter(o => alive(o.b)).map(o => `${o.x.post} ${o.b.name}(${i.REALMS[o.b.realm || 0]})`);
  const last = (f.hist || [])[f.hist && f.hist.length - 1];
  const pd = prodigyNpc(P);
  return { mood: moodWord(f.mood ?? 60), posts, vassals: V.map(v => `${v.n}(${LIFE.menWord(v.men || '?')}·${v.how || v.kind})`), allies: (f.allies || []).filter(a => i.factionAlive(P, a.fid)).map(a => `${a.n}(${a.k}${a.honored ? '·원로 예우' : ''})`), press: Math.round(pressNow(P)), year: last ? last.ev : [], hist: (f.hist || []).slice(-6).map(h => `${LIFE.whenWord(P, h.y)} ${LIFE.menWord(h.men)}`), prodigy: alive(pd) ? `${pd.name}(${i.REALMS[pd.realm]})${f.heir === pd.id ? ' · 후계' : ''}` : null, ma: !!f.maKnown, hunted: f.huntedBy ? (i.facDef(f.huntedBy) || {}).n : null };
};
})();
