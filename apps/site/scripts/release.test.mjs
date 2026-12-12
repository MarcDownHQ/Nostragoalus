import assert from 'node:assert/strict';
import { test } from 'node:test';
import { downloadUrl, problems, readManifest } from './release.mjs';

const good = {
  version: '1.0.2',
  builtAt: '2026-09-13T15:42:31Z',
  sizeBytes: 94155183,
  sha256: '893b9e00a2fefb2758e642147e6ff0437e3cd7d5239608d0bee0e806aba28d62',
  url: 'https://r2.goal.arzaroth.com/apk/nostragoalus-1.0.2.apk',
};

test('the committed manifest describes a build on the bucket, or no build', () => {
  assert.deepEqual(problems(readManifest()), []);
});

test('an empty manifest means no build is published', () => {
  assert.deepEqual(problems({}), []);
});

test('both bucket domains are accepted', () => {
  assert.deepEqual(problems(good), []);
  assert.deepEqual(problems({ ...good, url: 'https://r2.nostragoalus.marcdown.dev/apk/nostragoalus-1.0.2.apk' }), []);
});

test('a url off the bucket, over http or naming another version is refused', () => {
  assert.equal(problems({ ...good, url: 'https://example.com/apk/nostragoalus-1.0.2.apk' }).length, 1);
  assert.equal(problems({ ...good, url: 'http://r2.goal.arzaroth.com/apk/nostragoalus-1.0.2.apk' }).length, 1);
  assert.equal(problems({ ...good, url: 'https://r2.goal.arzaroth.com/apk/nostragoalus-1.0.1.apk' }).length, 1);
  assert.equal(problems({ ...good, url: 'https://r2.goal.arzaroth.com/apk/nostragoalus-1.0.2.apk?x=1' }).length, 1);
  assert.equal(problems({ ...good, url: 'https://evil.example@r2.goal.arzaroth.com/apk/nostragoalus-1.0.2.apk' }).length, 1);
  assert.equal(problems({ ...good, url: 'https://r2.goal.arzaroth.com:8443/apk/nostragoalus-1.0.2.apk' }).length, 1);
  assert.equal(problems({ ...good, url: 'https://r2.goal.arzaroth.com/x/../apk/nostragoalus-1.0.2.apk' }).length, 1);
});

test('a truncated manifest is refused field by field', () => {
  assert.equal(problems({ ...good, sha256: 'abc' }).length, 1);
  assert.equal(problems({ ...good, sizeBytes: 0 }).length, 1);
  assert.equal(problems({ ...good, builtAt: 'yesterday' }).length, 1);
  assert.equal(problems({ ...good, builtAt: '<b> 1 Jan 2020' }).length, 1);
  assert.equal(problems({ ...good, version: '1.0.2/../x' }).length, 2);
  assert.equal(problems({ version: '1.0.2' }).length, 4);
});

test('the page links the new bucket domain', () => {
  assert.equal(downloadUrl(good), 'https://r2.nostragoalus.marcdown.dev/apk/nostragoalus-1.0.2.apk');
});
