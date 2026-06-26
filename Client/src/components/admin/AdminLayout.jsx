import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'

export const ADMIN_NAV = [
  { id: 'overview', label: 'Overview', icon: '📊', to: '/admin', state: { section: 'overview' } },
  { id: 'products', label: 'Products', icon: '🛍️', to: '/admin', state: { section: 'products' } },
  { id: 'orders', label: 'Orders', icon: '📦', to: '/admin/orders' },
  { id: 'users', label: 'Users', icon: '👥', to: '/admin', state: { section: 'users' } },
]

function AdminLayout({ activeNav, title, headerMeta, children }) {
  const { user } = useAuth()

  if (!user) {
    return <Navigate to="/login" replace />
  }
  if (user.user_type !== 'admin') {
    return <Navigate to="/" replace />
  }

  return (
    <div className="admin">
      <aside className="admin__sidebar">
        <div className="admin__brand">
          <span className="admin__brand-mark">SM</span>
          <div>
            <p className="admin__brand-title">Shop Mall</p>
            <p className="admin__brand-sub">Admin Console</p>
          </div>
        </div>

        <nav className="admin__nav">
          {ADMIN_NAV.map((item) => {
            const isActive = activeNav === item.id
            const className = `admin__nav-item${isActive ? ' admin__nav-item--active' : ''}`

            return (
              <Link key={item.id} to={item.to} state={item.state} className={className}>
                <span aria-hidden="true">{item.icon}</span>
                {item.label}
              </Link>
            )
          })}
        </nav>

        <div className="admin__sidebar-foot">
          <p className="admin__signed-in">
            Signed in as <strong>{user.name}</strong>
          </p>
          <Link to="/" className="admin-link">
            ← Back to Store
          </Link>
        </div>
      </aside>

      <div className="admin__content">
        <header className="admin__header">
          <div>
            <p className="admin__eyebrow">Shop Mall Demo</p>
            <h1 className="admin__title">{title}</h1>
          </div>
          {headerMeta}
        </header>

        {children}
      </div>
    </div>
  )
}

export default AdminLayout
