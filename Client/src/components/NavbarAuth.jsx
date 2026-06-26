import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import CartIcon from './CartIcon'
import WishlistIcon from './WishlistIcon'

function NavbarAuth() {
  const { user, logout } = useAuth()
  const { itemCount } = useCart()
  const navigate = useNavigate()
  const isAdmin = user?.user_type === 'admin'

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  if (user) {
    return (
      <>
        <NavLink to="/wishlist" className="navbar__wishlist">
          <WishlistIcon />
          Wishlist
        </NavLink>
        <NavLink to="/cart" className="navbar__cart">
          <span className="navbar__cart-icon-wrap">
            <CartIcon />
            {itemCount > 0 && (
              <span className="navbar__cart-badge" aria-label={`${itemCount} items in cart`}>
                {itemCount}
              </span>
            )}
          </span>
          Cart
        </NavLink>
        <NavLink to="/orders" className="navbar__orders">
          Orders
        </NavLink>
        {isAdmin && (
          <NavLink to="/admin" className="navbar__admin">
            Admin
          </NavLink>
        )}
        <span className="navbar__welcome">
          Welcome, <strong>{user.name}</strong>
        </span>
        <button type="button" className="navbar__logout" onClick={handleLogout}>
          Logout
        </button>
      </>
    )
  }

  return (
    <>
      <NavLink to="/login" state={{ from: '/wishlist' }} className="navbar__wishlist">
        <WishlistIcon />
        Wishlist
      </NavLink>
      <NavLink to="/login" className="navbar__login">
        Login
      </NavLink>
      <NavLink to="/signup">Sign Up</NavLink>
    </>
  )
}

export default NavbarAuth
