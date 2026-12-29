// 내 말(설계: docs/design/world/v4-map-walk.md 「말과 마차」). v4에서 산다. v2의 생은 말을 사지 않으므로 달라지지 않는다. 엔진의 난수를 쓰지 않는다
//  LIFE.STEED.offers(P) 이 고을 말 장수가 끌고 온 말들   buy(P, 말, 값)   sell(P)   worth(P)   turn(P) 지난 달을 셈한다   here(P) 지금 곁에 있는가
//  P.steed { n 이름, g 등급, c 털빛, f 흠, b 태어난 달, t 셈한 달, at 있는 고을, with 길에 함께 나섰는가, cart 수레가 있는가, y 산 달 }
(function (G) {
'use strict';
const LIFE = G.LIFE; if (!LIFE || !LIFE.WAYS) return;
const W = LIFE.STEED = {}, now = P => P.year * 12 + (P.month || 1), H = k => LIFE.LAND.hash(k), I = () => LIFE._in, J = (w, p) => I().J(w, p), say = (P, t, c) => I().say(P, t, c || 'act', P.month);
// 등급. c 값, v 빠르기, feed 한 달 먹이값, age 장에 나올 때의 나이
W.GRADE = [{ k: '늙은 말', c: 7, v: .86, feed: .05, age: 15 }, { k: '짐말', c: 14, v: .94, feed: .08, age: 7 }, { k: '길말', c: 30, v: 1.08, feed: .1, age: 5 }, { k: '준마', c: 95, v: 1.3, feed: .16, age: 4 }];
W.COAT = ['밤색', '검은', '흰', '잿빛', '누런'];
const NAME = ['밤톨', '먹구름', '돌이', '바둑이', '번개', '까치', '보리', '들국', '구름이', '쇠돌이', '느림보', '첫눈', '콩떡', '달음이', '막둥이', '검댕'];
W.sold = P => LIFE.WAYS.has(P.place, 'horse');
W.offers = P => { const s = `${P.seed}|말|${P.place}|${P.year}|${Math.floor(((P.month || 1) - 1) / 3)}`, big = LIFE.LAND.isTown(P.place) && ((G.PLACES2[P.place] || {}).v || 1) >= 3; return [0, 1, 2].map(i => { const r = H(s + i), g = i === 0 ? (r < .5 ? 0 : 1) : i === 1 ? (r < .4 ? 1 : 2) : big && r < .45 ? 3 : 2, D = W.GRADE[g], age = D.age + Math.floor(H(s + i + '나이') * 4); return { g, c: Math.floor(H(s + i + '털') * 5), f: Math.floor(H(s + i + '흠') * 3), b: now(P) - age * 12, price: Math.round(D.c * (.88 + H(s + i + '값') * .28)), k: s + i }; }).filter(h => !P.steed || P.steed.k !== h.k); };
W.age = (P, s = P.steed) => Math.floor((now(P) - s.b) / 12);
W.here = P => !!(P.steed && (P.road ? P.steed.with : P.steed.at === P.place));
W.word = s => `${W.COAT[s.c]} ${W.GRADE[s.g].k}`;
W.why = (P, c) => P.age < 13 ? '말을 사려면 열셋은 넘어야 한다' : P.steed ? '이미 내 말이 있다' : (P.wealth || 0) < c ? '돈이 모자라다' : '';
W.buy = (P, h, c) => { if (W.why(P, c)) return false; P.wealth -= c; const n = NAME[Math.floor(H(h.k + '이름') * NAME.length)]; P.steed = { n, k: h.k, g: h.g, c: h.c, f: h.f, b: h.b, t: now(P), y: now(P), at: P.place }; say(P, `${W.word(h)} 한 마리를 샀다. 이름은 ${J(n, '으로')} 지었다.`, 'ok'); return true; };
W.worth = P => { const s = P.steed; if (!s) return 0; const a = W.age(P); return Math.max(1, Math.round(W.GRADE[s.g].c * .6 * Math.max(.15, 1 - Math.max(0, a - 6) * .08))); };
W.sell = P => { const s = P.steed; if (!s || !W.here(P)) return 0; const c = W.worth(P); P.wealth = (P.wealth || 0) + c; P.steed = null; say(P, `${J(s.n, '을를')} 말 장수에게 넘겼다. 고삐를 건네자 ${J(s.n, '이가')} 나를 한 번 돌아보았다.`, 'act'); return c; };
W.CART = 9; W.cart = P => { const s = P.steed; if (!s || s.cart || !W.here(P) || s.g === 0 || (P.wealth || 0) < W.CART) return false; P.wealth -= W.CART; s.cart = 1; say(P, `${s.n}에게 메울 수레를 맞추었다. 이제 식구를 태우고도 길을 나설 수 있다.`, 'ok'); return true; };
// 지난 달만큼 셈한다. 먹이를 대지 못한 달이 이어지면 맡아 키우던 집에서 데려간다. 스물다섯이 넘으면 늙어 죽는다
W.turn = P => { const s = P.steed; if (!s) return ''; const n = now(P), mo = Math.min(60, n - s.t); if (P.road) { if ((P.road.by || []).some(m => m === 'horse' || m === 'cart' && s.cart) && (s.with || s.at === P.road.from)) s.with = 1; } else if (s.with) { s.with = 0; s.at = P.place; } if (mo <= 0) return ''; s.t = n;
  const fee = W.GRADE[s.g].feed * mo; if ((P.wealth || 0) >= fee) { P.wealth -= fee; s.thin = 0; } else if ((s.thin = (s.thin || 0) + mo) > 6) { say(P, `먹이값이 반년 넘게 밀렸다. 여물을 대 주던 사람이 ${J(s.n, '을를')} 끌고 갔다.`, 'ng'); P.steed = null; return '잃음'; }
  const a = W.age(P); if (a >= 22 && H(`${P.seed}|${s.y}|${P.year}|늙은말`) < (a - 20) * .12 && (P.month || 1) <= mo) { say(P, `${J(s.n, '이가')} 밤사이 죽었다. 아침에 가 보니 다리를 뻗고 누워 있었다. 뒷산에 구덩이를 깊이 팠다.`, 'ng'); P.steed = null; return '죽음'; }
  if (!P.traits.some(t => t.n === '말등이 편한 사람') && n - s.y >= 60 && I().gainTrait) I().gainTrait(P, '말등이 편한 사람', `${J(s.n, '과와')} 다섯 해를 다녔다.`); return ''; };
})(typeof window !== 'undefined' ? window : globalThis);
