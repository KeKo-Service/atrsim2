import { findeGeraet } from './geraete'
import { druckNach, fuellstand, luftmenge, zeitBisLeer } from './luft'
import { wuerfleAnfangsdruck, wuerfleNamen, wuerfleVerbraeuche, type Zufallsquelle } from './zufall'

export type Truppstaerke = 2 | 3

export interface Mitglied {
  funktion: 'TrpFü' | 'Trupp'
  name: string
  /** l/s */
  verbrauch: number
  /** bar */
  anfangsdruck: number
}

export interface TruppInAuswahl {
  phase: 'auswahl'
  staerke: Truppstaerke | null
  geraetId: string | null
}

export interface TruppImEinsatz {
  phase: 'bereit' | 'laeuft' | 'pause' | 'beendet'
  geraetId: string
  mitglieder: Mitglied[]
  /** Laufzeit bis zum letzten Start bzw. bis zur Pause, in ms */
  laufzeitMs: number
  /** Zeitpunkt des letzten Starts in ms, nur in der Phase „laeuft“ gesetzt */
  gestartetUm: number | null
}

/**
 * Reiner Datenzustand, als JSON speicherbar. Alle Funktionen geben einen neuen Zustand zurück;
 * eine in der aktuellen Phase nicht erlaubte Aktion lässt ihn unverändert.
 * Zeitpunkte (`jetzt`) sind ms wie von Date.now().
 */
export type Trupp = TruppInAuswahl | TruppImEinsatz

export interface Messwerte {
  druck: number
  luft: number
  fuellstand: number
}

export function neuerTrupp(): TruppInAuswahl {
  return { phase: 'auswahl', staerke: null, geraetId: null }
}

export function waehleStaerke(trupp: Trupp, staerke: Truppstaerke): Trupp {
  return trupp.phase === 'auswahl' ? { ...trupp, staerke } : trupp
}

/** Erst möglich, wenn die Truppstärke gewählt ist */
export function waehleGeraet(trupp: Trupp, geraetId: string): Trupp {
  if (trupp.phase !== 'auswahl' || trupp.staerke === null) return trupp
  return { ...trupp, geraetId: findeGeraet(geraetId).id }
}

/** „Weiter“: würfelt die Truppmitglieder aus. */
export function weiter(trupp: Trupp, vergebeneNamen: readonly string[], zufall: Zufallsquelle): Trupp {
  if (trupp.phase !== 'auswahl' || trupp.staerke === null || trupp.geraetId === null) return trupp
  const geraet = findeGeraet(trupp.geraetId)
  const namen = wuerfleNamen(trupp.staerke, vergebeneNamen, zufall)
  const verbraeuche = wuerfleVerbraeuche(trupp.staerke, zufall)
  return {
    phase: 'bereit',
    geraetId: geraet.id,
    mitglieder: namen.map((name, i) => ({
      funktion: i === 0 ? 'TrpFü' : 'Trupp',
      name,
      verbrauch: verbraeuche[i]!,
      anfangsdruck: wuerfleAnfangsdruck(geraet, zufall),
    })),
    laufzeitMs: 0,
    gestartetUm: null,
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
  return { ...trupp, phase: 'laeuft', gestartetUm: jetzt }
}

export function pausiere(trupp: Trupp, jetzt: number): Trupp {
  const aktuell = aktualisiere(trupp, jetzt)
  if (aktuell.phase !== 'laeuft') return aktuell
  return { ...aktuell, phase: 'pause', laufzeitMs: laufzeit(aktuell, jetzt), gestartetUm: null }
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

/** Laufzeit ohne Pausen in ms */
export function laufzeit(trupp: TruppImEinsatz, jetzt: number): number {
  // Eine zurückgestellte Uhr darf die Flasche nicht wieder füllen.
  const seitStart = trupp.gestartetUm === null ? 0 : Math.max(0, jetzt - trupp.gestartetUm)
  return trupp.laufzeitMs + seitStart
}

/** Anzeigewerte eines Mitglieds, ungerundet. Vorher `aktualisiere` aufrufen. */
export function messwerte(trupp: TruppImEinsatz, mitglied: Mitglied, jetzt: number): Messwerte {
  const geraet = findeGeraet(trupp.geraetId)
  const druck = druckNach(geraet, mitglied.anfangsdruck, mitglied.verbrauch, laufzeit(trupp, jetzt) / 1000)
  return { druck, luft: luftmenge(geraet, druck), fuellstand: fuellstand(geraet, druck) }
}
