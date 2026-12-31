// 몇 달 기록(2026-12-27 사용자: 1492년 1월~4월 아래 수련, 몸, 숙련, 친분, 있었던 일이 한 줄씩. 한 번에 전부가 아니라 몇 번에 나눠서).
// 달이 바뀔 때마다 지난번과 견주어 실제로 달라진 것만 한 줄로 적어 P.ml에 모아 둔다. 다음 사건 앞에서 화면(v2/index.html stretchDigest)이 가져가 몇 줄씩 보여 준다.
//  ML.add(P, 줄)   한 줄을 넣는다. { y, m, k: 갈래, t: 글, self, ev }. 성격대로 지나간 일은 engine/selfact.js가 넣는다
//  ML.tick(P)      달라진 것을 살핀다(달 틱, 해 틱, 물음 바로 앞)
//  ML.rebase(P)    내가 방금 고른 일의 결과는 이미 보았으니 다시 적지 않는다
//  ML.pages(P)     모인 줄을 몇 달씩 나눈 장으로 만든다. ML.take(P)는 가져가고 비운다
// P에 담기므로 저장하고 이어 해도 사라지지 않는다. 글은 여기 한곳에 있고 난수를 쓰지 않는다.
(function (G) {
'use strict';
const LIFE = G.LIFE; if (!LIFE) return;
const ML = LIFE.ML = {}, I = () => LIFE._in, J = (w, p) => I().J(w, p);
const plain = s => String(s == null ? '' : s).replace(/<[^>]+>/g, '').replace(/[\u2060\u2063]/g, '').replace(/\s+/g, ' ').trim();
const hash = s => { let x = 7; for (const ch of String(s)) x = (x * 31 + ch.charCodeAt(0)) >>> 0; return x; };
const st = P => P.ml || (P.ml = { l: [], from: { y: P.year, m: P.month || 1 }, said: {}, b: null });
// 친분은 해가 바뀔 때 백 안으로 깎인다(engine/life.js). 여기서도 백까지만 센다: 넘친 만큼 깎인 것을 '사이가 벌어졌다'고 적던 것
const bond100 = v => Math.round(Math.max(-100, Math.min(100, v || 0)));
const rels = b => (b.rels || []).filter(r => !/^(아는 사람|제안자|습격자|단골|가족)$/.test(r));
const GR = { 근력: '몸', 체력: '몸', 강골: '몸', 지속: '몸', 순발: '날램', 반응: '날램', 유연: '날램', 정교: '손', 이해: '머리', 학식: '글', 지략: '눈치', 수읽기: '눈치', 정신력: '마음', 의지: '마음', 회복: '회복', 성품: '성품' };
const base = P => { const s = {}; for (const k in GR) if (P.st && P.st[k] != null) { const g = GR[k]; s[g] = (s[g] || 0) + I().baseOf(P, k); }
  return { sung: Object.fromEntries((P.arts || []).map(a => [a.def.n, sungOf(a)])), wpn: Object.assign({}, P.wpn || {}), st: s, qi: I().effQi(P), hurt: P.hurt || 0, tr: (P.traits || []).map(t => t.n), rank: P.member ? P.member.fid + ':' + P.member.rank : '', bonds: Object.fromEntries((P.bonds || []).map(b => [b.id, [bond100(b.bond), b.alive !== false ? 1 : 0, rels(b).length]])) }; };
const mx = a => I().artMax ? I().artMax(a.def) : 12, sungOf = a => Math.min(mx(a), Math.floor((a.sung || 0) + 1e-6));
const SINO = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구', '십', '십일', '십이'], sw = (n, a) => n < 1 ? '입문' : `${SINO[n] || n}${a.def.layers ? '층' : '성'}`;
// 같은 말이 거듭 나오지 않게 갈래마다 차례로 돌려 쓴다
const say = (P, k, xs) => { const s = st(P).said, i = s[k] = (s[k] == null ? hash(P.name + k) : s[k] + 1) % 5040; return xs[i % xs.length]; };
ML.say = say;
ML.add = function (P, r) { if (!r || !r.t) return; const s = st(P); if (r.self) s.l = s.l.filter(x => { const m = !x.self && x.k === '사람' && /^(\S+)[과와] (많이 가까워졌다|부쩍 친해졌다|이제 스스럼없이 지낸다)\.$/.exec(x.t); return !(m && r.t.includes(m[1])); }); if (s.l.some(x => x.t === r.t)) return; s.l.push(Object.assign({ y: P.year, m: P.month || 1, k: '일' }, r)); if (s.l.length > 60) s.l.splice(0, s.l.length - 60); };
ML.last = (P, ev) => { const l = st(P).l; for (let i = l.length - 1; i >= 0; i--) if (l[i].ev === ev) return l[i].t; return null; };

const STEP = {
  몸: ['몸이 조금 튼튼해진 것 같다.', '전보다 덜 지친다.', '팔다리에 힘이 붙은 것 같다.', '무거운 것을 들어도 숨이 덜 찬다.'], 날램: ['몸놀림이 조금 가벼워진 것 같다.', '발이 전보다 빨라진 것 같다.', '몸이 생각을 조금 더 잘 따라온다.'], 손: ['손끝이 조금 더 정확해진 것 같다.', '노린 자리에서 칼이 덜 벗어난다.'],
  머리: ['배운 것이 전보다 쉽게 이해된다.', '구결이 전보다 빨리 외워진다.'], 글: ['글이 전보다 눈에 잘 들어온다.', '모르는 글자가 조금 줄었다.'], 눈치: ['상대가 무슨 생각을 하는지 조금 더 보이는 것 같다.', '남의 속셈을 알아채는 일이 늘었다.'], 마음: ['마음이 전보다 덜 흔들린다.', '힘든 일을 조금 더 잘 견디게 된 것 같다.'], 회복: ['다친 데가 전보다 빨리 아문다.', '자고 나면 몸이 가뿐하다.'], 성품: ['화를 내는 일이 조금 줄었다.', '사람을 대하는 마음이 조금 넓어진 것 같다.'],
};
const FOUL = { 검: '검술', 도: '도술', 창: '창술', 권: '권술', 각: '각법', 암기: '암기술', 편: '편술' } /* engine/cultivation/arms.js G_WORD */, wName = g => FOUL[g] || g;
ML.tick = function (P, atYear) {
  const s = st(P); if (!P.alive || !P.st) return; if (!s.b || !s.b.sung) { s.b = base(P); s.b.shown = Object.assign({}, s.b.st); scan(P, true); return; }
  const a = s.b, b = base(P), y = atYear ? P.year - 1 : P.year, m = atYear ? 12 : P.month || 1, /* 해 틱은 새해로 넘어간 뒤에 온다. 그해의 결산은 지난 섣달의 일이다 */ put = (k, t, w) => ML.add(P, { y, m, k, t, w });
  b.shown = a.shown || Object.assign({}, a.st); b.wsh = a.wsh || Object.assign({}, a.wpn);
  // 경지, 관문, 대성, 자리, 귀한 특성은 고비 대화창이 그 자리에서 보여 준다(v2/index.html growTick). 같은 일을 여기서 다시 적지 않는다
  const ms = P.miles || [], big = ms.slice(s.mi == null ? ms.length : s.mi).filter(x => /^(realm|gate|peak|rank)$/.test(x.kind) || x.kind === 'trait' && x.big); s.mi = ms.length; s.big = big.map(x => ({ k: x.kind, t: plain(x.title).replace(/[「」]/g, ''), x: plain(x.text).slice(0, 14), a: x.art }));
  const isBig = (k, w) => s.big.some(x => x.k === k && (!w || x.a === w || x.t.includes(w)));
  // 무공의 성취
  const up = (P.arts || []).filter(x => x.def && a.sung[x.def.n] != null && b.sung[x.def.n] > a.sung[x.def.n]).sort((x, z) => (z.def.g || '') < (x.def.g || '') ? 1 : -1);
  if (up.length && isBig('peak', up[0].def.n)) up.shift();
  if (up.length) { const x = up[0], n = `「${x.def.n}」`, f = sw(a.sung[x.def.n], x), t = sw(b.sung[x.def.n], x), full = b.sung[x.def.n] >= mx(x);
    put('수련', full ? `${J(n, '을를')} 끝까지 익혔다. 이제 대성이다.` : a.sung[x.def.n] < 1 ? say(P, '첫성', [`${J(n, '을를')} 연습해서 ${t}에 올랐다.`, `${n}의 첫 고비를 넘었다. 이제 ${t}이다.`]) : say(P, '성취', [`${J(n, '을를')} 수련해서 성취를 얻었다. ${f}에서 ${J(t, '으로')} 오른 것 같다.`, `${n} 수련이 ${f}에서 ${J(t, '으로')} 올라섰다.`, `꾸준히 연습한 ${J(n, '이가')} ${t}에 닿았다.`, `${n}에서 막히던 대목이 풀렸다. ${f}에서 ${J(t, '으로')} 올랐다.`]), 5);
    if (up[1]) { const z = up[1], zn = `「${z.def.n}」`; put('수련', say(P, '둘째', [`${zn}도 ${sw(b.sung[z.def.n], z)}까지 익혔다.`, `틈틈이 연습한 ${zn}도 ${sw(b.sung[z.def.n], z)}이 되었다.`]), 3); } }
  // 새로 배운 것, 특성, 자리, 부상
  const nw = (P.arts || []).filter(x => x.def && a.sung[x.def.n] == null)[0]; if (nw) put('수련', `${J(`「${nw.def.n}」`, '을를')} ${/기 시작했다$/.test(nw.from || '') && nw.from.length > 9 ? nw.from : '새로 배웠다'}.`, 6); // 어디서 배웠는지도 함께(2026-12-30)
  const T = !P.walks /* 걷는 화면은 「무슨 특성이 생겼다」고 적지 않는다 */ && (P.traits || []).filter(t => !a.tr.includes(t.n) && t.group == null)[0]; if (T && !isBig('trait', T.n) && !(P.log || []).slice(-2).some(c => (c.lines || []).some(l => /^(big|path|thread)$/.test(l.cls || '') && String(l.t).includes(T.n)))) put('나', `「${T.n}」${/[가-힣]/.test(T.n) ? J(T.n, '이라').slice(T.n.length) === '이라' ? '이라' : '라' : '라'}는 특성이 생겼다.`, 4);
  if (b.rank !== a.rank && P.member && LIFE.rankName(P) && !isBig('rank')) put('자리', `${J(LIFE.rankName(P), '이가')} 되었다.`, 8);
  if (a.hurt && !b.hurt) put('일' /* 다친 일과 나은 일의 앞뒤가 뒤집히지 않게 일과 같은 줄에 세운다 */, say(P, '나음', ['다친 데가 다 나았다.', '상처가 아물어 다시 마음껏 움직일 수 있다.', '아프던 데가 이제 아프지 않다.', '다 나아서 다시 수련을 시작했다.', '붕대를 풀었다. 상처는 잘 아물었다.']), 4);
  // 병기 숙련. 조금씩 붙으므로 마지막으로 말한 때부터 센다
  for (const g in b.wpn) if (b.wpn[g] - (b.wsh[g] || 0) >= 7) { const big = b.wpn[g] - (b.wsh[g] || 0) >= 16, w = wName(g); put('숙련', big ? say(P, '숙련큼', [`${w} 솜씨가 눈에 띄게 늘었다.`, `${J(w, '이가')} 손에 확실히 붙었다.`]) : say(P, '숙련', [`${w} 숙련도가 좀 늘어난 것 같다.`, `${J(w, '이가')} 손에 조금 더 익었다.`, `${w} 연습이 헛되지 않은 것 같다.`, `요즘 ${J(w, '이가')} 전보다 뜻대로 된다.`, `${w} 자세가 전보다 덜 흐트러진다.`]), 3); b.wsh[g] = b.wpn[g]; break; }
  // 몸과 마음. 두 해에 하나, 갈래마다 여섯 해에 한 번(수련한 티는 나되 같은 말이 해마다 돌지 않게)
  if (y * 12 + m - (s.said.몸달 || 0) >= 24) { const c = Object.keys(b.st).map(g => [g, b.st[g] - (b.shown[g] || 0), (b.shown[g] || 1)]).filter(x => x[1] >= Math.max(1.5, x[2] * 0.035) && !(s.said['해' + x[0]] > y - 6)).sort((x, z) => z[1] / z[2] - x[1] / x[2])[0]; if (c && STEP[c[0]]) { put(c[0] === '몸' || c[0] === '날램' || c[0] === '회복' ? '몸' : '나', say(P, c[0], (P.arts || []).length ? STEP[c[0]] : STEP[c[0]].filter(t => !/칼/.test(t)) /* 무공이 없는 아이가 칼 이야기를 하지 않는다 */), 2); b.shown[c[0]] = b.st[c[0]]; s.said['해' + c[0]] = y; s.said.몸달 = y * 12 + m; } }
  if (b.qi - a.qi >= Math.max(1, a.qi * 0.12)) put('수련', b.qi - a.qi >= a.qi * 0.25 ? say(P, '내공큼', ['내공이 부쩍 늘었다.', '단전이 전보다 묵직하다.']) : say(P, '내공', ['내공이 조금 붙은 것 같다.', '숨을 돌리면 기운이 전보다 오래 간다.', '단전에 모이는 기운이 조금 늘었다.', '아침마다 운기를 거르지 않아서 내공이 조금 늘었다.', '전보다 오래 싸워도 내공이 덜 마를 것 같다.']), 2); else b.qi = Math.min(a.qi, b.qi); // 조금 는 것은 다음 달까지 모은다
  // 사람
  const who = n => { const r = rels(n).slice(-1)[0] || ''; return r && r !== '벗' && !/^(형제자매)$/.test(r) && r.length <= 6 ? `${r} ${n.name}` : n.name; };
  const near = [], cold = [], nb = [], bs = b.bonds;
  for (const n of P.bonds || []) { if (!n.name) continue; const o = a.bonds[n.id], v = bs[n.id]; if (!o) { if (rels(n)[0] && n.alive !== false) nb.push(n); continue; }
    if (o[1] && !v[1]) { if (!LIFE.REL || !LIFE.REL.deathKnown || LIFE.REL.deathKnown(P, n)) put('사람', `${J(who(n), '이가')} 세상을 떠났다.`, 9); continue; }
    const d = v[0] - o[0]; if (d >= 15) near.push(n); else if (d <= -15) cold.push(n); else if (Math.abs(d) < 15 && d) bs[n.id] = [o[0], v[1], v[2]]; } // 조금씩 쌓인 것은 다음으로 넘긴다
  const told = n => st(P).l.some(r => r.self && r.t.includes(n.name)); // 성격대로 지나간 일의 줄에 이미 나온 사람은 가까워졌다, 알게 되었다를 다시 말하지 않는다
  for (const l of [nb, near]) for (let i = l.length - 1; i >= 0; i--) if (told(l[i])) l.splice(i, 1);
  if (nb.length) { const nm = nb.slice(0, 3).map(who).join(', '); put('사람', say(P, '새사람', [`${J(nm, '을를')} 새로 알게 되었다.`, `${J(nm, '과와')} 처음 말을 텄다.`, `${J(nm, '과와')} 얼굴을 익혔다.`]), nb.every(n => /이웃|친척/.test(who(n))) ? 1 : 4); }
  const undo = n => { const q = st(P); q.l = q.l.filter(x => x.self || x.k !== '사람' || !/친해졌다|가까워졌다|스스럼|벌어졌다|서먹해졌다|섞지 않게/.test(x.t) || !x.t.includes(n.name)); }; // 한 기록에 친해졌다와 멀어졌다가 함께 서지 않는다. 나중 것만 남긴다
  near.slice(0, 2).forEach(undo);
  if (near.length) put('사람', `${J(near.slice(0, 2).map(n => n.name).join(', '), '과와')} ${say(P, '가까움', ['많이 가까워졌다.', '부쩍 친해졌다.', '이제 스스럼없이 지낸다.'])}`, 5);
  const ca = s.ca || (s.ca = {}), cd = cold.find(n => ca[n.id] == null || y - ca[n.id] >= 6); // 틀어진 사이는 한 사람에 여섯 해에 한 번만 말한다
  if (cd) { ca[cd.id] = y; undo(cd); put('사람', `${J(cd.name, '과와')} ${say(P, '멀어짐', ['사이가 크게 벌어졌다.', '부쩍 서먹해졌다.', '말을 잘 섞지 않게 되었다.'])}`, 6); }
  s.b = b; scan(P, false, y, m);
};
// 성격대로 지나간 일로 달라진 친분은 그 줄에서 이미 말했다. 그만큼은 셈에서 뺀다
ML.skipBond = (P, n, d) => { const s = st(P), o = s.b && s.b.bonds[n.id]; if (o) o[0] = bond100(o[0] + d); };
// 기록에 적힌 큰 일과 나와 닿은 소식. 이미 화면에서 본 줄(_tt)과 성격대로 지나간 일(self)은 싣지 않는다
const MAIN = /정마대전|대전이|천마|무림맹|사도련|단천|삼신|혈겁|토벌령|총동원/;
// 오래된 기록 글 가운데 자주 나오면서 돌려 말한 것은 쉬운 말로 바꾸어 싣는다(기록 자체는 그대로다). null이면 싣지 않는다
const EASY = [
  [/「([^」]+)」[이가] (?:몸에 붙었다|몸에 배었다|내 것이 되었다|생겼다)\.$/, (m, t) => t.replace(m[0], '').replace(/\s*—\s*/g, ' ').trim() + ` 「${m[1]}」 특성이 생겼다.`],
  [/^「([^」]+)」의 호흡을 따라 처음으로 기운을 아랫배에/, m => `「${m[1]}」을 익히다가 처음으로 단전에 내공을 모았다.`],
  [/^「([^」]+)」 극성의 벽을 넘었다/, m => `「${m[1]}」 수련에서 막혔던 벽을 넘어 극성에 올랐다.`], [/^「([^」]+)」 대성의 벽을 넘었다/, m => `「${m[1]}」 수련에서 마지막 벽을 넘었다. 이제 대성이 가깝다.`],
  [/^「([^」]+)」의 마지막 구결까지 깨쳤다/, m => `「${m[1]}」의 구결을 끝까지 이해했다.`],
  [/^무에 뜻을 두고 배운 수를 붙들었다/, () => '아직 내공은 없지만 이제 강호의 말로는 삼류 무인이다.'], [/^세상의 기운이 바뀌었다: (.+?)\.?$/, () => null], [/^(첫|둘|셋|넷|다섯|여섯|일곱|여덟|아홉|열)\S*째? ?장 「/, () => null], [/^관문을 넘었다:/, () => null],
  [/^그 일은 바로 내 눈앞에서 벌어졌다\.\s*/, (m, t) => t.slice(m[0].length)],
];
const easy = t => { for (const [re, f] of EASY) { const m = re.exec(t); if (m) { t = f(m, t); if (!t) return ''; } } return t.replace(/「([^」]+)」(을|를|이|가|은|는)(?= )/g, (_, w, p) => `「${w}」` + J(w, { 을: '을를', 를: '을를', 이: '이가', 가: '이가', 은: '은는', 는: '은는' }[p]).slice(w.length)); };
const whole = (t, max) => { const x = easy(plain(t).replace(/^\s*(그 철에 들린 강호 소문\.|강호 소문:|세상:|장터에서 들었다\.)\s*/, '')); return x && x.length <= max && /다\.$/.test(x) && !/["“”]/.test(x) ? x : ''; };
const nearMe = (P, t) => { const pl = (G.PLACES2 || {})[P.place] || {}, f = P.member && I().facDef(P.member.fid); return P.region && t.includes(P.region) || pl.n && pl.n.length > 1 && t.includes(pl.n) || f && t.includes(f.n) || P.force && P.force.name && t.includes(P.force.name) || MAIN.test(t) || (P.bonds || []).some(b => b.name && b.name.length > 2 && (rels(b).length || Math.abs(b.bond || 0) >= 20) && t.includes(b.name)); };
ML.near = nearMe;
function scan(P, quiet, y, m) {
  for (const c of (P.log || []).slice(-2)) for (const l of c.lines || []) { if (l._ml) continue; l._ml = 1; if (quiet || l.self || l._tt) continue; { const b = st(P).big || [], x = plain(l.t); if (b.some(z => z.x && x.includes(z.x) || z.t && z.t.length > 1 && x.includes(z.t) || z.a && /대성/.test(x) && x.includes(z.a))) continue; }
    if (/^(big|path|thread)$/.test(l.cls || '')) { const t = whole(l.t, 72); if (t) ML.add(P, { y: c.year || y, m: l.m || m, k: '일', t, w: 7 }); }
    else if (/^(world|rumor)$/.test(l.cls || '')) { const t = whole(l.t, 90); if (t && nearMe(P, t)) ML.add(P, { y: c.year || y, m: l.m || m, k: '소문', t, w: MAIN.test(t) ? 6 : 1 }); } }
}
ML.rebase = function (P) { const s = st(P), o = s.b; if (!P.alive || !P.st) return; s.b = base(P); if (o && o.shown) { s.b.shown = o.shown; s.b.wsh = o.wsh; } else s.b.shown = Object.assign({}, s.b.st); scan(P, true); };

// ---------- 장으로 나누기 ----------
// 머리는 사용자의 보기 그대로 「1492년 1월~4월」. 앞 장이 끝난 다음 달부터 이 장의 마지막 달까지다
ML.span = (a, b) => a.y === b.y ? a.m >= b.m ? `${b.y}년 ${b.m}월` : `${a.y}년 ${a.m}월~${b.m}월` : `${a.y}년 ${a.m}월~${b.y}년 ${b.m}월`;
const ORD = { 수련: 0, 몸: 1, 숙련: 2, 나: 3, 자리: 4, 사람: 5, 일: 6, 소문: 8, 말: 9 };
const veil = (P, t) => { const kn = P._kn, KN = LIFE.KN; if (kn && KN) for (const nm in kn) if (!kn[nm].ok && t.includes(nm)) t = KN.mask(t, kn[nm], nm); return t; };
ML.rows = P => st(P).l.map(r => Object.assign({}, r, { t: veil(P, r.t) }));
ML.pages = function (P, { per = 4, max = 4, end = null } = {}) {
  const s = st(P), at = r => r.y * 12 + r.m, E = end || { y: P.year, m: P.month || 1 }; let l = ML.rows(P).filter(r => at(r) <= at(E)); if (!l.length) return [];
  const w = r => r.self ? 6 : r.w || 2; // 자리가 모자라면 소문과 작은 변화부터 뺀다
  const cap = per * max, news = l.filter(r => r.k === '소문').sort((a, b) => w(b) - w(a)).slice(1); l = l.filter(r => !news.includes(r));
  while (l.length > cap) { let k = 0; l.forEach((r, i) => { if (w(r) < w(l[k])) k = i; }); l.splice(k, 1); }
  l.sort((a, b) => at(a) - at(b)); const pages = []; let i = 0;
  const n = Math.ceil(l.length / per), size = Math.ceil(l.length / n); // 마지막 장에 한 줄만 남지 않게 고르게
  while (i < l.length) { let j = Math.min(l.length, i + size); pages.push(l.slice(i, j)); i = j; }
  let from = s.from, f0 = Math.min(...l.map(at)); if (at(from) > f0 || at(from) < f0 && s.cut) from = at(from) > f0 ? { y: l[0].y, m: l[0].m } : { y: Math.floor(at(from) / 12), m: at(from) % 12 + 1 }; // 앞에서 이미 보여 준 달은 다시 적지 않는다
  return pages.map((rs, k) => { const last = k === pages.length - 1, to = last ? E : { y: rs[rs.length - 1].y, m: rs[rs.length - 1].m }, span = ML.span(at(from) > at(to) ? to : from, to); const nx = at(to) + (last || at(pages[k + 1][0]) === at(to) ? 0 : 1); from = { y: Math.floor((nx - 1) / 12), m: (nx - 1) % 12 + 1 }; return { span, rows: rs.slice().sort((a, b) => ORD[a.k] - ORD[b.k] || at(a) - at(b)) }; });
};
ML.clear = P => { const s = st(P); s.l = []; s.from = { y: P.year, m: P.month || 1 }; s.cut = 1; };
ML.count = P => st(P).l.length;
ML.since = P => (P.year - st(P).from.y) * 12 + (P.month || 1) - st(P).from.m;

const run0 = LIFE.run;
LIFE.run = function* (P) {
  const g = run0.apply(this, arguments); let r = g.next();
  while (!r.done) {
    const v = r.value, tick = v && v.tick, mine = v && !tick && !v.chapter;
    try { if (tick === 'month' && LIFE.TRIFLE) LIFE.TRIFLE.tick(P); } catch (e) { if (ML.strict) throw e; } // 소일(engine/events/trifle.js)
    try { if (v && P.st && P.age >= 5) ML.tick(P, tick === 'year'); } catch (e) { if (ML.strict) throw e; }
    const a = yield v; r = g.next(a);
    if (mine && !P._self) { try { ML.rebase(P); } catch (e) { if (ML.strict) throw e; } } // 내가 직접 겪은 일은 결과 창에서 보았다
  }
  return r.value;
};
})(typeof window !== 'undefined' ? window : globalThis);
