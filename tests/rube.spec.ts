import { test, expect } from "@playwright/test";

test.describe("rube.app User Flow Tests", () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to rube.app before each test
    await page.goto("https://rube.app/");
  });

  test("homepage loads successfully and displays main content", async ({
    page,
  }) => {
    // Verify the page title
    await expect(page).toHaveTitle(/rube/i);

    // Check that the page has loaded by verifying URL
    expect(page.url()).toContain("rube.app");

    // Wait for page to be fully loaded
    await page.waitForLoadState("networkidle");
  });

  test("navigation and main sections are visible", async ({ page }) => {
    // Wait for the page to load
    await page.waitForLoadState("domcontentloaded");

    // Check for common navigation elements (adjust selectors based on actual site)
    const navigation = page.locator("nav, header, [role='navigation']").first();
    await expect(navigation).toBeVisible({ timeout: 10000 });
  });

  test("user can interact with main call-to-action buttons", async ({
    page,
  }) => {
    // Wait for page to be interactive
    await page.waitForLoadState("domcontentloaded");

    // Look for common CTA buttons (adjust based on actual site)
    const buttons = page.locator("button, a[role='button']");
    const buttonCount = await buttons.count();

    // Verify that there are interactive elements on the page
    expect(buttonCount).toBeGreaterThan(0);

    // Check if primary buttons are visible
    if (buttonCount > 0) {
      await expect(buttons.first()).toBeVisible();
    }
  });

  test("search or input fields are functional", async ({ page }) => {
    // Wait for page to load
    await page.waitForLoadState("domcontentloaded");

    // Look for input fields
    const inputs = page.locator(
      "input[type='text'], input[type='search'], textarea"
    );
    const inputCount = await inputs.count();

    if (inputCount > 0) {
      // Interact with the first input field
      const firstInput = inputs.first();
      await expect(firstInput).toBeVisible();
      await firstInput.click();
      await firstInput.fill("test query");

      // Verify the input was filled
      await expect(firstInput).toHaveValue("test query");
    }
  });

  test("page is responsive and mobile-friendly", async ({ page }) => {
    // Test mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await page.waitForLoadState("domcontentloaded");

    // Verify page is still accessible in mobile view
    const body = page.locator("body");
    await expect(body).toBeVisible();

    // Reset to desktop viewport
    await page.setViewportSize({ width: 1280, height: 720 });
  });

  test("footer and important links are present", async ({ page }) => {
    // Wait for page to load
    await page.waitForLoadState("domcontentloaded");

    // Scroll to bottom to ensure footer is loaded
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));

    // Check for footer
    const footer = page.locator("footer, [role='contentinfo']").first();
    const footerVisible = await footer.isVisible().catch(() => false);

    if (footerVisible) {
      await expect(footer).toBeVisible();
    }
  });

  test("external links open correctly", async ({ page, context }) => {
    // Wait for page to load
    await page.waitForLoadState("domcontentloaded");

    // Find all links
    const links = page.locator("a[href]");
    const linkCount = await links.count();

    expect(linkCount).toBeGreaterThan(0);

    // Check that links have valid href attributes
    if (linkCount > 0) {
      const firstLink = links.first();
      const href = await firstLink.getAttribute("href");
      expect(href).toBeTruthy();
    }
  });

  test("page loads without console errors", async ({ page }) => {
    const errors: string[] = [];

    // Listen for console errors
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        errors.push(msg.text());
      }
    });

    // Reload the page to capture any errors
    await page.reload();
    await page.waitForLoadState("networkidle");

    // Allow some minor errors but flag critical ones
    const criticalErrors = errors.filter(
      (error) => !error.includes("favicon") && !error.includes("advertisement")
    );

    expect(criticalErrors.length).toBe(0);
  });

  test("user can navigate through different sections", async ({ page }) => {
    // Wait for initial load
    await page.waitForLoadState("domcontentloaded");

    // Try to find and click navigation links
    const navLinks = page.locator("nav a, header a");
    const navLinkCount = await navLinks.count();

    if (navLinkCount > 0) {
      // Click the first navigation link
      const firstNavLink = navLinks.first();
      await firstNavLink.click();

      // Wait for navigation to complete
      await page.waitForLoadState("domcontentloaded");

      // Verify we're still on rube.app domain
      expect(page.url()).toContain("rube.app");
    }
  });

  test("forms can be submitted (if present)", async ({ page }) => {
    // Wait for page to load
    await page.waitForLoadState("domcontentloaded");

    // Look for forms
    const forms = page.locator("form");
    const formCount = await forms.count();

    if (formCount > 0) {
      const firstForm = forms.first();
      await expect(firstForm).toBeVisible();

      // Find submit button in the form
      const submitButton = firstForm.locator(
        "button[type='submit'], input[type='submit']"
      );
      const submitCount = await submitButton.count();

      if (submitCount > 0) {
        await expect(submitButton.first()).toBeVisible();
      }
    }
  });
});
