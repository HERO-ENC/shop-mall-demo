import api from './client'

export const getCart = async () => {
  const { data } = await api.get('/cart')
  return data.data
}

export const addCartItem = async (payload) => {
  const { data } = await api.post('/cart/items', payload)
  return data.data
}

export const updateCartItem = async (itemId, payload) => {
  const { data } = await api.put(`/cart/items/${itemId}`, payload)
  return data.data
}

export const removeCartItem = async (itemId) => {
  const { data } = await api.delete(`/cart/items/${itemId}`)
  return data.data
}

export const clearCart = async () => {
  const { data } = await api.delete('/cart')
  return data.data
}
