import { createRoot } from 'react-dom/client'
import { TanStackRouterDevtools } from '@tanstack/react-router-devtools'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import type { QueryClient } from '@tanstack/react-query'
import type { createAppRouter } from './router'
export function mountDevtools(
  router: ReturnType<typeof createAppRouter>,
  client: QueryClient,
) {
  const container = document.createElement('div')
  document.body.appendChild(container)
  const root = createRoot(container)
  root.render(
    <>
      <TanStackRouterDevtools router={router} position="bottom-left" />
      <ReactQueryDevtools client={client} buttonPosition="bottom-right" />
    </>,
  )
  return () => {
    root.unmount()
    container.remove()
  }
}
