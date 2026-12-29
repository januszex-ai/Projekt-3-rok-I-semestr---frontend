import { createFileRoute, notFound } from '@tanstack/react-router'
import { Notice } from '@/app'
export const Route = createFileRoute('/reports/$id')({
  beforeLoad: ({ params }) => {
    if (
      !/^[1-9]\d*$/.test(params.id) ||
      !Number.isSafeInteger(Number(params.id))
    )
      throw notFound()
  },
  component: () => <Notice title="Szczegóły zgłoszenia" upcoming />,
})
