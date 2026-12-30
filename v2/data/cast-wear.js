// 주연의 옷(2026-12-27 사용자 채택 초상). 나이로 고른 바탕 그림 위에, 그 장면에 맞는 옷이 있으면 갈아입힌다.
// 장면은 대본 id(v2/data/leadev/*.js)로 정확히 적는다. 글의 낱말로 짐작하지 않는다. 고르는 곳은 v2/cast-visuals.js, 검사는 tools/checks/check_cast_wear.cjs.
(function (G) {
'use strict';
const set = s => new Set(s.split(' '));
const has = (n, l) => (n && n.rels || []).some(r => l.includes(r));
const mate = n => has(n, ['정인', '혼약', '배우자']);
// 장면 id → 옷. 적지 않은 장면은 아래의 형편(전쟁, 자리, 사이)을 본다
const EV = {
  위소청: { farm: set('village breath'), wed: set('wedday'), tianshan: set('tianshan'), war: set('extra talk_front war1 enemy') },
  pr_dang_somi: {
    plum: set('night meet well spared wine talk_wall spar_young come_idle_young'), green: set('green branch'), war: set('finger'), wed: set('wedday'),
    teal: set('dockwalk talk_step talk_spouse'), silk: set('feast vow head'), red: set('drink_hot drinker spar_bet spar_crowd'),
    ochre: set('taken sign rain yeot talk_shoes come_worry_home'), outing: set('nosmell come_idle ask_find come_favor'),
  },
  당설: {
    war: set('umul yaseup chimsang galdae galdae_ransom'), league: set('uiyak'), silk: set('nadeul drink_1 wine_t'),
    clinic: set('yeol hurt uiyak_t talk_taste talk_window learn_breath learn_poison ask_med confide_hurt come_sick2 come_idle_food credit_t'),
  },
};
// 맹주로 있는 동안에도 집이나 사사로운 자리에서는 맹주복을 입지 않는다
const HOME = set('talk_spouse home_roof home_absent spar_love drink_one drunk confide_slow confide_kill come_sick come_sick2 come_idle come_guard come_guard_ask sprout crush entrust master');
const W = 'V2_wisocheong', S = 'V2_dangsomi', D = 'V2_dangseol';
const PICK = {
  // 2026-12-31 승인된 새 그림이 평소 모습이다. 번개를 두른 그림은 싸움과 전장에서만
  남궁현(x) { return x.stage === 2 && !x.war && !x.lethal ? 'V2_namgunghyeon_daily' : null; },
  pr_namgung_rin(x) { return x.stage === 2 && (x.war || x.lethal) ? 'V2_namgungrin_war' : null; },
  // 1511년 내문에 들어 빙백신공을 배우고부터 머리가 하얗게 센다(v2/data/leads.js). 그 전에는 검은 머리
  pr_seol_harin(x) { return x.stage === 1 && x.year >= 1511 ? 'V2_seolharin_s1_white' : null; },
  위소청(x) {
    const { age, stage, w } = x;
    if (w === 'wed' && age >= 18 && age < 48) return stage <= 1 ? W + '_wed1' : W + '_wed';
    if (stage === 0) return w === 'farm' || age < 10 ? W + '_farm' : null;
    if (w === 'tianshan' && age < 38) return W + '_tianshan';
    if (stage <= 2 && (w === 'war' || x.war || x.lethal)) return x.year === x.fired('tianshan_raid') && stage === 2 ? W + '_tianshan' : stage === 1 ? W + '_s1' : W;
    if (x.fired('league_15') != null && x.fired('league_16') == null && !x.turned && age >= 40 && age < 59 && !HOME.has(x.ev)) return age < 50 ? W + '_league' : W + '_league2';
    return stage === 1 ? W + '_s1_daily' : stage === 2 ? W + '_daily' : null;
  },
  pr_dang_somi(x) {
    const { age, stage, w } = x;
    if (w === 'wed' && age >= 18 && age < 48) return S + '_wed';
    if (stage < 1 || stage > 2) return null;
    if (w === 'plum') return age >= 16 ? S + '_plum' : null;
    if (w === 'war' || !w && x.war || x.lethal) return age >= 18 ? S + '_war' : null;
    if (stage === 1) return null;
    if (w) return w === 'green' ? null : S + '_' + w;
    if (x.scene) return x.same ? null : S + '_navy'; // 무창 약방을 연 뒤로는 녹의를 입지 않는다(docs/leads/dangsomi.md). 당가에 남은 생에서는 녹의
    if (mate(x.n) || (x.n && x.n.bond || 0) >= 60) return S + '_teal';
    return x.out ? S + '_outing' : S + '_navy';
  },
  당설(x) {
    const { age, w } = x;
    if ((w === 'war' || !w && x.war || x.lethal) && age >= 15 && age < 59) return D + '_war';
    if (age < 18 || age >= 38) return null;
    if (w) return w === 'war' ? null : D + '_' + w;
    return x.out ? D + '_silk' : null;
  },
};
// q: 지금 화면의 장면. 주연 대본의 조각({ id, ev }), 대화창 질문({ _evId, _ev }), 싸움({ lethal }), 바깥나들이({ out }) 가운데 하나. 없으면 인연 목록 같은 평소 자리
G.V2_CAST_WEAR = {
  EV, HOME,
  pick(id, n, P, age, stage, q) {
    const f = PICK[id]; if (!f) return null;
    const X = P.world && P.world.v2 || {}, who = q && (q._evId || q.id), ev = q && who === id ? q._ev || q.ev || null : null;
    const b = n && n.rels ? n : (P.bonds || []).find(z => z.v2id === id) || n, T = EV[id];
    return f({ age, stage, ev, w: ev && T && Object.keys(T).find(k => T[k].has(ev)) || null, year: P.year, n: b, scene: !!ev, out: !!(q && q.out), lethal: !!(q && q.lethal),
      war: !!(q && P.chain && P.chain.id === 'war'), fired: k => X.firedSet && X.firedSet[k] != null ? X.firedSet[k] : null,
      turned: !!(X.people && X.people[id] && X.people[id].turned), same: !!(P.member && P.member.fid === 'tang') });
  }
};
})(typeof window !== 'undefined' ? window : globalThis);
