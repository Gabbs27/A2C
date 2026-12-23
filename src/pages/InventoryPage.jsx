import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { FiAlertCircle, FiSearch, FiSliders, FiX } from 'react-icons/fi'
import { useInventory } from '../hooks/useInventory'
import { MAX_COMPARE, useCompare } from '../hooks/useCompare'
import { useMediaQuery } from '../hooks/useMediaQuery'
import {
  SORT_OPTIONS, activeFilterChips, countFilters, filterVehicles, readFilters,
} from '../lib/filters'
import { optionsFor } from '../lib/vehicles'
import VehicleCard, { VehicleCardSkeleton } from '../components/VehicleCard'
import Filters from '../components/Filters'
import Dialog from '../components/Dialog'
import EmptyState from '../components/EmptyState'
import DemoNotice from '../components/DemoNotice'
import SEO from '../components/SEO'
import './InventoryPage.css'

const SEARCH_DEBOUNCE_MS = 250

export default function InventoryPage() {
  const [params, setParams] = useSearchParams()
  const { data, isLoading, isError, refetch } = useInventory()
  const isWide = useMediaQuery('(min-width: 1024px)')
  const [sheetOpen, setSheetOpen] = useState(false)

  const vehicles = useMemo(() => data?.vehicles ?? [], [data])
  const filters = useMemo(() => readFilters(params), [params])
  const sort = params.get('sort') || 'recent'

  const results = useMemo(() => filterVehicles(vehicles, filters, sort), [vehicles, filters, sort])
  const brandLabel = useMemo(
    () => optionsFor(vehicles, 'brand').find((b) => b.value === filters.brand.toLowerCase())?.label,
    [vehicles, filters.brand]
  )
  const chips = activeFilterChips(filters, brandLabel || filters.brand)
  const filterCount = countFilters(filters)

  const validIds = useMemo(() => (data ? new Set(vehicles.map((v) => v.id)) : null), [data, vehicles])
  const compare = useCompare(validIds)

  const setFilter = useCallback(
    (key, value) =>
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev)
          if (value) next.set(key, value)
          else next.delete(key)
          return next
        },
        { replace: true }
      ),
    [setParams]
  )

  // El campo responde al instante; la URL se actualiza al dejar de escribir
  const [searchInput, setSearchInput] = useState(filters.search)
  useEffect(() => setSearchInput(filters.search), [filters.search])
  useEffect(() => {
    if (searchInput === filters.search) return undefined
    const timer = setTimeout(() => setFilter('search', searchInput), SEARCH_DEBOUNCE_MS)
    return () => clearTimeout(timer)
  }, [searchInput, filters.search, setFilter])

  const clearFilters = () => {
    setSearchInput('')
    setParams(sort === 'recent' ? {} : { sort }, { replace: true })
  }

  const summary = isLoading
    ? 'Cargando inventario…'
    : isError
      ? 'Inventario no disponible'
      : `${results.length} ${results.length === 1 ? 'vehículo' : 'vehículos'}`

  const filterPanel = <Filters vehicles={vehicles} filters={filters} onChange={setFilter} />

  return (
    <div className="page inventory">
      <SEO
        title="Inventario de vehículos nuevos y usados"
        description="Jeepetas, sedanes, camionetas y deportivos disponibles en Santo Domingo. Filtra por cuota mensual, precio, marca y año."
        url="/inventario"
      />
      <div className="container">
        <h1 className="inventory__title">Inventario</h1>

        {isError ? (
          <EmptyState
            icon={FiAlertCircle}
            title="No pudimos cargar el inventario"
            message="Revisa tu conexión e inténtalo de nuevo."
            action={{ label: 'Reintentar', onClick: () => refetch() }}
            isError
          />
        ) : (
          <div className="inventory__layout">
            {isWide && (
              <aside className="inventory__filters" aria-label="Filtros">
                {filterPanel}
              </aside>
            )}

            <div className="inventory__main">
              <div className="inventory__tools">
                <div className="inventory__search">
                  <FiSearch aria-hidden="true" />
                  <input
                    type="search"
                    className="input"
                    placeholder="Buscar marca, modelo o año"
                    aria-label="Buscar marca, modelo o año"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    enterKeyHint="search"
                  />
                </div>
                {!isWide && (
                  <button type="button" className="btn btn--outline" onClick={() => setSheetOpen(true)}>
                    <FiSliders aria-hidden="true" />
                    Filtros{filterCount > 0 && ` (${filterCount})`}
                  </button>
                )}
                <div className="inventory__sort">
                  <label htmlFor="inventory-sort" className="sr-only">Ordenar por</label>
                  <select
                    id="inventory-sort"
                    className="select"
                    value={sort}
                    onChange={(e) => setFilter('sort', e.target.value === 'recent' ? '' : e.target.value)}
                  >
                    {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                </div>
              </div>

              <h2 className="sr-only">Resultados</h2>
              <div className="inventory__summary">
                <p className="inventory__count tabular" role="status">{summary}</p>
                {chips.length > 0 && (
                  <ul className="inventory__chips" aria-label="Filtros activos">
                    {chips.map((chip) => (
                      <li key={chip.key}>
                        <button type="button" onClick={() => setFilter(chip.key, '')}>
                          {chip.label}
                          <FiX aria-hidden="true" />
                          <span className="sr-only"> (quitar filtro)</span>
                        </button>
                      </li>
                    ))}
                    <li>
                      <button type="button" className="inventory__clear" onClick={clearFilters}>
                        Limpiar todo
                      </button>
                    </li>
                  </ul>
                )}
              </div>

              {isLoading ? (
                <div className="inventory__grid">
                  {Array.from({ length: 6 }, (_, i) => <VehicleCardSkeleton key={i} />)}
                </div>
              ) : results.length > 0 ? (
                <div className="inventory__grid">
                  {results.map((vehicle) => (
                    <VehicleCard
                      key={vehicle.id}
                      vehicle={vehicle}
                      exchangeRate={data.exchangeRate}
                      sizes="(max-width: 639px) 100vw, (max-width: 1279px) 50vw, 30vw"
                      onCompareToggle={compare.toggle}
                      isComparing={compare.ids.includes(vehicle.id)}
                      compareDisabled={compare.isFull}
                    />
                  ))}
                </div>
              ) : (
                <EmptyState
                  icon={FiSearch}
                  title="Ningún vehículo coincide"
                  message="Quita algún filtro, o dinos qué buscas y te avisamos cuando llegue."
                  action={chips.length ? { label: 'Limpiar filtros', onClick: clearFilters } : undefined}
                  whatsapp={`Hola, busco un vehículo que no veo en la web${filters.search ? `: ${filters.search}` : ''}. ¿Me avisan si llega?`}
                />
              )}

              {data?.demo && <DemoNotice />}
            </div>
          </div>
        )}
      </div>

      {sheetOpen && !isWide && (
        <Dialog className="sheet" label="Filtros" onClose={() => setSheetOpen(false)}>
          <div className="sheet__head">
            <h2>Filtros</h2>
            <button type="button" className="sheet__close" onClick={() => setSheetOpen(false)} aria-label="Cerrar filtros">
              <FiX aria-hidden="true" />
            </button>
          </div>
          <div className="sheet__body">{filterPanel}</div>
          <div className="sheet__foot">
            <button type="button" className="btn btn--outline" onClick={clearFilters} disabled={!chips.length}>
              Limpiar
            </button>
            <button type="button" className="btn btn--primary tabular" onClick={() => setSheetOpen(false)}>
              Ver {summary}
            </button>
          </div>
        </Dialog>
      )}

      {compare.ids.length > 0 && (
        <div className="compare-bar on-dark" role="region" aria-label="Comparación">
          <div className="container">
            <p role="status">
              {compare.ids.length === 1
                ? 'Elige otro para comparar'
                : compare.isFull
                  ? `${MAX_COMPARE} elegidos, es el máximo`
                  : `${compare.ids.length} elegidos`}
            </p>
            <button type="button" className="compare-bar__clear" onClick={compare.clear}>Quitar</button>
            {compare.ids.length > 1 && (
              <Link to={`/comparar?ids=${compare.ids.join(',')}`} className="btn btn--sm btn--primary">
                Comparar
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
