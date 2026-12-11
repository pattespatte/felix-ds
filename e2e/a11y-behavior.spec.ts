import { test } from "@playwright/test";
import { injectAxe, checkA11y } from "axe-playwright";
import { views } from "../playground/src/navigation";
import { stubVersionBadge } from "./lib/badge";
import { applyThemeConfig, type ThemeConfig } from "./lib/theme";

// Regression checks for the accessibility improvement change set.
// All checks run within a single page load via hash navigation, so no new
// visual baselines are created. The existing axe gate (a11y.spec.ts) stays
// unchanged; this test verifies the DOM state of the changes we made.

const BASE = "http://localhost:5173/";

const configs: ThemeConfig[] = [
    { theme: "felix", mode: "light" },
    { theme: "felix", mode: "dark" },
];