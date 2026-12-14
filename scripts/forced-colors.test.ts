/// <reference types="bun" />

import { expect, test } from 'bun:test';

test('inline SVG figure tokens use the system palette in forced colors', async () => {
  const css = await Bun.file('src/styles/application.css').text();
  const forcedColors = css.match(/@media\s*\(forced-colors:\s*active\)\s*\{((?:[^{}]|\{[^{}]*\})*)\}/g) ?? [];
  const svgRule = forcedColors
    .map((block) => block.match(/\.prose \.fig-draw\s*>\s*svg\s*\{([^{}]*)\}/)?.[1])
    .find((rule) => rule !== undefined) ?? '';

  expect(Object.fromEntries(
    Array.from(svgRule.matchAll(/(--color-[\w-]+):\s*([\w-]+);/g), ([, token, color]) => [token, color]),
  )).toEqual({
    '--color-bg': 'Canvas',
    '--color-bg-subtle': 'Canvas',
    '--color-text': 'CanvasText',
    '--color-text-body': 'CanvasText',
    '--color-text-secondary': 'CanvasText',
    '--color-text-muted': 'CanvasText',
    '--color-accent': 'LinkText',
  });
});
