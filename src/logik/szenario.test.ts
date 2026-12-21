import { expect, it } from 'vitest'
import { baueSzenarioPrompt, schwerpunkte, standardWahl } from './szenario'

it('nennt Funkrufnamen, Objekt, Dauer und Schwerpunkte', () => {
  const prompt = baueSzenarioPrompt({ ...standardWahl(['Florian 1', ' Florian 2 ', '']), objekt: 'Tiefgarage', dauerMinuten: 45 })
  expect(prompt).toContain('Atemschutztrupps (2) mit diesen Funkrufnamen: Florian 1, Florian 2')
  expect(prompt).toContain('Objekt: Tiefgarage')
  expect(prompt).toContain('etwa 45 Minuten')
  expect(prompt).toContain(`- ${schwerpunkte[0]}`)
  expect(prompt).toContain('[Druck aus ATrSim2]')
})

it('baut den Atemschutznotfall nur auf Wunsch ein', () => {
  const ohne = baueSzenarioPrompt(standardWahl(['Trupp 1']))
  expect(ohne).toContain('keinen Atemschutznotfall')
  expect(ohne).not.toContain('Sicherheitstrupp')
  const mit = baueSzenarioPrompt({ ...standardWahl(['Trupp 1']), mayday: true })
  expect(mit).toContain('Mayday, Mayday, Mayday')
  expect(mit).toContain('Sicherheitstrupp')
})

it('fängt leere Angaben ab', () => {
  const prompt = baueSzenarioPrompt({ ...standardWahl([]), objekt: ' ', dauerMinuten: 2, schwerpunkte: [], besonderheiten: '  ' })
  expect(prompt).toContain('Funkrufnamen: Trupp 1')
  expect(prompt).toContain('etwa 10 Minuten')
  expect(prompt).toContain(`- ${schwerpunkte[2]}`)
  expect(prompt).not.toContain('- Besonderheiten:')
})
