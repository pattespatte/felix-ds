<script setup lang="ts">
import { applyTheme, currentTheme, type ThemeName } from "../theme";

// Both options render from one list so the markup (input + check glyph +
// full/short label pair) cannot drift between the themes (WCAG 2.5.3: the
// short label stays contained in the full one).
const options: { value: ThemeName; labelFull: string; labelShort: string }[] = [
    { value: "fkui", labelFull: "FKUI grundtema", labelShort: "FKUI" },
    { value: "felix", labelFull: "felix-tema", labelShort: "felix" },
];
</script>

<template>
    <div class="theme-toggle" role="radiogroup" aria-label="Temaväljare">
        <label
            v-for="option in options"
            :key="option.value"
            class="theme-toggle__option"
        >
            <input
                class="theme-toggle__input"
                type="radio"
                name="theme"
                :value="option.value"
                :checked="currentTheme === option.value"
                @change="applyTheme(option.value)"
            />
            <span class="theme-toggle__label">
                <span class="theme-toggle__check" aria-hidden="true">
                    <svg viewBox="0 0 16 16" fill="none">
                        <path
                            d="M3.5 8.5 6.5 11.5 12.5 4.5"
                            stroke="currentColor"
                            stroke-width="2.5"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                        />
                    </svg>
                </span>
                <span class="theme-toggle__label--full">{{ option.labelFull }}</span>
                <span class="theme-toggle__label--short">{{ option.labelShort }}</span>
            </span>
        </label>
    </div>
</template>

<style scoped lang="scss">
.theme-toggle {
    display: inline-flex;
    gap: 2px;
    padding: 2px;
    border: 1px solid var(--fkds-color-header-text-primary, currentColor);
    border-radius: 999px;
}

.theme-toggle__option {
    position: relative;
    display: inline-flex;
    cursor: pointer;
    // Follows the header text colour, so the segment boundary keeps >= 3:1
    // against the header background in every theme × color-mode combination
    // (WCAG 2.2, 1.4.11) – including the checked segment, whose fill token
    // alone sits at ~1:1 on the grundtema header.
    border: 1px solid var(--fkds-color-header-text-primary, currentColor);
    border-radius: 999px;
}

// Native radio inputs, visually reduced to an invisible cover of their
// segment: real radio semantics and arrow-key navigation for free, while the
// styled label next to them carries the visual state.
.theme-toggle__input {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    margin: 0;
    appearance: none;
    opacity: 0;
    cursor: pointer;
}

.theme-toggle__label {
    display: inline-flex;
    align-items: center;
    // The variables are set on the header root (main.scss) and shrink with
    // the scrolled header band; the block padding has to shrink with the
    // height, or the 24px text line keeps the label taller than the height
    // variable asks for.
    min-height: var(--header-control-height, 2.5rem);
    padding: var(--header-control-pad-block, 0.25rem) 1rem;
    border-radius: 999px;
    color: var(--fkds-color-header-text-primary, inherit);
    white-space: nowrap;
}

// Checkbox-style marker: a filled segment alone does not say "selected" –
// least of all in forced-colors modes, where fills flatten. Both segments
// carry the box (empty here, check when selected) so the two options keep the
// same width, and the glyph follows currentColor: inverted text on the
// checked fill, header text on the unchecked one, system colours under a
// forced palette.
.theme-toggle__check {
    flex: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 1rem;
    height: 1rem;
    margin-right: 0.5rem;
    border: 2px solid currentColor;
    border-radius: 0.25rem;
}

.theme-toggle__check svg {
    width: 0.625rem;
    height: 0.625rem;
    opacity: 0;
}

.theme-toggle__input:checked + .theme-toggle__label .theme-toggle__check svg {
    opacity: 1;
}

// On portrait phones even the controls' own header row is too narrow for the
// full names (the row needs ~330px plus the header's own padding). Below
// 416px the distinctive parts of the names stand in; both variants contain
// the other, so the visible label keeps matching the accessible name
// (WCAG 2.5.3) whichever one is displayed.
.theme-toggle__label--short {
    display: none;
}

@media (max-width: 25.99em) {
    .theme-toggle__label--full {
        display: none;
    }

    .theme-toggle__label--short {
        display: inline;
    }
}

// Dark translucent overlay instead of a theme token: the header text token
// stays readable on it in all four theme × color-mode combinations
// (>= 4.5:1), while navigation-background-hover pairs below AA with
// text-primary in grundtema dark (~1.7:1).
.theme-toggle__option:hover .theme-toggle__input:not(:checked) + .theme-toggle__label {
    background: rgba(0, 0, 0, 0.2);
}

// The checked segment steps one token up (the hover variant): under felix
// the header band itself now uses the default action colour, so a default
// fill would blend into it; on the grundtema's green band the hover variant
// reads the same way the default did. Text and the segment border follow the
// inverted/header text tokens, so the state keeps its contrast in both
// themes (WCAG 2.2, 1.4.3/1.4.11).
.theme-toggle__input:checked + .theme-toggle__label {
    background: var(--fkds-color-action-background-primary-hover, #334075);
    color: var(--fkds-color-action-text-inverted-default, #ffffff);
}

// Grundtema: the checked segment stays in the header band's own colour
// family. The band is green-700 in both colour modes and the unchecked
// neighbour shows it through, so the fill steps one palette step darker
// (green-800) instead of switching to the blue action colour – "selected"
// reads as a deeper shade of the band, whichever theme owns it. The
// grundtema's inverted-text token is near-black in dark mode (tuned for the
// light blue fill) and would fail contrast on the dark green, so text and
// the check glyph follow the header text token (white, >= 4.5:1 on
// green-800); the segment border already uses the same token.
.theme-toggle__input[value="fkui"]:checked + .theme-toggle__label {
    background: var(--fkds-palette-color-green-800, #14432a);
    color: var(--fkds-color-header-text-primary, #ffffff);
}

.theme-toggle__input:focus-visible + .theme-toggle__label {
    box-shadow: var(--f-focus-box-shadow);
    // Transparent, like upstream's focus pattern: forced-colors modes drop
    // the box-shadow ring and paint this outline in a system colour instead.
    outline: 3px solid transparent;
}

// Forced-colors modes flatten the checked fill and the inverted text to the
// page colours, so neither theme would read as the selected one. The checked
// segment keeps the system highlight pair, and the checkbox marker is the
// selection cue that does not depend on colour: an empty box versus a check
// in the system text colour.
@media (forced-colors: active) {
    // The value-keyed variant repeats the grundtema selector so the system
    // highlight pair also outranks its green fill here (same specificity,
    // later in source).
    .theme-toggle__input:checked + .theme-toggle__label,
    .theme-toggle__input[value="fkui"]:checked + .theme-toggle__label {
        // Opted out so the fill stays: without it the marker would be the
        // only remaining cue, and the segment reads better with both.
        forced-color-adjust: none;
        background-color: Highlight;
        color: HighlightText;
    }

    // An opted-out segment keeps a transparent outline transparent, so its
    // focus ring names the system colour; the token's box-shadow ring would
    // paint in theme colours on the highlighted segment.
    .theme-toggle__input:focus-visible + .theme-toggle__label {
        box-shadow: none;
        outline-color: CanvasText;
    }
}
</style>
