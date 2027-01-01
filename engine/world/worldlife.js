// 세계 층(engine/world/worldgen.js 2판)과 생을 잇는다. 설계: docs/design/world/v3-world-story.md 4장.
//  - 태어난 자리: 고향 둘레의 갈등·배치물·고을 주인 가운데 가장 가까운 것 하나가 집안의 처지가 된다. 어린 날 어른들의 말로 듣는다
//  - 귀: 들리는 거리 안의 장면이 그해 기록에 온다(한 해 셋까지). 속이 보이는 길이 열려 있으면 속을, 아니면 겉을 듣는다
//  - 손: 내 소속이 걸린 갈등의 시비·피 단계에서 고른다. 속을 알면 알릴지·팔지·묻을지 고른다
//  - 얼굴: 손을 댄 장면의 사람은 생 안의 인물로 만난다. 한 번 이어지면 계속 같은 사람이다
//  - 박자: 내 둘레에 오래 아무 일이 없으면 이미 있는 까닭 하나에 불을 붙인다(WG.kindle)
//  - 배치물 소문: 세계에 숨은 영물·영초·옛 칼·옛 무덤만 소문이 난다(engine/life.js rumorYear가 이 길로만 받는다)
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const WGL = LIFE.WGL = {};
const WG = () => G.WORLDGEN;
const I = () => LIFE._in;
const SITE_RUMORS = new Set(['영물', '천년 영초', '신병이기', '전설 고수의 무덤']);
WGL.SITE_RUMORS = SITE_RUMORS;
WGL.on = P => !!(P.world && P.world.wg && WG());
WGL.seedOf = P => { const o = P.opts || {}; return o.worldSeed != null ? (o.worldSeed >>> 0) : ((P.seed ^ 0x51ed270b) >>> 0); };
const EAR = new Set(['haomun', 'gaibang']); // 귀가 넓은 곳: 하오문·개방

function mine(P) { const ids = new Set(); if (P.member) ids.add(P.member.fid); if (P.force && P.force.wid) ids.add(P.force.wid); return ids; }
function near(P, e) {
  const i = I(), ids = mine(P);
  if (e.f && ids.has(e.f)) return 2; if ((e.fs || []).some(x => ids.has(x))) return 2;
  if (!e.place) return 0;
  if (e.place === P.place || e.place === P.home) return 2;
  const p = G.PLACES2[e.place]; if (p && p.r === P.region) return 1;
  return i.placesInRange(P, null, 0).some(([id]) => id === e.place) ? 1 : 0;
}
// 속이 보이는가(docs/design/world/v3-world-story.md 3.4)
function sees(P, e) {
  if (!e.tr) return false;
  const ids = mine(P);
  if (e.place && e.place === P.place) return true; // 그 자리에 있었다
  if (e.f && ids.has(e.f)) return true; // 그 세력 사람이다
  if ((e.fs || []).some(x => ids.has(x)) && e.veil !== 'member') return true;
  if (e.veil === 'eye' && P.realm >= 4 && near(P, e) >= 1) return true; // 상처를 읽는다
  if ([...ids].some(x => EAR.has(x)) || (P.bonds || []).some(n => n.alive !== false && EAR.has(n.fid) && (n.bond || 0) >= 40)) return true; // 귀가 있다
  return false;
}
WGL.sees = sees;

// ---------- 태어난 자리 ----------
function stake(P) {
  const w = P.world, W = w.wg, home = P.home || P.place; if (!home || !G.PLACES2[home]) return null;
  const d = id => { const a = G.PLACES2[id], b = G.PLACES2[home]; return a && b ? Math.hypot(a.x - b.x, a.y - b.y) : 999; };
  const arcs = WG().arcsNear(w, home, 110).filter(a => !a.blind && a.b).sort((a, b) => d(a.pl || w.F[a.a].home) - d(b.pl || w.F[b.a].home));
  const site = W.sites.filter(s => (s.state === 'hidden' || s.state === 'rumor') && d(s.place) <= 70).sort((a, b) => d(a.place) - d(b.place))[0];
  const own = w.owner[home] && w.F[w.owner[home]];
  if (arcs.length && (arcs[0].k === '경계' || arcs[0].k === '수탈')) return { k: 'arc', arc: arcs[0].id };
  if (site) return { k: 'site', site: site.id };
  if (arcs.length) return { k: 'arc', arc: arcs[0].id };
  if (own) return { k: 'owner', fid: own.id };
  return null;
}
function stakeLine(P, S) {
  const i = I(), w = P.world, J = i.J;
  if (S.k === 'arc') {
    const a = WG().arc(w, S.arc); if (!a) return null;
    const A = w.F[a.a], B = a.b && w.F[a.b];
    if (a.k === '경계') return `어른들은 밤마다 ${J(A.n, '과와')} ${B.n} 이야기를 했다. ${J(a.whyT || '땅', '을를')} 두고 두 쪽 사람들이 부딪친다는 것이었다. 장날이면 아이들은 큰길에 나가지 말라는 말을 들었다.`;
    if (a.k === '수탈') return `${A.n} 사람들이 ${G.PLACES2[a.pl] ? G.PLACES2[a.pl].n : '장터'} 상인들에게 돈을 걷으러 다닌다고 했다. 아버지는 그 이름이 나오면 문을 걸어 잠갔다.`;
    if (a.k === '후계') return `${A.n}의 다음 ${WG().words(A)[0]} 자리를 두고 산 위가 시끄럽다는 말이 고을까지 내려왔다. 어른들은 누구 편을 들지 말라고 했다.`;
    if (a.k === '피값') return `${A.n}${J(A.n, '과와').slice(A.n.length)} ${B ? B.n : '이웃'} 사이에 피를 본 일이 있다고 했다. 그 이름들 앞에서 어른들은 목소리를 낮췄다.`;
  }
  if (S.k === 'site') {
    const s = WG().site(w, S.site); if (!s) return null;
    const pl = G.PLACES2[s.place] ? G.PLACES2[s.place].n : '산';
    const tale = s.c === '영물' ? `${pl} 깊은 곳에 사람을 홀리는 짐승이 산다고 했다` : s.c === '영초' ? `${pl} 벼랑 어딘가에 먹으면 죽은 사람도 일어나는 풀이 있다고 했다` : s.c === '병기' ? `${pl}의 바위에 아무도 뽑지 못하는 칼이 꽂혀 있다고 했다` : `${pl}에 옛날 무서운 고수가 묻혔다고 했다`;
    return `할머니는 ${tale}. 아이들은 그 이야기를 들으면 해 지기 전에 집으로 뛰어왔다.`;
  }
  if (S.k === 'owner') { const f = w.F[S.fid]; return f ? `고을 사람들은 무슨 일이 생기면 관아보다 ${f.n}에 먼저 사람을 보냈다. 이 고을은 ${f.n}의 땅이었다.` : null; }
  return null;
}

// ---------- 한 해 ----------
// 생에서 죽은 사람을 세계 층에서도 죽인다. 세계가 한 해를 돌기 전에 부른다(같은 해 세계 소식에 죽은 사람이 나오지 않게)
WGL.syncDead = function (P) {
  const w = P.world; if (!w) return;
  // ver 2의 고정 인물을 내 생에서 죽였으면 ver 2 연표에서도 죽는다(정독: 죽은 교주가 스무 해 뒤 소교주를 세웠다)
  if (w.v2 && G.V2 && G.V2.kill) for (const n of P.bonds || []) if (n.v2id && n.alive === false && !n.missing && !n.v2Synced) { n.v2Synced = 1; G.V2.kill(P, n.v2id, 'life'); }
  if (!w.wg) return;
  // 거꾸로, 생에서 죽은 사람은 세계 층에서도 죽는다(2026-12-20 출신별 정독: 내 손에 죽은 의형제가 이태 뒤 두령으로 젊은 제자들을 불렀다)
  for (const n of P.bonds || []) if (n.wp != null && n.alive === false && !n.missing) { const p = WG().person(w, n.wp); if (p && !p.dead) p.dead = n.died || P.year; }
  // 세계 층과 이어지지 않은 채 같은 이름으로 만난 사람(세계 사람을 얼굴로 들인 경로가 wp를 남기지 않은 경우)도 이름이 같으면 같은 사람이다
  // 인연 명부 밖에 붙잡힌 사람(설욕·보은 떡밥의 상대)도 세계에서 죽었으면 죽은 것이다(2026-12-21 회귀: 죽은 당주 하청에게 「다시 도전한다」)
  if (w.wg && w.wg.people) for (const h of P.hooks || []) { const n = h && h.n; const wp = n && n.wp != null ? w.wg.people[n.wp] : null; if (wp && wp.dead && n.alive !== false) { n.alive = false; n.died = wp.dead; } }
  // 세계 층에서 죽은 사람과 이름이 같은, 고리 없이 만난 인연도 죽은 것이다(2026-12-21 회귀: 세계에서 죽은 당주 하청에게 「다시 도전한다」가 열렸다)
  if (w.wg && w.wg.people) { const wd = new Map(); for (const p of Object.values(w.wg.people)) if (p && p.dead && p.n && p.dead >= P.year - 1) wd.set(p.n, p.dead); if (wd.size) for (const n of P.bonds || []) if (n.wp == null && n.alive !== false && !n.v2id && wd.has(n.name) && !(n.rels || []).some(r => ['아버지', '어머니', '형제자매', '배우자', '자식', '스승', '제자'].includes(r))) { n.alive = false; n.died = wd.get(n.name); worldDeathNews(P, n); } }
  if (w.wg && w.wg.people) { const dead = new Set((P.bonds || []).filter(n => n.wp == null && n.alive === false && !n.missing && n.name && n.name.length >= 2).map(n => n.name)); if (dead.size) for (const p of Object.values(w.wg.people)) if (p && !p.dead && dead.has(p.n)) p.dead = P.year; }
};
// 세계 층에서 죽은 사람이 내 가까운 사이면 소식이 내게 닿는다. 말없이 죽은 사람으로만 바꾸지 않는다(원장 L-I037, 처리 문서 K19)
const NEWS_RELS = ['배우자', '정인', '의형제', '벗', '스승', '제자', '원수', '맞수', '은인', '은혜 입은 이', '사형', '사저', '사제', '사매', '아버지', '어머니', '형제자매', '자식'];
// 죽음에는 까닭이 붙는다(원장 L-A092: 「X가 세상을 떠났다」 한 줄). 세계 층이 남긴 다친 기록·독·나이에서 고른다
function worldDeathWhy(P, n, p) {
  const d = p && (p.past || []).slice().reverse().find(e => e && e.k === '죽음');
  const age = p && p.born != null ? (p.dead || P.year) - p.born : (n.age || 0);
  if (d) return d.by ? `${d.by}의 손에 쓰러져` : '싸움 끝에';
  if (p && p.body === '중독') return '몸에 든 독을 끝내 이기지 못하고';
  if (age >= 66) return '노환으로';
  if ((n.realm || 0) >= 1 || n.martial) return '강호의 일에 휘말려';
  return '병을 앓다가';
}
function worldDeathNews(P, n, p) {
  if (n.deathKnown || P.flags.quiet || !(n.rels || []).some(r => NEWS_RELS.includes(r))) return;
  n.deathKnown = 1; n.newsY = P.year;
  const i = I(), foe = (n.rels || []).includes('원수'), why = worldDeathWhy(P, n, p);
  if (!n.cause) n.cause = why;
  if (!foe && LIFE.MOURN && LIFE.MOURN.note(P, n)) return; // v4/mourn.js
  i.say(P, foe ? `원수 ${i.J(n.name, '이가')} 내 손이 닿기 전에 죽었다는 소식이 들려왔다.` : `${i.J(n.name, '이가')} ${why} 세상을 떠났다는 소식이 들려왔다.`, foe ? 'muted' : 'bond');
}
WGL.year = function* (P, evs) {
  if (!WGL.on(P)) return;
  const i = I(), w = P.world;
  // 세계 층에서 죽거나 사라진 사람은 생의 인물로도 산 사람이 아니다(죽은 원수가 칼을 들고 찾아오지 않게)
  for (const n of P.bonds || []) if (n.wp != null && n.alive !== false) { const p = WG().person(w, n.wp); if (p && (p.dead || p.gone)) { n.alive = false; if (p.dead) { n.died = p.dead; worldDeathNews(P, n, p); } } }
  WGL.syncDead(P);
  // 생에서 맺은 사이(정인·배우자·의형제·원수)가 된 세계 사람은 은원 장부에도 오른다. 그래야 세계 사건이 그 사이를 안다
  if (LIFE.WEV) for (const n of P.bonds || []) if (n.wp != null && n.alive !== false) {
    const r = n.rels || [], L = P.wgTies || [], has = k => L.some(t => t.pid === n.wp && t.k === k);
    if ((r.includes('정인') || r.includes('배우자')) && !has('정')) LIFE.WEV.addTie(P, n.wp, '정', '마음을 나눈 사이가 되었다');
    if (r.includes('의형제') && !has('의형제')) LIFE.WEV.addTie(P, n.wp, '의형제', '의형제를 맺었다');
    if (r.includes('원수') && !has('원수')) LIFE.WEV.addTie(P, n.wp, '원수', '원수가 되었다');
  }
  // 태어난 자리의 처지는 철이 들 무렵 그 해의 세상에서 고른다(그 사이 끝난 일을 들려주지 않게)
  if (!P.wgStakeSaid && P.age >= 6 && P.age <= 11 && !P.flags.quiet) {
    P.wgStake = stake(P); if (!P.wgStake) { WG().kindle(w, P.home || P.place, P.year); P.wgStake = stake(P); }
    P.wgStakeSaid = P.year; const t = P.wgStake && stakeLine(P, P.wgStake); if (t) i.say(P, t, 'muted');
  }
  // 귀
  if (!P.flags.quiet && P.age >= 8) {
    const lay = evs.filter(e => e.lay && e.k !== '소문' && e.t).map(e => [near(P, e), e]).filter(x => x[0] > 0).sort((a, b) => b[0] - a[0]).filter((x, i, l) => x[0] === 2 ? i < 1 : l[0][0] !== 2 && i < 1 && (!P.v2 || !LIFE.DIR || !LIFE.DIR.far || LIFE.DIR.far(P, 0.3))); // 가까운 일 하나, 없으면 먼 일 하나
    for (const [n, e] of lay) {
      const tr = sees(P, e) && e.tr;
      if (tr) { (P.wgKnown = P.wgKnown || []).push(e.id); }
      i.say(P, `${n === 2 ? '<b>가까운 일</b>: ' : '세상: '}${e.t}${tr ? ` <span class="truth">${tr}</span>` : ''}`, 'world');
      if (n >= 1) P.wgNear = P.year;
    }
    // 속만 있는 일(조용히 거둔 배치물, 몰래 맺은 정 따위)도 그 자리·그 세력 사람에게는 들린다.
    // 이런 장면은 겉글이 없어 세계 모의의 사건 목록(ctx.ev)에 오르지 않으므로 층의 기록에서 직접 읽는다
    const sec = w.wg.lore.slice(P.wgLi == null ? w.wg.lore.length : P.wgLi).filter(e => e.y <= P.year && !e.t && e.tr);
    for (const e of sec.filter(e => sees(P, e) && near(P, e) >= 1).slice(0, 1)) { (P.wgKnown = P.wgKnown || []).push(e.id); i.say(P, `<b>안에서만 도는 말</b>: ${e.tr}`, 'world'); }
  }
  yield* hear(P, evs);
  yield* hands(P, evs); if (!P.alive) return;
  yield* truth(P, evs); if (!P.alive) return;
  yield* comeback(P); if (!P.alive) return;
  P.wgLi = w.wg.lore.length;
  if (LIFE.WEV) { yield* LIFE.WEV.year(P, evs); if (!P.alive) return; } // 세계 사건(engine/world/worldevents.js)
  // 박자: 내 둘레에 여섯 해 넘게 아무 일이 없으면, 이미 있는 까닭 하나에 불을 붙인다
  if (P.age >= 10 && P.year - (P.wgNear || P.year - 3) >= 6) { WG().kindle(w, P.place, P.year); P.wgNear = P.year; }
};

function* hear(P, evs) {
  const i = I(), w = P.world;
  if (P.flags.quiet || P.age < 8) return;
  const reach = new Set(i.placesInRange(P, null, 1).map(([id]) => id).concat([P.place]));
  for (const e of evs.filter(e => e.lay && e.k === '소문')) {
    const s = WG().site(w, e.site); if (!s || s.state !== 'rumor' || !G.RUMORS[s.rumor]) continue;
    const p = G.PLACES2[s.place]; if (!reach.has(s.place) && !(p && p.r === P.region)) continue;
    if ((P.rumorQueue || []).some(r => r.site === s.id)) continue;
    const month = Math.min(12, (P.month || 1) + 1 + Math.floor(P.R() * 3));
    P.rumorSeen[s.rumor] = P.year;
    P.rumorQueue.push({ kind: s.rumor, place: s.place, site: s.id, siteK: s.k, month, until: P.year * 12 + month + 18 });
  }
}

// ---------- 얼굴: 세계의 사람을 생의 인물로 ----------
WGL.face = function (P, pid, rel) {
  const i = I(), w = P.world, p = WG().person(w, pid); if (!p || p.dead) return null;
  // 사건 창에서 얼굴만 보였던 사람(WGL.look)은 같은 얼굴로 만난다
  let n = (P.bonds || []).find(x => x.wp === pid) || (P.wgLook && P.wgLook[pid]);
  // 같은 곳의 같은 이름은 같은 사람이다. 장문인은 입문할 때 세계의 이름만 받고 고리(wp)가 없어서, 한 문파에 같은 이름의 문주가 둘 생겼고 하나가 죽은 뒤에도 다른 하나가 가르쳤다(2026-12-29 회귀: 철검문 호연웅)
  if (!n) { n = (P.bonds || []).find(x => x.wp == null && !x.v2id && x.alive !== false && x.name === p.n && x.fid != null && x.fid === p.fid); if (n) n.wp = pid; }
  if (!n) {
    const f = w.F[p.fid], fd = i.facDef(p.fid);
    if ((P.bonds || []).some(x => x.name === p.n && x.wp !== pid && x.alive === false)) return null; // 같은 이름의 죽은 인연이 있으면 이 얼굴로는 만나지 않는다(죽은 사람이 돌아온 것으로 읽힌다)
    n = i.makeNpc(P, `${f ? f.n + '의 ' : ''}${WG().disp(w, p).split(' ')[0]}`, [0, 0], Object.assign({ name: p.n, band: [p.realm, p.realm] }, fd ? { fac: fd } : {}));
    // 소속을 박아 둔다(makeNpc는 fac을 소속으로 쓰지 않는다). 없으면 그림이 엉뚱한 문파 무복으로 나온다
    if (f) { n.fid = p.fid; n.org = f.n; }
    n.wp = pid; n.born = p.born; n.age = P.year - p.born;
    if (p.ep) n.epithet = p.ep;
  }
  if (rel) { i.meet(P, n, rel); if (P.wgLook) delete P.wgLook[pid]; }
  return n;
};
// 세계 사람의 얼굴만 빌린다(사건 창의 그림). 인연에 올리지 않고, 나중에 만나면 이 얼굴 그대로 만난다
WGL.look = function (P, pid) {
  const p = WG().person(P.world, pid); if (!p || p.dead) return null;
  const n = (P.bonds || []).find(x => x.wp === pid); if (n) return n;
  P.wgLook = P.wgLook || {};
  if (!P.wgLook[pid]) { const keys = Object.keys(P.wgLook); if (keys.length > 40) delete P.wgLook[keys[0]]; P.wgLook[pid] = WGL.face(P, pid); }
  return P.wgLook[pid];
};

// ---------- 손 ----------
// 맡겨 두기(자동)로 사는 생도 갈림길을 지난다: 운에 맡겨 고른다
const autoCh = P => { const r = P.R(); return r < 0.4 ? 2 : r < 0.7 ? 0 : 1; };
const able = P => P.member && P.age >= 16 && P.realm >= 1 && !P.captivity && !P.jail && !P.closed && (P.hurt || 0) < 2 && !(P.chain && !P.chain.paused);
function* hands(P, evs) {
  const i = I(), w = P.world, m = P.member; if (!able(P)) return;
  const asked = P.wgAsked = P.wgAsked || {};
  for (const e of evs.filter(e => e.lay && e.arc && (e.st === 1 || e.st === 2))) {
    const a = WG().arc(w, e.arc); if (!a || a.done || (a.a !== m.fid && a.b !== m.fid) || asked[a.id + ':' + e.st]) continue;
    asked[a.id + ':' + e.st] = 1;
    const mineF = w.F[m.fid], other = w.F[a.a === m.fid ? a.b : a.a];
    const myP = WG().person(w, a.a === m.fid ? a.pa : a.pb), foeP = WG().person(w, a.a === m.fid ? a.pb : a.pa);
    const myN = myP ? WG().disp(w, myP) : '장로', foeN = foeP ? `${other ? other.n + '의 ' : ''}${WG().disp(w, foeP)}` : (other ? other.n : '저쪽');
    // 대본은 data/jh_road.js jx_feud. 겪을 이야기가 남아 있을 때만 묻고, 다툼 자체는 세계 층이 이어 간다(2026-12-24)
    if (!LIFE.ACT || !LIFE.ACT.def('jx_feud')) return;
    const hurtP = e.st === 2 ? (e.ppl || []).map(id => WG().person(w, id)).find(p => p && p.fid === m.fid && p.body !== '멀쩡' && !p.dead) : null, of = other && i.facDef(other.id) ? { fac: i.facDef(other.id) } : {};
    if (myP) WGL.face(P, myP.id, '아는 사람');
    const arg = { st: e.st, inner: !other, low: P.age <= 35 && (m.rank || 0) < 3, /* 허드렛일이 돌아오는 자리인가 */ myDead: !!(myP && myP.dead), foeDead: !!(foeP && foeP.dead), line: e.t, k: a.k, myN, foeN: foeP ? WG().disp(w, foeP) : '저쪽 어른', mine: mineF.n, other: other ? other.n : '저쪽', hurtN: hurtP ? WG().disp(w, hurtP) : null, foeFace: null,
      nudge: d => { if (d) WG().nudge(w, a.id, d); }, help: v => WG().help(w, a.id, m.fid, v),
      tie: (kind, why) => { if (foeP) { WGL.face(P, foeP.id, '아는 사람'); if (LIFE.WEV) LIFE.WEV.addTie(P, foeP.id, kind, why); } },
      fight: function* (n, title) {
        if (!n) { const foe = foeP && !foeP.dead ? WGL.face(P, foeP.id) : null; n = foe && foe.realm <= P.realm + 1 ? foe : i.makeNpc(P, `${other ? other.n + '의 ' : ''}무사`, [0, 1], of); arg.foeFace = n === foe ? foe : null; }
        return yield* i.fightAsk(P, n, title || a.whyT || '결판', { lethal: true });
      },
      beat: () => { if (arg.foeFace) { i.meet(P, arg.foeFace, '원수'); if (LIFE.WEV) LIFE.WEV.addTie(P, foeP.id, '원', `${a.whyT || '결판'}에서 나에게 졌다`); } },
      save: v => { const n = WGL.face(P, hurtP.id, '아는 사람'); if (n) { n.bond = (n.bond || 0) + v; if (v >= 30) i.meet(P, n, '은인'); } if (v >= 30 && LIFE.WEV) LIFE.WEV.addTie(P, hurtP.id, '은', '자객이 든 밤에 곁을 지켰다'); hurtP.saved = P.year; },
      lose: () => { hurtP.dead = P.year; } };
    P._mineArc = 1; try { yield* LIFE.ACT.run(P, { id: 'jx_feud', n: e.st === 1 ? '시비' : '피', arg }, P.month); } finally { delete P._mineArc; } // 내 소속이 얽힌 다툼은 줄이지 않는다(engine/events/director.js room)
    return;
  }
}
// 속을 안다: 가려진 피값(겉은 사고, 속은 누군가의 손)을 알게 되면 고른다
function* truth(P, evs) {
  const i = I(), w = P.world;
  if (P.age < 14 || P.flags.quiet) return;
  const asked = P.wgTold = P.wgTold || {};
  for (const e of evs.filter(e => e.lay && e.tr && sees(P, e) && near(P, e) >= 1)) {
    const a = WG().secretOf(w, e.ppl || []);
    if (!a || asked[a.id] || !w.F[a.a] || !w.F[a.b]) continue;
    asked[a.id] = 1;
    const A = w.F[a.a], B = w.F[a.b], culprit = WG().person(w, a.who);
    const text = `${e.tr} ${A.n}에서는 아직 짐승이나 사고로 알고 있다.`;
    const ch = LIFE.AUTO.delegated(P) ? autoCh(P) : yield { ask: '아는 것', text, month: P.month, options: [[`${A.n}에 알린다`, '피값이 제자리를 찾는다'], ['값을 받고 판다', '돈이 되지만 누군가 기억한다'], ['아무에게도 말하지 않고 묻어 둔다', '']] };
    i.say(P, text, 'world');
    if (ch === 0) { i.say(P, `▸ ${A.n}에 알린다`, 'pick'); WG().reveal(w, a.id, P.year, P.name); i.addFame(P, 20); i.say(P, `${A.n} 사람들이 내 말을 받아 적었다. 그날부터 ${culprit ? WG().disp(w, culprit) + '의' : '그 사람의'} 이름이 그쪽 산문에서 오르내렸다.`, 'ok'); if (culprit) { WGL.face(P, culprit.id, '원수'); if (LIFE.WEV) LIFE.WEV.addTie(P, culprit.id, '원', '가려 둔 일을 내가 드러냈다'); } }
    else if (ch === 1) { i.say(P, '▸ 값을 받고 판다', 'pick'); P.wealth = (P.wealth || 0) + 20; WG().reveal(w, a.id, P.year, null); i.say(P, `하오문 사람이 은자를 세어 주었다. 말은 내 손을 떠났다. ${B.n}에서도 누가 팔았는지 곧 알게 될 것이다.`, 'muted'); if (!(P.member && B.id === P.member.fid)) P.wgFoes = (P.wgFoes || []).concat([{ fid: B.id, n: B.n, k: '판 말', y: P.year, place: P.place }]); } // 내 소속이면 바깥 원수가 아니라 안의 색출로 간다(원장 L-A418)
    else i.say(P, '▸ 아무에게도 말하지 않고 묻어 둔다', 'pick');
    // 내 소속 사람이 한 일을 남의 세력에 알리거나 팔았으면 소속 안에서 말이 샌 곳을 캔다(원장 L-A418)
    if (ch !== 2 && P.member && culprit && culprit.fid === P.member.fid && A.id !== P.member.fid) {
      P.merit = Math.max(0, (P.merit || 0) - 10); P.flags.leaker = P.year;
      if (LIFE.ORG && LIFE.ORG.st) LIFE.ORG.st(P, -12);
      i.say(P, `얼마 뒤 ${i.J((w.F[P.member.fid] || {}).n || '우리 쪽', '이가')} 안에서 말이 샌 곳을 캐기 시작했다. 윗사람들이 나를 부르는 일이 잦아졌다.`, 'ng');
    }
    return;
  }
}

// ---------- 배치물: 쫓기 시작했다 / 끝났다 ----------
WGL.started = function (P, r) {
  if (!WGL.on(P) || !r.site) return;
  WG().chase(P.world, r.site, P.year);
  const snap = { pills: (P.pills || []).length, ate: (P.cnt || {}).영약 || 0, weapon: P.weapon || 0, books: (P.books || []).length, arts: P.arts.length, treasures: (P.treasures || []).length };
  const S = P.chain; const s = WG().site(P.world, r.site);
  if (S && (S.v.placeId === r.place)) {
    S.v.site = r.site; S.v.site0 = snap;
    if (s && s.c === '영물' && S.n.beast) S.n.beast.name = s.k; // 소문의 영물과 마주치는 영물이 같은 짐승이게
  } else { const th = (P.threads || []).find(t => t.place === r.place && t.kind === r.kind && !t.site); if (th) { th.site = r.site; th.site0 = snap; } }
};
// 그 자리에서 먹은 영약도 거둔 것으로 센다(P.cnt.영약은 먹은·받은 영약 수). 안 세면 내가 먹은 영초를 세상 소식이 남에게 넘겼다(원장 L-A475)
const gotSince = (P, a) => !!a && ((P.pills || []).length > a.pills || (a.ate != null && ((P.cnt || {}).영약 || 0) > a.ate) || (P.weapon || 0) > a.weapon || (P.books || []).length > a.books || P.arts.length > a.arts || (P.treasures || []).length > a.treasures);
WGL.ended = function (P, site, snap, quit, won) {
  if (!WGL.on(P) || !site) return;
  const got = !quit && (won || gotSince(P, snap)); // won: 소문을 끝까지 쫓아 끝에 닿았다(먹었든 팔았든 내 손을 거쳤다, 원장 L-A475)
  const losers = WG().playerResult(P.world, site, P.year, got, P.epithet ? `「${P.epithet}」 ${P.name}` : `이름 없던 ${P.name}`) || [];
  const s = WG().site(P.world, site);
  const foes = losers.filter(f => f.t === '사' || f.t === '마');
  if (got && foes.length && s) {
    P.wgFoes = (P.wgFoes || []).concat(foes.map(f => ({ fid: f.id, n: f.n, k: s.k, y: P.year, place: s.place })));
    I().say(P, `${s.k} 소문을 쫓던 ${I().J(foes.map(f => f.n).join('·'), '이가')} 빈손으로 돌아갔다. 누가 가로챘는지 그들도 곧 알게 될 것이다.`, 'muted');
  }
};
WGL.takenBy = function (P, site) {
  if (!WGL.on(P) || !site) return null;
  const w = P.world, s = WG().site(w, site); if (!s || s.state !== 'taken' || s.holder === 'player') return null;
  const f = w.F[s.holder], p = s.byP && WG().person(w, s.byP); return f ? (p ? `${f.n}의 ${WG().disp(w, p)}` : f.n) : null;
};
// 빈손이 된 세력·말을 판 상대가 찾아온다(한 번)
function* comeback(P) {
  const i = I(), w = P.world;
  const list = P.wgFoes || []; if (!list.length) return;
  const x = list[0];
  if (P.year - x.y < 1) return;
  const f = w.F[x.fid];
  if (!f || !f.alive || P.year - x.y > 4) { P.wgFoes = list.slice(1); return; }
  if (P.R() >= 0.4 || P.captivity || P.jail || P.closed || P.age < 15) return;
  P.wgFoes = list.slice(1);
  const lead = WG().people(w, f.id).find(p => p.seat !== '수장' && p.body === '멀쩡');
  const n = lead && lead.realm <= P.realm + 1 ? WGL.face(P, lead.id) : i.makeNpc(P, `${f.n}의 추적자`, [0, 1], i.facDef(f.id) ? { fac: i.facDef(f.id) } : {});
  i.say(P, x.k === '판 말' ? `내가 판 말을 ${f.n}${i.J(f.n, '은는').slice(f.n.length)} 잊지 않았다. 어느 저녁 낯선 자들이 숙소 앞을 막아섰다. "입이 가벼운 값을 받으러 왔다."` : `${i.atText({ place: x.place })}의 ${x.k} 일을 ${f.n}${i.J(f.n, '은는').slice(f.n.length)} 잊지 않았다. 어느 저녁 낯선 자들이 숙소 앞을 막아섰다. "${x.k}, 가로챈 값을 받으러 왔다."`, 'ng');
  i.meet(P, n, '원수');
  const r = yield* i.fightAsk(P, n, `${f.n}의 추적`, { lethal: true });
  if (!P.alive) return;
  if (r && r.win) { i.addFame(P, 60); i.say(P, `물리쳤다. ${f.n}에게 내 이름이 남았다.`, 'ok'); }
}

// ---------- 화면용 ----------
// 소속 화면: 내 세력이 지금 하려는 일, 맹약, 얽힌 갈등, 자리의 사람
WGL.view = function (P) {
  if (!WGL.on(P)) return null;
  const w = P.world, id = (P.force && P.force.wid) || (P.member && P.member.fid); if (!id || !w.F[id]) return null;
  const goal = WG().goalText(w, id);
  const pacts = WG().pacts(w, id).map(x => w.F[x].n);
  const ST = ['불씨', '시비', '피를 봄', '결판'];
  const debts = WG().liveArcs(w, id).filter(a => !a.blind && a.b).map(a => ({ k: a.k === '피값' ? '피의 빚' : a.k === '경계' ? '경계 다툼' : a.k === '수탈' ? '수탈' : a.k, o: (w.F[a.a === id ? a.b : a.a] || {}).n, st: ST[a.st] })).filter(x => x.o);
  const people = WG().people(w, id).map(p => WG().disp(w, p));
  // 나와 세계 사람 사이의 은원(engine/world/worldevents.js): 살아 있는 사람만, 최근 것부터
  const TL = { 은: '내게 은혜를 입었다', 빚: '내가 은혜를 입었다', 원: '나를 원망한다', 원수: '내 원수', 의형제: '의형제', 정: '마음을 준 사이' };
  const ties = (P.wgTies || []).slice().sort((a, b) => b.y - a.y).map(t => { const p = WG().person(w, t.pid); return p && !p.dead && !p.gone ? { n: `${(w.F[p.fid] || {}).n ? w.F[p.fid].n + '의 ' : ''}${WG().disp(w, p)}`, k: t.k, l: TL[t.k] || t.k } : null; }).filter(Boolean).slice(0, 6);
  return { goal, pacts, debts, people, ties };
};
// 연대기: 이 세계에서 있었던 일(최근 것부터). 내가 속을 아는 일은 속까지
WGL.chronicle = function (P, n = 40) {
  if (!WGL.on(P)) return [];
  const known = new Set(P.wgKnown || []);
  return P.world.wg.lore.filter(e => e.y <= P.year && e.k !== '소문' && (e.t || known.has(e.id))).slice(-n).reverse().map(e => Object.assign({}, e, { t: e.t || e.tr, tr: known.has(e.id) && e.t ? e.tr : null }));
};
// 지도: 살아 있는 갈등(시비 이상)과 그 자리
WGL.mapArcs = function (P) {
  if (!WGL.on(P)) return [];
  const w = P.world, known = new Set(P.wgKnown || []);
  return w.wg.arcs.filter(a => !a.done && !a.blind && a.st >= 1 && a.b).map(a => { const e = a.beats[a.beats.length - 1] || {}; return { id: a.id, k: a.k, st: a.st, a: a.a, b: a.b, an: (w.F[a.a] || {}).n, bn: (w.F[a.b] || {}).n, place: a.pl || (w.F[a.b] || {}).home, text: e.t || '', tr: known.has(e.id) ? e.tr : null }; }).filter(x => x.place && G.PLACES2[x.place]);
};
WGL.worldName = P => (WGL.on(P) ? WG().name(P.world.wg.seed) : null);
})(typeof window !== 'undefined' ? window : globalThis);
