# Cleanup audit – felix-ds

Stage A audit (analyze only, no code edits yet). Evidence: `reports/knip.txt` (bunx knip), `reports/jscpd.txt` (bunx jscpd .), grep verifications below. Off-limits paths untouched by this audit: `dist/` (committed prebuilt CSS), `bun.lockb`, `e2e/*.spec.ts-snapshots/`, `playground/dist/`, `playground/public/`, `*.tsbuildinfo`, `tokens/` raw helix values, `src/fonts/`, `.github/workflows/`, release machinery. Bilingual en/sv doc twins and light/dark token+theme mirrors are intentional and are NOT findings.

Baseline before cleanup (2026-12-20, branch `chore/cleanup-2026-12-20`): `bun run build` green (pre-existing noise: 6 search-index warnings "ankaret … har ingen statisk källa" for `valj-komponent` group anchors, chunk>500 kB warning), `bun test` 73 pass / 0 fail, `bun run test:a11y` 34 passed, `bunx vue-tsc --noEmit` exit 0. `bun run test:visual` NOT run (owner-ask rule, ~45 s). Known failures: none.

---

## 1. Dead code (files, exports, functions, CSS, assets)

Each item verified by grep for external importers across `playground/src`, `e2e`, `scripts` (ts+vue, multiline imports included). "Unexport" = drop the `export` keyword; the symbol stays module-local where still used internally.

| # | Item | Evidence | Action | Confidence / Risk |
|---|---|---|---|---|
| 1.1 | `playground/src/theme.ts:3` `THEME_STORAGE_KEY` | knip unused export; zero external refs (e2e uses its own copies `e2e/lib/theme.ts:6`, which must stay); internal use theme.ts:11,25 | unexport | high / low |
| 1.2 | `playground/src/theme.ts:4` `COLOR_MODE_STORAGE_KEY` | knip unused export; zero external refs; internal use theme.ts:52,93; e2e copies stay | unexport | high / low |
| 1.3 | `playground/src/theme.ts:83` `currentColorMode` | knip unused export; zero external refs (ColorModeToggle uses `currentColorModePreference`); internal assignment theme.ts:75 | unexport | high / low |
| 1.4 | `playground/src/theme.ts:7` `type ColorMode` | knip unused exported type; zero external refs; internal use ref<ColorMode> theme.ts:83 | unexport | high / low |
| 1.5 | `playground/src/componentStatus.ts:40` `componentStatuses` | knip unused export; zero external importers (demos import `cssPatternStatuses`, views import `statusesFor`); internal use statusesFor componentStatus.ts:129 | unexport | high / low |
| 1.6 | `playground/src/navigation.ts:5` `interface NavAnchor` | knip unused exported type; zero external refs; internal use navigation.ts:14 | unexport | high / low |
| 1.7 | `e2e/lib/theme.ts:9,10` types `ThemeName`, `ColorMode` | knip unused exported types; no direct importers (specs import `type ThemeConfig` which embeds them) | SKIP – test-adjacent, zero value; do not churn e2e lib | skip |
| 1.8 | `src/prebuilt/auto.scss`, `src/prebuilt/default.scss` | knip "unused files" FALSE POSITIVE: build entries `scripts/build-css.ts:50-58` compile them to `dist/felix-auto.css` / `dist/felix.css`; `src/prebuilt/default.scss:9` @use fonts | keep; whitelist in knip config (entry points not configured) | keep |
| 1.9 | `@fkui/icon-lib-default` devDep (package.json:52) | knip "unused devDependency" FALSE POSITIVE: `scripts/icons.ts:121-138` reads the installed package by path (`node_modules/@fkui/icon-lib-default/dist/f/spritesheet.json`, `stacked-icons.json`); parity gate `scripts/icons.test.ts:29`; consumer docs reference it as an install step | keep dep; whitelist | keep |
| 1.10 | Unused CSS/assets | knip JS-side only; asset sweep: every file under `playground/public`, `docs/assets`, `src/fonts/files` referenced except macOS `.DS_Store` junk (gitignored, untracked) | no action | – |

ThemeName `playground/src/theme.ts:6` NOT flagged by knip – leave untouched (possible multiline importer; not confirmed dead).

## 2. Unused dependencies

- No unused dependency after whitelisting 1.9. knip covers unused deps; depcheck not needed (checklist note).
- `bun outdated` (reports noise): minors available for sass/vite/vue/vue-tsx toolchain, `@fkui/theme-default` peer 7.1.0, typescript 7.1.2 latest. **NOT cleanup scope**: FKUI pins belong to the fkui-currency workflow; owner rule keeps typescript ~5.9 (TS7 crashes vue-tsc). Skip upgrades entirely.

## 3. Duplicated logic (jscpd, code-relevant clones only)

Off-limits/dist css clones (108) excluded; en/sv doc twins, `tokens/dark.json`↔`light.json`, `src/theme/dark/*`↔`light/*` mirrors excluded as intentional.

| # | Clones | Lines | Proposal | Conf / Risk |
|---|---|---|---|---|
| 3.1 | `e2e/a11y-behavior.spec.ts:1-16` ↔ `e2e/a11y.spec.ts:2-17` (import/setup header) | 16 | shared e2e helper for the duplicated header | med / med – tests adjacent, ask owner |
| 3.2 | `e2e/a11y.spec.ts:14-21` ↔ `e2e/visual.spec.ts:14-21` | 8 | same helper | med / med |
| 3.3 | `e2e/visual-cross.spec.ts:33-46` ↔ `e2e/visual.spec.ts:19-32` | 14 | same helper | med / med |
| 3.4 | `playground/src/components/ColorModeToggle.vue` internal: html 209-227 ↔ 284-302 (19 ln), 228-259 ↔ 303-334 (32 ln) | 19+32 | render light/dark/system option blocks from one v-for template | med / med – behavior must stay identical; Stage C ask |
| 3.5 | `playground/src/components/modals/FCardModalContent.vue:12-27` ↔ `FModalContent.vue:13-28` | 13 | near-identical demo modal body; consolidate or drop one demo | low / low-med |
| 3.6 | demo scss triples: `FFileItemDemo.vue:45-56` ↔ `FileUploaderDemo.vue:71-82` ↔ `FLayoutRightPanelDemo.vue:67-78` | 11 | shared demo mixin | med / low |
| 3.7 | `FLabelDemo.vue:27-32` scss ↔ `FOutputFieldDemo.vue:61-66` | 6 | shared demo mixin | med / low |
| 3.8 | `scripts/css.test.ts:96-113` ↔ `:152-169` (same file) | 18 | extract repeated assertion block | med / low – test file, careful |
| 3.9 | `scripts/fkui.ts:318-327` ↔ `:376-387` (same file) | 12 | extract repeated upgrade step | med / low |
| 3.10 | `scripts/tokens-import.test.ts:25-37`↔`tokens.test.ts:25-43`, `:70-98`↔`:43-72` | 13+29 | test twins; consolidate fixtures | low / med – tests |
| 3.11 | `playground/src/views/AccessibilityView.vue:29-39` ↔ `scripts/accessibility-basis.ts:43-53` ↔ `scripts/accessibility-data.test.ts:37-43` | 7-9 each | table-generation logic in three places; single home? INVESTIGATE before touching (docs generation contract) | med / med – stop-and-ask |
| 3.12 | `src/theme/shared/_index.scss` internal 193-198↔265-270, 224-232↔300-308 | 6+9 | shared mixin if identical | med / low |
| 3.13 | `playground/src/components/ThemeToggle.vue:15-28` ↔ `:40-53` | 14 | v-for the two theme options | med / low |
| 3.14 | `README.md:57-69` ↔ `docs/README.en.md:57-61` markdown twin | 7 | intentional bilingual? verify before touching | low / low |

## 4. Obsolete workarounds, feature flags, TODOs, commented-out code

- TODOs/FIXME/XXX/HACK: none found (only a demo's literal `ÅÅÅÅMMDD-XXXX`). Stale TODOs: none.
- Commented-out code: grep heuristics found none; spot-checked `scripts/icons.ts:204-221` comments are prose explaining deliberate choices (never import both spritesheets) – keep.
- Feature flags: none. No env-flag switches; only `import.meta.env.BASE_URL` in `playground/src/composables/useSearch.ts:61`. No dead flags to remove.
- Known pre-existing build noise (not dead code): search-index warnings for `valj-komponent` group anchors without static source (modaler, navigation, tabeller, aterkoppling, stegvisa, css) – intentional category anchors; index them without text by design.

## 5. Over-abstraction (wrappers, factories, layers with a single use)

- `playground/src/composables/useSearch.ts` used by SearchBox + SearchResults (2 uses) – fine.
- `playground/src/components/StatusBadge.vue`, `ComponentHeading.vue` single-purpose but render policy data – keep (PRD v4 contract for ComponentHeading).
- `playground/src/components/ColorModeToggle.vue` 448 lines is the worst file (Stage D candidate, with 3.4).
- `playground/src/fkuiComponentLinks.ts` 302-line data module is the v4 FKUI-links single source of truth (PRD) + neutrality exception scope – DO NOT simplify/rename.
- No single-use wrappers/factories found otherwise.

## 6. Inconsistent patterns

- Two status maps in `playground/src/componentStatus.ts`: typed `componentStatuses: Record<FkuiComponentName, ComponentStatus>` (:40) vs untyped object `cssPatternStatuses` (:113) with demos importing the latter directly. Align typing or document why untyped. med/low.
- Demo scss styling sprinkled per-file vs shared mixins (3.6/3.7) – same inconsistency family.

## 7. Stale docs and config

- **visual-parity-kit parity:capture finding RETIRED at Stage B**: the doc is a standalone recipe for *consumers'* apps ("Save as `capture-parity.mjs` in the project root" – the consumer's root, not this repo's). The script is intentionally absent from this repo; the doc's factual claims hold (consumer localStorage key, `@playwright/test` + ImageMagick requirements). No edit needed.
- README script tables: previously synced (owner thread closed); spot-check found no stale script names.
- Workflows reference live scripts only (fkui-currency.yml rebuild steps match package.json scripts `build:theme`, `tokens:build`, `fkui upgrade`).

---

### Skipped / whitelisted (do not "clean")
`dist/` prebuilt css, `bun.lockb`, committed visual baselines, en/sv doc twins, light/dark token+theme mirrors, `@fkui/*` pins (currency workflow), typescript ~5.9 pin, FKUI source repos (`~/repo/fkui`, `~/repo/helix` read-only), `.clavix`/`.agents`/`.claude` (gitignored tooling), `graphify-out/` generated output.

### Tools that could not run (checklist §1)
- `madge --circular` crashes parsing `.vue` (babel JSX error) after "Processed 0 files" without extensions; with extensions it throws. Circular deps unverified by tool; vue-tsc/build green cover the module graph practically.
- `gitleaks` not runnable via bunx ("could not determine executable"); no npm lockfile for `npm audit` (bun.lockb) – `bun pm audit` unknown command. Secrets: `.env*` gitignored; no tokens found in greps of tracked files during this audit (not a full gitleaks substitute).
- `ts-prune` unmaintained per checklist – not used; knip covers.

*Stage A audit complete. Human checkpoint: strike anything doubtful before Stage B removals.* — owner cleared all Stage B items.

## Resolution log (Stage B/C outcomes, branch chore/cleanup-2026-12-20)

- **1.1–1.6 unexports** — done, commit f0775a2 (`chore(cleanup): unexport playground symbols with zero external importers`). knip clean afterwards; remainders are whitelisted false positives only.
- **1.8/1.9 whitelists** — kept (build-css entries; icon-lib path-read dep). knip config not yet added (Stage F enforcement proposal pending owner).
- **§7 parity:capture** — RETIRED false positive (consumer recipe, file intentionally absent here); visual-parity-kit docs untouched.
- **3.13 ThemeToggle v-for** — done, 9e5c6df.
- **3.4 ModeIcon extraction** — done, b139499 (trigger + menu share one glyph source).
- **3.5 modal twins** — done, e41e3b9: FCardModalContent.vue deleted, FCardDemo reuses FModalContent (files were identical modulo one comment).
- **3.6+3.7 demo scss** — done, d10e4a4: `.demo-link-button` / `.demo-input` shared classes in main.scss.
- **3.9 fkui.ts packument loading** — done, e0a85ab.
- **3.12 theme mixins** — done, 9143842 with regenerated dist (css-parity gate requires src/dist in lockstep; dist diff is property-order-only inside two rules).
- **Skipped by owner scope**: 3.1–3.3, 3.8, 3.10 (test-code items), 1.7 (e2e types), 3.11 (docs-generation contract — investigate-only), theme dark/light mirrors and en/sv doc twins (intentional).
- **Metrics before/after** in reports/metrics-before.txt / reports/metrics-after.txt: playground/src 8370 → 8243 LOC (−127), src 1384 → 1383, docs md +90 (this audit doc), dist 704K unchanged.
