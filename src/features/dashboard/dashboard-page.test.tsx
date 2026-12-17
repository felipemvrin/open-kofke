import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { DashboardPage } from './dashboard-page'

describe('DashboardPage', () => {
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
})
