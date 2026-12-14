/// <reference types="bun" />

import { expect, test } from 'bun:test';

const css = await Bun.file('src/styles/application.css').text();
const print = css.match(/@media\s+print\s*\{((?:[^{}]|\{[^{}]*\})*)\}/)?.[1] ?? '';

test('printing uses a white page and the light palette even in dark mode', () => {
  expect(print).toMatch(/:root\s*\{[^}]*color-scheme:\s*light;/);
  expect(print).toMatch(/:root\s*\{[^}]*--color-bg:\s*#fff;/);
  expect(css).toMatch(/@media screen\s*\{\s*:root\.dark\s*\{\s*color-scheme:\s*dark;/);
  expect(css).toMatch(/@media screen and \(prefers-color-scheme:\s*dark\)\s*\{\s*:root:not\(\.light\)\s*\{\s*color-scheme:\s*dark;/);
});

test('printed figures fit the post column and horizontal scrolling is screen-only', () => {
  const mobile = css.match(/@media screen and \(max-width:\s*841px\)\s*\{((?:[^{}]|\{[^{}]*\})*)\}/)?.[1] ?? '';
  expect(mobile).toMatch(/\.fig-draw\s*\{[^}]*overflow-x:\s*auto;/);
  expect(mobile).toMatch(/\.fig-draw\s*>\s*svg\s*\{[^}]*min-width:\s*760px;/);
  expect(mobile).toMatch(/\.fig-draw::before\s*\{[^}]*content:\s*'scroll →';/);
  expect(print).toMatch(/\.prose figure\s*\{[^}]*width:\s*auto;/);
  expect(print).toMatch(/\.prose figure\s*\{[^}]*margin-inline:\s*0;/);
});

test('printed code keeps its dark background and wraps long lines', () => {
  const pre = print.match(/\.prose pre\s*\{([^{}]*)\}/)?.[1] ?? '';
  expect(pre).toMatch(/print-color-adjust:\s*exact;/);
  expect(pre).toMatch(/overflow:\s*visible;/);
  expect(pre).toMatch(/white-space:\s*pre-wrap;/);
  expect(pre).toMatch(/overflow-wrap:\s*anywhere;/);
});
