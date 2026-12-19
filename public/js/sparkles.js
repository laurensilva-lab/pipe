// Decoración de fondo: estrellas a mano alzada, destellos y dibujos sueltos (sombrero, cámara,
// birrete, torta, bola de disco, bailarines, HAPPY BIRTHDAY y la pareja). Estilos en css/sparkles.css.
//
// Cada elemento se prueba en un lugar de la sección y solo se acepta si no toca texto, fotos,
// botones ni otro dibujo. Como se mide la pantalla real, se adapta a celular y escritorio, y se
// vuelve a acomodar cuando cambia el tamaño de la sección.

const HOSTS = '.folder:not(.hero-slider), .hs-content';

// Dibujos sueltos: archivo, ancho base en escritorio (px) y proporción alto / ancho del archivo
const DOODLES = [
  { src: '/assets/deco/hat.png',      w: 58,  ratio: 1.82 },
  { src: '/assets/deco/camera.png',   w: 92,  ratio: 0.75 },
  { src: '/assets/deco/cap.png',      w: 76,  ratio: 0.90 },
  { src: '/assets/deco/disco.png',    w: 44,  ratio: 1.39 },
  { src: '/assets/deco/dancers.png',  w: 120, ratio: 0.362 },
  { src: '/assets/deco/birthday.png', w: 86,  ratio: 0.519 },
];
const CAKE = { src: '/assets/deco/cake.png', w: 70, ratio: 1.02 };     // en celular siempre aparece
const COUPLE = { src: '/assets/deco/couple.png', w: 130, ratio: 1.37 }; // solo una vez, en la galería

const COLORS = [
  '#000000',   // negro, igual que la línea de las ilustraciones
];

// Elementos que nunca deben quedar tapados
const OBSTACLE_CLASSES = ['ico', 'stage', 'dots', 'hs-card', 'step-n', 'pill', 'btn',
                          'hero-arrow', 'slide-arrow', 'expand', 'thumb'];
const REPLACED = new Set(['IMG', 'SVG', 'BUTTON', 'INPUT', 'TEXTAREA', 'SELECT', 'VIDEO',
                          'CANVAS', 'SUMMARY', 'LABEL']);

// Espacio que se deja alrededor del contenido. Los textos que todavía no aparecieron están
// 30 px más abajo (ver pendingShift), así que se miden en su lugar final y el margen puede ser chico.
const GAP_X = 10;
const GAP_Y = 16;
const EDGE = 8;          // distancia mínima al borde de la sección
const FOG_EDGE = 88;     // escritorio: franja de arriba y abajo de cada carpeta donde se pisa con la vecina
const FOG_EDGE_SMALL = 24; // celular: el difuminado solo ocupa el borde, así que alcanza con una franja chica
const SPACING = 6;       // distancia mínima entre dibujos
const SIDE_STARS = 28;   // estrellas a los costados del carrusel de la galería (escritorio)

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

// Lo que todavía no apareció (.reveal sin .is-in) está desplazado hacia abajo; se devuelve cuánto
// para medirlo donde va a quedar. Si no está pendiente, devuelve 0.
function pendingShift(el) {
  const rev = el.closest('.reveal:not(.is-in)');
  if (!rev) return 0;
  const parts = getComputedStyle(rev).translate.split(' ');   // "0px 30px" -> ["0px", "30px"]
  return parseFloat(parts[1] || parts[0]) || 0;
}

// Cajas enteras: imágenes, botones, tarjetas. Texto: solo sus líneas.
function isBoxObstacle(el) {
  return REPLACED.has(el.tagName) || OBSTACLE_CLASSES.some((c) => el.classList.contains(c));
}

function isObstacle(el) {
  if (el.closest('.sparkles')) return false;
  if (isBoxObstacle(el)) return true;
  return [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim() !== '');
}

// state: lo que ya se usó en esta pasada (para que los dibujos no se repitan y la pareja salga una sola vez)
function layout(host, seed, state) {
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
  const stage = host.querySelector('.stage');          // carrusel de la galería
  const stageBox = stage ? stage.getBoundingClientRect() : null;

  // Lo que hay que esquivar, medido en coordenadas de la sección
  // Para textos se miden solo las líneas (no todo el bloque), así el espacio al lado de una línea corta sigue libre.
  const obstacles = [];
  const addBox = (r, shift) => {
    if (r.width === 0 || r.height === 0) return;
    obstacles.push({ x: r.left - box.left, y: r.top - box.top - shift, w: r.width, h: r.height });
  };
  for (const el of host.querySelectorAll('*')) {
    if (!isObstacle(el)) continue;
    const shift = pendingShift(el);
    if (isBoxObstacle(el)) {
      addBox(el.getBoundingClientRect(), shift);
      continue;
    }
    for (const n of el.childNodes) {
      if (n.nodeType !== Node.TEXT_NODE || !n.textContent.trim()) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      for (const r of range.getClientRects()) addBox(r, shift);
    }
  }

  // Las carpetas se pisan entre sí con un difuminado en el borde (ver folders.css): en esa franja
  // se ve lo que queda debajo, así que ahí no se pone nada.
  const edgeY = host.classList.contains('folder') ? (small ? FOG_EDGE_SMALL : FOG_EDGE) : EDGE;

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
  // zone: franja horizontal donde puede caer (los costados del carrusel); sin zona, toda la sección
  const place = (w, h, tries, zone) => {
    const x0 = zone ? zone.x0 : 0;
    const xMax = zone ? zone.x1 - w : W - w;
    if (xMax < x0) return null;
    for (let i = 0; i < tries; i++) {
      const x = x0 + random(0, Math.max(0, xMax - x0));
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

  // 1) Dibujos sueltos. Primero los que van fijos (la pareja en la galería, el pastel en celular),
  //    después los que menos se usaron en la página, para que no se repitan tanto.
  // En celular el pastel va primero (es chico y tiene que entrar siempre); la pareja después.
  const lead = [];
  if (small) lead.push(CAKE);
  if (stage && !state.couple) lead.push(COUPLE);
  const nDoodles = clamp(Math.round(area / 170000), 1, 6);
  const extra = shuffled(DOODLES.filter((d) => !lead.includes(d)))
    .sort((a, b) => (state.usage[a.src] || 0) - (state.usage[b.src] || 0))
    .slice(0, Math.max(0, nDoodles - lead.length))
    .sort((a, b) => b.w - a.w);
  for (const d of [...lead, ...extra]) {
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
    state.usage[d.src] = (state.usage[d.src] || 0) + 1;
    if (d.src === COUPLE.src) state.couple = true;
  }

  // 2) Estrellas y destellos (todos con brillo en celular, todos del mismo estilo)
  const addStar = (zone) => {
    const isFour = rnd() < 0.35;
    const size = random(14, 22) * k;
    const spot = place(size, size, 120, zone);
    if (!spot) return false;
    const el = document.createElement('i');
    el.className = isFour ? 'sparkle four' : 'sparkle';
    el.style.setProperty('--x', `${spot.x.toFixed(1)}px`);
    el.style.setProperty('--y', `${spot.y.toFixed(1)}px`);
    el.style.setProperty('--s', `${size.toFixed(1)}px`);
    el.style.setProperty('--c', pick(COLORS));
    el.style.setProperty('--o', random(0.7, 1).toFixed(2));
    el.style.setProperty('--d', `${random(3.5, 7).toFixed(1)}s`);
    el.style.setProperty('--delay', `-${random(0, 7).toFixed(1)}s`);   // negativo: ya arranca "a mitad" del ciclo
    layer.append(el);
    return true;
  };

  const nStars = small
    ? clamp(Math.round(area / 9000), 10, 40)     // en celular, bastantes más estrellas para que no quede vacío
    : clamp(Math.round(area / 32000), 6, 30);
  for (let i = 0; i < nStars; i++) addStar(null);

  // Costados del carrusel de la galería (escritorio): las franjas libres a cada lado del carrusel
  if (stage && !small) {
    const sx0 = stageBox.left - box.left;
    const sx1 = stageBox.right - box.left;
    const zones = [{ x0: EDGE, x1: sx0 - 12 }, { x0: sx1 + 12, x1: W - EDGE }]
      .filter((z) => z.x1 - z.x0 > 30);
    for (let i = 0; i < SIDE_STARS && zones.length; i++) {
      addStar(zones[Math.floor(rnd() * zones.length)]);
    }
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
  const state = { usage: {}, couple: false };
  document.querySelectorAll(HOSTS).forEach((host, i) => {
    layout(host, 7919 * (i + 1), state);
    sizeWatcher.observe(host);
  });
}

// Cuando cargan las fuentes y las imágenes el texto cambia de tamaño: se vuelve a medir.
document.fonts?.ready.then(bindSparkles);
window.addEventListener('load', bindSparkles);
