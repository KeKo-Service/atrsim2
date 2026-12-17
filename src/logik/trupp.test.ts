import { describe, expect, it } from 'vitest'
import { aktualisiere, messwerte, pausiere, setzeTruppZurueck, starte, stelleTruppAuf, tauscheFlasche, type Trupp } from './trupp'
import { laufzeit } from './uhr'

const T0 = 1_000_000

/** Trupp mit den Werten aus dem Screenshot */
function beispiel(): Trupp {
  return {
    funkrufname: 'Trupp 1',
    phase: 'bereit',
    geraetId: '300-stahl-1',
    mitglieder: [
      { funktion: 'TrpFü', name: 'A', verbrauch: 1.28, anfangsdruck: 294 },
      { funktion: 'Trupp', name: 'B', verbrauch: 0.81, anfangsdruck: 268 },
    ],
    laufzeitMs: 0,
    gestartetUm: null,
  }
}
const druck = (t: Trupp, i: number, jetzt: number) => messwerte(t, t.mitglieder[i]!, jetzt).druck

describe('Aufstellen', () => {
  it.each([2, 3])('stellt einen %ier-Trupp mit einem Truppführer auf', (staerke) => {
    const t = stelleTruppAuf('Florian 1', ['A', 'B', 'C'].slice(0, staerke), '300-stahl-1', Math.random)
    expect(t.phase).toBe('bereit')
    expect(t.funkrufname).toBe('Florian 1')
    expect(t.mitglieder.map((m) => m.funktion)).toEqual(['TrpFü', ...Array(staerke - 1).fill('Trupp')])
  })

  it('beginnt beim Zurücksetzen mit denselben Personen und frischen Flaschen neu', () => {
    const vorher = pausiere(starte(beispiel(), T0), T0 + 60_000)
    const neu = setzeTruppZurueck(vorher, () => 0)
    expect(neu.phase).toBe('bereit')
    expect(laufzeit(neu, T0 + 999_999)).toBe(0)
    expect(neu.mitglieder.map((m) => [m.name, m.verbrauch, m.anfangsdruck])).toEqual([
      ['A', 1.28, 260],
      ['B', 0.81, 260],
    ])
  })
})

describe('Flaschentausch', () => {
  it('ändert nur den Druck der gewählten Person', () => {
    const vorher = beispiel()
    const nachher = tauscheFlasche(vorher, 1, () => 0)
    expect(nachher.mitglieder[0]).toEqual(vorher.mitglieder[0])
    expect(nachher.mitglieder[1]).toEqual({ ...vorher.mitglieder[1], anfangsdruck: 260 })
  })

  it('ist nach dem Start nicht mehr möglich, auch nicht in der Pause', () => {
    const laeuft = starte(beispiel(), T0)
    expect(tauscheFlasche(laeuft, 0, Math.random)).toBe(laeuft)
    const pause = pausiere(laeuft, T0 + 1000)
    expect(tauscheFlasche(pause, 0, Math.random)).toBe(pause)
  })
})

describe('Zeitverlauf', () => {
  it('verbraucht vor dem Start und während der Pause keine Luft', () => {
    expect(druck(beispiel(), 0, T0 + 1e6)).toBe(294)
    const pause = pausiere(starte(beispiel(), T0), T0 + 60_000)
    expect(druck(pause, 0, T0 + 900_000)).toBeCloseTo(294 - 13.824, 6)
    const weiterhin = starte(pause, T0 + 900_000)
    expect(druck(weiterhin, 0, T0 + 960_000)).toBeCloseTo(294 - 2 * 13.824, 6)
  })

  it('setzt die Laufzeit durch doppeltes Starten nicht zurück', () => {
    const laeuft = starte(beispiel(), T0)
    expect(starte(laeuft, T0 + 5000)).toBe(laeuft)
  })

  it('verträgt eine zurückgestellte Uhr', () => {
    expect(laufzeit(starte(beispiel(), T0), T0 - 5000)).toBe(0)
  })

  it('übersteht Speichern und Laden als JSON', () => {
    const laeuft = starte(beispiel(), T0)
    const geladen = JSON.parse(JSON.stringify(laeuft))
    expect(druck(geladen, 1, T0 + 60_000)).toBe(druck(laeuft, 1, T0 + 60_000))
  })
})

describe('Ende', () => {
  it('stoppt den ganzen Trupp, wenn die erste Flasche leer ist', () => {
    const laeuft = starte(beispiel(), T0)
    expect(aktualisiere(laeuft, T0 + 1_275_000)).toBe(laeuft)
    // Erst eine Stunde später wieder aktiv: Es zählt der Zeitpunkt der Erschöpfung.
    const ende = aktualisiere(laeuft, T0 + 3_600_000)
    expect(ende.phase).toBe('beendet')
    expect(druck(ende, 0, T0 + 3_600_000)).toBeCloseTo(0, 6)
    expect(druck(ende, 1, T0 + 3_600_000)).toBeCloseTo(268 - (0.81 * 1276.04 * 1.08) / 6, 1)
    expect(starte(ende, T0 + 3_700_000)).toBe(ende)
  })

  it('wird auch erkannt, wenn erst nach der Erschöpfung pausiert wird', () => {
    expect(pausiere(starte(beispiel(), T0), T0 + 3_600_000).phase).toBe('beendet')
  })
})
