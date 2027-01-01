// @vitest-environment jsdom
import { afterEach, expect, it, vi } from 'vitest'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createMemoryHistory, RouterProvider } from '@tanstack/react-router'
import { createAppRouter } from './router'
import { AxiosError } from 'axios'
import { api } from './lib/api'

vi.mock('@/components/ui/map', () => ({
  Map: () => <div>Legnica</div>,
  MapMarker: () => null,
}))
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
  document.documentElement.classList.remove('dark')
  localStorage.clear()
})
it('keeps the map available and clears the alert after recovery', async () => {
  const get = vi
    .spyOn(api, 'get')
    .mockRejectedValueOnce(
      new AxiosError('Network Error', AxiosError.ERR_NETWORK),
    )
    .mockResolvedValueOnce({ data: { status: 'ok', database: 'ok' } })
  mount()
  expect((await screen.findByRole('alert')).textContent).toContain(
    'Brak połączenia',
  )
  const map = screen.getByText('Legnica')
  await userEvent.click(
    screen.getByRole('button', { name: 'Spróbuj ponownie' }),
  )
  await waitFor(() => expect(get).toHaveBeenCalledTimes(2))
  await waitFor(() => expect(screen.queryByRole('alert')).toBeNull())
  expect(screen.getByText('Legnica')).toBe(map)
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
it.each(['/unknown', '/reports/abc', '/reports/0', '/reports/-5'])(
  'offers a route back from %s',
  async (path) => {
    mount(path)
    expect((await screen.findByRole('heading')).textContent).toContain('404')
    expect(
      screen.getByRole('link', { name: 'Wróć do mapy' }).getAttribute('href'),
    ).toBe('/')
  },
)

it.each([
  ['/reports/new', 'Zgłoś usterkę'],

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

it('reports a database outage even when HTTP succeeds', async () => {
  vi.spyOn(api, 'get').mockResolvedValue({
    data: { status: 'ok', database: 'down' },
  })
  mount()
  expect((await screen.findByRole('alert')).textContent).toContain(
    'Serwis zgłoszeń jest chwilowo niedostępny.',
  )
})
it('closes the menu with Escape and returns focus to the trigger', async () => {
  mount('/login')
  const button = await screen.findByRole('button', { name: 'Otwórz menu' })
  await userEvent.click(button)
  expect(screen.getByRole('dialog')).toBeTruthy()
  await userEvent.keyboard('{Escape}')
  await waitFor(() => expect(document.activeElement).toBe(button))
  expect(screen.queryByRole('dialog')).toBeNull()
})

it('previews the button states and links to the map', async () => {
  mount('/komponenty')
  const toggle = await screen.findByRole('button', { name: 'Obserwuj' })
  const user = userEvent.setup()
  await user.click(toggle)
  expect(toggle.getAttribute('aria-pressed')).toBe('true')
  expect(screen.getByRole('button', { name: 'Obserwuj', pressed: true })).toBe(
    toggle,
  )
  expect(toggle.textContent?.trim()).toBe('Obserwuj')
  await user.keyboard('[Space]')
  expect(screen.getByRole('button', { name: 'Obserwuj', pressed: false })).toBe(
    toggle,
  )
  expect(toggle.textContent?.trim()).toBe('Obserwuj')
  expect(
    screen
      .getByRole('button', { name: 'Niedostępny' })
      .hasAttribute('disabled'),
  ).toBe(true)
  expect(
    screen.getByRole('link', { name: 'Otwórz mapę' }).getAttribute('href'),
  ).toBe('/')
})

it('validates a sample description and clears it only after confirmation', async () => {
  const user = userEvent.setup()
  mount('/komponenty')
  const description = await screen.findByLabelText('Opis usterki')
  expect(
    screen
      .getByRole('button', { name: 'Wyczyść opis' })
      .hasAttribute('disabled'),
  ).toBe(true)
  await user.type(description, '          ')
  expect(description.getAttribute('aria-invalid')).toBe('true')
  await user.clear(description)
  await user.type(description, 'Dziura')
  expect(description.getAttribute('aria-invalid')).toBe('true')
  await user.type(description, ' na jezdni')
  expect(description.getAttribute('aria-invalid')).toBe('false')
  const trigger = screen.getByRole('button', { name: 'Wyczyść opis' })
  await user.click(trigger)
  expect(screen.getByRole('alertdialog')).toBeTruthy()
  await user.keyboard('{Escape}')
  await waitFor(() => expect(document.activeElement).toBe(trigger))
  expect(screen.getByDisplayValue('Dziura na jezdni')).toBe(description)
  await user.click(trigger)
  await user.click(screen.getByRole('button', { name: 'Anuluj' }))
  expect(screen.getByDisplayValue('Dziura na jezdni')).toBe(description)
  await user.click(trigger)
  await user.click(screen.getByRole('button', { name: 'Potwierdź' }))
  expect((description as HTMLTextAreaElement).value).toBe('')
  expect(screen.getByText('Opis wyczyszczony.')).toBeTruthy()
  await waitFor(() => expect(document.activeElement).toBe(description))
  await user.type(description, 'A')
  expect(screen.queryByText('Opis wyczyszczony.')).toBeNull()
})

it('shows all report statuses and replaces the skeleton with a sample report', async () => {
  mount('/komponenty')
  const toggle = await screen.findByRole('button', {
    name: 'Tryb wczytywania',
  })
  for (const label of [
    'Zgłoszone',
    'Przyjęte',
    'Przekazane do realizacji',
    'W realizacji',
    'Rozwiązane',
    'Odrzucone',
  ]) {
    expect(screen.getAllByText(label)[0].querySelector('svg')).toBeTruthy()
  }
  expect(screen.getByText('Wczytywanie…')).toBeTruthy()
  const user = userEvent.setup()
  await user.click(toggle)
  expect(toggle.getAttribute('aria-pressed')).toBe('false')
  expect(screen.queryByText('Wczytywanie…')).toBeNull()
  expect(screen.getByText(/Uszkodzona latarnia/)).toBeTruthy()
  await user.click(screen.getByRole('button', { name: 'Pokaż pustą listę' }))
  expect(screen.getByText('Brak zgłoszeń.')).toBeTruthy()
})

it('clears field errors when the sample values are corrected', async () => {
  const user = userEvent.setup()
  mount('/komponenty')
  const number = await screen.findByLabelText('Numer zgłoszenia')
  await user.clear(number)
  await user.type(number, '42')
  expect(number.hasAttribute('aria-describedby')).toBe(false)
  expect(number.getAttribute('aria-invalid')).toBe('false')
  const category = screen.getByLabelText('Brak kategorii')
  await user.selectOptions(category, 'Oświetlenie uliczne')
  expect(category.hasAttribute('aria-describedby')).toBe(false)
  expect(category.getAttribute('aria-invalid')).toBe('false')
  expect(screen.getByLabelText('Miasto').hasAttribute('disabled')).toBe(true)
})

it('opens a shared report and returns to its coordinates', async () => {
  vi.spyOn(api, 'get')
    .mockResolvedValueOnce({
      data: {
        data: {
          id: 42,
          status: 'submitted',
          description: 'Dziura na jezdni',
          category: { name: 'Drogi' },
          lat: 51.2,
          lng: 16.1,
          created_at: '2026-01-01T22:00:00Z',
        },
      },
    })
    .mockResolvedValue({ data: { status: 'ok', database: 'ok' } })
  const router = mount('/reports/42')
  expect(await screen.findByText('Dziura na jezdni')).toBeTruthy()
  expect(screen.getByText(/1 stycznia 2026/)).toBeTruthy()
  await userEvent.keyboard('{Escape}')
  await waitFor(() => expect(router.state.location.pathname).toBe('/'))
  expect(router.state.location.search).toMatchObject({
    lat: 51.2,
    lng: 16.1,
    zoom: 16,
  })
})
it.each(['404', 'rejected', 'empty'])(
  'hides unavailable details for %s',
  async (kind) => {
    const get = vi.spyOn(api, 'get')
    if (kind === '404')
      get.mockRejectedValue({ isAxiosError: true, response: { status: 404 } })
    else
      get.mockResolvedValue({
        data: {
          data:
            kind === 'empty'
              ? null
              : { status: 'rejected', description: 'Ukryte' },
        },
      })
    mount('/reports/42')
    expect(await screen.findByText('Nie znaleziono zgłoszenia.')).toBeTruthy()
    expect(screen.queryByText('Ukryte')).toBeNull()
  },
)
it('retries a failed request from the panel', async () => {
  vi.spyOn(api, 'get')
    .mockRejectedValueOnce(Error())
    .mockResolvedValueOnce({ data: { data: null } })
  mount('/reports/42')
  await userEvent.click(await screen.findByText('Spróbuj ponownie'))
  expect(await screen.findByText('Nie znaleziono zgłoszenia.')).toBeTruthy()
})
