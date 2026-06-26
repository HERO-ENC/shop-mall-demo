import { useEffect, useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { clearWishlist, getWishlist, removeWishlistItem } from '../api/wishlist'
import { useAuth } from '../context/AuthContext'
import { getCategoryLabel } from '../constants/products'
import { formatPrice } from '../utils/formatPrice'
import WishlistIcon from '../components/WishlistIcon'

function Wishlist() {
  const { user, loading: authLoading } = useAuth()
  const [wishlist, setWishlist] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [message, setMessage] = useState(null)
  const [updatingId, setUpdatingId] = useState(null)

  const loadWishlist = async () => {
    setError(null)
    try {
      const data = await getWishlist()
      setWishlist(data)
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
    loadWishlist()
  }, [user])

  if (authLoading || loading) {
    return <p className="state">Loading wishlist...</p>
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: '/wishlist' }} replace />
  }

  const handleRemove = async (itemId) => {
    setUpdatingId(itemId)
    setMessage(null)
    try {
      const data = await removeWishlistItem(itemId)
      setWishlist(data)
      setMessage('Item removed from your wishlist.')
    } catch (err) {
      setError(err.message)
    } finally {
      setUpdatingId(null)
    }
  }

  const handleClear = async () => {
    if (!window.confirm('Remove all items from your wishlist?')) return
    setMessage(null)
    try {
      const data = await clearWishlist()
      setWishlist(data)
      setMessage('Your wishlist is now empty.')
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <section className="wishlist-page">
      <div className="wishlist-page__head">
        <h1 className="page-title wishlist-page__title">
          <WishlistIcon size={22} filled />
          Your Wishlist
        </h1>
        {wishlist?.items?.length > 0 && (
          <button type="button" className="admin-link admin-link--danger" onClick={handleClear}>
            Clear wishlist
          </button>
        )}
      </div>

      {message && <p className="admin-message admin-message--success">{message}</p>}
      {error && <p className="admin-message admin-message--error">{error}</p>}

      {!wishlist?.items?.length ? (
        <div className="wishlist-page__empty">
          <p>Your wishlist is empty.</p>
          <Link to="/products" className="btn btn--primary">
            Continue Shopping
          </Link>
        </div>
      ) : (
        <ul className="wishlist-list">
          {wishlist.items.map((item) => {
            const product = item.product
            if (!product) return null

            return (
              <li key={item._id} className="wishlist-item">
                <Link to={`/products/${product._id}`} className="wishlist-item__thumb">
                  {product.image ? (
                    <img src={product.image} alt={product.name} />
                  ) : (
                    <span>{product.name?.[0]}</span>
                  )}
                </Link>

                <div className="wishlist-item__info">
                  <Link to={`/products/${product._id}`} className="wishlist-item__name">
                    {product.name}
                  </Link>
                  <p className="wishlist-item__meta">{getCategoryLabel(product.category)}</p>
                  <p className="wishlist-item__price">{formatPrice(product.price)}</p>
                </div>

                <div className="wishlist-item__actions">
                  <Link to={`/products/${product._id}`} className="btn btn--outline">
                    View Product
                  </Link>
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
      )}
    </section>
  )
}

export default Wishlist
