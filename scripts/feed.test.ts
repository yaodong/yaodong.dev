/// <reference types="bun" />

import { expect, test } from 'bun:test';

test('feed diagrams include standalone paint and retain their markup', async () => {
  const feed = await Bun.file('dist/feed.xml').text();
  const diagrams = [...feed.matchAll(/&lt;svg\b[\s\S]*?&lt;\/svg&gt;/g)];
  const connectorDiagram = diagrams.find(([svg]) => svg.includes('&lt;path '))?.[0];

  expect(connectorDiagram).toContain('aria-label=&quot;');
  expect(connectorDiagram).toMatch(/&lt;path [^\n]*stroke:oklch\(/);
  expect(feed).toContain('&lt;figcaption&gt;');
  expect(diagrams.flatMap(([svg]) => svg.match(/var\(--[\w-]+\)/g) ?? [])).toEqual([]);
});
