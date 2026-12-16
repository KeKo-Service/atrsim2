import { expect, it } from 'vitest'
import { formatDauer } from './format'

it.each([
  [0, '00:00'],
  [59_999, '00:59'],
  [754_000, '12:34'],
  [3_600_000, '1:00:00'],
  [37_230_000, '10:20:30'],
])('%i ms werden als %s angezeigt', (ms, text) => {
  expect(formatDauer(ms)).toBe(text)
})
