import { useEffect, useState } from 'react'
import { getProducts } from '../api/products'
import ProductCard from '../components/ProductCard'

function Products() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let active = true
    getProducts()
      .then((data) => {
        if (active) setProducts(data)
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
  }, [])

  if (loading) return <p className="state">Loading...</p>
  if (error) return <p className="state state--error">Error: {error}</p>
  if (products.length === 0)
    return (
      <p className="state">
        No products found. Run <code>npm run seed</code> on the server to add sample data.
      </p>
    )

  return (
    <section>
      <h2 className="page-title">Products</h2>
      <div className="grid">
        {products.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </section>
  )
}

export default Products
