import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import Header from './Header'
import Footer from './Footer'
import MobileBar from './MobileBar'

export const PageLoading = ({ label = 'Cargando…' }) => (
  <div className="loading" role="status">
    <div className="spinner" />
    <p>{label}</p>
  </div>
)

export default function Layout() {
  return (
    <>
      <a href="#main-content" className="skip-nav">Saltar al contenido</a>
      <Header />
      <main id="main-content" tabIndex={-1}>
        <Suspense fallback={<PageLoading />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <MobileBar />
    </>
  )
}
