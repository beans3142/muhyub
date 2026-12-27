// 하찮은 일(2026-12-27 사용자: 어느 정도 올라왔거나 이미 겪었거나 지금 내 경지, 직책, 재산에 비해 하찮으면 저절로 진행되고 요약에 보인다).
// 설계는 docs/design/story/life-paths.md 2절. 사건이 작은가가 아니라 지금의 나에게 작은가를 잰다. 고르기 흐름은 src/engine/selfact.js가 부르고, 보여 주는 곳은 src/engine/monthlog.js다.
//  TRIFLE.may(P, q)      이 물음이 지금 나에게 하찮은가. 하찮으면 { why, i, l }(까닭과 고를 길), 아니면 null
//  TRIFLE.line(P, r, ls) 지나간 일 한 줄. 그 사건에 원래 적힌 도입과 결과 글만 쓴다
//  TRIFLE.day(P)         물음 없이 한 줄로 지나가는 하루(소일). 글은 src/data/events/trifle/*.js(G.TRIFLE_DAY)
// 난수(P.R)를 쓰지 않는다. 해, 이름, 사건에서 나온 정해진 값으로 고르므로 이어 해도 같다.
(function (G) {
'use strict';
const LIFE = G.LIFE; if (!LIFE) return;
const T = LIFE.TRIFLE = { off: false, ask: false /* 화면 설정 「하찮은 일도 직접 고르기」가 켠다(src/ui/triset.js) */ }, I = () => LIFE._in;
const plain = s => String(s == null ? '' : s).replace(/<[^>]+>/g, '').replace(/[\u2060\u2063]/g, '').replace(/\s+/g, ' ').trim();
const hash = s => { let x = 7; for (const ch of String(s)) x = (x * 31 + ch.charCodeAt(0)) >>> 0; return x; };
T.WHY = { 무공: '상대가 되지 않는 일', 솜씨: '손에 익은 일', 돈: '푼돈이 걸린 일', 자리: '아랫사람에게 맡긴 일', 겪음: '이미 겪어 본 일', 이름: '이름만으로 풀린 일' };

// ---------- 걸린 것 ----------
const SRC = new Set(['유람', '협행', '의뢰', '생업', '쉼', '벗', '표행', '세력', '강호', '낭인', '문파', '무대', '소문', '빚', '관부', undefined /* 이름표 없는 새 장면. 귀한 것이 걸린 장면은 대장이 뺀다 */]);
const LOVE = ['배우자', '정인', '혼약', '마음에 둔 사람'], CLOSE = ['원수', '스승', '제자', '의형제', '맞수'];
// 놓치면 아까운 것이나 다음 이야기로 이어지는 씨앗이 하나라도 있으면 묻는다
const SEED = /^(next|mark|unmark|thread|hook|rungup|rungdown|art|manual|pill|weapon|trait|enlight|realm|rank|epithet|career|move|found|jail|wanted|biz|men|title|leave|retire|poison|qiNature|treat|land|vassal|expel|debt|plan|chance|seek|time|sp|wealth%|flip|study)/;
// 되돌릴 수 없는 것. 이것이 걸린 장면은 언제나 묻는다. 나머지 씨앗(next, mark, thread…)은 지금의 나에게 하찮으면 놓아 보낸다
const HEAVY = /^(rungup|rungdown|art|manual|pill|weapon|trait|enlight|realm|rank|epithet|career|move|jail|wanted|biz|men|title|leave|retire|poison|qiNature|treat|land|vassal|expel|time|sp|wealth%|death|maim)/; T.HEAVY = HEAVY;
const OKREL = /^rel:(벗|아는 사람|단골|은인|은혜 입은 이|이웃|동료)$/;
const num = e => { const m = /([+-])(\d+(?:\.\d+)?)/.exec(e); return m ? +m[2] : 0; };
const fxOf = c => [].concat(c.ok || [], c.bad || [], c.crit || [], c.fum || []).map(String);
// 이 길에 걸린 것: 2 묻는다(씨앗, 귀한 것) · 1 무겁다(크게 다친다) · 0 가볍다
function weigh(P, c) {
  let w = 0;
  for (const e of fxOf(c)) {
    if (SEED.test(e)) return 2;
    if (/^rel:/.test(e) && !OKREL.test(e)) return 2;
    if (/^(death|maim)/.test(e) || /^hurt:(중상|위중)/.test(e)) w = 1;
    if (/^wealth-/.test(e) && num(e) > Math.max(6, (P.wealth || 0) * 0.08)) w = Math.max(w, 1);
    if (/^wealth\+/.test(e) && num(e) > Math.max(25, (P.wealth || 0) * 0.15)) return 2; // 지금 살림에 큰돈이면 하찮지 않다
    if (/^fame\+/.test(e) && num(e) > Math.max(60, (P.fame || 0) * 0.15)) return 2;
    if (/^(fame|merit|rep)-/.test(e) && num(e) > 40 || /^infamy\+/.test(e) && num(e) > Math.max(30, (P.infamy || 0) * 0.2)) w = Math.max(w, 1);
  }
  return w;
}
const KIND = [['시비', /시비|왈패|취객|주정|행패/], ['거지', /거지|구걸|걸인/], ['도둑', /소매치기|도둑|좀도둑/], ['값', /흥정|외상|바가지|저울/], ['길손', /길손|나그네|길동무|길을 묻/], ['잔일', /심부름|순찰|번을|창고|청소|장부/], ['손님', /손님|단골/]];
const kindOf = t => { const s = `${t.n || ''}`; const k = KIND.find(x => x[1].test(s)); return k ? k[0] : null; };
const LOW = /심부름|순찰|번을 서|신참|허드렛|창고|청소|물을 긷|짐을 나르|문지기|장보기|초소/;
const boss = P => !!P.force || !!(P.member && ((P.member.rank || 0) >= 5 || I().isHead && I().isHead(P)));
function reason(P, q, t, chs) {
  const n = q.who, need = t.need || {}, fight = chs.some(c => c.c === '싸움'), myC = P.career && [].concat(need.career || []).includes(P.career);
  if (fight && n && (P.realm || 0) >= 3 && (n.realm || 0) <= P.realm - 2 && !n.men) return '무공';
  if (myC && (P.rung || 0) >= Math.max(2, (need.rung || 0) + 2)) return '솜씨';
  if (!fight && boss(P) && LOW.test(`${t.n} ${plain(t.s)}`)) return '자리';
  const all = chs.flatMap(fxOf), money = all.some(e => /^wealth/.test(e)) && all.every(e => /^(wealth|bond|align|skill|infamy|fame|rel:(아는 사람|벗|단골))/.test(e));
  const person = PERSON.test(plain(`${t.n} ${t.s || ''} ${q.text || ''}`));
  if (!fight && money && !person && (P.wealth || 0) >= 200 && Math.max(...all.filter(e => /^wealth/.test(e)).map(num)) <= P.wealth * 0.03) return '돈';
  const k = kindOf(t); if (!person && ((P.used && P.used[t.id] || 0) >= 3 || k && ((P.triK || {})[k] || 0) >= 4)) return '겪음';
  return null;
}
T.reason = reason; T.weigh = weigh; T.SEED = SEED; T.OKREL = OKREL; T.SRC = SRC;
// 새 장면 형식(src/engine/events/act.js): 길마다 걸린 것은 미리 짚어 둔 대장(src/data/events/trifle/ledger.js)에서 읽는다. 대장에 없는 장면은 묻는다
function actMay(P, q) {
  const { t, h, opts, ctx, main } = q._ac, U = P.triU || (P.triU = {}), seen = U[t.id] || 0; if (!q.step && !q._tpU) { q._tpU = 1; U[t.id] = seen + 1; } // 같은 사건을 몇 번 겪었는가
  const led = (G.TRIFLE_LEDGER || {})[`${t.id}/${h.id}`]; if (!led || q.step || !SRC.has(t.src) || GRAVE.test(`${t.id} ${t.n} ${h.title || ''}`)) return null;
  const body = plain(`${t.n} ${h.title || ''} ${q.text || ''} ${(q.options || []).map(o => plain(Array.isArray(o) ? o[0] : o && o.t || o)).join(' ')}`);
  if (GRAVE_BODY.test(body)) return null; // 사람의 앞날이 걸린 일은 내가 아무리 높아도 내 손으로 고른다
  const k = kindOf(t); if (k && !q._tpN) { q._tpN = 1; const m = P.triK || (P.triK = {}); m[k] = (m[k] || 0) + 1; }
  const cast = Object.values((ctx && ctx.cast) || {}); if (cast.some(blood) || !seen && cast.some(dear)) return null; // 연인·식구·원수·스승과의 일은 언제나 묻고, 가까운 사람과의 일은 이미 겪은 일만 지나간다
  const v = opts.map(o => led[o.id]); if (v.some(x => x && x[0] === 3)) return null; const near = cast.some(dear), seed = v.some(x => x && x[0] === 2), big = v.some(x => x && (x[1] > Math.max(25, (P.wealth || 0) * 0.15) || x[2] > Math.max(60, (P.fame || 0) * 0.15))); if (big) return null;
  const n = main, need = t.need || {}, myC = P.career && [].concat(need.career || []).includes(P.career), money = v.some(x => x && x[1]);
  const foe = /싸운다|벤다|친다|맞선다|때린다|칼을 뽑|주먹|겨룬다|붙잡는다|제압/.test(body); // 싸울 길이 있는 일에만 경지를 잰다
  const person = PERSON.test(body), loud = /맹|교주|회합|천하|서찰|무림/.test(body) || need.fame || need.rank || need.men;
  const why = foe && n && !n.men && (P.realm || 0) >= 3 && (n.realm || 0) <= P.realm - 2 ? '무공'
    : myC && (P.rung || 0) >= Math.max(2, (need.rung || 0) + 2) ? '솜씨'
    : boss(P) && LOW.test(`${t.n} ${h.title || ''} ${plain(q.text)}`) ? '자리'
    : money && !person && (P.wealth || 0) >= 200 && Math.max(...v.map(x => x ? x[1] : 0)) <= P.wealth * 0.03 ? '돈'
    : !person && (seen >= (seed ? 2 : 1) || k && ((P.triK || {})[k] || 0) >= 4) ? '겪음'
    : !seed && !near && !loud && (P.fame || 0) >= 8000 && !(P.year - P.triNm < 3) && Math.max(...v.map(x => x ? x[2] : 0)) <= P.fame * 0.01 ? '이름' : null;
  if (!why || seed && why === '돈' || near && why !== '겪음') return null; if (why === '이름') P.triNm = P.year;
  const lab = o => plain(Array.isArray(o) ? o[0] : o && o.t || o), by = new Map((q._oid || []).map(([id, x]) => [plain(x), id])); // 뒤에 온 층이 길을 걸러 차례가 바뀌었을 수 있어 글로 찾는다
  return take(P, q, q.options.map((o, i) => i).filter(i => { const x = led[by.get(lab(q.options[i]))]; return x && x[0] === 0; }), why);
}
const GRAVE = /^(jw_|run_|px_|md_|love_|kid_|v_|s4_|self_)|전쟁|전장|청부|명단|죽|유언|무덤|장례|복수|원수|업둥이|아기|시험|피난|혼담|임무|고아/; // 지금의 내가 강해도 하찮다고 할 수 없는 일
// 본문에 이런 것이 걸려 있으면 아무리 내가 높아도 묻는다(2026-12-27 점검: 목이 잘릴 사람, 혼사, 산채의 앞날이 저절로 풀렸다)
const GRAVE_BODY = /목이 잘|처형|사형|자객|관군|토벌|산채|수채|채주|달아난|갇힌|끌려|팔려|혼사|혼인|시집|장가|목숨|앓아|역병|옥에|고발|증언|재판|관아에 넘/;
// 사람이 걸린 일. 돈으로 재지 않고, 이미 겪었다고 넘기지도 않는다
const PERSON = /목숨|혼사|혼인|아내|남편|딸|아들|아이|어미|어버이|병|앓|달아난|갇힌|팔려|넘긴|벗|의형제|식구/;
const blood = n => !!n && !!n.name && (!!n.family || (n.rels || []).some(x => LOVE.includes(x) || CLOSE.includes(x)));
const dear = n => !!n && n.name && ((n.rels || []).some(x => LOVE.includes(x) || CLOSE.includes(x)) || n.family || n.v2id || (n.bond || 0) >= 50);
const HARSH = /때린다|끌어낸다|쫓아낸다|빼앗|관아에 넘긴|고발|협박|겁을 준|솥을 받|멱살|베어|죽인다|내쫓/; // 모진 길은 내 손으로 고른다
const take = (P, q, pool, why) => { pool = (l => l.length ? l : [])(pool.filter(i => !HARSH.test(plain(Array.isArray(q.options[i]) ? q.options[i][0] : q.options[i] && q.options[i].t || q.options[i])))); if (!pool.length) return null; const b = LIFE.SELF.next(P, { options: pool.map(i => q.options[i]) }), i = b ? pool[b.i] : pool[0]; return { why, i, l: plain(Array.isArray(q.options[i]) ? q.options[i][0] : q.options[i].t || q.options[i]) }; };
T.may = function (P, q) {
  if (T.ask) return null;
  if (q && q._ac && !T.off && !q.major && P.alive && P.age >= 16 && !P.jail && !P.captivity) return actMay(P, q);
  if (T.off || !q || !q._tp || q.major || q.sub || q.input || q.notice || !P.alive || P.age < 16 || P.jail || P.captivity) return null;
  const { t, chs } = q._tp; if (!t || !SRC.has(t.src) || (t.tone && /비장|공포/.test(t.tone))) return null;
  if (GRAVE_BODY.test(plain(`${t.n} ${t.s || ''} ${q.text || ''}`))) return null;
  const k = kindOf(t); if (k && q._tpN == null) { q._tpN = 1; const m = P.triK || (P.triK = {}); m[k] = (m[k] || 0) + 1; }
  if (dear(q.who)) return null;
  const ws = chs.map(c => weigh(P, c)); if (ws.some(w => w === 2)) return null;
  const why = reason(P, q, t, chs); if (!why) return null;
  // 고를 길: 가볍고 싸우지 않는 길 가운데 내 성격에 맞는 것
  const ids = chs.map((c, i) => i).filter(i => ws[i] === 0 && chs[i].c !== '싸움' && q.options[i]); if (!ids.length) return null;
  const act = ids.filter(i => (chs[i].ok || []).length), pool = act.length ? act : ids;
  return take(P, q, pool, why);
};

// ---------- 한 줄 ----------
const sents = s => plain(s).replace(/["“][^"”]*["”]\s*(?:하고|라고|라며|하며)?\s*/g, '\u0001').split(/(?<=[.!?])\s+/).map(x => x.trim()).filter(x => x && !x.includes('\u0001') && /다\.$/.test(x) && !/(말했|물었|대답했|외쳤|덧붙였|되물었|중얼거렸|소리쳤|일렀|불렀|웃었)다\.$/.test(x));
const PAST = [[/하고 있다\.$/, '하고 있었다.'], [/고 있다\.$/, '고 있었다.'], [/ 있다\.$/, ' 있었다.'], [/ 없다\.$/, ' 없었다.'], [/한다\.$/, '했다.'], [/된다\.$/, '되었다.'], [/온다\.$/, '왔다.'], [/간다\.$/, '갔다.'], [/본다\.$/, '보았다.'], [/준다\.$/, '주었다.'], [/인다\.$/, '였다.'], [/친다\.$/, '쳤다.'], [/진다\.$/, '졌다.'], [/킨다\.$/, '켰다.'], [/는다\.$/, null]];
const past = s => { for (const [re, to] of PAST) if (re.test(s)) return to == null ? '' : s.replace(re, to); return /[았었였했됐갔왔섰났렸졌켰쳤겼혔]다\.$/.test(s) ? s : ''; };
const short = (l, max) => { let o = ''; for (const s of l) { if (o && (o + ' ' + s).length > max) break; if (!o && s.length > max) return ''; o = o ? o + ' ' + s : s; } return o; };
// 고른 길을 「내가 한 일」로 바꾼다(2026-12-27 점검: 무엇을 골랐는지가 줄에 없어 무슨 일인지 알 수 없었다)
const V = 0xAC00, JONG = 28;
const harmony = w => { const c = w.charCodeAt(w.length - 1) - V; if (c < 0 || c >= 11172) return '었다'; const jung = Math.floor(c / JONG) % 21; return [0, 8, 18].includes(jung) ? '았다' : '었다'; }; // ㅏ ㅗ 뒤에는 았다
// ㄹ이 떨어진 채로 맺은 말은 되돌릴 수 없으니 자주 쓰는 것만 적어 둔다
const PAST_DICT = { 연다: '열었다', 만든다: '만들었다', 든다: '들었다', 판다: '팔았다', 논다: '놀았다', 흔든다: '흔들었다', 떠든다: '떠들었다', 건다: '걸었다', 산다: '샀다', 잔다: '잤다', 안다: '안았다', 신다: '신었다', 눕는다: '누웠다', 듣는다: '들었다', 굽는다: '구웠다', 돕는다: '도왔다', 걷는다: '걸었다', 싣는다: '실었다', 짓는다: '지었다', 낫는다: '나았다', 긷는다: '길었다' };
function toPast(lab) {
  let s = plain(lab).replace(/\s*\([^)]*\)\s*$/, '').trim(); if (!s) return '';
  if (/^["“]/.test(s)) return s.replace(/[.\s]*$/, '') + (/[?？]["”]?$/.test(s) ? ' 하고 물었다.' : ' 하고 말했다.'); // 말로 한 것은 말한 대로
  s = s.replace(/[.!?]$/, '');
  const p2 = past(s + '.'); if (p2) return p2;
  if (/한다$/.test(s)) return s.replace(/한다$/, '했다.');
  { const m = /[가-힣]{1,3}다$/.exec(s), k = m && Object.keys(PAST_DICT).find(w => s.endsWith(w)); if (k) return s.slice(0, -k.length) + PAST_DICT[k] + '.'; }
  if (/는다$/.test(s)) { const stem = s.slice(0, -2); return stem + harmony(stem) + '.'; } // 받는다 → 받았다
  if (/[가-힣]다$/.test(s) && (s.charCodeAt(s.length - 2) - V) % JONG === 4) { // 린다·운다·든다처럼 ㄴ으로 맺은 것
    const c = s.charCodeAt(s.length - 2) - V, cho = Math.floor(c / (21 * JONG)), jung = Math.floor(c / JONG) % 21, head = s.slice(0, -2);
    if (cho === 5 && jung === 18 && head) { const h = head.charCodeAt(head.length - 1) - V; // 르 불규칙: 누른다 → 눌렀다
      if (h >= 0 && h < 11172 && h % JONG === 0) { const hj = Math.floor(h / JONG) % 21; return head.slice(0, -1) + String.fromCharCode(V + h + 8) + ([0, 8, 18].includes(hj) ? '랐다.' : '렀다.'); } }
    const CONTRACT = { 20: 6, 8: 9, 13: 14, 18: 4 }, to = CONTRACT[jung]; // ㅣ→ㅕ, ㅗ→ㅘ, ㅜ→ㅝ, ㅡ→ㅓ
    const base = V + cho * 21 * JONG + (to == null ? jung : to) * JONG;
    return head + String.fromCharCode(base + 20) + '다.'; // ㅆ 받침
  }
  if (/[가-힣]다$/.test(s)) return s.replace(/다$/, '다.');
  return s + '. ';
}
T.line = function (P, r, ls) {
  const out = (ls || []).filter(l => /^(ok|ng)$/.test(l.cls || '')).map(l => l.t), body = sents(r.q.gist && !/…/.test(r.q.gist) ? r.q.gist : r.q.text), all = body.length ? body : sents(r.q.text);
  const s = all.map(past).find(x => x && x.length >= 12 && x.length <= 70) || '', z = short(sents(out[0] || ''), 90);
  const act = toPast(r.best && (Array.isArray(r.best.l) ? r.best.l[0] : r.best.l)).trim();
  if (!s && !z && !act) return '';
  return [s, act, z].filter(Boolean).join(' ');
};

// ---------- 소일 ----------
G.TRIFLE_DAY = G.TRIFLE_DAY || [];
const inR = (v, a) => !a || v >= a[0] && v <= (a[1] == null ? 1e9 : a[1]);
const tagOk = (P, l) => { const C = P.v2 && P.v2.call && P.v2.call.tag || {}; return [].concat(l).every(k => k[0] === '!' ? C[k.slice(1)] == null : C[k] != null); };
function fits(P, d) {
  if (d.c && !(P.career && [].concat(d.c).includes(P.career))) return false;
  if (d.r && !inR(P.rung || 0, d.r)) return false;
  if (d.realm && !inR(P.realm || 0, d.realm)) return false;
  if (d.age && !inR(P.age, d.age)) return false;
  if (d.w && !inR(P.wealth || 0, d.w)) return false;
  if (d.mo && !d.mo.includes(P.month || 1)) return false;
  if (d.tag && !tagOk(P, d.tag)) return false;
  if (d.boss && !boss(P) || d.own && !(P.biz > 0)) return false;
  if (d.free && (P.member || P.force)) return false;
  if (d.lad && !(P.member && (I().facDef(P.member.fid) || {}).lad === d.lad)) return false;
  if (d.nolad && P.member && [].concat(d.nolad).includes((I().facDef(P.member.fid) || {}).lad)) return false;
  if (d.poor && !((P.wLow == null ? P.wealth || 0 : P.wLow) < 30)) return false; // 가난을 겪어 본 사람만
  return !d.if || !!d.if(P);
}
T.fits = fits;
T.day = function (P) {
  if (T.off || !P.alive || P.age < 15 || P.jail || P.captivity || P.closed || P.plan === '폐관' || (P.hurt || 0) >= 2 || P.chain && !P.chain.paused) return null;
  P.wLow = Math.min(P.wLow == null ? 1e9 : P.wLow, P.wealth || 0); // 가난했던 적이 있는가
  const m = P.triD || (P.triD = {}), l = G.TRIFLE_DAY.filter(d => m[d.id] == null && fits(P, d)); if (!l.length) return null; // 같은 하루는 한 생에 한 번만
  const sc = d => (d.c ? 3 : 0) + (d.tag ? 4 : 0) + (d.boss || d.realm || d.w || d.lad ? 1.5 : 0) + (hash(`${P.name}|${P.year}|${d.id}`) % 1000) / 250; // 내 처지에 꼭 맞는 것이 먼저다
  const d = l.reduce((a, b) => sc(b) > sc(a) ? b : a); m[d.id] = P.year;
  const t = typeof d.t === 'function' ? d.t(P) : d.t; if (!t) return null; const f = d.fx || {};
  if (f.skill && P.career) P.skill[P.career] = Math.min(1000, (P.skill[P.career] || 0) + f.skill);
  if (f.w) P.wealth = Math.max(0, (P.wealth || 0) + f.w);
  if (f.align) P.align = (P.align || 0) + f.align; if (f.fame) I().addFame(P, f.fame); if (f.merit && P.member) P.merit = (P.merit || 0) + f.merit;
  if (f.grow) I().grow(P, f.grow, 0.004);
  if (LIFE.ML) LIFE.ML.add(P, { k: '일', t, w: 4, day: d.c ? '일터' : d.boss ? '자리' : '하루' });
  return d;
};
// ---------- 작은 사건(src/data/events/trifle/minor.js) ----------
// 같은 일이 처음에는 고를 일이고, 내가 커지거나 이미 잘 넘겨 보았으면 하찮은 일이다. P.minor에 언제 무엇을 골랐는지 남는다
G.TRIFLE_MINOR = G.TRIFLE_MINOR || [];
T.small = function (P, d) {
  const x = d.tri || {}, was = P.minor && P.minor[d.id], no = (was && was.no) || [], l = []; // 같은 까닭으로 지나간 글은 한 생에 한 번만 보인다
  if (x.자리 && boss(P)) l.push({ why: '자리', t: x.자리[1] });
  if (x.무공 && (P.realm || 0) >= x.무공[0]) l.push({ why: '무공', t: x.무공[1] });
  if (x.돈 && (P.wealth || 0) >= x.돈[0]) l.push({ why: '돈', t: x.돈[1] });
  if (x.이름 && (P.fame || 0) >= x.이름[0]) l.push({ why: '이름', t: x.이름[1] });
  if (was && was.ok && d.o[was.o] && d.o[was.o].again && (!d.o[was.o].if || d.o[was.o].if(P))) l.push({ why: '겪음', t: d.o[was.o].again, fx: (d.o[was.o].ok.fx || []).filter(e => !/^(hurt|wealth\+)/.test(e)) });
  return l.length ? l.find(z => !no.includes(z.why)) || { done: 1 } : null; // done: 이 일은 더 보일 것이 없다
};
T.minor = function* (P) {
  if (T.off || !P.alive || P.age < 15 || P.jail || P.captivity || P.closed || P.plan === '폐관' || (P.hurt || 0) >= 2 || P.chain && !P.chain.paused) return;
  const mo = P.month || 1, h = hash(`${P.name}|작은일|${P.year}`); if (mo < 3 + h % 9 || mo > 6 + h % 9 || h % 3 === 0) return;
  if (P.v2) { const k = P.year + '-' + mo; if (P.v2.sceneMo === k || (P.v2.askMo || {})[k] || (P.v2.queue || []).some(q => q.y <= P.year && q.mo <= mo)) return; } // 큰 장면이나 다른 물음이 있는 달은 비켜 간다
  const M = P.minor || (P.minor = {}); if (M.at === P.year) return;
  const l = G.TRIFLE_MINOR.filter(d => inR(P.age, d.age) && (!d.mo || d.mo.includes(mo)) && (!M[d.id] || P.year - M[d.id].y >= 7) && (!d.c || P.career && [].concat(d.c).includes(P.career)) && (!d.r || inR(P.rung || 0, d.r)) && (!d.if || d.if(P)) && (T.ask || !(T.small(P, d) || {}).done)); if (!l.length) return;
  const sc = d => (M[d.id] ? 0 : 400) + (d.c ? 500 : 0) + hash(`${P.name}|${P.year}|${d.id}`) % 1000, d = l.reduce((a, b) => sc(b) > sc(a) ? b : a), z = T.ask ? null : T.small(P, d), was = M[d.id]; M.at = P.year;
  if (z) { M[d.id] = { y: P.year, o: was && was.o, ok: was ? was.ok : 0, no: ((was && was.no) || []).concat(z.why) }; if (z.fx) yield* I().applyFx(P, z.fx, null, null); if (LIFE.ML) LIFE.ML.add(P, { k: '일', t: z.t, w: 6, tri: z.why, self: 1 }); return; }
  if (M.ask != null && P.year - M.ask < 3) return; M.ask = P.year; // 직접 고르는 작은 사건은 세 해에 한 번을 넘지 않는다
  const n = I().makeNpc(P, d.who[0], [d.who[1] || 0, d.who[1] || 0], d.who[2] ? { sex: d.who[2] } : {}); n.name = d.who[0]; // 모르는 사람이다
  const ks = Object.keys(d.o).filter(k => !d.o[k].if || d.o[k].if(P)).slice(0, 6), i = yield { stake: 1, ask: d.n, text: d.s, options: ks.map(k => [d.o[k].t, '']), at: d.at, month: mo, npc: { name: n.name, role: n.role }, who: n, keepTalk: true, noVar: true, small: 1 };
  const k = ks[Number.isInteger(i) && ks[i] ? i : 0], o = d.o[k]; I().say(P, d.s, '', mo); I().say(P, `▸ ${o.t}`, 'pick', mo);
  const ok = !o.c || I().check(P, o.c[0], o.c[1], 0, d.n).ok, r = ok ? o.ok : o.bad; I().say(P, r.t, ok ? 'ok' : 'ng', mo);
  M[d.id] = { y: P.year, o: k, ok: ok ? 1 : 0, no: (was && was.no) || [] }; if (r.fx && r.fx.length) yield* I().applyFx(P, r.fx, null, null);
};
// 달마다 한 번 본다. 생업이 있으면 한 해에 두 번쯤, 없으면 한 번쯤이다
T.tick = function (P) { const mo = P.month || 1, at = P.year * 12 + mo; if (P.triT === at) return; P.triT = at; const h = hash(`${P.name}|소일|${P.year}`); if (mo === 2 + h % 5 && h % 5 < 2 || P.career && mo === 8 + (h >> 4) % 5 && h % 5 > 2) T.day(P); };
})(typeof window !== 'undefined' ? window : globalThis);
