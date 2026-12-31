// 선택지 고르기(2026-12-26 사용자: 선택지는 많을수록 좋다. 상황에 맞고, 같은 사건이라도 매번 같은 선택지가 나오지 않고, 같은 뜻의 선택지가 겹치지 않게.
// 특성·상태 같은 이미 있는 요소로 등장 확률을 조정하거나 조건을 단다). 설계는 docs/design/systems/choice-pool.md, 무게 표는 data/draw_weight.js, 처지는 engine/events/situ.js.
// 차례: 조건으로 막기(부르는 쪽) → 돈·목숨처럼 말이 안 되는 것 막기 → 무게(그 길에 적힌 것 × 뜻마다의 표 × 전에 본 것) → 뜻이 겹치지 않게 뽑기 → 물러설 길 남기기
// 주사위는 생의 난수(P.R)가 아니라 대사 층의 것(NV.rnd)이라, 같은 씨앗이면 늘 같은 것이 나오고 선택지를 더 써도 다른 일이 달라지지 않는다
(function (G) {
'use strict';
const L = G.LIFE; if (!L || !L.SITU || !L.NV) return;
const O = L.POOL = {}, T = L.SITU, NV = L.NV;
O.MAX = 6; // 화면에 한 번에 서는 수. 휴대폰 화면(세로 팔백 안팎)에서 글과 함께 넘기지 않고 보이는 만큼
const EXIT = new Set(['거절', '떠남', '미루기']);
O.KINDS = Object.keys(G.DRAW_WEIGHT || {});
// 비슷한 결(2026-12-30 사용자: 후보가 열이 넘어도 내 처지와 상대의 상태를 보아 넷만 뽑고, 비슷한 결은 둘까지). O.SAME이 0이면 따지지 않는다. v4만 하나로 둔다(v4/flow.js, 2026-12-31 사용자: 같거나 비슷한 선택지는 최대한 배제). v2의 같은 씨앗 생은 그대로다
O.SAME = 0; const TONE = {}; [['맞섬', '죽임 싸움 겁주기 따지기 버티기 내기'], ['다정', '돕기 치료 달래기 웃기기 속내 사과 가르치기'], ['꾀', '속이기 엿보기 챙기기'], ['흥정', '조건 돈 맡기기'], ['살핌', '떠보기'], ['물러섬', '거절 떠남 미루기'], ['따름', '함께 받아들임 배우기']].forEach(([t, l]) => { for (const k of l.split(' ')) TONE[k] = t; });
// 적힌 말이 비슷한가. 앞 두 글자가 같은 낱말이 절반 넘게 겹치면 같은 말로 본다
const stems = t => [...new Set(String(t || '').replace(/<[^>]+>/g, '').split(/[^가-힣]+/).filter(w => w.length > 1).map(w => w.slice(0, 2)))];
O.alike = (a, b) => { const x = stems(a), y = stems(b); if (!x.length || !y.length) return false; const n = x.filter(w => y.includes(w)).length; return n >= 2 && n / Math.min(x.length, y.length) > .5; };
O.tone = k => (k ? TONE[k] || k : null);

// ---------- 뜻을 적지 않은 옛 선택지의 뜻 읽기 ---------- 앞의 것이 이긴다. 못 읽으면 null(겹침을 따지지 않는다)
const RE = [
  ['죽임', /숨통|목을 벤|목을 친|죽인다|끝장|베어 버린/], ['사과', /사과|용서를 빈|잘못했|미안|머리를 조아/],
  ['맡기기', /관아에|사부(님)?께 (아뢴|알린|여쭌)|윗사람|장로께|사문에 (알|맡)|맡긴다|사람을 (보낸|시킨)|대신 (보낸|시킨)|부하를|수하를|일러바|고한다|신고/],
  ['속이기', /거짓|속여|속인|둘러댄|아닌 척|모르는 척하며|꾸며|시치미|핑계/], ['겁주기', /겁을 준|협박|으름장|윽박|노려본|을러|기세를 드러|칼자루에 손/],
  ['싸움', /덤빈|덤벼|맞선|맞서 싸|칼을 뽑|검을 뽑|벤다|친다$|주먹|겨룬|비무|싸운|들이친|때린|걷어찬|막아선|한판/],
  ['조건', /조건|하면 하겠|주면 |흥정|깎|값을 부른|몫을|못 박/], ['돈', /값을 (치|내|물|대)|은자|돈을 (준|건|내|쥐|꺼|빌려 준)|쥐여 준|사례|사 준다|사 온다|사서|갚아 준/],
  ['떠보기', /묻는다|물어본|물어 본|떠본|캐묻|까닭|무슨 일인지|누구냐|왜 |살핀다|살펴본|들어 본|들어본/], ['엿보기', /몰래|엿듣|엿본|뒤를 밟|숨어|숨는/],
  ['돕기', /돕|도와|구한|구하러|일으켜|부축|먹인|업고|살린|나눠|감싸|챙겨 준|들어 준|대신 해|거든|끌어낸|풀어 준/], ['치료', /싸매|약을|맥을 짚|침을 놓|의원/],
  ['달래기', /달랜|타이른|설득|위로|다독|말린다|말로 풀/], ['웃기기', /농(을|담)|웃어넘|놀린|장난|흉내/], ['속내', /털어놓|솔직|속마음|사실대로|고백/], ['따지기', /따진|나무란|꾸짖|호통|대든/],
  ['챙기기', /챙긴|가져간|가져온|훔|빼앗|줍는다|집어 (든|넣)/], ['가르치기', /가르쳐|가르친|보여 준|일러 준/], ['배우기', /가르침|배운|배우|청한다|익힌|따라 한/],
  ['버티기', /버틴|참는|참고|듣기만|가만히|견딘|말없이/], ['거절', /거절|사양|마다한|안 한다|못 한다|돌려보낸|돌려준|뿌리친|고개를 젓/],
  ['떠남', /물러|피한|달아|도망|지나친|지나간|돌아선|돌아간|떠난|자리를 뜬|모른 척|못 본 척|나온다$|내려온다/], ['미루기', /나중|다음에|내일|기다린|미룬|생각해 보|두고 본|서두르지/],
  ['함께', /같이|함께|데려|데리고/], ['받아들임', /받아들|응한|따른다|맡는다|들어준|그러마|좋다|받는다|간다$|나선다$/],
];
O.kindOf = t => { const s = String(t || '').replace(/<[^>]+>/g, ''); for (const [k, re] of RE) if (re.test(s)) return k; return null; };

// ---------- 무게 ----------
const memo = (P, n) => { const m = {}; return t => (t in m ? m[t] : (m[t] = T.is(P, t, n))); };
O.weight = function (P, n, k, is) { let w = 1; for (const [c, m] of (G.DRAW_WEIGHT || {})[k] || []) if ((is || memo(P, n))(c)) { w *= m; if (O.trace) O.trace(k, c, m); } return Math.max(0.05, Math.min(8, w)); };
O.odd = (P, n, is) => { let w = 0.45; for (const [c, m] of G.DRAW_ODD || []) if ((is || memo(P, n))(c)) { w *= m; if (O.trace) O.trace('엉뚱', c, m); } return Math.min(2.4, w); };
// 말이 안 되는 것: 빈손인데 돈으로 푼다. 뜻을 적은 새 장면은 조건으로 스스로 막고, 옛 장면은 여기서 막는다
const PAY = /은자|돈을 (준|내|쥐|꺼|건넨)|값을 (치|내|물|대)|쥐여 준|사 준다|사례를/;
O.absurd = (P, it) => it.k === '돈' && (P.wealth || 0) < 5 && PAY.test(it.t) && !/못 |없/.test(it.t);

// items: { id, t, k 뜻, w 그 길의 무게, base 누구나 할 수 있는 길, core 꼭 있어야 하는 길, odd 엉뚱한 길, loose 뜻이 겹쳐도 되는 옛 길 }. 돌려주는 것: 뽑힌 것들(적힌 차례 그대로)
O.choose = function (P, n, key, items, o = {}) {
  const max = o.max || O.MAX, is = memo(P, n), st = NV.st(P), seen = (st.way || (st.way = {}))[key] || {};
  let l = items.map((it, i) => Object.assign({ i, k: it.k }, it)); { const s = l.filter(x => !O.absurd(P, x)); if (s.length >= 2) l = s; }
  for (const x of l) { x.W = (x.w == null ? 1 : x.w) * (x.k ? O.weight(P, n, x.k, is) : 1) * Math.pow(0.5, Math.min(3, seen[x.id] || 0)); if (x.odd) x.W *= O.odd(P, n, is); }
  const left = l.slice(), spare = []; const out = [], add = x => { out.push(x); l.splice(l.indexOf(x), 1); if (!x.loose) l = l.filter(y => y.core || y.loose || !(y.k && y.k === x.k)); for (const y of l) if (y.loose && y.k && y.k === x.k) y.W *= 0.35; if (x.odd) l = l.filter(y => !y.odd); const t = O.SAME && O.tone(x.k); if (t && out.filter(y => O.tone(y.k) === t).length >= O.SAME) l = l.filter(y => y.core || O.tone(y.k) !== t || !spare.push(y)); if (O.SAME) l = l.filter(y => y.core || !O.alike(y.t, x.t)); };
  for (const x of l.filter(x => x.core)) if (l.includes(x)) add(x);
  const best = q => q.slice().sort((a, b) => b.W - a.W || a.i - b.i)[0], ex = best(l.filter(x => EXIT.has(x.k) && !x.odd)); if (ex && !out.some(x => EXIT.has(x.k))) add(ex); // 물러설 길 하나
  for (let k = out.filter(x => x.base).length; k < 2; k++) { const b = best(l.filter(x => x.base && !x.odd)); if (!b) break; add(b); } // 누구나 할 수 있는 길 둘
  while (out.length < max && l.length) {
    if (!l.some(x => !x.odd) && out.length >= 2 && NV.rnd(P) > O.odd(P, n, is)) break; // 남은 것이 엉뚱한 길뿐이면 별난 만큼만
    if (out.length >= 3) { const q = l.filter(y => !(y.loose && EXIT.has(y.k) && out.some(x => x.k === y.k))); if (!q.length) break; l = q; } // 옛 장면에서도 물러서는 길이 여럿 겹치면 이번에는 하나만 보인다
    const s = l.reduce((a, x) => a + x.W, 0); if (s <= 0) break; let r = NV.rnd(P) * s, k = l[l.length - 1]; for (const x of l) if ((r -= x.W) <= 0) { k = x; break; } add(k);
  }
  // 결을 하나씩만 두다가 셋으로 줄면, 글이 비슷하지 않은 것으로 채운다. 물러서는 길은 하나면 된다
  if (O.SAME) for (const y of spare.sort((a, b) => b.W - a.W)) if (out.length < Math.min(4, max) && !out.includes(y) && !EXIT.has(y.k) && !out.some(x => O.alike(x.t, y.t))) out.push(y);
  if (O.SAME && out.length === 3) { const y = left.filter(y => !out.includes(y) && !EXIT.has(y.k) && !y.odd && !out.some(x => x.t === y.t || O.alike(x.t, y.t))).sort((a, b) => b.W - a.W)[0]; if (y) out.push(y); } // 셋은 세우지 않는다. 결이 겹쳐도 글이 다르면 넷째로 세우고, 그래도 없으면 v4/four.js가 채운다
  out.sort((a, b) => a.i - b.i); if (o.note !== false) { const s = st.way[key] = Object.assign({}, seen); for (const x of out) s[x.id] = (s[x.id] || 0) + 1; }
  return out;
};

// ---------- 물러설 길과 목록 가려내기 ---------- (v4/four.js가 늘 넷을 채울 때 읽는다)
const BACK9 = /^←/, plain9 = s => String(s == null ? '' : s).replace(/<[^>]+>/g, ''), lab9 = o => plain9(Array.isArray(o) ? o[0] : o);
O.back = o => BACK9.test(lab9(o)) || !!L.LATER && lab9(o) === L.LATER.T; // 홀로 남으면 패가 아니라 아래에 조용히 서는 말
O.list = q => !!(q.sys && !q.fork || q.groups || q.input || L.RPT && q.ask && L.RPT.LISTY(q) && !(q.options || []).some(o => /["“]/.test(lab9(o)))); // 소리 내어 하는 대답은 목록이 아니다

// ---------- 옛 장면(engine/events/act.js)의 선택지도 같은 눈으로 ----------
// 손으로 쓴 길과 가진 것으로 여는 길(engine/events/means.js)을 모두 한 못에 넣고 여섯까지 뽑는다. 전에는 넷으로 잘랐다
const OUT = /^(no|home|down|flee|run|leave|back|refuse|decline|obey|tomorrow)$/;
O.act = function (ctx, t, h, opts, depth) {
  const P = ctx.P, tx = o => ctx.slots(o.t), more = depth === 0 && L.MEANS ? L.MEANS.open(ctx, t.id, h.id).filter(x => !opts.some(o => o.t === x.t || o.id === x.id)) : [];
  const all = opts.length > 1 ? [...opts.slice(0, -1), ...more.map(m => Object.assign({}, m, { me: 1 })), opts[opts.length - 1]] : opts.concat(more); if (all.length < 2) return all;
  const n = ctx.cast[h.main || 'cousin'] || null, items = all.map((o, i) => { const s = tx(o), k = o.k || O.kindOf(s); return { id: o.id || 'o' + i, t: s, k, w: (o.w || 1) * (o.me ? 1.6 : 1), base: !o.me, core: !!(o.core || o.must), odd: !!o.odd, loose: !o.k && !(L.RPT && k && all.some((q, j) => j < i && O.kindOf(tx(q)) === k && L.RPT.same(tx(q), s))), exit: OUT.test(o.id) }; });
  if (OUT.test(all[all.length - 1].id) && !items[items.length - 1].k) items[items.length - 1].k = '떠남';
  const got = O.choose(P, n, `${t.id}/${h.id}${depth ? ':' + depth : ''}`, items); return got.length >= 2 ? got.map(x => Object.assign({}, all[x.i], { k: x.k || undefined })) : all;
};

// ---------- 자동 진행 ---------- 글로 뜻을 짐작하던 것에, 적힌 뜻(선택지의 셋째 칸)이 있으면 그것과 내 성격을 함께 본다. 엉뚱한 길은 별난 사람만 이따금 고른다
const BY = [{ 거절: 1, 떠남: 1, 미루기: 1, 맡기기: 1, 버티기: 0.6, 떠보기: 0.4, 싸움: -1.2, 겁주기: -0.6, 죽임: -1.5, 내기: -1, 속이기: -0.4, 챙기기: -0.5 }, { 돕기: 1, 달래기: 0.8, 치료: 1, 사과: 0.6, 속내: 0.4, 함께: 0.5, 받아들임: 0.4, 챙기기: -1.2, 죽임: -1, 떠남: -0.8, 겁주기: -0.4 }, { 조건: 1, 챙기기: 0.8, 떠보기: 0.4, 받아들임: 0.3, 돈: -0.4, 돕기: -0.3 }, { 배우기: 1, 싸움: 0.7, 가르치기: 0.5, 떠보기: 0.2, 먹자: -0.5, 내기: -0.5 }];
{ const old = L.autoPick; L.autoPick = function (P, opts, rnd) {
  const m = (opts || []).map(o => Array.isArray(o) && o[2] && o[2].k !== undefined ? o[2] : null); if (!P || m.length < 2 || !m.some(x => x && x.k)) return old.apply(this, arguments);
  const R = rnd || P.R || Math.random, n = m.find(x => x && x.n) ? (P.bonds || []).find(b => b.id === m.find(x => x && x.n).n) || null : null, is = memo(P, n), st = P.autoStyle != null ? BY[P.autoStyle] : null;
  const w = m.map(x => (x && x.k ? Math.pow(O.weight(P, n, x.k, is), 0.8) * Math.exp(1.3 * ((st && st[x.k]) || 0)) : 0.8) * (x && x.odd ? 0.25 * O.odd(P, n, is) : 1));
  let r = R() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < w.length; i++) if ((r -= w[i]) <= 0) return i; return w.length - 1;
}; }
})(typeof window !== 'undefined' ? window : globalThis);
