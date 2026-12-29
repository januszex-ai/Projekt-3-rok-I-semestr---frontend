// Adapted from mapcn's Map and useMap (https://www.mapcn.dev/r/map.json).
// MIT license in map.LICENSE. Keep only the raster map lifecycle and bundle the worker locally.
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import type { Map as MapInstance, StyleSpecification } from 'maplibre-gl'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url'
import 'maplibre-gl/dist/maplibre-gl.css'

const MapContext = createContext<MapInstance | null>(null)
export function useMap() {
  const map = useContext(MapContext)
  if (!map) throw new Error('useMap must be used within a Map component')
  return map
}
interface MapProps {
  children: ReactNode
  style: StyleSpecification
  initialCenter: [number, number]
  initialZoom: number
  onFailure: () => void
}
export function Map({
  children,
  style,
  initialCenter,
  initialZoom,
  onFailure,
}: MapProps) {
  const initial = useRef({ center: initialCenter, zoom: initialZoom })
  const containerRef = useRef<HTMLDivElement>(null)
  const [map, setMap] = useState<MapInstance | null>(null)
  const [loaded, setLoaded] = useState(false)
  useEffect(() => {
    let cancelled = false
    let instance: MapInstance | undefined
    const timer = setTimeout(onFailure, 20000)
    import('maplibre-gl')
      .then((lib) => {
        if (cancelled || !containerRef.current) return
        lib.setWorkerUrl(workerUrl)
        instance = new lib.Map({
          container: containerRef.current,
          style,
          ...initial.current,
          maxZoom: 19,
          renderWorldCopies: false,
          attributionControl: { compact: false },
          locale: {
            'Map.Title': 'Mapa Legnicy',
            'AttributionControl.ToggleAttribution':
              'Pokaż lub ukryj źródła mapy',
          },
        })
        instance
          .getCanvas()
          .setAttribute(
            'aria-description',
            'Przesuwaj mapę strzałkami. Użyj plusa lub minusa, aby zmienić skalę.',
          )
        let receivedTile = false
        instance.on('sourcedata', (event) => {
          if (event.sourceId === 'osm' && event.tile?.state === 'loaded')
            receivedTile = true
        })
        instance.on('error', (event) => {
          if (!('tile' in event)) onFailure()
        })
        instance.once('load', () => {
          clearTimeout(timer)
          if (receivedTile) setLoaded(true)
          else onFailure()
        })
        setMap(instance)
      })
      .catch(() => {
        if (!cancelled) onFailure()
      })
    return () => {
      cancelled = true
      clearTimeout(timer)
      instance?.remove()
    }
  }, [style, onFailure])
  return (
    <MapContext.Provider value={map}>
      <div ref={containerRef} className="h-full w-full" />
      {!loaded && (
        <p
          role="status"
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-lg bg-card p-3 shadow-panel"
        >
          Wczytywanie mapy…
        </p>
      )}
      {map && children}
    </MapContext.Provider>
  )
}
