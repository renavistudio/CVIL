import fs from 'node:fs';
import assert from 'node:assert/strict';
import { BLOG_ARTICLES, PRACTICE_PAGES } from '../data/site.js';
const read = path => fs.readFileSync(path,'utf8');
const write = (path,s) => fs.writeFileSync(path,s);
const json = obj => JSON.stringify(obj,null,2);
const today = new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Mexico_City'}).format(new Date());
const preview = process.argv.includes('--preview');
if(preview && process.env.GITHUB_ACTIONS) throw Error('Local preview only');
const practice = PRACTICE_PAGES.find(p=>p.slug==='abogados-penalistas-zamora');
const meta=JSON.parse(read('data/en-meta.json'));
const translations=JSON.parse(read('data/en-translations.json'));
let blog=read('components/BlogHub.tsx'),site=read('data/site.js');
const replace=(s,from,to)=>{assert(s.includes(from),from);return s.replace(from,()=>to)};
let n=0;
for (const file of fs.readdirSync('editorial').filter(x=>x.endsWith('.txt')).sort()) {
 const lines=read('editorial/'+file).trim().split(/\r?\n/);
 const [due,slug,image]=lines.shift().split(' ');
 assert.match(due,/^\d{4}-\d\d-\d\d$/);
 if(BLOG_ARTICLES.some(a=>a.slug===slug))continue;
 if(!preview && (today<due || n>0))break;
 const date=preview?due:today;
 if(!preview && BLOG_ARTICLES.some(a=>a.practiceSlug===practice.slug && Date.parse(date)-Date.parse(a.datePublished)<12*86400000))break;
 assert.equal(lines.length,15);
 const pairs=lines.map(line=>line.replaceAll(' | CVIL',' · CVIL').split('|'));
 for(const [es,en,...extra] of pairs){
   assert(es && en && !extra.length);
   translations[es]=en;
 }
 const [title,seoTitle,description,intro,h1,t1,h2,t2,h3,t3,a,b,c,ctaTitle,ctaText]=pairs.map(p=>p[0]);
 const {imageUrl,imageAlt}=BLOG_ARTICLES.find(x=>x.imageUrl.endsWith('blog_'+image+'_editorial.webp'));
 const article={slug,title,description,seoTitle,practiceSlug:practice.slug,imageUrl,imageAlt,checklist:[a,b,c],datePublished:date,dateModified:date};
 meta['/blog/'+slug]={title:pairs[1][1],h1:pairs[0][1],description:pairs[2][1]};
 const sources=[{label:'Código Nacional de Procedimientos Penales',url:'https://www.diputados.gob.mx/LeyesBiblio/pdf/CNPP.pdf'}];
 if(file==='01.txt')sources.unshift({label:'Registro Nacional de Detenciones',url:'https://consultasdetenciones.sspc.gob.mx/'});
 Object.assign(translations,{'Registro Nacional de Detenciones':'National Detention Register','Consultar a un abogado penalista en Zamora':'Consult a criminal lawyer in Zamora'});
 const details={category:'Asuntos penales',intro,excerpt:description,sections:[{title:h1,text:t1},{title:h2,text:t2},{title:h3,text:t3}],sources,ctaTitle,ctaText,serviceLabel:'Consultar a un abogado penalista en Zamora',relatedSlugs:practice.guides.slice(-2)};
 const marker='const articleDetails: Record<string, ArticleDetail> = {';
 blog=replace(blog,marker,marker+'\n  '+JSON.stringify(slug)+': '+json(details)+',');
 const anchor='export const BLOG_ARTICLES = [';
 site=replace(site,anchor,anchor+'\n'+json(article)+',');
 const start=site.indexOf('"slug": "'+practice.slug+'"');
 assert(start>0);
 site=site.slice(0,start)+replace(site.slice(start),'"guides": [','"guides": [\n      '+JSON.stringify(slug)+',');
 n++;
 console.log(date,slug);
}
if(n){
 write('data/site.js',site);
 write('components/BlogHub.tsx',blog);
 write('data/en-meta.json',json(meta)+'\n');
 write('data/en-translations.json',json(translations)+'\n');
}
