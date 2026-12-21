import { createFileRoute } from '@tanstack/react-router'
import { Notice } from '@/app'
export const Route = createFileRoute('/login')({
  component: () => <Notice title="Zaloguj się" upcoming />,
})
