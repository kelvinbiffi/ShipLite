import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { listSavedAddresses, createSavedAddress, updateSavedAddress, deleteSavedAddress } from '../api/savedAddresses'

export const useSavedAddresses = () => {
  return useQuery({
    queryKey: ['savedAddresses'],
    queryFn: listSavedAddresses,
    select: (data) => ({
      from: data.filter(a => a.type === 'from'),
      to: data.filter(a => a.type === 'to'),
      all: data,
    }),
  })
}

export const useCreateSavedAddress = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: createSavedAddress,
    onSuccess: () => {
      // Invalidate and refetch saved addresses after creating
      queryClient.invalidateQueries({ queryKey: ['savedAddresses'] })
    },
  })
}

export const useUpdateSavedAddress = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ id, data }) => updateSavedAddress(id, data),
    onSuccess: () => {
      // Invalidate and force refetch immediately
      queryClient.invalidateQueries({ 
        queryKey: ['savedAddresses'],
        refetchType: 'active' // Force refetch even if data is not stale
      })
      // Also explicitly refetch to ensure UI updates
      queryClient.refetchQueries({ 
        queryKey: ['savedAddresses'],
        type: 'active'
      })
    },
  })
}

export const useDeleteSavedAddress = () => {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: deleteSavedAddress,
    onSuccess: () => {
      // Invalidate and refetch saved addresses after deleting
      queryClient.invalidateQueries({ queryKey: ['savedAddresses'] })
    },
  })
}

