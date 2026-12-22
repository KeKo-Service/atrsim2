import { expect, it } from 'vitest'
import { neuePlanung, stelleTruppsAuf } from '../logik/planung'
import { starte } from '../logik/trupp'
import { leseUhr, leseZustand } from './speicher'

const fest = () => 0.5
const leer = leseZustand(null, fest)

it('stellt Einrichtung und laufende Trupps unverändert wieder her', () => {
  const planung = { ...neuePlanung(Math.random), anzahl: 3, geraetId: '200-2' }
  const trupps = stelleTruppsAuf(planung, Math.random)!.map((t, i) => (i === 1 ? starte(t, 1000) : t))
  for (const stand of [{ planung, trupps: null }, { planung, trupps }]) {
    expect(leseZustand(JSON.stringify(stand))).toEqual(stand)
  }
})

it.each([
  ['nichts', null],
  ['kein JSON', '{'],
  ['falsche Form', '{"a":1}'],
  ['null', 'null'],
  ['alter Stand', JSON.stringify([{ phase: 'auswahl', staerke: null, geraetId: null }])],
  ['zu wenige Pläne', JSON.stringify({ planung: { ...leer.planung, trupps: [] }, trupps: null })],
  ['unbekannte Geräteart', JSON.stringify({ planung: { ...leer.planung, geraetId: 'weg' }, trupps: null })],
  ['kaputte Trupps', JSON.stringify({ planung: leer.planung, trupps: [null] })],
])('beginnt neu bei: %s', (_fall, text) => {
  expect(leseZustand(text, fest)).toEqual(leer)
})

it('stellt die Übungsuhr wieder her und beginnt bei unbrauchbarem Stand neu', () => {
  const uhr = { laufzeitMs: 5000, gestartetUm: 1000 }
  expect(leseUhr(JSON.stringify(uhr))).toEqual(uhr)
  for (const text of [null, '{', 'null', '{"laufzeitMs":"x"}']) {
    expect(leseUhr(text)).toEqual({ laufzeitMs: 0, gestartetUm: null })
  }
})

it('ergänzt einen Stand mit sechs Trupps (bis 2.2) auf alle Trupps und behält die Eingaben', () => {
  const alt = { ...neuePlanung(Math.random), anzahl: 6, geraetId: '300-stahl-1' }
  alt.trupps = alt.trupps.slice(0, 6).map((t, i) => ({ ...t, funkrufname: `AT ${i}` }))
  const z = leseZustand(JSON.stringify({ planung: alt, trupps: null }))
  expect(z.planung.trupps).toHaveLength(9)
  expect(z.planung.trupps.slice(0, 6)).toEqual(alt.trupps)
  expect(z.planung.trupps.slice(6).map((t) => t.funkrufname)).toEqual(['', '', ''])
  const namen = z.planung.trupps.flatMap((t) => t.namen)
  expect(new Set(namen).size).toBe(27)
  expect(z.planung.anzahl).toBe(6)
})

it('macht alte Vorgaben „Trupp n“ leer, eigene Funkrufnamen bleiben', () => {
  const alt = neuePlanung(Math.random)
  alt.trupps = alt.trupps.map((t, i) => ({ ...t, funkrufname: i === 1 ? 'AT 40' : i === 2 ? 'Trupp 7' : `Trupp ${i + 1}` }))
  const z = leseZustand(JSON.stringify({ planung: alt, trupps: null }))
  expect(z.planung.trupps.slice(0, 4).map((t) => t.funkrufname)).toEqual(['', 'AT 40', 'Trupp 7', ''])
})
