import { cn } from 'cn'
import type { ComponentProps, ReactNode } from 'react'
import { AlertDialog as Dialog } from 'radix-ui'
import { Clock, Check, UserCheck, Wrench, CheckCheck, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
const field =
  'min-w-0 w-full min-h-12 rounded-lg border border-input bg-card p-3 text-base hover:border-primary focus-visible:border-ring aria-invalid:border-destructive-text disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground placeholder:text-muted-foreground'
export function Input({ className, ...props }: ComponentProps<'input'>) {
  return <input className={cn(field, className)} {...props} />
}
export function Textarea({ className, ...props }: ComponentProps<'textarea'>) {
  return <textarea rows={4} className={cn(field, className)} {...props} />
}
export function Select({ className, ...props }: ComponentProps<'select'>) {
  return <select className={cn(field, className)} {...props} />
}
export function Card({ children }: { children: ReactNode }) {
  return (
    <section className="min-w-0 space-y-3 rounded-xl border bg-card p-4 wrap-anywhere">
      {children}
    </section>
  )
}
export function Skeleton() {
  return (
    <div
      role="status"
      className="h-16 rounded-lg bg-muted motion-safe:animate-pulse"
    >
      <span className="sr-only">Wczytywanie…</span>
    </div>
  )
}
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
export function AlertDialog({
  label,
  description,
  confirm,
}: {
  label: string
  description: string
  confirm: () => void
}) {
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <Button type="button" variant="secondary">
          {label}
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-40 bg-black/50" />
        <Dialog.Content className="fixed inset-x-3 top-1/2 -translate-y-1/2 max-h-[90dvh] overflow-y-auto z-50 mx-auto max-w-sm space-y-4 rounded-xl bg-card p-5">
          <Dialog.Title className="font-bold">{label}</Dialog.Title>
          <Dialog.Description>{description}</Dialog.Description>
          <div className="flex flex-wrap justify-end gap-3">
            <Dialog.Cancel asChild>
              <Button variant="secondary">Anuluj</Button>
            </Dialog.Cancel>
            <Dialog.Action asChild>
              <Button onClick={confirm}>Potwierdź</Button>
            </Dialog.Action>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
