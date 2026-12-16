import { describe, expect, it } from 'vitest'
import { findeGeraet, geraete } from './geraete'
import { druckNach, fuellstand, luftmenge, zeitBisLeer } from './luft'

const stahl1 = findeGeraet('300-stahl-1')

describe('Luftmenge', () => {
  it.each([
    [294, 1633],
    [268, 1489],
    [308, 1711],
  ])('entspricht bei %i bar dem Altprogramm (%i l)', (druck, liter) => {
    expect(Math.round(luftmenge(stahl1, druck))).toBe(liter)
  })

  it.each([
    ['200-2', 200, 1481],
    ['300-stahl-1', 300, 1667],
    ['300-stahl-2', 300, 3333],
    ['300-composite-1', 300, 1889],
    ['300-composite-2', 300, 3778],
  ])('%s bei %i bar: %i l', (id, druck, liter) => {
    expect(Math.round(luftmenge(findeGeraet(id), druck))).toBe(liter)
  })
})

describe('Druckverlauf', () => {
  it('sinkt wie im Beispiel des Konzepts', () => {
    expect(294 - druckNach(stahl1, 294, 1.28, 60)).toBeCloseTo(13.824, 3)
    expect(zeitBisLeer(stahl1, 294, 1.28) / 60).toBeCloseTo(21.3, 1)
    expect(zeitBisLeer(stahl1, 268, 0.81) / 60).toBeCloseTo(30.6, 1)
  })

  it('wird nie negativ', () => {
    expect(druckNach(stahl1, 294, 1.28, 99999)).toBe(0)
  })

  it('sinkt mit zwei Flaschen halb so schnell', () => {
    const eine = 300 - druckNach(stahl1, 300, 1, 60)
    const zwei = 300 - druckNach(findeGeraet('300-stahl-2'), 300, 1, 60)
    expect(zwei).toBeCloseTo(eine / 2, 9)
  })
})

it('Füllstand ist bei 115 % des Fülldrucks voll', () => {
  expect(fuellstand(stahl1, 345)).toBeCloseTo(1, 9)
  expect(fuellstand(stahl1, 172.5)).toBeCloseTo(0.5, 9)
  expect(fuellstand(stahl1, 0)).toBe(0)
})

it('Gerätearten haben eindeutige ids', () => {
  expect(new Set(geraete.map((g) => g.id)).size).toBe(geraete.length)
})
