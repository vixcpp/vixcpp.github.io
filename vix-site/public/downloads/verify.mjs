#!/usr/bin/env node
// Verify a current Vix.cpp archive against a pinned Ed25519 release authority.
import { createHash, createPublicKey, verify } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { basename } from 'node:path';

const [keyId, keyHex, version, manifestPath, signaturePath, archivePath] = process.argv.slice(2);
if (!keyId || !/^[0-9a-f]{64}$/.test(keyHex || '') || !/^\d+\.\d+\.\d+$/.test(version || '') ||
    !manifestPath || !signaturePath || !archivePath || process.argv.length !== 8) {
  console.error('Usage: node verify.mjs <key-id> <public-key-hex> <version> <manifest.toml> <signature.toml> <archive>');
  process.exit(2);
}

function parse(text) {
  if (!text.endsWith('\n')) throw new Error('release metadata lacks its canonical newline');
  const header = {}, artifacts = [], components = [];
  let current = header;
  for (const line of text.split('\n')) {
    if (!line) continue;
    if (line === '[[artifact]]') { current = {}; artifacts.push(current); continue; }
    if (line === '[[component]]') { current = {}; components.push(current); continue; }
    const match = line.match(/^([a-z-]+) = ("(?:[^"\\]|\\.)*"|[0-9]+)$/);
    if (!match || Object.hasOwn(current, match[1])) throw new Error('release metadata is not canonical');
    current[match[1]] = match[2][0] === '"' ? JSON.parse(match[2]) : Number(match[2]);
  }
  return { header, artifacts, components };
}
function exactKeys(value, keys) {
  if (Object.keys(value).sort().join(',') !== [...keys].sort().join(','))
    throw new Error('unexpected release metadata fields');
}

try {
  if ((await stat(manifestPath)).size > 1024 * 1024 || (await stat(signaturePath)).size > 4096)
    throw new Error('release metadata exceeds the verification limit');
  const manifest = await readFile(manifestPath);
  const signatureText = await readFile(signaturePath, 'utf8');
  const envelope = parse(signatureText);
  exactKeys(envelope.header, ['format', 'algorithm', 'key-id', 'signature']);
  if (envelope.artifacts.length || envelope.components.length || envelope.header.format !== 1 ||
      envelope.header.algorithm !== 'ed25519' || envelope.header['key-id'] !== keyId ||
      !/^[0-9a-f]{128}$/.test(envelope.header.signature))
    throw new Error('release signature envelope is invalid');
  const spki = Buffer.from('302a300506032b6570032100', 'hex');
  const key = createPublicKey({ key: Buffer.concat([spki, Buffer.from(keyHex, 'hex')]), format: 'der', type: 'spki' });
  if (!verify(null, Buffer.concat([Buffer.from('VIX-RELEASE-MANIFEST-v1\n'), manifest]), key,
              Buffer.from(envelope.header.signature, 'hex')))
    throw new Error('release manifest signature does not verify');

  const metadata = parse(manifest.toString('utf8'));
  exactKeys(metadata.header, ['format', 'generation', 'version', 'channel', 'sequence']);
  if (metadata.header.format !== 1 || metadata.header.generation !== 'current' ||
      metadata.header.channel !== 'stable' || metadata.header.version !== version ||
      !Number.isSafeInteger(metadata.header.sequence) || metadata.header.sequence < 1)
    throw new Error('signed release identity does not match the requested version');

  const name = basename(archivePath);
  const location = `https://github.com/vixcpp/vix/releases/download/v${version}/${name}`;
  const entries = [...metadata.artifacts, ...metadata.components].filter(item => item.location === location);
  if (entries.length !== 1) throw new Error('archive is not uniquely listed in the signed manifest');
  const item = entries[0];
  exactKeys(item, metadata.artifacts.includes(item)
    ? ['id', 'host', 'location', 'archive', 'digest', 'size']
    : ['id', 'kind', 'target', 'location', 'archive', 'digest', 'size', 'install-path']);
  if (!/^sha256:[0-9a-f]{64}$/.test(item.digest) || !Number.isSafeInteger(item.size) || item.size <= 0 ||
      !['tar.gz', 'zip'].includes(item.archive) || !name.endsWith(item.archive === 'zip' ? '.zip' : '.tar.gz') ||
      (metadata.components.includes(item) && (item.kind !== 'target-sdk' || item['install-path'] !== 'target-sdks')))
    throw new Error('signed archive entry is invalid');
  if ((await stat(archivePath)).size !== item.size) throw new Error('archive size differs from the signed manifest');
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(archivePath)) hash.update(chunk);
  if (`sha256:${hash.digest('hex')}` !== item.digest) throw new Error('archive SHA-256 differs from the signed manifest');
  console.log(`Verified ${name} for Vix.cpp ${version} with ${keyId}`);
} catch (error) {
  console.error(`Verification failed: ${error.message}`);
  process.exitCode = 1;
}
