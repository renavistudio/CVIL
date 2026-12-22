import React, { useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import { consultLink } from '../consultLink';
import { SITE } from '../data/site.js';

const Hero: React.FC = () => {
  const [showPhoto, setShowPhoto] = useState(false);
  return (
    <>
      <section id="home" className="relative  flex items-center bg-white overflow-hidden pt-[88px] pb-6 lg:pt-28 lg:pb-10">
        <div className="absolute inset-0 bg-[radial-gradient(#e5e7eb_1px,transparent_1px)] [background-size:16px_16px] opacity-20 pointer-events-none" />
        <div className="max-w-[1440px] mx-auto w-full px-6 lg:px-12 relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          <button type="button" onClick={() => setShowPhoto(true)} aria-label="Ampliar fotografía de los socios fundadores" className="order-2 w-full h-[85vw] lg:h-[640px] overflow-hidden rounded-sm shadow-xl">
            <img src="/images/dsc/DSC_6061_opt.webp" width="800" height="600" alt="Socios fundadores de CVIL Abogados Corporativos" fetchPriority="high" className="w-full h-full object-cover object-top contrast-[1.05]" />
          </button>
          <div className="lg:order-1">
            <p className="text-[10px] lg:text-xs uppercase tracking-[0.22em] text-gold-ink font-semibold mb-3">Oficina en Zamora · Atención en todo México</p>
            <h1 className="text-[2.45rem] leading-[1.06] sm:text-5xl lg:text-[4.6rem] lg:leading-[1.02] font-serif font-medium tracking-tight mb-4 text-obsidian">Abogados en Zamora Michoacán</h1>
            <p className="text-2xl sm:text-3xl lg:text-[2.25rem] leading-tight font-serif font-normal tracking-tight text-charcoal/75 mb-5 lg:mb-7">Defensa penal y <span className="italic text-stone-ink font-light">asesoría a empresas</span></p>
            <p className="text-base lg:text-xl text-charcoal leading-relaxed max-w-2xl">¿Te llegó un citatorio, un cliente dejó de pagarte o tienes un desacuerdo con tu socio? Cuéntanos qué pasó y si tienes una fecha límite.</p>
            <div className="mt-6 flex flex-wrap gap-4 items-center">
              <a href={consultLink("home")} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-4 bg-gold text-obsidian hover:text-white px-8 py-4 text-xs font-bold uppercase tracking-widest hover:bg-obsidian transition-colors shadow-lg w-full sm:w-auto">Consultar por WhatsApp<ArrowRight className="w-4 h-4" /></a>
              <a href="tel:+524432735543" className="font-semibold text-sm underline underline-offset-4 py-3">Llamar al Dr. Cervantes · 443 273 5543</a>
              <a href={SITE.map} target="_blank" rel="noopener noreferrer" className="text-sm underline underline-offset-4 py-3">Suiza 721, piso 3 · La Luneta · Cómo llegar</a>
              <a className="text-sm underline underline-offset-4 py-3" href="#manifesto">Costo de la consulta</a>
            </div>
            <div className="mt-5 border-t border-gray-200 pt-4 space-y-2 text-sm leading-relaxed text-charcoal">
              <p><a className="font-semibold hover:underline" href="/socios/mario-cervantes">Dr. Mario Enrique Cervantes Vieyra</a> · <a href="/abogados-penalistas-zamora" className="underline">Defensa penal</a><span className="block text-xs text-charcoal/80 mt-1">Cédula de Licenciatura en Derecho · 11796472</span></p>
              <p><a className="font-semibold hover:underline" href="/socios/alejandro-arriaga">Lic. Alejandro Arriaga Bastida</a> · <a href="/abogados-corporativos-zamora" className="underline">Empresas y socios</a><span className="block text-xs text-charcoal/80 mt-1">Cédula de Licenciatura en Derecho · 11122194</span></p>
            </div>
          </div>
        </div>
      </section>
      {showPhoto && <div role="dialog" aria-modal="true" aria-label="Fotografía de los socios fundadores" className="fixed inset-0 z-[100] flex items-center justify-center bg-obsidian/95 p-4 md:p-12" onClick={() => setShowPhoto(false)}>
        <div className="relative max-w-6xl w-full h-[80vh]" onClick={(event) => event.stopPropagation()}>
          <img src="/images/dsc/DSC_6061_opt.webp" width="800" height="600" alt="Socios fundadores de CVIL Abogados Corporativos" className="w-full h-full object-contain" />
          <button type="button" aria-label="Cerrar fotografía" onClick={() => setShowPhoto(false)} className="absolute top-4 right-4 p-3 bg-black/60 text-white rounded-full"><X className="w-5 h-5" /></button>
        </div>
      </div>}
    </>
  );
};
export default Hero;
