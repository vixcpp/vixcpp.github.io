# Vix.cpp

**A C++ programming platform for native software development.**

Write and run ordinary C++20 programs with a shared Standard, system libraries, and an integrated Toolchain.

<div class="home-actions"><a class="home-action-primary" href="/downloads/">Get Vix</a><a class="home-action-secondary" href="/learn/first-program/">Get started</a><a class="home-action-text" href="/docs/">Documentation</a></div>

<!-- HOME_HERO_END -->

<section class="home-section home-platform" aria-labelledby="home-platform-title">
  <div class="home-section-heading"><p class="home-kicker">The platform</p><h2 id="home-platform-title">C++ programs, connected tools</h2><p>Vix brings common programming contracts, system capabilities, project tools, and dependencies into one SDK. Choose the parts your program needs.</p></div>
  <div class="home-foundations">
    <article><h3><a href="/docs/standard/">Standard</a></h3><p>Shared contracts for results, errors, completion, cancellation, timing, input, output, and arguments.</p></article>
    <article><h3><a href="/docs/domains/">Domains</a></h3><p>System libraries that use the Standard and document their own platform boundaries.</p></article>
    <article><h3><a href="/docs/toolchain/">Toolchain</a></h3><p>Create, build, run, test, and maintain C++ source files and projects.</p></article>
    <article><h3><a href="/docs/toolchain/dependencies/">Packages</a></h3><p>Declare dependencies, record selections in a lockfile, and use Git or a configured Registry.</p></article>
  </div>
  <div class="home-domains"><h3>Six integrated Domains</h3><nav aria-label="Vix Domains"><a href="/docs/domains/files/">Files</a><a href="/docs/domains/process/">Process</a><a href="/docs/domains/network/">Network</a><a href="/docs/domains/concurrency/">Concurrency</a><a href="/docs/domains/tls/">TLS</a><a href="/docs/domains/http/">HTTP</a></nav></div>
</section>

<section class="home-section" aria-labelledby="home-build-title">
  <div class="home-section-heading"><p class="home-kicker">What can you build?</p><h2 id="home-build-title">Four ways to get started</h2><p>These examples show where Vix can help. They do not limit what you can build with C++.</p></div>
  <div class="home-use-grid">
    <article class="home-use-card"><svg aria-hidden="true" viewBox="0 0 32 32"><rect x="3" y="5" width="26" height="22" rx="3"/><path d="m8 12 5 4-5 4M16 21h8"/></svg><h3>Command Line</h3><p>Build command-line applications, developer utilities, and automation tools with C++ and the Vix Toolchain.</p><a href="/learn/first-program/">Run your first program</a></article>
    <article class="home-use-card"><svg aria-hidden="true" viewBox="0 0 32 32"><rect x="4" y="4" width="24" height="24" rx="3"/><path d="M10 4v24M16 11h7m-7 5h4"/></svg><h3>Systems Programming</h3><p>Work with files, processes, system resources, and concurrent execution in native software.</p><a href="/docs/domains/files/">Explore system Domains</a></article>
    <article class="home-use-card"><svg aria-hidden="true" viewBox="0 0 32 32"><circle cx="7" cy="16" r="3"/><circle cx="25" cy="8" r="3"/><circle cx="25" cy="24" r="3"/><path d="m10 15 12-6m-12 8 12 6"/></svg><h3>Networking</h3><p>Build TCP clients and servers, authenticated TLS transport, and bounded HTTP/1.1 exchanges.</p><a href="/docs/domains/network/">Explore Network and HTTP</a></article>
    <article class="home-use-card"><svg aria-hidden="true" viewBox="0 0 32 32"><rect x="3" y="6" width="20" height="16" rx="2"/><path d="M8 26h15M13 22v4M26 12h3v15h-8v-3"/></svg><h3>Cross-Platform Software</h3><p>Develop for published Linux, Windows, and macOS hosts. Complete archives also include Android and WASI target SDKs.</p><a href="/docs/platforms/">Check platform boundaries</a></article>
  </div>
</section>

<section class="home-section home-workflow" aria-labelledby="home-workflow-title">
  <div class="home-section-heading"><p class="home-kicker">From source to project</p><h2 id="home-workflow-title">Start with one file. Grow into a project.</h2><p>Run a source file directly, or describe targets, tests, and dependencies in <a href="/docs/toolchain/manifests/vix-toml/"><code>vix.toml</code></a>. The matching Vix SDK and a compatible C++20 toolchain are required to build.</p></div>
  <div class="home-workflow-grid"><div><p class="home-workflow-caption">Create a project in a new directory, then run the other commands from its project root.</p><div class="home-workflow-steps"><a href="/docs/toolchain/commands/new/"><code>vix new &lt;path&gt;</code><span>Create a project</span></a><a href="/docs/toolchain/commands/build/"><code>vix build</code><span>Build its targets</span></a><a href="/docs/toolchain/commands/run/"><code>vix run</code><span>Run an executable</span></a><a href="/docs/toolchain/commands/test/"><code>vix test</code><span>Run declared tests</span></a></div></div><div class="home-workflow-detail"><h3>Dependencies and build systems</h3><p><a href="/docs/toolchain/dependencies/">Declare dependencies</a> in a project and record resolved selections in <code>vix.lock</code>. Git sources and configured Registries participate in package workflows; remote availability depends on the endpoint and its trust configuration.</p><p>Linux x86-64 has a qualified native build-engine path. Other published hosts currently use a generated CMake compatibility backend for native manifests. <a href="/docs/toolchain/build-system/">Read the build-system boundaries</a>.</p></div></div>
</section>

<section class="home-section home-release" aria-labelledby="home-release-title"><div class="home-section-heading"><p class="home-kicker">Published software</p><h2 id="home-release-title">Get the current Vix release</h2><p>Choose a complete host distribution and check its <a href="/docs/platforms/">platform qualification</a> before installing.</p></div><!-- HOME_LATEST_RELEASE --></section>

<section class="home-section home-community" aria-labelledby="home-community-title"><div class="home-section-heading"><p class="home-kicker">Open development</p><h2 id="home-community-title">Read the work. Join the conversation.</h2><p>Vix is developed by <a href="https://softadastra.com/">Softadastra</a> with public engineering records and discussion.</p></div><div class="home-community-links"><a href="/engineering/"><strong>Engineering</strong><span>Research, decisions, and qualification</span></a><a href="/engineering/evolution/proposals/"><strong>Evolution proposals</strong><span>Public semantic change records</span></a><a href="/community/"><strong>Community</strong><span>Participation and contribution paths</span></a><a href="https://github.com/vixcpp/vix/discussions"><strong>Discussions</strong><span>Questions, ideas, and feedback</span></a><a href="/news/"><strong>News</strong><span>Release announcements and project updates</span></a></div></section>
