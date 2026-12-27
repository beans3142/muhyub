// 사건 단위 개편 둘째 묶음 11: 합침 · 백업 · 등장 조건. 되살리려면 그 줄만 지운다
(function (G) {
'use strict';
const L = G.EV_LEDGER, W = G.WHEN_EVENTS, A = G.ACTS, hap = (id, h) => { const l = A[id] && (A[id].happen || A[id]); return Array.isArray(l) ? l.find(x => x.id === h) : null; };
const off = (id, h) => { const x = hap(id, h); if (x) { x.w = () => 0; x.off = 1; } }, from = (id, h, ids) => { const x = hap(id, h); if (x) x.w = c => ids.includes(c.f) ? 1 : 0; };
// 합침: 같은 이야기의 갈래를 끄고, 그 틀로 온 사건은 새로 쓴 갈래가 받는다
off('ag_ev_dotage', 'twice');                                                                  // market과 같은 이야기(노망기에 사람을 알아보지 못함)
off('lk_f_abduct', 'vessel'); from('lk_f_abduct', 'sack', ['lk_f_abduct', 'lk_a_y_cult']);     // 얼굴 때문에 붙잡혀 감
off('rm_martial_hall', 'post'); from('rm_martial_hall', 'shoes', ['rm_martial_hall', 'w_sect_exam']);
off('xy_abduction', 'shoe');                                                                   // willing 하나로
off('xy_plague_help', 'door'); from('xy_plague_help', 'well', ['xy_plague_help', 'c_doctor_plague']);
// 백업: 글과 코드는 그대로 있다
off('ag_enemy_son', 'fan'); L.lk_a_o_grudge = ['뺌', '백업: 원수의 자식 이야기는 ag_enemy_son/gait 하나로 한다. 사람을 죽인 적이 없어도 뜨던 틀이다'];
off('lk_f_suitors', 'broken'); L.lk_a_y_broken = ['뺌', '백업: 모르는 집의 혼사가 내 얼굴 때문에 깨졌다는 우연이라 고를 까닭이 없다'];
off('lk_f_suitors', 'flower'); L.lk_a_o_flatter = ['뺌', '백업: 늙은 뒤의 연분 이야기가 여럿이고 돈을 노린 거짓 연정이라 빼도 비지 않는다'];
// 나이: 혼담과 혼사가 걸린 틀은 어른이 된 뒤에만 뜬다
for (const id of ['lk_f_suitors', 'lk_f_concubine', 'lk_m_bossam']) { const t = (G.CLICHEBOOK || []).find(x => x.id === id); if (t && t.need && Array.isArray(t.need.age)) t.need = Object.assign({}, t.need, { age: [Math.max(18, t.need.age[0]), t.need.age[1]] }); }
// 등장 조건: 새로 쓴 글의 자리에 맞춘다
Object.assign(W, {
  'rm_wanted': '밖 악명', 'lk_b_a_framed/chin': '밖',
  'rm_inn_brawl': '밖', 'rm_lost_child': '밖', 'rm_old_beggar': '밖', 'rm_poisoned_well': '결:고을 밖', 'w_duel_watch': '밖', 'lk_painter': '밖',
  'lk_a_a_deal': '결:장사', 'lk_a_a_deal/hill': '밖', 'lk_a_a_deal/bell': '밖', 'lk_a_a_doctor': '결:부탁', 'lk_a_a_doctor/pulse': '밖', 'lk_a_a_doctor/pin': '결:소속 안',
  'lk_a_y_banquet': '결:고을 밖', 'lk_b_y_doctor': '결:부탁',
  'fr_spar': '결:소속 산문 안',
  'lk_a_y_banquet/flag': '결:소속', 'rm_bandit_road/log': '밖', // 산은 사건 줄에 있다. 표국이 있는 고을이어야 한다는 조건은 뺐다
});
})(typeof window !== 'undefined' ? window : globalThis);
