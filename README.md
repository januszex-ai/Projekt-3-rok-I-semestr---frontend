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

| Osoba | Odpowiedzialność |
| --- | --- |
| Kacper B. | Product Owner, frontend i testy |
| Paweł D. | Lider projektu (PPSI2), backend i DevOps |
| Grzegorz S. | Backend, DevOps i testy |
| Tobiasz J. | Project Manager i testy |
