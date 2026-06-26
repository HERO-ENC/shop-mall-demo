import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { addCartItem } from '../api/cart'
import { addWishlistItem } from '../api/wishlist'
import { getProduct } from '../api/products'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { getCategoryLabel } from '../constants/products'
import { formatPrice } from '../utils/formatPrice'

const FITS = ['Classic', 'Slim', 'Extra Slim']
const NECK_SIZES = ['14', '14.5', '15', '15.5', '16', '16.5', '17']
const SLEEVE_LENGTHS = ['32/33', '34/35', '36/37']

const COLOR_SWATCHES = [
  { id: 'sky', label: 'Sky Blue', color: '#8eb4d4' },
  { id: 'white', label: 'White', color: '#f5f5f0' },
  { id: 'navy', label: 'Navy', color: '#1e2a44' },
]

function ProductDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { syncCart } = useCart()
  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [fit, setFit] = useState('Classic')
  const [color, setColor] = useState(COLOR_SWATCHES[0].id)
  const [neck, setNeck] = useState('15.5')
  const [sleeve, setSleeve] = useState('34/35')
  const [quantity, setQuantity] = useState(1)
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [adding, setAdding] = useState(false)
  const [bagMessage, setBagMessage] = useState(null)
  const [bagError, setBagError] = useState(null)
  const [addingToWishlist, setAddingToWishlist] = useState(false)
  const [wishlistMessage, setWishlistMessage] = useState(null)
  const [wishlistError, setWishlistError] = useState(null)

  useEffect(() => {
    let active = true
    getProduct(id)
      .then((data) => {
        if (active) setProduct(data)
      })
      .catch((err) => {
        if (active) setError(err.message)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [id])

  if (loading) return <p className="state">Loading...</p>
  if (error) return <p className="state state--error">Error: {error}</p>
  if (!product) return null

  const categoryLabel = getCategoryLabel(product.category)

  const handleAddToBag = async () => {
    if (!user) {
      navigate('/login', { state: { from: `/products/${id}` } })
      return
    }

    setAdding(true)
    setBagError(null)
    setBagMessage(null)
    try {
      const cart = await addCartItem({
        product: product._id,
        quantity,
        fit,
        color,
        neckSize: neck,
        sleeveLength: sleeve,
      })
      syncCart(cart)
      setBagMessage('Added to your cart.')
    } catch (err) {
      setBagError(err.message)
    } finally {
      setAdding(false)
    }
  }

  const handleAddToWishlist = async () => {
    if (!user) {
      navigate('/login', { state: { from: `/products/${id}` } })
      return
    }

    setAddingToWishlist(true)
    setWishlistError(null)
    setWishlistMessage(null)
    try {
      await addWishlistItem(product._id)
      setWishlistMessage('Added to your wishlist.')
    } catch (err) {
      setWishlistError(err.message)
    } finally {
      setAddingToWishlist(false)
    }
  }

  return (
    <article className="pdp">
      <nav className="pdp__breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span aria-hidden="true">/</span>
        <Link to="/products">{categoryLabel}</Link>
        <span aria-hidden="true">/</span>
        <span className="pdp__breadcrumb-current">{product.name}</span>
      </nav>

      <div className="pdp__gallery">
        <button type="button" className="pdp__gallery-nav" aria-label="Previous image" disabled>
          ‹
        </button>
        <div className="pdp__image-wrap">
          {product.image ? (
            <img src={product.image} alt={product.name} className="pdp__image" />
          ) : (
            <div className="pdp__image-placeholder">{product.name?.[0] ?? '?'}</div>
          )}
        </div>
        <button type="button" className="pdp__gallery-nav" aria-label="Next image" disabled>
          ›
        </button>
      </div>

      <div className="pdp__body">
        <div className="pdp__rating" aria-label="4.5 out of 5 stars">
          <span className="pdp__stars">★★★★☆</span>
          <span className="pdp__review-count">(128)</span>
        </div>

        <h1 className="pdp__title">{product.name}</h1>
        <p className="pdp__price">{formatPrice(product.price)}</p>

        <div className="pdp__field">
          <span className="pdp__label">Color</span>
          <div className="pdp__swatches">
            {COLOR_SWATCHES.map((swatch) => (
              <button
                key={swatch.id}
                type="button"
                className={`pdp__swatch${color === swatch.id ? ' pdp__swatch--active' : ''}`}
                style={{ backgroundColor: swatch.color }}
                aria-label={swatch.label}
                onClick={() => setColor(swatch.id)}
              />
            ))}
          </div>
        </div>

        <div className="pdp__field">
          <span className="pdp__label">Fit</span>
          <div className="pdp__fits">
            {FITS.map((option) => (
              <button
                key={option}
                type="button"
                className={`pdp__fit${fit === option ? ' pdp__fit--active' : ''}`}
                onClick={() => setFit(option)}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        <div className="pdp__size-row">
          <label className="pdp__select-field">
            <span>Neck Size</span>
            <select value={neck} onChange={(e) => setNeck(e.target.value)}>
              {NECK_SIZES.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
          <label className="pdp__select-field">
            <span>Sleeve Length</span>
            <select value={sleeve} onChange={(e) => setSleeve(e.target.value)}>
              {SLEEVE_LENGTHS.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="pdp__select-field pdp__select-field--qty">
          <span>Quantity</span>
          <input
            type="number"
            min="1"
            max="99"
            value={quantity}
            onChange={(e) => setQuantity(Math.max(1, Number(e.target.value) || 1))}
          />
        </label>

        {bagMessage && (
          <p className="pdp__bag-message pdp__bag-message--success">
            {bagMessage}{' '}
            <Link to="/cart">View cart</Link>
          </p>
        )}
        {bagError && <p className="pdp__bag-message pdp__bag-message--error">{bagError}</p>}

        <button
          type="button"
          className="pdp__add-bag"
          onClick={handleAddToBag}
          disabled={adding}
        >
          {adding ? 'Adding...' : 'Add to Cart'}
        </button>
        {wishlistMessage && (
          <p className="pdp__bag-message pdp__bag-message--success">
            {wishlistMessage}{' '}
            <Link to="/wishlist">View wishlist</Link>
          </p>
        )}
        {wishlistError && (
          <p className="pdp__bag-message pdp__bag-message--error">{wishlistError}</p>
        )}
        <button
          type="button"
          className="pdp__wishlist"
          onClick={handleAddToWishlist}
          disabled={addingToWishlist}
        >
          {addingToWishlist ? 'Adding...' : 'Add to Wishlist'}
        </button>

        <div className="pdp__quick-links">
          <button type="button">Size Guide</button>
          <button type="button">Shipping &amp; Returns</button>
          <button type="button" onClick={() => setDetailsOpen((v) => !v)}>
            Product Details {detailsOpen ? '−' : '+'}
          </button>
        </div>

        {detailsOpen && (
          <div className="pdp__details-panel">
            <p>{product.description || 'No description available.'}</p>
            {product.sku && <p className="pdp__sku">SKU: {product.sku}</p>}
          </div>
        )}
      </div>

      <section className="pdp__measure">
        <h2>How to Measure</h2>
        <div className="pdp__measure-grid">
          <div className="pdp__measure-video">
            <span>Fit Guide</span>
          </div>
          <ul className="pdp__measure-list">
            <li>Neck Measurement</li>
            <li>Sleeve Measurement</li>
            <li>Chest Measurement</li>
            <li>Waist Measurement</li>
          </ul>
        </div>
      </section>

      <section className="pdp__members">
        <p className="pdp__members-eyebrow">MEMBERS GET MORE</p>
        <h3>Join Style Club for exclusive rewards</h3>
        <p>Earn points on every purchase and enjoy members-only offers.</p>
        <Link to="/signup" className="btn btn--dark">
          Join Now
        </Link>
      </section>

      <section className="pdp__reviews">
        <div className="pdp__reviews-head">
          <h2>Customer Reviews</h2>
          <button type="button" className="btn btn--outline">
            Write a Review
          </button>
        </div>
        <p className="pdp__reviews-empty">No reviews yet. Be the first to share your thoughts.</p>
      </section>
    </article>
  )
}

export default ProductDetail
