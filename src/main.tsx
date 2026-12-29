import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from '@tanstack/react-router'
import './index.css'
import { createAppRouter } from './router'

import axios from 'axios'
const client = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (attempt, error) => {
        const status = axios.isAxiosError(error)
          ? error.response?.status
          : undefined
        return (
          attempt < 2 && !axios.isCancel(error) && (!status || status >= 500)
        )
      },
    },
  },
})
const router = createAppRouter(client)
if (import.meta.env.DEV && import.meta.env.VITE_DEVTOOLS === 'true') {
  let disposed = false
  let cleanup: (() => void) | undefined
  import.meta.hot?.dispose(() => {
    disposed = true
    cleanup?.()
  })
  void import('./devtools').then(({ mountDevtools }) => {
    if (!disposed) cleanup = mountDevtools(router, client)
  })
}
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
)
