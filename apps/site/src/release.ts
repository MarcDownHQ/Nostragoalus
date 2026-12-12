import manifest from './release.json';
import { downloadUrl, problems } from '../scripts/release.mjs';

export type Release = { version: string; builtAt: string; sizeBytes: number; sha256: string; url: string };

function read(candidate: Partial<Release>): Release | undefined {
  if (!candidate.version) {
    return undefined;
  }
  const found: string[] = problems(candidate);
  if (found.length > 0) {
    throw new Error(`src/release.json: ${found.join('; ')}`);
  }
  return { ...(candidate as Release), url: downloadUrl(candidate) };
}

export const release = read(manifest);
