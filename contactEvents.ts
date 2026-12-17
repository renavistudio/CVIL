type ContactAction = 'click_tel' | 'click_whatsapp' | 'click_directions';

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

function contactSource() {
  const params = new URLSearchParams(window.location.search);
  if (params.get('utm_campaign') === 'perfil_zamora') return 'google_profile';
  const source = params.get('utm_source')?.toLowerCase();
  return source && ['instagram', 'facebook', 'linkedin', 'lawzana'].includes(source) ? source : 'other';
}

export function recordContact(action: ContactAction, placement: string) {
  const queue = window.dataLayer ??= [];
  queue.push({
    event: action,
    placement,
    language: document.documentElement.lang,
    page: window.location.pathname,
    source: contactSource(),
  });
}

export function trackContactLink(event: MouseEvent) {
  const link = event.target instanceof Element ? event.target.closest('a') : null;
  if (!link) return;
  const section = link.closest('section[id], header, footer, nav, main');
  const placement = section?.id || section?.localName || 'floating';
  if (link.protocol === 'tel:') recordContact('click_tel', placement);
  if (link.hostname === 'wa.me') recordContact('click_whatsapp', placement);
  if (['maps.google.com', 'waze.com'].includes(link.hostname)) recordContact('click_directions', placement);
}
