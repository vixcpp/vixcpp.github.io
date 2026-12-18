import { readFile, writeFile, mkdir, readdir, cp, rm } from "node:fs/promises";
import { resolve, relative, dirname, join, extname } from "node:path";
import { Marked } from "marked";
import highlight from "highlight.js/lib/core";
import { renderHomepage } from "./homepage.mjs";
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
import { loadTechnicalStatus, renderTechnicalStatus } from "./technical-status.mjs";
import { renderReleasePages } from "./release-pages.mjs";
import { loadVepSnapshot, renderVepIndex } from "./vep-index.mjs";
import { loadNews, renderNewsIndex } from "./news.mjs";
import { loadSchedule, renderSchedule } from "./release-schedule.mjs";

const root = resolve(import.meta.dirname, "..");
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
    for (const label of ["vix::Result", "vix::Error", "vix::ErrorIdentity", "ErrorIdentity"])
      routes.set(label, "/docs/standard/results-errors/");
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
function consoleMarkup(source) {
  let atStart = true;
  let commandCount = 0;
  const html = source.split("\n").map((line) => {
    if (atStart && line.startsWith("$ ")) {
      commandCount++;
      return `<span class="terminal-prompt">$ </span><span class="terminal-command">${esc(line.slice(2))}</span>`;
    }
    atStart = false;
    return esc(line);
  }).join("\n");
  return { html, commandCount };
}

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
  ["Execution and safety", [["Execution model", "execution-model"], ["Ownership and synchronization", "ownership-and-synchronization"], ["Results and notifications", "results-and-notifications"], ["Cancellation and deadlines", "cancellation-deadlines"]]],
  ["Resource lifecycle", [["Capacity and shutdown", "capacity-and-shutdown"], ["Correctness and troubleshooting", "correctness-and-troubleshooting"]]],
  ["Reference", [["Platform support", "platform-support"], ["API reference", "api-reference"]]],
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
  ["Handshake and lifecycle", `${tlsRoute}handshake-and-lifecycle/`],
  ["Secure streams", `${tlsRoute}secure-streams/`],
  ["Cancellation and deadlines", `${tlsRoute}cancellation-and-deadlines/`],
  ["Shutdown and truncation", `${tlsRoute}shutdown-and-truncation/`],
  ["Ownership and concurrency", `${tlsRoute}ownership-and-concurrency/`],
  ["Provider and platform", `${tlsRoute}provider-and-platform/`],
  ["Production considerations", `${tlsRoute}production-considerations/`],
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
  ["Streams and framing", `${networkRoute}streams-and-framing/`],
  ["Operation outcomes", `${networkRoute}operation-outcomes/`],
  ["Cancellation and deadlines", `${networkRoute}cancellation-and-deadlines/`],
  ["Ownership and concurrency", `${networkRoute}ownership-and-concurrency/`],
  ["Shutdown and cleanup", `${networkRoute}shutdown-and-cleanup/`],
  ["Resource limits", `${networkRoute}resource-limits/`],
  ["Security", `${networkRoute}security/`],
  ["Platform support", `${networkRoute}platform-support/`],
  ["Troubleshooting", `${networkRoute}troubleshooting/`],
  ["API reference", `${networkRoute}api-reference/`],
];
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
  [
    "Getting started",
    [
      ["Overview", "/docs/"],
      ["Technical status", "/docs/statuses/"],
      ["Project policies", "/docs/project/", [
        ["Versioning", "/docs/project/versioning/"],
        ["Compatibility", "/docs/project/compatibility/"],
        ["Maintenance", "/docs/project/maintenance/"],
      ]],
      [
        "Installation",
        "/docs/installation/",
        [
          ["Migration", "/docs/installation/migration/"],
          ["Release verification", "/docs/installation/verification/"],
        ],
      ],
      ["First program", "/learn/first-program/"],
      ["First project", "/learn/first-project/"],
    ],
  ],
  [
    "Standard",
    [
      ["Overview", "/docs/standard/"],
      ["Results and errors", "/docs/standard/results-errors/"],
      [
        "Completion and cancellation",
        "/docs/standard/completion-cancellation/",
      ],
      ["Time and deadlines", "/docs/standard/time/"],
      ["Input and output", "/docs/standard/input-output/"],
      ["Arguments", "/docs/standard/arguments/"],
    ],
  ],
  [
    "Domains",
    [
      ["Overview", "/docs/domains/"],
      ["Files", null, filesNavigation],
      ["Process", null, processNavigation],
      ["Network", null, networkNavigation],
      ["Concurrency", null, concurrencyNavigation],
      ["TLS", null, tlsNavigation],
      ["HTTP", null, httpNavigation],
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
    if (!source.replace(/^#\s+.+$/m, "").trim()) throw new Error(`Empty published page: ${file}`);
    pages.push({ route, file, source, title });
  }
  return pages;
}

function links(current) {
  return sections
    .map(
      ([label, href]) =>
        `<a href="${href}"${current === href || (href !== "/" && current.startsWith(href)) ? ' aria-current="page"' : ""}>${label}</a>`,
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
    const visibleHref = href && available.has(href) ? href : null;
    return visibleHref || nested.length ? [label, visibleHref, nested] : null;
  };
  return docGroups
    .map(([group, entries]) => [group, entries.map(filter).filter(Boolean)])
    .filter(([, entries]) => entries.length);
}

function containsRoute([, href, children], current) {
  return href === current || (references.some((reference) => reference.routePrefix === href) && current.startsWith(href)) || children.some((child) => containsRoute(child, current));
}

function navigationSequence(groups) {
  const flatten = ([label, href, children]) => [
    ...(href ? [[label, href]] : []),
    ...children.flatMap(flatten),
  ];
  const sequence = groups.flatMap(([, items]) => items.flatMap(flatten));
  const seen = new Set();
  for (const [, route] of sequence) {
    if (seen.has(route)) throw new Error(`Duplicate navigation route: ${route}`);
    seen.add(route);
  }
  return sequence;
}

function sidebar(current, available) {
  const groups = docItems(available);
  const item = (node, parentKey) => {
    const [label, href, children] = node;
    if (!children.length)
      return `<a href="${esc(href)}"${current === href ? ' aria-current="page"' : ""}>${esc(label)}</a>`;
    const open = containsRoute(node, current) ? " open" : "";
    const key = `${parentKey}/${href || label}`;
    const overview = href && !children.some((child) => child[1] === href)
      ? `<a class="sidebar-overview" href="${esc(href)}"${current === href ? ' aria-current="page"' : ""}>Overview</a>` : "";
    return `<details class="sidebar-section" data-nav-key="${esc(key)}"${open}><summary>${esc(label)}</summary><div class="sidebar-children">${overview}${children.map((child) => item(child, key)).join("")}</div></details>`;
  };
  return `<aside class="sidebar" aria-label="Documentation sections"><button class="docs-nav-toggle" type="button" aria-expanded="false" aria-controls="docs-nav-content" hidden>Browse documentation</button><div id="docs-nav-content" class="sidebar-inner"><label for="docs-search">Search docs, releases and engineering</label><input id="docs-search" type="search" placeholder="Search docs, releases and engineering" autocomplete="off"><ul id="search-results" class="search-results" aria-live="polite"></ul>${groups.map(([group, items]) => `<details class="sidebar-group" data-nav-key="group:${esc(group)}"${group === "Toolchain" || items.some((node) => containsRoute(node, current)) ? " open" : ""}><summary>${esc(group)}</summary><nav aria-label="${esc(group)}">${items.map((node) => item(node, group)).join("")}</nav></details>`).join("")}</div></aside>`;
}
const externalIcon =
  '<svg aria-hidden="true" viewBox="0 0 16 16" width="13" height="13" fill="none"><path d="M6 3h7v7M13 3 5 11" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const githubIcon =
  '<svg aria-hidden="true" viewBox="0 0 24 24" width="17" height="17" fill="currentColor"><path d="M12 .9a11.1 11.1 0 0 0-3.51 21.63c.55.1.76-.24.76-.54v-2.13c-3.1.68-3.76-1.32-3.76-1.32-.5-1.28-1.23-1.62-1.23-1.62-1.01-.69.08-.68.08-.68 1.12.08 1.71 1.15 1.71 1.15 1 .1.99-.73 2.72-1.13-2.48-.28-5.09-1.24-5.09-5.48 0-1.21.43-2.2 1.14-2.98-.11-.28-.5-1.42.11-2.95 0 0 .93-.3 3.05 1.14a10.6 10.6 0 0 1 5.56 0c2.12-1.44 3.05-1.14 3.05-1.14.6 1.53.22 2.67.1 2.95.72.78 1.14 1.77 1.14 2.98 0 4.25-2.61 5.2-5.1 5.47.38.33.73.98.73 1.98v2.94c0 .3.2.65.77.54A11.1 11.1 0 0 0 12 .9Z"/></svg>';
const sunIcon =
  '<svg class="theme-sun" aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/></svg>';
const moonIcon =
  '<svg class="theme-moon" aria-hidden="true" viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 15.6A8.5 8.5 0 0 1 8.4 3.5 8.5 8.5 0 1 0 20.5 15.6Z"/></svg>';
function shell({
  route,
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
  const fullTitle =
    title === "Vix.cpp"
      ? "Vix.cpp: C++ programming platform"
      : `${title} | Vix.cpp`;
  const canonical = `${origin}${route}`;
  const articlePublication = engineeringPublication || newsPublication;
  const structuredData = articlePublication ? `<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@type": newsPublication ? "NewsArticle" : "TechArticle",
    headline: title,
    description,
    datePublished: articlePublication.published,
    ...(engineeringPublication?.updated ? { dateModified: engineeringPublication.updated } : {}),
    articleSection: engineeringPublication?.topic || newsPublication.category,
    mainEntityOfPage: canonical,
  }).replaceAll("<", "\\u003c")}</script>` : "";
  const tocHtml = isDocs && toc.length
    ? `<details class="inline-toc"><summary>On this page</summary><nav aria-label="On this page">${toc.map(({ id, label, depth }) => `<a class="toc-depth-${depth}" href="#${esc(id)}">${esc(label)}</a>`).join("")}</nav></details>`
    : "";
  const articleBody = tocHtml ? body.replace(/(<h1\b[^>]*>[\s\S]*?<\/h1>)/, `$1${tocHtml}`) : body;
  const neighborsHtml =
    isDocs && neighbors.length
      ? `<nav class="page-neighbors" aria-label="Documentation navigation">${neighbors.map(([label, target, direction]) => `<a href="${target}"><small>${direction}</small>${esc(label).replaceAll("::", "::<wbr>")}</a>`).join("")}</nav>`
      : "";
  const discussHref = engineeringPublication || newsPublication
    ? "https://github.com/vixcpp/vix/discussions/categories/general" : null;
  const discussHtml = discussHref ? `<aside class="discussion-invite"><h2>Discuss this publication</h2><p>Comments and questions use <a href="${discussHref}">Vix GitHub Discussions</a>. A GitHub account is required to post. Read the <a href="/community/guidelines/">community guidelines</a> before participating.</p></aside>` : "";
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark light"><title>${esc(fullTitle)}</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${canonical}"><meta property="og:title" content="${esc(fullTitle)}"><meta property="og:description" content="${esc(description)}"><meta property="og:image" content="${origin}/assets/vix-logo.svg">${articlePublication ? `<meta property="article:published_time" content="${articlePublication.published}">${engineeringPublication?.updated ? `<meta property="article:modified_time" content="${engineeringPublication.updated}">` : ""}` : ""}<link rel="alternate" type="application/rss+xml" title="Vix Engineering" href="/engineering/feed.xml"><link rel="alternate" type="application/rss+xml" title="Vix News" href="/news/feed.xml">${structuredData}<link rel="icon" type="image/svg+xml" href="/assets/vix-logo.svg"><script>try{let t=localStorage.getItem('vix-theme');document.documentElement.dataset.theme=t==='light'||t==='dark'?t:(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark')}catch{document.documentElement.dataset.theme='dark'}</script><link rel="stylesheet" href="/assets/site.css"><script defer src="/assets/site.js"></script></head>
<body><a class="skip" href="#main">Skip to content</a><header class="site-header"><div class="masthead wrap"><a class="brand" href="/" aria-label="Vix.cpp home"><img src="/assets/vix-logo.svg" alt="" width="54" height="39"><span>Vix.cpp</span></a><nav class="mast-actions" aria-label="Vix ecosystem"><a href="https://registry.vixcpp.com/" class="ecosystem-link">Registry${externalIcon}</a><a href="https://github.com/vixcpp/vix" class="ecosystem-link">${githubIcon}<span>GitHub</span></a><button id="theme-toggle" type="button" aria-label="Switch to light theme" title="Switch to light theme">${sunIcon}${moonIcon}</button></nav></div><nav class="main-nav" aria-label="Main navigation"><div class="wrap nav-inner">${links(route)}</div></nav></header>
<div class="page-shell wrap ${isDocs ? "with-sidebar" : ""}">${isDocs ? sidebar(route, available) : ""}<main id="main" class="content ${isHome ? "home" : ""}${isDownloads ? " downloads" : ""}${route.startsWith("/releases/") ? " releases" : ""}${route.startsWith("/engineering/") ? " engineering" : ""}${route === "/engineering/" ? " engineering-landing" : ""}${route.startsWith("/news/") ? " news" : ""}"><article class="prose">${articleBody}</article>${discussHtml}${neighborsHtml}</main></div>
<footer class="site-footer"><div class="wrap"><p>Vix.cpp is a C++ programming platform. Documentation describes the supported contract and its limits.</p><nav aria-label="Footer"><a href="/docs/">Documentation</a><a href="/downloads/">Downloads</a><a href="/releases/">Releases</a><a href="/community/">Community</a><a href="https://registry.vixcpp.com">Registry</a><a href="https://github.com/vixcpp/vix/blob/main/LICENSE">License</a></nav></div></footer></body></html>`;
}

const pageFiles = await collectPages();
const vepIndexHtml = renderVepIndex(await loadVepSnapshot(root));
const downloadPages = await renderDownloads(root);
const newsItems = await loadNews(root, downloadPages.catalog, pageFiles);
const scheduleEntries = await loadSchedule(root, downloadPages.catalog);
const scheduleHtml = renderSchedule(scheduleEntries);
const newsPublications = new Map(newsItems.map((item) => [item.route, item]));
const newsIndexHtml = renderNewsIndex(newsItems, pageFiles);
const engineeringRecentHtml = `<div class="engineering-publication-list">${[...engineeringPublications.values()]
  .sort((a, b) => b.published.localeCompare(a.published) || a.route.localeCompare(b.route))
  .slice(0, 6).map((item) => {
    const page = pageFiles.find((entry) => entry.route === item.route);
    return `<article class="engineering-publication-entry"><p class="publication-meta"><span>${esc(item.type)}</span><span><time datetime="${item.published}">${esc(item.published)}</time></span><span>${esc(item.topic)}</span></p><h3><a href="${item.route}">${esc(page.title)}</a></h3><p>${esc(descriptionOf(page.source))}</p></article>`;
  }).join("")}</div>`;
const releasePages = await renderReleasePages(root, downloadPages.catalog);
for (const page of releasePages)
  if (pageFiles.some(existing => existing.route === page.route)) throw new Error(`Duplicate release route: ${page.route}`);
const referenceSequences = new Map(references.map((reference) => [
  reference.routePrefix,
  reference.routePrefix === filesReferenceRoute
    ? filesReferenceSequence
    : pageFiles.filter((page) => page.route.startsWith(reference.routePrefix)).map((page) => [page.title, page.route]),
]));
const available = new Set(pageFiles.map(({ route }) => route));
for (const page of releasePages) available.add(page.route);
const technicalStatusHtml = renderTechnicalStatus(await loadTechnicalStatus(root, downloadPages.catalog, available));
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
for (const { route, source: pageSource, title } of pageFiles) {
  const insertions = {
    "/docs/statuses/": ["<!-- TECHNICAL_STATUS_REGISTRY -->", technicalStatusHtml],
    "/engineering/evolution/proposals/": ["<!-- VEP_INDEX -->", vepIndexHtml],
    "/engineering/": ["<!-- ENGINEERING_RECENT -->", engineeringRecentHtml],
    "/news/": ["<!-- NEWS_INDEX -->", newsIndexHtml],
    "/releases/schedule/": ["<!-- RELEASE_SCHEDULE -->", scheduleHtml],
  };
  const insertion = insertions[route];
  const source = insertion ? pageSource.replace(...insertion) : pageSource;
  if (insertion && source === pageSource) throw new Error(`Missing insertion point: ${route}`);
  const description = route === "/"
    ? "A C++ programming platform for native software development."
    : route === "/docs/statuses/"
      ? "Published technical issues and limitations for Vix releases, with version and platform scope."
      : descriptionOf(source);
  const isDocs = route.startsWith("/docs/") || route.startsWith("/learn/");
  const engineeringPublication = engineeringPublications.get(route);
  const newsPublication = newsPublications.get(route);
  const headings = [];
  const usedIds = new Set();
  const reference = references.find((entry) => route.startsWith(entry.routePrefix));
  const referenceDeclaration = reference?.inventory.symbols.find((item) => item.route === route)?.declaration;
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
        const target = !insideLink && (symbolLinks.get(value)
          || (call?.[1] && symbolLinks.get(`${call[1]}::${call[2]}()`))
          || (call && contextual[call[2]] && `${filesReferenceRoute}${contextual[call[2]]}/`)
          || (call && symbolLinks.get(`${call[2]}()`)));
        return target ? `<a href="${esc(target)}">${code}</a>` : code;
      },
      heading({ tokens, depth }) {
        const html = this.parser.parseInline(tokens);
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
        let id = base;
        let suffix = 2;
        while (usedIds.has(id)) id = `${base}-${suffix++}`;
        usedIds.add(id);
        if (depth === 2 || depth === 3) headings.push({ id, label, depth });
        const symbolHeading = depth === 1 && reference;
        const display = symbolHeading
          ? html.split(/(<[^>]+>)/g).map((part, index) => index % 2 ? part : part.replaceAll("::", "::<wbr>")).join("")
          : html;
        return `<h${depth}${symbolHeading ? ' class="symbol-heading"' : ""} id="${id}">${display}</h${depth}>`;
      },
      code({ text, lang }) {
        const requestedLanguage = (lang || "").split(/\s+/)[0].toLowerCase();
        const language = codeLanguages[requestedLanguage];
        const isConsole = requestedLanguage === "console" || requestedLanguage === "terminal";
        const terminal = isConsole ? consoleMarkup(text) : null;
        const html = terminal ? terminal.html : language
          ? highlight.highlight(text, { language, ignoreIllegals: true }).value
          : esc(text);
        const linked = language === "cpp" && referenceDeclaration &&
          text.replace(/\s+/g, " ").trim() === referenceDeclaration.replace(/\s+/g, " ").trim()
          ? linkSignatureTypes(html, signatureLinks.get(reference.routePrefix)) : html;
        const title = (lang || "").match(/(?:^|\s)title=(?:"([^"]+)"|'([^']+)'|([^\s]+))/)?.slice(1).find(Boolean);
        const label = title || codeLabels[requestedLanguage] || requestedLanguage || "Text";
        const codeClass = isConsole ? "console" : requestedLanguage || "text";
        return `<div class="code-panel ${isConsole ? "code-panel--terminal" : "code-panel--source"}"${terminal?.commandCount ? ' data-has-commands="true"' : ""}><div class="code-header"><span class="code-label">${esc(label)}</span><span class="code-actions"></span></div><pre class="code-block"><code class="language-${esc(codeClass)}">${linked}</code></pre></div>`;
      },
    },
  });
  // Render home once so heading IDs and the search index stay in sync.
  let body = route === "/" ? "" : markdown.parse(source);
  if (route === "/docs/platforms/") {
    const tableLabels = new Map([
      ["Operating system", "Native host platforms"],
      ["Host", "Host build requirements"],
      ["Target", "Cross-compilation targets"],
      ["Component", "Component availability"],
    ]);
    body = body.replace(/<table>[\s\S]*?<\/table>/g, (table) => {
      const label = tableLabels.get(table.match(/<th>([^<]+)<\/th>/)?.[1]);
      if (!label) return table;
      const className = `platform-table${label === "Component availability" ? " platform-table--components" : ""}`;
      return `<div class="technical-table-scroll" role="region" aria-label="${label}" tabindex="0">${table.replace("<table>", `<table class="${className}">`).replaceAll("<th>", '<th scope="col">')}</div>`;
    });
  }
  if (engineeringPublication) {
    const summary = `<p class="publication-meta"><span>${esc(engineeringPublication.topic)}</span><span>Published <time datetime="${engineeringPublication.published}">${engineeringPublication.published}</time></span>${engineeringPublication.updated ? `<span>Updated <time datetime="${engineeringPublication.updated}">${engineeringPublication.updated}</time></span>` : ""}</p>`;
    body = body.replace(/(<h1\b[^>]*>[\s\S]*?<\/h1>)/, `$1${summary}`);
  }
  if (newsPublication) {
    const summary = `<p class="publication-meta"><span>${esc(newsPublication.category)}</span><span>Published <time datetime="${newsPublication.published}">${esc(newsPublication.published)}</time></span></p>`;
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
    body += [...diagnosticGroups]
      .sort(([a], [b]) => "CLRBMPGTA".indexOf(a) - "CLRBMPGTA".indexOf(b))
      .map(
        ([category, entries]) =>
          `<section><h2>${categoryNames[category]}</h2><ul>${entries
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
  }
  if (route === "/") {
    body = renderHomepage(source, markdown, downloadPages.index.latest_stable, downloadPages.catalog.notes);
  }
  if (route === "/downloads/" || route === "/downloads/archive/") {
    const downloads = downloadPages;
    body += route === "/downloads/" ? downloads.html : downloads.archiveHtml;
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
    route,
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
  const target = join(out, route.slice(1), "index.html");
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, html);
  pages.push({
    route,
    title,
    description,
    headings,
    text: (route === "/"
      ? plainHtml(body.replace(/<svg\b[\s\S]*?<\/svg>/g, "")).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()
      : plain(source)).slice(0, 20000),
  });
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
await writeFile(
  join(out, "search-index.json"),
  JSON.stringify(
    pages.filter(
      (p) => p.route.startsWith("/docs/") || p.route.startsWith("/learn/") || p.route.startsWith("/engineering/") || p.route.startsWith("/releases/") || p.route.startsWith("/news/"),
    ),
  ),
);
await mkdir(join(out, "engineering"), { recursive: true });
const engineeringFeedItems = [...engineeringPublications.values()]
  .map((item) => ({ ...item, page: pages.find((page) => page.route === item.route) }))
  .sort((a, b) => b.published.localeCompare(a.published) || a.route.localeCompare(b.route));
await writeFile(join(out, "engineering/feed.xml"),
  `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/"><channel><title>Vix Engineering</title><link>${origin}/engineering/</link><description>Research, decisions, evolution and qualification behind Vix.cpp.</description>${engineeringFeedItems.map(({ route, published, page }) => `<item><title>${esc(page.title)}</title><link>${origin}${route}</link><guid isPermaLink="true">${origin}${route}</guid><dc:date>${published}</dc:date><description>${esc(page.description)}</description></item>`).join("")}</channel></rss>`);
await mkdir(join(out, "news"), { recursive: true });
await writeFile(join(out, "news/feed.xml"),
  `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/"><channel><title>Vix News</title><link>${origin}/news/</link><description>Vix release announcements and project updates.</description>${newsItems.map((item) => {
    const page = pages.find((entry) => entry.route === item.route);
    return `<item><title>${esc(page.title)}</title><link>${origin}${item.route}</link><guid isPermaLink="true">${origin}${item.route}</guid><dc:date>${item.published}</dc:date><description>${esc(item.summary)}</description></item>`;
  }).join("")}</channel></rss>`);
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
console.log(`Built ${pages.length} pages (${pageFiles.filter((page) => page.route.startsWith(filesRoute)).length} Files documentation pages)`);
