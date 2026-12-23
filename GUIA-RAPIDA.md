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
| Foto de la portada | Sale del inventario: el mejor carro disponible para la cuota elegida |
| Cuota con la que abre la portada | `MODES` en `src/components/Hero.jsx` |
| Carro de "Revisado antes de que lo veas" | `public/carro-revisado.webp` (recortado, sin fondo) |
| Carro de "Vende tu carro" | `public/carro-vender.webp` (recortado, sin fondo) |
| Qué incluye comprar aquí | `src/components/Included.jsx` |
| Vende tu carro | `src/components/SellCar.jsx` |
| Vehículos de ejemplo | `src/lib/demoData.js`, y luego `npm run seed` |
| Imagen al compartir el enlace | `public/og.jpg` (1200 × 630) |
| Privacidad y términos | `src/pages/PrivacyPage.jsx`, `src/pages/TermsPage.jsx` |

## Colores y letra

El color de cada tarjeta y de cada ficha sale solo de la foto principal del
vehículo: para cambiarlo, cambia la foto.

Los demás están al principio de [`src/index.css`](src/index.css). El ámbar (`--amber`) se
reserva para la acción principal de cada pantalla. WhatsApp se reconoce por su
ícono, no por el verde: ese tono choca con los colores de los carros.
