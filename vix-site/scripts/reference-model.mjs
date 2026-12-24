// One presentation model for public API pages. Files uses it first; later
// references can opt in without copying markup or translation strings.
const headings = {
  parameters: new Set(["Parameters", "Paramètres"]),
  returns: new Set(["Return", "Return value", "Valeur de retour"]),
  related: new Set(["Related documentation", "Documentation associée", "See also", "Voir aussi"]),
};

export function formatSymbolReference(source, labels) {
  const match = /^(?:Declared in|Déclaré dans) `<([^>]+)>`[ \t]*$/m.exec(source);
  if (!match) return source;

  const codeStart = source.indexOf("```cpp\n", match.index + match[0].length);
  if (codeStart < 0) throw new Error("Reference declaration is missing");
  const codeEnd = source.indexOf("\n```", codeStart + 7);
  if (codeEnd < 0) throw new Error("Reference declaration is unterminated");

  const introduction = source.slice(0, match.index).trimEnd();
  const note = source.slice(match.index + match[0].length, codeStart).trim();
  const declaration = source.slice(codeStart, codeEnd + 4);
  const after = source.slice(codeEnd + 4).trim();
  const firstBreak = after.indexOf("\n\n");
  if (firstBreak < 0 || after.startsWith("## ")) throw new Error("Reference description is missing");
  const summary = after.slice(0, firstBreak).trim();
  const remaining = after.slice(firstBreak).trim();
  if (!summary || summary.startsWith("#") || summary.startsWith("```"))
    throw new Error("Reference has no short description");

  const chunks = remaining.split(/\n(?=## )/);
  const prelude = chunks[0].startsWith("## ") ? "" : chunks.shift().trim();
  const sections = chunks.map(text => {
    const heading = /^## ([^\n]+)/.exec(text)?.[1];
    if (!heading) throw new Error("Malformed reference section");
    return { heading, text: text.trim() };
  });
  const take = set => {
    const found = [];
    for (let i = sections.length - 1; i >= 0; i--) {
      if (set.has(sections[i].heading)) found.unshift(...sections.splice(i, 1));
    }
    return found;
  };
  const parameters = take(headings.parameters);
  const returns = take(headings.returns).map(({ heading, text }) => {
    if (heading === "Return")
      return '<a id="return"></a>\n' + text.replace(/^## Return\b/, `## ${labels.apiReturnValue}`);
    if (heading === "Valeur de retour")
      return '<a id="return"></a>\n' + text;
    return text;
  });
  const related = take(headings.related).map(({ heading, text }) => {
    if (heading === labels.apiSeeAlso) return text;
    return `<a id="related-documentation"></a>\n` +
      text.replace(/^## [^\n]+/, `## ${labels.apiSeeAlso}`);
  });
  const other = sections.map(section => section.text);
  return [
    introduction,
    `**${labels.apiHeader}** ` + '`<' + match[1] + '>`',
    summary,
    note,
    `**${labels.apiDeclaration}**`,
    declaration,
    ...parameters.map(section => section.text),
    ...returns,
    ...(prelude ? [`## ${labels.apiBehavior}\n\n${prelude}`] : []),
    ...other,
    ...related,
  ].filter(Boolean).join("\n\n") + "\n";
}

// Process and Network use the same public-reference layout with their authored
// header/declaration conventions. Preserve stable routes and member anchors.
export function formatDomainReference(source, labels) {
  const header = /^\*\*(?:Header:|En-tête :)\*\* `<([^>]+)>`([^\n]*)$/m.exec(source);
  if (!header) return source;
  const introduction = source.slice(0, header.index).trimEnd();
  const tail = source.slice(header.index + header[0].length).trim();
  const declared = /\n## (?:Declaration|Déclaration|Public declaration(?: and members)?|Déclaration publique(?: et membres)?)\n/.exec(tail);
  const codeStart = tail.indexOf("```cpp\n", declared ? declared.index : 0);
  if (codeStart < 0) throw new Error("Domain reference declaration is missing");
  const codeEnd = tail.indexOf("\n```", codeStart + 7);
  if (codeEnd < 0) throw new Error("Domain reference declaration is unterminated");
  const declaration = tail.slice(codeStart, codeEnd + 4);
  const before = tail.slice(0, declared ? declared.index : codeStart).trim();
  const note = declared ? tail.slice(declared.index + declared[0].length, codeStart).trim() : "";
  const after = tail.slice(codeEnd + 4).trim();
  let summary;
  let remaining;
  if (declared) {
    summary = before;
    remaining = after;
  } else if (before) {
    summary = before;
    remaining = after;
  } else {
    const breakAt = after.indexOf("\n\n");
    if (breakAt < 0) throw new Error("Domain reference description is missing");
    summary = after.slice(0, breakAt).trim();
    remaining = after.slice(breakAt).trim();
  }
  if (!summary || summary.startsWith("#")) throw new Error("Domain reference has no description");
  const chunks = remaining.split(/\n(?=## )/);
  const prelude = chunks[0].startsWith("## ") ? "" : chunks.shift().trim();
  const sections = chunks.map(chunk => {
    const heading = /^## ([^\n]+)/.exec(chunk)?.[1];
    if (!heading) throw new Error("Malformed Domain reference section");
    return { heading, text: chunk.trim() };
  });
  const take = set => {
    const found = [];
    for (let i = sections.length - 1; i >= 0; i--) {
      if (set.has(sections[i].heading)) found.unshift(...sections.splice(i, 1));
    }
    return found;
  };
  const parameters = take(headings.parameters);
  const returns = take(headings.returns);
  const examples = take(new Set(["Example", "Exemple"]));
  const related = take(headings.related);
  const sourceSections = take(new Set(["Source code", "Code source", "Source"]));
  return [
    introduction,
    `**${labels.apiHeader}** ` + '`<' + header[1] + '>`' + header[2],
    summary,
    '<a id="declaration"></a>\n' + `**${labels.apiDeclaration}**`,
    note,
    declaration,
    ...parameters.map(section => section.text),
    ...returns.map(section => section.text),
    ...(prelude ? [`## ${labels.apiBehavior}\n\n${prelude}`] : []),
    ...sections.map(section => section.text),
    ...examples.map(section => section.text),
    ...related.map(section => `<a id="related-documentation"></a>\n` +
      section.text.replace(/^## [^\n]+/, `## ${labels.apiSeeAlso}`)),
    ...sourceSections.map(section => section.text),
  ].filter(Boolean).join("\n\n") + "\n";
}

// Concurrency's historical pages put the header and summary on one line.
// Adapt that authoring convention to the same layout used by Process and
// Network without changing public routes or member heading anchors.
export function formatConcurrencyReference(source, labels) {
  const match = /^(?:Declared in|Déclaré dans) `<([^>]+)>`\.\s+([^\n]+)$/m.exec(source);
  if (!match) return source;
  const converted = source.slice(0, match.index) +
    `**${labels.apiHeader === 'Header' ? 'Header:' : 'En-tête :'}** \`<${match[1]}>\`\n\n${match[2]}` +
    source.slice(match.index + match[0].length);
  return formatDomainReference(converted, labels).replace(
    '<a id="declaration"></a>',
    '<a id="public-declaration"></a>\n<a id="declaration"></a>');
}
