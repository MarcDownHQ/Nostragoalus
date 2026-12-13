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
  const path = decodeURI(reference.split('?')[0]);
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

const htmlFiles = walk(dist).filter((path) => path.endsWith('.html'));
const documents = new Map(htmlFiles.map((file) => [file, readFileSync(file, 'utf8')]));

function references(html) {
  const found = [];
  for (const [, attribute, value] of html.matchAll(/\s(href|src|srcset)="([^"]*)"/g)) {
    if (attribute === 'srcset') {
      found.push(...value.split(',').map((candidate) => candidate.trim().split(/\s+/)[0]));
    } else {
      found.push(value);
    }
  }
  return found;
}

function broken(reference, file) {
  if (/^(https:|mailto:)/.test(reference)) {
    return null;
  }
  const [path, fragment] = reference.split('#');
  if (path && !path.startsWith('/')) {
    return 'is relative, the site links from the root';
  }
  const resolved = path ? target(path) : file;
  if (path && !path.endsWith('/') && !/\.[a-z0-9]+$/i.test(path)) {
    return 'has no trailing slash';
  }
  if (!existsSync(resolved) || statSync(resolved).isDirectory()) {
    return 'does not exist in the build';
  }
  if (fragment && !new RegExp(`\\sid="${fragment}"`).test(documents.get(resolved) ?? '')) {
    return `points at #${fragment}, which is not on that page`;
  }
  return null;
}

for (const [file, html] of documents) {
  const name = relative(dist, file);
  for (const [tag] of html.matchAll(/<script\b[^>]*>[\s\S]*?<\/script>/gi)) {
    if (!/^<script (?:type="module" )?src="\/(?:theme|_astro\/[\w.-]+)\.js"><\/script>$/.test(tag)) {
      failures.push(`${name}: expected an external site script`);
    }
  }
  if (/\son\w+=/i.test(html)) failures.push(`${name}: inline event handler`);
  if (/<style|\sstyle=/i.test(html)) {
    failures.push(`${name}: carries an inline style, which the Content-Security-Policy in _headers blocks`);
  }
  if (/="data:|url\(data:/i.test(html)) {
    failures.push(`${name}: embeds a data: resource, which the Content-Security-Policy in _headers blocks`);
  }
  if (html.includes('\u2014')) {
    failures.push(`${name}: contains an em-dash`);
  }
  const raw = html.match(/[{}|]|@[:.]\w/);
  if (raw) {
    failures.push(`${name}: prints vue-i18n syntax as text ("${raw[0]}"): the site does not interpret it`);
  }
  if (html.includes(legacyHost)) {
    failures.push(`${name}: links ${legacyHost} instead of the marcdown.dev bucket domain`);
  }
  for (const reference of references(html)) {
    const problem = broken(reference, file);
    if (problem) {
      failures.push(`${name}: ${reference} ${problem}`);
    }
  }
}

for (const file of walk(dist).filter((path) => path.endsWith('.css'))) {
  if (/url\(\s*["']?data:/i.test(readFileSync(file, 'utf8'))) {
    failures.push(`${relative(dist, file)}: embeds a data: resource, which the Content-Security-Policy in _headers blocks`);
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
