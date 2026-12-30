# MENEL — frontend

MENEL to platforma do zgłaszania usterek miejskich w Legnicy. Mieszkańcy będą mogli wskazać problem na mapie i śledzić postęp naprawy, a pracownicy urzędu będą obsługiwać zgłoszenia.

## Uruchomienie lokalne

### Instalacja Repozytorium

```sh
git clone https://github.com/januszex-ai/Projekt-3-rok-I-semestr---frontend.git frontend
cd frontend
```

### Instalacja zależności

```sh
npm ci
npm run dev
```

Otwórz [http://localhost:5173](http://localhost:5173).

## Połączenie z backendem

Uruchom [backend MENEL](https://github.com/januszex-ai/Projekt-3-rok-I-semestr---backend/tree/develop#readme) zgodnie z jego instrukcją.
W trybie deweloperskim Vite przekazuje żądania z prefiksami `/api` i `/sanctum` do `http://localhost:8000`, zachowując ścieżkę.
W kodzie frontendu używaj ścieżek względnych (np. `/api/v1/reports` i `/sanctum/csrf-cookie`).

Aby sprawdzić połączenie, otwórz [health check przez Vite](http://localhost:5173/api/v1/health).
Jeśli żądanie się nie powiedzie, sprawdź [ten sam adres bezpośrednio w backendzie](http://localhost:8000/api/v1/health).
Gdy backend działa na innym porcie, zmień wartość `backend` w [vite.config.ts](./vite.config.ts) i uruchom Vite ponownie.

## Kontrola kodu

Przed otwarciem PR-a uruchom w katalogu frontendu trzy polecenia.

```sh
npm run format:check
npm run lint
npm run build
```

Prettier sprawdza formatowanie,
ESLint analizuje kod i reguły hooków Reacta.
Polecenie `npm run build` najpierw sprawdza typy, a następnie zapisuje wersję produkcyjną w `dist/`.

- `npm run format` - poprawia formatowanie plików na dysku.
- `npm run type-check` - sprawdza typy bez budowania aplikacji.

## Interfejs i projekt

Frontend korzysta z:

- React
- TypeScript
- Vite
- Tailwind CSS v4 + shadcn/ui z Radix i ikonami Lucide

Alias `@/` wskazuje na [src/](./src).

- [Figma — MENEL Design System & UI](https://www.figma.com/design/QK5OxuDTo066kJYKTpUDSF)
- [Tablica projektu](https://github.com/orgs/januszex-ai/projects/5)
- [Zasady współpracy i otwierania PR-ów](https://github.com/januszex-ai/.github/blob/main/CONTRIBUTING.md)

## Zespół

| Osoba       | Odpowiedzialność                         |
| ----------- | ---------------------------------------- |
| Kacper B.   | Product Owner, frontend i testy          |
| Paweł D.    | Lider projektu (PPSI2), backend i DevOps |
| Grzegorz S. | Backend, DevOps i testy                  |
| Tobiasz J.  | Project Manager i testy                  |

## Podgląd komponentów

W katalogu frontend uruchom na Node.js 24 polecenia `npm ci` i `npm run dev`.
Otwórz [podgląd komponentów](http://localhost:5173/komponenty).
Przełącz obserwowanie i sprawdź oba motywy w menu. Przykład działa lokalnie,
bez logowania i zapisu w bazie. Odświeżenie strony resetuje jego stan.

## Local verification

Run `npm ci`, `npm run lint`, `npm run type-check`, `npm test` and `npm run build` on Node 24.
Vitest uses jsdom and mocks the WebGL map and health response. For a browser check, run `npm run dev` with the API at localhost:8000. Load / at 360, 768 and 1280 px. Verify attribution, menu, theme and zoom. Stop the API, reload, restart the API and retry. The alert should disappear while the map stays mounted.

The raster map uses OpenStreetMap tiles and a local MapLibre worker. The mapcn adaptation is licensed under MIT (src/components/ui/map.LICENSE). Review the [tile usage policy](https://operations.osmfoundation.org/policies/tiles/) before deployment.

## F090 — routing and server state

TanStack Router uses files in src/routes. The Vite plugin generates src/routeTree.gen.ts on dev startup and build. Commit the generated tree so type-check works on a clean checkout. Use typed Link targets, e.g. /reports/$id with an id parameter. The public URL stays /reports/42.

Map links accept lat, lng and zoom, e.g. /?lat=51.207&lng=16.1619&zoom=15. Zod discards invalid values. The center defaults to Legnica if either coordinate is missing. Moving the map replaces the current history entry. The location button alone does not write GPS coordinates to the URL. Moving or zooming afterwards updates the shared center.

The router and React Query share one QueryClient. Hovering or focusing a map link can prefetch health for five seconds. Map rendering stays independent of API availability.

For local Router and Query Devtools set VITE_DEVTOOLS=true in .env.local and restart npm run dev. Production builds omit both panels.
