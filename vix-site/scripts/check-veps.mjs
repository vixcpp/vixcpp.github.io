import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { loadVepSnapshot, renderVepIndex, validateVepSnapshot } from './vep-index.mjs';

const root = resolve(import.meta.dirname, '..');
const source = resolve(process.env.VIX_VEP_SOURCE_ROOT || join(root, '../../vix'));
const snapshot = await loadVepSnapshot(root);
const original = execFileSync('git', ['-C', source, 'show', `${snapshot.sourceRevision}:veps/index.json`], { encoding: 'utf8' });
assert.deepEqual(snapshot.index, JSON.parse(original), 'Website VEP index differs from canonical Vix source');
const html = await readFile(join(root, 'dist/engineering/evolution/proposals/index.html'), 'utf8');
assert.ok(html.includes(renderVepIndex(snapshot)));
assert.ok(html.includes('https://github.com/vixcpp/vix/blob/main/veps/'));
const processHtml = await readFile(join(root, 'dist/engineering/evolution/vep-process/index.html'), 'utf8');
for (const term of ['VEP-0001', 'Under Review', 'Accepted', 'Rejected', 'Withdrawn', 'Superseded',
  '14 days', '28 days', 'maintainer', 'conformance', '/engineering/evolution/proposals/'])
  assert.ok(processHtml.includes(term), `VEP process omits ${term}`);
const search = JSON.parse(await readFile(join(root, 'dist/search-index.json'), 'utf8'));
const sitemap = await readFile(join(root, 'dist/sitemap.xml'), 'utf8');
assert.ok(search.some(item => item.route === '/engineering/evolution/proposals/'));
assert.ok(sitemap.includes('https://vixcpp.com/engineering/evolution/proposals/'));
const fake = structuredClone(snapshot);
fake.index.next_id = 2;
fake.index.proposals = [{ id:'VEP-0001', title:'Ownership rule', status:'Draft', created:'2027-01-01',
  discussion:'https://github.com/vixcpp/vix/discussions/1', path:'veps/VEP-0001.md' }];
assert.match(renderVepIndex(fake), /VEP-0001/);
fake.index.proposals[0].path = '../private.md';
assert.throws(() => validateVepSnapshot(fake));
console.log(`VEP website index matches canonical source ${snapshot.sourceRevision}; ${snapshot.index.proposals.length} published records`);
