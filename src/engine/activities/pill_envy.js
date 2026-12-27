// 최상급 영약을 받은 뒤의 시샘(2026-12-25). 대본은 src/data/cultivation/pill_envy.js, 까닭은 docs/design/systems/v2-elixirs-beasts.md 1-9절.
// 받은 해가 지나면 한 생에 한 번씩, 그 약을 바라던 사람이 찾아온다. 차례는 src/engine/systems/heir.js의 줄(k: 'heir')을 함께 쓴다.
(function (G) {
'use strict';
const LIFE = G.LIFE, LV = LIFE && LIFE.LEV, H = LIFE && LIFE.HEIR, I = () => LIFE._in; if (!LV || !H || !G.PILL_ENVY) return;
const YARD = { bandit: '산채 마당', beggar: '다리 밑 공터', gang: '뒷마당' }, BG = { clan: 'manor2', sect: 'sect', bandit: 'mountain', beggar: 'river', demon: 'palace' };
const HEAD = { clan: '가주', gang: '방주', bandit: '채주', beggar: '방주', demon: '교주', sect: '장문인' };
const busy = P => !!(P.jail || P.captivity || P.closed || P.plan === '폐관' || P.hurt >= 3 || P.chain && P.chain.id === 'war');
// 문의 마당에서 벌어지는 일이라 제 문의 땅에 있을 때만 온다. 바깥에 나가 있으면 돌아온 해로 미뤄진다
const inHouse = (P, f) => !f.at || P.place === f.at || (f.places || []).includes(P.place);
const year0 = H.year, scene0 = H.scene;
H.year = function (P) {
  year0(P);
  if (busy(P) || P.v2.queue.some(q => q.k === 'heir')) return;
  const put = s => P.v2.queue.push({ k: 'heir', s, y: P.year, mo: Math.min(12, Math.max(P.month || 1, 3) + Math.floor(P.R() * 6)) });
  const T = P.flags.topPill, B = P.flags.tombPill;
  if (T && T.done && T.done < P.year && !T.envy && H.is(P) && inHouse(P, LIFE.facDef(P.member.fid))) return put('envy');
  if (B && B.y < P.year && !B.envy && !LIFE.gateIn(P)) put('envyTomb'); // 산문 안에 있는 동안에는 오지 않는다. 나온 해에 만난다
};
// 같은 문의 또래 가운데 그 약을 바랄 만한 사람. 있는 사람부터 찾는다
function peer(P, f) {
  const l = (P.bonds || []).filter(b => b.alive !== false && b.fid === f.id && !b.v2id && !b.far && (b.age || 0) >= 17 && Math.abs(b.age - P.age) <= 8 && (b.realm || 0) >= 2 && (b.realm || 0) <= P.realm + 1 && (b.rels || []).some(r => ['사촌', '형제자매', '동료', '맞수', '사형', '사저', '사제', '사매'].includes(r)) && !(b.rels || []).some(r => ['정인', '배우자', '혼약', '의형제', '원수'].includes(r)));
  if (l.length) return l.sort((a, b) => ((b.rels || []).includes('맞수') ? 1 : 0) - ((a.rels || []).includes('맞수') ? 1 : 0) || (a.bond || 0) - (b.bond || 0))[0];
  const i = I(), sex = P.R() < 0.35 ? 'f' : 'm', rel = f.lad === 'sect' ? (sex === 'f' ? '사매' : '사제') : f.lad === 'clan' ? '사촌' : '동료';
  const n = i.makeNpc(P, rel, [-1, 0], { martial: true, keep: true, sex }); n.sex = sex; n.age = Math.max(18, P.age - 1 - Math.floor(P.R() * 4)); n.realm = Math.max(2, P.realm - 1); n.fid = f.id; n.org = f.n; n.home = f.at || P.place; n.martial = true; n.bond = 5;
  if (f.lad === 'clan' && P.surname) n.name = P.surname + n.name.slice(1); i.meet(P, n, rel); return n;
}
H.scene = function* (P, q, mo) {
  if (q.s !== 'envy' && q.s !== 'envyTomb') { yield* scene0(P, q, mo); return; }
  if (busy(P)) return; P.month = mo; const i = I();
  if (q.s === 'envy') {
    const f = P.member && LIFE.facDef(P.member.fid), T = P.flags.topPill; if (!f || !H.is(P) || !T || T.envy || !inHouse(P, f)) return;
    T.envy = P.year; const n = peer(P, f), younger = (n.rels || []).some(r => ['사제', '사매'].includes(r)) || !(n.rels || []).some(r => ['사형', '사저'].includes(r)) && f.lad === 'sect' && n.age < P.age;
    const out = yield* LV.script(P, Object.assign({}, G.PILL_ENVY.heir, { bg: BG[f.lad] || 'manor' }), { n, vars: { foe: n.name, pill: H.pill(f), head: HEAD[f.lad] || '어른', word: H.word(f), yard: YARD[f.lad] || '연무장' }, tags: younger ? ['손아래'] : [] });
    if (!P.alive || n.alive === false) return;
    if (out === '양보') { P.flags.sectPillY = P.year + 5; // 다음 차례 한 번을 정말로 거른다
      if (LIFE.GROW && LIFE.GROW.pill(P, n, 2)) i.say(P, `그해 겨울 ${i.J(n.name, '은는')} 내 몫이던 영약을 먹고 ${i.REALMS[n.realm]}에 올랐다.`, 'bond'); }
    return;
  }
  const B = P.flags.tombPill; if (!B || B.envy || LIFE.gateIn(P)) return; B.envy = P.year;
  const n = i.makeNpc(P, '낭인', [0, 0], { band: [3, 5], martial: true, keep: true, sex: 'm' }); n.sex = 'm'; n.martial = true; n.bond = 0; i.meet(P, n, '아는 사람');
  yield* LV.script(P, G.PILL_ENVY.tomb, { n, vars: { foe: n.name, tomb: B.who }, tags: (P.wealth || 0) >= 400 ? ['넉넉'] : [] });
};
})(typeof window !== 'undefined' ? window : globalThis);
