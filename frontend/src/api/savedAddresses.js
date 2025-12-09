import client from './client'

export const listSavedAddresses = async () => {
  const response = await client.get('/saved-addresses')
  return response.data
}

export const createSavedAddress = async (data) => {
  const response = await client.post('/saved-addresses', data)
  return response.data
}

export const updateSavedAddress = async (id, data) => {
  const response = await client.put(`/saved-addresses/${id}`, data)
  return response.data
}

export const deleteSavedAddress = async (id) => {
  await client.delete(`/saved-addresses/${id}`)
}

