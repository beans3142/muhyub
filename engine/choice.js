// 선택지 점검(2026-12-09 사용자 요청)
// 1. 한 화면의 선택지는 넷까지. 넘치면 뜻이 같은 것끼리 묶어 한 단 더 들어가고(「다른 수를 쓴다」 등), 들어간 곳에는 늘 「되돌아간다」가 있다.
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
const SRC_W = { debt: 3.5, tie: 3, trait: 3, looks: 2.5, ctx: 2, ab: 1.5 };
const keyOf = t => plain(t).replace(/「[^」]*」/g, '「」').replace(/\([^)]*\)/g, '').replace(/[0-9,]+/g, '#').replace(/\s+/g, ' ').trim();
CHX.pick = function (P, t, chs, baseN, npc) {
  const ex = chs.slice(baseN);
  P._exLabels = null;
  if (!ex.length) return;
  const seen = P._exSeen || (P._exSeen = {}), now = P._exTick = (P._exTick || 0) + 1;
  const score = c => {
    let s = SRC_W[c._src] || 2;
    if (c.ab === '기세' || c.ab === '이름') s += 1.2; // 경지 차·명성이 여는 길은 그 사람만의 길이다
    if (c.ab === '경공') s -= 0.4;
    const h = (seen[keyOf(c.t)] || []).filter(x => now - x <= 12).length;
    return s - 1.3 * h + P.R() * 0.8;
  };
  const ranked = ex.map(c => [c, score(c)]).sort((a, b) => b[1] - a[1]);
  // 최근 열두 사건에서 세 번 넘게 본 길은 다른 길이 있으면 이번에는 뺀다
  const keep = ranked.filter(([c, s], i) => i === 0 || s > -1.5).slice(0, 3).map(x => x[0]);
  chs.splice(baseN, chs.length - baseN, ...keep);
  for (const c of keep) { const k = keyOf(c.t); (seen[k] = (seen[k] || []).filter(x => now - x <= 12)).push(now); }
  P._exLabels = { tick: now, set: new Set(keep.map(c => plain(c.t))) };
};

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
  let rest = items.filter(x => x !== exitOne);
  const groups = [];
  const take = (pred, label, h) => { const m = rest.filter(pred); if (m.length >= 2) { rest = rest.filter(x => !m.includes(x)); groups.push({ g: 1, label, hint: h || preview(m), kids: m }); } };
  if (GOODS_ASK.test(plain(q.ask))) {
    // 가게: 물건은 물건끼리, 훔치기는 따로
    const goods = rest.filter(x => !/훔친다/.test(x.label)), steal = rest.filter(x => /훔친다/.test(x.label));
    if (goods.length + steal.length > 3) { const more = goods.slice(2).concat(steal); rest = rest.filter(x => !more.includes(x)); groups.push({ g: 1, label: '다른 물건을 둘러본다', hint: preview(more), kids: more }); }
  } else if (/^앞으로 몇 해$/.test(plain(q.ask))) {
    // 한 해의 큰 줄기: 무공·강호·생업과 식구, 셋으로 묶는다
    take(x => /무공|폐관|진산제자|수련/.test(x.label), '무공을 닦는다');
    take(x => /강호|떠돈다|남의 일|협행|유람/.test(x.label) && !/연을 끊고/.test(x.label), '강호로 나선다');
    take(x => /생업|살림|식구|벗 곁|연을 끊고|요양|쉰다/.test(x.label), '생업과 식구 곁에서 지낸다');
  } else {
    // 싸움: 어떻게 끌지(단기·장기·수하)는 한 묶음
    take(x => FIGHT_STYLE.test(x.label) && !/^먼저 피하며/.test(x.label), '싸움을 어떻게 끌지 정한다');
    // 처지가 여는 길
    if (exSet) take(x => exSet.has(x.label), '다른 수를 쓴다');
  }
  let top = rest.concat(groups);
  // 자리가 남으면 묶음의 첫 길을 밖으로 꺼낸다(가장 관련 있는 처지의 길이 한눈에 보이게)
  for (const g of groups) {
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
const asOpt = x => x.back ? [x.label, ''] : x.g ? [x.label + ' …', x.hint || ''] : x.o;

function* menu(P, q) {
  const root = tree(P, q);
  const stack = [{ items: root, g: null }];
  let steps = 0;
  for (;;) {
    const top = stack[stack.length - 1];
    const items = stack.length > 1 && steps < 12 ? top.items.concat([BACK]) : top.items;
    const v = stack.length === 1 ? Object.assign({}, q, { options: items.map(asOpt), _menu: 1 })
      : Object.assign({}, q, { text: `<span class="submenu">${top.g.label}.</span>`, options: items.map(asOpt), lead: undefined, sub: true, _menu: 1, keepTalk: true });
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
// 장면 끝에 붙던 「상금운이 나를 보자마자 말했다. "8년 만인가."」를 「(나를 보자마자) "8년 만인가."」로. 누가 말했는지는 숨은 표시(say-by)로 대화창에 넘긴다.
// 장면 글이 이미 긴 사건(420자 넘게)에는 덧붙이지 않는다: 길이만 늘린다
const VERB_TONE = { 물었다: '묻듯', 웃었다: '웃으며', 외쳤다: '소리 높여', 소리쳤다: '소리 높여', 속삭였다: '속삭이듯', 중얼거렸다: '혼잣말처럼', 덧붙였다: '덧붙이듯', 귓속말했다: '귓속말로' };
LIFE.asCue = function (P, n, line, ctxText) {
  const s = String(line || '').trim();
  if (!s || !n || !n.name) return line;
  if (plain(ctxText).replace(/<div class="sense">[\s\S]*$/, '').length > 420) return '';
  if (!s.startsWith(n.name)) return line;
  const rest = s.slice(n.name.length).replace(/^(이|가|께서)\s+/, '');
  const m = rest.match(/^(.*?)\s*(말했다|입을 열었다|입을 뗐다|말을 꺼냈다|물었다|웃었다|외쳤다|소리쳤다|속삭였다|중얼거렸다|덧붙였다|귓속말했다)\.\s*((?:["“][^"”]+["”]\s*)+)$/s);
  if (!m) return line;
  let tone = m[1].trim().replace(/\s*(먼저|대뜸)$/, x => x).replace(/[,.]$/, '');
  if (tone === '먼저') tone = '먼저 말을 꺼내며';
  if (!tone) tone = VERB_TONE[m[2]] || ['불쑥', '대뜸', '문득'][Math.floor(P.R() * 3)];
  if (/[다]$/.test(tone)) return line; // 「…했다 말했다」처럼 결이 문장이면 그대로 둔다
  const by = n.name.replace(/"/g, '');
  return `<i class="say-by" data-by="${by}"></i>(${tone}) ${m[3].trim()}`;
};

// ---------- 4. 처지가 판정과 결과를 바꾼다 ----------
// 같은 선택도 사람마다 다르게 풀린다: 명성은 말을 쉽게 하고, 악명은 정파 사람의 경계를 사고, 고운 얼굴은 이성의 눈을 끌고, 경지 차는 위압이 된다.
// 사건 틀의 판정에만(runTpl이 그달의 상대를 P._ckNpc에 적는다). 판을 뒤집었을 때만 기록에 까닭 한 줄(life.js check)
CHX.ckMod = function (P, stat, label) {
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

const run0 = LIFE.run;
LIFE.run = function* (P) {
  const g = run0(P); let r = g.next();
  while (!r.done) {
    const q = r.value;
    if (!(q && q.ask && Array.isArray(q.options)) || q.input) { const a = yield q; r = g.next(a); continue; }
    // 익숙한 일: 묻지 않고 하던 대로(자동 진행은 원래도 묻지 않으니 손대지 않는다)
    const hi = !P.auto && q.options.length > 1 ? habitTry(P, q) : null;
    if (hi != null) {
      const i = LIFE._in; if (i && i.say) i.say(P, `【${plain(q.ask)}】 익숙한 일이다. 늘 하던 대로 「${keyOf(lab(q.options[hi]))}」.`, 'muted', P.month);
      P._habitAuto = (P._habitAuto || 0) + 1; r = g.next(hi); continue;
    }
    let a; const sq = P.auto ? q : shapeQ(q);
    if (!P.auto && q.options.length > MAX) a = yield* menu(P, sq);
    else a = yield sq;
    if (!P.auto && q.options.length > 1) habitNote(P, q, a);
    r = g.next(a);
  }
  return r.value;
};
})();
