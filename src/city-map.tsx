import { ReportPins } from './report-pins'
import { useCallback, useEffect, useState } from 'react'
import { Link, getRouteApi } from '@tanstack/react-router'
import { queryOptions, useQuery } from '@tanstack/react-query'
import type { StyleSpecification } from 'maplibre-gl'
import {
  LocateFixed,
  Minus,
  Plus,
  Maximize,
  Minimize,
  AlertCircle,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Map, useMap } from '@/components/ui/map'
import { api, errorMessage } from '@/lib/api'

const center: [number, number] = [16.1619, 51.207]
export const cityStyle: StyleSpecification = {
  version: 8,
  sources: {
    osm: {
      type: 'raster',
      tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
      tileSize: 256,
      maxzoom: 19,
      attribution:
        '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
    },
  },
  layers: [
    {
      id: 'osm',
      type: 'raster',
      source: 'osm',
      paint: { 'raster-saturation': -0.65 },
    },
  ],
}
class UnhealthyService extends Error {}
async function checkHealth({ signal }: { signal: AbortSignal }) {
  const { data } = await api.get('health', { signal })
  if (data?.status !== 'ok' || data?.database !== 'ok')
    throw new UnhealthyService()
  return true
}
export const healthOptions = queryOptions({
  queryKey: ['health'],
  queryFn: checkHealth,
  retry: false,
  networkMode: 'always',
  staleTime: 5000,
})
const mapRoute = getRouteApi('/')
function ViewportSync() {
  const map = useMap()
  const navigate = mapRoute.useNavigate()
  const { lat, lng, zoom = 14 } = mapRoute.useSearch()
  useEffect(() => {
    const target =
      lat !== undefined && lng !== undefined
        ? ([lng, lat] as [number, number])
        : center
    const current = map.getCenter()
    if (
      Math.abs(current.lng - target[0]) > 0.00001 ||
      Math.abs(current.lat - target[1]) > 0.00001 ||
      Math.abs(map.getZoom() - zoom) > 0.001
    ) {
      map.jumpTo({ center: target, zoom })
    }
  }, [map, lat, lng, zoom])
  useEffect(() => {
    function save(event: object) {
      if ('privateLocation' in event && event.privateLocation) return
      const position = map.getCenter()
      void navigate({
        replace: true,
        resetScroll: false,
        search: (prev) => ({
          ...prev,
          lat: Number(position.lat.toFixed(5)),
          lng: Number(position.lng.toFixed(5)),
          zoom: Number(map.getZoom().toFixed(3)),
        }),
      })
    }
    map.on('moveend', save)
    return () => {
      map.off('moveend', save)
    }
  }, [map, navigate])
  return null
}
function Controls() {
  const map = useMap()
  const [message, setMessage] = useState('')
  const [expanded, setExpanded] = useState(!!document.fullscreenElement)
  useEffect(() => {
    const sync = () => setExpanded(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [])
  function locate() {
    setMessage('Ustalanie pozycji…')
    function failed() {
      setMessage(
        'Nie udało się ustalić pozycji. Sprawdź dostęp do lokalizacji.',
      )
    }
    if (!navigator.geolocation) return failed()
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        map.jumpTo(
          { center: [coords.longitude, coords.latitude], zoom: 16 },
          { privateLocation: true },
        )
        setMessage('')
      },
      failed,
      { timeout: 10000 },
    )
  }
  return (
    <>
      <div className="absolute right-3 bottom-24 flex flex-col rounded-xl bg-card shadow-panel tablet:top-20 tablet:right-4 tablet:bottom-auto">
        <Button
          className="size-12"
          variant="ghost"
          aria-label="Moja pozycja"
          onClick={locate}
        >
          <LocateFixed />
        </Button>
        <Button
          className="size-12"
          variant="ghost"
          aria-label="Przybliż"
          onClick={() => map.zoomIn()}
        >
          <Plus />
        </Button>
        <Button
          className="size-12"
          variant="ghost"
          aria-label="Oddal"
          onClick={() => map.zoomOut()}
        >
          <Minus />
        </Button>
        {document.fullscreenEnabled && (
          <Button
            className="hidden size-12 tablet:flex"
            variant="ghost"
            aria-label={expanded ? 'Zamknij pełny ekran' : 'Pełny ekran'}
            onClick={async () => {
              try {
                if (document.fullscreenElement) await document.exitFullscreen()
                else await document.documentElement.requestFullscreen()
              } catch {
                setMessage('Pełny ekran jest niedostępny.')
              }
            }}
          >
            {expanded ? <Minimize /> : <Maximize />}
          </Button>
        )}
      </div>
      <span role="status" className="sr-only">
        {message}
      </span>
      {message && (
        <div className="absolute bottom-40 left-3 right-3 mx-auto max-w-sm rounded-lg bg-card p-3 text-sm shadow-panel">
          {message}
          <Button
            className="min-h-12"
            variant="link"
            onClick={() => setMessage('')}
          >
            Zamknij
          </Button>
        </div>
      )}
    </>
  )
}
export function CityMap() {
  const { lat, lng, zoom = 14 } = mapRoute.useSearch()
  const health = useQuery(healthOptions)
  const [retrying, setRetrying] = useState(false)
  const [failed, setFailed] = useState(false)
  const fail = useCallback(() => setFailed(true), [])
  return (
    <section
      aria-label="Mapa Legnicy"
      className="fixed inset-0 overflow-hidden"
    >
      <h1 className="sr-only">Mapa Legnicy</h1>
      {failed ? (
        <div
          role="alert"
          className="flex h-full flex-col items-center justify-center gap-3"
        >
          <p>Nie udało się wczytać mapy.</p>
          <Button className="h-12" onClick={() => setFailed(false)}>
            Wczytaj mapę ponownie
          </Button>
        </div>
      ) : (
        <Map
          initialZoom={zoom}
          initialCenter={
            lat !== undefined && lng !== undefined ? [lng, lat] : center
          }
          style={cityStyle}
          onFailure={fail}
        >
          <ViewportSync />
          {!health.isError && <ReportPins />}
          <Controls />
        </Map>
      )}
      {health.isPending && !retrying && (
        <span className="sr-only" role="status">
          Łączenie z serwisem zgłoszeń…
        </span>
      )}
      {(health.isError || retrying) && (
        <div
          role="alert"
          className="absolute top-20 left-3 flex max-w-sm flex-wrap items-center gap-2 rounded-xl bg-card p-3 text-sm shadow-panel right-3 tablet:right-auto tablet:left-4"
        >
          <AlertCircle
            aria-hidden
            className="size-5 shrink-0 text-destructive-text"
          />
          <span className="flex-1">
            {retrying
              ? 'Sprawdzam dostępność serwisu…'
              : health.error instanceof UnhealthyService
                ? 'Serwis zgłoszeń jest chwilowo niedostępny.'
                : errorMessage(health.error)}
          </span>
          <Button
            variant="secondary"
            className="h-12"
            disabled={retrying || health.isFetching}
            onClick={() => {
              setRetrying(true)
              void health.refetch().finally(() => setRetrying(false))
            }}
          >
            {health.isFetching ? 'Łączenie…' : 'Spróbuj ponownie'}
          </Button>
        </div>
      )}
      <Button
        asChild
        className="absolute bottom-10 right-3 h-12 px-4 shadow-panel tablet:hidden"
      >
        <Link to="/reports/new">
          <Plus />
          Zgłoś usterkę
        </Link>
      </Button>
    </section>
  )
}
