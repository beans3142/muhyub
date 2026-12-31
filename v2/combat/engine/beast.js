// 짐승의 싸움(2026-12-31 사용자가 올린 짐승 그림 스물다섯 장): 짐승은 병기도 무공도 없다. 이빨과 발톱과 뿔로 덤비고, 가죽과 비늘로 받고, 속이지 않는다.
// 이름으로 몸의 갈래를 고르고(of), 판정기(bout.js)에 넘길 수를 만들고(spec), 싸움 화면이 쓰는 말을 짓는다(say).
//  갈래: arms 치는 것 [이름, 판정기가 아는 결(weapon), 오는 길(way), 다가오는 몸짓(come), 무딘가]   hide 받는 데   dodge 비키는 몸짓   part 몸의 이름   sty 결   open 마주 선 첫 줄   fall 쓰러지는 꼴   back 물러나 살피는 꼴
//  수의 이름은 그대로 글에 들어가는 말(송곳니, 앞발)이다. 초식처럼 낫표를 두르지 않는다(clean)
(function (root) {
  "use strict";
  const bat = (s) => { const t = String(s).replace(/[^가-힣]+$/, ""), c = t.charCodeAt(t.length - 1) - 0xac00; return c >= 0 && c <= 11171 ? c % 28 : 0; };
  const J = (w, a, b) => w + (bat(w) ? a : b), I = (w) => J(w, "이", "가"), EUL = (w) => J(w, "을", "를"), RO = (w) => w + (bat(w) && bat(w) !== 8 ? "으로" : "로");
  const four = { 팔: "앞다리", 손: "앞발", 다리: "뒷다리", 배: "옆구리", 가슴: "가슴", 목: "목덜미", 얼굴: "주둥이" };
  const F = {
    네발: { sty: "쾌", arms: [["송곳니", "조", "잡기", "송곳니를 드러내고 뛰어든다"], ["앞발", "조", "베기", "앞발을 휘두른다"], ["앞가슴", "장", "밀기", "온몸으로 덮쳐 온다", 1]], hide: "목덜미 털", dodge: "옆으로 뛰어 비켰다", part: four, open: "이를 드러내고 앞을 막았다", fall: "앞다리를 꺾고 모로 쓰러졌다", back: "낮게 으르렁거리며 옆으로 돈다" },
    곰: { sty: "강", arms: [["앞발", "조", "내려치기", "앞발을 높이 들어 내려친다"], ["이빨", "조", "잡기", "입을 벌리고 달려든다"], ["묵직한 몸", "장", "밀기", "네 발로 땅을 차고 밀어붙인다", 1]], hide: "두꺼운 가죽", dodge: "뒷발로 일어서며 물러났다", part: four, open: "뒷발로 일어서서 앞을 막았다", fall: "땅을 울리며 옆으로 넘어갔다", back: "앞발로 땅을 긁으며 콧김을 뿜는다" },
    원숭이: { sty: "쾌", arms: [["긴 팔", "조", "후리기", "긴 팔을 크게 휘두른다", 1], ["손톱", "조", "베기", "손톱을 세워 긋는다"], ["송곳니", "조", "잡기", "매달리듯 뛰어들며 문다"]], hide: "굵은 팔", dodge: "뒤로 재주를 넘어 비켰다", part: { ...four, 팔: "팔", 손: "손", 다리: "다리", 얼굴: "얼굴" }, open: "가슴을 두드리며 앞을 막았다", fall: "두 팔로 땅을 짚다가 엎어졌다", back: "주먹으로 땅을 짚고 이쪽을 노려본다" },
    뿔: { sty: "강", arms: [["뿔", "지", "찌르기", "머리를 숙이고 곧장 달려온다"], ["앞발굽", "각", "내려치기", "앞발굽을 들어 내리찍는다", 1], ["뿔 끝", "지", "후리기", "고개를 젖혀 아래에서 쳐올린다"]], hide: "뿔", dodge: "껑충 뛰어 비켰다", part: { ...four, 손: "앞발굽", 얼굴: "이마" }, open: "머리를 숙이고 앞을 막았다", fall: "앞무릎을 꿇고 고개를 떨구었다", back: "발굽으로 땅을 두 번 긁는다" },
    멧돼지: { sty: "강", arms: [["엄니", "지", "찌르기", "엄니를 앞세우고 달려든다"], ["엄니 끝", "지", "후리기", "고개를 흔들어 엄니를 쳐올린다"], ["묵직한 몸", "장", "밀기", "몸통째 들이받는다", 1]], hide: "뻣뻣한 등가죽", dodge: "몸을 틀어 비켜 달렸다", part: { ...four, 얼굴: "콧등" }, open: "콧김을 뿜으며 앞을 막았다", fall: "달리던 힘 그대로 땅에 코를 박았다", back: "콧김을 뿜으며 발굽으로 흙을 판다" },
    뱀: { sty: "쾌", arms: [["이빨", "지", "찌르기", "머리를 쏘아 물어 온다"], ["굵은 몸통", "조", "잡기", "몸통을 던져 휘감으려 든다", 1], ["꼬리", "편", "후리기", "꼬리를 휘두른다", 1]], hide: "비늘", dodge: "머리를 뒤로 빼 비켰다", part: { 팔: "목 아래", 손: "턱", 다리: "꼬리", 배: "옆구리", 가슴: "배", 목: "목", 얼굴: "눈가" }, open: "몸을 세우고 앞을 막았다", fall: "길게 풀어지며 늘어졌다", back: "몸을 사리고 혀를 날름거린다" },
    이무기: { sty: "강", arms: [["이빨", "지", "찌르기", "물보라를 일으키며 물어 온다"], ["꼬리", "편", "후리기", "꼬리로 땅을 쓸어 온다", 1], ["굵은 몸통", "조", "잡기", "몸통을 던져 휘감으려 든다", 1]], hide: "두꺼운 비늘", dodge: "긴 몸을 틀어 비켰다", part: { 팔: "목 아래", 손: "턱", 다리: "꼬리", 배: "옆구리", 가슴: "배", 목: "목", 얼굴: "눈가" }, open: "물에서 몸을 일으켜 앞을 막았다", fall: "긴 몸을 뒤틀다 무너져 내렸다", back: "수염을 곤두세우고 몸을 사린다" },
    새: { sty: "쾌", arms: [["부리", "지", "찌르기", "부리를 세워 내리꽂힌다"], ["발톱", "조", "잡기", "두 발톱을 벌리고 덮쳐 온다"], ["날개", "편", "후리기", "날개로 후려친다", 1]], hide: "날개깃", dodge: "날개를 쳐 떠올랐다", part: { 팔: "날개", 손: "날갯죽지", 다리: "발목", 배: "옆구리", 가슴: "가슴", 목: "목", 얼굴: "눈가" }, open: "날개를 펴고 앞을 막았다", fall: "깃을 흩으며 떨어졌다", back: "날개를 치며 높이를 벌린다" },
    거북: { sty: "강", arms: [["턱", "조", "잡기", "목을 길게 뽑아 물어 온다"], ["등딱지", "장", "밀기", "등딱지째 밀고 들어온다", 1], ["앞발", "조", "내려치기", "앞발을 들어 내리누른다", 1]], hide: "등딱지", dodge: "목을 등딱지 속으로 넣었다", part: { ...four, 얼굴: "콧등", 목: "목" }, open: "목을 길게 뽑고 앞을 막았다", fall: "네 다리를 펴고 주저앉았다", back: "목을 반쯤 넣고 이쪽을 본다" },
    두꺼비: { sty: "강", arms: [["혀", "편", "후리기", "긴 혀를 뻗어 온다", 1], ["묵직한 배", "장", "밀기", "높이 뛰어 온몸으로 덮친다", 1], ["뒷발", "각", "후리기", "몸을 돌려 뒷발로 찬다", 1]], hide: "미끄러운 등", dodge: "펄쩍 뛰어 비켰다", part: { ...four, 가슴: "배", 얼굴: "눈두덩" }, open: "목을 부풀리고 앞을 막았다", fall: "부풀렸던 목을 떨구며 엎어졌다", back: "목을 부풀리며 자세를 낮춘다" },
  };
  // 좁은 이름이 먼저다. 큰 그림의 이름표(ui/beastart.js NAME)와 같은 짐승을 같은 갈래로 읽는지 검사(tools/checks/check_beasts.cjs)가 본다
  const NAME = [[/이무기|교룡/, "이무기"], [/뱀$|구렁이|백사$|망$/, "뱀"], [/곰$|웅$/, "곰"], [/원숭이|원$|성성이/, "원숭이"], [/멧돼지/, "멧돼지"], [/사슴|백록|산양|염소|물소/, "뿔"], [/매$|수리$|청$|란$|봉황|학$/, "새"], [/거북|구$/, "거북"], [/두꺼비|섬$/, "두꺼비"]];
  const of = (name) => { const n = String(name || ""); for (const [re, k] of NAME) if (re.test(n)) return k; return "네발"; };
  // 판정기에 넘기는 몸: 무공·기운·속임수·사람의 특성이 없다. 힘은 경지가 정한다
  const spec = (name, r) => {
    const k = of(name), f = F[k], lv = Math.max(0, Math.min(3, r >> 1));
    return { beast: k, sty: f.sty, forms: f.arms.map(([n, weapon, way, come, dull], i) => ({ n, weapon, way, come, dull: !!dull, sty: i === 2 ? "강" : f.sty, pow: 0.44 + i * 0.06, t: i === 2 ? "살" : "공" })), myos: { 평: 0, 쾌: f.sty === "쾌" ? lv : Math.max(0, lv - 1), 강: f.sty === "강" ? lv : Math.max(0, lv - 1) }, traits: [], nat: [], habits: [f.sty] };
  };
  const ALL = [...new Set(Object.values(F).flatMap((f) => f.arms.map((a) => a[0])))].sort((a, b) => b.length - a.length), QUOTE = new RegExp(`「(${ALL.join("|")})」`, "g");
  const clean = (t) => (typeof t === "string" ? t.replace(QUOTE, "$1") : t);
  const armOf = (f, n) => (f.forms || []).find((x) => x.n === n) || (f.forms || [])[0] || { n: "이빨" }, tip = (f) => F[f.beast].arms[0][0];
  // 사람 몸의 자리(싸움 화면의 빛, 판정기의 상처)를 짐승의 몸으로
  const AT = { wrist: "팔", blade: "손", legs: "다리", flank: "배", torso: "가슴", neck: "목", face: "얼굴" };
  const spot = (f, at) => F[f.beast].part[AT[at]] || "몸통";
  const part = (f, p) => { const m = /^(왼|오른)(팔|다리)$/.exec(p || ""); if (!m) return p === "몸통" || !p ? "몸통" : p; const w = F[f.beast].part[m[2]]; return /^(팔|다리)$/.test(w) ? m[1] + w : /^(앞다리|뒷다리|날개|발목)$/.test(w) ? `${m[1]} ${w}` : w; };
  const WL = ["", "얕은 상처가 남았다", "상처가 남았다", "깊은 상처가 남았다"];
  const HAB = { 쾌: "뛰어들기 전에 귀가 먼저 눕는다", 강: "덮치기 전에 숨을 크게 들이켠다" };
  const HAB2 = { 뱀: "물기 전에 목이 먼저 굽는다", 이무기: "물기 전에 목이 먼저 굽는다", 새: "내리꽂히기 전에 날개가 먼저 접힌다", 뿔: "받기 전에 머리부터 숙인다", 멧돼지: "들이받기 전에 뒷발이 먼저 흙을 찬다", 거북: "물기 전에 목이 먼저 들어간다", 두꺼비: "뛰기 전에 목이 먼저 부푼다", 원숭이: "휘두르기 전에 어깨가 먼저 돌아간다" };
  let turn = 0; const rot = (l) => l[turn++ % l.length];
  // 짐승이 낀 일의 글. 여기 없는 것(거리, 독, 내 깨달음)은 null을 돌려주어 판정기의 글을 쓴다. noun: 내 수를 부르는 말(draft/moves.js)
  function say(B, e, noun) {
    const f = B.fighters[B.main]; if (!f || !f.beast) return null;
    const k = F[f.beast], n = f.n, N = I(n), mine = e.who === "me", at = (e._meta && e._meta.spotName) || "", deep = e.maim && e.wlv ? Math.min(2, e.wlv - 1) : e.dmg >= 0.22 ? 2 : e.dmg >= 0.1 ? 1 : 0;
    const wound = !e.maim ? "" : e.wwas ? " 먼저 난 상처가 더 벌어졌다." : ` ${mine ? "" : "내 "}${mine ? part(f, e.maim) : e.maim}에 ${WL[e.wlv] || WL[1]}.`;
    if (e.k === "fall" && e.who === f.id) return `${N} ${k.fall}.`;
    if (e.k === "stance" && e.who === f.id) return `${N} ${k.back}.`;
    if (e.k === "readMe") return `${N} 내 움직임에 익숙해졌다. 같은 수를 되풀이하면 물린다.`;
    if (e.k === "grasp" && /손보다|병기/.test(e.line || "")) return /병기/.test(e.line) ? "쓸데없이 들어가던 힘이 조금 풀렸다. 손목이 덜 무겁다." : "덤비기 전에 숨을 먼저 참는 것을 알아챘다. 움직임이 조금 읽힌다.";
    if (e.k === "foeInsight") return `${n}의 눈빛이 달라졌다. 더 사납게 덤빈다.`;
    if (e.k === "learn" && e.who === f.id) return e.what === "habit" ? `${n}의 버릇 하나가 눈에 들어왔다. ${HAB2[f.beast] || HAB[f.sty] || HAB.쾌}.` : e.what === "sty" ? `${J(n, "은", "는")} ${f.sty === "쾌" ? "힘보다 빠르기로" : "빠르기보다 힘으로"} 덤비는 짐승이다.` : e.what === "weak" ? `${N} 성치 않은 데가 있다. 움직일 때 그쪽을 아낀다.` : null;
    if (!/^(hit|break|slip|block|parry|evade|miss|counter)$/.test(e.k) || e.shell || e.unity || e.emit || e.doom) return null;
    if (mine) {
      if (e.k === "miss" && e.fumble) return null;
      const w = noun ? noun(e.art) : `「${e.art}」`, W = I(w), O = EUL(w);
      if (e.trade === "took") return e.k === "evade" ? `목을 노렸지만 한 치 모자랐다. ${N} 고개를 젖혔다.` : `가까워진 만큼 내 수도 닿는다. ${W} ${n}의 ${k.part.목}에 깊이 들어갔다.`;
      if (e.k === "block") return rot([`${N} ${RO(k.hide)} ${O} 받아 냈다. 손끝이 저릿하다.`, `${W} ${k.hide}에 막혔다. 더 들어가지 않는다.`]);
      if (e.k === "parry") return `${W} ${k.hide} 위로 미끄러졌다. 내 몸이 앞으로 쏠린다.`;
      if (e.k === "evade" || e.k === "miss") return `${N} ${k.dodge}. ${W} 빈 데를 지나갔다.`;
      if (e.k === "counter") return `${N} 내가 들어가는 때를 맞춰 덮쳤다. ${W} 닿기도 전에 내 몸이 먼저 맞았다.`;
      const to = at || part(f, e.maim), pre = e.trade === "gave" ? `${J(n, "은", "는")} 피하지 않고 맞으며 들어온다. ` : e.k === "slip" ? `${N} 비키려다 늦었다. ` : e.k === "break" ? `${k.hide}째 밀어붙였다. ` : "";
      const hurt = deep ? rot([` ${N} ${/뱀|이무기|거북|두꺼비/.test(f.beast) ? "몸을 움츠리며" : "짧게 울며"} 물러선다.`, ` ${n}의 몸이 크게 흔들린다.`, ` ${n}의 숨소리가 거칠어졌다.`]) : "";
      return `${pre}${W} ${n}의 ${[EUL(to) + " 스치고 지나갔다", EUL(to) + " 때렸다", to + "에 깊이 들어갔다"][deep].replace("때렸다", noun && /끝|날$/.test(w) ? "파고들었다" : "때렸다")}.${e.crit ? " 급소였다." : ""}${hurt}${wound}`;
    }
    if (e.to !== "me") return null;
    const a = armOf(f, e.art), A = I(a.n), O = EUL(a.n), T = e.at || e.maim || "몸";
    if (e.trade === "gave") return `${EUL(T)} 내주었다. ${A} 닿는 순간, 나는 물러서지 않았다.${wound}`;
    if (e.trade === "fooled") return null;
    if (e.trade === "took") return e.k === "evade" ? `맞으면서도 들어온 ${A} 내 목을 스치고 지나갔다.` : `${J(n, "은", "는")} 맞으면서도 들어왔다. ${A} 내 목덜미에 닿았다.`;
    if (e.k === "counter") return `덤벼드는 때를 맞춰 먼저 들어갔다. ${A} 닿기 전에 ${n}의 몸이 먼저 흔들렸다.`;
    if (e.k === "miss") return `${N} 빈 데를 쳤다. ${A} 허공을 지나갔다.`;
    if (/^(block|parry|evade)$/.test(e.k)) return e.mode && e.at ? null : e.k === "block" ? `${n}의 ${O} 막아 냈다.${e.myo === "강" ? " 팔이 울린다." : ""}` : e.k === "parry" ? `${n}의 ${O} 옆으로 흘려 냈다. ${N} 앞으로 쏠렸다.` : e.note === "저절로" ? `${n}의 ${A} 옷자락을 스치고 빗나갔다.` : `몸을 비켜 ${n}의 ${O} 흘려보냈다.`;
    const pre = e.k === "slip" ? (e.guard === "되받아치기" ? "맞받아치려다 늦었다. " : "받으려다 놓쳤다. ") : e.k === "break" ? "막았지만 힘에 밀렸다. " : "";
    return `${pre}${n}의 ${A} ${[EUL(T) + " 스쳤다", EUL(T) + (a.dull ? " 때렸다" : " 파고들었다"), a.dull ? EUL(T) + " 세게 들이받았다" : T + "에 깊이 박혔다"][deep]}.${e.crit ? " 급소다." : ""}${e.stag ? " 무게에 눌려 몸이 굳었다." : ""}${wound}`;
  }
  // 덤벼드는 몸짓 한 줄(draft/5-gan/say.js가 눈높이에 맞춰 부른다)
  const come = (f, form, to) => `${I(f.n)} ${to} ${armOf(f, form && form.n).come}.`;
  // 사람의 손과 병기를 말하는 까닭은 짐승에게 쓰지 않는다
  const fit = (l) => l.filter((t) => !/팔|손|병기|지르|사람|자세/.test(t));
  const BEAST = { F, NAME, of, spec, clean, say, come, spot, part, tip, fit, armOf, line: (n) => `${I(n)} ${F[of(n)].open}.`, back: (f) => `${I(f.n)} ${F[f.beast].back}.` };
  if (typeof module !== "undefined" && module.exports) module.exports = BEAST;
  root.BOUT_BEAST = BEAST;
})(typeof window !== "undefined" ? window : globalThis);
