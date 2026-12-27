// 후계자(2026-12-25 사용자): 문파의 대제자, 세가의 소가주, 사파의 소방주와 소채주, 개방의 후개, 마교의 소교주.
// 후계자는 다음 수장이 될 사람이다. 문파의 대표 영단(대환단·자소단·혼원단 같은 약)은 후계자에게 평생 한 번만 내려온다.
// 문파의 대제자는 src/engine/relationships/circle.js의 daeje가 뽑는다. 나머지는 여기서 뽑는다. 대본은 src/data/characters/heir.js.
// 설계는 docs/design/story/side-stories.md.
(function (G) {
'use strict';
const LIFE = G.LIFE, LV = LIFE && LIFE.LEV, I = () => LIFE._in; if (!LV || !G.HEIR_PLAY) return;
const H = LIFE.HEIR = {};
const WORD = { sect: '대제자', clan: '소가주', gang: '소방주', bandit: '소채주', beggar: '후개', demon: '소교주' };
const RIVAL = { clan: '사촌', gang: '젊은 향주', bandit: '젊은 두목', beggar: '젊은 분타주', demon: '젊은 단주' };
const TOPIC = { clan: '가주', gang: '방주', bandit: '채주', beggar: '방주', demon: '교주', sect: '장문인' };
const fac = P => P.member && !P.flags.ronin ? LIFE.facDef(P.member.fid) : null;
H.word = f => f && WORD[f.lad] || null;
// 내가 지금 이 문의 후계자인가
H.is = P => { const f = fac(P); if (!f) return false; return f.lad === 'sect' ? !!(P.flags.daeje && P.flags.daeje.me && P.member.disc === '대제자') : !!(P.flags.heir && P.flags.heir.me && P.flags.heir.fid === f.id); };
const free = P => !(P.jail || P.captivity || P.closed || P.plan === '폐관' || P.hurt >= 3 || P.chain && P.chain.id === 'war');
function pickable(P, f) {
  const m = P.member; if (!RIVAL[f.lad] || P.flags.leader || P.flags.heir && P.flags.heir.fid === f.id) return false;
  // 세가는 직계가 먼저다. 방계는 절정에 올라 본가가 무시할 수 없게 된 뒤에야 물망에 오른다. 뒷골목과 산채는 품 팔러 들어온 사람도 가리지 않는다
  if (f.lad === 'clan' ? !(m.kind === '직계' || m.kind === '방계' && P.realm >= 4) : ['속가', '객경'].includes(m.kind)) return false;
  return P.age >= 18 && P.age <= 40 && P.realm >= 3 && (m.rank || 0) >= 2;
}
// 대표 영단의 이름. 정해 둔 것이 없는 문파는 그 문파 이름을 딴 최상급 영단이다
H.pill = f => (G.TOP_PILL || {})[f.id] || LIFE.pillName({ R: () => 0, pillAte: {} }, '극품', f.id);
H.year = function (P) {
  const f = fac(P); if (!f || !free(P) || P.v2.queue.some(q => q.k === 'heir')) return;
  const put = s => P.v2.queue.push({ k: 'heir', s, y: P.year, mo: Math.min(12, Math.max(P.month || 1, 3) + Math.floor(P.R() * 6)) });
  if (pickable(P, f) && P.R() < 0.2 + 0.1 * (P.realm - 3)) return put('pick');
  // 영단: 일류에 올라 약기운을 버틸 몸이 된 뒤에 부른다. 미뤘으면 경지가 오른 다음에 다시 부른다
  const T = P.flags.topPill || {};
  if (H.is(P) && (f.prestige || 0) >= 2 && !T.done && P.age >= 20 && P.realm >= 3 && (T.at == null || P.realm > T.at) && P.R() < 0.4) put('pill');
};
H.scene = function* (P, q, mo) {
  const f = fac(P), i = I(); if (!f || !free(P)) return; P.month = mo;
  if (q.s === 'pick') { if (pickable(P, f)) yield* pick(P, f); return; }
  if (!H.is(P)) return;
  const T = P.flags.topPill = P.flags.topPill || {}; if (T.done) return;
  const name = H.pill(f), out = yield* LV.script(P, G.HEIR_PLAY.pill, { vars: { pill: name, head: TOPIC[f.lad] || '어른', word: WORD[f.lad] }, tags: [f.lad === 'clan' ? '세가집' : f.lad === 'sect' ? '산문집' : '사파집'].concat(T.at != null ? ['다시'] : []) });
  if (!P.alive) return;
  if (out === '미룸') { T.at = P.realm; return; }
  T.done = P.year; P.flags.sectPillY = P.year;
  i.givePill(P, '극품', null, `「${name}」을 삼켰다.`.replace(/」을/, i.J('」' + name, '을를').endsWith('를') ? '」를' : '」을'), { name, fid: f.id });
};
// 세가에서 함께 물망에 오르는 사람. 맏이가 우선이라 내가 맏이가 아니면 늘 그 집의 맏아들과 겨룬다
function clanRival(P, f) {
  const i = I(), kin = (P.bonds || []).filter(b => b.alive !== false && !b.gone && b.fid === f.id && !b.crippled && b.age >= 16);
  if (LIFE.SCOUT.eldest(P)) return kin.find(b => (b.rels || []).some(r => ['형제자매', '사촌'].includes(r)) && Math.abs(b.age - P.age) <= 8) || null;
  let n = P.member.kind === '직계' ? (P.bonds || []).filter(b => b.alive !== false && !b.gone && !b.crippled && (b.rels || []).includes('형제자매') && b.sex !== 'f' && b.age >= 16).sort((a, b) => b.age - a.age)[0] : kin.find(b => b.firstborn);
  if (n && !n.fid) { n.fid = f.id; n.org = f.n; n.martial = true; n.realm = Math.max(n.realm || 0, 2); }
  // 세계에 이름이 있는 다음 가주(남궁세가의 남궁현)가 또래면 그 사람이다
  const p = !n && (G.V2_PEOPLE || []).find(x => x.fid === f.id && x.sex !== 'f' && /가주/.test(x.seat || '') && P.year - x.born >= 16 && Math.abs(P.year - P.age - x.born) <= 14 && !(P.bonds || []).some(b => b.v2id === x.id && b.alive === false));
  if (p && G.V2.meetV2) n = G.V2.meetV2(P, p, '사촌');
  if (!n) { n = i.makeNpc(P, '가주의 맏아들', [-1, 1], { martial: true, keep: true, sex: 'm' }); n.sex = 'm'; n.age = Math.max(18, P.age - 2 + Math.floor(P.R() * 8)); n.realm = Math.max(2, P.realm - (P.R() < 0.5 ? 1 : 0)); n.fid = f.id; n.org = f.n; n.bond = 5; if (P.surname) n.name = P.surname + n.name.slice(1); i.meet(P, n, '사촌'); }
  n.firstborn = true; return n;
}
function* pick(P, f) {
  const i = I(), kind = f.lad, sex = P.R() < 0.35 ? 'f' : 'm';
  let n = kind === 'clan' ? clanRival(P, f) : (P.bonds || []).find(b => b.alive !== false && b.fid === f.id && Math.abs((b.age || 0) - P.age) <= 8 && b.age >= 16 && (b.rels || []).some(r => ['사촌', '형제자매', '동료', '맞수', '사형', '사저', '사제', '사매'].includes(r)));
  if (!n) { n = i.makeNpc(P, RIVAL[kind], [-1, 1], { martial: true, keep: true, sex }); n.sex = sex; n.age = Math.max(18, P.age - 3 + Math.floor(P.R() * 7)); n.realm = Math.max(2, P.realm + (P.R() < 0.3 ? 1 : P.R() < 0.5 ? 0 : -1)); n.fid = f.id; n.org = f.n; n.martial = true; n.bond = 5; if (kind === 'clan' && P.surname) n.name = P.surname + n.name.slice(1); i.meet(P, n, kind === 'clan' ? '사촌' : '동료'); }
  // 세가의 소가주는 가주가 임명한다. 강함과 공적과 재능과 믿음을 함께 본다(src/engine/events/scout.js weigh). 방과 산채는 겨뤄서 가리는 길도 있다
  const w = LIFE.SCOUT.weigh(P, n), ahead = w.win;
  const out = yield* LV.script(P, G.HEIR_PLAY[kind], { n, vars: { foe: n.name, head: TOPIC[kind], word: WORD[kind], why: LIFE.SCOUT.WHY[w.top], lack: LIFE.SCOUT.LACK[w.low] }, tags: (ahead ? ['앞섬'] : []).concat(P.member.kind === '방계' ? ['방계'] : [], n.firstborn ? ['맏이'] : [], LIFE.SCOUT.eldest(P) ? ['내가맏이'] : []) });
  if (!P.alive) return;
  const me = out === '됨'; P.flags.heir = { fid: f.id, me, id: me ? null : n.id, y: P.year };
  if (out === '죽음' || n.alive === false) { P.flags.heir.id = null; return; } // 겨루다 상대가 죽었다. 그 대의 후계 이야기는 여기서 닫힌다
  if (me) (P.events = P.events || []).push(`${P.age}세에 ${f.n}의 ${i.J(WORD[kind], '이가')} 되었다`); else n.title = `${f.n} ${WORD[kind]}`;
}
})(typeof window !== 'undefined' ? window : globalThis);
