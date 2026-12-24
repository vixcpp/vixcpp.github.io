import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

export async function sourceFingerprint(root, source, route) {
  const dependencies = source === 'content/technical-status.json' ? ['content/files-version-history.json', 'content/public-version-histories.json', 'scripts/technical-status.mjs'] : source === 'content/releases.json' && route.startsWith('/releases/')
    ? ['content/release-details.json', 'content/downloads-notes.json', 'content/release-trust.json', 'scripts/release-pages.mjs', 'scripts/release-inline.mjs', 'scripts/download-ui.mjs', 'scripts/release-versions.mjs', 'public/assets/download-recommendation.mjs', 'public/assets/release-history-filter.mjs']
    : ({
      '/downloads/': ['content/releases.json', 'content/downloads-notes.json', 'content/release-trust.json', 'scripts/downloads.mjs', 'scripts/download-ui.mjs', 'scripts/release-versions.mjs', 'public/assets/download-recommendation.mjs'],
      '/downloads/archive/': ['content/releases.json', 'scripts/downloads.mjs'],
      '/releases/schedule/': ['content/release-schedule.json', 'content/releases.json', 'scripts/release-schedule.mjs', 'scripts/release-versions.mjs'],
      '/docs/statuses/': ['content/technical-status.json', 'content/files-version-history.json', 'content/public-version-histories.json', 'scripts/technical-status.mjs'],
      '/docs/reference/coverage/': ['content/coverage-inventory.json'],
      '/engineering/': ['content/engineering-publications.json'],
      '/engineering/evolution/proposals/': ['content/vep-index.json', 'scripts/vep-index.mjs'],
      '/news/': ['content/news-publications.json', 'scripts/news.mjs'],
    })[route] || [];
  const files = [source, ...dependencies];
  const hash = createHash('sha256');
  for (const file of files) hash.update(await readFile(join(root, file)));
  return hash.digest('hex');
}
