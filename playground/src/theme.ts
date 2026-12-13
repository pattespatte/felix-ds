import { ref } from "vue";

export const THEME_STORAGE_KEY = "felix-playground-theme";
export const COLOR_MODE_STORAGE_KEY = "felix-playground-color-mode";

export type ThemeName = "fkui" | "felix";
export type ColorMode = "light" | "dark";
export type ColorModePreference = ColorMode | "system";

function storedTheme(): ThemeName {
    return localStorage.getItem(THEME_STORAGE_KEY) === "felix" ? "felix" : "fkui";
}

// Initialized from storage, not the DOM class: this module evaluates before
// restoreTheme() runs, so the html element does not carry the class yet.
export const currentTheme = ref<ThemeName>(storedTheme());

function setTheme(theme: ThemeName): void {
    currentTheme.value = theme;
    document.documentElement.classList.toggle("theme-felix", theme === "felix");
}

export function applyTheme(theme: ThemeName): void {
    setTheme(theme);
    localStorage.setItem(THEME_STORAGE_KEY, theme);
}

/** Reads ?profile=felix|fkui – null when missing or invalid. */
function urlTheme(): ThemeName | null {
    const value = new URLSearchParams(window.location.search).get("profile");
    return value === "felix" || value === "fkui" ? value : null;
}

/**
 * Restores the persisted choice before the app mounts to avoid a flash. A
 * ?profile= parameter wins over the stored choice while it is present in the
 * address, but is not persisted – removing it returns to the stored choice.
 */
export function restoreTheme(): void {
    setTheme(urlTheme() ?? storedTheme());
}

// The color-mode preference (light, dark or system) is kept apart from the
// resolved mode that drives the DOM: "system" resolves through the media
// query and keeps following it live, while an explicit light/dark choice
// overrides the system until changed. With no stored choice the preference
// defaults to "system". The dark scope is attribute-based so it composes
// with the theme-felix class (profile × mode are orthogonal axes).
const prefersDark = window.matchMedia("(prefers-color-scheme: dark)");

function storedMode(): ColorModePreference | null {
    const stored = localStorage.getItem(COLOR_MODE_STORAGE_KEY);
    return stored === "dark" || stored === "light" || stored === "system"
        ? stored
        : null;
}

/** Reads ?mode=light|dark|system – null when missing or invalid. */
function urlColorMode(): ColorModePreference | null {
    const value = new URLSearchParams(window.location.search).get("mode");
    return value === "dark" || value === "light" || value === "system"
        ? value
        : null;
}

function systemMode(): ColorMode {
    return prefersDark.matches ? "dark" : "light";
}

function resolveMode(preference: ColorModePreference): ColorMode {
    return preference === "system" ? systemMode() : preference;
}

function setColorMode(mode: ColorMode): void {
    currentColorMode.value = mode;
    if (mode === "dark") {
        document.documentElement.setAttribute("data-color-mode", "dark");
    } else {
        document.documentElement.removeAttribute("data-color-mode");
    }
}

export const currentColorMode = ref<ColorMode>(
    resolveMode(storedMode() ?? "system"),
);
export const currentColorModePreference = ref<ColorModePreference>(
    storedMode() ?? "system",
);

export function applyColorMode(preference: ColorModePreference): void {
    currentColorModePreference.value = preference;
    setColorMode(resolveMode(preference));
    localStorage.setItem(COLOR_MODE_STORAGE_KEY, preference);
}

/**
 * Restores the stored choice (or the system preference) before mount. A
 * ?mode= parameter wins while it is present in the address, but is not
 * persisted – the same precedence as ?profile=.
 */
export function restoreColorMode(): void {
    const preference = urlColorMode() ?? storedMode() ?? "system";
    currentColorModePreference.value = preference;
    setColorMode(resolveMode(preference));
}

prefersDark.addEventListener("change", (event) => {
    // Only follow the system while the effective preference is "system":
    // no explicit choice yet, "system" stored, or carried by ?mode=system.
    if ((urlColorMode() ?? storedMode() ?? "system") === "system") {
        setColorMode(event.matches ? "dark" : "light");
    }
});
