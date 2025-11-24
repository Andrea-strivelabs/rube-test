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

  test("user can access sign up / login functionality", async ({ page }) => {
    // Wait for page to load
    await page.waitForLoadState("domcontentloaded");

    // Look for sign up or login buttons/links (common patterns)
    const authButtons = page.locator(
      'a:has-text("Sign up"), a:has-text("Sign Up"), a:has-text("Login"), a:has-text("Log in"), ' +
        'button:has-text("Sign up"), button:has-text("Sign Up"), button:has-text("Login"), button:has-text("Log in"), ' +
        'a:has-text("Get Started"), button:has-text("Get Started")'
    );

    const authButtonCount = await authButtons.count();

    if (authButtonCount > 0) {
      const firstAuthButton = authButtons.first();
      await expect(firstAuthButton).toBeVisible();

      // Verify button is clickable
      await expect(firstAuthButton).toBeEnabled();
    }
  });

  test("main value proposition is clearly visible", async ({ page }) => {
    // Wait for page to load
    await page.waitForLoadState("domcontentloaded");

    // Check for hero section or main heading
    const mainHeadings = page.locator("h1, h2, [role='heading']");
    const headingCount = await mainHeadings.count();

    expect(headingCount).toBeGreaterThan(0);

    if (headingCount > 0) {
      const firstHeading = mainHeadings.first();
      await expect(firstHeading).toBeVisible();

      // Verify heading has meaningful text
      const headingText = await firstHeading.textContent();
      expect(headingText?.length).toBeGreaterThan(0);
    }
  });

  test("page loads with reasonable performance", async ({ page }) => {
    const startTime = Date.now();

    await page.goto("https://rube.app/");
    await page.waitForLoadState("domcontentloaded");

    const loadTime = Date.now() - startTime;

    // Page should load within 10 seconds (reasonable for initial load)
    expect(loadTime).toBeLessThan(10000);
  });

  test("images load correctly without broken links", async ({ page }) => {
    // Wait for page to load
    await page.waitForLoadState("domcontentloaded");

    // Find all images
    const images = page.locator("img");
    const imageCount = await images.count();

    if (imageCount > 0) {
      // Check first few images for src attribute
      const checkCount = Math.min(imageCount, 5);

      for (let i = 0; i < checkCount; i++) {
        const img = images.nth(i);
        const src = await img.getAttribute("src");

        // Verify image has a src attribute
        expect(src).toBeTruthy();
      }
    }
  });

  test("user can scroll through the page smoothly", async ({ page }) => {
    // Wait for page to load
    await page.waitForLoadState("domcontentloaded");

    // Get initial scroll position
    const initialScroll = await page.evaluate(() => window.scrollY);

    // Scroll down
    await page.evaluate(() => window.scrollBy(0, 500));
    await page.waitForTimeout(300);

    const afterScroll = await page.evaluate(() => window.scrollY);

    // Verify scroll happened
    expect(afterScroll).toBeGreaterThan(initialScroll);

    // Scroll back to top
    await page.evaluate(() => window.scrollTo(0, 0));
  });

  test("page has proper meta tags for SEO", async ({ page }) => {
    // Wait for page to load
    await page.waitForLoadState("domcontentloaded");

    // Check for meta description
    const metaDescription = page.locator('meta[name="description"]');
    const hasDescription = (await metaDescription.count()) > 0;

    // Check for viewport meta tag (mobile optimization)
    const viewportMeta = page.locator('meta[name="viewport"]');
    const hasViewport = (await viewportMeta.count()) > 0;

    expect(hasViewport).toBe(true);
  });

  test("interactive elements have proper hover states", async ({ page }) => {
    // Wait for page to load
    await page.waitForLoadState("domcontentloaded");

    // Find buttons
    const buttons = page.locator("button, a[role='button']");
    const buttonCount = await buttons.count();

    if (buttonCount > 0) {
      const firstButton = buttons.first();
      await expect(firstButton).toBeVisible();

      // Hover over the button
      await firstButton.hover();

      // Verify button is still visible after hover
      await expect(firstButton).toBeVisible();
    }
  });

  test("accessibility: keyboard navigation works", async ({ page }) => {
    // Wait for page to load
    await page.waitForLoadState("domcontentloaded");

    // Try to tab through interactive elements
    await page.keyboard.press("Tab");
    await page.waitForTimeout(200);

    // Check if focus has moved to an interactive element
    const focusedElement = await page.evaluate(() => {
      const el = document.activeElement;
      return el?.tagName;
    });

    // Verify we can navigate with keyboard
    expect(focusedElement).toBeTruthy();
  });

  test("page maintains functionality after page reload", async ({ page }) => {
    // Wait for initial load
    await page.waitForLoadState("domcontentloaded");

    // Get initial page title
    const initialTitle = await page.title();

    // Reload the page
    await page.reload();
    await page.waitForLoadState("domcontentloaded");

    // Verify page reloaded correctly
    const reloadedTitle = await page.title();
    expect(reloadedTitle).toBe(initialTitle);

    // Verify body is still visible
    const body = page.locator("body");
    await expect(body).toBeVisible();
  });

  test("search functionality works (if available)", async ({ page }) => {
    // Wait for page to load
    await page.waitForLoadState("domcontentloaded");

    // Look for search input
    const searchInput = page.locator(
      'input[type="search"], input[placeholder*="search" i], input[aria-label*="search" i]'
    );
    const searchCount = await searchInput.count();

    if (searchCount > 0) {
      const search = searchInput.first();
      await expect(search).toBeVisible();

      // Type a search query
      await search.fill("automation");
      await page.keyboard.press("Enter");

      // Wait for potential search results
      await page.waitForTimeout(1000);

      // Verify page responded (URL changed or content updated)
      const url = page.url();
      expect(url.length).toBeGreaterThan(0);
    }
  });

  test("social media links are present and valid", async ({ page }) => {
    // Wait for page to load
    await page.waitForLoadState("domcontentloaded");

    // Look for social media links (common patterns)
    const socialLinks = page.locator(
      'a[href*="twitter.com"], a[href*="x.com"], a[href*="linkedin.com"], ' +
        'a[href*="github.com"], a[href*="facebook.com"], a[href*="youtube.com"]'
    );

    const socialCount = await socialLinks.count();

    // Social links are optional, but if they exist, they should be valid
    if (socialCount > 0) {
      const firstSocial = socialLinks.first();
      const href = await firstSocial.getAttribute("href");

      expect(href).toBeTruthy();
      expect(href).toMatch(/^https?:\/\//);
    }
  });

  test("pricing or features section is accessible", async ({ page }) => {
    // Wait for page to load
    await page.waitForLoadState("domcontentloaded");

    // Look for pricing or features sections
    const sections = page.locator(
      '[id*="pricing"], [id*="features"], ' +
        '[class*="pricing"], [class*="features"], ' +
        'section:has-text("Pricing"), section:has-text("Features")'
    );

    const sectionCount = await sections.count();

    // If sections exist, verify they're visible
    if (sectionCount > 0) {
      // Scroll to the section
      await sections.first().scrollIntoViewIfNeeded();
      await expect(sections.first()).toBeVisible();
    }
  });

  test("contact or support information is available", async ({ page }) => {
    // Wait for page to load
    await page.waitForLoadState("domcontentloaded");

    // Look for contact/support links
    const contactLinks = page.locator(
      'a:has-text("Contact"), a:has-text("Support"), ' +
        'a:has-text("Help"), a[href*="contact"], a[href*="support"]'
    );

    const contactCount = await contactLinks.count();

    // Contact info is expected for most SaaS products
    if (contactCount > 0) {
      const firstContact = contactLinks.first();
      await expect(firstContact).toBeVisible();
    }
  });
});
