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
