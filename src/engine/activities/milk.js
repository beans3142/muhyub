// 단천협의 공청석유: 삼신단천이 있었던 세계에서만, 1518년 봄에 한 번 열린다. 글은 src/data/cultivation/milk.js, 설계 docs/land.md.
//  - 오는 길  화산과 가까운 정파는 사문의 명, 사도련은 련주의 부름, 교는 살아남은 교인의 부탁, 관은 칙명, 소속이 없으면 소문. 산문 안 제자에게는 명으로만 온다
//  - 맺음  내가 가져가면 내 것이고, 아니면 네 쪽 가운데 하나가 가져간다. 누가 가져갔는지는 X.milk에 한 번만 적고 이듬해 소문으로 돈다
(function (G) {
'use strict';
const LIFE = G.LIFE, A = LIFE && LIFE.LAND, R = LIFE && LIFE.REACH, LV = LIFE && LIFE.LEV, D = G.MILK; if (!A || !LV || !D) return;
const M = LIFE.MILK = {}, I = () => LIFE._in, AT = 'tongguan', NAME = '공청석유', RED = ['sado', 'heishui', 'tiexue', 'v2_xuelang'];
const X = P => P.world && P.world.v2, st = P => P.v2.milk = P.v2.milk || {};
const alive = (P, fid) => { const f = P.world.F && P.world.F[fid]; return !!(f && f.alive !== false); };
const lord = P => { const q = X(P).people.위담; return q && q.diedY == null ? '련주 위담' : '사도련주'; };
const elder = P => { const b = (P.bonds || []).find(x => x.alive !== false && !x.gone && !x.missing && (x.rels || []).includes('스승')); return b ? b.name : '사문 어른'; };
const facOf = P => P.force ? { n: P.force.name, t: '내' } : P.member && !P.flags.ronin ? LIFE.facDef(P.member.fid) : null;

// 이 일이 나에게 어떤 길로 오나. 오지 않으면 null이고 천하의 소식으로만 듣는다
M.way = function (P) {
  if (P.age < 16 || P.jail || P.captivity || P.closed || P.plan === '폐관' || P.hurt >= 2 || P.flags.retired || P.flags.quiet) return null;
  const f = facOf(P), far = R.dist(P.place, AT), head = !!P.force || !!(P.member && I().isHead && I().isHead(P));
  if (head && P.realm >= 1 && far <= 160) return '수장';
  if (f && P.member && P.realm >= 1 && P.member.disc !== '속가제자') {
    if (f.id === 'demon') return '교명'; if (RED.includes(f.id)) return '련명'; if (['jinyiwei', 'jinjun'].includes(f.id)) return '관명';
    if (f.t === '정' && ['sect', 'clan'].includes(f.lad) && R.dist(f.at, AT) <= ((f.prestige || 0) >= 3 ? 90 : 40)) return '명'; // 전쟁 뒤라 먼 문파는 보낼 사람이 없다
  }
  if (LIFE.indoors(P)) return null;
  return P.realm >= 3 && far <= 240 || P.realm >= 2 && far <= 140 || P.realm >= 1 && (LIFE.rangeLevel(P) >= 2 || far <= 60) || far <= 20 ? '소문' : null; // 온 천하에 난 소문이라 힘이 있을수록 먼 데서도 간다. 무공을 모르는 사람은 바로 곁에 살 때만 간다
};
M.queue = function (P, mo) { // 큰 사건의 소식을 나누는 자리(v2.js)에서 부른다. 장면이 오면 소식 줄은 찍지 않는다
  const w = M.way(P); if (!w) return false; st(P).way = w; P.v2.queue.push({ k: 'milk', y: P.year, mo: Math.max(mo, (P.month || 1)) }); return true;
};

// ---------- 누가 가져갔나 ----------
const SIDES = [['huashan', 3, '화산파'], ['sado', 2.5, '사도련'], ['demon', 1.6, null], ['guan', 2, '금의위'], ['none', 1.2, null]];
function settle(P, who, how) { const x = X(P); if (x.milk) return; x.milk = { y: P.year, who, how: how || null }; const f = P.world.F && P.world.F[who]; if (f && f.pow) f.pow *= 1.12; }
function decide(P, no = []) { // 내가 갖지 못했을 때
  const l = SIDES.filter(s => !no.includes(s[0]) && (['guan', 'none'].includes(s[0]) || alive(P, s[0]))), sum = l.reduce((a, s) => a + s[1], 0); let r = A.hash(`${X(P).seed}|공청석유`) * sum, k = 'none'; for (const s of l) if ((r -= s[1]) < 0) { k = s[0]; break; } settle(P, k);
}

const obj = {}; const script = function* (P, k, n, vars, tags) { const s = D[k], bg = typeof s.bg === 'string' ? s.bg : s.bg[tags.find(t => s.bg[t] && t !== '명')] || s.bg.명, key = k + bg, e = obj[key] || (obj[key] = { id: 'milk:' + k, t: s.t, play: s.play, bg }); return yield* LV.script(P, e, { n, vars, tags }); };
function foe(P, way) { // 앞을 막는 사람. 고수는 고수끼리 서로 묶여 있어 나와 비슷한 줄의 사람이 막아선다
  const red = way === '련명', top = P.realm >= 4, r = P.realm >= 5 ? 5 : top ? 4 : P.realm >= 2 ? 3 : 1, n = I().makeNpc(P, red ? '화산의 검수' : '사도련의 도객', [0, 0], { sex: 'm', age: top ? 46 : 27, martial: true });
  return Object.assign(n, { name: red ? '화산의 검수' : '사도련의 도객', realm: r, martial: true, fid: null, title: null });
}
M.scene = function* (P, q, mo) {
  const S = st(P), way = S.way, i = I(); if (!way || S.out || q.y !== P.year || X(P).milk || !M.way(P)) return; P.month = mo;
  const f = facOf(P), mine = f && f.id, orders = ['명', '련명', '교명', '관명'].includes(way), up = elder(P), tags = [way]; if (f && f.lad === 'sect') tags.push('명문');
  if (P.realm >= 4 || P.member && (P.member.rank || 0) >= 4) tags.push('앞장'); if (orders) tags.push('받듦'); if (P.flags.crippled) tags.push('깨짐');
  const four = [[mine === 'huashan', '검을 찬 화산 사람들'], [way === '련명', '사도련의 깃발을 든 사내들'], [way === '관명', '길목을 막은 금의위'], [way === '교명', '상복을 입었는데 아무도 울지 않는 사람들']].filter(x => !x[0]).map(x => x[1]);
  const vars = { town: G.PLACES2[AT].n, fac: f ? f.n : '', up, lord: lord(P), man: '노인', four: four.join(', '), foe: '' };
  const out = yield* script(P, 'hear', null, vars, tags); if (!P.alive) return;
  if (out !== '감') { S.out = out || '접음'; return; }
  const home = P.place, n = foe(P, way); vars.foe = n.name; P.place = AT; let r;
  try { r = yield* script(P, 'gate', n, vars, tags); if (P.alive && ['깊이', '뒷길', '들킴'].includes(r)) { if (r === '들킴') S.no = ['demon']; r = yield* script(P, 'deep', null, vars, tags); } } finally { if (P.place === AT) P.place = home; }
  A.saw(P, AT); if (!P.alive) return; S.out = r || '밀림'; if (r === '밀림' || !r) return;
  if (r === '바침') { settle(P, way === '관명' ? 'guan' : mine, 'fac'); return; }
  settle(P, 'me', r); P.events.push(`${P.age}세에 단천협의 굴에서 공청석유를 얻었다`); if (i.addAch) i.addAch(P, '기연');
  if (r === '나눔') return;
  if (orders) { P.merit = Math.max(0, (P.merit || 0) - 20); S.lied = true; }
  P.flags.milk = { k: { 다마심: 'all', 반: 'share', 담음: 'keep' }[r], y: P.year, man: '노인', place: AT, dan: 1 }; // 몇 해 뒤 돌아온다(src/engine/life.js milkYear)
  const it = LIFE.BAG.add(P, {}, '단천협의 굴', { pillG: r === '반' ? '상품' : '극품', n: NAME }); if (r !== '담음') yield* LIFE.BAG.use(P, it.id);
};
M.flask = P => (P.pills || []).find(x => x.n === NAME) || null;
// 해마다 한 번. 이듬해에 누가 가져갔는지 정하고 알린다
M.year = function (P) {
  const x = X(P); if (!x || !x.firedSet || x.firedSet.gongcheong == null || P.year <= x.firedSet.gongcheong || x.milkSaid) return; const S = st(P), i = I(), f = facOf(P), say = (t, k) => i.say(P, LV.fill({ P, vars: { lord: lord(P), fac: f ? f.n : '강호', up: elder(P) } }, t), k || 'world', P.month || 1);
  if (S.out === '맡김' && !x.milk) { // 보낸 사람들이 얻어 온다. 물은 내 짐에 남고, 누구에게 쓸지는 내가 나중에 정한다
    if (A.hash(`${x.seed}|${P.seed}|보낸사람`) < 0.35) { settle(P, 'me', '맡김'); say(D.sentOk, 'bond'); LIFE.BAG.add(P, {}, '단천협의 굴', { pillG: '극품', n: NAME }); x.milkSaid = P.year; if (P.age >= 10 && f) say(D.end.fac); return; } say(D.sentNo, 'bond'); }
  if (!x.milk) decide(P, S.no); x.milkSaid = P.year; if (P.age < 10) return; const m = x.milk;
  say(m.who === 'me' ? D.end[m.how] : m.how === 'fac' && !D.end[m.who] ? D.end.fac : D.end[m.who]); if (S.lied && P.member && !P.flags.ronin) say(D.doubt, 'ng');
};
})(typeof window !== 'undefined' ? window : globalThis);
