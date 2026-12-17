const escape = (value) => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');

export const heroSource = `#include <vix/Print.hpp>
#include <vix/Result.hpp>

vix::Result<int> half(int n)
{
    if (n % 2 != 0)
        return vix::Error(
            vix::ErrorIdentity::define<"number">(1), "odd number");
    return n / 2;
}

int main()
{
    auto result = half(42);
    if (!result)
        return 1;
    return vix::print(result.take()) ? 0 : 1;
}`;

export const heroTerminal = `$ vix main.cpp
21`;

export function renderLatestRelease(latest, notes = {}) {
  if (!latest || !/^v\d+\.\d+\.\d+$/.test(latest.tag) ||
      !/^\d{4}-\d{2}-\d{2}T/.test(latest.published_at))
    throw new Error('Homepage needs a verified stable release');
  const published = new Date(latest.published_at);
  if (Number.isNaN(published.valueOf())) throw new Error('Invalid stable publication date');
  const date = new Intl.DateTimeFormat('en-US', {
    timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric',
  }).format(published);
  const type = notes[latest.tag]?.type || 'Stable release';
  const summary = notes[latest.tag]?.summary || 'Read the release details for changes and qualification.';
  const hosts = latest.host_distributions || [];
  const hostNames = ['linux', 'windows', 'macos']
    .filter((os) => hosts.some((row) => row.os === os))
    .map((os) => ({ linux: 'Linux', windows: 'Windows', macos: 'macOS' })[os]);
  const hostList = hostNames.length > 2
    ? `${hostNames.slice(0, -1).join(', ')}, and ${hostNames.at(-1)}`
    : hostNames.join(' and ');
  const availability = hosts.length && hostNames.length
    ? `<p class="home-release-hosts">${hosts.length} complete host archives for ${escape(hostList)}.</p>`
    : '';
  return `<div class="home-release-summary"><p class="home-kicker">Latest stable release</p>` +
    `<h3>Vix ${escape(latest.tag.slice(1))}</h3>` +
    `<p class="home-release-meta">${escape(type)} <span aria-hidden="true">·</span> ` +
    `<time datetime="${escape(latest.published_at.slice(0, 10))}">${escape(date)}</time></p>` +
    `<p>${escape(summary)}</p>${availability}<div class="home-inline-links">` +
    `<a href="/releases/${escape(latest.tag)}/">Release details</a>` +
    `<a href="/downloads/">Choose a distribution</a></div></div>`;
}

export function renderHomepage(source, markdown, latest, notes) {
  const heroMarker = '<!-- HOME_HERO_END -->';
  const releaseMarker = '<!-- HOME_LATEST_RELEASE -->';
  if (source.split(heroMarker).length !== 2 || source.split(releaseMarker).length !== 2)
    throw new Error('Homepage requires one hero boundary and one release insertion point');
  const [intro, sections] = source.split(heroMarker);
  const code = markdown.parse(`\`\`\`cpp title=main.cpp\n${heroSource}\n\`\`\``)
    .replace('<pre class="code-block">', '<pre class="code-block" tabindex="0" aria-label="C++ source; scroll horizontally on narrow screens">');
  const terminal = markdown.parse(`\`\`\`console title=Terminal\n${heroTerminal}\n\`\`\``);
  const example = `<div class="home-example" aria-label="C++ source and example execution">${code}` +
    `<p class="home-code-hint">Scroll the source code horizontally to read the full line.</p>${terminal}` +
    `<p class="home-example-note">Illustrative output. The first run may also show build progress.</p></div>`;
  return `<div class="home-hero"><div class="home-hero-copy">${markdown.parse(intro)}</div>${example}</div>` +
    markdown.parse(sections.replace(releaseMarker, renderLatestRelease(latest, notes)));
}
