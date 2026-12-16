import type { Geraet } from './geraete'
import { konfiguration } from './konfiguration'
import { nachnamen, vornamen } from './namen'

/** Liefert Werte von 0 (einschließlich) bis 1 (ausschließlich), z. B. Math.random */
export type Zufallsquelle = () => number

function waehle<T>(auswahl: readonly T[], zufall: Zufallsquelle): T {
  if (auswahl.length === 0) throw new Error('Keine Auswahl möglich, Konfiguration prüfen')
  return auswahl[Math.floor(zufall() * auswahl.length)]!
}

/** Alle ganzen bar-Werte in einem Bereich, der als Anteil am Fülldruck angegeben ist */
function druckwerte(geraet: Geraet, anteil: { min: number; max: number }): number[] {
  const min = Math.round(geraet.fuelldruck * anteil.min)
  const max = Math.round(geraet.fuelldruck * anteil.max)
  return Array.from({ length: max - min + 1 }, (_, i) => min + i)
}

/**
 * Anfangsdruck in ganzen bar: meist nah am Fülldruck, sonst ein Ausreißer nach unten oder oben.
 * Werte unter der 90-%-Grenze sind gewollt (Übungsfehler).
 */
export function wuerfleAnfangsdruck(geraet: Geraet, zufall: Zufallsquelle): number {
  const k = konfiguration.anfangsdruck
  const normaleWerte = druckwerte(geraet, k.normal)
  const ausreisser = druckwerte(geraet, k.ausreisser).filter((druck) => !normaleWerte.includes(druck))
  const mindestdruck = geraet.fuelldruck * k.mindestanteil

  const wurf = zufall()
  if (wurf < k.zuNiedrigWahrscheinlichkeit) return waehle(ausreisser.filter((druck) => druck < mindestdruck), zufall)
  if (wurf < k.ausreisserWahrscheinlichkeit) return waehle(ausreisser.filter((druck) => druck >= mindestdruck), zufall)
  return waehle(normaleWerte, zufall)
}

/** Verbrauch in l/s für jedes Truppmitglied, mit Mindestabstand zueinander */
export function wuerfleVerbraeuche(anzahl: number, zufall: Zufallsquelle): number[] {
  const { min, max, mindestabstand } = konfiguration.verbrauchHundertstel
  let moeglich = Array.from({ length: max - min + 1 }, (_, i) => min + i)
  return Array.from({ length: anzahl }, () => {
    const wert = waehle(moeglich, zufall)
    moeglich = moeglich.filter((w) => w !== wert && Math.abs(w - wert) >= mindestabstand)
    return wert / 100
  })
}

/** Namen, die weder untereinander noch mit den vergebenen Namen gleich sind */
export function wuerfleNamen(anzahl: number, vergeben: readonly string[], zufall: Zufallsquelle): string[] {
  const belegt = new Set(vergeben)
  return Array.from({ length: anzahl }, () => {
    const frei = vornamen.flatMap((v) => nachnamen.map((n) => `${v} ${n}`)).filter((name) => !belegt.has(name))
    const name = waehle(frei, zufall)
    belegt.add(name)
    return name
  })
}
