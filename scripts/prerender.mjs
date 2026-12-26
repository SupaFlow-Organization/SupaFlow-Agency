import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const SITE_URL = 'https://supaflow.in';
const distDir = path.resolve('dist');
const ssrEntryPath = path.resolve('dist-ssr/entry-server.js');

const escapeHtml = (value) =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');

function replaceMeta(html, route) {
  const safeTitle = escapeHtml(route.title);
  const safeDesc = escapeHtml(route.description);
  const canonicalUrl = `${SITE_URL}${route.canonicalPath}`;
  const robots = route.noindex ? 'noindex, nofollow' : 'index, follow';

  return html
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${safeTitle}</title>`)
    .replace(/<meta\s+name="title"\s+content="[^"]*"\s*\/?>/, `<meta name="title" content="${safeTitle}" />`)
    .replace(
      /<meta\s+name="description"[\s\S]*?content="[^"]*"[\s\S]*?\/?>/,
      `<meta name="description" content="${safeDesc}" />`
    )
    .replace(/<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/, `<meta name="robots" content="${robots}" />`)
    .replace(/<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${canonicalUrl}" />`)
    .replace(/<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${canonicalUrl}" />`)
    .replace(/<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${safeTitle}" />`)
    .replace(
      /<meta\s+property="og:description"[\s\S]*?content="[^"]*"[\s\S]*?\/?>/,
      `<meta property="og:description" content="${safeDesc}" />`
    )
    .replace(/<meta\s+name="twitter:url"\s+content="[^"]*"\s*\/?>/, `<meta name="twitter:url" content="${canonicalUrl}" />`)
    .replace(/<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/, `<meta name="twitter:title" content="${safeTitle}" />`)
    .replace(
      /<meta\s+name="twitter:description"[\s\S]*?content="[^"]*"[\s\S]*?\/?>/,
      `<meta name="twitter:description" content="${safeDesc}" />`
    );
}

async function run() {
  const template = await fs.readFile(path.join(distDir, 'index.html'), 'utf8');
  const { renderRoute, SEO_ROUTES } = await import(pathToFileURL(ssrEntryPath).href);

  for (const route of SEO_ROUTES) {
    const appHtml = renderRoute(route.path);
    const withMeta = replaceMeta(template, route);
    const finalHtml = withMeta.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);

    if (!finalHtml.includes(appHtml)) {
      throw new Error(`Failed to inject prerendered HTML for route: ${route.path}`);
    }

    const outPath =
      route.path === '/'
        ? path.join(distDir, 'index.html')
        : path.join(distDir, `${route.path.replace(/^\//, '')}.html`);

    await fs.mkdir(path.dirname(outPath), { recursive: true });
    await fs.writeFile(outPath, finalHtml, 'utf8');
    console.log(`Prerendered ${route.path} -> ${path.relative(process.cwd(), outPath)}`);
  }

  await fs.rm(path.resolve('dist-ssr'), { recursive: true, force: true });
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
