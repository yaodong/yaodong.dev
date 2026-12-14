/// <reference types="bun" />

import { expect, test } from 'bun:test';
import { runInNewContext } from 'node:vm';

const html = await Bun.file('dist/index.html').text();
const analytics = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)]
  .map((match) => match[1])
  .find((script) => script.includes('googletagmanager.com'));

function loadedScripts(hostname: string): string[] {
  const appended: string[] = [];
  const listeners: Record<string, () => void> = {};
  const window: Record<string, unknown> = {
    location: { hostname },
    addEventListener: (type: string, listener: () => void) => (listeners[type] = listener),
    document: {
      createElement: () => ({}),
      body: { appendChild: (el: { src: string }) => appended.push(el.src) },
    },
  };
  window.window = window;
  runInNewContext(analytics!, window);
  listeners.load?.();
  return appended;
}

test('loads Google Analytics after load on yaodong.dev', () => {
  expect(loadedScripts('yaodong.dev')).toEqual(['https://www.googletagmanager.com/gtag/js?id=G-E8XC309H1N']);
});

test.each(['localhost', '127.0.0.1', 'yaodong.github.io', 'preview.example.com'])(
  'skips Google Analytics on %s',
  (hostname) => {
    expect(loadedScripts(hostname)).toEqual([]);
  },
);
