import { useMemo, useState, type ReactNode } from 'react'
import { findeGeraet } from '../logik/geraete'
import { MAX_TRUPPS } from '../logik/planung'
import {
  baueSzenarioPrompt,
  flaschenwahl,
  funkregeln,
  MAX_FAHRZEUGE,
  MAX_KARTEN,
  neuesFahrzeug,
  objekte,
  schwerpunkte,
  schwierigkeiten,
  standardWahl,
  type SzenarioWahl,
} from '../logik/szenario'
import { Fuss, Titel } from '../oberflaeche/Rahmen'
import { ladeZustand } from '../oberflaeche/speicher'

const EIGENES = 'eigenes'

/** Funkrufnamen und Flaschenzahl aus der gerade eingerichteten Übung (gleicher Tab) */
function wahlAusDerUebung(): SzenarioWahl {
  const { planung, trupps } = ladeZustand()
  const namen = trupps
    ? trupps.map((t) => t.funkrufname)
    : planung.trupps.slice(0, planung.anzahl ?? 3).map((t, i) => t.funkrufname.trim() || `Trupp ${i + 1}`)
  const geraetId = trupps?.[0]?.geraetId ?? planung.geraetId
  return standardWahl(namen, geraetId ? (findeGeraet(geraetId).flaschen === 1 ? 'eine' : 'zwei') : 'beide')
}

const bis = (n: number) => Array.from({ length: n }, (_, i) => i + 1)

function Zahlen({ anzahl, wert, setze, name }: { anzahl: number; wert: number; setze: (n: number) => void; name: string }) {
  return (
    <div className="knopfreihe zahlen" role="group" aria-label={name}>
      {bis(anzahl).map((n) => (
        <button key={n} aria-pressed={wert === n} onClick={() => setze(n)}>
          {n}
        </button>
      ))}
    </div>
  )
}

function Haken({ an, setze, children }: { an: boolean; setze: (an: boolean) => void; children: ReactNode }) {
  return (
    <label>
      <input type="checkbox" checked={an} onChange={(e) => setze(e.target.checked)} />
      {children}
    </label>
  )
}

/** Schaltet einen Eintrag einer Liste um und hält die Reihenfolge der Vorlage */
const umschalten = (vorlage: readonly string[], liste: string[], eintrag: string, an: boolean) =>
  vorlage.filter((x) => (x === eintrag ? an : liste.includes(x)))

export function Szenario() {
  const [wahl, setWahl] = useState<SzenarioWahl>(wahlAusDerUebung)
  const [kopiert, setKopiert] = useState(false)
  const prompt = useMemo(() => baueSzenarioPrompt(wahl), [wahl])
  const eigenesObjekt = !(objekte as readonly string[]).includes(wahl.objekt)

  const aendere = (teil: Partial<SzenarioWahl>) => {
    setWahl((w) => ({ ...w, ...teil }))
    setKopiert(false)
  }

  const setzeFahrzeuge = (anzahl: number) =>
    aendere({
      fahrzeuge: bis(anzahl).map((n) => wahl.fahrzeuge[n - 1] ?? neuesFahrzeug(n - 1)),
      trupps: wahl.trupps.map((t, i) => ({ ...t, fahrzeug: i % anzahl })),
    })

  const setzeTrupps = (anzahl: number) =>
    aendere({
      trupps: bis(anzahl).map((n) => wahl.trupps[n - 1] ?? { funkrufname: `Trupp ${n}`, fahrzeug: (n - 1) % wahl.fahrzeuge.length }),
      gleichzeitig: wahl.gleichzeitig >= wahl.trupps.length ? anzahl : Math.min(wahl.gleichzeitig, anzahl),
    })

  const kopiere = async () => {
    // Die Zwischenablage-Schnittstelle gibt es nur über https oder localhost; sonst über die markierte Textbox.
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(prompt)
        setKopiert(true)
        return
      }
    } catch {
      // weiter mit dem zweiten Weg
    }
    const feld = document.getElementById('prompt') as HTMLTextAreaElement | null
    if (!feld) return
    feld.focus()
    feld.select()
    let geklappt = false
    try {
      geklappt = document.execCommand('copy')
    } catch {
      geklappt = false
    }
    if (geklappt) {
      feld.setSelectionRange(0, 0)
      setKopiert(true)
    } else {
      alert('Kopieren nicht möglich. Der Text ist markiert und kann von Hand kopiert werden (Strg+C bzw. lange tippen).')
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
          Hier entsteht ein Prompt für eine KI eurer Wahl (zum Beispiel ChatGPT, Claude oder Copilot). Er lässt
          Drehbuchkarten erstellen: je Fahrzeug eine eigene Atemschutzüberwachung, ein Zeitplan in Minuten ab der ersten
          Anmeldung und Einlagen, damit überall etwas zu funken ist. Die Drücke kommen aus ATrSim2. ATrSim2 sendet dabei
          nichts an eine KI: Ihr kopiert den Text und fügt ihn selbst ein.
        </p>

        <section className="schritt">
          <h2>Drehbuch</h2>
          <label className="feld">
            Feuerwehr (für die Kopfzeile, freiwillig)
            <input
              value={wahl.feuerwehr}
              maxLength={60}
              placeholder="z. B. Feuerwehr Musterstadt"
              onChange={(e) => aendere({ feuerwehr: e.target.value })}
            />
          </label>
          <div className="feld">
            Anzahl Karten
            <Zahlen anzahl={MAX_KARTEN} wert={wahl.karten} setze={(karten) => aendere({ karten })} name="Anzahl Karten" />
          </div>
        </section>

        <section className="schritt">
          <h2>Fahrzeuge mit eigener Atemschutzüberwachung</h2>
          <Zahlen anzahl={MAX_FAHRZEUGE} wert={wahl.fahrzeuge.length} setze={setzeFahrzeuge} name="Anzahl Fahrzeuge" />
          <div className="fahrzeuge">
            {wahl.fahrzeuge.map((f, i) => {
              const setzeFeld = (feld: 'bezeichnung' | 'einheitsfuehrer' | 'asue', wert: string) =>
                aendere({ fahrzeuge: wahl.fahrzeuge.map((x, j) => (j === i ? { ...x, [feld]: wert } : x)) })
              return (
                <div className="fahrzeug" key={i}>
                  <label className="feld">
                    Fahrzeug {i + 1}
                    <input
                      placeholder="z. B. LF 20"
                      value={f.bezeichnung}
                      maxLength={30}
                      onChange={(e) => setzeFeld('bezeichnung', e.target.value)}
                    />
                  </label>
                  <label className="feld">
                    Funkrufname Einheitsführer
                    <input
                      placeholder="freiwillig"
                      value={f.einheitsfuehrer}
                      maxLength={40}
                      onChange={(e) => setzeFeld('einheitsfuehrer', e.target.value)}
                    />
                  </label>
                  <label className="feld">
                    Funkrufname ASÜ
                    <input
                      placeholder="nur wenn abgegeben"
                      value={f.asue}
                      maxLength={40}
                      onChange={(e) => setzeFeld('asue', e.target.value)}
                    />
                  </label>
                </div>
              )
            })}
          </div>
          <p className="erklaerung">
            Funkrufnamen im Einsatzstellenfunk (z. B. 2-m-Band oder TETRA im DMO). Die Atemschutzüberwachung macht der
            Einheitsführer. Gibt er sie ab, etwa an Melder oder Maschinist, deren Funkrufnamen bei „Funkrufname ASÜ“
            eintragen.
          </p>
          {wahl.fahrzeuge.length > 1 && (
            <p className="erklaerung">
              Paralleler Angriffsweg: Jedes Fahrzeug hat einen eigenen Zugang und eine eigene Überwachung, so wird an
              allen Stellen gleichzeitig gefunkt.
            </p>
          )}
        </section>

        <section className="schritt">
          <h2>Trupps</h2>
          <Zahlen anzahl={MAX_TRUPPS} wert={wahl.trupps.length} setze={setzeTrupps} name="Anzahl Trupps" />
          <div className="zeilen">
            {wahl.trupps.map((t, i) => (
              <div className="zeile" key={i}>
                <input
                  aria-label={`Funkrufname Trupp ${i + 1}`}
                  value={t.funkrufname}
                  maxLength={40}
                  onChange={(e) =>
                    aendere({ trupps: wahl.trupps.map((x, j) => (j === i ? { ...x, funkrufname: e.target.value } : x)) })
                  }
                />
                {wahl.fahrzeuge.length > 1 && (
                  <select
                    aria-label={`Fahrzeug von Trupp ${i + 1}`}
                    value={t.fahrzeug}
                    onChange={(e) =>
                      aendere({ trupps: wahl.trupps.map((x, j) => (j === i ? { ...x, fahrzeug: Number(e.target.value) } : x)) })
                    }
                  >
                    {wahl.fahrzeuge.map((f, j) => (
                      <option key={j} value={j}>
                        {f.bezeichnung.trim() || `Fahrzeug ${j + 1}`}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            ))}
          </div>
          <div className="feld">
            Gleichzeitig in ATrSim2
            <Zahlen
              anzahl={wahl.trupps.length}
              wert={wahl.gleichzeitig}
              setze={(gleichzeitig) => aendere({ gleichzeitig })}
              name="Trupps gleichzeitig in ATrSim2"
            />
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
                <button key={s} aria-pressed={wahl.schwierigkeit === s} onClick={() => aendere({ schwierigkeit: s })}>
                  {s}
                </button>
              ))}
            </div>
          </div>
          <div className="feld">
            Zeiten für Geräte mit
            <div className="knopfreihe" role="group" aria-label="Flaschen">
              {flaschenwahl.map((f) => (
                <button key={f.wert} aria-pressed={wahl.flaschen === f.wert} onClick={() => aendere({ flaschen: f.wert })}>
                  {f.text}
                </button>
              ))}
            </div>
          </div>
          <label className="feld">
            Dauer je Karte in Minuten (bis alle mit 1 Flasche zurück sind)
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
          <legend>Funkregeln der Übung</legend>
          {funkregeln.map((r) => (
            <Haken
              key={r}
              an={wahl.funkregeln.includes(r)}
              setze={(an) => aendere({ funkregeln: umschalten(funkregeln, wahl.funkregeln, r, an) })}
            >
              {r}
            </Haken>
          ))}
        </fieldset>

        <fieldset className="schritt auswahl">
          <legend>Schwerpunkte und Einlagen</legend>
          {schwerpunkte.map((s) => (
            <Haken
              key={s}
              an={wahl.schwerpunkte.includes(s)}
              setze={(an) => aendere({ schwerpunkte: umschalten(schwerpunkte, wahl.schwerpunkte, s, an) })}
            >
              {s}
            </Haken>
          ))}
          <span className="mayday">
            <Haken an={wahl.mayday} setze={(mayday) => aendere({ mayday })}>
              Atemschutznotfall (Mayday) mit Sicherheitstrupp einbauen
            </Haken>
          </span>
          <Haken an={wahl.anhang} setze={(anhang) => aendere({ anhang })}>
            Anhang: Musterfunksprüche, Beobachtungsbogen, Fragen zur Nachbesprechung
          </Haken>
        </fieldset>

        <fieldset className="schritt auswahl">
          <legend>Ausgabe</legend>
          <Haken an={wahl.druck} setze={(druck) => aendere({ druck })}>
            Ganzes Drehbuch zum Ausdrucken: ein Dokument, eine Karte pro DIN-A4-Seite, für alle offen
          </Haken>
        </fieldset>

        <section className="schritt">
          <label className="feld">
            Besonderheiten (freiwillig)
            <textarea
              rows={2}
              maxLength={500}
              placeholder="z. B. Übungsgelände der Wehr, Nachtübung, nur ein Treppenraum"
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
