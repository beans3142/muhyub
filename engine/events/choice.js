// 선택지 점검(2026-12-09 사용자 요청)
// 1. 한 화면의 선택지는 넷까지. 사건은 처지에 맞는 넷만 보이고 더 보기가 없다(2026-12-23, repertoire.js RP.four). 여러 해 계획·이번 달 할 일·상점·고르는 목록만 아래처럼 나눠 보인다: 넘치면 뜻이 같은 것끼리 묶어 한 단 더 들어가고(「다른 수를 쓴다」 등), 들어간 곳에는 늘 「되돌아간다」가 있다.
// 2. 처지가 여는 길(무공·특성·사이·빚·처지·외모)은 관련도와 최근에 본 횟수로 셋까지만 남긴다. 같은 「몸을 뺀다」가 싸움마다 붙던 고정감을 줄인다.
// 3. 같은 일을 같은 자리에서 여러 번 같은 쪽으로 골랐으면 그다음부터는 묻지 않고 하던 대로 한다(익숙한 일의 자동 처리).
// 모든 질문은 LIFE.run을 지나므로 맨 바깥에서 한 번 감싼다. 이 파일은 엔진 파일 가운데 마지막에 읽는다.
(function () {
const LIFE = window.LIFE; if (!LIFE || LIFE.CHX) return;
const CHX = LIFE.CHX = {};
const MAX = 4;
const plain = s => String(s == null ? '' : s).replace(/<[^>]+>/g, '');
const lab = o => plain(Array.isArray(o) ? o[0] : (o && (o.t || o.n)) || o);
const hint = o => Array.isArray(o) ? plain(o[1] || '') : '';

// ---------- 2. 처지가 여는 길 고르기 ----------
// 판세 게이트(2026-12-21 사용자 계획: 「같은 계열 선택지는 하나만」「성정에 따라 몇몇 선택지 제거도 가능, 대신 너무 겹치지 않게」).
// 측정(16생 444장면): 같은 손(engine/events/bent.js handOf: 칼·모질게·챙김·베풂·말·꾀·윗선·물러남·받아들임)의 답이 한 물음에 둘 이상 뜬 장면이 41%였다.
// 덧붙는 층들이 저마다 길을 얹고, 이 함수는 점수로 셋을 골랐을 뿐 손을 보지 않았다. 이제 바탕 길과 덧붙는 길을 한 바구니에 넣고
//  1. 성정이 막는 손을 뺀다(gateBlock). 다 막히면 막지 않는다
//  2. 손마다 하나만 남긴다. 같은 손이면 성향 층이 내 식으로 다시 그린 길 > 바탕 길 > 성정·소속의 길 > 그 밖. 손을 모르는 길은 저마다 하나로 본다
//  3. 덧붙는 길은 둘까지, 바탕 길이 셋이면 하나만(출처 무게·최근에 본 횟수)
const SRC_W = { grudge: 3.6, side: 3.4, intel: 2.6, gap: 2.4, fame: 2.2, fac: 4, bent: 3.6, tmp: 3.4, debt: 3.5, tie: 3, trait: 3, looks: 2.5, ctx: 2, ab: 1.5 };
const keyOf = t => plain(t).replace(/「[^」]*」/g, '「」').replace(/\([^)]*\)/g, '').replace(/[0-9,]+/g, '#').replace(/\s+/g, ' ').trim();
const handOfC = c => { if (!c) return null; if (c._hand) return c._hand; const B = LIFE.BENT; if (!B) return null; const h = B.handOf(Object.assign({}, c, { _src: null })); return h === '모질게' && /숨통|목을 벤|죽인다|죽여|끝장/.test(String(c.t || '')) ? '죽임' : h; };
CHX.handOf = handOfC; CHX.tagOf = (t, c) => tagOf(t, c);
// 사건 틀의 바탕 길은 꼬리표 표(data/handtags.js, tools/generators/hand_tags.js가 만들고 글을 읽어 매긴 것)를 먼저 본다. 선택지 글의 {who}는 채워져 오니 틀 글과 견줄 때 비워 둔다
const tagOf = (t, c) => { const T = G_.HAND_TAGS; if (!T || !t || !t.ch) return null; let k = t.ch.indexOf(c); if (k < 0) { const ct = String(c.t || ''); k = t.ch.findIndex(x => { const xt = String(x.t || ''); if (xt === ct) return true; if (!/\{who\}/.test(xt)) return false; const [a, b] = xt.split('{who}'); return ct.startsWith(a) && ct.endsWith(b.split('{who}')[0] === b ? b : ''); }); } if (k < 0) return null; return (G_.HAND_FIX && G_.HAND_FIX[`${t.id}#${k}`]) || T[`${t.id}#${k}`] || null; };
const G_ = typeof window !== 'undefined' ? window : globalThis;
const BENT_PRI = c => c._bent ? 0 : !c._src ? 1 : c._src === 'tmp' || c._src === 'fac' ? 2 : 3;
// 성정이 막는 손. b: 성정 값(engine/events/bent.js, 0~100), so: 판세(engine/events/standoff.js)
function gateBlock(P, so) {
  const b = LIFE.BENT ? LIFE.BENT.of(P) : {}, out = new Set();
  // 34단계: 성정 특성은 깊이(하·중·상·극)만큼 손을 막는다. 하는 크게 몰릴 때만, 극은 웬만하면 늘. 없으면 0, 등급 없는 것은 중으로 본다
  const lvT = (...ns) => { let v = 0; for (const n of ns) { const t = (P.traits || []).find(x => x.n === n); if (t) v = Math.max(v, LIFE.TG ? LIFE.TG.lv(P, t) || 2 : 2); } return v; };
  const eyes = so ? so.eyes : 1, gap = so ? so.gap : null;
  // 불같은 사람은 보는 눈 앞에서 물러서지 못한다: 하 셋 이상 · 중 둘 · 상 이상 한 사람만 봐도
  const hot = lvT('불같음'); if ((b.hot >= 60 && eyes >= 2) || (hot && eyes >= [0, 3, 2, 1, 1][hot])) out.add('물러남');
  // 겁 많은 사람은 강한 상대에게 칼을 들지 못한다: 하 두 칸 위 · 중 한 칸 위 · 상 이상은 비슷한 상대에게도
  const tim = lvT('겁', '새가슴'); if (gap != null && ((b.timid >= 60 && gap <= -1) || (tim && gap <= [0, -2, -1, 0, 0][tim]))) { out.add('칼'); out.add('모질게'); out.add('죽임'); }
  // 오만한 사람은 아랫사람에게 윗선을 찾지 않는다: 하 두 칸 아래 · 중 한 칸 아래 · 상 이상은 비슷한 사람에게도
  const pr = lvT('오만'); if (gap != null && ((b.proud >= 60 && gap >= 1) || (pr && gap >= [0, 2, 1, 0, 0][pr]))) out.add('윗선');
  // 냉정한 사람은 앞뒤 없이 받아들이지 않는다: 하 큰 판 · 중 걸린 게 있으면 · 극은 작은 일에도
  const co = lvT('냉정'); if (so && ((b.cold >= 70 && so.stake >= 3) || (co && so.stake >= [0, 4, 3, 2, 1][co]))) out.add('받아들임');
  return out;
}
CHX.gateBlock = gateBlock;
CHX.pick = function (P, t, chs, baseN, npc, body, base0) {
  P._exLabels = null;
  const seen = P._exSeen || (P._exSeen = {}), now = P._exTick = (P._exTick || 0) + 1;
  const tier = c => LIFE.PL ? LIFE.PL.tierOf(c) : 4;
  const score = c => {
    let s = (SRC_W[c._src] || 2) + (5 - tier(c)) * 1.6;
    if (c.ab === '기세' || c.ab === '이름') s += 1.2;
    if (c.ab === '경공') s -= 0.4;
    const h = (seen[keyOf(c.t)] || []).filter(x => now - x <= 12).length;
    return s - 1.3 * h + P.R() * 0.8;
  };
  // 처지가 연 길은 이 장면의 글에서 말이 되는 것만 남긴다(2026-12-24 docs/design/story/scene-craft.md): 글에 없는 사람을 가리키는 길, 맞설 상대가 없는데 맞서는 길, 이미 선 길과 뜻이 같은 길은 뺀다
  if (body != null && base0) {
    const FIGHTW = /맞선|맞서|싸[우운]|칼을 뽑|벤다|덤빈|덤벼|친다$|겨룬|겨루|꺾|주먹|막아선|받아친|쳐든|쓰러뜨/, all0 = `${plain(body)} ${base0.map(c => c.t).join(' ')}`, names = (P.bonds || []).filter(b => b && b.name && b !== npc && !all0.includes(b.name)).map(b => b.name);
    for (let i = 0; i < base0.length; i++) if (chs[i] !== base0[i] && chs[i]._bent && !FIGHTW.test(base0[i].t)) chs[i] = base0[i]; // 「남편을 찾으러 간다」를 「떨리는 손을 감추고 맞선다」로 바꿔 그리던 것
    const mine = /졸개|수하|식구|가족|아이|마을|동료|사제|사매|제자|단원|형제|노인|행렬|일행|백성|여인/.test(plain(body));
    for (let i = chs.length - 1; i >= 0; i--) { const c = chs[i]; if (c._bent && !mine && /등 뒤의 사람들|내 사람은/.test(c.t)) { if (i < base0.length && chs[i] !== base0[i]) chs[i] = base0[i]; else if (i >= base0.length) chs.splice(i, 1); } } // 지킬 사람이 장면에 없는데 등 뒤를 물리던 것
    for (let i = chs.length - 1; i >= base0.length; i--) { const c = chs[i], tx = plain(c.t);
      if (names.some(n => tx.includes(n)) || (c._bent && FIGHTW.test(tx) && !base0.some(b => FIGHTW.test(b.t))) || (LIFE.RPT && chs.slice(0, i).some(b => b._src !== c._src && LIFE.RPT.same(b.t, c.t) && !c._bent))) chs.splice(i, 1); }
  }
  const so = LIFE.SO ? LIFE.SO.read(P, { who: npc, text: t.s || '', ask: t.n || '' }) : null;
  const block = gateBlock(P, so);
  const all = chs.map((c, i) => ({ c, i, h: i < baseN ? tagOf(t, c) || handOfC(c) : handOfC(c), base: i < baseN, sc: i < baseN ? 99 : score(c) }));
  let pool = all.filter(x => !x.h || !block.has(x.h));
  if (!pool.some(x => x.base)) pool = all; // 다 막히면 막지 않는다
  // 손마다 하나
  const byH = new Map(), free = [];
  for (const x of pool) { if (!x.h) { free.push(x); continue; } const y = byH.get(x.h); if (!y || BENT_PRI(x.c) < BENT_PRI(y.c) || (BENT_PRI(x.c) === BENT_PRI(y.c) && x.sc > y.sc && !x.base)) byH.set(x.h, x); }
  const kept = free.concat([...byH.values()]);
  const baseH = new Set(pool.filter(x => x.base && x.h).map(x => x.h)); // 바탕 길이 있던 손의 승자는 바탕 자리를 잇는다(내 식으로 다시 그린 길)
  const baseK = kept.filter(x => x.base || (x.h && baseH.has(x.h))).sort((a, b) => a.i - b.i);
  const exK = kept.filter(x => !baseK.includes(x)).sort((a, b) => b.sc - a.sc).filter((x, i) => i === 0 || x.sc > -1.5).slice(0, baseK.length >= 3 ? 1 : 2);
  // 바탕 길이 하나도 안 남으면(성향 길이 모두 대신했으면) 그대로 둔다. 한 길만 남으면 고를 것이 없으니 원래대로
  if (baseK.length + exK.length < 2) { chs.splice(baseN, chs.length - baseN, ...chs.slice(baseN).sort((a, b) => score(b) - score(a)).slice(0, 2)); return; }
  const keep = baseK.concat(exK);
  chs.splice(0, chs.length, ...keep.map(x => x.c));
  for (const x of exK) { const k = keyOf(x.c.t); (seen[k] = (seen[k] || []).filter(v => now - v <= 12)).push(now); }
  P._gate = { y: P.year, drop: all.length - keep.length, block: [...block] };
  const lead = exK.map(x => x.c).find(c => c._src === 'fac') || exK.map(x => x.c).find(c => c._src === 'tmp');
  P._exLabels = { tick: now, set: new Set(exK.map(x => plain(x.c.t))), lead: lead ? plain(lead.t) : null };
};
const VIOLENT_H = new Set(['칼', '모질게', '죽임']);

// ---------- 1. 넷까지: 묶고 한 단 더 들어간다 ----------
const EXIT = /^(지나친다|물러난다|물러선다|나간다|하던 대로 지낸다|그대로 있는다|그대로 둔다|응하지 않는다|올해는 혼자 지낸다|사양한다|거절한다|피한다|자리를 피한다|남의 일이다|그만둔다|손을 떼고 돌아선다|모른 척한다|내버려 둔다)/;
const FIGHT_STYLE = /^(단기결전으로|힘을 아끼며 장기전|수하를 불러 함께 친다|먼저 친다$|먼저 피하며 수를 읽는다)/;
const GOODS_ASK = /^(장터|약방|대장간|헌책방|큰 가게|골동품점|흑점|가게)$/;
const short = (s, n) => (s.length > n ? s.slice(0, n - 1) + '…' : s);
const preview = items => short(items.map(x => x.g ? x.label : x.label.replace(/\s*\(.*\)$/, '')).join(' · '), 46);

// 원래 선택지를 묶음 나무로
function tree(P, q) {
  const items = q.options.map((o, i) => ({ i, label: lab(o), o }));
  const exSet = P._exLabels && P._exLabels.set;
  const exit = items.filter(x => EXIT.test(x.label));
  const exitOne = exit.length ? exit[exit.length - 1] : null;
  if (LIFE.RPT && !LIFE.RPT.LISTY(q)) return LIFE.RPT.four(P, q, items, l => EXIT.test(l)); // 사건: 넷만
  let rest = items.filter(x => x !== exitOne);
  const groups = [];
  const take = (pred, label, h) => { const m = rest.filter(pred); if (m.length >= 2) { rest = rest.filter(x => !m.includes(x)); groups.push({ g: 1, label, hint: h || preview(m), kids: m }); } };
  if (GOODS_ASK.test(plain(q.ask))) {
    // 가게: 물건은 물건끼리, 훔치기는 따로
    const goods = rest.filter(x => !/훔친다/.test(x.label)), steal = rest.filter(x => /훔친다/.test(x.label));
    if (goods.length + steal.length > 3) { const more = goods.slice(2).concat(steal); rest = rest.filter(x => !more.includes(x)); groups.push({ g: 1, label: '다른 물건을 둘러본다', hint: preview(more), kids: more }); }
  } else if (/^앞으로 몇 해$/.test(plain(q.ask)) && Array.isArray(q.groups)) {
    // 처지별 갈래(2026-12-21 사용자): 사문의 거취 · 세력 · 무공 · 강호 주유 · 생업과 식구. 길마다 engine/life.js planGroup이 붙인 갈래로 묶는다
    const hw = LIFE.PP ? LIFE.PP.house(P) : '사문', fn = P.force ? P.force.name : P.member && LIFE._in ? (LIFE._in.facDef(P.member.fid) || {}).n : null;
    const GL = { house: `${hw}에서의 거취를 정한다`, force: `${fn ? `${LIFE.josa(fn, '을를')} ` : '세력을 '}이끈다`, arts: '무공을 닦는다', roam: '강호를 주유한다', home: '생업과 식구 곁에서 지낸다' };
    for (const k of ['house', 'force', 'arts', 'roam', 'home']) take(x => q.groups[x.i] === k, GL[k]);
    var keepGroups = true; // 갈래 이름과 첫 길이 나란히 서면(「무공을 단련한다 / 무공을 닦는다 …」) 같은 말이 겹쳐 보인다. 묶음은 묶음대로 둔다
  } else if (/^앞으로 몇 해$/.test(plain(q.ask))) {
    // 한 해의 큰 줄기: 무공·강호·생업과 식구, 셋으로 묶는다
    take(x => /무공|폐관|진산제자|수련/.test(x.label), '무공을 닦는다');
    take(x => /강호|떠돈다|남의 일|협행|유람/.test(x.label) && !/연을 끊고/.test(x.label), '강호로 나선다');
    take(x => /생업|살림|식구|벗 곁|연을 끊고|요양|쉰다/.test(x.label), '생업과 식구 곁에서 지낸다');
  } else {
    // 싸움: 어떻게 끌지(단기·장기·수하)는 한 묶음
    take(x => FIGHT_STYLE.test(x.label) && !/^먼저 피하며/.test(x.label), '싸움을 어떻게 끌지 정한다');
    // 처지가 여는 길
    const lead = q._lead || (P._exLabels && P._exLabels.lead); // 속내 층의 나다운 길도 첫 장 셋째 자리에(engine/events/motive.js)
    if (exSet) take(x => exSet.has(x.label) && x.label !== lead, '다른 수를 쓴다');
    // 소속·성정의 길은 원래 길 둘 다음 자리에 둔다. 넘치는 원래 길은 「다른 길을 생각해 본다」로 들어간다
    const li = lead ? rest.findIndex(x => x.label === lead) : -1;
    if (li > 2) { const [x] = rest.splice(li, 1); rest.splice(2, 0, x); }
  }
  let top = rest.concat(groups);
  // 자리가 남으면 묶음의 첫 길을 밖으로 꺼낸다(가장 관련 있는 처지의 길이 한눈에 보이게)
  for (const g of groups) {
    if (typeof keepGroups !== 'undefined' && keepGroups) break;
    if (top.length + (exitOne ? 1 : 0) >= MAX) break;
    if (g.kids.length >= 2) { const f = g.kids.shift(); top.splice(top.indexOf(g), 0, f); if (g.kids.length === 1) top[top.indexOf(g)] = g.kids[0]; else g.hint = preview(g.kids); }
  }
  return pack(top, exitOne, MAX);
}
// 한 장에 n개까지. 넘치면 뒤쪽을 「다른 길을 생각해 본다」로 넣는다
function pack(items, exitOne, n, more) {
  const room = n - (exitOne ? 1 : 0);
  let page = items;
  if (items.length > room) {
    const head = items.slice(0, room - 1);
    let tail = items.slice(room - 1);
    // 넘친 길과 묶음이 함께 들어가면, 셋 안에 들어갈 때는 묶음을 풀어 한 단에서 끝낸다
    for (const g of tail.filter(x => x.g)) { const flat = tail.flatMap(x => x === g ? g.kids : [x]); if (flat.length <= n - 1) tail = flat; }
    const sub = tail.length === 1 ? tail[0] : { g: 1, label: more || '다른 길을 생각해 본다', hint: preview(tail), kids: tail };
    page = head.concat([sub]);
  }
  return exitOne ? page.concat([exitOne]) : page;
}
function subPage(g) {
  // 들어간 곳에는 되돌아가기가 한 자리를 먹는다
  const kids = g.kids.length > MAX - 1 ? pack(g.kids, null, MAX - 1, /물건/.test(g.label) ? '더 둘러본다' : /싸움/.test(g.label) ? '다른 싸움법' : '그 밖의 길') : g.kids;
  return kids;
}
const BACK = { back: 1, label: '← 앞의 선택지로 되돌아간다' };
// 묶음에 들어가도 무엇을 두고 고르는지 남긴다: 본문 끝 문장과 단서 줄(sense)을 묶음 이름 앞에 둔다(원장 L-A463)
function subHead(q) {
  const t = String(q.text || ''), sense = (t.match(/<div class="sense">[\s\S]*?<\/div>/) || [''])[0];
  const body = plain(t.replace(/<div class="sense">[\s\S]*$/, '')).trim(), ss = body.match(/[^.?!"]+[.?!](?:"|$)?|"[^"]+"/g) || [], last = (ss[ss.length - 1] || '').trim();
  return (last && last.length <= 120 ? last + ' ' : '') + sense;
}
const asOpt = x => x.back ? [x.label, ''] : x.g ? [x.label + ' …', x.hint || ''] : x.o;

// 고른 수가 이어 부르는 물음(생사결·난전·이어지는 장면)도 한 화면에 넷까지
function* capped(P, g) {
  let r = g.next();
  while (!r.done) { const v = r.value; r = g.next(!LIFE.AUTO.delegated(P) && v && v.ask && !v.input && Array.isArray(v.options) && v.options.length > (v.pool || MAX) ? yield* menu(P, v) : yield v); }
  return r.value;
}
function* menu(P, q) {
  const root = tree(P, q);
  const stack = [{ items: root, g: null }];
  let steps = 0;
  for (;;) {
    const top = stack[stack.length - 1];
    const items = stack.length > 1 ? top.items.concat([BACK]) : top.items; // 오래 오가도 하위 묶음에서 「되돌아간다」를 빼지 않는다(원장 L-A450)
    if (steps > 120) { const leaf = root.find(x => !x.g && !x.back); if (leaf) return leaf.i; } // 무작위로 누르는 시험 도구가 끝없이 오갈 때만 멈춘다
    const v = stack.length === 1 ? Object.assign({}, q, { options: items.map(asOpt), _menu: 1 })
      : Object.assign({}, q, { text: subHead(q) + `<span class="submenu">${top.g.label}.</span>`, options: items.map(asOpt), lead: undefined, sub: true, _menu: 1, keepTalk: true });
    if (stack.length === 1 && LIFE._forcePick) { const f = LIFE._forcePick(P, q); if (f != null) return f; } // 재현 도구(tools/qa/rp_review.js)가 이 사건의 한 길을 골라 다시 굴려 볼 때만
    const a = yield v; steps++;
    const x = Number.isInteger(a) ? items[a] : null;
    if (!x && stack.length > 1) { stack.pop(); continue; } // 하위 단에서 답이 없으면 앞으로 되돌아간다
    if (!x) return a; // 글을 적는 물음 등
    if (x.back) { stack.pop(); continue; }
    if (x.g) { stack.push({ items: subPage(x), g: x }); continue; }
    return x.i;
  }
}

// ---------- 덧붙는 한마디: 「누가 말했다. "한 줄"」 대신 그 사람이 바로 말한다 ----------
// 몸짓이 없으면 말만 남기고 누가 말했는지는 숨은 표시(say-by)로 대화창에 넘긴다. 몸짓이 있으면 글 그대로 둔다(「(나를 보자마자) "8년 만인가."」 같은 괄호 지문은 쓰지 않는다. 2026-12-24)
// 장면 글이 이미 긴 사건(420자 넘게)에는 덧붙이지 않는다: 길이만 늘린다
LIFE.asCue = function (P, n, line, ctxText) {
  const s = String(line || '').trim();
  if (!s || !n || !n.name) return line;
  if (plain(ctxText).replace(/<div class="sense">[\s\S]*$/, '').length > 420) return '';
  if (!s.startsWith(n.name)) return /^["“]/.test(s) ? `<i class="say-by" data-by="${n.name.replace(/"/g, '')}"></i>${s}` : line; // 말만 온 한마디는 앞 문장의 다른 사람(기둥에 묶은 훈장)이 한 말로 읽힌다
  const rest = s.slice(n.name.length).replace(/^(이|가|께서)\s+/, '');
  const m = rest.match(/^(.*?)\s*(말했다|입을 열었다|입을 뗐다|말을 꺼냈다|물었다|웃었다|외쳤다|소리쳤다|속삭였다|중얼거렸다|덧붙였다|귓속말했다)\.\s*((?:["“][^"”]+["”]\s*)+)$/s);
  if (!m) return line;
  if (m[1].trim()) return line;
  if (m[2] !== '말했다') return line; // 물었다·웃었다·속삭였다는 말투를 알려 준다
  const by = n.name.replace(/"/g, '');
  return `<i class="say-by" data-by="${by}"></i>${m[3].trim()}`;
};

// ---------- 4. 처지가 판정과 결과를 바꾼다 ----------
// 같은 선택도 사람마다 다르게 풀린다: 명성은 말을 쉽게 하고, 악명은 정파 사람의 경계를 사고, 고운 얼굴은 이성의 눈을 끌고, 경지 차는 위압이 된다.
// 사건 틀의 판정에만(runTpl이 그달의 상대를 P._ckNpc에 적는다). 판을 뒤집었을 때만 기록에 까닭 한 줄(life.js check)
CHX.ckMod = function (P, stat, label) {
  const bo = P._chxBoost; if (bo && stat) { P._chxBoost = null; P._chxFail = bo.fail || null; const r = CHX.ckMod0(P, stat, label) || { v: 0, up: '', down: '' }; return { v: r.v + bo.v, up: bo.up || r.up, down: r.down || '처지가 발목을 잡았다.' }; }
  P._chxFail = null;
  return CHX.ckMod0(P, stat, label);
};
CHX.ckMod0 = function (P, stat, label) {
  const k = P._ckNpc; if (!k || k.y !== P.year || k.m !== P.month || !stat) return null;
  const I = LIFE._in, n = k.n, fs = I.stageOf(P.fame), is = I.stageOf(P.infamy);
  const parts = [];
  if (/^(언변|성품|풍모)$/.test(stat)) {
    if (fs >= 1) parts.push([3 * Math.min(4, fs), '상대는 내 이름을 들어 아는 눈치였다. 말이 한결 쉽게 먹혔다.', '']);
    if (is >= 1 && n && !['사', '마'].includes(n.t)) parts.push([-3 * Math.min(4, is), '', '내 악명을 들은 상대가 처음부터 경계했다. 말이 먹히지 않았다.']);
    const lk = (P.apt || {}).풍모 || 50;
    if (stat !== '풍모' && n && n.sex && n.sex !== P.sex && (n.age == null || n.age >= 15) && P.age >= 15) {
      if (lk >= 70) parts.push([Math.round((lk - 60) / 5), '상대의 눈길이 자꾸 내 얼굴에 머물렀다. 그 덕을 보았다.', '']);
      else if (lk <= 25) parts.push([-3, '', '상대는 내 얼굴을 보고 처음부터 시큰둥했다.']);
    }
  }
  if (stat === '위압') {
    const gap = P.realm - ((n && n.realm) || 0);
    if (gap) parts.push([Math.max(-15, Math.min(15, gap * 5)), '경지의 차이가 기세로 드러났다. 상대가 먼저 눈을 피했다.', '상대는 내 기세에 눌리지 않았다. 나보다 깊은 사람이다.']);
    if (is >= 1) parts.push([3 * Math.min(4, is), '내 악명을 아는 상대의 손끝이 떨렸다.', '']);
  }
  if (/^(수읽기|지략)$/.test(stat) && n && n.bond >= 40) parts.push([4, '오래 안 사이라 상대의 속이 훤히 보였다.', '']);
  if (!parts.length) return null;
  const v = parts.reduce((a, x) => a + x[0], 0);
  const top = parts.slice().sort((a, b) => Math.abs(b[0]) - Math.abs(a[0]));
  return { v, up: (top.find(x => x[0] > 0 && x[1]) || [0, '처지가 나를 도왔다.'])[1], down: (top.find(x => x[0] < 0 && x[2]) || [0, '처지가 발목을 잡았다.'])[2] };
};
// 판정 없이 얻는 돈·이름(공짜 이득)도 사람에 따라 크기가 다르다: 돈은 이름값과 셈(수읽기), 이름은 풍모와 이미 난 이름이 키운다
CHX.vary = function (P, t, c, npc) {
  if (c.c && c.c !== '없음') return null;
  const ok = [].concat(c.ok || []); if (!ok.length) return null;
  const I = LIFE._in, fs = I.stageOf(P.fame), lk = (P.apt || {}).풍모 || 50;
  const sk = I.baseOf ? I.baseOf(P, '수읽기') : 100;
  const clamp = x => Math.max(0.6, Math.min(1.5, x));
  const fw = clamp(0.8 + 0.08 * fs + (sk - 100) / 300 + P.R() * 0.2), ff = clamp(0.8 + (lk - 50) / 160 + 0.05 * fs + P.R() * 0.2);
  let note = '', hit = false;
  const out = ok.map(e => {
    const m = /^(wealth|fame)\+(\d+(?:\.\d+)?)$/.exec(String(e)); if (!m) return e;
    const v = +m[2]; if ((m[1] === 'wealth' && v < 20) || (m[1] === 'fame' && v < 50)) return e;
    const f = m[1] === 'wealth' ? fw : ff; hit = true;
    if (m[1] === 'wealth' && !note) note = f >= 1.2 ? (fs >= 2 ? '이름값이 있어 값을 더 쳐 받았다.' : '셈이 밝아 한 푼도 허투루 놓치지 않았다.') : f <= 0.8 ? '셈에 어두워 받을 몫을 다 받지 못했다.' : '';
    if (m[1] === 'fame' && !note) note = f >= 1.2 ? '한 번 본 얼굴을 사람들이 잊지 못했다. 소문이 빨리 돌았다.' : f <= 0.8 ? '사람들은 일은 기억해도 내 얼굴은 금세 잊었다.' : '';
    return `${m[1]}+${Math.max(1, Math.round(v * f))}`;
  });
  if (!hit) return null;
  const r = c.r && typeof c.r === 'object' ? Object.assign({}, c.r) : c.r;
  if (note && r && typeof r === 'object' && typeof r.ok === 'string') { r.ok = r.ok + ' ' + note; note = ''; }
  if (note) LIFE._in.say(P, note, 'muted', P.month);
  return Object.assign({}, c, { ok: out, r });
};

// ---------- 3. 익숙한 일은 하던 대로 ----------
// 같은 제목·같은 선택지의 물음에서 같은 쪽을 세 번 내리 골랐으면 그다음부터는 묻지 않는다(기록에 한 줄). 싸움·큰일·메뉴 물음은 늘 묻는다
const NEVER_AUTO = /^(이번 달 할 일|앞으로 몇 해|올해 찾아갈 사람|싸움|결단|난전|결전|방어전|척후|마지막 한 수|가게|장터|약방|대장간|헌책방|큰 가게|골동품점|흑점|맡은 일을 바꾼다|성인식|진 앞의 겨룸)/;
function habitKey(q) { return plain(q.ask) + '|' + q.options.map(lab).map(keyOf).join('/'); }
function habitTry(P, q) {
  if (q.major || q.stake === '!' || q.input || NEVER_AUTO.test(plain(q.ask))) return null;
  if (q.options.some(o => /싸운다|맞선다|칼을 뽑|벤다|죽인다/.test(lab(o)))) return null;
  const H = P._habit || (P._habit = {}), k = habitKey(q), h = H[k];
  if (h && /숨통|죽인다|벤다|목을|끝장/.test(h.pick)) return null; // 목숨을 거두는 일은 버릇으로 하지 않는다
  if (!h || h.run < 3) return null;
  const i = q.options.findIndex(o => keyOf(lab(o)) === h.pick);
  return i >= 0 ? i : null;
}
function habitNote(P, q, a) {
  if (!Number.isInteger(a) || !q.options[a]) return;
  const H = P._habit || (P._habit = {}), k = habitKey(q), p = keyOf(lab(q.options[a]));
  const h = H[k] || (H[k] = { pick: p, run: 0 });
  if (h.pick === p) h.run++; else { h.pick = p; h.run = 1; }
  const ks = Object.keys(H); if (ks.length > 400) delete H[ks[0]];
}
CHX.habitTry = habitTry;

// ---------- 힌트를 문장으로: (가능성의 짐작) 행동. (결과의 짐작) ----------
// foresee.js는 가능성과 결과 사이에 SEP를 넣는다. 다른 데서 온 힌트는 첫 문장이 가능성 말이면 앞으로 뺀다.
// 앞말은 이음꼴로 바꾼다: 어둡거나 흐린 짐작은 「~지만」, 밝은 짐작은 「~니」. 어느 쪽이든 내 눈에 비친 짐작일 뿐이다.
const SEP = '␞';
const ODDS = /(될|풀릴|해낼|반반|쉽지 않|버거|힘에 부|무리|어림|이길|꺾을|한 수 위|팽팽|끝나지 않|밀릴|고전|질 것|당해 내기|손도 못|상대가 아니|손속|기도가|빈틈이 보|만만치|호각|상대가 못|상대할 사람|격이 다르|가늠|기척|짐작|감이 오|안개|모르겠|알 수 없|기운이|바람이 순|운이 등|길흉|흉한|하늘이 막|어렵|쉬울|세 보|무섭|아플|맞을|방심|천기|승산)/;
const COND = /^(이기면|꺾으면|이겨 내면|지면|밀리면|잘되면|일이 풀리면|뜻대로 되면|잘못되면|일이 꼬이면|틀어지면|게다가|덤으로)/;
const DARK = /(어렵|어려|쉽지 않|버거|힘에 부|무리|어림|안 될|밀릴|고전|질 |질 것|당해 내기|손도 못|상대가 못|상대할 사람이|격이 다르|기도가 깊|만만치|호각|팽팽|반반|모르|모를|알 수 없|감이|짐작이|안개|가늠|읽히지|흉|거스|막아|방심|묘하|무섭|세 보|아플|맞을|않을|않는|끝나지|섞여|갈리|복잡|흐려|지도)/;
const IRR = { 기운: '기울', 떠민: '떠밀', 연: '열', 운: '울' };
const jong = c => { const x = c.charCodeAt(0) - 0xac00; return x >= 0 && x < 11172 ? x % 28 : -1; };
const dropJ = (c, j) => String.fromCharCode(c.charCodeAt(0) - j);
function conn(s, dark) {
  s = s.trim().replace(/[.。]+$/, '');
  if (/지도\?$/.test(s)) return s.replace(/지도\?$/, '지도 모르지만');
  if (!s || /[?!…"」]$/.test(s)) return null;
  if (/몰라$/.test(s)) return s.replace(/몰라$/, '모르지만');
  if (!/다$/.test(s)) return null;
  let st = s.slice(0, -1);
  // 지금꼴 「~는다」「~ㄴ다」는 줄기로 되돌린다(않는다→않, 보인다→보이, 기운다→기울)
  if (/[가-힣]는$/.test(st) && st.length > 1) st = st.slice(0, -1);
  else if (jong(st.slice(-1)) === 4) { const w = (st.match(/([가-힣]+)$/) || ['', ''])[1]; st = st.slice(0, st.length - w.length) + (IRR[w] || w.slice(0, -1) + dropJ(w.slice(-1), 4)); }
  if (dark) return st + '지만';
  const j = jong(st.slice(-1));
  if (j === 0) return st + '니';
  if (j === 8) return st.slice(0, -1) + dropJ(st.slice(-1), 8) + '니';
  return st + '으니';
}
function shapeHint(h) {
  h = String(h == null ? '' : h).trim(); if (!h) return '';
  let pre, post;
  if (h.includes(SEP)) [pre, post] = h.split(SEP);
  else {
    const ss = h.split(/(?<=[.!?])\s+/), f = ss[0].replace(/<[^>]+>/g, '');
    if (ODDS.test(f) && !COND.test(f) && f.length <= 40) { pre = ss[0]; post = ss.slice(1).join(' '); } else { pre = ''; post = h; }
  }
  pre = (pre || '').trim().replace(/[.。]\s*$/, ''); post = (post || '').trim().replace(/[.。]\s*$/, '');
  if (pre) {
    const ps = pre.split(/(?<=[.!?])\s+/), last = ps.pop(), c = conn(last, DARK.test(last));
    if (c) pre = ps.concat(c).join(' ');
    else if (!post) { post = pre; pre = ''; } // 이을 수 없는 말은 뒤에 그대로 둔다
    else pre = ps.concat(last).join(' ');
  }
  return pre || post ? pre + SEP + post : '';
}
CHX.SEP = SEP; CHX.shapeHint = shapeHint; CHX.conn = conn;
function shapeQ(q) {
  if (!q.options.some(o => Array.isArray(o) && o[1])) return q;
  return Object.assign({}, q, { options: q.options.map(o => Array.isArray(o) && o[1] ? [o[0], shapeHint(o[1])].concat(o.slice(2)) : o) });
}

CHX.tree = tree;

// ---------- 본문 다듬기(2026-12-09 플레이 점검) ----------
// 「섰다.내가」처럼 붙은 문장을 띄우고, 「노인 하나가 혀를 찼다. 노인이 말했다. "…"」의 둘째 말머리를 지운다(말하는 사람이 바로 앞 문장의 주어)
// 거의 같은 대사가 한 글에 두 번(틀 본문의 대사 + 장면 대본의 늘린 대사): 앞 자리에 긴 쪽을 두고 뒤의 것은 그 말머리째 지운다(2026-12-09 QA)
const SPEECH_LEAD = /(?:말했다|외쳤다|소리쳤다|목소리를 높였다|목소리를 낮췄다|중얼거렸다|입을 열었다|덧붙였다|속삭였다|물었다)\.$/;
function bigr(s) { const x = s.replace(/[^가-힣]/g, ''), b = new Set(); for (let k = 0; k < x.length - 1; k++) b.add(x.slice(k, k + 2)); return b; }
function nearSame(a, b) { const A = bigr(a), B = bigr(b); if (A.size < 6 || B.size < 6) return false; let c = 0; for (const x of A) if (B.has(x)) c++; const r = c / Math.min(A.size, B.size), pa = a.replace(/[^가-힣]/g, ''), pb = b.replace(/[^가-힣]/g, ''); return r >= 0.6 || (r >= 0.3 && pa.length >= 12 && pb.length >= 12 && pa.slice(0, 3) === pb.slice(0, 3)); }
function dedupQuotes(t) {
  const Q = [...t.matchAll(/"⁠?([^"]{6,})"/g)]; if (Q.length < 2) return t;
  for (let j = Q.length - 1; j > 0; j--) for (let k = 0; k < j; k++) {
    const a = Q[k], b = Q[j]; if (!nearSame(a[1], b[1])) continue;
    // 뒤 대사의 바로 앞 문장이 말머리면 함께 지운다
    const before = t.slice(0, b.index), m = before.match(/(?:^|[.?!"] )([^.?!"]{1,40}다\.) ?$/);
    let s0 = b.index; if (m && SPEECH_LEAD.test(m[1])) s0 = b.index - m[0].length + (m[0].length - m[0].trimStart().length) + (/^[.?!"]/.test(m[0]) ? 2 : 0);
    const keep = b[1].length > a[1].length ? b[0] : a[0];
    let out = t.slice(0, s0).replace(/ +$/, '') + ' ' + t.slice(b.index + b[0].length).replace(/^ +/, '');
    out = out.slice(0, a.index) + keep + out.slice(a.index + a[0].length);
    return dedupQuotes(out.replace(/  +/g, ' ').trim());
  }
  return t;
}
// 「나를 보는 눈이 곱지 않다. 기척이 묘한 천마신교의 당주」: 겉본 솜씨가 문장이 되지 못한 채 글 끝에 매달리면 눈에 들어온 것을 적은 문장으로 바꾼다
function seeFor(P, q) {
  const w = q.who, X = LIFE._in; if (!w || !w.role || !X || !X.perceive) return q.text;
  const p = X.perceive(P, w); if (!p || !p.txt || !p.see) return q.text;
  const at = q.text.indexOf(p.txt); if (at < 1 || !/[.!?"]\s*$/.test(q.text.slice(0, at)) || !/^\s*(\.|<|$)/.test(q.text.slice(at + p.txt.length))) return q.text;
  return q.text.slice(0, at) + p.see + q.text.slice(at + p.txt.length).replace(/^\s*\./, '');
}
// 닫는 따옴표 뒤 띄어쓰기(원장 L-A188): 「"가자."그가」「다."가자."」처럼 문장이 끝난 따옴표와 다음 문장이 붙으면 한 칸 띄운다.
// 따옴표 수가 짝이 맞을 때만 여닫음을 센다. 「"…"라고·하고·하며」처럼 따옴표에 붙는 말은 그대로 둔다
function quoteGap(t) {
  if (/<[^>]*"/.test(t)) return t; // 태그 속성 따옴표가 있으면 여닫음을 셀 수 없다
  const n = (t.match(/"/g) || []).length; if (n % 2) return t;
  let out = '', k = 0;
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (c !== '"') { out += c; continue; }
    const open = k % 2 === 0; k++;
    if (open) { if (i > 0 && /[.?!…]/.test(t[i - 1])) out += ' '; out += c; continue; }
    out += c;
    if (/[.?!…]/.test(t[i - 1] || '') && /[가-힣]/.test(t[i + 1] || '') && !/^(라|하|고|며|는|란|이라|이란|면서|도)/.test(t.slice(i + 1))) out += ' ';
  }
  return out;
}
function tidyText(t, P) {
  if (typeof t !== 'string' || !t) return t; const own = LIFE.DRAW && LIFE.DRAW.own.some(x => t.includes(x)); // 대화로 쓴 장면은 앞사람 말을 따라 하는 것도 글이다. 비슷한 대사를 지우지 않는다
  t = t.replace(/다\.(?=[가-힣])/g, '다. ').replace(/([^ ])  +(?=[^ ])/g, '$1 ')
    .replace(/(([가-힣]+)(?: 하나| 한 명| 하나가)?(?:이|가) [^."<>]{2,40}?다\.) (?:\2|그|그녀)(?:이|가) (?:말했다|입을 열었다)\. (?=")/g, (all, pre, subj) => /^(내|나|우리)$/.test(subj) ? all : pre + ' ') // 「내가 고개를 끄덕였다. 그가 말했다. "…"」에서 말머리를 지우면 남의 말이 내 말이 된다
    // 「할머니가 고개를 저었다. 그녀가 말했다. "…"」: 앞 문장이 한 사람(나 아닌)의 몸짓이면 대명사 말머리를 지운다
    .replace(/((?:^|[.?!"] )([가-힣]{1,6})(?:이|가) [^."<>]{2,40}?(?:보았다|저었다|끄덕였다|웃었다|떴다|쳤다|돌렸다|숙였다|들었다|내밀었다|훔쳤다|섰다|앉았다|멈췄다|숨겼다)\.) (?:그|그녀|노인|영감|사내|여인|스님|노파|할멈)(?:이|가) (?:말했다|입을 열었다)\. (?=")/g, (all, pre, subj) => /^(내|나|우리|아이들|사람들|다들)$/.test(subj) || /들$/.test(subj) ? all : pre + ' ');
  // 「한 해 전 「X」, 그 뒤의 일이다. 6세 때 「X」 일로 얽혔던 Y이다.」: 같은 지난 일을 두 번 꺼내지 않는다
  t = t.replace(/(「([^」]{1,20})」[^."]{0,30}\.) \d+세 때 「\2」 일로 얽혔던 [^."]{1,30}\. /g, '$1 ');
  if (!own && t.indexOf('"') >= 0 && t.length < 4000) t = dedupQuotes(t);
  if (t.indexOf('"') >= 0) t = quoteGap(t);
  if (t.indexOf('」') >= 0) t = t.replace(/「([^「」]{1,20})」\1(?=(?:이|가|을|를|은|는|과|와|으로|로|이라|라|의)(?![가-힣]))/g, '「$1」'); // 「호조수」호조수를: 이름 뒤에 조사만 붙여야 할 자리에 이름째 붙은 꼴(원장 L-A002)
  if (t.indexOf('원님') >= 0) t = t.replace(/(?<![가-힣])원님/g, '현령'); // 「원님」은 조선 고을 수령을 부르는 말이다. 이 강호의 고을 수령은 현령이다(원장 L-A053). 둘 다 받침이 있어 조사는 그대로
  t = fixJosa(t, P);
  return t;
}
// 이름 뒤 괄호·낫표가 조사를 가리던 일(2026-12-09 143세 생 QA: 「천마합격」로, 비고(비급 관리)이, 갈화이(초절정)이, 하위 세력가, 합병를)
const hasBat = ch => { const c = ch.charCodeAt(0); return c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 !== 0; };
const isRieul = ch => { const c = ch.charCodeAt(0); return c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 === 8; };
const PAIR = { 이: ['이', '가'], 가: ['이', '가'], 을: ['을', '를'], 를: ['을', '를'], 은: ['은', '는'], 는: ['은', '는'], 과: ['과', '와'], 와: ['과', '와'] };
function fixJosa(t, P) {
  if (typeof t !== 'string') return t;
  for(const name of [...new Set((P?.bonds||[]).map(n=>n.name).concat(P?.name||[]))].filter(n=>typeof n==='string'&&n.length>=2).sort((a,b)=>b.length-a.length)){
    if(!t.includes(name))continue;
    const safe=name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
    t=t.replace(new RegExp('(?<![가-힣])'+safe+'(이|가|을|를|은|는|과|와)(?=[ \u00a0,.!?])','g'),(_,j)=>name+PAIR[j][hasBat(name.at(-1))?0:1]);
    // 이름 + 「였다/이었다」(2026-12-20 출신별 정독: 당소평였다)
    if(hasBat(name.at(-1)))t=t.replace(new RegExp('(?<![가-힣])'+safe+'였(다|고|으니|는데|지)','g'),name+'이었$1');
  }
  // 「X」라는·라고: 받침 있는 말 뒤엔 「이라」(정독: 「화비협」라는, 「쌍진」라고). 낱말 단위만 — 문장을 따온 「…다.」는 건드리지 않는다
  t = t.replace(/([가-힣])」(라는|라고|라며|라 불|란 )/g, (m, ch, j) => ch + '」' + (hasBat(ch) ? '이' : '') + j)
    // 받침 있는 단위·낱말 + 였다(정독: 한 냥였다, 백 냥 남짓였다)
    .replace(/(냥|문|푼|남짓|돈|값|몫|은혜|해|칼|길)였다/g, (m, w) => w + (hasBat(w.at(-1)) ? '이었다' : '였다'))
    .replace(/아니입니다/g, '아닙니다').replace(/하시십시오/g, '하십시오')
    .replace(/([?!])\.(?=[\s"」]|$)/g, '$1'); // 물음표 뒤에 마침표를 또 찍지 않는다(원장 L-A185 「?.」)

  return t
    // 이름(꼬리표) + 조사: 조사는 괄호 앞 글자를 따른다
    .replace(/([가-힣])(\([^()]{1,12}\))(이|가|을|를|은|는|과|와)(?=[ ,.])/g, (m, ch, par, j) => ch + par + PAIR[j][hasBat(ch) ? 0 : 1])
    // 「이름」 + 조사
    .replace(/([가-힣])」(이|가|을|를|은|는|과|와)(?=[ ,.])/g, (m, ch, j) => ch + '」' + PAIR[j][hasBat(ch) ? 0 : 1])
    .replace(/([가-힣])」(으로|로)(?=[ ,.])/g, (m, ch) => ch + '」' + (hasBat(ch) && !isRieul(ch) ? '으로' : '로'))
    .replace(/세력가 되었다/g, '세력이 되었다').replace(/합병를/g, '합병을');
}
CHX.fixJosa = fixJosa;
CHX.tidyText = tidyText;


// ---------- 판정만 있고 결과 글이 없는 선택의 결과 줄(2026-12-09 QA: 「일이 꼬였다」 한 줄로 끝나 무엇을 했는지 남지 않았다) ----------
// 고른 행동(현재형 「~ㄴ다/~는다」)을 과거·시도형으로 바꿔 「이웃까지 구하려 했지만 뜻대로 되지 않았다」처럼 쓴다. 바꿀 수 없으면 null
const HB = 0xAC00, syl = c => { const x = c.charCodeAt(0) - HB; return x >= 0 && x < 11172 ? { cho: Math.floor(x / 588), jung: Math.floor((x % 588) / 28), jong: x % 28 } : null; }, mk = (cho, jung, jong) => String.fromCharCode(HB + cho * 588 + jung * 28 + jong);
function verbStem(label) {
  if (!label || /["「」…?!(]/.test(label) || label.length > 24) return null;
  const m = label.match(/^(.*?)([가-힣]+)다\.?$/); if (!m) return null;
  let w = m[2];
  if (/는$/.test(w) && w.length >= 2) w = w.slice(0, -1); // 받는다 → 받
  else { const l = syl(w.slice(-1)); if (!l || l.jong !== 4) return null; w = w.slice(0, -1) + mk(l.cho, l.jung, 0); } // 구한다 → 구하
  if (!w || /(있|없|이|드|노)$/.test(w)) return null; // 든다(들다)·논다(놀다)는 ㄹ이 빠진 꼴이라 줄기를 못 찾는다
  // 한 글자 줄기의 ㄹ 탈락은 되살린다. 연다→열, 운다→울(원장 L-A289: 「연다」가 「여려 했지만」으로 깨졌다). 갈피를 못 잡는 꼴(산다·안다·신다·판다)은 쓰지 않는다
  const LD = { 여: '열', 우: '울', 미: '밀', 무: '물', 거: '걸', 떠: '떨', 부: '불', 비: '빌' };
  if (LD[w]) w = LD[w]; else if (/^(사|아|시|파)$/.test(w)) return null;
  else if (/다$/.test(w)) w = w.slice(0, -1) + '달'; // 매단다→매달
  return { head: m[1], st: w };
}
function pastOf(v) {
  const st = v.st, l = syl(st.slice(-1)); if (!l) return null; const pre = st.slice(0, -1);
  if (st.slice(-1) === '하') return pre + '했다';
  if (st.slice(-1) === '르' && pre) { const q = syl(pre.slice(-1)); if (!q || q.jong) return null; return pre.slice(0, -1) + mk(q.cho, q.jung, 8) + ([0, 8].includes(q.jung) ? '랐다' : '렀다'); } // 부르다 → 불렀다
  if (l.jong) { if ([7, 17, 19].includes(l.jong)) return null; return st + ([0, 8].includes(l.jung) ? '았다' : '었다'); } // ㄷ·ㅂ·ㅅ 불규칙은 건너뛴다
  const J = { 0: [0, 20], 4: [4, 20], 1: [1, 20], 5: [5, 20], 8: [9, 20], 13: [14, 20], 20: [6, 20], 18: [4, 20], 11: [10, 20] }[l.jung];
  if (!J) return null; return pre + mk(l.cho, J[0], J[1]) + '다';
}
function tryOf(v) { const l = syl(v.st.slice(-1)); if (!l || l.jong === 7) return null; return v.st + (!l.jong || l.jong === 8 ? '려' : '으려'); }
const OUT_TAIL = { 대성공: ['뜻밖에 크게 풀렸다.', '생각보다 훨씬 잘되었다.'], 성공: ['잘 풀렸다.', '마음먹은 대로 되었다.', '그럭저럭 해냈다.'], 실패: ['뜻대로 되지 않았다.', '일이 꼬였다.', '손에 쥔 것 없이 돌아섰다.'], 대실패: ['일이 크게 틀어졌다.', '하는 일마다 어긋났다.'] };
CHX.outLine = function (P, stage, label) {
  const v = verbStem(label), T = OUT_TAIL[stage]; if (!v || !T) return null;
  const tail = T[Math.floor(P.R() * T.length)];
  if (stage === '성공' || stage === '대성공') { const p = pastOf(v); return p ? `${v.head}${p}. ${tail}` : null; }
  const t = tryOf(v); return t ? `${v.head}${t} 했지만 ${tail}` : null;
};
// ---------- 사건마다 처지로 열리는 선택지(2026-12-09 선택지 세분화) ----------
// 눈치(seen:)로만 셋째 길이 열리던 어린 날의 작은 일들에, 심성·오성·손재주·집안 살림으로 열리는 길을 더한다. 템플릿 id에 덧붙인다
const X = (t, c, dc, need, ok, bad, rOk, rBad) => ({ t, c, dc, need, ok, bad: bad || [], crit: [], fum: [], r: { ok: rOk, bad: rBad } });
CHX.EXTRA = {
  k_beast: [
    X('소리를 질러 마을 사람들을 부른다', '의지', 40, 'age<12', ['grow:의지:0.01'], [], '목이 터져라 소리쳤다. 나무꾼 둘이 도끼를 들고 달려왔다. 멧돼지가 덫을 끊고 숲으로 달아났다.', '소리에 놀란 멧돼지가 먼저 덤볐다. 바위 뒤로 굴러 겨우 피했다.'),
    X('땔감 짐을 던져 주의를 돌리고 뒷걸음질한다', '지략', 40, 'st:지략>=35', ['grow:지략:0.01'], [], '짐을 옆으로 던지자 놈이 그쪽으로 돌진했다. 그 틈에 내리막길로 빠져나왔다. 땔감은 잃었다.', '짐을 던졌지만 놈은 나만 보았다. 발목을 접질리며 겨우 달아났다.'),
  ],
  hs_enter: [
    X('훈장님께 육포 대신 직접 캔 약초를 바친다', '성품', 35, 'wealth<1', ['rel:은인'], [], '훈장이 약초 꾸러미를 받아 냄새를 맡았다. "이건 귀한 것이다. 네가 캤느냐?" 그날부터 맨 앞줄에 앉았다.', '훈장이 꾸러미를 옆으로 밀어 두었다. 다른 아이들이 킥킥 웃었다.'),
  ],
  hd_enter: [
    X('마당 끝 무거운 돌부터 들어 보인다', '근력', 45, 'st:근력>=35', ['grow:근력:0.01'], [], '돌을 무릎까지 들어 올렸다. 사범이 눈썹을 올렸다. "힘은 타고났구나. 이제 쓰는 법을 배우자."', '돌이 꿈쩍도 하지 않았다. 마당의 아이들이 웃었다.'),
    X('수업료 대신 무관 마당을 쓸겠다고 한다', '성품', 35, 'wealth<2', ['rel:아는 사람', 'grow:성품:0.01'], [], '관주가 한참 나를 보더니 빗자루를 내주었다. "새벽에 와서 쓸어라. 쓸고 나면 뒷줄에 서라."', '"마당은 머슴이 쓴다." 관주가 고개를 저었다.'),
  ],
  sb_herb_field: [
    X('사형제 둘을 불러 번갈아 지킨다', '성품', 40, 'st:성품>=45', ['grow:성품:0.01'], [], '셋이 번갈아 눈을 붙였다. 사흘째 새벽 개구멍으로 기어드는 그림자를 붙잡았다.', '사형제들이 하나둘 졸다 잠들었다. 아침에 또 뿌리 셋이 사라져 있었다.'),
    X('밭 둘레에 재를 뿌려 둔다', '지략', 45, 'st:지략>=45', ['grow:지략:0.01'], [], '이튿날 아침 재 위에 맨발 자국이 찍혀 있었다. 발가락 하나가 없는 발이었다.', '밤새 비가 와서 재가 다 쓸려 갔다.'),
  ],
  sb_junior_help: [
    X('내가 꼬였던 데를 적어 둔 쪽지를 건넨다', '학식', 40, 'st:학식>=45', ['bond+6', 'grow:학식:0.01'], [], '쪽지를 펴 본 사제가 눈을 크게 떴다. "사형도 여기서 꼬였어요?" 다음 날 점검에서 발이 꼬이지 않았다.', '글씨가 엉망이라 사제가 읽지를 못했다. 둘이 한참 웃었다.'),
  ],
  // 2026-12-09 2차: 늘 두 갈래로만 뜨던 어린 날·동네 일에 처지(자질·능력·특성·살림)로 열리는 길
  k_go: [
    X('옆에서 훈수만 둔다', '수읽기', 45, 'st:수읽기>=40', ['grow:수읽기:0.01', 'bond+5'], [], '노인이 백을 놓으려다 내 손가락이 가리킨 자리를 보고 멈췄다. "…거기냐." 한참 뒤 노인이 껄껄 웃었다. "내일도 와서 참견해라."', '내 훈수대로 놓았다가 노인의 대마가 죽었다. 노인이 바둑통을 덮었다. "훈수꾼은 원래 책임을 안 지지."'),
    X('노인께 찻집 차 한 잔을 사 드린다', '없음', 0, 'wealth>=1', ['bond+8', 'wealth-0.1'], [], '노인이 찻잔을 받아 들고 눈을 가늘게 떴다. "바둑은 몰라도 사람 대할 줄은 아는구나."', ''),
  ],
  k_thief: [
    X('주머니 대신 아이 손목의 문신을 기억해 둔다', '수읽기', 45, 'st:수읽기>=40', ['grow:수읽기:0.01'], [], '손목 안쪽에 먹으로 찍은 작은 물고기. 장터 뒷골목 패거리의 표식이었다. 주머니는 못 찾았지만 누가 시켰는지는 알았다.', '아이가 소매를 내려 버렸다. 본 것이 없었다.'),
    X('"배고프면 말을 하지" 하고 떡 하나를 쥐여 준다', '성품', 40, '심성:상', ['align+3', 'rel:아는 사람'], [], '아이가 떡을 받아 들고 멈칫했다. 한참 뒤 품에서 훔친 주머니를 꺼내 바닥에 툭 떨어뜨리고 달아났다. 주머니 임자가 내 손을 붙들고 몇 번이나 고개를 숙였다.', '아이는 떡까지 챙겨 달아났다.'),
  ],
  k_tale: [
    X('노인의 이야기를 땅바닥에 받아 적는다', '학식', 45, 'st:학식>=40', ['grow:학식:0.01', 'bond+8'], [], '노인이 말을 멈추고 내 손끝을 내려다보았다. "글을 아는 아이구나. 그럼 내일은 할아비가 적어 둔 걸 보여 주마."', '받아 적다 보니 이야기를 다 놓쳤다. 땅바닥에는 반쪽짜리 글자만 남았다.'),
    X('"칼은 지금 어디 있어요?" 하고 끈질기게 묻는다', '의지', 40, 'trait:호기심', ['grow:이해:0.01'], [], '노인이 귀찮다는 듯 손을 내젓다가 결국 산 북쪽 소나무 셋을 가리켰다. "거기서 더 가면 늑대가 산다. 가지 마라."', '"애들은 몰라도 된다." 노인이 이야기를 접었다.'),
  ],
  k_beggar: [
    X('함께 장터 일거리를 찾아 나선다', '지략', 45, 'st:지략>=40', ['rel:벗', 'wealth+0.3'], [], '떡집 장작 패기를 둘이서 맡았다. 해 질 녘 떡 두 덩이와 엽전 몇 닢을 받았다. 거지 아이가 처음으로 웃었다.', '어느 가게도 거지 아이를 받지 않았다. 둘이 쫓겨나 개울가에 앉았다.'),
  ],
  k_melon: [
    X('영감님께 참외 하나만 달라고 직접 청한다', '성품', 40, 'st:성품>=40', ['bond+5', 'align+2'], [], '영감이 귀를 손으로 받치고 다시 물었다. 다시 말하자 껄껄 웃더니 덜 익은 걸 빼고 셋을 따 주었다. "서리하러 온 줄 다 안다."', '영감이 지팡이를 휘둘렀다. "어디서 거지 흉내냐!"'),
    X('망을 보기로 한다', '반응', 40, 'st:반응>=40', ['rel:벗'], [], '영감네 개가 짖기 전에 휘파람을 불었다. 다들 참외 하나씩 안고 빠져나왔다. 동무들이 나를 형님이라 불렀다.', '망을 보다 졸았다. 영감의 고함에 다들 맨손으로 달아났다.'),
  ],
  cl_old_master_rain: [
    X('처마 밑에 앉아 노인이 하는 일을 지켜본다', '이해', 50, '오성:상', ['grow:이해:0.012'], [], '노인은 창 너머로 날마다 같은 시각에 말뚝 앞에 섰다. 사흘째 나도 처마 밑에서 같은 걸음을 밟았다. 문이 열렸다. "보는 눈은 있구나."', '사흘을 지켜보았지만 노인이 무얼 하는지 알 수 없었다.'),
    X('장작을 패서 문 앞에 쌓아 두고 간다', '체력', 45, 'st:체력>=40', ['bond+10'], [], '이튿날 가 보니 장작이 없어지고 문 앞에 주먹밥 두 개가 놓여 있었다.', '장작을 쌓아 두었지만 그대로 비를 맞고 있었다.'),
  ],
  k_fire: [
    X('물 길어 나르는 줄을 세운다', '지략', 45, 'st:지략>=40', ['fame+10', 'grow:지략:0.01'], [], '우물에서 불난 집까지 아이들을 한 줄로 세웠다. 양동이가 손에서 손으로 넘어갔다. 어른들이 왔을 때 불길은 이미 꺾여 있었다.', '줄을 세우려 소리쳤지만 아무도 듣지 않았다.'),
  ],
  k_dojo: [
    X('대문 앞을 쓸며 문지기에게 말을 붙인다', '성품', 45, 'st:성품>=40', ['rel:아는 사람', 'grow:성품:0.01'], [], '사흘을 쓸자 문지기가 혀를 찼다. "쓸 거면 안마당도 쓸어라." 안마당 끝에서 수련을 보았다.', '문지기가 빗자루를 빼앗았다. "여기는 거지 쓸 데가 아니다."'),
  ],
  k_escort: [
    X('표국 말을 씻겨 주겠다고 나선다', '체력', 40, 'st:체력>=40', ['rel:아는 사람', 'wealth+0.1'], [], '말 세 마리를 씻기고 나니 마부가 엽전 두 닢을 던져 주었다. "내일도 오너라. 표사 나리들 창 연습하는 것도 보이고."', '말이 뒷발질을 했다. 엉덩방아만 찧었다.'),
  ],
  k_kite: [
    X('연실에 아교를 먹여 다시 띄운다', '정교', 45, 'st:정교>=40', ['grow:정교:0.01'], [], '아교 먹인 실이 사금파리 실을 버텨 냈다. 이번엔 형들 연이 끊겨 날아갔다.', '아교가 덜 말라 실이 연에 들러붙었다.'),
  ],
  k_watch: [
    X('무사에게 물 한 바가지를 떠다 준다', '성품', 35, '심성:상', ['rel:아는 사람', 'bond+5'], [], '무사가 물을 벌컥벌컥 마시고 바가지를 돌려주며 말했다. "칼 쥐는 법 하나만 알려 주마. 엄지는 이렇게."', '무사는 물만 마시고 다음 장터로 갔다.'),
  ],
  rm_lost_child: [
    X('아이를 무등 태워 장터를 한 바퀴 돈다', '근력', 40, 'st:근력>=40', ['align+3', 'fame+5'], [], '무등 탄 아이가 "엄마!" 하고 소리쳤다. 쌀전 앞에서 울던 아낙이 뛰어왔다.', '장터를 두 바퀴 돌았지만 어미는 보이지 않았다. 아이를 관아 앞 객주에 맡겼다.'),
  ],
  al_friend_base: [
    X('둘이 쓸 작은 등잔을 사 둔다', '없음', 0, 'wealth>=1', ['bond+8', 'wealth-0.1'], [], '등잔불 아래서 밤늦게까지 이야기했다. 그 뒤로 거기는 우리 둘의 방이 되었다.', ''),
  ],
  hb_soup: [
    X('줄 뒤쪽 사람들에게 할머니 자리를 비켜 달라고 청한다', '풍모', 45, '풍모:상', ['fame+5', 'align+2'], [], '앞뒤 사람들이 서로 얼굴을 보다 한 걸음씩 물러섰다. 할머니가 내 손을 꼭 잡았다.', '"다들 사흘 굶었다." 아무도 비켜 주지 않았다.'),
  ],
  al_smith_meet: [
    X('부서진 낫을 들고 가 고쳐 달라고 한다', '없음', 0, 'wealth>=1', ['rel:아는 사람', 'wealth-0.05'], [], '영감이 낫을 이리저리 보더니 화덕에 넣었다. "날은 사람이 세우는 거다. 봐 둬라." 쇠가 붉어지는 걸 처음으로 가까이서 보았다.', ''),
  ],
  k_sick: [
    X('이웃 아주머니께 매달려 도움을 청한다', '성품', 40, 'st:성품>=40', ['bond+5', 'grow:성품:0.01'], [], '이웃 아주머니가 죽 한 냄비를 들고 와 밤새 어머니 곁을 지켰다. 새벽에 열이 조금 내렸다.', '이웃도 제 집 아이가 아파 올 수 없었다. 밤새 혼자 물수건을 갈았다.'),
    X('약방에 가서 외상으로 약을 지어 온다', '지략', 45, 'wealth<3', ['rel:은인', 'grow:지략:0.01'], [], '약방 할아버지가 장부에 이름만 적고 약 세 첩을 내주었다. "갚는 건 커서 해라."', '약방은 외상을 받지 않았다. 문 앞에서 한참 서 있다 돌아왔다.'),
  ],
  k_monk: [
    X('부엌에 남은 쌀을 한 바가지 퍼 드린다', '성품', 30, 'wealth>=2', ['rel:은인', 'align+3', 'wealth-0.2'], [], '스님이 쌀을 받아 들고 한참 나를 내려다보았다. "이 마을에서 처음 열린 문이구나."', '쌀을 퍼 가다 어머니에게 들켰다. 어머니는 한숨을 쉬더니 한 바가지를 더 얹어 주었다.'),
    X('스님을 인심 좋은 집까지 안내한다', '수읽기', 40, '오성:상', ['rel:은인', 'grow:지략:0.01'], [], '골목 끝 대장간 집으로 모셨다. 그 집은 문을 열었다. 스님이 내 머리를 쓰다듬었다. "눈이 밝구나."', '안내한 집도 문을 닫았다. 스님은 괜찮다며 웃고 다음 마을로 갔다.'),
  ],
  k_puppy: [
    X('다친 다리를 나뭇가지로 묶어 준다', '정교', 40, 'st:정교>=40', ['grow:정교:0.01', 'align+2'], [], '나뭇가지 두 개를 대고 헝겊으로 감았다. 사흘 뒤 녀석이 절룩이며 내 뒤를 따라왔다.', '묶는 사이 녀석이 버둥거리다 달아났다. 손등에 이빨 자국이 남았다.'),
    X('어머니 몰래 헛간에서 키운다', '지략', 45, '심성:상', ['grow:성품', 'align+2'], ['align-1'], '보름을 몰래 키웠다. 들켰을 때 어머니는 혀를 차더니 밥 한 덩이를 더 덜어 주었다.', '이틀 만에 들켰다. 녀석은 쫓겨났고 나는 종아리를 맞았다.'),
  ],
  m_kid_wooden_sword: [
    X('장에서 본 무사의 걸음을 흉내 낸다', '이해', 45, '오성:상', ['grow:순발', 'grow:이해:0.01'], [], '무사가 칼을 뽑기 전 왼발을 반 걸음 빼던 것이 떠올랐다. 그대로 해 보니 나무칼이 한결 빨리 나갔다.', '흉내를 내다 제 발에 걸려 넘어졌다. 동네 아이들이 깔깔 웃었다.'),
    X('칼날을 돌에 갈아 반듯하게 다듬는다', '정교', 40, 'st:정교>=40', ['grow:정교:0.02'], [], '사흘을 갈았다. 아버지가 칼을 받아 보더니 "날은 내가 깎은 것보다 낫다"고 했다.', '너무 갈아 칼끝이 부러졌다. 아버지가 말없이 다시 깎아 주었다.'),
  ],
  hs_enter: [
    X('뒷줄 아이가 읽는 소리를 따라 외운다', '이해', 40, '오성:상', ['rel:아는 사람', 'grow:학식:0.03', 'next:hs_rod:1'], [], '훈장이 이름을 묻는 사이 뒷줄에서 들린 구절을 그대로 따라 외웠다. 훈장의 눈썹이 올라갔다. "들은 걸 바로 붙잡는구나."', '따라 외우다 두 줄이 섞였다. 아이들이 킥킥 웃었다.'),
  ],
  hs_rod: [
    X('외운 데까지 외우고 나머지는 뜻풀이로 메운다', '이해', 50, '오성:상', ['grow:이해:0.02', 'next:hs_rival:1'], [], '막힌 구절의 뜻을 내 말로 풀었다. 훈장이 회초리를 내려놓았다. "외운 놈보다 낫다. 하지만 다음엔 외워 와라."', '뜻풀이가 엉뚱했다. 종아리에 꽃이 세 송이 피었다.'),
  ],
  al_inn_meet: [
    X('주막 아이와 함께 마당의 장작을 팬다', '근력', 40, '근골:상', ['rel:은인', 'grow:근력:0.01', 'next:al_inn_trouble:2'], [], '장작 한 짐을 다 패자 주모가 간장 병에 엿 한 가락을 얹어 주었다. "그 팔뚝이면 장정 몫은 하겠다."', '도끼가 자꾸 빗나갔다. 주모가 웃으며 도끼를 빼앗았다.'),
  ],
  hf_ox: [
    X('콩값 대신 밭일을 거들겠다고 한다', '성품', 35, 'st:성품>=40', ['grow:성품:0.01', 'grow:체력:0.01', 'align+2'], [], '사흘 동안 그 집 콩밭 김을 맸다. 밭 주인이 사흘째 저녁에 콩 한 되를 들려 보냈다.', '밭 주인은 아이 일손은 필요 없다며 아버지를 불러오라 했다.'),
  ],
};
const init0 = LIFE.init;
LIFE.init = function (...a) {
  const r = init0.apply(this, a);
  for (const t of LIFE.TPL || []) { const ex = CHX.EXTRA[t.id]; if (ex && !t._chx) { t.ch = t.ch.concat(ex.map(c => Object.assign({}, c))); t._chx = 1; } }
  return r;
};

// ---------- 5. 성향이 여는 답(2026-12-21 사용자) ----------
// 「성향별 답변을 준비하라. 내가 상대보다 강하고 잔악하다면 모든 경우에 상대를 죽인다는 선택지가 생길 수 있다」
// 「장로 기습, 보물 챙겨서 탈주 같은 막장 선택지」 「약간 기행적인 답변이나 특수 답변」.
// 사건 글이 무엇이든, 그 자리에 상대가 있고 내 성향과 판세(내가 가늠한 힘 차이·상대의 자리·눈앞의 재물)가 맞으면 아래 표의 답이 붙는다.
// 힘 차이는 내 눈으로 가늠한 값(perceive)이다. 잘못 보면 그대로 대가를 치른다.
// 고르면 그 일을 치르고, 원래 사건은 물러서는 길로 이어 간다(그 길이 찍는 줄 가운데 어긋나는 것은 걷는다). 한 물음에 둘까지
const DP_KIN = ['친척', '사촌', '숙부', '고모', '이모', '외숙', '아버지', '어머니', '배우자', '자식', '형제자매', '스승', '사부', '제자', '정인', '혼약', '의형제', '벗', '손주', '마음에 둔 사람', '가족'];
const DP_TR = {
  cruel: ['천살성', '살기', '잔혹', '냉혈', '마두화', '피 묻은 이름', '살수의 눈', '살심', '본보기의 공포'],
  greedy: ['탐욕', '돈을 밝힘', '손버릇', '노욕', '돈 냄새', '돈을 쫓은 칼'],
  sly: ['의심', '늙은 여우', '장사꾼의 셈', '의심의 눈', '군자의 탈', '능청', '교활'],
  proud: ['오만', '오만함', '교만', '어린 고수의 오만', '허세', '체면이 목숨'],
  odd: ['광기', '풍류', '술고래 체질', '술꾼', '술을 좋아함', '취중 고수', '무공 바보', '몽상이 많음', '광증'],
  charm: ['경국지색', '옥면', '도화살', '사람을 끄는 힘'],
};
const DP_UPPER = /장로|당주|향주|방주|부방주|채주|두목|대주|단주|호법|타주|분타주|부채주|집법|교두|윗사람|형님|문주|장문인|가주|사문 어른/;
const DP_LOOT = /비급|보물|곳간|금고|비고|표물|은자|재물|영약|보검|명병|금서|장부|보따리|꾸러미|패물|상자/;
const DP_SKIP = /이름을 짓|태어|유언|임종|이번 달 할 일|앞으로 몇 해|올해 찾아갈|세력의 체제|상점|장터|경매|^싸움$|^비무$|쓰러진 상대|대치|추격|난전|결전|방어전|척후|약방|대장간|헌책방|가게|흑점|폐관|수련|운기/;
const DP_HOSTILE = /시비|도전|모욕|비웃|깔보|협박|윽박|행패|빚|트집|덤비|대들|괴롭|희롱|앙심|원한|건방|무례|겁박|빼앗|가로채|시샘|흠집|헐뜯|뒷말|소문을 내|이간/;
const DP_KILLISH = /벤다|베어|베고|죽인|죽여|숨통|목을 |기습|습격|사생결단|생사결/;
function dpTraits(P) { const has = new Set((P.traits || []).map(t => t.n)), o = {}; for (const [k, l] of Object.entries(DP_TR)) o[k] = l.find(x => has.has(x)) || null; return o; }
function dpScene(P, q) {
  const I = LIFE._in; if (!I) return null;
  const n = q.who && q.who.name ? q.who : q.npc && q.npc.name ? q.npc : null;
  const ask = plain(q.ask), text = (plain(typeof q.text === 'string' ? q.text : '') + ' ' + ask);
  const okN = !!n && typeof n.realm === 'number' && !!n.role && !/친척|집안 어른|피붙이|혈육/.test(ask + ' ' + (n.role || '')) && n.alive !== false && !n.family && !(n.rels || []).some(r => DP_KIN.includes(r)) && !n.legend && !n.beast && !n.captive && (n.age == null || n.age >= 15);
  const per = okN && I.perceive ? (() => { try { return I.perceive(P, n); } catch (e) { return null; } })() : null;
  const est0 = per && per.know != null ? P.realm - per.know : null; // 내가 가늠한 경지 차. 가늠하지 못하면 null
  const m = P.member, f = m && I.facDef ? I.facDef(m.fid) : null;
  const mine = okN && !!f && (n.fid === f.id || n.org === f.n || (n.rels || []).some(r => /윗사람|사문 어른/.test(r)));
  const upper = mine && (DP_UPPER.test(`${n.role || ''} ${(n.rels || []).join(' ')}`) || (n.rank || 0) > (m.rank || 0));
  // 성향의 답을 치른 뒤 원래 사건은 물러서는 길로 잇는다. 물러설 길이 없는 물음(비무의 「겨룬다 / 끝을 본다」처럼)에는 붙이지 않는다: 꿇린 뒤에 사생결단이 이어지던 것을 막는다
  let exitI = -1; for (let i = 0; i < q.options.length; i++) { const l = lab(q.options[i]); if (EXIT.test(l) || /거절|사양|피한|물러|미룬|모른 척|돌아선|선을 긋|마다|흘려|넘긴다|두고 본다|지켜본다/.test(l) && !DP_KILLISH.test(l)) exitI = i; }
  // 물러설 길이 없으면 죽이거나 달아나는 답만 붙는다. 그때 원래 사건은 가장 덜 엮이는 길로 잇고 그 길이 찍는 줄은 모두 걷는다(dpTidy all)
  let quiet = false; if (exitI < 0) { quiet = true; exitI = q.options.findIndex(o => !DP_KILLISH.test(lab(o)) && !/받는다|따른다|손을 잡|응한다|나선다|맞선다|겨룬다/.test(lab(o))); if (exitI < 0) exitI = q.options.length - 1; }
  const so = LIFE.SO ? LIFE.SO.read(P, q) : null;
  const est = so && so.n === n && so.gap != null ? so.gap : est0; // 성정이 비튼 가늠(오만하면 높게, 겁 많으면 낮게). 잘못 보면 그대로 값을 치른다
  return { so, quiet, n: okN ? n : null, per, est, f, mine, upper, text, ask, spar: /비무|대련|겨루|한 수|도장|대회/.test(text), loot: DP_LOOT.test(text), exitI, odds: okN && per ? (I.guessOdds ? I.guessOdds(P, n, per) : '') : '' };
}
// 판세가 여는 말: 보는 눈이 없고 한참 아래인 상대는 흔적 없이 묻을 수 있다. 보이는 뒷배는 귀띔에 적는다(숨은 뒷배는 적지 않는다: 몰랐던 값은 나중에 온다)
const buryOk = s => !!(s.so && s.so.eyes <= 1 && s.est != null && s.est >= 2 && !s.spar);
const backWord = s => s.so && s.so.back && s.so.back.seen && s.so.back.lv >= 2 ? `. 뒤에 ${s.so.back.lv >= 3 ? LIFE.josa(s.so.back.name, '이라') + '는 큰 그늘이' : LIFE.josa(s.so.back.name, '이가')} 있다` : '';
const estWord = e => e == null ? '' : e >= 2 ? '내 칼을 받아 낼 사람이 아니다' : e === 1 ? '한 수 아래로 보인다' : e === 0 ? '엇비슷해 보인다' : '나보다 위로 보인다';
// [성향 조건, 판세 조건, 글, 귀띔, 치르기]. 위에서부터 둘까지
const DISPO = [
  // 잔악 + 내가 강해 보임: 어느 자리든 죽인다
  // 2026-12-21 사용자: 「죽인다가 좀 자주 떠도 된다」. 잔악하면 엇비슷한 상대에게도, 원수가 아무도 안 보는 곳에서 목숨을 걸고 오면 누구에게나
  { id: 'kill', when: (P, s, t) => s.n && !s.upper && (s.n.bond || 0) < 40 && s.est != null && ((t.cruel && s.est >= 0) || ((P.align || 0) <= -40 && s.est >= 1) || (s.so && s.so.tie <= -2 && s.so.eyes <= 1 && s.est >= 1) || (s.so && s.so.stake >= 4 && s.so.tie <= -1 && s.est >= 1)),
    label: (P, s) => buryOk(s) ? `아무도 없는 곳에서 ${LIFE.josa(s.n.name, '을를')} 흔적 없이 묻어 버린다` : `${LIFE.josa(s.n.name, '을를')} 죽인다`,
    hint: (P, s) => `${estWord(s.est)}${backWord(s)}${s.spar ? '. 겨루는 자리에서 사람을 죽이면 강호가 등을 돌린다' : buryOk(s) ? '. 보는 눈이 없다' : s.so && s.so.eyes >= 3 ? '. 보는 눈이 많다. 소문이 크게 난다' : '. 피를 보면 뒤탈이 따른다'}`, go: (P, s) => goSlay(P, s, buryOk(s)) },
  // 잔악·탐욕 + 내 소속 윗사람: 기습하고 곳간을 털어 달아난다
  { id: 'betray', when: (P, s, t) => s.upper && (t.cruel || t.greedy || (P.align || 0) <= -30) && P.age >= 18 && s.est != null && s.est >= 0,
    label: (P, s) => `밤을 틈타 ${LIFE.josa(s.n.name, '을를')} 기습하고 곳간을 털어 달아난다`, hint: (P, s) => `${estWord(s.est)}. ${LIFE.josa(s.f.n, '을를')} 버린다. 배신자로 쫓긴다`, go: (P, s) => goBetray(P, s, true) },
  // 탐욕 + 눈앞의 재물: 챙겨 달아난다
  { id: 'rob', when: (P, s, t) => s.loot && s.f && s.n && !/영약|단약|복용|삼킨|기운을 어떻게/.test(s.text) && (t.greedy || t.cruel || (P.align || 0) <= -30) && P.age >= 18 && !/불|도/.test(s.f.rel || ''),
    label: () => '눈앞의 재물을 챙겨 그대로 달아난다', hint: (P, s) => `발이 빠르면 빠져나간다. ${LIFE.josa(s.f.n, '을를')} 버린다`, go: (P, s) => goBetray(P, s, false) },
  // 오만 + 내가 강해 보임: 무릎 꿇리고 사과를 받아 낸다
  { id: 'kneel', when: (P, s, t) => s.n && t.proud && s.est != null && s.est >= 1 && !s.upper && DP_HOSTILE.test(s.text),
    label: (P, s) => `${LIFE.josa(s.n.name, '을를')} 그 자리에 무릎 꿇린다`, hint: (P, s) => `${estWord(s.est)}. 원한을 산다`, go: (P, s) => goKneel(P, s) },
  // 교활: 그 자리는 웃어넘기고 뒤로 약점을 캔다
  { id: 'dirt', when: (P, s, t) => s.n && t.sly && !s.spar,
    label: (P, s) => `웃어넘기고 뒤로 ${s.n.name}의 약점을 캔다`, hint: () => '머리를 쓴다. 들키면 사이가 틀어진다', go: (P, s) => goDirt(P, s) },
  // 미모: 홀려서 역이용한다
  { id: 'charm', when: (P, s, t) => s.n && t.charm && s.n.sex && s.n.sex !== P.sex && P.age >= 16 && !s.spar,
    label: (P, s) => `눈웃음 한 번으로 ${LIFE.josa(s.n.name, '을를')} 내 편으로 돌린다`, hint: () => '얼굴이 먹힐 것 같다. 뒷말이 남는다', go: (P, s) => goCharm(P, s) },
  // 기행: 엉뚱한 답
  { id: 'odd', when: (P, s, t) => t.odd && s.n && !s.spar && !/정혼|혼인|혼담|장례|문상|임종|병상|숨을 거|울었|눈물/.test(s.text) && !(P.flags.oddY > P.year - 3) && P.R() < 0.2,
    label: (P, s, t) => ODD_L[(P.year + s.ask.length) % ODD_L.length], hint: () => '무슨 일이 날지 모른다', go: (P, s) => goOdd(P, s) },
];
const ODD_L = ['대답 대신 술부터 한 동이 청한다', '엉뚱한 노래 한 가락으로 대답한다', '상대 앞에 드러누워 낮잠을 청한다', '상대 얼굴에 대고 크게 하품을 한다'];
function dpOpts(P, q) {
  if (P.auto || q.input || q.sub || q.noVar /* 선택지까지 써 둔 장면에는 붙이지 않는다: 눈먼 노인 앞에서 「재물을 챙겨 달아난다」가 떴다 */ || q.options.length < 2 || P.age < 15 || P.captivity || !P.alive) return [];
  if (DP_SKIP.test(plain(q.ask)) || q.options.some(o => FIGHT_STYLE.test(lab(o)))) return [];
  const s = dpScene(P, q); if (!s) return [];
  const t = dpTraits(P), out = [];
  const killish = q.options.some(o => DP_KILLISH.test(lab(o)));
  // 같은 손이 이미 있으면 붙이지 않는다(2026-12-21 「안 겹치게」): 꿇리기=모질게, 약점 캐기=꾀, 재물 챙겨 달아나기=챙김
  const hs = new Set(q.options.map(o => handOfC({ t: lab(o) })).filter(Boolean)), DP_H = { kneel: '모질게', dirt: '꾀', rob: '챙김' }, block = gateBlock(P, s.so);
  for (const d of DISPO) {
    if (out.length >= 2) break;
    if ((d.id === 'kill' || d.id === 'betray') && killish) continue;
    if (DP_H[d.id] && hs.has(DP_H[d.id])) continue;
    if ((d.id === 'kill' && block.has('죽임')) || (d.id === 'kneel' && block.has('모질게'))) continue;
    if (!d.when(P, s, t)) continue;
    if (s.quiet && !['kill', 'betray', 'rob'].includes(d.id)) continue;
    if (d.id !== 'kill' && ((P.flags.dpSeen || {})[d.id] || -9) > P.year - 2) continue; // 같은 막장 답이 해마다 되풀이되지 않게
    (P.flags.dpSeen || (P.flags.dpSeen = {}))[d.id] = P.year;
    out.push({ id: d.id, label: d.label(P, s, t), hint: d.hint(P, s, t), base: s.exitI, s, go: P0 => d.go(P0, s) });
  }
  return out;
}
CHX.dpOpts = dpOpts; CHX.DISPO = DISPO; CHX.dpScene = dpScene; CHX.dpTraits = dpTraits;
function* dpFight(P, n) {
  const I = LIFE._in;
  const r = yield* I.fightAsk(P, n, `${I.J(n.name, '과와')}의 생사결`, { lethal: true, forced: true, slay: true });
  if (!P.alive) return 'dead';
  if (r && r.win) { if (n.alive !== false) { n.alive = false; n.died = P.year; n.killedBy = 'me'; P.kills = (P.kills || 0) + 1; } return 'win'; }
  return r && r.retreat ? 'fled' : 'lost';
}
function* goSlay(P, s, bury) {
  const I = LIFE._in, J = I.J, n = s.n, so = s.so || { eyes: 2, back: { lv: 0 } };
  if (LIFE.TRACE && P.walks) P._killCtx = bury ? { secret: true } : null;
  const res = yield* dpFight(P, n); if (res === 'dead') return;
  const dark = res === 'win' && !!LIFE.TRACE && LIFE.TRACE.dark(P, n, {}, bury); if (dark) { yield* LIFE.TRACE.killed(P, n, {}, { bury }); if (!P.alive) return; } // v4: 본 사람이 없으면 이름도 뒤탈도 없다(v4/trace.js)
  if (res === 'win' && bury) {
    I.say(P, `${J(n.name, '은는')} 그날 이후 아무 데서도 보이지 않았다. 흙을 덮은 자리에 마른 잎을 쓸어 두었다.`, 'ng', P.month);
    if (!dark) I.addFame(P, Math.round((40 + 25 * (n.realm || 0)) * 0.15), 'infamy');
  }
  if (res === 'win' && !bury) {
    if (!dark) I.say(P, I.pk(P, [`${J(n.name, '이가')} 말을 끝맺기 전에 칼이 먼저 지나갔다. 둘러선 사람들이 숨을 죽였다.`, `${J(n.name, '은는')} 내 앞에서 그런 말을 한 마지막 사람이 되었다.`, `피 묻은 칼날을 ${n.name}의 옷자락에 닦았다. 누구도 입을 열지 않았다.`]), 'ng', P.month);
    if (!dark) I.addFame(P, Math.round((40 + 25 * (n.realm || 0)) * (0.4 + 0.2 * so.eyes)), 'infamy'); // 보는 눈이 많을수록 소문이 크다
    if (!dark && s.mine && LIFE.expel && !(P.cult && P.member && (LIFE._in.facDef(P.member.fid) || {}).lad === 'demon')) LIFE.expel(P, `같은 문 사람 ${J(n.name, '을를')} 벴다.`); /* 강자존의 교에서는 띠를 건 결투에서 벤 것이 죄가 아니다(engine/cultivation/cult.js duel) */
  }
  if (res === 'win') {
    // 씨앗: 핏줄의 복수(보는 눈이 많을수록 누가 했는지 알려진다), 뒷배의 추격(큰 소속일수록). 숨은 뒷배도 똑같이 온다
    if (P.R() < (0.12 + 0.07 * so.eyes) * (bury ? 0.4 : 1)) I.addHook(P, { k: '복수', n, due: P.year + 3 + Math.floor(P.R() * 6), why: `${J(n.name, '을를')} 벤 일` });
    const bk = so.back || { lv: 0 }, f = n.fid != null ? I.facDef(n.fid) : null;
    if (f && bk.lv >= 2 && I.makeNpc && P.R() < 0.14 * bk.lv * (bury ? 0.5 : 1)) {
      const h = I.makeNpc(P, `${f.n}의 추격자`, [0, 1], { fac: f }); h.org = f.n; h.fid = f.id;
      I.addHook(P, { k: '사문의 추격', n: h, due: P.year + 1 + Math.floor(P.R() * 3), why: `${f.n} 사람 ${J(n.name, '을를')} 벤 일`, u: { fid: f.id } });
      if (I.repAdd && !dark) I.repAdd(P, f.id, -30);
    }
  } else if (res !== 'win') I.say(P, res === 'fled' ? `${J(n.name, '을를')} 베지 못하고 몸을 뺐다. 칼을 먼저 뽑은 것은 나다. 이 일은 끝나지 않았다.` : `${J(n.name, '을를')} 베러 들었다가 도리어 쓰러졌다. 내 눈이 틀렸다. ${J(n.name, '이가')} 칼끝을 내 목에 대었다가 거두었다. "다음은 없다."`, 'ng', P.month);
}
function* goBetray(P, s, withKill) {
  const I = LIFE._in, J = I.J, n = s.n, f = s.f;
  let got = false;
  if (withKill) {
    const res = yield* dpFight(P, n); if (res === 'dead') return;
    if (res === 'win') { I.say(P, `불 꺼진 처소에서 ${J(n.name, '이가')} 쓰러졌다. 소리 지를 틈도 없었다.`, 'ng', P.month); got = true; }
    else I.say(P, `${J(n.name, '을를')} 치려던 일은 틀어졌다. 날이 밝기 전에 ${f.n}을 빠져나왔다. 빈손이다.`, 'ng', P.month);
  } else if (I.check(P, '순발', 50, P.realm * 3).ok) got = true;
  else I.say(P, '챙긴 것을 들고 담을 넘다가 들켰다. 보따리는 내던지고 몸만 빠져나왔다. 등에 칼자국 하나를 얻었다.', 'ng', P.month);
  if (got) { const v = Math.round((25 + 35 * (f.prestige || 1)) * (0.7 + P.R() * 0.8)); P.wealth = (P.wealth || 0) + v; I.say(P, `곳간 자물쇠를 비틀어 열고 ${I.money(v)}어치를 챙겼다. 첫닭이 울 무렵에는 이미 고개 하나를 넘어 있었다.`, 'ng', P.month); }
  if (P.alive && P.member && P.member.fid === f.id && LIFE.expel) LIFE.expel(P, withKill ? '윗사람을 치고 달아났다.' : '재물을 챙겨 달아났다.');
  P.flags.turncoat = P.year; P.flags.turncoatFrom = f.id;
  if (I.gainTrait) I.gainTrait(P, '배신자의 이름', `${f.n}에서 나를 쫓는 방이 붙었다.`);
  I.addFame(P, 60 + 20 * (f.prestige || 1), 'infamy');
  const to = I.nearPlace && I.nearPlace(P, 220); if (to && I.moveTo) I.moveTo(P, to);
}
function* goKneel(P, s) {
  const I = LIFE._in, J = I.J, n = s.n;
  if (I.check(P, '위압', 45, Math.max(0, s.est) * 10).ok) {
    I.say(P, `한 발 다가섰을 뿐인데 ${J(n.name, '이가')} 무릎을 꿇었다. "잘못했소." 목소리가 떨렸다. 일어서는 ${n.name}의 눈에 원한이 고였다.`, 'ok', P.month);
    I.addFame(P, 15, 'infamy'); n.bond = (n.bond || 0) - 25; n.grudge = (n.grudge || 0) + 1;
  } else { I.say(P, `${J(n.name, '은는')} 무릎을 꿇지 않았다. 칼을 뽑아야 끝날 일이 되었다.`, 'ng', P.month); yield* dpFight(P, n); }
}
function* goDirt(P, s) {
  const I = LIFE._in, J = I.J, n = s.n;
  I.say(P, `그 자리에서는 웃으며 고개를 끄덕여 두었다. 그날 밤부터 ${n.name}의 뒤를 밟았다.`, 'muted', P.month);
  if (I.check(P, '지략', 50).ok) { n.intel = true; n.dirt = P.year; n.bond = (n.bond || 0) - 3; I.say(P, `${n.name}에게는 남에게 말 못 할 일이 있었다. 이제 그것을 아는 사람이 하나 늘었다.`, 'ok', P.month); }
  else { n.bond = (n.bond || 0) - 15; I.say(P, `뒤를 밟다 ${J(n.name, '과와')} 골목에서 마주쳤다. 서로 아무 말도 하지 않았다. 그것으로 충분했다.`, 'ng', P.month); }
}
function* goCharm(P, s) {
  const I = LIFE._in, J = I.J, n = s.n;
  if (I.check(P, '풍모', 45).ok) { n.bond = (n.bond || 0) + 15; n.charmed = P.year; I.say(P, `눈을 맞추고 천천히 웃었다. ${J(n.name, '이가')} 하려던 말을 잊었다. 그날 일은 ${n.name} 쪽에서 먼저 없던 일로 했다.`, 'ok', P.month); }
  else { n.bond = (n.bond || 0) - 5; I.say(P, `웃음을 지어 보였지만 ${J(n.name, '은는')} 눈썹 하나 움직이지 않았다. "그런 수에 넘어갈 줄 알았나."`, 'ng', P.month); }
  I.addFame(P, 3);
}
function* goOdd(P, s) {
  const I = LIFE._in, J = I.J, n = s.n, r = P.R(); P.flags.oddY = P.year;
  const ok = [`${J(n.name, '이가')} 어이가 없다는 얼굴로 나를 보다가 끝내 웃음을 터뜨렸다. 하려던 이야기는 그날 끝까지 나오지 않았다.`, `${J(n.name, '은는')} 한참 말이 없다가 고개를 저으며 돌아갔다. 미친 사람과는 셈을 하지 않는 법이다.`];
  const bad = [`${J(n.name, '이가')} 얼굴을 붉히며 소매를 털고 나갔다. 나를 놀림감으로 여긴 줄 알았던 모양이다.`];
  if (r < 0.65) { I.say(P, I.pk(P, ok), 'ok', P.month); I.addFame(P, 5); n.bond = (n.bond || 0) + 2; }
  else { I.say(P, I.pk(P, bad), 'ng', P.month); n.bond = (n.bond || 0) - 8; }
  (P.flags.oddN = (P.flags.oddN || 0) + 1) === 3 && I.say(P, '사람들이 나를 두고 「저 사람은 무슨 짓을 할지 모른다」고 수군댄다.', 'muted', P.month);
}
// 원한 장부(2026-12-21 판세 계획 「지금과 나중」): 약한데 모욕·위협을 받고 물러서면, 앙심 깊은 사람은 그 얼굴을 기억해 둔다.
// 선택지를 하나 더 얹지 않고(물러서는 길과 겹친다) 물러선 결과에 한 줄로 붙는다. 그 사람은 원수가 되어, 훗날 내가 강해지면 판세 게이트가 「죽인다」를 연다
// 살핀 것은 물음 바로 앞이 아니라 그 앞에 둔다(2026-12-24 docs/design/story/scene-craft.md). 마지막에 남는 것은 상대의 말이나 눈앞의 일이어야 선택지가 그 말에 대한 답이 된다.
// 끝 덩이: 마지막 문장, 따옴표로 끝나면 그 말과 말머리까지. 글이 한 덩이뿐이면 뒤에 붙인다
const beatsIn = s => (String(s).match(/(?:"[^"]*"|“[^”]*”|(?:[^"“”.!?…]|[.!?…](?![\s"“.!?…]|$))+[.!?…]*|[.!?…]+)\s*/g) || []); // 「지나가니…」처럼 묶음표 안에 있는 말줄임은 문장 끝이 아니다. 여기서 글이 흩어져 단서가 물음 맨 끝에 붙었다
CHX.slipIn = function (text, add) {
  const extra = String(add || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(); if (!extra) return text;
  const k = String(text).indexOf('<div class="sense">'), main = (k >= 0 ? text.slice(0, k) : String(text)).trimEnd(), rest = k >= 0 ? text.slice(k) : '';
  if (/<(?!\/?(b|i)\b)[a-z]/i.test(main)) return `${main} ${extra}${rest}`;
  const bs = beatsIn(main); if (bs.join('') !== main || bs.length < 2) return `${main} ${extra}${rest}`;
  const isQ = b => /^["“]/.test(b); let i = bs.length - 1;
  if (isQ(bs[i])) { while (i > 0 && isQ(bs[i - 1])) i--; if (i > 0) i--; } else if (i > 0 && isQ(bs[i - 1]) && /^(하고|라고|이라고|라며|하며|라는|라 )/.test(bs[i].trim())) i = Math.max(0, i - 2);
  if (i > 2 && isQ(bs[i - 1]) && /^(그래서 |그러자 |결국 |잠시 뒤 |마침내 )?(내가|나는|나도|내 쪽에서) /.test(bs[i - 2].trim())) i -= 2; // 내 말과 그 답 사이에 끼면 묻고 답하는 사이가 벌어진다
  while (i > 1 && isQ(bs[i + 1] || '') && /^(그래서 |그러자 |결국 |잠시 뒤 |마침내 )?(내가|나는|나도|내 쪽에서) /.test(bs[i].trim())) { i--; while (i > 0 && isQ(bs[i])) i--; } // 내 말 바로 앞에 두면 말 주고받기(engine/relationships/talkturn.js)에서 그 단서로 끝나는 물음이 된다. 그 앞 사람의 말 앞으로 더 올린다
  if (/^<i|^\(/.test(bs[i].trim()) && i > 0 && !/[.!?…]\s*$/.test(bs[i - 1])) i--;
  return i <= 0 ? `${main} ${extra}${rest}` : `${bs.slice(0, i).join('').trimEnd()} ${extra} ${bs.slice(i).join('')}${rest}`;
};
// 그 사람이 처음 나온 문장 바로 뒤에 한 줄을 넣는다(재회의 말, 겉으로 본 솜씨)
CHX.afterName = function (text, name, add) {
  if (!add) return text; const s = String(text), k = name ? s.indexOf(name) : -1; if (k < 0) return CHX.slipIn(s, add);
  const m = /[.!?](?=\s|$)/.exec(s.slice(k)); if (!m) return `${s.trimEnd()} ${add}`;
  let e = k + m.index + 1; const q = /^(\s*("[^"]*"|“[^”]*”))+/.exec(s.slice(e)); if (q) { e += q[0].length; if (!s.slice(e).trim()) return s; } // 말머리와 그 사람의 말 사이에는 끼우지 않는다
  if ((s.slice(0, e).match(/"/g) || []).length % 2) return CHX.slipIn(s, add);
  return `${s.slice(0, e)} ${add}${s.slice(e)}`;
};
function clueIn(q, clue) { const t = q._slip ? q.text.replace(q._slip + ' ', '').replace(' ' + q._slip, '') : q.text; return CHX.slipIn(t, clue); } // 살핀 것은 한 장면에 하나. 속내를 읽은 단서가 있으면 그것을 남긴다
function ledgerAfter(P, q, picked) {
  if (P.auto || !LIFE.SO || !(EXIT.test(picked) || handOfC({ t: picked }) === '물러남')) return;
  const so = LIFE.SO.read(P, q), n = so && so.n;
  if (!n || n.alive === false || so.gap == null || so.gap > -1 || so.tie >= 1 || !DP_HOSTILE.test(so.txt)) return;
  const b = LIFE.BENT ? LIFE.BENT.of(P) : {}, hasT = x => (P.traits || []).some(y => y.n === x);
  if (!(b.grudge >= 50 || hasT('집념') || hasT('천살성') || hasT('잔혹') || hasT('냉혈'))) return;
  if ((n.rels || []).includes('원수')) return;
  (n.rels || (n.rels = [])).push('원수'); n.myGrudge = P.year; n.bond = Math.min(n.bond || 0, -40);
  const I = LIFE._in; if (I && I.say) I.say(P, I.pk(P, [`물러서면서 ${n.name}의 얼굴을 눈에 새겼다. 오늘은 내가 약했다. 오늘만이다.`, `고개를 숙였다. 숙인 고개 밑에서 ${n.name}의 이름을 몇 번이고 씹었다.`]), 'muted', P.month);
}
// 성향의 답을 고른 뒤 원래 사건이 물러서는 길로 이어질 때, 그 길이 찍는 「▸ 거절한다」와 죽은 사람이 멀쩡히 나오는 줄을 걷는다
function dpTidy(P, mark, baseLabel, n, qt, all) {
  const L = P.card && P.card.lines; if (!L || mark == null) return;
  if (all) { for (let k = L.length - 1; k >= mark; k--) if (!['big', 'world', 'path'].includes(L[k].cls)) L.splice(k, 1); return; }
  const dead = n && n.alive === false, pick = `▸ ${baseLabel}`, q0 = typeof qt === 'string' ? qt.replace(/<[^>]+>/g, '').slice(0, 40) : null;
  for (let k = L.length - 1; k >= mark; k--) { const x = L[k], t = typeof x.t === 'string' ? x.t : ''; if ((x.cls === 'pick' && t === pick) || (q0 && x.cls !== 'pick' && t.replace(/<[^>]+>/g, '').replace(/^【[^】]*】\s*/, '').startsWith(q0)) || (dead && n.name && t.includes(n.name) && !/쓰러졌|숨|칼이 먼저|마지막 사람|옷자락|흙/.test(t))) L.splice(k, 1); }
}

const run0 = LIFE.run;
LIFE.run = function* (P) {
  const g = run0(P); let r = g.next();
  while (!r.done) {
    const q = r.value;
    if (q && q.ask && typeof q.text === 'string') { const l = LIFE._seenAsk; LIFE._seenAsk = { P, y: P.year, m: P.month, t: l && l.P === P && l.y === P.year && l.a === q.ask ? `${l.t} ${plain(q.text)}`.slice(-1500) : plain(q.text), a: q.ask }; } // 방금 본 장면. 곧이어 싸움이 붙으면 그 자리의 땅·이미 본 솜씨를 여기에 맞춘다(engine/events/scene.js)
    if (!(q && q.ask && Array.isArray(q.options)) || q.input) { const a = yield q; r = g.next(a); continue; }
    // 성향의 답으로 죽인 사람이 이어지는 물음에 멀쩡히 나오면 묻지 않고 물러서는 길로 넘기고 그 줄을 걷는다
    { const dd = P._dpDead; if (dd && (q.who === dd || q.npc === dd || (typeof q.text === 'string' && q.text.includes(dd.name)) || plain(q.ask).includes(dd.name))) { const mk = P.card ? P.card.lines.length : null, e = q.options.findIndex(o => EXIT.test(lab(o))); r = g.next(e < 0 ? q.options.length - 1 : e); dpTidy(P, mk, '', dd, null, true); continue; } P._dpDead = null; }
    // 내가 물리친 사람·뜻이 없다고 한 혼담은 다시 묻지 않는다(engine/relationships/consent.js)
    { const k = LIFE.CN ? LIFE.CN.skip(P, q) : null; if (k != null) { const mk = P.card ? P.card.lines.length : null; r = g.next(k); dpTidy(P, mk, '', null, null, true); continue; } }
    // 익숙한 일: 묻지 않고 하던 대로(자동 진행은 원래도 묻지 않으니 손대지 않는다)
    const hi = !P.auto && q.options.length > 1 ? habitTry(P, q) : null;
    if (hi != null) {
      const i = LIFE._in; if (i && i.say) { const hk = keyOf(lab(q.options[hi])), hs = P._habitSaid || (P._habitSaid = {}), hn = hs[hk] = (hs[hk] || 0) + 1; /* 같은 버릇 글을 되풀이하지 않는다(2026-12-16 정독: 한 생에 여섯 번) */ i.say(P, hn === 1 ? `익숙한 일이라 따로 따져 보지 않았다. 늘 하던 대로 「${hk}」.` : [`이번에도 「${hk}」.`, `생각할 것도 없이 「${hk}」.`, `손에 익은 대로 「${hk}」.`][hn % 3], 'muted', P.month); } // 【물음 제목】 꼬리표는 기록에 남기지 않는다(2026-12-09 143세 생 QA)
      P._habitAuto = (P._habitAuto || 0) + 1; P.curPick=lab(q.options[hi]);r = g.next(hi); continue;
    }
    P._chxBoost = null; // 앞 일의 덤은 다음 물음까지
    // 속내 층(engine/events/motive.js): 상대의 속·눈 밝은 사람의 단서·누구에게나 하나 열리는 나다운 길. 고르면 성향의 답과 같은 길로 치른다
    const MVc = !P.auto && LIFE.MV ? LIFE.MV.open(P, q) : null;
    const qV = MVc && MVc.clue && typeof q.text === 'string' ? Object.assign({}, q, { text: clueIn(q, MVc.clue) }) : q;
    const DP0 = dpOpts(P, q).concat(MVc && MVc.opt ? [MVc.opt] : []), DP = DP0.concat(LIFE.RPT ? LIFE.RPT.open(P, qV, DP0) : []); // 대응 층(engine/cultivation/repertoire.js): 뉘앙스가 다른 수 여럿
    const rpMeta = DP.some(x => x.rp) ? Object.fromEntries(DP.filter(x => x.rp).map(x => [x.label, { id: x.id, grp: x.grp, fit: x.fit, special: x.special }])) : null;
    const q0 = DP.length ? Object.assign({}, qV, { options: qV.options.concat(DP.map(x => [x.label, x.hint])), _lead: MVc && MVc.opt ? MVc.opt.label : null, _rp: rpMeta, _bn: q.options.length }) : qV !== q ? Object.assign({}, qV, { _bn: q.options.length }) : qV; // 성향이 여는 답
    let a, sq = P.auto ? q0 : shapeQ(q0);
    if (!P.auto && typeof sq.text === 'string') { const tt = tidyText(seeFor(P, sq)); if (tt !== sq.text) sq = Object.assign({}, sq, { text: tt }); }
    if (!P.auto && LIFE.armFix) { const af = x => (LIFE.archFix || LIFE.armFix)(P, x), tt = typeof sq.text === 'string' ? af(sq.text) : sq.text, os = (sq.options || []).map(o => Array.isArray(o) && typeof o[0] === 'string' ? [af(o[0])].concat(o.slice(1)) : o); sq = Object.assign({}, sq, { text: tt, options: os }); } // 내 병기 낱말(engine/life.js armFix)
    if (!P.auto && LIFE.LV) sq = LIFE.LV.dressQ(P, sq); // 같은 선택지도 처지에 따라 다른 꼴로(engine/events/labelvar.js). 화면에만
    const MAXQ = q.pool || MAX; // 뽑아 온 장면(engine/events/pool.js)은 여섯까지 한 화면에 세운다
    if (!LIFE.AUTO.delegated(P) && q0.options.length > MAXQ) a = yield* menu(P, sq);
    else if (q0.options.length > MAXQ && LIFE.RPT && !LIFE.RPT.LISTY(sq)) { const it = LIFE.RPT.four(P, sq, sq.options.map((o, i) => ({ i, label: lab(o), o })), l => EXIT.test(l)), k = yield Object.assign({}, sq, { options: it.map(x => x.o) }); a = Number.isInteger(k) && it[k] ? it[k].i : k; } // 자동 진행도 화면과 같은 넷 가운데서 고른다
    else a = yield sq;
    if (!P.auto && q.options.length > 1) habitNote(P, q0, a);
    let dp = null, askMark = null;
    if (DP.length && Number.isInteger(a) && a >= qV.options.length && DP[a - qV.options.length]) { // 성향의 답: 그 일을 치르고 원래 사건은 물러서는 길로
      dp = DP[a - qV.options.length]; P.curPick = dp.label;
      const i = LIFE._in; if (i && i.say) { if (typeof qV.text === 'string' && qV.text) i.say(P, qV.text, 'act', P.month); i.say(P, `▸ ${(sq._dressed && sq._dressed[dp.label]) || dp.label}`, 'pick', P.month); }
      (P.cnt || (P.cnt = {}))['dp_' + dp.id] = ((P.cnt || {})['dp_' + dp.id] || 0) + 1;
      const hold = dp.mode === 'ask' ? [] : null;
      yield* capped(P, dp.go(P, hold));
      if (P._chxBoostNext) { P._chxBoost = P._chxBoostNext; P._chxBoostNext = null; } // 속내 층의 방법이 그 일의 판정에 얹는 덤(engine/events/motive.js)
      dp.mark = P.card ? P.card.lines.length : null; a = dp.base;
      if (hold && dp.soft && LIFE.RPT.closed(hold.join(' '))) { for (const t of hold) LIFE._in.say(P, t, 'act', P.month); dp.own = true; dp.s.quiet = true; dp.mark = P.card ? P.card.lines.length : null; } // 알아본 것으로 매듭지어졌다
      else if (hold) { // 알아보기: 상대의 반응이 곧 다음 물음이다. 남은 길이 하나면 묻지 않고 그 길로 간다(engine/cultivation/repertoire.js modeOf)
        const left = LIFE.RPT.left(q, dp.label), said = hold.join(' '), went = LIFE.RPT.went(q, left, said);
        if (went >= 0) a = left[went];
        else if (left.length > 1 && said) {
          let rq = Object.assign({}, q, { text: said, options: left.map(k => q.options[k]), sub: true, noVar: true, _menu: 1, _after: dp.label, gist: '' }); if (!P.auto && LIFE.LV) rq = LIFE.LV.dressQ(P, rq);
          const k = rq.options.length > MAX ? yield* menu(P, rq) : yield rq; a = Number.isInteger(k) && left[k] != null ? left[k] : left[left.length - 1];
        } else a = left.length ? left[0] : dp.base;
        for (const t of hold) i.say(P, t, 'act', P.month);
        askMark = P.card ? P.card.lines.length : null; dp = null;
      }
    }
    if(!dp&&Number.isInteger(a)&&q.options[a])P.curPick=lab(q.options[a]);
    P._dpOwn = !!(dp && dp.own); P._dpTold = dp && !dp.own && dp.told || null; r = g.next(a); P._dpOwn = false; P._dpTold = null;
    if (!dp && Number.isInteger(a) && q.options[a]) ledgerAfter(P, q, lab(q.options[a]));
    if (!dp && MVc && Number.isInteger(a) && q.options[a] && LIFE.MV) LIFE.MV.after(P, MVc, lab(q.options[a]));
    if (askMark != null) dpTidy(P, askMark, '', null, q.text); // 이미 읽은 사건 글을 되풀이하지 않는다
    if (dp) { dpTidy(P, dp.mark, lab(q.options[dp.base]), dp.s.n, q.text, dp.s.quiet); P._dpDead = dp.s.n && dp.s.n.alive === false ? dp.s.n : null; }
  }
  return r.value;
};

// ---------- 내 대사로 고르기(2026-12-09 사용자: 선택지가 내 말이나 행동으로 읽혀야 한다. 「덤벼」처럼) ----------
// 자주 나오는 맨 행동(「정면으로 맞선다」「거절한다」)에 그 자리에서 내가 할 한마디를 앞에 붙인다. 화면에만 붙이고 엔진의 선택지 글은 그대로 둔다.
// 말단계는 상대와의 사이(LIFE.SP.relMe)로 고른다: pl(해·해라) · hao(하오·하게) · pol(해요·합쇼). 싸움 말은 상대가 없어도, 나머지는 상대가 있을 때만
const VOICE = [
  [/^(정면으로 |그래도 )?맞선다$|^맞서 싸운다$|^정면으로 부딪친다$|^맞받아 \S+ 맞댄다$/, 1, { pl: ['덤벼라.', '와라. 상대해 주마.', '덤벼!'], hao: ['오시오. 상대해 드리리다.', '한 수 겨뤄 봅시다.'], pol: ['실례하겠습니다.', '가르침을 청하겠습니다.'] }],
  [/^사생결단으로 (나선다|앞장선다)$/, 1, { pl: ['오늘 끝을 보자.'], hao: ['오늘 끝을 봅시다.'], pol: ['오늘 끝을 보겠습니다.'] }],
  [/^숨통을 끊는다$/, 1, { pl: ['잘 가라.', '저승에서 후회해라.'], hao: ['편히 가시오.'], pol: ['편히 가십시오.'] }],
  [/^살려 보낸다$/, 1, { pl: ['가라. 다시는 눈에 띄지 마라.', '목숨은 붙여 주마.'], hao: ['이번만은 보내 드리겠소.', '가시오. 다시 보지 맙시다.'], pol: ['가십시오.'] }],
  [/^무릎 꿇린다$/, 1, { pl: ['꿇어라.'], hao: ['무릎을 꿇으시오.'], pol: ['무릎을 꿇으시지요.'] }],
  [/^(기세를 드러내며 )?쫓는다$/, 1, { pl: ['거기 서라!', '어딜 도망가!'], hao: ['거기 서시오!'], pol: ['거기 서십시오!'] }],
  [/^계속 싸운다$/, 1, { pl: ['아직 안 끝났다.'], hao: ['아직 끝나지 않았소.'], pol: ['아직 끝나지 않았습니다.'] }],
  [/^우두머리와 겨룬다$/, 1, { pl: ['네가 우두머리냐? 나와라.'], hao: ['우두머리는 나오시오.'], pol: ['우두머리는 나오시오.'] }],
  [/^물러난다$|^자리를 피한다$/, 0, { pl: ['오늘은 여기까지다.', '됐다, 가자.'], hao: ['오늘은 이만하겠소.'], pol: ['이만 물러가겠습니다.'] }],
  [/^(정중히 |사정이 있어 )?거절한다$|^사양한다$|^이번에는 사양한다$/, 0, { pl: ['싫어.', '됐어, 안 할래.'], hao: ['그건 못 하겠소.', '마음만 받겠소.'], pol: ['송구하지만 어렵겠습니다.', '사양하겠습니다.'] }],
  [/^받아들인다$|^제안을 받아들인다$|^맡는다$|^받는다$|^들어준다$/, 0, { pl: ['좋아, 그러지.', '알았어.'], hao: ['좋소, 그리하리다.'], pol: ['그리하겠습니다.', '네, 알겠습니다.'] }],
  [/^(정중히 |기세를 드러내며 )?돌려보낸다$/, 0, { pl: ['돌아가라.'], hao: ['돌아가시오.'], pol: ['돌아가 주십시오.'] }],
  [/^고개를 숙인다$/, 0, { pl: ['내가 잘못했어.'], hao: ['내 잘못이오.'], pol: ['제가 잘못했습니다.'] }],
  [/^함께 간다$/, 0, { pl: ['같이 가자.'], hao: ['같이 갑시다.'], pol: ['저도 가겠습니다.'] }],
  [/사정을 묻는다$/, 0, { pl: ['무슨 일이야?'], hao: ['무슨 사정이 있소?'], pol: ['무슨 일이 있으십니까?'] }],
  [/^스스로 해결하라 한다$/, 0, { pl: ['그건 네가 풀어라.'], hao: ['그건 그쪽이 풀 일이오.'], pol: ['그건 스스로 푸셔야 합니다.'] }],
  [/^밤새 마신다$/, 0, { pl: ['오늘은 끝까지 마시자.'], hao: ['오늘은 끝까지 마십시다.'], pol: ['오늘은 끝까지 모시겠습니다.'] }],
  [/고민을 털어놓는다$/, 0, { pl: ['실은 요즘 말이야…'], hao: ['실은 요즘…'], pol: ['실은 요즘…'] }],
  [/^곁에 더 둔다$/, 0, { pl: ['조금 더 내 곁에 있거라.'], hao: ['조금 더 곁에 있어 주시오.'], pol: ['조금 더 곁에 있어 주십시오.'] }],
  [/^하산시킨다$/, 0, { pl: ['이제 내려가거라.'], hao: ['이제 내려가시오.'], pol: ['이제 내려가시지요.'] }],
];
const vh = s => { let x = 7; for (const ch of String(s || '')) x = (x * 31 + ch.charCodeAt(0)) >>> 0; return x; };
CHX.voice = function (P, q, label) {
  if (q && q.who && q.who.beast) return ''; // 짐승 앞에서 「덤벼!」, 「오늘은 여기까지다」 하고 말하지 않는다
  if (!P || !q || q.input || q.sub) return '';
  const l = plain(label).trim().replace(/^\([^)]*\)\s*/, ''); if (!l || /^["“「]/.test(l)) return ''; // 앞에 붙은 형세·각오(engine/events/labelvar.js)는 떼고 본다
  const row = VOICE.find(v => v[0].test(l)); if (!row) return '';
  const who = q.who && q.who.name ? q.who : null;
  { const kinV = who && /(아버지|어머니|형|누나|오라버니|언니|동생|사부|스승|부인|남편|아내|할아버지|할머니)/.test(`${who.role || ''} ${(who.rels || []).join(' ')}`); /* 내 소속의 결·성정이 정하는 한마디(engine/events/stance.js). 식구·스승에게는 쓰지 않는다 */
    const sv = !kinV && LIFE.ST && LIFE.ST.voice ? LIFE.ST.voice(P, q, l) : null; if (sv != null && vh(`${q.ask}|${l}|${P.year}`) % 100 < 65) return sv; }
  if (!row[1] && !who) return '';
  const h = vh(`${q.ask}|${l}|${P.year}`);
  if (h % 100 >= 65) return ''; // 늘 붙이면 그것도 버릇처럼 보인다
  const spar = /비무|도장|대련|겨루|한 수|무관/.test(q.ask || ''), kin = who && /(아버지|어머니|형|누나|오라버니|언니|동생|사부|스승|부인|남편|아내|할아버지|할머니)/.test(`${who.role || ''} ${(who.rels || []).join(' ')}`);
  if (row[1] && kin && !spar) return ''; // 식구·스승에게 「덤벼라」는 하지 않는다
  let reg = 'pl';
  if (row[1] && !spar) reg = 'pl'; // 칼이 오가는 자리에서는 높임말을 고르지 않는다
  else if (/난전|습격|보복|매복|추살|쟁탈/.test(q.ask || '')) reg = 'pl';
  else if (who && LIFE.SP && LIFE.SP.relMe) { try { const r = LIFE.SP.relMe(P, who).reg; reg = r === 'hapsyo' || r === 'haeyo' ? 'pol' : r === 'hao' || r === 'hage' ? 'hao' : 'pl'; } catch (e) { /* 말단계를 못 정하면 반말 */ } }
  else if (!row[1]) reg = P.age < 15 ? 'pl' : 'hao';
  let ls = row[2][reg] || row[2].pl;
  // 숨을 끊는 말은 내 진영의 말씨로(2026-12-09 사용자: 소림 제자가 「저승에서 후회해라」는 사파 말투다)
  if (/숨통/.test(row[0].source)) {
    const i = LIFE._in, f = P.member && i && i.facDef ? i.facDef(P.member.fid) : null;
    ls = f && f.rel === '불' ? ['아미타불. 업은 여기서 끊는다.', '아미타불… 다음 생에는 칼을 들지 마시오.'] : f && f.rel === '도' ? ['무량수불. 업보다.', '하늘의 도리다.']
      : (f && f.t === '정') || (!f && (P.align || 0) >= 20) ? ['네가 지은 죄의 값이다.', '이것으로 끝이다.'] : (f && /사|마/.test(f.t)) || (P.align || 0) <= -20 ? ['잘 가라.', '저승에서 후회해라.'] : ['잘 가라.', '이것으로 끝이다.'];
  }
  return ls[(h >>> 7) % ls.length];
};
})();
