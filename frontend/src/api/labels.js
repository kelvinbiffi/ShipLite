import client from './client'

export const listLabels = async (page = 1) => {
  const response = await client.get('/labels', {
    params: { page },
  })
  return response.data
}

export const createLabel = async (data) => {
  const response = await client.post('/labels', data)
  return response.data
}

export const getLabel = async (id) => {
  const response = await client.get(`/labels/${id}`)
  return response.data
}

