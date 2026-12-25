// 아는 사람이 자리를 얻었다는 소식을 그 사람의 처지로 쓴다(2026-12-22 자동 QA K14).
// 예전에는 「세가의 무사장이 되었다」처럼 어느 집인지 없는 자리와, 「쌓인 이름을 보고 사람이 모여 표국의 국주가 되었다」처럼 이름이 쌓인 것을 다시 설명하는 말이 그대로 나왔다.
// 이제 세가·문파 자리는 그 사람이 속한 곳이나 그 사람이 사는 고장의 세가·문파 이름을 붙이고, 스스로 여는 자리는 연 일로 쓴다.
(function (G) {
'use strict';
const LIFE = G.LIFE; if (!LIFE) return;
const I = () => LIFE._in;
// 스스로 여는 자리: 연 일로 말한다
const FOUND = {
  '표국의 국주': '제 표국을 열고 국주가 되었다', '무관의 관주': '무관을 열고 관주가 되었다', '작은 문파의 장문인': '작은 문파를 세우고 장문인이 되었다',
  '산채의 채주': '산채 하나를 차지하고 채주가 되었다', '흑도 방회의 방주': '흑도 방회 하나를 손에 넣고 방주가 되었다',
};
const KIND = { 세가: 'clan', 문파: 'sect' };
// 그 사람이 들 만한 세가·문파: 이미 속한 곳이 그 꼴이면 그곳, 아니면 사는 고장에서 살아 있는 곳
function orgFor(P, n, lad) {
  const i = I(), own = n.fid && i.facDef(n.fid);
  if (own && own.lad === lad) return own;
  const home = i.regionOf(n.home || P.place);
  const any = (G.FACTIONS || []).filter(f => f.lad === lad && f.prestige >= 1), live = any.filter(f => !i.factionAlive || i.factionAlive(P, f.id));
  const all = live.length ? live : any;
  const near = all.filter(f => i.regionOf(f.at) === home);
  const pool = near.length ? near : all;
  if (!pool.length) return null;
  // 같은 사람에게는 같은 집이 오게 이름으로 고른다
  let h = 0; for (const ch of String(n.name || '')) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return pool[h % pool.length];
}
LIFE.NEWSLINE = {
  // tt: 「세가의 무사장」 같은 자리 이름. 돌려주는 것은 「…되었다.」로 끝나는 소식 글
  title(P, n, tt) {
    const J = I().J;
    if (FOUND[tt]) return FOUND[tt] + '.';
    const m = String(tt).match(/^(세가|문파)의 (.+)$/);
    if (m) {
      const f = orgFor(P, n, KIND[m[1]]);
      if (f) { n.org = n.org && n.fid ? n.org : f.n; return `${f.n}의 ${J(m[2], '이가')} 되었다.`; }
    }
    return `${J(tt, '이가')} 되었다.`;
  },
};
})(typeof window !== 'undefined' ? window : globalThis);
