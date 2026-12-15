import { readFile, writeFile, mkdir, readdir, cp, rm } from "node:fs/promises";
import { resolve, relative, dirname, join, extname } from "node:path";
import { Marked } from "marked";
import highlight from "highlight.js/lib/core";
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

const root = resolve(import.meta.dirname, "..");
const pagesRoot = join(root, "content/pages");
const filesRoot = join(root, "src/content/docs/domains/files");
const filesRoute = "/docs/domains/files/";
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

const sections = [
  ["Learn", "/learn/"],
  ["Documentation", "/docs/"],
  ["Engineering", "/engineering/"],
  ["Downloads", "/downloads/"],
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

const docGroups = [
  [
    "Getting started",
    [
      ["Overview", "/docs/"],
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
      ["Process", "/docs/domains/process/"],
      ["Network", "/docs/domains/network/"],
      ["Concurrency", "/docs/domains/concurrency/"],
      ["TLS", "/docs/domains/tls/"],
      ["HTTP", "/docs/domains/http/"],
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
        [["Coverage inventory", "/docs/reference/coverage/"]],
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
const plain = (value) =>
  value
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!?\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]*>/g, " ")
    .replace(/[#*`_>|]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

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

// Validate the complete publication manifest before removing the old build.
async function collectPages() {
  const byRoute = new Map();
  const replacedRoutes = new Set(filesPages.map(([, slug]) => filesPageRoute(slug)));
  const legacyRoutes = new Map();

  function register(map, route, file) {
    if (map.has(route)) {
      throw new Error(`Duplicate route ${route}: ${map.get(route)} and ${file}`);
    }
    map.set(route, file);
  }

  for (const file of await walk(pagesRoot)) {
    const route = routeOf(file);
    register(legacyRoutes, route, file);
    if (route.startsWith(filesRoute)) {
      if (!replacedRoutes.has(route)) {
        throw new Error(`Unmapped legacy Files page ${route}: ${file}. Migrate it before building.`);
      }
      console.log(`Replacing legacy page ${route} (${relative(root, file)})`);
      continue;
    }
    register(byRoute, route, file);
  }

  for (const [, slug] of filesPages) {
    const file = join(filesRoot, `${slug || "index"}.md`);
    register(byRoute, filesPageRoute(slug), file);
  }

  // Explicitly report unpublished drafts, rather than silently adding routes.
  const publishedFiles = new Set(filesPages.map(([, slug]) => join(filesRoot, `${slug || "index"}.md`)));
  for (const file of await walk(filesRoot)) {
    if (!publishedFiles.has(file)) console.warn(`Unpublished Files draft: ${relative(root, file)}`);
  }

  const pages = [];
  for (const [route, file] of [...byRoute].sort(([a], [b]) => a.localeCompare(b, "en"))) {
    let source;
    try {
      source = await readFile(file, "utf8");
    } catch (error) {
      throw new Error(`Cannot read published page ${route}: ${file}`, { cause: error });
    }
    const title = source.match(/^#\s+(.+)$/m)?.[1]?.trim();
    if (!title) throw new Error(`Missing first-level heading: ${file}`);
    if (route.startsWith(filesRoute) && !source.replace(/^#\s+.+$/m, "").trim()) {
      throw new Error(`Empty Files page: ${file}`);
    }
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
  return href === current || children.some((child) => containsRoute(child, current));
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
  const item = (node) => {
    const [label, href, children] = node;
    const own = href
      ? `<a href="${esc(href)}"${current === href ? ' aria-current="page"' : ""}>${esc(label)}</a>`
      : "";
    if (!children.length) return own;
    const open = containsRoute(node, current) ? " open" : "";
    const summary = href ? "Pages" : esc(label);
    return `<div class="sidebar-section">${own}<details${open}><summary aria-label="Browse ${esc(label)} pages">${summary}</summary><div class="sidebar-children">${children.map(item).join("")}</div></details></div>`;
  };
  return `<aside class="sidebar" aria-label="Documentation sections"><button class="docs-nav-toggle" type="button" aria-expanded="false" aria-controls="docs-nav-content" hidden>Browse documentation</button><div id="docs-nav-content" class="sidebar-inner"><label for="docs-search">Search documentation</label><input id="docs-search" type="search" placeholder="Search documentation" autocomplete="off"><ul id="search-results" class="search-results" aria-live="polite"></ul>${groups.map(([group, items]) => `<details class="sidebar-group"${items.some((node) => containsRoute(node, current)) ? " open" : ""}><summary>${esc(group)}</summary><nav aria-label="${esc(group)}">${items.map(item).join("")}</nav></details>`).join("")}</div></aside>`;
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
}) {
  const fullTitle =
    title === "Vix.cpp"
      ? "Vix.cpp — C++ programming platform"
      : `${title} | Vix.cpp`;
  const canonical = `${origin}${route}`;
  const tocHtml = toc.length
    ? `<aside class="page-toc" aria-label="On this page"><div class="toc-inner"><h2>On this page</h2><nav>${toc.map(({ id, label, depth }) => `<a class="toc-depth-${depth}" href="#${esc(id)}">${esc(label)}</a>`).join("")}</nav></div></aside>`
    : "";
  const neighborsHtml =
    isDocs && neighbors.length
      ? `<nav class="page-neighbors" aria-label="Documentation navigation">${neighbors.map(([label, target, direction]) => `<a href="${target}"><small>${direction}</small>${esc(label)}</a>`).join("")}</nav>`
      : "";
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark light"><title>${esc(fullTitle)}</title><meta name="description" content="${esc(description)}"><link rel="canonical" href="${canonical}"><meta property="og:title" content="${esc(fullTitle)}"><meta property="og:description" content="${esc(description)}"><meta property="og:image" content="${origin}/assets/vix-logo.svg"><link rel="icon" type="image/svg+xml" href="/assets/vix-logo.svg"><script>try{let t=localStorage.getItem('vix-theme');document.documentElement.dataset.theme=t==='light'||t==='dark'?t:(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark')}catch{document.documentElement.dataset.theme='dark'}</script><link rel="stylesheet" href="/assets/site.css"><script defer src="/assets/site.js"></script></head>
<body><a class="skip" href="#main">Skip to content</a><header class="site-header"><div class="masthead wrap"><a class="brand" href="/" aria-label="Vix.cpp home"><img src="/assets/vix-logo.svg" alt="" width="42" height="30"><span>Vix.cpp</span></a><nav class="mast-actions" aria-label="Vix ecosystem"><a href="https://registry.vixcpp.com/" class="ecosystem-link">Registry${externalIcon}</a><a href="https://github.com/vixcpp/vix" class="ecosystem-link">${githubIcon}<span>GitHub</span></a><button id="theme-toggle" type="button" aria-label="Switch to light theme" title="Switch to light theme">${sunIcon}${moonIcon}</button></nav></div><nav class="main-nav" aria-label="Main navigation"><div class="wrap nav-inner">${links(route)}</div></nav></header>
<div class="page-shell wrap ${isDocs ? "with-sidebar" : ""}">${isDocs ? sidebar(route, available) : ""}<main id="main" class="content ${isHome ? "home" : ""}${isDownloads ? " downloads" : ""}"><article class="prose">${body}</article>${neighborsHtml}</main>${isDocs ? tocHtml : ""}</div>
<footer class="site-footer"><div class="wrap"><p>Vix.cpp is a C++ programming platform. Documentation describes the supported contract and its limits.</p><nav aria-label="Footer"><a href="/docs/">Documentation</a><a href="/downloads/">Downloads</a><a href="/community/">Community</a><a href="https://registry.vixcpp.com">Registry</a><a href="https://github.com/vixcpp/vix/blob/main/LICENSE">License</a></nav></div></footer></body></html>`;
}

const pageFiles = await collectPages();
const available = new Set(pageFiles.map(({ route }) => route));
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
    .push({ code, path, title: title.replace(/^\w{5}\s+[—-]\s+/, "") });
}
const pages = [];
for (const { route, source, title } of pageFiles) {
  const description = plain(source.replace(/^#\s+.+$/m, "")).slice(0, 180);
  const isDocs = route.startsWith("/docs/") || route.startsWith("/learn/");
  const headings = [];
  const usedIds = new Set();
  const markdown = new Marked({
    gfm: true,
    renderer: {
      heading({ tokens, depth }) {
        const html = this.parser.parseInline(tokens);
        const label = html
          .replace(/<[^>]+>/g, "")
          .replaceAll("&amp;", "&")
          .replaceAll("&lt;", "<")
          .replaceAll("&gt;", ">");
        const base =
          label
            .toLowerCase()
            .normalize("NFKD")
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "") || "section";
        let id = base;
        let suffix = 2;
        while (usedIds.has(id)) id = `${base}-${suffix++}`;
        usedIds.add(id);
        if (depth === 2 || depth === 3) headings.push({ id, label, depth });
        return `<h${depth} id="${id}">${html}</h${depth}>`;
      },
      code({ text, lang }) {
        const language =
          codeLanguages[(lang || "").split(/\s+/)[0].toLowerCase()];
        const html = language
          ? highlight.highlight(text, { language, ignoreIllegals: true }).value
          : esc(text);
        return `<pre class="code-block"><code${language ? ` class="language-${language}"` : ""}>${html}</code></pre>`;
      },
    },
  });
  // The home page is rendered in two parts below. Do not render it twice,
  // otherwise heading IDs are allocated twice and the generated anchors drift.
  let body = route === "/" ? "" : markdown.parse(source);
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
                `<li><a href="${entry.path}">${entry.code}</a> — ${esc(entry.title)}</li>`,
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
    const [intro, ...following] = source.split("<!-- home-split -->");
    body = `<div class="home-hero"><div class="hero-copy">${markdown.parse(intro)}</div><img src="/assets/vix-logo.svg" alt="Official Vix fox" width="300" height="215"></div>${markdown.parse(following.join(""))}`;
  }
  if (route === "/downloads/" || route === "/downloads/archive/") {
    const downloads = await renderDownloads(root);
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
  const position = docSequence.findIndex(([, href]) => href === route);
  const neighbors =
    position < 0
      ? []
      : [
          ...(position > 0
            ? [
                [
                  docSequence[position - 1][0],
                  docSequence[position - 1][1],
                  "Previous",
                ],
              ]
            : []),
          ...(position + 1 < docSequence.length
            ? [
                [
                  docSequence[position + 1][0],
                  docSequence[position + 1][1],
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
  });
  const target = join(out, route.slice(1), "index.html");
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, html);
  pages.push({
    route,
    title,
    description,
    headings,
    text: plain(source).slice(0, 20000),
  });
}
await writeFile(
  join(out, "search-index.json"),
  JSON.stringify(
    pages.filter(
      (p) => p.route.startsWith("/docs/") || p.route.startsWith("/learn/"),
    ),
  ),
);
await writeFile(
  join(out, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.map((p) => `<url><loc>${origin}${p.route}</loc></url>`).join("")}</urlset>`,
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
console.log(`Built ${pages.length} pages (${filesPages.length} Files documentation pages)`);
