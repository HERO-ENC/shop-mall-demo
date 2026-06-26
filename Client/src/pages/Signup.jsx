import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createUser } from '../api/users'

const initialForm = {
  name: '',
  email: '',
  password: '',
  confirmPassword: '',
  adminCode: '',
}

const initialAgree = {
  terms: false,
  privacy: false,
  marketing: false,
}

const PASSWORD_RULE = /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/

const toEnglishError = (message = '') => {
  const text = message.toLowerCase()
  if (text.includes('already exists') || text.includes('duplicate')) {
    return 'This email is already registered. Please use a different email.'
  }
  if (text.includes('valid email')) {
    return 'Please enter a valid email address.'
  }
  if (text.includes('admin') && text.includes('code')) {
    return 'Invalid admin signup code.'
  }
  if (text.includes('network') || text.includes('failed to fetch')) {
    return 'Unable to connect to the server. Please try again later.'
  }
  return message || 'Sign up failed. Please try again.'
}

function Signup() {
  const navigate = useNavigate()
  const [form, setForm] = useState(initialForm)
  const [agree, setAgree] = useState(initialAgree)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const allAgreed = agree.terms && agree.privacy && agree.marketing

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const toggleAll = (e) => {
    const checked = e.target.checked
    setAgree({ terms: checked, privacy: checked, marketing: checked })
  }

  const toggleOne = (key) => (e) => {
    setAgree((prev) => ({ ...prev, [key]: e.target.checked }))
  }

  const validate = () => {
    if (!form.name.trim()) {
      return 'Please enter your name.'
    }
    if (!form.email.trim()) {
      return 'Please enter your email.'
    }
    if (!PASSWORD_RULE.test(form.password)) {
      return 'Password must be at least 8 characters and include letters, numbers, and symbols.'
    }
    if (form.password !== form.confirmPassword) {
      return 'Passwords do not match.'
    }
    if (!agree.terms || !agree.privacy) {
      return 'Please agree to the required terms.'
    }
    return null
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)

    const message = validate()
    if (message) {
      setError(message)
      return
    }

    setSubmitting(true)
    try {
      const name = form.name.trim()
      const payload = {
        name,
        email: form.email.trim(),
        password: form.password,
        user_type: form.adminCode.trim() ? 'admin' : 'customer',
      }
      if (form.adminCode.trim()) {
        payload.adminSecret = form.adminCode.trim()
      }
      await createUser(payload)
      navigate('/signup/complete', { state: { name } })
    } catch (err) {
      setError(toEnglishError(err.message))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth">
      <form className="auth__card" onSubmit={handleSubmit} noValidate>
        <h1 className="auth__title">Sign Up</h1>
        <p className="auth__subtitle">Create an account and start shopping</p>

        <div className="field">
          <label htmlFor="name">Name</label>
          <div className="input">
            <span className="input__icon">👤</span>
            <input
              id="name"
              name="name"
              placeholder="Your name"
              value={form.name}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="field">
          <label htmlFor="email">Email</label>
          <div className="input">
            <span className="input__icon">✉️</span>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="your@email.com"
              value={form.email}
              onChange={handleChange}
            />
          </div>
        </div>

        <div className="field">
          <label htmlFor="password">Password</label>
          <div className="input">
            <span className="input__icon">🔒</span>
            <input
              id="password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              value={form.password}
              onChange={handleChange}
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
          <p className="field__hint">At least 8 characters with letters, numbers, and symbols</p>
        </div>

        <div className="field">
          <label htmlFor="confirmPassword">Confirm Password</label>
          <div className="input">
            <span className="input__icon">🔒</span>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type={showConfirm ? 'text' : 'password'}
              placeholder="Re-enter your password"
              value={form.confirmPassword}
              onChange={handleChange}
            />
            <button
              type="button"
              className="input__toggle"
              onClick={() => setShowConfirm((v) => !v)}
              aria-label="Toggle confirm password visibility"
            >
              {showConfirm ? '🙈' : '👁️'}
            </button>
          </div>
        </div>

        <div className="field">
          <label htmlFor="adminCode">Admin Signup Code (optional)</label>
          <div className="input">
            <input
              id="adminCode"
              name="adminCode"
              type="password"
              placeholder="Enter only for admin accounts"
              value={form.adminCode}
              onChange={handleChange}
            />
          </div>
          <p className="field__hint">
            Leave blank for regular customers. Enter the invite code only for admin accounts.
          </p>
        </div>

        <hr className="auth__divider" />

        <label className="agree agree--all">
          <input type="checkbox" checked={allAgreed} onChange={toggleAll} />
          <span>Agree to all</span>
        </label>

        <div className="agree__group">
          <label className="agree">
            <input type="checkbox" checked={agree.terms} onChange={toggleOne('terms')} />
            <span>Terms of Service (required)</span>
            <a className="agree__view" href="#" onClick={(e) => e.preventDefault()}>
              View
            </a>
          </label>
          <label className="agree">
            <input type="checkbox" checked={agree.privacy} onChange={toggleOne('privacy')} />
            <span>Privacy Policy (required)</span>
            <a className="agree__view" href="#" onClick={(e) => e.preventDefault()}>
              View
            </a>
          </label>
          <label className="agree">
            <input type="checkbox" checked={agree.marketing} onChange={toggleOne('marketing')} />
            <span>Marketing communications (optional)</span>
          </label>
        </div>

        {error && <p className="auth__error">{error}</p>}

        <button type="submit" className="btn btn--primary auth__submit" disabled={submitting}>
          {submitting ? 'Processing...' : 'Sign Up'}
        </button>
      </form>
    </div>
  )
}

export default Signup
