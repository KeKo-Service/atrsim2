import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { findeGeraet } from './logik/geraete'
import { neuePlanung, stelleTruppsAuf, type Planung } from './logik/planung'
import { aktualisiere, setzeTruppZurueck, type Trupp } from './logik/trupp'
import { neueUhr, starteMitTrupp } from './logik/uhr'
import { Einrichtung } from './oberflaeche/Einrichtung'
import { Fuss, Titel } from './oberflaeche/Rahmen'
import { ladeUebung, ladeZustand, speichereUebung, speichereZustand } from './oberflaeche/speicher'
import { Truppspalte } from './oberflaeche/Truppspalte'
import { Uebungsuhr } from './oberflaeche/Uebungsuhr'

const ANZEIGETAKT_MS = 250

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

  const nochNichtsGelaufen =
    (trupps ?? []).every((t) => t.phase === 'bereit') && uebung.gestartetUm === null && uebung.laufzeitMs === 0

  /** In der Übung: alle Trupps und die Übungszeit auf 0, gleiche Personen, neu ausgeloste Flaschen */
  const allesZuruecksetzen = () => {
    if (!confirm('Alle Trupps und die Übungszeit auf 0 zurücksetzen? Die Flaschen werden neu ausgelost.')) return
    setZustand((z) => (z.trupps ? { ...z, trupps: z.trupps.map((t) => setzeTruppZurueck(t, Math.random)) } : z))
    setUebung(neueUhr())
  }

  /** In der Einrichtung: alle Eingaben auf den Anfang */
  const eingabenZuruecksetzen = () => {
    if (!confirm('Alle Eingaben löschen und von vorne beginnen? Anzahl, Flaschentyp, Funkrufnamen und Namen werden zurückgesetzt.')) return
    setZustand({ planung: neuePlanung(Math.random), trupps: null })
    setUebung(neueUhr())
  }

  const aendereTrupp = (index: number, aktion: (trupp: Trupp) => Trupp) => {
    const vorher = trupps?.[index]
    if (!vorher) return
    const nachher = aktion(vorher)
    setZustand((z) => (z.trupps ? { ...z, trupps: z.trupps.map((t, i) => (i === index ? nachher : t)) } : z))
    // Startet der erste Trupp, läuft die Übungszeit mit, falls sie noch nicht gestartet wurde.
    if (vorher.phase !== 'laeuft' && nachher.phase === 'laeuft') setUebung((u) => starteMitTrupp(u, nachher.gestartetUm))
  }

  return (
    <>
      <header className="kopf">
        {trupps ? (
          <>
            <Uebungsuhr uhr={uebung} jetzt={jetzt} setUhr={setUebung} />
            <span className="kopf-geraet">{findeGeraet(trupps[0]!.geraetId).bezeichnung}</span>
            <button onClick={neueUebung}>Neue Übung</button>
            <button disabled={nochNichtsGelaufen} onClick={allesZuruecksetzen}>
              Alles zurücksetzen
            </button>
            <span className="hinweis">ATrSim2 – nur für Ausbildung und Übung</span>
          </>
        ) : (
          <>
            <Titel />
            <button className="rechts" onClick={eingabenZuruecksetzen}>
              Alles zurücksetzen
            </button>
          </>
        )}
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
      <Fuss />
    </>
  )
}
