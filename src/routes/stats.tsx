import { createFileRoute } from '@tanstack/react-router'
import { Notice } from '@/app'
export const Route = createFileRoute('/stats')({
  component: () => <Notice title="Statystyki" upcoming />,
})
