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
    "#status-open{position:fixed;right:12px;bottom:12px;z-index:120;border:1px solid #aeb990;background:#233e35;color:#fff5dd;border-radius:8px;padding:12px 16px;cursor:pointer;font:14px system-ui}#status-open:disabled{opacity:.5}#status-commands{width:min(680px,94vw);max-height:82vh;box-sizing:border-box;overflow:auto;border:1px solid #9bac85;border-radius:12px;padding:20px;background:#f7f1e3;color:#233e35;font:15px/1.6 system-ui}#status-commands::backdrop{background:#151e1bc9}#status-commands button{display:block;width:100%;text-align:left;box-sizing:border-box;white-space:normal;border:1px solid #b5bba6;background:#fffdf4;color:#233e35;margin:8px 0;padding:11px;border-radius:6px;cursor:pointer}#status-commands button small{display:block;color:#686b5b}#status-commands input{box-sizing:border-box;width:100%;padding:10px;font:inherit}#status-commands h2{font-size:20px}";
  document.head.appendChild(style);
  const open = document.createElement("button");
  open.id = "status-open";
  open.textContent = "초식 · 독 · 처치";
  document.body.appendChild(open);
  const dlg = document.createElement("dialog");
  dlg.id = "status-commands";
  dlg.setAttribute("aria-label", "초식과 상태 대응");
  document.body.appendChild(dlg);
  let choices = [];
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
      '</p><p>처치에도 한 차례가 든다. 제압은 상대의 움직임과 저항을 보아야 한다.</p><input aria-label="초식과 처치 찾기" placeholder="초식·독·처치 찾기" value="' +
      esc(filter) +
      '"><div>' +
      choices
        .map((c, i) =>
          !filter || c.name.includes(filter) || c.tip.includes(filter)
            ? '<button data-status-choice="' +
              i +
              '"><b>' +
              esc(c.name) +
              "</b><small>" +
              esc(c.tip) +
              "</small></button>"
            : "",
        )
        .join("") +
      "</div><button data-status-close>닫기</button>";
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
    paint();
    dlg.showModal();
  };
  dlg.onclick = (e) => {
    if (e.target.closest("[data-status-close]")) dlg.close();
    const b = e.target.closest("[data-status-choice]");
    if (!b) return;
    const c = choices[+b.dataset.statusChoice];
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
