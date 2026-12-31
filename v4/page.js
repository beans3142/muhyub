// v4 사건 창의 글. 창에는 이야기와 말과 고를 것만 둔다(2026-12-31 사용자: 「작은 글씨나 이벤트 제목 같은 거 전부, 순수하게 텍스트로만」 「뭐랑 뭐가 좀 좋아진 것 같다」)
//  V4.page.tales(ts)      달라진 것(v2/index.html talesOf)을 문장으로. 화살표와 패를 쓰지 않는다
//  V4.page.label(P, n, s) 이름표. 모르면 하는 일이나 「처음 보는 사람」, 알면 이름, 사이가 있으면 사이와 이름
//  V4.page.lone(q)        본문이 없는 물음은 제목이 곧 물음이다. 그 글
// 그사이 있었던 일, 장소와 날짜, 사건 제목은 기록 보기에 남는다
/* global LIFE */
(function (G) {
'use strict';
const V = G.V4.page = {}, J = (w, j) => LIFE._in.J(w, j), esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), plain = t => String(t || '').replace(/<[^>]+>/g, '').trim();
const WORD = { '몸': '몸집', '싣는 힘': '힘을 싣는 솜씨', '눈과 손': '눈썰미', '뼈': '뼈대', '부드러움': '몸의 유연함', '이치': '말귀', '배움': '글눈', '마음': '마음을 다잡는 힘', '됨됨이': '마음씨' };
const join = l => l.length < 2 ? l[0] || '' : l.slice(0, -1).map((w, i) => i === l.length - 2 ? J(w, '과와') : w + ',').join(' ') + ' ' + l[l.length - 1];
const LINE = { '이름': x => x.up ? x.big ? '내 이름이 꽤 알려진 것 같다.' : '내 이름이 조금 알려진 것 같다.' : '사람들이 나를 전만큼 쳐주지 않는 것 같다.', '악명': x => x.big ? '나쁜 소문이 널리 퍼진 것 같다.' : '나쁜 소문이 조금 돈 것 같다.', '의로움': x => x.up ? '옳은 일을 했다는 생각이 든다.' : '떳떳하지 못한 일을 한 것 같다.', '뒷일이 남았다': () => '이 일은 아직 끝나지 않은 것 같다.', '눈에 익은 수': () => '몇 수가 눈에 익은 것 같다.' };
V.words = ts => { const c = ts.filter(x => x.chip), out = ts.filter(x => x.t).map(x => x.t), st = c.filter(x => !LINE[x.chip]), w = x => WORD[x.chip] || x.chip, up = st.filter(x => x.up && x.big).map(w), up1 = st.filter(x => x.up && !x.big).map(w), dn = st.filter(x => !x.up).map(w);
  if (up.length) out.push(`${J(join(up), '이가')} 제법 좋아진 것 같다.`); if (up1.length) out.push(`${J(join(up1), '이가')} 조금 좋아진 것 같다.`); if (dn.length) out.push(`${J(join(dn), '이가')} 예전만 못한 것 같다.`);
  for (const x of c) if (LINE[x.chip]) out.push(LINE[x.chip](x)); return out; };
V.tales = ts => { const l = V.words(ts); return l.length ? `<p class="feel">${l.map(esc).join(' ')}</p>` : ''; };
const KIN = /^(아버지|어머니|할머니|할아버지|고모|이모|삼촌|외삼촌|숙부|숙모)$/, TIE = /^(스승|사부|사숙|사백|사형|사저|사제|사매|제자|벗|동무|형|누나|오라버니|언니|아우|누이동생)$/;
V.label = (P, n, s) => { if (!n || !n.name || !(n.rels || []).length || n.name !== s) return s; const t = (n.rels || []).find(r => KIN.test(r) || TIE.test(r)); if (!t) return s; if (KIN.test(t)) return t; return s.includes(t) ? s : `${t === '벗' && P.age < 16 ? '동무' : t} ${s}`; };
V.stranger = (P, name) => (LIFE.KN && LIFE.KN.alias(P, name)) || '처음 보는 사람';
V.lone = q => { const t = plain(q && q.ask), b = plain(q && q.text); return t && (!b || (q.cat === '일과' || q.input) && /[?？]$/.test(t) && !b.includes(t)) ? /[.?!…]$/.test(t) ? t : `${t}.` : ''; };
})(window);
