import api from './api'

export const getAlerts = async (params = {}) => {
  const response = await api.get('/alerts/', { params })
  return response.data
}

export const getAlert = async (alertId) => {
  const response = await api.get(`/alerts/${alertId}`)
  return response.data
}

export const resolveAlert = async (alertId) => {
  const response = await api.patch(`/alerts/${alertId}/resolve`)
  return response.data
}

export const getAlertCorrelations = async () => {
  const response = await api.get('/alerts/correlations')
  return response.data
}
