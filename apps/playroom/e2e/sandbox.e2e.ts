import { type Page, expect, test } from "@playwright/test";

/* Simple Button component without any props */
const example = "N4Igxg9gJgpiBcIA8AhArgFwxAdgPgB0cACY9LXIpAenO3xAF8g";

function renderedExample(page: Page) {
  return page
    .frameLocator("iframe")
    .first()
    .frameLocator('iframe[title="Example"]')
    .locator("#sandbox-wrapper");
}

test.describe("Aksel sandbox", () => {
  test("the editor renders shared code and updates the example after an edit", async ({
    page,
  }) => {
    await page.goto(`/?code=${example}`);
    const wrapper = renderedExample(page);
    await expect(
      wrapper.getByRole("button", { name: "Button", exact: true }),
    ).toBeVisible();

    const labelLine = page.locator(".CodeMirror-line");
    await labelLine.filter({ hasText: /^\s*Button\s*$/ }).click();
    await page.keyboard.press("End");
    await page.keyboard.insertText(" updated");
    await expect(
      labelLine.filter({ hasText: /^\s*Button updated\s*$/ }),
    ).toBeVisible();
    await expect(
      wrapper.getByRole("button", { name: "Button updated", exact: true }),
    ).toBeVisible();
  });

  test("a shared preview renders in the host's sandboxed iframe", async ({
    page,
  }) => {
    await page.goto(`/preview/?code=${example}`);
    const host = page.frameLocator("iframe");
    await expect(host.getByTitle("Example")).toHaveAttribute(
      "sandbox",
      "allow-scripts",
    );
    const wrapper = renderedExample(page);
    await expect(
      wrapper.getByRole("button", { name: "Button", exact: true }),
    ).toBeVisible();
    expect(await wrapper.evaluate(() => window.origin)).toBe("null");
    await page.getByRole("button", { name: "Dismiss" }).click();
  });

  test("direct frame links do not run the example", async ({ page }) => {
    await page.goto("/frame.html?code=42");
    await expect(
      page.getByText(
        "Open the example in the Aksel Sandbox editor or preview.",
      ),
    ).toBeVisible();
    await expect(page.locator("#sandbox-wrapper")).toHaveCount(0);
    expect(await page.evaluate(() => window.origin)).toBe("null");

    await page.goto("/frame-host.html#?code=42");
    expect(page.frames().map((frame) => frame.url())).toEqual([
      page.url(),
      "about:blank",
    ]);
  });

  test("the renderer refuses to run examples if its CSP is missing", async ({
    page,
  }) => {
    await page.route("**/frame.html?*", async (route) => {
      const response = await route.fetch();
      const headers = response.headers();
      delete headers["content-security-policy"];
      await route.fulfill({ response, headers });
    });
    await page.goto("/frame.html?code=42");
    await expect(
      page.getByText("Cannot render this example outside an isolated sandbox."),
    ).toBeVisible();
    await expect(page.locator("#sandbox-wrapper")).toHaveCount(0);
  });
});
