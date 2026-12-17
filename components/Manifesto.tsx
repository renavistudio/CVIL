import { consultLink } from '../consultLink';
import React from 'react';
import { ShieldCheck } from 'lucide-react';

const Manifesto: React.FC = () => {
  return (
    <section id="manifesto" className="scroll-mt-20 py-8 lg:py-12 bg-obsidian text-white relative overflow-hidden flex items-center justify-center min-h-[600px]">

      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <img loading="lazy" decoding="async" width="800" height="600"
          src="/images/office/IMG_0585.webp"
          alt="Oficinas de CVIL en La Luneta, Zamora"
          className="w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-obsidian via-obsidian/90 to-obsidian"></div>
      </div>

      <div className="max-w-[1440px] mx-auto w-full px-6 lg:px-12 text-center relative z-10">

        <div className="flex justify-center mb-8">
          <div className="p-4 rounded-full bg-white/5 backdrop-blur-sm border border-white/10">
            <ShieldCheck className="w-10 h-10 text-white stroke-[1px]" />
          </div>
        </div>

        <p className="text-stone text-xs font-bold tracking-[0.3em] uppercase mb-8">
          La relación con el despacho
        </p>

        <h2 className="text-4xl md:text-6xl font-serif leading-tight mb-12 tracking-tight">
          Antes de avanzar, necesitas saber<br />
          <span className="text-gray-500 italic font-light">qué se va a hacer y cuánto cuesta.</span>
        </h2>

        <div className="flex flex-col md:flex-row justify-center gap-12 text-left max-w-4xl mx-auto mt-16">
          <div className="flex-1 p-6 border-l border-white/10 bg-white/[0.02] backdrop-blur-sm hover:bg-white/[0.05] transition-colors">
            <h3 className="text-lg font-bold mb-4 text-white">Seguimiento de tu asunto</h3>
            <p className="text-gray-200 text-base leading-relaxed">
              Te explicamos las actuaciones realizadas, los pendientes y los siguientes pasos en un lenguaje que puedas entender.
            </p>
          </div>
          <div className="flex-1 p-6 border-l border-white/10 bg-white/[0.02] backdrop-blur-sm hover:bg-white/[0.05] transition-colors">
            <h3 className="text-lg font-bold mb-4 text-white">Costo de la primera consulta</h3>
            <p className="text-gray-200 text-base leading-relaxed">
              Al escribirnos, menciona el tema de tu consulta. Si también necesitas que un abogado te represente, pregunta qué se cobra por separado.</p>
            <a href={consultLink('fees')} target="_blank" rel="noopener noreferrer" className="inline-block py-3 mt-2 text-sm text-white font-semibold underline underline-offset-4">Preguntar por el costo y la disponibilidad</a>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Manifesto;
