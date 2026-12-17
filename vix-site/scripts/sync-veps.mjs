import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { validateVepSnapshot } from './vep-index.mjs';

const root = resolve(import.meta.dirname, '..');
const source = resolve(process.env.VIX_VEP_SOURCE_ROOT || join(root, '../../vix'));
const git = (...args) => execFileSync('git', ['-C', source, ...args], { encoding: 'utf8' }).trim();
const sourceRevision = git('rev-parse', 'HEAD');
const index = JSON.parse(git('show', `${sourceRevision}:veps/index.json`));
const snapshot = validateVepSnapshot({ sourceRevision, index });
assert.ok(snapshot);
await writeFile(join(root, 'content/vep-index.json'), JSON.stringify(snapshot, null, 2) + '\n');
console.log(`Synced ${index.proposals.length} VEP records from ${sourceRevision}`);
