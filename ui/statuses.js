(function (G) {
  const L = G.LIFE,
    S = L?.STA,
    C = G.BOUT_CONDITIONS;
  if (!S) return;
  const esc = (s) =>
    String(s ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  // 화면 글에 숫자를 쓰지 않는다: 솜씨·남은 재료·가짓수를 말로
  const skillWord = (v) => v < 1 ? "아직 모른다" : v < 20 ? "서투르다" : v < 45 ? "손에 익어 간다" : v < 75 ? "능숙하다" : "통달했다";
  const stockWord = (n) => n < 1 ? "없음" : n > 10 ? "넉넉하다" : L.nativeN(n) + " 줌";
  const kindWord = (n) => n < 1 ? "없음" : L.nativeN(n) + " 가지";
  S.symptomsHTML = function (P) {
    S.ensure(P);
    const states = Object.entries(P.statuses).filter(
      ([k, s]) =>
        C.catalog[k] &&
        s.power > 0.01 &&
        (!s.trigger || s.triggered || s.known),
    );
    if (!states.length) return "";
    return (
      '<section class="status-card"><h3>몸에 남은 증상</h3>' +
      states
        .map(([k, s]) => {
          const d = C.catalog[k];
          return (
            '<div class="status-line"><b>' +
            esc(s.identified ? d.n : d.symptom) +
            "</b><span>" +
            esc(s.part || "") +
            " · " +
            (s.power >= 2 ? "심함" : s.power >= 1 ? "뚜렷함" : "가벼움") +
            (s.onsetDays > 0 ? " · 아직 발현하지 않은 기운" : "") +
            "</span></div>"
          );
        })
        .filter(
          (_, i) => states[i][1].known !== false || states[i][1].onsetDays <= 0,
        )
        .join("") +
      '<p>원인을 모르는 증상은 감별이 필요하다. 지혈·해독·해혈은 서로 다른 처치다.</p><button data-toxic="diagnose">증상을 살핀다</button><button data-toxic="treat">처치 일정을 잡는다</button></section>'
    );
  };
  S.html = function (P) {
    const t = S.ensure(P),
      stock = Object.entries(t.stock).filter(([, n]) => n > 0);
    return (
      S.symptomsHTML(P) +
      '<section class="status-card"><h3>독낭과 약재</h3><p>독을 다루는 솜씨 · ' +
      skillWord(S.skill(P)) +
      "<br>약초 " +
      stockWord(t.materials.herb) +
      " · 독성 재료 " +
      stockWord(t.materials.venom) +
      " · 광물 재료 " +
      stockWord(t.materials.mineral) +
      '</p><div class="status-stock">' +
      (stock
        .map(([id, n]) => {
          const antidote = id.startsWith("antidote_"),
            key = antidote ? id.slice(9) : id,
            p = C.byPoison[key],
            known = t.identified.includes(key) || t.recipes.includes(key);
          return (
            "<div><b>" +
            esc(
              p
                ? known
                  ? p.n + (antidote ? " 해약" : "")
                  : "이름 모를 봉한 독물"
                : "해독 약재",
            ) +
            "</b> " +
            L.nativeN(n) +
            " 번 쓸 것" +
            "<small>" +
            esc(
              p && known
                ? antidote
                  ? "해약 · 복용"
                  : C.catalog[p.state].n +
                    " · " +
                    p.routes
                      .map(
                        (r) =>
                          ({
                            needle: "침·암기",
                            contact: "접촉",
                            ingest: "섭취",
                            inhaled: "흡입",
                          })[r],
                      )
                      .join(" / ") +
                    " · " +
                    (p.trigger
                      ? {
                          qi: "운기할 때 발현",
                          exertion: "몸을 쓸 때 발현",
                          pulse: "시전자의 고독 발작",
                        }[p.trigger]
                      : p.onset
                        ? "잠복 뒤 발현"
                        : "침투 뒤 발현")
                : "성질을 모르는 표본",
            ) +
            "</small>" +
            (antidote
              ? '<button data-toxic="antidote:' +
                esc(id) +
                '">해약 사용 일정</button>'
              : "") +
            "</div>"
          );
        })
        .join("") || "<span>봉한 독물이 없다.</span>") +
      "</div><details><summary>감별·조제·처치·운독·제압 수련</summary><p>" +
      [
        ["identify", "감별"],
        ["brew", "조제"],
        ["medicine", "처치"],
        ["delivery", "운독"],
        ["control", "제압"],
      ]
        .map(
          ([k, n]) =>
            n +
            " " +
            skillWord(k === "control" ? t.mastery[k] : S.skill(P, k)),
        )
        .join(" · ") +
      '</p></details><div class="status-tools"><button data-toxic="collect">독초·독충 수집</button><button data-toxic="research">표본 감별·연구</button><button data-toxic="">독학·처치 선택</button></div><details><summary>처방과 표본 · ' +
      (t.recipes.length || t.samples.length
        ? "처방 " + kindWord(t.recipes.length) + " · 표본 " + kindWord(t.samples.length)
        : "아직 없다") +
      "</summary>" +
      t.samples
        .map(
          (s) =>
            "<p>" +
            esc(s.identified ? C.byPoison[s.id]?.n : "미확인 표본") +
            " · " +
            esc(G.PLACES2?.[s.where]?.n || "거둔 곳을 기록했다") +
            "</p>",
        )
        .join("") +
      t.recipes
        .map(
          (id) =>
            "<p>" +
            esc(C.byPoison[id]?.n || id) +
            ' <button data-toxic="brew:' +
            esc(id) +
            '">조제 일정</button><button data-toxic="brew:antidote_' +
            esc(id) +
            '">해약 조제 일정</button></p>',
        )
        .join("") +
      '</details><small>수집·연구·조제는 한 달에 한 번, 재료와 취급 숙련이 필요하다. 다음 행동 일정에 넣는다.</small><p role="status" data-toxic-pending>' +
      (String(P.pending || "").startsWith("toxicology")
        ? "다음 일정에 독학과 처치를 준비했다."
        : "") +
      "</p></section>"
    );
  };
  const style = document.createElement("style");
  style.textContent =
    ".status-card{border:1px solid #adba99;border-radius:8px;padding:16px;margin:12px 0;background:#f6f3e9;color:#344934}.status-card h3{margin:0 0 10px;font-size:17px}.status-card p,.status-card small{font-size:13px;line-height:1.7}.status-line{display:flex;justify-content:space-between;gap:12px;border-bottom:1px solid #ddd8c6;padding:8px 0;flex-wrap:wrap}.status-line span{font-size:12px;color:#665d4e}.status-card button{border:1px solid #89967a;background:#fffdf4;padding:7px 10px;border-radius:5px;cursor:pointer;margin:3px;color:#314831;font:inherit;font-size:13px}.status-tools{display:flex;flex-wrap:wrap}.status-stock>div{padding:7px;border-bottom:1px solid #ddd8c6}.status-card details{margin-top:12px}";
  document.head.appendChild(style);
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-toxic]");
    if (!b) return;
    const P = G.Game?.P || (typeof Game !== "undefined" ? Game.P : null);
    if (!P) return;
    P.pending = "toxicology" + (b.dataset.toxic ? ":" + b.dataset.toxic : "");
    for (const q of document.querySelectorAll("[data-toxic-pending]"))
      q.textContent = "다음 행동 일정에 넣었다. 진행하면 이 일을 먼저 살핀다.";
  });
})(typeof window !== "undefined" ? window : globalThis);
