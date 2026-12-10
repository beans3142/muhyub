"use strict";
const { chromium } = require("playwright");
const fs = require("fs");
const assert = require("node:assert/strict");
const BASE = process.env.COMBAT_BASE || "http://localhost:3000/v2/combat/";
const OUT = process.env.PC_OUT || "artifacts/combat-pc";
fs.mkdirSync(OUT, { recursive: true });
const apps = {
  pokemon: ["#p-actions", "#p-settings", "#p-config", "[data-command=attack]"],
  chronicle: ["#c-choices", "#c-config-open", "#c-config", "[data-key=read]"],
  rpg: ["#r-command", "#r-setup", "#r-config", "[data-act=arts]"],
  tempo: ["#t-actions", "#t-open", "#t-settings", "[data-action=arts]"],
  cooldown: ["#b-actions", "#b-configure", "#b-settings", "[data-breath=seal]"],
  hybrid: ["#h-options", "#h-prepare", "#h-settings", "[data-h-action=arts]"],
};
(async () => {
  const browser = await chromium.launch({
    executablePath: "/usr/bin/chromium",
    args: ["--no-sandbox"],
  });
  const report = {
    base: BASE,
    start: new Date().toISOString(),
    cases: [],
    layouts: [],
  };
  for (const width of [1440, 1920])
    for (const [app, [actions, open, dialog, menu]] of Object.entries(apps)) {
      const p = await browser.newPage({
          viewport: { width, height: width === 1440 ? 900 : 1080 },
        }),
        errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      p.on("console", (m) => {
        if (m.type() === "error") errors.push(m.text());
      });
      try {
        await p.goto(BASE + app + "/");
        await p
          .locator(actions + " button")
          .last()
          .waitFor();
        assert.equal(await p.locator(actions + " button").count(), 4);
        assert(!/조식운기|운기조식/.test(await p.locator("body").innerText()));
        const geometry = await p
          .locator(actions + " button")
          .evaluateAll((bs) =>
            bs.map((b) => {
              const r = b.getBoundingClientRect();
              return {
                x: Math.round(r.x),
                y: Math.round(r.y),
                w: Math.round(r.width),
                h: Math.round(r.height),
                inView: r.top >= 0 && r.bottom <= innerHeight,
              };
            }),
          );
        assert(
          geometry.every((g) => g.inView),
          app + " main actions below desktop fold",
        );
        assert(
          await p.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth + 1,
          ),
        );
        assert(
          await p
            .locator("img")
            .evaluateAll((imgs) =>
              imgs.every((i) => i.complete && i.naturalWidth > 0),
            ),
          app + " missing portrait",
        );
        report.layouts.push({ app, width, geometry });
        await p.screenshot({ path: `${OUT}/${app}-${width}.png` });
        await p.click(open);
        assert(await p.locator(dialog).isVisible());
        const r = await p.locator(dialog).boundingBox();
        assert(r.x >= 0 && r.y >= 0 && r.x + r.width <= width + 1);
        await p.screenshot({ path: `${OUT}/${app}-settings-${width}.png` });
        await p.keyboard.press("Escape");
        assert(!(await p.locator(dialog).isVisible()));
        if (app === "rpg") {
        await p.keyboard.press("ArrowDown");
        await p.keyboard.press("ArrowDown");
        assert.equal(await p.evaluate(() => document.activeElement.dataset.act), "arts");
        await p.keyboard.press("Enter");
      } else await p.click(menu);
        if (app === "tempo") {
          await p.click("[data-action=form-mountain]");
          assert.equal(await p.locator(actions + " button").count(), 3);
          assert.match(await p.locator(actions).innerText(), /속공/);
          assert.match(await p.locator(actions).innerText(), /강공/);
          assert((await p.locator(".preview").count()) >= 3);
        }
        if (app === "rpg") {
          await p.fill("#r-search", "천마");
          assert.equal(await p.locator(actions + " button").count(), 1);
          assert.match(await p.locator(actions).innerText(), /천마군림보/);
        }
        if (app === "cooldown") {
          assert(await p.locator("[data-breath=seal]").isDisabled());
          await p.click("#b-flow");
          await p.waitForTimeout(350);
          await p.click("#b-flow");
          assert.match(await p.locator("#b-flow").innerText(), /시간을 흐르게/);
        }
        if (app === "hybrid") {
          await p.click("[data-h-action=move-heaven]");
          assert.equal(await p.locator(actions + " button").count(), 3);
        }
        assert((await p.locator(actions + " button").count()) <= 4);
        await p.screenshot({ path: `${OUT}/${app}-operation-${width}.png` });
        assert.deepEqual(errors, []);
        report.cases.push({ app, width, passed: true });
        console.log("PASS PC", app, width);
      } catch (e) {
        report.cases.push({
          app,
          width,
          passed: false,
          reason: e.message,
          errors,
        });
        console.log("FAIL PC", app, width, e.message);
        await p
          .screenshot({ path: `${OUT}/${app}-failure-${width}.png` })
          .catch(() => {});
      } finally {
        await p.close();
        fs.writeFileSync(
          `${OUT}/desktop.json`,
          JSON.stringify(report, null, 2),
        );
      }
    }
  await browser.close();
  report.end = new Date().toISOString();
  report.failed = report.cases.filter((c) => !c.passed).length;
  report.passed = report.cases.length - report.failed;
  fs.writeFileSync(`${OUT}/desktop.json`, JSON.stringify(report, null, 2));
  console.log("TOTAL PC", report.passed, "passed", report.failed, "failed");
  if (report.failed) process.exitCode = 1;
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
