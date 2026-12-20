<script setup lang="ts">
// Hand-drawn glyphs (the default icon library ships no sun/moon): one source
// per mode shared by the trigger and the menu options, so the drawings
// cannot drift between the two.
import type { ColorModePreference } from "../theme";

defineProps<{ mode: ColorModePreference }>();
</script>

<template>
    <svg
        v-if="mode === 'light'"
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
        v-else-if="mode === 'system'"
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
</template>
