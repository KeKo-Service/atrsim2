import { expect, it } from 'vitest'
import { laufzeit, neueUhr, pausiereUhr, starteMitTrupp, starteUhr } from './uhr'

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

it('startet die Übungszeit mit dem ersten Trupp, aber nur, wenn sie noch nie lief', () => {
  expect(starteMitTrupp(neueUhr(), 7000)).toEqual({ laufzeitMs: 0, gestartetUm: 7000 })
  expect(starteMitTrupp(neueUhr(), null)).toEqual(neueUhr())
  const laeuft = starteUhr(neueUhr(), 1000)
  expect(starteMitTrupp(laeuft, 7000)).toBe(laeuft)
  const pausiert = pausiereUhr(laeuft, 3000)
  expect(starteMitTrupp(pausiert, 7000)).toBe(pausiert)
})
