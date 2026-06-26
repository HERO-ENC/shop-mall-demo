import { Outlet, useLocation } from 'react-router-dom'
import Navbar from './Navbar'
import HomeNavbar from './HomeNavbar'

function Layout() {
  const { pathname } = useLocation()
  const isHome = pathname === '/'
  const isCheckout = pathname === '/checkout'
  const isAdmin = pathname.startsWith('/admin')
  const isProductDetail = /^\/products\/[^/]+$/.test(pathname)

  return (
    <div className="app">
      {!isAdmin && !isCheckout && (isHome ? <HomeNavbar /> : <Navbar />)}
      <main
        className={
          isAdmin
            ? 'admin-layout'
            : isCheckout
              ? 'checkout-layout-wrap'
              : `container${isHome ? ' container--home' : ''}${
                  isProductDetail ? ' container--pdp' : ''
                }`
        }
      >
        <Outlet />
      </main>
      {!isAdmin && !isCheckout && (
        <footer className="footer">
          <p>© {new Date().getFullYear()} Shop Mall Demo</p>
        </footer>
      )}
    </div>
  )
}

export default Layout
