import client from './client'

export const register = async (data) => {
  const response = await client.post('/register', data)
  return response.data
}

export const login = async (data) => {
  const response = await client.post('/login', data)
  return response.data
}

export const logout = async () => {
  await client.post('/logout')
}

export const getCurrentUser = async () => {
  const response = await client.get('/user')
  return response.data
}
