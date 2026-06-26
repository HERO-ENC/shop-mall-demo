import api from './client'

export const login = async (credentials) => {
  const { data } = await api.post('/auth/login', credentials)
  if (data.token) {
    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify(data.data))
  }
  return data
}

export const getMe = async () => {
  const { data } = await api.get('/auth/me')
  return data.data
}

export const logout = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
}

export const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem('user'))
  } catch {
    return null
  }
}

export const saveUser = (user) => {
  if (user) {
    localStorage.setItem('user', JSON.stringify(user))
  }
}
