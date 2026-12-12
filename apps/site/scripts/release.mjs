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
  if (typeof builtAt !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/.test(builtAt) || Number.isNaN(Date.parse(builtAt))) {
    found.push(`builtAt is not an ISO UTC timestamp: ${builtAt}`);
  }
  if (!Number.isInteger(sizeBytes) || sizeBytes <= 0) {
    found.push(`sizeBytes is not a positive integer: ${sizeBytes}`);
  }
  if (typeof sha256 !== 'string' || !/^[0-9a-f]{64}$/.test(sha256)) {
    found.push(`sha256 is not 64 lowercase hex characters: ${sha256}`);
  }
  if (![legacyHost, bucketHost].some((host) => url === `https://${host}/apk/nostragoalus-${version}.apk`)) {
    found.push(`url is not https://<bucket host>/apk/nostragoalus-${version}.apk: ${url}`);
  }
  return found;
}

export function downloadUrl(manifest) {
  return `https://${bucketHost}/apk/nostragoalus-${manifest.version}.apk`;
}
