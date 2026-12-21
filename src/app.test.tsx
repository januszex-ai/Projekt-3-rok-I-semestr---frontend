// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createMemoryHistory, RouterProvider } from '@tanstack/react-router'
import { createAppRouter } from './router'
import { api } from './lib/api'

vi.mock('@/components/ui/map', () => ({ Map: () => <div>Legnica</div> }))
function mount(path = '/') {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  localStorage.setItem('theme', 'light')
  const client = new QueryClient()
  const router = createAppRouter(
    client,
    createMemoryHistory({ initialEntries: [path] }),
  )
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  return router
}
afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
  localStorage.clear()
})
it('keeps the map available and clears the alert after recovery', async () => {
  const get = vi
    .spyOn(api, 'get')
    .mockRejectedValueOnce(new Error())
    .mockResolvedValueOnce({ data: { status: 'ok', database: 'ok' } })
  mount()
  expect((await screen.findByRole('alert')).textContent).toContain(
    'Brak połączenia',
  )
  expect(screen.getByText('Legnica')).toBeTruthy()
  await userEvent.click(
    screen.getByRole('button', { name: 'Spróbuj ponownie' }),
  )
  await waitFor(() => expect(get).toHaveBeenCalledTimes(2))
  await waitFor(() => expect(screen.queryByRole('alert')).toBeNull())
  expect(get).toHaveBeenCalledWith(
    'health',
    expect.objectContaining({ signal: expect.anything() }),
  )
})
it('rejects an empty response instead of reporting success', async () => {
  vi.spyOn(api, 'get').mockResolvedValue({ data: null })
  mount()
  expect(await screen.findByRole('alert')).toBeTruthy()
})
it('opens navigation, changes theme and closes the menu on navigation', async () => {
  const router = mount('/login')
  await userEvent.click(
    await screen.findByRole('button', { name: 'Otwórz menu' }),
  )
  await userEvent.click(
    screen.getByRole('button', { name: 'Włącz ciemny motyw' }),
  )
  expect(document.documentElement.classList.contains('dark')).toBe(true)
  await userEvent.click(screen.getByRole('link', { name: 'Statystyki' }))
  await waitFor(() => expect(router.state.location.pathname).toBe('/stats'))
  expect(screen.queryByRole('dialog')).toBeNull()
})
it('offers a route back from an unknown URL', async () => {
  mount('/unknown')
  expect((await screen.findByRole('heading')).textContent).toContain('404')
  expect(
    screen.getByRole('link', { name: 'Wróć do mapy' }).getAttribute('href'),
  ).toBe('/')
})

it.each([
  ['/reports/new', 'Zgłoś usterkę'],
  ['/reports/42', 'Szczegóły zgłoszenia'],
  ['/my-reports', 'Moje zgłoszenia'],
  ['/staff', 'Panel urzędnika'],
  ['/admin', 'Administracja'],
  ['/register', 'Załóż konto'],
])('opens %s directly', async (path, title) => {
  mount(path)
  expect((await screen.findByRole('heading')).textContent).toBe(title)
})
it('validates map coordinates and zoom', async () => {
  vi.spyOn(api, 'get').mockResolvedValue({
    data: { status: 'ok', database: 'ok' },
  })
  const router = mount('/?lat=51.207&lng=16.16&zoom=15')
  await screen.findByText('Legnica')
  expect(router.state.matches.at(-1)?.search).toMatchObject({
    lat: 51.207,
    lng: 16.16,
    zoom: 15,
  })
})
it('ignores malformed map values', async () => {
  vi.spyOn(api, 'get').mockResolvedValue({
    data: { status: 'ok', database: 'ok' },
  })
  const router = mount('/?lat=100&lng=oops&zoom=30')
  await screen.findByText('Legnica')
  expect(router.state.matches.at(-1)?.search).toEqual({})
})

it('reuses prefetched health data on map entry', async () => {
  const get = vi
    .spyOn(api, 'get')
    .mockResolvedValue({ data: { status: 'ok', database: 'ok' } })
  mount('/login')
  const link = await screen.findByRole('link', { name: 'Wróć do mapy' })
  await userEvent.hover(link)
  await waitFor(() => expect(get).toHaveBeenCalledTimes(1))
  await userEvent.click(link)
  await screen.findByText('Legnica')
  expect(get).toHaveBeenCalledTimes(1)
})
