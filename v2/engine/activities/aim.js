// 시절의 뜻(2026-12-26). 장(v2/engine/activities/chapters.js)이 바뀔 때 이 시절에 무엇을 이룰지 하나를 고른다.
// 정마대전이든 태평이든 내가 무엇을 하러 사는지가 화면에 없었다. 고른 뜻은 인물첩 「뜻」 줄에 남고, 앞날(방침)도 그쪽으로 놓인다.
// 이루면 그 자리에서 알리고, 해가 많이 남았으면 다음 뜻을 고른다. 못 이루면 장이 끝날 때 「이 시절의 나」에 적힌다.
// 기록: P.v2.aim = { id, n 대상 이름, bid 대상 사람, s 시작할 때의 값, y, ch 장 번호 } · P.v2.aimLog = [{ t, y, age, ok }]
// 불러오는 순서: v2/engine/activities/chapters.js 다음(LIFE.run을 바깥에서 감싼다). 수로 된 상은 없다. 이룬 일 자체가 상이다
(function (G) {
'use strict';
const LIFE = G.LIFE, V2 = G.V2; if (!LIFE || !V2 || !LIFE.CHAP) return;
const I = () => LIFE._in, J = (w, p) => I().J(w, p), AIM = LIFE.AIM = {};
const live = P => (P.bonds || []).filter(b => b.name && b.alive !== false && !b.gone);
const has = (b, ...r) => (b.rels || []).some(x => r.includes(x));
const KIN = ['어머니', '아버지', '배우자', '자식', '형제자매'];
const head = P => !!(P.force || P.flags.leader || P.flags.leagueHead);
const org = P => P.member && !P.flags.ronin ? LIFE.facDef(P.member.fid) : null;
const nextSeat = P => { const m = P.member, f = org(P); if (!m || !f || head(P)) return null; const lad = I().ladderOf(f), r = m.rank || 0; if (r + 1 >= lad.length) return null; let n; try { m.rank = r + 1; n = LIFE.rankName(P); } finally { m.rank = r; } return n && n !== LIFE.rankName(P) ? n : null; };
const art = P => { const a = LIFE.mainArt && LIFE.mainArt(P); return a && a.def ? a : null; };
const pupils = P => live(P).filter(b => has(b, '제자')).length;
const foe = P => live(P).filter(b => has(b, '원수')).sort((a, b) => (a.bond || 0) - (b.bond || 0))[0] || null;
const kin = P => live(P).filter(b => has(b, ...KIN)).map(b => b.id);
// can 고를 수 있는가 · t 선택지 · w 인물첩에 적는 말 · s 시작 값 · done 이루었는가 · hold 장이 끝날 때 지켜졌는가 · near 지금 어디쯤 · ok 이룬 날의 글 · plan 앞날을 어디로 놓는가
const DEF = AIM.DEF = {
  seat: { w0: P => P.age < 40 ? 4 : 2, can: P => !!nextSeat(P), n: nextSeat, t: (P, n) => `${org(P).n}에서 ${n} 자리에 오른다`, h: P => `${org(P).n}의 일을 도맡아 공을 쌓는다`, s: P => ({ r: P.member.rank || 0, f: P.member.fid }), lost: (P, a) => !P.member || P.member.fid !== a.s.f, done: (P, a) => P.member && P.member.fid === a.s.f && (P.member.rank || 0) > a.s.r, near: P => `지금은 ${LIFE.rankName(P)}`, ok: (P, a) => `${a.n}. 이 시절에 오르겠다고 마음먹은 자리였다. 새 옷의 소매를 두 번 접어 입었다.`, plan: '소속의 일' },
  realm: { w0: P => P.age < 45 ? 4 : 2, can: P => P.arts.length && P.realm < 5 && P.age < 65, t: () => '지금의 벽을 넘어 무공을 한 경지 끌어올린다', h: () => '바깥일을 줄이고 수련에 매달린다', s: P => ({ r: P.realm }), done: (P, a) => P.realm > a.s.r, near: P => `지금은 ${LIFE.REALMS ? LIFE.REALMS[P.realm] : '아직 그 자리'}`, ok: () => '몇 해를 매달린 끝에 마음먹은 경지에 올랐다. 그날은 일찍 누워 오래 잤다.', plan: '수련' },
  art: { w0: () => 2, can: P => { const a = art(P); return a && a.sung < 9.5 && P.age < 65; }, n: P => art(P).def.n, t: (P, n) => `「${n}」 하나를 끝까지 익힌다`, h: () => '다른 무공에 눈 돌리지 않고 이것만 닦는다', s: P => ({ s: art(P).sung }), lost: (P, a) => !P.arts.some(x => x.def.n === a.n), done: (P, a) => P.arts.some(x => x.def.n === a.n && x.sung >= 9.95), near: (P, a) => { const x = P.arts.find(x => x.def.n === a.n); return !x ? '' : x.sung >= 8 ? '끝이 보인다' : x.sung >= 5 ? '절반은 왔다' : '아직 멀었다'; }, ok: (P, a) => `「${a.n}」의 마지막 구결까지 몸에 붙었다. 더 외울 것이 없어서 처음부터 다시 펼쳐 보았다.`, plan: '수련' },
  foe: { w0: P => 5, can: P => !!foe(P) && P.realm >= 1, n: P => foe(P).name, bid: P => foe(P).id, t: (P, n) => `원수 ${J(n, '과와')}의 일을 끝낸다`, h: () => '칼로 끝내든 말로 끝내든, 더 미루지 않는다', s: () => ({}), done: (P, a) => { const b = (P.bonds || []).find(x => x.id === a.bid); return !b || b.alive === false || !has(b, '원수'); }, near: () => '아직 끝나지 않았다', ok: (P, a) => { const b = (P.bonds || []).find(x => x.id === a.bid); return b && b.alive !== false ? `${J(a.n, '과와')} 더는 원수가 아니다. 어깨에서 힘을 빼는 데 며칠이 걸렸다.` : `${J(a.n, '은는')} 이제 세상에 없다. 오래 벼르던 일이 끝났는데 저녁은 여느 날과 같았다.`; }, plan: '수련' },
  wed: { w0: P => P.age < 35 ? 3 : 1, can: P => !P.spouse && !(P.walks && live(P).some(b => has(b, '혼약'))) && P.age >= 17 && P.age <= 50 && !(P.flags.celibate) && !/소림|아미/.test(org(P) ? org(P).n : ''), t: P => { const b = P.walks && live(P).find(b => has(b, '정인')); return b ? `${J(b.name, '과와')} 혼인한다` /* 정인이 있는 사람이 새로 찾는다고 하지 않는다 */ : '평생을 함께할 사람을 찾는다'; }, h: () => '사람들과 어울리는 데 품을 들인다', s: () => ({}), done: P => !!(P.spouse && P.spouse.alive !== false), near: P => { const b = live(P).find(b => has(b, '정인')); return b ? `${J(b.name, '이가')} 마음에 있다` : '아직 만나지 못했다'; }, ok: P => `${J(P.spouse.name, '과와')} 한집에 산다. 찾겠다고 나섰던 사람이 아침마다 먼저 일어나 있다.`, plan: '사람과 함께' },
  pupil: { w0: P => 4, can: P => P.age >= 33 && P.realm >= 2 && P.arts.length > 0 && !pupils(P), t: () => '내 무공을 이을 제자를 들인다', h: () => '재목이 될 아이를 눈여겨본다', s: P => ({ n: pupils(P) }), done: (P, a) => pupils(P) > a.s.n, near: () => '아직 이을 사람이 없다', ok: P => { const b = live(P).filter(b => has(b, '제자')).slice(-1)[0]; return `${J(b.name, '을를')} 제자로 들였다. 첫날 가르친 것은 무공이 아니라 마당을 쓰는 법이었다.`; }, plan: null },
  kin: { w0: P => P.age >= 40 ? 4 : 2, can: P => kin(P).length >= 1, t: P => '식구들을 무사히 지킨다', h: () => '멀리 나가지 않고 집안 가까이 지낸다', s: P => ({ k: kin(P) }), lost: (P, a) => a.s.k.some(id => { const b = (P.bonds || []).find(x => x.id === id); return b && b.alive === false; }), hold: true, near: () => '모두 살아 있다', ok: () => '세상이 뒤집히는 동안 식구를 하나도 잃지 않았다. 밥상에 놓을 그릇 수가 그대로였다.', bad: () => '식구를 하나도 잃지 않겠다고 마음먹었는데 그러지 못했다.', plan: '사람과 함께' },
  purse: { w0: P => 3, can: P => P.wealth < 60 && P.age < 60 && !(P.member && P.member.kind === '정식' && org(P) && org(P).lad === 'sect'), t: () => '가난에서 벗어난다', h: () => '돈이 되는 일을 마다하지 않는다', s: P => ({ w: P.wealth }), done: P => P.wealth >= 400, near: P => LIFE.READ ? `지금은 ${LIFE.READ.purse(P.wealth)}` : '', ok: () => '쌀독이 비는 날을 셈하지 않게 되었다. 장에 가서 값을 묻지 않고 고기를 샀다.', plan: '생업' },
  force: { w0: () => 4, can: P => !!P.force, n: P => P.force.name, t: (P, n) => `${J(n, '을를')} 이 시절 끝까지 지켜 낸다`, h: () => '밖으로 나서기보다 안을 다진다', s: () => ({}), lost: P => !P.force, hold: true, near: () => '깃발이 서 있다', ok: (P, a) => `${a.n}의 깃발은 한 번도 내려오지 않았다. 천이 바래 새로 물을 들였다.`, plan: '세력 운영' },
};
const word = (P, a) => a.t;
// 고른 그날 무엇부터 했는가. 고른 보람이 다음 장까지 안 보이면 선택이 허공에 뜬다
const GO = {
  seat: (P, n) => `${n} 자리에 오른 사람들이 무엇을 했는지 꼽아 보았다. 이튿날부터 남들이 미루는 일을 먼저 맡았다.`,
  realm: () => '아침 수련을 반 시진 앞당겼다. 바깥일 부탁은 하나씩 물렸다.',
  art: (P, n) => `「${n}」의 첫 동작부터 다시 섰다. 다른 무공의 책은 끈으로 묶어 시렁에 올렸다.`,
  foe: (P, n) => `${n}의 이름을 종이에 적었다가 태웠다. 지금 어디에 있는지부터 알아보기로 했다.`,
  wed: () => '옷을 한 벌 새로 지었다. 사람들이 모이는 자리에 얼굴을 내밀기로 했다.',
  pupil: () => '아이들이 노는 마당을 지날 때 걸음이 느려졌다. 넘어지고도 다시 일어나는 아이가 있는지 보았다.',
  kin: () => '문단속부터 다시 했다. 먼 길을 나설 일이 생기면 한 번 더 생각하기로 했다.',
  purse: () => '돈이 새는 데를 적어 보았다. 생각보다 많았다. 품삯이 나오는 일은 마다하지 않기로 했다.',
  force: (P, n) => `${n}의 곳간과 담부터 돌아보았다. 고칠 데를 하나씩 적었다.`,
};
AIM.now = P => P && P.v2 && P.v2.aim || null;
AIM.view = P => { const a = AIM.now(P); if (!a) return null; const d = DEF[a.id]; let n = ''; try { n = d.near ? d.near(P, a) : ''; } catch (e) { n = ''; } return { t: a.t, near: n }; };
// 고를 뜻 셋. 앞 시절에 못 이룬 것이 아직 되는 일이면 맨 앞에 온다
AIM.list = function (P) {
  const log = P.v2.aimLog || [], old = log.length && !log[log.length - 1].ok ? log[log.length - 1].id : null, did = log.filter(x => x.ok).map(x => x.id);
  const l = Object.keys(DEF).filter(k => { try { return DEF[k].can(P); } catch (e) { return false; } }).map((k, i) => ({ k, w: DEF[k].w0(P) + (k === old ? 10 : 0) - (did.includes(k) ? 2 : 0) - i * 0.01 }));
  return l.sort((a, b) => b.w - a.w).slice(0, 3).map(x => x.k);
};
AIM.set = function (P, id) {
  const d = DEF[id], n = d.n ? d.n(P) : null, a = P.v2.aim = { id, n, bid: d.bid ? d.bid(P) : null, s: d.s(P), y: P.year, ch: P.v2.chap ? P.v2.chap.i : 0, t: d.t(P, n) };
  // 몸을 추스르거나 문을 걸었거나 산문 수련 중이면 앞날은 건드리지 않는다
  if (d.plan && !P.planBeforeRest && !P.flags.jinsan && !P.flags.quiet && !['요양', '폐관'].includes(P.plan) && P.plan !== d.plan && LIFE.plansFor(P).some(x => x.n === d.plan)) LIFE.planSet(P, d.plan);
  return a;
};
const end = (P, ok) => { const a = P.v2.aim; if (!a) return; (P.v2.aimLog = P.v2.aimLog || []).push({ id: a.id, t: a.t, y: P.year, age: P.age, ch: a.ch, ok }); P.v2.aim = null; };
const busy = P => !P.alive || (P.walks && (P.hurt || 0) >= 2) /* 자리에 누운 사람에게 앞날을 정하라고 하지 않는다 */ || P.age < 16 || P.captivity || P.jail || (P.chain && !P.chain.paused);
const chaps = P => LIFE.CHAP && LIFE.CHAP.of ? LIFE.CHAP.of(P) : G.V2_CHAPTERS || [];
const left = P => { const c = chaps(P), i = P.v2.chap ? P.v2.chap.i : -1; return i >= 0 && c[i + 1] ? c[i + 1].y - P.year : 99; };
function* askAim(P) {
  const l = AIM.list(P); if (l.length < 2) return;
  const c = chaps(P)[P.v2.chap.i], log = P.v2.aimLog || [], last = log[log.length - 1], f = last && !last.ok, won = last && last.ok && last.y === P.year;
  const text = won ? '바라던 것 하나를 이루고 나니 손이 허전했다. 다음에는 무엇을 바라고 살지 생각했다.'
    : `${f ? `지난 시절에 마음먹은 일은 이루지 못했다. ` : ''}${P.age < 20 ? '어른들은 이제 네 앞가림은 네가 하라고 했다.' : P.age < 45 ? '세상이 바뀌는데 남들 가는 대로 떠밀려 살고 싶지 않았다.' : '남은 해가 많지 않으니 이것저것 다 쥘 수는 없었다.'} 이 시절에 꼭 이룰 일 하나를 정하기로 했다.`;
  const opts = l.map(k => { const d = DEF[k]; return [d.t(P, d.n ? d.n(P) : null), d.h(P), 'fore']; }); opts.push(['정해 두지 않고 닥치는 대로 산다', '하던 대로 지낸다', 'fore']);
  P.v2.aimY = P.year;
  const ch = yield { ask: '이 시절에 이룰 일', sys: 1, fork: 3, noVar: true, keepTalk: true, _menu: 1, text, options: opts };
  const k = Number.isInteger(ch) ? l[ch] : null; if (!P.walks) I().say(P, text, 'act', P.month); /* 걷는 화면은 방금 물은 글을 결과에서 되풀이하지 않는다 */ I().say(P, `▸ ${opts[k ? ch : l.length][0]}`, 'pick', P.month);
  if (k) AIM.set(P, k); else P.v2.aimSkip = P.v2.chap.i;
  I().say(P, k ? GO[k](P, P.v2.aim.n || '') : '아무것도 정하지 않기로 했다. 내일 할 일은 내일 생각하기로 하고 등불을 껐다.', 'act', P.month);
}
// 달마다 본다: 이루었는가, 틀어졌는가, 새로 고를 때인가
AIM.step = function* (P) {
  if (!P.v2 || !P.v2.chap || !P.alive) return;
  const a = AIM.now(P);
  if (a) {
    const d = DEF[a.id]; let ok = false, bad = false; const over = P.v2.chap.i > a.ch;
    try { ok = !!(d.done && d.done(P, a)); bad = !ok && !!(d.lost && d.lost(P, a)); } catch (e) { bad = true; }
    if (!ok && !bad && over) { if (d.hold) ok = true; else bad = true; }
    if (ok) { const t = d.ok(P, a); I().say(P, '마음먹은 일을 이룬 날', 'big', P.month); I().say(P, t, 'ok', P.month); end(P, true); if (LIFE.memo) LIFE.memo(P, `${P.age}세에 마음먹은 일을 이루었다`); if (!LIFE.AUTO.delegated(P)) yield { ask: '마음먹은 일을 이룬 날', sys: 1, notice: true, text: t, options: [['마음에 새긴다', '']] }; }
    else if (bad) { end(P, false); if (!over) I().say(P, d.bad ? d.bad(P) : `이루려던 일이 틀어졌다. ${a.t.replace(/다$/, '다던')} 마음을 접었다.`, 'ng', P.month); }
  }
  if (AIM.now(P) || busy(P) || LIFE.DIR && LIFE.DIR.tale(P) /* 도는 이야기가 끝난 뒤에 묻는다 */ || P.v2.aimSkip === P.v2.chap.i || left(P) < 3 || P.v2.aimY === P.year) return;
  const log = P.v2.aimLog || [], last = log[log.length - 1]; if (last && last.ch === P.v2.chap.i && P.year - last.y < 1 && !last.ok) return;
  yield* askAim(P);
};
const run0 = LIFE.run;
LIFE.run = function* (P) {
  const g = run0.apply(this, arguments); let r = g.next();
  while (!r.done) { const v = r.value, back = yield v; if (v && v.tick === 'month' /* 해가 바뀌는 틱에는 아직 새해의 기록 장이 없어 지난해 섣달 뒤에 정월로 적혔다 */ && P.age >= 16 && !P.road) yield* AIM.step(P); r = g.next(back); }
  return r.value;
};
// 장이 끝날 때 「이 시절의 나」에 이룬 것과 못 이룬 것을 적는다
const recap0 = LIFE.CHAP.recap;
LIFE.CHAP.recap = function (P, a, b) {
  const out = recap0.call(this, P, a, b), l = (P.v2.aimLog || []).filter(x => x.age >= a && x.age <= b), won = l.filter(x => x.ok).slice(-1)[0], cur = AIM.now(P);
  const past = LIFE.CHAP.past(won ? won.t : ''), t = won ? (past ? `마음먹은 대로 ${past}.` : null) : cur && !DEF[cur.id].hold ? `${cur.t.replace(/다$/, '다던')} 뜻은 이루지 못했다.` : null;
  if (t && !/\d/.test(t)) { if (out.length > 2) out.length = 2; out.push(t); } return out;
};
})(typeof window !== 'undefined' ? window : globalThis);
