import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

import {
  getLatestServerMetrics,
  getServerHistory,
  checkServerNow,
} from '@/services/serverService'


export function useLatestServerMetrics() {
  return useQuery({
    queryKey: ['server-latest'],
    queryFn: getLatestServerMetrics,
    refetchInterval: 30000,
    staleTime: 15000,
    retry: 1,
  })
}


export function useServerHistory(limit = 50) {
  return useQuery({
    queryKey: ['server-history', limit],
    queryFn: () => getServerHistory(limit),
    refetchInterval: 30000,
    staleTime: 15000,
  })
}


export function useCheckServerNow() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: checkServerNow,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['server-latest'],
      })

      queryClient.invalidateQueries({
        queryKey: ['server-history'],
      })
    },
  })
}
