import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import api from '../lib/api'

export function useEmpleados() {
  return useQuery({
    queryKey: ['empleados'],
    queryFn: () => api.get('/empleados').then(r => r.data)
  })
}

export function useCrearEmpleado() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (data) => api.post('/empleados', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['empleados'] })
    }
  })
}