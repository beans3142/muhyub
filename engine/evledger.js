// 사건 정리 대장(2026-12-24 사용자: 기존 사건을 모두 손본다. 비슷한 것은 합치고 까닭 없는 것은 뺀다).
// data/evl/<묶음>.js가 사건 틀마다 어떻게 했는지 적는다. 쓰는 법은 docs/ev-ledger/README.md
//   '새로'  G.ACTS[id]에 새 장면을 썼다
//   '합침'  다른 사건의 장면으로 간다. 뜨는 조건은 제 것을 그대로 쓰고, 횟수와 간격은 합친 쪽을 함께 센다
//   '뺌'    더는 뜨지 않는다. 까닭을 적는다
//   '둠'    읽어 보고 그대로 둔다. 까닭을 적는다
(function (G) {
'use strict';
const L = G.EV_LEDGER = G.EV_LEDGER || {}, S = G.LIFE.EVL = {};
S.of = id => L[id] || null;
S.cut = id => !!(L[id] && L[id][0] === '뺌');
S.key = id => { let k = id, n = 0; while (L[k] && L[k][0] === '합침' && n++ < 4) k = L[k][1]; return k; };
// 합친 사건을 부르면 합친 쪽의 장면으로 간다. 원래 틀은 t.from에 남아 장면이 자리와 까닭을 읽는다
S.to = t => { const k = t && t.id ? S.key(t.id) : null; if (!k || k === t.id) return t; const o = (G.LIFE.TPL || []).find(x => x.id === k) || {}; return Object.assign({}, t, { id: k, n: o.n || t.n, from: t }); };
// 성격에 따른 말. 사람의 temper(「짓궂다」, 「말이 적고 손이 빠르다」 따위)를 여섯 결로 모은다. 정해지지 않은 사람은 이름으로 늘 같은 결을 준다.
// 쓰는 법: LIFE.EVL.say(b, { 밝음: '…', 무뚝뚝: '…', 기본: '…' })  적지 않은 결은 기본으로 간다.
const TONES = [['거침', /불같|거칠|당차|당돌|대담|고집|겁이 없|야심|의협/], ['무뚝뚝', /무뚝뚝|말이 적|말수가 적|말이 없|우직/], ['차가움', /차갑|차가|냉정|계산|의심|속을 보이지|음울|엄하/], ['여림', /수줍|다정|정이 많|속이 깊|신앙|조심|여리/], ['욕심', /욕심|허영|셈/], ['밝음', /쾌활|유쾌|밝|웃|짓궂|경박|장난|노래|먹성|나선/]];
LIFE.EVL.tone = n => { const t = String(n && (n.persona || n.temper) || ''), hit = TONES.map(([k, re]) => [k, t.search(re)]).filter(x => x[1] >= 0).sort((a, b) => a[1] - b[1])[0]; if (hit) return hit[0]; let h = 0; for (const ch of String(n && n.name || '')) h = (h * 31 + ch.codePointAt(0)) >>> 0; return TONES[h % TONES.length][0]; };
LIFE.EVL.say = (n, o) => { const v = o[LIFE.EVL.tone(n)]; return v == null ? o['기본'] : v; };
})(typeof window !== 'undefined' ? window : globalThis);
