// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import { ReportPreview } from './report-preview'
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})
it('paginates and recovers from empty, loading and failed requests', async () => {
  const user = userEvent.setup()
  render(<ReportPreview />)
  const state = screen.getByLabelText('Stan listy')
  const next = screen.getByText('Następna')
  await user.click(next)
  expect(screen.getByText('#212')).toBeTruthy()
  await user.click(next)
  expect(screen.getByText('Strona 2 z 2')).toBeTruthy()
  await user.click(screen.getByText('Poprzednia'))
  expect(screen.getByText('#214')).toBeTruthy()
  await user.selectOptions(state, 'empty')
  expect(screen.getByText('Nie znaleziono zgłoszeń.')).toBeTruthy()
  await user.selectOptions(state, 'loading')
  expect(screen.getByText('Wczytywanie zgłoszeń…')).toBeTruthy()
  await user.selectOptions(state, 'error')
  expect(screen.getByRole('alert')).toBeTruthy()
  await user.click(screen.getByText('Spróbuj ponownie'))
  expect(document.activeElement).toBe(state)
  expect(screen.getByText('#214')).toBeTruthy()
})
it('keeps existing photos on errors and revokes removed previews', async () => {
  const revoke = vi.fn()
  vi.stubGlobal(
    'URL',
    class extends URL {
      static createObjectURL = () => 'blob:sample'
      static revokeObjectURL = revoke
    },
  )
  const user = userEvent.setup({ applyAccept: false })
  render(<ReportPreview />)
  const input = screen.getByLabelText('Pliki zdjęć')
  const image = new File(['photo'], 'park.jpg', { type: 'image/jpeg' })
  await user.upload(input, image)
  expect(
    screen.getByAltText('Zdjęcie zgłoszenia nr 214').getAttribute('src'),
  ).toBe('blob:sample')
  await user.upload(input, new File(['x'], 'a.txt', { type: 'text/plain' }))
  expect(screen.getByRole('alert').textContent).toContain('JPG')
  await user.upload(
    input,
    new File([new Uint8Array(5242881)], 'big.png', { type: 'image/png' }),
  )
  expect(screen.getByRole('alert').textContent).toContain('5 MB')
  await user.upload(input, [image, image, image])
  expect(screen.getByRole('alert').textContent).toContain('3 zdjęcia')
  await user.click(screen.getByRole('button', { name: /Usuń zdjęcie/ }))
  expect(revoke).toHaveBeenCalledWith('blob:sample')
  expect(document.activeElement).toBe(screen.getByText('Dodaj zdjęcia'))
  expect(screen.queryByRole('alert')).toBeNull()
  await user.upload(input, [image, image, image])
  expect(screen.getByText('Dodaj zdjęcia').getAttribute('aria-disabled')).toBe(
    'true',
  )
  await user.click(screen.getByRole('button', { name: /Usuń zdjęcie 2/ }))
  expect(screen.getByText('Dodaj zdjęcia').getAttribute('aria-disabled')).toBe(
    'false',
  )
})
