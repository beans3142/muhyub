// 출생 연도의 시대별 인구 가중(design.md 1장, 2026-12-07).
// 시작점 목록 G.STARTS는 세기마다 개수가 고르지 않다(1100년대 61곳, 1800년대 14곳). 예전에는 그 목록에서 고르게 뽑아
// 시작점이 많은 송·금 시대에 많이 태어났다. 이제 "그해 중국 땅에 산 사람 수 × 그 시작점이 맡는 햇수"로 뽑는다.
// 인구(백만 명)는 현대 학자들의 재구성 추정치를 둥글게 잡았다(docs/검산-기록-2026-12-07.md 「출생 연도 가중」, 위키백과
// Population history of China 표). 호적 수치는 실제보다 적어서 쓰지 않는다. 사이 해는 직선으로 잇는다.
// 900년 이후 세기별 출생 비율(예전 고르게 → 지금): 1100년대 16.0→10.6%, 1200년대 14.7→8.9%, 1600년대 10.2→13.0%, 1700년대 8.9→19.8%, 1800~1840년 3.7→10.8%.
(function () {
  const LIFE = (typeof window !== 'undefined' ? window : globalThis).LIFE;
  if (!LIFE) return;
  const POP = [[-500, 20], [-221, 30], [2, 58], [157, 56], [280, 16], [400, 25], [609, 46], [755, 60], [850, 52], [960, 45], [1006, 60], [1100, 110], [1200, 140], [1290, 75], [1351, 90], [1393, 65], [1400, 81], [1500, 110], [1550, 145], [1600, 160], [1650, 140], [1700, 160], [1750, 225], [1800, 330], [1840, 410]];
  function popAt(y) {
    if (y <= POP[0][0]) return POP[0][1];
    for (let i = 1; i < POP.length; i++) if (y <= POP[i][0]) { const [y0, p0] = POP[i - 1], [y1, p1] = POP[i]; return p0 + (p1 - p0) * (y - y0) / (y1 - y0); }
    return POP[POP.length - 1][1];
  }
  // 시작점이 맡는 햇수: 앞뒤 시작점과의 거리 절반씩(같은 해에 시작점이 여럿이면 나눠 갖는다). 끝은 10년으로 둔다
  function weights(starts) {
    const ys = [...new Set(starts.map(s => s.y))].sort((a, b) => a - b), span = {}, cnt = {};
    for (const s of starts) cnt[s.y] = (cnt[s.y] || 0) + 1;
    ys.forEach((y, i) => { const lo = i ? (y - ys[i - 1]) / 2 : 5, hi = i < ys.length - 1 ? (ys[i + 1] - y) / 2 : 5; span[y] = Math.min(60, lo + hi); });
    return starts.map(s => { const p = popAt(s.y); return span[s.y] / cnt[s.y] * p; });
  }
  function pick(P, starts) {
    if (!starts || !starts.length) return null;
    const w = weights(starts), tot = w.reduce((a, b) => a + b, 0);
    let t = P.R() * tot;
    for (let i = 0; i < starts.length; i++) if ((t -= w[i]) <= 0) return starts[i];
    return starts[starts.length - 1];
  }
  LIFE.POP = { popAt, weights, pick, table: POP };
})();
