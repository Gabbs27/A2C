import { Component } from 'react'

export default class ErrorBoundary extends Component {
  state = { hasError: false }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    console.error('[ErrorBoundary]', error, info)
  }

  render() {
    if (!this.state.hasError) return this.props.children

    return (
      <main className="page" role="alert">
        <div className="container crash">
          <h1>No pudimos mostrar esta página</h1>
          <p className="lead">Recárgala para intentarlo de nuevo, o vuelve al inicio.</p>
          <div>
            <button type="button" className="btn btn--primary" onClick={() => window.location.reload()}>
              Recargar
            </button>
            {/* <a> nativo: este boundary envuelve al Router, Link fallaría */}
            <a href={import.meta.env.BASE_URL} className="btn btn--outline">Ir al inicio</a>
          </div>
        </div>
      </main>
    )
  }
}
