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

    expect(screen.getByRole('heading', { level: 1, name: /a better way to present your menu/i })).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: /open your workspace/i })[0]).toHaveAttribute('href', '/app')
  })
})
