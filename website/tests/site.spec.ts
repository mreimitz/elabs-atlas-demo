import { expect, test } from "@playwright/test";

test("the animated Atlas blueprint can be paused and respects motion preferences", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const blueprint = page.getByRole("img", { name: /A living Atlas blueprint/ });
  await expect(blueprint).toBeVisible();
  const particle = blueprint.locator(".living-drawing-wide .living-particle").first();
  await expect(particle).toHaveCSS("animation-play-state", "running");
  await page.getByRole("button", { name: "Pause blueprint animation" }).click();
  await expect(particle).toHaveCSS("animation-play-state", "paused");
  await page.getByRole("button", { name: "Play blueprint animation" }).click();
  await expect(particle).toHaveCSS("animation-play-state", "running");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(particle).toHaveCSS("visibility", "hidden");
  await expect(page.getByRole("button", { name: "Pause blueprint animation" })).toBeHidden();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(blueprint.locator(".living-drawing-compact")).toBeVisible();
  await expect(blueprint.locator(".living-drawing-wide")).toBeHidden();
});

test("the mission tour builds, publishes, reuses and shares a chart", async ({ page, context }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/#shared-asset");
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

test("asset library supports linked navigation, sortable qualification records and image expansion", async ({ page }) => {
  await page.goto("/#assets");
  const library = page.locator("#assets");
  await library.getByRole("button", { name: "Documents as figures" }).click();
  await expect(library.getByRole("heading", { name: "Publish designed reports." })).toBeVisible();
  await expect(library.getByRole("tab", { name: "Documents", exact: true })).toBeFocused();
  await library.getByRole("tab", { name: /Tables/ }).click();
  const table = library.getByRole("table", { name: "First Light qualification runs" });
  await expect(table.getByRole("row")).toHaveCount(31);
  await library.getByRole("button", { name: /^Failed/ }).click();
  await expect(table.getByRole("row")).toHaveCount(23);
  await library.getByRole("button", { name: /^Passed/ }).click();
  await expect(table.getByRole("row")).toHaveCount(9);
  await library.getByRole("button", { name: /^All runs/ }).click();
  await library.getByRole("button", { name: "Usable frames", exact: true }).click();
  await expect(table.getByRole("columnheader", { name: "Usable frames" })).toHaveAttribute("aria-sort", "ascending");
  await expect(library.getByRole("button", { name: "Usable frames", exact: true })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(table.getByRole("columnheader", { name: "Usable frames" })).toHaveAttribute("aria-sort", "descending");
  await library.getByRole("tab", { name: "Charts", exact: true }).click();
  await library.getByRole("button", { name: "Thermal test", exact: true }).click();
  await library.getByRole("button", { name: "Expand Thermal test" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
});

test("featured examples show authentic large-format chart, story and document previews", async ({ page }) => {
  await page.goto("/#projects");
  const exhibit = page.locator("#projects");
  const open = exhibit.getByRole("button", { name: "Expand Repair time bridge" });
  await open.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(open).toBeFocused();
  await expect(exhibit.getByRole("button", { name: "Expand One story, nine scene formats" })).toBeVisible();
  await expect(exhibit.getByRole("button", { name: "Expand Architecture figure inside a document" })).toBeVisible();
  await exhibit.getByRole("link", { name: "Build the repair-time chart" }).click();
  await expect(page).toHaveURL(/example=repair-chart/);
  await expect(page.getByRole("dialog")).toBeVisible();
});

test("mobile navigation works without horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const menuToggle = page.getByRole("button", { name: "Open navigation" });
  await menuToggle.click();
  await page.getByRole("navigation", { name: "Mobile navigation" }).getByRole("link", { name: "Public tour" }).focus();
  await page.keyboard.press("Escape");
  await expect(menuToggle).toBeFocused();
  await expect(page.getByRole("navigation", { name: "Mobile navigation" })).not.toBeVisible();
  await menuToggle.click();
  await page.getByRole("navigation", { name: "Mobile navigation" }).getByRole("link", { name: "Public tour" }).click();
  await expect(page).toHaveURL(/#shared-asset$/);
  await expect(page.getByRole("navigation", { name: "Mobile navigation" })).not.toBeVisible();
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
  await expect(page.getByRole("table", { name: "First Light qualification runs" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test("examples page supports workflows, search, preview views and copying a prompt", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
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
  await page.goto("/examples/");
  await page.getByRole("button", { name: "Explore The 06:00 decision", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
  await page.getByRole("link", { name: "View table preview" }).click();
  await expect(page).toHaveURL(/\?asset=tables#assets$/);
  await expect(page.getByRole("tab", { name: /Tables In development/ })).toHaveAttribute("aria-selected", "true");
});

test("direct examples and type filters help visitors find reusable assets", async ({ page }) => {
  await page.goto("/examples/?example=rail-chart");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("heading", { name: "Three corridors cleared. East stopped at six." })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(page).toHaveURL(/\/examples\/$/);
  await page.getByLabel("Asset type").selectOption("diagram");
  await expect(page.getByRole("button", { name: "Explore Every published image has a past" })).toBeVisible();
  await page.getByRole("searchbox", { name: "Search examples" }).fill("data model");
  await expect(page.getByRole("button", { name: "Explore Every published image has a past" })).toBeVisible();
});

test("both public pages fit at narrow and intermediate widths", async ({ page }) => {
  for (const width of [320, 390, 768, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    for (const path of ["/", "/examples/", "/get-started/"]) {
      await page.goto(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), path + " at " + width).toBe(width);
    }
  }
});

test("one approved source update reaches the board and is available to refresh pinned deliverables", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/?tour=briefing#shared-asset");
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
  await page.goto("/examples/?example=rail-chart");
  const modal = page.getByRole("dialog");
  await modal.getByRole("slider", { name: "Checkpoint" }).press("Home");
  await expect(modal.getByRole("slider", { name: "Checkpoint" })).toHaveAttribute("aria-valuetext", "05:05");
  const csv = await page.request.get("/assets/data/rail-readiness.csv");
  expect(csv.ok()).toBe(true);
  expect(await csv.text()).toContain("05:50,8,8,8,6");
  await modal.getByRole("button", { name: "Next: Make the 06:00 call" }).click();
  await expect(page).toHaveURL(/example=rail-board/);
  await modal.getByRole("button", { name: "Next: The decision people can audit tomorrow" }).click();
  await expect(modal.getByRole("textbox", { name: "Prompt for The decision people can audit tomorrow" })).toHaveValue(/12.minute/);
  await modal.getByRole("link", { name: "Set up Atlas and connect your AI" }).click();
  await expect(page).toHaveURL(/\/get-started\/\?example=rail-document$/);
  await expect(page.getByRole("link", { name: "Return to recipe" })).toHaveAttribute("href", "/examples/?example=rail-document");
  await page.getByRole("link", { name: "Return to recipe" }).click();
  await expect(page.getByRole("dialog").getByRole("heading", { name: "The decision people can audit tomorrow" })).toBeVisible();
});

test("getting started has a copyable first prompt and distinct deployment pathways", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/get-started/");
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
    ["/", "Your work with AI belongs to you."],
    ["/examples/", "What will you make next?"],
    ["/get-started/", "Create your first Atlas asset."],
  ]) {
    await page.goto(route);
    await expect(page.locator("#root")).toHaveAttribute("data-prerendered", "true");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /\/assets\/examples\//);
  }
  await page.goto("/examples/");
  await expect(page.locator(".recipe-card")).toHaveCount(25);
  await context.close();
});
