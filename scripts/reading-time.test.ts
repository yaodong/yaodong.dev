/// <reference types="bun" />

import { describe, expect, test } from 'bun:test';
import { readdirSync } from 'fs';
import matter from 'gray-matter';
import { readingMinutes } from '../src/lib/reading-time';
import { cardMeta } from './generate-og-image';

const words = (n: number) => Array(n).fill('word').join(' ');

describe('readingMinutes', () => {
  test('counts prose at ~230 wpm, rounded, at least one minute', () => {
    expect(readingMinutes('')).toBe(1);
    expect(readingMinutes(words(345))).toBe(2);
    expect(readingMinutes(words(344))).toBe(1);
    expect(readingMinutes(words(2300))).toBe(10);
  });

  test('ignores fenced code, HTML tags and link targets', () => {
    const noise = [
      '```ruby',
      words(1000),
      '```',
      `<svg viewBox="0 0 10 10" class="${words(1000)}"></svg>`,
      `[docs](https://example.com/${words(1000).replaceAll(' ', '/')})`,
    ].join('\n');
    expect(readingMinutes(`${words(460)}\n${noise}`)).toBe(2);
  });
});

const posts = readdirSync('src/content/blog').filter((f) => f.endsWith('.md'));

test.each(posts)('%s: post page and OG card show the same reading time', async (file) => {
  const { data, content } = matter(await Bun.file(`src/content/blog/${file}`).text());
  const slug = file.replace(/^\d{4}-\d{2}-\d{2}-/, '').replace(/\.md$/, '');
  const html = await Bun.file(`dist/${slug}/index.html`).text();

  const page = html.match(/<span>(\d+) min read<\/span>/)?.[1];
  const card = cardMeta(data, content).match(/(\d+) min$/)?.[1];

  expect(page).toBeDefined();
  expect(card).toBe(page);
});
