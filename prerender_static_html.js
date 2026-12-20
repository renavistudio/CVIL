import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { ROUTES, getPageMeta, SITE, BLOG_ARTICLES } from './data/site.js';

const root = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(root, 'dist');
const template = await fs.readFile(path.join(dist, 'index.html'), 'utf8');
if (!template.includes('<div id="root"></div>')) throw new Error('Build requires a clean, empty source root.');
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript', '.css': 'text/css', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.xml': 'application/xml' };
const server = http.createServer(async (req, res) => {
  try {
    const pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
    const relative = pathname.replace(/^\/+/, '');
    let file = path.resolve(dist, relative || 'index.html');
    if (!file.startsWith(dist + path.sep) && file !== dist) { res.writeHead(403).end(); return; }
    let stat = await fs.stat(file).catch(() => null);
    if (stat?.isDirectory()) { file = path.join(file, 'index.html'); stat = await fs.stat(file).catch(() => null); }
    if (stat?.isFile()) {
      res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream' });
      res.end(await fs.readFile(file));
    } else if (ROUTES.includes(pathname) || pathname === '/404.html') {
      res.writeHead(200, { 'Content-Type': mime['.html'] }).end(template);
    } else res.writeHead(404).end('Not found');
  } catch { res.writeHead(500).end('Static build server error'); }
});
await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
const origin = `http://127.0.0.1:${server.address().port}`;
let browser;
try {
  // CI installs Chromium explicitly. Developers can use their existing Edge installation.
  try { browser = await chromium.launch({ headless: true }); }
  catch (error) {
    if (process.platform !== 'win32') throw error;
    browser = await chromium.launch({ channel: 'msedge', headless: true });
  }
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  // External maps and fonts are unnecessary for HTML generation and can stall builds.
  await context.route('**/*', (route) => route.request().url().startsWith(origin) ? route.continue() : route.abort());
  const content = new Map();
  for (const pathname of [...ROUTES, '/404.html']) {
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    const response = await page.goto(origin + pathname, { waitUntil: 'load' });
    if (response.status() !== 200) throw new Error(`Failed route ${pathname}: HTTP ${response.status()}`);
    await page.waitForFunction(() => document.documentElement.dataset.seoReady === 'true' && document.querySelector('#root h1'), null, { timeout: 15000 });
    const meta = getPageMeta(pathname);
    const state = await page.evaluate(() => ({
      h1Count: document.querySelectorAll('h1').length,
      h1: document.querySelector('h1')?.textContent.trim(),
      title: document.title,
      roots: document.querySelectorAll('#root').length,
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute('href'),
      schemaCount: document.querySelectorAll('script[type="application/ld+json"]').length,
      html: document.querySelector('#root').innerHTML,
    }));
    if (errors.length || state.roots !== 1 || state.h1Count !== 1 || state.h1 !== meta.h1 || state.title !== meta.title || state.schemaCount !== 1) {
      throw new Error(`Invalid prerender for ${pathname}: ${JSON.stringify({ ...state, html: state.html.length, errors })}`);
    }
    if (state.canonical !== SITE.url + (pathname === '/' ? '/' : pathname)) throw new Error(`Wrong canonical: ${pathname}`);
    // Preserve React's adjacent-text boundaries when HTML is serialized. Without
    // separators the browser merges text nodes and hydration must replace them.
    await page.evaluate(() => {
      const walker = document.createTreeWalker(document.getElementById('root'), NodeFilter.SHOW_TEXT);
      const boundaries = [];
      while (walker.nextNode()) if (walker.currentNode.nextSibling?.nodeType === Node.TEXT_NODE) boundaries.push(walker.currentNode);
      for (const node of boundaries) node.after(document.createComment(' '));
    });
    if (!meta.noindex) {
      const copy = await page.locator('main').evaluate(main =>
        [...main.querySelectorAll('h2,h3,h4,p,li,summary,dt,dd')]
          .filter(n => !n.closest('nav,form,[aria-hidden="true"]') && !n.parentElement.closest('li,summary,dd,dt'))
          .map(n => {
            const text = n.innerText.trim().replace(/\s+/g,' ');
            const prefix = {H2:'### ',H3:'#### ',H4:'##### ',LI:'- ',SUMMARY:'#### ',DT:'#### '}[n.tagName] || '';
            return text ? prefix + text : '';
          }).filter(Boolean).filter((v,i,all)=>v!==all[i-1]).join('\n\n'));
      content.set(SITE.url + pathname, copy);
    }
    let html = await page.content();
    // Animation features are activated when their sections become visible.
    // Do not persist Vite's runtime preload from the prerender viewport.
    html = html.replace(/<link[^>]+rel="modulepreload"[^>]+href="[^"]*motionFeatures[^"]*"[^>]*>/g, '');
    // Ship the small compiled stylesheet in the two entry pages to avoid
    // a blocking round trip on cold visits. Interior pages share the cached file.
    if (meta.type === 'home') {
      const stylesheet = html.match(/<link[^>]*rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"[^>]*>/);
      if (!stylesheet) throw new Error('Missing compiled home stylesheet');
      const css = await fs.readFile(path.join(dist, stylesheet[1]), 'utf8');
      html = html.replace(stylesheet[0], () => `<style>${css}</style>`);
    }
    // Only preload the hero on the page that actually displays it.
    if (meta.type !== 'home') html = html.replace(/<link[^>]+rel="preload"[^>]+as="image"[^>]*>/g, '');
    if (meta.type === 'blog') html = html.replace('</head>', `<link rel="preload" as="image" fetchpriority="high" href="${BLOG_ARTICLES[0].imageUrl}"></head>`);
    // Runtime-only flag must not make a subsequent validation pass prematurely.
    html = html.replace(/ data-seo-ready="true"/, '');
    const output = pathname === '/404.html' ? path.join(dist, '404.html') : path.join(dist, pathname === '/' ? '' : pathname.slice(1), 'index.html');
    await fs.mkdir(path.dirname(output), { recursive: true });
    await fs.writeFile(output, html, 'utf8');
    console.log(`Prerender OK ${pathname}: one H1, matching title and canonical`);
    await page.close();
  }
  // Sitemap includes only the canonical, indexable routes. Do not invent lastmod dates.
  const entries = ROUTES.filter(route => !getPageMeta(route).noindex).map(route => {
    const {sourcePath} = getPageMeta(route);
    const es = SITE.url + sourcePath;
    const en = SITE.url + '/en' + (sourcePath === '/' ? '' : sourcePath);
    const links = [['es-MX',es],['en',en],['x-default',es]].map(([lang,href]) =>
      '<xhtml:link rel="alternate" hreflang="'+lang+'" href="'+href+'"/>').join('');
    return '  <url><loc>'+SITE.url+route+'</loc>'+links+'</url>';
  });
  const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' + entries.join('\n') + '\n</urlset>\n';
  const overview = (await fs.readFile(path.join(dist,'llms.txt'),'utf8')).trim();
  const groups = new Map();
  const sections = [];
  for (const [url, copy] of content) {
    const meta = getPageMeta(new URL(url).pathname);
    const heading = meta.h1.trim();
    if (!copy || !heading) throw new Error('Missing public copy for '+url);
    const group = meta.lang === 'en' ? (meta.type === 'article' ? 'English guides' : 'English services and profiles') : 'Guías para consultas en Zamora';
    if (!overview.includes('('+url+')')) {
      if (!groups.has(group)) groups.set(group, []);
      groups.get(group).push('- ['+heading+']('+url+')');
    }
    sections.push('## '+url+'\n\n### '+heading+'\n\n'+copy);
  }
  const directory = [overview,...[...groups].map(([label,rows])=>'## '+label+'\n'+rows.join('\n')),
    '## Optional\n- [Texto completo por página / Full text by source]('+SITE.url+'/llms-full.txt)'].join('\n\n')+'\n';
  for (const file of ['llms.txt','llms.md']) await fs.writeFile(path.join(dist,file),directory);
  await fs.writeFile(path.join(dist,'llms-full.txt'),overview+'\n\n'+sections.join('\n\n')+'\n');
  await fs.writeFile(path.join(dist, 'sitemap.xml'), sitemap, 'utf8');
  await context.close();
} finally {
  if (browser) await browser.close();
  await new Promise((resolve) => server.close(resolve));
}
