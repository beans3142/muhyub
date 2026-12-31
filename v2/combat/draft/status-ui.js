// Renderers expose a one-choice callback only while the player owns the current decision.
(() => {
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
  const style = document.createElement("style");
  style.textContent =
    "#status-commands{margin:auto;width:min(680px,94vw);max-height:82vh;box-sizing:border-box;overflow:auto;border:1px solid #8b7450;border-radius:4px;padding:22px;background:#191410;color:#f1e8d6;font:16px/1.6 'Gowun Batang',serif}#status-commands::backdrop{background:#151e1bc9}#status-commands button{display:block;width:100%;text-align:left;box-sizing:border-box;white-space:normal;border:1px solid #a78b5d;background:#241a12;color:#fbf3e2;font:inherit;margin:8px 0;padding:11px 14px;border-radius:3px;cursor:pointer}#status-commands button[aria-pressed=true]{background:#5a2418;border-color:#e0b36a}#status-commands [data-status-use]{background:#8a2419;font-weight:700;text-align:center}#status-commands [data-status-use]:disabled{opacity:.45;cursor:default}#status-commands button small{display:block;color:#d9c8a4}#status-commands input{box-sizing:border-box;width:100%;padding:10px;font:inherit}#status-commands h2{font-size:20px}";
  document.head.appendChild(style);
  const open = document.createElement("button");
  open.id = "status-open";
  open.textContent = "초식 · 독 · 처치";
  (window.BOUT_TOOLS || document.body).appendChild(open);
  const dlg = document.createElement("dialog");
  dlg.id = "status-commands";
  dlg.setAttribute("aria-label", "초식과 상태 대응");
  document.body.appendChild(dlg);
  let choices = [], picked = -1;
  document.addEventListener(
    "keydown",
    (e) => {
      if (dlg.open && e.key === "Escape") {
        e.preventDefault();
        e.stopImmediatePropagation();
        dlg.close();
      }
    },
    true,
  );
  function paint(filter = "") {
    const B = window.STATUS_BOUT;
    if (!B || !window.BOUT) return;
    const me = B.fighters.me;
    choices = BOUT.options(B)
      .forms.map((f) => ({
        name: f.n,
        tip:
          "익힌 초식 · " +
          ({
            fire: "화공",
            cold: "빙공",
            lightning: "뇌공",
            water: "수공",
            wood: "목행",
            earth: "토행",
            metal: "금행",
            toxin: "독공",
          }[BOUT.conditions.element(f)] || "기본 운용"),
        choice: { kind: "atk", form: f, target: B.main, myo: "평" },
      }))
      .concat(BOUT.specialChoices(B));
    const current = BOUT.statusOf(B, "me");
    dlg.innerHTML =
      "<h2>초식과 상태 대응</h2><p>" +
      esc(current.join(" · ") || "지금 느껴지는 이상은 없다.") +
      '</p><p>하나를 고르고 「쓴다」를 누르면 내 차례 하나를 쓴다. 처치도 마찬가지다. 제압은 상대의 움직임과 저항을 보아야 한다.</p><input aria-label="초식과 처치 찾기" placeholder="초식·독·처치 찾기" value="' +
      esc(filter) +
      '"><div>' +
      choices
        .map((c, i) =>
          !filter || c.name.includes(filter) || c.tip.includes(filter)
            ? '<button data-status-choice="' +
              i +
              '" aria-pressed="' +
              (i === picked) +
              '"><b>' +
              esc(c.name) +
              "</b><small>" +
              esc(c.tip) +
              "</small></button>"
            : "",
        )
        .join("") +
      "</div><button data-status-use" +
      (choices[picked] ? "" : " disabled") +
      ">" +
      (choices[picked] ? "「" + esc(choices[picked].name) + "」 쓴다" : "쓴다") +
      "</button><button data-status-close>닫기</button>";
    const inp = dlg.querySelector("input");
    inp.oninput = () => {
      const val = inp.value;
      paint(val);
      const q = dlg.querySelector("input");
      q.focus();
      q.setSelectionRange(val.length, val.length);
    };
  }
  open.onclick = () => {
    picked = -1;
    paint();
    dlg.showModal();
  };
  dlg.onclick = (e) => {
    if (e.target.closest("[data-status-close]")) dlg.close();
    const b = e.target.closest("[data-status-choice]");
    if (b) {
      const top = dlg.scrollTop;
      picked = +b.dataset.statusChoice;
      paint(dlg.querySelector("input").value);
      dlg.scrollTop = top;
      dlg.querySelector('[aria-pressed="true"]')?.focus();
      return;
    }
    if (!e.target.closest("[data-status-use]")) return;
    const c = choices[picked];
    if (c && typeof window.BOUT_COMMAND === "function") {
      dlg.close();
      const act = window.BOUT_COMMAND;
      window.BOUT_COMMAND = null;
      act(c.choice);
    }
  };
  setInterval(() => {
    const B = window.STATUS_BOUT;
    open.disabled = !B || !!B.over || typeof window.BOUT_COMMAND !== "function";
    if (B?.over && dlg.open) dlg.close();
  }, 150);
})();
