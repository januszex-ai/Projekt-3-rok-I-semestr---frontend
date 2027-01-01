import { FilterBar } from './filter-bar'
import { normalizeFilters } from './map-filters'
import { EmptyState } from '@/components/reports'
import { useCallback, useEffect, useState, useRef } from 'react'
import { useQuery, hashKey } from '@tanstack/react-query'
import {
  Armchair,
  Construction,
  Lightbulb,
  Signpost,
  Trash2,
  CircleHelp,
} from 'lucide-react'
import { useNavigate, useLocation, useSearch } from '@tanstack/react-router'
declare module '@tanstack/react-router' {
  interface HistoryState {
    fromReportMap?: boolean
    reportReturn?: { id: number }
  }
}
import { MapMarker, useMap } from '@/components/ui/map'
import { Button } from '@/components/ui/button'
import { api } from '@/lib/api'
import { statuses, type Status } from '@/ui'

type Pin = {
  id: number
  lat: number
  lng: number
  category: { id: number; slug: string; icon: string }
  status: Status
}
type Category = { id: number; name: string }
const icons: Record<string, typeof Lightbulb> = {
  lightbulb: Lightbulb,
  construction: Construction,
  signpost: Signpost,
  armchair: Armchair,
  'trash-2': Trash2,
}
export function ReportPins() {
  const map = useMap()
  const previous = useLocation({ select: (l) => l.state.reportReturn })
  const focusId = useRef(previous?.id)
  const filters = normalizeFilters(useSearch({ from: '/' }))
  const navigate = useNavigate()
  const bounds = useCallback(() => {
    const b = map.getBounds()
    return [
      Math.max(-180, Math.min(179.9999999, b.getWest())),
      Math.max(-90, b.getSouth()),
      Math.min(180, Math.max(-179.9999999, b.getEast())),
      Math.min(90, b.getNorth()),
    ].join(',')
  }, [map])
  const [bbox, setBbox] = useState(bounds)
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    function schedule() {
      clearTimeout(timer)
      timer = setTimeout(() => setBbox(bounds()), 250)
    }
    map.on('moveend', schedule)
    return () => {
      clearTimeout(timer)
      map.off('moveend', schedule)
    }
  }, [map, bounds])
  const categories = useQuery({
    queryKey: ['categories'],
    queryFn: async ({ signal }) =>
      (await api.get<{ data: Category[] }>('categories', { signal })).data.data,
    staleTime: 300000,
  })
  const invalidRange = !!(
    filters.from &&
    filters.to &&
    filters.from > filters.to
  )
  const filtered = Object.values(filters).some(Boolean)
  const pins = useQuery({
    enabled: !invalidRange,
    queryKey: ['pins', bbox, filters],
    queryFn: async ({ signal }) =>
      (
        await api.get<{ data: Pin[] }>('reports', {
          params: { bbox, ...filters },
          signal,
        })
      ).data.data,
    placeholderData: (data, previous) =>
      hashKey([previous?.queryKey[2]]) === hashKey([filters])
        ? data
        : undefined,
    retry: false,
  })
  useEffect(() => {
    if (!focusId.current || pins.isPending) return
    const frame = requestAnimationFrame(() => {
      const trigger = map
        .getContainer()
        .querySelector<HTMLButtonElement>(
          '[data-report-id="' + focusId.current + '"]',
        )
      ;(trigger ?? map.getCanvas()).focus({ preventScroll: true })
      focusId.current = undefined
      void navigate({
        to: '/',
        replace: true,
        resetScroll: false,
        search: true,
        state: (prev) => ({ ...prev, reportReturn: undefined }),
      })
    })
    return () => cancelAnimationFrame(frame)
  }, [map, pins.isPending, navigate])
  async function openReport(id: number) {
    await navigate({
      to: '/',
      replace: true,
      resetScroll: false,
      search: true,
      state: { reportReturn: { id } },
    })
    await navigate({
      to: '/reports/$id',
      params: { id: String(id) },
      state: { fromReportMap: true },
    })
  }
  function label(pin: Pin) {
    return (
      categories.data?.find((c) => c.id === pin.category.id)?.name ??
      'Kategoria ' + pin.category.id
    )
  }
  const markers = pins.data ?? []
  return (
    <>
      {markers.map((pin) => {
        const [status, Icon, color] = statuses[pin.status]
        const CategoryIcon = icons[pin.category.icon] ?? CircleHelp
        const name = '#' + pin.id + ' · ' + label(pin) + ' · ' + status
        return (
          <MapMarker key={pin.id} longitude={pin.lng} latitude={pin.lat}>
            <button
              data-report-id={pin.id}
              onClick={() => void openReport(pin.id)}
              type="button"
              aria-label={name}
              title={name}
              className="relative grid size-11 cursor-pointer place-items-center rounded-full border-2 border-primary bg-card text-foreground shadow-panel focus-visible:ring-offset-2 focus-visible:ring-offset-card focus-visible:ring-4 focus-visible:ring-ring"
            >
              <CategoryIcon aria-hidden className="size-5" />
              <span
                className={
                  'absolute -bottom-1 -right-1 rounded-full border border-current p-1 ' +
                  color
                }
              >
                <Icon aria-hidden className="size-3" />
              </span>
            </button>
          </MapMarker>
        )
      })}
      <div className="absolute z-10 left-3 top-20 max-w-[calc(100%-5rem)] rounded-xl bg-card px-3 text-sm shadow-panel tablet:left-4">
        <FilterBar
          filters={filters}
          categories={categories}
          apply={(value) =>
            void navigate({
              to: '/',
              search: (prev) => ({ ...prev, ...value }),
              resetScroll: false,
            })
          }
        />
        <div
          role={pins.isError ? 'alert' : pins.isFetching ? 'status' : undefined}
          className="empty:hidden pb-2"
        >
          {invalidRange ? (
            <p role="alert">Popraw zakres dat w filtrach.</p>
          ) : pins.isFetching ? (
            pins.isPlaceholderData ? (
              'Aktualizowanie zgłoszeń…'
            ) : (
              'Wczytywanie zgłoszeń…'
            )
          ) : pins.isError ? (
            <>
              <p>Nie udało się pobrać zgłoszeń.</p>
              <Button
                className="min-h-12"
                variant="outline"
                onClick={() => void pins.refetch()}
              >
                Ponów
              </Button>
            </>
          ) : !pins.data?.length ? (
            <EmptyState
              message={
                filtered
                  ? 'Brak zgłoszeń pasujących do filtrów.'
                  : 'Brak zgłoszeń w tym obszarze.'
              }
            />
          ) : null}
        </div>
        {filtered &&
          !pins.isFetching &&
          (invalidRange || pins.isError || !pins.data?.length) && (
            <Button
              variant="outline"
              className="mb-2 min-h-12"
              onClick={() =>
                void navigate({
                  to: '/',
                  search: (prev) => ({ ...prev, ...normalizeFilters({}) }),
                  resetScroll: false,
                })
              }
            >
              Wyczyść filtry
            </Button>
          )}
      </div>
    </>
  )
}
