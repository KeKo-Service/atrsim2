import { findeGeraet } from './geraete'
import { druckNach, fuellstand, luftmenge, zeitBisLeer } from './luft'
import { laufzeit, neueUhr, pausiereUhr, starteUhr, type Uhr } from './uhr'
import { wuerfleAnfangsdruck, wuerfleVerbraeuche, type Zufallsquelle } from './zufall'

export type Truppstaerke = 2 | 3

export interface Mitglied {
  funktion: 'TrpFü' | 'Trupp'
  name: string
  /** l/s */
  verbrauch: number
  /** bar */
  anfangsdruck: number
}

/**
 * Ein Trupp im Einsatz als reiner Datenzustand, als JSON speicherbar. Die enthaltene Uhr ist die Einsatzzeit; sie läuft
 * nur in der Phase „laeuft“. Alle Funktionen geben einen neuen Zustand zurück; eine in der aktuellen Phase nicht
 * erlaubte Aktion lässt ihn unverändert. Zeitpunkte (`jetzt`) sind ms wie von Date.now().
 */
export interface Trupp extends Uhr {
  funkrufname: string
  phase: 'bereit' | 'laeuft' | 'pause' | 'beendet'
  geraetId: string
  mitglieder: Mitglied[]
}

export interface Messwerte {
  druck: number
  luft: number
  fuellstand: number
}

/** Stellt einen einsatzbereiten Trupp auf. Der erste Name ist der Truppführer. */
export function stelleTruppAuf(
  funkrufname: string,
  namen: readonly string[],
  geraetId: string,
  zufall: Zufallsquelle,
): Trupp {
  const geraet = findeGeraet(geraetId)
  const verbraeuche = wuerfleVerbraeuche(namen.length, zufall)
  return {
    ...neueUhr(),
    funkrufname,
    phase: 'bereit',
    geraetId: geraet.id,
    mitglieder: namen.map((name, i) => ({
      funktion: i === 0 ? 'TrpFü' : 'Trupp',
      name,
      verbrauch: verbraeuche[i]!,
      anfangsdruck: wuerfleAnfangsdruck(geraet, zufall),
    })),
  }
}

/** Neuer Durchgang mit denselben Personen und demselben Verbrauch: frische Flaschen, Einsatzzeit auf null */
export function setzeTruppZurueck(trupp: Trupp, zufall: Zufallsquelle): Trupp {
  const geraet = findeGeraet(trupp.geraetId)
  return {
    ...trupp,
    ...neueUhr(),
    phase: 'bereit',
    mitglieder: trupp.mitglieder.map((m) => ({ ...m, anfangsdruck: wuerfleAnfangsdruck(geraet, zufall) })),
  }
}

/** Nur vor dem ersten Start. Name und Verbrauch bleiben gleich. */
export function tauscheFlasche(trupp: Trupp, index: number, zufall: Zufallsquelle): Trupp {
  if (trupp.phase !== 'bereit') return trupp
  const geraet = findeGeraet(trupp.geraetId)
  return {
    ...trupp,
    mitglieder: trupp.mitglieder.map((m, i) =>
      i === index ? { ...m, anfangsdruck: wuerfleAnfangsdruck(geraet, zufall) } : m,
    ),
  }
}

export function starte(trupp: Trupp, jetzt: number): Trupp {
  if (trupp.phase !== 'bereit' && trupp.phase !== 'pause') return trupp
  return { ...trupp, ...starteUhr(trupp, jetzt), phase: 'laeuft' }
}

export function pausiere(trupp: Trupp, jetzt: number): Trupp {
  const aktuell = aktualisiere(trupp, jetzt)
  if (aktuell.phase !== 'laeuft') return aktuell
  return { ...aktuell, ...pausiereUhr(aktuell, jetzt), phase: 'pause' }
}

/**
 * Beendet den Trupp, sobald die erste Flasche leer ist. Als Laufzeit gilt der genaue Zeitpunkt der
 * Erschöpfung, auch wenn die Seite erst später wieder aktiv wird (z. B. Handy gesperrt).
 */
export function aktualisiere(trupp: Trupp, jetzt: number): Trupp {
  if (trupp.phase !== 'laeuft') return trupp
  const geraet = findeGeraet(trupp.geraetId)
  const endeMs = 1000 * Math.min(...trupp.mitglieder.map((m) => zeitBisLeer(geraet, m.anfangsdruck, m.verbrauch)))
  if (laufzeit(trupp, jetzt) < endeMs) return trupp
  return { ...trupp, phase: 'beendet', laufzeitMs: endeMs, gestartetUm: null }
}

/** Anzeigewerte eines Mitglieds, ungerundet. Vorher `aktualisiere` aufrufen. */
export function messwerte(trupp: Trupp, mitglied: Mitglied, jetzt: number): Messwerte {
  const geraet = findeGeraet(trupp.geraetId)
  const druck = druckNach(geraet, mitglied.anfangsdruck, mitglied.verbrauch, laufzeit(trupp, jetzt) / 1000)
  return { druck, luft: luftmenge(geraet, druck), fuellstand: fuellstand(geraet, druck) }
}
