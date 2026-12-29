import { createFileRoute } from '@tanstack/react-router'
import { Notice } from '@/app'
export const Route = createFileRoute('/reports/new')({
  component: () => <Notice title="Zgłoś usterkę" upcoming />,
})
