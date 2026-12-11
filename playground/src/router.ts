// Hand-rolled hash router: "#/view" and "#/view/anchor". No router package –
// GitHub Pages deploys work without any server-side rewrite.
import { nextTick, ref } from "vue";
import { findView, views } from "./navigation";

export interface Route {
    slug: string;
    anchor: string;
}

const DEFAULT_ROUTE: Route = { slug: views[0].slug, anchor: "" };

/** Parses "#/slug" or "#/slug/anchor"; null when the hash is not a route. */
function parseHash(hash: string): Route | null {
    const match = /^#\/([a-z0-9-]+)(?:\/([a-z0-9-]+))?$/.exec(hash);
    if (!match) {
        return null;
    }
    return { slug: match[1], anchor: match[2] ?? "" };
}

/** Unknown slugs and anchors fall back to the default view – dead links never ship. */
function normalize(route: Route | null): Route {
    if (route) {
        const view = findView(route.slug);
        if (view && (!route.anchor || view.anchors.some((a) => a.id === route.anchor))) {
            return route;
        }
    }
    return DEFAULT_ROUTE;
}

function resolve(): Route {
    return normalize(parseHash(window.location.hash));
}

export const currentRoute = ref<Route>(resolve());

// The document title follows the view, so browser tabs, history entries and
// screen readers name the page the visitor is on. index.html carries the
// title of the start view, which therefore keeps it.
const DOCUMENT_TITLE = "felix-ds – playground";

function syncDocumentTitle(route: Route): void {
    const view = findView(route.slug);
    document.title =
        view === undefined || view === views[0] ? DOCUMENT_TITLE : `${view.title} – ${DOCUMENT_TITLE}`;
}

syncDocumentTitle(currentRoute.value);

// A deep link ("#/slug/anchor") must scroll on first load too – the
// hashchange listener below only sees navigation after the app is up.
// Anchor loads take over scroll restoration so a mid-page reload cannot
// fight the anchor; anchor-less reloads keep the browser default.
if (currentRoute.value.anchor) {
    history.scrollRestoration = "manual";
    scrollToAnchor(currentRoute.value.anchor);
}

function scrollToTop(): void {
    window.scrollTo({ top: 0 });
}

// tabindex -1 makes the element focusable by script only; it never joins the
// Tab order, so focusing it adds no tab stop.
function focusTarget(element: HTMLElement | null): void {
    if (!element) {
        return;
    }
    element.setAttribute("tabindex", "-1");
    element.focus({ preventScroll: true });
}

/**
 * Moves focus to the heading of the current view. Keyboard and screen reader
 * visitors then start at the content after a skip link or a view change,
 * instead of at the top of the navigation tree. Every view begins with its
 * h1 directly inside the view root.
 */
export function focusViewHeading(): void {
    focusTarget(document.querySelector<HTMLElement>("#layout-navigation__primary .view > h1"));
}

function scrollToAnchor(anchor: string): void {
    if (!anchor) {
        return;
    }
    // The view must be mounted before its anchor element can be scrolled to.
    void nextTick(() => {
        document.getElementById(anchor)?.scrollIntoView({
            behavior: "smooth",
            block: "start",
        });
    });
}

// A new view also takes over focus, once it is mounted: focus would otherwise
// stay on the link that was activated (or be dropped when the mobile drawer
// removes it), leaving keyboard and screen reader visitors unaware that the
// content changed. An in-view anchor only scrolls and leaves focus where it
// is, so keyboard visitors keep their place in the navigation tree.
function applyRoute(previous: Route, next: Route): void {
    if (previous.slug !== next.slug) {
        scrollToTop();
        scrollToAnchor(next.anchor);
        void nextTick(focusViewHeading);
    } else if (previous.anchor !== next.anchor) {
        scrollToAnchor(next.anchor);
    }
}

export function navigate(slug: string, anchor = ""): void {
    const target = normalize({ slug, anchor });
    const hash = target.anchor ? `#/${target.slug}/${target.anchor}` : `#/${target.slug}`;
    if (window.location.hash === hash) {
        // Identical hashes fire no hashchange – apply the route directly.
        applyRoute(currentRoute.value, target);
        return;
    }
    window.location.hash = hash;
}

window.addEventListener("hashchange", () => {
    const previous = currentRoute.value;
    const next = resolve();
    if (previous.slug === next.slug && previous.anchor === next.anchor) {
        return;
    }
    // Keep the address bar in sync when a bad hash was normalised away.
    const normalizedHash = next.anchor
        ? `#/${next.slug}/${next.anchor}`
        : `#/${next.slug}`;
    if (window.location.hash !== normalizedHash) {
        history.replaceState(null, "", normalizedHash);
    }
    currentRoute.value = next;
    syncDocumentTitle(next);
    applyRoute(previous, next);
});
