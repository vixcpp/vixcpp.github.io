// Translate text nodes in generated HTML while leaving markup, URLs and technical data intact.
// Dictionaries are deliberately explicit so release and status data remain the technical source.
export function localizeGenerated(html, strings) {
  return html.replace(/(?<=>)([^<>]+)(?=<)/g, (node) => {
    const value = node.trim();
    if (!value) return node;
    let translated = strings[value];
    if (translated === undefined) {
      const record = /^(VIX-\d+-[A-Z]\d{3}: )(.+)$/.exec(value);
      if (record && Object.hasOwn(strings, record[2])) translated = record[1] + strings[record[2]];
    }
    if (translated === undefined && /^[A-Z][a-z]+ \d{1,2}, \d{4}$/.test(value)) {
      const date = new Date(`${value} UTC`);
      if (!Number.isNaN(date.valueOf())) translated = new Intl.DateTimeFormat('fr-FR', { timeZone: 'UTC', year: 'numeric', month: 'long', day: 'numeric' }).format(date).replace(/^1 /, '1er ');
    }
    if (translated === undefined) return node;
    const leading = node.match(/^\s*/)[0];
    const trailing = node.match(/\s*$/)[0];
    return leading + translated + (translated.endsWith('’') ? '' : trailing);
  });
}

export function addLocalizedSearchTerms(html, strings) {
  return html.replace(/data-search="([^"]*)"/g, (attribute, search) => {
    const additions = Object.entries(strings)
      .filter(([english]) => english.length > 6 && search.includes(english.toLocaleLowerCase()))
      .map(([, french]) => french.toLocaleLowerCase());
    return additions.length ? `data-search="${search} ${additions.join(' ').replaceAll('"', '&quot;')}"` : attribute;
  });
}
