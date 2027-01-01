// ver 2: 고정된 메인스트림이 흐르는 세계 위에 ver 1의 삶을 얹는다. 규칙: docs/archive/history/v2-phase1.md, 검사: docs/v2-gates.md
// ver 1 엔진(engine/)은 고치지 않는다. 이 파일이 ver 1 세계 시뮬레이션(G.WORLDSIM)을 감싸고, 한 해의 칸(LIFE.D.plan/slot)에 ver 2의 장면을 끼운다.
// 불러오는 순서: ver 1 data·engine → v2/data/people.js · peers.js · world.js → 이 파일 → (화면) ui/core.js
(function (G) {
const LIFE = G.LIFE, W = G.V2_WORLD, V2 = G.V2 = {};
const I = () => LIFE._in;
// 계승한 명부 인물은 지금의 주인공이다. 별도의 만남·성장·예정된 죽음으로 복제하지 않는다.
V2.isPlayer = (P, who) => { const id = who && typeof who === 'object' ? who.v2id || who.id : who; return !!(P && P.v2 && P.v2.playerId && (P.v2.playerId === id || (V2.BY_NAME && V2.BY_NAME[id] || {}).id === P.v2.playerId)); };
V2.syncPlayer = P => { const X = P && P.world && P.world.v2, id = P && P.v2 && P.v2.playerId, q = X && X.people[id]; if (!q) return; X.P = P; q.diedY = P.alive ? null : P.year; q.cause = P.alive ? null : P.causeKind || 'life'; };
const V1WS = G.WORLDSIM, CREATE0 = LIFE.create;

// ---------- 도우미 ----------
function hfrac(seed, a, b) { let h = ((seed >>> 0) ^ Math.imul((a | 0) + 4096, 0x9e3779b1) ^ Math.imul((b | 0) + 77, 0x85ebca6b)) >>> 0; h = Math.imul(h ^ (h >>> 16), 0x85ebca6b) >>> 0; h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35) >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
const strHash = s => { let x = 7; for (const ch of String(s)) x = (x * 31 + ch.charCodeAt(0)) >>> 0; return x; };
const J = (w, p) => { const c = String(w).charCodeAt(String(w).length - 1), has = c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 !== 0; const m = { 이가: ['이', '가'], 을를: ['을', '를'], 은는: ['은', '는'], 과와: ['과', '와'], 으로: ['으로', '로'] }[p]; return w + (has ? m[0] : m[1]); };
const SEASON_N = ['봄', '여름', '가을', '겨울'];

// ---------- 데이터 손질(페이지를 열 때 한 번) ----------
const FDEF = {}; // id → ver 1 세력 정의(G.FACTIONS 안의 같은 객체)
const NEW_IDS = W.NEW.map(f => f.id);
const MANAGED = new Set(W.KEEP.concat(NEW_IDS));
const ORIG_N = {}; // 사건이 바꾸는 이름을 되돌릴 때 쓴다
(function patchData() {
  for (const f of G.FACTIONS) FDEF[f.id] = f;
  for (const [id, p] of Object.entries(W.PATCH)) { const f = FDEF[id]; if (!f) continue; for (const [k, v] of Object.entries(p)) { if (v === null) delete f[k]; else f[k] = v; } }
  if (G.ALLIANCE_MEMBERS) Object.assign(G.ALLIANCE_MEMBERS, W.UNION_MEMBERS);
  G.UNION_LEFT = (P, fid) => { const X = P.world && P.world.v2; return !!(X && X.firedSet && X.firedSet.sado_split != null) && W.UNION_MEMBERS.sado.includes(fid); }; // 1535년 흑수방·철혈방·혈랑문이 련을 떠난다
  const tpl = { sect: FDEF.zhongnan, gang: FDEF.tiexue, clan: FDEF.namgung, guard: FDEF.jinyiwei };
  for (const d of W.NEW) {
    if (FDEF[d.id]) continue;
    const t = tpl[d.lad] || FDEF.zhongnan, f = Object.assign({ fall: 0, entry: t.entry, rules: d.lad === 'gang' ? ['배신 금지'] : t.rules, style: Object.assign({}, t.style, { n: 0, fixed: [] }) }, d);
    G.FACTIONS.push(f); FDEF[f.id] = f;
  }
  for (const id of MANAGED) if (FDEF[id]) ORIG_N[id] = FDEF[id].n;
  for (const o of W.ORIGINS) if (!G.ORIGINS.some(x => x.id === o.id)) G.ORIGINS.push(o);
  // ver 2 세계에 없는 세력은 목록에서 고를 수 없게 한다. id로 찾는 것(find)은 남겨 v1 코드가 멈추지 않게 한다.
  for (const id of W.DROP) if (FDEF[id]) FDEF[id].v2drop = true;
  const A = Array.prototype, live = f => !(f && f.v2drop);
  // slice도 거른다: 세력 소개 목록(LIFE.FAC_BY_LEN)이 slice로 떠서 떨어진 v1 세력(오독문)의 본거지·종류로 바뀐 이름(만사곡)을 소개했다(원장 L-A415)
  for (const m of ['filter', 'map', 'forEach', 'some', 'every', 'reduce', 'flatMap', 'slice']) {
    Object.defineProperty(G.FACTIONS, m, { configurable: true, writable: true, value: function (...a) { return A[m].apply(A.filter.call(this, live), a); } });
  }
  G.FACTIONS[Symbol.iterator] = function () { return A.filter.call(this, live)[Symbol.iterator](); };
})();
// v1 글 안에 박힌 옛 세력 이름을 ver 2 세계의 이름으로 바꾼다
const SUB = Object.entries(W.GONE_SUB).sort((a, b) => b[0].length - a[0].length);
// 날씨 머리말 뒤에 붙는 고을 소리 한 마디(솔바람이 분다 등)는 뺀다. 이벤트마다 머리말이 두 문장씩 늘어지지 않게(2026-12-10 사용자 QA: 글이 쓸데없이 길다)
const AMBIENT = ['솔바람이 분다.', '산새도 울지 않는다.', '골짜기에 물소리가 울린다.', '물비린내가 난다.', '사공들의 노랫소리가 들린다.', '저잣거리가 시끌벅적하다.', '관아의 북소리가 들린다.', '주루마다 등불이 걸렸다.', '장꾼들이 오간다.', '개 짖는 소리만 들린다.', '모래바람이 분다.', '말 울음소리가 멀리서 들린다.'];
function scrubText(t) { if (typeof t !== 'string') return t; for (const [a, b] of SUB) if (t.includes(a)) t = t.split(a).join(b); for (const a of AMBIENT) if (t.includes(a + ' ')) t = t.split(a + ' ').join(''); return t; }
// v1 이름 생성기가 우연히 ver 2 인물과 같은 이름을 지으면, 받침이 같은 다른 이름으로 바꾼다(조사가 어긋나지 않게)
const hasJong = ch => { const c = ch.charCodeAt(0) - 0xAC00; return c >= 0 && c < 11172 && c % 28 !== 0; };
// 도호·법명(학송자·옥명 진인·현공 대사)이 고정 인물 이름과 겹치면 배분자와 꼬리는 두고 가운데 글자만 바꾼다. 속명으로 바꾸면 도가 문파 어른이 속명으로 나왔다(2026-12-14)
function freshDharma(P, b) {
  const f = b.fid && FDEF[b.fid], m = String(b.name).match(/^(.)(.)( 진인| 도장| 대사|자)?$/);
  if (!f || !m || !['불', '도'].includes(f.rel)) return null;
  const pool = G.NAMER.seconds(f.rel, m[1]).filter(c => c !== m[2]);
  if (!pool.includes(m[2]) && !(f.rel === '불' ? G.NAME_STYLE.monk.second : G.NAME_STYLE.taoist.second).includes(m[2])) return null;
  for (let i = 0; i < 40; i++) { const c = pool[Math.floor(P.R() * pool.length)], nm = m[1] + c + (m[3] || ''); if ((m[3] || hasJong(c) === hasJong(m[2])) && !BY_NAME[nm] && !PEER_NAME[nm] && !(P.bonds || []).some(x => x !== b && x.name === nm)) return nm; }
  return null;
}
function freshName(P, old) {
  const want = hasJong(old.slice(-1));
  return G.NAMER.person(P.R, { sex: P.R() < 0.5 ? 'm' : 'f', sur: G.NAMER.surnameOf(old), strict: true, bad: nm => hasJong(nm.slice(-1)) !== want || nm === old });
}
// v1이 지은 사문 동료와 어릴 적 동무 자리에 설계한 또래를 앉힌다(성별과 이름 끝 받침이 같은 사람으로, 조사가 어긋나지 않게)
const MATE_ROLE = /^(동료|같은 항렬 동문|같은 반 (?:사제|사매|사형|사저)|사제|사형|사저|사매|이대 사형|동기|동문)$/, KID_ROLE = /^(동무|어릴 적 동무|어릴 적 골목대장|골목대장)$/;
function castPeer(P, X, b) {
  b._v2cast = true;
  const rc = P.v2.castY || (P.v2.castY = {}); const used = new Set((P.bonds || []).filter(x => x.v2id).map(x => x.v2id).concat(Object.keys(rc).filter(k => rc[k] >= P.year - 1))), by = P.year - P.age;
  const ok = q => !V2.isPlayer(P, q.id) && !used.has(q.id) && X.people[q.id] && X.people[q.id].diedY == null && q.born <= P.year - 6 && (q.sex === (b.sex || 'm')) && hasJong(q.name.slice(-1)) === hasJong(b.name.slice(-1));
  let pool = [];
  if (MATE_ROLE.test(b.role || '') && P.member) pool = PEERS.filter(q => q.fid === P.member.fid && Math.abs(q.born - by) <= 6 && ok(q));
  else if (KID_ROLE.test(b.role || '') && CHILD_PEERS[P.v2.start]) pool = PEERS.filter(q => CHILD_PEERS[P.v2.start](q) && Math.abs(q.born - by) <= 4 && ok(q));
  if (!pool.length) return;
  const q = pool.sort((x, y) => strHash(x.id + P.seed) - strHash(y.id + P.seed))[0], old = b.name;
  rc[q.id] = P.year;
  b.name = q.name; b.v2id = q.id; b.v2peer = true; b.peer = true; b.fid = q.fid; b.org = (FDEF[q.fid] || {}).n;
  if (q.want) b.want = q.want; if (q.personality) { b.persona=q.personality; b.temper=q.personality; } if (q.looks) b.lookTxt = q.looks; /* 생김새 글은 따로 둔다. 예전에는 숫자 생김새(engine/relationships/looks.js)를 글로 덮어 고백 판정 문턱이 NaN이 됐다(2026-12-24) */
  for (const c of P.log.slice(-2)) for (const l of c.lines || []) if (l && typeof l.t === 'string' && l.t.includes(old)) l.t = swapName(l.t, old, q.name);
}
// 도가·불가 문파의 고정 인물 사형제도 그 산에서는 도호·법명으로 부른다(2026-12-15 사용자). 속명은 b.secular에 두고 그림은 속명으로 찾는다.
// 이름 끝 받침이 속명과 같은 도호를 골라 조사가 어긋나지 않게 하고, 그 뒤 글에 나오는 속명은 도호로 바꿔 쓴다(P.v2.dharmaOf)
function peerDharma(P) {
  const m = P.member; if (!m || !P.dharma || !LIFE.sectKinName) return;
  const map = P.v2.dharmaOf = P.v2.dharmaOf || {};
  for (const b of P.bonds || []) {
    // 또래로 앉힌 사람(castPeer)만. 장문인·장로처럼 처음부터 도호로 정해 둔 어른은 그대로다
    if (!b || !b.v2id || !b.v2peer || b.v2id === 'pr_yeon_bihong' /* 제 이름으로 불리려는 사람이라 대본이 모두 속명을 쓴다 */ || b.secular || b.fid !== m.fid || b.alive === false) continue;
    let best = null;
    for (let i = 0; i < 12; i++) { const t = { name: b.name, sex: b.sex, fid: b.fid }; LIFE.sectKinName(P, t, b.role || '같은 반 사형'); if (t.name === b.name) break; const free = t.name !== P.dharma && !(P.bonds || []).some(x => x !== b && x.name === t.name); /* 내 도호와 같은 이름은 주지 않는다(2026-12-15 QA: 도청하가 내 도호 「옥화」를 받았다) */ if (!free) continue; if (!best) best = t; if (hasJong(t.name.slice(-1)) === hasJong(b.name.slice(-1))) { best = t; break; } }
    if (!best) continue;
    const old = b.name; b.secular = old; b.name = best.name; if (best.dharmaGen != null) b.dharmaGen = best.dharmaGen; map[old] = best.name;
    for (const c of P.log.slice(-2)) for (const l of c.lines || []) if (l && l.cls !== 'world' && typeof l.t === 'string' && l.t.includes(old)) l.t = swapName(l.t, old, best.name);
  }
}
// 어릴 적 동무·사문 동료 자리는 만들어지는 그때 고정 인물로 앉힌다. 물음에 「갈비천」으로 나온 동무가 해가 바뀐 뒤 기록에서 「나한웅」으로 바뀌었다(2026-12-15 정독)
LIFE.onNpc = function (P, n) { const X = P.world && P.world.v2; if (!X || !P.v2 || !n || !n.name || n.v2id || n._v2cast) return; if (MATE_ROLE.test(n.role || '') || KID_ROLE.test(n.role || '')) castPeer(P, X, n); };
function fixNames(P) {
  const X = P.world && P.world.v2; if (!X) return;
  const alias = P.v2.alias = P.v2.alias || {};
  for (const b of P.bonds || []) if (b && b.name && !b.v2id && !b._v2cast && (MATE_ROLE.test(b.role || '') || KID_ROLE.test(b.role || ''))) castPeer(P, X, b);
  peerDharma(P);
  for (const b of P.bonds || []) {
    if (!b || !b.name || b.v2id || b.v2peer || !(BY_NAME[b.name] || PEER_NAME[b.name])) continue;
    /* 같은 이름의 다른 사람에게 옛 대역 이름을 다시 주지 않는다: 고정 인물과 이름이 겹친 사람마다 같은 대역(옥학)을 받아 한 생에 「옥학」이 넷이 되었다(2026-12-15 회귀 #28) */
    const taken = x => !x || x === P.dharma || (P.bonds || []).some(o => o !== b && o.name === x);
    let nm = null; for (let k = 0; k < 8 && taken(nm); k++) nm = freshDharma(P, b) || freshName(P, b.name); if (taken(nm)) continue;
    alias[b.name] = nm; const old = b.name; b.name = nm;
    for (const c of P.log.slice(-2)) for (const l of c.lines || []) if (l && l.cls !== 'world' && typeof l.t === 'string' && l.t.includes(old)) l.t = swapName(l.t, old, nm);
  }
}
// 한 생에 같은 문장이 거듭 나오면 말을 바꾸고, 너무 잦으면 줄인다(v1 요약 줄이 백 년 동안 그대로 되풀이되지 않게)
const VARY = [
  [/^이해에는 「(.+)」 수련에 매달렸다\.$/, ['한 해 내내 「$1」 수련을 붙들었다.', '「$1」의 다음 고비를 두드리며 한 해를 보냈다.', '올해도 「$1」 수련이었다. 몸이 먼저 길을 기억한다.', '「$1」 수련으로 또 한 해가 갔다.']],
  [/^앞으로 (.+) 해, (.+)\.$/, ['그로부터 $1 해, $2.', '다시 $1 해, $2.', '이번에도 $1 해, $2.']],
  [/^다만 혼자 붙든 구결이라 .+$/, ['이번에도 혼자 붙든 구결이다. 깨친 데까지만 익힌다.', '혼자 붙든 구결이라 한 걸음씩 간다.']],
  [/^【이번 달 할 일】 (\d+)월, (.+?)\. 해 볼 만한 일이 (.+) 있다\. 하나만 고를 수 있다\.$/, ['【이번 달 할 일】 $1월, $2. 손댈 만한 일이 $3 보인다. 하나만 고른다.', '【이번 달 할 일】 $1월, $2. 할 만한 일이 $3 있다.']],
  [/^정사가 다르다\. 저쪽은 나를 마도의 무리로 본다\.$/, ['길이 다르다. 저쪽 눈에 나는 마도의 무리다.', '정사가 갈린다. 저쪽은 나를 믿지 않는다.']],
];
const PREFIX = ['또 ', '이번에도 ', '여느 해처럼 ', '어김없이 '];
function varyLine(P, l) {
  const t = l.t; if (!t || t.length <= 10 || l.cls === 'opts' || l.cls === 'pick') return true;
  const seen = P.v2.seenT = P.v2.seenT || {}; const n = seen[t] = (seen[t] || 0) + 1;
  if (n <= 3) return true;
  const out = nt => { const c = seen['\u0001' + nt] = (seen['\u0001' + nt] || 0) + 1; if (c > 4) return false; l.t = nt; return true; }; // 바꾼 문장도 다섯 번을 넘기지 않는다
  for (const [re, alts] of VARY) if (re.test(t)) {
    if (n > 3 + alts.length * 4) return false;
    return out(t.replace(re, alts[(n - 4) % alts.length]));
  }
  if (n > 3 + PREFIX.length * 3 || /^["“'▸]/.test(t)) return false;
  const m = t.match(/^(【[^】]*】\s*)?(.*)$/s);
  return out((m[1] || '') + PREFIX[(n - 4) % PREFIX.length] + m[2]);
}
// 이미 죽은 ver 2 인물의 이름이 v1 글에 산 사람처럼 나오면 이름만 같은 다른 사람이다. 다른 이름을 준다
const MEMORY = /생전|옛|죽은|돌아가신|무덤|유품|전설|남긴|추모|기리|제사|떠난|잃은|죽었|숨졌|세상을 떠|최후|마지막|입적|위패|영전|일기|먼저 갔다|뒤를 이어|의 일로/;
const NAME_RE = {};
function nameIn(t, n) {
  const re = NAME_RE[n] = NAME_RE[n] || new RegExp(`(?<![가-힣])${n}(?:님|씨)?(?:이|가|은|는|을|를|과|와|의|에게|도|만|께|에서|이다|이었다|이라|이여|아|야|으로|로|에|께서|처럼|하고|이나|나|부터|까지|조차|마저|뿐|보다|한테|이란|란|이며|며|이고|고)?(?![가-힣])`);
  return re.test(t);
}
// 이름은 낱말째로만 바꾼다. 글자째 바꾸면 더 긴 이름 속의 같은 글자까지 바뀌어 「남궁명평」이 「남소영평」이 되었다(원장 L-A111)
function swapName(t, old, nm) { nameIn('', old); return t.replace(new RegExp(NAME_RE[old].source, 'g'), m => nm + m.slice(old.length)); }
function deadNamesake(P, l) {
  const X = P.world && P.world.v2; if (!X || l.cls === 'world' || MEMORY.test(l.t)) return;
  const alias = P.v2.alias = P.v2.alias || {};
  for (const p of ALL_NAMED) {
    const q = X.people[p.id], d = q && q.diedY != null ? q.diedY : p.died;
    if (d == null || P.year <= d + 1 || !nameIn(l.t, p.name)) continue;
    const nm = alias[p.name] || freshName(P, p.name); if (!nm) continue;
    alias[p.name] = nm; l.t = l.t.replace(new RegExp(NAME_RE[p.name].source, 'g'), m => nm + m.slice(p.name.length));
    for (const b of P.bonds || []) if (b.name === p.name && !b.v2id) b.name = nm;
  }
}
// ver 1의 '강호 소문' 가운데 1490년 세계의 정해진 사실(화경에 오른 사람, 자리, 세가의 후계)과 부딪치는 것은 버린다.
// 화경과 자리는 v2/data/people.js가 정하고, 그 소식은 연대기 사건으로 따로 들린다
const OFF_CANON = /^강호 소문: .*(화경에 올랐다는 소문|총채주가 바뀌었다|소가주가 마교 여인과|가주가 후계를 정하지 못한 채|장문인이 폐관에 들었다|은퇴를 선언했다)/;
// 사문의 스승·사형제가 하루아침에 표두·장궤·객잔 주인이 되었다는 소식(ver 1 인물 삶)은 사문 안의 사람에게 맞지 않는다(2026-12-10 QA: 소림 승려 스승이 표두가 되었다)
const OFF_TIE = /^소식: (스승|사부|사숙|사백|사형|사저|사제|사매) \S+ ?(대사)? ?[이가]? ?.*(표두|장궤|객잔|상단|전장|뱃사공|포쾌|관원|산적)[^.]*되었다/;
const offCanon = t => { const x = String(t).replace(/<[^>]+>/g, ''); return OFF_CANON.test(x) || OFF_TIE.test(x); };
// 글 줄이기(2026-12-10 사용자: 쓸데없이 긴 글). ver 1 파일은 그대로 두고 ver 2가 보여 주는 글만 다듬는다.
// 1) 고른 뒤 기록에 붙는 【제목】 본문 줄이 바로 뒤에 같은 본문으로 또 나오면 앞의 것을 지운다
const plainS = t => String(t || '').replace(/<[^>]+>/g, '').trim();
function dupQ(ls, k) {
  const l = ls[k]; if (!l || l.cls !== 'qtext') return false;
  if (/^【(이번 달 할 일|앞으로 몇 해|올해 찾아갈 사람)/.test(plainS(l.t))) return true; // 메뉴의 물음(‘해 볼 만한 일이 세 가지 있다’)은 고른 줄과 고를 수 있던 길이 이미 말한다
  const body = plainS(l.t).replace(/^【[^】]*】\s*/, ''), head = body.slice(0, 24); if (head.length < 12) return false;
  for (let j = Math.max(0, k - 4); j <= Math.min(ls.length - 1, k + 4); j++) if (j !== k && ls[j] && ls[j].cls !== 'qtext' && plainS(ls[j].t).includes(head)) return true;
  return false;
}
// 2) 날씨·계절 머리말("보름달이 유난히 밝은 밤.")과 시대 머리말("전란 소식이 끊이지 않는다.")은 시대 줄과 달 이름이 이미 말해 준다. 긴 글에서는 뺀다
const SCENE_CUT = () => SCENE_CUT.l || (SCENE_CUT.l = (LIFE.SCENE_PH || []).filter(x => x.length >= 6).sort((a, b) => b.length - a.length));
function trimScene(t) {
  if (typeof t !== 'string' || t.length < 60) return t;
  for (const ph of SCENE_CUT()) if (t.includes(ph + ' ')) t = t.split(ph + ' ').join('');
  return t;
}
function scrubLog(P) {
  // 세력 없는 출신은 ver 1이 지역의 아무 고을에서 태어나게 한 뒤 집을 옮긴다. 태어난 곳 줄을 시작점의 고을로 맞춘다
  if (P.v2 && !P.v2.bornFix && P.log && P.log.length) {
    P.v2.bornFix = true; const st = V2.startOf(P) || {}, pl = !st.fid && G.PLACES2[st.home];
    if (pl) for (const l of P.log[0].lines || []) if (typeof l.t === 'string') l.t = l.t.replace(/^[^.<,]+\.(?= )/, `${pl.r} ${pl.n}.`);
  }
  if(P.v2&&P.world?.v2&&!P.world.v2.seatIdentityVersion){
    const X=P.world.v2;X.year=P.year;
    for(const[fid,seat]of Object.entries(X.seat))if(seat&&!seat.pid&&PEOPLE.some(p=>p.fid===fid&&isHeadSeat(p.seat)&&alive(X,p.name)&&P.year-p.born>=25))X.seat[fid]=null;
    seats(P.world,P.year);X.seatIdentityVersion=1;
  }
  if (P.v2) fixNames(P);
  const L = P.log; if (!L || !L.length) return;
  for (let i = Math.max(0, L.length - 2); i < L.length; i++) {
    const c = L[i], ls = c.lines || []; let k = c._v2s || 0;
    for (; k < ls.length; k++) {
      const l = ls[k]; if (!l || typeof l.t !== 'string') continue;
      l.t = scrubText(l.t);
      if (P.v2) deadNamesake(P, l);
      if (P.v2 && P.v2.dharmaOf && l.cls !== 'world') for (const o in P.v2.dharmaOf) if (l.t.includes(o)) l.t = swapName(l.t, o, P.v2.dharmaOf[o]);
      if (l.keep) continue; // 방금 고른 길의 결과(v4/four.js tell)는 전에 본 글이어도 지우지 않는다
      if (P.v2 && (!varyLine(P, l) || offCanon(l.t) || dupQ(ls, k))) { ls.splice(k, 1); k--; continue; }
      // 한 생에 같은 문장이 두 번 찍히지 않는다(2026-12-10 사용자: 무의미한 반복이 없어야 한다). 선택 표시와 짧은 줄은 그대로 둔다
      if (P.v2 && l.t.length >= 25 && !/^(▸|고를 수 있던 길|\d+년|【)/.test(l.t)) { const sl = P.v2.seenLine = P.v2.seenLine || {}; const key = l.t.replace(/<[^>]+>/g, '').slice(0, 90); if (sl[key]) { ls.splice(k, 1); k--; continue; } sl[key] = 1; }
      if (P.v2) l.t = trimScene(l.t);
      if (P.v2 && /^고를 수 있던 길:/.test(l.t) && /수소문한다/.test(l.t) && P.member && !HAULERS.includes(P.member.fid)) { const rest = l.t.replace(/^고를 수 있던 길:\s*/, '').split(' · ').filter(w => !/수소문한다/.test(w)); if (!rest.length) { ls.splice(k, 1); k--; continue; } l.t = '고를 수 있던 길: ' + rest.join(' · '); }
    }
    c._v2s = k;
  }
}

// ---------- 사람 ----------
const PEOPLE = G.V2_PEOPLE;
const BY_NAME = {}; for (const p of PEOPLE) if (!BY_NAME[p.name]) BY_NAME[p.name] = p;
const BY_ID = {}; for (const p of PEOPLE) BY_ID[p.id] = p;
const PEERS = G.V2_PEERS || [];
const PEER_ID = {}; for (const q of PEERS) PEER_ID[q.id] = q;
const ALL_NAMED = PEOPLE.concat(PEERS);
const PEER_NAME = {}; for (const q of PEERS) PEER_NAME[q.name] = q;
// 1490년 무렵 수장: 문서의 자리 글이 수장 자리로 시작하는 사람(태상·부·전대는 뺀다)
const HEAD_WORD = /^(장문인|방장|방주|가주|문주|궁주|곡주|장주|총표파자|총채주|련주|맹주|도지휘사|제독|총교두|법왕)(?![가-힣])/;
function isHeadSeat(s) { if (!s || /태상|부방주|부문주|전대|물러/.test(s)) return false; return HEAD_WORD.test(s.trim()) || /, (장문인|가주|방주|궁주|문주)(?![가-힣])/.test(s); }
// 경지: 문서의 일생에 "N년 … 화경에 이른다"가 있으면 그 해부터 화경, 1490년 경지가 있으면 그 경지
function hwaYear(p) { for (const l of p.life || []) { const m = l.match(/(1\d\d\d)년(?:(?!1\d\d\d년)[^.])*?화경(?:의 [가-힣]+)?에 (?:이른다|오른다|든다|닿는다|이르|오르)/); if (m) return +m[1]; } return null; }
for (const p of PEOPLE) { p.hwa = hwaYear(p); } // 글에 해가 둘이면 화경에 가까운 해를 읽는다. 글에 해가 없는 사람은 v2/data/hwa_stages.js가 채운다
// 초기 배치는 문서의 1490년 경지·숙련을 우선한다. 나이는 상한이며 깨달음을 지급하지 않는다.
// 설계가 정한 경지. 이 생에서 실제로 겪은 일을 더한 지금의 경지는 아래 realmAt이 돌려준다(v2/engine/systems/growth.js)
function designRealm(p, y) {
  const lb = LIFE.BORN && LIFE.BORN.realm(p.id, y); if (lb) return lb.realm; // 주연의 경지는 설정표(leads.js arts.realms)가 정한다
  const age = y - p.born; if (age < 6) return 0;
  const curve = age < 10 ? 1 : age < 15 ? 2 : age < 22 ? 3 : age < 35 ? 4 : 5;
  if (['진무량', '독고무', '혁무진'].includes(p.name)) {
    const entered = { 진무량: 1485, 독고무: 1488, 혁무진: 1480 }[p.name];
    return y >= entered ? 7 : Math.min(6, curve);
  }
  if (p.hwa) return y >= p.hwa ? 6 : Math.min(5, curve);
  if (p.realm1490 != null && y >= 1490 && p.born < 1475) return p.realm1490;
  if (p.realm && y >= 1490 && p.born < 1475) return Math.min(6, p.realm);
  return Math.min(p.realm || 5, curve);
}
function designStage(p, y) {
  const lb = LIFE.BORN && LIFE.BORN.realm(p.id, y); if (lb) return lb.stage;
  const r = designRealm(p, y); if (r < 4) return 0;
  // 화경의 숙련은 명부와 연표가 정한다(v2/data/hwa_stages.js)
  if (r === 6 && p.stages) { let g = 0; for (const [at, v] of p.stages) if (y >= at || at === 1490) g = v; return g; }
  // 1490년 기록 이후에 단지 나이가 들었다는 이유로 다음 숙련을 주지 않는다.
  if (p.realm1490 === r && y >= 1490 && p.stage1490 != null) return p.stage1490;
  // 확정된 돌파 해에는 언제나 초입. 이후 숙련은 사건·수련이 누적시킨다(growth.js의 d).
  return 0;
}
const designAt = (p, y) => designRealm(p, y) * 3 + designStage(p, y);
// 지금 도는 생의 올해라면 그 생에서 겪은 몫까지 본다. 다른 해를 물으면 설계만 답한다
const liveCell = (p, y) => { const P = LIFE._curP; return LIFE.GROW && P && P.v2 && P.year === y && P.world && P.world.v2 && P.world.v2.year === y ? LIFE.GROW.cellOf(P, p.id, y) : null; };
function realmAt(p, y) { const c = liveCell(p, y); return c == null ? designRealm(p, y) : Math.floor(c / 3); }
function stageAt(p, y) { const c = liveCell(p, y); return c == null ? designStage(p, y) : c % 3; }
function applyNamedRank(n, p, y) {
  if (LIFE.GROW && LIFE._curP && LIFE._curP.year === y) { LIFE.GROW.sync(LIFE._curP, n); return; }
  const realm = realmAt(p, y), stage = stageAt(p, y);
  if ((n.realm || 0) < realm) { n.realm = realm; n.stage = stage; n.capR = Math.max(n.capR || 0,realm); }
  else if (n.realm === realm) n.stage = Math.max(n.stage || 0, stage);
}
V2.stageAt = stageAt; V2.designAt = designAt;
V2._nameIn = nameIn;
V2.realmAt = realmAt;

// 죽음이 매인 사건(자연사·병사·입적은 매이지 않는다)
function deathTie(p) {
  if (p.died == null) return null;
  if (['kongtong', 'v2_jincheng'].includes(p.fid) && p.died === 1512) return 'kongtong_siege'; if (['kunlun', 'v2_jishi'].includes(p.fid) && p.died === 1513) return 'kunlun_fall'; // 산문이 무너지는 날에 매인 죽음
  if (['진무량', '독고무', '혁무진'].includes(p.name)) return 'dancheon';
  if (/자연사|병사|입적|행방불명/.test(p.end || '') && !/단천협|천산/.test(p.end || '')) return null;
  // 1516년에는 단천협(가을)과 천산 토벌(겨울)이 함께 있다. 끝 글로 가른다. 단천협의 상처로 이듬해 죽은 사람도 단천협에 매인다
  if (/천산/.test(p.end || '') && p.died >= 1516 && p.died <= 1517) return 'tianshan_raid';
  if (/단천협|삼신단천/.test(p.end || '') && p.died >= 1516 && p.died <= 1518) return 'dancheon';
  for (const [a, b, id] of W.DEATH_TIE) if (p.died >= a && p.died <= b) return id;
  return null;
}
for (const p of PEOPLE) p.tie = deathTie(p);
// 매인 사건이 밀리면 죽음도 그만큼 밀린다
const dieBase = 1516, dieY = (X, p) => p.died == null ? null : p.died + (p.tie && LIFE.FRONT && LIFE.FRONT.CHAIN.has(p.tie) ? LIFE.FRONT.docLag(X, p.tie) : 0);
const causeOf = p => /단천협|삼신단천/.test(p.end || '') ? 'dancheon' : /자연사|병사|입적/.test(p.end || '') ? 'old' : p.tie || 'old';

// ---------- 큰 사건 ----------
const BIG = W.BIG.slice().sort((a, b) => a.y - b.y || a.s - b.s);
const BIG_ID = {}; for (const b of BIG) BIG_ID[b.id] = b;

// ---------- 세계 ----------
let CUR = null; // 지금 만드는 생({seed, start})
const V2WS = {};
V2WS.create = function (opts) {
  const keepA = G.ANCHORS; G.ANCHORS = [];
  const ctx = V1WS.create(Object.assign({}, opts, { seed: (CUR && CUR.seed) || opts.seed, canon: true, named: [], founders: {}, extra: [] }));
  G.ANCHORS = keepA;
  for (const f of ctx.list) {
    f.endY = null; f.fallY = null;
    if (f.bang) { f.restY = 1e9; f.sched = null; continue; }
    const def = f.def, lo = def.from ? def.from[0] : -500;
    f.sched = (MANAGED.has(f.id) || (!W.DROP.includes(f.id) && lo <= 1489 && !def.union && !(def.to && def.to[1] < 1490))) ? 1489 : null;
    if (W.DROP.includes(f.id)) f.sched = null;
  }
  ctx.year = 1489;
  const seed = (CUR && CUR.seed) || opts.seed || 1;
  const X = ctx.v2 = { seed, year:1489, seatIdentityVersion:1, start: CUR && CUR.start, people: {}, seatLog: {}, stateLog: {}, fired: [], firedSet: {}, skipped: {}, broken: [], seat: {}, titles: {}, dyn: {}, state: {}, P: CUR && CUR.P };
  enroll(X, 1489); return ctx;
};
// 사람 명부. 자료에 사람이 늘면 그 전에 저장한 생의 세상에는 그 사람이 없다. 해마다 먼저 빈자리를 채운다(2026-12-31: 저웅의 아우가 생긴 뒤 옛 저장이 이듬해로 넘어가지 못했다)
function enroll(X, y) {
  for (const p of PEOPLE) if (!X.people[p.id]) X.people[p.id] = { id: p.id, name: p.name, born: p.born, diedY: p.born > y || p.died == null || p.died > y ? null : p.died, cause: p.died != null && p.died <= y ? 'old' : null, alt: null };
  for (const q of PEERS) if (!X.people[q.id]) X.people[q.id] = { id: q.id, name: q.name, born: q.born, diedY: null, cause: null, alt: null, peer: true };
}
V2WS.runTo = function (ctx, year) { while (ctx.year <= year) V2WS.step(ctx); return ctx; };
V2WS.step = function (ctx) {
  const y = ctx.year, X = ctx.v2;
  const keepA = G.ANCHORS; G.ANCHORS = [];
  if (!X || y <= 1489) { V1WS.step(ctx); G.ANCHORS = keepA; if (X) initManaged(ctx); return; }
  // ver 2가 굴리는 세력은 ver 1의 흥망·전쟁·수장 교체에서 뺀다
  const all = ctx.list; ctx.list = all.filter(f => !MANAGED.has(f.id));
  try { V1WS.step(ctx); } finally { ctx.list = all.concat(ctx.list.filter(f => !all.includes(f))); G.ANCHORS = keepA; }
  scrubNames(ctx, y); enroll(X, y - 1);
  v2Year(ctx, y);
  if (LIFE.SECTS) LIFE.SECTS.step(ctx); // 작은 문파의 한살이(v2/engine/world/house.js)
  if (LIFE.GROW) LIFE.GROW.world(ctx, y); // 세계의 사람도 한 해를 산다(v2/engine/systems/growth.js)
};
for (const k of ['snapshot', 'addFaction', 'subjugate', 'crush', 'hero']) V2WS[k] = function (ctx, ...a) { return V1WS[k](ctx, ...a); };
V2WS.START = V1WS.START; V2WS.END = V1WS.END;
// 주인공이 세력을 꺾으면 그 일은 큰 흐름을 바꾼 것이다
V2WS.subjugate = function (ctx, l, w, y) { if (MANAGED.has(l) && ctx.v2) ctx.v2.broken.push({ y, k: 'subjugate', f: l }); return V1WS.subjugate(ctx, l, w, y); };
V2WS.crush = function (ctx, l, w, y, m) { if (MANAGED.has(l) && ctx.v2) ctx.v2.broken.push({ y, k: 'crush', f: l }); if (MANAGED.has(l) && ['league', 'sado', 'demon'].includes(l) && m === 'wipe') m = 'ruin'; return V1WS.crush(ctx, l, w, y, m); };

// ver 1이 새로 세운 군소 문파의 이름이 ver 2 세력이나 없는 세력과 겹치면 고을 이름으로 바꾼다
const TAKEN = new Set(G.FACTIONS.filter(f => MANAGED.has(f.id)).map(f => f.n));
function scrubNames(ctx, y) {
  for (const f of ctx.list) {
    if (!f.generated || f._v2ok) continue; f._v2ok = true;
    const bad = TAKEN.has(f.n) || W.GONE_NAMES.some(n => f.n.includes(n)) || f.t === '마' || f.t === '암';
    if (!bad) continue;
    const old = f.n, pl = (G.PLACES2[f.home || f.def.at] || {}).n || '산골';
    f.n = f.def.n = pl.slice(0, 2) + (f.t === '마' || f.t === '암' ? '회' : f.n.slice(-1) === '방' ? '방' : '문');
    if (f.t === '마' || f.t === '암') f.t = f.def.t = '사';
    for (const e of ctx.ev) if (e.y >= y - 1 && typeof e.t === 'string' && e.t.includes(old)) e.t = e.t.split(old).join(f.n);
  }
}

// 또래의 생사: 정해진 끝이 없다. 그해 그 편이 휘말린 전쟁과 나이로 시드가 정한다
const WAR_RISK = [ // [사건 id, 편, 나이 하한, 확률]
  ['yeolsa_war', '마', 20, 0.08], ['potala_war', '마', 20, 0.06], ['bingung_war', '마', 20, 0.08],
  ['war1', '정', 20, 0.06], ['war1', '마', 20, 0.06], ['kunlun_fall', '정', 20, 0.05], ['tongguan_fall', '정', 20, 0.06],
  ['sado_war', '사', 20, 0.08], ['sado_war', '정', 20, 0.05], ['yangtze_front', '정', 20, 0.05], ['tongguan_lost', '마', 20, 0.05],
  ['dancheon', '정', 30, 0.35], ['dancheon', '마', 30, 0.35], ['dancheon', '사', 30, 0.2], ['dancheon', '정', 20, 0.1], ['dancheon', '마', 20, 0.1],
  ['tianshan_raid', '마', 10, 0.3], ['tianshan_raid', '정', 20, 0.06], ['pursuit', '마', 20, 0.1], ['court_intervenes', '마', 20, 0.05],
  ['night_slain', '정', 20, 0.06], ['night_saved', '정', 20, 0.03], ['yueyang_fall', '사', 20, 0.08], ['end_none', '정', 20, 0.15], ['end_none', '사', 20, 0.15], ['end_blood', '정', 20, 0.15], ['end_blood', '사', 20, 0.12],
  ['rout', '정', 20, 0.04], ['rout', '사', 20, 0.04], ['rout', '마', 20, 0.15], ['end_back', '정', 20, 0.15], ['end_back', '사', 20, 0.15],
  ['end_turned', '정', 20, 0.03], ['end_turned', '사', 20, 0.03], ['end_turned', '마', 20, 0.06],
];
// 이름난 사람은 제 역할을 할 때까지 산다(2026-12-29 사용자: 영향력이 있고 만날 수 있어야 한다). 전에는 야율초·염소화가 서른 생 가운데 스물넷 넘게 1517년 전에 죽어 그 뒤 이야기가 없었다. 죽을 수는 있다
const LEAD_LIFE = { 주연: { war: 0.2, sick: 0.3, late: 9 }, 조연: { war: 0.5, sick: 0.4, late: 7 } };
function peerYear(ctx, y) {
  const X = ctx.v2, now = new Set(X.fired.filter(f => f.y === y).map(f => f.id));
  for (const q of PEERS) {
    const r = X.people[q.id]; if (!r || r.diedY != null || q.born > y) continue;
    const age = y - q.born, side = q.side === '일반' ? (q.fid && (FDEF[q.fid] || {}).t === '정' ? '정' : null) : q.side;
    // 경지가 높으면 늦게 늙는다. 화경에 든 도청하가 예순여섯에 늙어 죽으면 문서의 장문 자리가 빈다
    const cell = LIFE.GROW ? LIFE.GROW.cellAt(X, q.id, y) : 0, led = LEAD_LIFE[((G.V2_LEADS || {})[q.id] || {}).tier], late = Math.max(cell >= 18 ? 16 : cell >= 15 ? 8 : 0, led ? led.late : 0);
    let risk = age >= 60 + late ? (age - late - 55) * 0.012 : (age >= 45 ? 0.006 : 0.003) * (led ? led.sick : 1);
    // 열다섯이 넘으면 이대제자도 전선에 선다(2026-12-13 사용자). 직책 없는 젊은 축은 뒷줄에 서서 덜 죽는다
    for (const [id, sd, a0, p] of WAR_RISK) if (now.has(id) && sd === side && !((W.PEER_HOME || {})[q.id] && W.PEER_HOME[q.id] !== id) && (side === '마' ? age >= 15 : age >= (a0 === 20 ? 15 : a0))) risk += p * (side !== '마' && age < 30 ? 0.5 : 1) * Math.min(led ? led.war : 1, W.FALL && W.FALL.HEIR.includes(q.id) ? 0.12 : 1); // 다음 세대의 장문이 될 사람은 어른들이 뒷줄에 세운다
    if (LIFE.FALL && LIFE.FALL.spared(X, q.id, y)) continue; // 다음 세대의 장문은 제자리에 앉을 때까지 산다
    if (X.safe && X.safe[q.id] === y) continue; // 그해 누가 물러날 길을 열어 주었다
    const tie = (W.PEER_TIE || {})[q.id]; if (tie && now.has(tie.on) && !peerAlive(X, tie.by, y)) { r.diedY = y; r.cause = 'alone'; continue; } // 건져 줄 사람이 없었다
    if (hfrac(X.seed, y, strHash(q.id)) < risk) { r.diedY = y; r.cause = [...now].find(id => WAR_RISK.some(w => w[0] === id && w[1] === side)) || (age >= 60 ? 'old' : 'sick'); }
  }
}
function initManaged(ctx) {
  const X = ctx.v2;
  for (const id of MANAGED) {
    const f = ctx.F[id]; if (!f) continue;
    if (!f.alive) { f.alive = true; f.state = '정상'; f.foundY = 1489; f.pow = f.target * 0.6; }
    f.coh = 70; f.war = null; f.n = ORIG_N[id] || f.n; if (FDEF[id]) FDEF[id].n = ORIG_N[id] || FDEF[id].n;
    X.state[id] = '정상';
  }
  seats(ctx, 1489);
}

// ---------- 한 해 ----------
function alive(X, name) { const p = BY_NAME[name]; if (!p) return false; const q = X.people[p.id]; return !!q && q.diedY == null && !q.turned && p.born <= X.year; } // turned: 주인공 쪽으로 넘어간 사람은 옛 자리의 일을 하지 않는다(v2/engine/activities/leadev.js)
// 또래(peers.js)도 큰 사건의 조건이 된다. 내 쪽으로 넘어온 사람은 옛 자리의 일을 하지 않는다
function peerAlive(X, id, y) { const p = PEER_ID[id], q = X.people[id]; return !!p && !!q && q.diedY == null && !q.turned && p.born <= y; }
// 주연 장면에서 고른 일이 세계에 남기는 표시(대본의 ~ world:이름). 이름과 뜻은 v2/data/turning.js의 W.MARK. 표시는 이듬해부터의 큰 사건이 읽는다
V2.fire = (ctx, e, y) => fire(ctx, e, y); V2.alive = alive; V2.shaped = shaped;
V2.mark = function (P, k) { if (!W.MARK[k]) throw Error('세계 표시 이름: ' + k); const X = P.world && P.world.v2; if (!X) return; (X.mark = X.mark || {})[k] = P.year; };
// 큰 사건에 그 해의 사람들이 보탠 몫(e.plus). 조건이 맞는 것을 모두 잇는다. swap이면 글을 통째로 바꾼다
function plusOf(ctx, e) { return (e.plus || []).map((x, k) => condFail(ctx, x) ? -1 : k).filter(k => k >= 0); }
function shaped(e, ks) {
  if (!ks || !ks.length) return e;
  const r = Object.assign({}, e);
  for (const k of ks) { const x = e.plus[k]; if (!x) continue; for (const f of ['t', 'hear']) if (x[f]) r[f] = x.swap ? x[f] : `${r[f]} ${x[f]}`; if (x.spare) r.spare = (r.spare || []).concat(x.spare); if (x.safe) r.safe = (r.safe || []).concat(x.safe); }
  return r;
}
function condFail(ctx, e) {
  const X = ctx.v2, n = e.need || {};
  for (const nm of n.alive || []) if (!alive(X, nm)) return `${nm} 없음`;
  for (const id of n.peer || []) if (!peerAlive(X, id, X.year)) return `${id} 없음`;
  if (n.cell) for (const id in n.cell) if (LIFE.GROW.cellAt(X, id, X.year) < n.cell[id]) return `${id} 경지 모자람`; // 수장이 될 만한 경지. 벽 앞(열여섯 칸)까지 왔으면 자리를 물려받으며 넘는다
  for (const k of n.mark || []) if (!X.mark || X.mark[k] == null) return `${k} 고르지 않음`;
  for (const k of n.nomark || []) if (X.mark && X.mark[k] != null) return `${k} 고름`;
  for (const id of n.fac || []) { const f = ctx.F[id]; if (!f || !f.alive || X.state[id] === '멸문') return `${id} 없음`; }
  // 대신 난 휴전도 휴전이다. 다만 첫 대전 안의 사건은 제 앞 사건만 본다(v2/data/world.js W.INSTEAD)
  const sub = LIFE.FRONT && LIFE.FRONT.CHAIN.has(e.id) && e.y < 1518 ? {} : W.INSTEAD || {};
  for (const id of n.after || []) if (X.firedSet[id] == null && X.firedSet[sub[id]] == null) return `${id} 먼저 없음`;
  for (const id of n.unless || []) if (X.firedSet[id] != null) return `${id} 이미 있음`;
  // 천산이 무너진 뒤의 세상이 보는 것(v2/data/fall.js)
  for (const id in n.old || {}) { const y0 = X.firedSet[id] != null ? X.firedSet[id] : X.firedSet[sub[id]]; if (y0 == null || X.year - y0 < n.old[id]) return `${id} 뒤로 아직 이르다`; }
  if (n.gone && !(n.by && X.year >= n.by)) for (const nm of n.gone) if (alive(X, nm)) return `${nm} 아직 있음`;
  for (const c of n.fa || []) if (!LIFE.FALL || !LIFE.FALL.is(X, c)) return `${c} 아님`;
  return null;
}
function killP(ctx, pid, y, cause) {
  const X = ctx.v2, q = X.people[pid]; if (!q || q.diedY != null || V2.isPlayer(X.P, pid)) return false;
  q.diedY = y; q.cause = cause;
  const nm = (G.NAMED || []).find(n => n.v2id === pid); if (nm) nm.died = y;
  return true;
}
// 이름난 사람의 생사는 세계가 정한다. 내 인연이 되었다고 이름 없는 동료의 죽음에 뽑히지 않는다(2026-12-29: 여덟 생 가운데 셋에서 혁천기가 앞줄에 섰다가 죽어 그 뒤 전쟁이 없었다). 내가 고른 일로 죽는 것은 그대로다. 늙은 뒤에는 누구나 죽는다
V2.stays = (P, n) => { const X = P && P.world && P.world.v2, q = X && n && n.v2id && X.people[n.v2id]; return !!q && q.diedY == null && (n.age || 0) < 60 + 3 * (n.realm || 0) && (!!BY_ID[n.v2id] || !!(W.FALL && W.FALL.HEIR.includes(n.v2id))); };
V2.kill = function (P, pid, cause) { const w = P.world; if (!w || !w.v2) return; if (killP(w, pid, P.year, cause || 'player')) w.v2.broken.push({ y: P.year, k: 'kill', pid }); };
function setOwner(ctx, place, fid) {
  const prev = ctx.owner[place]; if (prev === fid) return;
  if (prev && ctx.F[prev]) ctx.F[prev].places = ctx.F[prev].places.filter(x => x !== place);
  ctx.owner[place] = fid; const f = ctx.F[fid]; if (f && !f.places.includes(place)) f.places.push(place);
}
// 세 편의 땅(v2/data/side.js W.LAND). 일어난 사건만 보고 고을의 주인을 맞춘다. 잃은 땅은 그전 주인에게 돌아간다
function landSync(ctx) {
  const X = ctx.v2, T = W.LAND; if (!X || !T) return; const own = {}, was = X.landWas = X.landWas || {}, my = X.P && X.P.force && X.P.force.wid;
  const take = o => { for (const f in o || {}) if (ctx.F[f] && ctx.F[f].alive && ctx.F[f].state !== '멸문') for (const p of o[f]) own[p] = f; };
  take(T.base); for (const s of T.step) if (X.firedSet[s.on] != null) { for (const f in s.lose || {}) for (const p in own) if (own[p] === f && (s.lose[f] === '*' || s.lose[f].includes(p))) delete own[p]; take(s.take); }
  const fr = LIFE.FRONT ? LIFE.FRONT.own(X) : {}; for (const p in fr) if (ctx.F[fr[p]] && ctx.F[fr[p]].alive) own[p] = fr[p]; // 판세에서 넘어간 고을
  for (const p of Object.keys(Object.assign({}, was, own))) { const now = ctx.owner[p] || null; if (my && now === my) continue;
    if (own[p]) { if (!(p in was)) was[p] = now; if (now !== own[p]) setOwner(ctx, p, own[p]); }
    else { const y0 = T.base.v2_yeolsa.includes(p) ? 'v2_yeolsa' : was[p], back = y0 && ctx.F[y0] && ctx.F[y0].alive ? y0 : null; /* 오아시스 도시는 교가 물러나면 열사궁에 돌아간다 */ if (now && now !== back && ctx.F[now]) ctx.F[now].places = ctx.F[now].places.filter(x => x !== p); if (back) setOwner(ctx, p, back); else delete ctx.owner[p]; delete was[p]; } }
}
const V1STATE = { 정상: '정상', 굴복: '정상', 준멸문: '몰락', 봉문: '봉문', 멸문: '멸문' };
function fire(ctx, e0, y) {
  const X = ctx.v2, ks = plusOf(ctx, e0), e = shaped(e0, ks);
  // 살아 돌아온 사람: 문서의 끝 대신 제 명을 산다
  for (const nm of e.spare || []) { const p = BY_NAME[nm], q = p && X.people[p.id]; if (q && q.diedY == null) q.alt = Math.max(y + 5, p.born + 76 + Math.floor(hfrac(X.seed, p.born, strHash(p.id)) * 12)); }
  for (const id of e.safe || []) (X.safe = X.safe || {})[id] = y;
  for (const nm of e.kill || []) { const p = BY_NAME[nm]; if (p) killP(ctx, p.id, y, e.id); }
  if (e.gods) {
    for (const nm of ['진무량', '독고무', '혁무진']) killP(ctx, BY_NAME[nm].id, y, 'mutual');
    for (const p of PEOPLE) if (dieY(X, p) === y && p.tie === 'dancheon' && X.people[p.id].diedY == null && !(e.spare || []).includes(p.name)) killP(ctx, p.id, y, 'dancheon');
  }
  if (e.war) {
    const [a, b, k] = e.war, A = ctx.F[a], B = ctx.F[b];
    if (A && B) { if (k === 'start') { A.war = { with: b, since: y, start: A.pow }; B.war = { with: a, since: y, start: B.pow }; } else { A.war = null; B.war = null; } }
    if (a === 'demon' && b === 'league' && k === 'start') ctx.fired.zhengmo_v2a = { y, out: 'v2' };
  }
  for (const [fid, st] of Object.entries(e.state || {})) { const f = ctx.F[fid]; if (!f) continue; X.state[fid] = st; f.state = V1STATE[st] || '정상'; if (st === '봉문') f.sealUntil = y + 10; if (st === '준멸문') f.pow *= 0.25; }
  for (const [pl, fid] of Object.entries(e.owner || {})) setOwner(ctx, pl, fid);
  for (const [fid, n] of Object.entries(e.rename || {})) { const f = ctx.F[fid]; if (f) f.n = n; if (FDEF[fid]) FDEF[fid].n = n; }
  for (const nm of e.titles || []) if (alive(X, nm)) X.titles[BY_NAME[nm].id] = (W.TITLES.find(t => t[1] === nm) || [])[0];
  if (e.seat && LIFE.FALL) LIFE.FALL.heir(ctx, e.seat, y); // 앞사람이 넘긴 자리와 내공
  X.fired.push(ks.length ? { id: e.id, y, s: e.s, plus: ks } : { id: e.id, y, s: e.s }); X.firedSet[e.id] = y; if (LIFE.FRONT) LIFE.FRONT.fired(ctx, e.id);
  ctx.ev.push({ y, k: 'v2', id: e.id, t: e.t });
}
// 규칙으로 생기는 사건: 문서의 흐름이 끊겼을 때 사람과 세력이 스스로 움직인다
const ALT = [
  // 교주가 혁무진이 아니어도 교는 언젠가 나온다(무림일통과 살기)
  { id: 'war1_alt', from: 1513, to: 1560, p: 0.12, need: c => !c.v2.firedSet.war1 && !(LIFE.FRONT && LIFE.FRONT.pending(c.v2, 'war1')) && c.F.demon && c.F.demon.alive && !c.F.demon.war,
    fx: (ctx, y) => fire(ctx, { id: 'war1_alt', s: 1, war: ['demon', 'league', 'start'], t: `${ctx.F.demon.leader ? ctx.F.demon.leader.name + '이 이끄는 ' : ''}천마신교가 감숙을 쳤다. 정마대전이 시작되었다.` }, y) },
  // 삼신이 한자리에 모이지 못하면 결판이 나지 않는다. 지친 세 세력을 관이 멈춘다
  { id: 'truce_alt', from: 1517, to: 1545, p: 0.35, need: c => (c.v2.firedSet.war1 != null || c.v2.firedSet.war1_alt != null) && !c.v2.firedSet.dancheon && !c.v2.firedSet.luoyang_truce && c.F.demon && c.F.demon.war,
    fx: (ctx, y) => { fire(ctx, { id: 'truce_alt', s: 2, war: ['demon', 'league', 'end'], t: '끝을 보지 못한 싸움에 세 세력이 지쳤다. 관이 대군을 내어 낙양에서 휴전을 세웠다.' }, y); const s = ctx.F.sado; if (s && s.war) { const o = ctx.F[s.war.with]; if (o) o.war = null; s.war = null; } } },
];
function v2Year(ctx, y) {
  const X = ctx.v2; X.year = y;
  // 큰 사건(계절 순)
  // 철마다 세 세력이 정하고(v2/engine/world/front.js) 그 철의 큰 사건이 난다. 전쟁에 매인 사건은 조건이 차야 나고, 앞 사건이 밀리면 함께 밀린다
  const FR = LIFE.FRONT, FL = LIFE.FALL; for (let s = 0; s < 4; s++) { if (FR) FR.season(ctx, s); if (FL) FL.season(ctx, s);
  for (const e0 of BIG) {
    if (X.firedSet[e0.id] != null || X.skipped[e0.id]) continue; const e = FL ? FL.shape(X, e0) : e0; if (!e) continue; // 이 세상에서 나지 않는 사건이다(v2/engine/world/fall.js)
    if (!(FL && !(FR && FR.CHAIN.has(e.id)) ? FL.open(e, y, s) : FR ? FR.open(X, e, y, s) : e.y === y && (e.s || 0) === s)) continue;
    const why = condFail(ctx, e) || (FR && (g => g === 'go' ? null : g)(FR.gate(ctx, e))); if (why === 'wait' || why && e.till && (y < e.till || s < 3)) continue;
    if (why) { X.skipped[e.id] = { y, why }; ctx.ev.push({ y, k: 'v2skip', id: e.id, t: '' }); continue; }
    if (X.hold && X.hold[e.id]) continue; // 주인공이 그 자리에 있어 판가름을 기다린다
    fire(ctx, (e.s || 0) === s ? e : Object.assign({}, e, { s }), y);
  } }
  for (const a of ALT) if (y >= a.from && y <= a.to && X.firedSet[a.id] == null && a.need(ctx) && hfrac(X.seed, y, strHash(a.id)) < a.p) a.fx(ctx, y);
  // 문서의 죽음
  for (const p of PEOPLE) {
    const q = X.people[p.id]; if (q.diedY != null || p.born > y) continue;
    if (q.alt != null) { if (y >= q.alt) killP(ctx, p.id, y, 'old'); continue; }
    const tied = p.tie && FR && FR.CHAIN.has(p.tie), dy = dieY(X, p); if (dy == null || (tied && FR.pending(X, p.tie)) || (tied && X.skipped[p.tie] ? dy > y : dy !== y)) continue;
    if (p.tie && X.firedSet[p.tie] == null && !(p.tie === 'war1' && X.firedSet.war1_alt != null)) { q.alt = Math.min(p.born + 100, Math.max(y + 3, p.born + 78 + Math.floor(hfrac(X.seed, p.born, strHash(p.id)) * 16))); continue; }
    if (p.tie === 'dancheon' && dy > dieBase && X.firedSet.dancheon == null) { q.alt = y + 5; continue; }
    killP(ctx, p.id, y, causeOf(p));
  }
  // 전쟁 중인 세력은 힘이 빠진다
  for (const id of MANAGED) { const f = ctx.F[id]; if (!f || !f.alive) continue; if (f.war) f.pow *= 0.96; else f.pow += (f.target - f.pow) * 0.04; f.coh = Math.max(f.coh, 55); }
  seats(ctx, y);
  landSync(ctx);
  peerYear(ctx, y);
  // ver 1의 '시대' 이름은 정마대전이 시작되고 10년만 '정마대전의 한가운데'로 본다. 1490년 세계의 대전은 휴전(1517)까지 가므로 그동안 이어 붙인다
  if (warOn(X)) ctx.fired.zhengmo_v2on = { y, out: 'v2' }; else delete ctx.fired.zhengmo_v2on;
  if (LIFE.FALL && LIFE.FALL.on(X) && X.firedSet.blood_cult != null && X.firedSet.night_out == null && y >= X.firedSet.blood_cult + 2) ctx.fired.blood_calamity_v2on = { y, out: 'v2' }; else delete ctx.fired.blood_calamity_v2on; // 혈교가 마을을 비우고 다니는 동안(v2/data/fall.js)
  const st = X.stateLog[y] = {}; for (const id of MANAGED) st[id] = X.state[id] || '정상';
  syncNamed(ctx, y);
}
// 수장: 문서의 계승을 따르되 사람이 먼저 죽으면 다음 사람이 앞당겨 잇고, 문서가 비우면 그 세력의 가장 강한 사람이 앉는다
function seatFor(ctx, fid, y, taken) {
  const X = ctx.v2, list = W.SEATS[fid], cur = X.seat[fid];
  { const h = (X.heir || {})[fid], P = X.P; if (h && h.me && P && P.alive && P.member && P.member.fid === fid && P.flags.leader === fid) return { name: P.name, pid: null, me: true, age: P.age, until: y + 60 }; if (h && h.me && P) delete X.heir[fid]; } // 내가 앉은 자리(v2/engine/world/fall.js FA.crown)
  if (X.state[fid] === '멸문' && y > 1517 && ['league', 'demon'].includes(fid)) return null; // 무너진 맹과 교에는 자리가 없다
  if (fid === 'demon' && alive(X, '혁무진') && y > 1489) return { name: '혁무진', pid: BY_NAME.혁무진.id, byDoc: true }; // 살아 있는 교주를 두고 자리가 비지 않는다
  { // 사건으로 이은 자리(v2/data/fall.js). 그 뒤에 문서가 정한 다음 사람이 있으면 그에게 넘어간다
    const h = (X.heir || {})[fid], next = h && list && list.some(([nm, a, b]) => nm && nm !== h.name && a > h.y && a <= y && y < b && (BY_NAME[nm] ? alive(X, nm) : PEER_NAME[nm] && peerAlive(X, PEER_NAME[nm].id, y)));
    if (h && !next) { const p = BY_NAME[h.name], q = !p && PEER_NAME[h.name]; if (p && alive(X, h.name) && (!taken.has(p.id) || W.SHARE_OK.some(([, b]) => b === fid))) return { name: h.name, pid: p.id, byDoc: true }; if (q && peerAlive(X, q.id, y)) return { name: q.name, pid: null, peer: q.id, age: y - q.born, until: y + 40 }; }
  }
  // 대문파의 수장은 화경이라야 앉는다(docs/design/world/v2-scale.md 8절). 후계가 아직이면 화경인 어른이 자리를 지키다가 그가 화경에 오르는 해에 넘긴다
  const great = y >= 1490 && hwaHead(fid), able = p => !great || LIFE.GROW.cellAt(X, p.id, y) >= 18;
  const ok = (nm, minAge = 18) => nm && alive(X, nm) && y - BY_NAME[nm].born >= minAge && !taken.has(BY_NAME[nm].id) && able(BY_NAME[nm]);
  if (cur && cur.peer && (X.people[cur.peer] || {}).diedY != null) cur.until = y;
  if (list) {
    const idx = list.findIndex(([, a, b]) => a <= y && y < b);
    const e = idx >= 0 ? list[idx] : null;
    if (e && e[0] === null && !(cur && cur.pid && alive(X, cur.name) && cur.byDoc && list.findIndex(x => x[0] === cur.name) >= 0 && X.people[cur.pid].diedY == null && fid !== 'demon')) return null;
    if (great && e && e[1] === y && cur && BY_NAME[e[0]] && alive(X, e[0]) && !able(BY_NAME[e[0]])) LIFE.GROW.inherit(X, BY_NAME[e[0]].id, y); // 물려받는 해의 전수
    if (great && e && BY_NAME[e[0]] && alive(X, e[0]) && !able(BY_NAME[e[0]]) && ((X.people[BY_NAME[e[0]].id] || {}).gr || {}).maim > 0) (X.held = X.held || {})[y + fid] = e[0]; // 크게 다쳐 화경에 못 오른 후계. 앞사람이 자리를 지킨다
    if (great && e && e[1] === y && !BY_NAME[e[0]] && PEER_NAME[e[0]] && peerAlive(X, PEER_NAME[e[0]].id, y) && !able(PEER_NAME[e[0]])) LIFE.GROW.inherit(X, PEER_NAME[e[0]].id, y);
    if (e && ok(e[0])) return { name: e[0], pid: BY_NAME[e[0]].id, byDoc: true };
    // 인물표가 아니라 또래표(peers.js)에 있는 사람도 문서가 정한 해에 앉는다
    const pr = e && !BY_NAME[e[0]] && PEER_NAME[e[0]];
    if (pr && cur && cur.peer === pr.id && cur.until > y) return cur;
    if (pr && X.people[pr.id] && X.people[pr.id].diedY == null && able(pr) && !(cur && cur.pid && alive(X, cur.name) && !list.some(x => x[0] === cur.name && x[2] <= y))) return { name: pr.name, pid: null, peer: pr.id, age: y - pr.born, until: e[2] };
    // 문서의 앞사람이 아직 살아 있으면 죽을 때까지 지킨다(교주는 강자존이라 다음 사람이 빼앗는다)
    if (cur && cur.pid && alive(X, cur.name) && fid !== 'demon' && !taken.has(cur.pid)) return cur;
    for (let i = Math.max(0, idx); i < list.length; i++) if (BY_NAME[list[i][0]] && list[i][1] <= y + 25 && (list[i][2] > y || !great) && ok(list[i][0], 22)) return { name: list[i][0], pid: BY_NAME[list[i][0]].id, byDoc: true };
    if (great && cur && !cur.pid && cur.until > y) return cur; // 자리를 지키는 어른
  } else if (cur && cur.pid && alive(X, cur.name) && !taken.has(cur.pid)) return cur;
  else if (cur && !cur.pid && cur.until > y) return cur;
  // 그 세력의 사람 가운데 가장 강하고 나이 든 사람
  let best = null, bs = -1;
  for (const p of PEOPLE) {
    if (p.fid !== fid || !alive(X, p.name) || taken.has(p.id) || y - p.born < 25) continue;
    if (y === 1489 && !isHeadSeat(p.seat)) continue;
    if (!able(p)) continue;
    const s = realmAt(p, y) * 100 + Math.min(60, y - p.born) + (isHeadSeat(p.seat) ? 1000 : 0);
    if (s > bs) { bs = s; best = p; }
  }
  if (best) return { name: best.name, pid: best.id };
  // 문서에 사람이 없으면 시드로 지은 이름(그 세력의 성을 쓴다)
  const f = ctx.F[fid]; if (!f) return null;
  // 그 문파에 이미 있는 화경 장로가 먼저 맡는다
  if (great && ctx.wg) { const el = ((ctx.wg.cast || {})[fid] || []).map(i => typeof i === 'object' ? i : ctx.wg.people[i]).find(p => p && !p.dead && !p.gone && !p.fixed && p.seat === '장로' && p.realm >= 6); if (el) return { name: el.n, pid: null, age: y - el.born, until: Math.max(y + 6, el.born + 84 + Math.floor(hfrac(X.seed, el.born, strHash(el.n)) * 14)) }; }
  const k = (X.dyn[fid] = (X.dyn[fid] || 0) + 1), h0 = strHash(fid); let i = 0; const R = () => hfrac(X.seed, y * 7 + k, h0 + i++ * 7919); // 부를 때마다 다른 수가 나온다(예전에는 같은 수라 이름 글자가 늘 같은 자리에서 나왔다)
  const name = f.rel === '불' ? G.NAMER.dharma(R, '불') : f.rel === '도' ? G.NAMER.elder(R, f) : G.NAMER.person(R, { sex: 'm', sur: f.sur });
  return { name, pid: null, age: (great ? 60 : 45) + Math.floor(R() * (great ? 12 : 20)), until: y + 12 + Math.floor(R() * 20) };
}
// 피로 잇는 왕의 자리(북해빙궁, 열사궁)는 이 무렵 교에 눌려 있어 화경이 아니어도 앉는다. 무너져 숨은 교와 련은 대문파의 틀 밖이다
const BLOOD = new Set(['bingung', 'v2_yeolsa']), HEAD_TIER = new Set(['nine', 'nineTop', 'clan5', 'big']);
function hwaHead(fid) { const d = FDEF[fid]; return !!(d && G.SEAT_REALMS && !BLOOD.has(fid) && HEAD_TIER.has(G.SEAT_REALMS.tierOf(d))); }
V2.hwaHead = hwaHead;
function seats(ctx, y) {
  const X = ctx.v2, taken = new Set(), log = X.seatLog[y] = {};
  const order = ['league', 'demon', 'sado'].concat([...MANAGED].filter(id => !['league', 'demon', 'sado'].includes(id)));
  for (const fid of order) {
    const f = ctx.F[fid]; if (!f) continue;
    let s = seatFor(ctx, fid, y, taken);
    // 맹주는 자기 문파의 수장을 겸할 수 있다
    if (s && s.pid && W.SHARE_OK.some(([a, b]) => b === fid && X.seat[a] && X.seat[a].pid === s.pid)) {}
    const prev = X.seat[fid];
    if (s && s.pid) { if (!W.SHARE_OK.some(([a]) => a === fid)) taken.add(s.pid); }
    if (s && (!prev || prev.name !== s.name)) { s = Object.assign({}, s, { from: y }); if (prev && (prev.pid ? X.people[prev.pid] && X.people[prev.pid].diedY == null : prev.until > y)) (X.handed = X.handed || {})[fid] = y; } // 앞사람이 살아서 넘겼다
    X.seat[fid] = s || null;
    const age = s ? (s.pid ? y - BY_ID[s.pid].born : s.age + (y - (s.from || y))) : null;
    log[fid] = s ? { name: s.name, pid: s.pid, age } : null;
    if (s && (!f.leader || f.leader.name !== s.name)) { f.gen = (f.gen || 0) + 1; f.leader = { name: s.name, age, from: y, gen: f.gen, dies: null }; (ctx.leaders[fid] = ctx.leaders[fid] || []).push({ gen: f.gen, name: s.name, from: y, to: null, b: y - age }); }
    else if (s && f.leader) f.leader.age = age;
  }
  // 맹주를 겸하는 문파의 수장: 맹주가 그 문파 사람이면 겹쳐도 된다(위에서 taken에 넣지 않았다)
}
// ver 1의 네임드 목록을 ver 2 사람으로 채운다(전설과의 만남이 이 사람들로 나온다)
function syncNamed(ctx, y) {
  const X = ctx.v2;
  for (const n of G.NAMED) { const p = BY_ID[n.v2id]; if (!p) continue; const q = X.people[p.id]; n.died = q.diedY != null ? q.diedY : 1700; n.realm = realmAt(p, y); n.stage = stageAt(p, y); }
}
G.NAMED = PEOPLE.filter(p => p.born < 1600).map(p => ({ v2id: p.id, id: p.art || null, kind: 'v2', name: p.name, ep: p.ep || null, sex: p.sex || 'm', born: p.born, died: p.died || 1700, realm: realmAt(p,1490), stage: stageAt(p,1490), fid: p.fid, rank: null, place: (FDEF[p.fid] || {}).at || null, art: null }));

// ---------- 생 ----------
V2.START_IDS = W.START_IDS;
V2.STARTS = W.STARTS;
V2.startOf = P => W.STARTS[P.v2.start] || {}; // 마을에서 난 생은 v2/engine/spawn.js가 덮는다
V2.create = function (o = {}) {
  if (o.successor) { const P = LIFE.successor(o.successor.previous, o.successor.id, o.legacy); CUR = { seed: P.seed, start: P.v2.start, P }; V2.syncPlayer(P); return P; }
  const seed = o.seed ?? Math.floor(Math.random() * 1e9), sp = o.start === 'village' && LIFE.SPAWN ? LIFE.SPAWN.pick(seed, o.wish) : null; // 이름 없는 마을(v2/engine/world/spawn.js)
  const st = sp || W.STARTS[o.start] || W.STARTS.jeong;
  for (const id of MANAGED) if (FDEF[id] && ORIG_N[id]) FDEF[id].n = ORIG_N[id];
  for (const n of G.NAMED) { const p = BY_ID[n.v2id]; if (p) { n.died = p.died || 1700; n.realm = realmAt(p,1490); n.stage = stageAt(p,1490); } }
  const custom = Object.assign({}, o.custom || {}, { year: 1490, origin: st.origin });
  if (!st.fid) custom.home = st.home;
  // 집안 생업: 태생에 그 집 일을 얹은 갈래를 만들어 쓴다(v2/data/world.js W.HOME_TRADES). 주사위(P.R)는 쓰지 않는다
  const tr = W.homeTrade(W.STARTS[o.start] ? o.start : 'jeong', seed), og0 = tr && G.ORIGINS.find(x => x.id === st.origin);
  if (og0) {
    const id = `${st.origin}_${tr[0]}`;
    if (!G.ORIGINS.some(x => x.id === id)) G.ORIGINS.push(Object.assign({}, og0, { id, made: 1 /* 이 생을 위해 덧붙인 출신. 생이 끝나도 목록에 남으므로 남의 집안을 뽑을 때는 뺀다(engine/life.js fleshOut) */, w: 0, career: tr[0], n: st.fid && !st.sect ? og0.n : st.sect ? og0.n.replace(/\(전답 소작\)/, `(${tr[1]})`) : og0.n.replace(/(잡화점|직조공) 집안$/, tr[1]), tag: og0.tag && tr[0] !== 'merchant' ? og0.tag.filter(x => x !== '상인') : og0.tag }));
    custom.origin = id;
  }
  delete custom.age; delete custom.realm;
  const opts = Object.assign({}, o, { seed, custom, legends: [] });
  delete opts.start;
  CUR = { seed, start: o.start || 'jeong' };
  const P = CREATE0(opts);
  CUR.P = P;
  P.v2 = { zone: { v: 1 } /* 땅의 칸과 생활권(v2/engine/world/settle.js) */, start: CUR.start, sp, heard: [], orders: [], queue: [], memberAt1520: false, clash: 0, met: {}, setup: false, scenes: 0 };
  return P;
};

// ---------- 주인공 쪽: 한 해 ----------
const SIDE_OF_T = { 정: '정', 사: '사', 마: '마', 관: '관', 중: '새외' };
// t '중'에는 새외 궁과 중립 세력(표국, 상단, 약왕곡, 철방)이 함께 들어 있다. 새외는 cat으로 가른다
const sideOfFac = f => !f ? null : f.t === '중' ? (f.cat === '새외' || ['potala', 'bingung'].includes(f.id) ? '새외' : null) : (SIDE_OF_T[f.t] || null);
// 전쟁 때 군량과 물자를 나르러 불려 가는 중립 세력
const HAULERS = ['escortunion', 'merchants', 'smithunion', 'yaowang'];
// 녹림과 장강수로채: 사파 쪽에 붙지만 사도련에 들지 않는 산적·수적(docs/design/world/v2-forces.md 녹림, docs/design/world/v2-sapa.md 7절)
const OUTLAW = ['nokrim', 'river'];
// 명의 글은 받는 편의 말로 적는다(사도련 사람에게 「맹주가 직접 이끈다」가 가지 않게)
const orderTxt = (e, side) => (e.order.by && e.order.by[side]) || e.order.txt;
function mySide(P) {
  const i = I(), f = P.member && i.facDef(P.member.fid);
  if (f && sideOfFac(f)) return sideOfFac(f);
  if (f && HAULERS.includes(f.id)) return null;
  return (V2.startOf(P) || {}).side || null;
}
const REGION_OF = id => (G.PLACES2[id] || {}).r;
// 이 사건이 주인공에게 어떻게 닿는가: order(사문의 명) · present(그 자리) · rumor(소문) · null
function reach(P, e) {
  const side = mySide(P), to = e.to || [], reg = P.region, here = P.place === e.at;
  const inSide = side && to.includes(side);
  if (e.order && !P.flags.quiet && !P.flags.retired && !P.flags.ronin && P.member && P.age >= (sideOfFac(I().facDef(P.member.fid)) === '마' ? 13 : 15) && !P.jail && !P.captivity) {
    const sides = [].concat(e.order.side);
    if (side && sides.includes(side) && orderedFac(P, e)) return 'order';
    if (e.war && e.war.slice(0, 2).includes(P.member.fid)) return 'order'; // 쳐들어오는 쪽이든 막는 쪽이든 그 세력의 사람에게는 명이 내려온다
    if (HAULERS.includes(P.member.fid) && HAULING.includes(e.id)) return 'order'; // 표국·상단은 짐을 나르라는 일감이 온다
  }
  // 사문의 명이 닿지 않는 사람도 실력이나 이름이 있으면 그 편에서 사람을 보내 부른다(초빙)
  if (e.order && !P.flags.quiet && !P.flags.retired && !e.raid && P.age >= 16 && !P.jail && !P.captivity && ((P.realm || 0) >= 3 || (P.fame || 0) >= 300)) {
    const sides = [].concat(e.order.side), want = side || '정';
    if (sides.includes(want) && !(want === '사' && P.member && OUTLAW.includes(P.member.fid)) && P.R() < 0.6) return 'invite'; // 녹림·수로채는 사도련에 들지 않는다. 련의 사자는 산채·수채에 오지(서브 스토리) 사람 하나를 부르지 않는다
  }
  if (here) return 'present';
  if (to.includes('all')) return 'rumor';
  if (inSide) return 'rumor';
  if (to.includes(reg)) return 'rumor';
  if (P.age >= 15 && P.R() < 0.25 && (P.fame > 500 || P.member)) return 'rumor';
  return null;
}
// 명이 내 사문에 내려오는가: 전쟁의 한쪽이거나, 그 편의 큰 세력에 든 문파
function orderedFac(P, e) {
  const fid = P.member.fid, f = I().facDef(fid); if (!f) return false;
  const w = e.war || [];
  if (w.includes(fid)) return true;
  if (e.id === 'yeolsa_war' || e.id === 'potala_war' || e.id === 'bingung_war') return fid === 'demon';
  if (e.id === 'sado_war') return f.t === '사' ? ['sado', 'heishui', 'tiexue', 'v2_xuelang', 'heisha', 'v2_guidao', 'v2_xuesha'].includes(fid) : f.t === '정'; // 녹림과 수로채는 련에 들지 않는다. 련과의 거래는 서브 스토리(nokrim_called, river_grain)가 맡는다(docs/design/world/v2-sapa.md 7절)
  if (e.order.side === '관') return f.t === '관'; // 칙명은 관에만 내려온다
  if (e.id === 'tianshan_raid') return f.t === '정' && fid !== 'gaibang';
  if (e.id === 'dancheon') return f.t === '정' || f.t === '마' || ['sado', 'heishui', 'tiexue', 'v2_xuelang'].includes(fid);
  if (OUTLAW.includes(fid)) return false; // 녹림·수로채에 사도련의 명은 내려오지 않는다
  return f.t === (e.order.side === '마' ? '마' : '정') || (Array.isArray(e.order.side) && e.order.side.includes(sideOfFac(f)));
}
const KID_HEAR = ['어른들이 밤늦게 수군거렸다.', '장터 어른들이 모여 웅성거렸다.', '아버지가 저녁상 앞에서 말이 없었다. 바깥소문 때문이었다.'];
// 남의 문파 소식이다. 내 소속의 말로 바꾸지 않게 표를 앞에 붙인다(2026-12-29: 표국 사람에게 「이름난 문파의 표국은 거의 다 비었다」로 떴다)
const own = s => /\d/.test(s) ? s : '\u2063' + s;
function newsLine(P, e, how) { return own(newsText(P, e, how)); }
function newsText(P, e, how) {
  const t = e.hear || e.t;
  if (P.age < 10) return `${KID_HEAR[(strHash(e.id) + P.seed) % KID_HEAR.length]} ${t}`;
  if (how === 'present' && !/밀약|밀서|은밀|몰래|비밀|밀회|암약|내통|뒷거래/.test(e.t)) return `그 일은 바로 내 눈앞에서 벌어졌다. ${e.t}`; /* 밀약은 같은 고을에 있어도 눈앞에서 보지 못한다. 소문으로 듣는다(2026-12-15 정독: 행동대원이 교와 련의 밀약을 「눈앞에서」) */
  const sd = mySide(P);
  const st = V2.startOf(P) || {}, vf = P.member ? P.member.fid : P.place === st.home ? st.fid : null; // 소문을 듣는 자리는 지금 사는 곳의 것이다
  const via = vf === 'nokrim' ? ['산채 형님들에게서', '고갯길 행상에게서', '총채에 다녀온 사람에게서'] : vf === 'river' ? ['수채 형님들에게서', '나루 사공에게서', '파양호 뱃사람들에게서']
    : vf === 'haomun' ? ['객잔 점소이에게서', '기루에서', '정보상에게서'] // 하오문은 소문을 사고파는 곳이다
    : sd === '사' && vf ? ['부두 술청에서', '하오문 사람에게서', '방의 형님들에게서'] : sd === '마' ? ['교의 전령에게서', '성화각 어른들에게서', '마을 어귀에서']
    : sd === '관' ? ['관아 저보(邸報)에서', '동료 관원에게서', '역참 파발에게서'] : sd === '새외' ? ['대상(隊商)에게서', '궁의 사자에게서', '국경 장터에서']
    : P.member ? ['객잔에서', '개방 거지에게서', '사형들에게서', '장터에서'] : ['객잔에서', '개방 거지에게서', '장터에서', '오가는 표사에게서']; // 사형이 없는 사람은 사형에게서 듣지 않는다
  return `${via[(strHash(e.id) + P.seed) % via.length]} 들었다. ${t}`;
}
function v2PlayerYear(P, put, closed) {
  const w = P.world, X = w && w.v2; if (!X) return;
  const i = I();
  if (!P.v2.setup) startSetup(P);
  // ver 1은 한 해의 계획을 다시 세울 때(길을 떠나거나 계획을 바꿀 때) 이 함수를 또 부른다. 한 해의 일은 한 번만 하고, 달에 놓는 일만 다시 한다
  if (P.v2.planY === P.year) { placeDue(P, put, closed); return; }
  P.v2.planY = P.year;
  leadsOfHouse(P);
  P.v2.queue = P.v2.queue.filter(q => !(['yongbong','tianxia'].includes(q.k) && q.y < P.year)); // 그해에 못 나간 대회는 다음 해로 넘어가지 않는다(지난 대회와 올해 대회가 같은 해에 두 번 열렸다)
  // 내 인연 가운데 ver 2 사람의 생사를 세계와 맞춘다. 세계는 살아 있다는데 내 쪽에서 죽었으면 내가 죽인 것이다
  for (const b of P.bonds || []) {
    if (!b.v2id) continue; const q = X.people[b.v2id]; if (!q) continue;
    if (b.alive === false && q.diedY == null) {
      // 내 손에 죽었으면(싸운 상대 목록) 주인공이 바꾼 일이다. 인연 사건(병, 사고, 남의 칼)으로 죽었으면 또래는 그냥 세계에 적고, 주요 인물은 운명이 바뀐 것으로 적는다
      const mine = (P.v2.fought || []).some(n => n === b || n.v2id === b.v2id);
      if (killP(w, b.v2id, P.year, mine ? 'player' : 'life') && (mine || !b.v2peer)) X.broken.push({ y: P.year, k: mine ? 'kill' : 'fate', pid: b.v2id });
    }
    else if (q.diedY != null && b.alive !== false) { b.alive = false; b.died = q.diedY; }
    const p = BY_ID[b.v2id]; if (p && b.alive !== false) { applyNamedRank(b,p,P.year); v2Fresh(P, b, p); b.age = P.year - p.born; }
    const pq = b.v2peer && PEER_ID[b.v2id]; if (pq && b.alive !== false) { LIFE.GROW.sync(P, b); b.age = P.year - pq.born; if (P.walks) { const s = seatAt(pq, P.year, ''); if (s && s !== b.role && (b.role === b.seat9 || b.role === roleOf(pq.seat, '') || b.role === seatDoc(pq, P.year, ''))) b.role = s; if (b.role === s) b.seat9 = s; /* 또래는 처음 만난 날의 자리를 평생 달고 있었다. 사건으로 바뀐 자리는 그대로 둔다 */ } }
  }
  for (const n of P.v2.fought || []) if (n.alive === false && n.v2id) { const q = X.people[n.v2id]; if (q && q.diedY == null && killP(w, n.v2id, P.year, 'player')) X.broken.push({ y: P.year, k: 'kill', pid: n.v2id }); }
  P.v2.fought = [];
  if (P.year === 1512) P.v2.memberAt1520 = P.member ? P.member.fid : null; // 이름은 옛 검사기와 맞춘다. 정마대전이 시작되는 해(1512)의 소속
  if (P.year === 1515) P.v2.memberAt1527 = P.member ? P.member.fid : null; // 사도련이 칼을 드는 해(1515)의 소속
  // 올해 일어난 큰 사건
  const now = X.fired.filter(f => f.y === P.year);
  const mo0 = P.month;
  P.v2.newsQ = (P.v2.newsQ || []).filter(q => q.y === P.year);
  for (const f of now) {
    if (P.v2.heard.some(h => h.id === f.id)) continue;
    const e = LIFE.FALL && LIFE.FALL.ev(X, f.id) || (BIG_ID[f.id] ? shaped(LIFE.FALL && LIFE.FALL.shape(X, BIG_ID[f.id], true) || BIG_ID[f.id], f.plus) : { id: f.id, t: (w.ev.find(x => x.id === f.id) || {}).t || '', to: ['all'] });
    const how = reach(P, e); if (!how) continue;
    const mo = W.SEASON_MONTH[f.s || 0];
    P.v2.heard.push({ id: f.id, y: P.year, how });
    if (e.milk && LIFE.MILK && LIFE.MILK.queue(P, mo)) continue; // 단천협의 공청석유는 장면이 소식을 전한다(v2/engine/activities/milk.js)
    if (how === 'order') { P.v2.orders.push({ id: f.id, y: P.year }); P.v2.queue.push({ k: 'order', id: f.id, y: P.year, mo }); }
    else if (how === 'invite') { (P.v2.invites = P.v2.invites || []).push({ id: f.id, y: P.year }); P.v2.queue.push({ k: 'invite', id: f.id, y: P.year, mo }); }
    else if (how === 'present' && (e.raid || e.gods)) P.v2.queue.push({ k: 'present', id: f.id, y: P.year, mo });
    // 단천협·천산 토벌처럼 내가 그 자리로 가는 일은 소문을 먼저 찍지 않는다. 장면이 그 일을 보여 준다(2026-12-13 QA: 동관으로 가기 전에 '삼신이 함께 죽었다'는 말을 먼저 들었다)
    if ((e.gods || e.raid) && (how === 'order' || how === 'invite' || how === 'present')) continue;
    if (mo <= (mo0 || 1)) i.say(P, newsLine(P, e, how), 'world', mo); else P.v2.newsQ.push({ y: P.year, mo, t: newsLine(P, e, how), must: /^(hunt_|back_|night_|end_)/.test(f.id) || e.loud }); // 아직 오지 않은 달의 소식은 그달에 적는다
  }
  P.month = mo0;
  // 「천기를 읽음」은 이듬해 큰 사건의 기미를 한 해 먼저 읽는다. 무엇이 일어날지는 말하지 않고 어느 땅인지만 짚는다(원장 L-A387)
  if (P.age >= 10 && i.hasTrait && i.hasTrait(P, '천기를 읽음') && P.v2.omenY !== P.year) {
    P.v2.omenY = P.year;
    const sd = mySide(P), nx = BIG.map(e => LIFE.FALL ? LIFE.FALL.shape(X, e) : e).find(e => e && (LIFE.FRONT && LIFE.FRONT.CHAIN.has(e.id) ? LIFE.FRONT.due(X, e) : e.y) === P.year + 1 && X.firedSet[e.id] == null && !X.skipped[e.id] && !condFail(w, e) && ((e.to || []).includes('all') || (sd && (e.to || []).includes(sd)) || (e.to || []).includes(P.region)));
    const pl = nx && G.PLACES2[nx.at];
    if (pl) i.say(P, pl.r === P.region ? '별자리가 어지럽게 기울었다. 이듬해 내가 사는 이 땅에 큰일이 닥칠 것 같다.' : `별자리가 ${pl.r} 쪽으로 어지럽게 기울었다. 이듬해 그쪽에 큰일이 일 것 같다.`, 'world', mo0 || 1);
  }
  peerIntro(P, X);
  if (LIFE.LAND) LIFE.LAND.scar(P); // 전쟁이 바꾼 땅(v2/engine/world/land.js)
  if (LIFE.MILK) LIFE.MILK.year(P); // 단천협의 공청석유(v2/engine/activities/milk.js)
  if (LIFE.ORD) LIFE.ORD.year(P); // 인물이 겪는 일(v2/engine/world/ordeal.js). 주연 사건보다 먼저 자리를 잡는다
  if (LIFE.LEV) LIFE.LEV.year(P); // 주연 사건(v2/engine/activities/leadev.js)
  if (LIFE.SIDE) LIFE.SIDE.year(P, X); // 사이드 스토리(v2/engine/activities/side.js)
  if (LIFE.HALL) LIFE.HALL.year(P); // 산문으로 들어온 일(v2/engine/world/hall.js)
  if (LIFE.WILL) LIFE.WILL.year(P); // 사람의 판단(v2/engine/systems/mind.js)
  if (LIFE.SEASON) LIFE.SEASON.year(P); // 산문의 여름과 겨울(v2/engine/world/season.js)
  if (LIFE.CONTACT) LIFE.CONTACT.year(P); // 지역 사람과의 접점(v2/engine/world/contact.js)
  if (LIFE.SPHERE) LIFE.SPHERE.year(P); // 아는 세상이 넓어지는 때(v2/engine/world/sphere.js)
  if (LIFE.FRONT) LIFE.FRONT.year(P); // 판세의 소문과 고을이 넘어가는 동안의 일(v2/engine/world/front.js, frontev.js). 다른 고을 일보다 먼저 자리를 잡는다
  if (LIFE.FALL) LIFE.FALL.year(P); // 혈교와 숨은 교, 맹의 밤과 결전(v2/engine/world/fall.js)
  if (LIFE.TALE) LIFE.TALE.year(P); // 내가 한 일의 소식(v2/engine/world/tales.js)
  if (LIFE.SECTS) LIFE.SECTS.year(P); // 작은 문파의 소문과 내 문파의 일(v2/engine/world/house.js)
  if (LIFE.TOWN) LIFE.TOWN.year(P); // 고을의 사정(v2/engine/world/townyear.js)
  if (LIFE.ZONE) LIFE.ZONE.year(P); // 우리 동네(v2/engine/world/settle.js)
  if (LIFE.BOON) LIFE.BOON.year(P); // 산에서 나는 약과 짐승(v2/engine/activities/boon.js)
  if (LIFE.INNER) LIFE.INNER.year(P); // 까닭, 기다린 혼약, 오래 못 본 사람(v2/engine/systems/inner.js)
  if (LIFE.VIL) LIFE.VIL.year(P); // 난 마을 사람들, 떠난 뒤의 소식, 귀향(v2/engine/world/village.js)
  if (LIFE.HEAR) LIFE.HEAR.year(P); // 땅에서 난 일과 소문(v2/engine/activities/hearsay.js)
  if (LIFE.HEIR) LIFE.HEIR.year(P); // 후계자와 대표 영단(v2/engine/systems/heir.js)
  if (LIFE.PART) LIFE.PART.year(P); // 길이 갈리는 일(v2/engine/activities/partings.js)
  if (LIFE.CALL) LIFE.CALL.year(P); // 삶의 길(v2/engine/activities/calling.js)
  if (LIFE.SPAWN) LIFE.SPAWN.year(P); // 마을 아이가 앞길을 정하는 날(v2/engine/world/spawn.js)
  if (V2.arcYear) V2.arcYear(P, X); // 서브 스토리(v2/engine/activities/arcs.js): 큰 사건에서 갈라져 내 땅·내 소속에 닿는 장면
  // 시작점의 흐름: 일반 출신이 무림에 들어서는 일, 용봉지회
  if (V2.startOf(P).entry && !P.member && P.age >= 12 && P.age <= 16 && !P.v2.entered && !P.v2.queue.some(q => q.k === 'il_entry')) P.v2.queue.push({ k: 'il_entry', y: P.year, mo: 4 });
  // 정마대전 동안(교의 침공부터 휴전까지)은 맹이 용봉지회를 열지 않는다
  if (yongbongYear(P.year) && warOn(X)) { if (yongbongOk(P)) { const t = '전란 탓에 올해 용봉지회는 열리지 않았다. 나갈 나이의 사형제들은 대회장 대신 전선으로 갔다.'; if ((mo0 || 1) >= 8) i.say(P, t, 'world', 8); else P.v2.newsQ.push({ y: P.year, mo: 8, t }); } }
  else if (yongbongYear(P.year) && yongbongOk(P) && P.v2.ybY !== P.year) { P.v2.ybY = P.year; P.v2.queue.push({ k: 'yongbong', y: P.year, mo: G.YB.calls(P) ? 3 : 8 }); } // 한 해에 한 번만(2026-12-10 QA: 같은 해 대회가 두 번 찍혔다)
  else if (yongbongYear(P.year) && P.age >= 15 && P.age <= 29 && P.realm >= 3 && G.YB && G.YB.barred(P) && P.v2.ybY !== P.year) { P.v2.ybY = P.year; P.v2.newsQ.push({ y: P.year, mo: 3, t: G.YB.barText.news[G.YB.barred(P)] }); } // 나갈 나이와 실력이어도 막히는 사람에게는 까닭이 들린다
  if (yongbongYear(P.year) && !warOn(X) && G.YB && G.YB.repNews && P.v2.ybNews !== P.year) { P.v2.ybNews = P.year; const t = P.age >= 12 && (mo0 || 1) <= 5 ? G.YB.repNews(P) : ''; if (t) P.v2.newsQ.push({ y: P.year, mo: 5, t }); } // 문파마다 대표를 뽑는다(yongbong.js Y.reps)
  // 역사 대회의 소식과 개인 출전을 구분한다. 출전자는 동일한 예선을 치른다.
  if(LIFE.FALL&&LIFE.FALL.cup(X,P.year)&&(P.v2.txY==null||P.year-P.v2.txY>=4)&&LIFE.TOURNAMENT.eligibility(P,'천하').ok&&P.v2.txY!==P.year){P.v2.txY=P.year;P.v2.queue.push({k:'tianxia',y:P.year,mo:8})}
  // 전선 가까운 땅의 양민(2026-12-10 사용자: 양민도 전선에서 멀지 않으면 살기 힘들다). 무림의 칼이 아니어도 전쟁은 마을로 온다
  const cz = P.v2.civilY !== P.year ? civilHit(P, X) : 0; if (cz) { P.v2.civilY = P.year; const z = cz; P.v2.queue.push({ k: 'civil', y: P.year, mo: [4, 7, 10][Math.floor(P.R() * 3)], z }); if (z === 2 && P.R() < 0.5) P.v2.queue.push({ k: 'civil', y: P.year, mo: 11, z }); }
  // 올해 남은 일을 달에 놓는다(이미 갈림길이 있었던 달은 피해 다음 달로 미룬다)
  placeDue(P, put, closed);
}
function placeDue(P, put, closed) {
  if (LIFE.DIR && LIFE.DIR.prune) LIFE.DIR.prune(P); // 저절로 오는 줄기 장면은 한 해 하나둘(engine/events/director.js)
  const due = P.v2.queue.filter(q => q.y <= P.year);
  // 문을 걸고 폐관 중이어도 사문의 출정 명은 석실 문 앞까지 온다(2026-12-13 QA: 폐관한 해에 사도련 전쟁 명이 대기열에 묻혀 해마다 밀렸다)
  const shut = closed && !(due.some(q => q.k === 'order') && !P.jail && !P.captivity);
  if (due.length && !shut) { const first = Math.min(...due.map(q => q.mo)); for (let m = first; m <= 12; m++) put(m, 'd:v2'); }
}
// 주연 곁의 삶(2026-12-10 사용자): 같은 문에서 자라는 주연(인물 문서 lives·cast에 오른 사람)은 사형제·동료로 엮인다.
// 엮인 뒤의 일(시기, 우정, 겨룸)은 ver 1의 인연 사건이 굴린다. 전선에 나가면 그 전선을 이끄는 주연을 본다
const LEADS = PEOPLE.filter(p => /lives|cast/.test(p.src || ''));
const leadAlive = (P, p) => { const q = P.world && P.world.v2 && P.world.v2.people[p.id]; return !V2.isPlayer(P, p.id) && p.born <= P.year && !(q && q.diedY != null && q.diedY <= P.year); };
function leadsOfHouse(P) {
  const m = P.member; if (!m || !P.v2) return;
  const done = P.v2.leadMet = P.v2.leadMet || {};
  const i = I(), f = i.facDef(m.fid), my = P.start.y;
  for (const p of LEADS.filter(p => p.fid === m.fid && Math.abs(p.born - my) <= 12 && P.year-p.born>=12 && P.age>=12 && leadAlive(P, p) && !done[m.fid+':'+p.id]).slice(0, 3)) {
    if (LIFE.LEV && !(P.bonds || []).some(b => b.v2id === p.id) && LIFE.LEV.firstHome(P, p.id)) { P.flags.guDone = true; continue; } // 첫 만남 장면이 있으면 한 줄 소개로 끝내지 않는다
    const older = p.born < my, w = p.sex === 'f';
    const rel = f && f.lad === 'sect' ? (older ? (w ? '사저' : '사형') : (w ? '사매' : '사제')) : '동료';
    const n = meetV2(P, p, rel); if (!n) continue; done[m.fid+':'+p.id]=P.year; n.bond = Math.max(n.bond || 0, 30); n.v2lead = true;
    P.flags.guDone = true; // 고독(모자고) 사슬은 가까운 이를 배신자로 만든다. 일생이 정해진 주연이 그 대상이 되지 않게 이 생에서는 열지 않는다
    i.say(P, `${f ? f.n : '같은 곳'}에는 ${older ? '먼저 들어온' : '뒤따라 들어온'} ${J(p.name, '이가')} 있었다. 같은 밥을 먹고 같은 연무장에 서는 ${rel}이다.`, 'bond'); // 이름 뒤 조사는 받침을 따른다(원장 L-A185)
  }
}
function frontLead(P, e) {
  if (!P.v2 || !P.alive || P.R() >= 0.6) return;
  const side = mySide(P), seen = P.v2.frontSeen = P.v2.frontSeen || {};
  const cand = LEADS.filter(p => !seen[p.id] && leadAlive(P, p) && P.year - p.born >= 30 && sideOfFac(I().facDef(p.fid) || null) === side);
  if (!cand.length) return;
  const p = cand[Math.floor(P.R() * cand.length)]; seen[p.id] = P.year;
  meetV2(P, p, '아는 사람');
  I().say(P, `그 싸움터에서 ${epAt(p, P.year) ? '「' + epAt(p, P.year) + '」 ' : ''}${J(p.name, '을를')} 가까이서 보았다. 그 사람이 앞에 서자 흩어지던 전열이 다시 섰다.`, 'big'); // 이름 뒤 조사는 받침을 따른다(원장 L-A185)
}
function startSetup(P) {
  P.v2.setup = true;
  const st = V2.startOf(P), i = I();
  // 태생이 처음 스탯을 묶는다: 부두와 교도 마을의 아이는 몸이 단단하고, 장터 아이는 눈치가 밝다
  const lim = st.lim || {};
  const fixed = (P.opts && P.opts.custom && P.opts.custom.apt) || {}; // 시작 설정에서 적은 자질은 태생의 테두리를 넘어도 그대로 둔다
  // 34단계: 테두리는 굴린 값(특성 몫을 뺀 값)에 건다. 체감 값에 걸면 경국지색 같은 특성 몫이 잘려 나갔다
  for (const [k, [lo, hi]] of Object.entries(lim)) if (k in P.apt && !(k in fixed)) { const raw = LIFE.TG ? LIFE.TG.raw(P, k) : P.apt[k], nr = Math.max(lo, Math.min(hi, raw + (lo >= 20 ? 5 : 0))); P.apt[k] += nr - raw; }
  if (LIFE.TG) LIFE.TG.refreshApt(P);
  if (P.aptBorn) Object.assign(P.aptBorn, P.apt);
  // 산문 아래 마을의 아이는 열 살에 반드시 그 문을 넘는다
  if (st.sect && P.flags.sectAt) P.flags.sectAt.sure = false;
  if (st.sect && !P.flags.sectAt && !P.member) P.flags.sectAt = { fid: st.sect, age: 10, sure: false, rank: 0 };
  i.say(P, st.d, 'world');
  if (LIFE.VIL) LIFE.VIL.start(P); // 난 마을(v2/engine/world/village.js)
}
const warLate = X => X.firedSet.night_out != null && X.firedSet.fall_out == null; // 맹의 밤부터 결전까지(v2/engine/world/fall.js)
const warOn = X => (X.firedSet.war1 != null || X.firedSet.war1_alt != null) && X.firedSet.luoyang_truce == null && X.firedSet.truce_alt == null || warLate(X);
const yongbongYear = y => y >= 1490 && (y - 1490) % 3 === 0 && y <= 1604 && !(LIFE._curP && LIFE._curP.world && LIFE._curP.world.v2 && LIFE.FALL && LIFE.FALL.noLeague(LIFE._curP.world.v2, y)); // 맹이 무너진 해에는 열 사람이 없다
V2.ybOpen = P => !!(P.world && P.world.v2) && yongbongYear(P.year) && !warOn(P.world.v2); // 올해 용봉지회가 열리는가. 지도(v4/hong.js)가 묻는다
function yongbongOk(P) { return !!(G.YB && G.YB.standing && G.YB.standing(P)); }

// 달의 칸: 명, 그 자리, 일반 출신의 문, 용봉지회
// 연계 이야기(전선 등) 도중에도 오는 칸: 그 해 잡힌 큰 서브 스토리(rank 4 이상)만
// 전쟁 연계 도중에도 오는 장면: 무게 4 이상, 원정 묶음의 장면(그 싸움 자체의 이야기다), 그리고 단천협의 명(orderScene이 그 진을 거두고 동관으로 보낸다)
const chainOkQ = q => !!q.ord || q.main === 2 || (q.k === 'arc' && V2.arcRank && (V2.arcRank(q.id) >= 4 || !!(V2.arcCamp && V2.arcCamp(q.id)))) || (q.k === 'order' && BIG_ID[q.id] && BIG_ID[q.id].gods);
LIFE.V2ORDER = P => !!(P.v2 && P.v2.queue.some(q => q.y <= P.year && q.k === 'order'));
LIFE.V2ONCHAIN = P => !!(P.v2 && P.v2.queue.some(q => q.y <= P.year && chainOkQ(q)));
function* v2Slot(P, mo) {
  if (P.lot && P.lot.k === '양고당') return; // 갇힌 굴에는 바깥 인연이 닿지 않는다(v4/nest.js). 묵힌 것은 나온 뒤에 본다
  // 지난 해의 명은 버린다. 그 싸움은 이미 끝났다(2026-12-13 QA: 단천협 출정 명이 폐관에 묻혔다가 열네 해 뒤에 나와 그해에 죽었다)
  P.v2.queue = P.v2.queue.filter(q => !(q.k === 'order' && q.y < P.year));
  const onChain = !!(P.chain && !P.chain.paused);
  const doorOnly = !!(P.closed || P.plan === '폐관');
  // 도는 이야기에 얹히는 줄기는 하나까지다(이어지는 이야기는 동시에 두 줄기). 연계 이야기에는 원정의 명과 그 연계에서 처음 만난 서브 스토리 하나, 사이드 스토리의 앞뒤 한 달에는 명만 온다
  // 사이드 스토리가 있는 해의 나머지 달에는 주연·서브 스토리의 장면이 하나만 온다. 못 온 것은 이듬해에 다시 본다
  const THREAD = ['lead', 'bit', 'arc', 'contact', 'hear', 'vil', 'part', 'heir', 'hall', 'mind', 'cross', 'boon'], tale = LIFE.DIR && LIFE.DIR.tale(P), side = tale === 'side', full = tale === 'year' && P.v2.withY === P.year, arcOver = q => onChain && q.k === 'arc' && P.chain.withY === P.year && P.chain.with !== q.id;
  const due = P.v2.queue.filter(q => q.y <= P.year && q.mo <= mo && (q.main === 2 || (!onChain || chainOkQ(q)) && !arcOver(q) && !(full && THREAD.includes(q.k) && !q.ord && !q.main) && (!side || q.k === 'order' || q.k === 'milk' || q.k === 'side' || q.k === 'yongbong' || q.k === 'tianxia') && (!doorOnly || q.k === 'order') && (!LIFE.WHEN || LIFE.WHEN.due(P, q)))) /* 처지에 맞지 않는 일은 그 달에 열지 않고 묵힌다(engine/events/when.js). 맹의 밤과 결전(main 2)은 그 달을 놓치지 않는다 */;
  if (!due.length) return;
  due.sort((x, y) => (y.main || 0) - (x.main || 0) || x.y - y.y || x.mo - y.mo);
  // 이번 달에 이미 다른 갈림길이 있었으면 다음 달로 미룬다(큰 사건 장면이 다른 일과 겹치지 않게).
  // 전쟁 연계 도중에는 달마다 전선의 갈림길이 있어 미루면 해를 넘긴다. 그때 원정 장면은 같은 달에 온다(2026-12-13 시뮬: 화염산 장면이 7번 해를 넘겨 버려짐)
  const k = P.year + '-' + mo;
  if ((P.v2.askMo || {})[k] && mo < 12 && due[0].main !== 2 && !(onChain && chainOkQ(due[0]))) return;
  // 섣달에는 미룰 달이 없다. 때를 가리지 않는 일은 이듬해 정월로 넘긴다
  if ((P.v2.askMo || {})[k] && mo === 12 && !onChain && due.every(q => ['inner', 'call'].includes(q.k))) { for (const q of due) { q.y = P.year + 1; q.mo = 1; } return; }
  const q = due[0]; P.v2.queue.splice(P.v2.queue.indexOf(q), 1);
  P.month = mo; if (onChain && q.k === 'arc') { P.chain.with = q.id; P.chain.withY = P.year; } if (tale === 'year' && THREAD.includes(q.k)) P.v2.withY = P.year;
  P.v2.sceneMo = k; P.v2.sceneSerial = (P.v2.sceneSerial || 0) + 1; if (THREAD.includes(q.k) && LIFE.DIR && LIFE.DIR.threadIn) LIFE.DIR.threadIn(P);
  if (q.k === 'order') yield* orderScene(P, BIG_ID[q.id], mo);
  else if (q.k === 'present') yield* presentScene(P, BIG_ID[q.id], mo);
  else if (q.k === 'invite') yield* inviteScene(P, BIG_ID[q.id], mo);
  else if (q.k === 'il_entry') yield* ilEntry(P, mo);
  else if (q.k === 'call') yield* LIFE.CALL.scene(P, q, mo);
  else if (q.k === 'spawn_cross') yield* LIFE.SPAWN.cross(P, mo);
  else if (q.k === 'yongbong') yield* yongbong(P, mo);
  else if (q.k === 'tianxia') yield* tianxia(P, mo);
  else if (q.k === 'civil') yield* civilScene(P, mo, q.z);
  else if (q.k === 'arc' && V2.arcScene) yield* V2.arcScene(P, q, mo);
  else if (q.k === 'lead' && LIFE.LEV) yield* LIFE.LEV.scene(P, q, mo);
  else if (q.k === 'bit' && LIFE.LEV) yield* LIFE.LEV.bitScene(P, q, mo); // 주연이 먼저 찾아온다(v2/engine/activities/leadbit.js)
  else if (q.k === 'cross' && LIFE.CROSS) yield* LIFE.CROSS.scene(P, q, mo); // 제 일을 하던 인연과 길에서 마주친다(v2/engine/activities/crossing.js)
  else if (q.k === 'side' && LIFE.SIDE) yield* LIFE.SIDE.scene(P, q, mo);
  else if (q.k === 'hall' && LIFE.HALL) yield* LIFE.HALL.scene(P, q, mo);
  else if (q.k === 'mind' && LIFE.WILL) yield* LIFE.WILL.scene(P, q, mo); // 동문이 제 바람으로 거는 일, 강호 한 바퀴(v2/engine/systems/mind.js)
  else if (q.k === 'season' && LIFE.SEASON) yield* LIFE.SEASON.scene(P, q, mo);
  else if (q.k === 'ybtie') yield* G.YB.slot(P, q, mo); // 용봉지회에서 안면을 튼 사람의 편지와 방문
  else if (q.k === 'contact' && LIFE.CONTACT) yield* LIFE.CONTACT.scene(P, q, mo);
  else if (q.k === 'boon' && LIFE.BOON) yield* LIFE.BOON.scene(P, q, mo); // 산에서 나는 약과 짐승(v2/engine/activities/boon.js)
  else if (q.k === 'hear' && LIFE.HEAR) { if (q.main) P._mainScene = true; try { yield* LIFE.HEAR.scene(P, q, mo); } finally { delete P._mainScene; } } // 땅에서 난 일(v2/engine/activities/hearsay.js)
  else if (q.k === 'milk' && LIFE.MILK) yield* LIFE.MILK.scene(P, q, mo); // 단천협의 공청석유(v2/engine/activities/milk.js)
  else if (q.k === 'inner' && LIFE.INNER) yield* LIFE.INNER.scene(P, q, mo);
  else if (q.k === 'vil' && LIFE.VIL) yield* LIFE.VIL.scene(P, q, mo); // 돌아온 고향(v2/engine/world/village.js)
  else if (q.k === 'heir' && LIFE.HEIR) yield* LIFE.HEIR.scene(P, q, mo);
  else if (q.k === 'part' && LIFE.PART) yield* LIFE.PART.scene(P, q, mo); // 길이 갈리는 일과 재회(v2/engine/activities/partings.js)
  P.v2.scenes++;
}
// 전란의 땅: 어느 사건이 일어났느냐에 따라 싸움이 번진 지역. 2는 싸움터 한가운데, 1은 그 언저리다
V2.warZones = X => warZones(X);
function warZones(X) {
  const f = X.firedSet, z = {};
  if (!warOn(X)) return z;
  const set = (rs, v) => { for (const r of rs) z[r] = Math.max(z[r] || 0, v); };
  if (warLate(X)) { set(['하남', '섬서'], 2); set(['호북', '산서'], 1); if (f.yueyang_fall != null) set(['호남'], 2); return z; }
  if (f.war1 != null || f.war1_alt != null) { set(['감숙'], 2); set(['섬서'], 1); }
  if (f.tongguan_fall != null) { set(['섬서'], 2); set(['하남', '산서'], 1); }
  if (f.sado_war != null) { set(['호북'], 2); set(['호남', '강남', '안휘'], 1); }
  return z;
}
// 양민이 전란을 맞는가: 무소속이거나 짐을 나르는 쪽(표국·상단)이고, 싸움터에 나가 있지 않다
function civilHit(P, X) {
  if (!P.alive || P.age < 3 || (P.chain && P.chain.id === 'war') || P.jail || P.captivity) return 0;
  if (P.member && !HAULERS.includes(P.member.fid)) return 0;
  const pl = G.PLACES2[P.place], lv = pl ? (warZones(X)[pl.r] || 0) : 0;
  if (!lv) return 0;
  return P.R() < (lv === 2 ? 0.9 : 0.6) ? lv : 0;
}
const SAFE_HOME = ['suzhou', 'chengdu', 'beijing', 'hefei', 'luoyang', 'wuchang'];
function civilFlee(P, mo) {
  const i = I(), X = P.world && P.world.v2, zs = X ? warZones(X) : {};
  const to = SAFE_HOME.filter(id => G.PLACES2[id] && !zs[G.PLACES2[id].r] && id !== P.place);
  if (!to.length) { i.say(P, '떠날 곳이 없었다. 어디로 가도 같은 소문이 먼저 와 있었다.', 'muted', mo); return; }
  const id = to[Math.floor(P.R() * to.length)], pl = G.PLACES2[id];
  i.say(P, `보따리 하나를 지고 피난민 행렬에 섞였다. 한 달을 걸어 ${pl.r} ${pl.n}에 닿았다. 길에서 노인 둘이 쓰러졌고 다시 일어나지 못했다.`, '', mo);
  (i.relocate || i.moveTo)(P, id); if (typeof P.home === 'string') P.home = id; P.v2.fled = (P.v2.fled || 0) + 1; // 식구도 함께 짐을 쌌다. 나만 옮기면 식구가 옛 고을에 남았다(원장 L-A075)
  P.wealth = (P.wealth || 0) * 0.6;
}
const lose = (P, k) => { P.wealth = (P.wealth || 0) * k; };
function* civilScene(P, mo, z) {
  const i = I(); if (!P.alive) return;
  const pl = G.PLACES2[P.place] || {}, here = `${pl.r || ''} ${pl.n || ''}`.trim();
  const X = P.world && P.world.v2, zs = X ? warZones(X) : {}; if (!zs[pl.r]) return; // 그사이 휴전이 되었거나 떠났다
  P.v2.civil = (P.v2.civil || 0) + 1;
  if (P.age < 12) {
    const kid = [
      `밤중에 어머니가 나를 깨워 쌀독 뒤에 밀어 넣었다. 문짝 부서지는 소리, 낯선 사내들의 웃음소리가 났다. 날이 밝자 부엌이 텅 비어 있었다.`,
      `마을에 군량을 걷으러 온 군졸들이 아버지를 마당에 꿇렸다. 나는 울지도 못하고 처마 밑에 서 있었다. 그해 겨울은 죽으로 났다.`,
      `피난민이 마을을 지나갔다. 그 가운데 내 또래 아이가 맨발로 걷고 있었다. 어머니는 우리 짚신을 한 켤레 벗어 주었다.`,
      `싸움터에서 넘어온 역병이 돌았다. 열흘 동안 앓았다. 옆집 아이는 일어나지 못했다.`,
    ];
    const t = kid[Math.floor(P.R() * kid.length)];
    i.say(P, t, '', mo);
    if (/역병/.test(t)) i.hurtMe(P, 1, { kind: '병', why: '전란 끝의 역병' }); else if (/죽으로/.test(t)) lose(P, 0.7);
    if (z === 2 && P.R() < 0.35) { i.say(P, '봄이 오기 전에 식구들은 짐을 쌌다. 여기서는 더 살 수 없다고 했다.', 'muted', mo); civilFlee(P, mo); }
    return;
  }
  // 같은 고생을 두 해 안에 또 묻지 않는다. 겪을 만큼 겪은 장면도 뺀다
  const seen = (id, n) => ((P.actMem || {})[id] || []).length >= n, kinds0 = ['famine'].concat(seen('jx_loot', 2) ? [] : ['loot'], seen('jx_refugee', 2) ? [] : ['refugee'], P.age >= 15 ? ['press', 'press'] : []), seenK = P.v2.civSeen || (P.v2.civSeen = {}), kinds = kinds0.filter(k => !(P.year - seenK[k] < 2)); if (!kinds.length) return;
  const kind = kinds[Math.floor(P.R() * kinds.length)]; seenK[kind] = P.year;
  const lab = o => o.map(x => x[0]);
  if (kind === 'loot') {
    const foe = zs[pl.r] === 2 ? '싸움터에서 흩어진 패잔병' : '전란을 틈탄 도적 떼';
    const n = i.makeNpc(P, `${foe}의 우두머리`, [0, 1]);
    yield* LIFE.ACT.run(P, { id: 'jx_loot', n: '마을에 든 칼', arg: { foe, npc: n, here, lose: k => lose(P, k), flee: () => civilFlee(P, mo), fight: () => i.fight(P, n, { lethal: true }) } }, mo); // 대본 data/jh_road.js
  } else if (kind === 'press') {
    const who = P.year < 1515 ? '무림맹과 관아' : '전선의 군막';
    const opts = [['끌려가 짐을 진다', '한 철 동안 전선 뒤에서 일한다'], ['곡식을 바치고 빠진다', '재산을 잃는다'], ['산으로 달아난다', '들키면 매를 맞는다'], ['아예 이 땅을 떠난다', '']];
    const ch = LIFE.AUTO.delegated(P) ? (P.R() < 0.45 ? 0 : P.R() < 0.6 ? 1 : 2) : yield { ask: '징발', text: `${who}에서 사람이 나와 장정과 소와 곡식을 걷는다. 마을 어귀에 이름이 적힌 방이 붙었다. 내 이름도 있다.`, month: mo, options: opts };
    i.say(P, `${who}의 징발이 마을에 닿았다.`, 'big', mo); i.say(P, '▸ ' + lab(opts)[ch], 'pick', mo);
    if (ch === 0) { const t = ['석 달 동안 군량 수레를 끌었다. 돌아오는 길에 같이 간 장정 다섯 가운데 둘이 없었다.', '성벽을 고치는 일에 끌려갔다. 화살이 머리 위로 날았다. 돌을 나르다 손가락 하나가 으스러졌다.', '부상자를 들것에 실어 나르는 일을 했다. 무림인들도 피를 흘리면 우리와 똑같이 울었다.'][Math.floor(P.R() * 3)]; i.say(P, t, '', mo); if (/으스러/.test(t) || P.R() < 0.2) i.hurtMe(P, 1, { kind: '외상', why: '징발된 일터' }); i.addFame(P, 10); i.grow(P, '체력', 0.02); }
    else if (ch === 1) { i.say(P, '쌀 다섯 섬을 바치고 이름을 지웠다. 그해 우리 집 곳간은 바닥이 보였다.', '', mo); lose(P, 0.55); }
    else if (ch === 2) { if (P.R() < 0.55) i.say(P, '산 동굴에서 보름을 버텼다. 징발대는 다른 집 장정을 끌고 갔다.', '', mo); else { i.say(P, '사흘 만에 붙잡혔다. 매를 맞고 끌려가 석 달을 일했다.', 'ng', mo); i.hurtMe(P, 1, { kind: '외상', why: '징발대의 매' }); } }
    else civilFlee(P, mo);
  } else if (kind === 'famine') {
    const opts = [['아껴 먹으며 버틴다', '병들 수 있다'], ['가진 것을 이웃과 나눈다', '재산을 잃지만 인심을 얻는다'], ['싸움이 없는 땅으로 떠난다', '']];
    const ch = LIFE.AUTO.delegated(P) ? (P.R() < 0.6 ? 0 : 1) : yield { ask: '전란의 흉년', text: `싸움이 지나간 들에는 거둘 것이 없었다. ${here}의 쌀값이 열 배로 뛰었다. 길가에 쓰러진 사람을 아무도 일으키지 않는다.`, month: mo, options: opts };
    i.say(P, '전란 끝에 흉년이 들었다.', 'big', mo); i.say(P, '▸ ' + lab(opts)[ch], 'pick', mo);
    if (ch === 0) { if (P.R() < 0.6) i.say(P, '나무껍질을 벗겨 죽을 쑤었다. 겨울을 넘겼다. 물동이에 비친 얼굴이 낯설었다.', '', mo); else { i.say(P, '굶주림 끝에 병이 들었다. 한 달을 누워 있었다.', 'ng', mo); i.hurtMe(P, 1, { kind: '병', why: '전란의 굶주림' }); } lose(P, 0.8); }
    else if (ch === 1) { i.say(P, '곳간을 열어 이웃과 나눴다. 우리 몫은 금방 바닥났지만, 그해 우리 골목에서는 굶어 죽은 사람이 없었다.', 'ok', mo); lose(P, 0.5); i.addFame(P, 40); }
    else civilFlee(P, mo);
  } else {
    yield* LIFE.ACT.run(P, { id: 'jx_refugee', n: '피난민 행렬', arg: { here, lose: k => lose(P, k), flee: () => civilFlee(P, mo) } }, mo); // 대본 data/jh_road.js
  }
}
const HAULING = ['war1', 'sado_war'];
const HAUL = {
  war1: ['무림맹이 서쪽 전선으로 갈 군량을 맡겼다. 수레 서른 대를 끌고 관중으로 올라갔다.', '맹의 군량을 싣고 위수를 따라 올라갔다. 길가에 버려진 마을이 늘어 갔다.'],
  sado_war: ['장강 전선으로 갈 화살과 약재를 맡았다. 배 대신 뭍길로 돌아가라는 당부가 붙었다.', '무창 쪽 전선에 쌀을 대는 일이 들어왔다. 삯은 평소의 세 배였다.'],
};
// 표국·상단 사람은 칼 대신 짐으로 전쟁을 겪는다. 길에서 습격을 받으면 싸움이 된다
function* haulScene(P, e, mo) {
  const i = I(), f = i.facDef(P.member.fid), l = HAUL[e.id] || HAUL.war1;
  i.say(P, `${f.n}에 일감이 들어왔다. ${l[(P.seed + P.year) % l.length]}`, 'big', mo);
  P.v2.haul = (P.v2.haul || 0) + 1; i.addFame(P, 30);
  if (P.age < 15 || P.R() >= 0.4) { i.say(P, '짐은 무사히 닿았다. 돌아오는 길에 빈 수레가 유난히 가벼웠다.', 'muted', mo); return; }
  const foe = e.id === 'sado_war' ? '사도련' : '천마신교';
  const n = i.makeNpc(P, `${foe}의 습격대 우두머리`, [0, 1]);
  const ch = LIFE.AUTO.delegated(P) ? (P.realm >= 2 && (P.hurt || 0) < 2 ? 0 : 1) : yield { ask: '수레가 습격당했다', text: `산길에서 ${foe}의 무리가 수레를 덮쳤다. 표사들이 내 얼굴만 본다.`, month: mo, who: n, options: [['수레를 지킨다', '우두머리를 친다'], ['짐을 버리고 사람을 살린다', '삯은 못 받는다']] };
  if (ch === 0) { const r = yield* i.fight(P, n, { lethal: true }); if (!P.alive) return; i.say(P, r && r.win ? '우두머리가 쓰러지자 나머지가 흩어졌다. 수레는 한 대도 잃지 않았다.' : '수레 절반을 빼앗겼다. 남은 짐만 끌고 전선에 닿았다.', r && r.win ? 'good' : 'ng', mo); if (r && r.win) i.addFame(P, 40); }
  else i.say(P, '짐을 버리고 사람만 데리고 빠져나왔다. 표사 하나가 고개를 숙여 고맙다고 했다.', 'muted', mo);
}
// 사건마다 싸움터. ver 1 전쟁 사슬은 장강 언저리에서 전선을 고르므로, 1490년 세계의 전쟁터로 바꿔 놓는다
const FRONT = {
  yeolsa_war: ['옥문관 밖 모래 언덕', '하서회랑 서쪽 끝 오아시스'], potala_war: ['청해 고원의 고갯길', '포달랍궁 아래 계곡'], bingung_war: ['북해 빙원 가장자리', '초원 북쪽 얼어붙은 강가'],
  war1: ['감숙 난주 성 밖', '하서회랑 무위 들판'], kunlun_fall: ['곤륜산 어귀'], tongguan_fall: ['동관 앞 들판', '위수 나루'], sword_god: ['동관 앞 들판'], counter_1526: ['동관 서쪽 고개', '위수 나루'], tongguan_lost: ['동관 앞 들판'],
  sado_war: ['무한 남쪽 고개', '장강 무창 나루', '악양 갈대밭'], yangtze_front: ['장강 무창 나루', '악양 갈대밭'], dancheon: ['단천협'], tianshan_raid: ['천산 아래 골짜기'], court_intervenes: ['청해 서녕 성 밖', '감숙 난주 성 밖'], night_held: ['낙양 성 밖'], night_saved: ['낙양 성 밖'], night_slain: ['낙양 성 밖'], league_15: ['숭산 아래 들판'],
};
function warFront(P, e) {
  if (!P.chain || P.chain.id !== 'war') return;
  if (!P.chain) return;
  P.chain.v.sworn = P.member && !P.flags.ronin ? 1 : 0;
  // 전선의 싸움은 세계의 그 전쟁이 끝나는 철을 넘지 않는다(2026-12-13 연표 당김: 다섯 해 전쟁인데 1515년에 나간 진이 1520년까지 이어졌다)
  const endId = WAR_END[e.id], be = endId && BIG_ID[endId];
  const beY = be ? LIFE.FRONT ? LIFE.FRONT.due(P.world.v2, be) : be.y : 0, beS = be ? LIFE.FRONT ? LIFE.FRONT.dueS(P.world.v2, be) : be.s || 0 : 0; if (be) P.chain.v.wEnd = beY * 12 + W.SEASON_MONTH[beS];
  if (be && P.chain.v.t0 != null) P.chain.v.len = Math.max(2, Math.min(P.chain.v.len || 99, beY * 12 + W.SEASON_MONTH[beS] - P.chain.v.t0));
  const l = FRONT[e.id]; if (!l) return;
  P.chain.v.front = P.chain.v.where = l[(P.seed + P.year) % l.length];
}
const WAR_END = { yeolsa_war: 'yeolsa_surrender', potala_war: 'potala_fall', bingung_war: 'saeoe_leave', war1: 'luoyang_truce', kunlun_fall: 'luoyang_truce', tongguan_fall: 'luoyang_truce', sword_god: 'luoyang_truce', counter_1526: 'luoyang_truce', tongguan_lost: 'luoyang_truce', saeoe_called: 'luoyang_truce', sado_war: 'sado_truce', yangtze_front: 'sado_truce', tianshan_raid: 'luoyang_truce', court_intervenes: 'luoyang_truce' };
function* orderScene(P, e, mo) {
  const i = I(), f = P.member && i.facDef(P.member.fid);
  if (!e || !P.alive || P.flags.quiet || P.flags.retired || P.flags.ronin) return;
  if (f && HAULERS.includes(f.id)) { if (HAULING.includes(e.id)) yield* haulScene(P, e, mo); return; }
  const txt = orderTxt(e, mySide(P));
  let said = false; const head = () => { if (!said) { said = true; i.say(P, `${f ? f.n + '에서 명이 내려왔다. ' : ''}${txt}`, 'big', mo); } };
  const toWar = !P.chain && !(e.raid && P.v2.start === 'ma') && frontOk(P, e) && !e.gods && !!(LIFE.C && G.CHAINS && G.CHAINS.war) && P.realm >= 1 && (P.hurt || 0) < 2;
  if (!toWar) head();
  if (toWar && P.flags.jinsan > P.year) { P.flags.jinsan = null; i.say(P, '진산 수련 중이었지만 사문의 출정 명이 먼저였다. 산문 수련은 거기서 끊겼다.', 'muted', mo); }
  if (P.chain && P.chain.id === 'war') (P.v2.went = P.v2.went || {})[e.id] = P.year;
  // 단천협의 명은 이미 전선에 있는 사람에게도 온다. 그 진을 거두고 동관으로 간다(2026-12-13 QA: 전선에 나가 있던 생의 대부분이 단천협을 소식으로만 들었다)
  if (e.gods && P.chain && P.chain.id === 'war' && !P.chain.paused && frontOk(P, e)) { yield* LIFE.C.end(P, P.chain, { t: '동관으로 모이라는 명이 진에 닿았다. 지키던 자리를 옆 진에 넘기고 동관으로 갔다.', keepUnit: true }); yield* dancheonFront(P, e, mo); return; }
  if (P.chain) { i.say(P, P.chain.id === 'war' ? '이미 싸움터에 나와 있었다. 명은 그대로 이어졌다.' : '맡은 일에 매여 있어 이번 출정에는 끼지 못했다. 사문에 그 사정을 적어 보냈다.', 'muted', mo); return; }
  if (e.raid && P.v2.start === 'ma') return;
  if (!frontOk(P, e)) { supportScene(P, e, mo); return; }
  if (e.gods) { yield* dancheonFront(P, e, mo); return; }
  // 문을 걸고 폐관 중이어도 사문·교의 출정 명은 석실 문 앞까지 온다. 문을 열고 나간다(2026-12-13 QA: 폐관 중에 정마대전 명이 내려왔는데 전쟁 연계가 소리 없이 멈춰 일곱 해를 그냥 보냈다)
  if (P.closed && !P.jail && !P.captivity && P.realm >= 1 && (P.hurt || 0) < 2) { P.closed = false; P.plan = '수련'; P.flags.planUntil = P.year; i.say(P, `폐관 중이었지만 ${f ? f.n + '의 ' : ''}명은 석실 문 앞까지 왔다. 쌓던 기운을 거두고 문을 열었다.`, 'path', mo); }
  if (P.realm >= 1 && (P.hurt || 0) >= 2) { i.say(P, '몸이 성치 않아 이번 출정 명단에서 빠졌다. 뒤에 남아 부상자 막사의 일을 거들었다.', 'muted', mo); return; }
  if (LIFE.C && G.CHAINS && G.CHAINS.war && P.realm >= 1 && (P.hurt || 0) < 2) {
    // 2026-12-15: 내 세력이 전쟁 쌍에 없으면 첫째 세력을 적으로 잡아 흑수방(사파)이 사도련과 싸웠다. 내 진영과 다른 쪽을 적으로 고른다
    const foeId = !e.war ? null : e.war[0] === (P.member && P.member.fid) ? e.war[1] : e.war[1] === (P.member && P.member.fid) ? e.war[0]
      : (() => { const me = mySide(P), sd = id => sideOfFac(i.facDef(id)) || (id === 'sado' ? '사' : id === 'league' ? '정' : null); return me && sd(e.war[0]) === me ? e.war[1] : e.war[0]; })();
    const foe = e.foe || (foeId ? (i.facDef(foeId) || {}).n : null);
    if (LIFE.C.start(P, 'war', Object.assign({ txt: txt.split(/(?<=다\.)/)[0] }, foe ? { foe } : {}))) (P.v2.went = P.v2.went || {})[e.id] = P.year; else head(); warFront(P, e); // 명(또는 받아들인 초빙)으로 가는 길이다. 방을 보고 지나칠 수는 없다. 전선은 그 사건의 땅이다
    yield* LIFE.C.month(P, mo); frontLead(P, e);
  } else i.say(P, '아직 칼을 제대로 쥘 줄 몰라 본산을 지키는 자리에 남았다.', 'muted', mo);
}
// 누가 앞에 서나(2026-12-13 사용자): 열다섯이 넘으면 이대제자도 처음부터 전선에 선다. 직책 없는 제자는 사형·장로가 이끄는 단의 뒷줄에 서서 덜 위험하고,
// 조장·대주·단주처럼 사람을 거느리는 자리면 제 단을 이끌고 앞에 선다(data/chainbook3.js의 junior). 마도는 나이를 따지지 않는다. 관은 열여덟에 군적에 오른다.
function frontOk(P, e) {
  const m = P.member, f = m && I().facDef(m.fid), t = f ? f.t : ({ 마: '마', 사: '사' }[(V2.startOf(P) || {}).side] || '정');
  if (t === '마') return true;
  if (t === '관') return P.age >= 18;
  return P.age >= 15;
}
// 직책 없는 젊은 축: 사람을 거느리는 자리가 없고 아직 일대제자 줄에 들지 않았다
// 2026-12-15 감사: 사다리 넷째 칸(스물넷의 이류)이 직책자로 앞줄에 서서 소속 무인의 셋에 하나가 죽었다. 배분이 있는 곳은 배분으로(일대제자만 앞줄), 없는 곳은 서른 아래면 젊은 축이다
const juniorAtWar = P => { const m = P.member; if (!m || (LIFE.unitSize && LIFE.unitSize(P) > 0) || m.instHead || I().isHead(P)) return false;
  return m.gen ? LIFE.genOf(m) >= 2 : P.age < 30 || (m.rank || 0) < 4; };
const SUPPORT = [
  '나는 아직 칼끝에 설 차례가 아니었다. 뒤에서 짐을 나르고 물을 길었다.',
  '부상자 막사에 배치되었다. 피 묻은 천을 빨고 약을 달였다. 밤마다 앓는 소리가 끊이지 않았다.',
  '보급대를 따라 쌀과 화살을 날랐다. 앞에서 돌아오는 사람이 갈 때보다 적었다.',
  '본산에 남아 빈 전각을 지켰다. 소식이 올 때마다 사형들의 이름을 세었다.',
];
function supportScene(P, e, mo) {
  const i = I();
  i.say(P, SUPPORT[(strHash(e.id) + P.seed + P.year) % SUPPORT.length], '', mo);
  i.addFame(P, 20);
  P.v2.support = (P.v2.support || 0) + 1;
}
// 초빙: 사문의 명이 닿지 않는 사람에게 그 편이 사람을 보낸다. 가고 말고는 내가 정한다
function* inviteScene(P, e, mo) {
  if (P.flags.quiet || P.flags.retired) return;
  const i = I(); if (!e || !P.alive) return;
  if (P.v2.invNo === P.year) return; // 올해 사양한 사람에게 같은 해에 또 사자를 보내지 않는다
  const side = mySide(P) || '정';
  const who = side === '마' ? '교의 전령이' : side === '사' ? '사도련의 사자가' : '무림맹의 사람이';
  const txt = orderTxt(e, side);
  i.say(P, `${who} 찾아왔다. ${txt}`, 'big', mo);
  if (P.chain) { i.say(P, P.chain.id === 'war' ? '이미 싸움터에 나와 있었다. 그대로 그 줄에 섰다.' : '맡은 일에 매여 있다고 답했다. 사자는 다음을 기약하고 돌아갔다.', 'muted', mo); return; }
  const why = (P.realm || 0) >= 3 ? '내 칼 솜씨를 들었다고 했다.' : '내 이름을 들었다고 했다.';
  const ch = LIFE.AUTO.delegated(P) ? ((P.hurt || 0) < 2 && P.R() < 0.7 ? 0 : 1) : yield { ask: '초빙', text: `${why} 삯과 자리를 내걸고 함께 가자고 한다.`, month: mo, options: [['간다', '전장에 나선다'], ['사양한다', '이 싸움은 내 싸움이 아니다']] };
  if (ch !== 0) { P.v2.invNo = P.year; i.say(P, '정중히 사양했다. 사자는 더 붙잡지 않았다.', 'muted', mo); return; }
  P.v2.orders.push({ id: e.id, y: P.year, invite: true });
  if (!frontOk(P, e)) { supportScene(P, e, mo); return; }
  if (e.gods) { yield* dancheonFront(P, e, mo); return; }
  if (LIFE.C && G.CHAINS && G.CHAINS.war && (P.hurt || 0) < 2) {
    const foe = e.war ? (i.facDef(side === '마' ? (e.war[0] === 'demon' ? e.war[1] : e.war[0]) : (e.war[0] === 'demon' || e.war[0] === 'sado' ? e.war[0] : e.war[1])) || {}).n : null;
    if (LIFE.C.start(P, 'war', Object.assign({ txt: txt.split(/(?<=다\.)/)[0] }, foe ? { foe } : {}))) (P.v2.went = P.v2.went || {})[e.id] = P.year; warFront(P, e); // 명(또는 받아들인 초빙)으로 가는 길이다. 방을 보고 지나칠 수는 없다. 전선은 그 사건의 땅이다
    yield* LIFE.C.month(P, mo); frontLead(P, e);
  }
}
// 단천협: 명을 받고 동관에 간 사람은 대부분 돌아오지 못한다. 현경이면 넷째 신으로 끼어들 수 있다
function* dancheonFront(P, e, mo) {
  const i = I();
  i.say(P, '동관 앞 벌판에 정사마의 깃발이 빽빽했다. 사람이 너무 많아 하늘이 좁았다.', 'big', mo);
  if (P.realm >= 7) {
    const ch = LIFE.AUTO.delegated(P) ? 1 : yield { ask: '삼신단천', text: '이레째, 세 신이 마지막 수를 준비하는 기운이 느껴졌다. 셋 모두 목숨을 걸 생각이다. 지금 끼어들면 그 수를 막을 수 있을지도 모른다. 나도 현경이다.', month: mo, options: [['넷째로 끼어든다', '세 신의 동귀어진을 막는다. 그 뒤는 아무도 모른다'], ['물러선다', '그 수가 떨어지기 전에 몸을 뺀다']] };
    if (ch === 0) { yield* stopDancheon(P, mo); return; }
  }
  let edge = P.realm >= 6 ? 0.75 : P.realm >= 5 ? 0.45 : P.realm >= 4 ? 0.3 : 0.2;
  // 설 자리는 내가 고른다(v3 감사 2026-12-15: 열두 생 중 넷이 스물여섯에 같은 세 줄로 죽었고 피할 길이 없었다).
  // 앞줄은 공이 크고 위험하다. 뒷줄을 자원하면 살 길이 넓지만 사람들이 기억한다. 명을 피하면 산다. 대신 소속에서 등을 돌린 사람이 된다(교는 피할 수 없다)
  const f0 = P.member && i.facDef(P.member.fid), cult = (f0 && f0.t === '마') || P.v2.start === 'ma', lead = !juniorAtWar(P) && P.member;
  const optsD = [[lead ? '내 단을 이끌고 앞줄에 선다' : '배정받은 자리에 선다', lead ? '공이 크다. 세 신의 수가 떨어지는 곳과 가깝다. 목숨을 거는 길이다' : '명대로다. 살아 돌아온다는 약속은 없다'], ['뒷줄을 자원한다', '살 길이 넓다. 겁쟁이라는 말을 들을 수 있다']];
  if (!cult) optsD.push(['밤에 진을 빠져나간다', '목숨은 건진다. 명을 어긴 사람이 된다']);
  const pickD = LIFE.AUTO.delegated(P) ? (P.R() < 0.7 ? 0 : 1) : yield { ask: '동관의 자리', text: '동관에 모인 진마다 자리를 나누고 있었다. 세 신이 함께 나선다는 말이 돌았다. 누구도 그 싸움이 어떻게 끝날지 몰랐다.', month: mo, options: optsD };
  i.say(P, `▸ ${optsD[pickD][0]}`, 'pick', mo);
  if (pickD === 2) {
    i.say(P, '밤이 깊자 막사 뒤 개울을 따라 진을 빠져나왔다. 동관의 불빛이 등 뒤에서 멀어졌다.', 'big', mo);
    if (P.member) { P.member.deserted = P.year; P.merit = Math.max(0, (P.merit || 0) - 40); }
    P.flags.deserter = { y: P.year, id: 'dancheon', fid: P.member && P.member.fid }; i.addFame(P, 200, 'infamy');
    i.say(P, '사흘 뒤 단천협에서 세 신이 함께 쓰러졌다는 소식이 들렸다. 그 자리에 있던 사람은 거의 돌아오지 못했다. 나는 살았다. 진에서 내 이름은 도망친 자의 줄에 올랐다.', 'ng', mo);
    return;
  }
  if (pickD === 1) { edge = Math.max(edge, 0.92); if (P.member) P.merit = Math.max(0, (P.merit || 0) - 10); i.say(P, '뒷줄을 자원했다. 장로 하나가 나를 오래 쳐다보다 말없이 이름을 옮겨 적었다.', 'muted', mo); }
  else if (lead) edge = Math.max(0.1, edge - 0.1);
  // 직책 없는 젊은 제자는 뒷줄에 선다. 그 수가 떨어진 곳에서 한 걸음 더 멀다
  if (juniorAtWar(P) && pickD === 0) { edge = Math.min(0.9, Math.max(0.8, edge + 0.35)); // 2026-12-15 감사: 젊은 축도 넷에 하나 꼴로 죽어 「덜 위험」과 멀었다 // 셋째 줄의 젊은 제자는 대개 산다(2026-12-13 QA: 삼류·이류 제자가 절반 가까이 죽었다)
    i.say(P, '나 같은 젊은 제자들은 장로들의 진 뒤, 셋째 줄에 섰다. 앞줄의 등만 보였다.', '', mo); }
  if (P.R() < edge) { i.say(P, '싸움터 가장자리에서 그 빛을 보았다. 땅이 갈라지고 산 하나가 쪼개졌다. 정신을 차렸을 때 나는 살아 있었다. 곁에 있던 사람들은 아니었다.', 'big', mo); i.hurtMe(P, 2, { kind: '내상', why: '단천협의 여파에 휩쓸려' }); P.flags.dancheonSurvivor = P.year; }
  else { i.say(P, '세 신의 힘이 한곳에서 부딪쳤다. 하늘이 깨지는 소리를 들었다.', 'big', mo); i.die(P, '단천협에서 삼신의 동귀어진에 휩쓸려 죽었다', 'war'); }
}
function* stopDancheon(P, mo) {
  const i = I(), w = P.world, X = w.v2;
  i.say(P, '세 신 사이로 뛰어들었다. 세 갈래 기운이 내 몸에서 엇갈렸다. 동귀어진의 수는 떨어지지 않았다.', 'big', mo);
  X.broken.push({ y: P.year, k: 'stop', id: 'dancheon' });
  // 이미 일어난 단천협을 되돌린다: 죽은 사람을 살리고 사건을 지운다
  for (const q of Object.values(X.people)) if (q.diedY === P.year && (q.cause === 'mutual' || q.cause === 'dancheon')) { q.diedY = null; q.cause = null; const p = BY_ID[q.id]; if (p) q.alt = P.year + 3 + Math.floor(P.R() * 15); }
  X.fired = X.fired.filter(f => f.id !== 'dancheon'); delete X.firedSet.dancheon; X.skipped.dancheon = { y: P.year, why: 'stopped' };
  for (const n of G.NAMED) { const q = X.people[n.v2id]; if (q) n.died = q.diedY != null ? q.diedY : 1700; }
  P.v2.heard = P.v2.heard.filter(h => h.id !== 'dancheon');
  i.addFame(P, 5000); i.hurtMe(P, 2, { kind: '내상', why: '세 신의 기운을 몸으로 받아' });
  i.say(P, '세 신이 나를 보았다. 이레의 싸움이 거기서 멈췄다. 넷째 현경이 선 전장에서 누구도 먼저 칼을 들지 못했다.', 'big', mo);
}
function* presentScene(P, e, mo) {
  const i = I(); if (!e || !P.alive) return;
  if (e.raid) {
    // 천산 토벌의 날 천산 마을에 있었다(마 시작)
    i.say(P, '정파의 깃발이 천산 아래 마을로 들어왔다. 교의 사람만이 아니었다. 그들은 보이는 대로 베었다.', 'big', mo);
    const n = i.makeNpc(P, '정파 토벌대의 무사', [0, 1]);
    const ch = LIFE.AUTO.delegated(P) ? (P.realm >= 3 ? 0 : 1) : yield { ask: '천산이 불타는 날', text: '마을 어귀에서 토벌대의 칼이 아이들 쪽으로 향했다.', month: mo, who: n, options: [['막아선다', '목숨을 건다'], ['아이들을 데리고 뒷산으로 피한다', '뒷산 동굴로']] };
    if (ch === 0) { const r = yield* i.fight(P, n, { lethal: true }); if (!P.alive) return; i.say(P, r && r.win ? '토벌대 하나를 쓰러뜨렸다. 아이들이 내 등 뒤에서 떨고 있었다.' : '칼을 막다 쓰러졌다. 정신을 차렸을 때 마을은 재가 되어 있었다.', r && r.win ? 'ok' : 'ng', mo); }
    else { i.say(P, '아이들 손을 잡고 뒷산 동굴로 달렸다. 등 뒤에서 마을이 탔다.', 'ng', mo); }
    P.flags.tianshanGrudge = P.year;
    if (P.member && P.member.fid === 'demon') i.moveTo(P, i.nearPlace(P, 120));
  } else if (e.gods) yield* dancheonFront(P, e, mo);
}
// 소개받은 곳의 문을 처음 넘는 날(지도 화면). 큰 갈림길이 한 줄로 끝나지 않게 한다
const DOOR_IN = {
  gaibang: (a, b) => `${b} 따라 다리 밑으로 내려갔다. 모닥불 둘레에 앉은 거지들이 엉덩이를 조금씩 밀어 한 자리를 냈다. 누가 이 빠진 그릇을 건넸다. "그건 네 거다. 잃어버리면 손으로 먹는다."`,
  v2_tiejian: (a, b) => `${a} 철검문 문간에서 내 등을 한 번 밀고 돌아갔다. 마당에서는 스무 사람이 같은 베기를 되풀이하고 있었다. 사범이 목검을 한 자루 던졌다. "받았으면 줄 끝에 서라."`,
  haomun: (a, b) => `${b} 따라 국숫집 뒷문으로 갔다. 문을 두 번 두드리고 셋을 센 뒤 한 번 더 두드렸다. 문을 연 여자가 내 신발부터 내려다보았다. "발은 빠르겠네. 내일 해 뜨기 전에 와. 늦으면 문이 없을 거야."`,
  v2_qingyun: (a, b) => `${b} 따라 청운장 옆문으로 들어갔다. 한쪽 방에서는 주판을 놓고 한쪽 마당에서는 칼을 휘둘렀다. 집사가 붓과 목검을 나란히 내밀었다. "둘 다 네 것이다. 하나만 잘하면 반만 먹는다."`,
  v2_yinjian: (a, b) => `${b} 따라 안개 낀 골짜기로 들어갔다. 길은 세 번 끊겼다가 세 번 다시 이어졌다. 끝에 선 사람이 말했다. "돌아 나가는 길은 외우지 마라. 외울 수 있으면 우리가 길을 바꾼다."`,
};
// 일반 출신: 낙양 장터에서 자란 아이가 무림에 들어서는 문(고팔 · 철검문 · 하오문)
function* ilEntry(P, mo) {
  const i = I(); if (P.member) { P.v2.entered = true; return; }
  const st = V2.startOf(P) || W.STARTS.il, X = P.world.v2, south = P.v2.start === 'il_s';
  const gp = BY_NAME['고팔'], gpAlive = gp && X.people[gp.id].diedY == null && !south;
  const who = gpAlive ? '개방 장로 고팔' : south ? '비단 거리를 드나들던 늙은 문객' : '개방의 늙은 거지';
  const where = south ? '비단 거리 뒷골목에서 왈패들과 엉켜 싸운 날' : '장터 뒷골목에서 소매치기 패거리와 엉켜 싸운 날';
  const open = `${where}, 구경하던 ${i.J(who, '이가')} 내 손목을 잡았다. "칼 잡을 손이다. 장사만 시키기엔 아깝다."`;
  if (!P.walks) i.say(P, open, 'big', mo); // 지도 화면은 물음 글에 앞뒤를 함께 싣는다. 기록에만 적으면 까닭 없이 「세 갈래 길을 일러 주었다」만 떴다
  const opts = st.entry.map(x => [x[1], x[2]]);
  const ch = LIFE.AUTO.delegated(P) ? Math.floor(P.R() * opts.length) : yield { ask: '장터의 아이', _menu: 1, text: P.walks ? `${open} 손을 빼려 했지만 꿈쩍도 하지 않았다. "겁먹을 것 없다. 받아 줄 데를 세 곳 안다. 어디로 가겠느냐. 집에는 내가 말해 주마."` : `${i.J(who, '이가')} 세 갈래 길을 일러 주었다.`, month: mo, options: opts };
  const fid = (st.entry[ch] || st.entry[0])[0];
  { const f = LIFE.facDef(fid); if (LIFE.VIL && f && ['sect', 'clan'].includes(f.lad)) yield* LIFE.VIL.leave(P, '입문', f.n); if (!P.alive) return; } // 산문에 들면 집을 떠난다. 전에는 이 길로 든 아이만 떠나기 전날이 없었다
  if (P.walks && !P.auto && DOOR_IN[fid]) i.say(P, DOOR_IN[fid](i.J(who, '은는'), i.J(who, '을를')), '', mo);
  i.join(P, fid, `${who}의 소개로 `);
  P.v2.entered = true;
  if (gpAlive) meetV2(P, gp, '은인');
}
// 자리 글을 인연의 역할로 쓴다. 괄호와 마침표 뒤는 뺀다(ver 1이 역할의 끝 낱말로 정규식을 짓는다)
const roleOf = (seat, dflt) => (String(seat || '').split(/[.(]/)[0].replace(/[^가-힣a-zA-Z0-9 ·,]/g, '').trim()) || dflt;
// ver 2 사람을 인연으로 만난다
// 별호·자리는 그해에 가진 것만 쓴다(2026-12-15 사용자 로그: 1508년 열 살 뇌천붕이 「패왕」 흑수방주로 나왔다. 방주는 1541년, 패왕은 1558년)
function epAt(p, y) {
  if (!p.ep) return null;
  const txt = (p.life || []).join(' ') + ' ' + String(p.seat || ''), e = p.ep.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const m = txt.match(new RegExp(`(\\d{4})년 (?:(?!\\d{4}년)[^.])*?${e}(?:이|가) 된다|(\\d{4})년 (?:(?!\\d{4}년)[^.])*?${e}(?:을|를) (?:받|잇)`)) || txt.match(new RegExp(`(\\d{4})년(?:(?!\\d{4}년)[^.])*?인정으로 ${e}`));
  const from = m ? +(m[1] || m[2]) : p.born + (/노조|노괴|노도|노마|노검|마모|[왕존]$|신$|노$/.test(p.ep) ? 50 : 28); // 해가 적혀 있지 않으면: 늙은이·왕·존의 칭호는 쉰, 보통 별호는 스물여덟부터
  return y >= from ? p.ep : null;
}
// 지도 화면의 자리 이름(2027-01-01 사용자: 직책 어긋남 고치기). 적힌 자리가 「화산 삼대제자」뿐이면 쉰이 넘어도 그대로였다. 수장이 되면 그 자리로, 그 밖에는 문파의 세대가 넘어간 만큼 오른 항렬로 부른다
const HEAD9 = { league: '무림맹 맹주', sado: '사도련 련주' }, GEN9 = ['', '일대제자', '이대제자', '삼대제자', '사대제자', '오대제자'];
function seatAt(p, y, dflt) {
  const s = seatDoc(p, y, dflt), P = LIFE._curP; if (!P || !P.walks || y !== P.year) return s;
  const X = P.world && P.world.v2, a = y - p.born, f = FDEF[p.fid], sat = k => { const h = X && X.seat && X.seat[k]; return !!h && !h.me && h.name === p.name; };
  for (const k in HEAD9) if (sat(k)) return HEAD9[k];
  const m = /^(\S+) ([일이삼사오])대제자/.exec(s); if (!f || !m && !/ 사람$/.test(s)) return s;
  if (sat(p.fid)) return `${f.n} ${LIFE.ED.headTitle(f)}`;
  if (['sect', 'clan'].includes(f.lad) && P.world.leaders && [...Object.keys(HEAD9), p.fid].some(k => (P.world.leaders[k] || []).some(x => x.name === p.name && x.from <= y))) return `${f.n} ${f.lad === 'clan' ? '원로' : '장로'}`; /* 수장이나 맹주를 지내고 물러난 사람 */
  if (!m) return s; if (a < 12) return `${f.n} 아이`;
  if (a >= 50 && LIFE.GROW && X && LIFE.GROW.cellAt(X, p.id, y) >= 15) return `${f.n} 장로`;
  return `${m[1]} ${GEN9[Math.max(1, '일이삼사오'.indexOf(m[2]) + 1 - LIFE.genShift(P, p.fid, p.born + 12, y))]}`;
}
function seatDoc(p, y, dflt) {
  // 해는 첫 마디에서만 읽는다. 뒤에 적힌 맹주나 장문인의 해를 읽어 어른이 된 위소청이 「화산파 사람」으로 남았다(2026-12-26). 첫 마디에 해가 없으면 열다섯부터 그 자리다
  const ps = (W.PEER_SEAT || {})[p.id]; if (ps) { const X = LIFE._curP && LIFE._curP.world && LIFE._curP.world.v2; let v = null; for (const [y0, t, on] of ps) if (on ? X && X.firedSet && X.firedSet[on] != null && y >= X.firedSet[on] : y >= y0) v = t; /* 자리가 매인 사건이 난 해가 곧 그 자리의 해다 */ if (v) return v; } // 또래가 자라서 맡는 자리(v2/data/turning.js)
  const all = String(p.seat || ''), m = all.split('.')[0].match(/\((\d{4})~/) || (y - p.born < 15 && all.match(/\((\d{4})~/));
  if (m && y < +m[1]) { const f = FDEF[p.fid]; return f ? `${f.n} ${y - p.born < 15 ? '아이' : '사람'}` : dflt; }
  const h = (W.SEATS[p.fid] || []).find(x => x[0] === p.name); if (h && y < h[1] && /(가주|장문인|방장|방주|문주|맹주|도지휘사)/.test(roleOf(p.seat, ''))) return `${FDEF[p.fid].n} 사람`; // 글에 해가 없는 수장(팽무열)은 계승표의 해로 본다(2026-12-25: 스물여덟의 팽무열이 가주로 나왔다)
  return roleOf(p.seat, dflt);
}
function v2Fresh(P, n, p) { n.epithet = epAt(p, P.year); n.role = seatAt(p, P.year, n.role || '고수'); }
function meetV2(P, p, rel) {
  if (!p || V2.isPlayer(P, p.id)) return null;
  const i = I();
  if ((P.bonds || []).some(b => b.v2id === p.id)) { const b = P.bonds.find(x => x.v2id === p.id); v2Fresh(P, b, p); if (rel) i.meet(P, b, rel); return b; }
  const n = i.makeNpc(P, seatAt(p, P.year, '고수'), [0, 0], { name: p.name, sex: p.sex, band: [Math.max(0, realmAt(p, P.year)), Math.max(0, realmAt(p, P.year))] });
  n.v2id = p.id; n.age = P.year - p.born; n.epithet = epAt(p, P.year); n.fid = p.fid; n.org = (FDEF[p.fid] || {}).n; n.realm = realmAt(p, P.year); n.stage = stageAt(p,P.year); n.capR = n.realm;
  if (p.want) n.want = p.want; if (p.voice) n.voice = p.voice; if (p.personality) { n.persona=p.personality; n.temper=p.personality; }
  if (LIFE.BORN) LIFE.BORN.seat(P, n);
  i.meet(P, n, rel);
  return n;
}
V2.meetV2 = meetV2;
// 전설로 만나는 v2 인물이 그해의 자리·별호·성별·소속을 그대로 갖게(2026-12-15 감사: 흑수방 방주 풍패가 무소속 사본으로 다시 나와 무림맹 호법이 되었다)
V2.person = id => BY_ID[id] || null; V2.epAt = epAt; V2.seatAt = seatAt;
V2.mySide = mySide;
// 사문이 밤에 습격당하는 일(engine/events/fit.js)은 세계의 흐름을 따른다(2026-12-13 QA).
// 교는 동쪽으로 돌아선 1511년부터 휴전 1517년까지만 중원 문파를 친다. 사파 세력이 정파 문파를 치는 것은 사도련이 칼을 든 1515~1516년과 련이 쪼개진 1535년 뒤다. 그 밖에는 다툼이 기별로만 닿는다
LIFE.V2RAID = function (P, f, foe) {
  if (!P.v2) return true;
  const y = P.year;
  const FL = LIFE.FALL, X = P.world && P.world.v2, on = FL && FL.on(X); // 천산이 무너진 세상에서는 맹의 밤부터 결전까지 교가 문파를 친다. 그동안 정파와 사파는 한편이다
  if (foe.t === '마') return y >= 1511 && y <= 1517 || !!on && X.firedSet.night_out != null && y >= X.firedSet.night_out && (X.firedSet.fall_out == null || y <= X.firedSet.fall_out);
  if (foe.t === '사' && f.t === '정') return (y >= 1515 && y <= 1516) || !on && y >= 1535;
  return true;
};
// 마을에 마교의 무리가 나타나 사람을 끌고 가는 일도 정마대전 동안 서쪽 길목에서만 일어난다(2026-12-13 QA: 정마대전 전에 화산 아래에 마교도가 나타났다)
LIFE.V2INC = function (P, kind) {
  if (!P.v2 || kind !== 'demon') return true;
  const p = G.PLACES2[P.place], y = P.year;
  return y >= 1512 && y <= 1516 && !!p && ['감숙', '섬서', '청해', '신강', '하남'].includes(p.r);
};

// ---------- 대회: 공통 접수·예선·본선 규칙 ----------
function tournamentPool(P, kind) {
  const X=P.world.v2,out=[],seen=new Set(),i=I();
  const add=(p,realm)=>{
    const age=P.year-p.born;if(age<15||(kind==='용봉'&&age>29)||X.people[p.id]?.diedY!=null||seen.has(p.name))return;
    const n=(P.bonds||[]).find(b=>b.v2id===p.id)||i.makeNpc(P,'대회 출전 고수',[realm-P.realm,realm-P.realm],{name:p.name,sex:p.sex,band:[realm,realm],legendary:realm>=7});
    n.age=age;n.realm=Math.max(n.realm||0,realm);n.v2id=p.id;n.fid=p.fid;n.org=(FDEF[p.fid]||{}).n;
    if(LIFE.TOURNAMENT.npcEligible(n,kind)){out.push(n);seen.add(p.name)}
  };
  for(const q of PEERS)if(q.side==='정'||q.ronin)add(q,peerRealm(q,P.year));
  for(const p of PEOPLE)if((FDEF[p.fid]||{}).t!=='마')add(p,realmAt(p,P.year));
  return out;
}
function* yongbong(P, mo) {
  P.month=mo;
  if(yield*G.YB.bid(P,mo))return null; // 제 발로 가는 판(v4)에서는 봄에 기별만 온다
  if(G.YB.near(P,mo)){P.v2.queue.push({k:'yongbong',y:P.year,mo:mo+1});return null;} // 낙양으로 가는 길 위에서 팔월을 맞았다. 다음 달까지 기다린다
  const s=yield*G.YB.run(P); // v2/engine/activities/yongbong.js
  if(LIFE.ARC&&LIFE.ARC.onTour)LIFE.ARC.onTour(P,s);
  const X=P.world.v2;X.yongbong=X.yongbong||{};X.yongbong[P.year]=s.result==='우승'?P.name:'개최';return s;
}
function* tianxia(P, mo) { P.month=mo;return yield*LIFE.TOURNAMENT.run(P,'천하',{pool:()=>tournamentPool(P,'천하')}); }
V2.tournaments={yongbong,tianxia,pool:tournamentPool};
// 또래의 경지: 열셋 전에는 범인, 그 뒤 재능과 나이로 오른다(초절정까지. 화경은 세계가 따로 정한다)
// 표가 없는 또래는 규칙으로 자란다(v2/engine/systems/growth.js GR.world). 아래 어림셈은 지금 생의 올해가 아닌 해를 물을 때만 쓴다
function peerDesign(q, y) { const lb = LIFE.BORN && LIFE.BORN.realm(q.id, y); if (lb) return lb.realm * 3 + lb.stage; const up = (W.PEER_REALM || {})[q.id]; if (up) { let c = 0; for (const [a, v] of up) if (y >= a) c = v; return c; } const age = y - q.born; return age < 13 ? 0 : Math.max(0, Math.min(17, Math.round(((q.talent || 60) - 40) / 8 + (age - 14) / 2.6))); }
function peerRealm(q, y) { const c = liveCell(q, y); return Math.floor((c == null ? peerDesign(q, y) : c) / 3); }
// 또래를 생에 들인다: 어릴 적 동네(시작점)와, 사문에 든 뒤 같은 문하
const CHILD_PEERS = {
  jeong: q => q.fid === 'huashan' && q.born >= 1489 && q.born <= 1494 && q.id !== 'pr_go_untaek', shaolin: q => q.fid === 'shaolin', namgung: q => q.fid === 'namgung', tang: q => q.fid === 'tang',
  sa: q => q.side === '사' && ['heishui', 'haomun', 'river', 'tiexue', 'sado'].includes(q.fid), nokrim: q => q.fid === 'nokrim', river: q => q.fid === 'river',
  ma: q => q.side === '마', bingung: q => q.fid === 'bingung' && q.id !== 'pr_ulgar', /* 울가르는 열 살이 되어서야 북해에 온다 */ guan: q => q.fid === 'jinyiwei', il: q => q.side === '일반' && q.home !== 'suzhou', il_s: q => q.home === 'suzhou',
};
function peerIntro(P, X) {
  // 도청하는 2026-12-26에 화산에서 종남으로 옮겼다. 그 전에 저장한 생에서 만난 사람도 소속을 맞춘다
  for (const b of P.bonds || []) if (b.v2id === 'pr_do_cheongha' && b.fid === 'huashan') { b.fid = 'zhongnan'; b.org = (FDEF.zhongnan || {}).n; }
  const i = I(), alive = q => !V2.isPlayer(P, q.id) && X.people[q.id] && X.people[q.id].diedY == null && q.born <= P.year;
  if (!P.v2.kidPeers && P.age >= 7 && !P.captivity && !P.jail && P.place===(V2.startOf(P)||{}).home && !P.flags.leftHome) {
    P.v2.kidPeers = true;
    const pool = PEERS.filter(q => CHILD_PEERS[P.v2.start] && CHILD_PEERS[P.v2.start](q) && alive(q) && Math.abs(q.born - (P.year - P.age)) <= 4);
    const pick = pool.sort((a, b) => strHash(a.id + P.seed) - strHash(b.id + P.seed)).filter(q => !(LIFE.VIL && LIFE.VIL.other(P, q.id))).slice(0, 2);
    if (pick.length) {
      for (const q of pick) meetPeer(P, q, '아는 사람');
      const where = (V2.startOf(P) || {}).kid || '동네';
      i.say(P, `${where}에서 얼굴을 익힌 또래가 있었다. ${pick.map(q => q.name).join(', ')}.`, '', P.month || 3);
    }
  }
  const fid = P.member && P.member.fid;
  if (fid && P.age >= 8) {
    P.v2.peerFid = fid;
    const pool = PEERS.filter(q => q.fid === fid && alive(q) && P.year-q.born>=6 && Math.abs(q.born - (P.year - P.age)) <= 6 && !(P.bonds || []).some(b => b.v2id === q.id));
    const pick = pool.sort((a, b) => strHash(a.id + P.seed) - strHash(b.id + P.seed)).slice(0, 3);
    if (pick.length) {
      for (const q of pick) { const n = meetPeer(P, q, '동료'); if (n) n.peerNote = `${q.personality} ${q.want ? '바라는 것은 ' + q.want + '.' : ''}`; }
      const f = i.facDef(fid);
      i.say(P, `${f ? f.n + '의 ' : ''}같은 항렬 또래들을 알게 되었다. ${pick.map(q => q.name).join(', ')}.`, '', P.month || 3); // 겉모습 칸 첫 구절을 괄호로 드러내지 않는다(원장 L-A349)
    }
  }
}
// 후기지수를 만난다
// 생김새 글과 어긋나는 얼굴이 뽑히던 또래(창백하고 마른 당문경이 웃는 뚱보로 나왔다): 젊을 때 처음 만나면 이 그림으로 정해 둔다. 나이 든 얼굴은 ui/core.js가 잇는다
const PEER_FACE = { pr_dang_mungyeong: 'K_sect_g3m_5', pr_un_hakjin: 'K_sect_g3m_6', pr_seok_daeung: 'K_sect_g3m_3' };
function peerFace(P, b, q) {
  const id = PEER_FACE[q.id], a = P.year - q.born; if (!id || typeof faceStage === 'undefined' || faceStage(a) !== 2) return;
  if (!(P.faceMemo instanceof Map)) P.faceMemo = new Map(); if (!P.faceMemo.has(q.name)) P.faceMemo.set(q.name, { id, sex: q.sex, st: 2, dis: false, weak: false });
}
function meetPeer(P, q, rel) {
  if (!q || V2.isPlayer(P, q.id)) return null;
  const i = I();
  let b = (P.bonds || []).find(x => x.v2id === q.id);
  if (!b) {
    const y = P.year, r = peerRealm(q, y);
    b = i.makeNpc(P, seatAt(q, y, '후기지수'), [0, 0], { name: q.name, sex: q.sex, band: [r, r] });
    b.v2id = q.id; b.v2peer = true; b.age = y - q.born; b.fid = q.fid; b.org = (FDEF[q.fid] || {}).n; b.peer = true;
    if (q.want) b.want = q.want; if (q.personality) { b.persona=q.personality; b.temper=q.personality; } if (q.looks) b.lookTxt = q.looks; /* 생김새 글은 따로 둔다. 예전에는 숫자 생김새(engine/relationships/looks.js)를 글로 덮어 고백 판정 문턱이 NaN이 됐다(2026-12-24) */
  }
  peerFace(P, b, q);
  if (LIFE.GROW) LIFE.GROW.sync(P, b);
  if (LIFE.BORN && LIFE.BORN.is(b)) LIFE.BORN.seat(P, b);
  i.meet(P, b, rel);
  return b;
}
V2.meetPeer = meetPeer; V2.peerDesign = peerDesign; V2.peerRealm = peerRealm; V2.realmAt = realmAt;

// ---------- ver 1에 끼우기 ----------
const mine2 = (P, t) => { const s = String(t), f = P.member && I().facDef(P.member.fid), p = G.PLACES2[P.place]; return /대전|전쟁|휴전|침공|천마|맹주|난리|쳤다|무너졌/.test(s) || !!f && s.includes(f.n) || !!p && (s.includes(p.n) || s.includes(p.r)) || (P.bonds || []).some(b => b.name && (b.bond || 0) >= 20 && s.includes(b.name)); };
LIFE.V2NEWS = (P, mo) => { if (P.v2 && LIFE.INNER) LIFE.INNER.month(P, mo); const q = P.v2 && P.v2.newsQ; if (!q || !q.length) return; const i = I(), hi = Math.max(mo, ...((P.card && P.card.year === P.year ? P.card.lines : []).map(l => l.m || 0))); for (const x of q.filter(x => x.y === P.year && x.mo <= mo)) if ((x.must /* 천하가 다 아는 일 */ || mine2(P, x.t) || P.R() < 0.38) && !(LIFE.INNER && LIFE.INNER.hold(P, x.t))) i.say(P, x.t, x.cls || 'world', hi); /* 나와 닿지 않는 먼 세력의 소식은 반만 듣는다 */ P.v2.newsQ = q.filter(x => !(x.y === P.year && x.mo <= mo)); };
const D = LIFE.D, oPlan = D.plan, oSlot = D.slot;
D.plan = function (P, put, closed, sch) {
  oPlan.call(this, P, put, closed, sch);
  if (P.v2) v2PlayerYear(P, put, closed);
};
D.slot = function* (P, k, mo) {
  if (k !== 'v2') { yield* oSlot.call(this, P, k, mo); return; }
  if (P.v2) yield* v2Slot(P, mo);
};
// 묻지 않고 넘기는 갈림길(2026-12-10 사용자 QA): 할 일 고르기는 계절마다 한 번(3·6·9·11월)만, 고를 일이 둘 이상일 때만 묻고 나머지는 하던 일과대로 둔다.
// 영초·비급 소문은 두 해에 한 번만 붙잡는다. 나머지는 흘려듣는다
const ASK_MONTHS = new Set(W.SEASON_MONTH);
function quietAnswer(P, v) {
  const k = String(v.ask), opts = v.options || [];
  const label = o => String(Array.isArray(o) ? o[0] : o && typeof o === 'object' ? (o.t || o.n || '') : o);
  if (/^이번 달 할 일/.test(k) && !v.due && !/ · /.test(k) && !LIFE.DIR.todo(P, opts, ASK_MONTHS)) { /* 2026-12-24 사용자: 비슷한 선택지만 나온다. 일과를 묻는 창은 두 해에 한 번. 그 사이에는 인연 탭에서 사람을 직접 찾는다 */ const r = opts.findIndex(o => /하던 대로|일과/.test(label(o))); return r >= 0 ? r : opts.length - 1; } // 고른 줄에 '99'가 찍히지 않게 '하던 대로'를 고른다. 할 만한 일이 하나뿐인 달(그 일 / 일과)은 묻지 않고 일과대로 둔다
  // 영약을 못 받은 해에 맞수가 호법을 청하는 갈림길은 처음 한 번만 묻는다. 그 뒤로는 앞서 고른 대로 한다(같은 물음의 되풀이)
  { const a = LIFE.DIR.same(P, v); if (a != null) return a; } // 같은 물음이 같은 선택지로 세 번째 오면 앞서 고른 대로 한다(engine/events/director.js)
  if (k === '영약의 차례' && (v.options || []).some(o => /혼자 문을 걸어 잠그고 먹는다/.test(String(Array.isArray(o) ? o[0] : o && o.t || '')))) { P.v2.exMe = (P.v2.exMe || 0) + 1; if (P.v2.exMe > 1) { const r = opts.findIndex(o => /호법을 부탁한다/.test(label(o))); if (r >= 0) return r; const q = opts.findIndex(o => label(o) === P.v2.exMeT); if (q >= 0) return q; return opts.length - 1; } } // 받은 해도 두 번째부터는 가장 가까운 이에게 맡긴다
  if (k === '영약의 차례' && (v.options || []).some(o => /호법을 서 준다/.test(String(Array.isArray(o) ? o[0] : o && o.t || '')))) { P.v2.exAsk = (P.v2.exAsk || 0) + 1; if (P.v2.exAsk > 1 && P.v2.exPick != null) return P.v2.exPick; }
  if (k === '소문') {
    const skip = opts.findIndex(o => /흘려듣|지나친|그만둔/.test(label(o)));
    if (skip < 0) return null;
    const why = rumorWhy(P, v.text);
    if (!why) { P.v2.rumorQuiet = v.text; return skip; } // 쫓을 까닭이 없거나 몸이 매였으면 소식으로만 듣는다
    v.text = v.text + ' ' + why;
  }
  // 열 살에 집 앞 사문에 드는 출신은 그 전에 다른 문파의 산문 시험을 보러 떠나지 않는다(화산 아이가 무당 산문 앞에 서는 일)
  if (k === '산문이 열린다' && !P.member && (V2.startOf(P) || {}).sect && P.age < 11) { const r = opts.findIndex(o => /집에 남는다|나서지 않는다/.test(label(o))); if (r >= 0) return r; }
  // 교의 아이는 열다섯에 교를 나갈 길이 없다. 성인식은 묻지 않고 교에 남는다(배교자는 쫓긴다)
  if (k === '성인식' && P.member && P.member.fid === 'demon') { const r = opts.findIndex(o => /에 남아 수련한다/.test(label(o))); if (r >= 0) return r; }
  return null;
}
// 자동 진행(게이트, 화면의 '자동')은 phase 1의 뜻대로 대개 사문에 남는다. 사람이 고를 때는 그대로 다 고를 수 있다
const LEAVE = /사문을 나와 내 길을|칼을 내려놓고 생업으로|[을를] 나와 /;
// ver 1의 용봉지회(네 해마다)와 천하제일 비무(열 해마다)는 ver 2의 용봉지회(세 해마다)·1538년 대회와 겹친다. ver 2에서는 열지 않는다
if (LIFE.F && LIFE.F.ok) { const oOk = LIFE.F.ok; LIFE.F.ok = function (P, key) {
  if (P && P.v2 && (key === '용봉' || key === '천하')) return false;
  // 고을 무림대회는 한 생에 두 번까지, 전란 중이나 용봉지회가 열리는 해에는 열리지 않는다(2026-12-10 QA: 한 생에 다섯 번 넘게 나왔다)
  if (P && P.v2 && key === '지역대회') { const X = P.world && P.world.v2; if ((P.v2.regionAsk || 0) >= 2 || (X && warOn(X)) || yongbongYear(P.year)) return false; P.v2.regionAsk = (P.v2.regionAsk || 0) + 1; }
  return oOk.apply(this, arguments); }; }
const oAuto = LIFE.autoPick;
LIFE.autoPick = function (P, opts, R) {
  if (P && P.v2 && Array.isArray(opts)) {
    const lab = o => String(Array.isArray(o) ? o[0] : o);
    const r = opts.findIndex(o => /에 남아 수련한다$/.test(lab(o))); if (r >= 0 && (R || Math.random)() < 0.85) return r;
    // 제 발로 사문을 나오는 갈래(사문을 나와 내 길을, 칼을 내려놓고 생업으로)는 자동 진행이 열에 아홉은 피한다
    if (P.member && opts.some(o => LEAVE.test(lab(o))) && (R || Math.random)() < 0.9) {
      const keep = opts.map((o, k) => k).filter(k => !LEAVE.test(lab(opts[k])));
      if (keep.length) { const a = oAuto.apply(this, arguments); return keep.includes(a) ? a : keep[0]; }
    }
  }
  return oAuto.apply(this, arguments);
};
// 갈림길이 있었던 달을 적는다(큰 사건 장면을 다른 갈림길과 같은 달에 두지 않으려고)
const oRun = LIFE.run;
const V2_LAST = 1639;
LIFE.run = function* (P) {
  const g = oRun(P); let r = g.next();
  while (!r.done) {
    const v = r.value;
    // 생의 끝: 죽거나 1639년이 저물면 끝난다(docs/archive/history/v2-phase1.md). 그 뒤의 세계는 v2가 굴리지 않는다
    if (P.v2 && v && v.tick === 'year' && P.alive && P.year >= V2_LAST + 1) {
      P.alive = false; P.causeKind = 'era'; P.cause = `그해의 마지막 날이 저물었다. 이 시대의 이야기는 여기서 닫힌다`;
      I().say(P, `그해의 마지막 날이 저물었다. 삼신과 오존십왕의 시대를 지나 여기까지 살았다.`, 'big');
    }
    const auto = P.v2 && v && v.ask ? quietAnswer(P, v) : null;
    if (auto != null) { scrubLog(P); r = g.next(auto); if (P.v2 && P.v2.rumorQuiet) rumorQuietFix(P); continue; }
    if (v && v.ask && P.v2) {
      const k = P.year + '-' + (P.month || 0); const m = P.v2.askMo = P.v2.askMo || {};
      if (P.v2.sceneMo && P.v2.sceneMo !== k) P.v2.sceneMo = null;
      const insideScene = P.v2.sceneMo === k && (LIFE.srcOf(P) || []).includes('d:v2'), continuation = insideScene && m[k + 'scene'] === P.v2.sceneSerial;
      if (P.v2.sceneMo === k && m[k] && !v.step && !continuation /* 같은 장면 호출에서 이어 고르는 물음은 겹침이 아니다 */ && !m[k + 's']) { P.v2.clash = (P.v2.clash || 0) + 1; m[k + 's'] = 1; }
      m[k] = (m[k] || 0) + 1; if (insideScene) m[k + 'scene'] = P.v2.sceneSerial;
      if (P.v2.sceneMo === k) m[k + 's'] = m[k + 's'] || 0;
    }
    scrubLog(P);
    if (v && v.ask && typeof v.text === 'string') v.text = trimScene(scrubText(v.text));
    if (v && v.ask && Array.isArray(v.options)) for (const o of v.options) if (o) { if (typeof o.t === 'string') o.t = scrubText(o.t); if (typeof o.d === 'string') o.d = scrubText(o.d); }
    // 사문·세가·교·관에 매인 몸에게 「수소문한다」(소문을 찾아 길을 나섬)는 맞지 않는다. 그 갈래를 빼고 묻는다(2026-12-10 사용자)
    const f2 = P.v2 && P.member && I().facDef(P.member.fid), bound = f2 && !HAULERS.includes(f2.id);
    const keep = bound && v && v.ask && Array.isArray(v.options) && v.options.length >= 2 ? v.options.map((o, j) => /수소문한다/.test(String(Array.isArray(o) ? o[0] : o && o.t || '')) ? -1 : j).filter(j => j >= 0) : null;
    if (keep && keep.length === 1 && keep.length < v.options.length) { r = g.next(keep[0]); continue; } // 남는 길이 하나뿐이면 묻지 않는다
    if (keep && keep.length < v.options.length && keep.length >= 2) { let vv = Object.assign({}, v, { options: keep.map(j => v.options[j]) }); if (LIFE.V3) vv = LIFE.V3.recountMenu(vv); const a = yield vv; r = g.next(a == null || typeof a !== 'number' ? a : keep[a] != null ? keep[a] : a); const L = P.log && P.log[P.log.length - 1]; if (L && L.lines) for (const x of L.lines.slice(-6)) if (x && typeof x.t === 'string' && /^고를 수 있던 길: /.test(x.t)) x.t = x.t.split(' · ').filter(w => !/수소문한다/.test(w)).join(' · ').replace(/^고를 수 있던 길: 수소문한다[^·]*(· )?/, '고를 수 있던 길: '); continue; }
    const a = yield v; if (P.v2) LIFE.DIR.picked(P, a); if (P.v2 && v && v.ask === '영약의 차례' && (v.options || []).some(o => /호법을 서 준다/.test(String(Array.isArray(o) ? o[0] : o && o.t || '')))) P.v2.exPick = a; if (P.v2 && v && v.ask === '영약의 차례' && (v.options || []).some(o => /혼자 문을 걸어 잠그고 먹는다/.test(String(Array.isArray(o) ? o[0] : o && o.t || ''))) && v.options && v.options[a]) P.v2.exMeT = String(Array.isArray(v.options[a]) ? v.options[a][0] : v.options[a].t || ''); r = g.next(a);
  }
  V2.syncPlayer(P);
  scrubLog(P);
  return r.value;
};
// 소문(2026-12-10 사용자): 소문은 할 일이 없어 쫓는 일거리가 아니다. 큰 소문(신투의 비고, 전설 고수의 무덤, 멸문 문파의 비급, 신병, 천년 영초)은
// 강호 전체에 도는 소식이고, 작은 소문(영물, 현상금)은 내 급에 맞는 일거리다. 쫓는 갈림길은 몸이 자유롭고(사문·세가·교·관에 매이지 않음)
// 쫓을 까닭(내상, 막힌 경지, 빈 주머니, 이름)이 있을 때만 나온다. 아니면 소식 한 줄로만 남는다
const RUMOR_KIND = [['신투', '신투의 무덤', 2], ['전설 고수', '전설 고수의 무덤', 2], ['비급이 나타났다', '비급 출세', 2], ['신병이기', '신병이기', 2], ['천년 묵은 영초', '천년 영초', 2], ['영물', '영물', 1], ['현상금', '흉적 현상금', 1]];
function rumorWhy(P, text) {
  const t = String(text || ''), k = RUMOR_KIND.find(([w]) => t.includes(w)); if (!k) return null;
  const [, kind, big] = k, f = P.member && I().facDef(P.member.fid);
  const bound = f && !HAULERS.includes(f.id); // 문파·세가·교·관부의 사람은 제 마음대로 길을 나서지 못한다
  if (bound || P.age < 16 || (P.hurt || 0) >= 2 && kind !== '천년 영초') return null;
  const poor = (P.wealth || 0) < 5, hurt = (P.hurt || 0) >= 1;
  if (kind === '천년 영초') return hurt ? '몸 안의 묵은 상처를 생각하면 흘려들을 소문이 아니었다.' : P.realm >= 3 ? '그만한 영약이면 경지 하나를 넘을 수 있다.' : null;
  if (kind === '비급 출세') return P.realm >= 2 && P.realm <= 4 ? '몇 해째 같은 자리를 맴도는 무공을 생각했다.' : null;
  if (kind === '신병이기') return P.realm >= 3 ? '손에 맞는 칼 한 자루가 아쉬운 참이었다.' : null;
  if (kind === '신투의 무덤' || kind === '전설 고수의 무덤') return null; // 무덤 이야기는 사이드 스토리 「누구의 무덤」(v2/data/side/tomb.js) 하나로 한다. 이 둘은 소식으로만 듣는다
  if (kind === '영물') return P.realm >= 2 ? '영물의 내단이면 내공 몇 해를 건너뛴다.' : null;
  if (kind === '흉적 현상금') return P.realm >= 1 && P.realm <= 4 && (poor || P.age < 30) ? (poor ? '주머니가 비어 있었다. 현상금이면 한 해를 버틴다.' : '이름을 알릴 기회였다.') : null;
  return null;
}
// 소식으로만 들은 소문: ver 1이 남긴 「▸ 흘려듣는다」와 「고를 수 있던 길」 줄을 지우고, 듣기만 한 소식 한 줄로 바꾼다
function rumorQuietFix(P) {
  const t = P.v2.rumorQuiet; P.v2.rumorQuiet = null;
  const L = P.log && P.log[P.log.length - 1]; if (!L || !L.lines) return;
  const ls = L.lines; let hit = false;
  for (let j = ls.length - 1; j >= Math.max(0, ls.length - 6); j--) {
    const x = ls[j]; if (!x || typeof x.t !== 'string') continue;
    if (x.t === '▸ 흘려듣는다' || /^고를 수 있던 길: 쫓는다/.test(x.t)) { ls.splice(j, 1); continue; }
    if (!hit && x.t === t) { hit = true; const k = RUMOR_KIND.find(([w]) => t.includes(w)); if (!k || k[2] < 2) { ls.splice(j, 1); continue; } x.t = '강호 소식: ' + t.replace(/소문이 돈다\.$/, '소문이 돌았다.'); x.c = 'rumor'; } // 작은 소문(영물, 현상금)은 쫓지 않을 사람에게는 남길 까닭이 없다
  }
}
// 싸운 상대가 ver 2 사람이면 기억해 두었다가 그해 생사를 맞춘다
const oFight = LIFE.onFight;
LIFE.onFight = function (P, n, opts) {
  if (oFight) oFight(P, n, opts);
  if (P && P.v2 && n && !n.v2id && n.name && BY_NAME[n.name] && (n.legend || n.seated)) n.v2id = BY_NAME[n.name].id;
  if (P && P.v2 && n && n.v2id) (P.v2.fought = P.v2.fought || []).push(n);
};

G.WORLDSIM = V2WS;

// ---------- 검사기(tools/checks/v2_gate.js)가 보는 것 ----------
V2.GONE_NAMES = W.GONE_NAMES;
V2.PEERS = PEERS;
V2.PEOPLE = PEOPLE.map(p => ({ id: p.id, name: p.name, born: p.born, died: p.died, tie: p.tie }));
V2.START_HOME = Object.fromEntries(W.START_IDS.map(k => [k, [W.STARTS[k].home]]));
V2.SEAT_CHECK = (() => {
  const out = {};
  for (const y of [1490, 1505, 1515, 1516, 1517, 1533, 1536, 1545]) {
    const s = out[y] = {};
    for (const [fid, list] of Object.entries(W.SEATS)) { const e = list.find(([, a, b]) => a <= y && y < b); if (e && e[0]) s[fid] = e[0]; }
  }
  return out;
})();
V2.SEAT_SHARE_OK = (pid, fids) => fids.length === 2 && W.SHARE_OK.some(([a, b]) => fids.includes(a) && fids.includes(b));
V2.BIG = BIG.map(b => ({ id: b.id, y: b.y, y0: b.y0, need: b.need }));
V2.NO_FALL = ['league', 'sado', 'demon'];
V2.BY_NAME = BY_NAME; V2.BY_ID = BY_ID; V2.W = W;
})(typeof window !== 'undefined' ? window : globalThis);
