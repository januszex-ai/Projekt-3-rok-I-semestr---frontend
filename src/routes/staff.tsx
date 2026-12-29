import { createFileRoute } from '@tanstack/react-router'
import { Notice } from '@/app'
export const Route = createFileRoute('/staff')({
  component: () => <Notice title="Panel urzędnika" upcoming />,
})
