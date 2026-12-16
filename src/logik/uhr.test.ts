import { expect, it } from 'vitest'
import { laufzeit, neueUhr, pausiereUhr, starteUhr } from './uhr'

it('zählt nur die Zeit zwischen Start und Pause', () => {
  expect(laufzeit(neueUhr(), 5000)).toBe(0)
  const pause = pausiereUhr(starteUhr(neueUhr(), 1000), 61_000)
  expect(laufzeit(pause, 900_000)).toBe(60_000)
  expect(laufzeit(starteUhr(pause, 900_000), 930_000)).toBe(90_000)
})

it('ignoriert doppeltes Starten und doppeltes Pausieren', () => {
  const laeuft = starteUhr(neueUhr(), 1000)
  expect(starteUhr(laeuft, 5000)).toBe(laeuft)
  const pause = pausiereUhr(laeuft, 6000)
  expect(pausiereUhr(pause, 9000)).toBe(pause)
})

it('verträgt eine zurückgestellte Systemuhr', () => {
  expect(laufzeit(starteUhr(neueUhr(), 10_000), 5000)).toBe(0)
})
