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

describe('Anfangsdruck', () => {
  it.each([
    ['300-stahl-1', { normal: [291, 309], ausreisser: [260, 269, 270, 290, 310, 330] }],
    ['200-2', { normal: [194, 206], ausreisser: [173, 179, 180, 193, 207, 220] }],
  ])('%s hält die Grenzen ein', (id, erwartet) => {
    const geraet = findeGeraet(id)
    const zufall = fester(1)
    const druecke = Array.from({ length: 20000 }, () => wuerfleAnfangsdruck(geraet, zufall))
    const [nMin, nMax] = erwartet.normal as [number, number]
    const ausreisser = druecke.filter((d) => d < nMin || d > nMax)
    expect(Math.min(...druecke)).toBe(erwartet.ausreisser[0])
    expect(Math.max(...druecke)).toBe(erwartet.ausreisser[5])
    for (const d of erwartet.ausreisser) expect(ausreisser).toContain(d)
    expect(ausreisser.length / druecke.length).toBeGreaterThan(0.19)
    expect(ausreisser.length / druecke.length).toBeLessThan(0.21)
    const zuNiedrig = druecke.filter((d) => d < geraet.fuelldruck * 0.9).length / druecke.length
    expect(zuNiedrig).toBeGreaterThan(0.055)
    expect(zuNiedrig).toBeLessThan(0.065)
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
