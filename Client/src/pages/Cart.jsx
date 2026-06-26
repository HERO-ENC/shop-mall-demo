import { useEffect, useMemo, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { clearCart, getCart, removeCartItem, updateCartItem } from '../api/cart'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { getCategoryLabel } from '../constants/products'
import { formatPrice } from '../utils/formatPrice'
import CartIcon from '../components/CartIcon'

function Cart() {
  const { user, loading: authLoading } = useAuth()
  const { syncCart } = useCart()
  const [cart, setCart] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [message, setMessage] = useState(null)
  const [updatingId, setUpdatingId] = useState(null)

  const loadCart = async () => {
    setError(null)
    try {
      const data = await getCart()
      setCart(data)
      syncCart(data)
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
    loadCart()
  }, [user])

  const subtotal = useMemo(() => {
    if (!cart?.items?.length) return 0
    return cart.items.reduce((sum, item) => {
      const price = item.product?.price || 0
      return sum + price * item.quantity
    }, 0)
  }, [cart])

  if (authLoading || loading) {
    return <p className="state">Loading cart...</p>
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: '/cart' }} replace />
  }

  const handleQuantityChange = async (itemId, quantity) => {
    const qty = Math.max(1, Number(quantity) || 1)
    setUpdatingId(itemId)
    setMessage(null)
    try {
      const data = await updateCartItem(itemId, { quantity: qty })
      setCart(data)
      syncCart(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setUpdatingId(null)
    }
  }

  const handleRemove = async (itemId) => {
    setUpdatingId(itemId)
    setMessage(null)
    try {
      const data = await removeCartItem(itemId)
      setCart(data)
      syncCart(data)
      setMessage('Item removed from your cart.')
    } catch (err) {
      setError(err.message)
    } finally {
      setUpdatingId(null)
    }
  }

  const handleClear = async () => {
    if (!window.confirm('Remove all items from your cart?')) return
    setMessage(null)
    try {
      const data = await clearCart()
      setCart(data)
      syncCart(data)
      setMessage('Your cart is now empty.')
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section className="cart-page">
      <div className="cart-page__head">
        <h1 className="page-title cart-page__title">
          <CartIcon size={22} />
          Your Cart
        </h1>
        {cart?.items?.length > 0 && (
          <button type="button" className="admin-link admin-link--danger" onClick={handleClear}>
            Clear cart
          </button>
        )}
      </div>

      {message && <p className="admin-message admin-message--success">{message}</p>}
      {error && <p className="admin-message admin-message--error">{error}</p>}

      {!cart?.items?.length ? (
        <div className="cart-page__empty">
          <p>Your cart is empty.</p>
          <Link to="/products" className="btn btn--primary">
            Continue Shopping
          </Link>
        </div>
      ) : (
        <>
          <ul className="cart-list">
            {cart.items.map((item) => {
              const product = item.product
              if (!product) return null

              return (
                <li key={item._id} className="cart-item">
                  <Link to={`/products/${product._id}`} className="cart-item__thumb">
                    {product.image ? (
                      <img src={product.image} alt={product.name} />
                    ) : (
                      <span>{product.name?.[0]}</span>
                    )}
                  </Link>

                  <div className="cart-item__info">
                    <Link to={`/products/${product._id}`} className="cart-item__name">
                      {product.name}
                    </Link>
                    <p className="cart-item__meta">
                      {[item.fit, item.color, item.neckSize, item.sleeveLength]
                        .filter(Boolean)
                        .join(' · ') || getCategoryLabel(product.category)}
                    </p>
                    <p className="cart-item__price">{formatPrice(product.price)}</p>
                  </div>

                  <div className="cart-item__actions">
                    <label className="cart-item__qty">
                      <span>Qty</span>
                      <input
                        type="number"
                        min="1"
                        max="99"
                        value={item.quantity}
                        disabled={updatingId === item._id}
                        onChange={(e) => handleQuantityChange(item._id, e.target.value)}
                      />
                    </label>
                    <p className="cart-item__line-total">
                      {formatPrice(product.price * item.quantity)}
                    </p>
                    <button
                      type="button"
                      className="admin-link admin-link--danger"
                      disabled={updatingId === item._id}
                      onClick={() => handleRemove(item._id)}
                    >
                      Remove
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>

          <div className="cart-summary">
            <div className="cart-summary__row">
              <span>Subtotal ({cart.itemCount} items)</span>
              <strong>{formatPrice(subtotal)}</strong>
            </div>
            <p className="cart-summary__note">Shipping and taxes calculated at checkout.</p>
            <div className="cart-summary__actions">
              <Link to="/products" className="btn btn--outline">
                Continue Shopping
              </Link>
              <Link to="/checkout" className="btn btn--primary cart-summary__checkout">
                Proceed to Checkout
              </Link>
            </div>
          </div>
        </>
      )}
    </section>
  )
}

export default Cart
