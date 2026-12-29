import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'
import { CityMap } from '@/city-map'

const mapSearch = z.object({
  lat: z.number().min(-85.051129).max(85.051129).optional().catch(undefined),
  lng: z.number().min(-180).max(180).optional().catch(undefined),
  zoom: z.number().min(0).max(19).optional().catch(undefined),
})
export const Route = createFileRoute('/')({
  validateSearch: mapSearch,
  component: CityMap,
})
