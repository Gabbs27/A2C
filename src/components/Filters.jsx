import { useId } from 'react'
import { estimateTerms } from '../lib/finance'
import { labelFor, optionsFor } from '../lib/vehicles'
import './Filters.css'

const STATUS = ['disponible', 'reservado', 'vendido']

function Choice({ id, label, value, onChange, options, all }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <select id={id} className="select" value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{all}</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  )
}

function Range({ id, label, unit, filters, minKey, maxKey, onChange, ...input }) {
  return (
    <fieldset className="filters__range">
      <legend className="field__label">{label}</legend>
      <div>
        <input
          className="input tabular"
          type="number"
          inputMode="numeric"
          placeholder="Desde"
          aria-label={`${label}, desde${unit ? ` (${unit})` : ''}`}
          value={filters[minKey]}
          onChange={(e) => onChange(minKey, e.target.value)}
          id={`${id}-min`}
          {...input}
        />
        <input
          className="input tabular"
          type="number"
          inputMode="numeric"
          placeholder="Hasta"
          aria-label={`${label}, hasta${unit ? ` (${unit})` : ''}`}
          value={filters[maxKey]}
          onChange={(e) => onChange(maxKey, e.target.value)}
          id={`${id}-max`}
          {...input}
        />
      </div>
    </fieldset>
  )
}

export default function Filters({ vehicles, filters, onChange }) {
  const id = useId()
  const choice = (key) => ({
    id: `${id}-${key}`,
    value: filters[key],
    onChange: (value) => onChange(key, value),
  })

  return (
    <div className="filters">
      <div className="field">
        <label htmlFor={`${id}-cuota`}>Cuota al mes, hasta (US$)</label>
        <input
          id={`${id}-cuota`}
          className="input tabular"
          type="number"
          inputMode="numeric"
          min="0"
          step="50"
          placeholder="1200"
          value={filters.cuota_max}
          onChange={(e) => onChange('cuota_max', e.target.value)}
          aria-describedby={`${id}-cuota-hint`}
        />
        <p id={`${id}-cuota-hint`} className="field__hint">Estimada {estimateTerms()}.</p>
      </div>
      <Range id={`${id}-price`} label="Precio (US$)" unit="dólares" minKey="price_min" maxKey="price_max" filters={filters} onChange={onChange} min="0" step="1000" />
      <Choice {...choice('body_type')} label="Tipo" all="Todos" options={optionsFor(vehicles, 'body_type')} />
      <Choice {...choice('brand')} label="Marca" all="Todas" options={optionsFor(vehicles, 'brand')} />
      <Range id={`${id}-year`} label="Año" minKey="year_min" maxKey="year_max" filters={filters} onChange={onChange} min="1980" step="1" />
      <Choice {...choice('fuel_type')} label="Combustible" all="Todos" options={optionsFor(vehicles, 'fuel_type')} />
      <Choice {...choice('transmission')} label="Transmisión" all="Todas" options={optionsFor(vehicles, 'transmission')} />
      <Choice {...choice('condition')} label="Condición" all="Nuevos y usados" options={optionsFor(vehicles, 'condition')} />
      <Choice {...choice('status')} label="Disponibilidad" all="Todos" options={STATUS.map((value) => ({ value, label: labelFor('status', value) }))} />
    </div>
  )
}
