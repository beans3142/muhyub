// 사건 단위 개편 둘째 묶음 01: 합침 · 백업 · 등장 조건. 되살리려면 그 줄만 지운다
(function (G) {
'use strict';
const L = G.EV_LEDGER, W = G.WHEN_EVENTS, A = G.ACTS, hap = (id, h) => { const l = A[id] && (A[id].happen || A[id]); return Array.isArray(l) ? l.find(x => x.id === h) : null; };
// ---------- 합침 ----------
// 같은 사건 안의 닮은 갈래를 하나로 모은다. 끈 갈래로 오던 부름은 남긴 갈래가 받는다. 끈 갈래의 글은 src/data/scenes/evl/sapa.js에 그대로 있다
const join = (id, keep, off, w) => { const k = hap(id, keep); if (!k) return; if (w) k.w = w; for (const h of off) { const o = hap(id, h); if (o) o.w = () => 0; } };
join('sx_sold_daughter', 'tally', ['brother']);                              // 빚에 딸이 팔린 집을 돕느냐가 같다
join('sx_mihon', 'cook', ['cart']);                                          // 객잔 음식에 약을 탄 이야기가 둘이었다
join('sx_mihon', 'barefoot', ['full'], c => c.from === 'mc_incense' || c.from === 'mc_suggestion' ? 1 : 0); // 홀려서 줄을 서는 이야기가 둘이었다
join('sx_haomun_info', 'price', ['girl'], () => 1);                          // 원수의 소식을 사느냐가 같다
join('sx_jiangshi', 'widow', ['bell'], () => 1);                             // 시체를 걷게 하는 도사의 속임수가 같다
join('sp_turf', 'stake', ['pier'], () => 1);                                 // 나루를 두고 옆 패와 다투는 것이 같다
join('sp_tribute_short', 'brush', ['body', 'dot'], () => 1);                 // 상납이 모자란 날. 매로 때우는 길과 밀린 집을 도는 길을 brush에 넣었다
join('wb_empty_market', 'three', ['twice'], c => c.from === 'wb_turf' || c.from === 'wb_double_dip' ? 1 : 0); // 두 패가 한 장터를 두고 다투는 것이 같다
join('bt_proud_challenge', 'post', ['laugh'], () => 1);                      // 거만한 탓에 사람들 앞에서 망신을 당하는 것이 같다
join('bt_loyal_choice', 'gate', ['bro'], () => 1);                           // 의리 때문에 손해를 무릅쓰느냐가 같다
// ---------- 등장 조건 ----------
// 남의 밑에 있는 사파 사람
W.sp_you_are_front = '결:소속'; W['sp_you_are_front/bush'] = '밖 나섬'; W['sp_you_are_front/rope'] = '안'; W['sp_you_are_front/first'] = '안';
W.sp_patron_offer = '결:소속 안'; W.sp_tribute_up = '결:소속 안'; W.sp_sell_boss = '결:소속 밖'; W.sp_flee_chance = '결:소속 안';
W.sp_deserter = '결:소속 밖'; W.sp_turf = '결:소속 밖 물'; W.sp_turf_i = '결:소속 밖 도박장'; W.sp_union_council = '결:소속';
W.sp_info_double = '결:소속 밖'; W.sp_info_burned = '결:소속 밖 나섬'; W.sp_hostage = '결:소속 안';
W.sd_stolen_merit = '결:소속 안'; W.sd_child_runners = '결:소속 안'; W.sd_traitor_kin = '결:소속 밖 나섬';
W.bg_round = '결:소속 밖'; W.bg_young_master = '결:소속 밖'; W.bg_challenge = '결:소속 안 무공'; W.bg_leave_river = '결:소속 밖 물'; W.bg_gunso_late = '결:소속';
W.b3_robin = '결:소속 밖 나섬'; W['b3_robin/flood'] = '물 나섬';
// 마교 · 살막 · 비밀 조직 · 개방 · 표국 · 관아
W.md_entry_test = '결:소속 안'; W.ob_demon_poison_trial = '결:소속 안'; W.ob_demon_heresy_book = '결:소속 안'; W.ob_demon_captive_hero = '결:소속 안';
W.ob_assassin_training_dark = '결:배움 안'; W.ob_assassin_retire_wish = '결:마디 안';
W.ob_shadow_recruit = '결:소속'; W['ob_shadow_recruit/cup'] = '밖'; W['ob_shadow_recruit/oath'] = '안';
W.ob_shadow_fund = '결:소속 밖'; W.ob_shadow_double_agent = '결:소속'; W.ob_shadow_raid_temple = '결:급보 나섬';
W['ob_shadow_raid_temple/cake'] = '결:소속 밖'; // 떡을 나르는 일은 명을 받은 심부름이다. 장사 다니는 몸이 아니어도 온다
W.ob_beggar_sign_language = '결:배움 밖'; W.ob_beggar_elder_scold = '결:소속 밖';
W.ob_escort_pack_mule = '결:소속 밖'; W.ob_escort_route_choice = '결:소속 밖 나섬'; W['ob_escort_route_choice/bridge'] = '물';
W.ob_escort_fake_cargo = '결:소속 밖'; // 표국 일로 길에 나선 때다. 「길」은 유람과 장사하는 몸만 받아 표사가 못 만났다
W.ob_escort_escort_widow = '결:소속'; W.ob_escort_chief_offer = '결:소속 안'; W.ob_guard_court_trial = '결:소속 관아'; W.ob_guard_murim_informer = '결:소속 밖';
W.hz_initiation = '결:소속 안';
// 내 세력을 세운 사람. 「안」은 남의 문하에 든 몸만 받으니 쓰지 않는다
W.wb_tablet_feud = '결:칼'; W.wb_empty_market = '결:세력'; W['wb_empty_market/twice'] = '물';
W.wb_nemesis_war = '결:세력'; W.wb_raid_back = '결:칼 나섬'; W.wb_patron_village = '결:소속'; W.wb_yamen_cut = '결:장사'; W.wb_old_sect = '결:칼';
W.wb_crusade = '결:급보 산'; // 옛 값 「안 산」은 문주에게 오지 못했다
W.wb_caravan_back = '결:칼'; // 옛 값 「사파」는 교단 문주를 빠뜨렸다
W.wb_gather = '결:마디 밖 떠돎';
// 군졸과 군졸 집 아이
W.du_k_horse = '결:장사'; W.du_k_muster = '결:집안'; W.du_k_spear = '결:집안 집';
W.du_watch = '결:장사'; W.du_grain = '결:장사 나섬'; W.du_relay = '결:장사 나섬'; W.du_deserter = '결:장사 밖'; W.du_sect = '결:장사 나섬'; W.du_war = '결:세상 나섬'; W.du_old = '결:벗';
// 강호와 성정과 나이
W.mc_friend = '결:벗 밖'; W.sx_union_toll = '결:세력 밖'; W.sx_recruit = '결:세력 밖';
W.fc_credit = '결:배움'; W.fc_skim = '결:부탁'; W.fc_frame = '결:소속 문파'; W['fc_smuggle/purse'] = '결:장사';
W.bt_grudge_cost = '결:칼 밖 나섬'; W.bt_cold_shun = '결:소속'; W.bt_loyal_choice = '결:벗 안';
W.L3_thirty = '결:마디 밖'; W.x3_earthquake = '결:급보';
})(typeof window !== 'undefined' ? window : globalThis);
