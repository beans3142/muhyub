// 주연이 아닌 사람과 주고받는 일상 대화(2026-12-25 사용자: 일상적이고 친근한 대화가 훨씬 많았으면 한다). 글은 data/say/chat_*.js(G.NPC_CHAT), 설명은 docs/design/story/npc-voice.md 「주고받는 대화」.
// 한 줄짜리 말은 engine/relationships/npcsay.js가 맡고, 여기서는 내가 대꾸하고 상대가 그 대꾸를 받는 짧은 장면을 연다. 화면과 기록은 주연 장면과 같은 틀(LIFE.LEV.script)을 쓴다.
// 한 편은 한 생에 한 번만 나온다. 누구와 무엇을 이야기했고 내가 무어라 했는지는 그 사람(n.ch)에게 남아, 뒷이야기(뒤:이름/갈래)의 조건이 된다.
(function (G) {
'use strict';
const L = G.LIFE, NV = L.NV, PS = L.PS, SP = () => L.SP; if (!NV) return;
const CH = L.CHAT = {}, has = (n, ...l) => (n.rels || []).some(r => l.includes(r));

// ---------- 글 읽기 ----------
// === 이름 | 제목
// @ 결:다정 사이:벗/동료 [조건 !조건]        갈래와 조건은 npcsay.js와 같다. @ 줄이 여럿이면 어느 하나만 맞아도 된다
// 머리의 곳:river2 때:밤은 배경 그림(art/bg)을 정한다
// 서술문 / 그: 대사 / 그(몸짓): 대사         상대의 말은 해체로 적는다. 사부·부모의 편은 말:라로 적는다
// * "내 말" -> 갈래 / * 내가 하는 일 -> 갈래  따옴표 안의 내 말도 해체로 적으면 내가 그 사람에게 쓰는 말씨로 바뀐다
// # 갈래 / -> 끝 / ~ bond+4                  대본 틀(v2/engine/activities/leadev.js)과 같다. 고른 갈래의 이름이 n.ch에 남는다
let ALL = null;
CH.parse = () => {
  if (ALL) return ALL; ALL = [];
  for (const src of G.NPC_CHAT || []) for (const b of src.split(/^=== /m).slice(1)) {
    const ls = b.split('\n'), [id, t] = ls[0].split('|').map(x => x.trim()), u = { id, t, hs: [], body: [], c: [] };
    for (const raw of ls.slice(1)) {
      const l = raw.trim(); if (!l || l.startsWith('//')) continue;
      if (l[0] !== '@') { u.body.push(l.replace(/(\{[a-z]+:)(이|은|을|과)\}/g, (x, a, j) => a + { 이: '이가', 은: '은는', 을: '을를', 과: '과와' }[j] + '}')); continue; }
      const h = { 자리: ['대화'] }, m = l.match(/\[([^\]]+)\]\s*$/), c = m ? m[1].split(/\s+/) : [];
      for (const w of l.slice(1, m ? m.index : undefined).trim().split(/\s+/).filter(Boolean)) { const i = w.indexOf(':'); if (i < 0) throw Error('대화의 머리: ' + l); h[w.slice(0, i)] = w.slice(0, i) === '말' ? w.slice(i + 1) : w.slice(i + 1).split('/'); }
      u.hs.push({ h, c });
    }
    if (!u.hs.length || ALL.some(x => x.id === id)) throw Error('대화의 이름이나 갈래: ' + id);
    ALL.push(u);
  }
  return ALL;
};

// ---------- 최근에 있었던 일 ----------
const recent = (P, y) => y != null && P.year - y <= 1;
const ev = P => { const s = NV.st(P); return s.ev || (s.ev = {}); };
// 해마다 한 번, 지난해와 견주어 달라진 것을 적는다. 다친 것은 나은 뒤에도 한 해쯤 이야깃거리가 된다
CH.note = function (P) {
  const e = ev(P), w = e.was, now = { r: P.realm || 0, ep: P.epithet || '', rk: P.member ? P.member.rank || 0 : -1 };
  if (w) { if (now.r > w.r) e.승급 = P.year; if (now.ep && now.ep !== w.ep) e.별호 = P.year; if (now.rk > w.rk && w.rk >= 0) e.자리 = P.year; }
  e.was = now; if ((P.hurt || 0) >= 1) e.다침 = P.year;
};
const deadOf = P => (P.bonds || []).filter(b => b.alive === false && b.name && recent(P, b.died != null ? b.died : b.diedY) && ['사부', '부모', '조부모', '형제', '짝', '벗', '윗동문', '아랫동문'].includes(NV.sai(b)));
const sideOf = P => (((P.v2 && P.v2.side) || {}).log || []).filter(x => recent(P, x.y) && x.out !== '빠짐').slice(-1)[0] || null;
const sideName = x => ((G.SIDE_STORY || []).find(s => s.id === x.id) || {}).n || '';
const other = c => (c.P.bonds || []).filter(b => b !== c.n && b.alive !== false && !b.gone && c.sameSect && b.fid === c.n.fid && !NV.lead(b) && ['윗동문', '아랫동문', '동료'].includes(NV.sai(b)) && b.name).sort((a, b) => (b.bond || 0) - (a.bond || 0))[0] || null;
const yb = P => { const T = P.tournaments || {}; return T[`${P.year}:용봉`] || T[`${P.year - 1}:용봉`] || null; };
const C = NV.COND;
Object.assign(C, {
  최근다침: c => (c.P.hurt || 0) >= 1 || recent(c.P, ev(c.P).다침), 최근승급: c => recent(c.P, ev(c.P).승급), 최근별호: c => recent(c.P, ev(c.P).별호), 최근자리: c => recent(c.P, ev(c.P).자리),
  최근상: c => !!deadOf(c.P).filter(b => b !== c.n).length, 최근이야기: c => { const x = sideOf(c.P); return !!(x && sideName(x)); }, 최근토벌: c => { const x = sideOf(c.P); return !!(x && /토벌|소탕/.test(sideName(x))); },
  최근용봉: c => !!yb(c.P), 용봉우승: c => (yb(c.P) || {}).result === '우승', 용봉탈락: c => /탈락|실격/.test((yb(c.P) || {}).result || ''),
  거느림: c => { const m = c.P.member, F = m && L.facDef(m.fid), l = (F && (L.ladderOf || L._in.ladderOf)(F)) || []; return !!m && l.length > 1 && (m.rank || 0) / (l.length - 1) >= 0.35; }, // 아랫사람을 둔 자리
  검배움: c => (c.P.arts || []).some(a => a.def && /^(?:검|도)$/.test(a.def.k)), // 목검을 쓰는 이야기
  산문안: c => !!(L.gateIn && L.gateIn(c.P)), 딴사람: c => !!other(c),
});
// 지난 대화: 뒤:이름 또는 뒤:이름/갈래. 한 해는 지나야 뒷이야기가 된다
NV.after = (c, id, k) => { const x = (c.n.ch || {})[id]; return !!x && c.P.year - x.y >= 1 && (!k || k.split('/').includes(x.k)); };

// ---------- 그 사람의 말로 바꾸기 ----------
// 높이는 사이에서는 「너」 대신 부르는 말을 쓴다(「사형 옷도」). 부르는 말이 없으면 그 편은 하지 않는다
const NEO = { 는: '는', 가: '가', 네가: '가', 도: '도', 만: '만', 를: '를', 한테: '한테', 한테만: '한테만', 밖에: '밖에', 랑: '랑', 보다: '보다', 처럼: '처럼' }, POLI = r => r === 'haeyo' || r === 'hapsyo';
const NOTNE = /^(?:번|가지|마디|살|명|해|개|끼|푼|군데)/;
const swap = (t, f) => t.replace(/(^|[\s"'(…])(너|네)(는|가|도|만|를|한테만|한테|밖에|랑|보다|처럼)?(?=[\s.,?!…]|$)(\s*)(?=(.?.?.?.?))/g, (m, a, w, p, sp, nx) => { if (w === '네' && !p && (/^[.,?!…]/.test(nx) || !nx || NOTNE.test(nx))) return m; return a + f(w === '네' && !p ? '의' : p ? NEO[p] : '') + (w === '네' && !p ? ' ' : sp); });
// 높이는 사이의 짧은 대꾸: 「그치?」 「정말?」 「옷?」에도 요를 붙인다
const neat = t => t.replace(/(^|[.?!…]\s*)(?:그치|그렇지)(?=[.?!])/g, '$1그렇죠').replace(/(^|[.?!…]\s*)응,/g, '$1네,').replace(/(^|[.?!…]\s*)됐다\./g, '$1됐습니다.').replace(/(^|[.?!…]\s*)그럼\./g, '$1그럼요.').replace(/ 거지(?=[.!])/g, ' 거지요').replace(/([가-힣]+)\?/g, (m, w) => { const ch = w[w.length - 1]; return /[요까죠]$/.test(w) || w === '네' ? m : /(?:정말|.[는은도만])$/.test(w) ? w + '요?' : w.slice(0, -1) + ch + ((ch.charCodeAt(0) - 0xac00) % 28 > 0 ? '이요?' : '요?'); });
const jo = (w, p) => { const b = (w.charCodeAt(w.length - 1) - 0xac00) % 28 > 0; return !p || p === '의' ? w : w + ({ 는: b ? '은' : '는', 가: b ? '이' : '가', 를: b ? '을' : '를', 랑: b ? '이랑' : '랑' }[p] || p); };
const mine = (c, t, raw) => {
  if (raw) return t; // 사부에게 하는 말은 처음부터 하십시오체로 적는다
  const r = c.me || (c.me = SP().relMe(c.P, c.n));
  if (POLI(r.reg)) { const w = c.callN !== undefined ? c.callN : (c.callN = callN(c)); if (swap(t, () => '') !== t) { if (!w) return null; t = swap(t, p => jo(w, p)); } }
  const o = L.NR.fit(t, r.reg, { you: r.you, humble: r.humble, hon: r.hon, addr: '', proud: !r.humble, keepPolite: r.reg === 'hao' });
  return o != null && POLI(r.reg) ? neat(o) : o;
};
const callN = c => { const w = SP().addrOf ? SP().addrOf(c.P, c.n) : ''; return w && w !== c.n.name ? w : ''; };
// 못 바꾸는 줄이 하나라도 있으면 null: 그 편은 이 사람과는 하지 않는다
CH.render = function (c, u, hd) {
  const out = []; let labels = '', bad = null;
  for (const l0 of u.body) {
    let l = l0, m, star = '';
    if (l[0] === '*') { star = '* '; l = l.slice(1).trim(); }
    if ((m = l.match(/^\[([^\]]+)\]\s*/))) { if (!m[1].split(/\s+/).every(t => NV.test(c, t))) continue; l = l.slice(m[0].length); }
    if (star) {
      const i = l.lastIndexOf('->'); let t = NV.fill(c, l.slice(0, i).trim());
      t = t.replace(/"([^"]+)"/g, (x, q) => { const y = mine(c, q, hd.h.말 === '라'); if (y == null) { bad = bad || '나: ' + q; return x; } return `"${y}"`; });
      out.push(`* ${t} -> ${l.slice(i + 2).trim()}`); labels += t + ' '; continue;
    }
    if ((m = l.match(/^그(?:\(([^)]*)\))?:\s*(.+)$/))) {
      const pol = POLI(c.rel.reg) && !hd.h.말; let t = NV.speak(c, { h: hd.h, t: (pol || c.rel.reg === 'hage' || c.sai === '짝' || c.sai === '연인') && !hd.h.말 ? swap(m[2], p => (p ? `{너:${p}}` : '{너}')) : m[2] }); if (t == null) { bad = bad || '그: ' + m[2]; continue; } if (pol) t = neat(t);
      out.push(`${c.n.name}${m[1] ? `(${NV.fill(c, m[1])})` : ''}: ${t}`); continue;
    }
    if (l.startsWith('나: ')) { const y = mine(c, NV.fill(c, l.slice(3)), hd.h.말 === '라'); if (y == null) { bad = bad || l; continue; } out.push(`나: ${y}`); continue; } // 덧길(v4/chatmore.js)에서 내가 되받는 말
    out.push(/^[#~]|^->/.test(l) ? l : NV.fill(c, l));
  }
  CH.why = bad; return bad ? null : out.join('\n');
};
const wt = (c, u, hd) => (hd.h.결 ? 3 : 1) * (hd.h.사이 ? 2 : 1) * (hd.c.some(x => /^뒤:/.test(x)) ? 9 : 1) * (hd.c.some(x => /^최근/.test(x)) ? 7 : 1) * (1 + 0.5 * hd.c.filter(x => x[0] !== '!').length);
CH.find = function (P, n) {
  if (!P || !P.alive || !L.LEV || !NV.ok(P, n) || P.age < 8 || (P.hurt || 0) >= 3) return null;
  const s = NV.st(P), said = s.chat || (s.chat = {}), c = NV.ctx(P, n), l = []; if (c.rel.reg === 'hao') return null; // 하오 하는 사이는 아직 서먹한 어른끼리다. 밥을 권하고 흉을 보는 말은 어울리지 않아 한 줄짜리 말(npcsay.js)만 한다
  for (const u of CH.parse()) { if (said[u.id] != null) continue; const hd = u.hs.find(x => NV.fits(c, { h: x.h, c: x.c, dir: '', t: u.body.join(' ') }, '대화')); if (hd) l.push({ u, hd, w: wt(c, u, hd) }); }
  while (l.length) {
    let x = NV.rnd(P) * l.reduce((a, b) => a + b.w, 0), k = 0; while (k < l.length - 1 && (x -= l[k].w) > 0) k++;
    const play = CH.render(c, l[k].u, l[k].hd); if (play) return { c, u: l[k].u, hd: l[k].hd, play }; l.splice(k, 1);
  }
  return null;
};
CH.vars = c => { const d = deadOf(c.P).filter(b => b !== c.n)[0], x = sideOf(c.P), o = other(c); return { who: c.n.name, whom: NV.label(c.P, c.n), dead: d ? NV.label(c.P, d) : '', side: x ? sideName(x) : '', pal: o ? NV.label(c.P, o) : '' }; };
// 배경: 머리에 곳:이 있으면 그 자리, 없으면 우리가 같이 지내는 곳(같은 문파면 문파 안, 아니면 마을). 고장 그림(산봉우리)을 그대로 쓰지 않는다(docs/rules/place.md W3)
CH.place = function (P, c, h) {
  const p = (G.PLACES2 || {})[P.place], F = P.member && L.facDef(P.member.fid), night = h.때 && h.때[0] === '밤' ? '_night' : ''; let k = h.곳 && h.곳[0];
  if (p && p.t === '새외') return null; // 그 땅의 그림이 그대로 맞는다
  if (!k && c.sameSect && F) k = F.lad === 'clan' ? 'manor2' : F.lad === 'sect' ? { 불: 'temple2', 도: 'daoguan' }[F.rel] || 'sect2' : ['info', 'escort', 'guard'].includes(F.lad) ? 'town2' : ''; if (!k) k = p && p.t === '성' ? 'town2' : typeof BG_SOUTH !== 'undefined' && p && BG_SOUTH.has(p.r) ? 'village_s2' : 'village3';
  return k ? k + night : null;
};
CH.play = function* (P, n, f) {
  const s = NV.st(P); s.chat[f.u.id] = P.year; n.nvN = (n.nvN || 0) + 1; n.nvY = P.year;
  let last = ''; const gos = f.u.body.filter(l => l[0] === '*').map(l => l.slice(l.lastIndexOf('->') + 2).trim());
  const g = L.LEV.script(P, { id: 'chat_' + f.u.id, t: f.u.t, play: f.play, bg: CH.place(P, f.c, f.hd.h), small: true, onGo: k => { if (gos.includes(k)) last = k; } }, { n, vars: CH.vars(f.c) });
  yield* g; (n.ch = n.ch || {})[f.u.id] = { y: P.year, k: last };
  if (CH.log) CH.log(P, n, f, last);
};
// 찾아가 이야기를 나눌 때. 맞는 대화가 없으면 false를 돌려주어 하던 대로 이어진다
CH.visit = function* (P, n) { const f = CH.find(P, n); if (!f) return false; yield* CH.play(P, n, f); if (P.alive && L.RP) L.RP.note(P, n, 'talk', { t: '찾아가 이야기를 나눴다' }); return true; };
// 한 해에 한 번쯤: 자주 보는 다섯 가운데 한동안 말을 섞지 않은 사람이 말을 건다. 이해에는 되풀이 사건(engine/relationships/rapport.js REG)을 쉬어 고르는 횟수가 크게 늘지 않게 한다
CH.year = function* (P) {
  if (P.age < 8 || P.captivity || P.jail || P.plan === '폐관' || P.closed || P.chain && !P.chain.paused || NV.rnd(P) > 0.85) return;
  const l = NV.cast(P).filter(n => NV.near(P, n) && (!(L.gateIn && L.gateIn(P)) || P.member && n.fid === P.member.fid) /* 산문 안에 있는 나에게 바깥사람이 저절로 오지 않는다(docs/rules/place.md W1) */).sort((a, b) => lastY(a) - lastY(b) || NV.rnd(P) - 0.5);
  for (const n of l) { const f = CH.find(P, n); if (!f) continue; P._chatY = P.year; const mo = P.month; P.month = Math.min(12, (mo || 1) + 1 + Math.floor(NV.rnd(P) * Math.max(1, 11 - (mo || 1)))); try { yield* CH.play(P, n, f); } finally { if (P.alive) P.month = mo; } return; }
};
const lastY = n => Math.max(0, ...Object.values(n.ch || {}).map(x => x.y));
{ const y0 = L.RP.year; L.RP.year = function* (P) { let ok = true; try { CH.note(P); } catch (e) { ok = false; if (NV.strict) throw e; } if (ok) yield* CH.year(P); if (P.alive) yield* y0(P); }; }
})(typeof window !== 'undefined' ? window : globalThis);
