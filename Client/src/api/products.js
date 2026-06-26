import api from './client'

export const getProducts = async ({ limit, category, signal } = {}) => {
  const { data } = await api.get('/products', {
    params: {
      ...(limit ? { limit } : {}),
      ...(category ? { category } : {}),
    },
    signal,
  })
  return data.data
}

export const getProduct = async (id) => {
  const { data } = await api.get(`/products/${id}`)
  return data.data
}

export const registerProduct = async (payload) => {
  const { data } = await api.post('/products/register', payload)
  return data.data
}

/** Alias used by admin product form */
export const createProduct = registerProduct

export const updateProduct = async (id, payload) => {
  const { data } = await api.put(`/products/${id}`, payload)
  return data.data
}

export const deleteProduct = async (id) => {
  const { data } = await api.delete(`/products/${id}`)
  return data.data
}
