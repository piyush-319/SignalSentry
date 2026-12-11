import api from './api'

export const getTopology = async () => {
  const response = await api.get('/topology/')
  return response.data
}

export const saveNodePosition = async (deviceId, position) => {
  const response = await api.put(`/topology/nodes/${deviceId}/position`, position)
  return response.data
}

export const createTopologyConnection = async (connection) => {
  const response = await api.post('/topology/connections', connection)
  return response.data
}

export const deleteTopologyConnection = async (connectionId) => {
  await api.delete(`/topology/connections/${connectionId}`)
}
