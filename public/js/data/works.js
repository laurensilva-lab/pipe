// =====================================================================
// TRABAJOS FIJOS (vienen con el código)
// Los que se suben desde /admin se suman a estos.
//
// Para agregar un trabajo nuevo:
//   1. Copiá las fotos a /public/assets/works/ (JPG, de 1050 x 1400 px aprox.).
//   2. Hacé una miniatura de 160 x 200 px (WebP) en /public/assets/works/thumbs/.
//   3. Sumá un bloque como los de abajo.
//
// category debe ser uno de los id de CATEGORIES (ver config.js):
//   'bodas' | 'cumpleanos' | 'baby-shower' | 'juegos'
//
// El orden de esta lista es el orden en que aparecen en la galería.
// =====================================================================
export const STATIC_WORKS = [
  {
    id: 's-stitch',
    category: 'cumpleanos',
    title: 'Lilo & Stitch',
    description: 'Arco de globos, cilindros y sorpresitas',
    thumb: '/assets/works/thumbs/stitch.webp',
    images: [
      '/assets/works/stitch-1.jpg',
      '/assets/works/stitch-2.jpg',
      '/assets/works/stitch-3.jpg',
      '/assets/works/stitch-4.jpg',
    ],
  },
  {
    id: 's-masha',
    category: 'cumpleanos',
    title: 'Masha y el Oso',
    description: 'Cajitas y souvenirs personalizados',
    thumb: '/assets/works/thumbs/masha.webp',
    images: [
      '/assets/works/masha-4.jpg',
      '/assets/works/masha-1.jpg',
      '/assets/works/masha-2.jpg',
      '/assets/works/masha-3.jpg',
    ],
  },
  {
    id: 's-reveal',
    category: 'baby-shower',
    title: 'Revelación de género',
    description: 'Cupcakes y árbol de huellitas',
    thumb: '/assets/works/thumbs/babyshower.webp',
    images: [
      '/assets/works/babyshower-3.jpg',
      '/assets/works/babyshower-1.jpg',
      '/assets/works/babyshower-2.jpg',
    ],
  },
  {
    id: 's-vaca',
    category: 'cumpleanos',
    title: 'Vaquita lechera',
    description: 'Guirnaldas, bolsitas y centro de mesa',
    thumb: '/assets/works/thumbs/vaca.webp',
    images: [
      '/assets/works/vaca-1.jpg',
      '/assets/works/vaca-2.jpg',
      '/assets/works/vaca-3.jpg',
      '/assets/works/vaca-4.jpg',
    ],
  },
  {
    id: 's-juegos',
    category: 'juegos',
    title: 'Juegos de madera',
    description: 'Pelotero con tobogán, rampa, túnel y barquito',
    thumb: '/assets/works/thumbs/juegos.webp',
    images: [
      '/assets/works/juegos-1.jpg',
      '/assets/works/juegos-2.jpg',
      '/assets/works/juegos-3.jpg',
      '/assets/works/juegos-4.jpg',
    ],
  },

  // ---------- Bodas ----------
  {
    id: 's-boda-ceremonia',
    category: 'bodas',
    title: 'Ceremonia junto al lago',
    description: 'Portal con telas y flores, y sillas con tul y rosas',
    thumb: '/assets/works/thumbs/boda-ceremonia.webp',
    images: [
      '/assets/works/boda-ceremonia-1.jpg',
      '/assets/works/boda-ceremonia-2.jpg',
      '/assets/works/boda-ceremonia-3.jpg',
    ],
  },
  {
    id: 's-boda-mesa',
    category: 'bodas',
    title: 'Mesa de recepción',
    description: 'Centros de mesa con flores secas, madera y velas',
    thumb: '/assets/works/thumbs/boda-mesa.webp',
    images: [
      '/assets/works/boda-mesa-1.jpg',
      '/assets/works/boda-mesa-2.jpg',
    ],
  },
];
