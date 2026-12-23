import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import SEO from '../../components/SEO'
import './LoginPage.css'

// Mensajes de Supabase llegan en inglés; el panel es en español
const ERROR_TRANSLATIONS = {
  'Invalid login credentials': 'El correo o la contraseña no coinciden. Revísalos e inténtalo de nuevo.',
  'Email not confirmed': 'Tu correo aún no está confirmado. Revisa tu bandeja de entrada.',
  'Too many requests': 'Demasiados intentos. Espera unos minutos e inténtalo de nuevo.',
  'Network request failed': 'No pudimos conectar con el servidor. Revisa tu conexión.',
  'Failed to fetch': 'No pudimos conectar con el servidor. Revisa tu conexión.',
}

const translateError = (message) => {
  if (!message) return 'Ocurrió un error inesperado. Inténtalo de nuevo.'
  const match = Object.keys(ERROR_TRANSLATIONS).find((key) =>
    message.toLowerCase().includes(key.toLowerCase())
  )
  if (match) return ERROR_TRANSLATIONS[match]
  // Los mensajes ya en español (p.ej. backend no configurado) pasan directo
  return /[áéíóúñ¿]| el | la | de /i.test(message)
    ? message
    : 'No pudimos iniciar sesión. Inténtalo de nuevo.'
}

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { user, signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const redirectTo = location.state?.from?.pathname || '/admin'

  useEffect(() => {
    if (user) navigate(redirectTo, { replace: true })
  }, [user, navigate, redirectTo])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setIsSubmitting(true)
    const { error: signInError } = await signIn(email, password)
    if (signInError) {
      setError(translateError(signInError.message))
      setIsSubmitting(false)
    } else {
      navigate(redirectTo, { replace: true })
    }
  }

  return (
    <div className="login">
      <SEO title="Panel de administración" noIndex />
      <div>
        <h1>Entrar al panel</h1>
        <p className="lead">Solo para el equipo de A2C.</p>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="email">Correo electrónico</label>
          <input
            id="email"
            className="input"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="username"
          />
        </div>
        <div className="field">
          <label htmlFor="password">Contraseña</label>
          <input
            id="password"
            className="input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
          />
        </div>
        {error && <p className="notice notice--error" role="alert">{error}</p>}
        <button type="submit" className="btn btn--primary btn--block" disabled={isSubmitting}>
          {isSubmitting ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
    </div>
  )
}
