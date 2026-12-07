// 재산·사업체·영지·뒤에서 오는 제안(2026-12-07). LIFE.EST. 규칙과 수치: docs/p34-business.md
// 사용자 요청: 「사업체 시스템도 손봐줘」 + 점검표 T35(담합·영입·마교의 섭외), T45(하사와 재산 목록), T46(약탈·수탈·지역 점령),
//  p10 6장 명성 3단계 「세력 수장 추대」, p20 정파가 사파 본거지를 치는 사건(사파·마도면 지키는 쪽, 정파면 치는 쪽).
//  1. 사업체: 가게 하나하나가 개체다(종류·고을·규모·평판·일꾼·지배인·뒷배·값 정책·해마다 손익). P.biz는 가게 수로 맞춘다.
//     경영(확장·지점·값·지배인·뒷배·행회)은 한 해 고를 일에, 위험(흑도 보호비·경쟁 상가·화재·관부·횡령 지배인·흉년)과
//     얽힘(객잔·기루의 소문, 표국의 표행, 약방의 영약, 전장의 빚 문서, 세력 보급)은 해마다 일 하나로 온다.
//  2. 하사: 관부·황실·사문·가문·은혜 입은 부호가 땅·장원·가게·가신을 내린다. 사문이 내린 가게는 사문을 떠나면 거둬 간다.
//  3. 영지: 내 세력이 굴복시킨 곳·손에 넣은 마을에서 세를 걷는다. 민심, 반란, 관부 개입. 산채 졸개에게는 채주의 수탈 명령.
//  4. 뒤에서 오는 제안: 다른 세력의 영입, 상가·세력의 담합, 마교의 섭외. 몰래 받으면 이중 소속(첩자)이 되고 들키면 값을 치른다.
//  5. 세력 수장 추대(명성 3단계)와 정파의 사파 본거지 토벌(지휘하면 engine/war.js 원정, 아니면 상부의 지시 engine/warlife.js).
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const I = () => LIFE._in;
const EST = LIFE.EST = { stats: {} };
const S = (k, v = 1) => { EST.stats[k] = (EST.stats[k] || 0) + v; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pk = (P, l) => l[Math.floor(P.R() * l.length)];
const J = (w, p) => ['의', '에', '에게', '에서', '도', '만'].includes(p) ? String(w) + p : I().J(w, p); // life.js J는 받침 조사만 받는다
const say = (P, t, c) => I().say(P, t, c || 'act', P.month);
if (LIFE.ACHS) for (const a of ['가게 다섯', '하사받은 땅', '영지의 주인', '이중 소속', '수장 추대', '본거지를 지키다', '토벌에 나서다']) if (!LIFE.ACHS.includes(a)) LIFE.ACHS.push(a);

function est(P) { return P.est || (P.est = { shops: [], lands: [], n: {}, seq: 0, ledger: [] }); }
EST.st = est;
const note = (P, k) => { const e = est(P); e.n[k] = (e.n[k] || 0) + 1; S(k); };
function* ask(P, title, text, opts, auto, who) {
  let ch = auto;
  if (!P.auto) { ch = yield Object.assign({ ask: title, text, month: P.month, options: opts.map(o => [o[0], o[1] || '', 'fore']) }, who ? { who } : {}); }
  if (!Number.isInteger(ch) || !opts[ch]) ch = 0;
  say(P, text, 'path'); say(P, `▸ ${opts[ch][0]}`, 'pick'); return ch;
}
// 자동 진행의 고르기: 가중치 목록에서 하나
const wch = (P, w) => { let r = P.R() * w.reduce((a, b) => a + b, 0); for (let k = 0; k < w.length; k++) if ((r -= w[k]) <= 0) return k; return 0; };
const good = P => (P.align || 0) >= 10;
const men = P => I().myMen ? I().myMen(P) : (P.men || 0);

// ---------- 1. 사업체 ----------
// base: 규모 1, 평판 50, 보통 값일 때 한 해 남는 돈(냥). 무기 값(명병 30·보검 1,500·신병이기 30,000)에 견주어 가게 하나가 규모 5에 이르러도 한 해 200냥 안팎
const SHOP = {
  객잔: { base: 28, staff: 4, nm: ['운래', '평안', '득월', '만복', '청풍', '길상'], tail: '객잔', info: 1, d: '길손이 묵고 소문이 모인다' },
  주루: { base: 36, staff: 6, nm: ['취선', '망강', '태백', '봉래', '금화', '향만'], tail: '루', info: 1, d: '술과 요리. 이름난 요리가 손님을 부른다' },
  전장: { base: 50, staff: 3, nm: ['통보', '사해', '만금', '태평', '흥륭'], tail: '전장', loan: 1, cost: 600, d: '돈을 바꾸고 빌려준다. 빚 문서가 쌓인다' },
  약방: { base: 28, staff: 3, nm: ['회춘', '백초', '보화', '인수', '제세'], tail: '당', pill: 1, d: '약재를 다룬다. 귀한 약재가 들어오기도 한다' },
  표국: { base: 42, staff: 12, nm: ['진원', '장풍', '위무', '신위', '태안'], tail: '표국', escort: 1, cost: 500, d: '짐을 지켜 옮긴다. 녹림과 부딪친다' },
  포목점: { base: 28, staff: 3, nm: ['금수', '서상', '운금', '천의'], tail: '포목점', d: '비단과 무명을 판다' },
  염장: { base: 55, staff: 5, nm: ['해성', '백염', '청해'], tail: '염장', gov: 2, cost: 700, d: '소금은 관이 쥔다. 남는 것이 크고 관부의 눈이 따갑다' },
  대장간: { base: 22, staff: 3, nm: ['철산', '화로', '청강', '백련'], tail: '대장간', iron: 1, d: '칼과 농기구. 세력에 철을 댄다' },
  기루: { base: 44, staff: 8, nm: ['춘향', '명월', '이화', '홍루'], tail: '원', info: 2, shady: 1, cost: 500, d: '말이 새는 곳이다. 흑도와 관원이 함께 드나든다' },
  도박장: { base: 48, staff: 6, nm: ['대운', '쌍륙', '황금'], tail: '도방', shady: 2, cost: 500, d: '빚과 칼부림이 따른다' },
  미곡전: { base: 28, staff: 3, nm: ['풍년', '만석', '오곡'], tail: '미곡전', grain: 1, d: '쌀을 사고판다. 흉년에 값이 뛴다. 세력에 군량을 댄다' },
  전당포: { base: 32, staff: 2, nm: ['영흥', '대성', '공평'], tail: '전당', d: '물건을 잡고 돈을 내준다. 장물이 들어온다' },
  전답: { base: 16, staff: 6, land: 1, grain: 1, tail: '전답', d: '소작을 준다. 해마다 소출이 다르다' },
  장원: { base: 24, staff: 10, land: 1, grain: 1, tail: '장원', d: '담장 안에 집과 창고, 밖에 논밭' },
  어선: { base: 14, staff: 4, nm: ['만선', '순풍', '해룡', '청파'], tail: '어선단', d: '배를 띄워 고기를 잡는다' },
};
EST.SHOP = SHOP;
const BUY = ['객잔', '주루', '포목점', '약방', '미곡전', '전당포', '대장간', '전장', '표국', '기루', '도박장', '염장'];
const BY_CAREER = { cook: ['주루', '객잔'], merchant: ['포목점', '미곡전', '전당포', '전장'], smith: ['대장간'], doctor: ['약방'], farm: ['전답'], fisher: ['어선'] };
const PRICE_N = ['싼값', '보통 값', '비싼 값'], PRICE_K = [0.85, 1, 1.2], PRICE_R = [3, 0, -3];
const shopCost = (P, k, sz = 1) => Math.round((SHOP[k].cost || 300) * (0.7 + 0.3 * sz) * regK(P));
const regK = P => ((G.REGIONS || {})[P.region] || {}).price || 1;
function newShop(P, k, from, o = {}) {
  const e = est(P), d = SHOP[k];
  const used = new Set(e.shops.map(s => s.n));
  let n = '';
  for (let t = 0; t < 6 && (!n || used.has(n)); t++) n = d.land || !d.nm ? `${I().placeName ? I().placeName(o.at || P.place) : ''} ${d.tail}`.trim() : pk(P, d.nm) + d.tail;
  if (used.has(n)) n = n + ' ' + (e.seq + 2) + '호';
  const s = { id: ++e.seq, k, n, at: o.at || P.place, sz: o.sz || 1, rep: o.rep ?? 40 + Math.floor(P.R() * 20), mgr: null, staff: d.staff, y: P.year, from, fid: o.fid || null, pro: null, price: 1, last: 0, guild: false, hits: 0 };
  e.shops.push(s); P.biz = e.shops.length; // 가게 수(땅 포함)
  note(P, 'shop_' + from);
  if (e.shops.length >= 5) I().addAch(P, '가게 다섯');
  return s;
}
EST.newShop = newShop;
const shopName = s => s.n;
const where = (P, s) => I().atText({ place: s.at });
function mgrOf(P, s) { if (s.mgr == null) return null; const b = P.bonds.find(x => x.id === s.mgr); if (!b || b.alive === false || b.gone || b.captive) { s.mgr = null; return null; } return b; }
function mgrCands(P) {
  const used = new Set(est(P).shops.map(s => s.mgr).filter(x => x != null));
  return P.bonds.filter(b => b.alive !== false && !b.gone && !b.captive && !used.has(b.id) && (b.age == null || (b.age >= 18 && b.age <= 70)) && (b.bond || 0) >= 20 && (b.rels || []).some(r => ['수하', '가신', '형제자매', '벗', '의형제', '제자', '배우자', '아는 사람', '은혜 입은 이'].includes(r)));
}
const mgrSkill = b => b.mgrK ?? (b.mgrK = 0.85 + ((b.id * 37) % 30) / 100); // 사람마다 장사 솜씨 0.85~1.14

// P.biz를 고친 옛 경로(분점·상단·땅 늘리기·biz+1·장원 공사)는 숫자만 올린다. 해마다 개체 목록과 맞춘다
function sync(P) {
  const e = est(P), want = P.biz || 0;
  // 사문이 맡긴 가게: 사문을 떠나면 거둬 간다
  for (const s of e.shops.slice()) if (s.from === '사문' && s.fid && !(P.member && P.member.fid === s.fid)) {
    e.shops.splice(e.shops.indexOf(s), 1); say(P, `${J(I().facDef(s.fid).n, '이가')} 맡겼던 ${J(shopName(s), '을를')} 거둬 갔다.`, 'muted'); note(P, 'revoke');
  }
  while (e.shops.length < want) { const l = BY_CAREER[P.career] || ['객잔', '포목점', '전당포']; newShop(P, P.flags.manor && !e.shops.some(s => s.k === '장원') ? '장원' : pk(P, l), '창업'); }
  while (e.shops.length > want && e.shops.length) { const w = e.shops.slice().sort((a, b) => (a.sz * 100 + a.rep) - (b.sz * 100 + b.rep))[0]; e.shops.splice(e.shops.indexOf(w), 1); }
  P.biz = e.shops.length;
}
EST.sync = sync;

// 한 해 손익(economyYear의 '가게 수입' 자리). gain/spend는 살림 장부 함수
EST.income = function (P, gain, spend) {
  const e = est(P); sync(P);
  const hasMgr = e.shops.length >= 2;
  let tot = 0, lost = 0;
  const lean = P.flags.famineY === P.year; // 흉년
  for (const [k, s] of e.shops.entries()) {
    const d = SHOP[s.k], m = mgrOf(P, s);
    let v = d.base * s.sz * (0.55 + s.rep / 100) * regK(P) * PRICE_K[s.price] * (0.75 + P.R() * 0.5);
    if (hasMgr && k > 0) v *= m ? mgrSkill(m) : 0.8; // 주인이 둘 셋을 다 볼 수는 없다
    if (m && m.skim) v *= 0.7; // 빼돌리는 지배인
    if (d.land) v *= lean ? 0.4 : (0.8 + P.R() * 0.4);
    else if (lean && d.grain) v *= 2.2;
    if (s.pro) v -= s.pro.fee || 0;
    if (s.guild) v -= 4;
    s.last = Math.round(v);
    s.rep = clamp(s.rep + PRICE_R[s.price] + (50 - s.rep) * 0.05 + (m ? 1 : 0), 5, 100);
    if (v >= 0) tot += v; else lost -= v;
  }
  if (tot) gain(tot, e.shops.length > 1 ? `가게 ${e.shops.length}곳의 수입` : `${shopName(e.shops[0])} 수입`);
  if (lost) spend(lost, '가게 적자');
  e.ledger.push([P.year, Math.round(tot - lost)]); if (e.ledger.length > 12) e.ledger.shift();
  S('incomeSum', Math.round(tot - lost)); S('incomeYears');
  landIncome(P, gain);
  duesYear(P);
  supply(P);
};
// 세력 보급: 미곡전·전답·장원은 군량, 대장간은 철과 탄, 염장은 탄 대신 은자(engine/war.js store)
function supply(P) {
  const W = LIFE.WAR, C = I().commandOf && I().commandOf(P); if (!W || !C) return;
  const sp = W.store(P), e = est(P); let f = 0, fe = 0, ch = 0;
  for (const s of e.shops) { const d = SHOP[s.k]; if (d.grain) f += s.sz * 3; if (d.iron) { fe += s.sz * 2; ch += s.sz; } }
  if (!(f + fe + ch)) return;
  const m = Math.max(10, men(P));
  sp.식 = Math.min(m * 1.5 + f, sp.식 + f); sp.철 = Math.min(m + fe, sp.철 + fe); sp.탄 = Math.min(m + ch, sp.탄 + ch);
  S('supply'); if (!e.supSaid) { e.supSaid = P.year; say(P, `내 가게들이 ${C.name}의 곳간을 채우기 시작했다.${f ? ` 쌀가게와 논에서 군량 ${f}섬,` : ''}${fe ? ` 대장간에서 철 ${fe}짐,` : ''} 해마다 들어온다.`.replace(/,$/, '.').replace(/, 해마다/, '. 해마다'), 'ok'); }
}

// 경영: 한 해 고를 일에 하나
EST.offers = function (P) {
  const e = est(P), out = [], i = I(); if (P.age < 16) return out;
  if (P.year - (e.offY ?? -9) < 1) return out;
  const mk = (n, hint, go) => out.push({ n, hint, go: function* () { e.offY = P.year; yield* go(); } });
  // 가게를 사들인다(생업이 없어도 은자가 넉넉한 무인·세력의 주인)
  if (e.shops.length < 6 && P.wealth >= 600 && P.age >= 22 && !P.flags.quiet && !(e.buyY > P.year - 5) && P.R() < 0.35) {
    const k = pk(P, BUY.filter(x => !(SHOP[x].shady && good(P)) && !e.shops.some(s => s.k === x))), c = shopCost(P, k);
    if (k && P.wealth >= c * 1.2) mk(`${I().atText(P)}의 ${J(k, '을를')} 사들인다`, `${SHOP[k].d}. 값 ${i.money(c)}`, function* () {
      e.buyY = P.year; P.wealth -= c; const s = newShop(P, k, '인수', { rep: 35 + Math.floor(P.R() * 25) });
      say(P, `${where(P, s)}의 ${k} 하나가 주인을 찾는다기에 ${i.money(c)}을 치르고 넘겨받았다. 현판을 ${J(`「${s.n}」`, '으로')} 바꿔 달았다.`, 'ok');
    });
  }
  if (!e.shops.length) return out;
  const s = pk(P, e.shops), d = SHOP[s.k];
  { const q = e.shops.find(x => sellWhy(P, x) && x.sell !== false); const w = q && sellWhy(P, q); if (q && w && P.R() < (w === 'card' ? 1 : 0.3)) { mk(`${J(q.n, '을를')} 내놓는다`, `${w === 'loss' ? '몇 해째 밑진다. ' : w === 'old' ? '물려줄 사람이 없다면 값이 좋을 때. ' : ''}물정 값 ${i.money(shopValue(P, q))}. 흥정·급매·경쟁 상가·지배인`, function* () { yield* sellShop(P, q, w); }); return out; } }
  const r = P.R();
  if (r < 0.3 && s.sz < 5 && !d.land) {
    const c = Math.round(shopCost(P, s.k, s.sz + 1) * 0.6 * s.sz);
    if (P.wealth >= c) mk(`${J(s.n, '을를')} 넓힌다`, `규모 ${s.sz} → ${s.sz + 1}. ${i.money(c)}. 수입이 늘고 일꾼이 는다`, function* () { P.wealth -= c; s.sz++; s.staff = Math.round(s.staff * 1.4); note(P, 'expand'); say(P, `${s.n} 옆집을 사서 벽을 텄다. ${s.k === '객잔' ? '방이' : '자리가'} 배로 늘었다. 일꾼도 ${s.staff}명이 되었다.`, 'ok'); });
  } else if (r < 0.45 && s.sz >= 2 && e.shops.length < 6 && !d.land) {
    const c = Math.round(shopCost(P, s.k) * 0.8);
    if (P.wealth >= c) mk(`${s.n}의 지점을 낸다`, `가까운 고을에 같은 간판. ${i.money(c)}. 본점의 이름값을 나눠 쓴다`, function* () { P.wealth -= c; const at = i.nearPlace(P, 90) || P.place; const b = newShop(P, s.k, '지점', { at, rep: Math.round(s.rep * 0.8) }); b.n = s.n + ' ' + (i.placeName ? i.placeName(at) : '') + '점'; note(P, 'branch'); say(P, `${i.atText({ place: at })}에 ${J(`「${b.n}」`, '을를')} 열었다. 본점에서 일 잘하는 사람 둘을 보냈다.`, 'ok'); });
  } else if (r < 0.62 && !d.land) {
    mk(`${s.n}의 값을 정한다`, `지금 ${PRICE_N[s.price]}. 싸면 평판이 오르고 비싸면 남는 것이 많다`, function* () {
      const ch = yield* ask(P, `${s.n}의 값`, `${s.n}의 장부를 펴 놓고 값을 다시 정한다. 지금은 ${PRICE_N[s.price]}을 받는다. 건너편 가게는 ${pk(P, ['우리보다 한 푼 싸게 받는다', '값을 올렸다가 손님을 잃었다', '값은 같은데 덤을 준다'])}.`, [['싼값에 판다', '평판 해마다 +3, 수입 ×0.85'], ['보통 값', ''], ['비싼 값을 받는다', '수입 ×1.2, 평판 해마다 −3']], s.rep < 40 ? 0 : s.rep > 70 ? 2 : 1);
      s.price = ch; note(P, 'price');
    });
  } else if (r < 0.78 && e.shops.length >= 1) {
    const c = mgrCands(P).sort((a, b) => mgrSkill(b) - mgrSkill(a))[0], cur = mgrOf(P, s);
    if (c && (!cur || mgrSkill(c) > mgrSkill(cur) + 0.05)) mk(`${J(c.name, '을를')} ${s.n}의 지배인으로 앉힌다`, `${mgrSkill(c) >= 1.05 ? '셈이 밝다' : mgrSkill(c) >= 0.95 ? '성실하다' : '장사 솜씨는 보통이다'}${cur ? `. 지금 지배인 ${cur.name}` : ''}`, function* () {
      if (cur) { cur.bond = Math.max(0, (cur.bond || 0) - 10); say(P, `${J(cur.name, '은는')} 장부를 넘기며 서운한 기색을 감추지 못했다.`, 'muted'); }
      s.mgr = c.id; c.bond = Math.min(100, (c.bond || 0) + 8); if (!(c.rels || []).includes('지배인')) (c.rels = c.rels || []).push('지배인'); note(P, 'mgr');
      say(P, `${J(c.name, '에게')} ${s.n}의 열쇠와 장부를 맡겼다. ${J(c.name, '은는')} 첫날부터 새벽에 문을 열었다.`, 'ok');
    });
  } else if (r < 0.9 && !s.pro) {
    const fee = Math.round(d.base * s.sz * 0.15) + 3;
    mk(`${s.n}의 뒷배를 잡는다`, `관아의 아전에게 해마다 ${i.money(fee)}. 세금 시비와 흑도의 손을 덜 탄다`, function* () { s.pro = { k: '관부', fee, y: P.year }; note(P, 'pro'); say(P, `현청 아전 하나를 불러 술을 샀다. 돌아가는 소매에 은자 주머니를 넣어 주었다. "${s.n}이라면 걱정 마시오."`, 'muted'); });
  } else if (!e.guild && e.shops.length >= 2) {
    mk('고을 상인 회관(행회)에 든다', '해마다 회비. 세금 시비에서 회관이 함께 나서고 값과 소문을 나눈다', function* () { e.guild = P.year; for (const x of e.shops) x.guild = true; note(P, 'guild'); say(P, `회관 대청에서 향을 올리고 이름을 올렸다. 회주가 같은 업을 하는 사람들을 하나하나 소개했다. "앞으로 관아 일은 여럿이 함께 갑시다."`, 'ok'); });
  }
  return out;
};

// 해마다 사업체의 일 하나(위험과 얽힘)
const BIZ_EV = [
  ['racket', (P, s) => !s.pro && !SHOP[s.k].land, 1.2],
  ['rival', (P, s) => !SHOP[s.k].land && s.rep >= 30, 1],
  ['fire', (P, s) => !SHOP[s.k].land || s.k === '장원', 0.22],
  ['tax', (P, s) => !(s.pro && s.pro.k === '관부') || SHOP[s.k].gov, (P, s) => 0.8 + (SHOP[s.k].gov || 0) * 0.4],
  ['skim', (P, s) => !!mgrOf(P, s), 1],
  ['famine', (P, s) => !!SHOP[s.k].grain, 0.6],
  ['info', (P, s) => !!SHOP[s.k].info, 1.2],
  ['escort', (P, s) => !!SHOP[s.k].escort, 1.6],
  ['pill', (P, s) => !!SHOP[s.k].pill, 1.2],
  ['loan', (P, s) => !!SHOP[s.k].loan || s.k === '전당포', 1.4],
  ['hire', (P, s) => !mgrOf(P, s) && est(P).shops.length >= 2, 0.8],
  ['buyer', (P, s) => canSell(s) && P.age >= 25, (P, s) => 0.12 + (s.last <= 0 ? 0.4 : 0) + (P.age >= 55 ? 0.3 : 0)],
];
function* bizYear(P) {
  const e = est(P); if (!e.shops.length || P.age < 14 || P.captivity || P.jail) return;
  // 빌려준 돈의 기한
  const due = (e.loans || []).find(l => l.due <= P.year);
  if (due) { yield* loanDue(P, due); return; }
  { const q = e.shops.find(x => x.sell && canSell(x)); if (q) { P.month = 2 + Math.floor(P.R() * 10); note(P, 'ev_sell'); yield* sellShop(P, q, 'card'); return; } }
  if (P.R() >= Math.min(0.55, 0.3 + e.shops.length * 0.06)) return;
  const cand = [];
  for (const s of e.shops) for (const [k, ok, w] of BIZ_EV) if (ok(P, s)) cand.push([k, s, typeof w === 'function' ? w(P, s) : w]);
  if (!cand.length) return;
  const x = cand[wch(P, cand.map(c => c[2]))];
  P.month = 2 + Math.floor(P.R() * 10); note(P, 'ev_' + x[0]);
  yield* EV[x[0]](P, x[1]);
}
const EV = {};
// 흑도 보호비
EV.racket = function* (P, s) {
  const i = I(), n = i.makeNpc(P, `${pk(P, ['저잣거리', '나루터', '남문 밖'])} 흑도 두목`, [-1, 0], { band: [Math.max(0, P.realm - 2), Math.max(1, P.realm)] }); n.t = '사';
  const fee = Math.round(SHOP[s.k].base * s.sz * 0.25) + 5;
  const opts = [['낸다', `해마다 ${i.money(fee)}. 흑도가 가게를 건드리지 않는다`], ['직접 나가 쫓아낸다', '싸움. 이기면 고을에 이름이 난다. 앙심을 품는다']];
  if (men(P) >= 3) opts.push(['수하들을 시켜 그 소굴을 뒤집는다', '내 손은 깨끗하다. 일이 커지면 내 이름이 오르내린다']);
  if (P.member) opts.push([`${i.facDef(P.member.fid).n}의 이름을 댄다`, '사문의 이름값. 사문에 빚을 진다']);
  const ch = yield* ask(P, '보호비', `${J(n.name, '이가')} 졸개 셋을 데리고 ${J(s.n, '에')} 들어와 탁자에 발을 올렸다. "이 거리에서 장사하려면 우리한테 인사를 해야지. 다달이 조금씩이면 불도 안 나고 손님도 안 맞는다."`, opts, P.realm >= 3 ? 1 : men(P) >= 3 && P.R() < 0.5 ? 2 : P.R() < 0.6 ? 0 : 1, n);
  const k = opts[ch][0];
  if (ch === 0) { s.pro = { k: '흑도', fee, y: P.year, who: n.name }; i.addFame(P, 30, 'infamy'); say(P, `달마다 졸개가 와서 은자를 받아 갔다. 그 뒤로 ${s.n} 앞에서는 시비가 없었다.`, 'muted'); return; }
  if (k.startsWith('수하들')) {
    note(P, 'viaMen');
    if (P.R() < 0.7) { s.rep += 5; i.addFame(P, 80, P.align < 0 ? 'infamy' : 'fame'); say(P, `그날 밤 수하들이 ${n.name}의 소굴을 덮쳤다. 이튿날 거리에서 그 패거리를 본 사람이 없었다. 나는 가게에서 장부만 넘겼다.`, 'ok'); P.shade = (P.shade || 0) + 5; }
    else { i.loseMen && i.loseMen(P, 1); s.rep -= 5; say(P, `수하들이 소굴을 쳤지만 ${J(n.name, '은는')} 빠져나갔다. 며칠 뒤 ${s.n}의 창호지가 모두 찢겨 있었다.`, 'ng'); }
    return;
  }
  if (k.endsWith('이름을 댄다')) { P.merit = Math.max(0, (P.merit || 0) - 5); s.pro = { k: '사문', fee: 0, y: P.year }; say(P, `${i.facDef(P.member.fid).n}의 이름을 듣자 ${J(n.name, '이가')} 발을 내렸다. 사문 어른이 그 일을 듣고 "장사에 사문 이름을 팔지 마라" 하고 한마디 했다.`, 'muted'); return; }
  const r = yield* i.fightAsk(P, n, '보호비', {}); if (!P.alive) return;
  if (r.win) { s.rep += 8; i.addFame(P, 60); say(P, `${J(n.name, '을를')} 가게 밖으로 내던졌다. 구경하던 이웃 가게 주인들이 손뼉을 쳤다.`, 'ok'); if (P.R() < 0.4) i.addHook(P, { k: '앙갚음', n, due: P.year + 1 + Math.floor(P.R() * 2), why: `${s.n}에서 당한 일` }); }
  else { s.pro = { k: '흑도', fee: fee * 2, y: P.year, who: n.name }; s.rep -= 5; say(P, `졌다. ${J(n.name, '은는')} 보호비를 두 배로 불렀다.`, 'ng'); }
};
// 경쟁 상가
EV.rival = function* (P, s) {
  const i = I(), n = i.makeNpc(P, `건너편 ${s.k} 주인`, [-3, -1], { band: [0, 1] }); n.t = '중';
  const opts = [['값을 내려 맞선다', '한 해 수입이 준다. 저쪽이 먼저 지칠 수도 있다'], [s.k === '주루' || s.k === '객잔' ? '새 요리와 단장으로 맞선다' : '물건의 질로 맞선다', '손재주·흥정 판정'], ['저쪽의 뒤를 캔다', '수읽기. 약점을 잡는다']];
  if (men(P) >= 3) opts.push(['수하를 시켜 저쪽 손님을 겁준다', '내 손은 대지 않는다. 남몰래 한 일이 된다']);
  const ch = yield* ask(P, '건너편 가게', `${J(s.n, '의')} 건너편에 새 ${J(s.k, '이가')} 문을 열었다. 주인 ${J(n.name, '은는')} ${pk(P, ['첫 달 값을 반으로 받는다고 방을 붙였다', `「${s.n}의 술은 물을 탄다」는 소문을 퍼뜨렸다`, `내 가게 일꾼 둘을 품삯을 올려 빼 갔다`])}.`, opts, wch(P, [1, 1.3, 1, good(P) ? 0.2 : 0.8].slice(0, opts.length)), n);
  if (ch === 0) { s.last = Math.round(s.last * 0.6); if (P.R() < 0.55) { s.rep += 6; say(P, `반년을 버텼다. 건너편 가게가 먼저 문을 닫았다. 손님이 돌아왔다.`, 'ok'); } else { s.rep -= 4; say(P, '값을 내렸지만 저쪽도 물러서지 않았다. 두 집 다 남는 것이 없는 해였다.', 'muted'); } return; }
  if (ch === 1) { const r = i.check(P, s.k === '주루' || s.k === '객잔' ? '손재주' : '흥정', 50, s.sz * 2); if (r.ok) { s.rep += r.crit ? 15 : 9; say(P, '손님들이 저쪽에 한 번 가 보고는 다시 돌아왔다. "역시 이 집이야."', 'ok'); } else { s.rep -= 6; say(P, '새로 낸 것이 손님 입에 맞지 않았다. 저쪽으로 간 손님이 돌아오지 않았다.', 'ng'); } return; }
  if (ch === 2) { const r = i.check(P, '수읽기', 50); if (r.ok) { s.rep += 4; n.bond = -20; say(P, `저쪽 뒤에 ${pk(P, ['현령 처남의 돈이 들어 있었다', '흑도의 장물이 흘러들고 있었다', '빚을 내 연 가게라 석 달을 못 버틸 형편이었다'])}. 그걸 아는 것만으로 숨을 고를 수 있었다.`, 'ok'); } else say(P, '캐 보았지만 별것이 나오지 않았다.', 'muted'); return; }
  note(P, 'viaMen'); P.shade = (P.shade || 0) + 8;
  if (P.R() < 0.75) { s.rep += 3; say(P, '수하 둘이 저녁마다 건너편 문 앞에서 서성였다. 손님들이 발길을 돌렸다. 석 달 뒤 그 가게는 간판을 내렸다. 나는 아무것도 시킨 적이 없는 얼굴로 지냈다.', 'muted'); }
  else { s.rep -= 10; i.addFame(P, 150, 'infamy'); say(P, '수하 하나가 관아에 붙잡혀 내 이름을 댔다. 고을에 말이 돌았다.', 'ng'); }
};
// 화재
EV.fire = function* (P, s) {
  const i = I(), arson = P.R() < 0.4;
  const opts = [['불길 속으로 뛰어든다', '사람과 장부를 건진다. 다칠 수 있다'], ['일꾼들을 먼저 피하게 하고 물을 나른다', '가게는 잃어도 사람은 산다']];
  if (arson) opts.push(['불을 놓고 달아난 그림자를 쫓는다', '방화범을 잡는다']);
  const ch = yield* ask(P, '불', `한밤중에 종이 울렸다. ${J(s.n, '에서')} 불길이 솟았다.${arson ? ' 뒷담 너머로 그림자 하나가 달아나는 것이 보였다.' : ' 부엌 아궁이의 불씨가 번졌다고 한다.'}`, opts, P.realm >= 2 ? 0 : 1);
  if (ch === 0) { if (P.R() < 0.4) i.hurtMe(P, 1, { why: '불길 속에서' }); s.rep += 6; s.sz = Math.max(1, s.sz - (P.R() < 0.4 ? 1 : 0)); say(P, '연기를 뚫고 들어가 갇힌 일꾼 둘과 장부 궤짝을 들고 나왔다. 이웃들이 그 일을 오래 이야기했다.', 'ok'); i.addFame(P, 40); return; }
  if (ch === 1) { const loss = P.R() < 0.5; if (loss && s.sz <= 1) { est(P).shops.splice(est(P).shops.indexOf(s), 1); P.biz = est(P).shops.length; note(P, 'burned'); say(P, `${J(s.n, '은는')} 잿더미가 되었다. 일꾼은 하나도 다치지 않았다.`, 'ng'); } else { s.sz = Math.max(1, s.sz - 1); say(P, '반쯤 탔다. 일꾼은 모두 살았다. 다시 세우는 데 한 해가 걸릴 것이다.', 'muted'); s.last = 0; } return; }
  const n = i.makeNpc(P, '방화범', [-2, 0]); const r = yield* i.fightAsk(P, n, '방화범', {}); if (!P.alive) return;
  s.sz = Math.max(1, s.sz - 1);
  if (r.win) say(P, `붙잡힌 방화범이 털어놓았다. ${pk(P, ['건너편 가게 주인이 은자 열 냥을 주었다고 했다.', '흑도 두목이 보호비를 안 낸 본때를 보이라 했다고 했다.', '빚을 갚지 못한 전장 손님이 앙심을 품은 것이었다.'])} 관아에 넘겼다.`, 'ok');
  else say(P, '그림자를 놓쳤다. 돌아오니 가게 반이 타 있었다.', 'ng');
};
// 관부 세금·몰수
EV.tax = function* (P, s) {
  const i = I(), salt = s.k === '염장', amt = Math.round(SHOP[s.k].base * s.sz * (salt ? 2 : 1.2));
  const opts = [['뇌물로 덮는다', `${i.money(Math.round(amt * 0.6))}. 일은 조용해진다`], ['장부를 들고 따진다', '학식·설득. 지면 벌금이 커진다']];
  if (s.guild) opts.push(['회관(행회)과 함께 관아에 간다', '여럿이 나서면 관아도 함부로 못 한다']);
  opts.push(['가게를 내준다', salt ? '염장을 잃는다' : '가게 하나를 잃는다']);
  const ch = yield* ask(P, '관아의 사람', salt ? `현청 포두가 ${J(s.n, '에')} 들이닥쳤다. "관염 문서 없이 소금을 굽는다는 고발이 들어왔다. 장부를 내놓아라." 장부는 멀쩡하다. 새로 온 현령이 돈줄을 찾는 것이다.` : `새로 온 현령이 상세(商稅)를 다시 매겼다. 아전이 ${J(s.n, '의')} 장부를 뒤적이더니 밀린 세금이 ${i.money(amt)}이라 했다.`, opts, P.wealth >= amt ? 0 : 1);
  const k = opts[ch][0];
  if (ch === 0) { P.wealth = Math.max(0, P.wealth - Math.round(amt * 0.6)); P.shade = (P.shade || 0) + 3; say(P, '아전의 소매에 은자를 넣었다. 장부 위의 숫자가 다음 날 바뀌어 있었다.', 'muted'); return; }
  if (k.startsWith('회관')) { if (P.R() < 0.75) { say(P, `회관의 상인 스무 명이 관아 앞에 섰다. 현령이 한발 물러섰다. "착오가 있었던 모양이오."`, 'ok'); s.rep += 3; } else { P.wealth = Math.max(0, P.wealth - Math.round(amt * 0.4)); say(P, '회관이 나섰지만 현령은 꿈쩍하지 않았다. 반을 깎은 것에 만족해야 했다.', 'muted'); } return; }
  if (k.startsWith('장부')) { const r = i.check(P, '설득', 55, (P._govCk || 0)); if (r.ok) { say(P, '조목조목 장부를 짚었다. 아전의 얼굴이 붉어졌다. 세금은 없던 일이 되었다.', 'ok'); } else { P.wealth = Math.max(0, P.wealth - amt); say(P, `현령은 듣지 않았다. ${i.money(amt)}을 물고 매까지 맞을 뻔했다.`, 'ng'); } return; }
  est(P).shops.splice(est(P).shops.indexOf(s), 1); P.biz = est(P).shops.length; note(P, 'seized'); say(P, `${J(s.n, '은는')} 관아에 넘어갔다. 현판이 떼어지는 것을 길 건너에서 보았다.`, 'ng');
};
// 빼돌리는 지배인
EV.skim = function* (P, s) {
  const i = I(), m = mgrOf(P, s); if (!m) return;
  if (!m.skim && P.R() < 0.55) { // 성실한 지배인: 좋은 소식
    s.rep += 5; m.bond = Math.min(100, (m.bond || 0) + 5);
    say(P, `${J(m.name, '이가')} ${s.n}의 장부를 들고 왔다. "올해는 ${pk(P, ['단골이 서른 집 늘었습니다', '빚 받을 데를 다 받았습니다', '이웃 고을 상단과 줄을 텄습니다'])}." 장부가 깔끔했다.`, 'ok'); return;
  }
  m.skim = true;
  const r = i.check(P, '수읽기', 50 + (m.zhi ? (m.zhi - 50) / 2 : 0));
  if (!r.ok) { say(P, `${s.n}의 장부를 넘기다 이상하게 남는 것이 적다는 생각이 들었다. 하지만 어디가 새는지 찾지 못했다.`, 'muted'); return; }
  const ch = yield* ask(P, '새는 장부', `${s.n}의 장부를 밤새 맞춰 보았다. 쌀 값, 술 값, 일꾼 품삯이 달마다 조금씩 부풀려 적혀 있다. 지배인 ${J(m.name, '의')} 글씨다.`, [['불러 내친다', '지배인을 잃는다. 사이가 끝난다'], ['한 번은 덮어 주고 장부를 따로 본다', '다시 그러면 그때 끝이다'], ['관아에 넘긴다', '빼돌린 돈 일부를 돌려받는다. 원수가 된다']], (m.bond || 0) >= 60 ? 1 : 0, m);
  if (ch === 0) { s.mgr = null; m.bond = Math.max(-30, (m.bond || 0) - 40); m.rels = (m.rels || []).filter(x => x !== '지배인'); say(P, `${J(m.name, '은는')} 고개를 숙인 채 열쇠를 내려놓고 나갔다.`, 'muted'); }
  else if (ch === 1) { m.skim = P.R() < 0.3; m.bond = Math.min(100, (m.bond || 0) + 10); say(P, m.skim ? `${J(m.name, '은는')} 울며 빌었다. 그런데 몇 달 뒤 장부가 또 비었다.` : `${J(m.name, '은는')} 무릎을 꿇었다. 그 뒤로 장부의 숫자가 맞았다. 어머니 약값 때문이었다고 했다.`, m.skim ? 'ng' : 'ok'); }
  else { s.mgr = null; P.wealth += Math.round(SHOP[s.k].base * s.sz * 0.5); m.bond = -60; if (!(m.rels || []).includes('원수')) (m.rels = m.rels || []).push('원수'); m.rels = m.rels.filter(x => x !== '지배인'); say(P, `${J(m.name, '은는')} 관아에 끌려가 곤장을 맞았다. 끌려가며 나를 노려보았다.`, 'ng'); }
};
// 흉년
EV.famine = function* (P, s) {
  const i = I(); P.flags.famineY = P.year;
  const ch = yield* ask(P, '흉년', `비가 오지 않았다. 고을 논이 갈라졌다. ${J(s.n, '의')} 창고에는 묵은 곡식이 있다. 쌀값이 하루가 다르게 뛴다.`, [['값을 올려 판다', '큰돈이 남는다. 고을의 원망을 산다'], ['제값에 판다', ''], ['창고를 열어 죽을 쑨다', '곡식을 잃는다. 이름이 난다']], good(P) ? 2 : P.align < -10 ? 0 : 1);
  if (ch === 0) { P.wealth += Math.round(SHOP[s.k].base * s.sz * 3); s.rep -= 15; i.addFame(P, 200, 'infamy'); P.align -= 3; say(P, '쌀 한 되 값이 은자 한 냥이 되었다. 곳간이 비어 가는 집들이 내 가게 앞에서 침을 뱉었다.', 'ng'); }
  else if (ch === 1) { s.rep += 5; say(P, '값을 그대로 받았다. 줄이 가게 밖 거리 끝까지 섰다.', 'ok'); }
  else { s.last = 0; s.rep += 15; i.addFame(P, 300); P.align += 3; P.deeds = P.deeds || {}; P.deeds.협행 = (P.deeds.협행 || 0) + 1; say(P, `${s.n} 앞마당에 솥 셋을 걸었다. 날마다 수백 명이 줄을 섰다. 어느 노인이 내 손을 잡고 오래 놓지 않았다.`, 'big'); }
};
// 객잔·기루의 소문(정보망)
EV.info = function* (P, s) {
  const i = I(), fs = i.nearFactions(P, f => f.id !== (P.member && P.member.fid) && f.t !== '관', 250), f = fs.length ? pk(P, fs) : null; if (!f) return;
  const foe = i.nearFactions(P, x => x.id !== f.id && x.t !== f.t && x.t !== '관', 300)[0];
  const what = pk(P, [`${f.n}의 장로가 다음 달 은밀히 길을 떠난다`, `${f.n}의 곳간을 지키는 사람이 바뀐다`, `${LIFE._in.J(f.n, '이가')} ${foe ? J(foe.n, '을를') + ' 칠' : '이웃을 칠'} 날을 받았다`]);
  const opts = [['그 소문을 판다', `${foe ? foe.n : '그 소문을 살 쪽'}이 값을 잘 쳐준다`], [`${J(f.n, '에')} 귀띔한다`, '평판이 오른다'], ['묻어 둔다', '']];
  const ch = yield* ask(P, '귀동냥', `${J(s.n, '의')} ${s.k === '기루' ? '기녀 하나' : '점소이'}가 문을 닫고 와서 속삭였다. 어젯밤 술에 취한 손님들이 떠든 말이다. ${what}.`, opts, P.align < 0 ? 0 : good(P) ? 1 : wch(P, [1, 1, 1]));
  if (ch === 0) { P.wealth += 30 + 20 * s.sz; i.repAdd(P, f.id, -5); if (foe) i.repAdd(P, foe.id, 5); P.shade = (P.shade || 0) + 3; say(P, `소문 한 자락이 은자 ${30 + 20 * s.sz}냥이 되었다.`, 'muted'); }
  else if (ch === 1) { i.repAdd(P, f.id, 10); i.addFame(P, 40); say(P, `${f.n}에서 사람이 와 고맙다며 예물을 두고 갔다.`, 'ok'); }
  else say(P, '들은 말은 들은 데서 끝냈다.', 'muted');
};
// 표국의 표행
EV.escort = function* (P, s) {
  const i = I(), pay = Math.round(40 * s.sz * regK(P));
  const ch = yield* ask(P, '표행', `${J(s.n, '에')} 큰 표행이 들어왔다. ${pk(P, ['비단 서른 수레를 강남에서 북경까지', '약재 상단의 은자 궤짝을 성도까지', '세가의 혼수 행렬을 이웃 성까지'])}. 길에 녹림 산채가 셋 있다. 삯은 ${i.money(pay)}이다.`, [['내가 직접 표두로 나선다', '싸움. 이기면 삯과 이름'], ['표사들만 보낸다', '절반의 확률로 무사히 돌아온다'], ['산채에 통행세를 미리 바친다', '삯의 반을 떼어 준다. 녹림과 줄이 생긴다']], P.realm >= 2 ? 0 : 1);
  if (ch === 0) { const n = i.makeNpc(P, '녹림 산채의 부채주', [-1, 0]); n.t = '사'; const r = yield* i.fightAsk(P, n, '표행', { lethal: true }); if (!P.alive) return; if (r.win) { P.wealth += pay; s.rep += 8; i.addFame(P, 80); say(P, `표기가 꺾이지 않고 목적지에 닿았다. ${s.n}의 깃발을 보면 녹림이 길을 비킨다는 말이 났다.`, 'ok'); } else { s.rep -= 10; P.wealth = Math.max(0, P.wealth - Math.round(pay * 0.5)); say(P, '짐 절반을 빼앗겼다. 물어 줄 돈이 컸다.', 'ng'); } return; }
  if (ch === 1) { if (P.R() < 0.5 + s.rep / 300) { P.wealth += Math.round(pay * 0.8); say(P, '표사들이 한 달 만에 무사히 돌아왔다.', 'ok'); } else { s.rep -= 12; s.staff = Math.max(2, s.staff - 3); P.wealth = Math.max(0, P.wealth - Math.round(pay * 0.6)); say(P, '산길에서 표사 셋이 돌아오지 못했다. 짐 값을 물어 주었다.', 'ng'); } return; }
  P.wealth += Math.round(pay * 0.5); P.flags.greenwood = P.year; say(P, '산채에 은자를 먼저 보냈다. 표행은 아무 일 없이 지나갔다. 산채 채주가 술 한 동이를 보내왔다.', 'muted');
};
// 약방의 영약
EV.pill = function* (P, s) {
  const i = I(), rare = P.R() < 0.15;
  const ch = yield* ask(P, '귀한 약재', `${J(s.n, '에')} 심마니 하나가 이끼 낀 상자를 들고 왔다. ${rare ? '백 년 묵은 산삼이다. 뿌리털 하나 상하지 않았다.' : '오십 년 묵은 하수오다.'} 약방 의원이 숨을 죽였다.`, [['직접 단약으로 달인다', '내 몸에 쓴다'], ['비싸게 판다', '큰돈'], ['약방에 두고 앓는 사람에게 쓴다', '이름이 난다']], P.arts && P.arts.length ? 0 : 1);
  if (ch === 0) { if (i.givePill) i.givePill(P, rare ? '상품' : '하품', null, `${s.n}에서 달인`); else P.wealth += 50; note(P, 'pillGot'); }
  else if (ch === 1) { P.wealth += rare ? 400 : 60; say(P, `세가 집사가 와서 ${i.money(rare ? 400 : 60)}에 사 갔다.`, 'ok'); }
  else { s.rep += 12; i.addFame(P, 80); say(P, '그해 겨울, 돌림병에 쓰러진 아이 다섯이 그 약으로 일어났다.', 'ok'); }
};
// 전장·전당포: 돈을 빌려 달라는 사람
EV.loan = function* (P, s) {
  const i = I(), amt = Math.round((s.k === '전장' ? 120 : 50) * s.sz * regK(P));
  const who = i.makeNpc(P, pk(P, ['몰락한 선비', '배를 잃은 상인', '노름빚에 몰린 표사', '딸 혼수를 마련하는 농부']), [-3, -1], { band: [0, 1] });
  if (P.wealth < amt * 0.5) return;
  const ch = yield* ask(P, '빚 문서', `${J(who.name, '이가')} ${J(s.n, '을를')} 찾아와 ${i.money(amt)}을 빌려 달라 했다. ${/선비/.test(who.role) ? '과거에 붙으면 세 배로 갚겠다 한다.' : /상인/.test(who.role) ? '배 한 척만 다시 띄우면 된다고 한다.' : /노름/.test(who.role) ? '눈이 충혈되어 있다.' : '손이 거칠다.'}`, [['이자를 받고 빌려준다', '두 해 뒤 받는다. 떼일 수도 있다'], ['이자 없이 빌려준다', '인연이 된다'], ['거절한다', '']], wch(P, [2, good(P) ? 1 : 0.3, 1]), who);
  if (ch === 2) { say(P, `${J(who.name, '은는')} 말없이 돌아섰다.`, 'muted'); return; }
  P.wealth -= amt; i.meet(P, who, '아는 사람'); who.bond = (who.bond || 0) + (ch === 1 ? 25 : 8);
  (est(P).loans = est(P).loans || []).push({ id: who.id, amt, due: P.year + 2, rate: ch === 1 ? 0 : 0.3, s: s.id });
  say(P, `빚 문서에 ${J(who.name, '이가')} 손도장을 찍었다.`, 'muted');
};
function* loanDue(P, l) {
  const i = I(), e = est(P); e.loans.splice(e.loans.indexOf(l), 1);
  const who = P.bonds.find(b => b.id === l.id), back = Math.round(l.amt * (1 + l.rate));
  if (!who || who.alive === false) { say(P, '빚을 진 사람이 세상을 떠났다. 빚 문서는 서랍 속 종이가 되었다.', 'muted'); return; }
  if (P.R() < (l.rate ? 0.6 : 0.75)) { P.wealth += back; who.bond = Math.min(100, (who.bond || 0) + 10); note(P, 'loanBack'); say(P, `${J(who.name, '이가')} ${i.money(back)}을 들고 왔다. "덕분에 살았습니다."`, 'ok'); if (!l.rate && P.R() < 0.4) (who.rels || []).includes('은혜 입은 이') || who.rels.push('은혜 입은 이'); return; }
  note(P, 'loanBad');
  const opts = [['사람을 보내 받아 낸다', '돈은 받는다. 원망이 남는다'], ['직접 찾아간다', '사정을 보고 정한다'], ['빚 문서를 태운다', '돈을 잃는다. 이름이 난다']];
  const ch = yield* ask(P, '떼인 빚', `기한이 지났다. ${J(who.name, '은는')} 갚지 못했다. ${pk(P, ['집에 쌀 한 톨 없다고 한다', '도망칠 채비를 한다는 말이 들린다', '병들어 누웠다고 한다'])}.`, opts, good(P) ? 2 : P.align < -10 ? 0 : 1, who);
  if (ch === 0) { P.wealth += Math.round(back * 0.7); who.bond = -30; P.align -= 2; say(P, `수하들이 그 집 세간을 실어 왔다. 팔아 보니 ${i.money(Math.round(back * 0.7))}이었다.`, 'muted'); }
  else if (ch === 1) { if (P.R() < 0.5) { P.wealth += Math.round(l.amt * 0.5); say(P, '찾아가 보니 사정이 딱했다. 본전의 반만 받고 나머지는 다음으로 미뤘다.', 'muted'); } else { who.bond += 15; say(P, '빈 쌀독을 보고 그냥 돌아왔다.', 'muted'); } }
  else { who.bond = Math.min(100, (who.bond || 0) + 35); I().addFame(P, 60); P.align += 2; if (!(who.rels || []).includes('은혜 입은 이')) who.rels.push('은혜 입은 이'); say(P, `${J(who.name, '이가')} 보는 앞에서 빚 문서를 화로에 넣었다.`, 'ok'); }
}
// 지배인을 구한다
EV.buyer = function* (P, s) { yield* sellShop(P, s, sellWhy(P, s) || 'offer'); };
EV.hire = function* (P, s) {
  const i = I(), c = mgrCands(P)[0], st = i.makeNpc(P, '떠돌이 장사꾼', [-3, -1], { band: [0, 1] });
  const opts = c ? [[`${J(c.name, '을를')} 앉힌다`, '아는 사람이다'], [`처음 보는 ${J(st.name, '을를')} 쓴다`, '셈이 밝아 보인다. 속은 모른다'], ['내가 다 본다', '가게가 많으면 손이 모자란다']] : [[`처음 보는 ${J(st.name, '을를')} 쓴다`, '셈이 밝아 보인다. 속은 모른다'], ['내가 다 본다', '']];
  const ch = yield* ask(P, '지배인', `가게가 ${est(P).shops.length}곳이 되자 몸이 하나로는 모자랐다. ${LIFE._in.J(s.n, '을를')} 맡을 사람이 필요하다.`, opts, 0);
  const pick = c ? [c, st, null][ch] : [st, null][ch];
  if (!pick) { say(P, '장부는 내가 다 보기로 했다. 밤이 짧아졌다.', 'muted'); return; }
  if (pick === st) { i.meet(P, st, '아는 사람'); st.bond = 25; st.skim = P.R() < 0.35; }
  s.mgr = pick.id; if (!(pick.rels || []).includes('지배인')) pick.rels.push('지배인'); note(P, 'mgr');
  say(P, `${J(pick.name, '에게')} ${LIFE._in.J(s.n, '을를')} 맡겼다.`, 'ok');
};

// ---------- 1-2. 가게를 판다 ----------
// 값: 다시 차리는 값 × 평판 × 규모. 지난 몇 해 장부가 좋으면 더 받는다. 청대 집·가게 매매는 관아에 문서를 올리고 문서세 3%를 냈다(docs/p34-business.md 참고 자료)
function shopValue(P, s) {
  const led = s.last > 0 ? Math.min(1.3, 0.8 + s.last / (SHOP[s.k].base * s.sz * 2)) : 0.7;
  return Math.max(30, Math.round(shopCost(P, s.k, s.sz) * (0.55 + s.rep / 120) * (1 + 0.45 * (s.sz - 1)) * led));
}
EST.shopValue = shopValue;
const canSell = s => s.from !== '사문';
function dropShop(P, s, how, got) {
  const e = est(P), i = I(); e.shops.splice(e.shops.indexOf(s), 1); P.biz = e.shops.length;
  if (got) got = Math.round(got * 0.97); // 산 사람이 관아에 낼 문서세 3%만큼 깎는다(붉은 계약)
  if (got) P.wealth += got;
  if (s.mgr != null) { const m = P.bonds.find(b => b.id === s.mgr); if (m && m.rels) m.rels = m.rels.filter(r => r !== '지배인'); }
  (e.sold = e.sold || []).push({ n: s.n, k: s.k, y: P.year, how, got: Math.round(got || 0) }); if (e.sold.length > 8) e.sold.shift();
  note(P, 'sold_' + how); S('soldSum', Math.round(got || 0));
  if (s.from === '하사') { P.fame = Math.max(0, (P.fame || 0) - 60); say(P, '위에서 내린 땅과 가게를 판 셈이 되었다. 좋게 보는 눈은 없었다.', 'muted'); }
  P.events.push(`${P.age}세에 ${J(`「${s.n}」`, '을를')} ${how === '지배인' ? '지배인에게 넘겼다' : '팔았다'}`);
}
// 카드에서 「내놓는다」를 누르면 다음 해에 살 사람이 온다
EST.markSell = function (P, id) { const s = est(P).shops.find(x => x.id === id); if (!s || !canSell(s)) return false; s.sell = !s.sell; return true; };
const BUYER = [
  ['회관 상인', '고을 상인 회관의 객상'],
  ['건너편 주인', '건너편에서 같은 장사를 하는 사람'],
  ['외지 큰손', '다른 성에서 온 큰 상단의 사람'],
];
function* sellShop(P, s, why) {
  const i = I(), v = shopValue(P, s), m = mgrOf(P, s), shady = SHOP[s.k].shady && P.R() < 0.4;
  const bi = shady ? -1 : Math.floor(P.R() * BUYER.length), bt = shady ? '흑도의 거간' : BUYER[bi][0];
  const by = i.makeNpc(P, bt, [-3, -1], { band: shady ? [1, 3] : [0, 1] }); by.t = shady ? '사' : '중';
  const intro = shady ? `${J(by.name, '이가')} 칼 찬 사내 둘을 데리고 ${J(s.n, '에')} 들어섰다. "이 집 문서, 우리가 거두겠소. 값은 우리가 매기오."`
    : bi === 0 ? `회관 대청에서 ${J(by.name, '이가')} 찻잔을 내려놓았다. "${s.n} 문서를 넘길 생각이 있다 들었소. 장부부터 봅시다."`
    : bi === 1 ? `건너편 ${s.k} 주인 ${J(by.name, '이가')} 손수 찾아왔다. 몇 해를 다툰 사이다. "이참에 두 집을 하나로 합칩시다. 값은 섭섭지 않게 드리리다."`
    : `${J(by.name, '이가')} 수레 세 대를 끌고 와 ${s.n} 앞에 섰다. "목이 좋소. 값을 부르시오."`;
  const opts = [
    ['값을 흥정한다', `흥정 판정. 물정 값 ${i.money(v)}에서 오르내린다`],
    ['급히 넘긴다', `흥정 없이 ${i.money(Math.round(v * 0.6))}. 그 자리에서 손을 턴다`],
  ];
  if (!shady && bi !== 1) opts.push(['건너편 가게 주인에게 넘긴다', `${i.money(Math.round(v * 0.95))}. 경쟁 상가가 커진다. 고을 장사판에서 내 이름은 남는다`]);
  if (m) opts.push([`지배인 ${J(m.name, '에게')} 넘긴다`, `${i.money(Math.round(v * 0.7))}을 세 해에 나눠 받는다. 그 사람이 은혜로 여긴다`]);
  if (shady) opts.push(['칼로 거절한다', '흑도의 거간을 쫓아낸다. 싸움이 된다']);
  opts.push(['팔지 않는다', '그대로 둔다']);
  const keep = opts.length - 1;
  const auto = why === 'offer' ? keep : why === 'loss' ? 1 : m && (m.bond || 0) >= 50 ? opts.findIndex(o => o[0].startsWith('지배인')) : 0;
  const ch = yield* ask(P, `${J(s.n, '을를')} 판다`, `${why === 'loss' ? `${J(s.n, '은는')} 몇 해째 남는 것이 없다. ` : why === 'old' ? '나이가 들자 장부 보는 눈이 침침해졌다. ' : why === 'card' ? `${J(s.n, '을를')} 내놓는다는 말을 회관에 흘려 두었다. ` : ''}${intro}`, opts, auto, by);
  s.sell = false;
  const lab = opts[ch][0];
  if (ch === keep) { say(P, `${J(by.name, '을를')} 돌려보냈다. ${s.n}의 등불은 그날 밤에도 켜졌다.`, 'muted'); return; }
  if (lab === '칼로 거절한다') {
    const r = yield* i.fightAsk(P, by, '흑도의 거간', {}); if (!P.alive) return;
    if (r.win) { s.rep += 3; say(P, '거간은 팔을 감싸 쥐고 물러갔다. 그 뒤로 그쪽 사람들은 가게 앞을 돌아서 다녔다.', 'ok'); }
    else { s.rep -= 8; s.hits = (s.hits || 0) + 1; say(P, '그날 밤 가게 덧문이 부서졌다. 문서는 지켰지만 손님이 줄었다.', 'ng'); }
    return;
  }
  if (ch === 0) {
    const r = i.check(P, '흥정', 50, s.sz);
    if (shady && !r.ok) { const got = Math.round(v * 0.45); dropShop(P, s, '헐값', got); say(P, `거간이 칼자루를 두드렸다. 흥정은 길지 않았다. ${i.money(got)}을 받고 문서를 넘겼다.`, 'ng'); return; }
    if (!r.ok && P.R() < 0.5) { say(P, `${J(by.name, '은는')} 장부를 덮고 일어섰다. "그 값이면 다른 데를 보겠소." 흥정이 깨졌다.`, 'muted'); return; }
    const got = Math.round(v * (r.crit ? 1.3 : r.ok ? 1.12 : 0.88)); dropShop(P, s, '흥정', got);
    say(P, r.ok ? `사흘 동안 찻집을 오가며 값을 맞췄다. 끝내 ${i.money(got)}에 문서에 도장을 찍었다. ${by.name}의 얼굴이 조금 쓴 것을 보니 잘 판 것이다.` : `값을 버티다 지쳤다. ${i.money(got)}에 넘겼다. 돌아오는 길이 허전했다.`, r.ok ? 'ok' : 'muted');
    return;
  }
  if (ch === 1) { const got = Math.round(v * 0.6); dropShop(P, s, '급매', got); say(P, `값을 깎자는 말에 고개를 끄덕였다. ${i.money(got)}을 받고 열쇠를 건넸다. ${shady ? '거간은 웃지도 않았다.' : '살 사람은 저도 모르게 웃음을 흘렸다.'}`, 'muted'); return; }
  if (lab.startsWith('건너편')) {
    const got = Math.round(v * 0.95); dropShop(P, s, '경쟁 상가', got); est(P).rivalUp = (est(P).rivalUp || 0) + 1;
    for (const o of est(P).shops) if (o.k === s.k && o.at === s.at) o.rep = Math.max(5, o.rep - 8);
    say(P, `건너편 주인에게 문서를 넘겼다. ${i.money(got)}. 이튿날 두 집 사이의 담이 헐렸다. 고을에서 가장 큰 ${J(s.k, '이가')} 되었다는 말이 돌았다.`, 'muted'); return;
  }
  // 지배인에게
  const got = Math.round(v * 0.7), first = Math.round(got / 3); dropShop(P, s, '지배인', first);
  (est(P).dues = est(P).dues || []).push({ who: m.id, n: m.name, left: got - first, y: P.year, shop: s.n });
  m.bond = Math.min(100, (m.bond || 0) + 20); m.owner = s.n;
  say(P, `${J(m.name, '을를')} 불러 ${s.n}의 문서를 내밀었다. "${i.money(got)}. 세 해에 나눠 내게." ${J(m.name, '은는')} 한참 말이 없다가 무릎을 꿇었다. 첫해 몫 ${J(i.money(first), '을를')} 받았다.`, 'ok');
}
// 지배인이 나눠 내는 값
function duesYear(P) {
  const e = est(P), i = I(); if (!(e.dues || []).length) return;
  for (const d of e.dues.slice()) {
    const b = P.bonds.find(x => x.id === d.who), pay = Math.min(d.left, Math.round((d.left + 1) / Math.max(1, 3 - (P.year - d.y) + 1)));
    if (!b || b.alive === false) { e.dues.splice(e.dues.indexOf(d), 1); continue; }
    if (b.skim && P.R() < 0.4) { say(P, `${J(d.n, '이가')} 올해 몫을 미뤘다. "${d.shop} 장사가 시원치 않습니다." 정말인지는 모른다.`, 'muted'); continue; }
    P.wealth += pay; d.left -= pay; S('duesSum', pay);
    if (d.left <= 0) { e.dues.splice(e.dues.indexOf(d), 1); say(P, `${J(d.n, '이가')} 마지막 몫을 들고 왔다. 술 한 동이도 함께였다. "이제 이 가게가 온전히 제 것입니다. 은혜는 잊지 않겠습니다."`, 'ok'); b.bond = Math.min(100, (b.bond || 0) + 5); }
  }
}
EST.duesYear = duesYear;
// 경영 제안에서 꺼내는 매각: 밑지는 가게, 늙은 주인, 카드에서 내놓은 가게
function sellWhy(P, s) { if (!canSell(s)) return null; if (s.sell) return 'card'; if (s.last <= 0 && P.year - s.y >= 3) return 'loss'; if (P.age >= 58) return 'old'; return null; }

// ---------- 2. 하사 ----------
function* grantYear(P) {
  const e = est(P), i = I(); if (P.age < 20 || P.year - (e.grantY ?? -99) < 6 || P.R() >= 0.12) return;
  const m = P.member, f = m && i.facDef(m.fid), fs = i.stageOf(P.fame), cands = [];
  if (f && f.t === '관' && (m.rank >= 3 || (P.merit || 0) >= 150)) cands.push('court');
  if ((P.flags.tianxiaWin || (P.unify && P.unify.won.length >= 2)) && P.align >= 0 && !P.flags.gongjeok) cands.push('court');
  if (f && f.lad === 'sect' && m.kind !== '속가' && (m.rank >= 4 || (P.merit || 0) >= 200)) cands.push('sect');
  if (f && f.lad === 'clan' && ['직계', '방계'].includes(m.kind) && P.age >= 24) cands.push('clan');
  if (fs >= 2 && ((P.deeds || {}).협행 || 0) >= 2 && P.align >= 10) cands.push('patron');
  if (P.force && P.force.kind === '산채' && i.stageOf(P.infamy) >= 2 && !P.flags.zhaoan) cands.push('zhaoan');
  if (!cands.length) return;
  e.grantY = P.year; P.month = 2 + Math.floor(P.R() * 10);
  yield* GR[pk(P, cands)](P);
}
const GR = {};
function retainer(P, role) { const i = I(), n = i.makeNpc(P, role, [-2, 0], { band: [Math.max(0, P.realm - 3), Math.max(1, P.realm - 1)] }); i.fleshOut && i.fleshOut(P, n); n.age = 25 + Math.floor(P.R() * 20); i.meet(P, n, '가신'); n.bond = 45; n.mgrK = 0.95 + P.R() * 0.2; note(P, 'retainer'); return n; }
GR.court = function* (P) {
  const i = I(), place = i.placeName ? i.placeName(i.nearPlace(P, 120) || P.place) : '';
  const ch = yield* ask(P, '하사', `${pk(P, ['황궁에서 내관이 칙서를 들고 왔다', '포정사가 관복을 갖춰 입고 찾아왔다'])}. "${P.name}의 공을 치하하여 ${place} 근교의 장원 한 채와 전답, 그리고 집안일을 볼 가신 둘을 내린다." 받으면 관부의 사람으로 여겨진다.`, [['머리를 조아리고 받는다', '장원·전답·가신 둘. 관부와 가까워진다'], ['공은 내 것이 아니라며 사양한다', '이름이 난다'], ['받아서 그 땅 소출을 고을에 돌린다', '장원은 갖고 소출 절반을 나눈다']], P.flags.quiet ? 1 : wch(P, [3, 1, good(P) ? 1.5 : 0.2]));
  if (ch === 1) { i.addFame(P, 500); say(P, '칙서를 받든 채 사양의 글을 올렸다. 조정에서 그 글이 돌았다고 한다.', 'ok'); return; }
  const a = newShop(P, '장원', '하사', { sz: 2, rep: 60 }); newShop(P, '전답', '하사', { sz: 2 });
  a.n = `${place || '하사'} 장원`;
  const r1 = retainer(P, '하사받은 가신'), r2 = retainer(P, '하사받은 가신'); a.mgr = r1.id; r1.rels.push('지배인');
  P._govCk = Math.max(P._govCk || 0, 0); P.flags.granted = P.year; i.addAch(P, '하사받은 땅'); i.addFame(P, 300);
  if (ch === 2) { a.share = 0.5; i.addFame(P, 300); P.align += 2; }
  say(P, `${J(a.n, '에')} 들었다. 가신 ${r1.name}·${J(r2.name, '이가')} 대문 앞에서 절을 올렸다.${ch === 2 ? ' 첫 가을 소출의 절반을 고을 창고에 실어 보냈다.' : ''}`, 'big');
  if (LIFE.RELIC && P.R() < 0.6) { const it = LIFE.RELIC.grant(P, '황실의 하사'); say(P, `칙서와 함께 비단 상자 하나가 내려왔다. ${J(`「${it.n}」`, '이다')}. ${LIFE.RELIC.desc(it)}.`, 'ok'); } // 보물(engine/treasure.js)
  P.events.push(`${P.age}세에 장원과 전답을 하사받았다`);
};
GR.sect = function* (P) {
  const i = I(), f = i.facDef(P.member.fid), k = pk(P, ['주루', '약방', '객잔', '포목점']);
  const ch = yield* ask(P, '사문의 일', `${f.n}의 장문인이 불렀다. "산 아래 ${J(k, '을를')} 사문이 갖고 있는데 맡을 사람이 마땅치 않다. 네가 맡아라. 남는 것의 반은 사문 곳간으로 올려라."`, [['맡는다', `${k} 하나. 사문을 떠나면 거둬 간다`], ['수련할 때라며 사양한다', '공적이 조금 오른다'], ['맡아서 남는 것을 다 사문에 바친다', '돈은 없다. 공적이 크게 오른다']], wch(P, [3, 1, 1]));
  if (ch === 1) { P.merit = (P.merit || 0) + 5; say(P, '장문인이 고개를 끄덕였다. "그래, 칼부터 갈아라."', 'muted'); return; }
  const s = newShop(P, k, '사문', { fid: f.id, rep: 55 }); s.n = `${f.n} ${s.n}`;
  if (ch === 2) { s.share = 1; P.merit = (P.merit || 0) + 30; }
  say(P, `${J(s.n, '의')} 열쇠를 받았다. 일꾼들이 사문 제자인 나를 어려워했다.`, 'ok');
};
GR.clan = function* (P) {
  const i = I(), f = i.facDef(P.member.fid), k = pk(P, ['전장', '포목점', '미곡전', '전당포']);
  const ch = yield* ask(P, '가문의 몫', `${f.n}의 가주가 나를 불러 장부 한 권을 내밀었다. "${J(k, '을를')} 네 몫으로 떼어 준다. 집안일 보던 사람 하나를 붙여 주마. 가문의 이름에 먹칠하지 마라."`, [['받는다', `${k}와 가신 하나`], ['형제들 몫을 줄여 가며 받을 수는 없다며 사양한다', '가문 안에서 이름이 오른다']], 0);
  if (ch === 1) { P.merit = (P.merit || 0) + 10; i.repAdd(P, f.id, 5); say(P, '가주가 한참 나를 보다가 장부를 거두었다.', 'muted'); return; }
  const s = newShop(P, k, '가문', { rep: 60, sz: 2 }), r = retainer(P, `${f.n}의 가신`); s.mgr = r.id; r.rels.push('지배인');
  say(P, `${J(s.n, '이가')} 내 몫이 되었다. 가신 ${J(r.name, '이가')} 장부를 맡았다.`, 'ok');
};
GR.patron = function* (P) {
  const i = I(), who = i.makeNpc(P, pk(P, ['비단 상단의 행수', '염상 집안의 가장', '전장 주인']), [-3, -1], { band: [0, 1] }), k = pk(P, ['객잔', '포목점', '전당포']);
  const ch = yield* ask(P, '갚는 마음', `${J(who.name, '이가')} 수레에 문서 궤짝을 싣고 왔다. "협객께서 우리 집안을 살린 일을 잊지 않았소. ${J(k, '을를')} 하나 드리리다. 받지 않으시면 돌아가지 않겠소."`, [['받는다', `${k} 하나`], ['사양하고 술 한잔만 받는다', '이름이 오른다']], good(P) && P.R() < 0.4 ? 1 : 0, who);
  i.meet(P, who, '은혜 입은 이'); who.bond = 50;
  if (ch === 1) { i.addFame(P, 150); say(P, `${J(who.name, '은는')} 궤짝을 도로 실으며 "이런 사람이 있구먼" 하고 웃었다.`, 'ok'); return; }
  const s = newShop(P, k, '선물', { rep: 50 }); say(P, `${J(s.n, '의')} 문서가 내 이름으로 바뀌었다.`, 'ok');
};
// 산채의 주인에게 오는 초안(招安): 관직과 땅을 줄 테니 깃발을 내려라
GR.zhaoan = function* (P) {
  const i = I(), F = P.force; P.flags.zhaoan = P.year;
  const ch = yield* ask(P, '초안', `관아에서 사람이 왔다. 칼 대신 붉은 비단에 싼 문서를 들었다. "조정에서 ${J(F.name, '을를')} 초안(招安)하기로 했소. 깃발을 내리면 채주는 지휘사 벼슬과 땅을 받고, 무리는 관군에 든다." 졸개들이 수군거렸다.`, [['받아들인다', '세력이 관부에 들어간다. 장원과 땅. 무리 일부가 떠난다'], ['거절한다', '관군이 칠 수 있다'], ['받는 척하고 군량만 챙긴다', '남몰래 한 일. 들키면 토벌']], wch(P, [1, 2, P.align < 0 ? 1 : 0.3]));
  if (ch === 0) { const lost = Math.round(F.men * 0.3); F.men -= lost; F.kind = F.kind === '산채' ? '방회' : F.kind; P.align += 10; P.infamy = Math.round(P.infamy * 0.5); const a = newShop(P, '장원', '하사', { sz: 2 }); newShop(P, '전답', '하사', { sz: 3 }); i.addAch(P, '하사받은 땅'); say(P, `깃발을 내렸다. ${lost}명은 "관의 개가 되기는 싫다"며 산으로 돌아갔다. 남은 무리는 관군의 갑옷을 입었다. ${LIFE._in.J(a.n, '이가')} 내 것이 되었다.`, 'big'); P.events.push(`${P.age}세에 초안을 받아 관부에 들었다`); return; }
  if (ch === 1) { say(P, '문서를 돌려보냈다. "산에서 사는 것이 내 벼슬이오."', 'muted'); if (P.R() < 0.5) (est(P).govHeat = (est(P).govHeat || 0) + 30); return; }
  P.shade = (P.shade || 0) + 15; if (LIFE.WAR) { const sp = LIFE.WAR.store(P); sp.식 += 30; } P.wealth += 200; est(P).govHeat = (est(P).govHeat || 0) + 40;
  say(P, '받는 척했다. 관에서 보낸 군량 서른 섬과 은자를 받아 놓고 깃발은 내리지 않았다.', 'muted');
};

// ---------- 3. 영지 ----------
const TAX_N = ['가볍게', '보통', '무겁게'], TAX_K = [0.6, 1, 1.6], TAX_M = [4, -1, -7];
function newLand(P, n, how, o = {}) { const e = est(P); const L = { id: ++e.seq, n, at: o.at || P.place, mood: o.mood ?? 45, tax: 1, y: P.year, how, deputy: null, size: o.size || 1 }; e.lands.push(L); note(P, 'land_' + how); if (e.lands.length >= 1) I().addAch(P, '영지의 주인'); return L; }
EST.newLand = newLand;
function landIncome(P, gain) {
  const e = est(P), F = P.force; if (!e.lands.length) return;
  // 내 세력이 사라지면 영지도 흩어진다
  if (!F) { if (e.lands.length) say(P, `세력이 흩어지자 ${e.lands.map(L => L.n).join(', ')}도 손을 떠났다.`, 'muted'); e.lands = []; return; }
  let tot = 0;
  for (const L of e.lands) {
    const dep = L.deputy != null && P.bonds.find(b => b.id === L.deputy && b.alive !== false && !b.gone);
    if (L.deputy != null && !dep) L.deputy = null;
    L.mood = clamp(L.mood + TAX_M[L.tax] + (dep ? 2 : 0) + (50 - L.mood) * 0.04, 0, 100);
    let v = (14 + L.mood / 5) * L.size * TAX_K[L.tax] * (0.8 + P.R() * 0.4) * regK(P);
    if (L.tribute) v *= 0.5; // 세력권 주인에게 반을 바친다
    if (L.hzY === P.year) v *= 0.5; // 그 지역의 재해(world.js)
    tot += v; L.last = Math.round(v);
    if (L.tax === 2) { I().addFame(P, 20 * L.size, 'infamy'); e.govHeat = (e.govHeat || 0) + 4; }
  }
  F.treasury = Math.round((F.treasury || 0) + tot); S('landInc', Math.round(tot));
}
// 굴복시킨 하위 세력은 영지가 된다(conquest·forceOffers가 f.subs에 이름을 넣는다)
function syncSubs(P) {
  const F = P.force, e = est(P); if (!F) return;
  for (const nm of F.subs || []) if (!e.lands.some(L => L.sub === nm)) { const L = newLand(P, `${nm}의 땅`, '굴복', { mood: 40, size: 2 }); L.sub = nm; }
}
function* landYear(P) {
  const e = est(P), i = I(), F = P.force;
  // 산채 졸개: 채주의 수탈 명령
  if (!F && P.member && i.facDef(P.member.fid).lad === 'bandit' && P.age >= 16 && P.R() < 0.08 && !(e.squeezeY > P.year - 4)) { e.squeezeY = P.year; P.month = 2 + Math.floor(P.R() * 10); yield* squeeze(P); return; }
  if (!F) return;
  syncSubs(P);
  if (yield* landWorld(P)) return;
  // 손에 넣을 마을: 산채·방회·악명 있는 세력은 약탈과 점령 사이에서
  if (e.lands.length < 4 && P.R() < 0.14 && P.year - (e.takeY ?? -9) >= 3 && F.men >= 15) { e.takeY = P.year; P.month = 2 + Math.floor(P.R() * 10); yield* takeVillage(P); return; }
  if (!e.lands.length) return;
  const L = e.lands.slice().sort((a, b) => a.mood - b.mood)[0];
  if (L.mood < 25 && P.R() < 0.4) { P.month = 2 + Math.floor(P.R() * 10); yield* revolt(P, L); return; }
  if ((e.govHeat || 0) >= 40 && F.kind !== '관' && P.R() < 0.25) { P.month = 2 + Math.floor(P.R() * 10); yield* govStrike(P); return; }
  if (P.R() < 0.18) { P.month = 2 + Math.floor(P.R() * 10); yield* landRule(P, pk(P, e.lands)); }
}
// ---------- 3-2. 영지와 세계 지도(engine/world.js) ----------
// 내 땅이 세계 시뮬의 어느 세력권 안에 있는지, 그 지역에 든 재해를 읽는다. 지도 탭(LIFE.mapData)에 내 땅·가게를 찍는다
const wOwner = (P, at) => { const w = P.world; if (!w || !w.owner) return null; const id = w.owner[at]; const f = id && w.F[id]; return f && f.alive ? f : null; };
const mineF = (P, f) => f && P.member && f.id === P.member.fid;
EST.landOwner = (P, L) => wOwner(P, L.at);
EST.mapMarks = function (P) {
  const e = P.est, out = []; if (!e) return out;
  for (const L of e.lands) { const o = wOwner(P, L.at); out.push([L.at, '내 땅', `${L.n} · 민심 ${Math.round(L.mood)}${o && !mineF(P, o) ? ` · ${o.n}의 세력권` : ''}`]); }
  for (const s of e.shops) out.push([s.at, SHOP[s.k].land ? '내 땅' : '가게', `${s.n}(${s.k})`]);
  return out;
};
function* landWorld(P) {
  const e = est(P), w = P.world, i = I(); if (!w || !e.lands.length) return false;
  // 지역 재해: 세계 시뮬의 홍수·가뭄·역병(w.hz = [해, 지역, 종류])
  for (const L of e.lands) {
    const pl = G.PLACES2[L.at]; if (!pl) continue;
    const h = (w.hz || []).find(x => x[0] === P.year && x[1] === pl.r);
    if (h && L.hzY !== P.year) { L.hzY = P.year; L.mood = clamp(L.mood - (h[2] === '역병' ? 5 : 8), 0, 100); note(P, 'landHz'); say(P, `${pl.r}에 ${h[2] === '홍수' ? '큰물이 져' : h[2] === '가뭄' ? '가뭄이 들어' : h[2] === '역병' ? '역병이 돌아' : '난리가 나'} ${L.n}의 곳간이 비었다. 올해 세는 반도 걷히지 않을 것이다.`, 'muted'); }
  }
  // 세력권: 내 땅이 있는 곳의 주인이 바뀌었는가
  for (const L of e.lands) {
    const o = wOwner(P, L.at), was = L.over;
    L.over = o && !mineF(P, o) ? o.id : null;
    if (was && !L.over) { say(P, `${J(w.F[was] ? w.F[was].n : '그 세력', '이가')} 물러가자 ${J(L.n, '은는')} 누구의 눈치도 보지 않게 되었다.`, 'muted'); L.tribute = false; }
  }
  // 세력권의 주인이 사람을 보낸다
  const L = e.lands.find(x => x.over && !x.tribute && !(x.envY > P.year - 4));
  if (!L || P.R() >= 0.15) return false;
  L.envY = P.year; P.month = 2 + Math.floor(P.R() * 10);
  const o = w.F[L.over], kind = o.t === '정' ? '정' : o.t === '마' ? '마' : '사', F = P.force;
  const n = i.makeNpc(P, `${o.n}의 사자`, [0, 1], { band: [Math.max(1, P.realm - 1), P.realm + 1] }); n.t = kind; n.group = o.n;
  const why = kind === '정' ? `"이 일대는 대대로 ${o.n}이 지켜 온 땅이오. 세를 걷는 자가 따로 있다는 말에 백성들이 헷갈려 하오."` : kind === '마' ? `"교의 땅에서 세를 걷었으면 교에 바쳐야지."` : `"${o.n}의 구역에서 장사를 하려면 몫을 내야 하오. 강호의 법이오."`;
  note(P, 'landEnvoy');
  const opts = [['세의 절반을 바친다', '해마다 이 땅의 세가 반으로 준다. 다툼은 없다'], ['버틴다', `${o.n}의 사자와 겨룬다. 이기면 손을 뗀다. 지면 땅을 잃는다`], ['땅을 내준다', '싸우지 않고 물러난다']];
  if (F && F.men >= 30) opts.push(['맞서 무리를 낸다', `세력 대 세력. ${F.men}명을 끌고 나간다`]);
  const ch = yield* ask(P, '세력권', `${J(n.name, '이가')} ${J(L.n, '에')} 찾아왔다. ${o.n}의 깃발을 든 사람 열이 뒤에 섰다. ${why}`, opts, wch(P, [2, P.realm >= 4 ? 2 : 0.6, 0.6, F && F.men >= 80 ? 1.5 : 0].slice(0, opts.length)), n);
  if (ch === 0) { L.tribute = true; note(P, 'landTribute'); say(P, `해마다 ${L.n} 세의 반을 ${J(o.n, '에')} 보내기로 했다. 사자는 고개를 까딱하고 돌아갔다.`, 'muted'); return true; }
  if (ch === 2) { e.lands.splice(e.lands.indexOf(L), 1); note(P, 'landYield'); say(P, `${J(L.n, '을를')} ${J(o.n, '에')} 넘겼다. 마을 어귀의 깃발이 바뀌었다.`, 'ng'); P.events.push(`${P.age}세에 ${J(L.n, '을를')} ${J(o.n, '에')} 내주었다`); return true; }
  let win;
  if (ch === 3 && i.groupFight) { const r = yield* i.groupFight(P, { men: Math.round(F.men * (0.7 + P.R() * 0.6)), avg: Math.max(1, P.realm - 1), leader: n }); win = r && r.win; }
  else { const r = yield* i.fightAsk(P, n, '세력권 다툼', {}); win = r && r.win; }
  if (!P.alive) return true;
  if (win) { L.over = null; L.free = o.id; L.mood = clamp(L.mood + 6, 0, 100); i.addFame(P, 300); note(P, 'landHold'); say(P, `${o.n}의 사람들이 물러갔다. 마을 사람들이 그날 밤 처음으로 내 깃발 아래서 술을 마셨다. 세상은 그 땅을 아직 ${o.n}의 것이라 부르지만, 세는 내가 걷는다.`, 'ok'); L.tribute = false; L.envY = P.year + 4; }
  else { e.lands.splice(e.lands.indexOf(L), 1); note(P, 'landLost'); say(P, `${J(L.n, '을를')} 잃었다. ${o.n}의 깃발이 마을 어귀에 다시 섰다.`, 'ng'); P.events.push(`${P.age}세에 ${J(L.n, '을를')} ${J(o.n, '에')} 빼앗겼다`); }
  return true;
}
function* takeVillage(P) {
  const i = I(), F = P.force, place = i.nearPlace(P, 80) || P.place, vn = `${i.placeName ? i.placeName(place) : ''} ${pk(P, ['아랫마을', '나루 마을', '장터 마을', '골짜기 마을'])}`.trim();
  const shady = ['산채', '방회', '살막'].includes(F.kind) || P.align < -10;
  const opts = shady ? [['쓸어 담고 불을 지른다', '약탈. 한 번에 큰돈과 군량. 악명'], ['깃발을 꽂고 세를 걷는다', '점령. 해마다 세. 민심을 살펴야 한다'], ['보호비만 받는다', '마을은 그대로. 적은 돈이 꾸준히']] : [['마을의 청을 받아 지켜 주고 세를 받는다', '영지. 해마다 세'], ['그냥 지켜 주기만 한다', '이름이 난다']];
  const ch = yield* ask(P, '마을', shady ? `${F.name}의 졸개가 보고했다. ${J(vn, '은는')} 지키는 사람이 없고 곳간이 찼다. 관아까지는 사흘 길이다.` : `${vn}의 촌장이 ${J(F.name, '을를')} 찾아왔다. 산적이 해마다 내려와 곡식을 털어 간다. "지켜만 주시면 해마다 세를 바치겠습니다."`, opts, shady ? wch(P, [P.align < -30 ? 2 : 0.6, 2, 1]) : wch(P, [2, 1]));
  if (shady && ch === 0) {
    const loot = Math.round((80 + F.men * 3) * regK(P)); F.treasury = (F.treasury || 0) + loot; if (LIFE.WAR) LIFE.WAR.store(P).식 += Math.round(F.men / 3);
    i.addFame(P, 400 + F.men * 10, 'infamy'); P.align -= 5; est(P).govHeat = (est(P).govHeat || 0) + 25; note(P, 'loot');
    say(P, `${J(vn, '을를')} 덮쳤다. 곳간을 비우고 지붕에 불을 놓았다. ${i.money(loot)}과 곡식 수레가 산으로 올라갔다. 연기가 사흘 동안 하늘에 걸렸다.`, 'ng'); P.events.push(`${P.age}세에 ${J(vn, '을를')} 약탈했다`); return;
  }
  if (shady && ch === 2) { const L = newLand(P, vn, '보호비', { at: place, mood: 40 }); L.tax = 0; say(P, `${vn}의 촌장이 달마다 은자 꾸러미를 올려 보내기로 했다. 대신 다른 산채는 그 마을에 손대지 못한다.`, 'muted'); i.addFame(P, 100, 'infamy'); return; }
  if (!shady && ch === 1) { i.addFame(P, 250); P.deeds = P.deeds || {}; P.deeds.협행 = (P.deeds.협행 || 0) + 1; say(P, `${F.name}의 무사 열을 보내 마을 어귀를 지켰다. 산적이 한 번 내려왔다가 다시는 오지 않았다. 세는 받지 않았다.`, 'ok'); return; }
  const L = newLand(P, vn, shady ? '점령' : '청원', { at: place, mood: shady ? 30 : 60 });
  if (shady) { i.addFame(P, 200, 'infamy'); est(P).govHeat = (est(P).govHeat || 0) + 15; }
  say(P, shady ? `${vn} 어귀에 ${F.name}의 깃발을 꽂았다. 마을 사람들이 문틈으로 내다보았다. 해마다 세를 걷기로 했다.` : `${J(vn, '이가')} ${F.name}의 땅이 되었다. 촌장이 장부를 들고 와 절을 했다.`, 'act');
  P.events.push(`${P.age}세에 ${J(vn, '을를')} 손에 넣었다`);
}
function* landRule(P, L) {
  const i = I(), dep = mgrCands(P).filter(b => (b.realm || 0) >= 1 || (b.rels || []).includes('수하') || (b.rels || []).includes('가신'))[0];
  const opts = [['세를 가볍게 한다', '민심 해마다 +4, 세 ×0.6'], ['지금처럼 둔다', `지금 ${TAX_N[L.tax]}`], ['세를 무겁게 한다', '세 ×1.6, 민심 해마다 −7, 악명·관부의 눈']];
  if (dep && L.deputy == null) opts.push([`${J(dep.name, '을를')} 간부로 앉힌다`, '민심이 해마다 조금 오른다. 그 사람이 마을 일을 맡는다']);
  const mw = L.mood >= 60 ? '사람들이 길에서 내게 고개를 숙인다' : L.mood >= 35 ? '사람들이 말없이 세를 낸다' : '곳간 앞에서 수군거림이 끊이지 않는다';
  const ch = yield* ask(P, L.n, `${L.n}에서 세를 걷을 철이 왔다. ${mw}. 지난해 걷은 것은 ${i.money(L.last || 0)}이다.`, opts, L.mood < 30 ? 0 : dep && L.deputy == null ? 3 : P.align < -20 ? 2 : 1);
  if (ch <= 2) { L.tax = ch; note(P, 'tax' + ch); if (ch === 2) say(P, '세를 올린다는 방이 붙었다. 마을 우물가가 조용해졌다.', 'muted'); else if (ch === 0) say(P, '세를 덜어 준다는 방이 붙었다. 촌장이 술 한 동이를 보내왔다.', 'ok'); return; }
  L.deputy = dep.id; dep.bond = Math.min(100, (dep.bond || 0) + 6); if (!(dep.rels || []).includes('간부')) dep.rels.push('간부'); note(P, 'deputy');
  say(P, `${J(dep.name, '을를')} ${L.n}의 간부로 보냈다. 한 달 만에 마을의 우물과 다리를 고쳤다는 소식이 왔다.`, 'ok');
}
function* revolt(P, L) {
  const i = I(), F = P.force, lead = i.makeNpc(P, `${L.n}의 들고일어난 장정 우두머리`, [-2, 0], { band: [0, Math.max(1, P.realm - 2)] });
  const opts = [['직접 진압한다', '싸움. 피가 흐른다. 악명'], ['세를 낮추고 달랜다', '세 가볍게, 민심 +20'], ['우두머리와 마주 앉는다', '풍모. 되면 마을이 가라앉는다']];
  if (F.men >= 10) opts.push(['수하들을 보내 진압하게 한다', '내 손은 대지 않는다. 무리가 상한다']);
  const ch = yield* ask(P, '들고일어난 마을', `${L.n} 사람들이 낫과 몽둥이를 들었다. 세를 걷으러 간 졸개 둘이 두들겨 맞고 쫓겨 왔다. 우두머리는 ${lead.name}라는 장정이다.`, opts, P.align < -20 ? (opts.length > 3 ? 3 : 0) : good(P) ? 1 : 2, lead);
  note(P, 'revolt');
  if (ch === 1) { L.tax = 0; L.mood += 20; say(P, '세를 덜어 주겠다는 방을 붙였다. 낫이 내려갔다.', 'ok'); return; }
  if (ch === 2) { const r = i.check(P, '풍모', 55, i.stageOf(P.fame) * 4); if (r.ok) { L.mood += 25; L.tax = Math.min(L.tax, 1); i.meet(P, lead, '아는 사람'); lead.bond = 30; say(P, `${J(lead.name, '과와')} 마을 정자에서 마주 앉았다. 해가 질 때 우두머리가 먼저 일어나 절을 했다.`, 'ok'); return; } say(P, '말이 통하지 않았다. 돌이 날아왔다.', 'ng'); }
  if (ch === 3) { const lost = Math.max(1, Math.round(F.men * 0.08)); F.men -= lost; L.mood = 30; L.hate = (L.hate || 0) + 1; i.addFame(P, 150, 'infamy'); P.shade = (P.shade || 0) + 5; note(P, 'viaMen'); say(P, `수하들이 마을로 내려갔다. 장정 여럿이 쓰러졌다. 우리 쪽도 ${lost}명이 돌아오지 못했다. 나는 그날 산채를 나서지 않았다.`, 'ng'); return; }
  const r = yield* i.fightAsk(P, lead, '진압', { lethal: true }); if (!P.alive) return;
  if (r.win) { L.mood = 30; L.hate = (L.hate || 0) + 1; P.align -= 4; i.addFame(P, 300, 'infamy'); say(P, `우두머리를 쓰러뜨리자 장정들이 흩어졌다. 마을은 조용해졌다. 조용한 것과 따르는 것은 다르다.`, 'ng'); }
  else { const e = est(P); e.lands.splice(e.lands.indexOf(L), 1); note(P, 'landLost'); say(P, `밀려났다. ${J(L.n, '은는')} 더는 ${F.name}의 땅이 아니다.`, 'ng'); }
}
function* govStrike(P) {
  const i = I(), F = P.force, e = est(P), cost = Math.round(150 + F.men * 4);
  const ch = yield* ask(P, '관군', `포정사가 ${J(F.name, '을를')} 토벌하라는 명을 내렸다는 소식이 왔다. ${e.lands.length ? `${e.lands.map(L => L.n).join(', ')}에서 세를 걷는 일이 관아 귀에 들어간 것이다. ` : ''}관군 오백이 사흘 뒤 닿는다.`, [['맞서 싸운다', '무리 싸움. 이기면 관부가 한동안 손을 못 쓴다'], [`뇌물을 보낸다`, `${i.money(cost)}. 토벌은 미뤄진다`], ['영지를 내놓고 물러난다', '영지를 모두 잃는다. 관부의 눈이 식는다']], (F.treasury || 0) + P.wealth >= cost ? 1 : 0);
  note(P, 'gov');
  if (ch === 1) { const t = Math.min(F.treasury || 0, cost); F.treasury -= t; P.wealth = Math.max(0, P.wealth - (cost - t)); e.govHeat = 10; say(P, '포정사 막료에게 은자를 실어 보냈다. 토벌군은 "길이 험하다"는 장계를 올리고 돌아갔다.', 'muted'); return; }
  if (ch === 2) { e.lands = []; e.govHeat = 0; say(P, '마을마다 깃발을 거두었다. 관군은 빈 마을을 둘러보고 돌아갔다.', 'muted'); return; }
  const leader = i.makeNpc(P, '토벌군 지휘사', [0, 1]); leader.org = '관군'; leader.t = '관';
  const r = yield* i.groupFight(P, { men: 500, avg: Math.max(1, P.realm - 2), leader }); if (!P.alive) return;
  if (r.win) { e.govHeat = 0; i.addFame(P, 2000, P.align < 0 ? 'infamy' : 'fame'); say(P, '관군의 깃발이 개울에 떠내려갔다. 한동안 관아는 이쪽을 보지 않을 것이다.', 'big'); }
  else { e.lands = e.lands.slice(0, Math.floor(e.lands.length / 2)); e.govHeat = 15; say(P, '밀렸다. 영지 절반이 관군 손에 들어갔다.', 'ng'); }
}
// 산채 졸개에게 오는 상부의 수탈 명령
function* squeeze(P) {
  const i = I(), f = i.facDef(P.member.fid), vn = `${i.placeName ? i.placeName(i.nearPlace(P, 60) || P.place) : ''} ${pk(P, ['아랫마을', '물방앗간 마을', '외딴 마을'])}`.trim();
  const ch = yield* ask(P, '상납 날', `${f.n}의 채주가 졸개들을 모았다. "이번 달 상납이 모자란다. ${vn}에 가서 쌀 스무 섬을 받아 와라. 못 받아 오면 네 몫에서 깐다." ${J(vn, '은는')} 지난봄 수해로 반이 떠내려간 마을이다.`, [['시킨 대로 뜯어 온다', '공적. 마음에 남는다'], ['덜 뜯고 모자란 몫은 내 돈으로 채운다', `은자. 채주는 모른다`], ['마을 편을 든다', '채주의 눈 밖에 난다. 벌을 받을 수 있다']], good(P) ? (P.wealth >= 40 ? 1 : 2) : 0);
  note(P, 'squeeze' + ch);
  if (ch === 0) { P.merit = (P.merit || 0) + 8; P.align -= 3; i.addFame(P, 60, 'infamy'); say(P, '마지막 쌀독까지 털었다. 아이 하나가 수레를 따라오며 울었다.', 'ng'); return; }
  if (ch === 1) { P.wealth = Math.max(0, P.wealth - 40); P.align += 2; P.merit = (P.merit || 0) + 4; say(P, '반만 받고 나머지는 장터에서 쌀을 사서 채웠다. 촌장이 모르는 척 고개를 숙였다.', 'ok'); return; }
  P.merit = Math.max(0, (P.merit || 0) - 15); P.align += 4; i.addFame(P, 100);
  if (P.R() < 0.4) { i.hurtMe(P, 1, { why: '채주에게 매를 맞고' }); say(P, '빈손으로 돌아왔다. 채주가 몽둥이를 들었다. 마을 사람들은 그 겨울을 넘겼다.', 'ng'); } else say(P, '빈손으로 돌아왔다. 채주가 침을 뱉었다. "물러 터진 놈."', 'muted');
}

// ---------- 4. 뒤에서 오는 제안 ----------
function* backYear(P) {
  const e = est(P), i = I();
  if (e.spy) { yield* spyYear(P); return; }
  if (P.age < 18 || P.year - (e.backY ?? -99) < 5 || P.R() >= 0.06) return;
  const m = P.member, f = m && i.facDef(m.fid), cands = [];
  if (f && m.kind !== '객경' && (P.realm >= 2 || m.rank >= 2)) cands.push('recruit');
  if ((est(P).shops.length >= 1 || (P.force && ['상단', '산채', '방회'].includes(P.force.kind)) || (f && ['escort', 'bandit'].includes(f.lad)))) cands.push('cartel');
  if (f && f.t !== '마' && (P.align <= 30 || P.traits.some(t => t.n === '마두의 핏줄') || i.stageOf(P.fame) >= 2) && P.realm >= 2) cands.push('demon');
  if (!cands.length) return;
  e.backY = P.year; P.month = 2 + Math.floor(P.R() * 10);
  yield* BK[pk(P, cands)](P);
}
const BK = {};
const demonFac = P => (G.FACTIONS || []).filter(f => f.t === '마' && I().factionAlive(P, f.id))[0];
BK.recruit = function* (P) {
  const i = I(), f = i.facDef(P.member.fid), fs = i.nearFactions(P, x => x.id !== f.id && x.t !== '관' && (x.lad === f.lad || x.t === f.t || (x.prestige || 1) >= (f.prestige || 1)) && !(P.flags.shut || []).includes(x.id), 400);
  if (!fs.length) return; const o = pk(P, fs);
  const envoy = i.makeNpc(P, `${o.n}의 ${pk(P, ['외당 장로', '총관', '부당주'])}`, [0, 1]); envoy.org = o.n; envoy.fid = o.id; envoy.t = o.t;
  const offer = pk(P, ['당주 자리', '비전 무공 한 권', '지금 녹봉의 세 배']);
  const opts = [[`${J(o.n, '으로')} 넘어간다`, `${LIFE._in.J(f.n, '을를')} 등진다. 배신자 소리를 듣는다`], ['몰래 손을 잡는다', `${f.n}에 남아 소식을 넘긴다. 이중 소속`], ['거절하고 사문에 알린다', '공적이 오르고 저쪽은 앙심을 품는다'], ['조용히 거절한다', '']];
  const ch = yield* ask(P, '술자리의 제안', `객잔 안쪽 방에서 ${J(envoy.name, '이가')} 술을 따랐다. "${f.n}에서 그대를 알아주는 사람이 있소? 우리 ${J(o.n, '은는')} ${J(offer, '을를')} 내놓겠소." 문밖에서 누가 엿듣는 기척은 없다.`, opts, wch(P, [P.align < 0 ? 0.7 : 0.2, P.align < 0 ? 1 : 0.3, good(P) ? 1.4 : 0.6, 1.5]), envoy);
  note(P, 'recruit' + ch);
  if (ch === 0) { P._betray = true; i.join(P, o.id, `${J(o.n, '이가')} 문을 열었다. `, Math.min(3, (P.member && P.member.rank) || 1)); P._betray = false; i.repAdd(P, f.id, -60); i.addFame(P, 300, 'infamy'); P.events.push(`${P.age}세에 ${J(o.n, '의')} 영입을 받아 ${J(f.n, '을를')} 떠났다`); return; }
  if (ch === 1) { startSpy(P, o, 'recruit', envoy); return; }
  if (ch === 2) { P.merit = (P.merit || 0) + 20; i.repAdd(P, o.id, -15); i.meet(P, envoy, '원수'); envoy.bond = -40; say(P, `사문에 그 일을 고했다. 장문인이 "그 자리에서 칼을 뽑지 않은 것도 잘했다" 했다. ${J(o.n, '은는')} 내 이름을 따로 적어 두었을 것이다.`, 'ok'); return; }
  say(P, '잔을 비우고 일어섰다. "들은 말은 여기 두고 가겠소."', 'muted');
};
BK.cartel = function* (P) {
  const i = I(), e = est(P), F = P.force, s = e.shops[0];
  const who = i.makeNpc(P, F && F.kind === '산채' ? '이웃 산채 채주' : `${s ? s.k + ' 거리' : '고을'} 큰 상가의 주인`, [-1, 0]);
  const what = F && F.kind === '산채' ? '고개 셋을 나눠 갖고 서로의 길목은 털지 말자' : F ? '이 성의 표행 값을 함께 올려 받자' : `이 고을 ${s ? s.k : '가게'} 값을 다 같이 올려 받자. 따르지 않는 집은 함께 밀어내자`;
  const opts = [['손을 잡는다', '해마다 남는 것이 는다. 관부나 회관에 들키면 벌금과 망신'], ['거절한다', '저쪽이 적이 된다'], ['관아에 알린다', '포상과 이름. 저쪽은 원한을 품는다']];
  const ch = yield* ask(P, '담합', `${J(who.name, '이가')} 찻집 이 층으로 불렀다. "${what}. 서로 싸워 봐야 남는 것이 없소."`, opts, wch(P, [P.align < 10 ? 2 : 0.8, 1, good(P) ? 1 : 0.3]), who);
  note(P, 'cartel' + ch);
  if (ch === 0) { e.cartel = { y: P.year, who: who.name }; for (const x of e.shops) x.price = Math.max(x.price, 2); P.shade = (P.shade || 0) + 10; if (F) F.treasury = (F.treasury || 0) + 150; say(P, `${J(who.name, '과와')} 잔을 부딪쳤다. 다음 달부터 거리의 값이 한꺼번에 올랐다.`, 'muted'); return; }
  if (ch === 1) { i.meet(P, who, '맞수'); who.bond = -15; if (s) s.rep = Math.max(5, s.rep - 5); say(P, `${J(who.name, '은는')} 웃으며 일어섰다. "후회할 거요." 다음 날부터 내 가게 앞에 이상한 소문이 돌았다.`, 'muted'); return; }
  P.wealth += 80; i.addFame(P, 120); i.meet(P, who, '원수'); who.bond = -50; say(P, `관아가 ${J(who.name, '을를')} 불러 곤장을 쳤다. 포상금 ${i.money(80)}을 받았다.`, 'ok');
};
BK.demon = function* (P) {
  const i = I(), mf = demonFac(P); if (!mf) return;
  const blood = P.traits.some(t => t.n === '마두의 핏줄');
  const envoy = i.makeNpc(P, `${mf.n}의 사자`, [0, 1]); envoy.org = mf.n; envoy.fid = mf.id; envoy.t = '마';
  const f = P.member && i.facDef(P.member.fid);
  const opts = [['손을 잡는다', `${mf.n}의 끄나풀이 된다. 마공 한 권과 은자. 들키면 무림공적까지 갈 수 있다`], ['칼을 뽑는다', '싸움'], [`${f ? f.n + '에' : '정파에'} 알린다`, '공적과 이름. 마교가 나를 노린다'], ['못 들은 것으로 한다', '']];
  const ch = yield* ask(P, '마교의 섭외', `밤길에 검은 옷의 ${J(envoy.name, '이가')} 나무 그늘에서 나왔다. 손등에 불꽃 문신이 있다. "${blood ? '소주(少主), 피는 속이지 못합니다. ' : ''}정파가 그대를 어떻게 대하는지 보았소. ${J(mf.n, '은는')} 힘을 아는 사람을 알아본다. 이 비급 한 권이면 그대는 열 해를 건너뛸 것이오."`, opts, wch(P, [P.align < -10 || blood ? 1.2 : 0.15, P.realm >= 3 ? 1 : 0.4, good(P) ? 1.2 : 0.4, 1]), envoy);
  note(P, 'demon' + ch);
  if (ch === 0) { startSpy(P, mf, 'demon', envoy); if (i.giveArt) i.giveArt(P, '다음 등급', envoy, `${mf.n}의 사자가 건넨 비급으로 익혔다`); P.align -= 8; return; }
  if (ch === 1) { const r = yield* i.fightAsk(P, envoy, '마교의 사자', { lethal: true }); if (P.alive && r.win) { i.addFame(P, 300); say(P, '사자의 품에서 불꽃 문양 영패가 나왔다.', 'ok'); } return; }
  if (ch === 2) { P.merit = (P.merit || 0) + 25; i.addFame(P, 400); i.repAdd(P, mf.id, -30); for (const x of G.FACTIONS || []) if (x.t === '정') i.repAdd(P, x.id, 3, true); if (i.addHook) i.addHook(P, { k: '마교의 앙갚음', n: envoy, due: P.year + 1 + Math.floor(P.R() * 3), why: '마교의 섭외를 고발한 일' }); say(P, '그 일을 알렸다. 맹에서 사람이 와 사자가 나온 숲을 뒤졌다. 불꽃 문신을 한 자들이 내 이름을 기억할 것이다.', 'ok'); return; }
  say(P, '대꾸하지 않고 지나쳤다. 등 뒤에서 낮은 웃음소리가 났다. "생각이 바뀌면 불을 켜 두시오."', 'muted');
};
function startSpy(P, o, kind, envoy) {
  const e = est(P), i = I(); e.spy = { fid: o.id, n: o.n, kind, y: P.year, heat: 10, tasks: 0, gain: 0, who: envoy && envoy.name };
  if (envoy) { i.meet(P, envoy, '연락책'); envoy.bond = 20; }
  P.wealth += 60; P.shade = (P.shade || 0) + 15; i.addAch(P, '이중 소속');
  say(P, `${J(o.n, '과와')} 몰래 손을 잡았다. 이제 나는 두 곳에 몸을 걸쳤다. 연락은 ${pk(P, ['객잔 뒤 우물가의 돌 밑', '보름마다 오는 행상', '절 마당 향로의 재 속'])}으로 한다.`, 'ng');
  P.events.push(`${P.age}세에 ${J(o.n, '과와')} 몰래 손을 잡았다`);
}
function* spyYear(P) {
  const e = est(P), sp = e.spy, i = I(), m = P.member, f = m && i.facDef(m.fid);
  if (!f || f.id === sp.fid) { e.spy = null; return; } // 소속을 잃으면 끈도 끊긴다
  sp.heat = Math.max(0, sp.heat - 2);
  if (P.R() < Math.min(0.5, sp.heat / 160)) { P.month = 2 + Math.floor(P.R() * 10); yield* spyCaught(P); return; }
  if (P.R() >= 0.5) return;
  P.month = 2 + Math.floor(P.R() * 10);
  const what = pk(P, [`${f.n}의 순찰 시각표`, `${f.n} 장로회가 정한 다음 해 일`, `${f.n}의 곳간 열쇠가 있는 자리`, `${LIFE._in.J(f.n, '이가')} 맹에 보내는 서찰`]);
  const ch = yield* ask(P, '연락', `${sp.who ? J(sp.who, '이가') : '연락책이'} 쪽지를 남겼다. 「${J(what, '을를')} 알아 오라.」 ${sp.kind === 'demon' ? '쪽지 끝에 불꽃 문양이 찍혀 있다.' : ''}`, [['알아서 넘긴다', '은자와 저쪽의 신임. 들킬 위험이 크게 오른다'], ['거짓을 섞어 넘긴다', '지략. 위험은 조금'], ['이제 끊는다', `${LIFE._in.J(sp.n, '이가')} 앙심을 품는다`]], wch(P, [P.align < 0 ? 2 : 1, 1.2, good(P) ? 1.2 : 0.3]));
  note(P, 'spy' + ch);
  if (ch === 0) { sp.tasks++; sp.heat += 22; const g = 40 + 15 * sp.tasks; sp.gain += g; P.wealth += g; i.repAdd(P, sp.fid, 8, true); P.shade = (P.shade || 0) + 8; say(P, `밤에 ${J(what, '을를')} 베껴 돌 밑에 넣었다. 다음 날 그 자리에 은자 ${g}냥이 있었다.`, 'muted'); return; }
  if (ch === 1) { const r = i.check(P, '지략', 55); sp.tasks++; sp.heat += r.ok ? 8 : 18; if (r.ok) { P.wealth += 25; say(P, '반은 참말, 반은 지어낸 말을 넘겼다. 저쪽은 눈치채지 못했다.', 'muted'); } else { sp.doubt = (sp.doubt || 0) + 1; say(P, '넘긴 말이 틀렸다는 것이 드러났다. 저쪽이 나를 의심하기 시작했다.', 'ng'); } return; }
  e.spy = null; note(P, 'spyQuit');
  const n = i.makeNpc(P, `${sp.n}의 자객`, [0, 1]); n.org = sp.n; n.fid = sp.fid;
  if (i.addHook) i.addHook(P, { k: '끊은 끈', n, due: P.year + 1, why: `${sp.n}과의 끈을 끊은 일` });
  say(P, `돌 밑에 빈 종이를 넣었다. 끈을 끊는다는 뜻이다. ${J(sp.n, '은는')} 배신을 잊지 않는다.`, 'ng');
}
function* spyCaught(P) {
  const e = est(P), sp = e.spy, i = I(), f = i.facDef(P.member.fid);
  const elder = i.makeNpc(P, `${f.n}의 형당 장로`, [1, 2]); elder.org = f.n; elder.fid = f.id; elder.t = f.t;
  const opts = [['끝까지 부인한다', '풍모. 되면 의심만 남는다'], ['자백하고 저쪽을 거꾸로 칠 길을 내놓는다', '공적을 깎이고 남는다. 저쪽이 적이 된다'], ['밤을 틈타 달아난다', `파문. ${sp.n}에 몸을 의탁할 수 있다`], ['칼을 뽑는다', '형당 장로와 싸운다']];
  const ch = yield* ask(P, '들킨 끈', `${J(elder.name, '이가')} 내 방에 들어와 쪽지 다발을 내려놓았다. 내가 돌 밑에 넣었던 것들이다. "${sp.kind === 'demon' ? '마교와 내통한 자는 사문의 이름으로 베어도 된다.' : `${sp.n}에 사문의 일을 팔아넘긴 까닭을 듣자.`}"`, opts, P.R() < 0.4 ? 1 : wch(P, [1, 1, 1, P.realm >= 4 ? 0.6 : 0.1]), elder);
  note(P, 'caught' + ch); e.spy = null;
  const demon = sp.kind === 'demon';
  if (ch === 0) { const r = i.check(P, '풍모', 60 + sp.tasks * 4); if (r.ok) { P.merit = Math.max(0, (P.merit || 0) - 20); say(P, '쪽지의 글씨가 내 것이 아니라고 버텼다. 장로는 끝내 증거를 잡지 못했다. 그 뒤로 사문 사람들의 눈길이 달라졌다.', 'muted'); return; } say(P, '버틸 수 없었다. 글씨가 너무 분명했다.', 'ng'); }
  if (ch === 1) { P.merit = Math.max(0, (P.merit || 0) - 40); i.repAdd(P, sp.fid, -50); if (P.member) P.member.rank = Math.max(0, (P.member.rank || 0) - 1); i.addFame(P, 200); note(P, 'double'); say(P, `무릎을 꿇고 다 털어놓았다. 그리고 ${J(sp.n, '에')} 거짓 소식을 흘려 그들을 칠 길을 말했다. 장로는 오래 생각하다 고개를 끄덕였다. "목숨 값은 그것으로 치러라."`, 'ok'); P.events.push(`${P.age}세에 이중 첩자 노릇이 들켜 사문에 엎드렸다`); return; }
  if (ch === 3) { const r = yield* i.fightAsk(P, elder, '형당 장로', { lethal: true }); if (!P.alive) return; if (!r.win) return; }
  // 달아남(또는 장로를 꺾고 뛰쳐나감)
  if (LIFE.expel) LIFE.expel(P, demon ? '마교와 내통한 것이 드러나' : `${sp.n}에 사문의 일을 넘긴 것이 드러나`);
  i.addFame(P, demon ? 3000 : 800, 'infamy');
  if (demon) { P.flags.bigExposed = P.year; for (const x of G.FACTIONS || []) if (x.t === '정') i.repAdd(P, x.id, -30, true); P.align -= 10; }
  if (P.R() < 0.6 && i.factionAlive(P, sp.fid) && !(P.flags.shut || []).includes(sp.fid)) { P._betray = true; i.join(P, sp.fid, `쫓기는 몸을 ${J(sp.n, '이가')} 받아 주었다. `, 1); P._betray = false; }
  P.events.push(`${P.age}세에 ${demon ? '마교와 내통한 것이' : '이중 소속이'} 드러나 달아났다`);
}

// ---------- 5. 세력 수장 추대(명성 3단계) ----------
function* chudaeYear(P) {
  const e = est(P), i = I();
  if (P.force || e.chudae || P.age < 28 || i.stageOf(P.fame) < 3 || P.flags.gongjeok || P.flags.quiet || P.R() >= 0.12) return;
  if (P.member && (P.flags.leader === P.member.fid || (P.member.rank || 0) >= 5)) return; // 이미 한 세력의 머리
  e.chudae = P.year; P.month = 2 + Math.floor(P.R() * 10); note(P, 'chudae');
  const good0 = P.align >= 0, kind = good0 ? '문파' : '방회';
  const nm = i.forceName ? i.forceName(P, kind) : [null, `${P.name}의 무리`, `${P.epithet || P.name}의 무리`];
  const name = P.epithet ? nm[2] : nm[1];
  const n = 18 + i.stageOf(P.fame) * 8 + Math.floor(P.R() * 15);
  const f = P.member && i.facDef(P.member.fid);
  const opts = [['추대를 받는다', `${name}. 따르겠다는 사람 ${n}명${f ? `. ${LIFE._in.J(f.n, '을를')} 떠난다` : ''}`], ['사양한다', '이름이 더 난다']];
  const best = (P.bonds || []).filter(b => b.alive !== false && !b.gone && (b.realm || 0) >= 2 && (b.bond || 0) >= 40 && !(b.rels || []).some(r => ['아버지', '어머니', '스승'].includes(r))).sort((a, b) => (b.realm || 0) - (a.realm || 0))[0];
  if (best) opts.push([`${J(best.name, '을를')} 대신 천거한다`, '그 사람이 수장이 된다. 사이가 깊어진다']);
  const ch = yield* ask(P, '추대', `${pk(P, ['고을의 군소 문파 셋', '흩어져 지내던 낭인 무리', '내게 목숨을 빚진 사람들'])}의 우두머리들이 함께 찾아왔다. 맨 앞의 노인이 무릎을 꿇었다. "강호가 어지럽습니다. 저희가 기댈 깃발이 되어 주십시오. ${J(P.epithet ? '「' + P.epithet + '」' : P.name, '의')} 이름이라면 모두 따를 것입니다."`, opts, wch(P, [f ? 1 : 2.5, 1, best ? 0.6 : 0]));
  if (ch === 1) { i.addFame(P, 2000); say(P, '노인의 손을 잡아 일으켰다. "깃발은 내가 아니라도 됩니다." 그 말이 더 멀리 퍼졌다.', 'ok'); return; }
  if (ch === 2) { best.bond = Math.min(100, (best.bond || 0) + 20); best.fame = Math.max(best.fame || 0, 50000); i.addFame(P, 1000); say(P, `${J(best.name, '을를')} 앞에 세웠다. ${J(best.name, '이가')} 깃발을 받으며 나를 돌아보았다.`, 'ok'); return; }
  if (i.foundForce) i.foundForce(P, kind, name); else return;
  if (P.force) { P.force.men = Math.max(P.force.men, n); P.force.chudae = P.year; }
  i.addAch(P, '수장 추대'); note(P, 'chudaeYes');
  say(P, `${J(name, '의')} 수장 자리에 앉았다. 내가 세운 것이 아니라 사람들이 나를 올려 세웠다.`, 'big');
  P.events.push(`${P.age}세에 사람들의 추대로 ${J(name, '의')} 수장이 되었다`);
}

// ---------- 6. 정파의 사파 본거지 토벌 ----------
function* raidYear(P) {
  const e = est(P), i = I(), m = P.member, f = m && i.facDef(m.fid);
  if (!f || P.age < 15 || m.kind === '속가' || P.year - (e.raidY ?? -99) < 10 || P.R() >= 0.018 || P.captivity || P.jail) return;
  if (f.t === '사' || f.t === '마') { e.raidY = P.year; P.month = 3 + Math.floor(P.R() * 8); yield* raidDefend(P, f); }
  else if (f.t === '정' && P.realm >= 2 && P.age >= 16) { const foes = i.nearFactions(P, x => (x.t === '사' || x.t === '마') && i.factionAlive(P, x.id), 500); if (!foes.length) return; e.raidY = P.year; P.month = 3 + Math.floor(P.R() * 8); yield* raidJoin(P, f, pk(P, foes)); }
}
const coalOf = (P, near) => { const l = I().nearFactions(P, x => x.t === '정' && I().factionAlive(P, x.id), 600); return l.length ? (l.length >= 2 ? `${l[0].n}·${l[1].n} 연합` : l[0].n) : '무림맹'; };
function* raidDefend(P, f) {
  const i = I(), coal = coalOf(P), head = i.isHead && i.isHead(P), C = i.commandOf && i.commandOf(P);
  note(P, 'raidDef');
  const leader = i.makeNpc(P, `${coal}의 토벌대장`, [0, 1], { band: [Math.max(2, P.realm - 1), Math.min(7, P.realm + 1)] }); leader.t = '정'; leader.org = coal;
  const opts = [['본거지를 지킨다', head ? '내가 지휘한다. 원정 장면' : '성벽 위에서 싸운다'], ['아이들과 비급을 뒷길로 빼낸다', '은신·지략. 되면 사문의 씨앗을 살린다'], ['몰래 빠져나간다', `${LIFE._in.J(f.n, '을를')} 버린다. 배신자가 된다`], [`${J(coal, '에')} 내통한다`, '목숨과 은자. 남몰래 한 일. 사문은 무너진다']];
  const ch = yield* ask(P, '토벌령', `${f.n}의 척후가 피투성이로 돌아왔다. "${LIFE._in.J(coal, '이가')} 토벌령을 내렸습니다. 깃발이 산 아래를 덮었습니다. 사흘 뒤면 산문에 닿습니다." ${head ? '모두가 나를 본다.' : '장로들이 대청에 모였다.'}`, opts, head ? 0 : wch(P, [3, P.realm >= 1 ? 1.5 : 0.5, P.align < -30 ? 0.5 : 0.15, P.align < -20 ? 0.3 : 0.05]));
  if (ch === 0) {
    let win;
    if (head && C) { P.flags.leadMen = C.men; let r; try { r = yield* i.warRun(P, { men: Math.round(Math.max(60, C.men * 1.3)), avg: Math.max(1.5, P.realm - 1), leader }, { foe: coal, t: '정', attack: false, cause: '저들이 먼저 산문에 칼을 들이댔다', kind: 'purge', prestige: 2, home: (f.at || P.place) }); } finally { P.flags.leadMen = 0; } if (!P.alive) return; win = r && r.win; }
    else {
      const gate = i.makeNpc(P, `${coal}의 선봉`, [-1, 0]); gate.t = '정'; gate.org = coal;
      say(P, `${f.n}의 산문에 횃불이 몰려들었다. 나는 동쪽 담을 맡았다.`, 'act');
      const r1 = yield* i.fightAsk(P, gate, '토벌', { forced: true, lethal: true }); if (!P.alive) return;
      if (r1.win && P.R() < 0.6) { const r2 = yield* i.fightAsk(P, leader, '토벌대장', { lethal: true }); if (!P.alive) return; win = r2.win; } else win = r1.win && P.R() < 0.5;
    }
    if (win) { P.merit = (P.merit || 0) + 40; i.addFame(P, 600 + P.realm * 300, 'infamy'); i.repAdd(P, f.id, 20); i.addAch(P, '본거지를 지키다'); note(P, 'raidHold'); say(P, `새벽이 되자 ${coal}의 깃발이 물러갔다. 산문 앞에 화살이 짚단처럼 박혀 있었다. ${LIFE._in.J(f.n, '은는')} 살아남았다.`, 'big'); P.events.push(`${P.age}세에 ${coal}의 토벌을 막아 냈다`); }
    else { P.merit = Math.max(0, (P.merit || 0) - 10); note(P, 'raidFall'); if (P.R() < 0.4) i.hurtMe(P, 2, { why: '본거지가 무너지던 밤' }); say(P, `산문이 뚫렸다. 대청에 불이 붙었다. 살아남은 사람들과 함께 뒷산으로 흩어졌다. ${f.n}의 현판이 불길 속으로 떨어졌다.`, 'ng'); P.events.push(`${P.age}세에 ${f.n}의 본거지가 토벌로 불탔다`); if (P.world && G.WORLDSIM && G.WORLDSIM.crush && P.R() < 0.3) { /* 세계 시뮬에서는 세력의 생사를 세계가 정한다 */ } }
    return;
  }
  if (ch === 1) {
    const r = i.check(P, P.R() < 0.5 ? '은신' : '지략', 55);
    if (r.ok) { P.merit = (P.merit || 0) + 30; i.addFame(P, 200); note(P, 'raidSave'); const kid = i.makeNpc(P, `${f.n}의 어린 제자`, [-3, -2]); kid.age = 10 + Math.floor(P.R() * 5); i.meet(P, kid, '사제'); kid.bond = 60; if (P.R() < 0.3 && i.giveArt) i.giveArt(P, '다음 등급', null, `${f.n}의 장경각에서 건져 낸 비급으로 익혔다`); say(P, `아이들 열둘과 비급 궤짝 둘을 메고 물길을 따라 내려갔다. 뒤에서 산문이 무너지는 소리가 났다. ${J(kid.name, '이가')} 내 옷자락을 놓지 않았다.`, 'big'); }
    else { const n = i.makeNpc(P, `${coal}의 추격대`, [-1, 0]); n.t = '정'; say(P, '뒷길에 이미 사람이 있었다.', 'ng'); yield* i.fightAsk(P, n, '추격대', { lethal: true }); }
    return;
  }
  if (ch === 2) { if (LIFE.expel) LIFE.expel(P, '본거지가 에워싸인 밤 몰래 빠져나가'); i.repAdd(P, f.id, -100); i.addFame(P, 300, 'infamy'); note(P, 'raidFlee'); say(P, '산을 내려오며 돌아보지 않았다. 산문 쪽 하늘이 붉었다.', 'ng'); return; }
  P.shade = (P.shade || 0) + 40; P.wealth += 200; note(P, 'raidBetray');
  for (const x of G.FACTIONS || []) if (x.t === '정') i.repAdd(P, x.id, 10, true);
  say(P, `밤에 산문 뒤 쪽문의 빗장을 풀었다. 토벌대가 그 문으로 들어왔다. 나는 약속대로 은자 주머니를 받고 산을 내려왔다. 아무도 내가 한 일을 모른다. 아직은.`, 'ng');
  P.member = null; P.flags.ronin = true; (P.flags.shut = P.flags.shut || []).push(f.id);
  P.events.push(`${P.age}세에 ${f.n}의 본거지가 무너지던 밤 사라졌다`);
}
function* raidJoin(P, f, foe) {
  const i = I(), C = i.commandOf && i.commandOf(P), head = i.isHead && i.isHead(P);
  note(P, 'raidAtk');
  const pal = (P.bonds || []).find(b => b.alive !== false && !b.gone && b.fid === foe.id && (b.bond || 0) >= 30);
  const opts = [['토벌대에 나선다', head ? '내가 이끈다. 원정 장면' : '사문의 이름으로 싸운다'], ['핑계를 대고 빠진다', '공적이 깎이고 사문 어른들 눈 밖에 난다']];
  if (pal) opts.push([`${J(pal.name, '에게')} 미리 귀띔한다`, '남몰래 한 일. 그 사람은 산다']);
  const ch = yield* ask(P, '토벌령', `${f.n}에 맹의 서찰이 왔다. "${J(foe.n, '의')} 본거지를 친다. 각 문파는 제자를 보내라." ${J(foe.n, '은는')} ${pk(P, ['지난해 표국 행렬을 몰살했다', '고을 아이들을 끌고 갔다는 말이 있다', '정파 장로 하나를 독으로 쓰러뜨렸다'])}.`, opts, wch(P, [3, P.align < 0 ? 0.6 : 0.2, pal ? 0.4 : 0]));
  if (ch === 1) { P.merit = Math.max(0, (P.merit || 0) - 20); i.repAdd(P, f.id, -8); note(P, 'raidSkip'); say(P, '몸이 좋지 않다는 글을 올렸다. 사문 어른 하나가 혀를 찼다.', 'muted'); return; }
  if (ch === 2) { P.shade = (P.shade || 0) + 20; pal.bond = Math.min(100, (pal.bond || 0) + 30); note(P, 'raidWarn'); say(P, `토벌 사흘 전, ${J(pal.name, '에게')} 쪽지를 보냈다. 「산을 떠나라.」 토벌대가 닿았을 때 ${pal.name}의 방은 비어 있었다.`, 'muted'); }
  if (head && C) {
    P.flags.leadMen = C.men; let r; try { r = yield* i.warRun(P, { men: Math.round(Math.max(40, C.men)), avg: Math.max(1.5, P.realm - 1.5), leader: i.makeNpc(P, `${foe.n}의 주인`, [0, 1]) }, { foe: foe.n, fid: foe.id, t: foe.t, attack: true, cause: '맹의 토벌령', kind: 'purge', prestige: foe.prestige || 1 }); } finally { P.flags.leadMen = 0; } if (!P.alive) return;
    if (r && r.win) { P.merit = (P.merit || 0) + 40; i.addFame(P, 2000); say(P, `${J(foe.n, '의')} 본거지에 맹의 깃발이 올랐다.`, 'big'); }
    i.addAch(P, '토벌에 나서다'); return;
  }
  // 소집되어 가는 쪽: 상부의 지시(engine/warlife.js)를 세계 없는 생에서도 받는다
  const S = { v: { hq: f.n, foe: foe.n, unit: 6 + Math.floor(P.R() * 10), front: `${foe.n}의 산문`, ally: `${pk(P, ['청성', '공동', '점창', '형산'])}파`, tier: 1, score: 0, edicts: 0 }, n: {} };
  say(P, `${f.n}의 제자 ${S.v.unit}명을 이끌고 토벌대 끝자리에 섰다. 맹의 깃발 아래 수백 명이 ${J(foe.n, '의')} 산문을 에워쌌다.`, 'act');
  let quit = false;
  if (LIFE.WAR && LIFE.WAR.L && LIFE.WAR.L.edict && P.R() < 0.7) { note(P, 'edict'); const r = yield* LIFE.WAR.L.edict(P, S, P.month); if (!P.alive) return; if (r && r.end && r.end.quit) quit = true; }
  if (quit || !P.member) return;
  const n = i.makeNpc(P, `${foe.n}의 호법`, [0, 1]); n.t = foe.t; n.org = foe.n; n.fid = foe.id;
  const r = yield* i.fightAsk(P, n, '토벌', { lethal: true }); if (!P.alive) return;
  if (!r.win) { P.merit = (P.merit || 0) + 5; say(P, '밀려나 산비탈을 굴렀다. 토벌은 다른 사람들이 끝냈다.', 'muted'); return; }
  P.merit = (P.merit || 0) + 25 + S.v.score * 5; i.addFame(P, 500 + P.realm * 200); i.addAch(P, '토벌에 나서다');
  const ch2 = yield* ask(P, '무너진 산채', `${J(foe.n, '의')} 대청이 불탔다. 마당에 투항한 자들이 무릎을 꿇었다. 졸개, 부엌일하던 여자들, 열 살 남짓한 아이들도 섞였다. 맹의 장로가 말했다. "사파의 씨는 남기지 않는다."`, [['명대로 벤다', '맹의 명. 마음에 남는다'], ['아이와 부엌일하던 사람은 놓아준다', '맹 장로의 눈 밖에 난다'], ['모두 관아에 넘기자고 청한다', '풍모 판정']], good(P) ? 1 : P.align < -10 ? 0 : 2);
  note(P, 'raidPost' + ch2);
  if (ch2 === 0) { P.kills = (P.kills || 0) + 3; P.align -= 6; i.addFame(P, 200, 'infamy'); say(P, '날이 저물기 전에 마당이 조용해졌다. 돌아오는 길에 누구도 말을 하지 않았다.', 'ng'); }
  else if (ch2 === 1) { P.merit = Math.max(0, P.merit - 10); P.align += 4; i.addFame(P, 200); say(P, '아이들 손을 묶은 끈을 끊었다. 맹의 장로가 나를 오래 노려보았다.', 'ok'); }
  else { const rr = i.check(P, '풍모', 55, i.stageOf(P.fame) * 4); say(P, rr.ok ? '장로가 한참 생각하다 고개를 끄덕였다. 투항한 자들은 관아로 끌려갔다. 적어도 산 채로.' : '장로는 듣지 않았다. 내 말은 바람에 흩어졌다.', rr.ok ? 'ok' : 'muted'); if (rr.ok) P.align += 2; }
}

// ---------- 해마다 ----------
EST.year = function* (P) {
  if (!P.alive || P.age < 14) return;
  const before = P.asksY;
  yield* bizYear(P); if (!P.alive) return;
  yield* landYear(P); if (!P.alive) return;
  yield* grantYear(P); if (!P.alive) return;
  yield* backYear(P); if (!P.alive) return;
  yield* chudaeYear(P); if (!P.alive) return;
  yield* raidYear(P); if (!P.alive) return;
  if (LIFE.RL) { yield* LIFE.RL.year(P); if (!P.alive) return; } // 신병이기·병기 종류(engine/relic.js)
  if (LIFE.RELIC) { yield* LIFE.RELIC.year(P); if (!P.alive) return; } // 보물(engine/treasure.js)
  P.month = 1;
};

// 남몰래 하는 일(가면 사건)에 수하를 시키는 길(p16 2-3): 무리를 거느리면 손을 더럽히지 않는 선택지가 붙는다
EST.ctx = function (P, t, chs, npc) {
  if (!t || t.src !== '가면' || men(P) < 3 || chs.some(c => /수하/.test(c.t || ''))) return [];
  const c = chs.find(x => (x.ok || []).some(e => /^shade\+/.test(e)) && x.c !== '싸움'); if (!c) return [];
  const half = l => (l || []).map(e => { const m = /^shade\+(\d+)$/.exec(e); return m ? `shade+${Math.ceil(+m[1] / 2)}` : e; });
  S('viaMenOffer');
  return [Object.assign({}, c, { t: `수하를 시켜 처리한다(${c.t})`, c: '지략', dc: 45, ok: half(c.ok), bad: half(c.bad || c.ok).concat(['infamy+150']), viaMen: true })];
};

// ---------- 화면: 재산 목록(소지품 탭) ----------
EST.view = function (P) {
  const e = P.est; if (!e) return null;
  const shops = e.shops.map(s => { const m = mgrOf(P, s); return { id: s.id, can: canSell(s), sell: !!s.sell, val: shopValue(P, s), n: s.n, k: s.k, at: I().atText({ place: s.at }), sz: s.sz, rep: Math.round(s.rep), mgr: m ? m.name : null, inc: s.last, from: s.from, price: SHOP[s.k].land ? null : PRICE_N[s.price], pro: s.pro ? s.pro.k : null, d: SHOP[s.k].d, guild: s.guild }; });
  const lands = e.lands.map(L => { const d = L.deputy != null && P.bonds.find(b => b.id === L.deputy); const o = wOwner(P, L.at); return { n: L.n, at: I().atText({ place: L.at }), how: L.how, mood: Math.round(L.mood), tax: TAX_N[L.tax], inc: L.last || 0, deputy: d ? d.name : null, over: o && !mineF(P, o) ? o.n : null, tribute: !!L.tribute }; });
  const ret = P.bonds.filter(b => b.alive !== false && !b.gone && (b.rels || []).includes('가신')).map(b => b.name);
  return { shops, lands, ret, spy: e.spy ? { n: e.spy.n, kind: e.spy.kind, tasks: e.spy.tasks } : null, cartel: e.cartel ? e.cartel.who : null, loans: (e.loans || []).length, ledger: e.ledger.slice(-1)[0] };
};
EST.html = function (P, esc) {
  const v = EST.view(P); if (!v || !(v.shops.length || v.lands.length || v.ret.length || v.spy)) return '';
  const FROM = { 창업: '창업', 인수: '사들임', 지점: '지점', 하사: '하사', 사문: '사문이 맡김', 가문: '가문의 몫', 선물: '은혜의 답례' };
  let h = `<div class="h5">재산 · 사업체 ${v.shops.length}${v.ledger ? ` · 지난해 ${v.ledger[1] >= 0 ? '+' : ''}${v.ledger[1].toLocaleString()}냥` : ''}</div>`;
  h += v.shops.map(s => `<div class="it"><div class="ic">${SHOP[s.k].land ? '田' : '店'}</div><div><b>${esc(s.n)}</b><small>${esc(s.k)} · ${esc(s.at)} · 규모 ${s.sz} · 평판 ${s.rep}${s.price ? ' · ' + esc(s.price) : ''} · 지배인 ${esc(s.mgr || '없음')}${s.pro ? ' · 뒷배 ' + esc(s.pro) : ''}${s.guild ? ' · 회관' : ''} · ${esc(FROM[s.from] || s.from)} · 지난해 ${s.inc >= 0 ? '+' : ''}${s.inc}냥</small>${s.can ? `<small>물정 값 ${s.val.toLocaleString()}냥 <button class="mini ${s.sell ? '' : 'ghost'}" data-sell="${s.id}">${s.sell ? '내놓음 · 거두기' : '내놓는다'}</button></small>` : ''}</div></div>`).join('');
  if (v.lands.length) h += `<div class="h5">영지 ${v.lands.length}</div>` + v.lands.map(L => `<div class="it"><div class="ic">領</div><div><b>${esc(L.n)}</b><small>${esc(L.at)} · ${esc(L.how)} · 민심 ${L.mood} · 세 ${esc(L.tax)} · 간부 ${esc(L.deputy || '없음')} · 지난해 ${L.inc}냥${L.over ? ` · ${esc(L.over)}의 세력권${L.tribute ? '(세의 반을 바침)' : ''}` : ''}</small></div></div>`).join('');
  if (v.ret.length) h += `<div class="h5">가신</div><div class="mut" style="font-size:12.5px">${v.ret.map(esc).join(', ')}</div>`;
  if (v.loans) h += `<div class="mut" style="font-size:12.5px">빌려준 돈 문서 ${v.loans}장</div>`;
  if (v.spy) h += `<div class="mut" style="font-size:12.5px;color:var(--red)">남몰래 ${esc(v.spy.n)}과 손을 잡고 있다(넘긴 소식 ${v.spy.tasks}번)</div>`;
  if (v.cartel) h += `<div class="mut" style="font-size:12.5px">${esc(v.cartel)}과 값을 맞추기로 했다(담합)</div>`;
  return h;
};
})(typeof window !== 'undefined' ? window : globalThis);
