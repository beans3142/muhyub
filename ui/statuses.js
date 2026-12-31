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
  // 눌러 둔 일이 무엇이고 언제 하는지 그 자리에서 답한다(2026-12-31 플레이 피드백: 두 번 눌러도 결과나 예약 확인이 보이지 않았다)
  const NEXT9 = (p) => ({ treat: "곧 자리를 잡고 몸을 다스린다. 어디부터 손댈지는 그때 고른다.", collect: "곧 독초를 거두러 나간다.", research: "곧 거둔 것을 펼쳐 놓고 살핀다.", diagnose: "곧 몸을 살핀다." }[String(p).split(":")[1]] || "곧 이 일을 한다.") + (G.V4 ? " 한 달을 머물면 그달에 한다." : "");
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
      '<p>까닭을 모르는 증상은 먼저 살펴야 한다. 상처와 독과 막힌 혈은 다스리는 법이 서로 다르다.</p><button data-toxic="diagnose">증상을 살핀다</button><button data-toxic="treat">처치한다</button><p role="status" data-toxic-pending>' + (String(P.pending || "").startsWith("toxicology") ? NEXT9(P.pending) : "") + "</p></section>"
    );
  };
  // 독 장부(2026-12-27 개편): 숫자와 「운독·제압」 같은 말 대신, 무엇을 아는지·무엇을 가졌는지·몸에 무엇이 남았는지를 사람 말로 적는다.
  //  하는 일 단추는 그대로 다음 달 일정에 들어간다(engine/life.js doAction → LIFE.STA.manage).
  S.html = function (P) {
    const t = S.ensure(P), PO = L.POISON;
    if (!PO) return S.symptomsHTML(P);
    const r = PO.rows(P), btn = (k, n, d) => '<button data-toxic="' + k + '">' + esc(n) + "</button>" + (d ? '<small>' + esc(d) + "</small>" : "");
    const sec = (h, body, note) => body ? '<section class="status-card"><h4 class="st-h">' + h + "</h4>" + body + (note ? "<p>" + note + "</p>" : "") + "</section>" : "";
    const mine = r.known.length
      ? '<div class="status-stock">' + r.known.map((k) =>
          "<div><b>" + esc(k.n) + "</b><small>" + esc(k.how) + (k.cook ? " · 손수 빚을 줄 안다" : " · 알아보기만 한다") + "</small></div>").join("") + "</div>"
      : "<p>아직 이름을 아는 독이 없다. 약초를 거두어 살피는 데서 시작한다.</p>";
    const held = r.held.length
      ? '<div class="status-stock">' + r.held.map((x) =>
          "<div><b>" + esc(x.known ? x.n : "이름 모를 봉한 것") + "</b> " + esc(L.nativeN(x.count)) + " 번 쓸 것" +
          "<small>" + esc(x.cure ? "몸에 든 것을 푼다" : x.known ? "봉해 두었다. 쓰면 남는다" : "성질을 아직 모른다") + "</small>" +
          (x.cure ? btn("antidote:" + x.id, "이 해약을 쓴다") : "") + "</div>").join("") + "</div>"
      : "";

    const todo = '<div class="status-tools">' +
      btn("collect", "산과 들에서 약초와 독충을 거둔다") +
      (t.materials.herb >= 1 ? btn("research", "거둔 것을 하나씩 살펴본다") : "") +
      (r.known.some((k) => k.cook) ? btn("", "빚거나 처치할 것을 고른다") : "") +
      "</div>";
    return (
      S.symptomsHTML(P) +
      '<section class="status-card"><h4 class="st-h">독과 약을 다루는 솜씨</h4><p>' + esc(r.word) + (r.why ? " · " + esc(r.why) : "") +
      (r.mats.length ? "<br>가진 재료 · " + esc(r.mats.join(" · ")) : "<br>가진 재료가 없다") + "</p>" + todo +
      (t.materials.herb < 1 ? "<p>살펴볼 재료가 없다. 먼저 거두어야 한다.</p>" : "") + "</section>" +
      sec("내가 아는 독", mine, r.samples.length ? "거둔 것 가운데 " + esc(r.samples.filter((s) => /모르는/.test(s.n)).length ? "아직 이름을 모르는 것이 있다" : "이름을 다 적어 두었다") : "") +
      sec("봉해 둔 것", held) +
      '<p role="status" data-toxic-pending>' + (String(P.pending || "").startsWith("toxicology") ? NEXT9(P.pending) : "") + "</p>"
    );
  };
  const style = document.createElement("style");
  style.textContent =
    ".status-card{border:1px solid #adba99;border-radius:8px;padding:16px;margin:12px 0;background:#f6f3e9;color:#344934}.status-card h3{margin:0 0 10px;font-size:17px}.status-card p,.status-card small{font-size:13px;line-height:1.7}.status-line{display:flex;justify-content:space-between;gap:12px;border-bottom:1px solid #ddd8c6;padding:8px 0;flex-wrap:wrap}.status-line span{font-size:12px;color:#665d4e}.status-card button{border:1px solid #89967a;background:#fffdf4;padding:7px 10px;border-radius:5px;cursor:pointer;margin:3px;color:#314831;font:inherit;font-size:13px}.status-tools{display:flex;flex-wrap:wrap}.status-stock>div{padding:7px;border-bottom:1px solid #ddd8c6}.status-card details{margin-top:12px}.status-card h4.st-h{margin:0 0 8px;font:700 15px/1.4 var(--serif,\"Gowun Batang\",serif);color:#314831}.bg-x .status-card h4.st-h{color:#3a2d1e}.status-stock>div b{display:block}.status-stock>div small{display:block;font-size:12.5px;color:#665d4e;line-height:1.6}";
  document.head.appendChild(style);
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-toxic]");
    if (!b) return;
    const P = G.Game?.P || (typeof Game !== "undefined" ? Game.P : null);
    if (!P) return;
    let told = "";
    if (b.dataset.toxic === "diagnose" && G.V4) {
      const f = S.diagnose(P); // 제 몸을 살피는 데는 한 달이 들지 않는다
      told = f.length ? f.join(", ") + ". 이제 무엇인지 안다." : "아무리 살펴도 무엇인지 모르겠다. 의원에게 보여야 한다.";
    } else {
      P.pending = "toxicology" + (b.dataset.toxic ? ":" + b.dataset.toxic : "");
      told = NEXT9(P.pending);
    }
    for (const q of document.querySelectorAll("[data-toxic-pending]")) q.textContent = told;
  });
})(typeof window !== "undefined" ? window : globalThis);
