import { test, expect } from "@playwright/test";
import {
    applyThemeConfig,
    COLOR_MODE_STORAGE_KEY,
    THEME_STORAGE_KEY,
} from "./lib/theme";

// Functional companion to the visual matrix: proves that ?profile= and
// ?mode= override the stored choice while present in the address, without
// writing to localStorage, and that invalid values fall through to storage.
// No screenshots – the specs stay out of the baseline matrix.

test("URL-parametrar vinner över sparat val utan att skriva över det", async ({ page }) => {
    await applyThemeConfig(page, { theme: "fkui", mode: "light" });
    await page.goto("/?profile=felix&mode=dark#/start");
    await page.waitForLoadState("networkidle");

    await expect(page.locator("html")).toHaveClass(/theme-felix/);
    await expect(page.locator("html")).toHaveAttribute("data-color-mode", "dark");
    expect(await page.evaluate((key) => localStorage.getItem(key), THEME_STORAGE_KEY)).toBe("fkui");
    expect(await page.evaluate((key) => localStorage.getItem(key), COLOR_MODE_STORAGE_KEY)).toBe("light");
});

test("utan parametrar respekteras det sparade valet", async ({ page }) => {
    await applyThemeConfig(page, { theme: "felix", mode: "dark" });
    await page.goto("/#/start");
    await page.waitForLoadState("networkidle");

    await expect(page.locator("html")).toHaveClass(/theme-felix/);
    await expect(page.locator("html")).toHaveAttribute("data-color-mode", "dark");
});

test("sparad systemval följer emulerat operativsystemläge live", async ({ page }) => {
    await applyThemeConfig(page, { theme: "fkui", mode: "system" });
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/#/start");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("html")).toHaveAttribute("data-color-mode", "dark");

    await page.emulateMedia({ colorScheme: "light" });
    await expect(page.locator("html")).not.toHaveAttribute("data-color-mode");

    // The choice stays stored as "system", never resolved to light/dark.
    expect(await page.evaluate((key) => localStorage.getItem(key), COLOR_MODE_STORAGE_KEY)).toBe("system");
});

test("explicit läge ignorerar ändringar i operativsystemet", async ({ page }) => {
    await applyThemeConfig(page, { theme: "fkui", mode: "dark" });
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/#/start");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("html")).toHaveAttribute("data-color-mode", "dark");

    await page.emulateMedia({ colorScheme: "dark" });
    await page.emulateMedia({ colorScheme: "light" });
    await expect(page.locator("html")).toHaveAttribute("data-color-mode", "dark");
});

test("?mode=system vinner över sparat mörkt läge utan att skriva över det", async ({ page }) => {
    await applyThemeConfig(page, { theme: "fkui", mode: "dark" });
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/?mode=system#/start");
    await page.waitForLoadState("networkidle");
    await expect(page.locator("html")).not.toHaveAttribute("data-color-mode");
    expect(await page.evaluate((key) => localStorage.getItem(key), COLOR_MODE_STORAGE_KEY)).toBe("dark");

    // While the parameter is present, OS changes still drive the page.
    await page.emulateMedia({ colorScheme: "dark" });
    await expect(page.locator("html")).toHaveAttribute("data-color-mode", "dark");
});

test("färglägesväljaren sparar valt läge inklusive system", async ({ page }) => {
    await applyThemeConfig(page, { theme: "fkui", mode: "light" });
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto("/#/start");
    await page.waitForLoadState("networkidle");

    const trigger = page.locator(".color-mode-toggle__button");
    const menu = page.locator("#playground-color-mode-menu");

    // The trigger is a single round button (square box, circular radius) –
    // the three choices live in the menu it opens, not in header segments.
    const box = await trigger.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.width).toBeCloseTo(box!.height, 0);
    await expect(menu).toBeHidden();

    await trigger.click();
    await expect(menu).toBeVisible();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(page.getByRole("menuitemradio", { name: "Ljust läge" })).toHaveAttribute(
        "aria-checked",
        "true",
    );
    await expect(page.getByRole("menuitemradio", { name: "Mörkt läge" })).toHaveAttribute(
        "aria-checked",
        "false",
    );

    await page.getByRole("menuitemradio", { name: "Mörkt läge" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-color-mode", "dark");
    await expect(menu).toBeHidden();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(await page.evaluate((key) => localStorage.getItem(key), COLOR_MODE_STORAGE_KEY)).toBe("dark");

    await trigger.click();
    await page.getByRole("menuitemradio", { name: "Systemets läge" }).click();
    await expect(page.locator("html")).toHaveAttribute("data-color-mode", "dark");
    expect(await page.evaluate((key) => localStorage.getItem(key), COLOR_MODE_STORAGE_KEY)).toBe("system");

    // Back in system mode (emulated dark), OS changes drive the page again.
    await page.emulateMedia({ colorScheme: "light" });
    await expect(page.locator("html")).not.toHaveAttribute("data-color-mode");

    // Escape closes the menu and returns focus to the trigger.
    await trigger.click();
    await expect(menu).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await expect(trigger).toBeFocused();
});

test("ogiltiga parametervärden ignoreras", async ({ page }) => {
    await applyThemeConfig(page, { theme: "fkui", mode: "light" });
    await page.goto("/?profile=banana&mode=banana#/start");
    await page.waitForLoadState("networkidle");

    await expect(page.locator("html")).not.toHaveClass(/theme-felix/);
    await expect(page.locator("html")).not.toHaveAttribute("data-color-mode");
});
