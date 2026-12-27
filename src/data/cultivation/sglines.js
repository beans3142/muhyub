// 신공의 일맥(2026-12-03 사용자: "천마신공(검/심/신)… 여러 갈래에 걸친 무공"). 세력의 신공·절세를 줏대로, 빠진 갈래(심법·초식·보법)는
// 그 세력에서 가장 높은 등급의 무공으로 채운다. 등급은 바꾸지 않는다(사문 과정·전수 규칙이 그대로 가게). src/engine/events/edge.js EG.family가 읽는다.
// 갈래: 심(심법) · 초(검·도·창·봉·권·장·지 같은 초식) · 보(보법·신법·경공) · 체(외공)
(function (G) {
const A = G.ARTS; if (!A) return;
const GR = ['삼류', '이류', '일류', '상승', '절세', '신공'];
const lab = k => k === '심법' ? '심' : /외공/.test(k) ? '체' : /보법|신법|경공/.test(k) ? '보' : /검|도|창|봉|권|장|지|수|각|편|암기/.test(k) ? '초' : null;
// 손으로 고른 갈래(장르에서 그 문파의 이름난 무공)
const OVR = { shaolin: { 초: '여래신장', 체: '철포삼' } };
const sg = d => d.g === '신공' || d.g === '절세';
const L = {};
for (const f of [...new Set(A.filter(d => sg(d) && d.f !== 'free').map(d => d.f))]) {
  const own = A.filter(d => d.f === f), br = {};
  for (const d of own.filter(sg)) { const l = lab(d.k); if (l && !br[l]) br[l] = d.n; }
  if (!Object.keys(br).length) continue; // 줏대가 싸움 무공이 아닌 곳(기관술 등)은 일맥으로 묶지 않는다
  for (const l of ['심', '초', '보']) if (!br[l]) {
    const c = own.filter(d => lab(d.k) === l).sort((x, y) => GR.indexOf(y.g) - GR.indexOf(x.g) || (y.o === 'fixed') - (x.o === 'fixed'))[0];
    if (c) br[l] = c.n;
  }
  Object.assign(br, OVR[f] || {});
  L[f] = { br, all: [...new Set(Object.values(br).concat(own.filter(sg).map(d => d.n)))] };
}
G.SG_LINES = L;
})(typeof window !== 'undefined' ? window : globalThis);
