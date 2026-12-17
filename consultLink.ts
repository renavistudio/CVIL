const messages: Record<string, string> = {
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
