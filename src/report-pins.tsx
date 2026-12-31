import { useCallback, useEffect, useState } from 'react'
import { useQuery, keepPreviousData } from '@tanstack/react-query'
import {
  Armchair,
  Construction,
  Lightbulb,
  Signpost,
  Trash2,
  CircleHelp,
  X,
} from 'lucide-react'
import { Dialog } from 'radix-ui'
import { MapMarker, useMap } from '@/components/ui/map'
import { Button } from '@/components/ui/button'
import { api } from '@/lib/api'
import { statuses, StatusBadge, type Status } from '@/ui'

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
export function pinParams(bbox: string, resolved: boolean) {
  return resolved
    ? {
        bbox,
        status: [
          'submitted',
          'accepted',
          'assigned',
          'in_progress',
          'resolved',
        ],
      }
    : { bbox }
}

function Details({ pin, category }: { pin: Pin; category: string }) {
  const detail = useQuery({
    queryKey: ['report', pin.id],
    queryFn: async ({ signal }) =>
      (
        await api.get<{
          data: {
            description: string
            status: Status
            category: { name: string }
          }
        }>('reports/' + pin.id, { signal })
      ).data.data,
    retry: false,
  })
  return (
    <Dialog.Portal>
      <Dialog.Overlay className="fixed inset-0 z-30 bg-overlay/40" />
      <Dialog.Content
        className="fixed inset-x-3 bottom-4 z-40 max-h-[80dvh] space-y-3 overflow-auto rounded-xl border border-input bg-card p-4 shadow-panel tablet:inset-auto tablet:left-4 tablet:top-20 tablet:w-96"
        aria-describedby={undefined}
      >
        <div className="flex items-center justify-between gap-2">
          <Dialog.Title className="font-semibold wrap-anywhere">
            #{pin.id} · {detail.data?.category.name ?? category}
          </Dialog.Title>
          <Dialog.Close asChild>
            <Button
              variant="outline"
              aria-label="Zamknij szczegóły"
              className="size-12"
            >
              <X />
            </Button>
          </Dialog.Close>
        </div>
        <StatusBadge status={detail.data?.status ?? pin.status} />
        {detail.isPending ? (
          <p role="status">Wczytywanie szczegółów…</p>
        ) : detail.isError ? (
          <div role="alert">
            Nie udało się pobrać szczegółów.{' '}
            <Button
              className="min-h-12"
              variant="outline"
              onClick={() => void detail.refetch()}
            >
              Ponów
            </Button>
          </div>
        ) : (
          <p className="whitespace-pre-wrap wrap-anywhere">
            {detail.data.description}
          </p>
        )}
      </Dialog.Content>
    </Dialog.Portal>
  )
}
export function ReportPins() {
  const map = useMap()
  const [resolved, setResolved] = useState(false)
  const [selected, setSelected] = useState<Pin | null>(null)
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
  const pins = useQuery({
    queryKey: ['pins', bbox, resolved],
    queryFn: async ({ signal }) =>
      (
        await api.get<{ data: Pin[] }>('reports', {
          params: pinParams(bbox, resolved),
          signal,
        })
      ).data.data,
    placeholderData: keepPreviousData,
    retry: false,
  })
  function label(pin: Pin) {
    return (
      categories.data?.find((c) => c.id === pin.category.id)?.name ??
      'Kategoria ' + pin.category.id
    )
  }
  const visible = pins.data ?? []
  // Keep the active trigger mounted if a refresh drops the selected report.
  const detached = selected && !visible.some((pin) => pin.id === selected.id)
  const markers = detached ? [...visible, selected] : visible
  return (
    <>
      {markers.map((pin) => {
        const [status, Icon, color] = statuses[pin.status]
        const CategoryIcon = icons[pin.category.icon] ?? CircleHelp
        const name = '#' + pin.id + ' · ' + label(pin) + ' · ' + status
        return (
          <MapMarker key={pin.id} longitude={pin.lng} latitude={pin.lat}>
            <Dialog.Root
              open={selected?.id === pin.id}
              onOpenChange={(open) => {
                setSelected(open ? pin : null)
                if (!open && detached) map.getCanvas().focus()
              }}
            >
              <Dialog.Trigger asChild>
                <button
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
              </Dialog.Trigger>
              {selected?.id === pin.id && (
                <Details pin={pin} category={label(pin)} />
              )}
            </Dialog.Root>
          </MapMarker>
        )
      })}
      <div className="absolute left-3 top-20 max-w-[calc(100%-5rem)] rounded-xl bg-card px-3 text-sm shadow-panel tablet:left-4">
        <label className="flex min-h-12 cursor-pointer items-center gap-2">
          <input
            className="size-5 accent-primary"
            type="checkbox"
            checked={resolved}
            onChange={(e) => setResolved(e.target.checked)}
          />
          Pokaż rozwiązane
        </label>
        <div
          role={pins.isError ? 'alert' : 'status'}
          className="empty:hidden pb-2"
        >
          {pins.isFetching ? (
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
            'Brak zgłoszeń w tym obszarze.'
          ) : null}
        </div>
      </div>
    </>
  )
}
