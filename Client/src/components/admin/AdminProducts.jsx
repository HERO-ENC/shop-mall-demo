import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { deleteProduct } from '../../api/products'
import { getCategoryLabel } from '../../constants/products'
import { formatPrice } from '../../utils/formatPrice'

const PAGE_SIZE = 5

function AdminProducts({ products, onRefresh, flashMessage }) {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [error, setError] = useState(null)
  const [message, setMessage] = useState(flashMessage || null)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return products
    return products.filter(
      (p) =>
        p.sku?.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q)
    )
  }, [products, search])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))

  const paginated = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE
    return filtered.slice(start, start + PAGE_SIZE)
  }, [filtered, page])

  useEffect(() => {
    setPage(1)
  }, [search])

  useEffect(() => {
    if (page > totalPages) setPage(totalPages)
  }, [page, totalPages])

  const rangeStart = filtered.length === 0 ? 0 : (page - 1) * PAGE_SIZE + 1
  const rangeEnd = Math.min(page * PAGE_SIZE, filtered.length)

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}" (${product.sku})? This cannot be undone.`)) return

    setError(null)
    setMessage(null)
    try {
      await deleteProduct(product._id)
      setMessage(`"${product.name}" was deleted.`)
      await onRefresh()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="admin-products">
      <div className="admin-toolbar">
        <input
          type="search"
          className="admin-search"
          placeholder="Search by SKU, name, category..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Link to="/admin/products/new" className="btn btn--primary">
          + New Product
        </Link>
      </div>

      {message && <p className="admin-message admin-message--success">{message}</p>}
      {error && <p className="admin-message admin-message--error">{error}</p>}

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>SKU</th>
              <th>Category</th>
              <th>Price</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="admin-table__empty">
                  No products match your search.
                </td>
              </tr>
            ) : (
              paginated.map((product) => (
                <tr key={product._id}>
                  <td>
                    <div className="admin-product-cell">
                      {product.image ? (
                        <img src={product.image} alt="" className="admin-product-cell__thumb" />
                      ) : (
                        <span className="admin-product-cell__placeholder">{product.name.charAt(0)}</span>
                      )}
                      <div>
                        <strong>{product.name}</strong>
                        {product.description && (
                          <p className="admin-product-cell__desc">{product.description}</p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td>
                    <code className="admin-sku">{product.sku}</code>
                  </td>
                  <td>
                    <span className="admin-badge">{getCategoryLabel(product.category)}</span>
                  </td>
                  <td>{formatPrice(product.price)}</td>
                  <td>
                    <div className="admin-table__actions">
                      <Link to={`/admin/products/${product._id}/edit`} className="admin-link">
                        Edit
                      </Link>
                      <button
                        type="button"
                        className="admin-link admin-link--danger"
                        onClick={() => handleDelete(product)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {filtered.length > 0 && (
        <nav className="admin-pagination" aria-label="Product pages">
          <p className="admin-pagination__info">
            Showing {rangeStart}–{rangeEnd} of {filtered.length}
          </p>
          <div className="admin-pagination__controls">
            <button
              type="button"
              className="admin-pagination__btn"
              onClick={() => setPage((p) => p - 1)}
              disabled={page <= 1}
            >
              Previous
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                type="button"
                className={`admin-pagination__btn${
                  n === page ? ' admin-pagination__btn--active' : ''
                }`}
                onClick={() => setPage(n)}
                aria-current={n === page ? 'page' : undefined}
              >
                {n}
              </button>
            ))}
            <button
              type="button"
              className="admin-pagination__btn"
              onClick={() => setPage((p) => p + 1)}
              disabled={page >= totalPages}
            >
              Next
            </button>
          </div>
        </nav>
      )}
    </div>
  )
}

export default AdminProducts
