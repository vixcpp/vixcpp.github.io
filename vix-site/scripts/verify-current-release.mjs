import { createPublicKey, verify } from 'node:crypto';

const releaseBase = 'https://github.com/vixcpp/vix/releases/download/';
const spkiEd25519 = Buffer.from('302a300506032b6570032100', 'hex');

function parseCanonicalToml(text) {
  const header = {};
  const artifacts = [];
  const components = [];
  let current = header;
  if (!text.endsWith('\n')) throw new Error('Release metadata lacks its canonical newline');
  for (const line of text.split('\n')) {
    if (!line) continue;
    if (line === '[[artifact]]') { current = {}; artifacts.push(current); continue; }
    if (line === '[[component]]') { current = {}; components.push(current); continue; }
    const match = line.match(/^([a-z-]+) = ("(?:[^"\\]|\\.)*"|[0-9]+)$/);
    if (!match || Object.hasOwn(current, match[1])) throw new Error('Release metadata is not in canonical form');
    current[match[1]] = match[2][0] === '"' ? JSON.parse(match[2]) : Number(match[2]);
  }
  return { header, artifacts, components };
}

function requireKeys(object, keys) {
  const actual = Object.keys(object).sort().join(',');
  if (actual !== [...keys].sort().join(',')) throw new Error('Unexpected signed release metadata fields');
}

export function verifyCurrentRelease(release, trust) {
  if (trust.format !== 1 || trust.algorithm !== 'ed25519' || !/^[A-Za-z0-9._-]+$/.test(trust.key_id) ||
      !/^[0-9a-f]{64}$/.test(trust.public_key_hex))
    throw new Error('Current release public trust anchor is invalid');
  const manifestAsset = release.assets.find(asset => asset.name === 'release-manifest.toml');
  const signatureAsset = release.assets.find(asset => asset.name === 'release-signature.toml');
  if (!manifestAsset || !signatureAsset || !release.manifest_text || !release.signature_text)
    throw new Error(`Published release lacks signed metadata: ${release.tag}`);
  const envelope = parseCanonicalToml(release.signature_text);
  requireKeys(envelope.header, ['format', 'algorithm', 'key-id', 'signature']);
  if (envelope.artifacts.length || envelope.components.length || envelope.header.format !== 1 ||
      envelope.header.algorithm !== 'ed25519' || envelope.header['key-id'] !== trust.key_id ||
      !/^[0-9a-f]{128}$/.test(envelope.header.signature))
    throw new Error(`Release signature envelope is invalid: ${release.tag}`);
  const key = createPublicKey({ key: Buffer.concat([spkiEd25519, Buffer.from(trust.public_key_hex, 'hex')]), format: 'der', type: 'spki' });
  const payload = Buffer.from(`VIX-RELEASE-MANIFEST-v1\n${release.manifest_text}`);
  if (!verify(null, payload, key, Buffer.from(envelope.header.signature, 'hex')))
    throw new Error(`Release manifest signature does not verify: ${release.tag}`);

  const { header, artifacts, components } = parseCanonicalToml(release.manifest_text);
  requireKeys(header, ['format', 'generation', 'version', 'channel', 'sequence']);
  if (header.format !== 1 || header.generation !== 'current' || header.channel !== 'stable' ||
      header.version !== release.tag.slice(1) || !Number.isSafeInteger(header.sequence) || header.sequence < 1 ||
      artifacts.length < 1)
    throw new Error(`Signed release identity or distribution set is invalid: ${release.tag}`);
  const published = new Map(release.assets.map(asset => [asset.name, asset]));
  const seenHosts = new Set();
  const seenTargets = new Set();
  const seenLocations = new Set();
  const seenIds = new Set();
  const rows = [];
  for (const [kind, entries] of [['host', artifacts], ['target-sdk', components]]) {
    for (const item of entries) {
      requireKeys(item, kind === 'host'
        ? ['id', 'host', 'location', 'archive', 'digest', 'size']
        : ['id', 'kind', 'target', 'location', 'archive', 'digest', 'size', 'install-path']);
      if (!/^[A-Za-z0-9._-]+$/.test(item.id) || seenIds.has(item.id) ||
          !['tar.gz', 'zip'].includes(item.archive) || !/^sha256:[0-9a-f]{64}$/.test(item.digest) ||
          !Number.isSafeInteger(item.size) || item.size <= 0 ||
          (kind === 'host' && (!/^[a-z0-9_]+-(linux|macos|windows)(?:-[a-z0-9._-]+)?$/.test(item.host) || seenHosts.has(item.host))) ||
          (kind === 'target-sdk' && (item.kind !== 'target-sdk' || !/^[a-z0-9][a-z0-9._-]+$/.test(item.target) ||
            seenTargets.has(item.target) || item['install-path'] !== 'target-sdks')))
        throw new Error(`Signed release component is unsupported: ${release.tag}/${item.id}`);
      const prefix = `${releaseBase}${release.tag}/`;
      if (!item.location.startsWith(prefix)) throw new Error('Signed release location is outside its published tag');
      const name = item.location.slice(prefix.length);
      const asset = published.get(name);
      if (!asset || !/^[A-Za-z0-9._-]+$/.test(name) || !name.endsWith(item.archive === 'zip' ? '.zip' : '.tar.gz') ||
          seenLocations.has(item.location) || asset.url !== item.location ||
          asset.size !== item.size || asset.digest !== item.digest)
        throw new Error(`Published asset differs from its signed metadata: ${release.tag}/${name}`);
      if (kind === 'host') seenHosts.add(item.host);
      else seenTargets.add(item.target);
      seenIds.add(item.id);
      seenLocations.add(item.location);
      rows.push({ kind, target: kind === 'host' ? item.host : item.target, name, url: asset.url,
        size: item.size, digest: item.digest, signature: signatureAsset.url, manifest: manifestAsset.url });
    }
  }
  return rows;
}
