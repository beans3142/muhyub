// 길이 갈리는 일(2026-12-24 사용자: 속가를 만들거나 생업으로 빠지는 것처럼 헤어지는 이벤트도 필요하다). 규칙은 docs/design/systems/v2-growth.md 6절, 대본은 v2/data/partings.js.
// 같은 문에서 자란 사람(사형제·동료)과 내 제자는 저마다의 처지에서 산을 내려가고, 사문 밖의 벗과 의형제는 길과 깃발과 금령이 갈라놓는다. 떠난 사람은 세계에 남아 그 일을 하며 살고, 여러 해 뒤에 다시 만난다.
// 바깥에서 부르는 것: year(P) 해마다 / scene(P, q, mo) v2.js의 달 칸 / visit(P, n) 찾아가기(engine/relationships/rapport.js) / leave(P, n, k) 장면 없이 떠나보낸다(검사용)
(function (G) {
'use strict';
const LIFE = G.LIFE, D = G.PARTINGS; if (!LIFE || !D) return;
const PT = LIFE.PART = {}, I = () => LIFE._in;
const has = (n, l) => (n.rels || []).some(r => l.includes(r));
const UP = ['사형', '사저'], DOWN = ['사제', '사매'], SAME = ['동료', '동문', '사촌'];
const strH = s => { let h = 2166136261; for (const ch of String(s)) h = Math.imul(h ^ ch.codePointAt(0), 16777619); h ^= h >>> 15; h = Math.imul(h, 2246822519); h ^= h >>> 13; h = Math.imul(h, 3266489917); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
const rnd = (P, n, tag) => strH(`${P.seed}|${n.id}|${P.year}|${tag}`);
const pick = (l, u) => l[Math.floor(u * l.length) % l.length];
const cellOf = n => (n.realm || 0) * 3 + (n.stage || 0);
const facOf = P => P.member && I().facDef(P.member.fid);
const st = P => P.v2.part = P.v2.part || { last: 0, n: 0, log: [] };

// ---------- 누가 떠날 수 있는가 ----------
// 가족·정인·원수·줄거리 인물·설계된 세계 인물은 제 이야기가 따로 있다
function mine(P, n) {
  if (!n || n.alive === false || n.v2id || n.beast || n.legend || n.saga || n.captive || n.missing || n.gone || n.sentDown || n.parted || n.storyOnly) return false;
  if (has(n, ['가족', '형제자매', '자식', '배우자', '정인', '혼약', '마음에 둔 사람', '원수', '스승', '사부', '옛 동문', '수하'])) return false;
  const f = facOf(P), same = !!f && n.fid === f.id;
  return same && has(n, UP.concat(DOWN, SAME)) || has(n, ['제자']) && (same || !!P.force);
}
// 사문 밖의 벗. 떠날 산문이 없으니 길·깃발·찾는 사람·밭·닫힌 문이 둘을 가른다. 대등하게 말을 놓는 대본이라 나이가 크게 벌어진 사이는 뺀다
const PAL = ['의형제', '벗'], PALK = ['road', 'flag', 'seek', 'plow', 'shut'];
function pal(P, n) {
  if (!n || n.alive === false || n.v2id || n.beast || n.legend || n.saga || n.captive || n.missing || n.gone || n.sentDown || n.parted || n.storyOnly) return false;
  if (P.walks && /^v4:/.test(n.sideId || '')) return false; // 손으로 쓴 이야기의 사람은 제 앞일이 그 이야기에 적혀 있다. 도장을 물려받은 사람이 떠돌이가 되어 남의 집 무사로 들어가지 않는다
  if (!has(n, PAL) || has(n, UP.concat(DOWN, SAME, ['제자', '가족', '형제자매', '자식', '배우자', '정인', '혼약', '마음에 둔 사람', '원수', '스승', '사부', '옛 동문', '수하', '단골']))) return false;
  return !(P.member && n.fid === P.member.fid) && P.age >= 16 && n.age >= P.age - 8 && n.age <= P.age + 14;
}
const can = (P, n) => mine(P, n) || pal(P, n);
// 떠돌던 벗에게 자리를 주는 쪽. 내 편과 등진 세력이고, 마교는 아무나 받지 않으니 뺀다
const foesOf = P => { const my = facOf(P) || {}; return LIFE.nearOnly(P, G.FACTIONS.filter(x => (OPP[my.t] || []).includes(x.t) && x.lad !== 'demon' && x.at && G.PLACES2[x.at] && I().factionAlive(P, x.id))); };
// 두 집이 등을 돌렸는가: 편이 다르거나, 두 세력 사이에 요 몇 해 다툼이 붙었다
const OPP = { 정: ['사', '마'], 사: ['정'], 마: ['정'] }, against = (P, a, b) => (OPP[a.t] || []).includes(b.t) || Object.values(((P.world || {}).wg || {}).arcs || {}).some(x => x.y >= P.year - 6 && ['피값', '경계', '원한'].includes(x.k) && (x.a === a.id && x.b === b.id || x.a === b.id && x.b === a.id));
const seatOf = (P, n) => has(n, ['제자']) || has(n, DOWN) ? 'down' : 'up';

// ---------- 까닭 ----------
// 저마다의 처지가 정하는 무게. 0이면 그 길은 그 사람의 것이 아니다. 까닭 없는 이별은 없다
PT.why = function (P, n) {
  const w0 = pal(P, n) ? palWhy(P, n) : ownWhy(P, n), done = st(P).log.map(x => x.k);
  for (const k in w0) { const m = done.filter(x => x === k).length; if (m) w0[k] *= P.walks ? 0 : [1, 0.15, 0.03][Math.min(2, m)]; } // 한 생에 같은 이별이 되풀이되지 않는다
  return w0;
};
function palWhy(P, n) {
  const w = {}, age = n.age || 0, c = cellOf(n), f = n.fid && I().facDef(n.fid), my = facOf(P), keeper = /주인|점원|의원|훈장|촌장|총관/.test(n.role || ''), u = t => strH(`${P.seed}|${n.id}|${t}`);
  if (age < 17) return w;
  if (f) { // 남의 문파에 몸담은 벗은 제 발로 떠나지 않는다. 두 집이 등을 돌릴 때 갈린다
    if (my && n.realm >= 1 && !keeper && !P.force && !(P.flags && P.flags.leader === my.id) && !/장문|가주|방주|교주|문주|방장/.test(n.role || '') && against(P, my, f)) w.shut = 2.4;
    return w;
  }
  if (!keeper && !n.married && age <= 40) w.road = 0.9;
  if (!keeper && c >= 3 && c <= 14 && age <= 42 && foesOf(P).length) w.flag = 0.9;
  if (age <= 48 && u('잃은 동생') < 0.3) w.seek = 1.5;                       // 잃은 식구가 있는 사람은 정해져 있다
  if (!keeper && c >= 3 && age >= 33 && age <= 60) w.plow = 0.7 + (age - 33) * 0.05;  // 칼로 나이 든 떠돌이
  return w;
}
function ownWhy(P, n) {
  const f = I().facDef(n.fid) || facOf(P) || {}, lad = f.lad || 'sect', house = ['sect', 'clan'].includes(lad), age = n.age || 0, c = cellOf(n), g = n.gr || {}, dis = has(n, ['제자']);
  const stuck = P.year - (g.up || n.since || P.year), tal = n.tal == null ? 0.74 : n.tal, heart = n.apt ? n.apt.심성 : 35 + tal * 32 + (strH(`${P.seed}|${n.id}|${n.name}심성`) + strH(`${P.seed}|${n.id}|심성${n.name}`) - 1) * 17, monk = f.rel === '불', w = {};
  if (age < 17) return w;
  const boss = !!P.force || !!(P.member && P.flags && P.flags.leader === P.member.fid); // 내가 그 문의 주인이면 내보내고 내쫓는 일은 남이 정하지 않는다
  if (g.maim && g.hurt > 0) w.hurt = 6;                                                            // 크게 다친 몸
  if (house && age >= 27 && age <= 50 && c >= 7 && c <= 14 && stuck >= 4) w.dojo = 0.7 + stuck * 0.12;                     // 벽 앞에서 여러 해
  if (house && age >= 32 && age <= 56 && c >= 11 && c <= 16 && !monk) w.secular = 0.7 + (c - 11) * 0.25 + (stuck >= 4 ? 0.4 : 0);    // 한 자리 할 만큼 자랐는데 위에 자리가 없다
  if (age <= 38 && c <= 10 && !monk && !['demon'].includes(lad)) w.trade = 0.5 + Math.max(0, 0.8 - tal) * 2 + (stuck >= 3 ? 0.4 : 0);     // 집안의 일
  if (!monk && !n.married && age >= 19 && age <= 34) w.wed = lad === 'clan' && n.sex !== 'f' ? 0.25 : 0.8;                  // 세가의 아들은 집에 남는다
  if (monk && !dis && age >= 18 && age <= 42) w.laic = 0.9 + (heart < 52 ? 0.6 : 0);                                              // 계를 지키지 못하는 마음
  if (!boss && !dis && age >= 25 && age <= 52 && c >= 9) w.post = 0.45 + (heart >= 58 ? 0.4 : 0);                                              // 믿고 내보낼 만한 사람
  if (!boss && house && !dis && age >= 18 && age <= 42 && heart < 56) w.expel = 0.35 + (56 - heart) * 0.05 + (g.slump ? 0.5 : 0);               // 참지 못하는 성미
  return w;
}

// ---------- 해마다 ----------
PT.year = function (P) {
  if (!P.v2 || !P.alive || P.age < 13) return;
  const s = st(P); for (const n of P.bonds) if (n.parted && n.alive !== false) fare(P, n);
  const q = P.v2.queue; if (q.some(x => x.k === 'part')) return;
  // 다시 만남이 먼저다
  const back = P.bonds.filter(n => n.parted && !n.parted.met && n.alive !== false && !n.gone && !n.captive && P.year - n.parted.y >= 5 && !has(n, ['원수']));
  for (const n of back) {
    const near = regOf(n.parted.at) === regOf(P.place), u = rnd(P, n, '재회');
    if (u < (near ? 0.3 : 0.14) + Math.min(0.2, (P.year - n.parted.y - 5) * 0.03) + (n.bond >= 40 ? 0.08 : 0)) { q.push({ k: 'part', back: 1, id: n.id, y: P.year, mo: 2 + Math.floor(rnd(P, n, '달') * 9) }); return; }
  }
  if (P.jail || P.captivity || P.closed) return;
  const l = P.bonds.filter(n => can(P, n) && !(n.stayY > P.year - 6));
  // 가까웠던 사람과의 이별은 장면으로, 데면데면한 사람은 소식으로 듣는다. 해마다 많아야 한 사람이다
  const go = l.map(n => { const w = PT.why(P, n), t = Object.values(w).reduce((a, b) => a + b, 0); return { n, w, t, p: 1 - Math.exp(-0.034 * t) }; }).filter(x => x.t > 0 && rnd(P, x.n, '길') < x.p);
  if (!go.length || (P.year - s.last < 2 && !go.some(x => x.w.hurt))) return;
  const x = go.sort((a, b) => (b.n.bond || 0) - (a.n.bond || 0))[0]; let r = rnd(P, x.n, '갈래') * x.t, k = null; for (const j in x.w) { k = j; r -= x.w[j]; if (r <= 0) break; }
  s.last = P.year;
  if ((x.n.bond || 0) >= 5) q.push({ k: 'part', id: x.n.id, w: k, y: P.year, mo: 2 + Math.floor(rnd(P, x.n, '달') * 10) });
  else { PT.leave(P, x.n, k); const t = LEFT[k](varsOf(P, x.n, k)); if ((P.month || 1) >= 3 || !P.v2 || !P.v2.newsQ) I().say(P, t, 'bond', 3); else P.v2.newsQ.push({ y: P.year, mo: 3, t, cls: 'bond' }); } // 해 머리에 굴린 삼월 소식은 삼월에 적는다. 정월 사건보다 먼저 찍혀 달이 거꾸로 갔다(원장 L-A036)
};
const J = (w, p) => I().J(w, p);
// 데면데면하던 사람이 떠난 것은 빈자리로 안다
const LEFT = {
  dojo: v => `${J(v.name, '이가')} ${v.at}에 무관을 열러 내려갔다고 했다. 아침 구령이 한 목소리 얇아졌다.`,
  secular: v => `${J(v.name, '이가')} ${v.at}에 ${J(v.org, '을를')} 세웠다고 했다. 인사는 어른들께만 하고 갔다.`,
  trade: v => `${v.name}의 집에서 사람이 다녀간 뒤로 그 자리가 비었다. ${v.at}에서 ${J(v.job, '을를')} 한다고 했다.`,
  wed: v => `${J(v.name, '이가')} 혼인해 ${J(v.at, '으로')} 갔다. 나는 며칠이 지나서야 남은 떡으로 알았다.`,
  laic: v => `새벽 예불에 ${v.name}의 방석이 보이지 않았다. 산을 내려갔다고만 했다.`,
  post: v => `${J(v.name, '이가')} 패를 받아 ${v.at}의 ${J(v.org, '으로')} 떠났다. 배웅은 짧았다.`,
  expel: v => `명부에서 ${v.name}의 이름에 먹줄이 그어져 있었다. 까닭을 묻는 사람은 없었다.`,
  road: v => `${J(v.name, '이가')} 서역 가는 상단을 따라 떠났다고 했다. 자주 앉던 자리에 모르는 사람이 앉아 있었다.`,
  flag: v => `${J(v.name, '이가')} ${v.org}의 패를 찼다고 했다. 그 말을 들은 뒤로는 길에서 마주친 적이 없다.`,
  seek: v => `${J(v.name, '이가')} 잃은 동생을 찾아 ${J(v.at, '으로')} 갔다고 했다. 동생이 있었다는 말은 그때 처음 들었다.`,
  plow: v => `${J(v.name, '이가')} 칼을 녹이고 ${v.at}에 밭을 샀다고 했다. 대장장이가 쟁기날을 보여 주며 해 준 말이다.`,
  shut: v => `어른들이 ${v.org} 사람과 사사로이 만나지 말라고 했다. ${v.name}에게서 오던 소식도 그 무렵 끊겼다.`,
  hurt: v => `다친 몸이 낫지 않아 ${J(v.name, '이가')} ${J(v.at, '으로')} 내려갔다. 칼은 칼걸이에 그대로 걸려 있었다.`,
};

// ---------- 떠난 뒤의 삶 ----------
const regOf = id => (G.PLACES2[id] || {}).r;
const DOJO = ['청송', '백운', '정심', '대현', '숭무', '진양', '한백', '의정'], SEC = ['청운문', '송백문', '정의문', '추풍문', '백학문', '한송문'];
function plan(P, n, k) {
  if (n.partPlan && n.partPlan.k === k) return n.partPlan;
  const u = t => strH(`${P.seed}|${n.id}|${k}|${t}`), f = I().facDef(n.fid) || facOf(P) || {}, base = f.at || n.home || P.place, r0 = regOf(base);
  const towns = Object.keys(G.PLACES2).filter(id => id !== base && id !== P.place && ['성', '진'].includes(G.PLACES2[id].t)), near = towns.filter(id => regOf(id) === r0);
  let at = pick(near.length && u('곁') < 0.7 ? near : towns.length ? towns : [base], u('고을'));
  let foe = null; if (k === 'flag') { const l = foesOf(P), nr = l.filter(x => regOf(x.at) === r0); foe = (nr.length ? nr : l).length ? pick(nr.length ? nr : l, u('깃발')) : null; if (foe) at = foe.at; }
  if (k === 'shut' && f.at && G.PLACES2[f.at]) at = f.at;
  const an = I().placeName(at);
  const war = P.world && P.world.F && P.world.F.league && P.world.F.league.alive !== false && f.t === '정' && ((P.world.v2 || {}).firedSet || {}).war1 != null, up = seatOf(P, n) === 'up';
  const job = pick(up ? ['대장간', '떡집', '기름집', '옹기점'] : ['객잔', '국밥집', '주막'], u('일'));
  const org = k === 'flag' ? (foe ? foe.n : null) : k === 'shut' ? f.n : k === 'dojo' ? pick(DOJO, u('이름')) + '무관' : k === 'secular' ? pick(SEC, u('이름')) : k === 'post' ? (war ? '무림맹 분타' : `${f.n || ''} ${f.lad === 'sect' ? '분관' : f.lad === 'clan' ? '별장' : '분타'}`) : null;
  return n.partPlan = { k, foe: foe && foe.id, at, an, job, org, kin: u('부모') < 0.5 ? '아버지' : '어머니', league: k === 'post' && war };
}
function varsOf(P, n, k) {
  const p = plan(P, n, k), f = I().facDef(n.parted ? n.parted.from : n.fid) || facOf(P) || {}, clan = f.lad === 'clan', me = P.dharma || P.name, rel = n.parted ? n.parted.rel : (n.rels || []).find(r => UP.concat(DOWN, SAME, ['제자']).includes(r)), fem = P.sex === 'f';
  const given = me.length >= 3 ? me.slice(me.length >= 4 ? 2 : 1) : me, call = UP.includes(rel) ? (fem ? '사매' : '사제') : DOWN.includes(rel) ? (fem ? '사저' : '사형') : rel === '제자' ? '스승님' : given;
  return { name: n.name, call, title: UP.includes(rel) ? rel : n.name, at: p.an, org: p.org || '', job: p.job, kin: p.kin, gate: clan ? '대문' : '산문', main: clan ? '본가' : f.lad === 'sect' ? '본산' : '총단', house: clan ? '본가' : '사문', teacher: rel === '제자' ? '연무장 교두님' : clan ? '교두님' : '사부님', kids: clan ? '아이들' : '동자들',
    inlaw: n.sex === 'f' ? '시댁' : '처가', ride: n.sex === 'f' ? '가마' : '말', thief: n.sex === 'f' ? '아주머니' : '아저씨', hair: n.sex === 'f' ? '쪽' : '상투' };
}
const SLOW = ['seek', 'shut']; // 찾은 사람을 다시 잃거나 오른 자리가 해마다 뒤집히지 않는다. 한 번 갈리면 그대로다
const FORT = ['기욺', '버팀', '번창'];
function tagsOf(P, n, vis) {
  const p = n.parted, rel = p ? p.rel : (n.rels || []).find(r => UP.concat(DOWN, SAME, ['제자']).includes(r)), f = I().facDef(p ? p.from : n.fid);
  const t = [UP.includes(rel) ? '손위' : DOWN.includes(rel) || rel === '제자' ? '손아래' : '또래', n.sex === 'f' ? '그여' : '그남']; if (f && f.lad === 'clan') t.push('세가');
  if (p) t.push(FORT[p.fort], vis ? '찾아감' : '지나감', ...(p.mark || [])); return t;
}
const ROLE = { dojo: v => `${v.org} 관주`, secular: v => `${v.org} 문주`, trade: v => `${v.job} 주인`, wed: v => `${v.at}에서 사는 사람`, laic: v => `${v.at}에서 사는 환속한 사람`, post: v => `${v.org} 무사`, expel: v => '이름이 지워진 무인', hurt: v => '칼을 놓은 사람', road: v => '서역 상단을 따라다니는 사람', flag: v => `${v.org} 무사`, seek: v => '잃은 동생을 찾는 사람', plow: v => `${v.at}의 농부` };
// 산을 내려간다. 사이는 남고(옛 동문), 자리와 사는 곳과 배우는 곳이 바뀐다
PT.leave = function (P, n, k, mark) {
  const out = PALK.includes(k);
  const v = varsOf(P, n, k), p = plan(P, n, k), rel = (n.rels || []).find(r => UP.concat(DOWN, SAME, ['제자'], PAL).includes(r)) || '동문', u = rnd(P, n, '형편');
  n.parted = { k, y: P.year, at: p.at, from: n.fid || null, rel, org: p.org, fort: u < 0.25 && !SLOW.includes(k) ? 0 : 1, mark: mark ? [mark] : [], log: [] };
  if (rel === '제자') n.sentDown = true; else n.rels = [...new Set(n.rels.map(r => UP.concat(DOWN, SAME).includes(r) ? '옛 동문' : r))];
  if (out) n.rels = [...new Set(n.rels.map(r => PAL.includes(r) ? '옛 벗' : r))]; // 곁에 없는 벗은 벗의 일에 불려 나오지 않는다. 다시 만나면 돌아온다
  if (k === 'post') { if (p.league) n.fid = 'league'; } else if (k === 'flag') n.fid = p.foe; else if (k !== 'shut') n.fid = null; // 분관에 나간 사람은 여전히 사문 사람이다
  if (k === 'shut') n.far = true; // 남의 문파 사람은 제자리에 그대로 있고 둘 사이만 닫힌다
  else { n.org = k === 'post' && !p.league ? (I().facDef(n.fid) || {}).n || p.org : p.org || null; n.role = ROLE[k](v); n.title = n.role; n.titleLv = 9; n.home = p.at; n.far = true; n.seat = null; }
  if (k === 'wed') n.married = P.year; if (k === 'trade' || k === 'plow') n.quitArt = true;
  if (k === 'hurt' && LIFE.GROW && !(n.gr && n.gr.maim)) LIFE.GROW.maim(P, n);
  (n.log = n.log || []).push(`${P.age}세 · 길이 갈렸다`); st(P).log.push({ k, id: n.id, y: P.year }); st(P).n++;
  if (LIFE.GROW) LIFE.GROW.mark(P, n);
};
// 그 사람의 한 해. 경지와 마음과 세상 형편이 살림을 정한다. 도운 것은 여러 해를 간다
function fare(P, n) {
  const p = n.parted; if (p.fy === P.year) return; p.fy = P.year; if (P.year === p.y || SLOW.includes(p.k) && p.fort !== 1) return;
  const c = cellOf(n), sk = ['trade', 'wed', 'road', 'plow', 'seek'].includes(p.k) ? (n.tal || 0.74) - 0.7 : (c - (p.k === 'secular' ? 13 : 9)) * 0.04, help = (p.mark || []).some(m => ['빚', '도움', '선물', '보증'].includes(m)) ? 0.05 : 0, war = P.era && P.era.dz && P.era.dz.war >= 0.5 ? 0.09 : 0, u = rnd(P, n, '살림');
  const up = Math.max(0.03, 0.11 + sk + help - war), dn = Math.max(0.03, 0.1 - sk * 0.7 - help + war), f0 = p.fort;
  if (u < up) p.fort = Math.min(2, p.fort + 1); else if (u > 1 - dn) p.fort = Math.max(0, p.fort - 1);
  if (p.fort === f0) return; p.log.push([P.year, p.fort]);
  const ln = D[p.k].news[p.fort]; if (ln && (n.bond || 0) >= 15 && !(p.told || {})[p.fort] && P.year - p.y >= 2) { (p.told = p.told || {})[p.fort] = P.year; I().say(P, LIFE.LEV.fill({ P, id: null, fem: P.sex === 'f', vars: varsOf(P, n, p.k), fac: '', force: '' }, ln[0]), 'bond', P.month || 1); }
}

// ---------- 장면 ----------
PT.scene = function* (P, q, mo) {
  const n = P.bonds.find(b => b.id === q.id); if (!n || n.alive === false || n.captive || n.missing || n.gone) return;
  if (q.back) { if (n.parted && !n.parted.met && !has(n, ['원수'])) yield* meet(P, n, false); return; }
  if (!can(P, n) || !PT.why(P, n)[q.w]) return; // 그사이 처지가 바뀌었으면 접는다
  yield* part(P, n, q.w);
};
function* part(P, n, k) {
  const d = D[k], side = seatOf(P, n), out = yield* LIFE.LEV.script(P, scr(`part_${k}_${side}`, d.t, d[side]), { n, vars: varsOf(P, n, k), tags: tagsOf(P, n) });
  if (n.alive === false || !P.alive) return;
  if (out === '남음') {
    n.stayY = P.year; st(P).log.push({ k: k + '_남음', id: n.id, y: P.year });
    if (k === 'hurt') { n.role = '연무장의 교두'; n.quitArt = false; } else if (k === 'expel' && n.gr) n.gr.drive = 2; else if (k === 'plow') { n.quitArt = true; n.role = '농부'; }
    return;
  }
  PT.leave(P, n, k, out);
}
function* meet(P, n, vis) {
  const p = n.parted, d = D[p.k].back, side = p.rel === '제자' || DOWN.includes(p.rel) ? 'down' : 'up';
  p.met = P.year; if (LIFE.GROW) LIFE.GROW.mark(P, n);
  if (!vis && P.walks && p.at && p.at !== P.place && G.PLACES2[p.at]) I().say(P, `볼일이 있어 ${G.PLACES2[p.at].n}까지 먼 길을 갔다.`, '', P.month || 1); // 대동에 살면서 느닷없이 금릉 객잔에 들렀다(2026-12-31 손 플레이)
  const out = yield* LIFE.LEV.script(P, scr(`back_${p.k}_${side}`, d.t, d[side]), { n, vars: varsOf(P, n, p.k), tags: tagsOf(P, n, vis) });
  if (n.alive === false || !P.alive) return; n.met = P.year; n.contact = 'near';
  if (out) p.mark = [...new Set((p.mark || []).concat(out))]; if (out === '도움') p.fort = Math.min(2, p.fort + 1);
  if (PALK.includes(p.k) && !['flag', 'shut'].includes(p.k) || ['나옴', '도움', '풀림'].includes(out)) n.rels = [...new Set(n.rels.map(r => r === '옛 벗' ? p.rel : r))]; // 깃발과 금령은 한 번 만났다고 걷히지 않는다
  if (out === '나옴') { n.fid = null; n.org = null; n.role = n.title = '떠돌이 무인'; n.home = P.place; }
  if (out === '풀림') p.mark = p.mark.filter(m => m !== '다툼');
}
const SCR = {}; const scr = (id, t, play) => SCR[id] || (SCR[id] = { id, t, play }); // 읽어 둔 대본을 되쓴다
// 찾아가기로 먼저 찾아간 때. 헤어진 지 몇 해는 지나야 달라진 것이 있다
PT.visit = function* (P, n) { if (!n || !n.parted || n.parted.met || P.year - n.parted.y < 4 || has(n, ['원수'])) return false; P.v2.queue = P.v2.queue.filter(q => !(q.k === 'part' && q.back && q.id === n.id)); yield* meet(P, n, true); return true; };
PT.vars = varsOf; PT.tags = tagsOf; PT.KINDS = Object.keys(D);
})(typeof window !== 'undefined' ? window : globalThis);
