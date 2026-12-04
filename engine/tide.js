// 28단계: 휩쓸리는 큰 사건(docs/p28-tide.md). 세력 갈등이 소속과 상관없이 고을과 사람을 덮친다.
// 전선(fronts) → 휩쓸림 세기(exposure) → 단계별 사건(먼 여파 · 가까움 · 이 고을 · 여파), 그리고 객잔 난투와 부서진 집.
(function (G) {
const LIFE = G.LIFE;
const I = () => LIFE._in;
const R3 = { 3: 300, 2: 160, 1: 90 }, W3 = { 3: 1, 2: 0.7, 1: 0.45 };
const SAEOE = new Set(['서역', '대막', '서장', '남만', '북해', '해동', '동영', '천축']);

const fx = P => (G.REGION_FX || {})[P.region] || { remote: 0.3, traffic: 0.8, front: {}, road: '큰길', hide: '산속', rogue: '산적', inn: '객잔' };
const pfx = P => (G.PLACE_FX || {})[(G.PLACES2[P.place] || {}).t] || [1, 1, 1, 1];
const here = P => G.PLACES2[P.place] || { x: 320, y: 260, n: '고을' };
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const pn = id => (G.PLACES2[id] || {}).n || '어느 고을';

// ---------- 1. 갈등 전선 ----------
function placesOf(w, f) { const ps = (f.places || []).filter(id => G.PLACES2[id]); if (ps.length) return ps; const at = f.home || (f.def && f.def.at); return at && G.PLACES2[at] ? [at] : []; }
function closest(P, ids) { const me = here(P); let best = null, bd = 1e9; for (const id of ids) { const d = dist(me, G.PLACES2[id]); if (d < bd) { bd = d; best = id; } } return best ? { id: best, d: bd } : null; }
function sizeTier(f) { const p = f.pow || 0; return p >= 60 ? 3 : p >= 25 ? 2 : 1; }
function pairKind(a, b) {
  const s = [a.t, b.t].sort().join('');
  if (a.cat === '세가' && b.cat === '세가') return '세가 전쟁';
  if (a.cat === '흑도' && b.cat === '흑도') return '흑도 전쟁';
  if (s === '마정') return '정마 충돌'; if (s === '사정') return '정사 충돌'; if (s === '마사') return '사마 충돌';
  if (s === '암정' || s === '암사' || s === '마암') return '암투';
  return '문파 분쟁';
}
function fronts(P) {
  const w = P.world, out = [], era = P.era || {};
  const me = here(P);
  const push = fr => { if (fr.at) { fr.d = dist(me, G.PLACES2[fr.at]); out.push(fr); } };
  // 천하 대전(시대 꼬리표)
  const big = { '정마대전의 한가운데': '정마대전', '혈겁이 휩쓰는 시기': '혈겁', '천하가 어지러운 전란기': '전란' }[era.label];
  if (w) {
    const live = w.list.filter(f => f.alive && f.state !== '멸문' && f.state !== '몰락');
    const seen = new Set();
    let jm = null, js = null;
    for (const a of live) {
      if (!a.war || seen.has(a.id)) continue;
      const b = w.F[a.war.with]; if (!b || !b.alive) continue; seen.add(a.id); seen.add(b.id);
      const pa = placesOf(w, a), pb = placesOf(w, b); if (!pa.length && !pb.length) continue;
      const ca = closest(P, pa.length ? pa : pb), cb = closest(P, pb.length ? pb : pa);
      const born = (P.tide && P.tide.born) || {}, at = ca.d < cb.d ? ca.id : cb.id, kind = born[a.id] || born[b.id] ? '신구 갈등' : pairKind(a, b), tier = Math.min(sizeTier(a), sizeTier(b)) + (Math.max(a.pow, b.pow) >= 80 ? 1 : 0);
      const fr = { key: 'w:' + [a.id, b.id].sort().join('-'), kind, tier: Math.min(3, Math.max(1, tier)), a, b, at, since: a.war.since };
      push(fr);
      if (kind === '정마 충돌' && (!jm || fr.d < jm.d)) jm = fr;
      if ((kind === '정사 충돌' || kind === '사마 충돌') && (!js || fr.d < js.d)) js = fr;
    }
    if (jm && js && jm.d < 200 && js.d < 200) push({ key: 'mix:' + jm.key, kind: '정사마 혼전', tier: 3, a: jm.a, b: jm.b, c: js.a.t === '사' ? js.a : js.b, at: jm.d < js.d ? jm.at : js.at, since: Math.max(jm.since, js.since) });
    if (big) {
      // 대전의 불길이 가장 가까운 곳: 정-마 전선이 있으면 그곳, 없으면 가장 센 마도·관부 세력의 땅
      const pick = big === '전란' ? null : live.filter(f => f.t === '마' && f.state !== '잠적').sort((x, y) => y.pow - x.pow)[0];
      const foe = pick ? closest(P, placesOf(w, pick)) : null;
      const at = jm ? jm.at : foe ? foe.id : nearestCity(P);
      push({ key: 'era:' + big, kind: big, tier: 3, a: jm ? jm.a : null, b: jm ? jm.b : pick, at, since: P.year });
    }
    // 내분: 최근 후계 다툼·갈라섬, 또는 무너지는 응집
    const ev = (w.ev || []).filter(e => (e.k === '후계분쟁' || e.k === '분열') && P.year - e.y <= 2 && e.f);
    for (const e of ev) { const f = w.F[e.f]; if (!f || !f.alive) continue; const c = closest(P, placesOf(w, f)); if (c) push({ key: 'in:' + f.id + ':' + e.y, kind: '내분', tier: f.pow >= 40 ? 2 : 1, a: f, at: c.id, since: e.y }); }
    for (const f of live) if (f.coh < 30 && !f.war) { const c = closest(P, placesOf(w, f)); if (c && c.d < 120) push({ key: 'in:' + f.id + ':coh', kind: '내분', tier: 1, a: f, at: c.id, since: P.year }); }
    // 암약: 살아 있는 암중 세력
    const T = P.tide || {};
    if (!(T.shadowEnd && P.year - T.shadowEnd < 12)) {
      let best = null; for (const f of live.filter(f => f.t === '암')) { const c = closest(P, placesOf(w, f)); if (c && (!best || c.d < best.c.d)) best = { f, c }; }
      if (best) push({ key: 'am', kind: '암약', tier: best.f.pow >= 25 ? 2 : 1, a: best.f, at: best.c.id, since: P.year, hidden: best.f.state === '잠적' });
    }
  } else if (big) push({ key: 'era:' + big, kind: big, tier: 3, at: nearestCity(P), since: P.year });
  // 고을 패권: 세계 시뮬레이션에서 거의 안 일어나는 흑도·세가끼리의 작은 다툼을 근처에서 만든다
  const loc = localFeud(P); if (loc) push(loc);
  return out;
}
function nearestCity(P) { const me = here(P); let best = P.place, bd = 1e9; for (const [id, p] of Object.entries(G.PLACES2)) if (p.t === '성' || p.t === '관문') { const d = dist(me, p); if (d < bd) { bd = d; best = id; } } return best; }
function localFeud(P) {
  const T = P.tide || (P.tide = {}), me = here(P);
  const cur = T.feud;
  if (cur && P.year - cur.since <= cur.len) return cur;
  if (cur && P.year - cur.since <= cur.len + 6) return null; // 한 번 끝나면 몇 해는 잠잠하다
  if (P.R() >= 0.2) return null;
  const alive = f => (I().factionAlive(P, f.id));
  const near = (G.FACTIONS || []).filter(f => alive(f) && G.PLACES2[f.at] && dist(me, G.PLACES2[f.at]) < 110);
  const blk = near.filter(f => f.cat === '흑도' || f.lad === 'bandit'), sega = near.filter(f => f.cat === '세가');
  const pool = [];
  if (blk.length >= 2) pool.push(['흑도 전쟁', blk]);
  if (sega.length >= 2) pool.push(['세가 전쟁', sega]);
  if (!pool.length) return null;
  const [kind, l] = I().pk(P, pool), a = I().pk(P, l), b = I().pk(P, l.filter(x => x !== a));
  const fr = T.feud = { key: 'loc:' + a.id + '-' + b.id + ':' + P.year, kind, tier: 1, a, b, at: P.place, since: P.year, len: 2 + Math.floor(P.R() * 3), local: true };
  fr.d = 0;
  return fr;
}

// ---------- 2·3. 휩쓸림 세기 ----------
function exposure(P, fr) {
  const F = fx(P), pm = pfx(P), me = here(P);
  let prox = Math.max(0, 1 - fr.d / R3[fr.tier]);
  if (fr.tier === 3 && !SAEOE.has(P.region) && !SAEOE.has((G.PLACES2[fr.at] || {}).r)) prox = Math.max(prox, 0.2);
  const col = ['정마대전', '혈겁', '전란', '정마 충돌', '정사 충돌', '사마 충돌', '정사마 혼전'].includes(fr.kind) ? 0 : ['흑도 전쟁', '세가 전쟁', '내분', '문파 분쟁', '암투', '신구 갈등'].includes(fr.kind) ? 1 : 2;
  const front = (F.front || {})[fr.kind] || 0;
  let e = W3[fr.tier] * prox * (1 - F.remote) * pm[col] * (1 + front);
  if (prox < 0.5) e *= 0.75 + 0.25 * F.traffic; // 먼 여파는 길이 많은 곳에 더 닿는다
  void me; return Math.min(1.2, e);
}
const reach = (E, d) => d < 25 || E > 0.42 ? 3 : E >= 0.2 ? 2 : 1;
const distWord = d => d < 25 ? '이 고을' : d < 110 ? '이웃 고을' : '먼 곳';

// ---------- 처지 ----------
function role(P, fr) {
  if (P.age < 15) return 'kid';
  const m = P.member;
  if (m && fr.a && m.fid === fr.a.id) return 'sideA';
  if (m && fr.b && m.fid === fr.b.id) return 'sideB';
  if (P.flags.quiet || !P.arts.length || P.realm < 1) return 'civil';
  return 'blade';
}
function sides(fr) {
  const a = fr.a, b = fr.b;
  const nm = f => f ? f.n : null;
  if (fr.kind === '정마대전') return [nm(a) || '정파 연합', nm(b) || '마교'];
  if (fr.kind === '혈겁') return ['정파의 추격대', nm(b) || '혈교의 무리'];
  if (fr.kind === '전란') return ['관군', '반란군'];
  if (fr.kind === '정사마 혼전') return [nm(a), nm(b), fr.c && fr.c.n];
  return [nm(a), nm(b)];
}
function soldier(P, fr, side, boss) {
  const s = sides(fr), org = s[side] || s[0] || '무리', f = side === 1 ? fr.b : fr.a;
  const roleName = fr.kind === '전란' ? (side ? '반란군 군졸' : '관군 군졸') : fr.kind === '혈겁' ? (side ? '혈교도' : '정파 무인') : boss ? `${org} 행동대장` : `${org} 무사`;
  const n = I().makeNpc(P, roleName, boss ? [0, 1] : [-1, 0], { band: boss ? [2, 4] : [1, 3] });
  n.org = org; if (f && f.id) { n.fid = f.id; n.home = f.home || (f.def && f.def.at); }
  if (boss) n.men = 8 + Math.floor(P.R() * 20);
  return n;
}
const mark = (P, s) => { if (P.events) P.events.push(`${P.age}세에 ${s}`); };

// ---------- 단계 사건 ----------
const KIND_WORD = {
  정마대전: ['정마대전', '정파와 마교의 큰 싸움'], 혈겁: ['혈겁', '피바람'], 전란: ['전란', '관군과 반란군의 싸움'],
  '정마 충돌': ['정마의 싸움', '정파와 마도의 싸움'], '정사 충돌': ['정사의 싸움', '정파와 사파의 싸움'], '사마 충돌': ['사마의 싸움', '사파와 마도의 싸움'],
  '정사마 혼전': ['정사마 혼전', '정·사·마가 뒤엉킨 싸움'], '세가 전쟁': ['세가의 전쟁', '세가끼리의 싸움'], '흑도 전쟁': ['흑도의 전쟁', '흑도 방파끼리의 이권 다툼'],
  '문파 분쟁': ['문파의 분쟁', '문파끼리의 다툼'], '신구 갈등': ['신구의 싸움', '구무림과 신무림의 싸움'], 암투: ['암투', '그림자 속의 싸움'], 내분: ['내분', '집안싸움'], 암약: ['수상한 일', '보이지 않는 손'],
};
function warName(fr) { const s = sides(fr); if (fr.kind === '정마대전' || fr.kind === '혈겁' || fr.kind === '전란') return KIND_WORD[fr.kind][0]; if (fr.kind === '내분') return `${s[0]}의 내분`; if (fr.kind === '정사마 혼전') return `${[s[0], s[1], s[2]].filter(Boolean).join('·')}의 혼전`; return s[1] ? `${I().J(s[0], '과와')} ${s[1]}의 싸움` : KIND_WORD[fr.kind][0]; }

function rumor(P, fr, E) {
  const F = fx(P), w = distWord(fr.d), nm = warName(fr);
  const t = w === '먼 곳'
    ? I().pk(P, [`${J2(F.road, '을를')} 타고 소식이 왔다. ${pn(fr.at)} 쪽에서 ${J2(nm, '이가')} 벌어졌다고 한다.`, `장터 사람들이 ${pn(fr.at)} 이야기로 수군거린다. ${J2(nm, '이가')} 났다고.`, `먼 ${pn(fr.at)}의 ${nm} 소식이 이 고을까지 흘러왔다.`])
    : w === '이웃 고을' ? I().pk(P, [`이웃 ${pn(fr.at)}에서 ${J2(nm, '이가')} 벌어졌다. 밤이면 그쪽 하늘이 붉다.`, `${pn(fr.at)}에서 쫓겨 온 사람들이 ${nm} 이야기를 한다. 남의 일 같지 않다.`])
    : I().pk(P, [`${J2(nm, '이가')} 이 고을까지 번졌다.`, `이 고을이 ${nm}의 한복판이 되었다.`]);
  I().say(P, t, E >= 0.3 ? 'world' : 'muted');
}

function* stage1(P, fr, r) {
  const F = fx(P), nm = warName(fr), J = I().J, pk = I().pk;
  const opts = [];
  const kinds = ['refugee', 'price', 'draft'];
  if (['merchant', 'cook'].includes(P.career) || (P.member && P.member.fid === 'escortunion')) kinds.push('price', 'price');
  let k = pk(P, kinds); if (k === P.tide.last1) k = pk(P, kinds);
  P.tide.last1 = k;
  if (k === 'refugee') {
    const text = pk(P, [`${J2(nm, '을를')} 피해 온 사람들이 ${J2(atText(P), '으로')} 밀려든다. 수레에 짐을 싣고 아이를 업은 행렬이 끝이 없다.`, `${pn(fr.at)} 쪽에서 피란민이 몰려왔다. 성벽 밑과 사당 처마 밑마다 사람이 누웠다.`]);
    opts.push(['곡식을 나눈다', '살림이 준다·인심을 얻는다'], ['문을 걸어 잠근다', '']);
    if (r !== 'kid' && r !== 'civil') opts.push(['피란민 속 다친 무인을 살핀다', '싸움의 소식을 듣는다']);
    if (r === 'kid') opts[0] = ['내 몫의 떡을 또래 피란 아이에게 준다', '배가 고프다'];
    const i = yield { ask: '피란민', text, options: opts, major: true };
    I().say(P, text, 'big'); I().say(P, `▸ ${opts[i][0]}`, 'pick');
    if (i === 0) { P.wealth = Math.max(0, P.wealth * 0.88 - 2); P.align = Math.min(100, P.align + 3); I().addFame(P, 15); I().say(P, pk(P, ['죽 한 그릇에 고개를 몇 번이나 숙이던 노인의 얼굴이 남았다.', '나눈 만큼 곳간이 비었지만 고을 사람들의 눈빛이 달라졌다.']), 'ok'); if (r === 'kid') { const n = I().makeNpc(P, '피란 온 아이', [0, 0], { martial: false }); n.age = P.age; I().meet(P, n, '동무'); } }
    else if (i === 2) { const n = soldier(P, fr, P.R() < 0.5 ? 0 : 1, false); n.alive = true; I().meet(P, n, '은인'); n.bond += 10; I().say(P, `${J(n.name, '은는')} 피 묻은 붕대를 감은 채 ${pn(fr.at)}의 싸움을 들려주었다. 은혜는 잊지 않겠다고 했다.`, 'ok'); }
    else I().say(P, pk(P, ['밤새 문밖에서 아이 우는 소리가 들렸다.', '문을 걸었다. 다음 날 아침 문 앞에 누가 놓고 간 짚신 한 켤레가 있었다.']), 'muted');
    return;
  }
  if (k === 'price') {
    const text = pk(P, [`${nm} 때문에 ${J2(F.road, '이가')} 끊겼다. 쌀값이 한 달 새 두 배로 뛰었다.`, `${J2(F.road, '이가')} 막혀 소금과 쌀이 들어오지 않는다. 장터 좌판이 반이나 비었다.`]);
    const trader = ['merchant', 'cook'].includes(P.career) || (P.member && P.member.fid === 'escortunion');
    opts.push(['허리띠를 졸라맨다', '살림이 준다']);
    if (trader) opts.push(['물건을 쟁여 비싸게 판다', '돈은 벌지만 원망을 산다'], ['먼 길로 돌아 물건을 들여온다', '위험하지만 이문이 크다']);
    else if (r !== 'kid') opts.push(['품을 팔아 먼 장까지 쌀을 사러 간다', '길에서 무슨 일을 당할지 모른다']);
    const i = r === 'kid' ? 0 : yield { ask: '끊긴 길', text, options: opts, major: true };
    I().say(P, text, 'big');
    if (r === 'kid') { P.wealth *= 0.9; I().say(P, '밥상의 죽이 묽어졌다. 어른들은 굶고 아이들 몫만 남겼다.', 'muted'); return; }
    I().say(P, `▸ ${opts[i][0]}`, 'pick');
    if (i === 0) { P.wealth *= 0.85; I().say(P, '한 끼를 줄였다. 길이 다시 열리기만 기다린다.', 'muted'); }
    else if (trader && i === 1) { P.wealth += 20 + P.wealth * 0.25; I().addFame(P, 20, 'infamy'); I().say(P, '창고가 돈이 되었다. 대신 저잣거리에서 나를 보는 눈이 차가워졌다.', 'ok'); }
    else {
      const ok = I().check(P, trader ? '지략' : '순발', 55, 0, '길');
      if (ok.ok) { P.wealth += trader ? 30 + P.wealth * 0.2 : 6; I().say(P, trader ? `샛길로 돌아 짐을 들여왔다. 이 난리에 물건이 있는 집은 우리뿐이다.` : '먼 장에서 쌀 두 말을 지고 왔다.', 'ok'); }
      else { P.wealth *= 0.7; I().hurtMe(P, 1); I().say(P, pk(P, [`길목에서 ${F.rogue}에게 짐을 털렸다.`, '패잔병 무리를 만나 짐을 버리고 달아났다.']), 'ng'); }
    }
    return;
  }
  // 징발·모병
  const s = sides(fr), who = fr.kind === '전란' ? '관아' : (s[0] || '무림맹');
  const text = fr.kind === '전란' ? pk(P, ['관아에서 장정과 곡식을 거두러 나왔다. 집마다 사내 하나씩을 내놓으라 한다.', '모병관이 북을 치며 들어왔다. 군량미도 집집마다 한 섬씩이다.'])
    : pk(P, [`${who}에서 사람이 와서 ${nm}에 쓸 돈과 사람을 걷는다.`, `${who}의 깃발을 든 무사들이 고을을 돌며 ${nm}에 나설 사람을 모은다.`]);
  if (r === 'kid') {
    const kin = (I().familyOf(P) || []).find(n => n.alive && !n.captive && n.home === P.place && n.sex === 'm' && (n.rels || []).some(x => /아버지|형|오라비|삼촌/.test(x)));
    I().say(P, text, 'big');
    if (kin) { I().say(P, `${J(kin.name, '이가')} 끌려가듯 따라나섰다. 대문 앞에서 오래 손을 흔들었다.`, 'ng'); kin.away = { y: P.year, why: nm }; mark(P, `${J(kin.name, '이가')} ${nm}에 끌려갔다`); }
    else I().say(P, '어른들이 곳간을 비워 곡식을 내주었다.', 'muted');
    P.wealth *= 0.85; return;
  }
  opts.push(['돈과 곡식을 내준다', '살림이 준다'], ['숨기고 버틴다', '들키면 매를 맞는다']);
  if (r !== 'civil') opts.push([`${who} 편에 서서 싸움에 나간다`, '이름을 얻거나 다친다']);
  const i = yield { ask: fr.kind === '전란' ? '징발' : '모병', text, options: opts, major: true };
  I().say(P, text, 'big'); I().say(P, `▸ ${opts[i][0]}`, 'pick');
  if (i === 0) { P.wealth *= 0.8; I().say(P, '곳간이 비었지만 집은 무사하다.', 'muted'); }
  else if (i === 1) { if (I().check(P, '지략', 50, 0, '숨기').ok) I().say(P, '쌀가마를 마루 밑에 묻고 아무것도 없다고 버텼다. 넘어갔다.', 'ok'); else { P.wealth *= 0.6; I().hurtMe(P, 1); I().say(P, '들켰다. 곡식을 몽땅 빼앗기고 매까지 맞았다.', 'ng'); } }
  else {
    const foe = soldier(P, fr, 1, false);
    const res = yield* I().fightAsk(P, foe, `${nm}의 싸움터`, { lethal: true });
    if (!P.alive) return;
    if (res && res.win) { I().addFame(P, 60); if (fr.a && fr.a.id) I().repAdd(P, fr.a.id, 8); if (fr.b && fr.b.id) I().repAdd(P, fr.b.id, -10); I().say(P, `${pn(fr.at)}의 싸움터에서 살아 돌아왔다. ${who}에서 내 이름을 적어 갔다.`, 'ok'); mark(P, `${nm}에 나가 싸웠다`); }
    else I().say(P, '싸움터는 생각과 달랐다. 겨우 몸만 빼 돌아왔다.', 'ng');
  }
}

function* stage2(P, fr, r) {
  const F = fx(P), nm = warName(fr), J = I().J, pk = I().pk, s = sides(fr);
  const k = pk(P, r === 'kid' ? ['flee', 'remnant'] : ['levy', 'side', 'remnant', 'flee']);
  if (k === 'levy') {
    const boss = soldier(P, fr, P.R() < 0.5 ? 0 : 1, true);
    const text = `${boss.org}의 무리가 ${nm}에 쓸 돈이라며 집집마다 보호비를 걷는다. ${J(boss.name, '이가')} 장부를 펴 들고 문을 두드린다.`;
    const opts = [['낸다', '살림이 크게 준다'], ['이웃과 함께 버틴다', '풍모. 실패하면 집이 상한다']];
    if (r === 'blade' || r === 'sideA' || r === 'sideB') opts.push(['칼로 쫓아낸다', '이기면 고을이 고마워한다']);
    const i = yield { ask: '전쟁 보호비', text, options: opts, major: true, who: boss };
    I().say(P, text, 'big'); I().say(P, `▸ ${opts[i][0]}`, 'pick'); I().meet(P, boss, '악연');
    if (i === 0) { P.wealth = P.wealth * 0.7 - 3; if (P.wealth < 0) P.wealth = 0; I().say(P, '돈을 냈다. 다음 달에도 오겠다며 웃고 갔다.', 'muted'); }
    else if (i === 1) { if (I().check(P, '풍모', 60, 0, '버티기').ok) { I().addFame(P, 30); I().say(P, '고을 사람들이 몽둥이를 들고 모였다. 무리는 침을 뱉고 물러갔다.', 'ok'); } else { ruin(P, 1, `${boss.org}의 무리가 문짝을 부수고 갔다`); P.wealth *= 0.8; } }
    else { const res = yield* I().fightAsk(P, boss, '보호비를 걷는 무리', { lethal: false }); if (!P.alive) return; if (res && res.win) { I().addFame(P, 80); if (boss.fid) I().repAdd(P, boss.fid, -15); I().say(P, '장부를 찢어 던졌다. 그날 저녁 고을 사람들이 술동이를 들고 찾아왔다.', 'ok'); } else { ruin(P, 1, '싸움 끝에 집 기둥이 부러졌다'); P.wealth *= 0.7; } }
    return;
  }
  if (k === 'side') {
    const env = soldier(P, fr, 0, true), other = s[1] || '저쪽';
    const text = `${env.org}에서 사람이 왔다. "${nm}에서 이 고을이 어느 편인지 분명히 하라. ${other}에 쌀 한 톨이라도 대면 적으로 친다."`;
    const opts = [[`${env.org} 편에 선다`, `${other}의 원한`], [`${other} 편에 줄을 댄다`, `${env.org}의 원한`], ['어느 편도 들지 않는다', '양쪽 다 의심한다']];
    const i = yield { ask: '편을 고르라', text, options: opts, major: true, who: env };
    I().say(P, text, 'big'); I().say(P, `▸ ${opts[i][0]}`, 'pick');
    const fa = fr.a && fr.a.id, fb = fr.b && fr.b.id;
    if (i === 0) { if (fa) I().repAdd(P, fa, 10); if (fb) I().repAdd(P, fb, -12); I().meet(P, env, '아는 사람'); I().say(P, `${env.org}의 표식을 대문에 걸었다. 이제 ${other}의 눈에는 적이다.`, 'act'); P.tide.lean = { fr: fr.key, side: 0 }; }
    else if (i === 1) { if (fb) I().repAdd(P, fb, 10); if (fa) I().repAdd(P, fa, -12); I().say(P, `밤중에 ${other} 쪽 사람과 술잔을 나눴다. 들키면 끝이다.`, 'act'); P.tide.lean = { fr: fr.key, side: 1 }; }
    else if (I().check(P, '풍모', 55, 0, '중립').ok) I().say(P, '고을 어른들과 함께 양쪽에 똑같이 쌀을 냈다. 겨우 둘 다 달랬다.', 'ok');
    else { ruin(P, 1, '편을 안 든다며 양쪽 무리가 번갈아 와서 행패를 부렸다'); }
    return;
  }
  if (k === 'remnant') {
    const n = soldier(P, fr, P.R() < 0.5 ? 0 : 1, false);
    const text = `${nm}에서 진 쪽 패잔병 하나가 ${r === 'kid' ? '헛간' : '우리 집 뒤뜰'}에 숨어들었다. ${n.org}의 옷을 입은 ${J(n.name, '이다')}. 피를 많이 흘렸다.`;
    const opts = [['숨겨 주고 상처를 싸맨다', '들키면 저쪽의 원한'], ['쫓는 쪽에 알린다', '상을 받는다'], ['모른 척한다', '']];
    if (r === 'kid') opts[1] = ['어른들에게 알린다', ''];
    const i = yield { ask: '숨어든 패잔병', text, options: opts, major: true, who: n };
    I().say(P, text, 'big'); I().say(P, `▸ ${opts[i][0]}`, 'pick');
    if (i === 0) { I().meet(P, n, '은인'); n.bond += 20; if (I().check(P, '지략', 50, 0, '숨기').ok) I().say(P, `사흘 밤을 숨겨 주었다. ${J(n.name, '은는')} 떠나며 "이 은혜는 목숨으로 갚겠다"고 했다.`, 'ok'); else { I().say(P, '추격대가 집을 뒤졌다. 겨우 둘러댔지만 집이 엉망이 되었다.', 'ng'); ruin(P, 1, '추격대가 집을 뒤엎었다'); } }
    else if (i === 1) { if (r !== 'kid') { P.wealth += 15; I().addFame(P, 15, 'infamy'); } I().meet(P, n, '원수'); I().say(P, r === 'kid' ? '어른들이 사람을 불러왔다. 끌려가던 사내가 나를 돌아보았다.' : `상금 열다섯 냥을 받았다. 끌려가던 ${n.name}의 눈빛이 오래 남았다.`, 'muted'); }
    else I().say(P, '다음 날 뒤뜰은 비어 있었다. 핏자국만 남았다.', 'muted');
    return;
  }
  // 피란 행렬
  const text = pk(P, [`${J2(nm, '이가')} 코앞까지 왔다는 소문이 돈다. 고을 사람들이 짐을 싸서 ${F.hide} 쪽으로 떠난다.`, `${J2(pn(fr.at), '이가')} 함락됐다는 소식에 고을이 술렁인다. 짐 싸는 집이 늘었다.`]);
  const opts = [[`식구와 함께 ${J2(F.hide, '으로')} 피한다`, '살던 곳을 떠난다'], ['남아서 집을 지킨다', '난리가 닥치면 위험하다']];
  const i = r === 'kid' ? (P.R() < 0.6 ? 0 : 1) : yield { ask: '피란', text, options: opts, major: true };
  I().say(P, text, 'big'); if (r !== 'kid') I().say(P, `▸ ${opts[i][0]}`, 'pick');
  if (i === 0) { P.wealth *= 0.85; P.tide.fled = { fr: fr.key, y: P.year, from: P.place }; I().moveTo(P, I().nearPlace(P, 120)); I().say(P, r === 'kid' ? `어른들 손에 이끌려 ${J2(I().atText(P), '으로')} 피란 갔다.` : `${J2(I().atText(P), '으로')} 피했다. 남은 집이 어찌 될지 모른다.`, 'act'); mark(P, `${J2(nm, '을를')} 피해 피란했다`); }
  else { P.tide.stay = P.year; I().say(P, '대문에 빗장을 걸었다. 텅 빈 고을에 개 짖는 소리만 남았다.', 'muted'); }
}

function* stage3(P, fr, r) {
  const F = fx(P), nm = warName(fr), J = I().J, pk = I().pk, s = sides(fr);
  const mSide = fr.kind === '혈겁' ? 1 : fr.a && fr.a.t === '마' ? 0 : fr.b && fr.b.t === '마' ? 1 : -1, demon = mSide >= 0;
  const k = P.tide.lastS3 === 'battle' ? pk(P, ['loot', 'occupy']) : pk(P, ['battle', 'battle', 'loot', 'occupy']);
  P.tide.lastS3 = k;
  const atk = soldier(P, fr, demon ? mSide : P.R() < 0.5 ? 0 : 1, true);
  if (k === 'occupy') {
    const text = `${nm} 끝에 ${atText(P)}의 주인이 바뀌었다. ${atk.org}의 깃발이 관아 앞에 꽂혔다. 새 주인은 첫날부터 세금을 갑절로 매겼다.`;
    const opts = [['세금을 낸다', '살림이 준다'], ['떠난다', '살던 곳을 떠난다']];
    if (r !== 'kid' && r !== 'civil') opts.push(['새 주인 밑에서 일을 얻는다', `${J2(atk.org, '과와')} 엮인다`]);
    const i = r === 'kid' ? 0 : yield { ask: '주인이 바뀐 고을', text, options: opts, major: true, who: atk };
    I().say(P, text, 'big'); if (r !== 'kid') I().say(P, `▸ ${opts[i][0]}`, 'pick');
    if (i === 0) { P.wealth *= 0.7; P.tide.tax = { y: P.year, org: atk.org }; I().say(P, r === 'kid' ? '어른들 얼굴이 어두워졌다. 밥상에서 고기가 사라졌다.' : '세금을 냈다. 장터에서 웃음소리가 줄었다.', 'muted'); }
    else if (i === 1) { I().moveTo(P, I().nearPlace(P, 120)); I().say(P, `${J2(I().atText(P), '으로')} 옮겼다.`, 'act'); }
    else { I().meet(P, atk, '아는 사람'); P.wealth += 10; if (atk.fid) I().repAdd(P, atk.fid, 10); I().addFame(P, 10, 'infamy'); I().say(P, `${atk.org}의 사람들 사이에서 일을 얻었다. 고을 사람들은 등 뒤에서 수군거린다.`, 'act'); }
    return;
  }
  const text = k === 'battle'
    ? pk(P, [`${J2(nm, '이가')} ${atText(P)}의 거리로 들이닥쳤다. 지붕 위로 사람이 날고 골목마다 칼날이 부딪친다.`, `새벽에 북소리가 났다. ${J(s[0] || '한쪽', '과와')} ${J2(s[1] || '다른 쪽', '이가')} 고을 한가운데서 맞붙었다. 장터가 불타기 시작한다.`])
    : demon ? pk(P, [`${atk.org}의 무리가 고을을 덮쳤다. 붉은 옷을 입은 자들이 집집마다 문을 부수고 사람을 끌어낸다.`, `밤안개 속에서 ${J2(atk.org, '이가')} 나타났다. 우물가에서 비명이 터졌다.`])
    : pk(P, [`싸움에서 이긴 ${atk.org}의 무리가 고을을 약탈한다. 곳간이 열리고 불길이 오른다.`, `${atk.org}의 졸개들이 승전의 값이라며 고을을 턴다.`]);
  const hero = k !== 'occupy' && LIFE.TCH ? LIFE.TCH.defender(P, fr, demon ? mSide : (atk.fid && fr.a && atk.fid === fr.a.id ? 0 : 1)) : null;
  const heroLine = hero && hero.fid !== atk.fid ? ` ${J2(LIFE.TCH.tag(hero), '이가')} 고을 사람들을 등 뒤에 두고 큰길을 막아섰다.` : '';
  const opts = [['식구를 데리고 뒷길로 피한다', '지략'], ['지붕 밑·광에 숨는다', '들키면 위험']];
  if (r === 'kid') opts[0] = ['어른 손을 잡고 달린다', '순발'];
  if (heroLine && r !== 'kid' && r !== 'civil') opts.push([`${hero.name} 곁에 서서 싸운다`, '함께 목숨을 건다']);
  if (r !== 'kid' && r !== 'civil') opts.push(['칼을 뽑고 막아선다', '목숨을 건다']);
  if (r === 'civil' && P.wealth >= 20) opts.push(['재물을 내밀고 목숨을 빈다', '살림을 거의 잃는다']);
  const i = yield { ask: k === 'battle' ? '고을이 전장이 되다' : demon ? `${atk.org}의 습격` : '약탈', text: text + heroLine, options: opts, major: true, who: atk };
  I().say(P, text + heroLine, 'big'); I().say(P, `▸ ${opts[i][0]}`, 'pick'); I().meet(P, atk, '습격자');
  if (LIFE.TCH) LIFE.TCH.scar(P, P.place, fr, atk.fid && P.world && P.world.F[atk.fid] || (demon ? (mSide ? fr.b : fr.a) : null) || { id: null, n: atk.org }, true);
  if (heroLine && opts[i][0] === `${hero.name} 곁에 서서 싸운다`) {
    const res = yield* I().fightAsk(P, atk, '큰길의 싸움', { lethal: true, forced: true });
    if (!P.alive) return;
    I().meet(P, hero, res && res.win ? '전우' : '은인'); hero.bond += res && res.win ? 25 : 15;
    if (res && res.win) { I().addFame(P, 160); if (atk.fid) I().repAdd(P, atk.fid, -20); if (hero.fid) I().repAdd(P, hero.fid, 15); I().say(P, `${J2(hero.name, '과와')} 등을 맞대고 큰길을 지켰다. 싸움이 끝나자 ${J2(hero.name, '이가')} 내 이름을 물었다.`, 'ok'); }
    else I().say(P, `쓰러진 나를 ${J2(hero.name, '이가')} 끌어내 살렸다. 그 빚을 잊을 수 없다.`, 'ng');
    ruin(P, 1, '싸우는 사이 집 담장이 무너졌다'); return;
  }
  if (heroLine && (r === 'kid' || r === 'civil') && P.R() < 0.5) { I().meet(P, hero, '은인'); hero.bond += 10; I().say(P, `${J2(hero.name, '이가')} 무너지는 담 밑에서 우리 식구를 끌어냈다. 그 얼굴을 잊지 못한다.`, 'ok'); }
  mark(P, k === 'battle' ? `${nm}의 싸움터가 된 고을에서 살아남았다` : `${atk.org}의 습격을 겪었다`);
  let safe;
  if (opts[i][0] === '칼을 뽑고 막아선다') {
    const res = yield* I().fightAsk(P, atk, k === 'battle' ? '골목의 싸움' : '습격대장', { lethal: true, forced: true });
    if (!P.alive) return; safe = res && res.win;
    if (safe) { I().addFame(P, 120); if (atk.fid) I().repAdd(P, atk.fid, -20); I().say(P, pk(P, ['골목 하나를 끝까지 지켰다. 그 뒤로 숨었던 사람들이 하나둘 나왔다.', `${J(atk.name, '을를')} 쓰러뜨리자 무리가 물러갔다. 고을 사람들이 내 이름을 불렀다.`]), 'ok'); ruin(P, 1, '싸우는 사이 집 담장이 무너졌다'); return; }
  } else if (opts[i][0] === '재물을 내밀고 목숨을 빈다') { P.wealth *= 0.2; safe = I().check(P, '풍모', 45, 0, '빌기').ok; }
  else safe = I().check(P, i === 0 ? (r === 'kid' ? '순발' : '지략') : '정신력', 50, 0, '피하기').ok;
  if (safe) { I().say(P, pk(P, ['연기 속을 빠져나왔다. 식구도 무사하다.', '숨죽인 채 하룻밤을 버텼다. 날이 밝자 무리는 떠나고 없었다.']), 'ok'); ruin(P, 1 + (P.R() < 0.4 ? 1 : 0), k === 'battle' ? '돌아와 보니 집 지붕이 내려앉았다' : '돌아와 보니 집이 털리고 문짝이 부서졌다'); P.wealth *= 0.8; return; }
  I().say(P, '길이 막혔다. 불길과 칼날 사이에서 식구와 흩어졌다.', 'ng');
  if (P.R() < 0.3 && I().loseFamily) I().loseFamily(P, `${nm}의 난리에`, atk);
  I().hurtMe(P, 2);
  ruin(P, 3, '집이 불타 무너졌다');
  P.wealth *= 0.4;
  if (P.R() < 0.06) I().die(P, `${nm}의 난리 속에서 목숨을 잃었다`, 'combat');
}

// 암약: 실종 → 독살·방화 → 정체
function* shadow(P, fr, r) {
  const T = P.tide, J = I().J, pk = I().pk, f = fr.a;
  let st = T[fr.key] = T[fr.key] || { stage: 0, y0: P.year };
  if (st.done) st = T[fr.key] = { stage: 0, y0: P.year, y: P.year }; // 몇 해 뒤 다시 시작되는 암약
  st.stage++;
  if (st.stage === 1) {
    const text = pk(P, ['고을에서 사람이 하나둘 사라진다. 떠돌이, 거지 아이, 밤늦게 다니던 술꾼.', '우물가 아낙들이 수군거린다. 이번 달에만 셋이 밤사이 없어졌다고.']);
    const opts = r === 'kid' ? [['어른들 말대로 해 지면 집에 있는다', ''], ['동무들과 사라진 아이를 찾아 나선다', '위험하다']] : [['모른 척한다', ''], ['뒤를 밟아 본다', '지략. 위험하다']];
    const i = yield { ask: '사라지는 사람들', text, options: opts, major: true };
    I().say(P, text, 'big'); I().say(P, `▸ ${opts[i][0]}`, 'pick');
    if (i === 1) { if (I().check(P, '지략', 60, 0, '뒤밟기').ok) { st.stage = 2; st.clue = true; I().say(P, '폐사당 뒤에서 낯선 문양이 새겨진 향로를 보았다. 누군가 밤마다 여기 모인다.', 'act'); } else { I().hurtMe(P, 1); I().say(P, '어둠 속에서 누가 뒤통수를 쳤다. 깨어나 보니 길바닥이었다.', 'ng'); } }
    return;
  }
  if (st.stage === 2) {
    const text = pk(P, ['고을 어른이 잔칫상에서 피를 토하고 쓰러졌다. 독이라는 말이 돈다.', `밤사이 ${P.region} 상단의 창고에 불이 났다. 불을 지른 자는 아무도 못 봤다.`, '관아의 포두가 우물에 빠져 죽었다. 사고라 하기엔 목에 손자국이 있다.']);
    I().say(P, text, 'big'); I().say(P, st.clue ? '폐사당의 그 문양이 머리에서 떠나지 않는다.' : '고을이 숨을 죽였다. 누구도 이웃을 믿지 않는다.', 'muted');
    return;
  }
  // 정체가 드러난다
  st.done = true; T.shadowEnd = P.year;
  const n = I().makeNpc(P, `${f ? f.n : '암중 세력'}의 밀사`, [0, 1], { band: [2, 5] }); n.org = f ? f.n : '정체 모를 무리'; if (f) n.fid = f.id;
  const text = `사라진 사람들, 독, 불. 모두 한 갈래였다. ${J(n.org, '이가')} 이 고을에 뿌리를 내리고 있었다. 그 끝에 ${J(n.name, '이가')} 서 있다.`;
  const opts = r === 'kid' ? [['어른들에게 본 것을 다 말한다', ''], ['입을 다문다', '']] : [['관아와 문파에 알린다', '살아남은 일당의 원한'], ['직접 쫓는다', '목숨을 건다'], ['입을 다문다', '']];
  if (r === 'civil') opts.splice(1, 1);
  const i = yield { ask: '보이지 않는 손', text, options: opts, major: true, who: n };
  I().say(P, text, 'big'); I().say(P, `▸ ${opts[i][0]}`, 'pick');
  if (opts[i][0] === '직접 쫓는다') { const res = yield* I().fightAsk(P, n, '암중의 밀사', { lethal: true }); if (!P.alive) return; if (res && res.win) { I().addFame(P, 150); I().say(P, `${J(n.name, '을를')} 쓰러뜨리자 품에서 명부가 나왔다. 고을 사람 여럿의 이름이 적혀 있었다.`, 'ok'); mark(P, `${n.org}의 밀사를 잡았다`); } else I().meet(P, n, '원수'); }
  else if (i === 0) { I().addFame(P, 40); I().meet(P, n, '원수'); I().say(P, r === 'kid' ? '어른들이 관아로 달려갔다. 그 뒤로 사람이 사라지는 일이 멎었다.' : '포졸들이 폐사당을 덮쳤다. 잔당 몇은 달아났다. 언젠가 나를 찾아올 것이다.', 'ok'); }
  else I().say(P, '입을 다물었다. 그해 겨울 고을을 떠나는 집이 늘었다.', 'muted');
}

// 내분: 한 세력이 두 쪽으로 갈라져 장터에서 칼을 뽑는다
function* rift(P, fr, r) {
  const f = fr.a, J = I().J, pk = I().pk, mine = P.member && P.member.fid === f.id;
  const fig = LIFE.TCH && P.world && P.world.F[f.id];
  const a = fig ? LIFE.TCH.figure(P, f, 'elder') : I().makeNpc(P, `${f.n} 장로파 무사`, [-1, 1], { band: [1, 4] }), b = fig ? LIFE.TCH.figure(P, f, 'star') : I().makeNpc(P, `${f.n} 소장파 무사`, [-1, 1], { band: [1, 4] }); a.org = b.org = f.n; a.fid = b.fid = f.id;
  const lead = fig ? ` 장로파는 ${J2(LIFE.TCH.tag(a), '이가')}, 소장파는 ${J2(LIFE.TCH.tag(b), '이가')} 이끈다.` : '';
  const text = mine
    ? `${J2(f.n, '이가')} 두 쪽으로 갈렸다. 장로파와 소장파가 서로를 배신자라 부른다. 오늘 연무장에서 ${J(a.name, '과와')} ${J(b.name, '이가')} 칼을 뽑았다. 모두가 나를 본다.`
    : pk(P, [`${f.n}의 집안싸움이 거리로 쏟아졌다. ${atText(P)} 장터 한복판에서 같은 옷을 입은 무사들이 칼을 겨눈다.`, `${f.n}의 후계 다툼이 끝내 피를 봤다. 객잔 앞에서 두 패가 맞붙어 좌판이 뒤집혔다.`]) + lead;
  const opts = mine ? [['장로파에 선다', '소장파의 원한'], ['소장파에 선다', '장로파의 원한'], ['둘 사이를 말린다', '풍모']] : [['멀찍이 피한다', ''], ['구경꾼들을 대피시킨다', '이름을 얻는다']];
  if (!mine && r === 'blade') opts.push(['둘 사이에 끼어들어 칼을 거둔다', '양쪽의 눈총']);
  const i = r === 'kid' ? 0 : yield { ask: mine ? '갈라진 사문' : `${f.n}의 내분`, text, options: opts, major: true, who: a };
  I().say(P, text, 'big'); if (r !== 'kid') I().say(P, `▸ ${opts[i][0]}`, 'pick');
  if (r === 'kid') { I().say(P, '어른 품에 안겨 골목으로 달아났다. 뒤에서 좌판 무너지는 소리가 났다.', 'muted'); return; }
  if (mine) {
    if (i < 2) { const foe = i === 0 ? b : a, fr2 = i === 0 ? a : b; I().meet(P, fr2, '동지'); I().meet(P, foe, '맞수'); const res = yield* I().fightAsk(P, foe, '동문끼리의 칼', { lethal: false }); if (!P.alive) return; if (res && res.win) { P.member.merit = (P.member.merit || 0) + 20; I().say(P, `내가 선 쪽이 이겼다. 그러나 같은 밥을 먹던 얼굴들이 등을 돌렸다.`, 'act'); } else I().say(P, '내가 선 쪽이 밀렸다. 사문 안에서 내 자리가 위태롭다.', 'ng'); }
    else if (I().check(P, '풍모', 65, 0, '중재').ok) { I().addFame(P, 60); P.member.merit = (P.member.merit || 0) + 30; I().say(P, '두 사람 사이에 섰다. "사부님 앞에서도 이럴 텐가." 칼끝이 내려갔다.', 'ok'); }
    else I().say(P, '말이 먹히지 않았다. 양쪽 모두 나를 기회주의자라 불렀다.', 'ng');
    return;
  }
  if (i === 1) { I().addFame(P, 30); I().say(P, '좌판 밑의 아이와 노인을 끌어냈다. 장터 사람들이 고개를 숙였다.', 'ok'); }
  else if (i === 2) { const res = yield* I().fightAsk(P, a, '남의 집안싸움', { lethal: false }); if (!P.alive) return; if (res && res.win) { I().addFame(P, 90); I().repAdd(P, f.id, -5); I().say(P, `${f.n} 사람들이 칼을 거뒀다. 고마워하는 눈빛은 아니었다.`, 'ok'); } else ruin(P, 1, '휘말린 싸움에 가게 차양이 무너졌다'); }
  else I().say(P, '멀리 돌아갔다. 다음 날 장터에는 핏자국과 부서진 좌판만 남았다.', 'muted');
}

// 고을 패권(흑도·세가끼리): 거리 싸움과 상납
function* feud(P, fr, r) {
  const J = I().J, pk = I().pk, a = fr.a, b = fr.b, sega = fr.kind === '세가 전쟁';
  const na = I().makeNpc(P, sega ? `${a.n} 무사` : `${a.n} 행동대장`, [0, 1], { band: [1, 4] }); na.org = a.n; na.fid = a.id;
  const text = sega
    ? pk(P, [`${J(a.n, '과와')} ${b.n}의 다툼이 이 고을까지 번졌다. 두 집안 무사들이 다리 하나를 두고 대치한다.`, `${a.n}의 공자가 ${b.n} 사람에게 맞아 죽었다는 소문이 돈다. 두 세가가 칼을 갈고 있다.`])
    : pk(P, [`${J(a.n, '과와')} ${J(b.n, '이가')} 나루와 장터의 이권을 두고 붙었다. 밤마다 골목에서 칼부림이 난다.`, `${b.n}의 졸개가 ${a.n}의 도박장에 불을 질렀다. 다음 날 ${b.n}의 객잔이 부서졌다. 고을이 둘로 갈렸다.`]);
  const opts = [['문을 닫고 지나가길 기다린다', ''], [`${a.n}에 상납하고 보호를 받는다`, `${b.n}의 눈총`]];
  if (r === 'blade' || r === 'sideA' || r === 'sideB') opts.push(['두 패 모두 고을에서 쫓아낸다', '둘 다 적이 된다']);
  if (r === 'kid') { I().say(P, text, 'big'); I().say(P, '어른들이 해 지기 전에 아이들을 불러들였다. 밤새 골목에서 쇠 부딪치는 소리가 났다.', 'muted'); if (P.R() < 0.3) ruin(P, 1, '싸움에 휘말려 집 담장이 무너졌다'); return; }
  const i = yield { ask: sega ? '세가의 다툼' : '흑도의 전쟁', text, options: opts, major: true, who: na };
  I().say(P, text, 'big'); I().say(P, `▸ ${opts[i][0]}`, 'pick');
  if (i === 0) { if (P.R() < 0.35) ruin(P, 1, '골목 싸움 끝에 우리 집 대문이 부서졌다'); else I().say(P, '몇 해 같은 한 철이 지났다. 장터 가게 셋이 문을 닫았다.', 'muted'); P.wealth *= 0.9; }
  else if (i === 1) { P.wealth *= 0.8; I().repAdd(P, a.id, 6); I().repAdd(P, b.id, -8); I().meet(P, na, '아는 사람'); I().say(P, `${a.n}의 표식을 받았다. ${b.n} 졸개들이 우리 집 앞을 지날 때마다 침을 뱉는다.`, 'act'); }
  else { const res = yield* I().fightAsk(P, na, '흑도의 골목 싸움', { lethal: true }); if (!P.alive) return; if (res && res.win) { I().addFame(P, 120); I().repAdd(P, a.id, -15); I().repAdd(P, b.id, -10); I().say(P, '두 패의 행동대장을 차례로 꺾었다. 고을에 한동안 칼 소리가 멎었다.', 'ok'); mark(P, '고을의 흑도 다툼을 끝냈다'); } else ruin(P, 2, '싸움에 진 밤, 놈들이 집에 불을 놓았다'); }
}

// ---------- 4. 부서진 집 ----------
function ruin(P, dmg, why) {
  const T = P.tide || (P.tide = {});
  const prev = T.ruin && !T.ruin.fixed ? T.ruin.dmg : 0;
  T.ruin = { dmg: Math.min(3, Math.max(prev, dmg) + (prev ? 1 : 0)), y: P.year, at: P.place, why };
  I().say(P, `${why}. ${['', '고칠 데가 생겼다.', '집이 반쯤 부서졌다.', '집이 거의 다 무너졌다.'][T.ruin.dmg]}`, 'ng');
  if (P.house && T.ruin.dmg >= 2) P.house.w = Math.max(0, P.house.w * (1 - 0.15 * T.ruin.dmg));
  if (['cook', 'merchant'].includes(P.career) && P.biz) P.biz = Math.max(0, P.biz - (T.ruin.dmg >= 2 ? 1 : 0));
}
function* repair(P) {
  const T = P.tide, rv = T && T.ruin; if (!rv || rv.fixed || P.year === rv.y) return false;
  if (rv.at !== P.place) { rv.fixed = P.year; return false; } // 떠났으면 집은 남겨 둔 셈
  P.wealth = Math.max(0, P.wealth - rv.dmg); // 고치기 전엔 살림이 샌다
  if (P.age < 15) { if (P.year - rv.y >= 2) { rv.fixed = P.year; I().say(P, '어른들이 품앗이로 집을 다시 세웠다. 새 서까래 냄새가 났다.', 'muted'); } return false; }
  const cost = [0, 8, 30, 90][rv.dmg];
  const opts = [['손수 고친다', '한 해 품이 든다'], [`돈을 들여 고친다`, `${cost}냥`], ['떠난다', '살던 곳을 버린다']];
  if (P.wealth < cost) opts[1] = ['빚을 내 고친다', '살림이 쪼들린다'];
  const text = `${rv.why}. 그 집이 아직 그대로다. ${['', '문짝과 담장', '지붕과 기둥', '타다 남은 뼈대'][rv.dmg]}만 덩그러니 남았다.`;
  const i = yield { ask: '부서진 집', text, options: opts, major: rv.dmg >= 2 };
  I().say(P, text, 'muted'); I().say(P, `▸ ${opts[i][0]}`, 'pick');
  rv.fixed = P.year;
  if (i === 0) { if (I().check(P, '근력', 40 + rv.dmg * 10, 0, '집수리').ok) I().say(P, pk2(P, ['이웃들이 하나둘 거들러 왔다. 가을이 오기 전에 지붕을 다시 얹었다.', '서툰 망치질로 기둥을 세웠다. 비뚤어졌지만 내 손으로 세운 집이다.']), 'ok'); else { I().hurtMe(P, 1); I().say(P, '서까래를 올리다 떨어졌다. 집은 겨우 비만 피하게 되었다.', 'ng'); } }
  else if (i === 1) { P.wealth -= cost; if (P.wealth < 0) { P.debt = (P.debt || 0) - P.wealth; P.wealth = 0; I().say(P, '빚을 내 목수를 불렀다. 집은 섰지만 빚이 남았다.', 'muted'); } else I().say(P, '목수를 불러 집을 새로 세웠다.', 'ok'); }
  else { I().moveTo(P, I().nearPlace(P, 100)); I().say(P, `부서진 집을 두고 ${J2(I().atText(P), '으로')} 옮겼다.`, 'act'); }
  return true;
}
const pk2 = (P, l) => I().pk(P, l);

// ---------- 4. 객잔 난투 ----------
const BRAWL = [
  { k: 'drunk', ask: '객잔의 시비', text: (P, n, F) => `${F.inn}에서 술에 취한 무인 둘이 시비가 붙었다. 하나가 탁자를 걷어차자 ${J2(n.name, '이가')} 칼집을 풀었다. 술잔이 날아다닌다.` },
  { k: 'young', ask: '세가 공자의 행패', text: (P, n, F) => `${F.inn}에 ${n.org}의 공자가 시종을 끌고 들어왔다. 자리를 내놓으라며 노인의 상을 엎고, 점소이의 뺨을 때린다.` },
  { k: 'side', ask: '한 객잔의 정과 사', text: (P, n, F) => `비 때문에 ${F.inn}에 정파 무사들과 사파 무리가 함께 들었다. 누가 먼저 젓가락을 던졌는지는 아무도 모른다. ${J2(n.name, '이가')} 의자를 집어 든다.` },
  { k: 'chop', ask: '젓가락 한 짝', text: (P, n, F) => `${F.inn} 구석에서 혼자 국수를 먹던 늙은이에게 왈패 다섯이 시비를 건다. 늙은이는 젓가락만 만지작거린다.` },
  { k: 'debt', ask: '빚쟁이 무리', text: (P, n, F) => `${F.inn}에 몽둥이를 든 빚쟁이 무리가 들이닥쳤다. ${J2(n.name, '이가')} 주인을 끌어내며 가게를 부수기 시작한다.` },
];
const J2 = (w, p) => I().J(w, p);
function* brawl(P, own) {
  const F = fx(P), pk = I().pk, J = I().J, b = pk(P, BRAWL);
  const segaF = (G.FACTIONS || []).filter(f => f.cat === '세가' && I().factionAlive(P, f.id));
  const nearSega = segaF.filter(f => G.PLACES2[f.at] && dist(here(P), G.PLACES2[f.at]) < 160);
  const org = b.k === 'young' ? (pk(P, nearSega.length ? nearSega : segaF) || { n: '남궁세가' }) : null;
  const role = { drunk: '취한 낭인', young: '세가 공자', side: P.R() < 0.5 ? '사파 무리 우두머리' : '정파 무사', chop: '젓가락 든 노인', debt: '빚쟁이 왈패 두목' }[b.k];
  const n = I().makeNpc(P, role, b.k === 'chop' ? [1, 3] : [-1, 1], b.k === 'chop' ? { band: [3, 6], shownLow: true } : {});
  if (org) { n.org = org.n; n.fid = org.id; n.home = org.at; }
  const text = (own ? '내 가게에서 일이 났다. ' : '') + b.text(P, n, F);
  const kid = P.age < 15, armed = P.arts.length && P.realm >= 1 && !P.flags.quiet;
  const opts = [['술잔을 들고 구경한다', '튀는 것에 맞을 수 있다'], ['슬쩍 빠져나간다', '']];
  if (!kid) opts.push(['말린다', '풍모']);
  if (armed) opts.push([b.k === 'chop' ? '왈패들을 대신 쫓아낸다' : '끼어든다', '싸움']);
  const i = yield { ask: b.ask, text, options: opts, who: n };
  I().say(P, text, 'big'); I().say(P, `▸ ${opts[i][0]}`, 'pick');
  P.tide.brawls = (P.tide.brawls || 0) + 1;
  const pick = opts[i][0];
  if (b.k === 'chop' && pick !== '왈패들을 대신 쫓아낸다') { I().say(P, `눈 깜짝할 새였다. 왈패 다섯이 손목을 감싸 쥐고 나뒹굴었다. 늙은이는 젓가락을 내려놓고 국숫값을 놓고 나갔다.`, 'act'); I().meet(P, n, '스쳐 간 고수'); return; }
  if (pick === '슬쩍 빠져나간다') { I().say(P, pk(P, ['문을 나서는 등 뒤로 탁자 부서지는 소리가 났다.', '창문으로 넘어 나왔다. 계산은 안 했다.']), 'muted'); if (own) ruin(P, 1, '돌아와 보니 가게 탁자와 문짝이 박살 나 있었다'); return; }
  if (pick === '술잔을 들고 구경한다') { if (P.R() < 0.3) { I().hurtMe(P, 1, { part: '이마' }); I().say(P, '날아온 술병에 이마를 맞았다.', 'ng'); } else I().say(P, pk(P, ['구경값으로는 싸게 먹혔다. 술맛이 좋았다.', '탁자가 둘 부서지고 싸움은 끝났다. 주인이 울상이다.']), 'muted'); if (own) ruin(P, 1, '가게 탁자와 문짝이 박살 났다'); return; }
  if (pick === '말린다') { if (I().check(P, '풍모', 55, 0, '말리기').ok) { I().addFame(P, 15); I().meet(P, n, '아는 사람'); I().say(P, '술 한 동이를 내 돈으로 내놓으며 사이에 섰다. 칼이 칼집으로 돌아갔다.', 'ok'); P.wealth = Math.max(0, P.wealth - 1); } else { I().hurtMe(P, 1); I().say(P, '말리던 내 턱에 주먹이 날아왔다.', 'ng'); if (own) ruin(P, 1, '가게가 엉망이 되었다'); } return; }
  const res = yield* I().fightAsk(P, n, b.ask, { lethal: false });
  if (!P.alive) return;
  if (res && res.win) {
    I().addFame(P, b.k === 'young' ? 70 : 35);
    if (b.k === 'young' && org) { I().repAdd(P, org.id, -12); I().meet(P, n, '원수'); I().say(P, `${n.org}의 공자를 객잔 바닥에 눕혔다. 박수가 터졌다. 공자는 "두고 보자"는 말을 남기고 시종에게 업혀 나갔다.`, 'ok'); }
    else { I().meet(P, n, P.R() < 0.5 ? '맞수' : '아는 사람'); I().say(P, pk(P, ['상대를 문밖으로 내던졌다. 주인이 술값을 받지 않았다.', '싸움이 끝나자 상대가 피 묻은 입으로 웃으며 술잔을 내밀었다.']), 'ok'); }
    if (P.R() < 0.5) { const pay = 2 + Math.floor(P.R() * 6); P.wealth = Math.max(0, P.wealth - pay); I().say(P, `부서진 탁자와 술독 값으로 ${pay}냥을 물어 주었다.`, 'muted'); }
  } else { I().say(P, '바닥에 나뒹굴었다. 술값까지 뒤집어썼다.', 'ng'); P.wealth = Math.max(0, P.wealth - 3); if (b.k === 'young' && org) I().meet(P, n, '원수'); }
  if (own) ruin(P, 1, '싸움판이 된 가게가 박살 났다');
}

// ---------- 한 해 ----------
function* year(P) {
  if (!P.alive || P.age < 6 || P.captivity || P.jail) return;
  const T = P.tide || (P.tide = {});
  if (yield* repair(P)) { if (!P.alive) return; }
  const inChain = !!(P.chain && !P.chain.paused), closed = P.plan === '폐관';
  // 전선을 고르고 가장 센 것 하나만
  const list = fronts(P).map(fr => (fr.E = exposure(P, fr), fr)).filter(fr => fr.E > 0.02);
  // 처음 닿는 전선은 소문으로 알린다(소속 세력의 전쟁은 소집령이 알린다)
  for (const fr of list) {
    const st = T[fr.key] || (T[fr.key] = { stage: 0, y0: P.year });
    if (!st.sid && LIFE.TCH && fr.kind !== '암약' && fr.kind !== '내분' && (fr.tier >= 2 || fr.local || fr.kind === '신구 갈등')) { const b = T.born && ((fr.a && T.born[fr.a.id]) || (fr.b && T.born[fr.b.id])); st.sid = b && b.warSid > 0 && fr.kind === '신구 갈등' ? b.warSid : LIFE.TCH.link(P, '전쟁', warName(fr), b ? (b.warSid > 0 ? b.warSid : b.sid) : null, { at: fr.at }); }
    if (!st.heard && fr.E >= 0.08 && fr.kind !== '암약' && !(P.member && ((fr.a && P.member.fid === fr.a.id) || (fr.b && P.member.fid === fr.b.id)))) { st.heard = P.year; rumor(P, fr, fr.E); if (LIFE.TCH) LIFE.TCH.rumorFigure(P, fr); }
  }
  // 오래된 전선 기억을 지운다
  for (const k of Object.keys(T)) if (T[k] && T[k].y0 != null && !list.some(fr => fr.key === k) && P.year - T[k].y0 > 15) delete T[k];
  list.sort((x, y) => y.E - x.E);
  let asked = false;
  // 큰 사건의 연쇄(engine/tide_chain.js): 쑥대밭 → 원한 → 신흥 세력 → 신구 갈등 → 몰락·멸문 → 복수
  if (LIFE.TCH) { asked = yield* LIFE.TCH.year(P, list, asked); if (!P.alive) return; }
  // 이미 시작된 암약은 다른 전선과 따로 이어진다(실종 → 독살·방화 → 정체)
  const am = list.find(x => x.kind === '암약'), ams = am && T[am.key];
  if (am && ams.stage > 0 && !ams.done && P.year - (ams.y ?? -99) >= 2 && P.R() < 0.5 && (!inChain || P.R() < 0.3)) {
    ams.y = P.year; T.lastY = P.year; asked = true;
    yield* shadow(P, am, role(P, am)); if (!P.alive) return;
    if (ams.done) delete T[am.key];
  }
  // 해마다 오는지는 가장 센 전선이 정하고, 무엇이 오는지는 전선 세기에 비례해 고른다(큰 전쟁만 되풀이되지 않게, 고을 다툼·내분·암약도 온다)
  const cand = asked ? [] : list.filter(x => !(x.kind === '암약' && T[x.key] && T[x.key].stage > 0));
  const top = cand.length ? cand[0].E : 0;
  const fr = cand.length ? I().wpick(P, cand.filter(x => x.E >= top * 0.3), x => x.E * (x.local ? 2.2 : x.kind === '내분' || x.kind === '암약' ? 1.4 : 1)) : null;
  if (fr) fr.Etop = top;
  if (fr && !asked) {
    const st = T[fr.key], cap = reach(fr.E, fr.d), r = role(P, fr);
    const p = Math.min(0.6, 0.55 * fr.Etop) * (st.stage >= cap ? 0.3 : 1) * (P.year - (T.lastFY ?? -99) < 2 ? 0 : 1) * (P.year - (st.y ?? -99) < 3 ? 0.3 : 1);
    const strong = cap >= 3 && fr.E > 0.6;
    if ((!inChain && !closed) || strong) {
      if (P.R() < p) {
        T.lastY = T.lastFY = P.year; st.y = P.year; asked = true;
        if (fr.kind === '암약') yield* shadow(P, fr, r);
        else if (fr.kind === '내분') yield* rift(P, fr, r);
        else if (fr.local) yield* feud(P, fr, r);
        else {
          const s = fr.d < 40 && P.R() < 0.75 ? cap : st.stage === 0 ? (cap >= 3 && P.R() < 0.5 ? 2 : 1) : Math.min(cap, st.stage + (cap >= 3 && P.R() < 0.4 ? 2 : 1)); st.stage = Math.max(st.stage, s); // 싸움터 한복판이면 곧바로 덮친다
          if (r === 'sideA' || r === 'sideB') { if (s >= 3) yield* stage3(P, fr, r); else asked = false; } // 내 세력의 싸움터 소집은 기존 소집령이 맡는다. 고을이 휘말릴 때만
          else if (s === 1) yield* stage1(P, fr, r);
          else if (s === 2) yield* stage2(P, fr, r);
          else yield* stage3(P, fr, r);
          T.n = (T.n || 0) + 1; if (s >= 3) T.n3 = (T.n3 || 0) + 1;
        }
        if (!P.alive) return;
      }
    }
  }
  // 여파: 끌려간 식구가 돌아오거나 돌아오지 못한다
  for (const n of (I().familyOf(P) || [])) if (n.away && P.year - n.away.y >= 2 && P.R() < 0.4) {
    const why = n.away.why; n.away = null;
    if (P.R() < 0.35) { n.alive = false; n.died = P.year; I().say(P, `${why}에 나갔던 ${J2(n.name, '이가')} 끝내 돌아오지 못했다. 같이 갔던 이웃이 낡은 짚신 한 짝을 건넸다.`, 'ng'); mark(P, `${J2(n.name, '을를')} ${why}에 잃었다`); }
    else I().say(P, `${why}에 끌려갔던 ${J2(n.name, '이가')} 다리를 절며 돌아왔다. 밤마다 잠꼬대로 누군가의 이름을 부른다.`, 'muted');
  }
  // 피란 갔다가 돌아오기
  if (T.fled && P.year - T.fled.y >= 2 && P.place !== T.fled.from && P.age < 15) { const from = T.fled.from; T.fled = null; I().moveTo(P, from); I().say(P, `난리가 잦아들어 ${J2(I().atText(P), '으로')} 돌아왔다. 고을의 절반이 비어 있었다.`, 'muted'); }
  // 객잔 난투: 성·진, 또는 떠도는 사람
  if (!asked || P.R() < 0.3) {
    const pt = (G.PLACES2[P.place] || {}).t, F = fx(P), pm = pfx(P);
    const roam = /유람|협행/.test(P.plan || ''), own = P.career === 'cook';
    const pb = 0.13 * F.traffic * pm[3] * (roam ? 1.8 : 1) * (own ? 1.5 : 1) * (P.age < 15 ? 0.25 : 1) * (closed ? 0.2 : 1) * (inChain ? 0.4 : 1);
    if ((pt === '성' || pt === '진' || roam || own) && T.brawlY !== P.year && P.R() < pb) { T.brawlY = P.year; yield* brawl(P, own && P.R() < 0.5); }
  }
}

function atText(P) { return I().atText(P); }

LIFE.TIDE = { fronts, exposure, year, ruin, brawl, role, _h: { warName, sides, soldier } };
})(typeof window !== 'undefined' ? window : globalThis);
