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
        const fonts = await page.evaluate(async () => { await document.fonts.ready; return [document.fonts.check("16px Inter"), document.fonts.check("500 40px 'Space Grotesk'"), document.fonts.check("12px 'JetBrains Mono'")]; });
        if (!fonts.every(Boolean)) fail(`${u}: fonts not loaded (Inter ${fonts[0]}, Space Grotesk ${fonts[1]}, JetBrains Mono ${fonts[2]})`);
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

    // ---- Home tiles and case study numbers ----
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 } });
    const page = await ctx.newPage();
    await page.goto(BASE + "index.html", { waitUntil: "networkidle" });
    const order = await page.$$eval(".tile .tile-company", (els) => els.map((e) => e.textContent.trim()));
    if (order.join() !== "Multiverse,Savvy,ExaCare AI") fail(`home: tile order is ${order}`);
    if ((await page.$$(".tile img.logo")).length !== 3) fail("home: not every tile has a logo");
    const logosOk = await page.$$eval(".tile img.logo", (imgs) => imgs.every((i) => i.complete && i.naturalWidth > 0));
    if (!logosOk) fail("home: a logo didn't load");
    // How I work: five principles, each linking straight to a case study step (the link check above confirms the step exists)
    const plinks = await page.$$eval(".principle a", (as) => as.map((a) => a.getAttribute("href")));
    if (plinks.length !== 5 || !plinks.every((h) => /^case-studies\/[^#]+\.html#[a-z-]+$/.test(h))) fail(`home: How I work should have 5 principles linking to case study steps, has ${JSON.stringify(plinks)}`);
    if ((await page.$$(".ev-step, .tag")).length) fail("home: old principle chips still present");
    await page.click('.tile[href*="exacare"]');
    await page.waitForLoadState("networkidle");
    await page.locator(".metrics").scrollIntoViewIfNeeded();
    await sleep(1600);
    const nums = await page.$$eval(".metrics [data-count]", (els) => els.map((e) => e.textContent));
    if (nums.join() !== "99.7,63,2") fail(`case study: numbers ended at ${nums}, expected 99.7,63,2`);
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
