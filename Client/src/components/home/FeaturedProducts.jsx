import ProductCard from '../ProductCard'

function FeaturedProducts({ products, loading, error }) {
  if (loading) {
    return <p className="state">Loading featured products...</p>
  }

  if (error) {
    return <p className="state state--error">Error: {error}</p>
  }

  if (products.length === 0) {
    return (
      <p className="state">
        No products to display. Run <code>npm run seed</code> on the server to add sample products.
      </p>
    )
  }

  return (
    <div className="grid">
      {products.map((product) => (
        <ProductCard key={product._id} product={product} />
      ))}
    </div>
  )
}

export default FeaturedProducts
