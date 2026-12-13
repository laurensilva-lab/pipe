// Destellos delicados en el fondo. Los estilos están en css/sparkles.css.
//
// Cada sección (carpeta) y la hoja de texto del banner reciben una capa con destellos.
// Se reparten de forma pareja: la sección se divide en casilleros y, en cada uno,
// puede aparecer un destello en un lugar al azar. Así nunca quedan amontonados.

const HOSTS = '.folder:not(.hero-slider), .hs-content';
const CELL_SMALL = 105;           // tamaño de cada casillero en pantallas angostas, en px (más chico = más destellos)
const CELL_WIDE = 150;            // y en pantallas anchas, para que no sean demasiados
const CHANCE = 0.7;               // probabilidad de que un casillero tenga destello
const DOT_SHARE = 0.35;           // qué parte de los destellos son puntitos en vez de estrellas
const COLORS = [
  '#CFA24E',   // dorado
  '#E0B070',   // champagne
  '#DB9877',   // rosado terracota
  '#94B58C',   // verde salvia
];

const random = (min, max) => min + Math.random() * (max - min);
const pick = (list) => list[Math.floor(Math.random() * list.length)];

// Los destellos de una sección que no está a la vista se pausan (así no gastan batería)
const visibility = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    entry.target.querySelector(':scope > .sparkles')?.classList.toggle('is-paused', !entry.isIntersecting);
  }
}, { rootMargin: '100px 0px' });

function createSparkle(x, y) {
  const el = document.createElement('i');
  const isDot = Math.random() < DOT_SHARE;
  el.className = isDot ? 'sparkle dot' : 'sparkle';

  el.style.setProperty('--x', `${x.toFixed(1)}%`);
  el.style.setProperty('--y', `${y.toFixed(1)}%`);
  el.style.setProperty('--s', `${(isDot ? random(3, 5) : random(10, 19)).toFixed(1)}px`);
  el.style.setProperty('--c', pick(COLORS));
  el.style.setProperty('--o', random(0.7, 1).toFixed(2));
  el.style.setProperty('--d', `${random(3.5, 7).toFixed(1)}s`);
  el.style.setProperty('--delay', `-${random(0, 7).toFixed(1)}s`);   // negativo: ya arranca "a mitad" del ciclo
  return el;
}

function addLayer(host) {
  const { width, height } = host.getBoundingClientRect();
  if (width < 80 || height < 80) return;

  const cell = width > 900 ? CELL_WIDE : CELL_SMALL;
  const cols = Math.max(1, Math.round(width / cell));
  const rows = Math.max(1, Math.round(height / cell));

  const layer = document.createElement('span');
  layer.className = 'sparkles';
  layer.setAttribute('aria-hidden', 'true');

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      if (Math.random() > CHANCE) continue;
      // posición al azar DENTRO del casillero (en % del ancho y alto de la sección)
      const x = ((col + random(0.1, 0.9)) / cols) * 100;
      const y = ((row + random(0.1, 0.9)) / rows) * 100;
      layer.append(createSparkle(x, y));
    }
  }
  if (!layer.children.length) layer.append(createSparkle(random(15, 85), random(15, 85)));

  host.prepend(layer);
  visibility.observe(host);
}

// Se puede llamar varias veces: solo agrega la capa a las secciones que todavía no la tienen
// (la galería se vuelve a dibujar al cambiar el filtro y necesita una capa nueva).
export function bindSparkles() {
  for (const host of document.querySelectorAll(HOSTS)) {
    if (!host.querySelector(':scope > .sparkles')) addLayer(host);
  }
}
