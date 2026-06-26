import api from './client'

export const getWishlist = async () => {
  const { data } = await api.get('/wishlist')
  return data.data
}

export const addWishlistItem = async (productId) => {
  const { data } = await api.post('/wishlist/items', { product: productId })
  return data.data
}

export const removeWishlistItem = async (itemId) => {
  const { data } = await api.delete(`/wishlist/items/${itemId}`)
  return data.data
}

export const clearWishlist = async () => {
  const { data } = await api.delete('/wishlist')
  return data.data
}
