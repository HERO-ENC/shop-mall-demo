import { useEffect, useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getMe } from '../api/auth'

const toEnglishError = (message = '') => {
  const text = message.toLowerCase()
  if (text.includes('invalid') || text.includes('401') || text.includes('incorrect')) {
    return 'Invalid email or password.'
  }
  if (text.includes('network') || text.includes('failed to fetch')) {
    return 'Unable to connect to the server. Please try again later.'
  }
  return message || 'Login failed. Please try again.'
}

function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const redirectTo = location.state?.from || '/'

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) return

    let active = true
    getMe()
      .then(() => {
        if (active) navigate('/', { replace: true })
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [navigate])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)

    if (!form.email.trim() || !form.password) {
      setError('Please enter both email and password.')
      return
    }

    setSubmitting(true)
    try {
      const data = await login({ email: form.email.trim(), password: form.password })
      setSuccess(
        `${data.data?.name ? `${data.data.name}, ` : ''}login successful! Redirecting...`
      )
      setTimeout(() => navigate(redirectTo, { replace: true }), 1200)
    } catch (err) {
      setError(toEnglishError(err.message))
      setSubmitting(false)
    }
  }

  return (
    <div className="login">
      <aside className="login__hero">
        <div className="login__hero-overlay">
          <p className="login__hero-eyebrow">STYLE CLUB</p>
          <h2 className="login__hero-title">Welcome to the Style Club</h2>
          <p className="login__hero-sub">Perfect Fit. Perfect Rewards.</p>
        </div>
      </aside>

      <section className="login__panel">
        <form className="login__form" onSubmit={handleSubmit} noValidate>
          <h1 className="login__title">Sign In</h1>
          <p className="login__subtitle">Sign in to your account</p>

          <div className="field">
            <label htmlFor="email">Email</label>
            <div className="input">
              <input
                id="email"
                name="email"
                type="email"
                placeholder="your@email.com"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="password">Password</label>
            <div className="input">
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                value={form.password}
                onChange={handleChange}
                autoComplete="current-password"
              />
              <button
                type="button"
                className="input__toggle"
                onClick={() => setShowPassword((v) => !v)}
                aria-label="Toggle password visibility"
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
          </div>

          {error && <p className="auth__error">{error}</p>}
          {success && <p className="auth__success">{success}</p>}

          <button
            type="submit"
            className="btn btn--primary login__submit"
            disabled={submitting || !!success}
          >
            {success ? 'Done' : submitting ? 'Signing in...' : 'Sign In'}
          </button>

          <div className="login__links">
            <a href="#" onClick={(e) => e.preventDefault()}>
              Forgot your password?
            </a>
            <span className="login__divider">|</span>
            <Link to="/signup">Create account</Link>
          </div>
        </form>
      </section>
    </div>
  )
}

export default Login
