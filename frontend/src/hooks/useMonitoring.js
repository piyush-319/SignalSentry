import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  checkDevice,
  getDeviceHistory,
} from '@/services/monitoringService'

export function useDeviceHistory(deviceId) {
  return useQuery({
    queryKey: ['monitoring-history', deviceId],
    queryFn: () => getDeviceHistory(deviceId),
    enabled: Boolean(deviceId),
    refetchInterval: 60000,
    staleTime: 30000,
  })
}

export function useCheckDevice() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: checkDevice,
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({
        queryKey: ['monitoring-history', data.device_id],
      })
      await queryClient.invalidateQueries({
        queryKey: ['devices'],
      })
    },
  })
}
