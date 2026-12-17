import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { AuthContextValue } from '@/features/auth/auth-context'
import { useAuth } from '@/features/auth/use-auth'
import { AppLayout } from './app-layout'

vi.mock('@/features/auth/use-auth', () => ({ useAuth: vi.fn() }))

describe('AppLayout', () => {
  const signOut = vi.fn()

  afterEach(cleanup)

  beforeEach(() => {
    signOut.mockReset()
    vi.mocked(useAuth).mockReturnValue({
      session: null,
      user: { email: 'owner@example.com' } as AuthContextValue['user'],
      isLoading: false,
      isConfigured: true,
      signInWithEmail: vi.fn(),
      signOut,
    })
  })

  it('shows an error when sign-out fails', async () => {
    signOut.mockRejectedValue(new Error('Request failed'))
    const user = userEvent.setup()

    render(
      <MemoryRouter>
        <AppLayout />
      </MemoryRouter>,
    )

    await user.click(screen.getByRole('button', { name: /cerrar sesión/i }))

    expect(await screen.findByRole('alert')).toHaveTextContent(/no pudimos cerrar sesión/i)
  })
})
