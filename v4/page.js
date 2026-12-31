// v4 사건 창의 글. 창에는 이야기와 말과 고를 것만 둔다(2026-12-31 사용자: 「작은 글씨나 이벤트 제목 같은 거 전부, 순수하게 텍스트로만」 「뭐랑 뭐가 좀 좋아진 것 같다」)
//  V4.page.tales(ts)      달라진 것(v2/index.html talesOf)을 문장으로. 화살표와 패를 쓰지 않는다
//  V4.page.label(P, n, s) 이름표. 모르면 하는 일이나 「처음 보는 사람」, 알면 이름, 사이나 신분이 있으면 「이름 - 사이」
//  V4.page.lone(q)        본문이 없는 물음은 제목이 곧 물음이다. 그 글
// 그사이 있었던 일, 장소와 날짜, 사건 제목은 기록 보기에 남는다
/* global LIFE, Game, hiText */
(function (G) {
'use strict';
const V = G.V4.page = {}, J = (w, j) => LIFE._in.J(w, j), esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]), plain = t => String(t || '').replace(/<[^>]+>/g, '').trim();
const WORD = { '몸': '몸집', '싣는 힘': '힘을 싣는 솜씨', '눈과 손': '눈썰미', '뼈': '뼈대', '부드러움': '몸의 유연함', '이치': '말귀', '배움': '글눈', '마음': '마음을 다잡는 힘', '됨됨이': '마음씨' };
const join = l => l.length < 2 ? l[0] || '' : l.slice(0, -1).map((w, i) => i === l.length - 2 ? J(w, '과와') : w + ',').join(' ') + ' ' + l[l.length - 1];
const LINE = { '됨됨이': x => x.up ? '남의 사정이 전보다 눈에 들어오는 것 같다.' : '마음이 전보다 모질어진 것 같다.' /* 사매가 앓아누운 날에 「마음씨가 좋아진 것 같다」고 제 입으로 말했다(2026-12-31) */, '이름': x => x.up ? x.big ? '내 이름이 꽤 알려진 것 같다.' : '내 이름이 조금 알려진 것 같다.' : '사람들이 나를 전만큼 쳐주지 않는 것 같다.', '악명': x => x.big ? '나쁜 소문이 널리 퍼진 것 같다.' : '나쁜 소문이 조금 돈 것 같다.', '의로움': x => x.up ? '옳은 일을 했다는 생각이 든다.' : '떳떳하지 못한 일을 한 것 같다.', '뒷일이 남았다': () => '이 일은 아직 끝나지 않은 것 같다.', '눈에 익은 수': () => '몇 수가 눈에 익은 것 같다.' };
V.words = ts => { const c = ts.filter(x => x.chip), out = ts.filter(x => x.t).map(x => x.t), st = c.filter(x => !LINE[x.chip]), w = x => WORD[x.chip] || x.chip, up = st.filter(x => x.up && x.big).map(w), up1 = st.filter(x => x.up && !x.big).map(w), dn = st.filter(x => !x.up).map(w);
  if (up.length) out.push(`${J(join(up), '이가')} 제법 좋아진 것 같다.`); if (up1.length) out.push(`${J(join(up1), '이가')} 조금 좋아진 것 같다.`); if (dn.length) out.push(`${J(join(dn), '이가')} 예전만 못한 것 같다.`);
  for (const x of c) if (LINE[x.chip]) out.push(LINE[x.chip](x)); return out; };
V.tales = ts => { const l = V.words(ts); return l.length ? `<p class="feel">${l.map(esc).join(' ')}</p>` : ''; };
const KIN = /^(아버지|어머니|할머니|할아버지|고모|이모|삼촌|외삼촌|숙부|숙모)$/, TIE = /^(스승|사부|사숙|사백|사형|사저|사제|사매|제자|벗|동무|형|누나|오라버니|언니|아우|누이동생|남동생|여동생|오빠|아내|남편|아들|딸|사촌|의형제|의형|의제|은인|맞수|원수|정혼자|옛 스승)$/;
// 형제와 자식, 아내와 남편도 사이가 보이게 한다. 적힌 말은 「형제자매」「자식」이라 그대로 쓰면 딱딱하다
const OWN = (P, n, r) => r === '형제자매' && LIFE.kinWord ? LIFE.kinWord(P, n) : r === '자식' ? n.sex === 'f' ? '딸' : '아들' : r === '배우자' ? n.sex === 'f' ? '아내' : '남편' : r === '정혼' ? '정혼자' : r;
V.label = (P, n, s) => { if (!n || !n.name || !(n.rels || []).length || n.name !== s) return s; const t = (n.rels || []).slice().sort((a, b) => (b === '의형제') - (a === '의형제')).map(r => r === '의형제' ? n.sex && n.sex !== P.sex ? '의남매' : n.sex === 'f' ? '의자매' : r : OWN(P, n, r)).find(r => KIN.test(r) || TIE.test(r) || /^의(남매|자매)$/.test(r)); /* 의형제를 맺은 뒤에는 벗으로 적지 않는다 */ if (/^(아버지|어머니)$/.test(t)) return t; /* 제 부모를 이름으로 부르는 자식은 없다 */ const f = n.fid && LIFE.facDef && LIFE.facDef(n.fid), w = t ? /^(사형|사저|사제|사매)$/.test(t) && P.member && P.member.fid === n.fid ? '동문 ' + t : t === '벗' && P.age < 16 ? '동무' : t : n.title && n.title.length < 11 ? n.title : f && f.n || ''; return !w || s.includes(w) ? s : `${s} - ${w}`; };
// 고비(자리·경지·대성·관문·몸의 변화)를 제목 없이 문장으로. 세가의 아이가 명부에 오른 일이나 작은 자리에 문파가 모두 늘어선 그림을 깔지 않는다
V.mile = (P, l) => { const f = P.member && LIFE.facDef(P.member.fid), n = f && LIFE.LADDERS && LIFE.LADDERS[f.lad] ? LIFE.LADDERS[f.lad].length : 9, t = [];
  for (const m of l) { if (m.kind === 'rank') { const w = m.title.replace(/(에 올랐다|이 되었다|가 되었다|로 들었다|에 임명.*)$/, ''), at = m.text.replace(/에서 맡는 자리가.*$/, ''); t.push(/자제$/.test(w) ? `${at}의 명부에 내 이름이 ${w}로 적혔다. 이제 어른들 앞에서 이름을 대고 인사를 올린다.` : /에 올랐다$/.test(m.title) ? `${at}의 ${J(w, '이가')} 되었다.` : `${at}에서 ${m.title}.`); }
    else if (m.kind === 'peak') t.push(`${J((m.title.match(/「(.+?)」/) || [0, m.title])[1], '을를')} 더 다듬을 데가 없을 만큼 익혔다.`); else t.push(m.text || m.title + '.'); }
  return { t, img: l[0].kind !== 'rank' ? [l[0].kind === 'gate' ? 'grow_realm' : 'grow_' + l[0].kind] : P.age >= 16 && P.member && P.member.rank >= n - 3 ? ['grow_rank'] : [] }; };
// 이름을 아직 듣지 못한 사람의 이름표. 대본이 「한수영:」이라고 부르기 전에 글에는 「약재상이 와서」만 나온다. 아는 사람이거나, 이 장면이나 지난 기록에 그 이름이 나왔으면 이름 그대로 쓴다
V.told = (P, n, s, near) => { if (n && n.name || !P || !/^[가-힣]{3,4}$/.test(s) || !V.person(s) || !(LIFE.SAID || []).some(x => x.who === s) || (P.bonds || []).some(b => b.name === s) || String(dlg.text || '').includes(s)) return s; const h = V._told || (V._told = {}), k = P.seed + s; if (h[k] == null) h[k] = P.log.some(c => (c.lines || []).some(l => String(l.t).includes(s))) ? 1 : 0; return h[k] ? s : near || '처음 보는 사람'; };
V.stranger = (P, name) => (LIFE.KN && LIFE.KN.alias(P, name)) || '처음 보는 사람';
V.lone = q => { const t = plain(q && q.ask), b = plain(q && q.text); return t && (!b || (q.cat === '일과' || q.input) && /[?？]$/.test(t) && !b.includes(t)) ? /[.?!…]$/.test(t) ? t : `${t}.` : ''; };
// 구별할 낱말(2026-12-31 사용자: 「사람 이름이나 산문 등 구별되게 색칠할 요소들」). 넷만 가린다: 사람 n, 곳과 세력 p·f, 무공 a, 물건과 돈 t. 색은 v4/ds.css
// 「늑대」나 「지키는 사람」은 이름이 아니다
V.person = n => !/\s/.test(n) && !/(할멈|할머니|할아버지|노인|노파|주인|사람|사내|여인|아낙|아이|영감|아저씨|아주머니|아버지|어머니|병졸|군졸|포졸|포쾌|졸개|두목|산적|도적|왈패|무인|스님|동자|장사꾼|마부|사공|의원|훈장|집사|하인|하녀|늑대|곰|표범|멧돼지|구렁이|호랑이|여우|이무기|사슴)$/.test(n);
let base = null; const words = () => { if (base) return base; base = []; for (const a of G.ARTS || []) if (a.n && a.n.length >= 3 && !/\s/.test(a.n)) base.push([a.n, 'a']); for (const g of Object.values(G.GOODS || {})) if (g.n && g.n.length >= 4 && !/\s/.test(g.n)) base.push([g.n, 't']); for (const w of ['산문', '장문인 처소', '조사전', '연무장', '장경각']) base.push([w, 'p']); for (const w of ['비급', '영약', '해독약', '은자']) base.push([w, 't']); return base; };
V.terms = () => { const P = G.Game && G.Game.P || (typeof Game !== 'undefined' && Game.P); return words().concat(((P && P.bonds) || []).filter(n => n.name && n.name.length >= 3 && (n.rels || []).length && !/\s/.test(n.name)).map(n => [n.name, 'n'])); };
const NUM = '(?:[한두세네]|다섯|여섯|일곱|여덟|아홉|열|스무|서른|마흔|쉰|예순|일흔|여든|아흔|[일이삼사오육칠팔구십백천만]+|몇)', MONEY = new RegExp(`(?<![가-힣])((?:금자 |<b class="hi-t">은자</b> |은자 )?${NUM}(?:[ ]?${NUM})* 냥)`, 'g');
V.money = h => h.split(/(<b class="hi-t">은자<\/b> [^<]*|<[^>]+>)/).map(x => x[0] === '<' && !x.startsWith('<b class="hi-t">은자') ? x : x.replace(MONEY, (m, w) => `<b class="hi-t">${w.replace(/<[^>]+>/g, '')}</b>`)).join('');
V.paint = t => hiText(esc(t));
})(window);
