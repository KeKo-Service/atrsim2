import { stelleTruppAuf, type Trupp, type Truppstaerke } from './trupp'
import { wuerfleNamen, type Zufallsquelle } from './zufall'

/** Drei Fahrzeuge mit je einer Überwachungstafel für drei Trupps */
export const MAX_TRUPPS = 9
const MAX_STAERKE = 3

export interface TruppPlan {
  funkrufname: string
  staerke: Truppstaerke
  /** Immer drei Einträge, genutzt werden die ersten `staerke`. Leer heißt: Zufallsname beim Start. */
  namen: string[]
}

/**
 * Einrichtung einer Übung. Pläne gibt es immer für alle MAX_TRUPPS Trupps, damit Eingaben beim Ändern der Anzahl
 * erhalten bleiben.
 */
export interface Planung {
  anzahl: number | null
  geraetId: string | null
  trupps: TruppPlan[]
}

/** Vorgabe, wenn kein Funkrufname eingetragen ist; die Oberfläche gibt die der gewählten Sprache mit */
export type Truppname = (nummer: number) => string
export const deutscherTruppname: Truppname = (nummer) => `Trupp ${nummer}`

function verteileNamen(zufall: Zufallsquelle): string[][] {
  const namen = wuerfleNamen(MAX_TRUPPS * MAX_STAERKE, [], zufall)
  return Array.from({ length: MAX_TRUPPS }, (_, i) => namen.slice(i * MAX_STAERKE, (i + 1) * MAX_STAERKE))
}

export function neuePlanung(zufall: Zufallsquelle): Planung {
  return {
    anzahl: null,
    geraetId: null,
    trupps: verteileNamen(zufall).map((namen) => ({ funkrufname: '', staerke: 2, namen })),
  }
}

/**
 * Ergänzt einen gespeicherten Stand mit weniger Plänen (bis Version 2.2 waren es sechs) um weitere Trupps mit
 * Zufallsnamen, die noch nicht vergeben sind. Vorhandene Eingaben bleiben unverändert.
 */
export function ergaenzePlaene(planung: Planung, zufall: Zufallsquelle): Planung {
  const fehlen = MAX_TRUPPS - planung.trupps.length
  if (fehlen <= 0) return planung
  const namen = wuerfleNamen(fehlen * MAX_STAERKE, planung.trupps.flatMap((t) => t.namen), zufall)
  const neu = Array.from({ length: fehlen }, (_, i) => ({
    funkrufname: '',
    staerke: 2 as const,
    namen: namen.slice(i * MAX_STAERKE, (i + 1) * MAX_STAERKE),
  }))
  return { ...planung, trupps: [...planung.trupps, ...neu] }
}

export function aenderePlan(planung: Planung, index: number, aenderung: Partial<TruppPlan>): Planung {
  return { ...planung, trupps: planung.trupps.map((t, i) => (i === index ? { ...t, ...aenderung } : t)) }
}

export function setzeName(planung: Planung, index: number, position: number, name: string): Planung {
  const plan = planung.trupps[index]
  if (!plan) return planung
  return aenderePlan(planung, index, { namen: plan.namen.map((n, k) => (k === position ? name : n)) })
}

/** Neue Zufallsnamen für einen Trupp, ohne Doppelung mit den anderen Trupps */
export function wuerfleTruppNamen(planung: Planung, index: number, zufall: Zufallsquelle): Planung {
  const andere = planung.trupps.flatMap((t, i) => (i === index ? [] : t.namen))
  return aenderePlan(planung, index, { namen: wuerfleNamen(MAX_STAERKE, andere, zufall) })
}

export function wuerfleAlleNamen(planung: Planung, zufall: Zufallsquelle): Planung {
  const namen = verteileNamen(zufall)
  return { ...planung, trupps: planung.trupps.map((t, i) => ({ ...t, namen: namen[i]! })) }
}

/** Stellt die Trupps der Übung auf. Leere Namen und Funkrufnamen werden ersetzt. Null, solange etwas fehlt. */
export function stelleTruppsAuf(
  planung: Planung,
  zufall: Zufallsquelle,
  truppname: Truppname = deutscherTruppname,
): Trupp[] | null {
  const { anzahl, geraetId } = planung
  if (anzahl === null || geraetId === null) return null
  const plaene = planung.trupps
    .slice(0, anzahl)
    .map((t) => ({ ...t, namen: t.namen.slice(0, t.staerke).map((n) => n.trim()) }))
  const vergeben = plaene.flatMap((t) => t.namen.filter(Boolean))
  return plaene.map((plan, i) => {
    const ersatz = wuerfleNamen(plan.namen.filter((n) => !n).length, vergeben, zufall)
    vergeben.push(...ersatz)
    const namen = plan.namen.map((n) => n || ersatz.shift()!)
    return stelleTruppAuf(plan.funkrufname.trim() || truppname(i + 1), namen, geraetId, zufall)
  })
}
