// In console and terminal fences, "$ " begins a command. Use "\\$ " for
// output that literally begins with those characters.
export const isTerminalFence = (language) => language === 'console' || language === 'terminal';

export function consoleMarkup(source, escapeHtml) {
  let continuing = false;
  let commandCount = 0;
  const html = source.split('\n').map((line) => {
    if (line.startsWith('\\$ ')) {
      continuing = false;
      return escapeHtml(line.slice(1));
    }
    if (line.startsWith('$ ') && line.slice(2).trim()) {
      commandCount++;
      continuing = line.endsWith('\\');
      return `<span class="terminal-prompt">$ </span><span class="terminal-command">${escapeHtml(line.slice(2))}</span>`;
    }
    if (continuing) {
      continuing = line.endsWith('\\');
      return `<span class="terminal-command">${escapeHtml(line)}</span>`;
    }
    return escapeHtml(line);
  }).join('\n');
  return { html, commandCount };
}
