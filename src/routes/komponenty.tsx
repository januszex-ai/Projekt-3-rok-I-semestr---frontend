import { createFileRoute, Link } from '@tanstack/react-router'
import { Bell, Check, MapPin, ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'

export const Route = createFileRoute('/komponenty')({
  component: ComponentPreview,
})

function ComponentPreview() {
  const [following, setFollowing] = useState(false)
  const Icon = following ? Check : Bell
  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-8 tablet:px-8 desktop:py-12">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Komponenty</h1>
        <p className="text-muted-foreground">
          Sprawdź działanie elementów aplikacji. Motyw zmienisz w menu.
        </p>
      </div>
      <section aria-labelledby="basic" className="space-y-3">
        <h2 id="basic" className="text-xl font-semibold">
          Komponenty podstawowe
        </h2>
        <div className="grid gap-5 rounded-xl border bg-card p-5 tablet:grid-cols-2 tablet:items-center">
          <div className="space-y-1">
            <h3 className="font-semibold">Przycisk obserwowania</h3>
            <p className="text-sm text-muted-foreground">
              Kliknij, aby zmienić stan. Podgląd nie zapisuje obserwacji.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 tablet:justify-end">
            <Button
              className="min-h-12"
              aria-label="Obserwuj"
              aria-pressed={following}
              variant={following ? 'secondary' : 'default'}
              onClick={() => setFollowing(!following)}
            >
              <Icon aria-hidden />
              {following ? 'Obserwujesz' : 'Obserwuj'}
            </Button>
            <Button disabled variant="secondary" className="min-h-12">
              <Bell aria-hidden /> Niedostępny
            </Button>
          </div>
        </div>
      </section>
      <section aria-labelledby="composite" className="space-y-3">
        <h2 id="composite" className="text-xl font-semibold">
          Komponenty złożone
        </h2>
        <div className="flex flex-wrap items-center gap-4 rounded-xl border bg-card p-5">
          <span className="grid size-12 place-items-center rounded-xl bg-accent text-primary">
            <MapPin aria-hidden />
          </span>
          <div className="mr-auto">
            <h3 className="font-semibold">Mapa Legnicy</h3>
            <p className="text-sm text-muted-foreground">
              Karta z odnośnikiem do mapy miasta.
            </p>
          </div>
          <Button asChild variant="outline" className="min-h-12">
            <Link to="/">
              Otwórz mapę <ArrowRight aria-hidden />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  )
}
