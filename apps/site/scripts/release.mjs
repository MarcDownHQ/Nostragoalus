import { readFileSync } from 'node:fs';

export const bucketHost = 'r2.nostragoalus.marcdown.dev';
export const legacyHost = 'r2.goal.arzaroth.com';

export function readManifest() {
  return JSON.parse(readFileSync(new URL('../src/release.json', import.meta.url), 'utf8'));
}

export function problems(manifest) {
  const found = [];
  if (Object.keys(manifest).length === 0) {
    return found;
  }
  const { version, builtAt, sizeBytes, sha256, url } = manifest;
  if (typeof version !== 'string' || !/^[A-Za-z0-9._-]+$/.test(version)) {
    found.push(`version is not a plain version string: ${version}`);
  }
  if (typeof builtAt !== 'string' || Number.isNaN(Date.parse(builtAt))) {
    found.push(`builtAt is not a date: ${builtAt}`);
  }
  if (!Number.isInteger(sizeBytes) || sizeBytes <= 0) {
    found.push(`sizeBytes is not a positive integer: ${sizeBytes}`);
  }
  if (typeof sha256 !== 'string' || !/^[0-9a-f]{64}$/.test(sha256)) {
    found.push(`sha256 is not 64 lowercase hex characters: ${sha256}`);
  }
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    found.push(`url does not parse: ${url}`);
    return found;
  }
  if (parsed.protocol !== 'https:' || (parsed.hostname !== legacyHost && parsed.hostname !== bucketHost)) {
    found.push(`url is not https on the APK bucket: ${url}`);
  }
  if (parsed.pathname !== `/apk/nostragoalus-${version}.apk` || parsed.search || parsed.hash) {
    found.push(`url does not name /apk/nostragoalus-${version}.apk: ${url}`);
  }
  return found;
}

export function downloadUrl(manifest) {
  return `https://${bucketHost}/apk/nostragoalus-${manifest.version}.apk`;
}
