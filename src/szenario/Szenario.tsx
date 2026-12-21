import { useMemo, useState } from 'react'
import {
  baueSzenarioPrompt,
  objekte,
  schwerpunkte,
  schwierigkeiten,
  standardWahl,
  type Schwierigkeit,
  type SzenarioWahl,
} from '../logik/szenario'
import { MAX_TRUPPS } from '../logik/planung'
import { Fuss, Titel } from '../oberflaeche/Rahmen'
import { ladeZustand } from '../oberflaeche/speicher'

const EIGENES = 'eigenes'

/** Funkrufnamen aus der gerade eingerichteten Übung (gleicher Tab), sonst Trupp 1 bis 3 */
function funkrufnamenDerUebung(): string[] {
  const { planung, trupps } = ladeZustand()
  if (trupps) return trupps.map((t) => t.funkrufname)
  return planung.trupps.slice(0, planung.anzahl ?? 3).map((t, i) => t.funkrufname.trim() || `Trupp ${i + 1}`)
}

export function Szenario() {
  const [wahl, setWahl] = useState<SzenarioWahl>(() => standardWahl(funkrufnamenDerUebung()))
  const [kopiert, setKopiert] = useState(false)
  const prompt = useMemo(() => baueSzenarioPrompt(wahl), [wahl])
  const eigenesObjekt = !(objekte as readonly string[]).includes(wahl.objekt)
  const aendere = (teil: Partial<SzenarioWahl>) => {
    setWahl((w) => ({ ...w, ...teil }))
    setKopiert(false)
  }
  const setzeAnzahl = (anzahl: number) =>
    aendere({
      funkrufnamen: Array.from({ length: anzahl }, (_, i) => wahl.funkrufnamen[i] ?? `Trupp ${i + 1}`),
    })
  const schalteSchwerpunkt = (s: string) =>
    aendere({
      schwerpunkte: wahl.schwerpunkte.includes(s)
        ? wahl.schwerpunkte.filter((x) => x !== s)
        : schwerpunkte.filter((x) => x === s || wahl.schwerpunkte.includes(x)),
    })

  const kopiere = async () => {
    try {
      await navigator.clipboard.writeText(prompt)
      setKopiert(true)
    } catch {
      const feld = document.getElementById('prompt') as HTMLTextAreaElement | null
      feld?.select()
      alert('Kopieren nicht möglich. Der Text ist markiert und kann von Hand kopiert werden.')
    }
  }

  return (
    <>
      <header className="kopf">
        <Titel zusatz="Übungsszenario erstellen" />
        <a className="knopf-link" href="./">
          Zur Übung
        </a>
      </header>
      <main className="szenario">
        <p className="erklaerung">
          Hier entsteht ein Prompt für eine KI eurer Wahl (zum Beispiel ChatGPT, Claude oder Copilot). Er lässt ein
          Drehbuch mit Lage, Zeitplan, Einlagekarten und Musterfunksprüchen erstellen, damit die Trupps etwas zu funken
          haben und die Atemschutzüberwachung richtig gefordert ist. Die Drücke kommen aus ATrSim2. ATrSim2 sendet dabei
          nichts an eine KI: Ihr kopiert den Text und fügt ihn selbst ein.
        </p>

        <section className="schritt">
          <h2>Trupps und Funkrufnamen</h2>
          <div className="knopfreihe anzahl" role="group" aria-label="Anzahl Trupps">
            {Array.from({ length: MAX_TRUPPS }, (_, i) => i + 1).map((n) => (
              <button key={n} aria-pressed={wahl.funkrufnamen.length === n} onClick={() => setzeAnzahl(n)}>
                {n}
              </button>
            ))}
          </div>
          <div className="funkrufnamen">
            {wahl.funkrufnamen.map((name, i) => (
              <input
                key={i}
                aria-label={`Funkrufname Trupp ${i + 1}`}
                value={name}
                maxLength={40}
                onChange={(e) =>
                  aendere({ funkrufnamen: wahl.funkrufnamen.map((n, j) => (j === i ? e.target.value : n)) })
                }
              />
            ))}
          </div>
        </section>

        <section className="schritt">
          <h2>Übung</h2>
          <label className="feld">
            Objekt
            <select
              value={eigenesObjekt ? EIGENES : wahl.objekt}
              onChange={(e) => aendere({ objekt: e.target.value === EIGENES ? '' : e.target.value })}
            >
              {objekte.map((o) => (
                <option key={o}>{o}</option>
              ))}
              <option value={EIGENES}>Anderes Objekt …</option>
            </select>
          </label>
          {eigenesObjekt && (
            <input
              aria-label="Anderes Objekt"
              placeholder="z. B. Bürogebäude mit Tiefgarage"
              value={wahl.objekt}
              maxLength={120}
              autoFocus
              onChange={(e) => aendere({ objekt: e.target.value })}
            />
          )}
          <div className="feld">
            Schwierigkeit
            <div className="knopfreihe" role="group" aria-label="Schwierigkeit">
              {schwierigkeiten.map((s) => (
                <button key={s} aria-pressed={wahl.schwierigkeit === s} onClick={() => aendere({ schwierigkeit: s as Schwierigkeit })}>
                  {s}
                </button>
              ))}
            </div>
          </div>
          <label className="feld">
            Dauer in Minuten
            <input
              type="number"
              inputMode="numeric"
              min={10}
              max={180}
              step={5}
              value={wahl.dauerMinuten}
              onChange={(e) => aendere({ dauerMinuten: Number(e.target.value) || 30 })}
            />
          </label>
        </section>

        <fieldset className="schritt auswahl">
          <legend>Schwerpunkte</legend>
          {schwerpunkte.map((s) => (
            <label key={s}>
              <input type="checkbox" checked={wahl.schwerpunkte.includes(s)} onChange={() => schalteSchwerpunkt(s)} />
              {s}
            </label>
          ))}
          <label className="mayday">
            <input type="checkbox" checked={wahl.mayday} onChange={(e) => aendere({ mayday: e.target.checked })} />
            Atemschutznotfall (Mayday) mit Sicherheitstrupp einbauen
          </label>
        </fieldset>

        <section className="schritt">
          <label className="feld">
            Besonderheiten (freiwillig)
            <textarea
              rows={2}
              maxLength={500}
              placeholder="z. B. nur ein Treppenraum, Übungsgelände der Wehr, Nachtübung"
              value={wahl.besonderheiten}
              onChange={(e) => aendere({ besonderheiten: e.target.value })}
            />
          </label>
        </section>

        <section className="schritt">
          <div className="schritt-kopf">
            <h2>Prompt</h2>
            <button className="haupt" onClick={kopiere}>
              {kopiert ? 'Kopiert ✓' : 'Prompt kopieren'}
            </button>
          </div>
          <textarea id="prompt" className="prompt" readOnly rows={14} value={prompt} />
        </section>
      </main>
      <Fuss uebungLink />
    </>
  )
}
