// @vitest-environment jsdom
import { vi, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { api } from './lib/api'
import { ReportPins } from './report-pins'
import type { ReactNode } from 'react'
const navigate = vi.hoisted(() => vi.fn())
vi.mock('@tanstack/react-router', () => ({
  useLocation: () => undefined,
  useNavigate: () => navigate,
}))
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
  cleanup()
  vi.restoreAllMocks()
  west = 16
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
      state: { reportReturn: { id: 1, resolved: false } },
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
  await waitFor(() =>
    expect(get.mock.calls.at(-1)?.[1]?.params).toMatchObject({
      status: ['submitted', 'accepted', 'assigned', 'in_progress', 'resolved'],
    }),
  )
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
