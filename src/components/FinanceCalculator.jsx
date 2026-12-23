import { useId, useState } from 'react'
import { FINANCING } from '../lib/siteConfig'
import { monthlyPayment } from '../lib/finance'
import { formatDOP, formatUSD, vehicleName } from '../lib/vehicles'
import { WhatsAppLink } from './ExternalLink'
import './FinanceCalculator.css'

const PRICE = { min: 5000, max: 200000, step: 500 }

function Slider({ id, label, output, value, min, max, step, onChange }) {
  return (
    <div className="calc__slider">
      <div className="calc__slider-head">
        <label htmlFor={id}>{label}</label>
        <output htmlFor={id} className="tabular">{output}</output>
      </div>
      <input
        id={id}
        type="range"
        className="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ '--fill': `${((value - min) / (max - min)) * 100}%` }}
        aria-valuetext={output}
      />
    </div>
  )
}

/** Con `vehicle`, el precio queda fijo en el del carro. */
export default function FinanceCalculator({ vehicle, exchangeRate }) {
  const id = useId()
  const [freePrice, setFreePrice] = useState(30000)
  const [downPct, setDownPct] = useState(FINANCING.downPct)
  const [months, setMonths] = useState(FINANCING.months)
  const [rate, setRate] = useState(String(FINANCING.annualRate))

  const price = vehicle ? Number(vehicle.price_usd) : freePrice
  const down = Math.round((price * downPct) / 100)
  const annualRate = Number(rate)
  const rateIsValid = rate !== '' && annualRate >= 0 && annualRate <= 60
  const monthly = rateIsValid ? monthlyPayment({ price, down, annualRate, months }) : null
  const interest = monthly ? monthly * months - (price - down) : null

  const message = [
    vehicle
      ? `Hola, quiero financiar el ${vehicleName(vehicle)} ${vehicle.year} de ${formatUSD(price)}`
      : `Hola, quiero financiar un vehículo de ${formatUSD(price)}`,
    `con ${formatUSD(down)} de inicial a ${months} meses. ¿Qué necesito?`,
  ].join(' ')

  return (
    <form
      className="calc"
      onSubmit={(e) => e.preventDefault()}
      aria-label="Calculadora de cuota mensual"
    >
      <div className="calc__inputs">
        {!vehicle && (
          <Slider
            id={`${id}-price`}
            label="Precio del vehículo"
            output={formatUSD(price)}
            value={price}
            {...PRICE}
            onChange={setFreePrice}
          />
        )}
        <Slider
          id={`${id}-down`}
          label="Inicial"
          output={`${formatUSD(down)} (${downPct}%)`}
          value={downPct}
          min={10}
          max={80}
          step={5}
          onChange={setDownPct}
        />
        <fieldset className="calc__terms">
          <legend className="field__label">Plazo en meses</legend>
          <div className="segmented">
            {FINANCING.terms.map((t) => (
              <label key={t}>
                <input
                  type="radio"
                  name={`${id}-term`}
                  value={t}
                  checked={months === t}
                  onChange={() => setMonths(t)}
                />
                {t}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="field calc__rate">
          <label htmlFor={`${id}-rate`}>Tasa anual (%)</label>
          <input
            id={`${id}-rate`}
            className="input tabular"
            type="number"
            inputMode="decimal"
            min="0"
            max="60"
            step="0.5"
            value={rate}
            onChange={(e) => setRate(e.target.value)}
            aria-invalid={!rateIsValid}
            aria-describedby={rateIsValid ? undefined : `${id}-rate-error`}
          />
          {!rateIsValid && (
            <p id={`${id}-rate-error`} className="field__error">Escribe una tasa entre 0 y 60.</p>
          )}
        </div>
      </div>

      <div className="calc__result tone on-dark">
        <div aria-live="polite" aria-atomic="true">
          <p className="calc__result-label">Cuota estimada al mes</p>
          <p className="calc__result-value tabular">{monthly ? formatUSD(monthly) : 'US$—'}</p>
          {monthly && exchangeRate && (
            <p className="calc__result-pesos tabular">{formatDOP(monthly, exchangeRate)}</p>
          )}
        </div>
        {/* De todo lo que se paga, qué parte es cada cosa */}
        <div className="calc__split" aria-hidden="true">
          <i className="is-down" style={{ flexGrow: down }} />
          <i className="is-loan" style={{ flexGrow: price - down }} />
          <i className="is-interest" style={{ flexGrow: interest || 0 }} />
        </div>
        <dl className="tabular">
          <div className="is-down">
            <dt>Inicial</dt>
            <dd>{formatUSD(down)}</dd>
          </div>
          <div className="is-loan">
            <dt>A financiar</dt>
            <dd>{formatUSD(price - down)}</dd>
          </div>
          <div className="is-interest">
            <dt>Intereses en total</dt>
            <dd>{interest === null ? '—' : formatUSD(interest)}</dd>
          </div>
        </dl>
        <WhatsAppLink message={message} className="btn btn--lg btn--primary btn--block">
          Consultar este plan
        </WhatsAppLink>
        <p className="calc__note">
          Cálculo de referencia. El banco define la tasa y la aprobación.
        </p>
      </div>
    </form>
  )
}
