import { expect, it } from 'vitest'
import { neuerTrupp, starte, waehleGeraet, waehleStaerke, weiter } from '../logik/trupp'
import { leseTrupps, leseUhr } from './speicher'

const leer = [neuerTrupp(), neuerTrupp(), neuerTrupp()]

it('stellt einen laufenden Stand unverändert wieder her', () => {
  const laeuft = starte(weiter(waehleGeraet(waehleStaerke(neuerTrupp(), 3), '200-2'), [], Math.random), 1000)
  const stand = [laeuft, waehleStaerke(neuerTrupp(), 2), neuerTrupp()]
  expect(leseTrupps(JSON.stringify(stand))).toEqual(stand)
})

it.each([
  ['nichts', null],
  ['kein JSON', '{'],
  ['falsche Form', '{"a":1}'],
  ['null-Einträge', '[null,null,null]'],
  ['zu wenige Trupps', JSON.stringify([neuerTrupp()])],
  ['unbekannte Geräteart', JSON.stringify([{ phase: 'bereit', geraetId: 'weg' }, neuerTrupp(), neuerTrupp()])],
])('beginnt neu bei: %s', (_fall, text) => {
  expect(leseTrupps(text)).toEqual(leer)
})

it('stellt die Übungsuhr wieder her und beginnt bei unbrauchbarem Stand neu', () => {
  const uhr = { laufzeitMs: 5000, gestartetUm: 1000 }
  expect(leseUhr(JSON.stringify(uhr))).toEqual(uhr)
  for (const text of [null, '{', 'null', '{"laufzeitMs":"x"}']) {
    expect(leseUhr(text)).toEqual({ laufzeitMs: 0, gestartetUm: null })
  }
})
