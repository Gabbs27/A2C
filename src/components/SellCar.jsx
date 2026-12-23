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
      `Hola, quiero vender mi ${form.car.trim()}${form.year ? ` del ${form.year}` : ''}.`,
      form.mileage && `Tiene ${Number(form.mileage).toLocaleString('en-US')} km.`,
      '¿Cuánto me ofrecen?',
    ].filter(Boolean).join(' ')
    window.open(whatsappLink(message), '_blank', 'noopener,noreferrer')
  }

  return (
    <section className="sell" id="vender" aria-labelledby="sell-title">
      <div className="container sell__grid">
        <div className="sell__copy">
          <h2 id="sell-title">Véndenos tu carro</h2>
          <p className="lead">
            Completa el mensaje, mándalo por WhatsApp y te hacemos una oferta. El
            papeleo queda en nuestras manos.
          </p>

          {/* El formulario es, palabra por palabra, el mensaje que se envía */}
          <form className="sell__form" onSubmit={handleSubmit} noValidate>
            <p className="sell__message">
              Hola, quiero vender mi{' '}
              <input
                id="sell-car"
                className="sell__blank sell__blank--car"
                aria-label="Marca y modelo"
                value={form.car}
                onChange={set('car')}
                placeholder="Toyota RAV4"
                autoComplete="off"
                aria-required="true"
                aria-invalid={showError && missingCar}
                aria-describedby={showError && missingCar ? 'sell-car-error' : undefined}
              />{' '}
              del{' '}
              <input
                className="sell__blank sell__blank--year tabular"
                aria-label="Año"
                type="number"
                inputMode="numeric"
                min="1980"
                max={new Date().getFullYear() + 1}
                value={form.year}
                onChange={set('year')}
                placeholder="2020"
              />
              . Tiene{' '}
              <input
                className="sell__blank sell__blank--km tabular"
                aria-label="Kilometraje"
                type="number"
                inputMode="numeric"
                min="0"
                value={form.mileage}
                onChange={set('mileage')}
                placeholder="45000"
              />{' '}
              km. ¿Cuánto me ofrecen?
            </p>
            {showError && missingCar && (
              <p id="sell-car-error" className="sell__error" role="alert">
                Escribe la marca y el modelo para poder cotizarlo.
              </p>
            )}
            <button type="submit" className="btn btn--lg btn--dark">
              <FaWhatsapp aria-hidden="true" />
              Pedir oferta por WhatsApp
            </button>
          </form>
        </div>

        <img
          className="sell__car"
          src={`${import.meta.env.BASE_URL}carro-vender.webp`}
          alt=""
          width="1042"
          height="566"
          loading="lazy"
        />
      </div>
    </section>
  )
}
