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

test.describe("Check website sandbox", () => {
  test("the editor renders shared code and updates the isolated example", async ({
    page,
  }) => {
    await page.goto(`/sandbox/index.html?code=${example}`);
    const wrapper = renderedExample(page);
    await expect(wrapper.getByRole("button")).toBeVisible();
    expect(await wrapper.evaluate(() => window.origin)).toBe("null");

    await page.locator(".CodeMirror-code").first().click();
    await page.keyboard.press("ControlOrMeta+a");
    await page.keyboard.insertText("<Button>Updated example</Button>");
    await expect(
      wrapper.getByRole("button", { name: "Updated example" }),
    ).toBeVisible();
  });

  test("a shared preview renders in the host's sandboxed iframe", async ({
    page,
  }) => {
    await page.goto(`/sandbox/preview/index.html?code=${example}`);
    const host = page.frameLocator("iframe");
    await expect(host.getByTitle("Example")).toHaveAttribute(
      "sandbox",
      "allow-scripts",
    );
    const wrapper = renderedExample(page);
    await expect(wrapper.getByRole("button")).toBeVisible();
    expect(await wrapper.evaluate(() => window.origin)).toBe("null");
  });

  test("a direct visit to the renderer is also isolated", async ({ page }) => {
    await page.goto("/sandbox/frame.html?code=42");
    await expect(page.locator("#sandbox-wrapper")).toHaveText("42");
    expect(await page.evaluate(() => window.origin)).toBe("null");
  });

  test("the renderer refuses to run examples if its CSP is missing", async ({
    page,
  }) => {
    await page.route("**/sandbox/frame.html?*", async (route) => {
      const response = await route.fetch();
      const headers = response.headers();
      delete headers["content-security-policy"];
      await route.fulfill({ response, headers });
    });
    await page.goto("/sandbox/frame.html?code=42");
    await expect(
      page.getByText("Cannot render this example outside an isolated sandbox."),
    ).toBeVisible();
    await expect(page.locator("#sandbox-wrapper")).toHaveCount(0);
  });
});
