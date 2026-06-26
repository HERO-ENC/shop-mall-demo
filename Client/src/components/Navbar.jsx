import { NavLink, Link } from 'react-router-dom'
import NavbarAuth from './NavbarAuth'

function Navbar() {
  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <Link to="/" className="navbar__brand">
          🛍️ Shop Mall
        </Link>
        <nav className="navbar__nav">
          <NavLink to="/" end>
            Home
          </NavLink>
          <NavLink to="/products">Products</NavLink>
          <NavbarAuth />
        </nav>
      </div>
    </header>
  )
}

export default Navbar
