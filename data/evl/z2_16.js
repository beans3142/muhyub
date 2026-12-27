// 사건 단위 개편 둘째 묶음 16: 합침 · 백업 · 등장 조건. 되살리려면 그 줄만 지운다
(function (G) {
'use strict';
const L = G.EV_LEDGER, W = G.WHEN_EVENTS, A = G.ACTS, hap = (id, h) => { const l = A[id] && (A[id].happen || A[id]); return Array.isArray(l) ? l.find(x => x.id === h) : null; };
// 갈래를 접는다(글과 코드는 옛 파일에 그대로 있다). 남은 갈래가 받지 못하던 처지는 take로 넘겨받는다
const off = (id, l) => { for (const h of l.split(' ')) { const x = hap(id, h); if (x) x.w = () => 0; } }, take = (id, h, w) => { const x = hap(id, h); if (x) x.w = w; };
// 각방은 한 장면으로 모았다. 벽 두드리는 사람(knock)만 따로 남는다
off('vow_cold', 'door line2');

// 대제자: 한 사건에 한 장면씩. 나머지 갈래는 비슷한 부탁이라 접는다
off('dae_fault', 'book hurt'); off('dae_teach', 'step'); off('dae_ask', 'boys guest'); off('dae_lose', 'table');
// 옛 동무: 흙구슬 빚(debt)만 남긴다
off('old_friend', 'name');
// 쫓기는 몸: 추살령은 객잔·관문·떡집, 추격은 골목·객잔·밤길로 넉넉하다. 수배는 코 그림 하나로 모으고 해마다 다시 올 수 있게 둔다
off('run_hunt', 'boat'); off('run_order', 'ferry'); off('run_wanted', 'land kid');
Object.assign(W, { 'run_wanted/nose': '결:칼 고을', 'dae_ask/land': '결:소속 안 산문' });

// 동료의 일: 길에서 만난 어려운 일은 아이 하나, 쫓아온 사람은 빚쟁이 하나, 쓰러진 날은 하나로 모은다
off('trip_fork', 'rope cart'); off('trip_past', 'school fire'); off('trip_saved', 'dart lost');
Object.assign(W, { 'trip_fork/child': '결:벗 길', 'trip_flaw/wine': '결:벗 주루', 'trip_name/mine': '주루', 'trip_stay/room': '결:벗 길', 'road_pay/door': '결:고을 주루' });

// 혼인 허락: 둘째 해는 논 하나, 셋째와 넷째 해는 걸상 하나, 다섯째 해는 열린 문
off('love_bar', 'roof'); take('love_bar', 'field', c => !c.a.mine && c.a.no === 2 ? 1 : 0);
Object.assign(W, { 'love_bar/field': '결:연분 밖', 'love_bar/hall': '결:연분 집' });
off('love_found', 'sleeve'); off('love_row', 'quiet');
// 밤의 만남·장터 길·떠나는 새벽: 자리마다 둘씩만 남긴다. 수염·흉내·맷돌은 장난기 있는 사람에게만 뜬다(옛 무게 그대로)
off('love_moon', 'loud stool wish'); off('love_road', 'bill count'); off('love_token', 'horse route');

// 주는 자리: 무엇을 주든 한 장면이 맡는다(글 안에서 물건마다 갈린다). 대표 영단만 따로 둔다
off('gv_give', 'arm art land pill'); take('gv_give', 'money', c => c.a.q.top ? 0 : 1);
// 못 받은 약: 따지러 온 하나로 모은다. 후계: 둘일 때(자식이 끼어도) 하나, 혼자일 때 하나. 뽑히지 못한 사람: 짐을 싼 사람과 겨루자는 사람
off('mt_miss', 'night'); take('mt_miss', 'ask', () => 1);
off('mt_heir', 'blood'); take('mt_heir', 'two', c => c.cast.b ? 1 : 0);
off('mt_left', 'side'); take('mt_left', 'duel', c => ['여림', '무뚝뚝', '차가움'].includes(c.tone) || c.tone === '욕심' && ['shaolin', 'emei', 'wudang'].includes((c.P.member || {}).fid) && !c.P.force ? 0 : 1);
Object.assign(W, { 'mt_heir/two': '결:소속', 'mt_heir/only': '결:소속', 'mt_next/hard': '결:소속 안', 'mt_next/soft': '결:소속 안', 'mt_back/thief': '결:배움 안' });

})(typeof window !== 'undefined' ? window : globalThis);
