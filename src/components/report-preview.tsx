import { useState } from 'react'
import { PhotoUploader, ReportList, type ReportSummary } from './reports'
import { NativeSelect } from './ui/native-select'
import { Card } from './ui/card'

const samples: ReportSummary[] = [
  {
    id: 214,
    category: { name: 'Oświetlenie uliczne' },
    status: 'submitted',
    description:
      'Dwie latarnie przy wejściu do Parku Miejskiego nie świecą od wtorku.',
  },
  {
    id: 213,
    category: { name: 'Uszkodzenia nawierzchni' },
    status: 'in_progress',
    description:
      'Na ul. Wrocławskiej przy przystanku zapadła się kostka chodnikowa.',
  },
  {
    id: 212,
    category: { name: 'Nielegalne odpady' },
    status: 'resolved',
    description: 'Za wiatą przy ul. Jaworzyńskiej leżą stare opony.',
  },
]
export function ReportPreview() {
  const [page, setPage] = useState(1)
  const [state, setState] = useState('ready')
  const [files, setFiles] = useState<File[]>([])
  return (
    <div className="grid items-start gap-4 tablet:grid-cols-2">
      <div className="min-w-0 space-y-3">
        <h3 className="font-semibold">Lista zgłoszeń</h3>
        <label htmlFor="list-state" className="block text-sm">
          Stan listy
        </label>
        <NativeSelect
          id="list-state"
          value={state}
          onChange={(e) => {
            setState(e.target.value)
            setPage(1)
          }}
        >
          <option value="ready">Przykładowe zgłoszenia</option>
          <option value="loading">Wczytywanie</option>
          <option value="empty">Pusta lista</option>
          <option value="error">Błąd pobierania</option>
        </NativeSelect>
        {state === 'error' ? (
          <ReportList
            state="error"
            retry={() => {
              setState('ready')
              document.getElementById('list-state')?.focus()
            }}
          />
        ) : state === 'loading' ? (
          <ReportList state="loading" />
        ) : (
          <ReportList
            state="ready"
            page={page}
            lastPage={Math.ceil(samples.length / 2)}
            onPage={setPage}
            reports={
              state === 'empty'
                ? []
                : samples
                    .slice((page - 1) * 2, page * 2)
                    .map((report) =>
                      report.id === 214 && files.length
                        ? { ...report, photos: files }
                        : report,
                    )
            }
          />
        )}
      </div>
      <Card className="px-4">
        <h3 className="font-semibold">Zdjęcia zgłoszenia</h3>
        <PhotoUploader files={files} onChange={setFiles} />
        <p className="text-sm text-muted-foreground">
          Pierwsze zdjęcie pojawi się na karcie #214 na pierwszej stronie.
          Zdjęcia nie są wysyłane na serwer.
        </p>
      </Card>
    </div>
  )
}
