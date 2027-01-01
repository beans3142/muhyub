// 이름값(2026-12-31 사용자: 유명해지면 안 좋은 일이 많아질 수 있다. 도전, 허풍으로 여겨 떨어지는 호감, 잦은 영입. 체계적으로). 설계 docs/design/systems/toll.md
// 이름이 어떤 꼴로 도는가(state)가 무엇이 따라오는가(ROW)와 얼마나 자주 오는가(GAP)를 정한다. 장면의 글은 v4/scenes/toll.js, 솜씨가 알려지는 셈은 v4/known.js다
//   X.states(P)      지금 내 이름의 꼴. 허풍 의심 솜씨 이름 큰이름 악명
//   X.due(P, id)     그 장면이 지금 올 수 있는가. 꼴이 맞고, 앞의 일에서 충분히 지났고, 감추고 있으면 더 드물다
//   X.month(P)       달마다 이웃의 눈. 허풍으로 여기는 사람은 정이 식고, 눈으로 본 뒤에는 돌아온다
//   X.after(P,id,out) 장면의 끝이 솜씨 소문과 이웃의 눈에 남긴 것
(G => { 'use strict'; const L = G.LIFE, K = L && L.KNOWN, X = L && (L.TOLL = {}); if (!K) return;
const now = P => P.year * 12 + (P.month || 1), S = P => P.toll9 = P.toll9 || { last: -99, cool: {} }, stg = P => L.fameName(P);
X.states = P => { const w = K.rare(P) ? K.world(P).k : '모름', f = stg(P), bad = (P.infamy || 0) > (P.fame || 0), o = []; if (w === '헛소문') o.push('허풍'); if (w === '반반') o.push('의심'); if (w === '앎') o.push('솜씨'); if (P.age >= 15) { if (!bad && f.fs >= 2) o.push('이름'); if (!bad && f.fs >= 3) o.push('큰이름'); if (bad && f.is >= 2) o.push('악명'); } return o; };
// 가장 크게 도는 이름이 사이를 정한다(달). 허풍은 가끔 놀림으로 오고, 큰 이름은 쉴 새가 없다
const GAP = X.GAP = { 허풍: 16, 의심: 12, 솜씨: 9, 이름: 11, 큰이름: 7, 악명: 9 };
// 누가 무엇을 하러 오는가. on 올 수 있는 꼴, every 같은 일이 다시 올 때까지의 달, age 나이, ok 더 볼 것
const ROW = X.ROW = {
  toll_test: { who: '무인', kind: '시험', on: ['허풍', '의심'], every: 30 },
  toll_mock: { who: '이웃', kind: '비웃음', on: ['허풍', '의심'], every: 40 },
  toll_young: { who: '무인', kind: '도전', on: ['솜씨', '이름', '큰이름'], every: 34, age: [15, 65] },
  toll_far: { who: '고수', kind: '도전', on: ['큰이름'], every: 96, age: [20, 75], ok: P => (P.realm || 0) >= 3 },
  toll_three: { who: '세력', kind: '영입', on: ['솜씨', '이름'], every: 60, age: [15, 60], ok: P => !P.member && !P.force },
  toll_lure: { who: '세력', kind: '영입', on: ['솜씨', '이름', '큰이름'], every: 72, age: [17, 60], ok: P => !!P.member },
  toll_grudge: { who: '세력', kind: '앙금', on: ['솜씨', '이름', '큰이름', '의심'], every: 999, ok: P => (P.scn && P.scn.tags || []).includes('초대물림') && now(P) - (S(P).no || 1e9) >= 10 },
  toll_slander: { who: '무인', kind: '시기', on: ['솜씨', '이름'], every: 66, age: [15, 70] },
  toll_fake: { who: '장사치', kind: '사칭', on: ['이름', '큰이름'], every: 80 },
  toll_line: { who: '이웃', kind: '청탁', on: ['이름', '큰이름'], every: 48 },
  toll_bounty: { who: '관', kind: '현상금', on: ['악명'], every: 40 },
  toll_buy: { who: '흑도', kind: '눈독', on: ['솜씨', '의심'], every: 999, age: [6, 14] },
};
X.S9 = P => { const s = S(P); return s.seen = s.seen || {}; };
X.gap = P => { const l = X.states(P); return l.length ? Math.min(...l.map(k => GAP[k])) * (K.masked(P) ? 2 : 1) : Infinity; };
X.due = (P, id) => { const r = ROW[id]; if (!r || !P.walks || !P.alive) return false; const d = P.scn && P.scn.done[id], s = S(P); if (r.age && (P.age < r.age[0] || P.age > r.age[1])) return false; const bid = L.RULE ? L.RULE.bid(P, r.kind) : 1; if (d && now(P) - d.mo < r.every * bid) return false; const l = X.states(P); return r.on.some(k => l.includes(k)) && now(P) - s.last >= X.gap(P) * bid && (!r.ok || r.ok(P)); };
// 장면이 끝난 뒤. show 그 자리에서 드러난 만큼(그 고을), mask 감추기로 했다, folk 이웃의 정, no 물리친 초대
const OUT = X.OUT = { 보임: { show: 1, folk: 2 }, 조금보임: { show: .4 }, 감춤: { mask: 1 }, 웃음거리: { folk: -2 }, 너그러움: { folk: 2 }, 물림: { no: 1 }, 받음: {}, 모짊: { folk: -4 }, 이김: { show: .8, folk: 1 }, 짐: { folk: -1 }, 미룸: {} };
const kin = n => (n.rels || []).some(r => /^(아버지|어머니|할머니|할아버지|조부모|형제자매|자식|손주|친척|가족|배우자|정인|스승|제자|원수)$/.test(r)), folk = P => (P.bonds || []).filter(n => n.alive !== false && n.name && !n.v2id && !n.beast && n.home === P.place && !kin(n));
X.after = (P, id, out) => { const o = OUT[out] || {}, s = S(P); s.last = now(P); if (o.show) { K.S(P).mask = false; K.show(P, P.realm || 0, o.show, '제 손으로 보임'); } if (o.mask) K.S(P).mask = true; if (o.folk) for (const n of folk(P)) n.bond = Math.max(-30, Math.min(100, (n.bond || 0) + o.folk)); if (o.no) { s.no = now(P); G.V4.scene.mark(P, '초대물림'); } };
// 이웃의 눈. 한 사람에 한 번 식고, 제 눈으로 보거나 다들 믿게 되면 한 번 돌아온다. 무인과 가까운 사람은 이런 말에 흔들리지 않는다
X.month = P => { if (!P.walks || !P.alive || P.road || P.jail || P.captivity || !K.rare(P) || now(P) % 3) return; const s = S(P), l = folk(P); for (const n of l) { const v = K.view(P, n).how, c = s.cool[n.id]; if (!c && v === '못믿음' && (n.bond || 0) < 45 && (n.age || 20) >= 12) { s.cool[n.id] = 1; n.bond = (n.bond || 0) - 4; if ((s.tell || -99) < now(P) - 10) { s.tell = now(P); L._in.say(P, `${n.name} 요즘 내 앞에서 말끝을 흐린다. 내 솜씨 이야기를 내가 지어내 퍼뜨린 줄 아는 모양이다.`.replace(n.name, L._in.J(n.name, '이가')), 'bond', P.month); } return; }
  if (c === 1 && /봄|들음/.test(v)) { s.cool[n.id] = 2; n.bond = (n.bond || 0) + 6; if ((s.tell || -99) < now(P) - 4) { s.tell = now(P); L._in.say(P, `${L._in.J(n.name, '이가')} 나를 붙들고, 허풍인 줄 알았다며 미안하다고 했다. 이제는 남이 웃으면 제가 먼저 나선다고 한다.`, 'bond', P.month); } return; } } };
})(typeof window !== 'undefined' ? window : globalThis);
