import api from './client'

export const previewCheckout = async ({ shippingMethod, packageProtection } = {}) => {
  const { data } = await api.get('/orders/preview', {
    params: {
      shippingMethod,
      packageProtection,
    },
  })
  return data.data
}

export const createOrder = async (payload) => {
  const { data } = await api.post('/orders', payload)
  return data
}

export const verifyPortonePayment = async (payload) => {
  const { data } = await api.post('/orders/verify-payment', payload)
  return data.data
}

export const getMyOrders = async () => {
  const { data } = await api.get('/orders/mine')
  return data.data
}

export const getOrder = async (orderId) => {
  const { data } = await api.get(`/orders/${orderId}`)
  return data.data
}

export const cancelOrder = async (orderId, cancelReason = '') => {
  const { data } = await api.post(`/orders/${orderId}/cancel`, { cancelReason })
  return data.data
}

export const getAllOrders = async (status) => {
  const params = status ? { status } : undefined
  const { data } = await api.get('/orders', { params })
  return data.data
}

export const updateOrderStatus = async (orderId, status, cancelReason = '') => {
  const { data } = await api.patch(`/orders/${orderId}/status`, { status, cancelReason })
  return data.data
}

export const updateOrder = async (orderId, payload) => {
  const { data } = await api.put(`/orders/${orderId}`, payload)
  return data.data
}

export const deleteOrder = async (orderId) => {
  const { data } = await api.delete(`/orders/${orderId}`)
  return data.data
}
