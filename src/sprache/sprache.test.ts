import { describe, expect, it } from 'vitest'
import { geraete } from '../logik/geraete'
import { baueSzenarioPrompt, setzeFahrzeugzahl, standardWahl } from '../logik/szenario'
import { alleTexte, erkenneSprache, sprachen } from '.'

describe('Sprachwahl', () => {
  it('nimmt die gespeicherte Wahl, sonst die Browsersprache, sonst Englisch', () => {
    expect(erkenneSprache('fr', ['de-DE'])).toBe('fr')
    expect(erkenneSprache(null, ['es-MX', 'en'])).toBe('es')
    expect(erkenneSprache('xx', ['it-IT', 'de-AT'])).toBe('de')
    expect(erkenneSprache(null, ['it-IT', 'pl'])).toBe('en')
    expect(erkenneSprache(null, [])).toBe('en')
  })

  it('bezeichnet die Geräte auf Deutsch wie bisher und in jeder Sprache', () => {
    expect(geraete.map((g) => alleTexte.de.geraet(g))).toEqual(geraete.map((g) => g.bezeichnung))
    expect(alleTexte.en.geraet(geraete[3]!)).toBe('300 bar – 6.8 l composite – 1 cylinder')
    expect(alleTexte.fr.geraet(geraete[2]!)).toBe('300 bar – 6 l acier – 2 bouteilles')
    expect(alleTexte.es.geraet(geraete[0]!)).toBe('200 bar – 2 botellas')
  })
})

describe('Prompt je Sprache', () => {
  const basis = standardWahl([])
  const wahl = { ...basis, ...setzeFahrzeugzahl(basis, 3), karten: 2, mayday: true, besonderheiten: 'X' }
  const erwartet = { de: 'Antworte auf Deutsch', en: 'Reply in English', fr: 'Réponds en français', es: 'Responde en español' }

  it.each(sprachen)('%s: eigene Sprache, alle Abschnitte, Vorgabenamen der Sprache', (s) => {
    const t = alleTexte[s]
    const prompt = baueSzenarioPrompt(wahl, t.prompt)
    expect(prompt).toContain(erwartet[s])
    expect(prompt).toContain('ATrSim2')
    expect(prompt).toContain('Mayday, Mayday, Mayday')
    expect(prompt).toContain(t.prompt.trupp(5))
    expect(prompt).toContain(t.prompt.fahrzeug(3))
    expect(prompt).toContain(t.prompt.schwerpunkte.druck)
    expect(prompt).not.toContain('undefined')
    // Nur der deutsche Prompt nennt die deutsche Vorschrift.
    expect(prompt.includes('FwDV')).toBe(s === 'de')
  })
})
