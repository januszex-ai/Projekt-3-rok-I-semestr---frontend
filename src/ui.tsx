import { Clock, Check, UserCheck, Wrench, CheckCheck, X } from 'lucide-react'
export const statuses = {
  submitted: [
    'Zgłoszone',
    Clock,
    'bg-status-submitted-bg text-status-submitted-fg',
  ],
  accepted: [
    'Przyjęte',
    Check,
    'bg-status-accepted-bg text-status-accepted-fg',
  ],
  assigned: [
    'Przekazane do realizacji',
    UserCheck,
    'bg-status-assigned-bg text-status-assigned-fg',
  ],
  in_progress: [
    'W realizacji',
    Wrench,
    'bg-status-in-progress-bg text-status-in-progress-fg',
  ],
  resolved: [
    'Rozwiązane',
    CheckCheck,
    'bg-status-resolved-bg text-status-resolved-fg',
  ],
  rejected: ['Odrzucone', X, 'bg-status-rejected-bg text-status-rejected-fg'],
} as const
export type Status = keyof typeof statuses
export function StatusBadge({ status }: { status: Status }) {
  const [label, Icon, color] = statuses[status]
  return (
    <span
      className={
        'inline-flex w-fit max-w-full items-center gap-2 rounded-md px-2 py-1 text-xs font-semibold ' +
        color
      }
    >
      <Icon aria-hidden className="size-4 shrink-0" />
      {label}
    </span>
  )
}
