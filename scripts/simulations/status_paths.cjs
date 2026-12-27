const fs = require("fs"),
  BOUT = require("../../src/combat/engine/bout.js"),
  C = BOUT.conditions;
const N = +(process.argv[2] || 64),
  realm = +(process.argv[3] || 5),
  rows = [];
for (const path of [
  "poison",
  "poison-control",
  "demonic",
  "point",
  "fire",
  "cold",
  "lightning",
  "water",
  "wood",
  "earth",
  "metal",
])
  for (const gap of [0, 1, 2].filter((g) => realm + g <= 8)) {
    let wins = 0,
      captures = 0,
      deaths = 0,
      invalid = 0,
      total = 0;
    const records = [];
    for (let i = 0; i < N; i++) {
      const f = (realm) => ({
        realm,
        stage: 1,
        sty: "유",
        exp: 0.7,
        base: [1, 1, 1, 1],
        myos: { 평: 0, 유: 2, 강: 2, 쾌: 2 },
        forms: [{ n: "검산 기초권", weapon: "권", pow: 0.5, t: "공" }],
      });
      const me = {
        ...f(realm),
        n: "계통 수련자",
        base: [0.55, 1.15, 1.3, 1],
        toxinSkill: 1,
        controlSkill: 0.6,
        forms: [
          {
            n: "계통 운용",
            weapon: "권",
            element:
              path.startsWith("poison") ||
              path === "demonic" ||
              path === "point"
                ? null
                : path,
            demonic: path === "demonic",
            fx:
              path === "demonic"
                ? ["흡기", "내상"]
                : path === "point"
                  ? ["점혈"]
                  : [],
            pow: path === "demonic" ? 0.5 : 0.2,
            t: "공",
          },
        ],
      };
      const B = BOUT.create({
        seed: 4000 + i * 7919,
        me,
        foes: [{ ...f(realm + gap), id: "f1", n: "검산상대" }],
        allies: [],
        maxTurns: 80,
        canFlee: false,
        toxinStock: path.startsWith("poison")
          ? {
              heding: path === "poison" ? 8 : 0,
              paralytic: 8,
              sangong: 8,
              sleeping: 4,
            }
          : {},
      });
      let turns = 0;
      while (!B.over && turns++ < 1000) {
        if (BOUT.waiting(B) === "me") {
          const list = BOUT.specialChoices(B);
          let c = list.find((x) => x.choice.action === "subdue");
          if (!c && path.startsWith("poison")) {
            const d = B.fighters.f1;
            const key =
              path === "poison-control"
                ? C.level(d, "numb") < 1.5
                  ? "paralytic"
                  : C.level(d, "sleep") < 0.8
                    ? "sleeping"
                    : "sangong"
                : C.level(d, "poison") < 2.6
                  ? "heding"
                  : C.level(d, "numb") < 1.8
                    ? "paralytic"
                    : "sangong";
            c =
              list.find(
                (x) => x.choice.action === "toxin" && x.choice.toxin === key,
              ) || list.find((x) => x.choice.action === "toxin");
          }
          if (!c && path === "point")
            c = list.find((x) => x.choice.action === "point");
          if (!c && path === "demonic")
            c = {
              choice: {
                kind: "atk",
                form: B.fighters.me.forms[0],
                myo: "평",
                target: "f1",
              },
            };
          if (!c && !path.startsWith("poison"))
            c = list.find(
              (x) => x.choice.action === "element" && x.choice.element === path,
            );
          if (!c) c = list.find((x) => x.choice.action === "breathe");
          const a = c?.choice || { kind: "stance" };
          const before = B.turn;
          BOUT.act(B, a);
          if (B.turn === before && !B.over) invalid++;
        } else
          BOUT.step(B, (plan) =>
            BOUT.decideGuard(
              B,
              B.fighters.me,
              B.fighters[plan.who],
              plan.myo,
              plan.shown,
            ),
          );
      }
      const r = BOUT.result(B),
        win = ["승", "대승", "신승"].includes(r.stage);
      wins += win ? 1 : 0;
      captures += r.subdued === "f1" ? 1 : 0;
      deaths += !B.fighters.me.alive ? 1 : 0;
      total++;
      records.push({
        seed: B.spec.seed,
        stage: r.stage,
        turns: r.turns,
        clock: r.clock,
        subdued: r.subdued,
        usedToxins: r.usedToxins,
        attackEvents: B.log.filter(
          (x) => x.who === "me" && ["hit", "break", "slip"].includes(x.k),
        ).length,
      });
    }
    rows.push({
      path,
      gap,
      N: total,
      wins,
      winRate: wins / total,
      captures,
      deaths,
      invalid,
      records,
    });
    console.log(path, gap, wins + "/" + total, "subdued", captures);
  }
fs.mkdirSync("artifacts/qa-status", { recursive: true });
fs.writeFileSync(
  "artifacts/qa-status/path-results-" + realm + ".json",
  JSON.stringify(
    {
      realm,
      method:
        "해당 계통의 초식·상태 운용만 선택. 무속성 기본 공격 0회. 모든 계통 동일한 축 예산 합4 / 상대 균형 축4 / 동일 경지의 완숙 / 존재하는 경지 범위에서 차이0·1·2 / 시드4000+i×7919 / maxTurns80. 정책은 최적 전략이 아닌 고정 휴리스틱.",
      rows,
    },
    null,
    2,
  ),
);
if (rows.some((r) => r.invalid)) process.exit(1);
