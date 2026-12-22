import { createContext, useContext, useEffect, useState } from 'react'
import { de } from './de'
import { en } from './en'
import { es } from './es'
import { fr } from './fr'
import { sprachen, type Sprache, type Texte } from './typ'

export { sprachen, type Sprache, type Texte }

export const alleTexte: Record<Sprache, Texte> = { de, en, fr, es }

/**
 * Die gewählte Sprache bleibt im Browser gespeichert, aber nur, wenn jemand sie selbst wählt. Sonst gilt die
 * Sprache des Browsers, und für alle anderen Sprachen Englisch.
 */
const SCHLUESSEL = 'atrsim2.sprache'

const istSprache = (wert: unknown): wert is Sprache => sprachen.includes(wert as Sprache)

export function erkenneSprache(gespeichert: string | null, browser: readonly string[]): Sprache {
  if (istSprache(gespeichert)) return gespeichert
  for (const eintrag of browser) {
    const kurz = eintrag.slice(0, 2).toLowerCase()
    if (istSprache(kurz)) return kurz
  }
  return 'en'
}

function leseGespeichert(): string | null {
  try {
    return localStorage.getItem(SCHLUESSEL)
  } catch {
    return null
  }
}

function browserSprachen(): readonly string[] {
  if (typeof navigator === 'undefined') return []
  return navigator.languages?.length ? navigator.languages : [navigator.language]
}

interface Sprachwahl {
  t: Texte
  waehle: (sprache: Sprache) => void
}

/** Für die oberste Komponente einer Seite; setzt auch lang und den Seitentitel */
export function useSprachwahl(seitentitel: (t: Texte) => string): Sprachwahl {
  const [sprache, setSprache] = useState(() => erkenneSprache(leseGespeichert(), browserSprachen()))
  const t = alleTexte[sprache]
  useEffect(() => {
    document.documentElement.lang = sprache
    document.title = seitentitel(t)
  }, [sprache, t, seitentitel])
  const waehle = (neu: Sprache) => {
    setSprache(neu)
    try {
      localStorage.setItem(SCHLUESSEL, neu)
    } catch {
      // ohne Speicher gilt die Wahl nur bis zum Neuladen
    }
  }
  return { t, waehle }
}

export const SprachKontext = createContext<Sprachwahl>({ t: de, waehle: () => {} })
export const useTexte = () => useContext(SprachKontext).t
export const useSprachwechsel = () => useContext(SprachKontext).waehle
