import api from './client'

export const createUser = async (payload) => {
  const { data } = await api.post('/users', payload)
  return data.data
}

export const getUsers = async () => {
  const { data } = await api.get('/users')
  return data.data
}

export const updateUserRole = async (id, user_type) => {
  const { data } = await api.patch(`/users/${id}/role`, { user_type })
  return data.data
}
