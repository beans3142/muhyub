// 기록(2026-12-24 사용자: 내려받은 글에 그때 뜬 선택지와 대화가 다 있어야 한다)
// 맨 바깥에서 물음을 지켜본다. 안쪽 층(src/engine/events/depth.js)이 적는 「고를 수 있던 길」은 넷으로 추리고 꼴을 입히기 전의 목록이라,
// 화면에 없던 길이 적히고 새로 열린 길은 빠졌다. 여기서 실제로 뜬 목록과 고른 글로 바꾸고, 안쪽 층을 지나지 않은 물음(새로 연 길에 이어지는 물음 등)은 직접 적는다.
(function (G) {
  const LIFE = G.LIFE; if (!LIFE || !LIFE.run) return;
  const plain = t => String(t == null ? '' : t).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const raw = o => plain(Array.isArray(o) ? o[0] : o);
  const bare = l => l.replace(/^\([^)]*\)\s*/, '');
  const cardOf = P => P.log && P.log[P.log.length - 1];
  // 통성명 전의 이름은 src/engine/relationships/known.js가 나중에 가린다. 가린 글과 가리기 전 글을 다른 글로 보아 같은 물음이 기록에 두 번 적혔다
  const veil = (P, t) => { const kn = P && P._kn, KN = LIFE.KN; if (kn && KN && KN.mask) for (const nm in kn) if (t.includes(nm)) t = KN.mask(t, kn[nm], nm); return t; };
  const has = (P, lines, body) => { const h = veil(P, body).slice(0, 24); return !h || lines.some(l => veil(P, plain(l.t)).includes(h)); };
  const run0 = LIFE.run;
  LIFE.run = function* (P) {
    const g = run0.apply(this, arguments); let r = g.next();
    while (!r.done) {
      const v0 = r.value;
      if (!(v0 && v0.ask && Array.isArray(v0.options)) || P.auto) { const a = yield v0; r = g.next(a); continue; }
      const c = cardOf(P), at = c ? c.lines.length : 0, last = c && c.lines[at - 1], m = P.month || null, body0 = plain(v0.text);
      const rec = LIFE.D && LIFE.D.optRec ? LIFE.D.optRec : raw;
      const shownOf = q => q.options.map(o => { const l = rec(o), s = LIFE.CHX && LIFE.CHX.voice && Array.isArray(o) ? LIFE.CHX.voice(P, q, o[0]) : ''; return s ? `"${s}" ${l}` : l; });
      // 말 주고받기(src/engine/relationships/talkturn.js): 물음 하나가 여러 번에 나뉘어 온다. 나뉜 걸음은 여기서 차례로 적는다
      const steps = [], T = LIFE.TT ? yield* LIFE.TT.ask(P, v0, (q, k) => steps.push({ t: q._tt ? q.text : `【${plain(LIFE.DIR.head(P, q))}】 ${q.text}`, cls: 'act', _tt: 1, m }, { t: `▸ ${raw(q.options[k])}`, cls: 'pick', m }, { t: `고를 수 있던 길: ${shownOf(q).join(' · ')}`, cls: 'opts', m })) : { a: yield v0, v: v0 };
      const v = T.staged ? Object.assign({}, v0, { text: T.v.text }) : v0, shown = shownOf(T.v), a = T.a;
      if (steps.length && c) put(c, at, last, steps);
      const i = Number.isInteger(a) && v.options[a] ? a : -1, many = v.options.length > 1;
      const step = v._menu && i >= 0 && /( …$|^←)/.test(raw(v.options[i])); // 묶음을 열거나 되돌아가는 걸음. 묶음은 「이름 …」 꼴이다. 「목숨만은…」처럼 말끝이 흐린 길은 고른 길로 적는다(원장 L-A465)
      if (step) (P._shownTrail = P._shownTrail || []).push({ opts: shown, pick: raw(v.options[i]) });
      if (many) { P._shown = shown; P._optsRec = shown; }
      if (LIFE.CN && many && !step) { const l0 = typeof a === 'string' ? a : i >= 0 ? raw(v.options[i]) : ''; if (l0 && l0 !== '계속') { LIFE.CN.settle(); LIFE.CN.picked(P, v, l0); } }
      r = g.next(a); if (LIFE.CN) LIFE.CN.settle();
      if (!c || step) continue;
      const body = plain(v.text);
      if (T.staged) { // 안쪽 층은 나누기 전의 온 글을 적는다. 하지 않은 말이 기록에 남지 않게 실제로 본 글로 바꾼다
        const key = body0.slice(0, 24), pool = c.lines.slice(at).concat(P._sayLater || []);
        const L0 = pool.find(l => !steps.includes(l) && l.cls !== 'qtext' && typeof l.t === 'string' && plain(l.t).includes(key));
        if (L0) { if (steps.length) L0.t = v.text; else L0.t = String(L0.t).startsWith('【') ? `【${plain(LIFE.DIR.head(P, v))}】 ${v.text}` : v.text; }
      }
      if (v.notice || !many) { // 읽기만 하는 창: 글이 기록에 없으면 남긴다
        if (body && !has(P, c.lines.slice(Math.max(0, at - 40)), body) && !has(P, (P._sayLater || []), body)) put(c, at, last, [{ t: `【${plain(LIFE.DIR.head(P, v))}】 ${v.text}`, cls: 'qtext', _tt: 1, m }]);
        continue;
      }
      const lab = typeof a === 'string' ? a : i >= 0 ? raw(v.options[i]) : ''; if (!lab) continue;
      const added = c.lines.slice(at).concat(P._sayLater || []).filter(l => !steps.includes(l)), key = bare(lab);
      const L = added.find(l => typeof l.t === 'string' && l.t.startsWith('▸') && plain(l.t).includes(key));
      if (L) { if (L.cls === 'pick' && plain(L.t) === `▸ ${key}` && lab !== key) L.t = `▸ ${lab}`; }
      else if (added.some(l => l.cls === 'pick')) { const p = added.find(l => l.cls === 'pick'); p.t = `▸ ${lab}`; } // 바꿔 보인 꼴(변형)을 골랐는데 엔진은 바탕 글로 적었다
      else put(c, at, last, [{ t: `▸ ${lab}`, cls: 'pick', m }, { t: `고를 수 있던 길: ${shown.join(' · ')}`, cls: 'opts', m }]);
      if (body && !has(P, c.lines.slice(Math.max(0, at - 14)), body) && !has(P, P._sayLater || [], body)) put(c, at, last, [{ t: `【${plain(LIFE.DIR.head(P, v))}】 ${v.text}`, cls: 'qtext', _tt: 1, m }]);
      tidy(c, at);
    }
    return r.value;
  };
  // 화면에는 그 판의 제목을 내보낸다(src/engine/events/director.js DIR.show). 안쪽 층은 모두 갈래 이름으로 물음을 알아보므로 여기, 맨 바깥에서만 바꾼다
  // 대화 판의 말도 여자 주인공의 부름말을 거친다(life.js senseFix)
  const fem = (P, v) => { const q = v && v.talk; if (P.sex === 'f' && q && Array.isArray(q.beats) && LIFE.senseFix) for (const b of q.beats) if (b && typeof b.t === 'string' && /사형|도련님/.test(b.t)) b.t = LIFE.senseFix(P, b.t); return v; };
  const run1 = LIFE.run;
  LIFE.run = function* (P) { const g = run1.apply(this, arguments); let r = g.next(); while (!r.done) r = g.next(yield fem(P, LIFE.DIR.show(P, r.value))); return r.value; };
  // 같은 고름이 사이에 이야기 없이 두 번 적히면(안쪽 층과 이 층이 함께 적은 것) 하나만 남긴다
  function tidy(c, at) {
    const seen = {}; let k = Math.max(0, at - 6);
    while (k < c.lines.length) { const l = c.lines[k], key = l.cls === 'pick' || l.cls === 'opts' ? l.cls + plain(l.t) : null;
      if (key) { if (seen[key] != null) { if (l.cls === 'pick') { c.lines.splice(seen[key], 1); for (const x in seen) if (seen[x] > seen[key]) seen[x]--; seen[key] = k - 1; continue; } c.lines.splice(k, 1); continue; } seen[key] = k; }
      else if (l.cls !== 'qtext') for (const x in seen) delete seen[x];
      k++; }
  }
  function put(c, at, last, ls) { let k = at; if (last && c.lines[at - 1] !== last) { const j = c.lines.indexOf(last); if (j >= 0) k = j + 1; } c.lines.splice(Math.min(k, c.lines.length), 0, ...ls); }
})(typeof window !== 'undefined' ? window : globalThis);
