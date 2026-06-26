import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getProducts } from '../api/products'
import HeroSection from '../components/home/HeroSection'
import CategorySection from '../components/home/CategorySection'
import FeaturedProducts from '../components/home/FeaturedProducts'
import MembershipBanner from '../components/home/MembershipBanner'

const FEATURED_LIMIT = 4

function Home() {
  const [featured, setFeatured] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const controller = new AbortController()

    getProducts({ limit: FEATURED_LIMIT, signal: controller.signal })
      .then((data) => {
        setFeatured(data)
        setError(null)
      })
      .catch((err) => {
        if (controller.signal.aborted) return
        setFeatured([])
        setError(err.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })

    return () => controller.abort()
  }, [])

  return (
    <div className="landing">
      <HeroSection />
      <CategorySection />

      <section className="landing__section">
        <div className="landing__section-head">
          <h2 className="landing__section-title">Featured Products</h2>
          <Link to="/products" className="landing__more">
            View all →
          </Link>
        </div>
        <FeaturedProducts products={featured} loading={loading} error={error} />
      </section>

      <MembershipBanner />
    </div>
  )
}

export default Home
