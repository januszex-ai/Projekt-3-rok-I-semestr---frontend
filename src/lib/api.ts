import axios from 'axios'

export const api = axios.create({
  baseURL: '/api/v1/',
  withCredentials: true,
  timeout: 10000,
  headers: { Accept: 'application/json' },
})
api.interceptors.request.use(async (config) => {
  if (!['get', 'head', 'options'].includes(config.method ?? 'get')) {
    await axios.get('/sanctum/csrf-cookie', {
      withCredentials: true,
      timeout: 10000,
      signal: config.signal,
    })
  }
  return config
})
export function errorMessage(error: unknown) {
  if (axios.isAxiosError(error)) {
    switch (error.response?.status) {
      case 401:
        return 'Zaloguj się, aby kontynuować.'
      case 403:
        return 'Nie masz dostępu do tej strony.'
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
  return 'Brak połączenia z serwisem zgłoszeń.'
}
