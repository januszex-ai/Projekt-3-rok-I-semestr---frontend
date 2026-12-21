import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from '@tanstack/react-router'
import './index.css'
import { createAppRouter } from './router'

const client = new QueryClient()
const router = createAppRouter(client)
if (import.meta.env.DEV && import.meta.env.VITE_DEVTOOLS === 'true') {
  void import('./devtools').then(({ mountDevtools }) =>
    mountDevtools(router, client),
  )
}
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
)
