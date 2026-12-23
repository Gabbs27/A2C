// Única fuente de verdad para datos de contacto, marca y financiamiento.
// Cualquier cambio aquí se refleja en todo el sitio, incluido lo que lee Google.

export const SITE_NAME = 'A2C International'
export const SITE_TAGLINE = 'Sale and Services'

export const PHONE_E164 = '+18294470259'
export const PHONE_DISPLAY = '(829) 447-0259'
export const WHATSAPP_NUMBER = '18294470259'

export const EMAIL = 'info@a2cinternational.com'

export const ADDRESS = {
  street: 'Avenida 6',
  locality: 'Santo Domingo',
  postalCode: '11114',
  country: 'DO',
  display: 'Avenida 6, Santo Domingo 11114, República Dominicana',
  mapsUrl: 'https://maps.google.com/?q=A2C+International+Santo+Domingo',
  mapsEmbed:
    'https://maps.google.com/maps?q=A2C+International+Avenida+6+Santo+Domingo+Republica+Dominicana&hl=es&z=15&ie=UTF8&output=embed',
}

// Horario comercial. De aquí salen el horario visible, el aviso de
// "Abierto ahora" y lo que lee Google. days: 0 = domingo … 6 = sábado.
export const TIMEZONE = 'America/Santo_Domingo'
export const SCHEDULE = [
  { label: 'Lunes a viernes', days: [1, 2, 3, 4, 5], opens: '09:00', closes: '20:00' },
  { label: 'Sábado', days: [6], opens: '09:00', closes: '18:00' },
  { label: 'Domingo', days: [0], opens: '11:00', closes: '17:00' },
]

// Supuestos de las cuotas estimadas que se ven en todo el sitio.
// Si cambian las condiciones de los bancos, se ajustan solo aquí.
export const FINANCING = {
  downPct: 20, // inicial, % del precio
  annualRate: 12, // tasa anual, %
  months: 48,
  terms: [12, 24, 36, 48, 60, 72],
}

// Redes sociales: null = aún sin perfil público, no se muestra
export const SOCIAL = {
  instagram: null,
  facebook: null,
}

export const whatsappLink = (text) =>
  `https://wa.me/${WHATSAPP_NUMBER}${text ? `?text=${encodeURIComponent(text)}` : ''}`
