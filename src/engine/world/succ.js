// 내가 수장일 때 다음 수장을 세우는 일(LIFE.SUC). 글은 src/data/scenes/act_succ.js, 설계는 docs/design/systems/mentor.md 12절
// 내가 남의 후계가 되는 이야기는 src/engine/systems/heir.js, 내 세력에 천재가 나는 이야기는 src/engine/organizations/forcerun.js가 맡는다. 셋이 같은 이름(대제자·소가주·소방주)을 쓴다
//   P.suc { seat, y0 맡은 해, omen 조짐이 보인 해, id 후계, y 세운 해, wait 미룬 해, asked 물은 까닭들, first 첫 일을 본 해, stand }
//   n.passed 후계에서 밀린 해(src/engine/organizations/society.js의 직전제자도 같은 칸을 쓴다) · n.leftY 그 뒤에 나를 찾아온 해 · n.sour 풀리지 않은 채 남은 해
(function (G) {
'use strict';
const LIFE = G.LIFE, MT = LIFE && LIFE.MT; if (!MT) return;
const SU = LIFE.SUC = {}, I = () => LIFE._in, J = (w, p) => I().J(w, p), has = MT.has, hash = MT.hash, cell = n => (n.realm || 0) * 3 + (n.stage || 0);
const byId = (P, id) => id == null ? null : (P.bonds || []).find(b => b.id === id && b.alive !== false && !b.gone && !b.sentDown) || null;
const FW = { 문파: ['문주', '소문주'], 산채: ['채주', '소채주'], 방회: ['방주', '소방주'], 교단: ['교주', '소교주'], 살막: ['막주', '소막주'] };
const TOP = { sect: '장문인', clan: '가주', gang: '방주', bandit: '채주', beggar: '방주', demon: '교주' };
// 내가 앉은 자리. 제 세력이 먼저고, 몸담은 곳의 수장이면 그곳이다
SU.seat = P => { const f = P.force; if (f && FW[f.kind]) return { id: 'force', n: f.name, top: FW[f.kind][0], word: FW[f.kind][1], own: true };
  const m = P.member && P.flags.leader === P.member.fid ? I().facDef(P.member.fid) : null; return m && TOP[m.lad] ? { id: m.id, n: m.n, top: TOP[m.lad], word: LIFE.HEIR && LIFE.HEIR.word(m) || '후계자', f: m } : null; };
const mine = (P, S) => { let s = P.suc; if (!s || s.seat !== S.id) s = P.suc = { seat: S.id, y0: P.year, asked: [] }; if (S.own && P.force.heir != null && s.id !== P.force.heir) { s.id = P.force.heir; s.y = P.year; } return s; };
SU.heir = P => { const S = SU.seat(P); return S ? byId(P, mine(P, S).id) : null; };
// 물망에 오를 사람: 내가 기른 사람, 자식, 아래 동문. 나보다 젊고 이류는 되어야 한다. 주연은 저마다 제 이야기가 있어 넣지 않는다
SU.pool = function (P, S) {
  const ok = n => MT.near(P, n) && !n.v2id && (n.age || 0) >= 16 && (n.age || 0) < P.age && (n.realm || 0) >= 2 && has(n, ['제자', '자식', '사제', '사매']) && (S.own ? !n.fid || has(n, ['제자', '자식']) : n.fid === S.id || has(n, ['자식']) && S.f.lad === 'clan');
  const sc = n => cell(n) * 4 + (n.bond || 0) * 0.3 + (has(n, ['자식']) ? (S.f && S.f.lad === 'sect' ? -99 : 12) : 0) + (n.ds && n.ds.heir ? 8 : 0) + (n.topPill ? 20 : 0);
  return (P.bonds || []).filter(ok).sort((a, b) => sc(b) - sc(a) || (a.id || 0) - (b.id || 0));
};
const say = (P, t, c) => I().say(P, t, c || 'muted');
function crown(P, S, s, h, lost, soft) {
  s.id = h.id; s.y = P.year; s.first = null; h.passed = null; h.sour = null; h.title = `${S.n}의 ${S.word}`; if (S.own) P.force.heir = h.id; h.bond = Math.min(100, (h.bond || 0) + 12); LIFE.RP.note(P, h, 'event', { t: `내가 ${J(S.word, '으로')} 세웠다` });
  if (lost) { lost.bond = (lost.bond || 0) - (soft ? 2 : 12); if (!soft) { lost.passed = P.year; lost.leftY = null; } LIFE.RP.note(P, lost, 'event', { t: soft ? `${h.name}과 일을 나누어 맡았다`.replace(/([가-힣]+)과 일/, (m, a) => J(a, '과와') + ' 일') : `${J(h.name, '이가')} 뽑힌 자리에서 밀려났다` }); }
  (P.events = P.events || []).push(`${P.age}세에 ${J(h.name, '을를')} ${S.n}의 ${J(S.word, '으로')} 세웠다`);
}
const label = S => ({ seat: S.n, top: S.top, word: S.word });
function* choose(P, S, s, why) {
  const l = SU.pool(P, S); if (!l.length) return false; let [a, b] = l; const kid = l.slice(0, 3).find(n => has(n, ['자식'])); if (kid && l[1]) { b = l.find(n => n !== kid); a = kid; }
  const T = n => LIFE.PS.tone6(n), d = b ? cell(a) - cell(b) : 0, jj = [['a', a], ['b', b]].find(([, n]) => n && n.ds && n.ds.heir);
  const arg = { cast: b ? { a, b } : { a }, why, blood: !!b && has(a, ['자식']) && !has(b, ['자식']), lead: Math.sign(d), same: !!b && T(a) === T(b), jj: jj ? jj[0] : null, keen: hash(`${P.seed}|${a.id}|자리`) < 0.35 + (['욕심', '거침', '밝음'].includes(T(a)) ? 0.35 : 0), label: label(S), done: (k, h, lost, o) => {
    if (k === 'set') { crown(P, S, s, h, lost, o && o.soft); return {}; } s.wait = P.year; if (k === 'wait') { s.asked.push(why); return {}; }
    s.wait = P.year - 4; const up = LIFE.GROW.teach(P, a, 0.5, '지도'); return { up: up ? I().REALMS[a.realm] : '' }; } };
  if (!G.ACT_LEFT(P, 'mt_heir', arg)) return false; yield* MT.run(P, 'mt_heir', a, '다음 수장', arg); return true;
}
function leave(P, n, o) { n.sentDown = true; if (!o || !o.kind) n.gone = P.year; n.rels = (n.rels || []).filter(r => !(o && o.bad) || !['제자', '수하', '사제', '사매'].includes(r)); if (!n.rels.length) n.rels.push('악연'); if (n.ds) { n.ds.st = 6; n.ds.end = '떠남'; } LIFE.RP.note(P, n, o && o.bad ? 'quarrel' : 'event', { t: o && o.bad ? '후계에서 밀린 뒤 나에게 쫓겨났다' : '후계에서 밀린 뒤 내 곁을 떠났다' }); }
SU.left = function* (P, n, h, word) {
  n.leftY = P.year; const arg = { cast: { n, h }, label: { word, seat: (SU.seat(P) || {}).n || '' }, done: (k, o) => {
    if (k === 'stay') n.passed = null; if (k === 'post') { n.passed = null; n.title = o === '살림' ? '살림을 맡은 사람' : '아이들을 가르치는 사범'; LIFE.RP.note(P, n, 'event', { t: `${J(o === '살림' ? '장사와 거래' : '새로 드는 아이들', '을를')} 맡겼다` }); }
    if (k === 'sour') n.sour = P.year; if (k === 'go') { n.passed = null; leave(P, n, o); }
    if (k === 'duel') { n.passed = null; const win = P.R() < Math.max(0.1, Math.min(0.9, 0.5 + 0.13 * (cell(n) - cell(h)))); if (win) h.bond = (h.bond || 0) - (o.pub ? 6 : 1); else h.bond = (h.bond || 0) + 3; return { win }; } return {}; } };
  if (!G.ACT_LEFT(P, 'mt_left', arg)) return false; yield* MT.run(P, 'mt_left', n, '뽑히지 못한 사람', arg); return true;
};
SU.next = function* (P, S, s, n) {
  s.first = P.year; const hard = ['거침', '차가움', '욕심'].includes(LIFE.PS.tone6(n));
  const arg = { cast: { n }, hard, label: label(S), done: k => { n.lead = k === 'learn' ? 'wise' : k === 'back' ? (hard ? 'hard' : 'soft') : 'under'; if (LIFE.REL) LIFE.REL.record(P, n, 'gift', { loyalty: k === 'over' ? -6 : 8, trust: k === 'over' ? -6 : 6 }); LIFE.RP.note(P, n, 'event', { t: k === 'over' ? '처음 혼자 정한 일을 내가 뒤집었다' : '처음 혼자 정한 일을 내가 믿어 주었다' }); return {}; } };
  if (!G.ACT_LEFT(P, 'mt_next', arg)) return false; yield* MT.run(P, 'mt_next', n, '후계의 첫 일', arg); return true;
};
// MT.year가 부른다. room 올해 이야기 자리가 있나
SU.year = function* (P, room) {
  const S = SU.seat(P), u = hash(`${P.seed}|${P.year}|후계`), s = S ? mine(P, S) : null, h = s ? byId(P, s.id) : null, jj = h || (P.bonds || []).find(b => b.alive !== false && !b.gone && !b.sentDown && b.ds && b.ds.heir); // 후계를 아직 안 세웠으면 직전제자가 뽑힌 사람이다
  // 풀리지 않은 채 남은 사람은 몇 해 뒤 말없이 떠난다
  for (const n of P.bonds || []) if (n.sour && P.year - n.sour >= 2 && n.alive !== false && !n.gone) { if ((n.bond || 0) >= 45) { n.sour = null; n.passed = null; } else if (hash(`${P.seed}|${n.id}|${P.year}|앙금`) < 0.35) { n.sour = null; n.passed = null; leave(P, n); say(P, `${J(n.name, '이가')} 밤사이에 떠났다. ${h ? `${J(h.name, '이가')} 뽑힌 일로 끝내 마음이 풀리지 않았던 모양이다. ` : ''}방은 비어 있었다.`, 'cold'); } }
  if (s && s.id != null && !h) { s.id = null; if (S.own) P.force.heir = null; s.asked = []; s.wait = null; } // 세운 사람을 잃었으면 다시 정해야 한다. 사정이 바뀌었으니 다시 묻는다
  if (jj) { const n = (P.bonds || []).find(b => b !== jj && b.passed && !b.leftY && P.year > b.passed && P.year - b.passed <= 5 && MT.near(P, b) && MT.near(P, jj)); if (n && u < 0.7 && (yield* MT.follow(P, SU.left(P, n, jj, h ? S.word : '직전제자')))) return true; }
  if (!S || !room) return false;
  if (h) { if (!s.first && P.year - s.y >= 2 && MT.near(P, h) && !h.v2id && u < 0.6) return yield* SU.next(P, S, s, h); return false; }
  const why = P.age >= 58 ? 'old' : (P.hurt || 0) >= 2 || P.wounds && P.wounds.some(w => w.lv >= 2) ? 'hurt' : P.age >= 40 && P.year - s.y0 >= 4 ? 'long' : null;
  if (!why || s.asked.includes(why) || s.wait && P.year - s.wait < 5 || !SU.pool(P, S).length) return false;
  if (!s.omen) { s.omen = P.year; const l = SU.pool(P, S); say(P, l[1] ? `요즘 사람들이 ${J(l[0].name, '과와')} ${l[1].name} 가운데 누가 낫냐는 이야기를 자주 한다. 내가 다가가면 말을 멈춘다.` : `요즘 사람들이 ${J(l[0].name, '을를')} 부를 때 말투가 조금 공손해졌다.`); return false; } // 앞선 해에 조짐을 한 줄 남긴다
  return P.year > s.omen && u < 0.6 ? yield* choose(P, S, s, why) : false;
};
// 대표 영단: 수장이 한 대에 하나만 내린다. 스스로 찾아가 줄 때만 고를 것에 나온다(src/engine/systems/giving.js). 처음부터 이름난 약이 있는 문파뿐이다
SU.pill = function (P, n) {
  const S = SU.seat(P), f = S && S.f; if (!f || !(G.TOP_PILL || {})[f.id] || (P.flags.headPill && P.flags.headPill.fid === f.id) || n.v2id || n.fid !== f.id || !has(n, ['제자', '자식', '사제', '사매']) || (n.realm || 0) < 3 || (n.realm || 0) > 5) return null;
  const h = SU.heir(P); return { name: LIFE.HEIR.pill(f), fid: f.id, heir: h === n ? 'me' : h ? 'other' : 'none', h, S };
};
SU.note = (P, n) => { const S = SU.seat(P), s = P.suc; if (S && s && s.seat === S.id && s.id === n.id) return `다음 ${J(S.top, '으로')} 세워 두었다.${n.topPill ? ' 문파의 영단도 이 사람이 받았다.' : ''}`; return n.passed ? '후계에서 밀린 일을 아직 마음에 두고 있다.' : ''; };

// ---------- 점검 도구용 ----------
SU.CASES = (mk, P) => {
  const L = [], seat = () => { P.force = null; const f = I().facDef('hwasan') || I().facDef('huashan') || (P.member && I().facDef(P.member.fid)); P.member = { fid: f.id, rank: 6, year: P.year - 20, kind: '제자' }; P.flags.leader = f.id; P.suc = { seat: f.id, y0: P.year - 9, asked: [], omen: P.year - 1 }; P.age = 60; return f; };
  const keep = go => t => { const a = P.age, m = P.member, l = P.flags.leader, s = P.suc, fo = P.force, hp = P.flags.headPill; const it = go(t); return (function* () { try { yield* it; } finally { P.age = a; P.member = m; P.flags.leader = l; P.suc = s; P.force = fo; P.flags.headPill = hp; } })(); };
  const N = (r, t, age, realm, f) => { const n = mk(r, t, age, realm); n.fid = f.id; return n; }, S = f => SU.seat(P);
  for (const why of ['old', 'hurt', 'long']) for (const t2 of ['밝음', '욕심', '차가움']) L.push({ id: 'mt_heir', h: 'two', go: keep(t => { const f = seat(); N('제자', t, 30, 3, f); N('제자', t2, 28, 2, f); return choose(P, S(), P.suc, why); }) });
  L.push({ id: 'mt_heir', h: 'blood', go: keep(t => { P.member = null; P.flags.leader = null; P.force = { name: '청죽문', kind: '문파', men: 40 }; P.age = 60; P.suc = { seat: 'force', y0: P.year - 9, asked: [] }; mk('자식', t, 26, 2); mk('제자', '무뚝뚝', 30, 3); return choose(P, SU.seat(P), P.suc, 'old'); }) });
  L.push({ id: 'mt_heir', h: 'only', go: keep(t => { const f = seat(); N('제자', t, 30, 3, f); return choose(P, S(), P.suc, 'long'); }) });
  L.push({ id: 'mt_left', go: keep(t => { const f = seat(), h = N('제자', '무뚝뚝', 30, 3, f), n = N('제자', t, 28, 3, f); n.bond = 60; return SU.left(P, n, h, '대제자'); }) });
  L.push({ id: 'mt_next', go: keep(t => { const f = seat(), h = N('제자', t, 30, 3, f); return SU.next(P, S(), P.suc, h); }) });
  for (const w of ['me', 'other', 'none']) L.push({ id: 'gv_give', h: 'top', go: keep(t => { const f = seat(), n = N('제자', t, 30, 3, f); P.flags.headPill = null; const h = w === 'other' ? N('제자', '무뚝뚝', 32, 3, f) : n; if (w !== 'none') P.suc.id = h.id; n.gvY = null; const g0 = LIFE.GV.goods, only = g0(P, n); LIFE.GV.goods = () => ({ arm: [], land: [], money: [], pill: only.pill.filter(x => x.top), art: [] }); return (function* () { try { yield* LIFE.GV.act(P, n); } finally { LIFE.GV.goods = g0; } })(); }) });
  return L;
};
})(typeof window !== 'undefined' ? window : globalThis);
