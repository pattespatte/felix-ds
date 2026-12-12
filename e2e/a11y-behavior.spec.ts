import { expect, test } from "@playwright/test";
import { views } from "../playground/src/navigation";
import { stubVersionBadge } from "./lib/badge";
import { applyThemeConfig, type ThemeConfig } from "./lib/theme";

// Regression checks for the accessibility improvement change set: the skip
// link is the first tab stop, focus lands on the view heading after a view
// change, and the document title names the view. All checks run within a
// single page load via hash navigation, so no visual baselines are touched.

const configs: ThemeConfig[] = [
    { theme: "felix", mode: "light" },
    { theme: "felix", mode: "dark" },
];

for (const config of configs) {
    test(`skip-link, heading focus and document title [${config.theme}/${config.mode}]`, async ({
        page,
    }) => {
        await applyThemeConfig(page, config);
        await stubVersionBadge(page);

        // The start view keeps the index.html title.
        await page.goto("/#/start");
        await page.waitForLoadState("networkidle");
        expect(await page.title()).toBe("felix-ds – playground");

        // The skip link must be the very first thing Tab reaches.
        await page.keyboard.press("Tab");
        const skipLink = page.locator("a.iskiplink").first();
        await expect(skipLink).toBeFocused();

        // Every other view takes focus on its h1 and names itself in the title.
        for (const view of views.slice(1)) {
            await page.evaluate((slug) => {
                window.location.hash = `#/${slug}`;
            }, view.slug);
            const heading = page.locator(".view > h1").first();
            await expect(heading).toBeFocused();
            await expect(heading).toHaveAttribute("tabindex", "-1");
            expect(await page.title()).toBe(`${view.title} – felix-ds – playground`);
        }
    });
}
