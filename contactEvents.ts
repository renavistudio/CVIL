type ContactAction = 'click_tel' | 'click_whatsapp' | 'click_directions';

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

export function recordContact(action: ContactAction, placement: string) {
  const queue = window.dataLayer ??= [];
  queue.push({
    event: action,
    placement,
    language: document.documentElement.lang,
    page: window.location.pathname,
    source: new URLSearchParams(window.location.search).get('utm_campaign') === 'perfil_zamora' ? 'google_profile' : 'other',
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
