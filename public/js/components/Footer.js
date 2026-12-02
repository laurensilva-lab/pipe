// Pie de página en dos bloques + botón flotante de WhatsApp. Estilos en css/footer.css.
//
//   Escritorio:  [logo]                    [enlaces]  [Instagram] [WhatsApp]
//                © Pipe Deco Juegos ...                      Creado por ...
//   Celular:     [logo]                                [Instagram] [WhatsApp]
//                [enlaces]
//                © Pipe Deco Juegos ...
//                Creado por ...
import { SITE } from '../config.js';
import { waLink } from '../utils.js';

// Íconos en SVG (así no hace falta bajar ninguna imagen)
const ICON_INSTAGRAM = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r="1" fill="currentColor" stroke="none"/></svg>';
const ICON_WHATSAPP = '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.63.71.23 1.36.2 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35zM12.05 21.78h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.82 9.82 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88zM20.46 3.49A11.8 11.8 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.17-3.48-8.42z"/></svg>';

export const Footer = () => `
<footer class="footer folder">
  <div class="container">
    <div class="footer-top">
      <a href="/" class="footer-brand" aria-label="${SITE.name} - Inicio"><img src="/assets/logo-dark.png" alt="${SITE.name}" class="footer-logo"></a>

      <nav class="footer-links" aria-label="Pie de página">
        <a href="/#servicios">Servicios</a>
        <a href="/#trabajos">Trabajos</a>
        <a href="/#preguntas">Preguntas</a>
        <a href="/privacidad">Privacidad</a>
      </nav>

      <div class="footer-social">
        <a class="social-btn" href="${SITE.instagram}" target="_blank" rel="noopener noreferrer" aria-label="Instagram">${ICON_INSTAGRAM}</a>
        <a class="social-btn" href="${waLink()}" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp">${ICON_WHATSAPP}</a>
      </div>
    </div>

    <div class="footer-bottom">
      <p class="copy">© ${new Date().getFullYear()} <a class="admin-link" href="/admin" rel="nofollow">${SITE.name}</a>. Todos los derechos reservados.</p>
      <p class="copy">Creado por ${SITE.credit.name} · <a href="${SITE.credit.portfolio}" target="_blank" rel="noopener noreferrer">Portafolio</a></p>
    </div>
  </div>
</footer>
<a class="wa-float" href="${waLink('Hola! Quiero consultar por un evento')}" target="_blank" rel="noopener noreferrer" aria-label="Escribinos por WhatsApp">${ICON_WHATSAPP.replace('width="20" height="20"', 'width="30" height="30"')}</a>`;

// El botón flotante de WhatsApp se esconde en dos momentos:
//   - arriba de todo (en el banner ya está el botón "Pedir presupuesto" y el flotante lo taparía)
//   - al llegar al pie de página (ahí ya hay un enlace a WhatsApp y taparía el texto)
export function bindFooter() {
  const footer = document.querySelector('.footer');
  const button = document.querySelector('.wa-float');
  if (!footer || !button) return;

  const hasBanner = !!document.querySelector('.hero-slider');   // las páginas 404 y privacidad no tienen banner
  let atFooter = false;

  const update = () => {
    const atTop = hasBanner && scrollY < innerHeight * 0.6;
    button.classList.toggle('is-hidden', atTop || atFooter);
  };

  // rootMargin: se esconde recién cuando el pie llega a la altura del botón
  new IntersectionObserver(([entry]) => { atFooter = entry.isIntersecting; update(); }, { rootMargin: '0px 0px -80px 0px' })
    .observe(footer);
  addEventListener('scroll', update, { passive: true });
  update();
}
