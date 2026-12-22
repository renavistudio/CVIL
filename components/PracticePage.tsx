import { consultLink } from '../consultLink';
import React from 'react';
import { BLOG_ARTICLES, PRACTICE_PAGES, SITE } from '../data/site.js';
import Navbar from './Navbar';
import Footer from './Footer';
import ChatWidget from './ChatWidget';

const laws: Record<string, [string,string]> = {
  'abogados-corporativos-zamora': ['LGSM','Ley General de Sociedades Mercantiles'],
  'derecho-corporativo-zamora': ['CCom','Código de Comercio'],
  'abogados-laborales-zamora': ['LFT','Ley Federal del Trabajo'],
  'abogados-mercantiles-zamora': ['LGTOC','Ley General de Títulos y Operaciones de Crédito'],
  'abogados-penalistas-zamora': ['CNPP','Código Nacional de Procedimientos Penales'],
};

const contactLabels: Record<string, string> = {
  'abogados-corporativos-zamora': 'Consultar por un asunto entre socios',
  'derecho-corporativo-zamora': 'Agendar revisión de contrato',
  'abogados-laborales-zamora': 'Consultar por un asunto laboral de mi empresa',
  'abogados-mercantiles-zamora': 'Consultar por un adeudo o pagaré',
  'abogados-penalistas-zamora': 'Consultar por un asunto penal',
};

export default function PracticePage({ slug }: { slug: string }) {
  const practice = PRACTICE_PAGES.find((item) => item.slug === slug)!;
  const [code, law] = laws[slug];
  const guides = BLOG_ARTICLES.filter((item) => practice.guides.includes(item.slug));
  return (
    <div className="min-h-screen bg-white text-obsidian font-sans">
      <Navbar />
      <main className="pt-24 pb-16">
        <section className="py-12 lg:py-20 bg-offwhite border-b border-gray-200">
          <div className="max-w-[1200px] mx-auto px-6 lg:px-12">
            <nav aria-label="Ruta de navegación" className="flex flex-wrap gap-2 text-sm text-charcoal">
              <a href="/" className="underline">Inicio</a><span aria-hidden="true">/</span><span aria-current="page">{practice.linkLabel}</span>
            </nav>
            <div className="max-w-3xl mt-8 mb-12">
              <p className="text-xs uppercase tracking-widest text-gold-ink font-semibold mb-3">CVIL Abogados</p>
              <h1 className="text-3xl md:text-5xl lg:text-6xl font-serif font-bold tracking-tight mb-6">{practice.h1}</h1>
              <p className="text-lg md:text-xl text-charcoal mb-6">{practice.subtitle}</p>
              <p className="text-base text-charcoal leading-relaxed mb-8">{practice.p1}</p>
              <div className="flex flex-wrap gap-4">
                {slug === 'abogados-penalistas-zamora' ? <>
                  <a href="tel:+524432735543" className="px-6 py-4 bg-gold-ink text-white text-sm font-bold rounded-sm">Llamar al abogado · 443 273 5543</a>
                  <a href={consultLink('citatorio')} target="_blank" rel="noopener noreferrer" className="px-6 py-4 border border-obsidian text-sm font-semibold rounded-sm">Recibí un citatorio</a>
                  <a href={consultLink(slug)} target="_blank" rel="noopener noreferrer" className="py-4 text-sm underline">Otra consulta por WhatsApp</a>
                </> : <>
                <a href={consultLink(slug)} target="_blank" rel="noopener noreferrer" className="px-8 py-4 bg-gold-ink text-white text-xs font-bold uppercase tracking-widest rounded-sm">{contactLabels[slug] ?? 'Consultar mi asunto'}</a>
                <a href="tel:+524432735543" className="px-8 py-4 border border-obsidian text-xs font-bold uppercase tracking-widest rounded-sm">Llamar: 443 273 5543</a>
                </>}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {practice.sections.map(([title, description]) => (
                <section key={title} className="bg-white border border-gray-200 p-6 lg:p-8 rounded-sm shadow-sm">
                  <h2 className="text-xl font-serif mb-3 font-semibold">{title}</h2>
                  <p className="text-charcoal text-sm leading-relaxed">{description}</p>
                </section>
              ))}
            </div>
            <div className="grid md:grid-cols-2 gap-8 mt-12">
              <section>
                <h2 className="text-2xl font-serif mb-5">Cuándo puede ayudarte este servicio</h2>
                <ul className="list-disc pl-5 space-y-3 text-charcoal leading-relaxed">{practice.situations.map((item) => <li key={item}>{item}</li>)}</ul>
              </section>
              <section>
                <h2 className="text-2xl font-serif mb-5">Qué preparar para hablar con el despacho</h2>
                <ul className="list-disc pl-5 space-y-3 text-charcoal leading-relaxed">{practice.documents.map((item) => <li key={item}>{item}</li>)}</ul>
              </section>
            </div>
            <section id="preguntas" className="mt-12 scroll-mt-28">
              <h2 className="text-2xl font-serif mb-6">Dudas antes de contratar</h2>
              <div className="border-y border-gray-300 divide-y divide-gray-300">
                {practice.faqs.map(([question, answer]) => (
                  <div key={question} className="grid md:grid-cols-5 gap-3 md:gap-10 py-6">
                    <h3 className="md:col-span-2 font-serif text-xl leading-snug">{question}</h3>
                    <p className="md:col-span-3 text-charcoal leading-relaxed">{answer}</p>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-5 mt-6">
                <a className="text-sm underline underline-offset-4" href={'https://www.diputados.gob.mx/LeyesBiblio/pdf/' + code + '.pdf'} target="_blank" rel="noopener noreferrer">{law}</a>
                <a className="font-semibold underline underline-offset-4" href={consultLink(slug)} target="_blank" rel="noopener noreferrer">Hablar de mi caso</a>
              </div>
            </section>
            {guides.length > 0 && <section className="mt-12">
              <h2 className="text-2xl font-serif mb-5">Guías sobre este problema</h2>
              <div className="grid md:grid-cols-2 gap-5">{guides.map((article) => <a key={article.slug} href={`/blog/${article.slug}`} className="block p-6 bg-white border border-gray-200 hover:border-gold"><h3 className="font-serif text-xl underline mb-3">{article.title}</h3><p className="text-sm text-charcoal leading-relaxed">{article.description}</p></a>)}</div>
            </section>}
            <section className="mt-12 bg-obsidian text-white p-8 md:p-12 rounded-sm">
              <h2 className="text-2xl font-serif mb-4">{practice.consultationTitle}</h2>
              <p className="text-sm text-gray-300 leading-relaxed mb-5">{practice.consultationText}</p>
              <p className="text-sm mb-4"><span>Nuestra oficina está en Zamora; atendemos asuntos de todo México.</span><br />{SITE.address}</p>
              <p className="text-sm text-gray-300 mb-4"><span>Área a cargo de </span><a href={slug === 'abogados-penalistas-zamora' ? '/socios/mario-cervantes' : '/socios/alejandro-arriaga'} className="text-gold underline">{slug === 'abogados-penalistas-zamora' ? 'Dr. Mario Enrique Cervantes Vieyra' : 'Lic. Alejandro Arriaga Bastida'}</a></p>
              <div className="flex flex-wrap gap-6 text-sm"><a href={SITE.map} target="_blank" rel="noopener noreferrer" className="text-gold underline">Cómo llegar al despacho</a><a href="/#partners" className="underline">Conoce al equipo de CVIL</a><a href={consultLink(slug)} target="_blank" rel="noopener noreferrer" className="underline">Escribir al 443 273 5543</a><a href="tel:+523511277317" className="underline">Oficina: 351 127 7317</a></div>
            </section>
            <nav aria-label="Servicios relacionados" className="mt-10 flex flex-wrap gap-5 text-sm">
              {PRACTICE_PAGES.filter((item) => practice.related.includes(item.slug)).map((item) => <a key={item.slug} href={`/${item.slug}`} className="underline">{item.linkLabel}</a>)}
              <a href="/blog" className="underline">{slug === 'abogados-penalistas-zamora' ? 'Más guías legales' : 'Más guías para tu negocio'}</a>
            </nav>
          </div>
        </section>
      </main>
      <Footer /><ChatWidget />
    </div>
  );
}
