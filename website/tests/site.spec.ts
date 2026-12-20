import { expect, test } from "@playwright/test";

test("the animated Atlas blueprint can be paused and respects motion preferences", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/welcome/");
  const blueprint = page.getByRole("img", { name: /A living Atlas blueprint/ });
  await expect(blueprint).toBeVisible();
  const particle = blueprint.locator(".living-drawing-wide .living-particle").first();
  await expect(particle).toHaveCSS("animation-play-state", "running");
  const trace = blueprint.locator(".living-drawing-wide .landscape-route-trace").first();
  await expect(trace).toHaveCSS("animation-play-state", "running, running");
  await expect.poll(async () => {
    const first = await trace.evaluate(element => getComputedStyle(element).strokeDashoffset);
    await page.waitForTimeout(90);
    return first !== await trace.evaluate(element => getComputedStyle(element).strokeDashoffset);
  }).toBe(true);
  await page.getByRole("button", { name: "Pause blueprint animation" }).click();
  await expect(particle).toHaveCSS("animation-play-state", "paused");
  await expect.poll(() => trace.evaluate(element => element.getAnimations().map(animation => animation.playState))).toEqual(["paused", "paused"]);
  await page.getByRole("button", { name: "Play blueprint animation" }).click();
  await expect(particle).toHaveCSS("animation-play-state", "running");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(particle).toHaveCSS("visibility", "hidden");
  await expect(page.getByRole("button", { name: "Pause blueprint animation" })).toBeHidden();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(blueprint.locator(".living-drawing-compact")).toBeVisible();
  await expect(blueprint.locator(".living-drawing-wide")).toBeHidden();
});

test("the homepage workflow film plays, seeks, pauses and respects motion preferences", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/welcome/#how-it-works");
  const film = page.getByRole("figure", { name: "Illustrated Atlas workflow film" });
  const seek = film.getByRole("slider", { name: "Seek through illustrated workflow" });
  await expect.poll(async () => Number(await seek.inputValue())).toBeGreaterThan(.05);
  await film.getByRole("button", { name: "Pause workflow film" }).click();
  const paused = await seek.inputValue();
  await page.waitForTimeout(200);
  expect(await seek.inputValue()).toBe(paused);
  await film.getByRole("button", { name: "Update", exact: true }).click();
  await expect(film.getByRole("heading", { name: "Change it once." })).toBeVisible();
  await expect(film.locator('.workflow-film-drawing image[href$="checkout-v2.webp"]')).toHaveCount(3);
  await film.getByRole("button", { name: "Own your work", exact: true }).click();
  await expect(film.getByRole("heading", { name: "Your assets stay yours." })).toBeVisible();
  await seek.press("End");
  await film.getByRole("button", { name: "Replay workflow film" }).click();
  await expect.poll(async () => Number(await seek.inputValue())).toBeLessThan(2);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.waitForTimeout(200);
  const offscreen = await seek.inputValue();
  await page.waitForTimeout(200);
  expect(await seek.inputValue()).toBe(offscreen);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(film.getByRole("button", { name: "Play workflow film" })).toBeVisible();
  await page.goto("/welcome/#how-it-works");
  await page.reload();
  await expect(film.getByRole("button", { name: "Play workflow film" })).toBeVisible();
  const still = await seek.inputValue();
  await page.waitForTimeout(200);
  expect(await seek.inputValue()).toBe(still);
  await film.getByRole("button", { name: "Reuse & present", exact: true }).click();
  await expect(film.getByRole("heading", { name: "Build on what you know." })).toBeVisible();
  await seek.fill("17");
  await expect(film.locator("svg").getByText("STORY DETOUR", { exact: true })).toBeVisible();
  await seek.fill("19.5");
  await expect(film.locator("svg").getByText("STORY DETOUR", { exact: true })).toHaveCount(0);
  await film.getByText("Read the workflow", { exact: true }).click();
  await expect(film.locator("figcaption ol li")).toHaveCount(5);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test("the mission tour builds, publishes, reuses and shares a chart", async ({ page, context }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/welcome/#shared-asset");
  const tour = page.locator("#shared-asset");
  await expect(tour.getByRole("heading", { name: /Build a mission briefing/ })).toBeVisible();
  await tour.getByRole("button", { name: "Start building" }).click();
  const chart = tour.getByRole("table", { name: "Thermal qualification heat map, revision 1" });
  await expect(chart.locator('td[data-pending="true"]')).toHaveCount(6);
  await tour.getByRole("button", { name: "Inspect 4 second exposure" }).click();
  await expect(tour.locator(".thermal-result")).toContainText("3/4");
  await tour.getByRole("button", { name: "Build thermal chart" }).click();
  await expect(tour.locator(".mission-canvas-heading")).toContainText("Asset created");
  await tour.getByText("Inspect the editable source · 24 lab runs").click();
  await expect(tour.getByLabel("Chart source data revision 1")).toContainText("-15,101,109,118,118,107,98");
  await tour.getByRole("button", { name: "Publish chart v1" }).click();
  await expect(tour.getByLabel("First Light mission readiness report preview")).toContainText("Referenced chart · v1");
  await tour.getByRole("tab", { name: "Whiteboard" }).click();
  await expect(tour.getByLabel("First Light qualification review whiteboard preview")).toContainText("Approved · v1");
  await tour.getByRole("button", { name: "Publish report and story" }).click();
  const story = tour.getByLabel("First Light story player");
  await expect(story).toContainText("The leading exposure candidate.");
  await story.getByRole("button", { name: "Why not 4 seconds?" }).click();
  await expect(story.getByRole("img", { name: "Usable frames at two- and four-second exposures" })).toBeVisible();
  await story.getByRole("button", { name: "Back to story" }).click();
  await expect(story.getByRole("button", { name: "Why not 4 seconds?" })).toBeFocused();
  await story.getByRole("button", { name: "Next story scene" }).click();
  await expect(story.getByRole("table", { name: "Thermal qualification heat map, revision 1" })).toBeVisible();
  await story.getByRole("button", { name: "Next story scene" }).click();
  await story.getByRole("button", { name: "Inside the camera" }).click();
  await story.getByRole("button", { name: "Back to story" }).click();
  await expect(story).toContainText("Scene 3 of 3");
  await tour.getByRole("button", { name: "Copy briefing demo link" }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("?tour=briefing#shared-asset");
  expect(errors).toEqual([]);
});

test("native diagram gallery switches forms, lenses, walkthrough steps and copyable sources", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/welcome/#assets");
  const library = page.locator("#assets");
  await expect(library.getByRole("heading", { name: "Diagram forms" })).toBeVisible();
  await library.getByRole("button", { name: "Visual lens", exact: true }).click();
  await expect(library.locator('.dg-canvas img').first()).toHaveAttribute("src", /cold-chain-visual\.webp/);
  await library.getByRole("button", { name: "Walkthrough", exact: true }).click();
  await library.getByRole("button", { name: "Next diagram step" }).click();
  await expect(library.getByText("2 · Detect an excursion", { exact: true })).toBeVisible();
  await library.getByRole("button", { name: "Sequence", exact: true }).click();
  await library.getByRole("button", { name: "Copy authoring prompt" }).click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain("fallback");
  await library.getByRole("button", { name: "Inspect diagram" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await library.getByRole("button", { name: "Documents as figures" }).click();
  await expect(library.getByRole("region", { name: "Document examples gallery" })).toBeVisible();
  await expect(library.getByRole("tab", { name: "Documents", exact: true })).toBeFocused();
});

test("native chart forms are explorable and their sources are copyable from the examples page", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/welcome/examples/?asset=charts#assets");
  const gallery = page.locator(".chart-gallery");
  await expect(gallery).toBeVisible();
  await gallery.getByRole("button", { name: /^Comparisons/ }).click();
  await gallery.getByRole("button", { name: /^Preview Radar/ }).click();
  await expect(gallery.getByRole("heading", { name: "A balanced service redesign." })).toBeVisible();
  await gallery.getByRole("button", { name: "Copy build prompt" }).click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain("form: radar");
  await gallery.getByRole("button", { name: "Enlarge Radar chart" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await gallery.getByRole("button", { name: /^Key figures/ }).click();
  await expect(gallery.locator(".chart-gallery-choice")).toHaveCount(13);
  await gallery.getByRole("button", { name: /^Preview Key figure tiles/ }).click();
  await expect(gallery.locator(".chart-gallery-detail")).toContainText("Development preview");
});

test("table use cases expose named views, sort, search and sample exports", async ({ page }) => {
  await page.goto("/welcome/#assets");
  const library = page.locator("#assets");
  await library.getByRole("tab", { name: /Tables/ }).click();
  const thermal = library.getByRole("table", { name: "Thermal test results records" });
  await expect(thermal.getByRole("row")).toHaveCount(31);
  await library.getByRole("button", { name: "Below threshold", exact: true }).click();
  await expect(thermal.getByRole("row")).toHaveCount(23);
  await library.getByRole("button", { name: "Passing runs", exact: true }).click();
  await expect(thermal.getByRole("row")).toHaveCount(9);
  await library.getByRole("button", { name: "All 30 runs", exact: true }).click();
  await library.getByRole("button", { name: "Usable frames", exact: true }).click();
  await expect(thermal.getByRole("columnheader", { name: "Usable frames" })).toHaveAttribute("aria-sort", "ascending");
  await library.getByRole("button", { name: /Repair-parts inventory/ }).click();
  const inventory = library.getByRole("table", { name: "Repair-parts inventory records" });
  await library.getByRole("button", { name: "Reorder", exact: true }).click();
  await expect(inventory.getByRole("row")).toHaveCount(5);
  await library.getByRole("searchbox", { name: /Search Repair-parts inventory/ }).fill("Battery");
  await expect(inventory.getByRole("row")).toHaveCount(2);
  const download = page.waitForEvent("download");
  await library.getByRole("button", { name: "Download sample CSV" }).click();
  expect((await download).suggestedFilename()).toContain("inventory");
  await library.getByRole("button", { name: /Decision register/ }).click();
  await library.getByRole("button", { name: "Open", exact: true }).click();
  await expect(library.getByRole("table", { name: "Decision register records" }).getByRole("row")).toHaveCount(9);
});

test("editing one source redraws the document and story live references together", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/welcome/#live-workflow");
  const flow = page.locator("#live-workflow");
  await expect(flow.getByLabel("Peak checkout readiness plan document")).toContainText("Preview · Diagram v1");
  await flow.getByRole("button", { name: "Create diagram & chart" }).click();
  await flow.getByRole("button", { name: "Publish both assets" }).click();
  await flow.getByRole("button", { name: "Embed in report & story" }).click();
  const comparison = flow.getByLabel("Immediate reference update comparison");
  await expect(comparison.locator('[data-resolution="1"]')).toHaveCount(3);
  const story = flow.getByLabel("Keep checkout open story player");
  await story.getByRole("button", { name: "Inspect routing detail" }).click();
  await expect(story).toContainText("Optional diagram detour");
  await story.getByRole("button", { name: "Return to diagram" }).click();
  await expect(story.getByRole("button", { name: "Inspect routing detail" })).toBeFocused();
  await story.getByRole("button", { name: "Explore the outage" }).click();
  await expect(story).toContainText("+84");
  await story.getByRole("button", { name: "Return to diagram" }).click();
  await flow.getByRole("button", { name: "Add & publish backup route" }).click();
  await expect(comparison.locator('[data-resolution="2"]')).toHaveCount(3);
  await expect(flow.getByLabel("Peak checkout readiness plan document").locator(".checkout-diagram img")).toHaveAttribute("src", /checkout-v2\.webp/);
  await expect(story.locator(".checkout-diagram img")).toHaveAttribute("src", /checkout-v2\.webp/);
  await flow.getByRole("button", { name: "Saved view" }).click();
  await expect(comparison.locator('[data-resolution="1"]')).toHaveCount(2);
  await expect(flow.getByLabel("Shared checkout routing diagram").locator(".checkout-diagram img")).toHaveAttribute("src", /checkout-v2\.webp/);
  await expect(story.locator(".checkout-diagram img")).toHaveAttribute("src", /checkout-v1\.webp/);
  await flow.getByRole("button", { name: "Live view" }).click();
  await expect(comparison.locator('[data-resolution="2"]')).toHaveCount(3);
  await flow.getByRole("button", { name: "Build this project" }).click();
  await page.getByRole("button", { name: "Copy project prompt" }).click();
  await expect.poll(() => page.evaluate(() => navigator.clipboard.readText())).toContain("same source ids");
});

test("mobile navigation works without horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/welcome/");
  const menuToggle = page.getByRole("button", { name: "Open navigation" });
  await menuToggle.click();
  await page.getByRole("navigation", { name: "Mobile navigation" }).getByRole("link", { name: "Public tour" }).focus();
  await page.keyboard.press("Escape");
  await expect(menuToggle).toBeFocused();
  await expect(page.getByRole("navigation", { name: "Mobile navigation" })).not.toBeVisible();
  await menuToggle.click();
  await page.getByRole("navigation", { name: "Mobile navigation" }).getByRole("link", { name: "Public tour" }).click();
  await expect(page).toHaveURL(/#live-workflow$/);
  await expect(page.getByRole("navigation", { name: "Mobile navigation" })).not.toBeVisible();
  const flow = page.locator("#live-workflow");
  await flow.getByRole("button", { name: "Jump to the live update" }).click();
  await flow.getByRole("button", { name: "Add & publish backup route" }).click();
  await expect(flow.getByLabel("Immediate reference update comparison").locator('[data-resolution="2"]')).toHaveCount(3);
  const tour = page.locator("#shared-asset");
  await tour.getByRole("button", { name: "Start building" }).click();
  await tour.getByRole("button", { name: "Build thermal chart" }).click();
  await expect(tour.getByRole("heading", { name: "Publish the first result." })).toBeVisible();
  await tour.getByRole("button", { name: "Publish chart v1" }).click();
  await expect(tour.getByLabel("First Light mission readiness report preview")).toBeVisible();
  await tour.getByRole("tab", { name: "Story" }).click();
  await tour.getByRole("button", { name: "Why not 4 seconds?" }).click();
  await tour.getByRole("button", { name: "Back to story" }).click();
  await page.locator("#assets").getByRole("tab", { name: /Tables/ }).click();
  await expect(page.getByRole("table", { name: "Thermal test results records" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test("examples page supports workflows, search, preview views and copying a prompt", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/welcome/");
  await page.getByRole("navigation", { name: "Primary navigation" }).getByRole("link", { name: "Examples" }).click();
  await expect(page).toHaveURL(/\/examples\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("What will you make next?");
  await expect(page.locator(".recipe-card")).toHaveCount(25);
  await page.getByRole("button", { name: "Explain a system", exact: true }).click();
  await expect(page.locator(".recipe-card")).toHaveCount(11);
  await page.getByRole("searchbox", { name: "Search examples" }).fill("first light");
  await expect(page.getByRole("button", { name: "Explore From orbit to first light", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Explore From orbit to first light", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  const prompt = dialog.getByRole("textbox", { name: "Prompt for From orbit to first light" });
  const text = await prompt.inputValue();
  expect(text.length).toBeGreaterThan(100);
  await dialog.getByRole("button", { name: "Copy prompt" }).click();
  await expect(dialog.getByRole("button", { name: "Copied to clipboard" })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(text);
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await page.getByRole("searchbox", { name: "Search examples" }).fill("no-such-workflow");
  await expect(page.getByText("No examples match your search.")).toBeVisible();
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(page.locator(".recipe-card")).toHaveCount(25);
});

test("examples page fits mobile and links to the table preview", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/welcome/examples/");
  await page.getByRole("button", { name: "Explore The 06:00 decision", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await page.getByRole("link", { name: "View table preview" }).click();
  await expect(page).toHaveURL(/\?asset=tables#assets$/);
  await expect(page.getByRole("tab", { name: /Tables In development/ })).toHaveAttribute("aria-selected", "true");
});

test("direct examples and type filters help visitors find reusable assets", async ({ page }) => {
  await page.goto("/welcome/examples/?example=rail-chart");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("heading", { name: "Three corridors cleared. East stopped at six." })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(page).toHaveURL(/\/examples\/$/);
  await page.getByLabel("Asset type", { exact: true }).selectOption("diagram");
  await expect(page.getByRole("button", { name: "Explore Every published image has a past" })).toBeVisible();
  await page.getByRole("searchbox", { name: "Search examples" }).fill("data model");
  await expect(page.getByRole("button", { name: "Explore Every published image has a past" })).toBeVisible();
});

test("both public pages fit at narrow and intermediate widths", async ({ page }) => {
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    for (const path of ["/welcome/", "/welcome/examples/", "/welcome/get-started/"]) {
      await page.goto(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), path + " at " + width).toBe(width);
    }
  }
});

test("one approved source update reaches the board and is available to refresh pinned deliverables", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/welcome/?tour=briefing#shared-asset");
  const tour = page.locator("#shared-asset");
  await tour.getByRole("button", { name: "Share with mission team" }).click();
  await tour.getByRole("button", { name: "Add final thermal test" }).click();
  const updated = tour.getByRole("table", { name: "Thermal qualification heat map, revision 2" });
  await expect(updated.getByRole("row").last()).toContainText("116");
  await tour.getByRole("tab", { name: /Whiteboard v1/ }).click();
  await expect(tour.getByLabel("First Light qualification review whiteboard preview")).toContainText("Approved · v1");
  await tour.getByRole("button", { name: "Publish chart v2" }).click();
  await expect(tour.getByRole("tab", { name: /Whiteboard v2/ })).toHaveAttribute("aria-selected", "true");
  await expect(tour.getByLabel("First Light qualification review whiteboard preview")).toContainText("2 seconds qualifies");
  await expect(tour.getByRole("tab", { name: /Report v1 · v2 available/ })).toBeVisible();
  await tour.getByRole("tab", { name: /Story v1 · v2 available/ }).click();
  await expect(tour.getByLabel("First Light story player")).toContainText("Qualification chart v1");
  await tour.getByRole("button", { name: "Refresh report and story references" }).click();
  await expect(tour.getByRole("tab", { name: /Report Draft v2 · published v1/ })).toBeVisible();
  await expect(tour.getByLabel("First Light mission readiness report preview")).toContainText("Report draft");
  await expect(tour.getByLabel("First Light mission readiness report preview")).toContainText("Referenced chart · v2");
  await tour.getByRole("button", { name: "Publish updated report and story" }).click();
  await expect(tour.getByLabel("First Light story player")).toContainText("Ready across every test temperature.");
  await expect(tour.locator(".mission-ref-item[data-revision-state=updated]")).toHaveCount(4);
  await tour.getByRole("button", { name: "Copy briefing demo link" }).click();
  const share = await page.evaluate(() => navigator.clipboard.readText());
  expect(share).toContain("?tour=qualified#shared-asset");
  await page.goto(share);
  await expect(tour.getByRole("heading", { name: "Ready for first light." })).toBeVisible();
  for (const width of [390, 320, 768, 1440]) {
    await page.setViewportSize({ width, height: 844 });
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
  await tour.getByRole("link", { name: "Build your own mission briefing" }).click();
  await expect(page).toHaveURL(/example=orbit-story/);
  await expect(page.getByRole("dialog")).toBeVisible();
});

test("the rail recipe exposes exact data and preserves the setup return path", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/welcome/examples/?example=rail-chart");
  const modal = page.getByRole("dialog");
  await modal.getByRole("slider", { name: "Checkpoint" }).press("Home");
  await expect(modal.getByRole("slider", { name: "Checkpoint" })).toHaveAttribute("aria-valuetext", "05:05");
  const csv = await page.request.get("/welcome/assets/data/rail-readiness.csv");
  expect(csv.ok()).toBe(true);
  expect(await csv.text()).toContain("05:50,8,8,8,6");
  await modal.getByRole("button", { name: "Next: Make the 06:00 call" }).click();
  await expect(page).toHaveURL(/example=rail-board/);
  await modal.getByRole("button", { name: "Next: The decision people can audit tomorrow" }).click();
  await expect(modal.getByRole("textbox", { name: "Prompt for The decision people can audit tomorrow" })).toHaveValue(/12.minute/);
  await modal.getByRole("link", { name: "Set up Atlas and connect your AI" }).click();
  await expect(page).toHaveURL(/\/get-started\/\?example=rail-document$/);
  await expect(page.getByRole("link", { name: "Return to recipe" })).toHaveAttribute("href", "/welcome/examples/?example=rail-document");
  await page.getByRole("link", { name: "Return to recipe" }).click();
  await expect(page.getByRole("dialog").getByRole("heading", { name: "The decision people can audit tomorrow" })).toBeVisible();
});

test("getting started has a copyable first prompt and distinct deployment pathways", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/welcome/get-started/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Create your first Atlas asset.");
  await expect(page.getByText("Single owner · No sign-in")).toBeVisible();
  await expect(page.getByText("Managed deployment", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Use the hosted demo" })).toBeVisible();
  await page.getByRole("button", { name: "Copy first asset prompt" }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("Source, Process and Result");
  await expect(page.getByRole("link", { name: "Complete Docker instructions" })).toHaveAttribute("href", /run-and-deploy\.md#try-atlas-on-docker-desktop-published-images/);
});

test("public pages prerender real content before JavaScript runs", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  for (const [route, heading] of [
    ["/welcome/", "Your work with AI belongs to you."],
    ["/welcome/examples/", "What will you make next?"],
    ["/welcome/get-started/", "Create your first Atlas asset."],
  ]) {
    await page.goto(route);
    await expect(page.locator("#root")).toHaveAttribute("data-prerendered", "true");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /\/assets\/examples\//);
  }
  await page.goto("/welcome/examples/");
  await expect(page.locator(".recipe-card")).toHaveCount(25);
  await context.close();
});

test("every page loads its files from under the /welcome/ sub-page", async ({ page }) => {
  // The site shares atlas.elabs-ai.com with the Atlas workspace, which owns every other path.
  const outside: string[] = [];
  const failed: string[] = [];
  page.on("request", request => {
    const url = new URL(request.url());
    if (url.host === "127.0.0.1:4179" && !url.pathname.startsWith("/welcome/")) outside.push(url.pathname);
  });
  page.on("response", response => { if (response.status() >= 400) failed.push(`${response.status()} ${response.url()}`); });
  for (const path of ["/welcome/", "/welcome/examples/", "/welcome/get-started/"]) {
    await page.goto(path);
    await page.mouse.wheel(0, 20000);
    await page.waitForLoadState("networkidle");
  }
  expect(outside).toEqual([]);
  expect(failed).toEqual([]);
});
