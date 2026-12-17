import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { LandingPage } from './landing-page'

describe('LandingPage', () => {
  it('presents the core product promise and workspace entry point', () => {
    render(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { level: 1, name: /una mejor forma de presentar tu carta/i })).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: /abre tu espacio de trabajo/i })[0]).toHaveAttribute('href', '/app')
  })
})
