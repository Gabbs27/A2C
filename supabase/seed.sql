-- ============================================
-- A2C International: inventario de ejemplo
-- ============================================
-- Archivo generado con `npm run seed` desde src/lib/demoData.js.
-- No editar a mano. Ejecutar una sola vez, después de schema.sql, en
-- Supabase Dashboard > SQL Editor.

BEGIN;

-- Toyota Land Cruiser 200 VX
WITH nuevo AS (
  INSERT INTO vehicles (created_at, brand, model, year, price_usd, mileage, fuel_type, transmission, engine, color, interior_color, doors, condition, body_type, description, features, status, location, featured, vehicle_history)
  VALUES ('2026-12-18T14:00:00Z', 'Toyota', 'Land Cruiser 200 VX', 2020, 89500, 41200, 'diesel', 'automatica', 'V8 diésel 4.5 L, 268 HP', 'Negro', 'Beige', 4, 'usado', 'suv', 'Siete plazas, tracción 4x4 permanente y suspensión KDSS. Cómoda en la autopista y lista para cualquier camino del interior.', ARRAY['7 plazas', '4x4 permanente', 'Suspensión KDSS', 'Asientos en piel', 'Cámara de reversa']::TEXT[], 'disponible', 'Santo Domingo, RD', true, 'Historial verificado, título limpio.')
  RETURNING id
)
INSERT INTO vehicle_images (vehicle_id, image_url, display_order, is_primary)
SELECT nuevo.id, foto.url, foto.orden, foto.principal
FROM nuevo CROSS JOIN (
  VALUES
    ('https://images.unsplash.com/photo-1650530579355-7ad9d4766043?auto=format&fit=crop&ar=3:2&w=1280&q=75', 0, true),
    ('https://images.unsplash.com/photo-1650530579355-7ad9d4766043?auto=format&fit=crop&ar=3:2&w=1280&q=75&crop=focalpoint&fp-x=0.38&fp-y=0.5&fp-z=2.4', 1, false),
    ('https://images.unsplash.com/photo-1650530579355-7ad9d4766043?auto=format&fit=crop&ar=3:2&w=1280&q=75&crop=focalpoint&fp-x=0.73&fp-y=0.72&fp-z=2.6', 2, false)
) AS foto (url, orden, principal);

-- Toyota Corolla LE
WITH nuevo AS (
  INSERT INTO vehicles (created_at, brand, model, year, price_usd, mileage, fuel_type, transmission, engine, color, interior_color, doors, condition, body_type, description, features, status, location, featured, vehicle_history)
  VALUES ('2026-12-16T14:00:00Z', 'Toyota', 'Corolla LE', 2021, 21900, 38600, 'gasolina', 'automatica', '4 cilindros 1.8 L, 139 HP', 'Blanco', 'Negro', 4, 'usado', 'sedan', 'Económico, confiable y fácil de mantener. Buen primer carro y buena opción para trabajar con él todos los días.', ARRAY['Toyota Safety Sense', 'Apple CarPlay', 'Cámara de reversa', 'Control crucero adaptativo']::TEXT[], 'disponible', 'Santo Domingo, RD', true, 'Historial verificado, título limpio.')
  RETURNING id
)
INSERT INTO vehicle_images (vehicle_id, image_url, display_order, is_primary)
SELECT nuevo.id, foto.url, foto.orden, foto.principal
FROM nuevo CROSS JOIN (
  VALUES
    ('https://images.unsplash.com/photo-1623869675781-80aa31012a5a?auto=format&fit=crop&ar=3:2&w=1280&q=75', 0, true),
    ('https://images.unsplash.com/photo-1623869675781-80aa31012a5a?auto=format&fit=crop&ar=3:2&w=1280&q=75&crop=focalpoint&fp-x=0.72&fp-y=0.7&fp-z=2.5', 1, false),
    ('https://images.unsplash.com/photo-1623869675781-80aa31012a5a?auto=format&fit=crop&ar=3:2&w=1280&q=75&crop=focalpoint&fp-x=0.24&fp-y=0.72&fp-z=2.5', 2, false)
) AS foto (url, orden, principal);

-- Toyota Tacoma TRD Off-Road 4x4
WITH nuevo AS (
  INSERT INTO vehicles (created_at, brand, model, year, price_usd, mileage, fuel_type, transmission, engine, color, interior_color, doors, condition, body_type, description, features, status, location, featured, vehicle_history)
  VALUES ('2026-12-14T14:00:00Z', 'Toyota', 'Tacoma TRD Off-Road 4x4', 2019, 36900, 58400, 'gasolina', 'automatica', 'V6 3.5 L, 278 HP', 'Arena', 'Negro', 4, 'usado', 'pickup', 'Doble cabina con tracción 4x4, bloqueo de diferencial trasero y suspensión levantada con gomas todo terreno.', ARRAY['4x4 con reductora', 'Bloqueo de diferencial', 'Suspensión levantada', 'Cámara de reversa', 'Estribos']::TEXT[], 'disponible', 'Santo Domingo, RD', true, 'Historial verificado, título limpio.')
  RETURNING id
)
INSERT INTO vehicle_images (vehicle_id, image_url, display_order, is_primary)
SELECT nuevo.id, foto.url, foto.orden, foto.principal
FROM nuevo CROSS JOIN (
  VALUES
    ('https://images.unsplash.com/photo-1559416523-140ddc3d238c?auto=format&fit=crop&ar=3:2&w=1280&q=75', 0, true),
    ('https://images.unsplash.com/photo-1559416523-140ddc3d238c?auto=format&fit=crop&ar=3:2&w=1280&q=75&crop=focalpoint&fp-x=0.76&fp-y=0.5&fp-z=2.4', 1, false),
    ('https://images.unsplash.com/photo-1559416523-140ddc3d238c?auto=format&fit=crop&ar=3:2&w=1280&q=75&crop=focalpoint&fp-x=0.46&fp-y=0.75&fp-z=2.5', 2, false)
) AS foto (url, orden, principal);

-- Toyota RAV4 Hybrid XSE
WITH nuevo AS (
  INSERT INTO vehicles (created_at, brand, model, year, price_usd, mileage, fuel_type, transmission, engine, color, interior_color, doors, condition, body_type, description, features, status, location, featured, vehicle_history)
  VALUES ('2026-12-12T14:00:00Z', 'Toyota', 'RAV4 Hybrid XSE', 2023, 43900, 19800, 'hibrido', 'automatica', 'Híbrido 2.5 L, 219 HP', 'Gris oscuro', 'Negro', 4, 'usado', 'suv', 'Híbrida que se carga sola, con tracción en las cuatro ruedas. Gasta poco en los tapones y tiene fuerza para salir de la ciudad.', ARRAY['Tracción AWD', 'Toyota Safety Sense', 'Apple CarPlay', 'Portón eléctrico', 'Barras de techo']::TEXT[], 'disponible', 'Santo Domingo, RD', true, 'Historial verificado, título limpio.')
  RETURNING id
)
INSERT INTO vehicle_images (vehicle_id, image_url, display_order, is_primary)
SELECT nuevo.id, foto.url, foto.orden, foto.principal
FROM nuevo CROSS JOIN (
  VALUES
    ('https://images.unsplash.com/photo-1706509234538-9831b1b33d66?auto=format&fit=crop&ar=3:2&w=1280&q=75', 0, true),
    ('https://images.unsplash.com/photo-1706509240407-7f3aa19ae740?auto=format&fit=crop&ar=3:2&w=1280&q=75', 1, false),
    ('https://images.unsplash.com/photo-1706509234538-9831b1b33d66?auto=format&fit=crop&ar=3:2&w=1280&q=75&crop=focalpoint&fp-x=0.7&fp-y=0.6&fp-z=2.3', 2, false)
) AS foto (url, orden, principal);

-- Jeep Wrangler Rubicon
WITH nuevo AS (
  INSERT INTO vehicles (created_at, brand, model, year, price_usd, mileage, fuel_type, transmission, engine, color, interior_color, doors, condition, body_type, description, features, status, location, featured, vehicle_history)
  VALUES ('2026-12-10T14:00:00Z', 'Jeep', 'Wrangler Rubicon', 2024, 68900, 9400, 'gasolina', 'automatica', 'Turbo 2.0 L, 270 HP', 'Blanco', 'Negro', 4, 'usado', 'suv', 'Rubicon de cuatro puertas con techo duro desmontable, bloqueos delantero y trasero, y winche instalado.', ARRAY['4x4 Rock-Trac', 'Bloqueo de diferenciales', 'Winche delantero', 'Techo duro desmontable', 'Apple CarPlay']::TEXT[], 'disponible', 'Santo Domingo, RD', true, 'Historial verificado, título limpio.')
  RETURNING id
)
INSERT INTO vehicle_images (vehicle_id, image_url, display_order, is_primary)
SELECT nuevo.id, foto.url, foto.orden, foto.principal
FROM nuevo CROSS JOIN (
  VALUES
    ('https://images.unsplash.com/photo-1759429014853-3e03d2fe346e?auto=format&fit=crop&ar=3:2&w=1280&q=75', 0, true),
    ('https://images.unsplash.com/photo-1759428858123-9dfd095c9eb5?auto=format&fit=crop&ar=3:2&w=1280&q=75', 1, false),
    ('https://images.unsplash.com/photo-1759428915201-7f7c5d80af06?auto=format&fit=crop&ar=3:2&w=1280&q=75', 2, false)
) AS foto (url, orden, principal);

-- Hyundai Tucson N Line
WITH nuevo AS (
  INSERT INTO vehicles (created_at, brand, model, year, price_usd, mileage, fuel_type, transmission, engine, color, interior_color, doors, condition, body_type, description, features, status, location, featured, vehicle_history)
  VALUES ('2026-12-08T14:00:00Z', 'Hyundai', 'Tucson N Line', 2025, 38500, 40, 'gasolina', 'automatica', 'Turbo 1.6 L, 180 HP', 'Gris mate', 'Negro / Rojo', 4, 'nuevo', 'suv', 'Cero kilómetros con garantía de fábrica. Versión N Line, con parrilla, aros y asientos deportivos.', ARRAY['Garantía de fábrica', 'Pantalla curva 12.3"', 'Asientos deportivos', 'Asistente de carril', 'Techo panorámico']::TEXT[], 'disponible', 'Santo Domingo, RD', false, 'Historial verificado, título limpio.')
  RETURNING id
)
INSERT INTO vehicle_images (vehicle_id, image_url, display_order, is_primary)
SELECT nuevo.id, foto.url, foto.orden, foto.principal
FROM nuevo CROSS JOIN (
  VALUES
    ('https://images.unsplash.com/photo-1706082072635-d19df8f0f3fb?auto=format&fit=crop&ar=3:2&w=1280&q=75', 0, true),
    ('https://images.unsplash.com/photo-1706082072635-d19df8f0f3fb?auto=format&fit=crop&ar=3:2&w=1280&q=75&crop=focalpoint&fp-x=0.35&fp-y=0.6&fp-z=2.2', 1, false),
    ('https://images.unsplash.com/photo-1706082072635-d19df8f0f3fb?auto=format&fit=crop&ar=3:2&w=1280&q=75&crop=focalpoint&fp-x=0.62&fp-y=0.68&fp-z=2.6', 2, false)
) AS foto (url, orden, principal);

-- Tesla Model 3 Long Range
WITH nuevo AS (
  INSERT INTO vehicles (created_at, brand, model, year, price_usd, mileage, fuel_type, transmission, engine, color, interior_color, doors, condition, body_type, description, features, status, location, featured, vehicle_history)
  VALUES ('2026-12-06T14:00:00Z', 'Tesla', 'Model 3 Long Range', 2022, 34900, 27300, 'electrico', 'automatica', 'Dos motores, tracción AWD', 'Blanco', 'Negro', 4, 'usado', 'sedan', 'Eléctrico de largo alcance con techo de cristal. Incluye cargador para la casa y te orientamos con la instalación.', ARRAY['Autopilot', 'Techo de cristal', 'Cargador para la casa', 'Asientos eléctricos', 'Cámaras 360°']::TEXT[], 'disponible', 'Santo Domingo, RD', false, 'Historial verificado, título limpio.')
  RETURNING id
)
INSERT INTO vehicle_images (vehicle_id, image_url, display_order, is_primary)
SELECT nuevo.id, foto.url, foto.orden, foto.principal
FROM nuevo CROSS JOIN (
  VALUES
    ('https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&ar=3:2&w=1280&q=75', 0, true),
    ('https://images.unsplash.com/photo-1606016159991-dfe4f2746ad5?auto=format&fit=crop&ar=3:2&w=1280&q=75', 1, false),
    ('https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&ar=3:2&w=1280&q=75&crop=focalpoint&fp-x=0.68&fp-y=0.7&fp-z=2.6', 2, false)
) AS foto (url, orden, principal);

-- Mercedes-Benz AMG GT R
WITH nuevo AS (
  INSERT INTO vehicles (created_at, brand, model, year, price_usd, mileage, fuel_type, transmission, engine, color, interior_color, doors, condition, body_type, description, features, status, location, featured, vehicle_history)
  VALUES ('2026-12-04T14:00:00Z', 'Mercedes-Benz', 'AMG GT R', 2020, 148500, 9800, 'gasolina', 'automatica', 'V8 biturbo 4.0 L, 577 HP', 'Gris mate', 'Negro', 2, 'usado', 'coupe', 'La versión de pista del AMG GT, con detalles y frenos en amarillo, alerón fijo y escape deportivo.', ARRAY['Escape AMG Performance', 'Alerón fijo', 'Frenos con calipers amarillos', 'Asientos AMG', 'Sonido Burmester']::TEXT[], 'disponible', 'Santo Domingo, RD', false, 'Historial verificado, título limpio.')
  RETURNING id
)
INSERT INTO vehicle_images (vehicle_id, image_url, display_order, is_primary)
SELECT nuevo.id, foto.url, foto.orden, foto.principal
FROM nuevo CROSS JOIN (
  VALUES
    ('https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&ar=3:2&w=1280&q=75', 0, true),
    ('https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&ar=3:2&w=1280&q=75&crop=focalpoint&fp-x=0.18&fp-y=0.62&fp-z=2.5', 1, false),
    ('https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&ar=3:2&w=1280&q=75&crop=focalpoint&fp-x=0.53&fp-y=0.68&fp-z=2.7', 2, false)
) AS foto (url, orden, principal);

-- BMW M4 Competition
WITH nuevo AS (
  INSERT INTO vehicles (created_at, brand, model, year, price_usd, mileage, fuel_type, transmission, engine, color, interior_color, doors, condition, body_type, description, features, status, location, featured, vehicle_history)
  VALUES ('2026-12-02T14:00:00Z', 'BMW', 'M4 Competition', 2018, 58500, 36900, 'gasolina', 'automatica', '6 en línea biturbo 3.0 L, 444 HP', 'Gris azulado', 'Negro', 2, 'usado', 'coupe', 'Paquete Competition con suspensión adaptativa M y aros de 20 pulgadas. Mantenimientos al día.', ARRAY['Suspensión adaptativa M', 'Aros de 20"', 'Asientos M', 'Harman Kardon', 'Luces LED']::TEXT[], 'disponible', 'Santo Domingo, RD', false, 'Historial verificado, título limpio.')
  RETURNING id
)
INSERT INTO vehicle_images (vehicle_id, image_url, display_order, is_primary)
SELECT nuevo.id, foto.url, foto.orden, foto.principal
FROM nuevo CROSS JOIN (
  VALUES
    ('https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&ar=3:2&w=1280&q=75', 0, true),
    ('https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&ar=3:2&w=1280&q=75&crop=focalpoint&fp-x=0.72&fp-y=0.5&fp-z=2.3', 1, false),
    ('https://images.unsplash.com/photo-1580273916550-e323be2ae537?auto=format&fit=crop&ar=3:2&w=1280&q=75&crop=focalpoint&fp-x=0.42&fp-y=0.62&fp-z=2.6', 2, false)
) AS foto (url, orden, principal);

-- Land Rover Range Rover P530
WITH nuevo AS (
  INSERT INTO vehicles (created_at, brand, model, year, price_usd, mileage, fuel_type, transmission, engine, color, interior_color, doors, condition, body_type, description, features, status, location, featured, vehicle_history)
  VALUES ('2026-11-28T14:00:00Z', 'Land Rover', 'Range Rover P530', 2023, 159000, 14600, 'gasolina', 'automatica', 'V8 biturbo 4.4 L, 523 HP', 'Blanco', 'Caramelo', 4, 'usado', 'suv', 'Suspensión neumática, dirección en las cuatro ruedas y cabina silenciosa. Un solo dueño.', ARRAY['Suspensión neumática', 'Dirección en 4 ruedas', 'Sonido Meridian', 'Asientos ventilados', 'Techo panorámico']::TEXT[], 'disponible', 'Santo Domingo, RD', false, 'Historial verificado, título limpio.')
  RETURNING id
)
INSERT INTO vehicle_images (vehicle_id, image_url, display_order, is_primary)
SELECT nuevo.id, foto.url, foto.orden, foto.principal
FROM nuevo CROSS JOIN (
  VALUES
    ('https://images.unsplash.com/photo-1767274592417-c986b7619c8c?auto=format&fit=crop&ar=3:2&w=1280&q=75', 0, true),
    ('https://images.unsplash.com/photo-1767274592417-c986b7619c8c?auto=format&fit=crop&ar=3:2&w=1280&q=75&crop=focalpoint&fp-x=0.5&fp-y=0.62&fp-z=2.2', 1, false)
) AS foto (url, orden, principal);

-- Porsche 911 GT3
WITH nuevo AS (
  INSERT INTO vehicles (created_at, brand, model, year, price_usd, mileage, fuel_type, transmission, engine, color, interior_color, doors, condition, body_type, description, features, status, location, featured, vehicle_history)
  VALUES ('2026-11-24T14:00:00Z', 'Porsche', '911 GT3', 2018, 189000, 12100, 'gasolina', 'automatica', '6 cilindros bóxer 4.0 L, 500 HP', 'Negro', 'Negro', 2, 'usado', 'coupe', 'Motor atmosférico que sube a 9,000 rpm, aros en bronce y mantenimientos en casa de marca.', ARRAY['Aros en bronce', 'Sport Chrono', 'Frenos deportivos', 'Dirección trasera activa']::TEXT[], 'reservado', 'Santo Domingo, RD', false, 'Historial verificado, título limpio.')
  RETURNING id
)
INSERT INTO vehicle_images (vehicle_id, image_url, display_order, is_primary)
SELECT nuevo.id, foto.url, foto.orden, foto.principal
FROM nuevo CROSS JOIN (
  VALUES
    ('https://images.unsplash.com/photo-1611821064430-0d40291d0f0b?auto=format&fit=crop&ar=3:2&w=1280&q=75', 0, true),
    ('https://images.unsplash.com/photo-1611821064430-0d40291d0f0b?auto=format&fit=crop&ar=3:2&w=1280&q=75&crop=focalpoint&fp-x=0.36&fp-y=0.5&fp-z=2.4', 1, false),
    ('https://images.unsplash.com/photo-1611821064430-0d40291d0f0b?auto=format&fit=crop&ar=3:2&w=1280&q=75&crop=focalpoint&fp-x=0.6&fp-y=0.48&fp-z=2.7', 2, false)
) AS foto (url, orden, principal);

-- Mercedes-Benz G 63 AMG
WITH nuevo AS (
  INSERT INTO vehicles (created_at, brand, model, year, price_usd, mileage, fuel_type, transmission, engine, color, interior_color, doors, condition, body_type, description, features, status, location, featured, vehicle_history)
  VALUES ('2026-11-15T14:00:00Z', 'Mercedes-Benz', 'G 63 AMG', 2016, 98000, 52400, 'gasolina', 'automatica', 'V8 biturbo 5.5 L, 563 HP', 'Gris', 'Negro', 5, 'usado', 'suv', 'Esta unidad ya tiene dueño. Si buscas una parecida, escríbenos y te avisamos cuando llegue.', ARRAY['Escape lateral AMG', '3 bloqueos de diferencial', 'Asientos en piel', 'Harman Kardon']::TEXT[], 'vendido', 'Santo Domingo, RD', false, 'Historial verificado, título limpio.')
  RETURNING id
)
INSERT INTO vehicle_images (vehicle_id, image_url, display_order, is_primary)
SELECT nuevo.id, foto.url, foto.orden, foto.principal
FROM nuevo CROSS JOIN (
  VALUES
    ('https://images.unsplash.com/photo-1520031441872-265e4ff70366?auto=format&fit=crop&ar=3:2&w=1280&q=75', 0, true),
    ('https://images.unsplash.com/photo-1520031441872-265e4ff70366?auto=format&fit=crop&ar=3:2&w=1280&q=75&crop=focalpoint&fp-x=0.35&fp-y=0.45&fp-z=2.3', 1, false)
) AS foto (url, orden, principal);

INSERT INTO exchange_rates (usd_to_dop) VALUES (61.25);

COMMIT;
