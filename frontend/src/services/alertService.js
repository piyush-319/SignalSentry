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

export const getNotifications = async (limit = 10) => {
  const response = await api.get('/alerts/notifications', {
    params: { limit },
  })
  return response.data
}

export const getUnreadNotificationCount = async () => {
  const response = await api.get('/alerts/notifications/unread-count')
  return response.data
}

export const markNotificationRead = async (alertId) => {
  const response = await api.patch(`/alerts/notifications/${alertId}/read`)
  return response.data
}

export const markAllNotificationsRead = async () => {
  const response = await api.patch('/alerts/notifications/read-all')
  return response.data
}
