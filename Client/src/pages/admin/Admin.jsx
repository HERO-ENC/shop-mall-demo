import { useCallback, useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { getProducts } from '../../api/products'
import { getUsers } from '../../api/users'
import { getAllOrders } from '../../api/orders'
import { useAuth } from '../../context/AuthContext'
import AdminLayout from '../../components/admin/AdminLayout'
import AdminOverview from '../../components/admin/AdminOverview'
import AdminProducts from '../../components/admin/AdminProducts'
import AdminUsers from '../../components/admin/AdminUsers'

const TITLES = {
  overview: 'Dashboard',
  products: 'Product Management',
  users: 'User Management',
}

function Admin() {
  const { user } = useAuth()
  const location = useLocation()
  const [section, setSection] = useState(() => location.state?.section || 'overview')
  const [flashMessage, setFlashMessage] = useState(location.state?.message || null)
  const [products, setProducts] = useState([])
  const [users, setUsers] = useState([])
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const loadData = useCallback(async () => {
    setError(null)
    try {
      const [productData, userData, orderData] = await Promise.all([
        getProducts(),
        getUsers(),
        getAllOrders(),
      ])
      setProducts(productData)
      setUsers(userData)
      setOrders(orderData)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  useEffect(() => {
    setSection(location.state?.section || 'overview')
    if (location.state?.message) {
      setFlashMessage(location.state.message)
    }
  }, [location.pathname, location.state])

  return (
    <AdminLayout
      activeNav={section}
      title={TITLES[section] || TITLES.overview}
      headerMeta={
        section === 'users' ? (
          <p className="admin__header-meta">{users.length} registered users</p>
        ) : null
      }
    >
      {loading ? (
        <p className="admin-loading">Loading dashboard...</p>
      ) : error ? (
        <div className="admin-error-box">
          <p>{error}</p>
          <button type="button" className="btn btn--outline" onClick={loadData}>
            Retry
          </button>
        </div>
      ) : (
        <>
          {section === 'overview' && (
            <AdminOverview products={products} users={users} orders={orders} />
          )}
          {section === 'products' && (
            <AdminProducts
              products={products}
              onRefresh={loadData}
              flashMessage={flashMessage}
            />
          )}
          {section === 'users' && (
            <AdminUsers users={users} currentUserId={user._id} onRefresh={loadData} />
          )}
        </>
      )}
    </AdminLayout>
  )
}

export default Admin
