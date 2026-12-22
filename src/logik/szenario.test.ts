import { expect, it } from 'vitest'
import { baueSzenarioPrompt, schwerpunkte, setzeFahrzeugzahl, setzeTruppzahl, standardWahl, verteileTrupps } from './szenario'

it('verteilt die Trupps auf die Fahrzeuge mit eigener ASÜ', () => {
  const wahl = standardWahl(['AT 40', 'WT 40', 'AT 44', 'WT 44'])
  wahl.fahrzeuge = [
    { bezeichnung: 'MLF', einheitsfuehrer: 'Florian 40', asue: 'Atemschutzüberwachung 40' },
    { bezeichnung: 'LF 20', einheitsfuehrer: '', asue: '' },
  ]
  const prompt = baueSzenarioPrompt(wahl)
  expect(prompt).toContain('MLF: Einheitsführer „Florian 40“ hat die Atemschutzüberwachung abgegeben an „Atemschutzüberwachung 40“ (z. B. Melder oder Maschinist); Trupps: AT 40, WT 40')
  expect(prompt).toContain('LF 20: der Einheitsführer macht die Atemschutzüberwachung selbst; Trupps: AT 44, WT 44')
  expect(prompt).toContain('Einsatzstellenfunk (z. B. 2-m-Band oder TETRA im DMO)')
  expect(prompt).toContain('paralleler Angriffsweg')
  expect(prompt).toContain('Alle Trupps laufen gleichzeitig in ATrSim2')
  expect(prompt).toContain('mit einer Zeitspalte')
})

it('passt sich an ein Fahrzeug und eine Karte an', () => {
  const wahl = { ...standardWahl(['Trupp 1', 'Trupp 2']), objekt: 'tiefgarage' as const, dauerMinuten: 40 }
  wahl.fahrzeuge = [{ bezeichnung: 'HLF', einheitsfuehrer: 'Florian 1', asue: '' }]
  const prompt = baueSzenarioPrompt(wahl)
  expect(prompt).toContain('Erstelle eine Drehbuchkarte')
  expect(prompt).toContain('Objekt: Tiefgarage')
  expect(prompt).toContain('HLF: Einheitsführer „Florian 1“ macht die Atemschutzüberwachung selbst; Trupps: Trupp 1, Trupp 2')
  expect(prompt).not.toContain('paralleler Angriffsweg')
  expect(prompt).toContain('etwa 40 Minuten')
})

it('nimmt Feuerwehr, mehrere Karten, Mayday und Anhang auf', () => {
  const prompt = baueSzenarioPrompt({ ...standardWahl([]), feuerwehr: 'Feuerwehr Musterstadt', karten: 4, mayday: true })
  expect(prompt).toContain('Erstelle 4 Drehbuchkarten')
  expect(prompt).toContain('FEUERWEHR MUSTERSTADT / DREHBUCH / KARTE 01')
  expect(prompt).toContain('je Karte ein anderes Objekt')
  expect(prompt).toContain('in genau eine Karte')
  expect(prompt).toContain('Mayday, Mayday, Mayday')
  expect(prompt).toContain('Musterfunksprüche')
  expect(prompt).toContain('Bei An- und Abmeldung alle Namen nennen')
})

it('fängt leere und unsinnige Angaben ab', () => {
  const prompt = baueSzenarioPrompt({
    ...standardWahl([]),
    trupps: [{ funkrufname: ' ', fahrzeug: 7 }],
    fahrzeuge: [],
    karten: 50,
    objekt: 'eigenes',
    objektFrei: ' ',
    dauerMinuten: 2,
    schwerpunkte: [],
    anhang: false,
  })
  expect(prompt).toContain('Fahrzeug 1: der Einheitsführer macht die Atemschutzüberwachung selbst; Trupps: Trupp 1')
  expect(prompt).toContain('Erstelle 10 Drehbuchkarten')
  expect(prompt).toContain('etwa 10 Minuten')
  expect(prompt).toContain('- Druckabfragen und Rückzugsdruck')
  expect(prompt).toContain('je Karte ein anderes Objekt')
  expect(prompt).toContain('keinen Atemschutznotfall')
  expect(prompt).not.toContain('Musterfunksprüche')
  expect(prompt).not.toContain('- Besonderheiten:')
  expect(schwerpunkte[0]).toBe('druck')
})

it('liefert auf Wunsch das ganze Drehbuch als ein Dokument zum Ausdrucken', () => {
  const mitDruck = baueSzenarioPrompt({ ...standardWahl(['Trupp 1']), karten: 3 })
  expect(mitDruck).toContain('ganze Drehbuch als ein zusammenhängendes, druckfertiges Dokument')
  expect(mitDruck).toContain('jede auf einer eigenen DIN-A4-Seite')
  expect(mitDruck).toContain('vollständig auf eine DIN-A4-Seite im Hochformat passen')
  expect(mitDruck).toContain('danach der Anhang')
  expect(mitDruck).toContain('keine getrennten Fassungen')
  const ohne = baueSzenarioPrompt({ ...standardWahl(['Trupp 1']), druck: false })
  expect(ohne).not.toContain('druckfertiges Dokument')
  expect(ohne).toContain('eine DIN-A4-Seite passt')
})

it('erlaubt bei drei Fahrzeugen höchstens zwei Seiten je Karte', () => {
  const wahl = standardWahl(['A', 'B', 'C'])
  wahl.fahrzeuge = [0, 1, 2].map((i) => ({ bezeichnung: `F${i}`, einheitsfuehrer: '', asue: '' }))
  const prompt = baueSzenarioPrompt({ ...wahl, karten: 2 })
  expect(prompt).toContain('vollständig auf höchstens zwei DIN-A4-Seiten im Hochformat passen')
  expect(prompt).toContain('höchstens zwei eigenen DIN-A4-Seiten')
  expect(prompt).toContain('höchstens etwa 40 Tabellenzeilen')
})

it('verteilt Trupps der Reihe nach, höchstens drei je Fahrzeug', () => {
  const namen = (n: number) => Array.from({ length: n }, (_, i) => `T${i + 1}`)
  const groessen = (n: number) => {
    const { fahrzeuge, trupps } = verteileTrupps(namen(n))
    return fahrzeuge.map((_, f) => trupps.filter((t) => t.fahrzeug === f).map((t) => t.funkrufname).join(' '))
  }
  expect(groessen(1)).toEqual(['T1'])
  expect(groessen(4)).toEqual(['T1 T2', 'T3 T4'])
  expect(groessen(5)).toEqual(['T1 T2 T3', 'T4 T5'])
  expect(groessen(7)).toEqual(['T1 T2 T3', 'T4 T5', 'T6 T7'])
  expect(groessen(9)).toEqual(['T1 T2 T3', 'T4 T5 T6', 'T7 T8 T9'])
})

it('ändert Trupps je Fahrzeug und Fahrzeugzahl, ohne Namen zu verlieren', () => {
  const wahl = standardWahl(['AT 40', 'WT 40', 'AT 44', 'WT 44'])
  const mehr = setzeTruppzahl(wahl, 0, 3)
  expect(mehr.map((t) => `${t.fahrzeug}:${t.funkrufname}`)).toEqual(['0:AT 40', '0:WT 40', '0:', '1:AT 44', '1:WT 44'])
  expect(setzeTruppzahl(wahl, 1, 1).map((t) => t.funkrufname)).toEqual(['AT 40', 'WT 40', 'AT 44'])
  expect(setzeTruppzahl(wahl, 1, 7).filter((t) => t.fahrzeug === 1)).toHaveLength(3)
  const drei = setzeFahrzeugzahl(wahl, 3)
  expect(drei.fahrzeuge).toHaveLength(3)
  expect(drei.trupps.filter((t) => t.fahrzeug === 2)).toHaveLength(1)
  const eins = setzeFahrzeugzahl(wahl, 1)
  expect(eins.trupps.map((t) => t.funkrufname)).toEqual(['AT 40', 'WT 40'])
})

it('zählt Trupps ohne Funkrufnamen nach Fahrzeugen der Reihe nach durch', () => {
  const wahl = standardWahl([])
  const prompt = baueSzenarioPrompt({ ...wahl, trupps: setzeTruppzahl(wahl, 0, 3) })
  expect(prompt).toContain('Fahrzeug 1: der Einheitsführer macht die Atemschutzüberwachung selbst; Trupps: Trupp 1, Trupp 2, Trupp 3')
  expect(prompt).toContain('Fahrzeug 2: der Einheitsführer macht die Atemschutzüberwachung selbst; Trupps: Trupp 4, Trupp 5')
  const zwei = { ...wahl, ...setzeFahrzeugzahl({ ...wahl, ...setzeFahrzeugzahl(wahl, 1) }, 2) }
  expect(zwei.trupps.map((t) => `${t.fahrzeug}:${t.funkrufname}`)).toEqual(['0:', '0:', '1:'])
})
