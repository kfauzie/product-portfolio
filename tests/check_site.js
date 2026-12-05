// Browser check: serves the built site (_build/, made by tests/check_site.py), then checks links,
// fonts, console errors, layout and the principle interactions on desktop and phone sizes,
// and saves screenshots to design/screenshots/.
// Run from the repo root, after the content check: node tests/check_site.js   (needs Playwright and Python 3)
const { chromium } = require("playwright");
const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const PORT = 8765;
const BASE = `http://localhost:${PORT}/`;
const SHOTS = path.join(ROOT, "design/screenshots");
const PAGES = ["index.html", "case-studies/exacare-auto-accept.html", "case-studies/multiverse-business-analytics.html", "case-studies/savvy.html"];
const failures = [];
const fail = (m) => failures.push(m);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Show every animated element in its final state, for full-page screenshots
async function settle(page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 30)); }
    window.scrollTo(0, 0);
    document.querySelectorAll(".reveal").forEach((e) => e.classList.add("in"));
  });
  await sleep(1300);
  await page.evaluate(() => {
    const rail = document.querySelector(".rail");
    if (rail) { rail.style.setProperty("--fill", "1"); rail.querySelectorAll(":scope > li").forEach((li) => li.classList.add("passed")); }
  });
}

(async () => {
  const site = path.join(ROOT, "_build");
  if (!fs.existsSync(path.join(site, "index.html"))) { console.log("No _build/ yet: run python3 tests/check_site.py first."); process.exit(1); }
  const server = spawn("python3", ["-m", "http.server", String(PORT)], { cwd: site, stdio: "ignore" });
  await sleep(800);
  const browser = await chromium.launch();
  try {
    // ---- Links, console errors, failed requests, fonts, overflow ----
    for (const vp of [{ width: 1280, height: 860 }, { width: 390, height: 844 }]) {
      const ctx = await browser.newContext({ viewport: vp });
      const page = await ctx.newPage();
      const errors = [];
      page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("requestfailed", (r) => errors.push("request failed: " + r.url()));
      for (const u of PAGES) {
        const res = await page.goto(BASE + u, { waitUntil: "networkidle" });
        if (res.status() !== 200) fail(`${u}: HTTP ${res.status()}`);
        const fonts = await page.evaluate(async () => { await document.fonts.ready; return [document.fonts.check("16px Inter"), document.fonts.check("600 40px 'Space Grotesk'")]; });
        if (!fonts[0] || !fonts[1]) fail(`${u}: fonts not loaded (Inter ${fonts[0]}, Space Grotesk ${fonts[1]})`);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        if (overflow > 0) fail(`${u} at ${vp.width}px: scrolls sideways by ${overflow}px`);
        if (vp.width === 1280) {
          const hrefs = await page.$$eval("a[href]", (as) => as.map((a) => a.href));
          for (const h of hrefs) {
            if (!h.startsWith(BASE)) continue;
            const [file, hash] = h.split("#");
            const r = await page.request.get(file.split("?")[0]);
            if (r.status() !== 200) fail(`${u}: broken link ${h}`);
            if (hash) {
              const html = await r.text();
              if (!html.includes(`id="${hash}"`)) fail(`${u}: link ${h} points to a missing #${hash}`);
            }
          }
        }
      }
      errors.forEach((e) => fail(`console at ${vp.width}px: ${e}`));
      await ctx.close();
    }

    // ---- Home: principle selection ----
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 } });
    const page = await ctx.newPage();
    await page.goto(BASE + "index.html", { waitUntil: "networkidle" });
    const onFor = () => page.$$eval(".ev-step.on", (as) => as.length);
    if ((await page.getAttribute('.principle[data-p="1"]', "aria-pressed")) !== "true") fail("home: principle 1 is not selected by default");
    if ((await onFor()) !== 3) fail(`home: principle 1 highlights ${await onFor()} steps, expected 3`);
    await page.click('.principle[data-p="3"]');
    if ((await onFor()) !== 4) fail(`home: principle 3 highlights ${await onFor()} steps, expected 4`);
    const guardHref = await page.getAttribute('.ev-step[href*="#guardrails"]', "href");
    if (!guardHref.includes("p=3")) fail(`home: guardrails link should open principle 3, is ${guardHref}`);
    await page.click('.principle[data-p="6"]');
    const guardHref6 = await page.getAttribute('.ev-step[href*="#guardrails"]', "href");
    if (!guardHref6.includes("p=6")) fail(`home: guardrails link should follow the selected principle 6, is ${guardHref6}`);

    // Follow a highlighted step into its case study
    await page.click('.ev-step[href*="#shadow"]');
    await page.waitForLoadState("networkidle");
    await sleep(400);
    if ((await page.getAttribute("body", "data-highlight")) !== "6") fail("case study: arriving with ?p=6 doesn't highlight principle 6");
    const onSteps = await page.$$eval(".step.on", (s) => s.map((e) => e.id));
    if (onSteps.join() !== "shadow,guardrails") fail(`case study: principle 6 highlights ${onSteps}, expected shadow,guardrails`);
    if (!(await page.isVisible(".highlight-bar.show"))) fail("case study: highlight bar not shown");
    await page.click(".highlight-bar button");
    if (await page.getAttribute("body", "data-highlight")) fail("case study: Clear doesn't remove the highlight");
    await page.click('#evals .tag');
    if ((await page.getAttribute("body", "data-highlight")) !== "4") fail("case study: clicking a tag doesn't highlight its principle");
    await page.click('#evals .tag');
    if (await page.getAttribute("body", "data-highlight")) fail("case study: clicking the active tag again doesn't clear it");
    await ctx.close();

    // ---- Screenshots ----
    const names = ["home", "exacare", "multiverse", "savvy"];
    const desk = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
    const d = await desk.newPage();
    for (let i = 0; i < PAGES.length; i++) {
      await d.goto(BASE + PAGES[i], { waitUntil: "networkidle" });
      await sleep(1500);
      await d.screenshot({ path: `${SHOTS}/${names[i]}-desktop-first-view.png` });
    }
    await d.goto(BASE + "index.html#how", { waitUntil: "networkidle" });
    await settle(d);
    await d.click('.principle[data-p="3"]');
    await d.locator("#how").scrollIntoViewIfNeeded();
    await sleep(500);
    await d.locator("#how").screenshot({ path: `${SHOTS}/home-how-i-work-principle-3.png` });
    await d.goto(BASE + "case-studies/exacare-auto-accept.html?p=3", { waitUntil: "networkidle" });
    await settle(d);
    await d.evaluate(() => document.getElementById("what").scrollIntoView());
    await sleep(600);
    await d.screenshot({ path: `${SHOTS}/exacare-highlight-principle-3.png` });
    await desk.close();

    const full = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const f = await full.newPage();
    for (let i = 0; i < PAGES.length; i++) {
      await f.goto(BASE + PAGES[i], { waitUntil: "networkidle" });
      await settle(f);
      await f.screenshot({ path: `${SHOTS}/${names[i]}-desktop-full.png`, fullPage: true });
    }
    await full.close();

    const mob = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
    const m = await mob.newPage();
    for (let i = 0; i < PAGES.length; i++) {
      await m.goto(BASE + PAGES[i], { waitUntil: "networkidle" });
      await sleep(1500);
      await m.screenshot({ path: `${SHOTS}/${names[i]}-mobile-first-view.png` });
    }
    await mob.close();
  } finally {
    await browser.close();
    server.kill();
  }
  if (failures.length) {
    console.log(`FAILED (${failures.length}):\n  - ` + failures.join("\n  - "));
    process.exit(1);
  }
  console.log("All browser checks passed. Screenshots in design/screenshots/");
})();
