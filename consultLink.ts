import { getPageMeta } from './data/site.js';
import { translateTopic } from './localize';
const messages: Record<string, string> = {
  "citatorio": "Hola, recibí un citatorio de la Fiscalía. ¿Pueden revisarlo conmigo antes de que me presente?",
  "home": "Hola. Vi su página web y quiero consultar con un abogado en Zamora.",
  "fees": "Hola. Vi su página web. ¿Cuánto cuesta la primera consulta, qué incluye y cuándo podrían atenderme?",
  "abogados-corporativos-zamora": "Hola. Quiero consultar sobre mi empresa y los acuerdos entre socios. ¿Qué necesito para la primera cita y cuánto cuesta?",
  "abogados-mercantiles-zamora": "Hola. Quiero revisar cómo cobrar una deuda o resolver un incumplimiento de pago. ¿Qué necesito para la primera cita y cuánto cuesta?",
  "abogados-laborales-zamora": "Hola. Busco asesoría como empleador sobre un asunto laboral de mi empresa. ¿Qué necesito para la primera cita y cuánto cuesta?",
  "abogados-penalistas-zamora": "Hola. Necesito hablar con un abogado sobre un asunto penal. ¿Qué necesito para la primera cita y cuánto cuesta?",
  "derecho-corporativo-zamora": "Hola. Quiero que revisen un contrato y me expliquen qué obligaciones tendría. ¿Qué necesito para la primera cita y cuánto cuesta?",
  "marca": "Hola. Quiero consultar sobre los derechos de uso o el registro de una marca. ¿Qué necesito para la primera cita y cuánto cuesta?"
};

export function consultLink(topic: string) {
  return `https://wa.me/524432735543?text=${encodeURIComponent(messages[topic] ?? messages.home)}`;
}

export function pageContact(pathname: string) {
  const page = getPageMeta(pathname);
  const topic = page.sourcePath.slice(1);
  const en = page.lang === 'en';
  let text = messages[topic] ?? messages.home;
  if (page.type === 'article') {
    text = en ? 'Hello, I read your guide “' + page.h1 + '” and would like to discuss my case.'
      : 'Hola, leí su guía «' + page.h1 + '» y quisiera consultar mi caso.';
  } else if (page.type === 'blog') {
    text = en ? 'Hello, I found CVIL through your legal guides. When could I speak with a lawyer?'
      : 'Hola, encontré a CVIL en su blog. ¿Cuándo podría hablar con un abogado?';
  } else if (topic.startsWith('socios/')) {
    const name = topic.endsWith('mario-cervantes') ? 'Mario Cervantes' : 'Alejandro Arriaga';
    text = en ? 'Hello, I saw your website and would like to book a consultation with ' + name + '.'
      : 'Hola, vi su página y quisiera consultar con ' + name + '. ¿Qué horarios tienen disponibles?';
  } else if (en) {
    text = translateTopic(text);
  }
  return 'https://wa.me/524432735543?text=' + encodeURIComponent(text);
}
