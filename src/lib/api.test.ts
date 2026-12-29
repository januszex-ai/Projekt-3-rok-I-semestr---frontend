// @vitest-environment jsdom
import { AxiosError, CanceledError } from 'axios'
import { expect, it } from 'vitest'
import { errorMessage } from './api'

it.each([
  [401, 'Zaloguj się, aby kontynuować.'],
  [403, 'Nie masz uprawnień do tej operacji.'],
  [419, 'Sesja wygasła. Odśwież stronę.'],
  [429, 'Za dużo prób. Spróbuj ponownie za chwilę.'],
  [503, 'Błąd serwera. Spróbuj ponownie za chwilę.'],
] as const)('explains HTTP %i in Polish', (status, message) => {
  const error = { isAxiosError: true, response: { status } }
  expect(errorMessage(error)).toBe(message)
})

it('distinguishes a timeout from a disconnected network', () => {
  const timeout = new AxiosError('Timeout', AxiosError.ECONNABORTED)
  expect(errorMessage(timeout)).toBe(
    'Serwis nie odpowiedział na czas. Spróbuj ponownie.',
  )
})
it('does not show an error for cancelled requests', () => {
  expect(errorMessage(new CanceledError())).toBe('')
})
