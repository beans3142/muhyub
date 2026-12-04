// 무공 이름의 격(2026-12-04 사용자: 삼류 무공에 '천마'가 붙었다). '천마'는 천마신교의 정수에만 붙는 이름이다.
// 삼류·이류 무공의 '천마'는 교도들이 흔히 익히는 마공다운 이름(혈마·흑마·귀마·적마·마령)으로 바꾼다. 이름이 겹치면 다음 것을 쓴다
(function (G) {
  if (!G.ARTS) return;
  const PRE = ['흑마', '혈마', '귀마', '적마', '마령'], have = new Set(G.ARTS.map(a => a.n));
  let h = 0;
  for (const a of G.ARTS) {
    if (!/천마/.test(a.n) || !/^(삼류|이류)$/.test(a.g)) continue;
    for (let k = 0; k < PRE.length; k++) { const nn = a.n.replace('천마', PRE[(h + k) % PRE.length]); if (!have.has(nn)) { have.delete(a.n); have.add(nn); a.n = nn; break; } }
    h++;
  }
})(typeof window !== 'undefined' ? window : globalThis);
