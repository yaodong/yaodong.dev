/// <reference types="bun" />

import { expect, test } from 'bun:test';
import { runInNewContext } from 'node:vm';

const origin = 'https://yaodong.dev';
const archive = `${origin}/archive/`;
const post = `${origin}/fixing-missing-css-in-rails-production/`;
const footnote = '#user-content-fn-1';
const html = await Bun.file('dist/fixing-missing-css-in-rails-production/index.html').text();
const backLinkScript = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
  .map((match) => match[1])
  .find((script) => script.includes("document.querySelector('[data-back-link]')"));

function clickBack(location: string, referrer: string, entries?: string[]) {
  let click: ((event: { preventDefault: () => void }) => void) | undefined;
  const link = {
    href: '/',
    addEventListener: (_type: string, listener: typeof click) => (click = listener),
  };
  let traversed = false;
  let prevented = false;
  const navigation = entries && {
    entries: () => entries.map((url) => ({ url, sameDocument: url.startsWith(post) })),
    currentEntry: { index: entries.length - 1 },
  };
  const window = { addEventListener() {}, navigation };
  runInNewContext(backLinkScript!, {
    document: { referrer, querySelector: () => link },
    history: { length: entries?.length ?? 2, back: () => (traversed = true) },
    location: new URL(location),
    URL,
    window,
  });
  click?.({ preventDefault: () => (prevented = true) });
  return { href: link.href, traversed, prevented };
}

test('uses the referrer link after reloading a footnote with a post entry behind it', () => {
  expect(clickBack(post + footnote, archive, [archive, post, post + footnote]))
    .toEqual({ href: '/archive/', traversed: false, prevented: false });
});

test('traverses history when the previous entry is the referrer', () => {
  expect(clickBack(post, archive, [archive + '#older', post]))
    .toEqual({ href: '/archive/', traversed: true, prevented: true });
});

test('uses the referrer link when previous entries are not inspectable', () => {
  expect(clickBack(post, archive))
    .toEqual({ href: '/archive/', traversed: false, prevented: false });
});

test('keeps the home link without a same-site referrer', () => {
  expect(clickBack(post, 'https://example.com/', [post]))
    .toEqual({ href: '/', traversed: false, prevented: false });
});
