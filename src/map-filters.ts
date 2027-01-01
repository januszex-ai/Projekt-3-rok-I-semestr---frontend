import { z } from 'zod'
export const publicStatuses = [
  'submitted',
  'accepted',
  'assigned',
  'in_progress',
  'resolved',
] as const
export type PublicStatus = (typeof publicStatuses)[number]
export const openStatuses = publicStatuses.filter((s) => s !== 'resolved')
const day = z.string().date().optional().catch(undefined)
export const filterSchema = z.object({
  category: z
    .array(z.number().int().positive().safe())
    .transform((v) => [...new Set(v)])
    .optional()
    .catch(undefined),
  status: z
    .array(z.enum(publicStatuses))
    .transform((v) => [...new Set(v)])
    .optional()
    .catch(undefined),
  from: day,
  to: day,
})
export type Filters = z.output<typeof filterSchema>
export function normalizeFilters({
  category,
  status,
  from,
  to,
}: Filters): Filters {
  return {
    category: category?.length ? category : undefined,
    status:
      status?.length &&
      !(
        status.length === openStatuses.length &&
        openStatuses.every((s) => status.includes(s))
      )
        ? status
        : undefined,
    from,
    to,
  }
}
