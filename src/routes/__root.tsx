import { createRootRouteWithContext } from '@tanstack/react-router'
import type { QueryClient } from '@tanstack/react-query'
import { Notice, Shell } from '@/app'
import { Button } from '@/components/ui/button'
export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()(
  {
    component: Shell,
    notFoundComponent: () => <Notice title="404 · Nie znaleziono strony" />,
    errorComponent: () => (
      <section className="p-6" role="alert">
        <h1>Nie udało się otworzyć strony.</h1>
        <Button className="mt-4" onClick={() => location.reload()}>
          Odśwież stronę
        </Button>
      </section>
    ),
  },
)
