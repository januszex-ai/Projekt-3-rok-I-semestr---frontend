import { useEffect, useId, useRef, useState } from 'react'
import { Camera, Inbox, Trash2 } from 'lucide-react'
import { Button } from './ui/button'
import { Card } from './ui/card'
import { Skeleton } from './ui/skeleton'
import { StatusBadge, type Status } from '@/ui'

export type ReportSummary = {
  id: number
  category: { name: string }
  description: string
  status: Status
  photos?: ({ url: string } | File)[]
}

export function ReportCard({
  report,
  heading: Heading = 'h4',
}: {
  report: ReportSummary
  heading?: 'h2' | 'h3' | 'h4'
}) {
  const photo = report.photos?.[0]
  return (
    <Card className="px-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-muted-foreground">#{report.id}</span>
        <StatusBadge status={report.status} />
      </div>
      <div className="flex gap-3">
        {photo instanceof File ? (
          <Thumbnail file={photo} alt={'Zdjęcie zgłoszenia nr ' + report.id} />
        ) : (
          photo && (
            <img
              className="size-16 shrink-0 rounded-lg object-cover"
              alt={'Zdjęcie zgłoszenia nr ' + report.id}
              src={photo.url}
            />
          )
        )}
        <div className="min-w-0 space-y-1">
          <Heading className="font-semibold">{report.category.name}</Heading>
          <p>{report.description}</p>
        </div>
      </div>
    </Card>
  )
}
export function EmptyState({ message }: { message: string }) {
  return (
    <Card className="items-center px-4 text-center" role="status">
      <Inbox aria-hidden />
      {message}
    </Card>
  )
}
type ListProps =
  | { state: 'loading' }
  | { state: 'error'; retry: () => void }
  | {
      state: 'ready'
      reports: ReportSummary[]
      page: number
      lastPage: number
      onPage: (page: number) => void
    }
export function ReportList(props: ListProps) {
  if (props.state === 'loading')
    return (
      <div role="status" className="grid gap-3">
        <span>Wczytywanie zgłoszeń…</span>
        <Skeleton className="h-28" />
        <Skeleton className="h-28" />
      </div>
    )
  if (props.state === 'error')
    return (
      <Card className="px-4">
        <p role="alert">Nie udało się pobrać zgłoszeń.</p>
        <Button className="min-h-12" onClick={props.retry} type="button">
          Spróbuj ponownie
        </Button>
      </Card>
    )
  const { reports, page, lastPage, onPage } = props
  if (!reports.length) return <EmptyState message="Nie znaleziono zgłoszeń." />
  return (
    <div className="space-y-3">
      <ul className="grid gap-3">
        {reports.map((report) => (
          <li key={report.id}>
            <ReportCard report={report} />
          </li>
        ))}
      </ul>
      {lastPage > 1 && (
        <nav
          aria-label="Strony zgłoszeń"
          className="flex flex-wrap items-center justify-center gap-2"
        >
          {[-1, 1].map((step) => {
            const target = page + step
            const unavailable = target < 1 || target > lastPage
            return (
              <Button
                key={step}
                type="button"
                className="min-h-12 aria-disabled:hover:bg-background aria-disabled:hover:text-muted-foreground aria-disabled:active:translate-y-0 aria-disabled:cursor-not-allowed aria-disabled:text-muted-foreground"
                variant="outline"
                aria-disabled={unavailable}
                onClick={() => {
                  if (!unavailable) onPage(target)
                }}
              >
                {step < 0 ? 'Poprzednia' : 'Następna'}
              </Button>
            )
          })}
          <span role="status" className="text-sm">
            Strona {page} z {lastPage}
          </span>
        </nav>
      )}
    </div>
  )
}
function Thumbnail({ file, alt = '' }: { file: File; alt?: string }) {
  const image = useRef<HTMLImageElement>(null)
  useEffect(() => {
    const src = URL.createObjectURL(file)
    if (image.current) image.current.src = src
    return () => URL.revokeObjectURL(src)
  }, [file])
  return (
    <img
      className="size-14 shrink-0 rounded-lg object-cover"
      ref={image}
      alt={alt}
    />
  )
}
function fileKey(file: File) {
  return [file.name, file.size, file.lastModified, file.type].join(':')
}
const formats = ['image/jpeg', 'image/png', 'image/webp']
export function PhotoUploader({
  files,
  onChange,
}: {
  files: File[]
  onChange: (files: File[]) => void
}) {
  const [error, setError] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const trigger = useRef<HTMLButtonElement>(null)
  const id = useId()
  function add(selected: File[]) {
    if (!selected.length) return
    if (selected.length + files.length > 3)
      return setError('Możesz dodać maksymalnie 3 zdjęcia.')
    if (selected.some((f) => !formats.includes(f.type) || !f.size))
      return setError('Wybierz niepusty plik JPG, PNG lub WebP.')
    if (selected.some((f) => f.size > 5 * 1024 * 1024))
      return setError('Każde zdjęcie może mieć maksymalnie 5 MB.')
    setError('')
    onChange([...files, ...selected])
  }
  return (
    <div className="min-w-0 space-y-3">
      <p id={id} className="text-sm text-muted-foreground">
        Maksymalnie 3 zdjęcia po 5 MB. JPG, PNG lub WebP.
      </p>
      <input
        hidden
        ref={input}
        aria-label="Pliki zdjęć"
        type="file"
        multiple
        accept={formats.join(',')}
        onChange={(e) => {
          add(Array.from(e.target.files ?? []))
          e.target.value = ''
        }}
      />
      <Button
        type="button"
        ref={trigger}
        aria-disabled={files.length >= 3}
        variant="outline"
        className="min-h-12 w-full"
        aria-describedby={error ? id + ' ' + id + '-error' : id}
        onClick={() => {
          if (files.length < 3) input.current?.click()
        }}
      >
        <Camera aria-hidden />
        Dodaj zdjęcia
      </Button>
      {error && (
        <p
          id={id + '-error'}
          role="alert"
          className="text-sm text-destructive-text"
        >
          {error}
        </p>
      )}
      <p role="status" className="text-sm">
        Wybrane zdjęcia: {files.length} z 3
        {files.length >= 3 &&
          '. Limit osiągnięty. Usuń zdjęcie, aby dodać inne.'}
      </p>
      {files.length > 0 && (
        <ul className="space-y-2">
          {files.map((file, index) => (
            <li
              className="flex items-center gap-2"
              key={
                fileKey(file) +
                ':' +
                files
                  .slice(0, index)
                  .filter((other) => fileKey(other) === fileKey(file)).length
              }
            >
              <Thumbnail file={file} />
              <span className="min-w-0 flex-1 wrap-anywhere text-sm">
                {file.name}
              </span>
              <Button
                type="button"
                variant="outline"
                className="size-12"
                aria-label={'Usuń zdjęcie ' + (index + 1) + ': ' + file.name}
                onClick={() => {
                  trigger.current?.focus()
                  setError('')
                  onChange(files.filter((_, i) => i !== index))
                }}
              >
                <Trash2 aria-hidden />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
