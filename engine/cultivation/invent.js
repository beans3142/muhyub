// 무공 창안(docs/phases/p38-art-worth.md 6장의 창안): 여섯 갈래의 창안이 모두 여기서 무공을 짓는다.
// 지은 무공은 바탕 무공의 복사본이 아니다. 바탕에서 남긴 것, 내가 살며 겪은 것, 버린 것이 그 무공의 조각이 되고(v2/combat/engine/pieces.js def.inv),
// 이름도 그 조각의 글자로 짓는다. 버린 것은 약점으로 남는다. 신공은 사람이 한 생에 짓지 못한다.
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const N = LIFE.INVENT = {}, GR = ['삼류', '이류', '일류', '상승', '절세', '신공'], TECH = [1, 1.5, 2.2, 4, 8, 15];
N.CAP = 4;
const PC = () => G.ART_PIECE, plain = k => { const a = PC() && PC().ACT[k]; return !!a && !a.own && !a.hand && !a.scar && !a.flaw && !a.clutch && !a.ripe && !a.pair; };
const piecesOf = def => { const p = PC() && def && PC().of(def); return p ? p.acts.filter(plain) : []; };
const hint = k => { const w = PC().ACT[k].w; return w[1] || w[0]; };

// 살며 겪은 것 가운데 무공에 담을 만한 것 [조각, 무엇을 담는가]
const HOLD = { 쾌: ['swift', '오래 붙들어 온 빠름'], 중: ['heavy', '오래 붙들어 온 무거움'], 변: ['phantom', '오래 붙들어 온 변화'], 수: ['soft', '오래 붙들어 온 지킴'], 독: ['eye', '오래 붙들어 온 읽기'] };
const TRIED = { 독: ['dark', '독에 시달리던 밤'], 속임: ['cloud', '눈속임에 당하던 기억'], 여럿: ['quake', '여럿에게 둘러싸이던 기억'], 고비: ['divine', '죽을 고비를 넘기던 순간'], 윗수: ['tyrant', '높은 사람 앞에서 버티던 다리'] };
const QI = { 화: ['flame', '단전의 뜨거운 기운'], 수: ['wave', '단전에 고인 물 같은 기운'], 목: ['pine', '질기게 뻗는 기운'], 토: ['mount', '무겁게 가라앉은 기운'], 금: ['hard', '날 선 기운'] };
N.lived = function (P, src, mate) {
  const i = LIFE._in, out = [], have = new Set(piecesOf(src)), add = x => { if (x && plain(x[0]) && !have.has(x[0]) && !out.some(y => y[0] === x[0])) out.push(x); };
  if (mate) for (const k of piecesOf(mate)) add([k, `「${mate.n}」의 몸놀림`]);
  add(HOLD[P.flags && P.flags.holdK]);
  const t = P.tried || {}; for (const k of Object.keys(TRIED).sort((a, b) => (t[b] || 0) - (t[a] || 0))) if (t[k] >= 2) add(TRIED[k]);
  const h = i.heartArt && i.heartArt(P); if (h) add(/빙|한/.test(h.def.sp || '') ? ['frost', '단전의 찬 기운'] : /뇌/.test(h.def.sp || '') ? ['bolt', '저릿하게 도는 기운'] : QI[h.def.wx]);
  if (P.career === 'hunter') add(['wolf', '산에서 보던 늑대의 사냥']);
  const top = Object.entries(P.myori || {}).sort((a, b) => b[1] - a[1])[0]; if (top) add({ 쾌: ['dash', '빠르게 거두는 손'], 강: ['hard', '힘으로 뚫던 손맛'], 중: ['heavy', '무게를 싣던 손맛'], 유: ['soft', '흘려 내던 손맛'], 변: ['startle', '뜻밖의 수를 내던 버릇'], 환: ['phantom', '그림자를 섞던 손'], 독: ['eye', '틈을 찾던 눈'] }[top[0]]);
  for (const x of [['calmly', '서두르지 않는 마음'], ['reach', '한 걸음 밖에서 닿고 싶던 마음'], ['adamant', '물러서지 않겠다는 고집'], ['eye', '상대를 끝까지 보려는 눈'], ['swift', '먼저 닿고 싶던 조바심']]) if (out.length < 2) add(x); // 겪은 것이 적어도 고를 것은 둘이 남는다
  return out;
};
// 무엇을 버리는가. 버린 것은 그 무공이 못하는 일로 남는다
const DROP = { loud: '첫 동작을 감추는 법을 버린다', winded: '숨을 나누어 쓰는 법을 버린다', planted: '멀리 옮겨 다니는 걸음을 버린다', shallow: '막은 손을 뚫는 힘을 버린다', hollow: '헛친 뒤에 거두는 동작을 버린다', rote: '순서를 바꾸는 변화를 버린다', meek: '먼저 치는 수를 버린다', thirst: '내력을 아끼는 법을 버린다' };
const DROPOF = k => /heavy|hard|tyrant|mount|sunder|iron|bear|ruin/.test(k) ? ['loud', 'hollow', 'planted'] : /swift|dash|gale|chain|wind|eagle/.test(k) ? ['shallow', 'winded', 'hollow'] : /soft|taiji|calmly|pine|stone|crane|rebound/.test(k) ? ['meek', 'shallow', 'planted'] : /flame|frost|bolt|wave|drain|divine/.test(k) ? ['thirst', 'loud', 'winded'] : ['rote', 'shallow', 'thirst'];
N.drops = (P, k) => DROPOF(k).map(f => [f, DROP[f], hint(f)]);

// ---------- 이름: 담은 것의 글자로 짓는다 ----------
const LET = { heavy: '중', tyrant: '패', iron: '철', hard: '강', stone: '석', swift: '쾌', dash: '속', gale: '질', wind: '풍비', soft: '유', cloud: '운', eye: '명심', reach: '장', chain: '연', flash: '섬', phantom: '환영', frost: '빙설', flame: '염화', bolt: '뢰', venom: '독', blood: '혈', sunder: '단파', rebound: '반', drain: '흡', soul: '혼', adamant: '금강', taiji: '태극', crown: '제', demon: '마', quell: '항', ruin: '멸', divine: '신', wave: '해', pine: '송', mount: '산', glare: '광', quake: '진', startle: '경', void: '무허', star: '성', dragon: '룡', tiger: '호', crane: '학', eagle: '응', phoenix: '봉', wolf: '랑', python: '망', bear: '웅', dark: '현', calmly: '선', seize: '박' };
const TAIL = def => def.k === '심법' ? '심법' : def.k === '검' ? '검법' : def.k === '도' ? '도법' : /법$/.test(def.k) ? def.k : def.k + '법', FILL = ['청', '백', '창', '자', '은'];
N.nameOf = function (P, acts, def, own) {
  const taken = n => (P.arts || []).some(a => a.def.n === n) || (G.ARTS || []).some(a => a.n === n), l = acts.map(k => LET[k]).filter(Boolean).map(s => [...s]);
  if (own && P.epithet && [...P.epithet].length >= 2) return P.epithet.slice(0, 2) + TAIL(def); // 별호를 단 무공은 다시 지어도 같은 이름이다
  const c = [];
  for (let i = 0; i < l.length; i++) for (let j = 0; j < l.length; j++) if (i !== j) for (const a of l[i]) for (const b of l[j]) c.push(a + b);
  for (const a of l.flat()) for (const f of FILL) c.push(f + a);
  const ok = c.map(x => x + TAIL(def)).filter(n => !taken(n));
  return ok.length ? ok[Math.floor(P.R() * Math.min(4, ok.length))] : (l.flat()[0] || '운') + '심' + TAIL(def);
};
// ---------- 짓기 ----------
// way: base 바탕에서 고침 · mix 엮음 · zero 처음부터. keep 담은 조각, flaw 버린 것(없으면 담은 것도 내려놓는다)
N.make = function (P, src, o = {}) {
  const gi = Math.max(0, Math.min(N.CAP, o.gi == null ? 1 : o.gi)), way = o.way || 'base', root = piecesOf(src), lived = N.lived(P, src, o.mate);
  let keep = o.keep, flaw = o.flaw;
  if (keep === undefined) keep = lived.length ? lived[Math.floor(P.R() * Math.min(3, lived.length))][0] : null;
  if (flaw === undefined) flaw = DROPOF(keep || root[0] || 'heavy')[Math.floor(P.R() * 3)];
  const acts = [], add = k => { if (k && plain(k) && !acts.includes(k)) acts.push(k); };
  if (flaw) add(keep);
  if (way === 'mix' && o.mate) add(piecesOf(o.mate)[0]);
  if (way === 'zero') { const h = HOLD[P.flags && P.flags.holdK]; add(h && h[0]); for (const x of lived) if (acts.length < Math.max(1, gi)) add(x[0]); }
  else for (const k of root) if (acts.length < Math.max(2, gi)) add(k);
  if (!acts.length) add(keep || (lived[0] || [])[0] || 'calmly');
  const def = Object.assign({}, src, { g: GR[gi], f: 'own', o: 'own', nx: null, uq: null, tech: TECH[gi], from: way === 'zero' ? [] : [src.n, ...(o.mate ? [o.mate.n] : [])], inv: { acts, flaw: flaw || '' } }, o.set || {});
  delete def._forms; delete def.basic; delete def.id; delete def.v2id; // 옛 무공의 초식 이름과 자리를 물려받지 않는다(원장 L-A308)
  if (way === 'zero') { delete def.fx; delete def.sp; }
  def.n = o.name || N.nameOf(P, acts, def, o.own);
  return def;
};
// 손으로 고르는 창안: 무엇을 담고 무엇을 버리는가
N.ask = function* (P, src, mate) {
  const i = LIFE._in, J = i.J, l = N.lived(P, src, mate).slice(0, 3), r = piecesOf(src)[0];
  const kt = [...l.map(x => [`${J(x[1], '을를')} 담는다`, hint(x[0]) + (/[.]$/.test(hint(x[0])) ? '' : '.'), 'fore']), ...(r ? [[`「${src.n}」의 가장 깊은 데를 그대로 남긴다`, hint(r) + '.', 'fore']] : [])];
  const t1 = '뼈대를 세우고 나니 채울 것이 남았다. 새 무공에 무엇을 담을 것인가.', a = yield { ask: '무공에 담을 것', text: t1, options: kt };
  i.say(P, t1, 'act', P.month); i.say(P, `▸ ${(kt[a] || kt[0])[0]}`, 'pick', P.month);
  const keep = a < l.length ? l[a][0] : r || null, d = N.drops(P, keep || 'heavy');
  const dt = [...d.map(x => [x[1], x[2] + '.', 'fore']), ['담으려던 것을 도로 내려놓는다', '모난 데 없는 무공이 된다. 새로 할 줄 아는 일도 없다.', 'fore']];
  const t2 = '다 담을 수는 없었다. 하나를 살리려면 하나를 버려야 초식이 이어진다. 무엇을 버릴 것인가.', b = yield { ask: '무공에서 버릴 것', text: t2, options: dt };
  i.say(P, t2, 'act', P.month); i.say(P, `▸ ${(dt[b] || dt[0])[0]}`, 'pick', P.month);
  return { keep, flaw: b < d.length ? d[b][0] : null };
};
// 지은 무공의 모습을 한 줄로
N.tell = def => { const w = PC() && PC().word(def); return w ? `「${def.n}」. ${w}` : ''; };
})(typeof window !== 'undefined' ? window : globalThis);
