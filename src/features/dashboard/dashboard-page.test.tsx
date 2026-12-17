import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { DashboardPage } from './dashboard-page'

describe('DashboardPage', () => {
  it('describes the platform as supporting independent restaurant workspaces', () => {
    render(<DashboardPage />)

    expect(screen.getByText('Un punto de partida claro para una plataforma rápida y segura, con espacios independientes para cada restaurante.')).toBeInTheDocument()
  })
})
