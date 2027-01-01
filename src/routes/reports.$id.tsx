import { createFileRoute, notFound, useRouter } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { Dialog } from 'radix-ui'
import { X, MapPin, Camera, History, MessagesSquare, Bell } from 'lucide-react'
import { useCallback, useState } from 'react'
import { api } from '@/lib/api'
import { StatusBadge, type Status } from '@/ui'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { Map, MapMarker } from '@/components/ui/map'
import { cityStyle } from '@/city-map'

export const Route = createFileRoute('/reports/$id')({
  beforeLoad: ({ params }) => {
    if (
      !/^[1-9]\d*$/.test(params.id) ||
      !Number.isSafeInteger(Number(params.id))
    )
      throw notFound()
  },
  component: ReportDetails,
})
type Report = {
  id: number
  category: { name: string }
  description: string
  status: Status
  created_at: string
  lat: number
  lng: number
}
const date = new Intl.DateTimeFormat('pl-PL', {
  dateStyle: 'long',
  timeStyle: 'short',
  timeZone: 'Europe/Warsaw',
})
const sections = [
  ['Zdjęcia', Camera],
  ['Historia zgłoszenia', History],
  ['Komentarze', MessagesSquare],
  ['Akcje', Bell],
] as const

function Location({ report }: { report: Report }) {
  const [failed, setFailed] = useState(false)
  const fail = useCallback(() => setFailed(true), [])
  if (failed) return null
  return (
    <div
      aria-hidden
      className="fixed inset-x-0 top-0 bottom-[60dvh] pointer-events-none tablet:bottom-0 tablet:left-96"
      inert
    >
      <Map
        style={cityStyle}
        initialCenter={[report.lng, report.lat]}
        initialZoom={16}
        onFailure={fail}
      >
        <MapMarker longitude={report.lng} latitude={report.lat}>
          <MapPin className="size-12 rounded-full bg-primary p-2 text-primary-foreground shadow-panel" />
        </MapMarker>
      </Map>
    </div>
  )
}

function ReportDetails() {
  const { id } = Route.useParams()
  const router = useRouter()
  const detail = useQuery({
    queryKey: ['report', Number(id)],
    queryFn: async ({ signal }) => {
      try {
        const { data } = await api.get<{ data: Report | null }>(
          'reports/' + id,
          { signal },
        )
        return data.data?.status === 'rejected' ? null : data.data
      } catch (e) {
        if (isAxiosError(e) && e.response?.status === 404) return null
        throw e
      }
    },
    retry: false,
  })
  const report = detail.isError ? null : detail.data
  function close() {
    if (
      router.state.location.state.fromReportMap &&
      router.history.canGoBack()
    ) {
      router.history.back()
      return
    }
    void router.navigate({
      to: '/',
      replace: true,
      search: report ? { lat: report.lat, lng: report.lng, zoom: 16 } : {},
    })
  }
  return (
    <>
      {report && <Location key={id} report={report} />}
      <Dialog.Root
        open
        onOpenChange={(open) => {
          if (!open) close()
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-30 bg-overlay/20" />
          <Dialog.Content
            data-located={!!report}
            aria-describedby={undefined}
            className="fixed inset-x-0 bottom-0 z-40 max-h-[75dvh] data-[located=true]:h-[60dvh] tablet:data-[located=true]:h-auto overflow-y-auto overscroll-contain rounded-t-xl border border-input bg-card text-card-foreground shadow-panel tablet:inset-auto tablet:left-4 tablet:top-20 tablet:w-96 tablet:max-h-[calc(100dvh-6rem)] tablet:rounded-xl"
          >
            <div className="sticky top-0 flex items-center justify-between gap-2 border-b bg-card px-4 py-2">
              <Dialog.Title asChild>
                <h1 className="font-semibold wrap-anywhere">
                  Szczegóły zgłoszenia #{id}
                </h1>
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
            <div className="space-y-4 p-4 wrap-anywhere">
              {detail.isPending ? (
                <div role="status" className="space-y-3">
                  Wczytywanie szczegółów…
                  <Skeleton className="h-8" />
                  <Skeleton className="h-24" />
                </div>
              ) : detail.isError ? (
                <div className="space-y-3">
                  <p role="alert">
                    Nie udało się pobrać szczegółów zgłoszenia.
                  </p>
                  <Button
                    className="min-h-12"
                    disabled={detail.isFetching}
                    onClick={() => void detail.refetch()}
                  >
                    Spróbuj ponownie
                  </Button>
                </div>
              ) : !report ? (
                <div className="space-y-3">
                  <p role="status">Nie znaleziono zgłoszenia.</p>
                  <Button className="min-h-12" onClick={close}>
                    Wróć do mapy
                  </Button>
                </div>
              ) : (
                <>
                  <div className="space-y-2">
                    <StatusBadge status={report.status} />
                    <h2 className="text-xl font-semibold">
                      {report.category.name}
                    </h2>
                    <time
                      className="block text-sm text-muted-foreground"
                      dateTime={report.created_at}
                    >
                      {date.format(new Date(report.created_at))}
                    </time>
                  </div>
                  <p className="whitespace-pre-wrap">{report.description}</p>
                  <ul className="divide-y border-t">
                    {sections.map(([text, Icon]) => (
                      <li
                        key={text}
                        className="flex flex-wrap items-center gap-2 py-3 text-sm"
                      >
                        <Icon aria-hidden className="size-4" />
                        {text}
                        <span className="ml-auto text-muted-foreground">
                          Wkrótce
                        </span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  )
}
