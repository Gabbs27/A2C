import { Suspense } from 'react'
import { Link, Outlet, useNavigate } from 'react-router-dom'
import { FiExternalLink, FiLogOut } from 'react-icons/fi'
import { useAuth } from '../context/AuthContext'
import { LOGO } from './Header'
import { PageLoading } from './Layout'
import './AdminLayout.css'

export default function AdminLayout() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate('/admin/login')
  }

  return (
    <div className="admin">
      <a href="#main-content" className="skip-nav">Saltar al contenido</a>
      <header className="admin__header on-dark">
        <div className="container">
          <Link to="/admin" className="admin__logo" aria-label="Panel de A2C International">
            <img src={LOGO} alt="" />
          </Link>
          <nav aria-label="Panel">
            <Link to="/">
              <FiExternalLink aria-hidden="true" />
              Ver el sitio
            </Link>
            {user && (
              <button type="button" onClick={handleSignOut}>
                <FiLogOut aria-hidden="true" />
                Cerrar sesión
              </button>
            )}
          </nav>
        </div>
      </header>
      <main id="main-content" tabIndex={-1}>
        <Suspense fallback={<PageLoading />}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  )
}
