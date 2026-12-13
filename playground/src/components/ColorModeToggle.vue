<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref } from "vue";
import {
    applyColorMode,
    currentColorModePreference,
    type ColorModePreference,
} from "../theme";

// Single instance in the shell – a static id is the trigger's aria-controls.
const MENU_ID = "playground-color-mode-menu";

const options: { value: ColorModePreference; label: string }[] = [
    { value: "light", label: "Ljust läge" },
    { value: "system", label: "Systemets läge" },
    { value: "dark", label: "Mörkt läge" },
];

const root = ref<HTMLElement | null>(null);
const trigger = ref<HTMLButtonElement | null>(null);
const menu = ref<HTMLElement | null>(null);
const isOpen = ref(false);

// The menu is teleported to the layout header root for the same reason as
// the search dropdown: FKUI's .page-header clips absolutely-positioned
// children (overflow: hidden), while the sticky header root (z-index 9995)
// neither clips nor stacks below anything relevant. Coordinates are
// header-relative, like SearchBox's.
const teleportTarget = ref<string | Element>("body");
const menuStyle = ref({ left: "0px", top: "0px" });

const currentLabel = computed(
    () =>
        options.find((option) => option.value === currentColorModePreference.value)
            ?.label ?? "",
);
const triggerLabel = computed(() => `Färglägesväljare: ${currentLabel.value}`);

function positionMenu(): void {
    const header = document.querySelector(".layout-application-template__header");
    if (!header || !trigger.value || !menu.value) {
        return;
    }
    const headerRect = header.getBoundingClientRect();
    const triggerRect = trigger.value.getBoundingClientRect();
    menuStyle.value = {
        left: `${Math.max(
            8,
            Math.round(triggerRect.right - headerRect.left - menu.value.offsetWidth),
        )}px`,
        top: `${Math.round(triggerRect.bottom - headerRect.top + 4)}px`,
    };
}

function menuItems(): HTMLElement[] {
    return [...(menu.value?.querySelectorAll<HTMLElement>('[role="menuitemradio"]') ?? [])];
}

async function openMenu(): Promise<void> {
    isOpen.value = true;
    await nextTick(positionMenu);
    const items = menuItems();
    const checked = items.find(
        (item) => item.getAttribute("aria-checked") === "true",
    );
    (checked ?? items[0])?.focus();
}

function closeMenu(refocusTrigger = false): void {
    isOpen.value = false;
    if (refocusTrigger) {
        trigger.value?.focus();
    }
}

function toggleMenu(): void {
    if (isOpen.value) {
        isOpen.value = false;
    } else {
        void openMenu();
    }
}

function selectMode(mode: ColorModePreference): void {
    applyColorMode(mode);
    closeMenu(true);
}

// Menu keyboard pattern: arrows move between items (wrapping), Home/End
// jump to the ends, Escape closes and refocuses the trigger. Tab just
// closes and lets the focus move on (the document focusin listener below).
function onMenuKeydown(event: KeyboardEvent): void {
    const items = menuItems();
    const index = items.indexOf(document.activeElement as HTMLElement);
    switch (event.key) {
        case "Escape":
            event.preventDefault();
            closeMenu(true);
            break;
        case "Tab":
            isOpen.value = false;
            break;
        case "ArrowDown":
            event.preventDefault();
            items[(index + 1) % items.length]?.focus();
            break;
        case "ArrowUp":
            event.preventDefault();
            items[(index - 1 + items.length) % items.length]?.focus();
            break;
        case "Home":
            event.preventDefault();
            items[0]?.focus();
            break;
        case "End":
            event.preventDefault();
            items[items.length - 1]?.focus();
            break;
    }
}

// Close on outside clicks and when focus leaves the trigger/menu pair. The
// teleported menu lives outside this component's subtree, so clicks and
// focus inside it must count as "inside" too (same pattern as SearchBox).
// mouseDown rather than click, so opening the menu is never undone by the
// same press that triggered it.
function isInside(event: Event): boolean {
    const target = event.target;
    return (
        target instanceof Element &&
        (root.value?.contains(target) === true ||
            target.closest(".color-mode-toggle__menu") !== null)
    );
}

function handleClickOutside(event: MouseEvent): void {
    if (isOpen.value && !isInside(event)) {
        isOpen.value = false;
    }
}

function handleFocusIn(event: FocusEvent): void {
    if (isOpen.value && !isInside(event)) {
        isOpen.value = false;
    }
}

// The header band shrinks/grows while scrolling (main.scss), which moves
// the trigger under an open menu – re-measure on scroll frames, and again
// when the padding transition lands (SearchBox's pattern).
let scrollRafId = 0;

function schedulePosition(): void {
    if (!isOpen.value) {
        return;
    }
    cancelAnimationFrame(scrollRafId);
    scrollRafId = requestAnimationFrame(positionMenu);
}

function onHeaderTransitionEnd(event: TransitionEvent): void {
    if (
        event.target instanceof Element &&
        event.target.classList.contains("page-header") &&
        event.propertyName.startsWith("padding")
    ) {
        schedulePosition();
    }
}

onMounted(() => {
    const header = document.querySelector(".layout-application-template__header");
    if (header) {
        teleportTarget.value = header;
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("focusin", handleFocusIn);
    window.addEventListener("resize", schedulePosition);
    window.addEventListener("scroll", schedulePosition, { passive: true });
    document.addEventListener("transitionend", onHeaderTransitionEnd);
});
onUnmounted(() => {
    document.removeEventListener("mousedown", handleClickOutside);
    document.removeEventListener("focusin", handleFocusIn);
    window.removeEventListener("resize", schedulePosition);
    window.removeEventListener("scroll", schedulePosition);
    document.removeEventListener("transitionend", onHeaderTransitionEnd);
    cancelAnimationFrame(scrollRafId);
});
</script>

<template>
    <!-- Hand-drawn glyphs: the default icon library ships no sun/moon.
         The trigger is one round button showing the current choice's glyph;
         the menu carries all three (light, system, dark). -->
    <div ref="root" class="color-mode-toggle">
        <button
            ref="trigger"
            type="button"
            class="color-mode-toggle__button"
            :aria-label="triggerLabel"
            :title="triggerLabel"
            aria-haspopup="menu"
            :aria-expanded="isOpen"
            :aria-controls="MENU_ID"
            @click="toggleMenu"
        >
            <svg
                v-if="currentColorModePreference === 'light'"
                class="color-mode-toggle__icon"
                viewBox="0 0 24 24"
                aria-hidden="true"
                focusable="false"
            >
                <circle cx="12" cy="12" r="4" fill="currentColor" />
                <g stroke="currentColor" stroke-width="2" stroke-linecap="round">
                    <line x1="12" y1="2.5" x2="12" y2="5" />
                    <line x1="12" y1="19" x2="12" y2="21.5" />
                    <line x1="2.5" y1="12" x2="5" y2="12" />
                    <line x1="19" y1="12" x2="21.5" y2="12" />
                    <line x1="5.3" y1="5.3" x2="7" y2="7" />
                    <line x1="17" y1="17" x2="18.7" y2="18.7" />
                    <line x1="5.3" y1="18.7" x2="7" y2="17" />
                    <line x1="17" y1="7" x2="18.7" y2="5.3" />
                </g>
            </svg>
            <svg
                v-else-if="currentColorModePreference === 'system'"
                class="color-mode-toggle__icon"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
                focusable="false"
            >
                <path d="m12 19a7 7 0 1 0 0-14 7 7 0 0 0 0 14z" />
                <path
                    d="m15.899 12.899a4 4 0 0 1 -4.797-4.797 4.002 4.002 0 0 0 .898 7.898c1.9 0 3.49-1.325 3.899-3.101z"
                />
                <path d="m12 5v-2m0 18v-2" />
                <path
                    d="m5 12h-3zm17 0h-3zm-5.05-4.95 2.12-2.12zm-12.021 12.021 2.121-2.121-2.12 2.12zm12.021-2.121 2.121 2.121zm-12.021-12.021 2.121 2.121-2.12-2.12z"
                />
            </svg>
            <svg
                v-else
                class="color-mode-toggle__icon"
                viewBox="0 0 24 24"
                aria-hidden="true"
                focusable="false"
            >
                <path
                    d="M20.6 14.4A8.9 8.9 0 1 1 9.6 3.4a7.2 7.2 0 0 0 11 11z"
                    fill="currentColor"
                />
            </svg>
        </button>

        <teleport :to="teleportTarget">
            <div
                v-if="isOpen"
                :id="MENU_ID"
                ref="menu"
                class="color-mode-toggle__menu"
                role="menu"
                aria-label="Färglägesväljare"
                :style="menuStyle"
                @keydown="onMenuKeydown"
            >
                <button
                    v-for="option in options"
                    :key="option.value"
                    type="button"
                    role="menuitemradio"
                    :aria-checked="currentColorModePreference === option.value"
                    class="color-mode-toggle__option"
                    @click="selectMode(option.value)"
                >
                    <span class="color-mode-toggle__selector" aria-hidden="true" />
                    <svg
                        v-if="option.value === 'light'"
                        class="color-mode-toggle__icon"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                        focusable="false"
                    >
                        <circle cx="12" cy="12" r="4" fill="currentColor" />
                        <g stroke="currentColor" stroke-width="2" stroke-linecap="round">
                            <line x1="12" y1="2.5" x2="12" y2="5" />
                            <line x1="12" y1="19" x2="12" y2="21.5" />
                            <line x1="2.5" y1="12" x2="5" y2="12" />
                            <line x1="19" y1="12" x2="21.5" y2="12" />
                            <line x1="5.3" y1="5.3" x2="7" y2="7" />
                            <line x1="17" y1="17" x2="18.7" y2="18.7" />
                            <line x1="5.3" y1="18.7" x2="7" y2="17" />
                            <line x1="17" y1="7" x2="18.7" y2="5.3" />
                        </g>
                    </svg>
                    <svg
                        v-else-if="option.value === 'system'"
                        class="color-mode-toggle__icon"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        aria-hidden="true"
                        focusable="false"
                    >
                        <path d="m12 19a7 7 0 1 0 0-14 7 7 0 0 0 0 14z" />
                        <path
                            d="m15.899 12.899a4 4 0 0 1 -4.797-4.797 4.002 4.002 0 0 0 .898 7.898c1.9 0 3.49-1.325 3.899-3.101z"
                        />
                        <path d="m12 5v-2m0 18v-2" />
                        <path
                            d="m5 12h-3zm17 0h-3zm-5.05-4.95 2.12-2.12zm-12.021 12.021 2.121-2.121-2.12 2.12zm12.021-2.121 2.121 2.121zm-12.021-12.021 2.121 2.121-2.12-2.12z"
                        />
                    </svg>
                    <svg
                        v-else
                        class="color-mode-toggle__icon"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                        focusable="false"
                    >
                        <path
                            d="M20.6 14.4A8.9 8.9 0 1 1 9.6 3.4a7.2 7.2 0 0 0 11 11z"
                            fill="currentColor"
                        />
                    </svg>
                    <span>{{ option.label }}</span>
                </button>
            </div>
        </teleport>
    </div>
</template>

<style scoped lang="scss">
.color-mode-toggle {
    display: inline-flex;
    flex: none;
}

// One round button, square by construction (width and height follow the
// same header variable): the menu carries the three choices, so the header
// only ever pays for a single control – the scrolled compact row and
// narrow phones keep the old one-button footprint.
.color-mode-toggle__button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
    // The variable is set on the header root (main.scss) and shrinks with
    // the scrolled header band.
    width: var(--header-control-height, 2.5rem);
    height: var(--header-control-height, 2.5rem);
    padding: 0;
    border: 1px solid var(--fkds-color-header-text-primary, currentColor);
    border-radius: 50%;
    background: transparent;
    color: var(--fkds-color-header-text-primary, inherit);
    cursor: pointer;
}

// Dark translucent overlay instead of a theme token: the header text token
// stays readable on it in all four theme × color-mode combinations
// (>= 4.5:1), while navigation-background-hover pairs below AA with
// text-primary in grundtema dark (~1.7:1).
.color-mode-toggle__button:hover,
.color-mode-toggle__button[aria-expanded="true"] {
    background: rgba(0, 0, 0, 0.2);
}

.color-mode-toggle__button:focus-visible {
    // Transparent, like upstream's focus pattern: forced-colors modes drop
    // the box-shadow ring and paint this outline in a system colour instead.
    outline: 3px solid transparent;
    box-shadow: var(--f-focus-box-shadow);
}

// The menu floats on the page below the header band (teleported to the
// header root, like the search dropdown), so it reads as a white card on
// the canvas rather than a slice of the header band.
.color-mode-toggle__menu {
    position: absolute;
    z-index: 60;
    min-width: 11rem;
    padding: 0.25rem;
    border: 1px solid var(--fkds-color-border-primary, #c4c6cd);
    border-radius: 0.5rem;
    background-color: var(--fkds-color-background-primary, #ffffff);
    box-shadow: 0 2px 8px rgb(0 0 0 / 20%);
    text-align: left;
}

.color-mode-toggle__option {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    width: 100%;
    padding: 0.5rem 0.75rem;
    border: 0;
    border-radius: 0.25rem;
    background: transparent;
    color: var(--fkds-color-text-primary, #1b1e23);
    font: inherit;
    text-align: left;
    cursor: pointer;
}

.color-mode-toggle__option:hover {
    background-color: var(--fkds-color-background-secondary, #f5f7fa);
}

.color-mode-toggle__option:focus-visible {
    outline: 3px solid transparent;
    box-shadow: var(--f-focus-box-shadow);
}

// Circular radio-style selector: an empty ring, filled with a centre dot
// when checked. Colour alone never carries the state – the dot (and the
// menuitemradio aria-checked) do, also in forced-colors modes.
.color-mode-toggle__selector {
    position: relative;
    flex: none;
    width: 1rem;
    height: 1rem;
    border: 2px solid currentColor;
    border-radius: 50%;
}

.color-mode-toggle__option[aria-checked="true"] .color-mode-toggle__selector::after {
    content: "";
    position: absolute;
    inset: 2px;
    border-radius: 50%;
    background: currentColor;
}

.color-mode-toggle__icon {
    width: 1.25rem;
    height: 1.25rem;
    flex: none;
}
</style>
