/// <reference types="bun" />

import { expect, test } from 'bun:test';
import { resolveChrome } from '../.claude/skills/blog-illustration/scripts/diagram';

const macChrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const override = '/opt/custom browser/chrome';
const chrome = '/usr/bin/google-chrome';
const chromium = '/usr/bin/chromium';

function lookup(binaries: Record<string, string>) {
  return (name: string) => binaries[name] ?? null;
}

test('prefers the CHROME_PATH override to PATH and the macOS app', () => {
  expect(resolveChrome(override, lookup({ [override]: override, 'google-chrome': chrome, [macChrome]: macChrome })))
    .toBe(override);
});

test.each(['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser'])(
  'finds %s on PATH before the macOS app',
  (name) => {
    const path = `/usr/bin/${name}`;
    expect(resolveChrome(undefined, lookup({ [name]: path, [macChrome]: macChrome }))).toBe(path);
  },
);

test('looks on PATH if the override is not executable or missing', () => {
  expect(resolveChrome(override, lookup({ chromium }))).toBe(chromium);
});

test('falls back to the macOS app when PATH has no browser', () => {
  expect(resolveChrome(undefined, lookup({ [macChrome]: macChrome }))).toBe(macChrome);
});

test('returns null if no browser can be found', () => {
  expect(resolveChrome(undefined, lookup({}))).toBeNull();
});
