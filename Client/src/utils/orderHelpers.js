export const ORDER_STATUS_LABELS = {
  pending: 'Pending',
  paid: 'Paid',
  processing: 'Processing',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
  refunded: 'Refunded',
}

export const ORDER_STATUS_TABS = [
  { id: 'all', label: 'All' },
  ...Object.entries(ORDER_STATUS_LABELS).map(([id, label]) => ({ id, label })),
]

export const PAYMENT_METHOD_LABELS = {
  card: 'Credit / Debit Card',
  bank_transfer: 'Bank Transfer',
  paypal: 'PayPal',
}

export const formatOrderDate = (date) => {
  if (!date) return '—'
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export const formatAddress = (address) => {
  if (!address) return ''
  const lines = [
    address.recipientName,
    address.addressLine1,
    address.addressLine2,
    [address.city, address.postalCode].filter(Boolean).join(' '),
    address.country,
    address.phone,
  ].filter(Boolean)
  return lines
}
