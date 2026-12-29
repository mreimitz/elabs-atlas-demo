import { expect, test, type Page } from "@playwright/test";

const MOCKUP = "/welcome/v2/sites-mockup/";
const LABEL = "Design mockup - not a live product";
const SITES = ["launch", "results", "partners"] as const;

/** Opens one screen of the mockup from a fresh page, so no state carries over between tests. */
async function open(page: Page, route = "") {
  await page.goto(`${MOCKUP}#/${route}`);
  await expect(page.getByTestId("mockup-label")).toHaveText(LABEL);
}

test("the mockup is noindex, labelled and loads nothing from outside /welcome/v2/", async ({ page, request }) => {
  const html = await (await request.get(MOCKUP)).text();
  expect(html).toContain('<meta name="robots" content="noindex, nofollow" />');
  expect(html).toContain(`<title>Atlas Sites · ${LABEL}</title>`);

  const outside: string[] = [];
  const errors: string[] = [];
  page.on("request", (entry) => {
    const url = new URL(entry.url());
    if (url.protocol.startsWith("http") && !url.pathname.startsWith("/welcome/v2/")) outside.push(entry.url());
  });
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(String(error)));

  await open(page);
  await expect(page.getByTestId("claim")).toHaveText("Any AI. Same assets, same components, same result. All yours.");
  await expect(page.getByTestId("claim-note")).toContainText("Same components, data and brand. Not identical pages.");
  for (const site of SITES) await expect(page.getByTestId(`site-card-${site}`)).toBeVisible();
  await expect(page.getByTestId("site-card-launch")).toContainText("Claude Code");
  await expect(page.getByTestId("site-card-results")).toContainText("Codex CLI");
  await expect(page.getByTestId("site-card-partners")).toContainText("LM Studio");
  await page.goto(`${MOCKUP}#/dashboard`);
  await expect(page.getByTestId("kpi-passengers")).toBeVisible();
  expect(outside).toEqual([]);
  expect(errors).toEqual([]);
});

test("the mockup bar reaches every screen and the label stays in view", async ({ page }) => {
  await open(page);
  const bar = page.getByRole("navigation", { name: "Mockup screens" });
  const screens: [string, string][] = [
    ["Sites", "site-stage"],
    ["Assets", "used-in"],
    ["Editor", "block-tree"],
    ["Design review", "impact"],
    ["Publish", "release-check"],
    ["Sign in", "signin"],
    ["Dashboard", "filter-bar"],
    ["Overview", "design-change"],
  ];
  for (const [name, landmark] of screens) {
    const tab = bar.getByRole("link", { name: new RegExp(`^${name}`) });
    await tab.click();
    await expect(tab).toHaveAttribute("aria-current", "page");
    await expect(page.getByTestId(landmark)).toBeVisible();
    await expect(page.getByTestId("mockup-label")).toBeVisible();
  }
  await expect(bar.getByRole("link", { name: /^Dashboard/ })).toContainText("Next version");
});

test("the mockup bar keeps every screen on one line from a small laptop up", async ({ page }) => {
  await open(page, "dashboard");
  const bar = page.getByRole("navigation", { name: "Mockup screens" });
  // The narrowest width of each of the bar's three forms, where it has least room, and one more of each.
  for (const width of [1024, 1100, 1280, 1366, 1440, 1920]) {
    await page.setViewportSize({ width, height: 800 });
    await expect(page.getByTestId("mockup-label")).toBeVisible();
    await expect(bar.getByRole("link")).toHaveCount(8);
    await expect(bar.getByRole("link", { name: /^Dashboard/ })).toBeInViewport({ ratio: 1 });
    expect(await bar.evaluate((nav) => nav.scrollWidth - nav.clientWidth), `the bar at ${width}px`).toBeLessThanOrEqual(0);
  }
});

test("approving the design change restyles all three sites", async ({ page }) => {
  await open(page, "overview");
  const scope = (site: string) => page.getByTestId(`site-card-${site}`).locator("[data-theme^=northline]").first();
  const look = (site: string) =>
    scope(site).evaluate((element) => {
      const heading = element.querySelector("h1")!;
      return { page: getComputedStyle(element).backgroundColor, face: getComputedStyle(heading).fontFamily };
    });
  for (const site of SITES) await expect(scope(site)).toHaveAttribute("data-theme", "northline-day");
  const before = await look("launch");
  expect(before.face).toContain("Schibsted Grotesk");

  await page.getByTestId("approve-change").click();
  for (const site of SITES) {
    await expect(page.getByTestId(`site-card-${site}`)).toHaveAttribute("data-brand", "night");
    await expect(page.getByTestId(`site-card-${site}`).locator("[data-theme=northline-day]")).toHaveCount(0);
    const after = await look(site);
    expect(after.face).toContain("Besley");
    expect(after.page).not.toBe(before.page);
  }
  await expect(page.getByTestId("design-change")).toContainText("Approved");

  // The whole design system changed, not three pages: a site opened on its own follows it too.
  await page.goto(`${MOCKUP}#/sites/results`);
  await expect(page.getByTestId("site-stage").locator("[data-theme=northline-night]").first()).toBeVisible();
});

test("each site is complete and fits a phone", async ({ page }) => {
  for (const site of SITES) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`${MOCKUP}#/view/${site}`);
    const view = page.getByTestId("bare-site");
    for (const block of ["SiteNav", "Hero", "FeatureGrid", "StatsBand", "ChartEmbed", "DiagramEmbed", "CTASection", "SiteFooter"]) {
      await expect(view.locator(`[data-block-type=${block}]`), `${site} ${block}`).toHaveCount(1);
    }
    await expect(view.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(view.locator("[data-block-type=ChartEmbed] svg").first()).toBeVisible();

    await page.setViewportSize({ width: 390, height: 844 });
    await expect(view.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(view.getByRole("button", { name: /menu/i }).first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth), `${site} page width`).toBe(390);
    const overflow = await view.evaluate((element) =>
      [...element.querySelectorAll<HTMLElement>("[data-block]")].filter((block) => block.scrollWidth > block.clientWidth + 1).map((block) => block.dataset.blockType),
    );
    expect(overflow, `${site} blocks wider than the phone`).toEqual([]);
  }
});

test("the asset library lists where an asset is used and moves its pins", async ({ page }) => {
  await open(page, "assets/chart.passengers");
  const used = page.getByTestId("used-in");
  for (const name of ["Aurora launch", "Q3 2026 results", "Partner onboarding"]) await expect(used).toContainText(name);
  await expect(used.locator("[data-pin=behind]")).toHaveCount(2);
  await expect(used.locator("[data-pin=behind]").first()).toHaveText("Pinned to v6");
  await expect(used.locator("[data-pin=latest]").first()).toContainText("Follows latest, v7");

  await page.getByTestId("update-pins").click();
  await expect(used.locator("[data-pin=behind]")).toHaveCount(0);
  await expect(used.locator("[data-pin=pinned]").first()).toHaveText("Pinned to v7");
  await expect(page.getByTestId("pins-current")).toBeVisible();

  // Every kind of asset is in the library, and each opens.
  for (const name of ["Booking to boarding", "Northline logo", "Aurora route", "Q3 2026 interim report"]) {
    await page.getByRole("navigation", { name: "Assets" }).getByRole("link", { name: new RegExp(name) }).click();
    await expect(page.getByRole("heading", { level: 2, name })).toBeVisible();
    await expect(page.getByTestId("used-in")).toBeVisible();
  }
});

test("the editor has the block tree, live properties and the call the server refused", async ({ page }) => {
  await open(page, "editor/launch");
  await expect(page.getByTestId("block-tree")).toContainText("Hero");
  await expect(page.getByTestId("block-tree")).toContainText("Call to action");

  const stage = page.getByTestId("editor-stage");
  await page.getByTestId("properties").getByLabel("Title").fill("Hamburg tonight. Stockholm by breakfast.");
  await expect(stage.getByRole("heading", { level: 1 })).toHaveText("Hamburg tonight. Stockholm by breakfast.");

  const activity = page.getByTestId("activity");
  await expect(activity.locator("[data-status=refused]")).toHaveCount(1);
  await expect(activity).toContainText("Claude Code, an agent for Sanna Koskinen");
  const refusal = page.getByTestId("refusal");
  await expect(refusal).toContainText("colour roles");
  await expect(refusal).toContainText("#DB261D");
  await expect(refusal).toContainText('"primary"');
  await expect(page.getByTestId("call-detail")).toContainText("validation-failed");

  // A block has no field for a colour value: the call to action offers roles only.
  await page.getByTestId("block-tree").getByText("Call to action").click();
  const tones = page.getByTestId("properties").getByRole("radiogroup", { name: "Tone" });
  await expect(tones.getByRole("radio")).toHaveCount(3);
  await tones.getByRole("radio", { name: "surface" }).click();
  await expect(tones.getByRole("radio", { name: "surface" })).toHaveAttribute("aria-checked", "true");
});

test("the design review reports the impact and only a person approves", async ({ page }) => {
  await open(page, "review");
  const impact = page.getByTestId("impact");
  for (const name of ["Aurora launch", "Q3 2026 results", "Partner onboarding"]) await expect(impact).toContainText(name);
  const ratios = page.getByTestId("contrast").locator("tbody tr");
  expect(await ratios.count()).toBeGreaterThanOrEqual(10);
  await expect(page.getByTestId("contrast")).toContainText(":1");
  await expect(page.getByTestId("contrast").getByText(", fails")).toHaveCount(0);
  await expect(impact).toContainText("Major");
  await expect(impact).toContainText("Minor");
  await expect(page.getByTestId("token-diff").locator("tbody tr").first()).toBeVisible();

  await expect(page.getByTestId("decision")).toContainText("Only a person can approve.");
  await expect(page.getByTestId("agent-refusal")).toContainText("forbidden");

  await page.getByTestId("approve-change").click();
  await expect(page.getByTestId("accept-launch")).toHaveAttribute("data-state", "waiting");
  await expect(page.getByTestId("accept-results")).toHaveAttribute("data-state", "waiting");
  await expect(page.getByTestId("accept-partners")).toHaveAttribute("data-state", "draft");
  await page.getByTestId("accept-launch").getByRole("button", { name: "Accept and publish" }).click();
  await expect(page.getByTestId("accept-launch")).toHaveAttribute("data-state", "accepted");
  await expect(page.getByTestId("accept-results")).toHaveAttribute("data-state", "waiting");
});

test("publish runs the release check, publishes a snapshot and exports the archive", async ({ page }) => {
  await open(page, "publish/partners");
  await expect(page.getByTestId("on-the-web")).toContainText("has not been published yet");
  await expect(page.getByTestId("publish")).toBeDisabled();

  await page.getByTestId("run-check").click();
  await expect(page.getByTestId("release-check")).toHaveAttribute("data-status", "passed");
  for (const group of ["accessibility", "secrets", "links"]) await expect(page.getByTestId(`check-${group}`)).toBeVisible();
  await expect(page.getByTestId("check-secrets")).toContainText("None found");

  await expect(page.getByTestId("publish-snapshot")).toContainText("https://partners.northline.example/start");
  await expect(page.getByTestId("publish-snapshot")).toContainText("sites.northline.example");
  await page.getByTestId("publish").click();
  await expect(page.getByTestId("snapshots")).toContainText("First publish");
  await expect(page.getByTestId("pending-changes")).toContainText("Nothing waits");
  await expect(page.getByTestId("publish")).toBeDisabled();

  const download = page.waitForEvent("download");
  await page.getByTestId("export-archive").click();
  expect((await download).suggestedFilename()).toBe("northline-partner-onboarding.manifest.json");
  await expect(page.getByTestId("export-status")).toContainText("Exported today");
  for (const part of ["Site", "Assets", "Data", "History"]) await expect(page.getByTestId("export")).toContainText(part);
});

test("an assistant signs in to Atlas with the permissions a person chooses", async ({ page }) => {
  await open(page, "connect");
  await page.getByTestId("client-codex").click();
  await expect(page.getByTestId("client-side")).toContainText("codex mcp login atlas");
  await expect(page.getByTestId("signin").getByRole("heading", { name: "Sign in to Atlas" })).toBeVisible();

  await page.getByTestId("continue-as").click();
  const consent = page.getByTestId("consent");
  await expect(consent).toContainText("Approve a design change or a review");
  await expect(page.getByTestId("scope-read")).toBeDisabled();
  await expect(page.getByTestId("scope-publish")).toHaveAttribute("aria-checked", "false");
  await page.getByTestId("scope-publish").click();
  await expect(page.getByTestId("scope-publish")).toHaveAttribute("aria-checked", "true");

  await page.getByTestId("allow").click();
  await expect(page.getByTestId("connected")).toContainText("Codex CLI is connected");
  await expect(page.getByTestId("client-side")).toContainText("Connected to Atlas");
  await expect(page.getByTestId("client-side")).toContainText("may not approve");
  await expect(page.getByTestId("connected-list")).toContainText("Agent for Maya Lindqvist");
});

test("one selection filters every chart and figure of the dashboard, in both brands", async ({ page }) => {
  await open(page, "dashboard");
  await expect(page.getByRole("heading", { level: 1, name: "Dashboard layout" })).toBeVisible();
  await expect(page.getByTestId("needs")).toContainText("Table bindings");
  await expect(page.getByTestId("needs")).toContainText("Shared metric definitions");
  await expect(page.getByTestId("needs")).toContainText("Filter blocks");

  // The page opens on the quarter the results site reports, with the same figures.
  const value = (name: string) => page.getByTestId("filter-bar").locator(`[data-value="${name}"]`);
  await expect(value("Q3 2026")).toHaveAttribute("data-state", "selected");
  await expect(page.getByTestId("kpi-passengers")).toContainText("4.20M");
  await expect(page.getByTestId("kpi-revenue")).toContainText("€186.0M");
  await expect(page.getByTestId("kpi-on-time")).toContainText("93.4%");
  for (const chart of ["chart-quarter", "chart-route", "chart-channel"]) {
    await expect(page.getByTestId(chart).locator("svg").first()).toBeVisible();
  }
  await expect(page.getByTestId("chart-quarter").locator("[data-selection=selected]").first()).toBeAttached();

  // A selection in the filter bar reaches the figures and all three charts.
  await value("Stations").click();
  await expect(page.getByTestId("kpi-passengers")).toContainText("575k");
  await expect(value("Night trains")).toHaveAttribute("data-state", "excluded");
  await expect(value("Stockholm–Luleå")).toHaveAttribute("data-state", "excluded");
  await expect(value("Partners")).toHaveAttribute("data-state", "alternative");
  await expect(page.getByTestId("chart-channel").locator("[data-selection=selected]").first()).toBeAttached();
  await expect(page.getByTestId("chart-route").getByRole("button", { name: "Night trains, Stockholm–Luleå: 0" })).toBeAttached();
  await expect(page.getByTestId("rows-read")).toContainText("Reading 5 of 160 booking rows");

  // A selection made in a chart does the same. An excluded value releases what it conflicts with.
  await page.getByTestId("chart-route").getByRole("button", { name: /^Day trains, Hamburg–Berlin/ }).focus();
  await page.keyboard.press("Enter");
  await expect(value("Hamburg–Berlin")).toHaveAttribute("data-state", "selected");
  await expect(page.getByTestId("rows-read")).toContainText("Reading 1 of 160 booking rows");
  await value("Night trains").click();
  await expect(value("Night trains")).toHaveAttribute("data-state", "selected");
  await expect(value("Stations")).toHaveAttribute("data-state", "excluded");
  await expect(value("Hamburg–Berlin")).toHaveAttribute("data-state", "excluded");
  await expect(page.getByTestId("kpi-passengers")).toContainText("820k");

  await page.getByTestId("clear-selections").click();
  await expect(page.getByTestId("kpi-passengers")).toContainText("28.87M");

  // Same tokens, other brand.
  const pageScope = page.getByTestId("dashboard-page").last();
  await expect(pageScope).toHaveAttribute("data-theme", "northline-day");
  await page.getByTestId("dashboard-brand-night").click();
  await expect(page.getByTestId("dashboard-page")).toHaveCount(1);
  await expect(page.getByTestId("dashboard-page")).toHaveAttribute("data-theme", "northline-night");
  await expect(page.getByTestId("kpi-passengers")).toContainText("28.87M");
});

test("every screen of the mockup fits a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const screens: [string, string][] = [
    ["overview", "design-change"],
    ["sites/launch", "site-stage"],
    ["assets/chart.passengers", "used-in"],
    ["editor/launch", "block-tree"],
    ["review", "impact"],
    ["publish/launch", "release-check"],
    ["connect", "signin"],
    ["dashboard", "filter-bar"],
  ];
  const current = page.getByRole("navigation", { name: "Mockup screens" }).locator('[aria-current="page"]');
  for (const [route, landmark] of screens) {
    await page.goto(`${MOCKUP}#/${route}`);
    await expect(page.getByTestId(landmark)).toBeVisible();
    await expect(page.getByTestId("mockup-label")).toBeVisible();
    // The bar scrolls sideways here, and brings the screen you are on into view.
    await expect(current).toBeInViewport({ ratio: 1 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth), route).toBe(390);
    const label = await page.getByTestId("mockup-label").boundingBox();
    expect(label!.x + label!.width, `${route}: the label is cut off`).toBeLessThanOrEqual(390);
  }
});
