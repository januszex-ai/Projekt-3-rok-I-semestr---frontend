import { createFileRoute } from '@tanstack/react-router'
import { Notice } from '@/app'
export const Route = createFileRoute('/reports/$id')({
  component: () => <Notice title="Szczegóły zgłoszenia" upcoming />,
})
