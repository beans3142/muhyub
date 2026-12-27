// 사건 단위 개편 둘째 묶음 15: 합침 · 백업 · 등장 조건. 되살리려면 그 줄만 지운다
(function (G) {
'use strict';
const L = G.EV_LEDGER, W = G.WHEN_EVENTS, A = G.ACTS, hap = (id, h) => { const l = A[id] && (A[id].happen || A[id]); return Array.isArray(l) ? l.find(x => x.id === h) : null; };
// ── 합침: 같은 사건 안의 비슷한 갈래를 재워 한 갈래로 모은다. 남긴 갈래는 두 갈래가 오던 때에 모두 온다 ──
const join = (id, keep, gone, w) => { const k = hap(id, keep); if (!k) return; for (const g of gone) { const x = hap(id, g); if (x) x.w = () => 0; } if (w) k.w = w; };
join('x_dm_rival_faction', 'list', ['two', 'cloth'], () => 10); // 교주의 뒤를 두고 두 편이 갈라진 이야기 셋. 까맣게 변한 은잔 하나로 두 편, 시종, 교주를 모두 만난다
join('x_gb_knot', 'knot', ['staff'], c => c.is('x_gb_knot', 'ob_beggar_knot', 'x_gb_dog_staff', 'ob_beggar_chief_choice') ? 10 : 0); // 매듭을 올리는 날 장로가 묻는 이야기 둘
join('hr_demon_trial', 'one', ['name'], () => 10); // 하나만 살아 나오는 시험의 전날 밤과 그날
join('ob_demon_pit', 'room', ['bet'], () => 10); // 봐주자는 상대와 투기장에서 만나는 이야기 둘. 이름을 지우는 밤(sand)은 따로 남는다
join('ob_assassin_target_good', 'judge', ['kids'], () => 10); // 죽이기 싫은 표적 둘. 아이 딸린 표적은 ob_assassin_first_job이 이미 말한다
join('cw_rival_escort', 'twice', ['flag'], () => 10); // 다른 표국과 길에서 부딪치는 이야기 둘
// ── 등장 조건: 표(src/data/events/when_events.js)에 줄이 없던 사건과, 새로 쓴 글과 자리가 달라진 사건 ──
const put = o => { for (const k in o) W[k] = W[k] ? W[k] + ' ' + o[k] : o[k]; };
put({
  bl_reforge: '밖', fb_escort_quote: '결:장사 안', fl_own_path: '결:벗 밖 무공',
  hr_elixir: '결:집안 안', hr_pressure: '결:배움 안', hr_rival_kin: '결:집안 안',
  k_go_return: '결:먼벗 밖',
  nw_expelled: '결:소문 밖', nw_info: '결:소문 밖', nw_masked: '결:소문 밖', nw_poison1: '결:소문 밖', nw_sword1: '결:소문 밖',
  ob_assassin_first_job: '결:소속 밖', ob_assassin_target_good: '결:소속 밖 나섬', ob_bandit_chief_fight: '결:소속 산',
  ob_demon_converts: '결:소속 밖', ob_demon_pit: '결:소속 안', ob_escort_client_lies: '결:소속 밖 나섬', ob_escort_night_camp: '결:소속 밖 산 나섬', ob_escort_veteran_retire: '결:소속 밖 나섬',
  ob_guard_superior_order: '결:소속 관아', ob_info_errand: '결:소속 밖', ob_info_two_buyers: '결:소속 밖', ob_league_patrol: '결:소속 밖 나섬',
  ob_shadow_betrayal_test: '결:소속', ob_shadow_cell_leader: '결:소속 밖', ob_shadow_scripture: '결:소속 집',
  sb_bully: '결:배움 안',
});
// 표사의 길일: 「길」은 유람하는 몸만 가리켜서, 표국 일을 하는 표사에게는 오지 않았다. 제 발로 나가 하는 일로 고친다
W.ob_escort_client_daughter = '밖 나섬'; W.ob_escort_famine_grain = '밖 나섬'; W.ob_escort_greenwood_greet = '밖 산 나섬'; W.ob_escort_stolen_cargo = '밖 나섬';
})(typeof window !== 'undefined' ? window : globalThis);
