import { memo } from 'react'
import { Link } from 'react-router-dom'

const HeroSection = memo(function HeroSection() {
  return (
    <section className="landing__hero">
      <div className="landing__hero-inner">
        <p className="landing__hero-eyebrow">NEW SEASON</p>
        <h1 className="landing__hero-title">
          Timeless Style,
          <br />
          Perfect Fit.
        </h1>
        <p className="landing__hero-sub">
          Classic style and a perfect fit. Discover the collection that elevates your everyday look.
        </p>
        <div className="landing__hero-actions">
          <Link to="/products" className="btn btn--primary">
            Shop Now
          </Link>
          <Link to="/products" className="btn btn--light">
            New Arrivals
          </Link>
        </div>
      </div>
    </section>
  )
})

export default HeroSection
