import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

test("the instrument hero plays the MCP run, drags a sheet, and honours reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/welcome/v2/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Made in chat\.\s*Lives in Atlas\.?/);
  await expect(page.getByRole("link", { name: "Run Atlas locally" }).first()).toBeVisible();
  await expect(page.locator(".stage .sheet")).toHaveCount(6);
  await expect(page.locator('.stage [data-id="chart"]')).toHaveAttribute("data-rev", "7");
  await expect(page.locator(".term")).toContainText("operations: addRows");
  await expect(page.locator(".term")).toContainText("session closed");
  await page.getByRole("button", { name: "rev 6" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator('.stage [data-id="chart"]')).toHaveAttribute("data-rev", "6");
  const chart = page.locator('.stage [data-id="chart"]');
  const before = await chart.evaluate(element => (element as HTMLElement).style.left);
  const box = await chart.boundingBox();
  await chart.scrollIntoViewIfNeeded();
  const dragged = await chart.boundingBox();
  await page.mouse.move(dragged!.x + 40, dragged!.y + 120);
  await page.mouse.down();
  await page.mouse.move(dragged!.x + 120, dragged!.y + 160, { steps: 8 });
  await page.mouse.up();
  expect(await chart.evaluate(element => (element as HTMLElement).style.left)).not.toBe(before);
  await expect(page.locator(".wires path.base").first()).toHaveAttribute("d", /M/);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.getByRole("button", { name: "Replay" }).click();
  await expect(page.locator(".term")).toContainText("add the +25");
  await expect(page.locator('.stage [data-id="story"]')).toHaveAttribute("data-rev", "7", { timeout: 15000 });
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test("the examples workflow film plays, seeks, pauses and respects motion preferences", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/welcome/v2/examples/#workflow-film");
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
  await page.goto("/welcome/v2/examples/#workflow-film");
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
  await page.goto("/welcome/v2/examples/#shared-asset");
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
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("/welcome/v2/examples/?tour=briefing#shared-asset");
  expect(errors).toEqual([]);
});

test("native diagram gallery switches forms, lenses, walkthrough steps and copyable sources", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/welcome/v2/examples/#assets");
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
  await page.goto("/welcome/v2/examples/?asset=charts#assets");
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
  await page.goto("/welcome/v2/examples/#assets");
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
  await page.goto("/welcome/v2/examples/#live-workflow");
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
  await page.goto("/welcome/v2/");
  const menuToggle = page.getByRole("button", { name: "Open navigation" });
  await menuToggle.click();
  await page.getByRole("navigation", { name: "Mobile navigation" }).getByRole("link", { name: "How it works" }).focus();
  await page.keyboard.press("Escape");
  await expect(menuToggle).toBeFocused();
  await expect(page.getByRole("navigation", { name: "Mobile navigation" })).not.toBeVisible();
  await menuToggle.click();
  await page.getByRole("navigation", { name: "Mobile navigation" }).getByRole("link", { name: "How it works" }).click();
  await expect(page).toHaveURL(/#how-it-works$/);
  await expect(page.getByRole("navigation", { name: "Mobile navigation" })).not.toBeVisible();
  await page.goto("/welcome/v2/examples/");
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
  await page.goto("/welcome/v2/");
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
  await page.goto("/welcome/v2/examples/");
  await page.getByRole("button", { name: "Explore The 06:00 decision", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await page.getByRole("link", { name: "View planned table preview" }).click();
  await expect(page).toHaveURL(/\/examples\/\?asset=tables#assets$/);
  await expect(page.getByRole("tab", { name: /Tables/ })).toHaveAttribute("aria-selected", "true");
  await expect(page.getByRole("tab", { name: /Tables/ })).toContainText("On the roadmap");
});

test("direct examples and type filters help visitors find reusable assets", async ({ page }) => {
  await page.goto("/welcome/v2/examples/?example=rail-chart");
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
    for (const path of ["/welcome/v2/", "/welcome/v2/examples/", "/welcome/v2/get-started/"]) {
      await page.goto(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), path + " at " + width).toBe(width);
    }
  }
});

test("one approved source update reaches the board and is available to refresh pinned deliverables", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/welcome/v2/examples/?tour=briefing#shared-asset");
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
  expect(share).toContain("/welcome/v2/examples/?tour=qualified#shared-asset");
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
  await page.goto("/welcome/v2/examples/?example=rail-chart");
  const modal = page.getByRole("dialog");
  await modal.getByRole("slider", { name: "Checkpoint" }).press("Home");
  await expect(modal.getByRole("slider", { name: "Checkpoint" })).toHaveAttribute("aria-valuetext", "05:05");
  const csv = await page.request.get("/welcome/v2/assets/data/rail-readiness.csv");
  expect(csv.ok()).toBe(true);
  expect(await csv.text()).toContain("05:50,8,8,8,6");
  await modal.getByRole("button", { name: "Next: Make the 06:00 call" }).click();
  await expect(page).toHaveURL(/example=rail-board/);
  await modal.getByRole("button", { name: "Next: The decision people can audit tomorrow" }).click();
  await expect(modal.getByRole("textbox", { name: "Prompt for The decision people can audit tomorrow" })).toHaveValue(/12.minute/);
  await modal.getByRole("link", { name: "Set up Atlas and connect your AI" }).click();
  await expect(page).toHaveURL(/\/get-started\/\?example=rail-document$/);
  await expect(page.getByRole("link", { name: "Return to recipe" })).toHaveAttribute("href", "/welcome/v2/examples/?example=rail-document");
  await page.getByRole("link", { name: "Return to recipe" }).click();
  await expect(page.getByRole("dialog").getByRole("heading", { name: "The decision people can audit tomorrow" })).toBeVisible();
});

test("getting started has a copyable first prompt and distinct deployment pathways", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/welcome/v2/get-started/");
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
    ["/welcome/v2/", "Made in chat.Lives in Atlas."],
    ["/welcome/v2/examples/", "What will you make next?"],
    ["/welcome/v2/get-started/", "Create your first Atlas asset."],
  ]) {
    await page.goto(route);
    await expect(page.locator("#root")).toHaveAttribute("data-prerendered", "true");
    if (route === "/welcome/v2/") await expect(page.getByRole("heading", { level: 1 })).toHaveText(/Made in chat\.\s*Lives in Atlas\.?/);
    else await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /\/welcome\/v2\/assets\/brand\/og-card\.png$/);
  }
  await page.goto("/welcome/v2/examples/");
  await expect(page.locator(".recipe-card")).toHaveCount(25);
  await context.close();
});

test("every page loads its files from under the /welcome/v2/ sub-page", async ({ page }) => {
  // The site shares atlas.elabs-ai.com with the Atlas workspace, which owns every other path.
  const outside: string[] = [];
  const failed: string[] = [];
  page.on("request", request => {
    const url = new URL(request.url());
    if (url.host === "127.0.0.1:4179" && !url.pathname.startsWith("/welcome/v2/") && url.pathname !== "/_vercel/insights/script.js") outside.push(url.pathname);
  });
  page.on("response", response => {
    const url = new URL(response.url());
    if (url.pathname === "/_vercel/insights/script.js") return;
    if (response.status() >= 400) failed.push(`${response.status()} ${response.url()}`);
  });
  for (const path of ["/welcome/v2/", "/welcome/v2/examples/", "/welcome/v2/get-started/"]) {
    await page.goto(path);
    await page.mouse.wheel(0, 20000);
    await page.waitForLoadState("networkidle");
  }
  expect(outside).toEqual([]);
  expect(failed).toEqual([]);
});

test("the hero names only verified MCP client support", async ({ page }) => {
  await page.goto("/welcome/v2/");
  await expect(page.locator(".hero")).toContainText("No model API key");
  await expect(page.locator("#faq")).toContainText("Claude Code is verified");
  await expect(page.locator("#faq")).toContainText("static bearer header");
  await expect(page.locator(".hero")).not.toContainText(/ChatGPT|Cursor/);
});

test("the FAQ keeps every answer open in the document", async ({ page }) => {
  await page.goto("/welcome/v2/");
  const faq = page.locator("#faq");
  await expect(faq.getByRole("heading", { name: "Questions, answered." })).toBeVisible();
  await expect(faq.locator("h3")).toHaveCount(6);
  await expect(faq.locator("details")).toHaveCount(0);
  await expect(faq.getByText("Atlas does not call a model and does not need a model API key.")).toBeVisible();
  await expect(faq.getByText("Claude Code is verified.")).toBeVisible();
  await expect(faq.locator("dd p")).toHaveCount(6);
});

test("the homepage revision switch updates live views and leaves the saved board pack behind", async ({ page }) => {
  await page.goto("/welcome/v2/");
  const band = page.locator("#how-it-works");
  await expect(band.getByRole("switch", { name: "Publish revision 7 of the chart" })).toHaveAttribute("aria-checked", "false");
  await expect(band.getByText("24 runs").first()).toBeVisible();
  await band.getByRole("switch", { name: "Publish revision 7 of the chart" }).click();
  await expect(band.getByRole("switch", { name: "Publish revision 7 of the chart" })).toHaveAttribute("aria-checked", "true");
  await expect(band.getByText("30 runs").first()).toBeVisible();
  await expect(band.getByRole("heading", { name: "Readiness report" })).toBeVisible();
  await expect(band.getByText("saved at rev 6, one behind")).toBeVisible();
  await band.getByRole("button", { name: "Refresh to rev 7" }).click();
  await expect(band.getByText("saved at rev 7")).toBeVisible();
});

test("the client selector swaps only the config and the theme key re-inks the ledge", async ({ page }) => {
  await page.goto("/welcome/v2/");
  const guest = page.locator("#ownership");
  await expect(guest.locator(".cli pre")).toContainText("claude mcp add");
  await expect(guest.locator(".cli pre")).toContainText("operations: addRows");
  await guest.getByRole("tab", { name: /Your MCP client/ }).click();
  await expect(guest.locator(".cli pre")).toContainText("mcpServers");
  await expect(guest.locator(".compat")).toContainText("Cannot connect directly");
  const files = page.locator("#artifacts");
  await expect(files.getByRole("button", { name: "Lime theme" })).toHaveAttribute("aria-pressed", "true");
  const ink = () => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--accent").trim().toLowerCase());
  expect(await ink()).toBe("#d4ee5a");
  const seen = new Set([await ink()]);
  for (const name of ["Powder blue theme", "Muted forest theme", "Signal amber theme"]) {
    await files.getByRole("button", { name }).click();
    seen.add(await ink());
  }
  expect(seen.size).toBe(4);
  await files.getByRole("tab", { name: "Story" }).click();
  await expect(files.locator(".viewer pre")).toContainText("demo-story.story.md");
});

test("links shared before the move still open the galleries and tours", async ({ page }) => {
  for (const [from, to] of [
    ["/welcome/v2/?asset=tables#assets", "/welcome/v2/examples/?asset=tables#assets"],
    ["/welcome/v2/?tour=qualified#shared-asset", "/welcome/v2/examples/?tour=qualified#shared-asset"],
    ["/welcome/v2/#live-workflow", "/welcome/v2/examples/#live-workflow"],
  ]) {
    await page.goto("about:blank");
    await page.goto(from);
    await expect.poll(() => new URL(page.url()).pathname + new URL(page.url()).search + new URL(page.url()).hash).toBe(to);
  }
});

test("section links land below the sticky header", async ({ page }) => {
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 800 });
    for (const target of ["/welcome/v2/#how-it-works", "/welcome/v2/#artifacts", "/welcome/v2/#ownership", "/welcome/v2/#themes", "/welcome/v2/#faq", "/welcome/v2/examples/#assets", "/welcome/v2/examples/#workflow-film", "/welcome/v2/examples/#shared-asset", "/welcome/v2/examples/#live-workflow"]) {
      await page.goto("about:blank");
      await page.goto(target);
      const gap = () => page.evaluate(() => document.querySelector(location.hash)!.getBoundingClientRect().top - document.querySelector(".site-header")!.getBoundingClientRect().bottom);
      await expect.poll(gap, { message: `${target} at ${width}` }).toBeGreaterThanOrEqual(0);
      await expect.poll(gap, { message: `${target} at ${width}` }).toBeLessThan(80);
    }
  }
});

test("the homepage tells one story in about five and a half screens", async ({ page }) => {
  await page.goto("/welcome/v2/");
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  expect(height).toBeGreaterThan(4500);
  expect(height).toBeLessThan(14000);
  await expect(page.locator("#assets, #live-workflow, #shared-asset")).toHaveCount(0);
  await expect(page.locator("main")).not.toContainText(/checkout/i);
  await expect(page.getByRole("navigation", { name: "Primary navigation" }).getByRole("link")).toHaveText(["How it works", "Examples", "Get started"]);
});

test("each page is described for search engines and AI assistants in its HTML", async ({ request }) => {
  type Entry = { "@type": string; [key: string]: unknown };
  const version = /version: "([^"]+)"/.exec(readFileSync(new URL("../src/content.ts", import.meta.url), "utf8"))![1];
  for (const [route, title, types] of [
    ["/welcome/v2/", "Atlas by Elabs AI — Open-Source MCP Workspace for Every Asset Your AI Makes", ["SoftwareApplication", "Organization", "FAQPage"]],
    ["/welcome/v2/examples/", "", ["WebPage", "Organization", "BreadcrumbList"]],
    ["/welcome/v2/get-started/", "", ["WebPage", "Organization", "BreadcrumbList"]],
  ] as const) {
    const html = await (await request.get(route)).text();
    if (title) expect(html).toContain(`<title>${title}</title>`);
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
    const scripts = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
    expect(scripts, route).toHaveLength(1);
    const graph = (JSON.parse(scripts[0][1]) as { "@graph": Entry[] })["@graph"];
    expect(graph.map(entry => entry["@type"]).sort()).toEqual([...types].sort());
    if (route !== "/welcome/v2/") continue;
    expect(Buffer.byteLength(html)).toBeLessThan(120_000);
    expect(graph.find(entry => entry["@type"] === "SoftwareApplication")!.softwareVersion).toBe(version);
    const questions = graph.find(entry => entry["@type"] === "FAQPage")!.mainEntity as { name: string }[];
    const faq = html.slice(html.indexOf('id="faq"'));
    expect([...faq.slice(0, faq.indexOf("</section>")).matchAll(/<h3[^>]*>(.*?)<\/h3>/g)].map(match => match[1])).toEqual(questions.map(question => question.name));
  }
  const llms = await request.get("/welcome/v2/llms.txt");
  expect(llms.ok()).toBe(true);
  expect(await llms.text()).toMatch(/^# Atlas by Elabs AI/);
  // The sitemap needs the public origin, which a plain local build does not have.
  const sitemap = await (await request.get("/welcome/v2/sitemap.xml")).text();
  if (sitemap.includes("<urlset")) expect(sitemap.match(/<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/g)).toHaveLength(3);
});

test("the homepage names the category under the headline", async ({ page }) => {
  await page.goto("/welcome/v2/");
  const heading = page.getByRole("heading", { level: 1 });
  await expect(heading).toHaveText(/Made in chat\.\s*Lives in Atlas\.?/);
  await expect(page.locator(".category")).toHaveText("Open-source MCP workspace for every asset your AI makes");
  const headingBox = await heading.boundingBox();
  const categoryBox = await page.locator(".category").boundingBox();
  expect(categoryBox!.y).toBeGreaterThan(headingBox!.y);
});

test("request an invite sits next to invitation-only workspace sign-in", async ({ page }) => {
  for (const path of ["/welcome/v2/", "/welcome/v2/examples/", "/welcome/v2/get-started/"]) {
    await page.goto(path);
    const invite = page.getByRole("link", { name: "Request an invite" }).first();
    await expect(invite).toBeVisible();
    await expect(invite).toHaveAttribute("href", /github\.com\/mreimitz\/elabs-atlas\/issues\/new/);
    await expect(page.getByRole("link", { name: /Workspace sign-in/ }).first()).toBeVisible();
  }
});

test("the three v2 pages share the homepage header shell", async ({ page }) => {
  const snapshot = async (path: string) => {
    await page.goto(path);
    return page.evaluate(() => {
      const header = document.querySelector(".site-header")!;
      const signin = document.querySelector(".site-signin")!;
      const body = getComputedStyle(document.body);
      const wrap = document.querySelector(".fable")!;
      return {
        headerBg: getComputedStyle(header).backgroundColor,
        signinRadius: getComputedStyle(signin).borderRadius,
        font: getComputedStyle(wrap).fontFamily,
        pageBg: getComputedStyle(wrap).backgroundColor,
        bodyFont: body.fontFamily,
      };
    });
  };
  const home = await snapshot("/welcome/v2/");
  for (const path of ["/welcome/v2/examples/", "/welcome/v2/get-started/"]) {
    expect(await snapshot(path), path).toEqual(home);
  }
  expect(home.font.toLowerCase()).toContain("archivo");
  expect(home.signinRadius).toBe("6px");
});

test("the homepage showcase renders every asset tile", async ({ page }) => {
  await page.goto("/welcome/v2/");
  for (const id of ["diagram", "chart", "document", "illustration", "story", "whiteboard", "table", "linked-table", "workbook", "form", "design-system"]) {
    await expect(page.locator(`[data-asset-tile="${id}"]`)).toBeVisible();
  }
  for (const id of ["table", "linked-table", "workbook", "form", "design-system"]) {
    await expect(page.locator(`[data-asset-tile="${id}"]`)).toHaveAttribute("data-planned", "true");
    await expect(page.locator(`[data-asset-tile="${id}"]`)).toContainText("On the roadmap");
  }
  await expect(page.locator("main")).not.toContainText(/DG-\d+|lookups|rollups|tools_enable/);
  await expect(page.locator("#get-started")).not.toContainText(/tables|forms|workbooks/i);
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});

test("the homepage follows the asset-family spine", async ({ page }) => {
  await page.goto("/welcome/v2/");
  const order = await page.locator("main section").evaluateAll(sections => sections.map(section => section.id || section.getAttribute("aria-labelledby") || section.className));
  expect(order.indexOf("asset-range")).toBeGreaterThan(order.findIndex(id => String(id).includes("graveyard")));
  await expect(page.locator("#connect")).toBeVisible();
  await expect(page.getByRole("heading", { name: "You own the assets." })).toBeVisible();
  await expect(page.locator(".hero-range")).toContainText("Whiteboards");
  await expect(page.locator(".hero-range")).toContainText("On the roadmap");
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator(".hero-range")).toBeVisible();
  const rangeBox = await page.locator(".hero-range").boundingBox();
  expect(rangeBox!.y + rangeBox!.height).toBeLessThan(844);
});

test("each asset viewer tab has a visible non-empty label", async ({ page }) => {
  await page.goto("/welcome/v2/");
  await expect(page.locator("#artifacts")).not.toContainText(/tools_enable|core tools/i);
  const tabs = page.locator(".kinds [role=tab]");
  await expect(tabs).toHaveCount(7);
  for (const tab of await tabs.all()) {
    await expect(tab).toBeVisible();
    const label = (await tab.innerText()).replace(/\s+/g, " ").trim();
    expect(label.length).toBeGreaterThan(0);
    await tab.click();
    await expect(tab).toHaveAttribute("aria-selected", "true");
    await page.waitForTimeout(200);
    const contrast = await tab.evaluate(element => {
      const style = getComputedStyle(element);
      const parse = (value: string) => value.match(/[\d.]+/g)!.map(Number);
      const lum = ([r, g, b]: number[]) => {
        const channel = (part: number) => {
          const value = part / 255;
          return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
        };
        return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
      };
      const lighter = Math.max(lum(parse(style.color)), lum(parse(style.backgroundColor)));
      const darker = Math.min(lum(parse(style.color)), lum(parse(style.backgroundColor)));
      return (lighter + 0.05) / (darker + 0.05);
    });
    expect(contrast, label).toBeGreaterThanOrEqual(4.5);
  }
});

test("v2 pages are marked noindex until promotion", async ({ request }) => {
  for (const path of ["/welcome/v2/", "/welcome/v2/examples/", "/welcome/v2/get-started/"]) {
    const html = await (await request.get(path)).text();
    expect(html, path).toContain('<meta name="robots" content="noindex, nofollow" />');
  }
});
