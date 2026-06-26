import { memo } from 'react'
import { Link } from 'react-router-dom'

const CATEGORIES = [
  { key: 'shirts', label: 'Shirts', emoji: '👔' },
  { key: 'suits', label: 'Suits', emoji: '🤵' },
  { key: 'shoes', label: 'Shoes', emoji: '👞' },
  { key: 'accessories', label: 'Accessories', emoji: '⌚' },
]

const CategorySection = memo(function CategorySection() {
  return (
    <section className="landing__section">
      <h2 className="landing__section-title">Categories</h2>
      <div className="category-grid">
        {CATEGORIES.map((category) => (
          <Link key={category.key} to="/products" className="category-card">
            <span className="category-card__emoji">{category.emoji}</span>
            <span className="category-card__label">{category.label}</span>
          </Link>
        ))}
      </div>
    </section>
  )
})

export default CategorySection
