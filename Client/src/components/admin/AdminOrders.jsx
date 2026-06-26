import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { getAllOrders, updateOrderStatus } from '../../api/orders'
import { formatPrice } from '../../utils/formatPrice'
import {
  formatOrderDate,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_TABS,
} from '../../utils/orderHelpers'

const PAGE_SIZE = 10
const STATUS_OPTIONS = Object.keys(ORDER_STATUS_LABELS)

function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [message, setMessage] = useState(null)
  const [activeTab, setActiveTab] = useState('all')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [updatingId, setUpdatingId] = useState(null)

  const loadOrders = async () => {
    setError(null)
    try {
      const data = await getAllOrders()
      setOrders(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadOrders()
  }, [])

  const statusCounts = useMemo(() => {
    const counts = { all: orders.length }
    for (const order of orders) {
      counts[order.status] = (counts[order.status] || 0) + 1
    }
    return counts
  }, [orders])

  const filtered = useMemo(() => {
    let list = orders
    if (activeTab !== 'all') {
      list = list.filter((order) => order.status === activeTab)
    }

    const q = search.trim().toLowerCase()
    if (!q) return list

    return list.filter(
      (order) =>
        order.orderNumber?.toLowerCase().includes(q) ||
        order.user?.name?.toLowerCase().includes(q) ||
        order.user?.email?.toLowerCase().includes(q)
    )
  }, [orders, activeTab, search])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))
  const paginated = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE
    return filtered.slice(start, start + PAGE_SIZE)
  }, [filtered, page])

  useEffect(() => {
    setPage(1)
  }, [search, activeTab])

  useEffect(() => {
    if (page > totalPages) setPage(totalPages)
  }, [page, totalPages])

  const handleStatusChange = async (orderId, status) => {
    setUpdatingId(orderId)
    setMessage(null)
    try {
      await updateOrderStatus(orderId, status)
      setMessage('Order status updated.')
      await loadOrders()
    } catch (err) {
      setError(err.message)
    } finally {
      setUpdatingId(null)
    }
  }

  if (loading) {
    return <p className="admin-loading">Loading orders...</p>
  }

  return (
    <div className="admin-orders">
      <div className="admin-orders__summary">
        <p>
          <strong>{orders.length}</strong> total orders
          {filtered.length !== orders.length && (
            <span className="admin-orders__summary-muted">
              {' '}
              · showing {filtered.length}
            </span>
          )}
        </p>
      </div>

      <div className="orders-tabs orders-tabs--admin" role="tablist" aria-label="Filter orders by status">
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

      <div className="admin-toolbar">
        <input
          type="search"
          className="admin-search"
          placeholder="Search by order #, customer..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {message && <p className="admin-message admin-message--success">{message}</p>}
      {error && <p className="admin-message admin-message--error">{error}</p>}

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Order</th>
              <th>Customer</th>
              <th>Items</th>
              <th>Total</th>
              <th>Status</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginated.length === 0 ? (
              <tr>
                <td colSpan={7} className="admin-table__empty">
                  No orders found.
                </td>
              </tr>
            ) : (
              paginated.map((order) => (
                <tr key={order._id}>
                  <td>
                    <strong>{order.orderNumber}</strong>
                  </td>
                  <td>
                    <p className="admin-table__primary">{order.user?.name || '—'}</p>
                    <p className="admin-table__muted">{order.user?.email}</p>
                  </td>
                  <td>{order.itemCount ?? order.items?.reduce((s, i) => s + i.quantity, 0)}</td>
                  <td>{formatPrice(order.total)}</td>
                  <td>
                    <select
                      className="admin-select admin-select--inline"
                      value={order.status}
                      disabled={updatingId === order._id}
                      onChange={(e) => handleStatusChange(order._id, e.target.value)}
                    >
                      {STATUS_OPTIONS.map((status) => (
                        <option key={status} value={status}>
                          {ORDER_STATUS_LABELS[status]}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>{formatOrderDate(order.createdAt)}</td>
                  <td>
                    <Link to={`/orders/${order._id}`} className="admin-link">
                      View
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {filtered.length > PAGE_SIZE && (
        <div className="admin-pagination">
          <button
            type="button"
            className="btn btn--outline"
            disabled={page <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </button>
          <span>
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            className="btn btn--outline"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  )
}

export default AdminOrders
