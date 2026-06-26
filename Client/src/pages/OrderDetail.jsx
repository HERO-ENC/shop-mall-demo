import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { cancelOrder, getOrder } from '../api/orders'
import { useAuth } from '../context/AuthContext'
import { getCategoryLabel } from '../constants/products'
import { formatPrice } from '../utils/formatPrice'
import {
  formatAddress,
  formatOrderDate,
  ORDER_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
} from '../utils/orderHelpers'

function OrderDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, loading: authLoading } = useAuth()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [message, setMessage] = useState(null)
  const [cancelling, setCancelling] = useState(false)

  const loadOrder = async () => {
    setError(null)
    try {
      const data = await getOrder(id)
      setOrder(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!user) {
      setLoading(false)
      return
    }
    loadOrder()
  }, [user, id])

  if (authLoading || loading) {
    return <p className="state">Loading order...</p>
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: `/orders/${id}` }} replace />
  }

  if (error) {
    return <p className="state state--error">Error: {error}</p>
  }

  if (!order) return null

  const canCancel = ['pending', 'paid', 'processing'].includes(order.status)
  const addressLines = formatAddress(order.shippingAddress)

  const handleCancel = async () => {
    if (!window.confirm('Cancel this order?')) return
    setCancelling(true)
    setMessage(null)
    try {
      const data = await cancelOrder(order._id)
      setOrder(data)
      setMessage('Order cancelled successfully.')
    } catch (err) {
      setError(err.message)
    } finally {
      setCancelling(false)
    }
  }

  return (
    <section className="order-detail">
      <div className="order-detail__head">
        <div>
          <Link to="/orders" className="order-detail__back">
            ← My Orders
          </Link>
          <h1 className="page-title">{order.orderNumber}</h1>
          <p className="order-detail__date">Placed on {formatOrderDate(order.createdAt)}</p>
        </div>
        <span className={`order-status order-status--${order.status}`}>
          {ORDER_STATUS_LABELS[order.status]}
        </span>
      </div>

      {message && <p className="admin-message admin-message--success">{message}</p>}
      {error && <p className="admin-message admin-message--error">{error}</p>}

      <div className="order-detail__grid">
        <div className="order-detail__main">
          <h2>Items</h2>
          <ul className="order-items">
            {order.items.map((item) => (
              <li key={item._id} className="order-item">
                <Link to={`/products/${item.product}`} className="order-item__thumb">
                  {item.image ? (
                    <img src={item.image} alt={item.name} />
                  ) : (
                    <span>{item.name?.[0]}</span>
                  )}
                </Link>
                <div className="order-item__info">
                  <Link to={`/products/${item.product}`} className="order-item__name">
                    {item.name}
                  </Link>
                  <p className="order-item__meta">
                    {[item.fit, item.color, item.neckSize, item.sleeveLength]
                      .filter(Boolean)
                      .join(' · ') || getCategoryLabel(item.category)}
                  </p>
                  <p className="order-item__qty">Qty {item.quantity} × {formatPrice(item.unitPrice)}</p>
                </div>
                <p className="order-item__total">{formatPrice(item.lineTotal)}</p>
              </li>
            ))}
          </ul>
        </div>

        <aside className="order-detail__sidebar">
          <div className="order-detail__panel">
            <h3>Shipping Address</h3>
            {addressLines.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>

          <div className="order-detail__panel">
            <h3>Payment</h3>
            <p>{PAYMENT_METHOD_LABELS[order.payment?.method] || order.payment?.method}</p>
            <p>Status: {order.payment?.status}</p>
            {order.payment?.transactionId && <p>Ref: {order.payment.transactionId}</p>}
          </div>

          <div className="order-detail__panel order-detail__panel--summary">
            <div className="checkout-summary__row">
              <span>Subtotal</span>
              <span>{formatPrice(order.subtotal)}</span>
            </div>
            <div className="checkout-summary__row">
              <span>Shipping</span>
              <span>{order.shippingFee === 0 ? 'Free' : formatPrice(order.shippingFee)}</span>
            </div>
            {order.discount > 0 && (
              <div className="checkout-summary__row">
                <span>Discount</span>
                <span>-{formatPrice(order.discount)}</span>
              </div>
            )}
            <div className="checkout-summary__row checkout-summary__row--total">
              <strong>Total</strong>
              <strong>{formatPrice(order.total)}</strong>
            </div>
          </div>

          {order.customerNote && (
            <div className="order-detail__panel">
              <h3>Order Note</h3>
              <p>{order.customerNote}</p>
            </div>
          )}

          {canCancel && (
            <button
              type="button"
              className="admin-link admin-link--danger"
              disabled={cancelling}
              onClick={handleCancel}
            >
              Cancel Order
            </button>
          )}

          <button type="button" className="btn btn--outline" onClick={() => navigate('/products')}>
            Continue Shopping
          </button>
        </aside>
      </div>
    </section>
  )
}

export default OrderDetail
