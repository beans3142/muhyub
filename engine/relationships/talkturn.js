// 말 주고받기(2026-12-24 사용자: 나와 대화하는 느낌이 없고 정해진 대사만 나온다. 누를 것이 너무 많다)
// 대본의 시작 글은 상대의 말과 「내가 말했다. "…"」가 끝까지 이어져, 고르기도 전에 내가 할 말을 다 해 버렸다.
// 여기서 내 말 앞에서 글을 끊는다. 상대의 첫 말까지만 보이고, 내 말은 선택지 한 자리가 된다. 고르면 상대가 그 말에 답하고 다시 묻는다.
// 바로 움직이는 길은 처음부터 함께 서므로 말을 건네지 않고 끝내도 된다. 아직 나오지 않은 것을 가리키는 길은 그 이야기가 나온 뒤에 선다.
(function (G) {
  const LIFE = G.LIFE; if (!LIFE) return;
  const TT = LIFE.TT = {};
  const plain = t => String(t == null ? '' : t).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const lab = o => plain(Array.isArray(o) ? o[0] : o);
  const ME = /^(그래서 |그러자 |결국 |잠시 뒤 |마침내 )?(내가|나는|나도|내 쪽에서)(?=\s)/;
  const OTHER = /[가-힣]+ ?(자|니|는데|더니|며|고|전에|까지|사이|동안|순간),? [^.]*[가-힣}](이|가|은|는) [^.]*(말|물|답|외치|외쳤|소리|웃|중얼|속삭|덧붙|이었|손뼉|혀를|끄덕|저었|돌아보|흔들|멈추|멈췄|불렀|불러|막아|막았|붙잡|노려|가슴을 쳤|굳었|숨)/; // 「내가 문을 열자 노인이 말했다.」는 노인의 말이다
  const MUTTER = /혼잣말|중얼|속으로|생각했다|혼자 말/;
  const ALONE = /혼잣말로|속으로|생각했다/;
  // 글을 [처음 글, {me, reply}, …]로 나눈다. 나눌 것이 없으면 null
  TT.split = function (text) {
    const main = String(text || ''); if ((main.match(/"/g) || []).length % 2) return null;
    const tok = main.match(/"[^"]*"|“[^”]*”|[^"“”]+/g) || [], isQ = t => /^["“]/.test(t);
    const segs = [{ t: '' }]; let cur = segs[0], cut = false;
    for (let i = 0; i < tok.length; i++) {
      const t = tok[i], n = tok[i + 1];
      if (!isQ(t) && n && isQ(n)) {
        const xs = t.split(/(?<=[.!?…])\s+/).filter(x => x.trim()), last = (xs[xs.length - 1] || '').trim();
        if (ME.test(last) && /[.…]$/.test(last) && !OTHER.test(last) && !/^[가-힣]/.test(tok[i + 2] || '')) {
          const head = xs.slice(0, -1).join(' '); cur.t = (cur.t + ' ' + head).trim();
          if (cur === segs[0] && plain(cur.t).length < 8) { cur.t = `${cur.t} ${last} ${n}`.trim(); i++; continue; } // 앞에 아무 글도 없으면 끊을 데가 없다
          cur = { me: n, by: last, alone: ALONE.test(last), t: '' }; segs.push(cur); i++; continue;
        }
      }
      cur.t += (cur.t && !/\s$/.test(cur.t) ? ' ' : '') + t.trim();
    }
    // 답이 없는 말·혼잣말은 선택지로 세우지 않는다
    for (let i = segs.length - 1; i >= 1; i--) { const s = segs[i], p = segs[i - 1]; if (!plain(s.t) || (s.alone && !/["“]/.test(s.t))) { p.t = (p.t + ' ' + (s.alone ? `${s.by} ${s.me} ` : '') + s.t).trim(); segs.splice(i, 1); cut = true; } }
    return segs.length > 1 || cut ? segs : null; // 답이 없는 내 말만 있었으면 그 말을 뺀 글 하나가 남는다
  };
  const JOSA = /(에게서|에게|에서|으로|까지|부터|이라고|라고|이라|하고|처럼|보다|을|를|이|가|은|는|의|에|로|와|과|도|만)$/;
  const stems = s => s.replace(/[^가-힣 ]/g, ' ').split(/\s+/).map(x => x.replace(JOSA, '')).filter(x => x.length >= 2);
  // 한 글자 이름(닭·소·술…)도 그것이 나온 뒤에야 가리킬 수 있다. 「소」가 「소리」에 걸리지 않게 앞뒤를 본다
  const ONE = '(닭|소|개|말|범|곰|뱀|쥐|술|약|돈|배|꽃|책|불|끈|실)', TAIL = '(을|를|이|가|은|는|의|에|로|와|과|도|만|인지|에게)', ones = s => [...s.matchAll(new RegExp(`(?:^|[^가-힣])${ONE}(?=${TAIL}(?:[^가-힣]|$))`, 'g'))].map(m => m[1]);
  const ASKS = /[?]["”]|(주게|주시오|다오|주십시오|주세요|하세|합시다|하자|어라|아라|거라|해라|내놔|나와)[.!]?["”]/;
  const EXIT = /지나친|물러|거절|사양|모른 척|떠난다|자리를 (피|뜬)|돌아선|그만둔|피한다|흘려|웃어넘/;
  // 이 길이 몇 번째 글부터 말이 되는가
  function needAt(o, segs, tailAsk) {
    const l = lab(o); let k = 0;
    for (const w of stems(l)) { const i = segs.findIndex(s => s.t.includes(w)); if (i > k) k = i; }
    for (const w of ones(l)) { const re = new RegExp(`(^|[^가-힣])${w}([^가-힣]|${TAIL}|까지|발목|한 )`), i = segs.findIndex(s => re.test(s.t)); if (i > k) k = i; }
    if (tailAsk && !EXIT.test(l)) k = segs.length - 1; // 마지막에 상대가 묻는 말에 답하는 길들
    return k;
  }
  const clip = q => { const x = q.slice(1, -1).trim(); if (x.length <= 64) return `"${x}"`; const ss = x.split(/(?<=[.!?…])\s+/); let r = ss[0]; for (let i = 1; i < ss.length && (r + ' ' + ss[i]).length <= 64; i++) r += ' ' + ss[i]; return `"${r}"`; };
  // 물음 하나를 말 주고받기로 치른다. 돌려주는 값은 처음 물음의 선택지 자리
  // 글에 나오지 않은 벗을 끌어들이는 길은 세우지 않는다(「조장풍과 어깨를 붙이고 나란히 선다」인데 조장풍이 그 자리에 있다는 말이 없었다)
  function here(P, v) {
    if (v._here || v.stake !== 2 || v.options.length < 3) return null; // 여러 층으로 쓴 사건(engine/events/act.js)
    const s = plain(v.text), seen = LIFE._seenAsk && LIFE._seenAsk.P === P && LIFE._seenAsk.a === v.ask ? LIFE._seenAsk.t : '';
    const gone = l => (P.bonds || []).some(b => b && b.name && b.name.length >= 2 && b.name !== v._call /* 사람을 보내 부르거나 찾아가는 길(engine/events/means.js) */ && b !== v.who && b !== v.npc && !s.includes(b.name) && !seen.includes(b.name) && new RegExp(`(^|[ "“])${b.name}(이|가|은|는|을|를|과|와|에게|의)[ ,]`).test(l));
    const ix = v.options.map((o, i) => i).filter(i => !gone(lab(v.options[i]))).filter((i, k, l) => !LIFE.RPT || !l.slice(0, k).some(j => LIFE.RPT.same(lab(v.options[i]), lab(v.options[j])))); // 같은 뜻의 길도 하나만
    return ix.length >= 2 && ix.length < v.options.length ? ix : null;
  }
  TT.ask = function* (P, v, note) {
    const at0 = P.auto || v.input || v.notice ? null : here(P, v);
    if (at0) { const T = yield* TT.ask(P, Object.assign({}, v, { options: at0.map(i => v.options[i]), _here: 1 }), note); return Object.assign(T, { a: Number.isInteger(T.a) && at0[T.a] != null ? at0[T.a] : T.a }); }
    // 고른 수의 결과 끝에 답 없이 매달린 내 말은 내가 고른 말이 아니다. 그 말만 빼고 묻는다
    if (!LIFE.AUTO.delegated(P) && v._after && typeof v.text === 'string' && !/<div/.test(v.text)) { const g = TT.split(v.text); if (g && g.length === 1 && plain(g[0].t).length >= 8) return { a: yield Object.assign({}, v, { text: g[0].t }), v }; }
    if (P.auto || v.input || v.notice || v.sub === true || v.noVar || v._act || v.options.some(o => /…$|^←/.test(lab(o))) || typeof v.text !== 'string' || !v.options.length) return { a: yield v, v };
    const si = v.text.search(/<div class="sense">/), main = si >= 0 ? v.text.slice(0, si) : v.text, sense = si >= 0 ? v.text.slice(si) : '';
    if (/<(?!\/?b\b)[a-z]/i.test(main)) return { a: yield v, v };
    const segs = TT.split(main); if (!segs) return { a: yield v, v };
    const tail = segs[segs.length - 1].t.trim(), tailAsk = /[?]["”]\s*$/.test(tail) && !ASKS.test(segs[0].t);
    const at = v.options.map(o => needAt(o, segs, tailAsk)), word = v.options.map(o => needAt(o, segs, false));
    let k = 0, text = segs[0].t;
    for (;;) {
      const left = k < segs.length - 1; let ix = v.options.map((o, i) => i).filter(i => at[i] <= k);
      // 아직 움직일 길이 없어도 내 말을 대신 해 버리지 않는다. 자리를 뜨는 길이 있으면 그것과, 없으면 내 말 하나만 세운다(2026-12-24 사용자: 내 대사는 내가 고른 때에만 나온다)
      if (left && !ix.length) ix = v.options.map((o, i) => i).filter(i => EXIT.test(lab(v.options[i]))).slice(0, 1);
      // 외길 말을 두 번 잇달아 누르게 하지 않는다. 한 번 말을 섞었으면 이미 나온 것만 가리키는 길은 연다
      if (left && !ix.length && k > 0) ix = v.options.map((o, i) => i).filter(i => word[i] <= k);
      if (left && ix.length > 3) { const drop = ix.filter(i => !EXIT.test(lab(v.options[i]))).pop(); ix = ix.filter(i => i !== (drop == null ? ix[ix.length - 1] : drop)); }
      const say = left ? clip(segs[k + 1].me) : '', q = Object.assign({}, v, { text: k === 0 || !left && text === '' ? text + sense : text, options: ix.map(i => v.options[i]).concat(left ? [[say, '']] : []), _tt: k, _ttFull: main }, k ? { gist: '', lead: undefined } : {});
      if (!left && k === 0) q.text = text + sense;
      const a = yield q;
      if (!Number.isInteger(a) || a < ix.length) return { a: Number.isInteger(a) ? ix[a] : a, v: q, staged: true };
      if (note) note(q, a);
      const s = segs[++k]; text = s.t;
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);
