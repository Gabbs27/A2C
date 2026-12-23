import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { FiEdit2, FiPlus, FiSearch, FiTrash2 } from 'react-icons/fi'
import { supabase, isSupabaseConfigured } from '../../lib/supabase'
import {
  choicesFor, formatUSD, imageSources, labelFor, normalizeKey, primaryImage, vehicleName,
} from '../../lib/vehicles'
import { PageLoading } from '../../components/Layout'
import Dialog from '../../components/Dialog'
import SEO from '../../components/SEO'
import './DashboardPage.css'

const TABS = [
  { value: '', label: 'Todos' },
  { value: 'disponible', label: 'Disponibles' },
  { value: 'reservado', label: 'Reservados' },
  { value: 'vendido', label: 'Vendidos' },
]

const formatDate = (iso) =>
  new Date(iso).toLocaleDateString('es-DO', { day: 'numeric', month: 'long', year: 'numeric' })

function RateForm({ rate, onSaved }) {
  const [value, setValue] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState(null)

  const save = async (e) => {
    e.preventDefault()
    const parsed = parseFloat(value)
    if (!(parsed > 0)) {
      setMessage({ type: 'error', text: 'Escribe una tasa mayor que cero, por ejemplo 58.50.' })
      return
    }
    setSaving(true)
    setMessage(null)
    const { error } = await supabase.from('exchange_rates').insert({ usd_to_dop: parsed })
    setSaving(false)
    if (error) {
      console.error('Error actualizando la tasa:', error)
      setMessage({ type: 'error', text: 'No se guardó la tasa. Revisa tu conexión e inténtalo de nuevo.' })
      return
    }
    setValue('')
    setMessage({ type: 'ok', text: 'Tasa guardada. Los precios en pesos ya usan la nueva.' })
    onSaved({ usd_to_dop: parsed, updated_at: new Date().toISOString() })
  }

  return (
    <section className="rate" aria-labelledby="rate-title">
      <div>
        <h2 id="rate-title">Tasa del dólar</h2>
        <p className="tabular">
          {rate ? (
            <>
              <strong>RD${Number(rate.usd_to_dop).toFixed(2)}</strong> desde el {formatDate(rate.updated_at)}
            </>
          ) : (
            'Sin tasa guardada: la web usa la de referencia.'
          )}
        </p>
      </div>
      <form onSubmit={save} noValidate>
        <div className="field">
          <label htmlFor="new-rate">Nueva tasa (RD$ por US$1)</label>
          <input
            id="new-rate"
            className="input tabular"
            type="number"
            step="0.01"
            min="0.01"
            inputMode="decimal"
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
        </div>
        <button type="submit" className="btn btn--dark" disabled={saving || !value}>
          {saving ? 'Guardando…' : 'Guardar tasa'}
        </button>
      </form>
      {message && (
        <p className={`notice notice--${message.type}`} role={message.type === 'error' ? 'alert' : 'status'}>
          {message.text}
        </p>
      )}
    </section>
  )
}

export default function DashboardPage() {
  const queryClient = useQueryClient()
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [vehicles, setVehicles] = useState([])
  const [rate, setRate] = useState(null)

  const [tab, setTab] = useState('')
  const [search, setSearch] = useState('')
  const [busyId, setBusyId] = useState(null)
  const [toDelete, setToDelete] = useState(null)
  const [actionError, setActionError] = useState('')

  const fetchData = useCallback(async () => {
    if (!isSupabaseConfigured) {
      setLoadError('Falta conectar la base de datos. Configura las credenciales de Supabase para administrar el inventario.')
      setLoading(false)
      return
    }
    setLoading(true)
    setLoadError('')
    try {
      const [vehiclesRes, rateRes] = await Promise.all([
        supabase
          .from('vehicles')
          .select('id, brand, model, year, price_usd, status, featured, created_at, vehicle_images(image_url, is_primary, display_order)')
          .order('created_at', { ascending: false }),
        supabase
          .from('exchange_rates')
          .select('usd_to_dop, updated_at')
          .order('updated_at', { ascending: false })
          .limit(1),
      ])
      if (vehiclesRes.error) throw vehiclesRes.error
      setVehicles(vehiclesRes.data || [])
      setRate(rateRes.data?.[0] || null)
    } catch (err) {
      console.error('Error cargando el panel:', err)
      setLoadError('No pudimos cargar el inventario. Revisa tu conexión e inténtalo de nuevo.')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const counts = useMemo(() => {
    const result = { '': vehicles.length }
    vehicles.forEach((v) => {
      const key = normalizeKey(v.status)
      result[key] = (result[key] || 0) + 1
    })
    return result
  }, [vehicles])

  const visible = useMemo(() => {
    const words = normalizeKey(search).split(/\s+/).filter(Boolean)
    return vehicles.filter((v) => {
      if (tab && normalizeKey(v.status) !== tab) return false
      const text = normalizeKey(`${vehicleName(v)} ${v.year}`)
      return words.every((w) => text.includes(w))
    })
  }, [vehicles, tab, search])

  const setStatus = (id, status) =>
    setVehicles((prev) => prev.map((v) => (v.id === id ? { ...v, status } : v)))

  const changeStatus = async (vehicle, status) => {
    setActionError('')
    setBusyId(vehicle.id)
    setStatus(vehicle.id, status)
    // .select().single(): si la fila no se actualizó (permisos, borrada) da error
    const { error } = await supabase
      .from('vehicles')
      .update({ status })
      .eq('id', vehicle.id)
      .select('id')
      .single()
    if (error) {
      console.error('Error actualizando estado:', error)
      setStatus(vehicle.id, vehicle.status)
      setActionError(`No se cambió el estado del ${vehicleName(vehicle)}. Inténtalo de nuevo.`)
    } else {
      queryClient.invalidateQueries()
    }
    setBusyId(null)
  }

  const deleteVehicle = async () => {
    const vehicle = toDelete
    setActionError('')
    setBusyId(vehicle.id)
    try {
      // Primero la ficha: si falla, el vehículo conserva sus fotos
      const { error } = await supabase
        .from('vehicles')
        .delete()
        .eq('id', vehicle.id)
        .select('id')
        .single()
      if (error) throw error
      setVehicles((prev) => prev.filter((v) => v.id !== vehicle.id))
      queryClient.invalidateQueries()

      const bucket = supabase.storage.from('vehicle-images')
      const { data: files } = await bucket.list(vehicle.id)
      if (files?.length) await bucket.remove(files.map((f) => `${vehicle.id}/${f.name}`))
    } catch (err) {
      console.error('Error eliminando vehículo:', err)
      setActionError(`No se eliminó el ${vehicleName(vehicle)}. Inténtalo de nuevo.`)
    } finally {
      setBusyId(null)
      setToDelete(null)
    }
  }

  const seo = <SEO title="Panel de administración" noIndex />

  if (loading) return <>{seo}<PageLoading label="Cargando inventario…" /></>

  if (loadError) {
    return (
      <div className="page container dashboard">
        {seo}
        <h1>Panel</h1>
        <p className="notice notice--error" role="alert">{loadError}</p>
        {isSupabaseConfigured && (
          <button type="button" className="btn btn--dark" onClick={fetchData}>Reintentar</button>
        )}
      </div>
    )
  }

  return (
    <div className="page container dashboard">
      {seo}
      <div className="dashboard__head">
        <h1>Inventario</h1>
        <Link to="/admin/vehiculos/nuevo" className="btn btn--primary">
          <FiPlus aria-hidden="true" />
          Agregar vehículo
        </Link>
      </div>

      <RateForm
        rate={rate}
        onSaved={(next) => {
          setRate(next)
          queryClient.invalidateQueries()
        }}
      />

      {vehicles.length === 0 ? (
        <p className="lead">Aún no hay vehículos. Agrega el primero y aparecerá en la web.</p>
      ) : (
        <>
          <div className="dashboard__tools">
            <div className="segmented dashboard__tabs" role="radiogroup" aria-label="Estado">
              {TABS.map(({ value, label }) => (
                <label key={label} className="tabular">
                  <input
                    type="radio"
                    name="tab"
                    checked={tab === value}
                    onChange={() => setTab(value)}
                  />
                  {label} ({counts[value] || 0})
                </label>
              ))}
            </div>
            <div className="dashboard__search">
              <FiSearch aria-hidden="true" />
              <input
                type="search"
                className="input"
                placeholder="Buscar marca, modelo o año"
                aria-label="Buscar marca, modelo o año"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          {actionError && <p className="notice notice--error" role="alert">{actionError}</p>}

          {visible.length === 0 && <p>Ningún vehículo coincide con la búsqueda.</p>}
          <ul className="dashboard__list">
            {visible.map((vehicle) => {
              const image = primaryImage(vehicle)
              const name = vehicleName(vehicle)
              const status = normalizeKey(vehicle.status)
              return (
                <li key={vehicle.id} aria-busy={busyId === vehicle.id}>
                  <div className="dashboard__thumb">
                    {image && <img {...imageSources(image.image_url, '96px')} alt="" loading="lazy" />}
                  </div>
                  <div className="dashboard__name">
                    <h2>{name} <span className="tabular">{vehicle.year}</span></h2>
                    <p>
                      {vehicle.featured && 'En la portada. '}
                      {vehicle.created_at && `Agregado el ${formatDate(vehicle.created_at)}`}
                    </p>
                  </div>
                  <p className="dashboard__price tabular">{formatUSD(vehicle.price_usd) || 'Sin precio'}</p>
                  <select
                    className={`select dashboard__status dashboard__status--${status}`}
                    aria-label={`Estado del ${name}`}
                    value={status}
                    disabled={Boolean(busyId)}
                    onChange={(e) => changeStatus(vehicle, e.target.value)}
                  >
                    {!labelFor('status', status) && <option value="">Sin estado</option>}
                    {choicesFor('status').map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                  <div className="dashboard__actions">
                    <Link to={`/admin/vehiculos/${vehicle.id}`} className="btn btn--sm btn--outline">
                      <FiEdit2 aria-hidden="true" />
                      Editar<span className="sr-only"> {name}</span>
                    </Link>
                    <button
                      type="button"
                      className="dashboard__delete"
                      aria-label={`Eliminar ${name}`}
                      title="Eliminar"
                      disabled={Boolean(busyId)}
                      onClick={() => setToDelete(vehicle)}
                    >
                      <FiTrash2 aria-hidden="true" />
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        </>
      )}

      {toDelete && (
        <Dialog
          className="confirm"
          label={`Eliminar ${vehicleName(toDelete)}`}
          onClose={() => !busyId && setToDelete(null)}
        >
          <h2>¿Eliminar el {vehicleName(toDelete)} {toDelete.year}?</h2>
          <p>
            Se borra de la web con todas sus fotos y no se puede recuperar. Si ya
            se vendió, puedes marcarlo como vendido.
          </p>
          <div>
            <button type="button" className="btn btn--outline" onClick={() => setToDelete(null)} disabled={Boolean(busyId)}>
              Cancelar
            </button>
            <button type="button" className="btn btn--danger" onClick={deleteVehicle} disabled={Boolean(busyId)}>
              {busyId ? 'Eliminando…' : 'Eliminar'}
            </button>
          </div>
        </Dialog>
      )}
    </div>
  )
}
