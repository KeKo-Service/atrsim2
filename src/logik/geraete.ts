export interface Geraet {
  id: string
  bezeichnung: string
  /** Fülldruck in bar */
  fuelldruck: number
  /** Volumen je Flasche in Litern */
  flaschenvolumen: number
  flaschen: number
  /** Nur bei 300 bar angegeben */
  material?: 'stahl' | 'composite'
  /** Teiler für die Luftmenge, weil sich Luft bei hohem Druck schlechter verdichten lässt */
  korrekturfaktor: number
}

/** 300 bar: aus den Werten des Altprogramms. 200 bar: Lernunterlage der Landesfeuerwehrschule Hessen. */
const FAKTOR_300_BAR = 1.08
const FAKTOR_200_BAR = 1.01

/** Neue Gerätearten hier ergänzen. Die id bleibt nach Veröffentlichung unverändert. */
export const geraete: readonly Geraet[] = [
  { id: '200-2', bezeichnung: '200 bar – 2 Flaschen', fuelldruck: 200, flaschenvolumen: 4, flaschen: 2, korrekturfaktor: FAKTOR_200_BAR },
  { id: '300-stahl-1', bezeichnung: '300 bar – 6 l Stahl – 1 Flasche', fuelldruck: 300, flaschenvolumen: 6, flaschen: 1, material: 'stahl', korrekturfaktor: FAKTOR_300_BAR },
  { id: '300-stahl-2', bezeichnung: '300 bar – 6 l Stahl – 2 Flaschen', fuelldruck: 300, flaschenvolumen: 6, flaschen: 2, material: 'stahl', korrekturfaktor: FAKTOR_300_BAR },
  { id: '300-composite-1', bezeichnung: '300 bar – 6,8 l Composite – 1 Flasche', fuelldruck: 300, flaschenvolumen: 6.8, flaschen: 1, material: 'composite', korrekturfaktor: FAKTOR_300_BAR },
  { id: '300-composite-2', bezeichnung: '300 bar – 6,8 l Composite – 2 Flaschen', fuelldruck: 300, flaschenvolumen: 6.8, flaschen: 2, material: 'composite', korrekturfaktor: FAKTOR_300_BAR },
]

export function findeGeraet(id: string): Geraet {
  const geraet = geraete.find((g) => g.id === id)
  if (!geraet) throw new Error(`Unbekannte Geräteart: ${id}`)
  return geraet
}
