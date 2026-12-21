import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { findeGeraet } from './logik/geraete'
import { stelleTruppsAuf, type Planung } from './logik/planung'
import { aktualisiere, type Trupp } from './logik/trupp'
import { Einrichtung } from './oberflaeche/Einrichtung'
import { ladeUebung, ladeZustand, speichereUebung, speichereZustand } from './oberflaeche/speicher'
import { Truppspalte } from './oberflaeche/Truppspalte'
import { Uebungsuhr } from './oberflaeche/Uebungsuhr'

const ANZEIGETAKT_MS = 250

/** Rechtliche Angaben des jeweiligen Betreibers, beim Bauen gesetzt (siehe docs/Bereitstellung.md) */
const rechtliches = [
  { text: 'Impressum', url: import.meta.env.VITE_IMPRESSUM_URL },
  { text: 'Datenschutz', url: import.meta.env.VITE_DATENSCHUTZ_URL },
].filter((link) => link.url)

/** Höchstens drei Spalten, vier Trupps als zwei mal zwei */
const spaltenFuer = (anzahl: number) => (anzahl === 4 ? 2 : Math.min(anzahl, 3))

export function App() {
  const [zustand, setZustand] = useState(ladeZustand)
  const [uebung, setUebung] = useState(ladeUebung)
  const [jetzt, setJetzt] = useState(Date.now)
  const { planung, trupps } = zustand
  const uhrLaeuft = uebung.gestartetUm !== null || (trupps ?? []).some((t) => t.phase === 'laeuft')

  useEffect(() => speichereZustand(zustand), [zustand])
  useEffect(() => speichereUebung(uebung), [uebung])

  // Der Besucherzähler sieht beim Öffnen „/“. Danach meldet die Anwendung nur den Wechsel zwischen Einrichtung und
  // Übung, ohne Namen oder Werte. Fehlt der Zähler (selbst gehostet, offline), passiert nichts.
  const inUebung = trupps !== null
  const vorherInUebung = useRef(inUebung)
  useEffect(() => {
    if (vorherInUebung.current === inUebung) return
    vorherInUebung.current = inUebung
    window.kekoCounter?.page(inUebung ? '/uebung' : '/einrichtung')
  }, [inUebung])

  // Der Takt frischt nur die Anzeige auf, gerechnet wird mit der vergangenen Zeit.
  useEffect(() => {
    if (!uhrLaeuft) return
    const takt = () => {
      const zeit = Date.now()
      setJetzt(zeit)
      setZustand((z) => {
        if (!z.trupps) return z
        const neu = z.trupps.map((t) => aktualisiere(t, zeit))
        return neu.some((t, i) => t !== z.trupps![i]) ? { ...z, trupps: neu } : z
      })
    }
    takt()
    const id = setInterval(takt, ANZEIGETAKT_MS)
    document.addEventListener('visibilitychange', takt)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', takt)
    }
  }, [uhrLaeuft])

  const setPlanung = (neu: Planung) => setZustand((z) => ({ ...z, planung: neu }))

  const starteUebung = () => {
    const aufgestellt = stelleTruppsAuf(planung, Math.random)
    if (aufgestellt) setZustand((z) => ({ ...z, trupps: aufgestellt }))
  }

  const neueUebung = () => {
    const begonnen = (trupps ?? []).some((t) => t.phase !== 'bereit')
    if (begonnen && !confirm('Übung beenden und neu einrichten? Die Eingaben bleiben erhalten.')) return
    setZustand((z) => ({ ...z, trupps: null }))
  }

  const aendereTrupp = (index: number, aktion: (trupp: Trupp) => Trupp) =>
    setZustand((z) => (z.trupps ? { ...z, trupps: z.trupps.map((t, i) => (i === index ? aktion(t) : t)) } : z))

  return (
    <>
      <header className="kopf">
        <Uebungsuhr uhr={uebung} jetzt={jetzt} setUhr={setUebung} />
        {trupps && (
          <>
            <span className="kopf-geraet">{findeGeraet(trupps[0]!.geraetId).bezeichnung}</span>
            <button onClick={neueUebung}>Neue Übung</button>
          </>
        )}
        <span className="hinweis">ATrSim2 – nur für Ausbildung und Übung</span>
      </header>
      {trupps ? (
        <main className="trupps" style={{ '--spalten': spaltenFuer(trupps.length) } as CSSProperties}>
          {trupps.map((trupp, i) => (
            <Truppspalte key={i} trupp={trupp} jetzt={jetzt} aendere={(aktion) => aendereTrupp(i, aktion)} />
          ))}
        </main>
      ) : (
        <Einrichtung planung={planung} setPlanung={setPlanung} onStart={starteUebung} />
      )}
      <footer className="fuss">
        ATrSim2 Version {__APP_VERSION__}
        {rechtliches.map((link) => (
          <span key={link.text}>
            {' · '}
            <a href={link.url} target="_blank" rel="noopener">
              {link.text}
            </a>
          </span>
        ))}
      </footer>
    </>
  )
}
