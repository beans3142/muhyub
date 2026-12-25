// 지난 해 접어 보기(2026-12-26). 한 해에 쉰 줄 넘게 쌓여 「기록 보기」에서 내 일을 찾을 수 없었다.
// 지난 해는 「무슨 일이 있었고 나는 어떻게 했나」만 보이고, 누르면 그해의 글이 다 펼쳐진다. 나와 닿지 않은 강호 소식은 따로 묶는다.
// 화면은 v2/index.html의 story()가 그린다. 여기서는 줄을 고르기만 한다
(function (G) {
'use strict';
const plain = s => String(s == null ? '' : s).replace(/<[^>]+>/g, '').replace(/⁠/g, '').replace(/\s+/g, ' ').trim();
const TITLE = t => t.length <= 26 && !/[.!?"“]/.test(t);
const LOUD = /^(realm|path|love)$/;
const A = G.ANNALS = {};
// 그해의 일. [{ t: 일 이름, did: 내가 고른 것들 }] 또는 { t: 한 줄, solo: true }
A.brief = function (lines, max) {
  const out = []; let last = null;
  for (const l of lines) {
    const t = plain(l.t), q = l.cls === 'qtext' && t.match(/^【([^】]+)】/);
    if (q || (l.cls === 'big' && TITLE(t))) { last = { t: q ? q[1] : t, did: [], w: 1 }; out.push(last); }
    else if (l.cls === 'pick') { const p = t.replace(/^▸\s*/, ''); if (last && p) { last.did.push(p); last.w = 2; } }
    else if ((LOUD.test(l.cls || '') || l.cls === 'big') && t.length <= 70 && !/["“]/.test(t)) { out.push({ t, solo: true, did: [], w: LOUD.test(l.cls) ? 3 : 2 }); }
  }
  const seen = new Set(), u = out.filter(x => !seen.has(x.t) && seen.add(x.t));
  max = max || 6; if (u.length <= max) return u;
  const keep = new Set(u.map((x, k) => ({ x, k })).sort((a, b) => b.x.w - a.x.w || a.k - b.k).slice(0, max).map(o => o.x));
  return u.filter(x => keep.has(x));
};
// 강호 소식 줄인가. near(글)이 참이면 나와 닿은 소식이라 내 일로 본다
A.far = (l, near) => /^(world|rumor)$/.test(l.cls || '') && !near(plain(l.t));
})(typeof window !== 'undefined' ? window : globalThis);
