export function versionParts(tag) {
  const match = /^v(\d+)\.(\d+)\.(\d+)$/.exec(tag || '');
  return match ? match.slice(1).map(Number) : null;
}

function parsedVersion(tag) {
  const match = /^v(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?$/.exec(tag || '');
  if (!match) throw new Error(`Unsupported release version: ${tag}`);
  return { numbers: match.slice(1, 4).map(Number), prerelease: match[4]?.split('.') || null };
}

export function compareReleaseTags(left, right) {
  const a = parsedVersion(left), b = parsedVersion(right);
  for (let index = 0; index < 3; index++)
    if (a.numbers[index] !== b.numbers[index]) return a.numbers[index] - b.numbers[index];
  if (!a.prerelease || !b.prerelease) return a.prerelease ? -1 : b.prerelease ? 1 : 0;
  for (let index = 0; index < Math.max(a.prerelease.length, b.prerelease.length); index++) {
    if (a.prerelease[index] === undefined) return -1;
    if (b.prerelease[index] === undefined) return 1;
    const numericA = /^\d+$/.test(a.prerelease[index]), numericB = /^\d+$/.test(b.prerelease[index]);
    if (numericA && numericB) {
      const difference = Number(a.prerelease[index]) - Number(b.prerelease[index]);
      if (difference) return difference;
    } else if (numericA !== numericB) return numericA ? -1 : 1;
    else if (a.prerelease[index] !== b.prerelease[index])
      return a.prerelease[index] < b.prerelease[index] ? -1 : 1;
  }
  return 0;
}

export function highestStable(releases, predicate = () => true) {
  let highest = null;
  for (const release of releases) {
    const parts = versionParts(release.tag);
    if (release.prerelease || !parts || !predicate(release, parts)) continue;
    const newer = !highest || compareReleaseTags(release.tag, highest.release.tag) > 0;
    if (newer) highest = { release, parts };
  }
  return highest?.release || null;
}
