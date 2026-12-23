# A2C International, Sale and Services

Web de concesionario de vehículos en Santo Domingo: inventario con filtros,
búsqueda por cuota mensual, comparador, calculadora de financiamiento, contacto
por WhatsApp y panel de administración.

Para cambiar textos, teléfono, horario o fotos: [`GUIA-RAPIDA.md`](GUIA-RAPIDA.md).

## Stack

- **Framework:** React 18, React Router 7, Vite 5
- **Backend:** Supabase (PostgreSQL, Storage y Auth)
- **Datos:** TanStack Query
- **Estilos:** CSS con tokens, fuente Archivo Variable servida desde el propio sitio
- **SEO:** react-helmet-async, JSON-LD (AutoDealer y Car), sitemap y robots generados en el build
- **Tests:** `node --test` (unitarios) y Playwright (e2e)
- **CI:** GitHub Actions (unitarios, build, Lighthouse y e2e)
- **Deploy:** Vercel

## Diseño

El carro pone el color. De cada foto se saca su tono dominante
([`src/lib/tone.js`](src/lib/tone.js)) y con él se tiñen la tarjeta, la ficha y,
en la portada, la página entera. De la foto solo salen el matiz y la saturación:
la claridad está fijada en [`src/index.css`](src/index.css), así que el texto
blanco se lee siempre, sea cual sea la foto que suba el cliente. Si la foto no
se puede leer, queda el grafito del logo.

El ámbar es el único acento: la acción principal, las cuotas y la franja de
"Vende tu carro". Una sola familia tipográfica en tres anchos (125 titulares,
112 nombres y cifras, 100 lectura) y cuatro grosores (400, 600, 700, 800).
Tokens y piezas base (botones, campos, estados) en
[`src/index.css`](src/index.css).

Los documentos de `docs/plans/` describen versiones anteriores del diseño.

## Desarrollo

```bash
npm install
npm run dev      # dev server at http://localhost:5173/
```

### Variables de entorno

Crear `.env.local` en la raíz:

```bash
VITE_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
VITE_SUPABASE_ANON_KEY=YOUR_ANON_KEY
```

**Modo demo:** si faltan las variables o Supabase no responde, la web pública
sirve automáticamente un inventario de demostración local
([`src/lib/demoData.js`](src/lib/demoData.js)) con una nota discreta — el sitio
nunca se ve vacío ni roto. El admin, en cambio, muestra un aviso de backend no
disponible. Toda lectura pública pasa por [`src/lib/api.js`](src/lib/api.js).

### Base de datos

En un proyecto Supabase nuevo:

1. Ejecutar [`supabase/schema.sql`](supabase/schema.sql) en el SQL Editor.
2. Opcional: ejecutar [`supabase/seed.sql`](supabase/seed.sql) para cargar los
   mismos vehículos del modo demo. Se genera con `npm run seed`.
3. Crear el bucket público `vehicle-images` en Storage.
4. **Desactivar el registro público** (Authentication, Sign In / Providers) y
   crear a mano el usuario del panel. Las políticas dejan escribir a cualquier
   usuario autenticado: con el registro abierto, cualquiera podría editar el
   inventario.

Tablas esperadas en Supabase:
- `vehicles` — id, brand, model, year, price_usd, mileage, status (disponible/reservado/vendido), featured, etc.
- `vehicle_images` — vehicle_id, image_url, is_primary, display_order
- `exchange_rates` — usd_to_dop, updated_at

Datos de contacto, horarios y marca centralizados en
[`src/lib/siteConfig.js`](src/lib/siteConfig.js).

## Build

```bash
npm run build    # produces dist/
npm run preview  # local production preview
```

## Testing

```bash
npm test                               # unitarios: cuotas, horario, filtros
npm run test:e2e                       # Playwright (necesita sus navegadores)
PW_CHANNEL=chrome npm run test:e2e     # Playwright con el Chrome instalado
```

Los e2e levantan sus propios servidores en los puertos 4183 (modo demo) y 4184
(Supabase simulado: panel y caída del backend). No contactan ningún servicio real.

## Deploy

En vivo: https://a2c-international.vercel.app

El repositorio está conectado con Vercel. Lo que llega a `main` se publica solo;
las demás ramas generan una vista previa en otra dirección. `npm run deploy`
publica a mano desde este equipo.

- **Base de datos:** definir `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` en
  Settings, Environment Variables, y volver a publicar. Sin ellas la web sirve
  el inventario de demostración.
- **Dominio propio:** añadirlo en Settings, Domains, y volver a publicar. Las
  canónicas, el sitemap y la imagen al compartir pasan solos a ese dominio.
- **Cabeceras:** `vercel.json` define la CSP (sin `unsafe-inline` en scripts),
  HSTS y la caché de los archivos.

La dirección anterior, https://gabbs27.github.io/A2C/, redirige a la nueva desde
la rama `gh-pages`.

## Accesibilidad

Referencia: WCAG 2.2 AA. Objetivos táctiles de 44px, foco visible, diálogos
nativos (`<dialog>`), `prefers-reduced-motion` y etiquetas en todos los campos.

## Estructura

```
src/
├─ components/   piezas compartidas y secciones de la portada
├─ pages/        una por ruta; admin/ es el panel
├─ hooks/        inventario, comparación, media queries
├─ lib/          datos y reglas sin interfaz: api, filtros, cuotas, horario,
│                formato de vehículos, SEO y siteConfig
├─ context/      sesión del panel
└─ index.css     tokens y piezas base
scripts/         generador de supabase/seed.sql
tests/           unit/ y e2e/
```

Rutas públicas: `/`, `/inventario`, `/vehiculo/:id`, `/comparar`, `/privacidad`
y `/terminos`. Panel: `/admin`.

## Licencia

Código propietario de A2C International. Fuente Archivo bajo SIL Open Font
License 1.1. Fotos de ejemplo de Unsplash.
