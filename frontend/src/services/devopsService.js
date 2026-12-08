import api from './api'

export const getDockerStatus = async () => {
  const response = await api.get('/devops/docker')
  return response.data
}
