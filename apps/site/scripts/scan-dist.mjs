import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { downloadUrl, legacyHost, readManifest } from './release.mjs';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const homes = ['index.html', 'fr/index.html', 'th/index.html', 'ar/index.html', 'tlh/index.html'];
const pages = [...homes, 'privacy/index.html', '404.html'];
const failures = [];

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

function target(reference) {
  const path = decodeURI(reference.split('#')[0].split('?')[0]);
  return join(dist, path.endsWith('/') ? `${path}index.html` : path);
}

if (!existsSync(dist)) {
  console.error('scan-dist: no dist/, run the build first');
  process.exit(1);
}

for (const page of pages) {
  if (!existsSync(join(dist, page))) {
    failures.push(`${page}: not built`);
  }
}

for (const file of walk(dist).filter((path) => path.endsWith('.html'))) {
  const name = relative(dist, file);
  const html = readFileSync(file, 'utf8');
  if (/<script/i.test(html)) {
    failures.push(`${name}: carries a script, which the Content-Security-Policy in _headers blocks`);
  }
  if (/<style|\sstyle=/i.test(html)) {
    failures.push(`${name}: carries an inline style, which the Content-Security-Policy in _headers blocks`);
  }
  if (html.includes('\u2014')) {
    failures.push(`${name}: contains an em-dash`);
  }
  const raw = html.replace(/<[^>]*>/g, ' ').match(/\{[\w']+\}|@[:.]\w|\s\|\s/);
  if (raw) {
    failures.push(`${name}: prints vue-i18n syntax as text ("${raw[0].trim()}"): the site does not interpret it`);
  }
  if (html.includes(legacyHost)) {
    failures.push(`${name}: links ${legacyHost} instead of the marcdown.dev bucket domain`);
  }
  for (const [, reference] of html.matchAll(/(?:href|src|srcset)="(\/[^"]*)"/g)) {
    if (!existsSync(target(reference))) {
      failures.push(`${name}: ${reference} does not exist in the build`);
    }
  }
}

const manifest = readManifest();
if (manifest.version) {
  for (const home of homes.filter((page) => existsSync(join(dist, page)))) {
    const html = readFileSync(join(dist, home), 'utf8');
    if (!html.includes(`href="${downloadUrl(manifest)}"`)) {
      failures.push(`${home}: no download link to ${downloadUrl(manifest)}`);
    }
    if (!html.includes(manifest.sha256)) {
      failures.push(`${home}: the SHA-256 of ${manifest.version} is missing`);
    }
  }
}

if (failures.length > 0) {
  console.error(failures.join('\n'));
  process.exit(1);
}
console.log(`scan-dist: ${pages.length} pages clean`);
