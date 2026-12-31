// 미룬 대답(2026-12-31 사용자: 선택을 미룬다는 선택지도 필요하다). 한 생의 방향을 바꾸는 물음에만 둔다: 성인식의 진로, 문파와 세력의 영입, 자리, 혼담, 진산제자.
// 미루면 물은 사람이 몇 달 뒤 같은 일을 다시 물으러 온다. 두 번까지 기다리고, 그 뒤로는 그 사람이 제 갈 길을 간다. 미룬 동안은 하던 대로 산다.
// 적는 자리: engine/life.js의 각 물음이 LIFE.LATER.put을 부른다. 여는 자리: v4/scene.js가 달이 바뀔 때 LIFE.LATER.due를 본다. 다시 묻는 글은 LIFE.LATER.ask[k](P, d)이 쓴다
(function (G) {
'use strict';
const LIFE = G.LIFE, V4 = G.V4 = G.V4 || {}; if (!LIFE) return;
const L = LIFE.LATER = { ask: {}, T: '조금 더 생각해 보겠다고 한다', MAX: 2 };
const now = P => P.year * 12 + (P.month || 1);
// 아직 더 미룰 수 있는가. 처음 묻는 자리면 d가 없다
L.can = (P, d) => !!P.walks && !P.auto && ((d && d.n9) || 0) < L.MAX;
L.put = (P, k, d, months) => { P.later = (P.later || []).filter(x => x.k !== k); P.later.push({ k, at: now(P) + months, d: Object.assign({}, d, { n9: ((d && d.n9) || 0) + 1 }) }); };
// 「한다 · 사양한다 · 미룬다」에 먼저 묻는 길을 더해 넷으로 세운다. 물으면 대답을 듣고 앞의 둘 가운데서 고른다. 미룰 수 없는 자리는 처음부터 둘이다
L.more = function* (P, q, label, tell) { if (!P.walks || P.auto || q.options.length !== 3) return yield q; const a = yield Object.assign({}, q, { options: q.options.concat([[label, '', 'fore']]) }); if (a !== 3) return a; return yield Object.assign({}, q, { text: tell, options: q.options.slice(0, 2), keepTalk: true, noVar: true, _menu: 1 }); };
// 갇혔거나 길 위이거나 크게 다친 동안에는 물으러 오지 않는다
L.due = P => { if (!P.later || !P.later.length || P.auto || P.jail || P.captivity || P.closed || P.road || P.chain || (P.hurt || 0) >= 3) return null; return P.later.find(x => x.at <= now(P) && L.ask[x.k]) || null; };
L.run = function* (P, x) { P.later = P.later.filter(y => y !== x); yield* L.ask[x.k](P, x.d); };
// ---------- 앞질러 가는 때말 ----------
// 한 장면의 결과가 「그해 가을에 더덕을 들고 갔다」까지 말하고 나면 오월의 지도로 돌아왔다. v4는 달마다 이어 살므로 아직 오지 않은 철의 이야기는 이렇게 다룬다(2026-12-31 손 플레이)
//   철을 타는 뒷말(눈, 거두기, 장마)  지금은 앞부분만 읽히고, 뒷말은 그 철이 오면 들린다(P.tails, SC.month가 L.tell을 부른다)
//   그 밖의 뒷말                    「얼마 뒤」로 읽힌다
// 앞말 없이는 누구 이야기인지 모를 뒷말(「그는…」)은 떼지 않고 그대로 둔다
const SEA = { 봄: 3, 여름: 6, 가을: 9, 겨울: 12 }, SKIP = /^(world|intro|rumor|opts|pick|qtext|recall)$/;
const TIDE = /눈[이을발보길]|눈 (속|위|덮)|첫눈|추[위웠운]|얼[었어음은]|서리|거[두둔]|수확|추수|햇[곡쌀]|김장|단풍|낙엽|매미|더[위웠]|장마|꽃|모내기|못자리|보릿고개|농사|흉년|풍년|제비|화로|가뭄|밭|논|과일|감이|밤이 익/;
const AHEAD = /(^|[.!?…"”] )(그해|이듬해|다음 해) ?(봄|여름|가을|겨울)?(에는|에|이 되자|이 오자|이 되어서야|)(,)? (?=[^ ])/;
const season = m => m <= 2 || m === 12 ? 12 : m <= 5 ? 3 : m <= 8 ? 6 : 9;
L.time = function (P, t, cls, m) {
  if (SKIP.test(cls || '') || P.auto || L._tell || typeof t !== 'string') return t; const mo = m || P.month || 1, x = AHEAD.exec(t); if (!x) return t;
  const next = x[2] !== '그해', s = x[3] ? SEA[x[3]] : 0; if (!next && (!s || season(mo) === s || mo >= s)) return t; // 이미 왔거나 지금인 철
  const at = x.index + x[1].length, head = t.slice(0, at).trim(), tail = t.slice(at), body = tail.slice(x[0].length - x[1].length), first = body.split(/(?<=[.!?…]) /).slice(0, 2).join(' ');
  if (s && TIDE.test(first)) { if (!head || /^(그는|그가|그의|그를|그녀|그 |이 )|(^| )(그는|그가|그녀)/.test(first) || (tail.match(/"/g) || []).length % 2) return t;
    (P.tails = P.tails || []).push({ at: (P.year + (next ? 1 : 0)) * 12 + s, t: tail.replace(/^(이듬해|다음 해) ?/, ''), cls: cls || '' }); return head; }
  return `${head}${head ? ' ' : ''}얼마 뒤 ${body}`;
};
L.tell = P => { if (!P.tails || !P.tails.length || P.jail || P.captivity) return; const n = now(P), l = P.tails.filter(x => x.at <= n); if (!l.length) return; P.tails = P.tails.filter(x => x.at > n); L._tell = 1; try { for (const x of l) if (n - x.at < 6) LIFE._in.say(P, x.t, x.cls, P.month); } finally { L._tell = 0; } };
Object.assign(L.ask, LIFE._late);
V4.later = L;
})(typeof window !== 'undefined' ? window : globalThis);
