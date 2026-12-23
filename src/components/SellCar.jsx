import { useState } from 'react'
import { FaWhatsapp } from 'react-icons/fa'
import { whatsappLink } from '../lib/siteConfig'
import './SellCar.css'

const EMPTY = { car: '', year: '', mileage: '' }

export default function SellCar() {
  const [form, setForm] = useState(EMPTY)
  const [showError, setShowError] = useState(false)
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))
  const missingCar = !form.car.trim()

  const handleSubmit = (event) => {
    event.preventDefault()
    if (missingCar) {
      setShowError(true)
      event.currentTarget.elements['sell-car'].focus()
      return
    }
    const message = [
      `Hola, quiero vender mi ${form.car.trim()}${form.year ? ` ${form.year}` : ''}.`,
      form.mileage && `Tiene ${Number(form.mileage).toLocaleString('en-US')} km.`,
      '¿Cuánto me ofrecen?',
    ].filter(Boolean).join(' ')
    window.open(whatsappLink(message), '_blank', 'noopener,noreferrer')
  }

  return (
    <section className="section section--dark on-dark" id="vender" aria-labelledby="sell-title">
      <div className="container sell">
        <div>
          <h2 id="sell-title">¿Vendes tu carro? Cuéntanos cuál es</h2>
          <p className="lead sell__lead">
            Mándanos los datos por WhatsApp y te hacemos una oferta.
            El papeleo queda en nuestras manos.
          </p>
        </div>

        <form className="sell__form" onSubmit={handleSubmit} noValidate>
          <div className="field sell__car">
            <label htmlFor="sell-car">Marca y modelo</label>
            <input
              id="sell-car"
              className="input"
              value={form.car}
              onChange={set('car')}
              placeholder="Toyota RAV4"
              autoComplete="off"
              aria-required="true"
              aria-invalid={showError && missingCar}
              aria-describedby={showError && missingCar ? 'sell-car-error' : undefined}
            />
            {showError && missingCar && (
              <p id="sell-car-error" className="field__error">
                Escribe la marca y el modelo para poder cotizarlo.
              </p>
            )}
          </div>
          <div className="field">
            <label htmlFor="sell-year">Año</label>
            <input
              id="sell-year"
              className="input"
              type="number"
              inputMode="numeric"
              min="1980"
              max={new Date().getFullYear() + 1}
              value={form.year}
              onChange={set('year')}
              placeholder="2020"
            />
          </div>
          <div className="field">
            <label htmlFor="sell-km">Kilometraje</label>
            <input
              id="sell-km"
              className="input"
              type="number"
              inputMode="numeric"
              min="0"
              value={form.mileage}
              onChange={set('mileage')}
              placeholder="45000"
            />
          </div>
          <button type="submit" className="btn btn--whatsapp sell__submit">
            <FaWhatsapp aria-hidden="true" />
            Pedir oferta por WhatsApp
          </button>
        </form>
      </div>
    </section>
  )
}
