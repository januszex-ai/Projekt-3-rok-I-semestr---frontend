import { createFileRoute } from '@tanstack/react-router'
import { Notice } from '@/app'
export const Route = createFileRoute('/register')({
  component: () => <Notice title="Załóż konto" upcoming />,
})
