// Single source of truth for the playground navigation: the ordered category
// views and their in-view anchors. Consumed by both the nav tree (App shell)
// and the hash router, so links and routes can never drift apart.

export interface NavAnchor {
    /** Id of the target element inside the view – also the deep-link slug. */
    id: string;
    title: string;
}

export interface NavView {
    slug: string;
    title: string;
    anchors: NavAnchor[];
}

export const views: NavView[] = [
    {
        slug: "start",
        title: "Start",
        anchors: [
            { id: "om", title: "Om playgrounden" },
            { id: "komponenter", title: "Komponenter i playgrounden" },
        ],
    },
    {
        slug: "kom-igang",
        title: "Kom igång",
        anchors: [
            { id: "installera", title: "Installera paketen" },
            { id: "tema", title: "Ladda temat" },
            { id: "ikoner", title: "Byt ikonuppsättning" },
            { id: "anpassa", title: "Anpassa temat" },
        ],
    },
    {
        slug: "valj-komponent",
        title: "Välj komponent",
        anchors: [
            { id: "knappar", title: "Knappar och handlingar" },
            { id: "formular", title: "Formulär" },
            { id: "datum", title: "Datum" },
            { id: "filer", title: "Filer" },
            { id: "ytor", title: "Ytor och paneler" },
            { id: "modaler", title: "Modaler och dialoger" },
            { id: "navigation", title: "Navigation och layout" },
            { id: "tabeller", title: "Tabeller och data" },
            { id: "aterkoppling", title: "Återkoppling och status" },
            { id: "stegvisa", title: "Stegvisa flöden" },
            { id: "css", title: "Endast CSS" },
        ],
    },
    {
        slug: "tillganglighet",
        title: "Tillgänglighet",
        anchors: [
            { id: "om-tillganglighet", title: "Vad temat bidrar med" },
            { id: "testning", title: "Testning" },
            { id: "komponenter", title: "Komponenterna" },
            { id: "begransningar", title: "Begränsningar" },
        ],
    },
    {
        slug: "knappar",
        title: "Knappar och ikoner",
        anchors: [
            { id: "fbutton", title: "Knappar" },
            { id: "fcrudactions", title: "CRUD-knappar" },
            { id: "ficon", title: "Ikoner" },
            { id: "flogo", title: "Logotyp" },
        ],
    },
    {
        slug: "formular",
        title: "Formulär",
        anchors: [
            { id: "ftextfield", title: "Textfält" },
            { id: "fsearchtextfield", title: "Sökfält" },
            { id: "fnumerictextfield", title: "Numeriskt fält" },
            { id: "fcurrencytextfield", title: "Beloppsfält" },
            { id: "fpercenttextfield", title: "Procentfält" },
            { id: "fphonetextfield", title: "Telefonfält" },
            { id: "femailtextfield", title: "E-postfält" },
            { id: "fpostalcodetextfield", title: "Postnummer" },
            { id: "fpersonnummertextfield", title: "Personnummer" },
            { id: "forganisationsnummertextfield", title: "Organisationsnummer" },
            { id: "fbankaccountnumbertextfield", title: "Bankkonto" },
            { id: "fbankgirotextfield", title: "Bankgiro" },
            { id: "fclearingnumbertextfield", title: "Clearingnummer" },
            { id: "fplusgirotextfield", title: "Plusgiro" },
            { id: "ftextareafield", title: "Textruta" },
            { id: "fselectfield", title: "Rullista" },
            { id: "fcheckboxfield", title: "Kryssruta" },
            { id: "fradiofield", title: "Radioknappar" },
            { id: "ffieldset", title: "Fältgruppering" },
            { id: "flabel", title: "Etikett" },
            { id: "fstaticfield", title: "Statiskt fält" },
            { id: "foutputfield", title: "Utdatafält" },
            { id: "fvalidationform", title: "Valideringsformulär" },
            { id: "ferrorlist", title: "Fellista" },
        ],
    },
    {
        slug: "kalender",
        title: "Datum och kalender",
        anchors: [
            { id: "fcalendar", title: "Kalender" },
            { id: "fdatepickerfield", title: "Datumfält" },
        ],
    },
    {
        slug: "filer",
        title: "Filer",
        anchors: [
            { id: "ffileselector", title: "Filväljare" },
            { id: "ffileitem", title: "Filrad" },
            { id: "file-uploader", title: "Uppladdning (CSS)" },
        ],
    },
    {
        slug: "ytor",
        title: "Ytor och paneler",
        anchors: [
            { id: "surface-pairs", title: "Ytor i två par" },
            { id: "fcard", title: "Kort" },
            { id: "fexpand", title: "Expanderingsyta" },
            { id: "fexpandablepanel", title: "Expanderbar panel" },
            { id: "fexpandableparagraph", title: "Expanderbart stycke" },
            { id: "fmessagebox", title: "Meddelanderutor" },
            { id: "ftooltip", title: "Tooltip" },
            { id: "fdetailspanel", title: "Detaljpanel" },
            { id: "fminimizablepanel", title: "Minimerbar panel" },
            { id: "ffixedpane", title: "Fast panel" },
            { id: "fresizepane", title: "Storleksändring" },
            { id: "foffline", title: "Nedkopplad" },
        ],
    },
    {
        slug: "modaler",
        title: "Modaler och dialoger",
        anchors: [
            { id: "fmodal", title: "Modal" },
            { id: "fconfirmmodal", title: "Bekräftelsedialog" },
            { id: "fformmodal", title: "Formulärmodal" },
            { id: "fcontextmenu", title: "Snabbmeny" },
            { id: "fdialoguetree", title: "Frågeträd" },
        ],
    },
    {
        slug: "navigation",
        title: "Navigation och layout",
        anchors: [
            { id: "fnavigationmenu", title: "Navigeringsmeny" },
            { id: "fpagelayout", title: "Sidlayout" },
            { id: "flayoutrightpanel", title: "Högerpanel" },
        ],
    },
    {
        slug: "tabeller",
        title: "Tabeller och data",
        anchors: [
            { id: "ftable", title: "Tabell" },
            { id: "fdatatable", title: "Datatabell" },
            { id: "finteractivetable", title: "Interaktiv tabell" },
            { id: "fcruddataset", title: "Redigerbar mängd" },
            { id: "fsortfilterdataset", title: "Sök och sortera" },
            { id: "fpaginatedataset", title: "Sidindelad mängd" },
            { id: "fpaginator", title: "Paginering" },
            { id: "flist", title: "Lista" },
            { id: "fdefinitionlist", title: "Definitionslista" },
        ],
    },
    {
        slug: "aterkoppling",
        title: "Återkoppling och status",
        anchors: [
            { id: "fbadge", title: "Brickor" },
            { id: "floader", title: "Snurra" },
            { id: "fprogressbar", title: "Förlopp" },
        ],
    },
    {
        slug: "wizard",
        title: "Stegvisa flöden",
        anchors: [{ id: "fwizard", title: "Wizard" }],
    },
    {
        slug: "css",
        title: "Endast CSS",
        anchors: [
            { id: "anchor", title: "Länk" },
            { id: "entrypoint", title: "Startpunkt" },
            { id: "combobox", title: "Kombinationsruta" },
            { id: "selectable-item", title: "Valbart listobjekt" },
            { id: "chip", title: "Chip" },
            { id: "close-button", title: "Stängknapp" },
            { id: "indent", title: "Indrag" },
        ],
    },
];

export function findView(slug: string): NavView | undefined {
    return views.find((view) => view.slug === slug);
}

// Slugs of every view covered by the firefox/webkit cross-browser visual
// gate (e2e/visual-cross.spec.ts). The check below keeps the list honest:
// if a view slug is renamed or removed, this fails loudly in dev and build
// instead of silently shrinking the gate.
export const crossBrowserViewSlugs: readonly string[] = [
    "start",
    "kom-igang",
    "valj-komponent",
    "tillganglighet",
    "knappar",
    "formular",
    "kalender",
    "filer",
    "ytor",
    "modaler",
    "navigation",
    "tabeller",
    "aterkoppling",
    "wizard",
    "css",
];

const viewSlugs = new Set(views.map((view) => view.slug));
for (const slug of crossBrowserViewSlugs) {
    if (!viewSlugs.has(slug)) {
        throw new Error(`Okänd vy-slug i crossBrowserViewSlugs: ${slug}`);
    }
}
