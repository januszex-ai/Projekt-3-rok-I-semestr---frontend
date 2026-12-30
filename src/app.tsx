import { useEffect, useState } from 'react'
import { Link, Outlet, useLocation } from '@tanstack/react-router'
import { Dialog } from 'radix-ui'
import {
  MapPin,
  Plus,
  Menu,
  X,
  Sun,
  Moon,
  ChartColumn,
  LogIn,
  ClipboardList,
  UserPlus,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
const pages = [
  ['/', 'Mapa', MapPin],
  ['/reports/new', 'Zgłoś usterkę', Plus],
  ['/my-reports', 'Moje zgłoszenia', ClipboardList],
  ['/stats', 'Statystyki', ChartColumn],
  ['/login', 'Zaloguj się', LogIn],
  ['/register', 'Załóż konto', UserPlus],
] as const

function Navigation() {
  const [dark, setDark] = useState(() =>
    document.documentElement.classList.contains('dark'),
  )
  function toggleTheme() {
    const next = !dark
    setDark(next)
    document.documentElement.classList.toggle('dark', next)
    try {
      localStorage.setItem('theme', next ? 'dark' : 'light')
    } catch {
      // Keep the theme active for this tab when storage is disabled.
    }
  }
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <Button
          aria-label="Otwórz menu"
          variant="secondary"
          className="size-12 bg-card shadow-panel"
        >
          <Menu className="size-5" />
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-30 bg-neutral-950/40" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed inset-x-0 bottom-0 z-40 max-h-dvh overflow-auto rounded-t-xl bg-card p-4 shadow-panel tablet:inset-auto tablet:top-4 tablet:right-4 tablet:w-80 tablet:max-h-[90dvh] tablet:rounded-xl desktop:w-96"
        >
          <div className="flex items-center justify-between">
            <Dialog.Title className="font-semibold">Menu</Dialog.Title>
            <Dialog.Close asChild>
              <Button
                variant="ghost"
                className="size-12"
                aria-label="Zamknij menu"
              >
                <X />
              </Button>
            </Dialog.Close>
          </div>
          <nav aria-label="Główna">
            {pages.map(([path, label, Icon]) => (
              <Dialog.Close key={path} asChild>
                <Link
                  to={path}
                  activeOptions={{ exact: true, includeSearch: false }}
                  className="flex min-h-12 items-center gap-3 rounded-lg px-3 text-sm"
                  activeProps={{ className: 'bg-accent font-semibold' }}
                >
                  <Icon size={18} />
                  {label}
                </Link>
              </Dialog.Close>
            ))}
          </nav>
          <Button
            variant="secondary"
            className="mt-3 h-12 w-full"
            onClick={toggleTheme}
          >
            {dark ? <Sun /> : <Moon />}
            {dark ? 'Włącz jasny motyw' : 'Włącz ciemny motyw'}
          </Button>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
export function Shell() {
  const path = useLocation({ select: (l) => l.pathname })
  useEffect(() => {
    const label =
      pages.find(([url]) => url === path)?.[1] ??
      (
        {
          '/komponenty': 'Komponenty',
          '/admin': 'Administracja',
          '/staff': 'Panel urzędnika',
        } as Record<string, string>
      )[path] ??
      (/^\/reports\/[1-9]\d*$/.test(path)
        ? 'Szczegóły zgłoszenia'
        : 'Nie znaleziono strony')
    document.title = label + ' · MENEL'
  }, [path])
  return (
    <div className="relative min-h-dvh">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:bg-card focus:p-4"
      >
        Przejdź do treści
      </a>
      <header className="relative z-20 flex items-center gap-3 p-3 tablet:p-4">
        <Link
          to="/"
          className="mr-auto flex h-12 items-center gap-2 rounded-xl bg-card px-4 font-bold tracking-tight shadow-panel"
          aria-label="MENEL – mapa"
        >
          <svg
            width="20"
            height="18"
            viewBox="0 0 20 18"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            className="text-primary"
            aria-hidden="true"
          >
            <path d="M1 15V3l5 5 4-5 4 5 5-5v12" />
          </svg>
          MENEL
        </Link>
        <nav aria-label="Skróty" className="hidden desktop:flex gap-2">
          {pages
            .filter(([url]) => url === '/stats' || url === '/my-reports')
            .map(([url, label, Icon]) => (
              <Link
                key={url}
                to={url}
                className="flex items-center gap-2 rounded-lg px-4 min-h-12 bg-card hover:bg-accent"
                activeProps={{ className: 'text-primary font-semibold' }}
              >
                <Icon size={18} />
                {label}
              </Link>
            ))}
        </nav>
        <Button
          asChild
          className="hidden h-12 shadow-panel tablet:inline-flex desktop:px-5"
        >
          <Link to="/reports/new">
            <Plus />
            Zgłoś usterkę
          </Link>
        </Button>
        <Navigation />
      </header>
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
    </div>
  )
}
export function Notice({
  title,
  upcoming = false,
}: {
  title: string
  upcoming?: boolean
}) {
  return (
    <section className="mx-auto flex min-h-[65dvh] max-w-md flex-col items-start justify-center gap-4 px-6 py-24">
      <h1 className="text-2xl font-semibold">{title}</h1>
      {upcoming && <p>Ten widok jest w przygotowaniu.</p>}
      <Button asChild className="h-12">
        <Link to="/">Wróć do mapy</Link>
      </Button>
    </section>
  )
}
