import { expect, it } from 'vitest'
import type { AnalyticsSummary } from './analytics-service'

it('defines a seven-day aggregate analytics contract', () => {
  const summary: AnalyticsSummary = {
    views: 12,
    scans: 4,
    uniqueDays: 5,
    mobileShare: 75,
    daily: [{ date: '2026-12-17', views: 3, scans: 1 }],
  }

  expect(summary.views + summary.scans).toBe(16)
  expect(summary.mobileShare).toBeLessThanOrEqual(100)
})
