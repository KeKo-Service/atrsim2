import { describe, expect, it } from 'vitest'
import { findeGeraet } from './geraete'
import { nachnamen, vornamen } from './namen'
import { wuerfleAnfangsdruck, wuerfleNamen, wuerfleVerbraeuche, type Zufallsquelle } from './zufall'

/** Wiederholbare Zufallsquelle (mulberry32) */
function fester(saat: number): Zufallsquelle {
  return () => {
    saat = (saat + 0x6d2b79f5) | 0
    let t = Math.imul(saat ^ (saat >>> 15), 1 | saat)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const fastEins = () => 1 - Number.EPSILON

describe('Anfangsdruck', () => {
  it.each([
    ['300-stahl-1', 255, 345],
    ['200-2', 170, 230],
  ])('%s liegt zwischen %i und %i bar', (id, min, max) => {
    expect(wuerfleAnfangsdruck(findeGeraet(id), () => 0)).toBe(min)
    expect(wuerfleAnfangsdruck(findeGeraet(id), fastEins)).toBe(max)
  })

  it('liegt etwa in jedem sechsten Fall unter der 90-%-Grenze', () => {
    const zufall = fester(1)
    const druecke = Array.from({ length: 20000 }, () => wuerfleAnfangsdruck(findeGeraet('300-stahl-1'), zufall))
    const anteil = druecke.filter((d) => d < 270).length / druecke.length
    expect(anteil).toBeGreaterThan(0.15)
    expect(anteil).toBeLessThan(0.18)
  })
})

describe('Verbrauch', () => {
  it('bleibt in den Grenzen und hält den Mindestabstand ein', () => {
    const zufall = fester(2)
    for (let i = 0; i < 5000; i++) {
      const werte = wuerfleVerbraeuche(3, zufall).sort((a, b) => a - b)
      expect(werte[0]).toBeGreaterThanOrEqual(0.8)
      expect(werte[2]).toBeLessThanOrEqual(1.3)
      expect(Math.round((werte[1]! - werte[0]!) * 100)).toBeGreaterThanOrEqual(5)
      expect(Math.round((werte[2]! - werte[1]!) * 100)).toBeGreaterThanOrEqual(5)
    }
  })
})

describe('Namen', () => {
  it('wiederholen sich nicht, auch nicht bei gleichen Zufallswerten', () => {
    const erste = wuerfleNamen(3, [], () => 0)
    const zweite = wuerfleNamen(3, erste, () => 0)
    expect(new Set([...erste, ...zweite]).size).toBe(6)
  })

  it('stammen aus Listen ohne Dubletten', () => {
    expect(new Set(vornamen).size).toBe(vornamen.length)
    expect(new Set(nachnamen).size).toBe(nachnamen.length)
  })
})
