// 28단계 2부: 큰 사건의 연쇄(docs/p28-tide.md 6장).
// 대전 → 고을이 쑥대밭 → 살아남은 이들의 원한 → 신흥 세력(신무림·복수단) → 구무림과의 싸움 → 몰락·봉문·멸문 → 살아남은 후기지수의 복수.
// 사슬의 고리마다 원인을 기억해(T.saga) "흐름: 정마대전(1385) → 낙양 쑥대밭(1386) → 신검맹 개파(1393)"처럼 이어서 보여 준다.
// 장문인·장로·후기지수·백대고수는 한 생 안에서 같은 사람으로 다시 나온다(T.cast).
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const I = () => LIFE._in, H = () => LIFE.TIDE._h;
const CH = LIFE.TCH = {};
const J = (w, p) => I().J(w, p);
const pn = id => (G.PLACES2[id] || {}).n || '어느 고을';
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function S(P) { const T = P.tide || (P.tide = {}); T.saga = T.saga || []; T.cast = T.cast || {}; T.scars = T.scars || {}; T.born = T.born || {}; T.q = T.q || []; T.fpos = T.fpos || {}; T.foe = T.foe || {}; return T; }

// ---------- 사슬의 고리 ----------
CH.link = function (P, k, t, cause, o = {}) { const T = S(P), id = T.saga.length + 1; T.saga.push(Object.assign({ id, y: P.year, k, t, cause: cause || null }, o)); return id; };
CH.get = (P, id) => id && S(P).saga[id - 1];
CH.flow = function (P, id) { const out = []; let x = CH.get(P, id); for (let i = 0; x && i < 6; i++) { out.unshift(`${x.t}(${x.y})`); x = CH.get(P, x.cause); } return out; };
CH.tell = function (P, id) { const f = CH.flow(P, id); if (f.length >= 2) I().say(P, `<b>흐름</b> ${f.join(' → ')}`, 'world'); };
CH.chronicle = P => S(P).saga.filter(x => !S(P).saga.some(y => y.cause === x.id)).map(x => CH.flow(P, x.id).join(' → ')).filter(s => s.includes('→'));
const mark = (P, s) => { if (P.events) P.events.push(`${P.age}세에 ${s}`); };

// ---------- 강호의 이름들(장문인·장로·후기지수·백대고수) ----------
function roleWords(f) {
  const cat = f.cat || (f.def && f.def.cat), lad = f.def && f.def.lad, t = f.t;
  if (cat === '세가' || lad === 'clan') return { head: '가주', elder: '장로', star: '소가주', ace: '태상장로' };
  if (t === '마') return { head: '교주', elder: '호법', star: '소교주', ace: '장로' };
  if (lad === 'bandit' || cat === '흑도') return { head: '방주', elder: '당주', star: '젊은 당주', ace: '부방주' };
  if (f.generated || cat === '신생') return { head: '맹주', elder: '부맹주', star: '젊은 검수', ace: '좌호법' };
  return { head: '장문인', elder: '장로', star: '후기지수', ace: '장로' };
}
const BAND = { head: [5, 7], elder: [4, 6], star: [3, 5], ace: [5, 6] };
CH.figure = function (P, f, kind) {
  if (!f) return null;
  const T = S(P), key = f.id + ':' + kind;
  let n = T.cast[key];
  if (n) { const b = n.id != null && P.bonds.find(x => x.id === n.id); if (b) n = T.cast[key] = b; if (n.alive !== false) return n; }
  const rw = roleWords(f)[kind];
  let name = null, named = null, age = null;
  if (kind === 'head' && f.leader) { name = f.leader.name; age = f.leader.age; }
  else if (kind === 'elder' || kind === 'ace') named = (G.NAMED || []).find(x => x.fid === f.id && (x.rank === 'elder' || x.rank === 'head') && x.born <= P.year - 35 && x.died >= P.year && !Object.values(T.cast).some(c => c.name === x.name) && !(f.leader && f.leader.name === x.name));
  if (named) { name = named.name; age = P.year - named.born; }
  const n2 = I().makeNpc(P, `${f.n} ${rw}`, [0, 1], { band: BAND[kind], name, sex: named ? named.sex : kind === 'star' && P.R() < 0.3 ? 'f' : undefined, keep: true });
  if (named) { n2.realm = Math.max(n2.realm, named.realm); n2.shown = n2.realm; n2.epithet = named.ep || n2.epithet; }
  n2.age = age || (kind === 'star' ? 19 + Math.floor(P.R() * 9) : kind === 'elder' ? 52 + Math.floor(P.R() * 18) : kind === 'head' ? 55 + Math.floor(P.R() * 15) : 40 + Math.floor(P.R() * 20));
  n2.org = f.n; n2.fid = f.id; n2.home = f.home || (f.def && f.def.at); n2.cast = key; n2.rw = rw;
  if (kind === 'star') n2.title = '후기지수';
  if (n2.realm >= 5) { const used = new Set(Object.values(T.cast).map(c => c.rank100).filter(Boolean)); let r; for (let k = 0; k < 9 && (!r || used.has(r)); k++) r = n2.realm >= 6 ? 1 + Math.floor(P.R() * 30) : 31 + Math.floor(P.R() * 70); n2.rank100 = r; }
  T.cast[key] = n2;
  return n2;
};
CH.tag = n => n ? `${n.rank100 ? `백대고수 ${n.rank100}위 ` : ''}${n.org} ${n.rw || ''} ${n.epithet ? `「${n.epithet}」 ` : ''}${n.name}`.replace(/\s+/g, ' ').trim() : '';
const knew = (P, n) => n && n.id != null && P.bonds.includes(n);

// ---------- 고을이 쑥대밭이 된다 ----------
CH.scar = function (P, place, fr, byF, seen) {
  const T = S(P), old = T.scars[place];
  if (old && P.year - old.y < 10) return old;
  const nm = H().warName(fr), st = T[fr.key];
  const id = CH.link(P, '쑥대밭', `${pn(place)} 쑥대밭`, st && st.sid, { place, by: byF && byF.id });
  const sc = T.scars[place] = { y: P.year, id, place, by: byF && byF.id, byN: byF ? byF.n : (H().sides(fr)[1] || '난리'), war: nm, kind: fr.kind, done: {} };
  if (!seen) I().say(P, `${pn(place)}${place === P.place ? '' : '에서 온 사람들 말로는'} ${nm} 끝에 고을이 쑥대밭이 되었다고 한다. 성한 집이 열에 하나도 없다고.`, 'world');
  return sc;
};
// 큰 전선의 한복판은 내가 없어도 쑥대밭이 된다(먼 곳의 일도 사슬의 첫 고리가 된다)
function offscreenScars(P, list) {
  const T = S(P);
  for (const fr of list) {
    const big = ['정마대전', '혈겁', '전란', '정사마 혼전'].includes(fr.kind) || (fr.tier >= 3 && fr.a && fr.b && Math.min(fr.a.pow || 0, fr.b.pow || 0) >= 60);
    if (!big || P.year - (T.offScarY ?? -99) < 6) continue; // 먼 쑥대밭은 정말 큰 싸움에서만, 여러 해에 한 번
    const st = T[fr.key]; if (!st || P.year - st.y0 < 1 || st.scarred) continue;
    if (fr.d > 260 || P.R() >= 0.35) continue;
    st.scarred = T.offScarY = P.year; const byF = (fr.a && fr.a.t === '마') ? fr.a : fr.b; if (fr.d < 25) continue; CH.scar(P, fr.at, fr, byF, fr.E < 0.1);
  }
}

// ---------- 쑥대밭 고을의 여파 ----------
function* aftermath(P, sc) {
  const T = S(P), pk = I().pk, kid = P.age < 15;
  const left = ['orphans', 'grudge', 'rebuild'].filter(k => !sc.done[k]);
  if (!left.length) return false;
  const k = pk(P, left); sc.done[k] = P.year;
  if (k === 'orphans') {
    const text = `${sc.war}이 지나간 ${pn(sc.place)}의 폐허에 부모 잃은 아이들이 모여 산다. 무너진 사당 밑에서 쥐를 구워 먹는다.`;
    const opts = kid ? [['폐허의 아이들과 어울린다', '동무가 생긴다'], ['어른들 말대로 가까이 가지 않는다', '']] : [['아이 하나를 거둔다', '먹일 입이 는다'], ['먹을 것을 나눠 준다', '살림이 준다'], ['지나친다', '']];
    if (!kid && P.age < 20) opts.shift();
    const i = yield { ask: '폐허의 아이들', text: fixWar(text, sc), options: opts, major: true };
    I().say(P, fixWar(text, sc), 'big'); I().say(P, `▸ ${opts[i][0]}`, 'pick');
    const o = opts[i][0];
    if (o === '폐허의 아이들과 어울린다' || o === '아이 하나를 거둔다') {
      const n = I().makeNpc(P, '전쟁 고아', [0, 0], { martial: false }); n.age = kid ? P.age + Math.floor(P.R() * 3) - 1 : 7 + Math.floor(P.R() * 5);
      I().meet(P, n, kid ? '동무' : '거둔 아이'); n.bond += 25; n.orphanOf = sc.id; T.seed = n.id;
      I().say(P, kid ? `${J(n.name, '은는')} 눈빛이 매서운 아이였다. ${J(sc.byN, '을를')} 말할 때마다 주먹을 쥐었다.` : `${J(n.name, '을를')} 데려왔다. 밤마다 ${J(sc.byN, '이가')} 나오는 꿈을 꾸며 운다.`, 'ok');
      mark(P, kid ? `폐허의 아이 ${J(n.name, '과와')} 동무가 되었다` : `전쟁 고아 ${J(n.name, '을를')} 거두었다`);
    } else if (o === '먹을 것을 나눠 준다') { P.wealth = Math.max(0, P.wealth * 0.9 - 2); I().addFame(P, 25); P.align = Math.min(100, P.align + 2); I().say(P, '아이들이 나를 알아보고 손을 흔들게 되었다.', 'ok'); }
    else I().say(P, '돌아보지 않았다. 그 아이들이 어찌 되었는지는 모른다.', 'muted');
    return true;
  }
  if (k === 'grudge') {
    const old = oldGuard(P, sc.place);
    const text = `${pn(sc.place)}에서 살아남은 사람들이 무너진 관제묘에 모였다. 누군가 외친다. "${sc.byN}에게 진 피의 빚을 잊지 말자!" 또 누군가 받는다. "${old ? old.n : '명문 정파'}는 그때 어디 있었나. 우리를 지켜 준 것은 아무도 없었다!"`;
    const opts = kid ? [['어른들 틈에서 주먹을 쥐고 듣는다', '']] : [['함께 맹세한다', '원한의 무리와 엮인다'], ['칼부림은 또 다른 피를 부른다며 말린다', '풍모'], ['듣기만 한다', '']];
    const i = kid ? 0 : yield { ask: '원한의 맹세', text, options: opts, major: true };
    I().say(P, text, 'big'); if (!kid) I().say(P, `▸ ${opts[i][0]}`, 'pick');
    if (kid) { sc.vow = (sc.vow || 0) + 1; I().say(P, '그날 밤의 외침이 오래 귀에 남았다.', 'muted'); return true; }
    if (i === 0) { sc.vow = (sc.vow || 0) + 2; sc.vowMe = true; I().say(P, '피 묻은 손을 맞잡았다. 이 맹세가 어디로 갈지는 아무도 모른다.', 'act'); mark(P, `${pn(sc.place)}의 원한의 맹세에 함께했다`); }
    else if (i === 1) { if (I().check(P, '풍모', 60, 0, '말리기').ok) { sc.vow = Math.max(0, (sc.vow || 0) - 1); I().addFame(P, 30); I().say(P, '사람들이 하나둘 고개를 떨궜다. 그래도 몇은 끝내 칼을 놓지 않았다.', 'ok'); } else I().say(P, '겁쟁이라는 소리만 들었다.', 'ng'); }
    else { sc.vow = (sc.vow || 0) + 1; I().say(P, '그 자리에 있던 얼굴들이 기억에 남았다.', 'muted'); }
    return true;
  }
  // 재건
  const trade = ['smith', 'craft', 'merchant'].includes(P.career);
  const text = `${pn(sc.place)}에 다시 집이 서기 시작했다. 무너진 성벽 밑에 목수와 석수가 몰리고, 폐허를 노리는 도적 떼도 꼬인다.`;
  const opts = kid ? [['어른들 곁에서 돌을 나른다', '']] : [[trade ? '재건에 쓸 물건을 댄다' : '품을 팔아 집 짓는 일을 돕는다', '돈이 조금 생긴다'], ['폐허를 터는 도적을 쫓는다', '싸움'], ['남의 일이다', '']];
  if (!kid && (!P.arts.length || P.flags.quiet)) opts.splice(1, 1);
  const i = kid ? 0 : yield { ask: '다시 짓는 고을', text, options: opts, major: false };
  I().say(P, text, 'big'); if (!kid) I().say(P, `▸ ${opts[i][0]}`, 'pick');
  const o = opts[i][0];
  if (o === '폐허를 터는 도적을 쫓는다') { const n = I().makeNpc(P, '폐허털이 도적 두목', [-1, 1]); n.men = 5 + Math.floor(P.R() * 10); const res = yield* I().fightAsk(P, n, '폐허의 도적', { lethal: false }); if (!P.alive) return true; if (res && res.win) { I().addFame(P, 60); I().say(P, '도적 떼를 내쫓았다. 집 짓던 사람들이 첫 대들보에 내 이름을 적었다.', 'ok'); } }
  else if (o !== '남의 일이다') { P.wealth += trade ? 25 + P.wealth * 0.1 : kid ? 0 : 6; I().say(P, kid ? '손바닥이 다 까졌다. 그래도 새 집이 서는 것을 보니 좋았다.' : '고을이 조금씩 숨을 되찾는다.', 'ok'); }
  else I().say(P, '망치 소리가 일 년 내내 이어졌다.', 'muted');
  return true;
}
const fixWar = (t, sc) => t.replace(`${sc.war}이 지나간`, `${J(sc.war, '이가')} 지나간`);
// 구무림: 그 고을 가까이에서 이름을 떨치던 오래된 정파 문파
function oldGuard(P, place) {
  const w = P.world, p = G.PLACES2[place]; if (!w || !p) return null;
  let best = null, bd = 1e9;
  for (const f of w.list) {
    if (!f.alive || f.t !== '정' || f.generated || !['구파일방', '오악도불', '세가'].includes(f.cat)) continue;
    const at = G.PLACES2[f.home || (f.def && f.def.at)]; if (!at) continue;
    const d = dist(at, p) * (f.cat === '구파일방' ? 0.8 : 1); if (d < bd) { bd = d; best = f; }
  }
  return bd < 260 ? best : null;
}

// ---------- 원한이 신흥 세력이 된다 ----------
const NEW_NAME = { 신무림: c => I().pk(LIFE._P, [`신${c}맹`, `${c}검맹`, `청년${c}회`, `신검${c}문`, `${c}천회`]), 복수: c => I().pk(LIFE._P, [`${c}혈회`, `${c}복수단`, `혈${c}맹`, `${c}원혼회`]) };
function* rise(P, sc) {
  const T = S(P), w = P.world, me = G.PLACES2[P.place], at = G.PLACES2[sc.place];
  const byF = sc.by && w.F[sc.by], old = oldGuard(P, sc.place);
  const type = byF && byF.alive && byF.t === '마' && P.R() < 0.45 ? '복수' : old ? '신무림' : byF && byF.alive ? '복수' : null;
  if (!type) { sc.rose = -1; return false; }
  const target = type === '복수' ? byF : old;
  LIFE._P = P; const c = pn(sc.place)[0];
  let name = NEW_NAME[type](c); for (let k = 0; k < 5 && w.list.some(f => f.n === name); k++) name = NEW_NAME[type](c);
  const t = type === '신무림' ? '정' : target.t === '마' ? '정' : '사';
  const fid = G.WORLDSIM.addFaction(w, { n: name, t, at: sc.place, prestige: 1, size: 220, cat: '신생' }, P.year);
  const f = w.F[fid]; if (!f) { sc.rose = -1; return false; }
  f.pow = Math.max(f.pow || 0, 22 + P.R() * 22); f.coh = 80;
  // 세운 사람: 그때 거둔 아이·폐허의 동무, 아니면 원한의 맹세에 섰던 얼굴
  const seed = T.seed != null && P.bonds.find(b => b.id === T.seed && b.alive && b.orphanOf === sc.id && (b.age || 0) >= 17);
  let founder;
  if (seed) { founder = seed; founder.martial = true; founder.realm = Math.max(founder.realm, Math.min(4, P.realm + 1, 3 + Math.floor(P.R() * 2))); founder.shown = founder.realm; founder.org = name; founder.fid = fid; founder.rw = '맹주'; founder.role = `${name} 맹주`; T.cast[fid + ':head'] = founder; }
  else founder = CH.figure(P, f, 'head');
  if (f.leader) f.leader.name = founder.name;
  sc.rose = fid;
  const sid = CH.link(P, '개파', `${name} 개파`, sc.id, { f: fid });
  T.born[fid] = { type, grudge: target.id, sid, y: P.year, place: sc.place, founder: founder.name };
  const yrs = P.year - sc.y;
  const text = type === '신무림'
    ? `${pn(sc.place)}이 쑥대밭이 된 지 ${yrs}년. 그때 살아남은 낭인과 고아들이 모여 <b>${name}</b>을 세웠다. ${seed ? `맹주는 ${J(founder.name, '이다')}. 폐허에서 쥐를 구워 먹던 그 아이다.` : `맹주 ${J(founder.name, '은는')} 아직 젊다.`} "${J(target.n, '은는')} 그때 문을 닫아걸었다. 구무림의 시대는 끝났다."`
    : `${pn(sc.place)}의 불길에서 살아남은 이들이 <b>${name}</b>을 세웠다. ${seed ? `앞장선 것은 ${J(founder.name, '이다')}. 내가 아는 그 아이다.` : `우두머리는 ${J(founder.name, '이다')}.`} 깃발에는 한 줄만 적혀 있다. "${target.n}에게 피의 값을."`;
  I().say(P, text.replace(`${pn(sc.place)}이`, J(pn(sc.place), '이가')).replace(`<b>${name}</b>을`, `<b>${name}</b>${J(name, '을를').slice(name.length)}`), 'world');
  CH.tell(P, sid); mark(P, `${J(name, '이가')} 서는 것을 보았다`);
  // 가까이 있으면 사람을 보낸다
  const near = me && at && dist(me, at) < 160 && !T.backer;
  if (near && P.age >= 15 && !P.flags.quiet && !(P.member && P.member.fid === target.id && P.R() < 0.3)) T.q.push({ k: 'invite', fid, y: P.year });
  return false;
}
function* invite(P, q) {
  const T = S(P), w = P.world, f = w.F[q.fid], b = T.born[q.fid]; if (!f || !f.alive || !b) return false;
  const g = w.F[b.grudge], head = CH.figure(P, f, 'head'), mine = P.member && g && P.member.fid === g.id;
  const text = mine
    ? `${f.n}의 ${J(head.name, '이가')} 몰래 사람을 보내왔다. "${g.n}에 몸담은 줄 안다. 그래도 그날 ${pn(b.place)}을 본 사람이라면 우리 편이 될 수 있다."`
    : `${f.n}의 맹주 ${J(head.name, '이가')} 직접 찾아왔다. "${J(g ? g.n : '구무림', '과와')}의 싸움에 칼 한 자루가 아쉽다. 이름도 돈도 줄 수 없지만, 같은 원한은 나눌 수 있다."`;
  const opts = [['힘을 보탠다', `${g ? g.n : '저쪽'}의 원한`], ['거리를 둔다', '']];
  if (mine) opts.push(['사문에 알린다', `${f.n}의 원한`]);
  const i = yield { ask: `${f.n}의 손짓`, text, options: opts, major: true, who: head };
  I().say(P, text, 'big'); I().say(P, `▸ ${opts[i][0]}`, 'pick');
  if (i === 0) { T.backer = q.fid; I().meet(P, head, '동지'); head.bond += 15; I().repAdd(P, q.fid, 25); if (g) I().repAdd(P, g.id, -10); I().say(P, `${f.n}의 깃발 아래 이름을 올렸다.`, 'act'); mark(P, `${f.n}에 힘을 보탰다`); }
  else if (i === 2) { I().meet(P, head, '맞수'); I().repAdd(P, q.fid, -25); I().repAdd(P, g.id, 12); I().say(P, `사문에 알렸다. ${f.n}의 사람들은 나를 배신자라 부를 것이다.`, 'act'); }
  else { I().meet(P, head, '아는 사람'); I().say(P, `${J(head.name, '은는')} 아쉬운 얼굴로 돌아갔다. "언젠가는 편을 골라야 할 거다."`, 'muted'); }
  return true;
}

// ---------- 신구 갈등: 신흥 세력이 원한의 상대에게 칼을 든다 ----------
function stepFeuds(P) {
  const T = S(P), w = P.world; if (!w) return;
  for (const [fid, b] of Object.entries(T.born)) {
    const f = w.F[fid], g = w.F[b.grudge];
    if (!f || !f.alive || b.warSid || P.year - b.y < 2) continue;
    if (!g || !g.alive) { b.warSid = -1; continue; }
    if (f.war || g.war || P.R() >= 0.3) continue;
    f.war = { with: g.id, since: P.year, start: f.pow }; g.war = { with: f.id, since: P.year, start: g.pow };
    w.ev.push({ y: P.year, k: '전쟁', t: `${J(f.n, '과와')} ${g.n} 사이에 싸움이 붙었다.` });
    b.warSid = CH.link(P, '신구 갈등', b.type === '신무림' ? `${f.n}·${g.n} 신구 갈등` : `${f.n}의 복수전`, b.sid, { a: f.id, b: g.id });
    const text = b.type === '신무림'
      ? `${J(f.n, '이가')} ${g.n}의 산문 앞에 도전장을 꽂았다. "늙은 문파들은 물러나라." 구무림과 신무림이 맞붙는다.`
      : `${J(f.n, '이가')} ${g.n}의 분타를 불태웠다. ${b.place ? `${pn(b.place)}의 불길에 대한 대가` : '피의 값'}라 했다.`;
    I().say(P, text, 'world'); CH.tell(P, b.warSid);
    if (T.backer === fid && P.age >= 15) T.q.push({ k: 'call', fid, y: P.year });
  }
}
function* call(P, q) {
  const T = S(P), w = P.world, f = w.F[q.fid], b = T.born[q.fid]; if (!f || !f.alive || !b) return false;
  const g = w.F[b.grudge]; if (!g || !g.alive) return false;
  const head = CH.figure(P, f, 'head'), foe = CH.figure(P, g, P.R() < 0.5 ? 'elder' : 'star');
  const text = `${J(head.name, '이가')} 사람을 보냈다. "${g.n}과의 첫 싸움이다. 그쪽에서는 ${J(CH.tag(foe), '이가')} 나온다고 한다."`.replace(`${g.n}과의`, `${J(g.n, '과와')}의`);
  const opts = [['달려간다', '목숨을 건 싸움'], ['이번에는 빠진다', `${f.n}의 실망`]];
  const i = yield { ask: '신구의 첫 싸움', text, options: opts, major: true, who: foe };
  I().say(P, text, 'big'); I().say(P, `▸ ${opts[i][0]}`, 'pick');
  if (i === 1) { I().repAdd(P, q.fid, -10); if (head.bond != null) head.bond -= 10; I().say(P, '가지 않았다. 다음 날 들으니 맹의 젊은이 셋이 죽었다고 한다.', 'muted'); return true; }
  I().meet(P, foe, '맞수');
  const res = yield* I().fightAsk(P, foe, `${g.n}과의 싸움`.replace(`${g.n}과`, J(g.n, '과와')), { lethal: true });
  if (!P.alive) return true;
  if (res && res.win) { g.pow *= 0.85; f.pow *= 1.05; I().addFame(P, 150); head.bond += 15; I().say(P, `${J(foe.name, '을를')} 꺾었다. 「${f.n}에 그 사람이 있다」는 말이 강호에 퍼졌다.`, 'ok'); CH.link(P, '싸움', `${foe.name}과의 싸움`.replace(`${foe.name}과`, J(foe.name, '과와')), b.warSid > 0 ? b.warSid : b.sid); mark(P, `${g.n}의 ${J(foe.name, '을를')} 꺾었다`); }
  else { f.pow *= 0.95; I().say(P, '밀렸다. 맹의 깃발이 한 걸음 물러났다.', 'ng'); }
  return true;
}

// ---------- 몰락·봉문·멸문의 여파 ----------
function readFalls(P) {
  const T = S(P), w = P.world; if (!w) return;
  const ev = w.ev || [], from = T.evi == null ? ev.length : T.evi; T.evi = ev.length;
  const me = G.PLACES2[P.place];
  for (const e of ev.slice(from)) {
    if (!['멸문', '봉문', '잠적'].includes(e.k) || !e.f) continue;
    const f = w.F[e.f]; if (!f) continue;
    const foeId = T.foe[f.id] && P.year - T.foe[f.id].y <= 3 ? T.foe[f.id].id : null, foe = foeId && w.F[foeId];
    const pos = T.fpos[f.id] || f.home || (f.def && f.def.at), at = G.PLACES2[pos];
    const d = me && at ? dist(me, at) : 999;
    const born = T.born[f.id] || (foe && T.born[foe.id]);
    const warKey = foe && 'w:' + [f.id, foe.id].sort().join('-'), wst = warKey && T[warKey];
    const cause = born ? (born.warSid > 0 ? born.warSid : born.sid) : wst && wst.sid;
    const tie = (P.rep[f.id] || 0) !== 0 || P.bonds.some(b => b.alive && b.fid === f.id);
    if (!(d < 230 || cause || tie)) continue;
    const word = e.k === '멸문' ? (foe ? `${foe.n}에게 멸문당했다` : '끝내 멸문했다') : e.k === '봉문' ? '크게 꺾여 산문을 닫았다' : '흩어져 숨었다';
    const sid = CH.link(P, e.k, `${f.n} ${e.k}`, cause, { f: f.id, foe: foeId });
    const elder = S(P).cast[f.id + ':elder'], star = S(P).cast[f.id + ':star'];
    I().say(P, `${J(f.n, '이가')} ${word}.`, 'world');
    if (e.k === '멸문' && elder && elder.alive !== false) { elder.alive = false; elder.died = P.year; if (knew(P, elder)) I().say(P, `그 ${CH.tag(elder)}도 그날 산문 앞에서 죽었다고 한다.`, 'ng'); }
    CH.tell(P, sid);
    if (e.k !== '잠적' && d < 220 && P.age >= 12 && !(P.member && (P.member.fid === f.id || (foeId && P.member.fid === foeId)))) T.q.push({ k: 'survivor', fid: f.id, foe: foeId, sid, y: P.year, star: star && star.alive !== false });
  }
}
function* survivor(P, q) {
  const T = S(P), w = P.world, f = w.F[q.fid], foe = q.foe && w.F[q.foe];
  const n = CH.figure(P, f, 'star'); if (!n || n.alive === false) return false;
  const met = knew(P, n);
  const text = `${J(f.n, '이가')} 무너진 지 몇 달. 피투성이 젊은이가 문을 두드렸다. ${J(CH.tag(n), '이다')}.${met ? ' 예전에 본 얼굴이다.' : ''} ${foe ? `${foe.n}의 추격대가 뒤를 쫓고 있다.` : '쫓기고 있다.'}`;
  const opts = [['거두어 숨긴다', `${foe ? foe.n : '추격대'}의 원한`], ['노자를 쥐여 보낸다', '5냥'], ['쫓는 자들에게 넘긴다', '상금·악명']];
  const i = yield { ask: '살아남은 후기지수', text, options: opts, major: true, who: n };
  I().say(P, text, 'big'); I().say(P, `▸ ${opts[i][0]}`, 'pick');
  if (i === 0) {
    I().meet(P, n, '의탁'); n.bond += 30; T.ward = { id: n.id, fid: f.id, foe: q.foe, y: P.year, sid: q.sid };
    if (foe && P.R() < 0.4) { const hunter = CH.figure(P, foe, 'elder'); I().say(P, `사흘 뒤 ${J(CH.tag(hunter), '이가')} 고을에 나타났다. 집집을 뒤졌지만 끝내 찾지 못했다.`, 'act'); I().meet(P, hunter, '경계'); }
    I().say(P, `${J(n.name, '은는')} 상처가 아물 때까지 우리 집 광에서 지냈다. 밤마다 무너진 사문의 무공을 혼자 익혔다.`, 'ok'); mark(P, `무너진 ${f.n}의 ${J(n.name, '을를')} 숨겨 주었다`);
  } else if (i === 1) { P.wealth = Math.max(0, P.wealth - 5); I().meet(P, n, '아는 사람'); n.bond += 10; I().say(P, `${J(n.name, '은는')} 고개를 숙이고 어둠 속으로 사라졌다.`, 'muted'); }
  else { P.wealth += 20; I().addFame(P, 30, 'infamy'); I().meet(P, n, '원수'); n.alive = false; n.died = P.year; I().say(P, `상금 스무 냥. ${J(n.name, '은는')} 끌려가며 내 얼굴을 똑바로 보았다. 그 뒤로 소식이 없다.`, 'ng'); }
  return true;
}
// 거둔 후기지수가 자라 복수에 나선다
function* revenge(P) {
  const T = S(P), wd = T.ward, w = P.world; if (!wd || wd.done || P.year - wd.y < 4) return false;
  const n = P.bonds.find(b => b.id === wd.id); if (!n || n.alive === false) { wd.done = true; return false; }
  if (P.R() >= 0.35 && P.year - wd.y < 9) return false;
  wd.done = true;
  const f = w.F[wd.fid], foe = wd.foe && w.F[wd.foe];
  n.realm = Math.max(n.realm, Math.min(6, n.realm + 1)); n.shown = n.realm;
  if (!foe || !foe.alive) { I().say(P, `${J(n.name, '은는')} 원수가 먼저 무너졌다는 소식에 한참을 웃다가 울었다. 그리고 ${f ? f.n : '사문'}의 옛터로 떠났다.`, 'muted'); CH.link(P, '재건', `${n.name}의 귀향`, wd.sid); return false; }
  const target = CH.figure(P, foe, 'elder');
  const text = `${J(n.name, '이가')} ${P.year - wd.y}년 동안 갈아 온 칼을 꺼냈다. "${foe.n}에 가겠다. ${f ? f.n : '사문'}의 이름을 다시 걸려면 그 피부터 받아야 한다. ${J(CH.tag(target), '이가')} 그날 산문을 부순 자다."`;
  const opts = [['함께 간다', '목숨을 건다'], ['말린다', '풍모'], ['홀로 보낸다', '']];
  if (!P.arts.length || P.realm < 1 || P.flags.quiet || P.age < 15) opts.shift();
  const i = yield { ask: '복수의 칼', text, options: opts, major: true, who: n };
  I().say(P, text, 'big'); I().say(P, `▸ ${opts[i][0]}`, 'pick');
  const o = opts[i][0];
  if (o === '함께 간다') {
    I().meet(P, target, '원수');
    const res = yield* I().fightAsk(P, target, `${foe.n}의 산문`, { lethal: true });
    if (!P.alive) return true;
    if (res && res.win) { target.alive = false; target.died = P.year; foe.pow *= 0.7; foe.coh -= 15; I().addFame(P, 250); n.bond += 30; const sid = CH.link(P, '복수', `${n.name}의 복수`, wd.sid); I().say(P, `${J(target.name, '이가')} 쓰러졌다. ${J(n.name, '은는')} 무너진 사문의 이름을 소리 높여 불렀다. ${J(foe.n, '이가')} 휘청거린다.`, 'ok'); CH.tell(P, sid); mark(P, `${J(n.name, '과와')} 함께 ${foe.n}에 복수했다`); }
    else { I().say(P, '산문을 넘지 못했다. 둘 다 피를 쏟으며 물러났다.', 'ng'); }
  } else if (o === '말린다') { if (I().check(P, '풍모', 65, 0, '말리기').ok) { n.bond += 10; I().say(P, `${J(n.name, '은는')} 칼을 내려놓았다. "그럼 살아서 이름을 남기겠다."`, 'ok'); CH.link(P, '재건', `${n.name}의 새 길`, wd.sid); } else { wd.done = false; wd.y = P.year - 2; I().say(P, '"당신은 그날을 보지 못했다." 그는 듣지 않았다.', 'ng'); } }
  else if (P.R() < 0.5) { n.alive = false; n.died = P.year; I().say(P, `몇 달 뒤 소식이 왔다. ${J(n.name, '은는')} ${foe.n}의 산문 앞에서 죽었다.`, 'ng'); CH.link(P, '죽음', `${n.name}의 죽음`, wd.sid); }
  else { foe.pow *= 0.85; target.alive = false; target.died = P.year; const sid = CH.link(P, '복수', `${n.name}의 복수`, wd.sid); I().say(P, `${J(n.name, '이가')} 홀로 ${J(target.name, '을를')} 베었다는 소식이 강호를 흔들었다.`, 'world'); CH.tell(P, sid); }
  return true;
}

// ---------- 전쟁터의 이름난 사람 ----------
// 큰 전쟁의 소문에 앞장선 고수의 이름을 실어 둔다. 그 사람은 뒤에 다시 나온다
CH.rumorFigure = function (P, fr) {
  const T = S(P), f = fr.a && P.world && P.world.F[fr.a.id] ? fr.a : null; if (!f || fr.tier < 3 || T.rumFigY === P.year || P.R() >= 0.35) return;
  const n = CH.figure(P, f, fr.tier >= 3 ? 'ace' : 'elder'), g = fr.b;
  if (n.rumY != null && P.year - n.rumY < 10) return;
  n.rumY = T.rumFigY = P.year;
  I().say(P, `싸움의 앞줄에는 ${J(CH.tag(n), '이가')} 섰다고 한다.${g ? ` ${g.n} 쪽 무사 열을 혼자 베었다는 말도 돈다.` : ''}`, 'muted');
};
// 고을이 전장일 때 지키는 쪽의 장로·후기지수가 골목을 막아선다
CH.defender = function (P, fr, atkSide) {
  const def = atkSide === 0 ? fr.b : fr.a; if (!def || !P.world || !P.world.F[def.id]) return null;
  return CH.figure(P, def, P.R() < 0.5 ? 'elder' : 'star');
};

// ---------- 한 해 ----------
CH.year = function* (P, list, asked) {
  const T = S(P), w = P.world; if (!w) return asked;
  for (const fr of list) if (fr.a && fr.b && fr.key.startsWith('w:')) { T.foe[fr.a.id] = { id: fr.b.id, y: P.year }; T.foe[fr.b.id] = { id: fr.a.id, y: P.year }; T.fpos[fr.a.id] = fr.a.home || fr.at; T.fpos[fr.b.id] = fr.b.home || fr.at; }
  offscreenScars(P, list);
  readFalls(P);
  stepFeuds(P);
  // 신흥 세력이 일어선다(쑥대밭이 된 지 4~14년, 가까운 곳이거나 내가 맹세에 섰던 곳)
  const me = G.PLACES2[P.place];
  for (const sc of Object.values(T.scars)) {
    if (sc.rose || P.year - sc.y < 4 || P.year - sc.y > 14 || P.year - (T.lastRise ?? -99) < 15) continue; // 한 생에 신흥 세력은 15년에 하나꼴
    const at = G.PLACES2[sc.place], d = me && at ? dist(me, at) : 999;
    if (d > 320 && !sc.vowMe) continue;
    const p = 0.06 * (1 + (sc.vow || 0) * 0.5) * (T.seed != null ? 1.4 : 1) * (d < 160 ? 1.5 : 1);
    if (P.R() < p) { yield* rise(P, sc); if (sc.rose && sc.rose !== -1) T.lastRise = P.year; }
  }
  if (asked || T.lastY === P.year) return asked;
  // 미뤄 둔 사슬의 질문(손짓·첫 싸움·살아남은 후기지수), 그다음 복수, 그다음 쑥대밭 고을의 여파
  T.q = T.q.filter(q => P.year - q.y <= 3);
  const q = T.q.shift();
  if (q) { const fn = { invite, call, survivor }[q.k]; if (fn && (yield* fn(P, q))) { T.lastY = P.year; return true; } }
  if (yield* revenge(P)) { T.lastY = P.year; return true; }
  const sc = T.scars[P.place];
  if (sc && P.year - sc.y >= 1 && P.year - sc.y <= 9 && P.R() < 0.35 && P.year - (T.lastY ?? -99) >= 2) { if (yield* aftermath(P, sc)) { T.lastY = P.year; return true; } }
  return asked;
};
})(typeof window !== 'undefined' ? window : globalThis);
