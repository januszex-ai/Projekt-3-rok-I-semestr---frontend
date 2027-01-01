// @vitest-environment jsdom
import { vi, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { api } from './lib/api'
import { ReportPins } from './report-pins'
import type { ReactNode } from 'react'
const navigate = vi.hoisted(() => vi.fn())
vi.mock('@tanstack/react-router', () => ({
  useSearch: () => search,
  useLocation: () => undefined,
  useNavigate: () => navigate,
}))
let search: Record<string, unknown> = {}
let west = 16
let move: () => void
const map = {
  getBounds: () => ({
    getWest: () => west,
    getEast: () => 17,
    getSouth: () => 51,
    getNorth: () => 52,
  }),
  on: (_: string, cb: () => void) => {
    move = cb
  },
  off: vi.fn(),
}
vi.mock('@/components/ui/map', () => ({
  useMap: () => map,
  MapMarker: ({ children }: { children: ReactNode }) => children,
}))
afterEach(() => {
  navigate.mockClear()
  cleanup()
  vi.restoreAllMocks()
  west = 16
  search = {}
})
function mount() {
  render(
    <QueryClientProvider
      client={
        new QueryClient({ defaultOptions: { queries: { retry: false } } })
      }
    >
      <ReportPins />
    </QueryClientProvider>,
  )
}
const pin = {
  id: 1,
  category: { id: 3, icon: 'signpost' },
  status: 'submitted',
  lat: 51.2,
  lng: 16.1,
}
it('omits default statuses, opens details and includes all active statuses with resolved', async () => {
  const get = vi.spyOn(api, 'get').mockImplementation(async (path) => ({
    data: {
      data:
        path === 'categories'
          ? [{ id: 3, name: 'Znaki drogowe' }]
          : path === 'reports'
            ? [pin]
            : { ...pin, description: 'Przekrzywiony znak' },
    },
  }))
  mount()
  const user = userEvent.setup()
  await user.click(
    await screen.findByRole('button', { name: /Znaki drogowe · Zgłoszone/ }),
  )
  expect(navigate).toHaveBeenNthCalledWith(
    1,
    expect.objectContaining({
      replace: true,
      search: true,
      state: { reportReturn: { id: 1 } },
    }),
  )
  expect(navigate).toHaveBeenCalledWith({
    to: '/reports/$id',
    params: { id: '1' },
    state: { fromReportMap: true },
  })
  expect(get.mock.calls.find((c) => c[0] === 'reports')?.[1]?.params).toEqual({
    bbox: '16,51,17,52',
  })
  await user.click(screen.getByRole('checkbox'))
  expect(navigate.mock.calls.at(-1)?.[0].search({}).status).toEqual([
    'submitted',
    'accepted',
    'assigned',
    'in_progress',
    'resolved',
  ])
})
it('debounces movement, keeps pins during refresh and retries failed requests', async () => {
  let fail = true
  const get = vi.spyOn(api, 'get').mockImplementation(async (path) => {
    if (path === 'categories') return { data: { data: [] } }
    if (west === 16) return { data: { data: [pin] } }
    if (fail) throw Error()
    return { data: { data: [] } }
  })
  mount()
  await screen.findByRole('button', { name: /Zgłoszone/ })
  west = 16.1
  move()
  move()
  expect(screen.getByRole('button', { name: /Zgłoszone/ })).toBeTruthy()
  await screen.findByText(/Nie udało się pobrać zgłoszeń/)
  expect(get.mock.calls.filter((c) => c[0] === 'reports')).toHaveLength(2)
  fail = false
  await userEvent.click(screen.getByText('Ponów'))
  expect(await screen.findByText(/Brak zgłoszeń/)).toBeTruthy()
})

it('combines multiple categories, statuses and dates without losing the map position', async () => {
  vi.spyOn(api, 'get').mockImplementation(async (path) => ({
    data: {
      data:
        path === 'categories'
          ? [
              { id: 2, name: 'Drogi' },
              { id: 3, name: 'Znaki' },
            ]
          : [],
    },
  }))
  mount()
  const u = userEvent.setup()
  await u.click(await screen.findByText('Filtry'))
  for (const label of [
    'Drogi',
    'Znaki',
    'Przyjęte',
    'Przekazane do realizacji',
    'W realizacji',
    'Rozwiązane',
  ])
    await u.click(await screen.findByLabelText(label))
  await u.type(screen.getByLabelText('Od'), '2026-12-01')
  await u.type(screen.getByLabelText('Do'), '2026-11-30')
  expect(screen.getByText('Zastosuj').hasAttribute('disabled')).toBe(true)
  await u.clear(screen.getByLabelText('Do'))
  await u.type(screen.getByLabelText('Do'), '2027-01-01')
  await u.click(screen.getByText('Zastosuj'))
  expect(navigate.mock.calls.at(-1)?.[0].search({ zoom: 14 })).toEqual({
    zoom: 14,
    category: [2, 3],
    status: ['submitted', 'resolved'],
    from: '2026-12-01',
    to: '2027-01-01',
  })
})

it('rejects reversed dates in shared links and preserves coordinates on reset', async () => {
  search = { from: '2026-12-01', to: '2026-11-01' }
  const get = vi.spyOn(api, 'get').mockResolvedValue({ data: { data: [] } })
  mount()
  expect(await screen.findByText('Popraw zakres dat w filtrach.')).toBeTruthy()
  expect(get.mock.calls.some((c) => c[0] === 'reports')).toBe(false)
  await userEvent.click(screen.getByText('Wyczyść filtry'))
  expect(
    navigate.mock.calls.at(-1)?.[0].search({ ...search, lat: 51.2 }),
  ).toEqual({ lat: 51.2 })
})
