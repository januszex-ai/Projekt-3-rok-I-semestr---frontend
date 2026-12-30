import {
  AlertDialog,
  Card,
  Input,
  Select,
  Skeleton,
  StatusBadge,
  Textarea,
  statuses,
  type Status,
} from '@/ui'
import { createFileRoute, Link } from '@tanstack/react-router'
import { Bell, Check, MapPin, ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'

export const Route = createFileRoute('/komponenty')({
  component: ComponentPreview,
})

function ComponentPreview() {
  const [following, setFollowing] = useState(false)
  const [description, setDescription] = useState('')
  const [cleared, setCleared] = useState(false)
  const [loading, setLoading] = useState(true)
  const invalid = description.length > 0 && description.trim().length < 10
  const Icon = following ? Check : Bell
  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-8 tablet:px-8 desktop:py-12">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Komponenty</h1>
        <p className="text-muted-foreground">
          Sprawdź działanie elementów aplikacji. Motyw zmienisz w menu.
        </p>
      </div>
      <section aria-labelledby="components-basic" className="space-y-3">
        <h2 id="components-basic" className="text-xl font-semibold">
          Komponenty podstawowe
        </h2>
        <div className="grid gap-5 rounded-xl border bg-card p-5 tablet:grid-cols-[1fr_auto] tablet:items-center">
          <div className="space-y-1">
            <h3 className="font-semibold">Przycisk obserwowania</h3>
            <p className="text-sm text-muted-foreground">
              Włącz lub wyłącz obserwowanie. Podgląd nie zapisuje obserwacji.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Button
              className="min-h-12"
              aria-pressed={following}
              variant={following ? 'secondary' : 'default'}
              onClick={() => setFollowing((current) => !current)}
            >
              <Icon aria-hidden />
              Obserwuj
            </Button>
            <Button disabled variant="secondary" className="min-h-12">
              <Bell aria-hidden /> Niedostępny
            </Button>
          </div>
        </div>

        <div className="grid gap-4 tablet:grid-cols-2">
          <Card>
            <h3 className="font-semibold">Pole tekstowe</h3>
            <label className="grid gap-2 text-sm">
              Szukaj na mapie
              <Input type="search" placeholder="Ulica lub numer zgłoszenia" />
            </label>
            <label className="grid gap-2 text-sm">
              Miasto
              <Input disabled defaultValue="Legnica" />
            </label>
          </Card>
          <Card>
            <h3 className="font-semibold">Pole wielowierszowe</h3>
            <label className="grid gap-2 text-sm">
              Opis usterki
              <Textarea
                value={description}
                maxLength={1000}
                aria-invalid={invalid}
                aria-describedby="description-help"
                placeholder="Opisz, co wymaga naprawy"
                onChange={(e) => {
                  setDescription(e.target.value)
                  setCleared(false)
                }}
              />
            </label>
            <p
              id="description-help"
              aria-live="polite"
              className={
                invalid
                  ? 'text-sm text-destructive-text'
                  : 'text-sm text-muted-foreground'
              }
            >
              {invalid
                ? 'Opis jest za krótki. Wpisz co najmniej 10 znaków.'
                : description
                  ? 'Opis ma prawidłową długość.'
                  : 'Od 10 do 1000 znaków.'}
            </p>
          </Card>
          <Card>
            <h3 className="font-semibold">Lista wyboru</h3>
            <label className="grid gap-2 text-sm">
              Kategoria
              <Select defaultValue="">
                <option value="" disabled>
                  Wybierz kategorię
                </option>
                <option>Oświetlenie uliczne</option>
                <option>Uszkodzenia nawierzchni</option>
                <option>Nielegalne odpady</option>
              </Select>
            </label>
          </Card>
          <Card>
            <h3 className="font-semibold">Status zgłoszenia</h3>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(statuses) as Status[]).map((status) => (
                <StatusBadge key={status} status={status} />
              ))}
            </div>
          </Card>
          <Card>
            <h3 className="font-semibold">Okno potwierdzenia</h3>
            <p className="text-sm text-muted-foreground">
              Sprawdź, jak działa usuwanie treści z pola „Opis usterki”.
            </p>
            <AlertDialog
              label="Wyczyść opis"
              description="Treść przykładowego opisu zostanie usunięta. Tej czynności nie można cofnąć."
              confirm={() => {
                setDescription('')
                setCleared(true)
              }}
            />
            {cleared && (
              <p role="status" className="text-sm">
                Opis wyczyszczony.
              </p>
            )}
          </Card>
          <Card>
            <h3 className="font-semibold">Karta zgłoszenia</h3>
            {loading ? (
              <Skeleton />
            ) : (
              <div className="space-y-2">
                <StatusBadge status="accepted" />
                <p>Uszkodzona latarnia przy przejściu dla pieszych</p>
              </div>
            )}
            <Button
              variant="outline"
              aria-pressed={loading}
              onClick={() => setLoading((value) => !value)}
            >
              Symuluj wczytywanie
            </Button>
          </Card>
        </div>
      </section>
      <section aria-labelledby="components-composite" className="space-y-3">
        <h2 id="components-composite" className="text-xl font-semibold">
          Komponenty złożone
        </h2>
        <div className="grid grid-cols-[auto_1fr] items-center gap-4 rounded-xl border bg-card p-5 tablet:grid-cols-[auto_1fr_auto]">
          <span className="grid size-12 place-items-center rounded-xl bg-accent text-primary">
            <MapPin aria-hidden />
          </span>
          <div className="mr-auto">
            <h3 className="font-semibold">Mapa Legnicy</h3>
            <p className="text-sm text-muted-foreground">
              Karta z odnośnikiem do mapy miasta.
            </p>
          </div>
          <Button
            asChild
            variant="outline"
            className="col-span-full min-h-12 border-input tablet:col-auto"
          >
            <Link to="/">
              Otwórz mapę <ArrowRight aria-hidden />
            </Link>
          </Button>
        </div>
      </section>
    </div>
  )
}
