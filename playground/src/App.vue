<script setup lang="ts">
import {
    computed,
    nextTick,
    onMounted,
    onUnmounted,
    provide,
    ref,
    watch,
    type Component,
} from "vue";
import { FLayoutApplicationTemplate, FLayoutLeftPanel, FPageHeader } from "@fkui/vue";
import ThemeToggle from "./components/ThemeToggle.vue";
import ColorModeToggle from "./components/ColorModeToggle.vue";
import PageFooter from "./components/PageFooter.vue";
import NavTree from "./components/NavTree.vue";
import SearchBox from "./components/SearchBox.vue";
import { currentRoute, focusViewHeading } from "./router";
import StartView from "./views/StartView.vue";
import GettingStartedView from "./views/GettingStartedView.vue";
import ComponentGuideView from "./views/ComponentGuideView.vue";
import AccessibilityView from "./views/AccessibilityView.vue";
import ActionsView from "./views/ActionsView.vue";
import FormsView from "./views/FormsView.vue";
import CalendarView from "./views/CalendarView.vue";
import FilesView from "./views/FilesView.vue";
import SurfacesView from "./views/SurfacesView.vue";
import ModalsView from "./views/ModalsView.vue";
import NavigationView from "./views/NavigationView.vue";
import TablesView from "./views/TablesView.vue";
import FeedbackView from "./views/FeedbackView.vue";
import WizardView from "./views/WizardView.vue";
import CssOnlyView from "./views/CssOnlyView.vue";

// Slugs mirror navigation.ts; the lookup makes unknown routes impossible
// (router normalises) but falls back to the first view regardless.
const viewComponents: Record<string, Component> = {
    start: StartView,
    "kom-igang": GettingStartedView,
    "valj-komponent": ComponentGuideView,
    tillganglighet: AccessibilityView,
    knappar: ActionsView,
    formular: FormsView,
    kalender: CalendarView,
    filer: FilesView,
    ytor: SurfacesView,
    modaler: ModalsView,
    navigation: NavigationView,
    tabeller: TablesView,
    aterkoppling: FeedbackView,
    wizard: WizardView,
    css: CssOnlyView,
};

const currentViewComponent = computed<Component>(
    () => viewComponents[currentRoute.value.slug] ?? ActionsView,
);

// Same breakpoint as the header rules in main.scss (FKUI medium, 640px).
const MOBILE = "(max-width: 39.99em)";

// FLayoutLeftPanel keeps its open state internal (no prop upstream) and
// mounts open at its full pixel width – on a phone that covers nearly the
// whole viewport, since the panel's 50%-viewport clamp only runs on window
// resize, never on load. Flipping the state directly runs before first
// paint, so phones never see the open panel.
const leftPanel = ref<InstanceType<typeof FLayoutLeftPanel> | null>(null);
const mobileViewport = window.matchMedia(MOBILE);

// Shared close callback: used at mount (collapse on small screens), by the
// scrim's click handler and by NavTree after a navigation. On desktop it is
// a no-op – the panel there is a permanent column, not a drawer.
function closeMobileNav(): void {
    if (mobileViewport.matches && leftPanel.value?.isOpen) {
        leftPanel.value.isOpen = false;
    }
}

onMounted(closeMobileNav);
provide("close-mobile-nav", closeMobileNav);

// The header's skip link (FPageHeader's skipLink) must not run its default
// action: the hash router reads every hash change as a route, and the link's
// in-page fragment would send the visitor back to the start view. Focus moves
// to the view's heading instead, where a view change lands too (router.ts).
// The handler sits on the header root because the link is upstream markup.
function onSkipLinkClick(event: MouseEvent): void {
    const target = event.target;
    if (!(target instanceof Element) || !target.closest("a.iskiplink")) {
        return;
    }
    event.preventDefault();
    window.scrollTo({ top: 0 });
    focusViewHeading();
}

// FLayoutLeftPanel measures the header height once at mount for the drawer's
// top offset and never re-measures. The header now shrinks while scrolled at
// every viewport width (main.scss), so the offset is kept in sync here: a
// ResizeObserver on the header band writes the live height into the
// component instance whenever it changes – scroll-shrink transition, wrap
// breakpoint crossings and all. offsetTop is public instance state, just
// like isOpen above.
let headerObserver: ResizeObserver | null = null;

onMounted(() => {
    const header = document.querySelector(".layout-application-template__header");
    if (header && leftPanel.value) {
        headerObserver = new ResizeObserver(() => {
            if (leftPanel.value) {
                leftPanel.value.offsetTop = header.offsetHeight;
            }
        });
        headerObserver.observe(header);
    }
});

onUnmounted(() => {
    headerObserver?.disconnect();
});

// Collapsed-panel geometry (main.scss, "Collapsed panel on desktop").
// Upstream drops the panel's inline width when it collapses and re-homes its
// toggle button in a shrink-wrapped box at the far left, so one click moved
// both the button and the view column by the width of the panel. The open
// panel's footprint is published as custom properties on the layout row
// instead: the row keeps the width and the collapsed button is placed from
// the title row's box. panelWidth is public instance state, like isOpen and
// offsetTop above.
const navTitleRowHeight = ref(0);

// The title row only exists while the panel is open (upstream removes it with
// v-if), so it is measured at mount, where the panel starts open on desktop,
// and again whenever the panel reopens.
function measureNavTitleRow(): void {
    navTitleRowHeight.value =
        document.querySelector(".layout-navigation__navigation__inner__title")?.getBoundingClientRect()
            .height ?? 0;
}

watch(
    () => leftPanel.value?.isOpen,
    (isOpen) => {
        if (isOpen) {
            void nextTick(measureNavTitleRow);
        }
    },
);

onMounted(measureNavTitleRow);

const panelFootprint = computed(() => ({
    "--nav-panel-width": `${leftPanel.value?.panelWidth ?? 320}px`,
    "--nav-title-row-height": `${navTitleRowHeight.value}px`,
}));

// Shrinks the header band while the page is scrolled (the CSS lives in
// main.scss; the class lands on FPageHeader's root element). A small
// threshold keeps the at-rest state stable against sub-pixel scroll jitter,
// and the initial run covers reloads that restore a scrolled position.
const scrolled = ref(false);

function updateScrolled(): void {
    scrolled.value = window.scrollY > 8;
}

onMounted(() => {
    updateScrolled();
    window.addEventListener("scroll", updateScrolled, { passive: true });
});

onUnmounted(() => {
    window.removeEventListener("scroll", updateScrolled);
});
</script>

<template>
    <!-- FLayoutApplicationTemplate renders the header/footer landmarks around
         its slots, so FPageHeader and PageFooter need no wrapper elements of
         their own. -->
    <f-layout-application-template>
        <template #header>
            <!-- skipLink enables upstream's own skip link as the first tab
                 stop (default text "Gå direkt till innehåll"); its target is
                 the view column, and the click handler above moves the focus. -->
            <f-page-header
                :class="{ 'page-header__root--scrolled': scrolled }"
                skip-link="layout-navigation__primary"
                @click="onSkipLinkClick"
            >
                <a class="app-title-link" href="#/start"
                    >felix-ds<span class="app-name-sub"> – playground</span></a
                >
                <template #right>
                    <div class="header-controls">
                        <search-box />
                        <theme-toggle />
                        <color-mode-toggle />
                    </div>
                </template>
            </f-page-header>
        </template>

        <f-layout-left-panel
            ref="leftPanel"
            nav-label="Komponenter"
            initial-width="320"
            :style="panelFootprint"
        >
            <template #heading>
                <p class="shell-nav-title">Komponenter</p>
            </template>
            <template #content>
                <nav-tree />
            </template>
            <template #default>
                <component :is="currentViewComponent" />
            </template>
        </f-layout-left-panel>

        <template #footer>
            <page-footer />
        </template>
    </f-layout-application-template>

    <!-- Backdrop behind the open navigation drawer on small screens; kept
         inert by CSS (main.scss) everywhere else. -->
    <div class="mobile-nav-scrim" aria-hidden="true" @click="closeMobileNav()"></div>
</template>

<style scoped lang="scss">
// Header controls row: search box + theme profile pill + color mode icon
// button. Block-level flex: as an inline-flex the row would sit on a text
// line inside the shrink-wrapped slot, and the line box's strut adds ~14px
// of phantom space below the controls that pushes them off the header's
// shared centre line. Wrapping lets the search field take a full row on
// phones (its own media query flips it to flex-basis 100% below FKUI
// medium).
.header-controls {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
}

// The header title doubles as the home link (same behaviour as the
// reference site's logotype): styled as plain text, keyboard focus ring kept.
.app-title-link {
    color: inherit;
    text-decoration: none;
}

.app-title-link:focus-visible {
    // Transparent, like upstream's focus pattern: forced-colors modes drop
    // the box-shadow ring and paint this outline in a system colour instead.
    outline: 3px solid transparent;
    box-shadow: var(--f-focus-box-shadow);
}

.app-name-sub {
    font-weight: var(--f-font-weight-normal, 400);
}

.shell-nav-title {
    margin: 0;
    padding: 0.5rem 0.25rem;
    font-size: var(--f-font-size-h3, 1.25rem);
    font-weight: var(--f-font-weight-bold, 600);
    color: var(--fkds-color-text-primary, #1b1e23);
}
</style>
