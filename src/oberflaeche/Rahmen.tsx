/** Überschrift und Seitenende, gemeinsam für die Übung und die Szenario-Seite */
import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { alleTexte, sprachen, useSprachwechsel, useTexte, type Sprache } from '../sprache'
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
      <Sprachauswahl />
      {beschreibung && <Beschreibung />}
      <span className="untertitel">{zusatz ?? t.untertitel}</span>
    </>
  )
}

/** Sprachwahl neben der Überschrift: aufklappbare Liste mit Flagge und Sprachname */
function Sprachauswahl() {
  const t = useTexte()
  const waehle = useSprachwechsel()
  const [offen, setOffen] = useState(false)
  const huelle = useRef<HTMLSpanElement>(null)
  const knopf = useRef<HTMLButtonElement>(null)
  const eintraege = useRef<(HTMLLIElement | null)[]>([])

  // Beim Öffnen die aktuelle Sprache fokussieren, Klick daneben schließt
  useEffect(() => {
    if (!offen) return
    eintraege.current[sprachen.indexOf(t.sprache)]?.focus()
    const ausserhalb = (e: PointerEvent) => {
      if (!huelle.current?.contains(e.target as Node)) setOffen(false)
    }
    document.addEventListener('pointerdown', ausserhalb)
    return () => document.removeEventListener('pointerdown', ausserhalb)
  }, [offen, t.sprache])

  const schliessen = () => {
    setOffen(false)
    knopf.current?.focus()
  }
  const nimm = (s: Sprache) => {
    waehle(s)
    schliessen()
  }
  const taste = (e: KeyboardEvent<HTMLUListElement>) => {
    const jetzt = eintraege.current.indexOf(document.activeElement as HTMLLIElement)
    const gehe = (i: number) => eintraege.current[(i + sprachen.length) % sprachen.length]?.focus()
    if (e.key === 'ArrowDown') gehe(jetzt + 1)
    else if (e.key === 'ArrowUp') gehe(jetzt - 1)
    else if (e.key === 'Home') gehe(0)
    else if (e.key === 'End') gehe(sprachen.length - 1)
    else if (e.key === 'Enter' || e.key === ' ') nimm(sprachen[jetzt] ?? t.sprache)
    else if (e.key === 'Escape' || e.key === 'Tab') schliessen()
    else return
    e.preventDefault()
  }

  return (
    <span className="sprachauswahl" ref={huelle}>
      <button
        ref={knopf}
        aria-haspopup="listbox"
        aria-expanded={offen}
        aria-label={`${t.sprachwahl}: ${t.name}`}
        title={t.sprachwahl}
        onClick={() => setOffen(!offen)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault()
            setOffen(true)
          }
        }}
      >
        <Flagge sprache={t.sprache} />
        <span className="sprachkuerzel">{t.sprache.toUpperCase()}</span>
        <svg className="pfeil" viewBox="0 0 10 6" aria-hidden="true">
          <path d="M1 1l4 4 4-4" />
        </svg>
      </button>
      {offen && (
        <ul role="listbox" aria-label={t.sprachwahl} onKeyDown={taste}>
          {sprachen.map((s, i) => (
            <li
              key={s}
              ref={(el) => {
                eintraege.current[i] = el
              }}
              role="option"
              lang={s}
              tabIndex={-1}
              aria-selected={t.sprache === s}
              onClick={() => nimm(s)}
            >
              <Flagge sprache={s} />
              {alleTexte[s].name}
            </li>
          ))}
        </ul>
      )}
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
