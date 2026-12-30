// 어느 고을에서나 날 수 있게 쓴 사건을 지금 있는 고을의 실제 자리에 잇는다(2026-12-26). 자리는 v2/engine/world/site.js, 설계 docs/design/world/land.md 「기존 사건과 자리」.
//  이름    그 고을에 객잔이 서 있으면 그 객잔의 이름으로 나온다. 처음 들르는 자리면 누가 꾸리고 누가 뒤를 보는지 한 줄을 앞에 적는다
//  바꿈    그 자리가 없는 고을이면 작은 고을에 있을 만한 것으로 바뀐다. 받침이 같은 낱말만 써서 뒤의 조사가 틀어지지 않는다
//  막음    물이 없는 고을에서는 나루와 부두의 일이, 기루가 없는 고을에서는 기루의 일이 나지 않는다
(function (G) {
'use strict';
const LIFE = G.LIFE, A = LIFE && LIFE.LAND, DIR = LIFE && LIFE.DIR; if (!A || !A.here || !DIR) return;
const E = LIFE.SITEV = {}, I = () => LIFE._in, place = id => G.PLACES2[id], on = P => P && P.v2 && P.world && P.world.v2 && place(P.place) && A.map().at[P.place];
const st = P => P.v2.sitev = P.v2.sitev || { seen: {}, y: -9 };
const NAMED = ['객잔', '주루', '찻집', '기루', '약방', '무관', '표국', '의방'], SWAP = { 객잔: '주막', 약방: '약장수 집', 도박장: '노름방' };
// 앞말이 이 꼴일 때만 이름을 넣는다. 「낡은 객잔」「어느 객잔」처럼 다른 곳을 꾸미는 말이 앞에 있으면 그대로 둔다
const HEAD = /(^|[.!?"”\n]\s*|(?:나는|고을|장터|장터의|거리의|큰길의|읍내|읍내의|아침|저녁|밤|새벽|날|(?:[가-힣]+(?:이|가|을|를|에|에서|와|과|고|다가|며|서))) )(객잔|주루|찻집|기루|약방|무관|표국)(?=(?:에|에서|의|으로|로|은|는|이|가|을|를|도|앞|뒤|안|문|마당|주인|아래층|이층)|[ ,.])/;
const elsewhere = (P, t) => { const here = place(P.place).n; for (const id in G.PLACES2) { const n = G.PLACES2[id].n; if (n !== here && n.length >= 2 && t.includes(n)) return true; } return false; };
// 고을에 그 자리가 있나. 마을에 딸린 자리까지 본다
const find = (P, n) => A.site(P, P.place, n) || A.map().at[P.place].vil.map(v => A.site(P, v, n)).find(Boolean) || null;
E.find = (P, n) => on(P) ? find(P, n) : null;
const full = s => s.name.endsWith(s.n) ? s.name : `${s.name} ${s.n}`;
function intro(P, s) { // 처음 들르는 자리의 한 줄. 두 해에 한 번을 넘기지 않는다
  const T = st(P), k = s.at + s.n; if (T.seen[k] || !s.run || P.year - T.y < 2) return ''; T.seen[k] = T.y = P.year; const J = I().J;
  return `${J(full(s), '은는')} ${place(s.town).n}에서 ${J(s.run.n, '이가')} 꾸리는 곳이다.${s.by ? ` 뒤는 ${J(s.by.n === '관' ? '관아' : s.by.n, '이가')} 봐준다고 했다.` : s.state ? ` 요즘 ${s.state}고 했다.` : ''}\n`;
}
function bind(P, t) { // 글 하나. {t 바뀐 글, s 이어진 자리}
  let s = null; const m = t.match(HEAD); if (m) { s = find(P, m[2]); if (s && !t.includes(s.name)) { const i = m.index + m[1].length; t = t.slice(0, i) + full(s) + t.slice(i + m[2].length); } }
  for (const n in SWAP) if (t.includes(n) && !find(P, n)) t = t.replace(new RegExp(`(^|[^가-힣])${n}`, 'g'), `$1${SWAP[n]}`);
  return { t, s };
}
E.bind = bind;
E.show = function (P, q) {
  if (!on(P) || !q || q.talk && q.talk.ev /* 주연과 사이드 스토리는 제 무대가 따로 있다 */ || /산 아래 약방|맡은|문중|우리 (객잔|약방|표국|무관)/.test(q.text || '') || q.input || q.notice || q._site || P.jail || P.captivity) return q; const beats = q.talk && q.talk.beats, text = typeof q.text === 'string' ? q.text : null; if (text == null && !beats) return q;
  const all = (text || '') + (beats ? beats.map(b => b && b.t || '').join(' ') : ''); if (!NAMED.some(n => all.includes(n)) && !Object.keys(SWAP).some(n => all.includes(n)) || elsewhere(P, all)) return q;
  const o = Object.assign({}, q, { _site: 1 }); let hit = null; const sw = x => typeof x === 'string' ? Object.keys(SWAP).reduce((a, n) => a.includes(n) && !find(P, n) ? a.replace(new RegExp(`(^|[^가-힣])${n}`, 'g'), `$1${SWAP[n]}`) : a, x) : x;
  if (text != null) { const r = bind(P, text); hit = r.s; const boss = q.who && /주인|행수|관주|국주/.test(q.who.role || '') || /주인 [가-힣]{2,4}[이가은는의]/.test(text); o.text = (hit && !boss ? intro(P, hit) : '') + r.t; if (o.text !== text) o._text0 = text; /* 결과에 물음을 되풀이하지 않게 견줄 본디 글 */ }
  if (beats) { let done = false; o.talk = Object.assign({}, q.talk, { beats: beats.map(b => { if (!b || typeof b.t !== 'string') return b; if (done) return Object.assign({}, b, { t: sw(b.t) }); const r = bind(P, b.t); if (r.s) { done = true; hit = hit || r.s; } return r.t === b.t ? b : Object.assign({}, b, { t: r.t }); }) }); }
  if (Array.isArray(q.options)) o.options = q.options.map(x => Array.isArray(x) ? x : x && typeof x.t === 'string' ? Object.assign({}, x, { t: sw(x.t) }) : x);
  if (hit) { st(P).n = (st(P).n || 0) + 1; o.site = hit.n; } return o;
};

// ---------- 일이 벌어지는 자리 ----------
// 머리글은 「지방 · 고을 · 자리」다(v2/index.html askHead). 글이 말하는 자리를 이 고을에 정말 있는 객잔, 마을, 골짜기의 이름으로 적는다. 짚이는 자리가 없으면 고을까지만 적는다
const AT = '(?=\\s?(?:에서|에 |에는|의|으로|로 |앞|안|뒤|옆|마당|어귀|입구|문|처마|구석|위|아래|둑|가에|가 ))', re = s => new RegExp(`(?<![가-힣])(?:${s})${AT}`, 'g');
const wild = (...k) => P => { const M = A.map(), w = M.at[P.place].wild.map(x => M.wild[x]).find(x => k.includes(x.kind)); return w ? w.n : null; };
const site = n => P => { const s = find(P, n); return s ? full(s) : null; };
const vil = P => { const T = LIFE.TOWN && LIFE.TOWN.table(P), c = P.v2.town && P.v2.town.cur; if (!T || !T.vil.length) return null; const V = c && c.at === P.place && T.vil.find(v => v.id === c.vil) || T.vil[(P.year || 0) % T.vil.length]; return V.n; };
const own = P => { const f = P.member && LIFE.facDef(P.member.fid); return f && (!f.at || f.at === P.place) ? f.n : null; };
const SPOT = [['객잔|객점', site('객잔')], ['주루', site('주루')], ['찻집|다관|다루', site('찻집')], ['기루|기방|청루', site('기루')], ['약방', site('약방')], ['의원 집|의방', site('의원')], ['대장간', site('대장간')], ['전당포', site('전당포')], ['도박장|노름판|노름방|투전판', site('도박장')], ['표국', site('표국')], ['무관', site('무관')], ['관아|현청', site('관아')], ['서원', site('서원')], ['책방', site('책방')], ['서당', site('서당')],
  ['나루|나루터', site('나루터')], ['부두|선창', site('부두')], ['주막', P => site('길가 주막')(P) || site('고개 주막')(P)], ['우물|우물가', site('우물 마당')], ['방앗간', site('방앗간')], ['사당', site('사당')], ['암자', site('암자')], ['절', site('큰 절')], ['장터|저잣거리|시장', () => '장터'],
  ['골짜기|계곡|협곡', wild('골짜기', '절벽')], ['숲|숲길|숲속|대숲', wild('깊은숲', '대숲')], ['굴|동굴|바위굴|석굴', wild('굴')], ['절벽|벼랑', wild('절벽', '골짜기')], ['산길|고갯길|고개 너머|산속|산중', wild('골짜기', '절벽', '깊은숲', '대숲', '굴', '눈봉우리')], ['늪', wild('늪')], ['못|연못가', wild('못')], ['폐사|무너진 절|버려진 절', wild('무너진절')],
  ['마을|동네|논|밭|들판', vil], ['산문|연무장|수련장|대전|장경각|산채|수채|분타|본가|본당', own]].map(([s, f]) => [re(s), f]);
const PAST = /(?:지난|옛|어릴|그때|예전|언젠가|돌아가신|고향|꿈)[^.!?]{0,14}$/;
E.where = function (P, q) {
  if (!on(P) || !q || q.where || q.talk && q.talk.ev || q.input || q.cat === '일과' || P.chain && !P.chain.paused || P.jail || P.captivity) return null; const beats = q.talk && q.talk.beats, t = `${typeof q.text === 'string' ? q.text : ''} ${beats ? beats.map(b => b && b.t || '').join(' ') : ''}`.replace(/<[^>]+>/g, '').replace(/"[^"]*"/g, m => ' '.repeat(m.length)); if (elsewhere(P, t)) return null;
  let best = null; for (const [r, f] of SPOT) for (const m of t.matchAll(r)) { if (best && best[1] <= m.index || PAST.test(t.slice(0, m.index))) continue; const n = f(P); if (n) best = [n, m.index]; break; }
  const n = best ? best[0] : LIFE.indoors(P) && !/길에|밤길|장터|마을|강가|주막|객잔|산을 내려/.test(t) ? own(P) : null, p = place(P.place); return n && n !== p.n ? `${p.r} · ${p.n} · ${n}` : null;
};
const show0 = DIR.show; DIR.show = (P, q0) => { const q = E.show(P, show0(P, q0)), w = E.where(P, q); if (!w) return q; st(P).w = (st(P).w || 0) + 1; return Object.assign({}, q, { where: w }); };

// ---------- 그 땅에서 날 수 없는 일 ----------
const wet = P => A.ter(P.place).some(x => ['강', '호수', '바다'].includes(x)) || A.has(P, P.place, '부두') || !!find(P, '나루터') || !!find(P, '고깃배 나루');
const KEY = new WeakMap(), need = t => { let k = KEY.get(t); if (k == null) { const s = typeof t.s === 'string' ? t.s : Array.isArray(t.s) ? t.s.join(' ') : ''; k = /나루|부두|선착장|포구/.test(s) ? '물' : /기루|기방/.test(s) ? '기루' : ''; KEY.set(t, k); } return k; };
E.ok = (P, t) => { if (!on(P)) return true; const k = need(t); return k === '물' ? wet(P) : k === '기루' ? !!find(P, '기루') : true; };
})(typeof window !== 'undefined' ? window : globalThis);
