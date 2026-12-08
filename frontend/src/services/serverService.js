import api from './api'

export const getLatestServerMetrics = async () => {
  const response = await api.get('/server/latest')
  return response.data
}

export const getServerHistory = async (limit = 50) => {
  const response = await api.get('/server/history', {
    params: { limit },
  })
  return response.data
}

export const checkServerNow = async () => {
  const response = await api.post('/server/check')
  return response.data
}
