import { Link } from 'react-router-dom'

function NotFound() {
  return (
    <section className="state">
      <h2>404</h2>
      <p>Page not found.</p>
      <Link to="/" className="btn btn--primary">
        Go Home
      </Link>
    </section>
  )
}

export default NotFound
