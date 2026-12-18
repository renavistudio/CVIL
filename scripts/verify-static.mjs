import fs from 'node:fs/promises';
import path from 'node:path';
import http from 'node:http';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { ROUTES, getPageMeta, SITE, BLOG_ARTICLES, PRACTICE_PAGES } from '../data/site.js';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const types = { '.html':'text/html; charset=utf-8', '.css':'text/css', '.js':'application/javascript', '.webp':'image/webp', '.jpg':'image/jpeg', '.png':'image/png', '.svg':'image/svg+xml' };
const server = http.createServer(async (req,res) => {
  try {
    const name = decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\//,'');
    let file = path.resolve(dist,name || 'index.html');
    if (!file.startsWith(dist+path.sep) && file !== dist) { res.writeHead(403).end(); return; }
    let stat = await fs.stat(file).catch(()=>null);
    if (stat?.isDirectory()) { file=path.join(file,'index.html'); stat=await fs.stat(file).catch(()=>null); }
    if (!stat?.isFile()) { res.writeHead(404,{'Content-Type':'text/html; charset=utf-8'}).end(await fs.readFile(path.join(dist,'404.html'))); return; }
    res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream'}).end(await fs.readFile(file));
  } catch { res.writeHead(500).end(); }
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const origin=`http://127.0.0.1:${server.address().port}`;
const results=[];
assert.equal(new Set(ROUTES.map(route=>getPageMeta(route).title)).size,ROUTES.length,'Unique page titles');
assert.equal(new Set(ROUTES.map(route=>getPageMeta(route).description)).size,ROUTES.length,'Unique descriptions');
let browser;
try {
  try { browser=await chromium.launch({headless:true}); } catch (e) { if (process.platform !== 'win32') throw e; browser=await chromium.launch({channel:'msedge',headless:true}); }
  for (const javaScriptEnabled of [false,true]) {
    const context=await browser.newContext({javaScriptEnabled,viewport:{width:1440,height:1000},reducedMotion:'reduce'});
    await context.route('**/*',route=>route.request().url().startsWith(origin)?route.continue():route.abort());
    for (const pathname of ROUTES) {
      const page=await context.newPage();const errors=[];
      page.on('pageerror',error=>errors.push(error.message));
      const response=await page.goto(origin+pathname,{waitUntil:'load'});
      assert.equal(response.status(),200);
      if(javaScriptEnabled)await page.waitForFunction(()=>document.documentElement.dataset.seoReady==='true' && !!document.querySelector('main h1'));
      const state=await page.evaluate(()=>({
        title:document.title, h1:[...document.querySelectorAll('h1')].map(e=>e.textContent.trim()),
        canonical:document.querySelector('link[rel="canonical"]')?.getAttribute('href'),
        roots:document.querySelectorAll('#root').length,main:document.querySelectorAll('main').length,
        schema:[...document.querySelectorAll('script[type="application/ld+json"]')].map(e=>JSON.parse(e.textContent)),
        links:[...document.querySelectorAll('a[href]')].map(e=>e.getAttribute('href')),
        images:[...document.images].map(e=>({src:e.getAttribute('src'),alt:e.alt})),
        text:document.body.textContent,
        description:document.querySelector('meta[name=description]')?.content,
        shareImage:document.querySelector('meta[property="og:image"]')?.content,
        ids:[...document.querySelectorAll('[id]')].map(e=>e.id),
        mainLinks:[...document.querySelectorAll('main a[href]')].map(e=>e.getAttribute('href')),
        modified:document.querySelector('time[datetime]')?.getAttribute('datetime'),
        robots:document.querySelector('meta[name=robots]')?.content,
        breadcrumbs:!!document.querySelector('nav[aria-label="Ruta de navegación"],nav[aria-label="Navigation route"]'),
        overflow:document.documentElement.scrollWidth>innerWidth,
      }));
      const meta=getPageMeta(pathname);
      const primaryContact=state.links.findIndex(href=>/^(tel:|https:\/\/wa\.me\/)/.test(href||'')&&href.includes('4432735543'));
      const officeContact=state.links.findIndex(href=>href?.startsWith('tel:')&&href.includes('3511277317'));
      if(officeContact>=0)assert.ok(primaryContact>=0&&primaryContact<officeContact,`${pathname}: primary 443 contact precedes office 351`);
      assert.deepEqual(state.h1,[meta.h1],`${pathname}: h1`);
      assert.equal(state.title,meta.title,`${pathname}: title`);
      assert.equal(state.robots,meta.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large',`${pathname}: indexing directive`);
      assert.equal(state.description,meta.description,`${pathname}: description`);
      assert.ok(!state.overflow,`${pathname}: desktop overflow`);
      for(const href of state.links.filter(href=>href?.startsWith('#') && href.length > 1 && !href.startsWith('#/'))) {
        assert.ok(state.ids.includes(decodeURIComponent(href.slice(1))),`${pathname}: broken section ${href}`);
      }
      if(meta.type==='article') {
        const article=BLOG_ARTICLES.find(item=>meta.sourcePath==='/blog/'+item.slug);
        assert.ok(state.mainLinks.includes((meta.lang==='en'?'/en':'')+'/'+article.practiceSlug),`${pathname}: missing contextual service link`);
        assert.equal(state.shareImage,SITE.url+article.imageUrl);
        assert.equal(state.modified,article.dateModified);
        const schemaArticle=state.schema[0]['@graph'].find(e=>e['@type']==='BlogPosting');
        assert.equal(schemaArticle.image,state.shareImage);
        assert.equal(schemaArticle.dateModified,state.modified);
        assert.ok(state.breadcrumbs);
      }
      if(meta.type==='practice') {
        const practice=PRACTICE_PAGES.find(item=>meta.sourcePath==='/'+item.slug);
        for(const guide of practice.guides)assert.ok(state.mainLinks.includes((meta.lang==='en'?'/en':'')+'/blog/'+guide),`${pathname}: missing guide link`);
        assert.ok(state.breadcrumbs);
      }
      if(meta.sourcePath==='/')for(const practice of PRACTICE_PAGES)assert.ok(state.links.includes((meta.lang==='en'?'/en':'')+'/'+practice.slug),`Home must link to ${practice.slug}`);
      assert.ok(!/[ÃÂ�]/.test(state.text), `${pathname}: corrupted text encoding`);
      assert.equal(state.canonical,SITE.url+(pathname==='/'?'/':pathname));
      assert.equal(await page.locator('html').getAttribute('lang'),meta.lang,`${pathname}: document language`);
      if (!meta.noindex) {
        const expectedEn=SITE.url+'/en'+(meta.sourcePath==='/'?'':meta.sourcePath);
        const expectedEs=SITE.url+meta.sourcePath;
        assert.equal(await page.locator('link[rel="alternate"][hreflang="en"]').getAttribute('href'),expectedEn,`${pathname}: English alternate`);
        assert.equal(await page.locator('link[rel="alternate"][hreflang="es-MX"]').getAttribute('href'),expectedEs,`${pathname}: Spanish alternate`);
      }
      assert.equal(state.roots,1);assert.equal(state.main,1);assert.equal(state.schema.length,1);
      assert.deepEqual(errors,[],`${pathname}: browser errors`);
      const graph=state.schema[0]['@graph'];
      assert.ok(!graph.some(e=>e.aggregateRating));
      const faq=graph.find(e=>e['@type']==='FAQPage');
      if(meta.type==='practice'){
        const rows=await page.locator('#preguntas h3').evaluateAll(headings=>headings.map(h=>[h.textContent,h.nextElementSibling.textContent]));
        assert.equal(rows.length,6);
        assert.deepEqual(faq.mainEntity.map(q=>[q.name,q.acceptedAnswer.text]),rows,pathname);
        assert.equal(faq.about['@id'],graph.find(e=>e['@type']==='Service')['@id']);
        assert.ok(rows.every(([q])=>q.startsWith('¿')||q.includes('¿')||meta.lang==='en'));
      }else assert.ok(!faq);
      for (const href of state.links.filter(href=>href?.startsWith('/'))) {
        assert.ok(!href.startsWith('/#/blog'),`${pathname}: legacy blog link`);
        const url=new URL(href,origin);
        assert.ok(ROUTES.includes(url.pathname),`${pathname}: broken internal link ${href}`);
      }
      for(const image of state.images) {
        if(!image.src?.startsWith('/'))continue;
        assert.equal((await fetch(new URL(image.src,origin))).status,200,`${pathname}: image ${image.src}`);
      }
      if(pathname==='/blog'&&javaScriptEnabled){
        await page.getByRole('button',{name:'Laboral para empresas',exact:true}).click();
        assert.equal(await page.locator('main h2').count(),2);
      }
      if(meta.lang==='en') {
        assert.ok(state.links.includes(meta.sourcePath),`${pathname}: missing Spanish language switch`);
        assert.ok(!state.text.includes('Aviso de Privacidad') && !state.text.includes('Consulta Inicial'),`${pathname}: untranslated visible text`);
      }
      results.push({path:pathname,javaScriptEnabled,title:state.title,h1:state.h1[0],links:state.links.length,images:state.images.length,ok:true});
      await page.close();
    }
    await context.close();
  }
  // Slow/failed route chunks must never replace readable HTML with a loader.
  for (const [pathname, chunk] of [
    ['/blog/como-despedir-a-un-trabajador-sin-demanda-zamora', 'BlogHub'],
    ['/abogados-corporativos-zamora', 'PracticePage'],
    ['/aviso-de-privacidad', 'PrivacyPolicyPage'],
  ]) {
    for (const failChunk of [false, true]) {
      const context = await browser.newContext();
      const page = await context.newPage();
      let release;
      const gate = new Promise(resolve => { release = resolve; });
      let requested;
      const requestSeen = new Promise(resolve => { requested = resolve; });
      await page.route(`**/assets/${chunk}-*.js`, async route => {
        requested();
        await gate;
        if (failChunk) await route.abort(); else await route.continue();
      });
      try {
        await page.goto(origin + pathname, { waitUntil: 'domcontentloaded' });
        await Promise.race([requestSeen, new Promise((_, reject) => setTimeout(() => reject(new Error('Route chunk not requested')), 5000))]);
        await page.waitForTimeout(100);
        assert.equal(await page.locator('h1').innerText(), getPageMeta(pathname).h1, `${pathname}: content while chunk pending`);
        assert.equal(await page.getByText('Cargando…', { exact: true }).count(), 0);
        if (failChunk) {
          const failure = page.waitForEvent('requestfailed', { predicate: request => request.url().includes(`/assets/${chunk}-`) });
          release();
          await failure;
          await page.waitForTimeout(100);
          assert.equal(await page.locator('h1').innerText(), getPageMeta(pathname).h1, `${pathname}: content after chunk failure`);
          assert.ok(await page.locator('a[href]').count(), 'Static navigation remains available');
        } else {
          release();
          await page.waitForFunction(() => document.documentElement.dataset.seoReady === 'true');
          assert.equal(await page.locator('h1').innerText(), getPageMeta(pathname).h1);
        }
      } finally { release(); await context.close(); }
    }
  }
  const missing=await fetch(origin+'/esta-ruta-no-existe');assert.equal(missing.status,404);
  const config=JSON.parse(await fs.readFile(path.join(root,'vercel.json'),'utf8'));
  assert.equal(config.cleanUrls,true);assert.equal(config.trailingSlash,false);assert.ok(!config.rewrites);
  const sitemap=await fs.readFile(path.join(dist,'sitemap.xml'),'utf8');
  for(const route of ROUTES)assert.equal(sitemap.includes(`<loc>${SITE.url}${route==='/'?'/':route}</loc>`),!getPageMeta(route).noindex,`${route}: sitemap indexability`);
  const full=await fs.readFile(path.join(dist,'llms-full.txt'),'utf8');
  const visible=ROUTES.filter(route=>!getPageMeta(route).noindex);
  assert.equal(sitemap.match(/<xhtml:link /g).length,visible.length*3);
  for(const route of visible)assert.ok(full.includes('## '+SITE.url+route+'\n'));
  assert.ok(!sitemap.includes('<lastmod>')); // No fabricated freshness.
  const desktop=await browser.newPage({viewport:{width:1440,height:900}});
  await desktop.goto(origin+'/',{waitUntil:'load'});
  await desktop.waitForFunction(()=>document.documentElement.dataset.seoReady==='true');
  const languageButton=desktop.getByRole('button',{name:'Elegir idioma, actual: Español'});
  await languageButton.click();
  assert.equal(await languageButton.getAttribute('aria-expanded'),'true');
  assert.ok(await desktop.locator('#cvil-language-options').isVisible());
  await desktop.keyboard.press('Escape');
  assert.equal(await languageButton.getAttribute('aria-expanded'),'false');
  await languageButton.press('ArrowDown');
  await desktop.waitForFunction(()=>document.querySelector('#cvil-language-options a')===document.activeElement);
  assert.ok(await desktop.locator('#cvil-language-options a').first().evaluate(element=>element===document.activeElement),'Language choices support keyboard focus');
  await desktop.locator('#cvil-language-options').getByRole('link',{name:'English'}).click();
  await desktop.waitForURL(origin+'/en');
  assert.ok(await desktop.getByRole('button',{name:'Choose language, current: English'}).isVisible());
  await desktop.close();
  const context=await browser.newContext({viewport:{width:390,height:844}});
  const page=await context.newPage();await page.goto(origin+'/#/blog',{waitUntil:'load'});await page.waitForURL(origin+'/blog');
  await page.goto(origin+'/',{waitUntil:'load'});
  assert.equal(await page.locator('h1').count(),1);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Mobile horizontal overflow');
  await page.getByRole('button',{name:'Abrir Menú'}).click();await page.getByRole('link',{name:'Blog',exact:true}).click();await page.waitForURL(origin+'/blog');
  await page.goto(origin+'/en',{waitUntil:'load'});
  await page.waitForFunction(()=>document.documentElement.dataset.seoReady==='true');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'English mobile horizontal overflow');
  await page.getByRole('button',{name:'Open menu'}).click();
  const mobileMenu=page.getByRole('navigation',{name:'Mobile menu'});
  assert.ok(await mobileMenu.getByRole('link',{name:'Español'}).isVisible());
  assert.ok(await mobileMenu.getByRole('link',{name:'English'}).isVisible());
  await page.getByRole('link',{name:'Blog',exact:true}).click();
  await page.waitForURL(origin+'/en/blog');
  await page.getByRole('button',{name:'Open menu'}).click();
  await page.getByRole('navigation',{name:'Mobile menu'}).getByRole('link',{name:'Español'}).click();
  await page.waitForURL(origin+'/blog');
  await page.goto(origin+'/en',{waitUntil:'load'});
  await page.waitForFunction(()=>document.documentElement.dataset.seoReady==='true');
  const feeLink = await page.locator('#manifesto a[href*="wa.me"]').getAttribute('href');
  assert.match(new URL(feeLink).searchParams.get('text'), /How much is the first consultation/);
  assert.ok(await page.locator('#services').evaluate(el => el.getBoundingClientRect().top + window.scrollY < 1700));
  assert.equal(await page.locator('#cases a').count(), 4);
  await page.locator('#contact button[type="submit"]').click();
  await page.getByText('Please enter your first name.').waitFor();
  assert.equal(await page.evaluate(() => window.dataLayer?.length ?? 0), 0);
  await page.locator('#contact input[name="name"]').fill('Alex Smith');
  assert.equal(await page.locator('#service').inputValue(), '');
  await page.evaluate(()=>{window.__openedUrl='';window.open=(url)=>{window.__openedUrl=String(url);return null;};});
  await page.locator('#contact button[type="submit"]').click();
  await page.waitForFunction(()=>!!window.__openedUrl);
  const contactEvents = await page.evaluate(() => {
    document.addEventListener('click', event => event.preventDefault(), { once: false });
    for (const prefix of ['tel:', 'https://wa.me/', 'https://maps.google.com/']) {
      document.querySelector(`#home a[href^="${prefix}"]`).click();
    }
    return window.dataLayer;
  });
  assert.deepEqual(contactEvents.map(item => item.event), ['click_whatsapp', 'click_tel', 'click_whatsapp', 'click_directions']);
  assert.ok(!JSON.stringify(contactEvents).includes('Alex Smith'));
  assert.equal(contactEvents[0].placement, 'contact_form');
  assert.ok(decodeURIComponent(await page.evaluate(()=>window.__openedUrl)).includes('Hello, my name is Alex Smith.'),'English WhatsApp request');
  for (const route of ROUTES) {
    await page.goto(origin+route,{waitUntil:'load'});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${route}: mobile overflow`);
  }
  await context.close();
  if(process.env.CVIL_SCREENSHOT_DIR){
    await fs.mkdir(process.env.CVIL_SCREENSHOT_DIR,{recursive:true});
    for(const width of [1440,390]){
      const page=await browser.newPage({viewport:{width,height:width===390?844:1000}});
      for(const [name,route] of [['inicio','/'],['inicio-en','/en'],['blog','/blog'],['blog-en','/en/blog'],['corporativo','/abogados-corporativos-zamora'],['mercantil','/abogados-mercantiles-zamora'],['penal','/abogados-penalistas-zamora'],['guia-pagare','/blog/como-cobrar-un-pagare-en-zamora-michoacan']]){
        await page.goto(origin+route,{waitUntil:'networkidle'});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${route}: viewport overflow ${width}`);await page.screenshot({path:path.join(process.env.CVIL_SCREENSHOT_DIR,`${name}-${width}.png`),fullPage:name!=='inicio'});
      }
      await page.close();
    }
  }
  await fs.writeFile(path.resolve(process.env.CVIL_VERIFICATION_REPORT || path.join(root, 'verification.local.json')),JSON.stringify({routes:results.length,missingStatus:404,legacyBlogRedirect:true,mobileMenu:true,results},null,2));
  console.log(`Verified ${results.length} route/JavaScript combinations, local images, internal links, missing URL, sitemap, legacy redirect and mobile navigation.`);
} finally {
  if(browser)await browser.close();await new Promise(resolve=>server.close(resolve));
}
