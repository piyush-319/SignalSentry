import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

import {
  getAlerts,
  getAlertCorrelations,
  resolveAlert,
} from '@/services/alertService'

export function useAlerts(status, severity) {
  return useQuery({
    queryKey: ['alerts', { status, severity }],
    queryFn: () => {
      const params = {}

      if (status !== 'all') params.status = status
      if (severity !== 'all') params.severity = severity

      return getAlerts(params)
    },
    staleTime: 15000,
  })
}

export function useAlertCorrelations() {
  return useQuery({
    queryKey: ['alert-correlations'],
    queryFn: getAlertCorrelations,
    staleTime: 15000,
  })
}

export function useResolveAlert() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: resolveAlert,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['alerts'] })
      queryClient.invalidateQueries({
        queryKey: ['alert-correlations'],
      })
    },
  })
}
