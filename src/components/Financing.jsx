import { useInventory } from '../hooks/useInventory'
import { FINANCING } from '../lib/siteConfig'
import FinanceCalculator from './FinanceCalculator'

export default function Financing() {
  const { data } = useInventory()

  return (
    <section className="section section--silver" id="financiamiento" aria-labelledby="financing-title">
      <div className="container">
        <div className="section__head">
          <h2 id="financing-title">Calcula tu cuota antes de venir</h2>
          <p className="lead">
            Trabajamos con bancos aliados e inicial desde el {FINANCING.downPct}%.
            Prueba números y mándanos el plan que te convenga.
          </p>
        </div>
        <FinanceCalculator exchangeRate={data?.exchangeRate} />
      </div>
    </section>
  )
}
