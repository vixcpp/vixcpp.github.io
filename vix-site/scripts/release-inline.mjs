// Release copy accepts only plain text, single-backtick code and explicit links.
const escape = value => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const token = /\[([^\]\n]+)\]\(([^\s)]+)\)|`([^`\n]+)`/g;
const safeUrl = url => /^\/(?:docs|releases|downloads)\/[a-zA-Z0-9_/#.-]*$/.test(url) ||
  /^https:\/\/github\.com\/vixcpp\/[a-zA-Z0-9_/#.-]+$/.test(url);

export function releaseInlineTokens(value) {
  const links = [], codes = [];
  for (const match of String(value).matchAll(token)) {
    if (match[2]) {
      if (!safeUrl(match[2]) || /[\[\]]/.test(match[1])) throw new Error(`Unsafe release link: ${match[2]}`);
      links.push(match[2]);
      for (const code of match[1].matchAll(/`([^`]+)`/g)) codes.push(code[1]);
    } else codes.push(match[3]);
  }
  return { links: links.sort(), codes: codes.sort() };
}

export function renderReleaseInline(value) {
  const source = String(value);
  releaseInlineTokens(source);
  let html = '', end = 0;
  for (const match of source.matchAll(token)) {
    html += escape(source.slice(end, match.index));
    if (match[2]) {
      const label = match[1].split(/(`[^`]+`)/g).map(part =>
        part.startsWith('`') && part.endsWith('`') ? `<code>${escape(part.slice(1, -1))}</code>` : escape(part)).join('');
      html += `<a href="${escape(match[2])}">${label}</a>`;
    } else html += `<code>${escape(match[3])}</code>`;
    end = match.index + match[0].length;
  }
  return html + escape(source.slice(end));
}
