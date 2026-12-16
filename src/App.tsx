import { useEffect, useState } from 'react'
import { aktualisiere, type Trupp } from './logik/trupp'
import { ladeTrupps, ladeUebung, speichereTrupps, speichereUebung } from './oberflaeche/speicher'
import { Truppspalte } from './oberflaeche/Truppspalte'
import { Uebungsuhr } from './oberflaeche/Uebungsuhr'

const ANZEIGETAKT_MS = 250

export function App() {
  const [trupps, setTrupps] = useState(ladeTrupps)
  const [uebung, setUebung] = useState(ladeUebung)
  const [jetzt, setJetzt] = useState(Date.now)
  const uhrLaeuft = uebung.gestartetUm !== null || trupps.some((t) => t.phase === 'laeuft')

  useEffect(() => speichereTrupps(trupps), [trupps])
  useEffect(() => speichereUebung(uebung), [uebung])

  // Der Takt frischt nur die Anzeige auf, gerechnet wird mit der vergangenen Zeit.
  useEffect(() => {
    if (!uhrLaeuft) return
    const takt = () => {
      const zeit = Date.now()
      setJetzt(zeit)
      setTrupps((alle) => {
        const neu = alle.map((t) => aktualisiere(t, zeit))
        return neu.some((t, i) => t !== alle[i]) ? neu : alle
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

  const aendere = (index: number, aktion: (trupp: Trupp) => Trupp) =>
    setTrupps((alle) => alle.map((t, i) => (i === index ? aktion(t) : t)))

  const vergebeneNamen = trupps.flatMap((t) => (t.phase === 'auswahl' ? [] : t.mitglieder.map((m) => m.name)))

  return (
    <>
      <header className="kopf">
        <Uebungsuhr uhr={uebung} jetzt={jetzt} setUhr={setUebung} />
        <span className="hinweis">ATrSim2 – nur für Ausbildung und Übung</span>
      </header>
      <main className="trupps">
        {trupps.map((trupp, i) => (
          <Truppspalte
            key={i}
            nummer={i + 1}
            trupp={trupp}
            jetzt={jetzt}
            vergebeneNamen={vergebeneNamen}
            aendere={(aktion) => aendere(i, aktion)}
          />
        ))}
      </main>
    </>
  )
}
