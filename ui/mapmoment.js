// 지도가 이야기 사이에 끼어드는 자리(2026-12-20 사용자 결정 「나+다」). v2/index.html만 쓴다.
// 기본 화면은 장면이다. 지도는 (나) 거처를 옮길 때·소문과 세상 일이 자리를 가질 때·땅 주인이 바뀔 때 끼어들고,
// (다) 「어디로 갈까」처럼 자리를 고르는 갈림길에서는 지도 위에서 고른다. 지도 그림은 ui/worldmap.js(WMAP), 자료는 LIFE.mapData.
// 쪽 스크립트의 P_·L·esc·plain·choose·PLACES2·WMAP을 부른 때에 쓴다.
/* global P_, L, esc, plain, choose, PLACES2, WMAP */
(function (G) {
  'use strict';
  const MM = G.MMAP = {};
  const NUM = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨'];
  const jx = (w, p) => { try { return L._in.J(w, p); } catch (e) { return w + p.slice(-1); } };

  // 갈림길 선택지 글이 곧 자리 이름(「하남 · 낙양」 따위)인지: atText의 거꾸로 찾기
  let atIdx = null;
  function placeOfText(t) {
    if (!atIdx) { atIdx = {}; for (const id in PLACES2) { try { atIdx[L.atText({ place: id })] = id; } catch (e) { /* 자리 글을 못 지으면 건너뛴다 */ } } }
    return atIdx[plain(String(t || '')).trim()] || null;
  }
  // 선택지마다 자리 id(자리가 아닌 선택지는 null). 자리가 둘 이상일 때만 지도에서 고른다
  MM.optPlaces = q => { if (!q || !q.options || q.input) return null; const ps = q.options.map(o => placeOfText(o[0])); return ps.filter(Boolean).length >= 2 ? ps : null; };

  // 그 자리에 대해 내가 아는 것: 누구의 땅인지, 볼일(사문·고향·인연·쫓는 일), 소문 난 것, 다툼
  const ARK = { 경계: '경계 다툼', 수탈: '수탈', 후계: '후계 다툼', 피값: '피의 빚' };
  // sent: 문장으로(거처 지도에서). 아니면 짧은 말(선택지 밑 줄)
  function placeFacts(M, id, max, sent) {
    const p = M.places.find(x => x.id === id); if (!p) return [];
    const out = [], f = p.own && M.facs[p.own], S = (a, b) => sent ? b : a;
    if (f) out.push(f.mine ? S('내 소속의 땅', '내 소속의 땅이다.') : S(`${f.n}의 땅`, `${f.n}의 땅이다.`));
    for (const m of p.mark || []) {
      if (m.k === '인연') { const x = /^(.*)\((.*)\)$/.exec(m.t), nm = x ? x[1] : m.t, who = x ? `${x[2]} ${x[1]}` : m.t; out.push(S(who, `${jx(who, '이가')} 이곳에 산다.`)); }
      else if (m.k === '사문') out.push(S(`사문 ${m.t}`, `사문 ${jx(m.t, '이가')} 있는 곳이다.`));
      else if (m.k === '고향') out.push(S('고향', '내가 태어난 곳이다.'));
      else if (m.k === '내 세력') out.push(S(`내 세력 ${m.t}`, `내 세력 ${jx(m.t, '이가')} 있다.`));
      else if (m.k === '쫓는 일') out.push(S(`쫓는 일 ${m.t}`, `쫓는 일(${m.t})의 자취가 이곳에 있다.`));
      else if (m.k === '소문') out.push(S(`${m.t} 소문`, `${m.t}에 관한 소문이 도는 곳이다.`));
    }
    for (const s of M.sites || []) if (s.place === id) out.push(S(`${s.k} 소문`, (s.want && s.want.length ? `${jx(s.k, '을를')} 두고 ${s.want.slice(0, 2).join('·')} 쪽이 눈독을 들인다는` : `${jx(s.k, '이가')} 있다는`) + ' 소문이 돈다.'));
    for (const a of M.arcs || []) if (a.place === id) out.push(S(ARK[a.k] || a.k, `${jx(ARK[a.k] || a.k, '이가')} 벌어지고 있다.`));
    return out.filter((x, i, a) => x && a.indexOf(x) === i).slice(0, max || 3);
  }
  MM.optLine = (o, q) => {
    const ps = q && (q._mmPs !== undefined ? q._mmPs : (q._mmPs = MM.optPlaces(q))); if (!ps) return '';
    const id = placeOfText(o[0]); if (!id) return '';
    const P = P_(), M = q._mmM || (q._mmM = L.mapData(P)), fs = placeFacts(M, id, q._mmSub ? 2 : 3);
    if (q._mmSub || q.ask === '떠날 곳') { const why = plain(String(o[1] || '')).trim(); if (why) fs.unshift(why); if (L.travelCost && P.wealth < L.travelCost(P, id)) fs.push('노잣돈이 모자란다'); }
    return fs.length ? `<small class="owho">${esc(fs.join(' · '))}</small>` : '';
  };

  // 「이번 달 할 일」에 「다른 고을로 떠난다」. 누르면 지도에서 갈 곳을 고른다. 고르면 L.travelTo(지도 탭과 같은 길: 다음 달 길을 나선다)를 걸고
  // 이번 달은 하던 대로 지낸다(행동판의 마지막 칸). 엔진은 이 칸을 행동판에서 빼 두어(OPP_SKIP) 여러 곳 중 고르는 갈림길이 v2 진행에 나오지 않았다
  const canRoam = P => { const a = (L.actions ? L.actions(P) : []).find(x => x.id === 'travel'); return !!(a && a.ok && !(L.boundWhy && L.boundWhy(P)) && !P.pendingTravel && !P.captivity); };
  MM.extraBtn = q => {
    if (!q || q.ask !== '이번 달 할 일' || q._mmSub || q.input) return ''; const P = P_(); if (!P || !canRoam(P)) return '';
    let ch = []; try { ch = L.E && L.E.travelChoices ? L.E.travelChoices(P) : []; } catch (e) { return ''; }
    if (ch.length < 2) return ''; q._mmTravel = ch; const i = q.options.length;
    return `<button data-i="${i}"><kbd>${i + 1}</kbd><span><span class="act">다른 고을로 떠난다</span><small class="owho">지도에서 갈 곳을 고른다</small></span></button>`;
  };
  MM.intercept = i => {
    if (!cur || cur.type !== 'ask') return false; const q = cur.q;
    if (q._mmTravel && i === q.options.length) {
      const sub = { ask: '떠날 곳', cat: '일과', text: '어디로 떠날까? 이번 달 일을 마치면 길을 나선다.', options: q._mmTravel.map(([pid, why]) => [L.atText({ place: pid }), why]).concat([['← 앞의 선택지로 되돌아간다', '']]), _mmSub: { parent: q, pids: q._mmTravel.map(x => x[0]) } };
      cur = Object.assign({}, cur, { q: sub }); draw(); return true;
    }
    if (q._mmSub) {
      const s = q._mmSub; cur = Object.assign({}, cur, { q: s.parent });
      if (i < s.pids.length && L.travelTo(P_(), s.pids[i])) choose(s.parent.options.length - 1); else draw();
      return true;
    }
    return false;
  };
  // 보이는 범위: 주어진 자리들을 다 담고 가로세로 비율을 맞춘다
  function boxOf(pts, aspect) {
    const pad = 30; let x0 = Math.min(...pts.map(p => p.x)) - pad, y0 = Math.min(...pts.map(p => p.y)) - pad, W = Math.max(...pts.map(p => p.x)) - x0 + pad, H = Math.max(...pts.map(p => p.y)) - y0 + pad;
    if (W < 150) { x0 -= (150 - W) / 2; W = 150; } if (H < 100) { y0 -= (100 - H) / 2; H = 100; }
    if (W / H < aspect) { x0 -= (H * aspect - W) / 2; W = H * aspect; } else { y0 -= (W / aspect - H) / 2; H = W / aspect; }
    return { x0, y0, W, H };
  }
  // 지도 한 장을 그려 붙인다. spec: { pins:[{id, n(번호 글), i(갈림길 번호)}], route:[from,to], focus:[ids] }
  function paint(host, spec) {
    const P = P_(), M = L.mapData(P), r = host.getBoundingClientRect(), ids = new Set([...(spec.focus || []), ...(spec.pins || []).map(p => p.id), ...(spec.route || [])].filter(Boolean));
    const pts = [...ids].map(id => PLACES2[id]).filter(Boolean); if (!pts.length) return;
    M.marked = M.places.filter(p => ids.has(p.id) && p.id !== M.here);
    const box = boxOf(pts, Math.max(1.1, (r.width || 600) / (r.height || 260)));
    host.innerHTML = WMAP.render(M, { box, view: 'fac', trail: spec.route || null });
    const svg = WMAP.mount(host, { onPick: spec.onPick }); if (!svg) return;
    let g = '';
    if (spec.route && spec.route[0] && spec.route[1]) { const a = PLACES2[spec.route[0]], b = PLACES2[spec.route[1]]; if (a && b) g += `<path class="mm-route" d="M${a.x} ${a.y}L${b.x} ${b.y}" vector-effect="non-scaling-stroke"/>`; }
    const here = PLACES2[P.place];
    for (const p of spec.pins || []) { const q = PLACES2[p.id]; if (!q) continue;
      if (spec.lines && here && p.id !== P.place) g += `<path class="mm-ray" d="M${here.x} ${here.y}L${q.x} ${q.y}" vector-effect="non-scaling-stroke"/>`;
      g += `<g class="mm-pin"${p.i != null ? ` data-i="${p.i}"` : ''} transform="translate(${q.x} ${q.y})"><g class="sc"><g transform="translate(0 -17)"><circle r="9.5"/><text y="4">${esc(p.n)}</text></g></g></g>`; }
    svg.insertAdjacentHTML('beforeend', `<g class="mm-over">${g}</g>`);
  }

  // (다) 자리를 고르는 갈림길: 선택지 위에 지도. 번호 핀을 누르거나 선택지를 누른다. 선택지에 올리면 그 핀이 밝아진다
  MM.pickHTML = q => MM.optPlaces(q) ? '<div class="mm-box mm-pick"></div>' : '';
  MM.mountPick = (box, q) => {
    const host = box.querySelector('.mm-pick'), ps = MM.optPlaces(q); if (!host || !ps) return;
    paint(host, { pins: ps.map((id, i) => id ? { id, n: String(i + 1), i } : null).filter(Boolean), focus: [P_().place], lines: true, onPick: pid => { const i = ps.indexOf(pid); if (i >= 0) choose(i); } });
    host.querySelectorAll('.mm-pin[data-i]').forEach(e => { e.onclick = ev => { ev.stopPropagation(); choose(+e.dataset.i); }; });
    box.querySelectorAll('.opts button[data-i]').forEach(b => { const pin = host.querySelector(`.mm-pin[data-i="${b.dataset.i}"]`); if (!pin) return; b.onmouseenter = () => pin.classList.add('on'); b.onmouseleave = () => pin.classList.remove('on'); });
  };

  // (나) 거처를 옮겼을 때: 떠난 곳에서 닿은 곳까지 길, 닿은 곳에 대해 아는 것
  MM.moveDigest = (P, from, to, span) => {
    const a = PLACES2[from], b = PLACES2[to]; if (!b) return null;
    const M = L.mapData(P), fs = placeFacts(M, to, 4, true);
    const rows = [{ k: '거처', t: `${a ? a.n + '에서 ' : ''}${jx(L.atText({ place: to }), '으로')} 옮겼다.` }].concat(fs.length ? [{ k: b.n, t: fs.join(' ') }] : []);
    return { span, pages: [{ map: { route: [from, to], pins: [{ id: to, n: '▾' }], rows } }] };
  };

  // (나) 묶음 요약의 지도 장: 이 구간에 자리를 가진 세상 일, 땅 주인이 바뀐 곳, 소문에 이름이 나온 곳
  MM.digestMap = (P, st, rumorRows) => {
    const w = P.world, out = [], seen = new Set(), add = (id, t) => { if (!id || !PLACES2[id] || out.length >= 4) return; if (seen.has(id)) { const o = out.find(x => x.id === id); if (o && o.ts.length < 2 && !o.ts.includes(t)) o.ts.push(t); return; } seen.add(id); out.push({ id, ts: [t] }); };
    const fac = id => { const f = w && w.F && w.F[id]; return f ? f.n : ''; };
    // 땅 주인이 바뀐 곳(같은 주인끼리 묶는다)
    const M = L.mapData(P), near = new Set(M.places.filter(p => p.reach || p.id === M.here || (p.mark && p.mark.length)).map(p => p.id)); /* 땅 주인이 바뀐 것은 내 활동 범위와 볼일 있는 곳만 귀에 들어온다 */
    if (w && w.owner && st && st.owners) { const grp = {};
      for (const id in w.owner) { const was = st.owners[id], now = w.owner[id]; if (was === now || !PLACES2[id] || !fac(now) || !near.has(id)) continue; const k = (was || '') + '>' + now; (grp[k] = grp[k] || []).push(id); }
      for (const k of Object.keys(grp).sort((x, y) => grp[y].length - grp[x].length).slice(0, 2)) { const [was, now] = k.split('>'), ids = grp[k], nm = ids.slice(0, 2).map(id => PLACES2[id].n).join('·') + (ids.length > 2 ? ' 등' : '');
        add(ids[0], was && fac(was) ? `${fac(was)}의 땅이던 ${jx(nm, '이가')} ${fac(now)}에게 넘어갔다.` : `${jx(nm, '이가')} ${fac(now)}의 땅이 되었다.`); } }
    // 세상 연대기(lore)는 넣지 않는다: 내가 듣지 않은 일까지 보이게 된다. 들은 소문만 자리를 짚는다
    // 소문 글에 자리가 나온 곳. 고을 이름은 「장사」「안경」「회수」처럼 흔한 낱말과 겹치므로 「호남 형산」처럼 지방과 함께 나오거나
    // 「황하 나루」「진운산 산자락」처럼 자리를 가리키는 말이 뒤따를 때만 짚는다
    const SPOT = '(나루|산자락|장터|객잔|벼랑|성문|부두|고을|근처|어귀|기슭|골짜기|강가|저잣거리|땅|일대)';
    for (const r of rumorRows || []) for (const id of Object.keys(PLACES2)) { const q = PLACES2[id]; if (!q.n || q.n.length < 2) continue;
      if (r.t.includes(`${q.r} ${q.n}`) || new RegExp(`${q.n}(의 |\\s)?${SPOT}`).test(r.t)) add(id, r.t); }
    if (!out.length) return null;
    return { pins: out.map((o, i) => ({ id: o.id, n: NUM[i] })), rows: out.map((o, i) => ({ k: `${NUM[i]} ${PLACES2[o.id].n}`, t: o.ts.join(' ') })) };
  };

  // 요약 카드의 지도 장
  MM.pageHTML = (d, mp) => `<div class="resb digest dgmap"><div class="k">${esc(d.span)}</div><div class="mm-box mm-dg"></div><div class="dg">${mp.rows.map(r => `<div class="dg-r"><b>${esc(r.k)}</b><div><p>${esc(r.t)}</p></div></div>`).join('')}</div>`;
  MM.mountPage = (box, mp) => { const host = box.querySelector('.mm-dg'); if (host) paint(host, { pins: mp.pins, route: mp.route }); };

  // 고을 이름 → 지도에서 짚기 위한 id
  MM.placeOfText = placeOfText;
  // 이번 변화에서 쓰는 모양
  const css = document.createElement('style');
  css.textContent = `.mm-box{position:relative;height:clamp(170px,30vh,300px);margin:6px 0 10px;border-radius:10px;overflow:hidden;background:#e8dcc0;border:1px solid #6d5634}
.mm-box svg.wm{width:100%;height:100%}
svg.wm .mm-route{fill:none;stroke:#c0392b;stroke-width:3;stroke-dasharray:8 6;stroke-linecap:round}
svg.wm .mm-ray{fill:none;stroke:#8e1f14;stroke-width:1.4;stroke-dasharray:4 5;opacity:.55}
svg.wm .mm-pin circle{fill:#8e1f14;stroke:#fff8e6;stroke-width:1.6}svg.wm .mm-pin text{fill:#fff;font-size:11px;font-weight:800;text-anchor:middle;stroke:none}
svg.wm .mm-pin[data-i]{cursor:pointer}svg.wm .mm-pin.on circle,svg.wm .mm-pin[data-i]:hover circle{fill:#c8961e}
.digest.dgmap .dg-r{grid-template-columns:auto 1fr}
@media (max-width:760px){.mm-box{height:clamp(140px,22vh,200px);margin:4px 0 8px}
#decision.scene-decision:has(.mm-box){overflow-y:auto!important;overscroll-behavior:contain}
#decision .ask:has(.mm-pick) .opts{display:grid!important;grid-template-columns:1fr 1fr!important;gap:6px!important}#decision .ask:has(.mm-pick) .opts button{padding:8px 10px!important;font-size:14px!important;min-height:0}
#decision .ask:has(.mm-pick) .opts button kbd{display:none}#decision .ask:has(.mm-pick) .opts small.owho{white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;font-size:11.5px}}`;
  document.head.append(css);
})(typeof window !== 'undefined' ? window : globalThis);
