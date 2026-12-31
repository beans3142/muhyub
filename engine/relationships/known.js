// 통성명(docs/rules/events.md E9). 처음 보는 사람은 이름과 출신을 모른다.
// 물음의 상대(q.who)가 모르는 사람이면 글·선택지·기록에서 이름을 눈에 보이는 모습(「젊은 사내」)으로 바꾼다.
// 말 속에 이름이 나오거나 이름을 밝히는 글이 있으면 거기서부터 이름으로 부른다. 인연으로 남는 사람은 그때 이름을 안다.
// 기억은 P._kn[이름] = { a: 부르는 말, ok: 아는가, q: 이름이 나온 말 }. 이름표의 ???는 화면(v2/index.html unkName)이 이것을 보고 그린다.
(function (G) {
  'use strict';
  const LIFE = G.LIFE; if (!LIFE) return;
  const I = () => LIFE._in, esc = s => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), plain = s => String(s == null ? '' : s).replace(/<[^>]+>/g, '').replace(/[\u2060\u2063]/g, '');
  const bat = w => { const c = w.charCodeAt(w.length - 1) - 0xAC00; return c >= 0 && c < 11172 ? c % 28 : 0; };
  // 한동네·한집안에서 늘 보는 얼굴은 이름을 안다
  const NEAR = /옆집|이웃|동무|동료|한방|마을|골목대장|우물지기|우리 |촌장|훈장|유모|행수|사[형제저매숙백고조]|스승|사부|장문|가주|교주|방주|맹주|궁주/;
  // 옷차림이나 하는 일로 알 수 있는 사람은 그 일로 부른다
  const SEEN = /^(늙은 |젊은 |떠돌이 |복면 |복면한 )?(소작인|주모|상인|장사꾼|장수|의원|약장수|약초꾼|거지|산적|수적|마적|졸개|두목|산적 두목|포쾌|관병|포졸|하인|하녀|사공|농부|나무꾼|사냥꾼|살수|자객|괴한|점소이|대장장이|기녀|악사|점쟁이|승려|도사|아이|노인|거간꾼)$/;
  const NEWS = /^(<b>가까운 일<\/b>|가까운 일|세상|강호 소문|그 철에 들린)/;
  const CALLED = /교류전|비무대회|무림대회|용봉/; // 이름을 불러 세우는 자리
  function look(P, n) {
    const r = plain(n.role || ''); if (SEEN.test(r) || P.walks && /의 고수$/.test(r) /* 전장에서 맞선 적장이 「여인」으로만 적혔다(2026-12-31 손 플레이) */) return r;
    const f = n.fid && I().facDef(n.fid), a = n.age == null ? 35 : n.age, w = n.sex === 'f';
    if (f && f.rel === '불') return w ? '비구니' : a >= 55 ? '늙은 스님' : '스님';
    if (f && f.rel === '도') return a >= 55 ? '늙은 도사' : '도사';
    return a < 15 ? (w ? '여자아이' : '사내아이') : a < 30 ? (w ? '젊은 여인' : '젊은 사내') : a < 55 ? (w ? '여인' : '사내') : w ? '노파' : '노인';
  }
  function isKnown(P, n) {
    if ((P.bonds || []).includes(n) || (P.bonds || []).some(b => b.name === n.name) || (n.rels || []).length || n.family || n.v2id || n.legend || n.known || n.beast || n.captive || /수배|흉적|표적/.test(n.role || '')) return true; // 방에 이름이 적힌 사람은 이름을 안다
    if (n.epithet && (n.intel || n.fame >= 500000)) return true; // 얼굴이 곧 이름인 고수
    if (P.member && n.fid === P.member.fid || NEAR.test(n.role || '') || P.walks && /^형제/.test(n.role || '') /* 제 형이 헤어지면서 이름을 알려 주었다(2026-12-31 손 플레이) */ || n.name === n.role) return true;
    return (P.log || []).some(c => c.lines.some(l => { const t = String(l.t); return t.includes(n.name) && !NEWS.test(t); })); // 소문으로 이름만 들은 사람은 얼굴을 모른다
  // 앞서 이름이 나온 사람
  }
  // 따옴표는 앞에서부터 짝을 지어 본다. 짝을 무시하면 두 대사 사이의 「곽경이 품을 안고」를 대사 속에 나온 이름으로 읽는다(2026-12-31 손 플레이)
  const heard = (t, nm) => { let q = null; const re = /"[^"]*"|“[^”]*”/g, s = t.replace(/<[^>]*>/g, x => ' '.repeat(x.length)); for (let x; (x = re.exec(s));) if (x[0].includes(nm)) { q = x; break; } const m = told(nm).exec(t); return !q ? m : !m || q.index <= m.index ? q : m; };
  const told = nm => new RegExp(`이름은 ${esc(nm)}|이름이 ${esc(nm)}|이름을 물으니 ${esc(nm)}|${esc(nm)}(?:이라|라)(?:고| 했| 하)`);
  // 이름(앞에 붙은 소속·배역까지)을 부르는 말로 바꾸고 조사를 맞춘다
  const PT = { 이: '이가', 가: '이가', 은: '은는', 는: '은는', 을: '을를', 를: '을를', 과: '과와', 와: '과와' };
  function swap(t, st, nm) {
    const lead = [st.o && `(?:${esc(st.o)}(?:의|에서 온)? )?`, st.r && `(?:${esc(st.r)}(?:인)? )?`, '(?:「[^」]{1,8}」 )?'].filter(Boolean).join('');
    const re = new RegExp(`(?<![가-힣])${lead}${esc(nm)}(이었다|였다|이라|라|이다|다(?=[.])|으로|로|이나|나|이|가|은|는|을|를|과|와)?(?=$|[^가-힣]|에게|의|도|만|께|한테|부터|까지|에|보다)`, 'g'), b = bat(st.a);
    // 「서리 김가」「아이 염세표」처럼 하는 일이 바로 앞에 있으면 이름만 뺀다
    t = t.replace(new RegExp(`((?:^|[^가-힣])(?:[가-힣]{0,4})(?:아이|인부|서리|포졸|흉적|도적|상인|장수|무사|무인|노인|사내|여인|일꾼|주인|하인|처녀|총각|맏아들|거지|의원|교도|졸개|사냥꾼|기녀)) ${esc(nm)}(이었다|였다|이|가|은|는|을|를|과|와)?(?=$|[^가-힣]|에게|의|도|만|한테)`, 'g'), (m, w, j) => { const k = bat(w); return w + (!j ? '' : PT[j] ? PT[j][k ? 0 : 1] : k ? '이었다' : '였다'); });
    if (!t.includes(nm)) return t;
    if (/^(노인|아이|사내|여인|의원)$/.test(st.a)) t = t.replace(new RegExp(`${esc(nm)}(?= ${st.a})`, 'g'), '\u0001').replace(/\u0001 /g, ''); // 「엽산 노인은」의 이름을 가리면 「노인 노인은」이 되었다(2026-12-31)
    return t.replace(re, (m, j) => { if (!j) return st.a; if (PT[j]) return st.a + PT[j][b ? 0 : 1];
      if (j === '으로' || j === '로') return st.a + (b && b !== 8 ? '으로' : '로'); if (/^(이나|나)$/.test(j)) return st.a + (b ? '이나' : '나');
      if (/였다|이었다/.test(j)) return st.a + (b ? '이었다' : '였다'); if (/라$/.test(j)) return st.a + (b ? '이라' : '라'); return st.a + (b ? '이다' : '다'); });
  }
  // 이 글에서 이름이 나오는 첫 자리 앞까지만 가린다
  function mask(t, st, nm, learn) {
    if (typeof t !== 'string' || !t.includes(nm)) return t;
    if (st.ok) { const i = st.q ? t.indexOf(st.q) : -1; return i > 0 ? swap(t.slice(0, i), st, nm) + t.slice(i) : t; }
    const m = heard(t, nm); if (!m) return swap(t, st, nm);
    if (learn) { st.ok = 1; st.q = m[0].slice(0, 60); }
    return swap(t.slice(0, m.index), st, nm) + t.slice(m.index);
  }
  const setLab = (o, f) => { if (Array.isArray(o)) { for (const i of [0, 1]) if (typeof o[i] === 'string') o[i] = f(o[i]); } return o; };
  const KN = LIFE.KN = {
    // 이름표에 ???를 달 사람인가. seen: 지금까지 넘긴 글(그 안에서 이름이 나왔으면 안다)
    hid: (P, name, seen) => { const st = P && P._kn && P._kn[name]; return !!st && (!st.ok || (seen != null && !seen.includes(name))); },
    alias: (P, name) => { const st = P && P._kn && P._kn[name]; return st ? st.a : null; },
    look, isKnown, mask,
  };
  const about = (q, nm) => !!q && !!q.ask && ((q.who || q.npc || {}).name === nm || `${q.ask} ${q.text} ${(q.options || []).map(o => Array.isArray(o) ? o[0] : '').join(' ')}`.includes(nm));
  function sweep(P, from, q) { // 새로 적힌 기록에서도 가린다
    const kn = P._kn; if (!kn) return; const names = Object.keys(kn).filter(k => !kn[k].ok || kn[k].y === P.year); if (!names.length) return;
    for (const nm of names) { const st = kn[nm];
      for (let c = from.c; c < P.log.length; c++) { const L = P.log[c].lines; for (let i = c === from.c ? from.l : 0; i < L.length; i++) L[i].t = mask(L[i].t, st, nm, true); }
      if (st.ok) continue;
      const b = (P.bonds || []).find(x => x.name === nm); if (!b || b._nm) continue; // 인연으로 남으면 이름을 안다. _nm: 아직 이름을 밝히지 않은 사람(생업 장면이 끝날 때 풀린다, data/evl/tradea.js)
      // 걷는 화면: 아직 그 사람과 마주 앉아 있는데 「헤어지기 전에」라고 하지 않는다. 전에 만난 사람이 다시 나온 것이면 그때 이름을 들은 것으로 친다(2026-12-31 손 플레이)
      if (P.walks && about(q, nm)) { if (st.y !== P.year) { st.ok = 1; b._nm = 0; } continue; }
      st.ok = 1; st.told = 1; const J = I().J, foe = (b.rels || []).some(r => /원수|앙금|원한/.test(r)), ra = nm + (bat(nm) ? '이라' : '라');
      if (P.alive) I().say(P, b.alive === false ? `나중에야 이름이 ${ra}는 것을 알았다.` : foe ? `뒤에 물어서 이름이 ${ra}는 것을 알았다.` : `${J(st.a, '은는')} 헤어지기 전에 이름을 ${ra}고 했다.`, 'bond', P.month);
    }
  }
  const pos = P => { const c = Math.max(0, (P.log || []).length - 1); return { c, l: P.log && P.log[c] ? P.log[c].lines.length : 0 }; };
  KN.wrap = function* (P, g) {
    let at = pos(P), r = g.next();
    while (!r.done) {
      const q = r.value; sweep(P, at, q);
      if (q && q.ask && P.age >= 3) {
        const n = q.who || q.npc;
        if (n && n.name && n.name.length >= 2 && !(P._kn || {})[n.name] && !CALLED.test(plain(q.fam || q.ask)) && !isKnown(P, n)) (P._kn || (P._kn = {}))[n.name] = { a: look(P, n), o: n.org || '', r: plain(n.role || ''), y: P.year };
        for (const nm of Object.keys(P._kn || {})) { const st = P._kn[nm]; if (st.ok) continue;
          if (!P.walks && (P.bonds || []).some(b => b.name === nm && !b._nm)) { st.ok = 1; continue; }
          q.ask = mask(q.ask, st, nm); q.text = mask(q.text, st, nm, true);
          if (!st.ok && Array.isArray(q.options)) q.options.forEach(o => setLab(o, t => mask(t, st, nm))); }
      }
      at = pos(P); const a = yield q; r = g.next(a);
    }
    sweep(P, at); return r.value;
  };
  const run0 = LIFE.run;
  LIFE.run = function* (P) { return yield* KN.wrap(P, run0.apply(this, arguments)); };
})(typeof window !== 'undefined' ? window : globalThis);
