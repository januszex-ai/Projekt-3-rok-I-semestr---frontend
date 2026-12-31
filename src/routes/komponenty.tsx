import { ReportPreview } from '@/components/report-preview'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { NativeSelect as Select } from '@/components/ui/native-select'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogCancel,
  AlertDialogAction,
  AlertDialogFooter,
} from '@/components/ui/alert-dialog'
import { StatusBadge, statuses, type Status } from '@/ui'
import { createFileRoute, Link } from '@tanstack/react-router'
import { Bell, Check, MapPin, ArrowRight } from 'lucide-react'
import { useRef, useState } from 'react'
import { Button } from '@/components/ui/button'

export const Route = createFileRoute('/komponenty')({
  component: ComponentPreview,
})

function ComponentPreview() {
  const [following, setFollowing] = useState(false)
  const [description, setDescription] = useState('')
  const [cleared, setCleared] = useState(false)
  const [loading, setLoading] = useState(true)
  const field = useRef<HTMLTextAreaElement>(null)
  const [empty, setEmpty] = useState(false)
  const [number, setNumber] = useState('ABC')
  const [category, setCategory] = useState('')
  const numberError = !/^[0-9]+$/.test(number)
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
          <Card className="px-4">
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
          <Card className="px-4">
            <h3 className="font-semibold">Pole wielowierszowe</h3>
            <label className="grid gap-2 text-sm">
              Opis usterki
              <Textarea
                ref={field}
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
          <Card className="px-4">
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
          <Card className="px-4">
            <h3 className="font-semibold">Status zgłoszenia</h3>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(statuses) as Status[]).map((status) => (
                <StatusBadge key={status} status={status} />
              ))}
            </div>
          </Card>
          <Card className="px-4">
            <h3 className="font-semibold">Okno potwierdzenia</h3>
            <p className="text-sm text-muted-foreground">
              Sprawdź, jak działa usuwanie treści z pola „Opis usterki”.
            </p>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  disabled={!description}
                  className="min-h-12"
                  variant="secondary"
                >
                  Wyczyść opis
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent
                onCloseAutoFocus={(event) => {
                  if (!field.current?.value) {
                    event.preventDefault()
                    field.current?.focus()
                  }
                }}
              >
                <AlertDialogTitle>Wyczyścić opis?</AlertDialogTitle>
                <AlertDialogDescription>
                  Usuniętej treści nie będzie można przywrócić.
                </AlertDialogDescription>
                <AlertDialogFooter>
                  <AlertDialogCancel className="min-h-12">
                    Anuluj
                  </AlertDialogCancel>
                  <AlertDialogAction
                    className="min-h-12"
                    onClick={() => {
                      setDescription('')
                      setCleared(true)
                    }}
                  >
                    Potwierdź
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
            {cleared && (
              <p role="status" className="text-sm">
                Opis wyczyszczony.
              </p>
            )}
          </Card>
          <Card className="px-4">
            <h3 className="font-semibold">Karta zgłoszenia</h3>
            <div role="status">
              {loading ? (
                <>
                  <span className="sr-only">Wczytywanie…</span>
                  <Skeleton className="h-16" />
                </>
              ) : empty ? (
                <p>Brak zgłoszeń.</p>
              ) : (
                <div className="space-y-2">
                  <StatusBadge status="accepted" />
                  <p>Uszkodzona latarnia przy przejściu dla pieszych</p>
                </div>
              )}{' '}
            </div>
            <Button
              variant="outline"
              className="min-h-12"
              disabled={loading}
              aria-pressed={empty}
              onClick={() => setEmpty(!empty)}
            >
              {empty && <Check aria-hidden />}Pokaż pustą listę
            </Button>
            <Button
              variant="outline"
              className="min-h-12"
              aria-pressed={loading}
              onClick={() => setLoading((value) => !value)}
            >
              {loading && <Check aria-hidden />}Tryb wczytywania
            </Button>
          </Card>
          <Card className="px-4">
            <h3 className="font-semibold">Przykłady błędów</h3>
            <label>
              Numer zgłoszenia
              <Input
                value={number}
                onChange={(e) => setNumber(e.target.value)}
                aria-invalid={numberError}
                aria-describedby={numberError ? 'number-error' : undefined}
              />
            </label>
            <p
              hidden={!numberError}
              id="number-error"
              className="text-destructive-text"
            >
              Wpisz wyłącznie cyfry.
            </p>
            <label htmlFor="missing-category">Brak kategorii</label>
            <Select
              id="missing-category"
              aria-invalid={!category}
              aria-describedby={category ? undefined : 'category-error'}
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              <option value="">Wybierz kategorię</option>
              <option>Oświetlenie uliczne</option>
            </Select>
            <p
              hidden={!!category}
              id="category-error"
              className="text-destructive-text"
            >
              Wybierz kategorię zgłoszenia.
            </p>
          </Card>
          <Card className="px-4">
            <h3 className="font-semibold">Pola nieaktywne</h3>
            <label>
              Opis archiwalny
              <Textarea disabled defaultValue="Naprawiono latarnię." />
            </label>
            <label htmlFor="archive">Kategoria archiwalna</label>
            <Select id="archive" disabled>
              <option>Oświetlenie uliczne</option>
            </Select>
          </Card>
        </div>
      </section>
      <section aria-labelledby="components-composite" className="space-y-3">
        <h2 id="components-composite" className="text-xl font-semibold">
          Komponenty złożone
        </h2>
        <ReportPreview />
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
