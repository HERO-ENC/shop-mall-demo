import { useEffect, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { getOrder } from '../api/orders'
import { useAuth } from '../context/AuthContext'
import { formatPrice } from '../utils/formatPrice'
import { formatOrderDate, ORDER_STATUS_LABELS } from '../utils/orderHelpers'

function OrderComplete() {
  const { id } = useParams()
  const { user, loading: authLoading } = useAuth()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!user) {
      setLoading(false)
      return
    }
    getOrder(id)
      .then(setOrder)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [user, id])

  if (authLoading || loading) {
    return <p className="state">Loading order...</p>
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: `/orders/complete/${id}` }} replace />
  }

  if (error) {
    return <p className="state state--error">Error: {error}</p>
  }

  if (!order) return null

  return (
    <section className="order-complete">
      <div className="order-complete__card">
        <p className="order-complete__eyebrow">Thank you!</p>
        <h1 className="page-title">Your order is confirmed</h1>
        <p className="order-complete__lead">
          Order <strong>{order.orderNumber}</strong> was placed on {formatOrderDate(order.createdAt)}.
        </p>
        <p className="order-complete__status">
          Status: <span className={`order-status order-status--${order.status}`}>{ORDER_STATUS_LABELS[order.status]}</span>
        </p>
        <p className="order-complete__total">Total paid: {formatPrice(order.total)}</p>
        <div className="order-complete__actions">
          <Link to={`/orders/${order._id}`} className="btn btn--primary">
            View Order Details
          </Link>
          <Link to="/orders" className="btn btn--outline">
            My Orders
          </Link>
          <Link to="/products" className="btn btn--outline">
            Continue Shopping
          </Link>
        </div>
      </div>
    </section>
  )
}

export default OrderComplete
