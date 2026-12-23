import { SCHEDULE, TIMEZONE } from './siteConfig.js'

const DAY_INDEX = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }
const DAY_SCHEMA = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday',
]
const DAY_NAMES = [
  'domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado',
]

const toMinutes = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

/** "20:00" → "8:00 p. m." */
export const formatHour = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number)
  const suffix = h < 12 ? 'a. m.' : 'p. m.'
  return `${h % 12 || 12}:${String(m).padStart(2, '0')}\u00A0${suffix.replace(' ', '\u00A0')}`
}

/** Día y minuto actuales en el concesionario, no en el teléfono del visitante. */
function localNow(now, timeZone) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone,
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
      .formatToParts(now)
      .map((p) => [p.type, p.value])
  )
  return {
    day: DAY_INDEX[parts.weekday],
    minutes: Number(parts.hour) * 60 + Number(parts.minute),
  }
}

/** { open, text } según el horario real. */
export function openStatus(now = new Date(), schedule = SCHEDULE, timeZone = TIMEZONE) {
  const { day, minutes } = localNow(now, timeZone)
  const slotFor = (d) => schedule.find((s) => s.days.includes(d))
  const today = slotFor(day)

  if (today && minutes >= toMinutes(today.opens) && minutes < toMinutes(today.closes)) {
    return { open: true, text: `Abierto ahora, cierra a las ${formatHour(today.closes)}` }
  }
  if (today && minutes < toMinutes(today.opens)) {
    return { open: false, text: `Cerrado, abre hoy a las ${formatHour(today.opens)}` }
  }
  for (let i = 1; i <= 7; i += 1) {
    const d = (day + i) % 7
    const slot = slotFor(d)
    if (slot) {
      const when = i === 1 ? 'mañana' : `el ${DAY_NAMES[d]}`
      return { open: false, text: `Cerrado, abre ${when} a las ${formatHour(slot.opens)}` }
    }
  }
  return { open: false, text: 'Cerrado' }
}

/** Horario en el formato de schema.org. */
export const scheduleSchema = (schedule = SCHEDULE) =>
  schedule.map(({ days, opens, closes }) => ({
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: days.map((d) => DAY_SCHEMA[d]),
    opens,
    closes,
  }))
