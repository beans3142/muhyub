// 시안의 상황 장면(cast.js)을 판정기(src/engine/bout.js) 명세로 바꾼다. 시안 1·2가 같이 쓴다
(() => {
// 상황 장면을 판정기 명세로: 대표·무리·합류 일정. 승산은 상황마다 다르다
const SC_P = { duel: .5, strong: .18, horde: .72, melee: .5, join: .55, chase: .42, war: .5 };
window.BOUT_CAST = function (C, key) {
  const toF = m => ({ weapon: '검', id: m.id, n: m.n, img: m.img, src: m.img, rk: m.rk, realm: /화경/.test(m.rk || '') ? 6 : /절정/.test(m.rk || '') ? 4 : /이류/.test(m.rk || '') ? 2 : /삼류/.test(m.rk || '') ? 1 : 3, stage: /극/.test(m.rk || '') ? 2 : /초입/.test(m.rk || '') ? 0 : 1, sty: ['쾌', '강', '유', '변'][m.id.charCodeAt(m.id.length - 1) % 4], mob: m.mob ? 5 : 0, count: m.mob ? 5 : undefined, mobImgs: m.mob });
  const me = C.ally.find(m => m.id === 'me');
  const spec = {items:{금창약:1,진천뢰:1}, p: SC_P[key] ?? .5, me: Object.assign(toF(me), { sty: '쾌', forms: [
    { weapon: '검', n: '매화직도', my: '快', sty: '쾌', pow: .5 }, { weapon: '검', n: '매화관일', my: '柔', sty: '유', pow: .46 }, { weapon: '검', n: '매화분광', my: '幻', sty: '변', pow: .56 }, { weapon: '검', n: '매화횡소', area:true, my: '快', sty: '쾌', pow: .5 }, { weapon: '검', n: '매화단천', my: '幻', sty: '변', pow: .62, t: '살' }] }),
    allies: C.ally.filter(m => m.id !== 'me').map(toF), foes: C.foe.map(toF), canFlee: key === 'chase', spar: key === 'duel', seed: Date.now() % 1e6, place: C.place };
  const joins = []; let at = 2;
  C.beats.forEach(b => { if (b.k === 'join' || b.k === 'cut') { joins.push({ at, side: b.k === 'join' ? 'ally' : 'foe', m: Object.assign(toF(b.ally || b.foe), { mob: (b.ally || b.foe).mob }), s: b.s }); at += 2; } });
  return { spec, joins };
};
})();
