import { memo } from 'react'
import { Link } from 'react-router-dom'
import { getCategoryLabel } from '../constants/products'
import { formatPrice } from '../utils/formatPrice'

function ProductCard({ product }) {
  const { _id, name, price, category, image } = product

  return (
    <Link to={`/products/${_id}`} className="card">
      <div className="card__thumb">
        {image ? <img src={image} alt={name} /> : <span>{name?.[0] ?? '?'}</span>}
      </div>
      <div className="card__body">
        <span className="card__category">{getCategoryLabel(category)}</span>
        <h3 className="card__title">{name}</h3>
        <p className="card__price">{formatPrice(price)}</p>
      </div>
    </Link>
  )
}

export default memo(ProductCard)
