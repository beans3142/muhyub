// 일상 대화(data/say/chat_*.js, engine/relationships/npcchat.js)에 할 말의 후보를 더한다. 화면에는 그 가운데 셋까지와 「그만 이야기한다」가 선다(v4/four.js chatted, 2027-01-01 사용자). 글은 v4/more/chat.js
// v4만 읽는다. v2의 대화는 그대로다
//   === 이름          그 편의 첫 물음에 더한다. === 이름/2 는 그 편에서 둘째로 나오는 물음
//   * 새 길           아래 줄이 결과다. 「그:」와 「나:」의 말은 해체로 적는다(사부에게 하는 말만 하십시오체). 서로의 말씨로 저절로 바뀐다
// 말씨로 못 바꾸는 길은 그 길만 빠지고 대화는 그대로 열린다
(function (G) {
'use strict';
const L = G.LIFE, CH = L && L.CHAT; if (!CH) return;
const T = CH.MORE = {}, JO = { 이: '이가', 은: '은는', 을: '을를', 과: '과와' }, jo = s => s.replace(/(\{[a-z]+:)(이|은|을|과)\}/g, (x, a, j) => a + JO[j] + '}');
CH.more = text => { let l = null, o = null; for (const raw of text.split('\n')) { const s = raw.trim(); if (!s) continue; if (s.startsWith('=== ')) { const [id, k] = s.slice(4).split('/'); l = (T[id] = T[id] || []); l.at = (+k || 1) - 1; o = null; } else if (s[0] === '*') l.push(o = { at: l.at, t: jo(s.slice(1).trim()), s: [] }); else o.s.push(jo(s)); } };
// 그 편의 물음마다 마지막 길이 있는 줄
const asks = ls => { const o = []; ls.forEach((l, i) => { if (l[0] === '*' && (ls[i + 1] || '')[0] !== '*') o.push(i); }); return o; };
const r0 = CH.render;
CH.render = function (c, u, hd) {
  const play = r0.apply(this, arguments), add = T[u.id]; if (!play || !add || u.more) return play;
  const why = CH.why, ls = play.split('\n'), at = asks(ls), put = {}, tail = []; CH.lost = [];
  add.forEach((w, i) => { const id = `덧${i + 1}`, p = r0.call(this, c, { id: u.id, more: 1, body: [`* ${w.t} -> ${id}`, `# ${id}`, ...w.s] }, hd); if (!p || at[w.at] == null) { CH.lost.push(`${w.t}: ${CH.why}`); return; } const x = p.split('\n'); (put[at[w.at]] = put[at[w.at]] || []).push(x[0]); tail.push(...x.slice(1), '-> 끝'); });
  CH.why = why; return ls.flatMap((l, i) => put[i] ? [l, ...put[i]] : [l]).concat('-> 끝', tail).join('\n');
};
})(typeof window !== 'undefined' ? window : globalThis);
