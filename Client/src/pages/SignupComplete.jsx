import { Link, useLocation, Navigate } from 'react-router-dom'

function SignupComplete() {
  const location = useLocation()
  const name = location.state?.name

  if (!location.state) {
    return <Navigate to="/signup" replace />
  }

  return (
    <div className="auth">
      <div className="auth__card complete">
        <div className="complete__icon">✅</div>
        <h1 className="auth__title">Sign Up Complete</h1>
        <p className="auth__subtitle">
          {name ? `Welcome, ${name}! ` : 'Welcome! '}You can start shopping now.
        </p>
        <div className="complete__actions">
          <Link to="/products" className="btn btn--primary">
            Browse Products
          </Link>
          <Link to="/" className="btn btn--outline">
            Go Home
          </Link>
        </div>
      </div>
    </div>
  )
}

export default SignupComplete
