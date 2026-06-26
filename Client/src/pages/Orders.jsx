import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { getMyOrders } from '../api/orders'
import { useAuth } from '../context/AuthContext'
import { formatPrice } from '../utils/formatPrice'
import {
  formatOrderDate,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_TABS,
} from '../utils/orderHelpers'

function Orders() {
  const { user, loading: authLoading } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeTab, setActiveTab] = useState('all')

  useEffect(() => {
    if (!user) {
      setLoading(false)
      return
    }
    getMyOrders()
      .then(setOrders)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [user])

  const statusCounts = useMemo(() => {
    const counts = { all: orders.length }
    for (const order of orders) {
      counts[order.status] = (counts[order.status] || 0) + 1
    }
    return counts
  }, [orders])

  const filteredOrders = useMemo(() => {
    if (activeTab === 'all') return orders
    return orders.filter((order) => order.status === activeTab)
  }, [orders, activeTab])

  const activeTabLabel =
    ORDER_STATUS_TABS.find((tab) => tab.id === activeTab)?.label ?? 'All'

  if (authLoading || loading) {
    return <p className="state">Loading orders...</p>
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: '/orders' }} replace />
  }

  return (
    <section className="orders-page">
      <h1 className="page-title">My Orders</h1>

      {orders.length > 0 && (
        <div className="orders-tabs" role="tablist" aria-label="Filter orders by status">
          {ORDER_STATUS_TABS.map((tab) => {
            const count = statusCounts[tab.id] || 0
            const isActive = activeTab === tab.id

            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`orders-tabs__tab${isActive ? ' orders-tabs__tab--active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                {tab.label}
                <span className="orders-tabs__count">{count}</span>
              </button>
            )
          })}
        </div>
      )}

      {error && <p className="admin-message admin-message--error">{error}</p>}

      {!orders.length ? (
        <div className="orders-page__empty">
          <p>You have not placed any orders yet.</p>
          <Link to="/products" className="btn btn--primary">
            Start Shopping
          </Link>
        </div>
      ) : !filteredOrders.length ? (
        <div className="orders-page__empty">
          <p>No {activeTabLabel.toLowerCase()} orders.</p>
          <button
            type="button"
            className="btn btn--outline"
            onClick={() => setActiveTab('all')}
          >
            View all orders
          </button>
        </div>
      ) : (
        <ul className="orders-list">
          {filteredOrders.map((order) => (
            <li key={order._id} className="orders-list__item">
              <div className="orders-list__head">
                <div>
                  <Link to={`/orders/${order._id}`} className="orders-list__number">
                    {order.orderNumber}
                  </Link>
                  <p className="orders-list__date">{formatOrderDate(order.createdAt)}</p>
                </div>
                <span className={`order-status order-status--${order.status}`}>
                  {ORDER_STATUS_LABELS[order.status]}
                </span>
              </div>
              <div className="orders-list__meta">
                <span>
                  {order.itemCount ?? order.items?.reduce((s, i) => s + i.quantity, 0)} items
                </span>
                <strong>{formatPrice(order.total)}</strong>
              </div>
              <Link to={`/orders/${order._id}`} className="admin-link">
                View details →
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default Orders
