import { useState } from 'react'
import { Dialog } from 'radix-ui'
import { SlidersHorizontal, X } from 'lucide-react'
import type { UseQueryResult } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { statuses } from './ui'
import {
  openStatuses,
  publicStatuses,
  normalizeFilters,
  type Filters,
  type PublicStatus,
} from './map-filters'

type Props = {
  filters: Filters
  categories: UseQueryResult<{ id: number; name: string }[]>
  apply: (value: Filters) => void
}
function toggle<T>(values: T[], value: T) {
  return values.includes(value)
    ? values.filter((v) => v !== value)
    : [...values, value]
}
function Option({
  checked,
  label,
  onChange,
}: {
  checked: boolean
  label: string
  onChange: () => void
}) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm wrap-anywhere">
      <input
        type="checkbox"
        className="size-5 shrink-0 accent-primary"
        checked={checked}
        onChange={onChange}
      />
      {label}
    </label>
  )
}
export function FilterBar({ filters, categories, apply }: Props) {
  const signature = JSON.stringify(filters)
  const [openedFor, setOpenedFor] = useState<string | null>(null)
  const open = openedFor === signature
  function setOpen(value: boolean) {
    setOpenedFor(value ? signature : null)
  }
  if (openedFor !== null && !open) setOpenedFor(null)
  const [draft, setDraft] = useState(filters)
  const selected: PublicStatus[] = filters.status ?? openStatuses
  const active = draft.status ?? openStatuses
  const ids = draft.category ?? []
  const invalid = !!(draft.from && draft.to && draft.from > draft.to)
  const count = [
    filters.category,
    filters.status,
    filters.from || filters.to,
  ].filter(Boolean).length
  function submit(value: Filters) {
    apply(normalizeFilters(value))
    setOpen(false)
  }
  return (
    <div className="flex flex-wrap items-center gap-x-3 py-1">
      <Dialog.Root
        open={open}
        onOpenChange={(next) => {
          if (next) setDraft(filters)
          setOpen(next)
        }}
      >
        <Dialog.Trigger asChild>
          <Button variant="outline" className="min-h-11">
            <SlidersHorizontal aria-hidden />
            Filtry{count ? ' · ' + count : ''}
          </Button>
        </Dialog.Trigger>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-30 bg-overlay/40" />
          <Dialog.Content
            className="fixed inset-x-0 bottom-0 z-40 mx-auto flex max-h-[90dvh] max-w-lg flex-col rounded-t-xl border border-input bg-card shadow-panel tablet:inset-auto tablet:left-4 tablet:top-20 tablet:max-h-[calc(100dvh-6rem)] tablet:w-96 tablet:rounded-xl"
            aria-describedby={undefined}
          >
            <div className="flex items-center justify-between border-b px-4 py-2">
              <Dialog.Title className="text-lg font-semibold">
                Filtry zgłoszeń
              </Dialog.Title>
              <Dialog.Close asChild>
                <Button
                  variant="outline"
                  className="size-11"
                  aria-label="Zamknij filtry"
                >
                  <X />
                </Button>
              </Dialog.Close>
            </div>
            <form
              className="flex min-h-0 flex-col"
              onSubmit={(e) => {
                e.preventDefault()
                if (!invalid && active.length) submit(draft)
              }}
            >
              <div className="space-y-4 overflow-y-auto overscroll-contain p-4">
                <fieldset className="min-w-0">
                  <legend className="font-semibold">Kategorie</legend>
                  <p className="text-sm text-muted-foreground">
                    Bez wyboru pokazujemy wszystkie kategorie.
                  </p>
                  {categories.isPending ? (
                    <p role="status">Wczytywanie kategorii…</p>
                  ) : categories.isError ? (
                    <div role="alert">
                      Nie udało się pobrać kategorii.{' '}
                      <Button
                        type="button"
                        variant="outline"
                        disabled={categories.isFetching}
                        className="min-h-12"
                        onClick={() => void categories.refetch()}
                      >
                        Ponów
                      </Button>
                    </div>
                  ) : !categories.data.length ? (
                    <p>Brak kategorii.</p>
                  ) : null}
                  {(categories.data ?? []).map((c) => (
                    <Option
                      key={c.id}
                      label={c.name}
                      checked={ids.includes(c.id)}
                      onChange={() =>
                        setDraft({ ...draft, category: toggle(ids, c.id) })
                      }
                    />
                  ))}
                  {ids
                    .filter((id) => !categories.data?.some((c) => c.id === id))
                    .map((id) => (
                      <Option
                        key={id}
                        label={'Kategoria nr ' + id}
                        checked
                        onChange={() =>
                          setDraft({ ...draft, category: toggle(ids, id) })
                        }
                      />
                    ))}
                </fieldset>
                <fieldset>
                  <legend className="font-semibold">Status</legend>
                  {publicStatuses.map((s) => (
                    <Option
                      key={s}
                      checked={active.includes(s)}
                      label={statuses[s][0]}
                      onChange={() =>
                        setDraft({
                          ...draft,
                          status: toggle<PublicStatus>(active, s),
                        })
                      }
                    />
                  ))}
                  {!active.length && (
                    <p role="alert" className="text-destructive-text">
                      Wybierz przynajmniej jeden status.
                    </p>
                  )}
                </fieldset>
                <fieldset className="min-w-0 space-y-2">
                  <legend className="font-semibold">
                    Data zgłoszenia (UTC)
                  </legend>
                  {(['from', 'to'] as const).map((key) => (
                    <label key={key} className="block text-sm">
                      {key === 'from' ? 'Od' : 'Do'}
                      <Input
                        type="date"
                        max="9999-12-31"
                        value={draft[key] ?? ''}
                        aria-invalid={invalid}
                        aria-describedby={invalid ? 'range-error' : undefined}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            [key]: e.target.value || undefined,
                          })
                        }
                      />
                    </label>
                  ))}
                  {invalid && (
                    <p
                      id="range-error"
                      role="alert"
                      className="text-destructive-text"
                    >
                      Data końcowa nie może być wcześniejsza niż początkowa.
                    </p>
                  )}
                </fieldset>
              </div>
              <div className="flex flex-wrap justify-between gap-2 border-t p-3">
                <Button
                  className="min-h-12"
                  type="button"
                  variant="outline"
                  onClick={() => submit({})}
                >
                  Wyczyść
                </Button>
                <Button
                  type="submit"
                  className="min-h-12"
                  disabled={invalid || !active.length}
                >
                  Zastosuj
                </Button>
              </div>
            </form>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
      <Option
        label="Pokaż rozwiązane"
        checked={selected.includes('resolved')}
        onChange={() =>
          submit({
            ...filters,
            status: toggle<PublicStatus>(selected, 'resolved'),
          })
        }
      />
    </div>
  )
}
