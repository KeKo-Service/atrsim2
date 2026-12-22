import { describe, expect, it } from 'vitest'
import {
  aenderePlan, MAX_TRUPPS, neuePlanung, setzeName, stelleTruppsAuf, wuerfleAlleNamen, wuerfleTruppNamen,
} from './planung'

const alleNamen = (p: { trupps: { namen: string[] }[] }) => p.trupps.flatMap((t) => t.namen)

describe('Planung', () => {
  it('lässt Funkrufnamen leer (Vorgabe je Sprache) und belegt verschiedene Zufallsnamen vor', () => {
    const p = neuePlanung(Math.random)
    expect(p.anzahl).toBeNull()
    expect(p.geraetId).toBeNull()
    expect(p.trupps.map((t) => t.funkrufname)).toEqual(Array(9).fill(''))
    expect(new Set(alleNamen(p)).size).toBe(MAX_TRUPPS * 3)
  })

  it('würfelt Namen einzelner Trupps ohne Doppelung neu', () => {
    const p = neuePlanung(Math.random)
    const neu = wuerfleTruppNamen(p, 2, () => 0)
    expect(neu.trupps[2]!.namen).not.toEqual(p.trupps[2]!.namen)
    expect(neu.trupps[1]).toBe(p.trupps[1])
    expect(new Set(alleNamen(neu)).size).toBe(MAX_TRUPPS * 3)
    expect(new Set(alleNamen(wuerfleAlleNamen(p, Math.random))).size).toBe(MAX_TRUPPS * 3)
  })

  it('stellt erst auf, wenn Anzahl und Flaschentyp gewählt sind', () => {
    const p = neuePlanung(Math.random)
    expect(stelleTruppsAuf({ ...p, anzahl: 2 }, Math.random)).toBeNull()
    expect(stelleTruppsAuf({ ...p, geraetId: '300-stahl-1' }, Math.random)).toBeNull()
  })
})

describe('Aufstellen der Trupps', () => {
  let p = neuePlanung(Math.random)
  p = { ...p, anzahl: 4, geraetId: '200-2' }
  p = aenderePlan(p, 0, { funkrufname: '  Florian 1  ', staerke: 3 })
  p = aenderePlan(p, 1, { funkrufname: '' })
  p = setzeName(p, 0, 0, '  Erika Muster ')
  p = setzeName(p, 0, 1, '')
  const trupps = stelleTruppsAuf(p, Math.random)!

  it('übernimmt Anzahl, Stärke, Flaschentyp und Funkrufnamen', () => {
    expect(trupps).toHaveLength(4)
    expect(trupps.map((t) => t.funkrufname)).toEqual(['Florian 1', 'Trupp 2', 'Trupp 3', 'Trupp 4'])
    expect(stelleTruppsAuf(p, Math.random, (n) => `Team ${n}`)!.map((t) => t.funkrufname)).toEqual(['Florian 1', 'Team 2', 'Team 3', 'Team 4'])
    expect(trupps.map((t) => t.mitglieder.length)).toEqual([3, 2, 2, 2])
    expect(trupps.every((t) => t.geraetId === '200-2' && t.phase === 'bereit')).toBe(true)
  })

  it('übernimmt eingetragene Namen und ersetzt leere durch Zufallsnamen', () => {
    const namen = trupps[0]!.mitglieder.map((m) => m.name)
    expect(namen[0]).toBe('Erika Muster')
    expect(namen[1]).toMatch(/^\S+ \S+$/)
    expect(namen[2]).toBe(p.trupps[0]!.namen[2])
    expect(new Set(trupps.flatMap((t) => t.mitglieder.map((m) => m.name))).size).toBe(9)
  })
})
