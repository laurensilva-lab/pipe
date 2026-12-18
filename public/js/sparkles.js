// Decoración de fondo: estrellas a mano alzada, destellos, puntitos y dibujos sueltos
// (sombrero, cámara, birrete, torta, bola de disco, notas). Los estilos están en css/sparkles.css.
//
// Cada elemento se prueba en un lugar al azar de la sección y solo se acepta si no toca texto,
// fotos, botones ni otro dibujo. Así nunca tapa letras. Como se mide la pantalla real, se adapta
// a celular y escritorio, y se vuelve a acomodar al cambiar el ancho de la ventana.

const HOSTS = '.folder:not(.hero-slider), .hs-content';

// Dibujos sueltos: archivo, ancho base en escritorio (px) y proporción alto / ancho del archivo
const DOODLES = [
  { src: '/assets/deco/hat.png',    w: 58,  ratio: 1.82 },
  { src: '/assets/deco/camera.png', w: 92,  ratio: 0.75 },
  { src: '/assets/deco/cap.png',    w: 76,  ratio: 0.90 },
  { src: '/assets/deco/cake.png',   w: 70,  ratio: 1.02 },
  { src: '/assets/deco/disco.png',  w: 44,  ratio: 1.39 },
  { src: '/assets/deco/couple.png', w: 130, ratio: 1.37 },
  { src: '/assets/deco/notes.png',  w: 30,  ratio: 0.95 },
  { src: '/assets/deco/burst.png',  w: 34,  ratio: 1.08 },
];

const COLORS = [
  '#000000',   // negro, igual que la línea de las ilustraciones
];

// Elementos que nunca deben quedar tapados
const OBSTACLE_CLASSES = ['ico', 'stage', 'dots', 'hs-card', 'step-n', 'pill', 'btn',
                          'hero-arrow', 'slide-arrow', 'expand', 'thumb'];
const REPLACED = new Set(['IMG', 'SVG', 'BUTTON', 'INPUT', 'TEXTAREA', 'SELECT', 'VIDEO',
                          'CANVAS', 'SUMMARY', 'LABEL']);

// Espacio que se deja alrededor del contenido. En vertical es más grande porque el texto
// de cada sección sube 30 px al aparecer (ver folders.css, .reveal).
const GAP_X = 14;
const GAP_Y = 34;
const EDGE = 8;          // distancia mínima al borde de la sección
const FOG_EDGE = 88;   // franja de arriba y abajo de cada carpeta donde se pisa con la vecina (--edge-fog: 72 px)
const SPACING = 6;       // distancia mínima entre dibujos

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

// Generador de números con semilla (mulberry32): cada sección tiene la suya, así al volver a
// acomodar los dibujos aparecen en el mismo lugar, salvo que el espacio haya cambiado.
function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Los destellos de una sección que no está a la vista se pausan (así no gastan batería)
const visibility = new IntersectionObserver((entries) => {
  for (const entry of entries) {
    entry.target.querySelector(':scope > .sparkles')?.classList.toggle('is-paused', !entry.isIntersecting);
  }
}, { rootMargin: '100px 0px' });

function isObstacle(el) {
  if (el.closest('.sparkles')) return false;
  if (REPLACED.has(el.tagName)) return true;
  if (OBSTACLE_CLASSES.some((c) => el.classList.contains(c))) return true;
  return [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim() !== '');
}

function layout(host, seed) {
  host.querySelector(':scope > .sparkles')?.remove();
  const rnd = seeded(seed);
  const random = (min, max) => min + rnd() * (max - min);
  const pick = (list) => list[Math.floor(rnd() * list.length)];
  const shuffled = (list) => [...list].sort(() => rnd() - 0.5);

  const box = host.getBoundingClientRect();
  const W = box.width;
  const H = box.height;
  if (W < 80 || H < 80) return;

  const small = W < 600;
  const k = small ? 0.72 : 1;              // en celular todo se achica un poco
  const area = W * H;

  // Lo que hay que esquivar, medido en coordenadas de la sección
  const obstacles = [];
  for (const el of host.querySelectorAll('*')) {
    if (!isObstacle(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    obstacles.push({ x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height });
  }

  // Las carpetas se pisan entre sí con un difuminado en el borde (ver folders.css): en esa franja
  // se ve lo que queda debajo, así que ahí no se pone nada.
  const edgeY = host.classList.contains('folder') ? FOG_EDGE : EDGE;

  const placed = [];
  const fits = (x, y, w, h) => {
    if (x < EDGE || y < edgeY || x + w > W - EDGE || y + h > H - edgeY) return false;
    for (const o of obstacles) {
      if (x < o.x + o.w + GAP_X && x + w > o.x - GAP_X &&
          y < o.y + o.h + GAP_Y && y + h > o.y - GAP_Y) return false;
    }
    for (const p of placed) {
      if (x < p.x + p.w + SPACING && x + w > p.x - SPACING &&
          y < p.y + p.h + SPACING && y + h > p.y - SPACING) return false;
    }
    return true;
  };
  const place = (w, h, tries) => {
    for (let i = 0; i < tries; i++) {
      const x = random(0, Math.max(0, W - w));
      const y = random(0, Math.max(0, H - h));
      if (fits(x, y, w, h)) {
        const p = { x, y, w, h };
        placed.push(p);
        return p;
      }
    }
    return null;
  };

  const layer = document.createElement('span');
  layer.className = 'sparkles';
  layer.setAttribute('aria-hidden', 'true');

  // 1) Dibujos sueltos, primero los grandes para que tengan lugar
  // En celular el pastel de cumple va siempre; los demás dibujos se reparten el resto
  const nDoodles = clamp(Math.round(area / 170000), 1, 6);
  const cake = DOODLES.find((d) => d.src.includes('cake'));
  const forced = small ? [cake] : [];
  // En escritorio no va el dibujo de la pareja (sigue en celular)
  const pool = small ? DOODLES : DOODLES.filter((d) => !d.src.includes('couple'));
  const others = shuffled(pool.filter((d) => !forced.includes(d)));
  const rest = others.slice(0, Math.max(0, nDoodles - forced.length)).sort((a, b) => b.w - a.w);
  const doodles = [...forced, ...rest];          // el pastel se coloca primero, así tiene lugar
  for (const d of doodles) {
    const w = d.w * k * random(0.9, 1.1);
    const h = w * d.ratio;
    const spot = place(w, h, small ? 400 : 160);
    if (!spot) continue;
    const img = document.createElement('img');
    img.className = 'doodle';
    img.src = d.src;
    img.alt = '';
    img.style.left = `${spot.x.toFixed(1)}px`;
    img.style.top = `${spot.y.toFixed(1)}px`;
    img.style.width = `${w.toFixed(1)}px`;
    img.style.transform = `rotate(${random(-9, 9).toFixed(1)}deg)`;
    layer.append(img);
  }

  // 2) Estrellas, destellos y puntitos
  const nStars = small
    ? clamp(Math.round(area / 9000), 10, 40)     // en celular, bastantes más estrellas para que no quede vacío
    : clamp(Math.round(area / 32000), 6, 30);     // en escritorio, más estrellas en el centro
  for (let i = 0; i < nStars; i++) {
    const roll = rnd();
    const isDot = roll < 0.12;
    const isFour = !isDot && roll < 0.42;
    const size = isDot ? random(3, 5) : random(14, 22) * k;
    const spot = place(size, size, 120);
    if (!spot) continue;
    const el = document.createElement('i');
    el.className = isDot ? 'sparkle dot' : isFour ? 'sparkle four' : 'sparkle';
    el.style.setProperty('--x', `${spot.x.toFixed(1)}px`);
    el.style.setProperty('--y', `${spot.y.toFixed(1)}px`);
    el.style.setProperty('--s', `${size.toFixed(1)}px`);
    el.style.setProperty('--c', pick(COLORS));
    el.style.setProperty('--o', random(0.7, 1).toFixed(2));
    el.style.setProperty('--d', `${random(3.5, 7).toFixed(1)}s`);
    el.style.setProperty('--delay', `-${random(0, 7).toFixed(1)}s`);   // negativo: ya arranca "a mitad" del ciclo
    layer.append(el);
  }

  if (!layer.children.length) return;
  host.prepend(layer);
  visibility.observe(host);
}

// Se vuelve a acomodar cuando cambia el tamaño de una sección: al cambiar el ancho, al cargar
// la galería o al calcular la altura del pie (la sección de contacto depende de ella).
// Como los dibujos se colocan de forma reproducible, si el espacio no cambió quedan donde estaban.
const sizeWatcher = new ResizeObserver(() => scheduleBind());
let frame = 0;
function scheduleBind() {
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(bindSparkles);
}

// Se puede llamar varias veces (la galería la llama al cambiar el filtro).
export function bindSparkles() {
  document.querySelectorAll(HOSTS).forEach((host, i) => {
    layout(host, 7919 * (i + 1));
    sizeWatcher.observe(host);
  });
}

// Cuando cargan las fuentes y las imágenes el texto cambia de tamaño: se vuelve a medir.
document.fonts?.ready.then(bindSparkles);
window.addEventListener('load', bindSparkles);
