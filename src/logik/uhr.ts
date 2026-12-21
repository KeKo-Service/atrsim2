/** Stoppuhr als reiner Datenzustand. Zeitpunkte (`jetzt`) sind ms wie von Date.now(). */
export interface Uhr {
  /** Laufzeit bis zum letzten Start bzw. bis zur Pause, in ms */
  laufzeitMs: number
  /** Zeitpunkt des letzten Starts in ms, null wenn die Uhr steht */
  gestartetUm: number | null
}

export function neueUhr(): Uhr {
  return { laufzeitMs: 0, gestartetUm: null }
}

/** Laufzeit ohne Pausen in ms */
export function laufzeit(uhr: Uhr, jetzt: number): number {
  // Eine zurückgestellte Systemuhr darf die Laufzeit nicht verkürzen.
  return uhr.laufzeitMs + (uhr.gestartetUm === null ? 0 : Math.max(0, jetzt - uhr.gestartetUm))
}

export function starteUhr(uhr: Uhr, jetzt: number): Uhr {
  return uhr.gestartetUm === null ? { ...uhr, gestartetUm: jetzt } : uhr
}

/**
 * Startet die Übungszeit mit dem ersten Trupp, wenn sie noch nie gestartet wurde. Eine von Hand pausierte oder
 * schon gelaufene Uhr bleibt, wie sie ist.
 */
export function starteMitTrupp(uebung: Uhr, truppGestartetUm: number | null): Uhr {
  const nochNieGestartet = uebung.gestartetUm === null && uebung.laufzeitMs === 0
  return nochNieGestartet && truppGestartetUm !== null ? { laufzeitMs: 0, gestartetUm: truppGestartetUm } : uebung
}

export function pausiereUhr(uhr: Uhr, jetzt: number): Uhr {
  return uhr.gestartetUm === null ? uhr : { laufzeitMs: laufzeit(uhr, jetzt), gestartetUm: null }
}
