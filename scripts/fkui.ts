/**
 * Hjälpreda för projektets @fkui-beroenden (uppströms komponentramverk).
 *
 * Användning:
 *   bun run fkui version               visa specifierad, installerad och senaste version
 *   bun run fkui upgrade -n            torrkörning: visa uppgraderingsplanen, ändra inget
 *   bun run fkui upgrade               uppgradera till senaste version (kör bun install när pinnen flyttas)
 *   bun run fkui upgrade 6.58.0        som ovan, men till en vald version
 *   bun run fkui components            lista installerade @fkui/vue-komponenter, en per rad
 *   bun run fkui components:status     som ovan, men med status per rad (Produktionsklar eller Deprekerad)
 *
 * Konventioner som skriptet följer:
 * - samtliga @fkui-paket låses till exakta versioner (inga ^ eller ~)
 * - paketen uppgraderas i takt (samma version på alla), som uppströms publicerar
 *   dem; en partiell utgivning (några paket saknar den nya versionen) blir ett
 *   vänteläge på senaste gemensamma version, inte en pinning av versioner som
 *   inte finns (se run 42655289730, där 6.64.1 enbart fanns för två av sex)
 * - länkar till release notes hämtas ur registrets metadata, inte hårdkodade här
 */

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const PACKAGE_JSON = resolve(ROOT, "package.json");
const REGISTRY = "https://registry.npmjs.org";

export interface Packument {
    "dist-tags"?: Record<string, string>;
    versions?: Record<string, unknown>;
    time?: Record<string, string>;
    repository?: { url?: string } | string;
}

interface PackageRow {
    name: string;
    specifier: string;
    installed: string;
    latest: string;
}

function fail(message: string): never {
    console.error(`Fel: ${message}`);
    process.exit(1);
}

function readJson(path: string): Record<string, unknown> {
    return JSON.parse(readFileSync(path, "utf8")) as Record<string, unknown>;
}

/** Samlar ihop projektets @fkui-paket ur dependencies/devDependencies. */
function fkuiNames(pkg: Record<string, unknown>): string[] {
    const names: string[] = [];
    for (const section of ["dependencies", "devDependencies"]) {
        const deps = pkg[section];
        if (deps !== undefined && typeof deps === "object" && deps !== null) {
            for (const name of Object.keys(deps)) {
                if (name.startsWith("@fkui/") && !names.includes(name)) {
                    names.push(name);
                }
            }
        }
    }
    return names.sort();
}

/** Versionen som faktiskt ligger i node_modules, om den går att läsa. */
function installedVersion(name: string): string {
    const manifest = resolve(ROOT, "node_modules", name, "package.json");
    if (!existsSync(manifest)) {
        return "–";
    }
    const version = readJson(manifest)["version"];
    return typeof version === "string" ? version : "–";
}

/** Läser en paketspecifierare ur dependencies eller devDependencies. */
function specifierOf(pkg: Record<string, unknown>, name: string): string {
    for (const section of ["dependencies", "devDependencies"]) {
        const deps = pkg[section] as Record<string, string> | undefined;
        const value = deps?.[name];
        if (value !== undefined) {
            return value;
        }
    }
    fail(`${name} hittades inte i package.json`);
}

/**
 * Komponentnamnen ur @fkui/vue:s utrullade typedefinitioner. Mönstret träffar
 * exakt komponenterna (`export declare const FButton: typeof …`); enum:er och
 * alias i samma fil fångas inte. Sorterad utdata är ett kontrakt –
 * valutaarbetsflödet diffar listan med `comm`.
 */
export function extractComponentNames(source: string): string[] {
    const names = new Set<string>();
    for (const match of source.matchAll(/^export declare const (F[A-Z]\w*)/gm)) {
        names.add(match[1]);
    }
    return [...names].sort();
}

/**
 * Namnen på de komponenter som är markerade `@deprecated` i det JSDoc-block
 * som ligger omedelbart ovanför exporten i @fkui/vue:s typedefinitioner.
 * Föråldrade egenskaper inne i interface läcker inte ut till nästa export –
 * varje kodrad mellan blocket och exporten nollställer kopplingen.
 */
export function extractDeprecatedNames(source: string): Set<string> {
    const deprecated = new Set<string>();
    let capturing: string[] | null = null;
    let pending: string[] | null = null;
    for (const line of source.split("\n")) {
        const text = line.trim();
        if (capturing !== null) {
            capturing.push(text);
            if (text.endsWith("*/")) {
                pending = capturing;
                capturing = null;
            }
            continue;
        }
        if (text.startsWith("/**")) {
            capturing = [text];
            if (text.endsWith("*/")) {
                pending = capturing;
                capturing = null;
            }
            continue;
        }
        if (text === "") {
            continue;
        }
        const match = /^export declare const (F[A-Z]\w*):/.exec(text);
        if (
            match !== null &&
            pending?.some((line) => line.includes("@deprecated")) === true
        ) {
            deprecated.add(match[1]);
        }
        pending = null;
    }
    return deprecated;
}

/** Läser @fkui/vue:s utrullade typedefinitioner, med tydligt fel om de saknas. */
function readInstalledComponentTypes(): string {
    const types = resolve(
        ROOT,
        "node_modules",
        "@fkui",
        "vue",
        "dist",
        "types",
        "index.d.ts",
    );
    if (!existsSync(types)) {
        fail(`${types.replace(ROOT + "/", "")} hittades inte – kör \`bun install\` först`);
    }
    return readFileSync(types, "utf8");
}

/** Skriver @fkui/vue:s exporterade komponenter, en per rad, sorterat. */
function runComponents(): void {
    const source = readInstalledComponentTypes();
    for (const name of extractComponentNames(source)) {
        console.log(name);
    }
}

/**
 * Skriver komponenterna med status per rad – Produktionsklar (grönt) eller
 * Deprekerad (rött) – ur paketets egna `@deprecated`-markeringar. Färgerna
 * skrivs bara när utdatan är en terminal; omdirigerad utdata hålls ren.
 */
function runComponentsStatus(): void {
    const source = readInstalledComponentTypes();
    const deprecated = extractDeprecatedNames(source);
    const colorize = process.stdout.isTTY === true && process.env.NO_COLOR === undefined;
    for (const name of extractComponentNames(source)) {
        const isDeprecated = deprecated.has(name);
        const status = isDeprecated ? "Deprekerad" : "Produktionsklar";
        const line = `${name} [${status}]`;
        console.log(
            colorize
                ? isDeprecated
                    ? `\u001b[31m${line}\u001b[0m`
                    : `\u001b[32m${line}\u001b[0m`
                : line,
        );
    }
}

/** Skriver tillbaka specifieraren i samma sektion som paketet redan står i. */
function setSpecifier(
    pkg: Record<string, unknown>,
    name: string,
    version: string,
): void {
    for (const section of ["dependencies", "devDependencies"]) {
        const deps = pkg[section] as Record<string, string> | undefined;
        if (deps !== undefined && name in deps) {
            deps[name] = version;
            return;
        }
    }
    fail(`${name} hittades inte i package.json`);
}

async function fetchPackument(name: string): Promise<Packument> {
    const url = `${REGISTRY}/${encodeURIComponent(name)}`;
    const response = await fetch(url);
    if (!response.ok) {
        fail(`kunde inte hämta ${url} (HTTP ${response.status})`);
    }
    return (await response.json()) as Packument;
}

function releaseDate(packument: Packument, version: string): string {
    const time = packument.time?.[version];
    return time ? time.slice(0, 10) : "–";
}

/** Normaliserar registrets repository-url till en https-adress. */
function repositoryUrl(packument: Packument): string | null {
    const raw =
        typeof packument.repository === "string"
            ? packument.repository
            : packument.repository?.url;
    if (raw === undefined || raw === null) {
        return null;
    }
    return raw.replace(/^git\+/, "").replace(/\.git$/, "");
}

/**
 * Senaste version som finns publicerad hos samtliga namngivna paket – snittet
 * av registrets versionslistor, högst först. Uppströms publicerar ibland bara
 * några av paketen i en utgivning (6.64.1 fanns enbart för @fkui/vue och
 * @fkui/design); snittet gör en sådan partiell utgivning till ett vänteläge
 * i stället för en uppgraderingsplan som kraschar i `bun install`. Enbart
 * rena x.y.z-versioner räknas – förhandsversioner blir aldrig mål.
 */
export function highestCommonVersion(
    packuments: Map<string, Packument>,
    names: string[],
): string | null {
    const versionsOf = (name: string): string[] =>
        Object.keys(packuments.get(name)?.versions ?? {}).filter((version) =>
            /^\d+\.\d+\.\d+$/.test(version),
        );
    let common = versionsOf(names[0] ?? "");
    for (const name of names.slice(1)) {
        const available = new Set(versionsOf(name));
        common = common.filter((version) => available.has(version));
        if (common.length === 0) {
            return null;
        }
    }
    return common.sort(compareVersions).at(-1) ?? null;
}

function parseVersion(version: string): [number, number, number] | null {
    const match = /^(\d+)\.(\d+)\.(\d+)/.exec(version);
    return match
        ? [Number(match[1]), Number(match[2]), Number(match[3])]
        : null;
}

/** Jämför två versioner som semver; icke-tolkbara strängar räknas lägst. */
function compareVersions(a: string, b: string): number {
    const left = parseVersion(a) ?? [0, 0, 0];
    const right = parseVersion(b) ?? [0, 0, 0];
    for (let i = 0; i < 3; i++) {
        if (left[i] !== right[i]) {
            return left[i] - right[i];
        }
    }
    return 0;
}

function bumpKind(from: string, to: string): string {
    const before = parseVersion(from);
    const after = parseVersion(to);
    if (before === null || after === null) {
        return from === to ? "oförändrad" : "annan";
    }
    if (before[0] !== after[0]) return "major";
    if (before[1] !== after[1]) return "minor";
    if (before[2] !== after[2]) return "patch";
    return "oförändrad";
}

function printTable(headers: string[], rows: string[][]): void {
    const widths = headers.map((header, column) =>
        Math.max(header.length, ...rows.map((row) => row[column].length)),
    );
    const line = (cells: string[]): string =>
        cells.map((cell, column) => cell.padEnd(widths[column])).join("  ").trimEnd();
    console.log(line(headers));
    for (const row of rows) {
        console.log(line(row));
    }
}

const usage = `Användning:
  bun run fkui version             visa specifierad, installerad och senaste version
  bun run fkui upgrade [-n] [version]
      -n, --dry-run                visa planen utan att ändra något
      version                      vald målversion i stället för senaste
  bun run fkui components          lista installerade @fkui/vue-komponenter
                                    (en per rad, sorterat – diffbar med comm)
  bun run fkui components:status   som ovan, men med status per rad
                                    (Produktionsklar i grönt, Deprekerad i rött)`;

/** Hämtar package.json och packumentet för varje @fkui-paket i den. */
async function loadFkuiPackuments(): Promise<Map<string, Packument>> {
    const pkg = readJson(PACKAGE_JSON);
    const names = fkuiNames(pkg);
    if (names.length === 0) {
        fail("inga @fkui-paket hittades i package.json");
    }
    const packuments = new Map<string, Packument>();
    await Promise.all(
        names.map(async (name) => {
            packuments.set(name, await fetchPackument(name));
        }),
    );
    return packuments;
}

async function runVersion(): Promise<void> {
    const pkg = readJson(PACKAGE_JSON);
    const packuments = await loadFkuiPackuments();
    const names = [...packuments.keys()];

    const rows = names.map((name) => ({
        name,
        specifier: specifierOf(pkg, name),
        installed: installedVersion(name),
        latest: packuments.get(name)?.["dist-tags"]?.latest ?? "–",
    }));
    printTable(
        ["Paket", "Specifierat", "Installerat", "Senaste"],
        rows.map((row) => [row.name, row.specifier, row.installed, row.latest]),
    );

    const specifiers = [...new Set(rows.map((row) => row.specifier))];
    const latest = [...new Set(rows.map((row) => row.latest))];
    const drift = rows.some((row) => row.installed !== row.specifier);
    if (drift) {
        console.log(
            "\nOBS: package.json och node_modules skiljer sig åt – kör `bun install`.",
        );
    }
    if (specifiers.length === 1 && latest.length === 1) {
        const [current] = specifiers;
        const [target] = latest;
        const date = releaseDate(packuments.get(rows[0].name)!, target);
        if (current === target) {
            console.log(
                `\nAktuellt: samtliga @fkui-paket står på ${current}, vilket också är senaste versionen.`,
            );
        } else {
            console.log(
                `\nUppgradering finns: ${current} → ${target} (utgiven ${date}).`,
            );
            console.log(
                "Kör `bun run fkui upgrade -n` för att se planen, `bun run fkui upgrade` för att genomföra.",
            );
        }
    } else {
        console.log(
            "\nPaketen står inte på samma version (varken här eller uppströms); kör `bun run fkui upgrade -n` för en plan.",
        );
    }
}

async function runUpgrade(
    requested: string | undefined,
    dryRun: boolean,
): Promise<void> {
    const pkg = readJson(PACKAGE_JSON);
    const packuments = await loadFkuiPackuments();
    const names = [...packuments.keys()];

    let target: string;
    if (requested !== undefined) {
        const missing = names.filter(
            (name) => packuments.get(name)?.versions?.[requested] === undefined,
        );
        if (missing.length > 0) {
            fail(
                `versionen ${requested} finns inte för ${missing.join(", ")}`,
            );
        }
        target = requested;
    } else {
        const latest = [
            ...new Set(names.map((name) => packuments.get(name)?.["dist-tags"]?.latest)),
        ];
        if (latest.length === 1 && latest[0] !== undefined) {
            target = latest[0];
        } else {
            const common = highestCommonVersion(packuments, names);
            if (common === null) {
                fail(
                    "uppströms senaste versioner skiljer sig och ingen version finns gemensamt för samtliga @fkui-paket – kontrollera registret",
                );
            }
            target = common;
            console.log(
                "OBS: uppströms senaste versioner skiljer sig mellan paketen; målet sätts till senaste version som finns hos samtliga paket.",
            );
            const ahead = names
                .map((name) => ({
                    name,
                    latest: packuments.get(name)?.["dist-tags"]?.latest,
                }))
                .filter(
                    (row): row is { name: string; latest: string } =>
                        row.latest !== undefined &&
                        compareVersions(row.latest, target) > 0,
                )
                .map((row) => `${row.name}@${row.latest}`);
            if (ahead.length > 0) {
                console.log(
                    `Senare versioner som ännu inte nått alla paket: ${ahead.join(", ")}.`,
                );
            }
        }
    }

    const rows = names.map((name) => ({
        name,
        current: specifierOf(pkg, name),
    }));
    if (rows.every((row) => row.current === target)) {
        console.log(`Samtliga @fkui-paket står redan på ${target}. Inget att göra.`);
        return;
    }

    console.log(
        `Uppgraderingsplan ${target} (utgiven ${releaseDate(packuments.get("@fkui/vue")!, target)}):`,
    );
    printTable(
        ["Paket", "Nu", "Mål", "Steg"],
        rows.map((row) => [
            row.name,
            row.current,
            target,
            bumpKind(row.current, target),
        ]),
    );

    const repository = repositoryUrl(packuments.get("@fkui/vue")!);
    if (repository !== null) {
        console.log(`\nRelease notes: ${repository}/releases`);
    }
    if (rows.some((row) => bumpKind(row.current, target) === "major")) {
        console.log(
            "OBS: planen innefattar ett majorskifte – läs release notes noggrant innan uppgraderingen.",
        );
    }

    if (dryRun) {
        console.log(
            "\nTorr körning – inget har ändrats. En riktig körning hade skrivit exakta versioner i package.json och kört `bun install`.",
        );
        return;
    }

    for (const row of rows) {
        setSpecifier(pkg, row.name, target);
    }
    writeFileSync(PACKAGE_JSON, `${JSON.stringify(pkg, null, 2)}\n`);
    console.log(`\npackage.json uppdaterad (exakta versioner: ${target}).`);

    const install = spawnSync("bun", ["install"], {
        cwd: ROOT,
        stdio: "inherit",
    });
    if (install.status !== 0) {
        fail("`bun install` misslyckades – kör om det för hand och undersök felet");
    }

    console.log(
        [
            "\nKlart. Följ upp med:",
            "  bun run build            # bygg playgrounden",
            "  bunx vue-tsc --noEmit    # typkontroll",
            "  bun run build:theme      # kompilera temalagret",
            "  bun run dev              # visuell runda i playgrounden",
        ].join("\n"),
    );
}

async function main(): Promise<void> {
    const [command = "version", ...rest] = process.argv.slice(2);
    const dryRun = rest.some((arg) => arg === "-n" || arg === "--dry-run");
    const requested = rest.find((arg) => !arg.startsWith("-"));

    switch (command) {
        case "version":
            await runVersion();
            break;
        case "upgrade":
            await runUpgrade(requested, dryRun);
            break;
        case "components":
            runComponents();
            break;
        case "components:status":
            runComponentsStatus();
            break;
        case "help":
        case "--help":
        case "-h":
            console.log(usage);
            break;
        default:
            console.error(`Okänt kommando: ${command}\n`);
            console.log(usage);
            process.exitCode = 1;
    }
}

if (import.meta.main) {
    await main();
}
