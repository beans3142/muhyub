// 사건이 지나는 문(docs/rules/place.md W1·W4, 2026-12-25 사용자: 「나 화산파인데 외부 이벤트가 뜬다」).
// 전에는 장소를 사건 뽑기(tplOk)·제안·세상 일 세 군데에서만 보았다. 인연·동행·앙금·기연처럼 틀을 거치지 않고 바로 띄우는 자리는 그냥 지나갔다.
// 여기 한 곳에서 「지금 몸이 산문 안인가」와 「그 장면이 바깥에서 벌어지는가」를 맞대 본다. 장면 형식은 engine/events/act.js가 갈래를 고르기 전에, 엔진에 박힌 사건은 띄우기 전에 묻는다.
// 막힌 갈래만 빼고 같은 사건의 산문 안 갈래는 그대로 온다. 남는 갈래가 없으면 그 달은 조용히 넘어간다.
(function (G) {
  'use strict';
  const LIFE = G.LIFE; if (!LIFE) return;
  // 바깥에서 벌어지는 장면. '*'는 그 사건의 모든 갈래. 산문 안에서 벌어지는 갈래는 in에 적는다
  const OUT = LIFE.DOOR_OUT = {
    // 길 위의 동행
    px_comp: '*', px_compask: '*', trip_fork: '*', trip_broke: '*', trip_past: '*', trip_saved: '*', trip_name: '*', trip_flaw: '*', trip_epithet: '*', trip_stay: '*', trip_again: '*', trip_cave: '*', trip_duo: ['name'],
    road_pay: '*', road_ear: '*', group_meet: '*', run_hunt: '*', run_order: '*', run_wanted: '*',
    // 아는 사람을 바깥에서 마주치는 일
    come_friend: ['match'], bd_debt: ['horse', 'sale', 'fist'], bd_hurt: ['again'], bd_drink: ['scold'], old_face: '*', old_friend: '*', old_drink: ['tea', 'silk', 'boat'], home_again: '*', vow_home: ['shoe'], vow_covet: '*',
    love_shield: '*', love_road: '*', love_moon: ['lantern'], love_token: '*', love_night: ['rain'], love_near: ['lamp', 'offer'], love_tempt: ['old', 'rain'], love_bar: ['cough'], love_taken: ['shoe'], love_row: ['soup'],
    // 앙금과 갚음
    px_grudge: '*', w_repay: '*', w_guests: '*', w_herbs: '*', w_tab: '*', w_aging: '*', w_slander: ['one'], w_box: ['one'],
    // 어린 날·길·의뢰·협행·생업·기연(data/evl/child*.js). 골목과 길 위, 객잔과 관도에서 벌어지는 일
    kid_again: '*', st_betrayal: '*', qy_hermit: '*', qy_misread: '*', al_friend_base: '*', al_friend_dream: '*', k_stream: '*', c_herb_old: '*', c_hunter_beast: '*', c_geo_tomb: '*', cr_secret_recipe: '*', lk_a_y_banquet: '*', ag_ev_flame: '*', r_rumor: '*', rq_bounty: '*', rq_hit: '*', rq_guard_lord: '*', rq_find_person: '*', rq_escort: '*', rm_bandit_road: '*', rm_ferry: '*', rm_inn_brawl: '*', rm_masked: '*', rm_martial_hall: '*', rm_courier: '*', rm_old_beggar: '*', rm_gamble: '*', rm_lost_child: '*', rm_poisoned_well: '*', rm_strange_sword: '*', rm_temple_night: '*', rm_wanted: '*', rm_scholar_debate: '*', rm_refugees: '*', rm_beast_track: '*', xy_tyrant_son: '*', xy_abduction: '*', xy_debt: '*', xy_bully: '*', xy_corrupt: '*', xy_plague_help: '*', xy_flood: '*', w_duel_watch: '*', w_mediate: '*', w_league: '*', w_demon_chase: '*', st_pursuit: '*', hd_exposed: '*', lk_f_leer: '*', lk_f_abduct: '*', lk_m_widow: '*', lk_painter: '*', lk_looked_down: '*', st_revenge: ['ankle'], lk_jealous: ['well', 'powder', 'gifts'],
  };
  const away = P => !!(P.chain && !P.chain.paused) || (LIFE.srcOf ? LIFE.srcOf(P) : []).some(x => /^OUT\./.test(x)); // 명을 받아 나왔거나 나들이 중(v2/engine/activities/outing.js)
  // 산문 안에 묶여 있고, 명을 받아 나와 있지도 않은 몸
  LIFE.indoors = P => !!(P && LIFE.gateIn && LIFE.gateIn(P)) && !away(P);
  // 갈래 id(h)를 넘기면 그 갈래가, 안 넘기면 사건 전체가 지금 올 수 있는지
  LIFE.door = function (P, id, h) {
    const o = OUT[id]; if (!o || !LIFE.indoors(P)) return true;
    const ok = o !== '*' && !(h && o.includes(h));
    if (!ok) (P.cnt || (P.cnt = {})).doorShut = (P.cnt.doorShut || 0) + 1;
    return ok;
  };
})(typeof window !== 'undefined' ? window : globalThis);
