import { createFileRoute } from '@tanstack/react-router'
import { Notice } from '@/app'
export const Route = createFileRoute('/admin')({
  component: () => <Notice title="Administracja" upcoming />,
})
