/** Zentrale Stellwerte der Simulation, Herleitung in docs/Konzept.md. */
export const konfiguration = {
  /** Luftverbrauch je Person in Hundertstel l/s, ganzzahlig gegen Rundungsfehler. */
  verbrauchHundertstel: { min: 80, max: 130, mindestabstand: 5 },

  /** Grenzen des Anfangsdrucks als Anteil am Fülldruck: 260 bis 330 bar bei 300 bar Fülldruck. */
  anfangsdruckAnteil: { min: 260 / 300, max: 330 / 300 },

  /** Bei diesem Vielfachen des Fülldrucks ist der Füllstandsbalken voll. */
  balkenVoll: 1.1,
}
