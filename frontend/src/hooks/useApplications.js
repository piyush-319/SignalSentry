import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

import {
  getApplications,
  createApplication,
  updateApplication,
  deleteApplication,
  checkApplication,
  getApplicationHistory,
} from '@/services/applicationService'


export function useApplications() {
  return useQuery({
    queryKey: ['applications'],
    queryFn: getApplications,
    refetchInterval: 30000,
    staleTime: 15000,
  })
}


export function useApplicationHistory(applicationId) {
  return useQuery({
    queryKey: ['application-history', applicationId],
    queryFn: () => getApplicationHistory(applicationId),
    enabled: Boolean(applicationId),
    refetchInterval: 30000,
    staleTime: 15000,
  })
}


export function useCreateApplication() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: createApplication,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['applications'],
      })
    },
  })
}


export function useUpdateApplication() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ applicationId, data }) =>
      updateApplication(applicationId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['applications'],
      })
    },
  })
}


export function useDeleteApplication() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: deleteApplication,
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ['applications'],
      })
    },
  })
}


export function useCheckApplication() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: checkApplication,
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ['application-history', data.application_id],
      })

      queryClient.invalidateQueries({
        queryKey: ['applications'],
      })
    },
  })
}
