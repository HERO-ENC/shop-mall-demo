import { memo } from 'react'
import { Link } from 'react-router-dom'

const MembershipBanner = memo(function MembershipBanner() {
  return (
    <section className="landing__banner">
      <div className="landing__banner-text">
        <h3>Style Club Membership</h3>
        <p>Sign up to earn rewards and get access to exclusive sales.</p>
      </div>
      <Link to="/signup" className="btn btn--dark">
        Join Now
      </Link>
    </section>
  )
})

export default MembershipBanner
