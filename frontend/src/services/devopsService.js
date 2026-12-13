import api from './api'

export const getDockerStatus = async () => {
  const response = await api.get('/devops/docker')
  return response.data
}

export const getGitHubActionsRuns = async () => {
  const response = await api.get('/devops/github-actions')
  return response.data
}
