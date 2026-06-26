export const PRODUCT_CATEGORIES = ['상의', '하의', '악세사리']

export const CATEGORY_LABELS = {
  상의: 'Shirts',
  하의: 'Pants',
  악세사리: 'Accessories',
}

export const getCategoryLabel = (category) => CATEGORY_LABELS[category] ?? category

export const CATEGORY_OPTIONS = [
  { value: '상의', label: 'Shirts', subtitle: 'Shirts & Knits' },
  { value: '하의', label: 'Pants', subtitle: 'Pants & Shorts' },
  { value: '악세사리', label: 'Accessories', subtitle: 'Belts & More' },
]
