import { expect, it } from 'vitest'
import { baueSzenarioPrompt, GEMISCHT, schwerpunkte, standardWahl } from './szenario'

it('verteilt die Trupps auf die Fahrzeuge mit eigener ASÜ', () => {
  const wahl = standardWahl(['AT 40', 'AT 44', 'WT 40', 'WT 44'])
  wahl.fahrzeuge = [
    { bezeichnung: 'MLF', einheitsfuehrer: 'Florian 40', asue: 'Atemschutzüberwachung 40' },
    { bezeichnung: 'LF 20', einheitsfuehrer: '', asue: '' },
  ]
  wahl.gleichzeitig = 3
  const prompt = baueSzenarioPrompt(wahl)
  expect(prompt).toContain('MLF: Einheitsführer „Florian 40“ hat die Atemschutzüberwachung abgegeben an „Atemschutzüberwachung 40“ (z. B. Melder oder Maschinist); Trupps: AT 40, WT 40')
  expect(prompt).toContain('LF 20: Einheitsführer LF 20 macht die Atemschutzüberwachung selbst; Trupps: AT 44, WT 44')
  expect(prompt).toContain('Einsatzstellenfunk (z. B. 2-m-Band oder TETRA im DMO)')
  expect(prompt).toContain('paralleler Angriffsweg')
  expect(prompt).toContain('höchstens 3 Trupps gleichzeitig')
  expect(prompt).toContain('freiem App-Platz')
  expect(prompt).toContain('„1 Fl.“ und „2 Fl.“')
})

it('passt sich an ein Fahrzeug, eine Karte und eine Flasche an', () => {
  const wahl = { ...standardWahl(['Trupp 1', 'Trupp 2']), flaschen: 'eine' as const, objekt: 'Tiefgarage', dauerMinuten: 40 }
  wahl.fahrzeuge = [{ bezeichnung: 'HLF', einheitsfuehrer: 'Florian 1', asue: '' }]
  const prompt = baueSzenarioPrompt(wahl)
  expect(prompt).toContain('Erstelle eine Drehbuchkarte')
  expect(prompt).toContain('Objekt: Tiefgarage')
  expect(prompt).toContain('HLF: Einheitsführer „Florian 1“ macht die Atemschutzüberwachung selbst; Trupps: Trupp 1, Trupp 2')
  expect(prompt).not.toContain('paralleler Angriffsweg')
  expect(prompt).toContain('eine Zeitspalte „1 Fl.“')
  expect(prompt).toContain('etwa 40 Minuten')
  expect(prompt).not.toContain('freiem App-Platz')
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
    objekt: ' ',
    dauerMinuten: 2,
    gleichzeitig: 9,
    schwerpunkte: [],
    anhang: false,
  })
  expect(prompt).toContain('Fahrzeug 1: Einheitsführer Fahrzeug 1 macht die Atemschutzüberwachung selbst; Trupps: Trupp 1')
  expect(prompt).toContain('Erstelle 10 Drehbuchkarten')
  expect(prompt).toContain('läuft höchstens ein Trupp gleichzeitig')
  expect(prompt).toContain('etwa 10 Minuten')
  expect(prompt).toContain(`- ${schwerpunkte[0]}`)
  expect(prompt).toContain('keinen Atemschutznotfall')
  expect(prompt).not.toContain('Musterfunksprüche')
  expect(prompt).not.toContain('- Besonderheiten:')
  expect(GEMISCHT).toBeTruthy()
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
