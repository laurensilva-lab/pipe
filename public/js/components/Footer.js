// Pie de página compacto + botón flotante de WhatsApp. Estilos en css/footer.css.
import { SITE } from '../config.js';
import { waLink } from '../utils.js';

export const Footer = () => `
<footer class="footer">
  <div class="container footer-inner">
    <img src="/assets/logo-light.png" alt="${SITE.name}" class="footer-logo">
    <nav class="footer-links" aria-label="Pie de página">
      <a href="/#servicios">Servicios</a>
      <a href="/#trabajos">Trabajos</a>
      <a href="${SITE.instagram}" target="_blank" rel="noopener noreferrer">Instagram</a>
      <a href="${waLink()}" target="_blank" rel="noopener noreferrer">WhatsApp</a>
      <a href="/privacidad">Privacidad</a>
    </nav>
    <p class="copy">© ${new Date().getFullYear()} <a class="admin-link" href="/admin" rel="nofollow">${SITE.name}</a>. Todos los derechos reservados.</p>
    <p class="copy">Creado por ${SITE.credit.name} · <a href="${SITE.credit.portfolio}" target="_blank" rel="noopener noreferrer">Portafolio</a></p>
  </div>
</footer>
<a class="wa-float" href="${waLink('Hola! Quiero consultar por un evento')}" target="_blank" rel="noopener noreferrer" aria-label="Escribinos por WhatsApp">💬</a>`;

// El botón flotante de WhatsApp se esconde al llegar al pie de página:
// ahí ya hay un enlace a WhatsApp y el botón taparía el texto de abajo.
export function bindFooter() {
  const footer = document.querySelector('.footer');
  const button = document.querySelector('.wa-float');
  if (!footer || !button) return;

  // rootMargin: se esconde recién cuando el pie llega a la altura del botón
  const watcher = new IntersectionObserver(
    ([entry]) => button.classList.toggle('is-hidden', entry.isIntersecting),
    { rootMargin: '0px 0px -80px 0px' }
  );
  watcher.observe(footer);
}
