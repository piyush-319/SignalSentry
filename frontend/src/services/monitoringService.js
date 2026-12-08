import api from './api'

export const checkDevice = async (deviceId) => {
  const response = await api.post(`/monitoring/devices/${deviceId}/check`)
  return response.data
}

export const getDeviceHistory = async (deviceId, limit = 50) => {
  const response = await api.get(
    `/monitoring/devices/${deviceId}/history`,
    { params: { limit } }
  )
  return response.data
}
