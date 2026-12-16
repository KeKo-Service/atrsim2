import type { Geraet } from './geraete'
import { konfiguration } from './konfiguration'

/** Liter Atemluft je bar Flaschendruck */
function literJeBar(geraet: Geraet): number {
  return (geraet.flaschenvolumen * geraet.flaschen) / konfiguration.korrekturfaktor
}

/** Verfügbare Luft in Litern */
export function luftmenge(geraet: Geraet, druck: number): number {
  return druck * literJeBar(geraet)
}

/** Druck in bar nach der Laufzeit, nie unter 0. Verbrauch in l/s. */
export function druckNach(geraet: Geraet, anfangsdruck: number, verbrauch: number, sekunden: number): number {
  return Math.max(0, anfangsdruck - (verbrauch * sekunden) / literJeBar(geraet))
}

/** Sekunden, bis die Flasche leer ist */
export function zeitBisLeer(geraet: Geraet, anfangsdruck: number, verbrauch: number): number {
  return luftmenge(geraet, anfangsdruck) / verbrauch
}

/** Füllstand für den Balken, 0 bis 1 */
export function fuellstand(geraet: Geraet, druck: number): number {
  return Math.min(1, Math.max(0, druck / (geraet.fuelldruck * konfiguration.balkenVoll)))
}
