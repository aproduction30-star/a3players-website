import React from 'react';
import { renderToString } from 'react-dom/server';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import App from './App.jsx';
import { routes, seoTitle, siteDescription, siteName } from './content.js';

const markup = await readFile('dist/index.html', 'utf8');
const escapeHTML = (value) => String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

for (const [path, name] of [...Object.entries(routes), ['/404', 'Page not found']]) {
  const title = path === '/' ? seoTitle : `${name} | A3PLAYERS`;
  const metadata = [
    `<title>${escapeHTML(title)}</title>`,
    `<meta name="description" content="${escapeHTML(siteDescription)}">`,
    `<meta property="og:site_name" content="${escapeHTML(siteName)}">`,
    `<meta property="og:title" content="${escapeHTML(path === '/' ? siteName : title)}">`,
    `<meta property="og:description" content="${escapeHTML(siteDescription)}">`,
    '<meta property="og:type" content="website">',
    '<meta property="og:locale" content="en_IN">',
    path === '/admin' || path === '/404' ? '<meta name="robots" content="noindex, nofollow">' : '',
  ].join('\n    ');
  const html = markup
    .replace(/<!--page-head-->[\s\S]*?<!--\/page-head-->/, () => metadata)
    .replace('<!--page-content-->', () => renderToString(<App path={path}/>));
  if (path === '/404') await writeFile('dist/404.html', html);
  else {
    const directory = `dist${path}`;
    await mkdir(directory, { recursive: true });
    await writeFile(`${directory.replace(/\/$/, '')}/index.html`, html);
  }
}
