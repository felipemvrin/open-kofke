import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getSupabaseClient } from '@/lib/supabase/client'
import { DashboardPage } from './dashboard-page'

vi.mock('@/lib/supabase/client', () => ({ getSupabaseClient: vi.fn(() => null) }))

describe('DashboardPage', () => {
  afterEach(cleanup)

  beforeEach(() => {
    vi.mocked(getSupabaseClient).mockReturnValue(null)
  })

  it('describes the platform as supporting independent restaurant workspaces', () => {
    render(<MemoryRouter><DashboardPage /></MemoryRouter>)

    expect(screen.getByText('Un punto de partida claro para una plataforma rápida y segura, con espacios independientes para cada restaurante.')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Tres pasos para publicar' })).toBeInTheDocument()
    expect(screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent)).toEqual([
      'Crea tu restaurante',
      'Arma tu carta',
      'Publica y comparte',
    ])
    expect(screen.getByText('Nombre, datos de contacto e identidad visual')).toBeInTheDocument()
    expect(screen.getByText('Categorías, platos, precios y disponibilidad')).toBeInTheDocument()
    expect(screen.getByText('Vista previa, URL permanente y código QR')).toBeInTheDocument()
    expect(screen.getByText('01 — 03')).toBeInTheDocument()
  })

  it('shows a lookup error instead of sending the user to onboarding', async () => {
    const client = {
      from: vi.fn(() => ({
        select: vi.fn(() => ({
          limit: vi.fn(() => ({
            maybeSingle: vi.fn().mockResolvedValue({ data: null, error: new Error('Request failed') }),
          })),
        })),
      })),
    }
    vi.mocked(getSupabaseClient).mockReturnValue(client as unknown as ReturnType<typeof getSupabaseClient>)

    render(
      <MemoryRouter initialEntries={['/app']}>
        <Routes>
          <Route path="/app" element={<DashboardPage />} />
          <Route path="/app/onboarding" element={<p>Onboarding</p>} />
        </Routes>
      </MemoryRouter>,
    )

    expect(await screen.findByRole('alert')).toHaveTextContent(/no pudimos cargar tu restaurante/i)
    await waitFor(() => expect(screen.queryByText('Onboarding')).not.toBeInTheDocument())
  })

  it('sends the user to onboarding when the lookup succeeds without a restaurant', async () => {
    const client = {
      from: vi.fn(() => ({
        select: vi.fn(() => ({
          limit: vi.fn(() => ({
            maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
          })),
        })),
      })),
    }
    vi.mocked(getSupabaseClient).mockReturnValue(client as unknown as ReturnType<typeof getSupabaseClient>)

    render(
      <MemoryRouter initialEntries={['/app']}>
        <Routes>
          <Route path="/app" element={<DashboardPage />} />
          <Route path="/app/onboarding" element={<p>Onboarding</p>} />
        </Routes>
      </MemoryRouter>,
    )

    expect(await screen.findByText('Onboarding')).toBeInTheDocument()
  })
})
