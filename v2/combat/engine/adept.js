// 손과 싸움 경험(docs/phases/p38-art-worth.md 5장). 병기 숙련은 칸마다 새로 되는 일이고, 겪은 싸움은 저마다 다른 것을 남긴다.
// 무공이 바뀌어도 병기를 쥐던 손과 겪은 일은 남는다. 이름의 조각(pieces.js)과 같은 자리에서 돈다.
(function (root) {
  "use strict";
  const PC = typeof module !== "undefined" && module.exports ? require("./pieces.js") : root.ART_PIECE;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const landed = (o) => o === "hit" || o === "break" || o === "slip", held = (o) => o === "block" || o === "parry";
  // ---------- 병기를 쥔 손 ----------
  // 칸은 병기술 값에서 읽는다(engine/cultivation/arms.js). 넷째 칸은 합일이고 그 병기에 하나뿐인 수를 연다(bout.js SPECIAL unity)
  const STEP = [35, 60, 82];
  const KIND_G = { 검: "검", 도: "도", 부: "도", 창: "창", 봉: "창", 편: "편", 권: "권", 장: "권", 조: "권", 지: "권", 각: "각", 퇴: "각", 암기: "암기" };
  const HAND = {
    검: [
      { w: "칼끝이 빈 데를 먼저 찾아간다", t: ["눈으로 보기 전에 칼끝이 빈 데를 찾았다.", "내가 빈 줄도 몰랐던 데로 칼끝이 왔다."], pre: (c) => { if (c.d.open || c.d.sta < 0.45) { c.p -= 0.09; return c.r(0.5); } } },
      { w: "맞댄 칼을 떼지 않고 그대로 미끄러뜨린다", t: ["맞댄 칼을 떼지 않고 그대로 밀어 넣었다.", "맞댄 칼이 떨어지지 않고 그대로 미끄러져 들어왔다."], dpost: (c) => { if (held(c.out)) c.ds.slide = 1; }, pre: (c) => { if (c.as.slide) { c.as.slide = 0; c.p -= 0.14; c.x *= 1.06; return true; } } },
      { w: "상대가 힘을 준 순간 그 힘의 뿌리를 벤다", t: ["힘을 주느라 굳은 어깨를 베었다.", "힘을 주던 어깨가 먼저 베였다."], pre: (c) => { if (c.d.recentMyo === "강" || c.d.recentMyo === "중") { c.x *= 1.24; return true; } } },
    ],
    도: [
      { w: "내리친 칼을 거두지 않고 이어 벤다", t: ["떨어진 칼이 멈추지 않고 옆으로 돌았다.", "떨어진 칼이 멈추지 않고 옆으로 돌아왔다."], post: (c) => { c.as.roll = held(c.out) ? 1 : 0; }, pre: (c) => { if (c.as.roll) { c.x *= 1.26; return true; } } },
      { w: "한 번 막힌 자리를 다시 찍는다", t: ["같은 자리를 다시 찍었다. 막던 손이 벌어졌다.", "같은 자리로 또 떨어졌다. 막던 손이 벌어진다."], pre: (c) => { if (c.guard === "막기" && c.as.notch) { c.p -= 0.1 * c.as.notch; c.x *= 1 + 0.1 * c.as.notch; return true; } }, post: (c) => { c.as.notch = c.out === "block" ? Math.min(3, (c.as.notch || 0) + 1) : 0; } },
      { w: "무게를 실은 채로도 칼의 방향을 바꾼다", t: ["빗나간 칼을 손목으로 꺾어 되돌렸다.", "빗나간 줄 알았던 칼이 되돌아왔다."], post: (c) => { if (c.out === "evade" && c.r(0.6)) { c.hurtD(0.055); return true; } } },
    ],
    창: [
      { w: "창끝이 늘 상대와 나 사이에 있다", t: ["들어오려던 상대가 창끝에 막혀 멈칫했다.", "들어가려는 데마다 창끝이 먼저 와 있다."], dpre: (c) => { if (c.gap >= 1 && c.guard) { c.p += 0.06; return c.r(0.25); } } },
      { w: "빗나간 창대로 발을 건다", t: ["거두는 창대로 상대의 발을 걸었다.", "지나간 창대가 돌아오며 발을 걸었다."], post: (c) => { if (c.out === "evade" && c.r(0.5)) { c.late(0.14); c.tire(0.05); return true; } } },
      { w: "온몸을 창끝 한 점에 싣는다", t: ["발끝부터 허리까지 창끝 한 점에 실렸다.", "점 하나가 막은 손을 꿰뚫었다."], pre: (c) => { if (c.gap >= 1 && c.guard === "막기") { c.p -= 0.11; return c.r(0.5); } } },
    ],
    권: [
      { w: "들어간 자리에 한 대가 더 들어간다", t: ["들어간 자리에 반대 주먹이 따라 들어갔다.", "맞은 자리에 한 대가 더 들어왔다."], post: (c) => { if (landed(c.out) && c.r(0.3)) { c.hurtD(0.026); return true; } } },
      { w: "품 안에서는 상대를 놓치지 않는다", t: ["품 안이었다. 병기를 돌릴 틈을 주지 않았다.", "너무 가까웠다. 병기를 돌릴 틈이 없다."], pre: (c) => { if (c.gap === 0) { c.p -= 0.08; c.x *= 1.05; return c.r(0.4); } } },
      { w: "맨손으로 날의 옆면을 밀어낸다", t: ["날의 옆면을 손바닥으로 밀어냈다.", "맨손이 칼의 옆면을 밀어냈다."], dpost: (c) => { if (held(c.out)) { c.late(0.12, c.a); return c.r(0.5); } } },
    ],
    각: [
      { w: "손보다 발이 먼저 나간다", t: ["손을 보던 상대의 옆구리에 발이 먼저 닿았다.", "손을 보고 있었는데 발이 먼저 왔다."], pre: (c) => { if ((c.a.acts || 0) % 2 === 0) { c.p -= 0.07; return c.r(0.4); } } },
      { w: "무릎부터 무너뜨린다", t: ["걷어찬 무릎이 꺾이며 상대가 주저앉을 뻔했다.", "무릎이 꺾였다. 다리에 힘이 들어가지 않는다."], post: (c) => { if (landed(c.out)) { c.tire(0.06); return c.r(0.4); } } },
      { w: "뜬 채로 한 번 더 찬다", t: ["땅에 닿기 전에 다른 발이 한 번 더 나갔다.", "땅에 닿기도 전에 다른 발이 한 번 더 왔다."], post: (c) => { if (c.out !== "miss" && c.r(0.32)) { c.hurtD(0.032); return true; } } },
    ],
    암기: [
      { w: "던지는 손을 보이지 않는다", t: ["손은 가만히 있는데 날은 이미 떠나 있었다.", "손은 가만히 있었는데 날이 날아왔다."], pre: (c) => { if (c.gap >= 1) { c.p -= 0.07; return c.r(0.35); } } },
      { w: "하나 뒤에 하나를 숨긴다", t: ["앞의 것을 쳐 낸 상대가 뒤에 숨은 하나를 보지 못했다.", "하나를 쳐 냈더니 그 뒤에 하나가 더 있었다."], post: (c) => { if (c.out !== "miss" && !landed(c.out) && c.r(0.4)) { c.hurtD(0.036); return true; } } },
      { w: "피할 자리를 먼저 막아 둔다", t: ["상대가 피한 자리에 미리 던져 둔 것이 있었다.", "피할 자리마다 먼저 와 박혀 있다."], pre: (c) => { if (c.guard === "피하기") { c.p -= 0.14; return c.r(0.5); } } },
    ],
    편: [
      { w: "감은 채찍을 당겨 자세를 무너뜨린다", t: ["감긴 채찍을 당기자 상대의 몸이 앞으로 쏠렸다.", "감긴 채찍에 끌려 몸이 앞으로 쏠렸다."], post: (c) => { if (held(c.out) && c.r(0.6)) { c.late(0.12); return true; } } },
      { w: "막은 손을 돌아 등을 친다", t: ["막은 데를 돌아 채찍 끝이 등을 때렸다.", "막았는데 채찍 끝이 돌아 등을 때렸다."], pre: (c) => { if (c.guard === "막기") { c.p -= 0.1; return c.r(0.4); } } },
      { w: "좋아하는 거리 밖으로 내보내지 않는다", t: ["다가오려는 발 앞을 채찍이 먼저 때렸다.", "다가가려는 발 앞을 채찍이 먼저 때린다."], dpre: (c) => { if (c.gap >= 1 && c.guard) { c.p += 0.07; return c.r(0.35); } } },
    ],
  };
  const NAMES = ["손에 익었다", "몸이 먼저 안다", "제 팔과 다름없다"];
  for (const g in HAND) HAND[g].forEach((x, i) => { PC.ACT["hand:" + g + i] = Object.assign(x, { hand: 1, w: ["", x.w] }); });
  const stepOf = (v) => STEP.filter((x) => v >= x).length;
  function hand(kind, v) {
    const g = KIND_G[kind], n = g ? stepOf(v || 0) : 0; if (!n) return null;
    return { n: g, kinds: Object.keys(KIND_G).filter((k) => KIND_G[k] === g), acts: HAND[g].slice(0, n).map((x, i) => "hand:" + g + i), s: 1.1, amp: 1.6, role: "hand" };
  }
  // ---------- 겪은 싸움 ----------
  // at 몇 번 겪으면 몸에 남는가. 무공을 겪은 만큼만 남고, 같은 상대와의 비무로는 쌓이지 않는다
  const SCAR = {
    독: { at: 3, w: "독이 도는 몸으로 끝까지 싸우는 법을 안다", t: ["독이 도는 쪽 팔을 쓰지 않고 숨을 아꼈다. 전에 해 본 일이다.", "독이 도는데도 상대는 서두르지 않는다. 처음 겪는 일이 아닌 것이다."],
      pre: (c) => { let v = 0; for (const k in c.a.conditions || {}) if (k === "poison" || k.startsWith("toxin_")) { const q = c.a.conditions[k]; q.power = Math.max(0, q.power - 0.16); v = 1; } if (v) { c.x *= 1.06; return c.r(0.4); } } },
    속임: { at: 4, w: "눈속임에 손이 먼저 나가지 않는다", t: ["속은 척만 하고 손을 내지 않았다. 숱하게 당해 본 수였다.", "눈속임을 던졌는데 상대의 손이 따라오지 않는다."],
      dpre: (c) => { if (c.mk === "변" || c.mk === "환") { c.p += 0.1; c.d.blur = 0; return c.r(0.5); } } },
    여럿: { at: 4, w: "등 뒤를 비우지 않고 선다", t: ["벽을 등지고 섰다. 뒤에서 올 사람은 없다.", "상대는 어느새 벽을 등지고 섰다."], dpre: (c) => { if (Object.values(c.B.fighters).filter((f) => f.alive && !f.gone && f.side !== c.d.side).length > 1) { c.p += 0.06; return c.r(0.4); } } },
    고비: { at: 3, w: "죽을 자리에서 손이 떨리지 않는다", t: ["피가 눈에 들어갔지만 손은 떨리지 않았다. 여기까지는 와 본 적이 있다.", "다 쓰러져 가는 상대의 손이 떨리지 않는다. 섬뜩한 일이다."], pre: (c) => { if (c.a.hp < 0.4) { c.x *= 1.13; c.p -= 0.05; return c.r(0.5); } }, dpre: (c) => { if (c.d.hp < 0.4) c.p += 0.07; } },
    윗수: { at: 3, w: "저보다 높은 사람 앞에서 발이 얼지 않는다", t: ["위에서 내리누르는 기세 속에서도 제때 발이 떨어졌다.", "눌려 있어야 할 상대의 발이 제때 떨어진다."], pre: (c) => { if ((c.d.realm || 0) > (c.a.realm || 0)) { c.p -= 0.05; c.x *= 1.08; return c.r(0.4); } }, dpre: (c) => { if ((c.a.realm || 0) > (c.d.realm || 0)) c.p += 0.04; } },
  };
  const FOES = { 검: "검을 쥔 손목", 도: "도가 떨어지는 때", 창: "창이 거두어지는 틈", 권: "주먹이 닿는 거리", 각: "차기 전에 드는 무릎", 암기: "던지기 전의 어깨", 편: "채찍이 감기는 자리" };
  for (const g in FOES) SCAR["상대" + g] = { at: 6, foe: g, w: `${FOES[g]}부터 본다`, t: [`${FOES[g]}부터 보았다. 여러 번 받아 본 병기다.`, "내 병기를 여러 번 받아 본 사람의 눈이다."], dpre: (c) => { if (KIND_G[String(c.form.weapon || "")] === g) { c.p += 0.06; return c.r(0.25); } } };
  for (const k in SCAR) PC.ACT["scar:" + k] = Object.assign(SCAR[k], { scar: 1, w: ["", SCAR[k].w] });
  // 특성 하나가 겪은 일 하나를 더 깊게 한다(data/traits_scar.js)
  const DEEPEN = { "독에 덴 입": "독", "속아 본 눈": "속임", "등을 맡기지 않음": "여럿", "두 번 산 목숨": "고비", "올려다본 칼": "윗수" };
  function scars(tried, traits) {
    const t = tried || {}, names = (traits || []).map((x) => (typeof x === "string" ? x : x.n)), out = [];
    for (const k in SCAR) { const deep = names.some((n) => DEEPEN[n] === k); if (deep || (t[k] || 0) >= SCAR[k].at) out.push({ n: k, acts: ["scar:" + k], s: deep ? 1.3 : 1, amp: deep ? 1.7 : 1.35, role: "scar" }); }
    return out;
  }
  // 상대가 겪었을 일: 하는 일과 나이에서 읽는다. 사파와 떠돌이는 비무가 아니라 살아남는 싸움을 했다
  const seed = (s) => { let h = 5; for (const c of String(s || "")) h = (h * 33 + c.charCodeAt(0)) >>> 0; return h; };
  function npcTried(n) {
    const w = `${n.role || ""} ${n.org || ""}`, h = seed(n.v2id || n.id || n.name), r = n.realm || 0, rough = n.t === "사" || /낭인|표사|살수|자객|두목|채주|용병|도적|산적|수적|마두/.test(w), many = Math.floor((r + ((n.age || 30) - 20) / 14 + (rough ? 2.5 : 0)) / 2);
    const l = rough ? ["속임", "고비", "여럿", "독", "윗수"] : ["윗수", "속임", "상대검", "상대도", "상대창", "독", "고비", "상대권"], o = {};
    for (let i = 0; i < Math.min(3, many); i++) o[l[(h + i * 3) % l.length]] = 9;
    if (rough && r >= 2) o.속임 = 9; if (/tang|wudu|dulong/.test(n.fid || "")) o.독 = 9;
    return o;
  }
  // 싸움이 끝난 뒤 무엇을 겪었는지 적는다. 처음 몸에 남은 날에만 한 줄을 돌려준다
  function mark(P, n, o) {
    if (!n || n.beast || o.kid) return [];
    const t = P.tried || (P.tried = {}), got = [], up = (k) => { t[k] = (t[k] || 0) + 1; if (SCAR[k] && t[k] === SCAR[k].at) got.push(k); };
    const poison = o.poisoned || /tang|wudu|dulong/.test(n.fid || "") || /독/.test(`${n.role || ""}`), real = !o.spar;
    if (poison && real) up("독");
    if (n.t === "사" || /살수|자객|도둑/.test(n.role || "") || o.fooled) up("속임");
    if (real && (n.men || 0) >= 3) up("여럿");
    if (real && o.lethal && (o.hurt || 0) >= 2) up("고비");
    if ((n.realm || 0) > (P.realm || 0)) up("윗수");
    if (o.weapon && FOES[KIND_G[o.weapon] || o.weapon]) up("상대" + (KIND_G[o.weapon] || o.weapon));
    return got;
  }
  const LEARN = { 독: "독이 도는 몸으로 싸우는 일이 이제 낯설지 않다. 서두르면 더 빨리 돈다는 것을 몸이 안다.", 속임: "눈속임에 하도 당하다 보니 손이 먼저 나가지 않게 되었다.", 여럿: "여럿을 상대할 때 어디에 서야 하는지 발이 먼저 안다.", 고비: "죽을 고비를 몇 번 넘겼다. 이제 그 자리에 서도 손이 떨리지 않는다.", 윗수: "저보다 높은 사람 앞에 서도 발이 얼어붙지 않게 되었다." };
  const WHY = { 독: "독이 도는 몸으로 살아 돌아온 날이 쌓여", 속임: "속고 또 속은 끝에", 여럿: "여럿에게 둘러싸인 밤을 몇 번이나 넘기고", 고비: "죽을 자리에서 거듭 살아 돌아와", 윗수: "저보다 높은 사람에게 거듭 칼을 겨눈 끝에" };
  const learnLine = (k) => LEARN[k] || (SCAR[k] ? `여러 번 받아 보니 ${SCAR[k].foe === "검" ? "검이" : SCAR[k].foe === "도" ? "도가" : SCAR[k].foe === "창" ? "창이" : SCAR[k].foe === "권" ? "주먹이" : SCAR[k].foe === "각" ? "발이" : SCAR[k].foe === "암기" ? "암기가" : "채찍이"} 어디서 나오는지 먼저 보인다.` : "");
  const api = { STEP, HAND, SCAR, DEEPEN, NAMES, stepOf, hand, scars, npcTried, mark, learnLine, WHY, KIND_G };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.BOUT_ADEPT = api;
})(typeof window !== "undefined" ? window : globalThis);
