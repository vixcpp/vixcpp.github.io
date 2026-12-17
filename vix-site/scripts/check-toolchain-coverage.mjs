import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { execFileSync } from 'node:child_process';

const site = resolve(import.meta.dirname, '..');
const docs = join(site, 'src/content/docs');
const pageFor = (route) => join(docs, route.replace(/^\/docs\//, ''), 'index.md');
const audit = JSON.parse(await readFile(join(site, 'content/coverage-inventory.json'), 'utf8'));
const codes = audit.diagnostics.map(row => row.code);
const commands = audit.commands.map(row => row.command);
const expectedCommands = ['new', 'init', 'build', 'run', 'dev', 'test', 'fmt',
  'add', 'remove', 'update', 'publish', 'install', 'plugin', 'upgrade'];
assert.deepEqual([...commands].sort(), [...expectedCommands].sort(),
  'The published command inventory must match the released dispatcher');
assert.equal(new Set(codes).size, codes.length);
assert.equal(new Set(commands).size, commands.length);
assert.equal(audit.baseline.version, '3.0.0');
assert.match(audit.baseline.rootCommit, /^[a-f0-9]{40}$/);
assert.match(audit.baseline.cliCommit, /^[a-f0-9]{40}$/);
assert.match(audit.auditedSourceRevision, /^[a-f0-9]{40}$/);
for (const row of audit.commands) {
  const page = pageFor(row.route);
  const body = await readFile(page, 'utf8');
  assert.ok(body.includes('vix ' + row.command), row.command + ' lacks a command guide');
  for (const option of row.options) {
    assert.ok(body.includes(option), row.command + ' lacks option ' + option);
  }
}
for (const row of audit.diagnostics) {
  const page = pageFor(row.route);
  const body = await readFile(page, 'utf8');
  assert.match(body, /^# [A-Z]\d{4}: /);
  assert.ok(body.includes('## Required evidence'), row.code + ' lacks evidence');
  assert.ok(body.includes('## Limits of this classification'), row.code + ' lacks limits');
  assert.ok(body.includes(audit.baseline.cliCommit), row.code + ' lacks pinned CLI source');
  assert.ok(row.catalogSource && row.identity, row.code + ' lacks source inventory');
  const meaning = body.match(/## Meaning\n\n([\s\S]*?)\n\n## Required evidence/)?.[1];
  assert.ok(meaning && meaning.trim().length >= 80, row.code + ' lacks a substantive meaning');
  assert.ok(!meaning.includes('The instance message and retained evidence provide the specific details.'),
    row.code + ' retains generic placeholder prose');
}
for (const row of audit.formats) {
  const body = await readFile(pageFor(row.route), 'utf8');
  assert.ok(row.fields?.length, row.file + ' lacks a field inventory');
  for (const field of row.fields) {
    const anchor = 'field-' + field.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    assert.ok(body.includes(`<a id="${anchor}"></a>`),
      row.file + ' lacks detailed field anchor ' + field);
  }
}
for (const row of audit.subcommands) {
  const body = await readFile(pageFor(row.route), 'utf8');
  assert.ok(body.includes(`## \`${row.name}\``), row.command + ' subcommand missing: ' + row.name);
}
assert.ok(audit.validation?.verifiedWorkflows?.length, 'Missing execution evidence');
assert.ok(audit.validation?.reproducedDiagnostics?.length, 'Missing diagnostic evidence');
for (const row of audit.validation.reproducedDiagnostics)
  assert.ok(codes.includes(row.code), 'Validation refers to unknown diagnostic ' + row.code);
assert.equal(new Set(audit.environment.map(row => row.name)).size, audit.environment.length);
assert.equal(new Set(audit.internalEnvironment.map(row => row.name)).size, audit.internalEnvironment.length);
for (const row of [...audit.globalOptions, ...audit.environment]) {
  const body = await readFile(pageFor(row.route), 'utf8');
  assert.ok(body.includes(row.option ?? row.name), 'Shared CLI reference missing ' + (row.option ?? row.name));
}
if (process.env.VIX_SOURCE_ROOT) {
  const root = resolve(process.env.VIX_SOURCE_ROOT);
  const cli = join(root, 'modules/cli');
  const source = (file) => execFileSync('git', ['-C', cli, 'show',
    audit.baseline.cliCommit + ':' + file], { encoding: 'utf8' });
  const catalog = source('include/vix/cli/diagnostics/Catalog.hpp');
  const found = [...catalog.matchAll(/^\s*\{"([\w.]+)", "([A-Z]\d{4})"/gm)]
    .map(match => ({ identity: match[1], code: match[2] }));
  assert.deepEqual([...found.map(row => row.code)].sort(), [...codes].sort(),
    'Diagnostic inventory drifted from pinned source');
  for (const row of audit.diagnostics)
    assert.equal(found.find(item => item.code === row.code)?.identity, row.identity);
  const currentCliCommit = execFileSync('git', ['-C', root, 'rev-parse',
    audit.auditedSourceRevision + ':modules/cli'], { encoding: 'utf8' }).trim();
  const currentCatalog = execFileSync('git', ['-C', cli, 'show',
    currentCliCommit + ':include/vix/cli/diagnostics/Catalog.hpp'],
    { encoding: 'utf8' });
  const currentFound = [...currentCatalog.matchAll(/^\s*\{"([\w.]+)", "([A-Z]\d{4})"/gm)]
    .map(match => ({ identity: match[1], code: match[2] }));
  assert.deepEqual([...currentFound.map(row => row.code)].sort(), [...codes].sort(),
    'Diagnostic inventory drifted from current audited source');
  for (const row of audit.diagnostics)
    assert.equal(currentFound.find(item => item.code === row.code)?.identity, row.identity);
  const dispatch = source('src/commands/Dispatch.cpp');
  const registered = [...dispatch.matchAll(/add\(\{"([a-z]+)"/g)].map(match => match[1]);
  assert.deepEqual(registered.sort(), [...commands].sort(),
    'Command inventory drifted from pinned source');
  const parser = source('src/project/native/TomlParser.cpp');
  const parserKeys = new Set([...parser.matchAll(/strict_keys\([^;]+?\{([^}]+)\}/gs)]
    .flatMap(match => [...match[1].matchAll(/"([^"]+)"/g)].map(key => key[1])));
  const documentedKeys = new Set(audit.formats.slice(0, 3)
    .flatMap(row => row.fields.map(field => field.split('.').at(-1))));
  assert.deepEqual([...parserKeys].sort(), [...documentedKeys].sort(),
    'Native manifest field inventory drifted from pinned parser');
  for (const row of audit.formats)
    assert.ok(row.fields.every(field => source(row.source).includes('"' + field.split('.').at(-1) + '"')),
      row.file + ' field inventory is unsupported by its pinned parser');
}
if (process.env.VIX_DOC_CLI) {
  const cli = resolve(process.env.VIX_DOC_CLI);
  const version = execFileSync(cli, ['--version'], { encoding: 'utf8' }).trim();
  assert.equal(version, 'vix ' + audit.baseline.version);
  for (const row of audit.commands) {
    const help = execFileSync(cli, ['help', row.command], { encoding: 'utf8' });
    for (const option of row.options) assert.ok(help.includes(option),
      row.command + ' option absent from released help: ' + option);
  }
}
console.log('Toolchain and diagnostic coverage matches published pages' +
  (process.env.VIX_SOURCE_ROOT ? ' and pinned source' : '') +
  (process.env.VIX_DOC_CLI ? ' and released CLI help' : ''));
