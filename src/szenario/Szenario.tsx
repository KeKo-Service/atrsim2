import { useMemo, useState, type ReactNode } from 'react'
import {
  baueSzenarioPrompt,
  EIGENES,
  funkregeln,
  MAX_FAHRZEUGE,
  MAX_KARTEN,
  objektArten,
  schwerpunkte,
  schwierigkeiten,
  setzeFahrzeugzahl,
  setzeTruppzahl,
  standardWahl,
  TRUPPS_JE_FAHRZEUG,
  type ObjektArt,
  type SzenarioWahl,
} from '../logik/szenario'
import { Fuss, Titel } from '../oberflaeche/Rahmen'
import { ladeZustand } from '../oberflaeche/speicher'
import { alleTexte, SprachKontext, sprachen, useSprachwahl, type Texte } from '../sprache'

const seitentitel = (t: Texte) => `ATrSim2 – ${t.sz.titel}`

/** Vorgabenamen („Trupp 3“, „Team 3“ …) werden leer, damit sie in jeder Sprache neu durchgezählt werden */
const vorgaben = sprachen.map((s) => alleTexte[s].trupp(1).replace(/1$/, ''))
const istVorgabename = (name: string) =>
  vorgaben.some((v) => name.trim().startsWith(v) && /^\d+$/.test(name.trim().slice(v.length)))

/** Funkrufnamen aus der gerade eingerichteten Übung (gleicher Tab) */
function wahlAusDerUebung(): SzenarioWahl {
  const { planung, trupps } = ladeZustand()
  const namen = trupps ? trupps.map((t) => t.funkrufname) : planung.trupps.slice(0, planung.anzahl ?? 3).map((t) => t.funkrufname)
  return standardWahl(namen.map((n) => (istVorgabename(n) ? '' : n.trim())))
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
const umschalten = <T extends string>(vorlage: readonly T[], liste: T[], eintrag: T, an: boolean): T[] =>
  vorlage.filter((x) => (x === eintrag ? an : liste.includes(x)))

export function Szenario() {
  const sprachwahl = useSprachwahl(seitentitel)
  const t = sprachwahl.t
  const p = t.prompt
  const [wahl, setWahl] = useState<SzenarioWahl>(wahlAusDerUebung)
  const [kopiert, setKopiert] = useState(false)
  const prompt = useMemo(() => baueSzenarioPrompt(wahl, p), [wahl, p])

  const aendere = (teil: Partial<SzenarioWahl>) => {
    setWahl((w) => ({ ...w, ...teil }))
    setKopiert(false)
  }

  const setzeFahrzeuge = (anzahl: number) => aendere(setzeFahrzeugzahl(wahl, anzahl))
  const setzeTrupps = (fahrzeug: number, anzahl: number) => aendere({ trupps: setzeTruppzahl(wahl, fahrzeug, anzahl) })
  const benenneTrupp = (index: number, funkrufname: string) =>
    aendere({ trupps: wahl.trupps.map((x, j) => (j === index ? { ...x, funkrufname } : x)) })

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
      alert(t.sz.kopierenFehler)
    }
  }

  return (
    <SprachKontext.Provider value={sprachwahl}>
      <header className="kopf">
        <Titel zusatz={t.sz.titel} />
        <a className="knopf-link" href="./">
          {t.zurUebung}
        </a>
      </header>
      <main className="szenario">
        <p className="erklaerung">{t.sz.erklaerung}</p>

        <section className="schritt">
          <h2>{t.sz.drehbuch}</h2>
          <label className="feld">
            {t.sz.feuerwehr}
            <input
              value={wahl.feuerwehr}
              maxLength={60}
              placeholder={t.sz.feuerwehrBeispiel}
              onChange={(e) => aendere({ feuerwehr: e.target.value })}
            />
          </label>
          <div className="feld">
            {t.sz.anzahlKarten}
            <Zahlen anzahl={MAX_KARTEN} wert={wahl.karten} setze={(karten) => aendere({ karten })} name={t.sz.anzahlKarten} />
          </div>
        </section>

        <section className="schritt">
          <h2>{t.sz.fahrzeugeUndTrupps}</h2>
          <div className="feld">
            {t.sz.fahrzeugeMitAsue}
            <Zahlen anzahl={MAX_FAHRZEUGE} wert={wahl.fahrzeuge.length} setze={setzeFahrzeuge} name={t.sz.fahrzeugeMitAsue} />
          </div>
          <p className="erklaerung">{t.sz.funkErklaerung}</p>
          <div className="fahrzeuge">
            {wahl.fahrzeuge.map((f, i) => {
              const setzeFeld = (feld: 'bezeichnung' | 'einheitsfuehrer' | 'asue', wert: string) =>
                aendere({ fahrzeuge: wahl.fahrzeuge.map((x, j) => (j === i ? { ...x, [feld]: wert } : x)) })
              const eigene = wahl.trupps.map((tr, index) => ({ ...tr, index })).filter((tr) => tr.fahrzeug === i)
              const name = f.bezeichnung.trim() || p.fahrzeug(i + 1)
              return (
                <div className="fahrzeug" key={i}>
                  <h3>{name}</h3>
                  <div className="fahrzeug-felder">
                    <label className="feld">
                      {t.sz.fahrzeug}
                      <input
                        placeholder={t.sz.fahrzeugBeispiel}
                        value={f.bezeichnung}
                        maxLength={30}
                        onChange={(e) => setzeFeld('bezeichnung', e.target.value)}
                      />
                    </label>
                    <label className="feld">
                      {t.sz.funkrufnameEf}
                      <input
                        placeholder={t.sz.freiwillig}
                        value={f.einheitsfuehrer}
                        maxLength={40}
                        onChange={(e) => setzeFeld('einheitsfuehrer', e.target.value)}
                      />
                    </label>
                    <label className="feld">
                      {t.sz.funkrufnameAsue}
                      <input
                        placeholder={t.sz.nurWennAbgegeben}
                        value={f.asue}
                        maxLength={40}
                        onChange={(e) => setzeFeld('asue', e.target.value)}
                      />
                    </label>
                  </div>
                  <div className="feld">
                    {t.sz.trupps}
                    <Zahlen
                      anzahl={TRUPPS_JE_FAHRZEUG}
                      wert={eigene.length}
                      setze={(n) => setzeTrupps(i, n)}
                      name={`${t.sz.trupps}: ${name}`}
                    />
                  </div>
                  <div className="trupp-namen">
                    {eigene.map((tr) => (
                      <input
                        key={tr.index}
                        aria-label={`${t.funkrufname} ${p.trupp(tr.index + 1)}`}
                        placeholder={p.trupp(tr.index + 1)}
                        value={tr.funkrufname}
                        maxLength={40}
                        onChange={(e) => benenneTrupp(tr.index, e.target.value)}
                      />
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
          {wahl.fahrzeuge.length > 1 && <p className="erklaerung">{t.sz.parallel}</p>}
        </section>

        <section className="schritt">
          <h2>{t.sz.uebung}</h2>
          <label className="feld">
            {t.sz.objekt}
            <select value={wahl.objekt} onChange={(e) => aendere({ objekt: e.target.value as ObjektArt | typeof EIGENES })}>
              {objektArten.map((o) => (
                <option key={o} value={o}>
                  {p.objekte[o]}
                </option>
              ))}
              <option value={EIGENES}>{t.sz.anderesObjekt}</option>
            </select>
          </label>
          {wahl.objekt === EIGENES && (
            <input
              aria-label={t.sz.anderesObjekt}
              placeholder={t.sz.objektBeispiel}
              value={wahl.objektFrei}
              maxLength={120}
              autoFocus
              onChange={(e) => aendere({ objektFrei: e.target.value })}
            />
          )}
          <div className="feld">
            {t.sz.schwierigkeit}
            <div className="knopfreihe" role="group" aria-label={t.sz.schwierigkeit}>
              {schwierigkeiten.map((s) => (
                <button key={s} aria-pressed={wahl.schwierigkeit === s} onClick={() => aendere({ schwierigkeit: s })}>
                  {p.schwierigkeiten[s]}
                </button>
              ))}
            </div>
          </div>
          <label className="feld">
            {t.sz.dauer}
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
          <legend>{t.sz.funkregeln}</legend>
          {funkregeln.map((r) => (
            <Haken
              key={r}
              an={wahl.funkregeln.includes(r)}
              setze={(an) => aendere({ funkregeln: umschalten(funkregeln, wahl.funkregeln, r, an) })}
            >
              {p.funkregeln[r]}
            </Haken>
          ))}
        </fieldset>

        <fieldset className="schritt auswahl">
          <legend>{t.sz.schwerpunkte}</legend>
          {schwerpunkte.map((s) => (
            <Haken
              key={s}
              an={wahl.schwerpunkte.includes(s)}
              setze={(an) => aendere({ schwerpunkte: umschalten(schwerpunkte, wahl.schwerpunkte, s, an) })}
            >
              {p.schwerpunkte[s]}
            </Haken>
          ))}
          <span className="mayday">
            <Haken an={wahl.mayday} setze={(mayday) => aendere({ mayday })}>
              {t.sz.mayday}
            </Haken>
          </span>
          <Haken an={wahl.anhang} setze={(anhang) => aendere({ anhang })}>
            {t.sz.anhang}
          </Haken>
        </fieldset>

        <fieldset className="schritt auswahl">
          <legend>{t.sz.ausgabe}</legend>
          <Haken an={wahl.druck} setze={(druck) => aendere({ druck })}>
            {t.sz.druck}
          </Haken>
        </fieldset>

        <section className="schritt">
          <label className="feld">
            {t.sz.besonderheiten}
            <textarea
              rows={2}
              maxLength={500}
              placeholder={t.sz.besonderheitenBeispiel}
              value={wahl.besonderheiten}
              onChange={(e) => aendere({ besonderheiten: e.target.value })}
            />
          </label>
        </section>

        <section className="schritt">
          <div className="schritt-kopf">
            <h2>{t.sz.prompt}</h2>
            <button className="haupt" onClick={kopiere}>
              {kopiert ? t.sz.kopiert : t.sz.kopieren}
            </button>
          </div>
          <textarea id="prompt" className="prompt" readOnly rows={14} value={prompt} />
        </section>
      </main>
      <Fuss uebungLink />
    </SprachKontext.Provider>
  )
}
