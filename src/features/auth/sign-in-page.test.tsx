import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useAuth } from '@/features/auth/use-auth'
import type { AuthContextValue } from '@/features/auth/auth-context'
import { SignInPage } from './sign-in-page'

vi.mock('@/features/auth/use-auth', () => ({ useAuth: vi.fn() }))

describe('SignInPage', () => {
  const signInWithEmail = vi.fn()

  afterEach(cleanup)

  beforeEach(() => {
    signInWithEmail.mockReset()
    vi.mocked(useAuth).mockReturnValue({
      session: null,
      user: null,
      isLoading: false,
      isConfigured: false,
      signInWithEmail,
      signOut: vi.fn(),
    })
  })

  it('explains how to enable authentication when credentials are missing', () => {
    render(
      <MemoryRouter>
        <SignInPage />
      </MemoryRouter>,
    )

    expect(screen.getByRole('button', { name: /continuar con correo/i })).toBeDisabled()
    expect(screen.getByText(/credenciales públicas de supabase/i)).toBeInTheDocument()
  })

  it('sends the magic link to the requested protected route', async () => {
    const user = userEvent.setup()
    signInWithEmail.mockResolvedValue(undefined)
    vi.mocked(useAuth).mockReturnValue({
      session: null,
      user: null,
      isLoading: false,
      isConfigured: true,
      signInWithEmail,
      signOut: vi.fn(),
    } satisfies AuthContextValue)

    render(
      <MemoryRouter initialEntries={[{ pathname: '/sign-in', state: { from: '/app/menus?restaurant=restaurant-1' } }]}>
        <SignInPage />
      </MemoryRouter>,
    )

    await user.type(screen.getByLabelText(/correo de trabajo/i), 'owner@example.com')
    await user.click(screen.getByRole('button', { name: /continuar con correo/i }))

    expect(signInWithEmail).toHaveBeenCalledWith('owner@example.com', '/app/menus?restaurant=restaurant-1')
  })
})
