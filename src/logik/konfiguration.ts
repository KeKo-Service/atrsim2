/** Zentrale Stellwerte der Simulation, Herleitung in docs/Konzept.md. */
export const konfiguration = {
  /** Luftverbrauch je Person in Hundertstel l/s, ganzzahlig gegen Rundungsfehler. */
  verbrauchHundertstel: { min: 80, max: 130, mindestabstand: 5 },

  /** Anfangsdruck, Grenzen als Anteil am Fülldruck. Angaben in bar gelten für 300 bar Fülldruck. */
  anfangsdruck: {
    /** Üblicher Bereich: 291 bis 309 bar */
    normal: { min: 0.97, max: 1.03 },
    /** Äußerste Grenzen der Ausreißer: 260 bis 330 bar */
    ausreisser: { min: 260 / 300, max: 330 / 300 },
    /** So oft liegt der Druck außerhalb des üblichen Bereichs. */
    ausreisserWahrscheinlichkeit: 0.2,
    /** Darunter gilt die Flasche bei Einsatzbeginn als nicht ausreichend gefüllt: unter 270 bar */
    mindestanteil: 0.9,
    /** So oft ist die Flasche nicht ausreichend gefüllt. In den Ausreißern enthalten. */
    zuNiedrigWahrscheinlichkeit: 0.06,
  },

  /** Bei diesem Vielfachen des Fülldrucks ist der Füllstandsbalken voll. */
  balkenVoll: 1.1,
}
