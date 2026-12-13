import api from './api'

export const getNotificationSettings = async () => {
  const response = await api.get('/notifications/settings')
  return response.data
}

export const updateNotificationSettings = async (settings) => {
  const response = await api.patch('/notifications/settings', settings)
  return response.data
}

export const sendTestNotification = async (channel) => {
  const response = await api.post('/notifications/test', { channel })
  return response.data
}
