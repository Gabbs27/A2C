import { useQuery } from '@tanstack/react-query'
import { fetchInventory } from '../lib/api'

/** Inventario completo. Portada, inventario y filtros comparten esta caché. */
export const useInventory = () =>
  useQuery({ queryKey: ['inventory'], queryFn: fetchInventory })
