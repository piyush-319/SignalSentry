import api from './api'

export const getApplications = async () => {
  const response = await api.get('/applications/')
  return response.data
}

export const getApplication = async (applicationId) => {
  const response = await api.get(`/applications/${applicationId}`)
  return response.data
}

export const createApplication = async (data) => {
  const response = await api.post('/applications/', data)
  return response.data
}

export const updateApplication = async (applicationId, data) => {
  const response = await api.patch(`/applications/${applicationId}`, data)
  return response.data
}

export const deleteApplication = async (applicationId) => {
  const response = await api.delete(`/applications/${applicationId}`)
  return response.data
}

export const checkApplication = async (applicationId) => {
  const response = await api.post(`/applications/${applicationId}/check`)
  return response.data
}

export const getApplicationHistory = async (applicationId, limit = 50) => {
  const response = await api.get(
    `/applications/${applicationId}/history`,
    { params: { limit } }
  )
  return response.data
}
