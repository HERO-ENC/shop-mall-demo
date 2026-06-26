export function formatPrice(price) {
  if (price === null || price === undefined || Number.isNaN(Number(price))) {
    return '—'
  }
  return `$${Number(price).toLocaleString()}`
}
