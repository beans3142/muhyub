// 23단계(docs/phases/p23-foresight.md 6장): 연계 이야기 — 한 번 고르고 끝나는 사건이 아니라 여러 달에 걸쳐 이어지는 이야기.
// 데이터: data/chainbook.js(G.CHAINS). life.js의 한 해(year)가 달마다 LIFE.C.month를 부르고, 이야기가 이어지는 동안에는
// 다른 사건 대신 몇 가지(본가에 닥친 일, 크게 다친 몸)만 끼어든다.
(function (G) {
const LIFE = G.LIFE; if (!LIFE) return;
const I = () => LIFE._in;
const C = LIFE.C = {};

// 문장 속 {이름}을 이야기의 값으로 채운다. 배열이면 하나를 고른다(같은 장면도 매번 조금씩 다르게)
function fillS(P, S, x) {
  if (x == null) return '';
  if (typeof x === 'function') x = x(P, S);
  if (Array.isArray(x)) x = I().pk(P, x);
  if (LIFE.reveal) x = LIFE.reveal(P, String(x), null);
  // 머릿수는 숫자 대신 말로(AGENTS.md): {unit}명·{left}명 → 「열 명 남짓」
  x = String(x).replace(/\{(unit|left|aid|add|foeMen|cap)\}명/g, (m, k) => S.v[k] != null && LIFE.menWord ? LIFE.menWord(+S.v[k]) : m);
  // {이름:조사} — 이/가, 을/를, 은/는, 과/와, 로/으로, 이다/다 를 받침에 맞춰 붙인다
  const JP = { 이: '이가', 가: '이가', 을: '을를', 를: '을를', 은: '은는', 는: '은는', 과: '과와', 와: '과와', 로: '으로', 으로: '으로', 이다: '이다' };
  return String(x).replace(/\{(\w+)(?::(이|가|을|를|은|는|과|와|로|으로|이다))?\}/g, (m, k, j) => { const v = S.v[k] != null ? S.v[k] : (S.n && S.n[k] ? S.n[k].name : null); if (v == null) return m; return j ? I().J(String(v), JP[j]) : v; });
}
C.fill = fillS;
const now = P => P.year * 12 + (P.month || 1);

C.start = function (P, id, v = {}) {
  const D = (G.CHAINS || {})[id]; if (!D || P.chain || (id === 'war' && (P.flags.quiet || P.flags.retired))) return false;
  const S = P.chain = { id, step: D.first || 'start', at: now(P), since: now(P), v: Object.assign({}, v), n: {}, log: [] };
  if (D.init) D.init(P, S, I());
  return true;
};
C.active = P => !!(P.chain && !P.chain.paused);

// 끼어드는 일: 크게 다친 몸, 본가에 닥친 일. 고르면 이야기를 접거나 미룬다
function* interrupts(P, S, mo) {
  const i = I(), D = G.CHAINS[S.id];
  if (P.hurt >= 2 && (!S.restAsked || P.hurt > S.restAsked)) { // 이를 악물고 갔는데 몸이 더 나빠지면(중상→위중) 다시 묻는다(2026-12-08)
    S.restAsked = P.hurt;
    // 아직 떠나지도 않았는데 막사로 옮겨질 수는 없다: 앓는 몸이면 이 일에서 빠진다
    if (D.camp && S.step === (D.first || 'start')) {
      if (D.lateJoin) { S.paused = true; S.pausedAt = now(P); S.late = 1; i.say(P, fillS(P, S, D.lateJoin.t), 'muted', mo); return 'stop'; } // 낫는 대로 늦게 합류한다
      i.say(P, fillS(P, S, D.campSkip || '몸이 성치 않아 이 일에서 빠졌다.'), 'muted', mo); yield* end(P, S, { quit: true, keepUnit: true }); return 'stop';
    }
    if (D.camp && S.v && S.v.endK) { yield* end(P, S, { t: '싸움이 멎은 뒤에 크게 다쳤다. 공을 세는 자리에는 들것에 실려 가지 못했다. 함께하던 이들도 저마다 제 자리로 돌아갔다.', quit: true }); return 'stop'; }
    if (D.camp) { S.paused = true; S.pausedAt = now(P); i.say(P, fillS(P, S, D.camp), 'muted', mo); return 'stop'; } // 전장에서 다치면 떠나는 게 아니라 후방 막사로 옮겨진다
    const ch = LIFE.AUTO.delegated(P) ? (P.R() < 0.6 ? 0 : 1) : yield { ask: `${D.n} · 성치 않은 몸`, text: `${P.hurt >= 3 ? '자리에서 일어나다 눈앞이 하얘졌다. 이 몸으로 길을 나서면 돌아오지 못할지도 모른다.' : '싸맨 자리에서 다시 피가 배어 나왔다. 한 걸음 디딜 때마다 숨이 짧아진다.'} 「${D.n}」의 일은 아직 끝나지 않았다. 요양부터 할까?`, month: mo, options: [['요양한다', '나을 때까지 이 일은 미뤄진다', 'fore'], ['이를 악물고 간다', P.hurt >= 3 ? '목숨이 위태로울 것 같다' : '상처가 덧날 것 같다', 'fore']] };
    if (ch === 0) { S.paused = true; S.pausedAt = now(P); i.say(P, '짐을 도로 풀었다. 벌여 둔 일은 잠시 미루고 몸을 추스르기로 했다. 누워 있으니 두고 온 길이 자꾸 천장에 떠올랐다.', 'muted', mo); return 'stop'; }
    i.say(P, P.hurt >= 3 ? '벽을 짚고 문을 나섰다. 몇 걸음마다 쉬어야 했다. 그래도 가던 길을 이었다.' : '싸맨 자리를 한 번 더 조여 매고 길을 이었다. 저녁이면 옷 안쪽이 젖어 있었다.', 'muted', mo);
    if (P.R() < 0.3) i.hurtMe(P, P.hurt, { why: '다친 몸으로 무리해서' });
  }
  const fam = (i.familyOf(P) || []).filter(n => n.alive && !n.captive && n.home && n.home !== P.place);
  if (fam.length && !S.homeAsked && !D.noHome && P.R() < 0.025) {
    S.homeAsked = true; const who = i.pk(P, fam);
    const ch = LIFE.AUTO.delegated(P) ? (P.R() < 0.5 ? 0 : 1) : yield { ask: '본가에 든 도적', text: `고향에서 사람이 달려왔다. 신발 한 짝이 없었다. 본가에 도적이 들었다고 한다. ${who.name}의 소식은 아직 모른다. 되돌아갈까?`, month: mo, major: true, options: [['되돌아간다', `${I().J('「' + D.n + '」', '은는')} 여기서 접는다`, 'fore'], ['믿고 갈 길을 간다', '식구가 걱정된다', 'fore']] };
    if (ch === 0) {
      i.say(P, `${I().J('「' + D.n + '」', '을를')} 접고 고향으로 말을 달렸다.`, 'big', mo); i.moveTo(P, who.home);
      yield* end(P, S, { t: '맡은 일을 다 끝내지 못하고 떠났다.', quit: true });
      if (LIFE._in.localCrisisAt) yield* LIFE._in.localCrisisAt(P, 'raid'); return 'stop';
    }
    if (P.R() < 0.35) { who.alive = false; who.died = P.year; i.say(P, `몇 달 뒤 기별이 왔다. ${i.J(who.name, '은는')} 그날 밤을 넘기지 못했다고 한다.`, 'ng', mo); }
    else i.say(P, `몇 달 뒤 기별이 왔다. 이웃들이 횃불을 들고 몰려와 도적을 쫓았고 식구들은 무사하다고 한다. 편지 끝에 내 안부를 묻는 말이 한 줄 있었다. 왜 오지 않았느냐는 말은 없었다.`, 'muted', mo);
  }
  return null;
}

// 이야기 한 걸음
C.month = function* (P, mo) {
  const S = P.chain; if (!S) return;
  const D = G.CHAINS[S.id]; if (!D) { P.chain = null; return; }
  if (S.id === 'war' && (P.flags.quiet || P.flags.retired || (S.v.sworn && (P.flags.ronin || !P.member || (S.v.fid && P.member.fid !== S.v.fid))))) {
    yield* end(P, S, { t: '전선에서 물러났다. 군영의 일은 여기서 내려놓았다.', quit: true }); return;
  }
  if (S.paused) {
    // 앓거나 문을 건 사이 세상의 그 전쟁이 끝났으면 진으로 돌아가지 않는다. 이야기도 거기서 닫는다(2026-12-13 QA: 휴전 두 해 뒤에 진으로 돌아가 싸웠고, 앓는 동안 끝난 전쟁이 몇 해씩 열려 있었다)
    if (D.worldOver && D.worldOver(P, S)) { yield* end(P, S, { t: fillS(P, S, P.hurt >= 2 ? D.worldOverHurtT || D.worldOverT : D.worldOverT), quit: true }); return; }
    // 남과 다투는 일(보물·영물·흉적)은 두 해 넘게 누워 있으면 남이 끝낸다. 일곱 해 뒤에 같은 이야기가 이어지던 것을 막는다. 이미 손에 넣은 뒤면 기다린다
    if (S.pausedAt && now(P) - S.pausedAt > 24 && D.late && (S.step === (D.first || Object.keys(D.steps || {})[0]) || D.prize && S.step !== D.prize && !(S.log || []).includes(D.prize))) { yield* end(P, S, { t: fillS(P, S, D.late), quit: true }); return; }
    if (P.hurt < 2 && !P.closed) { /* 앓는 사이 문을 걸었으면 문을 열고 나올 때까지 접어 둔다(2026-12-08) */ S.paused = false; S.restAsked = false; S.at = now(P);
      // 25단계: 진중에서 앓은 이야기(전쟁)는 이야기 쪽이 돌아온 장면을 쓴다. 그사이 세상은 흘렀다
      if (S.late && D.lateJoin) { S.late = 0; const lj = D.lateJoin; if (lj.over && lj.over(P, S)) { yield* end(P, S, { t: lj.overT, quit: true, keepUnit: true }); return; } I().say(P, fillS(P, S, lj.back), 'recall', mo); S.step = lj.go; }
      else if (S.until && now(P) > S.until && S.step === (D.first || Object.keys(D.steps || {})[0])) { /* 앓는 사이 때를 놓쳤다: 다시 오르지 않고 아래에서 끝낸다 */ }
      else if (D.resume) { const go = D.resume(P, S, I()); if (go) S.step = go; }
      else I().say(P, `몸이 나았다. ${LIFE.agoText ? LIFE.agoText(P, Math.floor(S.since / 12), S.since % 12) : ''} 시작한 일을 다시 이어 갔다.`, 'recall', mo); }
    return;
  }
  // 기한은 아직 첫걸음일 때만 닫는다. 흉적을 잡아 놓고 상금 장면을 기다리는 사이 「다른 사냥꾼 손에 잡혔다」가 뜨지 않게(원장 L-A456)
  if (S.until && now(P) > S.until && S.step === (D.first || Object.keys(D.steps || {})[0])) { yield* end(P, S, { t: D.late || '너무 늦었다. 누군가 먼저 끝을 보았다는 소식이 들렸다.', quit: !!D.lateQuit }); return; }
  // 2026-12-08: 옥에 갇히거나 붙잡혀 간 몸으로는 이야기를 이어 갈 수 없다(옥중에서 현상금 사냥이 계속 돌았다).
  // 풀려날 때까지 기다리고, 반년을 넘기면 그사이 일이 흩어진 것으로 접는다
  if (P.jail || P.captivity) {
    if (S.heldAt == null) S.heldAt = now(P);
    if (now(P) - S.heldAt >= 6) { yield* end(P, S, { t: '갇혀 지내는 사이 벌여 둔 일은 흩어졌다. 돌아갈 자리는 이미 없었다.', quit: true }); }
    return;
  }
  if (S.heldAt != null) { S.heldAt = null; S.at = Math.max(S.at, now(P)); I().say(P, '풀려난 몸으로 하던 일을 다시 이어 갔다.', 'recall', mo); return; }
  if (P.closed) return; // 문을 건 동안에는 걸음을 떼지 않는다
  if (now(P) < S.at) return;
  if ((yield* interrupts(P, S, mo)) === 'stop') return;
  if (!P.chain) return;
  const st = D.steps[S.step]; if (!st) { yield* end(P, S, {}); return; }
  yield* runStep(P, S, D, st, mo);
};

function hintOf(P, S, c) {
  const V = LIFE.V; if (!V) return '';
  const fight = !!(c.fight || c.squad), st = fight ? null : c.c;
  const lv = (v => v >= 95 ? 3 : v >= 70 ? 2 : v >= 50 ? 1 : 0)(V.insight(P, st));
  const parts = [];
  if (c.fight && c.fight.npc) { const per = LIFE.perceive(P, c.fight.npc); parts.push(I().guessOdds(P, c.fight.npc, per)); }
  else if (c.squad) { const sm = typeof c.squad.men === 'function' ? c.squad.men(P, S) : c.squad.men; parts.push(lv >= 2 ? (S.v.unit >= sm ? '머릿수는 우리가 많다' : '머릿수는 저쪽이 많다') : ''); }
  else if (c.c && c.c !== '없음' && LIFE.READ) { const RD = LIFE.READ, L = RD.lens(P), k = RD.clarity(P, st, L); L._used = new Set(); parts.push(RD.chance(P, V.odds(P, c.c, (typeof c.dc === 'function' ? c.dc(P, S) : c.dc) || 50), k, L)); if (c.h) parts.push(RD.authored(P, [c.h[0] && fillS(P, S, c.h[0]), c.h[1] && fillS(P, S, c.h[1])], k, L)); return parts.filter(Boolean).join('. ').replace(/([?!])\./g, '$1'); }
  else if (c.c && c.c !== '없음' && lv >= 1) parts.push(V.oddsWord(V.odds(P, c.c, (typeof c.dc === 'function' ? c.dc(P, S) : c.dc) || 50), lv >= 3));
  if (c.h) { if (lv >= 3 && c.h[1]) parts.push(fillS(P, S, c.h[1])); else if (lv >= 2 && c.h[0]) parts.push(fillS(P, S, c.h[0])); }
  return parts.filter(Boolean).join('. ');
}

// 이야기 데이터에 접는 선택(end.quit)이 하나라도 적혀 있는가
const quitMemo = new Map();
function hasQuit(D) {
  if (quitMemo.has(D)) return quitMemo.get(D);
  const v = Object.values(D.steps || {}).some(st => (st.ch || []).some(c => [c.ok, c.bad].some(o => o && o.end && o.end.quit)));
  quitMemo.set(D, v); return v;
}
function* runStep(P, S, D, st, mo) {
  if (S.n && S.n.cmdr && S.n.cmdr.alive === false && S.v && S.v.foeLad && G.WAR_MKCMDR) G.WAR_MKCMDR(P, S, I()); /* 죽은 적장이 다음 장에 다시 칼을 뽑지 않는다(2026-12-21: 숙적 원옥이 죽은 이듬해 같은 전선에서 또 베였다) */
  const i = I();
  // 엔진이 장면을 직접 짜는 걸음(gen): 진중의 일(engine/combat/warlife.js). 끝나면 st.go로 넘어간다
  if (st.gen && (!st.genIf || st.genIf(P, S))) {
    const r = (yield* st.gen(P, S, i, mo)) || {};
    if (!P.alive) { P.chain = null; return; }
    if (P.chain !== S) return;
    if (D.beat) D.beat(P, S, i, r.big ? { fight: 1 } : null, r.ok !== false);
    S.log.push(S.step);
    if (r.end) { yield* end(P, S, r.end); return; }
    const go = typeof st.go === 'function' ? st.go(P, S) : st.go;
    if (!go || go === 'end') { yield* end(P, S, {}); return; }
    S.step = go; S.at = Math.max(S.at, now(P) + 1 + Math.floor(P.R() * 2)); return;
  }
  if (st.enter) st.enter(P, S, i);
  P._seen = null;
  let text = fillS(P, S, st.s).replace(/^!\s*/, ''); // '!'는 급한 장면 표시일 뿐 본문에 나오지 않는다
  if (st.facts) { const fs = st.facts.map(f => typeof f === 'string' ? fillS(P, S, f) : Object.assign({}, f, f.t ? { t: fillS(P, S, f.t) } : {}, f.lv ? { lv: f.lv.map(x => x && fillS(P, S, x)) } : {})); const sc = i.scene(P, fs, null); text = [text, sc].filter(Boolean).join(' '); for (const k of P._seen || []) S.v['seen_' + k] = 1; }
  // 읽는 힘(눈치·경지)만큼 더 보인다
  let read = '';
  if (st.read && LIFE.V) { const lv = (v => v >= 95 ? 3 : v >= 70 ? 2 : v >= 50 ? 1 : 0)(LIFE.V.insight(P, st.readStat || null)); for (let k = Math.min(lv, st.read.length); k >= 1; k--) if (st.read[k - 1]) { read = fillS(P, S, st.read[k - 1]); break; } }
  // 싸울 상대(fight.npc)는 이 걸음의 사본에만 붙인다. 이야기 정의(data/chainbook*.js)에 붙이면 다음 생이나 같은 이야기의 다음 판이
  // 지난번 상대를 그대로 데려온다(2026-12-22 이어하기 시험에서 정의에 남은 무덤지기를 찾았다)
  const chs = (st.ch || []).filter(c => !c.need || (typeof c.need === 'function' ? c.need(P, S, i) : i.cond(P, c.need))).map(c => c.fight ? Object.assign({}, c, { fight: Object.assign({}, c.fight) }) : c);
  for (const c of chs) if (c.fight && c.fight.use && S.n && S.n[c.fight.use]) c.fight.npc = S.n[c.fight.use];
  for (const c of chs) if (c.fight && !c.fight.npc) { const f = c.fight; const n = i.makeNpc(P, fillS(P, S, f.role), f.d || [0, 1], f.band ? { band: f.band } : {}); if (f.men) n.men = typeof f.men === 'function' ? f.men(P, S) : f.men; if (f.org) n.org = fillS(P, S, f.org); c.fight.npc = n; }
  let idx = 0;
  if (chs.length > 1 || st.ask) {
    const q = { ask: D.n + (st.title ? ' · ' + fillS(P, S, st.title) : ''), text: text + (read ? `<div class="sense">${read}</div>` : '') + (D.status ? D.status(P, S) : ''), month: mo, major: !!st.major, noVar: D.plain || undefined, keepTalk: D.plain || undefined, options: chs.map(c => [fillS(P, S, c.t), hintOf(P, S, c), 'fore']) };
    // 2026-12-08: 소문을 쫓는 이야기(영물·무덤·현상금·영초·신병·비급)에는 도중에 손을 뗄 길이 없었다. 급하지 않은 갈림길에서 위험한 선택이 걸려 있으면
    // '손을 떼고 돌아선다'를 덧붙인다. 전장(진중)처럼 빠질 수 없는 이야기, 이미 접는 선택을 따로 적어 둔 이야기, 급한 장면·큰 고비에는 붙이지 않는다
    const canQuit = !P.auto && !D.camp && !D.noQuit && !hasQuit(D) && !st.major && !/^!/.test(String(typeof st.s === 'string' ? st.s : Array.isArray(st.s) ? st.s[0] : '')) && chs.some(c => c.fight || c.squad || (c.c && c.c !== '없음'));
    if (canQuit) q.options.push(['손을 떼고 돌아선다', '이 일은 여기서 접는다. 얻은 것도 잃은 것도 여기까지다', 'fore']);
    idx = LIFE.AUTO.delegated(P) ? LIFE.autoPick(P, chs) : yield q;
    if (canQuit && idx === chs.length) { i.say(P, text, st.cls || 'path', mo); i.say(P, '▸ 손을 떼고 돌아선다', 'pick', mo); yield* end(P, S, { t: fillS(P, S, D.quitT || ((q => q <= 1 ? `「${D.n}」에서 손을 떼고 돌아섰다. 더 쫓을 일이 아니라고 여겼다.` : [`이번에도 「${D.n}」${I().J(D.n, '은는').slice(-1)} 중간에 접었다. 소문은 늘 소문보다 멀었다.`, `「${D.n}」${I().J(D.n, '을를').slice(-1)} 또 내려놓았다. 쫓다 마는 버릇이 붙은 것 같다.`][q % 2])(((P.flags.chainQuit = P.flags.chainQuit || {})[S.id] = (P.flags.chainQuit[S.id] || 0) + 1))) /* 같은 접는 글이 세 번(2026-12-16 정독) */), quit: true }); return; }
    if (!Number.isInteger(idx) || !chs[idx]) idx = 0;
  }
  i.say(P, text, st.cls || 'path', mo);
  const c = chs[idx]; if (!c) { yield* end(P, S, {}); return; }
  if (chs.length > 1) i.say(P, `▸ ${fillS(P, S, c.t)}`, 'pick', mo);
  P.curPick = fillS(P, S, c.t);
  let ok = true, stage = '성공';
  if (c.fight) { const fn = c.fight.npc; if (c.fight.men) fn.men = typeof c.fight.men === 'function' ? c.fight.men(P, S) : c.fight.men; const r = yield* i.fightAsk(P, fn, D.n, { lethal: !!c.fight.lethal, spar: !!c.fight.spar, battle: !!D.battle, deferOath: true /* 맹세는 이 대목의 결과 글 뒤에(원장 L-A321) */ }); /* 전장의 칼(D.battle): 보는 눈이 많아 몰래 끝낼 수 없고, 싸움터의 죽음은 살생 계율로 따지지 않는다(2026-12-09 QA: 밀교 제자가 전장에서 '아무도 모르게 끝낸다'를 골라 파문 경고) */ if (r.retreat) { ok = false; stage = '실패'; S._retreat = 1; } else { ok = !!r.win; stage = r.outcome || (ok ? '성공' : '실패'); } S._slain = fn && fn.alive === false ? fn : null; if (!c.fight.use) c.fight.npc = null; }
  else if (c.squad) {
    const sq = c.squad, men = typeof sq.men === 'function' ? sq.men(P, S) : sq.men;
    const rl = fillS(P, S, sq.role), g = i.foeGroup(P, rl, sq.band ? sq.band(P, S) : null, men);
    g.lootBy = /친위/.test(rl) && S.n && S.n.cmdr ? `${S.n.cmdr.name}의 친위` : rl;
    const mine = Math.max(1, S.v.unit || 0);
    P._squadAvg = S.v.unitAvg != null ? S.v.unitAvg : null; P._squadOpen = sq.open || null; P._warMul = D.mul ? D.mul(P, S) : null; { const bo = P._chxBoost; if (bo && bo.solo) { P._chxBoost = null; P._warMul = (P._warMul || 1) * (1 + bo.v / 50); } } /* 내 방식으로 나선 싸움의 덤(engine/events/motive.js) */ P._squadLead = S.v.junior && S.v.capt ? `${S.v.captT || '단주'} ${S.v.capt}` : null; /* 뒷줄 젊은 제자가 「내가 이끄는 여덟 명」이 되지 않게(2026-12-16 송진 생 QA) */ let r; try { r = yield* i.squadFight(P, mine, g); } finally { P._squadAvg = null; P._squadOpen = null; P._warMul = null; P._squadLead = null; } ok = !!(r && r.win); stage = ok ? '성공' : '실패'; if (r && r.retreat) S._retreat = 1;
    if (S.v.unit) { const lost = r && r.lost != null ? r.lost : Math.round(S.v.unit * (ok ? 0.08 + P.R() * 0.12 : 0.25 + P.R() * 0.25)); if (lost) { const was = LIFE.menWord(S.v.unit); S.v.unit = Math.max(0, S.v.unit - lost); const left = LIFE.menWord(S.v.unit) !== was ? `남은 이는 ${LIFE.menWord(S.v.unit)}이다.` : ''; /* 잃고도 「여남은 명」이 그대로 찍히던 것: 말이 바뀔 때만 남은 수를 적는다(원장 L-A287) */ i.say(P, ok ? `우리 쪽도 ${LIFE.menWord(lost)}이 돌아오지 못했다.${left ? ' ' + left : ''}` : left || `우리 쪽도 ${LIFE.menWord(lost)}을 잃었다.`, 'muted', mo); } }
  }
  else if (c.c && c.c !== '없음') { const r = i.check(P, c.c, (typeof c.dc === 'function' ? c.dc(P, S) : c.dc) || 50, 0, `${D.n} ${c.t}`); ok = r.ok; stage = r.stage; }
  if (!P.alive) { P.chain = null; return; }
  let out = (ok ? c.ok : c.bad) || {};
  if (!ok && S._retreat) out = Object.assign({}, out, { t: c.retreatT || '싸움을 접고 물러났다.', fx: (out.fx || []).filter(e => !/^hurt|^death|^die/.test(e)) }); /* 몸을 뺐으면 진 싸움의 상처를 또 얹지 않는다 */ S._wasRetreat = !ok && !!S._retreat; S._retreat = 0; // 내가 물러난 것을 저쪽에 밀린 것으로 적지 않는다
  if (out.t && !(S._wasRetreat && !c.retreatT && out.t === '싸움을 접고 물러났다.')) i.say(P, S._slain ? fillS(P, S, out.t).replace(/[^.]*무릎을 꿇었다\./, `${S._slain.name}의 몸이 식어 갔다.`) : fillS(P, S, out.t), ok ? 'ok' : 'ng', mo); /* 숨을 끊은 상대가 무릎을 꿇지 않는다(2026-12-09 QA) */ /* 무리 싸움에서 이미 물러난 줄을 찍었으면 같은 말을 다시 하지 않는다 */
  if (out.set) Object.assign(S.v, typeof out.set === 'function' ? out.set(P, S) : out.set);
  if (out.run) out.run(P, S, i, ok);
  // 진 상대의 맹세는 결과 글(단전을 흩었다·숨이 끊겼다) 뒤에 받는다. 맹세가 먼저 나오던 것을 막는다(원장 L-A321)
  if (P._oathN) { const o = P._oathN; P._oathN = null; if (P.alive && o.alive !== false && !o.crippled && LIFE.oathAfter) yield* LIFE.oathAfter(P, o); }
  if (D.beat) D.beat(P, S, i, c, ok); // 전쟁: 진의 사기·기세(engine/combat/war.js)
  P.fxWhy = `「${D.n}」에서`; P._od = 0;
  for (const e of (out.fxFn ? out.fxFn(P, S) : out.fx) || []) { if (!P.alive) break; yield* chainFx(P, S, e); }
  P.fxWhy = null;
  if (!P.alive) { P.chain = null; return; }
  S.log.push(S.step);
  const go = typeof out.go === 'function' ? out.go(P, S) : out.go;
  if (out.end || go === 'end' || !go) { yield* end(P, S, out.end || {}); return; }
  S.step = go; S.at = now(P) + (out.wait != null ? out.wait : 1 + Math.floor(P.R() * 2));
}

// 이야기 안에서만 쓰는 효과: 임시로 따르는 사람(unit±N), 직책(rank:이름), 충성 맹세(oath), 그 밖은 엔진 효과 그대로
function* chainFx(P, S, e) {
  const i = I(); let m;
  if ((m = e.match(/^unit([+-])(\d+)$/))) { const n = +m[2] * (m[1] === '-' ? -1 : 1); S.v.unit = Math.max(0, (S.v.unit || 0) + n); if (n > 0) i.say(P, `내 밑에 ${LIFE.menWord(n)}이 붙었다. 아직은 이 일 동안만 따르는 사람들이다.`, 'ok'); return; }
  if ((m = e.match(/^rank:(.+)$/))) { const nm = fillS(P, S, m[1]); if (S.v.rank && LIFE.V) { const old = (P.titles || []).find(t => t.n === S.v.rank && t.y1 == null); if (old) old.n = nm; else LIFE.V.addTitle(P, nm, S.v.where || null, { event: true }); } else if (LIFE.V) LIFE.V.addTitle(P, nm, S.v.where || null, { event: true }); S.v.rank = nm; i.say(P, `「${nm}」 자리를 맡았다.`, 'big'); return; }
  if (e === 'oath') { const u = S.v.unit || 0; if (!u) return; let k = Math.max(1, Math.round(u * (0.25 + P.R() * 0.35 + LIFE.aptMod(P.apt.풍모, 200))));
    // 2026-12-09 사용자: 전쟁이 끝나면 내 무리가 처지와 상관없이 열~스무 명씩 늘었다. 전쟁에서는 처음부터 함께한 단원만 따질 수 있고(보충·옆 단에서 붙은 이들은 제 단으로 돌아간다),
    // 공(적장·전과), 이기고 진 것, 풍모가 몫을 정한다. 직책 없는 문파 제자의 단원은 사문의 제자들이라 사사로이 따르는 이는 몇 안 된다
    if (S.id === 'war') {
      const base = Math.min(u, S.v.unit0 || u), post = (LIFE.unitSize && LIFE.unitSize(P) > 0) || i.isHead(P);
      let fr = 0.12 + (S.v.hero ? 0.1 : 0) + Math.min(6, Math.max(0, S.v.score || 0)) * 0.02 + LIFE.aptMod(P.apt.풍모, 200) + (S.v.oathMore ? 0.08 : 0);
      if (S.v.endK === 'lost') fr *= 0.6; if (S.v.sworn && !post) fr *= 0.5;
      k = Math.max(1, Math.round(base * Math.max(0.04, fr) * (0.8 + P.R() * 0.4)));
    }
    i.gainMen(P, Math.min(u, k), `함께 피를 흘린 이들 가운데`); S.v.unit = Math.max(0, u - Math.min(u, k)); S.v.oathed = 1; i.addAch(P, '충성의 맹세'); return; }
  yield* i.applyFx(P, [fillS(P, S, e)], null, null);
}

function* end(P, S, o) {
  const i = I(), D = G.CHAINS[S.id];
  if (o.t && !P._od) i.say(P, fillS(P, S, o.t), o.quit ? 'muted' : 'big'); P._od = 0;
  if (S.v.rank && LIFE.V) LIFE.V.endTitle(P, fillS(P, S, S.v.rank));
  if (S.v.unit && !o.keepUnit) i.say(P, S.v.oathed ? `나머지 ${LIFE.menWord(S.v.unit)}은 저마다 제 자리로 돌아갔다.` : `일이 끝나자 함께하던 ${LIFE.menWord(S.v.unit)}도 제 갈 길로 흩어졌다.`, 'muted'); // 따르게 된 이들을 빼고 남은 수라는 것이 읽히게(2026-12-09 QA: 13명 남았는데 5명이 흩어졌다)
  if (D.onEnd) D.onEnd(P, S, i, o);
  if (S.v.site && LIFE.WGL) LIFE.WGL.ended(P, S.v.site, S.v.site0, !!o.quit, !!(D.prize && (S.step === D.prize || (S.log || []).includes(D.prize)))); // 물건을 손에 쥔 단계(D.prize)까지 갔으면 먹었든 팔았든 드렸든 내가 거둔 것이다(원장 L-A475) // 세계에 배치된 영물·영초를 쫓은 이야기였다(engine/world/worldlife.js)
  if (!o.quit && !D.arc) { i.addAch(P, '이야기의 끝: ' + D.n); P.events.push(`${P.age}세에 「${D.n}」${I().J(D.n, '을를').slice(-1)} 끝까지 갔다`); }
  P.chain = null;
}
C.end = end;
})(typeof window !== 'undefined' ? window : globalThis);
