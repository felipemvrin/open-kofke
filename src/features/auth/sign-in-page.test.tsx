import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AuthProvider } from './auth-provider'
import { SignInPage } from './sign-in-page'

describe('SignInPage', () => {
  it('explains how to enable authentication when credentials are missing', () => {
    render(
      <MemoryRouter>
        <AuthProvider>
          <SignInPage />
        </AuthProvider>
      </MemoryRouter>,
    )

    expect(screen.getByRole('button', { name: /continuar con correo/i })).toBeDisabled()
    expect(screen.getByText(/credenciales públicas de supabase/i)).toBeInTheDocument()
  })
})
