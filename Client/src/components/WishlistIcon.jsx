function WishlistIcon({ size = 18, filled = false }) {
  return (
    <svg
      className="wishlist-icon"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M12 20.5l-1.1-1C5.5 14.2 2 11.1 2 7.5 2 5 4 3 6.5 3c1.5 0 3 1 3.5 2C10.5 4 12 3 13.5 3 16 3 18 5 18 7.5c0 3.6-3.5 6.7-8.9 11.9L12 20.5z" />
    </svg>
  )
}

export default WishlistIcon
