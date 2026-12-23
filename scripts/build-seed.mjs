// Genera supabase/seed.sql a partir de src/lib/demoData.js, para que un
// Supabase recién creado muestre lo mismo que el modo demostración.
// Uso: npm run seed
import { writeFileSync } from 'node:fs'
import { DEMO_EXCHANGE_RATE, DEMO_VEHICLES } from '../src/lib/demoData.js'

const COLUMNS = [
  'created_at', 'brand', 'model', 'year', 'price_usd', 'mileage', 'fuel_type',
  'transmission', 'engine', 'color', 'interior_color', 'doors', 'condition',
  'body_type', 'description', 'features', 'status', 'location', 'featured',
  'vehicle_history',
]

const text = (s) => `'${String(s).replaceAll("'", "''")}'`

function literal(value) {
  if (value === null || value === undefined) return 'NULL'
  if (Array.isArray(value)) return `ARRAY[${value.map(text).join(', ')}]::TEXT[]`
  return typeof value === 'string' ? text(value) : String(value)
}

const statements = DEMO_VEHICLES.map((vehicle) => {
  const images = vehicle.vehicle_images
    .map((img) => `    (${text(img.image_url)}, ${img.display_order}, ${img.is_primary})`)
    .join(',\n')
  return `-- ${vehicle.brand} ${vehicle.model}
WITH nuevo AS (
  INSERT INTO vehicles (${COLUMNS.join(', ')})
  VALUES (${COLUMNS.map((c) => literal(vehicle[c])).join(', ')})
  RETURNING id
)
INSERT INTO vehicle_images (vehicle_id, image_url, display_order, is_primary)
SELECT nuevo.id, foto.url, foto.orden, foto.principal
FROM nuevo CROSS JOIN (
  VALUES
${images}
) AS foto (url, orden, principal);`
})

const sql = `-- ============================================
-- A2C International: inventario de ejemplo
-- ============================================
-- Archivo generado con \`npm run seed\` desde src/lib/demoData.js.
-- No editar a mano. Ejecutar una sola vez, después de schema.sql, en
-- Supabase Dashboard > SQL Editor.

BEGIN;

${statements.join('\n\n')}

INSERT INTO exchange_rates (usd_to_dop) VALUES (${DEMO_EXCHANGE_RATE});

COMMIT;
`

writeFileSync(new URL('../supabase/seed.sql', import.meta.url), sql)
console.log(`supabase/seed.sql: ${DEMO_VEHICLES.length} vehículos`)
