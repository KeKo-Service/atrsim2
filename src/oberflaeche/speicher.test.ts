import { expect, it } from 'vitest'
import { neuerTrupp, starte, waehleGeraet, waehleStaerke, weiter } from '../logik/trupp'
import { leseTrupps } from './speicher'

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
