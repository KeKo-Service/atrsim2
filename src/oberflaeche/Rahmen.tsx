/** Überschrift und Seitenende, gemeinsam für die Übung und die Szenario-Seite */
import { useRef } from 'react'
import { alleTexte, sprachen, useSprachwechsel, useTexte } from '../sprache'
import { Flagge } from './Flagge'

/** Rechtliche Angaben des jeweiligen Betreibers, beim Bauen gesetzt (siehe docs/Bereitstellung.md) */
const rechtliches = [
  { schluessel: 'impressum', url: import.meta.env.VITE_IMPRESSUM_URL },
  { schluessel: 'datenschutz', url: import.meta.env.VITE_DATENSCHUTZ_URL },
] as const

export function Titel({ zusatz, beschreibung = false }: { zusatz?: string; beschreibung?: boolean }) {
  const t = useTexte()
  return (
    <>
      <h1 className="titel">ATrSim2</h1>
      <Sprachflaggen />
      {beschreibung && <Beschreibung />}
      <span className="untertitel">{zusatz ?? t.untertitel}</span>
    </>
  )
}

/** Sprachwahl mit Flaggen neben der Überschrift */
function Sprachflaggen() {
  const t = useTexte()
  const waehle = useSprachwechsel()
  return (
    <span className="sprachflaggen" role="group" aria-label={t.sprachwahl}>
      {sprachen.map((s) => (
        <button
          key={s}
          lang={s}
          aria-pressed={t.sprache === s}
          aria-label={alleTexte[s].name}
          title={alleTexte[s].name}
          onClick={() => waehle(s)}
        >
          <Flagge sprache={s} />
        </button>
      ))}
    </span>
  )
}

/** Knopf, der die Beschreibung von ATrSim2 in einem Dialog öffnet */
function Beschreibung() {
  const t = useTexte()
  const dialog = useRef<HTMLDialogElement>(null)
  return (
    <>
      <button className="info-knopf" aria-label={t.ueberKnopf} title={t.ueberKnopf} onClick={() => dialog.current?.showModal()}>
        <span className="info-zeichen" aria-hidden="true">i</span>
        <span className="info-text">{t.ueberKnopf}</span>
      </button>
      <dialog
        ref={dialog}
        className="beschreibung"
        aria-labelledby="beschreibung-titel"
        // Klick auf den abgedunkelten Hintergrund schließt den Dialog
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
      >
        <div className="beschreibung-inhalt">
          <h2 id="beschreibung-titel">{t.ueberKnopf}</h2>
          {t.beschreibung.map((absatz, i) => (
            <p key={i}>{absatz}</p>
          ))}
          <form method="dialog">
            <button className="haupt" autoFocus>
              {t.schliessen}
            </button>
          </form>
        </div>
      </dialog>
    </>
  )
}

export function Fuss({ uebungLink = false }: { uebungLink?: boolean }) {
  const t = useTexte()
  const links = [
    uebungLink ? { text: t.zurUebung, url: './', extern: false } : { text: t.uebungsszenario, url: './szenario.html', extern: false },
    ...rechtliches.filter((l) => l.url).map((l) => ({ text: t[l.schluessel], url: l.url!, extern: true })),
  ]
  return (
    <footer className="fuss">
      ATrSim2 {t.version} {__APP_VERSION__}
      {links.map((link) => (
        <span key={link.url}>
          {' · '}
          <a href={link.url} {...(link.extern ? { target: '_blank', rel: 'noopener' } : {})}>
            {link.text}
          </a>
        </span>
      ))}
    </footer>
  )
}
