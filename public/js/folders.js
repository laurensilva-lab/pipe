// Efecto de "carpetas" al hacer scroll. Los estilos están en css/folders.css.
//
// Cada sección con la clase "folder" se pega arriba al llegar y la siguiente se desliza
// por encima. Este archivo hace tres cosas:
//   1. Calcula dónde se pega cada carpeta (las altas se pegan por abajo, para poder leerlas enteras).
//   2. Mide cuánto la tapó la siguiente (--p, de 0 a 1) y se lo avisa al CSS, que la achica y la desvanece.
//   3. Hace aparecer los títulos, tarjetas, etc. de a uno, cuando entran en pantalla.

// Qué elementos aparecen "de a uno" al entrar en pantalla
const REVEAL_SELECTORS = [
  '.cats .eyebrow', '.cats h2', '.cat-card',
  '.gallery .eyebrow', '.gallery h2', '.gallery .pills', '.gallery .showcase', '.gallery .empty',
  '#proceso .eyebrow', '#proceso h2', '.steps li',
  '.faq .eyebrow', '.faq h2', '.faq details',
  '.contact .eyebrow', '.contact h2', '.contact .lead', '.contact .hero-actions',
].join(',');

let refresh = () => {};

// La galería se vuelve a dibujar cuando cambia el filtro: main.js llama a esto después
export const refreshFolders = () => refresh();

export function bindFolders() {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (calm || !CSS.supports('position', 'sticky')) return;   // sin movimiento: las hojas quedan quietas

  document.documentElement.classList.add('has-stack');

  let folders = [];
  let viewportH = innerHeight;
  let frame = 0;

  // ---------- 1. Dónde se pega cada carpeta ----------
  const sizeWatcher = new ResizeObserver(() => measure());
  const watched = new WeakSet();

  function measure() {
    viewportH = innerHeight;
    folders = [...document.querySelectorAll('.folder')];

    // El contacto se estira para que, junto con el pie, llene la pantalla (ver css/sections.css).
    // Esto va primero, porque cambia el alto del contacto y las medidas de abajo dependen de él.
    const footer = document.querySelector('.footer');
    if (footer) document.documentElement.style.setProperty('--footer-h', `${footer.offsetHeight}px`);

    for (const folder of folders) {
      const height = folder.offsetHeight;
      const isTall = height > viewportH;
      // Carpeta baja: se pega arriba (top 0). Carpeta alta: se pega cuando se ve su final,
      // así se la puede leer entera antes de que la tape la siguiente.
      folder.style.setProperty('--stick', `${isTall ? viewportH - height : 0}px`);
      folder.style.setProperty('--origin', isTall ? '50% 100%' : '50% 0%');

      if (!watched.has(folder)) {   // si cambia de alto (preguntas que se abren, galería nueva...), se recalcula
        watched.add(folder);
        sizeWatcher.observe(folder);
      }
    }
    paint();
  }

  // ---------- 2. Cuánto tapó la siguiente a cada carpeta ----------
  function paint() {
    frame = 0;

    // Primero se lee todo y después se escribe todo (así el navegador no recalcula de más)
    const tops = folders.map((folder) => folder.getBoundingClientRect().top);

    const coveredBy = folders.map((folder, i) => {
      const next = folders[i + 1];
      if (!next) return 0;
      // La carpeta se pega cuando entra en pantalla "span" píxeles de su siguiente;
      // desde ahí hasta que la siguiente llega arriba, va de 0 a 1.
      const span = Math.min(folder.offsetHeight, viewportH);
      return Math.min(1, Math.max(0, (span - tops[i + 1]) / span));
    });

    folders.forEach((folder, i) => {
      const value = coveredBy[i].toFixed(3);
      if (folder.dataset.p !== value) {
        folder.dataset.p = value;
        folder.style.setProperty('--p', value);
      }

      // El difuminado del borde de arriba aparece apenas la carpeta anterior empieza a quedar tapada
      // (así no se ve nunca en reposo, cuando una sección termina y empieza la otra).
      // El pie de página (última carpeta) no lo lleva: queda sobre el contacto y taparía sus botones.
      const isFirst = i === 0;
      const isLast = i === folders.length - 1;
      const fog = isFirst || isLast ? '0.000' : Math.min(1, coveredBy[i - 1] * 5).toFixed(3);
      if (folder.dataset.fog !== String(fog)) {
        folder.dataset.fog = fog;
        folder.style.setProperty('--fog', fog);
      }
    });
  }

  const schedulePaint = () => { if (!frame) frame = requestAnimationFrame(paint); };

  // ---------- 3. Contenidos que aparecen al llegar ----------
  const revealer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      const el = entry.target;
      revealer.unobserve(el);
      el.classList.add('is-in');
      // Cuando terminó de aparecer se limpian las clases, así no molestan a los efectos al pasar el mouse
      const wait = 1100 + Number(el.style.getPropertyValue('--i') || 0) * 90;
      setTimeout(() => { el.classList.remove('reveal', 'is-in'); el.style.removeProperty('--i'); }, wait);
    }
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

  function prepareReveal() {
    const orderInFolder = new Map();

    for (const el of document.querySelectorAll(REVEAL_SELECTORS)) {
      if (el.dataset.rv) continue;             // ya preparado antes
      el.dataset.rv = '1';

      const box = el.getBoundingClientRect();
      if (box.top < innerHeight && box.bottom > 0) continue;   // ya está a la vista: no se anima

      const folder = el.closest('.folder');
      const order = orderInFolder.get(folder) || 0;
      orderInFolder.set(folder, order + 1);

      el.style.setProperty('--i', Math.min(order, 6));
      el.classList.add('reveal');
      revealer.observe(el);
    }
  }

  refresh = () => { measure(); prepareReveal(); };

  addEventListener('scroll', schedulePaint, { passive: true });
  addEventListener('resize', measure);
  addEventListener('load', measure);   // cuando terminan de cargar las imágenes cambian los altos
  refresh();
}
