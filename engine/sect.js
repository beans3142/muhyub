// 문파 운영(2026-12-03, docs/인연-대사-문파-작업정리.md T1). 내가 세운 문파(P.force.kind === '문파')를 해마다 꾸린다.
// 조직: 다섯 당(집법·전공·약당·외당·장경각)과 장로원, 일대·이대·삼대 제자, 이름 있는 제자(직접 거둔 아이)와 그 스승.
// 해마다 결정 하나: 당주·장로 임명, 대량 영입·직접 영입(스승 지정), 영약 제작과 분배, 무공 전수 범위, 교습 배정, 문파의 사건.
// 결정이 교습의 질(q)을 바꾸고, q가 승급과 평균 경지를 끌어올린다. 사람마다 말투는 engine/bondev.js의 voice를 따른다.
(function () {
const S = LIFE.SECT = {};
const I = () => LIFE._in;
const pk = (P, a) => a[Math.floor(P.R() * a.length)];
const J = (w, p) => I().J(w, p);
const hn = (P, s) => (LIFE.ORG && LIFE.ORG.hallText ? LIFE.ORG.hallText(P, s) : s); // 26단계: 고른 체제의 기관 이름으로 부른다
const say = (P, s, k) => I().say(P, hn(P, s), k || 'bond', P.month);
const tsum = (P, k) => I().fxAll(P, 'check').reduce((a, c) => a + ((c && c[k]) || 0), 0);
const toneOf = n => (LIFE.talkTone ? LIFE.talkTone(n) : 'plain');
const voice = (P, n) => (LIFE.BE && LIFE.BE.voice ? LIFE.BE.voice(P, n) : '');
const gain = (P, n, why) => I().gainTrait(P, n, why);
const HALLS = [['집법당', '규율과 상벌'], ['전공당', '무공 교습'], ['약당', '영약과 치료'], ['외당', '바깥일과 살림'], ['장경각', '비급 관리']];
// 자리와 성정의 궁합: 냉정·오만은 집법, 따뜻함은 교습, 수줍음은 서고, 놀림은 바깥일
const FIT = { 집법당: { cold: 2, proud: 1, warm: -1, tease: -1 }, 전공당: { warm: 2, plain: 1, cold: -1, proud: 0 }, 약당: { shy: 1, warm: 1, plain: 1, proud: -1 }, 외당: { tease: 2, warm: 1, proud: 1, shy: -2 }, 장경각: { shy: 2, cold: 1, plain: 1, tease: -1 } };
const fitOf = (hall, n) => ((FIT[hall] || {})[toneOf(n)] || 0) + ((n.realm || 0) >= 3 ? 1 : 0) + (n.fitB || 0);
const FIT_WORD = v => v >= 3 ? '자리에 꼭 맞는다' : v >= 2 ? '잘 맞는다' : v >= 1 ? '무난하다' : v >= 0 ? '조금 어긋난다' : '맞지 않는다';
const TEMPER_W = { warm: '따뜻한', cold: '냉정한', proud: '자존심 센', shy: '수줍은', tease: '넉살 좋은', plain: '무던한' };

function org(P) {
  const f = P.force; if (!f || f.kind !== '문파') return null;
  if (!f.org) {
    const g1 = Math.round(f.men * 0.08), g2 = Math.round(f.men * 0.25);
    f.org = { halls: {}, elders: [], gen: [0, g1, g2, Math.max(0, f.men - g1 - g2)], direct: [], pills: 0, great: 0, teach: null, share: null, made: 0, since: P.year, seen: {} };
  }
  const o = f.org; o.gen[3] = Math.max(0, f.men - o.gen[1] - o.gen[2]);
  return o;
}
S.org = org;
const byId = (P, id) => id === 'me' ? null : P.bonds.find(b => b.id === id && b.alive);
const people = (P, o) => [...Object.values(o.halls), ...o.elders].map(id => byId(P, id)).filter(Boolean);
const costMul = P => Math.max(0.6, 1 - tsum(P, '제약') / 50);
const sectName = P => P.force.name;
const title = P => (LIFE.forceTitle && LIFE.forceTitle(P)) || '문주';

// ---------- 교습의 질 ----------
function teachQ(P, o) {
  let q = 0.5;
  const head = byId(P, o.halls.전공당);
  if (o.teach === 'me') q = 1 + P.realm * 0.15;
  else if (o.teach === 'hall' && head) q = 0.6 + (head.realm || 0) * 0.12 + fitOf('전공당', head) * 0.1;
  else if (o.teach === 'hire') q = 0.8 + P.realm * 0.05;
  else if (o.teach === 'senior') q = 0.45;
  q *= 1 + tsum(P, '교습') / 60;
  q += { 전체: 0.3, 일대: 0.15, 친전: 0.05 }[o.share] || 0;
  if (o.art) q += 0.15;
  { const lib = byId(P, o.halls.장경각); if (lib) q += fitOf('장경각', lib) * 0.05; } // 장경각주가 맞으면 구결 정리가 낫다
  return q;
}
S.teachQ = teachQ;

// ---------- 해마다 ----------
S.year = function* (P) {
  const o = org(P); if (!o || !P.alive || P.captivity) return;
  const f = P.force, i = I();
  if (!o.seen.found && P.year > o.since) { o.seen.found = 1; gain(P, '개파의 고난', `${sectName(P)}의 첫 해를 버텼다.`); }
  // 승급: 교습의 질만큼 삼대가 이대로, 이대가 일대로 오른다
  const q = teachQ(P, o);
  const up3 = Math.floor(o.gen[3] * Math.min(0.25, 0.05 * q * (1 + tsum(P, '통솔') / 60)));
  const up2 = Math.floor(o.gen[2] * Math.min(0.15, 0.025 * q * (1 + tsum(P, '통솔') / 60)));
  o.gen[3] -= up3; o.gen[2] += up3 - up2; o.gen[1] += up2;
  f.avg = Math.min(P.realm, (f.avg || 1) + 0.04 * q);
  if (o.teach === 'me') { P.qi = (P.qi || 0) * 0.985; i.grow(P, '이해', 0.02); }
  if (o.teach === 'hire') P.wealth = Math.max(0, P.wealth - Math.max(1, P.realm) * 0.5);
  // 외당주가 살림을 맡으면 들어오는 돈이 있다
  { const h = byId(P, o.halls.외당); if (h) P.wealth += Math.max(0, f.men * 0.01 * (1 + fitOf('외당', h) * 0.3)); }
  if (f.men >= 100 && !o.seen.hundred) { o.seen.hundred = 1; gain(P, '백 명의 사부', `${sectName(P)}의 문도가 백을 넘었다.`); }
  // 이름 있는 제자들의 한 해
  for (const id of o.direct.slice()) {
    const n = P.bonds.find(b => b.id === id); if (!n || !n.alive) { o.direct = o.direct.filter(x => x !== id); continue; }
    const m = n.mst === 'me' ? null : byId(P, n.mst), mr = m ? (m.realm || 0) : P.realm;
    const mq = n.mst === 'me' ? 1 + tsum(P, '교습') / 40 : 0.7 + (m ? fitOf('전공당', m) * 0.1 + (m.bond || 0) / 300 : 0);
    if ((n.realm || 0) < mr && P.R() < (0.1 + (n.tal || 1) * 0.06) * mq) {
      n.realm = (n.realm || 0) + 1; n.g = i.COMMON_GRADE[n.realm]; n.capR = Math.max(n.capR ?? 0, n.realm); n.shown = n.realm;
      say(P, `${n.mst === 'me' ? '친전제자' : `${m ? m.name + ' 문하의' : ''} 제자`} ${J(n.name, '이가')} ${i.REALMS[n.realm]}에 올랐다. ${voice(P, n)}`, 'ok');
      if (n.realm >= 3 && n.mst === 'me') gain(P, '친전제자를 길러 낸 자', `친전제자 ${J(n.name, '이가')} ${i.REALMS[n.realm]}에 올랐다.`);
      if (n.realm >= 3 && n.byEye) gain(P, '인재를 알아보는 눈', `직접 거둔 ${J(n.name, '이가')} 크게 자랐다.`);
      if (n.realm > P.realm && n.mst === 'me') gain(P, '제자를 넘겨준 스승', `${J(n.name, '이가')} 나를 넘어섰다.`);
    }
    n.age = n.age || 14;
  }
  if (P.R() > 0.8) return;
  // 결정 하나
  const l = [];
  const vacant = HALLS.filter(([h]) => !byId(P, o.halls[h]));
  if (vacant.length && f.men >= 12) l.push([appoint, 3]);
  if (f.men >= 60 && o.elders.filter(id => byId(P, id)).length < 4) l.push([elder, 1.2]);
  l.push([massRecruit, 1]);
  l.push([directRecruit, o.pendingKid ? 3 : 1.1]);
  if (byId(P, o.halls.약당) || ((P.skill && P.skill.doctor) || 0) >= 100) l.push([pills, 1]);
  if (!o.share || (P.created || []).length > (o.sharedN || 0)) l.push([share, 1.2]);
  l.push([teach, o.teach ? 0.3 : 2]);
  if (o.elders.filter(id => byId(P, id)).length >= 2 && !o.seen.faction) l.push([faction, 0.8]);
  const law = byId(P, o.halls.집법당), lawF = law ? Math.max(-1, fitOf('집법당', law)) : -0.5; // 집법당이 맞으면 사고와 배신이 준다
  if (o.gen[1] > 0) l.push([mishap, Math.max(0.2, 0.7 - lawF * 0.15)]);
  const odd = HALLS.map(([h]) => [h, byId(P, o.halls[h])]).filter(([h, n]) => n && fitOf(h, n) < 0);
  if (odd.length) l.push([function* (P, o) { yield* misfit(P, o, odd); }, 1.2]);
  if (['일대', '전체'].includes(o.share) && people(P, o).some(n => (n.bond || 0) < 40) && !o.seen.betray) l.push([betray, Math.max(0.15, 0.5 - lawF * 0.1)]);
  if (P.year - o.since < 10) l.push([challenge, 0.7]); // 「새로 생긴 문파」 텃세는 개파 뒤 열 해까지만(원장 L-A421)
  if (P.year - o.since >= 3) l.push([diplomacy, 0.9]); // 이웃 문파와의 외교
  if ((P.year - o.since) % 10 === 0 && P.year > o.since) l.push([anniversary, 4]);
  const pick = i.wpick(P, l, x => x[1]);
  yield* pick[0](P, o);
};

// 묻고 고르는 틀(자동 진행이면 무작위)
function* ask(P, title, text, n, opts) {
  const l = opts.filter(x => !x.need || x.need(P));
  if (!l.length) return;
  text = hn(P, text); const ch = P.auto ? LIFE.autoPick(P, l) : yield { ask: hn(P, title), text, month: P.month, who: n || null, options: l.map(x => [hn(P, x.t), hn(P, typeof x.h === 'string' ? x.h : x.h || '')].concat(x.fore ? ['fore'] : [])) };
  say(P, text, 'bond'); say(P, `▸ ${l[ch].t}`, 'pick');
  yield* l[ch].go(P);
}
function cands(P, o, k) {
  const i = I(), used = new Set([...Object.values(o.halls), ...o.elders]);
  const l = P.bonds.filter(b => b.alive && !b.captive && !used.has(b.id) && (b.age || 20) >= 18 && b.rels.some(r => ['제자', '수하', '벗', '의형제', '사형', '사제', '사저', '사매', '동료', '문도', '옛 동문'].includes(r))).sort((a, b) => (b.realm - a.realm) || (b.bond - a.bond)).slice(0, 2);
  while (l.length < k) { const n = i.makeNpc(P, pk(P, ['찾아온 무인', '떠돌던 검객', '은퇴한 표두', '몰락한 세가의 무인']), [-2, 0], { martial: true }); n.age = Math.max(n.age || 30, 26); n.out = 1; l.push(n); }
  return l;
}
function seat(P, o, n, post) {
  const i = I();
  if (!P.bonds.includes(n)) { i.meet(P, n, '문도'); n.bond = Math.max(n.bond || 0, 25); }
  else if (!n.rels.includes('문도') && !n.rels.includes('제자')) n.rels.push('문도');
  n.sectPost = post; n.title = `${sectName(P)}의 ${post === '장로' ? '장로' : post + '주'}`; n.org = sectName(P);
}

// ---------- 문파 외교(하면 좋을 것 12) ----------
// 이웃 문파와 혼약, 교류 비무, 동맹, 견제. 정사가 같은 쪽과는 손잡기 쉽고, 다른 쪽과는 날이 선다
function* diplomacy(P, o) {
  const i = I(), side = i.sideOf(P), f = P.force;
  const near = i.nearFactions(P, x => x.lad === 'sect' || x.lad === 'clan' || x.lad === 'gang', 260).filter(x => !(o.ties || {})[x.id]);
  if (!near.length) return;
  const g = pk(P, near), same = g.t === side || (side === '중' && g.t !== '마'), ties = o.ties || (o.ties = {});
  const kind = same ? pk(P, ['marry', 'spar', 'ally']) : pk(P, ['spar', 'check', 'check']);
  const dirs = o.direct.map(id => byId(P, id)).filter(n => n && (n.age || 14) >= 17);
  if (kind === 'marry' && dirs.length) {
    const d = pk(P, dirs);
    yield* ask(P, '혼약 제의', `${g.n}에서 사람이 왔다. "${sectName(P)}의 ${J(d.name, '과와')} 저희 가주의 ${d.sex === 'f' ? '아들' : '딸'}을 맺어 두 집안의 정을 잇고 싶습니다." ${J(d.name, '이가')} 문 뒤에서 숨을 죽이고 있다.`, d, [
      { t: '받아들인다', h: '두 문파가 혼맹을 맺는다', go: function* (P) { ties[g.id] = 'marry'; d.bond = (d.bond || 0) + (P.R() < 0.6 ? 8 : -6); (f.allies = f.allies || []).push({ k: '동맹', fid: g.id, n: g.n, y: P.year }); say(P, `혼례 날 두 문파의 깃발이 한 마당에 섰다. ${J(g.n, '과와')} 혼맹을 맺었다. ${J(d.name, '이가')} 가마에 오르기 전 내게 절을 올렸다.`, 'ok'); i.addFame(P, 20); i.addAch(P, '문파 동맹'); } },
      { t: `${d.name}에게 먼저 묻는다`, go: function* (P) { const yes = P.R() < 0.5 + (toneOf(d) === 'warm' ? 0.2 : 0); if (yes) { ties[g.id] = 'marry'; (f.allies = f.allies || []).push({ k: '동맹', fid: g.id, n: g.n, y: P.year }); d.bond = (d.bond || 0) + 12; say(P, `${J(d.name, '이가')} 얼굴을 붉히며 고개를 끄덕였다. 혼맹이 맺어졌다. 제 뜻을 물어 준 것을 평생 고마워했다.`, 'ok'); i.addAch(P, '문파 동맹'); } else { ties[g.id] = 'cool'; d.bond = (d.bond || 0) + 10; say(P, `${J(d.name, '이가')} 고개를 저었다. 정중히 거절했다. ${g.n}의 사자는 서운한 얼굴로 돌아갔다.`, 'muted'); } } },
      { t: '거절한다', go: function* (P) { ties[g.id] = 'cool'; say(P, `"아직 이르오." 사자는 예를 갖춰 물러갔지만 ${g.n}과의 사이는 한동안 서먹했다.`.replace(`${g.n}과의`, `${J(g.n, '과와')}의`), 'muted'); } },
    ]);
  } else if (kind === 'ally' || kind === 'marry') {
    yield* ask(P, '동맹 제의', `${g.n}의 장로가 찾아왔다. "요즘 산 아래가 시끄럽습니다. 서로 등을 맡기면 어떻겠소." 함께 지키면 든든하지만, 그쪽 싸움에 끌려갈 수도 있다.`, null, [
      { t: '동맹을 맺는다', go: function* (P) { ties[g.id] = 'ally'; (f.allies = f.allies || []).push({ k: '동맹', fid: g.id, n: g.n, y: P.year }); f.men += Math.round(f.men * 0.05); say(P, `${J(g.n, '과와')} 동맹을 맺었다. 동맹의 이름을 보고 찾아온 문도가 몇 늘었다.`, 'ok'); i.addAch(P, '문파 동맹'); } },
      { t: '교류만 하자고 한다', go: function* (P) { ties[g.id] = 'friend'; o.gen[3] += 2; say(P, '해마다 서로의 제자들을 보내 배우게 하기로 했다. 칼은 섞되 운명은 섞지 않는다.', 'ok'); } },
      { t: '거절한다', go: function* (P) { ties[g.id] = 'cool'; say(P, `정중히 거절했다. 장로는 잠시 말이 없다가 포권했다. "그 말씀, 산 아래에 그대로 전하겠소." 그 뒤로 ${g.n}의 사람들은 장날에 마주쳐도 먼저 인사하지 않았다.`, 'muted'); } },
    ]);
  } else if (kind === 'spar') {
    const champ = dirs[0];
    yield* ask(P, '교류 비무', `${J(g.n, '이가')} 교류 비무를 청해 왔다. 양쪽 일대제자 셋씩 나와 겨룬다. ${same ? '서로 배우자는 자리다.' : '말은 교류지만 실은 서로의 칼을 재 보자는 자리다.'}`, champ || null, [
      { t: '받아들인다', go: function* (P) { const w = P.R() < 0.4 + ((f.avg || 1) - 2) * 0.1 + (champ ? 0.1 : 0) + teachQ(P, o) * 0.1; ties[g.id] = same ? 'friend' : 'rival'; if (w) { i.addFame(P, 30); o.gen[2] += 3; say(P, `세 판 가운데 두 판을 이겼다.${champ ? ` 마지막 판의 ${J(champ.name, '이가')} 큰 박수를 받았다.` : ''} ${sectName(P)}의 이름을 듣고 입문하겠다는 아이들이 늘었다.`, 'ok'); if (champ) champ.bond = (champ.bond || 0) + 6; } else { say(P, `세 판을 다 졌다. 문도들이 고개를 들지 못했다. 그날 밤 연무장에 불이 꺼지지 않았다.`, 'ng'); f.avg = Math.min(P.realm, (f.avg || 1) + 0.05); } } },
      { t: '때가 아니라며 미룬다', go: function* (P) { say(P, `${J(g.n, '이가')} 겁을 먹었다고 떠들었다. 문도들의 어깨가 처졌다.`, 'muted'); } },
    ]);
  } else {
    yield* ask(P, '이웃의 견제', `${J(g.n, '이가')} ${sectName(P)}의 문도가 장터에서 행패를 부렸다는 소문을 퍼뜨린다. 우리 제자를 받던 마을 하나가 그쪽으로 돌아섰다. ${g.t === '마' ? '마도의 무리답게 뒤에서 칼을 간다.' : ''}`, null, [
      { t: '사람을 보내 소문을 바로잡는다', h: '언변', go: function* (P) { if (i.check(P, '언변', 50).ok) { say(P, '마을 어른들을 모아 사실을 밝혔다. 소문을 퍼뜨린 쪽이 오히려 웃음거리가 되었다.', 'ok'); i.addFame(P, 15); ties[g.id] = 'rival'; } else { say(P, '말은 길었지만 사람들은 믿고 싶은 것을 믿었다.', 'ng'); f.men = Math.max(2, f.men - 3); ties[g.id] = 'rival'; } } },
      { t: '산문 앞까지 찾아가 따진다', h: '위압', go: function* (P) { if (i.check(P, '위압', 55).ok) { say(P, `${g.n}의 산문 앞에서 이름을 걸고 섰다. 아무도 나오지 않았다. 그 뒤로 소문은 잦아들었다.`, 'ok'); i.addFame(P, 20); } else { say(P, '그쪽 장로가 나와 맞섰다. 말이 칼이 되기 직전에 물러났다. 원한이 하나 생겼다.', 'ng'); } ties[g.id] = 'feud'; } },
      { t: '무시하고 우리 일을 한다', go: function* (P) { say(P, '대꾸하지 않았다. 몇 해 지나 소문은 저절로 사그라들었다. 다만 빠져나간 마을은 돌아오지 않았다.', 'muted'); f.men = Math.max(2, f.men - 2); ties[g.id] = 'cool'; } },
    ]);
  }
}

// ---------- 맞지 않는 자리(C1) ----------
// 성정과 어긋난 당주는 그 당의 일을 꼬이게 한다. 갈아 앉히거나, 다독여 맞춰 가거나, 그대로 둔다
const MISFIT = { 집법당: n => `집법당에서 벌이 들쭉날쭉하다는 말이 돈다. ${J(n.name, '은는')} 제자들을 다그치지 못하고, 다그칠 때는 엉뚱한 아이를 친다.`, 전공당: n => `전공당 아이들이 ${n.name} 앞에서 주눅이 들었다. 가르침은 맞는데 아무도 묻지를 않는다.`, 약당: n => `약당의 약재 장부가 맞지 않는다. ${J(n.name, '은는')} 약재상과 다투느라 솥을 비워 둔 날이 많다.`, 외당: n => `외당에 들어오는 돈이 줄었다. ${J(n.name, '은는')} 장사꾼들 앞에서 말이 막힌다고 한다.`, 장경각: n => `장경각 책이 제자리에 없다. ${J(n.name, '은는')} 책보다 연무장을 더 좋아한다.` };
function* misfit(P, o, odd) {
  const [hall, n] = pk(P, odd), i = I();
  const text = `${MISFIT[hall](n)} ${voice(P, n)}`;
  yield* ask(P, '맞지 않는 자리', text, n, [
    { t: '다른 사람으로 갈아 앉힌다', h: '자리가 빈다. 당사자는 서운해한다', go: function* (P) { delete o.halls[hall]; n.sectPost = null; n.title = `${sectName(P)}의 문도`; n.bond = (n.bond || 0) - 8; say(P, `${J(n.name, '을를')} ${hall}주에서 내렸다. ${toneOf(n) === 'proud' ? `${J(n.name, '이가')} 이를 악물었다. "…알겠습니다."` : `${J(n.name, '이가')} 오히려 짐을 내려놓은 얼굴이었다.`} 자리는 맞는 사람을 기다린다.`, 'muted'); } },
    { t: '불러서 그 당의 일을 함께 짚어 준다', h: '언변·용인', go: function* (P) { if (i.check(P, '언변', 50, tsum(P, '용인') / 2 + tsum(P, '통솔') / 3).ok) { n.fitB = (n.fitB || 0) + 2; n.bond = (n.bond || 0) + 6; say(P, `밤늦게까지 ${J(n.name, '과와')} ${hall}의 일을 하나하나 짚었다. 이튿날부터 ${J(n.name, '이가')} 자기 방식대로 일을 풀기 시작했다. 사람은 자리에 맞춰 자라기도 한다.`, 'ok'); } else { n.fitB = (n.fitB || 0) + 1; say(P, `이야기는 길었지만 ${J(n.name, '은는')} 고개만 끄덕였다. 그래도 조금은 나아졌다.`, 'muted'); } } },
    { t: '그대로 맡겨 둔다', go: function* (P) { n.bond = (n.bond || 0) + 2; if (hall === '외당') P.wealth = Math.max(0, P.wealth - Math.max(1, P.force.men * 0.02)); o.gen[1] = Math.max(0, o.gen[1] - (hall === '전공당' ? 1 : 0)); say(P, `${J(n.name, '은는')} 믿어 준 것을 고마워했다. 다만 ${hall}의 일은 한동안 더 꼬였다.`, 'muted'); } },
  ]);
}
// ---------- 당주 임명 ----------
// 고르는 칸마다 그 사람이 누구인지(나와의 사이·경지·성정)와 앉히면 어떻게 될 것 같은지 한 줄(2026-12-09 사용자: "장무도를 앉힌다"만 떠서
// 누구를 골라야 할지 알 수 없었다). 앞일은 성정과 자리의 궁합(FIT)으로 어림하고, 용인술이 있으면 궁합을 딱 잘라 말한다
const HALL_FORE = {
  집법당: ['벌을 엄하고 고르게 세울 것 같다', '무난히 규율을 지킬 것 같다', '제자들을 다그치지 못해 벌이 들쭉날쭉할 것 같다'],
  전공당: ['아이들이 스스럼없이 묻고 배울 것 같다', '무난히 가르칠 것 같다', '가르침은 맞아도 아이들이 주눅 들 것 같다'],
  약당: ['약재 장부와 솥을 꼼꼼히 챙길 것 같다', '무난히 약당을 꾸릴 것 같다', '약재상과 다투느라 솥을 비워 둘 것 같다'],
  외당: ['장사꾼들과 말이 잘 통해 바깥 돈줄이 늘 것 같다', '무난히 바깥일을 볼 것 같다', '장사꾼들 앞에서 말이 막혀 들어오는 돈이 줄 것 같다'],
  장경각: ['책을 제자리에 두고 꼼꼼히 지킬 것 같다', '무난히 서고를 지킬 것 같다', '책보다 연무장을 좋아해 서고가 어지러워질 것 같다'],
};
// 궁합 0(성정이 자리와 상관없는 사람)은 맡기는 하되 겉돈다(appoint의 v < 1과 같은 결과), 그 밑은 그 자리의 탈이 난다(MISFIT)
const KNOWN_REL = ['제자', '의형제', '사형', '사제', '사저', '사매', '벗', '옛 동문', '동료', '수하', '문도'];
function whoIs(P, n) {
  const rel = n.out ? (n.role || '찾아온 무인') : `내 ${KNOWN_REL.find(r => n.rels.includes(r)) || '사람'}`;
  const bond = !n.out && LIFE.BOND_STAGE ? `, ${LIFE.BOND_STAGE(n.bond || 0)}` : '';
  return `${rel}${bond}. ${n.age ? LIFE.ageWord(n.age) + ' ' : ''}${I().REALMS[n.realm || 0]}, ${TEMPER_W[toneOf(n)] || '무던한'} 사람${n.out ? '. 밖에서 모셔 온다(돈이 든다)' : ''}`;
}
function hallHint(P, hall, n, eye) {
  const v = fitOf(hall, n), f = HALL_FORE[hall] || ['잘 맡을 것 같다', '무난할 것 같다', '자리에 겉돌 것 같다'];
  const fore = v >= 2 ? f[0] : v >= 1 ? f[1] : v >= 0 ? '맡기는 하겠지만 자리에 어딘가 겉돌 것 같다' : f[2];
  const high = (n.realm || 0) >= 3 ? ' 경지가 높아 아랫사람들이 우러를 것이다.' : '';
  return `${whoIs(P, n)}. ${eye >= 15 ? `${FIT_WORD(v)}. ` : ''}${fore}.${high}`;
}
function* appoint(P, o) {
  const hall = HALLS.find(([h]) => !byId(P, o.halls[h]))[0], desc = HALLS.find(x => x[0] === hall)[1];
  const l = cands(P, o, 3), eye = tsum(P, '용인'), best = l.slice().sort((a, b) => fitOf(hall, b) - fitOf(hall, a))[0];
  const text = `${sectName(P)}의 ${hall}(${desc})이 비어 있다. 맡길 사람을 정해야 한다.${eye >= 25 ? ` 보는 순간 알았다. 이 자리는 ${best.name}의 것이다.` : ''}`;
  yield* ask(P, `${hall} · 맡길 사람`, text, null, l.map(n => ({
    t: `${J(n.name, '을를')} 앉힌다`, h: hallHint(P, hall, n, eye), fore: 1,
    go: function* (P) {
      if (n.out) P.wealth = Math.max(0, P.wealth - Math.max(1, (n.realm || 1) * 2));
      seat(P, o, n, hall); o.halls[hall] = n.id;
      const v = fitOf(hall, n) + (eye >= 15 ? 1 : 0);
      say(P, `${J(n.name, '을를')} ${hall}주로 앉혔다. ${v >= 2 ? pk(P, [`${J(n.name, '이가')} 두 손을 모았다. "맡겨 주십시오, ${title(P)}."`, `${J(n.name, '은는')} 첫날부터 ${hall}을 제 집처럼 돌보았다.`]) : v >= 1 ? `${J(n.name, '이가')} 고개를 숙였다. "힘써 보겠습니다."` : `${J(n.name, '은는')} 자리를 받았지만 어딘가 겉도는 눈치였다. 사람마다 맞는 자리가 있다.`}`, v >= 1 ? 'ok' : 'muted');
      n.bond += v >= 1 ? 8 : 2;
    } })).concat([{ t: '아직 비워 둔다', h: `${hall}의 일이 한동안 제대로 돌지 않을 것 같다. 맞는 사람은 때가 되면 온다`, fore: 1, go: function* (P) { say(P, '서두르지 않기로 했다. 맞는 사람은 때가 되면 온다.', 'muted'); } }]));
}
const i0 = () => I();
// ---------- 장로 ----------
function* elder(P, o) {
  const l = cands(P, o, 2);
  const text = `문도가 ${LIFE.menWord(P.force.men)}을 넘자 장로원을 열자는 말이 나왔다. 장로는 문파의 무게다. 누구를 장로로 모실까.`;
  yield* ask(P, '장로 추대', text, null, l.map(n => ({ t: `${J(n.name, '을를')} 장로로 모신다`, fore: 1, h: `${whoIs(P, n)}. ${(n.realm || 0) >= Math.max(3, P.realm - 1) ? '경지가 높아 문도들이 우러를 것 같다' : (n.realm || 0) < 2 ? '경지가 얕아 장로의 무게가 실리지 않을 것 같다' : '장로원의 자리를 무난히 채울 것 같다'}${toneOf(n) === 'proud' ? '. 자존심이 세 당주들과 부딪칠 것 같다' : toneOf(n) === 'warm' ? '. 아랫사람들을 잘 다독일 것 같다' : toneOf(n) === 'cold' ? '. 문규를 엄히 따질 것 같다' : ''}`,
    go: function* (P) { seat(P, o, n, '장로'); o.elders.push(n.id); n.bond += 6; say(P, `${J(n.name, '이가')} 장로의 자리에 앉았다. ${voice(P, n)}`, 'ok'); } }))
    .concat([{ t: '아직 이르다', go: function* (P) { say(P, '"장로원은 사람이 무르익으면 연다." 말이 잦아들었다.', 'muted'); } }]));
}
// ---------- 대량 영입 ----------
function* massRecruit(P, o) {
  const i = I(), f = P.force, cost = Math.round(Math.max(1, 2 + f.men * 0.05) * costMul(P) * 100) / 100;
  const base = Math.round((8 + i.stageOf(P.fame) * 6) * (1 + tsum(P, '영입') / 50) * (0.7 + P.R() * 0.6));
  const text = `산문 앞에 방을 붙여 문도를 모으자는 말이 나왔다. 방을 붙이고 사람을 먹이는 데 ${i.money(cost)}이 든다. ${i.stageOf(P.fame) >= 2 ? '이름이 나서 사람이 꽤 몰릴 것이다.' : '아직 이름이 작아 몇이나 올지 모른다.'}`;
  const add = (n, avg, line) => { f.men += n; o.gen[3] += n; f.avg = Math.max(1, (f.avg || 1) + avg); P.wealth = Math.max(0, P.wealth - cost); say(P, line.replace('{n}', LIFE.menWord(n)), 'ok'); };
  yield* ask(P, '문도 모집', text, null, [
    { t: '오는 대로 받는다', h: `빨리 늘지만 평균이 떨어진다 (${i.money(cost)})`, need: P => P.wealth >= cost, go: function* (P) { add(base, -0.12, `산문 앞에 줄이 섰다. 농사꾼의 아들, 쫓겨난 머슴, 떠돌이 아이까지 {n}이 삼대제자가 되었다. 수련장이 비좁아졌다.`); } },
    { t: '입문 시험을 치른다', h: `적게 들지만 평균이 유지된다 (${i.money(cost)})`, need: P => P.wealth >= cost, go: function* (P) { const n = Math.max(2, Math.round(base * 0.45)); add(n, 0, `사흘 동안 시험을 치렀다. 돌계단 천 개를 오르고, 찬물에 반나절을 서 있게 했다. 남은 것은 {n}이다.`); if (P.R() < 0.35) { o.pendingKid = 1; say(P, '시험장에서 유난히 눈에 띄는 아이가 하나 있었다. 집이 멀어 다음 달에 다시 오겠다고 했다.', 'muted'); } } },
    { t: '이번에는 모집하지 않는다', go: function* (P) { say(P, '사람보다 먼저 지금 있는 문도부터 다지기로 했다.', 'muted'); } },
  ]);
}
// ---------- 직접 영입: 뛰어난 아이와 스승 정하기 ----------
function* directRecruit(P, o) {
  const i = I(); o.pendingKid = 0;
  const kid = i.makeNpc(P, pk(P, ['근골이 뛰어난 아이', '오성이 빼어난 아이', '눈빛이 매서운 아이']), [0, 0], { band: [0, 0], martial: true });
  kid.age = 11 + Math.floor(P.R() * 5); kid.tal = 1 + (P.R() < 0.45 ? 1 : 0) + (P.R() < 0.18 ? 1 : 0);
  const eye = tsum(P, '관상') >= 15 || P.realm >= 5;
  const TAL = ['', '쓸 만한 재목이다', '백 명 가운데 하나 나올 재목이다', '백 년에 하나 나올 재목이다'];
  const rival = kid.tal >= 3 && P.R() < 0.5;
  const masters = people(P, o).filter(n => (n.realm || 0) >= 1).slice(0, 3);
  const text = `${LIFE.ageWord(kid.age)} 아이 ${J(kid.name, '이가')} 산문을 두드렸다. ${eye ? `한눈에 보였다. ${TAL[kid.tal]}. ${toneOf(kid) === 'proud' ? '다만 고집이 세다.' : toneOf(kid) === 'shy' ? '다만 겁이 많다.' : ''}` : kid.tal >= 2 ? '어딘가 남다른 데가 있다. 얼마나 큰 그릇인지는 아직 모르겠다.' : '눈빛만은 단단하다.'}${rival ? ' 다른 문파에서도 이 아이를 데려가려고 사람을 보냈다고 한다.' : ''}`;
  const take = (P, mst, rel, line) => { i.meet(P, kid, rel); kid.bond = 30; kid.mst = mst; kid.byEye = eye && kid.tal >= 2; kid.org = sectName(P); o.direct.push(kid.id); P.force.men++; o.gen[2]++; if (rival) P.wealth = Math.max(0, P.wealth - 2); say(P, line, 'ok'); };
  const reply = m => ({ warm: `"맡겨 주십시오. 제 자식처럼 키우겠습니다."`, cold: `"…가르칠 만한지는 내가 보겠습니다."`, proud: `"제 문하에 들이는 이상 반쯤 하는 건 용납 못 합니다."`, shy: `"제, 제가요? …열심히 하겠습니다."`, tease: `"꼬맹이, 각오해라. 나는 밥보다 매가 많다."`, plain: `"알겠습니다, ${title(P)}."` })[toneOf(m)];
  yield* ask(P, '찾아온 아이', text, kid, [
    { t: '내 친전제자로 거둔다', h: '내가 직접 키운다. 정이 깊어지고 성장이 빠르다', go: function* (P) { take(P, 'me', '제자', `${J(kid.name, '을를')} 친전제자로 거뒀다. 아이가 이마를 땅에 대고 세 번 절했다. "사부님!"${rival ? ' 다른 문파의 사자에게는 예물을 들려 돌려보냈다.' : ''}`); } },
    ...masters.map(m => ({ t: `${m.name}에게 맡긴다`, h: `${m.sectPost || ''} · ${I().REALMS[m.realm || 0]} · ${TEMPER_W[toneOf(m)] || ''} 스승`, go: function* (P) { take(P, m.id, '문도', `${J(kid.name, '을를')} ${m.name}의 문하에 넣었다. ${J(m.name, '이가')} 아이를 내려다보았다. ${reply(m)}`); m.bond = (m.bond || 0) + 5; } })),
    { t: '이대제자 반에 넣는다', go: function* (P) { P.force.men++; o.gen[2]++; say(P, `${J(kid.name, '은는')} 이대제자 반에 들어갔다. 이름은 금세 무리 속에 묻혔다.`, 'muted'); } },
    { t: '돌려보낸다', go: function* (P) { say(P, `아이를 돌려보냈다. ${kid.tal >= 3 ? '몇 해 뒤 그 아이가 다른 문파에서 이름을 떨친다는 소문이 들렸다.' : '아이는 몇 번이나 뒤를 돌아보았다.'}`, 'muted'); } },
  ]);
}
// ---------- 영약 제작과 분배 ----------
function* pills(P, o) {
  const i = I(), h = byId(P, o.halls.약당), mul = costMul(P) * (h ? 1 - Math.min(0.2, fitOf('약당', h) * 0.07) : 1);
  const c1 = Math.round((3 + P.realm * 2) * mul * 100) / 100, c2 = Math.round(c1 * 4 * 100) / 100;
  const great = (h && (h.realm || 0) >= 3) || ((P.skill && P.skill.doctor) || 0) >= 200;
  const text = `${h ? `약당주 ${J(h.name, '이가')} 찾아왔다. ${voice(P, h)} ` : ''}약재를 사들여 영약을 빚자는 말이다.`;
  const dist = function* (P, kind) {
    const dirs = o.direct.map(id => P.bonds.find(b => b.id === id && b.alive)).filter(Boolean);
    yield* ask(P, '영약 분배', `${kind === 'great' ? '상품 영약 한 알' : '하품 영약 한 솥'}이 나왔다. 누구에게 줄까.`, null, [
      { t: '일대제자들에게 나눈다', h: '문파 전체의 평균이 오른다', go: function* (P) { const u = Math.floor(o.gen[2] * (kind === 'great' ? 0.04 : 0.08)); o.gen[2] -= u; o.gen[1] += u; P.force.avg = Math.min(P.realm, (P.force.avg || 1) + (kind === 'great' ? 0.15 : 0.1)); say(P, u > 0 ? `영약이 일대제자들에게 돌아갔다. 그해 이대에서 ${LIFE.menWord(u)}이 일대로 올랐다.` : '영약이 일대제자들에게 돌아갔다. 그해 일대로 오른 이는 없었지만 수련장의 기합이 한결 단단해졌다.', 'ok'); } },
      { t: '이름 있는 제자들에게 준다', h: '직접 거둔 제자들의 경지가 오를 수 있다', need: () => dirs.length > 0, go: function* (P) { for (const n of dirs) if (P.R() < (kind === 'great' ? 0.8 : 0.4) && (n.realm || 0) < P.realm) { n.realm = (n.realm || 0) + 1; n.g = I().COMMON_GRADE[n.realm]; n.capR = Math.max(n.capR ?? 0, n.realm); say(P, `${J(n.name, '이가')} 영약을 먹고 ${I().REALMS[n.realm]}에 올랐다.`, 'ok'); } } },
      { t: '내가 먹는다', go: function* (P) { I().givePill(P, kind === 'great' ? '상품' : '하품', null, `${sectName(P)} 약당에서 빚은 영약을 먹었다.`, { fid: P.member && P.member.fid }); if (P.R() < 0.3) say(P, '문도들 사이에 작은 말이 돌았다. 장문인이 영약을 혼자 먹는다고.', 'muted'); } },
      { t: '비축해 둔다', go: function* (P) { if (kind === 'great') o.great++; else o.pills += 10; say(P, '영약을 약당 깊은 곳에 넣어 두었다. 급할 때 쓸 것이다.', 'muted'); } },
    ]);
  };
  yield* ask(P, '영약 제작', text, h, [
    { t: '하품 영약을 한 솥 빚는다', h: i.money(c1), need: P => P.wealth >= c1, go: function* (P) { P.wealth -= c1; o.made++; say(P, '약당에 사흘 밤낮 불이 꺼지지 않았다. 쓴 냄새가 산문 밖까지 났다.', 'ok'); if (o.made >= 3) gain(P, '약당의 주인', '영약을 세 번 빚었다.'); yield* dist(P, 'small'); } },
    { t: '상품 영약을 빚는다', h: `${i.money(c2)} · 약당주가 일류 이상이거나 의술이 깊어야 한다`, need: P => great && P.wealth >= c2, go: function* (P) { P.wealth -= c2; o.made++; if (P.R() < 0.75) { say(P, '마흔아홉 날 만에 단로를 열었다. 향이 약당을 가득 채웠다.', 'ok'); if (o.made >= 3) gain(P, '약당의 주인', '영약을 세 번 빚었다.'); yield* dist(P, 'great'); } else say(P, '불 조절이 어긋났다. 단로 안에는 검은 재만 남았다. 약재값이 고스란히 날아갔다.', 'ng'); } },
    { t: '지금은 돈을 아낀다', go: function* (P) { say(P, `${h ? `${J(h.name, '이가')} 아쉬운 얼굴로 물러났다.` : '약재 장부를 덮었다.'}`, 'muted'); } },
  ]);
}
// ---------- 무공 전수 범위와 문파 무공 ----------
function* share(P, o) {
  const i = I(), art = (P.created || []).slice(-1)[0] || (i.mainArt(P) && i.mainArt(P).def.n) || '내 무공';
  o.sharedN = (P.created || []).length;
  const text = `${LIFE._in.J('「' + art + '」', '을를')} 어디까지 전할지 정해야 한다. 넓게 열면 문파가 빨리 강해지지만, 무공이 새어 나갈 길도 넓어진다.`;
  yield* ask(P, '무공 전수', text, null, [
    { t: '친전제자에게만 전한다', h: '비전으로 지킨다', go: function* (P) { o.share = '친전'; say(P, `「${art}」는 친전제자에게만 입으로 전하기로 했다. 책으로는 남기지 않는다.`, 'ok'); gain(P, '비전을 지키는 자', '비전을 친전에게만 전했다.'); } },
    { t: '일대제자까지 전한다', go: function* (P) { o.share = '일대'; say(P, `일대제자들을 모아 「${art}」의 구결을 풀었다. 수련장의 기합 소리가 달라졌다.`, 'ok'); } },
    { t: '전 문도에게 연다', h: '문파가 크게 강해진다. 유출 위험이 있다', go: function* (P) { o.share = '전체'; say(P, `「${art}」를 삼대제자까지 모두에게 열었다. 문도들이 눈을 반짝였다. "장문인께서 아끼지 않으신다."`, 'ok'); gain(P, '전수를 아끼지 않는 자', '무공을 전 문도에게 열었다.'); for (const n of people(P, o)) n.bond += 3; } },
    { t: '한 해 들여 문파 무공으로 정리한다', h: '이해. 문파 이름의 무공이 생긴다', need: () => !o.art, go: function* (P) { if (I().check(P, '이해', 55, P.realm * 3).ok) { o.art = `${sectName(P).replace(/(문|파|관|궁|문파)$/, '')}${pk(P, ['검법', '권법', '심법', '보법'])}`; o.share = o.share || '일대'; say(P, `한 해 동안 내 무공을 문파의 것으로 다듬었다. 「${o.art}」. 삼대제자도 익힐 수 있게 첫 장을 쉽게 풀었다.`, 'big'); P.events.push(`${P.age}세에 ${sectName(P)}의 무공 「${o.art}」를 정리했다`); } else say(P, '정리하다 막혔다. 내 몸에 맞는 무공이 남의 몸에 맞으리라는 법은 없었다.', 'muted'); } },
  ]);
}
// ---------- 교습 배정 ----------
function* teach(P, o) {
  const head = byId(P, o.halls.전공당);
  yield* ask(P, '교습', `삼대제자 반을 누가 가르칠지 정해야 한다. 지금은 ${{ me: '내가 직접', hall: '전공당주가', hire: '밖에서 모신 교두가', senior: '일대제자 맏이가' }[o.teach] || '정해진 사람 없이 그때그때'} 가르친다.`, null, [
    { t: '내가 직접 가르친다', h: '성장이 가장 크다. 내 수련이 조금 늦어진다', go: function* (P) { o.teach = 'me'; say(P, `새벽마다 수련장에 직접 섰다. 삼대제자들이 숨도 크게 쉬지 못했다. ${tsum(P, '교습') >= 15 ? '가르치는 것이 칼을 쓰는 것만큼 즐거웠다.' : '가르치다 보니 내 칼의 빈 곳이 보였다.'}`, 'ok'); } },
    { t: head ? `전공당주 ${head.name}에게 맡긴다` : '전공당주에게 맡긴다', need: () => !!head, h: head ? `${I().REALMS[head.realm || 0]} · ${FIT_WORD(fitOf('전공당', head))}` : '', go: function* (P) { o.teach = 'hall'; head.bond += 4; say(P, `${J(head.name, '이가')} 삼대제자 반을 맡았다. ${voice(P, head)}`, 'ok'); } },
    { t: '일대제자 맏이에게 맡긴다', h: '돈이 들지 않지만 성장이 작다', need: () => o.gen[1] > 0, go: function* (P) { o.teach = 'senior'; say(P, '일대제자 맏이가 삼대 반을 맡았다. 가르치며 그 아이도 배울 것이다.', 'muted'); } },
    { t: '밖에서 교두를 모셔 온다', h: '해마다 돈이 든다', go: function* (P) { o.teach = 'hire'; say(P, '이름난 은퇴 교두를 모셔 왔다. 녹봉이 만만치 않다.', 'ok'); } },
  ]);
}
// ---------- 문파의 사건 ----------
function* faction(P, o) {
  const [a, b] = o.elders.map(id => byId(P, id)).filter(Boolean);
  o.seen.faction = 1;
  const text = `장로 ${J(a.name, '과와')} 장로 ${b.name} 사이가 틀어졌다. ${pk(P, ['약재를 어느 쪽이 먼저 쓰느냐로 시작된 다툼이다.', '서로 제 문하 제자를 다음 대 대제자로 밀고 있다.', '한쪽이 다른 쪽의 가르침을 대놓고 깎아내렸다.'])} 문도들이 두 패로 갈리고 있다.`;
  yield* ask(P, '장로들의 다툼', text, a, [
    { t: '둘을 함께 불러 중재한다', h: '언변·용인', go: function* (P) { if (I().check(P, '언변', 55, tsum(P, '용인') / 2).ok) { say(P, `둘을 마주 앉히고 한 사람씩 끝까지 말하게 했다. 밤이 깊어서야 ${J(a.name, '이가')} 먼저 잔을 내밀었다. ${voice(P, b)}`, 'ok'); a.bond += 6; b.bond += 6; gain(P, '파벌을 다스린 자', '장로들의 다툼을 풀었다.'); } else { say(P, '중재는 고성으로 끝났다. 두 장로는 한동안 서로 얼굴을 보지 않았다.', 'ng'); a.bond -= 4; b.bond -= 4; } } },
    { t: `${a.name} 편을 든다`, go: function* (P) { a.bond += 8; b.bond -= 15; say(P, `${J(a.name, '이가')} 고개를 숙였다. ${J(b.name, '은는')} 말없이 돌아섰다. 그 문하 제자들의 눈빛이 식었다.`, 'muted'); } },
    { t: `${b.name} 편을 든다`, go: function* (P) { b.bond += 8; a.bond -= 15; say(P, `${J(b.name, '이가')} 고개를 숙였다. ${J(a.name, '은는')} 그날 밤 수련장에 나오지 않았다.`, 'muted'); } },
  ]);
}
function* mishap(P, o) {
  const i = I(), head = byId(P, o.halls.집법당);
  const text = `일대제자 하나가 장터에서 술에 취해 시비 끝에 사람을 다치게 했다. 고을 사람들이 산문 앞에 모였다. "${sectName(P)} 제자는 사람을 쳐도 되오?"`;
  yield* ask(P, '제자의 사고', text, head, [
    { t: head ? `집법당주 ${head.name}에게 엄히 다스리게 한다` : '계율대로 엄히 다스린다', go: function* (P) { o.stern = (o.stern || 0) + 1; say(P, `제자는 곤장 서른 대에 석 달 면벽을 받았다. 고을 사람들은 돌아갔다. 문도들의 몸가짐이 한결 조심스러워졌다.${head && fitOf('집법당', head) >= 2 ? ` ${J(head.name, '은는')} 한 치도 봐주지 않았다.` : ''}`, 'ok'); i.addFame(P, 20); if (o.stern >= 2) gain(P, '엄한 장문인', '계율로 문파를 다스렸다.'); } },
    { t: '내가 직접 고을에 가서 사과하고 배상한다', h: '돈이 든다', go: function* (P) { o.kind = (o.kind || 0) + 1; P.wealth = Math.max(0, P.wealth - Math.max(1, P.realm)); say(P, `장문인이 고을에 직접 내려가 고개를 숙였다. 다친 사람의 약값을 치르고 그 집 지붕까지 고쳐 주었다. 고을에 말이 돌았다. "저 문파는 사람이 됐다."`, 'ok'); i.addFame(P, 40); if (o.kind >= 2) gain(P, '자애로운 장문인', '문도의 잘못을 직접 짊어졌다.'); } },
    { t: '덮는다', go: function* (P) { say(P, '돈을 쥐여 주고 덮었다. 고을 사람들은 돌아갔지만, 그 뒤로 장터에서 문도들을 보는 눈이 달라졌다.', 'ng'); i.addFame(P, 30, 'infamy'); } },
  ]);
}
function* betray(P, o) {
  const i = I(), n = people(P, o).filter(x => (x.bond || 0) < 40)[0], lib = byId(P, o.halls.장경각);
  o.seen.betray = 1;
  const caught = (lib && fitOf('장경각', lib) >= 2) || tsum(P, '관상') >= 15;
  const text = caught ? `${lib ? `장경각주 ${J(lib.name, '이가')}` : '내 눈이'} 먼저 알아챘다. ${n.title || n.name} ${J(n.name, '이가')} 밤마다 장경각에서 비급을 베끼고 있다. 다른 문파와 줄이 닿았다.` : `새벽에 장경각 문이 열려 있었다. ${n.title || n.name} ${J(n.name, '이가')} 비급 몇 권과 함께 사라졌다.`;
  yield* ask(P, '배신', text, n, [
    { t: caught ? '현장을 덮쳐 붙잡는다' : '추격한다', h: '싸움', go: function* (P) { i.addAch(P, '배신당하다'); const r = yield* i.fightAsk(P, n, '배신자', { why: `${sectName(P)}의 비급을 훔친 일` }); if (!P.alive) return; if (r && r.win) { say(P, `비급을 되찾았다. ${J(n.name, '이가')} 무릎을 꿇었다. "…장문인은 늘 다른 사람만 보셨소." 그 말이 오래 남았다.`, 'ok'); } else { say(P, `${J(n.name, '은는')} 비급을 들고 사라졌다. 몇 해 뒤 다른 문파에서 우리 초식을 흉내 낸 칼이 나왔다.`, 'ng'); gain(P, '배신당한 장문인', '장로가 비급을 들고 달아났다.'); } n.rels = n.rels.filter(r => r !== '문도'); if (!n.rels.includes('원수')) n.rels.push('원수'); for (const k of Object.keys(o.halls)) if (o.halls[k] === n.id) delete o.halls[k]; o.elders = o.elders.filter(x => x !== n.id); n.sectPost = null; } },
    { t: '놓아준다', go: function* (P) { i.addAch(P, '배신당하다'); say(P, caught ? `"가거라. 다만 다시는 이 산에 발을 들이지 마라." ${J(n.name, '이가')} 한참 서 있다가 비급을 내려놓고 떠났다.` : `뒤쫓지 않았다. 문도들에게는 그 이름을 다시 입에 올리지 말라 일렀다. 몇 해 뒤 다른 문파에서 우리 초식을 흉내 낸 칼이 나왔다는 말이 들렸다.`, 'muted'); n.rels = n.rels.filter(r => r !== '문도'); for (const k of Object.keys(o.halls)) if (o.halls[k] === n.id) delete o.halls[k]; o.elders = o.elders.filter(x => x !== n.id); n.sectPost = null; if (!caught) gain(P, '배신당한 장문인', '믿은 사람이 비급을 들고 달아났다.'); } },
  ]);
}
function* challenge(P, o) {
  const i = I(), dirs = o.direct.map(id => P.bonds.find(b => b.id === id && b.alive)).filter(Boolean).sort((a, b) => (b.realm || 0) - (a.realm || 0));
  const foe = i.makeNpc(P, '이름난 문파의 대제자', [-1, 0], { martial: true });
  const text = `이름난 문파의 대제자 ${J(foe.name, '이가')} 찾아와 산문 앞에서 소리쳤다. "새로 생긴 문파의 칼이 얼마나 되는지 보러 왔다!" 문도들이 모두 나를 본다.`;
  yield* ask(P, '산문 앞의 도전', text, foe, [
    { t: '내가 직접 나선다', go: function* (P) { const r = yield* i.fightAsk(P, foe, '산문 앞의 도전', { spar: true }); if (!P.alive) return; if (r && r.win) { i.addFame(P, 60); P.force.men += 3; say(P, '도전자가 물러가자 산문 앞에서 함성이 터졌다. 그 소문을 듣고 입문하겠다는 아이들이 찾아왔다.', 'ok'); } } },
    { t: `친전제자 ${dirs[0] ? J(dirs[0].name, '을를') : ''} 내보낸다`, need: () => dirs.length > 0, go: function* (P) { const d = dirs[0], w = P.R() < 0.3 + ((d.realm || 0) - (foe.realm || 0)) * 0.2; say(P, w ? `${J(d.name, '이가')} 세 합 만에 도전자의 칼을 떨어뜨렸다. 돌아와 내 앞에 무릎을 꿇었다. ${voice(P, d)}` : `${J(d.name, '이가')} 졌다. 피투성이로 돌아와 고개를 들지 못했다. 그날 밤 연무장에 홀로 남은 그림자를 보았다.`, w ? 'ok' : 'ng'); if (w) { i.addFame(P, 50); d.bond += 10; if (P.R() < 0.4 && (d.realm || 0) < P.realm) { d.realm++; d.capR = Math.max(d.capR ?? 0, d.realm); } } else d.bond += 4; } },
    { t: '일대제자 가운데 하나를 내보낸다', need: () => o.gen[1] > 0, go: function* (P) { const w = P.R() < 0.25 + ((P.force.avg || 1) - (foe.realm || 0)) * 0.2; say(P, w ? '일대제자가 이겼다. 문파의 기초가 단단하다는 소문이 났다.' : '일대제자가 졌다. 도전자가 비웃으며 돌아갔다.', w ? 'ok' : 'ng'); i.addFame(P, w ? 40 : -20); } },
    { t: '상대하지 않는다', go: function* (P) { say(P, '산문을 닫았다. 도전자는 사흘을 떠들다 돌아갔다. 문도들의 어깨가 처졌다.', 'muted'); i.addFame(P, -15); } },
  ]);
}
function* anniversary(P, o) {
  const yrs = P.year - o.since, l = people(P, o);
  const lines = l.slice(0, 3).map(n => `${J(n.name, '이가')} 잔을 들었다. ${voice(P, n)}`).join(' ');
  yield* ask(P, '개파 기념일', `${J(sectName(P), '을를')} 세운 지 ${LIFE.nativeN(yrs)} 해가 되었다. 문도 ${LIFE.menWord(P.force.men)}이 마당에 모였다. ${lines}`, null, [
    { t: '문도들에게 술과 고기를 내린다', h: '돈이 든다', go: function* (P) { P.wealth = Math.max(0, P.wealth - Math.max(1, P.force.men * 0.02)); for (const n of l) n.bond += 4; say(P, '그날 밤 산이 떠나가도록 웃음소리가 났다.', 'ok'); } },
    { t: '개파조사의 뜻을 짧게 말한다', go: function* (P) { say(P, P.align <= -30 ? `"강한 자는 남고 약한 자는 밟힌다. ${LIFE.nativeN(yrs)} 해 전에도, 앞으로도. 오늘 이 마당에 선 너희는 남은 자들이다." 문도들이 일제히 잔을 비웠다.` : P.align < 15 ? `"이 문은 갈 데 없는 자들이 굶지 않으려고 세웠다. ${LIFE.nativeN(yrs)} 해 전에도, 앞으로도. 내 사람을 건드리는 자는 끝까지 간다." 문도들이 일제히 고개를 숙였다.` : `"칼은 사람을 지키라고 있는 것이다. ${LIFE.nativeN(yrs)} 해 전에도, 앞으로도." 문도들이 일제히 고개를 숙였다.`, 'ok'); for (const n of l) n.bond += 2; } },
  ]);
}
})();
