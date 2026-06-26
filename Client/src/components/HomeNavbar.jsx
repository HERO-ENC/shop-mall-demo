import { NavLink, Link } from 'react-router-dom'
import NavbarAuth from './NavbarAuth'

function HomeNavbar() {
  return (
    <header className="home-navbar">
      <div className="home-navbar__promo">
        Join now for 20% off your first order · Free shipping on orders over $199
      </div>

      <div className="container home-navbar__inner">
        <Link to="/" className="home-navbar__brand">
          SHOP MALL
        </Link>

        <nav className="home-navbar__nav">
          <NavLink to="/products">Shop</NavLink>
          <NavLink to="/products">New Arrivals</NavLink>
          <NavLink to="/signup">Style Club</NavLink>
          <NavbarAuth />
        </nav>
      </div>
    </header>
  )
}

export default HomeNavbar
