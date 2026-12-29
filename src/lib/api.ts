import axios from 'axios'

const origin = new URL(import.meta.env.VITE_API_URL || location.origin).origin
const options = {
  withCredentials: true,
  timeout: 10000,
  headers: { Accept: 'application/json' },
}
export const api = axios.create({
  ...options,
  baseURL: origin + '/api/v1/',
  withXSRFToken: true,
})
let pending: Promise<unknown> | undefined
api.interceptors.request.use(async (config) => {
  if (new URL(api.getUri(config)).origin !== origin)
    throw new Error('Unexpected API origin')
  if (
    !['get', 'head', 'options'].includes(config.method ?? 'get') &&
    !document.cookie
      .split('; ')
      .some((cookie) => cookie.startsWith('XSRF-TOKEN=') && cookie.length > 11)
  ) {
    pending ??= axios
      .get(origin + '/sanctum/csrf-cookie', options)
      .finally(() => {
        pending = undefined
      })
    await pending
  }
  return config
})
api.interceptors.response.use(undefined, (error: unknown) => {
  if (axios.isAxiosError(error) && error.response?.status === 419)
    document.cookie = 'XSRF-TOKEN=; Max-Age=0; Path=/'
  return Promise.reject(error)
})
export function errorMessage(error: unknown) {
  if (axios.isCancel(error)) return ''
  if (axios.isAxiosError(error)) {
    if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT')
      return 'Serwis nie odpowiedział na czas. Spróbuj ponownie.'
    if (!error.response) return 'Brak połączenia z serwisem zgłoszeń.'
    if (error.response.status >= 500)
      return 'Błąd serwera. Spróbuj ponownie za chwilę.'
    switch (error.response?.status) {
      case 400:
        return 'Nieprawidłowe żądanie. Odśwież stronę i spróbuj ponownie.'
      case 413:
        return 'Wysyłane pliki są za duże.'
      case 401:
        return 'Zaloguj się, aby kontynuować.'
      case 403:
        return 'Nie masz uprawnień do tej operacji.'
      case 404:
        return 'Nie znaleziono danych.'
      case 419:
        return 'Sesja wygasła. Odśwież stronę.'
      case 422:
        return 'Sprawdź poprawność wpisanych danych.'
      case 429:
        return 'Za dużo prób. Spróbuj ponownie za chwilę.'
    }
  }
  return 'Nie udało się wykonać operacji.'
}
