import { describe, expect, it } from 'vitest'
import {
  aktualisiere, messwerte, neuerTrupp, pausiere, starte, tauscheFlasche, waehleGeraet, waehleStaerke, weiter,
  type TruppImEinsatz, type Truppstaerke,
} from './trupp'
import { laufzeit } from './uhr'

const T0 = 1_000_000

function bereit(staerke: Truppstaerke = 2): TruppImEinsatz {
  const trupp = weiter(waehleGeraet(waehleStaerke(neuerTrupp(), staerke), '300-stahl-1'), [], Math.random)
  if (trupp.phase === 'auswahl') throw new Error('Trupp nicht bereit')
  return trupp
}

/** Trupp mit den Werten aus dem Screenshot */
function beispiel(): TruppImEinsatz {
  return {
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
const druck = (t: TruppImEinsatz, i: number, jetzt: number) => messwerte(t, t.mitglieder[i]!, jetzt).druck

describe('Auswahl', () => {
  it('verlangt erst die Truppstärke, dann das Gerät, dann „Weiter“', () => {
    const leer = neuerTrupp()
    expect(waehleGeraet(leer, '300-stahl-1')).toBe(leer)
    const nurStaerke = waehleStaerke(leer, 2)
    expect(weiter(nurStaerke, [], Math.random)).toBe(nurStaerke)
  })

  it.each([2, 3] as const)('stellt einen %ier-Trupp mit einem Truppführer auf', (staerke) => {
    const t = bereit(staerke)
    expect(t.phase).toBe('bereit')
    expect(t.mitglieder.map((m) => m.funktion)).toEqual(['TrpFü', ...Array(staerke - 1).fill('Trupp')])
  })
})

describe('Flaschentausch', () => {
  it('ändert nur den Druck der gewählten Person', () => {
    const vorher = beispiel()
    const nachher = tauscheFlasche(vorher, 1, () => 0) as TruppImEinsatz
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
    const pause = pausiere(starte(beispiel(), T0), T0 + 60_000) as TruppImEinsatz
    expect(druck(pause, 0, T0 + 900_000)).toBeCloseTo(294 - 13.824, 6)
    const weiterhin = starte(pause, T0 + 900_000) as TruppImEinsatz
    expect(druck(weiterhin, 0, T0 + 960_000)).toBeCloseTo(294 - 2 * 13.824, 6)
  })

  it('setzt die Laufzeit durch doppeltes Starten nicht zurück', () => {
    const laeuft = starte(beispiel(), T0)
    expect(starte(laeuft, T0 + 5000)).toBe(laeuft)
  })

  it('verträgt eine zurückgestellte Uhr', () => {
    expect(laufzeit(starte(beispiel(), T0) as TruppImEinsatz, T0 - 5000)).toBe(0)
  })

  it('übersteht Speichern und Laden als JSON', () => {
    const laeuft = starte(beispiel(), T0)
    const geladen = JSON.parse(JSON.stringify(laeuft)) as TruppImEinsatz
    expect(druck(geladen, 1, T0 + 60_000)).toBe(druck(laeuft as TruppImEinsatz, 1, T0 + 60_000))
  })
})

describe('Ende', () => {
  it('stoppt den ganzen Trupp, wenn die erste Flasche leer ist', () => {
    const laeuft = starte(beispiel(), T0)
    expect(aktualisiere(laeuft, T0 + 1_275_000)).toBe(laeuft)
    // Erst eine Stunde später wieder aktiv: Es zählt der Zeitpunkt der Erschöpfung.
    const ende = aktualisiere(laeuft, T0 + 3_600_000) as TruppImEinsatz
    expect(ende.phase).toBe('beendet')
    expect(druck(ende, 0, T0 + 3_600_000)).toBeCloseTo(0, 6)
    expect(druck(ende, 1, T0 + 3_600_000)).toBeCloseTo(268 - (0.81 * 1276.04 * 1.08) / 6, 1)
    expect(starte(ende, T0 + 3_700_000)).toBe(ende)
  })

  it('wird auch erkannt, wenn erst nach der Erschöpfung pausiert wird', () => {
    expect(pausiere(starte(beispiel(), T0), T0 + 3_600_000).phase).toBe('beendet')
  })
})
