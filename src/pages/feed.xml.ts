import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { getCollection, render } from 'astro:content';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { SITE, postSlug } from '../lib/site';
import stylesheet from '../styles/application.css?raw';

const lightDiagramTokens = new Map([
  ...stylesheet.matchAll(/^\s*(--color-[\w-]+):\s*light-dark\(\s*(oklch\([^)]*\)|transparent)\s*,/gm),
  ...stylesheet.matchAll(/^\s*(--font-[\w-]+):\s*([^;]+);/gm),
].map(([, token, value]) => [token, value]));

function inlineDiagramTokens(html: string): string {
  return html.replace(/<svg\b[\s\S]*?<\/svg>/g, (svg) =>
    svg.replace(/var\((--[\w-]+)\)/g, (reference, token: string) =>
      lightDiagramTokens.get(token) ?? reference,
    ),
  );
}

// Served at /feed.xml to preserve the URL that jekyll-feed used (subscribers
// keep working). Full post content is included, matching jekyll-feed.
export const GET: APIRoute = async (context) => {
  const container = await AstroContainer.create();

  const posts = (await getCollection('blog'))
    .sort((a, b) => b.data.created_date.valueOf() - a.data.created_date.valueOf())
    .slice(0, 10);

  const items = [];
  for (const post of posts) {
    const { Content } = await render(post);
    const content = await container.renderToString(Content);
    items.push({
      title: post.data.title,
      pubDate: post.data.created_date,
      description: post.data.excerpt ?? '',
      link: `/${postSlug(post.id)}/`,
      content: inlineDiagramTokens(content),
    });
  }

  return rss({
    title: SITE.title,
    description: SITE.description,
    site: context.site ?? SITE.url,
    trailingSlash: true,
    items,
  });
};
