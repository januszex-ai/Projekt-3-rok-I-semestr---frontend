import { createFileRoute } from '@tanstack/react-router'
import { Notice } from '@/app'
export const Route = createFileRoute('/my-reports')({
  component: () => <Notice title="Moje zgłoszenia" upcoming />,
})
