// Banner principal: fotos que cambian solas, con flechas, deslizado con el dedo
// y una tarjeta que lleva a las fotos de ese evento en la galería.
// Los estilos están en css/hero.css (la clase "folder" es del efecto de carpetas, ver js/folders.js). Las fotos se editan en config.js (HERO_IMAGES).

import { HERO_IMAGES } from '../config.js';
import { esc, waLink } from '../utils.js';

const SECONDS_PER_PHOTO = 5;   // cada cuántos segundos cambia la foto
const ARROW_ICON = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';

// ---------------------------------------------------------------------
// HTML del banner
// ---------------------------------------------------------------------
export const Hero = () => {
  const first = HERO_IMAGES[0];

  // Solo la primera foto se carga de entrada; las demás esperan (data-src) para que la página abra rápido.
  const slides = HERO_IMAGES.map((s, i) => `
    <div class="hslide${i ? '' : ' is-active'}" data-i="${i}"${i ? ' aria-hidden="true"' : ''}>
      <img ${i ? `data-src="${esc(s.src)}"` : `src="${esc(s.src)}" fetchpriority="high"`} alt="${esc(s.alt)}" decoding="async" draggable="false">
    </div>`).join('');

  return `
<section class="hero-slider folder" id="inicio" aria-roledescription="carrusel" aria-label="Eventos destacados">
  <div class="hs-media">
    <div class="hs-stage" data-stage>${slides}
    </div>

    <a class="hs-card" href="#trabajos" data-goto="${esc(first.work)}" aria-label="Ver las fotos de ${esc(first.caption)} en la galería">
      <img src="${esc(first.thumb)}" alt="" width="48" height="60" data-card-img>
      <span><strong data-card-title>${esc(first.caption)}</strong><small>Ver fotos del evento</small></span>
      <b>${ARROW_ICON}</b>
    </a>

    <div class="hs-arrows">
      <button class="hero-arrow prev" type="button" data-hero-prev aria-label="Foto anterior">‹</button>
      <button class="hero-arrow next" type="button" data-hero-next aria-label="Foto siguiente">›</button>
    </div>
  </div>

  <div class="hs-content">
    <div class="hs-copy">
      <p class="eyebrow">Cada detalle cuenta</p>
      <h1>Decoración con cariño para tus celebraciones</h1>
      <p class="lead">Bodas, cumpleaños y baby showers con ambientaciones únicas, y alquiler de juegos para que todos disfruten.</p>
      <div class="hero-actions">
        <a class="btn" href="${waLink('Hola! Quiero cotizar la decoración de un evento')}" target="_blank" rel="noopener">Pedir presupuesto</a>
        <a class="btn ghost" href="#trabajos">Ver trabajos</a>
      </div>
    </div>
  </div>
</section>`;
};

// ---------------------------------------------------------------------
// Comportamiento
// ---------------------------------------------------------------------
const prefersCalm = matchMedia('(prefers-reduced-motion: reduce)');

// onOpen(idDelTrabajo): lo que pasa al tocar la foto (main.js lleva a la galería)
export function bindHero({ onOpen }) {
  const hero = document.querySelector('.hero-slider');
  if (!hero) return;

  const stage = hero.querySelector('[data-stage]');
  const slides = [...hero.querySelectorAll('.hslide')];
  const card = hero.querySelector('.hs-card');
  const cardImg = hero.querySelector('[data-card-img]');
  const cardTitle = hero.querySelector('[data-card-title]');

  let current = 0;      // número de la foto que se está viendo
  let timer = null;     // temporizador del cambio automático

  // El cambio automático se detiene mientras haya alguno de estos motivos:
  const pauseReasons = {
    mouseOver: false,         // el mouse está encima
    focusInside: false,       // se está navegando con teclado dentro del banner
    tabHidden: document.hidden,   // la pestaña no está a la vista
    offscreen: false,         // el banner quedó fuera de la pantalla (scroll)
    dragging: false,          // se está deslizando con el dedo
  };
  const isPaused = () => Object.values(pauseReasons).some(Boolean);

  // ---------- cambiar de foto ----------
  // Carga la foto n si todavía estaba "en espera"
  const loadPhoto = (n) => {
    const img = slides[(n + slides.length) % slides.length].querySelector('img[data-src]');
    if (!img) return;
    img.src = img.dataset.src;
    img.removeAttribute('data-src');
  };

  const goTo = (n) => {
    n = (n + slides.length) % slides.length;   // después de la última vuelve a la primera
    if (n === current) return;
    current = n;

    loadPhoto(current);
    loadPhoto(current + 1);   // deja lista la que sigue

    slides.forEach((slide, k) => {
      slide.classList.toggle('is-active', k === current);
      slide.setAttribute('aria-hidden', String(k !== current));
    });

    // La tarjeta siempre habla de la foto que se ve
    const photo = HERO_IMAGES[current];
    card.dataset.goto = photo.work;
    card.setAttribute('aria-label', `Ver las fotos de ${photo.caption} en la galería`);
    cardImg.src = photo.thumb;
    cardTitle.textContent = photo.caption;
  };

  // ---------- cambio automático ----------
  const startTimer = () => {
    clearInterval(timer);
    if (prefersCalm.matches) return;   // quien pidió "reducir movimiento" no recibe cambios solos
    timer = setInterval(() => {
      if (!isPaused()) goTo(current + 1);
    }, SECONDS_PER_PHOTO * 1000);
  };

  // ---------- flechas ----------
  // Después de tocar una flecha se reinicia el reloj, para que no cambie justo después
  hero.querySelector('[data-hero-prev]').addEventListener('click', () => { goTo(current - 1); startTimer(); });
  hero.querySelector('[data-hero-next]').addEventListener('click', () => { goTo(current + 1); startTimer(); });

  // ---------- pausas ----------
  hero.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') pauseReasons.mouseOver = true; });
  hero.addEventListener('pointerleave', () => { pauseReasons.mouseOver = false; });
  // (solo cuenta el foco de teclado: tocar una flecha con el dedo o el mouse no debe frenar el banner para siempre)
  hero.addEventListener('focusin', (e) => { pauseReasons.focusInside = e.target.matches(':focus-visible'); });
  hero.addEventListener('focusout', () => { pauseReasons.focusInside = false; });
  document.addEventListener('visibilitychange', () => { pauseReasons.tabHidden = document.hidden; });
  new IntersectionObserver(([entry]) => { pauseReasons.offscreen = !entry.isIntersecting; }, { threshold: 0.2 }).observe(hero);

  // ---------- deslizar con el dedo (o arrastrar con el mouse) ----------
  let startX = 0;
  let startY = 0;
  let swiped = false;   // true si el gesto fue un deslizado: así no cuenta como "toque" en la foto

  stage.addEventListener('pointerdown', (e) => {
    startX = e.clientX;
    startY = e.clientY;
    swiped = false;
    pauseReasons.dragging = true;
  });

  stage.addEventListener('pointermove', (e) => {
    if (pauseReasons.dragging && Math.abs(e.clientX - startX) > 10) swiped = true;
  });

  stage.addEventListener('pointerup', (e) => {
    if (!pauseReasons.dragging) return;
    pauseReasons.dragging = false;

    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    const isHorizontalSwipe = Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy);
    if (isHorizontalSwipe) {
      goTo(current + (dx < 0 ? 1 : -1));   // deslizar a la izquierda = foto siguiente
      swiped = true;
      startTimer();
    }
  });

  stage.addEventListener('pointercancel', () => { pauseReasons.dragging = false; });

  // Tocar la foto (sin deslizar) lleva a las fotos de ese evento en la galería
  stage.addEventListener('click', () => {
    if (swiped) { swiped = false; return; }
    onOpen(HERO_IMAGES[current].work);
  });

  // ---------- arranque ----------
  startTimer();

  // Cuando la primera foto terminó de cargar, se precargan las siguientes
  const firstImg = slides[0].querySelector('img');
  const preloadNext = () => setTimeout(() => { loadPhoto(1); loadPhoto(2); }, 400);
  if (firstImg.complete) preloadNext();
  else firstImg.addEventListener('load', preloadNext, { once: true });
}
