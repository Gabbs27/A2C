# Guía rápida de A2C International

Dónde se cambia cada cosa del sitio.

## Desde el panel (`/admin`)

Vehículos, fotos, precios, estado (disponible, reservado, vendido), cuáles salen
en la portada y la tasa del dólar. Necesita la base de datos conectada
(ver [README](README.md#base-de-datos)).

## En un solo archivo

[`src/lib/siteConfig.js`](src/lib/siteConfig.js) alimenta todo el sitio,
incluido lo que lee Google:

| Dato | Constante |
|---|---|
| Teléfono y WhatsApp | `PHONE_E164`, `PHONE_DISPLAY`, `WHATSAPP_NUMBER` |
| Correo y dirección | `EMAIL`, `ADDRESS` |
| Horario y aviso de "Abierto ahora" | `SCHEDULE` |
| Inicial, tasa y plazo de las cuotas estimadas | `FINANCING` |
| Instagram y Facebook (`null` = no se muestran) | `SOCIAL` |

## Textos y fotos

| Sección | Archivo |
|---|---|
| Titular de la portada | `src/components/Hero.jsx` |
| Foto de la portada | `public/hero/` (escritorio, tableta y teléfono) |
| Qué incluye comprar aquí | `src/components/Included.jsx` |
| Vende tu carro | `src/components/SellCar.jsx` |
| Vehículos de ejemplo | `src/lib/demoData.js`, y luego `npm run seed` |
| Imagen al compartir el enlace | `public/og.jpg` (1200 × 630) |
| Privacidad y términos | `src/pages/PrivacyPage.jsx`, `src/pages/TermsPage.jsx` |

## Colores y letra

Están al principio de [`src/index.css`](src/index.css). El ámbar (`--amber`) se
reserva para la acción principal de cada pantalla; el verde, para WhatsApp.
