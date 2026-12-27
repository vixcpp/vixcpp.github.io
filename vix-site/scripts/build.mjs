import { readFile, writeFile, mkdir, readdir, cp, rm } from "node:fs/promises";
import { resolve, relative, dirname, join, extname } from "node:path";
import { Marked } from "marked";
import highlight from "highlight.js/lib/core";
import { renderHomepage } from "./homepage.mjs";
import { consoleMarkup, isTerminalFence } from "./terminal-markup.mjs";
import { formatSymbolReference, formatDomainReference, formatConcurrencyReference } from "./reference-model.mjs";
import c from "highlight.js/lib/languages/c";
import cpp from "highlight.js/lib/languages/cpp";
import bash from "highlight.js/lib/languages/bash";
import cmake from "highlight.js/lib/languages/cmake";
import ini from "highlight.js/lib/languages/ini";
import json from "highlight.js/lib/languages/json";
import yaml from "highlight.js/lib/languages/yaml";
import python from "highlight.js/lib/languages/python";
import lua from "highlight.js/lib/languages/lua";
import javascript from "highlight.js/lib/languages/javascript";
import { renderDownloads } from "./downloads.mjs";
import { renderHostPicker } from "./download-ui.mjs";
import { loadTechnicalStatus, renderTechnicalStatus, renderTechnicalStatusPages } from "./technical-status.mjs";
import { renderReleasePages } from "./release-pages.mjs";
import { addLocalizedSearchTerms, localizeGenerated } from "./localize-generated.mjs";
import { loadVepSnapshot, renderVepIndex } from "./vep-index.mjs";
import { loadNews, renderNewsIndex } from "./news.mjs";
import { loadSchedule, renderCurrentStable, renderSchedule, renderAnnualCycle, renderMaintenanceTimeline, renderCadence } from "./release-schedule.mjs";

const root = resolve(import.meta.dirname, "..");
const standardMigration = JSON.parse(await readFile(join(root, "content/standard-route-migration.json"), "utf8"));
if (standardMigration.version !== 1 || !Array.isArray(standardMigration.routes))
  throw new Error("Invalid Standard route migration map");
const domainMigration = JSON.parse(await readFile(join(root, "content/domain-route-migration.json"), "utf8"));
if (domainMigration.version !== 1 || !Array.isArray(domainMigration.routes))
  throw new Error("Invalid Domain route migration map");
const learningMigration = [...standardMigration.routes, ...domainMigration.routes];
const standardFamilyRoutes = new Set([
  "/docs/standard/results/", "/docs/standard/errors/", "/docs/standard/completion/",
  "/docs/standard/cancellation/", "/docs/standard/time/",
  "/docs/standard/input-output/", "/docs/standard/arguments/",
]);
const domainUnitRoutes = new Set(['files', 'process', 'network', 'concurrency', 'tls', 'http']
  .map((domain) => `/docs/domains/${domain}/`));
const learningUnitRoutes = new Set([...standardFamilyRoutes, ...domainUnitRoutes]);
const learningChapters = new Map([...learningUnitRoutes].map((route) => [route,
  learningMigration.filter((entry) => entry.destination.startsWith(`${route}#`))]));
const localeConfig = JSON.parse(await readFile(join(root, "src/i18n/locales.json"), "utf8"));
if (localeConfig.default !== "en" || Object.keys(localeConfig.locales).join() !== "en,fr" ||
    localeConfig.locales.en.prefix !== "" || localeConfig.locales.fr.prefix !== "/fr")
  throw new Error("Invalid website locale configuration");
const localeData = Object.fromEntries(await Promise.all(Object.keys(localeConfig.locales).map(async (locale) => [
  locale, JSON.parse(await readFile(join(root, `src/i18n/${locale}.json`), "utf8")),
])));
const frenchRoutes = new Set();
const publicationLabel = (value, locale) => locale === "fr" ? ({
  Decision: "Décision", Research: "Recherche", Evolution: "Évolution", Qualification: "Qualification",
  Process: "Processus", Report: "Rapport", Release: "Version", Project: "Projet",
  "Toolchain performance": "Performances de la chaîne d’outils", Packages: "Paquets",
  "Network, TLS and HTTP": "Network, TLS et HTTP", Network: "Réseau", Toolchain: "Chaîne d’outils",
  Registry: "Registre", Files: "Fichiers",
})[value] || value : value;
const publicationDate = (value, locale) => locale === "fr"
  ? new Intl.DateTimeFormat("fr-FR", { timeZone: "UTC", year: "numeric", month: "long", day: "numeric" }).format(new Date(`${value}T00:00:00Z`))
  : value;
function localizedRoute(route, locale) {
  const prefix = localeConfig.locales[locale].prefix;
  return prefix ? (route === "/" ? `${prefix}/` : `${prefix}${route}`) : route;
}
function localizedHref(href, locale) {
  if (locale !== "fr" || !href.startsWith("/") || href.startsWith("//")) return href;
  const match = href.match(/^([^?#]*)(.*)$/);
  return frenchRoutes.has(match[1]) ? `${localizedRoute(match[1], locale)}${match[2]}` : href;
}
function englishFallback(href, locale) {
  return locale === "fr" && href.startsWith("/") && !href.startsWith("/fr/") &&
    !frenchRoutes.has(href.split(/[?#]/, 1)[0])
    ? ` hreflang="en" title="${esc(localeData.fr.ui.englishPage)}"` : "";
}
function localizeContentLinks(html, locale) {
  return locale === "fr" ? html.replace(/(<a\b[^>]*\bhref=")(\/[^\"]*)(")/g,
    (_, before, href, after) => `${before}${localizedHref(href, locale)}${after}${englishFallback(href, locale)}`) : html;
}
const pagesRoot = join(root, "content/pages");
const docsRoot = join(root, "src/content/docs");
const engineeringManifest = JSON.parse(await readFile(join(root, "content/engineering-publications.json"), "utf8"));
if (engineeringManifest.version !== 1 || !Array.isArray(engineeringManifest.publications))
  throw new Error("Invalid Engineering publication manifest");
const engineeringPublications = new Map();
for (const item of engineeringManifest.publications) {
  if (!item.route?.startsWith("/engineering/") || !/^\d{4}-\d{2}-\d{2}$/.test(item.published) ||
      (item.updated && (!/^\d{4}-\d{2}-\d{2}$/.test(item.updated) || item.updated < item.published)) ||
      !item.type || !item.topic || engineeringPublications.has(item.route))
    throw new Error(`Invalid or duplicate Engineering publication: ${item.route}`);
  engineeringPublications.set(item.route, item);
}
const publication = JSON.parse(await readFile(join(root, "content/docs-publication.json"), "utf8"));
if (publication.version !== 1 || !Array.isArray(publication.published) ||
    !Array.isArray(publication.references) || publication.draftRoot !== "_drafts" ||
    Object.keys(publication).sort().join() !== "draftRoot,published,references,version" ||
    publication.references.some((entry) => !entry ||
      Object.keys(entry).sort().join() !== "inventory,sourceTree" ||
      typeof entry.sourceTree !== "string" || typeof entry.inventory !== "string" ||
      !validSourcePath(`${entry.sourceTree}/index.md`, ".md") ||
      !entry.sourceTree.startsWith("reference/") ||
      !validSourcePath(entry.inventory, ".json") ||
      !entry.inventory.startsWith("content/")))
  throw new Error("Invalid documentation publication manifest");
const references = await Promise.all(publication.references.map(async ({ sourceTree, inventory }) => ({
  sourceTree,
  routePrefix: `/docs/${sourceTree}/`,
  inventory: JSON.parse(await readFile(join(root, inventory), "utf8")),
})));
const filesRoute = "/docs/domains/files/";
const filesReferenceRoute = "/docs/reference/files/";
const filesApi = references.find((entry) => entry.sourceTree === "reference/files")?.inventory;
if (!filesApi) throw new Error("The published Files reference inventory is missing");
const referenceSymbols = references.flatMap((entry) => entry.inventory.symbols);
const symbolLinks = new Map();
function symbolAlias(label, route) {
  if (!symbolLinks.has(label)) symbolLinks.set(label, route);
  else if (symbolLinks.get(label) !== route) symbolLinks.set(label, null);
}
for (const symbol of referenceSymbols) {
  const { qualifiedName, kind, route } = symbol;
  symbolAlias(qualifiedName, route);
  const tail = qualifiedName.split("::").at(-1);
  if (["type", "enum"].includes(kind)) symbolAlias(tail, route);
  if (kind === "function") {
    symbolAlias(`${tail}()`, route);
    symbolAlias(`${qualifiedName}()`, route);
  }
  if (["method", "factory", "operator", "constructor", "destructor"].includes(kind)) {
    const parent = symbol.parent.split("::").at(-1);
    symbolAlias(`${parent}::${tail}()`, route);
    symbolAlias(`${qualifiedName}()`, route);
    if (kind === "method") symbolAlias(`${tail}()`, route);
  }
  if (kind === "error") symbolAlias(`errors::${tail}`, route);
  if (kind === "enumerator") symbolAlias(`${symbol.parent.split("::").at(-1)}::${tail}`, route);
}
const standardTypeRoutes = new Map([
  ["vix::Result", "/docs/reference/standard/types/result/"],
  ["Result<T>", "/docs/reference/standard/types/result/"],
  ["Result", "/docs/reference/standard/types/result/"],
  ["Result<void>", "/docs/reference/standard/types/result-void/"],
  ["Completion", "/docs/reference/standard/types/completion/"],
  ["vix::Error", "/docs/reference/standard/types/error/"],
  ["vix::ErrorIdentity", "/docs/reference/standard/types/erroridentity/"],
  ["vix::WallInstant", "/docs/reference/standard/types/wallinstant/"],
]);
for (const [label, route] of standardTypeRoutes) symbolLinks.set(label, route);
for (const [label, route] of [
  ["value()", "/docs/reference/standard/types/result/#value"],
  ["take()", "/docs/reference/standard/types/result/#take"],
  ["error()", "/docs/reference/standard/types/result/#error"],
  ["with_context()", "/docs/reference/standard/types/error/#with-context"],
  ["cause()", "/docs/reference/standard/types/error/#cause"],
  ["message()", "/docs/reference/standard/types/error/#message"],
  ["contexts()", "/docs/reference/standard/types/error/#contexts"],
]) symbolLinks.set(label, route);
function signatureLinksFor(reference) {
  const routes = new Map(reference.inventory.symbols
    .filter((item) => item.kind === "type" || item.kind === "enum")
    .flatMap((item) => [[item.qualifiedName, item.route], [item.qualifiedName.split("::").at(-1), item.route]]));
  if (reference.routePrefix === filesReferenceRoute) {
    routes.set("vix::Result", "/docs/standard/results/");
    for (const label of ["vix::Error", "vix::ErrorIdentity", "ErrorIdentity"])
      routes.set(label, "/docs/standard/errors/");
    routes.set("vix::WallInstant", "/docs/standard/time/");
  } else {
    for (const [label, route] of standardTypeRoutes) routes.set(label, route);
  }
  const pattern = new RegExp(
    `(?<![A-Za-z0-9_:])(${[...routes.keys()]
      .sort((a, b) => b.length - a.length)
      .map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
      .join("|")})(?![A-Za-z0-9_:])`, "g",
  );
  return { routes, pattern };
}
const signatureLinks = new Map(references.map((reference) => [reference.routePrefix, signatureLinksFor(reference)]));
function linkSignatureTypes(html, { routes, pattern }) {
  return html.split(/(<[^>]+>)/g).map((part, index) => index % 2 ? part :
    part.replace(pattern, (name) => `<a href="${esc(routes.get(name))}">${name}</a>`)).join("");
}
const contextSymbolLinks = {
  "opening-files": { "close": "types/file/close", "is_open": "types/file/is_open", "create_new": "types/openoptions/create_new", "existing": "types/openoptions/existing", "open_or_create": "types/openoptions/open_or_create", "truncate_existing": "types/openoptions/truncate_existing", "create_or_truncate": "types/openoptions/create_or_truncate", "append_existing": "types/openoptions/append_existing", "append_or_create": "types/openoptions/append_or_create" },
  "reading-files": { "close": "types/file/close" },
  "writing-files": { "close": "types/file/close", "create_new": "types/writeoptions/create_new", "replace_existing": "types/writeoptions/replace_existing", "create_or_replace": "types/writeoptions/create_or_replace" },
  "streaming-io": { "close": "types/file/close" },
  "file-positioning": { "close": "types/file/close" },
  "directories": { "close": "types/directoryiterator/close", "is_open": "types/directoryiterator/is_open" },
  "copying-and-renaming": { "create_new": "types/copyoptions/create_new", "replace_existing": "types/copyoptions/replace_existing", "create_or_replace": "types/copyoptions/create_or_replace" },
};
const out = join(root, "dist");
const origin = "https://vixcpp.com";
for (const [name, grammar] of Object.entries({
  c,
  cpp,
  bash,
  cmake,
  ini,
  json,
  yaml,
  python,
  lua,
  javascript,
}))
  highlight.registerLanguage(name, grammar);
const codeLanguages = {
  c: "c",
  cpp: "cpp",
  "c++": "cpp",
  cxx: "cpp",
  sh: "bash",
  shell: "bash",
  bash: "bash",
  cmake: "cmake",
  toml: "ini",
  ini: "ini",
  json: "json",
  yaml: "yaml",
  yml: "yaml",
  py: "python",
  python: "python",
  lua: "lua",
  js: "javascript",
  javascript: "javascript",
};
const codeLabels = {
  cpp: "C++", "c++": "C++", cxx: "C++", c: "C", sh: "Shell", shell: "Shell",
  bash: "Bash", console: "Terminal", terminal: "Terminal", text: "Text",
  plaintext: "Text", txt: "Text", toml: "TOML", json: "JSON", yaml: "YAML",
  yml: "YAML", cmake: "CMake", python: "Python", py: "Python",
  javascript: "JavaScript", js: "JavaScript", lua: "Lua", ini: "INI",
};
const sections = [
  ["Learn", "/learn/"],
  ["Documentation", "/docs/"],
  ["Engineering", "/engineering/"],
  ["Downloads", "/downloads/"],
  ["Releases", "/releases/"],
  ["Community", "/community/"],
  ["News", "/news/"],
];
// The navigation is also the publication manifest for the Files domain.
// Add new pages here before publishing them; other src/content drafts stay private.
const filesChapters = [
  ["Introduction", [
    ["Overview", ""],
    ["Getting started", "getting-started"],
  ]],
  ["Core concepts", [
    ["Paths", "paths"],
    ["Resource ownership", "resource-ownership"],
    ["Error handling", "error-handling"],
  ]],
  ["File operations", [
    ["Opening files", "opening-files"],
    ["Reading files", "reading-files"],
    ["Writing files", "writing-files"],
    ["Streaming I/O", "streaming-io"],
    ["File positioning", "file-positioning"],
  ]],
  ["Filesystem operations", [
    ["Metadata", "metadata"],
    ["Directories", "directories"],
    ["Copying and renaming", "copying-and-renaming"],
    ["Removing files and directories", "removing"],
  ]],
  ["Engineering considerations", [
    ["Concurrency and consistency", "concurrency-and-consistency"],
    ["Security considerations", "security"],
    ["Memory and performance", "memory-and-performance"],
  ]],
  ["Technical reference", [
    ["Platform support", "platform-support"],
    ["Guarantees and limitations", "guarantees-and-limitations"],
    ["API reference", "api-reference"],
  ]],
];

const filesPages = filesChapters.flatMap(([, entries]) => entries);
const filesPageRoute = (slug) => slug ? `${filesRoute}${slug}/` : filesRoute;
const filesNavigation = filesChapters.map(([label, entries]) => [
  label,
  null,
  entries.map(([name, slug]) => [name, filesPageRoute(slug)]),
]);
const concurrencyRoute = "/docs/domains/concurrency/";
const concurrencyChapters = [
  ["Introduction", [["Overview", ""], ["Getting started", "getting-started"]]],
  ["Execution and work", [["Execution model", "execution-model"], ["Work and results", "work-and-results"], ["Capacity and shutdown", "capacity-and-shutdown"], ["Cancellation and deadlines", "cancellation-deadlines"]]],
  ["Correctness and resources", [["Notifications", "notifications"], ["Ownership and synchronization", "ownership-and-synchronization"], ["Memory and resources", "memory-and-resources"], ["Correctness and troubleshooting", "correctness-and-troubleshooting"]]],
  ["Examples and reference", [["Practical examples", "practical-examples"], ["Results and notifications", "results-and-notifications"], ["Guarantees and limitations", "guarantees-and-limitations"], ["Platform support", "platform-support"], ["API reference", "api-reference"]]],
];
const concurrencyNavigation = concurrencyChapters.map(([label, entries]) => [
  label, null, entries.map(([name, slug]) => [name, slug ? `${concurrencyRoute}${slug}/` : concurrencyRoute]),
]);
const processRoute = "/docs/domains/process/";
const processNavigation = [
  ["Overview", processRoute],
  ["Getting started", `${processRoute}getting-started/`],
  ["Executables and arguments", `${processRoute}executables-and-arguments/`],
  ["Environment and working directory", `${processRoute}environment-and-directory/`],
  ["Standard streams and pipes", `${processRoute}streams-and-pipes/`],
  ["Waiting and outcomes", `${processRoute}waiting-and-outcomes/`],
  ["Cancellation and deadlines", `${processRoute}cancellation-and-deadlines/`],
  ["Termination and cleanup", `${processRoute}termination-and-cleanup/`],
  ["Ownership and thread safety", `${processRoute}ownership-and-thread-safety/`],
  ["Platform and security", `${processRoute}platform-security/`],
  ["Guarantees and limitations", `${processRoute}guarantees-and-limitations/`],
  ["Troubleshooting", `${processRoute}troubleshooting/`],
  ["API reference", `${processRoute}api-reference/`],
];
const httpRoute = "/docs/domains/http/";
const httpNavigation = [
  ["Overview", httpRoute],
  ["Getting started", `${httpRoute}getting-started/`],
  ["Authenticated HTTP", `${httpRoute}https-getting-started/`],
  ["Protocol model", `${httpRoute}protocol-model/`],
  ["Messages and headers", `${httpRoute}messages-and-headers/`],
  ["Framing and limits", `${httpRoute}framing-and-limits/`],
  ["Sessions and execution", `${httpRoute}sessions-and-execution/`],
  ["Persistence and streaming", `${httpRoute}persistence-and-streaming/`],
  ["Streaming example", `${httpRoute}streaming-example/`],
  ["HTTPS and security", `${httpRoute}https-and-security/`],
  ["Protocol security", `${httpRoute}protocol-security/`],
  ["Cancellation and deadlines", `${httpRoute}cancellation-and-deadlines/`],
  ["Shutdown and closure", `${httpRoute}shutdown-and-closure/`],
  ["Ownership and concurrency", `${httpRoute}ownership-and-concurrency/`],
  ["Interoperability and platform", `${httpRoute}interoperability-and-platform/`],
  ["Errors and troubleshooting", `${httpRoute}errors-and-troubleshooting/`],
  ["Production considerations", `${httpRoute}production-considerations/`],
  ["API reference", `${httpRoute}api-reference/`],
];

const tlsRoute = "/docs/domains/tls/";
const tlsNavigation = [
  ["Overview", tlsRoute],
  ["Getting started", `${tlsRoute}getting-started/`],
  ["Security model", `${tlsRoute}security-model/`],
  ["Configuration and trust", `${tlsRoute}configuration-and-trust/`],
  ["Certificates and identity", `${tlsRoute}certificates-and-identity/`],
  ["Peer identity and SNI", `${tlsRoute}peer-identity-and-sni/`],
  ["Handshake and lifecycle", `${tlsRoute}handshake-and-lifecycle/`],
  ["Secure streams", `${tlsRoute}secure-streams/`],
  ["Message framing", `${tlsRoute}message-framing/`],
  ["Resources and performance", `${tlsRoute}resources-and-performance/`],
  ["Cancellation and deadlines", `${tlsRoute}cancellation-and-deadlines/`],
  ["Interruption and recovery", `${tlsRoute}interruption-and-recovery/`],
  ["Shutdown and truncation", `${tlsRoute}shutdown-and-truncation/`],
  ["Ownership and concurrency", `${tlsRoute}ownership-and-concurrency/`],
  ["Provider and platform", `${tlsRoute}provider-and-platform/`],
  ["Production considerations", `${tlsRoute}production-considerations/`],
  ["Guarantees and limitations", `${tlsRoute}guarantees-and-limitations/`],
  ["Troubleshooting", `${tlsRoute}troubleshooting/`],
  ["API reference", `${tlsRoute}api-reference/`],
];

const networkRoute = "/docs/domains/network/";
const networkNavigation = [
  ["Overview", networkRoute],
  ["Getting started", `${networkRoute}getting-started/`],
  ["Addresses and endpoints", `${networkRoute}addresses-and-endpoints/`],
  ["Providers and progress", `${networkRoute}providers-and-progress/`],
  ["Connections and listeners", `${networkRoute}connections-and-listeners/`],
  ["Client and server", `${networkRoute}client-and-server/`],
  ["Streams and framing", `${networkRoute}streams-and-framing/`],
  ["Operation outcomes", `${networkRoute}operation-outcomes/`],
  ["Cancellation and deadlines", `${networkRoute}cancellation-and-deadlines/`],
  ["Ownership and concurrency", `${networkRoute}ownership-and-concurrency/`],
  ["Shutdown and cleanup", `${networkRoute}shutdown-and-cleanup/`],
  ["Resource limits", `${networkRoute}resource-limits/`],
  ["Security", `${networkRoute}security/`],
  ["Guarantees and limitations", `${networkRoute}guarantees-and-limitations/`],
  ["Platform support", `${networkRoute}platform-support/`],
  ["Troubleshooting", `${networkRoute}troubleshooting/`],
  ["API reference", `${networkRoute}api-reference/`],
];
function domainChapterNavigation(nodes, route) {
  return nodes.flatMap(([label, href, children = []]) => {
    if (href === route) return [];
    const nested = domainChapterNavigation(children, route);
    const chapter = href && href.startsWith(route) && href !== `${route}api-reference/`
      ? `${route}#${href.slice(route.length).split('/')[0]}` : href;
    return [[label, chapter, nested]];
  });
}
function referenceNavigation({ routePrefix, inventory }) {
  return [
    ["Overview", routePrefix],
    ["Functions", `${routePrefix}functions/`, inventory.symbols.filter((item) => item.kind === "function").map((item) => [item.qualifiedName.split("::").at(-1), item.route])],
    ["Types", `${routePrefix}types/`, inventory.symbols.filter((item) => item.kind === "type").map((type) => [
      type.qualifiedName.split("::").at(-1), type.route,
      inventory.symbols.filter((item) => item.route.startsWith(type.route) && item.route !== type.route && item.kind !== "enumerator")
        .map((item) => [item.qualifiedName.split("::").at(-1), item.route]),
    ])],
    ["Enumerations", `${routePrefix}enums/`, inventory.symbols.filter((item) => item.kind === "enum").map((item) => [item.qualifiedName.split("::").at(-1), item.route])],
    ["Errors", `${routePrefix}errors/`, inventory.symbols.filter((item) => item.kind === "error").map((item) => [item.qualifiedName.split("::").at(-1), item.route])],
  ].filter(([label, , entries]) => label === "Overview" || label === "Types" || entries.length);
}
const filesReferenceSequence = [
  ["Files API reference", filesReferenceRoute],
  ["Functions", `${filesReferenceRoute}functions/`],
  ...filesApi.symbols.filter((item) => item.kind === "function").map((item) => [item.qualifiedName, item.route]),
  ["Types", `${filesReferenceRoute}types/`],
  ...filesApi.symbols.filter((item) => item.kind === "type").flatMap((type) => [
    [type.qualifiedName, type.route],
    ...filesApi.symbols.filter((item) => item.route.startsWith(type.route) && item.route !== type.route && item.kind !== "enumerator").map((item) => [item.qualifiedName, item.route]),
  ]),
  ["Enumerations", `${filesReferenceRoute}enums/`],
  ...filesApi.symbols.filter((item) => item.kind === "enum").map((item) => [item.qualifiedName, item.route]),
  ["Errors", `${filesReferenceRoute}errors/`],
  ...filesApi.symbols.filter((item) => item.kind === "error").map((item) => [item.qualifiedName, item.route]),
];

const docGroups = [
  ["Getting started", [
    ["Overview", "/docs/"],
    ["Installation", "/docs/installation/", [
      ["Linux", "/docs/installation/linux/"],
      ["macOS", "/docs/installation/macos/"],
      ["Windows", "/docs/installation/windows/"],
      ["Release verification", "/docs/installation/verification/"],
      ["Migration", "/docs/installation/migration/", [["Vix 2 to Vix 3", "/docs/installation/migration/v2-to-v3/"]]],
    ]],
    ["First program", "/learn/first-program/"],
    ["First project", "/learn/first-project/"],
  ]],
  [
    "Standard",
    [
      ["Overview", "/docs/standard/"],
      ["Results", "/docs/standard/results/", [
        ["Success and failure", "/docs/standard/results/#success-and-failure"],
        ["Returning results", "/docs/standard/results/#returning-results"],
        ["Inspecting results", "/docs/standard/results/#inspecting-results"],
        ["Results without values", "/docs/standard/results/#result-void"],
        ["Ownership", "/docs/standard/results/#ownership"],
        ["Moving and consuming", "/docs/standard/results/#moving-and-consuming"],
        ["Error propagation", "/docs/standard/results/#error-propagation"],
        ["Composing operations", "/docs/standard/results/#composing-operations"],
        ["Contract violations", "/docs/standard/results/#contract-violations"],
        ["Exceptions and types", "/docs/standard/results/#exceptions-and-types"],
        ["C++ interoperability", "/docs/standard/results/#interoperability"],
        ["Thread safety", "/docs/standard/results/#thread-safety"],
        ["Memory and performance", "/docs/standard/results/#memory-and-performance"],
        ["Practical patterns", "/docs/standard/results/#practical-patterns"],
        ["Guarantees and limitations", "/docs/standard/results/#guarantees-and-limitations"],
      ]],
      ["Errors", "/docs/standard/errors/", [
        ["Understanding errors", "/docs/standard/errors/#understanding"],
        ["Identities", "/docs/standard/errors/#identities"],
        ["Defining domains", "/docs/standard/errors/#defining-domains"],
        ["Creating errors", "/docs/standard/errors/#creating"],
        ["Comparing and handling", "/docs/standard/errors/#handling"],
        ["Error messages", "/docs/standard/errors/#messages"],
        ["Context and causes", "/docs/standard/errors/#context-and-causes"],
        ["Propagation and enrichment", "/docs/standard/errors/#propagation-and-enrichment"],
        ["Ownership and lifetime", "/docs/standard/errors/#ownership-and-lifetime"],
        ["Copying and moving", "/docs/standard/errors/#copying-and-moving"],
        ["Reporting errors", "/docs/standard/errors/#reporting"],
        ["C++ interoperability", "/docs/standard/errors/#interoperability"],
        ["Thread safety", "/docs/standard/errors/#thread-safety"],
        ["Memory and performance", "/docs/standard/errors/#memory-and-performance"],
        ["Practical patterns", "/docs/standard/errors/#practical-patterns"],
        ["Guarantees and limitations", "/docs/standard/errors/#guarantees-and-limitations"],
      ]],
      ["Completion", "/docs/standard/completion/", [
        ["Terminal outcomes", "/docs/standard/completion/#terminal-outcomes"],
        ["Values and ownership", "/docs/standard/completion/#values-and-ownership"],
        ["Without a value", "/docs/standard/completion/#without-values"],
        ["Result conversion", "/docs/standard/completion/#result-conversion"],
        ["Propagation and composition", "/docs/standard/completion/#propagation"],
        ["Operation lifecycle", "/docs/standard/completion/#operation-lifecycle"],
        ["Exceptions and contracts", "/docs/standard/completion/#exceptions-and-contracts"],
        ["Concurrency and cost", "/docs/standard/completion/#concurrency-and-cost"],
        ["Practical patterns", "/docs/standard/completion/#practical-patterns"],
        ["Guarantees and limitations", "/docs/standard/completion/#guarantees-and-limitations"],
      ]],
      ["Cancellation", "/docs/standard/cancellation/", [
        ["Request and observation", "/docs/standard/cancellation/#request-and-observation"],
        ["Cooperative work", "/docs/standard/cancellation/#cooperative-work"],
        ["Propagation and policy", "/docs/standard/cancellation/#propagation-and-policy"],
        ["Lifetime and concurrency", "/docs/standard/cancellation/#lifetime-and-concurrency"],
        ["Cost and limits", "/docs/standard/cancellation/#cost-and-limits"],
        ["Callbacks and lifetime", "/docs/standard/cancellation/#callbacks"],
      ]],
      ["Time", "/docs/standard/time/", [
        ["Clocks", "/docs/standard/time/#clocks"],
        ["Deadlines", "/docs/standard/time/#deadlines"],
      ]],
      ["Input and output", "/docs/standard/input-output/", [
        ["Print", "/docs/standard/input-output/#print"],
        ["Input", "/docs/standard/input-output/#input"],
      ]],
      ["Arguments", "/docs/standard/arguments/", [
        ["Validation", "/docs/standard/arguments/#validation"],
      ]],
    ],
  ],
  [
    "Domains",
    [
      ["Overview", "/docs/domains/"],
      ["Files", filesRoute, domainChapterNavigation(filesNavigation, filesRoute)],
      ["Process", processRoute, domainChapterNavigation(processNavigation, processRoute)],
      ["Network", networkRoute, domainChapterNavigation(networkNavigation, networkRoute)],
      ["Concurrency", concurrencyRoute, domainChapterNavigation(concurrencyNavigation, concurrencyRoute)],
      ["TLS", tlsRoute, domainChapterNavigation(tlsNavigation, tlsRoute)],
      ["HTTP", httpRoute, domainChapterNavigation(httpNavigation, httpRoute)],
    ],
  ],
  [
    "Toolchain",
    [
      ["Overview", "/docs/toolchain/"],
      ["Build system", "/docs/toolchain/build-system/"],
      [
        "Commands",
        "/docs/toolchain/commands/",
        [
          "global",
          "new",
          "init",
          "build",
          "run",
          "dev",
          "test",
          "fmt",
          "add",
          "remove",
          "install",
          "update",
          "publish",
          "plugin",
          "upgrade",
        ].map((command) => [command, `/docs/toolchain/commands/${command}/`]),
      ],
      [
        "Project and package files",
        "/docs/toolchain/manifests/",
        [
          ["vix.toml", "/docs/toolchain/manifests/vix-toml/"],
          ["vix.lock", "/docs/toolchain/manifests/vix-lock/"],
          ["vix.package.toml", "/docs/toolchain/manifests/vix-package-toml/"],
          ["vix.plugin.toml", "/docs/toolchain/manifests/vix-plugin-toml/"],
          ["registries.toml", "/docs/toolchain/manifests/registries-toml/"],
          ["publishing.toml", "/docs/toolchain/manifests/publishing-toml/"],
        ],
      ],
      ["Dependencies", "/docs/toolchain/dependencies/"],
      ["Distributions and SDK discovery", "/docs/toolchain/distributions/"],
      ["Registry", "/docs/toolchain/registry/"],
      ["Plugins", "/docs/toolchain/plugins/"],
      ["Diagnostics", "/docs/diagnostics/", [
        ["Classification", "/docs/diagnostics/classification/"],
        ["Presentation", "/docs/diagnostics/presentation/"],
      ]],
      ["Platform support", "/docs/platforms/"],
    ],
  ],
  [
    "Specifications",
    [
      ["Overview", "/docs/specifications/"],
      [
        "Reference",
        "/docs/reference/",
        [["Coverage inventory", "/docs/reference/coverage/"],
          ...references.map((reference) => [reference.sourceTree.split("/").at(-1).replace(/^./, (letter) => letter.toUpperCase()), null, referenceNavigation(reference)])],
      ],
    ],
  ],
  ["Project", [
    ["Project policies", "/docs/project/", [
      ["Versioning", "/docs/project/versioning/"],
      ["Compatibility", "/docs/project/compatibility/"],
      ["Maintenance", "/docs/project/maintenance/"],
    ]],
    ["Known issues and limitations", "/docs/statuses/", [
      ["Status definitions", "/docs/statuses/definitions/"],
    ]],
  ]],
];
const esc = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const metadataMarkdown = new Marked({ gfm: true });
function plainHtml(html) {
  return html
    .replace(/<\/(?:p|h[1-6]|li|tr|td|th|blockquote)>|<br\s*\/?\s*>/gi, " ")
    // Strip rendered Markdown elements while retaining C++ template text such as <T>.
    .replace(/<\/?(?:a|abbr|b|blockquote|br|code|del|div|em|h[1-6]|hr|i|img|input|kbd|li|ol|p|pre|s|span|strong|sub|sup|table|tbody|td|th|thead|tr|u|ul)(?:\s[^<>]*?)?\s*\/?>/gi, "")
    .replace(/&(?:amp|lt|gt|quot|apos|nbsp|#(?:x[0-9a-f]+|[0-9]+));/gi, (entity) => {
      const name = entity.slice(1, -1).toLowerCase();
      if (name.startsWith("#")) {
        const hex = name[1] === "x";
        const code = Number.parseInt(name.slice(hex ? 2 : 1), hex ? 16 : 10);
        return Number.isFinite(code) && code >= 0 && code <= 0x10ffff
          ? String.fromCodePoint(code) : entity;
      }
      return { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " }[name];
    })
    .replace(/\s+/g, " ")
    .trim();
}
const plainInline = (value) => plainHtml(metadataMarkdown.parseInline(String(value)));
const plain = (value) => plainHtml(metadataMarkdown.parse(
  String(value).replace(/```[\s\S]*?```/g, " "),
));
function searchSections(html, headings) {
  const matches = [...html.matchAll(/<h([2-4])\b[^>]*\bid="([^"]+)"[^>]*>[\s\S]*?<\/h\1>/g)];
  return matches.map((match, index) => ({
    id: match[2],
    label: headings.find((heading) => heading.id === match[2])?.label || plainHtml(match[0]).replace(/\s*#$/, ""),
    text: plainHtml(html.slice(match.index + match[0].length, matches[index + 1]?.index ?? html.length)).slice(0, 8000),
  }));
}
function descriptionOf(source) {
  const value = plain(source.replace(/^#\s+.+$/m, ""));
  if (value.length <= 180) return value;
  const prefix = value.slice(0, 179);
  const boundary = prefix.lastIndexOf(" ");
  return `${prefix.slice(0, boundary > 110 ? boundary : 179).trimEnd()}…`;
}

async function walk(dir) {
  const found = [];
  for (const item of await readdir(dir, { withFileTypes: true })) {
    const path = join(dir, item.name);
    if (item.isDirectory()) found.push(...(await walk(path)));
    else if (extname(path) === ".md") found.push(path);
  }
  return found.sort();
}
function routeOf(file, sourceRoot = pagesRoot, prefix = "/") {
  const path = relative(sourceRoot, file)
    .replaceAll("\\", "/")
    .replace(/\.md$/, "")
    .replace(/(^|\/)index$/, "")
    .replace(/\/$/, "");
  return path ? `${prefix}${path}/` : prefix;
}
function docsRoute(file) {
  const path = relative(docsRoot, file).replaceAll("\\", "/");
  if (path.startsWith("learn/")) return routeOf(file, join(docsRoot, "learn"), "/learn/");
  return routeOf(file, docsRoot, "/docs/");
}
function validSourcePath(path, suffix) {
  return typeof path === "string" && path.endsWith(suffix) &&
    !path.startsWith("/") && !path.includes("\\") &&
    path.split("/").every((segment) => segment && segment !== "." && segment !== "..");
}

// The manifest controls publication; navigation only controls discovery.
async function collectPages() {
  const byRoute = new Map();
  const publishedSources = new Set();
  if (publication.version !== 1 || !Array.isArray(publication.published) ||
      !Array.isArray(publication.references) || publication.draftRoot !== "_drafts" ||
      Object.keys(publication).sort().join() !== "draftRoot,published,references,version") {
    throw new Error("Invalid documentation publication manifest");
  }
  function register(route, file) {
    if (byRoute.has(route)) throw new Error(`Duplicate route ${route}: ${byRoute.get(route)} and ${file}`);
    byRoute.set(route, file);
  }
  for (const source of publication.published) {
    if (!validSourcePath(source, ".md") || source.startsWith("_drafts/"))
      throw new Error(`Invalid published documentation path: ${source}`);
    const file = join(docsRoot, source);
    if (publishedSources.has(file)) throw new Error(`Duplicate published source: ${source}`);
    publishedSources.add(file);
    try { await readFile(file, "utf8"); }
    catch { throw new Error(`Missing published documentation source: ${source}`); }
    register(docsRoute(file), file);
  }
  for (const entry of learningMigration) {
    const base = entry.destination.split('#')[0];
    if (!learningUnitRoutes.has(base) || !entry.source.startsWith(base) ||
        !validSourcePath(entry.englishSource, '.md') ||
        !validSourcePath(entry.frenchSource, '.md'))
      throw new Error(`Invalid learning chapter source: ${entry.source}`);
    const file = join(docsRoot, entry.englishSource);
    if (docsRoute(file) !== entry.source || publishedSources.has(file))
      throw new Error(`Learning chapter is also a published page or has the wrong route: ${entry.source}`);
    publishedSources.add(file);
    try { await readFile(file, 'utf8'); }
    catch { throw new Error(`Missing learning chapter source: ${entry.englishSource}`); }
  }
  const referenceTrees = new Set();
  for (const { sourceTree, inventory } of publication.references) {
    if (referenceTrees.has(sourceTree))
      throw new Error(`Invalid or duplicate reference inventory: ${inventory}`);
    referenceTrees.add(sourceTree);
    const dir = join(docsRoot, sourceTree);
    const files = await walk(dir).catch(() => { throw new Error(`Missing published reference tree: ${sourceTree}`); });
    if (!files.length || !files.includes(join(dir, "index.md")))
      throw new Error(`Published reference tree needs an index.md: ${sourceTree}`);
    for (const file of files) {
      if (publishedSources.has(file)) throw new Error(`Published source listed twice: ${file}`);
      publishedSources.add(file);
      register(docsRoute(file), file);
    }
  }
  for (const file of await walk(pagesRoot)) {
    const route = routeOf(file);
    if (route.startsWith("/docs/") || route.startsWith("/learn/"))
      throw new Error(`Technical documentation remains in content/pages: ${file}`);
    register(route, file);
  }
  for (const file of await walk(docsRoot)) {
    if (relative(docsRoot, file).startsWith("_drafts/")) continue;
    if (!publishedSources.has(file)) throw new Error(`Unclassified documentation source: ${file}`);
  }
  for (const file of publishedSources) {
    let section = dirname(file);
    while (section !== docsRoot) {
      if (!publishedSources.has(join(section, "index.md")))
        throw new Error(`Published section lacks an index.md: ${section}`);
      section = dirname(section);
    }
  }
  for (const reference of references) {
    for (const symbol of reference.inventory.symbols) {
      const route = symbol.route.split("#")[0];
      if (!route.startsWith(reference.routePrefix) || !byRoute.has(route))
        throw new Error(`Reference identity has no published page: ${symbol.qualifiedName} -> ${route}`);
    }
  }
  const pages = [];
  for (const [route, file] of [...byRoute].sort(([a], [b]) => a.localeCompare(b, "en"))) {
    let source;
    try {
      source = await readFile(file, "utf8");
    } catch (error) {
      throw new Error(`Cannot read published page ${route}: ${file}`, { cause: error });
    }
    const heading = source.match(/^#\s+(.+)$/m)?.[1]?.trim();
    if (!heading) throw new Error(`Missing first-level heading: ${file}`);
    const title = plainInline(heading);
    if (!title) throw new Error(`Empty first-level heading: ${file}`);
    if (route !== "/downloads/" && !source.replace(/^#\s+.+$/m, "").trim())
      throw new Error(`Empty published page: ${file}`);
    pages.push({ route, file, source, title });
  }
  return pages;
}

function links(current, locale = "en", entries = sections) {
  return entries
    .map(
      ([label, href]) =>
        `<a href="${localizedHref(href, locale)}"${englishFallback(href, locale)}${current === href || (href !== "/" && current.startsWith(href)) ? ' aria-current="page"' : ""}>${esc(localeData[locale].navigation[label] || label)}</a>`,
    )
    .join("");
}
// Navigation nodes have the shape [label, route | null, children?].
// A null route denotes a group, not a page. Recursion keeps navigation and
// Previous/Next in the same order, regardless of the depth of the tree.
function docItems(available) {
  const filter = ([label, href, children]) => {
    const diagnosticCategories = {
      C: "Compilation", L: "Linking", R: "Runtime", B: "Build",
      M: "Manifest", P: "Packages", G: "Acquisition and Registry",
      T: "Toolchain", A: "Arguments",
    };
    const diagnosticGroups = href === "/docs/diagnostics/"
      ? Object.entries(diagnosticCategories).map(([prefix, name]) => [
          name, null, [...available]
            .filter((path) => new RegExp(`^/docs/diagnostics/${prefix}\\d{4}/$`).test(path))
            .sort()
            .map((path) => [path.split("/")[3], path]),
        ])
      : [];
    const candidates = [...(children ?? []), ...diagnosticGroups];
    const nested = candidates.map(filter).filter(Boolean);
    const visibleHref = href && (available.has(href) ||
      (learningUnitRoutes.has(href.split('#', 1)[0]) && available.has(href.split('#', 1)[0]))) ? href : null;
    return visibleHref || nested.length ? [label, visibleHref, nested] : null;
  };
  return docGroups
    .map(([group, entries]) => [group, entries.map(filter).filter(Boolean)])
    .filter(([, entries]) => entries.length);
}

function containsRoute([, href, children], current) {
  return href === current || (href && href !== "/docs/" && current.startsWith(href)) || children.some((child) => containsRoute(child, current));
}

function navigationSequence(groups) {
  const flatten = ([label, href, children]) => [
    ...(href ? [[label, href]] : []),
    ...children.flatMap(flatten),
  ];
  const sequence = groups.flatMap(([, items]) => items.flatMap(flatten))
    .filter(([, route]) => !route.includes('#') && !/^\/docs\/domains\/[^/]+\/api-reference\/$/.test(route));
  const seen = new Set();
  for (const [, route] of sequence) {
    if (seen.has(route)) throw new Error(`Duplicate navigation route: ${route}`);
    seen.add(route);
  }
  return sequence;
}

function sidebar(current, available, locale = "en") {
  const groups = docItems(available);
  const ui = localeData[locale].ui;
  const labelFor = (label) => localeData[locale].sidebar[label] || label;
  const item = (node, parentKey) => {
    const [label, href, children] = node;
    if (!children.length)
      return `<a href="${esc(localizedHref(href, locale))}"${englishFallback(href, locale)}${current === href ? ' aria-current="page"' : ""}>${esc(labelFor(label))}</a>`;
    const open = containsRoute(node, current) ? " open" : "";
    const key = `${parentKey}/${href || label}`;
    const overview = href && !children.some((child) => child[1] === href)
      ? `<a class="sidebar-overview" href="${esc(localizedHref(href, locale))}"${englishFallback(href, locale)}${current === href ? ' aria-current="page"' : ""}>${esc(ui.overview)}</a>` : "";
    return `<details class="sidebar-section" data-nav-key="${esc(key)}"${open}><summary>${esc(labelFor(label))}</summary><div class="sidebar-children">${overview}${children.map((child) => item(child, key)).join("")}</div></details>`;
  };
  return `<aside class="sidebar" aria-label="${esc(ui.documentationSections)}"><div id="docs-nav-content" class="sidebar-inner"><label for="docs-search">${esc(ui.search)}</label><input id="docs-search" type="search" placeholder="${esc(ui.searchPlaceholder)}" autocomplete="off"><ul id="search-results" class="search-results" aria-live="polite"></ul>${groups.map(([group, items]) => `<details class="sidebar-group" data-nav-key="group:${esc(group)}"${items.some((node) => containsRoute(node, current)) ? " open" : ""}><summary>${esc(labelFor(group))}</summary><nav aria-label="${esc(labelFor(group))}">${items.map((node) => item(node, group)).join("")}</nav></details>`).join("")}</div></aside>`;
}
const externalIcon =
  '<svg aria-hidden="true" viewBox="0 0 16 16" width="13" height="13" fill="none"><path d="M6 3h7v7M13 3 5 11" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const packageIcon =
  '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="m12 2 9 5-9 5-9-5 9-5Zm-9 5v10l9 5 9-5V7M12 12v10"/></svg>';
const globeIcon =
  '<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c-3 3-3 15 0 18M12 3c3 3 3 15 0 18"/></svg>';
const bookIcon =
  '<svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 5c-3-2-6-2-9-1v15c3-1 6-1 9 1 3-2 6-2 9-1V4c-3-1-6-1-9 1Zm0 0v15"/></svg>';
const searchIcon =
  '<svg aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg>';
const chevronIcon =
  '<svg aria-hidden="true" viewBox="0 0 16 16" width="13" height="13" fill="none"><path d="m3 6 5 5 5-5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const menuIcon =
  '<svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M3 6h18M3 12h18M3 18h18"/></svg>';
const githubIcon =
  '<svg aria-hidden="true" viewBox="0 0 24 24" width="17" height="17" fill="currentColor"><path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.55.1.76-.24.76-.54v-2.13c-3.1.68-3.76-1.32-3.76-1.32-.5-1.28-1.23-1.62-1.23-1.62-1.01-.69.08-.68.08-.68 1.12.08 1.71 1.15 1.71 1.15 1 .1.99-.73 2.72-1.13-2.48-.28-5.09-1.24-5.09-5.48 0-1.21.43-2.2 1.14-2.98-.11-.28-.5-1.42.11-2.95 0 0 .93-.3 3.05 1.14a10.6 10.6 0 0 1 5.56 0c2.12-1.44 3.05-1.14 3.05-1.14.6 1.53.22 2.67.1 2.95.72.78 1.14 1.77 1.14 2.98 0 4.25-2.61 5.2-5.1 5.47.38.33.73.98.73 1.98v2.94c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z"/></svg>';
const sunIcon =
  '<svg class="theme-sun" aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/></svg>';
const moonIcon =
  '<svg class="theme-moon" aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 15.6A8.5 8.5 0 0 1 8.4 3.5 8.5 8.5 0 1 0 20.5 15.6Z"/></svg>';
function shell({
  route,
  sourceRoute = route,
  locale = "en",
  title,
  description,
  body,
  available,
  toc = [],
  neighbors = [],
  isDocs = false,
  isHome = false,
  isDownloads = false,
  engineeringPublication = null,
  newsPublication = null,
}) {
  const ui = localeData[locale].ui;
  const domainMatch = /^\/docs\/domains\/([^/]+)\/([^/]+)\/$/.exec(sourceRoute);
  const ambiguousDomainSlugs = new Set(['api-reference', 'cancellation-deadlines', 'cancellation-and-deadlines', 'getting-started', 'platform-support', 'troubleshooting']);
  const context = domainMatch && ambiguousDomainSlugs.has(domainMatch[2])
    ? ` | ${domainMatch[1][0].toUpperCase()}${domainMatch[1].slice(1)}`
    : sourceRoute === '/engineering/evolution/vep-process/'
      ? locale === 'fr' ? ' : processus' : ': process'
      : '';
  const fullTitle =
    title === "Vix.cpp"
      ? locale === "fr" ? "Vix.cpp : plateforme de programmation C++" : "Vix.cpp: C++ programming platform"
      : `${title}${context} | Vix.cpp`;
  const canonical = `${origin}${route}`;
  const alternates = frenchRoutes.has(sourceRoute)
    ? `<link rel="alternate" hreflang="en" href="${origin}${sourceRoute}"><link rel="alternate" hreflang="fr" href="${origin}${localizedRoute(sourceRoute, "fr")}"><link rel="alternate" hreflang="x-default" href="${origin}${sourceRoute}">`
    : "";
  const languageLinks = sourceRoute === "/404/" ? "" : `<details class="language-selector"><summary aria-label="${esc(ui.language)}: ${esc(localeData[locale].languageName)}">${globeIcon}<span>${esc(localeData[locale].languageName)}</span>${chevronIcon}</summary><div class="language-options" role="group" aria-label="${esc(ui.language)}"><a href="${esc(sourceRoute)}" lang="en"${locale === "en" ? ' aria-current="true"' : ""}>English</a>${frenchRoutes.has(sourceRoute) ? `<a href="${esc(localizedRoute(sourceRoute, "fr"))}" lang="fr"${locale === "fr" ? ' aria-current="true"' : ""}>Français</a>` : `<span lang="fr" aria-disabled="true" title="${esc(ui.translationUnavailable)}">Français</span>`}</div></details>`;
  const uiData = JSON.stringify(ui).replaceAll("<", "\\u003c");
  const engineeringFeed = locale === "fr" && frenchRoutes.has("/engineering/") ? "/fr/engineering/feed.xml" : "/engineering/feed.xml";
  const newsFeed = locale === "fr" && frenchRoutes.has("/news/") ? "/fr/news/feed.xml" : "/news/feed.xml";
  const articlePublication = engineeringPublication || newsPublication;
  const legacyChapters = learningUnitRoutes.has(sourceRoute)
    ? Object.fromEntries(learningMigration.filter((entry) => entry.destination.startsWith(`${sourceRoute}#`))
      .map((entry) => [entry.destination.split('#')[1], entry.fragments])) : null;
  const legacyChapterData = legacyChapters
    ? `<script id="learning-legacy-map" type="application/json">${JSON.stringify(legacyChapters).replaceAll('<', '\\u003c')}</script>` : '';
  const structuredData = articlePublication ? `<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@type": newsPublication ? "NewsArticle" : "TechArticle",
    headline: title,
    description,
    inLanguage: locale,
    datePublished: articlePublication.published,
    ...(engineeringPublication?.updated ? { dateModified: engineeringPublication.updated } : {}),
    articleSection: publicationLabel(engineeringPublication?.topic || newsPublication.category, locale),
    mainEntityOfPage: canonical,
  }).replaceAll("<", "\\u003c")}</script>` : "";
  const tocHtml = isDocs && sourceRoute !== "/docs/" && !learningUnitRoutes.has(sourceRoute) && toc.length
    ? `<details class="inline-toc"><summary>${esc(ui.onThisPage)}</summary><nav aria-label="${esc(ui.onThisPage)}">${toc.map(({ id, label, depth }) => `<a class="toc-depth-${depth}" href="#${esc(id)}">${esc(label)}</a>`).join("")}</nav></details>`
    : "";
  const articleBody = tocHtml ? body.replace(/(<h1\b[^>]*>[\s\S]*?<\/h1>)/, `$1${tocHtml}`) : body;
  const neighborsHtml =
    isDocs && neighbors.length
      ? `<nav class="page-neighbors" aria-label="${esc(ui.documentationNavigation)}">${neighbors.map(([label, target, direction]) => `<a href="${esc(localizedHref(target, locale))}"><small>${esc(ui[direction.toLowerCase()] || direction)}</small>${esc(locale === "fr" ? frenchSources.get(target)?.title || label : label).replaceAll("::", "::<wbr>")}</a>`).join("")}</nav>`
      : "";
  const discussHref = engineeringPublication || newsPublication
    ? "https://github.com/vixcpp/vix/discussions/categories/general" : null;
  const discussHtml = discussHref ? `<aside class="discussion-invite"><h2>${esc(ui.discuss)}</h2><p>${esc(ui.discussTextBefore)} <a href="${discussHref}">Vix GitHub Discussions</a>. ${esc(ui.discussTextAfter)} <a href="${esc(localizedHref("/community/guidelines/", locale))}">${esc(ui.communityGuidelines)}</a> ${esc(ui.discussTextEnd)}</p></aside>` : "";
  const registryLink = `<a href="https://registry.vixcpp.com/" class="ecosystem-link" aria-label="${esc(localeData[locale].navigation.Registry)} (${esc(ui.externalLink)})">${packageIcon}<span>${esc(localeData[locale].navigation.Registry)}</span>${externalIcon}</a>`;
  const githubLink = `<a href="https://github.com/vixcpp/vix" class="ecosystem-link" aria-label="GitHub (${esc(ui.externalLink)})">${githubIcon}<span>GitHub</span>${externalIcon}</a>`;
  const headerHtml = `<header class="site-header"><div class="masthead wrap"><a class="brand" href="${esc(localizedHref("/", locale))}" aria-label="${esc(ui.home)}"><img src="/assets/vix-logo.svg" alt="" width="54" height="39"><span>Vix.cpp</span></a><nav class="main-nav" aria-label="${esc(ui.mainNavigation)}">${links(sourceRoute, locale, sections.slice(0, 5))}</nav><nav class="desktop-ecosystem" aria-label="${esc(ui.ecosystem)}">${registryLink}${githubLink}</nav><div class="desktop-language">${languageLinks}</div><button id="theme-toggle" type="button" aria-label="${esc(ui.themeLight)}" title="${esc(ui.themeLight)}">${sunIcon}${moonIcon}</button><details class="site-menu"><summary aria-label="${esc(ui.menu)}">${menuIcon}</summary><div class="site-menu-panel"><nav aria-label="${esc(ui.mainNavigation)}">${links(sourceRoute, locale)}</nav><nav class="mobile-ecosystem" aria-label="${esc(ui.ecosystem)}">${registryLink}${githubLink}</nav>${languageLinks}</div></details></div>${isDocs ? `<div class="mobile-docs-bar"><div class="wrap"><button class="docs-nav-toggle" type="button" aria-expanded="false" aria-controls="docs-nav-content">${bookIcon}<span>${esc(localeData[locale].navigation.Documentation)}</span>${chevronIcon}</button><button class="docs-search-toggle" type="button" aria-label="${esc(ui.search)}" aria-expanded="false" aria-controls="docs-nav-content">${searchIcon}</button><noscript><a href="#docs-nav-content">${esc(ui.browseDocs)}</a></noscript></div></div>` : ""}</header>`;
  return `<!doctype html>
<html lang="${locale}"${isDocs ? ' class="docs-page"' : ""}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark light">${route === "/" && locale === "en" ? '<meta name="google-site-verification" content="1Vh1e0jE7iO68rvvviltzNjv7Vb3voD9TiNuRFc6Hqc" />' : ""}<title>${esc(fullTitle)}</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${canonical}">${alternates}<meta property="og:locale" content="${locale === "fr" ? "fr_FR" : "en_US"}"><meta property="og:title" content="${esc(fullTitle)}"><meta property="og:description" content="${esc(description)}"><meta property="og:image" content="${origin}/assets/vix-logo.svg">${articlePublication ? `<meta property="article:published_time" content="${articlePublication.published}">${engineeringPublication?.updated ? `<meta property="article:modified_time" content="${engineeringPublication.updated}">` : ""}` : ""}<link rel="alternate" type="application/rss+xml" title="Vix Engineering" href="${engineeringFeed}"><link rel="alternate" type="application/rss+xml" title="Vix News" href="${newsFeed}">${structuredData}<link rel="icon" type="image/svg+xml" href="/assets/vix-logo.svg"><script>document.documentElement.classList.add('js-enabled');try{let t=localStorage.getItem('vix-theme');document.documentElement.dataset.theme=t==='light'||t==='dark'?t:(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark')}catch{document.documentElement.dataset.theme='dark'}</script><link rel="stylesheet" href="/assets/site.css"><script id="ui-messages" type="application/json">${uiData}</script>${legacyChapterData}<script defer src="/assets/site.js"></script>${sourceRoute === "/downloads/" || /^\/releases\/v\d/.test(sourceRoute) ? '<script type="module" src="/assets/download-recommendation.mjs"></script>' : ''}${/^\/releases\/\d+\/$/.test(sourceRoute) ? '<script type="module" src="/assets/release-history-filter.mjs"></script>' : ''}</head>
<body><a class="skip" href="#main">${esc(ui.skip)}</a>${headerHtml}
<div class="page-shell wrap ${isDocs ? "with-sidebar" : ""}">${isDocs ? sidebar(sourceRoute, available, locale) : ""}<main id="main" class="content ${isHome ? "home" : ""}${isDownloads ? " downloads" : ""}${learningUnitRoutes.has(sourceRoute) ? " learning-unit" : ""}${sourceRoute.startsWith("/releases/") ? " releases" : ""}${sourceRoute.startsWith("/engineering/") ? " engineering" : ""}${sourceRoute === "/engineering/" ? " engineering-landing" : ""}${sourceRoute.startsWith("/news/") ? " news" : ""}"><article class="prose">${localizeContentLinks(articleBody, locale)}</article>${discussHtml}${neighborsHtml}</main></div>
<aside id="analytics-notice" class="analytics-notice" aria-label="${esc(ui.analyticsSettings)}" hidden><p>${esc(ui.analyticsNotice)} <a href="${esc(localizedHref("/privacy/", locale))}">${esc(ui.privacy)}</a>.</p><div><button id="analytics-allow" type="button">${esc(ui.analyticsAllow)}</button><button id="analytics-decline" type="button">${esc(ui.analyticsDecline)}</button></div></aside>
<footer class="site-footer"><div class="wrap"><p>${esc(ui.footerDescription)}</p><nav aria-label="${esc(ui.footer)}"><a href="${esc(localizedHref("/docs/", locale))}">${esc(localeData[locale].navigation.Documentation)}</a><a href="${esc(localizedHref("/downloads/", locale))}">${esc(localeData[locale].navigation.Downloads)}</a><a href="${esc(localizedHref("/releases/", locale))}">${esc(localeData[locale].navigation.Releases)}</a><a href="${esc(localizedHref("/community/", locale))}">${esc(localeData[locale].navigation.Community)}</a><a href="${esc(localizedHref("/news/", locale))}">${esc(localeData[locale].navigation.News)}</a><a href="${esc(localizedHref("/privacy/", locale))}">${esc(ui.privacy)}</a><button id="analytics-settings" type="button">${esc(ui.analyticsSettings)}</button><a href="https://registry.vixcpp.com">Registry</a><a href="https://github.com/vixcpp/vix/blob/main/LICENSE">${esc(localeData[locale].navigation.License)}</a></nav></div></footer></body></html>`;
}

const pageFiles = await collectPages();
const frenchSources = new Map();
const frenchReleaseNotes = JSON.parse(await readFile(join(root, "src/i18n/release-notes-fr.json"), "utf8"));
const frenchDownloads = JSON.parse(await readFile(join(root, "src/i18n/downloads-fr.json"), "utf8"));
const frenchTechnicalStatus = JSON.parse(await readFile(join(root, "src/i18n/technical-status-fr.json"), "utf8"));
const frenchCoverage = JSON.parse(await readFile(join(root, "src/i18n/coverage-fr.json"), "utf8"));
const frenchScheduleEntries = JSON.parse(await readFile(join(root, "src/i18n/release-schedule-fr.json"), "utf8"));
const frenchNewsSummaries = JSON.parse(await readFile(join(root, "src/i18n/news-summaries-fr.json"), "utf8"));
const frenchVepTitles = JSON.parse(await readFile(join(root, "src/i18n/vep-titles-fr.json"), "utf8"));
for (const page of pageFiles) {
  const file = join(root, "src/translations/fr", page.route.slice(1), "index.md");
  try {
    const source = await readFile(file, "utf8");
    const heading = source.match(/^#\s+(.+)$/m)?.[1]?.trim();
    if (!heading || page.route !== "/downloads/" && !source.replace(/^#\s+.+$/m, "").trim())
      throw new Error(`Empty French translation: ${file}`);
    if (source === page.source) throw new Error(`Untranslated French page: ${file}`);
    frenchSources.set(page.route, { source, title: plainInline(heading), file });
    frenchRoutes.add(page.route);
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
}
const vepIndexHtml = renderVepIndex(await loadVepSnapshot(root));
const frenchVepIndexHtml = renderVepIndex(await loadVepSnapshot(root), "fr", frenchVepTitles);
const downloadPages = await renderDownloads(root);
const newsItems = await loadNews(root, downloadPages.catalog, pageFiles);
const scheduleEntries = await loadSchedule(root, downloadPages.catalog);
const scheduleHtml = renderSchedule(scheduleEntries);
const frenchScheduleHtml = renderSchedule(scheduleEntries, "fr", frenchScheduleEntries);
const currentStableHtml = renderCurrentStable(downloadPages.catalog);
const frenchCurrentStableHtml = renderCurrentStable(downloadPages.catalog, "fr");
const newsPublications = new Map(newsItems.map((item) => [item.route, item]));
const newsIndexHtml = renderNewsIndex(newsItems, pageFiles);
const frenchNewsIndexHtml = renderNewsIndex(newsItems, pageFiles, "fr", frenchSources, frenchNewsSummaries);
const renderEngineeringRecent = (locale) => `<div class="engineering-publication-list">${[...engineeringPublications.values()]
  .sort((a, b) => b.published.localeCompare(a.published) || a.route.localeCompare(b.route))
  .slice(0, 6).map((item) => {
    const page = pageFiles.find((entry) => entry.route === item.route);
    const french = locale === "fr" ? frenchSources.get(item.route) : null;
    return `<article class="engineering-publication-entry"><p class="publication-meta"><span>${esc(locale === "fr" ? ({ Decision: "Décision", Research: "Recherche", Evolution: "Évolution", Qualification: "Qualification", Process: "Processus", Report: "Rapport" }[item.type] || item.type) : item.type)}</span><span><time datetime="${item.published}">${esc(item.published)}</time></span><span>${esc(locale === "fr" ? ({ "Vix Standard": "Vix Standard", "Toolchain performance": "Performances de la chaîne d’outils", Packages: "Paquets", Distribution: "Distribution", "Network, TLS and HTTP": "Network, TLS et HTTP", Standard: "Standard", Process: "Processus", Files: "Fichiers", Network: "Réseau", Toolchain: "Chaîne d’outils", Diagnostics: "Diagnostics", Registry: "Registre" }[item.topic] || item.topic) : item.topic)}</span></p><h3><a href="${item.route}">${esc(french?.title || page.title)}</a></h3><p>${esc(descriptionOf(french?.source || page.source))}</p></article>`;
  }).join("")}</div>`;
const engineeringRecentHtml = renderEngineeringRecent("en");
const frenchEngineeringRecentHtml = renderEngineeringRecent("fr");
const releasePages = await renderReleasePages(root, downloadPages.catalog);
const frenchReleasePages = await renderReleasePages(root, downloadPages.catalog, "fr");
for (const page of releasePages)
  if (pageFiles.some(existing => existing.route === page.route)) throw new Error(`Duplicate release route: ${page.route}`);
for (const page of frenchReleasePages) frenchRoutes.add(page.route);
const referenceSequences = new Map(references.map((reference) => [
  reference.routePrefix,
  reference.routePrefix === filesReferenceRoute
    ? filesReferenceSequence
    : pageFiles.filter((page) => page.route.startsWith(reference.routePrefix)).map((page) => [page.title, page.route]),
]));
const available = new Set(pageFiles.map(({ route }) => route));
for (const migration of learningMigration) {
  available.add(migration.source);
  frenchRoutes.add(migration.source);
}
for (const page of releasePages) available.add(page.route);
const technicalStatusData = await loadTechnicalStatus(root, downloadPages.catalog, available);
const technicalStatusHtml = renderTechnicalStatus(technicalStatusData);
const technicalStatusPages = renderTechnicalStatusPages(technicalStatusData);
for (const page of technicalStatusPages) { available.add(page.route); frenchRoutes.add(page.route); }
for (const route of engineeringPublications.keys())
  if (!available.has(route)) throw new Error(`Engineering publication has no page: ${route}`);
const coverage = JSON.parse(
  await readFile(join(root, "content/coverage-inventory.json"), "utf8"),
);
const docSequence = navigationSequence(docItems(available));
const diagnosticFiles = pageFiles.filter(({ route }) =>
  /^\/docs\/diagnostics\/[A-Z]\d{4}\/$/.test(route),
);

await rm(out, { recursive: true, force: true });
await mkdir(out, { recursive: true });
await cp(join(root, "public"), out, { recursive: true });

const diagnosticGroups = new Map();
for (const { route: path, title } of diagnosticFiles) {
  const code = path.split("/")[3];
  if (!title) throw new Error(`Missing diagnostic title: ${path}`);
  const category = code[0];
  if (!diagnosticGroups.has(category)) diagnosticGroups.set(category, []);
  diagnosticGroups
    .get(category)
    .push({ code, path, title: title.replace(/^\w{5}(?::|\s+[—-])\s+/, "") });
}
const pages = [];
const headingIdsByRoute = new Map();
for (const locale of Object.keys(localeConfig.locales)) {
for (const { route, source: englishSource, title: englishTitle } of pageFiles) {
  const translation = frenchSources.get(route);
  if (locale === "fr" && !translation) continue;
  const pageSource = locale === "fr" ? translation.source : englishSource;
  const title = locale === "fr" ? translation.title : englishTitle;
  const outputRoute = localizedRoute(route, locale);
  const insertions = {
    "/docs/statuses/": ["<!-- TECHNICAL_STATUS_REGISTRY -->", locale === "fr" ? addLocalizedSearchTerms(localizeGenerated(technicalStatusHtml, frenchTechnicalStatus), frenchTechnicalStatus)
      .replaceAll('aria-label="Filter technical records"', 'aria-label="Filtrer les entrées techniques"')
      .replaceAll('placeholder="ID, API, or title"', 'placeholder="Identifiant, API ou titre"') : technicalStatusHtml],
    "/engineering/evolution/proposals/": ["<!-- VEP_INDEX -->", locale === "fr" ? frenchVepIndexHtml : vepIndexHtml],
    "/engineering/": ["<!-- ENGINEERING_RECENT -->", locale === "fr" ? frenchEngineeringRecentHtml : engineeringRecentHtml],
    "/news/": ["<!-- NEWS_INDEX -->", locale === "fr" ? frenchNewsIndexHtml : newsIndexHtml],
    "/releases/schedule/": ["<!-- RELEASE_SCHEDULE -->", locale === "fr" ? frenchScheduleHtml : scheduleHtml],
  };
  const insertion = insertions[route];
  let source = insertion ? pageSource.replace(...insertion) : pageSource;
  if (insertion && source === pageSource) throw new Error(`Missing insertion point: ${route}`);
  for (const chapter of learningChapters.get(route) || []) {
    const path = locale === 'fr'
      ? join(root, 'src/translations/fr/docs', chapter.frenchSource)
      : join(docsRoot, chapter.englishSource);
    source += `\n\n${(await readFile(path, 'utf8')).trim()}\n`;
  }
  if (route === "/releases/schedule/") {
    if (!source.includes("<!-- CURRENT_STABLE_RELEASE -->")) throw new Error("Missing current stable release insertion point");
    source = source.replace("<!-- CURRENT_STABLE_RELEASE -->", locale === "fr" ? frenchCurrentStableHtml : currentStableHtml);
    for (const [marker, html] of [
      ["<!-- ANNUAL_RELEASE_CYCLE -->", renderAnnualCycle(scheduleEntries, locale)],
      ["<!-- MAINTENANCE_TIMELINE -->", renderMaintenanceTimeline(scheduleEntries, downloadPages.catalog, locale)],
      ["<!-- RELEASE_CADENCE -->", renderCadence(scheduleEntries, locale)],
    ]) {
      if (!source.includes(marker)) throw new Error(`Missing release schedule insertion point: ${marker}`);
      source = source.replace(marker, html);
    }
  }
  const description = route === "/"
    ? locale === "fr" ? "Une plateforme de programmation C++ pour le développement de logiciels natifs." : "A C++ programming platform for native software development."
    : route === "/downloads/"
      ? locale === "fr" ? `Télécharger Vix ${downloadPages.index.latest_stable?.tag.slice(1) || ''} pour Linux, macOS ou Windows. Distributions officielles et versions récentes.`
        : `Download Vix ${downloadPages.index.latest_stable?.tag.slice(1) || ''} for Linux, macOS or Windows. Official distributions and recent releases.`
    : route === "/docs/statuses/"
      ? locale === "fr" ? "Problèmes et limites techniques publiés pour les versions de Vix, avec leur périmètre de version et de plateforme." : "Published technical issues and limitations for Vix releases, with version and platform scope."
      : descriptionOf(source);
  const isDocs = route.startsWith("/docs/") || route.startsWith("/learn/");
  const engineeringPublication = engineeringPublications.get(route);
  const newsPublication = newsPublications.get(route);
  const headings = [];
  const usedIds = new Set();
  let headingIndex = 0;
  const reference = references.find((entry) => route.startsWith(entry.routePrefix));
  const referenceDeclaration = reference?.inventory.symbols.find((item) => item.route === route)?.declaration;
  if (reference?.routePrefix === filesReferenceRoute && referenceDeclaration)
    source = formatSymbolReference(source, localeData[locale].ui);
  if (["/docs/reference/process/", "/docs/reference/network/"].includes(reference?.routePrefix) && referenceDeclaration)
    source = formatDomainReference(source, localeData[locale].ui);
  if (reference?.routePrefix === "/docs/reference/concurrency/" && referenceDeclaration)
    source = formatConcurrencyReference(source, localeData[locale].ui);
  let insideLink = false;
  const markdown = new Marked({
    gfm: true,
    renderer: {
      link({ href, title, tokens }) {
        insideLink = true;
        const label = this.parser.parseInline(tokens);
        insideLink = false;
        return `<a href="${esc(href)}"${title ? ` title="${esc(title)}"` : ""}>${label}</a>`;
      },
      codespan({ text: value }) {
        const code = `<code>${esc(value)}</code>`;
        const filesChapter = route.startsWith(filesRoute) ? route.slice(filesRoute.length).split("/")[0] : "";
        const contextual = contextSymbolLinks[filesChapter] ?? {};
        const call = value.match(/^(?:([A-Za-z_]\w*)::)?([A-Za-z_]\w*)\([^()]*\)$/);
        const completionRoute = route.startsWith('/docs/reference/standard/types/completion-void/')
          ? '/docs/reference/standard/types/completion-void/'
          : route.startsWith('/docs/reference/standard/types/completion/') || route.startsWith('/docs/standard/completion/')
            ? '/docs/reference/standard/types/completion/' : null;
        const completionMember = completionRoute && { 'value()': 'value', 'take()': 'take', 'error()': 'error' }[value];
        const target = !insideLink && ((completionMember && `${completionRoute}#${completionMember}`) || symbolLinks.get(value)
          || (call?.[1] && symbolLinks.get(`${call[1]}::${call[2]}()`))
          || (call && contextual[call[2]] && `${filesReferenceRoute}${contextual[call[2]]}/`)
          || (call && symbolLinks.get(`${call[2]}()`)));
        return target ? `<a href="${esc(target)}">${code}</a>` : code;
      },
      heading({ tokens, depth }) {
        let html = this.parser.parseInline(tokens);
        const explicitId = html.match(/\s*\{#([a-z][a-z0-9_-]*)\}\s*$/)?.[1] || null;
        if (explicitId) html = html.replace(/\s*\{#[a-z][a-z0-9_-]*\}\s*$/, "");
        const anchorLabel = html
          .replace(/<[^>]+>/g, "")
          .replaceAll("&amp;", "&")
          .replaceAll("&lt;", "<")
          .replaceAll("&gt;", ">");
        const label = plainHtml(html);
        const base =
          anchorLabel
            .toLowerCase()
            .normalize("NFKD")
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "") || "section";
        let id = explicitId || base;
        let suffix = 2;
        if (explicitId && usedIds.has(id)) throw new Error(`Duplicate explicit heading ID: ${route}#${id}`);
        while (!explicitId && usedIds.has(id)) id = `${base}-${suffix++}`;
        if (locale === "fr") {
          const englishId = headingIdsByRoute.get(route)?.[headingIndex];
          if (!englishId) throw new Error(`French heading count exceeds English page: ${route}`);
          if (explicitId && explicitId !== englishId)
            throw new Error(`Translated explicit heading ID differs: ${route}#${explicitId}`);
          id = englishId;
        } else {
          if (!headingIdsByRoute.has(route)) headingIdsByRoute.set(route, []);
          headingIdsByRoute.get(route).push(id);
        }
        headingIndex++;
        usedIds.add(id);
        if (depth === 2 || depth === 3) headings.push({ id, label, depth });
        const symbolHeading = depth === 1 && reference;
        const display = symbolHeading
          ? html.split(/(<[^>]+>)/g).map((part, index) => index % 2 ? part : part.replaceAll("::", "::<wbr>")).join("")
          : html;
        const permalink = learningUnitRoutes.has(route) && depth >= 2 && depth <= 4
          ? ` <a class="heading-permalink" href="#${id}" aria-label="${esc(localeData[locale].ui.permalink)}: ${esc(label)}">#</a>` : "";
        return `<h${depth}${symbolHeading ? ' class="symbol-heading"' : ""} id="${id}">${display}${permalink}</h${depth}>`;
      },
      code({ text, lang }) {
        const requestedLanguage = (lang || "").split(/\s+/)[0].toLowerCase();
        const language = codeLanguages[requestedLanguage];
        const isConsole = isTerminalFence(requestedLanguage);
        const terminal = isConsole ? consoleMarkup(text, esc) : null;
        const html = terminal ? terminal.html : language
          ? highlight.highlight(text, { language, ignoreIllegals: true }).value
          : esc(text);
        const linked = language === "cpp" && referenceDeclaration &&
          text.replace(/\s+/g, " ").trim() === referenceDeclaration.replace(/\s+/g, " ").trim()
          ? linkSignatureTypes(html, signatureLinks.get(reference.routePrefix)) : html;
        const title = (lang || "").match(/(?:^|\s)title=(?:"([^"]+)"|'([^']+)'|([^\s]+))/)?.slice(1).find(Boolean);
        const label = title || (locale === "fr" && ["text", "plaintext", "txt", ""].includes(requestedLanguage)
          ? "Texte" : codeLabels[requestedLanguage] || requestedLanguage || "Text");
        const codeClass = requestedLanguage || "text";
        return `<div class="code-panel ${isConsole ? "code-panel--terminal" : "code-panel--source"}"${terminal?.commandCount ? ' data-has-commands="true"' : ""}><div class="code-header"><span class="code-label">${esc(label)}</span><span class="code-actions"></span></div><pre class="code-block"><code class="language-${esc(codeClass)}">${linked}</code></pre></div>`;
      },
    },
  });
  // Render home once so heading IDs and the search index stay in sync.
  let body = route === "/" ? "" : markdown.parse(source);
  if (route === "/docs/platforms/") {
    const tableLabels = new Map(locale === "fr" ? [
      ["Système d’exploitation", "Plateformes hôtes natives"],
      ["Hôte", "Prérequis de construction sur l’hôte"],
      ["Cible", "Cibles de compilation croisée"],
      ["Composant", "Disponibilité des composants"],
    ] : [
      ["Operating system", "Native host platforms"],
      ["Host", "Host build requirements"],
      ["Target", "Cross-compilation targets"],
      ["Component", "Component availability"],
    ]);
    body = body.replace(/<table>[\s\S]*?<\/table>/g, (table) => {
      const label = tableLabels.get(table.match(/<th>([^<]+)<\/th>/)?.[1]);
      if (!label) return table;
      const className = `platform-table${label === "Component availability" || label === "Disponibilité des composants" ? " platform-table--components" : ""}`;
      return `<div class="technical-table-scroll" role="region" aria-label="${label}" tabindex="0">${table.replace("<table>", `<table class="${className}">`).replaceAll("<th>", '<th scope="col">')}</div>`;
    });
  }
  if (engineeringPublication) {
    const summary = `<p class="publication-meta"><span>${esc(publicationLabel(engineeringPublication.topic, locale))}</span><span>${locale === "fr" ? "Publié le" : "Published"} <time datetime="${engineeringPublication.published}">${publicationDate(engineeringPublication.published, locale)}</time></span>${engineeringPublication.updated ? `<span>${locale === "fr" ? "Mis à jour le" : "Updated"} <time datetime="${engineeringPublication.updated}">${publicationDate(engineeringPublication.updated, locale)}</time></span>` : ""}</p>`;
    body = body.replace(/(<h1\b[^>]*>[\s\S]*?<\/h1>)/, `$1${summary}`);
  }
  if (newsPublication) {
    const summary = `<p class="publication-meta"><span>${esc(publicationLabel(newsPublication.category, locale))}</span><span>${locale === "fr" ? "Publié le" : "Published"} <time datetime="${newsPublication.published}">${publicationDate(newsPublication.published, locale)}</time></span></p>`;
    body = body.replace(/(<h1\b[^>]*>[\s\S]*?<\/h1>)/, `$1${summary}`);
  }
  if (route === "/docs/diagnostics/") {
    const categoryNames = {
      C: "Compilation",
      L: "Linking",
      R: "Runtime",
      B: "Build",
      M: "Manifest",
      P: "Packages",
      G: "Acquisition and Registry",
      T: "Toolchain",
      A: "Arguments",
    };
    const frenchCategoryNames = { C: "Compilation", L: "Édition de liens", R: "Exécution", B: "Construction", M: "Manifeste", P: "Paquets", G: "Acquisition et Registry", T: "Chaîne d’outils", A: "Arguments" };
    body += [...diagnosticGroups]
      .sort(([a], [b]) => "CLRBMPGTA".indexOf(a) - "CLRBMPGTA".indexOf(b))
      .map(
        ([category, entries]) =>
          `<section><h2>${locale === "fr" ? frenchCategoryNames[category] : categoryNames[category]}</h2><ul>${entries
            .sort((a, b) => a.code.localeCompare(b.code))
            .map(
              (entry) =>
                `<li><a href="${entry.path}">${entry.code}</a>: ${esc(entry.title)}</li>`,
            )
            .join("")}</ul></section>`,
      )
      .join("");
  }
  if (route === "/docs/reference/coverage/") {
    const row = (name, href, depth) =>
      `<tr><td><a href="${href}">${esc(name)}</a></td><td>${esc(depth)}</td></tr>`;
    const table = (entries, label) =>
      `<section><h2>${label}</h2><table><thead><tr><th>Public surface</th><th>Documented depth</th></tr></thead><tbody>${entries.join("")}</tbody></table></section>`;
    body += `<p>Baseline: Vix.cpp ${esc(coverage.baseline.version)}, root commit <code>${esc(coverage.baseline.rootCommit)}</code>.</p>`;
    body += `<h2>Depth labels</h2><dl>${Object.entries(coverage.depths)
      .map(
        ([key, value]) =>
          `<dt><code>${esc(key)}</code></dt><dd>${esc(value)}</dd>`,
      )
      .join("")}</dl>`;
    body += table(
      coverage.headers.map((entry) =>
        row(entry.header, entry.route, entry.depth),
      ),
      `Public SDK headers (${coverage.headers.length})`,
    );
    body += table(
      coverage.commands.map((entry) =>
        row(
          `vix ${entry.command}${entry.options.length ? ` · ${entry.options.join(", ")}` : ""}`,
          entry.route,
          entry.depth,
        ),
      ),
      `CLI commands and discovered options (${coverage.commands.length})`,
    );
    body += table(
      coverage.formats.map((entry) =>
        row(entry.file, entry.route, entry.depth),
      ),
      `Configuration formats (${coverage.formats.length}; ${coverage.formats.reduce((count, entry) => count + entry.fields.length, 0)} audited field paths)`,
    );
    body += table(
      coverage.subcommands.map((entry) => row(`vix ${entry.command} ${entry.name}`, entry.route, "command-guide")),
      `Plugin subcommands (${coverage.subcommands.length})`,
    );
    body += table(
      coverage.environment.map((entry) => row(entry.name, entry.route, entry.scope)),
      `CLI environment inputs (${coverage.environment.length})`,
    );
    body += table(
      coverage.diagnostics.map((entry) =>
        row(entry.code, entry.route, entry.depth),
      ),
      `Diagnostic identities (${coverage.diagnostics.length})`,
    );
    if (locale === "fr") body = localizeGenerated(body, frenchCoverage);
  }
  if (route === "/") {
    body = renderHomepage(source, markdown, downloadPages.index.latest_stable,
      locale === "fr" ? frenchReleaseNotes : downloadPages.catalog.notes, locale);
  }
  if (locale === "fr" && headingIndex !== headingIdsByRoute.get(route)?.length)
    throw new Error(`French heading count differs from English page: ${route}`);
  if (route === "/downloads/" || route === "/downloads/archive/") {
    const downloads = downloadPages;
    let generated = locale === "fr"
      ? localizeGenerated(route === "/downloads/" ? downloads.html : downloads.archiveHtml, frenchDownloads)
        .replaceAll('aria-label="Verify ', 'aria-label="Vérifier ')
        .replaceAll('aria-label="Download ', 'aria-label="Télécharger ')
        .replaceAll('aria-label="Host distributions"', 'aria-label="Distributions hôtes"')
      : route === "/downloads/" ? downloads.html : downloads.archiveHtml;
    if (route === "/downloads/" && downloads.index.latest_stable)
      generated = generated.replace('<!-- HOST_PICKER -->', renderHostPicker(
        downloads.index.latest_stable.host_distributions, downloads.index.latest_stable.tag, locale));
    body += generated;
    await mkdir(join(out, "downloads"), { recursive: true });
    if (route === "/downloads/")
      await writeFile(
        join(out, "downloads/index.json"),
        `${JSON.stringify(downloads.index, null, 2)}\n`,
      );
    else {
      await mkdir(join(out, "downloads/archive"), { recursive: true });
      await writeFile(
        join(out, "downloads/archive/index.json"),
        `${JSON.stringify(downloads.archiveIndex, null, 2)}\n`,
      );
    }
  }
  const sequence = reference?.routePrefix ? referenceSequences.get(reference.routePrefix) : docSequence;
  const position = sequence.findIndex(([, href]) => href === route);
  const neighbors =
    position < 0
      ? []
      : [
          ...(position > 0
            ? [
                [
                  sequence[position - 1][0],
                  sequence[position - 1][1],
                  "Previous",
                ],
              ]
            : []),
          ...(position + 1 < sequence.length
            ? [
                [
                  sequence[position + 1][0],
                  sequence[position + 1][1],
                  "Next",
                ],
              ]
            : []),
        ];
  const html = shell({
    route: outputRoute,
    sourceRoute: route,
    locale,
    title,
    description,
    body,
    available,
    toc: headings,
    neighbors,
    isDocs,
    isHome: route === "/",
    isDownloads: route.startsWith("/downloads/"),
    engineeringPublication,
    newsPublication,
  });
  const target = join(out, outputRoute.slice(1), "index.html");
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, html);
  pages.push({
    route: outputRoute,
    title,
    description,
    headings,
    ...(learningUnitRoutes.has(route)
      ? { sections: searchSections(body, headings) } : {}),
    text: (route === "/"
      ? plainHtml(body.replace(/<svg\b[\s\S]*?<\/svg>/g, "")).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()
      : plain(source)).slice(0, 20000),
  });
}
}
for (const migration of learningMigration) {
  if (!/^\/docs\/(?:standard|domains)\/[a-z-]+\/[a-z-]+\/$/.test(migration.source) ||
      !/^\/docs\/(?:standard|domains)\/[a-z-]+\/#(?:[a-z-]+)$/.test(migration.destination) ||
      !learningUnitRoutes.has(migration.destination.split('#')[0]))
    throw new Error(`Invalid learning migration route: ${migration.source}`);
  for (const locale of ['en', 'fr']) {
    const oldRoute = localizedRoute(migration.source, locale);
    const destination = localizedRoute(migration.destination, locale);
    const [base, chapter] = destination.split('#');
    const fragments = JSON.stringify(migration.fragments || {}).replaceAll('<', '\\u003c');
    const heading = locale === 'fr' ? 'Cette page a été déplacée' : 'This page has moved';
    const follow = locale === 'fr' ? 'Ouvrir le chapitre' : 'Open the chapter';
    const html = `<!doctype html><html lang="${locale}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${heading} · ${esc(migration.source)}</title><link rel="canonical" href="${origin}${base}"><script>const fragments=${fragments};const old=decodeURIComponent(location.hash.slice(1));location.replace(${JSON.stringify(base)}+'#'+(fragments[old]||${JSON.stringify(chapter)}));</script><meta http-equiv="refresh" content="0;url=${esc(destination)}"></head><body><main><h1>${heading}</h1><p><a href="${esc(destination)}">${follow}</a></p></main></body></html>`;
    const target = join(out, oldRoute.slice(1), 'index.html');
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, html);
  }
}
for (const page of technicalStatusPages) {
  for (const locale of ["en", "fr"]) {
    const outputRoute = localizedRoute(page.route, locale);
    const record = [...technicalStatusData.records.issues, ...technicalStatusData.records.limitations]
      .find(item => page.route.endsWith(`/${item.id.toLowerCase()}/`));
    const title = locale === "fr" ? `${record.id}: ${frenchTechnicalStatus[record.title] || record.title}` : page.title;
    const description = locale === "fr" ? frenchTechnicalStatus[page.description] || page.description : page.description;
    const body = locale === "fr" ? localizeGenerated(page.html, frenchTechnicalStatus)
      .replaceAll("Known issues and limitations", "Problèmes connus et limitations") : page.html;
    const target = join(out, outputRoute.slice(1), "index.html");
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, shell({ route: outputRoute, sourceRoute: page.route, locale,
      title, description, body, available, isDocs: true }));
    pages.push({ route: outputRoute, title, description, headings: [],
      text: locale === "fr" ? localizeGenerated(page.text, frenchTechnicalStatus) : page.text });
  }
}
for (const page of releasePages) {
  const target = join(out, page.route.slice(1), "index.html");
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, shell({
    route: page.route, title: page.title, description: page.description,
    body: page.html, available,
  }));
  pages.push({ route: page.route, title: page.title, description: page.description,
    headings: [], text: page.text });
}
for (const page of frenchReleasePages) {
  const outputRoute = localizedRoute(page.route, "fr");
  const target = join(out, outputRoute.slice(1), "index.html");
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, shell({
    route: outputRoute, sourceRoute: page.route, locale: "fr",
    title: page.title, description: page.description,
    body: page.html, available,
  }));
  pages.push({ route: outputRoute, title: page.title, description: page.description,
    headings: [], text: page.text });
}
await writeFile(
  join(out, "search-index.json"),
  JSON.stringify(
    pages.filter(
      (p) => !p.route.startsWith("/fr/") && (p.route.startsWith("/docs/") || p.route.startsWith("/learn/") || p.route.startsWith("/engineering/") || p.route.startsWith("/releases/") || p.route.startsWith("/news/")),
    ),
  ),
);
await mkdir(join(out, "fr"), { recursive: true });
await writeFile(join(out, "fr/search-index.json"), JSON.stringify(pages.filter((page) =>
  page.route.startsWith("/fr/docs/") || page.route.startsWith("/fr/learn/") ||
  page.route.startsWith("/fr/engineering/") || page.route.startsWith("/fr/releases/") ||
  page.route.startsWith("/fr/news/"))));
await mkdir(join(out, "engineering"), { recursive: true });
const engineeringFeedItems = [...engineeringPublications.values()]
  .map((item) => ({ ...item, page: pages.find((page) => page.route === item.route) }))
  .sort((a, b) => b.published.localeCompare(a.published) || a.route.localeCompare(b.route));
await writeFile(join(out, "engineering/feed.xml"),
  `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/"><channel><title>Vix Engineering</title><link>${origin}/engineering/</link><description>Research, decisions, evolution and qualification behind Vix.cpp.</description>${engineeringFeedItems.map(({ route, published, page }) => `<item><title>${esc(page.title)}</title><link>${origin}${route}</link><guid isPermaLink="true">${origin}${route}</guid><dc:date>${published}</dc:date><description>${esc(page.description)}</description></item>`).join("")}</channel></rss>`);
if (frenchRoutes.has("/engineering/")) {
  const items = engineeringFeedItems.filter((item) => frenchRoutes.has(item.route));
  await mkdir(join(out, "fr/engineering"), { recursive: true });
  await writeFile(join(out, "fr/engineering/feed.xml"),
    `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xml:lang="fr" xmlns:dc="http://purl.org/dc/elements/1.1/"><channel><title>Ingénierie Vix</title><link>${origin}/fr/engineering/</link><description>Recherches, décisions et résultats d’ingénierie de Vix.cpp.</description>${items.map(({ route, published }) => {
      const page = pages.find((entry) => entry.route === localizedRoute(route, "fr"));
      return `<item><title>${esc(page.title)}</title><link>${origin}${page.route}</link><guid isPermaLink="true">${origin}${page.route}</guid><dc:date>${published}</dc:date><description>${esc(page.description)}</description></item>`;
    }).join("")}</channel></rss>`);
}
await mkdir(join(out, "news"), { recursive: true });
await writeFile(join(out, "news/feed.xml"),
  `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/"><channel><title>Vix News</title><link>${origin}/news/</link><description>Vix release announcements and project updates.</description>${newsItems.map((item) => {
    const page = pages.find((entry) => entry.route === item.route);
    return `<item><title>${esc(page.title)}</title><link>${origin}${item.route}</link><guid isPermaLink="true">${origin}${item.route}</guid><dc:date>${item.published}</dc:date><description>${esc(item.summary)}</description></item>`;
  }).join("")}</channel></rss>`);
if (frenchRoutes.has("/news/")) {
  const items = newsItems.filter((item) => frenchRoutes.has(item.route));
  await mkdir(join(out, "fr/news"), { recursive: true });
  await writeFile(join(out, "fr/news/feed.xml"),
    `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xml:lang="fr" xmlns:dc="http://purl.org/dc/elements/1.1/"><channel><title>Actualités Vix</title><link>${origin}/fr/news/</link><description>Annonces de versions et nouvelles du projet Vix.</description>${items.map((item) => {
      const page = pages.find((entry) => entry.route === localizedRoute(item.route, "fr"));
      return `<item><title>${esc(page.title)}</title><link>${origin}${page.route}</link><guid isPermaLink="true">${origin}${page.route}</guid><dc:date>${item.published}</dc:date><description>${esc(page.description)}</description></item>`;
    }).join("")}</channel></rss>`);
}
await writeFile(
  join(out, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.map((p) => `<url><loc>${origin}${p.route}</loc>${engineeringPublications.has(p.route) ? `<lastmod>${engineeringPublications.get(p.route).updated || engineeringPublications.get(p.route).published}</lastmod>` : newsPublications.has(p.route) ? `<lastmod>${newsPublications.get(p.route).published}</lastmod>` : ""}</url>`).join("")}</urlset>`,
);
await writeFile(
  join(out, "robots.txt"),
  `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`,
);
await writeFile(
  join(out, "404.html"),
  shell({
    route: "/404/",
    title: "Page not found",
    description: "The requested Vix.cpp page does not exist.",
    body: '<h1>Page not found</h1><p>The address may have changed. Start at the <a href="/docs/">documentation</a> or <a href="/">home page</a>.</p>',
    available,
  }),
);
await writeFile(join(out, "fr/404.html"), shell({
  route: "/fr/404/",
  sourceRoute: "/404/",
  locale: "fr",
  title: localeData.fr.ui.notFoundTitle,
  description: localeData.fr.ui.notFoundDescription,
  body: '<h1>Page introuvable</h1><p>Cette adresse a peut-être changé. Consultez la <a href="/fr/docs/">documentation</a> ou la <a href="/fr/">page d’accueil</a>.</p>',
  available,
}));
console.log(`Built ${pages.length} pages (${pageFiles.filter((page) => page.route.startsWith(filesRoute)).length} Files documentation pages)`);
