import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
test("responsive and keyboard, no motion", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.locator(".skip")).toBeFocused();
  for (const width of [360, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: width < 700 ? 844 : 900 });
    await expect(page.locator("h1")).toBeVisible();
    expect(
      await page.evaluate(() => document.body.scrollWidth - innerWidth),
      String(width),
    ).toBeLessThanOrEqual(1);
  }
  await expect(page.locator(".art canvas")).toHaveCount(0);
  await page.getByLabel("All sections").click();
  await page.locator('.dropdown a[href="#experience"]').click();
  await expect(page).toHaveURL(/#experience/);
  await page.locator(".mode").click();
  await page.reload();
  await expect(page.locator(".mode")).toHaveText("Immersive View");
  await expect(page.locator("#experience")).toBeVisible();
  await expect(page.locator("#lab")).toHaveCount(0);
  expect(errors).toEqual([]);
});
test("resume download, headers and server validation", async ({
  page,
  request,
}) => {
  const response = await page.goto("/");
  expect(response?.headers()["content-security-policy"]).toContain(
    "base-uri 'self'",
  );
  const downloaded = page.waitForEvent("download");
  await page.locator(".hero").getByText("Download Resume").click();
  expect((await downloaded).suggestedFilename()).toContain(
    "Zeeshan_Alam_SOC_Analyst.pdf",
  );
  const file = await request.get("/resume/Zeeshan_Alam_SOC_Analyst.pdf");
  expect((await file.body()).subarray(0, 4).toString()).toBe("%PDF");
  for (const [data, status] of [
    [{}, 400],
    [{ message: "a".repeat(13000) }, 413],
    [
      {
        name: "Demo",
        company: "",
        email: "demo@example.org",
        subject: "Test only",
        website: "spam",
        message: "Testing contact validation",
      },
      400,
    ],
  ] as const) {
    expect((await request.post("/api/contact", { data })).status()).toBe(
      status,
    );
  }
  if (!process.env.RESEND_API_KEY) {
    await page.locator("[name=name]").fill("Demo");
    await page.locator("[name=email]").fill("demo@example.org");
    await page.locator("[name=subject]").fill("Portfolio");
    await page.locator("[name=message]").fill("Testing contact validation.");
    await page.getByText("Send message").click();
    await expect(page.getByText("Open email app")).toHaveAttribute(
      "href",
      /^mailto:/,
    );
  }
});
test("queue, filters, templates and scenario", async ({ page }) => {
  await page.goto("/#lab");
  await page.getByText("Pause simulation").click();
  await page.getByLabel("Time range").selectOption("6");
  await expect(page.locator(".scroll tbody tr")).toHaveCount(6);
  await page.getByLabel("Search incidents").fill("nonsense");
  await expect(page.getByText("No matching incidents.")).toBeVisible();
  await page.getByLabel("Search incidents").clear();
  await page.locator(".scroll tbody button").first().click();
  await expect(page.locator(".scroll")).toContainText("ATT&CK");
  await page
    .getByRole("button", { name: "Detection engineering", exact: true })
    .click();
  for (const lang of ["KQL", "SPL"]) {
    await page
      .locator("#lab")
      .getByRole("button", { name: lang, exact: true })
      .click();
    for (let i = 0; i < 7; i++) {
      await page.getByLabel("Detection example").selectOption(String(i));
      await page.getByText("Run simulation").click();
      await expect(page.locator("#lab [role=status]")).toContainText("ivy");
    }
  }
  await page.getByLabel("Query editor").fill("alert(1)");
  await page.getByText("Run simulation").click();
  await expect(page.getByText(/Unsupported edit/)).toBeVisible();
  await page.getByRole("button", { name: "Investigate", exact: true }).click();
  for (let i = 0; i < 5; i++) {
    await page.getByLabel("Scenario", { exact: true }).selectOption(String(i));
    for (let j = 0; j < 5; j++) await page.getByText("Continue →").click();
    await page
      .getByText(
        [
          "Expected activity",
          "Likely compromise",
          "Likely compromise",
          "Expected activity",
          "Inconclusive",
        ][i],
        { exact: true },
      )
      .click();
    await expect(page.getByText(/Supported by the evidence/)).toBeVisible();
    await page.getByText("Continue →").click();
    await expect(page.getByText("Investigation summary")).toBeVisible();
    await page.getByText("Reset scenario").click();
  }
});
test("terminal, skills, projects and repository filtering", async ({
  page,
}) => {
  await page.route("**/api/github", (r) =>
    r.fulfill({
      json: {
        repos: [
          {
            name: "mock-repo",
            language: "Test",
            updated_at: "2026-01-01",
            stargazers_count: 0,
            forks_count: 0,
          },
        ],
        events: [],
      },
    }),
  );
  await page.goto("/#terminal");
  const cmd = page.locator("#cmd");
  await cmd.fill("who");
  await cmd.press("Tab");
  await expect(cmd).toHaveValue("whoami");
  await cmd.press("Enter");
  await expect(page.locator(".output")).toContainText("Noventiq");
  await cmd.press("ArrowUp");
  await expect(cmd).toHaveValue("whoami");
  for (const s of [
    "help",
    "about",
    "experience",
    "skills",
    "projects",
    "certifications",
    "education",
    "achievements",
    "github",
    "linkedin",
    "contact",
    "resume",
    "theme",
    "clear",
    "bad-command",
  ]) {
    await cmd.fill(s);
    await cmd.press("Enter");
  }
  await expect(page.locator(".output")).toContainText("Unknown command");
  await page.locator("#github").scrollIntoViewIfNeeded();
  await page.getByLabel("Search repositories").fill("missing");
  await expect(page.getByText("No matching repositories.")).toBeVisible();
  await page.locator("#skills").scrollIntoViewIfNeeded();
  await page.locator("#project-2 a").click();
  await page.getByLabel("Search playbooks").fill("phishing");
  await expect(page.locator(".books details")).toHaveCount(1);
});
test("WebGL unavailable", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    Object.defineProperty(HTMLCanvasElement.prototype, "getContext", {
      value: function (type: string) {
        return type.includes("webgl") ? null : original.call(this, type);
      },
    });
  });
  await page.goto("/");
  await page.getByRole("button", { name: "3D SOC", exact: true }).click();
  await expect(page.locator(".art")).toHaveCSS(
    "background-image",
    /station.webp/,
  );
  await expect(page.locator(".hero .btn").first()).toBeVisible();
});
test("accessibility scan", async ({ page }) => {
  await page.goto("/");
  await page.getByText("Pause simulation").click();
  const axe = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  console.log(
    JSON.stringify(
      axe.violations.map((v) => [
        v.id,
        v.nodes.slice(0, 3).map((n) => n.target),
      ]),
    ),
  );
  expect(axe.violations).toEqual([]);
});

test("immersive scene controls, persistent motion, filters and detail links", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  await page.goto("/");
  await page.getByRole("button", { name: "3D SOC", exact: true }).click();
  await page.getByLabel("Rotate left").click();
  await page.getByLabel("Rotate right").click();
  await page.getByLabel("Reset camera").click();
  await page.getByLabel("Expand scene").click();
  await page.keyboard.press("Escape");
  await page.getByLabel("Pause animations").click();
  await page.reload();
  await expect(page.getByLabel("Enable animations")).toBeVisible();
  await page.getByLabel("Search skills").fill("Sysmon");
  await expect(page.locator("#skills .skillLine button")).toHaveText("Sysmon");
  for (let i = 0; i < 3; i++) {
    const project = page.locator("#project-" + i);
    await project.locator("button").first().click();
    await project.locator(".architecture button").last().click();
    await expect(project.locator(".evidence")).toBeVisible();
  }
  await page.locator("#resume").getByText("Preview PDF").click();
  await expect(page.locator("#resume iframe")).toHaveAttribute("src", /\.pdf/);
  await page.locator("#resume").getByText("Hide PDF").click();
  await page.locator("#cmd").fill("investigate");
  await page.locator("#cmd").press("Enter");
  await expect(page.getByLabel("Scenario", { exact: true })).toBeVisible();
  await page.locator("#cmd").fill("soc");
  await page.locator("#cmd").press("Enter");
  await expect(page.getByText("Pause simulation")).toBeVisible();
  expect(errors).toEqual([]);
});
test("portrait, search shortcuts and certification jump", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".photoFrame img")).toHaveJSProperty(
    "naturalWidth",
    1254,
  );
  await page.locator(".seal0").click();
  await expect(page.locator("#credential-0")).toHaveAttribute("open", "");
  await page.keyboard.press("Control+k");
  await page.getByLabel("Search portfolio content").fill("spl queries");
  await page.getByLabel("Search portfolio content").press("Enter");
  await expect(page.getByLabel("Query editor")).toBeVisible();
  await page
    .getByRole("button", { name: "Search portfolio", exact: true })
    .click();
  await page.keyboard.press("Escape");
  await expect(page.locator("dialog")).not.toBeVisible();
  await page.locator(".mode").click();
  await expect(page.locator(".photoFrame img")).toBeVisible();
});
