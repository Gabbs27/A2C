import Finder from './Finder'
import './Hero.css'

const BASE = import.meta.env.BASE_URL

export default function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__stage">
        <picture>
          <source media="(max-width: 767px)" srcSet={`${BASE}hero/portada-movil.webp`} />
          <img
            className="hero__photo"
            src={`${BASE}hero/portada.webp`}
            srcSet={`${BASE}hero/portada-1080.webp 1080w, ${BASE}hero/portada.webp 1600w`}
            sizes="100vw"
            alt="Mercedes-AMG GT R gris mate con detalles en amarillo"
            width="1600"
            height="1067"
            fetchpriority="high"
          />
        </picture>
        <div className="container hero__copy">
          <h1 id="hero-title">Busca tu carro por lo que quieres pagar al mes</h1>
          <p className="lead">
            Vehículos nuevos y usados en Santo Domingo, inspeccionados y con
            historial verificado.
          </p>
        </div>
      </div>
      <div className="container hero__finder">
        <Finder />
      </div>
    </section>
  )
}
