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

// ---------- 처지가 여는 다른 방법(2026-12-09 사용자: 한 사건이 늘 같은 한두 개 선택지뿐) ----------
// 선택지가 둘·셋뿐인 갈림길에, 내 처지(돈·이름·기세·얼굴·머리·타고난 몸)가 여는 방법을 둘까지 덧붙인다.
// 고르면 원래 길(base)로 이어 가되, 값(돈·악명·사이)을 바로 치르고, 그 일의 다음 판정에 덤(_chxBoost)을 얹는다. 덤은 다음 물음이 오면 사라진다.
// 싸움을 여는 선택지·대사형 선택지·글을 적는 물음·큰일(major)·한 갈래 알림에는 붙이지 않는다
const FIGHTY = /싸운다|맞선다|칼을 뽑|칼로|벤다|죽인다|겨룬다|결판|친다$|사생결단|생사결|비무답게|전력을 다/;
const VAR_SKIP = /이름을 짓|태어|유언|임종|마지막|결단|^싸움|^비무$|난전|추살|대회$|이번 달 할 일|앞으로 몇 해|올해 찾아갈|세력의 체제|상점|장터|경매/;
function variants(P, q) {
  const I = LIFE._in; if (!I) return [];
  const os = q.options.map(o => plain(Array.isArray(o) ? o[0] : o));
  // 덧붙이기 좋은 단순한 행동만(「피곤하다며 돌려보낸다」「울지 않고 고개를 끄덕인다」처럼 이미 방식이 붙은 말에는 또 붙이지 않는다)
  const base = re => os.findIndex(l => l.length <= 16 && !/^["“「(]/.test(l) && !FIGHTY.test(l) && !/(며 |다며|않고|하고 |지 않|품으로)/.test(l) && re.test(l));
  const n = q.npc || q.who || null, fs = I.stageOf(P.fame || 0), is = I.stageOf(P.infamy || 0), b = x => (I.baseOf ? I.baseOf(P, x) : 100), apt = P.apt || {};
  const out = [], add = (w, i, label, hint, fx) => { if (i >= 0) out.push({ w: w + P.R() * 0.8, base: i, label: label(os[i]), hint, fx }); };
  const adult = P.age >= 15;
  // 돈: 살림의 한 줌을 써서 일을 쉽게
  const cost = Math.max(0.5, Math.min(20, Math.round((P.wealth || 0) * 0.04 * 10) / 10)); // 한 줌: 살림의 4%, 스무 냥까지
  if (adult && (P.wealth || 0) >= 3 * cost && cost >= 0.5) { const i = base(/(들어준다|구하러|구한다|모셔|공양|화평|사과한다|도와|고친다|맺어 준다|갚는다|찾아간다|치른다)/);
    add(2.2, i, x => `${I.money(cost)}을 써서 ${x}`, `${I.money(cost)}이 든다. 일이 한결 수월할 것 같다`, () => { P.wealth -= cost; P._chxBoost = { v: 10, up: '돈을 쓴 보람이 있었다.' }; if (n && typeof n.bond === 'number') n.bond += 3; return `${I.money(cost)}을 썼다.`; }); }
  // 이름: 이름값을 걸면 말이 먹히지만, 일이 틀어지면 이름이 깎인다
  if (fs >= 1) { const i = base(/(중재|들어준다|따진다|고한다|달랜다|화평|막아선다|맡는다|나선다)/);
    add(1.6 + fs * 0.4, i, x => `내 이름을 걸고 ${x}`, '말이 잘 먹힐 것 같다. 틀어지면 이름이 깎일 것이다', () => { P._chxBoost = { v: 6 + 3 * Math.min(4, fs), up: '내 이름을 들은 상대의 태도가 달라졌다.', fail: () => { P.fame = Math.max(0, P.fame * 0.96); return '일이 틀어져 이름에 흠이 갔다.'; } }; return ''; }); }
  // 기세: 경지나 악명으로 누른다. 상대와 사이가 벌어지고 악명이 조금 붙는다
  const gap = P.realm - ((n && n.realm) || 0);
  if (adult && (P.realm >= 2 && gap >= 1 || is >= 1)) { const i = base(/(따진다|막아선다|물리친다|쫓는다|쫓아낸다|돌려보낸다|내쫓는다|몰아낸다)/);
    add(1.5 + Math.min(3, gap) * 0.4 + is * 0.4, i, x => `기세를 드러내며 ${x}`, '상대가 움츠러들 것 같다. 원망을 살 수 있다', () => { P._chxBoost = { v: 8 + Math.max(0, Math.min(4, gap)) * 3 + 2 * Math.min(3, is), up: '내 기세에 상대가 먼저 눈을 내리깔았다.' }; if (n && typeof n.bond === 'number') n.bond -= 5; I.addFame(P, 1, 'infamy'); return ''; }); }
  // 얼굴: 이성의 어른에게 웃는 낯으로
  if (adult && (apt.풍모 || 50) >= 70 && n && n.sex && n.sex !== P.sex && (n.age == null || n.age >= 15)) { const i = base(/(말을 건|달랜다|부탁|사과한다|말로|청한다|묻는다)/);
    add(1.8, i, x => `웃는 낯으로 ${x}`, '상대의 마음이 누그러질 것 같다', () => { P._chxBoost = { v: Math.round(((apt.풍모 || 50) - 55) / 4), up: '상대의 눈길이 내 얼굴에 머물렀다.' }; if (typeof n.bond === 'number') n.bond += 2; return ''; }); }
  // 머리: 먼저 살피고 움직인다
  if (b('지략') >= 115 || b('수읽기') >= 120) { const i = base(/(쫓는다|알아본다|고한다|따진다|중재|막아선다|사람을 불러|찾아간다|나선다|캐묻는다)/);
    add(1.4 + (Math.max(b('지략'), b('수읽기')) - 110) / 40, i, x => `먼저 사정을 살핀 뒤 ${x.replace(/^먼저 /, '')}`, '서두르지 않으면 실수가 줄 것 같다', () => { P._chxBoost = { v: 8, up: '먼저 살펴 둔 것이 맞아떨어졌다.' }; return ''; }); }
  // 아이: 타고난 머리나 몸으로
  if (!adult) {
    if ((apt.오성 || 50) >= 68) { const i = base(/(골라|잡아|쫓|구한|찾|숨|피한|빼|훔|끊|감아|알아|달랜|데려|고친|돌려준|몰|끌어)/); add(1.5, i, x => `꾀를 내어 ${x}`, '머리를 쓰면 될 것 같다', () => { P._chxBoost = { v: 8, up: '꾀가 먹혔다.' }; return ''; }); }
    if ((apt.근골 || 50) >= 68) { const i = base(/(쫓|나른|휘두|버틴|끌어|달려|밟는|매달려|들어 올|패는|짊어)/); add(1.4, i, x => `힘껏 ${x}`, '몸이 버텨 줄 것 같다', () => { P._chxBoost = { v: 8, up: '타고난 몸이 버텨 주었다.' }; return ''; }); }
  }
  const seen = new Set(os), pick = [];
  for (const v of out.sort((x, y) => y.w - x.w)) { if (seen.has(v.label) || pick.some(x => x.base === v.base && x.label.split(' ')[0] === v.label.split(' ')[0])) continue; seen.add(v.label); pick.push(v); if (pick.length >= Math.min(2, MAX - os.length)) break; }
  return pick;
}
CHX.variants = variants;
function withVariants(P, q) {
  if (P.auto || q.input || q.sub || q.major || q.stake === '!' || q.options.length < 2 || q.options.length > 3) return null;
  const os = q.options.map(o => plain(Array.isArray(o) ? o[0] : o));
  if (VAR_SKIP.test(plain(q.ask)) || os.some(l => FIGHTY.test(l) || /^["“]/.test(l))) return null;
  const vs = variants(P, q); if (!vs.length) return null;
  return { vs, q: Object.assign({}, q, { options: q.options.concat(vs.map(v => [v.label, v.hint])) }) };
}

// ---------- 본문 다듬기(2026-12-09 플레이 점검) ----------
// 「섰다.내가」처럼 붙은 문장을 띄우고, 「노인 하나가 혀를 찼다. 노인이 말했다. "…"」의 둘째 말머리를 지운다(말하는 사람이 바로 앞 문장의 주어)
function tidyText(t) {
  if (typeof t !== 'string' || !t) return t;
  return t.replace(/다\.(?=[가-힣])/g, '다. ').replace(/([^ ])  +(?=[^ ])/g, '$1 ')
    .replace(/(([가-힣]+)(?: 하나| 한 명| 하나가)?(?:이|가) [^."<>]{2,40}?다\.) (?:\2|그|그녀)(?:이|가) (?:말했다|입을 열었다)\. (?=")/g, '$1 ');
}
CHX.tidyText = tidyText;

// ---------- 사건마다 처지로 열리는 선택지(2026-12-09 선택지 세분화) ----------
// 눈치(seen:)로만 셋째 길이 열리던 어린 날의 작은 일들에, 심성·오성·손재주·집안 살림으로 열리는 길을 더한다. 템플릿 id에 덧붙인다
const X = (t, c, dc, need, ok, bad, rOk, rBad) => ({ t, c, dc, need, ok, bad: bad || [], crit: [], fum: [], r: { ok: rOk, bad: rBad } });
CHX.EXTRA = {
  k_sick: [
    X('이웃 아주머니께 매달려 도움을 청한다', '성품', 40, 'st:성품>=100', ['bond+5', 'grow:성품:0.01'], [], '이웃 아주머니가 죽 한 냄비를 들고 와 밤새 어머니 곁을 지켰다. 새벽에 열이 조금 내렸다.', '이웃도 제 집 아이가 아파 올 수 없었다. 밤새 혼자 물수건을 갈았다.'),
    X('약방에 가서 외상으로 약을 지어 온다', '지략', 45, 'wealth<3', ['rel:은인', 'grow:지략:0.01'], [], '약방 할아버지가 장부에 이름만 적고 약 세 첩을 내주었다. "갚는 건 커서 해라."', '약방은 외상을 받지 않았다. 문 앞에서 한참 서 있다 돌아왔다.'),
  ],
  k_monk: [
    X('부엌에 남은 쌀을 한 바가지 퍼 드린다', '성품', 30, 'wealth>=2', ['rel:은인', 'align+3', 'wealth-0.2'], [], '스님이 쌀을 받아 들고 한참 나를 내려다보았다. "이 마을에서 처음 열린 문이구나."', '쌀을 퍼 가다 어머니에게 들켰다. 어머니는 한숨을 쉬더니 한 바가지를 더 얹어 주었다.'),
    X('스님을 인심 좋은 집까지 안내한다', '수읽기', 40, '오성:상', ['rel:은인', 'grow:지략:0.01'], [], '골목 끝 대장간 집으로 모셨다. 그 집은 문을 열었다. 스님이 내 머리를 쓰다듬었다. "눈이 밝구나."', '안내한 집도 문을 닫았다. 스님은 괜찮다며 웃고 다음 마을로 갔다.'),
  ],
  k_puppy: [
    X('다친 다리를 나뭇가지로 묶어 준다', '정교', 40, 'st:정교>=100', ['grow:정교:0.01', 'align+2'], [], '나뭇가지 두 개를 대고 헝겊으로 감았다. 사흘 뒤 녀석이 절룩이며 내 뒤를 따라왔다.', '묶는 사이 녀석이 버둥거리다 달아났다. 손등에 이빨 자국이 남았다.'),
    X('어머니 몰래 헛간에서 키운다', '지략', 45, '심성:상', ['grow:성품', 'align+2'], ['align-1'], '보름을 몰래 키웠다. 들켰을 때 어머니는 혀를 차더니 밥 한 덩이를 더 덜어 주었다.', '이틀 만에 들켰다. 녀석은 쫓겨났고 나는 종아리를 맞았다.'),
  ],
  m_kid_wooden_sword: [
    X('장에서 본 무사의 걸음을 흉내 낸다', '이해', 45, '오성:상', ['grow:순발', 'grow:이해:0.01'], [], '무사가 칼을 뽑기 전 왼발을 반 걸음 빼던 것이 떠올랐다. 그대로 해 보니 나무칼이 한결 빨리 나갔다.', '흉내를 내다 제 발에 걸려 넘어졌다. 동네 아이들이 깔깔 웃었다.'),
    X('칼날을 돌에 갈아 반듯하게 다듬는다', '정교', 40, 'st:정교>=105', ['grow:정교:0.02'], [], '사흘을 갈았다. 아버지가 칼을 받아 보더니 "날은 내가 깎은 것보다 낫다"고 했다.', '너무 갈아 칼끝이 부러졌다. 아버지가 말없이 다시 깎아 주었다.'),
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
    X('콩값 대신 밭일을 거들겠다고 한다', '성품', 35, 'st:성품>=100', ['grow:성품:0.01', 'grow:체력:0.01', 'align+2'], [], '사흘 동안 그 집 콩밭 김을 맸다. 밭 주인이 사흘째 저녁에 콩 한 되를 들려 보냈다.', '밭 주인은 아이 일손은 필요 없다며 아버지를 불러오라 했다.'),
  ],
};
const init0 = LIFE.init;
LIFE.init = function (...a) {
  const r = init0.apply(this, a);
  for (const t of LIFE.TPL || []) { const ex = CHX.EXTRA[t.id]; if (ex && !t._chx) { t.ch = t.ch.concat(ex.map(c => Object.assign({}, c))); t._chx = 1; } }
  return r;
};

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
    P._chxBoost = null; // 앞 일의 덤은 다음 물음까지
    const W = withVariants(P, q), q0 = W ? W.q : q;
    let a, sq = P.auto ? q0 : shapeQ(q0);
    if (!P.auto && typeof sq.text === 'string') { const tt = tidyText(sq.text); if (tt !== sq.text) sq = Object.assign({}, sq, { text: tt }); }
    if (!P.auto && q0.options.length > MAX) a = yield* menu(P, sq);
    else a = yield sq;
    if (!P.auto && q.options.length > 1) habitNote(P, q0, a);
    if (W && Number.isInteger(a) && a >= q.options.length && W.vs[a - q.options.length]) { // 처지가 연 방법: 값을 치르고 원래 길로
      const v = W.vs[a - q.options.length], i = LIFE._in, line = v.fx(P);
      if (i && i.say) i.say(P, `▸ ${v.label}${line ? ' — ' + line : ''}`, 'muted', P.month);
      a = v.base;
    }
    r = g.next(a);
  }
  return r.value;
};
})();
