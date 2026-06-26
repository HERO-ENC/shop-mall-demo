import { useCallback, useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { createProduct, getProduct, updateProduct } from '../../api/products'
import { useAuth } from '../../context/AuthContext'
import { CATEGORY_OPTIONS, PRODUCT_CATEGORIES } from '../../constants/products'
import { useCloudinaryWidget } from '../../hooks/useCloudinaryWidget'

const emptyForm = () => ({
  sku: '',
  name: '',
  description: '',
  price: '',
  category: PRODUCT_CATEGORIES[0],
  image: '',
})

function AdminProductForm() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const { user } = useAuth()

  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const handleImageUpload = useCallback((url) => {
    setForm((prev) => ({ ...prev, image: url }))
    setError(null)
  }, [])

  const { openWidget, ready, configured, loadError, cloudName } =
    useCloudinaryWidget(handleImageUpload)

  useEffect(() => {
    if (!isEdit) return

    let active = true
    getProduct(id)
      .then((product) => {
        if (!active) return
        setForm({
          sku: product.sku || '',
          name: product.name || '',
          description: product.description || '',
          price: String(product.price ?? ''),
          category: product.category || PRODUCT_CATEGORIES[0],
          image: product.image || '',
        })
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
  }, [id, isEdit])

  if (!user) {
    return <Navigate to="/login" replace />
  }
  if (user.user_type !== 'admin') {
    return <Navigate to="/" replace />
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleCategory = (value) => {
    setForm((prev) => ({ ...prev, category: value }))
  }

  const handleRemoveImage = () => {
    setForm((prev) => ({ ...prev, image: '' }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const payload = {
      sku: form.sku.trim(),
      name: form.name.trim(),
      description: form.description.trim(),
      price: Number(form.price),
      category: form.category,
      image: form.image.trim(),
    }

    if (!payload.sku || !payload.name || !payload.image) {
      setError('SKU, product name, and image are required.')
      return
    }
    if (Number.isNaN(payload.price) || payload.price < 0) {
      setError('Enter a valid price.')
      return
    }

    setSaving(true)
    setError(null)
    try {
      if (isEdit) {
        await updateProduct(id, payload)
      } else {
        await createProduct(payload)
      }
      navigate('/admin', {
        state: {
          section: 'products',
          message: isEdit ? 'Product updated successfully.' : 'Product created successfully.',
        },
      })
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <p className="catalog-form__loading">Loading product...</p>
  }

  return (
    <div className="catalog-form-page">
      <div className="catalog-form-page__promo">
        Shop Mall · Men&apos;s Catalog · Free shipping on orders $199+
      </div>

      <div className="catalog-form">
        <aside className="catalog-form__hero">
          <div className="catalog-form__hero-overlay">
            <p className="catalog-form__eyebrow">DRESS LIKE YOU MEAN IT</p>
            <h1 className="catalog-form__title">
              {isEdit ? 'Update Your Collection' : 'Register a New Item'}
            </h1>
            <p className="catalog-form__subtitle">
              Curate the Shop Mall catalog with the same attention to fit, fabric, and finish
              that defines a premium menswear experience.
            </p>

            <ul className="catalog-form__features">
              <li>Unique SKU for every piece</li>
              <li>Category-ready for storefront browsing</li>
              <li>Cloudinary image preview before publishing</li>
            </ul>

            {form.image ? (
              <div className="catalog-form__preview">
                <img src={form.image} alt={form.name || 'Product preview'} />
                {form.name && <p>{form.name}</p>}
              </div>
            ) : (
              <div className="catalog-form__preview catalog-form__preview--empty">
                <span>Upload an image to see preview</span>
              </div>
            )}
          </div>
        </aside>

        <section className="catalog-form__panel">
          <Link to="/admin" state={{ section: 'products' }} className="catalog-form__back">
            ← Back to Admin
          </Link>

          <div className="catalog-form__intro">
            <p className="catalog-form__intro-eyebrow">CATALOG MANAGEMENT</p>
            <h2>{isEdit ? 'Edit Product Details' : 'New Product Registration'}</h2>
            <p>Fields marked required must be completed before saving to the catalog.</p>
          </div>

          {error && <p className="catalog-form__error">{error}</p>}

          <form className="catalog-form__form" onSubmit={handleSubmit}>
            <div className="catalog-form__row">
              <label className="catalog-field">
                <span>SKU *</span>
                <input
                  name="sku"
                  value={form.sku}
                  onChange={handleChange}
                  placeholder="TOP-001"
                  required
                />
              </label>
              <label className="catalog-field">
                <span>Price ($) *</span>
                <input
                  name="price"
                  type="number"
                  min="0"
                  step="1"
                  value={form.price}
                  onChange={handleChange}
                  placeholder="39900"
                  required
                />
              </label>
            </div>

            <label className="catalog-field">
              <span>Product Name *</span>
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Essential Cotton Dress Shirt"
                required
              />
            </label>

            <fieldset className="catalog-field">
              <legend>Category *</legend>
              <div className="catalog-categories">
                {CATEGORY_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    className={`catalog-category${
                      form.category === option.value ? ' catalog-category--active' : ''
                    }`}
                    onClick={() => handleCategory(option.value)}
                  >
                    <strong>{option.label}</strong>
                    <span>{option.subtitle}</span>
                  </button>
                ))}
              </div>
            </fieldset>

            <div className="catalog-field">
              <span>Product Image *</span>

              {configured ? (
                <>
                  {form.image ? (
                    <div className="catalog-image-upload">
                      <div className="catalog-image-upload__preview">
                        <img src={form.image} alt={form.name || 'Uploaded product'} />
                      </div>
                      <div className="catalog-image-upload__meta">
                        <p className="catalog-image-upload__label">Image ready for catalog</p>
                        <p className="catalog-image-upload__url">{form.image}</p>
                        <div className="catalog-image-upload__actions">
                          <button
                            type="button"
                            className="btn btn--outline"
                            onClick={openWidget}
                            disabled={!ready}
                          >
                            Change Image
                          </button>
                          <button
                            type="button"
                            className="admin-link admin-link--danger"
                            onClick={handleRemoveImage}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="catalog-image-upload__dropzone"
                      onClick={openWidget}
                      disabled={!ready}
                    >
                      <span className="catalog-image-upload__icon">+</span>
                      <strong>{ready ? 'Upload with Cloudinary' : 'Loading upload widget...'}</strong>
                      <span>JPG, PNG, or WEBP · crop before save</span>
                    </button>
                  )}

                  {loadError && (
                    <p className="catalog-form__hint catalog-form__hint--warn">{loadError}</p>
                  )}

                  {ready && (
                    <p className="catalog-form__hint">Cloudinary cloud: {cloudName}</p>
                  )}
                </>
              ) : (
                <div className="catalog-image-setup">
                  <p className="catalog-image-setup__title">Cloudinary is not set up yet</p>
                  <ol className="catalog-image-setup__steps">
                    <li>
                      Dashboard home → copy <strong>Cloud name</strong> (not API Key / Secret)
                    </li>
                    <li>
                      Settings → Upload → <strong>Upload presets</strong> → Add → Signing mode:{' '}
                      <strong>Unsigned</strong> → save preset name
                    </li>
                    <li>
                      Add to <code>Client/.env</code> (API Secret is <em>not</em> used in the browser):
                      <pre className="catalog-image-setup__code">{`VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name
VITE_CLOUDINARY_UPLOAD_PRESET=your_preset_name`}</pre>
                    </li>
                    <li>Restart the dev server (<code>npm run dev</code>)</li>
                  </ol>
                </div>
              )}

              <label className="catalog-field catalog-field--spaced">
                <span>{configured ? 'Or paste Image URL' : 'Image URL (use until Cloudinary is ready)'}</span>
                <input
                  name="image"
                  type="url"
                  value={form.image}
                  onChange={handleChange}
                  placeholder="https://images.unsplash.com/..."
                />
              </label>
            </div>

            <label className="catalog-field">
              <span>Description</span>
              <textarea
                name="description"
                rows={4}
                value={form.description}
                onChange={handleChange}
                placeholder="Optional product details, fabric notes, or fit guidance."
              />
            </label>

            <div className="catalog-form__actions">
              <button type="submit" className="btn btn--dark catalog-form__submit" disabled={saving}>
                {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Register Product'}
              </button>
              <Link to="/admin" state={{ section: 'products' }} className="btn btn--outline">
                Cancel
              </Link>
            </div>
          </form>
        </section>
      </div>
    </div>
  )
}

export default AdminProductForm
