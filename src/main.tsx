import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <main className="mx-auto max-w-3xl px-6 py-12">
      <h1 className="text-3xl font-bold tracking-tight">MENEL</h1>
      <p className="mt-2">Zgłaszanie usterek miejskich w Legnicy</p>
    </main>
  </StrictMode>,
)
