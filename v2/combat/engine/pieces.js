// 무공 이름의 조각(docs/phases/p38-art-worth.md 4장). 이름의 글자가 싸움에서 하는 일, 빛깔과 재질, 움직임을 함께 정한다.
// 철랑도법: 도(병기) + 철(쇠의 빛깔, 부딪쳐 상대 병기를 상하게 한다) + 랑(낮게 달려드는 늑대, 다친 상대를 문다).
// 하는 일은 늘 붙는 배율이 아니라 어떤 때에만 일어나는 일이다. 판정기(bout.js), 붓질(draft/strike.js), 무공 설명(forms.js)이 이 표를 함께 읽는다.
(function (root) {
  "use strict";
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const GRADES = ["삼류", "이류", "일류", "상승", "절세", "신공"];
  const MANY = [2, 2, 3, 3, 4, 4], // 등급이 오를수록 이름의 글자를 더 많이 제 것으로 쓴다
    DEEP = [0.55, 0.75, 1, 1.25, 1.55, 1.9];

  // ---------- 하는 일 ----------
  // pre 치기 전(c.p 받아 낼 확률, c.x 위력), post 치고 나서(c.out 어떻게 되었나), dpre·dpost 그 무공을 쥔 사람이 맞는 쪽일 때.
  // w 설명 [이어지는 꼴, 맺는 꼴], t 일어났을 때의 글 [내가 쓸 때, 상대가 쓸 때]
  const landed = (o) => o === "hit" || o === "break" || o === "slip";
  const held = (o) => o === "block" || o === "parry";
  const ACT = {
    heavy: { w: ["무게로 밀어내고", "막은 사람까지 무게로 밀어낸다"], t: ["막은 팔째로 밀어냈다. 상대가 뒷걸음쳤다.", "막았는데도 발이 뒤로 끌렸다."],
      post: (c) => { if (c.out === "block") { c.tire(0.14); c.late(0.12); c.hurtD(0.02 * c.s); c.away(); return c.r(0.7); } if (c.out === "evade" || c.out === "miss") c.a.exposed = Math.max(c.a.exposed || 0, 0.12); } },
    iron: { w: ["쇠처럼 부딪쳐 상대의 병기를 상하게 하고", "쇠처럼 부딪쳐 상대의 병기를 상하게 한다"], t: ["부딪친 자리에서 상대의 날이 이가 나갔다.", "부딪칠 때마다 내 병기에 이가 나간다."],
      post: (c) => { if (!held(c.out)) return; const o = c.ds; o.wear = (o.wear || 0) + 0.42 * c.s * (c.out === "block" ? 1 : 0.6); c.tire(0.05); c.d.exposed = Math.max(c.d.exposed || 0, 0.07 * c.s); if (o.wear >= 1.1 && !c.d.broken && !c.bareD) { c.d.broken = 1; return "snap"; } return o.wear > 0.6 && c.r(0.6); } },
    swift: { w: ["상대가 준비하던 수를 앞질러 끊고", "상대가 준비하던 수를 앞질러 끊는다"], t: ["상대가 움직이려던 순간에 먼저 닿았다. 하려던 수가 끊겼다.", "움직이려던 순간에 먼저 닿았다. 준비하던 수가 끊겼다."],
      post: (c) => { if (landed(c.out) && c.r(0.5)) { c.late(0.16); c.d.calm = 0; return true; } } },
    wind: { w: ["치고 나면 이미 그 자리에 없고", "치고 나면 이미 그 자리에 없다"], t: ["치고 나서 바람처럼 자리를 옮겼다. 되받을 데가 없다.", "되받으려 했을 때 상대는 이미 옆에 있었다."],
      post: (c) => { c.a.calm = Math.max(c.a.calm || 0, 0.09 * c.s); if (c.out === "evade" || c.out === "miss" || c.out === "parry") { c.a.exposed = 0; c.a.lag = (c.a.lag || 0) * (1 - 0.35 * Math.min(1, c.s)); return c.r(0.5); } } },
    soft: { w: ["흘려 낸 힘을 다음 수에 싣고", "흘려 낸 힘을 다음 수에 싣는다"], t: ["아까 흘려 낸 힘이 그대로 손끝에 실렸다.", "내가 쏟은 힘이 상대의 손끝에 실려 돌아왔다."],
      dpost: (c) => { if (c.out === "parry" || c.out === "evade") c.ds.lent = 1; }, pre: (c) => { if (c.as.lent) { c.x *= 1 + 0.3 * c.s; c.p -= 0.05 * c.s; c.as.lent = 0; return true; } } },
    eye: { w: ["한 번 본 빈틈을 놓치지 않고", "한 번 본 빈틈을 놓치지 않는다"], t: ["아까 보아 둔 빈틈이 다시 열렸다.", "상대는 내 빈틈을 이미 알고 있었다."],
      pre: (c) => { if (c.d.exposed || c.d.open || (c.as.seen && c.as.seen === c.d.recentMyo)) { c.p -= 0.14 * c.s; c.as.seen = null; return true; } }, dpost: (c) => { if (landed(c.out) || held(c.out)) c.ds.seen = c.mk; } },
    reach: { w: ["한 걸음 밖에서 먼저 닿고", "한 걸음 밖에서 먼저 닿는다"], t: ["상대의 손이 닿지 않는 데서 먼저 닿았다.", "내 손이 닿지 않는 데서 먼저 들어왔다."],
      pre: (c) => { if (c.gap === 2) { c.x *= 1 + 0.26 * c.s; c.p -= 0.08 * c.s; return true; } if (c.gap === 0) c.x *= 0.94; } },
    chain: { w: ["막히지 않는 동안 수가 이어지고", "막히지 않는 동안 수가 끊임없이 이어진다"], t: ["앞 수가 끝나기 전에 다음 수가 났다.", "숨 돌릴 틈 없이 다음 수가 났다."],
      pre: (c) => { const n = c.as.run || 0; if (n) { c.x *= 1 + 0.2 * c.s * Math.min(3, n); c.p -= 0.04 * c.s * Math.min(3, n); return n >= 2; } }, post: (c) => { c.as.run = landed(c.out) ? (c.as.run || 0) + 1 : 0; } },
    flash: { w: ["한 수에 모두 걸고", "한 수에 모두 건다. 빗나가면 뒤가 없다"], t: ["아껴 둔 힘을 한 수에 모두 실었다.", "단 한 수에 모두 실려 왔다."],
      pre: (c) => { if (!c.as.fired || (c.a.sta > 0.55 && (c.a.acts || 0) - c.as.fired >= 3)) { c.as.fired = (c.a.acts || 0) + 1; c.shot = 1; c.x *= 1 + 0.75 * c.s; c.p -= 0.08 * c.s; return true; } }, post: (c) => { if (c.shot && !landed(c.out)) c.a.exposed = Math.max(c.a.exposed || 0, 0.18); } },
    phantom: { w: ["거짓 그림자로 받는 손을 속이고", "거짓 그림자로 받는 손을 속인다"], t: ["상대가 막은 것은 그림자였다.", "내가 막은 것은 그림자였다."],
      pre: (c) => { if (c.guard && c.r(0.3)) { c.p *= 1 - 0.5 * Math.min(1.4, c.s); return true; } } },
    frost: { w: ["맞은 자리부터 얼려 굳히고", "맞은 자리부터 얼려 굳힌다"], t: ["서리가 상대의 옷깃을 타고 올랐다. 움직임이 굳는다.", "맞은 자리에서 서리가 번졌다. 몸이 말을 듣지 않는다."],
      post: (c) => { if (c.out === "evade" || c.out === "miss") return; c.ds.rime = (c.ds.rime || 0) + (landed(c.out) ? 0.5 : 0.25) * c.s; c.late(0.09 * Math.min(2, c.ds.rime)); if (c.ds.rime >= 1) { c.ds.rime = 0.2; c.ds.iced = 1; c.add("freeze", 0.6, 12); return true; } } },
    flame: { w: ["불길로 상대를 물러서게 하고", "불길로 상대를 물러서게 한다"], t: ["옷깃에 불이 붙었다. 상대가 뒤로 물러섰다.", "소매에 불이 옮겨붙었다. 물러서며 털어야 했다."],
      post: (c) => { if (landed(c.out)) { c.ds.heat = (c.ds.heat || 0) + 0.62 * c.s; if (c.d.coating && c.d.coating.charges) c.d.coating.charges = 0; if (c.ds.heat >= 0.9) { c.ds.heat = 0; c.add("burn", 0.7, 60); c.hurtD(0.035 * c.s); c.d.calm = 0; c.tire(0.1); c.late(0.1); c.away(); return true; } } } },
    bolt: { w: ["막은 손까지 저리게 하고", "막은 손까지 저리게 한다"], t: ["받아 낸 손이 저려 상대가 병기를 고쳐 쥐었다.", "받아 냈는데 손이 저려 쥐는 힘이 풀렸다."],
      post: (c) => { if (held(c.out) && c.r(0.7)) { c.late(0.14); c.d.calm = 0; c.ds.jolt = 1; return true; } }, pre: (c) => { if (c.ds.jolt) { c.p -= 0.12 * c.s; c.ds.jolt = 0; } } },
    venom: { w: ["스치기만 해도 독을 남기고", "스치기만 해도 독을 남긴다"], t: ["스친 자리가 검게 죽는다. 서두를 까닭이 없다.", "스쳤을 뿐인데 상처 둘레가 검게 죽는다."],
      post: (c) => { if (c.out === "evade" || c.out === "miss") return; if (c.d.poisonImmune) return; c.add("poison", (landed(c.out) ? 0.3 : 0.14), 80); c.as.wait = 1; return landed(c.out); } },
    blood: { w: ["흐르는 피에 이끌려 사나워지고", "피가 흐를수록 사나워진다. 제 피도 아끼지 않는다"], t: ["피 냄새에 손이 더 빨라졌다. 내 상처가 벌어지는 것도 몰랐다.", "피를 본 상대의 눈빛이 달라졌다. 제 상처는 돌보지도 않는다."],
      pre: (c) => { const v = Math.min(1, c.lv(c.d, "bleed") + (1 - c.a.hp) * 0.7); if (v > 0.3) { c.x *= 1 + 0.34 * c.s * v; c.cost(0.008); return v > 0.5; } } },
    sunder: { w: ["받아 낸 자세를 부수고", "받아 낸 자세를 부순다"], t: ["받아 낸 자세가 통째로 무너졌다.", "받아 냈다고 여긴 순간 자세가 무너졌다."],
      post: (c) => { if (c.out === "block" || c.out === "break") { c.d.exposed = Math.max(c.d.exposed || 0, 0.12 * c.s); c.d.calm = 0; if (c.out === "break") c.late(0.12); return c.r(0.6); } } },
    rebound: { w: ["맞은 힘의 일부를 돌려보내고", "맞은 힘의 일부를 돌려보낸다"], t: ["맞은 힘이 도로 튀어 나갔다. 때린 쪽이 얼굴을 찌푸렸다.", "때린 손이 더 아팠다. 힘이 도로 튀어나왔다."],
      dpost: (c) => { if (c.dmg > 0.02 && c.gap < 2 && c.r(0.6)) { c.hurtA(Math.min(0.05, c.dmg * 0.22 * c.s)); return true; } } },
    drain: { w: ["맞닿은 틈에 내력을 끌어오고", "맞닿은 틈에 내력을 끌어온다"], t: ["맞닿은 자리에서 상대의 내력이 끌려왔다.", "맞닿은 자리로 내력이 새어 나갔다."],
      post: (c) => { if (c.out !== "evade" && c.out !== "miss" && c.gap <= 1) { const q = Math.min(c.d.qi || 0, 0.12 * c.s); if (q <= 0) return; c.tire(0.05); c.d.qi -= q; c.a.qi = clamp(c.a.qi + q * 0.6, 0, 1); c.a.sta = clamp(c.a.sta + 0.02, 0, 1); return c.gap === 0 || c.r(0.4); } } },
    soul: { w: ["상대가 고르던 수를 흐리고", "상대가 고르던 수를 흐린다"], t: ["상대의 눈이 잠깐 엉뚱한 곳을 보았다.", "귀가 먹먹했다. 무엇을 하려 했는지 잠깐 잊었다."],
      post: (c) => { if (landed(c.out) && c.r(0.45)) { c.d.blur = Math.max(c.d.blur || 0, clamp(0.22 * c.s, 0.05, 0.45)); c.add("confusion", 0.25, 20); return true; } } },
    adamant: { w: ["맞는 동안에도 물러서지 않고", "맞는 동안에도 물러서지 않는다"], t: ["피하지 않고 받았다. 몸이 바위처럼 버텼다.", "분명히 맞았는데 상대는 한 걸음도 물러서지 않았다."],
      dpre: (c) => { if (c.guard === "막기" || !c.guard) { c.x *= 1 - 0.2 * Math.min(1.6, c.s); return c.r(0.4); } } },
    taiji: { w: ["실려 온 힘을 둥글게 돌려보내고", "실려 온 힘이 클수록 크게 돌려보낸다"], t: ["상대가 실은 힘이 원을 돌아 상대에게 돌아갔다.", "내가 실은 힘이 원을 돌아 내게 돌아왔다."],
      dpost: (c) => { if (c.out === "parry" || c.out === "block") { c.hurtA(Math.min(0.09, (c.mk === "강" || c.mk === "중" ? 0.05 : 0.025) * c.s)); c.late(0.1, c.a); return c.r(0.7); } } },
    crown: { w: ["아랫사람을 기세로 누르고", "저보다 낮은 상대를 기세로 누른다"], t: ["기세에 눌린 상대가 먼저 움츠러들었다.", "위에서 내리누르는 기세에 어깨가 움츠러들었다."],
      pre: (c) => { if ((c.a.realm || 0) > (c.d.realm || 0) || (c.a.mom || 0) > 0.12) { c.p -= 0.14 * c.s; c.tire(0.05); return true; } } },
    demon: { w: ["이길수록 사나워지며", "이길수록 사나워진다. 대신 제 몸을 돌보지 않는다"], t: ["밀어붙일수록 손이 가벼웠다. 막을 생각은 들지 않았다.", "밀어붙일수록 상대가 사나워진다. 막을 생각도 하지 않는다."],
      pre: (c) => { if (c.a.hp > c.d.hp + 0.08) { c.x *= 1 + 0.4 * c.s; c.a.exposed = Math.max(c.a.exposed || 0, 0.06); return true; } } },
    ruin: { w: ["내력을 쏟아 앞의 것을 지우고", "내력을 쏟아 앞의 것을 지운다"], t: ["쏟아 낸 내력에 상대의 자세도 기세도 함께 꺼졌다.", "쏟아져 온 기운에 자세도 기세도 함께 꺼졌다."],
      pre: (c) => { if ((c.a.qi || 0) > 0.35 && c.r(0.45)) { c.a.qi -= 0.09; c.x *= 1 + 0.3 * c.s; c.p -= 0.1 * c.s; return true; } } },
    divine: { w: ["불리한 자리에서 더 깊어지고", "몰릴수록 깊이를 드러낸다"], t: ["몰린 자리에서 무공의 깊이가 비로소 드러났다.", "몰아붙였다고 여긴 순간 상대의 손이 깊어졌다."],
      pre: (c) => { if (c.a.hp < c.d.hp || (c.a.mom || 0) < -0.2) { c.x *= 1 + 0.24 * c.s; c.p -= 0.07 * c.s; return c.r(0.5); } } },
    wave: { w: ["싸움이 길어질수록 물결처럼 불어나고", "싸움이 길어질수록 물결처럼 불어난다"], t: ["물결이 겹치듯 앞 수의 힘 위에 다음 수가 얹혔다.", "물결이 겹치듯 갈수록 무거워진다."],
      pre: (c) => { const n = Math.min(6, (c.a.acts || 0) - 2); if (n > 0) { c.x *= 1 + 0.075 * c.s * n; return n >= 4; } c.x *= 0.97; } },
    mount: { w: ["제자리에 서서 받고 난 다음에 무겁게 치고", "제자리에 버티고 섰다가 무겁게 친다"], t: ["받아 내고 선 자리에서 그대로 내리눌렀다.", "꿈쩍도 하지 않던 자리에서 무거운 수가 나왔다."],
      dpost: (c) => { if (c.out === "block") c.ds.stood = Math.min(2, (c.ds.stood || 0) + 1); }, pre: (c) => { if (c.as.stood) { c.x *= 1 + 0.18 * c.s * c.as.stood; c.as.stood = 0; return true; } } },
    pine: { w: ["흐트러진 자세를 금세 바로 세우고", "흐트러진 자세를 금세 바로 세운다"], t: ["흐트러졌던 자세가 어느새 바로 섰다.", "흐트러뜨렸다고 여겼는데 상대는 벌써 바로 섰다."],
      pre: (c) => { if ((c.a.lag || 0) > 0 || (c.a.mom || 0) < -0.25) { c.a.lag = (c.a.lag || 0) * 0.3; c.a.mom = Math.max(0, c.a.mom || 0) + 0.12 * c.s; c.a.sta = clamp(c.a.sta + 0.05, 0, 1); c.a.calm = Math.max(c.a.calm || 0, 0.1 * c.s); return c.r(0.4); } } },
    glare: { w: ["눈부신 빛으로 첫 대응을 늦추고", "눈부신 빛으로 상대의 대응을 늦춘다"], t: ["빛이 번쩍인 순간 상대가 눈을 찡그렸다.", "빛에 눈을 찡그린 사이 수가 지나갔다."],
      pre: (c) => { if (c.guard === "피하기" || c.guard === "되받아치기") { c.p -= 0.13 * c.s; return c.r(0.6); } } },
    quake: { w: ["발밑을 흔들어 피할 자리를 없애고", "발밑을 흔들어 피할 자리를 없앤다"], t: ["땅이 울려 상대의 발이 엉켰다.", "발밑이 울려 걸음이 엉켰다."],
      post: (c) => { if (c.out === "evade") { c.tire(0.07); c.late(0.08); return c.r(0.6); } if (landed(c.out)) c.tire(0.04); } },
    startle: { w: ["뜻밖의 첫수로 놀라게 하고", "뜻밖의 첫수로 상대를 놀라게 한다"], t: ["상대가 처음 보는 수에 손이 늦었다.", "처음 보는 수였다. 손이 늦었다."],
      pre: (c) => { const m = (c.as.shown = c.as.shown || {}); if (!m[c.form.n]) { m[c.form.n] = 1; c.p -= 0.15 * c.s; return true; } } },
    void: { w: ["버릇을 남기지 않고", "버릇을 남기지 않아 몇 번을 겪어도 읽히지 않는다"], t: ["몇 번을 겪고도 상대는 내 수를 읽지 못했다.", "몇 번을 겪고도 이 수가 어디서 나오는지 모르겠다."],
      pre: (c) => { if ((c.a.acts || 0) >= 4) { c.p -= 0.09 * c.s; return c.r(0.3); } } },
    star: { w: ["흩어진 점을 한 자리에 모아 찌르고", "흩어진 점을 한 자리에 모아 찌른다"], t: ["앞서 다친 자리에 다시 꽂혔다.", "앞서 다친 자리에 다시 꽂혔다."],
      pre: (c) => { const n = Object.values(c.d.hurt || {}).reduce((s, v) => s + v, 0); if (n) { c.x *= 1 + 0.12 * c.s * Math.min(3, n); return true; } } },
    cloud: { w: ["구름에 가린 듯 오는 데를 감추고", "구름에 가린 듯 어디서 오는지 감춘다"], t: ["구름이 걷힌 자리에서 칼끝이 나왔다. 상대가 엉뚱한 쪽을 막고 있었다.", "어디서 오는지 보이지 않았다. 엉뚱한 쪽을 막고 있었다."],
      pre: (c) => { if (c.as.mist) { c.p -= 0.13 * c.s; c.as.mist = 0; return c.r(0.6); } }, post: (c) => { if (!landed(c.out)) c.as.mist = 1; } },
    dash: { w: ["손을 거두는 것이 빨라 곧바로 또 치고", "손을 거두는 것이 빨라 곧바로 또 친다"], t: ["거두는 손이 빨라 다음 수가 벌써 준비되었다.", "막 받아 냈는데 다음 수가 벌써 와 있었다."],
      post: (c) => { c.late(-0.16, c.a); c.a.sta = clamp(c.a.sta - 0.015, 0, 1); return c.r(0.25); } },
    gale: { w: ["거리를 단숨에 좁혀 들고", "거리를 단숨에 좁혀 든다"], t: ["떨어져 있던 거리가 한 걸음에 사라졌다.", "멀리 있던 상대가 어느새 코앞이었다."],
      pre: (c) => { if (c.gap > 0) { c.near(); c.x *= 1 + 0.12 * c.s * c.gap; c.p -= 0.05 * c.s; return true; } } },
    hard: { w: ["막는 손을 힘으로 뚫고", "막는 손을 힘으로 뚫는다"], t: ["막은 손을 그대로 뚫고 들어갔다.", "막았는데 힘이 손을 뚫고 들어왔다."],
      pre: (c) => { if (c.guard === "막기") c.p -= 0.15 * c.s; else if (c.guard === "흘리기") c.p += 0.02; }, post: (c) => { if (c.out === "block") { c.hurtD(0.05 * c.s); return c.r(0.5); } } },
    stone: { w: ["돌처럼 굳어 상대를 먼저 지치게 하고", "돌처럼 굳어 상대를 먼저 지치게 한다"], t: ["돌을 친 것처럼 상대의 어깨가 먼저 처졌다.", "돌을 치는 것 같다. 내 어깨가 먼저 처진다."],
      dpost: (c) => { c.a.sta = clamp(c.a.sta - 0.045 * c.s, 0, 1); return c.a.sta < 0.5 && c.r(0.4); }, pre: (c) => { if (c.d.sta < 0.45) c.x *= 1 + 0.16 * c.s; } },
    tyrant: { w: ["기세를 잡으면 놓지 않고", "기세를 잡으면 끝까지 밀어붙인다"], t: ["잡은 기세를 놓지 않고 그대로 밀어붙였다.", "한 번 밀리자 끝없이 밀어붙인다."],
      pre: (c) => { const m = c.a.mom || 0; if (m > 0.05) { c.p -= 0.07 * c.s; c.x *= 1 + 0.42 * c.s * Math.min(1, m + 0.2); return m > 0.3; } if (m < -0.3) c.x *= 0.95; } },
    dark: { w: ["드러나지 않게 스며들어 숨을 빼앗고", "드러나지 않게 스며들어 숨을 빼앗는다"], t: ["아무 일도 없는 듯했는데 상대의 숨이 거칠어졌다.", "맞은 것도 아닌데 숨이 차오른다."],
      post: (c) => { if (c.out !== "evade" && c.out !== "miss") { c.tire(0.055); return c.d.sta < 0.5 && c.r(0.5); } } },
    seize: { w: ["베기보다 붙잡아 꺾고", "베기보다 붙잡아 꺾는다"], t: ["손목을 잡아 꺾었다. 상대의 손이 묶였다.", "손목이 잡혔다. 뿌리치는 사이 손이 묶였다."],
      post: (c) => { if (c.out !== "evade" && c.gap <= 1 && c.r(0.5)) { c.late(0.22); c.d.calm = 0; c.d.exposed = Math.max(c.d.exposed || 0, 0.1 * c.s); c.add("bind", 0.45, 14); return true; } } },
    calmly: { w: ["서두르지 않고 상대가 지칠 때를 기다리고", "서두르지 않고 상대가 지칠 때를 기다린다"], t: ["기다린 보람이 있었다. 상대의 발이 무거워졌을 때 들어갔다.", "지친 발을 고쳐 딛는 순간을 상대는 기다리고 있었다."],
      pre: (c) => { if (c.a.sta > c.d.sta + 0.12) { c.x *= 1 + 0.24 * c.s; c.p -= 0.05 * c.s; return true; } } },
    // 짐승: 움직임이 하는 일
    dragon: { beast: 1, w: ["용처럼 굽어 들어 비킨 쪽을 따라가고", "용처럼 굽어 들어 비킨 쪽을 따라간다"], t: ["비킨 쪽으로 용이 몸을 틀듯 다시 굽어 들었다.", "비켰는데 용이 몸을 틀듯 다시 굽어 들어왔다."],
      post: (c) => { if (c.out === "evade" && c.r(0.7)) { c.hurtD(0.07 * c.s); return true; } } },
    tiger: { beast: 1, w: ["물러서는 상대를 호랑이처럼 덮치고", "물러서는 상대를 호랑이처럼 덮친다"], t: ["물러서는 상대를 위에서 덮쳤다.", "물러서는 순간 위에서 덮쳐 왔다."],
      pre: (c) => { if (c.ds.back || c.guard === "피하기") { c.x *= 1 + 0.28 * c.s; c.p -= 0.06 * c.s; c.ds.back = 0; return true; } } },
    crane: { beast: 1, w: ["학처럼 한 발로 비키며 쪼고", "학처럼 한 발로 비키며 쫀다"], t: ["비킨 발이 땅에 닿기 전에 부리처럼 쪼았다.", "헛친 순간 비킨 쪽에서 부리처럼 찔러 왔다."],
      dpost: (c) => { if (c.out === "evade") { c.hurtA(0.035 * c.s); return c.r(0.8); } }, post: (c) => { c.a.calm = Math.max(c.a.calm || 0, 0.06 * c.s); } },
    eagle: { beast: 1, w: ["매처럼 빈 곳을 내려다보다 떨어지고", "매처럼 내려다보다 빈 곳에 떨어진다"], t: ["비어 있던 자리로 매가 떨어지듯 내리꽂았다.", "비운 줄도 몰랐던 자리로 매가 떨어지듯 꽂혔다."],
      pre: (c) => { if (c.d.exposed || c.d.open || (c.d.lag || 0) > 0 || c.d.sta < 0.55) { c.x *= 1 + 0.4 * c.s; c.p -= 0.08 * c.s; return true; } } },
    phoenix: { beast: 1, w: ["물러서며 봉황의 깃처럼 되치고", "물러서며 봉황의 깃처럼 되친다"], t: ["물러선 자리에서 깃이 펼쳐지듯 되쳤다.", "물러서는 줄 알았는데 깃이 펼쳐지듯 되쳐 왔다."],
      dpost: (c) => { c.ds.fan = landed(c.out) ? 2 : 1; }, pre: (c) => { if (c.as.fan) { c.x *= 1 + 0.1 * c.s * c.as.fan; c.p -= 0.03 * c.s * c.as.fan; const v = c.as.fan === 2; c.as.fan = 0; return v; } } },
    wolf: { beast: 1, w: ["다친 상대를 늑대처럼 물고 늘어진다", "다친 상대를 늑대처럼 물고 늘어진다"], t: ["다친 자리를 늑대처럼 다시 물었다. 놓아주지 않는다.", "다친 자리를 다시 물렸다. 떨쳐지지 않는다."],
      pre: (c) => { const v = clamp(Object.values(c.d.hurt || {}).reduce((s, x) => s + x, 0) * 0.35 + (0.75 - c.d.hp), 0, 1); if (v > 0.15) { c.x *= 1 + 0.34 * c.s * v; c.p -= 0.06 * c.s * v; if (c.gap > 0) c.near(); return v > 0.3; } } },
    python: { beast: 1, w: ["구렁이처럼 감아 놓아주지 않고", "구렁이처럼 감아 놓아주지 않는다"], t: ["감아 붙었다. 상대가 빠져나가지 못한다.", "감겼다. 빼려 할수록 조여 온다."],
      post: (c) => { if (landed(c.out) || held(c.out)) { c.ds.coil = Math.min(3, (c.ds.coil || 0) + 1); c.near(); if (c.ds.coil >= 2) { c.late(0.08 * c.s); return c.r(0.6); } } else c.ds.coil = 0; }, pre: (c) => { if (c.ds.coil && c.guard === "피하기") c.p -= 0.09 * c.s * c.ds.coil; } },
    bear: { beast: 1, w: ["곰처럼 맞으면서 후려치고", "곰처럼 맞으면서 후려친다"], t: ["맞은 것은 아랑곳없이 후려쳤다.", "맞고도 아랑곳없이 후려쳐 왔다."],
      dpost: (c) => { if (landed(c.out)) c.ds.sting = 1; }, pre: (c) => { if (c.as.sting) { c.x *= 1 + 0.26 * c.s; c.as.sting = 0; return true; } } },
    // 두 글자가 만나 새로 하는 일
    shatter: { pair: 1, w: ["얼린 자리를 깨뜨리고", "얼린 자리를 깨뜨린다"], t: ["얼어붙은 자리가 유리처럼 깨졌다.", "얼어붙은 자리가 깨지며 살이 갈라졌다."], pre: (c) => { if (c.ds.iced) { c.ds.iced = 0; c.x *= 1 + 0.55 * c.s; return true; } } },
    bite: { pair: 1, w: ["쇠 이빨로 문 자리를 놓지 않고", "쇠 이빨로 문 자리를 놓지 않는다"], t: ["쇠 이빨에 물린 듯 상대의 병기가 빠지지 않았다.", "쇠 이빨에 물린 듯 병기가 빠지지 않는다."], post: (c) => { if (held(c.out) && c.r(0.5)) { c.late(0.16); c.near(); return true; } } },
    wildfire: { pair: 1, w: ["바람을 탄 불을 옮겨 붙이고", "바람을 탄 불을 옮겨 붙인다"], t: ["불이 바람을 타고 번졌다.", "불이 바람을 타고 온몸으로 번졌다."], post: (c) => { if (c.lv(c.d, "burn") > 0.2 && c.out !== "miss") { c.hurtD(0.03 * c.s); return true; } } },
    needle: { pair: 1, w: ["여러 번 스쳐 독을 겹치고", "여러 번 스쳐 독을 겹친다"], t: ["독이 돌기 시작한 몸에 또 스쳤다.", "독이 도는 몸을 또 스치고 지나갔다."], pre: (c) => { if (c.lv(c.d, "poison") > 0.2) { c.p -= 0.12 * c.s; return true; } } },
    hunt: { pair: 1, w: ["피 냄새를 따라가고", "피 냄새를 따라 끝까지 쫓는다"], t: ["피 냄새를 좇아 한 번 더 뛰어들었다.", "피 냄새를 좇아 한 번 더 뛰어들어 왔다."], post: (c) => { if (landed(c.out) && c.lv(c.d, "bleed") > 0.2 && c.r(0.4)) { c.hurtD(0.045 * c.s); return true; } } },
    storm: { pair: 1, w: ["벼락을 몰고 다니고", "구름처럼 흘리다 벼락을 떨어뜨린다"], t: ["흘러가던 획 끝에서 벼락이 떨어졌다.", "흘러가던 획 끝에서 벼락이 떨어졌다."], pre: (c) => { if (c.as.run >= 1 || c.as.lent) { c.x *= 1 + 0.2 * c.s; return true; } } },
    mirage: { pair: 1, w: ["그림자마다 칼을 숨기고", "그림자마다 칼을 숨긴다"], t: ["그림자 가운데 하나가 진짜로 베었다.", "그림자인 줄 알고 버려둔 것이 베고 지나갔다."], post: (c) => { if (c.out === "evade" && c.r(0.5)) { c.hurtD(0.04 * c.s); return true; } } },
  };
  // 저만의 규칙을 가진 무공. 이름의 글자보다 앞선다
  const OWN = {
    이십사수매화검법: { w: ["", "꽃잎이 쌓일수록 어느 것이 칼인지 알 수 없다. 마지막 한 송이만 진짜다"], t: ["흩날리던 꽃잎 가운데 하나가 칼이었다.", "꽃잎 하나가 뺨을 스쳤다. 그것이 칼이었다."], pre: (c) => { const n = (c.as.petal = (c.as.petal || 0) + 1); c.p -= 0.035 * c.s * Math.min(5, n); if (n >= 5) { c.as.petal = 0; c.x *= 1.7; return true; } } },
    매화검법: { w: ["", "꽃잎 같은 허초를 뿌리고 그 사이로 찌른다"], t: ["흩어진 꽃 사이로 칼끝이 나왔다.", "흩어진 꽃 사이에서 칼끝이 나왔다."], pre: (c) => { const n = (c.as.petal = (c.as.petal || 0) + 1); if (n >= 3) { c.as.petal = 0; c.p -= 0.25 * c.s; return true; } } },
    태극혜검: { w: ["", "먼저 치면 평범하다. 상대가 힘을 실을수록 크게 돌려보낸다"], t: ["받은 힘을 원으로 닫아 그대로 돌려보냈다.", "내 힘이 원에 갇혀 고스란히 되돌아왔다."], pre: (c) => { if (c.as.circle) { c.x *= 1 + Math.min(1, c.as.circle) ; c.p -= 0.12; c.as.circle = 0; return true; } c.x *= 0.88; }, dpost: (c) => { c.ds.circle = Math.min(1.2, (c.ds.circle || 0) + (held(c.out) ? 0.5 : 0.25) * (c.mk === "강" || c.mk === "중" ? 1.6 : 1)); } },
    태극검: { w: ["", "상대의 힘이 끝난 자리에서 시작한다"], t: ["상대의 힘이 다한 자리에서 칼이 나갔다.", "내 힘이 다한 자리에서 상대의 칼이 시작되었다."], dpost: (c) => { if (c.out !== "hit") c.ds.lent = 1; }, pre: (c) => { if (c.as.lent) { c.as.lent = 0; c.x *= 1.3; return true; } } },
    창궁무애검법: { w: ["", "첫수를 받으면 물러설 자리가 사라진다"], t: ["하늘을 가른 듯한 한 획에 상대가 물러설 자리를 잃었다.", "하늘이 통째로 내려오는 것 같았다. 물러설 자리가 없다."], pre: (c) => { if (c.as.sky && c.guard === "피하기") { c.p -= 0.28; return true; } }, post: (c) => { if (!c.as.sky && c.out !== "evade" && c.out !== "miss") { c.as.sky = 1; c.tire(0.12); return true; } } },
    제왕검형: { w: ["", "물러서지 않고 한 걸음씩 다가가 누른다"], t: ["한 걸음 다가설 때마다 상대의 칼끝이 내려갔다.", "한 걸음 다가올 때마다 칼끝이 무거워진다."], post: (c) => { c.as.step = Math.min(5, (c.as.step || 0) + 1); c.near(); c.tire(0.025 * c.as.step); return c.as.step >= 3 && c.r(0.5); } },
    사일검법: { w: ["", "저보다 높은 상대에게 첫수가 산다"], t: ["해를 등진 첫수가 높은 상대의 눈을 찔렀다.", "해를 등진 한 점이 눈으로 날아들었다."], pre: (c) => { if (!c.as.sun) { c.as.sun = 1; const up = (c.d.realm || 0) >= (c.a.realm || 0); c.p -= up ? 0.4 : 0.15; c.x *= up ? 1.5 : 1.1; return true; } } },
    오호단문도: { w: ["", "다섯 번 몰아쳐 병기부터 부순다. 끊기면 처음부터다"], t: ["다섯 번째 도가 떨어졌다. 받아 낸 병기가 버티지 못했다.", "다섯 번째 도까지는 받아 낼 수 없었다."], post: (c) => { c.as.five = c.out === "evade" || c.out === "miss" || c.out === "parry" ? 0 : (c.as.five || 0) + 1; c.tire(0.05 * c.as.five); if (c.as.five >= 4) { c.as.five = 0; if (!c.d.broken && !c.bareD) { c.d.broken = 1; return "snap"; } c.hurtD(0.12); return true; } }, pre: (c) => { c.x *= 1 + 0.16 * (c.as.five || 0); c.p -= 0.04 * (c.as.five || 0); } },
    타구봉법: { w: ["", "제 힘이 모자라도 상대의 기세를 빌린다"], t: ["사납게 덤비던 기세가 제 다리에 걸렸다.", "기세 좋게 나갔다가 봉에 걸려 휘청였다."], pre: (c) => { const m = Math.max(0, c.d.mom || 0) + (c.d.recentMyo === "강" || c.d.recentMyo === "중" ? 0.35 : 0); if (m > 0.2) { c.x *= 1 + 0.6 * Math.min(1, m); c.p -= 0.15 * Math.min(1, m); return true; } } },
    백보신권: { w: ["", "백 걸음 밖에서도 주먹이 닿는다"], t: ["주먹은 여기 있는데 상대의 가슴이 먼저 패였다.", "닿지도 않은 주먹에 가슴이 패였다."], pre: (c) => { if (c.gap === 2) { c.x *= 1.6; c.p -= 0.22; return true; } if (c.gap === 0) c.x *= 0.92; }, post: (c) => { if (landed(c.out)) c.away(); } },
    칠상권: { w: ["", "겉보다 속을 먼저 상하게 한다. 치는 사람도 상한다"], t: ["겉은 멀쩡한데 상대가 피를 토했다. 내 속도 뒤집혔다.", "겉은 멀쩡한데 속이 뒤집혔다. 치는 쪽도 입가를 닦는다."], post: (c) => { if (c.out === "block" || landed(c.out)) { c.add("internal", 0.7, 60); if (c.out === "block") c.hurtD(0.08); c.cost(0.016); return true; } } },
    만천화우: { w: ["", "하늘을 덮어 피할 자리가 없다. 쏟고 나면 빈손이다"], t: ["하늘이 어두워졌다. 어디로 피해도 침이 있었다.", "하늘이 어두워졌다. 피할 데가 없었다."], pre: (c) => { if (!c.as.rain) { c.as.rain = 1; c.p *= c.guard === "피하기" ? 0.15 : 0.55; c.x *= 1.8; return true; } c.x *= 0.85; } },
    밀종대수인: { w: ["", "손바닥이 닿고 나서 두 번째 힘이 온다"], t: ["늦게 온 힘이 상대의 등으로 빠져나갔다.", "막았다고 여긴 다음에 두 번째 힘이 왔다."], post: (c) => { if (c.out === "block" || landed(c.out)) { c.hurtD(c.out === "block" ? 0.09 : 0.05); return true; } } },
    천마신공: { w: ["", "다른 마공을 굴복시키고 마성에 먹히지 않는다"], t: ["검은 기운 앞에서 상대의 기세가 꺾였다.", "검은 기운이 내 기운을 먹어 들어온다."], pre: (c) => { if (c.d.way === "마공") { c.p -= 0.2; c.x *= 1.25; } c.a.exposed = 0; const q = Math.min(c.d.qi || 0, 0.07); c.d.qi -= q; c.a.qi = clamp(c.a.qi + q, 0, 1); c.x *= 1.15; c.tire(0.03); return c.r(0.4); } },
    천마군림보: { w: ["", "걸음마다 상대의 무릎을 굳힌다"], t: ["한 걸음에 상대의 무릎이 굳었다.", "한 걸음 다가왔을 뿐인데 무릎이 굳었다."], post: (c) => { c.late(0.2); c.tire(0.04); return c.r(0.6); } },
    빙백신공: { w: ["", "느리게 하는 데서 그치지 않고 얼린다. 언 자리는 깨진다"], t: ["얼어붙은 자리가 깨졌다.", "얼어붙은 자리가 깨졌다."], pre: (c) => { if (c.ds.iced) { c.ds.iced = 0; c.x *= 1.8; return true; } }, post: (c) => { if (c.out !== "evade" && c.out !== "miss") { c.ds.rime = (c.ds.rime || 0) + 0.55; c.late(0.1); if (c.ds.rime >= 1) { c.ds.rime = 0; c.ds.iced = 1; c.add("freeze", 0.8, 14); } } } },
    자하신공: { w: ["", "싸움이 길어져도 내력이 마르지 않는다"], t: ["숨이 가쁠 때가 되었는데 단전이 도로 차올랐다.", "지칠 때가 되었는데 자줏빛이 도로 짙어졌다."], pre: (c) => { c.a.qi = clamp((c.a.qi || 0) + 0.05, 0, 1); c.a.sta = clamp(c.a.sta + 0.04, 0, 1); const n = Math.min(8, c.a.acts || 0); c.x *= 1 + 0.055 * n; return n >= 6; } },
    혈영대법: { w: ["", "상대가 흘린 피를 제 힘으로 쓴다"], t: ["바닥의 피가 내 쪽으로 끌려왔다. 상처가 아문다.", "바닥의 내 피가 상대에게 끌려간다."], post: (c) => { const v = c.lv(c.d, "bleed"); if (landed(c.out)) c.add("bleed", 0.3, 50); if (v > 0.15) { c.a.hp = clamp(c.a.hp + 0.03 * Math.min(1.5, v), 0, 1); return true; } } },
    항룡십팔장: { w: ["", "한 장에 다 쓰지 않는다. 남긴 힘이 다음 장을 키운다"], t: ["남겨 둔 힘이 다음 장에 겹쳤다. 용이 울었다.", "앞 장보다 무거운 장이 왔다. 용이 우는 소리가 났다."], pre: (c) => { const n = (c.as.held = Math.min(4, (c.as.held || 0) + 1)); c.x *= 0.92 + 0.2 * n; return n >= 4; }, post: (c) => { if (c.out === "evade" || c.out === "miss") c.as.held = Math.max(1, (c.as.held || 1) - 1); else c.tire(0.05); } },
    철랑도법: { w: ["", "쇠 늑대처럼 낮게 파고들어 문다. 문 병기도 상처도 놓지 않는다"], t: ["쇠 늑대가 문 듯 상처가 벌어졌다. 한 번 문 자리는 놓지 않는다.", "쇠 이빨에 물린 것 같다. 떨치려 하자 상처가 더 벌어졌다."], post: (c) => { if (landed(c.out)) { c.ds.jaw = (c.ds.jaw || 0) + 1; c.near(); if (c.ds.jaw >= 2) { c.add("bleed", 0.35, 45); return true; } } else if (c.out === "block") { c.ds.wear = (c.ds.wear || 0) + 0.2; } }, pre: (c) => { if (c.ds.jaw) c.x *= 1 + 0.07 * Math.min(3, c.ds.jaw); } },
  };
  for (const n in OWN) { OWN[n].own = 1; ACT["own:" + n] = OWN[n]; }

  // ---------- 글자 ----------
  // [하는 일, 빛깔·재질, 짐승]
  const GLYPH = {};
  const put = (s, act, mat, beast) => { for (const g of s.split(" ")) GLYPH[g] = { act, mat, beast }; };
  put("중 태산", "heavy"); put("패", "tyrant"); put("철", "iron", "iron"); put("강", "hard"); put("석", "stone", "iron"); put("쾌 급", "swift"); put("속", "dash"); put("질", "gale"); put("풍 비", "wind", "wind"); put("유", "soft", "water"); put("운", "cloud", "cloud");
  put("정 명 심 안", "eye"); put("장 원", "reach"); put("연 연환 련", "chain"); put("섬 일 단혼", "flash"); put("환 영 몽 무영", "phantom", "shade");
  put("빙 한 설 빙백 한빙", "frost", "frost"); put("월", "frost", "moon"); put("화 염 열", "flame", "fire"); put("양 태양 홍련", "flame", "sun");
  put("뇌 뢰 벽력 전", "bolt", "bolt"); put("독 오독", "venom", "venom"); put("사", "venom", "venom", "snake"); put("혈", "blood", "blood");
  put("파 단 절 쇄", "sunder"); put("탄 반", "rebound"); put("흡 탈", "drain", "shade"); put("혼 섭 탈혼 귀", "soul", "ghost"); put("금강 불괴 나한", "adamant", "gold");
  put("태극 양의 혼원", "taiji", "taiji"); put("천 제 왕 제왕", "crown"); put("마 수라", "demon", "demon"); put("멸 겁", "ruin", "demon"); put("신 여래", "divine", "gold");
  put("수 강하 해 파도 랑아", "wave", "water"); put("목", "pine", "wood"); put("토", "mount", "earth"); put("금", "iron", "gold");
  put("산 대 악", "mount"); put("송 죽 매 난 국", "pine", "wood"); put("광 휘", "glare", "sun"); put("진", "quake"); put("경 흔", "startle"); put("무 허 공", "void"); put("성 북두 유성", "star", "moon");
  put("룡 용 비룡", "dragon", "", "dragon"); put("호 맹호 백호", "tiger", "", "tiger"); put("학 백학", "crane", "", "crane"); put("응", "eagle", "", "eagle"); put("봉 봉황", "phoenix", "", "phoenix"); put("랑", "wolf", "", "wolf"); put("망", "python", "", "snake"); put("웅", "bear", "", "bear");
  put("흑", "", "black"); put("현 음", "dark", "black"); put("선 도 태을", "calmly"); put("백 은 옥", "", "white"); put("청 창", "", "blue"); put("홍 적", "", "red"); put("자 자하", "", "purple"); put("황", "", "gold"); put("매화", "phantom", "plum");
  const KEYS = Object.keys(GLYPH).sort((a, b) => b.length - a.length);
  const KIND = /(비도술|암기술|금나수|검법|도법|권법|장법|지법|조법|각법|퇴법|창법|봉법|곤법|편법|부법|독공|음공|검식|도식|검결|도결|검공|도공|권공|장공|검술|도술|창술|신권|신장|신지|신공|진법|검진|장력|검|도|권|장|지|조|각|퇴|창|봉|편|침|표|술|공|결|진|식|수)$/;
  // 땅과 사람을 가리키는 말은 그 글자의 뜻으로 읽지 않는다
  const PLACE = /남소림|소림|화산|천산|점창|무당|아미|공동|곤륜|청성|종남|남궁|개방|어림|황위|낭인|포쾌|삼청|태청|진무|천축|장강|황하|가전|아라한/g;
  const COUNT = /(일|이|삼|사|오|육|칠|팔|구|십|백)+(식|수|초|절|로)/g;
  const memo = new Map();
  function letters(name) {
    let s = String(name || "").replace(/ /g, "").replace(COUNT, "·").replace(PLACE, "·");
    const cut = s.replace(KIND, ""); if (cut) s = cut;
    const out = [];
    for (let i = 0; i < s.length;) { const k = KEYS.find((g) => s.startsWith(g, i)); if (k) { out.push(k); i += k.length; } else i++; }
    return out;
  }
  // 두 글자가 만나 생기는 일
  const PAIR = [["frost", "sunder", "shatter"], ["iron", "wolf", "bite"], ["flame", "wind", "wildfire"], ["venom", "swift", "needle"], ["venom", "wind", "needle"], ["blood", "wolf", "hunt"], ["soft", "bolt", "storm"], ["phantom", "sunder", "mirage"], ["phantom", "flash", "mirage"], ["frost", "hard", "shatter"], ["cloud", "bolt", "storm"], ["venom", "dash", "needle"], ["flame", "gale", "wildfire"]];
  // 세력의 손버릇. 이름에 드러나지 않는 결이다
  const SCHOOL = {
    phantom: "huashan sado", soft: "wudang quanzhen", adamant: "shaolin putuo potala leiyin", startle: "salmun dongyingro jianke", flash: "diancang jiange dugu", pine: "zhongnan qingyuan songshanp", chain: "peng nokrim baji", crown: "namgung zhao huangfu", quake: "gaibang", heavy: "yuchi taishanp", sunder: "kongtong", crane: "emei hengshanN", wind: "kunlun qingcheng xueshan", venom: "tang wudu", demon: "demon blood", drain: "riyue helian", flame: "taiyanggong mingjiao", frost: "bingung beigong", wave: "haidongp haisha river hainan", reach: "yang yue", eye: "murong zhuge sima", tiger: "beast", soul: "xiaoleiyin", glare: "persia dansha", seize: "jinyiwei dongchang xichang jinjun river", calmly: "taibai luofu liushan jiuhua", dash: "qingbang tengpai", gale: "kuangfeng mazei",
  };
  const BYSCHOOL = {}; for (const k in SCHOOL) for (const f of SCHOOL[k].split(" ")) BYSCHOOL[f] = k;
  // 무공 하나를 푼다. def: 무공 자료(없으면 이름만), sung: 열두 성으로 고른 값
  function of(def, sung) {
    const n = typeof def === "string" ? def : def && def.n; if (!n) return null;
    const d = typeof def === "string" ? {} : def, g = Math.max(0, GRADES.indexOf(d.g)), key = n + "/" + g + "/" + (d.f || "") + "/" + (d.inv ? (d.inv.acts || []).join() : "");
    let p = memo.get(key);
    if (!p) {
      const L = letters(n), acts = [], mats = []; let beast = "";
      if (OWN[n]) acts.push("own:" + n);
      for (const k of L) { const x = GLYPH[k]; if (x.mat && !mats.includes(x.mat)) mats.push(x.mat); if (x.beast) beast = x.beast; }
      // 짐승과 재질이 이름의 얼굴이다. 먼저 싣고 나머지 글자를 등급만큼 싣는다
      const order = [...L.filter((k) => GLYPH[k].beast), ...L.filter((k) => !GLYPH[k].beast && GLYPH[k].mat), ...L.filter((k) => !GLYPH[k].beast && !GLYPH[k].mat)];
      for (const k of (d.inv && d.inv.acts) || []) if (ACT[k] && !acts.includes(k)) acts.push(k); // 창안한 무공이 고른 조각
      const cap = MANY[g] + (OWN[n] ? 1 : 0);
      for (const k of order) { const x = GLYPH[k].act; if (x && !acts.includes(x) && acts.length < cap) acts.push(x); }
      const sc = BYSCHOOL[d.f]; if (sc && !acts.includes(sc) && (g >= 2 || !acts.length)) acts.push(sc);
      if (g >= 2) for (const [a, b, c] of PAIR) if (acts.includes(a) && acts.includes(b)) { acts.push(c); break; }
      const BYEL = { 화: "fire", 수: "water", 목: "wood", 토: "earth", 금: "gold" };
      if (!mats.length && d.sp) mats.push({ 뇌: "bolt", 독: "venom", 혈: "blood" }[d.sp] || ""); if (!mats.filter(Boolean).length && d.wx) mats.push(BYEL[d.wx] || "");
      p = { n, g, letters: L, acts, mat: mats.filter(Boolean)[0] || "", mat2: mats.filter(Boolean)[1] || "", beast, own: !!OWN[n], el: /빙|한|설/.test(L.join("")) ? "cold" : /뇌|뢰|벽력|전/.test(L.join("")) ? "lightning" : null };
      memo.set(key, p);
    }
    return { ...p, s: DEEP[g] * (0.62 + 0.38 * clamp((sung == null ? 9 : sung) / 12, 0, 1)) };
  }
  // 설명 한 줄: 이 무공은 어떻게 싸우는가
  function word(def) {
    const p = of(def); if (!p || !p.acts.length) return "";
    if (p.own) return ACT[p.acts[0]].w[1] + ".";
    const l = p.acts.filter((k) => !ACT[k].pair).slice(0, 3).map((k) => ACT[k]), out = [];
    for (let i = 0; i < l.length; i++) out.push(i < l.length - 1 ? l[i].w[0].replace(/늘어진다$/, "늘어지고") : l[i].w[1]);
    return out.join(", ") + ".";
  }

  // ---------- 판정기에서 ----------
  function ctx(B, a, d, form, mk, guard, gap, h) {
    const c = { B, a, d, form, mk, guard, gap, p: 0, x: 1, s: 1, as: (a.ps = a.ps || {}), ds: (d.ps = d.ps || {}), hap: [], bareD: h.bare, lv: h.lv };
    const up = (d.realm || 0) - (a.realm || 0);
    c.wall = up > 0 ? (up > 1 ? 0.3 : 0.55) : 1; // 높은 경지 앞에서는 무공의 개성도 덜 통한다
    c.r = (q) => B.R() < clamp(q * Math.min(1.25, c.s + 0.15), 0, 0.95);
    c.tire = (v) => { d.sta = clamp(d.sta - v * c.s, 0, 1); };
    c.late = (v, who) => { const f = who || d; f.t += v * c.s * h.wait(f); };
    c.away = () => { if (h.gapTo(Math.min(2, gap + 1))) { c.ds.back = 1; } };
    c.near = () => h.gapTo(0);
    c.add = (k, pw, t) => h.add(d, k, pw * c.s, t);
    c.cost = (v) => { a.hp = Math.max(0.01, a.hp - v * Math.min(1, c.s)); };
    c.hurtA = (v) => { if (!B.guide) a.hp = Math.max(0.01, a.hp - v); };
    c.hurtD = (v) => { if (!B.guide) d.hp = Math.max(0.01, d.hp - v * (B.teach ? 0.35 : 1)); };
    return c;
  }
  function run(c, piece, owner, stage) {
    if (!piece) return;
    for (const k of piece.acts) {
      const f = ACT[k] && ACT[k][stage]; if (!f) continue;
      c.s = piece.s * (owner === c.a.id ? c.wall : (c.a.realm || 0) > (c.d.realm || 0) ? 0.55 : 1);
      const r = f(c); if (r) c.hap.push([owner, k, r]);
    }
  }
  // 한 수에 알릴 일은 하나다. 같은 일은 한 판에 두 번까지만 말한다
  function tell(c, ev) {
    const seen = (c.B.pieceSaid = c.B.pieceSaid || {});
    for (const [who, k, r] of c.hap) if (r === "snap") ev.push({ k: "piece", who, to: who === c.a.id ? c.d.id : c.a.id, act: k, art: c.form.n, snap: 1 });
    const l = c.hap.filter((x) => x[2] !== "snap" && (seen[x[0] + x[1]] || 0) < 2).sort((x, y) => (seen[x[0] + x[1]] || 0) - (seen[y[0] + y[1]] || 0) || (ACT[y[1]].own ? 1 : 0) - (ACT[x[1]].own ? 1 : 0))[0];
    if (l && !c.hap.some((x) => x[2] === "snap")) { seen[l[0] + l[1]] = (seen[l[0] + l[1]] || 0) + 1; ev.push({ k: "piece", who: l[0], to: l[0] === c.a.id ? c.d.id : c.a.id, act: l[1], art: c.form.n }); }
  }
  const say = (e) => (ACT[e.act] ? (e.snap && !ACT[e.act].own ? ["거듭 부딪친 끝에 상대의 병기가 부러졌다.", "거듭 부딪친 끝에 내 병기가 부러졌다."] : ACT[e.act].t)[e.who === "me" ? 0 : 1] : "");
  const api = { of, word, letters, ctx, run, tell, say, ACT, GLYPH, OWN, SCHOOL: BYSCHOOL };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.ART_PIECE = api;
})(typeof window !== "undefined" ? window : globalThis);
