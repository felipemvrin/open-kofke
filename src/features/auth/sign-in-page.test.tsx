import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useAuth } from './use-auth'
import { SignInPage } from './sign-in-page'

vi.mock('./use-auth', () => ({ useAuth: vi.fn() }))

const signInWithEmail = vi.fn().mockResolvedValue(undefined)

describe('SignInPage', () => {
  afterEach(cleanup)

  beforeEach(() => {
    signInWithEmail.mockClear()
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
      <MemoryRouter><SignInPage /></MemoryRouter>,
    )

    expect(screen.getByRole('button', { name: /continuar con correo/i })).toBeDisabled()
    expect(screen.getByText(/credenciales públicas de supabase/i)).toBeInTheDocument()
  })

  it('preserves the requested internal route when requesting a magic link', async () => {
    const user = userEvent.setup()
    vi.mocked(useAuth).mockReturnValue({
      session: null,
      user: null,
      isLoading: false,
      isConfigured: true,
      signInWithEmail,
      signOut: vi.fn(),
    })

    render(
      <MemoryRouter initialEntries={[{ pathname: '/sign-in', state: { from: '/app/menus?restaurant=restaurant-1' } }]}>
        <SignInPage />
      </MemoryRouter>,
    )

    await user.type(screen.getByLabelText('Correo de trabajo'), 'owner@example.com')
    await user.click(screen.getByRole('button', { name: /continuar con correo/i }))

    await waitFor(() => expect(signInWithEmail).toHaveBeenCalledWith('owner@example.com', '/app/menus?restaurant=restaurant-1'))
  })
})
