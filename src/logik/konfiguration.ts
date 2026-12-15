/** Zentrale Stellwerte der Simulation, Herleitung in docs/Konzept.md. */
export const konfiguration = {
  /** Teiler für die Luftmenge, aus den Werten des Altprogramms ermittelt. */
  korrekturfaktor: 1.08,

  /** Luftverbrauch je Person in Hundertstel l/s, ganzzahlig gegen Rundungsfehler. */
  verbrauchHundertstel: { min: 80, max: 130, mindestabstand: 5 },

  /** Größte Abweichung des Anfangsdrucks vom Fülldruck, nach oben und unten. */
  anfangsdruckAbweichung: 0.15,

  /** Bei diesem Vielfachen des Fülldrucks ist der Füllstandsbalken voll. */
  balkenVoll: 1.15,
}
