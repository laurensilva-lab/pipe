# Pipe Deco Juegos – sitio web

JavaScript puro (módulos ES) + API en Vercel para el panel `/admin`.

## Estructura
```
public/                      → el sitio completo
├─ index.html, 404.html, privacidad.html, admin.html
├─ css/
│  ├─ styles.css             → solo junta los demás archivos (no tiene estilos propios)
│  ├─ base.css               → colores, tipografía, botones, accesibilidad
│  ├─ header.css             → logo y menú (escritorio y celular)
│  ├─ hero.css               → banner principal
│  ├─ services.css           → sección de servicios
│  ├─ gallery.css            → galería de trabajos y fotos en pantalla completa
│  ├─ sections.css           → cómo trabajamos, preguntas frecuentes, contacto
│  ├─ folders.css            → efecto de carpetas apiladas al hacer scroll
│  ├─ footer.css             → pie de página y botón de WhatsApp
│  ├─ sparkles.css           → destellos delicados del fondo
│  ├─ admin.css              → panel /admin
│  └─ pages.css              → páginas 404 y privacidad
├─ js/
│  ├─ config.js              → teléfono, Instagram, categorías, fotos del banner, preguntas frecuentes
│  ├─ data/works.js          → trabajos fijos de la galería (acá se agregan fotos nuevas)
│  ├─ components/            → un archivo por sección (Header, Hero, Gallery, Footer...)
│  ├─ folders.js             → efecto de carpetas al hacer scroll (se apilan y aparecen los contenidos)
│  ├─ sparkles.js            → crea los destellos del fondo
│  ├─ main.js                → arma la página de inicio
│  └─ page.js, admin.js, api.js, utils.js
└─ assets/                   → imágenes (hero/, icons/, works/ y works/thumbs/)
api/works.js                 → API del panel
vercel.json                  → cabeceras de seguridad
```

## Efecto de carpetas (scroll)
Cada sección tiene la clase `folder`. Al bajar, cada hoja se desliza por encima de la anterior, que se achica y se oscurece apenas (`js/folders.js` + `css/folders.css`). Para que una sección nueva participe, solo hay que ponerle la clase `folder`. Si la persona tiene activado "reducir movimiento" en su celular, el efecto se apaga solo y las hojas quedan quietas.

## Destellos del fondo
Pequeñas estrellas y puntitos que titilan detrás del contenido (`js/sparkles.js` + `css/sparkles.css`; las estrellas están en `assets/deco/`. Los dibujos sueltos del fondo se colocan solos sin tapar textos: la lista está en `DOODLES` de `js/sparkles.js`). Para ajustarlos, al principio de `js/sparkles.js`: `CELL_SMALL` / `CELL_WIDE` (más chico = más destellos), `CHANCE` y `COLORS`. Se pausan solos en las secciones que no están a la vista, y quedan quietos si la persona activó "reducir movimiento". Como el sitio no permite imágenes incrustadas en el código (ver `vercel.json`), el molde tiene que ser un archivo de `assets/`.

## Colores
Todos los colores están en `public/css/base.css` (todo el sitio usa el mismo marfil `#FEFAEF`). Cambiando ahí un valor, cambia en todo el sitio.

## Cómo agregar fotos a la galería
1. Copiá las fotos a `public/assets/works/` (JPG de 1050 x 1400 px aprox., livianas: 150–350 KB).
2. Hacé una miniatura de 160 x 200 px (WebP) en `public/assets/works/thumbs/`.
3. Sumá el trabajo en `public/js/data/works.js` copiando uno de los bloques que ya están. La `category` define en qué filtro aparece (`bodas`, `cumpleanos`, `baby-shower`, `juegos`).

También se pueden subir desde `/admin` sin tocar código.

## Publicar en Vercel
1. Subí la carpeta a GitHub e importala en Vercel (el `vercel.json` ya indica `public` como carpeta de salida).
2. **Storage → Create → Blob** (conecta `BLOB_READ_WRITE_TOKEN` solo).
3. **Settings → Environment Variables**: `ADMIN_PASSWORD` (clave larga, 14+ caracteres) y opcional `SESSION_SECRET` (texto aleatorio largo).
4. Redeploy y entrá a `/admin`.

## Antes de salir al aire
El dominio configurado es `pipe-rho-self.vercel.app`. Si más adelante usás un dominio propio, reemplazalo en: `public/index.html`, `public/privacidad.html`, `public/robots.txt` y `public/sitemap.xml`.

## Seguridad incluida
- CSP estricta, HSTS, anti-clickjacking, nosniff, Referrer/Permissions-Policy (`vercel.json`).
- Sesión con cookie HttpOnly + Secure + SameSite=Strict (la clave no se guarda en el navegador), vence a las 2 horas.
- Comparación de clave en tiempo constante, límite de 5 intentos por 15 min, chequeo de origen.
- Subidas validadas (solo JPG real, máx. 4 MB, 12 fotos), categorías y URLs validadas, textos saneados.
- Recomendado: activar 2FA en GitHub y Vercel, y una regla de Rate Limit en Vercel Firewall para `/api/*`.

## Probar en tu PC (sin subir nada)
1. Instalá [Node.js 22](https://nodejs.org) (una sola vez).
2. Abrí una terminal dentro de la carpeta del proyecto. (`npm install` solo hace falta para el paso 4; para `npm run dev` no.)
3. `npm run dev` y abrí **http://localhost:3000**.
   - Al guardar un archivo, la página se recarga sola.
   - Aplica la misma política de seguridad (CSP) que Vercel, así ves ya si algo quedaría bloqueado (por ejemplo, estilos escritos dentro de las etiquetas HTML).
   - La API del panel no corre acá: se ven los trabajos fijos y `/admin` no puede subir fotos.
   - Si el puerto 3000 está ocupado: `PORT=3001 npm run dev` (en Windows: `set PORT=3001 && npm run dev`).
4. Para probar también el panel y la API: `npm run dev:vercel` (pide iniciar sesión en Vercel y vincular el proyecto). **Ojo:** usa tu almacenamiento real, lo que subas ahí queda publicado en el sitio.

Para trabajar sin tocar lo publicado: `git checkout -b mis-cambios`, editá, probá con `npm run dev` y recién cuando quieras publicarlo hacé `git push`.
