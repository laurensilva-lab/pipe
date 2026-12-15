// Cabecera: logo + menú. Se usa en todas las páginas del sitio.
// Los estilos están en css/header.css.

export const Header = () => `
<header class="header" id="header">
  <div class="container">
    <a href="/" class="logo"><img src="/assets/logo-dark.png" alt="Pipe Deco Juegos - Inicio"></a>
    <button class="menu-btn" type="button" aria-label="Abrir menú" aria-expanded="false" aria-controls="menu">
      <span class="menu-icon" aria-hidden="true"></span>
    </button>
    <nav class="nav" id="menu" aria-label="Principal">
      <a href="/#servicios">Servicios</a>
      <a href="/#trabajos">Trabajos</a>
      <a href="/#preguntas">Preguntas</a>
      <a href="/#contacto" class="btn">Cotizar</a>
    </nav>
  </div>
</header>`;

// El logo se esconde al bajar la página y vuelve al subir arriba de todo.
export function bindHeaderScroll() {
  const header = document.querySelector('#header');
  const update = () => header.classList.toggle('is-scrolled', window.scrollY > 80);
  window.addEventListener('scroll', update, { passive: true });
  update();
}

// Menú del celular: el botón ☰ lo abre y lo cierra.
// Además se cierra solo al tocar un enlace, al tocar afuera o con la tecla Escape.
export function bindMenu() {
  const header = document.querySelector('#header');
  const button = header.querySelector('.menu-btn');

  const setOpen = (open) => {
    header.classList.toggle('open', open);
    button.setAttribute('aria-expanded', String(open));
    button.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  };

  document.addEventListener('click', (e) => {
    if (e.target.closest('.menu-btn')) {
      setOpen(!header.classList.contains('open'));
    } else if (!e.target.closest('.nav') || e.target.closest('.nav a')) {
      setOpen(false);
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setOpen(false);
  });
}
