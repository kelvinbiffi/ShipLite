import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { listLabels, createLabel, getLabel } from '../api/labels'

export const useLabels = () => {
  return useQuery({
    queryKey: ['labels'],
    queryFn: async () => {
      const response = await listLabels()
      return response.data || []
    },
  })
}

export const useCreateLabel = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: createLabel,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['labels'] })
      queryClient.invalidateQueries({ queryKey: ['savedAddresses'] })
    },
  })
}

export const useLabel = (id) => {
  return useQuery({
    queryKey: ['labels', id],
    queryFn: () => getLabel(id),
    enabled: !!id,
  })
}

