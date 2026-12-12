/// <reference types="bun" />

import { expect, test } from 'bun:test';

const sitemap = await Bun.file('dist/sitemap.xml').text();

test.each([
  ['the-self-and-singleton-class-in-ruby', '2024-08-06T00:00:00.000Z'],
  ['push-it-until-it-breaks', '2026-03-01T00:00:00.000Z'],
])('%s emits the expected modification date', async (slug, expected) => {
  const html = await Bun.file(`dist/${slug}/index.html`).text();
  const dateModified = html.match(/"dateModified":"([^"]+)"/)?.[1];
  const lastmod = sitemap
    .split('</url>')
    .find((entry) => entry.includes(`/${slug}/</loc>`))
    ?.match(/<lastmod>([^<]+)<\/lastmod>/)?.[1];

  expect({
    dateModified: dateModified && new Date(dateModified),
    lastmod: lastmod && new Date(lastmod),
  }).toEqual({
    dateModified: new Date(expected),
    lastmod: new Date(expected),
  });
});
